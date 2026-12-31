"use strict";
// Fights with no fences round them: the ground goes on as far as you can walk, the camera is
// yours to move, and anyone can run, follow, join in or get away.

const RUNAWAY_SQUARES = 12; // 60 ft: far enough to be gone
const LOOK_SQUARES = 40; // how far from yourself you can look
const JOIN_SQUARES = 10; // 50 ft: close enough to see a fight and come running
const LONG_WALK_FEET = 120; // how much past this turn's movement a route is planned

// ------------------------------------------------------------------ The ground

function roomBounds() {
  if (gameMode === "dungeon" && dungeonState) return { x0: 0, y0: 0, x1: dungeonState.size.w - 1, y1: dungeonState.size.h - 1 };
  if (gameMode === "tavern") return { x0: 0, y0: 0, x1: tavernSize.w - 1, y1: tavernSize.h - 1 };
  return null;
}

function withinRoom(box) {
  const room = roomBounds();
  if (!room) return box;
  return { x0: Math.max(box.x0, room.x0), y0: Math.max(box.y0, room.y0), x1: Math.min(box.x1, room.x1), y1: Math.min(box.y1, room.y1) };
}

// For anything that covers "the whole battlefield": everyone in it, and some way round them.
function fightBounds(fight) {
  const tiles = fight.fighters.filter((f) => f.hero || fighterAlive(f)).map(fighterTile);
  return withinRoom({
    x0: Math.min(...tiles.map((t) => t.tx)) - 12, x1: Math.max(...tiles.map((t) => t.tx)) + 12,
    y0: Math.min(...tiles.map((t) => t.ty)) - 10, y1: Math.max(...tiles.map((t) => t.ty)) + 10,
  });
}

let viewSquares = { x0: 0, y0: 0, x1: 0, y1: 0 };
let gridSpots = [];

function squaresInView(cam) {
  const seen = worldInView(cam);
  viewSquares = withinRoom({
    x0: Math.floor(seen.x0 / TILE), y0: Math.floor(seen.y0 / TILE),
    x1: Math.floor(seen.x1 / TILE), y1: Math.floor(seen.y1 / TILE),
  });
  gridSpots = combatState.fighters.filter(fighterAlive).map((f) => [f.ent.x / TILE - 0.5, f.ent.y / TILE - 0.5]);
  return viewSquares;
}

// The grid glows round each fighter and fades into the open, so it travels with the fight.
function gridGlow(tx, ty, reveal) {
  let near = 99;
  for (const [x, y] of gridSpots) near = Math.min(near, Math.hypot(tx - x, ty - y));
  return clamp((reveal * 11 - near) / 4, 0, 1);
}

// ------------------------------------------------------------------ The camera

// How much of the screen the fight's panels cover, so "centred" means the part you can see.
const fightPanelSize = { panel: 190, card: 0 };
{
  const panel = document.getElementById("combatPanel");
  const card = document.getElementById("combatTarget");
  new ResizeObserver(() => {
    if (panel.offsetHeight) fightPanelSize.panel = panel.offsetHeight;
    fightPanelSize.card = card.offsetHeight;
    document.documentElement.style.setProperty("--fight-panel", `${fightPanelSize.panel}px`);
  }).observe(panel);
  new ResizeObserver(() => {
    fightPanelSize.card = card.offsetHeight;
  }).observe(card);
}

function fightHudSpace() {
  const narrow = window.innerWidth <= 760;
  return { top: 104, bottom: fightPanelSize.panel + 14 + (narrow && fightPanelSize.card ? fightPanelSize.card + 6 : 0) };
}

function shiftFightCamera(fight) {
  const { top, bottom } = fightHudSpace();
  fight.focusShift = (bottom - top) / 2 / targetZoom;
}

