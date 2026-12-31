"use strict";
// Tarrowmark: the great continent the game begins on. (The lands across the sea are in
// isles.js, and are built by the same code.) Its coasts, mountains,
// great rivers, seas and major towns are designed by hand below. Climate then
// follows from geography: it gets colder to the north and with height, and the
// wet west winds drop their rain on the western slopes, leaving dry land behind
// the mountains. Smaller details (villages, roads, scenery) come from the seed.
//
// Layout is given as (u, v): 0-1 across the map from west to east and north to south.

const CONTINENT_NAME = "Tarrowmark";
const CONT_W = 320; // chunks
const CONT_H = 240;
const CONT_CELL = 2; // chunks per climate cell
const RASTER_W = WORLD_W / CONT_CELL; // the whole world's climate, cell by cell
const RASTER_H = WORLD_H / CONT_CELL;
// Waymark Vale sits at the world origin, so this is where the origin falls on the map.
const VALE_U = 0.38;
const VALE_V = 0.46;

const COAST = [
  [0.14, 0.20], [0.20, 0.13], [0.28, 0.07], [0.38, 0.04], [0.47, 0.05], [0.54, 0.10], [0.60, 0.09], [0.68, 0.12],
  [0.78, 0.10], [0.87, 0.14], [0.93, 0.22], [0.90, 0.30], [0.95, 0.38], [0.96, 0.48], [0.93, 0.56], [0.96, 0.66],
  [0.93, 0.76], [0.87, 0.85], [0.79, 0.91], [0.72, 0.87], [0.68, 0.76], [0.64, 0.66], [0.60, 0.60], [0.55, 0.60],
  [0.51, 0.67], [0.49, 0.76], [0.44, 0.86], [0.37, 0.94], [0.28, 0.92], [0.21, 0.84], [0.16, 0.74], [0.10, 0.67],
  [0.07, 0.58], [0.11, 0.50], [0.16, 0.45], [0.13, 0.40], [0.06, 0.36], [0.05, 0.28], [0.09, 0.24],
];

// Offshore islands, in chunks.
const ISLANDS = [
  { u: 0.03, v: 0.72, r: 6 }, { u: 0.62, v: 0.94, r: 7 }, { u: 0.022, v: 0.17, r: 4 }, { u: 0.975, v: 0.88, r: 5 }, { u: 0.56, v: 0.8, r: 4 },
];

// Inland seas, in chunks. These behave exactly like the coast.
const INLAND_SEAS = [
  { name: "Mirrormere", u: 0.33, v: 0.245, rx: 12, ry: 8 },
  { name: "The Saltpan", u: 0.84, v: 0.5, rx: 14, ry: 8 },
  { name: "Stillwater", u: 0.52, v: 0.44, rx: 6, ry: 4 },
];

const RANGES = [
  { name: "The Greywall", peak: 0.96, width: 11, points: [[0.56, 0.13], [0.60, 0.27], [0.57, 0.40], [0.62, 0.53]] },
  { name: "The Frostfangs", peak: 0.86, width: 8, points: [[0.24, 0.13], [0.33, 0.095], [0.43, 0.10]] },
  { name: "Westwatch Fells", peak: 0.66, width: 7, points: [[0.10, 0.31], [0.12, 0.22]] },
  { name: "The Copperbacks", peak: 0.74, width: 8, points: [[0.77, 0.59], [0.83, 0.70], [0.87, 0.79]] },
  { name: "The Cinder Peaks", peak: 0.84, width: 7, points: [[0.82, 0.21], [0.85, 0.30]] },
  { name: "The Greenspine", peak: 0.52, width: 7, points: [[0.30, 0.71], [0.33, 0.86]] },
  { name: "Thornback Hills", peak: 0.5, width: 8, points: [[0.22, 0.38], [0.30, 0.36]] },
];

// Burnt country around the volcanoes, whatever the climate would otherwise make it.
const ASHLANDS = [{ u: 0.835, v: 0.26, r: 20 }];

const RIVERS = [
  { name: "River Aster", width: 130, points: [[0.575, 0.31], [0.47, 0.345], [0.40, 0.385], [0.30, 0.45], [0.215, 0.445], [0.15, 0.42]] },
  { name: "The Silverrun", width: 110, points: [[0.565, 0.455], [0.50, 0.53], [0.47, 0.60], [0.515, 0.68]] },
  { name: "The Longwater", width: 120, points: [[0.34, 0.12], [0.31, 0.20], [0.31, 0.27], [0.22, 0.335], [0.04, 0.33]] },
  { name: "Birchwater", width: 70, tributary: true, points: [[0.47, 0.15], [0.38, 0.215], [0.335, 0.235]] },
  { name: "Cold Wash", width: 90, points: [[0.62, 0.22], [0.66, 0.16], [0.72, 0.08]] },
  { name: "The Reedflow", width: 110, points: [[0.295, 0.74], [0.24, 0.72], [0.18, 0.80], [0.13, 0.84]] },
  { name: "Serpent Run", width: 110, points: [[0.335, 0.79], [0.385, 0.86], [0.39, 0.97]] },
  { name: "Ember Wash", width: 80, points: [[0.625, 0.37], [0.70, 0.41], [0.76, 0.47], [0.83, 0.50]] },
  { name: "The Copper River", width: 110, points: [[0.80, 0.645], [0.75, 0.69], [0.71, 0.74], [0.65, 0.75]] },
  { name: "Harrow Beck", width: 80, points: [[0.28, 0.385], [0.25, 0.50], [0.20, 0.58], [0.05, 0.62]] },
];

const MAJOR_PLACES = [
  // Cities
  ["Corvane", 0.195, 0.47, "city", "river"], ["Kingsmeet", 0.475, 0.385, "city", "river"], ["Saltmere", 0.575, 0.555, "city", "river"],
  ["Wintermouth", 0.50, 0.085, "city", "mining"], ["Ilmarch", 0.355, 0.87, "city", "river"], ["Dunmarrow", 0.725, 0.70, "city", "river"],
  ["Karsholm", 0.745, 0.165, "city", "river"],
  // Towns
  ["Aldenbrook", 0.305, 0.325, "town", "river"], ["Thornwick", 0.215, 0.285, "town", "forest"], ["Greyfold", 0.525, 0.25, "town", "forest"],
  ["Pinehallow", 0.375, 0.185, "town", "forest"], ["Barrowmere", 0.125, 0.355, "town", "river"], ["Hollin Ford", 0.295, 0.42, "town", "river"],
  ["Wrenfield", 0.265, 0.52, "town", "farming"], ["Marlstead", 0.44, 0.535, "town", "farming"], ["Fenwatch", 0.175, 0.62, "town", "river"],
  ["Reedmouth", 0.215, 0.765, "town", "river"], ["Mirewick", 0.135, 0.56, "town", "river"], ["Verdance", 0.275, 0.655, "town", "forest"],
  ["Palmwatch", 0.42, 0.78, "town", "river"], ["Stonepass", 0.60, 0.385, "town", "mining"], ["Ironholt", 0.635, 0.24, "town", "mining"],
  ["Tarnhelm", 0.545, 0.145, "town", "mining"], ["Emberfall", 0.70, 0.375, "town", "river"], ["Dryford", 0.745, 0.49, "town", "river"],
  ["Cinderhold", 0.79, 0.335, "town", "mining"], ["Sandgate", 0.83, 0.615, "town", "farming"], ["Mirage Well", 0.885, 0.70, "town", "farming"],
  ["Copperton", 0.785, 0.675, "town", "mining"], ["Gullhaven", 0.675, 0.645, "town", "river"], ["Southwatch", 0.785, 0.85, "town", "farming"],
  ["Frostgate", 0.265, 0.16, "town", "mining"], ["Whitecairn", 0.64, 0.125, "town", "mining"], ["Eastmarch", 0.895, 0.41, "town", "farming"],
  ["Highmoor", 0.89, 0.55, "town", "farming"], ["Harrowgate", 0.355, 0.60, "town", "farming"], ["Goldmeadow", 0.455, 0.46, "town", "farming"],
];

