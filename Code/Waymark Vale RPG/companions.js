"use strict";
// Companions: townsfolk, animals and wary wanderers you talk into joining you.
// Up to five follow you about, fight beside you in their own way, and are knocked
// out rather than killed when they fall. They grow with you.

const PARTY_MAX = 5;

const ROLE_CLASS = {
  Smith: "fighter", Guard: "fighter", "Watch Captain": "fighter", Carpenter: "fighter", Cooper: "fighter", Miller: "fighter", Stablehand: "fighter",
  Hunter: "ranger", Scout: "ranger", Goatherd: "ranger", Shepherd: "ranger",
  Peddler: "rogue", Teamster: "rogue", Merchant: "rogue",
  Priest: "cleric",
  Herbalist: "druid", Farmer: "druid",
  Scribe: "wizard",
  Tanner: "fighter", Woodcutter: "fighter", Laborer: "fighter", Brewer: "fighter", Baker: "fighter",
  Fletcher: "ranger",
};

function joinClassId(npc) {
  return npc.adventurer?.classId || ROLE_CLASS[npc.role] || "bard";
}

// How each kind of companion fights.
const COMPANION_CLASSES = {
  fighter: { name: "Fighter", hitDie: 10, ac: 16, weapon: "sword", shield: true, melee: { name: "longsword", dice: [1, 8], type: "slashing" }, style: "Wades in with sword and shield; catches a second wind when hurt." },
  ranger: { name: "Ranger", hitDie: 10, ac: 14, weapon: "dagger", melee: { name: "shortsword", dice: [1, 6], type: "piercing" }, ranged: { name: "longbow", dice: [1, 8], type: "piercing", range: 150, color: "#c9a26b", glow: "#f3e1b6" }, style: "Keeps distance with a longbow and marks prey for extra damage." },
  rogue: { name: "Rogue", hitDie: 8, ac: 14, weapon: "dagger", melee: { name: "rapier", dice: [1, 8], type: "piercing" }, ranged: { name: "shortbow", dice: [1, 6], type: "piercing", range: 80, color: "#b5946b", glow: "#efdcb8" }, style: "Strikes where you've drawn attention: Sneak Attack when an ally is beside the target." },
  cleric: { name: "Cleric", hitDie: 8, ac: 16, weapon: "mace", shield: true, melee: { name: "mace", dice: [1, 6], type: "bludgeoning" }, cantrip: { name: "Sacred Flame", die: 8, type: "radiant", save: "dex", range: 60, color: "#ffe28a", glow: "#fff6d0" }, heals: true, style: "Calls down Sacred Flame and keeps everyone standing with healing." },
  druid: { name: "Druid", hitDie: 8, ac: 13, weapon: "staff", melee: { name: "quarterstaff", dice: [1, 6], type: "bludgeoning" }, cantrip: { name: "Produce Flame", die: 8, type: "fire", attack: true, range: 30, color: "#ff8a3c", glow: "#ffd59a" }, heals: true, style: "Hurls flame and mends wounds." },
  wizard: { name: "Wizard", hitDie: 6, ac: 12, weapon: "staff", melee: { name: "dagger", dice: [1, 4], type: "piercing" }, cantrip: { name: "Fire Bolt", die: 10, type: "fire", attack: true, range: 120, color: "#ff6a2a", glow: "#ffc27a" }, missiles: true, style: "Fire Bolt from afar; Magic Missile when it counts." },
  bard: { name: "Bard", hitDie: 8, ac: 13, weapon: "dagger", melee: { name: "rapier", dice: [1, 8], type: "piercing" }, cantrip: { name: "Vicious Mockery", die: 4, type: "psychic", save: "wis", range: 60, color: "#d58cff", glow: "#f4d8ff" }, heals: true, style: "Mocks foes into faltering and lifts allies with Healing Word." },
};

// Beasts: a dog's bite can knock a foe down; a horse hits hard; a raven pecks at eyes.
const BEAST_STATS = {
  dog: { hp: 9, ac: 12, attack: 4, dice: [1, 6], flat: 2, type: "piercing", speed: 40, verb: "bites", prone: 11, init: 2 },
  cat: { hp: 5, ac: 12, attack: 4, dice: [1, 4], flat: 2, type: "slashing", speed: 40, verb: "claws", init: 2 },
  horse: { hp: 19, ac: 10, attack: 6, dice: [2, 4], flat: 4, type: "bludgeoning", speed: 40, verb: "kicks", init: 0 },
  cow: { hp: 15, ac: 10, attack: 6, dice: [1, 6], flat: 4, type: "piercing", speed: 30, verb: "gores", init: -1 },
  goat: { hp: 6, ac: 10, attack: 3, dice: [1, 4], flat: 1, type: "bludgeoning", speed: 40, verb: "rams", prone: 10, init: 0 },
  pig: { hp: 11, ac: 11, attack: 3, dice: [1, 6], flat: 1, type: "slashing", speed: 40, verb: "tusks", init: 0 },
  sheep: { hp: 6, ac: 10, attack: 2, dice: [1, 4], flat: 0, type: "bludgeoning", speed: 30, verb: "butts", init: 0 },
  deer: { hp: 6, ac: 13, attack: 2, dice: [1, 4], flat: 0, type: "piercing", speed: 50, verb: "kicks", init: 3 },
  chicken: { hp: 2, ac: 11, attack: 1, dice: [1, 2], flat: 0, type: "piercing", speed: 30, verb: "pecks", init: 1 },
  raven: { hp: 3, ac: 12, attack: 4, dice: [1, 2], flat: 0, type: "piercing", speed: 50, verb: "pecks", flies: true, init: 2 },
};

