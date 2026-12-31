"use strict";
// Crime and what comes of it. Nothing is a crime until somebody sees you do it: then it's
// written down in that town, with a price on it, and the watch know your face.

const CRIMES = {
  threat: { name: "Threatening people", fine: 15 },
  pickpocket: { name: "Picking pockets", fine: 25 },
  theft: { name: "Theft", fine: 15 },
  trespass: { name: "Trespass", fine: 10 },
  breakin: { name: "Breaking in", fine: 25 },
  assault: { name: "Assault", fine: 40 },
  livestock: { name: "Killing livestock", fine: 20 },
  resist: { name: "Resisting the watch", fine: 60 },
  escape: { name: "Escaping custody", fine: 50 },
};
const isWatch = (npc) => /^(Guard|Watch Captain)$/.test(npc?.role || "");
const lawBook = () => (worldMemory.law ||= {});
const lawPlace = () => worldModel?.name || "the Vale";
const lawRecord = (place = lawPlace()) => (lawBook()[place] ||= { bounty: 0, crimes: {}, at: 0 });
const bountyHere = () => Math.round(lawBook()[lawPlace()]?.bounty || 0);

// ------------------------------------------------------------------ Who sees

function canWitness(npc, reach = 9) {
  if (!npc || npc.knockedOut || npc.asleep || npc.inCombat) return false;
  const away = Math.hypot(npc.x - player.x, npc.y - player.y) / TILE;
  const dark = gameMode === "world" && (worldClock < 330 || worldClock > 1230);
  if (away > (dark ? reach * 0.6 : reach)) return false;
  if (away > 2) {
    const v = directionVectors[npc.facing] || { x: 0, y: 1 };
    if ((player.x - npc.x) * v.x + (player.y - npc.y) * v.y <= 0) return false;
  }
  if (player.sneaking && away > 1.2 && (player.stealth?.total || 0) >= (isWatch(npc) ? 14 : 11)) return false;
  return room ? true : clearSight(npc.x, npc.y - 10, player.x, player.y - 10, npc);
}

function townsfolkNear(tiles) {
  if (gameMode === "tavern") return roomPeople().filter((npc) => !npc.knockedOut);
  if (gameMode !== "world") return [];
  const out = [];
  for (const key of visibleChunkKeys) for (const npc of chunks.get(key)?.npcs || []) if (!npc.story && !npc.knockedOut && Math.hypot(npc.x - player.x, npc.y - player.y) < tiles * TILE) out.push(npc);
  return out;
}

// Returns true if it was seen and written down.
function commitCrime(kind, victim, { unaware = false, loud = false, worth = 0, place = null } = {}) {
  const crime = CRIMES[kind];
  const folk = townsfolkNear(loud ? 11 : 9);
  // A victim always knows, unless they've been given no reason to.
  const seen = folk.filter((npc) => npc !== victim && !npc.asleep && (loud || canWitness(npc)));
  if (victim && !unaware) seen.unshift(victim);
  if (place && loud) for (const { res } of whoIsIn(place)) seen.push(res);
  if (!seen.length) {
    if (kind === "theft" || kind === "breakin" || kind === "pickpocket") logEvent("Crime", "Nobody saw.");
    return false;
  }
  const fine = Math.round(crime.fine + worth * 0.8);
  const record = lawRecord();
  record.bounty += fine;
  record.crimes[kind] = (record.crimes[kind] || 0) + 1;
  record.at = worldMinutes();
  player.reputation -= 1;
  const witness = seen.find((npc) => npc !== victim) || seen[0];
  if (witness !== victim && witness.speech !== undefined) Object.assign(witness, { speech: { theft: "Thief! I saw that!", breakin: "Hey! Get away from that door!", assault: "Somebody call the watch!", pickpocket: "Watch your purse! That one's a thief!" }[kind] || "I saw that!", speechTimer: 4 });
  for (const npc of seen) if (npc !== victim && npc.attitude !== undefined) npc.attitude = Math.max(0, npc.attitude - 1);
  fxBanner?.(`${fine} Gold Bounty`, `${crime.name}, ${lawPlace()}`);
  logEvent("Crime", `${crime.name}. ${witness.name} saw you. ${fine} gold added to your bounty in ${lawPlace()}.`);
  lawState.wait = 3;
  drawBounty();
  saveGame();
  return true;
}

function drawBounty() {
  const line = document.getElementById("bountyLine");
  const owed = bountyHere();
  const text = owed > 0 ? `Wanted here: ${owed} gold` : "";
  if (line.textContent !== text) {
    line.textContent = text;
    line.title = owed ? Object.entries(lawRecord().crimes).map(([kind, n]) => `${CRIMES[kind].name}${n > 1 ? ` ×${n}` : ""}`).join(", ") : "";
    line.classList.toggle("hidden", !owed);
  }
}

// ------------------------------------------------------------------ The watch

const lawState = { wait: 0, beat: 0 };