const MAP_LABELS = [
  { text: "The Western Deep", u: 0.025, v: 0.5, kind: "water" }, { text: "Saltmere Gulf", u: 0.585, v: 0.72, kind: "water" },
  { text: "The Frozen Sea", u: 0.72, v: 0.04, kind: "water" }, { text: "The Sunward Sea", u: 0.60, v: 0.885, kind: "water" },
  { text: "Bay of Gulls", u: 0.075, v: 0.43, kind: "water" }, { text: "Mirrormere", u: 0.33, v: 0.245, kind: "lake" },
  { text: "The Saltpan", u: 0.84, v: 0.5, kind: "lake" }, { text: "The Greywall", u: 0.615, v: 0.31, kind: "land" },
  { text: "The Frostfangs", u: 0.34, v: 0.085, kind: "land" }, { text: "The Copperbacks", u: 0.845, v: 0.745, kind: "land" },
  { text: "The Cinder Peaks", u: 0.84, v: 0.235, kind: "land" }, { text: "The Greenspine", u: 0.32, v: 0.76, kind: "land" },
];

// The nearest of these names the country you are walking through.
const REGIONS = [
  ["The Frostmarch", 0.36, 0.09], ["The Pale Reach", 0.18, 0.20], ["Birchhold", 0.44, 0.22], ["The Karsh Uplands", 0.71, 0.21],
  ["The Cinderlands", 0.84, 0.27], ["Thornmark", 0.24, 0.33], ["The Gull Coast", 0.11, 0.40], ["The Amberlands", 0.38, 0.47],
  ["The Greywall", 0.60, 0.33], ["The Ember Steppe", 0.72, 0.43], ["The Salt Shore", 0.86, 0.48], ["Wesmark", 0.19, 0.54],
  ["The Drowned March", 0.17, 0.70], ["The Silver Vale", 0.48, 0.60], ["The Glass Sands", 0.82, 0.60], ["The Copperlands", 0.76, 0.75],
  ["The Sunward Coast", 0.81, 0.87], ["The Verdant Reach", 0.33, 0.82], ["The Long Shore", 0.45, 0.76],
];

// The islands' countries, seas and ranges, in Tarrowmark's own measure (so past 0-1).
for (const land of ISLE_LANDS) {
  const at = (u, v) => [(land.x + u * land.w) / CONT_W, (land.y + v * land.h) / CONT_H];
  for (const [name, u, v] of land.regions) REGIONS.push([name, ...at(u, v)]);
  for (const range of land.ranges) {
    const [u, v] = at(...range.points[Math.floor(range.points.length / 2)]);
    MAP_LABELS.push({ text: range.name, u, v, kind: "land" });
  }
  for (const sea of land.seas) {
    const [u, v] = at(sea.u, sea.v);
    MAP_LABELS.push({ text: sea.name, u, v, kind: "lake" });
  }
  for (const ash of land.ash || []) {
    const [u, v] = at(ash.u, ash.v);
    ASHLANDS.push({ u, v, r: ash.r });
  }
}

// ------------------------------------------------------------------ Conversions

function worldToU(x) {
  return x / (CHUNK_SIZE * CONT_W) + VALE_U;
}

function worldToV(y) {
  return y / (CHUNK_SIZE * CONT_H) + VALE_V;
}

function uToWorld(u) {
  return (u - VALE_U) * CHUNK_SIZE * CONT_W;
}

function vToWorld(v) {
  return (v - VALE_V) * CHUNK_SIZE * CONT_H;
}

function worldExtents() {
  return { left: frameToWorldX(WORLD_X0), right: frameToWorldX(WORLD_X0 + WORLD_W), top: frameToWorldY(WORLD_Y0), bottom: frameToWorldY(WORLD_Y0 + WORLD_H) };
}

// ------------------------------------------------------------------ Building the land

let continentCache = null;

function getContinent() {
  if (!continentCache) continentCache = buildContinent();
  return continentCache;
}

