"use strict";
// Every building with a door has an inside. Shops and shrines are open to anyone while
// they're open. Homes are not: knock, or find another way in.

const ROOM_KINDS = {
  Cottage: { size: [10, 8], floor: "#8f6a42", wall: "#a58a63", things: [["bed", 8, 2, 1, 2], ["chest", 8, 5, 1, 1], ["table", 3, 4, 2, 1], ["cupboard", 5, 2, 1, 1], ["barrel", 1, 2, 1, 1], ["hearth", 2, 1, 2, 1]] },
  Farmhouse: { size: [12, 9], floor: "#87653f", wall: "#9c7d55", things: [["bed", 10, 2, 1, 2], ["bed", 8, 2, 1, 2], ["chest", 10, 5, 1, 1], ["table", 3, 5, 3, 1], ["cupboard", 5, 2, 1, 1], ["sacks", 1, 2, 1, 1], ["barrel", 1, 3, 1, 1], ["hearth", 2, 1, 2, 1]] },
  Store: { size: [12, 9], floor: "#8c6a46", wall: "#7f6547", open: [7, 20], things: [["counter", 4, 4, 4, 1], ["shelf", 2, 2, 2, 1], ["shelf", 5, 2, 2, 1], ["shelf", 8, 2, 2, 1], ["barrel", 10, 4, 1, 1], ["barrel", 10, 5, 1, 1], ["sacks", 1, 6, 1, 1], ["chest", 10, 2, 1, 1]] },
  Forge: { size: [12, 9], floor: "#5f5952", stone: true, wall: "#5c564f", open: [6, 20], things: [["furnace", 2, 1, 2, 1], ["anvil", 5, 4, 1, 1], ["rack", 7, 2, 2, 1], ["sacks", 1, 3, 1, 1], ["counter", 7, 5, 3, 1], ["chest", 10, 2, 1, 1]] },
  Bakery: { size: [10, 8], floor: "#97734b", wall: "#a88c66", open: [5, 19], things: [["oven", 2, 1, 2, 1], ["counter", 4, 4, 3, 1], ["shelf", 6, 2, 2, 1], ["sacks", 1, 4, 1, 1], ["sacks", 1, 5, 1, 1]] },
  Shrine: { size: [10, 10], floor: "#6d675f", stone: true, wall: "#777066", open: [0, 24], things: [["altar", 4, 2, 2, 1], ["offering", 7, 2, 1, 1], ["candles", 2, 2, 1, 1], ["pew", 1, 5, 3, 1], ["pew", 6, 5, 3, 1], ["pew", 1, 7, 3, 1], ["pew", 6, 7, 3, 1]] },
  Tannery: { size: [12, 8], floor: "#75573a", wall: "#7d6243", open: [7, 19], things: [["vat", 2, 2, 1, 1], ["vat", 4, 2, 1, 1], ["workbench", 6, 4, 3, 1], ["hides", 7, 2, 2, 1], ["chest", 10, 2, 1, 1]] },
  Workshop: { size: [12, 8], floor: "#92714b", wall: "#86694a", open: [7, 19], things: [["workbench", 3, 4, 3, 1], ["lumber", 2, 2, 2, 1], ["rack", 6, 2, 2, 1], ["barrel", 9, 2, 1, 1], ["chest", 10, 2, 1, 1]] },
  Fletcher: { size: [10, 8], floor: "#8a6b46", wall: "#7c6647", open: [7, 19], things: [["workbench", 3, 4, 3, 1], ["rack", 2, 2, 2, 1], ["rack", 5, 2, 2, 1], ["chest", 8, 2, 1, 1]] },
  Mill: { size: [10, 8], floor: "#96774f", wall: "#8f7a5a", open: [6, 19], things: [["millstone", 4, 3, 2, 2], ["sacks", 1, 2, 1, 1], ["sacks", 2, 2, 1, 1], ["sacks", 8, 2, 1, 1], ["sacks", 8, 3, 1, 1]] },
  Stable: { size: [12, 8], floor: "#7a6040", wall: "#6f5438", open: [5, 22], things: [["hay", 1, 2, 2, 1], ["stall", 4, 2, 2, 1], ["stall", 7, 2, 2, 1], ["hay", 10, 2, 1, 1], ["barrel", 1, 5, 1, 1]] },
  Longhouse: { size: [16, 10], floor: "#77593a", wall: "#6d5138", open: [7, 21], things: [["hearth", 7, 1, 2, 1], ["table", 5, 5, 6, 1], ["rack", 2, 2, 2, 1], ["cupboard", 12, 2, 1, 1], ["desk", 12, 5, 2, 1], ["chest", 14, 2, 1, 1]] },
};
const THING_NAMES = { chest: "chest", cupboard: "cupboard", barrel: "barrel", sacks: "sacks", shelf: "shelves", rack: "rack", counter: "till", offering: "offering box", desk: "desk", hides: "drying rack", lumber: "timber stack" };
const HOLDS = {
  chest: { Store: [["silver_ring", 2], ["healing_potion", 2], ["silver_locket", 1], ["amethyst", 1], ["silver_ingot", 2]], Forge: [["steel_ingot", 4], ["silver_ingot", 1], ["whetstone", 3], ["iron_ore", 3]], Longhouse: [["silver_chalice", 2], ["gold_ring", 2], ["garnet", 2], ["healing_potion", 3], ["gilt_mirror", 1]], other: [["silver_ring", 2], ["copper_ring", 4], ["silver_locket", 1], ["linen", 4], ["old_journal", 1], ["healing_potion", 1], ["quartz", 2], ["prayer_beads", 1]] },
  cupboard: { other: [["country_loaf", 4], ["wheel_cheese", 2], ["honey_jar", 2], ["dried_meat", 3], ["wine_bottle", 1], ["stolen_spoon", 1], ["apple_bundle", 3]] },
  barrel: { other: [["apple_bundle", 4], ["smoked_fish", 3], ["hardtack", 3], ["dried_meat", 2]] },
  sacks: { Forge: [["charcoal", 4], ["iron_ore", 1]], other: [["apple_bundle", 3], ["hardtack", 3], ["linen", 1]] },
  shelf: { Bakery: [["country_loaf", 4], ["sweet_roll", 4], ["honey_cake", 1]], other: [["rations", 4], ["tallow_candles", 3], ["linen", 3], ["glass_vial", 3], ["waterskin", 1], ["acid_vial", 0.4]] },
  rack: { Fletcher: [["arrows", 4], ["shortbow", 2], ["bolts", 2], ["ash_timber", 3]], Workshop: [["ash_timber", 4], ["club", 1], ["quarterstaff", 2]], Longhouse: [["spear", 4], ["steel_shield", 1], ["shortsword", 2]], other: [["dagger", 3], ["shortsword", 2], ["handaxe", 2], ["longsword", 1], ["iron_mace", 1]] },
  counter: { other: [["merchant_seal", 0.2], ["copper_ring", 1]], gold: [4, 16] },
  offering: { other: [["prayer_beads", 1]], gold: [3, 12] },
  desk: { other: [["old_journal", 1], ["torn_map", 1], ["merchant_seal", 1]], gold: [2, 10] },
  hides: { other: [["cured_leather", 3], ["plain_hide", 2], ["thick_leather", 1]] },
  lumber: { other: [["ash_timber", 1]] },
};
const WORK_AT = { anvil: "smith", furnace: "smith", oven: "cook", workbench: "wood" };