const ANIMAL_DC = { chicken: 8, sheep: 9, dog: 10, cow: 10, pig: 10, goat: 11, horse: 12, cat: 13, raven: 14, deer: 15 };

let partyMode = null;

function party() {
  player.party ||= [];
  return player.party;
}

function partyFull() {
  return party().length >= PARTY_MAX;
}

function profFor(level) {
  return 2 + Math.floor((Math.max(1, level) - 1) / 4);
}

function cantripDice(level) {
  return 1 + (level >= 5) + (level >= 11) + (level >= 17);
}

// Fill in the numbers for a companion at the hero's level.
function refreshCompanion(comp) {
  const L = player.level || 1;
  const prof = profFor(L);
  const before = comp.maxHp || 0;
  comp.level = L;
  comp.kind = comp.name;
  comp.companion = true;
  comp.summon = true;
  comp.statuses ||= [];
  if (comp.ctype === "person") {
    const cls = COMPANION_CLASSES[comp.classId] || COMPANION_CLASSES.bard;
    const avg = Math.floor(cls.hitDie / 2) + 1;
    comp.maxHp = cls.hitDie + 2 + (avg + 2) * (L - 1);
    comp.ac = cls.ac + (L >= 8 ? 1 : 0);
    comp.attackBonus = prof + 3;
    comp.damage = [cls.melee.dice[0], cls.melee.dice[1], 3];
    comp.dtype = cls.melee.type;
    comp.reach = 1;
    comp.speed = 30;
    comp.initBonus = ["ranger", "rogue"].includes(comp.classId) ? 3 : 1;
    comp.spellDc = 8 + prof + 3;
    comp.healsMax = cls.heals ? 1 + Math.ceil(L / 2) : 0;
    comp.missilesMax = cls.missiles ? 1 + Math.ceil(L / 2) : 0;
    comp.look = { shape: "person", color: (cls.ranged || cls.cantrip || {}).color || "#d8d0c0", glow: (cls.ranged || cls.cantrip || {}).glow || "#fff" };
    comp.stats = { type: "humanoid", saves: { str: 1, dex: 2, con: 2, int: 0, wis: 1, cha: 1 }, condImmune: [], immune: [], resist: [] };
  } else if (comp.ctype === "animal") {
    const beast = BEAST_STATS[comp.animalType] || BEAST_STATS.dog;
    comp.maxHp = beast.hp + (L - 1) * Math.max(2, Math.ceil(beast.hp / 3));
    comp.ac = beast.ac + Math.floor((L - 1) / 6);
    comp.attackBonus = beast.attack + Math.floor((L - 1) / 4);
    comp.damage = [beast.dice[0], beast.dice[1], beast.flat + Math.floor((L - 1) / 5)];
    comp.dtype = beast.type;
    comp.reach = 1;
    comp.speed = beast.speed;
    comp.flies = !!beast.flies;
    comp.initBonus = beast.init;
    comp.look = { shape: "animal", color: "#d8c8a0", glow: "#fff" };
    comp.stats = { type: "beast", saves: { str: 2, dex: 2, con: 2, int: -4, wis: 1, cha: -2 }, condImmune: [], immune: [], resist: [] };
  } else {
    // A wary wanderer: keeps its own kit and grows a little with you.
    const base = comp.base;
    comp.maxHp = base.hp + (L - 1) * Math.max(3, Math.ceil(base.hp / 3));
    comp.ac = base.ac + Math.floor((L - 1) / 6);
    comp.attackBonus = base.attack + Math.floor((L - 1) / 4);
    comp.damage = [base.damage[0], base.damage[1], base.damage[2] + Math.floor((L - 1) / 5)];
    comp.dtype = base.dtype || "slashing";
    comp.ranged = base.ranged || null;
    comp.reach = 1;
    comp.speed = 30;
    comp.initBonus = 2;
    comp.look = { shape: "foe", color: "#c9a26b", glow: "#f3e1b6" };
    comp.stats = { ...foeStats({ kind: comp.foeKind }), condImmune: [], immune: [], resist: [] };
  }
  comp.hp = comp.hp === undefined ? comp.maxHp : clamp(comp.hp + Math.max(0, comp.maxHp - before), 0, comp.maxHp);
  comp.heals ??= comp.healsMax || 0;
  comp.missiles ??= comp.missilesMax || 0;
}

function refreshParty() {
  for (const comp of party()) refreshCompanion(comp);
}