function polylineDistance(px, py, points) {
  let best = Infinity;
  for (let k = 0; k < points.length - 1; k += 1) {
    const [ax, ay] = points[k];
    const [bx, by] = points[k + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    best = Math.min(best, Math.hypot(px - (ax + dx * t), py - (ay + dy * t)));
  }
  return best;
}

function coastDistance(px, py, polygon) {
  let inside = false;
  let best = Infinity;
  for (let a = 0, b = polygon.length - 1; a < polygon.length; b = a, a += 1) {
    const [ax, ay] = polygon[a];
    const [bx, by] = polygon[b];
    if ((ay > py) !== (by > py) && px < ((bx - ax) * (py - ay)) / (by - ay) + ax) inside = !inside;
    const dx = bx - ax;
    const dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    best = Math.min(best, Math.hypot(px - (ax + dx * t), py - (ay + dy * t)));
  }
  return inside ? best : -best;
}

function rasterIndex(i, j) {
  return j * RASTER_W + i;
}

// Raises one land inside its frame. Noise is read at the frame's place in the world, so
// every land has a shape of its own; Tarrowmark's frame is at 0, 0.
function buildLand(def) {
  const W = def.w / CONT_CELL;
  const H = def.h / CONT_CELL;
  const rasterIndex = (i, j) => j * W + i;
  // Tarrowmark keeps its original sums, so that not one tile of it moves by a rounding error.
  const toWorld = def.id === "tarrowmark" ? (u, v) => ({ x: uToWorld(u), y: vToWorld(v) }) : (u, v) => ({ x: frameToWorldX(def.x + u * def.w), y: frameToWorldY(def.y + v * def.h) });
  const seedA = hashString("tarrowmark:coast");
  const seedB = hashString("tarrowmark:coast-fine");
  const seedC = hashString("tarrowmark:hills");
  const seedD = hashString("tarrowmark:ridge");
  const seedE = hashString("tarrowmark:weather");
  const height = new Float32Array(W * H);
  const temp = new Float32Array(W * H);
  const rain = new Float32Array(W * H);
  const toChunks = (points) => points.map(([u, v]) => [u * def.w, v * def.h]);
  const coast = def.coast && toChunks(def.coast);
  const ranges = def.ranges.map((range) => ({ ...range, line: toChunks(range.points) }));
  const towns = def.places.map(([name, u, v, rank, flavor, port]) => ({ name, u, v, rank, flavor, port: !!port }));

  // 1. Height: land rises from the coast, with hills and mountain chains on top.
  for (let j = 0; j < H; j += 1) {
    for (let i = 0; i < W; i += 1) {
      const px = (i + 0.5) * CONT_CELL;
      const py = (j + 0.5) * CONT_CELL;
      const u = (px + def.x) / CONT_W;
      const v = (py + def.y) / CONT_H;
      let sd = coast ? coastDistance(px, py, coast) : -90;
      sd += (fractalNoise(u * 9, v * 6.75, seedA) - 0.5) * 30 + (fractalNoise(u * 34, v * 25, seedB) - 0.5) * 11;
      for (const island of def.isles) {
        const rx = island.rx || island.r;
        const ry = island.ry || island.r;
        const small = Math.min(rx, ry);
        const reach = Math.hypot((px - island.u * def.w) / rx, (py - island.v * def.h) / ry);
        let edge = (1 - reach) * small + (fractalNoise(u * 40, v * 30, seedB) - 0.5) * 5;
        if (small > 10) edge += (fractalNoise(u * 16, v * 12, seedA) - 0.5) * small * 1.5;
        if (edge > sd) sd = edge;
      }
      for (const sea of def.seas) {
        const reach = Math.hypot((px - sea.u * def.w) / sea.rx, (py - sea.v * def.h) / sea.ry);
        const edge = (reach - 1) * Math.min(sea.rx, sea.ry) + (fractalNoise(u * 30, v * 22, seedB) - 0.5) * 5;
        if (edge < sd) sd = edge;
      }
      // Ocean all the way round: the edge of the map is never land.
      sd = Math.min(sd, Math.min(px, py, def.w - px, def.h - py) - 5);
      if (sd < 0) {
        height[rasterIndex(i, j)] = Math.max(-1, sd / 60);
        continue;
      }
      const rolling = fractalNoise(u * 7, v * 5.25, seedC);
      let h = 0.02 + smoothStep(sd, 0, 26) * 0.13 + rolling * rolling * 0.26;
      for (const range of ranges) {
        const distance = polylineDistance(px, py, range.line);
        if (distance > range.width * 2.6) continue;
        const ridge = 1 - Math.abs(fractalNoise(u * 26, v * 19.5, seedD) - 0.5) * 2;
        const lift = range.peak * Math.exp(-((distance / range.width) ** 2)) * (0.62 + ridge * 0.38);
        h = Math.max(h, lift) + lift * 0.05;
      }
      height[rasterIndex(i, j)] = Math.min(0.99, h);
    }
  }

  // 2. Towns need firm, fairly level ground, and the Vale is always gentle country.
  const flatten = (u, v, radius, floor, ceiling) => {
    const ci = u * W;
    const cj = v * H;
    for (let j = Math.max(0, Math.floor(cj - radius)); j <= Math.min(H - 1, Math.ceil(cj + radius)); j += 1) {
      for (let i = Math.max(0, Math.floor(ci - radius)); i <= Math.min(W - 1, Math.ceil(ci + radius)); i += 1) {
        const weight = 1 - smoothStep(Math.hypot(i + 0.5 - ci, j + 0.5 - cj), radius * 0.45, radius);
        if (weight <= 0) continue;
        const index = rasterIndex(i, j);
        const target = clamp(height[index], floor, ceiling);
        height[index] += (target - height[index]) * weight;
      }
    }
  };
  if (def.id === "tarrowmark") flatten(VALE_U, VALE_V, 9, 0.2, 0.28);
  else for (const town of towns) if (town.port) moveToShore(town, height, W, H);
  for (const town of towns) flatten(town.u, town.v, town.rank === "city" ? 5 : 4, 0.07, 0.46);

  // 3. Great rivers, meandering between their hand-placed bends.
  const rivers = [];
  for (const river of def.rivers) rivers.push(traceRiver(river, seedD, toWorld));

  // 4. Temperature: cold in the north, and colder with height.
  for (let j = 0; j < H; j += 1) {
    for (let i = 0; i < W; i += 1) {
      const u = ((i + 0.5) * CONT_CELL + def.x) / CONT_W;
      const v = ((j + 0.5) * CONT_CELL + def.y) / CONT_H;
      const across = (j + 0.5) / H;
      const warmth = def.climate ? def.climate[0] + (def.climate[1] - def.climate[0]) * across : (v - 0.03) / 0.92;
      const index = rasterIndex(i, j);
      const land = Math.max(0, height[index]);
      // Climate bands wander: a straight line of latitude would look ruled on.
      const wander = (fractalNoise(u * 4.5, v * 3.5, seedE + 3) - 0.5) * 0.17 + (fractalNoise(u * 14, v * 11, seedE + 4) - 0.5) * 0.05;
      temp[index] = clamp(warmth + wander / 0.92 - Math.max(0, land - 0.3) * 0.5, 0, 1);
    }
  }

  // 5. Rain: west winds pick up water over the sea, then lose it crossing the land,
  //    and most of all when they climb a mountain. What is left falls further east.
  for (let j = 0; j < H; j += 1) {
    let carried = 1;
    let previous = -1;
    for (let i = 0; i < W; i += 1) {
      const index = rasterIndex(i, j);
      const h = height[index];
      if (h < 0) {
        carried = Math.min(1, carried + 0.05);
        rain[index] = carried * 0.8;
      } else {
        const climb = Math.max(0, h - Math.max(previous, 0));
        const loss = Math.min(0.42, 0.0028 + Math.max(0, climb - 0.012) * 2.6);
        rain[index] = clamp(carried * 0.84 + climb * 1.6, 0, 1);
        carried = Math.max(0.1, carried * (1 - loss));
      }
      previous = h;
    }
  }
  // Weather doesn't keep to rows: spread it out, then let it drift about.
  blurRaster(rain, 8, W, H);
  const settled = rain.slice();
  for (let j = 0; j < H; j += 1) {
    for (let i = 0; i < W; i += 1) {
      const u = (i * CONT_CELL + def.x) / CONT_W;
      const v = (j * CONT_CELL + def.y) / CONT_H;
      const si = clamp(Math.round(i + (fractalNoise(u * 6, v * 4.5, seedE + 5) - 0.5) * 34), 0, W - 1);
      const sj = clamp(Math.round(j + (fractalNoise(u * 6, v * 4.5, seedE + 6) - 0.5) * 34), 0, H - 1);
      rain[rasterIndex(i, j)] = clamp(settled[rasterIndex(si, sj)] + (fractalNoise(u * 11, v * 8, seedE + 7) - 0.5) * 0.12, 0, 1);
    }
  }
  blurRaster(rain, 2, W, H);

  // An island is too small for its mountains to dry the wind, so its weather is given.
  if (def.climate) {
    for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
      const u = (i * CONT_CELL + def.x) / CONT_W;
      const v = (j * CONT_CELL + def.y) / CONT_H;
      const index = rasterIndex(i, j);
      rain[index] = clamp(rain[index] + def.wet + (fractalNoise(u * 8, v * 6, seedE + 11) - 0.5) * 0.7, 0, 1);
    }
  }

  // 6. River valleys are green, even in the desert.
  const wet = (u, v, amount, reach) => {
    const ci = u * W;
    const cj = v * H;
    for (let j = Math.max(0, Math.floor(cj - reach)); j <= Math.min(H - 1, Math.ceil(cj + reach)); j += 1) {
      for (let i = Math.max(0, Math.floor(ci - reach)); i <= Math.min(W - 1, Math.ceil(ci + reach)); i += 1) {
        const index = rasterIndex(i, j);
        const gain = amount * (1 - Math.hypot(i + 0.5 - ci, j + 0.5 - cj) / reach);
        if (gain > 0) rain[index] = Math.max(rain[index], Math.min(1, rain[index] + gain * 0.12));
      }
    }
  };
  for (const river of rivers) {
    for (let k = 0; k < river.points.length; k += 3) {
      const point = river.points[k];
      wet((chunkFrameX(point.x) - def.x) / def.w, (chunkFrameY(point.y) - def.y) / def.h, 1, 3.5);
    }
  }

  for (const town of towns) Object.assign(town, toWorld(town.u, town.v));
  const land = { def, W, H, height, temp, rain, rivers, lakes: [], towns, streams: [] };
  addStreams(land);
  return land;
}

// Slides a port along until the sea is close by, without leaving dry land.
function moveToShore(town, height, W, H) {
  let best = null;
  const ti = town.u * W;
  const tj = town.v * H;
  for (let j = 5; j < H - 5; j += 1) for (let i = 5; i < W - 5; i += 1) {
    const away = Math.hypot(i - ti, j - tj);
    if (away > 16 || (best && away > best.score) || height[j * W + i] < 0.02) continue;
    let shore = 9;
    for (let dj = -5; dj <= 5; dj += 1) for (let di = -5; di <= 5; di += 1) {
      if (height[(j + dj) * W + i + di] < 0) shore = Math.min(shore, Math.hypot(di, dj));
    }
    const score = away + Math.abs(shore - 3) * 5;
    if (!best || score < best.score) best = { score, i, j };
  }
  if (!best) return;
  town.u = (best.i + 0.5) / W;
  town.v = (best.j + 0.5) / H;
}

function tarrowmarkDef() {
  return { id: "tarrowmark", name: CONTINENT_NAME, x: 0, y: 0, w: CONT_W, h: CONT_H, coast: COAST, isles: ISLANDS, seas: INLAND_SEAS, ranges: RANGES, rivers: RIVERS, places: MAJOR_PLACES.map((place) => [...place, TARROW_PORTS.includes(place[0])]) };
}

// Every land, set down in one ocean.
function buildContinent() {
  const size = RASTER_W * RASTER_H;
  const world = { height: new Float32Array(size).fill(-1), temp: new Float32Array(size), rain: new Float32Array(size).fill(0.6), rivers: [], lakes: [], towns: [], streams: [] };
  for (let j = 0; j < RASTER_H; j += 1) world.temp.fill(clamp(0.1 + (j / RASTER_H) * 0.9, 0, 1), j * RASTER_W, (j + 1) * RASTER_W);
  for (const def of [tarrowmarkDef(), ...ISLE_LANDS]) {
    const land = buildLand(def);
    const oi = (def.x - WORLD_X0) / CONT_CELL;
    const oj = (def.y - WORLD_Y0) / CONT_CELL;
    for (let j = 0; j < land.H; j += 1) {
      for (const field of ["height", "temp", "rain"]) world[field].set(land[field].subarray(j * land.W, (j + 1) * land.W), rasterIndex(oi, oj + j));
    }
    for (const kind of ["rivers", "lakes", "towns", "streams"]) world[kind].push(...land[kind]);
  }
  addIslets(world);
  shelveOcean(world.height);
  world.landmass = labelLandmasses(world.height);
  continentCache = world;
  world.segmentBins = binRiverSegments(world);
  return world;
}