// Keeps your own zoom, easing out only as far as it takes to see who you're fighting.
function openFightCamera(fight) {
  const { top, bottom } = fightHudSpace();
  const tiles = fight.fighters.map(fighterTile);
  const span = (key) => Math.max(...tiles.map((t) => t[key])) - Math.min(...tiles.map((t) => t[key]));
  const fits = Math.min(window.innerWidth / ((span(turnNow() % 2 ? "ty" : "tx") + 6) * TILE), (window.innerHeight - top - bottom) / ((span(turnNow() % 2 ? "tx" : "ty") + 5) * TILE));
  const legible = 26 / TILE;
  targetZoom = clamp(Math.min(targetZoom, Math.max(fits, legible)), minZoom(), maxZoom());
  fight.focus = null;
  fight.look = null;
  shiftFightCamera(fight);
}

// Between you and whoever you're facing, but never so far over that you leave the middle of the screen.
function leanToward(ent, other) {
  const shift = fromView(0, combatState.focusShift || 0);
  if (!other || !(other.hp > 0) || other.fled) return { x: ent.x + shift.x, y: ent.y + shift.y };
  const roomX = (window.innerWidth * 0.2) / targetZoom;
  const { top, bottom } = fightHudSpace();
  const roomY = Math.max(0, (window.innerHeight - top - bottom) / 2 - 90) / targetZoom;
  const gap = toView((other.x - ent.x) / 2, (other.y - ent.y) / 2);
  const lean = fromView(clamp(gap.x, -roomX, roomX), clamp(gap.y, -roomY, roomY));
  return { x: ent.x + shift.x + lean.x, y: ent.y + shift.y + lean.y };
}

function screenSpot(ent) {
  const cam = camera();
  return { x: (atX(ent, cam)) * cameraZoom, y: (atY(ent, cam) - 16) * cameraZoom };
}

function comfortablyInView(ent) {
  const at = screenSpot(ent);
  const { top, bottom } = fightHudSpace();
  const side = Math.min(110, window.innerWidth * 0.12);
  return at.x > side && at.x < window.innerWidth - side && at.y > top + 26 && at.y < window.innerHeight - bottom - 16;
}

// Where the camera should be this frame. It follows you on your turn. On anyone else's it stays
// put unless they're out of view, and if you've moved it yourself, it stays where you put it.
function combatCameraTarget() {
  const c = combatState;
  if (!c) return null;
  shiftFightCamera(c);
  if (c.look) return c.look;
  if (!c.active || c.active.hero || c.turn === "intro") {
    c.focus = leanToward(player, c.enemy);
    return c.focus;
  }
  const { ent } = c.active;
  if (!c.focus || !comfortablyInView(ent)) c.focus = leanToward(ent, player);
  return c.focus;
}

function focusOn(fighter) {
  const c = combatState;
  if (!c || !fighter) return;
  if (fighter.hero) setLook(null);
}

function setLook(point) {
  const c = combatState;
  if (!c) return;
  if (point) {
    const reach = LOOK_SQUARES * TILE;
    point.x = clamp(point.x, player.x - reach, player.x + reach);
    point.y = clamp(point.y, player.y - reach, player.y + reach);
  }
  c.look = point;
  lookBackButton.classList.toggle("hidden", !point);
}

function lookAtFighter(fighter) {
  const c = combatState;
  if (!c || !fighterAlive(fighter)) return;
  if (fighter.hero) lookBack();
  else {
    const shift = fromView(0, c.focusShift || 0);
    setLook({ x: fighter.ent.x + shift.x, y: fighter.ent.y + shift.y });
  }
}

function lookBack() {
  setLook(null);
}

const lookBackButton = document.createElement("button");
lookBackButton.type = "button";
lookBackButton.className = "look-back hidden";
lookBackButton.innerHTML = "Back to you <kbd>F</kbd>";
lookBackButton.addEventListener("click", lookBack);
document.body.append(lookBackButton);

// Drag to look about, two fingers to zoom. A press that never moves is a click.
const fightHands = { down: new Map(), press: null, dragging: false, pinch: 0 };

