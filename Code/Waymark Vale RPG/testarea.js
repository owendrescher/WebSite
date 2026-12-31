"use strict";
// The Proving Grounds: a flat clearing far out to sea, past the edge of the map,
// for testing. One of nearly everything stands in labelled rows: buildings, every
// kind of townsfolk, animal and creature (all peaceful), terrain swatches, places
// of interest, caches, a dungeon door and training dummies that can't be killed.

const TEST_CX = 640;
const TEST_CY = -1;
const TEST_W = 5; // chunks
const TEST_H = 3;
const TEST_GX = TEST_CX * CHUNK_TILES;
const TEST_GY = TEST_CY * CHUNK_TILES;
const TEST_ARRIVAL = { tx: 10, ty: 36 };
const DUMMY_KIND = "Training Dummy";
const DUMMY_RESET_MS = 5000;

let testLayout = null;

function isTestChunk(cx, cy) {
  return cx >= TEST_CX && cx < TEST_CX + TEST_W && cy >= TEST_CY && cy < TEST_CY + TEST_H;
}

function inTestArea(x = player.x, y = player.y) {
  return gameMode === "world" && isTestChunk(worldToChunk(x), worldToChunk(y));
}

function testTile(tx, ty) {
  return { x: (TEST_GX + tx) * TILE + TILE / 2, y: (TEST_GY + ty) * TILE + TILE / 2 };
}

function testArrivalPoint() {
  return testTile(TEST_ARRIVAL.tx, TEST_ARRIVAL.ty);
}

const TEST_PROFILE = { id: "testing", name: "Proving Grounds", region: "Testing Grounds", variant: "meadow" };

// ---------------------------------------------------------------- Layout, built once

