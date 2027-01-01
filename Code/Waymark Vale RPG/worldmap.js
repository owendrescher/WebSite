"use strict";
// The traveller's map, from the whole known world down to a single street. There is no
// picture behind it: at every zoom the ground is drawn from the same rules that build
// the world. It's worked out in square tiles, a few milliseconds a frame, coarse ones
// first, so there is always real ground to look at while the finer detail comes in.

const MAP_MAX_SCALE = 300;

const MAP_POI_GLYPHS = {
  dungeon: { color: "#7a2c24", shape: "skull" }, camp: { color: "#a8392a", shape: "tent" }, well: { color: "#2f5a78", shape: "dot" }, statue: { color: "#54504a", shape: "pillar" },
  shrine: { color: "#8a6a2a", shape: "pillar" }, stones: { color: "#54504a", shape: "pillar" }, graveyard: { color: "#4a4440", shape: "cross" }, tower: { color: "#54504a", shape: "tower" },
  wreck: { color: "#6a4a2a", shape: "dot" }, hut: { color: "#5f4a2a", shape: "tent" }, farm: { color: "#6a5a2a", shape: "tent" }, watchtower: { color: "#54402a", shape: "tower" },
  fairy: { color: "#7a4a8a", shape: "dot" }, bones: { color: "#6e6a58", shape: "cross" }, cairn: { color: "#5a5850", shape: "dot" }, hive: { color: "#a8782a", shape: "dot" }, blind: { color: "#4f5a30", shape: "dot" },
};

// Pixels per chunk (120 ft) for each of the map's three views.
const MAP_VIEWS = [["world", 0], ["region", 16], ["local", 130]];

// How finely the ground is sampled at each zoom, coarse to fine. A tile of ground is
// `span` chunks across, and always 96 samples. The coarse levels average several looks
// at the ground per sample (`sub` each way), so nothing sparkles. The first level covers
// the whole world and is never thrown away.
const MAP_DETAIL = [
  { from: 0, samples: 1, span: 96, sub: 2 }, { from: 2.2, samples: 2, span: 48, sub: 2 }, { from: 4.4, samples: 4, span: 24, sub: 2, looks: 2 },
  { from: 9, samples: 6, span: 16 }, { from: 20, samples: 12, span: 8 }, { from: 44, samples: 24, span: 4 },
];
const MAP_DETAIL_KEEP = 900;
const MAP_FADE_MS = 220;
const MAP_DEEP = [84, 134, 168];
const MAP_SHOAL = [152, 200, 206];

const MAP_GROUND = {
  grass: "#a9bb7c", grass2: "#a5b878", meadow: "#aebe80", flower: "#b2bd80", field: "#cdbb6c", orchard: "#9fb566", garden: "#94ad63",
  path: "#c69a5c", plaza: "#cbb58a", dirt: "#b3b07a", yard: "#c3ab7c", bridgeH: "#8f643f", bridgeV: "#8f643f",
  tree: "#5f8650", pine: "#58806a", snowpine: "#9db3ae", autumn: "#b9783c", jungle: "#3f7a4b", junglefloor: "#6d9a5c", palm: "#a2ab5a", acacia: "#a39c4c", cactus: "#a9a860", deadtree: "#92896a",
  marsh: "#86a287", mud: "#94835f", shallow: "#8fbccb", water: "#6399b4", ice: "#cfe4ec", snow: "#eef3f4", tundra: "#b7bfa0", heather: "#a78d9b", grave: "#a3a58a",
  sand: "#e4d197", dune: "#e9d08c", redsand: "#d49b66", cracked: "#cdb489", savanna: "#d3c070", steppe: "#c9bf7c", scrub: "#cbb880",
  stone: "#8f8b82", rock: "#a29d90", scree: "#a8a294", snowrock: "#bac3c8", redrock: "#a9603c", basalt: "#55504c", lava: "#dd6a2c", ash: "#8a827a",
};

const MAP_BUILDING_NOTES = {
  Tavern: "Inn: rest, rumors and work", Store: "Buys and sells goods", Forge: "Weapons and armor", Apothecary: "Potions and remedies", Shrine: "Blessings",
  Fletcher: "Bows and arrows", Bakery: "Food", Stable: "Horses", Tannery: "Buys hides", Mill: "Grain", Workshop: "Craftwork",
};
const MAP_BUILDING_MARKS = { Tavern: ["I", "#8a3a20"], Store: ["S", "#2f5a78"], Forge: ["F", "#4a4440"], Apothecary: ["A", "#3f6a35"], Shrine: ["+", "#8a6a2a"], Fletcher: ["B", "#5f4a2a"] };

const worldMap = {
  open: false,
  centerX: 0,
  centerY: 0,
  scale: 16,
  dirty: true,
  drag: null,
  hover: null,
  markers: [],
  frame: 0,
  glide: null,
  selected: null,
  layers: { places: true, finds: true, quests: true, danger: false },
};

const mapDetail = { tiles: new Map(), wanted: [], job: null, clock: 0 };

let worldMapOpen = false;

function mapElements() {
  return { panel: document.getElementById("mapPanel"), canvas: document.getElementById("mapCanvas"), status: document.getElementById("mapStatus") };
}

function mapPlayerSpot() {
  if (gameMode === "world") return { x: player.x, y: player.y };
  return worldReturnPosition || { x: player.x, y: player.y };
}

function openWorldMap() {
  if (combatState || characterUiOpen || minigame || worldMapOpen) return;
  toggleInventoryPanel(false);
  closeNpc();
  closeSkillSite();
  closeQuestPanel();
  worldMap.glide = null;
  const spot = mapPlayerSpot();
  worldMap.centerX = spot.x;
  worldMap.centerY = spot.y;
  worldMapOpen = true;
  worldMap.open = true;
  worldMap.dirty = true;
  mapElements().panel.classList.remove("hidden");
  fillMapPlaces();
  if (typeof warmCaravans === "function") warmCaravans();
  renderMapCard();
  worldMap.scale = clamp(worldMap.scale, mapMinScale(), MAP_MAX_SCALE);
  requestAnimationFrame(worldMapFrame);
}

function closeWorldMap() {
  worldMapOpen = false;
  worldMap.open = false;
  worldMap.drag = null;
  mapElements().panel.classList.add("hidden");
  if (typeof mapWasClosed === "function") mapWasClosed();
}

function toggleWorldMap() {
  if (worldMapOpen) closeWorldMap();
  else openWorldMap();
}

// The smallest scale shows the whole world, and no further.
function mapMinScale() {
  const element = mapElements().canvas;
  const width = element.clientWidth || window.innerWidth;
  const height = element.clientHeight || window.innerHeight;
  return Math.min(width / WORLD_W, height / WORLD_H) * 0.92;
}

function clampMapCenter() {
  const extent = worldExtents();
  worldMap.centerX = clamp(worldMap.centerX, extent.left, extent.right);
  worldMap.centerY = clamp(worldMap.centerY, extent.top, extent.bottom);
}

// ------------------------------------------------------------------ Getting ahead

