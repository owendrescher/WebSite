// Waymark Vale renderer. Loaded after app.js and shares its global scope.
//
// Terrain is painted once per chunk into an offscreen canvas ("baking") and then
// drawn as a single image, so the ground can be far more detailed than anything
// redrawn tile by tile each frame. Trees, buildings and actors are y-sorted on top.

const TAU = Math.PI * 2;
const SERIF = '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif';

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function makeCanvas(width, height) {
  const element = document.createElement("canvas");
  element.width = Math.max(1, Math.ceil(width));
  element.height = Math.max(1, Math.ceil(height));
  return element;
}

// Runs `paint` with the global ctx pointed at another canvas, so every draw
// function can target sprites, the combat stage or the screen alike.
function withContext(target, paint) {
  const previous = ctx;
  ctx = target;
  ctx.save();
  paint();
  ctx.restore();
  ctx = previous;
}

function hexToRgb(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

const rgbaCache = new Map();
function colorWithAlpha(color, alpha) {
  const key = `${color}:${alpha}`;
  const cached = rgbaCache.get(key);
  if (cached) return cached;
  if (!color || color[0] !== "#" || color.length !== 7) return color;
  const [r, g, b] = hexToRgb(color);
  const value = `rgba(${r},${g},${b},${alpha})`;
  rgbaCache.set(key, value);
  return value;
}

// Lightens (amount > 0) or darkens (amount < 0) a hex colour.
const shadeCache = new Map();
function shade(color, amount) {
  const key = `${color}:${amount}`;
  const cached = shadeCache.get(key);
  if (cached) return cached;
  const target = amount > 0 ? 255 : 0;
  const t = Math.abs(amount);
  const [r, g, b] = hexToRgb(color);
  const part = (channel) => Math.round(channel + (target - channel) * t).toString(16).padStart(2, "0");
  const value = `#${part(r)}${part(g)}${part(b)}`;
  shadeCache.set(key, value);
  return value;
}

function mixColor(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const part = (i) => Math.round(ca[i] + (cb[i] - ca[i]) * t).toString(16).padStart(2, "0");
  return `#${part(0)}${part(1)}${part(2)}`;
}

function grainRandom(grain) {
  let state = (grain | 0) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function actorOnScreen(actor, cam, margin = TILE * 1.5) {
  const sx = atX(actor, cam);
  const sy = atY(actor, cam);
  return sx > -margin && sx < visibleWidth() + margin && sy > -margin && sy < visibleHeight() + margin;
}

function roundedRectPath(x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function fillEllipse(x, y, rx, ry, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, TAU);
  ctx.fill();
}

function fillCircle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function strokeLine(x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Corners as x, y, x, y... or as [x, y] pairs.
function fillPolygon(color, ...corners) {
  const points = corners.flat();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fill();
}

// A soft round dab, cached per colour: much cheaper than a gradient per particle.
const softDots = new Map();
function softDot(color) {
  let dot = softDots.get(color);
  if (dot) return dot;
  dot = makeCanvas(64, 64);
  const g = dot.getContext("2d");
  const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, colorWithAlpha(color, 1));
  gradient.addColorStop(0.45, colorWithAlpha(color, 0.5));
  gradient.addColorStop(1, colorWithAlpha(color, 0));
  g.fillStyle = gradient;
  g.fillRect(0, 0, 64, 64);
  softDots.set(color, dot);
  return dot;
}

// ---------------------------------------------------------------------------
// Terrain baking
// ---------------------------------------------------------------------------

const GROUND_COLORS = {
  grass: "#5c8240", grass2: "#527a3d", meadow: "#6d9447", tree: "#3f6538", pine: "#37583b",
  path: "#7f7249", plaza: "#6f674f", yard: "#7d7049", dirt: "#7c6d47", field: "#7b8842",
  garden: "#5f7f43", orchard: "#5d8443", marsh: "#577c50", grave: "#5c7251", sand: "#9f9b5f",
  scree: "#68705a", shallow: "#5c8a6a", water: "#4f8271", stone: "#5f6a57", flower: "#6d9447",
  bridgeH: "#4f8271", bridgeV: "#4f8271",
  snow: "#ecf3f8", ice: "#b9d6e3", tundra: "#8b9a7c", rock: "#7d7b72", snowrock: "#aeb6bd", heather: "#7f6f7c",
  steppe: "#a6a564", savanna: "#b4a24f", cracked: "#b79a68", dune: "#dcc283", redsand: "#bd7f4e", redrock: "#9c5a3a",
  ash: "#55504d", lava: "#54403a", mud: "#5f5a3c", junglefloor: "#3f6e36", jungle: "#2f5e2e", autumn: "#6f7f3e",
  palm: "#c8b873", acacia: "#b4a24f", cactus: "#c9b27a", deadtree: "#8f8b6c", snowpine: "#cfd8dc", basalt: "#35312f",
};
// A lone tree stands on whatever ground is around it, not on a colour of its own.
const STANDS_ON_NEIGHBOURS = new Set(["palm", "acacia", "cactus", "deadtree", "autumn", "jungle", "snowpine"]);

function groundUnderTree(pad, px, py, index) {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) {
    const other = pad.at(px + dx, py + dy);
    if (other && !TREE_TERRAIN.has(other) && !BLOCKING_TERRAIN.has(other) && other !== "shallow") return other;
  }
  return clearedGroundAt((pad.baseTx + px) * TILE, (pad.baseTy + py) * TILE) || pad.terrain[index];
}
// Green ground takes its colour from the climate, never from the tile's own type,
// so neighbouring tiles of "grass" and "meadow" can't speckle into a pattern.
const CLIMATE_TINTED = new Set(["grass", "grass2", "meadow", "flower", "tree", "pine", "orchard"]);
const GROUND_RGB = Object.fromEntries(Object.entries(GROUND_COLORS).map(([key, value]) => [key, hexToRgb(value)]));
const TERRAIN_PAD = 2;
const PAD_SIZE = CHUNK_TILES + TERRAIN_PAD * 2;

const bakeState = { bytes: 0, canvases: new Set() };
const BAKE_BYTE_BUDGET = (navigator.deviceMemory && navigator.deviceMemory < 4) || window.innerWidth <= 760
  ? 96 * 1024 * 1024
  : 220 * 1024 * 1024;

const BAKE_SCALES = [0.25, 0.5, 1, 1.5, 2];
let bakeScaleMemo = { zoom: 0, width: 0, height: 0, scale: 1 };

// The sharpest bake that still lets every chunk on screen fit in the memory budget.
// Going over it would make chunks evict each other, and re-bake, on every step.
function bakeScaleForView() {
  if (bakeScaleMemo.zoom === targetZoom && bakeScaleMemo.width === window.innerWidth && bakeScaleMemo.height === window.innerHeight) return bakeScaleMemo.scale;
  const effective = targetZoom * pixelScale();
  const maximum = window.innerWidth <= 760 ? 1.5 : 2;
  let index = BAKE_SCALES.findIndex((scale) => effective <= scale);
  if (index < 0) index = BAKE_SCALES.length - 1;
  while (BAKE_SCALES[index] > maximum) index -= 1;
  const across = window.innerWidth / targetZoom / CHUNK_SIZE + 3;
  const down = window.innerHeight / targetZoom / CHUNK_SIZE + 3;
  while (index > 0 && across * down * (CHUNK_SIZE * BAKE_SCALES[index]) ** 2 * 4 > BAKE_BYTE_BUDGET * 0.8) index -= 1;
  bakeScaleMemo = { zoom: targetZoom, width: window.innerWidth, height: window.innerHeight, scale: BAKE_SCALES[index] };
  return bakeScaleMemo.scale;
}

function treesAreBaked() {
  return window.innerHeight / targetZoom / TILE > 30;
}

// Terrain around a chunk, including a margin from its neighbours so that
// shapes crossing a chunk border are painted identically on both sides.
// Whole squares (tiles or chunks) keep whole numbers when the view turns.
function viewChunk(cx, cy, turn = turnNow()) {
  const at = toView(cx + 0.5, cy + 0.5, turn);
  return { x: Math.floor(at.x), y: Math.floor(at.y) };
}

function paddedTerrain(chunk) {
  const terrain = new Array(PAD_SIZE * PAD_SIZE);
  const grain = new Int32Array(PAD_SIZE * PAD_SIZE);
  let baseTx = chunk.cx * CHUNK_TILES - TERRAIN_PAD;
  let baseTy = chunk.cy * CHUNK_TILES - TERRAIN_PAD;
  for (let oy = -1; oy <= 1; oy += 1) {
    for (let ox = -1; ox <= 1; ox += 1) {
      const record = generateChunkTerrain(chunk.cx + ox, chunk.cy + oy);
      const left = Math.max(0, (chunk.cx + ox) * CHUNK_TILES - baseTx);
      const top = Math.max(0, (chunk.cy + oy) * CHUNK_TILES - baseTy);
      const right = Math.min(PAD_SIZE, (chunk.cx + ox + 1) * CHUNK_TILES - baseTx);
      const bottom = Math.min(PAD_SIZE, (chunk.cy + oy + 1) * CHUNK_TILES - baseTy);
      for (let py = top; py < bottom; py += 1) {
        const localY = py + baseTy - (chunk.cy + oy) * CHUNK_TILES;
        const tileRow = record.tiles[localY];
        const grainRow = record.grains[localY];
        for (let px = left; px < right; px += 1) {
          const localX = px + baseTx - (chunk.cx + ox) * CHUNK_TILES;
          terrain[py * PAD_SIZE + px] = tileRow[localX];
          grain[py * PAD_SIZE + px] = grainRow[localX];
        }
      }
    }
  }
  // Seen from another side, the same tiles are laid out afresh, so that everything painted
  // on them still stands the right way up.
  const turn = turnNow();
  if (turn) {
    const flatTerrain = terrain.slice();
    const flatGrain = grain.slice();
    const last = PAD_SIZE - 1;
    for (let py = 0; py < PAD_SIZE; py += 1) for (let px = 0; px < PAD_SIZE; px += 1) {
      const [vx, vy] = turn === 1 ? [last - py, px] : turn === 2 ? [last - px, last - py] : [py, last - px];
      const kind = flatTerrain[py * PAD_SIZE + px];
      terrain[vy * PAD_SIZE + vx] = turn % 2 && kind === "bridgeH" ? "bridgeV" : turn % 2 && kind === "bridgeV" ? "bridgeH" : kind;
      grain[vy * PAD_SIZE + vx] = flatGrain[py * PAD_SIZE + px];
    }
    const at = viewChunk(chunk.cx, chunk.cy, turn);
    baseTx = at.x * CHUNK_TILES - TERRAIN_PAD;
    baseTy = at.y * CHUNK_TILES - TERRAIN_PAD;
  }
  return {
    baseTx,
    baseTy,
    terrain,
    grain,
    kinds: new Set(terrain),
    at(px, py) {
      if (px < 0 || py < 0 || px >= PAD_SIZE || py >= PAD_SIZE) return null;
      return terrain[py * PAD_SIZE + px];
    },
  };
}

// Vertices sit on a half-tile lattice and jitter by position, so neighbouring
// tiles (even in different chunks) agree exactly on every shared edge.
function vertexJitter(ix, iy, axisSalt) {
  return ((latticeHash(ix, iy, 8675309 + axisSalt) >>> 8) & 255) / 255 - 0.5;
}

const BLOB_OFFSETS = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];

function addTileBlob(path, tx, ty, grow, jitter, has) {
  const halfX = tx * 2 + 1;
  const halfY = ty * 2 + 1;
  const half = TILE / 2;
  const xs = [];
  const ys = [];
  for (let i = 0; i < 8; i += 1) {
    const [ox, oy] = BLOB_OFFSETS[i];
    let px = ox * (half + grow);
    let py = oy * (half + grow);
    // A corner with nothing beside it is pulled in, which rounds off outer stairs.
    if (ox !== 0 && oy !== 0 && !has(ox, 0) && !has(0, oy)) {
      px *= 0.62;
      py *= 0.62;
    }
    xs.push(tx * TILE + half + px + vertexJitter(halfX + ox, halfY + oy, 0) * jitter);
    ys.push(ty * TILE + half + py + vertexJitter(halfX + ox, halfY + oy, 1) * jitter);
  }
  path.moveTo((xs[7] + xs[0]) / 2, (ys[7] + ys[0]) / 2);
  for (let i = 0; i < 8; i += 1) {
    const next = (i + 1) % 8;
    path.quadraticCurveTo(xs[i], ys[i], (xs[i] + xs[next]) / 2, (ys[i] + ys[next]) / 2);
  }
  path.closePath();
}

// One filled shape per terrain type: overlapping blobs union into natural,
// wobbling coastlines and road edges with no internal seams.
function terrainShape(pad, matches, grow, jitter) {
  const path = new Path2D();
  let any = false;
  const inSet = (px, py) => {
    const terrain = pad.at(px, py);
    return terrain !== null && matches(terrain, px, py);
  };
  for (let py = 0; py < PAD_SIZE; py += 1) {
    for (let px = 0; px < PAD_SIZE; px += 1) {
      const wx = (pad.baseTx + px) * TILE;
      const wy = (pad.baseTy + py) * TILE;
      if (inSet(px, py)) {
        addTileBlob(path, pad.baseTx + px, pad.baseTy + py, grow, jitter, (dx, dy) => inSet(px + dx, py + dy));
        any = true;
        continue;
      }
      // An empty tile between two filled sides is an inner stair: fill a diagonal
      // wedge across that corner so steps read as a smooth bank.
      const n = inSet(px, py - 1);
      const s = inSet(px, py + 1);
      const w = inSet(px - 1, py);
      const e = inSet(px + 1, py);
      if (!(n || s) || !(w || e)) continue;
      const leg = TILE * 0.72 + grow;
      const wedge = (cornerX, cornerY, dx, dy) => {
        // Every wedge must wind the same way as the tile blobs: a nonzero fill
        // would otherwise treat the overlap as a hole.
        const alongX = [cornerX + dx * leg, cornerY - dy * grow];
        const alongY = [cornerX - dx * grow, cornerY + dy * leg];
        const [first, last] = dx * dy > 0 ? [alongX, alongY] : [alongY, alongX];
        path.moveTo(cornerX - dx * grow, cornerY - dy * grow);
        path.lineTo(first[0], first[1]);
        path.quadraticCurveTo(cornerX + dx * leg * 0.42, cornerY + dy * leg * 0.42, last[0], last[1]);
        path.closePath();
        any = true;
      };
      if (n && w) wedge(wx, wy, 1, 1);
      if (n && e) wedge(wx + TILE, wy, -1, 1);
      if (s && w) wedge(wx, wy + TILE, 1, -1);
      if (s && e) wedge(wx + TILE, wy + TILE, -1, -1);
    }
  }
  return any ? path : null;
}

// Collects thousands of little marks into one path per colour for a fast fill.
class InkBatch {
  constructor() {
    this.fills = new Map();
    this.strokes = new Map();
  }

  fill(color) {
    let path = this.fills.get(color);
    if (!path) {
      path = new Path2D();
      this.fills.set(color, path);
    }
    return path;
  }

  stroke(color, width) {
    const key = `${color}|${width}`;
    let entry = this.strokes.get(key);
    if (!entry) {
      entry = { path: new Path2D(), color, width };
      this.strokes.set(key, entry);
    }
    return entry.path;
  }

  dot(color, x, y, r) {
    const path = this.fill(color);
    path.moveTo(x + r, y);
    path.arc(x, y, r, 0, TAU);
  }

  rect(color, x, y, w, h) {
    this.fill(color).rect(x, y, w, h);
  }

  line(color, width, x1, y1, x2, y2) {
    const path = this.stroke(color, width);
    path.moveTo(x1, y1);
    path.lineTo(x2, y2);
  }

  flush(g) {
    for (const [color, path] of this.fills) {
      g.fillStyle = color;
      g.fill(path);
    }
    g.lineCap = "round";
    for (const { path, color, width } of this.strokes.values()) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke(path);
    }
    g.lineCap = "butt";
    this.fills.clear();
    this.strokes.clear();
  }
}

const FLOWER_COLORS = ["#f2d35e", "#efa6bd", "#f5f1e4", "#b9a3ec", "#ee8f6e"];

function paintTileDetail(ink, terrain, wx, wy, grain, level, neighbor) {
  const r = grainRandom(grain);
  const tuft = (dark, light, count) => {
    for (let i = 0; i < count; i += 1) {
      const gx = wx + 3 + r() * 34;
      const gy = wy + 5 + r() * 32;
      const lean = (r() - 0.5) * 4;
      ink.line(r() > 0.45 ? dark : light, 1.1, gx, gy, gx + lean, gy - 3 - r() * 4);
    }
  };
  switch (terrain) {
    case "grass":
    case "grass2":
      tuft("#42682f", "#7ea652", level > 1 ? 5 : 2);
      if (r() > 0.93) ink.dot("#e8ddb0", wx + r() * 40, wy + r() * 40, 1.2);
      break;
    case "meadow":
      tuft("#4f7a33", "#94bd60", level > 1 ? 6 : 3);
      if (r() > 0.55) ink.dot(FLOWER_COLORS[Math.floor(r() * 5)], wx + 4 + r() * 32, wy + 4 + r() * 32, 1.5);
      break;
    case "flower":
      tuft("#4f7a33", "#94bd60", 3);
      for (let i = 0; i < (level > 1 ? 7 : 4); i += 1) {
        const fx = wx + 4 + r() * 32;
        const fy = wy + 6 + r() * 30;
        const petal = FLOWER_COLORS[Math.floor(r() * 5)];
        ink.line("#3f6a30", 1, fx, fy + 4, fx, fy);
        ink.dot(petal, fx, fy, 2.1);
        ink.dot("#f7e7a2", fx, fy, 0.8);
      }
      break;
    case "path":
    case "dirt":
    case "yard": {
      const pebbleDark = terrain === "path" ? "#7d6640" : "#65563a";
      const pebbleLight = terrain === "path" ? "#d4bb88" : "#ad9a70";
      for (let i = 0; i < (level > 1 ? 6 : 2); i += 1) {
        ink.dot(r() > 0.5 ? pebbleDark : pebbleLight, wx + r() * 40, wy + r() * 40, 0.8 + r() * 1.4);
      }
      if (terrain === "yard" && level > 1) {
        for (let i = 0; i < 4; i += 1) {
          const sx = wx + r() * 36;
          const sy = wy + r() * 38;
          ink.line("#c6ac68", 0.9, sx, sy, sx + 4 + r() * 3, sy + (r() - 0.5) * 3);
        }
      }
      break;
    }
    case "plaza": {
      // Setts bedded in packed earth; toward the edge of the paving they thin out,
      // lifted or worn away, so it frays into the ground round it.
      const openL = neighbor(-1, 0) !== "plaza";
      const openR = neighbor(1, 0) !== "plaza";
      const openU = neighbor(0, -1) !== "plaza";
      const openD = neighbor(0, 1) !== "plaza";
      for (let row = 0; row < 3; row += 1) {
        const offset = row % 2 === 0 ? 0 : 6.5;
        for (let col = -1; col < 3; col += 1) {
          let cx = wx + col * 13.4 + offset + 1;
          const cy = wy + row * 13.4 + 1;
          const tone = ["#a89a7a", "#9a8c6e", "#b6a886", "#8f8265"][Math.floor(r() * 4)];
          let w = 11.4;
          const h = 11.2;
          if (cx < wx && openL) {
            w -= wx - cx;
            cx = wx;
          }
          if (cx + w > wx + TILE && openR) w = wx + TILE - cx;
          if (w < 5) continue;
          let edge = Infinity;
          if (openL) edge = Math.min(edge, cx - wx);
          if (openR) edge = Math.min(edge, wx + TILE - (cx + w));
          if (openU) edge = Math.min(edge, cy - wy);
          if (openD) edge = Math.min(edge, wy + TILE - (cy + h));
          if (r() > 0.12 + edge / 24) continue;
          const path = ink.fill(tone);
          path.moveTo(cx + 2.4, cy);
          path.arcTo(cx + w, cy, cx + w, cy + h, 2.4);
          path.arcTo(cx + w, cy + h, cx, cy + h, 2.4);
          path.arcTo(cx, cy + h, cx, cy, 2.4);
          path.arcTo(cx, cy, cx + w, cy, 2.4);
          path.closePath();
          if (level > 1) {
            ink.line("rgba(255,246,216,0.3)", 1, cx + 2.5, cy + 1.6, cx + w - 3, cy + 1.6);
            ink.line("rgba(70,56,36,0.4)", 1.2, cx + 2, cy + h - 0.4, cx + w - 2, cy + h - 0.4);
          }
        }
      }
      break;
    }
    case "field": {
      for (let row = 2; row < TILE; row += 8) {
        ink.line("#5d5a26", 2.4, wx - 1, wy + row + 3, wx + TILE + 1, wy + row + 3);
        ink.line("#d3b95c", 1.8, wx - 1, wy + row, wx + TILE + 1, wy + row);
        if (level > 1) {
          for (let i = 0; i < 6; i += 1) {
            const sx = wx + r() * 40;
            ink.line(r() > 0.5 ? "#e8d27a" : "#b39a44", 1, sx, wy + row + 1, sx + (r() - 0.5) * 2, wy + row - 4);
          }
        }
      }
      break;
    }
    case "garden": {
      for (let row = 7; row < TILE; row += 13) {
        ink.line("#5c4a2c", 3.4, wx + 1, wy + row + 2, wx + TILE - 1, wy + row + 2);
        for (let col = 5; col < TILE; col += 8) {
          ink.dot(r() > 0.5 ? "#4f8138" : "#69a04a", wx + col, wy + row - 1, 3.2);
          if (r() > 0.7) ink.dot(FLOWER_COLORS[Math.floor(r() * 5)], wx + col, wy + row - 2, 1.5);
        }
      }
      break;
    }
    case "orchard": {
      tuft("#42682f", "#7ea652", 2);
      const bx = wx + 20 + (r() - 0.5) * 6;
      const by = wy + 21 + (r() - 0.5) * 6;
      ink.dot("#2f5428", bx, by + 2, 11);
      ink.dot("#467b35", bx - 3, by - 2, 8);
      ink.dot("#3c6e30", bx + 4, by - 1, 8);
      ink.dot("#6aa24b", bx - 2, by - 5, 4);
      for (let i = 0; i < 4; i += 1) ink.dot("#c64a3a", bx - 7 + r() * 14, by - 7 + r() * 13, 1.7);
      break;
    }
    case "marsh": {
      if (r() > 0.45) {
        const path = ink.fill("rgba(61,124,132,0.72)");
        const mx = wx + 8 + r() * 22;
        const my = wy + 10 + r() * 22;
        path.moveTo(mx + 9, my);
        path.ellipse(mx, my, 9, 4.5, 0, 0, TAU);
      }
      for (let i = 0; i < (level > 1 ? 7 : 3); i += 1) {
        const gx = wx + 3 + r() * 34;
        const gy = wy + 10 + r() * 28;
        ink.line(r() > 0.5 ? "#2f5a3c" : "#6d9a55", 1.3, gx, gy, gx + (r() - 0.5) * 3, gy - 7 - r() * 6);
        if (r() > 0.7) ink.rect("#6a4a2b", gx - 1, gy - 12, 2, 4);
      }
      break;
    }
    case "grave": {
      tuft("#4b6240", "#7e946a", 2);
      if ((grain >>> 3) % 3 === 0) {
        const gx = wx + 12 + r() * 14;
        const gy = wy + 10 + r() * 12;
        ink.fill("rgba(25,30,25,0.3)").rect(gx - 1, gy + 15, 14, 3);
        const stone = ink.fill("#9aa08f");
        stone.moveTo(gx, gy + 16);
        stone.lineTo(gx, gy + 5);
        stone.arc(gx + 6, gy + 5, 6, Math.PI, 0);
        stone.lineTo(gx + 12, gy + 16);
        stone.closePath();
        ink.line("#6c7263", 1, gx + 3, gy + 7, gx + 9, gy + 7);
        ink.line("#6c7263", 1, gx + 3, gy + 10, gx + 9, gy + 10);
      }
      break;
    }
    case "sand": {
      for (let i = 0; i < (level > 1 ? 7 : 3); i += 1) {
        ink.dot(r() > 0.5 ? "#c0ac68" : "#f4e8b4", wx + r() * 40, wy + r() * 40, 0.7 + r() * 0.8);
      }
      break;
    }
    case "scree": {
      for (let i = 0; i < (level > 1 ? 5 : 2); i += 1) {
        const px = wx + 5 + r() * 30;
        const py = wy + 7 + r() * 28;
        const size = 3 + r() * 5;
        ink.fill("#4f4d47").rect(px - size * 0.8, py - size * 0.1, size * 1.8, size * 0.72);
        const rock = ink.fill(r() > 0.5 ? "#8d8a80" : "#a29f93");
        rock.moveTo(px - size, py + 1);
        rock.lineTo(px - size * 0.4, py - size * 0.8);
        rock.lineTo(px + size * 0.7, py - size * 0.6);
        rock.lineTo(px + size, py + 1);
        rock.closePath();
      }
      break;
    }
    case "stone": {
      for (let i = 0; i < (level > 1 ? 4 : 1); i += 1) {
        const px = wx + 3 + r() * 30;
        const py = wy + 4 + r() * 28;
        ink.line("#5b5a55", 1.1, px, py, px + 6 + r() * 7, py + 2 + r() * 6);
        ink.line("#bcb8aa", 1, px + 1, py - 1.5, px + 5, py - 2);
      }
      if (neighbor(0, 1) !== "stone") {
        ink.rect("rgba(30,28,26,0.4)", wx - 1, wy + TILE - 7, TILE + 2, 7);
      }
      if (neighbor(0, -1) !== "stone") {
        ink.rect("rgba(236,232,216,0.2)", wx - 1, wy + 1, TILE + 2, 4);
      }
      break;
    }
    case "water":
    case "shallow": {
      const tone = terrain === "water" ? "rgba(206,240,246,0.2)" : "rgba(239,248,232,0.26)";
      for (let i = 0; i < (level > 1 ? 2 : 1); i += 1) {
        const px = wx + 4 + r() * 22;
        const py = wy + 5 + r() * 30;
        const path = ink.stroke(tone, 1.1);
        path.moveTo(px, py);
        path.quadraticCurveTo(px + 6, py - 2.5, px + 12, py);
      }
      break;
    }
    case "tree":
    case "pine":
    case "autumn":
      for (let i = 0; i < 3; i += 1) ink.dot("#2c4a29", wx + r() * 40, wy + 8 + r() * 30, 1.2 + r());
      break;
    case "snow":
    case "snowpine": {
      for (let i = 0; i < (level > 1 ? 3 : 1); i += 1) {
        const px = wx + r() * 32;
        const py = wy + 4 + r() * 32;
        const drift = ink.stroke(r() > 0.5 ? "rgba(150,172,190,0.5)" : "rgba(255,255,255,0.85)", 1.2);
        drift.moveTo(px, py);
        drift.quadraticCurveTo(px + 6, py - 2, px + 12 + r() * 6, py);
      }
      break;
    }
    case "ice": {
      for (let i = 0; i < 2; i += 1) {
        const px = wx + r() * 30;
        const py = wy + r() * 34;
        ink.line("rgba(255,255,255,0.75)", 1, px, py, px + 6 + r() * 8, py + (r() - 0.5) * 8);
      }
      break;
    }
    case "tundra": {
      for (let i = 0; i < (level > 1 ? 5 : 2); i += 1) {
        ink.dot(r() > 0.5 ? "#6d7d62" : "#a8a98a", wx + r() * 40, wy + r() * 40, 1 + r() * 1.6);
      }
      if (r() > 0.8) ink.dot("#a65d4e", wx + 6 + r() * 28, wy + 6 + r() * 28, 1.3);
      break;
    }
    case "rock": {
      for (let i = 0; i < (level > 1 ? 4 : 2); i += 1) {
        const px = wx + 3 + r() * 32;
        const py = wy + 3 + r() * 32;
        ink.line("#5d5b54", 1, px, py, px + 3 + r() * 6, py + 1 + r() * 3);
        if (r() > 0.6) ink.dot("#9b988d", px, py + 3, 1.3);
      }
      break;
    }
    case "heather": {
      tuft("#5b5560", "#7f7a6a", level > 1 ? 3 : 1);
      for (let i = 0; i < (level > 1 ? 7 : 3); i += 1) ink.dot(r() > 0.4 ? "#9b6aa8" : "#b98cc0", wx + r() * 38, wy + r() * 38, 1.4);
      break;
    }
    case "steppe":
      tuft("#7d7c42", "#c4c07c", level > 1 ? 4 : 2);
      break;
    case "savanna": {
      tuft("#8a7a34", "#d6c168", level > 1 ? 6 : 3);
      break;
    }
    case "cracked": {
      for (let i = 0; i < (level > 1 ? 3 : 1); i += 1) {
        const px = wx + r() * 34;
        const py = wy + r() * 34;
        const crack = ink.stroke("#8c734a", 1);
        crack.moveTo(px, py);
        crack.lineTo(px + 4 + r() * 6, py + (r() - 0.5) * 6);
        crack.lineTo(px + 8 + r() * 8, py + (r() - 0.5) * 10);
      }
      break;
    }
    case "dune": {
      for (let i = 0; i < (level > 1 ? 3 : 1); i += 1) {
        const py = wy + 5 + i * 12 + r() * 6;
        const ripple = ink.stroke(i % 2 ? "rgba(168,132,76,0.6)" : "rgba(246,230,178,0.8)", 1.3);
        ripple.moveTo(wx - 1, py);
        ripple.quadraticCurveTo(wx + 20, py + (((grain >>> 5) & 1) ? -4 : 4), wx + TILE + 1, py);
      }
      break;
    }
    case "redsand": {
      for (let i = 0; i < (level > 1 ? 5 : 2); i += 1) ink.dot(r() > 0.5 ? "#8f5a35" : "#d7a06c", wx + r() * 40, wy + r() * 40, 0.8 + r());
      break;
    }
    case "redrock": {
      for (let row = 8; row < TILE; row += 11) ink.line("rgba(70,36,20,0.6)", 1.5, wx + 1, wy + row + r() * 3, wx + TILE - 1, wy + row + r() * 3);
      if (neighbor(0, 1) !== "redrock") ink.rect("rgba(40,20,12,0.45)", wx - 1, wy + TILE - 7, TILE + 2, 7);
      break;
    }
    case "basalt": {
      for (let i = 0; i < (level > 1 ? 3 : 1); i += 1) {
        const px = wx + 3 + r() * 30;
        const py = wy + 4 + r() * 28;
        ink.line("#5c5652", 1.1, px, py, px + 5 + r() * 7, py + 2 + r() * 6);
      }
      if (neighbor(0, 1) !== "basalt") ink.rect("rgba(10,8,8,0.5)", wx - 1, wy + TILE - 7, TILE + 2, 7);
      break;
    }
    case "snowrock": {
      for (let i = 0; i < (level > 1 ? 3 : 1); i += 1) {
        const px = wx + 3 + r() * 30;
        const py = wy + 4 + r() * 28;
        ink.line("#8d98a2", 1.1, px, py, px + 6 + r() * 7, py + 2 + r() * 6);
      }
      if (neighbor(0, 1) !== "snowrock") ink.rect("rgba(70,84,96,0.45)", wx - 1, wy + TILE - 7, TILE + 2, 7);
      break;
    }
    case "ash": {
      for (let i = 0; i < (level > 1 ? 5 : 2); i += 1) ink.dot(r() > 0.6 ? "#78716c" : "#3c3735", wx + r() * 40, wy + r() * 40, 0.9 + r());
      if (r() > 0.92) ink.dot("#d1622a", wx + r() * 40, wy + r() * 40, 1);
      break;
    }
    case "lava": {
      for (let i = 0; i < 3; i += 1) {
        const px = wx + r() * 30;
        const py = wy + r() * 32;
        ink.line("#ffb347", 1.6, px, py, px + 6 + r() * 6, py + (r() - 0.5) * 8);
      }
      break;
    }
    case "mud": {
      for (let i = 0; i < (level > 1 ? 4 : 2); i += 1) ink.dot(r() > 0.5 ? "#47442c" : "#77724d", wx + r() * 40, wy + r() * 40, 1 + r() * 1.6);
      break;
    }
    case "junglefloor":
    case "jungle": {
      for (let i = 0; i < (level > 1 ? 5 : 2); i += 1) {
        const fx = wx + 4 + r() * 32;
        const fy = wy + 8 + r() * 28;
        const lean = (r() - 0.5) * 12;
        ink.line(r() > 0.5 ? "#2a5a2a" : "#5d9a48", 1.8, fx, fy, fx + lean, fy - 7 - r() * 6);
      }
      break;
    }
    default:
      break;
  }
}

