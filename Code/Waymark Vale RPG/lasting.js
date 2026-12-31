"use strict";
// Things stay where they are. The dead lie where they fell and can be searched or skinned,
// people from the stories keep standing about after you've dealt with them, and everyone in
// your party gets down low when you do.

// ------------------------------------------------------------------ Crouching

// 0 standing, 1 right down. Eases between the two.
function crouchOf(ent, wanted) {
  const now = performance.now();
  const c = ent.crouchFx ||= { k: wanted ? 1 : 0, at: now };
  const dt = Math.min(0.1, (now - c.at) / 1000);
  c.at = now;
  c.k = wanted ? Math.min(1, c.k + dt * 7) : Math.max(0, c.k - dt * 7);
  if (prefersReducedMotion) c.k = wanted ? 1 : 0;
  return c.k * c.k * (3 - 2 * c.k);
}

function partyIsSneaking(comp) {
  return !!player.sneaking && !combatState && (gameMode !== "tavern" || !!room) && !comp.waitAt;
}

// Animals and stranger company: belly to the ground.
function slinkLow(x, footY, k, draw) {
  if (!k) return draw();
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(1 + 0.05 * k, 1 - 0.24 * k);
  ctx.translate(-x, -footY);
  draw();
  ctx.restore();
  return undefined;
}

// A group moves as quietly as at least half of it manages. Returns the total that counts.
function partyStealth(total, dc) {
  const along = party().filter((comp) => companionNear(comp) && comp.hp > 0 && !comp.waitAt);
  if (!along.length) return total;
  const loud = [];
  let quiet = total >= dc ? 1 : 0;
  for (const comp of along) {
    const bonus = (comp.initBonus || 0) + (companionSkills(comp).includes("stealth") ? player.proficiencyBonus : 0);
    if (1 + Math.floor(Math.random() * 20) + bonus >= dc) quiet += 1;
    else loud.push(comp.name);
  }
  const passed = quiet * 2 >= along.length + 1;
  if (passed && total < dc) logEvent("Stealth", "Your companions cover for your noise.");
  if (!passed && total >= dc) logEvent("Stealth", `${loud.slice(0, 2).join(" and ")} ${loud.length > 1 ? "make" : "makes"} too much noise.`);
  return passed ? Math.max(total, dc) : Math.min(total, dc - 1);
}

// ------------------------------------------------------------------ The dead

const BODY_LIMIT = 140;
const BODY_DAYS = 6;

function bodyList() {
  return worldMemory.bodies ||= [];
}

function bodyPlace() {
  return gameMode === "dungeon" ? `d:${dungeonState?.id || dungeonState?.name || "deep"}` : gameMode === "world" ? "w" : room ? `r:${room.id}` : gameMode === "tavern" ? `t:${typeof currentBoardKey === "string" ? currentBoardKey : ""}` : gameMode;
}

function layBody(foe, side) {
  // Someone from town who's only been knocked out is still themselves, lying there.
  if (foe.npcRef || foe.dummy || foe.summon) return;
  const bodies = bodyList();
  bodies.push({
    id: `body:${worldMinutes().toFixed(1)}:${Math.random().toString(36).slice(2, 7)}`, k: foe.kind, n: foe.name && foe.name !== foe.kind ? foe.name : undefined,
    x: Math.round(foe.x), y: Math.round(foe.y), s: side < 0 ? -1 : 1, p: bodyPlace(), t: Math.round(worldMinutes()), beast: foeIsBeastly(foe) ? 1 : 0,
  });
  // Old ones go first, and never while you could see them go.
  const from = storyPlayerSpot();
  while (bodies.length > BODY_LIMIT) {
    const at = bodies.findIndex((body) => body.p !== bodyPlace() || Math.hypot(body.x - from.x, body.y - from.y) > TILE * 110);
    if (at < 0) break;
    bodies.splice(at, 1);
  }
}

function foeIsBeastly(foe) {
  const base = baseFoeKind(foe.kind);
  return !!foe.animalRef || foeStats(foe).type === "beast" || FOE_LOOKS[base]?.kind === "beast";
}

function bodiesHere() {
  const place = bodyPlace();
  return bodyList().filter((body) => body.p === place);
}

// The earth takes them back in time, once you're well away.
let bodyClock = 0;
function tickBodies(delta) {
  bodyClock -= delta;
  if (bodyClock > 0) return;
  bodyClock = 20;
  // Six hours on the ground is enough for anybody.
  for (const { npc } of townLive.values()) {
    if (!npc.knockedOut) continue;
    npc.knockedAt ??= worldMinutes();
    if (worldMinutes() - npc.knockedAt < 360) continue;
    npc.knockedOut = false;
    npc.knockedAt = undefined;
    if (storyInView(npc)) Object.assign(npc, { speech: "Ohh, my head…", speechTimer: 3.2 });
  }
  const bodies = bodyList();
  if (!bodies.length) return;
  const now = worldMinutes();
  const from = storyPlayerSpot();
  worldMemory.bodies = bodies.filter((body) => now - body.t < BODY_DAYS * 1440 || (body.p === bodyPlace() && Math.hypot(body.x - from.x, body.y - from.y) < TILE * 110));
}