function addIslets(world) {
  const seed = hashString("tarrowmark:islet-shape");
  for (const islet of getIslets()) {
    const reach = Math.ceil((islet.r + 8) / CONT_CELL);
    const ci = Math.round((islet.x - WORLD_X0) / CONT_CELL);
    const cj = Math.round((islet.y - WORLD_Y0) / CONT_CELL);
    REGIONS.push([islet.name, islet.x / CONT_W, islet.y / CONT_H]);
    for (let j = cj - reach; j <= cj + reach; j += 1) for (let i = ci - reach; i <= ci + reach; i += 1) {
      if (i < 0 || j < 0 || i >= RASTER_W || j >= RASTER_H) continue;
      const px = WORLD_X0 + (i + 0.5) * CONT_CELL;
      const py = WORLD_Y0 + (j + 0.5) * CONT_CELL;
      const edge = islet.r - Math.hypot(px - islet.x, py - islet.y) + (fractalNoise(px * 0.12, py * 0.12, seed) - 0.5) * 8;
      const index = rasterIndex(i, j);
      const hill = fractalNoise(px * 0.05, py * 0.05, seed + 1);
      world.height[index] = Math.max(world.height[index], edge < 0 ? edge / 60 : 0.02 + smoothStep(edge, 0, 9) * (0.1 + hill * hill * 0.7));
      world.rain[index] = clamp(0.3 + hill * 0.7, 0, 1);
    }
  }
}

// The sea bed falls away evenly from every shore. Cells next to land keep their exact
// depth, since that is what draws the coastline.
function shelveOcean(height) {
  const away = new Float32Array(height.length).fill(1e6);
  for (let k = 0; k < height.length; k += 1) if (height[k] > -0.03) away[k] = 0;
  const relax = (i, j, di, dj, cost) => {
    if (i + di < 0 || j + dj < 0 || i + di >= RASTER_W || j + dj >= RASTER_H) return;
    const index = rasterIndex(i, j);
    away[index] = Math.min(away[index], away[rasterIndex(i + di, j + dj)] + cost);
  };
  for (let j = 0; j < RASTER_H; j += 1) for (let i = 0; i < RASTER_W; i += 1) {
    relax(i, j, -1, 0, 1); relax(i, j, 0, -1, 1); relax(i, j, -1, -1, 1.41); relax(i, j, 1, -1, 1.41);
  }
  for (let j = RASTER_H - 1; j >= 0; j -= 1) for (let i = RASTER_W - 1; i >= 0; i -= 1) {
    relax(i, j, 1, 0, 1); relax(i, j, 0, 1, 1); relax(i, j, 1, 1, 1.41); relax(i, j, -1, 1, 1.41);
  }
  // Uneven banks and shoals, so the shelf doesn't look ruled.
  const seed = hashString("tarrowmark:sea-bed");
  for (let k = 0; k < height.length; k += 1) {
    if (away[k] <= 2.5) continue;
    const bank = 6 + fractalNoise((k % RASTER_W) * 0.045, Math.floor(k / RASTER_W) * 0.045, seed) * 17;
    height[k] = -0.045 - smoothStep(away[k], 2, bank) * 0.36;
  }
}

// Numbers each separate piece of land, so it's known what can be walked to from where.
// The open ocean is -1; a lake is 0.
function labelLandmasses(height) {
  const label = new Int16Array(height.length);
  const flood = (start, value, test) => {
    const stack = [start];
    label[start] = value;
    while (stack.length) {
      const k = stack.pop();
      const i = k % RASTER_W;
      for (const next of [i > 0 ? k - 1 : -1, i < RASTER_W - 1 ? k + 1 : -1, k - RASTER_W, k + RASTER_W]) {
        if (next < 0 || next >= height.length || label[next] || !test(height[next])) continue;
        label[next] = value;
        stack.push(next);
      }
    }
  };
  flood(0, -1, (h) => h < 0);
  let count = 0;
  for (let k = 0; k < height.length; k += 1) if (!label[k] && height[k] >= 0) flood(k, (count += 1), (h) => h >= 0);
  return label;
}

function rasterCellAt(x, y) {
  const i = clamp(Math.floor((chunkFrameX(x) - WORLD_X0) / CONT_CELL), 0, RASTER_W - 1);
  const j = clamp(Math.floor((chunkFrameY(y) - WORLD_Y0) / CONT_CELL), 0, RASTER_H - 1);
  return rasterIndex(i, j);
}

function landmassAt(x, y) {
  return getContinent().landmass[rasterCellAt(x, y)];
}

function blurRaster(field, passes, W, H) {
  const copy = new Float32Array(field.length);
  for (let pass = 0; pass < passes; pass += 1) {
    copy.set(field);
    for (let j = 1; j < H - 1; j += 1) {
      for (let i = 1; i < W - 1; i += 1) {
        const index = j * W + i;
        field[index] = (copy[index] * 2 + copy[index - 1] + copy[index + 1] + copy[index - W] + copy[index + W]) / 6;
      }
    }
  }
}

function traceRiver(def, seed, toWorld) {
  const random = mulberry32(hashString(`river:${def.name}`));
  const raw = def.points.map(([u, v]) => toWorld(u, v));
  const points = [];
  for (let k = 0; k < raw.length - 1; k += 1) {
    const a = raw[k];
    const b = raw[k + 1];
    const span = Math.hypot(b.x - a.x, b.y - a.y);
    const pieces = Math.max(4, Math.round(span / (CHUNK_SIZE * 1.2)));
    const nx = -(b.y - a.y) / (span || 1);
    const ny = (b.x - a.x) / (span || 1);
    const bendA = (random() - 0.5) * span * 0.12;
    for (let p = 0; p < pieces; p += 1) {
      const t = p / pieces;
      const wave = Math.sin(t * Math.PI) * bendA
        + (smoothNoise((a.x + (b.x - a.x) * t) * 0.00028, (a.y + (b.y - a.y) * t) * 0.00028, seed) - 0.5) * CHUNK_SIZE * 2.4 * Math.sin(t * Math.PI)
        + Math.sin(t * Math.PI * 7 + k) * CHUNK_SIZE * 0.22;
      points.push({ x: a.x + (b.x - a.x) * t + nx * wave, y: a.y + (b.y - a.y) * t + ny * wave });
    }
  }
  points.push(raw[raw.length - 1]);
  const segments = [];
  const fordEvery = Math.round(16 / 1.2);
  let ford = null;
  for (let k = 0; k < points.length - 1; k += 1) {
    const along = k / (points.length - 1);
    const width = Math.round((def.tributary ? 34 : 30) + along * (def.width - 30));
    if (k % fordEvery === Math.floor(fordEvery / 2) || !ford) ford = points[Math.min(points.length - 1, k + Math.floor(fordEvery / 2))];
    segments.push({ x1: points[k].x, y1: points[k].y, x2: points[k + 1].x, y2: points[k + 1].y, width, name: def.name, deep: along > 0.22, ford });
  }
  return { name: def.name, points, segments, width: def.width };
}