function describeCompanion(comp) {
  if (comp.ctype === "person") return `${comp.npc.role} · ${COMPANION_CLASSES[comp.classId].name}`;
  if (comp.ctype === "animal") return `${capitalize(comp.animalType)} · beast`;
  return comp.foeKind;
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// ---------------------------------------------------------------- Joining

function welcomeCompanion(comp, source) {
  refreshCompanion(comp);
  comp.x = snapToTileCenter(source.x ?? player.x);
  comp.y = snapToTileCenter(source.y ?? player.y);
  comp.fromX = comp.targetX = comp.x;
  comp.fromY = comp.targetY = comp.y;
  comp.moving = false;
  comp.facing = "down";
  party().push(comp);
  worldMemory.recruited ||= {};
  if (comp.sourceId) worldMemory.recruited[comp.sourceId] = true;
  removeFromWorld(source);
  fxBurst(comp.x, comp.y - 20, ["#9fe08a", "#f7dd8b", "#ffffff"], 18, 90);
  fxFloat("Joined!", "#9fe08a", comp.x, comp.y - 56, 20);
  logEvent("Companion", `${comp.name} joins you (${describeCompanion(comp)}).`);
  saveGame?.();
  updateHud();
}

function removeFromWorld(source) {
  for (const chunk of chunks.values()) {
    if (chunk.npcs?.includes(source)) chunk.npcs = chunk.npcs.filter((entry) => entry !== source);
    if (chunk.animals?.includes(source)) chunk.animals = chunk.animals.filter((entry) => entry !== source);
    if (chunk.hostiles?.includes(source)) chunk.hostiles = chunk.hostiles.filter((entry) => entry !== source);
  }
  if (typeof tavernPatrons !== "undefined" && tavernPatrons.includes(source)) tavernPatrons.splice(tavernPatrons.indexOf(source), 1);
  if (dungeonState?.hostiles.includes(source)) dungeonState.hostiles = dungeonState.hostiles.filter((entry) => entry !== source);
  if (nearestNpc === source) nearestNpc = null;
  if (nearbyThreat === source) nearbyThreat = null;
}

// Did they already turn you down? Asking again waits for a rest.
function refusedRecently(id) {
  return (player.partyRefusals || {})[id] === (player.restEpoch || 0);
}

function noteRefusal(id) {
  player.partyRefusals ||= {};
  player.partyRefusals[id] = player.restEpoch || 0;
}

function joinDc(npc) {
  return [99, 20, 16, 13, 10][npc.attitude] ?? 16;
}

// Buttons in a conversation: ask them along, or sweeten it with gold.
function companionAskButtons(npc, ask) {
  if (npc === tavernkeeper || npc.knockedOut || gameMode === "dungeon") return;
  if (party().some((comp) => comp.sourceId === npc.id)) return;
  const dc = joinDc(npc);
  if (partyFull()) {
    ask("Join Me", () => say(npc, "You've a full company already."), `Your party is full (${PARTY_MAX}).`);
    return;
  }
  if (refusedRecently(npc.id)) return;
  const cls = COMPANION_CLASSES[joinClassId(npc)];
  ask("Join Me", () => askNpcToJoin(npc, false), `Persuasion · would fight as a ${cls.name}`);
  // Sellswords just want paying.
  if (npc.adventurer && typeof ADV_MOTIVES !== "undefined" && ADV_MOTIVES[npc.adventurer.motive]?.hire) {
    const fee = hireFee(npc);
    ask(`Hire (${fee} gold)`, () => hireNpc(npc, fee), player.gold >= fee ? `No roll: they join for ${fee} gold` : `You need ${fee} gold`);
    return;
  }
  if (player.gold >= 25) ask("Join Me (25 gold)", () => askNpcToJoin(npc, true), `Persuasion with advantage · costs 25 gold if they agree${greedyFor(npc) ? " (they're greedy)" : ""}`);
}

function greedyFor(npc) {
  return typeof npcTraits === "function" && npcTraits(npc).includes("greedy");
}

// Gold buys advantage, and knocks a little off the DC, but never below 25 for working folk.
function paidJoinDc(npc) {
  const dc = joinDc(npc) - (greedyFor(npc) ? 5 : 2);
  return typeof isWorkingFolk === "function" && isWorkingFolk(npc) ? Math.max(25, dc) : dc;
}

function hireNpc(npc, fee) {
  if (player.gold < fee) {
    say(npc, `"${fee} gold. Come back when you have it."`);
    renderConversation();
    return;
  }
  player.gold -= fee;
  logEvent("Companion", `You hire ${npc.name} for ${fee} gold.`);
  recruitNpc(npc, typeof joinLine === "function" ? joinLine(npc, true) : "\"Lead on.\"");
}

function askNpcToJoin(npc, paying) {
  const dc = paying ? paidJoinDc(npc) : joinDc(npc);
  // Nobody helps you talk someone else into leaving home.
  const result = rollD20("cha", dc, `Persuade ${npc.name} to join`, { skill: "persuasion", adv: paying ? "gold offered" : undefined, noHelp: true });
  const line = (ok) => (typeof joinLine === "function" ? joinLine(npc, ok) : `"${ok ? "Lead on, then." : "Not today."}"`);
  if (!result.success) {
    noteRefusal(npc.id);
    say(npc, line(false));
    logEvent("Companion", `${npc.name} turns you down.`);
    renderConversation();
    return;
  }
  if (paying) player.gold -= 25;
  recruitNpc(npc, line(true));
}

function recruitNpc(npc, spoken) {
  say(npc, spoken);
  const comp = {
    id: `comp:${npc.id}`, sourceId: npc.id, name: npc.name, ctype: "person", classId: joinClassId(npc),
    temper: typeof temperFor === "function" ? temperFor(npc) : "steady",
    traits: typeof npcTraits === "function" ? npcTraits(npc).slice() : [],
    npc: { id: npc.id, name: npc.name, role: npc.adventurer ? "Adventurer" : npc.role, ancestry: npc.ancestry, gender: npc.gender, appearance: npc.appearance },
  };
  const spot = { x: npc.x, y: npc.y };
  closeNpc();
  welcomeCompanion(comp, Object.assign(npc, spot));
}

function hasFoodToShare() {
  return player.gold >= 2;
}

// Clicking an animal near you: try to win it over.
async function promptAnimal(animal) {
  if (combatState || typeof askReaction !== "function" || !isPlainAnimal(animal)) return;
  const name = capitalize(animal.type);
  const dc = ANIMAL_DC[animal.type] ?? 12;
  const near = () => Math.hypot(animal.x - player.x, animal.y - player.y) < 92;
  const refused = partyFull() ? "Your party is full." : refusedRecently(animal.id) ? "It won't be won over until you've rested." : "";
  const canCoax = near() && !refused;
  const choice = await askReaction({
    title: `${name}`,
    text: `${canCoax ? `Win it over with Animal Handling. Sharing some food (2 gold of your provisions) gives advantage.` : near() ? refused : `${feetToTarget(animal)} ft away. Get beside it to win it over${beastIsWild(animal) ? "; sneak (Shift), or it will bolt" : ""}.`} ${attackAnimalNote(animal)}`,
    options: [...(canCoax ? [{ value: "coax", label: "Coax it" }, ...(hasFoodToShare() ? [{ value: "food", label: "Offer food (2g)" }] : [])] : []), { value: "attack", label: feetToTarget(animal) > 10 ? `Shoot (${feetToTarget(animal)} ft)` : "Attack" }],
    free: true,
  });
  if (!choice || combatState || animal.defeated) return;
  if (choice === "attack") {
    engageHostile(animal);
    return;
  }
  if (!near()) {
    showPrompt(`The ${animal.type} has moved off.`);
    return;
  }
  if (choice === "food") player.gold -= 2;
  const result = rollD20("wis", dc, `Animal Handling: ${animal.type}`, { skill: "animal", adv: choice === "food" ? "food" : undefined });
  if (!result.success) {
    noteRefusal(animal.id);
    animal.speech = animal.type === "dog" ? "Grr..." : "...";
    animal.speechTimer = 2;
    showPrompt(`The ${animal.type} shies away.`);
    updateHud();
    return;
  }
  const comp = { id: `comp:${animal.id}`, sourceId: animal.id, name: animalName(animal), ctype: "animal", animalType: animal.type, bob: 0 };
  welcomeCompanion(comp, animal);
}

function animalName(animal) {
  const names = { dog: ["Rook", "Bramble", "Scout", "Pepper", "Hound"], cat: ["Smudge", "Whisker", "Ash"], horse: ["Chestnut", "Bracken", "Gale"], cow: ["Clover", "Bess"], goat: ["Nibbles", "Horace"], pig: ["Truffle", "Barley"], sheep: ["Fleece", "Wooly"], deer: ["Fawn", "Hart"], chicken: ["Henrietta", "Cluck"], raven: ["Quill", "Corvus"] }[animal.type] || ["Friend"];
  return names[hashString(animal.id) % names.length];
}

// A wary wanderer up close: talk, or fight.
async function promptWaryEncounter(h) {
  if (combatState || typeof askReaction !== "function") return;
  const tier = typeof foeTierBonus === "function" ? foeTierBonus(h) : 0;
  const dc = 13 + tier * 2;
  const canAsk = !partyFull() && !refusedRecently(h.id);
  const beast = FOE_LOOKS[baseFoeKind(h.kind)]?.kind === "beast";
  const choice = await askReaction({
    title: h.kind,
    text: `${h.intent || "It eyes you warily."} It won't start a fight. ${canAsk ? `${beast ? "Win it over" : "Talk it into joining you"} (${beast ? "Animal Handling" : "Persuasion"}), or attack.` : partyFull() ? "Your party is full." : "It's already refused you once."}`,
    options: [...(canAsk ? [{ value: "talk", label: beast ? "Win it over" : "Persuade to join" }] : []), { value: "attack", label: "Attack" }],
    free: true,
  });
  if (!choice) return;
  if (choice === "attack") {
    engageHostile(h);
    return;
  }
  const result = beast
    ? rollD20("wis", dc, `Animal Handling: ${h.kind}`, { skill: "animal" })
    : rollD20("cha", dc, `Persuade ${h.kind}`, { skill: "persuasion" });
  if (!result.success) {
    noteRefusal(h.id);
    if (result.total < dc - 5) {
      logEvent("Companion", `${h.kind} takes it badly and attacks!`);
      h.alerted = true;
      startCombat(h, { alerted: true });
    } else showPrompt(`${h.kind} isn't convinced.`);
    return;
  }
  const comp = {
    id: `comp:${h.id}`, sourceId: h.id, name: h.kind, ctype: "foe", foeKind: h.kind,
    base: { hp: h.maxHp, ac: h.ac, attack: h.attackBonus, damage: h.damage, ranged: FOE_LOOKS[baseFoeKind(h.kind)]?.weapon === "bow" ? 80 : null, dtype: beast ? "piercing" : "slashing" },
  };
  welcomeCompanion(comp, h);
}

function dismissCompanion(id) {
  const index = party().findIndex((comp) => comp.id === id);
  if (index < 0 || combatState) return;
  const [comp] = party().splice(index, 1);
  if (worldMemory.recruited) delete worldMemory.recruited[comp.sourceId];
  logEvent("Companion", `${comp.name} parts ways with you${comp.ctype === "person" ? " and heads home" : ""}.`);
  saveGame?.();
}

// ---------------------------------------------------------------- Following

function partyLeaderTile() {
  return { x: player.moving ? player.targetX : snapToTileCenter(player.x), y: player.moving ? player.targetY : snapToTileCenter(player.y) };
}

// Everyone gathers beside you: through a door, down a stair or off a caravan. Anyone told to
// wait somewhere out in the world stays there, unless `everyone` is wanted.
function resetPartyPositions(everyone = false) {
  const lead = partyLeaderTile();
  partyMode = gameMode;
  party().forEach((comp, index) => {
    if (everyone) comp.waitAt = null;
    if (comp.waitAt) return;
    settleCompanion(comp);
    const spot = freeSpotNear(lead, index + 1);
    Object.assign(comp, { x: spot.x, y: spot.y, fromX: spot.x, fromY: spot.y, targetX: spot.x, targetY: spot.y, moving: false });
  });
}

function freeSpotNear(center, ring) {
  const offsets = [[0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]];
  for (let r = 1; r <= ring + 2; r += 1) {
    for (const [ox, oy] of offsets) {
      const x = center.x + ox * TILE * r;
      const y = center.y + oy * TILE * r;
      if (!isBlocked(x, y, { ignoreNpcs: true, ignoreAnimals: true, ignoreHostiles: true })) return { x, y };
    }
  }
  return { ...center };
}

// ---------------------------------------------------------------- Drawing

function companionDrawables() {
  return party().filter((comp) => companionHere(comp)).filter((comp) => !combatState || combatState.fighters.some((f) => f.ent === comp)).map((comp) => ({ kind: "companion", y: comp.y, item: comp }));
}

function drawCompanion(comp, cam, now, detail) {
  const x = atX(comp, cam);
  const footY = atY(comp, cam) + 14;
  const applied = beginActorFx(comp, x, footY);
  // A soft green ring marks a friend.
  ctx.strokeStyle = comp.hp > 0 ? "rgba(140,220,140,0.55)" : "rgba(200,200,200,0.4)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(x, footY - 1, 14, 5.5, 0, 0, TAU);
  ctx.stroke();
  if (comp.hp <= 0 && combatState) {
    ctx.save();
    ctx.translate(x, footY - 4);
    ctx.rotate(Math.PI / 2 * (comp.lastSide || 1));
    ctx.translate(-x, -(footY - 4));
    ctx.globalAlpha *= 0.85;
    drawCompanionBody(comp, x, footY, now, detail, true);
    ctx.restore();
    renderState.overlays.push({ type: "speech", text: "Knocked out", x, y: footY - 30, age: 1, left: 1 });
  } else drawCompanionBody(comp, x, footY, now, detail, false);
  endActorFx(applied);
}

function companionPersonLook(comp) {
  if (!comp.npc.appearance) comp.npc.appearance = makeAppearance(mulberry32(hashString(comp.npc.id)), comp.npc.ancestry, comp.npc.gender, comp.npc.role);
  const look = personLookForNpc(comp.npc);
  const cls = COMPANION_CLASSES[comp.classId];
  return { ...look, weapon: cls?.weapon || look.weapon, shield: !!cls?.shield };
}

function drawCompanionBody(comp, x, footY, now, detail, still) {
  const stride = still ? 0 : actorStride(comp);
  if (comp.ctype === "person") {
    groundShadow(x, footY, 11);
    const hop = comp.moving ? Math.abs(Math.sin((comp.moveProgress || 0) * TAU)) * 2 : 0;
    const crouch = still ? 0 : crouchOf(comp, partyIsSneaking(comp));
    drawPerson(x, footY - hop * (crouch ? 0.2 : 1), comp.facing || "down", stride, companionPersonLook(comp), { block: comp.cfx?.block, parry: comp.cfx?.parry, now, detail, still, crouch, phase: (comp.x || 0) * 0.01, pose: crouch || comp.moving || combatState ? null : lifeOf(comp).pose });
    drawCompanionSpeech(comp, x, footY - 66);
  } else if (comp.ctype === "animal") {
    // The same animal each frame, so it lies down and gets up gradually.
    const life = lifeOf(comp);
    const view = Object.assign((life.view ||= {}), { type: comp.animalType, x: comp.x, y: comp.y, bob: comp.bob, facing: comp.facing, moveProgress: comp.moveProgress, gait: life.gait, state: combatState ? "idle" : life.state, stateAge: life.stateAge, moving: still ? false : comp.moving });
    drawCompanionSpeech(comp, x, footY - 46);
    slinkLow(x, footY, still ? 0 : crouchOf(comp, partyIsSneaking(comp)), () => drawAnimal(view, { x: comp.x - x, y: comp.y - (footY - 14) }, detail));
  } else {
    slinkLow(x, footY, still ? 0 : crouchOf(comp, partyIsSneaking(comp)), () => drawHostile({ ...comp, kind: comp.foeKind, inCombat: false }, { x: comp.x - x, y: comp.y - (footY - 14) }, now, detail));
    drawCompanionSpeech(comp, x, footY - 66);
  }
}

// Portraits in the initiative bar.
function drawCompanionFigure(comp, x, y, scale = 1, now = performance.now()) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const fake = { ...comp, x: 0, y: 0, moving: false, facing: "down", cfx: null };
  if (comp.ctype === "person") drawPerson(0, 4, "down", 0, companionPersonLook(comp), { now, detail: 2, still: true });
  else if (comp.ctype === "animal") drawAnimal({ ...fake, type: comp.animalType }, { x: 0, y: 10 }, 2);
  else drawFoe(comp.foeKind, 0, 2, 1, 0, 2);
  ctx.restore();
}