const BLOODLESS = new Set(["undead", "construct", "elemental", "ooze", "plant"]);

function drawBody(body, cam) {
  const x = atX(body, cam);
  const footY = atY(body, cam) + 14;
  if (x < -90 || footY < -90 || x > visibleWidth() + 90 || footY > visibleHeight() + 90) return;
  const type = foeStats({ kind: body.k }).type;
  if (!BLOODLESS.has(type)) {
    fillEllipse(x + body.s * 14, footY - 1, 17, 6, "rgba(88,20,16,0.42)");
    fillEllipse(x + body.s * 20, footY + 1, 8, 3, "rgba(70,12,10,0.4)");
  } else fillEllipse(x + body.s * 14, footY, 19, 5, "rgba(20,16,12,0.3)");
  ctx.save();
  ctx.translate(x, footY - 3);
  if (body.beast) {
    // Over on its side, legs out.
    ctx.scale(1, 0.62);
    ctx.rotate(body.s * 0.2);
  } else ctx.rotate(body.s * Math.PI / 2.1);
  ctx.filter = "saturate(0.62) brightness(0.82)";
  // A body doesn't breathe.
  drawFoe(body.k, 0, 0, body.s, 0, 1, 0);
  ctx.restore();
}

function drawBodies(cam) {
  for (const body of bodiesHere()) guardDraw({ kind: "body", item: body }, () => drawBody(body, cam));
}

// A search turns up whatever you left behind; a carcass can be skinned.
function skinnable(body) {
  if (!body.beast || body.skinned) return null;
  const family = FOE_FAMILIES[baseFoeKind(body.k)];
  return FOE_LOOT[family]?.drops?.find(([id]) => itemCatalog[id]?.cat === "hide")?.[0] || "plain_hide";
}

function openBody(site) {
  const { body } = site;
  const name = body.n || body.k;
  const left = body.loot?.length || 0;
  const hide = skinnable(body);
  const options = [];
  if (left) options.push({ label: "Take what's left", detail: `${left} thing${left > 1 ? "s" : ""} you left behind`, run: () => {
    closeSkillSite();
    const items = body.loot;
    body.loot = [];
    openLootWindow({ items, gold: 0 }, { title: name, subtitle: "Still here from before." });
    lootState && (lootState.bodies = [body]);
  } });
  if (hide) options.push({ label: "Skin the carcass", detail: `Survival ${modSign(skillModifier("survival"))}`, run: () => {
    body.skinned = 1;
    const result = rollD20("wis", 10, "Skinning", { skill: "survival" });
    // A good hand gets a clean hide; a poor one still gets something.
    const item = result.success ? (result.total >= 17 ? createItem(hide, { name: `Prime ${itemCatalog[hide].name}`, value: Math.round(itemCatalog[hide].value * 1.7), rarity: "uncommon" }) : createItem(hide)) : createItem(hide, { name: `Torn ${itemCatalog[hide].name}`, value: Math.max(1, Math.round(itemCatalog[hide].value * 0.5)) });
    advanceWorldTime(10);
    showStoryPanel({ eyebrow: "Skinning", title: name, text: result.success ? "The hide comes away in one piece." : "The knife slips more than once, and the hide shows it.", notes: [item.name], options: [{ label: "Done", leave: true, run: () => {
      closeSkillSite();
      openLootWindow({ items: [item], gold: 0 }, { title: "Hide", subtitle: "Rolled and tied." });
    } }] });
  } });
  options.push({ label: "Leave it be", leave: true, run: closeSkillSite });
  const days = Math.floor((worldMinutes() - body.t) / 1440);
  showStoryPanel({
    eyebrow: days > 0 ? `Dead ${days} day${days > 1 ? "s" : ""}` : "Not long dead", title: name,
    text: left || hide ? (body.beast ? "It lies where it dropped." : "They lie where they fell.") : body.beast ? "Nothing here but the crows' share." : "Nothing left on them worth having.", options,
  });
}

