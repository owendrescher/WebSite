"use strict";
// Tactical combat on the map itself, after the 5th-edition rules. Every square
// is five feet. Everyone rolls initiative; a turn is movement up to your speed,
// one action, one bonus action, and a reaction held for opportunity attacks.
// The hero rolls their own damage dice in the tray.

const DIFFICULT_TERRAIN = new Set(["marsh", "shallow", "mud", "scree", "snow", "dune", "ice"]);
const FOE_SPEEDS = { Wolf: 40, "Dire Wolf": 50, "Wild Dog": 40, "Marsh Hound": 40, "Stoneback Boar": 40, "Cave Bear": 40, "Bog Corpse": 20, "Marsh Lurker": 30 };
const COMBAT_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const ESCAPE_CLEARANCE = 6; // squares (30 ft) with no foe
const AUTO_ROLL_KEY = "waymark-vale.autoRollDamage";

// ===================================================================== Timing

const combatAnims = [];

function combatPace() {
  const fast = combatState?.fast ? 0.45 : 1;
  return fast * (prefersReducedMotion ? 0.55 : 1);
}

// A tween driven by the game loop, so slow motion and skipping both work.
function combatTween(seconds, step) {
  return new Promise((resolve) => {
    combatAnims.push({ t: 0, dur: Math.max(0.001, seconds * combatPace()), step, resolve });
  });
}

function combatWait(seconds) {
  return combatTween(seconds, null);
}

function combatTimeScale() {
  return combatState?.slowmo > 0 ? 0.32 : 1;
}

function fightLive(fight) {
  return !!fight && combatState === fight && !fight.resolved;
}

function updateCombat(realDelta) {
  if (combatState?.slowmo > 0) combatState.slowmo -= realDelta;
  const delta = realDelta * combatTimeScale();
  for (let i = combatAnims.length - 1; i >= 0; i -= 1) {
    const anim = combatAnims[i];
    anim.t += delta;
    const p = Math.min(1, anim.t / anim.dur);
    try {
      anim.step?.(p);
    } catch (error) {
      console.error("Combat animation error", error);
      anim.t = anim.dur;
      anim.step = null;
    }
    if (p >= 1 || !anim.step && anim.t >= anim.dur) {
      combatAnims.splice(i, 1);
      anim.resolve();
    }
  }
  if (!combatState) return;
  for (const fighter of combatState.fighters) {
    const fx = fighter.ent.cfx;
    if (fx && fx.flash > 0) fx.flash = Math.max(0, fx.flash - delta * 3.2);
  }
  updateLowHealth();
}

// ===================================================================== Sound

function combatSound(kind) {
  if (typeof lootTone !== "function") return;
  switch (kind) {
    case "start":
      lootTone(55, 0.9, 0.22, "sine");
      lootTone(110, 0.5, 0.08, "triangle");
      lootTone(220, 0.35, 0.05, "sawtooth", 0.05);
      lootTone(330, 0.5, 0.04, "sawtooth", 0.18);
      break;
    case "alert":
      lootTone(660, 0.12, 0.03, "square");
      break;
    case "drum":
      lootTone(70, 0.4, 0.16, "sine");
      break;
    case "hit":
      lootTone(90, 0.22, 0.16, "sine");
      lootTone(180, 0.08, 0.05, "square");
      break;
    case "crit":
      lootTone(80, 0.5, 0.2, "sine");
      lootTone(523, 0.3, 0.05, "triangle", 0.02);
      lootTone(784, 0.4, 0.05, "triangle", 0.08);
      lootTone(1046, 0.5, 0.04, "triangle", 0.14);
      break;
    case "block":
      lootTone(1240, 0.16, 0.05, "square");
      lootTone(1870, 0.3, 0.04, "triangle", 0.01);
      lootTone(150, 0.1, 0.1, "sine");
      break;
    case "miss":
      lootTone(900, 0.08, 0.02, "triangle");
      lootTone(600, 0.1, 0.015, "triangle", 0.05);
      break;
    case "hurt":
      lootTone(65, 0.35, 0.2, "sine");
      lootTone(140, 0.12, 0.06, "sawtooth");
      break;
    case "kill":
      lootTone(98, 0.6, 0.16, "sine");
      lootTone(147, 0.6, 0.06, "triangle", 0.04);
      break;
    case "power":
      lootTone(330, 0.3, 0.04, "triangle");
      lootTone(495, 0.35, 0.04, "triangle", 0.07);
      break;
    case "blast":
      lootTone(60, 0.6, 0.2, "sine");
      lootTone(120, 0.4, 0.06, "sawtooth");
      break;
    case "heal":
      lootTone(523, 0.3, 0.035, "sine");
      lootTone(659, 0.3, 0.035, "sine", 0.08);
      lootTone(784, 0.4, 0.035, "sine", 0.16);
      break;
    case "tick":
      lootTone(1400 + Math.random() * 500, 0.04, 0.02, "square");
      break;
    case "victory":
      [392, 523, 659, 784].forEach((note, i) => lootTone(note, 0.5, 0.05, "triangle", i * 0.11));
      lootTone(1046, 0.9, 0.05, "triangle", 0.46);
      break;
    case "defeat":
      [330, 262, 196, 131].forEach((note, i) => lootTone(note, 0.6, 0.05, "sawtooth", i * 0.18));
      break;
    case "turn":
      lootTone(440, 0.12, 0.03, "triangle");
      lootTone(660, 0.18, 0.03, "triangle", 0.06);
      break;
    default:
      break;
  }
}

// ===================================================================== Grid

function fighterTile(fighter) {
  return { tx: Math.floor(fighter.ent.x / TILE), ty: Math.floor(fighter.ent.y / TILE) };
}

function tileGap(a, b) {
  return Math.max(Math.abs(a.tx - b.tx), Math.abs(a.ty - b.ty));
}

// Squares between two fighters, counting diagonals as five feet (the 5e default).
function fighterGap(a, b) {
  if (!a || !b) return 99;
  return tileGap(fighterTile(a), fighterTile(b));
}

function fighterAlive(fighter) {
  if (!fighter) return false;
  return fighter.hero ? player.hp > 0 : fighter.ent.hp > 0 && !fighter.ent.defeated && !fighter.ent.fled;
}

function foeFighter(foe) {
  return combatState?.fighters.find((fighter) => fighter.ent === foe) || null;
}

function aliveFoeFighters() {
  return (combatState?.fighters || []).filter((fighter) => !fighter.hero && !fighter.ally && fighterAlive(fighter));
}

function heroIsEngaged() {
  return aliveFoeFighters().some((fighter) => fighterGap(fighter, combatState.heroF) <= 1);
}

function worldTerrainAt(x, y) {
  const cx = worldToChunk(x);
  const cy = worldToChunk(y);
  const chunk = generateChunk(cx, cy);
  return chunk.tiles[Math.floor((y - cy * CHUNK_SIZE) / TILE)]?.[Math.floor((x - cx * CHUNK_SIZE) / TILE)];
}

// The ground plus anything spells have put on it (walls, webs, fog...).
function combatTerrain(tx, ty) {
  const base = baseCombatTerrain(tx, ty);
  if (!combatState.zones?.length || base.outside) return base;
  const zone = zoneTerrain(tx, ty);
  if (!zone.blocked && !zone.difficult && !zone.sight) return base;
  return { ...base, blocked: base.blocked || zone.blocked, difficult: !base.blocked && (base.difficult || zone.difficult), sight: zone.sight, zoneWall: zone.blocked };
}

function baseCombatTerrain(tx, ty) {
  const c = combatState;
  const key = `${tx},${ty}`;
  let cell = c.terrain.get(key);
  if (cell) return cell;
  // Only the walls of a room or a dungeon end a fight's ground. Outdoors it goes on for ever.
  const walls = roomBounds();
  if (walls && (tx < walls.x0 || tx > walls.x1 || ty < walls.y0 || ty > walls.y1)) {
    cell = { blocked: true, outside: true };
  } else {
    const x = tx * TILE + TILE / 2;
    const y = ty * TILE + TILE / 2;
    const blocked = isBlocked(x, y, { ignoreHostiles: true, ignore: c.ignoreActor });
    cell = { blocked, low: blocked && gameMode === "world" && SEE_THROUGH.has(worldTerrainAt(x, y)), difficult: !blocked && gameMode === "world" && DIFFICULT_TERRAIN.has(worldTerrainAt(x, y)) };
  }
  c.terrain.set(key, cell);
  return cell;
}

function occupantAt(tx, ty, except = null) {
  for (const fighter of combatState.fighters) {
    if (fighter === except || !fighterAlive(fighter)) continue;
    const tile = fighterTile(fighter);
    if (tile.tx === tx && tile.ty === ty) return fighter;
  }
  return null;
}

// Every square a fighter can reach for `budget` feet, cheapest first. Allies can
// be passed through but not stopped on; enemies block the way.
function pathField(mover, budget) {
  const start = fighterTile(mover);
  const startKey = `${start.tx},${start.ty}`;
  const dist = new Map([[startKey, 0]]);
  const prev = new Map();
  const buckets = [[start]];
  for (let b = 0; b < buckets.length; b += 1) {
    const list = buckets[b];
    if (!list) continue;
    for (const node of list) {
      const key = `${node.tx},${node.ty}`;
      const cost = dist.get(key);
      if (cost !== b * GRID_FEET) continue;
      for (const [dx, dy] of COMBAT_DIRS) {
        const nx = node.tx + dx;
        const ny = node.ty + dy;
        const cell = combatTerrain(nx, ny);
        if (cell.blocked) continue;
        if (dx && dy && (combatTerrain(node.tx + dx, node.ty).blocked || combatTerrain(node.tx, node.ty + dy).blocked)) continue;
        const occupant = occupantAt(nx, ny, mover);
        if (occupant && sideOf(occupant) !== sideOf(mover) && !mover.ent.flies) continue;
        const next = cost + (cell.difficult && !(mover.hero && player.sureFooted) && !mover.ent.flies ? GRID_FEET * 2 : GRID_FEET);
        if (next > budget) continue;
        const nextKey = `${nx},${ny}`;
        if (dist.has(nextKey) && dist.get(nextKey) <= next) continue;
        dist.set(nextKey, next);
        prev.set(nextKey, key);
        (buckets[next / GRID_FEET] ||= []).push({ tx: nx, ty: ny });
      }
    }
  }
  return { dist, prev, startKey, mover };
}

function canStopAt(field, tx, ty) {
  const key = `${tx},${ty}`;
  return key !== field.startKey && field.dist.has(key) && !occupantAt(tx, ty, field.mover);
}

function pathTo(field, tx, ty) {
  const steps = [];
  let key = `${tx},${ty}`;
  while (key && key !== field.startKey) {
    const [sx, sy] = key.split(",").map(Number);
    steps.unshift({ tx: sx, ty: sy, cost: field.dist.get(key) });
    key = field.prev.get(key);
  }
  return steps;
}

// Water and the like are in your way but not in your eyes.
function stopsSight(cell) {
  return !!cell.sight || (cell.blocked && !cell.outside && (!cell.low || !!cell.zoneWall));
}

function lineOfSight(a, b) {
  const ax = a.tx + 0.5;
  const ay = a.ty + 0.5;
  const bx = b.tx + 0.5;
  const by = b.ty + 0.5;
  const steps = Math.ceil(Math.hypot(bx - ax, by - ay) * 3);
  for (let i = 1; i < steps; i += 1) {
    const tx = Math.floor(ax + ((bx - ax) * i) / steps);
    const ty = Math.floor(ay + ((by - ay) * i) / steps);
    if ((tx === a.tx && ty === a.ty) || (tx === b.tx && ty === b.ty)) continue;
    const cell = combatTerrain(tx, ty);
    if (stopsSight(cell)) return false;
  }
  return true;
}

function fightersSee(a, b) {
  return lineOfSight(fighterTile(a), fighterTile(b));
}

// Who gets an opportunity attack when `mover` steps from one square to the next.
function opportunityThreats(mover, from, to) {
  const disengaged = mover.hero ? combatState.eco.disengaged : mover.disengaged;
  if (disengaged) return [];
  return combatState.fighters.filter((fighter) => fighterAlive(fighter) && sideOf(fighter) !== sideOf(mover)
    && fighter.reaction && !fighter.surprised && canReact(fighter.ent) && !fighter.ent.noAttack
    && tileGap(fighterTile(fighter), from) <= (fighter.hero ? heroReach() : 1) && tileGap(fighterTile(fighter), to) > (fighter.hero ? heroReach() : 1));
}

// Squares caught by a cone or a line breathed or cast toward (tx, ty).
function templateTiles(shape, origin, tx, ty) {
  const tiles = [];
  const angle = Math.atan2(ty - origin.ty, tx - origin.tx);
  if (!Number.isFinite(angle) || (tx === origin.tx && ty === origin.ty)) return tiles;
  const length = shape.length / GRID_FEET;
  if (shape.kind === "line") {
    for (let i = 1; i <= length; i += 1) {
      const lx = origin.tx + Math.round(Math.cos(angle) * i);
      const ly = origin.ty + Math.round(Math.sin(angle) * i);
      if (combatTerrain(lx, ly).blocked) break;
      if (!tiles.some((tile) => tile.tx === lx && tile.ty === ly)) tiles.push({ tx: lx, ty: ly });
    }
    return tiles;
  }
  for (let dy = -length; dy <= length; dy += 1) for (let dx = -length; dx <= length; dx += 1) {
    if (!dx && !dy) continue;
    const reach = Math.hypot(dx, dy);
    if (reach > length + 0.25) continue;
    let gap = Math.abs(Math.atan2(dy, dx) - angle);
    if (gap > Math.PI) gap = Math.PI * 2 - gap;
    if (gap > 0.5) continue;
    const cell = { tx: origin.tx + dx, ty: origin.ty + dy };
    if (combatTerrain(cell.tx, cell.ty).blocked || !lineOfSight(origin, cell)) continue;
    tiles.push(cell);
  }
  return tiles;
}

function foesOnTiles(tiles) {
  return aliveFoeFighters().filter((fighter) => {
    const tile = fighterTile(fighter);
    return tiles.some((cell) => cell.tx === tile.tx && cell.ty === tile.ty);
  }).map((fighter) => fighter.ent);
}

function burstTiles(radiusFeet) {
  const origin = fighterTile(combatState.heroF);
  const reach = radiusFeet / GRID_FEET;
  const tiles = [];
  for (let dy = -reach; dy <= reach; dy += 1) for (let dx = -reach; dx <= reach; dx += 1) {
    if (!dx && !dy) continue;
    tiles.push({ tx: origin.tx + dx, ty: origin.ty + dy });
  }
  return tiles;
}

// ===================================================================== Actor effects

function actorFx(ent) {
  if (!ent.cfx) ent.cfx = { ox: 0, oy: 0, flash: 0, tilt: 0, alpha: 1, lift: 0 };
  return ent.cfx;
}

function faceToward(ent, x, y) {
  const dx = x - ent.x;
  const dy = y - ent.y;
  if (Math.abs(dx) >= Math.abs(dy)) ent.facing = dx < 0 ? "left" : "right";
  else ent.facing = dy < 0 ? "up" : "down";
}

async function lungeAt(attacker, target, strength = 12) {
  if (!attacker || !target) return;
  const fx = actorFx(attacker.ent);
  const angle = Math.atan2(target.ent.y - attacker.ent.y, target.ent.x - attacker.ent.x);
  faceToward(attacker.ent, target.ent.x, target.ent.y);
  await combatTween(0.11, (p) => {
    fx.ox = Math.cos(angle) * strength * p * p;
    fx.oy = Math.sin(angle) * strength * p * p;
  });
  combatTween(0.2, (p) => {
    fx.ox = Math.cos(angle) * strength * (1 - p);
    fx.oy = Math.sin(angle) * strength * (1 - p);
  });
}