function fightPress(event) {
  const c = combatState;
  const edge = (c.edgeMarks || []).find((mark) => Math.hypot(mark.x - event.clientX, mark.y - event.clientY) < 26);
  if (edge) {
    lookAtFighter(edge.fighter);
    return;
  }
  if (c.turn === "intro") c.fast = true;
  fightHands.down.set(event.pointerId, { x: event.clientX, y: event.clientY });
  fightHands.press = fightHands.down.size === 1 ? { x: event.clientX, y: event.clientY, id: event.pointerId, button: event.button } : null;
  fightHands.dragging = false;
  fightHands.pinch = 0;
  try {
    canvas.setPointerCapture(event.pointerId);
  } catch {
    // Only a nicety: dragging still works inside the canvas.
  }
}

function fightDrag(event) {
  const held = fightHands.down.get(event.pointerId);
  if (!held) return false;
  const dx = event.clientX - held.x;
  const dy = event.clientY - held.y;
  const { press } = fightHands;
  if (fightHands.down.size === 1 && !fightHands.dragging) {
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) < 8) return true;
    fightHands.dragging = true;
    hideCombatTip();
  }
  held.x = event.clientX;
  held.y = event.clientY;
  if (fightHands.down.size === 2) {
    const [a, b] = [...fightHands.down.values()];
    const gap = Math.hypot(a.x - b.x, a.y - b.y);
    if (fightHands.pinch > 10) {
      targetZoom = clamp((targetZoom * gap) / fightHands.pinch, minZoom(), maxZoom());
      cameraZoom = targetZoom;
      combatState.userZoom = true;
    }
    fightHands.pinch = gap;
  }
  const share = fightHands.down.size;
  const drag = fromView(dx / cameraZoom / share, dy / cameraZoom / share);
  setLook({ x: cameraFollow.x - drag.x, y: cameraFollow.y - drag.y });
  cameraFollow.x = combatState.look.x;
  cameraFollow.y = combatState.look.y;
  combatState.hover = null;
  return true;
}

function fightRelease(event) {
  if (!fightHands.down.delete(event.pointerId)) return;
  const { press, dragging } = fightHands;
  fightHands.pinch = 0;
  if (fightHands.down.size) return;
  fightHands.press = null;
  fightHands.dragging = false;
  if (!combatState || event.type === "pointercancel" || dragging || press?.id !== event.pointerId) return;
  combatPointerDown({ clientX: event.clientX, clientY: event.clientY, button: press.button });
}

canvas.addEventListener("pointerup", fightRelease);
canvas.addEventListener("pointercancel", fightRelease);

// ------------------------------------------------------------------ Arrows to whoever's out of view

function drawEdgeMarks(cam) {
  const c = combatState;
  c.edgeMarks = [];
  if (c.resolved || c.turn === "intro") return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const { top, bottom } = fightHudSpace();
  const box = { x0: 30, x1: w - 30, y0: top + 14, y1: h - bottom - 14 };
  const cx = (box.x0 + box.x1) / 2;
  const cy = (box.y0 + box.y1) / 2;
  ctx.save();
  ctx.scale(1 / cameraZoom, 1 / cameraZoom);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const fighter of c.fighters) {
    if (!fighterAlive(fighter)) continue;
    const x = (atX(fighter.ent, cam)) * cameraZoom;
    const y = (atY(fighter.ent, cam) - 16) * cameraZoom;
    if (x > -8 && x < w + 8 && y > -8 && y < h + 8) continue;
    const dx = x - cx;
    const dy = y - cy;
    const t = Math.min(Math.abs(dx) > 1 ? (box.x1 - cx) / Math.abs(dx) : 9, Math.abs(dy) > 1 ? (box.y1 - cy) / Math.abs(dy) : 9);
    let ex = cx + dx * t;
    let ey = cy + dy * t;
    // Two at the same spot stand side by side.
    for (const other of c.edgeMarks) if (Math.hypot(other.x - ex, other.y - ey) < 34) {
      if (Math.abs(dx) * (box.y1 - cy) > Math.abs(dy) * (box.x1 - cx)) ey += 36;
      else ex += 36;
    }
    const color = fighter.hero ? "#f4d78a" : fighter.ally ? "#8fd6a0" : "#ff7a62";
    const angle = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(ex, ey);
    fillCircle(0, 0, 16, "rgba(24,14,8,0.88)");
    ctx.strokeStyle = color;
    ctx.lineWidth = c.enemy === fighter.ent || c.active === fighter ? 3 : 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, TAU);
    ctx.stroke();
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(25, 0);
    ctx.lineTo(17, -6);
    ctx.lineTo(17, 6);
    ctx.fill();
    ctx.rotate(-angle);
    ctx.font = `700 11px ${SERIF}`;
    ctx.fillStyle = "#fff0d8";
    ctx.fillText(fighter.hero ? "You" : `${fighterGap(c.heroF, fighter) * GRID_FEET}`, 0, 1);
    ctx.restore();
    c.edgeMarks.push({ x: ex, y: ey, fighter });
  }
  ctx.restore();
}