function buildTestLayout() {
  const random = mulberry32(hashString("proving-grounds"));
  const W = TEST_W * CHUNK_TILES;
  const H = TEST_H * CHUNK_TILES;
  const ground = Array.from({ length: H }, () => Array.from({ length: W }, () => "grass"));
  const paint = (x, y, w, h, terrain) => {
    for (let j = y; j < y + h; j += 1) for (let i = x; i < x + w; i += 1) if (ground[j]?.[i] !== undefined) ground[j][i] = terrain;
  };
  const labels = [];
  const label = (tx, ty, text, opts = {}) => labels.push({ ...testTile(tx, ty), text, ...opts });

  // Arrival plaza and the main paths.
  paint(5, 31, 11, 11, "plaza");
  paint(15, 35, 81, 3, "path");
  paint(9, 13, 3, 19, "path");
  paint(9, 42, 3, 10, "path");
  label(10, 30.2, "Proving Grounds", { size: 15, color: "#f4d78a" });
  label(10, 41.4, "/warp spawn to leave", { size: 10, color: "#d8d2c0" });

  const structures = [];
  const kinds = [
    ["Cottage", 5, 4], ["Farmhouse", 6, 4], ["Tavern", 7, 5], ["Store", 5, 4], ["Bakery", 5, 4], ["Forge", 5, 4], ["Apothecary", 5, 4], ["Shrine", 5, 4],
    ["Stable", 6, 4], ["Barn", 6, 4], ["Mill", 4, 4], ["Longhouse", 7, 4], ["Tower", 4, 4], ["Ruin", 5, 4], ["Wall", 6, 2],
    ["Workshop", 5, 4], ["Tannery", 5, 4], ["Fletcher", 4, 4],
  ];
  kinds.forEach(([kind, w, h], index) => {
    const row = index < 9 ? 0 : 1;
    const col = row ? index - 9 : index;
    const tx = 16 + col * 9;
    const ty = row ? 14 : 3;
    const palette = buildingPalettes[index % buildingPalettes.length];
    const building = {
      id: `test:b${index}`, x: (TEST_GX + tx) * TILE, y: (TEST_GY + ty) * TILE, w: w * TILE, h: h * TILE, kind, label: kind, palette,
      doorSide: "south", workforce: [], occupants: 0, district: "test",
    };
    try {
      assignBuildingDoor(building);
    } catch {
      // A shape without a door is fine to look at.
    }
    structures.push(building);
    paint(tx - 1, ty + h, w + 2, 1, "yard");
    label(tx + w / 2 - 0.5, ty + h + 1.3, kind);
  });

  // Townsfolk of every trade, each at the thing they work at.
  const workProps = [];
  const npcs = roles.map((role, index) => {
    const npc = makeNpc(random, TEST_CX, TEST_CY, 900 + index, null, { id: "village" });
    const spot = testTile(22 + index * 3, 23);
    // Each shows off the work they do all day.
    const job = typeof JOBS !== "undefined" ? JOBS[role] : null;
    const act = job ? (job.acts ? Object.values(job.acts)[0] : job.post || (job.field ? "hoe" : job.pen || (job.patrol ? "patrol" : job.porter ? "carry" : null))) : null;
    Object.assign(npc, {
      id: `test:npc:${role.toLowerCase().replace(/[^a-z]/g, "")}`, role, name: `${npc.name.split(" ")[0]} the ${role}`,
      x: spot.x, y: spot.y, fromX: spot.x, fromY: spot.y, targetX: spot.x, targetY: spot.y, anchorX: spot.x, anchorY: spot.y,
      wander: false, facing: "right", attitude: 3, act, homeName: "Proving Grounds",
    });
    label(22 + index * 3, 24.2, role, { size: 8 });
    const kitKind = job?.kit?.[0];
    if (kitKind) workProps.push({ kind: kitKind, tx: 23 + index * 3, ty: 23 });
    return npc;
  });
  label(17, 23, "Townsfolk", { size: 11, color: "#f4d78a" });

  // One adventurer of each class, the sort who'll actually join you.
  ["fighter", "ranger", "rogue", "cleric", "druid", "wizard", "bard"].forEach((classId, index) => {
    const spot = testTile(3 + (index % 2) * 4, 5 + Math.floor(index / 2) * 3);
    const adv = makeAdventurer(random, `test:adv:${classId}`, spot.x, spot.y);
    adv.adventurer.classId = classId;
    adv.appearance.prop = ADV_PROPS[classId];
    adv.attitude = 3;
    adv.facing = "down";
    npcs.push(adv);
    label(3 + (index % 2) * 4, 6.2 + Math.floor(index / 2) * 3, `${COMPANION_CLASSES[classId].name} · ${ADV_MOTIVES[adv.adventurer.motive].label}`, { size: 7 });
  });
  label(5, 3.4, "Adventurers", { size: 11, color: "#f4d78a" });

  // Every town prop, and a fenced field with a scarecrow.
  const props = [];
  PROP_KINDS.forEach((kind, index) => {
    const tx = 2 + (index % 7) * 3;
    const ty = 58 + Math.floor(index / 7) * 3;
    const at = testTile(tx, ty);
    props.push({ id: `test:prop:${kind}`, kind, tx: TEST_GX + tx, ty: TEST_GY + ty, x: at.x, y: at.y, solid: PROP_DEFS[kind].solid, seed: index });
    label(tx, ty + 1.1, kind, { size: 7 });
  });
  label(10, 56.6, "Town props", { size: 11, color: "#f4d78a" });
  paint(1, 19, 7, 6, "field");
  const fieldTiles = new Set();
  for (let j = 19; j < 25; j += 1) for (let i = 1; i < 8; i += 1) if (!(i === 4 && j === 21)) fieldTiles.add(tileKey(TEST_GX + i, TEST_GY + j));
  const fences = [{ id: "test:fence", x: (TEST_GX + 1) * TILE, y: (TEST_GY + 19) * TILE, w: 7 * TILE, h: 6 * TILE, gate: "right", tiles: fieldTiles }];
  const crow = testTile(4, 21);
  props.push({ id: "test:prop:fieldcrow", kind: "scarecrow", tx: TEST_GX + 4, ty: TEST_GY + 21, x: crow.x, y: crow.y, solid: true, seed: 9 });
  label(4.5, 18.3, "Crop field", { size: 9, color: "#f4d78a" });

  const animals = Object.keys(animalTypes).map((type, index) => {
    const animal = makeAnimal(random, TEST_CX, TEST_CY, 900 + index, { id: "village" });
    const spot = testTile(24 + index * 4, 28);
    Object.assign(animal, { id: `test:animal:${type}`, type, x: spot.x, y: spot.y, fromX: spot.x, fromY: spot.y, targetX: spot.x, targetY: spot.y, wander: false, facing: "down" });
    label(24 + index * 4, 29.2, capitalize(type), { size: 8 });
    return animal;
  });
  label(20, 28, "Animals", { size: 11, color: "#f4d78a" });

  // Terrain swatches.
  const swatches = Object.keys(GROUND_COLORS).filter((t) => !["bridgeH", "bridgeV"].includes(t));
  swatches.forEach((terrain, index) => {
    const row = Math.floor(index / 22);
    const col = index % 22;
    const tx = 24 + col * 3;
    const ty = 40 + row * 3;
    paint(tx, ty, 2, 2, terrain);
    label(tx + 0.5, ty + 2.35, terrain, { size: 7 });
  });
  label(20, 41, "Terrain", { size: 11, color: "#f4d78a" });

  // Every creature, peaceful and labelled.
  const profiles = new Map();
  for (const pool of Object.values(hostileProfiles)) for (const profile of pool) if (!profiles.has(profile.kind)) profiles.set(profile.kind, profile);
  for (const def of Object.values(DUNGEON_KINDS)) for (const profile of def.enemies) if (!profiles.has(profile.kind)) profiles.set(profile.kind, profile);
  for (const kind of Object.keys(FOE_LOOKS)) if (!profiles.has(kind)) profiles.set(kind, { kind, hp: 14, ac: 12, attack: 4, damage: [1, 6, 2], xp: 50, intent: "Waits." });
  const hostiles = [];
  [...profiles.values()].forEach((profile, index) => {
    const row = Math.floor(index / 18);
    const col = index % 18;
    const tx = 24 + col * 4;
    const ty = 51 + row * 4;
    const spot = testTile(tx, ty);
    hostiles.push({
      id: `test:foe:${profile.kind.toLowerCase().replace(/[^a-z]/g, "")}`, kind: profile.kind, name: profile.kind,
      x: spot.x, y: spot.y, fromX: spot.x, fromY: spot.y, targetX: spot.x, targetY: spot.y, anchorX: spot.x, anchorY: spot.y,
      moveProgress: 0, moving: false, facing: "down", wander: false, wait: 99,
      hp: profile.hp, maxHp: profile.hp, ac: profile.ac, attackBonus: profile.attack, damage: profile.damage.slice(), xpReward: profile.xp,
      intent: profile.intent || "Stands still.", speech: "", speechTimer: 0, inCombat: false, wary: true, peaceful: true,
    });
    label(tx, ty + 1.2, profile.kind, { size: 8 });
  });
  label(20, 51, "Creatures (peaceful)", { size: 11, color: "#f4d78a" });

  // Training dummies beside the plaza.
  [[19, 32], [19, 36], [19, 40]].forEach(([tx, ty], index) => {
    const spot = testTile(tx, ty);
    hostiles.push(makeTrainingDummy(`test:dummy:${index}`, spot.x, spot.y));
  });
  paint(17, 31, 5, 11, "dirt");
  label(19, 30.4, "Training Dummies", { size: 11, color: "#f4d78a" });
  label(19, 42.4, "1000 HP · heals 5 s after a hit", { size: 8 });

  // Places of interest and caches (not camps, which bring their own fighters).
  const sites = [];
  Object.keys(POI_BUILDERS).forEach((kind, index) => {
    const tx = 24 + index * 5;
    const ty = 64;
    const spot = testTile(tx, ty);
    const ctx = { tier: 0, x: spot.x, y: spot.y };
    let spec;
    try {
      spec = POI_BUILDERS[kind](ctx, random);
    } catch {
      return;
    }
    const id = `test:poi:${kind}`;
    sites.push({ eyebrow: POI_LABELS[kind], ...spec, id, baseId: id, kind: `poi_${kind}`, poi: kind, tier: 0, x: spot.x, y: spot.y, mode: "world", done: false, failEpoch: null });
    label(tx, ty + 1.7, POI_LABELS[kind] || kind, { size: 8 });
  });
  label(20, 64, "Places", { size: 11, color: "#f4d78a" });
  Object.entries(CACHE_KINDS).forEach(([typeId, def], index) => {
    const tx = 24 + index * 5;
    const ty = 69;
    const spot = testTile(tx, ty);
    const id = `test:cache:${typeId}`;
    sites.push({ eyebrow: "Cache", title: def.title, text: def.text, options: def.make(0), id, baseId: id, kind: `cache_${typeId}`, cache: typeId, tier: 0, hiddenDc: 0, revealed: true, x: spot.x, y: spot.y, mode: "world", done: false, failEpoch: null });
    label(tx, ty + 1.5, def.title, { size: 8 });
  });
  label(20, 69, "Caches", { size: 11, color: "#f4d78a" });

  const dungeonSpot = testTile(10, 53);
  const dungeon = { id: "dgtest", kind: "crypt", name: "The Proving Vault", cx: worldToChunk(dungeonSpot.x), cy: worldToChunk(dungeonSpot.y), x: dungeonSpot.x, y: dungeonSpot.y };
  label(10, 55, "Dungeon", { size: 11, color: "#f4d78a" });

  for (const wp of workProps) {
    const at = testTile(wp.tx, wp.ty);
    props.push({ id: `test:kit:${wp.tx}`, kind: wp.kind, tx: TEST_GX + wp.tx, ty: TEST_GY + wp.ty, x: at.x, y: at.y, solid: PROP_DEFS[wp.kind]?.solid !== false, seed: wp.tx, demoStock: 2 });
  }
  const life = buildTestLife({ random, paint, label, props, fences, npcs, animals });
  return { ground, structures, npcs, animals, hostiles, sites, dungeon, labels, props, fences, pens: life.pens, lifeNpcs: life.lifeNpcs };
}