// How somebody gets out of the way of a blow that didn't land: behind a shield, off the
// blade, under an arrow, or simply not there any more.
function defenceOf(ent, { near = true, ranged = false } = {}) {
  const hero = ent === player;
  const shield = hero ? getEquippedItem("shield")?.type === "shield" : /shield|knight|guard|captain|sentry|veteran|hobgoblin/i.test(ent.kind || ent.role || "") || (ent.companion && ["fighter", "paladin", "cleric"].includes(ent.classId));
  if (near && shield) return "block";
  const armed = hero ? !!getEquippedItem("weapon") : foeStats(ent)?.type === "humanoid" || !!ent.classId;
  if (near && armed && !ranged) return "parry";
  return ranged ? "duck" : Math.random() < 0.5 ? "sway" : "sidestep";
}

function defend(ent, from, how) {
  const fx = actorFx(ent);
  if (fx.defending) return;
  fx.defending = how;
  const angle = from ? Math.atan2(ent.y - from.y, ent.x - from.x) : 0;
  const away = { x: Math.cos(angle), y: Math.sin(angle) };
  const wing = Math.random() < 0.5 ? -1 : 1;
  const lean = Math.sign(Math.round(toView(away.x * 10, away.y * 10).x)) || wing;
  if (from && !ent.moving) faceToward(ent, from.x, from.y);
  if (how === "block" || how === "parry") {
    const at = { x: ent.x - away.x * 13, y: ent.y - 18 - away.y * 8 };
    fxBurst(at.x, at.y, how === "block" ? ["#fff4cf", "#ffd27a", "#c9d3dc"] : ["#ffffff", "#ffe9a8"], 14, 130);
    combatSound("block");
  } else fxPuffs(ent.x, ent.y + 10, "#cfc6ae", 4, 8, 12);
  combatTween(how === "sidestep" ? 0.46 : 0.4, (p) => {
    // Out quickly, held a moment, and back.
    const q = p < 0.22 ? 1 - (1 - p / 0.22) ** 2 : p < 0.5 ? 1 : 1 - ((p - 0.5) / 0.5) ** 2 * (3 - 2 * ((p - 0.5) / 0.5));
    fx.block = how === "block" ? q : 0;
    fx.parry = how === "parry" ? q : 0;
    if (how === "block" || how === "parry") {
      const jolt = p > 0.1 && p < 0.34 ? Math.sin(((p - 0.1) / 0.24) * Math.PI) * 6 : 0;
      fx.ox = away.x * (jolt + q * 2);
      fx.oy = away.y * (jolt + q * 2);
      fx.tilt = lean * q * 0.07;
    } else if (how === "duck") {
      fx.duck = q;
      fx.tilt = lean * q * 0.1;
    } else if (how === "sway") {
      fx.ox = away.x * 9 * q;
      fx.oy = away.y * 9 * q;
      fx.tilt = lean * q * 0.3;
    } else {
      fx.ox = (-away.y * 17 * wing + away.x * 4) * q;
      fx.oy = (away.x * 17 * wing + away.y * 4) * q;
      fx.lift = Math.sin(Math.min(1, p * 2.2) * Math.PI) * 5;
      fx.tilt = lean * q * 0.12;
    }
    if (p >= 1) Object.assign(fx, { defending: "", block: 0, parry: 0, duck: 0, lift: 0, ox: 0, oy: 0, tilt: hasCondition(ent, "prone") ? 0.5 : 0 });
  });
}

function actorDodge(ent) {
  fxFloat("Miss", "#d8d2c0", ent.x, ent.y - 50, 16);
  if (hasCondition(ent, "prone") || hasCondition(ent, "unconscious") || hasCondition(ent, "paralyzed") || hasCondition(ent, "stunned")) return;
  const from = combatState?.active?.ent;
  defend(ent, from && from !== ent ? from : null, defenceOf(ent, { near: Math.random() < 0.4, ranged: from && Math.hypot(from.x - ent.x, from.y - ent.y) > TILE * 2.2 }));
}

function actorFlinch(ent, fromX, fromY, strength = 7) {
  const fx = actorFx(ent);
  const angle = Math.atan2(ent.y - fromY, ent.x - fromX);
  fx.flash = 1;
  combatTween(0.3, (p) => {
    const push = Math.sin(p * Math.PI) * strength;
    fx.ox = Math.cos(angle) * push;
    fx.oy = Math.sin(angle) * push;
  });
}

function healFx(amount) {
  combatSound("heal");
  fxFloat(`+${amount}`, "#9fe08a", player.x, player.y - 52, 20);
  fxBurst(player.x, player.y - 18, ["#9fe08a", "#e6ffd8", "#ffffff"], 18, 70);
  fxRing(player.x, player.y, "#9fe08a");
}

function fxRing(x, y, color) {
  addParticle({ type: "ring", color, x, y: y + 8, vx: 0, vy: 0, life: 0.7, size: 70 });
  addParticle({ type: "ring", color, x, y: y + 8, vx: 0, vy: 0, life: 0.5, size: 40 });
}

function fxShockwave(x, y, color, radius) {
  addParticle({ type: "ring", color, x, y, vx: 0, vy: 0, life: 0.55, size: radius * 1.2 });
  addParticle({ type: "ring", color: "#ffffff", x, y, vx: 0, vy: 0, life: 0.4, size: radius * 0.8 });
  fxBurst(x, y - 10, [color, "#ffffff"], 26, 160);
  fxShake(8);
  combatSound("blast");
}

function fxCone(tiles, color) {
  for (const tile of tiles || []) {
    const x = tile.tx * TILE + TILE / 2;
    const y = tile.ty * TILE + TILE / 2;
    fxBurst(x, y - 6, [color, "#ffd479", "#ffffff"], 6, 60);
  }
  combatSound("blast");
}

function fxColumn(x, y, color) {
  for (let i = 0; i < 16; i += 1) {
    addParticle({ type: "spark", color: i % 3 ? color : "#ffffff", x: x + (Math.random() - 0.5) * 18, y: y + 6 - Math.random() * 8, vx: (Math.random() - 0.5) * 10, vy: -90 - Math.random() * 90, gravity: 0, life: 0.6 + Math.random() * 0.4, size: 1.6 + Math.random() * 1.6 });
  }
}

async function castFlourish(ability) {
  const look = SPELL_LOOKS[ability.id] || { color: "#f4d78a", glow: "#ffffff" };
  combatSound("power");
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * TAU;
    addParticle({ type: "spark", color: i % 2 ? look.color : look.glow, x: player.x + Math.cos(angle) * 22, y: player.y - 16 + Math.sin(angle) * 10, vx: -Math.cos(angle) * 40, vy: -Math.sin(angle) * 20 - 30, gravity: 0, life: 0.45, size: 2 });
  }
  const fx = actorFx(player);
  await combatTween(0.22, (p) => {
    fx.lift = Math.sin(p * Math.PI) * 3;
  });
}

function launchProjectile(from, to, options = {}) {
  const c = combatState;
  if (!c || !from || !to) return Promise.resolve();
  const proj = {
    x0: from.ent.x, y0: from.ent.y - 22, x1: to.ent.x + (options.hit === false ? (Math.random() - 0.5) * 34 : 0), y1: to.ent.y - 20 + (options.hit === false ? (Math.random() - 0.5) * 24 : 0),
    p: 0, kind: options.kind || "arrow", style: options.style || null, color: options.color || "#e8dcc0", glow: options.glow || "#ffffff", tip: options.tip || null, curve: options.curve || 0,
  };
  c.projectiles.push(proj);
  const distance = Math.hypot(proj.x1 - proj.x0, proj.y1 - proj.y0);
  return combatTween(clamp(distance / 950, 0.12, 0.42), (p) => {
    proj.p = p;
    if (proj.kind === "bolt" && !prefersReducedMotion && Math.random() < 0.7) {
      const at = projectilePoint(proj, p);
      addParticle({ type: "spark", color: Math.random() < 0.5 ? proj.color : proj.glow, x: at.x, y: at.y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, gravity: 0, life: 0.3, size: 1.8 });
    }
  }).then(() => {
    const index = c.projectiles.indexOf(proj);
    if (index >= 0) c.projectiles.splice(index, 1);
  });
}

function projectilePoint(proj, p) {
  if (!turnNow()) return projectileArc(proj, p);
  // The arc rises up the screen, so it's worked out as seen and then put back in the world.
  const seen = (x, y) => {
    const at = { x, y, pin: pinFor(x, y) };
    return { x: atX(at, { x: 0 }), y: atY(at, { y: 0 }) };
  };
  proj.seen ||= [seen(proj.x0, proj.y0), seen(proj.x1, proj.y1), turnNow()];
  if (proj.seen[2] !== turnNow()) proj.seen = [seen(proj.x0, proj.y0), seen(proj.x1, proj.y1), turnNow()];
  const [a, b] = proj.seen;
  const at = projectileArc({ kind: proj.kind, curve: proj.curve, x0: a.x, y0: a.y, x1: b.x, y1: b.y }, p);
  return fromView(at.x, at.y);
}

function projectileArc(proj, p) {
  const mx = (proj.x0 + proj.x1) / 2;
  const my = (proj.y0 + proj.y1) / 2;
  const len = Math.hypot(proj.x1 - proj.x0, proj.y1 - proj.y0) || 1;
  const nx = -(proj.y1 - proj.y0) / len;
  const ny = (proj.x1 - proj.x0) / len;
  const arc = proj.kind === "arrow" || proj.kind === "stone" ? -Math.min(36, len * 0.12) : proj.curve;
  const cx = mx + nx * (proj.kind === "bolt" ? proj.curve : 0);
  const cy = my + ny * (proj.kind === "bolt" ? proj.curve : 0) + (proj.kind === "bolt" ? 0 : arc);
  const q = 1 - p;
  return { x: q * q * proj.x0 + 2 * q * p * cx + p * p * proj.x1, y: q * q * proj.y0 + 2 * q * p * cy + p * p * proj.y1 };
}

// ===================================================================== Damage

async function hurtFoe(target, amount, options = {}) {
  const c = combatState;
  if (!c || target.hp <= 0) return;
  // The training dummy shows every point but never drops.
  const shown = amount;
  if (target.dummy && typeof noteDummyHit === "function") amount = noteDummyHit(target, amount);
  target.hp = Math.max(0, target.hp - amount);
  const crit = !!options.crit;
  const colors = options.colors || (crit ? ["#ffe066", "#ffffff", "#ff9a3c"] : ["#ffd479", "#ffffff", "#ff9a5c"]);
  fxFloat(`-${shown}`, crit ? "#ffe066" : "#ffd479", target.x, target.y - 48, crit ? 30 : shown >= 8 ? 24 : 19);
  fxBurst(target.x, target.y - 20, colors, crit ? 30 : 16, crit ? 150 : 95);
  actorFlinch(target, player.x, player.y, crit ? 12 : 7);
  fxShake(crit ? 12 : amount >= 8 ? 8 : 5);
  combatSound(crit ? "crit" : "hit");
  if (crit) {
    c.slowmo = 0.55;
    fxFlash("#fff2b0", 0.3);
    fxFloat("CRITICAL!", "#ffe066", target.x, target.y - 74, 22);
  }
  updateCombatPanel();
  if (target.hp <= 0 && !options.quiet) await foeFalls(target);
}

async function foeFalls(foe) {
  const c = combatState;
  if (!c || foe.falling) return;
  foe.falling = true;
  c.slowmo = Math.max(c.slowmo, 0.5);
  combatSound("kill");
  fxBurst(foe.x, foe.y - 8, ["#8f877a", "#c9b98c", "#efe6cf"], 18, 80);
  const fx = actorFx(foe);
  const side = player.x < foe.x ? 1 : -1;
  await combatTween(0.6, (p) => {
    fx.tilt = side * (Math.PI / 2.2) * Math.min(1, p * p * 1.6);
  });
  layBody(foe, side);
  foe.falling = false;
  settleFallenFoes();
  updateCombatPanel();
}

async function settleDyingFoes() {
  const dying = (combatState?.foes || []).filter((foe) => foe.hp <= 0 && !foe.defeated);
  await Promise.all(dying.map((foe) => foeFalls(foe)));
}

function heroHurtFx(amount, crit, from) {
  const fx = actorFx(player);
  fx.flash = 1;
  fxFloat(`-${amount}`, "#ff7a62", player.x, player.y - 50, crit ? 28 : 21);
  fxBurst(player.x, player.y - 20, ["#ff8468", "#ffd2a8", "#ffffff"], crit ? 26 : 14, crit ? 140 : 90);
  if (from) actorFlinch(player, from.ent.x, from.ent.y, crit ? 12 : 7);
  fxShake(crit ? 14 : 9);
  fxFlash("#c7382e", crit ? 0.36 : 0.22);
  combatSound(crit ? "crit" : "hurt");
  if (crit) {
    combatState.slowmo = 0.5;
    fxFloat("CRITICAL!", "#ff5a46", player.x, player.y - 76, 22);
  }
  pulseElement(document.getElementById("combatHeroCard"), "is-hit");
}

// ===================================================================== Damage tray

const tray = {
  el: document.getElementById("damageTray"),
  title: document.getElementById("trayTitle"),
  dice: document.getElementById("trayDice"),
  flat: document.getElementById("trayFlat"),
  total: document.getElementById("trayTotal"),
  breakdown: document.getElementById("trayBreakdown"),
  button: document.getElementById("trayRollButton"),
  auto: document.getElementById("trayAutoRoll"),
  job: null,
};

function autoRollDamage() {
  try {
    return localStorage.getItem(AUTO_ROLL_KEY) === "1";
  } catch {
    return false;
  }
}

if (tray.auto) {
  tray.auto.checked = autoRollDamage();
  tray.auto.addEventListener("change", () => {
    try {
      localStorage.setItem(AUTO_ROLL_KEY, tray.auto.checked ? "1" : "0");
    } catch {
      // Not remembered, that's all.
    }
    if (tray.auto.checked && tray.job && !tray.job.rolled) rollTray();
  });
}
tray.button?.addEventListener("click", () => rollTray());

function trayFormula(spec) {
  const parts = spec.groups.map((group) => `${group.count}d${group.sides}`);
  const flat = spec.flat.reduce((sum, part) => sum + part.value, 0);
  return `${parts.join(" + ") || "0"}${flat ? ` ${flat < 0 ? "−" : "+"} ${Math.abs(flat)}` : ""}`;
}

// Shows the right dice for the roll and resolves with the total once they land.
// The hero's own rolls wait for a click (or Space) unless auto-roll is on.
function rollDamageTray(spec) {
  return new Promise((resolve) => {
    spec.groups = (spec.groups || []).filter((group) => group.count > 0);
    spec.flat = (spec.flat || []).filter((part) => part.value);
    const job = { spec, resolve, rolled: false, dice: [] };
    tray.job = job;
    tray.el.className = `hud damage-tray${spec.crit ? " is-crit" : ""}${spec.heal ? " is-heal" : ""}${spec.foe ? " is-foe" : ""}`;
    tray.title.textContent = spec.crit ? `${spec.title}: critical, dice doubled!` : spec.title;
    tray.dice.innerHTML = "";
    for (const group of spec.groups) {
      for (let i = 0; i < group.count; i += 1) {
        const die = document.createElement("div");
        die.className = `tray-die d${group.sides}`;
        die.style.setProperty("--die", group.color || "#8c2a24");
        die.style.setProperty("--i", String(job.dice.length));
        die.title = `${group.label}: d${group.sides}`;
        die.innerHTML = `${dieSvg(group.sides)}<b>?</b><small>d${group.sides}</small>`;
        const [nx, ny] = dieModelFor(group.sides).at;
        die.style.setProperty("--nx", `${nx}%`);
        die.style.setProperty("--ny", `${ny}%`);
        tray.dice.append(die);
        job.dice.push({ el: die, group, sides: group.sides, value: 0 });
      }
    }
    tray.flat.innerHTML = spec.flat.map((part) => `<span>${part.value < 0 ? "−" : "+"}${Math.abs(part.value)} <small>${escapeHtml(part.label)}</small></span>`).join("");
    const legend = spec.groups.length > 1 ? spec.groups.map((group) => `<i style="--die:${group.color}"></i>${group.count}d${group.sides} ${escapeHtml(group.label)}`).join(" · ") : "";
    tray.breakdown.innerHTML = legend;
    tray.total.textContent = "";
    tray.button.textContent = `Roll ${trayFormula(spec)}`;
    tray.button.classList.toggle("hidden", !!spec.foe);
    tray.el.style.bottom = `${(combatUi.panel.offsetHeight || 150) + 22}px`;
    tray.el.classList.remove("hidden");
    const automatic = spec.foe || autoRollDamage() || !job.dice.length;
    if (automatic) setTimeout(() => rollTray(job), (spec.foe ? 220 : 160) * combatPace());
    else tray.button.focus({ preventScroll: true });
  });
}

