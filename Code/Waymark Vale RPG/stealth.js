"use strict";
// Being seen: aggressive creatures watch a cone in front of them (drawn on the
// map) and charge when they spot you. Shift toggles sneaking: you crouch, move at
// half speed, and anyone who can see you has to beat your Stealth roll, which holds
// until you step to a new square. You can also open a fight from range.

// Who attacks on sight and who only fights when provoked (and can be talked round).
const WARY_FOES = new Set(["Poacher", "Cutpurse", "Stoneback Boar", "Wild Dog"]);
// Creatures that see well in the dark.
const DARK_SIGHTED = /Wolf|Hound|Goblin|Kobold|Skeleton|Ghoul|Wight|Corpse|Lurker|Dog/;
const KEEN_SENSES = /Wolf|Hound|Dog|Boar/;

const VISION = { range: 7, nightRange: 4, halfAngle: (50 * Math.PI) / 180, near: 1.6 };

const stealthState = { tick: 0, pending: null, grace: 0, conesAt: 0 };

function hostileIsWary(h) {
  return !!h && (h.wary ?? WARY_FOES.has(baseFoeKind(h.kind || "")));
}

function hostileIsAggressive(h) {
  return !!h && !h.defeated && !h.inCombat && !hostileIsWary(h) && h.hp > 0;
}

function facingAngle(facing) {
  return { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[facing] ?? Math.PI / 2;
}

function angleGap(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return Math.abs(d);
}

function visionRangeTiles(h) {
  if (gameMode === "dungeon") return DARK_SIGHTED.test(h.kind) ? 6 : 5;
  const dark = ambientFor(worldClock).dark > 0.45;
  if (dark && !DARK_SIGHTED.test(h.kind)) return VISION.nightRange;
  return VISION.range;
}

function watcherPerception(h) {
  const stats = typeof foeStats === "function" ? foeStats(h) : null;
  const wis = stats?.saves?.wis ?? 1;
  return 10 + wis + (KEEN_SENSES.test(h.kind) ? 3 : 0) + (typeof foeTierBonus === "function" ? foeTierBonus(h) : 0);
}

// Walls, buildings and solid terrain block sight; people and animals don't.
const SEE_THROUGH = new Set(["water", "lava", "cactus"]);

function sightBlockedAt(x, y) {
  if (gameMode === "dungeon") {
    if (!dungeonState) return true;
    return (dungeonState.tiles[Math.floor(y / TILE)]?.[Math.floor(x / TILE)] || "wall") === "wall";
  }
  const terrain = worldTerrainAt(x, y);
  if (BLOCKING_TERRAIN.has(terrain) && !SEE_THROUGH.has(terrain)) return true;
  const chunk = chunks.get(chunkKey(worldToChunk(x), worldToChunk(y)));
  for (const s of chunk?.structures || []) {
    if (x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h) return true;
  }
  return false;
}

function clearSight(ax, ay, bx, by, watcher) {
  const dist = Math.hypot(bx - ax, by - ay);
  const steps = Math.ceil(dist / 14);
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    if (sightBlockedAt(ax + (bx - ax) * t, ay + (by - ay) * t, watcher)) return false;
  }
  return true;
}

// Every creature that could be watching for you right now.
function watchers() {
  const list = [];
  if (gameMode === "dungeon" && dungeonState) {
    for (const h of dungeonState.hostiles) if (hostileIsAggressive(h)) list.push(h);
  } else if (gameMode === "world") {
    const pcx = worldToChunk(player.x);
    const pcy = worldToChunk(player.y);
    for (const key of visibleChunkKeys) {
      const chunk = chunks.get(key);
      if (!chunk || Math.abs(chunk.cx - pcx) > 1 || Math.abs(chunk.cy - pcy) > 1) continue;
      for (const h of chunk.hostiles || []) if (hostileIsAggressive(h)) list.push(h);
    }
  }
  return list.filter((h) => Math.hypot(h.x - player.x, h.y - player.y) < TILE * 14);
}

// Where a creature is looking: the way it faces, glancing side to side while it stands.
function updateLook(h, delta, now) {
  if (h.lookPhase === undefined) h.lookPhase = Math.random() * 10;
  if (gameMode === "dungeon" && !h.moving) {
    h.lookTimer = (h.lookTimer ?? 2 + Math.random() * 4) - delta;
    if (h.lookTimer <= 0) {
      h.facing = randomChoice(Math.random, ["up", "down", "left", "right"]);
      h.lookTimer = 3 + Math.random() * 4;
    }
  }
  const base = facingAngle(h.facing || "down");
  const scan = h.moving || prefersReducedMotion ? 0 : Math.sin(now / 1700 + h.lookPhase) * 0.45;
  const target = base + scan;
  if (h.lookAngle === undefined) h.lookAngle = target;
  let d = (target - h.lookAngle) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  h.lookAngle += d * Math.min(1, delta * 4);
}