// ---------------------------------------------------------------- Work, animals and wounds

const TEST_ACTS = [
  ["hammer", "anvil"], ["quench", "quench"], ["shovel", "coal"], ["saw", "sawhorse"], ["carry", "crates"], ["load", "cart"], ["sack", "sacks"],
  ["scrape", "rack"], ["stir", "vat"], ["fletch", "bench"], ["aim", "target"], ["bake", "oven"], ["sell", "stall"], ["pick", "herbs"],
  ["water", "trough"], ["fork", "hay"], ["groom", null], ["tend", null], ["hoe", "@field"], ["sow", "@field"], ["harvest", "@field"],
  ["spar", "post"], ["ring", "bell"], ["pray", null], ["write", null], ["chop", "woodpile"], ["fell", "@tree"], ["buck", "@logs"],
  ["stack", "lumber"], ["plant", "@stump"], ["feed", "coop"], ["wash", "washline"], ["shape", "wheel"], ["eat", null], ["chat", null],
  ["rest", "campfire"], ["sit", null], ["watch", "weaponrack"],
];

function testTreeDemo(id, tx, ty, s, ageMinutes, side = 1) {
  const at = testTile(tx, ty);
  return { id, kind: "treelife", demo: true, tx: TEST_GX + tx, ty: TEST_GY + ty, x: at.x, y: at.y, solid: true, seed: tx * 31 + ty,
    tree: { s, at: (typeof worldMinutes === "function" ? worldMinutes() : 0) - ageMinutes, t: "tree", g: "grass", side, grain: tx * 977 + ty, demoAge: ageMinutes } };
}