// Springs in wet hills run downhill until they reach bigger water or sink into a pond.
function addStreams(land) {
  const { height, rain, W, H, def } = land;
  const rasterIndex = (i, j) => j * W + i;
  const random = mulberry32(hashString(`${def.id}:streams`));
  const share = (W * H) / 19200;
  const taken = new Uint8Array(height.length);
  const mark = (x, y) => {
    const i = Math.floor((chunkFrameX(x) - def.x) / CONT_CELL);
    const j = Math.floor((chunkFrameY(y) - def.y) / CONT_CELL);
    if (i >= 0 && j >= 0 && i < W && j < H) taken[rasterIndex(i, j)] = 1;
  };
  for (const river of land.rivers) for (const point of river.points) mark(point.x, point.y);
  let made = 0;
  for (let attempt = 0; attempt < 2600 * share && made < 120 * share; attempt += 1) {
    let i = Math.floor(random() * W);
    let j = Math.floor(random() * H);
    const start = rasterIndex(i, j);
    if (height[start] < 0.26 || rain[start] < 0.3 || taken[start]) continue;
    const path = [[i, j]];
    let ended = "";
    for (let step = 0; step < 60; step += 1) {
      let bestI = -1;
      let bestJ = -1;
      let bestHeight = height[rasterIndex(i, j)];
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const ni = i + di;
        const nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
        const nh = height[rasterIndex(ni, nj)];
        if (nh < bestHeight) {
          bestHeight = nh;
          bestI = ni;
          bestJ = nj;
        }
      }
      if (bestI < 0) {
        ended = "pit";
        break;
      }
      i = bestI;
      j = bestJ;
      path.push([i, j]);
      if (bestHeight < 0 || taken[rasterIndex(i, j)]) {
        ended = "joined";
        break;
      }
    }
    if (path.length < 5 || !ended) continue;
    const toWorld = ([ci, cj]) => ({ x: frameToWorldX(def.x + (ci + 0.5) * CONT_CELL), y: frameToWorldY(def.y + (cj + 0.5) * CONT_CELL) });
    if (path.some((cell) => Math.hypot(toWorld(cell).x, toWorld(cell).y) < TILE * 170)) continue;
    const name = `${randomChoice(random, RIVER_NAME_A)}${randomChoice(random, RIVER_NAME_B)}`;
    const points = [];
    for (let k = 0; k < path.length - 1; k += 1) {
      const a = toWorld(path[k]);
      const b = toWorld(path[k + 1]);
      const pieces = 4;
      for (let p = 0; p < pieces; p += 1) {
        const t = p / pieces;
        const nudge = Math.sin(t * Math.PI) * (random() - 0.5) * CHUNK_SIZE * 0.7;
        points.push({ x: a.x + (b.x - a.x) * t - ((b.y - a.y) / CHUNK_SIZE) * nudge * 0.5, y: a.y + (b.y - a.y) * t + ((b.x - a.x) / CHUNK_SIZE) * nudge * 0.5 });
      }
    }
    points.push(toWorld(path[path.length - 1]));
    const segments = [];
    for (let k = 0; k < points.length - 1; k += 1) {
      segments.push({ x1: points[k].x, y1: points[k].y, x2: points[k + 1].x, y2: points[k + 1].y, width: Math.round(22 + (k / points.length) * 12), name, deep: false, ford: null, brook: true });
    }
    land.streams.push({ name, points, segments });
    for (const point of points) mark(point.x, point.y);
    made += 1;
    if (ended === "pit" && path.length >= 7) {
      const end = points[points.length - 1];
      land.lakes.push({ x: end.x, y: end.y, r: TILE * (6 + random() * 9), seed: hashString(`lake:${name}:${made}`), name: `Lake ${name.replace(/ River$/, "")}` });
    }
  }
}

const SEGMENT_BIN = CHUNK_SIZE * 8;

function binRiverSegments(land) {
  const bins = new Map();
  const add = (key, item) => {
    const list = bins.get(key);
    if (list) list.push(item);
    else bins.set(key, [item]);
  };
  for (const river of [...land.rivers, ...land.streams]) {
    for (const segment of river.segments) {
      const reach = segment.width * 2 + TILE;
      for (let by = Math.floor((Math.min(segment.y1, segment.y2) - reach) / SEGMENT_BIN); by <= Math.floor((Math.max(segment.y1, segment.y2) + reach) / SEGMENT_BIN); by += 1) {
        for (let bx = Math.floor((Math.min(segment.x1, segment.x2) - reach) / SEGMENT_BIN); bx <= Math.floor((Math.max(segment.x1, segment.x2) + reach) / SEGMENT_BIN); bx += 1) {
          add(`${bx},${by}`, segment);
        }
      }
    }
  }
  return bins;
}

function riverSegmentsNear(left, top, right, bottom) {
  const bins = getContinent().segmentBins;
  const found = new Set();
  for (let by = Math.floor(top / SEGMENT_BIN); by <= Math.floor(bottom / SEGMENT_BIN); by += 1) {
    for (let bx = Math.floor(left / SEGMENT_BIN); bx <= Math.floor(right / SEGMENT_BIN); bx += 1) {
      const list = bins.get(`${bx},${by}`);
      if (list) for (const segment of list) found.add(segment);
    }
  }
  return [...found];
}

// ------------------------------------------------------------------ Reading the land

function sampleRaster(field, x, y, outside) {
  const fx = (chunkFrameX(x) - WORLD_X0) / CONT_CELL - 0.5;
  const fy = (chunkFrameY(y) - WORLD_Y0) / CONT_CELL - 0.5;
  const i = Math.floor(fx);
  const j = Math.floor(fy);
  if (i < 0 || j < 0 || i >= RASTER_W - 1 || j >= RASTER_H - 1) return outside;
  const tx = fx - i;
  const ty = fy - j;
  const index = j * RASTER_W + i;
  const top = field[index] + (field[index + 1] - field[index]) * tx;
  const bottom = field[index + RASTER_W] + (field[index + RASTER_W + 1] - field[index + RASTER_W]) * tx;
  return top + (bottom - top) * ty;
}

function landHeightAt(x, y) {
  return sampleRaster(getContinent().height, x, y, -1);
}

function temperatureAt(x, y) {
  return sampleRaster(getContinent().temp, x, y, 0.5);
}

function rainfallAt(x, y) {
  return sampleRaster(getContinent().rain, x, y, 0.5);
}

// Whether a point is sea, shallows or shore. Most of the map is far from any coast
// and returns at once from the first test.
const COAST_NOISE_A = hashString("tarrowmark:shoreline");
const COAST_NOISE_B = hashString("tarrowmark:shoreline-fine");

function seaBandAt(x, y) {
  const h = landHeightAt(x, y);
  if (h > 0.03) return null;
  if (h < -0.03) return "water";
  const shaped = h + (fractalNoise(x * 0.0011, y * 0.0011, COAST_NOISE_A) - 0.5) * 0.024 + (smoothNoise(x * 0.006, y * 0.006, COAST_NOISE_B) - 0.5) * 0.004;
  if (shaped < -0.0012) return "water";
  if (shaped < 0) return "shallow";
  if (shaped < 0.0035) return "beach";
  return null;
}

function isOpenSea(x, y) {
  return landHeightAt(x, y) < -0.002;
}

const BIOME_TYPES = {
  meadow: { category: "fields", variant: "meadow", floor: "grass2", names: ["Amber Reach", "Longgrass", "Clover Plain", "Sunmeadow"] },
  orchard: { category: "fields", variant: "orchard", floor: "grass", names: ["Apple March", "Cider Fold", "Pearbank", "Orchard Rise"] },
  heath: { category: "fields", variant: "heath", floor: "grass2", names: ["Heather Step", "Bramble Flat", "Red Heath", "Thorn Heath"] },
  broadwood: { category: "woods", variant: "broadwood", floor: "meadow", names: ["Blueleaf Wood", "Ashen Copse", "Hollow Bough", "Blackbriar Wood"] },
  autumnwood: { category: "woods", variant: "autumnwood", floor: "grass2", names: ["The Russet Wood", "Emberleaf", "Goldenbough", "Fallowshade"] },
  pinewood: { category: "woods", variant: "pinewood", floor: "grass2", names: ["Needle March", "Green Spire", "Moss Pine", "Resin Hollow"] },
  taiga: { category: "woods", variant: "taiga", floor: "tundra", names: ["Cold Pine", "The Long Dark", "Whitebough", "Wolfshade"] },
  tundra: { category: "fields", variant: "tundra", floor: "tundra", names: ["The Barrens", "Lichen Flats", "Greymoss", "Windscour"] },
  icefield: { category: "mountains", variant: "icefield", floor: "snow", names: ["The White", "Blindsnow", "Hoarfield", "The Glare"] },
  steppe: { category: "fields", variant: "steppe", floor: "steppe", names: ["Windgrass", "The Open Sea of Grass", "Long Horizon", "Dun Plain"] },
  savanna: { category: "fields", variant: "savanna", floor: "savanna", names: ["Goldgrass", "Lionsreach", "The Tawny", "Thornshade"] },
  scrub: { category: "fields", variant: "scrub", floor: "cracked", names: ["Thirstland", "Dry Thorn", "Saltbrush", "The Parch"] },
  badlands: { category: "mountains", variant: "badlands", floor: "redsand", names: ["Redrock", "The Broken Mesas", "Rustcut", "Hollow Buttes"] },
  desert: { category: "fields", variant: "desert", floor: "dune", names: ["The Glass Sea", "Dune March", "Whitesun", "The Endless Drift"] },
  jungle: { category: "woods", variant: "jungle", floor: "junglefloor", names: ["Tanglewood", "The Green Dark", "Vinehall", "Emerald Deep"] },
  fen: { category: "river", variant: "fen", floor: "mud", names: ["Reedfen", "Mirebank", "Stillwater Fen", "Glass Reed"] },
  bayou: { category: "river", variant: "bayou", floor: "mud", names: ["The Drowned Wood", "Blackwater", "Mangrove Reach", "Sighing Roots"] },
  highland: { category: "mountains", variant: "highland", floor: "rock", names: ["Slate Rise", "Grey Shelf", "Windbreak Heights", "Stone Crown"] },
  crags: { category: "mountains", variant: "crags", floor: "rock", names: ["Broken Teeth", "Raven Crags", "Iron Step", "Old Quarry Rim"] },
  peaks: { category: "mountains", variant: "peaks", floor: "snow", names: ["Skyreach", "The Silent Heights", "Whitecrown", "Cloudbreak"] },
  ashland: { category: "mountains", variant: "ashland", floor: "ash", names: ["The Cinder Flats", "Greyfall", "Smoulder", "The Burnt Mile"] },
};

