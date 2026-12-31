"use strict";
// The life of the party. Companions keep their own place around you, find their own way,
// wander off to look at things when you stop, keep watch, bring things back, patch you up,
// take orders and grow closer to you the longer you travel together.

// What each one is up to. Kept apart from the companion itself, so none of it is saved.
const partyLives = new Map();
const partyClock = { idle: 0, hx: 0, hy: 1, moving: false, watch: 0, warned: new WeakSet(), warnedAt: 0, search: 0, tried: new Set(), forage: 150, tend: 6, bond: 0, queue: [], talk: 25, now: 0 };

function lifeOf(comp) {
  let life = partyLives.get(comp.id);
  if (!life) {
    const random = mulberry32(hashString(comp.id));
    life = {
      path: [], goal: null, think: 0, delay: 0, blocked: 0, stuck: 0, activity: null, errand: null, pose: null, state: "idle", stateAge: 0, gait: 0,
      tempo: 0.95 + random() * 0.1, drift: { x: 0, y: 0, left: 0 }, speech: null,
    };
    partyLives.set(comp.id, life);
  }
  return life;
}

// Forget plans and stand up, ready to be put somewhere new.
function settleCompanion(comp) {
  Object.assign(lifeOf(comp), { path: [], goal: null, activity: null, errand: null, pose: null, state: "idle", blocked: 0, stuck: 0, think: 0.2 + Math.random() * 0.4 });
}

const isPerson = (comp) => comp.ctype === "person" || (comp.ctype === "foe" && FOE_LOOKS[baseFoeKind(comp.foeKind)]?.kind !== "beast");

// Somebody told to wait out in the world isn't with you indoors.
function companionHere(comp) {
  return !comp.waitAt || gameMode === "world";
}

// Close enough to fight, help or heal.
function companionNear(comp) {
  return companionHere(comp) && (!comp.waitAt || Math.hypot(comp.x - player.x, comp.y - player.y) < TILE * 11);
}

// ------------------------------------------------------------------ Speaking up

function companionSays(comp, text, { log = false } = {}) {
  lifeOf(comp).speech = { text, age: 0, left: 2.4 + text.length * 0.045 };
  if (log) logEvent("Party", `${comp.name}: "${text}"`);
}

function drawCompanionSpeech(comp, x, y) {
  const { speech } = lifeOf(comp);
  if (speech && !combatState) renderState.overlays.push({ type: "speech", text: speech.text, x, y, age: speech.age, left: speech.left });
}

const ANIMAL_SOUNDS = { dog: ["Wuff!", "*tail wags*", "*sniffs the air*"], cat: ["Mrrp.", "*stares at nothing*"], horse: ["*snorts*", "*flicks an ear*"], cow: ["Moo."], goat: ["Meh-eh-eh.", "*chews something*"], pig: ["Oink.", "*snuffles*"], sheep: ["Baa."], deer: ["*ears turn*"], chicken: ["Bok bok."], raven: ["Kraa!", "*tilts its head*"] };
const animalSound = (comp) => randomChoice(Math.random, ANIMAL_SOUNDS[comp.animalType] || ["..."]);

// Two of them talking, line about.
const PARTY_BANTER = [
  ["Who taught you to pitch a tent?", "Nobody. Does it show?"],
  ["You snore, you know.", "That's how you know I'm still alive."],
  ["Think we'll be paid for this?", "In stories, mostly."],
  ["I counted nine crows this morning.", "And that's bad?", "Depends on the crows."],
  ["If I fall in a hole, pull me out.", "If I can reach."],
  ["What will you do when this is over?", "Sit down. For about a year."],
  ["That's my bread.", "It was in the shared bag.", "It had my name on it.", "Not any more."],
  ["You're quiet today.", "I'm listening.", "To what?", "Nothing. It's lovely."],
  ["Race you to that tree.", "We're grown adults.", "So you'll lose, then."],
  ["Do you trust our friend here?", "With my life. Not with the cooking."],
];

function partyRemark(comp) {
  const dark = storyIsDark();
  const hurt = player.hp < player.maxHp * 0.5;
  const temper = comp.temper || "steady";
  const pool = {
    reckless: ["Are we going to hit something soon?", "I'm getting rusty.", "I'll go first. I always go first."],
    cautious: ["Let's not rush into anything.", "Keep an eye on the treeline.", "Did you hear that? No? Good."],
    protective: ["Stay where I can see you.", "I've got your back.", "Shout if you need me."],
    steady: ["Good road, this.", "We're making fair time.", "My boots are finally worn in."],
  }[temper].slice();
  if (gameMode === "dungeon") return randomChoice(Math.random, ["Mind the floor.", "Nobody build anything cheerful down here?", "Something died in here. Several somethings.", "I'd like to see the sky again."]);
  if (gameMode === "tavern") return randomChoice(Math.random, ["First round's yours.", "My feet thank you.", "Something smells good. Or strong.", "I could stay here a week."]);
  if (hurt) return randomChoice(Math.random, ["You're bleeding. Sit down a moment.", "You look terrible. I say that as a friend.", "Rest, before you fall over."]);
  if (dark) pool.push("It's getting dark. An inn would be welcome.", "Look at those stars.");
  if (bondLevel(comp) >= 2) pool.push("I'm glad I came with you.", "I'd follow you anywhere. Don't make me regret it.");
  for (const id of comp.traits || []) pool.push(...(NPC_TRAITS[id]?.say || []));
  return randomChoice(Math.random, pool);
}

updatePartyTalk = function updatePartyTalkAloud() {};