// ---------------------------------------------------------------- In a fight

function companionFighters() {
  const lead = { x: player.x, y: player.y };
  refreshParty();
  return party().filter((comp) => comp.hp > 0 && companionNear(comp)).map((comp, index) => {
    if (gameMode !== partyMode || Math.hypot(comp.x - player.x, comp.y - player.y) > TILE * 6) {
      const spot = freeSpotNear(lead, index + 1);
      comp.x = spot.x;
      comp.y = spot.y;
    }
    comp.x = snapToTileCenter(comp.x);
    comp.y = snapToTileCenter(comp.y);
    comp.moving = false;
    comp.statuses = [];
    return { ent: comp, hero: false, ally: true, companion: true, name: comp.name, speed: comp.speed || 30, initBonus: comp.initBonus || 0, reaction: true, act: companionAct, surprised: false };
  });
}

function companionDowned(comp) {
  comp.hp = 0;
  fxFloat("Down!", "#d8d2c0", comp.x, comp.y - 60, 18);
  appendCombatLog(`${comp.name} is knocked out!`);
  combatSound?.("hit");
  renderInitiative(true);
}

// After a fight: the fallen come round, bruised but alive.
function companionsAfterCombat(fight) {
  for (const fighter of fight.fighters) {
    const comp = fighter.ent;
    if (!comp.companion) continue;
    comp.statuses = [];
    comp.cfx = null;
    comp.tempHp = 0;
    comp.defeated = false;
    if (comp.hp <= 0) {
      comp.hp = 1;
      logEvent("Companion", `${comp.name} comes to with 1 HP.`);
    }
  }
  partyMode = gameMode;
  partyAfterFight();
}