function buildTestLife({ random, paint, label, props, fences, npcs, animals }) {
  const pens = [];
  const lifeNpcs = [];
  const town = { name: "Proving Grounds", rank: "village", props: [], fields: [], fences, plaza: [testTile(10, 36)], patrol: [testTile(10, 36)], aways: [], tavern: null, shrine: null };
  const person = (role, tx, ty, extra = {}) => {
    const npc = makeNpc(random, TEST_CX, TEST_CY, 1400 + lifeNpcs.length + npcs.length, null, { id: "village" });
    const at = testTile(tx, ty);
    Object.assign(npc, {
      id: `test:life:${role.toLowerCase()}:${tx}:${ty}`, role, name: `${npc.name.split(" ")[0]} the ${role}`,
      x: at.x, y: at.y, fromX: at.x, fromY: at.y, targetX: at.x, targetY: at.y, anchorX: at.x, anchorY: at.y,
      wander: false, facing: "right", attitude: 3, moveProgress: 0, moving: false, homeName: "Proving Grounds",
    }, extra);
    return npc;
  };

  // Every act, each at the thing it's done to.
  label(107, 0.9, "Every act", { size: 11, color: "#f4d78a" });
  TEST_ACTS.forEach(([act, kind], index) => {
    const col = index % 7;
    const row = Math.floor(index / 7);
    const tx = 97 + col * 3;
    const ty = 2 + row * 3.5;
    const fy = Math.floor(ty);
    const npc = person("Worker", tx, fy, { act, name: `${act}` });
    npc.id = `test:act:${act}`;
    npcs.push(npc);
    label(tx + 0.5, fy + 1.2, act, { size: 8 });
    if (!kind) return;
    if (kind === "@field") {
      paint(tx, fy, 2, 1, "field");
      return;
    }
    if (kind === "@tree") {
      paint(tx + 1, fy, 1, 1, "tree");
      return;
    }
    if (kind === "@logs") {
      props.push(testTreeDemo(`test:demo:logs:${index}`, tx + 1, fy, "logs", 5));
      return;
    }
    if (kind === "@stump") {
      props.push(testTreeDemo(`test:demo:stump:${index}`, tx + 1, fy, "stump", 60));
      return;
    }
    const at = testTile(tx + 1, fy);
    props.push({ id: `test:act:prop:${act}`, kind, tx: TEST_GX + tx + 1, ty: TEST_GY + fy, x: at.x, y: at.y, solid: PROP_DEFS[kind]?.solid !== false, seed: index * 7, demoStock: 3 });
  });

  // A woodcutter's grove: felled, bucked, hauled, replanted, regrown.
  for (let y = 25; y <= 30; y += 1) for (let x = 98; x <= 112; x += 1) {
    if ((x * 7 + y * 3) % 5 === 0) continue;
    paint(x, y, 1, 1, (x + y) % 3 === 0 ? "pine" : "tree");
  }
  label(105, 24.3, "Woodcutter's grove", { size: 11, color: "#f4d78a" });
  const woodAt = testTile(99, 33);
  const workAt = testTile(100, 33);
  const woodpile = { id: "test:grove:woodpile", kind: "woodpile", tx: TEST_GX + 99, ty: TEST_GY + 33, x: woodAt.x, y: woodAt.y, solid: true, seed: 5, work: { x: workAt.x, y: workAt.y, face: "left" } };
  props.push(woodpile);
  town.props.push(woodpile);
  label(99, 34.2, "woodpile", { size: 7 });
  const away = testTile(104, 32);
  const day = { spots: [], chores: [], period: 20, wake: 0, start: 0, lunch: 1500, lunchEnd: 1500, end: 1440, bed: 1441, lunchAt: "work", evening: "home" };
  const cutter = person("Woodcutter", 104, 32);
  cutter.appearance = { ...(cutter.appearance || {}), prop: "axe" };
  cutter.life = { ...day, town, seed: 11, role: "Woodcutter", kind: "away", away, home: { id: "test:home", x: away.x, y: away.y } };
  lifeNpcs.push(cutter);
  // Each stage of a felled tree, held still.
  [["logs", 5, "Fallen"], ["stump", 60, "Stump"], ["sapling", 60, "Seedling"], ["sapling", 700, "Young tree"]].forEach(([stage, age, name], i) => {
    props.push(testTreeDemo(`test:demo:tree:${i}`, 103 + i * 3, 35, stage, age));
    label(103 + i * 3, 36.3, name, { size: 7 });
  });

  // A farmer on the crop field, working it tile by tile.
  const field = { midX: TEST_GX + 4, midY: TEST_GY + 21, tiles: [] };
  for (let j = 19; j < 25; j += 1) for (let i = 1; i < 8; i += 1) {
    if (i === 4 && j === 21) continue;
    const at = testTile(i, j);
    field.tiles.push({ ...at, tx: TEST_GX + i, ty: TEST_GY + j });
  }
  town.fields.push(field);
  const farmer = person("Farmer", 8, 22);
  farmer.life = { ...day, town, seed: 5, role: "Farmer", kind: "field", fieldIdx: 0, home: { id: "test:farm", x: testTile(9, 22).x, y: testTile(9, 22).y } };
  lifeNpcs.push(farmer);
  // Every crop stage in a row.
  const stages = new Set();
  for (let i = 0; i < 6; i += 1) stages.add(tileKey(TEST_GX + 106 + i, TEST_GY + 46));
  fences.push({ id: "test:stages", x: (TEST_GX + 106) * TILE, y: (TEST_GY + 46) * TILE, w: 6 * TILE, h: TILE, gate: "up", tiles: stages, demoStage: (tx) => tx - (TEST_GX + 106) });
  paint(106, 46, 6, 1, "field");
  label(108.5, 44.9, "Crop stages: stubble · tilled · sown · sprouting · green · ripe", { size: 7 });

  // A pen with a gate, and the beasts in it.
  const pen = { x: (TEST_GX + 106) * TILE, y: (TEST_GY + 38) * TILE, w: 7 * TILE, h: 5 * TILE };
  pens.push(pen);
  ["sheep", "sheep", "sheep", "cow", "horse", "goat"].forEach((type, i) => {
    const beast = makePennedAnimal(random, pen, i);
    beast.type = type;
    beast.id = `test:pen:${i}`;
    animals.push(beast);
  });
  label(109.5, 37.2, "Pen (walk through the gate)", { size: 8, color: "#f4d78a" });
  // A coop with grain down, and a dog that comes to see you.
  const coopAt = testTile(99, 40);
  props.push({ id: "test:grove:coop", kind: "coop", tx: TEST_GX + 99, ty: TEST_GY + 40, x: coopAt.x, y: coopAt.y, solid: true, seed: 3, demoStock: 2 });
  for (let i = 0; i < 3; i += 1) {
    const at = testTile(98 + i, 41);
    animals.push({ id: `test:hen:${i}`, type: "chicken", x: at.x, y: at.y, fromX: at.x, fromY: at.y, targetX: at.x, targetY: at.y, anchorX: coopAt.x, anchorY: coopAt.y + TILE, moveProgress: 0, moving: false, facing: "down", wander: true, wait: 1, bob: i * 2, pen: null, speech: "", speechTimer: 0 });
  }
  const dogAt = testTile(102, 43);
  animals.push({ id: "test:dog", type: "dog", x: dogAt.x, y: dogAt.y, fromX: dogAt.x, fromY: dogAt.y, targetX: dogAt.x, targetY: dogAt.y, moveProgress: 0, moving: false, facing: "down", wander: true, wait: 1, bob: 1, pen: null, speech: "", speechTimer: 0 });
  label(100, 38.6, "Coop and dog", { size: 8, color: "#f4d78a" });

  // A brook too deep to wade: one stride wide up top, two below.
  paint(117, 24, 1, 16, "water");
  paint(117, 40, 2, 8, "water");
  label(116, 24.6, "Brook: walk into it to leap", { size: 8, color: "#f4d78a" });

  // Folk with cuts and bruises to tend.
  ["arm", "head", "leg"].forEach((part, i) => {
    const npc = person("Laborer", 98 + i * 3, 45, { testHurt: part, facing: "down" });
    npcs.push(npc);
    label(98 + i * 3, 46.2, `Hurt ${part}`, { size: 7 });
  });
  label(101, 43.9, "Tend wounds (Medicine)", { size: 8, color: "#f4d78a" });
  return { pens, lifeNpcs };
}