function tickPartyTalk(delta) {
  const { queue } = partyClock;
  if (queue.length) {
    queue[0].wait -= delta;
    if (queue[0].wait <= 0) {
      const line = queue.shift();
      if (party().includes(line.comp)) companionSays(line.comp, line.text);
    }
    return;
  }
  partyClock.talk -= delta;
  if (partyClock.talk > 0 || player.sneaking || activeNpc || activeSite) return;
  partyClock.talk = 50 + Math.random() * 60;
  const here = party().filter((comp) => comp.hp > 0 && companionNear(comp));
  const people = here.filter((comp) => comp.ctype === "person");
  if (people.length > 1 && Math.random() < 0.55) {
    const pair = people.slice().sort(() => Math.random() - 0.5);
    partyClock.queue = randomChoice(Math.random, PARTY_BANTER.filter((lines) => gameMode === "world" || !/tree|tent|crows/.test(lines[0]))).map((text, i) => ({ comp: pair[i % 2], text, wait: i ? 2.6 : 0 }));
  } else if (here.length) {
    const comp = randomChoice(Math.random, here);
    companionSays(comp, comp.ctype === "person" ? partyRemark(comp) : comp.ctype === "animal" ? animalSound(comp) : "...", { log: comp.ctype === "person" });
  }
}

// ------------------------------------------------------------------ Finding their own way

const tileOf = (value) => Math.floor(value / TILE);
const tileMid = (tile) => (tile + 0.5) * TILE;
const freshChance = (a, b) => a + Math.random() * (b - a);

// Whether you or another companion is on a square, or about to be.
function partyHolds(tx, ty, except) {
  const on = (who) => (tileOf(who.x) === tx && tileOf(who.y) === ty) || (who.moving && tileOf(who.targetX) === tx && tileOf(who.targetY) === ty);
  return on(player) || party().some((comp) => comp !== except && comp.x !== undefined && companionHere(comp) && on(comp));
}

// The nearest square to a point that's open and not spoken for.
function openSquareNear(x, y, comp, reach = 2) {
  const cx = tileOf(x);
  const cy = tileOf(y);
  let best = null;
  for (let dy = -reach; dy <= reach; dy += 1) for (let dx = -reach; dx <= reach; dx += 1) {
    const away = Math.hypot(tileMid(cx + dx) - x, tileMid(cy + dy) - y);
    if (best && away >= best.away) continue;
    if (partyHolds(cx + dx, cy + dy, comp) || party().some((other) => other !== comp && lifeOf(other).goal?.tx === cx + dx && lifeOf(other).goal?.ty === cy + dy)) continue;
    if (isBlocked(tileMid(cx + dx), tileMid(cy + dy))) continue;
    best = { tx: cx + dx, ty: cy + dy, away };
  }
  return best;
}

function sendCompanion(comp, x, y, { limit = 260, reach = 2 } = {}) {
  const life = lifeOf(comp);
  const square = openSquareNear(x, y, comp, reach);
  if (!square) return false;
  if (life.goal?.tx === square.tx && life.goal?.ty === square.ty && (life.path.length || comp.moving)) return true;
  const from = comp.moving ? { x: comp.targetX, y: comp.targetY } : comp;
  life.goal = { tx: square.tx, ty: square.ty };
  life.path = tileOf(from.x) === square.tx && tileOf(from.y) === square.ty ? [] : findWalk({ x: tileMid(square.tx), y: tileMid(square.ty), avoid: (tx, ty) => partyHolds(tx, ty, comp) }, limit, from);
  return true;
}

function faceCompanion(comp, x, y) {
  const dx = x - comp.x;
  const dy = y - comp.y;
  comp.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
}

function takeCompanionStep(comp, life, delta) {
  const next = life.path[0];
  if (!next) return false;
  const dx = next.tx - tileOf(comp.x);
  const dy = next.ty - tileOf(comp.y);
  if (Math.max(Math.abs(dx), Math.abs(dy)) !== 1 || isBlocked(tileMid(next.tx), tileMid(next.ty))) {
    life.path = [];
    life.goal = null;
    return false;
  }
  if (partyHolds(next.tx, next.ty, comp)) {
    // Wait a moment for them to move on; if they don't, squeeze by.
    life.blocked += delta;
    if (life.blocked < 0.25) return false;
  }
  life.blocked = 0;
  life.path.shift();
  comp.facing = dx > 0 ? "right" : dx < 0 ? "left" : dy > 0 ? "down" : "up";
  Object.assign(comp, { fromX: tileMid(tileOf(comp.x)), fromY: tileMid(tileOf(comp.y)), targetX: tileMid(next.tx), targetY: tileMid(next.ty), moveProgress: 0, moving: true, stepLength: Math.hypot(dx, dy) });
  return true;
}

function companionPace(comp, life) {
  const goal = life.goal;
  const lag = goal ? Math.hypot(tileMid(goal.tx) - comp.x, tileMid(goal.ty) - comp.y) / TILE : 0;
  const walk = ((player.speed || 30) / 30) * life.tempo * (comp.order === "scout" ? 1.15 : 1);
  if (player.sneaking) return walk * (lag > 3 ? 0.8 : 0.5);
  if (life.activity) return walk * (life.activity.fast ? 1.5 : 0.55);
  if (life.errand) return walk * 1.4;
  // Keeping up: a step quicker when behind, a touch slower when in place.
  const hero = partyClock.idle < 0.3 ? heroPace() : 1;
  return walk * hero * (lag > 5 ? 1.75 : lag > 2.6 ? 1.45 : lag > 1.3 ? 1.22 : 0.97);
}