function companionsRest(kind) {
  for (const comp of party()) {
    refreshCompanion(comp);
    if (kind === "long") {
      comp.hp = comp.maxHp;
      comp.heals = comp.healsMax || 0;
      comp.missiles = comp.missilesMax || 0;
      comp.secondWind = false;
    } else {
      comp.hp = Math.min(comp.maxHp, Math.max(1, comp.hp) + Math.ceil(comp.maxHp / 3));
      comp.secondWind = false;
    }
  }
}

function companionLabel(comp) {
  return comp.name;
}

// The companion's turn: heal if someone's in trouble, then fight their way.
async function companionAct(f) {
  const comp = f.ent;
  const fight = combatState;
  if (!canAct(comp)) {
    appendCombatLog(`${comp.name} can't act.`);
    await combatWait(0.5);
    return;
  }
  focusOn(f);
  let budget = effectiveSpeed(comp, f.speed);
  // Bonus action first: Healing Word, or a fighter's Second Wind.
  await companionBonus(f);
  if (!fightLive(fight) || !fighterAlive(f)) return;
  const attacks = comp.ctype === "person" && ["fighter", "ranger"].includes(comp.classId) ? 1 + (comp.level >= 5) + (comp.classId === "fighter" ? (comp.level >= 11) + (comp.level >= 20) : 0) : 1;
  let sneakDone = false;
  for (let i = 0; i < attacks; i += 1) {
    const foes = aliveFoeFighters();
    if (!foes.length || !fightLive(fight) || !fighterAlive(f)) return;
    const choice = chooseCompanionAttack(f, foes);
    if (!choice) return;
    if (choice.move && budget > 0) {
      const field = pathField(f, budget);
      const spot = approachSquare(f, choice.target, budget);
      const steps = spot ? pathTo(field, spot.tx, spot.ty) : closestApproach(field, choice.target);
      if (steps.length) {
        await walkPath(f, steps);
        budget = 0;
      }
      if (!fightLive(fight) || !fighterAlive(f)) return;
      const again = chooseCompanionAttack(f, aliveFoeFighters(), true);
      if (!again) return;
      Object.assign(choice, again);
    }
    if (choice.out) return;
    const result = await companionStrike(f, choice.target, choice.mode, !sneakDone);
    if (result?.sneak) sneakDone = true;
    if (choice.mode === "missile" || choice.mode === "cantrip") return;
  }
}

