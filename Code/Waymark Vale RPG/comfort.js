"use strict";
// Small comforts: click or tap to walk, number keys for choices, a quick heal, messages
// that stay long enough to read, keys that never stick, and a map that glides.

// ------------------------------------------------------------------ Click to walk

// { steps: [{ tx, ty }], goal, tries } while the hero is walking somewhere by themselves.
let walkPlan = null;
const WALK_LIMIT = 2600;
const WALK_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

function cancelWalk() {
  walkPlan = null;
  journey = null;
}

// The way to a goal, or to the nearest square that can be reached. The squares are walked
// one at a time through startTileMove, so nothing here can pass through a wall.
function findWalk(goal, limit = WALK_LIMIT, from = player) {
  const sx = Math.floor(from.x / TILE);
  const sy = Math.floor(from.y / TILE);
  const away = (tx, ty) => Math.hypot((tx + 0.5) * TILE - goal.x, (ty + 0.5) * TILE - goal.y);
  const options = goal.npc ? { ignore: goal.npc } : {};
  const solid = { ignoreNpcs: true, ignoreAnimals: true, ignoreHostiles: true };
  const memo = new Map();
  const blocked = (tx, ty, how) => {
    const key = `${tx},${ty},${how === solid}`;
    if (!memo.has(key)) memo.set(key, isBlocked((tx + 0.5) * TILE, (ty + 0.5) * TILE, how));
    return memo.get(key);
  };
  const fenced = (ax, ay, bx, by) => gameMode === "world" && fenceBetweenTiles(ax, ay, bx, by);
  const start = { tx: sx, ty: sy, g: 0, from: null, away: away(sx, sy) };
  let best = start;
  const open = [start];
  const cost = new Map([[`${sx},${sy}`, 0]]);
  const score = (node) => node.g + (node.away / TILE) * 1.2;
  for (let spent = 0; open.length && spent < limit; spent += 1) {
    let pick = 0;
    for (let i = 1; i < open.length; i += 1) if (score(open[i]) < score(open[pick])) pick = i;
    const node = open[pick];
    open[pick] = open[open.length - 1];
    open.pop();
    if (node.g > cost.get(`${node.tx},${node.ty}`)) continue;
    if (node.away < best.away) best = node;
    if (node.away <= Math.max(goal.reach || 0, TILE * 0.72)) {
      best = node;
      break;
    }
    for (const [dx, dy] of WALK_DIRS) {
      const tx = node.tx + dx;
      const ty = node.ty + dy;
      const key = `${tx},${ty}`;
      const g = node.g + (dx && dy ? Math.SQRT2 : 1);
      if (g >= (cost.get(key) ?? Infinity) || blocked(tx, ty, options) || goal.avoid?.(tx, ty)) continue;
      if (dx && dy) {
        if (blocked(tx, node.ty, solid) || blocked(node.tx, ty, solid)) continue;
        if (fenced(node.tx, node.ty, tx, node.ty) || fenced(node.tx, node.ty, node.tx, ty) || fenced(tx, node.ty, tx, ty) || fenced(node.tx, ty, tx, ty)) continue;
      } else if (fenced(node.tx, node.ty, tx, ty)) continue;
      cost.set(key, g);
      open.push({ tx, ty, g, from: node, away: away(tx, ty) });
    }
  }
  const steps = [];
  for (let node = best; node.from; node = node.from) steps.unshift({ tx: node.tx, ty: node.ty });
  return steps;
}

