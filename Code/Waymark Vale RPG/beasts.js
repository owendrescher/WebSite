"use strict";
// Fences that keep things in, gates that swing open for people, and animals that
// behave like animals: they graze with their heads down, chew, swish their tails, lie
// down, drift together as a flock, scatter when you run at them, follow you if they're
// dogs, and settle down for the night.

// ---------------------------------------------------------------- Fences and gates

// Asked thousands of times over by anyone finding their way, so it's gathered once a frame.
const fencesNear = { at: -1, lists: new Map() };

function fenceRectsNear(tx, ty) {
  const cx = Math.floor(tx / CHUNK_TILES);
  const cy = Math.floor(ty / CHUNK_TILES);
  if (fencesNear.at !== lastTime) {
    fencesNear.at = lastTime;
    fencesNear.lists.clear();
  }
  const place = (cx + 8192) * 16384 + cy + 8192;
  const known = fencesNear.lists.get(place);
  if (known) return known;
  const out = [];
  for (let oy = -1; oy <= 1; oy += 1) for (let ox = -1; ox <= 1; ox += 1) {
    const chunk = chunks.get(chunkKey(cx + ox, cy + oy));
    if (!chunk) continue;
    for (const fence of chunk.lifeFences || []) if (!out.includes(fence)) out.push(fence);
    for (const pen of chunk.pens || []) if (!out.includes(pen)) out.push(pen);
  }
  fencesNear.lists.set(place, out);
  return out;
}

function fenceTiles(rect) {
  if (rect.tileBox) return rect.tileBox;
  const x0 = Math.round(rect.x / TILE);
  const y0 = Math.round(rect.y / TILE);
  rect.tileBox = { x0, y0, x1: x0 + Math.max(1, Math.round(rect.w / TILE)), y1: y0 + Math.max(1, Math.round(rect.h / TILE)) };
  return rect.tileBox;
}

function fenceOutsideClear(tx, ty) {
  const c = tileCenter(tx, ty);
  const chunk = chunks.get(chunkKey(worldToChunk(c.x), worldToChunk(c.y)));
  if (!chunk) return false;
  const terrain = chunk.tiles[ty - chunk.cy * CHUNK_TILES]?.[tx - chunk.cx * CHUNK_TILES];
  if (!terrain || !terrainIsWalkable(terrain) || terrain === "water") return false;
  if (chunk.propTiles?.has(tileKey(tx, ty))) return false;
  for (const s of chunk.structures || []) {
    if (c.x > s.x - 4 && c.x < s.x + s.w + 4 && c.y > s.y - 4 && c.y < s.y + s.h + 4) return false;
  }
  return true;
}

// Which side the gate is on, and which tile along that side.
function gateOf(rect) {
  if (rect.gateInfo) return rect.gateInfo;
  const { x0, y0, x1, y1 } = fenceTiles(rect);
  const midX = x0 + Math.floor((x1 - x0) / 2);
  const midY = y0 + Math.floor((y1 - y0) / 2);
  const sides = {
    down: { side: "down", t: midX, outside: [midX, y1], inside: [midX, y1 - 1] },
    up: { side: "up", t: midX, outside: [midX, y0 - 1], inside: [midX, y0] },
    left: { side: "left", t: midY, outside: [x0 - 1, midY], inside: [x0, midY] },
    right: { side: "right", t: midY, outside: [x1, midY], inside: [x1 - 1, midY] },
  };
  let gate = null;
  if (rect.gate && sides[rect.gate]) gate = sides[rect.gate];
  else {
    const order = ["down", "left", "right", "up"];
    const start = Math.abs(x0 * 7 + y0 * 13) % 2; // tiles north and west of the Vale are negative
    gate = order.map((_, i) => sides[order[(i + start) % 4]]).find((g) => fenceOutsideClear(g.outside[0], g.outside[1])) || sides.down;
    // A pen beside unloaded land may find its gate later.
    if (!chunks.has(chunkKey(Math.floor(gate.outside[0] / CHUNK_TILES), Math.floor(gate.outside[1] / CHUNK_TILES)))) return gate;
  }
  rect.gateInfo = gate;
  return gate;
}

