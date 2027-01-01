"use strict";
// Choosing a subclass, and the choices inside it: in the creator, on the sheet, and when you level.

const PRESET_SUBCLASSES = { artificer: "battlesmith", barbarian: "berserker", bard: "lore", cleric: "life", druid: "moon", fighter: "champion", monk: "openhand", paladin: "devotion", ranger: "hunter", rogue: "thief", sorcerer: "wildmagic", warlock: "fiend", wizard: "evocation" };

function pathOverlay() {
  let box = document.getElementById("pathOverlay");
  if (box) return box;
  box = document.createElement("div");
  box.id = "pathOverlay";
  box.className = "hidden";
  document.body.append(box);
  box.addEventListener("click", pathClick);
  return box;
}

const path = { draft: null };

function pathRows(record) {
  return [...(CLASS_EXTRAS[record.classId] || []), ...(SUBCLASSES[record.classId]?.[record.subclassId]?.features || [])];
}

function pathChoices(record, level) {
  return pathRows(record).filter(([at, , , fx]) => at <= level && fx?.choose).map(([, , , fx]) => fx.choose);
}

// Choices you've been given but haven't made yourself.
function choicesOpen() {
  if (!player.record) return 0;
  return pathChoices(player.record, player.level).filter((choose) => (player.record.picks?.[choose.key] || []).length < featureChoiceCount(choose)).length;
}

function pathChoicesHtml(record, level) {
  return pathChoices(record, level).map((choose) => {
    const want = featureChoiceCount(choose, level);
    const on = picksFor(choose, record, level);
    return `<h3>${escapeHtml(choose.label)}${want > 1 ? ` <small>choose ${want}</small>` : ""}</h3><div class="choice-grid small">${Object.entries(choose.options).filter(([, o]) => (o.level || 0) <= level).map(([id, o]) => `<button type="button" class="choice-card ${on.includes(id) ? "on" : ""}" data-pick="${id}" data-pick-key="${choose.key}"><strong>${escapeHtml(o.name)}</strong><span>${escapeHtml(o.text || "")}</span></button>`).join("")}</div>`;
  }).join("");
}

function togglePick(record, level, key, id) {
  const choose = pathChoices(record, level).find((entry) => entry.key === key);
  if (!choose) return;
  const want = featureChoiceCount(choose, level);
  let list = picksFor(choose, record, level);
  if (list.includes(id)) list = want === 1 ? list : [...list.filter((other) => other !== id), id];
  else list = [...list.slice(list.length >= want ? 1 : 0), id];
  record.picks = { ...(record.picks || {}), [key]: list };
}

// ------------------------------------------------------------------ The picker

function openPath() {
  if (combatState) {
    showPrompt("Finish the fight first.");
    return;
  }
  const { classId, subclassId, picks } = player.record;
  path.draft = { classId, subclassId: subclassId || Object.keys(SUBCLASSES[classId])[0], picks: JSON.parse(JSON.stringify(picks || {})) };
  characterUiOpen = true;
  renderPath();
}

function closePath() {
  path.draft = null;
  pathOverlay().classList.add("hidden");
  characterUiOpen = sheetIsOpen() || !!creator;
}