const roomMemory = () => (worldMemory.rooms ||= {});
const roomRecord = (id) => (roomMemory()[id] ||= {});
const hourNow = () => worldClock / 60;
const isPublic = (building) => !!ROOM_KINDS[building.kind]?.open;
function isOpenNow(building) {
  const hours = ROOM_KINDS[building.kind]?.open;
  return !!hours && hourNow() >= hours[0] && hourNow() < hours[1];
}
const roomHas = (kind) => !!room?.things.some((thing) => (thing.kind === kind || (kind === "anvil" && thing.kind === "furnace")) && Math.hypot(thing.cx - player.x, thing.cy - player.y) < TILE * 3.5);

// ------------------------------------------------------------------ Going in and out

let doorNear = null;
function nearestDoor() {
  if (gameMode !== "world" || !worldModel) return null;
  let best = null;
  let bestAway = TILE * 1.05;
  for (const building of worldModel.buildings) {
    if (!ROOM_KINDS[building.kind] || building.entryX === undefined) continue;
    const away = Math.hypot(building.entryX - player.x, building.entryY - player.y);
    if (away < bestAway) [best, bestAway] = [building, away];
  }
  return best;
}

const isUnlocked = (building) => (roomRecord(building.id).unlocked || 0) > worldMinutes();

function useDoor(building) {
  if (isOpenNow(building)) return enterRoom(building, { guest: true });
  if (isUnlocked(building)) return enterRoom(building, {});
  return openLockedDoor(building);
}

// Everyone who's home, or at work, just now.
function whoIsIn(building) {
  const gone = worldMemory.recruited || {};
  const list = [];
  const open = isOpenNow(building);
  for (const res of worldModel?.residents || []) {
    if (gone[res.id] || !res.life) continue;
    const goal = lifeGoal(res, worldClock);
    const works = open && res.id.startsWith(`${building.id}:resident`) && worldClock >= res.life.start && worldClock < res.life.end;
    if ((goal?.inside && !goal.away && goal.bId === building.id) || works) list.push({ res, asleep: !works && (worldClock >= res.life.bed || worldClock < res.life.wake) });
  }
  // A shop with its door open has somebody minding it.
  if (open && !list.some((entry) => !entry.asleep)) {
    const keeper = (worldModel?.residents || []).find((res) => res.life && !gone[res.id] && res.id.startsWith(`${building.id}:resident`));
    if (keeper) list.push({ res: keeper, asleep: false });
  }
  return list.filter((entry) => !(townLive.get(entry.res.id)?.npc || entry.res).knockedOut).slice(0, 5);
}

function layOutRoom(building) {
  const plan = ROOM_KINDS[building.kind];
  const [w, h] = plan.size;
  const things = plan.things.map(([kind, x, y, tw, th], index) => ({ kind, x, y, w: tw, h: th, index, cx: (x + tw / 2) * TILE, cy: (y + th / 2) * TILE }));
  return { id: building.id, label: building.label, kind: building.kind, plan, w, h, things, solids: [{ x: 0, y: 0, w, h: 2 }, ...things.filter((thing) => thing.kind !== "candles" || true)], building };
}

let patronsKept = null;
function clearRoom() {
  if (!room) return;
  room = null;
  tavernPatrons = patronsKept || [];
  patronsKept = null;
  Object.assign(tavernSize, { w: 16, h: 12 });
}

function enterRoom(building, { guest = false } = {}) {
  const inside = whoIsIn(building);
  worldReturnPosition = { x: building.entryX, y: building.entryY };
  closeNpc();
  closeSkillSite();
  closeQuestPanel();
  fxIris();
  patronsKept = tavernPatrons;
  tavernPatrons = [];
  room = { ...layOutRoom(building), guest, since: 0, warned: 0 };
  Object.assign(tavernSize, { w: room.w, h: room.h });
  gameMode = "tavern";
  const door = roomDoor();
  Object.assign(player, { x: door.x, y: door.y, fromX: door.x, fromY: door.y, targetX: door.x, targetY: door.y, moving: false, facing: "up" });
  const beds = room.things.filter((thing) => thing.kind === "bed");
  const spots = freeTavernSpots(mulberry32(hashString(`${building.id}:${Math.floor(worldClock / 60)}`))).filter((spot) => Math.hypot(spot.x - door.x, spot.y - door.y) > TILE * 2);
  const behind = room.things.find((thing) => ["counter", "anvil", "workbench", "altar", "desk"].includes(thing.kind));
  for (const { res, asleep } of inside) {
    const visitor = { ...(townLive.get(res.id)?.npc || res), visitor: true, life: null, path: null, wander: false, asleep, act: asleep ? null : "chat", inside: null };
    restoreNpc(visitor);
    const bed = asleep ? beds.shift() : null;
    let spot = null;
    if (!asleep && behind && !tavernPatrons.length) {
      const tx = behind.x + Math.floor(behind.w / 2);
      const at = { x: (tx + 0.5) * TILE, y: (behind.y + (behind.kind === "altar" ? 1.5 : -0.5)) * TILE };
      if (!isTavernBlocked(at.x, at.y)) spot = at;
    }
    spot ||= bed ? { x: bed.cx, y: bed.cy } : spots.shift();
    if (!spot) continue;
    standAt(visitor, spot.x, spot.y);
    visitor.facing = "down";
    visitor.inBed = !!bed;
    tavernPatrons.push(visitor);
  }
  snapCamera();
  resetPartyPositions(true);
  ui.areaName.textContent = room.label;
  updateHud();
  logEvent("Enter", tavernPatrons.length ? `${room.label}. ${tavernPatrons.every((npc) => npc.asleep) ? "Someone is breathing slowly in the dark." : `${tavernPatrons.filter((npc) => !npc.asleep).map((npc) => npc.name).join(" and ")} ${tavernPatrons.filter((npc) => !npc.asleep).length > 1 ? "look" : "looks"} up.`}` : `${room.label}. Nobody's here.`);
}