function paintBridge(ink, terrain, wx, wy) {
  if (terrain === "bridgeH") {
    ink.rect("rgba(10,30,40,0.35)", wx - 1, wy + 8, TILE + 2, TILE - 9);
    ink.rect("#8c6a42", wx - 1, wy + 5, TILE + 2, TILE - 11);
    for (let i = 1; i < TILE; i += 8) ink.line(i % 16 === 1 ? "#5e4428" : "#6f5233", 1.4, wx + i, wy + 5, wx + i, wy + TILE - 6);
    ink.rect("#b18d5a", wx - 1, wy + 2, TILE + 2, 4);
    ink.rect("#5e4428", wx - 1, wy + TILE - 7, TILE + 2, 3.5);
    ink.rect("#4a3520", wx + 2, wy + 1, 4, 7);
    ink.rect("#4a3520", wx + 2, wy + TILE - 9, 4, 7);
  } else {
    ink.rect("rgba(10,30,40,0.35)", wx + 8, wy - 1, TILE - 7, TILE + 2);
    ink.rect("#8c6a42", wx + 5, wy - 1, TILE - 10, TILE + 2);
    for (let i = 1; i < TILE; i += 8) ink.line(i % 16 === 1 ? "#5e4428" : "#6f5233", 1.4, wx + 5, wy + i, wx + TILE - 5, wy + i);
    ink.rect("#b18d5a", wx + 2, wy - 1, 4, TILE + 2);
    ink.rect("#5e4428", wx + TILE - 6, wy - 1, 3.5, TILE + 2);
    ink.rect("#4a3520", wx + 1, wy + 2, 7, 4);
    ink.rect("#4a3520", wx + TILE - 8, wy + 2, 7, 4);
  }
}

const tintScratch = makeCanvas(PAD_SIZE, PAD_SIZE);
const tintScratchCtx = tintScratch.getContext("2d", { willReadFrequently: true });
const tintImage = tintScratchCtx.createImageData(PAD_SIZE, PAD_SIZE);

// Painted in steps, so that a stretch of country can be spread over several frames.
function* paintChunkSteps(g, chunk, scale, bakeTrees) {
  if (!isTestChunk(chunk.cx, chunk.cy)) {
    for (let oy = -1; oy <= 1; oy += 1) for (let ox = -1; ox <= 1; ox += 1) {
      while (!growChunkTerrain(chunk.cx + ox, chunk.cy + oy, groundCrew.until)) yield;
    }
  }
  const pad = paddedTerrain(chunk);
  const originX = (pad.baseTx + TERRAIN_PAD) * TILE;
  const originY = (pad.baseTy + TERRAIN_PAD) * TILE;
  const level = scale >= 1 ? 2 : scale >= 0.5 ? 1 : 0;

  // 1. Base colour: a tiny per-tile image, scaled up smoothly. This alone gives
  //    soft gradients between grass types and removes any hint of a tile grid.
  const tintA = noiseKey("ground-tint-a");
  const tintB = noiseKey("ground-tint-b");
  const data = tintImage.data;
  for (let py = 0; py < PAD_SIZE; py += 1) {
    for (let px = 0; px < PAD_SIZE; px += 1) {
      const index = py * PAD_SIZE + px;
      const kind = STANDS_ON_NEIGHBOURS.has(pad.terrain[index]) ? groundUnderTree(pad, px, py, index) : pad.terrain[index];
      const spot = fromView(pad.baseTx + px + 0.5, pad.baseTy + py + 0.5);
      const tx = spot.x - 0.5;
      const ty = spot.y - 0.5;
      const rgb = CLIMATE_TINTED.has(kind) ? grassTintAt(tx * TILE, ty * TILE) : GROUND_RGB[kind] || GROUND_RGB.grass;
      // Long, faint swells of light only: anything near tile size reads as blotches.
      const broad = smoothNoise(tx * 0.026, ty * 0.026, tintA) * 0.65 + smoothNoise(tx * 0.083, ty * 0.083, tintB) * 0.35;
      const light = 0.95 + broad * 0.1;
      const warm = (broad - 0.5) * 7;
      data[index * 4] = clamp(rgb[0] * light + warm, 0, 255);
      data[index * 4 + 1] = clamp(rgb[1] * light, 0, 255);
      data[index * 4 + 2] = clamp(rgb[2] * light - warm * 0.5, 0, 255);
      data[index * 4 + 3] = 255;
    }
  }
  tintScratchCtx.putImageData(tintImage, 0, 0);

  g.setTransform(scale, 0, 0, scale, -originX * scale, -originY * scale);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  // Cell centres line up with tile centres, so edges match across chunk borders.
  g.drawImage(
    tintScratch,
    pad.baseTx * TILE,
    pad.baseTy * TILE,
    PAD_SIZE * TILE,
    PAD_SIZE * TILE,
  );

  yield;
  // 2. Painted terrain masses, lowest first.
  const paint = (matches, grow, jitter, color) => {
    // Most chunks hold only a few kinds of ground: skip the rest without looking,
    // and a chunk that's all one kind (open sea, say) is simply a rectangle.
    const { names } = matches;
    if (names) {
      if (!names.some((name) => pad.kinds.has(name))) return;
      if ([...pad.kinds].every((kind) => names.includes(kind))) {
        g.fillStyle = color;
        g.fillRect(pad.baseTx * TILE, pad.baseTy * TILE, PAD_SIZE * TILE, PAD_SIZE * TILE);
        return;
      }
    }
    const path = terrainShape(pad, matches, grow, jitter);
    if (!path) return;
    g.fillStyle = color;
    g.fill(path);
  };
  const isOneOf = (...names) => {
    const test = (terrain) => names.includes(terrain);
    test.names = names;
    return test;
  };
  const isWaterBody = isOneOf("water", "shallow", "bridgeH", "bridgeV");
  const isDeep = isOneOf("water", "bridgeH", "bridgeV");

  yield paint(isOneOf("marsh"), 7, 12, "rgba(74,112,86,0.55)");
  yield paint(isOneOf("marsh"), 2, 10, "rgba(70,110,92,0.5)");
  yield paint(isOneOf("sand"), 7, 10, "#c8b873");
  yield paint(isOneOf("sand"), 4, 8, "#dccb88");
  yield paint(isOneOf("dirt"), 6, 9, "#6a5a3b");
  yield paint(isOneOf("dirt"), 3, 8, "#8d7a52");
  yield paint(isOneOf("scree"), 5, 9, "#6f6e66");
  yield paint(isOneOf("ice"), 4, 9, "#a7cfe0");
  yield paint(isOneOf("lava"), 3, 9, "#e2571f");
  yield paint(isOneOf("field"), 4, 6, "#6f6a31");
  yield paint(isOneOf("field"), 2, 5, "#a09345");
  yield paint(isOneOf("garden"), 4, 6, "#4d3e26");
  yield paint(isOneOf("garden"), 2, 5, "#6b5734");
  yield paint(isOneOf("grave"), 4, 8, "#55694b");
  yield paint(isOneOf("yard"), 6, 9, "#67583a");
  yield paint(isOneOf("yard"), 3, 8, "#93825a");
  // Water sits in three bands, with a sandy bank around the outside.
  yield paint(isWaterBody, 12, 10, "#a9a26c");
  yield paint(isWaterBody, 7, 9, "#6fb2ad");
  yield paint(isDeep, 6, 9, "#3f97ae");
  const deepInner = (terrain, px, py) => isDeep(terrain)
    && isDeep(pad.at(px - 1, py) ?? "water") && isDeep(pad.at(px + 1, py) ?? "water")
    && isDeep(pad.at(px, py - 1) ?? "water") && isDeep(pad.at(px, py + 1) ?? "water");
  deepInner.names = isDeep.names;
  yield paint(deepInner, 8, 12, "#2e7f9c");
  yield paint(isOneOf("path"), 7, 7, "#5f4e30");
  yield paint(isOneOf("path"), 3.5, 6, "#b2955f");
  yield paint(isOneOf("plaza"), 0, 1, "#7f6c4b");
  yield paint(isOneOf("stone"), 6, 8, "#4a4944");
  yield paint(isOneOf("stone"), 3, 7, "#8a877c");
  yield paint(isOneOf("redrock"), 6, 8, "#5a3520");
  yield paint(isOneOf("redrock"), 3, 7, "#a9633f");
  yield paint(isOneOf("basalt"), 6, 8, "#1d1a19");
  yield paint(isOneOf("basalt"), 3, 7, "#3d3936");
  yield paint(isOneOf("snowrock"), 6, 8, "#76828d");
  yield paint(isOneOf("snowrock"), 3, 7, "#d9e0e5");

  // 3. Per-tile marks, batched by colour. Neighbouring padded tiles draw too, so
  //    anything overhanging the chunk edge appears on both sides of the seam.
  if (level > 0) {
    const ink = new InkBatch();
    for (let py = 1; py < PAD_SIZE - 1; py += 1) {
      for (let px = 1; px < PAD_SIZE - 1; px += 1) {
        const index = py * PAD_SIZE + px;
        const terrain = pad.terrain[index];
        const wx = (pad.baseTx + px) * TILE;
        const wy = (pad.baseTy + py) * TILE;
        if (TREE_TERRAIN.has(terrain)) {
          // Trunks cast a soft pool of shade on the ground beneath them.
          const shadow = ink.fill("rgba(20,38,20,0.3)");
          shadow.moveTo(wx + 40, wy + 34);
          shadow.ellipse(wx + 22, wy + 34, 18, 7, 0, 0, TAU);
        }
        paintTileDetail(ink, terrain, wx, wy, pad.grain[index], level, (dx, dy) => pad.at(px + dx, py + dy));
      }
      yield;
    }
    ink.flush(g);
    for (let py = 1; py < PAD_SIZE - 1; py += 1) {
      for (let px = 1; px < PAD_SIZE - 1; px += 1) {
        const terrain = pad.terrain[py * PAD_SIZE + px];
        if (terrain === "bridgeH" || terrain === "bridgeV") {
          paintBridge(ink, terrain, (pad.baseTx + px) * TILE, (pad.baseTy + py) * TILE);
        }
      }
    }
    ink.flush(g);
  } else {
    const ink = new InkBatch();
    for (let py = 1; py < PAD_SIZE - 1; py += 1) {
      for (let px = 1; px < PAD_SIZE - 1; px += 1) {
        const terrain = pad.terrain[py * PAD_SIZE + px];
        if (terrain === "bridgeH" || terrain === "bridgeV") {
          paintBridge(ink, terrain, (pad.baseTx + px) * TILE, (pad.baseTy + py) * TILE);
        }
      }
    }
    ink.flush(g);
  }

  // 4. From far away trees become part of the ground, keeping huge views cheap.
  if (bakeTrees) {
    g.imageSmoothingQuality = "low";
    for (let py = 0; py < PAD_SIZE; py += 1) {
      for (let px = 0; px < PAD_SIZE; px += 1) {
        const index = py * PAD_SIZE + px;
        const terrain = pad.terrain[index];
        if (!TREE_TERRAIN.has(terrain)) continue;
        const sprite = treeSprite(terrain, pad.grain[index]);
        const wx = (pad.baseTx + px) * TILE + TILE / 2;
        const wy = (pad.baseTy + py) * TILE + TILE - 5;
        g.drawImage(sprite.canvas, wx - sprite.ax, wy - sprite.ay, sprite.w, sprite.h);
      }
    }
  }
}

function paintChunk(g, chunk, scale, bakeTrees) {
  const { until } = groundCrew;
  groundCrew.until = Infinity;
  for (const step of paintChunkSteps(g, chunk, scale, bakeTrees)) void step;
  groundCrew.until = until;
}

function releaseBake(chunk) {
  if (groundCrew.job?.chunk === chunk) groundCrew.job = null;
  if (!chunk.bake) return;
  bakeState.bytes -= chunk.bake.bytes;
  bakeState.canvases.delete(chunk);
  chunk.bake.canvas.width = 0;
  chunk.bake.canvas.height = 0;
  chunk.bake = null;
}

function evictBakes(protectedStamp) {
  if (bakeState.bytes <= BAKE_BYTE_BUDGET) return;
  const candidates = [...bakeState.canvases]
    .filter((chunk) => chunk.bake.lastUsed < protectedStamp)
    .sort((a, b) => a.bake.lastUsed - b.bake.lastUsed);
  for (const chunk of candidates) {
    if (bakeState.bytes <= BAKE_BYTE_BUDGET) break;
    releaseBake(chunk);
  }
}

let lastGroundAt = 0;
// One chunk is painted at a time, a few milliseconds of it in each frame.
const groundCrew = { job: null, until: Infinity };

function workOnGround(chunk, budgetMs) {
  const scale = bakeScaleForView();
  const bakeTrees = treesAreBaked();
  let { job } = groundCrew;
  if (!job || job.chunk !== chunk || job.scale !== scale || job.turn !== turnNow() || job.bakeTrees !== bakeTrees) {
    const size = Math.ceil(CHUNK_SIZE * scale);
    const element = makeCanvas(size, size);
    job = { chunk, scale, bakeTrees, turn: turnNow(), element, size, steps: paintChunkSteps(element.getContext("2d", { alpha: false }), chunk, scale, bakeTrees) };
    groundCrew.job = job;
  }
  const until = performance.now() + budgetMs;
  groundCrew.until = until;
  let done = false;
  try {
    while (!done && performance.now() < until) done = job.steps.next().done;
  } catch (error) {
    groundCrew.job = null;
    throw error;
  } finally {
    groundCrew.until = Infinity;
  }
  if (!done) return false;
  groundCrew.job = null;
  keepBake(chunk, job.element, job.size, scale, bakeTrees);
  return true;
}

function bakeChunk(chunk) {
  const scale = bakeScaleForView();
  const bakeTrees = treesAreBaked();
  const size = Math.ceil(CHUNK_SIZE * scale);
  const element = makeCanvas(size, size);
  paintChunk(element.getContext("2d", { alpha: false }), chunk, scale, bakeTrees);
  keepBake(chunk, element, size, scale, bakeTrees);
}

function keepBake(chunk, element, size, scale, bakeTrees) {
  releaseBake(chunk);
  chunk.bake = {
    canvas: element,
    scale,
    turn: turnNow(),
    bakeTrees,
    bytes: size * size * 4,
    lastUsed: renderState.frame,
    born: -Infinity,
  };
  bakeState.bytes += chunk.bake.bytes;
  bakeState.canvases.add(chunk);
}

function bakeIsCurrent(chunk) {
  return chunk.bake && chunk.bake.turn === turnNow() && chunk.bake.scale === bakeScaleForView() && chunk.bake.bakeTrees === treesAreBaked();
}

// Trees and water tiles, indexed per chunk the first time the chunk is shown.
function chunkVisuals(chunk) {
  if (chunk.visuals) return chunk.visuals;
  const trees = [];
  const water = [];
  for (let ty = 0; ty < CHUNK_TILES; ty += 1) {
    for (let tx = 0; tx < CHUNK_TILES; tx += 1) {
      const terrain = chunk.tiles[ty][tx];
      const grain = chunk.grains[ty][tx];
      const wx = chunk.cx * CHUNK_SIZE + tx * TILE;
      const wy = chunk.cy * CHUNK_SIZE + ty * TILE;
      if (TREE_TERRAIN.has(terrain)) {
        trees.push({
          kind: "tree",
          x: wx + TILE / 2,
          y: wy + TILE - 5,
          pin: { x: wx + TILE / 2, y: wy + TILE / 2 },
          sprite: treeSprite(terrain, grain),
          phase: ((grain >>> 4) & 255) / 40,
          sway: terrain === "cactus" || terrain === "deadtree" ? 0 : terrain === "pine" || terrain === "snowpine" ? 0.012 : 0.02,
        });
      } else if (terrain === "water" || terrain === "shallow") {
        water.push({
          x: wx,
          y: wy,
          pin: { x: wx + TILE / 2, y: wy + TILE / 2 },
          phase: ((grain >>> 6) & 255) / 40,
          drift: 0.6 + ((grain >>> 14) & 7) / 14,
          flip: ((grain >>> 18) & 1) === 1,
          strength: terrain === "water" ? 1 : 0.65,
        });
      }
    }
  }
  // Open water glints just as well from a fraction of its tiles.
  chunk.visuals = { trees, water: water.length > 160 ? water.filter((_, index) => index % 5 === 0) : water };
  return chunk.visuals;
}

// ---------------------------------------------------------------------------
// Static sprites
// ---------------------------------------------------------------------------

const treeSprites = new Map();

function paintLeafCluster(g, x, y, radius, base, light, dark, random) {
  g.fillStyle = dark;
  g.beginPath();
  g.arc(x, y + radius * 0.18, radius, 0, TAU);
  g.fill();
  g.fillStyle = base;
  g.beginPath();
  g.arc(x - radius * 0.08, y - radius * 0.08, radius * 0.86, 0, TAU);
  g.fill();
  g.fillStyle = light;
  for (let i = 0; i < 7; i += 1) {
    const angle = -2.3 + random() * 1.7;
    const distance = radius * (0.2 + random() * 0.55);
    g.beginPath();
    g.arc(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, radius * (0.1 + random() * 0.14), 0, TAU);
    g.fill();
  }
}

function paintPalm(g, ax, ay, variant, random) {
  const lean = (variant - 1.5) * 7;
  const topX = ax + lean;
  const topY = ay - 62 - variant * 2;
  g.strokeStyle = "#6e5233";
  g.lineWidth = 6;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(ax, ay);
  g.quadraticCurveTo(ax + lean * 0.2, ay - 34, topX, topY);
  g.stroke();
  g.strokeStyle = "#93744c";
  g.lineWidth = 1.6;
  for (let t = 0.12; t < 1; t += 0.14) {
    const x = ax + lean * t * t;
    const y = ay + (topY - ay) * t;
    g.beginPath();
    g.moveTo(x - 3, y);
    g.lineTo(x + 3, y);
    g.stroke();
  }
  for (let k = 0; k < 8; k += 1) {
    const angle = (k / 8) * TAU + random() * 0.3;
    const reach = 26 + random() * 7;
    const endX = topX + Math.cos(angle) * reach;
    const endY = topY + Math.sin(angle) * reach * 0.55 + 12;
    g.strokeStyle = k % 2 ? "#2f7a3a" : "#4b9a45";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(topX, topY);
    g.quadraticCurveTo(topX + Math.cos(angle) * reach * 0.6, topY + Math.sin(angle) * reach * 0.4 - 10, endX, endY);
    g.stroke();
  }
  g.fillStyle = "#7a5a2c";
  for (const [dx, dy] of [[-3, 2], [3, 3], [0, 5]]) {
    g.beginPath();
    g.arc(topX + dx, topY + dy, 2.6, 0, TAU);
    g.fill();
  }
  g.lineCap = "butt";
}

function paintAcacia(g, ax, ay, variant, random) {
  g.strokeStyle = "#4f3a24";
  g.lineCap = "round";
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(ax + (variant - 1.5) * 2, ay - 26);
  g.stroke();
  g.lineWidth = 3.4;
  for (const [dx, dy] of [[-20, -44], [-8, -48], [8, -48], [20, -44]]) {
    g.beginPath();
    g.moveTo(ax, ay - 24);
    g.lineTo(ax + dx, ay + dy);
    g.stroke();
  }
  const greens = [["#5d6a2a", "#7f8c38", "#a8b254"], ["#566630", "#76883c", "#9fae58"], ["#66702a", "#889238", "#b4ba58"], ["#58682c", "#7a8a3a", "#a4b252"]][variant];
  g.lineCap = "butt";
  for (let layer = 0; layer < 3; layer += 1) {
    g.fillStyle = greens[layer];
    for (let k = 0; k < 7; k += 1) {
      g.beginPath();
      g.ellipse(ax - 27 + k * 9 + random() * 3, ay - 50 - layer * 2 + random() * 3, 11 - layer * 2, 6 - layer, 0, 0, TAU);
      g.fill();
    }
  }
}

function paintCactus(g, ax, ay, variant) {
  const tall = 40 + variant * 6;
  const limb = (x, y, w, h) => {
    g.fillStyle = "#3f7a48";
    g.beginPath();
    g.roundRect(x - w / 2, y - h, w, h, w / 2);
    g.fill();
    g.fillStyle = "#6aa864";
    g.fillRect(x - w * 0.22, y - h + 3, w * 0.18, h - 6);
    g.fillStyle = "#2c5c38";
    g.fillRect(x + w * 0.18, y - h + 3, w * 0.12, h - 6);
  };
  limb(ax, ay, 12, tall);
  g.fillStyle = "#3f7a48";
  g.fillRect(ax - 16, ay - tall * 0.52, 12, 6);
  limb(ax - 15, ay - tall * 0.46, 8, 20);
  if (variant !== 1) {
    g.fillStyle = "#3f7a48";
    g.fillRect(ax + 4, ay - tall * 0.66, 12, 6);
    limb(ax + 15, ay - tall * 0.6, 8, 16);
  }
}

function paintDeadTree(g, ax, ay, variant, random) {
  g.strokeStyle = variant % 2 ? "#5c4c3c" : "#6b5a48";
  g.lineCap = "round";
  const branch = (x, y, angle, length, width, depth) => {
    const endX = x + Math.cos(angle) * length;
    const endY = y + Math.sin(angle) * length;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(endX, endY);
    g.stroke();
    if (depth <= 0) return;
    branch(endX, endY, angle - 0.45 - random() * 0.4, length * 0.7, width * 0.62, depth - 1);
    branch(endX, endY, angle + 0.35 + random() * 0.4, length * 0.66, width * 0.62, depth - 1);
  };
  branch(ax, ay, -Math.PI / 2 + (variant - 1.5) * 0.08, 26, 6.5, 3);
  g.lineCap = "butt";
}

