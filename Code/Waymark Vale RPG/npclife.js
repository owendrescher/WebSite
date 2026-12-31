"use strict";
// Town life. Every resident has a home, a job and a day: they wake at dawn, walk to
// work, do their trade at the forge, the field or the counter, eat at midday, spend
// the evening in the square, the inn or the shrine, and go indoors at night. Towns get
// the things those trades need (anvils, sawhorses, tanning racks, crop fences, coops,
// market stalls). People get personalities that shape their day, what they say and,
// if they ever join you, how they fight. Adventurers drink at inns and camp by the
// road; they, not working folk, are the ones who will follow you.

const LIFE_STEP = 0.42; // seconds per tile, as townsfolk always walked
const LIFE_GOAL_EVERY = 0.6;

// ---------------------------------------------------------------- Personality

const NPC_TRAITS = {
  brave: { label: "Brave", temper: "reckless", join: -2, say: ["Nothing round here scares me.", "Trouble? Point me at it."] },
  cautious: { label: "Cautious", temper: "cautious", join: 2, say: ["Mind your step.", "I like to see a thing coming."] },
  greedy: { label: "Greedy", join: 0, greedy: true, say: ["Coin's coin.", "Everything has a price, friend."] },
  pious: { label: "Pious", evening: "shrine", join: 1, say: ["The gods keep count.", "I'll light a candle for you."] },
  restless: { label: "Restless", evening: "tavern", late: 75, join: -3, say: ["Same walls every day.", "I could use a change of road."] },
  loyal: { label: "Loyal", temper: "protective", join: 1, say: ["I don't leave people behind.", "You can count on me."] },
  curious: { label: "Curious", join: -1, say: ["What's out past the hills, I wonder?", "Seen anything strange lately?"] },
  gruff: { label: "Gruff", join: 1, say: ["Hm.", "Busy."] },
  cheerful: { label: "Cheerful", evening: "plaza", join: -1, say: ["Lovely day for it!", "Ha! Good to see a new face."] },
  early: { label: "Early riser", early: 40, say: ["Up before the rooster, me.", "Best hours are the first ones."] },
};
const NPC_TRAIT_IDS = Object.keys(NPC_TRAITS);

const TEMPERS = {
  reckless: { label: "Reckless", text: "Charges straight into melee." },
  cautious: { label: "Cautious", text: "Hangs back, heals early, fights from range where it can." },
  protective: { label: "Protective", text: "Goes after whatever is threatening you." },
  steady: { label: "Steady", text: "Fights by the book." },
};

function npcTraits(npc) {
  if (!npc) return [];
  if (!npc.traits) {
    const random = mulberry32(hashString(`${worldSeed}:traits:${npc.id || npc.name}`));
    const first = randomChoice(random, NPC_TRAIT_IDS);
    const list = [first];
    if (random() < 0.45) {
      const second = randomChoice(random, NPC_TRAIT_IDS);
      if (second !== first) list.push(second);
    }
    npc.traits = list;
  }
  return npc.traits;
}

function traitLabels(npc) {
  return npcTraits(npc).map((id) => NPC_TRAITS[id]?.label).filter(Boolean);
}

function temperFor(npc) {
  for (const id of npcTraits(npc)) if (NPC_TRAITS[id]?.temper) return NPC_TRAITS[id].temper;
  const type = npc.personality || "";
  if (npc.adventurer?.motive === "glory") return "reckless";
  return type[2] === "F" && type[3] === "J" ? "protective" : "steady";
}

// ---------------------------------------------------------------- Trades

// What each trade does all day. `kit` are the things it works at; `post` stands at the door.
const JOBS = {
  Smith: { sites: ["Forge"], kit: ["anvil", "quench", "coal"], acts: { anvil: "hammer", quench: "quench", coal: "shovel" } },
  Carpenter: { sites: ["Workshop"], kit: ["sawhorse", "lumber"], acts: { sawhorse: "saw", lumber: "carry" }, homeOk: true },
  Cooper: { sites: ["Workshop"], kit: ["barrels", "sawhorse"], acts: { barrels: "hammer", sawhorse: "saw" }, homeOk: true },
  Potter: { sites: ["Workshop"], kit: ["wheel"], acts: { wheel: "shape" }, homeOk: true },
  Tanner: { sites: ["Tannery"], kit: ["rack", "vat"], acts: { rack: "scrape", vat: "stir" }, homeOk: true },
  Fletcher: { sites: ["Fletcher"], kit: ["bench", "target"], acts: { bench: "fletch", target: "aim" }, homeOk: true },
  Brewer: { sites: ["Tavern"], kit: ["barrels"], acts: { barrels: "stir" } },
  Baker: { sites: ["Bakery"], kit: ["oven"], acts: { oven: "bake" }, post: "sell", shop: true },
  Merchant: { sites: ["Store"], kit: ["crates"], acts: { crates: "load" }, post: "sell", shop: true },
  Peddler: { sites: ["Store"], post: "sell", shop: true },
  Herbalist: { sites: ["Apothecary"], kit: ["herbs", "beehive"], acts: { herbs: "pick", beehive: "tend" }, post: "sell", shop: true, homeOk: true },
  "Hedge Healer": { sites: ["Apothecary"], kit: ["herbs"], acts: { herbs: "pick" }, post: "sell", shop: true, homeOk: true },
  Miller: { sites: ["Mill"], kit: ["sacks", "cart"], acts: { sacks: "sack", cart: "load" } },
  Teamster: { sites: ["Stable"], kit: ["cart", "trough"], acts: { cart: "load", trough: "water" } },
  Stablehand: { sites: ["Stable"], kit: ["trough", "hay"], acts: { trough: "water", hay: "fork" }, pen: "groom" },
  Farmer: { field: true },
  Goatherd: { pen: "tend", field: true },
  Shepherd: { pen: "tend", field: true },
  Guard: { patrol: true },
  "Watch Captain": { sites: ["Longhouse"], kit: ["weaponrack", "post"], acts: { weaponrack: "watch", post: "spar" }, post: "watch", patrol: true },
  Priest: { sites: ["Shrine"], kit: ["bell"], acts: { bell: "ring" }, post: "pray" },
  Scribe: { sites: ["Longhouse", "Shrine", "Store"], post: "write" },
  Hunter: { away: true },
  Scout: { away: true },
  Woodcutter: { away: true },
  Laborer: { porter: true },
  Innkeeper: { inside: true },
};

// What each kind of building has standing around it.
const BUILDING_KITS = {
  Forge: ["anvil", "quench", "coal"],
  Workshop: ["sawhorse", "lumber", "barrels"],
  Tannery: ["rack", "rack", "vat"],
  Fletcher: ["bench", "target"],
  Bakery: ["oven", "crates"],
  Store: ["crates", "barrels"],
  Apothecary: ["herbs", "beehive"],
  Mill: ["sacks", "cart"],
  Stable: ["trough", "hay", "cart"],
  Shrine: ["bell"],
  Longhouse: ["weaponrack", "post"],
  Tavern: ["barrels", "table"],
  Farmhouse: ["woodpile", "hay", "coop"],
};

const PROP_DEFS = {
  anvil: { solid: true }, quench: { solid: true }, coal: { solid: true }, sawhorse: { solid: true }, lumber: { solid: true },
  barrels: { solid: true }, crates: { solid: true }, sacks: { solid: true }, cart: { solid: true }, hay: { solid: true },
  trough: { solid: true }, coop: { solid: true }, beehive: { solid: true }, woodpile: { solid: true }, washline: { solid: false },
  well: { solid: true }, scarecrow: { solid: true }, bell: { solid: true }, weaponrack: { solid: true }, post: { solid: true },
  rack: { solid: true }, vat: { solid: true }, bench: { solid: true }, target: { solid: true }, oven: { solid: true },
  herbs: { solid: false }, wheel: { solid: true }, table: { solid: true }, stall: { solid: true }, campfire: { solid: true }, bedroll: { solid: false },
  fountain: { solid: true }, shadetree: { solid: true }, seat: { solid: false }, notice: { solid: true },
};
const PROP_KINDS = Object.keys(PROP_DEFS);

// Words for what someone is doing, and a few things they say while at it.
const ACTS = {
  hammer: { label: "Hammering at the anvil", say: ["Mind the sparks.", "Iron won't wait.", "Another plowshare done."] },
  quench: { label: "Quenching hot iron", say: ["Hear it hiss?", "Too fast and it cracks."] },
  shovel: { label: "Banking the coals", say: ["Hotter. Needs to be hotter."] },
  saw: { label: "Sawing planks", say: ["Measure twice.", "Good oak, this."] },
  carry: { label: "Hauling a load", say: ["Heavy, this.", "Mind your back."] },
  scrape: { label: "Scraping hides", say: ["Smells? You get used to it.", "Good leather starts here."] },
  stir: { label: "Stirring the vats", say: ["Don't lean too close.", "Needs another day."] },
  fletch: { label: "Fletching arrows", say: ["Goose feathers fly truest.", "Straight shafts, straight shots."] },
  aim: { label: "Testing a bow", say: ["Pulls a touch left.", "Not bad, not bad."] },
  bake: { label: "Tending the oven", say: ["Fresh loaves soon!", "Smell that?"] },
  sell: { label: "Minding the counter", say: ["Fair prices, honest goods!", "Take a look, no harm in looking."] },
  load: { label: "Loading goods", say: ["One more crate.", "Careful with that."] },
  pick: { label: "Picking herbs", say: ["Feverfew, and a little sage.", "Not that one. That one bites."] },
  sack: { label: "Hauling grain sacks", say: ["Flour for half the valley.", "Mill's running well today."] },
  water: { label: "Watering", say: ["Thirsty work.", "Dry week."] },
  fork: { label: "Forking hay", say: ["Clean straw, happy horses."] },
  groom: { label: "Grooming the animals", say: ["Easy, girl.", "Hold still now."] },
  tend: { label: "Tending the animals", say: ["Come on, you lot.", "Who's a good beast?"] },
  hoe: { label: "Hoeing the rows", say: ["Rocks. Always rocks.", "Good soil this year."] },
  harvest: { label: "Bringing in the harvest", say: ["Fine crop!", "Basket's nearly full."] },
  patrol: { label: "On patrol", say: ["Move along.", "Keep the peace, traveler.", "All quiet."] },
  watch: { label: "Standing watch", say: ["Eyes open.", "Nothing gets past this post."] },
  spar: { label: "Drilling at the post", say: ["Again!", "Footwork, footwork."] },
  ring: { label: "Ringing the shrine bell", say: ["The hour is called."] },
  pray: { label: "At prayer", say: ["Peace on you.", "The shrine is open to all."] },
  write: { label: "Copying records", say: ["Every name, every debt.", "Don't jog my elbow."] },
  chop: { label: "Splitting firewood", say: ["Winter's coming.", "Stand back!"] },
  feed: { label: "Feeding the chickens", say: ["Here, chick chick chick!"] },
  wash: { label: "Hanging out washing", say: ["Mind the sheets."] },
  shape: { label: "Throwing pots", say: ["Steady hands.", "Clay doesn't lie."] },
  eat: { label: "Having a meal", say: ["Mm. Good bread.", "First sit-down all day."] },
  chat: { label: "Chatting with neighbours", say: ["Did you hear?", "Fine evening.", "Who's that, then?"] },
  rest: { label: "Resting by the fire", say: ["Long road today.", "Pull up a log."] },
  sit: { label: "Resting", say: ["Just a moment's rest."] },
};

function lifeWorkLabel(npc) {
  if (npc.adventurer) return `${COMPANION_CLASSES[npc.adventurer.classId]?.name || "Adventurer"} · ${ADV_MOTIVES[npc.adventurer.motive]?.label || ""}`;
  if (npc.act && ACTS[npc.act]) return ACTS[npc.act].label;
  if (npc.moving && npc.life) return "Walking somewhere";
  return null;
}

// ---------------------------------------------------------------- Furnishing a town

const RESIDENTIAL = new Set(["Cottage", "Farmhouse", "Mill", "Stable", "Tavern"]);

function lifeFace(fromTx, fromTy, toTx, toTy) {
  const dx = toTx - fromTx;
  const dy = toTy - fromTy;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "right" : "left";
  return dy > 0 ? "down" : "up";
}

function lifeRect(thing) {
  return { tx: Math.round(thing.x / TILE), ty: Math.round(thing.y / TILE), w: Math.max(1, Math.round(thing.w / TILE)), h: Math.max(1, Math.round(thing.h / TILE)) };
}

function inLifeRect(tx, ty, r, margin = 0) {
  return tx >= r.tx - margin && tx < r.tx + r.w + margin && ty >= r.ty - margin && ty < r.ty + r.h + margin;
}