function rollTray(job = tray.job) {
  if (!job || job.rolled || tray.job !== job) return;
  job.rolled = true;
  tray.button.classList.add("hidden");
  tray.el.classList.add("is-rolling");
  const pace = combatPace();
  const scramble = setInterval(() => {
    for (const die of job.dice) if (!die.settled) die.el.querySelector("b").textContent = String(1 + Math.floor(Math.random() * die.sides));
  }, 55);
  job.dice.forEach((die, index) => {
    die.value = 1 + Math.floor(Math.random() * die.sides);
    die.el.classList.add("rolling");
    setTimeout(() => {
      die.settled = true;
      die.el.classList.remove("rolling");
      die.el.classList.add("settled");
      if (die.value === die.sides && die.sides > 1) die.el.classList.add("max");
      if (die.value === 1 && die.sides > 1) die.el.classList.add("min");
      die.el.querySelector("b").textContent = String(die.value);
      combatSound("tick");
    }, (380 + index * 110) * pace);
  });
  const settleAt = (380 + Math.max(0, job.dice.length - 1) * 110 + 120) * pace;
  setTimeout(() => {
    clearInterval(scramble);
    const diceTotal = job.dice.reduce((sum, die) => sum + die.value, 0);
    const flat = job.spec.flat.reduce((sum, part) => sum + part.value, 0);
    const total = Math.max(job.spec.min ?? 0, diceTotal + flat);
    tray.el.classList.remove("is-rolling");
    tray.el.classList.add("is-done");
    countUp(tray.total, total, 260 * pace);
    const extras = job.spec.groups.length > 1
      ? ` (${job.spec.groups.slice(1).map((group) => {
        const sum = job.dice.filter((die) => die.group === group).reduce((acc, die) => acc + die.value, 0);
        return `${group.label} +${sum}`;
      }).join(", ")})`
      : "";
    const rolled = job.dice.map((die) => die.value).join(" + ");
    tray.breakdown.textContent = `${rolled || "0"}${flat ? ` ${flat < 0 ? "−" : "+"} ${Math.abs(flat)}` : ""} = ${total}${job.spec.heal ? " HP" : ""}`;
    setTimeout(() => {
      if (tray.job === job) {
        tray.job = null;
        tray.el.classList.add("hidden");
      }
      job.resolve({ total, extras, values: job.dice.map((die) => die.value) });
    }, (job.spec.foe ? 650 : 900) * pace);
  }, settleAt);
}

function countUp(element, value, duration) {
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / Math.max(1, duration));
    element.textContent = String(Math.round(value * p));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function clearTray() {
  if (tray.job && !tray.job.rolled) {
    const job = tray.job;
    tray.job = null;
    job.resolve({ total: 0, extras: "", values: [] });
  }
  tray.job = null;
  tray.el?.classList.add("hidden");
}

// ===================================================================== Starting a fight

function foeSpeed(foe) {
  return FOE_SPEEDS[baseFoeKind(foe.kind)] || 30;
}

function foeInitiativeBonus(foe) {
  const base = baseFoeKind(foe.kind);
  if (base === "Bog Corpse") return -2;
  if (base === "Cutpurse" || base === "River Knife") return 3;
  if (FOE_LOOKS[base]?.kind === "beast" || /Goblin|Kobold|Skeleton|Archer|Slinger/.test(base)) return 2;
  return 1;
}

function nearestFreeTile(fighter, taken) {
  const start = fighterTile(fighter);
  for (let ring = 0; ring < 8; ring += 1) {
    for (let dy = -ring; dy <= ring; dy += 1) for (let dx = -ring; dx <= ring; dx += 1) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
      const tx = start.tx + dx;
      const ty = start.ty + dy;
      if (combatTerrain(tx, ty).blocked || taken.has(`${tx},${ty}`)) continue;
      return { tx, ty };
    }
  }
  return start;
}

// Every fight starts here. Anything can be passed in: it's given a full stat block
// first, and if a fight still can't be set up you're put back in the world.
function startCombat(target, options = {}) {
  if (combatState || !target || target.defeated || target.inCombat || player.hp <= 0) return;
  try {
    beginCombat(target, options);
  } catch (error) {
    console.error("Could not start the fight", error);
    target.inCombat = false;
    if (combatState) abandonCombat(combatState, "The moment passes, and no fight starts.");
  }
}

// Ends a fight that has gone wrong, whatever state it was in. Nothing is won or lost.
function abandonCombat(fight, message) {
  if (!fight) return;
  fight.resolved = true;
  const tidy = (run) => {
    try {
      run();
    } catch (error) {
      console.error("While calling off the fight", error);
    }
  };
  tidy(() => fight.endTurn?.());
  tidy(() => closeReaction(null));
  tidy(() => hideTitleCard());
  tidy(() => finishCombat(fight));
  if (combatState === fight) combatState = null;
  for (const foe of fight.foes || []) foe.inCombat = false;
  if (!(player.hp >= 1)) player.hp = 1;
  tidy(() => clearTray());
  tidy(() => hideCombatUi());
  tidy(() => updateHud());
  if (message) tidy(() => logEvent("Combat", message));
}

function beginCombat(target, options) {
  closeReaction(null);
  const threat = combatReady(target);
  if (options.opening?.target === target) options = { ...options, opening: { ...options.opening, target: threat } };
  toggleInventoryPanel(false);
  closeNpc();
  closeSkillSite();
  hidePrompt();
  const foes = gatherCombatGroup(threat).map(combatReady);
  player.moving = false;
  player.x = snapToTileCenter(player.x);
  player.y = snapToTileCenter(player.y);
  const leadName = foes.length > 1 ? `${threat.kind} and ${foes.length - 1} more` : threat.kind;
  const tier = gameMode === "dungeon" ? dungeonState?.tier || 0 : gameMode === "world" ? dangerTierAt(threat.x ?? player.x, threat.y ?? player.y) : 0;
  const place = gameMode === "dungeon" ? dungeonState?.name || "the dungeon" : room ? room.label : gameMode === "tavern" ? "the common room" : getAreaProfile(worldToChunk(threat.x), worldToChunk(threat.y)).name;
  for (const foe of foes) {
    foe.inCombat = true;
    foe.wander = false;
    foe.moving = false;
    foe.anim = null;
    foe.rattled = false;
    foe.cfx = null;
    foe.x = snapToTileCenter(foe.x);
    foe.y = snapToTileCenter(foe.y);
  }
  const heroF = { ent: player, hero: true, name: player.name, speed: player.speed, initBonus: abilityMod("dex"), reaction: true };
  const fighters = [heroF, ...foes.map((foe) => ({ ent: foe, hero: false, name: foe.kind, speed: foeSpeed(foe), initBonus: foeInitiativeBonus(foe), reaction: true, surprised: !!options.surprise }))];
  if (typeof companionFighters === "function" && (gameMode !== "tavern" || room)) fighters.push(...companionFighters());
  combatState = {
    title: `${leadName} · ${place}`,
    hunt: foes.every((foe) => foe.animalRef),
    tier,
    foes,
    enemy: threat,
    spoils: { gold: 0, items: [] },
    log: [],
    status: "",
    resolved: false,
    turn: "intro",
    round: 0,
    fighters,
    heroF,
    order: [],
    turnIndex: -1,
    active: null,
    terrain: new Map(),
    // The ground the fight is spread over right now. It moves as the fighters do.
    get bounds() {
      return fightBounds(this);
    },
    ignoreActor: threat.npcRef || null,
    eco: freshEconomy(),
    mode: null,
    hover: null,
    busy: true,
    edge: options.surprise ? "unseen attacker" : null,
    edgeTarget: null,
    raging: false,
    reckless: false,
    recklessActive: false,
    dodging: false,
    heroHidden: false,
    mark: null,
    smiteReady: false,
    sneakUsed: false,
    projectiles: [],
    focus: { x: player.x, y: player.y },
    prevZoom: targetZoom,
    gridReveal: 0,
    slowmo: 0,
    fast: false,
    options,
    xpStart: player.xp,
  };
  const taken = new Set();
  for (const fighter of fighters) {
    const spot = nearestFreeTile(fighter, taken);
    taken.add(`${spot.tx},${spot.ty}`);
    fighter.ent.x = spot.tx * TILE + TILE / 2;
    fighter.ent.y = spot.ty * TILE + TILE / 2;
    if (fighter.ent.npcRef) {
      fighter.ent.npcRef.x = fighter.ent.x;
      fighter.ent.npcRef.y = fighter.ent.y;
    }
  }
  player.fromX = player.targetX = player.x;
  player.fromY = player.targetY = player.y;
  document.body.classList.add("in-combat", "combat-intro");
  buildCombatHud();
  runCombat(combatState);
}

function freshEconomy() {
  const mods = statusMods(player);
  return {
    action: 1, bonus: 1, move: effectiveSpeed(player, player.speed), attacksLeft: 0, attackedThisTurn: false, disengaged: false, surged: false,
    hasteAction: mods.hasteAction ? 1 : 0, oneAction: !!mods.oneAction, bonusSpell: false, actionSpell: false, leveledSpell: false,
  };
}

// Feet the hero can still walk: none while prone (stand up first) or held fast.
function heroMoveBudget() {
  const c = combatState;
  if (!c) return 0;
  if (hasCondition(player, "prone") || statusMods(player).speedZero) return 0;
  return c.eco.move;
}

async function runCombat(fight) {
  try {
    await combatIntro(fight);
    let skipped = 0;
    while (fightLive(fight)) {
      fight.turnIndex = (fight.turnIndex + 1) % fight.order.length;
      if (fight.turnIndex === 0) fight.round += 1;
      const fighter = fight.order[fight.turnIndex];
      if (!fighterAlive(fighter)) {
        if (fighter.hero && fight.dying && !(fight.dying.stable && !standingFriends(fight).length)) {
          skipped = 0;
          if (!fight.dying.stable) await deathSaveTurn(fight);
          else await combatWait(0.1);
          if (!fightLive(fight)) break;
          continue;
        }
        // A whole round with nobody standing would never yield: settle it instead.
        skipped += 1;
        if (skipped <= fight.order.length) continue;
        if (player.hp <= 0) await heroDefeated(fight, "robbed");
        else await resolveCombatWin();
        break;
      }
      skipped = 0;
      fight.active = fighter;
      updateCombatPanel();
      await takeTurnSafely(fight, fighter);
      if (!fightLive(fight)) break;
      if (player.hp <= 0 && !fight.dying) await heroFalls();
      if (!fightLive(fight)) break;
      if (fight.dying?.stable && !standingFriends(fight).length && aliveFoes().length) await heroDefeated(fight, "robbed");
      else if (!aliveFoes().length) await resolveCombatWin();
    }
  } catch (error) {
    console.error("Combat error", error);
    if (combatState === fight) abandonCombat(fight, "Something went wrong, so the fight was called off.");
  }
}

async function combatIntro(fight) {
  combatSound("start");
  fxFlash("#ffffff", 0.6);
  fxShake(11);
  fight.slowmo = 0.45;
  openFightCamera(fight);
  for (const foe of fight.foes) {
    fxFloat("!", "#ff5a46", foe.x, foe.y - 58, 34);
    fxBurst(foe.x, foe.y - 30, ["#ff5a46", "#ffb39c"], 10, 80);
    combatSound("alert");
    await combatWait(0.11);
  }
  showTitleCard("Roll for Initiative!", introSubtitle(fight), "start");
  await combatWait(0.95);
  if (!fightLive(fight)) return;
  rollInitiative(fight);
  renderInitiative(true);
  combatSound("drum");
  await combatWait(1.15);
  hideTitleCard();
  await combatTween(0.75, (p) => {
    fight.gridReveal = p;
  });
  document.body.classList.remove("combat-intro");
  const surprised = fight.options.surprise;
  appendCombatLog(surprised ? "You catch them by surprise: they lose their first turn, and your first attack has advantage." : `${fight.title}. Initiative is rolled.`);
}

function introSubtitle(fight) {
  const counts = new Map();
  for (const foe of fight.foes) counts.set(foe.kind, (counts.get(foe.kind) || 0) + 1);
  const names = [...counts].map(([kind, count]) => (count > 1 ? `${count} × ${kind}` : kind));
  if (fight.hunt) return fight.options.surprise ? `${names.join(", ")} hasn't noticed you` : `${names.join(", ")} is ready to bolt`;
  return fight.options.surprise ? `You have the drop on ${names.join(", ")}` : `${names.join(", ")} ${fight.foes.length > 1 ? "close in" : "attacks"}`;
}

function rollInitiative(fight) {
  const heroRoll = rollD20("dex", null, "Initiative", { dis: fight.options.alerted ? "caught off guard" : NEEDS_ON && player.gear?.needs?.rest < 20 ? "tired" : undefined });
  for (const fighter of fight.fighters) {
    if (fighter.hero) fighter.init = heroRoll.total;
    else fighter.init = 1 + Math.floor(Math.random() * 20) + fighter.initBonus;
  }
  fight.order = fight.fighters.slice().sort((a, b) => b.init - a.init || b.initBonus - a.initBonus || Number(b.hero) - Number(a.hero));
  const place = fight.order.indexOf(fight.heroF) + 1;
  appendCombatLog(`Initiative: you rolled ${heroRoll.total}${place === 1 ? " and act first" : `, ${ordinal(place)} in the order`}.`);
}

function ordinal(n) {
  return `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"}`;
}

// ===================================================================== Turns

async function heroTurn(fight) {
  fight.turn = "player";
  fight.eco = freshEconomy();
  fight.heroF.reaction = true;
  fight.dodging = false;
  fight.reckless = false;
  fight.recklessActive = false;
  fight.sneakUsed = false;
  fight.mode = null;
  fight.busy = true;
  updateCombatPanel();
  await turnBanner("Your Turn", `Round ${fight.round}`, "hero");
  if (!fightLive(fight)) return;
  if (!(await creatureTurnStart(fight.heroF)) || !fightLive(fight)) return;
  fight.eco = freshEconomy();
  if (!canAct(player)) {
    const names = statusesOf(player).filter((status) => status.mods?.noActions || CONDITION_IMPLIES[status.id]).map((status) => status.name.toLowerCase());
    appendCombatLog(`You can't act this turn (${names.join(", ") || "incapacitated"}).`);
    fight.status = "You can do nothing but endure.";
    updateCombatPanel();
    await combatWait(1.1);
    await creatureTurnEnd(fight.heroF);
    return;
  }
  fight.busy = false;
  if (fight.options?.opening && !fight.openingDone) runOpeningShot(fight);
  fight.status = heroIsEngaged() ? "An enemy is within reach. Moving away provokes an opportunity attack." : "Move, act, or click a foe to attack.";
  updateCombatPanel();
  await new Promise((resolve) => {
    fight.endTurn = resolve;
  });
  fight.endTurn = null;
  if (fightLive(fight)) await creatureTurnEnd(fight.heroF);
}