function treeSprite(terrain, grain) {
  const variant = (grain >>> 9) % 4;
  const key = `${terrain}:${variant}`;
  const cached = treeSprites.get(key);
  if (cached) return cached;
  const w = 84;
  const h = 100;
  const scale = 2;
  const element = makeCanvas(w * scale, h * scale);
  const g = element.getContext("2d");
  g.scale(scale, scale);
  const random = mulberry32(hashString(key));
  const ax = w / 2;
  const ay = h - 6;
  if (terrain === "palm") {
    paintPalm(g, ax, ay, variant, random);
  } else if (terrain === "acacia") {
    paintAcacia(g, ax, ay, variant, random);
  } else if (terrain === "cactus") {
    paintCactus(g, ax, ay, variant);
  } else if (terrain === "deadtree") {
    paintDeadTree(g, ax, ay, variant, random);
  } else if (terrain === "pine" || terrain === "snowpine") {
    const palette = terrain === "snowpine" ? [
      ["#2c4a44", "#dfe8ec", "#ffffff"],
      ["#27443f", "#d4dfe5", "#f6fafc"],
      ["#2f4d40", "#e6edf0", "#ffffff"],
      ["#2a4840", "#d9e3e8", "#fbfdfe"],
    ][variant] : [
      ["#1f4433", "#2d5e43", "#4a8a60"],
      ["#1c3f35", "#29584a", "#437f6c"],
      ["#22482f", "#316440", "#538f58"],
      ["#1d4130", "#2a5a3f", "#47855a"],
    ][variant];
    g.fillStyle = "#3f2c1f";
    g.fillRect(ax - 3.5, ay - 18, 7, 18);
    g.fillStyle = "#5d4330";
    g.fillRect(ax - 3.5, ay - 18, 2.5, 18);
    const tiers = 5;
    for (let i = 0; i < tiers; i += 1) {
      const t = i / (tiers - 1);
      const top = ay - 34 - t * 40;
      const halfWidth = 26 - t * 17;
      const drop = 22 - t * 6;
      g.fillStyle = palette[0];
      g.beginPath();
      g.moveTo(ax, top - 12);
      g.lineTo(ax + halfWidth + 1, top + drop);
      g.quadraticCurveTo(ax, top + drop + 5, ax - halfWidth - 1, top + drop);
      g.closePath();
      g.fill();
      g.fillStyle = palette[1];
      g.beginPath();
      g.moveTo(ax - 1, top - 10);
      g.lineTo(ax + halfWidth * 0.55, top + drop - 3);
      g.quadraticCurveTo(ax - 3, top + drop + 1, ax - halfWidth + 1, top + drop - 2);
      g.closePath();
      g.fill();
      g.strokeStyle = palette[2];
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(ax - 1, top - 8);
      g.lineTo(ax - halfWidth * 0.72, top + drop - 5);
      g.stroke();
    }
  } else {
    const palette = terrain === "autumn" ? [
      ["#7a3a1c", "#b8602a", "#e6a04a"],
      ["#7c2f1e", "#b5452a", "#e27c4c"],
      ["#7d5a1c", "#c28f2c", "#ecc95a"],
      ["#6a3a22", "#a65a2e", "#d98d4f"],
    ][variant] : terrain === "jungle" ? [
      ["#143f22", "#1f6030", "#3f9048"],
      ["#113a26", "#1b5a3a", "#3a8c58"],
      ["#1a4620", "#2a6c2c", "#52a044"],
      ["#123c1e", "#1e5c2c", "#3c8a3e"],
    ][variant] : [
      ["#2a5430", "#3d7640", "#68a653"],
      ["#2c5a2c", "#44803c", "#79b35a"],
      ["#3a5a26", "#5a8035", "#93b24e"],
      ["#27503a", "#39704c", "#5f9f68"],
    ][variant];
    g.fillStyle = "#3b281b";
    g.beginPath();
    g.moveTo(ax - 7, ay);
    g.quadraticCurveTo(ax - 3, ay - 12, ax - 4, ay - 28);
    g.lineTo(ax + 4, ay - 28);
    g.quadraticCurveTo(ax + 3, ay - 12, ax + 7, ay);
    g.closePath();
    g.fill();
    g.fillStyle = "#5a402b";
    g.fillRect(ax - 3.5, ay - 24, 2.4, 22);
    const clusters = [
      [-15, -38, 15], [15, -38, 15], [0, -32, 15],
      [-10, -52, 15], [11, -53, 14], [0, -63, 12],
    ];
    for (const [ox, oy, radius] of clusters) {
      paintLeafCluster(g, ax + ox, ay + oy, radius * (0.94 + random() * 0.14), palette[1], palette[2], palette[0], random);
    }
  }
  const sprite = { canvas: element, w, h, ax, ay };
  treeSprites.set(key, sprite);
  return sprite;
}

const WALL_MATERIAL = {
  Tavern: "timber", Cottage: "timber", Farmhouse: "timber", Bakery: "timber", Store: "timber", Apothecary: "timber",
  Forge: "stone", Shrine: "stone", Longhouse: "stone", Mill: "stone", Ruin: "stone",
  Stable: "plank", Barn: "plank", Workshop: "plank", Tannery: "plank", Fletcher: "timber",
};
const HAS_CHIMNEY = new Set(["Tavern", "Forge", "Bakery", "Cottage", "Farmhouse"]);
const buildingSprites = new Map();

function paintStoneCourses(x, y, w, h, base) {
  ctx.fillStyle = shade(base, -0.28);
  ctx.fillRect(x, y, w, h);
  const random = mulberry32(hashString(`${w}:${h}:${base}`));
  const courseHeight = 8;
  for (let row = 0; row * courseHeight < h; row += 1) {
    let cursor = x - (row % 2) * 7;
    while (cursor < x + w) {
      const blockWidth = 11 + random() * 9;
      const left = Math.max(x, cursor);
      const right = Math.min(x + w, cursor + blockWidth - 1);
      if (right > left) {
        const tone = random();
        ctx.fillStyle = tone > 0.66 ? shade(base, 0.1) : tone > 0.33 ? base : shade(base, -0.1);
        ctx.fillRect(left, y + row * courseHeight, right - left, Math.min(courseHeight - 1, h - row * courseHeight));
      }
      cursor += blockWidth;
    }
  }
}

function paintWindow(x, y, w, h, trim) {
  ctx.fillStyle = shade(trim, -0.5);
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = "#274451";
  ctx.fillRect(x, y, w, h);
  const glass = ctx.createLinearGradient(x, y, x + w, y + h);
  glass.addColorStop(0, "#7fb6c4");
  glass.addColorStop(0.5, "#3f6f80");
  glass.addColorStop(1, "#2a4a58");
  ctx.fillStyle = glass;
  ctx.fillRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = shade(trim, -0.3);
  ctx.fillRect(x + w / 2 - 0.8, y, 1.6, h);
  ctx.fillRect(x, y + h / 2 - 0.8, w, 1.6);
  // Flower box
  ctx.fillStyle = "#5a3f26";
  ctx.fillRect(x - 3, y + h + 1, w + 6, 3.5);
  ctx.fillStyle = "#4f8a3c";
  for (let i = 0; i < w + 4; i += 4) fillCircle(x - 1 + i, y + h, 2, "#4f8a3c");
}

function paintDoor(x, y, w, h, trim, wood = "#5a3a22") {
  ctx.fillStyle = shade(trim, -0.42);
  ctx.beginPath();
  ctx.moveTo(x - 3, y + h);
  ctx.lineTo(x - 3, y + 4);
  ctx.quadraticCurveTo(x + w / 2, y - 7, x + w + 3, y + 4);
  ctx.lineTo(x + w + 3, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 5);
  ctx.quadraticCurveTo(x + w / 2, y - 3, x + w, y + 5);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = shade(wood, -0.3);
  ctx.lineWidth = 1;
  for (let i = w / 3; i < w; i += w / 3) strokeLine(x + i, y + 2, x + i, y + h, shade(wood, -0.3), 1);
  ctx.fillStyle = "#2e2a26";
  ctx.fillRect(x, y + h * 0.42, w, 1.6);
  ctx.fillRect(x, y + h * 0.74, w, 1.6);
  fillCircle(x + w - 3.5, y + h * 0.58, 1.5, "#e0b457");
}

function paintRoof(w, h, wallTop, palette, kind, form = {}) {
  const eave = 9;
  const style = form.roof || "hip";
  const ridgeY = -32 - (form.ridgeDelta || 0);
  const inset = style === "hip" ? Math.min(w * 0.2, 26) : 3;
  const thatched = kind === "Barn" || kind === "Stable" || (kind === "Farmhouse");
  const base = thatched ? mixColor("#b0924f", palette.roof, 0.18) : palette.roof;
  const bottom = wallTop + 5;
  const top = ridgeY;

  const roofPath = () => {
    ctx.beginPath();
    ctx.moveTo(-eave, bottom);
    ctx.lineTo(inset, top);
    ctx.lineTo(w - inset, top);
    ctx.lineTo(w + eave, bottom);
    ctx.closePath();
  };
  roofPath();
  ctx.fillStyle = base;
  ctx.fill();
  ctx.save();
  roofPath();
  ctx.clip();
  // Rows of shingles or thatch, lit from the upper left.
  const random = mulberry32(hashString(`${kind}:${w}:${h}:${palette.roof}`));
  const rowHeight = thatched ? 6 : 7.5;
  for (let y = top, row = 0; y < bottom; y += rowHeight, row += 1) {
    const t = (y - top) / (bottom - top);
    ctx.fillStyle = shade(base, t * -0.2 + 0.12);
    ctx.fillRect(-eave, y, w + eave * 2, rowHeight);
    ctx.fillStyle = shade(base, -0.38);
    ctx.fillRect(-eave, y + rowHeight - 1.2, w + eave * 2, 1.2);
    if (thatched) {
      for (let i = 0; i < w + eave * 2; i += 3) {
        const sx = -eave + i + random() * 2;
        strokeLine(sx, y, sx + random() * 2 - 1, y + rowHeight, shade(base, random() * 0.32 - 0.2), 0.9);
      }
    } else {
      const shingle = 9;
      for (let x = -eave + (row % 2) * (shingle / 2); x < w + eave; x += shingle) {
        ctx.fillStyle = shade(base, random() * 0.16 - 0.08 + t * -0.2);
        ctx.fillRect(x + 0.5, y, shingle - 1, rowHeight - 1.2);
        ctx.fillStyle = shade(base, -0.34);
        ctx.fillRect(x + shingle - 0.5, y, 1, rowHeight);
      }
    }
  }
  if (style === "front") {
    // Ridge runs back from the gable: left slope lit, right in shade.
    ctx.fillStyle = "rgba(255,240,205,0.12)";
    ctx.fillRect(-eave, top, w / 2 + eave, bottom - top);
    ctx.fillStyle = "rgba(14,10,20,0.2)";
    ctx.fillRect(w / 2, top, w / 2 + eave, bottom - top);
    ctx.restore();
    const gableH = Math.min(w * 0.34, bottom - top - 6);
    const apex = bottom - gableH;
    strokeLine(w / 2, top + 1, w / 2, apex, shade(base, -0.45), 3.2);
    strokeLine(w / 2 - 1, top + 1, w / 2 - 1, apex, shade(base, 0.28), 1);
    const plaster = mixColor(palette.trim, palette.wall, 0.22);
    fillPolygon(plaster, 0, bottom, w / 2, apex, w, bottom);
    const timber = shade(palette.wall, -0.5);
    strokeLine(w / 2, apex + 2, w / 2, bottom, timber, 2.6);
    strokeLine(w * 0.22, bottom - gableH * 0.44, w * 0.78, bottom - gableH * 0.44, timber, 2.2);
    fillCircle(w / 2, bottom - gableH * 0.66, Math.min(3.6, gableH * 0.12), "#2e2a26");
    ctx.lineCap = "round";
    strokeLine(-4, bottom + 1, w / 2, apex - 3, shade(base, -0.5), 3.4);
    strokeLine(w / 2, apex - 3, w + 4, bottom + 1, shade(base, -0.5), 3.4);
    strokeLine(-3, bottom - 0.5, w / 2, apex - 4.4, shade(base, 0.25), 1);
    strokeLine(-eave, bottom, w + eave, bottom, shade(base, -0.5), 2.2);
    ctx.lineCap = "butt";
    ctx.fillStyle = "rgba(14,10,8,0.3)";
    ctx.fillRect(0, bottom, w, 6);
    return;
  }
  // Hipped ends: the left face catches light and the right falls into shade.
  ctx.fillStyle = "rgba(255,240,205,0.13)";
  ctx.beginPath();
  ctx.moveTo(-eave, bottom);
  ctx.lineTo(inset, top);
  ctx.lineTo(inset + 12, bottom);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(14,10,20,0.26)";
  ctx.beginPath();
  ctx.moveTo(w + eave, bottom);
  ctx.lineTo(w - inset, top);
  ctx.lineTo(w - inset - 12, bottom);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Ridge and eave lines
  ctx.lineCap = "round";
  strokeLine(inset, top + 0.5, w - inset, top + 0.5, shade(base, -0.45), 3.4);
  strokeLine(inset + 1, top - 0.4, w - inset - 1, top - 0.4, shade(base, 0.3), 1.2);
  strokeLine(-eave, bottom, w + eave, bottom, shade(base, -0.5), 2.2);
  ctx.lineCap = "butt";
  // Roof shadow across the top of the wall
  ctx.fillStyle = "rgba(14,10,8,0.3)";
  ctx.fillRect(0, bottom, w, 6);
}

// No two houses quite alike: roof form, walls, a lean-to, a porch, where the chimney
// goes. Read off the building's own id, so a house always looks the same.
const BUILDING_VARIED = new Set(["Cottage", "Farmhouse", "Tavern", "Bakery", "Store", "Apothecary", "Workshop", "Tannery", "Fletcher", "Longhouse", "Stable", "Barn"]);
const LEAN_KINDS = new Set(["Cottage", "Farmhouse", "Workshop", "Tannery", "Bakery"]);
const LEAN = 26;

function buildingForm(s) {
  const form = { roof: "hip", lean: 0, porch: false, chimneySide: 1, wallDelta: 0, ridgeDelta: 0, material: null };
  if (!BUILDING_VARIED.has(s.kind)) return form;
  const hash = hashString(`form:${s.id || `${s.x},${s.y}`}:${s.kind}`);
  const pick = (shift, n) => (hash >>> shift) % n;
  form.roof = ["hip", "gable", "front", "hip", "gable"][pick(0, 5)];
  if (s.kind === "Tavern" || s.kind === "Longhouse" || s.kind === "Stable" || s.kind === "Barn") form.roof = pick(0, 2) ? "hip" : "gable";
  form.wallDelta = [-6, -3, 0, 3, 6][pick(3, 5)];
  form.ridgeDelta = [-5, 0, 4, 8][pick(6, 4)];
  form.chimneySide = pick(9, 2) ? 1 : -1;
  if (s.kind === "Cottage") form.material = ["timber", "timber", "plank", "stone"][pick(11, 4)];
  if (s.kind === "Farmhouse") form.material = ["timber", "stone", "plank"][pick(11, 3)];
  if (LEAN_KINDS.has(s.kind) && s.w >= 120 && pick(13, 5) < 2) {
    const side = pick(16, 2) ? 1 : -1;
    if (!(s.doorSide === "east" && side > 0) && !(s.doorSide === "west" && side < 0)) form.lean = side;
  }
  form.porch = (s.kind === "Cottage" || s.kind === "Farmhouse") && (s.doorSide === "south" || !s.doorSide) && pick(18, 3) === 0;
  return form;
}

function buildingFormKey(s) {
  const f = buildingForm(s);
  return [f.roof, f.lean, f.porch ? 1 : 0, f.chimneySide, f.wallDelta, f.ridgeDelta, f.material || ""].join(",");
}

// A woodshed (or store) built against the end wall under its own single-pitch roof.
function paintLeanTo(side, w, h, wallTop, palette, kind) {
  const x0 = side > 0 ? w : -LEAN;
  const top = wallTop + 14;
  const low = h - 27;
  ctx.fillStyle = "rgba(14,20,14,0.26)";
  ctx.fillRect(x0 + (side > 0 ? 0 : -4), h - 2, LEAN + 10, 9);
  ctx.fillStyle = shade(palette.wall, -0.62);
  ctx.fillRect(x0, top + 2, LEAN, h - top - 2);
  const random = mulberry32(hashString(`lean:${kind}:${palette.wall}`));
  if (kind === "Workshop" || kind === "Tannery") {
    for (let i = 0; i < 4; i += 1) {
      const bx = x0 + 4 + i * 5.5;
      strokeLine(bx, h - 2, bx + 3 + random() * 2, low + 4, shade("#9a7448", random() * 0.2 - 0.1), 3);
    }
    fillEllipse(x0 + LEAN / 2, h - 7, 6, 7, "#6f4a28");
    ctx.fillStyle = "#332217";
    ctx.fillRect(x0 + LEAN / 2 - 6, h - 10, 12, 1.4);
  } else {
    for (let row = 0, y = h - 5; y > low + 5; y -= 6.4, row += 1) {
      for (let x = x0 + 5 + (row % 2) * 3; x < x0 + LEAN - 3; x += 6.6) {
        fillCircle(x, y, 3.1, shade("#a77a48", random() * 0.16 - 0.08));
        fillCircle(x, y, 1.1, "#7a5530");
      }
    }
  }
  ctx.fillStyle = shade(palette.wall, -0.5);
  ctx.fillRect(side > 0 ? x0 + LEAN - 3 : x0, low, 3, h - low);
  const inner = side > 0 ? x0 : x0 + LEAN;
  const outer = side > 0 ? x0 + LEAN + 5 : x0 - 5;
  const roof = shade(palette.roof, -0.06);
  fillPolygon(roof, inner, top - 3, outer, low - 5, outer, low + 2, inner, top + 5);
  for (const k of [2.5, 5]) strokeLine(inner, top - 3 + k, outer, low - 5 + k, shade(roof, -0.22), 0.8);
  strokeLine(inner, top + 5, outer, low + 2, shade(palette.roof, -0.5), 1.8);
  paintStoneCourses(x0 - 1, h - 5, LEAN + 2, 5, "#77736a");
}