const AUTUMN_NOISE = hashString("tarrowmark:autumn");
const FARM_NOISE = hashString("tarrowmark:orchards");

// The climate decides the country. This is the whole of the "rhyme or reason".
function classifyClimate(h, t, r, x, y) {
  if (h > 0.76) return "peaks";
  if (h > 0.6) return t < 0.2 ? "peaks" : "crags";
  if (h > 0.46) return "highland";
  if (t < 0.13) return "icefield";
  if (t < 0.23) return r > 0.42 ? "taiga" : "tundra";
  if (t < 0.37) return r > 0.3 ? "taiga" : r > 0.2 ? "steppe" : "tundra";
  if (t < 0.68) {
    if (r > 0.7) {
      if (h < 0.1) return "fen";
      if (h > 0.31 || t < 0.43) return "pinewood";
      return fractalNoise(x * 0.00012, y * 0.00012, AUTUMN_NOISE) > 0.6 ? "autumnwood" : "broadwood";
    }
    if (r > 0.6) {
      if (t < 0.44) return "pinewood";
      return fractalNoise(x * 0.00012, y * 0.00012, AUTUMN_NOISE) > 0.6 ? "autumnwood" : "broadwood";
    }
    if (r > 0.42) return fractalNoise(x * 0.00016, y * 0.00016, FARM_NOISE) > 0.58 ? "orchard" : "meadow";
    if (r > 0.34) return "heath";
    if (r > 0.26) return "steppe";
    return t > 0.55 ? "scrub" : "steppe";
  }
  if (r > 0.63) return h < 0.1 ? "bayou" : "jungle";
  if (r > 0.47) return "savanna";
  if (r > 0.36) return "scrub";
  if (r > 0.26) return h > 0.24 ? "badlands" : "scrub";
  return h > 0.3 ? "badlands" : "desert";
}

function inAshlands(x, y) {
  const u = worldToU(x);
  const v = worldToV(y);
  const wobble = (fractalNoise(u * 16, v * 12, AUTUMN_NOISE + 9) - 0.5) * 24;
  return ASHLANDS.some((ash) => Math.hypot((u - ash.u) * CONT_W, (v - ash.v) * CONT_H) < ash.r + wobble);
}

function biomeTypeAt(x, y) {
  if (Math.abs(x) < TILE * 110 && Math.hypot(x, y) < TILE * 110) return "meadow";
  if (inAshlands(x, y)) return "ashland";
  const land = getContinent();
  return classifyClimate(sampleRaster(land.height, x, y, -1), sampleRaster(land.temp, x, y, 0.5), sampleRaster(land.rain, x, y, 0.5), x, y);
}

function regionNameAt(x, y) {
  const u = worldToU(x);
  const v = worldToV(y);
  let best = REGIONS[0];
  let bestDistance = Infinity;
  for (const region of REGIONS) {
    const distance = ((u - region[1]) * CONT_W) ** 2 + ((v - region[2]) * CONT_H) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = region;
    }
  }
  return best[0];
}

function biomeNamed(typeId, x, y) {
  const gridX = Math.floor(x / (CHUNK_SIZE * 18));
  const gridY = Math.floor(y / (CHUNK_SIZE * 18));
  const key = `${typeId}:${gridX}:${gridY}`;
  let biome = worldMemo.biomes.get(key);
  if (!biome) {
    const type = BIOME_TYPES[typeId];
    biome = { ...type, name: type.names[hashString(`${worldSeed}:${key}`) % type.names.length], region: regionNameAt(x, y) };
    worldMemo.biomes.set(key, biome);
  }
  return biome;
}

function biomeAtWorld(x, y) {
  return biomeNamed(biomeTypeAt(x, y), x, y);
}

// The colour of the grass, from the climate: lush in the wet south, tawny where it is
// dry, grey-green in the cold. Being smooth, it can't make patterns of its own.
function grassTintAt(x, y) {
  const land = getContinent();
  const t = sampleRaster(land.temp, x, y, 0.5);
  const r = sampleRaster(land.rain, x, y, 0.5);
  const dry = smoothStep(0.5 - r, 0, 0.3);
  const cold = smoothStep(0.42 - t, 0, 0.22);
  const lush = smoothStep(t, 0.58, 0.8) * smoothStep(r, 0.48, 0.74);
  let red = 94;
  let green = 132;
  let blue = 64;
  red += (172 - red) * dry;
  green += (162 - green) * dry;
  blue += (86 - blue) * dry;
  red += (124 - red) * cold;
  green += (138 - green) * cold;
  blue += (108 - blue) * cold;
  red += (62 - red) * lush;
  green += (126 - green) * lush;
  blue += (54 - blue) * lush;
  return [red, green, blue];
}

// ------------------------------------------------------------------ Choosing a tile

// Everything here that blocks the way can be a wall of trees or rock.
const BLOCKING_TERRAIN = new Set(["water", "tree", "stone", "scree", "redrock", "snowrock", "basalt", "lava", "autumn", "jungle", "acacia", "cactus", "deadtree"]);
const TREE_TERRAIN = new Set(["tree", "pine", "snowpine", "autumn", "jungle", "palm", "acacia", "cactus", "deadtree"]);

const BIOME_EDGE_A = hashString("tarrowmark:edge-a");
const BIOME_EDGE_B = hashString("tarrowmark:edge-b");

function biomeTileAt(x, y, rv, seedPatch, seedVein) {
  // Borders are feathered by looking up the climate a little way off.
  const jitterX = (smoothNoise(x * 0.0009, y * 0.0009, BIOME_EDGE_A) - 0.5) * TILE * 26 + (rv - 0.5) * TILE * 5;
  const jitterY = (smoothNoise(x * 0.0009, y * 0.0009, BIOME_EDGE_B) - 0.5) * TILE * 26 + (((rv * 97) % 1) - 0.5) * TILE * 5;
  const type = biomeTypeAt(x + jitterX, y + jitterY);
  const patch = fractalNoise(x * 0.0022 + 19, y * 0.0022 - 7, seedPatch);
  const vein = smoothNoise(x * 0.0058 - 13, y * 0.0058 + 29, seedVein);
  return tileForBiome(type, x, y, rv, patch, vein);
}