{
  const baseLeave = leaveTavern;
  leaveTavern = function leaveRoomOrTavern() {
    const was = room;
    baseLeave();
    if (was) {
      clearRoom();
      resetPartyPositions(true);
    }
  };
  const baseEnter = enterTavern;
  enterTavern = function enterTavernProper() {
    clearRoom();
    baseEnter();
  };
}

// ------------------------------------------------------------------ A locked door

const LOCKS = { Cottage: 12, Farmhouse: 11, Store: 16, Forge: 15, Longhouse: 18 };

function openLockedDoor(building) {
  const record = roomRecord(building.id);
  const shop = isPublic(building);
  const inside = whoIsIn(building);
  const awake = inside.filter((entry) => !entry.asleep);
  const dc = LOCKS[building.kind] || 14;
  const jammed = record.jammed === Math.floor(worldMinutes() / 1440);
  const hasPicks = countInventoryItems("thieves_tools") > 0;
  const crowbar = countInventoryItems("crowbar") > 0;
  const lines = [shop ? `${building.label} is shut. ${capitalize(hourWords(ROOM_KINDS[building.kind].open[0]))} until ${hourWords(ROOM_KINDS[building.kind].open[1])}, says the board.` : `The door of ${building.label} is locked.`];
  if (awake.length) lines.push("You can hear someone moving about inside.");
  else if (inside.length) lines.push("It's dark, and very quiet.");
  const options = [{ label: "Knock", detail: "It's the polite thing", run: () => knockOn(building, awake, inside) }];
  options.push({
    label: "Pick the lock", detail: hasPicks ? "Sleight of Hand. Quiet, if nobody's looking" : "You need thieves' tools", disabled: !hasPicks || jammed,
    run: () => {
      const trained = player.classId === "rogue" || player.record?.backgroundId === "criminal" || player.record?.backgroundId === "urchin";
      const roll = rollD20("dex", dc, "Picking the lock", { proficient: trained });
      advanceWorldTime(3);
      commitCrime("breakin", null, { quiet: true, place: building });
      if (roll.success) letYourselfIn(building, "The last pin lifts, and the lock turns over.");
      else {
        if (roll.roll === 1 || roll.total <= dc - 8) record.jammed = Math.floor(worldMinutes() / 1440);
        doorSays(building, roll.roll === 1 || roll.total <= dc - 8 ? "Something snaps inside the lock. Nobody will be picking it today." : "It won't give. You could try again.");
      }
    },
  }, {
    label: "Force the door", detail: `Athletics${crowbar ? ", with your crowbar" : ""}. Everyone nearby will hear it`,
    run: () => {
      const roll = rollD20("str", dc + 1, "Forcing the door", { skill: "athletics", adv: crowbar ? "crowbar" : undefined });
      fxShake(5);
      combatSound?.("hit");
      commitCrime("breakin", null, { loud: true, place: building });
      if (roll.success) letYourselfIn(building, "Wood splinters, and the door swings in.", true);
      else doorSays(building, "It shudders in its frame, and holds.");
    },
  }, { label: "Leave it", leave: true, run: closeSkillSite });
  showStoryPanel({ eyebrow: worldTimeLabel(), title: building.label, text: lines.join(" "), options });
}

const hourWords = (hour) => (hour === 0 || hour === 24 ? "midnight" : hour === 12 ? "noon" : `${hour % 12} in the ${hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}`);

function doorSays(building, text) {
  setTimeout(() => {
    if (combatState || activeSite?.kind !== "storyPanel" || activeSite.title !== building.label) return;
    showStoryPanel({ eyebrow: worldTimeLabel(), title: building.label, text, options: [{ label: "Try something else", run: () => openLockedDoor(building) }, { label: "Walk away", leave: true, run: closeSkillSite }] });
  }, prefersReducedMotion ? 0 : 1100);
}

function letYourselfIn(building, text, loud = false) {
  roomRecord(building.id).unlocked = worldMinutes() + 12 * 60;
  logEvent("Door", text);
  setTimeout(() => {
    if (combatState || activeSite?.title !== building.label) return;
    enterRoom(building, {});
    if (loud) for (const npc of tavernPatrons) wakeSleeper(npc);
  }, prefersReducedMotion ? 0 : 1100);
}