function buildBuildingSprite(s) {
  const padLeft = 34;
  const padRight = 44;
  const padTop = 74;
  const padBottom = 34;
  let w = s.w;
  const h = s.h;
  const scale = 2;
  const element = makeCanvas((w + padLeft + padRight) * scale, (h + padTop + padBottom) * scale);
  const meta = { canvas: element, padLeft, padTop, w: w + padLeft + padRight, h: h + padTop + padBottom, chimneys: [], windows: [], sails: null, forge: null };
  const g = element.getContext("2d");
  g.scale(scale, scale);
  g.translate(padLeft, padTop);
  withContext(g, () => {
    const palette = s.palette || buildingPalettes[0];
    const form = buildingForm(s);
    const material = form.material || WALL_MATERIAL[s.kind] || "timber";
    const wallHeight = Math.round(Math.min(h * 0.54, 64)) + form.wallDelta;
    const leanShift = form.lean < 0 ? LEAN : 0;
    if (form.lean) {
      w -= LEAN;
      ctx.translate(leanShift, 0);
    }
    const wallTop = h - wallHeight;

    // Ground shadow falls to the lower right
    ctx.fillStyle = "rgba(14,20,14,0.3)";
    ctx.beginPath();
    ctx.moveTo(8, h - 2);
    ctx.lineTo(w + 16, h - 2);
    ctx.lineTo(w + 26, wallTop + 2);
    ctx.lineTo(w + 16, wallTop);
    ctx.lineTo(w + 16, h + 9);
    ctx.lineTo(10, h + 9);
    ctx.closePath();
    ctx.fill();

    if (s.kind === "Wall" || s.kind === "Tower") {
      const tall = s.kind === "Tower" ? 62 : 40;
      paintStoneCourses(0, -tall + 14, w, h + tall - 14, s.kind === "Tower" ? "#837d70" : "#7b766b");
      // The walkway, seen from above, with teeth along the front.
      ctx.fillStyle = "#9a9486";
      ctx.fillRect(0, -tall, w, Math.max(14, h - 14));
      ctx.fillStyle = "#afa899";
      const tooth = 10;
      for (let at = 0; at < w; at += tooth * 2) ctx.fillRect(at, -tall - 6, Math.min(tooth, w - at), 8);
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fillRect(0, h - 5, w, 5);
      return;
    }

    if (s.kind === "Ruin") {
      paintStoneCourses(0, wallTop + 12, w, wallHeight - 12, "#8b8676");
      ctx.fillStyle = "#6f6a5e";
      ctx.fillRect(4, wallTop + 2, w * 0.3, 14);
      ctx.fillRect(w * 0.64, wallTop + 8, w * 0.32, 9);
      paintStoneCourses(0, 2, 10, wallTop + 12, "#7d7869");
      paintStoneCourses(w - 10, wallTop * 0.5, 10, wallTop * 0.5 + 12, "#7d7869");
      ctx.fillStyle = "#3d3a32";
      ctx.fillRect(w * 0.34, wallTop + 22, w * 0.26, wallHeight - 22);
      const random = mulberry32(hashString(`ruin:${w}:${h}`));
      for (let i = 0; i < 12; i += 1) {
        fillCircle(random() * w, h - 2 + random() * 8, 2 + random() * 3.4, random() > 0.5 ? "#8b8676" : "#6f6a5e");
      }
      for (let i = 0; i < 14; i += 1) {
        fillCircle(random() * w, wallTop + 12 + random() * 24, 1.6 + random() * 2.2, "rgba(86,130,66,0.75)");
      }
      return;
    }

    // Wall face
    if (material === "stone") {
      paintStoneCourses(0, wallTop, w, wallHeight, mixColor(palette.wall, "#8f8a7e", 0.65));
    } else if (material === "plank") {
      ctx.fillStyle = palette.wall;
      ctx.fillRect(0, wallTop, w, wallHeight);
      const random = mulberry32(hashString(`plank:${w}:${palette.wall}`));
      for (let x = 0; x < w; x += 8) {
        ctx.fillStyle = shade(palette.wall, random() * 0.2 - 0.1);
        ctx.fillRect(x, wallTop, 7.2, wallHeight);
        ctx.fillStyle = shade(palette.wall, -0.45);
        ctx.fillRect(x + 7.2, wallTop, 0.8, wallHeight);
      }
    } else {
      const plaster = mixColor(palette.trim, palette.wall, 0.22);
      ctx.fillStyle = plaster;
      ctx.fillRect(0, wallTop, w, wallHeight);
      const timber = shade(palette.wall, -0.5);
      ctx.fillStyle = timber;
      ctx.fillRect(0, wallTop, w, 3.5);
      ctx.fillRect(0, wallTop + wallHeight * 0.52, w, 3);
      for (let x = 0; x <= w; x += Math.max(30, w / 4)) {
        ctx.fillRect(Math.min(x, w - 4), wallTop, 4, wallHeight);
      }
      strokeLine(6, wallTop + wallHeight * 0.52, 26, wallTop + 3, timber, 2.6);
      strokeLine(w - 6, wallTop + wallHeight * 0.52, w - 26, wallTop + 3, timber, 2.6);
    }
    // Shadow gathers at the base, with a stone footing
    const fade = ctx.createLinearGradient(0, wallTop, 0, h);
    fade.addColorStop(0, "rgba(0,0,0,0)");
    fade.addColorStop(1, "rgba(16,10,6,0.26)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, wallTop, w, wallHeight);
    paintStoneCourses(-1, h - 7, w + 2, 7, "#77736a");
    // The sunlit left edge and shaded right edge suggest depth
    ctx.fillStyle = "rgba(255,245,215,0.12)";
    ctx.fillRect(0, wallTop, 3, wallHeight);
    ctx.fillStyle = "rgba(10,6,4,0.22)";
    ctx.fillRect(w - 5, wallTop, 5, wallHeight);

    const doorW = 19;
    const doorH = Math.min(33, wallHeight - 7);
    const front = s.doorSide === "south" || !s.doorSide;
    const doorX = s.entryX !== undefined && front
      ? clamp(s.entryX - s.x - leanShift - doorW / 2, 4, w - doorW - 4)
      : w / 2 - doorW / 2;

    // Windows avoid the door when one shares the front wall.
    const windowY = wallTop + wallHeight * 0.26;
    const windowW = 15;
    const windowH = 15;
    const windowSlots = w >= 150 ? [0.16, 0.84, 0.4] : w >= 110 ? [0.2, 0.8] : [0.22, 0.78];
    for (const slot of windowSlots) {
      const windowX = w * slot - windowW / 2;
      if (front && windowX + windowW + 6 > doorX && windowX - 6 < doorX + doorW) continue;
      if (s.kind === "Barn" || s.kind === "Stable") continue;
      paintWindow(windowX, windowY, windowW, windowH, palette.trim);
      meta.windows.push({ x: windowX, y: windowY, w: windowW, h: windowH });
    }

    // Kind specifics placed on the wall, below the roof
    if (s.kind === "Barn") {
      const bw = Math.min(46, w * 0.42);
      ctx.fillStyle = "#6e2f28";
      ctx.fillRect(w / 2 - bw / 2, wallTop + 6, bw, wallHeight - 6);
      strokeLine(w / 2 - bw / 2, wallTop + 6, w / 2 + bw / 2, h, "#d7c7a2", 2);
      strokeLine(w / 2 + bw / 2, wallTop + 6, w / 2 - bw / 2, h, "#d7c7a2", 2);
      strokeLine(w / 2, wallTop + 6, w / 2, h, "#3d1a15", 2);
    } else if (s.kind === "Stable") {
      const stall = (w - 10) / 3;
      for (let i = 0; i < 3; i += 1) {
        ctx.fillStyle = "#2e2118";
        ctx.fillRect(5 + i * stall + 2, wallTop + 11, stall - 4, wallHeight - 11);
        ctx.fillStyle = "#6e4f30";
        ctx.fillRect(5 + i * stall + 2, wallTop + wallHeight * 0.58, stall - 4, wallHeight * 0.42);
        strokeLine(5 + i * stall + 2, wallTop + wallHeight * 0.58, 5 + i * stall + stall - 2, h, "#4a3420", 1.5);
      }
      fillEllipse(w + 12, h - 6, 11, 7, "#c4a74f");
      fillEllipse(w + 12, h - 8, 10, 5.5, "#dcc36a");
    }

    if (front && s.kind !== "Barn" && s.kind !== "Stable") {
      paintDoor(doorX, h - doorH, doorW, doorH, palette.trim);
      ctx.fillStyle = "#8e8a7e";
      ctx.fillRect(doorX - 3, h - 1, doorW + 6, 3.5);
      if (form.porch) {
        const p0 = Math.max(1, doorX - 9);
        const p1 = Math.min(w - 1, doorX + doorW + 9);
        const py = h - doorH - 7;
        ctx.fillStyle = shade(palette.wall, -0.5);
        ctx.fillRect(p0, py, 2.6, h - py);
        ctx.fillRect(p1 - 2.6, py, 2.6, h - py);
        ctx.fillStyle = "rgba(14,10,8,0.22)";
        ctx.fillRect(p0, py + 3, p1 - p0, 4);
        fillPolygon(shade(palette.roof, -0.04), p0 - 4, py + 3, p0 + 3, py - 8, p1 - 3, py - 8, p1 + 4, py + 3);
        strokeLine(p0 + 3, py - 8, p1 - 3, py - 8, shade(palette.roof, 0.2), 1);
        strokeLine(p0 - 4, py + 3, p1 + 4, py + 3, shade(palette.roof, -0.5), 2);
      }
    }

    if (form.lean) paintLeanTo(form.lean, w, h, wallTop, palette, s.kind);
    paintRoof(w, h, wallTop, palette, s.kind, form);

    // Side and rear entrances: a porch and step where the door faces away from us.
    if (s.doorSide === "north") {
      const px = s.entryX !== undefined ? clamp(s.entryX - s.x - leanShift - 17, 6, w - 40) : w / 2 - 17;
      ctx.fillStyle = "rgba(14,10,8,0.3)";
      ctx.fillRect(px - 2, -28, 38, 14);
      paintDoor(px + 8, -32, 18, 21, palette.trim);
      fillPolygon(shade(palette.roof, -0.22), px - 2, -30, px + 17, -44, px + 36, -30);
      strokeLine(px - 3, -30, px + 37, -30, shade(palette.roof, -0.5), 2);
      ctx.fillStyle = "#8e8a7e";
      ctx.fillRect(px + 2, -11, 30, 4);
    } else if (s.doorSide === "east" || s.doorSide === "west") {
      const onEast = s.doorSide === "east";
      const sideX = onEast ? w - 3 : -8;
      const sideY = h - 34;
      ctx.fillStyle = "#4a3321";
      ctx.fillRect(sideX, sideY, 11, 34);
      ctx.fillStyle = "#6a4a2e";
      ctx.fillRect(sideX + 1.5, sideY + 2, 8, 30);
      fillCircle(onEast ? sideX + 7.5 : sideX + 3.5, sideY + 18, 1.3, "#e0b457");
      ctx.fillStyle = "#8e8a7e";
      ctx.fillRect(onEast ? sideX + 3 : sideX - 8, h - 3, 16, 5);
      fillPolygon(shade(palette.roof, -0.14), onEast ? w : -2, sideY - 8, onEast ? w + 16 : -16, sideY + 3, onEast ? w : -2, sideY + 3);
    }

    if (HAS_CHIMNEY.has(s.kind)) {
      const cx = s.kind === "Forge" ? w - 26 : form.chimneySide > 0 ? w - Math.max(32, w * 0.3) : Math.max(18, w * 0.3) - 14;
      const cy = -22 - form.ridgeDelta;
      paintStoneCourses(cx, cy - 15, 14, 26, s.kind === "Forge" ? "#5a5650" : "#8a7f6e");
      ctx.fillStyle = "#37332e";
      ctx.fillRect(cx - 1.5, cy - 18, 17, 4);
      ctx.fillStyle = "#1a1715";
      ctx.fillRect(cx + 2, cy - 18.5, 10, 2);
      meta.chimneys.push({ x: cx + 7, y: cy - 20 });
    }

    if (s.kind === "Tavern") {
      strokeLine(doorX + doorW + 13, wallTop + 5, doorX + doorW + 30, wallTop + 5, "#2d1f16", 2.6);
      strokeLine(doorX + doorW + 18, wallTop + 5, doorX + doorW + 18, wallTop + 11, "#2d1f16", 1.2);
      strokeLine(doorX + doorW + 28, wallTop + 5, doorX + doorW + 28, wallTop + 11, "#2d1f16", 1.2);
      ctx.fillStyle = "#6e4a26";
      ctx.fillRect(doorX + doorW + 13, wallTop + 11, 20, 17);
      ctx.strokeStyle = "#e0b457";
      ctx.lineWidth = 1;
      ctx.strokeRect(doorX + doorW + 14, wallTop + 12, 18, 15);
      // Foaming mug on the sign
      ctx.fillStyle = "#e0b457";
      ctx.fillRect(doorX + doorW + 19, wallTop + 16, 7, 8);
      ctx.strokeStyle = "#e0b457";
      ctx.strokeRect(doorX + doorW + 26, wallTop + 17.5, 2.6, 4);
      ctx.fillStyle = "#fff6d6";
      ctx.fillRect(doorX + doorW + 18.5, wallTop + 14.5, 8, 2.6);
      // Barrels by the door
      for (const bx of [doorX - 16, -2]) {
        if (bx < -4) continue;
        fillEllipse(bx + 6, h - 6, 7, 8.5, "#6f4a28");
        ctx.fillStyle = "#332217";
        ctx.fillRect(bx - 0.5, h - 9, 13, 1.6);
        ctx.fillRect(bx - 0.5, h - 4, 13, 1.6);
        fillEllipse(bx + 6, h - 13.5, 5.6, 2.2, "#8c6538");
      }
    } else if (s.kind === "Forge") {
      const ax = -22;
      const ay = h - 12;
      ctx.fillStyle = "#4a3321";
      ctx.fillRect(ax + 3, ay + 2, 10, 10);
      ctx.fillStyle = "#3a3d42";
      ctx.fillRect(ax - 1, ay - 3, 20, 5);
      ctx.fillRect(ax + 4, ay + 1, 9, 3);
      fillPolygon("#3a3d42", ax + 18.5, ay - 3, ax + 26, ay - 3, ax + 18.5, ay + 1);
      strokeLine(ax, ay - 3, ax + 18, ay - 3, "#6f747b", 1);
      meta.forge = { x: doorX + doorW / 2, y: h - doorH * 0.5, w: doorW, h: doorH };
    } else if (s.kind === "Bakery" || s.kind === "Store" || s.kind === "Apothecary") {
      const colors = s.kind === "Bakery" ? ["#c9574a", "#f1e4c8"] : s.kind === "Store" ? ["#566aa8", "#e8e0c8"] : ["#4f8f5e", "#ece4c9"];
      const awningY = wallTop + 8;
      const awningX = 5;
      const awningW = w - 10;
      const strip = awningW / Math.max(6, Math.round(awningW / 10));
      for (let i = 0; i * strip < awningW; i += 1) {
        ctx.fillStyle = colors[i % 2];
        ctx.beginPath();
        ctx.moveTo(awningX + i * strip, awningY);
        ctx.lineTo(awningX + (i + 1) * strip, awningY);
        ctx.lineTo(awningX + (i + 1) * strip, awningY + 8);
        ctx.quadraticCurveTo(awningX + (i + 0.5) * strip, awningY + 13, awningX + i * strip, awningY + 8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(awningX, awningY + 8, awningW, 2);
      ctx.fillStyle = "#6a4b2c";
      ctx.fillRect(w - 13, h - 13, 13, 13);
      ctx.fillStyle = "#8a6a42";
      ctx.fillRect(w - 13, h - 13, 13, 3);
      strokeLine(w - 13, h - 13, w, h, "#4a3320", 1);
    } else if (s.kind === "Shrine") {
      const cx = w / 2;
      fillPolygon(shade(palette.roof, -0.2), cx - 13, -28, cx, -60, cx + 13, -28);
      fillPolygon(shade(palette.roof, 0.12), cx - 13, -28, cx, -60, cx - 1, -28);
      strokeLine(cx, -60, cx, -73, "#e8d28a", 2);
      strokeLine(cx - 5, -68, cx + 5, -68, "#e8d28a", 2);
      // Stained glass rose window
      fillCircle(cx, wallTop + 13, 9, "#3b2e22");
      const panes = ["#d65a50", "#e6b84f", "#5a9fd6", "#6cc08b", "#b077c9", "#e6b84f"];
      for (let i = 0; i < 6; i += 1) {
        ctx.fillStyle = panes[i];
        ctx.beginPath();
        ctx.moveTo(cx, wallTop + 13);
        ctx.arc(cx, wallTop + 13, 7.5, (i / 6) * TAU, ((i + 1) / 6) * TAU);
        ctx.closePath();
        ctx.fill();
      }
      fillCircle(cx, wallTop + 13, 2, "#f7e6a8");
    } else if (s.kind === "Mill") {
      meta.sails = { x: w - 12, y: -6 };
      fillCircle(w - 12, -6, 5, "#3d2b1c");
    } else if (s.kind === "Longhouse") {
      for (const bx of [8, w - 16]) {
        ctx.fillStyle = "#6e2f28";
        ctx.fillRect(bx, wallTop + 7, 8, 20);
        fillPolygon("#6e2f28", bx, wallTop + 27, bx + 8, wallTop + 27, bx + 4, wallTop + 32);
        fillCircle(bx + 4, wallTop + 15, 2.2, "#e0b457");
      }
    } else if (s.kind === "Workshop" || s.kind === "Tannery" || s.kind === "Fletcher") {
      // A hanging sign with the trade on it.
      const sx = doorX + doorW + 8;
      strokeLine(sx, wallTop + 5, sx + 20, wallTop + 5, "#2d1f16", 2.4);
      strokeLine(sx + 5, wallTop + 5, sx + 5, wallTop + 10, "#2d1f16", 1.2);
      strokeLine(sx + 17, wallTop + 5, sx + 17, wallTop + 10, "#2d1f16", 1.2);
      ctx.fillStyle = "#6e4a26";
      ctx.fillRect(sx + 1, wallTop + 10, 20, 15);
      ctx.strokeStyle = "#e0b457";
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 2, wallTop + 11, 18, 13);
      if (s.kind === "Workshop") {
        strokeLine(sx + 6, wallTop + 21, sx + 15, wallTop + 14, "#e0b457", 1.6);
        ctx.fillStyle = "#e0b457";
        ctx.fillRect(sx + 13, wallTop + 12, 5, 3);
      } else if (s.kind === "Tannery") {
        fillPolygon("#e0b457", sx + 6, wallTop + 13, sx + 16, wallTop + 13, sx + 15, wallTop + 18, sx + 17, wallTop + 22, sx + 5, wallTop + 22, sx + 7, wallTop + 18);
      } else {
        strokeLine(sx + 5, wallTop + 22, sx + 17, wallTop + 13, "#e0b457", 1.4);
        fillPolygon("#e0b457", sx + 17, wallTop + 13, sx + 13, wallTop + 14, sx + 16, wallTop + 17);
        strokeLine(sx + 5, wallTop + 22, sx + 8, wallTop + 19, "#f6ecd0", 2);
      }
      if (s.kind === "Tannery") {
        // Hides drying on the wall.
        for (const hx of [6, w - 18]) fillPolygon("#a8784c", hx, wallTop + 12, hx + 12, wallTop + 12, hx + 10, wallTop + 22, hx + 12, wallTop + 30, hx, wallTop + 30, hx + 2, wallTop + 22);
      }
    } else if (s.kind === "Farmhouse") {
      if (form.lean >= 0) {
        fillEllipse(-14, h - 7, 11, 8, "#b89a4b");
        fillEllipse(-14, h - 10, 10, 6, "#d4b85f");
        strokeLine(-20, h - 9, -8, h - 12, "#8f7637", 1);
      }
    }
    if (leanShift) {
      for (const list of [meta.windows, meta.chimneys]) for (const item of list) item.x += leanShift;
      if (meta.forge) meta.forge.x += leanShift;
      if (meta.sails) meta.sails.x += leanShift;
    }
  });
  return meta;
}

function buildingSprite(structure) {
  if (structure.sprite) return structure.sprite;
  const key = [structure.kind, structure.w, structure.h, structure.doorSide, structure.palette?.wall, structure.palette?.roof, structure.entryX !== undefined ? structure.entryX - structure.x : "", buildingFormKey(structure)].join("|");
  let sprite = buildingSprites.get(key);
  if (!sprite) {
    sprite = buildBuildingSprite(structure);
    buildingSprites.set(key, sprite);
  }
  structure.sprite = sprite;
  return sprite;
}

// ---------------------------------------------------------------------------
// Interiors, baked once per room
// ---------------------------------------------------------------------------

const interiorBake = { tavern: null, dungeon: null, dungeonFor: null };

function bakeInterior(widthTiles, heightTiles, paint) {
  const scale = 2;
  const element = makeCanvas(widthTiles * TILE * scale, heightTiles * TILE * scale);
  const g = element.getContext("2d");
  g.scale(scale, scale);
  withContext(g, paint);
  return element;
}

function paintWoodFloor(width, height, base) {
  ctx.fillStyle = shade(base, -0.42);
  ctx.fillRect(0, 0, width, height);
  const random = mulberry32(hashString(`floor:${base}`));
  const plank = 13;
  for (let y = 0, row = 0; y < height; y += plank, row += 1) {
    let x = -random() * 60;
    while (x < width) {
      const length = 44 + random() * 50;
      const tone = random();
      ctx.fillStyle = shade(base, tone * 0.14 - 0.07);
      ctx.fillRect(x, y, length - 1, plank - 1);
      strokeLine(x + 8, y + 3 + random() * 6, x + length - 12, y + 3 + random() * 6, shade(base, -0.13), 0.7);
      fillCircle(x + length - 3.5, y + 3, 0.8, "#2a1a10");
      fillCircle(x + length - 3.5, y + plank - 4, 0.8, "#2a1a10");
      x += length;
    }
  }
}

function tavernInterior() {
  if (interiorBake.tavern) return interiorBake.tavern;
  interiorBake.tavern = bakeInterior(tavernSize.w, tavernSize.h, () => {
    const W = tavernSize.w * TILE;
    const H = tavernSize.h * TILE;
    paintWoodFloor(W, H, "#8a6239");
    // Back wall: tiles 0-1 are solid, so the wall face fills this band.
    paintStoneCourses(0, 0, W, TILE * 0.9, "#6c5c4a");
    ctx.fillStyle = "#6f4f33";
    ctx.fillRect(0, TILE * 0.9, W, TILE * 1.1);
    for (let x = 0; x < W; x += 14) {
      ctx.fillStyle = shade("#6f4f33", ((x * 7) % 11) / 90 - 0.06);
      ctx.fillRect(x, TILE * 0.9, 13.2, TILE * 1.1);
    }
    ctx.fillStyle = "#3b2818";
    ctx.fillRect(0, TILE * 0.86, W, 5);
    ctx.fillRect(0, TILE * 2 - 5, W, 5);
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(0, TILE * 2, W, 8);

    // Shelves of bottles behind the bar
    for (const sy of [TILE * 1.05, TILE * 1.55]) {
      ctx.fillStyle = "#3d2a1a";
      ctx.fillRect(TILE * 5.4, sy + 14, TILE * 5.2, 3);
      const random = mulberry32(Math.round(sy));
      for (let i = 0; i < 16; i += 1) {
        const bx = TILE * 5.5 + i * 12.5 + random() * 3;
        const color = ["#5d8f4c", "#a14b3c", "#3f6f92", "#c49a43", "#6d4a8a"][Math.floor(random() * 5)];
        ctx.fillStyle = color;
        ctx.fillRect(bx, sy + 3.5, 5.5, 10.5);
        ctx.fillRect(bx + 1.6, sy, 2.3, 4);
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.fillRect(bx + 1, sy + 5, 1, 7);
      }
    }

    // Stone hearth (its fire is animated on top)
    paintStoneCourses(TILE * 12, TILE * 0.42, TILE * 2.2, TILE * 1.58, "#7a7468");
    ctx.fillStyle = "#17110d";
    ctx.beginPath();
    ctx.moveTo(TILE * 12.35, TILE * 2);
    ctx.lineTo(TILE * 12.35, TILE * 1.3);
    ctx.quadraticCurveTo(TILE * 13.1, TILE * 0.72, TILE * 13.85, TILE * 1.3);
    ctx.lineTo(TILE * 13.85, TILE * 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#3f3127";
    ctx.fillRect(TILE * 11.9, TILE * 0.36, TILE * 2.4, 6);

    // Banners and a window on the back wall
    for (const bx of [TILE * 2.2, TILE * 3.9]) {
      ctx.fillStyle = bx < TILE * 3 ? "#7a2f2a" : "#2f5a6a";
      ctx.fillRect(bx, TILE * 0.92, 20, 34);
      fillPolygon(bx < TILE * 3 ? "#7a2f2a" : "#2f5a6a", bx, TILE * 0.92 + 34, bx + 20, TILE * 0.92 + 34, bx + 10, TILE * 0.92 + 42);
      fillCircle(bx + 10, TILE * 0.92 + 14, 4.5, "#e0b457");
    }

    // Side and front walls
    paintStoneCourses(0, 0, TILE * 0.62, H, "#5d5244");
    paintStoneCourses(W - TILE * 0.62, 0, TILE * 0.62, H, "#5d5244");
    paintStoneCourses(0, H - TILE * 0.72, TILE * 7, TILE * 0.72, "#5d5244");
    paintStoneCourses(TILE * 9, H - TILE * 0.72, TILE * 7, TILE * 0.72, "#5d5244");
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.fillRect(TILE * 0.62, 0, 7, H);
    ctx.fillRect(W - TILE * 0.62 - 7, 0, 7, H);

    // Woven rugs
    const rug = (x, y, w, h, base, band) => {
      ctx.fillStyle = "rgba(20,12,6,0.34)";
      ctx.fillRect(x + 2, y + 3, w, h);
      ctx.fillStyle = base;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = band;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 11, y + 11, w - 22, h - 22);
    };
    rug(TILE * 6.1, TILE * 8.1, TILE * 4.8, TILE * 2.5, "#6e2f28", "#e0b457");
    rug(TILE * 11.6, TILE * 2.4, TILE * 3, TILE * 1.5, "#34576a", "#cdbf96");

    // The doorway
    ctx.fillStyle = "#c7a675";
    ctx.fillRect(TILE * 7, H - TILE * 0.72, TILE * 2, TILE * 0.72);
    const door = ctx.createLinearGradient(0, H - TILE * 0.72, 0, H);
    door.addColorStop(0, "rgba(255,232,176,0.15)");
    door.addColorStop(1, "rgba(255,238,190,0.9)");
    ctx.fillStyle = door;
    ctx.fillRect(TILE * 7, H - TILE * 0.72, TILE * 2, TILE * 0.72);
  });
  return interiorBake.tavern;
}

// Bar and tables overlap the people in the room, so they are y-sorted sprites.
const tavernFurniture = { items: null };

function tavernFurnitureSprites() {
  if (tavernFurniture.items) return tavernFurniture.items;
  const items = [];
  const bar = makeCanvas(TILE * 5.4 * 2, TILE * 1.2 * 2);
  withContext(bar.getContext("2d"), () => {
    ctx.scale(2, 2);
    const w = TILE * 5.4;
    ctx.fillStyle = "rgba(10,6,4,0.34)";
    ctx.fillRect(2, 40, w - 4, 6);
    ctx.fillStyle = "#5b3b22";
    ctx.fillRect(0, 16, w, 26);
    for (let x = 0; x < w; x += 12) {
      ctx.fillStyle = shade("#5b3b22", ((x * 13) % 7) / 60 - 0.05);
      ctx.fillRect(x, 16, 11.2, 26);
    }
    ctx.fillStyle = "#3d2715";
    ctx.fillRect(0, 36, w, 6);
    ctx.fillStyle = "#a97a48";
    ctx.fillRect(-1, 7, w + 2, 11);
    ctx.fillStyle = "#c79a62";
    ctx.fillRect(-1, 7, w + 2, 3);
    for (const [mx, color] of [[30, "#d9c083"], [90, "#c9c9c9"], [150, "#d9c083"]]) {
      ctx.fillStyle = color;
      ctx.fillRect(mx, 2, 7, 8);
      ctx.fillStyle = "#fff8e2";
      ctx.fillRect(mx - 0.5, 1, 8, 2.4);
    }
  });
  items.push({ canvas: bar, x: TILE * 5.8, y: TILE * 3.28, w: TILE * 5.4, h: TILE * 1.2, sortY: TILE * 4 });

  const makeTable = () => {
    const element = makeCanvas(TILE * 2.2 * 2, TILE * 2.2 * 2);
    withContext(element.getContext("2d"), () => {
      ctx.scale(2, 2);
      fillEllipse(44, 74, 34, 10, "rgba(10,6,4,0.34)");
      for (const [sx, sy] of [[9, 52], [70, 52], [39, 16]]) {
        fillEllipse(sx + 5, sy + 8, 8, 6, "#4b301c");
        fillEllipse(sx + 5, sy + 5, 8, 6, "#7b5532");
      }
      fillEllipse(44, 49, 33, 19, "#4f331d");
      fillEllipse(44, 44, 33, 20, "#94673b");
      fillEllipse(44, 44, 26, 15, "#a57643");
      ctx.strokeStyle = "rgba(60,36,16,0.5)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(44, 44, 16, 9, 0, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = "#d9c083";
      ctx.fillRect(33, 35, 7, 9);
      ctx.fillStyle = "#fff8e2";
      ctx.fillRect(32.5, 34, 8, 2.4);
      fillEllipse(53, 47, 7, 3, "#d9d1b8");
      fillEllipse(53, 46, 4.5, 2, "#b56f3c");
    });
    return element;
  };
  for (const table of [{ x: 3, y: 5 }, { x: 8, y: 6 }, { x: 12, y: 5 }]) {
    items.push({
      canvas: makeTable(),
      x: table.x * TILE - TILE * 0.1,
      y: table.y * TILE - TILE * 0.1,
      w: TILE * 2.2,
      h: TILE * 2.2,
      sortY: (table.y + 1.7) * TILE,
    });
  }
  tavernFurniture.items = items;
  return items;
}

function dungeonInterior() {
  if (interiorBake.dungeonFor === dungeonState && interiorBake.dungeon) return interiorBake.dungeon;
  interiorBake.dungeonFor = dungeonState;
  interiorBake.dungeon = bakeInterior(dungeonState.size.w, dungeonState.size.h, () => {
    const { w, h } = dungeonState.size;
    const tiles = dungeonState.tiles;
    const isWall = (tx, ty) => (tiles[ty]?.[tx] ?? "wall") === "wall";
    ctx.fillStyle = "#0d0b0a";
    ctx.fillRect(0, 0, w * TILE, h * TILE);
    for (let ty = 0; ty < h; ty += 1) {
      for (let tx = 0; tx < w; tx += 1) {
        const sx = tx * TILE;
        const sy = ty * TILE;
        const random = grainRandom(hashString(`dungeon:${tx}:${ty}`));
        if (isWall(tx, ty)) {
          if (!isWall(tx, ty + 1)) {
            // Wall face visible above floor
            paintStoneCourses(sx, sy + 10, TILE, TILE - 10, "#5a5249");
            const fade = ctx.createLinearGradient(0, sy + 10, 0, sy + TILE);
            fade.addColorStop(0, "rgba(255,240,210,0.08)");
            fade.addColorStop(1, "rgba(0,0,0,0.42)");
            ctx.fillStyle = fade;
            ctx.fillRect(sx, sy + 10, TILE, TILE - 10);
            ctx.fillStyle = "#2a2522";
            ctx.fillRect(sx, sy, TILE, 10);
            ctx.fillStyle = "#3b342f";
            ctx.fillRect(sx, sy + 8, TILE, 2.4);
          } else {
            ctx.fillStyle = "#1a1715";
            ctx.fillRect(sx, sy, TILE, TILE);
            if (!isWall(tx - 1, ty) || !isWall(tx + 1, ty) || !isWall(tx, ty - 1)) {
              ctx.fillStyle = "#2a2522";
              ctx.fillRect(sx, sy, TILE, TILE);
            }
          }
          continue;
        }
        // Flagstone floor
        ctx.fillStyle = "#2c2825";
        ctx.fillRect(sx, sy, TILE, TILE);
        const tone = random();
        const stone = tone > 0.66 ? "#4f4943" : tone > 0.33 ? "#48423c" : "#423c37";
        const half = random() > 0.5;
        ctx.fillStyle = stone;
        if (half) {
          ctx.fillRect(sx + 1, sy + 1, TILE - 2, TILE / 2 - 2);
          ctx.fillStyle = shade(stone, random() * 0.1 - 0.05);
          ctx.fillRect(sx + 1, sy + TILE / 2, TILE / 2 - 2, TILE / 2 - 1);
          ctx.fillStyle = shade(stone, random() * 0.1 - 0.05);
          ctx.fillRect(sx + TILE / 2, sy + TILE / 2, TILE / 2 - 1, TILE / 2 - 1);
        } else {
          ctx.fillRect(sx + 1, sy + 1, TILE - 2, TILE - 2);
        }
        ctx.fillStyle = "rgba(255,240,210,0.04)";
        ctx.fillRect(sx + 1, sy + 1, TILE - 2, 2);
        if (random() > 0.6) {
          strokeLine(sx + 6 + random() * 10, sy + 8 + random() * 14, sx + 22 + random() * 12, sy + 14 + random() * 18, "rgba(10,8,6,0.5)", 0.9);
        }
        if (random() > 0.72) fillCircle(sx + random() * TILE, sy + random() * TILE, 3 + random() * 4, "rgba(70,96,58,0.3)");
        if (isWall(tx, ty - 1)) {
          const cast = ctx.createLinearGradient(0, sy, 0, sy + 16);
          cast.addColorStop(0, "rgba(0,0,0,0.55)");
          cast.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = cast;
          ctx.fillRect(sx, sy, TILE, 16);
        }
        if (isWall(tx - 1, ty)) {
          ctx.fillStyle = "rgba(0,0,0,0.3)";
          ctx.fillRect(sx, sy, 7, TILE);
        }
        if (isWall(tx + 1, ty)) {
          ctx.fillStyle = "rgba(0,0,0,0.3)";
          ctx.fillRect(sx + TILE - 7, sy, 7, TILE);
        }
        if (tiles[ty][tx] === "rubble") {
          for (let i = 0; i < 6; i += 1) {
            const px = sx + 5 + random() * 30;
            const py = sy + 6 + random() * 28;
            const size = 2.4 + random() * 4;
            fillEllipse(px + 1, py + size * 0.6, size, size * 0.55, "rgba(0,0,0,0.4)");
            fillPolygon(random() > 0.5 ? "#7b7268" : "#655d54", px - size, py + size * 0.4, px - size * 0.3, py - size * 0.8, px + size * 0.8, py - size * 0.4, px + size, py + size * 0.5);
          }
        }
      }
    }
    // Stairs up, where the party came in
    const { entrance } = dungeonState;
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = shade("#6f6a60", 0.08 * i);
      ctx.fillRect(entrance.x - 18 + i * 2, entrance.y + 14 - i * 7, 36 - i * 4, 7);
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(entrance.x - 18 + i * 2, entrance.y + 19 - i * 7, 36 - i * 4, 2);
    }
  });
  return interiorBake.dungeon;
}

function resetRenderCaches() {
  for (const chunk of [...bakeState.canvases]) releaseBake(chunk);
  bakeState.bytes = 0;
  interiorBake.dungeon = null;
  interiorBake.dungeonFor = null;
  renderState.particles.length = 0;
}

// ---------------------------------------------------------------------------
// Actors
// ---------------------------------------------------------------------------

function groundShadow(x, y, rx, ry = rx * 0.36) {
  fillEllipse(x + 1, y, rx, ry, "rgba(12,16,12,0.3)");
}

// How far through its stride an actor is: -1..1, and 0 when standing still.
function actorStride(actor) {
  return actor.moving ? Math.sin((actor.moveProgress || 0) * TAU) : 0;
}

function actorSide(actor) {
  if (actor.facing === "left") actor.lastSide = -1;
  else if (actor.facing === "right") actor.lastSide = 1;
  return actor.lastSide || 1;
}


function drawNpcProp(prop, x, y, color) {
  if (!prop) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  if (prop === "hammer") {
    strokeLine(x + 8, y - 6, x + 14, y + 6, "#5b3f28", 2);
    ctx.fillStyle = "#6d7278";
    ctx.fillRect(x + 8, y - 11, 9, 5);
  } else if (prop === "mug") {
    ctx.fillStyle = "#b28a4e";
    ctx.fillRect(x + 7, y - 7, 8, 9);
    ctx.strokeStyle = "#b28a4e";
    ctx.strokeRect(x + 14.5, y - 5, 3.5, 5);
    ctx.fillStyle = "#fff6d6";
    ctx.fillRect(x + 6.5, y - 8.5, 9, 2.6);
  } else if (prop === "basket" || prop === "satchel" || prop === "ledger") {
    ctx.fillStyle = prop === "ledger" ? "#7a3d33" : "#9c7a48";
    ctx.fillRect(x + 7, y - 6, 10, 8);
    ctx.fillStyle = prop === "ledger" ? "#eadfc0" : "#7a5c33";
    ctx.fillRect(x + 8.5, y - 4.6, 7, prop === "ledger" ? 1.6 : 1.2);
    if (prop !== "ledger") {
      ctx.strokeStyle = "#7a5c33";
      ctx.beginPath();
      ctx.arc(x + 12, y - 6, 4, Math.PI, TAU);
      ctx.stroke();
    }
  } else if (prop === "spear" || prop === "crook" || prop === "rope") {
    strokeLine(x + 12, y - 22, x + 12, y + 12, "#6d4e30", 2);
    if (prop === "spear") fillPolygon("#c7ccd2", x + 9.4, y - 21, x + 12, y - 30, x + 14.6, y - 21);
    if (prop === "crook") {
      ctx.strokeStyle = "#6d4e30";
      ctx.beginPath();
      ctx.arc(x + 9, y - 22, 3.4, 0, Math.PI, true);
      ctx.stroke();
    }
  } else if (prop === "bow") {
    ctx.strokeStyle = "#7a5a33";
    ctx.beginPath();
    ctx.arc(x + 8, y - 2, 11, -1, 1);
    ctx.stroke();
    strokeLine(x + 13.9, y - 11.2, x + 13.9, y + 7.2, "#e8e0c8", 0.8);
  } else if (prop === "lantern") {
    strokeLine(x + 12, y - 8, x + 12, y - 4, "#3a3128", 1.4);
    ctx.fillStyle = "#3a3128";
    ctx.fillRect(x + 8.5, y - 4, 7, 9);
    ctx.fillStyle = "#ffd77a";
    ctx.fillRect(x + 9.8, y - 2.6, 4.4, 6.2);
    renderState.frameLights.push({ x: x + 12, y, r: 90, color: "#ffc877", a: 0.75 });
  } else if (prop === "sword") {
    strokeLine(x + 12, y - 4, x + 12, y + 10, "#5b3f28", 2);
    strokeLine(x + 8, y - 4, x + 16, y - 4, "#8b7040", 2);
    strokeLine(x + 12, y - 5, x + 12, y - 24, "#c7ccd2", 2.4);
  } else if (prop === "staff") {
    strokeLine(x + 12, y - 26, x + 12, y + 12, "#6d4e30", 2.2);
    fillCircle(x + 12, y - 27, 3, "#8fd0e8");
  } else if (prop === "lute") {
    fillEllipse(x + 12, y + 2, 6, 7, "#a0703c");
    fillCircle(x + 12, y + 2, 1.6, "#3a2414");
    strokeLine(x + 12, y - 4, x + 14, y - 16, "#6d4e30", 2);
  } else if (prop === "axe") {
    strokeLine(x + 12, y - 16, x + 12, y + 10, "#6d4e30", 2);
    fillPolygon("#8b9096", x + 12, y - 17, x + 19, y - 14, x + 19, y - 8, x + 12, y - 10);
  } else if (prop === "sack") {
    fillEllipse(x + 12, y, 6, 8, "#b49a6a");
    ctx.strokeStyle = "#7c6a44";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 9, y - 6.4);
    ctx.lineTo(x + 15, y - 6.4);
    ctx.stroke();
  }
  ctx.restore();
}