function endHeroTurn() {
  const c = combatState;
  if (!playersTurn() || c.busy) return;
  c.turn = "enemy";
  c.mode = null;
  hideCombatTip();
  updateCombatPanel();
  const done = c.endTurn;
  c.endTurn = null;
  done?.();
}

async function turnBanner(title, subtitle, side) {
  const banner = document.getElementById("turnBanner");
  banner.querySelector("strong").textContent = title;
  banner.querySelector("span").textContent = subtitle;
  banner.className = `turn-banner ${side}`;
  void banner.offsetWidth;
  banner.classList.add("show");
  combatSound(side === "hero" ? "turn" : "drum");
  await combatWait(side === "hero" ? 0.9 : 1);
}

// ===================================================================== Hero actions

function spendAttack() {
  const eco = combatState.eco;
  if (eco.attacksLeft > 0) eco.attacksLeft -= 1;
  else if (eco.action > 0) {
    eco.action -= 1;
    eco.attacksLeft = eco.oneAction ? 0 : extraAttackCount() + (hasInvocation("thirsting_blade") && player.level >= 5 && !EXTRA_ATTACK_CLASSES.has(player.classId) ? 1 : 0);
    if (eco.oneAction) eco.bonus = 0;
  } else if (eco.hasteAction > 0) {
    eco.hasteAction -= 1;
  }
  eco.attackedThisTurn = true;
  updateCombatPanel();
}

function canAttack() {
  const eco = combatState.eco;
  return eco.attacksLeft > 0 || eco.action > 0 || eco.hasteAction > 0;
}

// Attacking or casting gives your position away (the attack itself still has advantage).
function breakHiding() {
  const c = combatState;
  if (!c.heroHidden) return;
  c.heroHidden = false;
  actorFx(player).alpha = 1;
}

// Wraps every hero action: locks input, then tidies up and checks for victory.
async function heroAct(run) {
  const fight = combatState;
  if (!playersTurn() || fight.busy) return;
  fight.busy = true;
  fight.mode = null;
  hideCombatTip();
  updateCombatPanel();
  try {
    await run(fight);
  } catch (error) {
    // The action is lost, but not the fight.
    console.error("Combat action error", error);
    clearTray();
    if (fightLive(fight)) fight.status = "That didn't work. Try something else.";
  } finally {
    if (fightLive(fight)) {
      await settleDyingFoes();
      if (!aliveFoes().length) await resolveCombatWin();
      else {
        fight.busy = false;
        if (fight.enemy?.hp <= 0) fight.enemy = chooseNextTarget();
        updateCombatPanel();
        updateHud();
      }
    }
  }
}

function costLabel(cost) {
  return cost === "bonus" ? "Bonus action" : cost === "free" ? "Free" : cost === "attack" ? "Attack" : "Action";
}

function canPay(cost) {
  const eco = combatState.eco;
  if (cost === "action") return eco.action > 0 || eco.hasteAction > 0;
  if (cost === "bonus") return eco.bonus > 0;
  return true;
}

function pay(cost) {
  const eco = combatState.eco;
  if (cost === "action") {
    if (eco.action > 0) eco.action -= 1;
    else eco.hasteAction = Math.max(0, eco.hasteAction - 1);
    if (eco.oneAction) eco.bonus = 0;
  } else if (cost === "bonus") {
    eco.bonus -= 1;
    if (eco.oneAction) eco.action = 0;
  }
}

// Rogues from 2nd level Dash, Disengage and Hide as a bonus action.
function cunningCost() {
  const eco = combatState.eco;
  if (player.classId === "rogue" && player.level >= 2 && eco.bonus > 0) return "bonus";
  return "action";
}

function heroMeleeTargets() {
  return aliveFoeFighters().filter(heroInReach).map((fighter) => fighter.ent);
}

function heroRangedTargets(maxFeet) {
  return aliveFoeFighters().filter((fighter) => fighterGap(fighter, combatState.heroF) * GRID_FEET <= maxFeet && fightersSee(combatState.heroF, fighter)).map((fighter) => fighter.ent);
}

async function heroMoveTo(tx, ty, then) {
  const c = combatState;
  const field = pathField(c.heroF, heroMoveBudget());
  if (!canStopAt(field, tx, ty)) return false;
  const steps = pathTo(field, tx, ty);
  if (!then) c.status = "Move, act, or click a foe to attack.";
  await heroAct(async (fight) => {
    let spent = 0;
    const finished = await walkPath(fight.heroF, steps, (step) => {
      fight.eco.move -= step.cost - spent;
      spent = step.cost;
      updateCombatPanel();
    });
    if (finished && then && fightLive(fight)) await then(fight);
  });
  return true;
}

async function walkPath(mover, steps, onStep) {
  const fight = combatState;
  for (const step of steps) {
    if (!fightLive(fight) || !fighterAlive(mover)) return false;
    const from = fighterTile(mover);
    for (const threat of opportunityThreats(mover, from, step)) {
      if (!fightLive(fight) || !fighterAlive(mover) || !fighterAlive(threat)) break;
      threat.reaction = false;
      await opportunityAttack(threat, mover);
    }
    if (!fightLive(fight) || !fighterAlive(mover)) return false;
    if (mover.haltedAt !== undefined && mover.haltedAt === fight.turnSerial) return false;
    await walkStep(mover, step);
    onStep?.(step);
    await zonesOnEnter(mover);
    if (!fightLive(fight) || !fighterAlive(mover)) return false;
  }
  return true;
}

async function walkStep(mover, step) {
  const ent = mover.ent;
  const fromX = ent.x;
  const fromY = ent.y;
  const toX = step.tx * TILE + TILE / 2;
  const toY = step.ty * TILE + TILE / 2;
  faceToward(ent, toX, toY);
  ent.moving = true;
  if (mover.hero) {
    player.fromX = fromX;
    player.fromY = fromY;
    player.targetX = toX;
    player.targetY = toY;
  }
  await combatTween(combatTerrain(step.tx, step.ty).difficult ? 0.26 : 0.17, (p) => {
    const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    ent.x = fromX + (toX - fromX) * eased;
    ent.y = fromY + (toY - fromY) * eased;
    ent.moveProgress = p;
  });
  ent.x = toX;
  ent.y = toY;
  ent.moving = false;
  ent.moveProgress = 0;
  if (mover.hero) {
    player.fromX = player.targetX = toX;
    player.fromY = player.targetY = toY;
    fxStep();
  }
  if (ent.npcRef) {
    ent.npcRef.x = toX;
    ent.npcRef.y = toY;
  }
  if (mover.hero) focusOn(mover);
}

async function opportunityAttack(attacker, mover) {
  fxFloat("Opportunity Attack!", attacker.hero ? "#f4d78a" : "#ff7a62", attacker.ent.x, attacker.ent.y - 62, 15);
  combatSound("alert");
  await combatWait(0.3);
  if (attacker.hero) {
    const weapon = getEquippedItem("weapon");
    appendCombatLog(`${mover.ent.kind} leaves your reach: you take an opportunity attack${weapon ? "" : " with your fists"}.`);
    await heroWeaponAttack(mover.ent, "melee", { reaction: true });
    await settleDyingFoes();
  } else if (attacker.ally) {
    // A friend's swing at a foe slipping past: at the one leaving, never at you.
    appendCombatLog(`${attacker.ent.kind} strikes at ${mover.ent.kind} as it slips away.`);
    if (attacker.ent.companion) await companionStrike(attacker, mover, "melee", false);
    else await allyAttack(attacker, mover);
    await settleDyingFoes();
  } else {
    await foeAttack(attacker, { opportunity: true });
  }
  updateCombatPanel();
}

// The weapon you've chosen to fight with, melee or ranged. It only changes when you change it.
function heroStance() {
  const chosen = player.gear?.stance;
  if (chosen === "ranged" && getEquippedItem("ranged")) return "ranged";
  if (chosen === "melee" && (getEquippedItem("weapon") || !getEquippedItem("ranged"))) return "melee";
  return getEquippedItem("weapon") || !getEquippedItem("ranged") ? "melee" : "ranged";
}

function setHeroStance(stance) {
  if (player.gear) player.gear.stance = stance;
}

// Further than you could cover with this turn's movement and a Dash.
function veryFar(squares) {
  return squares * GRID_FEET > (player.speed || 30) * 2 + 5;
}

// Clicking a foe uses the weapon you've chosen. The other one only comes out when there's no
// question: a blade for something right beside you, a bow for something a long way off.
function heroSmartAttack(foe) {
  const c = combatState;
  const target = foeFighter(foe);
  if (!target || !fighterAlive(target)) return;
  c.enemy = foe;
  if (!canAttack()) {
    c.status = "You have no attacks left this turn. Move, or end your turn.";
    updateCombatPanel();
    return;
  }
  const gap = fighterGap(c.heroF, target);
  if (heroInReach(target)) {
    heroAct(() => heroWeaponAttack(foe, "melee"));
    return;
  }
  const range = weaponRange(heroRangedWeapon());
  const canShoot = !!getEquippedItem("ranged") && !rangedBlocked() && !!range && gap * GRID_FEET <= range[1] && fightersSee(c.heroF, target);
  if (canShoot && (heroStance() === "ranged" || veryFar(gap))) {
    heroAct(() => heroWeaponAttack(foe, "ranged"));
    return;
  }
  if (heroStance() === "ranged") {
    const why = rangedBlocked() || (!fightersSee(c.heroF, target) ? "You have no clear shot from here. Move somewhere you can see them." : `${foe.kind} is out of range.`);
    c.status = `${why} Choose your melee weapon below to close in instead.`;
    updateCombatPanel();
    return;
  }
  const spot = approachSquare(c.heroF, target, heroMoveBudget());
  if (spot) {
    heroMoveTo(spot.tx, spot.ty, () => heroWeaponAttack(foe, "melee"));
    return;
  }
  // Too far this turn: cover what ground you can.
  const nearer = longWalk(target);
  if (nearer?.now) {
    heroMoveTo(nearer.now.tx, nearer.now.ty);
    return;
  }
  c.status = `${foe.kind} is out of reach: ${gap * GRID_FEET} ft away, and you have ${c.eco.move} ft of movement left.`;
  updateCombatPanel();
}

// The cheapest free square beside `target` that `mover` can reach.
function approachSquare(mover, target, budget) {
  const field = pathField(mover, budget);
  const t = fighterTile(target);
  let best = null;
  const reach = mover.hero ? heroReach() : 1;
  const around = reach > 1 ? reachSquares(reach) : COMBAT_DIRS;
  for (const [dx, dy] of around) {
    const tx = t.tx + dx;
    const ty = t.ty + dy;
    if (!canStopAt(field, tx, ty)) continue;
    const cost = field.dist.get(`${tx},${ty}`);
    if (!best || cost < best.cost) best = { tx, ty, cost };
  }
  return best;
}

function heroActionList() {
  const c = combatState;
  const eco = c.eco;
  const list = [];
  const melee = getEquippedItem("weapon");
  const ranged = heroRangedWeapon();
  const attackCost = eco.attacksLeft > 0 ? "attack" : "action";
  const attackNote = eco.attacksLeft > 0 ? `Extra Attack: ${eco.attacksLeft} left` : "";
  list.push({
    id: "melee", icon: "⚔", ready: heroStance() === "melee", label: melee?.name || "Unarmed Strike", cost: attackCost,
    detail: `Melee, ${heroReach() * GRID_FEET} ft · ${diceText(...weaponDice(melee).slice(0, 2))}${modText(weaponDice(melee)[2] + abilityMod(weaponAttackAbility(melee, "melee")))}${attackNote ? ` · ${attackNote}` : ""}`,
    blocked: !canAttack() ? "No attacks left this turn." : "",
    run: () => setCombatMode({ kind: "melee" }),
  });
  {
    const range = weaponRange(ranged) || [80, 320];
    list.push({
      id: "ranged", icon: "➶", ready: heroStance() === "ranged", label: ranged === melee ? `Throw ${ranged.name}` : ranged.name, cost: attackCost,
      detail: `Ranged ${range[0]}/${range[1]} ft · ${diceText(ranged.damage[0], ranged.damage[1])}${modText((ranged.damage[2] || 0) + abilityMod(weaponAttackAbility(ranged, "ranged")))} · Disadvantage beyond ${range[0]} ft, or with an enemy within 5 ft`,
      blocked: !canAttack() ? "No attacks left this turn." : rangedBlocked(), count: ammoLeftFor(ranged),
      run: () => setCombatMode({ kind: "ranged" }),
    });
  }
  list.push(...spellcastingActions());
  for (const ability of availableCombatAbilities()) {
    const tactic = ABILITY_TACTICS[ability.id] || { cost: "action", target: "self" };
    let blocked = abilityBlockedReason(ability) || (!canPay(tactic.cost) ? `No ${costLabel(tactic.cost).toLowerCase()} left.` : "");
    if (!blocked && (ability.id === "flurry" || ability.id === "martial_arts") && !eco.attackedThisTurn) blocked = "Take the Attack action first.";
    if (!blocked && ability.id === "action_surge" && eco.surged) blocked = "Once per turn.";
    if (!blocked && ability.id === "reckless" && eco.attackedThisTurn) blocked = "Declare it before your first attack.";
    const remaining = abilityRemaining(ability);
    list.push({
      id: ability.id, icon: tactic.icon || "✦", label: ability.name, cost: tactic.cost,
      detail: `${ability.text}${tactic.range ? ` Range ${tactic.range} ft.` : ""}`,
      count: remaining, blocked, kind: "class",
      run: () => beginAbility(ability, tactic),
    });
  }
  const cunning = cunningCost();
  list.push({ id: "dash", icon: "»", label: "Dash", cost: cunning, detail: `Gain ${player.speed} ft of extra movement this turn.`, blocked: !canPay(cunning) ? "Nothing left to spend." : "", run: () => heroDash(cunning) });
  list.push({ id: "disengage", icon: "↶", label: "Disengage", cost: cunning, detail: "Your movement doesn't provoke opportunity attacks this turn.", blocked: eco.disengaged ? "Already disengaged." : !canPay(cunning) ? "Nothing left to spend." : "", run: () => heroDisengage(cunning) });
  list.push({ id: "dodge", icon: "◈", label: "Dodge", cost: "action", detail: "Until your next turn, attacks against you have disadvantage.", blocked: c.dodging ? "Already dodging." : !canPay("action") ? "No action left." : "", run: heroDodge });
  list.push({ id: "hide", icon: "◐", label: "Hide", cost: cunning, detail: "Stealth check. If they lose you, your next attack has advantage and theirs have disadvantage.", blocked: c.heroHidden ? "Already hidden." : heroIsEngaged() ? "Not with an enemy right beside you." : !canPay(cunning) ? "Nothing left to spend." : "", run: () => heroHide(cunning) });
  const potions = player.inventory.filter((item) => item.potion);
  list.push({ id: "potion", icon: "⚗", label: "Potion", cost: "action", count: potions.length, detail: "Drink a healing potion.", blocked: !potions.length ? "No potions left." : player.hp >= player.maxHp ? "You're unhurt." : !canPay("action") ? "No action left." : "", run: heroPotion });
  list.push(...gearActions());
  list.push(escapeAction());
  return list;
}