function knockOn(building, awake, inside) {
  const live = awake[0] && (townLive.get(awake[0].res.id)?.npc || awake[0].res);
  const late = hourNow() >= 21.5 || hourNow() < 6.5;
  if (!live) {
    doorSays(building, inside.length ? "Nobody comes. Somewhere inside, somebody turns over." : "You knock, and wait. Nobody's home.");
    return;
  }
  const welcome = (live.attitude ?? 2) >= (late ? 4 : 2) && bountyHere() < 60;
  showStoryPanel({
    eyebrow: live.role, title: building.label,
    text: welcome ? `${live.name} opens the door a crack, then all the way. "${late ? "At this hour? Well, since it's you." : (live.attitude ?? 2) >= 3 ? "Oh, it's you! Come in, come in." : "Yes? Well, come in out of the weather, then. Wipe your feet."}"` : `${live.name} talks through the door. "${bountyHere() >= 60 ? "I know who you are. Go away, or I'll shout for the watch." : late ? "Do you know what time it is? Go away." : "Not today, thank you."}"`,
    options: welcome ? [{ label: "Go in", run: () => { closeSkillSite(); enterRoom(building, { guest: true }); } }, { label: "Not now", leave: true, run: closeSkillSite }] : [{ label: "Leave", leave: true, run: closeSkillSite }],
  });
}

// ------------------------------------------------------------------ Things in a room

function thingInReach() {
  if (!room || combatState) return null;
  let best = null;
  let bestAway = Infinity;
  for (const thing of room.things) {
    if (!THING_NAMES[thing.kind] && !WORK_AT[thing.kind] && !["altar", "bed"].includes(thing.kind)) continue;
    const dx = Math.max(thing.x * TILE - player.x, 0, player.x - (thing.x + thing.w) * TILE);
    const dy = Math.max(thing.y * TILE - player.y, 0, player.y - (thing.y + thing.h) * TILE);
    const away = Math.hypot(dx, dy);
    if (away < TILE * 0.75 && away < bestAway) [best, bestAway] = [thing, away];
  }
  return best;
}

const thingEmpty = (thing) => (roomRecord(room.id).taken || {})[thing.index] > worldMinutes() - 5 * 1440;

function thingPrompt(thing) {
  if (HOLDS[thing.kind]) return thingEmpty(thing) ? "" : `Space: steal from the ${THING_NAMES[thing.kind]}`;
  if (thing.kind === "altar") return "Space: pray at the altar";
  if (thing.kind === "bed") return "";
  const trade = room.kind === "Tannery" && thing.kind === "workbench" ? "leather" : WORK_AT[thing.kind];
  return trade && countInventoryItems(TRADES[trade].tool) ? `Space: use the ${{ furnace: "forge", anvil: "anvil", oven: "oven", workbench: "workbench" }[thing.kind]}` : "";
}

function useThing(thing) {
  if (HOLDS[thing.kind]) return stealFrom(thing);
  if (thing.kind === "altar") return prayHere();
  return openBench(room.kind === "Tannery" && thing.kind === "workbench" ? "leather" : WORK_AT[thing.kind]);
}

function stealFrom(thing) {
  const holds = HOLDS[thing.kind];
  const random = mulberry32(hashString(`${room.id}:${thing.index}:${Math.floor(worldMinutes() / (5 * 1440))}`));
  const pool = holds[room.kind] || holds.other;
  const items = [];
  const count = 1 + Math.floor(random() * 2.6);
  for (let i = 0; i < count; i += 1) {
    const id = weightedChoice(random, pool);
    if (itemCatalog[id]) items.push(createItem(id, { ...(itemCatalog[id].bundle ? { qty: itemCatalog[id].bundle } : {}), stolen: lawPlace() }));
  }
  const gold = holds.gold ? holds.gold[0] + Math.floor(random() * (holds.gold[1] - holds.gold[0])) : 0;
  (roomRecord(room.id).taken ||= {})[thing.index] = worldMinutes();
  const worth = gold + items.reduce((sum, item) => sum + (item.value || 0), 0);
  openLootWindow({ items, gold }, { title: capitalize(THING_NAMES[thing.kind]), subtitle: `This belongs to someone. Taking it is stealing.` });
  if (lootState) lootState.theft = { worth, done: false };
  if (gold && commitCrime("theft", null, { worth: gold }) && lootState) lootState.theft.done = true;
}

{
  const baseTake = takeLootEntry;
  takeLootEntry = function takeLootEntrySeen(entry, tile, quiet) {
    const took = baseTake(entry, tile, quiet);
    if (took && lootState?.theft && !lootState.theft.done) {
      lootState.theft.done = true;
      commitCrime("theft", null, { worth: lootState.theft.worth });
    }
    return took;
  };
}

function prayHere() {
  const day = Math.floor(worldMinutes() / 1440);
  if (roomRecord("prayers").day === day) {
    showPrompt("You've said your prayers for today.");
    return;
  }
  roomRecord("prayers").day = day;
  player.activeSpells = (player.activeSpells || []).filter((entry) => entry.id !== "shrine:blessing");
  player.activeSpells.push({ id: "shrine:blessing", castId: `shrine:${Date.now()}`, name: "Shrine's Blessing", mods: { gearBless: true }, endsAt: worldMinutes() + 240, conc: false, text: "+1d4 to attacks and saves", color: "#ffe9a8", data: null });
  fxPillar(player.x, player.y, { color: "#ffe9a8", glow: "#ffffff" }, { width: 24, height: 130, life: 0.9 });
  syncPlayerDerived();
  logEvent("Shrine", "You kneel a while. Something settles on you: +1d4 to attacks and saves for four hours.");
  updateHud();
}