// A little coin purse on a brass disc: this person will trade with you.
function drawShopMarker(x, y, now) {
  const bob = prefersReducedMotion ? 0 : Math.sin(now / 520 + x * 0.05) * 1.5;
  const cy = y + bob - 6;
  fillCircle(x, cy + 1, 9.5, "rgba(30,20,6,0.55)");
  fillCircle(x, cy, 9, "#f4d78a");
  fillCircle(x, cy, 7.4, "#3a2a12");
  fillPolygon("#f1c75a", x - 2, cy - 5, x + 2, cy - 5, x + 1.4, cy - 2.6, x - 1.4, cy - 2.6);
  fillEllipse(x, cy + 1.4, 4.6, 4.4, "#f1c75a");
  fillCircle(x, cy + 1.4, 1.5, "#3a2a12");
}

function drawInteractMarker(x, y, now) {
  const bob = prefersReducedMotion ? 0 : Math.abs(Math.sin(now / 280)) * -4;
  const top = y + bob;
  fillPolygon("rgba(30,20,6,0.5)", x - 6, top - 6, x + 6, top - 6, x, top + 2);
  fillPolygon("#f1d47a", x - 5, top - 8, x + 5, top - 8, x, top);
}

// Shared four-legged body for livestock, wildlife and beasts.
// `pose` (optional): graze 0..1 lowers the head to the grass, lie 0..1 folds the legs,
// tail -1..1 swishes the tail, chew bobs the muzzle, sleep closes the eyes, gait is the
// walk phase for bent knees, ear flicks an ear.
function drawQuadruped(x, y, side, scale, spec, stride, detail, pose = null) {
  const length = spec.long || 1;
  const bodyRx = 13 * scale * length;
  const bodyRy = (spec.bodyHeight || 8) * scale;
  const legTop = y + bodyRy * 0.55;
  const lie = pose?.lie || 0;
  const legLength = (spec.legs || 10) * scale * (1 - lie * 0.82);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side, 1);
  ctx.translate(-x, -y);

  const leg = (offset, swing, far, phase) => {
    ctx.strokeStyle = far ? shade(spec.legColor || spec.body, -0.3) : (spec.legColor || spec.body);
    ctx.lineWidth = Math.max(1.8, 3.4 * scale);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + offset, legTop);
    if (pose && stride !== 0 && lie < 0.2) {
      // A walking leg bends at the knee and lifts its foot as it comes forward.
      const lift = Math.max(0, Math.sin(phase)) * legLength * 0.22;
      const kneeX = x + offset + swing * 0.35 + legLength * 0.08;
      const kneeY = legTop + legLength * 0.5 - lift * 0.5;
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(x + offset + swing, legTop + legLength - lift);
    } else if (lie > 0.2) {
      ctx.lineTo(x + offset + legLength * 0.9, legTop + legLength * 0.6);
    } else {
      ctx.lineTo(x + offset + swing, legTop + legLength);
    }
    ctx.stroke();
    ctx.lineCap = "butt";
  };
  const swing = stride * 3.4 * scale;
  const gait = pose?.gait || 0;
  leg(-bodyRx * 0.55, -swing, true, gait + Math.PI);
  leg(bodyRx * 0.62, swing, true, gait);
  leg(-bodyRx * 0.72, swing, false, gait);
  leg(bodyRx * 0.46, -swing, false, gait + Math.PI);

  // Tail
  if (spec.tail) {
    const swish = (pose?.tail || 0) * bodyRy * 0.9;
    ctx.strokeStyle = spec.tailColor || spec.accent;
    ctx.lineWidth = Math.max(1.6, 2.6 * scale * (spec.tailWidth || 1));
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - bodyRx * 0.92, y - bodyRy * 0.3);
    if (spec.hang) {
      // A long tail hangs down behind the hocks; a flick swings its end out.
      const drop = Math.max(bodyRy * 1.2, legLength * 0.75);
      ctx.quadraticCurveTo(x - bodyRx * 1.1 - swish * 0.4, y + bodyRy * 0.2, x - bodyRx * 1.04 - swish * 1.1, y + drop - Math.abs(swish) * 0.35);
    } else {
      ctx.quadraticCurveTo(
        x - bodyRx * 1.35 - swish * 0.3,
        y - bodyRy * spec.tail + swish * 0.4,
        x - bodyRx * 1.5 - swish * 0.2,
        y + bodyRy * (spec.tail > 0 ? -spec.tail * 0.9 : 0.8) + swish,
      );
    }
    ctx.stroke();
    if (spec.hang && spec.tuft) {
      const drop = Math.max(bodyRy * 1.2, legLength * 0.75);
      fillEllipse(x - bodyRx * 1.04 - swish * 1.1, y + drop - Math.abs(swish) * 0.35, 1.6 * scale, 2.6 * scale, spec.tailColor || spec.accent);
    }
    ctx.lineCap = "butt";
  }

  fillEllipse(x, y, bodyRx, bodyRy, spec.body);
  fillEllipse(x + bodyRx * 0.1, y + bodyRy * 0.42, bodyRx * 0.8, bodyRy * 0.5, "rgba(16,10,10,0.14)");
  if (spec.woolly) {
    ctx.fillStyle = spec.body;
    for (const [ox, oy] of [[-0.74, -0.2], [-0.35, -0.72], [0.2, -0.8], [0.68, -0.34], [0.62, 0.34], [-0.62, 0.42], [0, 0.6]]) {
      fillCircle(x + bodyRx * ox, y + bodyRy * oy, bodyRy * 0.55, spec.body);
    }
    fillCircle(x - bodyRx * 0.3, y - bodyRy * 0.5, bodyRy * 0.32, "rgba(255,255,255,0.6)");
  }
  if (spec.patches) {
    ctx.fillStyle = spec.accent;
    fillEllipse(x - bodyRx * 0.36, y - bodyRy * 0.26, bodyRx * 0.26, bodyRy * 0.5, spec.accent, 0.3);
    fillEllipse(x + bodyRx * 0.32, y + bodyRy * 0.1, bodyRx * 0.2, bodyRy * 0.42, spec.accent, -0.2);
  }
  if (spec.bristle) {
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = -0.7; i < 0.8; i += 0.24) {
      const bx = x + bodyRx * i;
      const by = y - bodyRy * Math.sqrt(Math.max(0, 1 - i * i));
      ctx.moveTo(bx, by + 1);
      ctx.lineTo(bx - 1.4, by - 3.4 * scale);
    }
    ctx.stroke();
  }

  // Neck and head; grazing brings the head down to the grass.
  // Grazing tips the muzzle down to the grass ahead of the forelegs, on a neck that
  // curves down from the shoulder; a nibble is a small tug back up at a mouthful.
  const graze = pose?.graze || 0;
  const nibble = pose?.nibble || 0;
  const headR = (spec.head || 5.6) * scale;
  const jaw = pose?.chew ? Math.max(0, Math.sin(pose.chew)) * headR * 0.1 : 0;
  const upX = x + bodyRx * 0.98;
  const upY = y - bodyRy * (spec.neck || 0.72) + (pose?.perk || 0) * -headR * 0.4;
  const downX = x + bodyRx * 1.08 + headR * 0.35;
  const downY = legTop + legLength - headR * 0.8 - nibble * headR * 0.45;
  const headX = upX + (downX - upX) * graze;
  const headY = upY + (downY - upY) * graze;
  const tilt = graze * (0.95 - nibble * 0.2);
  const shoulderX = x + bodyRx * 0.62;
  const shoulderY = y - bodyRy * 0.25;
  ctx.strokeStyle = spec.body;
  ctx.lineWidth = headR * 1.25;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.quadraticCurveTo(x + bodyRx * (0.9 + graze * 0.12), y - bodyRy * (0.45 - graze * 0.25), headX - headR * 0.2 * graze, headY - headR * 0.25 * graze);
  ctx.stroke();
  ctx.lineCap = "butt";
  if (spec.mane) {
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 2.6 * scale;
    ctx.beginPath();
    ctx.moveTo(x + bodyRx * 0.5, y - bodyRy * 0.75);
    ctx.quadraticCurveTo(x + bodyRx * (0.85 + graze * 0.1), y - bodyRy * (1 - graze * 0.5), headX - headR * (0.5 + graze * 0.2), headY - headR * (0.9 - graze * 0.4));
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(tilt);
  fillCircle(0, 0, headR, spec.headColor || spec.body);
  fillEllipse(headR * 0.9, headR * 0.3, headR * (spec.snout || 0.7), headR * 0.54, spec.snoutColor || spec.headColor || spec.body);
  if (jaw) fillEllipse(headR * 0.8, headR * 0.62 + jaw, headR * (spec.snout || 0.7) * 0.75, headR * 0.26, shade(spec.snoutColor || spec.headColor || spec.body, -0.08));

  const flick = (pose?.ear || 0) * headR * 0.35;
  if (spec.ears === "point") {
    fillPolygon(spec.earColor || spec.accent, -headR * 0.75, -headR * 0.6, -headR * 0.3 - flick, -headR * 1.75 + Math.abs(flick) * 0.5, headR * 0.25, -headR * 0.8);
  } else if (spec.ears === "floppy") {
    fillEllipse(-headR * 0.55, -headR * 0.3, headR * 0.34, headR * 0.72, spec.earColor || spec.accent, 0.3 + flick * 0.05);
  }
  if (spec.horns) {
    ctx.strokeStyle = spec.hornColor || spec.accent;
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-headR * 0.2, -headR * 0.8);
    ctx.quadraticCurveTo(-headR * 1.2, -headR * 2, -headR * 1.5, -headR * 1.1);
    if (spec.horns === "antler") {
      ctx.moveTo(-headR * 0.5, -headR * 1.4);
      ctx.lineTo(-headR * 0.1, -headR * 2.2);
      ctx.moveTo(headR * 0.3, -headR * 0.8);
      ctx.quadraticCurveTo(headR * 1.2, -headR * 1.8, headR * 0.6, -headR * 2.5);
    }
    ctx.stroke();
    ctx.lineCap = "butt";
  }
  if (spec.tusks) {
    fillPolygon("#f0e6cc", headR * 1.1, headR * 0.55, headR * 1.6, -headR * 0.2, headR * 1.35, headR * 0.7);
  }
  if (detail > 1) {
    if (pose?.sleep) {
      strokeLine(headR * 0.1, -headR * 0.2, headR * 0.58, -headR * 0.18, "#15110d", 0.9);
    } else {
      ctx.fillStyle = spec.eye || "#15110d";
      ctx.beginPath();
      ctx.arc(headR * 0.34, -headR * 0.22, Math.max(1, 1.3 * scale), 0, TAU);
      ctx.fill();
    }
    fillCircle(headR * 1.45, headR * 0.2, Math.max(0.7, 1 * scale), spec.nose || "#1a1311");
  }
  ctx.restore();
  ctx.restore();
}

const ANIMAL_SPECS = {
  cat: { body: "#55524d", accent: "#55524d", headColor: "#55524d", ears: "point", earColor: "#3c3a36", tail: 1.8, tailColor: "#55524d", legs: 9, bodyHeight: 6.5, head: 6.4, snout: 0.4, eye: "#d3c04f", legColor: "#47443f" },
  dog: { body: "#96704a", accent: "#5b3f28", ears: "floppy", tail: 1.4, tailColor: "#96704a", legs: 10, bodyHeight: 7.5, head: 6, legColor: "#7e5c3b" },
  sheep: { body: "#efe7d4", accent: "#3f342c", headColor: "#3f342c", ears: "floppy", earColor: "#3f342c", legColor: "#3f342c", woolly: true, legs: 9, bodyHeight: 9, head: 5, eye: "#f0e8d0", snout: 0.5 },
  goat: { body: "#bcae90", accent: "#4a4137", horns: "curve", ears: "floppy", tail: 1, legs: 11, bodyHeight: 7.4, head: 5.4, legColor: "#8e8268" },
  cow: { body: "#e8e1d1", accent: "#3b2b23", horns: "curve", hornColor: "#d9cfb2", patches: true, ears: "floppy", tail: 0.4, hang: true, tuft: true, tailColor: "#3b2b23", legs: 11, bodyHeight: 7.4, head: 6, snoutColor: "#d7a699", legColor: "#cfc8b6" },
  horse: { body: "#8a5d3d", accent: "#2d211b", mane: true, ears: "point", tail: 0.2, hang: true, tailColor: "#2d211b", tailWidth: 1.8, legs: 15, bodyHeight: 6.6, head: 5.4, neck: 1.25, snout: 0.9, legColor: "#6f4a30" },
  pig: { body: "#dda096", accent: "#a96570", ears: "point", tail: 1.2, tailColor: "#c78379", legs: 6, bodyHeight: 8.4, head: 6.2, neck: 0.3, snoutColor: "#c78379", legColor: "#c78379" },
  deer: { body: "#a0704a", accent: "#f0dfb9", horns: "antler", hornColor: "#d2bd93", ears: "point", earColor: "#8a5d3d", tail: 1, tailColor: "#f0dfb9", legs: 15, bodyHeight: 6.4, head: 4.8, neck: 1.2, legColor: "#8a5d3d" },
};

// `pose` (optional): peck 0..1 dips the head, flap 0..1 spreads the wings, step is the
// walk phase, roost settles the bird down with its legs tucked.
function drawBird(x, y, side, scale, type, moving, phase, detail, pose = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side, 1);
  const body = type === "chicken" ? "#e4d7ae" : "#23262e";
  const wing = type === "chicken" ? "#c9b98c" : "#3a3f4b";
  const peck = pose ? pose.peck * 7 : !moving && Math.sin(phase * 0.5) > 0.82 ? 3.5 : 0;
  const roost = pose?.roost || 0;
  if (roost < 0.5) {
    const step = pose && moving ? Math.sin(pose.step || 0) * 3 * scale : 0;
    strokeLine(-2 * scale, 7 * scale, -2 * scale + step, 15 * scale - Math.max(0, step) * 0.5, "#c78f3a", 1.5);
    strokeLine(3 * scale, 7 * scale, 3 * scale - step, 15 * scale - Math.max(0, -step) * 0.5, "#c78f3a", 1.5);
  }
  if (roost) ctx.translate(0, roost * 6 * scale);
  const flap = pose?.flap || 0;
  if (flap > 0) {
    const beat = Math.sin(phase * 3) * 0.5 + 0.5;
    fillPolygon(wing, -6 * scale, -3 * scale, -14 * scale, (-14 - beat * 8) * scale, 2 * scale, -6 * scale);
  }
  fillPolygon(wing, -9 * scale, -1 * scale, -20 * scale, -9 * scale, -8 * scale, 4 * scale);
  fillEllipse(0, 0, 12 * scale, 9.6 * scale, body);
  fillEllipse(-2 * scale, 1 * scale, 7 * scale, 5 * scale, wing, 0.2);
  const hx = 9 * scale + peck * 0.6 * scale;
  const hy = -9 * scale + peck * 2;
  fillCircle(hx, hy, 5.6 * scale, body);
  fillPolygon(type === "chicken" ? "#e0a23c" : "#50545f", hx + 4.5 * scale, hy - 1.5 * scale, hx + 11 * scale, hy + 0.6 * scale, hx + 4.5 * scale, hy + 2.5 * scale);
  if (type === "chicken") {
    fillCircle(hx - 1 * scale, hy - 6 * scale, 2.4 * scale, "#c8483a");
    fillCircle(hx + 2 * scale, hy - 6 * scale, 2.1 * scale, "#c8483a");
    fillCircle(hx + 4.6 * scale, hy + 4.2 * scale, 1.6 * scale, "#c8483a");
  }
  if (detail > 1) fillCircle(hx + 1.6 * scale, hy - 1.2 * scale, 1.1, type === "chicken" ? "#15110d" : "#d7d7da");
  ctx.restore();
}

function drawAnimal(animal, cam, detail = actorDetailLevel()) {
  const visual = animalTypes[animal.type] || animalTypes.dog;
  const x = atX(animal, cam);
  const stride = actorStride(animal);
  const hop = animal.moving ? Math.abs(stride) * 2 : Math.sin(animal.bob * 0.35) * 0.4;
  const scale = visual.size;
  const side = actorSide(animal);
  const spec = ANIMAL_SPECS[animal.type];
  const legs = spec ? (spec.legs || 10) * scale : 8 * scale;
  const y = atY(animal, cam) + 12 - legs - (spec?.bodyHeight || 6) * scale * 0.55 - hop;
  groundShadow(x, atY(animal, cam) + 13, 15 * scale * (visual.long || 1));
  if (animal.type === "chicken" || animal.type === "raven") {
    drawBird(x, atY(animal, cam) + 5 - hop * 2, side, scale * 1.15, animal.type, animal.moving, animal.bob, detail);
    return;
  }
  drawQuadruped(x, y, side, scale, { ...spec, long: visual.long }, stride, detail);
}

const FOE_LOOKS = {
  Wolf: { kind: "beast", spec: { body: "#6f6c68", accent: "#47443f", headColor: "#7d7a74", ears: "point", earColor: "#47443f", tail: 0.2, tailColor: "#5a5752", tailWidth: 1.4, legs: 11, bodyHeight: 7.4, head: 6, snout: 0.95, snoutColor: "#8f8b84", legColor: "#5c5955", eye: "#d7b53c" }, scale: 1 },
  "Marsh Hound": { kind: "beast", spec: { body: "#4f5a45", accent: "#333a2c", headColor: "#5a664e", ears: "floppy", earColor: "#333a2c", tail: 0.7, tailColor: "#4f5a45", legs: 11, bodyHeight: 7, head: 6, snout: 0.9, legColor: "#3f4838", eye: "#d6c24a" }, scale: 0.98 },
  "Wild Dog": { kind: "beast", spec: { body: "#8f6f48", accent: "#54402a", ears: "point", earColor: "#54402a", tail: 0.8, tailColor: "#6f5636", legs: 10, bodyHeight: 6.8, head: 5.6, snout: 0.9, legColor: "#6f5636", eye: "#d7b53c" }, scale: 0.92 },
  "Stoneback Boar": { kind: "beast", spec: { body: "#5e4a3e", accent: "#2f2620", headColor: "#6a5446", ears: "point", earColor: "#2f2620", bristle: true, tusks: true, tail: 0.5, tailColor: "#2f2620", legs: 7, bodyHeight: 10, head: 7, neck: 0.2, snout: 0.8, snoutColor: "#826856", legColor: "#3f322a", eye: "#d4552f" }, scale: 1.08, long: 1.18 },
  Bandit: { skin: "#c99a70", cloth: "#6b4238", hood: "#3a2a26", weapon: "sword" },
  "Bandit Scout": { skin: "#c99a70", cloth: "#4e5a3c", hood: "#2f3a26", weapon: "bow" },
  "Barrow Bandit": { skin: "#ab8f78", cloth: "#4a4152", hood: "#2a2530", weapon: "sword" },
  Cutpurse: { skin: "#d2a57e", cloth: "#3e3a4e", hood: "#24222f", weapon: "dagger" },
  Raider: { skin: "#b98660", cloth: "#6d4a2a", hood: null, helm: "#6e7278", weapon: "axe" },
  "River Knife": { skin: "#c49b76", cloth: "#31545c", hood: "#1f3a40", weapon: "dagger" },
  Poacher: { skin: "#c99a70", cloth: "#55603a", hood: "#3c452a", weapon: "bow" },
  "Goblin Delver": { skin: "#7f9c4c", cloth: "#5a4630", hood: null, weapon: "dagger", goblin: true },
  "Skeleton Sentry": { skeleton: true, weapon: "sword" },
};

Object.assign(FOE_LOOKS, {
  "Barrow Wight": { skin: "#8c9a94", cloth: "#3a4440", hood: "#252c2a", weapon: "sword" },
  "Crypt Ghoul": { skin: "#8a9a6f", cloth: "#3a3a30", hood: null, weapon: "dagger" },
  "Bog Corpse": { skin: "#6f7a58", cloth: "#2f3a2c", hood: null, weapon: "dagger" },
  "Kobold Sapper": { skin: "#a0603c", cloth: "#4a3a28", hood: null, weapon: "dagger" },
  "Bandit Captain": FOE_LOOKS.Raider,
  "Marsh Lurker": FOE_LOOKS["Marsh Hound"],
  "Dire Wolf": { ...FOE_LOOKS.Wolf, scale: FOE_LOOKS.Wolf.scale * 1.25 },
  "Cave Bear": { ...FOE_LOOKS["Stoneback Boar"], scale: FOE_LOOKS["Stoneback Boar"].scale * 1.3, spec: { ...FOE_LOOKS["Stoneback Boar"].spec, body: "#4a3a2c", accent: "#2a2018" } },
});