function moveCompanion(comp, life, delta) {
  let time = delta;
  for (let squares = 0; squares < 3 && time > 0; squares += 1) {
    if (!comp.moving && !takeCompanionStep(comp, life, time)) return;
    const rate = companionPace(comp, life) / STEP_DURATION / (comp.stepLength || 1);
    const spent = Math.min(time, (1 - comp.moveProgress) / rate);
    time -= spent;
    comp.moveProgress = Math.min(1, comp.moveProgress + spent * rate);
    life.gait += spent * rate * Math.PI * 2;
    comp.x = comp.fromX + (comp.targetX - comp.fromX) * comp.moveProgress;
    comp.y = comp.fromY + (comp.targetY - comp.fromY) * comp.moveProgress;
    if (comp.moveProgress < 0.9999) return;
    Object.assign(comp, { x: comp.targetX, y: comp.targetY, moving: false });
  }
}

// ------------------------------------------------------------------ Their place beside you

// Where each likes to walk: squares ahead of you (or behind), and out to the side.
function companionPlace(comp, index) {
  const side = index % 2 ? -1 : 1;
  if (comp.order === "near") return { ahead: index === 2 ? -1.3 : -0.4, side: index === 2 ? 0 : side * (index > 2 ? 2.2 : 1.2) };
  if (comp.order === "scout") return { ahead: 6, side: side * 0.8 };
  if (comp.ctype === "animal") {
    if (comp.animalType === "dog") return { ahead: 2.4, side: side * 2 };
    if (comp.animalType === "raven") return { ahead: 1, side: side * 3 };
    return { ahead: -1.4, side: side * 1.8 };
  }
  const place = { reckless: { ahead: 2.1, side: 1.4 }, protective: { ahead: 0.4, side: 1.4 }, cautious: { ahead: -2.2, side: 1.3 }, steady: { ahead: -0.6, side: 1.8 } }[comp.temper || "steady"];
  const wide = ["ranger", "rogue"].includes(comp.classId) ? 1 : 0;
  // Later ones walk further back, on alternate sides.
  return { ahead: place.ahead - Math.floor(index / 2) * 1.6, side: side * (place.side + wide) };
}

function followHero(comp, life, index) {
  life.activity = null;
  life.pose = null;
  life.state = "idle";
  life.drift.left -= life.lastThink || 0.25;
  if (life.drift.left <= 0) {
    // Nobody holds a formation exactly: they drift about within it.
    const loose = comp.order === "near" || player.sneaking ? 0.3 : comp.ctype === "animal" ? 1.7 : 1;
    life.drift = { x: freshChance(-loose, loose), y: freshChance(-loose, loose), left: freshChance(1.5, 4.5) };
  }
  const place = companionPlace(comp, index);
  const lead = partyLeaderTile();
  const ahead = player.sneaking ? Math.min(place.ahead, -1) : place.ahead;
  const { hx, hy } = partyClock;
  sendCompanion(comp, lead.x + (hx * ahead - hy * place.side + life.drift.x) * TILE, lead.y + (hy * ahead + hx * place.side + life.drift.y) * TILE);
}

// ------------------------------------------------------------------ With time on their hands

function standAbout(life, seconds, extra = {}) {
  life.activity = { until: partyClock.now + seconds, ...extra };
}

// Things worth a look from where they are.
function companionInterests(comp, center, reach) {
  const list = [];
  const add = (thing, kind) => {
    if (Math.hypot(thing.x - center.x, thing.y - center.y) < reach) list.push({ x: thing.x, y: thing.y, kind });
  };
  if (gameMode === "tavern") for (const patron of tavernPatrons) add(patron, "person");
  for (const site of skillSites) if (site.mode === gameMode && !(site.hiddenDc && !site.revealed)) add(site, "sight");
  if (gameMode === "world") {
    for (const key of visibleChunkKeys) {
      const chunk = chunks.get(key);
      if (!chunk) continue;
      for (const sign of chunk.signs || []) add(sign, "sign");
      for (const npc of chunk.npcs) add(npc, "person");
      if (comp.ctype === "animal") for (const animal of chunk.animals || []) add(animal, "animal");
    }
  }
  return list;
}

const LOOK_LINES = {
  sign: ["Says here it's further than I'd like.", "Somebody's carved their name on this."],
  sight: ["Come and look at this.", "Huh. What do you make of that?"],
  person: ["Morning.", "Don't mind us.", "Nice place you've got."],
};

// How a sitting person holds themselves.
const SIT_POSE = { squat: 0.27, near: [0.45, 0.62], far: [0.35, 0.66], lean: 0.05 };

function findSomethingToDo(comp, life) {
  const center = comp.waitAt || player;
  const reach = comp.waitAt ? 2.5 : comp.order === "near" ? 1.8 : gameMode === "dungeon" ? 2.5 : 5;
  const roll = Math.random();
  life.pose = null;
  life.state = "idle";
  const person = isPerson(comp);
  if (gameMode === "tavern") {
    // Find a seat and stay there a good while.
    const spot = freeTavernSpots(Math.random).find((entry) => !partyHolds(tileOf(entry.x), tileOf(entry.y), comp));
    if (spot) sendCompanion(comp, spot.x, spot.y, { reach: 0, limit: 500 });
    standAbout(life, freshChance(20, 45), { arrive: person ? "sit" : "lie" });
    return;
  }
  if (roll < 0.42 && reach > 2) {
    const thing = randomChoice(Math.random, companionInterests(comp, center, reach * TILE + TILE * 2)) || null;
    if (thing) {
      const steps = findWalk({ x: thing.x, y: thing.y, reach: TILE * 1.3 }, 260, comp);
      const last = steps[steps.length - 1];
      if (last && !partyHolds(last.tx, last.ty, comp)) {
        life.path = steps;
        life.goal = last;
        standAbout(life, 3 + steps.length * 0.35 + Math.random() * 4, { arrive: "look", thing });
        return;
      }
    }
  }
  if (roll < 0.74) {
    const angle = Math.random() * TAU;
    const far = freshChance(1.5, reach) * TILE;
    sendCompanion(comp, center.x + Math.cos(angle) * far, center.y + Math.sin(angle) * far, { reach: 1 });
    standAbout(life, freshChance(2, 5), { fast: comp.animalType === "dog" && Math.random() < 0.5, arrive: ["cow", "sheep", "goat", "horse", "deer"].includes(comp.animalType) ? "graze" : "stand" });
    return;
  }
  const friend = person && party().find((other) => other !== comp && isPerson(other) && companionNear(other) && !other.moving);
  if (roll < 0.84 && friend && !comp.waitAt) {
    sendCompanion(comp, friend.x + TILE, friend.y, { reach: 1 });
    standAbout(life, freshChance(5, 9), { arrive: "look", thing: { x: friend.x, y: friend.y, kind: "friend" } });
    return;
  }
  // Take the weight off, or just stand and look at you.
  const rest = partyClock.idle > 7 || comp.waitAt;
  standAbout(life, freshChance(3, 7), { arrive: rest && Math.random() < 0.7 ? (person || comp.animalType === "dog" ? "sit" : "lie") : "stand" });
}