async function companionBonus(f) {
  const comp = f.ent;
  if (comp.ctype !== "person") return;
  if (comp.heals > 0) {
    const fighters = combatState.fighters.filter((other) => other.hero || other.ent.companion);
    const needy = fighters
      .filter((other) => (other.hero ? player.hp > 0 && player.hp < player.maxHp * (comp.temper === "cautious" ? 0.6 : 0.45) : other.ent.hp < other.ent.maxHp * (comp.temper === "cautious" ? 0.5 : 0.35)))
      .filter((other) => fighterGap(f, other) * GRID_FEET <= 60)
      .sort((a, b) => (a.hero ? player.hp / player.maxHp : a.ent.hp / a.ent.maxHp) - (b.hero ? player.hp / player.maxHp : b.ent.hp / b.ent.maxHp))[0];
    if (needy) {
      comp.heals -= 1;
      const amount = rollDicePlain(1 + Math.floor((comp.level - 1) / 4), 4) + 3;
      const who = needy.hero ? player : needy.ent;
      const wasDown = !needy.hero && who.hp <= 0;
      await lungeAt(f, needy, 4);
      fxRing?.(who.x, who.y, "#9fe08a");
      const healed = await healCreature(who, amount, "Healing Word");
      appendCombatLog(`${comp.name} casts Healing Word on ${needy.hero ? "you" : who.name}: +${healed} HP${wasDown ? ", back on their feet!" : "."}`);
      if (wasDown) renderInitiative(true);
      await combatWait(0.3);
      return;
    }
  }
  if (comp.classId === "fighter" && !comp.secondWind && comp.hp < comp.maxHp / 2) {
    comp.secondWind = true;
    const healed = await healCreature(comp, rollDicePlain(1, 10) + comp.level, "Second Wind");
    appendCombatLog(`${comp.name} catches a second wind: +${healed} HP.`);
    await combatWait(0.3);
  }
}

