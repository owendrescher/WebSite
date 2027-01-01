"use strict";
// The world. Everything here is worked out from the continent, the seed and the position,
// so any place can be rebuilt identically after it has been unloaded. Only what
// the player changes is remembered (see worldMemory and the save code at the end).

const CELL_CHUNKS = 12;
const CELL_SIZE = CHUNK_SIZE * CELL_CHUNKS;
const MEMO_LIMIT = 30000;
const UNLOAD_MARGIN = 2;

const RANK_LABELS = { hamlet: "Hamlet", village: "Village", town: "Town", city: "City" };
const RANK_RADIUS = { hamlet: 15, village: 24, town: 34, city: 50 };

const worldMemo = {
  nodes: new Map(),
  flow: new Map(),
  segments: new Map(),
  candidates: new Map(),
  cities: new Map(),
  settlements: new Map(),
  edges: new Map(),
  routes: new Map(),
  models: new Map(),
  scopes: new Map(),
  biomes: new Map(),
};

let worldMemory = freshWorldMemory();
let lastScope = null;
let skillSitesDirty = false;
let currentSign = null;
let currentBoardKey = "";
let tavernKeeperFirstName = "Mara";
let starterSites = [];
let sceneSites = [];
const MARA_APPEARANCE = tavernkeeper.appearance;

function freshWorldMemory() {
  return { npcs: {}, defeated: {}, sites: {}, chests: {}, boards: {}, seen: {}, recruited: {} };
}

function clearWorldMemos() {
  for (const memo of Object.values(worldMemo)) memo.clear();
  lastScope = null;
}

function capMemo(memo, limit = MEMO_LIMIT) {
  if (memo.size <= limit) return;
  // The oldest third goes. Emptying it all would mean working out the land around you again at once.
  let spare = Math.ceil(memo.size / 3);
  for (const key of memo.keys()) {
    if (spare-- <= 0) break;
    memo.delete(key);
  }
}

function worldRandom(...parts) {
  return mulberry32(hashString(`${worldSeed}:${parts.join(":")}`));
}

function worldRoll(...parts) {
  return worldRandom(...parts)();
}

const RIVER_NAME_A = ["Aster", "Reed", "Silver", "Black", "Willow", "Cold", "Stone", "Alder", "Heron", "Moss", "Grey", "Long"];
const RIVER_NAME_B = ["Run", "water", "beck", "brook", " River", "burn", "flow", "wash"];

// ------------------------------------------------------------------ Settlements

const NAME_START = ["Thorn", "Ash", "Bram", "Elder", "Wren", "Hazel", "Oak", "Marl", "Fen", "Rook", "Sorrel", "Wick", "Harrow", "Linden", "Cross", "Tarn", "Dun", "Gold", "Red", "White", "Bell", "Kettle", "Lark", "Otter", "Stag", "Wolf", "Crow", "Barley", "Honey", "Salt", "Winter", "Summer", "Dawn", "Ember", "Frost", "Holly", "Ivy", "Maple", "Pine", "Bryn"];
const NAME_END = {
  river: ["ford", "bridge", "wick", "mouth", "water", "bank", "weir", "mere"],
  mining: ["delve", "hold", "shaft", "crag", "forge", "tor", "gate", "peak"],
  forest: ["wood", "glade", "hollow", "shaw", "grove", "holt", "dell", "stead"],
  farming: ["field", "stead", "ton", "ham", "ley", "worth", "acre", "barrow"],
};
const INN_A = ["Gilded", "Crooked", "Merry", "Drowsy", "Silver", "Red", "Laughing", "Old", "Copper", "Wandering", "Three", "Blind"];
const INN_B = ["Goose", "Lantern", "Stag", "Kettle", "Boar", "Tankard", "Crown", "Otter", "Anvil", "Mule", "Crows", "Fiddler"];

function settlementAtCell(gx, gy) {
  return getWorldNet().cells.get(`${gx},${gy}`) || null;
}

function valeGates() {
  return {
    north: { x: 0, y: -45 * TILE },
    south: { x: 0, y: 39 * TILE },
    west: { x: -39 * TILE, y: 0 },
    east: { x: 39 * TILE, y: 0 },
  };
}

function worldCellOf(value) {
  return Math.floor(value / CELL_SIZE + 0.5);
}

function settlementsAround(gx, gy, radius) {
  const list = [];
  for (const settlement of getWorldNet().list) {
    if (Math.abs(settlement.gx - gx) <= radius && Math.abs(settlement.gy - gy) <= radius) list.push(settlement);
  }
  return list;
}

function nearestSettlement(x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const settlement of getWorldNet().list) {
    const distance = Math.hypot(settlement.x - x, settlement.y - y) - settlement.radius * TILE;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = settlement;
    }
  }
  return best;
}

function settlementTouchesChunk(settlement, cx, cy) {
  const margin = (settlement.radius + 3) * TILE;
  const left = cx * CHUNK_SIZE;
  const top = cy * CHUNK_SIZE;
  return settlement.x + margin > left && settlement.x - margin < left + CHUNK_SIZE
    && settlement.y + margin > top && settlement.y - margin < top + CHUNK_SIZE;
}

// Whether a point is inside the settled ground, where trees and rocks are cleared.
function insideFootprint(settlement, x, y, slack = 0) {
  const dx = Math.abs(x - settlement.x);
  const dy = Math.abs(y - settlement.y);
  const radius = (settlement.radius + slack) * TILE;
  if (settlement.rank === "city") return Math.max(dx, dy) < radius;
  return Math.hypot(dx, dy) < radius * (0.92 + fractalNoise(x * 0.009, y * 0.009, noiseKey("footprint")) * 0.16);
}

// ------------------------------------------------------------------ Roads
// Settlements are joined when no third one lies closer to both of them, which
// keeps the whole network connected without roads running side by side.

function settlementEdges(settlement) {
  return getWorldNet().edges.get(settlement) || [];
}

function gateToward(settlement, target) {
  const dx = target.x - settlement.x;
  const dy = target.y - settlement.y;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "east" : "west";
  return dy > 0 ? "south" : "north";
}

function usedGates(settlement) {
  return [...new Set(settlementEdges(settlement).map((other) => gateToward(settlement, other)))];
}

const GATE_VECTOR = { north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0] };

function pushRoadLeg(segments, from, to, name, horizontalFirst) {
  const corner = horizontalFirst ? { x: to.x, y: from.y } : { x: from.x, y: to.y };
  for (const [a, b] of [[from, corner], [corner, to]]) {
    if (a.x === b.x && a.y === b.y) continue;
    segments.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, orientation: a.y === b.y ? "horizontal" : "vertical", name });
  }
}

function roadRoute(a, b) {
  const [first, second] = a.id < b.id ? [a, b] : [b, a];
  const key = `${first.id}|${second.id}`;
  let route = worldMemo.routes.get(key);
  if (route) return route;
  const random = worldRandom("road", key);
  const gateA = gateToward(first, second);
  const gateB = gateToward(second, first);
  const startPoint = first.gates[gateA];
  const endPoint = second.gates[gateB];
  const lead = TILE * 5;
  const start = { x: startPoint.x + GATE_VECTOR[gateA][0] * lead, y: startPoint.y + GATE_VECTOR[gateA][1] * lead };
  const end = { x: endPoint.x + GATE_VECTOR[gateB][0] * lead, y: endPoint.y + GATE_VECTOR[gateB][1] * lead };
  const name = `${first.name} to ${second.name} Road`;
  const segments = [];
  pushRoadLeg(segments, startPoint, start, name, true);
  const span = Math.hypot(end.x - start.x, end.y - start.y);
  const steps = Math.max(1, Math.round(span / (CHUNK_SIZE * 2.5)));
  let previous = start;
  const horizontalMostly = Math.abs(end.x - start.x) > Math.abs(end.y - start.y);
  for (let step = 1; step <= steps; step += 1) {
    const t = step / steps;
    let next = { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t };
    if (step < steps) {
      const wander = (random() - 0.5) * CHUNK_SIZE * 0.9;
      if (horizontalMostly) next.y += wander;
      else next.x += wander;
      next = { x: Math.round(next.x / TILE) * TILE, y: Math.round(next.y / TILE) * TILE };
    } else {
      next = end;
    }
    pushRoadLeg(segments, previous, next, name, horizontalMostly);
    previous = next;
  }
  pushRoadLeg(segments, end, endPoint, name, true);
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const segment of segments) {
    segment.routeKey = key;
    left = Math.min(left, segment.x1, segment.x2);
    right = Math.max(right, segment.x1, segment.x2);
    top = Math.min(top, segment.y1, segment.y2);
    bottom = Math.max(bottom, segment.y1, segment.y2);
  }
  route = { key, segments, left, top, right, bottom };
  capMemo(worldMemo.routes);
  worldMemo.routes.set(key, route);
  return route;
}

// ------------------------------------------------------------------ Chunk scopes
// Everything that can affect one chunk's tiles, gathered once.

function chunkScope(cx, cy) {
  if (lastScope && lastScope.cx === cx && lastScope.cy === cy) return lastScope;
  const key = `${cx},${cy}`;
  let scope = worldMemo.scopes.get(key);
  if (!scope) {
    scope = buildChunkScope(cx, cy);
    capMemo(worldMemo.scopes, 900);
    worldMemo.scopes.set(key, scope);
  }
  lastScope = scope;
  return scope;
}

function buildChunkScope(cx, cy) {
  const left = cx * CHUNK_SIZE;
  const top = cy * CHUNK_SIZE;
  const right = left + CHUNK_SIZE;
  const bottom = top + CHUNK_SIZE;
  const rivers = riverSegmentsNear(left, top, right, bottom).filter((segment) => {
    const reach = segment.width * 2 + TILE;
    return Math.max(segment.x1, segment.x2) >= left - reach && Math.min(segment.x1, segment.x2) <= right + reach
      && Math.max(segment.y1, segment.y2) >= top - reach && Math.min(segment.y1, segment.y2) <= bottom + reach;
  });
  const lakes = getContinent().lakes.filter((lake) => lake.x + lake.r * 1.8 > left && lake.x - lake.r * 1.8 < right
    && lake.y + lake.r * 1.8 > top && lake.y - lake.r * 1.8 < bottom);
  const settlements = getWorldNet().list.filter((settlement) => settlementTouchesChunk(settlement, cx, cy));
  const margin = TILE * 3;
  const roads = roadSegmentsNear(left - margin, top - margin, right + margin, bottom + margin).filter((segment) =>
    Math.max(segment.x1, segment.x2) >= left - margin && Math.min(segment.x1, segment.x2) <= right + margin
    && Math.max(segment.y1, segment.y2) >= top - margin && Math.min(segment.y1, segment.y2) <= bottom + margin);
  return { cx, cy, rivers, lakes, settlements, roads };
}