// After loading, the whole world is drawn coarsely in the background, then the country
// around you in more detail, so that the map is ready when it's first opened.
function warmWorldMap() {
  const seed = worldSeed;
  const spot = mapPlayerSpot();
  queueMapTiles(MAP_DETAIL[0], worldExtents(), spot.x, spot.y);
  for (const [level, reach] of [[1, 150], [2, 70], [3, 40]]) {
    const away = reach * CHUNK_SIZE;
    queueMapTiles(MAP_DETAIL[level], { left: spot.x - away, right: spot.x + away, top: spot.y - away, bottom: spot.y + away }, spot.x, spot.y);
  }
  // Only in the gaps between frames, so walking about just after loading stays smooth.
  const idle = window.requestIdleCallback ? (run) => requestIdleCallback(run, { timeout: 400 }) : (run) => setTimeout(run, 40);
  const work = (gap) => {
    if (worldSeed !== seed) return;
    if (!worldMapOpen) {
      paintMapDetail(gap?.timeRemaining && !gap.didTimeout ? clamp(gap.timeRemaining() - 2, 1, 8) : 2);
      if (!mapDetail.wanted.length && !mapDetail.job) {
        if (typeof warmCaravans === "function") warmCaravans();
        return;
      }
    }
    idle(work);
  };
  setTimeout(() => idle(work), 200);
}

function mapTileKey(level, i, j) {
  return `${worldSeed}:${level.samples}:${i},${j}`;
}

function queueMapTiles(level, box, nearX, nearY) {
  const span = level.span * CHUNK_SIZE;
  const extent = worldExtents();
  const missing = [];
  for (let j = Math.floor(Math.max(box.top, extent.top) / span); j <= Math.floor(Math.min(box.bottom, extent.bottom - 1) / span); j += 1) {
    for (let i = Math.floor(Math.max(box.left, extent.left) / span); i <= Math.floor(Math.min(box.right, extent.right - 1) / span); i += 1) {
      const key = mapTileKey(level, i, j);
      if (!mapDetail.tiles.has(key)) missing.push({ key, level, i, j, away: Math.hypot((i + 0.5) * span - nearX, (j + 0.5) * span - nearY) });
    }
  }
  mapDetail.wanted.push(...missing.sort((a, b) => a.away - b.away));
}

// ------------------------------------------------------------------ The frame

function worldMapFrame() {
  if (!worldMapOpen) return;
  worldMap.frame += 1;
  // Opened before the world has been roughed in: hurry, so there's a whole map at once.
  const roughed = mapDetail.job?.keep || mapDetail.wanted[0]?.level === MAP_DETAIL[0];
  if (paintMapDetail(roughed ? 40 : 12)) worldMap.dirty = true;
  stepMapGlide();
  if (typeof stepRide === "function") stepRide();
  // Otherwise only the marker's slow pulse needs a redraw.
  if (worldMapOpen && (worldMap.dirty || worldMap.frame % 20 === 0)) drawWorldMap();
  requestAnimationFrame(worldMapFrame);
}

// ------------------------------------------------------------------ The ground

function mapGroundRgb(terrain) {
  mapGroundRgb.cache ||= {};
  return (mapGroundRgb.cache[terrain] ||= (() => {
    const value = parseInt((MAP_GROUND[terrain] || MAP_GROUND.grass).slice(1), 16);
    return [value >> 16, (value >> 8) & 255, value & 255];
  })());
}

function seaColor(h, out) {
  const depth = clamp(-h * 2.6, 0, 1);
  for (let k = 0; k < 3; k += 1) out[k] += MAP_SHOAL[k] + (MAP_DEEP[k] - MAP_SHOAL[k]) * depth;
}

// From afar only the lie of the land matters: no streets, roads or streams.
function countryTileAt(x, y, random) {
  const sea = seaBandAt(x, y);
  if (sea === "beach") return "sand";
  return sea || biomeTileAt(x, y, random, noiseKey("terrain:patch"), noiseKey("terrain:vein"));
}

function* paintGroundTile(level, i, j) {
  const size = level.samples * level.span;
  const element = makeCanvas(size, size);
  const g = element.getContext("2d");
  const row = g.createImageData(size, 1);
  const step = CHUNK_SIZE / level.samples;
  const left = i * level.span * CHUNK_SIZE;
  const top = j * level.span * CHUNK_SIZE;
  const seed = noiseKey("tile-detail");
  const sub = level.sub || 1;
  const slope = CHUNK_SIZE * 1.5;
  const sum = [0, 0, 0];
  for (let v = 0; v < size; v += 1) {
    for (let u = 0; u < size; u += 1) {
      const x = left + (u + 0.5) * step;
      const y = top + (v + 0.5) * step;
      const h = landHeightAt(x, y);
      sum[0] = sum[1] = sum[2] = 0;
      let looks = 1;
      if (h < -0.045) {
        seaColor(h, sum);
      } else {
        looks = level.looks || sub * sub; // two looks go corner to corner
        for (let look = 0; look < looks; look += 1) {
          const across = level.looks ? look : look % sub;
          const down = level.looks ? look : Math.floor(look / sub);
          const gx = Math.floor((left + (u + (across + 0.5) / sub) * step) / TILE);
          const gy = Math.floor((top + (v + (down + 0.5) / sub) * step) / TILE);
          const wx = (gx + 0.5) * TILE;
          const wy = (gy + 0.5) * TILE;
          const random = latticeHash(gx, gy, seed) / 4294967295;
          const terrain = level.sub ? countryTileAt(wx, wy, random) : baseTerrain(wx, wy, random);
          if (terrain === "water" && h < 0.012) {
            seaColor(Math.min(h, 0), sum);
          } else {
            const color = mapGroundRgb(terrain);
            sum[0] += color[0];
            sum[1] += color[1];
            sum[2] += color[2];
          }
        }
        // Light from the north-west picks out the shape of the hills.
        const relief = h > 0 ? clamp((h - Math.max(0, landHeightAt(x - slope, y - slope))) * 260, -52, 34) * looks : 0;
        sum[0] += relief;
        sum[1] += relief;
        sum[2] += relief;
      }
      const at = u * 4;
      row.data[at] = sum[0] / looks;
      row.data[at + 1] = sum[1] / looks;
      row.data[at + 2] = sum[2] / looks;
      row.data[at + 3] = 255;
    }
    g.putImageData(row, 0, v);
    yield null;
  }
  return element;
}

// Works through what the view is missing. Returns true when something new is ready.
function paintMapDetail(budgetMs) {
  const started = performance.now();
  let fresh = false;
  while (performance.now() - started < budgetMs) {
    if (!mapDetail.job) {
      const next = mapDetail.wanted.shift();
      if (!next) break;
      if (mapDetail.tiles.has(next.key)) continue;
      mapDetail.job = { key: next.key, keep: next.level === MAP_DETAIL[0], steps: paintGroundTile(next.level, next.i, next.j) };
    }
    const step = mapDetail.job.steps.next();
    if (!step.done) continue;
    mapDetail.tiles.set(mapDetail.job.key, { image: step.value, used: mapDetail.clock, born: worldMapOpen ? performance.now() : 0, keep: mapDetail.job.keep });
    mapDetail.job = null;
    fresh = true;
  }
  if (mapDetail.tiles.size > MAP_DETAIL_KEEP) {
    const oldest = [...mapDetail.tiles].filter(([, tile]) => !tile.keep).sort((a, b) => a[1].used - b[1].used).slice(0, MAP_DETAIL_KEEP / 4);
    for (const [key] of oldest) mapDetail.tiles.delete(key);
  }
  return fresh;
}