function settleIntoActivity(comp, life) {
  const { arrive, thing } = life.activity;
  if (life.activity.arrived) return;
  life.activity.arrived = true;
  life.stateAge = 0;
  if (thing) faceCompanion(comp, thing.x, thing.y);
  else if (Math.random() < 0.6) faceCompanion(comp, player.x, player.y);
  if (arrive === "sit") {
    if (isPerson(comp)) life.pose = SIT_POSE;
    life.state = "sit";
  } else if (arrive === "lie") {
    if (isPerson(comp)) life.pose = SIT_POSE;
    life.state = "lie";
  } else if (arrive === "graze") life.state = "graze";
  else if (thing && comp.ctype === "animal") life.state = comp.animalType === "chicken" ? "peck" : "look";
  if (thing && comp.ctype === "person" && LOOK_LINES[thing.kind] && !player.sneaking && Math.random() < 0.3) companionSays(comp, randomChoice(Math.random, LOOK_LINES[thing.kind]));
}

function decideCompanion(comp, life, index) {
  const lead = partyLeaderTile();
  const away = Math.hypot(comp.x - lead.x, comp.y - lead.y) / TILE;
  const talking = activeSite?.companion === comp;
  if (talking) {
    life.path = [];
    life.goal = null;
    life.pose = null;
    life.state = "idle";
    if (!comp.moving) faceCompanion(comp, player.x, player.y);
    return;
  }
  // Out of your way: nobody stands on the square you're on or stepping to.
  if (!comp.moving && tileOf(comp.x) === tileOf(lead.x) && tileOf(comp.y) === tileOf(lead.y)) {
    life.goal = null;
    life.pose = null;
    sendCompanion(comp, comp.x - partyClock.hy * TILE * (index % 2 ? -1 : 1), comp.y + partyClock.hx * TILE * (index % 2 ? -1 : 1));
    return;
  }
  // Two of them on one square: the later one shuffles over.
  if (!comp.moving && !life.path.length && party().some((other, i) => i < index && !other.moving && companionHere(other) && tileOf(other.x) === tileOf(comp.x) && tileOf(other.y) === tileOf(comp.y))) {
    life.goal = null;
    life.pose = null;
    if (sendCompanion(comp, comp.x + TILE, comp.y)) return;
  }
  if (life.errand) {
    stepErrand(comp, life, away);
    return;
  }
  const idling = comp.waitAt || gameMode === "tavern" || (partyClock.idle > 1.6 && away < (comp.order === "near" ? 3 : 7.5) && !player.sneaking);
  if (!idling) {
    if (partyClock.idle > 1.6 && away < 3 && !life.path.length) return; // sneaking and stopped: hold still
    followHero(comp, life, index);
    // Cut off, by water or a wall: they find a way round and catch you up.
    const lost = away > 5 && !life.path.length && !comp.moving;
    life.stuck = lost ? life.stuck + (life.lastThink || 0.25) : 0;
    if (life.stuck > 2.2 || away > 17) rejoinHero(comp, life);
    return;
  }
  if (life.activity && partyClock.now < life.activity.until) {
    if (!life.path.length && !comp.moving) settleIntoActivity(comp, life);
    return;
  }
  findSomethingToDo(comp, life);
}

function rejoinHero(comp, life) {
  const lead = partyLeaderTile();
  // From just off the edge of the view if possible, so nobody pops into being.
  const back = { x: lead.x - partyClock.hx * TILE * 7, y: lead.y - partyClock.hy * TILE * 7 };
  const open = life.stuck <= 2.2 && !isBlocked(back.x, back.y);
  const spot = open ? { x: tileMid(tileOf(back.x)), y: tileMid(tileOf(back.y)) } : freeSpotNear(lead, 2);
  settleCompanion(comp);
  Object.assign(comp, { x: spot.x, y: spot.y, fromX: spot.x, fromY: spot.y, targetX: spot.x, targetY: spot.y, moving: false });
  if (!open) for (let i = 0; i < 4; i += 1) addParticle({ type: "puff", color: "#c9b98c", x: spot.x, y: spot.y + 12, vx: freshChance(-24, 24), vy: -14, life: 0.45, size: 7, alpha: 0.5 });
}