function nearestRoadInfo(x, y) {
  return nearestSegmentInfo(x, y, chunkScope(worldToChunk(x), worldToChunk(y)).roads);
}

function nearestRiverInfo(x, y) {
  return nearestSegmentInfo(x, y, chunkScope(worldToChunk(x), worldToChunk(y)).rivers);
}

function brookIsTamed(x, y, scope) {
  for (const settlement of scope.settlements) {
    if (Math.hypot(settlement.x - x, settlement.y - y) < ((settlement.radius || 20) + 4) * TILE) return true;
  }
  return Math.hypot(x, y) < TILE * 40;
}

function waterBandAt(x, y) {
  const sea = seaBandAt(x, y);
  if (sea === "water" || sea === "shallow") return sea;
  const scope = chunkScope(worldToChunk(x), worldToChunk(y));
  let band = sea;
  for (const lake of scope.lakes) {
    const distance = Math.hypot(lake.x - x, lake.y - y);
    if (distance > lake.r * 1.8) continue;
    const radius = lake.r * (0.82 + fractalNoise(x * 0.006, y * 0.006, lake.seed) * 0.36);
    if (distance < radius) return "water";
    if (distance < radius * 1.18) band = "shallow";
    else if (distance < radius * 1.45 && !band) band = "bank";
  }
  if (scope.rivers.length === 0) return band;
  const info = nearestSegmentInfo(x, y, scope.rivers);
  if (!info.segment) return band;
  const width = info.segment.width;
  // A brook has a channel of real water down its middle: too deep to wade, narrow
  // enough to leap. In town it's kept shallow, and roads bridge it. At least just
  // over half a tile either side, so the tiles on the line never leave a gap to
  // step through, and never more than two tiles across.
  if (info.segment.brook && info.distance < Math.max(width * 0.5, TILE * 0.55) && !brookIsTamed(x, y, scope)) return "water";
  if (info.distance < width * 0.76) {
    const ford = info.segment.ford;
    if (!info.segment.deep || (ford && Math.hypot(ford.x - x, ford.y - y) < TILE * 3.4)) return "shallow";
    return "water";
  }
  if (info.distance < width * 1.1) return "shallow";
  if (info.distance < width * 1.85 && (!band || band === "beach")) return "bank";
  return band;
}

// ------------------------------------------------------------------ Settlement plans

function settlementModel(settlement) {
  return worldMemo.models.get(settlement.id) || runSteps(settlementSteps(settlement));
}

function runSteps(steps) {
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
  }
}

// A town, worked out a building at a time, so that the ones ahead can be ready before you are.
function* settlementSteps(settlement) {
  const plan = settlement.vale ? undefined : yield* planSettlementSteps(settlement);
  yield;
  const known = worldMemo.models.get(settlement.id);
  if (known) return known;
  const model = settlement.vale ? buildVillageModel(worldSeed) : buildVillageModel(worldSeed, plan);
  model.settlement = settlement;
  model.rankLabel = RANK_LABELS[settlement.rank];
  capMemo(worldMemo.models, 60);
  worldMemo.models.set(settlement.id, model);
  return model;
}

function surfaceTileAt(x, y) {
  const scope = chunkScope(worldToChunk(x), worldToChunk(y));
  for (const settlement of scope.settlements) {
    const tile = settlementModel(settlement).surfaceTiles.get(tileKeyFromWorld(x, y));
    if (tile) return tile;
  }
  return null;
}

function villageTerrainOverride(wx, wy) {
  return surfaceTileAt(wx, wy);
}

function chunkContainsVillage(cx, cy) {
  return chunkScope(cx, cy).settlements.length > 0;
}

function settlementOfChunk(cx, cy) {
  const scope = chunkScope(cx, cy);
  const wx = cx * CHUNK_SIZE + CHUNK_SIZE / 2;
  const wy = cy * CHUNK_SIZE + CHUNK_SIZE / 2;
  let best = null;
  let bestDistance = Infinity;
  for (const settlement of scope.settlements) {
    const distance = Math.hypot(settlement.x - wx, settlement.y - wy);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = settlement;
    }
  }
  return best;
}

const PLAN_ITEMS = {
  Tavern: { w: 5, h: 3, workforce: ["Tavernkeep", "Brewer"], occupants: 5, visible: 0, residential: true },
  Store: { w: 4, h: 3, workforce: ["Merchant"], occupants: 2 },
  Forge: { w: 4, h: 4, workforce: ["Smith"], occupants: 2 },
  Bakery: { w: 4, h: 3, workforce: ["Baker"], occupants: 2 },
  Apothecary: { w: 3, h: 3, workforce: ["Herbalist"], occupants: 2 },
  Shrine: { w: 3, h: 4, workforce: ["Priest"], occupants: 1, plot: "grave" },
  Longhouse: { w: 4, h: 3, workforce: ["Watch Captain", "Guard"], occupants: 4 },
  Stable: { w: 5, h: 3, workforce: ["Stablehand", "Teamster"], occupants: 3, residential: true, pen: true },
  Mill: { w: 4, h: 4, workforce: ["Miller"], occupants: 3, residential: true },
  Cottage: { w: 3, h: 3, workforce: ["Laborer"], occupants: 3, residential: true },
  Farmhouse: { w: 4, h: 3, workforce: ["Farmer", "Laborer"], occupants: 4, residential: true, pen: true, field: true },
  Workshop: { w: 4, h: 3, workforce: ["Carpenter", "Cooper"], occupants: 2 },
  Tannery: { w: 4, h: 3, workforce: ["Tanner"], occupants: 1 },
  Fletcher: { w: 3, h: 3, workforce: ["Fletcher"], occupants: 1 },
};

function settlementShopping(settlement, random) {
  const { rank, flavor } = settlement;
  const list = [];
  const add = (kind, count = 1) => { for (let i = 0; i < count; i += 1) list.push(kind); };
  if (rank === "hamlet") {
    add("Farmhouse", 1 + Math.floor(random() * 2));
    if (random() > 0.5) add("Store");
    add("Cottage", 3 + Math.floor(random() * 3));
  } else if (rank === "village") {
    add("Tavern");
    add("Store");
    add("Shrine");
    if (random() > 0.4) add("Forge");
    if (random() > 0.5) add("Bakery");
    if (flavor === "river" || random() > 0.7) add("Mill");
    add("Farmhouse", 2 + Math.floor(random() * 2));
    add("Cottage", 6 + Math.floor(random() * 5));
  } else if (rank === "town") {
    add("Tavern");
    add("Store", 2);
    add("Forge");
    add("Bakery");
    add("Shrine");
    add("Apothecary");
    add("Longhouse");
    add("Stable");
    add("Mill");
    add("Farmhouse", 3);
    add("Cottage", 14 + Math.floor(random() * 8));
  } else {
    add("Tavern", 2);
    add("Store", 5);
    add("Forge", 3);
    add("Bakery", 3);
    add("Shrine", 2);
    add("Apothecary", 2);
    add("Longhouse", 4);
    add("Stable", 2);
    add("Mill");
    add("Cottage", 46 + Math.floor(random() * 16));
  }
  if (flavor === "mining" && rank !== "hamlet") add("Forge");
  // Trades added later go last, with their own dice, so older towns keep their layout.
  const extra = worldRandom("trades", settlement.id);
  if (rank === "village") {
    if (extra() > 0.45) add("Workshop");
    if (flavor === "forest" || extra() > 0.75) add("Fletcher");
  } else if (rank === "town") {
    add("Workshop");
    add("Tannery");
    add("Fletcher");
  } else if (rank === "city") {
    add("Workshop", 2);
    add("Tannery");
    add("Fletcher", 2);
  }
  return list;
}

const SETTLEMENT_WEIGHTS = {
  mining: [["Dwarf", 34], ["Human", 24], ["Goliath", 12], ["Gnome", 10], ["Half-Orc", 10], ["Halfling", 4], ["Tiefling", 3], ["Dragonborn", 3]],
  forest: [["Elf", 30], ["Human", 26], ["Half-Elf", 16], ["Gnome", 10], ["Halfling", 10], ["Half-Orc", 4], ["Tiefling", 2], ["Dragonborn", 2]],
  river: [["Human", 38], ["Halfling", 18], ["Half-Elf", 12], ["Elf", 8], ["Dwarf", 8], ["Half-Orc", 6], ["Gnome", 5], ["Tiefling", 3], ["Dragonborn", 2]],
  farming: [["Human", 42], ["Halfling", 20], ["Half-Elf", 10], ["Dwarf", 8], ["Gnome", 6], ["Half-Orc", 6], ["Elf", 4], ["Tiefling", 2], ["Dragonborn", 2]],
};

// Towns are laid out twice. The ruled grid below comes first because its dice are the
// ones the townsfolk are then drawn from, so names and faces stay as they always were.
// Then the same buildings are set out again on their own dice: lanes that wander, wider
// and less even gaps, houses set back or left out of a row, plots left empty.
function planSettlement(settlement) {
  return runSteps(planSettlementSteps(settlement));
}

function* planSettlementSteps(settlement) {
  const grid = planSettlementGrid(settlement);
  yield;
  try {
    return { ...grid, ...(yield* relaySettlement(settlement, grid)) };
  } catch (error) {
    console.warn("Town re-lay failed; keeping the grid.", error);
    return grid;
  }
}