// Draws a foe with feet on (x, y). `side` is 1 when facing right.
function drawFoe(kind, x, y, side, stride, detail, now = performance.now()) {
  if (kind === "Training Dummy" && typeof drawTrainingDummy === "function") {
    drawTrainingDummy(x, y, side, now);
    return;
  }
  const look = FOE_LOOKS[String(kind || "").replace(/^(Hardened|Dread) /, "")] || FOE_LOOKS.Bandit;
  if (look.kind === "beast") {
    const scale = look.scale;
    const legs = (look.spec.legs || 10) * scale;
    drawQuadruped(x, y - legs - (look.spec.bodyHeight || 7) * scale * 0.55, side, scale, { ...look.spec, long: look.long }, stride, detail);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side, 1);
  const breathe = Math.sin(now / 340) * 0.6;
  const swing = stride * 3.4;
  const legColor = look.skeleton ? "#d9d3bf" : "#2b2420";
  const lw = look.skeleton ? 2.6 : 4.6;
  strokeLine(-3.5, -14, -3.5 + swing, -1, legColor, lw);
  strokeLine(3.5, -14, 3.5 - swing, -1, legColor, lw);
  if (!look.skeleton) {
    ctx.fillStyle = "#17120f";
    ctx.fillRect(-6.4 + swing, -3, 7, 3);
    ctx.fillRect(0.6 - swing, -3, 7, 3);
  }
  const top = -33 + breathe;
  if (look.skeleton) {
    strokeLine(0, top, 0, -14, "#d9d3bf", 3);
    for (let i = 0; i < 3; i += 1) strokeLine(-6 + i * 0.6, top + 4 + i * 4.4, 6 - i * 0.6, top + 4 + i * 4.4, "#cfc9b4", 1.8);
    strokeLine(-5, -14, 5, -14, "#cfc9b4", 2.6);
    strokeLine(-6, top + 3, -10, top + 15, "#d9d3bf", 2.4);
    strokeLine(6, top + 3, 11, top + 12, "#d9d3bf", 2.4);
    fillCircle(0, top - 7, 7.4, "#e6e0cc");
    ctx.fillStyle = "#e6e0cc";
    ctx.fillRect(-4, top - 2, 8, 3.6);
    fillCircle(0.4, top - 8, 2, "#17130f");
    fillCircle(5, top - 8, 2, "#17130f");
    fillCircle(0.4, top - 8, 0.8, "#e65a3d");
    fillCircle(5, top - 8, 0.8, "#e65a3d");
    ctx.fillStyle = "#17130f";
    for (let i = -3; i <= 3; i += 2) ctx.fillRect(i, top - 1.6, 0.8, 3);
  } else {
    // Torso
    ctx.fillStyle = look.cloth;
    ctx.beginPath();
    ctx.moveTo(-8, top + 3);
    ctx.quadraticCurveTo(0, top - 2, 8, top + 3);
    ctx.lineTo(9, -12);
    ctx.lineTo(-9, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(10,6,8,0.22)";
    ctx.fillRect(1, top + 2, 8, 19);
    ctx.fillStyle = "#332318";
    ctx.fillRect(-9, -18, 18, 3);
    strokeLine(-7, top + 5, -11, top + 16 - swing, shade(look.cloth, -0.2), 4);
    fillCircle(-11, top + 17 - swing, 2.3, look.skin);
    strokeLine(7, top + 5, 12, top + 14, shade(look.cloth, -0.2), 4);
    fillCircle(12, top + 14.4, 2.3, look.skin);
    // Head
    if (look.goblin) {
      fillPolygon(look.skin, -6, top - 8, -17, top - 13, -6, top - 3);
      fillPolygon(look.skin, 6, top - 8, 15, top - 14, 7, top - 3);
    }
    fillCircle(0, top - 6, 7.8, look.skin);
    fillCircle(4, top - 8, 1.4, look.goblin ? "#e8d24c" : "#1a1410");
    if (look.goblin) fillCircle(-1, top - 8, 1.4, "#e8d24c");
    if (look.goblin) {
      ctx.fillStyle = "#f3edd7";
      ctx.fillRect(1, top - 3, 1.6, 3);
      ctx.fillRect(4.6, top - 3, 1.6, 3);
    }
    if (look.hood) {
      ctx.fillStyle = look.hood;
      ctx.beginPath();
      ctx.arc(-1, top - 7, 9.2, Math.PI * 0.62, Math.PI * 1.82);
      ctx.quadraticCurveTo(3, top - 10, 1, top - 4);
      ctx.lineTo(-7, top + 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = shade(look.hood, -0.2);
      ctx.fillRect(-2, top - 2.4, 9.4, 4.4);
    }
    if (look.helm) {
      ctx.fillStyle = look.helm;
      ctx.beginPath();
      ctx.arc(0, top - 7, 8.6, Math.PI, TAU);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = shade(look.helm, 0.26);
      ctx.fillRect(-1.2, top - 16, 2.4, 9);
      fillPolygon("#d8cfb6", -8, top - 10, -13, top - 18, -5, top - 13);
    }
  }
  // Weapon held forward
  const hx = 12;
  const hy = top + 14;
  ctx.lineCap = "round";
  if (look.weapon === "sword") {
    strokeLine(hx, hy, hx + 8, hy - 19, "#c6ccd1", 2.6);
    strokeLine(hx - 2.6, hy - 3, hx + 3.6, hy + 0.6, "#8a6a3a", 2.2);
  } else if (look.weapon === "dagger") {
    strokeLine(hx, hy, hx + 7, hy - 9, "#d0d5da", 2.2);
    strokeLine(hx - 2, hy - 2, hx + 2, hy + 1, "#6d4e30", 2);
  } else if (look.weapon === "axe") {
    strokeLine(hx, hy + 2, hx + 4, hy - 19, "#6d4e30", 2.4);
    fillPolygon("#b6bcc2", hx + 3, hy - 21, hx + 13, hy - 24, hx + 13, hy - 12, hx + 4, hy - 15);
  } else if (look.weapon === "bow") {
    ctx.strokeStyle = "#7a5a33";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hx - 3, hy - 3, 12, -1.1, 1.1);
    ctx.stroke();
    strokeLine(hx + 2.4, hy - 13.7, hx + 2.4, hy + 7.7, "#e8e0c8", 0.8);
  }
  ctx.lineCap = "butt";
  ctx.restore();
}

function drawHostile(hostile, cam, now = performance.now(), detail = actorDetailLevel()) {
  const x = atX(hostile, cam);
  const footY = atY(hostile, cam) + 14;
  const side = actorSide(hostile);
  const stride = actorStride(hostile);
  const hop = hostile.moving ? Math.abs(stride) * 2 : 0;
  const threatened = hostile === nearbyThreat && !combatState;

  if (threatened) {
    const pulse = prefersReducedMotion ? 0.6 : 0.5 + Math.sin(now / 170) * 0.5;
    ctx.strokeStyle = colorWithAlpha("#e8604c", 0.45 + pulse * 0.45);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, footY, 21 + pulse * 3, 9 + pulse, 0, 0, TAU);
    ctx.stroke();
  }
  const fx = beginActorFx(hostile, x, footY);
  groundShadow(x, footY, 14);
  if (detail === 0) {
    fillEllipse(x, footY - 12, 10, 9, "#7a4238");
    endActorFx(fx);
    return;
  }
  drawFoe(hostile.kind, x, footY - hop, side, stride, detail, now);
  endActorFx(fx);

  if (hostile.hp < hostile.maxHp && !combatState) drawHealthPip(x, footY - 50, hostile.hp / hostile.maxHp);
  if (threatened) {
    const lift = prefersReducedMotion ? 0 : Math.abs(Math.sin(now / 240)) * 3;
    ctx.font = `700 19px ${SERIF}`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#2a0e0a";
    ctx.fillText("!", x + 1, footY - 51 - lift);
    ctx.fillStyle = "#ff8468";
    ctx.fillText("!", x, footY - 52 - lift);
  }
}

function drawHealthPip(x, y, ratio) {
  ctx.fillStyle = "rgba(10,8,6,0.7)";
  ctx.fillRect(x - 14, y, 28, 4);
  ctx.fillStyle = ratio > 0.4 ? "#8fbf5c" : "#d75b47";
  ctx.fillRect(x - 13, y + 1, 26 * clamp(ratio, 0, 1), 2);
}

// The hero's feet are at (x, y). Everything else is built up from there.

// What a hero looks like, from the live player or from a draft in the creator.
function heroLookBase(record) {
  const look = normalizeLook(record.look || {}, record.raceId);
  return { ...look, raceId: record.raceId, subraceId: record.subraceId, shield: null, armorType: null, weapon: "sword" };
}

const WEAPON_LOOKS = { quarterstaff: "staff", greataxe: "axe", handaxe: "axe", iron_mace: "mace", dagger: "dagger" };

function lookFromPlayer() {
  const look = heroLookBase(player);
  return dressInGear(look);
}

function lookFromRecord(record) {
  const look = heroLookBase(record);
  const kit = CLASSES[record.classId]?.kit || {};
  look.shield = kit.shield ? { id: kit.shield } : null;
  look.armorType = kit.armor ? itemCatalog[kit.armor]?.armorType || null : null;
  look.weapon = kit.weapon ? WEAPON_LOOKS[kit.weapon] || "sword" : "none";
  return look;
}

// Horns, scales, ears and the rest: drawn over the head, for any race.

function drawPlayer(cam) {
  const x = atX(player, cam);
  // Running takes longer strides: one cycle over two squares.
  const stride = player.moving && player.running ? Math.sin((player.moveProgress + (player.stepsInRow % 2)) * Math.PI) * 1.3 : actorStride(player);
  const hop = player.moving ? Math.abs(stride) * (player.running ? 3.4 : 2.2) : 0;
  const footY = atY(player, cam) + 15;
  // The tile about to be stepped on gets a faint marker.
  if (player.moving && !combatState && visibleHeight() / TILE < 34) {
    const [tx, ty] = tileRect(Math.floor(player.targetX / TILE), Math.floor(player.targetY / TILE), cam);
    ctx.strokeStyle = "rgba(255,240,190,0.26)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tx + 2, ty + 2, TILE - 4, TILE - 4);
  }
  const fx = beginActorFx(player, x, footY);
  groundShadow(x, footY, (PERSON_PLANS[player.raceId]?.shoulder || 9.4) * 1.4, 5);
  const crouch = crouchOf(player, player.sneaking && !combatState);
  if (crouch > 0) drawHeroFigure(x, footY - hop * 0.2, player.facing, stride * (1 - crouch * 0.3), { crouch });
  else {
    const lean = player.moving && player.running && !combatState ? { left: -0.12, right: 0.12 }[player.facing] || 0 : 0;
    ctx.save();
    if (lean) {
      ctx.translate(x, footY);
      ctx.rotate(lean);
      ctx.translate(-x, -footY);
    }
    drawHeroFigure(x, footY - hop, player.facing, stride);
    ctx.restore();
  }
  endActorFx(fx);
}

// Skill situations: a small scene on the ground, with a marker until it's resolved.
function drawSkillSite(site, cam, now) {
  const x = atX(site, cam);
  const y = atY(site, cam);
  ctx.save();
  if (site.done) ctx.globalAlpha = 0.55;
  const hidden = site.hiddenDc && !site.revealed;
  if (hidden) ctx.globalAlpha = 0.22;
  const painter = SITE_PAINTERS[site.kind];
  if (painter) painter(x, y, now);
  ctx.restore();
  if (site.done || hidden) return;
  const bob = prefersReducedMotion ? 0 : Math.sin(now / 420 + site.x) * 2;
  const top = y - (site.markerLift || 40) + bob;
  ctx.fillStyle = "rgba(20,14,8,0.85)";
  ctx.beginPath();
  ctx.moveTo(x, top - 8);
  ctx.lineTo(x + 7, top);
  ctx.lineTo(x, top + 8);
  ctx.lineTo(x - 7, top);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#f4d78a";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = "#f4d78a";
  ctx.font = "bold 10px Georgia";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("?", x, top + 0.5);
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";
}

const SITE_PAINTERS = {
  gate(x, y) {
    fillEllipse(x, y + 12, 22, 6, "rgba(0,0,0,0.3)");
    ctx.fillStyle = "#54504a";
    ctx.fillRect(x - 20, y - 16, 5, 28);
    ctx.fillRect(x + 15, y - 16, 5, 28);
    ctx.fillStyle = "#7b4a2a";
    ctx.fillRect(x - 15, y - 10, 30, 20);
    for (let i = 0; i < 4; i += 1) strokeLine(x - 15 + i * 10, y - 10, x - 15 + i * 10, y + 10, "#3d2a1a", 1.4);
    strokeLine(x - 15, y, x + 15, y, "#8a5a33", 2.2);
  },
  log(x, y) {
    fillEllipse(x, y + 8, 26, 5, "rgba(0,0,0,0.25)");
    ctx.fillStyle = "#6b4c30";
    ctx.fillRect(x - 24, y - 3, 48, 10);
    fillEllipse(x + 24, y + 2, 3.4, 5, "#a58a64");
    fillEllipse(x - 8, y - 3, 8, 2.5, "#5f7f43");
    fillEllipse(x + 9, y - 2, 6, 2, "#5f7f43");
  },
  box(x, y) {
    fillEllipse(x, y + 10, 15, 4, "rgba(0,0,0,0.3)");
    ctx.fillStyle = "#4b4d52";
    ctx.fillRect(x - 12, y - 6, 24, 15);
    ctx.fillStyle = "#6e7278";
    ctx.fillRect(x - 12, y - 8, 24, 5);
    ctx.fillStyle = "#d9b35f";
    ctx.fillRect(x - 2.5, y - 3, 5, 6);
  },
  camp(x, y, now) {
    fillEllipse(x - 8, y + 6, 13, 4, "rgba(0,0,0,0.25)");
    fillEllipse(x - 8, y + 1, 12, 5, "#6b4238");
    fillCircle(x - 18, y - 1, 4.5, "#c99a70");
    fillCircle(x + 14, y + 6, 5, "#3a2f28");
    const flame = prefersReducedMotion ? 1 : 1 + Math.sin(now / 90) * 0.15;
    fillEllipse(x + 14, y + 1, 3.2 * flame, 6 * flame, "#f09a3e");
    fillEllipse(x + 14, y + 3, 1.6, 3, "#ffd98a");
    renderState.frameLights.push({ x: x + 14, y, r: 80, color: "#ffa257", a: 0.7 });
  },
  well(x, y, now) {
    fillEllipse(x, y + 10, 18, 5, "rgba(0,0,0,0.3)");
    fillEllipse(x, y + 2, 15, 9, "#6f6e66");
    fillEllipse(x, y, 11, 6, "#1d2a33");
    const glow = prefersReducedMotion ? 0.7 : 0.5 + Math.sin(now / 500) * 0.3;
    ctx.globalAlpha *= glow;
    fillEllipse(x, y, 7, 3.4, "#79c3e6");
    ctx.globalAlpha /= glow;
    renderState.frameLights.push({ x, y, r: 60, color: "#79c3e6", a: 0.6 });
  },
  grave(x, y) {
    fillEllipse(x, y + 10, 11, 3.5, "rgba(0,0,0,0.3)");
    ctx.fillStyle = "#807c72";
    ctx.beginPath();
    ctx.moveTo(x - 9, y + 10);
    ctx.lineTo(x - 9, y - 8);
    ctx.quadraticCurveTo(x, y - 18, x + 9, y - 8);
    ctx.lineTo(x + 9, y + 10);
    ctx.closePath();
    ctx.fill();
    strokeLine(x - 5, y - 5, x + 5, y - 5, "#55524a", 1.2);
    strokeLine(x - 5, y - 1, x + 5, y - 1, "#55524a", 1.2);
  },
  cart(x, y) {
    fillEllipse(x, y + 10, 22, 5, "rgba(0,0,0,0.25)");
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.28);
    ctx.fillStyle = "#7b5a38";
    ctx.fillRect(-18, -8, 34, 13);
    ctx.restore();
    fillCircle(x - 11, y + 8, 6, "#3d2a1a");
    fillCircle(x - 11, y + 8, 3.6, "#7b5a38");
    ctx.fillStyle = "#b99a68";
    ctx.fillRect(x + 12, y + 4, 8, 6);
    ctx.fillRect(x + 20, y - 1, 6, 5);
  },
  herbs(x, y) {
    for (const [ox, oy, color] of [[-10, 2, "#6f9d4c"], [-3, -2, "#4f7f3a"], [5, 3, "#7fb65a"], [11, -1, "#4f7f3a"], [0, 6, "#7fb65a"]]) {
      fillEllipse(x + ox, y + oy, 5.4, 3.6, color);
      fillCircle(x + ox, y + oy - 3, 1.3, "#dfe8a0");
    }
  },
  shrine(x, y) {
    fillEllipse(x, y + 11, 15, 4, "rgba(0,0,0,0.3)");
    ctx.fillStyle = "#6f6e66";
    ctx.fillRect(x - 9, y - 12, 18, 23);
    ctx.fillStyle = "#54534c";
    ctx.fillRect(x - 12, y - 16, 24, 5);
    ctx.fillStyle = "#3a3a36";
    ctx.fillRect(x - 5, y - 8, 10, 10);
    fillCircle(x, y - 3, 2.2, "#e0b457");
    fillEllipse(x - 7, y - 13, 6, 2.2, "#5f7f43");
  },
  goat(x, y) {
    fillEllipse(x, y + 10, 13, 4, "rgba(0,0,0,0.3)");
    for (const ox of [-8, -4, 4, 8]) strokeLine(x + ox, y + 2, x + ox, y + 10, "#6b5f4c", 2);
    fillEllipse(x, y - 1, 12, 6.5, "#b8aa8d");
    fillCircle(x + 11, y - 7, 4.4, "#b8aa8d");
    strokeLine(x + 10, y - 11, x + 7, y - 15, "#4a4137", 1.6);
    strokeLine(x + 13, y - 11, x + 15, y - 15, "#4a4137", 1.6);
    fillCircle(x + 9, y - 2, 2, "#e0b457");
  },
  peddler(x, y) {
    fillEllipse(x, y + 10, 20, 5, "rgba(0,0,0,0.25)");
    ctx.fillStyle = "#6b4238";
    ctx.fillRect(x - 16, y - 2, 32, 11);
    ctx.fillStyle = "#c9b98c";
    ctx.fillRect(x - 5, y - 6, 4, 4);
    ctx.fillRect(x + 2, y - 5, 4, 4);
    fillEllipse(x - 20, y - 2, 6, 9, "#4e5a3c");
    fillCircle(x - 20, y - 13, 4.6, "#c99a70");
  },
  traveler(x, y) {
    fillEllipse(x, y + 10, 16, 4, "rgba(0,0,0,0.3)");
    fillEllipse(x, y + 3, 7.5, 9, "#6d5a42");
    fillCircle(x, y - 9, 4.8, "#d2a57e");
    strokeLine(x + 2, y + 8, x + 15, y + 9, "#4a3a28", 4);
    strokeLine(x + 8, y + 8, x + 12, y + 8.5, "#e6dfcf", 4);
    fillCircle(x + 10, y + 8, 1.4, "#a33f33");
  },
  thicket(x, y) {
    fillEllipse(x, y + 10, 22, 6, "rgba(0,0,0,0.25)");
    for (const [ox, oy, r, color] of [[-11, 1, 9, "#3f6a35"], [10, 2, 10, "#3a5f30"], [0, -5, 11, "#4b7a3f"], [-3, 5, 7, "#325528"]]) fillCircle(x + ox, y + oy, r, color);
    strokeLine(x - 14, y + 9, x + 14, y + 8, "rgba(230,225,200,0.5)", 0.8);
  },
  tracks(x, y) {
    for (let i = -2; i <= 2; i += 1) {
      fillEllipse(x + i * 9, y + (i % 2 === 0 ? 3 : -3), 3.2, 2, "rgba(40,28,16,0.65)");
    }
  },
  toll(x, y) {
    fillEllipse(x, y + 10, 18, 5, "rgba(0,0,0,0.25)");
    strokeLine(x - 18, y - 6, x - 18, y + 9, "#5a3b20", 3);
    strokeLine(x + 18, y - 6, x + 18, y + 9, "#5a3b20", 3);
    ctx.strokeStyle = "#c9b98c";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 4);
    ctx.quadraticCurveTo(x, y + 3, x + 18, y - 4);
    ctx.stroke();
    fillEllipse(x, y + 2, 6.6, 8.5, "#6b4238");
    fillCircle(x, y - 9, 4.6, "#c99a70");
  },
  farmers(x, y) {
    fillEllipse(x, y + 10, 22, 5, "rgba(0,0,0,0.25)");
    ctx.fillStyle = "#7b5a38";
    ctx.fillRect(x - 2, y - 7, 4, 17);
    ctx.fillRect(x - 22, y - 3, 44, 2.6);
    for (const [ox, color] of [[-11, "#55603a"], [11, "#6d4a2a"]]) {
      fillEllipse(x + ox, y + 2, 5.6, 8, color);
      fillCircle(x + ox, y - 8, 4.2, "#c99a70");
    }
  },
  crawl(x, y) {
    fillEllipse(x, y + 10, 21, 5, "rgba(0,0,0,0.3)");
    ctx.fillStyle = "#6f6e66";
    ctx.beginPath();
    ctx.moveTo(x - 21, y + 10);
    ctx.lineTo(x - 15, y - 10);
    ctx.lineTo(x + 15, y - 12);
    ctx.lineTo(x + 21, y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#16120e";
    ctx.beginPath();
    ctx.moveTo(x - 7, y + 10);
    ctx.lineTo(x - 5, y - 2);
    ctx.lineTo(x + 5, y - 2);
    ctx.lineTo(x + 7, y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#807c72";
    ctx.fillRect(x - 15, y - 13, 30, 4);
  },
  stage(x, y) {
    ctx.fillStyle = "#4b301c";
    ctx.fillRect(x - 28, y - 6, 56, 18);
    ctx.fillStyle = "#7b5a38";
    ctx.fillRect(x - 28, y - 10, 56, 6);
    for (let i = -2; i <= 2; i += 1) fillCircle(x + i * 12, y - 12, 1.6, "#ffd98a");
  },
  sneak(x, y) {
    fillEllipse(x - 4, y + 2, 2.6, 1.6, "rgba(230,220,190,0.35)");
    fillEllipse(x + 5, y - 4, 2.6, 1.6, "rgba(230,220,190,0.35)");
  },
  rubble(x, y) {
    for (const [ox, oy, r] of [[-7, 4, 5], [4, 6, 6], [8, -1, 4], [-2, -2, 4]]) fillCircle(x + ox, y + oy, r, "#67635a");
  },
};

function drawDungeonChest(chest, cam) {
  const x = atX(chest, cam);
  const y = atY(chest, cam);
  fillEllipse(x, y + 14, 16, 5, "rgba(0,0,0,0.4)");
  ctx.fillStyle = "#6a4726";
  ctx.fillRect(x - 14, y - 4, 28, 17);
  ctx.fillStyle = "#3a2615";
  ctx.fillRect(x - 14, y + 9, 28, 4);
  for (const bx of [-14, 10]) {
    ctx.fillStyle = "#8d8f90";
    ctx.fillRect(x + bx, y - 4, 4, 17);
  }
  const open = chest.opened ? Math.min(1, (performance.now() - (chest.openedAt || 0)) / 300) : 0;
  if (chest.opened) {
    ctx.fillStyle = "#1b1109";
    ctx.fillRect(x - 12, y - 6, 24, 6);
    fillCircle(x - 5, y - 4, 2.4, "#e7bf54");
    fillCircle(x + 2, y - 5, 2.2, "#f2d36f");
    fillCircle(x + 6, y - 3, 2, "#d9ab42");
  }
  const lidHeight = 10 - open * 5;
  const lidY = y - 4 - lidHeight - open * 8;
  ctx.fillStyle = chest.opened ? "#5a3c20" : "#7d5730";
  ctx.beginPath();
  ctx.moveTo(x - 14, lidY + lidHeight);
  ctx.lineTo(x - 14, lidY + 3);
  ctx.quadraticCurveTo(x, lidY - 3, x + 14, lidY + 3);
  ctx.lineTo(x + 14, lidY + lidHeight);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#a07642";
  ctx.fillRect(x - 12, lidY + 3, 24, 1.6);
  for (const bx of [-14, 10]) {
    ctx.fillStyle = "#a5a7a8";
    ctx.fillRect(x + bx, lidY + 1, 4, lidHeight - 1);
  }
  if (!chest.opened) {
    ctx.fillStyle = "#e0b457";
    ctx.fillRect(x - 3, y - 7, 6, 8);
    ctx.fillStyle = "#6f5420";
    ctx.fillRect(x - 0.8, y - 4.4, 1.6, 3);
    // A slow glint invites a closer look.
    const glint = (performance.now() / 1800) % 1;
    if (glint < 0.1 && !prefersReducedMotion) {
      ctx.drawImage(softDot("#fff2bb"), x - 12, y - 19, 24, 24);
    }
  }
}

const DUNGEON_MOUTHS = {
  // A grassed-over mound with a stone doorway.
  barrow(x, y) {
    fillEllipse(x, y + 4, 44, 26, "#55683c");
    fillEllipse(x - 4, y - 2, 36, 20, "#647a46");
    paintStoneCourses(x - 16, y - 12, 32, 28, "#7b776a");
    ctx.fillStyle = "#0c0c10";
    ctx.fillRect(x - 10, y - 6, 20, 22);
    ctx.fillStyle = "#8d897a";
    ctx.fillRect(x - 19, y - 16, 38, 6);
    return "#a3d68f";
  },
  // Timber props around a dark shaft, with a cart rail running out.
  mine(x, y) {
    fillEllipse(x, y + 4, 38, 22, "#6a6256");
    ctx.fillStyle = "#0c0c10";
    ctx.fillRect(x - 13, y - 14, 26, 30);
    ctx.fillStyle = "#6b4a2b";
    ctx.fillRect(x - 17, y - 18, 6, 34);
    ctx.fillRect(x + 11, y - 18, 6, 34);
    ctx.fillRect(x - 20, y - 22, 40, 7);
    strokeLine(x - 5, y + 16, x - 8, y + 30, "#4b4b4f", 2);
    strokeLine(x + 5, y + 16, x + 8, y + 30, "#4b4b4f", 2);
    return "#ffb765";
  },
  // A black mouth in a heap of rock.
  cave(x, y) {
    fillEllipse(x, y + 2, 42, 28, "#5e5a52");
    fillEllipse(x - 14, y - 8, 18, 14, "#6f6a60");
    fillEllipse(x + 15, y - 6, 16, 12, "#68635a");
    fillEllipse(x, y + 8, 18, 18, "#0c0c10");
    return "#6fb5a8";
  },
  // Cellar doors hidden in the brush, thrown open.
  hideout(x, y) {
    fillEllipse(x, y + 6, 34, 16, "#3f4f2c");
    ctx.fillStyle = "#0c0c10";
    ctx.fillRect(x - 14, y - 2, 28, 16);
    ctx.fillStyle = "#5b422a";
    fillPolygon("#5b422a", x - 14, y - 2, x - 26, y - 12, x - 26, y + 4, x - 14, y + 14);
    fillPolygon("#4d3722", x + 14, y - 2, x + 26, y - 12, x + 26, y + 4, x + 14, y + 14);
    fillEllipse(x - 24, y + 12, 10, 7, "#4c5f34");
    fillEllipse(x + 25, y + 10, 11, 7, "#4c5f34");
    return "#ffb765";
  },
};

function drawDungeonSite(site, cam) {
  const x = atX(site, cam);
  const y = atY(site, cam);
  const now = performance.now();
  fillEllipse(x + 2, y + 17, 25, 8, "rgba(10,12,10,0.4)");
  const mouth = DUNGEON_MOUTHS[site.kind];
  if (mouth) {
    const color = mouth(x, y);
    const glow = prefersReducedMotion ? 0.5 : 0.4 + Math.sin(now / 760) * 0.2;
    ctx.globalAlpha = glow;
    ctx.drawImage(softDot(color), x - 22, y - 16, 44, 44);
    ctx.globalAlpha = 1;
    renderState.frameLights.push({ x, y, r: 90, color, a: glow });
    if (actorDetailLevel() > 0) renderState.overlays.push({ type: "label", text: site.name, x, y: y - 42, color: "#cfeaf5" });
    return;
  }
  if (site.kind === "sunken") fillEllipse(x, y + 12, 34, 12, "#3f6470");
  // Stone arch with a dark stair leading down
  paintStoneCourses(x - 23, y - 24, 11, 40, "#6e675d");
  paintStoneCourses(x + 12, y - 24, 11, 40, "#6e675d");
  ctx.fillStyle = "#0c0c10";
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 16);
  ctx.lineTo(x - 12, y - 8);
  ctx.quadraticCurveTo(x, y - 24, x + 12, y - 8);
  ctx.lineTo(x + 12, y + 16);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = shade("#4c4740", -i * 0.22);
    ctx.fillRect(x - 11, y + 11 - i * 6, 22, 4);
  }
  ctx.fillStyle = "#7f7869";
  ctx.beginPath();
  ctx.moveTo(x - 25, y - 7);
  ctx.quadraticCurveTo(x, y - 40, x + 25, y - 7);
  ctx.lineTo(x + 13, y - 7);
  ctx.quadraticCurveTo(x, y - 25, x - 13, y - 7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#47423a";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // Slow-breathing runelight from within
  const pulse = prefersReducedMotion ? 0.6 : 0.5 + Math.sin(now / 760) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.drawImage(softDot("#78c8e8"), x - 24, y - 26, 48, 48);
  ctx.globalAlpha = 1;
  fillCircle(x, y - 22, 2.4, colorWithAlpha("#a9e4f8", 0.5 + pulse * 0.5));
  renderState.frameLights.push({ x, y: y - 10, r: 120, color: "#79c3e6", a: pulse });
  if (actorDetailLevel() > 0) renderState.overlays.push({ type: "label", text: site.name, x, y: y - 42, color: "#cfeaf5" });
}