// The town square: worn ground round a well (a fountain in bigger places), an old shade
// tree with a bench under it, a notice board, stalls round the rim, room to stand about.
function furnishTownSquare(town, sq, o) {
  const { name, rank, random, used, reserved, wet, inBuilding } = o;
  const cx = Math.round(sq.cx);
  const cy = Math.round(sq.cy);
  const R = sq.R;
  const spawn = tileKey(cx, cy + 2);
  const free = (tx, ty) => {
    const key = tileKey(tx, ty);
    return !used.has(key) && !reserved.has(key) && key !== spawn && !wet(tx, ty) && !inBuilding(tx, ty);
  };
  let serial = 0;
  const placed = [];
  const put = (kind, tx, ty, extra = {}) => {
    if (!free(tx, ty)) return null;
    used.add(tileKey(tx, ty));
    const c = tileCenter(tx, ty);
    serial += 1;
    const prop = { id: `${name}:square${serial}`, kind, tx, ty, x: c.x, y: c.y, solid: PROP_DEFS[kind]?.solid !== false, seed: hashString(`${name}:square:${kind}:${serial}`), ...extra };
    town.props.push(prop);
    placed.push(prop);
    return prop;
  };
  const roomy = (tx, ty, gap = 3) => !placed.some((p) => Math.max(Math.abs(p.tx - tx), Math.abs(p.ty - ty)) < gap);

  put(rank === "town" || rank === "city" ? "fountain" : "well", cx, cy);
  for (const [ox, oy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) reserved.add(tileKey(cx + ox, cy + oy));

  const corners = [[1, -1], [-1, -1], [1, 1], [-1, 1]].map((c) => ({ c, r: random() })).sort((a, b) => a.r - b.r).map((e) => e.c);
  const k = Math.max(2, Math.round(R * 0.72));
  town.seats = [];
  const [sx, sy] = corners[0];
  const tree = put("shadetree", cx + sx * k, cy + sy * k);
  if (tree) {
    const seat = put("seat", tree.tx - sx, tree.ty + 1);
    if (seat) town.seats.push({ x: seat.x, y: seat.y, face: "down" });
  }
  const [nx, ny] = corners[1];
  put("notice", cx + nx * k, cy + ny * k);

  // Stalls round the rim, off the road mouths, their keepers standing behind them.
  const want = { hamlet: 0, village: 2, town: 4, city: 6 }[rank] ?? 2;
  const rim = [];
  for (let ty = cy - R; ty <= cy + R; ty += 1) {
    for (let tx = cx - R; tx <= cx + R; tx += 1) {
      const dx = tx - cx;
      const dy = ty - cy;
      const d = Math.hypot(dx, dy);
      if (d < R - 1.6 || d > R - 0.3 || Math.min(Math.abs(dx), Math.abs(dy)) < 2) continue;
      rim.push({ tx, ty, dx, dy, r: random() });
    }
  }
  rim.sort((a, b) => a.r - b.r);
  const stalls = [];
  for (const t of rim) {
    if (stalls.length >= want) break;
    const vendor = Math.abs(t.dx) >= Math.abs(t.dy) ? { tx: t.tx + Math.sign(t.dx), ty: t.ty } : { tx: t.tx, ty: t.ty + Math.sign(t.dy) };
    if (!roomy(t.tx, t.ty) || !free(t.tx, t.ty) || !free(vendor.tx, vendor.ty)) continue;
    const stall = put("stall", t.tx, t.ty);
    reserved.add(tileKey(vendor.tx, vendor.ty));
    const spot = tileCenter(vendor.tx, vendor.ty);
    stall.work = { x: spot.x, y: spot.y, face: lifeFace(vendor.tx, vendor.ty, t.tx, t.ty) };
    stalls.push({ tx: t.tx, ty: t.ty, prop: stall });
  }

  // A second bench by the well, if the stalls left room for one.
  if (R >= 4) {
    for (const [bx, by] of [[cx - sx * 2, cy - 1], [cx - sx * 2, cy + 1], [cx + sx * 2, cy + 1]]) {
      if (!roomy(bx, by, 2)) continue;
      const seat = put("seat", bx, by);
      if (seat) {
        town.seats.push({ x: seat.x, y: seat.y, face: "down" });
        break;
      }
    }
  }

  // Places to stand about; then keep the whole square clear of anyone's workshop clutter.
  for (let ty = cy - R; ty <= cy + R; ty += 1) {
    for (let tx = cx - R; tx <= cx + R; tx += 1) {
      if (Math.hypot(tx - cx, ty - cy) > R + 0.2) continue;
      const key = tileKey(tx, ty);
      if (used.has(key) || reserved.has(key) || wet(tx, ty) || inBuilding(tx, ty)) continue;
      if (Math.abs(tx - cx) <= 1 && Math.abs(ty - cy) <= 1) continue;
      town.plaza.push(tileCenter(tx, ty));
    }
  }
  for (let ty = cy - R - 1; ty <= cy + R + 1; ty += 1) {
    for (let tx = cx - R - 1; tx <= cx + R + 1; tx += 1) {
      if (Math.hypot(tx - cx, ty - cy) <= R + 0.8) reserved.add(tileKey(tx, ty));
    }
  }
  return stalls;
}

// Called from buildVillageModel once its buildings and residents exist.
function furnishVillage(parts, spec, seed) {
  const { buildings, residents, pens, animals, surfaceTiles, roadBands } = parts;
  const settlement = spec?.settlement || null;
  const name = spec?.name || "Waymark Vale";
  const random = mulberry32(hashString(`${seed}:${name}:townlife`));
  const ctx0 = settlement ? Math.round(settlement.x / TILE) : 0;
  const cty0 = settlement ? Math.round(settlement.y / TILE) : 0;
  const rank = settlement?.rank || "village";
  const town = { name, rank, props: [], fields: [], fences: [], plaza: [], patrol: [], aways: [], tavern: null, shrine: null };
  const used = new Set();
  const reserved = new Set();
  const rects = buildings.map((b) => ({ ...lifeRect(b), b }));
  const penRects = pens.map((p) => lifeRect(p));
  const doors = buildings.filter((b) => b.entryTx !== undefined);
  const wet = (tx, ty) => {
    if (typeof waterBandAt !== "function") return false;
    const band = waterBandAt(tx * TILE + TILE / 2, ty * TILE + TILE / 2);
    return band === "water" || band === "shallow";
  };
  const nearDoor = (tx, ty) => doors.some((b) => Math.abs(tx - b.entryTx) + Math.abs(ty - b.entryTy) <= 1);
  const walled = new Set();
  for (const r of rects) for (let ty = r.ty; ty < r.ty + r.h; ty += 1) for (let tx = r.tx; tx < r.tx + r.w; tx += 1) walled.add(tileKey(tx, ty));
  const inBuilding = (tx, ty) => walled.has(tileKey(tx, ty));
  const freeForProp = (tx, ty) => {
    const key = tileKey(tx, ty);
    if (used.has(key) || reserved.has(key)) return false;
    const surface = surfaceTiles.get(key);
    if (surface === "path" || surface === "plaza" || surface === "field" || surface === "orchard") return false;
    if (inBuilding(tx, ty) || nearDoor(tx, ty) || wet(tx, ty)) return false;
    return !penRects.some((r) => inLifeRect(tx, ty, r, 1));
  };
  const freeForWorker = (tx, ty) => {
    const key = tileKey(tx, ty);
    if (used.has(key) || inBuilding(tx, ty) || wet(tx, ty)) return false;
    return !penRects.some((r) => inLifeRect(tx, ty, r));
  };
  const groundUp = (tx, ty) => {
    const surface = surfaceTiles.get(tileKey(tx, ty));
    if (!surface || surface === "grave") setSurfaceTile(surfaceTiles, tx, ty, surface || "yard");
  };
  let propSerial = 0;
  const commitProp = (kind, tx, ty, worker, building) => {
    used.add(tileKey(tx, ty));
    groundUp(tx, ty);
    const center = tileCenter(tx, ty);
    const prop = { id: `${name}:prop${propSerial++}`, kind, tx, ty, x: center.x, y: center.y, solid: PROP_DEFS[kind]?.solid !== false, buildingId: building?.id || null, seed: hashString(`${name}:${propSerial}`) };
    if (worker) {
      reserved.add(tileKey(worker.tx, worker.ty));
      groundUp(worker.tx, worker.ty);
      const spot = tileCenter(worker.tx, worker.ty);
      prop.work = { x: spot.x, y: spot.y, face: lifeFace(worker.tx, worker.ty, tx, ty) };
    }
    town.props.push(prop);
    return prop;
  };
  // Somewhere beside a building for a thing, with room for someone to work at it.
  const placeProp = (building, kind) => {
    const r = lifeRect(building);
    const entryTx = building.entryTx ?? r.tx;
    const entryTy = building.entryTy ?? r.ty + r.h;
    const cands = [];
    for (let d = 1; d <= 3; d += 1) {
      for (let ty = r.ty - d; ty < r.ty + r.h + d; ty += 1) {
        for (let tx = r.tx - d; tx < r.tx + r.w + d; tx += 1) {
          const ring = Math.max(r.tx - tx, tx - (r.tx + r.w - 1), r.ty - ty, ty - (r.ty + r.h - 1));
          if (ring !== d) continue;
          cands.push({ tx, ty, score: d * 3 + (Math.abs(tx - entryTx) + Math.abs(ty - entryTy)) * 0.45 + random() * 1.5 });
        }
      }
    }
    cands.sort((a, b) => a.score - b.score);
    for (const c of cands) {
      if (!freeForProp(c.tx, c.ty)) continue;
      if (!PROP_DEFS[kind]?.solid && PROP_DEFS[kind]) return commitProp(kind, c.tx, c.ty, { tx: c.tx, ty: c.ty + 1 }, building);
      const options = [[0, 1], [-1, 0], [1, 0], [0, -1]]
        .map(([ox, oy]) => ({ tx: c.tx + ox, ty: c.ty + oy }))
        .filter((w) => freeForWorker(w.tx, w.ty) && !(w.tx === c.tx && w.ty === c.ty))
        .sort((a, b) => (Math.abs(a.tx - entryTx) + Math.abs(a.ty - entryTy) + (a.tx === c.tx ? 2.5 : 0)) - (Math.abs(b.tx - entryTx) + Math.abs(b.ty - entryTy) + (b.tx === c.tx ? 2.5 : 0)));
      if (!options.length) continue;
      return commitProp(kind, c.tx, c.ty, options[0], building);
    }
    return null;
  };

  const square = surfaceTiles.townSquare;
  let stalls = [];
  if (square) stalls = furnishTownSquare(town, square, { name, rank, random: mulberry32(hashString(`${seed}:${name}:square`)), used, reserved, wet, inBuilding, surfaceTiles });
  else {
    // The market square: stalls round the edge, a well, room to stand about.
    const plazaTiles = [];
    for (const [key, terrain] of surfaceTiles) {
      if (terrain !== "plaza") continue;
      const [tx, ty] = key.split(",").map(Number);
      if (Math.abs(tx - ctx0) <= 10 && Math.abs(ty - cty0) <= 10) plazaTiles.push({ tx, ty });
    }
    const plazaSize = plazaTiles.reduce((most, t) => Math.max(most, Math.abs(t.tx - ctx0), Math.abs(t.ty - cty0)), 0);
    const stallTarget = { hamlet: 0, village: 2, town: 4, city: 6 }[rank] ?? 2;
    if (plazaSize >= 3 && stallTarget) {
      const ring = plazaTiles
        .filter((t) => Math.max(Math.abs(t.tx - ctx0), Math.abs(t.ty - cty0)) === plazaSize - 1 && Math.abs(t.tx - ctx0) > 2 && Math.abs(t.ty - cty0) > 2)
        .map((t) => ({ ...t, r: random() }))
        .sort((a, b) => a.r - b.r);
      for (const t of ring) {
        if (stalls.length >= stallTarget) break;
        if (stalls.some((s) => Math.max(Math.abs(s.tx - t.tx), Math.abs(s.ty - t.ty)) < 3)) continue;
        const ox = Math.sign(t.tx - ctx0);
        const oy = Math.sign(t.ty - cty0);
        const vendor = Math.abs(t.tx - ctx0) >= Math.abs(t.ty - cty0) ? { tx: t.tx + ox, ty: t.ty } : { tx: t.tx, ty: t.ty + oy };
        if (used.has(tileKey(t.tx, t.ty)) || wet(t.tx, t.ty)) continue;
        used.add(tileKey(t.tx, t.ty));
        reserved.add(tileKey(vendor.tx, vendor.ty));
        const center = tileCenter(t.tx, t.ty);
        const spot = tileCenter(vendor.tx, vendor.ty);
        const prop = { id: `${name}:stall${stalls.length}`, kind: "stall", tx: t.tx, ty: t.ty, x: center.x, y: center.y, solid: true, seed: hashString(`${name}:stall:${stalls.length}`), work: { x: spot.x, y: spot.y, face: lifeFace(vendor.tx, vendor.ty, t.tx, t.ty) } };
        town.props.push(prop);
        stalls.push({ tx: t.tx, ty: t.ty, prop });
      }
    }
    if (plazaSize >= 2) {
      for (const [ox, oy] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
        const tx = ctx0 + ox;
        const ty = cty0 + oy;
        if (used.has(tileKey(tx, ty)) || surfaceTiles.get(tileKey(tx, ty)) !== "plaza") continue;
        used.add(tileKey(tx, ty));
        const center = tileCenter(tx, ty);
        town.props.push({ id: `${name}:well`, kind: "well", tx, ty, x: center.x, y: center.y, solid: true, seed: 7 });
        break;
      }
    }
    for (const t of plazaTiles) {
      const key = tileKey(t.tx, t.ty);
      if (used.has(key) || reserved.has(key)) continue;
      if (Math.abs(t.tx - ctx0) <= 1 && Math.abs(t.ty - cty0) <= 1) continue;
      town.plaza.push(tileCenter(t.tx, t.ty));
    }
  }
  if (!town.plaza.length) town.plaza.push(tileCenter(ctx0 + 2, cty0 + 2));

  // Fields: fenced, with a scarecrow, worked row by row.
  const seen = new Set();
  for (const [key, terrain] of surfaceTiles) {
    if (terrain !== "field" || seen.has(key)) continue;
    const tiles = [];
    const stack = [key];
    seen.add(key);
    while (stack.length) {
      const current = stack.pop();
      const [tx, ty] = current.split(",").map(Number);
      tiles.push({ tx, ty });
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const next = tileKey(tx + ox, ty + oy);
        if (!seen.has(next) && surfaceTiles.get(next) === "field") {
          seen.add(next);
          stack.push(next);
        }
      }
    }
    if (tiles.length < 6) continue;
    const minTx = Math.min(...tiles.map((t) => t.tx));
    const maxTx = Math.max(...tiles.map((t) => t.tx));
    const minTy = Math.min(...tiles.map((t) => t.ty));
    const maxTy = Math.max(...tiles.map((t) => t.ty));
    const midX = Math.round((minTx + maxTx) / 2);
    const midY = Math.round((minTy + maxTy) / 2);
    const crow = tiles.find((t) => t.tx === midX && t.ty === midY) || tiles[Math.floor(tiles.length / 2)];
    used.add(tileKey(crow.tx, crow.ty));
    const crowAt = tileCenter(crow.tx, crow.ty);
    town.props.push({ id: `${name}:crow${town.fields.length}`, kind: "scarecrow", tx: crow.tx, ty: crow.ty, x: crowAt.x, y: crowAt.y, solid: true, seed: hashString(`${name}:crow:${town.fields.length}`) });
    const sorted = tiles.filter((t) => t !== crow).sort((a, b) => a.ty - b.ty || ((a.ty - minTy) % 2 ? b.tx - a.tx : a.tx - b.tx));
    const farm = doors.filter((b) => b.kind === "Farmhouse")
      .sort((a, b) => Math.hypot(a.entryTx - midX, a.entryTy - midY) - Math.hypot(b.entryTx - midX, b.entryTy - midY))[0];
    const gate = farm ? lifeFace(midX, midY, farm.entryTx, farm.entryTy) : "down";
    town.fences.push({ id: `${name}:fence${town.fences.length}`, x: minTx * TILE, y: minTy * TILE, w: (maxTx - minTx + 1) * TILE, h: (maxTy - minTy + 1) * TILE, gate, tiles: new Set(tiles.map((t) => tileKey(t.tx, t.ty))) });
    town.fields.push({ midX, midY, tiles: sorted.map((t) => ({ ...tileCenter(t.tx, t.ty), tx: t.tx, ty: t.ty })) });
  }

  // Each building gets its kit; cottages a little of everything.
  for (const building of buildings) {
    if (building.wall) continue;
    if (building.kind === "Tavern" && !town.tavern) town.tavern = building;
    if (building.kind === "Shrine" && !town.shrine) town.shrine = building;
    const kit = BUILDING_KITS[building.kind] ? BUILDING_KITS[building.kind].slice() : [];
    if (building.kind === "Cottage") {
      if (random() < 0.55) kit.push("woodpile");
      if (random() < 0.3) kit.push("washline");
      if (random() < 0.12) kit.push("beehive");
      if (random() < 0.15) kit.push("coop");
    }
    for (const kind of kit) {
      const prop = placeProp(building, kind);
      if (prop?.kind === "coop") {
        for (let i = 0; i < 2 + Math.floor(random() * 2); i += 1) {
          const at = { x: prop.x + (i % 2 ? TILE : -TILE), y: prop.y + TILE };
          animals.push({
            id: `${prop.id}:hen${i}`, type: "chicken", x: at.x, y: at.y, fromX: at.x, fromY: at.y, targetX: at.x, targetY: at.y,
            anchorX: prop.x, anchorY: prop.y + TILE, moveProgress: 0, moving: false, facing: "down", wander: true, wait: random() * 3,
            bob: random() * Math.PI * 2, pen: null, speech: "", speechTimer: 0,
          });
        }
      }
    }
    // A sty with pigs beside some farmhouses.
    if (building.kind === "Farmhouse" && random() < 0.6) {
      const r = lifeRect(building);
      for (const [px, py] of [[r.tx + r.w + 1, r.ty], [r.tx - 4, r.ty], [r.tx, r.ty - 4], [r.tx, r.ty + r.h + 2]]) {
        let ok = true;
        for (let j = -1; j < 4 && ok; j += 1) for (let i = -1; i < 4 && ok; i += 1) if (!freeForProp(px + i, py + j)) ok = false;
        if (!ok) continue;
        const pen = { x: px * TILE, y: py * TILE, w: 3 * TILE, h: 3 * TILE, sty: true };
        pens.push(pen);
        penRects.push(lifeRect(pen));
        stampSurfaceRect(surfaceTiles, px, py, 3, 3, "dirt");
        for (let j = 0; j < 3; j += 1) for (let i = 0; i < 3; i += 1) used.add(tileKey(px + i, py + j));
        for (let i = 0; i < 2; i += 1) {
          const pig = makePennedAnimal(random, pen, i);
          pig.type = "pig";
          pig.id = `${building.id}:sty:${i}`;
          animals.push(pig);
        }
        break;
      }
    }
  }

  // Guards walk the square and out along the main roads.
  const mains = (roadBands || []).filter((band) => band.width >= 3);
  const reach = settlement ? Math.max(6, Math.floor(settlement.radius * 0.6)) : 20;
  town.patrol.push(tileCenter(ctx0 + 2, cty0 + 2));
  for (const [ox, oy] of [[0, -reach], [reach, 0], [0, reach], [-reach, 0]]) {
    if (wet(ctx0 + ox, cty0 + oy)) continue;
    town.patrol.push(tileCenter(ctx0 + ox, cty0 + oy));
    town.patrol.push(tileCenter(ctx0 - 2, cty0 - 2));
  }
  for (const band of mains) {
    for (const end of [band.start, band.end]) {
      const tx = band.orientation === "horizontal" ? end : band.along;
      const ty = band.orientation === "horizontal" ? band.along : end;
      if (!wet(tx, ty)) town.aways.push(tileCenter(tx, ty));
    }
  }
  if (!town.aways.length) town.aways.push(tileCenter(ctx0, cty0 + reach));

  // Market vendors.
  stalls.forEach((stall, index) => {
    const pseudo = { id: `${name}:stall${index}`, kind: "Market Stall", x: stall.prop.work.x - TILE / 2, y: stall.prop.work.y - TILE / 2, w: TILE, h: TILE, entryX: stall.prop.work.x, entryY: stall.prop.work.y, district: "Market" };
    const role = index % 3 === 2 ? "Baker" : index % 2 ? "Merchant" : "Peddler";
    const vendor = createVillageResident(random, pseudo, role, 0, "Market", spec?.ancestry);
    vendor.workName = "Market Stall";
    vendor.stallId = stall.prop.id;
    residents.push(vendor);
  });

  // Now everyone's day.
  const byId = new Map(buildings.map((b) => [b.id, b]));
  const homes = buildings.filter((b) => RESIDENTIAL.has(b.kind) && !b.wall && b.entryX !== undefined);
  const room = new Map(homes.map((b) => [b.id, b.occupants || 3]));
  const near = (list, x, y) => list.slice().sort((a, b) => Math.hypot(a.entryX - x, a.entryY - y) - Math.hypot(b.entryX - x, b.entryY - y));
  const propsAt = (building, kind) => town.props.filter((p) => p.buildingId === building.id && p.kind === kind && p.work);
  for (const res of residents) {
    if (res.role === "Tavernkeep") continue;
    const split = res.id.lastIndexOf(":resident:");
    const origin = byId.get(split > 0 ? res.id.slice(0, split) : "") || null;
    const h = hashString(`${seed}:${res.id}`);
    const traits = npcTraits(res);
    const has = (id) => traits.includes(id);
    // Home.
    let home = origin && RESIDENTIAL.has(origin.kind) ? origin : null;
    if (!home) {
      const ox = origin?.entryX ?? res.x;
      const oy = origin?.entryY ?? res.y;
      home = near(homes, ox, oy).find((b) => (room.get(b.id) || 0) > 0 && b.kind !== "Tavern") || near(homes, ox, oy)[0] || null;
    }
    if (home) room.set(home.id, (room.get(home.id) || 1) - 1);
    // Trade: farmers with no field nearby turn their hand to other work.
    let role = res.role;
    let job = JOBS[role];
    const fieldNear = (x, y) => town.fields.map((f, i) => ({ i, d: Math.hypot(f.midX * TILE - x, f.midY * TILE - y) })).filter((f) => f.d < TILE * 45).sort((a, b) => a.d - b.d)[0];
    const hx = home?.entryX ?? res.x;
    const hy = home?.entryY ?? res.y;
    if (job?.field && !job.pen && !fieldNear(hx, hy)) {
      role = random() < 0.35 ? "Woodcutter" : "Laborer";
      job = JOBS[role];
    } else if (role === "Laborer" && fieldNear(hx, hy) && random() < 0.5) {
      job = { field: true };
    } else if (role === "Laborer" && random() < 0.25) {
      role = "Woodcutter";
      job = JOBS[role];
    }
    if (role !== res.role) {
      res.role = role;
      res.serviceTags = roleServices[role] || [];
      if (res.appearance) res.appearance = { ...res.appearance, prop: role === "Woodcutter" ? "axe" : "sack" };
    }
    job ||= { porter: true };
    const L = {
      town, seed: h, role, homeId: home?.id || null,
      home: home ? { id: home.id, x: home.entryX, y: home.entryY } : null,
      spots: [], chores: [], kind: "spots", period: 18 + (h % 14),
    };
    // Hours, nudged by temperament.
    const early = has("early") ? NPC_TRAITS.early.early : 0;
    L.wake = 330 + (h % 60) - early;
    L.start = L.wake + 30 + ((h >>> 3) % 30);
    L.lunch = 710 + ((h >>> 5) % 35);
    L.lunchEnd = L.lunch + 40 + ((h >>> 7) % 20);
    L.end = 1050 + ((h >>> 9) % 60);
    L.bed = Math.min(1430, 1230 + ((h >>> 11) % 60) + (has("restless") ? NPC_TRAITS.restless.late : 0) - early);
    if (job.shop) {
      L.start = Math.max(L.start, 410 + (h % 20));
      L.end = 1130 + (h % 20);
    }
    // Where the work is.
    let work = null;
    if (res.stallId) {
      const stall = town.props.find((p) => p.id === res.stallId);
      L.spots.push({ x: stall.work.x, y: stall.work.y, act: "sell", face: stall.work.face }, { x: stall.work.x, y: stall.work.y, act: "sell", face: "down" });
      L.shop = true;
      L.start = Math.max(L.start, 410 + (h % 20));
      L.end = 1100 + (h % 30);
    } else if (job.inside) {
      L.kind = "inside";
      work = origin;
    } else if (job.away) {
      L.kind = "away";
      L.away = town.aways.slice().sort((a, b) => Math.hypot(a.x - hx, a.y - hy) - Math.hypot(b.x - hx, b.y - hy))[0];
    } else if (job.patrol && !job.kit) {
      L.kind = "patrol";
      L.nightShift = role === "Guard" && h % 2 === 0;
    } else if (job.porter) {
      const workshops = buildings.filter((b) => !b.wall && b.entryX !== undefined && !RESIDENTIAL.has(b.kind));
      const from = workshops.length ? near(workshops, hx, hy)[h % Math.min(3, workshops.length)] : home;
      const to = town.plaza[h % town.plaza.length];
      if (from) L.spots.push({ x: from.entryX, y: from.entryY, act: "load", face: "up" });
      L.spots.push({ x: to.x, y: to.y, act: "carry", face: "down" });
      L.period = 14 + (h % 8);
    } else if (job.field && !job.pen) {
      const field = fieldNear(hx, hy);
      if (field) {
        L.kind = "field";
        L.fieldIdx = field.i;
      }
    } else {
      // A workplace with a kit, a post at the door, a pen, or a mix.
      const sites = job.sites || [];
      work = (origin && sites.includes(origin.kind)) ? origin
        : near(buildings.filter((b) => sites.includes(b.kind) && b.entryX !== undefined), hx, hy)[0]
        || (job.homeOk ? home : origin) || home;
      if (work) {
        for (const kind of job.kit || []) {
          let props = propsAt(work, kind);
          if (!props.length) {
            const placed = placeProp(work, kind);
            if (placed) props = [placed];
          }
          for (const prop of props.slice(0, 2)) L.spots.push({ x: prop.work.x, y: prop.work.y, act: job.acts[kind], face: prop.work.face });
        }
        if (job.post) {
          const post = { x: work.entryX, y: work.entryY, act: job.post, face: { south: "down", north: "up", east: "right", west: "left" }[work.doorSide] || "down" };
          L.spots.push(post);
          if (job.shop) L.spots.push(post, post);
        }
      }
      if (job.pen) {
        const pen = pens.filter((p) => !p.sty).map((p) => ({ p, d: Math.hypot(p.x + p.w / 2 - (work?.entryX ?? hx), p.y + p.h / 2 - (work?.entryY ?? hy)) })).filter((e) => e.d < TILE * 30).sort((a, b) => a.d - b.d)[0]?.p;
        if (pen) {
          const r = lifeRect(pen);
          for (let i = 0; i < 3; i += 1) {
            const tx = r.tx + 1 + ((h >>> (i * 3)) % Math.max(1, r.w - 2));
            const ty = r.ty + 1 + ((h >>> (i * 3 + 1)) % Math.max(1, r.h - 2));
            L.spots.push({ ...tileCenter(tx, ty), act: job.pen, face: i % 2 ? "left" : "right" });
          }
        } else if (job.field) {
          const field = fieldNear(hx, hy);
          if (field) {
            L.kind = "field";
            L.fieldIdx = field.i;
          }
        }
      }
      if (job.patrol) L.patrols = true;
    }
    if (L.kind === "spots" && !L.spots.length) {
      const at = work || home;
      if (at?.entryX !== undefined) L.spots.push({ x: at.entryX, y: at.entryY, act: "sit", face: "down" });
      else L.kind = "patrol";
    }
    // Chores at home before work and after it.
    if (home) {
      for (const prop of town.props) {
        if (prop.buildingId !== home.id || !prop.work) continue;
        const act = { woodpile: "chop", coop: "feed", washline: "wash", beehive: "tend", hay: "fork", trough: "water" }[prop.kind];
        if (act) L.chores.push({ x: prop.work.x, y: prop.work.y, act, face: prop.work.face });
      }
    }
    // Midday and evening.
    const outgoing = (res.personality || "")[0] === "E";
    L.lunchAt = L.shop ? "work" : outgoing && random() < 0.6 ? "plaza" : home && L.kind !== "away" && random() < 0.7 ? "home" : "work";
    if (L.kind === "away") L.lunchAt = "away";
    L.evening = has("pious") && town.shrine ? "shrine"
      : has("restless") ? "tavern"
        : has("cheerful") ? "plaza"
          : outgoing && random() < 0.5 ? (random() < 0.5 ? "tavern" : "plaza")
            : "home";
    if (L.evening === "tavern" && !town.tavern) L.evening = "plaza";
    res.life = L;
    res.wander = false;
  }
  return town;
}

