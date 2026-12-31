"use strict";
// Animals as creatures of the wild: their stat blocks in a fight, how prey runs instead
// of fighting, and how wary they are of people. A wild animal that sees, hears or smells
// you lifts its head and watches, then edges away, then bolts. Sneak up (Shift) and it
// has to beat your Stealth with its passive Perception first.

// ---------------------------------------------------------------- Stat blocks

// What each animal is like in a fight. Skittish ones run; the rest stand their ground
// until they're badly hurt. `wis` feeds passive Perception.
const ANIMAL_COMBAT = {
  deer: { skittish: true, wis: 2, size: "Medium", xp: 10, intent: "Ears up, weight on its back legs. It will run, not fight." },
  horse: { skittish: true, wis: 0, size: "Large", xp: 25, intent: "Rolls its eyes and stamps." },
  sheep: { skittish: true, wis: 0, size: "Medium", xp: 5, intent: "Bleats and looks for a way out." },
  chicken: { skittish: true, wis: 0, size: "Tiny", xp: 1, intent: "Flaps in a panic." },
  raven: { skittish: true, wis: 1, size: "Tiny", xp: 5, intent: "Hops back, ready to fly." },
  cat: { skittish: true, wis: 1, size: "Tiny", xp: 5, intent: "Arches its back and hisses." },
  dog: { wis: 1, size: "Medium", xp: 15, intent: "Growls, hackles up." },
  goat: { wis: 0, size: "Medium", xp: 10, intent: "Lowers its horns." },
  cow: { wis: 0, size: "Large", xp: 20, intent: "Lowers its head and snorts." },
  pig: { wis: 0, size: "Medium", xp: 10, intent: "Squeals and squares up." },
};

const ANIMAL_KINDS = {};

for (const [type, info] of Object.entries(ANIMAL_COMBAT)) {
  const kind = capitalize(type);
  const stats = BEAST_STATS[type];
  const spec = ANIMAL_SPECS[type];
  ANIMAL_KINDS[kind] = type;
  FOE_STATS[kind] ||= { type: "beast", size: info.size, saves: { str: 0, dex: 2, con: 0, int: -4, wis: info.wis, cha: -3 } };
  FOE_SPEEDS[kind] ||= stats.speed;
  FOE_LOOKS[kind] ||= { kind: "beast", spec: spec || ANIMAL_SPECS.dog, scale: animalTypes[type]?.size || 1, long: animalTypes[type]?.long };
}

{
  // Birds have no four-legged body to borrow.
  const baseDrawFoe = drawFoe;
  drawFoe = function drawFoeOrFowl(kind, x, y, side, stride, detail, now = performance.now()) {
    const type = ANIMAL_KINDS[baseFoeKind(kind)];
    if (type === "chicken" || type === "raven") {
      drawBird(x, y - 8, side, (animalTypes[type]?.size || 1) * 1.15, type, stride !== 0, now / 200, detail);
      return;
    }
    baseDrawFoe(kind, x, y, side, stride, detail, now);
  };
  const baseType = foeDamageType;
  foeDamageType = function foeDamageTypeAnimal(foe) {
    return foe.animalRef ? foe.dtype : baseType(foe);
  };
}

// An animal as the world keeps it: a type and a place, with no stat block of its own.
function isPlainAnimal(ent) {
  return !!ent && !!ent.type && !ent.kind && !!BEASTS[ent.type];
}

function animalFoe(animal) {
  const stats = BEAST_STATS[animal.type] || BEAST_STATS.dog;
  const info = ANIMAL_COMBAT[animal.type] || ANIMAL_COMBAT.dog;
  const kind = capitalize(animal.type);
  return {
    id: animal.id, kind, name: kind, x: animal.x, y: animal.y, fromX: animal.x, fromY: animal.y, targetX: animal.x, targetY: animal.y,
    anchorX: animal.x, anchorY: animal.y, moveProgress: 0, moving: false, facing: animal.facing || "down", wander: false, wait: 1,
    hp: animal.hp > 0 ? animal.hp : stats.hp, maxHp: stats.hp, ac: stats.ac, attackBonus: stats.attack, damage: [stats.dice[0], stats.dice[1], stats.flat],
    dtype: stats.type, flies: !!stats.flies, xpReward: info.xp, intent: info.intent, speech: "", speechTimer: 0, inCombat: false, statuses: [],
    animalRef: animal, skittish: !!info.skittish,
  };
}