function setCombatMode(mode) {
  const c = combatState;
  if (!playersTurn() || c.busy) return;
  c.mode = c.mode && mode && c.mode.kind === mode.kind && c.mode.id === mode.id ? null : mode;
  if (mode?.kind === "melee" || (mode?.kind === "ranged" && getEquippedItem("ranged"))) setHeroStance(mode.kind);
  if (c.mode?.kind === "melee") {
    const targets = heroMeleeTargets();
    if (targets.length === 1 && canAttack()) {
      c.mode = null;
      heroAct(() => heroWeaponAttack(targets[0], "melee"));
      return;
    }
    c.status = targets.length ? "Choose who to strike." : "Click a foe to close in and strike, if you can reach it.";
  } else if (c.mode?.kind === "ranged") {
    const range = weaponRange(heroRangedWeapon());
    c.status = `Choose a target. Up to ${range[0]} ft is a normal shot; ${range[0]}–${range[1]} ft has disadvantage.${heroIsEngaged() ? " So does shooting with an enemy beside you: step away first." : ""}`;
  } else if (c.mode?.kind === "flask") {
    c.status = `${c.mode.item.name}: choose a foe within ${c.mode.item.zap.range} ft.`;
  } else if (c.mode?.kind === "spell" || c.mode?.kind === "sustain") {
    c.status = spellModeStatus(c.mode);
  } else if (c.mode?.kind === "ability") {
    c.status = c.mode.tactic.target === "foe" ? `${c.mode.ability.name}: choose a target within ${c.mode.tactic.range} ft.` : `${c.mode.ability.name}: point where it goes, then click.`;
  } else {
    c.status = "Move, act, or click a foe to attack.";
  }
  updateCombatPanel();
}

function beginAbility(ability, tactic) {
  const c = combatState;
  if (tactic.target === "foe" || tactic.target === "cone" || tactic.target === "breath") {
    setCombatMode({ kind: "ability", id: ability.id, ability, tactic });
    return;
  }
  if (tactic.target === "burst") {
    const victims = foesOnTiles(burstTiles(tactic.radius));
    if (!victims.length) {
      c.status = `${ability.name} would catch no one: every foe must be within ${tactic.radius} ft.`;
      updateCombatPanel();
      return;
    }
    commitAbility(ability, tactic, { foes: victims });
    return;
  }
  commitAbility(ability, tactic, null);
}

function commitAbility(ability, tactic, choice) {
  heroAct(async () => {
    const markTransfer = (ability.id === "hex" || ability.id === "hunters_mark") && combatState.mark && combatState.mark.target.hp <= 0;
    if (!markTransfer) spendAbilityResource(ability);
    pay(tactic.cost);
    if (tactic.target !== "self") breakHiding();
    await runCombatAbility(ability, choice);
  });
}

function heroDash(cost) {
  heroAct(async (fight) => {
    pay(cost);
    fight.eco.move += player.speed;
    fxBurst(player.x, player.y + 10, ["#c9b98c", "#efe6cf"], 10, 60);
    appendCombatLog(`You Dash${cost === "bonus" ? " (Cunning Action)" : ""}: +${player.speed} ft of movement.`);
    fight.status = `${fight.eco.move} ft of movement left.`;
  });
}

function heroDisengage(cost) {
  heroAct(async (fight) => {
    pay(cost);
    fight.eco.disengaged = true;
    fxRing(player.x, player.y, "#b7d9f2");
    appendCombatLog(`You Disengage${cost === "bonus" ? " (Cunning Action)" : ""}: moving won't provoke opportunity attacks.`);
    fight.status = "Your movement doesn't provoke opportunity attacks this turn.";
  });
}

function heroDodge() {
  heroAct(async (fight) => {
    pay("action");
    fight.dodging = true;
    fxRing(player.x, player.y, "#b7d9f2");
    fxFloat("Dodge", "#b7d9f2", player.x, player.y - 52, 17);
    combatSound("power");
    appendCombatLog("You take the Dodge action.");
    fight.status = "Attacks against you have disadvantage until your next turn.";
  });
}

function heroHide(cost) {
  heroAct(async (fight) => {
    pay(cost);
    const watcher = Math.max(...aliveFoes().map((foe) => foe.attackBonus));
    const result = rollD20("dex", 10 + watcher, "Hide", { skill: "stealth", tags: ["hide"] });
    await combatWait(0.5);
    if (result.success) {
      fight.heroHidden = true;
      fight.edge = "unseen attacker";
      fight.edgeTarget = null;
      actorFx(player).alpha = 0.55;
      appendCombatLog("You slip out of sight.");
      fight.status = "Hidden: your next attack has advantage, theirs have disadvantage.";
    } else {
      appendCombatLog("You fail to find cover.");
      fight.status = "They never take their eyes off you.";
    }
  });
}

function heroPotion() {
  heroAct(async (fight) => {
    const potions = player.inventory.filter((item) => item.potion).sort((a, b) => (a.value || 0) - (b.value || 0));
    const missing = player.maxHp - player.hp;
    const potion = potions.find((item) => (item.heal[0] * (item.heal[1] + 1)) / 2 + item.heal[2] >= missing) || potions[potions.length - 1];
    if (!potion) return;
    pay("action");
    removeInventoryItem(potion.uid);
    player.potions = countInventoryItems("healing_potion");
    await heroHeal(potion.name, [{ count: potion.heal[0], sides: potion.heal[1], label: potion.name, color: "#8a2a4a" }], potion.heal[2] ? [{ value: potion.heal[2], label: "Potion" }] : []);
    fight.status = "You drink quickly and reset your footing.";
  });
}

function heroFlask(foe) {
  heroAct(async (fight) => {
    const flask = player.inventory.find((item) => item.flask);
    if (!flask) return;
    pay("action");
    removeInventoryItem(flask.uid);
    const target = foeFighter(foe);
    await lungeAt(fight.heroF, target, 5);
    await launchProjectile(fight.heroF, target, { kind: "bolt", color: "#ff7a2f", glow: "#ffd08a", hit: true });
    const center = fighterTile(target);
    const victims = aliveFoeFighters().filter((fighter) => tileGap(fighterTile(fighter), center) <= 1).map((fighter) => fighter.ent);
    fxShockwave(foe.x, foe.y, "#ff7a2f", TILE * 1.4);
    const roll = await rollDamageTray({ title: "Fire Flask (fire)", groups: [{ count: 1, sides: 6, label: "Fire", color: "#a8401c" }], flat: [], min: 1 });
    if (combatState !== fight) return;
    for (const victim of victims) hurtFoe(victim, roll.total, { colors: ["#ffb05c", "#ffd479", "#e8602c"], quiet: true });
    await combatWait(0.4);
    appendCombatLog(`The flask bursts: ${victims.map((victim) => victim.kind).join(", ")} burn for ${roll.total}.`);
    fight.status = "Flame washes over them.";
  });
}

function heroEscape() {
  const c = combatState;
  if (!c || c.resolved || c.turn !== "player") return;
  c.resolved = true;
  c.busy = true;
  for (const foe of aliveFoes()) {
    foe.inCombat = false;
    foe.wander = gameMode === "world" && !foe.camp;
  }
  const dropped = c.spoils.items.length || c.spoils.gold;
  logEvent("Combat", dropped ? "You escape, leaving what the fallen carried." : "You break away from the fight.");
  showTitleCard("Escaped", dropped ? "You leave what the fallen were carrying" : "You break contact and fade back", "escape");
  combatSound("turn");
  c.endTurn?.();
  setTimeout(() => {
    hideTitleCard();
    finishCombat(c);
  }, 1300 * combatPace());
}

// ===================================================================== Foe turns

async function foeTurn(fight, f) {
  fight.turn = "enemy";
  fight.actor = f.ent;
  f.reaction = true;
  f.disengaged = false;
  focusOn(f);
  updateCombatPanel();
  if (f.ent.dummy) {
    // A training dummy just stands there, though what's on it still runs its course.
    f.surprised = false;
    if (await creatureTurnStart(f)) await creatureTurnEnd(f);
    await combatWait(0.2);
    fight.actor = null;
    return;
  }
  if (f.surprised) {
    f.surprised = false;
    fxFloat("Surprised!", "#f4d78a", f.ent.x, f.ent.y - 56, 15);
    appendCombatLog(`${f.ent.kind} is still reeling from surprise.`);
    await combatWait(0.6);
    return;
  }
  await turnBanner(`${f.ent.kind}`, `Round ${fight.round}`, "foe");
  if (!fightLive(fight)) return;
  if (!(await creatureTurnStart(f)) || !fightLive(fight)) {
    fight.actor = null;
    return;
  }
  const foe = f.ent;
  if (!canAct(foe)) {
    const names = statusesOf(foe).filter((status) => status.mods?.noActions || CONDITION_IMPLIES[status.id]).map((status) => status.name.toLowerCase());
    fxFloat(names[0] ? names[0][0].toUpperCase() + names[0].slice(1) : "Helpless", "#f4d78a", foe.x, foe.y - 60, 15);
    appendCombatLog(`${foe.kind} can't act (${names.join(", ") || "incapacitated"}).`);
    await combatWait(0.6);
    await creatureTurnEnd(f);
    await turnRest(fight);
    fight.actor = null;
    return;
  }
  const speed = effectiveSpeed(foe, f.speed);
  let move = speed;
  let acted = false;
  if (hasCondition(foe, "prone") && speed > 0) {
    removeStatus(foe, "prone", { quiet: true });
    move -= Math.ceil(f.speed / 2 / GRID_FEET) * GRID_FEET;
    fxFloat("Stands up", "#d8d2c0", foe.x, foe.y - 58, 14);
    appendCombatLog(`${foe.kind} scrambles back to its feet.`);
    await combatWait(0.3);
  }
  move = Math.max(0, move);
  const hero = foeChooseTarget(f);
  if (hero) move += foeExtraMove(f, hero, speed);
  if (hero) await foeOpening(f);
  if (!fightLive(fight) || !fighterAlive(f)) return;

  // Held by a web, vines or a grip: spend the action breaking free.
  const trap = statusesOf(foe).find((status) => status.data?.escape && (status.id === "restrained" || status.id === "grappled"));
  if (trap && hero && (trap.id === "restrained" || (fighterGap(f, hero) > 1 && !foeIsRanged(foe)))) {
    const freed = creatureCheck(foe, trap.data.escapeAbility || "str", trap.data.escape, `Break free of ${trap.name.toLowerCase()}`);
    await combatWait(0.5);
    if (freed) {
      removeStatus(foe, trap);
      appendCombatLog(`${foe.kind} tears free.`);
    } else appendCombatLog(`${foe.kind} struggles, still held.`);
    acted = true;
  }

  if (!acted && foe.role === "healer" && foe.heals > 0) {
    const hurt = aliveFoeFighters().filter((other) => other.ent.hp / other.ent.maxHp < 0.6 && fighterGap(other, f) <= 12 && !statusMods(other.ent).noHeal)
      .sort((a, b) => a.ent.hp / a.ent.maxHp - b.ent.hp / b.ent.maxHp)[0];
    if (hurt) {
      foe.heals -= 1;
      acted = true;
      fxFloat("Casting…", "#9fe08a", foe.x, foe.y - 60, 14);
      if (await offerCounterspell(foe, 1, "a healing spell")) {
        fxBurst(foe.x, foe.y - 24, ["#9ad8ff", "#ffffff"], 18, 90);
      } else {
        const amount = Math.min(hurt.ent.maxHp - hurt.ent.hp, rollDiceRaw(1, 6) + 2);
        hurt.ent.hp += amount;
        fxColumn(hurt.ent.x, hurt.ent.y, "#9fe08a");
        fxFloat(`+${amount}`, "#9fe08a", hurt.ent.x, hurt.ent.y - 50, 19);
        combatSound("heal");
        appendCombatLog(`${foe.kind} mends ${hurt === f ? "itself" : hurt.ent.kind} for ${amount}.`);
      }
      await combatWait(0.5);
      if (hero && fighterGap(f, hero) <= 3 && move > 0) await foeRetreat(f, move);
      await creatureTurnEnd(f);
      await turnRest(fight);
      fight.actor = null;
      return;
    }
  }

  // Prey doesn't fight if it can run.
  if (!acted && hero && preyWantsOut(foe) && await preyTurn(f, move, speed)) {
    if (fightLive(fight) && fighterAlive(f)) await creatureTurnEnd(f);
    fight.actor = null;
    await combatWait(0.2);
    return;
  }

  // Charmed or out of targets: it holds back.
  if (!hero) {
    if (!acted) {
      appendCombatLog(fight.dying ? `${foe.kind} stands over you, and waits.` : `${foe.kind} hesitates, finding no one it will attack.`);
      await combatWait(0.5);
    }
    await creatureTurnEnd(f);
    fight.actor = null;
    return;
  }
  const afraid = statusesOf(foe).find((status) => status.id === "frightened" && status.source && fighterOf(status.source));

  if (!acted && await foeSpecial(f, hero)) acted = true;
  if (!fightLive(fight)) return;
  if (!acted && foeIsRanged(foe)) {
    const range = foeRange(foe);
    if (fighterGap(f, hero) <= 1 && foe.hp > foe.maxHp * 0.3 && move > 0) {
      move -= await foeRetreat(f, move);
    }
    if (!fightLive(fight)) return;
    if (move > 0 && (!fightersSee(f, hero) || fighterGap(f, hero) * GRID_FEET > range[0])) {
      move -= await foeSeekShot(f, move, range[0]);
    }
    if (!fightLive(fight)) return;
    if (fighterAlive(hero) && fighterAlive(f) && fightersSee(f, hero) && fighterGap(f, hero) * GRID_FEET <= range[1]) {
      await foeAttack(f, { target: hero });
      acted = true;
    }
  }

  if (!acted && fightLive(fight) && fighterAlive(hero) && fighterAlive(f)) {
    if (afraid && fighterGap(f, hero) > 1 && afraid.source === hero.ent) {
      // Fear keeps it from closing in.
      if (move > 0) await foeRetreat(f, move);
      appendCombatLog(`${foe.kind} cowers, too frightened to come closer.`);
      acted = true;
    } else if (fighterGap(f, hero) > 1 && move > 0) {
      const dashField = pathField(f, move + speed);
      const spot = approachSquare(f, hero, move + speed);
      let steps;
      if (spot) steps = pathTo(dashField, spot.tx, spot.ty);
      else steps = closestApproach(dashField, hero);
      const reach = steps.filter((step) => step.cost <= move);
      if (spot && spot.cost <= move) {
        await walkPath(f, steps);
      } else if (steps.length && canAct(foe) && !foeCanThrow(f, hero)) {
        // Too far to strike this turn: Dash instead of attacking.
        appendCombatLog(`${foe.kind} dashes toward ${hero.hero ? "you" : hero.ent.kind}.`);
        await walkPath(f, steps.filter((step) => step.cost <= move + speed));
        acted = true;
      } else if (reach.length) {
        await walkPath(f, reach);
      }
    }
    if (!acted && fightLive(fight) && fighterAlive(f) && fighterAlive(hero) && fighterGap(f, hero) <= 1 && canAct(foe)) {
      await foeAttack(f, { target: hero });
      acted = true;
    } else if (!acted && fightLive(fight) && fighterAlive(f) && canAct(foe) && foeCanThrow(f, hero)) {
      await foeAttack(f, { target: hero });
      acted = true;
    }
  }
  if (fightLive(fight) && fighterAlive(f)) await foeSlipAway(f, hero);
  if (fightLive(fight) && fighterAlive(f)) await creatureTurnEnd(f);
  await turnRest(fight);
  fight.actor = null;
}

// Who a foe goes after: the nearest of you and your summoned allies it is willing to attack.
function foeChooseTarget(f) {
  const c = combatState;
  const charmedBy = statusesOf(f.ent).filter((status) => status.mods?.cantTarget === "source" && status.source).map((status) => status.source);
  const options = [c.heroF, ...allyFighters()].filter((other) => fighterAlive(other) && !charmedBy.includes(other.ent) && !other.ent.untargetable);
  if (!options.length) return null;
  return options.sort((a, b) => fighterGap(f, a) - fighterGap(f, b) || Number(b.hero) - Number(a.hero))[0];
}