function* relaySettlement(settlement, grid) {
  const rng = worldRandom("layout", settlement.id);
  const cx = Math.round(settlement.x / TILE);
  const cy = Math.round(settlement.y / TILE);
  const isCity = settlement.rank === "city";
  const walkEdge = isCity ? settlement.radius - 3 : settlement.radius - 1;

  // Side lanes: nudged off the ruled line and bent gently; the high roads stay straight.
  const roadBands = grid.roadBands.map((band) => {
    if (band.width >= 3) return band;
    const along = band.along + Math.round((rng() - 0.5) * 2.6);
    const len = band.end - band.start;
    const n = Math.max(2, Math.round(len / 9));
    const phase = rng() * Math.PI * 2;
    const amp = 1 + rng() * 1.3;
    const curve = [];
    for (let i = 0; i <= n; i += 1) {
      const t = band.start + (len * i) / n;
      const off = Math.sin(phase + i * 1.3) * amp;
      curve.push(band.orientation === "horizontal" ? [t, along + off] : [along + off, t]);
    }
    return { ...band, along, curve };
  });
  const lane = new Set();
  // Squares as plain numbers: there are a great many to look up.
  const square = (tx, ty) => ((tx - cx + 4096) << 13) | (ty - cy + 4096);
  const lineOf = new Map();
  for (const band of roadBands) {
    if (band.curve) {
      for (const [tx, ty] of curveTiles(band.curve, band.width)) lane.add(square(tx, ty));
      lineOf.set(band, curvePoints(band.curve));
    } else {
      const half = Math.floor(band.width / 2);
      for (let a = band.start; a <= band.end; a += 1) {
        for (let k = -half; k < band.width - half; k += 1) {
          lane.add(band.orientation === "horizontal" ? square(a, band.along + k) : square(band.along + k, a));
        }
      }
    }
  }
  yield;
  // Where a street's middle runs at a point along it (a straight band of width 3 sits at along + 0.5).
  const middle = (band, at) => {
    const pts = lineOf.get(band);
    if (!pts) return band.along + (band.width === 3 ? 0.5 : 0);
    const i = band.orientation === "horizontal" ? 0 : 1;
    let best = pts[0];
    for (const p of pts) if (Math.abs(p[i] - at) < Math.abs(best[i] - at)) best = p;
    return best[1 - i];
  };

  const plaza = grid.stamps.find((st) => st.terrain === "plaza");
  const taken = plaza ? [{ x: plaza.x - 1, y: plaza.y - 1, w: plaza.w + 2, h: plaza.h + 2 }] : [];
  const overlaps = (x, y, w, h, gap) => taken.some((r) => x < r.x + r.w + gap && x + w + gap > r.x && y < r.y + r.h + gap && y + h + gap > r.y);
  const onLane = (x, y, w, h) => {
    for (let ty = y; ty < y + h; ty += 1) for (let tx = x; tx < x + w; tx += 1) if (lane.has(square(tx, ty))) return true;
    return false;
  };
  const wetMemo = new Map();
  const wetAt = (tx, ty) => {
    const key = square(tx, ty);
    let wet = wetMemo.get(key);
    if (wet === undefined) {
      const band = waterBandAt(tx * TILE + TILE / 2, ty * TILE + TILE / 2);
      wet = band === "water" || band === "shallow";
      wetMemo.set(key, wet);
    }
    return wet;
  };
  const dry = (x, y, w, h, margin = 1) => {
    for (let ty = y - margin; ty < y + h + margin; ty += 1) for (let tx = x - margin; tx < x + w + margin; tx += 1) if (wetAt(tx, ty)) return false;
    return true;
  };
  const inside = (x, y, w, h) => [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].every(([px, py]) => {
    const dx = Math.abs(px - cx);
    const dy = Math.abs(py - cy);
    return isCity ? Math.max(dx, dy) <= walkEdge - 1 : Math.hypot(dx, dy) <= walkEdge;
  });
  const fits = (x, y, w, h, gap) => inside(x, y, w, h) && !overlaps(x, y, w, h, gap) && !onLane(x - 1, y - 1, w + 2, h + 2) && dry(x, y, w, h);

  const slots = [];
  for (const band of roadBands) {
    for (let at = band.start + 1; at < band.end - 1; at += 1) {
      for (const side of [-1, 1]) {
        const mx = band.orientation === "horizontal" ? at : band.along;
        const my = band.orientation === "horizontal" ? band.along : at;
        slots.push({ band, at, side, distance: Math.hypot(mx - cx, my - cy) + rng() * 5 });
      }
    }
  }
  slots.sort((a, b) => a.distance - b.distance);

  const site = (plan, slot, setback) => {
    const { band, at, side } = slot;
    const { w, h } = plan;
    const mid = middle(band, at);
    const half = band.width / 2;
    if (band.orientation === "horizontal") {
      const edge = side < 0 ? Math.floor(mid - half) : Math.ceil(mid + half) - 1;
      const x = at - Math.floor(w / 2);
      const y = side < 0 ? edge - 1 - h - setback : edge + 2 + setback;
      return { x, y, doorSide: side < 0 ? "south" : "north", pathTo: { x: at, y: edge } };
    }
    const edge = side < 0 ? Math.floor(mid - half) : Math.ceil(mid + half) - 1;
    const y = at - Math.floor(h / 2);
    const x = side < 0 ? edge - 1 - w - setback : edge + 2 + setback;
    return { x, y, doorSide: side < 0 ? "east" : "west", pathTo: { x: edge, y: at } };
  };

  const stamps = plaza ? [plaza] : [];
  const placed = new Array(grid.plans.length).fill(null);
  const tryPlace = (plan, index, relaxed) => {
    const cottage = plan.kind === "Cottage";
    const gap = relaxed ? (cottage ? 2 + (rng() < 0.35 ? 1 : 0) : 2) : 1;
    const setback = relaxed && cottage && rng() < 0.4 ? 1 : 0;
    const farm = plan.kind === "Farmhouse";
    const order = farm ? [...slots].reverse() : slots;
    for (const slot of order) {
      if (relaxed && cottage && rng() < 0.22) continue;
      const at = site(plan, slot, setback);
      if (!fits(at.x, at.y, plan.w, plan.h, gap)) continue;
      let pen = null;
      if (plan.pen) {
        for (const px of [at.x + (at.x < cx ? plan.w + 1 : -5), at.x + (at.x < cx ? -5 : plan.w + 1)]) {
          if (fits(px, at.y, 4, 3, 1)) {
            pen = { x: px, y: at.y, w: 4, h: 3 };
            break;
          }
        }
        if (!pen) continue;
      }
      const next = { ...plan, x: at.x, y: at.y, doorSide: at.doorSide, pathTo: at.pathTo };
      delete next.pen;
      if (pen) next.pen = pen;
      if (plan.plot) next.plot = { ...plan.plot, x: at.x - 1, y: at.y - 1, w: plan.w + 2, h: plan.h + 2 };
      taken.push({ x: at.x, y: at.y, w: plan.w, h: plan.h });
      if (pen) taken.push(pen);
      if (farm) {
        const fw = 7 + Math.floor(rng() * 4);
        const fh = 5 + Math.floor(rng() * 3);
        const options = [at.x + (at.x < cx ? -fw - 2 : plan.w + 2), at.x + (at.x < cx ? plan.w + 2 : -fw - 2)];
        for (const fx of options) {
          for (const fy of [at.y, at.y - 2, at.y + 2]) {
            if (!inside(fx, fy, fw, fh) || overlaps(fx, fy, fw, fh, 1) || onLane(fx, fy, fw, fh) || !dry(fx, fy, fw, fh, 0)) continue;
            stamps.push({ x: fx, y: fy, w: fw, h: fh, terrain: rng() > 0.3 ? "field" : "orchard" });
            taken.push({ x: fx, y: fy, w: fw, h: fh });
            return next;
          }
        }
      }
      return next;
    }
    return null;
  };
  for (const relaxed of [true, false]) {
    for (const [i, plan] of grid.plans.entries()) {
      if (placed[i]) continue;
      placed[i] = tryPlace(plan, i, relaxed);
      yield;
    }
  }
  // Anything that still won't go anywhere keeps its old place (and its pen), so the
  // townsfolk drawn after it come out the same.
  const plans = placed.map((plan, i) => {
    if (plan) return plan;
    const old = grid.plans[i];
    taken.push({ x: old.x, y: old.y, w: old.w, h: old.h });
    return old;
  });
  for (const st of grid.stamps) {
    if (st.terrain === "plaza") continue;
    if (!overlaps(st.x, st.y, st.w, st.h, 0) && !onLane(st.x, st.y, st.w, st.h) && plans.some((p) => p.kind === "Farmhouse" && grid.plans.includes(p))) stamps.push(st);
  }
  return { roadBands, stamps, plans };
}