function drawMapGround(g, view) {
  const { scale, width, height, worldLeft, worldTop, pxPerWorld } = view;
  mapDetail.clock += 1;
  mapDetail.wanted = [];
  const now = performance.now();
  const box = { left: worldLeft, top: worldTop, right: worldLeft + width / pxPerWorld, bottom: worldTop + height / pxPerWorld };
  queueMapTiles(MAP_DETAIL[0], worldExtents(), worldMap.centerX, worldMap.centerY);
  // Coarse ground first and finer over it, so there's never a hole.
  for (const level of MAP_DETAIL) {
    if (scale < level.from) break;
    if (level !== MAP_DETAIL[0]) queueMapTiles(level, box, worldMap.centerX, worldMap.centerY);
    const span = level.span * CHUNK_SIZE;
    g.imageSmoothingEnabled = !(level.samples === 24 && scale / level.samples >= 3);
    for (let j = Math.floor(box.top / span); j <= Math.floor(box.bottom / span); j += 1) {
      for (let i = Math.floor(box.left / span); i <= Math.floor(box.right / span); i += 1) {
        const tile = mapDetail.tiles.get(mapTileKey(level, i, j));
        if (!tile) continue;
        tile.used = mapDetail.clock;
        const x = Math.floor((i * span - worldLeft) * pxPerWorld);
        const y = Math.floor((j * span - worldTop) * pxPerWorld);
        const right = Math.floor(((i + 1) * span - worldLeft) * pxPerWorld);
        const bottom = Math.floor(((j + 1) * span - worldTop) * pxPerWorld);
        const shown = clamp((now - tile.born) / MAP_FADE_MS, 0, 1);
        if (shown < 1) worldMap.fading = true;
        g.globalAlpha = shown;
        g.drawImage(tile.image, x, y, right - x, bottom - y);
      }
    }
    g.globalAlpha = 1;
  }
  g.imageSmoothingEnabled = true;
}

// Lines that run across the world are kept as ready-made paths, measured in chunks, and
// drawn by moving the paper under them.
const mapPaths = { seed: null };

function getMapPaths() {
  if (mapPaths.seed === worldSeed) return mapPaths;
  const at = (value) => value / CHUNK_SIZE;
  const roads = new Path2D();
  for (const route of getWorldNet().routes) {
    route.segments.forEach((segment, index) => {
      if (index === 0) roads.moveTo(at(segment.x1), at(segment.y1));
      roads.lineTo(at(segment.x2), at(segment.y2));
    });
  }
  const trace = (path, points) => points.forEach((point, k) => (k ? path.lineTo(at(point.x), at(point.y)) : path.moveTo(at(point.x), at(point.y))));
  const rivers = new Path2D();
  const streams = new Path2D();
  const land = getContinent();
  const ashore = (points) => points.filter((point) => landHeightAt(point.x, point.y) > -0.002);
  for (const river of land.rivers) trace(rivers, ashore(river.points));
  for (const stream of land.streams) trace(streams, ashore(stream.points));
  for (const lake of land.lakes) {
    rivers.moveTo(at(lake.x + lake.r * 0.5), at(lake.y));
    rivers.arc(at(lake.x), at(lake.y), at(lake.r * 0.5), 0, TAU);
  }
  return Object.assign(mapPaths, { seed: worldSeed, roads, rivers, streams });
}

function strokeMapPath(g, view, path, color, px, dash = null) {
  g.save();
  g.translate(-view.worldLeft * view.pxPerWorld, -view.worldTop * view.pxPerWorld);
  g.scale(view.scale, view.scale);
  g.lineCap = dash ? "butt" : "round";
  g.lineJoin = "round";
  g.strokeStyle = color;
  g.lineWidth = px / view.scale;
  if (dash) g.setLineDash(dash.map((length) => length / view.scale));
  g.stroke(path);
  g.restore();
}

// Roads and rivers are too thin to survive coarse sampling, so they're inked over the ground.
function drawMapRoads(g, view) {
  const { scale } = view;
  const paths = getMapPaths();
  if (scale < 20) {
    if (scale >= 3) strokeMapPath(g, view, paths.streams, "rgba(86,142,172,0.8)", clamp(scale * 0.09, 0.6, 1.6));
    strokeMapPath(g, view, paths.rivers, "#4f8aac", clamp(scale * 0.24, 0.9, 3.4));
  }
  if (scale >= 60) return;
  if (scale < 8) {
    strokeMapPath(g, view, paths.roads, "rgba(96,62,28,0.72)", clamp(scale * 0.3, 0.5, 1.5));
  } else {
    strokeMapPath(g, view, paths.roads, "rgba(84,56,26,0.75)", Math.max(2.6, scale * 0.1));
    strokeMapPath(g, view, paths.roads, "#e2bd7e", Math.max(1.2, scale * 0.06));
  }
}

function mapText(g, text, x, y, font, fill, halo = "rgba(244,234,204,0.88)") {
  g.font = font;
  g.lineJoin = "round";
  g.lineWidth = 3.2;
  g.strokeStyle = halo;
  g.strokeText(text, x, y);
  g.fillStyle = fill;
  g.fillText(text, x, y);
}

// Takes a spot for a label if nothing is written there yet.
function claimLabel(taken, x, y, half, tall = 14) {
  if (taken.some((box) => Math.abs(box.x - x) < box.half + half && Math.abs(box.y - y) < tall)) return false;
  taken.push({ x, y, half });
  return true;
}

// Every building, true to size, with the useful ones marked and then named.
function drawMapBuildings(g, view, markers, taken) {
  const { scale, width, height, pxPerWorld, toScreen, worldLeft, worldTop } = view;
  if (scale < 20) return;
  const right = worldLeft + width / pxPerWorld;
  const bottom = worldTop + height / pxPerWorld;
  const list = [];
  for (const settlement of getWorldNet().list) {
    const reach = (settlement.radius + 6) * TILE;
    if (settlement.x + reach < worldLeft || settlement.x - reach > right || settlement.y + reach < worldTop || settlement.y - reach > bottom) continue;
    list.push(...settlementModel(settlement).buildings);
  }
  // Lone buildings by the road show once you've been near enough for them to exist.
  for (const chunk of chunks.values()) {
    for (const structure of chunk.structures) if (!structure.workforce && !list.includes(structure)) list.push(structure);
  }
  const named = [];
  for (const b of list) {
    const [x, y] = toScreen(b.x, b.y);
    const w = b.w * pxPerWorld;
    const h = b.h * pxPerWorld;
    if (x + w < -20 || y + h < -20 || x > width + 20 || y > height + 20) continue;
    g.fillStyle = b.palette?.roof || "#6a4a38";
    g.fillRect(x, y, w, h);
    g.strokeStyle = "rgba(40,24,10,0.85)";
    g.lineWidth = scale >= 90 ? 1.4 : 0.8;
    g.strokeRect(x, y, w, h);
    if (scale >= 60) {
      g.beginPath();
      if (w >= h) { g.moveTo(x + 2, y + h / 2); g.lineTo(x + w - 2, y + h / 2); }
      else { g.moveTo(x + w / 2, y + 2); g.lineTo(x + w / 2, y + h - 2); }
      g.strokeStyle = "rgba(255,240,205,0.4)";
      g.stroke();
    }
    named.push({ b, x: x + w / 2, y: y + h / 2, h });
  }
  named.sort((a, b) => (MAP_BUILDING_MARKS[b.b.kind] ? 1 : 0) - (MAP_BUILDING_MARKS[a.b.kind] ? 1 : 0));
  for (const { b, x, y, h } of named) {
    const mark = MAP_BUILDING_MARKS[b.kind];
    if (scale >= 44 && mark) {
      g.fillStyle = mark[1];
      g.strokeStyle = "#f6ebc8";
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(x, y, 8, 0, TAU);
      g.fill();
      g.stroke();
      g.fillStyle = "#fff6dc";
      g.font = `700 11px ${SERIF}`;
      g.fillText(mark[0], x, y + 4);
    }
    const name = b.label || b.kind;
    if (scale >= 44) markers.push({ x, y, name, note: MAP_BUILDING_NOTES[b.kind] || b.kind, wx: b.entryX ?? b.x + b.w / 2, wy: b.entryY ?? b.y + b.h + TILE / 2 });
    if (scale < (mark ? 80 : 150)) continue;
    g.font = `600 11px ${SERIF}`;
    const labelY = y + Math.max(h / 2, 8) + 11;
    if (claimLabel(taken, x, labelY, g.measureText(name).width / 2 + 3, 12)) mapText(g, name, x, labelY, `600 11px ${SERIF}`, "#2c1d0c");
  }
}

