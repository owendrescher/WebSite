"use strict";
// The rest of the world. Tarrowmark (continent.js) sits in the middle of a much wider
// ocean, and these lands lie around it. Each one has a frame, in chunks, measured from
// Tarrowmark's north-west corner, and everything inside is laid out as (u, v): 0-1
// across that frame. The same rules raise their hills, rain on them and settle them.
//
// climate: temperature along the north and south edges (0 frozen, 1 tropical).
// wet: nudges rainfall up or down. danger: the tier around the first town, rising inland.

const WORLD_X0 = -340; // chunks from Tarrowmark's corner; all of these are even
const WORLD_Y0 = -230;
const WORLD_W = 1020;
const WORLD_H = 760;

const ISLE_LANDS = [
  {
    id: "caldmoor", name: "Caldmoor", x: -320, y: -50, w: 220, h: 200, climate: [0.34, 0.68], wet: 0.06, danger: 0, labelV: 0.36,
    coast: [[0.22, 0.12], [0.40, 0.06], [0.52, 0.14], [0.66, 0.08], [0.82, 0.16], [0.90, 0.32], [0.80, 0.42], [0.92, 0.54], [0.90, 0.70], [0.76, 0.76], [0.72, 0.90], [0.54, 0.93], [0.44, 0.82], [0.30, 0.90], [0.14, 0.80], [0.18, 0.64], [0.07, 0.52], [0.16, 0.40], [0.09, 0.26]],
    isles: [{ u: 0.93, v: 0.88, rx: 9, ry: 7 }, { u: 0.06, v: 0.93, rx: 7, ry: 6 }],
    seas: [{ name: "Loch Sorrow", u: 0.42, v: 0.44, rx: 16, ry: 6 }],
    ranges: [{ name: "The Caldspine", peak: 0.74, width: 9, points: [[0.28, 0.24], [0.34, 0.36], [0.28, 0.54], [0.34, 0.68]] }, { name: "Harrier Tops", peak: 0.5, width: 8, points: [[0.62, 0.24], [0.72, 0.30]] }],
    rivers: [{ name: "The Sorrow", width: 90, points: [[0.50, 0.45], [0.62, 0.50], [0.70, 0.60], [0.92, 0.62]] }, { name: "Peatwater", width: 70, points: [[0.30, 0.62], [0.42, 0.68], [0.45, 0.86]] }],
    places: [["Port Lorne", 0.88, 0.60, "city", "river", true], ["Sorrowmere", 0.55, 0.40, "town", "river"], ["Kettleby", 0.60, 0.74, "town", "farming"], ["Craghollow", 0.40, 0.26, "town", "mining"], ["Westering", 0.13, 0.50, "town", "river", true], ["Moorgate", 0.24, 0.76, "town", "farming"], ["Hartsford", 0.74, 0.22, "town", "forest"]],
    regions: [["The Lorne Coast", 0.80, 0.56], ["The Sorrow Moors", 0.46, 0.50], ["Caldspine", 0.28, 0.38], ["The Westering", 0.12, 0.60], ["Harrier Downs", 0.68, 0.22], ["Peatlands", 0.40, 0.80]],
  },
  {
    id: "merrow", name: "Merrow", x: -300, y: 220, w: 230, h: 200, climate: [0.40, 0.74], wet: 0.16, danger: 1, labelV: 0.42,
    coast: [[0.30, 0.10], [0.48, 0.16], [0.62, 0.08], [0.80, 0.20], [0.74, 0.34], [0.90, 0.44], [0.86, 0.60], [0.66, 0.58], [0.62, 0.72], [0.74, 0.86], [0.56, 0.92], [0.40, 0.80], [0.24, 0.88], [0.12, 0.74], [0.24, 0.58], [0.10, 0.44], [0.16, 0.24]],
    isles: [{ u: 0.90, v: 0.82, rx: 13, ry: 9 }, { u: 0.07, v: 0.92, rx: 8, ry: 8 }, { u: 0.92, v: 0.12, rx: 8, ry: 10 }],
    seas: [],
    ranges: [{ name: "The Rookery", peak: 0.62, width: 8, points: [[0.36, 0.30], [0.50, 0.36], [0.56, 0.48]] }],
    rivers: [{ name: "The Merrowmere", width: 90, points: [[0.42, 0.38], [0.34, 0.52], [0.30, 0.70], [0.32, 0.92]] }],
    places: [["Selkie Bay", 0.80, 0.30, "city", "river", true], ["Rookfall", 0.42, 0.24, "town", "mining"], ["Amberwick", 0.28, 0.44, "town", "forest"], ["Fernhollow", 0.68, 0.46, "town", "forest"], ["Tidewell", 0.20, 0.76, "town", "river", true], ["Marrowby", 0.52, 0.74, "town", "farming"]],
    regions: [["The Selkie Shore", 0.76, 0.28], ["The Rookwood", 0.44, 0.26], ["The Amberdeep", 0.26, 0.42], ["Tidewell Marsh", 0.24, 0.76], ["The Merrow Tail", 0.60, 0.80]],
  },
  {
    id: "skarholm", name: "Skarholm", x: 60, y: -210, w: 220, h: 140, climate: [0.0, 0.36], wet: 0.02, danger: 3, labelV: 0.42,
    coast: [[0.10, 0.34], [0.20, 0.20], [0.30, 0.32], [0.36, 0.12], [0.50, 0.22], [0.58, 0.10], [0.70, 0.24], [0.82, 0.14], [0.92, 0.34], [0.84, 0.50], [0.92, 0.68], [0.76, 0.72], [0.70, 0.88], [0.58, 0.70], [0.48, 0.90], [0.36, 0.74], [0.26, 0.86], [0.20, 0.66], [0.08, 0.56]],
    isles: [{ u: 0.05, v: 0.84, rx: 7, ry: 6 }, { u: 0.95, v: 0.88, rx: 6, ry: 8 }],
    seas: [{ name: "The Black Fjord", u: 0.52, v: 0.70, rx: 6, ry: 18 }],
    ranges: [{ name: "The Jarlsteeth", peak: 0.95, width: 9, points: [[0.22, 0.44], [0.38, 0.40], [0.52, 0.38]] }, { name: "The Hammerfells", peak: 0.84, width: 8, points: [[0.70, 0.36], [0.76, 0.56]] }],
    rivers: [{ name: "Icemelt", width: 80, points: [[0.60, 0.40], [0.64, 0.58], [0.68, 0.90]] }],
    places: [["Jarlshaven", 0.68, 0.82, "city", "river", true], ["Rimegard", 0.24, 0.72, "town", "mining", true], ["Hammerfall", 0.62, 0.32, "town", "mining"], ["Whalebone", 0.86, 0.42, "town", "river"], ["Skoldur", 0.36, 0.60, "town", "mining"]],
    regions: [["The Jarlsteeth", 0.34, 0.36], ["The Whale Road", 0.84, 0.44], ["Rimegard Fells", 0.20, 0.64], ["The Black Fjords", 0.56, 0.76]],
  },
  {
    id: "wraith", name: "The Wraith Isles", x: -310, y: -220, w: 220, h: 130, climate: [0.16, 0.50], wet: 0.2, danger: 5, labelV: 0.5,
    coast: null,
    isles: [{ u: 0.52, v: 0.40, rx: 32, ry: 20 }, { u: 0.24, v: 0.32, rx: 18, ry: 13 }, { u: 0.28, v: 0.72, rx: 21, ry: 13 }, { u: 0.78, v: 0.66, rx: 20, ry: 15 }, { u: 0.84, v: 0.24, rx: 12, ry: 11 }, { u: 0.54, v: 0.84, rx: 12, ry: 8 }],
    seas: [],
    ranges: [{ name: "The Pale Crown", peak: 0.7, width: 7, points: [[0.44, 0.34], [0.58, 0.40]] }],
    rivers: [],
    places: [["Mournhold", 0.58, 0.52, "town", "river", true], ["Lastlight", 0.78, 0.60, "town", "forest", true], ["Gravewater", 0.28, 0.72, "town", "river", true]],
    regions: [["The Pale Crown", 0.52, 0.38], ["Lastlight Isle", 0.78, 0.66], ["The Sunken Graves", 0.28, 0.72], ["Hollow Isle", 0.24, 0.32], ["Candle Rock", 0.84, 0.24]],
  },
  {
    id: "ashkar", name: "Ashkar", x: 420, y: -210, w: 190, h: 170, climate: [0.26, 0.72], wet: -0.24, danger: 6, labelV: 0.60,
    coast: [[0.24, 0.16], [0.42, 0.08], [0.60, 0.14], [0.78, 0.10], [0.90, 0.28], [0.82, 0.44], [0.92, 0.60], [0.80, 0.78], [0.62, 0.76], [0.52, 0.92], [0.34, 0.84], [0.28, 0.68], [0.10, 0.64], [0.18, 0.46], [0.08, 0.32]],
    isles: [{ u: 0.92, v: 0.90, rx: 8, ry: 8 }, { u: 0.10, v: 0.86, rx: 9, ry: 7 }],
    seas: [{ name: "The Boiling Lake", u: 0.52, v: 0.60, rx: 8, ry: 6 }],
    ranges: [{ name: "Mount Ashkar", peak: 0.98, width: 13, points: [[0.50, 0.36], [0.56, 0.42]] }, { name: "The Embers", peak: 0.7, width: 7, points: [[0.70, 0.30], [0.76, 0.56]] }],
    ash: [{ u: 0.54, v: 0.40, r: 34 }],
    rivers: [],
    places: [["Emberport", 0.24, 0.60, "city", "mining", true], ["Obsidian Gate", 0.44, 0.74, "town", "mining"], ["Slagholm", 0.30, 0.26, "town", "mining"], ["Redcinder", 0.82, 0.68, "town", "mining", true]],
    regions: [["Mount Ashkar", 0.53, 0.38], ["The Slag Coast", 0.24, 0.40], ["The Red Shore", 0.80, 0.62], ["The Glass Shelf", 0.44, 0.80]],
  },
  {
    id: "veyra", name: "Veyra", x: 400, y: 10, w: 260, h: 260, climate: [0.36, 1.0], wet: -0.16, danger: 2, labelV: 0.44,
    coast: [[0.18, 0.14], [0.30, 0.07], [0.44, 0.13], [0.56, 0.06], [0.72, 0.10], [0.86, 0.18], [0.82, 0.30], [0.94, 0.40], [0.90, 0.56], [0.95, 0.70], [0.84, 0.82], [0.70, 0.80], [0.62, 0.93], [0.46, 0.90], [0.42, 0.76], [0.28, 0.82], [0.14, 0.72], [0.20, 0.58], [0.08, 0.48], [0.12, 0.34], [0.07, 0.24]],
    isles: [{ u: 0.10, v: 0.92, rx: 10, ry: 8 }, { u: 0.93, v: 0.92, rx: 11, ry: 9 }, { u: 0.95, v: 0.08, rx: 8, ry: 9 }],
    seas: [{ name: "The Mirage Sea", u: 0.58, v: 0.54, rx: 17, ry: 12 }],
    ranges: [{ name: "The Sunwall", peak: 0.82, width: 10, points: [[0.36, 0.24], [0.44, 0.38], [0.40, 0.56]] }, { name: "The Dragon's Back", peak: 0.88, width: 9, points: [[0.70, 0.30], [0.78, 0.46], [0.74, 0.64]] }],
    rivers: [{ name: "The Golden Vey", width: 130, points: [[0.40, 0.30], [0.28, 0.36], [0.24, 0.46], [0.10, 0.50]] }, { name: "Mirage River", width: 100, points: [[0.58, 0.60], [0.54, 0.74], [0.56, 0.95]] }, { name: "The Jade Run", width: 90, points: [[0.70, 0.26], [0.62, 0.18], [0.58, 0.04]] }],
    places: [["Veyrahad", 0.12, 0.42, "city", "river", true], ["Qasr Amun", 0.52, 0.44, "city", "farming"], ["Sunspire", 0.56, 0.86, "city", "river", true], ["Jadewater", 0.58, 0.14, "town", "river", true], ["Goldenmouth", 0.26, 0.20, "town", "farming"], ["Tamarisk", 0.26, 0.62, "town", "farming"], ["Dragonrest", 0.86, 0.48, "town", "mining", true], ["Saffron Hill", 0.74, 0.20, "town", "farming"], ["Oasis Reach", 0.46, 0.68, "town", "river"], ["Serpent's Gate", 0.80, 0.74, "town", "farming"]],
    regions: [["The Golden Shore", 0.14, 0.40], ["The Vey Lowlands", 0.26, 0.24], ["The Sunwall", 0.40, 0.40], ["The Empty Quarter", 0.56, 0.44], ["The Dragon Coast", 0.86, 0.44], ["Jade Country", 0.62, 0.14], ["The Tamarisk Plain", 0.26, 0.66], ["The Spire Coast", 0.56, 0.82], ["Serpent's Reach", 0.80, 0.74]],
  },
  {
    id: "lantern", name: "The Lantern Isles", x: 30, y: 300, w: 300, h: 210, climate: [0.70, 1.0], wet: 0.16, danger: 2, labelV: 0.53,
    coast: null,
    isles: [{ u: 0.46, v: 0.36, rx: 36, ry: 25 }, { u: 0.22, v: 0.26, rx: 24, ry: 17 }, { u: 0.16, v: 0.64, rx: 23, ry: 26 }, { u: 0.40, v: 0.80, rx: 27, ry: 17 }, { u: 0.66, v: 0.66, rx: 28, ry: 22 }, { u: 0.78, v: 0.28, rx: 26, ry: 18 }, { u: 0.90, v: 0.58, rx: 15, ry: 18 }, { u: 0.84, v: 0.88, rx: 15, ry: 10 }, { u: 0.31, v: 0.52, rx: 7, ry: 7 }, { u: 0.60, v: 0.92, rx: 8, ry: 6 }],
    seas: [],
    ranges: [{ name: "The Lantern Peak", peak: 0.78, width: 7, points: [[0.45, 0.32], [0.48, 0.38]] }, { name: "Monkey's Shoulder", peak: 0.56, width: 7, points: [[0.64, 0.64], [0.70, 0.68]] }],
    rivers: [],
    places: [["Lanternhaven", 0.46, 0.44, "city", "river", true], ["Coral Quay", 0.24, 0.30, "town", "river", true], ["Mangrove Rest", 0.16, 0.68, "town", "river", true], ["Parrot Cay", 0.40, 0.78, "town", "farming", true], ["Tigerfall", 0.66, 0.60, "town", "forest", true], ["Pearlwater", 0.78, 0.30, "town", "river", true], ["Stormlee", 0.90, 0.60, "town", "river", true]],
    regions: [["Lantern Isle", 0.46, 0.36], ["Coral Isle", 0.22, 0.26], ["The Mangroves", 0.16, 0.64], ["Parrot Isle", 0.40, 0.80], ["Tiger Isle", 0.66, 0.66], ["Pearl Isle", 0.78, 0.28], ["Stormlee", 0.90, 0.58], ["Smuggler's Isle", 0.84, 0.88]],
  },
  {
    id: "sunfall", name: "Sunfall", x: 410, y: 330, w: 230, h: 180, climate: [0.62, 1.0], wet: -0.2, danger: 4, labelV: 0.46,
    coast: [[0.16, 0.24], [0.32, 0.12], [0.44, 0.22], [0.58, 0.10], [0.78, 0.14], [0.92, 0.30], [0.86, 0.48], [0.92, 0.66], [0.78, 0.86], [0.64, 0.78], [0.50, 0.90], [0.36, 0.76], [0.20, 0.84], [0.08, 0.66], [0.20, 0.52], [0.08, 0.40]],
    isles: [{ u: 0.93, v: 0.90, rx: 9, ry: 8 }, { u: 0.06, v: 0.10, rx: 8, ry: 8 }],
    seas: [{ name: "Lion's Drink", u: 0.60, v: 0.50, rx: 11, ry: 7 }],
    ranges: [{ name: "The Red Mesas", peak: 0.6, width: 12, points: [[0.34, 0.34], [0.48, 0.44], [0.46, 0.64]] }],
    rivers: [{ name: "Lionwater", width: 90, points: [[0.62, 0.46], [0.70, 0.32], [0.66, 0.08]] }],
    places: [["Port Meridian", 0.16, 0.44, "city", "river", true], ["Lionsgate", 0.68, 0.42, "town", "river"], ["Mesa Verra", 0.36, 0.50, "town", "mining"], ["Suncrest", 0.84, 0.58, "town", "farming", true], ["Dustwater", 0.48, 0.80, "town", "farming"], ["Tallgrass", 0.40, 0.20, "town", "farming"]],
    regions: [["The Meridian Coast", 0.16, 0.44], ["The Red Mesas", 0.42, 0.44], ["Lion Country", 0.70, 0.36], ["The Suncrest", 0.84, 0.62], ["The Long Dust", 0.48, 0.78]],
  },
];