function planSettlementGrid(settlement) {
  const random = worldRandom("plan", settlement.id);
  const cx = Math.round(settlement.x / TILE);
  const cy = Math.round(settlement.y / TILE);
  const radius = settlement.radius;
  const isCity = settlement.rank === "city";
  const walkEdge = isCity ? radius - 3 : radius - 1;
  const roadBands = [
    { orientation: "vertical", along: cx, start: cy - radius - 1, end: cy + radius + 1, width: 3 },
    { orientation: "horizontal", along: cy, start: cx - radius - 1, end: cx + radius + 1, width: 3 },
  ];
  const sideCount = { hamlet: 0, village: 1, town: 2, city: 3 }[settlement.rank];
  const spacing = { hamlet: 11, village: 11, town: 12, city: 14 }[settlement.rank];
  for (let k = 1; k <= sideCount; k += 1) {
    const reach = isCity ? walkEdge : Math.floor(Math.sqrt(Math.max(1, walkEdge ** 2 - (k * spacing) ** 2)));
    for (const sign of [-1, 1]) {
      roadBands.push({ orientation: "horizontal", along: cy + sign * k * spacing, start: cx - reach, end: cx + reach, width: 2 });
      roadBands.push({ orientation: "vertical", along: cx + sign * k * spacing, start: cy - reach, end: cy + reach, width: 2 });
    }
  }
  const plaza = settlement.rank === "hamlet" ? 2 : isCity ? 7 : settlement.rank === "town" ? 5 : 4;
  const stamps = [{ x: cx - plaza, y: cy - plaza, w: plaza * 2 + 1, h: plaza * 2 + 1, terrain: "plaza" }];

  const clearOfWater = (x, y, w, h, margin = 1) => {
    for (let ty = y - margin; ty < y + h + margin; ty += 1) {
      for (let tx = x - margin; tx < x + w + margin; tx += 1) {
        const band = waterBandAt(tx * TILE + TILE / 2, ty * TILE + TILE / 2);
        if (band === "water" || band === "shallow") return false;
      }
    }
    return true;
  };
  const taken = [{ x: cx - plaza - 1, y: cy - plaza - 1, w: plaza * 2 + 3, h: plaza * 2 + 3 }];
  for (const band of roadBands) {
    const half = Math.floor(band.width / 2);
    if (band.orientation === "horizontal") taken.push({ x: band.start, y: band.along - half, w: band.end - band.start + 1, h: band.width });
    else taken.push({ x: band.along - half, y: band.start, w: band.width, h: band.end - band.start + 1 });
  }
  const overlaps = (x, y, w, h, gap = 1) => taken.some((rect) => x < rect.x + rect.w + gap && x + w + gap > rect.x && y < rect.y + rect.h + gap && y + h + gap > rect.y);
  const insideLimit = (x, y, w, h) => {
    for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
      const dx = Math.abs(px - cx);
      const dy = Math.abs(py - cy);
      if (isCity ? Math.max(dx, dy) > walkEdge - 1 : Math.hypot(dx, dy) > walkEdge) return false;
    }
    return true;
  };

  // Lots along every street, nearest the centre first.
  const slots = [];
  for (const band of roadBands) {
    const half = Math.floor(band.width / 2);
    const from = Math.min(band.start, band.end);
    const to = Math.max(band.start, band.end);
    for (let at = from + 1; at < to - 2; at += 2) {
      for (const side of [-1, 1]) {
        const centerX = band.orientation === "horizontal" ? at : band.along;
        const centerY = band.orientation === "horizontal" ? band.along : at;
        slots.push({ band, at, side, half, distance: Math.hypot(centerX - cx, centerY - cy) + random() * 4 });
      }
    }
  }
  slots.sort((a, b) => a.distance - b.distance);

  const districts = ["Market", "North Row", "South Row", "East Spur", "West Fold", "Bell Walk", "Old Quarter", "Mill Lane"];
  const queue = settlementShopping(settlement, random);
  const plans = [];
  const lateFields = [];
  queue.forEach((kind, index) => {
    const item = PLAN_ITEMS[kind];
    const farm = kind === "Farmhouse";
    const ordered = farm ? [...slots].reverse() : slots;
    for (const slot of ordered) {
      const w = item.w;
      const h = item.h;
      const { band, at, side, half } = slot;
      let x;
      let y;
      let doorSide;
      let pathTo;
      if (band.orientation === "horizontal") {
        x = at;
        y = side < 0 ? band.along - half - 1 - h : band.along + half + 2 - (band.width === 2 ? 1 : 0);
        doorSide = side < 0 ? "south" : "north";
        pathTo = { x: at + Math.floor(w / 2), y: band.along };
      } else {
        y = at;
        x = side < 0 ? band.along - half - 1 - w : band.along + half + 2 - (band.width === 2 ? 1 : 0);
        doorSide = side < 0 ? "east" : "west";
        pathTo = { x: band.along, y: at + Math.floor(h / 2) };
      }
      if (!insideLimit(x, y, w, h) || overlaps(x, y, w, h) || !clearOfWater(x, y, w, h)) continue;
      const plan = {
        id: `${settlement.id}:${kind.toLowerCase()}${index}`,
        kind,
        label: kind === "Tavern" ? `The ${randomChoice(random, INN_A)} ${randomChoice(random, INN_B)}` : undefined,
        x, y, w, h,
        workforce: item.workforce.slice(),
        occupants: item.occupants,
        district: isCity ? randomChoice(random, districts) : settlement.name,
        doorSide,
        pathTo,
        residential: !!item.residential,
      };
      if (item.visible !== undefined) plan.visible = item.visible;
      if (kind === "Cottage" && settlement.rank === "city" && random() > 0.34) plan.visible = 0;
      if (kind === "Cottage" && settlement.rank === "town" && random() > 0.6) plan.visible = 0;
      taken.push({ x, y, w, h });
      if (item.plot) {
        plan.plot = { x: x - 1, y: y - 1, w: w + 2, h: h + 2, terrain: item.plot };
      } else if (item.field) {
        const fieldW = 7 + Math.floor(random() * 4);
        const fieldH = 5 + Math.floor(random() * 3);
        const fieldX = x + (x < cx ? -fieldW - 1 : w + 1);
        const fieldY = y;
        if (insideLimit(fieldX, fieldY, fieldW, fieldH) && !overlaps(fieldX, fieldY, fieldW, fieldH) && clearOfWater(fieldX, fieldY, fieldW, fieldH, 0)) {
          stamps.push({ x: fieldX, y: fieldY, w: fieldW, h: fieldH, terrain: random() > 0.3 ? "field" : "orchard" });
          taken.push({ x: fieldX, y: fieldY, w: fieldW, h: fieldH });
        } else {
          lateFields.push({ x, y, w, h, fieldW, fieldH, fieldX, fieldY, index });
        }
      }
      if (item.pen) {
        const penX = x + (x < cx ? w + 1 : -5);
        if (insideLimit(penX, y, 4, 3) && !overlaps(penX, y, 4, 3) && clearOfWater(penX, y, 4, 3, 0)) {
          plan.pen = { x: penX, y, w: 4, h: 3 };
          taken.push({ x: penX, y, w: 4, h: 3 });
        }
      }
      plans.push(plan);
      break;
    }
  });

  // Farms whose field didn't fit get one now, past the last houses but on the town's
  // own ground, with its own dice, so everything else stays where it always was.
  for (const farm of lateFields) {
    const { x, y, w, h, fieldW, fieldH } = farm;
    const fieldRandom = worldRandom("field", settlement.id, farm.index);
    // Every corner must sit in a chunk that draws this town's ground.
    const onGround = (fx, fy) => [[fx, fy], [fx + fieldW, fy], [fx, fy + fieldH], [fx + fieldW, fy + fieldH]]
      .every(([px, py]) => settlementTouchesChunk(settlement, Math.floor(px / CHUNK_TILES), Math.floor(py / CHUNK_TILES)))
      && Math.hypot(fx + fieldW / 2 - cx, fy + fieldH / 2 - cy) < radius + 12;
    const options = [
      { x: farm.fieldX, y: farm.fieldY },
      { x: x + (x < cx ? w + 1 : -fieldW - 1), y },
      { x: x - Math.floor((fieldW - w) / 2), y: y + (y < cy ? -fieldH - 1 : h + 1) },
      { x: x - Math.floor((fieldW - w) / 2), y: y + (y < cy ? h + 1 : -fieldH - 1) },
    ];
    // Slide each spot a little; a field may run right up against a road.
    const shifts = [[0, 0], [0, -2], [0, 2], [-2, 0], [2, 0], [0, -4], [0, 4], [-4, 0], [4, 0], [-3, -3], [3, 3], [-3, 3], [3, -3]];
    let placed = false;
    for (const [fw, fh] of [[fieldW, fieldH], [Math.max(5, fieldW - 3), Math.max(4, fieldH - 2)]]) {
      for (const option of options) {
        for (const [sx, sy] of shifts) {
          const fx = option.x + sx;
          const fy = option.y + sy;
          if (!onGround(fx, fy) || overlaps(fx, fy, fw, fh, 0) || !clearOfWater(fx, fy, fw, fh, 0)) continue;
          stamps.push({ x: fx, y: fy, w: fw, h: fh, terrain: fieldRandom() > 0.25 ? "field" : "orchard" });
          taken.push({ x: fx, y: fy, w: fw, h: fh });
          placed = true;
          break;
        }
        if (placed) break;
      }
      if (placed) break;
    }
  }

  const extraStructures = isCity ? cityWalls(settlement, cx, cy, walkEdge + 1) : [];
  const prosperity = { hamlet: 3, village: 5, town: 7, city: 9 }[settlement.rank] + Math.floor(random() * 2);
  return {
    random,
    name: settlement.name,
    roadBands,
    stamps,
    plans,
    extraStructures,
    prosperity,
    ancestry: SETTLEMENT_WEIGHTS[settlement.flavor],
    populationScale: isCity ? 6 : settlement.rank === "town" ? 2.5 : 1,
    settlement,
  };
}

// Walls with a gate on each main street, broken into pieces that fit in a chunk.
function cityWalls(settlement, cx, cy, reach) {
  const pieces = [];
  const palette = { wall: "#7b766b", roof: "#5e5a51", trim: "#a39d8e" };
  const push = (x, y, w, h, kind) => {
    const band = waterBandAt((x + w / 2) * TILE, (y + h / 2) * TILE);
    if (band === "water") return;
    pieces.push({ x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE, kind, label: kind === "Tower" ? "Wall Tower" : "City Wall", palette, district: settlement.name, wall: true, doorSide: "south" });
  };
  const run = (fixed, from, to, horizontal) => {
    for (let at = from; at < to; at += 6) {
      const length = Math.min(6, to - at);
      if (horizontal) push(at, fixed, length, 1, "Wall");
      else push(fixed, at, 1, length, "Wall");
    }
  };
  const gate = 3;
  for (const fixed of [cy - reach, cy + reach]) {
    run(fixed, cx - reach, cx - gate, true);
    run(fixed, cx + gate + 1, cx + reach + 1, true);
    push(cx - gate - 1, fixed - 1, 2, 2, "Tower");
    push(cx + gate, fixed - 1, 2, 2, "Tower");
  }
  for (const fixed of [cx - reach, cx + reach]) {
    run(fixed, cy - reach, cy - gate, false);
    run(fixed, cy + gate + 1, cy + reach + 1, false);
    push(fixed - 1, cy - gate - 1, 2, 2, "Tower");
    push(fixed - 1, cy + gate, 2, 2, "Tower");
  }
  for (const [x, y] of [[cx - reach, cy - reach], [cx + reach, cy - reach], [cx - reach, cy + reach], [cx + reach, cy + reach]]) {
    push(x - 1, y - 1, 3, 3, "Tower");
  }
  return pieces;
}