function finiteOr(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

// Whatever is about to fight leaves here with everything a fight reads from it.
function combatReady(ent) {
  if (isPlainAnimal(ent)) {
    ent.inCombat = true;
    ent.moving = false;
    if (ent.pen || !beastIsWild(ent)) {
      player.reputation -= 1;
      logEvent("Fight", `That ${ent.type} belongs to someone. Word will get around.`);
    }
    return animalFoe(ent);
  }
  ent.kind = String(ent.kind || ent.name || "Stranger");
  ent.name = String(ent.name || ent.kind);
  ent.x = finiteOr(ent.x, player.x + TILE);
  ent.y = finiteOr(ent.y, player.y);
  ent.maxHp = Math.max(1, finiteOr(ent.maxHp, finiteOr(ent.hp, 8)));
  ent.hp = finiteOr(ent.hp, ent.maxHp);
  ent.ac = finiteOr(ent.ac, 11);
  ent.attackBonus = finiteOr(ent.attackBonus, 2);
  ent.xpReward = finiteOr(ent.xpReward, 10);
  if (!Array.isArray(ent.damage) || !(ent.damage[0] > 0) || !(ent.damage[1] > 0)) ent.damage = [1, 4, 0];
  ent.fled = false;
  return ent;
}

// After a fight, survivors go back to being animals where they stand; the dead are gone.
function returnAnimals(fight) {
  for (const foe of fight.foes || []) {
    const animal = foe.animalRef;
    if (!animal) continue;
    animal.inCombat = false;
    if (foe.defeated || foe.hp <= 0) {
      animal.defeated = true;
      removeFromWorld(animal);
      continue;
    }
    for (const end of ["", "from", "target"]) {
      animal[end ? `${end}X` : "x"] = foe.x;
      animal[end ? `${end}Y` : "y"] = foe.y;
    }
    animal.hp = foe.hp;
    animal.moving = false;
    animal.wander = true;
    if (!animal.pen) {
      animal.anchorX = foe.x;
      animal.anchorY = foe.y;
    }
    animal.alarm = 8;
    animal.cautionT = 0;
    beastSetState(animal, "look");
  }
}

// ---------------------------------------------------------------- Prey in a fight

function preyWantsOut(foe) {
  return !!foe.animalRef && (foe.skittish || foe.hp <= foe.maxHp / 2);
}

function preyThreats(f) {
  return combatState.fighters.filter((other) => sideOf(other) !== sideOf(f) && fighterAlive(other));
}

function preyGap(tile, threats) {
  return Math.min(...threats.map((other) => tileGap(tile, fighterTile(other))));
}

// Dash for open ground, and gone once it is far enough off or out of sight. Returns false when it's
// cornered with someone beside it: then it fights like anything else.
async function preyTurn(f, move, speed) {
  const fight = combatState;
  const foe = f.ent;
  const threats = preyThreats(f);
  if (!threats.length) return false;
  const here = fighterTile(f);
  const gap = preyGap(here, threats);
  const seen = threats.some((other) => fightersSee(other, f));
  if (foe.bolted && speed > 0 && (gap >= RUNAWAY_SQUARES || (!seen && gap >= 5))) {
    preyEscapes(foe);
    await combatWait(0.6);
    return true;
  }
  let best = null;
  if (move > 0) {
    const field = pathField(f, move + speed);
    for (const [key, cost] of field.dist) {
      const [tx, ty] = key.split(",").map(Number);
      if (!canStopAt(field, tx, ty)) continue;
      const tile = { tx, ty };
      const reach = preyGap(tile, threats);
      if (reach <= gap) continue;
      const score = reach * 10 + (threats.some((other) => lineOfSight(fighterTile(other), tile)) ? 0 : 12) - cost / 50;
      if (!best || score > best.score) best = { tx, ty, score, field };
    }
  }
  if (!best) {
    if (gap <= 1) return false;
    appendCombatLog(`${foe.kind} freezes, looking for a way past you.`);
    await combatWait(0.4);
    return true;
  }
  appendCombatLog(`${foe.kind} bolts!`);
  foe.bolted = true;
  await walkPath(f, pathTo(best.field, best.tx, best.ty));
  return true;
}

function preyEscapes(foe) {
  const fight = combatState;
  foe.fled = true;
  foe.inCombat = false;
  fxFloat("Gone", "#d8d2c0", foe.x, foe.y - 50, 16);
  appendCombatLog(`${foe.kind} gets clean away.`);
  if (fight.enemy === foe) fight.enemy = chooseNextTarget() || foe;
  if (fight.hoverFoe === foe) fight.hoverFoe = null;
  if (aliveFoes().length) updateCombatPanel();
}

// ---------------------------------------------------------------- Caution in the wild

// In squares: where it notices people, where it starts edging off, where it bolts.
const WARY_ANIMALS = {
  deer: { notice: 11, shy: 7.5, bolt: 5, run: 300 },
  raven: { notice: 7, shy: 4, bolt: 2.8, run: 260 },
  horse: { notice: 9, shy: 4.5, bolt: 2.6, run: 280 },
  goat: { notice: 8, shy: 4, bolt: 2.4, run: 230 },
  sheep: { notice: 7, shy: 4.5, bolt: 3, run: 210 },
  chicken: { notice: 5, shy: 3, bolt: 2.2, run: 190 },
  cat: { notice: 6, shy: 3.5, bolt: 2, run: 240 },
  cow: { notice: 6, shy: 2.5, bolt: 1.5, run: 160 },
  pig: { notice: 6, shy: 3, bolt: 2, run: 180 },
};
const WILD_RANGE = 15; // squares an animal will stray from home when pushed

// Penned and village animals are used to people; the rest aren't.
function beastIsWild(a) {
  if (!isPlainAnimal(a) || a.pen || !WARY_ANIMALS[a.type]) return false;
  if (a.wild === undefined) {
    a.homeX = a.anchorX ?? a.x;
    a.homeY = a.anchorY ?? a.y;
    const settlement = nearestSettlement(a.homeX, a.homeY);
    a.wild = !String(a.id).startsWith("test:") && !(settlement && insideFootprint(settlement, a.homeX, a.homeY, 4));
  }
  return a.wild;
}

// What the Attack button may pick when no enemy is about.
function beastIsGame(a) {
  return !a.inCombat && !a.defeated && a.type === "deer" && beastIsWild(a);
}

function animalPassivePerception(a) {
  const headDown = ["graze", "peck", "root", "lie", "sleep", "doze", "roost"].includes(a.state);
  return 10 + (ANIMAL_COMBAT[a.type]?.wis || 0) + (a.type === "deer" ? 2 : 0) - (headDown && !a.grazeUp ? 5 : 0);
}

// Your Stealth against one animal, rolled quietly and held for a few seconds.
function noticesHero(a, squares, wary) {
  if (squares > wary.notice) return false;
  if (!clearSight(a.x, a.y - 10, player.x, player.y - 10)) return false;
  if (!player.sneaking) return true;
  if (a.spottedHero > 0) return true;
  if (!(a.stealthT > 0)) {
    a.stealthT = 3;
    a.stealthRoll = rollD20("dex", null, "Stealth", { skill: "stealth", silent: true }).total;
  }
  if (a.stealthRoll >= animalPassivePerception(a)) return false;
  a.spottedHero = 5;
  return true;
}

// The nearest person it knows about: you, anyone with you, or a passer-by.
function nearestKnownHuman(a, wary) {
  let best = null;
  const consider = (x, y, squares, hero) => {
    if (!best || squares < best.squares) best = { x, y, squares, hero };
  };
  const gap = (ent) => Math.hypot(ent.x - a.x, ent.y - a.y) / TILE;
  const toHero = gap(player);
  if (noticesHero(a, toHero, wary)) consider(player.x, player.y, toHero, true);
  if (!player.sneaking) {
    for (const comp of party()) {
      if (comp.ctype !== "animal" && comp.x !== undefined && gap(comp) <= wary.notice) consider(comp.x, comp.y, gap(comp), true);
    }
  }
  const cx = worldToChunk(a.x);
  const cy = worldToChunk(a.y);
  for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
    for (const npc of chunks.get(chunkKey(cx + dx, cy + dy))?.npcs || []) {
      const squares = gap(npc);
      if (squares <= wary.shy) consider(npc.x, npc.y, squares, false);
    }
  }
  return best;
}