// When no square beside the hero can be reached, get as close as possible.
function closestApproach(field, target) {
  const t = fighterTile(target);
  let best = null;
  for (const [key, cost] of field.dist) {
    const [tx, ty] = key.split(",").map(Number);
    if (!canStopAt(field, tx, ty)) continue;
    const gap = tileGap({ tx, ty }, t);
    if (!best || gap < best.gap || (gap === best.gap && cost < best.cost)) best = { tx, ty, gap, cost };
  }
  const here = tileGap(fighterTile(field.mover), t);
  if (!best || best.gap >= here) return [];
  return pathTo(field, best.tx, best.ty);
}

// Backs away from the hero, toward a square that still has a clear shot.
async function foeRetreat(f, budget) {
  const hero = combatState.heroF;
  const field = pathField(f, budget);
  const heroTile = fighterTile(hero);
  let best = null;
  for (const [key, cost] of field.dist) {
    const [tx, ty] = key.split(",").map(Number);
    if (!canStopAt(field, tx, ty)) continue;
    const gap = tileGap({ tx, ty }, heroTile);
    const sees = lineOfSight({ tx, ty }, heroTile);
    const score = Math.min(gap, 5) * 10 + (sees ? 8 : 0) - cost / 10;
    if (!best || score > best.score) best = { tx, ty, cost, score };
  }
  if (!best) return 0;
  await walkPath(f, pathTo(field, best.tx, best.ty));
  return best.cost;
}

// Finds a square with a line of sight to the hero inside normal range.
async function foeSeekShot(f, budget, rangeFeet) {
  const hero = combatState.heroF;
  const field = pathField(f, budget);
  const heroTile = fighterTile(hero);
  let best = null;
  for (const [key, cost] of field.dist) {
    const [tx, ty] = key.split(",").map(Number);
    if (key !== field.startKey && !canStopAt(field, tx, ty)) continue;
    const gap = tileGap({ tx, ty }, heroTile);
    if (gap <= 1 || gap * GRID_FEET > rangeFeet || !lineOfSight({ tx, ty }, heroTile)) continue;
    if (!best || cost < best.cost) best = { tx, ty, cost };
  }
  if (!best || best.cost === 0) return 0;
  await walkPath(f, pathTo(field, best.tx, best.ty));
  return best.cost;
}

// ===================================================================== Endings

async function resolveCombatWin() {
  const fight = combatState;
  if (!fight || fight.resolved) return;
  fight.resolved = true;
  fight.busy = true;
  fight.endTurn?.();
  const { foes, spoils } = fight;
  const lead = foes[0];
  if (!foes.some((foe) => foe.defeated)) {
    // Everything ran: no victory, and nothing to pick over.
    const { title, line, log } = partingWords(foes);
    showTitleCard(title, line, "escape");
    logEvent("Combat", log);
    await combatWait(1.4);
    hideTitleCard();
    finishCombat(fight);
    return;
  }
  const beaten = foes.filter((foe) => foe.defeated);
  const xp = Math.max(0, foes.reduce((sum, foe) => sum + (foe.defeated ? foe.xpReward || 0 : 0), 0));
  combatSound("victory");
  fxFlash("#ffe6a0", 0.32);
  fxBurst(player.x, player.y - 30, ["#f7dd8b", "#e0b457", "#fff7dc"], 40, 160);
  fxRing(player.x, player.y, "#f4d78a");
  showTitleCard("Victory", `${beaten.length > 1 ? `${beaten.length} foes defeated` : `${beaten[0].kind} defeated`} · +${xp} XP`, "victory");
  logEvent("Combat", gameMode === "dungeon" ? "The chamber finally goes quiet." : `${foes.length > 1 ? "The last of them falls" : `${lead.kind} breaks`} and the road is yours.`);
  updateHud();
  await combatWait(1.7);
  hideTitleCard();
  finishCombat(fight);
  if (gameMode === "dungeon" && dungeonState && !dungeonState.chest.opened && !dungeonState.hostiles.some((hostile) => !hostile.defeated)) {
    showPrompt("The chest in the chamber is no longer guarded.");
  }
  const allBeasts = foes.every((foe) => FOE_LOOKS[baseFoeKind(foe.kind)]?.kind === "beast");
  if (!spoils.items.length && !spoils.gold) {
    showPrompt(allBeasts ? "Nothing worth keeping on the carcass." : "They had nothing worth taking.");
    return;
  }
  openLootWindow(spoils, {
    title: foes.length > 1 ? "Spoils of the Fight" : `Spoils: ${lead.kind}`,
    subtitle: allBeasts ? "You skin and butcher what you can." : "You go through what they were carrying.",
  });
}

async function heroFalls() {
  const fight = combatState;
  if (!fight || fight.resolved) return;
  if (isBrawl(fight)) await heroDefeated(fight, "brawl");
  else if (fight.dying) await strikeTheFallen(fight);
  else await heroGoesDown(fight);
}

// Out of the fight for good: dead, left for dead, or put on the floor by fists.
async function heroDefeated(fight, kind) {
  if (!fight || fight.resolved) return;
  fight.fate = kind;
  fight.resolved = true;
  fight.busy = true;
  fight.endTurn?.();
  clearTray();
  combatSound("defeat");
  fxFlash("#5b0d09", 0.55);
  fxShake(14);
  fight.slowmo = 1.2;
  document.body.classList.add("combat-defeat");
  const fx = actorFx(player);
  combatTween(0.9, (p) => {
    fx.tilt = (Math.PI / 2.1) * Math.min(1, p * 1.3);
  });
  const [title, words] = { dead: ["You Die", "The dark comes all the way in"], robbed: ["Left for Dead", "Footsteps, going away"], brawl: ["Knocked Out", "The floor comes up to meet you"] }[kind];
  appendCombatLog(`${title}.`);
  showTitleCard(title, words, "defeat");
  await combatWait(2);
  hideTitleCard();
  resolveCombatLoss(fight);
}

function resolveCombatLoss(fight) {
  const { foes, enemy } = fight;
  if (enemy) settleBrawl(enemy, false);
  for (const foe of foes) {
    if (foe.hp <= 0) continue;
    foe.inCombat = false;
    foe.wander = gameMode === "world" && !foe.camp;
  }
  finishCombat(fight);
  const toll = takeDeathToll(fight.fate || "robbed");
  fxIris();
  clearRoom();
  gameMode = "tavern";
  player.x = 8.5 * TILE;
  player.y = 10.5 * TILE;
  player.fromX = player.x;
  player.fromY = player.y;
  player.targetX = player.x;
  player.targetY = player.y;
  player.moving = false;
  snapCamera();
  updateHud();
  setTimeout(() => wakeAfter(toll), 650);
}

// Puts the world back the way free roaming expects it.
function finishCombat(fight) {
  clearCombatMagic(fight);
  returnAnimals(fight);
  if (typeof companionsAfterCombat === "function") companionsAfterCombat(fight);
  for (const fighter of fight.fighters) {
    const ent = fighter.ent;
    ent.cfx = null;
    ent.moving = false;
    if (!fighter.hero) {
      ent.fromX = ent.targetX = ent.anchorX = ent.x;
      ent.fromY = ent.targetY = ent.anchorY = ent.y;
      if (ent.hp > 0) {
        ent.inCombat = false;
        if (ent.wander === false && gameMode === "world" && !ent.camp && !ent.npcRef) ent.wander = true;
      }
    }
  }
  player.fromX = player.targetX = player.x;
  player.fromY = player.targetY = player.y;
  if (combatState === fight) combatState = null;
  if (typeof stealthAfterCombat === "function") stealthAfterCombat();
  targetZoom = fight.prevZoom;
  clampZoom();
  clearTray();
  hideCombatUi();
  updateHud();
}

function closeCombat() {
  if (combatState && !combatState.resolved) {
    if (combatState.mode) setCombatMode(null);
    return;
  }
  if (!combatState) hideCombatUi();
}

function hideCombatUi() {
  document.body.classList.remove("in-combat", "combat-intro", "combat-defeat", "low-hp");
  for (const id of ["combatPanel", "initiativeBar", "combatTarget", "combatLogPanel"]) document.getElementById(id)?.classList.add("hidden");
  hideCombatTip();
  hideTitleCard();
}

// ===================================================================== HUD

const combatUi = {
  panel: document.getElementById("combatPanel"),
  heroCard: document.getElementById("combatHeroCard"),
  heroName: document.getElementById("combatHeroName"),
  heroBar: document.getElementById("combatHeroBar"),
  heroHp: document.getElementById("combatHeroHp"),
  heroAc: document.getElementById("combatHeroAc"),
  heroState: document.getElementById("combatHeroState"),
  portrait: document.getElementById("combatHeroPortrait"),
  pipAction: document.getElementById("pipAction"),
  pipBonus: document.getElementById("pipBonus"),
  pipReaction: document.getElementById("pipReaction"),
  moveFill: document.getElementById("moveFill"),
  moveText: document.getElementById("moveText"),
  actions: document.getElementById("combatActions"),
  endTurn: document.getElementById("combatEndTurn"),
  status: document.getElementById("combatStatus"),
  initiative: document.getElementById("initiativeBar"),
  initList: document.getElementById("initiativeList"),
  round: document.getElementById("combatRound"),
  target: document.getElementById("combatTarget"),
  logPanel: document.getElementById("combatLogPanel"),
  log: document.getElementById("combatLog"),
  tip: document.getElementById("combatTip"),
  titleCard: document.getElementById("combatTitleCard"),
};

function buildCombatHud() {
  combatUi.panel.classList.remove("hidden");
  combatUi.logPanel.classList.remove("hidden");
  combatUi.initiative.classList.remove("hidden");
  combatUi.initList.innerHTML = "";
  combatUi.log.innerHTML = "";
  combatUi.heroName.textContent = player.name;
  paintPortrait(combatUi.portrait, combatState.heroF);
  updateCombatPanel();
}

function paintPortrait(canvasEl, fighter) {
  if (!canvasEl) return;
  const scale = pixelScale();
  canvasEl.width = 48 * scale;
  canvasEl.height = 48 * scale;
  const g = canvasEl.getContext("2d");
  g.clearRect(0, 0, canvasEl.width, canvasEl.height);
  withContext(g, () => {
    ctx.scale(scale * 1.25, scale * 1.25);
    if (fighter.hero) drawHeroFigure(19, 50, "down", 0);
    else if (fighter.ally) drawSummonFigure(fighter.ent, 19, 44, 1, 0);
    else if (fighter.ent.npcRef) drawNpc({ ...fighter.ent.npcRef, moving: false }, { x: fighter.ent.npcRef.x - 19, y: fighter.ent.npcRef.y - 36 });
    else drawFoe(fighter.ent.kind, 19, 46, 1, 0, 2);
  });
}

function appendCombatLog(text) {
  if (!combatState) return;
  text = withoutDc(text);
  // The blow that killed someone reads before the news that they fell.
  const last = combatState.log[0] || "";
  const after = last.endsWith(" falls.") && /\bfor \d+/.test(text) && text.includes(last.slice(0, -7));
  combatState.log.splice(after ? 1 : 0, 0, text);
  combatState.log = combatState.log.slice(0, 14);
  const item = document.createElement("li");
  item.textContent = text;
  if (after && combatUi.log.firstChild) combatUi.log.firstChild.after(item);
  else combatUi.log.prepend(item);
  while (combatUi.log.children.length > 14) combatUi.log.lastChild.remove();
}

function updateCombatPanel() {
  const c = combatState;
  if (!c) return;
  const eco = c.eco;
  combatUi.heroHp.textContent = `${player.hp}/${player.maxHp}`;
  combatUi.heroAc.textContent = String(heroEffectiveAc());
  combatUi.heroBar.style.width = `${(player.hp / player.maxHp) * 100}%`;
  combatUi.heroState.textContent = [
    c.raging ? "Raging" : "", c.dodging ? "Dodging" : "", c.heroHidden ? "Hidden" : "", eco.disengaged ? "Disengaged" : "",
    player.concentration ? `Concentrating: ${player.concentration.name}` : "", ...statusesOf(player).map((status) => status.name),
    (player.tempHp || 0) > 0 ? `${player.tempHp} temp HP` : "", c.edge && !c.heroHidden ? `Advantage (${c.edge})` : "",
  ].filter(Boolean).join(" · ") || (c.turn === "player" ? "Your turn" : "Waiting");
  const mine = c.turn === "player" && !c.resolved;
  combatUi.panel.classList.toggle("is-mine", mine);
  combatUi.panel.classList.toggle("is-busy", !!c.busy);
  combatUi.pipAction.classList.toggle("spent", !(eco.action > 0 || eco.attacksLeft > 0));
  combatUi.pipAction.dataset.count = eco.attacksLeft > 0 ? `${eco.attacksLeft}×` : eco.action > 1 ? `${eco.action}` : "";
  combatUi.pipBonus.classList.toggle("spent", eco.bonus < 1);
  combatUi.pipReaction.classList.toggle("spent", !c.heroF.reaction);
  const speedMax = Math.max(player.speed, eco.move);
  combatUi.moveFill.style.width = `${mine ? (eco.move / speedMax) * 100 : 100}%`;
  combatUi.moveText.textContent = `${mine ? eco.move : player.speed} ft`;
  combatUi.status.textContent = c.status || "";
  renderActionButtons();
  renderInitiative(false);
  renderTargetCard();
}

function renderActionButtons() {
  const c = combatState;
  const mine = playersTurn() && !c.busy;
  const list = heroActionList();
  combatUi.actions.innerHTML = "";
  let hotkey = 1;
  for (const entry of list) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `combat-action cost-${entry.cost}${entry.kind ? ` ${entry.kind}` : ""}${entry.ready ? " in-hand" : ""}`;
    const active = c.mode && ((c.mode.kind === entry.id) || (c.mode.kind === "flask" && `use:${c.mode.id}` === entry.id) || (c.mode.kind === "ability" && c.mode.id === entry.id));
    button.classList.toggle("active", !!active);
    const key = hotkey <= 9 ? String(hotkey) : hotkey === 10 ? "0" : "";
    entry.key = key;
    hotkey += 1;
    button.innerHTML = `<span class="ico">${entry.icon}</span><span class="lbl">${escapeHtml(entry.label)}</span>${entry.count !== undefined && entry.count !== null ? `<span class="cnt">${entry.count}</span>` : ""}${key ? `<kbd>${key}</kbd>` : ""}<span class="cost">${costLabel(entry.cost)}</span>`;
    button.title = `${entry.label} (${costLabel(entry.cost)})\n${entry.detail}${entry.blocked ? `\n— ${entry.blocked}` : ""}`;
    button.disabled = !mine || !!entry.blocked;
    button.addEventListener("click", () => entry.run());
    combatUi.actions.append(button);
  }
  combatState.actionList = list;
  const nothingLeft = mine && !canAttack() && c.eco.bonus < 1 && c.eco.move < GRID_FEET;
  combatUi.endTurn.disabled = !mine;
  combatUi.endTurn.classList.toggle("glow", nothingLeft);
}