function layout() {
  testLayout ||= buildTestLayout();
  return testLayout;
}

function inChunkBounds(entity, cx, cy) {
  return worldToChunk(entity.x) === cx && worldToChunk(entity.y) === cy;
}

// ---------------------------------------------------------------- Plugging into the world

function testChunkTerrain(cx, cy) {
  const key = chunkKey(cx, cy);
  const existing = chunkTerrain.get(key);
  if (existing) return existing;
  const { ground } = layout();
  const tiles = [];
  const grains = [];
  const grainSeed = noiseKey("tile-grain");
  for (let ty = 0; ty < CHUNK_TILES; ty += 1) {
    const row = [];
    const grainRow = [];
    for (let tx = 0; tx < CHUNK_TILES; tx += 1) {
      const gx = cx * CHUNK_TILES + tx;
      const gy = cy * CHUNK_TILES + ty;
      row.push(ground[gy - TEST_GY]?.[gx - TEST_GX] || "grass");
      grainRow.push(latticeHash(gx, gy, grainSeed));
    }
    tiles.push(row);
    grains.push(grainRow);
  }
  const record = { cx, cy, tiles, grains, random: mulberry32(hashString(`test:${cx}:${cy}`)), areaProfile: TEST_PROFILE, landTiles: CHUNK_TILES * CHUNK_TILES };
  if (typeof applyTreeMemory === "function") applyTreeMemory(record, cx, cy);
  chunkTerrain.set(key, record);
  return record;
}