function renderPath(keepScroll) {
  const { draft } = path;
  const box = pathOverlay();
  const at = SUBCLASS_LEVEL[draft.classId];
  const ready = player.level >= at;
  const def = SUBCLASSES[draft.classId][draft.subclassId];
  const seen = keepScroll ? [box.querySelector(".path-list")?.scrollTop, box.querySelector(".path-detail")?.scrollTop, box.querySelector(".path-list")?.scrollLeft] : null;
  const row = ([level, name, text]) => `<li class="${level > player.level ? "locked" : ""}"><b>Level ${level}: ${escapeHtml(name)}.</b> ${escapeHtml(text)}</li>`;
  box.innerHTML = `<div class="sheet" role="dialog" aria-label="Choose your ${SUBCLASS_WORD[draft.classId]}">
    <header class="sheet-head"><div><p class="eyebrow">Level ${player.level} ${CLASSES[draft.classId].name}</p><h2>Choose your ${SUBCLASS_WORD[draft.classId]}</h2></div><button type="button" class="x-close" data-path="close" aria-label="Close">&times;</button></header>
    <div class="path-body">
      <div class="path-list">${Object.entries(SUBCLASSES[draft.classId]).map(([id, entry]) => `<button type="button" data-path-id="${id}" class="${id === draft.subclassId ? "on" : ""}"><strong>${escapeHtml(entry.name)}</strong><span>${escapeHtml(entry.text || entry.blurb || "")}</span></button>`).join("")}</div>
      <div class="path-detail"><p class="lead"><b>${escapeHtml(def.name)}.</b> ${escapeHtml(def.text || def.blurb || "")}</p>
        ${pathChoicesHtml(draft, player.level)}
        <h3>What it gives you</h3><ul class="trait-list">${def.features.map(row).join("")}</ul>
      </div>
    </div>
    <footer class="path-foot"><p>${ready ? "You can come back and change this whenever you're not fighting." : `This takes hold at level ${at}.`}</p><button type="button" data-path="close">Cancel</button><button type="button" class="primary" data-path="take">${draft.subclassId === player.record.subclassId ? "Save" : `Become ${/^(The|A|An|Way|Path|College|Circle|Oath|Order|School) /.test(def.name) ? "one of " : ""}${escapeHtml(def.name)}`}</button></footer></div>`;
  box.classList.remove("hidden");
  if (seen) {
    box.querySelector(".path-list").scrollTop = seen[0] || 0;
    box.querySelector(".path-detail").scrollTop = seen[1] || 0;
    box.querySelector(".path-list").scrollLeft = seen[2] || 0;
  } else box.querySelector(".path-list .on")?.scrollIntoView({ block: "nearest", inline: "center" });
}

function pathClick(event) {
  const target = event.target.closest("button");
  if (!target || target.disabled) return;
  const { data = target.dataset } = {};
  if (formResolve) {
    if (data.form) formResolve(data.form);
    else if (data.path === "close") formResolve(null);
    return;
  }
  if (!path.draft) return;
  if (data.path === "close") closePath();
  else if (data.path === "take") {
    setSubclass(path.draft.subclassId, path.draft.picks);
    closePath();
    if (sheetIsOpen()) renderSheet();
  } else if (data.pathId) {
    path.draft.subclassId = data.pathId;
    renderPath(true);
    pathOverlay().querySelector(".path-detail").scrollTop = 0;
  } else if (data.pick) {
    togglePick(path.draft, player.level, data.pickKey, data.pick);
    renderPath(true);
  }
}

window.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || (!path.draft && !formResolve)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (formResolve) formResolve(null);
  else closePath();
}, true);

// Everything that hangs off the choice is worked out again.
function setSubclass(id, picks) {
  const { record } = player;
  const changed = record.subclassId !== id;
  const before = player.maxHp;
  const { slotTable } = classOf();
  if (player.res.form) dropForm({ quiet: true });
  record.subclassId = id;
  // Whatever was shown as chosen is chosen.
  record.picks = { ...(picks || {}) };
  for (const choose of pathChoices(record, player.level)) record.picks[choose.key] = picksFor(choose);
  saveCharacterRecord(record);
  featCache.key = "";
  if (changed) {
    player.res.sub = {};
    // A new kind of magic comes with its slots.
    if (classOf().slotTable !== slotTable) player.res.slots = freshResources().slots;
  }
  player.maxHp = maxHitPointsFor(record, player.level, player.stats);
  player.hp = clamp(player.hp + Math.max(0, player.maxHp - before), 1, player.maxHp);
  ensureMagic();
  syncPlayerDerived();
  updateHud();
  saveGame();
  if (changed && subclassOf()) {
    const def = subclassOf();
    fxRing(player.x, player.y, "#ffd76a");
    fxColumn(player.x, player.y, "#ffd76a");
    showPrompt(`${def.name}: ${def.features.filter(([at]) => at <= player.level).map(([, name]) => name).join(", ")}.`);
    logEvent("Path", `You've chosen: ${def.name}.`);
  }
}

// ------------------------------------------------------------------ Sheet, creator, levelling