// The country names, large and faint, when you're looking at the whole land.
function drawMapRegions(g, view, taken) {
  if (view.scale < 2.2 || view.scale >= 8) return;
  const known = new Set(MAP_LABELS.map((label) => label.text));
  g.save();
  if ("letterSpacing" in g) g.letterSpacing = "2px";
  for (const [name, u, v] of REGIONS) {
    if (known.has(name)) continue;
    const [x, y] = view.toScreen(uToWorld(u), vToWorld(v));
    if (x < -100 || y < -20 || x > view.width + 100 || y > view.height + 20) continue;
    const text = name.replace(/^The /, "").toUpperCase();
    const font = `700 ${Math.round(clamp(view.scale * 2.6, 10, 17))}px ${SERIF}`;
    g.font = font;
    const half = g.measureText(text).width / 2 + 4;
    // Slide up or down a little to miss the town names; leave it off if it can't.
    const free = [-16, -30, 14, -44, 28, 42].find((dy) => claimLabel(taken, x, y + dy, half));
    if (free === undefined) continue;
    mapText(g, text, x, y + free, font, "rgba(66,40,14,0.62)", "rgba(244,234,204,0.35)");
  }
  g.restore();
}

// The land itself, tinted by how dangerous it is.
const MAP_DANGER_COLORS = [null, [201, 162, 39], [217, 131, 43], [196, 72, 47], [106, 20, 48]];
let dangerTint = null;

function drawMapDanger(g, view) {
  if (!dangerTint) {
    dangerTint = makeCanvas(RASTER_W, RASTER_H);
    const tint = dangerTint.getContext("2d");
    const pixels = tint.createImageData(RASTER_W, RASTER_H);
    const { height } = getContinent();
    for (let j = 0; j < RASTER_H; j += 1) for (let i = 0; i < RASTER_W; i += 1) {
      const index = rasterIndex(i, j);
      if (height[index] < 0) continue;
      const color = MAP_DANGER_COLORS[Math.floor(dangerTierAt(frameToWorldX(WORLD_X0 + (i + 0.5) * CONT_CELL), frameToWorldY(WORLD_Y0 + (j + 0.5) * CONT_CELL)) / 2)];
      if (color) pixels.data.set([...color, 118], index * 4);
    }
    tint.putImageData(pixels, 0, 0);
  }
  const extent = worldExtents();
  const [x, y] = view.toScreen(extent.left, extent.top);
  g.imageSmoothingEnabled = true;
  g.drawImage(dangerTint, x, y, WORLD_W * view.scale, WORLD_H * view.scale);
}

// The names of whole lands and oceans, for the widest views.
function drawMapLands(g, view, taken) {
  if (view.scale >= 4.4) return;
  g.save();
  const lands = [{ name: CONTINENT_NAME, px: CONT_W * 0.5, py: CONT_H * 0.56 }, ...ISLE_LANDS.map((land) => ({ name: land.name, px: land.x + land.w * 0.5, py: land.y + land.h * land.labelV }))];
  const size = Math.round(clamp(view.scale * 13, 14, 30));
  if ("letterSpacing" in g) g.letterSpacing = "3px";
  for (const { name, px, py } of lands) {
    const [x, y] = view.toScreen(frameToWorldX(px), frameToWorldY(py));
    const font = `700 ${size}px ${SERIF}`;
    g.font = font;
    const text = name.toUpperCase();
    if (claimLabel(taken, x, y, g.measureText(text).width / 2 + 4, size)) mapText(g, text, x, y, font, "rgba(58,32,10,0.86)", "rgba(246,236,206,0.72)");
  }
  if ("letterSpacing" in g) g.letterSpacing = "1px";
  for (const label of OCEAN_LABELS) {
    const [x, y] = view.toScreen(frameToWorldX(label.x), frameToWorldY(label.y));
    const font = `italic 600 ${Math.round(size * 0.8)}px ${SERIF}`;
    g.font = font;
    if (claimLabel(taken, x, y, g.measureText(label.text).width / 2 + 4, size)) mapText(g, label.text, x, y, font, "#24506e", "rgba(190,220,232,0.5)");
  }
  g.restore();
}

function drawMapScaleBar(g, view) {
  const feetPx = (TILE / GRID_FEET) * view.pxPerWorld;
  const lengths = [25, 50, 100, 250, 500, 1000, 2640, 5280, 10560, 26400];
  const feet = lengths.filter((value) => value * feetPx <= 150).pop() || 25;
  const length = feet * feetPx;
  const x = view.width - 34 - length;
  const y = view.height - 62;
  g.fillStyle = "rgba(244,232,198,0.82)";
  g.fillRect(x - 10, y - 18, length + 20, 28);
  g.strokeStyle = "#2c1d0c";
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x, y - 3);
  g.lineTo(x, y + 3);
  g.lineTo(x + length, y + 3);
  g.lineTo(x + length, y - 3);
  g.stroke();
  g.fillStyle = "#2c1d0c";
  g.font = `600 11px ${SERIF}`;
  g.fillText(feet >= 2640 ? `${feet / 5280} mi` : `${feet} ft`, x + length / 2, y - 5);
}

function drawMapFlag(g, x, y) {
  g.strokeStyle = "#2c1d0c";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y - 24);
  g.stroke();
  g.fillStyle = "#2f7fb8";
  g.strokeStyle = "#f6ebc8";
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(x, y - 24);
  g.lineTo(x + 16, y - 18);
  g.lineTo(x, y - 12);
  g.closePath();
  g.fill();
  g.stroke();
}

const MAP_RANK_ORDER = { city: 0, town: 1, village: 2, hamlet: 3 };