// Can it run in a straight line from where it is to (x, y)?
function wildLineClear(a, x, y) {
  const steps = Math.ceil(Math.hypot(x - a.x, y - a.y) / (TILE / 2));
  let px = a.x;
  let py = a.y;
  for (let i = 1; i <= steps; i += 1) {
    const nx = a.x + ((x - a.x) * i) / steps;
    const ny = a.y + ((y - a.y) * i) / steps;
    if (!chunks.has(chunkKey(worldToChunk(nx), worldToChunk(ny)))) return false;
    if (isBlocked(nx, ny, { ignore: a, ignoreAnimals: true })) return false;
    const from = [Math.floor(px / TILE), Math.floor(py / TILE)];
    const to = [Math.floor(nx / TILE), Math.floor(ny / TILE)];
    if (from[0] !== to[0] && fenceBetweenTiles(from[0], from[1], to[0], from[1], { closed: true })) return false;
    if (from[1] !== to[1] && fenceBetweenTiles(to[0], from[1], to[0], to[1], { closed: true })) return false;
    px = nx;
    py = ny;
  }
  return true;
}

function wildRetreat(a, human, squares, speed, state) {
  const away = Math.atan2(a.y - human.y, a.x - human.x);
  let best = null;
  for (const reach of [squares, squares * 0.6, squares * 0.3]) {
    for (let i = 0; i < 12; i += 1) {
      const angle = away + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.27;
      const x = a.x + Math.cos(angle) * reach * TILE;
      const y = a.y + Math.sin(angle) * reach * TILE;
      if (Math.hypot(x - a.homeX, y - a.homeY) > WILD_RANGE * TILE) continue;
      const score = Math.hypot(x - human.x, y - human.y) + Math.random() * TILE;
      if (best && score <= best.score) continue;
      if (!wildLineClear(a, x, y) || !beastSpotFree(a, x, y)) continue;
      best = { x, y, score };
    }
    if (best) break;
  }
  if (!best || best.score < human.squares * TILE) return false;
  a.after = null;
  a.shuffle = false;
  beastGo(a, best.x, best.y, speed, state);
  a.anchorX = best.x;
  a.anchorY = best.y;
  return true;
}