// Anything worth walking up to under the pointer, with what to do on arrival.
function walkTargetAt(wx, wy) {
  const near = (thing, reach = 30, lift = 10) => {
    const up = fromView(0, -lift);
    return Math.hypot(thing.x + up.x - wx, thing.y + up.y - wy) < reach;
  };
  const talk = (npc) => ({ x: npc.x, y: npc.y, npc, reach: TILE * 1.1, name: npc.role ? `${npc.name}, ${npc.role}` : npc.name, act: () => openNpc(npc) });
  if (gameMode === "tavern") {
    const actor = roomPeople().find((person) => near(person));
    if (actor) return { ...talk(actor), reach: TILE * 1.3 };
    const exit = roomDoor();
    return near(exit, 26, 0) ? { ...exit, name: "The way out", act: () => isNearTavernExit() && leaveTavern() } : null;
  }
  const site = skillSites.find((entry) => entry.mode === gameMode && !entry.done && !(entry.hiddenDc && !entry.revealed) && near(entry, 34));
  if (site) return { x: site.x, y: site.y, reach: TILE * 1.3, name: site.title, act: () => openSkillSite(site) };
  if (gameMode === "dungeon") {
    const { chest, entrance } = dungeonState;
    if (!chest.opened && near(chest, 28)) return { x: chest.x, y: chest.y, reach: TILE * 1.1, name: "Chest", act: () => nearestDungeonChest() && openDungeonChest() };
    if (near(entrance, 28, 0)) return { x: entrance.x, y: entrance.y, name: "The way out", act: () => isNearDungeonExit() && leaveDungeon() };
    return null;
  }
  const story = [...stories.near, ...stories.nearClues].find((entry) => near(entry, 34));
  if (story) return { x: story.x, y: story.y, reach: TILE * 1.3, name: capitalize(story.title.replace(/^(talk to|read) /, "")), act: () => openSkillSite(story) };
  const wagon = caravanWagonNear(wx, wy + 16, TILE * 1.1);
  if (wagon) return { x: wagon.x, y: wagon.y, reach: CARAVAN_REACH * 0.9, name: "Caravan", act: openCaravans };
  const quest = activeQuests.find((entry) => !entry.completed && near(entry, 34));
  if (quest) return { x: quest.x, y: quest.y, reach: TILE * 0.9, name: quest.template.title, act: () => nearestQuestObjective() === quest && startObjective(quest) };
  if (dungeonSite && near(dungeonSite, 34)) return { x: dungeonSite.x, y: dungeonSite.y, reach: TILE, name: dungeonSite.name, act: () => isNearDungeonEntrance() && enterDungeon() };
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    const npc = chunk?.npcs.find((person) => near(person));
    if (npc) return talk(npc);
    const sign = chunk?.signs?.find((entry) => near(entry));
    if (sign) return { x: sign.x, y: sign.y, reach: TILE * 1.3, name: sign.title || "Signpost", act: () => openSignpost(sign) };
  }
  const inn = (worldModel?.buildings || []).find((b) => b.kind === "Tavern" && wx > b.x && wx < b.x + b.w && wy > b.y - TILE && wy < b.y + b.h);
  if (inn) return { x: inn.entryX, y: inn.entryY, name: inn.label, act: () => isNearTavernDoor() && nearestTavern() === inn && enterTavern() };
  return null;
}

function walkIsBusy() {
  return !!(combatState || inventoryVisible || characterUiOpen || activeNpc || activeSite || lootState || worldMapOpen || minigame || reactionResolve
    || !ui.questPanel.classList.contains("hidden"));
}

function walkToClick(event, wx, wy) {
  if (event.button || walkIsBusy()) return;
  cancelWalk();
  const target = walkTargetAt(wx, wy);
  // Resting a finger on somebody still means "go to them"; dragging it means "follow me".
  steer = { x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, target: !!target, since: performance.now(), at: 0, on: false };
  if (target?.now) {
    steer = null;
    target.act();
    return;
  }
  startWalk(target || { x: snapToTileCenter(wx), y: snapToTileCenter(wy) });
}

function startWalk(goal, tries = 0, limit = WALK_LIMIT) {
  // Plan from the square being stepped onto, not the one being left.
  const here = { x: player.x, y: player.y };
  if (player.moving) Object.assign(player, { x: player.targetX, y: player.targetY });
  const steps = findWalk(goal, limit);
  Object.assign(player, here);
  walkPlan = { steps, goal, tries };
}

function walkArrived() {
  const { goal, tries } = walkPlan;
  walkPlan = null;
  if (!goal.act) return;
  const x = goal.npc?.x ?? goal.x;
  const y = goal.npc?.y ?? goal.y;
  if (Math.hypot(x - player.x, y - player.y) <= Math.max(TILE * 1.65, goal.reach || 0)) {
    keys.clear();
    goal.act();
  } else if (goal.npc && tries < 6) {
    // They've moved on: go after them.
    startWalk({ ...goal, x, y }, tries + 1);
  } else showPrompt("You can't get there from here.");
}