function updateCompanions(delta) {
  if (!party().length || combatState) return;
  if (partyMode !== gameMode) {
    resetPartyPositions();
    partyClock.idle = 0;
  }
  partyClock.now += delta;
  if (player.moving) {
    const dx = player.targetX - player.fromX;
    const dy = player.targetY - player.fromY;
    const length = Math.hypot(dx, dy) || 1;
    // Your heading, smoothed: they swing round behind a turn and don't snap to it.
    const ease = Math.min(1, delta * 5);
    partyClock.hx += (dx / length - partyClock.hx) * ease;
    partyClock.hy += (dy / length - partyClock.hy) * ease;
    if (partyClock.idle > 1.6) for (const comp of party()) lifeOf(comp).delay = freshChance(0.05, 0.55);
    partyClock.idle = 0;
  } else partyClock.idle += delta;
  party().forEach((comp, index) => {
    if (!companionHere(comp)) return;
    const life = lifeOf(comp);
    comp.bob = (comp.bob || 0) + delta * 6;
    life.stateAge += delta;
    if (life.speech) {
      life.speech.age += delta;
      life.speech.left -= delta;
      if (life.speech.left <= 0) life.speech = null;
    }
    // Far from someone you left behind, nothing needs working out.
    if (comp.waitAt && Math.hypot(comp.x - player.x, comp.y - player.y) > TILE * 24) return;
    life.delay -= delta;
    life.think -= delta;
    if (life.think <= 0 && life.delay <= 0) {
      life.lastThink = freshChance(0.16, 0.34);
      life.think = life.lastThink;
      decideCompanion(comp, life, index);
    }
    moveCompanion(comp, life, delta);
  });
  tickPartyTalk(delta);
  if (gameMode !== "tavern") {
    tickLookout(delta);
    tickForage(delta);
  }
  tickTending(delta);
  tickBond(delta);
}

// ------------------------------------------------------------------ Keeping watch

const COMPASS_WORDS = { N: "north", NE: "north-east", E: "east", SE: "south-east", S: "south", SW: "south-west", W: "west", NW: "north-west" };

function tickLookout(delta) {
  partyClock.watch -= delta;
  if (partyClock.watch > 0) return;
  partyClock.watch = 0.5;
  const eyes = party().filter((comp) => comp.hp > 0 && companionNear(comp));
  const foes = gameMode === "dungeon" ? dungeonState?.hostiles || [] : [...visibleChunkKeys].flatMap((key) => chunks.get(key)?.hostiles || []);
  for (const foe of foes) {
    if (foe.defeated || foe.dummy || isPlainAnimal(foe) || partyClock.warned.has(foe)) continue;
    const spotter = eyes.find((comp) => {
      const sight = 7 + (companionSkills(comp).includes("perception") ? 4 : 0) + (comp.order === "scout" ? 3 : 0);
      return Math.hypot(foe.x - comp.x, foe.y - comp.y) < sight * TILE && clearSight(comp.x, comp.y - 10, foe.x, foe.y - 10);
    });
    if (!spotter) continue;
    partyClock.warned.add(foe);
    if (partyClock.now - partyClock.warnedAt < 4) continue;
    partyClock.warnedAt = partyClock.now;
    const way = compassBetween(player.x, player.y, foe.x, foe.y);
    const where = COMPASS_WORDS[way.name] || way.name;
    const speaks = spotter.ctype === "person";
    companionSays(spotter, speaks ? `${foe.kind}, ${where} of us!` : "!");
    fxFloat("!", "#ffb14a", foe.x, foe.y - 58, 26);
    logEvent("Lookout", speaks ? `${spotter.name} spots a ${foe.kind} to the ${where}.` : `${spotter.name} bristles at something to the ${where}: a ${foe.kind}.`);
    lifeOf(spotter).activity = null;
    faceCompanion(spotter, foe.x, foe.y);
  }
  partyClock.search -= 0.5;
  if (partyClock.search > 0) return;
  partyClock.search = 2.5;
  // Sharp eyes get one try each at anything hidden nearby, until you've all rested.
  for (const comp of eyes) {
    if (!companionSkills(comp).some((id) => ["perception", "investigation", "survival"].includes(id))) continue;
    for (const site of hiddenSitesNear(TILE * 8)) {
      const key = `${comp.id}|${site.id}|${player.restEpoch || 0}`;
      if (partyClock.tried.has(key) || Math.hypot(site.x - comp.x, site.y - comp.y) > TILE * 6) continue;
      partyClock.tried.add(key);
      if (rollDicePlain(1, 20) + profFor(player.level) + 2 < site.hiddenDc) continue;
      revealSite(site, `${comp.name} finds something`);
      if (comp.ctype === "person") companionSays(comp, "Over here. Somebody's hidden something.");
      return;
    }
  }
}

// ------------------------------------------------------------------ Bringing things back

const FORAGE_FINDS = {
  ranger: ["game_meat", "silverleaf", "venison"], druid: ["silverleaf", "firecap", "bog_moss"], cleric: ["silverleaf"], rogue: ["shiny_junk", "copper_wire"],
  dog: ["game_meat", "shiny_junk"], raven: ["shiny_junk", "quartz"], cat: ["raven_feather"], pig: ["firecap"],
};

function tickForage(delta) {
  if (gameMode !== "world" || partyClock.idle > 1 || player.sneaking) return;
  partyClock.forage -= delta;
  if (partyClock.forage > 0) return;
  partyClock.forage = freshChance(150, 260);
  const town = nearestSettlement(player.x, player.y);
  if (town && Math.hypot(town.x - player.x, town.y - player.y) < (town.radius + 4) * TILE) return;
  if (totalCarryWeight() > carryCapacity() - 3) return;
  const free = party().filter((comp) => comp.hp > 0 && !comp.waitAt && (isPerson(comp) || !!FORAGE_FINDS[comp.animalType]));
  if (!free.length) return;
  const comp = randomChoice(Math.random, free);
  startErrand(comp, randomChoice(Math.random, FORAGE_FINDS[comp.classId || comp.animalType] || ["apple_bundle", "silverleaf"]));
}