function villageEntitiesForChunk(cx, cy) {
  const slice = { structures: [], pens: [], npcs: [], animals: [] };
  for (const settlement of chunkScope(cx, cy).settlements) {
    const model = settlementModel(settlement);
    const inChunk = (x, y) => worldToChunk(x) === cx && worldToChunk(y) === cy;
    for (const building of model.buildings) {
      if (inChunk(building.x + building.w / 2, building.y + building.h / 2)) slice.structures.push(building);
    }
    for (const pen of model.pens) {
      if (inChunk(pen.x + pen.w / 2, pen.y + pen.h / 2)) slice.pens.push(pen);
    }
    for (const npc of model.residents) {
      if (npc.role !== "Tavernkeep" && inChunk(npc.x, npc.y)) slice.npcs.push({ ...npc });
    }
    for (const animal of model.animals) {
      if (inChunk(animal.x, animal.y)) slice.animals.push({ ...animal });
    }
  }
  return slice;
}

function getAreaProfile(cx, cy) {
  const wx = cx * CHUNK_SIZE + CHUNK_SIZE / 2;
  const wy = cy * CHUNK_SIZE + CHUNK_SIZE / 2;
  const settlement = settlementOfChunk(cx, cy);
  if (settlement && insideFootprint(settlement, wx, wy, 6)) {
    const name = settlement.vale && cx === 0 && cy === 0 ? "Village Green" : settlement.name;
    return { id: "village", name, region: settlement.name, variant: "village" };
  }
  const biome = biomeAtWorld(wx, wy);
  const roadInfo = nearestRoadInfo(wx, wy);
  const riverInfo = nearestRiverInfo(wx, wy);
  if (roadInfo.distance < TILE * 0.8) {
    return { id: "road", name: `${biome.name} Road`, region: biome.region, variant: biome.variant };
  }
  if (riverInfo.segment && riverInfo.distance < riverInfo.segment.width * 2.2) {
    return { id: "river", name: riverInfo.segment.name, region: biome.region, variant: biome.variant };
  }
  return { id: biome.category, name: biome.name, region: biome.region, variant: biome.variant };
}

function refreshCurrentSettlement() {
  const settlement = nearestSettlement(player.x, player.y);
  if (!settlement) return;
  const model = settlementModel(settlement);
  if (model !== worldModel) {
    worldModel = model;
    updateHud();
  }
}

// ------------------------------------------------------------------ Danger

function dangerTierAt(x, y) {
  const isle = isleDangerAt(x, y);
  if (isle !== null) return isle;
  return clamp(Math.floor(Math.hypot(x, y) / (CHUNK_SIZE * 20)), 0, 9);
}

const DANGER_LABELS = ["Low", "Low", "Guarded", "Guarded", "Risky", "Risky", "High", "High", "Deadly", "Deadly"];

function dangerLabel() {
  return DANGER_LABELS[dangerTierAt(player.x, player.y)];
}

function scaleFoe(profile, tier) {
  if (tier <= 0) return { ...profile };
  const prefix = tier >= 6 ? "Dread " : tier >= 3 ? "Hardened " : "";
  return {
    ...profile,
    kind: `${prefix}${profile.kind}`,
    hp: Math.round(profile.hp * (1 + tier * 0.4)),
    ac: profile.ac + Math.floor(tier * 0.4),
    attack: profile.attack + Math.ceil(tier * 0.6),
    damage: [profile.damage[0], profile.damage[1], profile.damage[2] + Math.ceil(tier * 0.7)],
    xp: Math.round(profile.xp * (1 + tier * 0.8)),
  };
}

// ------------------------------------------------------------------ Signposts

const COMPASS = [["E", "→"], ["SE", "↘"], ["S", "↓"], ["SW", "↙"], ["W", "←"], ["NW", "↖"], ["N", "↑"], ["NE", "↗"]];

function compassBetween(fromX, fromY, toX, toY) {
  const angle = Math.atan2(toY - fromY, toX - fromX);
  const index = ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;
  return { name: COMPASS[index][0], arrow: COMPASS[index][1], index };
}

function travelDistanceText(pixels) {
  const feet = (pixels / TILE) * GRID_FEET;
  if (feet < 5280) return `${Math.round(feet / 50) * 50} ft`;
  return `${(feet / 5280).toFixed(1)} mi`;
}