function seesPoint(h, x, y) {
  const dx = x - h.x;
  const dy = y - h.y;
  const dist = Math.hypot(dx, dy);
  if (dist < TILE * VISION.near) return clearSight(h.x, h.y - 10, x, y - 10, h);
  if (dist > visionRangeTiles(h) * TILE) return false;
  if (angleGap(Math.atan2(dy, dx), h.lookAngle ?? facingAngle(h.facing)) > VISION.halfAngle) return false;
  return clearSight(h.x, h.y - 10, x, y - 10, h);
}

function playerTileKey() {
  return `${Math.floor(player.x / TILE)},${Math.floor(player.y / TILE)},${gameMode}`;
}

function stealthBlockedByUi() {
  return !!(combatState || activeNpc || activeSite || lootState || worldMapOpen || characterUiOpen || inventoryVisible || minigame || (gameMode === "tavern" && !room));
}

// Runs every frame outside a fight.
function updateStealth(delta, now = performance.now()) {
  if (gameMode === "tavern" || combatState) {
    player.seenBy = [];
    return;
  }
  stealthState.grace = Math.max(0, stealthState.grace - delta);
  const list = watchers();
  for (const h of list) updateLook(h, delta, now);
  stealthState.tick -= delta;
  if (stealthState.tick > 0) return;
  stealthState.tick = 0.1;
  // A new square means a new roll.
  const tile = playerTileKey();
  if (player.stealth && player.stealth.tile !== tile && !player.moving) player.stealth = null;
  const seeing = list.filter((h) => seesPoint(h, player.x, player.y));
  player.seenBy = seeing;
  updateSneakBadge(seeing);
  if (!seeing.length || stealthBlockedByUi() || stealthState.grace > 0 || stealthState.pending) return;
  if (player.moving && player.stealth) return; // finish the step before rolling again
  if (!player.sneaking) {
    spotHero(seeing[0]);
    return;
  }
  const dc = Math.max(...seeing.map(watcherPerception));
  if (!player.stealth || player.stealth.tile !== tile) {
    const result = rollD20("dex", dc, "Stealth (sneaking)", { skill: "stealth" });
    player.stealth = { tile, total: partyStealth(result.total, dc) };
  }
  const spotter = seeing.find((h) => player.stealth.total < watcherPerception(h));
  if (spotter) spotHero(spotter);
}

// Seen: it shouts and charges, and you're caught on the back foot.
function spotHero(h) {
  if (stealthState.pending || combatState) return;
  h.alerted = true;
  stealthState.pending = h;
  player.moving = false;
  player.x = player.targetX ?? player.x;
  player.y = player.targetY ?? player.y;
  fxFloat("!", "#ff5a46", h.x, h.y - 58, 34);
  combatSound?.("alert");
  logEvent("Spotted", `${h.kind} sees you${player.sneaking ? " through your cover" : ""} and charges!`);
  setTimeout(() => {
    stealthState.pending = null;
    if (!combatState && !h.defeated) startCombat(h, { alerted: true });
  }, 550);
}

// After a fight, a moment to get your bearings before anything else can spot you.
function stealthAfterCombat() {
  stealthState.grace = 3;
  player.stealth = null;
}

// Does it know you're there? If not, your first move is a surprise.
function hostileUnaware(h) {
  if (!h || h.alerted) return false;
  if (isPlainAnimal(h)) return !(h.alarm > 0);
  if (hostileIsWary(h)) return !seesPoint(h, player.x, player.y) || (player.sneaking && player.stealth && player.stealth.total >= watcherPerception(h));
  if (!seesPoint(h, player.x, player.y)) return true;
  return !!(player.sneaking && player.stealth && player.stealth.total >= watcherPerception(h));
}

// ---------------------------------------------------------------- Sneaking

function toggleSneak(force) {
  if (combatState) return;
  player.sneaking = force ?? !player.sneaking;
  player.stealth = null;
  logEvent("Stealth", player.sneaking ? "You drop low and move quietly." : "You stand up.");
  updateSneakBadge(player.seenBy || []);
}