function startErrand(comp, itemId) {
  const life = lifeOf(comp);
  if (!itemCatalog[itemId]) return;
  const side = Math.random() < 0.5 ? -1 : 1;
  const x = player.x + (partyClock.hx * 5 - partyClock.hy * side * 5) * TILE;
  const y = player.y + (partyClock.hy * 5 + partyClock.hx * side * 5) * TILE;
  life.activity = null;
  if (!sendCompanion(comp, x, y, { limit: 500 })) return;
  life.errand = { itemId, phase: "out", since: partyClock.now };
  if (comp.ctype === "person") companionSays(comp, randomChoice(Math.random, ["Hold on, I saw something.", "Keep going. I'll catch up."]));
}

function stepErrand(comp, life, away) {
  const { errand } = life;
  const waited = partyClock.now - errand.since;
  if (errand.phase === "out" && !life.path.length && !comp.moving) {
    Object.assign(errand, { phase: "pick", since: partyClock.now });
    if (isPerson(comp)) life.pose = { squat: 0.24, lean: 0.35, near: [0.7, 0.95], far: [0.5, 0.9] };
    else life.state = "look";
  } else if (errand.phase === "pick" && waited > 1.4) {
    Object.assign(errand, { phase: "back", since: partyClock.now });
    life.pose = null;
    life.state = "idle";
  } else if (errand.phase === "back") {
    if (away < 2.6 || waited > 12) {
      life.errand = null;
      const item = addItemToInventory(errand.itemId);
      if (!item) return;
      fxFloat(`+ ${item.name}`, "#f4d78a", comp.x, comp.y - 56, 15);
      if (comp.ctype === "person") companionSays(comp, `Found some ${item.name.toLowerCase()}. Here.`);
      logEvent("Party", `${comp.name} brings you ${item.name.toLowerCase()}.`);
      updateHud();
      return;
    }
    const lead = partyLeaderTile();
    sendCompanion(comp, lead.x, lead.y, { limit: 500 });
  }
  if (errand.phase === "out" && waited > 10) life.errand = null;
}

// ------------------------------------------------------------------ Patching each other up

function partyAfterFight() {
  partyClock.tend = 1.6;
  partyClock.idle = 0;
  for (const comp of party()) {
    if (!companionNear(comp)) continue;
    settleCompanion(comp);
    if (comp.hp > 0) gainBond(comp, 3);
  }
}

const readyToTend = (comp) => comp.hp > 1 && companionNear(comp);

function tickTending(delta) {
  partyClock.tend -= delta;
  if (partyClock.tend > 0) return;
  partyClock.tend = 5;
  if (activeNpc || activeSite || player.sneaking) return;
  const hurt = [player, ...party().filter(companionNear)].filter((who) => who.hp < who.maxHp * 0.6).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
  if (hurt && tendWounds(hurt)) partyClock.tend = 1.8;
}

// A healing spell if there's one to spare (the last is kept for a fight), else bandages,
// which each healer can do once between rests.
function tendWounds(who, asked = null) {
  const healers = asked ? [asked] : party().filter(readyToTend);
  const caster = healers.find((comp) => comp.heals > (asked ? 0 : 1));
  const medic = healers.find((comp) => companionSkills(comp).includes("medicine") && comp.tendedAt !== (player.restEpoch || 0));
  const comp = caster || medic;
  if (!comp) return false;
  const level = player.level || 1;
  const amount = caster ? rollDicePlain(1 + Math.floor((level - 1) / 4), 4) + 3 : rollDicePlain(1, 8) + level;
  if (caster) comp.heals -= 1;
  else comp.tendedAt = player.restEpoch || 0;
  const healed = Math.min(amount, who.maxHp - who.hp);
  who.hp += healed;
  if (comp !== who) faceCompanion(comp, who.x, who.y);
  fxFloat(`+${healed}`, "#9fe08a", who.x, who.y - 52, 20);
  fxRing?.(who.x, who.y, "#9fe08a");
  const name = who === player ? "you" : who === comp ? "themself" : who.name;
  companionSays(comp, caster ? "Hold still." : "This will sting.");
  logEvent("Party", `${comp.name} ${caster ? "casts Healing Word on" : "binds up"} ${name}: +${healed} HP.`);
  updateHud();
  return true;
}

// ------------------------------------------------------------------ Growing closer

const BONDS = [
  { at: 0, name: "New to you", gift: "Travel, fight and talk together to grow closer." },
  { at: 15, name: "Friend", gift: "+10% health." },
  { at: 40, name: "Trusted", gift: "+10% health, +1 to hit, +1 AC." },
  { at: 80, name: "Sworn", gift: "+20% health, +2 to hit, +1 AC, +2 damage." },
];

function bondLevel(comp) {
  return BONDS.reduce((best, bond, i) => ((comp.bond || 0) >= bond.at ? i : best), 0);
}

function bondName(comp) {
  return BONDS[bondLevel(comp)].name;
}

function gainBond(comp, amount) {
  const before = bondLevel(comp);
  comp.bond = Math.min(100, (comp.bond || 0) + amount);
  const now = bondLevel(comp);
  if (now <= before) return;
  refreshCompanion(comp);
  fxBurst(comp.x, comp.y - 24, ["#f7b7c8", "#f4d78a", "#ffffff"], 16, 70);
  fxFloat(BONDS[now].name, "#f7b7c8", comp.x, comp.y - 60, 18);
  logEvent("Bond", `${comp.name} is now ${["", "a friend", "someone you trust", "sworn to you"][now]}: ${BONDS[now].gift}`);
  if (comp.ctype === "person") companionSays(comp, ["", "You're all right, you know.", "I'd trust you with my back turned.", "Wherever you're going, I'm going."][now]);
  saveGame();
}

function tickBond(delta) {
  partyClock.bond += delta;
  if (partyClock.bond < 120) return;
  partyClock.bond = 0;
  for (const comp of party()) if (!comp.waitAt && comp.hp > 0) gainBond(comp, 1);
}