// A post with a board per road, each weathered a little differently.
function drawSignpost(sign, cam) {
  const x = atX(sign, cam);
  const y = atY(sign, cam) + 12;
  fillEllipse(x + 2, y + 1, 8, 3, "rgba(10,12,10,0.35)");
  ctx.fillStyle = "#4a3421";
  ctx.fillRect(x - 2, y - 40, 4, 40);
  ctx.fillStyle = "#6a4c30";
  ctx.fillRect(x - 2, y - 40, 1.6, 40);
  fillPolygon("#a07a4a", x - 15, y - 37, x + 11, y - 37, x + 16, y - 32.5, x + 11, y - 28, x - 15, y - 28);
  fillPolygon("#8f6c40", x + 13, y - 26, x - 11, y - 26, x - 16, y - 21.5, x - 11, y - 17, x + 13, y - 17);
  ctx.fillStyle = "#3a2a18";
  ctx.fillRect(x - 11, y - 33.5, 17, 1.2);
  ctx.fillRect(x - 8, y - 22.5, 17, 1.2);
  if (sign === currentSign) {
    renderState.overlays.push({ type: "label", text: sign.placeName || "Crossroads", x, y: y - 50, color: "#f4d78a" });
  }
}

function drawQuestObjective(objective, cam) {
  if (objective.completed) return;
  const x = atX(objective, cam);
  const y = atY(objective, cam);
  const now = performance.now();
  const label = `Q${objective.marker}`;
  const bob = prefersReducedMotion ? 0 : Math.sin(now / 360) * 3;
  const pulse = prefersReducedMotion ? 0.5 : (now / 1300) % 1;
  // Expanding ring on the ground
  ctx.strokeStyle = colorWithAlpha("#f1d47a", 0.75 * (1 - pulse));
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y + 10, 10 + pulse * 22, 4 + pulse * 9, 0, 0, TAU);
  ctx.stroke();
  // A pillar of light
  const beam = ctx.createLinearGradient(0, y - 90, 0, y + 10);
  beam.addColorStop(0, "rgba(241,212,122,0)");
  beam.addColorStop(1, "rgba(241,212,122,0.3)");
  ctx.fillStyle = beam;
  ctx.fillRect(x - 8, y - 90, 16, 100);
  // Gem
  const top = y - 18 + bob;
  fillPolygon("#b98a2e", x, top - 13, x + 10, top, x, top + 13, x - 10, top);
  fillPolygon("#f7dd8b", x, top - 13, x + 10, top, x, top, x - 10, top);
  fillPolygon("#fff7dc", x, top - 13, x - 4, top - 2, x - 10, top);
  renderState.frameLights.push({ x, y: top, r: 110, color: "#ffd98a", a: 0.8 });
  ctx.font = `700 10px ${SERIF}`;
  ctx.textAlign = "center";
  ctx.fillStyle = "#3a2708";
  ctx.fillText(label, x, top + 3.5);
  renderState.overlays.push({ type: "label", text: `${label}: ${objective.template.title}`, x, y: top - 19, color: "#fff2d6", boxed: true });
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

const renderState = {
  frame: 0,
  time: 0,
  particles: [],
  overlays: [],
  frameLights: [],
  drawables: [],
  shake: 0,
  flash: 0,
  flashColor: "#c7382e",
  irisStart: -Infinity,
  smokeClock: 0,
  ambientClock: 0,
  lightCanvas: null,
  lightCtx: null,
  lastHp: null,
  lastGold: null,
  lastXp: null,
  lastLevel: null,
  stageCtx: null,
};
const MAX_PARTICLES = 320;

function addParticle(particle) {
  if (renderState.particles.length >= MAX_PARTICLES) renderState.particles.shift();
  particle.age = 0;
  if (turnNow()) particle.pin ||= pinFor(particle.x, particle.y);
  renderState.particles.push(particle);
}

function fxFloat(text, color, x = player.x, y = player.y - 44, size = 16) {
  addParticle({ type: "text", text, color, x: x + (Math.random() - 0.5) * 12, y, vx: 0, vy: -34, life: 1.25, size });
}

function fxBurst(x, y, colors, count = 14, speed = 70) {
  if (prefersReducedMotion) count = Math.min(count, 4);
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * TAU;
    const pace = speed * (0.35 + Math.random() * 0.8);
    addParticle({
      type: "spark",
      color: colors[Math.floor(Math.random() * colors.length)],
      x,
      y,
      vx: Math.cos(angle) * pace,
      vy: Math.sin(angle) * pace - speed * 0.45,
      gravity: speed * 2.2,
      life: 0.45 + Math.random() * 0.55,
      size: 1.4 + Math.random() * 2,
    });
  }
}

function fxShake(amount) {
  if (prefersReducedMotion) return;
  renderState.shake = Math.max(renderState.shake, amount);
}

function fxFlash(color, amount = 0.32) {
  renderState.flashColor = color;
  renderState.flash = Math.max(renderState.flash, amount);
}

function fxIris() {
  if (prefersReducedMotion) {
    fxFlash("#000000", 0.6);
    return;
  }
  renderState.irisStart = performance.now();
}

function fxRipple(color) {
  addParticle({ type: "ring", color, x: player.x, y: player.y + 8, vx: 0, vy: 0, life: 0.7, size: 120 });
  addParticle({ type: "ring", color, x: player.x, y: player.y + 8, vx: 0, vy: 0, life: 0.5, size: 66 });
}

function fxStep() {
  if (gameMode !== "world" && gameMode !== "dungeon") return;
  const footX = player.x + (Math.random() - 0.5) * 8;
  const footY = player.y + 14;
  let color = "#c9b98c";
  if (gameMode === "world") {
    const terrain = terrainUnderPlayer();
    if (terrain === "marsh") color = "#9fd4dd";
    else if (terrain === "grass" || terrain === "grass2" || terrain === "meadow" || terrain === "flower") color = "#a9c47a";
    else if (terrain === "plaza" || terrain === "bridgeH" || terrain === "bridgeV") return;
  } else {
    color = "#8f877a";
  }
  for (let i = 0; i < 3; i += 1) {
    addParticle({ type: "puff", color, x: footX, y: footY, vx: (Math.random() - 0.5) * 22, vy: -8 - Math.random() * 12, life: 0.38, size: 5 + Math.random() * 4, alpha: 0.5 });
  }
}

function terrainUnderPlayer() {
  const cx = worldToChunk(player.x);
  const cy = worldToChunk(player.y);
  const record = chunkTerrain.get(chunkKey(cx, cy));
  if (!record) return "grass";
  return record.tiles[Math.floor((player.y - cy * CHUNK_SIZE) / TILE)]?.[Math.floor((player.x - cx * CHUNK_SIZE) / TILE)] || "grass";
}

function fxChestOpen(chest) {
  chest.openedAt = performance.now();
  fxBurst(chest.x, chest.y - 10, ["#f7dd8b", "#e0b457", "#fff7dc"], 26, 110);
  fxFloat("Treasure!", "#f7dd8b", chest.x, chest.y - 34, 18);
  fxFlash("#ffe6a0", 0.2);
}

function fxBanner(title, subtitle) {
  const banner = document.getElementById("banner");
  if (!banner) return;
  banner.querySelector("strong").textContent = title;
  banner.querySelector("span").textContent = subtitle || "";
  banner.classList.remove("hidden", "show");
  void banner.offsetWidth;
  banner.classList.add("show");
}

function pulseElement(element, className) {
  if (!element) return;
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

// Character changes can come from anywhere in the game, so feedback watches the
// values rather than every code path that spends gold or restores health.
function watchPlayerStats() {
  const state = renderState;
  if (state.lastHp === null) {
    state.lastHp = player.hp;
    state.lastGold = player.gold;
    state.lastXp = player.xp;
    state.lastLevel = player.level;
    return;
  }
  if (player.hp !== state.lastHp) {
    const change = player.hp - state.lastHp;
    if (!combatState) {
      fxFloat(change > 0 ? `+${change}` : String(change), change > 0 ? "#9fe08a" : "#ff8468");
    }
    if (change < 0) {
      pulseElement(ui.healthFill.closest(".hud"), "hit-shake");
      fxFlash("#c7382e", 0.26);
    } else {
      pulseElement(ui.healthFill.closest(".health-shell"), "heal-glow");
    }
    state.lastHp = player.hp;
  }
  if (player.gold !== state.lastGold) {
    const change = player.gold - state.lastGold;
    if (change > 0) {
      fxFloat(`+${change} gold`, "#f1d47a", player.x, player.y - 58, 14);
      if (!combatState) fxBurst(player.x, player.y - 24, ["#f1d47a", "#e0b457"], 7, 60);
    }
    pulseElement(ui.gold, "stat-pop");
    state.lastGold = player.gold;
  }
  if (player.xp !== state.lastXp) {
    const change = player.xp - state.lastXp;
    if (change > 0) fxFloat(`+${change} XP`, "#b7d9f2", player.x, player.y - 72, 14);
    pulseElement(ui.xp, "stat-pop");
    state.lastXp = player.xp;
  }
  if (player.level !== state.lastLevel) {
    state.lastLevel = player.level;
    fxBanner(`Level ${player.level}`, `Proficiency +${player.proficiencyBonus}, ${player.maxHp} HP`);
    fxBurst(player.x, player.y - 20, ["#f7dd8b", "#fff7dc", "#b7d9f2"], 44, 150);
    addParticle({ type: "ring", color: "#f7dd8b", x: player.x, y: player.y + 8, vx: 0, vy: 0, life: 0.9, size: 150 });
    pulseElement(ui.heroLevel.closest(".level-badge"), "stat-pop");
    fxFlash("#fff0c0", 0.24);
  }
}

function updateParticles(delta) {
  const list = renderState.particles;
  let write = 0;
  for (let i = 0; i < list.length; i += 1) {
    const p = list[i];
    p.age += delta;
    if (p.age >= p.life) continue;
    p.x += p.vx * delta;
    p.y += p.vy * delta;
    if (p.gravity) p.vy += p.gravity * delta;
    if (p.type === "text") p.vy *= 1 - delta * 1.8;
    if (p.type === "firefly") {
      p.vx += Math.sin(p.age * 3 + p.seed) * 28 * delta;
      p.vy += Math.cos(p.age * 2.3 + p.seed) * 28 * delta;
    }
    list[write] = p;
    write += 1;
  }
  list.length = write;
  renderState.shake *= Math.exp(-delta * 9);
  if (renderState.shake < 0.1) renderState.shake = 0;
  renderState.flash *= Math.exp(-delta * 5);
  if (renderState.flash < 0.005) renderState.flash = 0;
}

function drawParticles(cam, afterLighting) {
  for (const p of renderState.particles) {
    const late = p.type === "text" || p.type === "firefly" || p.type === "spark";
    if (late !== afterLighting || p.type === "text") continue;
    const x = atX(p, cam);
    const y = atY(p, cam);
    const t = p.age / p.life;
    if (p.type === "puff" || p.type === "smoke") {
      const size = p.size * (1 + t * (p.type === "smoke" ? 3.4 : 1.4));
      ctx.globalAlpha = (p.alpha ?? 0.4) * (1 - t) * Math.min(1, t * 8);
      ctx.drawImage(softDot(p.color), x - size, y - size, size * 2, size * 2);
    } else if (p.type === "spark") {
      ctx.globalAlpha = 1 - t * t;
      ctx.fillStyle = p.color;
      ctx.fillRect(x - p.size / 2, y - p.size / 2, p.size, p.size);
    } else if (p.type === "ring") {
      const radius = p.size * (1 - (1 - t) * (1 - t));
      ctx.globalAlpha = (1 - t) * 0.8;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * 0.5, 0, 0, TAU);
      ctx.stroke();
    } else if (p.type === "leaf") {
      ctx.globalAlpha = Math.min(1, (1 - t) * 3) * 0.9;
      fillEllipse(x, y, 2.8, 1.5, p.color, p.age * 3 + p.seed);
    } else if (p.type === "mote") {
      ctx.globalAlpha = Math.sin(t * Math.PI) * 0.55;
      fillCircle(x, y, p.size, p.color);
    } else if (p.type === "firefly") {
      const twinkle = 0.45 + Math.sin(p.age * 5 + p.seed) * 0.45;
      ctx.globalAlpha = Math.sin(t * Math.PI) * twinkle;
      ctx.drawImage(softDot("#dcf28a"), x - 8, y - 8, 16, 16);
    } else if (p.type === "ember") {
      ctx.globalAlpha = (1 - t);
      fillCircle(x, y, p.size * (1 - t * 0.5), p.color);
    }
  }
  ctx.globalAlpha = 1;
}

function emitAmbient(delta, cam) {
  if (prefersReducedMotion) return;
  renderState.ambientClock += delta;
  if (renderState.ambientClock < 0.16) return;
  renderState.ambientClock = 0;
  const vw = visibleWidth();
  const vh = visibleHeight();
  const { x: rx, y: ry } = fromView(cam.x + Math.random() * vw, cam.y + Math.random() * vh);
  if (gameMode === "world") {
    if (vh / TILE > 34) return;
    const darkness = ambientFor(worldClock).dark;
    if (darkness > 0.42) {
      if (Math.random() < 0.55) {
        addParticle({ type: "firefly", color: "#dcf28a", x: rx, y: ry, vx: 0, vy: 0, life: 2.6 + Math.random() * 2.4, seed: Math.random() * 9 });
      }
    } else if (Math.random() < 0.42) {
      addParticle({ type: "mote", color: "#fff6c8", x: rx, y: ry, vx: 8 + Math.random() * 12, vy: -3 + Math.random() * 6, life: 2.4 + Math.random() * 2, size: 0.8 + Math.random() * 0.9 });
    }
    const record = chunkTerrain.get(chunkKey(worldToChunk(rx), worldToChunk(ry)));
    const area = record?.areaProfile?.id;
    if (area === "woods" && Math.random() < 0.55) {
      addParticle({ type: "leaf", color: ["#b9913a", "#8fa53f", "#c2703a"][Math.floor(Math.random() * 3)], x: rx, y: ry, vx: 16 + Math.random() * 16, vy: 16 + Math.random() * 12, life: 5, seed: Math.random() * 9 });
    }
  } else if (gameMode === "dungeon") {
    addParticle({ type: "mote", color: "#b8ac98", x: rx, y: ry, vx: (Math.random() - 0.5) * 6, vy: -2 - Math.random() * 3, life: 3, size: 0.8 });
  } else if (gameMode === "tavern" && Math.random() < 0.5) {
    addParticle({ type: "mote", color: "#ffdfa0", x: rx, y: ry, vx: (Math.random() - 0.5) * 5, vy: -3 - Math.random() * 3, life: 3, size: 0.9 });
  }
}

function drawFlame(x, y, scale, now, seed = 0) {
  const flicker = prefersReducedMotion ? 0 : Math.sin(now / 90 + seed) * 0.12 + Math.sin(now / 53 + seed * 2) * 0.08;
  const tongue = (height, width, color, lean) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - width, y);
    ctx.quadraticCurveTo(x - width * 0.9, y - height * 0.55, x + lean, y - height);
    ctx.quadraticCurveTo(x + width * 0.9, y - height * 0.55, x + width, y);
    ctx.quadraticCurveTo(x, y + width * 0.45, x - width, y);
    ctx.closePath();
    ctx.fill();
  };
  const lean = flicker * 16 * scale;
  tongue(26 * scale * (1 + flicker), 10 * scale, "#d9531f", lean);
  tongue(19 * scale * (1 - flicker), 7 * scale, "#f2972f", -lean * 0.6);
  tongue(11 * scale * (1 + flicker), 4 * scale, "#ffe28a", lean * 0.4);
}

// ---------------------------------------------------------------------------
// Light
// ---------------------------------------------------------------------------

const AMBIENT_KEYS = [
  { h: 0, c: [74, 84, 138] },
  { h: 4.5, c: [78, 86, 142] },
  { h: 6, c: [214, 150, 132] },
  { h: 7.5, c: [255, 232, 200] },
  { h: 10, c: [255, 252, 240] },
  { h: 15.5, c: [255, 250, 232] },
  { h: 18, c: [255, 196, 136] },
  { h: 19.5, c: [176, 112, 132] },
  { h: 21, c: [84, 88, 146] },
  { h: 24, c: [74, 84, 138] },
];

function ambientFor(clockMinutes) {
  const hour = ((clockMinutes / 60) % 24 + 24) % 24;
  let next = 1;
  while (AMBIENT_KEYS[next].h < hour) next += 1;
  const a = AMBIENT_KEYS[next - 1];
  const b = AMBIENT_KEYS[next];
  const t = (hour - a.h) / (b.h - a.h);
  const r = Math.round(a.c[0] + (b.c[0] - a.c[0]) * t);
  const g = Math.round(a.c[1] + (b.c[1] - a.c[1]) * t);
  const blue = Math.round(a.c[2] + (b.c[2] - a.c[2]) * t);
  return { color: `rgb(${r},${g},${blue})`, dark: 1 - (r + g + blue) / 765 };
}

function applyLighting(ambient, dark, now) {
  const lights = renderState.frameLights;
  const vw = visibleWidth();
  const vh = visibleHeight();
  if (dark < 0.06 && lights.length === 0) {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = ambient;
    ctx.fillRect(-4, -4, vw + 8, vh + 8);
    ctx.globalCompositeOperation = "source-over";
    return;
  }
  if (dark < 0.1) {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = ambient;
    ctx.fillRect(-4, -4, vw + 8, vh + 8);
    ctx.globalCompositeOperation = "source-over";
    return;
  }
  // A quarter-resolution light map keeps this cheap at any screen size.
  const width = Math.ceil(window.innerWidth / 4);
  const height = Math.ceil(window.innerHeight / 4);
  if (!renderState.lightCanvas || renderState.lightCanvas.width !== width || renderState.lightCanvas.height !== height) {
    renderState.lightCanvas = makeCanvas(width, height);
    renderState.lightCtx = renderState.lightCanvas.getContext("2d", { alpha: false });
  }
  const g = renderState.lightCtx;
  g.globalCompositeOperation = "source-over";
  g.fillStyle = ambient;
  g.fillRect(0, 0, width, height);
  g.globalCompositeOperation = "lighter";
  const scale = cameraZoom / 4;
  const strength = clamp(dark * 1.4, 0.25, 1);
  for (const light of lights) {
    const radius = light.r * scale * 1.5;
    g.globalAlpha = clamp(light.a * strength, 0, 1);
    g.drawImage(softDot(light.color), light.x * scale - radius, light.y * scale - radius, radius * 2, radius * 2);
  }
  g.globalAlpha = 1;
  ctx.globalCompositeOperation = "multiply";
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(renderState.lightCanvas, 0, 0, vw, vh);
  ctx.globalCompositeOperation = "source-over";
}

function torchFlicker(now, seed = 0) {
  if (prefersReducedMotion) return 1;
  return 0.9 + Math.sin(now / 83 + seed) * 0.05 + Math.sin(now / 197 + seed * 1.7) * 0.05;
}

// ---------------------------------------------------------------------------
// Overlays: text that stays readable above the lighting
// ---------------------------------------------------------------------------

function wrapText(text, maxWidth) {
  const words = String(text).split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    const attempt = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(attempt).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = attempt;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function drawSpeechBubble(item) {
  const vw = visibleWidth();
  const vh = visibleHeight();
  const appear = prefersReducedMotion ? 1 : clamp(item.age / 0.14, 0, 1);
  const leave = clamp(item.left / 0.2, 0, 1);
  ctx.save();
  ctx.font = `600 12.5px ${SERIF}`;
  const lines = wrapText(item.text, Math.min(230, vw - 44));
  const width = Math.min(Math.max(...lines.map((line) => ctx.measureText(line).width)) + 22, vw - 24);
  const height = lines.length * 15 + 13;
  const bx = clamp(item.x - width / 2, 12, Math.max(12, vw - width - 12));
  const by = clamp(item.y - height - 8, 12, Math.max(12, vh - height - 12));
  const pivotX = clamp(item.x, bx + 12, bx + width - 12);
  ctx.globalAlpha = leave;
  ctx.translate(pivotX, by + height);
  const pop = appear < 1 ? 0.7 + 0.3 * (1 - (1 - appear) ** 3) : 1;
  ctx.scale(pop, pop);
  ctx.translate(-pivotX, -(by + height));
  ctx.fillStyle = "rgba(30,20,10,0.35)";
  roundedRectPath(bx + 1, by + 2, width, height, 8);
  ctx.fill();
  ctx.fillStyle = "#f4e7c6";
  roundedRectPath(bx, by, width, height, 8);
  ctx.fill();
  fillPolygon("#f4e7c6", pivotX - 6, by + height - 1, pivotX + 6, by + height - 1, pivotX, by + height + 7);
  ctx.strokeStyle = "rgba(92,62,26,0.72)";
  ctx.lineWidth = 1;
  roundedRectPath(bx + 0.5, by + 0.5, width - 1, height - 1, 8);
  ctx.stroke();
  ctx.fillStyle = "#33240f";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, index) => ctx.fillText(line, bx + width / 2, by + 13 + index * 15));
  ctx.restore();
}

function drawLabel(item) {
  ctx.font = `600 ${item.size || 11}px ${SERIF}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  if (item.boxed) {
    const width = Math.min(270, ctx.measureText(item.text).width + 18);
    const bx = clamp(item.x - width / 2, 8, Math.max(8, visibleWidth() - width - 8));
    const by = item.y - 19;
    ctx.fillStyle = "rgba(26,18,10,0.84)";
    roundedRectPath(bx, by, width, 22, 5);
    ctx.fill();
    ctx.strokeStyle = "rgba(224,180,87,0.6)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = item.color;
    ctx.fillText(item.text, bx + width / 2, by + 15, width - 10);
    return;
  }
  ctx.lineJoin = "round";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(18,14,8,0.82)";
  ctx.strokeText(item.text, item.x, item.y);
  ctx.fillStyle = item.color || "#f7ecd0";
  ctx.fillText(item.text, item.x, item.y);
  ctx.lineJoin = "miter";
}

function drawOverlays(cam) {
  for (const item of renderState.overlays) {
    if (item.type === "label") drawLabel(item);
  }
  for (const item of renderState.overlays) {
    if (item.type === "speech") drawSpeechBubble(item);
  }
  renderState.overlays.length = 0;
  for (const p of renderState.particles) {
    if (p.type !== "text") continue;
    const t = p.age / p.life;
    const pop = prefersReducedMotion ? 1 : 1 + 0.5 * Math.max(0, 1 - t * 8);
    ctx.font = `700 ${p.size * pop}px ${SERIF}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    ctx.lineJoin = "round";
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = "rgba(20,12,6,0.9)";
    ctx.strokeText(p.text, atX(p, cam), atY(p, cam));
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, atX(p, cam), atY(p, cam));
    ctx.lineJoin = "miter";
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------------
// Frame
// ---------------------------------------------------------------------------

let showGrid = false;
try {
  showGrid = localStorage.getItem("waymark-vale.grid") === "1";
} catch {
  // Storage may be unavailable; the grid just starts off.
}
document.getElementById("gridButton")?.setAttribute("aria-pressed", String(showGrid));

function toggleGrid() {
  showGrid = !showGrid;
  document.getElementById("gridButton")?.setAttribute("aria-pressed", String(showGrid));
  try {
    localStorage.setItem("waymark-vale.grid", showGrid ? "1" : "0");
  } catch {
    // Nothing to do: it simply won't be remembered.
  }
  showPrompt(showGrid ? "Tile grid on. Press G to hide it." : "Tile grid off. Press G to show it.");
}

function drawGrid(cam, color = "rgba(16,24,10,0.13)", major = "rgba(16,24,10,0.2)") {
  if (!showGrid) return;
  const tilesHigh = visibleHeight() / TILE;
  if (tilesHigh > 34) return;
  const startX = Math.floor(cam.x / TILE);
  const startY = Math.floor(cam.y / TILE);
  const endX = Math.ceil((cam.x + visibleWidth()) / TILE);
  const endY = Math.ceil((cam.y + visibleHeight()) / TILE);
  const majorEvery = Math.max(1, Math.round(20 / GRID_FEET));
  const vw = visibleWidth();
  const vh = visibleHeight();
  const minor = new Path2D();
  const heavy = new Path2D();
  // Lines one device pixel wide, centred on a device pixel, can't shimmer as you walk.
  const snap = cameraZoom * pixelScale();
  const crisp = (value) => (Math.floor(value * snap) + 0.5) / snap;
  for (let tx = startX; tx <= endX; tx += 1) {
    const path = tx % majorEvery === 0 ? heavy : minor;
    const x = crisp(tx * TILE - cam.x);
    path.moveTo(x, 0);
    path.lineTo(x, vh);
  }
  for (let ty = startY; ty <= endY; ty += 1) {
    const path = ty % majorEvery === 0 ? heavy : minor;
    const y = crisp(ty * TILE - cam.y);
    path.moveTo(0, y);
    path.lineTo(vw, y);
  }
  ctx.globalAlpha = 1 - smoothStep(tilesHigh, 22, 34);
  ctx.lineWidth = 1 / snap;
  ctx.strokeStyle = color;
  ctx.stroke(minor);
  ctx.strokeStyle = major;
  ctx.stroke(heavy);
  ctx.globalAlpha = 1;
}

function chunkOnScreen(chunk, cam) {
  return chunkNearView(chunk, cam, 0);
}

function chunkNearView(chunk, cam, margin) {
  const at = viewChunk(chunk.cx, chunk.cy);
  return at.x * CHUNK_SIZE < cam.x + visibleWidth() + margin && at.x * CHUNK_SIZE + CHUNK_SIZE > cam.x - margin
    && at.y * CHUNK_SIZE < cam.y + visibleHeight() + margin && at.y * CHUNK_SIZE + CHUNK_SIZE > cam.y - margin;
}

let lastTurnAt = -Infinity;

// A building, pen or fence as it stands on the turned view: sides swapped, door moved round.
const turnedBoxes = new WeakMap();
const SIDE_ORDER = ["north", "east", "south", "west"];
function turnedBox(thing) {
  const turn = turnNow();
  if (!turn) return thing;
  const kept = turnedBoxes.get(thing);
  if (kept?.turn === turn && kept.of.x === thing.x && kept.of.y === thing.y) return kept.box;
  const box = Object.create(thing);
  const corner = { x: turn === 2 || turn === 3 ? thing.x + thing.w : thing.x, y: turn === 1 || turn === 2 ? thing.y + thing.h : thing.y };
  Object.assign(box, { x: corner.x, y: corner.y, w: turn % 2 ? thing.h : thing.w, h: turn % 2 ? thing.w : thing.h, sprite: undefined });
  box.id = thing.id || `${thing.x},${thing.y}`;
  if (thing.doorSide || thing.entryX !== undefined) box.doorSide = SIDE_ORDER[(SIDE_ORDER.indexOf(thing.doorSide || "south") + turn) % 4];
  if (thing.entryX !== undefined) {
    const door = toView(thing.entryX, thing.entryY);
    const from = toView(corner.x, corner.y);
    box.entryX = corner.x + door.x - from.x;
    box.entryY = corner.y + door.y - from.y;
  }
  if (thing.gate) box.gate = spinFacing(thing.gate, turn);
  turnedBoxes.set(thing, { turn, box, of: { x: thing.x, y: thing.y } });
  return box;
}

const boxInView = (box, cam, side, above, below) => {
  const x = atX(box, cam);
  const y = atY(box, cam);
  return x < visibleWidth() + side && x + box.w > -side && y < visibleHeight() + below && y + box.h > -above;
};

// How far down the screen something stands, for deciding what's in front.
function drawDepth(entry) {
  if (!turnNow()) return entry.y;
  if (entry.kind === "structure") return atY(entry.item, { y: 0 }) + entry.item.h;
  if (entry.kind === "tree") return atY(entry, { y: 0 });
  return toView(entry.item.x, entry.item.y).y + entry.y - entry.item.y;
}