{
  // What you don't take stays on the body.
  const baseWin = resolveCombatWin;
  resolveCombatWin = async function resolveCombatWinLeavingBodies(...args) {
    const before = new Set(bodyList().map((body) => body.id));
    const fight = combatState;
    const fresh = () => bodyList().filter((body) => body.p === bodyPlace() && (!before.has(body.id) || fight?.foes.some((foe) => Math.hypot(foe.x - body.x, foe.y - body.y) < 4)));
    await baseWin(...args);
    if (lootState) lootState.bodies = fresh();
  };
  const baseClose = closeLootWindow;
  closeLootWindow = function closeLootWindowOntoBody() {
    const state = lootState;
    const left = state?.entries.filter((entry) => !entry.taken).map((entry) => entry.item) || [];
    const body = state?.bodies?.[0];
    if (body && left.length) body.loot = [...(body.loot || []), ...left];
    baseClose();
  };
  // The buttons were given the plain one.
  for (const id of ["lootLeave", "lootClose"]) {
    const button = document.getElementById(id);
    button?.removeEventListener("click", baseClose);
    button?.addEventListener("click", () => closeLootWindow());
  }

  const baseNearest = nearestSkillSite;
  nearestSkillSite = function nearestSiteOrBody() {
    const site = baseNearest();
    if (site || combatState) return site;
    let best = null;
    let near = TILE * 1.3;
    for (const body of bodiesHere()) {
      if (!body.loot?.length && !skinnable(body)) continue;
      const away = Math.hypot(body.x - player.x, body.y - player.y);
      if (away < near) {
        near = away;
        best = body;
      }
    }
    return best ? { id: best.id, kind: "body", body: best, title: best.loot?.length ? `search the ${best.k.toLowerCase()}` : `skin the ${best.k.toLowerCase()}`, x: best.x, y: best.y, mode: gameMode, done: false } : null;
  };
  const baseOpen = openSkillSite;
  openSkillSite = function openSiteOrBody(site) {
    if (site?.kind === "body") openBody(site);
    else baseOpen(site);
  };
}

// Knocked out, not gone: they lie there until they come round.
{
  const baseNpc = drawNpc;
  drawNpc = function drawNpcLyingDown(npc, cam, now, detail) {
    if (!npc.knockedOut || npc.inCombat) return baseNpc(npc, cam, now, detail);
    const x = atX(npc, cam);
    const footY = atY(npc, cam) + 14;
    ctx.save();
    ctx.translate(x, footY - 3);
    ctx.rotate(((npc.hashCache || 1) % 2 ? 1 : -1) * Math.PI / 2.1);
    ctx.translate(-x, -footY);
    baseNpc(npc, cam, 0, Math.min(1, detail ?? 1));
    ctx.restore();
    return undefined;
  };
}

// ------------------------------------------------------------------ Story people stay put

function storySightRange() {
  return Math.max(TILE * 46, Math.hypot(visibleWidth(), visibleHeight()) / 2 + TILE * 8);
}

function storyInView(spot) {
  return Math.hypot(spot.x - player.x, spot.y - player.y) < storySightRange();
}

const sameStoryFolk = (a, b) => !!a && !!b && String(a).toLowerCase() === String(b).toLowerCase();

const metKey = (site) => `${site.entry.tale.id}|${site.person ? site.person.name : `${site.entry.scene.at}|${site.mark}`}`;

// Everyone and everything you've come across in a story is remembered, and stays there
// when the story has moved past them.
function keepStoryFolk(open) {
  const memory = storyMemory();
  const met = memory.met ||= {};
  const live = new Set();
  for (const site of open) {
    const key = metKey(site);
    live.add(key);
    // Two different things wanting the same patch of ground: the new one stands clear.
    for (const [other, old] of Object.entries(met)) {
      if (other === key || old.gone || Math.hypot(old.x - site.x, old.y - site.y) > TILE) continue;
      const free = [[2, 0], [-2, 0], [0, 2], [0, -2], [3, 1], [-3, 1]].map(([dx, dy]) => ({ x: site.x + dx * TILE, y: site.y + dy * TILE }))
        .find((spot) => !isBlocked(spot.x, spot.y, { ignoreAnimals: true, ignoreHostiles: true }));
      if (free && !met[key]) Object.assign(site, free);
      else if (met[key]) Object.assign(site, { x: met[key].x, y: met[key].y });
      if (site.person) Object.assign(site.person, { goalX: site.x, goalY: site.y });
      break;
    }
    const { tale, step, part } = site.entry;
    met[key] = { t: tale.id, s: step.index, p: part, x: site.x, y: site.y, gone: 0 };
  }
  const sites = [...open];
  for (const [key, old] of Object.entries(met)) {
    if (live.has(key) || old.gone || !storyInView(old)) continue;
    const tale = TALE_BY_ID.get(old.t);
    const step = tale?.steps[old.s];
    const scene = step && (old.p === null || old.p === undefined ? step : step.parts?.[old.p]);
    if (!scene) {
      delete met[key];
      continue;
    }
    // Wanted somewhere else now: they've set off, but not under your nose.
    const elsewhere = scene.who && openScenes(tale).some((entry) => sameStoryFolk(entry.scene.who?.split("|")[0], scene.who.split("|")[0]));
    if (elsewhere && Math.hypot(old.x - player.x, old.y - player.y) > TILE * 40) {
      delete met[key];
      continue;
    }
    const spot = { x: old.x, y: old.y };
    const person = scene.who ? storyPerson(tale, scene, spot) : null;
    sites.push({ id: `idle:${key}`, kind: "story", idle: true, entry: { tale, step, part: old.p, scene }, person, mark: scene.mark, x: spot.x, y: spot.y, mode: "world", done: false, title: person ? `talk to ${person.name}` : `look at ${/^the /i.test(scene.mark || "") ? "it" : "what's left"}` });
  }
  return sites;
}