// Is there a fence between two neighbouring tiles? Gates let people through, unless
// `closed` (animals, and anyone just wandering).
function fenceBetweenTiles(ax, ay, bx, by, options = {}) {
  if (ax === bx && ay === by) return false;
  const horizontal = ay === by;
  for (const rect of fenceRectsNear(ax, ay)) {
    const { x0, y0, x1, y1 } = fenceTiles(rect);
    if (horizontal) {
      const X = Math.max(ax, bx);
      if ((X !== x0 && X !== x1) || ay < y0 || ay >= y1) continue;
      const side = X === x0 ? "left" : "right";
      const gate = gateOf(rect);
      if (!options.closed && gate.side === side && gate.t === ay) continue;
      return true;
    }
    const Y = Math.max(ay, by);
    if ((Y !== y0 && Y !== y1) || ax < x0 || ax >= x1) continue;
    const side = Y === y0 ? "up" : "down";
    const gate = gateOf(rect);
    if (!options.closed && gate.side === side && gate.t === ax) continue;
    return true;
  }
  return false;
}

function someoneAtTile(tx, ty, chunk) {
  const near = (x, y) => Math.abs(x - (tx * TILE + TILE / 2)) < TILE * 0.75 && Math.abs(y - (ty * TILE + TILE / 2)) < TILE * 0.75;
  if (gameMode === "world" && near(player.x, player.y)) return true;
  if (typeof party === "function" && party().some((comp) => comp.x !== undefined && near(comp.x, comp.y))) return true;
  if (chunk) for (const npc of chunk.npcs) if (near(npc.x, npc.y)) return true;
  return false;
}

function updateGate(rect, now) {
  const gate = gateOf(rect);
  const dt = Math.min(0.1, Math.max(0, (now - (rect.gateNow || now)) / 1000));
  rect.gateNow = now;
  const chunk = chunks.get(chunkKey(Math.floor(gate.inside[0] / CHUNK_TILES), Math.floor(gate.inside[1] / CHUNK_TILES)));
  const want = someoneAtTile(gate.inside[0], gate.inside[1], chunk) || someoneAtTile(gate.outside[0], gate.outside[1], chunk) ? 1 : 0;
  const open = rect.gateOpen || 0;
  rect.gateOpen = want > open ? Math.min(1, open + dt * 3.5) : Math.max(0, open - dt * 1.6);
  return gate;
}

// One fence round a rectangle, with a gate that swings inward.
function drawFenceRect(rect, cam, detail, colors, now) {
  const x = atX(rect, cam);
  const y = atY(rect, cam);
  const w = rect.w;
  const h = rect.h;
  const gate = updateGate(rect, now);
  const { x0, y0 } = fenceTiles(rect);
  const gx = (gate.t - x0) * TILE;
  const gy = (gate.t - y0) * TILE;
  const railH = (ax, bx, yy) => {
    strokeLine(x + ax, yy - 7, x + bx, yy - 7, colors.rail, 2);
    strokeLine(x + ax, yy - 2, x + bx, yy - 2, colors.rail2, 2);
  };
  const railV = (xx, ay, by) => {
    strokeLine(xx, y + ay - 4, xx, y + by - 4, colors.rail2, 2);
  };
  const side = (name, horizontal, at) => {
    const g = gate.side === name;
    if (horizontal) {
      if (g) {
        if (gx > 0) railH(0, gx, at);
        if (gx + TILE < w) railH(gx + TILE, w, at);
      } else railH(0, w, at);
    } else if (g) {
      if (gy > 0) railV(at, 0, gy);
      if (gy + TILE < h) railV(at, gy + TILE, h);
    } else railV(at, 0, h);
  };
  side("up", true, y);
  side("down", true, y + h);
  side("left", false, x);
  side("right", false, x + w);
  // The gate leaf, swinging into the enclosure as someone comes through.
  const a = (rect.gateOpen || 0) * Math.PI * 0.45;
  const leaf = colors.gate;
  if (gate.side === "up" || gate.side === "down") {
    const hy = gate.side === "up" ? y : y + h;
    const inward = gate.side === "up" ? 1 : -1;
    const hx = x + gx;
    const ex = hx + Math.cos(a) * TILE;
    const ey = hy + Math.sin(a) * TILE * 0.55 * inward;
    for (const lift of [7, 2]) strokeLine(hx, hy - lift, ex, ey - lift, leaf, 2);
    strokeLine(hx, hy - 2, ex, ey - 7, leaf, 1.4);
    if (detail > 0) {
      ctx.fillStyle = colors.post;
      ctx.fillRect(ex - 1.5, ey - 10, 3, 10);
    }
  } else {
    const vx = gate.side === "left" ? x : x + w;
    const inward = gate.side === "left" ? 1 : -1;
    const hy = y + gy;
    const ex = vx + Math.sin(a) * TILE * 0.9 * inward;
    const ey = hy + Math.cos(a) * TILE;
    strokeLine(vx, hy - 4, ex, ey - 4, leaf, 2);
    strokeLine(vx, hy - 8, ex, ey - 8, leaf, 1.4);
  }
  if (detail < 1) return;
  ctx.fillStyle = colors.post;
  for (let px = 0; px <= w; px += TILE) {
    ctx.fillRect(x + px - 2, y - 12, 4, 13);
    ctx.fillRect(x + px - 2, y + h - 12, 4, 13);
  }
  for (let py = TILE; py < h; py += TILE) {
    ctx.fillRect(x - 2, y + py - 12, 4, 13);
    ctx.fillRect(x + w - 2, y + py - 12, 4, 13);
  }
}