// ------------------------------------------------------------------ Going further than one turn takes you

// The way to a square or a fighter, however many turns off: where it leads, and how far you get now.
function longWalk(goal) {
  const c = combatState;
  if (!c || !playersTurn()) return null;
  const budget = heroMoveBudget();
  if (budget < GRID_FEET) return null;
  const target = goal.ent ? fighterTile(goal) : { tx: goal.tx, ty: goal.ty };
  const here = fighterTile(c.heroF);
  // One map of the ground serves every square you point at until something moves.
  const ground = [budget, c.round, ...c.fighters.filter(fighterAlive).map((f) => Object.values(fighterTile(f)))].join();
  const key = [target.tx, target.ty, goal.ent ? 1 : 0, c.zones?.length || 0, ground].join();
  if (c.longWalk?.key === key) return c.longWalk.way;
  if (c.longField?.ground !== ground || c.longField.zones !== (c.zones?.length || 0)) {
    c.longField = { ground, zones: c.zones?.length || 0, field: pathField(c.heroF, budget + LONG_WALK_FEET) };
  }
  const { field } = c.longField;
  let end = !goal.ent && canStopAt(field, target.tx, target.ty) ? { ...target, whole: true } : null;
  if (!end) {
    // Nowhere to stand there, or it's beyond the map in your head: the nearest you can get.
    const gapTo = (tx, ty) => Math.hypot(tx - target.tx, ty - target.ty);
    let best = gapTo(here.tx, here.ty) - 0.5;
    for (const [square, cost] of field.dist) {
      const [tx, ty] = square.split(",").map(Number);
      const gap = gapTo(tx, ty) + cost / 1000;
      if (gap < best && canStopAt(field, tx, ty)) {
        best = gap;
        end = { tx, ty, whole: !!goal.ent && tileGap({ tx, ty }, target) <= 1 };
      }
    }
  }
  let way = null;
  if (end) {
    const steps = pathTo(field, end.tx, end.ty);
    const now = steps.filter((step) => step.cost <= budget && canStopAt(field, step.tx, step.ty)).pop() || null;
    const total = steps[steps.length - 1].cost;
    way = { steps, now, total, whole: end.whole, turns: total <= budget ? 1 : 1 + Math.ceil((total - budget) / Math.max(5, player.speed)) };
  }
  c.longWalk = { key, way };
  return way;
}

function longWalkTip(at) {
  const here = fighterTile(combatState.heroF);
  if (at.tx === here.tx && at.ty === here.ty) return "";
  const way = longWalk(at);
  if (!way?.now) return "";
  const threats = new Set();
  let from = here;
  for (const step of way.steps) {
    if (step.cost > way.now.cost) break;
    for (const threat of opportunityThreats(combatState.heroF, from, step)) threats.add(threat.ent.kind);
    from = step;
  }
  return `Head that way: <b>${way.now.cost} ft</b> this turn${way.whole && way.turns > 1 ? `<br><small>${way.total} ft in all · ${way.turns} turns</small>` : ""}${threats.size ? `<br><span class="warn">Provokes: ${[...threats].map(escapeHtml).join(", ")}</span>` : ""}`;
}