// ---------------------------------------------------------------- The day, hour by hour

function lifeInside(building, act) {
  return { key: `in:${building.id}`, x: building.x, y: building.y, inside: true, bId: building.id, act };
}

function lifeSpot(spot, key) {
  return { key, x: spot.x, y: spot.y, act: spot.act, face: spot.face };
}

function plazaGoal(L, m, act, period = 45) {
  const seats = L.town.seats;
  const turn = L.seed + Math.floor(m / period);
  if (act === "sit" && seats?.length && turn % 3 !== 0) {
    const seat = seats[turn % seats.length];
    return { key: `seat:${seat.x},${seat.y}`, x: seat.x, y: seat.y, act, face: seat.face };
  }
  const list = L.town.plaza;
  const spot = list[(L.seed + Math.floor(m / period)) % list.length];
  return { key: `plaza:${spot.x},${spot.y}:${act}`, x: spot.x, y: spot.y, act, face: "down" };
}

function homeGoal(L, m) {
  if (L.home) return lifeInside(L.home);
  return plazaGoal(L, m, "sit");
}

function workGoal(npc, m) {
  const L = npc.life;
  switch (L.kind) {
    case "inside":
      return L.home ? lifeInside(L.home) : plazaGoal(L, m, "sit");
    case "away":
      return { key: `away:${L.away.x},${L.away.y}`, x: L.away.x, y: L.away.y, inside: true, away: true };
    case "patrol":
      return patrolGoal(L, m);
    case "field": {
      const field = L.town.fields[L.fieldIdx];
      const tiles = field.tiles;
      const idx = (L.seed % tiles.length + Math.floor(m / 5)) % tiles.length;
      const spot = tiles[idx];
      const act = m < 620 ? "hoe" : m < 860 ? "water" : "harvest";
      return { key: `field:${idx}`, x: spot.x, y: spot.y, act, face: Math.abs(spot.ty) % 2 ? "left" : "right" };
    }
    default: {
      const spots = L.spots;
      const idx = (L.seed + Math.floor(m / L.period)) % spots.length;
      return lifeSpot(spots[idx], `work:${idx}`);
    }
  }
}