// Called when the hero is ready for another square and no key is held.
function takeWalkStep() {
  if (!walkPlan) return false;
  if (walkIsBusy()) {
    walkPlan = null;
    return false;
  }
  const next = walkPlan.steps.shift();
  if (!next) {
    walkArrived();
    return false;
  }
  const dx = next.tx - Math.floor(player.x / TILE);
  const dy = next.ty - Math.floor(player.y / TILE);
  if (Math.max(Math.abs(dx), Math.abs(dy)) === 1 && beginStep(dx, dy)) return true;
  // Somebody stepped into the way, or the hero was moved: find another way round.
  const { goal, tries } = walkPlan;
  walkPlan = null;
  if (tries < 6) startWalk(goal, tries + 1);
  return false;
}

{
  const baseDraw = drawPlayer;
  drawPlayer = function drawPlayerAndGoal(cam) {
    if (walkPlan && !combatState) {
      const last = walkPlan.steps[walkPlan.steps.length - 1];
      const spot = walkPlan.goal.act ? walkPlan.goal.npc || walkPlan.goal : last && { x: (last.tx + 0.5) * TILE, y: (last.ty + 0.5) * TILE };
      if (spot) {
        const pulse = prefersReducedMotion ? 0 : Math.sin(performance.now() / 160) * 1.5;
        ctx.save();
        ctx.strokeStyle = "rgba(244,215,138,0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(atX(spot, cam), atY(spot, cam) + 13, 13 + pulse, 6 + pulse * 0.5, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    }
    baseDraw(cam);
  };
}

// ------------------------------------------------------------------ Messages you can read

// The world's own prompts ("E: talk to ...") are redrawn every frame. A message about
// something you just did holds its place until it's been read, or you reach something new.
{
  const touch = window.matchMedia?.("(pointer: coarse)").matches;
  const held = { until: 0, soonest: 0, world: "", shown: "" };
  let fromWorld = false;
  const baseShow = showPrompt;
  const baseHide = hidePrompt;
  const setTap = (on) => ui.prompt.classList.toggle("can-tap", on);

  showPrompt = function showPromptHeld(text) {
    const now = performance.now();
    if (!fromWorld) {
      held.until = now + clamp(text.length * 55, 1500, 5000);
      held.soonest = now + 1100;
      held.world = held.shown;
      setTap(false);
      baseShow(text);
      return;
    }
    held.shown = text;
    if (now < held.until && (text === held.world || now < held.soonest)) return;
    held.until = 0;
    setTap(true);
    baseShow(text.replace(/^Space: /, touch ? "Tap: " : "E: ").replace(/^Attack: engage /, touch ? "Tap: fight " : "3: fight "));
  };
  hidePrompt = function hidePromptHeld() {
    if (fromWorld && !combatState) {
      held.shown = "";
      if (performance.now() < held.until) return;
    }
    held.until = 0;
    baseHide();
  };
  const baseNearest = updateNearestNpc;
  updateNearestNpc = function updateNearestWithPrompts() {
    fromWorld = true;
    try {
      baseNearest();
    } finally {
      fromWorld = false;
    }
  };

  ui.prompt.addEventListener("click", () => {
    if (!ui.prompt.classList.contains("can-tap") || walkIsBusy()) return;
    cancelWalk();
    if (/fight /.test(ui.prompt.textContent) && nearbyThreat) startWorldAttack();
    else interactWithNearestOrActive();
  });
}

// ------------------------------------------------------------------ A quick heal

// Drinks the smallest thing that would put you right, or the strongest if nothing would.
function quickHeal() {
  if (combatState || minigame || activeNpc || activeSite) return;
  const missing = player.maxHp - player.hp;
  if (missing <= 0) {
    showPrompt("You're already at full health.");
    return;
  }
  const power = ({ heal: [count, sides, flat] }) => (count * (sides + 1)) / 2 + (flat || 0);
  const cures = player.inventory.filter((item) => item.type === "consumable" && item.heal).sort((a, b) => power(a) - power(b));
  const item = cures.find((entry) => power(entry) >= missing) || cures[cures.length - 1];
  if (!item) {
    showPrompt("You have nothing to heal with. Press 4 to rest.");
    return;
  }
  const before = player.hp;
  useInventoryItem(item.uid);
  const left = countInventoryItems(item.id);
  showPrompt(`${item.name}: +${player.hp - before} HP. ${left ? `${left} left.` : "That was your last one."}`);
}

// ------------------------------------------------------------------ Number keys for choices

const choiceHolders = {
  reaction: () => [...document.querySelectorAll("#reactionPrompt button")],
  quest: () => [...document.querySelectorAll("#questList button:not(.page-bar button)")],
  site: () => [...document.querySelectorAll("#encounterOptions button:not(.page-bar button)")],
  // What you'd ask most often comes first, then the ways of approaching them.
  npc: () => [...document.querySelectorAll("#npcAsks button:not(.page-bar button)"), ...document.querySelectorAll("#npcTones button")],
};

function openChoices() {
  if (reactionResolve) return choiceHolders.reaction();
  if (combatState) return null;
  if (!ui.questPanel.classList.contains("hidden")) return choiceHolders.quest();
  if (activeSite) return choiceHolders.site();
  if (activeNpc) return choiceHolders.npc();
  return minigame ? [] : null;
}

function labelChoices() {
  for (const list of Object.values(choiceHolders)) {
    list().forEach((button, index) => {
      const label = index < 9 ? String(index + 1) : index === 9 ? "0" : null;
      if (label && button.dataset.hotkey !== label) button.dataset.hotkey = label;
      else if (!label) delete button.dataset.hotkey;
    });
  }
}

{
  const watcher = new MutationObserver(labelChoices);
  for (const id of ["questList", "encounterOptions", "npcAsks", "npcTones"]) watcher.observe(document.getElementById(id), { childList: true });
  const baseAsk = askReaction;
  askReaction = function askReactionNumbered(question) {
    const answer = baseAsk(question);
    labelChoices();
    return answer;
  };
}

window.addEventListener("keydown", (event) => {
  if (!/^[0-9]$/.test(event.key) || event.ctrlKey || event.metaKey || event.altKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "") || worldMapOpen || lootState || characterUiOpen || inventoryVisible || stories.open) return;
  const choices = openChoices();
  if (!choices) return;
  // With a choice open, a number never sets off a world action behind it.
  event.preventDefault();
  event.stopImmediatePropagation();
  if (event.repeat) return;
  const button = choices[event.key === "0" ? 9 : Number(event.key) - 1];
  if (button && !button.disabled) button.click();
}, true);

// ------------------------------------------------------------------ Keys that never stick

const mapPan = { held: new Set(), vx: 0, vy: 0, at: 0, running: false };

function releaseAllKeys() {
  tappedDirections.clear();
  steer = null;
  keys.clear();
  queuedDirection = null;
  mapPan.held.clear();
}

window.addEventListener("blur", releaseAllKeys);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) releaseAllKeys();
});