{
  let thingNear = null;
  const baseNear = updateNearestNpc;
  updateNearestNpc = function updateNearestInRooms() {
    baseNear();
    thingNear = null;
    doorNear = null;
    if (combatState || activeNpc || activeSite || lootState) return;
    if (room) {
      const busy = nearestNpc && Math.hypot(nearestNpc.x - player.x, nearestNpc.y - player.y) < TILE * 1.1;
      if (nearestNpc?.asleep) hidePrompt();
      const thing = !busy || nearestNpc.asleep ? thingInReach() : null;
      const text = thing && thingPrompt(thing);
      if (text) {
        thingNear = thing;
        showPrompt(text);
      }
      return;
    }
    if (gameMode !== "world" || currentSite || currentObjective || isNearTavernDoor()) return;
    doorNear = nearestDoor();
    if (!doorNear) return;
    showPrompt(isOpenNow(doorNear) || isUnlocked(doorNear) ? `Space: go into ${doorNear.label}` : `Space: ${doorNear.label} (locked)`);
  };
  const baseInteract = interactWithNearestOrActive;
  interactWithNearestOrActive = function interactInRooms() {
    if (minigame || lootState || worldMapOpen || activeNpc || activeSite || combatState) return baseInteract();
    if (thingNear && room) return useThing(thingNear);
    if (doorNear) return useDoor(doorNear);
    if (room && nearestNpc?.asleep && !isNearTavernExit()) return wakeSleeper(nearestNpc, true);
    return baseInteract();
  };
  const baseWalkTarget = walkTargetAt;
  walkTargetAt = function walkTargetOrDoor(wx, wy) {
    if (room) {
      const thing = room.things.find((entry) => wx > entry.x * TILE && wx < (entry.x + entry.w) * TILE && wy > (entry.y - 0.6) * TILE && wy < (entry.y + entry.h) * TILE);
      if (thing && thingPrompt(thing)) return { x: thing.cx, y: (thing.y + thing.h + 0.5) * TILE, reach: TILE * 0.5, name: capitalize(THING_NAMES[thing.kind] || thing.kind), act: () => thingInReach() && useThing(thingInReach()) };
    }
    const found = baseWalkTarget(wx, wy);
    if (found || gameMode !== "world" || !worldModel) return found;
    const building = worldModel.buildings.find((b) => ROOM_KINDS[b.kind] && wx > b.x && wx < b.x + b.w && wy > b.y && wy < b.y + b.h);
    return building ? { x: building.entryX, y: building.entryY, reach: 0, name: building.label, act: () => nearestDoor() === building && useDoor(building) } : null;
  };
}

// ------------------------------------------------------------------ Being where you shouldn't

function wakeSleeper(npc, gently = false) {
  if (!npc.asleep) return;
  npc.asleep = false;
  npc.inBed = false;
  const spot = freeTavernSpots(Math.random).sort((a, b) => Math.hypot(a.x - npc.x, a.y - npc.y) - Math.hypot(b.x - npc.x, b.y - npc.y))[0];
  if (spot) standAt(npc, spot.x, spot.y);
  npc.speech = gently ? "Wh... who's there?" : "Who's there?!";
  npc.speechTimer = 3;
}

let roomBeat = 0;
function tickRoom(delta) {
  if (!room || combatState || activeNpc || activeSite || lootState) return;
  room.since += delta;
  roomBeat -= delta;
  if (roomBeat > 0) return;
  roomBeat = 1;
  if (room.guest && !isPublic(room.building)) return;
  if (room.guest && isOpenNow(room.building)) return;
  if (room.guest && isPublic(room.building)) {
    const keeper = tavernPatrons.find((npc) => !npc.asleep);
    room.guest = false;
    if (keeper) Object.assign(keeper, { speech: "We're closing. Off you go, now.", speechTimer: 4 });
    room.since = -8;
    return;
  }
  for (const npc of tavernPatrons) {
    if (npc.knockedOut) continue;
    if (npc.asleep) {
      const away = Math.hypot(npc.x - player.x, npc.y - player.y) / TILE;
      const quiet = player.sneaking && (player.stealth?.total || 0) >= 10;
      if (Math.random() < (quiet ? 0.004 : away < 3 ? 0.09 : 0.03)) wakeSleeper(npc);
      continue;
    }
    npc.facing = lifeFace(npc.x, npc.y, player.x, player.y);
    if (room.since < 1.5 || !canWitness(npc)) continue;
    room.warned += 1;
    if (room.warned === 1) Object.assign(npc, { speech: randomChoice(Math.random, ["What are you doing in here? Get out!", "Who let you in? Out! Now!", "Thief! Get out of my house!"]), speechTimer: 5 });
    if (room.warned === 7) {
      commitCrime("trespass", npc);
      shiftAttitude(npc, -1);
      Object.assign(npc, { speech: "Watch! Watch! There's somebody in here!", speechTimer: 5 });
    }
    return;
  }
}
{
  const base = tickWorldClock;
  tickWorldClock = function tickClockAndRoom(delta) {
    base(delta);
    tickRoom(delta);
  };
}

// ------------------------------------------------------------------ What it looks like

