"use strict";
// A chat-style console for testing. Press / to open it: commands are listed as
// you type, Tab completes (and cycles), ↑/↓ recall earlier commands, Esc closes.

const devConsole = { open: false, history: [], historyIndex: -1, tabCycle: null, el: null, input: null, list: null, log: null };

function warpPlaces() {
  const settlements = typeof getWorldNet === "function" ? getWorldNet().list.filter((s) => !s.vale && (s.rank === "city" || s.rank === "town")) : [];
  const sorted = settlements.slice().sort((a, b) => (a.rank === b.rank ? a.name.localeCompare(b.name) : a.rank === "city" ? -1 : 1));
  return [
    { name: "spawn", note: "Waymark Vale" },
    { name: "test", note: "Proving Grounds (hidden)" },
    { name: "dungeon", note: "a random dungeon" },
    ...sorted.map((s) => ({ name: s.name, note: s.rank, settlement: s })),
  ];
}

const DEV_COMMANDS = {
  help: { usage: "/help", text: "List the commands.", run: () => devPrint(Object.values(DEV_COMMANDS).map((c) => `${c.usage}: ${c.text}`)) },
  warp: {
    usage: "/warp <place>", text: "Go to a town or city, spawn, a random dungeon, or the hidden test area.",
    args: () => warpPlaces().map((p) => ({ value: p.name, note: p.note })),
    run: (arg) => devWarp(arg),
  },
  time: {
    usage: "/time <hour|dawn|noon|dusk|night>", text: "Set the time of day (24-hour, e.g. /time 7 or /time 18:30).",
    args: () => ["dawn", "noon", "dusk", "night", "6", "12", "18", "22"].map((value) => ({ value })),
    run: (arg) => {
      const named = { dawn: 360, morning: 480, noon: 720, afternoon: 900, dusk: 1140, evening: 1170, night: 1320, midnight: 0 };
      let minutes = named[arg.toLowerCase()];
      if (minutes === undefined) {
        const match = arg.match(/^(\d{1,2})(?::(\d{2}))?$/);
        if (!match || Number(match[1]) > 23) return devPrint("Usage: /time 7, /time 18:30, or dawn/noon/dusk/night", "warn");
        minutes = Number(match[1]) * 60 + Number(match[2] || 0);
      }
      worldClock = minutes;
      updateHud();
      devPrint(`It is now ${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}.`, "ok");
    },
  },
  money: {
    usage: "/money <gold>", text: "Set your gold.",
    args: () => ["100", "1000", "10000"].map((value) => ({ value })),
    run: (arg) => {
      const amount = Math.floor(Number(arg));
      if (!Number.isFinite(amount) || amount < 0) return devPrint("Usage: /money <gold>, e.g. /money 500", "warn");
      player.gold = amount;
      updateHud();
      saveGame();
      devPrint(`Gold set to ${amount}.`, "ok");
    },
  },
  preset: {
    usage: "/preset <class> [subclass] [level]", text: "Become an optimal premade hero of that class (level 20 unless you give one), of any subclass.",
    args: () => Object.keys(PRESETS).map((value) => ({ value, note: `${PRESETS[value].name}` })),
    run: (arg) => {
      const [classId, ...rest] = arg.toLowerCase().split(/\s+/);
      const levelText = rest.find((word) => /^\d+$/.test(word));
      const wanted = rest.filter((word) => !/^\d+$/.test(word)).join(" ");
      if (!PRESETS[classId]) return devPrint(`Unknown class. Try: ${Object.keys(PRESETS).join(", ")}`, "warn");
      if (combatState) return devPrint("Not in the middle of a fight. /endfight first.", "warn");
      const paths = SUBCLASSES[classId];
      const subclassId = wanted ? Object.keys(paths).find((id) => id === wanted.replace(/\s/g, "") || paths[id].name.toLowerCase().includes(wanted)) : null;
      if (wanted && !subclassId) return devPrint(`Unknown subclass. Try: ${Object.keys(paths).join(", ")}`, "warn");
      const result = applyPreset(classId, levelText ? Number(levelText) : 20, subclassId);
      devPrint(`You are now ${player.name}, level ${result.level} ${CLASSES[classId].name}.`, "ok");
      if (result.backedUp) devPrint("Your own hero was backed up first: /restore brings them back.");
    },
  },
  restore: {
    usage: "/restore", text: "Bring back the hero you had before your first /preset.",
    run: () => {
      if (!localStorage.getItem(DEV_BACKUP_KEY)) return devPrint("No backup to restore: you haven't used /preset since the last restore.", "warn");
      devPrint("Restoring your hero...", "ok");
      setTimeout(restoreRealHero, 250);
    },
  },
  heal: {
    usage: "/heal", text: "Full HP, and slots and abilities restored (yours and companions').",
    run: () => {
      restoreOnLongRest();
      player.hp = player.maxHp;
      player.exhaustion = 0;
      if (typeof companionsRest === "function") companionsRest("long");
      updateHud();
      if (combatState) updateCombatPanel();
      devPrint("Fully restored.", "ok");
    },
  },
  endfight: {
    usage: "/endfight", text: "Stop the current fight where it stands (no rewards).",
    run: () => {
      const fight = combatState;
      if (!fight) return devPrint("You're not in a fight.", "warn");
      fight.resolved = true;
      fight.busy = true;
      fight.endTurn?.();
      if (typeof closeReaction === "function") closeReaction(null);
      hideTitleCard?.();
      finishCombat(fight);
      for (const foe of fight.foes) {
        if (foe.dummy) Object.assign(foe, { hp: foe.maxHp, damageTaken: 0, lastHitAt: 0, defeated: false });
        foe.inCombat = false;
        foe.statuses = [];
      }
      if (player.hp <= 0) player.hp = 1;
      updateHud();
      devPrint("The fight is called off.", "ok");
    },
  },
};