// ------------------------------------------------------------------ A map that glides

const mapPanKeys = { arrowleft: "left", a: "left", arrowright: "right", d: "right", arrowup: "up", w: "up", arrowdown: "down", s: "down" };

function stepMapPan(now) {
  const delta = Math.min(0.05, Math.max(0, (now - mapPan.at) / 1000));
  mapPan.at = now;
  let x = 0;
  let y = 0;
  for (const key of mapPan.held) {
    x += directionVectors[mapPanKeys[key]].x;
    y += directionVectors[mapPanKeys[key]].y;
  }
  const length = Math.hypot(x, y) || 1;
  const ease = 1 - Math.exp(-delta * 12);
  mapPan.vx += ((x / length) * 760 - mapPan.vx) * ease;
  mapPan.vy += ((y / length) * 760 - mapPan.vy) * ease;
  if (!worldMapOpen || (!mapPan.held.size && Math.hypot(mapPan.vx, mapPan.vy) < 8)) {
    Object.assign(mapPan, { running: false, vx: 0, vy: 0 });
    mapPan.held.clear();
    return;
  }
  worldMap.centerX += ((mapPan.vx * delta) / worldMap.scale) * CHUNK_SIZE;
  worldMap.centerY += ((mapPan.vy * delta) / worldMap.scale) * CHUNK_SIZE;
  worldMap.dirty = true;
  requestAnimationFrame(stepMapPan);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (!worldMapOpen || caravans.ride || !(key in mapPanKeys) || event.ctrlKey || event.metaKey || event.altKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "")) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  worldMap.glide = null;
  mapPan.held.add(key);
  if (mapPan.running) return;
  Object.assign(mapPan, { running: true, at: performance.now(), vx: 0, vy: 0 });
  requestAnimationFrame(stepMapPan);
}, true);
window.addEventListener("keyup", (event) => mapPan.held.delete(event.key.toLowerCase()));