// Ports on Tarrowmark, by name; the rest are marked in the lists above.
const TARROW_PORTS = ["Corvane", "Wintermouth", "Saltmere", "Eastmarch", "Southwatch", "Reedmouth", "Palmwatch"];

// Specks in the open ocean, each a landfall of its own.
const ISLET_NAMES = ["Gannet Rock", "Tern Isle", "The Anvil", "Widow's Watch", "Saint Orrin's", "Turtleback", "The Orphans", "Gull Stack", "Driftwood Isle", "Old Man's Tooth", "Halfway Isle", "Foxglove Isle", "The Thimble", "Castaway", "Bellbuoy Isle", "Seal Rock", "Little Ember", "Hermit's Isle", "The Splinters", "Moonwake", "Salt Cairn", "Pelican Key", "Albatross", "Storm's Eye", "Barnacle Isle", "Farthing Isle", "The Wreckers", "Lonely Isle"];

const OCEAN_LABELS = [
  { text: "The Western Ocean", x: -210, y: 186 }, { text: "The Greywater", x: -36, y: -140 }, { text: "The Emerald Sea", x: 352, y: 290 },
  { text: "The Sea of Glass", x: 356, y: -110 }, { text: "The Southern Reach", x: -20, y: 470 }, { text: "The Eastern Deep", x: 520, y: 296 }, { text: "The Dawn Sea", x: 640, y: -10 },
];