// ---------------------------------------------------------------- Warping

function leaveInteriorForWarp() {
  if (gameMode === "dungeon") dungeonState = null;
  if (gameMode === "tavern") closeQuestPanel?.();
  closeNpc?.();
  closeSkillSite?.();
  if (lootState) closeLootWindow?.();
}

function devRelocate(x, y) {
  leaveInteriorForWarp();
  fxIris();
  placePlayerAt(x, y);
  snapCamera();
  currentChunkId = "";
  chunkViewSignature = "";
  preloadChunks();
  checkArea();
  refreshNearbyDungeon();
  skillSitesDirty = true;
  markQuestTrackerDirty();
  updateHud();
  saveGame();
}

function devWarp(arg) {
  if (combatState) return devPrint("Not in the middle of a fight. /endfight first.", "warn");
  const wanted = arg.trim().toLowerCase();
  if (!wanted) return devPrint("Usage: /warp <place>. Press Tab to see places.", "warn");
  if (wanted === "spawn") {
    devRelocate(TILE / 2, TILE * 2.5);
    return devPrint("Warped to Waymark Vale.", "ok");
  }
  if (wanted === "test") {
    const spot = testArrivalPoint();
    devRelocate(spot.x, spot.y);
    return devPrint("Warped to the Proving Grounds. Nothing here will attack you unless you start it.", "ok");
  }
  if (wanted === "dungeon") return devRandomDungeon();
  const place = warpPlaces().find((p) => p.settlement && p.name.toLowerCase() === wanted)
    || warpPlaces().find((p) => p.settlement && p.name.toLowerCase().startsWith(wanted));
  if (!place) return devPrint(`No place called "${arg}". Press Tab to see places.`, "warn");
  devRelocate(place.settlement.x, place.settlement.y);
  devPrint(`Warped to ${place.name}.`, "ok");
}

function devRandomDungeon() {
  if (gameMode !== "world") devRelocate(worldReturnPosition?.x ?? 0, worldReturnPosition?.y ?? 0);
  const kinds = Object.keys(DUNGEON_KINDS);
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  const def = DUNGEON_KINDS[kind];
  const noun = def.names[Math.floor(Math.random() * def.names.length)];
  const name = noun.includes(" ") ? `The ${noun}` : `${DUNGEON_PREFIX[Math.floor(Math.random() * DUNGEON_PREFIX.length)]} ${noun}`;
  const id = `dgdev_${Date.now().toString(36)}`;
  dungeonSite = { id, kind, name, cx: worldToChunk(player.x), cy: worldToChunk(player.y), x: player.x, y: player.y };
  enterDungeon();
  devPrint(`Warped into ${name} (${kind}). Walk out of the entrance to return.`, "ok");
}

// ---------------------------------------------------------------- The box

function buildDevConsole() {
  const el = document.createElement("div");
  el.id = "devConsole";
  el.className = "dev-console hidden";
  el.innerHTML = `<ol class="dev-log" aria-live="polite"></ol><ul class="dev-suggest"></ul><div class="dev-line"><span>/</span><input type="text" spellcheck="false" autocomplete="off" aria-label="Console command"></div>`;
  document.body.append(el);
  devConsole.el = el;
  devConsole.log = el.querySelector(".dev-log");
  devConsole.list = el.querySelector(".dev-suggest");
  devConsole.input = el.querySelector("input");
  devConsole.input.addEventListener("input", () => {
    devConsole.tabCycle = null;
    renderSuggestions();
  });
  devConsole.input.addEventListener("keydown", devConsoleKey);
  devConsole.list.addEventListener("mousedown", (event) => {
    const item = event.target.closest("li[data-fill]");
    if (!item) return;
    event.preventDefault();
    devConsole.input.value = item.dataset.fill;
    renderSuggestions();
    devConsole.input.focus();
  });
}

function openDevConsole() {
  if (!devConsole.el) buildDevConsole();
  keys.clear();
  queuedDirection = null;
  devConsole.open = true;
  devConsole.el.classList.remove("hidden");
  devConsole.input.value = "";
  devConsole.historyIndex = -1;
  devConsole.tabCycle = null;
  renderSuggestions();
  setTimeout(() => devConsole.input.focus(), 0);
}