function updateSneakBadge(seeing) {
  let badge = document.getElementById("sneakBadge");
  if (!badge) {
    badge = document.createElement("div");
    badge.id = "sneakBadge";
    badge.className = "sneak-badge hidden";
    document.body.append(badge);
  }
  if (!player.sneaking || combatState) {
    if (!badge.classList.contains("hidden")) badge.classList.add("hidden");
    return;
  }
  const watched = seeing.length > 0;
  const roll = player.stealth ? ` · Stealth ${player.stealth.total}` : "";
  const html = `<b>Sneaking</b><span>${watched ? `In view of ${seeing.length > 1 ? `${seeing.length} foes` : escapeHtml(seeing[0].kind)}${roll}` : "Unseen"}</span>`;
  if (badge.dataset.html !== html) {
    badge.dataset.html = html;
    badge.innerHTML = html;
  }
  badge.classList.toggle("watched", watched);
  badge.classList.remove("hidden");
}

// ---------------------------------------------------------------- Opening a fight

function heroRangedReachFeet() {
  return weaponRange(heroRangedWeapon())?.[1] || 0;
}

// Distance on the grid, the way a fight will measure it (diagonals are 5 ft).
function feetToTarget(h) {
  return tileGap({ tx: Math.floor(player.x / TILE), ty: Math.floor(player.y / TILE) }, { tx: Math.floor(h.x / TILE), ty: Math.floor(h.y / TILE) }) * GRID_FEET;
}

// Attack a creature you clicked: up close it's a melee opening, from afar a shot.
// Past a weapon's normal range the shot has disadvantage; past its long range there isn't one.
function engageHostile(h) {
  if (!h || h.defeated || combatState) return false;
  const dist = Math.hypot(h.x - player.x, h.y - player.y);
  const surprise = hostileUnaware(h);
  if (dist <= TILE * 2.3) {
    startCombat(h, surprise ? { surprise: true } : {});
    return true;
  }
  const reach = heroRangedReachFeet();
  const feet = feetToTarget(h);
  // With a blade in hand you go and use it. The bow comes out if you chose it, or if they're a long way off.
  if (!getEquippedItem("ranged") || (heroStance() === "melee" && !veryFar(feet / GRID_FEET))) {
    const near = feet <= 60 && clearSight(player.x, player.y - 10, h.x, h.y - 10, h);
    if (near) startCombat(h, surprise ? { surprise: true } : {});
    else showPrompt(`${h.kind} is ${feet} ft away. Get closer first${getEquippedItem("ranged") ? "" : ", or equip something that shoots"}.`);
    return near;
  }
  if (feet > reach) {
    const weapon = heroRangedWeapon();
    showPrompt(`Out of range: ${feet} ft away, and ${weapon.improvised ? "you can throw a stone" : `your ${weapon.name} reaches`} ${reach} ft at most.`);
    return false;
  }
  if (!clearSight(player.x, player.y - 10, h.x, h.y - 10, h)) {
    showPrompt("No clear shot from here.");
    return false;
  }
  startCombat(h, { ...(surprise ? { surprise: true } : {}), opening: { target: h, style: "ranged" } });
  return true;
}

// Nearest creature you could open on from where you stand.
function nearestEngageable() {
  const reach = heroRangedReachFeet();
  const maxDist = Math.max(TILE * 2.3, (reach / GRID_FEET) * TILE);
  const inDungeon = gameMode === "dungeon" && dungeonState;
  const pool = inDungeon ? dungeonState.hostiles : [...visibleChunkKeys].flatMap((key) => chunks.get(key)?.hostiles || []);
  const nearest = (list) => list
    .filter((h) => Math.abs(h.x - player.x) < visibleWidth() / 2 && Math.abs(h.y - player.y) < visibleHeight() / 2)
    .filter((h) => !h.defeated && !h.inCombat && Math.hypot(h.x - player.x, h.y - player.y) <= maxDist)
    .filter((h) => Math.hypot(h.x - player.x, h.y - player.y) <= TILE * 2.3 || clearSight(player.x, player.y - 10, h.x, h.y - 10, h))
    .sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0] || null;
  // Game counts as a target only when nothing dangerous is about.
  return nearest(pool) || (inDungeon ? null : nearest([...visibleChunkKeys].flatMap((key) => chunks.get(key)?.animals || []).filter(beastIsGame)));
}