function patrolGoal(L, m) {
  const list = L.town.patrol;
  const idx = (L.seed + Math.floor(m / 12)) % list.length;
  const spot = list[idx];
  return { key: `patrol:${idx}`, x: spot.x, y: spot.y, act: "patrol", face: ["down", "left", "right", "up"][idx % 4] };
}

function lunchGoal(npc, m) {
  const L = npc.life;
  if (L.lunchAt === "plaza") return plazaGoal(L, m, "eat", 999);
  if (L.lunchAt === "home") return homeGoal(L, m);
  if (L.lunchAt === "away") return workGoal(npc, m);
  if (L.kind === "field") return L.home ? homeGoal(L, m) : plazaGoal(L, m, "eat", 999);
  if (L.kind === "spots" && L.spots.length) return lifeSpot({ ...L.spots[0], act: "eat" }, "lunch");
  return workGoal(npc, m);
}

function eveningGoal(npc, m) {
  const L = npc.life;
  const town = L.town;
  if (L.evening === "tavern" && town.tavern) return lifeInside({ id: town.tavern.id, x: town.tavern.entryX, y: town.tavern.entryY }, "eat");
  if (L.evening === "shrine" && town.shrine) return { key: "shrine", x: town.shrine.entryX, y: town.shrine.entryY, act: "pray", face: { south: "up", north: "down", east: "left", west: "right" }[town.shrine.doorSide] || "up" };
  if (L.evening === "plaza") return plazaGoal(L, m, "chat", 40);
  if (L.chores.length && m < L.end + 60) return lifeSpot(L.chores[(L.seed + 1) % L.chores.length], "evening-chore");
  return homeGoal(L, m);
}

function lifeGoal(npc, m = worldClock) {
  const L = npc.life;
  if (!L) return null;
  if (L.kind === "camp") {
    if (m >= 1200 || m < 360) return { key: "camp", x: L.seat.x, y: L.seat.y, act: "rest", face: L.seat.face };
    return null;
  }
  if (L.nightShift) {
    if (m >= 1200 || m < 360) return patrolGoal(L, m);
    if (m >= 400 && m < 930) return homeGoal(L, m);
    if (m >= 930 && m < 1180) return eveningGoal(npc, m);
    return homeGoal(L, m);
  }
  if (m < L.wake || m >= L.bed) return homeGoal(L, m);
  if (m < L.start) {
    if (L.chores.length && L.kind !== "away") return lifeSpot(L.chores[L.seed % L.chores.length], "chore");
    return homeGoal(L, m);
  }
  if (m >= L.lunch && m < L.lunchEnd) return lunchGoal(npc, m);
  if (m < L.end) {
    if (L.patrols && Math.floor(m / 60) % 3 === 1) return patrolGoal(L, m);
    return workGoal(npc, m);
  }
  return eveningGoal(npc, m);
}

// ---------------------------------------------------------------- Getting about

function lifeGrid(chunk) {
  if (chunk.lifeGrid) return chunk.lifeGrid;
  const n = CHUNK_TILES;
  const grid = new Uint8Array(n * n);
  for (let ty = 0; ty < n; ty += 1) {
    for (let tx = 0; tx < n; tx += 1) {
      const t = chunk.tiles[ty]?.[tx];
      let cost = 4;
      if (!t || !terrainIsWalkable(t) || t === "shallow" || t === "marsh") cost = 0;
      else if (t === "path" || t === "plaza" || String(t).startsWith("bridge")) cost = 2;
      else if (t === "yard" || t === "dirt" || t === "garden" || t === "grave") cost = 3;
      else if (t === "field") cost = 5;
      grid[ty * n + tx] = cost;
    }
  }
  const baseTx = chunk.cx * n;
  const baseTy = chunk.cy * n;
  const mark = (x0, y0, x1, y1, value) => {
    const tx0 = Math.max(0, Math.floor(x0 / TILE) - baseTx);
    const ty0 = Math.max(0, Math.floor(y0 / TILE) - baseTy);
    const tx1 = Math.min(n - 1, Math.floor(x1 / TILE) - baseTx);
    const ty1 = Math.min(n - 1, Math.floor(y1 / TILE) - baseTy);
    for (let ty = ty0; ty <= ty1; ty += 1) {
      for (let tx = tx0; tx <= tx1; tx += 1) {
        const cx = (baseTx + tx) * TILE + TILE / 2;
        const cy = (baseTy + ty) * TILE + TILE / 2;
        if (cx > x0 && cx < x1 && cy > y0 && cy < y1) grid[ty * n + tx] = value === 0 ? 0 : Math.max(grid[ty * n + tx] && value, 0);
      }
    }
  };
  const structures = new Set(chunk.structures || []);
  for (const town of chunk.towns || []) for (const b of town.buildings) structures.add(b);
  for (let oy = -1; oy <= 1; oy += 1) for (let ox = -1; ox <= 1; ox += 1) {
    const other = chunks.get(chunkKey(chunk.cx + ox, chunk.cy + oy));
    for (const s of other?.structures || []) structures.add(s);
  }
  for (const s of structures) mark(s.x - PLAYER_RADIUS, s.y - PLAYER_RADIUS, s.x + s.w + PLAYER_RADIUS, s.y + s.h + PLAYER_RADIUS, 0);
  for (const pen of chunk.pens || []) mark(pen.x, pen.y, pen.x + pen.w, pen.y + pen.h, 7);
  for (const key of chunk.propTiles || []) {
    const [tx, ty] = key.split(",").map(Number);
    const lx = tx - baseTx;
    const ly = ty - baseTy;
    if (lx >= 0 && ly >= 0 && lx < n && ly < n) grid[ly * n + lx] = 0;
  }
  for (const town of chunk.towns || []) {
    for (const prop of town.life.props) {
      if (!prop.solid) continue;
      const lx = prop.tx - baseTx;
      const ly = prop.ty - baseTy;
      if (lx >= 0 && ly >= 0 && lx < n && ly < n) grid[ly * n + lx] = 0;
    }
  }
  chunk.lifeGrid = grid;
  return grid;
}

function lifeTileCost(tx, ty) {
  const cx = Math.floor(tx / CHUNK_TILES);
  const cy = Math.floor(ty / CHUNK_TILES);
  const chunk = chunks.get(chunkKey(cx, cy));
  if (!chunk) return 0;
  return lifeGrid(chunk)[(ty - cy * CHUNK_TILES) * CHUNK_TILES + (tx - cx * CHUNK_TILES)];
}

// A* over tiles, preferring streets. Returns tile centres to walk, or null.
function findLifePath(fromX, fromY, toX, toY, limit = 3200) {
  return runSteps(lifePathSteps(fromX, fromY, toX, toY, limit));
}

// A long way round takes thousands of squares to work out, so it can be done a bit at a time.
function* lifePathSteps(fromX, fromY, toX, toY, limit = 3200) {
  const sx = Math.floor(fromX / TILE);
  const sy = Math.floor(fromY / TILE);
  const gx = Math.floor(toX / TILE);
  const gy = Math.floor(toY / TILE);
  if (sx === gx && sy === gy) return [];
  const key = (x, y) => (x + 30000) * 65536 + (y + 30000);
  const open = [];
  const g = new Map();
  const came = new Map();
  const push = (node) => {
    open.push(node);
    let i = open.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (open[p].f <= open[i].f) break;
      [open[p], open[i]] = [open[i], open[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = open[0];
    const last = open.pop();
    if (open.length) {
      open[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < open.length && open[l].f < open[m].f) m = l;
        if (r < open.length && open[r].f < open[m].f) m = r;
        if (m === i) break;
        [open[m], open[i]] = [open[i], open[m]];
        i = m;
      }
    }
    return top;
  };
  g.set(key(sx, sy), 0);
  push({ x: sx, y: sy, f: 0 });
  let expanded = 0;
  while (open.length && expanded < limit) {
    const node = pop();
    const nk = key(node.x, node.y);
    if (node.x === gx && node.y === gy) {
      const path = [];
      let k = nk;
      let x = node.x;
      let y = node.y;
      while (k !== key(sx, sy)) {
        path.push(tileCenter(x, y));
        const prev = came.get(k);
        x = prev.x;
        y = prev.y;
        k = key(x, y);
      }
      return path.reverse();
    }
    expanded += 1;
    if (expanded % 24 === 0) yield;
    const base = g.get(nk);
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = node.x + ox;
      const y = node.y + oy;
      const goal = x === gx && y === gy;
      const cost = goal ? Math.max(2, lifeTileCost(x, y) || 2) : lifeTileCost(x, y);
      if (!cost) continue;
      if (typeof fenceBetweenTiles === "function" && fenceBetweenTiles(node.x, node.y, x, y)) continue;
      const k = key(x, y);
      const tentative = base + cost;
      if (tentative >= (g.get(k) ?? Infinity)) continue;
      g.set(k, tentative);
      came.set(k, { x: node.x, y: node.y });
      push({ x, y, f: tentative + (Math.abs(x - gx) + Math.abs(y - gy)) * 2 });
    }
  }
  return null;
}

// ---------------------------------------------------------------- Live townsfolk

const townLive = new Map();
let townCensusTimer = 0;
// Milliseconds a frame for finding the way, and the searches still going.
let townPathBudget = 0;
const lifeSearches = new WeakMap();

function lifeChunkAt(x, y) {
  return chunks.get(chunkKey(worldToChunk(x), worldToChunk(y))) || null;
}

function isResidentLive(id) {
  const record = townLive.get(id);
  if (!record) return false;
  const chunk = chunks.get(record.key);
  if (!chunk) return false;
  return chunk.npcs.includes(record.npc) || !!chunk.indoors?.includes(record.npc);
}

function detachNpc(npc) {
  const record = townLive.get(npc.id);
  const chunk = record ? chunks.get(record.key) : null;
  if (chunk) {
    let i = chunk.npcs.indexOf(npc);
    if (i >= 0) chunk.npcs.splice(i, 1);
    i = chunk.indoors ? chunk.indoors.indexOf(npc) : -1;
    if (i >= 0) chunk.indoors.splice(i, 1);
  }
  if (nearestNpc === npc) nearestNpc = null;
}

function attachNpc(npc, chunk, indoors) {
  chunk.lifeful = true;
  if (indoors) (chunk.indoors ||= []).push(npc);
  else chunk.npcs.push(npc);
  townLive.set(npc.id, { npc, key: chunkKey(chunk.cx, chunk.cy) });
}

function standAt(npc, x, y) {
  npc.x = npc.fromX = npc.targetX = x;
  npc.y = npc.fromY = npc.targetY = y;
  npc.moving = false;
  npc.moveProgress = 0;
}

// Put someone where the clock says they are. Returns false if that spot isn't loaded.
function placeResident(src) {
  const goal = lifeGoal(src, worldClock);
  if (!goal) return false;
  const chunk = lifeChunkAt(goal.x, goal.y);
  if (!chunk) return false;
  const npc = { ...src };
  restoreNpc(npc);
  npc.wander = false;
  standAt(npc, goal.x, goal.y);
  npc.goal = goal;
  npc.goalKey = goal.key;
  npc.goalTimer = Math.random() * LIFE_GOAL_EVERY;
  npc.path = null;
  npc.chatter = 6 + Math.random() * 14;
  if (goal.inside) {
    npc.inside = goal;
    npc.act = null;
  } else {
    npc.act = goal.act;
    npc.facing = goal.face || "down";
  }
  attachNpc(npc, chunk, !!goal.inside);
  return true;
}

function townCensus(only = null) {
  const gone = worldMemory.recruited || {};
  const towns = new Set();
  if (only) for (const town of only) towns.add(town);
  else {
    for (const chunk of chunks.values()) for (const town of chunk.towns || []) towns.add(town.model);
    // Forget anyone whose chunk has been unloaded.
    for (const [id, record] of townLive) if (!chunks.has(record.key)) townLive.delete(id);
  }
  for (const model of towns) {
    for (const res of model.residents) {
      if (!res.life || res.role === "Tavernkeep" || gone[res.id] || isResidentLive(res.id)) continue;
      placeResident(res);
    }
  }
}

function moveToChunkOf(npc, indoors) {
  const chunk = lifeChunkAt(npc.x, npc.y);
  detachNpc(npc);
  if (chunk) attachNpc(npc, chunk, indoors);
  else townLive.delete(npc.id);
}

function lifeCurrentGoal(npc, delta) {
  npc.goalTimer = (npc.goalTimer || 0) - delta;
  if (npc.goalTimer <= 0 || !npc.goal) {
    npc.goalTimer = LIFE_GOAL_EVERY;
    npc.goal = lifeGoal(npc, worldClock);
  }
  return npc.goal;
}

function playerOnTile(x, y) {
  return Math.abs(player.x - x) < TILE * 0.6 && Math.abs(player.y - y) < TILE * 0.6;
}

function tickIndoor(npc, delta, near) {
  const goal = lifeCurrentGoal(npc, delta);
  if (!goal || (goal.inside && goal.key === npc.inside?.key)) return;
  const door = npc.inside || goal;
  if (near) {
    if (playerOnTile(door.x, door.y)) return;
    standAt(npc, door.x, door.y);
    npc.inside = null;
    npc.goalKey = null;
    npc.facing = "down";
    moveToChunkOf(npc, false);
    return;
  }
  // Out of sight: they're simply there.
  standAt(npc, goal.x, goal.y);
  npc.goalKey = goal.key;
  if (goal.inside) {
    npc.inside = goal;
    moveToChunkOf(npc, true);
  } else {
    npc.inside = null;
    npc.act = goal.act;
    npc.facing = goal.face || "down";
    moveToChunkOf(npc, false);
  }
}