{
  drawFieldFence = function drawFieldFenceWithGate(fence, cam, detail = 2) {
    drawFenceRect(fence, cam, detail, { rail: "#8d6c43", rail2: "#8d6c43", post: "#5e4427", gate: "#a07d50" }, performance.now());
  };
  drawPen = function drawPenWithGate(pen, cam, detail = 2) {
    drawFenceRect(pen, cam, detail, { rail: "#8d6c43", rail2: "#7a5b36", post: "#5e4427", gate: "#a07d50" }, performance.now());
  };
}

// ---------------------------------------------------------------- How each animal lives

const BEASTS = {
  chicken: { speed: 62, run: 150, flee: 2.4, roam: 2.5, states: { peck: 5, walk: 4, look: 1.4, scratch: 2.5 } },
  raven: { speed: 44, run: 160, flee: 3.5, roam: 5, states: { peck: 4, walk: 3, look: 2 } },
  cat: { speed: 38, run: 120, flee: 0, roam: 4, states: { walk: 2.5, sit: 4, groom: 2.5, lie: 3 } },
  dog: { speed: 58, run: 115, follow: true, roam: 4, states: { walk: 3, sniff: 3, sit: 3, lie: 2 } },
  sheep: { speed: 30, run: 80, flee: 1.6, flock: 0.7, roam: 3, states: { graze: 7, walk: 2, look: 1, lie: 2 } },
  goat: { speed: 38, run: 95, flock: 0.45, roam: 3, states: { graze: 5, walk: 3, look: 2, lie: 1.5 } },
  cow: { speed: 24, run: 50, flock: 0.4, roam: 3, states: { graze: 7, walk: 1.5, look: 1, lie: 3 } },
  horse: { speed: 34, run: 105, flock: 0.25, roam: 3, states: { graze: 6, walk: 2, look: 2, toss: 1 } },
  pig: { speed: 28, run: 70, roam: 3, states: { root: 6, walk: 2, lie: 3 } },
  deer: { speed: 40, run: 175, flee: 5, roam: 6, states: { graze: 5, walk: 2, look: 3 } },
};

const BEAST_TIMES = {
  graze: [4, 10], peck: [1.8, 4.5], scratch: [1.2, 2.6], look: [1.2, 3], lie: [10, 26], sit: [4, 10],
  groom: [3, 6], sniff: [1.6, 3.4], root: [3, 8], toss: [0.8, 1.2], sleep: [20, 40], idle: [1, 3],
};

function beastRand(range) {
  return range[0] + Math.random() * (range[1] - range[0]);
}

function beastDark() {
  return gameMode === "world" ? ambientFor(worldClock).dark : 0;
}