function tileForBiome(type, x, y, rv, patch, vein) {
  switch (type) {
    case "meadow":
      if (patch > 0.68 && vein > 0.4) return "field";
      if (rv > 0.982 && patch > 0.46) return "tree";
      if (rv > 0.9) return "flower";
      return rv > 0.42 ? "meadow" : "grass2";
    case "orchard":
      if (patch > 0.54) return "orchard";
      if (vein > 0.62) return "field";
      return rv > 0.5 ? "meadow" : "grass";
    case "heath":
      if (patch > 0.6) return "heather";
      if (vein > 0.78) return "scree";
      if (rv > 0.985) return "deadtree";
      return rv > 0.5 ? "grass2" : "grass";
    case "broadwood":
      if (patch > 0.52 && rv > 0.14) return "tree";
      if (rv > 0.86) return "flower";
      if (vein > 0.8) return "mud";
      return rv > 0.45 ? "meadow" : "grass2";
    case "autumnwood":
      if (patch > 0.52 && rv > 0.14) return rv > 0.88 ? "tree" : "autumn";
      if (rv > 0.9) return "flower";
      return rv > 0.45 ? "grass2" : "grass";
    case "pinewood":
      if (patch > 0.42) return "pine";
      if (vein > 0.76) return "rock";
      return rv > 0.5 ? "grass2" : "grass";
    case "taiga":
      if (patch > 0.44) return temperatureAt(x, y) < 0.27 ? "snowpine" : "pine";
      if (vein > 0.74) return "rock";
      return temperatureAt(x, y) < 0.24 || vein < 0.3 ? "snow" : "tundra";
    case "tundra":
      if (patch > 0.72) return "rock";
      if (vein > 0.8) return "ice";
      if (rv > 0.985) return "deadtree";
      return vein < 0.34 ? "snow" : "tundra";
    case "icefield":
      if (patch > 0.8) return "snowrock";
      if (vein > 0.74) return "ice";
      return "snow";
    case "steppe":
      if (patch > 0.76) return "cracked";
      if (rv > 0.992) return "deadtree";
      return "steppe";
    case "savanna":
      if (patch > 0.6 && rv > 0.8) return "acacia";
      if (vein > 0.8) return "cracked";
      return "savanna";
    case "scrub":
      if (rv > 0.982) return "deadtree";
      if (rv > 0.968) return "cactus";
      if (patch > 0.6) return "steppe";
      return "cracked";
    case "badlands":
      if (patch > 0.6) return "redrock";
      if (vein > 0.64) return "cracked";
      if (rv > 0.99) return "cactus";
      return "redsand";
    case "desert":
      if (patch > 0.84) return "redrock";
      if (vein > 0.84) return "cracked";
      if (rv > 0.995) return "cactus";
      return "dune";
    case "jungle":
      if (patch > 0.5 && rv > 0.16) return rv > 0.26 ? "jungle" : "palm";
      if (vein > 0.74) return "mud";
      return "junglefloor";
    case "fen":
      if (vein > 0.7) return "shallow";
      if (patch > 0.52) return "marsh";
      if (rv > 0.93) return "tree";
      return rv > 0.4 ? "mud" : "grass2";
    case "bayou":
      if (vein > 0.66) return "shallow";
      if (patch > 0.6 && rv > 0.2) return "jungle";
      if (patch > 0.45) return "marsh";
      return "mud";
    case "highland": {
      const t = temperatureAt(x, y);
      if (t < 0.22) return patch > 0.62 ? "snowrock" : vein > 0.6 ? "rock" : "snow";
      if (vein > 0.72) return "scree";
      if (rainfallAt(x, y) < 0.27) return patch > 0.58 ? "redrock" : "redsand";
      if (patch > 0.56) return "pine";
      if (patch < 0.34) return "rock";
      return rv > 0.5 ? "grass2" : "tundra";
    }
    case "crags": {
      const t = temperatureAt(x, y);
      const dry = rainfallAt(x, y) < 0.27;
      if (patch > 0.5) return t < 0.3 ? "snowrock" : dry ? "redrock" : "stone";
      if (vein > 0.6) return "scree";
      return t < 0.3 ? "snow" : dry ? "redsand" : "rock";
    }
    case "peaks":
      if (patch > 0.36) return "snowrock";
      return "snow";
    case "ashland":
      if (patch > 0.68) return "basalt";
      if (vein > 0.86) return "lava";
      if (rv > 0.982) return "deadtree";
      return "ash";
    default:
      return "grass";
  }
}

function shoreTileAt(x, y, rv, seedVein) {
  const t = temperatureAt(x, y);
  const vein = smoothNoise(x * 0.0058 - 13, y * 0.0058 + 29, seedVein);
  if (t < 0.2) return vein > 0.55 ? "rock" : "snow";
  if (vein > 0.74) return "rock";
  if (t > 0.6 && rv > 0.92) return "palm";
  return "sand";
}

// Trees and rocks cleared for building give way to the ordinary ground of the country.
function clearedGroundAt(x, y) {
  return BIOME_TYPES[biomeTypeAt(x, y)]?.floor || "grass2";
}

// ------------------------------------------------------------------ The settled world

let worldNetCache = null;

function getWorldNet() {
  if (!worldNetCache || worldNetCache.seed !== worldSeed) worldNetCache = buildWorldNet();
  return worldNetCache;
}

function makeSettlement(id, gx, gy, x, y, rank, name, flavor) {
  const radius = RANK_RADIUS[rank];
  const tx = Math.round(x / TILE);
  const ty = Math.round(y / TILE);
  return {
    id, gx, gy, x: tx * TILE, y: ty * TILE, rank, radius, name, flavor,
    gates: {
      north: { x: tx * TILE, y: (ty - radius - 1) * TILE },
      south: { x: tx * TILE, y: (ty + radius + 1) * TILE },
      west: { x: (tx - radius - 1) * TILE, y: ty * TILE },
      east: { x: (tx + radius + 1) * TILE, y: ty * TILE },
    },
  };
}

const HABITABLE = {
  meadow: 1, orchard: 1, broadwood: 0.55, autumnwood: 0.55, pinewood: 0.45, heath: 0.5, fen: 0.2, taiga: 0.3, tundra: 0.12, icefield: 0.03,
  steppe: 0.28, savanna: 0.4, scrub: 0.16, badlands: 0.08, desert: 0.04, jungle: 0.22, bayou: 0.1, highland: 0.2, crags: 0.05, peaks: 0, ashland: 0.03,
};

function waterDistanceAt(x, y) {
  let best = Infinity;
  const reach = TILE * 60;
  for (const segment of riverSegmentsNear(x - reach, y - reach, x + reach, y + reach)) {
    best = Math.min(best, distanceToSegment(x, y, segment).distance - segment.width);
  }
  for (const lake of getContinent().lakes) best = Math.min(best, Math.hypot(lake.x - x, lake.y - y) - lake.r * 1.2);
  return best;
}

function groundIsFirm(x, y, radiusTiles) {
  const reach = radiusTiles * TILE;
  for (let k = 0; k < 8; k += 1) {
    const angle = (k / 8) * TAU;
    if (landHeightAt(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach) < 0.012) return false;
  }
  return landHeightAt(x, y) > 0.012;
}

// A town placed beside a river is stepped back from the bank so its streets stay dry.
function settleAwayFromWater(x, y, radiusTiles) {
  const clearance = TILE * 10;
  if (waterDistanceAt(x, y) > clearance) return { x, y };
  let best = { x, y };
  let bestScore = -Infinity;
  for (let ring = 1; ring <= 5; ring += 1) {
    for (let k = 0; k < 12; k += 1) {
      const angle = (k / 12) * TAU;
      const px = x + Math.cos(angle) * ring * TILE * 12;
      const py = y + Math.sin(angle) * ring * TILE * 12;
      if (!groundIsFirm(px, py, radiusTiles)) continue;
      const score = Math.min(waterDistanceAt(px, py), clearance * 1.5) - ring * TILE;
      if (score > bestScore) {
        bestScore = score;
        best = { x: px, y: py };
      }
    }
  }
  return best;
}