// ------------------------------------------------------------------ Hold to steer

// Keep the button (or a finger) down and the hero follows it; let go and they stop.
let steer = null;

function stepSteering() {
  if (!steer || walkIsBusy()) return;
  const now = performance.now();
  if (now - steer.since < 280 || now - steer.at < 140) return;
  if (steer.target && !steer.on && Math.hypot(steer.x - steer.startX, steer.y - steer.startY) < 14) return;
  steer.on = true;
  steer.at = now;
  const cam = camera();
  const { x, y } = pointerSpot({ clientX: steer.x, clientY: steer.y }, cam);
  if (Math.hypot(x - player.x, y - player.y) < TILE * 0.8) walkPlan = null;
  else startWalk({ x: snapToTileCenter(x), y: snapToTileCenter(y) }, 0, 500);
}

canvas.addEventListener("pointermove", (event) => {
  if (steer) Object.assign(steer, { x: event.clientX, y: event.clientY });
});
for (const type of ["pointerup", "pointercancel"]) {
  window.addEventListener(type, () => {
    if (steer?.on) cancelWalk();
    steer = null;
  });
}

// ------------------------------------------------------------------ Running to the waypoint

// The whole way is worked out over the lie of the land, a little each frame, then walked a
// stretch at a time round whatever is really there.
let journey = null;
const JOURNEY_LIMIT = 160000;
const journeyKey = (tx, ty) => (tx + 50000) * 100000 + ty + 50000;

function* searchJourney(goal) {
  const gx = goal.x / TILE - 0.5;
  const gy = goal.y / TILE - 0.5;
  const close = Math.max(1.5, (goal.radius / TILE) * 0.6);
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
  const ground = new Map();
  const walkable = (tx, ty) => {
    const key = journeyKey(tx, ty);
    if (!ground.has(key)) ground.set(key, terrainIsWalkable(baseTerrain((tx + 0.5) * TILE, (ty + 0.5) * TILE, 0.5)));
    return ground.get(key);
  };
  const seen = new Set();
  push({ tx: Math.floor(player.x / TILE), ty: Math.floor(player.y / TILE), g: 0, f: 0, from: null });
  for (let spent = 0; heap.length && spent < JOURNEY_LIMIT; spent += 1) {
    if (spent % 24 === 0) yield null;
    const node = pop();
    const key = journeyKey(node.tx, node.ty);
    if (seen.has(key)) continue;
    seen.add(key);
    if (Math.hypot(node.tx - gx, node.ty - gy) <= close) {
      const path = [];
      for (let at = node; at; at = at.from) path.unshift({ tx: at.tx, ty: at.ty });
      return path;
    }
    for (const [dx, dy] of WALK_DIRS) {
      const tx = node.tx + dx;
      const ty = node.ty + dy;
      if (seen.has(journeyKey(tx, ty)) || !walkable(tx, ty)) continue;
      if (dx && dy && (!walkable(tx, node.ty) || !walkable(node.tx, ty))) continue;
      const g = node.g + (dx && dy ? Math.SQRT2 : 1);
      push({ tx, ty, g, f: g + Math.hypot(tx - gx, ty - gy) * 1.3, from: node });
    }
  }
  return [];
}

function toggleJourney() {
  if (journey) {
    cancelWalk();
    showPrompt("You stop to look around.");
  } else startJourney();
}

function startJourney() {
  const goal = worldMemory.waypoint;
  if (walkIsBusy()) return;
  if (!goal) return showPrompt("Set a waypoint on the map (M) and R will run you there.");
  if (gameMode !== "world") return showPrompt("Step outside first.");
  if (landmassAt(player.x, player.y) !== landmassAt(goal.x, goal.y)) return showPrompt("That's over the water. You can book a ship from the map.");
  cancelWalk();
  journey = { goal, search: searchJourney(goal), path: null, at: 0, misses: 0, known: new Set(watchers()) };
  showPrompt(`You set off for ${goal.name}. Press R or any direction to stop.`);
}