function beastCanStand(a, tx, ty) {
  const c = tileCenter(tx, ty);
  if (a.pen) {
    const inside = c.x > a.pen.x + TILE * 0.5 && c.x < a.pen.x + a.pen.w - TILE * 0.5 && c.y > a.pen.y + TILE * 0.5 && c.y < a.pen.y + a.pen.h - TILE * 0.5;
    if (!inside) return false;
  } else if (a.anchorX !== undefined && Math.hypot(c.x - a.anchorX, c.y - a.anchorY) > (BEASTS[a.type]?.roam || 3) * TILE + 1) {
    return false;
  }
  if (Math.abs(player.x - c.x) < TILE * 0.9 && Math.abs(player.y - c.y) < TILE * 0.9) return false;
  if (Math.abs((player.targetX ?? player.x) - c.x) < TILE * 0.9 && Math.abs((player.targetY ?? player.y) - c.y) < TILE * 0.9) return false;
  return !isBlocked(c.x, c.y, { ignore: a, ignoreNpcs: false });
}

// How much room an animal takes up, side-on: half its length and half its depth.
function beastBody(a) {
  const v = animalTypes[a.type] || {};
  const s = v.size || 1;
  if (a.type === "chicken" || a.type === "raven") return { hx: 9 * s + 3, hy: 6 * s + 3 };
  return { hx: 14 * s * (v.long || 1) + 3, hy: 6 * s + 5 };
}

// No two animals stand in each other: checked against where everyone is, or is going.
function beastSpotFree(a, x, y) {
  const me = beastBody(a);
  const cx = worldToChunk(x);
  const cy = worldToChunk(y);
  for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
    const chunk = chunks.get(chunkKey(cx + dx, cy + dy));
    for (const o of chunk?.animals || []) {
      if (o === a || o.defeated || o.dead) continue;
      const b = beastBody(o);
      const ox = o.moving ? o.targetX : o.x;
      const oy = o.moving ? o.targetY : o.y;
      if (Math.abs(x - ox) < me.hx + b.hx && Math.abs(y - oy) < me.hy + b.hy) return false;
    }
  }
  return true;
}

function beastGo(a, x, y, speed, state = "walk") {
  a.fromX = a.x;
  a.fromY = a.y;
  a.targetX = x;
  a.targetY = y;
  a.moveProgress = 0;
  a.moveDur = Math.max(0.25, Math.hypot(x - a.x, y - a.y) / speed);
  a.moving = true;
  a.state = state;
  a.stateAge = 0;
  a.pace = speed;
  const dx = x - a.x;
  const dy = y - a.y;
  if (Math.abs(dx) > 2 || Math.abs(dy) < 2) a.facing = dx < 0 ? "left" : "right";
  else a.facing = dy < 0 ? "up" : "down";
  a.jxTo = 0;
  a.jyTo = 0;
  return true;
}

// A straight walk of up to `steps` tiles in one direction, stopping short of trouble.
function beastWalk(a, dir, steps, speed, state = "walk") {
  if (a.pen) {
    const v = directionVectors[dir];
    return beastPenGo(a, a.x + v.x * TILE * steps, a.y + v.y * TILE * steps, TILE * 0.8, speed, state);
  }
  const v = directionVectors[dir];
  let tx = Math.floor(a.x / TILE);
  let ty = Math.floor(a.y / TILE);
  const stops = [];
  for (let i = 0; i < steps; i += 1) {
    const nx = tx + v.x;
    const ny = ty + v.y;
    if (fenceBetweenTiles(tx, ty, nx, ny, { closed: true }) || !beastCanStand(a, nx, ny)) break;
    tx = nx;
    ty = ny;
    stops.push(tileCenter(tx, ty));
  }
  // Furthest first; not quite on the tile centre, since a herd shouldn't stand on a grid.
  for (let i = stops.length - 1; i >= 0; i -= 1) {
    const to = stops[i];
    const jx = (Math.random() - 0.5) * 12;
    const jy = (Math.random() - 0.5) * 8;
    if (beastSpotFree(a, to.x + jx, to.y + jy)) return beastGo(a, to.x + jx, to.y + jy, speed, state);
    if (beastSpotFree(a, to.x, to.y)) return beastGo(a, to.x, to.y, speed, state);
  }
  return false;
}