function buildWorldNet() {
  const list = [];
  const cells = new Map();
  const claim = (settlement) => {
    let { gx, gy } = settlement;
    // Two towns can share a cell of the grid: the later one borrows a free neighbour.
    outer: for (let ring = 0; ring < 4; ring += 1) {
      for (let dy = -ring; dy <= ring; dy += 1) {
        for (let dx = -ring; dx <= ring; dx += 1) {
          if (!cells.has(`${settlement.gx + dx},${settlement.gy + dy}`)) {
            gx = settlement.gx + dx;
            gy = settlement.gy + dy;
            break outer;
          }
        }
      }
    }
    settlement.gx = gx;
    settlement.gy = gy;
    cells.set(`${gx},${gy}`, settlement);
    list.push(settlement);
  };

  claim({ id: "vale", vale: true, gx: 0, gy: 0, x: 0, y: 0, rank: "village", radius: 46, name: "Waymark Vale", flavor: "farming", gates: valeGates() });
  const land = getContinent();
  land.towns.forEach((town, index) => {
    const spot = settleAwayFromWater(town.x, town.y, RANK_RADIUS[town.rank] + 4);
    const settlement = makeSettlement(`m${index}`, worldCellOf(spot.x), worldCellOf(spot.y), spot.x, spot.y, town.rank, town.name, town.flavor);
    settlement.port = town.port;
    claim(settlement);
  });

  // Villages and hamlets fill the kinder country, thinning out in the wastes.
  const extent = worldExtents();
  for (let gy = worldCellOf(extent.top); gy <= worldCellOf(extent.bottom); gy += 1) {
    for (let gx = worldCellOf(extent.left); gx <= worldCellOf(extent.right); gx += 1) {
      if (cells.has(`${gx},${gy}`)) continue;
      const random = worldRandom("settle", gx, gy);
      let found = null;
      for (let attempt = 0; attempt < 4; attempt += 1) {
        const x = Math.round(((gx + (random() - 0.5) * 0.7) * CELL_SIZE) / TILE) * TILE;
        const y = Math.round(((gy + (random() - 0.5) * 0.7) * CELL_SIZE) / TILE) * TILE;
        if (landHeightAt(x, y) < 0.02) continue;
        const type = biomeTypeAt(x, y);
        let suit = HABITABLE[type] ?? 0.2;
        const water = waterDistanceAt(x, y);
        if (water < TILE * 12) continue;
        if (water < TILE * 44) suit += 0.35;
        if (landHeightAt(x, y) < 0.09) suit += 0.15;
        if (!found || suit > found.suit) found = { x, y, suit, type, water };
      }
      if (!found || random() > found.suit * 0.72) continue;
      const roll = random();
      const rank = roll < 0.1 ? "town" : roll < 0.58 ? "village" : "hamlet";
      if (!groundIsFirm(found.x, found.y, RANK_RADIUS[rank] + 5)) continue;
      const crowded = list.some((other) => Math.hypot(other.x - found.x, other.y - found.y) < (other.radius + RANK_RADIUS[rank] + 44) * TILE);
      if (crowded) continue;
      const height = landHeightAt(found.x, found.y);
      const flavor = height > 0.38 ? "mining" : found.water < TILE * 44 ? "river" : BIOME_TYPES[found.type]?.category === "woods" ? "forest" : "farming";
      const name = placeName(random, flavor, found.type);
      claim(makeSettlement(`s${gx}_${gy}`, gx, gy, found.x, found.y, rank, name, flavor));
    }
  }

  // Roads: towns are joined when no third lies closer to both, and no road runs
  // through open sea. Then the separate networks are stitched into one.
  const reach = CELL_SIZE * 5.5;
  const edges = new Map(list.map((settlement) => [settlement, []]));
  const parent = new Map(list.map((settlement) => [settlement, settlement]));
  const find = (node) => {
    let root = node;
    while (parent.get(root) !== root) root = parent.get(root);
    while (parent.get(node) !== root) {
      const next = parent.get(node);
      parent.set(node, root);
      node = next;
    }
    return root;
  };
  const routes = [];
  const join = (a, b) => {
    const route = roadRoute(a, b);
    if (routeCrossesSea(route)) return false;
    edges.get(a).push(b);
    edges.get(b).push(a);
    parent.set(find(a), find(b));
    routes.push(route);
    return true;
  };
  for (let a = 0; a < list.length; a += 1) {
    const near = [];
    for (let b = 0; b < list.length; b += 1) {
      if (b !== a && Math.hypot(list[a].x - list[b].x, list[a].y - list[b].y) < reach) near.push(list[b]);
    }
    for (const other of near) {
      if (list.indexOf(other) < a) continue;
      const span = Math.hypot(other.x - list[a].x, other.y - list[a].y);
      const blocked = near.some((witness) => witness !== other
        && Math.hypot(witness.x - list[a].x, witness.y - list[a].y) < span
        && Math.hypot(witness.x - other.x, witness.y - other.y) < span);
      if (!blocked) join(list[a], other);
    }
  }
  const shores = new Map();
  for (const settlement of list) {
    settlement.landmass = landmassAt(settlement.x, settlement.y);
    if (!shores.has(settlement.landmass)) shores.set(settlement.landmass, []);
    shores.get(settlement.landmass).push(settlement);
  }
  for (const members of shores.values()) {
    for (let round = 0; round < 40; round += 1) {
      if (new Set(members.map(find)).size <= 1) break;
      const pairs = [];
      for (const a of members) {
        for (const b of members) {
          if (a.id < b.id && find(a) !== find(b)) pairs.push([Math.hypot(a.x - b.x, a.y - b.y), a, b]);
        }
      }
      pairs.sort((first, second) => first[0] - second[0]);
      if (!pairs.some(([, a, b]) => join(a, b))) break;
    }

    // Each land keeps its main network of roads; anywhere they can't reach stays wild.
    const groups = new Map();
    for (const settlement of members) groups.set(find(settlement), [...(groups.get(find(settlement)) || []), settlement]);
    const main = [...groups.values()].sort((a, b) => Number(b.some((s) => s.vale)) - Number(a.some((s) => s.vale)) || b.length - a.length)[0];
    for (const settlement of members) {
      if (main.includes(settlement)) continue;
      list.splice(list.indexOf(settlement), 1);
      cells.delete(`${settlement.gx},${settlement.gy}`);
      edges.delete(settlement);
    }
    // Ships call at every land with anyone on it.
    if (!main.some((settlement) => settlement.port)) {
      const order = { city: 0, town: 1, village: 2, hamlet: 3 };
      [...main].sort((a, b) => order[a.rank] - order[b.rank] || landHeightAt(a.x, a.y) - landHeightAt(b.x, b.y))[0].port = true;
    }
  }

  // Which routes pass near which block of chunks.
  const roadBins = new Map();
  for (const route of routes) {
    for (const segment of route.segments) {
      const margin = TILE * 3;
      for (let by = Math.floor((Math.min(segment.y1, segment.y2) - margin) / SEGMENT_BIN); by <= Math.floor((Math.max(segment.y1, segment.y2) + margin) / SEGMENT_BIN); by += 1) {
        for (let bx = Math.floor((Math.min(segment.x1, segment.x2) - margin) / SEGMENT_BIN); bx <= Math.floor((Math.max(segment.x1, segment.x2) + margin) / SEGMENT_BIN); bx += 1) {
          const key = `${bx},${by}`;
          const bin = roadBins.get(key);
          if (bin) bin.push(segment);
          else roadBins.set(key, [segment]);
        }
      }
    }
  }
  return { seed: worldSeed, list, cells, edges, routes, roadBins };
}

function routeCrossesSea(route) {
  for (const segment of route.segments) {
    const span = Math.hypot(segment.x2 - segment.x1, segment.y2 - segment.y1);
    const steps = Math.max(1, Math.ceil(span / (TILE * 8)));
    for (let k = 0; k <= steps; k += 1) {
      const t = k / steps;
      if (isOpenSea(segment.x1 + (segment.x2 - segment.x1) * t, segment.y1 + (segment.y2 - segment.y1) * t)) return true;
    }
  }
  return false;
}

const CLIMATE_NAMES = {
  cold: ["Frost", "Winter", "Rime", "Ice", "Wolf", "Grey", "White", "Hoar", "Bitter", "North"],
  dry: ["Sun", "Salt", "Dust", "Amber", "Red", "Thirst", "Copper", "Sand", "Bright", "Scar"],
  wet: ["Vine", "Moss", "Rain", "Green", "Heron", "Reed", "Mist", "Fern", "Eel", "Lily"],
};

function placeName(random, flavor, type) {
  const cold = ["taiga", "tundra", "icefield", "peaks"].includes(type);
  const dry = ["desert", "scrub", "badlands", "steppe", "savanna", "ashland"].includes(type);
  const wet = ["jungle", "bayou", "fen"].includes(type);
  const start = cold ? CLIMATE_NAMES.cold : dry ? CLIMATE_NAMES.dry : wet ? CLIMATE_NAMES.wet : NAME_START;
  return `${randomChoice(random, start)}${randomChoice(random, NAME_END[flavor])}`;
}

function roadSegmentsNear(left, top, right, bottom) {
  const bins = getWorldNet().roadBins;
  const found = new Set();
  for (let by = Math.floor(top / SEGMENT_BIN); by <= Math.floor(bottom / SEGMENT_BIN); by += 1) {
    for (let bx = Math.floor(left / SEGMENT_BIN); bx <= Math.floor(right / SEGMENT_BIN); bx += 1) {
      const list = bins.get(`${bx},${by}`);
      if (list) for (const segment of list) found.add(segment);
    }
  }
  return [...found];
}