function closeDevConsole() {
  devConsole.open = false;
  devConsole.el?.classList.add("hidden");
  devConsole.input?.blur();
}

// What could come next, for the list and for Tab.
function devCandidates(text) {
  const match = text.match(/^(\S*)(\s+)?(.*)$/);
  const word = match[1].toLowerCase();
  if (!match[2]) {
    return Object.entries(DEV_COMMANDS).filter(([name]) => name.startsWith(word)).map(([name, cmd]) => ({ fill: cmd.args ? `${name} ` : name, label: cmd.usage, note: cmd.text }));
  }
  const cmd = DEV_COMMANDS[word];
  if (!cmd?.args) return [];
  const arg = match[3].toLowerCase();
  return cmd.args().filter((option) => option.value.toLowerCase().startsWith(arg)).map((option) => ({ fill: `${word} ${option.value}`, label: option.value, note: option.note || "" }));
}

function renderSuggestions() {
  const items = devCandidates(devConsole.input.value).slice(0, 12);
  const cycleAt = devConsole.tabCycle ? devConsole.tabCycle.index : -1;
  devConsole.list.innerHTML = items.map((item, index) => `<li data-fill="${escapeHtml(item.fill)}" class="${index === cycleAt ? "on" : ""}"><b>${escapeHtml(item.label)}</b>${item.note ? `<span>${escapeHtml(item.note)}</span>` : ""}</li>`).join("");
  const more = devCandidates(devConsole.input.value).length - items.length;
  if (more > 0) devConsole.list.insertAdjacentHTML("beforeend", `<li class="more">…and ${more} more. Keep typing to narrow it down.</li>`);
}

function devConsoleKey(event) {
  event.stopPropagation();
  const input = devConsole.input;
  if (event.key === "Escape") {
    event.preventDefault();
    closeDevConsole();
  } else if (event.key === "Enter") {
    event.preventDefault();
    const text = input.value.trim().replace(/^\//, "");
    closeDevConsole();
    if (text) runDevCommand(text);
  } else if (event.key === "Tab") {
    event.preventDefault();
    // Tab fills in the first match; pressing it again steps through the others.
    if (!devConsole.tabCycle) {
      const options = devCandidates(input.value);
      if (!options.length) return;
      devConsole.tabCycle = { options, index: -1 };
    }
    const cycle = devConsole.tabCycle;
    cycle.index = (cycle.index + (event.shiftKey ? -1 : 1) + cycle.options.length) % cycle.options.length;
    input.value = cycle.options[cycle.index].fill;
    if (cycle.options.length === 1) devConsole.tabCycle = null;
    renderSuggestionsKeepingCycle(cycle);
  } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    event.preventDefault();
    if (!devConsole.history.length) return;
    const step = event.key === "ArrowUp" ? 1 : -1;
    devConsole.historyIndex = clamp(devConsole.historyIndex + step, -1, devConsole.history.length - 1);
    input.value = devConsole.historyIndex < 0 ? "" : devConsole.history[devConsole.historyIndex];
    renderSuggestions();
  }
}

function renderSuggestionsKeepingCycle(cycle) {
  const items = cycle.options.slice(0, 12);
  devConsole.list.innerHTML = items.map((item, index) => `<li data-fill="${escapeHtml(item.fill)}" class="${index === cycle.index ? "on" : ""}"><b>${escapeHtml(item.label)}</b>${item.note ? `<span>${escapeHtml(item.note)}</span>` : ""}</li>`).join("")
    + (cycle.options.length > 12 ? `<li class="more">${cycle.index + 1} of ${cycle.options.length}</li>` : "");
}

function runDevCommand(text) {
  devConsole.history.unshift(text);
  devConsole.history.length = Math.min(devConsole.history.length, 30);
  devPrint(`/${text}`, "cmd");
  const [name, ...rest] = text.split(/\s+/);
  const cmd = DEV_COMMANDS[name.toLowerCase()];
  if (!cmd) {
    devPrint(`Unknown command "/${name}". Type /help.`, "warn");
    return;
  }
  try {
    cmd.run(rest.join(" "));
  } catch (error) {
    console.error(error);
    devPrint(`That failed: ${error.message}`, "warn");
  }
}

// Messages fade out like chat, and show again while the console is open.
function devPrint(lines, tone = "") {
  if (!devConsole.el) buildDevConsole();
  for (const line of [].concat(lines)) {
    const item = document.createElement("li");
    item.className = tone;
    item.textContent = line;
    devConsole.log.append(item);
    setTimeout(() => item.classList.add("old"), 8000);
  }
  while (devConsole.log.children.length > 12) devConsole.log.firstChild.remove();
}

window.addEventListener("keydown", (event) => {
  if (event.key !== "/" || devConsole.open || event.repeat) return;
  const tag = event.target?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || event.target?.isContentEditable) return;
  if (creator || worldMapOpen) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  openDevConsole();
}, true);