function drawWorldMap() {
  const { canvas: element, status } = mapElements();
  const width = element.clientWidth;
  const height = element.clientHeight;
  if (!width || !height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (element.width !== Math.round(width * dpr) || element.height !== Math.round(height * dpr)) {
    element.width = Math.round(width * dpr);
    element.height = Math.round(height * dpr);
  }
  const g = element.getContext("2d", { alpha: false });
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = `rgb(${MAP_DEEP.join()})`;
  g.fillRect(0, 0, width, height);

  worldMap.scale = clamp(worldMap.scale, mapMinScale(), MAP_MAX_SCALE);
  clampMapCenter();
  const scale = worldMap.scale;
  const pxPerWorld = scale / CHUNK_SIZE;
  const worldLeft = worldMap.centerX - width / 2 / pxPerWorld;
  const worldTop = worldMap.centerY - height / 2 / pxPerWorld;
  const toScreen = (x, y) => [(x - worldLeft) * pxPerWorld, (y - worldTop) * pxPerWorld];

  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = worldMap.drag ? "low" : "medium";
  const markers = [];
  const taken = [];
  const landNames = [];
  const view = { scale, width, height, worldLeft, worldTop, pxPerWorld, toScreen };
  g.textAlign = "center";
  worldMap.fading = false;
  drawMapGround(g, view);
  drawMapRoads(g, view);
  if (worldMap.layers.danger) drawMapDanger(g, view);
  drawMapBuildings(g, view, markers, taken);
  if (typeof drawMapCaravans === "function") drawMapCaravans(g, view, markers);
  drawMapLands(g, view, taken);
  // Names of the land and water, underneath everything else.
  if (scale >= 2.2 && scale < 40) for (const label of MAP_LABELS) {
    const [sx, sy] = toScreen(uToWorld(label.u), vToWorld(label.v));
    if (sx < -120 || sy < -30 || sx > width + 120 || sy > height + 30) continue;
    g.font = `italic ${label.kind === "water" ? "600 15px" : "600 13px"} ${SERIF}`;
    g.lineJoin = "round";
    g.lineWidth = 3;
    g.strokeStyle = label.kind === "land" ? "rgba(240,228,190,0.6)" : "rgba(200,226,236,0.55)";
    g.strokeText(label.text, sx, sy);
    g.fillStyle = label.kind === "land" ? "#4a3a26" : "#1f4a66";
    g.fillText(label.text, sx, sy);
    landNames.push({ x: sx, y: sy, half: g.measureText(label.text).width / 2 + 3 });
  }

  // Places you have found or been told about.
  if (worldMap.layers.finds) for (const [id, seen] of Object.entries(worldMemory.seen || {})) {
    const [sx, sy] = toScreen(seen.x, seen.y);
    if (sx < -20 || sy < -20 || sx > width + 20 || sy > height + 20) continue;
    if (scale < 5 && seen.k !== "dungeon" && seen.k !== "camp") continue;
    const cleared = !!worldMemory.sites[id];
    drawMapGlyph(g, sx, sy, seen.k, cleared);
    markers.push({ x: sx, y: sy, name: seen.n || POI_LABELS[seen.k] || "Dungeon", note: seen.k === "dungeon" ? "Dungeon" : cleared ? "Explored" : "Unexplored", wx: seen.x, wy: seen.y });
    if (scale >= 24 && seen.n) {
      g.font = `600 11px ${SERIF}`;
      if (claimLabel(taken, sx, sy + 19, g.measureText(seen.n).width / 2 + 3, 12)) mapText(g, seen.n, sx, sy + 19, `600 11px ${SERIF}`, "#5a241a");
    }
  }

  // Settlements, biggest first so that their names win any argument over space.
  const places = [];
  if (worldMap.layers.places) for (const settlement of getWorldNet().list) {
    if (settlement.rank === "hamlet" && scale < 6) continue;
    if (settlement.rank === "village" && scale < 3.6) continue;
    if (settlement.rank === "town" && scale < 1.9) continue;
    const [sx, sy] = toScreen(settlement.x, settlement.y);
    if (sx < -60 || sy < -30 || sx > width + 60 || sy > height + 30) continue;
    places.push({ settlement, sx, sy });
  }
  places.sort((a, b) => (b.settlement.vale ? 1 : 0) - (a.settlement.vale ? 1 : 0) || MAP_RANK_ORDER[a.settlement.rank] - MAP_RANK_ORDER[b.settlement.rank]);
  for (const { settlement, sx, sy } of places) {
    const { rank, name, vale } = settlement;
    const shrink = scale < 3.2 ? 0.68 : scale < 5 ? 0.85 : 1;
    const size = ({ hamlet: 2.6, village: 3.2, town: 4.6, city: 6.4 }[rank] || 3) * shrink;
    // Up close the houses speak for themselves; only the name is written over them.
    if (scale < 20) drawMapSettlement(g, sx, sy, rank, size);
    if (scale < 44) markers.push({ x: sx, y: sy, name, note: RANK_LABELS[rank] || rank, wx: settlement.x, wy: settlement.y, settlement });
    const wanted = vale || (rank === "city" && scale >= 1.1) || (rank === "town" && scale >= 2.8) || (rank === "village" && scale >= 8) || scale >= 13;
    if (!wanted) continue;
    const close = scale >= 20;
    g.font = close ? `700 ${scale >= 80 ? 22 : 17}px ${SERIF}` : `${rank === "city" || vale ? "700 14px" : rank === "town" ? "700 12px" : "600 11px"} ${SERIF}`;
    const half = g.measureText(name).width / 2 + 3;
    const labelY = close ? sy - Math.min(settlement.radius * TILE * pxPerWorld + 12, height * 0.36) : sy + size + 12;
    if (!claimLabel(taken, sx, labelY, half)) continue;
    g.lineJoin = "round";
    g.lineWidth = 3;
    g.strokeStyle = "rgba(240,228,190,0.85)";
    g.strokeText(name, sx, labelY);
    g.fillStyle = "#2c1d0c";
    g.fillText(name, sx, labelY);
  }

  // Quests
  if (worldMap.layers.quests) for (const objective of activeQuests || []) {
    if (objective.completed) continue;
    const [sx, sy] = toScreen(objective.x, objective.y);
    const cx = clamp(sx, 16, width - 16);
    const cy = clamp(sy, 16, height - 16);
    const clampedOff = cx !== sx || cy !== sy;
    g.fillStyle = "#f1b53c";
    g.strokeStyle = "#3a2408";
    g.lineWidth = 1.6;
    g.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const radius = i % 2 ? 3.6 : 8.4;
      const px = cx + Math.cos(angle) * radius;
      const py = cy + Math.sin(angle) * radius;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.globalAlpha = clampedOff ? 0.7 : 1;
    g.fill();
    g.stroke();
    g.globalAlpha = 1;
    markers.push({ x: cx, y: cy, name: objective.template.title, note: "Quest", wx: objective.x, wy: objective.y });
  }

  if (worldMap.layers.quests && typeof drawStoryMapMarkers === "function") drawStoryMapMarkers(g, { toScreen, width, height, markers });

  drawMapRegions(g, view, [...taken, ...landNames]);

  if (typeof drawMapRide === "function" && drawMapRide(g, view)) {
    drawMapScaleBar(g, view);
    worldMap.markers = [];
    worldMap.dirty = true;
    return;
  }

  // You, and the way to where you're headed
  const spot = mapPlayerSpot();
  const [px, py] = toScreen(spot.x, spot.y);
  const waypoint = worldMemory.waypoint;
  if (waypoint) {
    const [fx, fy] = toScreen(waypoint.x, waypoint.y);
    g.strokeStyle = "rgba(31,92,140,0.85)";
    g.lineWidth = 2.2;
    g.setLineDash([8, 6]);
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(fx, fy);
    g.stroke();
    g.setLineDash([]);
    drawMapFlag(g, fx, fy);
    markers.push({ x: fx, y: fy - 12, name: waypoint.name, note: "Your waypoint", wx: waypoint.x, wy: waypoint.y });
  }
  if (worldMap.selected) {
    const [cx, cy] = toScreen(worldMap.selected.wx, worldMap.selected.wy);
    g.strokeStyle = "#1f5c8c";
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(cx, cy, 13, 0, TAU);
    g.stroke();
  }
  const pulse = prefersReducedMotion ? 0.5 : 0.5 + Math.sin(performance.now() / 320) * 0.5;
  g.strokeStyle = `rgba(190,40,30,${0.35 + pulse * 0.3})`;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(px, py, 10 + pulse * 5, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = "#c22d22";
  g.strokeStyle = "#fff2d0";
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(px, py - 8);
  g.lineTo(px + 6, py + 6);
  g.lineTo(px, py + 3);
  g.lineTo(px - 6, py + 6);
  g.closePath();
  g.fill();
  g.stroke();
  markers.push({ x: px, y: py, name: "You are here", note: gameMode === "world" ? "" : "Underground or indoors", you: true });

  // Compass
  drawMapCompass(g, width - (phone.on ? 54 : 104), phone.on ? (phone.wide ? height - 64 : 186) : 64);
  drawMapScaleBar(g, view);
  syncMapViewButtons();

  worldMap.markers = markers;
  worldMap.dirty = worldMap.fading;

  const hover = worldMap.hover;
  if (hover) {
    const near = markers.filter((marker) => Math.hypot(marker.x - hover.x, marker.y - hover.y) < 16).sort((a, b) => Math.hypot(a.x - hover.x, a.y - hover.y) - Math.hypot(b.x - hover.x, b.y - hover.y))[0];
    const wx = worldLeft + hover.x / pxPerWorld;
    const wy = worldTop + hover.y / pxPerWorld;
    const away = travelDistanceText(Math.hypot(wx - spot.x, wy - spot.y));
    const prefix = near ? `${near.name}${near.note ? ` (${near.note})` : ""} · ` : "";
    if (isOpenSea(wx, wy)) {
      status.textContent = `${prefix}Open water · ${away} away`;
    } else {
      const biome = biomeAtWorld(wx, wy);
      status.textContent = `${prefix}${biome.region} · ${biome.name} · ${DANGER_LABELS[dangerTierAt(wx, wy)]} · ${away} away`;
    }
  } else {
    status.textContent = "Drag to look around, scroll to zoom from the whole world down to the street. Click a place to read it, or to ride there by caravan.";
  }
}

function drawMapGlyph(g, x, y, kind, cleared) {
  const glyph = MAP_POI_GLYPHS[kind] || MAP_POI_GLYPHS.well;
  const color = cleared ? "rgba(70,60,48,0.55)" : glyph.color;
  g.fillStyle = "rgba(244,232,198,0.75)";
  g.beginPath();
  g.arc(x, y, 7.2, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = color;
  g.strokeStyle = color;
  g.lineWidth = 1.6;
  g.beginPath();
  switch (glyph.shape) {
    case "skull":
      g.arc(x, y - 1, 4.6, 0, Math.PI * 2);
      g.fill();
      g.fillRect(x - 2.6, y + 2, 5.2, 3);
      g.fillStyle = "#f4e8c6";
      g.fillRect(x - 2.6, y - 2.2, 1.8, 1.8);
      g.fillRect(x + 0.8, y - 2.2, 1.8, 1.8);
      break;
    case "tent":
      g.moveTo(x - 5.4, y + 4);
      g.lineTo(x, y - 5);
      g.lineTo(x + 5.4, y + 4);
      g.closePath();
      g.fill();
      break;
    case "pillar":
      g.fillRect(x - 2, y - 5, 4, 9);
      g.fillRect(x - 3.6, y + 3, 7.2, 2);
      break;
    case "tower":
      g.fillRect(x - 3.4, y - 3, 6.8, 8);
      g.fillRect(x - 4.4, y - 5.4, 2.2, 2.6);
      g.fillRect(x - 1.1, y - 5.4, 2.2, 2.6);
      g.fillRect(x + 2.2, y - 5.4, 2.2, 2.6);
      break;
    case "cross":
      g.fillRect(x - 1.2, y - 5, 2.4, 10);
      g.fillRect(x - 3.8, y - 2.6, 7.6, 2.2);
      break;
    default:
      g.arc(x, y, 3.2, 0, Math.PI * 2);
      g.fill();
      break;
  }
}

function drawMapSettlement(g, x, y, rank, size) {
  g.fillStyle = rank === "city" ? "#7a2518" : rank === "town" ? "#8a3a20" : "#4e3418";
  g.strokeStyle = "#f6ebc8";
  g.lineWidth = 1.5;
  g.beginPath();
  if (rank === "city" || rank === "town") {
    g.rect(x - size, y - size, size * 2, size * 2);
    g.fill();
    g.stroke();
    if (rank === "city") {
      g.fillStyle = "#f6ebc8";
      g.fillRect(x - 2, y - 2, 4, 4);
    }
  } else {
    g.arc(x, y, size, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
}

function drawMapCompass(g, x, y) {
  g.fillStyle = "rgba(244,232,198,0.7)";
  g.strokeStyle = "rgba(60,40,18,0.75)";
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(x, y, 26, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = "#8a2c1e";
  g.beginPath();
  g.moveTo(x, y - 21);
  g.lineTo(x + 5, y);
  g.lineTo(x - 5, y);
  g.fill();
  g.fillStyle = "#3a2810";
  g.beginPath();
  g.moveTo(x, y + 21);
  g.lineTo(x + 5, y);
  g.lineTo(x - 5, y);
  g.fill();
  g.font = `700 10px ${SERIF}`;
  g.textAlign = "center";
  g.fillStyle = "#2c1d0c";
  g.fillText("N", x, y - 30);
}

// ------------------------------------------------------------------ Moving around

// Every change of view glides: one point of the world is carried from where it is on
// the screen to where it should be, while the scale changes around it.
function glideMap({ x, y, scale, toX = 0, toY = 0, ms = 460 }) {
  const now = worldMap.scale / CHUNK_SIZE;
  worldMap.glide = {
    x, y, toX, toY, ms: prefersReducedMotion ? 0 : ms, started: performance.now(),
    fromX: (x - worldMap.centerX) * now, fromY: (y - worldMap.centerY) * now,
    fromScale: worldMap.scale, toScale: clamp(scale, mapMinScale(), MAP_MAX_SCALE),
  };
  worldMap.dirty = true;
}

function stepMapGlide() {
  const glide = worldMap.glide;
  if (!glide) return;
  const t = glide.ms ? clamp((performance.now() - glide.started) / glide.ms, 0, 1) : 1;
  const left = (1 - t) ** 3;
  worldMap.scale = Math.exp(Math.log(glide.toScale) + (Math.log(glide.fromScale) - Math.log(glide.toScale)) * left);
  const px = worldMap.scale / CHUNK_SIZE;
  worldMap.centerX = glide.x - (glide.toX + (glide.fromX - glide.toX) * left) / px;
  worldMap.centerY = glide.y - (glide.toY + (glide.fromY - glide.toY) * left) / px;
  worldMap.dirty = true;
  if (t >= 1) worldMap.glide = null;
}

function zoomWorldMap(factor, anchorX = null, anchorY = null) {
  const element = mapElements().canvas;
  const toX = anchorX === null ? 0 : anchorX - element.clientWidth / 2;
  const toY = anchorY === null ? 0 : anchorY - element.clientHeight / 2;
  const px = worldMap.scale / CHUNK_SIZE;
  glideMap({ x: worldMap.centerX + toX / px, y: worldMap.centerY + toY / px, toX, toY, scale: (worldMap.glide?.toScale || worldMap.scale) * factor, ms: 190 });
}

// "World" is everything, "Region" the country around you, "Local" the ground itself.
function setMapView(id) {
  const view = MAP_VIEWS.find(([name]) => name === id);
  if (!view) return;
  if (id === "world") {
    const extent = worldExtents();
    glideMap({ x: (extent.left + extent.right) / 2, y: (extent.top + extent.bottom) / 2, scale: mapMinScale() });
    return;
  }
  // Coming in from far out, go to what's selected, or to you.
  const spot = view[1] <= worldMap.scale ? { x: worldMap.centerX, y: worldMap.centerY }
    : worldMap.selected ? { x: worldMap.selected.wx, y: worldMap.selected.wy } : mapPlayerSpot();
  glideMap({ ...spot, scale: view[1] });
}

function currentMapView() {
  return worldMap.scale < 8 ? "world" : worldMap.scale < 44 ? "region" : "local";
}

function syncMapViewButtons() {
  const current = currentMapView();
  for (const button of document.querySelectorAll("[data-map-view]")) button.setAttribute("aria-pressed", String(button.dataset.mapView === current));
}

function mapKey(key) {
  const pan = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] }[key];
  if (pan) {
    worldMap.glide = null;
    const step = (90 / worldMap.scale) * CHUNK_SIZE;
    worldMap.centerX += pan[0] * step;
    worldMap.centerY += pan[1] * step;
    worldMap.dirty = true;
  } else if (["1", "2", "3"].includes(key)) setMapView(MAP_VIEWS[Number(key) - 1][0]);
}

// ------------------------------------------------------------------ Reading a place

function selectMapPoint(wx, wy, marker = null) {
  worldMap.selected = { wx, wy, name: marker?.name || "", note: marker?.note || "", settlement: marker?.settlement || null };
  worldMap.dirty = true;
  renderMapCard();
}

function clearMapSelection() {
  worldMap.selected = null;
  worldMap.dirty = true;
  renderMapCard();
}

function walkTimeText(pixels) {
  const seconds = pixels / ((TILE / STEP_DURATION) * ((player.speed || 30) / 30) * RUN_SPEED);
  return seconds < 50 ? `about ${Math.max(5, Math.round(seconds / 5) * 5)} seconds' run` : `about ${Math.max(1, Math.round(seconds / 60))} min run`;
}

function mapPlaceName(place) {
  if (place.name) return place.name;
  if (isOpenSea(place.wx, place.wy)) return "Open water";
  return biomeAtWorld(place.wx, place.wy).name;
}

function renderMapCard() {
  const card = document.getElementById("mapCard");
  const place = worldMap.selected;
  card.classList.toggle("hidden", !place);
  if (!place) return;
  const spot = mapPlayerSpot();
  const distance = Math.hypot(place.wx - spot.x, place.wy - spot.y);
  const sea = isOpenSea(place.wx, place.wy);
  const biome = sea ? null : biomeAtWorld(place.wx, place.wy);
  const way = compassBetween(spot.x, spot.y, place.wx, place.wy);
  const waypoint = worldMemory.waypoint;
  const isWaypoint = waypoint && Math.hypot(waypoint.x - place.wx, waypoint.y - place.wy) < TILE;
  const inns = place.settlement ? settlementModel(place.settlement).buildings.filter((b) => MAP_BUILDING_MARKS[b.kind]).map((b) => b.kind) : [];
  const services = [...new Set(inns)].map((kind) => `<li>${escapeHtml(kind)}</li>`).join("");
  card.innerHTML = `
    <button type="button" class="x-close" data-map-act="close" aria-label="Close">&times;</button>
    <h3>${escapeHtml(mapPlaceName(place))}</h3>
    ${place.note ? `<p class="map-card-note">${escapeHtml(place.note)}</p>` : ""}
    <dl>
      <div><dt>From you</dt><dd>${distance < TILE * 2 ? "You're here" : `${travelDistanceText(distance)} ${way.name} ${way.arrow}, ${landmassAt(spot.x, spot.y) === landmassAt(place.wx, place.wy) ? walkTimeText(distance) : "over the water"}`}</dd></div>
      ${sea ? "" : `<div><dt>Country</dt><dd>${escapeHtml(biome.region)}, ${escapeHtml(landNameAt(place.wx, place.wy))}</dd></div><div><dt>Danger</dt><dd>${DANGER_LABELS[dangerTierAt(place.wx, place.wy)]}</dd></div>`}
    </dl>
    ${services ? `<ul class="map-card-services">${services}</ul>` : ""}
    ${typeof caravanCardHtml === "function" ? caravanCardHtml(place) : ""}
    <div class="map-card-actions">
      <button type="button" data-map-act="${isWaypoint ? "unmark" : "mark"}">${isWaypoint ? "Clear waypoint" : "Set waypoint"}</button>
      ${!sea && distance > TILE * 4 && gameMode === "world" && landmassAt(spot.x, spot.y) === landmassAt(place.wx, place.wy) ? `<button type="button" data-map-act="run">Run there</button>` : ""}
      <button type="button" data-map-act="zoom">${currentMapView() === "local" ? "Center" : "Look closer"}</button>
    </div>`;
}

// Everywhere with a name you know, for the search box.
function mapNamedPlaces() {
  const list = getWorldNet().list.map((s) => ({ name: s.name, note: RANK_LABELS[s.rank] || s.rank, wx: s.x, wy: s.y, settlement: s }));
  for (const quest of activeQuests || []) if (!quest.completed) list.push({ name: quest.template.title, note: "Quest", wx: quest.x, wy: quest.y });
  for (const [id, seen] of Object.entries(worldMemory.seen || {})) if (seen.n) list.push({ name: seen.n, note: worldMemory.sites[id] ? "Explored" : POI_LABELS[seen.k] || "Dungeon", wx: seen.x, wy: seen.y });
  const spot = mapPlayerSpot();
  return list.sort((a, b) => Math.hypot(a.wx - spot.x, a.wy - spot.y) - Math.hypot(b.wx - spot.x, b.wy - spot.y));
}

function fillMapPlaces() {
  const spot = mapPlayerSpot();
  document.getElementById("mapPlaces").innerHTML = mapNamedPlaces().map((place) => `<option value="${escapeHtml(place.name)}">${escapeHtml(place.note)}, ${travelDistanceText(Math.hypot(place.wx - spot.x, place.wy - spot.y))}</option>`).join("");
}

function searchMap(text) {
  const wanted = text.trim().toLowerCase();
  if (!wanted) return;
  const places = mapNamedPlaces();
  const place = places.find((entry) => entry.name.toLowerCase() === wanted) || places.find((entry) => entry.name.toLowerCase().includes(wanted));
  if (!place) {
    mapElements().status.textContent = `Nowhere called "${text.trim()}" on your map.`;
    return;
  }
  glideMap({ x: place.wx, y: place.wy, scale: Math.max(worldMap.scale, 16), ms: 800 });
  selectMapPoint(place.wx, place.wy, place);
}

// ------------------------------------------------------------------ The waypoint, out in the world

function setWaypoint(place) {
  worldMemory.waypoint = place ? { x: place.wx, y: place.wy, name: mapPlaceName(place), radius: place.settlement ? place.settlement.radius * TILE * 0.7 : TILE * 3 } : null;
  worldMap.dirty = true;
  updateWaypointLine();
  saveGame();
}

let waypointClock = 0;

function updateWaypointLine() {
  const line = document.getElementById("waypointLine");
  const waypoint = worldMemory.waypoint;
  line.classList.toggle("hidden", !waypoint);
  if (!waypoint) return;
  const spot = mapPlayerSpot();
  const way = compassBetween(spot.x, spot.y, waypoint.x, waypoint.y);
  const text = `${way.arrow} ${waypoint.name}, ${travelDistanceText(Math.hypot(waypoint.x - spot.x, waypoint.y - spot.y))} ${way.name}`;
  const label = line.querySelector("span");
  if (label.textContent !== text) label.textContent = text;
}

function tickWaypoint(delta) {
  waypointClock -= delta;
  if (waypointClock > 0) return;
  waypointClock = 0.25;
  const waypoint = worldMemory.waypoint;
  if (waypoint && gameMode === "world" && !combatState && Math.hypot(waypoint.x - player.x, waypoint.y - player.y) < waypoint.radius) {
    logEvent("Map", `You've reached your waypoint: ${waypoint.name}.`);
    showPrompt(`You've reached ${waypoint.name}.`);
    worldMemory.waypoint = null;
  }
  updateWaypointLine();
}

// A small pointer circling your feet, toward the waypoint.
function drawWaypointPointer(cam) {
  const waypoint = worldMemory.waypoint;
  if (!waypoint || combatState || gameMode !== "world") return;
  const angle = Math.atan2(waypoint.y - player.y, waypoint.x - player.x);
  ctx.save();
  ctx.translate(player.x - cam.x + Math.cos(angle) * 52, player.y - cam.y - 6 + Math.sin(angle) * 44);
  ctx.rotate(angle);
  fillPolygon("rgba(20,34,46,0.75)", 13, 0, -9, -10, -4, 0, -9, 10);
  fillPolygon("#8fd0f5", 10, 0, -6, -7, -2, 0, -6, 7);
  ctx.restore();
}

{
  const baseOverlays = drawOverlays;
  drawOverlays = function drawOverlaysWithWaypoint(cam) {
    drawWaypointPointer(cam);
    baseOverlays(cam);
  };
}

(function wireWorldMap() {
  const { canvas: element } = mapElements();
  element.addEventListener("pointerdown", (event) => {
    if (typeof skipRide === "function" && skipRide()) return;
    worldMap.glide = null;
    worldMap.drag = { x: event.clientX, y: event.clientY, id: event.pointerId, travel: 0 };
    element.setPointerCapture(event.pointerId);
    element.classList.add("dragging");
  });
  element.addEventListener("pointermove", (event) => {
    const rect = element.getBoundingClientRect();
    worldMap.hover = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    worldMap.dirty = true;
    if (!worldMap.drag) return;
    const pxPerWorld = worldMap.scale / CHUNK_SIZE;
    worldMap.centerX -= (event.clientX - worldMap.drag.x) / pxPerWorld;
    worldMap.centerY -= (event.clientY - worldMap.drag.y) / pxPerWorld;
    worldMap.drag.travel += Math.abs(event.clientX - worldMap.drag.x) + Math.abs(event.clientY - worldMap.drag.y);
    worldMap.drag.x = event.clientX;
    worldMap.drag.y = event.clientY;
  });
  const endDrag = () => {
    worldMap.drag = null;
    element.classList.remove("dragging");
  };
  element.addEventListener("pointerup", (event) => {
    const click = worldMap.drag && worldMap.drag.travel < 6;
    endDrag();
    if (!click) return;
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const near = worldMap.markers.filter((marker) => !marker.you && marker.wx !== undefined && Math.hypot(marker.x - x, marker.y - y) < 18)
      .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
    const pxPerWorld = worldMap.scale / CHUNK_SIZE;
    if (near) selectMapPoint(near.wx, near.wy, near);
    else selectMapPoint(worldMap.centerX + (x - rect.width / 2) / pxPerWorld, worldMap.centerY + (y - rect.height / 2) / pxPerWorld);
  });
  element.addEventListener("dblclick", (event) => {
    const rect = element.getBoundingClientRect();
    zoomWorldMap(2.2, event.clientX - rect.left, event.clientY - rect.top);
  });
  for (const button of document.querySelectorAll("[data-map-view]")) button.addEventListener("click", () => setMapView(button.dataset.mapView));
  for (const button of document.querySelectorAll("[data-map-layer]")) {
    button.addEventListener("click", () => {
      const layer = button.dataset.mapLayer;
      worldMap.layers[layer] = !worldMap.layers[layer];
      button.setAttribute("aria-pressed", String(worldMap.layers[layer]));
      document.querySelector(".danger-key").classList.toggle("hidden", !worldMap.layers.danger);
      worldMap.dirty = true;
    });
  }
  document.getElementById("mapCard").addEventListener("click", (event) => {
    const act = event.target.closest("[data-map-act]")?.dataset.mapAct;
    const place = worldMap.selected;
    if (!act || !place) return;
    if (act === "close") return clearMapSelection();
    if (act === "ride") return bookCaravan(caravanStopFor(place));
    if (act === "run") {
      setWaypoint(place);
      closeWorldMap();
      startJourney();
      return;
    }
    if (act === "zoom") {
      glideMap({ x: place.wx, y: place.wy, scale: Math.max(currentMapView() === "world" ? 16 : 130, worldMap.scale), ms: 700 });
    } else setWaypoint(act === "mark" ? place : null);
    renderMapCard();
  });
  const search = document.getElementById("mapSearch");
  search.addEventListener("change", () => searchMap(search.value));
  search.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      searchMap(search.value);
      search.blur();
    }
  });
  document.getElementById("waypointClear").addEventListener("click", () => setWaypoint(null));
  element.addEventListener("pointercancel", endDrag);
  element.addEventListener("pointerleave", () => {
    worldMap.hover = null;
    worldMap.dirty = true;
  });
  element.addEventListener("wheel", (event) => {
    event.preventDefault();
    const rect = element.getBoundingClientRect();
    zoomWorldMap(event.deltaY < 0 ? 1.18 : 1 / 1.18, event.clientX - rect.left, event.clientY - rect.top);
  }, { passive: false });
  document.getElementById("mapClose").addEventListener("click", closeWorldMap);
  document.getElementById("mapZoomIn").addEventListener("click", () => zoomWorldMap(1.35));
  document.getElementById("mapZoomOut").addEventListener("click", () => zoomWorldMap(1 / 1.35));
  document.getElementById("mapCenter").addEventListener("click", () => {
    const spot = mapPlayerSpot();
    glideMap({ ...spot, scale: Math.max(worldMap.scale, 16) });
  });
  document.getElementById("worldMapButton").addEventListener("click", toggleWorldMap);
  window.addEventListener("resize", () => {
    worldMap.dirty = true;
  });
})();