{
  const baseRefresh = refreshCompanion;
  refreshCompanion = function refreshCompanionWithBond(comp) {
    const { hp, maxHp } = comp;
    baseRefresh(comp);
    const bond = bondLevel(comp);
    if (!bond) return;
    comp.maxHp = Math.round(comp.maxHp * (bond > 2 ? 1.2 : 1.1));
    comp.hp = hp === undefined ? comp.maxHp : clamp(hp + Math.max(0, comp.maxHp - (maxHp || 0)), 0, comp.maxHp);
    if (bond > 1) comp.ac += 1;
    comp.attackBonus += bond > 2 ? 2 : bond > 1 ? 1 : 0;
    if (bond > 2) comp.damage = [comp.damage[0], comp.damage[1], (comp.damage[2] || 0) + 2];
  };
}

// ------------------------------------------------------------------ Talking and orders

const PARTY_ORDERS = {
  free: { label: "Walk as you like", note: "They keep their own place and wander when you stop", say: "Suits me." },
  near: { label: "Stay close", note: "Right beside you, no wandering", say: "Right beside you." },
  scout: { label: "Scout ahead", note: "Out in front, and they spot trouble sooner", say: "I'll shout if I see anything." },
};

function howTheyAre(comp) {
  if (comp.ctype !== "person") return comp.hp < comp.maxHp / 2 ? `${comp.name} is limping a little.` : `${comp.name} looks at you, ready for anything.`;
  if (comp.hp < comp.maxHp * 0.4) return `"I've been better," ${comp.name} says, holding their side.`;
  if (comp.waitAt) return `"Still here," ${comp.name} says. "Are we off?"`;
  return `"${partyRemark(comp)}"`;
}

function openCompanion(comp, text = howTheyAre(comp)) {
  if (combatState || minigame || !party().includes(comp)) return;
  cancelWalk();
  refreshCompanion(comp);
  const person = isPerson(comp);
  const again = (line) => openCompanion(comp, person ? `"${line}"` : `${comp.name} seems to understand.`);
  const options = [];
  if (comp.waitAt) {
    options.push({ label: "Come with me", detail: "Stop waiting here", run: () => {
      comp.waitAt = null;
      settleCompanion(comp);
      saveGame();
      closeSkillSite();
      companionSays(comp, person ? "About time." : "!");
    } });
  } else {
    const current = comp.order || "free";
    for (const [id, order] of Object.entries(PARTY_ORDERS)) {
      if (id === current) continue;
      options.push({ label: order.label, detail: order.note, run: () => {
        comp.order = id;
        saveGame();
        again(order.say);
      } });
    }
    if (gameMode === "world") {
      options.push({ label: "Wait here", detail: "They'll stay until you come back for them", run: () => {
        comp.waitAt = { x: tileMid(tileOf(comp.x)), y: tileMid(tileOf(comp.y)) };
        settleCompanion(comp);
        saveGame();
        again("I'll be here. Don't be long.");
      } });
    }
  }
  const potion = player.inventory.find((item) => item.id === "healing_potion") || player.inventory.find((item) => item.potion && item.heal);
  if (potion) {
    const wounded = comp.hp < comp.maxHp;
    options.push({ label: `Give a ${potion.name.toLowerCase()}`, detail: wounded ? `They drink it now. ${comp.hp}/${comp.maxHp} HP` : `They keep it for a tight spot${comp.potions ? `. Carrying ${comp.potions}` : ""}`, run: () => {
      removeInventoryItem(potion.uid);
      if (wounded) {
        const healed = Math.min(comp.maxHp - comp.hp, rollDicePlain(...potion.heal.slice(0, 2)) + (potion.heal[2] || 0));
        comp.hp += healed;
        fxFloat(`+${healed}`, "#9fe08a", comp.x, comp.y - 52, 20);
      } else comp.potions = (comp.potions || 0) + 1;
      gainBond(comp, 2);
      updateHud();
      saveGame();
      again(wounded ? "That's better. Thank you." : "I'll save it for when I need it.");
    } });
  }
  const canHeal = comp.heals > 0 || (companionSkills(comp).includes("medicine") && comp.tendedAt !== (player.restEpoch || 0));
  if (player.hp < player.maxHp && canHeal) {
    options.push({ label: "See to my wounds", detail: comp.heals > 0 ? `Healing Word, ${comp.heals} left` : "Bandages, once between rests", run: () => {
      tendWounds(player, comp);
      again("There. Good as new, nearly.");
    } });
  }
  if (comp.ctype === "animal" && comp.pettedAt !== (player.restEpoch || 0)) {
    options.push({ label: "Make a fuss of them", detail: "Once between rests", run: () => {
      comp.pettedAt = player.restEpoch || 0;
      gainBond(comp, 2);
      fxFloat("♥", "#f7b7c8", comp.x, comp.y - 46, 22);
      openCompanion(comp, `${comp.name} leans into your hand. ${animalSound(comp)}`);
    } });
  }
  options.push({ label: "Part ways", detail: "They leave the party", run: () => confirmParting(comp) });
  options.push({ label: "That's all", leave: true, run: closeSkillSite });
  showStoryPanel({
    eyebrow: describeCompanion(comp), title: comp.name, text,
    notes: [`HP ${comp.hp}/${comp.maxHp}`, bondName(comp), comp.waitAt ? "Waiting here" : PARTY_ORDERS[comp.order || "free"].label, ...(comp.potions ? [`Carrying ${comp.potions} potion${comp.potions > 1 ? "s" : ""}`] : [])], options,
  });
  activeSite.companion = comp;
}