// The hero's first turn after opening from range: loose the shot at once.
async function runOpeningShot(fight) {
  const opening = fight.options?.opening;
  if (!opening || fight.openingDone) return;
  fight.openingDone = true;
  const target = opening.target;
  if (!target || target.hp <= 0 || target.defeated) return;
  const fighter = fight.fighters.find((f) => f.ent === target);
  if (!fighter) return;
  setCombatTarget?.(target);
  const feet = fighterGap(fight.heroF, fighter) * GRID_FEET;
  const range = weaponRange(heroRangedWeapon());
  if (target.fled || feet > range[1] || !fightersSee(fight.heroF, fighter)) {
    fight.status = `${target.kind} moved before you could shoot.`;
    updateCombatPanel();
    return;
  }
  appendCombatLog(`You open with a shot at ${target.kind} from ${feet} ft${feet > range[0] ? " (long range: disadvantage)" : ""}.`);
  heroAct(() => heroWeaponAttack(target, opening.style || "ranged"));
}

// ---------------------------------------------------------------- Drawing the cones

function visionPolygon(h) {
  const range = visionRangeTiles(h) * TILE;
  const angle = h.lookAngle ?? facingAngle(h.facing);
  const key = `${Math.round(h.x)},${Math.round(h.y)},${Math.round(angle * 12)},${range}`;
  if (h.coneCache?.key === key) return h.coneCache.points;
  const points = [];
  const rays = 22;
  for (let i = 0; i <= rays; i += 1) {
    const a = angle - VISION.halfAngle + (2 * VISION.halfAngle * i) / rays;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    let reach = range;
    for (let d = 14; d <= range; d += 14) {
      if (sightBlockedAt(h.x + cos * d, h.y - 10 + sin * d, h)) {
        reach = d;
        break;
      }
    }
    points.push([cos * reach, sin * reach]);
  }
  h.coneCache = { key, points };
  return points;
}

function drawVisionCones(cam, now) {
  if (combatState || gameMode === "tavern") return;
  const seeing = player.seenBy || [];
  for (const h of watchers()) {
    const x = atX(h, cam);
    const y = atY(h, cam);
    if (x < -400 || y < -400 || x > visibleWidth() + 400 || y > visibleHeight() + 400) continue;
    const points = visionPolygon(h);
    const inView = seeing.includes(h);
    const hidden = inView && player.sneaking && player.stealth && player.stealth.total >= watcherPerception(h);
    const range = visionRangeTiles(h) * TILE;
    const pulse = prefersReducedMotion ? 0 : (Math.sin(now / 260) + 1) * 0.05;
    const [r, g, b] = hidden ? [240, 200, 80] : [230, 70, 50];
    const alpha = inView ? 0.34 + pulse : 0.2;
    const grad = ctx.createRadialGradient(x, y - 10, 4, x, y - 10, range);
    grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
    grad.addColorStop(1, `rgba(${r},${g},${b},${alpha * 0.4})`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, y - 10);
    for (const [px, py] of points) {
      const at = toView(px, py);
      ctx.lineTo(x + at.x, y - 10 + at.y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(${r},${g},${b},${inView ? 0.85 : 0.55})`;
    ctx.lineWidth = inView ? 1.6 : 1;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    // The near ring: too close and they notice whichever way they face.
    ctx.strokeStyle = `rgba(${r},${g},${b},0.22)`;
    ctx.beginPath();
    ctx.arc(x, y - 10, TILE * VISION.near, 0, TAU);
    ctx.stroke();
  }
}

// A wary creature shows it won't start anything: a small pale ring under it.
function drawWaryMarks(cam) {
  if (combatState || gameMode === "tavern") return;
  const pool = gameMode === "dungeon" && dungeonState ? dungeonState.hostiles : [...visibleChunkKeys].flatMap((key) => chunks.get(key)?.hostiles || []);
  for (const h of pool) {
    if (h.defeated || h.inCombat || !hostileIsWary(h)) continue;
    const x = atX(h, cam);
    const y = atY(h, cam) + 12;
    if (x < -40 || y < -40 || x > visibleWidth() + 40 || y > visibleHeight() + 40) continue;
    ctx.strokeStyle = "rgba(230,220,170,0.55)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.ellipse(x, y, 15, 6, 0, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

// A creature clicked on the map: a wary one close by can be talked to first.
function clickHostile(h) {
  if (!h || h.defeated || combatState) return;
  const near = Math.hypot(h.x - player.x, h.y - player.y) <= TILE * 2.3;
  if (near && hostileIsWary(h) && !h.alerted && !h.dummy && typeof promptWaryEncounter === "function") {
    promptWaryEncounter(h);
    return;
  }
  engageHostile(h);
}