function testChunk(cx, cy) {
  const key = chunkKey(cx, cy);
  if (chunks.has(key)) return chunks.get(key);
  const { tiles, grains } = testChunkTerrain(cx, cy);
  const all = layout();
  const mine = (list) => list.filter((entity) => inChunkBounds(entity, cx, cy));
  const gone = worldMemory.recruited || {};
  const chunk = {
    cx, cy, tiles, grains, areaProfile: TEST_PROFILE,
    structures: all.structures.filter((s) => worldToChunk(s.x) === cx && worldToChunk(s.y) === cy),
    pens: (all.pens || []).filter((pen) => worldToChunk(pen.x + pen.w / 2) === cx && worldToChunk(pen.y + pen.h / 2) === cy),
    npcs: mine(all.npcs).filter((npc) => !gone[npc.id]),
    animals: mine(all.animals).filter((animal) => !gone[animal.id]),
    hostiles: mine(all.hostiles).filter((h) => !gone[h.id]),
    signs: [],
    sites: mine(all.sites),
    dungeon: inChunkBounds(all.dungeon, cx, cy) ? all.dungeon : null,
    lifeReady: true,
    indoors: [],
    towns: [],
    lifeProps: mine(all.props || []),
    lifeFences: (all.fences || []).filter((f) => worldToChunk(f.x + f.w / 2) === cx && worldToChunk(f.y + f.h / 2) === cy),
  };
  chunk.propTiles = new Set(chunk.lifeProps.filter((p) => p.solid && p.kind !== "treelife").map((p) => tileKey(p.tx, p.ty)));
  if (chunk.sites.length) skillSitesDirty = true;
  chunks.set(key, chunk);
  // Townsfolk who go about a real working day here.
  chunk.lifeful = true;
  for (const npc of all.lifeNpcs || []) if (inChunkBounds(npc, cx, cy) && !isResidentLive(npc.id)) attachNpc(npc, chunk, false);
  if (typeof syncTreeProps === "function") syncTreeProps(chunk);
  return chunk;
}