// ------------------------------------------------------------------ Finding them

// Positions in the lands' own measure: chunks from Tarrowmark's north-west corner.
function chunkFrameX(x) {
  return x / CHUNK_SIZE + VALE_U * CONT_W;
}

function chunkFrameY(y) {
  return y / CHUNK_SIZE + VALE_V * CONT_H;
}

function frameToWorldX(px) {
  return (px - VALE_U * CONT_W) * CHUNK_SIZE;
}

function frameToWorldY(py) {
  return (py - VALE_V * CONT_H) * CHUNK_SIZE;
}

function isleLandAt(x, y) {
  const px = chunkFrameX(x);
  const py = chunkFrameY(y);
  return ISLE_LANDS.find((land) => px >= land.x && px < land.x + land.w && py >= land.y && py < land.y + land.h) || null;
}

function isletAt(x, y) {
  const px = chunkFrameX(x);
  const py = chunkFrameY(y);
  return getIslets().find((islet) => Math.hypot(islet.x - px, islet.y - py) < islet.r + 10) || null;
}

let isletCache = null;

function getIslets() {
  if (isletCache) return isletCache;
  const random = mulberry32(hashString("tarrowmark:islets"));
  isletCache = [];
  const frames = [{ x: 0, y: 0, w: CONT_W, h: CONT_H }, ...ISLE_LANDS];
  for (let attempt = 0; attempt < 4000 && isletCache.length < ISLET_NAMES.length; attempt += 1) {
    const r = 5 + random() * 7;
    const x = WORLD_X0 + 20 + random() * (WORLD_W - 40);
    const y = WORLD_Y0 + 20 + random() * (WORLD_H - 40);
    if (frames.some((f) => x > f.x - r - 9 && x < f.x + f.w + r + 9 && y > f.y - r - 9 && y < f.y + f.h + r + 9)) continue;
    if (isletCache.some((other) => Math.hypot(other.x - x, other.y - y) < 46)) continue;
    isletCache.push({ name: ISLET_NAMES[isletCache.length], x, y, r, danger: 1 + Math.floor(random() * 6) });
  }
  return isletCache;
}

// How dangerous it is on the new lands: each has its own safe harbour. Null elsewhere.
function isleDangerAt(x, y) {
  const land = isleLandAt(x, y);
  if (land) {
    const home = land.places[0];
    const away = Math.hypot(chunkFrameX(x) - land.x - home[1] * land.w, chunkFrameY(y) - land.y - home[2] * land.h);
    return clamp(land.danger + Math.floor(away / 34), 0, 9);
  }
  return isletAt(x, y)?.danger ?? null;
}

// The name of the whole land a place belongs to.
function landNameAt(x, y) {
  const px = chunkFrameX(x);
  const py = chunkFrameY(y);
  if (px >= 0 && py >= 0 && px < CONT_W && py < CONT_H) return CONTINENT_NAME;
  return isleLandAt(x, y)?.name || isletAt(x, y)?.name || "The open sea";
}