// The nearest town or city each way. Villages count, so the way home is on the sign;
// hamlets and dungeons are never listed.
function signDestinations(x, y) {
  const near = settlementsAround(worldCellOf(x), worldCellOf(y), 8)
    .filter((settlement) => settlement.rank !== "hamlet")
    .map((settlement) => ({ settlement, distance: Math.hypot(settlement.x - x, settlement.y - y), compass: compassBetween(x, y, settlement.x, settlement.y) }))
    .filter((entry) => entry.distance > (entry.settlement.radius + 10) * TILE)
    .sort((a, b) => a.distance - b.distance);
  const byDirection = new Map();
  for (const entry of near) {
    if (!byDirection.has(entry.compass.index)) byDirection.set(entry.compass.index, entry);
  }
  const picks = [...byDirection.values()].slice(0, 4);
  if (!picks.some((entry) => entry.settlement.rank === "city")) {
    const city = settlementsAround(worldCellOf(x), worldCellOf(y), 24)
      .filter((settlement) => settlement.rank === "city" && Math.hypot(settlement.x - x, settlement.y - y) > (settlement.radius + 10) * TILE)
      .map((settlement) => ({ settlement, distance: Math.hypot(settlement.x - x, settlement.y - y), compass: compassBetween(x, y, settlement.x, settlement.y) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (city) {
      if (picks.length >= 4) picks.pop();
      picks.push(city);
    }
  }
  return picks.sort((a, b) => a.distance - b.distance);
}

function signsForChunk(cx, cy) {
  const scope = chunkScope(cx, cy);
  const signs = [];
  const inChunk = (x, y) => worldToChunk(x) === cx && worldToChunk(y) === cy;
  const push = (x, y, id, placeName) => {
    const px = snapToTileCenter(x);
    const py = snapToTileCenter(y);
    if (inChunk(px, py) && !signs.some((sign) => Math.hypot(sign.x - px, sign.y - py) < TILE * 3)) {
      signs.push({ id, x: px, y: py, placeName, kind: "signpost", title: placeName ? `${placeName} Signpost` : "Crossroads Signpost" });
    }
  };
  // Beside the road at each way out of a settlement.
  for (const settlement of settlementsAround(worldCellOf(cx * CHUNK_SIZE), worldCellOf(cy * CHUNK_SIZE), 2)) {
    for (const gate of usedGates(settlement)) {
      const point = settlement.gates[gate];
      const [ox, oy] = GATE_VECTOR[gate];
      push(point.x + ox * TILE * 2 + oy * TILE * 1.5, point.y + oy * TILE * 2 + ox * TILE * 1.5, `${settlement.id}:${gate}`, settlement.name);
    }
    if (settlement.rank !== "hamlet" && !settlement.vale) {
      push(settlement.x - TILE * 3.5, settlement.y - TILE * 3.5, `${settlement.id}:square`, settlement.name);
    }
    if (settlement.vale) push(-3.5 * TILE, -3.5 * TILE, "vale:square", settlement.name);
  }
  // Where two different roads cross out in the country.
  const horizontal = scope.roads.filter((road) => road.orientation === "horizontal");
  const vertical = scope.roads.filter((road) => road.orientation === "vertical");
  for (const h of horizontal) {
    for (const v of vertical) {
      if (h.routeKey === v.routeKey) continue;
      const x = v.x1;
      const y = h.y1;
      if (x < Math.min(h.x1, h.x2) || x > Math.max(h.x1, h.x2) || y < Math.min(v.y1, v.y2) || y > Math.max(v.y1, v.y2)) continue;
      if (scope.settlements.some((settlement) => insideFootprint(settlement, x, y, 8))) continue;
      push(x + TILE * 1.5, y + TILE * 1.5, `x${x}:${y}`, null);
    }
  }
  return signs;
}

function nearestSign() {
  if (gameMode !== "world") return null;
  const pcx = worldToChunk(player.x);
  const pcy = worldToChunk(player.y);
  let best = null;
  let bestDistance = TILE * 1.6;
  for (let cy = pcy - 1; cy <= pcy + 1; cy += 1) {
    for (let cx = pcx - 1; cx <= pcx + 1; cx += 1) {
      for (const sign of chunks.get(chunkKey(cx, cy))?.signs || []) {
        const distance = Math.hypot(sign.x - player.x, sign.y - player.y);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = sign;
        }
      }
    }
  }
  return best;
}

function openSignpost(sign) {
  activeSite = sign;
  closeNpc();
  const destinations = signDestinations(sign.x, sign.y);
  document.getElementById("encounterKind").textContent = "Signpost";
  document.getElementById("encounterTitle").textContent = sign.placeName || "Crossroads";
  document.getElementById("encounterText").textContent = destinations.length
    ? "Weathered boards point the way:"
    : "The boards here have rotted away. Nothing can be read.";
  const holder = document.getElementById("encounterOptions");
  holder.innerHTML = destinations.map(({ settlement, distance, compass }) => `<div class="sign-line"><b>${compass.arrow}</b><span>${settlement.name}</span><small>${RANK_LABELS[settlement.rank]} · ${travelDistanceText(distance)} ${compass.name}</small></div>`).join("");
  const leave = document.createElement("button");
  leave.type = "button";
  leave.className = "leave";
  leave.textContent = "Move on";
  leave.addEventListener("click", closeSkillSite);
  holder.append(leave);
  document.getElementById("encounterPanel").classList.remove("hidden");
  logEvent("Sign", destinations.length ? destinations.map(({ settlement, compass }) => `${settlement.name} ${compass.name}`).join(", ") : "The boards are unreadable.");
}

// ------------------------------------------------------------------ Dungeons

const DUNGEON_KINDS = {
  barrow: { names: ["Barrow", "Howe", "Mound", "Tumulus"], enemies: [
    { kind: "Skeleton Sentry", hp: 16, ac: 13, attack: 4, damage: [1, 6, 2], xp: 70, intent: "Holds the choke and batters forward." },
    { kind: "Barrow Wight", hp: 20, ac: 13, attack: 4, damage: [1, 8, 1], xp: 90, intent: "Reaches out with grave-cold hands." },
  ] },
  crypt: { names: ["Crypt", "Ossuary", "Vault", "Catacomb"], enemies: [
    { kind: "Skeleton Sentry", hp: 16, ac: 13, attack: 4, damage: [1, 6, 2], xp: 70, intent: "Holds the choke and batters forward." },
    { kind: "Crypt Ghoul", hp: 18, ac: 12, attack: 4, damage: [2, 4, 1], xp: 85, intent: "Claws low and hungry." },
  ] },
  mine: { names: ["Mine", "Delve", "Shaft", "Dig"], enemies: [
    { kind: "Goblin Delver", hp: 14, ac: 13, attack: 4, damage: [1, 6, 2], xp: 65, intent: "Slides in and cuts at the gaps." },
    { kind: "Kobold Sapper", hp: 10, ac: 13, attack: 4, damage: [1, 4, 3], xp: 50, intent: "Darts in with a sharpened pick." },
  ] },
  cave: { names: ["Cave", "Grotto", "Hollow", "Den"], enemies: [
    { kind: "Cave Bear", hp: 22, ac: 12, attack: 4, damage: [1, 8, 2], xp: 95, intent: "Rears up and swipes." },
    { kind: "Dire Wolf", hp: 14, ac: 13, attack: 4, damage: [1, 6, 2], xp: 70, intent: "Circles low, looking for your legs." },
  ] },
  hideout: { names: ["Hideout", "Cellar", "Redoubt", "Lair"], enemies: [
    { kind: "Barrow Bandit", hp: 14, ac: 13, attack: 4, damage: [1, 6, 2], xp: 65, intent: "Tests your guard with quick feints." },
    { kind: "Bandit Captain", hp: 20, ac: 14, attack: 5, damage: [1, 8, 2], xp: 110, intent: "Barks orders and presses hard." },
  ] },
  sunken: { names: ["Sunken Vault", "Drowned Cellar", "Mire Crypt", "Flooded Hall"], enemies: [
    { kind: "Marsh Lurker", hp: 16, ac: 12, attack: 4, damage: [1, 6, 2], xp: 70, intent: "Lunges from black water." },
    { kind: "Bog Corpse", hp: 18, ac: 11, attack: 4, damage: [1, 8, 1], xp: 75, intent: "Drags itself forward, dripping." },
  ] },
};

const DUNGEON_PREFIX = ["Grey", "Moss", "Ash", "Old", "Hollow", "Black", "Cold", "Raven", "Bone", "Silent", "Iron", "Thorn", "Weeping", "Forgotten"];

function dungeonKindFor(category, random) {
  if (category === "mountains") return random() > 0.4 ? "mine" : "cave";
  if (category === "woods") return random() > 0.5 ? "cave" : "hideout";
  if (category === "river") return "sunken";
  return random() > 0.5 ? "barrow" : "crypt";
}

function dungeonForChunk(cx, cy, draft) {
  if (draft.areaProfile.id === "village" || chunkContainsVillage(cx, cy)) return null;
  const blockX = Math.floor(cx / 5);
  const blockY = Math.floor(cy / 5);
  const random = worldRandom("dungeon", blockX, blockY);
  const nearStart = Math.abs(blockX) <= 1 && Math.abs(blockY) <= 1;
  if (!nearStart && random() > 0.55) return null;
  if (nearStart) random();
  const chosenX = blockX * 5 + Math.floor(random() * 5);
  const chosenY = blockY * 5 + Math.floor(random() * 5);
  if (chosenX !== cx || chosenY !== cy) return null;
  const category = draft.areaProfile.id === "road" ? biomeAtWorld(cx * CHUNK_SIZE, cy * CHUNK_SIZE).category : draft.areaProfile.id;
  const kind = dungeonKindFor(category, random);
  const point = findClearPointInChunk(random, draft, null, { waterBuffer: 2, structureMargin: TILE * 1.6, avoidPens: true });
  if (!pointIsClearInChunk(point.x, point.y, draft, { waterBuffer: 1 })) return null;
  const def = DUNGEON_KINDS[kind];
  const noun = randomChoice(random, def.names);
  const name = noun.includes(" ") ? `The ${noun}` : `${randomChoice(random, DUNGEON_PREFIX)} ${noun}`;
  return { id: `dg${blockX}_${blockY}`, kind, name, cx, cy, x: point.x, y: point.y };
}

function refreshNearbyDungeon() {
  if (gameMode !== "world") return;
  const pcx = worldToChunk(player.x);
  const pcy = worldToChunk(player.y);
  let best = null;
  let bestDistance = Infinity;
  for (let cy = pcy - 2; cy <= pcy + 2; cy += 1) {
    for (let cx = pcx - 2; cx <= pcx + 2; cx += 1) {
      const site = chunks.get(chunkKey(cx, cy))?.dungeon;
      if (!site) continue;
      const distance = Math.hypot(site.x - player.x, site.y - player.y);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = site;
      }
    }
  }
  dungeonSite = best;
}

function makeRoomHostile(site, profile, id, tx, ty, random) {
  const x = tx * TILE + TILE / 2;
  const y = ty * TILE + TILE / 2;
  return {
    id, kind: profile.kind, name: profile.kind, x, y, fromX: x, fromY: y, targetX: x, targetY: y, anchorX: x, anchorY: y,
    moveProgress: 0, moving: false, facing: randomChoice(random, ["up", "down", "left", "right"]), wander: false, wait: 99,
    hp: profile.hp, maxHp: profile.hp, ac: profile.ac, attackBonus: profile.attack, damage: profile.damage, xpReward: profile.xp,
    intent: profile.intent, speech: "", speechTimer: 0, inCombat: false,
    defeated: !!worldMemory.defeated[id],
  };
}

function buildDungeonForSite(site) {
  const random = worldRandom("dungeon-layout", site.id);
  const tier = dangerTierAt(site.x, site.y);
  const w = 22 + Math.min(16, tier * 2) + Math.floor(random() * 6);
  const h = 24 + Math.min(12, tier * 2) + Math.floor(random() * 4);
  const tiles = Array.from({ length: h }, () => Array.from({ length: w }, () => "wall"));
  const rooms = [];
  const entry = { x: Math.floor(w / 2) - 2, y: h - 9, w: 5, h: 3 };
  rooms.push(entry);
  const targetRooms = 3 + Math.min(5, Math.floor(tier / 2)) + Math.floor(random() * 2);
  for (let attempt = 0; attempt < 80 && rooms.length < targetRooms + 1; attempt += 1) {
    const rw = 4 + Math.floor(random() * 5);
    const rh = 3 + Math.floor(random() * 4);
    const rx = 1 + Math.floor(random() * (w - rw - 2));
    const ry = 1 + Math.floor(random() * (h - rh - 11));
    if (rooms.some((room) => rx < room.x + room.w + 2 && rx + rw + 2 > room.x && ry < room.y + room.h + 2 && ry + rh + 2 > room.y)) continue;
    rooms.push({ x: rx, y: ry, w: rw, h: rh });
  }
  for (const room of rooms) carveDungeonRect(tiles, room.x, room.y, room.w, room.h);
  const center = (room) => ({ x: room.x + Math.floor(room.w / 2), y: room.y + Math.floor(room.h / 2) });
  // Each room joins the closest room already connected, so the whole place is reachable.
  const connected = [rooms[0]];
  const remaining = rooms.slice(1);
  while (remaining.length) {
    let bestIndex = 0;
    let bestLink = connected[0];
    let bestSpan = Infinity;
    remaining.forEach((room, index) => {
      for (const other of connected) {
        const span = Math.abs(center(room).x - center(other).x) + Math.abs(center(room).y - center(other).y);
        if (span < bestSpan) {
          bestSpan = span;
          bestIndex = index;
          bestLink = other;
        }
      }
    });
    const [room] = remaining.splice(bestIndex, 1);
    const a = center(room);
    const b = center(bestLink);
    carveDungeonHall(tiles, a.x, a.y, b.x, b.y);
    connected.push(room);
  }
  const start = center(entry);
  const farthest = [...rooms.slice(1)].sort((a, b) => (Math.abs(center(b).x - start.x) + Math.abs(center(b).y - start.y)) - (Math.abs(center(a).x - start.x) + Math.abs(center(a).y - start.y)))[0] || entry;
  const chestSpot = { x: farthest.x + farthest.w - 1, y: farthest.y };
  const def = DUNGEON_KINDS[site.kind] || DUNGEON_KINDS.crypt;
  const hostiles = [];
  const fightRooms = [farthest, ...rooms.slice(1).filter((room) => room !== farthest)];
  const foeCount = clamp(1 + Math.floor(tier / 2) + (random() > 0.6 ? 1 : 0), 1, fightRooms.length);
  for (let i = 0; i < foeCount; i += 1) {
    const room = fightRooms[i];
    const spot = center(room);
    const profile = scaleFoe(randomChoice(random, def.enemies), tier);
    const hostile = makeRoomHostile(site, profile, `${site.id}:h${i}`, spot.x, spot.y, random);
    hostile.guardsChest = room === farthest;
    hostiles.push(...expandRoomHostile(hostile, site, room, tier, room === farthest && tier >= 1 ? 1 : 0));
  }
  for (const room of rooms) {
    if (room.w >= 6 && random() > 0.45) carveDungeonRect(tiles, room.x, room.y, 2, 1, "rubble");
  }
  const chestId = `${site.id}:chest`;
  const state = {
    id: site.id,
    kind: site.kind,
    tier,
    name: site.name,
    size: { w, h },
    tiles,
    entrance: { x: (start.x + 0.5) * TILE, y: (entry.y + entry.h - 0.5) * TILE },
    chest: {
      id: chestId,
      x: (chestSpot.x + 0.5) * TILE,
      y: (chestSpot.y + 0.5) * TILE,
      opened: !!worldMemory.chests[chestId],
      gold: (14 + Math.floor(random() * 12)) * (1 + tier),
    },
    hostiles,
    braziers: rooms.slice(0, 5).map((room) => ({ x: (room.x + 0.5) * TILE, y: (room.y + 0.5) * TILE })),
    sites: [],
  };
  // The dungeon skill scenes sit in side rooms.
  const sideRooms = rooms.slice(1);
  const sentryDef = SITE_DEFS.find((item) => item.id === "barrow_sentry");
  const mortarDef = SITE_DEFS.find((item) => item.id === "barrow_mortar");
  const sentryRoom = fightRooms[0];
  if (sentryDef && sentryRoom) {
    state.sites.push(dungeonSceneAt(sentryDef, site, center(sentryRoom).x - 1, center(sentryRoom).y + 1, tier));
  }
  const mortarRoom = sideRooms[sideRooms.length - 1] || entry;
  if (mortarDef && mortarRoom) {
    state.sites.push(dungeonSceneAt(mortarDef, site, mortarRoom.x, mortarRoom.y + mortarRoom.h - 1, tier));
  }
  state.sites.push(...dungeonStashes(site, rooms, tier));
  return state;
}

function dungeonSceneAt(def, site, tx, ty, tier) {
  const id = `${def.id}@${site.id}`;
  return { ...scaleSiteDef(def, tier), id, baseId: def.id, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, mode: "dungeon", done: !!worldMemory.sites[id], failEpoch: null };
}

function scaleSiteDef(def, tier) {
  if (tier <= 0 || !def.options) return { ...def };
  const scale = 1 + tier * 0.6;
  return {
    ...def,
    options: def.options.map((option) => ({
      ...option,
      dc: option.dc ? option.dc + Math.floor(tier * 0.7) : option.dc,
      reward: option.reward ? { ...option.reward, gold: option.reward.gold ? Math.round(option.reward.gold * scale) : option.reward.gold, xp: option.reward.xp ? Math.round(option.reward.xp * scale) : option.reward.xp } : option.reward,
    })),
  };
}

// ------------------------------------------------------------------ Skill scenes in the wild

function skillSiteForChunk(cx, cy, draft) {
  if (chunkContainsVillage(cx, cy)) return null;
  const random = worldRandom("scene", cx, cy);
  if (random() > 0.1) return null;
  const pool = SITE_DEFS.filter((def) => !def.mode);
  const def = randomChoice(random, pool);
  const point = findClearPointInChunk(random, draft, null, { waterBuffer: def.want === "water" ? 0 : 1, structureMargin: TILE * 1.5, avoidPens: true });
  if (def.want === "water" && !hasWaterNear(draft.tiles, cx, cy, point.x, point.y, 3)) return null;
  const id = `${def.id}@${cx},${cy}`;
  const site = { ...scaleSiteDef(def, dangerTierAt(point.x, point.y)), id, baseId: def.id, x: point.x, y: point.y, mode: "world", done: !!worldMemory.sites[id], failEpoch: null };
  return site;
}

function refreshSkillSites() {
  skillSitesDirty = false;
  const list = [...starterSites, ...sceneSites];
  if (dungeonState?.sites) list.push(...dungeonState.sites);
  for (const chunk of chunks.values()) {
    if (chunk.sites?.length) list.push(...chunk.sites);
  }
  skillSites = list;
}

// ------------------------------------------------------------------ Remembering changes

const NPC_MEMORY_FIELDS = ["attitude", "spent", "spentEpoch", "knockedOut", "helped", "met", "discount", "readAdv", "caughtLying", "bullied", "revealed", "talked", "interacted"];

function rememberNpc(npc) {
  if (npc.attitude === undefined && !npc.met && !npc.talked) return;
  const record = {};
  for (const field of NPC_MEMORY_FIELDS) {
    if (npc[field] !== undefined && npc[field] !== false) record[field] = npc[field];
  }
  worldMemory.npcs[npc.id] = record;
}

function restoreNpc(npc) {
  const record = worldMemory.npcs[npc.id];
  if (record) Object.assign(npc, record);
}

function rememberDefeat(enemy) {
  if (!enemy?.id || String(enemy.id).startsWith("brawl:") || String(enemy.id).startsWith("site:")) return;
  worldMemory.defeated[enemy.id] = 1;
}

function rememberSites(list) {
  for (const site of list) {
    if (site.done) worldMemory.sites[site.id] = 1;
  }
}

function rememberChunk(chunk) {
  for (const npc of chunk.npcs) rememberNpc(npc);
  for (const npc of chunk.indoors || []) rememberNpc(npc);
  if (chunk.sites) rememberSites(chunk.sites);
}

function rememberLoadedWorld() {
  for (const chunk of chunks.values()) rememberChunk(chunk);
  rememberNpc(tavernkeeper);
  for (const patron of tavernPatrons) rememberNpc(patron);
  rememberSites(skillSites);
}

function decorateChunk(chunk) {
  for (const npc of chunk.npcs) restoreNpc(npc);
  chunk.signs = signsForChunk(chunk.cx, chunk.cy);
  chunk.dungeon = dungeonForChunk(chunk.cx, chunk.cy, chunk);
  const site = skillSiteForChunk(chunk.cx, chunk.cy, chunk);
  chunk.sites = site ? [site] : [];
  if (site) skillSitesDirty = true;
  decoratePlaces(chunk);
}

function unloadFarChunks(pcx, pcy, radiusX, radiusY) {
  const keepX = radiusX + UNLOAD_MARGIN;
  const keepY = radiusY + UNLOAD_MARGIN;
  for (const [key, chunk] of chunks) {
    if (Math.abs(chunk.cx - pcx) <= keepX && Math.abs(chunk.cy - pcy) <= keepY) continue;
    rememberChunk(chunk);
    if (chunk.sites?.length) skillSitesDirty = true;
    releaseBake(chunk);
    chunks.delete(key);
    chunkTerrain.delete(key);
  }
  for (const [key, record] of chunkTerrain) {
    if (Math.abs(record.cx - pcx) > keepX + 1 || Math.abs(record.cy - pcy) > keepY + 1) chunkTerrain.delete(key);
  }
}

// ------------------------------------------------------------------ Taverns in any settlement

function nearestTavern() {
  if (gameMode !== "world" || !worldModel) return null;
  let best = null;
  let bestDistance = Infinity;
  for (const building of worldModel.buildings) {
    if (building.kind !== "Tavern") continue;
    const distance = Math.hypot(building.entryX - player.x, building.entryY - player.y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = building;
    }
  }
  return best;
}

function prepareTavernFor(building, { fresh = false } = {}) {
  const settlement = worldModel?.settlement;
  const innName = building?.label || "the tavern";
  const innKey = building?.id || "tavern";
  if (innKey === currentBoardKey) return;
  if (!fresh) {
    rememberNpc(tavernkeeper);
    for (const patron of tavernPatrons) rememberNpc(patron);
    rememberSites(sceneSites);
  }
  const isVale = !!settlement?.vale;
  const random = worldRandom("innkeep", innKey);
  const ancestry = isVale ? "Human" : weightedChoice(random, SETTLEMENT_WEIGHTS[settlement?.flavor] || ancestryWeights.village);
  const gender = isVale ? "Woman" : weightedChoice(random, genderWeights.village);
  for (const field of NPC_MEMORY_FIELDS) delete tavernkeeper[field];
  Object.assign(tavernkeeper, {
    id: `tavernkeep:${innKey}`,
    name: isVale ? "Mara Hearth" : `${randomChoice(random, firstNames)} ${randomChoice(random, surnames)}`,
    ancestry,
    gender,
    personality: isVale ? "ESFJ" : weightedChoice(random, mbtiWeights),
    mood: isVale ? "Busy" : randomChoice(random, moods),
    homeName: innName,
    appearance: isVale ? MARA_APPEARANCE : makeAppearance(random, ancestry, gender, "Tavernkeep"),
    speech: "",
    speechTimer: 0,
    x: 8.5 * TILE,
    y: 3.5 * TILE,
    dc: undefined,
    hook: undefined,
    secret: undefined,
  });
  restoreNpc(tavernkeeper);
  createTavernPatrons(innKey, innName, settlement);
  currentBoardKey = innKey;
  tavernKeeperFirstName = tavernkeeper.name.split(" ")[0];
  pickQuestTemplates();
  // The stage belongs to this inn, whichever one it is.
  const stageDef = SITE_DEFS.find((item) => item.id === "tavern_stage");
  sceneSites = stageDef ? [{ ...stageDef, id: `tavern_stage@${innKey}`, baseId: "tavern_stage", title: `${innName} Stage`, x: stageDef.tileX * TILE, y: stageDef.tileY * TILE, mode: "tavern", done: !!worldMemory.sites[`tavern_stage@${innKey}`], failEpoch: null }] : [];
  skillSitesDirty = true;
  refreshSkillSites();
}

// ------------------------------------------------------------------ Quests near where they're given

function objectiveChunkFor(template, settlement) {
  const baseCx = worldToChunk(settlement.x);
  const baseCy = worldToChunk(settlement.y);
  const random = worldRandom("objective", settlement.id, template.id, questIdCounter);
  if (template.area === "village") {
    const reach = Math.max(0, Math.floor(settlement.radius / CHUNK_TILES) - 1);
    return [baseCx + Math.round((random() - 0.5) * reach), baseCy + Math.round((random() - 0.5) * reach), random];
  }
  const near = [];
  const far = [];
  for (let ring = 2; ring <= 10; ring += 1) {
    for (let cy = baseCy - ring; cy <= baseCy + ring; cy += 1) {
      for (let cx = baseCx - ring; cx <= baseCx + ring; cx += 1) {
        if (Math.max(Math.abs(cx - baseCx), Math.abs(cy - baseCy)) !== ring) continue;
        // Nothing is ever asked of you out at sea.
        if (landHeightAt(cx * CHUNK_SIZE + CHUNK_SIZE / 2, cy * CHUNK_SIZE + CHUNK_SIZE / 2) < 0.02) continue;
        const area = getAreaProfile(cx, cy);
        if (area.id === template.area) near.push([cx, cy]);
        else if (area.id !== "village") far.push([cx, cy]);
      }
    }
    if (near.length >= 4) break;
  }
  const pick = near.length ? randomChoice(random, near) : far.length ? randomChoice(random, far) : [baseCx + 3, baseCy];
  return [pick[0], pick[1], random];
}

// ------------------------------------------------------------------ Saving

const SAVE_KEY = "waymark-vale.save.v1";
// Bumped when the world's layout changes, so an old save can't drop you into the sea.
const WORLD_VERSION = 2;
const AUTOSAVE_SECONDS = 15;
let autosaveTimer = 0;
let saveDisabled = false;

function saveGame() {
  if (saveDisabled || !booted || !player.record || (creator && creatorRequired)) return false;
  rememberLoadedWorld();
  const atWorld = gameMode === "world";
  const position = atWorld ? { x: snapToTileCenter(player.x), y: snapToTileCenter(player.y) } : worldReturnPosition;
  const data = {
    version: 1,
    world: WORLD_VERSION,
    seed: worldSeed,
    x: position.x,
    y: position.y,
    clock: worldClock,
    zoom: targetZoom,
    level: player.level,
    xp: player.xp,
    gold: player.gold,
    hp: player.hp,
    reputation: player.reputation,
    pendingAsi: player.pendingAsi || 0,
    asiGains: player.asiGains || {},
    feats: player.feats || [],
    hitDiceLeft: player.hitDiceLeft,
    res: player.res,
    magic: player.magic || null,
    activeSpells: (player.activeSpells || []).map((entry) => ({ ...entry })),
    concentration: player.concentration && (player.activeSpells || []).some((entry) => entry.castId === player.concentration.castId) ? player.concentration : null,
    minutesElapsed: player.minutesElapsed || 0,
    exhaustion: player.exhaustion || 0,
    tempHp: player.tempHp || 0,
    restEpoch: player.restEpoch || 0,
    inventory: player.inventory,
    equipment: player.equipment,
    gear: player.gear || null,
    itemUidCounter,
    quests: activeQuests.map((quest) => ({ id: quest.id, marker: quest.marker, templateId: quest.template.id, reward: quest.template.reward, xp: quest.template.xp, x: quest.x, y: quest.y, completed: quest.completed, boardKey: quest.boardKey })),
    questsDone: [...completedQuestIds],
    questIdCounter,
    memory: worldMemory,
    party: (player.party || []).map((comp) => ({ ...comp, statuses: [], cfx: null, anim: null, moving: false })),
    partyRefusals: player.partyRefusals || {},
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    return false;
  }
}

// A hero from before the continent keeps everything they carry and have earned, and
// sets out from the Vale. Places they knew are gone, so what was remembered of them goes too.
function moveSaveToCurrentWorld(data) {
  if (data.world === WORLD_VERSION) return data;
  return { ...data, world: WORLD_VERSION, x: 0, y: 0, memory: freshWorldMemory(), quests: [], arrivedInNewWorld: true };
}

function readSave() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    return data && data.version === 1 ? moveSaveToCurrentWorld(data) : null;
  } catch (error) {
    return null;
  }
}