// Which foe, and how: bow or spell from range, steel up close.
function chooseCompanionAttack(f, foes, afterMove = false) {
  const comp = f.ent;
  const temper = comp.temper || "steady";
  // Protective: whatever is at your throat comes first.
  if (temper === "protective") {
    const hero = combatState?.fighters.find((other) => other.hero);
    const threats = hero ? foes.filter((foe) => fighterGap(hero, foe) <= 1) : [];
    if (threats.length) foes = threats;
  }
  // Reckless: straight into melee with the nearest thing.
  if (temper === "reckless" && comp.ctype === "person" && comp.classId !== "wizard") {
    const nearest = foes.slice().sort((a, b) => fighterGap(f, a) - fighterGap(f, b));
    if (fighterGap(f, nearest[0]) <= (comp.reach || 1)) return { target: nearest[0], mode: "melee" };
    if (afterMove) return { out: true, target: nearest[0] };
    return { target: nearest[0], mode: "melee", move: true };
  }
  const cls = comp.ctype === "person" ? COMPANION_CLASSES[comp.classId] : null;
  const ranged = cls?.ranged || cls?.cantrip || (comp.ranged ? { range: comp.ranged } : null);
  const byGap = foes.slice().sort((a, b) => fighterGap(f, a) - fighterGap(f, b) || a.ent.hp - b.ent.hp);
  const adjacent = byGap.filter((foe) => fighterGap(f, foe) <= (comp.reach || 1));
  const preferRange = ranged && ["ranger", "rogue", "wizard", "druid", "cleric", "bard"].includes(comp.classId || "") || (!cls && comp.ranged);
  if (adjacent.length && (!preferRange || comp.classId === "rogue" || comp.classId === "ranger" || comp.classId === "cleric")) {
    return { target: adjacent.sort((a, b) => a.ent.hp - b.ent.hp)[0], mode: "melee" };
  }
  if (ranged) {
    const inRange = byGap.filter((foe) => fighterGap(f, foe) * GRID_FEET <= ranged.range && fightersSee(f, foe));
    if (inRange.length) {
      const target = inRange.sort((a, b) => a.ent.hp - b.ent.hp)[0];
      if (cls?.missiles && comp.missiles > 0 && target.ent.hp > 6) return { target, mode: "missile" };
      return { target, mode: cls?.ranged ? "ranged" : cls?.cantrip ? "cantrip" : "ranged" };
    }
  }
  if (adjacent.length) return { target: adjacent[0], mode: "melee" };
  if (afterMove) return { out: true, target: byGap[0] };
  return { target: byGap[0], mode: "melee", move: true };
}

async function companionStrike(f, targetF, mode, sneakReady) {
  const comp = f.ent;
  const target = targetF.ent;
  const cls = comp.ctype === "person" ? COMPANION_CLASSES[comp.classId] : null;
  const gap = fighterGap(f, targetF);
  if (mode === "missile") {
    comp.missiles -= 1;
    const darts = 3;
    appendCombatLog(`${comp.name} casts Magic Missile at ${target.kind}.`);
    let total = 0;
    for (let i = 0; i < darts && target.hp > 0; i += 1) {
      await launchProjectile(f, targetF, { kind: "bolt", color: "#b48cff", glow: "#e6d8ff", hit: true });
      total += await hurtCreature(target, rollDicePlain(1, 4) + 1, "force", { label: comp.name, colors: ["#b48cff", "#e6d8ff"], quiet: i > 0 });
    }
    appendCombatLog(`The darts strike for ${total}.`);
    return {};
  }
  if (mode === "cantrip" && cls.cantrip.save) {
    const spell = cls.cantrip;
    await lungeAt(f, targetF, 4);
    fxBurst(target.x, target.y - 24, [spell.color, spell.glow], 16, 70);
    const saved = statusSave(target, spell.save, comp.spellDc, `${spell.name} (${comp.name})`);
    if (saved) {
      appendCombatLog(`${target.kind} shrugs off ${comp.name}'s ${spell.name}.`);
      return {};
    }
    const dealt = await hurtCreature(target, rollDicePlain(cantripDice(comp.level), spell.die), spell.type, { label: comp.name, colors: [spell.color, spell.glow] });
    appendCombatLog(`${comp.name}'s ${spell.name} hits ${target.kind} for ${dealt}.`);
    return {};
  }
  // An attack roll: weapon, bow or spell.
  const isRanged = mode === "ranged" || mode === "cantrip";
  const weapon = mode === "cantrip" ? { dice: [cantripDice(comp.level), cls.cantrip.die], type: cls.cantrip.type, color: cls.cantrip.color, glow: cls.cantrip.glow, name: cls.cantrip.name }
    : mode === "ranged" && cls?.ranged ? cls.ranged
    : cls ? cls.melee
    : { dice: [comp.damage[0], comp.damage[1]], type: comp.dtype };
  const flat = mode === "cantrip" ? 0 : comp.damage[2];
  await lungeAt(f, targetF, isRanged ? 4 : 10);
  const edges = statusAttackEdges(comp, target, gap, isRanged && gap > 1);
  if (isRanged && gap <= 1) edges.dis.push("in melee");
  const adv = edges.adv.length > 0;
  const dis = edges.dis.length > 0;
  const a = 1 + Math.floor(Math.random() * 20);
  const b = 1 + Math.floor(Math.random() * 20);
  const roll = adv === dis ? a : adv ? Math.max(a, b) : Math.min(a, b);
  const boon = rollStatusDice(statusMods(comp).attackDice);
  for (const status of statusesOf(comp).filter((s) => s.data?.oneAttack)) removeStatus(comp, status, { quiet: true });
  const total = roll + comp.attackBonus + boon.total;
  const ac = foeEffectiveAc(target) + (mode === "melee" ? 0 : coverBonus(f, targetF));
  const hit = roll !== 1 && (roll === 20 || total >= ac);
  const crit = roll === 20;
  const label = weapon.name ? `${comp.name}: ${weapon.name}` : `${comp.name} attack`;
  showDiceRoll({ roll, bonus: comp.attackBonus, total, dc: ac, success: hit, label }, { reason: `${comp.name} attacks ${target.kind}`, breakdown: `${roll}${modText(comp.attackBonus)} = ${total} vs AC ${ac}` });
  if (isRanged && gap > 1) await launchProjectile(f, targetF, { kind: "bolt", color: weapon.color || comp.look.color, glow: weapon.glow || comp.look.glow, hit });
  await combatWait(0.3);
  await closeupOutcome(f, targetF, { hit, crit, ranged: isRanged && gap > 1, total, ac });
  if (!hit) {
    actorDodge(target);
    appendCombatLog(`${comp.name} misses ${target.kind}.`);
    return {};
  }
  let amount = rollDicePlain(weapon.dice[0] * (crit ? 2 : 1), weapon.dice[1]) + flat;
  const extras = [];
  let sneak = false;
  if (comp.classId === "rogue" && sneakReady && (adv || allyBeside(targetF, f))) {
    const sneakDice = Math.ceil(comp.level / 2) * (crit ? 2 : 1);
    amount += rollDicePlain(sneakDice, 6);
    extras.push("Sneak Attack");
    sneak = true;
  }
  if (comp.classId === "ranger" && comp.level >= 2) {
    amount += rollDicePlain(crit ? 2 : 1, 6);
    extras.push("Hunter's Mark");
  }
  const dealt = await hurtCreature(target, Math.max(1, amount), weapon.type || comp.dtype, { label: comp.name, crit, colors: [comp.look.color, comp.look.glow] });
  const verb = comp.ctype === "animal" ? BEAST_STATS[comp.animalType]?.verb || "hits" : "hits";
  appendCombatLog(`${crit ? "Critical! " : ""}${comp.name} ${verb} ${target.kind} for ${dealt}${extras.length ? ` (${extras.join(", ")})` : ""}.`);
  const beast = comp.ctype === "animal" ? BEAST_STATS[comp.animalType] : null;
  if (beast?.prone && target.hp > 0 && !hasCondition(target, "prone")) {
    if (!statusSave(target, "str", beast.prone + Math.floor((comp.level - 1) / 4), `${comp.name}: knocked down`)) {
      addStatus(target, "prone", { source: comp });
      appendCombatLog(`${target.kind} is knocked prone!`);
    }
  }
  return { sneak };
}