function tickLaw(delta) {
  lawState.wait -= delta;
  lawState.beat -= delta;
  if (lawState.beat > 0) return;
  lawState.beat = 0.5;
  drawBounty();
  if (lawState.wait > 0 || bountyHere() < 10 || combatState || activeNpc || activeSite || lootState || minigame || characterUiOpen || worldMapOpen || inventoryVisible) return;
  if (gameMode !== "world" && !room) return;
  const guard = townsfolkNear(7).filter(isWatch).find((npc) => canWitness(npc, 7));
  if (guard) confront(guard);
}

{
  const base = sceneFolk;
  sceneFolk = (title) => (lawState.guard?.name === title ? lawState.guard : base(title));
}

function confront(guard) {
  lawState.guard = guard;
  lawState.wait = 12;
  cancelWalk?.();
  const owed = bountyHere();
  const record = lawRecord();
  const crimes = Object.keys(record.crimes).map((kind) => CRIMES[kind].name.toLowerCase());
  const days = clamp(Math.ceil(owed / 40), 1, 7);
  guard.facing = lifeFace(guard.x, guard.y, player.x, player.y);
  player.facing = lifeFace(player.x, player.y, guard.x, guard.y);
  const today = Math.floor(worldMinutes() / 1440);
  showStoryPanel({
    eyebrow: guard.role, title: guard.name,
    text: `"Stop right there." ${guard.name} steps into your path, one hand on a weapon. "There's a price on you in ${lawPlace()}: ${owed} gold, for ${crimes.join(", ") || "trouble"}. How do you want to do this?"`,
    options: [
      { label: `Pay the ${owed} gold`, detail: player.gold < owed ? `You have ${player.gold}` : "Stolen goods are taken back", disabled: player.gold < owed, run: () => settleLaw(guard, "paid") },
      { label: `Go to the cells: ${days} ${days > 1 ? "days" : "day"}`, detail: "Your debt is cleared, and stolen goods are taken back", run: () => goToJail(guard, days) },
      { label: "Talk your way out of it", detail: record.talked === today ? "You've used up your excuses today" : "Persuasion", disabled: record.talked === today, run: () => talkDownWatch(guard, owed, today) },
      { label: "Run for it", detail: "They'll be looking for you", leave: true, run: () => { closeSkillSite(); lawState.wait = 12; showPrompt("Go!"); } },
      { label: "Draw your weapon", detail: "Resisting the watch is a crime as well", run: () => { closeSkillSite(); commitCrime("resist", guard); fightWatch(guard); } },
    ],
  });
}

function takeStolen() {
  const place = lawPlace();
  const gone = player.inventory.filter((item) => item.stolen === place);
  for (const item of gone) removeInventoryItem(item.uid);
  tidyGear();
  syncPlayerDerived();
  return gone.map((item) => item.name);
}

function clearLaw() {
  Object.assign(lawRecord(), { bounty: 0, crimes: {} });
  drawBounty();
}

function settleLaw(guard) {
  player.gold -= bountyHere();
  const gone = takeStolen();
  clearLaw();
  coinSound(2);
  logEvent("Law", `You pay your fine in ${lawPlace()}.${gone.length ? ` Taken back: ${gone.join(", ")}.` : ""}`);
  updateHud();
  saveGame();
  showStoryPanel({ eyebrow: guard.role, title: guard.name, text: `${guard.name} counts it twice. "That squares it. Keep your nose clean."`, notes: gone.length ? [`- Taken back: ${gone.join(", ")}`] : [], options: [{ label: "Go", leave: true, run: closeSkillSite }] });
}

function talkDownWatch(guard, owed, today) {
  lawRecord().talked = today;
  const roll = rollD20("cha", 12 + Math.min(12, Math.floor(owed / 20)), "Talking to the watch", { skill: "persuasion" });
  setTimeout(() => {
    if (combatState || activeSite?.title !== guard.name) return;
    if (roll.success) {
      lawRecord().bounty = Math.floor(owed / 2);
      lawState.wait = 90;
      drawBounty();
      saveGame();
      showStoryPanel({ eyebrow: guard.role, title: guard.name, text: `${guard.name} looks at you for a long moment. "I'll see it halved, and I haven't seen you. Settle the rest before somebody less patient finds you."`, notes: [`+ Your bounty is now ${bountyHere()} gold`], options: [{ label: "Go", leave: true, run: closeSkillSite }] });
    } else confront(guard);
  }, prefersReducedMotion ? 0 : 1300);
}