function renderInitiative(fresh) {
  const c = combatState;
  if (!c?.order.length) return;
  combatUi.round.textContent = c.round > 0 ? `Round ${c.round}` : "Initiative";
  if (fresh || combatUi.initList.children.length !== c.order.length) {
    combatUi.initList.innerHTML = "";
    c.order.forEach((fighter, index) => {
      const chip = document.createElement("li");
      chip.className = `init-chip ${fighter.hero ? "hero" : fighter.ally ? "ally" : "foe"}`;
      chip.style.setProperty("--i", String(index));
      chip.innerHTML = `<canvas></canvas><b>${fighter.init}</b><span class="nm">${escapeHtml(fighter.hero ? "You" : fighter.name)}</span><span class="hp"><i></i></span>`;
      paintPortrait(chip.querySelector("canvas"), fighter);
      if (!fighter.hero && !fighter.ally) {
        chip.addEventListener("click", () => {
          if (fighterAlive(fighter)) setCombatTarget(fighter.ent);
        });
        chip.addEventListener("pointerenter", () => {
          c.hoverFoe = fighter.ent;
        });
        chip.addEventListener("pointerleave", () => {
          if (c.hoverFoe === fighter.ent) c.hoverFoe = null;
        });
      }
      chip.addEventListener("click", () => lookAtFighter(fighter));
      combatUi.initList.append(chip);
    });
  }
  c.order.forEach((fighter, index) => {
    const chip = combatUi.initList.children[index];
    const alive = fighterAlive(fighter);
    chip.classList.toggle("active", c.active === fighter && !c.resolved);
    chip.classList.toggle("down", !alive);
    chip.classList.toggle("targeted", !fighter.hero && c.enemy === fighter.ent);
    const ratio = fighter.hero ? player.hp / player.maxHp : Math.max(0, fighter.ent.hp) / fighter.ent.maxHp;
    chip.querySelector(".hp i").style.width = `${ratio * 100}%`;
    chip.title = `${fighter.hero ? player.name : fighter.name}: initiative ${fighter.init}${fighter.surprised ? " (surprised)" : ""}`;
  });
}

function renderTargetCard() {
  const c = combatState;
  const foe = (c.hoverFoe && c.hoverFoe.hp > 0 ? c.hoverFoe : null) || (c.enemy?.hp > 0 ? c.enemy : null);
  const card = combatUi.target;
  if (!foe || c.resolved) {
    card.classList.add("hidden");
    return;
  }
  const f = foeFighter(foe);
  const gap = fighterGap(c.heroF, f) * GRID_FEET;
  if (!f) {
    card.classList.add("hidden");
    return;
  }
  const melee = attackPreview(foe, "melee");
  const ranged = attackPreview(foe, "ranged");
  const role = FOE_ROLES[foe.role]?.label;
  const line = (label, p, extra) => p ? `<div class="odds"><span>${label}</span><b>${p.bonus >= 0 ? "+" : ""}${p.bonus}</b><em class="${p.adv ? "adv" : p.dis ? "dis" : ""}" title="${escapeHtml(p.why)}">${Math.round(p.chance * 100)}%${p.adv ? " ▲" : p.dis ? " ▼" : ""}</em><small>${p.damage}${extra || ""}</small></div>` : "";
  const range = weaponRange(heroRangedWeapon());
  card.innerHTML = `
    <header><canvas></canvas><div><h3>${escapeHtml(foe.kind)}</h3><p>${role ? `${role} · ` : ""}${gap} ft away · speed ${f.speed} ft</p></div></header>
    <div class="combat-bar enemy"><div style="width:${(foe.hp / foe.maxHp) * 100}%"></div></div>
    <div class="stats"><span>HP <b>${foe.hp}/${foe.maxHp}</b></span><span>AC <b>${foeEffectiveAc(foe)}</b></span><span>Init <b>${f.init ?? "–"}</b></span></div>
    ${statusChipsHtml(foe)}
    <p class="creature-line">${escapeHtml(creatureLine(foe))}</p>
    ${line(gap <= GRID_FEET ? "Melee" : "Melee (move first)", melee)}
    ${ranged ? line(range && gap > range[1] ? "Ranged (out of range)" : range && gap > range[0] ? "Ranged (long range)" : "Ranged", ranged) : ""}
    <p class="intent">${escapeHtml(foe.intent || "")}</p>`;
  paintPortrait(card.querySelector("canvas"), f);
  card.classList.remove("hidden");
}

function showTitleCard(title, subtitle, kind) {
  const card = combatUi.titleCard;
  card.querySelector("strong").textContent = title;
  card.querySelector("span").textContent = subtitle || "";
  card.className = `combat-title-card ${kind || ""}`;
  void card.offsetWidth;
  card.classList.add("show");
}

function hideTitleCard() {
  combatUi.titleCard?.classList.remove("show");
  combatUi.titleCard?.classList.add("hidden");
}

function hideCombatTip() {
  combatUi.tip?.classList.add("hidden");
}

function updateLowHealth() {
  const low = !!combatState && player.hp > 0 && player.hp <= player.maxHp * 0.25;
  document.body.classList.toggle("low-hp", low);
}

// ===================================================================== Input

function combatTileFromEvent(event) {
  const cam = camera();
  const { x: wx, y: wy } = pointerSpot(event, cam);
  return { tx: Math.floor(wx / TILE), ty: Math.floor(wy / TILE), wx, wy };
}

function foeAtWorld(wx, wy) {
  let best = null;
  let bestGap = TILE * 0.7;
  const chest = fromView(0, -14);
  for (const fighter of aliveFoeFighters()) {
    const gap = Math.hypot(fighter.ent.x + chest.x - wx, fighter.ent.y + chest.y - wy);
    if (gap < bestGap) {
      best = fighter;
      bestGap = gap;
    }
  }
  return best;
}

function combatPointerMove(event) {
  const c = combatState;
  if (!c) return;
  const at = combatTileFromEvent(event);
  const foe = foeAtWorld(at.wx, at.wy);
  c.hover = { tx: at.tx, ty: at.ty };
  const hoverFoe = foe ? foe.ent : null;
  if (hoverFoe !== c.hoverFoe) {
    c.hoverFoe = hoverFoe;
    renderTargetCard();
  }
  if (!playersTurn() || c.busy) {
    hideCombatTip();
    return;
  }
  const tip = combatTipText(at, foe);
  if (!tip) {
    hideCombatTip();
    return;
  }
  combatUi.tip.innerHTML = tip;
  combatUi.tip.classList.remove("hidden");
  const x = Math.min(window.innerWidth - 240, event.clientX + 16);
  const y = Math.max(8, event.clientY - 12 - combatUi.tip.offsetHeight);
  combatUi.tip.style.transform = `translate(${x}px, ${y}px)`;
}

function combatTipText(at, foe) {
  const c = combatState;
  const mode = c.mode;
  const hero = c.heroF;
  if (mode?.kind === "spell" || mode?.kind === "sustain") return spellTipText(at);
  if (mode?.kind === "ability" && (mode.tactic.target === "cone" || mode.tactic.target === "breath")) {
    const tiles = abilityTemplate(mode, at);
    const victims = foesOnTiles(tiles);
    return `<b>${escapeHtml(mode.ability.name)}</b><br>${victims.length ? `Catches ${victims.map((v) => escapeHtml(v.kind)).join(", ")}` : "Catches no one"}`;
  }
  if (foe) {
    const gap = fighterGap(hero, foe) * GRID_FEET;
    if (mode?.kind === "ability") {
      const ok = gap <= mode.tactic.range && fightersSee(hero, foe);
      return `<b>${escapeHtml(mode.ability.name)}</b> → ${escapeHtml(foe.ent.kind)}<br>${ok ? `${gap} ft · click to cast` : gap > mode.tactic.range ? `Out of range (${gap} ft)` : "No line of sight"}`;
    }
    if (mode?.kind === "flask") return `<b>${escapeHtml(mode.item.name)}</b> → ${escapeHtml(foe.ent.kind)}<br>${gap <= mode.item.zap.range ? "Click to use it" : `Too far (${gap} ft)`}`;
    const style = mode?.kind === "ranged" || (!heroInReach(foe) && (getEquippedItem("ranged") || !approachSquare(hero, foe, heroMoveBudget())) && (!mode || mode.kind !== "melee")) ? "ranged" : "melee";
    const p = attackPreview(foe.ent, style);
    if (!p) return "";
    let note = "";
    if (style === "melee" && !heroInReach(foe)) {
      const spot = approachSquare(hero, foe, heroMoveBudget());
      note = spot ? `<br><small>Moves ${spot.cost} ft first</small>` : (longWalk(foe)?.now ? "<br><small>Too far this turn: you'll close in as far as you can</small>" : "<br><small>Out of reach this turn</small>");
    } else if (style === "ranged") {
      const range = weaponRange(heroRangedWeapon());
      if (gap > range[1]) return `<b>${escapeHtml(p.name)}</b> → ${escapeHtml(foe.ent.kind)}<br>Out of range: ${gap} ft, ${range[1]} ft at most`;
      if (!fightersSee(hero, foe)) return `<b>${escapeHtml(p.name)}</b> → ${escapeHtml(foe.ent.kind)}<br>No line of sight`;
      note = `<br><small>${gap} ft · range ${range[0]}/${range[1]} ft</small>`;
    }
    return `<b>${escapeHtml(p.name)}</b> → ${escapeHtml(foe.ent.kind)}<br>${p.bonus >= 0 ? "+" : ""}${p.bonus} to hit vs AC ${p.ac} · <b>${Math.round(p.chance * 100)}%</b>${p.why ? ` (${p.adv ? "advantage: " : p.dis ? "disadvantage: " : ""}${escapeHtml(p.why)})` : ""}<br>Damage ${p.damage}${note}${coverText(p.cover)}`;
  }
  if (mode) return "";
  const field = c.moveField;
  if (!field) return "";
  const key = `${at.tx},${at.ty}`;
  if (!canStopAt(field, at.tx, at.ty)) return longWalkTip(at);
  const steps = pathTo(field, at.tx, at.ty);
  const threats = new Set();
  let from = fighterTile(hero);
  for (const step of steps) {
    for (const threat of opportunityThreats(hero, from, step)) threats.add(threat.ent.kind);
    from = step;
  }
  const cell = combatTerrain(at.tx, at.ty);
  return `Move <b>${field.dist.get(key)} ft</b>${cell.difficult ? " · difficult terrain" : ""}${threats.size ? `<br><span class="warn">Provokes: ${[...threats].map(escapeHtml).join(", ")}</span>` : ""}`;
}

function abilityTemplate(mode, at) {
  const origin = fighterTile(combatState.heroF);
  const shape = mode.tactic.target === "breath" ? breathShape() : { kind: "cone", length: mode.tactic.length };
  return templateTiles(shape, origin, at.tx, at.ty);
}

function combatPointerDown(event) {
  const c = combatState;
  if (!c) return false;
  if (c.turn === "intro") {
    c.fast = true;
    return true;
  }
  if (!playersTurn() || c.busy) return true;
  if (event.button === 2) {
    setCombatMode(null);
    return true;
  }
  const at = combatTileFromEvent(event);
  const foe = foeAtWorld(at.wx, at.wy);
  const mode = c.mode;
  if (mode?.kind === "spell" || mode?.kind === "sustain") {
    spellPointerDown(at);
    return true;
  }
  if (mode?.kind === "ability") {
    const tactic = mode.tactic;
    if (tactic.target === "foe") {
      if (!foe) return true;
      if (fighterGap(c.heroF, foe) * GRID_FEET > tactic.range) {
        c.status = `Out of range: ${mode.ability.name} reaches ${tactic.range} ft.`;
      } else if (!fightersSee(c.heroF, foe)) {
        c.status = "You have no line of sight to that target.";
      } else {
        c.enemy = foe.ent;
        commitAbility(mode.ability, tactic, { foe: foe.ent });
        return true;
      }
      updateCombatPanel();
      return true;
    }
    const tiles = abilityTemplate(mode, at);
    if (!tiles.length) return true;
    const victims = foesOnTiles(tiles);
    if (!victims.length) {
      c.status = "That would catch no one. Aim it at a foe.";
      updateCombatPanel();
      return true;
    }
    commitAbility(mode.ability, tactic, { foes: victims, tiles });
    return true;
  }
  if (foe) {
    if (mode?.kind === "flask") {
      if (fighterGap(c.heroF, foe) * GRID_FEET > mode.item.zap.range) {
        c.status = `Too far: ${mode.item.zap.range} ft at most.`;
        updateCombatPanel();
      } else heroZap(foe.ent, mode.item);
      return true;
    }
    if (mode?.kind === "ranged") {
      const range = weaponRange(heroRangedWeapon()) || [80, 320];
      if (fighterGap(c.heroF, foe) * GRID_FEET > range[1]) c.status = `Beyond your long range of ${range[1]} ft.`;
      else if (!fightersSee(c.heroF, foe)) c.status = "No line of sight.";
      else {
        c.enemy = foe.ent;
        heroAct(() => heroWeaponAttack(foe.ent, "ranged"));
        return true;
      }
      updateCombatPanel();
      return true;
    }
    if (mode?.kind === "melee") {
      c.mode = null;
      if (heroInReach(foe)) {
        c.enemy = foe.ent;
        heroAct(() => heroWeaponAttack(foe.ent, "melee"));
        return true;
      }
      const spot = approachSquare(c.heroF, foe, heroMoveBudget());
      if (spot) heroMoveTo(spot.tx, spot.ty, () => heroWeaponAttack(foe.ent, "melee"));
      else {
        c.status = "You can't reach it this turn.";
        updateCombatPanel();
      }
      return true;
    }
    heroSmartAttack(foe.ent);
    return true;
  }
  if (mode) {
    setCombatMode(null);
    return true;
  }
  if (c.moveField && canStopAt(c.moveField, at.tx, at.ty)) heroMoveTo(at.tx, at.ty);
  else {
    const far = longWalk(at);
    if (far?.now) heroMoveTo(far.now.tx, far.now.ty);
  }
  return true;
}

// Two arrows pressed together are a diagonal, so the first waits a moment for a second.
const combatSteps = { held: new Map(), timer: 0 };

function combatStepKey(key, step) {
  combatSteps.held.set(key, step);
  if (combatSteps.timer) return;
  combatSteps.timer = setTimeout(() => {
    combatSteps.timer = 0;
    const steps = [...combatSteps.held.values()];
    combatSteps.held.clear();
    const c = combatState;
    if (!c || !playersTurn() || c.busy) return;
    const dx = Math.sign(steps.reduce((sum, [x]) => sum + x, 0));
    const dy = Math.sign(steps.reduce((sum, [, y]) => sum + y, 0));
    const tile = fighterTile(c.heroF);
    const field = pathField(c.heroF, heroMoveBudget());
    if (canStopAt(field, tile.tx + dx, tile.ty + dy)) heroMoveTo(tile.tx + dx, tile.ty + dy);
  }, 70);
}

function combatKey(event) {
  const c = combatState;
  if (!c) return false;
  const key = event.key.toLowerCase();
  if (tray.job && !tray.job.rolled && (key === " " || key === "enter" || key === "r")) {
    event.preventDefault();
    rollTray();
    return true;
  }
  if (c.turn === "intro" && (key === " " || key === "enter" || key === "escape")) {
    event.preventDefault();
    c.fast = true;
    return true;
  }
  if (key === "escape") {
    event.preventDefault();
    if (c.mode) setCombatMode(null);
    return true;
  }
  if (key === "f" || key === "home") {
    event.preventDefault();
    lookBack();
    return true;
  }
  if (key === "tab") {
    event.preventDefault();
    cycleCombatTarget();
    return true;
  }
  const passThrough = ["c", "i", "m", "g", "+", "=", "-", "_"].includes(key);
  if (!playersTurn() || c.busy) return !passThrough;
  if (key === "e" || key === "enter") {
    event.preventDefault();
    endHeroTurn();
    return true;
  }
  if (/^[0-9]$/.test(key)) {
    event.preventDefault();
    const entry = (c.actionList || []).find((item) => item.key === key);
    if (entry && !entry.blocked) entry.run();
    return true;
  }
  if (key === " ") {
    event.preventDefault();
    if (c.enemy && c.enemy.hp > 0) heroSmartAttack(c.enemy);
    return true;
  }
  const step = { w: [0, -1], arrowup: [0, -1], s: [0, 1], arrowdown: [0, 1], a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0] }[key];
  if (step) {
    event.preventDefault();
    const turned = fromView(step[0], step[1]);
    combatStepKey(key, [turned.x || 0, turned.y || 0]);
    return true;
  }
  return !passThrough;
}