// Penned animals aren't held to the tiles: anywhere inside the rails with room to stand.
function beastPenRoom(a) {
  const pen = a.pen;
  const b = beastBody(a);
  const x0 = pen.x + b.hx + 4;
  const x1 = pen.x + pen.w - b.hx - 4;
  const y0 = pen.y + 12;
  const y1 = pen.y + pen.h - 24;
  return {
    x0: x0 <= x1 ? x0 : pen.x + pen.w / 2, x1: x0 <= x1 ? x1 : pen.x + pen.w / 2,
    y0: y0 <= y1 ? y0 : pen.y + pen.h / 2, y1: y0 <= y1 ? y1 : pen.y + pen.h / 2,
  };
}

function beastPenGo(a, aimX, aimY, spread, speed, state = "walk") {
  const room = beastPenRoom(a);
  for (let i = 0; i < 12; i += 1) {
    const r = spread * Math.sqrt(Math.random());
    const ang = Math.random() * TAU;
    const x = clamp(aimX + Math.cos(ang) * r, room.x0, room.x1);
    const y = clamp(aimY + Math.sin(ang) * r * 0.7, room.y0, room.y1);
    if (Math.hypot(x - a.x, y - a.y) < 8) continue;
    if (Math.hypot(player.x - x, player.y - y) < TILE * 0.9) continue;
    if (!beastSpotFree(a, x, y) || isBlocked(x, y, { ignore: a, ignoreAnimals: true })) continue;
    return beastGo(a, x, y, speed, state);
  }
  return false;
}

function beastDirToward(a, x, y) {
  const dx = x - a.x;
  const dy = y - a.y;
  if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? "left" : "right";
  return dy < 0 ? "up" : "down";
}

const BEAST_DIRS = ["up", "down", "left", "right"];

function beastWander(a, spec) {
  // Flock animals drift back towards the others.
  if (spec.flock && Math.random() < spec.flock) {
    let sx = 0;
    let sy = 0;
    let n = 0;
    const chunk = chunks.get(chunkKey(worldToChunk(a.x), worldToChunk(a.y)));
    for (const other of chunk?.animals || []) {
      if (other === a || other.type !== a.type || Math.hypot(other.x - a.x, other.y - a.y) > TILE * 6) continue;
      sx += other.x;
      sy += other.y;
      n += 1;
    }
    if (n && Math.hypot(sx / n - a.x, sy / n - a.y) > TILE * 1.6) {
      if (a.pen ? beastPenGo(a, sx / n, sy / n, TILE * 1.4, spec.speed) : beastWalk(a, beastDirToward(a, sx / n, sy / n), 1 + Math.floor(Math.random() * 2), spec.speed)) return true;
    }
  }
  if (a.pen) return beastPenGo(a, a.x, a.y, TILE * 2.6, spec.speed);
  const order = BEAST_DIRS.slice().sort(() => Math.random() - 0.5);
  for (const dir of order) if (beastWalk(a, dir, 1 + Math.floor(Math.random() * 3), spec.speed)) return true;
  return false;
}

function beastPickState(a, spec) {
  const dark = beastDark();
  if (dark > 0.55) {
    if (a.type === "chicken" || a.type === "raven") return "roost";
    if (a.type === "horse") return "doze";
    return "sleep";
  }
  const entries = Object.entries(spec.states);
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let r = Math.random() * total;
  for (const [state, w] of entries) {
    r -= w;
    if (r <= 0) return state;
  }
  return entries[0][0];
}

function beastSetState(a, state) {
  a.state = state;
  a.stateAge = 0;
  a.stateT = beastRand(BEAST_TIMES[state] || BEAST_TIMES.idle);
}

function beastNearCoop(a) {
  if (a.type !== "chicken" || a.anchorX === undefined || typeof propStock !== "function") return null;
  const chunk = chunks.get(chunkKey(worldToChunk(a.anchorX), worldToChunk(a.anchorY)));
  for (const prop of chunk?.lifeProps || []) {
    if (prop.kind === "coop" && Math.hypot(prop.x - a.anchorX, prop.y + TILE - a.anchorY) < TILE * 2 && (prop.demoStock ?? propStock(prop)) > 0) return prop;
  }
  return null;
}