function tickOutdoor(npc, delta, near) {
  if (npc === activeNpc || npc.inCombat || npc.knockedOut) {
    if (npc === activeNpc) npc.act = null;
    return;
  }
  if (npc.moving) {
    npc.moveProgress = Math.min(1, npc.moveProgress + delta / LIFE_STEP);
    npc.x = npc.fromX + (npc.targetX - npc.fromX) * npc.moveProgress;
    npc.y = npc.fromY + (npc.targetY - npc.fromY) * npc.moveProgress;
    if (npc.moveProgress < 1) return;
    standAt(npc, npc.targetX, npc.targetY);
    const record = townLive.get(npc.id);
    if (record && record.key !== chunkKey(worldToChunk(npc.x), worldToChunk(npc.y))) moveToChunkOf(npc, false);
  }
  const goal = lifeCurrentGoal(npc, delta);
  if (!goal) {
    // A traveller by day just ambles about.
    npc.wander = true;
    npc.act = null;
    npc.goalKey = null;
    return;
  }
  npc.wander = false;
  if (goal.key !== npc.goalKey) {
    npc.goalKey = goal.key;
    npc.path = null;
    npc.pathFails = 0;
    npc.pathWait = 0;
  }
  const atGoal = Math.abs(npc.x - goal.x) < 2 && Math.abs(npc.y - goal.y) < 2;
  if (!near) {
    if (atGoal && !goal.inside) return;
    standAt(npc, goal.x, goal.y);
    if (goal.inside) {
      npc.inside = goal;
      npc.act = null;
      moveToChunkOf(npc, true);
    } else {
      npc.act = goal.act;
      npc.facing = goal.face || npc.facing;
      moveToChunkOf(npc, false);
    }
    return;
  }
  if (atGoal) {
    if (goal.inside) {
      npc.inside = goal;
      npc.act = null;
      moveToChunkOf(npc, true);
      return;
    }
    npc.act = goal.act;
    if (goal.face) npc.facing = goal.face;
    return;
  }
  npc.act = null;
  if (!npc.path) {
    if (npc.pathWait > 0) {
      npc.pathWait -= delta;
      return;
    }
    if (townPathBudget <= 0) return;
    const wanted = `${npc.x},${npc.y}>${goal.x},${goal.y}`;
    let search = lifeSearches.get(npc);
    if (search?.wanted !== wanted) {
      search = { wanted, steps: lifePathSteps(npc.x, npc.y, goal.x, goal.y) };
      lifeSearches.set(npc, search);
    }
    const began = performance.now();
    let step;
    do step = search.steps.next();
    while (!step.done && performance.now() - began < townPathBudget);
    townPathBudget -= performance.now() - began;
    if (!step.done) return;
    lifeSearches.delete(npc);
    npc.path = step.value;
    if (!npc.path) {
      npc.pathFails = (npc.pathFails || 0) + 1;
      npc.pathWait = 2.5;
      // Stuck for good: off where no one is looking, they just get there.
      if (npc.pathFails >= 3 && !actorOnScreen(npc, camera())) {
        standAt(npc, goal.x, goal.y);
        moveToChunkOf(npc, !!goal.inside);
        if (goal.inside) npc.inside = goal;
      }
      return;
    }
    npc.blockWait = 0;
  }
  const next = npc.path[0];
  if (!next) {
    npc.path = null;
    return;
  }
  if (playerOnTile(next.x, next.y) || companionOnTile(next.x, next.y)) {
    npc.blockWait = (npc.blockWait || 0) + delta;
    if (npc.blockWait > 3) {
      npc.path = null;
      npc.pathWait = 1;
    }
    return;
  }
  npc.path.shift();
  npc.fromX = npc.x;
  npc.fromY = npc.y;
  npc.targetX = next.x;
  npc.targetY = next.y;
  npc.moveProgress = 0;
  npc.moving = true;
  npc.facing = lifeFace(npc.x, npc.y, next.x, next.y);
}

function companionOnTile(x, y) {
  if (typeof party !== "function") return false;
  return party().some((comp) => Math.abs((comp.x ?? -1e9) - x) < TILE * 0.6 && Math.abs((comp.y ?? -1e9) - y) < TILE * 0.6);
}

function updateTownLife(delta) {
  townPathBudget = 2;
  townCensusTimer -= delta;
  if (townCensusTimer <= 0) {
    townCensusTimer = 2;
    townCensus();
  }
  const pcx = worldToChunk(gameMode === "world" ? player.x : (worldReturnPosition?.x ?? player.x));
  const pcy = worldToChunk(gameMode === "world" ? player.y : (worldReturnPosition?.y ?? player.y));
  const townView = gameMode === "world" ? camera() : null;
  for (const chunk of [...chunks.values()]) {
    // Anyone you could be looking at walks: nobody blinks from place to place.
    const near = gameMode === "world" && ((Math.abs(chunk.cx - pcx) <= 2 && Math.abs(chunk.cy - pcy) <= 2) || chunkNearView(chunk, townView, TILE * 4));
    if (chunk.indoors?.length) for (const npc of [...chunk.indoors]) tickIndoor(npc, delta, near);
    if (!chunk.lifeful) continue;
    for (const npc of [...chunk.npcs]) {
      if (npc.life) tickOutdoor(npc, delta, near);
    }
  }
  if (gameMode === "world") {
    updateChatter(delta);
    updatePartyTalk(delta);
  }
}

// Things people say as you pass, about what they're doing.
function updateChatter(delta) {
  if (activeNpc || combatState) return;
  const pcx = worldToChunk(player.x);
  const pcy = worldToChunk(player.y);
  for (let oy = -1; oy <= 1; oy += 1) for (let ox = -1; ox <= 1; ox += 1) {
    const chunk = chunks.get(chunkKey(pcx + ox, pcy + oy));
    if (!chunk) continue;
    for (const npc of chunk.npcs) {
      if (!npc.act && !npc.adventurer) continue;
      npc.chatter = (npc.chatter ?? 8) - delta;
      if (npc.chatter > 0 || npc.speechTimer > 0) continue;
      npc.chatter = 14 + Math.random() * 22;
      if (Math.hypot(npc.x - player.x, npc.y - player.y) > TILE * 5) continue;
      const pool = [...(ACTS[npc.act]?.say || [])];
      for (const id of npcTraits(npc)) pool.push(...(NPC_TRAITS[id]?.say || []));
      if (npc.adventurer) pool.push(...(ADV_MOTIVES[npc.adventurer.motive]?.say || []));
      if (typeof storyChatter === "function") pool.push(...storyChatter());
      if (!pool.length) continue;
      npc.speech = randomChoice(Math.random, pool);
      npc.speechTimer = 3.2;
    }
  }
}

// ---------------------------------------------------------------- Adventurers

const ADV_MOTIVES = {
  glory: { label: "Glory-seeker", dc: 9, weight: 18, say: ["Songs don't write themselves.", "Looking for a real fight."], yes: ["Finally, someone with ambition! I'm in.", "Glory waits for no one. Let's go."], no: ["You? Come back with a reputation."] },
  wander: { label: "Wanderer", dc: 12, weight: 20, say: ["Never stay anywhere long.", "Where are you headed?"], yes: ["Why not? One road's as good as another.", "Lead on. I've nowhere to be."], no: ["I like my own pace."] },
  faith: { label: "Pilgrim", dc: 13, weight: 10, say: ["The road is a prayer.", "Blessings on your way."], yes: ["Perhaps the gods sent you. I'll come.", "My path runs with yours a while."], no: ["My vows take me elsewhere."] },
  vengeance: { label: "Avenger", dc: 14, weight: 12, say: ["I'm hunting someone.", "Don't ask why."], yes: ["If you're going where the monsters are, I'm with you."], no: ["I've a debt to settle alone."] },
  coin: { label: "Sellsword", dc: 17, weight: 22, hire: true, say: ["My blade's for hire.", "Coin first, then questions."], yes: ["Gold spoke loudest. Let's go."], no: ["Not for free, friend."] },
  loner: { label: "Loner", dc: 19, weight: 14, say: ["...", "I work alone."], yes: ["...Fine. Don't make me regret it."], no: ["No."] },
};

const ADV_CLASSES = ["fighter", "fighter", "ranger", "rogue", "cleric", "druid", "wizard", "bard"];
const ADV_PROPS = { fighter: "sword", ranger: "bow", rogue: "satchel", cleric: "lantern", druid: "staff", wizard: "staff", bard: "lute" };

function makeAdventurer(random, id, x, y, ancestryTable = null) {
  const classId = randomChoice(random, ADV_CLASSES);
  const motive = weightedChoice(random, Object.entries(ADV_MOTIVES).map(([key, m]) => [key, key === "faith" && classId === "cleric" ? m.weight * 4 : m.weight]));
  const ancestry = weightedChoice(random, ancestryTable || ancestryWeights.road);
  const gender = weightedChoice(random, genderWeights.road);
  const appearance = makeAppearance(random, ancestry, gender, "Traveler");
  appearance.prop = ADV_PROPS[classId] || "sword";
  const npc = {
    id, name: `${randomChoice(random, firstNames)} ${randomChoice(random, surnames)}`,
    role: "Adventurer", mood: randomChoice(random, moods), ancestry, gender, personality: weightedChoice(random, mbtiWeights),
    areaId: "road", dc: 11 + Math.floor(random() * 4), hook: randomChoice(random, hooks), secret: randomChoice(random, secrets),
    hasFullDialogue: false, x, y, fromX: x, fromY: y, targetX: x, targetY: y, anchorX: x, anchorY: y,
    moveProgress: 0, moving: false, facing: randomChoice(random, ["up", "down", "left", "right"]), wander: false, wait: 1 + random() * 4,
    talked: false, helped: false, revealed: false, interacted: false, lineIndex: 0, speech: "", speechTimer: 0, trust: 0,
    homeName: "On the road", workName: COMPANION_CLASSES[classId].name, district: "", serviceTags: [], goods: [],
    appearance, adventurer: { classId, motive },
  };
  npcTraits(npc);
  return npc;
}

function hireFee(npc) {
  return 20 + 15 * (player.level || 1) + (npcTraits(npc).includes("greedy") ? 25 : 0);
}

function isWorkingFolk(npc) {
  if (npc.adventurer) return false;
  return !["Patron", "Minstrel", "Drover", "Traveler", "Card Player"].includes(npc.role);
}

// How hard it is to talk someone into the road. Working folk have lives here.
joinDc = function joinDcByLife(npc) {
  if (npc.attitude === 0) return 99;
  const shift = [8, 4, 0, -2, -4][npc.attitude] ?? 0;
  const traitShift = npcTraits(npc).reduce((sum, id) => sum + (NPC_TRAITS[id]?.join || 0), 0);
  if (npc.adventurer) return clamp((ADV_MOTIVES[npc.adventurer.motive]?.dc ?? 13) + shift + traitShift, 5, 28);
  if (!isWorkingFolk(npc)) return clamp(16 + shift + traitShift, 8, 28);
  return Math.max(25, 25 + [5, 3, 1, 0, 0][npc.attitude] + Math.max(0, traitShift));
};

const WORK_EXCUSES = {
  Smith: "Who'd keep the forge lit?", Farmer: "And leave the harvest to rot?", Baker: "Half the town eats my bread.",
  Guard: "My post is here.", "Watch Captain": "This town is my charge.", Priest: "The shrine needs keeping.",
  Merchant: "My stock won't sell itself.", Miller: "The mill doesn't stop.", Herbalist: "People here need their remedies.",
  Stablehand: "The horses need me.", Tanner: "I've hides curing.", Fletcher: "I've an order of arrows due.",
  Carpenter: "I've a roof promised by the new moon.",
};

function joinLine(npc, success) {
  if (npc.adventurer) {
    const motive = ADV_MOTIVES[npc.adventurer.motive];
    return `"${randomChoice(Math.random, success ? motive.yes : motive.no)}"`;
  }
  if (success) return `"${randomChoice(Math.random, isWorkingFolk(npc) ? ["...Gods help me, I'm actually saying yes.", "I've always wondered what's out there. All right."] : ["Fine. I'll get my things.", "Lead on, then."])}"`;
  if (isWorkingFolk(npc)) return `"${WORK_EXCUSES[npc.role] || randomChoice(Math.random, ["I've a life here.", "I've work to do. Find a sellsword."])} Try the inn; adventurers drink there."`;
  return `"${randomChoice(Math.random, ["Not today.", "You'll get me killed. No.", "I'd want to know you better first."])}"`;
}

// ---------------------------------------------------------------- Hooking into the world