function drawLongWalk(cam, now) {
  const c = combatState;
  if (!c.hover || !c.moveField || canStopAt(c.moveField, c.hover.tx, c.hover.ty)) return;
  const here = fighterTile(c.heroF);
  if (c.hover.tx === here.tx && c.hover.ty === here.ty) return;
  const way = longWalk((c.hoverFoe && foeFighter(c.hoverFoe)) || c.hover);
  if (!way?.now || (c.hoverFoe && heroInReach(foeFighter(c.hoverFoe)))) return;
  const line = (steps, start, color) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    tileLine(start, cam);
    for (const step of steps) tileLine(step, cam);
    ctx.stroke();
  };
  ctx.save();
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 6]);
  ctx.lineDashOffset = prefersReducedMotion ? 0 : -now / 40;
  line(way.steps.filter((step) => step.cost >= way.now.cost), way.now, "rgba(200,190,170,0.4)");
  line(way.steps.filter((step) => step.cost <= way.now.cost), here, "rgba(255,240,190,0.85)");
  ctx.setLineDash([]);
  const [x, y] = tileRect(way.now.tx, way.now.ty, cam);
  ctx.strokeStyle = "#fff0c4";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
  ctx.restore();
}

// ------------------------------------------------------------------ Getting away

function heroIsClear() {
  const c = combatState;
  return aliveFoeFighters().every((foe) => {
    const gap = fighterGap(foe, c.heroF);
    return gap > ESCAPE_CLEARANCE || (gap > 2 && !fightersSee(foe, c.heroF));
  });
}

function breakawayDc() {
  const close = aliveFoeFighters().filter((foe) => canAct(foe.ent) && fighterGap(foe, combatState.heroF) <= 1).length;
  return Math.min(18, 10 + close * 2);
}

function escapeAction() {
  if (heroIsClear()) {
    return { id: "escape", icon: "⇥", label: "Slip Away", cost: "free", detail: "No one is within 30 ft of you with eyes on you. Leave the fight.", blocked: "", run: heroEscape };
  }
  const skill = skillModifier("athletics") > skillModifier("acrobatics") ? "athletics" : "acrobatics";
  const held = statusMods(player).speedZero || hasCondition(player, "restrained") || hasCondition(player, "grappled");
  return {
    id: "escape", icon: "⇥", label: "Break Away", cost: "action",
    detail: `Run for it: ${SKILLS[skill].name}, harder for each foe beside you. It's free once you're 30 ft from every foe, or out of their sight.`,
    blocked: held ? "You're held fast." : hasCondition(player, "prone") ? "Not from the ground." : !canPay("action") ? "No action left. Get 30 ft clear or out of sight." : "",
    run: () => heroAct(async (fight) => {
      if (!canPay("action")) return;
      const dc = breakawayDc();
      pay("action");
      const result = rollD20(SKILLS[skill].ability, dc, "Break Away", { skill });
      await combatWait(0.6);
      if (!fightLive(fight)) return;
      if (result.success) heroEscape();
      else {
        appendCombatLog("You look for a way out, and they cut you off.");
        fight.status = "They cut you off. You can still move.";
      }
    }),
  };
}

// ------------------------------------------------------------------ Losing them, and losing heart

function foesLoseTrack(fight) {
  const side = fight.fighters.filter((f) => (f.hero || f.ally) && fighterAlive(f));
  for (const foe of aliveFoeFighters()) {
    if (foe.ent.animalRef || foe.ent.dummy || foe.ent.routed) continue;
    const gap = Math.min(...side.map((other) => fighterGap(foe, other)));
    const seen = side.some((other) => fightersSee(foe, other));
    foe.lostFor = gap >= 24 || (gap >= RUNAWAY_SQUARES && !seen) ? (foe.lostFor || 0) + 1 : 0;
    if (foe.lostFor < 2) continue;
    foe.ent.fled = true;
    foe.ent.lostYou = true;
    foe.ent.inCombat = false;
    appendCombatLog(`${foe.ent.kind} has lost you, and gives up the chase.`);
    if (fight.enemy === foe.ent) fight.enemy = chooseNextTarget() || foe.ent;
  }
}