// Somebody facing north has their back to you only if you're looking north.
function drawTurned(ent, draw) {
  const turn = turnNow();
  if (!turn || !ent?.facing) return draw();
  const { facing } = ent;
  ent.facing = spinFacing(facing, turn);
  try {
    draw();
  } finally {
    ent.facing = facing;
  }
  return undefined;
}

function drawChunksGround(cam, now, firstFrame) {
  const stale = [];
  const nearby = [];
  const playerChunkX = cameraFollow.x / CHUNK_SIZE - 0.5;
  const playerChunkY = cameraFollow.y / CHUNK_SIZE - 0.5;
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk) continue;
    if (chunkOnScreen(chunk, cam)) {
      if (!bakeIsCurrent(chunk)) stale.push(chunk);
    } else if (!chunk.bake && chunkNearView(chunk, cam, 620)) {
      nearby.push(chunk);
    }
  }
  // Bake what is on screen, nearest first, spending only a few ms per frame.
  const distance = (chunk) => (chunk.cx - playerChunkX) ** 2 + (chunk.cy - playerChunkY) ** 2;
  const started = performance.now();
  // While the wheel is turning, keep using what's already painted: it only needs
  // sharpening once the view has settled, not at every step on the way there.
  if (renderState.bakeZoom !== targetZoom) {
    renderState.bakeZoom = targetZoom;
    renderState.bakeZoomAt = now;
  }
  const settling = Math.abs(targetZoom - cameraZoom) > 0.002 || now - (renderState.bakeZoomAt || 0) < 260;
  if (stale.length > 0) {
    stale.sort((a, b) => distance(a) - distance(b));
    for (const chunk of stale) {
      if (chunk.bake && settling && !firstFrame) continue;
      if (firstFrame) {
        bakeChunk(chunk);
        continue;
      }
      // Bare ground on screen is worth more of the frame than sharpening what's there.
      const left = (now - lastTurnAt < 2500 || !chunk.bake ? 10 : 4) - landWorkMs - (performance.now() - started);
      if (left <= 0.2 && !(started - lastGroundAt > 60)) break;
      lastGroundAt = started;
      if (!workOnGround(chunk, Math.max(1, left))) break;
    }
  } else if (nearby.length > 0) {
    // Nothing urgent: prepare the next chunks before they scroll into view.
    nearby.sort((a, b) => distance(a) - distance(b));
    // Whatever has been started is finished first, unless you've gone the other way.
    workOnGround(nearby.includes(groundCrew.job?.chunk) ? groundCrew.job.chunk : nearby[0], Math.max(0.8, 5 - landWorkMs));
  }
  evictBakes(renderState.frame - 2);

  const snap = cameraZoom * pixelScale();
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk || !chunkOnScreen(chunk, cam)) continue;
    const bake = chunk.bake;
    if (!bake) continue;
    bake.lastUsed = renderState.frame;
    // Both edges land on whole device pixels, so neighbours meet exactly: no seam
    // and no overlap, in any browser, at any zoom.
    const at = viewChunk(chunk.cx, chunk.cy);
    const left = Math.round((at.x * CHUNK_SIZE - cam.x) * snap) / snap;
    const top = Math.round((at.y * CHUNK_SIZE - cam.y) * snap) / snap;
    const right = Math.round(((at.x + 1) * CHUNK_SIZE - cam.x) * snap) / snap;
    const bottom = Math.round(((at.y + 1) * CHUNK_SIZE - cam.y) * snap) / snap;
    if (bake.turn !== turnNow()) {
      // Not painted from this side yet: the old picture, turned, will do for a moment.
      ctx.save();
      ctx.translate((left + right) / 2, (top + bottom) / 2);
      ctx.rotate(((turnNow() - bake.turn) * Math.PI) / 2);
      ctx.drawImage(bake.canvas, (left - right) / 2, (top - bottom) / 2, right - left, bottom - top);
      ctx.restore();
      continue;
    }
    ctx.drawImage(bake.canvas, left, top, right - left, bottom - top);
  }
}

function drawWaterShimmer(cam, now) {
  if (visibleHeight() / TILE > 34 || prefersReducedMotion) return;
  const glint = waterGlintSprite();
  const t = now / 1000;
  const vw = visibleWidth();
  const vh = visibleHeight();
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk || !chunkOnScreen(chunk, cam)) continue;
    for (const tile of chunkVisuals(chunk).water) {
      const sx = atX(tile, cam);
      const sy = atY(tile, cam);
      if (sx < -TILE || sy < -TILE || sx > vw || sy > vh) continue;
      const wave = Math.sin(t * tile.drift + tile.phase);
      ctx.globalAlpha = (0.2 + 0.32 * (wave * 0.5 + 0.5)) * tile.strength;
      ctx.drawImage(glint, sx + wave * 4 + (tile.flip ? 6 : 0), sy + (tile.flip ? 10 : 0), TILE, TILE);
    }
  }
  ctx.globalAlpha = 1;
}

let waterGlintCanvas = null;
function waterGlintSprite() {
  if (waterGlintCanvas) return waterGlintCanvas;
  waterGlintCanvas = makeCanvas(80, 80);
  const g = waterGlintCanvas.getContext("2d");
  g.scale(2, 2);
  g.strokeStyle = "#e6f7fa";
  g.lineCap = "round";
  g.lineWidth = 1.2;
  for (const [x, y, w] of [[5, 10, 12], [20, 26, 14], [8, 33, 8]]) {
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + w / 2, y - 3, x + w, y);
    g.stroke();
  }
  return waterGlintCanvas;
}

function drawCloudShadows(cam, now) {
  if (prefersReducedMotion) return;
  const dot = softDot("#10222e");
  const span = 2400;
  ctx.globalAlpha = 0.11;
  for (let i = 0; i < 3; i += 1) {
    const size = 620 + i * 220;
    const worldX = (now / 1000) * (13 + i * 3) + i * 910;
    const worldY = (now / 1000) * 4 + i * 640;
    const x = (((worldX - cam.x) % span) + span) % span - size;
    const y = (((worldY - cam.y) % span) + span) % span - size;
    ctx.drawImage(dot, x, y, size * 1.7, size);
  }
  ctx.globalAlpha = 1;
}

function drawStructure(structure, cam, now, detail) {
  const sprite = buildingSprite(structure);
  const sx = atX(structure, cam);
  const sy = atY(structure, cam);
  ctx.drawImage(sprite.canvas, sx - sprite.padLeft, sy - sprite.padTop, sprite.w, sprite.h);

  if (sprite.sails) {
    // Mill sails turn slowly.
    const px = sx + sprite.sails.x;
    const py = sy + sprite.sails.y;
    const angle = prefersReducedMotion ? 0.4 : now / 1500;
    for (let i = 0; i < 4; i += 1) {
      const a = angle + (i / 4) * TAU;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      strokeLine(px, py, px + ca * 34, py + sa * 34, "#4f3a24", 2.4);
      const nx = -sa * 8;
      const ny = ca * 8;
      fillPolygon("#e8dcc0", px + ca * 8, py + sa * 8, px + ca * 34, py + sa * 34, px + ca * 34 + nx, py + sa * 34 + ny, px + ca * 8 + nx, py + sa * 8 + ny);
    }
    fillCircle(px, py, 3.4, "#3d2b1c");
  }
  if (sprite.forge) {
    const glow = 0.45 + torchFlicker(now, structure.x) * 0.35;
    ctx.globalAlpha = glow;
    ctx.drawImage(softDot("#ff9d48"), sx + sprite.forge.x - 26, sy + sprite.forge.y - 26, 52, 52);
    ctx.globalAlpha = 1;
    renderState.frameLights.push({ x: sx + sprite.forge.x, y: sy + sprite.forge.y + 6, r: 130, color: "#ff9a4d", a: glow });
    if (!prefersReducedMotion && Math.random() < 0.05) {
      addParticle({ type: "ember", color: "#ffb65a", pin: { x: structure.x, y: structure.y }, x: structure.x + sprite.forge.x, y: structure.y + sprite.forge.y, vx: (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 22, life: 0.9, size: 1.2 });
    }
  }
  // Chimney smoke drifts east with the clouds.
  if (detail > 0 && !prefersReducedMotion && Math.random() < 0.09) {
    for (const chimney of sprite.chimneys) {
      addParticle({ type: "smoke", color: "#d6d3cb", pin: { x: structure.x, y: structure.y }, x: structure.x + chimney.x, y: structure.y + chimney.y, vx: 7 + Math.random() * 6, vy: -15 - Math.random() * 7, life: 2 + Math.random(), size: 3.6, alpha: 0.42 });
    }
  }
  // Lit windows at dusk and after dark.
  const dark = ambientFor(worldClock).dark;
  if (dark > 0.18 && sprite.windows.length > 0) {
    const glow = clamp((dark - 0.18) * 2.4, 0, 1) * torchFlicker(now, structure.y);
    ctx.fillStyle = colorWithAlpha("#ffcf73", Math.round(glow * 100) / 100);
    for (const pane of sprite.windows) {
      ctx.fillRect(sx + pane.x + 0.5, sy + pane.y + 0.5, pane.w - 1, pane.h - 1);
      renderState.frameLights.push({ x: sx + pane.x + pane.w / 2, y: sy + pane.y + pane.h, r: 96, color: "#ffc877", a: 0.8 * glow });
    }
  }
  if (detail >= 2) {
    if (!structure.wall) renderState.overlays.push({ type: "label", text: structure.label || structure.kind, x: sx + structure.w / 2, y: sy + structure.h + 15 });
  }
}

function drawPen(pen, cam, detail = 2) {
  const x = atX(pen, cam);
  const y = atY(pen, cam);
  const rails = (y1) => {
    strokeLine(x, y1 - 7, x + pen.w, y1 - 7, "#8d6c43", 2);
    strokeLine(x, y1 - 2, x + pen.w, y1 - 2, "#7a5b36", 2);
  };
  rails(y);
  ctx.strokeStyle = "#7a5b36";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 4);
  ctx.lineTo(x, y + pen.h - 4);
  ctx.moveTo(x + pen.w, y - 4);
  ctx.lineTo(x + pen.w, y + pen.h - 4);
  ctx.stroke();
  rails(y + pen.h);
  if (detail < 1) return;
  ctx.fillStyle = "#5e4427";
  for (let px = 0; px <= pen.w; px += TILE) {
    ctx.fillRect(x + px - 2, y - 12, 4, 13);
    ctx.fillRect(x + px - 2, y + pen.h - 12, 4, 13);
  }
  for (let py = TILE; py < pen.h; py += TILE) {
    ctx.fillRect(x - 2, y + py - 12, 4, 13);
    ctx.fillRect(x + pen.w - 2, y + py - 12, 4, 13);
  }
}

function drawTree(tree, cam, now) {
  const sprite = tree.sprite;
  const sx = atX(tree, cam);
  const sy = atY(tree, cam);
  const skew = prefersReducedMotion ? 0 : Math.sin(now / 1300 + tree.phase) * tree.sway;
  if (skew === 0) {
    ctx.drawImage(sprite.canvas, sx - sprite.ax, sy - sprite.ay, sprite.w, sprite.h);
    return;
  }
  // Lean the canopy from the base of the trunk.
  ctx.save();
  ctx.transform(1, 0, skew, 1, -skew * sy, 0);
  ctx.drawImage(sprite.canvas, sx - sprite.ax, sy - sprite.ay, sprite.w, sprite.h);
  ctx.restore();
}

function renderWorld(now, delta, firstFrame) {
  const cam = camera();
  const detail = terrainDetailLevel();
  const actorDetail = actorDetailLevel();
  const vw = visibleWidth();
  const vh = visibleHeight();
  const frame = renderState.frame;

  ctx.fillStyle = "#4f7339";
  ctx.fillRect(-8, -8, vw + 16, vh + 16);
  drawChunksGround(cam, now, firstFrame);
  if (detail >= 1) drawWaterShimmer(cam, now);
  if (combatState) drawCombatGround(cam, now);
  else drawGrid(cam);

  // Everything standing on the ground is sorted by its base so that it occludes correctly.
  const drawables = renderState.drawables;
  drawables.length = 0;
  const treeSprites3d = detail >= 2 && !treesAreBaked();
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk) continue;
    for (const structure of chunk.structures) {
      if (structure.drawFrame === frame) continue;
      structure.drawFrame = frame;
      const box = turnedBox(structure);
      if (!boxInView(box, cam, 80, 60, 90)) continue;
      drawables.push({ kind: "structure", y: structure.y + structure.h, item: box });
    }
    for (const pen of chunk.pens || []) {
      if (pen.drawFrame === frame) continue;
      pen.drawFrame = frame;
      drawPen(turnedBox(pen), cam, detail);
    }
    for (const fence of chunk.lifeFences || []) {
      if (fence.drawFrame === frame) continue;
      fence.drawFrame = frame;
      const box = turnedBox(fence);
      if (!boxInView(box, cam, 40, 40, 40)) continue;
      if (detail > 0) drawFieldCrops(fence, cam, now);
      drawFieldFence(box, cam, detail);
    }
    // Animals can stray outside the chunk they belong to, so they're checked one by one.
    if (actorDetail > 0) {
      for (const animal of chunk.animals || []) {
        if (!animal.inCombat && actorOnScreen(animal, cam, TILE)) drawables.push({ kind: "animal", y: animal.y, item: animal });
      }
    }
    if (!chunkIsVisible(chunk, cam)) continue;
    for (const prop of chunk.lifeProps || []) {
      if (actorOnScreen(prop, cam, TILE * 2)) drawables.push({ kind: "prop", y: prop.y + (prop.kind === "seat" ? -6 : 4), item: prop });
    }
    for (const npc of chunk.npcs) {
      // Someone working at a tree stands in front of it.
      if (actorOnScreen(npc, cam)) drawables.push({ kind: "npc", y: npc.y + (npc.hwDepth ?? (npc.act === "fell" || npc.act === "plant" ? 18 : 0)), item: npc });
    }
    for (const hostile of chunk.hostiles || []) {
      if (!hostile.defeated && !hostile.inCombat && actorOnScreen(hostile, cam)) drawables.push({ kind: "hostile", y: hostile.y, item: hostile });
    }
    if (treeSprites3d) {
      for (const tree of chunkVisuals(chunk).trees) {
        if (atX(tree, cam) < -70 || atX(tree, cam) > vw + 70 || atY(tree, cam) < -10 || atY(tree, cam) > vh + 100) continue;
        drawables.push(tree);
      }
    }
  }
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk) continue;
    if (chunk.dungeon && actorOnScreen(chunk.dungeon, cam, TILE * 3)) drawables.push({ kind: "site", y: chunk.dungeon.y + 10, item: chunk.dungeon });
    for (const sign of chunk.signs || []) {
      if (actorOnScreen(sign, cam, TILE * 2)) drawables.push({ kind: "sign", y: sign.y + 12, item: sign });
    }
  }
  drawables.push({ kind: "player", y: player.y, item: player });
  if (typeof companionDrawables === "function") drawables.push(...companionDrawables(cam));
  for (const foe of combatDrawFoes()) drawables.push({ kind: "hostile", y: foe.y, item: foe });
  for (const site of skillSites) {
    if (site.mode === "world" && actorOnScreen(site, cam, TILE * 2)) drawables.push({ kind: "skillSite", y: site.y, item: site });
  }
  if (typeof storyDrawables === "function") drawables.push(...storyDrawables(cam));
  if (turnNow()) for (const entry of drawables) entry.depth = drawDepth(entry);
  drawables.sort(turnNow() ? (a, b) => a.depth - b.depth : (a, b) => a.y - b.y);
  drawBodies(cam);
  for (const entry of drawables) guardDraw(entry, () => drawTurned(entry.item?.person || entry.item, () => {
    switch (entry.kind) {
      case "tree": drawTree(entry, cam, now); break;
      case "structure": drawStructure(entry.item, cam, now, detail); break;
      case "npc": drawNpc(entry.item, cam, now, actorDetail); break;
      case "animal": drawAnimal(entry.item, cam, actorDetail); break;
      case "hostile": drawHostile(entry.item, cam, now, actorDetail); break;
      case "site": drawDungeonSite(entry.item, cam); break;
      case "sign": drawSignpost(entry.item, cam); break;
      case "player": drawPlayer(cam); break;
      case "companion": drawCompanion(entry.item, cam, now, actorDetail); break;
      case "skillSite": drawSkillSite(entry.item, cam, now); break;
      case "story": drawStory(entry.item, cam, now); break;
      case "prop": drawLifeProp(entry.item, cam, now, detail); break;
      default: break;
    }
  }));
  for (const objective of activeQuests) drawQuestObjective(objective, cam);
  if (typeof drawTestAreaLabels === "function") drawTestAreaLabels(cam);

  drawParticles(cam, false);
  drawCloudShadows(cam, now);

  const ambient = ambientFor(worldClock);
  if (ambient.dark > 0.32) {
    renderState.frameLights.push({ x: atX(player, cam), y: atY(player, cam), r: 170 * darkvisionRange(), color: "#ffd79b", a: 0.85 * torchFlicker(now) });
  }
  applyLighting(ambient.color, ambient.dark, now);
  drawWaryMarks(cam);
  drawVisionCones(cam, now);
  drawParticles(cam, true);
  emitAmbient(delta, cam);
  if (combatState) drawCombatTop(cam, now);
  drawSpellEffects(cam, now);
  drawOverlays(cam);
}

// If one thing can't be drawn, skip it and keep the rest of the scene.
const drawFaults = new Set();
function guardDraw(entry, draw) {
  const before = ctx.getTransform();
  try {
    draw();
  } catch (error) {
    const key = `${entry.kind}:${error?.message}`;
    if (!drawFaults.has(key)) {
      drawFaults.add(key);
      console.error(`Could not draw ${entry.kind}`, entry.item, error);
    }
    for (let i = 0; i < 12; i += 1) {
      const at = ctx.getTransform();
      if (at.a === before.a && at.b === before.b && at.d === before.d && at.e === before.e && at.f === before.f) break;
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
}

// Foes in the current fight that the scene wouldn't draw on its own.
function combatDrawFoes() {
  if (!combatState) return [];
  return combatState.foes.filter((foe) => !foe.defeated && !foe.npcRef && foe.inCombat);
}

function renderTavern(now, delta) {
  const cam = camera();
  const actorDetail = actorDetailLevel();
  ctx.fillStyle = "#1c1410";
  ctx.fillRect(-8, -8, visibleWidth() + 16, visibleHeight() + 16);
  ctx.drawImage(room ? roomInterior() : tavernInterior(), -cam.x, -cam.y, tavernSize.w * TILE, tavernSize.h * TILE);
  if (combatState) drawCombatGround(cam, now);
  else drawGrid(cam, "rgba(10,6,2,0.1)", "rgba(10,6,2,0.14)");

  if (room) {
    renderRoom(cam, now, delta, actorDetail);
    return;
  }
  // The hearth: fire, embers and the room's main light.
  const fireX = 13.1 * TILE - cam.x;
  const fireY = 1.96 * TILE - cam.y;
  drawFlame(fireX - 10, fireY, 0.9, now, 1);
  drawFlame(fireX + 9, fireY, 0.82, now, 4);
  drawFlame(fireX, fireY, 1.14, now, 7);
  if (!prefersReducedMotion && Math.random() < 0.14) {
    addParticle({ type: "ember", color: "#ffb65a", x: 13.1 * TILE + (Math.random() - 0.5) * 24, y: 1.8 * TILE, vx: (Math.random() - 0.5) * 16, vy: -26 - Math.random() * 18, life: 1.1, size: 1.3 });
  }
  renderState.frameLights.push({ x: fireX, y: fireY - 8, r: 280, color: "#ffa250", a: 0.9 * torchFlicker(now, 2) });

  const drawables = [
    { kind: "npc", y: tavernkeeper.y, item: tavernkeeper },
    { kind: "player", y: player.y, item: player },
    ...skillSites.filter((site) => site.mode === "tavern").map((site) => ({ kind: "skillSite", y: site.y, item: site })),
    ...tavernPatrons.map((patron) => ({ kind: "npc", y: patron.y, item: patron })),
    ...companionDrawables(cam),
    ...combatDrawFoes().map((foe) => ({ kind: "hostile", y: foe.y, item: foe })),
    ...tavernFurnitureSprites().map((item) => ({ kind: "furniture", y: item.sortY, item })),
  ];
  drawables.sort((a, b) => a.y - b.y);
  drawBodies(cam);
  for (const entry of drawables) guardDraw(entry, () => {
    if (entry.kind === "npc") drawNpc(entry.item, cam, now, actorDetail);
    else if (entry.kind === "player") drawPlayer(cam);
    else if (entry.kind === "companion") drawCompanion(entry.item, cam, now, actorDetail);
    else if (entry.kind === "skillSite") drawSkillSite(entry.item, cam, now);
    else if (entry.kind === "hostile") drawHostile(entry.item, cam, now, actorDetail);
    else ctx.drawImage(entry.item.canvas, atX(entry.item, cam), atY(entry.item, cam), entry.item.w, entry.item.h);
  });
  drawParticles(cam, false);

  // Lamps hang over each table; the bar keeps a lantern of its own.
  for (const [lx, ly, seed] of [[4, 5.6, 2], [9, 6.6, 5], [13, 5.6, 8], [8.5, 3, 11]]) {
    const px = lx * TILE - cam.x;
    const py = ly * TILE - cam.y;
    renderState.frameLights.push({ x: px, y: py, r: 190, color: "#ffc98a", a: 0.78 * torchFlicker(now, seed) });
  }
  renderState.frameLights.push({ x: 8 * TILE - cam.x, y: 11.7 * TILE - cam.y, r: 110, color: "#fff0c4", a: 0.9 });
  applyLighting("rgb(150,112,96)", 0.42, now);
  drawParticles(cam, true);
  emitAmbient(delta, cam);
  if (combatState) drawCombatTop(cam, now);
  drawSpellEffects(cam, now);
  drawOverlays(cam);
}

function renderDungeon(now, delta) {
  if (!dungeonState) return;
  const cam = camera();
  const actorDetail = actorDetailLevel();
  ctx.fillStyle = "#0d0b0a";
  ctx.fillRect(-8, -8, visibleWidth() + 16, visibleHeight() + 16);
  ctx.drawImage(dungeonInterior(), -cam.x, -cam.y, dungeonState.size.w * TILE, dungeonState.size.h * TILE);
  if (combatState) drawCombatGround(cam, now);
  else drawGrid(cam, "rgba(0,0,0,0.14)", "rgba(0,0,0,0.2)");

  const drawables = [
    { kind: "chest", y: dungeonState.chest.y + 12, item: dungeonState.chest },
    { kind: "player", y: player.y, item: player },
    ...skillSites.filter((site) => site.mode === "dungeon").map((site) => ({ kind: "skillSite", y: site.y, item: site })),
    ...dungeonState.braziers.map((brazier) => ({ kind: "brazier", y: brazier.y + 6, item: brazier })),
    ...dungeonState.hostiles.filter((hostile) => !hostile.defeated && !hostile.inCombat).map((hostile) => ({ kind: "hostile", y: hostile.y, item: hostile })),
    ...combatDrawFoes().map((foe) => ({ kind: "hostile", y: foe.y, item: foe })),
    ...(typeof companionDrawables === "function" ? companionDrawables(cam) : []),
  ];
  drawables.sort((a, b) => a.y - b.y);
  drawBodies(cam);
  for (const entry of drawables) guardDraw(entry, () => {
    if (entry.kind === "chest") drawDungeonChest(entry.item, cam);
    else if (entry.kind === "player") drawPlayer(cam);
    else if (entry.kind === "companion") drawCompanion(entry.item, cam, now, actorDetail);
    else if (entry.kind === "skillSite") drawSkillSite(entry.item, cam, now);
    else if (entry.kind === "hostile") drawHostile(entry.item, cam, now, actorDetail);
    else {
      const bx = atX(entry.item, cam);
      const by = atY(entry.item, cam);
      fillEllipse(bx, by + 8, 11, 4, "rgba(0,0,0,0.5)");
      ctx.fillStyle = "#39332e";
      ctx.fillRect(bx - 2.5, by - 3, 5, 11);
      ctx.fillStyle = "#544b43";
      ctx.beginPath();
      ctx.moveTo(bx - 10, by - 8);
      ctx.lineTo(bx + 10, by - 8);
      ctx.lineTo(bx + 6, by - 1);
      ctx.lineTo(bx - 6, by - 1);
      ctx.closePath();
      ctx.fill();
      drawFlame(bx, by - 7, 0.72, now, bx);
      renderState.frameLights.push({ x: bx, y: by - 10, r: 240, color: "#ffa257", a: torchFlicker(now, bx) });
      if (!prefersReducedMotion && Math.random() < 0.05) {
        addParticle({ type: "ember", color: "#ffb65a", x: entry.item.x, y: entry.item.y - 12, vx: (Math.random() - 0.5) * 16, vy: -24 - Math.random() * 16, life: 1, size: 1.2 });
      }
    }
  });
  drawParticles(cam, false);
  renderState.frameLights.push({ x: atX(player, cam), y: atY(player, cam) - 6, r: 215, color: "#ffd9a6", a: 0.92 * torchFlicker(now, 3) });
  const entrance = dungeonState.entrance;
  renderState.frameLights.push({ x: atX(entrance, cam), y: atY(entrance, cam) + 8, r: 130, color: "#a6d4ee", a: 0.8 });
  applyLighting("rgb(44,42,58)", 0.8, now);
  drawWaryMarks(cam);
  drawVisionCones(cam, now);
  drawParticles(cam, true);
  emitAmbient(delta, cam);
  if (combatState) drawCombatTop(cam, now);
  drawSpellEffects(cam, now);
  drawOverlays(cam);
}

function drawScreenEffects(now) {
  const vw = visibleWidth();
  const vh = visibleHeight();
  if (renderState.flash > 0) {
    ctx.globalAlpha = renderState.flash;
    ctx.fillStyle = renderState.flashColor;
    ctx.fillRect(-8, -8, vw + 16, vh + 16);
    ctx.globalAlpha = 1;
  }
  const irisAge = (now - renderState.irisStart) / 620;
  if (irisAge < 1) {
    const cam = camera();
    const cx = atX(player, cam);
    const cy = atY(player, cam);
    const t = clamp(irisAge, 0, 1);
    const eased = t * t * (3 - 2 * t);
    const radius = eased * Math.hypot(vw, vh);
    ctx.fillStyle = "#0a0806";
    ctx.beginPath();
    ctx.rect(-8, -8, vw + 16, vh + 16);
    ctx.arc(cx, cy, Math.max(0.1, radius), 0, TAU, true);
    ctx.fill();
  }
}

function render(now, delta = 0) {
  const scale = pixelScale();
  const firstFrame = renderState.frame === 0;
  renderState.frame += 1;
  renderState.frameLights.length = 0;
  renderState.overlays.length = 0;
  watchPlayerStats();
  updateParticles(delta);

  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.save();
  if (renderState.shake > 0) {
    ctx.translate((Math.random() - 0.5) * renderState.shake, (Math.random() - 0.5) * renderState.shake);
  }
  ctx.scale(cameraZoom, cameraZoom);
  if (gameMode === "tavern") renderTavern(now, delta);
  else if (gameMode === "dungeon") renderDungeon(now, delta);
  else renderWorld(now, delta, firstFrame);
  drawScreenEffects(now);
  ctx.restore();
}