// Returns true while caution is deciding what the animal does.
function wildlifeCaution(a, delta) {
  if (gameMode !== "world" || !beastIsWild(a)) return false;
  for (const clock of ["alarm", "stealthT", "spottedHero"]) if (a[clock] > 0) a[clock] = Math.max(0, a[clock] - delta);
  if (a.moving && a.state === "flee") return false;
  a.cautionT = (a.cautionT || 0) - delta;
  if (a.cautionT > 0) return !!a.watching && !a.moving;
  a.cautionT = 0.15 + Math.random() * 0.1;
  const wary = WARY_ANIMALS[a.type];
  const human = nearestKnownHuman(a, wary);
  if (!human) {
    if (a.watching && !(a.alarm > 0)) a.watching = false;
    return !!a.watching && !a.moving;
  }
  if (human.hero && !(a.alarm > 0) && !a.watching && !prefersReducedMotion) fxFloat("!", "#f3e1b6", a.x, a.y - 40, 15);
  if (human.hero) a.alarm = 3;
  a.watching = true;
  // Someone hurrying is worse than someone standing still.
  const rush = human.hero && player.moving && !player.sneaking ? (player.running ? 1.5 : 1.2) : 1;
  if (human.squares < wary.bolt * rush) {
    if (wildRetreat(a, human, 7, wary.run, "flee")) return false;
  } else if (human.squares < wary.shy * rush) {
    if (a.moving) return false;
    if (wildRetreat(a, human, 2.5, BEASTS[a.type].speed * 1.6, "walk")) return false;
  }
  if (a.moving && !a.shuffle) return false;
  // Stock still, head up, looking right at you.
  a.moving = false;
  a.shuffle = false;
  a.after = null;
  if (a.state !== "look") beastSetState(a, "look");
  a.stateT = 1.5;
  if (Math.abs(human.x - a.x) > 6) a.facing = human.x < a.x ? "left" : "right";
  return true;
}

// ---------------------------------------------------------------- Words for the prompt

function attackAnimalNote(animal) {
  const feet = feetToTarget(animal);
  const owned = animal.pen || !beastIsWild(animal) ? " It isn't yours: hurting it will cost you goodwill." : "";
  if (feet <= 10) return `Or attack it.${owned}`;
  const weapon = heroRangedWeapon();
  const range = weaponRange(weapon);
  const name = weapon.improvised ? "A thrown stone" : `Your ${weapon.name}`;
  if (feet > range[1]) return `${name} can't reach that far (${range[1]} ft).`;
  return `${name} can reach it${feet > range[0] ? `, at disadvantage beyond ${range[0]} ft` : ""}.${hostileUnaware(animal) ? " It hasn't noticed you." : " It knows you're there."}${owned}`;
}