const roomBakes = new Map();
function roomInterior() {
  const { plan, w, h, kind } = room;
  if (roomBakes.has(kind)) return roomBakes.get(kind);
  const bake = bakeInterior(w, h, () => {
    const W = w * TILE;
    const H = h * TILE;
    if (plan.stone) {
      ctx.fillStyle = shade(plan.floor, -0.35);
      ctx.fillRect(0, 0, W, H);
      const random = mulberry32(hashString(kind));
      for (let ty = 0; ty < h * 2; ty += 1) for (let tx = -1; tx < w * 1.5; tx += 1) {
        ctx.fillStyle = shade(plan.floor, random() * 0.16 - 0.08);
        ctx.fillRect(tx * TILE * 0.7 + (ty % 2) * TILE * 0.35 + 1, ty * TILE * 0.5 + 1, TILE * 0.7 - 2, TILE * 0.5 - 2);
      }
    } else paintWoodFloor(W, H, plan.floor);
    // The back wall, its beam and a window.
    ctx.fillStyle = plan.wall;
    ctx.fillRect(0, 0, W, TILE * 2);
    if (plan.stone) paintStoneCourses(0, 0, W, TILE * 2, plan.wall);
    else for (let x = 0; x < W; x += TILE * 1.5) {
      ctx.fillStyle = "#4a331f";
      ctx.fillRect(x, 0, 6, TILE * 2);
    }
    ctx.fillStyle = "#3b2818";
    ctx.fillRect(0, 0, W, 9);
    ctx.fillRect(0, TILE * 2 - 5, W, 5);
    const wx = kind === "Shrine" ? W / 2 - 17 : W * 0.62;
    ctx.fillStyle = "#3b2818";
    ctx.fillRect(wx - 3, TILE * 0.38 - 3, 40, 40);
    ctx.fillStyle = kind === "Shrine" ? "#d8b35a" : "#bcd6dc";
    ctx.fillRect(wx, TILE * 0.38, 34, 34);
    ctx.fillStyle = "#3b2818";
    ctx.fillRect(wx + 15.5, TILE * 0.38, 3, 34);
    ctx.fillRect(wx, TILE * 0.38 + 15.5, 34, 3);
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(0, TILE * 2, W, 8);
    if (["Cottage", "Farmhouse", "Longhouse", "Shrine"].includes(kind)) {
      const rx = W / 2 - TILE * 1.6;
      const ry = H - TILE * (kind === "Shrine" ? 5.4 : 3.1);
      ctx.fillStyle = kind === "Shrine" ? "#5b2f4c" : kind === "Longhouse" ? "#6e2f28" : "#4d6a5c";
      ctx.fillRect(rx, ry, TILE * 3.2, TILE * (kind === "Shrine" ? 4.4 : 1.5));
      ctx.strokeStyle = "#d9bf80";
      ctx.lineWidth = 2;
      ctx.strokeRect(rx + 5, ry + 5, TILE * 3.2 - 10, TILE * (kind === "Shrine" ? 4.4 : 1.5) - 10);
    }
    const edge = shade(plan.wall, -0.35);
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, TILE * 0.6, H);
    ctx.fillRect(W - TILE * 0.6, 0, TILE * 0.6, H);
    ctx.fillRect(0, H - TILE * 0.7, W / 2 - TILE, TILE * 0.7);
    ctx.fillRect(W / 2 + TILE, H - TILE * 0.7, W / 2, TILE * 0.7);
    const door = ctx.createLinearGradient(0, H - TILE * 0.7, 0, H);
    door.addColorStop(0, "rgba(255,232,176,0.15)");
    door.addColorStop(1, "rgba(255,238,190,0.85)");
    ctx.fillStyle = door;
    ctx.fillRect(W / 2 - TILE, H - TILE * 0.7, TILE * 2, TILE * 0.7);
  });
  roomBakes.set(kind, bake);
  return bake;
}