const FEARLESS = new Set(["undead", "construct", "ooze", "plant", "elemental", "fiend", "celestial"]);

// Badly hurt, or the last one standing: a Wisdom save, once, to keep its nerve.
function losesHeart(foe) {
  if (foe.routed) return true;
  if (foe.nerveTested || foe.animalRef || foe.npcRef || foe.dummy || foe.role === "leader" || FEARLESS.has(creatureType(foe))) return false;
  const alone = combatState.foes.length >= 3 && aliveFoes().length === 1;
  if (foe.hp > foe.maxHp * (alone ? 0.5 : 0.25)) return false;
  foe.nerveTested = true;
  if (1 + Math.floor(Math.random() * 20) + abilityModOf(foe, "wis") >= 10) return false;
  foe.routed = true;
  fxFloat("Flees!", "#f4d78a", foe.x, foe.y - 60, 16);
  appendCombatLog(`${foe.kind} has had enough, and runs for it.`);
  return true;
}

{
  const base = preyWantsOut;
  preyWantsOut = function wantsOut(foe) {
    return base(foe) || losesHeart(foe);
  };
}

function partingWords(foes) {
  const many = foes.length > 1;
  const kind = foes[0].kind.toLowerCase();
  if (foes.some((foe) => foe.lostYou)) {
    return { title: "You Lost Them", line: "No one is following any more", log: "You shake off the last of them." };
  }
  if (foes.some((foe) => foe.routed)) {
    return { title: "Driven Off", line: `${many ? "They won't" : `The ${kind} won't`} be back`, log: `${many ? "They run" : `${foes[0].kind} runs`} and won't be back.` };
  }
  return { title: "It Got Away", line: `${many ? "They vanish" : `The ${kind} vanishes`} into the distance`, log: `${many ? "Your quarry" : foes[0].kind} got away.` };
}

// ------------------------------------------------------------------ Others who see it

function foesWhoCouldJoin(fight) {
  if (fight.hunt || gameMode === "tavern" || fight.foes.some((foe) => foe.npcRef || foe.dummy || String(foe.id).startsWith("site:story"))) return [];
  const pool = gameMode === "dungeon" ? dungeonState?.hostiles || [] : [...chunks.values()].flatMap((chunk) => chunk.hostiles || []);
  const near = (foe) => Math.max(Math.abs(foe.x - player.x), Math.abs(foe.y - player.y)) / TILE;
  return pool.filter((foe) => hostileIsAggressive(foe) && !foe.dummy && !foe.fled && !fight.foes.includes(foe) && near(foe) <= JOIN_SQUARES && clearSight(foe.x, foe.y - 10, player.x, player.y - 10, foe))
    .sort((a, b) => near(a) - near(b));
}

// Run into someone else's camp mid-fight and they'll pick up their weapons too.
function othersJoin(fight) {
  const most = player.level < 3 ? 3 : 6;
  for (const found of foesWhoCouldJoin(fight).slice(0, 2)) {
    if (aliveFoes().length >= most) return;
    const foe = combatReady(found);
    Object.assign(foe, { inCombat: true, wander: false, moving: false, anim: null, rattled: false, cfx: null, x: snapToTileCenter(foe.x), y: snapToTileCenter(foe.y) });
    const fighter = { ent: foe, hero: false, name: foe.kind, speed: foeSpeed(foe), initBonus: foeInitiativeBonus(foe), reaction: true, surprised: false };
    const taken = new Set(fight.fighters.filter(fighterAlive).map((other) => Object.values(fighterTile(other)).join()));
    const spot = nearestFreeTile(fighter, taken);
    foe.x = spot.tx * TILE + TILE / 2;
    foe.y = spot.ty * TILE + TILE / 2;
    fighter.init = 1 + Math.floor(Math.random() * 20) + fighter.initBonus;
    fight.foes.push(foe);
    fight.fighters.push(fighter);
    let at = fight.order.findIndex((other) => other.init < fighter.init);
    if (at < 0) at = fight.order.length;
    fight.order.splice(at, 0, fighter);
    if (at <= fight.turnIndex) fight.turnIndex += 1;
    fxFloat("!", "#ff5a46", foe.x, foe.y - 58, 30);
    combatSound("alert");
    appendCombatLog(`${foe.kind} sees the fight and joins in!`);
    renderInitiative(true);
  }
}

{
  const base = heroTurn;
  heroTurn = async function heroTurnInTheOpen(fight) {
    if (fight.round > 1) {
      foesLoseTrack(fight);
      if (!aliveFoes().length) return;
      othersJoin(fight);
    }
    setLook(null);
    await base(fight);
  };
}

{
  const base = finishCombat;
  finishCombat = function finishOpenFight(fight) {
    // The zoom you chose in the fight is yours to keep.
    if (fight.userZoom) fight.prevZoom = targetZoom;
    setLook(null);
    lookBackButton.classList.add("hidden");
    fightHands.down.clear();
    fightHands.dragging = false;
    const out = base(fight);
    for (const foe of fight.foes) {
      if (foe.animalRef || foe.hp <= 0) continue;
      if (foe.routed && foe.fled && !foe.defeated) {
        // Beaten is beaten: they're gone for good, and worth half.
        foe.defeated = true;
        rememberDefeat(foe);
        const xp = Math.floor((foe.xpReward || 0) / 2);
        if (xp) {
          gainXp(xp, foe.kind);
          logEvent("Combat", `${foe.kind} fled: +${xp} XP.`);
        }
      }
      foe.fled = foe.lostYou = foe.routed = foe.bolted = foe.nerveTested = false;
    }
    return out;
  };
}

// ------------------------------------------------------------------ Cover

// Walls, trunks and corners between you and a shot, or the woods you stand in. Half cover is +2 AC, three-quarters +5.
function coverBonus(from, to) {
  if (!combatState || !from || !to || fighterGap(from, to) <= 1) return 0;
  const a = fighterTile(from);
  const b = fighterTile(to);
  const open = inWoods(b.tx, b.ty) ? 2 : 0;
  const corners = [[0.08, 0.08], [0.92, 0.08], [0.08, 0.92], [0.92, 0.92]];
  let least = 4;
  for (const [ax, ay] of corners) {
    let blocked = 0;
    for (const [bx, by] of corners) if (cornerBlocked(a, b, a.tx + ax, a.ty + ay, b.tx + bx, b.ty + by)) blocked += 1;
    least = Math.min(least, blocked);
    if (!least) return open;
  }
  return least >= 3 ? 5 : 2;
}

// Woods you can walk through still shelter whoever is in them.
function inWoods(tx, ty) {
  return gameMode === "world" && TREE_TERRAIN.has(worldTerrainAt(tx * TILE + TILE / 2, ty * TILE + TILE / 2));
}

function cornerBlocked(a, b, x0, y0, x1, y1) {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 4);
  for (let i = 1; i < steps; i += 1) {
    const tx = Math.floor(x0 + ((x1 - x0) * i) / steps);
    const ty = Math.floor(y0 + ((y1 - y0) * i) / steps);
    if ((tx === a.tx && ty === a.ty) || (tx === b.tx && ty === b.ty)) continue;
    if (stopsSight(combatTerrain(tx, ty))) return true;
  }
  return false;
}

function coverText(bonus) {
  return bonus ? `<br><small>${bonus > 2 ? "Three-quarters" : "Half"} cover: +${bonus} AC</small>` : "";
}