function beastThink(a, delta) {
  const spec = BEASTS[a.type];
  a.stateAge = (a.stateAge || 0) + delta;
  if (wildlifeCaution(a, delta)) return;
  if (a.anchorX === undefined && !a.pen) {
    a.anchorX = a.x;
    a.anchorY = a.y;
  }
  if (a.moving) {
    a.moveProgress = Math.min(1, a.moveProgress + delta / (a.moveDur || 0.4));
    const t = a.moveProgress;
    const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const px = a.x;
    const py = a.y;
    a.x = a.fromX + (a.targetX - a.fromX) * e;
    a.y = a.fromY + (a.targetY - a.fromY) * e;
    a.gait = (a.gait || 0) + Math.hypot(a.x - px, a.y - py) / (7 * (animalTypes[a.type]?.size || 1));
    a.jx = (a.jx || 0) + ((a.jxTo || 0) - (a.jx || 0)) * Math.min(1, delta * 2);
    a.jy = (a.jy || 0) + ((a.jyTo || 0) - (a.jy || 0)) * Math.min(1, delta * 2);
    if (t >= 1) {
      a.x = a.targetX;
      a.y = a.targetY;
      a.moving = false;
      a.shuffle = false;
      if (a.after) {
        beastSetState(a, a.after.state);
        a.stateT = a.after.t;
        a.after = null;
      } else {
        beastSetState(a, a.state === "flee" ? "look" : a.state === "follow" ? (a.type === "dog" ? "sit" : "idle") : beastPickState(a, spec));
      }
    }
    return;
  }
  // Never stand in another animal: step off if someone's too close.
  a.roomCheck = (a.roomCheck || 0) - delta;
  if (a.roomCheck <= 0) {
    a.roomCheck = 0.5 + Math.random() * 0.6;
    if (!beastSpotFree(a, a.x, a.y)) {
      if (a.pen ? beastPenGo(a, a.x, a.y, TILE * 2, spec.speed * 0.8) : beastWander(a, spec)) return;
    }
  }
  // A grazer works along the grass a step at a time, head still down.
  if (a.state === "graze" && !a.grazeUp && Math.random() < delta * 0.18) {
    const side = a.facing === "left" ? -1 : 1;
    const x = a.x + side * (8 + Math.random() * 8);
    const y = a.y + (Math.random() - 0.5) * 6;
    const inPen = !a.pen || (() => { const r = beastPenRoom(a); return x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1; })();
    if (inPen && beastSpotFree(a, x, y) && !isBlocked(x, y, { ignore: a, ignoreAnimals: true })) {
      const left = a.stateT;
      beastGo(a, x, y, spec.speed * 0.3, "graze");
      a.facing = side < 0 ? "left" : "right";
      a.shuffle = true;
      a.after = { state: "graze", t: Math.max(1, left) };
      return;
    }
  }
  const dist = Math.hypot(player.x - a.x, player.y - a.y);
  const playerHurrying = player.moving && !player.sneaking;
  // Startle: run off from someone coming on fast.
  if (spec.flee && playerHurrying && dist < spec.flee * TILE && a.state !== "flee") {
    const away = beastDirToward(a, a.x * 2 - player.x, a.y * 2 - player.y);
    if (beastWalk(a, away, 2 + Math.floor(Math.random() * 2), spec.run, "flee")) return;
  }
  // Dogs come and see you.
  if (spec.follow && !a.pen && gameMode === "world" && dist < TILE * 5 && dist > TILE * 1.7 && beastDark() < 0.55 && Math.random() < delta * 1.5) {
    if (beastWalk(a, beastDirToward(a, player.x, player.y), 1, spec.run * 0.75, "follow")) return;
  }
  // Hens crowd round scattered grain.
  const coop = beastNearCoop(a);
  if (coop && a.state !== "peck" && Math.hypot(coop.x - a.x, coop.y + TILE - a.y) > TILE * 1.2) {
    if (beastWalk(a, beastDirToward(a, coop.x, coop.y + TILE), 1, spec.speed * 1.4, "walk")) return;
  }
  a.stateT = (a.stateT ?? 0) - delta;
  if (a.stateT > 0) return;
  // At night, head home to the coop or the middle of the pen and settle.
  if (beastDark() > 0.55) {
    const homeX = a.pen ? a.pen.x + a.pen.w / 2 : a.anchorX;
    const homeY = a.pen ? a.pen.y + a.pen.h / 2 : a.anchorY;
    if (Math.hypot(homeX - a.x, homeY - a.y) > TILE * 1.4) {
      if (a.pen ? beastPenGo(a, homeX, homeY, TILE * 1.3, spec.speed) : beastWalk(a, beastDirToward(a, homeX, homeY), 1, spec.speed)) return;
    }
  }
  const next = beastPickState(a, spec);
  if (next === "walk") {
    if (beastWander(a, spec)) return;
    beastSetState(a, "look");
    return;
  }
  beastSetState(a, next);
}