const box = (x, y, w, h, face, top, lip = 9) => {
  ctx.fillStyle = "rgba(10,6,4,0.32)";
  ctx.fillRect(x + 2, y + h - 3, w, 6);
  ctx.fillStyle = face;
  ctx.fillRect(x, y + lip, w, h - lip);
  ctx.fillStyle = top;
  ctx.fillRect(x - 1, y, w + 2, lip + 1);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(x - 1, y, w + 2, 2);
};
// Each draws in a space `w` by `h` tiles with a tile's height of room above it.
const THING_ART = {
  bed(w, h) {
    box(4, 30, w - 8, h - 36, "#5a3a20", "#6d4829");
    ctx.fillStyle = "#e8dfc8";
    ctx.fillRect(7, 34, w - 14, 20);
    ctx.fillStyle = "#f7f1e2";
    ctx.fillRect(10, 37, w - 20, 12);
    ctx.fillStyle = "#7c3f38";
    ctx.fillRect(6, 55, w - 12, h - 66);
    ctx.fillStyle = "#96524a";
    ctx.fillRect(6, 55, w - 12, 6);
  },
  chest(w, h) {
    box(5, h - 32, w - 10, 28, "#6b4426", "#87592f", 11);
    ctx.fillStyle = "#c79a4e";
    ctx.fillRect(9, h - 32, 3, 28);
    ctx.fillRect(w - 12, h - 32, 3, 28);
    ctx.fillRect(w / 2 - 4, h - 23, 8, 8);
  },
  table(w, h) {
    ctx.fillStyle = "#4b301c";
    for (const x of [6, w - 11]) ctx.fillRect(x, h - 22, 5, 20);
    box(2, h - 34, w - 4, 16, "#5b3b22", "#a5764a", 12);
    ctx.fillStyle = "#d9c083";
    ctx.fillRect(w / 2 - 12, h - 38, 6, 8);
    fillEllipse(w / 2 + 8, h - 29, 8, 3.4, "#d9d1b8");
  },
  desk(w, h) {
    THING_ART.table(w, h);
    ctx.fillStyle = "#efe4c4";
    ctx.fillRect(14, h - 33, 13, 8);
    strokeLine(w - 18, h - 30, w - 11, h - 43, "#f3efe4", 1.6);
  },
  counter(w, h) {
    box(0, h - 38, w, 36, "#5b3b22", "#b08352", 11);
    ctx.fillStyle = "#c79a4e";
    ctx.fillRect(w - 26, h - 46, 16, 11);
    ctx.fillStyle = "#e9d9a4";
    ctx.fillRect(14, h - 42, 18, 6);
  },
  workbench(w, h) {
    box(0, h - 34, w, 32, "#6a4a2c", "#9a7047", 11);
    strokeLine(12, h - 31, 34, h - 27, "#c9d0d7", 3);
    ctx.fillStyle = "#c98f4b";
    ctx.fillRect(w - 38, h - 38, 24, 7);
  },
  cupboard(w, h) {
    box(3, 6, w - 6, h - 10, "#6d4a2b", "#8a6138");
    ctx.fillStyle = "#573819";
    ctx.fillRect(w / 2 - 1, 18, 2, h - 26);
    fillCircle(w / 2 - 5, h / 2 + 6, 1.7, "#e0b457");
    fillCircle(w / 2 + 5, h / 2 + 6, 1.7, "#e0b457");
  },
  shelf(w, h) {
    box(1, 4, w - 2, h - 8, "#4f3520", "#7a5533");
    const colors = ["#8f5a3c", "#5d8f4c", "#c49a43", "#3f6f92", "#d9cfb4", "#a14b3c"];
    for (let row = 0; row < 3; row += 1) {
      const y = 18 + row * ((h - 28) / 3);
      ctx.fillStyle = "#2e1e12";
      ctx.fillRect(5, y - 2, w - 10, (h - 28) / 3 - 3);
      for (let x = 8; x < w - 14; x += 12) {
        ctx.fillStyle = colors[(x * 7 + row * 5) % 6];
        ctx.fillRect(x, y + 5, 8, (h - 28) / 3 - 10);
      }
    }
  },
  rack(w, h) {
    box(1, 14, w - 2, 8, "#5a3b20", "#7b5532", 4);
    for (let x = 12, i = 0; x < w - 6; x += 17, i += 1) {
      strokeLine(x, 18, x, h - 8, i % 2 ? "#7a5633" : "#c9d0d7", i % 2 ? 3 : 4);
      if (i % 2) fillPolygon("#c9d0d7", x - 5, 18, x + 5, 18, x, 4);
      else strokeLine(x - 6, 26, x + 6, 26, "#8a6a3a", 3);
    }
    box(1, h - 12, w - 2, 8, "#5a3b20", "#7b5532", 4);
  },
  barrel(w, h) {
    fillEllipse(w / 2, h - 5, 16, 6, "rgba(10,6,4,0.35)");
    ctx.fillStyle = "#7a5230";
    ctx.beginPath();
    ctx.ellipse(w / 2, h - 23, 16, 20, 0, 0, TAU);
    ctx.fill();
    strokeLine(w / 2 - 15, h - 31, w / 2 + 15, h - 31, "#4d4a48", 3);
    strokeLine(w / 2 - 15, h - 14, w / 2 + 15, h - 14, "#4d4a48", 3);
    fillEllipse(w / 2, h - 39, 12, 4.5, "#a5784a");
  },
  sacks(w, h) {
    fillEllipse(w / 2, h - 5, 17, 6, "rgba(10,6,4,0.35)");
    fillEllipse(w / 2 - 7, h - 17, 11, 14, "#b59a6b");
    fillEllipse(w / 2 + 8, h - 15, 11, 13, "#c7ad7d");
    fillEllipse(w / 2 + 8, h - 28, 4, 3, "#8a7149");
  },
  anvil(w, h) {
    ctx.fillStyle = "#5b3f26";
    ctx.fillRect(w / 2 - 11, h - 20, 22, 17);
    fillPolygon("#767f87", w / 2 - 18, h - 33, w / 2 + 15, h - 33, w / 2 + 9, h - 26, w / 2 + 6, h - 19, w / 2 - 6, h - 19, w / 2 - 8, h - 26);
    ctx.fillStyle = "#aeb7be";
    ctx.fillRect(w / 2 - 18, h - 35, 33, 4);
  },
  altar(w, h) {
    box(2, h - 42, w - 4, 40, "#8f887c", "#c5bdae", 12);
    ctx.fillStyle = "#a03c3c";
    ctx.fillRect(w / 2 - 14, h - 42, 28, 30);
    fillCircle(w / 2, h - 24, 7, "#e9c667");
    for (const x of [12, w - 12]) {
      ctx.fillStyle = "#f4ecd2";
      ctx.fillRect(x - 3, h - 54, 6, 14);
    }
  },
  offering(w, h) {
    box(9, h - 34, w - 18, 31, "#6a4a2c", "#8a6138");
    ctx.fillStyle = "#1c120a";
    ctx.fillRect(w / 2 - 7, h - 31, 14, 3);
  },
  candles(w, h) {
    for (const [x, tall] of [[10, 20], [20, 30], [30, 16]]) {
      ctx.fillStyle = "#efe6cc";
      ctx.fillRect(x - 3, h - 8 - tall, 7, tall);
    }
  },
  pew(w, h) {
    box(2, h - 32, w - 4, 12, "#5a3b20", "#7d5834", 5);
    box(0, h - 18, w, 14, "#4d321b", "#8a6138", 7);
  },
  vat(w, h) {
    fillEllipse(w / 2, h - 8, 19, 8, "rgba(10,6,4,0.35)");
    ctx.fillStyle = "#664428";
    ctx.fillRect(w / 2 - 18, h - 30, 36, 22);
    fillEllipse(w / 2, h - 8, 18, 6, "#664428");
    fillEllipse(w / 2, h - 30, 18, 7, "#8a6138");
    fillEllipse(w / 2, h - 30, 14, 5, "#4a3a22");
  },
  hides(w, h) {
    strokeLine(4, 10, w - 4, 10, "#5a3b20", 4);
    strokeLine(6, 10, 6, h - 4, "#5a3b20", 4);
    strokeLine(w - 6, 10, w - 6, h - 4, "#5a3b20", 4);
    fillPolygon("#a5703e", 14, 12, 38, 12, 40, 40, 26, 50, 13, 40);
    fillPolygon("#c39a6b", 48, 12, w - 12, 12, w - 10, 44, 60, 38, 47, 46);
  },
  lumber(w, h) {
    for (let row = 0; row < 3; row += 1) for (let i = 0; i < 4 - row; i += 1) {
      const y = h - 11 - row * 11;
      ctx.fillStyle = "#a77d4e";
      ctx.fillRect(6 + row * 6, y - 5, w - 12 - row * 12, 10);
      fillCircle(9 + row * 6 + i * 0.1, y, 4.4, "#d9b783");
    }
  },
  millstone(w, h) {
    fillEllipse(w / 2, h - 24, w * 0.44, 24, "#6f6a62");
    fillEllipse(w / 2, h - 36, w * 0.44, 24, "#a39d92");
    fillEllipse(w / 2, h - 40, w * 0.3, 15, "#8d877d");
    ctx.fillStyle = "#5a3b20";
    ctx.fillRect(w / 2 - 5, 8, 10, h - 48);
  },
  hay(w, h) {
    fillEllipse(w / 2, h - 13, w * 0.46, 15, "#b8923f");
    fillEllipse(w / 2, h - 22, w * 0.36, 14, "#d8b45a");
    for (let i = 0; i < 9; i += 1) strokeLine(8 + i * ((w - 16) / 9), h - 24 + (i % 3) * 5, 14 + i * ((w - 16) / 9), h - 12, "#efd27e", 1.4);
  },
  stall(w, h) {
    for (const x of [1, w - 7]) {
      ctx.fillStyle = "#5a3b20";
      ctx.fillRect(x, 10, 6, h - 14);
    }
    for (const y of [22, 38, 54]) {
      ctx.fillStyle = "#7d5834";
      ctx.fillRect(1, y, w - 2, 7);
    }
    fillEllipse(w / 2, h - 8, w * 0.36, 7, "#c9a24c");
  },
};
function hearthArt(w, h) {
  paintStoneCourses(0, 4, w, h - 4, "#7a7468");
  ctx.fillStyle = "#17110d";
  ctx.beginPath();
  ctx.moveTo(12, h);
  ctx.lineTo(12, 38);
  ctx.quadraticCurveTo(w / 2, 14, w - 12, 38);
  ctx.lineTo(w - 12, h);
  ctx.fill();
  ctx.fillStyle = "#3f3127";
  ctx.fillRect(-2, 0, w + 4, 6);
}
Object.assign(THING_ART, { hearth: hearthArt, oven: hearthArt, furnace: hearthArt });