{
  const baseSheet = renderSheet;
  renderSheet = function renderSheetWithPath() {
    baseSheet();
    const actions = document.querySelector("#sheetOverlay .sheet-actions");
    if (!actions) return;
    const def = SUBCLASSES[player.classId]?.[player.record?.subclassId];
    const word = SUBCLASS_WORD[player.classId];
    const button = document.createElement("button");
    button.type = "button";
    button.id = "sheetPath";
    button.textContent = subclassOwed() ? `Choose your ${word}` : def ? (choicesOpen() ? `${word}: new choices` : word) : word;
    button.className = subclassOwed() || choicesOpen() ? "path-owed" : "";
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      openPath();
    });
    actions.prepend(button);
    const line = document.querySelector("#sheetOverlay .sheet-title p:not(.eyebrow)");
    if (line && subclassOf()) line.append(` · ${subclassOf().name}`);
  };

  const baseStep = creatorClassStep;
  creatorClassStep = function creatorClassStepWithPath(draft) {
    const at = SUBCLASS_LEVEL[draft.classId];
    const def = SUBCLASSES[draft.classId][draft.subclassId];
    const level = creator?.edit ? player.level : 1;
    return `${baseStep(draft)}
      <h3>${SUBCLASS_WORD[draft.classId]} <small>${at > level ? `takes hold at level ${at}; choose now or later` : "choose one"}</small></h3>
      <div class="choice-grid small">${Object.entries(SUBCLASSES[draft.classId]).map(([id, entry]) => choiceCard(`data-subclass="${id}"`, entry.name, entry.text || entry.blurb || "", draft.subclassId === id)).join("")}</div>
      ${pathChoicesHtml(draft, level)}
      ${def ? `<h3>${escapeHtml(def.name)}</h3><ul class="trait-list">${def.features.map(([lv, name, text]) => `<li><b>Level ${lv}: ${escapeHtml(name)}.</b> ${escapeHtml(text)}</li>`).join("")}</ul>` : ""}`;
  };

  document.getElementById("creatorOverlay").addEventListener("click", (event) => {
    const target = event.target.closest("button");
    const draft = creator?.draft;
    if (!target || !draft) return;
    const { data = target.dataset } = {};
    if (data.class && data.class !== draft.classId) {
      draft.subclassId = null;
      draft.picks = {};
      return;
    }
    if (!data.subclass && !data.pick) return;
    if (data.subclass) draft.subclassId = draft.subclassId === data.subclass && SUBCLASS_LEVEL[draft.classId] > 1 ? null : data.subclass;
    else togglePick(draft, creator.edit ? player.level : 1, data.pickKey, data.pick);
    event.stopImmediatePropagation();
    renderCreator();
  }, true);

  const baseRandom = randomizeDraft;
  randomizeDraft = function randomizeDraftWithPath() {
    creator.draft.subclassId = null;
    creator.draft.picks = {};
    baseRandom();
    creator.draft.subclassId = randomFrom(Object.keys(SUBCLASSES[creator.draft.classId]));
  };
  // Classes that start with one always start with one.
  const baseFill = autoFillChoices;
  autoFillChoices = function autoFillWithPath(draft) {
    baseFill(draft);
    if (!SUBCLASSES[draft.classId][draft.subclassId] && SUBCLASS_LEVEL[draft.classId] === 1) draft.subclassId = randomFrom(Object.keys(SUBCLASSES[draft.classId]));
  };
  const baseProblems = creatorProblems;
  creatorProblems = function creatorProblemsWithPath(draft) {
    const list = baseProblems(draft);
    if (SUBCLASS_LEVEL[draft.classId] === 1 && !SUBCLASSES[draft.classId][draft.subclassId]) list.push(`Choose a ${SUBCLASS_WORD[draft.classId]} on the Class page.`);
    return list;
  };

  const baseLevel = levelUpIfNeeded;
  levelUpIfNeeded = function levelUpWithPath() {
    const before = player.level;
    if (player.res?.form) {
      const xp = nextLevelXp(player.level);
      if (player.xp >= xp) dropForm({ quiet: true });
    }
    baseLevel();
    if (player.level > before) pathNudge();
  };

  const baseHud = updateHud;
  updateHud = function updateHudWithPath() {
    baseHud();
    pathNudge();
  };
}

// A button that stays up until you've chosen.
function pathNudge() {
  let chip = document.getElementById("pathChip");
  const word = !player.record || combatState ? "" : subclassOwed() ? `Choose your ${SUBCLASS_WORD[player.classId]}` : typeof improvementOwed === "function" && improvementOwed() ? (player.pendingAsi > 0 ? "Improve, or choose a feat" : "Choose a feat") : "";
  const owed = !!word;
  if (!owed) {
    chip?.remove();
    return;
  }
  if (chip) {
    if (chip.textContent !== word) chip.textContent = word;
    return;
  }
  chip = document.createElement("button");
  chip.id = "pathChip";
  chip.type = "button";
  chip.textContent = word;
  chip.addEventListener("click", () => {
    chip.blur();
    if (subclassOwed()) openPath();
    else openImprove();
  });
  document.body.append(chip);
}

for (const cls of Object.values(CLASSES)) cls.features.sort((a, b) => a[0] - b[0]);