function goToJail(guard, days) {
  showStoryPanel({
    eyebrow: "The cells", title: "Locked Up", text: `Straw, a bucket, and a window too small for a cat. ${days > 1 ? `${days} days` : "A day"}, they tell you. The lock is old.`,
    options: [
      { label: "Serve your time", detail: `${days} ${days > 1 ? "days pass" : "day passes"}`, run: () => {
        const gone = takeStolen();
        clearLaw();
        for (let i = 0; i < days; i += 1) advanceWorldTime(1440);
        player.hp = player.maxHp;
        const word = `You served ${days} ${days > 1 ? "days" : "day"} in ${lawPlace()}.`;
        logEvent("Law", `${word}${gone.length ? ` Taken back: ${gone.join(", ")}.` : ""}`);
        leaveCells();
        showPrompt("They let you out into the light. You owe nothing here.");
      } },
      { label: "Work at the lock", detail: "Sleight of Hand. If they catch you, it's worse", run: () => {
        const roll = rollD20("dex", 15, "The cell lock", { skill: "sleight" });
        setTimeout(() => {
          if (roll.success) {
            advanceWorldTime(240);
            lawState.wait = 60;
            commitCrime("escape", guard);
            leaveCells();
            showPrompt("The door swings open. Go quietly.");
          } else {
            lawRecord().bounty += 20;
            drawBounty();
            goToJail(guard, Math.min(7, days + 1));
          }
        }, prefersReducedMotion ? 0 : 1300);
      } },
    ],
  });
}

function leaveCells() {
  closeSkillSite();
  if (room) leaveTavern();
  const hall = worldModel?.buildings.find((building) => building.kind === "Longhouse");
  if (hall) {
    placePlayerAt(hall.entryX, hall.entryY);
    preloadChunks();
    resetPartyPositions(true);
    snapCamera();
  }
  fxIris();
  updateHud();
  saveGame();
}

// ------------------------------------------------------------------ Fights with townsfolk

let startedByThem = false;
function fightWatch(guard) {
  startedByThem = true;
  activeNpc = guard;
  try {
    startBrawl();
  } finally {
    startedByThem = false;
  }
}
{
  const baseBreak = checkBreakingPoint;
  checkBreakingPoint = function checkBreakingPointTheirs(npc, caught) {
    startedByThem = true;
    try {
      baseBreak(npc, caught);
    } finally {
      startedByThem = false;
    }
  };
  const baseBrawl = startBrawl;
  startBrawl = function startBrawlSeen() {
    const npc = activeNpc;
    if (npc && !startedByThem && !npc.story && !npc.adventurer) commitCrime("assault", npc);
    baseBrawl();
  };
  const baseStart = startCombat;
  startCombat = function startCombatWithOwners(target, options) {
    if (target?.pen && target.type && !combatState) commitCrime("livestock", null);
    // The watch train for people like you.
    if (isWatch(target?.npcRef) && !combatState) {
      const captain = /Captain/.test(target.npcRef.role) ? 1 : 0;
      const hp = 11 + captain * 14 + player.level * (5 + captain * 3);
      Object.assign(target, { hp, maxHp: hp, ac: 16 + captain, attackBonus: 3 + captain + Math.floor(player.level / 3), damage: [1 + Math.floor(player.level / 9), 8, 1 + captain + Math.floor(player.level / 5)] });
    }
    return baseStart(target, options);
  };

  const baseTick = tickWorldClock;
  tickWorldClock = function tickClockAndLaw(delta) {
    baseTick(delta);
    tickLaw(delta);
  };
  // Small things are forgotten in time.
  const baseTime = advanceWorldTime;
  advanceWorldTime = function advanceTimeAndForget(minutes) {
    baseTime(minutes);
    for (const record of Object.values(lawBook())) {
      if (!record.bounty) continue;
      record.bounty = Math.max(0, record.bounty - (minutes / 1440) * 8);
      if (record.bounty < 1) Object.assign(record, { bounty: 0, crimes: {} });
    }
  };

  // Nobody buys back their neighbour's silver. A peddler doesn't ask.
  const baseSell = sellPrice;
  sellPrice = function sellPriceUnlessStolen(npc, item) {
    if (item.stolen && npc.role !== "Peddler" && item.stolen === lawPlace()) return 0;
    return baseSell(npc, item);
  };
  const baseStack = stackKey;
  stackKey = (item) => `${baseStack(item)}${item.stolen ? `|${item.stolen}` : ""}`;
  const baseTraits = gearTraits;
  gearTraits = (item) => (item.stolen ? [...baseTraits(item), `!Stolen in ${item.stolen}. Only a peddler will buy it there`] : baseTraits(item));
  const basePrice = priceFor;
  priceFor = (npc, entry) => Math.ceil(basePrice(npc, entry) * (bountyHere() >= 60 ? 1.25 : 1));

  const baseHello = helloFrom;
  helloFrom = function helloToTheWanted(npc, first) {
    const owed = bountyHere();
    if (owed < 40 || npc.story || npc.adventurer || (npc.attitude ?? 2) >= 3) return baseHello(npc, first);
    if (isWatch(npc)) return `"You. Don't go anywhere."`;
    return `"${talkPick(["I know your face. There's a price on it.", "You're the one they're looking for. I don't want any trouble.", "Say what you want and go. I'm not supposed to be seen with you."], npc.id, "law")}"`;
  };
}