{
  const baseVillageEntities = villageEntitiesForChunk;
  villageEntitiesForChunk = function villageEntitiesWithoutLife(cx, cy) {
    const slice = baseVillageEntities(cx, cy);
    slice.npcs = slice.npcs.filter((npc) => !npc.life);
    return slice;
  };

  const baseGenerateChunk = generateChunk;
  generateChunk = function generateChunkWithLife(cx, cy) {
    const chunk = baseGenerateChunk(cx, cy);
    if (chunk.lifeReady) return chunk;
    chunk.lifeReady = true;
    chunk.indoors ||= [];
    chunk.lifeProps = [];
    chunk.lifeFences = [];
    chunk.propTiles = new Set();
    chunk.towns = [];
    const inChunk = (x, y) => worldToChunk(x) === cx && worldToChunk(y) === cy;
    for (const settlement of chunkScope(cx, cy).settlements) {
      const model = settlementModel(settlement);
      if (!model.townLife) continue;
      chunk.towns.push({ buildings: model.buildings, life: model.townLife, model });
      for (const prop of model.townLife.props) {
        if (!inChunk(prop.x, prop.y)) continue;
        chunk.lifeProps.push(prop);
        if (prop.solid) chunk.propTiles.add(tileKey(prop.tx, prop.ty));
      }
      for (const fence of model.townLife.fences) if (inChunk(fence.x + fence.w / 2, fence.y + fence.h / 2)) chunk.lifeFences.push(fence);
    }
    chunk.lifeful = chunk.towns.length > 0;
    if (chunk.lifeful) {
      townCensus(chunk.towns.map((town) => town.model));
    } else if (chunk.areaProfile && chunk.areaProfile.id !== "village") {
      addWayfarer(chunk);
    }
    // Neighbours' walk grids may have been made without this chunk's buildings.
    for (let oy = -1; oy <= 1; oy += 1) for (let ox = -1; ox <= 1; ox += 1) {
      const other = chunks.get(chunkKey(cx + ox, cy + oy));
      if (other) other.lifeGrid = null;
    }
    return chunk;
  };

  // A lone adventurer on the road, with a camp they return to after dark.
  function addWayfarer(chunk) {
    const center = { x: chunk.cx * CHUNK_SIZE + CHUNK_SIZE / 2, y: chunk.cy * CHUNK_SIZE + CHUNK_SIZE / 2 };
    if (nearestRoadInfo(center.x, center.y).distance > TILE * 6) return;
    const random = worldRandom("wayfarer", chunk.cx, chunk.cy);
    if (random() > 0.16) return;
    const id = `${chunk.cx},${chunk.cy}:wayfarer`;
    if ((worldMemory.recruited || {})[id]) return;
    const spot = findClearPointInChunk(random, chunk, center, { waterBuffer: 2, structureMargin: TILE * 1.4 });
    if (!spot) return;
    const fireTx = Math.floor(spot.x / TILE) + 1;
    const fireTy = Math.floor(spot.y / TILE);
    const fire = tileCenter(fireTx, fireTy);
    if (!pointIsClearInChunk(fire.x, fire.y, chunk, {})) return;
    const adv = makeAdventurer(random, id, spot.x, spot.y);
    restoreNpc(adv);
    adv.homeName = "A camp by the road";
    adv.life = { kind: "camp", seat: { x: spot.x, y: spot.y, face: "right" }, seed: hashString(id) };
    attachNpc(adv, chunk, false);
    chunk.lifeProps.push({ id: `${id}:fire`, kind: "campfire", tx: fireTx, ty: fireTy, x: fire.x, y: fire.y, solid: true, seed: 3 });
    chunk.propTiles.add(tileKey(fireTx, fireTy));
    const roll = tileCenter(fireTx, fireTy + 1);
    if (pointIsClearInChunk(roll.x, roll.y, chunk, {})) chunk.lifeProps.push({ id: `${id}:roll`, kind: "bedroll", tx: fireTx, ty: fireTy + 1, x: roll.x, y: roll.y, solid: false, seed: 4 });
  }

  // Things in the way.
  const baseIsBlocked = isBlocked;
  isBlocked = function isBlockedWithProps(x, y, options = {}) {
    if (baseIsBlocked(x, y, options)) return true;
    if (gameMode !== "world" && !options.world) return false;
    const chunk = chunks.get(chunkKey(worldToChunk(x), worldToChunk(y)));
    return !!chunk?.propTiles?.has(tileKeyFromWorld(x, y));
  };

  const baseWorldMovement = updateWorldMovement;
  updateWorldMovement = function updateWorldMovementWithLife(delta) {
    baseWorldMovement(delta);
    updateTownLife(delta);
  };

  // Folk inside the inn of an evening, and adventurers who lodge there.
  const baseCreatePatrons = createTavernPatrons;
  createTavernPatrons = function createPatronsWithAdventurers(innKey = "tavern", innName = "Hearth & Harrow", settlement = null) {
    baseCreatePatrons(innKey, innName, settlement);
    const random = mulberry32(hashString(`${worldSeed}:tavern:adventurers:${innKey}`));
    const count = 1 + Math.floor(random() * 3);
    const table = settlement && !settlement.vale ? SETTLEMENT_WEIGHTS[settlement.flavor] : null;
    const gone = worldMemory.recruited || {};
    const spots = freeTavernSpots(random);
    for (let i = 0; i < count && spots.length; i += 1) {
      const spot = spots.shift();
      const adv = makeAdventurer(random, `adv:${innKey}:${i}`, spot.x, spot.y, table);
      if (gone[adv.id]) continue;
      adv.homeName = `Lodging at ${innName}`;
      adv.act = random() < 0.5 ? "eat" : null;
      restoreNpc(adv);
      tavernPatrons.push(adv);
    }
  };

  const baseEnterTavern = enterTavern;
  enterTavern = function enterTavernWithVisitors() {
    const inn = nearestTavern();
    const town = worldModel?.townLife;
    baseEnterTavern();
    tavernPatrons = tavernPatrons.filter((patron) => !patron.visitor);
    if (!inn || !town || !worldModel) return;
    const spots = freeTavernSpots(Math.random);
    const gone = worldMemory.recruited || {};
    for (const res of worldModel.residents) {
      if (!res.life || gone[res.id] || !spots.length) continue;
      const goal = lifeGoal(res, worldClock);
      if (!goal?.inside || goal.bId !== inn.id || res.life.kind === "inside") continue;
      const spot = spots.shift();
      const live = townLive.get(res.id)?.npc;
      const visitor = { ...(live || res), visitor: true, life: null, act: Math.random() < 0.6 ? "eat" : "chat", path: null, wander: false };
      restoreNpc(visitor);
      standAt(visitor, spot.x, spot.y);
      visitor.facing = randomChoice(Math.random, ["left", "right", "down"]);
      tavernPatrons.push(visitor);
    }
  };

  const baseLeaveTavern = leaveTavern;
  leaveTavern = function leaveTavernWithVisitors() {
    for (const patron of tavernPatrons) {
      if (!patron.visitor) continue;
      rememberNpc(patron);
      const live = townLive.get(patron.id)?.npc;
      if (live) restoreNpc(live);
    }
    baseLeaveTavern();
  };

  // Conversations show what someone's doing and what they're like.
  const baseOpenNpc = openNpc;
  openNpc = function openNpcWithLife(npc) {
    baseOpenNpc(npc);
    if (!npc || activeNpc !== npc) return;
    const traits = traitLabels(npc);
    if (traits.length) ui.npcMood.textContent = `${npc.mood} · ${traits.join(", ")}`;
    const work = lifeWorkLabel(npc);
    if (work) ui.npcWork.textContent = npc.adventurer ? work : `${npc.workName || npc.role} · ${work}`;
    if (npc.life || npc.adventurer) npc.facing = lifeFace(npc.x, npc.y, player.x, player.y);
  };

  // Companions lend a hand with what they know.
  const baseRollEdges = rollEdges;
  rollEdges = function rollEdgesWithHelp(ability, options = {}) {
    const edges = baseRollEdges(ability, options);
    if (!options.skill || options.attack || options.save || combatState || options.noHelp) return edges;
    if (options.skill === "stealth" || options.skill === "sleight") return edges;
    if (typeof party !== "function") return edges;
    const helper = party().find((comp) => comp.hp > 0 && companionNear(comp) && companionSkills(comp).includes(options.skill));
    if (helper) edges.adv.push(`${helper.name} helps`);
    return edges;
  };
}

function freeTavernSpots(random) {
  const taken = roomPeople().map((a) => tileKeyFromWorld(a.x, a.y));
  const spots = [];
  for (let ty = room ? 2 : 3; ty <= tavernSize.h - 3; ty += 1) {
    for (let tx = room ? 1 : 2; tx <= tavernSize.w - 2; tx += 1) {
      const x = tx * TILE + TILE / 2;
      const y = ty * TILE + TILE / 2;
      if (isTavernBlocked(x, y) || taken.includes(tileKeyFromWorld(x, y)) || (tx === tavernSize.w / 2 && ty >= tavernSize.h - 3)) continue;
      spots.push({ x, y, r: random() });
    }
  }
  return spots.sort((a, b) => a.r - b.r);
}

const CLASS_HELP = {
  fighter: ["athletics", "intimidation"], ranger: ["survival", "perception", "nature"], rogue: ["investigation", "acrobatics"],
  cleric: ["medicine", "religion", "insight"], druid: ["nature", "medicine", "animal"], wizard: ["arcana", "history", "investigation"],
  bard: ["persuasion", "performance", "deception"],
};
const ROLE_HELP = {
  Smith: ["athletics"], Herbalist: ["medicine", "nature"], "Hedge Healer": ["medicine"], Scout: ["perception", "survival"],
  Hunter: ["survival", "perception"], Farmer: ["nature", "animal"], Shepherd: ["animal"], Goatherd: ["animal"], Stablehand: ["animal"],
  Priest: ["religion", "insight"], Scribe: ["history", "investigation"], Merchant: ["persuasion", "insight"], Peddler: ["persuasion", "deception"],
  Guard: ["perception", "intimidation"], "Watch Captain": ["intimidation", "insight"], Woodcutter: ["athletics", "survival"], Tanner: ["survival"],
  Fletcher: ["perception"], Carpenter: ["investigation"],
};
const BEAST_HELP = { dog: ["perception", "survival"], raven: ["perception"], cat: ["perception"], horse: ["athletics"], deer: ["perception"] };

function companionSkills(comp) {
  if (comp.ctype === "animal") return BEAST_HELP[comp.animalType] || [];
  if (comp.ctype !== "person") return [];
  return [...new Set([...(CLASS_HELP[comp.classId] || []), ...(ROLE_HELP[comp.npc?.role] || [])])];
}

// Now and then someone in the party has something to say.
let partyTalkTimer = 90;
function updatePartyTalk(delta) {
  if (typeof party !== "function" || !party().length || combatState || gameMode !== "world") return;
  partyTalkTimer -= delta;
  if (partyTalkTimer > 0) return;
  partyTalkTimer = 80 + Math.random() * 80;
  const people = party().filter((comp) => comp.ctype === "person" && comp.hp > 0);
  if (!people.length) return;
  const comp = randomChoice(Math.random, people);
  const dark = ambientFor(worldClock).dark > 0.45;
  const pool = {
    reckless: ["Are we going to hit something soon?", "I'm getting rusty."],
    cautious: ["Let's not rush into anything.", "Keep an eye on the treeline."],
    protective: ["Stay close. I've got your back.", "Shout if you need me."],
    steady: ["Good road, this.", "We're making fair time."],
  }[comp.temper || "steady"].slice();
  if (dark) pool.push("It's getting dark. An inn would be welcome.", "Night roads breed trouble.");
  for (const id of comp.traits || []) pool.push(...(NPC_TRAITS[id]?.say || []));
  logEvent("Party", `${comp.name}: "${randomChoice(Math.random, pool)}"`);
}

// ---------------------------------------------------------------- Drawing

function propWood(shadeAmount = 0) {
  return shade("#7a5a36", shadeAmount);
}