const thingBakes = new Map();
function thingSprite(thing) {
  const key = `${thing.kind}:${thing.w}x${thing.h}`;
  if (!thingBakes.has(key)) {
    const element = makeCanvas(thing.w * TILE * 2, (thing.h + 1) * TILE * 2);
    withContext(element.getContext("2d"), () => {
      ctx.scale(2, 2);
      THING_ART[thing.kind](thing.w * TILE, (thing.h + 1) * TILE);
    });
    thingBakes.set(key, element);
  }
  return thingBakes.get(key);
}

function renderRoom(cam, now, delta, detail) {
  const list = [
    { kind: "player", y: player.y },
    ...tavernPatrons.filter((npc) => !npc.inBed).map((npc) => ({ kind: "npc", y: npc.y, item: npc })),
    ...companionDrawables(cam),
    ...combatDrawFoes().map((foe) => ({ kind: "hostile", y: foe.y, item: foe })),
    ...room.things.map((thing) => ({ kind: "thing", y: (thing.y + thing.h) * TILE - 6, item: thing })),
  ].sort((a, b) => a.y - b.y);
  drawBodies(cam);
  for (const entry of list) {
    guardDraw(entry, () => {
      if (entry.kind === "player") drawPlayer(cam);
      else if (entry.kind === "npc") drawNpc(entry.item, cam, now, detail);
      else if (entry.kind === "companion") drawCompanion(entry.item, cam, now, detail);
      else if (entry.kind === "hostile") drawHostile(entry.item, cam, now, detail);
      else {
        const thing = entry.item;
        const x = thing.x * TILE - cam.x;
        const y = (thing.y - 1) * TILE - cam.y;
        ctx.drawImage(thingSprite(thing), x, y, thing.w * TILE, (thing.h + 1) * TILE);
        const sleeper = thing.kind === "bed" && tavernPatrons.find((npc) => npc.inBed && Math.hypot(npc.x - thing.cx, npc.y - thing.cy) < 6);
        if (sleeper) drawSleeper(sleeper, x, y, now);
      }
    });
  }
  for (const thing of room.things) {
    const x = thing.cx - cam.x;
    const y = (thing.y + thing.h) * TILE - cam.y - 3;
    if (["hearth", "oven", "furnace"].includes(thing.kind)) {
      drawFlame(x - 9, y, 0.8, now, 1);
      drawFlame(x + 8, y, 0.75, now, 4);
      drawFlame(x, y, 1.05, now, 7);
      renderState.frameLights.push({ x, y: y - 8, r: 260, color: "#ffa250", a: 0.9 * torchFlicker(now, 2) });
    } else if (["altar", "candles"].includes(thing.kind)) {
      for (const dx of thing.kind === "altar" ? [-TILE + 12, TILE - 12] : [-10, 0, 10]) drawFlame(x + dx, y - (thing.kind === "altar" ? 50 : 30), 0.3, now, dx);
      renderState.frameLights.push({ x, y: y - 40, r: 220, color: "#ffd890", a: 0.85 * torchFlicker(now, 5) });
    }
  }
  drawParticles(cam, false);
  const lit = tavernPatrons.some((npc) => !npc.asleep) || isOpenNow(room.building);
  const day = hourNow() >= 6 && hourNow() < 20;
  renderState.frameLights.push({ x: player.x - cam.x, y: player.y - cam.y - 14, r: lit || day ? 220 : 120, color: "#ffdcae", a: lit || day ? 0.7 : 0.45 });
  const door = roomDoor();
  if (day) renderState.frameLights.push({ x: door.x - cam.x, y: door.y - cam.y + 30, r: 170, color: "#fff0c4", a: 0.9 });
  if (lit) renderState.frameLights.push({ x: (room.w / 2) * TILE - cam.x, y: 3.4 * TILE - cam.y, r: 260, color: "#ffc98a", a: 0.8 });
  applyLighting(lit ? "rgb(150,112,96)" : day ? "rgb(140,124,118)" : "rgb(62,66,98)", lit ? 0.4 : day ? 0.42 : 0.62, now);
  drawParticles(cam, true);
  emitAmbient(delta, cam);
  if (combatState) drawCombatTop(cam, now);
  drawSpellEffects(cam, now);
  drawOverlays(cam);
}

function drawSleeper(npc, x, y, now) {
  const look = npc.appearance || {};
  const breath = prefersReducedMotion ? 0 : Math.sin(now / 900) * 0.8;
  fillEllipse(x + TILE / 2, y + 44, 9, 9.5, look.skin || "#e0b48a");
  fillEllipse(x + TILE / 2, y + 38, 10, 6.5, look.hair || "#4a3524");
  strokeLine(x + TILE / 2 - 5, y + 45, x + TILE / 2 - 2, y + 45, "#3a271a", 1.2);
  strokeLine(x + TILE / 2 + 2, y + 45, x + TILE / 2 + 5, y + 45, "#3a271a", 1.2);
  fillEllipse(x + TILE / 2, y + 72 + breath, 14, 20 + breath, "#8a4a42");
  ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.sin(now / 700)})`;
  ctx.font = "italic 12px Georgia, serif";
  ctx.fillText("z", x + TILE / 2 + 14, y + 30 - ((now / 90) % 16));
}
