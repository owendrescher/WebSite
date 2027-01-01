"use strict";
// Runs the stories in tales-1.js to tales-3.js: works out where each step stands in the
// world, draws it, plays the scene when you walk up, and remembers what you chose. It also
// plants word of the stories everywhere: in rumours, posters, letters, papers in dungeon
// chests and talk overheard in the street. The journal (J) keeps track of it all.

const STORY_LANDS = {
  tarrowmark: "Tarrowmark", caldmoor: "Caldmoor", merrow: "Merrow", skarholm: "Skarholm", wraith: "The Wraith Isles",
  ashkar: "Ashkar", veyra: "Veyra", lantern: "The Lantern Isles", sunfall: "Sunfall",
};
const TALE_BY_ID = new Map(TALES.map((tale) => [tale.id, tale]));
for (const tale of TALES) tale.steps.forEach((step, index) => { step.index = index; });

const stories = { seed: null, memory: null, spots: new Map(), towns: new Map(), slots: new Map(), near: [], nearClues: [], clock: 0, settle: 0, fight: null, scene: null, paper: false, open: false };

function storyMemory() {
  const memory = worldMemory.tales ||= {};
  memory.t ||= {};
  memory.read ||= {};
  memory.used ||= {};
  memory.lands ||= {};
  if (stories.seed !== worldSeed || stories.memory !== memory) {
    if (stories.seed !== worldSeed) {
      stories.spots.clear();
      stories.towns.clear();
      stories.slots.clear();
    }
    Object.assign(stories, { seed: worldSeed, memory, near: [], nearClues: [], clock: 0, settle: 0, fight: null, scene: null, paper: false });
  }
  return memory;
}

// What has happened in a story so far. heard: you know of it. on: you've begun it.
function taleState(tale) {
  return storyMemory().t[tale.id] || { s: 0 };
}

function editTale(tale) {
  const memory = storyMemory();
  const state = memory.t[tale.id] ||= { s: 0 };
  state.p ||= {};
  state.f ||= {};
  state.l ||= {};
  stories.clock = 0;
  markQuestTrackerDirty();
  worldMap.dirty = true;
  return state;
}

function landIdAt(x, y) {
  const px = chunkFrameX(x);
  const py = chunkFrameY(y);
  if (px >= 0 && py >= 0 && px < CONT_W && py < CONT_H) return "tarrowmark";
  const id = isleLandAt(x, y)?.id;
  return STORY_LANDS[id] ? id : null;
}

function storyPlayerSpot() {
  return gameMode === "world" ? player : worldReturnPosition || player;
}

function storyLandHere() {
  const spot = storyPlayerSpot();
  return landIdAt(spot.x, spot.y);
}

const talesOf = (land) => TALES.filter((tale) => tale.land === land);
const taleKind = (tale) => (tale.main ? "Main Story" : "Side Story");

function allowedBy(entry, flags = {}) {
  return (!entry.if || flags[entry.if]) && (!entry.un || !flags[entry.un]);
}

// The scenes a story is waiting on: one, or the parts still to do.
function openScenes(tale, state = taleState(tale)) {
  if (state.e) return [];
  const step = tale.steps[state.s];
  if (!step) return [];
  if (!step.parts) return [{ tale, step, part: null, scene: step }];
  return step.parts.map((scene, part) => ({ tale, step, part, scene })).filter((entry) => !state.p?.[entry.part] && allowedBy(entry.scene, state.f));
}

// ------------------------------------------------------------------ Where things stand

function storyTown(land, name) {
  const key = `${land}:${name}`;
  if (!stories.towns.has(key)) stories.towns.set(key, getWorldNet().list.find((s) => s.name === name && landIdAt(s.x, s.y) === land) || null);
  return stories.towns.get(key);
}

function scenePlace(tale, scene) {
  const [, name, kind] = scene.at.match(/^([^~]+)(~\w*)?$/);
  return { town: storyTown(tale.land, name), name, wild: kind || "" };
}

// The same person or the same stretch of country is one spot, however many steps use it.
function spotKey(tale, scene) {
  return `${tale.id}|${scene.at}|${scene.at.includes("~") ? "" : scene.who || scene.mark}`;
}

function settlementCentre(town) {
  return town.vale ? { x: 0, y: 0 } : { x: town.x, y: town.y };
}

function firmGround(x, y) {
  const terrain = baseTerrain(x, y, 0.5);
  return terrainIsWalkable(terrain) && terrain !== "shallow" && !terrain.startsWith("bridge");
}

function storyTownCrowded(model, x, y) {
  return [...model.buildings, ...model.pens].some((b) => x > b.x - TILE * 1.2 && x < b.x + b.w + TILE * 1.2 && y > b.y - TILE * 1.2 && y < b.y + b.h + TILE * 1.8);
}