function drawLifeProp(prop, cam, now, detail = 2) {
  const x = atX(prop, cam);
  const y = atY(prop, cam);
  const b = y + 14; // ground line
  const s = prop.seed || 0;
  if (detail === 0) {
    fillEllipse(x, b - 6, 12, 8, "#6b5236");
    return;
  }
  switch (prop.kind) {
    case "anvil":
      groundShadow(x, b, 14);
      ctx.fillStyle = "#5a3f27";
      ctx.fillRect(x - 6, b - 12, 12, 12);
      ctx.fillStyle = "#3a3d42";
      ctx.fillRect(x - 12, b - 19, 20, 6);
      ctx.fillRect(x - 5, b - 14, 9, 3);
      fillPolygon("#3a3d42", x + 8, b - 19, x + 15, b - 19, x + 8, b - 15);
      strokeLine(x - 12, b - 19, x + 8, b - 19, "#7c8188", 1.2);
      break;
    case "quench":
      groundShadow(x, b, 11);
      fillEllipse(x, b - 9, 10, 11, "#6f4a28");
      ctx.fillStyle = "#332217";
      ctx.fillRect(x - 10, b - 13, 20, 1.6);
      ctx.fillRect(x - 10, b - 6, 20, 1.6);
      fillEllipse(x, b - 19, 9, 3.4, "#3f6f86");
      break;
    case "coal": {
      groundShadow(x, b, 14);
      fillEllipse(x, b - 5, 14, 7, "#26231f");
      fillEllipse(x - 3, b - 9, 8, 5, "#34302a");
      const glow = 0.5 + torchFlicker(now, s) * 0.5;
      for (let i = 0; i < 4; i += 1) fillCircle(x - 8 + i * 5, b - 6 - (i % 2) * 3, 1.4, `rgba(255,${120 + i * 20},40,${glow})`);
      renderState.frameLights.push({ x, y: b - 6, r: 60, color: "#ff8a3c", a: 0.4 * glow });
      break;
    }
    case "sawhorse":
      groundShadow(x, b, 15);
      for (const lx of [-10, 10]) {
        strokeLine(x + lx - 4, b, x + lx, b - 13, propWood(-0.1), 2.2);
        strokeLine(x + lx + 4, b, x + lx, b - 13, propWood(-0.1), 2.2);
      }
      ctx.fillStyle = "#c9a56b";
      ctx.fillRect(x - 17, b - 17, 34, 5);
      strokeLine(x - 17, b - 12, x + 17, b - 12, "#8e7044", 1);
      break;
    case "lumber":
      groundShadow(x, b, 16);
      for (let row = 0; row < 3; row += 1) {
        ctx.fillStyle = row % 2 ? "#b8925c" : "#a98250";
        ctx.fillRect(x - 16 + row, b - 6 - row * 5, 32 - row * 2, 5);
        strokeLine(x - 16 + row, b - 6 - row * 5, x + 16 - row, b - 6 - row * 5, "#e0c08a", 0.8);
      }
      break;
    case "barrels":
      groundShadow(x, b, 15);
      for (const bx of [-7, 7]) {
        fillEllipse(x + bx, b - 9, 7.5, 9.5, "#6f4a28");
        ctx.fillStyle = "#332217";
        ctx.fillRect(x + bx - 7.5, b - 13, 15, 1.6);
        ctx.fillRect(x + bx - 7.5, b - 6, 15, 1.6);
        fillEllipse(x + bx, b - 17.5, 6, 2.4, "#8c6538");
      }
      break;
    case "crates":
      groundShadow(x, b, 14);
      for (const [cx, cy, w] of [[-12, -12, 13], [0, -12, 13], [-6, -24, 12]]) {
        ctx.fillStyle = "#a07a46";
        ctx.fillRect(x + cx, b + cy, w, 12);
        ctx.strokeStyle = "#6a4d2a";
        ctx.lineWidth = 1;
        ctx.strokeRect(x + cx + 0.5, b + cy + 0.5, w - 1, 11);
        strokeLine(x + cx, b + cy, x + cx + w, b + cy + 12, "#6a4d2a", 1);
      }
      break;
    case "sacks":
      groundShadow(x, b, 14);
      for (const [sx, sy] of [[-7, 0], [7, 0], [0, -7]]) {
        fillEllipse(x + sx, b - 7 + sy, 7, 8, "#c9b183");
        strokeLine(x + sx - 3, b - 13 + sy, x + sx + 3, b - 13 + sy, "#8c7a52", 1.2);
      }
      break;
    case "cart":
      groundShadow(x, b, 18);
      ctx.fillStyle = "#8a6438";
      ctx.fillRect(x - 16, b - 18, 28, 9);
      ctx.fillStyle = "#6b4a28";
      ctx.fillRect(x - 16, b - 21, 28, 3);
      strokeLine(x + 12, b - 13, x + 22, b - 8, "#6b4a28", 2);
      fillCircle(x - 4, b - 6, 6, "#4a3520");
      fillCircle(x - 4, b - 6, 2, "#c9a56b");
      fillEllipse(x - 8, b - 22, 5, 3, "#c9b183");
      fillEllipse(x + 2, b - 22, 5, 3, "#c9b183");
      break;
    case "hay":
      groundShadow(x, b, 14);
      ctx.fillStyle = "#d4b85f";
      ctx.fillRect(x - 13, b - 14, 26, 14);
      ctx.fillStyle = "#e6cd78";
      ctx.fillRect(x - 13, b - 14, 26, 3);
      strokeLine(x - 5, b - 14, x - 5, b, "#9c8338", 1);
      strokeLine(x + 5, b - 14, x + 5, b, "#9c8338", 1);
      break;
    case "trough":
      groundShadow(x, b, 16);
      ctx.fillStyle = "#6b4a28";
      ctx.fillRect(x - 16, b - 11, 32, 10);
      ctx.fillStyle = "#4f7f99";
      ctx.fillRect(x - 14, b - 11, 28, 3);
      break;
    case "coop":
      groundShadow(x, b, 15);
      ctx.fillStyle = "#9a7448";
      ctx.fillRect(x - 13, b - 18, 26, 15);
      fillPolygon("#7a3d2f", x - 16, b - 17, x, b - 28, x + 16, b - 17);
      ctx.fillStyle = "#2a1d12";
      ctx.fillRect(x - 3, b - 11, 7, 8);
      strokeLine(x - 9, b - 3, x - 9, b + 1, "#5a3f27", 2);
      strokeLine(x + 9, b - 3, x + 9, b + 1, "#5a3f27", 2);
      break;
    case "beehive": {
      groundShadow(x, b, 9);
      for (let i = 0; i < 4; i += 1) fillEllipse(x, b - 4 - i * 5, 9 - i * 1.6, 3.6, i % 2 ? "#c9a24e" : "#b38c3e");
      fillCircle(x, b - 6, 1.8, "#3a2a14");
      if (!prefersReducedMotion) {
        for (let i = 0; i < 3; i += 1) {
          const a = now / 300 + i * 2.1 + s;
          fillCircle(x + Math.cos(a) * 11, b - 16 + Math.sin(a * 1.7) * 5, 1.1, "#2b2412");
        }
      }
      break;
    }
    case "woodpile":
      groundShadow(x, b, 15);
      for (let row = 0; row < 3; row += 1) {
        for (let i = 0; i < 4 - row; i += 1) {
          const lx = x - 12 + row * 3.5 + i * 7;
          const ly = b - 5 - row * 6;
          fillCircle(lx, ly, 3.4, "#8a6438");
          fillCircle(lx, ly, 1.8, "#c9a56b");
        }
      }
      fillEllipse(x + 12, b - 3, 5, 3, "#6b4a28");
      ctx.fillStyle = "#6b4a28";
      ctx.fillRect(x + 7, b - 8, 10, 5);
      strokeLine(x + 13, b - 9, x + 17, b - 17, "#5a3f27", 1.6);
      fillPolygon("#8b9096", x + 15, b - 18, x + 20, b - 17, x + 18, b - 13);
      break;
    case "washline": {
      strokeLine(x - 18, b, x - 18, b - 28, propWood(-0.2), 2);
      strokeLine(x + 30, b, x + 30, b - 28, propWood(-0.2), 2);
      strokeLine(x - 18, b - 26, x + 30, b - 25, "#d8d0c0", 0.8);
      const sway = prefersReducedMotion ? 0 : Math.sin(now / 600 + s) * 1.5;
      const cloths = ["#c96a5a", "#e8e0c8", "#6a8fb0", "#d8b85a"];
      for (let i = 0; i < 4; i += 1) {
        ctx.fillStyle = cloths[(i + s) % 4];
        ctx.fillRect(x - 13 + i * 11 + sway, b - 25.5, 8, 9 + (i % 2) * 3);
      }
      break;
    }
    case "fountain": {
      groundShadow(x, b, 25);
      fillEllipse(x, b - 5, 25, 11, "#6f695e");
      fillEllipse(x, b - 7.5, 22.5, 9.5, "#a39d90");
      fillEllipse(x, b - 7.5, 19, 7.4, "#3f8fa8");
      const shine = prefersReducedMotion ? 0 : Math.sin(now / 700 + s) * 3;
      fillEllipse(x - 7 + shine, b - 9, 5, 1.3, "rgba(226,244,246,0.55)");
      fillEllipse(x + 6 - shine, b - 5.5, 4, 1.1, "rgba(226,244,246,0.4)");
      ctx.fillStyle = "#8a857a";
      ctx.fillRect(x - 3, b - 25, 6, 18);
      ctx.fillStyle = "#a39d90";
      ctx.fillRect(x - 3, b - 25, 2, 18);
      fillEllipse(x, b - 25, 9.5, 3.6, "#9a948a");
      fillEllipse(x, b - 25.6, 7.4, 2.4, "#4a9ab2");
      if (!prefersReducedMotion) {
        for (let i = 0; i < 8; i += 1) {
          const t = (now / 650 + i / 8) % 1;
          const side = i % 2 === 0 ? 1 : -1;
          const dx = side * (7 + t * 8 + (i % 4) * 0.6);
          const dy = -25 - t * 3 + t * t * 18;
          fillCircle(x + dx, b + dy, 1.1 - t * 0.4, "rgba(214,238,244,0.85)");
        }
      }
      break;
    }
    case "shadetree": {
      const sprite = typeof treeSprite === "function" ? treeSprite("tree", (s * 2654435761) >>> 0) : null;
      if (!sprite) break;
      const k = 1.35;
      fillEllipse(x + 4, b - 1, 30, 10, "rgba(24,40,20,0.22)");
      ctx.drawImage(sprite.canvas, x - sprite.ax * k, b - 2 - sprite.ay * k, sprite.w * k, sprite.h * k);
      break;
    }
    case "seat": {
      // A plain plank bench with a back, drawn behind whoever sits on it.
      const g = b + 2;
      groundShadow(x, g, 16);
      ctx.fillStyle = "#6b4a28";
      ctx.fillRect(x - 15, g - 22, 30, 3.2);
      ctx.fillRect(x - 15, g - 17, 30, 3.2);
      strokeLine(x - 12, g - 23, x - 12, g, propWood(-0.25), 2.2);
      strokeLine(x + 12, g - 23, x + 12, g, propWood(-0.25), 2.2);
      ctx.fillStyle = "#9a7448";
      ctx.fillRect(x - 16, g - 10, 32, 4);
      ctx.fillStyle = "#b08a58";
      ctx.fillRect(x - 16, g - 10, 32, 1.2);
      strokeLine(x - 13, g - 6, x - 13, g, propWood(-0.2), 2);
      strokeLine(x + 13, g - 6, x + 13, g, propWood(-0.2), 2);
      break;
    }
    case "notice": {
      groundShadow(x, b, 15);
      strokeLine(x - 11, b, x - 11, b - 30, propWood(-0.25), 2.6);
      strokeLine(x + 11, b, x + 11, b - 30, propWood(-0.25), 2.6);
      ctx.fillStyle = "#8a6438";
      ctx.fillRect(x - 14, b - 28, 28, 17);
      ctx.fillStyle = "#6b4a28";
      ctx.fillRect(x - 14, b - 12.5, 28, 1.6);
      const notes = [[-11.5, -26, 7, 9, "#efe6cc"], [-2.5, -25, 8, 6, "#e3d3a6"], [7, -26.5, 5, 8, "#f4eedb"], [-1.5, -18, 6, 5, "#efe6cc"]];
      for (const [nx, ny, w, h, c] of notes) {
        ctx.fillStyle = c;
        ctx.fillRect(x + nx, b + ny, w, h);
        fillCircle(x + nx + w / 2, b + ny + 1, 0.8, "#a84a3a");
      }
      fillPolygon("#6e3f2f", x - 17, b - 28.5, x, b - 36, x + 17, b - 28.5);
      break;
    }
    case "well":
      groundShadow(x, b, 17);
      fillEllipse(x, b - 6, 16, 8, "#7e786c");
      fillEllipse(x, b - 8, 12, 5, "#20262b");
      ctx.fillStyle = "#8a857a";
      ctx.fillRect(x - 16, b - 8, 32, 6);
      strokeLine(x - 13, b - 8, x - 13, b - 32, propWood(-0.2), 2.4);
      strokeLine(x + 13, b - 8, x + 13, b - 32, propWood(-0.2), 2.4);
      fillPolygon("#6e3f2f", x - 19, b - 30, x, b - 40, x + 19, b - 30);
      strokeLine(x, b - 31, x, b - 18, "#d8d0c0", 0.8);
      ctx.fillStyle = "#6b4a28";
      ctx.fillRect(x - 3, b - 19, 6, 5);
      break;
    case "scarecrow": {
      const sway = prefersReducedMotion ? 0 : Math.sin(now / 900 + s) * 1.2;
      strokeLine(x, b, x, b - 34, propWood(-0.2), 2.4);
      strokeLine(x - 13, b - 25 + sway, x + 13, b - 25 - sway, propWood(-0.2), 2);
      ctx.fillStyle = "#6a7a8f";
      ctx.fillRect(x - 7, b - 27, 14, 13);
      fillCircle(x, b - 33, 5, "#d4b85f");
      fillEllipse(x, b - 37, 9, 2.4, "#5a4a2a");
      fillPolygon("#5a4a2a", x - 4, b - 37, x, b - 44, x + 4, b - 37);
      break;
    }
    case "bell":
      groundShadow(x, b, 11);
      strokeLine(x - 9, b, x - 9, b - 30, propWood(-0.25), 2.6);
      strokeLine(x + 9, b, x + 9, b - 30, propWood(-0.25), 2.6);
      strokeLine(x - 12, b - 30, x + 12, b - 30, propWood(-0.25), 2.6);
      fillPolygon("#c9a24e", x - 6, b - 16, x - 4, b - 27, x + 4, b - 27, x + 6, b - 16);
      fillCircle(x, b - 15, 1.6, "#8a6a2a");
      break;
    case "weaponrack":
      groundShadow(x, b, 14);
      strokeLine(x - 13, b - 6, x + 13, b - 6, propWood(-0.2), 2.2);
      strokeLine(x - 13, b - 20, x + 13, b - 20, propWood(-0.2), 2.2);
      for (let i = 0; i < 4; i += 1) {
        strokeLine(x - 9 + i * 6, b - 1, x - 9 + i * 6, b - 30, "#6d4e30", 1.6);
        fillPolygon("#c7ccd2", x - 11 + i * 6, b - 30, x - 9 + i * 6, b - 36, x - 7 + i * 6, b - 30);
      }
      break;
    case "post":
      groundShadow(x, b, 9);
      strokeLine(x, b, x, b - 30, propWood(-0.15), 4);
      strokeLine(x - 10, b - 22, x + 10, b - 22, propWood(-0.15), 3);
      fillEllipse(x, b - 15, 6, 8, "#c9b183");
      break;
    case "rack": {
      groundShadow(x, b, 15);
      strokeLine(x - 14, b, x - 14, b - 28, propWood(-0.2), 2.2);
      strokeLine(x + 14, b, x + 14, b - 28, propWood(-0.2), 2.2);
      strokeLine(x - 14, b - 27, x + 14, b - 27, propWood(-0.2), 2);
      const hide = (s % 2) ? "#b07a4e" : "#9a6a44";
      fillPolygon(hide, x - 11, b - 25, x + 11, b - 25, x + 9, b - 14, x + 12, b - 5, x - 12, b - 5, x - 9, b - 14);
      break;
    }
    case "vat": {
      groundShadow(x, b, 14);
      fillEllipse(x, b - 7, 14, 8, "#6f4a28");
      fillEllipse(x, b - 11, 12, 5, "#7a5a2a");
      fillEllipse(x, b - 11, 10, 3.6, "#5e5a2e");
      break;
    }
    case "bench":
      groundShadow(x, b, 15);
      ctx.fillStyle = "#8a6438";
      ctx.fillRect(x - 15, b - 15, 30, 5);
      strokeLine(x - 12, b - 10, x - 12, b, propWood(-0.2), 2);
      strokeLine(x + 12, b - 10, x + 12, b, propWood(-0.2), 2);
      for (let i = 0; i < 4; i += 1) {
        strokeLine(x - 10 + i * 5, b - 16, x - 6 + i * 5, b - 22, "#c9a56b", 1);
        fillPolygon("#e8e0c8", x - 7 + i * 5, b - 21, x - 5 + i * 5, b - 24, x - 4 + i * 5, b - 20);
      }
      break;
    case "target":
      groundShadow(x, b, 12);
      strokeLine(x - 6, b, x, b - 14, propWood(-0.2), 2);
      strokeLine(x + 6, b, x, b - 14, propWood(-0.2), 2);
      fillCircle(x, b - 20, 11, "#d4b85f");
      fillCircle(x, b - 20, 8, "#c25a4a");
      fillCircle(x, b - 20, 5, "#e8e0c8");
      fillCircle(x, b - 20, 2, "#c25a4a");
      break;
    case "oven": {
      groundShadow(x, b, 15);
      fillEllipse(x, b - 10, 15, 13, "#b0745a");
      fillEllipse(x - 3, b - 14, 8, 6, "#c98a6a");
      ctx.fillStyle = "#2a1a12";
      ctx.beginPath();
      ctx.arc(x, b - 3, 6, Math.PI, 0);
      ctx.fill();
      const glow = 0.55 + torchFlicker(now, s) * 0.4;
      fillCircle(x, b - 4, 3, `rgba(255,150,60,${glow})`);
      renderState.frameLights.push({ x, y: b - 4, r: 70, color: "#ff9a4d", a: 0.5 * glow });
      if (detail > 1 && !prefersReducedMotion && Math.random() < 0.04) addParticle({ type: "smoke", color: "#d6d3cb", x: prop.x, y: prop.y - 10, vx: 6, vy: -14, life: 1.6, size: 3, alpha: 0.35 });
      break;
    }
    case "herbs":
      for (let i = 0; i < 5; i += 1) {
        const hx = x - 14 + i * 7;
        fillEllipse(hx, b - 5, 4.5, 5, i % 2 ? "#4f7f43" : "#5f9050");
        fillCircle(hx + 1, b - 9, 1.3, ["#e8d26a", "#c58ad8", "#f0f0f0"][(i + s) % 3]);
      }
      break;
    case "wheel":
      groundShadow(x, b, 12);
      ctx.fillStyle = "#6b4a28";
      ctx.fillRect(x - 8, b - 9, 16, 9);
      fillEllipse(x, b - 11, 9, 3, "#8a6438");
      fillEllipse(x, b - 15, 4, 4, "#b0745a");
      fillEllipse(x + 13, b - 5, 4, 5, "#b0745a");
      break;
    case "table":
      groundShadow(x, b, 17);
      ctx.fillStyle = "#7a5a36";
      ctx.fillRect(x - 16, b - 7, 32, 3);
      ctx.fillRect(x - 16, b + 2, 32, 3);
      ctx.fillStyle = "#9a7448";
      ctx.fillRect(x - 14, b - 17, 28, 7);
      strokeLine(x - 11, b - 10, x - 11, b - 2, propWood(-0.2), 2);
      strokeLine(x + 11, b - 10, x + 11, b - 2, propWood(-0.2), 2);
      fillEllipse(x - 5, b - 18, 3, 1.4, "#e8e0c8");
      break;
    case "stall": {
      groundShadow(x, b, 20);
      const colors = [["#c9574a", "#f1e4c8"], ["#566aa8", "#e8e0c8"], ["#4f8f5e", "#ece4c9"], ["#d8a23a", "#f6ecd0"]][s % 4];
      ctx.fillStyle = "#8a6438";
      ctx.fillRect(x - 20, b - 15, 40, 12);
      ctx.fillStyle = "#9a7448";
      ctx.fillRect(x - 20, b - 17, 40, 3);
      const goods = [["#d4b85f", "#c98a4a"], ["#c25a4a", "#e0c070"], ["#6a9a4a", "#a35a8a"], ["#e8e0c8", "#b0745a"]][(s >>> 2) % 4];
      for (let i = 0; i < 5; i += 1) fillCircle(x - 15 + i * 7.5, b - 19, 3, goods[i % 2]);
      strokeLine(x - 19, b - 3, x - 19, b - 38, propWood(-0.2), 2);
      strokeLine(x + 19, b - 3, x + 19, b - 38, propWood(-0.2), 2);
      for (let i = 0; i < 6; i += 1) {
        ctx.fillStyle = colors[i % 2];
        ctx.beginPath();
        ctx.moveTo(x - 22 + i * 7.33, b - 40);
        ctx.lineTo(x - 22 + (i + 1) * 7.33, b - 40);
        ctx.lineTo(x - 22 + (i + 1) * 7.33, b - 32);
        ctx.quadraticCurveTo(x - 22 + (i + 0.5) * 7.33, b - 28, x - 22 + i * 7.33, b - 32);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "campfire": {
      const night = ambientFor(worldClock).dark > 0.3;
      for (let i = 0; i < 7; i += 1) {
        const a = (i / 7) * TAU;
        fillEllipse(x + Math.cos(a) * 9, b - 5 + Math.sin(a) * 4, 3, 2.2, "#7e786c");
      }
      strokeLine(x - 6, b - 3, x + 6, b - 7, "#5a3f27", 2.4);
      strokeLine(x - 6, b - 7, x + 6, b - 3, "#5a3f27", 2.4);
      if (night) {
        const f = torchFlicker(now, s);
        fillPolygon("#ff9a3c", x - 6, b - 5, x, b - 18 - f * 5, x + 6, b - 5);
        fillPolygon("#ffd77a", x - 3, b - 5, x, b - 12 - f * 3, x + 3, b - 5);
        renderState.frameLights.push({ x, y: b - 8, r: 150, color: "#ffa250", a: 0.85 * f });
        if (!prefersReducedMotion && Math.random() < 0.12) addParticle({ type: "ember", color: "#ffb65a", x: prop.x, y: prop.y, vx: (Math.random() - 0.5) * 14, vy: -26 - Math.random() * 16, life: 0.9, size: 1.2 });
      } else if (!prefersReducedMotion && Math.random() < 0.05) {
        addParticle({ type: "smoke", color: "#cfcac0", x: prop.x, y: prop.y + 6, vx: 5, vy: -12, life: 1.8, size: 2.6, alpha: 0.3 });
      }
      break;
    }
    case "bedroll":
      fillEllipse(x, b - 4, 15, 5.5, "#6a5a8a");
      fillEllipse(x + 11, b - 6, 5, 4, "#8a7aa8");
      break;
    default:
      fillEllipse(x, b - 6, 10, 7, "#6b5236");
  }
}

// Post-and-rail round a field, with a gap for the gate.
function drawFieldFence(fence, cam, detail = 2) {
  const x = atX(fence, cam);
  const y = atY(fence, cam);
  const w = fence.w;
  const h = fence.h;
  const rail = "#8d6c43";
  const post = "#5e4427";
  const gapAt = { up: [x + w / 2 - TILE / 2, y, x + w / 2 + TILE / 2, y], down: [x + w / 2 - TILE / 2, y + h, x + w / 2 + TILE / 2, y + h], left: [x, y + h / 2 - TILE / 2, x, y + h / 2 + TILE / 2], right: [x + w, y + h / 2 - TILE / 2, x + w, y + h / 2 + TILE / 2] }[fence.gate];
  const run = (x1, y1, x2, y2) => {
    // Split a side around the gate.
    if (gapAt && ((y1 === y2 && gapAt[1] === y1 && gapAt[3] === y2) || (x1 === x2 && gapAt[0] === x1 && gapAt[2] === x2))) {
      strokeLine(x1, y1 - 6, gapAt[0], gapAt[1] - 6, rail, 2);
      strokeLine(gapAt[2], gapAt[3] - 6, x2, y2 - 6, rail, 2);
      strokeLine(x1, y1 - 1, gapAt[0], gapAt[1] - 1, rail, 1.6);
      strokeLine(gapAt[2], gapAt[3] - 1, x2, y2 - 1, rail, 1.6);
      return;
    }
    strokeLine(x1, y1 - 6, x2, y2 - 6, rail, 2);
    strokeLine(x1, y1 - 1, x2, y2 - 1, rail, 1.6);
  };
  run(x, y, x + w, y);
  run(x, y + h, x + w, y + h);
  run(x, y, x, y + h);
  run(x + w, y, x + w, y + h);
  if (detail < 1) return;
  ctx.fillStyle = post;
  for (let px = 0; px <= w; px += TILE) {
    ctx.fillRect(x + px - 2, y - 11, 4, 12);
    ctx.fillRect(x + px - 2, y + h - 11, 4, 12);
  }
  for (let py = TILE; py < h; py += TILE) {
    ctx.fillRect(x - 2, y + py - 11, 4, 12);
    ctx.fillRect(x + w - 2, y + py - 11, 4, 12);
  }
}

// Crops on the fields, a little further on each day.
function drawFieldCrops(fence, cam, now) {
  if (!fence.tiles) return;
  // A different stage each day, so the fields visibly come on.
  const day = Math.floor((player.minutesElapsed || 0) / 1440) + (hashString(fence.id) % 5);
  const ripe = 0.2 + (day % 5) * 0.2;
  for (const key of fence.tiles) {
    const [tx, ty] = key.split(",").map(Number);
    const [left, top] = tileRect(tx, ty, cam);
    const x = left + TILE / 2;
    const y = top + TILE / 2;
    if (x < -TILE || y < -TILE || x > visibleWidth() + TILE || y > visibleHeight() + TILE) continue;
    const sway = prefersReducedMotion ? 0 : Math.sin(now / 700 + tx * 0.7) * 1.2;
    for (let i = -1; i <= 1; i += 1) {
      const sx = x + i * 11;
      const top = 6 + ripe * 9;
      strokeLine(sx, y + 8, sx + sway, y + 8 - top, "#6d8a3a", 1.4);
      if (ripe > 0.55) fillEllipse(sx + sway, y + 8 - top, 2, 3.2, "#d8bc5a");
    }
  }
}

// What someone's hands are doing.
function drawNpcActivity(npc, cam, now) {
  const act = npc.act;
  const side = npc.facing === "left" ? -1 : 1;
  const x = atX(npc, cam);
  const foot = atY(npc, cam) + 14;
  const hx = x + side * 11;
  const hy = foot - 24;
  const t = prefersReducedMotion ? 0.5 : now / 1000 + (npc.hashCache || 0) * 0.001;
  const swing = (speed) => (Math.sin(t * speed) + 1) / 2;
  const tool = (len, angle, color, width = 2) => {
    const ex = hx + Math.cos(angle) * len * side;
    const ey = hy + Math.sin(angle) * len;
    strokeLine(hx, hy, ex, ey, color, width);
    return { ex, ey };
  };
  const ember = (px, py, color = "#ffb65a") => {
    if (!prefersReducedMotion && Math.random() < 0.08) addParticle({ type: "ember", color, x: npc.x + px - atX(npc, cam), y: npc.y + py - atY(npc, cam), pin: { x: npc.x, y: npc.y }, vx: (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 30, life: 0.5, size: 1.2 });
  };
  switch (act) {
    case "hammer": case "spar": {
      const p = swing(7);
      const { ex, ey } = tool(13, -1.3 + p * 1.9, "#5b3f28", 2);
      ctx.fillStyle = act === "spar" ? "#c7ccd2" : "#6d7278";
      ctx.fillRect(ex - 4, ey - 3, 8, 6);
      if (act === "hammer" && p > 0.92) ember(ex + side * 4, ey + 4);
      break;
    }
    case "saw": {
      const p = swing(6) * 8 - 4;
      strokeLine(hx + p * side - 6, hy + 6, hx + p * side + 10, hy + 6, "#b9bec4", 3);
      if (Math.random() < 0.05) addParticle({ type: "ember", color: "#e0c08a", pin: { x: npc.x, y: npc.y }, x: npc.x + side * 14, y: npc.y + 8, vx: 0, vy: 20, life: 0.5, size: 1 });
      break;
    }
    case "hoe": case "fork": case "shovel": case "sweep": {
      const p = swing(3.5);
      const { ex, ey } = tool(20, 0.2 + p * 1.0, "#6d4e30", 2);
      if (act === "hoe") strokeLine(ex, ey, ex + side * 5, ey + 3, "#8b9096", 2.4);
      else if (act === "fork") for (let i = -1; i <= 1; i += 1) strokeLine(ex, ey, ex + side * 5, ey - 2 + i * 2, "#8b9096", 1);
      else if (act === "shovel") fillEllipse(ex, ey, 4, 3, "#6d7278");
      else strokeLine(ex - 4, ey + 2, ex + 4, ey + 2, "#c9b183", 3);
      if (act === "hoe" && p > 0.95 && Math.random() < 0.3) addParticle({ type: "ember", color: "#7a5a36", x: npc.x + side * 20, y: npc.y + 10, vx: side * 20, vy: -20, life: 0.4, size: 1.6 });
      break;
    }
    case "water": {
      ctx.fillStyle = "#7c8188";
      ctx.fillRect(hx - 4, hy - 2, 9, 7);
      strokeLine(hx + 4 * side, hy, hx + 10 * side, hy - 3, "#7c8188", 1.6);
      if (!prefersReducedMotion && Math.random() < 0.3) addParticle({ type: "ember", color: "#9ccbe8", x: npc.x + side * 22, y: npc.y - 8, vx: side * 6, vy: 30, life: 0.35, size: 1 });
      break;
    }
    case "harvest": case "pick": case "feed": case "tend": case "groom": {
      const p = swing(4);
      if (act === "harvest" || act === "pick") {
        ctx.fillStyle = "#9c7a48";
        ctx.fillRect(x - side * 12, foot - 12, 9, 7);
        fillCircle(x - side * 8, foot - 13, 2, act === "pick" ? "#5f9050" : "#d8bc5a");
      }
      fillCircle(hx, hy + 6 + p * 6, 2.2, "#d7a878");
      if (act === "feed" && Math.random() < 0.15) addParticle({ type: "ember", color: "#e8d26a", x: npc.x + side * 16, y: npc.y, vx: side * 18, vy: 10, life: 0.5, size: 1 });
      if (act === "groom") strokeLine(hx - 3, hy + 4 + p * 6, hx + 3, hy + 4 + p * 6, "#5a3f27", 2.2);
      break;
    }
    case "carry": case "sack": case "load":
      fillEllipse(x, foot - 44, 9, 6, act === "load" ? "#a07a46" : "#c9b183");
      break;
    case "scrape": {
      const p = swing(5) * 8;
      strokeLine(hx + side * (p - 4), hy, hx + side * (p + 2), hy + 6, "#8b9096", 2.2);
      break;
    }
    case "stir": {
      const a = t * 3;
      strokeLine(hx, hy, hx + side * (8 + Math.cos(a) * 4), hy + 12 + Math.sin(a) * 2, "#6d4e30", 2);
      break;
    }
    case "fletch": case "write": {
      const p = swing(2);
      strokeLine(hx - 3, hy + 2, hx + 5, hy + 2 - p * 2, act === "write" ? "#e8e0c8" : "#c9a56b", 1.4);
      fillPolygon("#e8e0c8", hx + 4, hy + 1 - p * 2, hx + 7, hy - 2 - p * 2, hx + 7, hy + 2 - p * 2);
      break;
    }
    case "aim": {
      ctx.strokeStyle = "#7a5a33";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (side > 0) ctx.arc(hx + 4, hy, 10, -1.2, 1.2);
      else ctx.arc(hx - 4, hy, 10, Math.PI - 1.2, Math.PI + 1.2);
      ctx.stroke();
      break;
    }
    case "bake": {
      const p = swing(2.5) * 6;
      strokeLine(hx, hy + 2, hx + side * (14 + p), hy + 2, "#9a7448", 2);
      fillEllipse(hx + side * (16 + p), hy + 2, 5, 2.2, "#9a7448");
      break;
    }
    case "chop": {
      const p = swing(4);
      const { ex, ey } = tool(14, -1.4 + p * 2, "#5b3f28", 2);
      fillPolygon("#8b9096", ex, ey - 3, ex + side * 5, ey, ex, ey + 3);
      if (p > 0.95 && Math.random() < 0.4) addParticle({ type: "ember", color: "#c9a56b", x: npc.x + side * 18, y: npc.y + 6, vx: side * 30, vy: -25, life: 0.5, size: 1.5 });
      break;
    }
    case "wash":
      fillCircle(hx, hy - 10, 2.2, "#d7a878");
      ctx.fillStyle = "#e8e0c8";
      ctx.fillRect(hx - 2, hy - 10, 8, 10);
      break;
    case "ring": {
      const p = swing(1.5);
      strokeLine(hx, hy - 6 - p * 6, hx, hy + 4, "#d8d0c0", 1);
      if (p > 0.9) {
        ctx.strokeStyle = "rgba(240,220,150,0.7)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, foot - 50, 8 + (t * 20) % 10, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
      break;
    }
    case "eat": {
      const p = swing(1.2);
      ctx.fillStyle = "#c9944a";
      ctx.fillRect(hx - 3, hy - p * 8, 7, 5);
      break;
    }
    case "shape": {
      const p = swing(8);
      fillEllipse(hx + side * 4, hy + 6, 4 + p, 5, "#b0745a");
      break;
    }
    default:
      break;
  }
}

// Someone out after dark carries a light.
function drawNpcLantern(npc, cam, now) {
  const side = npc.facing === "left" ? -1 : 1;
  const x = atX(npc, cam) - side * 12;
  const y = atY(npc, cam) - 6;
  strokeLine(x, y - 6, x, y - 2, "#3a3128", 1.4);
  ctx.fillStyle = "#3a3128";
  ctx.fillRect(x - 3.5, y - 2, 7, 8);
  ctx.fillStyle = "#ffd77a";
  ctx.fillRect(x - 2.2, y - 0.6, 4.4, 5.2);
  renderState.frameLights.push({ x, y, r: 95, color: "#ffc877", a: 0.75 * torchFlicker(now, npc.hashCache || 1) });
}

{
  const baseDrawNpc = drawNpc;
  drawNpc = function drawNpcWithLife(npc, cam, now = performance.now(), detail = actorDetailLevel()) {
    baseDrawNpc(npc, cam, now, detail);
    if (detail === 0) return;
    if (npc.act && !npc.moving) drawNpcActivity(npc, cam, now);
    if ((npc.life || npc.adventurer) && gameMode === "world" && ambientFor(worldClock).dark > 0.42 && npc.act !== "rest") drawNpcLantern(npc, cam, now);
  };
}