{
  const baseGenerateChunk = generateChunk;
  const baseGenerateChunkTerrain = generateChunkTerrain;
  const baseAreaProfile = getAreaProfile;
  const baseDangerTier = dangerTierAt;
  generateChunk = (cx, cy) => (isTestChunk(cx, cy) ? testChunk(cx, cy) : baseGenerateChunk(cx, cy));
  generateChunkTerrain = (cx, cy) => {
    if (!isTestChunk(cx, cy)) return baseGenerateChunkTerrain(cx, cy);
    const record = testChunkTerrain(cx, cy);
    if (record.treeMem !== worldMemory && typeof applyTreeMemory === "function") applyTreeMemory(record, cx, cy);
    return record;
  };
  getAreaProfile = (cx, cy) => (isTestChunk(cx, cy) ? TEST_PROFILE : baseAreaProfile(cx, cy));
  dangerTierAt = (x, y) => (isTestChunk(worldToChunk(x), worldToChunk(y)) ? 0 : baseDangerTier(x, y));
  // Always midday here, so everything is easy to see.
  const baseAmbient = ambientFor;
  ambientFor = (clock) => baseAmbient(inTestArea() ? 12 * 60 : clock);
}

// Labels on the ground, drawn under the actors.
function drawTestAreaLabels(cam) {
  if (gameMode !== "world" || !testLayout || !inTestArea()) return;
  ctx.textAlign = "center";
  for (const entry of testLayout.labels) {
    const x = atX(entry, cam);
    const y = atY(entry, cam);
    if (x < -120 || y < -40 || x > visibleWidth() + 120 || y > visibleHeight() + 40) continue;
    // Labels stay readable however far you zoom out.
    ctx.font = `600 ${((entry.size || 9) * clamp(1 / cameraZoom, 1, 2.6)).toFixed(1)}px ${SERIF}`;
    ctx.fillStyle = "rgba(10,8,6,0.7)";
    ctx.fillText(entry.text, x + 0.8, y + 0.8);
    ctx.fillStyle = entry.color || "#efe6cf";
    ctx.fillText(entry.text, x, y);
  }
  for (const dummy of testLayout.hostiles.filter((h) => h.dummy && h.damageTaken)) {
    const x = atX(dummy, cam);
    const y = atY(dummy, cam) + 26;
    ctx.font = `700 9px ${SERIF}`;
    ctx.fillStyle = "#ffd479";
    ctx.fillText(`Damage taken: ${dummy.damageTaken}`, x, y);
  }
}