function stepJourney() {
  if (!journey) return;
  if (combatState || activeNpc || activeSite || gameMode !== "world" || worldMemory.waypoint !== journey.goal) return cancelWalk();
  if (walkIsBusy()) return;
  if (!journey.path) {
    const stopAt = performance.now() + 6;
    let next;
    do next = journey.search.next(); while (!next.done && performance.now() < stopAt);
    if (!next.done) return;
    journey.path = next.value;
    if (!journey.path.length) {
      cancelWalk();
      showPrompt("There's no way there on foot.");
      return;
    }
  }
  const danger = watchers().find((h) => !journey.known.has(h) && Math.hypot(h.x - player.x, h.y - player.y) < TILE * 9);
  if (danger) {
    cancelWalk();
    showPrompt(`You stop short: ${danger.kind} ahead. Press R to carry on.`);
    return;
  }
  if (walkPlan && walkPlan.steps.length > 4) return;
  // Pick up the path at the nearest point ahead, and aim a stretch further on.
  const { path } = journey;
  const away = (node) => Math.hypot((node.tx + 0.5) * TILE - player.x, (node.ty + 0.5) * TILE - player.y);
  for (let i = journey.at; i < Math.min(path.length, journey.at + 50); i += 1) if (away(path[i]) < away(path[journey.at])) journey.at = i;
  const node = path[Math.min(path.length - 1, journey.at + 16 + journey.misses * 5)];
  const travelling = journey;
  startWalk({ x: (node.tx + 0.5) * TILE, y: (node.ty + 0.5) * TILE, reach: TILE * 1.6 });
  journey = travelling;
  if (walkPlan.steps.length) journey.misses = 0;
  else if ((journey.misses += 1) > 5) {
    cancelWalk();
    showPrompt("Something's in the way. You'll have to find your own way round.");
  }
}

{
  const baseMove = movePlayer;
  movePlayer = function movePlayerItself(delta) {
    stepSteering();
    stepJourney();
    baseMove(delta);
  };
  document.getElementById("waypointRun").addEventListener("click", toggleJourney);
}

// ------------------------------------------------------------------ Choosing how to rest

function openRestMenu(outdoors) {
  const until = (hour) => (hour * 60 - worldClock + 1440) % 1440 || 1440;
  const wait = (hour, text) => () => {
    advanceWorldTime(until(hour));
    updateHud();
    closeSkillSite();
    showPrompt(text);
  };
  const hurt = player.maxHp - player.hp;
  const dice = `${player.hitDiceLeft} hit ${player.hitDiceLeft === 1 ? "die" : "dice"} left`;
  const options = [{
    label: "Short rest", detail: `One hour. ${hurt && player.hitDiceLeft ? `Heals 1d${classOf().hitDie}, ${dice}` : hurt ? "No hit dice left to heal with" : "Some abilities come back"}`,
    run: () => {
      closeSkillSite();
      shortRest();
      showPrompt("You rest for an hour.");
    },
  }];
  if (outdoors) {
    options.push({
      label: "Make camp and sleep", detail: "Eight hours. Everything comes back",
      run: () => {
        closeSkillSite();
        longRest();
        showPrompt("You make camp and sleep for eight hours.");
      },
    });
  }
  options.push(storyIsDark()
    ? { label: "Wait for morning", detail: "Until six o'clock. No rest", run: wait(6, "The sky pales. It's morning.") }
    : { label: "Wait for nightfall", detail: "Until nine o'clock. No rest", run: wait(21, "The last of the light goes. It's night.") });
  options.push({ label: "Not now", leave: true, run: closeSkillSite });
  showStoryPanel({ eyebrow: worldTimeLabel(), title: "Rest", text: `You have ${player.hp} of ${player.maxHp} HP.`, options });
}

// ------------------------------------------------------------------ Better or worse than what you have