function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (error) {
    // Storage may be unavailable; the game simply won't keep anything.
  }
}

// The last save that opened properly is kept beside the current one. If the current one
// won't open, that one is used, and the broken one is set aside rather than written over.
const GOOD_SAVE_KEY = `${SAVE_KEY}.good`;
// Drops anything in a save that isn't what it should be, so one bad entry can't take the rest with it.
function mendSave(data) {
  const things = (list) => (Array.isArray(list) ? list.filter((entry) => entry && typeof entry === "object") : []);
  const lookup = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : null);
  const number = (value, fallback) => (Number.isFinite(value) ? value : fallback);
  data.inventory = things(data.inventory).filter((item) => itemCatalog[item.id] || item.name);
  for (const item of data.inventory) if (item.uid === undefined) item.uid = `mended-${Math.random().toString(36).slice(2)}`;
  data.party = things(data.party).filter((comp) => comp.id && (comp.name || comp.kind));
  data.quests = things(data.quests);
  data.activeSpells = things(data.activeSpells);
  if (!Array.isArray(data.questsDone)) data.questsDone = [];
  for (const key of ["equipment", "gear", "memory", "magic", "res", "asiGains", "partyRefusals", "concentration"]) data[key] = lookup(data[key]);
  data.level = number(Number(data.level), 1);
  for (const key of ["xp", "gold", "exhaustion", "tempHp", "minutesElapsed", "pendingAsi", "reputation"]) data[key] = Math.max(key === "reputation" ? -Infinity : 0, number(data[key], 0));
  data.hp = number(data.hp, 1);
  if (!Number.isFinite(data.clock)) delete data.clock;
  if (!Number.isFinite(data.zoom)) delete data.zoom;
  data.x = number(data.x, player.x);
  data.y = number(data.y, player.y);
  return data;
}