combatUi.endTurn?.addEventListener("click", endHeroTurn);
canvas.addEventListener("pointermove", (event) => {
  if (combatState && !fightDrag(event)) combatPointerMove(event);
});
canvas.addEventListener("contextmenu", (event) => {
  if (combatState) event.preventDefault();
});
canvas.addEventListener("pointerleave", () => {
  if (combatState) {
    combatState.hover = null;
    hideCombatTip();
  }
});
document.getElementById("combatLogToggle")?.addEventListener("click", () => combatUi.logPanel.classList.toggle("collapsed"));
window.addEventListener("resize", () => {
  if (combatState) shiftFightCamera(combatState);
});

// ===================================================================== Drawing

function tileRect(tx, ty, cam) {
  const middle = toView((tx + 0.5) * TILE, (ty + 0.5) * TILE);
  return [middle.x - TILE / 2 - cam.x, middle.y - TILE / 2 - cam.y];
}

function tileLine(step, cam) {
  const [x, y] = tileRect(step.tx, step.ty, cam);
  ctx.lineTo(x + TILE / 2, y + TILE / 2 + 6);
}

// Where you can get to only changes when somebody moves, or the ground does.
function heroMoveField(c, now) {
  const budget = heroMoveBudget();
  let sign = `${budget}|${c.terrain.size > 0}|${c.zones?.length || 0}|${player.sureFooted ? 1 : 0}${c.heroF.ent.flies ? 1 : 0}`;
  for (const fighter of c.fighters) {
    if (!fighterAlive(fighter)) continue;
    const { tx, ty } = fighterTile(fighter);
    sign += `|${tx},${ty},${sideOf(fighter)}`;
  }
  const kept = c.moveKept;
  if (kept && kept.sign === sign && now >= kept.at && now - kept.at < 500) return kept.field;
  const field = pathField(c.heroF, budget);
  c.moveKept = { sign, at: now, field };
  return field;
}

// Under the actors: the field, reachable squares, paths and templates.
function drawCombatGround(cam, now) {
  const c = combatState;
  if (!c) return;
  const b = squaresInView(cam);
  const reveal = c.gridReveal;
  // The battle grid fans out from the hero as the fight begins.
  // Squares that glow alike are drawn together, which is far quicker than one by one.
  const shades = 24;
  const open = [];
  const shut = [];
  const rough = [];
  const into = (list, shade) => (list[shade] ||= new Path2D());
  for (let ty = b.y0; ty <= b.y1; ty += 1) for (let tx = b.x0; tx <= b.x1; tx += 1) {
    const shade = Math.round(gridGlow(tx, ty, reveal) * shades);
    if (!shade) continue;
    const cell = combatTerrain(tx, ty);
    const [x, y] = tileRect(tx, ty, cam);
    if (cell.blocked) {
      into(shut, shade).rect(x, y, TILE, TILE);
      continue;
    }
    into(open, shade).rect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
    if (cell.difficult) into(rough, shade).rect(x + 2, y + 2, TILE - 4, TILE - 4);
  }
  ctx.save();
  ctx.lineWidth = 1 / cameraZoom;
  for (let shade = 1; shade <= shades; shade += 1) {
    const shown = shade / shades;
    if (shut[shade]) {
      ctx.fillStyle = `rgba(20,10,6,${0.18 * shown})`;
      ctx.fill(shut[shade]);
    }
    if (open[shade]) {
      ctx.strokeStyle = `rgba(255,236,190,${0.16 * shown})`;
      ctx.stroke(open[shade]);
    }
    if (rough[shade]) {
      ctx.fillStyle = `rgba(120,150,190,${0.1 * shown})`;
      ctx.fill(rough[shade]);
    }
  }
  ctx.restore();

  const mine = playersTurn() && !c.busy;
  c.moveField = mine ? heroMoveField(c, now) : null;
  if (mine && !c.mode && c.eco.move >= GRID_FEET) {
    // Reachable squares, and a red tick where leaving would provoke.
    if (!c.moveField.reachable) {
      const spots = new Map();
      for (const key of c.moveField.dist.keys()) {
        const [tx, ty] = key.split(",").map(Number);
        if (key === c.moveField.startKey || canStopAt(c.moveField, tx, ty)) spots.set(key, [tx, ty]);
      }
      c.moveField.reachable = spots;
    }
    const { reachable } = c.moveField;
    ctx.fillStyle = "rgba(96,170,255,0.2)";
    ctx.beginPath();
    for (const [tx, ty] of reachable.values()) {
      const [x, y] = tileRect(tx, ty, cam);
      ctx.rect(x + 1, y + 1, TILE - 2, TILE - 2);
    }
    ctx.fill();
    // Outline the edge of how far you can go this turn.
    ctx.strokeStyle = "rgba(150,205,255,0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const [tx, ty] of reachable.values()) {
      const [x, y] = tileRect(tx, ty, cam);
      const free = (dx, dy) => {
        const step = fromView(dx, dy);
        return !reachable.has(`${tx + step.x},${ty + step.y}`);
      };
      if (free(0, -1)) { ctx.moveTo(x, y); ctx.lineTo(x + TILE, y); }
      if (free(0, 1)) { ctx.moveTo(x, y + TILE); ctx.lineTo(x + TILE, y + TILE); }
      if (free(-1, 0)) { ctx.moveTo(x, y); ctx.lineTo(x, y + TILE); }
      if (free(1, 0)) { ctx.moveTo(x + TILE, y); ctx.lineTo(x + TILE, y + TILE); }
    }
    ctx.stroke();
    if (!c.eco.disengaged) {
      for (const fighter of aliveFoeFighters()) {
        if (!fighter.reaction) continue;
        const t = fighterTile(fighter);
        for (const [dx, dy] of COMBAT_DIRS) {
          const [x, y] = tileRect(t.tx + dx, t.ty + dy, cam);
          ctx.strokeStyle = "rgba(232,96,76,0.35)";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 4, y + 4, TILE - 8, TILE - 8);
        }
      }
    }
    // The path to the hovered square.
    const hover = c.hover;
    if (hover && canStopAt(c.moveField, hover.tx, hover.ty) && !c.hoverFoe) {
      const steps = pathTo(c.moveField, hover.tx, hover.ty);
      ctx.strokeStyle = "rgba(255,240,190,0.85)";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -now / 40;
      ctx.beginPath();
      ctx.moveTo(atX(player, cam), atY(player, cam) + 6);
      for (const step of steps) tileLine(step, cam);
      ctx.stroke();
      ctx.setLineDash([]);
      const [x, y] = tileRect(hover.tx, hover.ty, cam);
      ctx.strokeStyle = "#fff0c4";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
    }
  }

  if (mine && !c.mode) drawLongWalk(cam, now);

  // Targeting: range and templates.
  if (mine && c.mode) {
    const origin = fighterTile(c.heroF);
    const mode = c.mode;
    let rangeSquares = 0;
    let longSquares = 0;
    if (mode.kind === "ranged") {
      const range = weaponRange(heroRangedWeapon()) || [80, 320];
      rangeSquares = range[0] / GRID_FEET;
      longSquares = range[1] / GRID_FEET;
    } else if (mode.kind === "flask") rangeSquares = mode.item.zap.range / GRID_FEET;
    else if (mode.kind === "melee") rangeSquares = heroReach();
    else if (mode.kind === "ability" && mode.tactic.target === "foe") rangeSquares = mode.tactic.range / GRID_FEET;
    if (rangeSquares) {
      for (let ty = b.y0; ty <= b.y1; ty += 1) for (let tx = b.x0; tx <= b.x1; tx += 1) {
        const gap = tileGap(origin, { tx, ty });
        if (gap === 0 || combatTerrain(tx, ty).blocked) continue;
        const inNormal = gap <= rangeSquares;
        const inLong = longSquares && gap <= longSquares;
        if (!inNormal && !inLong) continue;
        const [x, y] = tileRect(tx, ty, cam);
        ctx.fillStyle = inNormal ? "rgba(244,215,138,0.13)" : "rgba(232,96,76,0.1)";
        ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
      }
    }
    if (mode.kind === "ability" && (mode.tactic.target === "cone" || mode.tactic.target === "breath") && c.hover) {
      for (const tile of abilityTemplate(mode, c.hover)) {
        const [x, y] = tileRect(tile.tx, tile.ty, cam);
        ctx.fillStyle = `rgba(255,122,47,${0.28 + Math.sin(now / 160) * 0.06})`;
        ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
      }
    }
  }

  drawSpellZones(cam, now);
  if (mine && (c.mode?.kind === "spell" || c.mode?.kind === "sustain")) drawSpellTargeting(cam, now);

  // Rings under every fighter: gold for you, red for them, bright for whoever acts.
  ctx.save();
  ctx.globalAlpha = 0.25 + closeupFade() * 0.75;
  for (const fighter of c.fighters) {
    if (!fighterAlive(fighter) && !fighter.ent.falling) continue;
    const x = atX(fighter.ent, cam);
    const y = atY(fighter.ent, cam) + 14;
    const active = c.active === fighter && !c.resolved && c.turn !== "intro";
    const pulse = prefersReducedMotion ? 0.5 : 0.5 + Math.sin(now / 200) * 0.5;
    const ringColor = fighter.hero ? "#f4d78a" : fighter.ally ? "#8fd6a0" : "#e8604c";
    ctx.strokeStyle = colorWithAlpha(ringColor, active ? 0.6 + pulse * 0.4 : fighter.hero ? 0.45 : 0.38);
    ctx.lineWidth = active ? 3 : 1.6;
    ctx.beginPath();
    ctx.ellipse(x, y, active ? 19 + pulse * 2 : 16, active ? 8 + pulse : 6.5, 0, 0, TAU);
    ctx.stroke();
    if (!fighter.hero && c.enemy === fighter.ent && fighterAlive(fighter)) {
      // Target reticle.
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(prefersReducedMotion ? 0 : now / 900);
      ctx.strokeStyle = "rgba(255,120,96,0.9)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i += 1) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.arc(0, 0, 22, -0.35, 0.35);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (renderState && ambientFor(worldClock).dark > 0.3 && gameMode === "world" && !fighter.hero) {
      renderState.frameLights.push({ x, y: y - 24, r: 90, color: "#ffb27a", a: 0.55 });
    }
  }
  ctx.restore();
}

// Over everything: bars, projectiles, and arrows to whoever is out of view.
function drawCombatTop(cam, now) {
  const c = combatState;
  if (!c) return;
  drawSummons(cam, now);
  for (const proj of c.projectiles) drawProjectile(proj, cam);
  // In a close-up the names and bars get out of the way.
  const shown = closeupFade();
  if (shown <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = shown;

  // Health bars over every foe.
  for (const fighter of c.fighters) {
    if (!fighterAlive(fighter)) continue;
    const ent = fighter.ent;
    const x = atX(ent, cam);
    const y = atY(ent, cam) - 46;
    const ratio = fighter.hero ? player.hp / player.maxHp : ent.hp / ent.maxHp;
    ctx.fillStyle = "rgba(10,8,6,0.78)";
    ctx.fillRect(x - 17, y, 34, 6);
    ctx.fillStyle = fighter.hero || fighter.ally ? (ratio > 0.25 ? "#8fbf5c" : "#d75b47") : ratio > 0.5 ? "#d8604c" : "#a8322a";
    ctx.fillRect(x - 16, y + 1, 32 * clamp(ratio, 0, 1), 4);
    if (!fighter.hero && (c.hoverFoe === ent || c.enemy === ent)) {
      ctx.font = `700 11px ${SERIF}`;
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(15,8,4,0.9)";
      ctx.strokeText(`${ent.kind} · ${ent.hp}/${ent.maxHp}`, x, y - 5);
      ctx.fillStyle = "#ffe3d6";
      ctx.fillText(`${ent.kind} · ${ent.hp}/${ent.maxHp}`, x, y - 5);
    }
    if (fighter.surprised) {
      ctx.font = `700 12px ${SERIF}`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#f4d78a";
      ctx.fillText("zZ", x + 20, y - 2);
    }
  }
  drawStatusMarks(cam, now);
  drawEdgeMarks(cam);
  // A valid target pulses in targeting modes.
  if (playersTurn() && !c.busy && c.mode) {
    for (const fighter of (c.mode.kind === "spell" || c.mode.kind === "sustain") ? c.fighters.filter(fighterAlive) : aliveFoeFighters()) {
      if (!modeCanTarget(fighter)) continue;
      const x = atX(fighter.ent, cam);
      const y = atY(fighter.ent, cam) - 18;
      const pulse = prefersReducedMotion ? 0.6 : 0.5 + Math.sin(now / 150) * 0.5;
      ctx.strokeStyle = colorWithAlpha("#ffb08a", 0.4 + pulse * 0.5);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 24 + pulse * 3, 0, TAU);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function modeCanTarget(fighter) {
  const c = combatState;
  const mode = c.mode;
  const gap = fighterGap(c.heroF, fighter);
  if (mode.kind === "spell" || mode.kind === "sustain") return spellModeCanTarget(fighter);
  if (mode.kind === "melee") return heroInReach(fighter) || !!approachSquare(c.heroF, fighter, heroMoveBudget());
  if (mode.kind === "ranged") return gap * GRID_FEET <= (weaponRange(heroRangedWeapon()) || [80, 320])[1] && fightersSee(c.heroF, fighter);
  if (mode.kind === "flask") return gap * GRID_FEET <= mode.item.zap.range;
  if (mode.kind === "ability" && mode.tactic.target === "foe") return gap * GRID_FEET <= mode.tactic.range && fightersSee(c.heroF, fighter);
  return false;
}

function drawProjectile(proj, cam) {
  const at = projectilePoint(proj, proj.p);
  const ahead = projectilePoint(proj, Math.min(1, proj.p + 0.04));
  const angle = Math.atan2(atY(ahead, cam) - atY(at, cam), atX(ahead, cam) - atX(at, cam));
  const x = atX(at, cam);
  const y = atY(at, cam);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (proj.kind === "arrow") {
    if (proj.tip) fillCircle(8, 0, 8, colorWithAlpha(proj.tip, 0.45));
    strokeLine(-14, 0, 6, 0, "#5a3a22", 2);
    fillPolygon(proj.tip || "#d9d3bf", [6, -3], [12, 0], [6, 3]);
    strokeLine(-14, 0, -18, -3, "#e8dcc0", 1.5);
    strokeLine(-14, 0, -18, 3, "#e8dcc0", 1.5);
  } else if (proj.kind === "stone") {
    fillCircle(0, 0, 3, "#8f877a");
  } else if (proj.style && proj.style !== "bolt") {
    drawSpellProjectile(proj);
  } else {
    ctx.globalCompositeOperation = "lighter";
    fillCircle(0, 0, 11, colorWithAlpha(proj.color, 0.35));
    fillCircle(0, 0, 6, proj.color);
    fillCircle(0, 0, 3, proj.glow);
  }
  ctx.restore();
}

// Applied by the renderer around every actor in the fight.
function beginActorFx(ent, x, footY) {
  const fx = ent.cfx;
  if (!fx) return false;
  ctx.save();
  ctx.globalAlpha *= fx.alpha;
  const shift = toView(fx.ox, fx.oy);
  ctx.translate(shift.x, shift.y - (fx.lift || 0));
  if (fx.tilt || fx.duck) {
    ctx.translate(x, footY);
    if (fx.duck) ctx.scale(1 + fx.duck * 0.08, 1 - fx.duck * 0.3);
    ctx.rotate(fx.tilt || 0);
    ctx.translate(-x, -footY);
  }
  if (fx.flash > 0.02) ctx.filter = `brightness(${1 + fx.flash * 1.4}) sepia(${fx.flash}) saturate(${1 + fx.flash * 5}) hue-rotate(-${Math.round(fx.flash * 35)}deg)`;
  return true;
}

function endActorFx(applied) {
  if (applied) ctx.restore();
}