// Tiles you can walk to from the middle of a settlement, nearest first.
function* townGround(town, limit) {
  const model = settlementModel(town);
  const centre = settlementCentre(town);
  const inside = (x, y) => model.buildings.some((b) => x > b.x - PLAYER_RADIUS && x < b.x + b.w + PLAYER_RADIUS && y > b.y - PLAYER_RADIUS && y < b.y + b.h + PLAYER_RADIUS);
  const open = (x, y) => terrainIsWalkable(baseTerrain(x, y, 0.5)) && !inside(x, y);
  let start = null;
  for (let ring = 0; ring < 12 && !start; ring += 1) for (let oy = -ring; oy <= ring && !start; oy += 1) for (let ox = -ring; ox <= ring && !start; ox += 1) {
    if (Math.max(Math.abs(ox), Math.abs(oy)) !== ring) continue;
    const x = snapToTileCenter(centre.x + ox * TILE);
    const y = snapToTileCenter(centre.y + oy * TILE);
    if (open(x, y)) start = { x, y };
  }
  if (!start) return;
  const seen = new Set([`${start.x},${start.y}`]);
  const queue = [start];
  for (let at = 0; at < queue.length && at < limit; at += 1) {
    const { x, y } = queue[at];
    yield queue[at];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = { x: x + dx * TILE, y: y + dy * TILE };
      const key = `${next.x},${next.y}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (open(next.x, next.y)) queue.push(next);
    }
  }
}

const CLUE_SLOTS = { hamlet: 1, village: 1, town: 2, city: 3 };

// Every spot a settlement needs, for its story people and its papers, laid out together
// so that no two share a place.
function townSpots(town) {
  if (stories.slots.has(town.id)) return stories.slots.get(town.id);
  const land = landIdAt(town.x, town.y);
  const wanted = [];
  for (const tale of talesOf(land)) for (const step of tale.steps) for (const scene of step.parts || [step]) {
    if (scene.at !== town.name || storyTown(land, town.name) !== town) continue;
    const key = spotKey(tale, scene);
    if (!wanted.includes(key)) wanted.push(key);
  }
  const people = wanted.length;
  for (let slot = 0; slot < (land ? CLUE_SLOTS[town.rank] || 1 : 0); slot += 1) wanted.push(`clue:${town.id}:${slot}`);
  const model = settlementModel(town);
  const wagon = hasCaravan(town) ? caravanSpot(town) : null;
  const placed = [];
  const result = new Map();
  let fallback = [];
  const random = worldRandom("storyspots", town.id);
  let skip = 14;
  for (const tile of townGround(town, 2600)) {
    if (placed.length >= wanted.length) break;
    if (skip > 0) {
      skip -= 1;
      continue;
    }
    if (!firmGround(tile.x, tile.y) || storyTownCrowded(model, tile.x, tile.y)) continue;
    if (wagon && Math.abs(tile.x - wagon.x) < TILE * 4 && Math.abs(tile.y - wagon.y) < TILE * 3) continue;
    if (placed.some((other) => Math.hypot(other.x - tile.x, other.y - tile.y) < TILE * 4)) continue;
    const street = STREET_TILES.has(baseTerrain(tile.x, tile.y, 0.5));
    if (street) {
      fallback.push(tile);
      continue;
    }
    // A little scatter, so they don't stand in a row.
    if (random() < 0.7) {
      fallback.push(tile);
      continue;
    }
    placed.push(tile);
  }
  fallback = fallback.filter((tile, index) => index % 7 === 0);
  for (const tile of fallback) {
    if (placed.length >= wanted.length) break;
    if (!placed.some((other) => Math.hypot(other.x - tile.x, other.y - tile.y) < TILE * 2.5)) placed.push(tile);
  }
  wanted.forEach((key, index) => {
    if (placed[index]) result.set(key, { key, x: placed[index].x, y: placed[index].y, clue: index >= people });
  });
  stories.slots.set(town.id, result);
  return result;
}

// Whether you can walk between two places. Looks along the way first, and gives up on
// anywhere that would take a long detour.
function storyRoute(from, to, limit = 14000) {
  const key = (tx, ty) => tx * 100003 + ty;
  const gx = Math.floor(to.x / TILE);
  const gy = Math.floor(to.y / TILE);
  const guess = (tx, ty) => (Math.abs(tx - gx) + Math.abs(ty - gy)) * 1.25;
  const heap = [];
  const push = (node) => {
    let i = heap.push(node) - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (heap[up].f <= heap[i].f) break;
      [heap[up], heap[i]] = [heap[i], heap[up]];
      i = up;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ;) {
        let small = i;
        for (const child of [i * 2 + 1, i * 2 + 2]) if (child < heap.length && heap[child].f < heap[small].f) small = child;
        if (small === i) break;
        [heap[small], heap[i]] = [heap[i], heap[small]];
        i = small;
      }
    }
    return top;
  };
  const seen = new Set();
  const sx = Math.floor(from.x / TILE);
  const sy = Math.floor(from.y / TILE);
  push({ tx: sx, ty: sy, g: 0, f: guess(sx, sy) });
  seen.add(key(sx, sy));
  for (let spent = 0; heap.length && spent < limit; spent += 1) {
    const { tx, ty, g } = pop();
    if (tx === gx && ty === gy) return true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = tx + dx;
      const ny = ty + dy;
      if (seen.has(key(nx, ny))) continue;
      seen.add(key(nx, ny));
      if (!terrainIsWalkable(baseTerrain((nx + 0.5) * TILE, (ny + 0.5) * TILE, 0.5))) continue;
      push({ tx: nx, ty: ny, g: g + 1, f: g + 1 + guess(nx, ny) });
    }
  }
  return false;
}

function findWildSpot(tale, scene) {
  const { town, wild } = scenePlace(tale, scene);
  const random = worldRandom("storywild", tale.id, scene.at);
  const ground = [...townGround(town, 30)];
  const start = ground[ground.length - 1] || settlementCentre(town);
  const mass = landmassAt(town.x, town.y);
  const [low, high] = wild === "~far" ? [90, 160] : wild === "~shore" ? [6, 110] : [30, 70];
  const nearby = getWorldNet().list.filter((s) => Math.hypot(s.x - town.x, s.y - town.y) < TILE * 420);
  const nearWater = (x, y) => {
    for (let k = 0; k < 8; k += 1) for (const reach of [2, 4]) {
      const terrain = baseTerrain(x + Math.cos((k * TAU) / 8) * TILE * reach, y + Math.sin((k * TAU) / 8) * TILE * reach, 0.5);
      if (terrain === "water" || terrain === "shallow") return true;
    }
    return false;
  };
  let tries = 0;
  for (let attempt = 0; attempt < 2400 && tries < 40; attempt += 1) {
    // Closer in as it goes on, for small islands.
    const ease = Math.min(1, attempt / 1600);
    const reach = town.radius + low * (1 - ease * 0.85) + random() * (high - low) * (1 - ease * 0.5);
    const angle = random() * TAU;
    const x = snapToTileCenter(town.x + Math.cos(angle) * reach * TILE);
    const y = snapToTileCenter(town.y + Math.sin(angle) * reach * TILE);
    if (landmassAt(x, y) !== mass && attempt < 2000) continue;
    if (nearby.some((s) => Math.hypot(s.x - x, s.y - y) < (s.radius + 5) * TILE)) continue;
    let clear = true;
    for (let dy = -1; dy <= 1 && clear; dy += 1) for (let dx = -1; dx <= 1; dx += 1) if (!firmGround(x + dx * TILE, y + dy * TILE)) clear = false;
    if (!clear || (wild === "~shore" && attempt < 2000 && !nearWater(x, y))) continue;
    tries += 1;
    if (storyRoute(start, { x, y })) return { x, y };
  }
  const last = [...townGround(town, 900)].pop();
  return last || start;
}

function sceneSpot(tale, scene) {
  storyMemory();
  const key = spotKey(tale, scene);
  let spot = stories.spots.get(key);
  if (spot) return spot;
  const { town } = scenePlace(tale, scene);
  if (!town) return null;
  const found = scene.at.includes("~") ? findWildSpot(tale, scene) : townSpots(town).get(key) || settlementCentre(town);
  spot = { key, x: found.x, y: found.y, settled: false };
  stories.spots.set(key, spot);
  return spot;
}

// Once the ground there is loaded, step aside from anything that turned out to be on it.
function settleSpot(spot) {
  if (spot.settled) return true;
  const cx = worldToChunk(spot.x);
  const cy = worldToChunk(spot.y);
  for (let oy = -1; oy <= 1; oy += 1) for (let ox = -1; ox <= 1; ox += 1) if (!chunks.has(chunkKey(cx + ox, cy + oy))) return false;
  const clear = (x, y) => !isBlocked(x, y, { ignoreNpcs: true, ignoreAnimals: true, ignoreHostiles: true, world: true });
  const roomy = (x, y) => clear(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => clear(x + dx * TILE, y + dy * TILE)).length >= 3;
  spot.settled = true;
  if (roomy(spot.x, spot.y)) return true;
  for (let ring = 1; ring < 9; ring += 1) for (let oy = -ring; oy <= ring; oy += 1) for (let ox = -ring; ox <= ring; ox += 1) {
    if (Math.max(Math.abs(ox), Math.abs(oy)) !== ring) continue;
    const x = spot.x + ox * TILE;
    const y = spot.y + oy * TILE;
    if (!roomy(x, y)) continue;
    spot.x = x;
    spot.y = y;
    return true;
  }
  return true;
}

// ------------------------------------------------------------------ Papers and posters

const cluesOf = (land) => talesOf(land).flatMap((tale) => tale.clues.map(([form, title, text], index) => ({ id: `${tale.id}#${index}`, tale, form, title, text })));

// What's to be read at a spot: something of this land's that you haven't seen.
function clueFor(slotKey, land) {
  const memory = storyMemory();
  if (memory.used[slotKey]) return null;
  const all = cluesOf(land);
  const first = hashString(slotKey) % all.length;
  for (let k = 0; k < all.length; k += 1) {
    const clue = all[(first + k * 5) % all.length];
    if (!memory.read[clue.id] && !taleState(clue.tale).e) return clue;
  }
  return null;
}

function readClue(clue, slotKey, kicker = null) {
  const memory = storyMemory();
  const fresh = !taleState(clue.tale).heard;
  memory.read[clue.id] = 1;
  if (slotKey) memory.used[slotKey] = 1;
  hearOf(clue.tale);
  logEvent("Found", `${clue.title}. It's in your journal.`);
  showStoryPanel({
    eyebrow: kicker || CLUE_FORMS[clue.form] || "Something to Read",
    title: clue.title,
    text: clue.text,
    notes: fresh ? [`New in your journal: ${clue.tale.title}`] : [`About: ${clue.tale.title}`],
    options: [{ label: "Put it away", leave: true, run: closeSkillSite }],
  });
  saveGame();
}

const CLUE_FORMS = { poster: "A Poster", letter: "A Letter", stone: "An Old Stone", book: "A Book", note: "A Note" };

// ------------------------------------------------------------------ Hearing of things

function hearOf(tale) {
  if (taleState(tale).heard) return false;
  editTale(tale).heard = 1;
  return true;
}

// Something for a person to say about the stories: news first, then what came of the old.
function storyRumor(land) {
  const known = talesOf(land);
  const unheard = known.filter((tale) => !taleState(tale).heard && !taleState(tale).e);
  if (unheard.length) {
    const tale = unheard.find((entry) => entry.main) || randomChoice(Math.random, unheard);
    return { tale, line: randomChoice(Math.random, tale.rumors), fresh: true };
  }
  const done = TALES.filter((tale) => taleState(tale).e && (tale.land === land || Math.random() < 0.25));
  const going = known.filter((tale) => !taleState(tale).e);
  if (done.length && (!going.length || Math.random() < 0.6)) {
    const tale = randomChoice(Math.random, done);
    return { tale, line: tale.ends[taleState(tale).e][2] };
  }
  const abroad = TALES.filter((tale) => tale.land !== land && !taleState(tale).heard);
  if (abroad.length && Math.random() < 0.35) {
    const tale = randomChoice(Math.random, abroad);
    return { tale, line: tale.rumors[0], fresh: true, from: STORY_LANDS[tale.land] };
  }
  if (!going.length) return null;
  const tale = randomChoice(Math.random, going);
  return { tale, line: randomChoice(Math.random, tale.rumors) };
}

function tellRumor(npc, rumor) {
  const spoken = rumor.line.replace(/"/g, "'");
  say(npc, `${rumor.from ? `${npc.name} has it from a sailor out of ${rumor.from}. ` : ""}"${spoken}"`);
  if (rumor.fresh && hearOf(rumor.tale)) {
    logEvent("Journal", `${rumor.tale.title}: ${firstLead(rumor.tale)}.`);
    showStoryToast(rumor.tale);
    saveGame();
  }
}

function firstLead(tale) {
  const step = tale.steps[0];
  return (step.parts ? step.goal : step.goal) || tale.blurb;
}

function showStoryToast(tale) {
  fxBanner(tale.title, `New in your journal${tale.main ? ", main story" : ""} (J)`);
}

// Talk to overhear in the street.
function storyChatter() {
  const land = storyLandHere();
  if (!land) return [];
  const lines = [];
  for (const tale of talesOf(land)) {
    const state = taleState(tale);
    if (state.e) lines.push(tale.ends[state.e][2]);
    else if (tale.chat) lines.push(tale.chat);
  }
  return lines.length ? [randomChoice(Math.random, lines), randomChoice(Math.random, lines)] : [];
}

{
  const baseRumor = askRumor;
  askRumor = function askRumorOrStory() {
    const npc = activeNpc;
    if (npc && npc.attitude >= 2 && Math.random() < 0.72) {
      const rumor = storyRumor(storyLandHere());
      if (rumor) {
        tellRumor(npc, rumor);
        return;
      }
    }
    baseRumor();
  };

  // Those who hear everything will always tell you what's wrong hereabouts.
  const baseConversation = renderConversation;
  renderConversation = function renderConversationWithTroubles() {
    baseConversation();
    const npc = activeNpc;
    if (!npc || npc.knockedOut || npc.attitude < 1 || !(npc === tavernkeeper || /Tavernkeep|Innkeep|Minstrel|Watch Captain|Peddler/.test(npc.role || ""))) return;
    const land = storyLandHere();
    if (!land || !talesOf(land).some((tale) => !taleState(tale).heard && !taleState(tale).e)) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ask-story";
    button.textContent = "Local Troubles";
    button.title = "What's going on around here?";
    button.addEventListener("click", () => {
      const rumor = storyRumor(land);
      if (rumor) tellRumor(npc, rumor);
      renderConversation();
    });
    const asks = document.getElementById("npcAsks");
    asks.insertBefore(button, asks.lastElementChild);
  };

  const baseChest = openDungeonChest;
  openDungeonChest = function openDungeonChestWithPapers() {
    baseChest();
    if (lootState && Math.random() < 0.5) stories.paper = true;
  };

  const baseCloseLoot = closeLootWindow;
  closeLootWindow = function closeLootWindowWithPapers() {
    const wasOpen = !!lootState;
    baseCloseLoot();
    if (!wasOpen || !stories.paper) return;
    stories.paper = false;
    const land = storyLandHere();
    const clue = land && clueFor(`paper:${hashString(`${player.x},${player.y},${worldClock}`)}`, land);
    if (clue) readClue(clue, null, "At the Bottom of the Chest");
  };
}

// ------------------------------------------------------------------ Around you

function tickStories(delta) {
  const memory = storyMemory();
  pollStoryFight();
  stories.clock -= delta;
  if (stories.clock > 0) return;
  stories.clock = 0.4;
  const land = storyLandHere();
  if (land && !memory.lands[land] && !combatState && !characterUiOpen && !lootState && !activeSite && !activeNpc) arriveInLand(land);
  if (gameMode !== "world") {
    stories.near = [];
    stories.nearClues = [];
    return;
  }

  const near = [];
  let resolved = 0;
  for (const tale of TALES) {
    if (tale.land !== land) continue;
    for (const entry of openScenes(tale)) {
      let spot = stories.spots.get(spotKey(tale, entry.scene));
      if (!spot) {
        const { town } = scenePlace(tale, entry.scene);
        const close = town && Math.hypot(town.x - player.x, town.y - player.y) < (town.radius + 220) * TILE;
        if (!resolved && (close || taleState(tale).heard)) {
          resolved += 1;
          spot = sceneSpot(tale, entry.scene);
        }
      }
      if (!spot || Math.hypot(spot.x - player.x, spot.y - player.y) > storySightRange()) continue;
      if (settleSpot(spot)) near.push(storySite(entry, spot));
    }
  }
  stories.near = keepStoryFolk(near);

  const clues = [];
  if (land) {
    for (const town of getWorldNet().list) {
      if (Math.hypot(town.x - player.x, town.y - player.y) > (town.radius + 30) * TILE) continue;
      for (const spot of townSpots(town).values()) if (spot.clue) clues.push(spot);
    }
    for (const key of visibleChunkKeys) for (const sign of chunks.get(key)?.signs || []) {
      if (sign.kind !== "signpost" || hashString(sign.id) % 3) continue;
      const slot = `sign:${sign.id}`;
      let spot = stories.spots.get(slot);
      if (!spot) stories.spots.set(slot, spot = { key: slot, x: sign.x + TILE * 2, y: sign.y, settled: false });
      clues.push(spot);
    }
  }
  stories.nearClues = clues.map((spot) => {
    const clue = settleSpot(spot) && clueFor(spot.key, land);
    return clue ? { id: spot.key, kind: "clue", clue, title: `read ${clue.title}`, x: spot.x, y: spot.y, mode: "world", done: false } : null;
  }).filter(Boolean);
}

function arriveInLand(land) {
  storyMemory().lands[land] = 1;
  const main = talesOf(land).find((tale) => tale.main);
  const first = Object.keys(storyMemory().lands).length === 1;
  if (hearOf(main)) {
    logEvent("Journal", `${main.title}. ${main.blurb}`);
    if (!first) fxBanner(STORY_LANDS[land], main.blurb);
    else showStoryToast(main);
  }
  saveGame();
}

function storySite(entry, spot) {
  const { tale, scene, part } = entry;
  const person = scene.who ? storyPerson(tale, scene, spot) : null;
  return {
    id: `${spot.key}|${part ?? ""}`, kind: "story", entry, person, mark: scene.mark, x: spot.x, y: spot.y, mode: "world", done: false,
    title: person ? `talk to ${person.name}` : scene.goal,
  };
}

const storyPeople = new Map();
function storyPerson(tale, scene, spot) {
  const key = `${worldSeed}|${tale.id}|${scene.who}`;
  let person = storyPeople.get(key);
  if (!person) {
    const [name, ancestry, gender, role] = scene.who.split("|");
    person = { id: `story:${tale.id}:${name}`, name, ancestry, gender, role, facing: "down", moving: false, moveProgress: 0, speech: "", speechTimer: 0, wait: 0 };
    storyPeople.set(key, person);
  }
  // Anyone already standing about in view walks to where they're wanted next.
  if (person.x === undefined || !storyInView(person)) Object.assign(person, { x: spot.x, y: spot.y, path: null, moving: false });
  person.goalX = spot.x;
  person.goalY = spot.y;
  return person;
}

{
  const baseNearest = nearestSkillSite;
  nearestSkillSite = function nearestSkillSiteOrStory() {
    const site = baseNearest();
    if (gameMode !== "world" || combatState) return site;
    let best = site;
    let distance = site ? Math.hypot(site.x - player.x, site.y - player.y) : TILE * 1.75;
    for (const list of [stories.near, stories.nearClues]) for (const story of list) {
      const next = Math.hypot(story.x - player.x, story.y - player.y) - (list === stories.near ? TILE * 0.8 : 0);
      if (next < distance) {
        best = story;
        distance = next;
      }
    }
    return best;
  };

  const baseOpen = openSkillSite;
  openSkillSite = function openSkillSiteOrStory(site) {
    if (site?.kind === "story" && site.idle) openIdleStory(site);
    else if (site?.kind === "story" && site.entry) openScene(site.entry);
    else if (site?.kind === "clue" && site.clue) readClue(site.clue, site.id);
    else baseOpen(site);
  };

  const baseBlocked = isBlocked;
  isBlocked = function isBlockedByStory(x, y, options = {}) {
    if (baseBlocked(x, y, options)) return true;
    if (options.ignoreNpcs || (gameMode !== "world" && !options.world)) return false;
    for (const site of stories.near) {
      if (Math.hypot(site.x - x, site.y - y) < 20 && Math.hypot(site.x - player.x, site.y - player.y) > 24) return true;
    }
    return false;
  };
}

// ------------------------------------------------------------------ Playing a scene

const storyIsDark = () => worldClock >= 20 * 60 || worldClock < 5 * 60;

// The scene panel. Options: { label, detail, disabled, leave, run }.
function showStoryPanel({ eyebrow, title, text, notes = [], options }) {
  closeNpc();
  activeSite = { kind: "storyPanel", title, done: false };
  document.getElementById("encounterKind").textContent = eyebrow;
  document.getElementById("encounterTitle").textContent = title;
  document.getElementById("encounterText").textContent = text;
  const holder = document.getElementById("encounterOptions");
  holder.innerHTML = "";
  if (notes.length) {
    const summary = document.createElement("p");
    summary.className = "encounter-rewards";
    summary.textContent = notes.join(" · ");
    holder.append(summary);
  }
  for (const option of options) {
    const button = document.createElement("button");
    button.type = "button";
    if (option.leave) button.className = "leave";
    const label = document.createElement("strong");
    label.textContent = option.label;
    button.append(label);
    if (option.detail) {
      const detail = document.createElement("small");
      detail.textContent = option.detail;
      button.append(detail);
    }
    button.disabled = !!option.disabled;
    button.addEventListener("click", option.run);
    holder.append(button);
  }
  const panel = document.getElementById("encounterPanel");
  panel.classList.remove("hidden");
  panel.scrollTop = 0;
}

function sceneTitle(scene) {
  return scene.who ? scene.who.split("|")[0] : scene.goal;
}

function sceneChoices(entry) {
  const flags = taleState(entry.tale).f || {};
  return (entry.scene.do || []).map(([label, choice], index) => ({ label, choice, index })).filter(({ choice }) => allowedBy(choice, flags));
}

const lockKey = (entry, index) => `${entry.step.index}.${entry.part ?? ""}.${index}`;

function openScene(entry) {
  const { tale, scene } = entry;
  const state = editTale(tale);
  const begun = !state.on;
  state.on = 1;
  state.heard = 1;
  if (begun) logEvent("Journal", `Begun: ${tale.title}.`);
  const eyebrow = `${taleKind(tale)} · ${tale.title}`;
  if (scene.night && !storyIsDark()) {
    showStoryPanel({
      eyebrow, title: sceneTitle(scene), text: "Nothing's stirring here yet. Whatever happens, happens after dark.",
      options: [
        { label: "Wait for nightfall", detail: "Until nine in the evening", run: () => {
          advanceWorldTime((21 * 60 - worldClock + 1440) % 1440);
          updateHud();
          openScene(entry);
        } },
        { label: "Come back later", leave: true, run: closeSkillSite },
      ],
    });
    return;
  }
  const epoch = player.restEpoch || 0;
  const choices = sceneChoices(entry);
  const options = choices.map(({ label, choice, index }) => {
    const locked = state.l[lockKey(entry, index)] === epoch;
    const poor = choice.pay && player.gold < choice.pay;
    const detail = [];
    if (choice.s) detail.push(`${SKILLS[choice.s].name} ${modSign(skillModifier(choice.s))}`);
    if (choice.pay) detail.push(`Costs ${choice.pay} gold`);
    if (choice.fight) detail.push(`Fight: ${parseStoryFoes(choice.fight).map((foe) => foe.name).join(", ")}`);
    if (locked) detail.push("Try again after a rest");
    return { label, manner: mannerOf(label, { skill: choice.s, fight: choice.fight, pay: choice.pay }), detail: detail.join(" · "), disabled: locked || poor, run: () => chooseInScene(entry, index) };
  });
  options.push({ label: "Not now", leave: true, run: closeSkillSite });
  showStoryPanel({ eyebrow, title: sceneTitle(scene), text: scene.say, options });
}

function chooseInScene(entry, index) {
  const { tale, scene } = entry;
  const [label, choice] = scene.do[index];
  if (combatState || (choice.pay && player.gold < choice.pay)) return;
  if (choice.s) {
    const result = rollD20(SKILLS[choice.s].ability, choice.dc, label, { skill: choice.s });
    logEvent(SKILLS[choice.s].name, `${tale.title}: ${result.success ? "success" : "failure"}.`);
    if (!result.success) {
      const notes = choice.hurt ? [hurtPlayer(choice.hurt + Math.floor(player.level / 2), null)] : [];
      if (choice.soft) {
        resolveChoice(entry, choice, choice.no, notes);
        return;
      }
      editTale(tale).l[lockKey(entry, index)] = player.restEpoch || 0;
      showStoryPanel({
        eyebrow: `${taleKind(tale)} · ${tale.title}`, title: sceneTitle(scene), text: choice.no || "It doesn't work.", notes,
        options: [
          { label: "Try something else", run: () => openScene(entry) },
          { label: "Step away", leave: true, run: closeSkillSite },
        ],
      });
      updateHud();
      saveGame();
      return;
    }
  }
  if (choice.fight) {
    startStoryFight(entry, choice);
    return;
  }
  resolveChoice(entry, choice, choice.ok);
}

function storyTier(tale, scene) {
  const { town } = scenePlace(tale, scene);
  return town ? dangerTierAt(town.x, town.y) : 0;
}

// A choice has gone your way: remember it, reward it and move the story on.
function resolveChoice(entry, choice, text, notes = []) {
  const { tale, step, part, scene } = entry;
  const state = editTale(tale);
  const tier = storyTier(tale, scene);
  if (choice.pay) {
    player.gold -= choice.pay;
    notes.push(`-${choice.pay} gold`);
  }
  if (choice.gain) {
    player.gold += choice.gain;
    notes.push(`+${choice.gain} gold`);
  }
  if (choice.set) state.f[choice.set] = 1;
  if (choice.end) {
    finishTale(entry, choice.end, notes);
    return;
  }
  let moved = true;
  if (choice.go) state.s = tale.steps.findIndex((other) => other.id === choice.go);
  else if (part !== null) {
    state.p[part] = 1;
    moved = !!step.pick || !openScenes(tale, state).length;
    if (moved) state.s = step.index + 1;
  } else state.s = step.index + 1;
  if (moved) {
    state.p = {};
    while (tale.steps[state.s] && !allowedBy(tale.steps[state.s], state.f)) state.s += 1;
  }
  const xp = tale.main ? 40 + tier * 15 : 25 + tier * 10;
  const gold = tale.main ? 6 + tier * 2 : 0;
  gainXp(xp, tale.title);
  notes.push(`+${xp} XP`);
  if (gold) {
    player.gold += gold;
    notes.push(`+${gold} gold for your trouble`);
  }
  const next = openScenes(tale);
  const here = next.find((other) => spotKey(tale, other.scene) === spotKey(tale, scene));
  const goal = tale.steps[state.s];
  logEvent("Journal", `${tale.title}: ${goal.goal}.`);
  showStoryPanel({
    eyebrow: `${taleKind(tale)} · ${tale.title}`, title: sceneTitle(scene), text: text || "You see it done, and move on.",
    notes: [...notes, ...(here ? [] : [`Next: ${goal.goal}`])],
    options: [{ label: "Continue", leave: true, run: () => (here && here !== entry ? openScene(here) : closeSkillSite()) }],
  });
  updateHud();
  saveGame();
}

function finishTale(entry, key, notes = []) {
  const { tale, scene } = entry;
  const state = editTale(tale);
  const [title, epilogue, , itemId] = tale.ends[key];
  const tier = storyTier(tale, scene);
  state.e = key;
  state.p = {};
  state.l = {};
  const xp = tale.main ? 300 + tier * 150 : 120 + tier * 70;
  const gold = tale.main ? 60 + tier * 30 : 25 + tier * 12;
  const fame = tale.main ? 3 : 1;
  player.gold += gold;
  player.reputation += fame;
  const item = itemId && addItemToInventory(itemId);
  notes.push(`+${xp} XP`, `+${gold} gold`, `Reputation +${fame}`);
  if (item) notes.push(item.name);
  logEvent("Story", `${tale.title} is finished: ${title}.`);
  fxBanner(title, `${tale.title}, ${tale.main ? "a main story" : "a side story"} finished`);
  showStoryPanel({
    eyebrow: `${taleKind(tale)} Finished · ${tale.title}`, title, text: epilogue, notes,
    options: [{ label: "The End", leave: true, run: closeSkillSite }],
  });
  gainXp(xp, tale.title);
  updateHud();
  saveGame();
}

// ------------------------------------------------------------------ Fights

// "Name=Looks*power+Name=Looks". A foe with a power is a leader; the rest are followers.
function parseStoryFoes(text) {
  return text.split("+").map((part, index) => {
    const [, name, , looks, , power] = part.match(/^([^=*]+)(=([^*]+))?(\*([\d.]+))?$/);
    return { name, looks: looks || name, power: Number(power) || 1, lead: index === 0 };
  });
}

function storyFoe(spec, id, companions) {
  const { name, looks } = spec;
  if (name !== looks) {
    FOE_LOOKS[name] ||= FOE_LOOKS[looks];
    if (kitFor(looks)) KITS[name] ||= kitFor(looks);
    if (FOE_STATS[looks]) FOE_STATS[name] ||= FOE_STATS[looks];
    if (FOE_SPEEDS[looks]) FOE_SPEEDS[name] ||= FOE_SPEEDS[looks];
  }
  const level = player.level;
  const hp = Math.round((10 + 4.5 * level) * spec.power * (spec.lead ? 1 : 0.4) * (1 + companions * 0.25));
  return {
    id, kind: name, name, hp, maxHp: hp, ac: Math.min(18, 12 + Math.floor(level / 4)) - (spec.lead ? 0 : 1),
    attackBonus: Math.min(11, 3 + Math.floor(level / 2)), damage: [1 + Math.floor(level / (spec.lead ? 8 : 12)), spec.lead && level > 2 ? 8 : level > 2 ? 6 : 4, 1 + Math.floor(level / (spec.lead ? 5 : 7))],
    xpReward: (spec.lead ? 50 : 20) * level, intent: "Stands in your way.", wander: false, inCombat: false, lootFamily: FOE_FAMILIES[looks],
  };
}

function startStoryFight(entry, choice) {
  const companions = (player.party || []).length;
  const wanted = parseStoryFoes(choice.fight).slice(0, player.level < 3 ? 2 : 4);
  const free = [];
  const px = snapToTileCenter(player.x);
  const py = snapToTileCenter(player.y);
  const open = (x, y) => !isBlocked(x, y, { ignoreAnimals: true, ignoreNpcs: true });
  // Ground you could walk to, two or three steps off.
  const seen = new Set([`${px},${py}`]);
  const queue = [{ x: px, y: py, d: 0 }];
  for (let at = 0; at < queue.length; at += 1) {
    const { x, y, d } = queue[at];
    if (d >= 2) free.push(queue[at]);
    if (d >= 5) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = { x: x + dx * TILE, y: y + dy * TILE, d: d + 1 };
      const key = `${next.x},${next.y}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (open(next.x, next.y)) queue.push(next);
    }
  }
  const placed = [];
  for (const tile of free) {
    if (placed.length >= wanted.length) break;
    if (!placed.some((other) => Math.abs(other.x - tile.x) + Math.abs(other.y - tile.y) < TILE * 2)) placed.push(tile);
  }
  for (const tile of free) if (placed.length < wanted.length && !placed.includes(tile)) placed.push(tile);
  if (!placed.length) placed.push({ x: px + TILE, y: py });
  const foes = wanted.slice(0, placed.length).map((spec, index) => ({ ...storyFoe(spec, `site:story:${entry.tale.id}:${index}`, companions), x: placed[index].x, y: placed[index].y }));
  closeSkillSite();
  stories.fight = { entry, choice, foes };
  logEvent("Fight", `${entry.tale.title}: ${foes.map((foe) => foe.name).join(", ")}.`);
  startCombat(foes[0]);
  if (!combatState) stories.fight = null;
}

{
  const baseGather = gatherCombatGroup;
  gatherCombatGroup = function gatherStoryGroup(threat) {
    return stories.fight?.foes.some((foe) => foe.id === threat.id) ? [...stories.fight.foes] : baseGather(threat);
  };
}

// When the dust has settled and the spoils are packed, the story takes it from there.
function pollStoryFight() {
  const { fight } = stories;
  if (!fight || combatState || lootState || characterUiOpen) return;
  stories.fight = null;
  const won = fight.foes.every((foe) => foe.defeated || foe.fled || foe.hp <= 0 || foe.recruited);
  if (won) resolveChoice(fight.entry, fight.choice, fight.choice.ok || "It's over. You catch your breath.");
  else logEvent("Journal", `${fight.entry.tale.title}: it isn't settled. You can go back and try again.`);
}

// ------------------------------------------------------------------ Drawing

function storyDrawables(cam) {
  const list = [];
  const fighting = stories.fight?.entry;
  for (const site of stories.near) {
    if (fighting && combatState && site.person && stories.fight.foes.some((foe) => sameStoryFolk(foe.name, site.person.name))) continue;
    if (actorOnScreen(site, cam, TILE * 4)) list.push({ kind: "story", y: site.y + (site.mark ? 4 : 0), item: site });
  }
  for (const site of stories.nearClues) if (actorOnScreen(site, cam, TILE * 2)) list.push({ kind: "story", y: site.y, item: site });
  return list;
}

function drawStory(site, cam, now) {
  const x = atX(site, cam);
  const y = atY(site, cam);
  if (site.clue) {
    CLUE_PAINTERS[site.clue.form]?.(x, y);
    const glint = prefersReducedMotion ? 0.7 : 0.45 + Math.sin(now / 380 + site.x) * 0.35;
    ctx.save();
    ctx.globalAlpha = glint;
    drawStoryGlint(x + 9, y - 16);
    ctx.restore();
    return;
  }
  let lift = 46;
  if (site.person) {
    drawNpc(site.person, cam, now);
    lift = 62;
  } else {
    const painter = MARK_PAINTERS[site.mark];
    if (painter) lift = painter(x, y, now, site, cam) || lift;
  }
  if (combatState || site.idle) return;
  const { tale, scene } = site.entry;
  drawStoryMarker(x, y - lift + (prefersReducedMotion ? 0 : Math.sin(now / 420 + site.x) * 2), tale.main, scene.night && !storyIsDark());
}

function drawStoryGlint(x, y) {
  fillPolygon("#fff3c4", x, y - 6, x + 1.6, y - 1.6, x + 6, y, x + 1.6, y + 1.6, x, y + 6, x - 1.6, y + 1.6, x - 6, y, x - 1.6, y - 1.6);
}

function drawStoryMarker(x, y, main, waiting) {
  const size = main ? 11 : 9;
  ctx.save();
  if (waiting) ctx.globalAlpha = 0.7;
  fillPolygon("rgba(20,14,8,0.9)", x, y - size - 2, x + size + 2, y, x, y + size + 2, x - size - 2, y);
  fillPolygon(waiting ? "#8fa3d6" : main ? "#e2573f" : "#6fb7d9", x, y - size, x + size, y, x, y + size, x - size, y);
  ctx.fillStyle = "#fff8e4";
  ctx.font = `bold ${main ? 13 : 11}px Georgia`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(waiting ? "☾" : "!", x, y + 0.5);
  ctx.restore();
}

function markLight(x, y, r, color, a = 0.7) {
  renderState.frameLights.push({ x, y, r, color, a });
}

const markFlicker = (now, k = 90) => (prefersReducedMotion ? 1 : 1 + Math.sin(now / k) * 0.14);

const CLUE_PAINTERS = {
  poster(x, y) {
    fillEllipse(x, y + 14, 13, 3.5, "rgba(0,0,0,0.28)");
    ctx.fillStyle = "#6a4a2c";
    ctx.fillRect(x - 2, y - 14, 4, 28);
    ctx.fillStyle = "#54391f";
    ctx.fillRect(x - 13, y - 22, 26, 20);
    ctx.fillStyle = "#ead9ae";
    ctx.fillRect(x - 10, y - 20, 20, 16);
    for (const [ly, w] of [[-17, 12], [-13, 15], [-10, 13], [-7, 9]]) strokeLine(x - w / 2, y + ly, x + w / 2, y + ly, "#7a5a34", 1.1);
  },
  letter(x, y) {
    fillEllipse(x, y + 8, 10, 3, "rgba(0,0,0,0.25)");
    ctx.fillStyle = "#efe3c2";
    ctx.fillRect(x - 9, y - 4, 18, 12);
    strokeLine(x - 9, y - 4, x, y + 3, "#b39c6c", 1);
    strokeLine(x + 9, y - 4, x, y + 3, "#b39c6c", 1);
    fillCircle(x, y + 3, 2.4, "#a8322a");
  },
  note(x, y) {
    fillEllipse(x, y + 12, 7, 2.5, "rgba(0,0,0,0.25)");
    strokeLine(x, y + 12, x, y - 8, "#6a4a2c", 2.4);
    ctx.fillStyle = "#f1e6c6";
    ctx.fillRect(x - 7, y - 12, 14, 13);
    for (const ly of [-9, -6, -3]) strokeLine(x - 5, y + ly, x + 4, y + ly, "#8a6b44", 1);
  },
  book(x, y) {
    fillEllipse(x, y + 12, 14, 4, "rgba(0,0,0,0.28)");
    ctx.fillStyle = "#6f4f31";
    ctx.fillRect(x - 11, y, 22, 12);
    strokeLine(x - 11, y + 6, x + 11, y + 6, "#4d351f", 1.2);
    fillPolygon("#7c2f2a", x - 11, y - 5, x, y - 2, x + 11, y - 5, x + 11, y + 1, x, y + 4, x - 11, y + 1);
    fillPolygon("#f1e6c6", x - 9, y - 6, x, y - 3, x + 9, y - 6, x + 9, y - 1, x, y + 2, x - 9, y - 1);
  },
  stone(x, y) {
    fillEllipse(x, y + 12, 13, 4, "rgba(0,0,0,0.3)");
    fillPolygon("#7d7b74", x - 11, y + 12, x - 9, y - 14, x - 2, y - 20, x + 8, y - 15, x + 11, y + 12);
    fillPolygon("#95938a", x - 9, y - 14, x - 2, y - 20, x + 1, y - 18, x - 4, y + 12, x - 11, y + 12);
    for (const ly of [-8, -3, 2]) strokeLine(x - 5, y + ly, x + 6, y + ly, "#4f4d47", 1.3);
  },
};

// Things a scene can happen at. Each returns how high its marker floats.
const MARK_PAINTERS = {
  stone(x, y) {
    fillEllipse(x, y + 14, 20, 6, "rgba(0,0,0,0.32)");
    fillPolygon("#6f706c", x - 15, y + 14, x - 12, y - 34, x - 2, y - 44, x + 10, y - 36, x + 15, y + 14);
    fillPolygon("#8b8d87", x - 12, y - 34, x - 2, y - 44, x + 1, y - 40, x - 5, y + 14, x - 15, y + 14);
    ctx.strokeStyle = "#c9b276";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x + 1, y - 18, 6, 0.4, 5.4);
    ctx.moveTo(x - 4, y - 4);
    ctx.lineTo(x + 7, y - 7);
    ctx.lineTo(x + 3, y + 4);
    ctx.stroke();
    return 60;
  },
  fire(x, y, now) {
    fillEllipse(x, y + 10, 18, 6, "rgba(0,0,0,0.35)");
    for (let k = 0; k < 7; k += 1) fillCircle(x + Math.cos((k * TAU) / 7) * 15, y + 9 + Math.sin((k * TAU) / 7) * 5, 3.4, "#6c6861");
    strokeLine(x - 9, y + 10, x + 8, y + 4, "#4b3220", 4);
    strokeLine(x + 9, y + 10, x - 8, y + 4, "#5b3d26", 4);
    const f = markFlicker(now);
    fillEllipse(x, y - 4, 7, 14 * f, "#e9792d");
    fillEllipse(x, y, 4, 8 * f, "#ffd98a");
    markLight(x, y, 150, "#ff9c4e", 0.9);
    return 42;
  },
  camp(x, y, now) {
    fillEllipse(x, y + 12, 44, 9, "rgba(0,0,0,0.28)");
    fillPolygon("#8d7a55", x - 42, y + 10, x - 24, y - 24, x - 6, y + 10);
    fillPolygon("#6d5c3d", x - 24, y - 24, x - 6, y + 10, x - 16, y + 10);
    fillPolygon("#2c2217", x - 30, y + 10, x - 24, y - 10, x - 19, y + 10);
    MARK_PAINTERS.fire(x + 22, y, now);
    return 46;
  },
  crowd(x, y, now, site, cam) {
    const roles = ["Farmer", "Laborer", "Baker", "Guard", "Merchant"];
    const people = site.entry.crowd ||= roles.map((role, k) => ({
      id: `story:crowd:${site.id}:${k}`, name: "Onlooker", role, ancestry: ["Human", "Halfling", "Dwarf", "Human", "Half-Elf"][k], gender: k % 2 ? "Man" : "Woman",
      ox: [-46, -22, 6, 32, 54][k], oy: [4, -14, 6, -12, 8][k], facing: k < 2 ? "right" : k > 2 ? "left" : "down", moving: false, moveProgress: 0, speech: "", speechTimer: 0,
    }));
    for (const person of [...people].sort((a, b) => a.oy - b.oy)) {
      person.x = site.x + person.ox;
      person.y = site.y + person.oy;
      drawNpc(person, cam, now);
    }
    return 78;
  },
  door(x, y, now) {
    fillEllipse(x, y + 14, 32, 7, "rgba(0,0,0,0.32)");
    fillPolygon("#5f625d", x - 34, y + 14, x - 28, y - 22, x - 10, y - 40, x + 12, y - 40, x + 30, y - 20, x + 34, y + 14);
    fillPolygon("#787b74", x - 28, y - 22, x - 10, y - 40, x + 12, y - 40, x + 4, y - 34, x - 14, y - 18, x - 20, y + 14, x - 34, y + 14);
    ctx.fillStyle = "#3a2716";
    ctx.beginPath();
    ctx.moveTo(x - 13, y + 14);
    ctx.lineTo(x - 13, y - 14);
    ctx.quadraticCurveTo(x, y - 30, x + 13, y - 14);
    ctx.lineTo(x + 13, y + 14);
    ctx.fill();
    for (const ox of [-6, 0, 6]) strokeLine(x + ox, y - 18, x + ox, y + 14, "#25180c", 1.2);
    strokeLine(x - 13, y - 8, x + 13, y - 8, "#8b8778", 2);
    strokeLine(x - 13, y + 7, x + 13, y + 7, "#8b8778", 2);
    fillCircle(x + 8, y, 2.2, "#d8ad5a");
    return 58;
  },
  gate(x, y) {
    fillEllipse(x, y + 14, 44, 7, "rgba(0,0,0,0.3)");
    for (const ox of [-38, 38]) {
      ctx.fillStyle = "#5c5a54";
      ctx.fillRect(x + ox - 8, y - 40, 16, 54);
      ctx.fillStyle = "#77746c";
      ctx.fillRect(x + ox - 10, y - 45, 20, 7);
    }
    for (let k = -4; k <= 4; k += 1) strokeLine(x + k * 7, y - 36, x + k * 7, y + 13, "#2e2f33", 2.6);
    for (const oy of [-30, -8, 8]) strokeLine(x - 31, y + oy, x + 31, y + oy, "#43454b", 3);
    return 62;
  },
  cage(x, y, now) {
    fillEllipse(x, y + 14, 34, 7, "rgba(0,0,0,0.32)");
    ctx.fillStyle = "#1d1814";
    ctx.fillRect(x - 30, y - 30, 60, 43);
    markLight(x, y - 6, 110, "#ff7a35", 0.7);
    fillEllipse(x, y + 8, 22, 5 * markFlicker(now), "#c4501f");
    for (const [ox, h] of [[-14, 14], [2, 17], [16, 12]]) {
      fillEllipse(x + ox, y + 4, 5, h / 2, "#0f0b09");
      fillCircle(x + ox, y - h / 2, 4, "#0f0b09");
      fillCircle(x + ox - 1.4, y - h / 2, 0.9, "#f5ead0");
      fillCircle(x + ox + 1.4, y - h / 2, 0.9, "#f5ead0");
    }
    for (let k = -4; k <= 4; k += 1) strokeLine(x + k * 7.4, y - 31, x + k * 7.4, y + 13, "#5a5c62", 2.2);
    strokeLine(x - 32, y - 31, x + 32, y - 31, "#6f7278", 4);
    strokeLine(x - 32, y + 13, x + 32, y + 13, "#6f7278", 3);
    return 52;
  },
  book(x, y) {
    fillEllipse(x, y + 14, 16, 5, "rgba(0,0,0,0.3)");
    fillPolygon("#6a4a2c", x - 5, y + 14, x - 3, y - 6, x + 3, y - 6, x + 5, y + 14);
    fillPolygon("#7c2f2a", x - 19, y - 14, x, y - 7, x + 19, y - 14, x + 19, y - 5, x, y + 2, x - 19, y - 5);
    fillPolygon("#f4ebcf", x - 16, y - 16, x, y - 9, x + 16, y - 16, x + 16, y - 8, x, y - 1, x - 16, y - 8);
    for (const oy of [0, 3]) {
      strokeLine(x - 13, y - 12 + oy, x - 3, y - 8 + oy, "#8a6b44", 1);
      strokeLine(x + 13, y - 12 + oy, x + 3, y - 8 + oy, "#8a6b44", 1);
    }
    return 40;
  },
  bell(x, y) {
    fillEllipse(x, y + 14, 26, 6, "rgba(0,0,0,0.3)");
    strokeLine(x - 24, y + 14, x - 20, y - 40, "#5a4028", 5);
    strokeLine(x + 24, y + 14, x + 20, y - 40, "#5a4028", 5);
    strokeLine(x - 27, y - 40, x + 27, y - 40, "#6d4e31", 6);
    ctx.fillStyle = "#a9812f";
    ctx.beginPath();
    ctx.moveTo(x - 17, y + 2);
    ctx.quadraticCurveTo(x - 11, y - 6, x - 10, y - 22);
    ctx.quadraticCurveTo(x, y - 38, x + 10, y - 22);
    ctx.quadraticCurveTo(x + 11, y - 6, x + 17, y + 2);
    ctx.fill();
    fillEllipse(x, y + 2, 17, 4, "#7c5d1f");
    fillEllipse(x - 5, y - 16, 2.4, 9, "rgba(255,236,170,0.5)");
    fillCircle(x, y + 5, 3.4, "#4c3a16");
    return 60;
  },
  boat(x, y, now) {
    const bob = prefersReducedMotion ? 0 : Math.sin(now / 700) * 1.4;
    fillEllipse(x, y + 13, 46, 8, "rgba(20,50,60,0.3)");
    fillPolygon("#4a3220", x - 46, y - 8 + bob, x + 46, y - 10 + bob, x + 30, y + 13 + bob, x - 32, y + 13 + bob);
    fillPolygon("#6d4c30", x - 46, y - 8 + bob, x + 46, y - 10 + bob, x + 41, y - 3 + bob, x - 42, y - 1 + bob);
    fillEllipse(x, y - 7 + bob, 32, 3.6, "#2b1c11");
    strokeLine(x - 12, y - 8 + bob, x + 34, y - 32 + bob, "#8b6a45", 2.6);
    fillEllipse(x + 37, y - 34 + bob, 6, 3, "#8b6a45");
    strokeLine(x - 34, y - 8 + bob, x - 34, y - 34 + bob, "#5a4028", 2.4);
    fillCircle(x - 34, y - 32 + bob, 4, "#ffd98a");
    markLight(x - 34, y - 32, 80, "#ffcf87", 0.7);
    return 54;
  },
  ship(x, y, now) {
    fillEllipse(x, y + 18, 88, 12, "rgba(0,0,0,0.3)");
    fillPolygon("#cfc6ab", x - 86, y - 26, x + 86, y - 32, x + 58, y + 18, x - 60, y + 18);
    fillPolygon("#e6dfc8", x - 86, y - 26, x + 86, y - 32, x + 80, y - 20, x - 79, y - 14);
    for (let k = 0; k < 4; k += 1) strokeLine(x - 76 + k * 6, y - 10 + k * 7, x + 75 - k * 6, y - 14 + k * 7, "#a89f84", 1.2);
    strokeLine(x, y - 26, x, y - 116, "#6d543a", 6);
    const sway = prefersReducedMotion ? 0 : Math.sin(now / 900) * 5;
    ctx.fillStyle = "#73706a";
    ctx.beginPath();
    ctx.moveTo(x - 40, y - 108);
    ctx.lineTo(x + 40, y - 108);
    ctx.quadraticCurveTo(x + 50 + sway, y - 74, x + 38, y - 44);
    ctx.lineTo(x - 38, y - 44);
    ctx.quadraticCurveTo(x - 28 + sway, y - 74, x - 40, y - 108);
    ctx.fill();
    strokeLine(x - 44, y - 108, x + 44, y - 108, "#5a4028", 4);
    fillPolygon("#cfc6ab", x + 84, y - 30, x + 100, y - 62, x + 106, y - 58, x + 95, y - 28);
    return 136;
  },
  body(x, y) {
    fillEllipse(x, y + 8, 27, 7, "rgba(0,0,0,0.3)");
    fillEllipse(x + 2, y + 2, 24, 8, "#d9d3c0");
    fillEllipse(x - 18, y, 7, 7, "#e6e1d1");
    ctx.strokeStyle = "#b5ae99";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 4);
    ctx.quadraticCurveTo(x + 2, y + 6, x + 14, y - 2);
    ctx.moveTo(x + 4, y + 8);
    ctx.lineTo(x + 20, y + 4);
    ctx.stroke();
    return 34;
  },
  grave(x, y) {
    fillEllipse(x, y + 12, 40, 7, "rgba(0,0,0,0.25)");
    for (const [ox, oy, h] of [[-24, 0, 24], [0, 4, 30], [24, -1, 22]]) {
      fillEllipse(x + ox, y + oy + 11, 12, 5, "#5b4a35");
      ctx.fillStyle = "#86837a";
      ctx.beginPath();
      ctx.moveTo(x + ox - 9, y + oy + 8);
      ctx.lineTo(x + ox - 9, y + oy - h + 14);
      ctx.quadraticCurveTo(x + ox, y + oy - h, x + ox + 9, y + oy - h + 14);
      ctx.lineTo(x + ox + 9, y + oy + 8);
      ctx.fill();
      strokeLine(x + ox - 4, y + oy - h + 17, x + ox + 4, y + oy - h + 17, "#55524a", 1.3);
      strokeLine(x + ox, y + oy - h + 12, x + ox, y + oy - h + 24, "#55524a", 1.3);
    }
    return 44;
  },
  amber(x, y, now) {
    fillEllipse(x, y + 14, 24, 6, "rgba(0,0,0,0.3)");
    fillPolygon("#b4661a", x - 20, y + 14, x - 24, y - 12, x - 8, y - 36, x + 12, y - 32, x + 23, y - 8, x + 18, y + 14);
    fillPolygon("#e39a35", x - 14, y + 8, x - 17, y - 10, x - 6, y - 28, x + 6, y - 24, x + 9, y + 6);
    fillEllipse(x, y - 6, 5, 9, "rgba(60,26,6,0.65)");
    fillCircle(x, y - 17, 4, "rgba(60,26,6,0.65)");
    fillEllipse(x - 9, y - 16, 2.4, 7, "rgba(255,240,190,0.6)");
    markLight(x, y - 8, 100 * markFlicker(now, 400), "#ffb347", 0.7);
    return 54;
  },
  tree(x, y) {
    fillEllipse(x, y + 14, 30, 8, "rgba(0,0,0,0.32)");
    fillPolygon("#3c2f28", x - 12, y + 14, x - 6, y - 30, x + 6, y - 30, x + 13, y + 14);
    strokeLine(x - 2, y - 26, x - 32, y - 62, "#3c2f28", 6);
    strokeLine(x + 2, y - 26, x + 30, y - 68, "#3c2f28", 6);
    strokeLine(x, y - 26, x - 4, y - 82, "#3c2f28", 5);
    for (const [ox, oy, r] of [[-34, -66, 17], [32, -72, 18], [-4, -86, 20], [14, -56, 14], [-16, -52, 13]]) fillCircle(x + ox, y + oy, r, "#3f5a35");
    for (const [ox, oy] of [[-34, -58], [28, -64], [-2, -76]]) fillCircle(x + ox, y + oy, 3, "#d4b65b");
    return 118;
  },
  marrow(x, y) {
    fillEllipse(x, y + 14, 48, 9, "rgba(0,0,0,0.3)");
    fillEllipse(x, y - 6, 44, 21, "#3f6d2c");
    for (const [oy, h] of [[-15, 3], [-6, 3.4], [3, 3]]) fillEllipse(x, y + oy, 40 - Math.abs(oy + 6), h, "#8eb44f");
    fillEllipse(x - 14, y - 16, 12, 4, "rgba(255,255,220,0.35)");
    strokeLine(x + 42, y - 8, x + 54, y - 20, "#57752f", 5);
    fillPolygon("#a8322a", x - 6, y - 26, x + 6, y - 26, x + 9, y - 14, x, y - 18, x - 9, y - 14);
    return 48;
  },
  throne(x, y) {
    fillEllipse(x, y + 14, 26, 7, "rgba(0,0,0,0.32)");
    fillPolygon("#574330", x - 18, y + 4, x - 21, y - 46, x - 12, y - 56, x, y - 50, x + 12, y - 56, x + 21, y - 46, x + 18, y + 4);
    fillPolygon("#7b2a28", x - 12, y - 2, x - 13, y - 42, x + 13, y - 42, x + 12, y - 2);
    ctx.fillStyle = "#6d543a";
    ctx.fillRect(x - 21, y - 8, 42, 11);
    ctx.fillRect(x - 21, y + 3, 6, 12);
    ctx.fillRect(x + 15, y + 3, 6, 12);
    for (const ox of [-18, 18]) strokeLine(x + ox, y - 14, x + ox, y - 4, "#8a6a47", 6);
    for (const ox of [-21, 21]) fillPolygon("#e6dfc8", x + ox, y - 44, x + ox * 1.5, y - 62, x + ox * 0.75, y - 52);
    return 78;
  },
  shrine(x, y, now) {
    fillEllipse(x, y + 14, 26, 6, "rgba(0,0,0,0.3)");
    ctx.fillStyle = "#77736a";
    ctx.fillRect(x - 21, y + 2, 42, 12);
    ctx.fillStyle = "#8f8b81";
    ctx.fillRect(x - 16, y - 24, 32, 26);
    fillPolygon("#5d4027", x - 25, y - 24, x, y - 44, x + 25, y - 24);
    ctx.fillStyle = "#2a221b";
    ctx.fillRect(x - 9, y - 18, 18, 20);
    for (const ox of [-5, 0, 5]) {
      ctx.fillStyle = "#efe3c2";
      ctx.fillRect(x + ox - 1.2, y - 6, 2.4, 8);
      fillEllipse(x + ox, y - 8.5, 1.5, 3 * markFlicker(now, 80 + ox * 3), "#ffc766");
    }
    markLight(x, y - 6, 90, "#ffc27a", 0.8);
    return 60;
  },
  candle(x, y, now) {
    fillEllipse(x, y + 12, 20, 5, "rgba(0,0,0,0.3)");
    ctx.fillStyle = "#54391f";
    ctx.fillRect(x - 18, y - 2, 36, 5);
    ctx.fillRect(x - 15, y + 3, 4, 10);
    ctx.fillRect(x + 11, y + 3, 4, 10);
    ctx.fillStyle = "#4d74b8";
    ctx.fillRect(x - 4, y - 19, 8, 17);
    fillEllipse(x, y - 19, 4, 1.6, "#87a7df");
    fillEllipse(x, y - 25, 2.4, 6 * markFlicker(now), "#ffd98a");
    markLight(x, y - 24, 120, "#a9c4ff", 0.85);
    return 48;
  },
  cave(x, y) {
    fillEllipse(x, y + 14, 48, 9, "rgba(0,0,0,0.32)");
    fillPolygon("#66696a", x - 48, y + 14, x - 40, y - 20, x - 16, y - 48, x + 18, y - 44, x + 42, y - 16, x + 48, y + 14);
    fillPolygon("#86898a", x - 40, y - 20, x - 16, y - 48, x + 18, y - 44, x + 4, y - 34, x - 22, y - 16, x - 34, y + 14, x - 48, y + 14);
    ctx.fillStyle = "#0e0c0c";
    ctx.beginPath();
    ctx.ellipse(x + 2, y + 13, 23, 34, 0, Math.PI, TAU);
    ctx.fill();
    for (const [ox, h] of [[-12, 9], [0, 13], [11, 8]]) fillPolygon("#dbe9ef", x + ox - 3, y - 18, x + ox + 3, y - 18, x + ox, y - 18 + h);
    return 66;
  },
  chest(x, y) {
    fillEllipse(x, y + 12, 24, 6, "rgba(0,0,0,0.32)");
    ctx.fillStyle = "#6d4526";
    ctx.fillRect(x - 21, y - 6, 42, 18);
    ctx.fillStyle = "#855633";
    ctx.beginPath();
    ctx.ellipse(x, y - 6, 21, 13, 0, Math.PI, TAU);
    ctx.fill();
    for (const ox of [-14, 14]) {
      ctx.fillStyle = "#c79b45";
      ctx.fillRect(x + ox - 2, y - 16, 4, 28);
    }
    ctx.fillRect(x - 21, y - 7, 42, 3);
    for (const ox of [-6, 0, 6]) fillCircle(x + ox, y - 1, 2.4, "#f0cf77");
    return 42;
  },
  dig(x, y) {
    fillEllipse(x, y + 6, 28, 10, "#8d6c43");
    fillEllipse(x, y + 6, 20, 7, "#38281a");
    fillEllipse(x + 27, y - 1, 14, 9, "#a07c4e");
    strokeLine(x + 24, y - 4, x + 33, y - 36, "#7b5a38", 3);
    fillPolygon("#8e9298", x + 20, y - 6, x + 28, y - 3, x + 24, y + 6);
    strokeLine(x - 9, y + 2, x + 7, y + 11, "#b8362b", 3.4);
    strokeLine(x + 7, y + 2, x - 9, y + 11, "#b8362b", 3.4);
    return 46;
  },
  well(x, y, now) {
    SITE_PAINTERS.poi_well(x, y, now);
    return 56;
  },
  lamp(x, y, now) {
    fillEllipse(x, y + 14, 24, 6, "rgba(0,0,0,0.32)");
    fillPolygon("#d8d2c2", x - 17, y + 14, x - 10, y - 58, x + 10, y - 58, x + 17, y + 14);
    for (const [top, a, b] of [[-44, 11.4, 12.8], [-14, 14.2, 15.6]]) fillPolygon("#b8433a", x - a, y + top, x + a, y + top, x + b, y + top + 14, x - b, y + top + 14);
    ctx.fillStyle = "#3b3f46";
    ctx.fillRect(x - 13, y - 63, 26, 5);
    ctx.fillStyle = "#2b2f38";
    ctx.fillRect(x - 8, y - 78, 16, 15);
    fillPolygon("#7a2c24", x - 13, y - 78, x, y - 92, x + 13, y - 78);
    if (Math.sin(now / 260) > 0.6 && !prefersReducedMotion) fillCircle(x, y - 70, 2.4, "#c9702c");
    return 108;
  },
  eye(x, y, now) {
    const blink = prefersReducedMotion ? 1 : Math.sin(now / 1900) > 0.985 ? 0.15 : 1;
    fillEllipse(x, y - 4, 72, 30, "#16323d");
    fillEllipse(x, y - 6, 62, 24 * blink, "#e9f0df");
    fillEllipse(x, y - 6, 25, 23 * blink, "#3e9a8e");
    fillEllipse(x, y - 6, 11, 18 * blink, "#081014");
    fillEllipse(x - 9, y - 14, 5, 4 * blink, "#ffffff");
    markLight(x, y - 6, 190, "#7fe0cf", 0.8);
    return 56;
  },
  arena(x, y, now) {
    fillEllipse(x, y + 6, 62, 22, "#8f7146");
    fillEllipse(x, y + 5, 54, 18, "#d9bd86");
    for (let k = 0; k < 9; k += 1) {
      const angle = (k * TAU) / 9;
      strokeLine(x + Math.cos(angle) * 58, y + 6 + Math.sin(angle) * 20, x + Math.cos(angle) * 58, y - 12 + Math.sin(angle) * 20, "#6a4a2c", 3);
    }
    const wave = prefersReducedMotion ? 0 : Math.sin(now / 240) * 3;
    for (const ox of [-58, 58]) {
      strokeLine(x + ox, y + 6, x + ox, y - 50, "#5a4028", 3);
      fillPolygon("#b8362b", x + ox, y - 50, x + ox + 24, y - 44 + wave, x + ox, y - 36);
    }
    return 64;
  },
  machine(x, y, now) {
    fillEllipse(x, y + 14, 36, 7, "rgba(0,0,0,0.32)");
    ctx.fillStyle = "#7b5a38";
    ctx.fillRect(x - 32, y - 4, 64, 13);
    for (const ox of [-22, 22]) {
      fillCircle(x + ox, y + 10, 8, "#3d2a1a");
      fillCircle(x + ox, y + 10, 4.6, "#8a6a47");
    }
    ctx.fillStyle = "#b88434";
    ctx.fillRect(x - 24, y - 34, 26, 30);
    fillEllipse(x - 11, y - 34, 13, 6, "#d9a64c");
    strokeLine(x + 2, y - 24, x + 22, y - 24, "#a8762c", 6);
    strokeLine(x + 22, y - 26, x + 22, y - 56, "#a8762c", 6);
    fillPolygon("#d9a64c", x + 12, y - 66, x + 32, y - 66, x + 25, y - 54, x + 19, y - 54);
    const turn = prefersReducedMotion ? 0.6 : now / 700;
    strokeLine(x - 24, y - 18, x - 24 + Math.cos(turn) * 12, y - 18 + Math.sin(turn) * 12, "#3b3f46", 3);
    fillEllipse(x + 14, y - 12, 5, 8, "#9db0bb");
    strokeLine(x + 14, y - 18, x + 12, y - 32, "#9db0bb", 3);
    strokeLine(x + 12, y - 32, x + 4, y - 30, "#d9943a", 2);
    return 80;
  },
  engine(x, y, now) {
    fillEllipse(x, y + 16, 60, 10, "rgba(0,0,0,0.35)");
    ctx.fillStyle = "#4e4037";
    ctx.fillRect(x - 54, y - 54, 108, 68);
    ctx.fillStyle = "#6b5647";
    ctx.fillRect(x - 58, y - 60, 116, 9);
    fillEllipse(x, y - 8, 22, 22, "#2a1712");
    fillEllipse(x, y - 6, 16, 16 * markFlicker(now, 380), "#e9682a");
    fillEllipse(x, y - 2, 8, 8, "#ffd98a");
    for (const [ox, oy, r, way] of [[-37, -26, 14, 1], [37, -26, 14, -1], [-38, 2, 9, -1], [38, 2, 9, 1]]) {
      const turn = prefersReducedMotion ? 0 : (now / 900) * way;
      for (let k = 0; k < 8; k += 1) fillCircle(x + ox + Math.cos(turn + (k * TAU) / 8) * r, y + oy + Math.sin(turn + (k * TAU) / 8) * r, 2.6, "#c0924a");
      fillCircle(x + ox, y + oy, r, "#b08238");
      fillCircle(x + ox, y + oy, r * 0.4, "#4e4037");
    }
    for (const ox of [-30, 30]) {
      ctx.fillStyle = "#5c4a3e";
      ctx.fillRect(x + ox - 6, y - 84, 12, 26);
    }
    markLight(x, y - 6, 190, "#ff7e35", 0.95);
    return 98;
  },
  mirror(x, y, now) {
    fillEllipse(x, y + 14, 22, 6, "rgba(0,0,0,0.35)");
    fillPolygon("#2b2733", x - 20, y + 14, x - 23, y - 40, x - 10, y - 60, x + 11, y - 58, x + 22, y - 36, x + 19, y + 14);
    fillPolygon("#0a090f", x - 15, y + 8, x - 17, y - 38, x - 7, y - 52, x + 8, y - 51, x + 16, y - 34, x + 14, y + 8);
    fillEllipse(x + 2, y - 8, 4.6, 14, "rgba(150,150,190,0.28)");
    fillCircle(x + 2, y - 27, 4, "rgba(150,150,190,0.28)");
    ctx.save();
    ctx.globalAlpha = prefersReducedMotion ? 0.3 : 0.25 + Math.sin(now / 600) * 0.15;
    fillPolygon("#b9b4e8", x - 12, y - 6, x - 6, y - 44, x - 3, y - 46, x - 9, y + 2);
    ctx.restore();
    markLight(x, y - 24, 90, "#9c92ff", 0.55);
    return 78;
  },
  line(x, y) {
    fillEllipse(x, y + 12, 16, 5, "rgba(0,0,0,0.25)");
    strokeLine(x, y - 46, x, y + 52, "#e2b64e", 2);
    fillCircle(x, y + 2, 9, "#a8782c");
    fillCircle(x, y, 8, "#e2b64e");
    fillCircle(x - 2.4, y - 2.4, 2.4, "#fff0bd");
    for (const [ox, oy, r] of [[-26, 10, 8], [-34, 11, 6], [-29, 2, 6]]) fillCircle(x + ox, y + oy, r, "#87837a");
    ctx.save();
    ctx.globalAlpha = 0.4;
    fillCircle(x + 26, y + 10, 8, "#b8c6e0");
    fillCircle(x + 34, y + 11, 6, "#b8c6e0");
    ctx.restore();
    return 60;
  },
  giant(x, y, now) {
    const breath = prefersReducedMotion ? 0 : Math.sin(now / 1500) * 3;
    fillEllipse(x, y + 16, 104, 14, "rgba(0,0,0,0.35)");
    fillPolygon("#8f4527", x - 104, y + 16, x - 90, y - 54, x - 46, y - 78 - breath, x + 48, y - 78 - breath, x + 92, y - 52, x + 104, y + 16);
    fillPolygon("#b0603a", x - 90, y - 54, x - 46, y - 78 - breath, x + 20, y - 78 - breath, x - 30, y - 44, x - 60, y + 16, x - 104, y + 16);
    fillPolygon("#a3532f", x - 34, y - 70 - breath, x - 36, y - 122 - breath, x - 18, y - 138 - breath, x + 22, y - 137 - breath, x + 36, y - 118 - breath, x + 32, y - 70 - breath);
    for (const oy of [-128, -112, -94]) strokeLine(x - 34, y + oy - breath, x + 33, y + oy + 3 - breath, "#c67a4c", 2);
    for (const ox of [-14, 14]) {
      fillEllipse(x + ox, y - 106 - breath, 8, 6, "#1f0f09");
      fillCircle(x + ox, y - 105 - breath, 2.6, "#ffe4a0");
    }
    strokeLine(x - 11, y - 84 - breath, x + 12, y - 84 - breath, "#1f0f09", 4);
    for (const [ox, w] of [[58, 11], [74, 9]]) {
      ctx.fillStyle = "#d8c49a";
      ctx.fillRect(x + ox - w / 2, y - 76, w, 10);
      fillPolygon("#7a2c24", x + ox - w / 2 - 2, y - 76, x + ox, y - 84, x + ox + w / 2 + 2, y - 76);
    }
    return 160;
  },
  tiger(x, y, now) {
    const flick = prefersReducedMotion ? 0 : Math.sin(now / 500) * 7;
    fillEllipse(x, y + 14, 46, 8, "rgba(0,0,0,0.35)");
    ctx.strokeStyle = "#c8742a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 34, y - 6);
    ctx.quadraticCurveTo(x - 60, y - 8, x - 56, y - 30 + flick);
    ctx.stroke();
    for (const ox of [-26, -14, 18, 30]) {
      ctx.fillStyle = "#b5641f";
      ctx.fillRect(x + ox - 4, y - 4, 8, 18);
      fillEllipse(x + ox + 1, y + 14, 6, 3, "#f0e2c8");
    }
    fillEllipse(x, y - 9, 40, 15, "#d5802f");
    fillEllipse(x, y - 1, 32, 6, "#f0e2c8");
    for (const ox of [-26, -14, -2, 10, 22]) fillPolygon("#26180e", x + ox - 2, y - 23, x + ox + 3, y - 23, x + ox + 1, y - 6);
    fillCircle(x + 42, y - 18, 14, "#d5802f");
    fillCircle(x + 33, y - 30, 5, "#b5641f");
    fillCircle(x + 50, y - 30, 5, "#b5641f");
    fillEllipse(x + 47, y - 12, 8, 6, "#eceae4");
    fillCircle(x + 38, y - 20, 2.4, "#cde36b");
    fillCircle(x + 47, y - 20, 2.4, "#cde36b");
    fillCircle(x + 48, y - 15, 1.9, "#26180e");
    return 52;
  },
};

// ------------------------------------------------------------------ On the HUD and the map

function storyDirection(spot) {
  const from = storyPlayerSpot();
  const way = compassBetween(from.x, from.y, spot.x, spot.y);
  if (Math.hypot(spot.x - from.x, spot.y - from.y) < TILE * 12) return "close by";
  return `${way.arrow} ${travelDistanceText(Math.hypot(spot.x - from.x, spot.y - from.y))} ${way.name}`;
}

function taleWhere(entry) {
  const { tale, scene } = entry;
  const place = scenePlace(tale, scene).name;
  if (tale.land !== storyLandHere()) return `${place}, ${STORY_LANDS[tale.land]}`;
  const spot = stories.spots.get(spotKey(tale, scene)) || scenePlace(tale, scene).town;
  return spot ? `${place}, ${storyDirection(spot)}` : place;
}

// Stories you're following, the ones close by first.
function followedTales() {
  const here = storyLandHere();
  // Measured in strides of eight squares, so two stories a step apart don't keep swapping places.
  const at = storyPlayerSpot();
  const from = { x: Math.round(at.x / (TILE * 8)) * TILE * 8, y: Math.round(at.y / (TILE * 8)) * TILE * 8 };
  const rows = [];
  for (const tale of TALES) {
    const state = taleState(tale);
    if (!state.heard || state.e || state.hide) continue;
    const entries = openScenes(tale, state);
    if (!entries.length) continue;
    const away = (entry) => {
      const spot = stories.spots.get(spotKey(tale, entry.scene)) || scenePlace(tale, entry.scene).town;
      return spot ? Math.hypot(spot.x - from.x, spot.y - from.y) : Infinity;
    };
    entries.sort((a, b) => away(a) - away(b));
    rows.push({ tale, state, entry: entries[0], rank: (tale.land === here ? 0 : 4) + (state.on ? 0 : 2) + (tale.main ? 0 : 1), away: away(entries[0]) });
  }
  return rows.sort((a, b) => a.rank - b.rank || a.away - b.away);
}

{
  const baseRows = questTrackerRows;
  questTrackerRows = function questTrackerRowsWithStories() {
    const rows = followedTales().slice(0, 4).map(({ tale, entry }) => `<span class="quest-pin story-pin${tale.main ? " main" : ""}">!</span><div>${escapeHtml(entry.scene.goal)}<small>${escapeHtml(tale.title)} · ${escapeHtml(taleWhere(entry))}</small></div>`);
    return [...baseRows(), ...rows];
  };

  const basePlaces = mapNamedPlaces;
  mapNamedPlaces = function mapNamedPlacesWithStories() {
    const spot = mapPlayerSpot();
    const list = [...basePlaces(), ...storyMapSpots().map(({ tale, x, y }) => ({ name: tale.title, note: taleKind(tale), wx: x, wy: y }))];
    return list.sort((a, b) => Math.hypot(a.wx - spot.x, a.wy - spot.y) - Math.hypot(b.wx - spot.x, b.wy - spot.y));
  };
}

function storyMapSpots() {
  const spots = [];
  for (const { tale, state } of followedTales()) for (const entry of openScenes(tale, state)) {
    const spot = stories.spots.get(spotKey(tale, entry.scene)) || scenePlace(tale, entry.scene).town;
    if (spot) spots.push({ tale, entry, x: spot.x, y: spot.y });
  }
  return spots;
}

function drawStoryMapMarkers(g, { toScreen, width, height, markers }) {
  const here = [];
  for (const { tale, entry, x, y } of storyMapSpots()) {
    let [sx, sy] = toScreen(x, y);
    if (sx < -12 || sy < -12 || sx > width + 12 || sy > height + 12) continue;
    // Fan out the ones that would sit on top of each other.
    sy -= 16;
    while (here.some(([ox, oy]) => Math.abs(ox - sx) < 12 && Math.abs(oy - sy) < 12)) sx += 13;
    here.push([sx, sy]);
    const size = tale.main ? 9 : 7;
    for (const [extra, color] of [[2, "#fbf1d2"], [0, tale.main ? "#b8321f" : "#2a6d92"]]) {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(sx, sy - size - extra);
      g.lineTo(sx + size + extra, sy);
      g.lineTo(sx, sy + size + extra);
      g.lineTo(sx - size - extra, sy);
      g.closePath();
      g.fill();
    }
    g.save();
    g.fillStyle = "#fff8e4";
    g.font = `bold ${tale.main ? 12 : 10}px Georgia`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("!", sx, sy + 0.5);
    g.restore();
    markers.push({ x: sx, y: sy, name: entry.scene.goal, note: `${taleKind(tale)}: ${tale.title}`, wx: x, wy: y });
  }
}

// ------------------------------------------------------------------ The journal

function toggleJournal(open = !stories.open) {
  if (open && (combatState || minigame || lootState || worldMapOpen || characterUiOpen)) return;
  stories.open = open;
  if (open) {
    toggleInventoryPanel(false);
    closeNpc();
    closeSkillSite();
    stories.view = storyLandHere() || stories.view || "tarrowmark";
    renderJournal();
  }
  document.getElementById("journalPanel").classList.toggle("hidden", !open);
  document.getElementById("journalBackdrop").classList.toggle("hidden", !open);
}

function renderJournal() {
  const memory = storyMemory();
  const lands = document.getElementById("journalLands");
  const list = document.getElementById("journalTales");
  lands.innerHTML = Object.entries(STORY_LANDS).map(([id, name]) => {
    const tales = talesOf(id);
    const done = tales.filter((tale) => taleState(tale).e).length;
    const known = memory.lands[id] || tales.some((tale) => taleState(tale).heard);
    return `<button type="button" data-land="${id}" aria-pressed="${id === stories.view}" class="${known ? "" : "unknown"}">${escapeHtml(name)}<small>${done}/${tales.length}</small></button>`;
  }).join("");

  const tales = [...talesOf(stories.view)].sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0));
  const heard = tales.filter((tale) => taleState(tale).heard);
  const hidden = tales.length - heard.length;
  const cards = heard.map((tale) => {
    const state = taleState(tale);
    const clues = tale.clues.map((clue, index) => ({ clue, index })).filter(({ index }) => memory.read[`${tale.id}#${index}`]);
    let body;
    if (state.e) {
      const [title, epilogue] = tale.ends[state.e];
      body = `<h4>${escapeHtml(title)}</h4><p>${escapeHtml(epilogue)}</p>`;
    } else {
      const step = tale.steps[state.s];
      const open = openScenes(tale, state);
      const goals = step.parts
        ? `<p>${escapeHtml(step.goal)}${step.pick ? " (any one of these)" : ""}:</p><ul>${step.parts.map((scene, part) => (allowedBy(scene, state.f) ? `<li class="${state.p?.[part] ? "done" : ""}">${escapeHtml(scene.goal)}${state.p?.[part] ? "" : ` <small>${escapeHtml(taleWhere({ tale, scene }))}</small>`}</li>` : "")).join("")}</ul>`
        : `<p class="journal-goal">${escapeHtml(step.goal)}<small>${escapeHtml(taleWhere(open[0]))}${step.night ? ", after dark" : ""}</small></p>`;
      body = `<p class="journal-blurb">${escapeHtml(tale.blurb)}</p>${goals}
        <div class="journal-actions"><button type="button" data-story-map="${tale.id}">Show on map</button><button type="button" data-story-follow="${tale.id}" aria-pressed="${!state.hide}">${state.hide ? "Follow" : "Following"}</button></div>`;
    }
    const progress = state.e ? "Finished" : state.on ? `Part ${state.s + 1} of ${tale.steps.length}` : "Not begun";
    return `<article class="journal-tale${tale.main ? " main" : ""}${state.e ? " finished" : ""}">
      <header><div><p class="eyebrow">${taleKind(tale)}</p><h3>${escapeHtml(tale.title)}</h3></div><span>${progress}</span></header>
      ${body}
      ${clues.length ? `<details><summary>What you've read (${clues.length})</summary>${clues.map(({ clue }) => `<h5>${escapeHtml(clue[1])}</h5><p>${escapeHtml(clue[2])}</p>`).join("")}</details>` : ""}
    </article>`;
  });
  if (hidden) {
    cards.push(`<p class="journal-hint">${heard.length ? `${hidden} more ${hidden === 1 ? "story" : "stories"} to find in ${escapeHtml(STORY_LANDS[stories.view])}.` : `You've heard nothing from ${escapeHtml(STORY_LANDS[stories.view])} yet.`} Ask for rumors, and read what's pinned up or left lying about.</p>`);
  }
  list.innerHTML = cards.join("");
}

document.getElementById("journalButton").addEventListener("click", () => toggleJournal());
document.getElementById("journalClose").addEventListener("click", () => toggleJournal(false));
document.getElementById("journalBackdrop").addEventListener("click", () => toggleJournal(false));
document.getElementById("journalLands").addEventListener("click", (event) => {
  const land = event.target.closest("[data-land]")?.dataset.land;
  if (!land) return;
  stories.view = land;
  renderJournal();
  document.getElementById("journalTales").scrollTop = 0;
});
document.getElementById("journalTales").addEventListener("click", (event) => {
  const follow = event.target.closest("[data-story-follow]")?.dataset.storyFollow;
  const show = event.target.closest("[data-story-map]")?.dataset.storyMap;
  if (follow) {
    const state = editTale(TALE_BY_ID.get(follow));
    state.hide = state.hide ? 0 : 1;
    updateQuestTracker();
    renderJournal();
    saveGame();
  } else if (show) {
    const tale = TALE_BY_ID.get(show);
    const entry = openScenes(tale)[0];
    const spot = entry && sceneSpot(tale, entry.scene);
    if (!spot) return;
    toggleJournal(false);
    openWorldMap();
    if (!worldMapOpen) return;
    glideMap({ x: spot.x, y: spot.y, scale: 16, ms: 700 });
    selectMapPoint(spot.x, spot.y, { name: entry.scene.goal, note: `${taleKind(tale)}: ${tale.title}`, wx: spot.x, wy: spot.y });
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (event.ctrlKey || event.metaKey || event.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "")) return;
  if (stories.open) {
    if (key === "tab" || ((key === " " || key === "enter") && event.target.closest?.("#journalPanel"))) return;
    if (key === "j" || key === "escape") toggleJournal(false);
    if (!/^(arrow|page|home|end|f\d)/.test(key)) event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  if (key === "j" && !event.repeat) toggleJournal(true);
}, true);

// ------------------------------------------------------------------ Keepsakes

for (const item of [
  wearable("mapmakers_compass", "Ysolde's Compass", "epic", 220, "perception", 3, "It doesn't point north. It points at whatever has been forgotten."),
  wearable("nightingale_feather", "Nightingale's Feather", "epic", 200, "stealth", 3, "Tuck it in your collar and nobody quite remembers you were there."),
  wearable("sorrow_bell", "The Little Sorrow Bell", "epic", 220, "insight", 3, "It rings, very faintly, when somebody is trying not to cry."),
  wearable("ravenscar_horn", "Horn of Ravenscar", "epic", 200, "intimidation", 3, "You needn't blow it. People can tell that you could."),
  wearable("speakers_feather", "The Speaker's Feather", "epic", 220, "persuasion", 3, "A rook's, given freely. Whoever holds it is heard to the end."),
  wearable("naglfar_rivet", "The King Rivet", "epic", 220, "athletics", 3, "It held up a ship that could have ended the world."),
  wearable("whale_ear", "Whale's Ear Stone", "epic", 200, "nature", 3, "Hold it to your own ear and something says: come, under, warm."),
  wearable("lodge_heart", "Lodge Token", "epic", 200, "survival", 3, "A small iron wolf. It has a pulse."),
  wearable("ferrymans_penny", "The Ferryman's Penny", "epic", 220, "religion", 3, "Your fare, paid in advance. No hurry."),
  wearable("engineers_key", "The Engineer's Key", "epic", 220, "investigation", 3, "Warm, and ticking: nine, nine, nine."),
  wearable("vharkess_scale", "Scale of Vharkess", "epic", 210, "history", 3, "It remembers everyone who was ever kind to it. It's a short list."),
  wearable("kiln_tile", "Cracked Black Tile", "epic", 200, "deception", 3, "There was a name on it. You can't make it out any more."),
  wearable("bottle_of_the_vey", "Bottle of the Vey", "epic", 220, "sleight", 3, "Empty, and blue. If you listen, it's still laughing."),
  wearable("champions_belt", "Belt of the Ninth Ring", "epic", 210, "acrobatics", 3, "Eleven other names are stitched inside."),
  wearable("lantern_coal", "Coal from the Great Lamp", "epic", 220, "performance", 3, "It never goes out. Hum to it, and it brightens."),
  wearable("mesa_heart", "A Pebble from the Mesa", "epic", 220, "animal", 3, "Boom. A long wait. Boom."),
  wearable("second_watch", "Doctor Lumen's Other Watch", "epic", 210, "arcana", 3, "It's always right, though not about now."),
]) itemCatalog[item.id] = item;