function loadSaveSafely(data) {
  const store = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      // No room for a spare copy.
    }
  };
  const raw = localStorage.getItem(SAVE_KEY);
  try {
    // With the pack or the level gone, the save before this one is the better one.
    if (!Array.isArray(data.inventory) || !Number.isFinite(Number(data.level))) throw new Error("The heart of this save is missing");
    applySave(mendSave(data));
    if (!saveDisabled && raw) store(GOOD_SAVE_KEY, raw);
    return;
  } catch (error) {
    console.error("This save wouldn't open", error);
  }
  if (raw) store(`${SAVE_KEY}.broken`, raw);
  try {
    const older = JSON.parse(localStorage.getItem(GOOD_SAVE_KEY) || "null");
    if (older && older.seed === data.seed) {
      // Nothing half-read may linger.
      Object.assign(player, { inventory: [], party: [], activeSpells: [], concentration: null, gear: null });
      applySave(mendSave(moveSaveToCurrentWorld(older)));
      logEvent("Begin", "Your last save was damaged, so this is the one before it.");
      return;
    }
  } catch (error) {
    console.error("Nor would the one before it", error);
  }
  try {
    applySave(mendSave(data));
  } catch (error) {
    console.error("What was left of the save didn't help either", error);
  }
  logEvent("Begin", "Part of your save couldn't be read. What could be is here.");
}

function applySave(data) {
  player.level = clamp(Math.round(data.level) || 1, 1, 20);
  player.xp = data.xp || 0;
  player.gold = data.gold || 0;
  player.reputation = data.reputation || 0;
  player.pendingAsi = data.pendingAsi || 0;
  player.asiGains = data.asiGains || {};
  player.feats = (Array.isArray(data.feats) ? data.feats : []).filter((entry) => FEATS[entry?.id]).map((entry) => ({ ...entry, picks: entry.picks || {} }));
  countImprovements();
  player.proficiencyBonus = proficiencyForLevel(player.level);
  player.stats = finalAbilityScores(player.record);
  for (const [key, amount] of Object.entries(player.asiGains)) player.stats[key] += amount;
  player.maxHp = maxHitPointsFor(player.record, player.level, player.stats);
  player.hp = clamp(data.hp, 1, player.maxHp);
  player.hitDiceLeft = data.hitDiceLeft ?? player.level;
  player.magic = data.magic || null;
  player.minutesElapsed = data.minutesElapsed || 0;
  player.activeSpells = data.activeSpells || [];
  player.concentration = data.concentration || null;
  player.exhaustion = data.exhaustion || 0;
  player.tempHp = data.tempHp || 0;
  ensureMagic();
  player.res = data.res || freshResources(player.record, player.level);
  migrateResources();
  player.restEpoch = data.restEpoch || 0;
  player.inventory = data.inventory || [];
  player.equipment = data.equipment || player.equipment;
  player.gear = data.gear || null;
  itemUidCounter = data.itemUidCounter || itemUidCounter;
  worldClock = data.clock ?? worldClock;
  worldMemory = { ...freshWorldMemory(), ...(data.memory || {}) };
  player.party = data.party || [];
  player.partyRefusals = data.partyRefusals || {};
  if (typeof refreshParty === "function") refreshParty();
  completedQuestIds = new Set(data.questsDone || []);
  questIdCounter = data.questIdCounter || 0;
  activeQuests = (data.quests || []).map((quest) => {
    const template = questTemplates.find((item) => item.id === quest.templateId);
    if (!template) return null;
    return { id: quest.id, marker: quest.marker, template: { ...template, reward: quest.reward, xp: quest.xp }, x: quest.x, y: quest.y, completed: quest.completed, boardKey: quest.boardKey };
  }).filter(Boolean);
  if (data.zoom) {
    targetZoom = data.zoom;
    cameraZoom = data.zoom;
  }
  placePlayerAt(data.x, data.y);
  for (const site of starterSites) {
    if (worldMemory.sites[site.id]) site.done = true;
  }
  skillSitesDirty = true;
  syncPlayerDerived();
}

function placePlayerAt(x, y) {
  let spot = { x: snapToTileCenter(x), y: snapToTileCenter(y) };
  gameMode = "world";
  // In case anything now stands where the hero was saved, step to the nearest clear tile.
  outer: for (let ring = 0; ring < 12; ring += 1) {
    for (let oy = -ring; oy <= ring; oy += 1) {
      for (let ox = -ring; ox <= ring; ox += 1) {
        if (Math.max(Math.abs(ox), Math.abs(oy)) !== ring) continue;
        const px = spot.x + ox * TILE;
        const py = spot.y + oy * TILE;
        if (!isBlocked(px, py, { ignoreNpcs: true, ignoreAnimals: true, ignoreHostiles: true })) {
          spot = { x: px, y: py };
          break outer;
        }
      }
    }
  }
  player.x = spot.x;
  player.y = spot.y;
  player.fromX = spot.x;
  player.fromY = spot.y;
  player.targetX = spot.x;
  player.targetY = spot.y;
  player.moving = false;
  player.moveProgress = 0;
  cameraFollow.x = spot.x;
  cameraFollow.y = spot.y;
}

function updateAutosave(delta) {
  autosaveTimer += delta;
  if (autosaveTimer < AUTOSAVE_SECONDS) return;
  autosaveTimer = 0;
  saveGame();
}

window.addEventListener("pagehide", () => saveGame());
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") saveGame();
});