function compareWithEquipped(item) {
  const worn = getEquippedItem(item.slot);
  const signed = (n) => (n > 0 ? `+${n}` : `\u2212${Math.abs(n)}`);
  const average = (weapon) => {
    const [count, sides, flat = 0] = weapon.damage;
    return (count * (sides + 1)) / 2 + flat;
  };
  let gain = null;
  let unit = "";
  if (item.damage && (!worn || worn.damage)) {
    gain = average(item) - (worn ? average(worn) : 0);
    unit = "average damage";
  } else if (item.armorBase) {
    const dex = abilityMod("dex");
    const total = (armor) => (armor ? armor.armorBase + Math.min(dex, armor.dexCap ?? dex) : 10 + dex);
    gain = total(item) - total(worn);
    unit = "AC";
  } else if (item.acBonus) {
    gain = item.acBonus - (worn?.acBonus || 0);
    unit = "AC";
  }
  if (gain === null) return null;
  gain = Math.round(gain * 10) / 10;
  return { gain, text: gain ? `${signed(gain)} ${unit}` : `Same ${unit}` };
}

// ------------------------------------------------------------------ What's under the pointer

{
  const tip = document.getElementById("hoverTip");
  let at = 0;
  const hide = () => {
    tip.classList.add("hidden");
    if (!combatState) canvas.style.cursor = "";
  };
  const thingAt = (wx, wy) => {
    const list = gameMode === "dungeon" ? dungeonState?.hostiles || [] : gameMode === "world" ? [...visibleChunkKeys].flatMap((key) => chunks.get(key)?.hostiles || []) : [];
    const foe = list.find((h) => !h.defeated && Math.hypot(h.x - wx, h.y - 10 - wy) < 28);
    if (foe) return foe.kind;
    const target = walkTargetAt(wx, wy);
    if (target) return target.name || "";
    if (gameMode !== "world") return "";
    for (const key of visibleChunkKeys) {
      const animal = chunks.get(key)?.animals?.find((a) => Math.hypot(a.x - wx, a.y - (wy + 4)) < 24);
      if (animal) return capitalize(animal.type);
    }
    return "";
  };
  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    if (steer?.on || walkIsBusy()) return hide();
    const now = performance.now();
    if (now - at < 50) return;
    at = now;
    const cam = camera();
    const spot = pointerSpot(event, cam);
    const name = thingAt(spot.x, spot.y);
    if (!name) return hide();
    canvas.style.cursor = "pointer";
    tip.textContent = name;
    tip.style.left = `${Math.min(event.clientX + 14, window.innerWidth - 190)}px`;
    tip.style.top = `${event.clientY + 18}px`;
    tip.classList.remove("hidden");
  });
  canvas.addEventListener("pointerleave", hide);
  canvas.addEventListener("pointerdown", hide);
}

// ------------------------------------------------------------------ All the controls

{
  const panel = document.getElementById("helpPanel");
  const rows = [
    ["W A S D", "Move. Hold two for a diagonal, hold on to run"],
    ["Click or tap", "Walk there, or walk up and use it. Keep holding to steer"],
    ["R", "Run to your waypoint, or stop"],
    ["Shift", "Sneak"],
    ["T", "Talk to your companions and give them orders"],
    ["E, Space, Enter", "Talk, open, read, enter"],
    ["1 to 9, 0", "Pick a choice when one is open"],
    ["Reply colors", "Green friendly, red hostile, purple sly, blue curious, gold about money"],
    ["1, 2, 3, 4", "Perceive, Investigate, Attack, Rest"],
    ["H", "Heal with what you're carrying"],
    ["P", "Potions: click one to drink it"],
    ["Wheel, Page Up, Page Down", "Turn the page in a long menu"],
    ["I, C, B, J, M", "Kit, sheet, spells, journal, map"],
    ["6, 7, 8, 9", "Use what's on your belt"],
    ["G, + and \u2212", "Tile grid, zoom"],
    ["Esc", "Close what's open"],
    ["In a fight", "Move with W A S D, Space to attack, Tab for the next target, E to end your turn"],
    ["Looking around a fight", "Drag the ground to look about, scroll to zoom, F to come back to yourself"],
  ];
  const list = document.getElementById("helpList");
  for (const [key, text] of rows) {
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = key;
    detail.textContent = text;
    list.append(term, detail);
  }
  const toggle = (force) => panel.classList.toggle("hidden", force === undefined ? undefined : !force);
  document.getElementById("helpButton").addEventListener("click", () => toggle());
  document.getElementById("helpClose").addEventListener("click", () => toggle(false));
  window.addEventListener("keydown", (event) => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "")) return;
    if (event.key === "?" || event.key === "F1") {
      toggle();
    } else if (event.key === "Escape" && !panel.classList.contains("hidden")) toggle(false);
    else return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
}