const PARTING_LINES = [
  "You again. I've nothing new for you, but I'm glad you looked in.",
  "I'm still turning it all over. You go on. I'll be here.",
  "Whatever comes of it, you did what you said you would. That's rarer than you'd think.",
  "Go carefully. People have started saying your name.",
  "I've told you all I know. If more comes to me, you'll hear it first.",
];
const DONE_LINES = [
  "It's over, isn't it? I keep expecting there to be more.",
  "I sleep better now. I thought you ought to know that.",
  "They'll tell it wrong in ten years, but I was here. I'll remember.",
  "If you ever want a meal and a roof, you know where I am.",
];

function openIdleStory(site) {
  const { tale, scene } = site.entry;
  const state = taleState(tale);
  const goal = !state.e && openScenes(tale)[0]?.scene.goal;
  const lines = state.e ? DONE_LINES : PARTING_LINES;
  const pick = lines[hashString(`${site.id}:${Math.floor(worldMinutes() / 720)}`) % lines.length];
  showStoryPanel({
    eyebrow: `${taleKind(tale)} · ${tale.title}`, title: sceneTitle(scene),
    text: site.person ? `"${pick}"` : "It's as you left it. There's nothing more to be done here.",
    notes: goal ? [`Next: ${goal}`] : [],
    options: [{ label: site.person ? "Take care of yourself" : "Move on", leave: true, run: closeSkillSite }],
  });
}

// They walk to where they're needed.
function walkStoryFolk(delta) {
  if (gameMode !== "world" || combatState) return;
  for (const site of stories.near) {
    const { person } = site;
    if (!person || person.goalX === undefined) continue;
    if (person.moving) {
      person.moveProgress = Math.min(1, person.moveProgress + delta / 0.34);
      person.x = person.fromX + (person.targetX - person.fromX) * person.moveProgress;
      person.y = person.fromY + (person.targetY - person.fromY) * person.moveProgress;
      if (person.moveProgress >= 1) person.moving = false;
    } else if (activeSite?.kind !== "storyPanel" && Math.hypot(person.x - person.goalX, person.y - person.goalY) > 4) {
      if (!person.path?.length) {
        if ((person.pathWait = (person.pathWait || 0) - delta) > 0) continue;
        person.pathWait = 1.5;
        person.path = findWalk({ x: person.goalX, y: person.goalY, npc: person }, 700, person);
        if (!person.path.length && Math.hypot(person.x - person.goalX, person.y - person.goalY) < TILE * 1.5) Object.assign(person, { x: person.goalX, y: person.goalY });
      }
      const next = person.path?.shift();
      if (next) {
        const [tx, ty] = [(next.tx + 0.5) * TILE, (next.ty + 0.5) * TILE];
        if (Math.hypot(tx - player.x, ty - player.y) < TILE * 0.7) {
          person.path = null;
          continue;
        }
        faceToward(person, tx, ty);
        Object.assign(person, { fromX: person.x, fromY: person.y, targetX: tx, targetY: ty, moveProgress: 0, moving: true });
      }
    }
    site.x = person.x;
    site.y = person.y;
    if (!person.moving && Math.hypot(player.x - person.x, player.y - person.y) < TILE * 3) faceToward(person, player.x, player.y);
  }
}

{
  const baseTick = tickStories;
  tickStories = function tickStoriesOnFoot(delta) {
    baseTick(delta);
    walkStoryFolk(delta);
    tickBodies(delta);
  };

  // Whoever you beat in a story's fight lies where they fell, not back on their feet.
  const basePoll = pollStoryFight;
  pollStoryFight = function pollStoryFightBodies() {
    const { fight } = stories;
    if (fight && !combatState && !lootState && !characterUiOpen) {
      const who = fight.entry.scene.who?.split("|")[0];
      if (who && fight.foes.some((foe) => foe.defeated && sameStoryFolk(foe.name, who))) {
        const met = storyMemory().met ||= {};
        const key = `${fight.entry.tale.id}|${who}`;
        if (met[key]) met[key].gone = 1;
      }
    }
    basePoll();
  };
}