function allyBeside(targetF, except) {
  return (combatState?.fighters || []).some((other) => other !== except && (other.hero || other.ally) && fighterAlive(other) && fighterGap(other, targetF) <= 1);
}

// ---------------------------------------------------------------- Character sheet

function partySheetHtml() {
  if (!party().length) return `<h3>Companions</h3><p class="sheet-line">No one travels with you. Adventurers at inns and camped by the road are the likeliest to join; working townsfolk rarely leave home. You can also win over animals by clicking them, or persuade wary wanderers. Up to ${PARTY_MAX}.</p>`;
  return `<h3>Companions <small>${party().length}/${PARTY_MAX}</small></h3><ul class="party-list">${party().map((comp) => {
    refreshCompanion(comp);
    const cls = comp.ctype === "person" ? COMPANION_CLASSES[comp.classId] : null;
    const extra = [cls?.heals ? `Heals ${comp.heals}/${comp.healsMax}` : "", cls?.missiles ? `Missiles ${comp.missiles}/${comp.missilesMax}` : ""].filter(Boolean).join(" · ");
    const temper = comp.ctype === "person" && typeof TEMPERS !== "undefined" ? TEMPERS[comp.temper || "steady"] : null;
    const traits = (comp.traits || []).map((id) => (typeof NPC_TRAITS !== "undefined" ? NPC_TRAITS[id]?.label : id)).filter(Boolean);
    const helps = typeof companionSkills === "function" ? companionSkills(comp).map((id) => SKILLS[id]?.name || id) : [];
    return `<li><div><b>${escapeHtml(comp.name)}</b> <small>${escapeHtml(describeCompanion(comp))} · Lv ${comp.level} · ${bondName(comp)}</small>
      <span>HP ${comp.hp}/${comp.maxHp} · AC ${comp.ac} · +${comp.attackBonus} to hit${extra ? ` · ${extra}` : ""}</span>
      ${temper ? `<span>${escapeHtml(temper.label)}${traits.length ? ` · ${escapeHtml(traits.join(", "))}` : ""}: ${escapeHtml(temper.text)}</span>` : ""}
      ${helps.length ? `<span>Helps you with ${escapeHtml(helps.join(", "))} (advantage out of combat).</span>` : ""}
      <em>${escapeHtml(cls?.style || (comp.ctype === "animal" ? `Fights on instinct: ${BEAST_STATS[comp.animalType]?.verb || "attacks"} at the nearest foe${BEAST_STATS[comp.animalType]?.prone ? ", and can knock it down" : ""}.` : "Fights as it always has."))}</em></div>
      <button type="button" data-dismiss="${escapeHtml(comp.id)}" ${combatState ? "disabled" : ""}>Dismiss</button></li>`;
  }).join("")}</ul>`;
}

document.addEventListener("click", (event) => {
  const button = event.target.closest?.("[data-dismiss]");
  if (!button) return;
  dismissCompanion(button.dataset.dismiss);
  if (typeof renderSheet === "function" && characterUiOpen) renderSheet();
});