function confirmParting(comp) {
  showStoryPanel({
    eyebrow: describeCompanion(comp), title: comp.name, text: `Part ways with ${comp.name}? You'd have to win them over again.`,
    options: [
      { label: "Yes, part ways", run: () => {
        closeSkillSite();
        dismissCompanion(comp.id);
      } },
      { label: "No, stay", leave: true, run: () => openCompanion(comp) },
    ],
  });
}

function openPartyMenu() {
  if (walkIsBusy() && !activeSite) return;
  const list = party();
  if (!list.length) return showPrompt("Nobody's travelling with you yet. Try asking people at an inn.");
  const here = list.filter(companionNear);
  if (list.length === 1 && here.length) return openCompanion(here[0]);
  const options = list.map((comp) => ({
    label: comp.name, disabled: !here.includes(comp),
    detail: here.includes(comp) ? `HP ${comp.hp}/${comp.maxHp} · ${comp.waitAt ? "Waiting here" : PARTY_ORDERS[comp.order || "free"].label}` : `Waiting ${travelDistanceText(Math.hypot(comp.x - player.x, comp.y - player.y))} ${compassBetween(player.x, player.y, comp.x, comp.y).name}`,
    run: () => openCompanion(comp),
  }));
  const all = (order) => () => {
    for (const comp of here) {
      comp.order = order;
      if (comp.waitAt) settleCompanion(comp);
      comp.waitAt = null;
    }
    saveGame();
    closeSkillSite();
    showPrompt(order === "near" ? "Everyone falls in close." : "Everyone walks as they like.");
  };
  if (here.length > 1) options.push({ label: "Everyone, stay close", run: all("near") }, { label: "Everyone, walk as you like", run: all("free") });
  options.push({ label: "Never mind", leave: true, run: closeSkillSite });
  showStoryPanel({ eyebrow: "Companions", title: "Your Party", text: "Who do you want to talk to?", options });
}

window.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() !== "t" || event.repeat || event.ctrlKey || event.metaKey || event.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "")) return;
  if (combatState || worldMapOpen || lootState || characterUiOpen || inventoryVisible || stories.open || activeNpc || activeSite) return;
  openPartyMenu();
});

{
  // Click a companion to talk: they come to a stop and turn to you.
  const baseTarget = walkTargetAt;
  walkTargetAt = function walkTargetOrCompanion(wx, wy) {
    const found = baseTarget(wx, wy);
    if (found) return found;
    const comp = party().find((entry) => entry.x !== undefined && companionHere(entry) && Math.hypot(entry.x - wx, entry.y - 10 - wy) < 28);
    if (!comp) return null;
    return { x: comp.x, y: comp.y, reach: TILE * 1.3, name: comp.name, now: Math.hypot(comp.x - player.x, comp.y - player.y) < TILE * 7, act: () => openCompanion(comp) };
  };
}

// ------------------------------------------------------------------ Fighting as a team

// Somebody on the far side of a foe from you: it can't watch both, so they have advantage.
function flankedBy(fighter, target, tile = fighterTile(fighter)) {
  const t = fighterTile(target);
  return (combatState?.fighters || []).find((other) => {
    if (other === fighter || !(other.hero || other.ally) || !fighterAlive(other)) return false;
    const o = fighterTile(other);
    return Math.max(Math.abs(o.tx - t.tx), Math.abs(o.ty - t.ty)) === 1 && o.tx - t.tx === t.tx - tile.tx && o.ty - t.ty === t.ty - tile.ty;
  });
}

{
  const baseApproach = approachSquare;
  approachSquare = function approachToFlank(mover, target, budget) {
    if (mover.companion) {
      const field = pathField(mover, budget);
      const t = fighterTile(target);
      for (const [dx, dy] of COMBAT_DIRS) {
        const tile = { tx: t.tx + dx, ty: t.ty + dy };
        if (canStopAt(field, tile.tx, tile.ty) && flankedBy(mover, target, tile)) return { ...tile, cost: field.dist.get(`${tile.tx},${tile.ty}`) };
      }
    }
    return baseApproach(mover, target, budget);
  };

  const baseEdges = statusAttackEdges;
  statusAttackEdges = function statusEdgesWithFlanking(attacker, target, squares, ranged) {
    const edges = baseEdges(attacker, target, squares, ranged);
    if (!attacker?.companion || ranged || squares > 1 || !combatState) return edges;
    const me = combatState.fighters.find((fighter) => fighter.ent === attacker);
    const foe = combatState.fighters.find((fighter) => fighter.ent === target);
    if (me && foe && flankedBy(me, foe)) edges.adv.push("flanking");
    return edges;
  };

  // They go for whatever you're fighting, if they can get at it. The reckless please
  // themselves, and the protective look to whoever is on top of you.
  const baseChoose = chooseCompanionAttack;
  chooseCompanionAttack = function chooseWithHero(f, foes, afterMove = false) {
    const focus = foes.find((foe) => foe.ent === combatState?.enemy);
    if (focus && foes.length > 1 && !["reckless", "protective"].includes(f.ent.temper)) {
      const choice = baseChoose(f, [focus], afterMove);
      if (choice && !choice.out && (!choice.move || approachSquare(f, focus, effectiveSpeed(f.ent, f.speed)))) return choice;
    }
    return baseChoose(f, foes, afterMove);
  };

  const baseBonus = companionBonus;
  companionBonus = async function companionBonusOrPotion(f) {
    const comp = f.ent;
    if (comp.potions > 0 && comp.hp > 0 && comp.hp < comp.maxHp * 0.35) {
      comp.potions -= 1;
      const healed = await healCreature(comp, rollDicePlain(2, 4) + 2, "Healing Potion");
      appendCombatLog(`${comp.name} drinks the potion you gave them: +${healed} HP.`);
      await combatWait(0.3);
      return;
    }
    await baseBonus(f);
  };
}