// ---------------------------------------------------------------- Training dummy

function makeTrainingDummy(id, x, y) {
  return {
    id, kind: DUMMY_KIND, name: DUMMY_KIND, dummy: true, x, y, fromX: x, fromY: y, targetX: x, targetY: y, anchorX: x, anchorY: y,
    moveProgress: 0, moving: false, facing: "down", wander: false, wait: 99,
    hp: 1000, maxHp: 1000, ac: 10, attackBonus: 0, damage: [1, 1, 0], xpReward: 0, noAttack: true,
    intent: "Stands there and takes it.", speech: "", speechTimer: 0, inCombat: false, wary: true, peaceful: true, damageTaken: 0,
  };
}

FOE_STATS[DUMMY_KIND] = { type: "construct", size: "Medium", saves: { str: 0, dex: -5, con: 0, int: -5, wis: -5, cha: -5 }, immune: [], resist: [], condImmune: [] };

function noteDummyHit(target, amount) {
  target.lastHitAt = performance.now();
  target.damageTaken = (target.damageTaken || 0) + amount;
  return Math.max(0, Math.min(amount, target.hp - 1));
}

// Five seconds after the last blow, back to full.
function tickDummies() {
  const pool = [...(testLayout?.hostiles || []), ...(combatState?.foes || [])].filter((h) => h.dummy);
  const now = performance.now();
  for (const dummy of new Set(pool)) {
    if (dummy.hp <= 0 || dummy.defeated) {
      Object.assign(dummy, { hp: dummy.maxHp, defeated: false, falling: false, cfx: null });
    }
    if (dummy.hp < dummy.maxHp && dummy.lastHitAt && now - dummy.lastHitAt >= DUMMY_RESET_MS) {
      dummy.hp = dummy.maxHp;
      fxFloat("Reset", "#9fe08a", dummy.x, dummy.y - 60, 16);
      if (combatState) appendCombatLog(`The Training Dummy resets (took ${dummy.damageTaken} in all).`);
      dummy.damageTaken = 0;
      dummy.lastHitAt = 0;
      if (combatState) {
        updateCombatPanel();
        renderInitiative?.(false);
      }
    }
  }
}
setInterval(tickDummies, 250);

function drawTrainingDummy(x, y, side = 1, now = performance.now()) {
  const wobble = prefersReducedMotion ? 0 : Math.sin(now / 900) * 0.03;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(wobble);
  // Post and base.
  fillEllipse(0, 0, 9, 3, "#3b2a1a");
  ctx.fillStyle = "#6b4a2a";
  ctx.fillRect(-2, -40, 4, 40);
  // Straw body, bound with rope.
  ctx.fillStyle = "#c9a85a";
  ctx.beginPath();
  ctx.ellipse(0, -26, 8, 12, 0, 0, TAU);
  ctx.fill();
  strokeLine(-8, -26, 8, -26, "#7a5a2a", 1.4);
  strokeLine(-7, -19, 7, -19, "#7a5a2a", 1.2);
  // Crossbar arms.
  ctx.fillStyle = "#6b4a2a";
  ctx.fillRect(-16, -33, 32, 3.4);
  fillCircle(-16, -31.3, 2.6, "#c9a85a");
  fillCircle(16, -31.3, 2.6, "#c9a85a");
  // Sack head with a painted target.
  fillCircle(0, -44, 7, "#d8c08a");
  fillCircle(0, -44, 4.8, "#c0392b");
  fillCircle(0, -44, 3, "#efe6cf");
  fillCircle(0, -44, 1.3, "#c0392b");
  ctx.restore();
}