{
  const baseWander = updateActorWander;
  updateActorWander = function updateActorWanderWithBeasts(actor, delta, speed, options = {}) {
    if (gameMode === "world" && actor.type && BEASTS[actor.type] && (actor.wander !== false || beastIsWild(actor)) && !actor.inCombat && !actor.role) {
      beastThink(actor, delta);
      return;
    }
    baseWander(actor, delta, speed, options);
  };
}

// ---------------------------------------------------------------- Drawing them

function beastEase(a, field, target, dt, rate) {
  const v = a[field] || 0;
  a[field] = v + (target - v) * Math.min(1, dt * rate);
  return a[field];
}

{
  drawAnimal = function drawAnimalAlive(animal, cam, detail = actorDetailLevel()) {
    const visual = animalTypes[animal.type] || animalTypes.dog;
    const spec = ANIMAL_SPECS[animal.type];
    const now = performance.now();
    const t = now / 1000;
    const dt = Math.min(0.1, (now - (animal.drawnAt || now)) / 1000);
    animal.drawnAt = now;
    const seed = (animal.bob || 0) * 3.7;
    const state = animal.state || "idle";
    const age = animal.stateAge || 0;
    const scale = visual.size;
    const side = actorSide(animal);
    const x = atX(animal, cam) + (animal.jx || 0);
    const ground = atY(animal, cam) + 13 + (animal.jy || 0);
    const moving = !!animal.moving;
    groundShadow(x, ground, 15 * scale * (visual.long || 1));

    if (animal.type === "chicken" || animal.type === "raven") {
      const roost = beastEase(animal, "roostAmt", state === "roost" && !moving ? 1 : 0, dt, 2);
      let peck = 0;
      if (!moving && (state === "peck" || state === "scratch")) {
        const burst = Math.sin(age * 2.2 + seed) > -0.2;
        peck = burst ? Math.max(0, Math.sin(age * 11 + seed)) ** 3 : 0;
      } else if (!moving && state === "look") {
        peck = -0.25;
      }
      const hop = moving ? Math.abs(Math.sin(animal.gait || 0)) * (state === "flee" ? 4 : 1) : 0;
      const step = state === "scratch" && !moving ? age * 9 : animal.gait || 0;
      drawBird(x, ground - 8 - hop, side, scale * 1.15, animal.type, moving || state === "scratch", t * 2 + seed, detail, { peck, flap: state === "flee" && moving ? 1 : 0, step, roost });
      if (state === "scratch" && !moving && Math.random() < 0.03) wlBits(animal.x - side * 4, animal.y + 12, "#8a6a44", 2, 30, 30, 1.2);
      return;
    }
    if (!spec) return;
    const lying = !moving && (state === "lie" || state === "sleep") ? 1 : !moving && state === "sit" ? 0.45 : 0;
    const lie = beastEase(animal, "lieAmt", lying, dt, 1.6);
    // Grazing comes in spells: head down cropping the grass, then up a while to chew and
    // look about. Down there, every second or so, a short tug at a mouthful.
    const grazing = state === "graze" && (!moving || animal.shuffle);
    if (grazing) {
      animal.grazeT = (animal.grazeT ?? 1.5 + Math.random() * 2) - dt;
      if (animal.grazeT <= 0) {
        animal.grazeUp = !animal.grazeUp;
        animal.grazeT = animal.grazeUp ? 1.2 + Math.random() * 1.6 : 2.5 + Math.random() * 4.5;
      }
    } else {
      animal.grazeUp = false;
    }
    let nibble = 0;
    if (grazing && !animal.grazeUp) {
      animal.nibbleT = (animal.nibbleT ?? Math.random()) - dt;
      if (animal.nibbleT <= 0) {
        animal.nibbleAt = now;
        animal.nibbleT = 0.8 + Math.random() * 1.4;
      }
      const n = (now - (animal.nibbleAt || 0)) / 380;
      if (n >= 0 && n < 1) nibble = Math.sin(n * Math.PI);
    }
    const grazeWant = (grazing && !animal.grazeUp) || (!moving && (state === "root" || state === "sniff")) ? 1 : !moving && state === "groom" ? 0.45 : state === "doze" ? 0.3 : 0;
    const graze = beastEase(animal, "grazeAmt", grazeWant, dt, 2.2);
    const chewing = grazing && animal.grazeUp;

    // Tails hang still. Now and then a flick at a fly; a dog wags when it's glad of you.
    let tail = 0;
    const flickEvery = animal.type === "cow" || animal.type === "horse" ? [3, 8] : [6, 16];
    animal.tailT = (animal.tailT ?? Math.random() * flickEvery[1]) - dt;
    if (animal.tailT <= 0) {
      animal.tailAt = now;
      animal.tailT = flickEvery[0] + Math.random() * (flickEvery[1] - flickEvery[0]);
    }
    const f = (now - (animal.tailAt || -1e9)) / 650;
    const flick = f >= 0 && f < 1 ? Math.sin(f * Math.PI * 2) * Math.sin(f * Math.PI) : 0;
    if (animal.type === "dog") {
      const glad = (state === "follow" || state === "sit") && Math.hypot(player.x - animal.x, player.y - animal.y) < TILE * 3;
      tail = glad ? Math.sin(t * 11 + seed) * 0.55 : flick * 0.3;
    } else if (animal.type === "cat") {
      tail = state === "sit" || state === "groom" ? Math.sin(t * 0.7 + seed) * 0.25 : flick * 0.4;
    } else if (animal.type === "cow" || animal.type === "horse") {
      tail = flick * 0.7;
    } else if (animal.type === "sheep") {
      tail = 0;
    } else {
      tail = flick * 0.35;
    }
    const ear = Math.sin(t * 0.5 + seed * 2) > 0.985 ? Math.sin(t * 30) * 0.7 : 0;
    const perk = state === "look" || state === "flee" ? 1 : state === "toss" ? Math.sin(Math.min(1, age / 0.9) * Math.PI) * 1.6 : 0;
    const stride = moving ? Math.sin(animal.gait || 0) : 0;
    const legs = (spec.legs || 10) * scale;
    // A walking body rises a little over each stride; standing, it's still.
    const bob = moving ? Math.abs(Math.sin(animal.gait || 0)) * (animal.shuffle ? 0.3 : 0.6) * scale : 0;
    const y = ground - 1 - legs * (1 - lie * 0.82) - (spec.bodyHeight || 6) * scale * 0.55 - bob;
    drawQuadruped(x, y, side, scale, { ...spec, long: visual.long }, animal.shuffle ? stride * 0.5 : stride, detail, {
      gait: animal.gait || 0, lie, graze, tail, ear, perk, nibble,
      chew: chewing ? t * 5 + seed : 0,
      sleep: state === "sleep" || state === "doze",
    });
    // A pig rooting turns up the earth; a sleeper breathes Zs.
    if (state === "root" && !moving && Math.random() < 0.04) wlBits(animal.x + side * 18 * scale, animal.y + 10, "#6b4a2c", 2, 30, 30, 1.4);
    if (state === "sleep" && detail > 1 && Math.sin(t * 0.8 + seed) > 0.995 && typeof addParticle === "function" && !prefersReducedMotion) {
      addParticle({ type: "text", text: "z", color: "#e8e4d8", x: animal.x + side * 8, y: animal.y - 14, vx: 4, vy: -14, life: 1.4, size: 11 });
    }
  };
}
