"use strict";
// The close-up: when you attack, or something attacks you, the camera moves in on the two of you,
// holds the swing, and shows it land or miss before easing back out.

const CLOSEUP_KEY = "waymark-vale.closeups";
const CLOSEUP_MODES = { all: "Every attack", key: "Big moments", off: "Off" };

const shot = {
  live: false, k: 0, att: null, tgt: null, ranged: false,
  expect: false, stage: "", idle: 0, struck: false,
  fx: 0, fy: 0, goal: { x: 0, y: 0 }, zoom: 1, goalZoom: 1,
  normal: null, applied: null, swing: 0, spell: null, label: 0,
};

function closeupMode() {
  const saved = localStorage.getItem(CLOSEUP_KEY);
  if (CLOSEUP_MODES[saved]) return saved;
  return prefersReducedMotion ? "off" : "all";
}

function setCloseupMode(mode) {
  localStorage.setItem(CLOSEUP_KEY, mode);
  if (mode === "off") closeupRelease();
}

// How much of the usual clutter over people's heads to show.
function closeupFade() {
  return clamp(1 - shot.k * 1.6, 0, 1);
}

function closeupWants(attF, tgtF) {
  return !!combatState && !combatState.resolved && !!attF && !!tgtF && attF !== tgtF && (attF.hero || tgtF.hero);
}

// ------------------------------------------------------------------ Framing

function closeupFrame() {
  const a = shot.att.ent;
  const b = shot.tgt.ent;
  const apart = toView(a.x - b.x, a.y - b.y);
  const dx = Math.abs(apart.x);
  const dy = Math.abs(apart.y);
  // A long shot follows the arrow: first the archer, then whoever it's meant for.
  const far = Math.max(dx, dy) > TILE * 4.2;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const fit = far ? Math.min(w / (TILE * 7), h / (TILE * 5)) : Math.min((w * 0.62) / (dx + TILE * 2.1), (h * 0.46) / (dy + TILE * 1.9));
  const now = shot.normal?.zoom || cameraZoom;
  shot.goalZoom = clamp(fit, now * 1.15, Math.max(now * 1.15, Math.min(4, h / (TILE * 4.4))));
  const lead = !far ? 0.5 : shot.stage === "aim" ? 0.12 : 0.88;
  const up = fromView(0, -24);
  shot.goal.x = a.x + (b.x - a.x) * lead + up.x;
  shot.goal.y = a.y + (b.y - a.y) * lead + up.y;
}

function closeupBegin(attF, tgtF, ranged) {
  const again = shot.live || shot.k > 0.05;
  const same = again && [shot.att, shot.tgt].includes(attF) && [shot.att, shot.tgt].includes(tgtF);
  if (shot.att && !same) closeupReset();
  Object.assign(shot, { live: true, att: attF, tgt: tgtF, ranged, stage: ranged ? "aim" : "wind", idle: 0, struck: false });
  closeupFrame();
  if (!again) {
    shot.zoom = shot.goalZoom;
    shot.fx = cameraFollow.x;
    shot.fy = cameraFollow.y;
    shot.normal = { zoom: cameraZoom, x: cameraFollow.x, y: cameraFollow.y };
  }
  document.body.classList.add("closeup");
}

function closeupReset() {
  shot.swing = 0;
  for (const f of [shot.att, shot.tgt]) {
    if (!f) continue;
    const fx = actorFx(f.ent);
    const { ox, oy, tilt } = fx;
    if (!ox && !oy && !tilt) continue;
    combatTween(0.16, (p) => {
      fx.ox = ox * (1 - p);
      fx.oy = oy * (1 - p);
      fx.tilt = f.ent.defeated ? fx.tilt : tilt * (1 - p);
    });
  }
}

function closeupRelease() {
  if (!shot.live) return;
  shot.live = false;
  shot.spell = null;
  closeupReset();
  document.body.classList.remove("closeup");
}

// Whatever's being waited on, the camera waits too.
function closeupHeld() {
  return (typeof reactionResolve !== "undefined" && reactionResolve) || (tray.job && !tray.job.done);
}

{
  const base = updateCameraMotion;
  updateCameraMotion = function updateCameraMotionWithCloseup(delta) {
    if (shot.k > 0 && shot.normal) {
      // If you've moved the camera yourself, it's yours.
      const { applied } = shot;
      if (applied && (Math.abs(cameraZoom - applied.zoom) > 0.0001 || Math.abs(cameraFollow.x - applied.x) > 0.01 || Math.abs(cameraFollow.y - applied.y) > 0.01)) {
        shot.k = 0;
        shot.normal = null;
        closeupRelease();
      } else {
        cameraZoom = shot.normal.zoom;
        cameraFollow.x = shot.normal.x;
        cameraFollow.y = shot.normal.y;
      }
    }
    base(delta);
    if (shot.live) {
      if (!combatState || combatState.resolved || !shot.att || !shot.tgt) closeupRelease();
      else {
        shot.idle = closeupHeld() ? 0 : shot.idle + delta;
        if (shot.spell && shot.idle > 0.7) closeupVerdict(shot.spell);
        // A short breath after the blow, so a string of attacks stays in close.
        if (shot.idle > (shot.struck ? 0.85 : 2.2) * combatPace()) closeupRelease();
        else closeupFrame();
      }
    }
    const goal = shot.live ? 1 : 0;
    const pace = Math.max(0.5, combatPace());
    shot.k = goal ? Math.min(1, shot.k + delta / (0.46 * pace)) : Math.max(0, shot.k - delta / (0.6 * pace));
    if (!goal && shot.k <= 0) {
      shot.k = 0;
      shot.normal = null;
      shot.applied = null;
      return;
    }
    if (shot.k <= 0) return;
    const pan = 1 - Math.exp(-delta * 7);
    shot.zoom += (shot.goalZoom - shot.zoom) * pan;
    shot.fx += (shot.goal.x - shot.fx) * pan;
    shot.fy += (shot.goal.y - shot.fy) * pan;
    shot.normal = { zoom: cameraZoom, x: cameraFollow.x, y: cameraFollow.y };
    // Starts gently, ends gently.
    const e = shot.k ** 3 * (shot.k * (shot.k * 6 - 15) + 10);
    cameraZoom = Math.exp(Math.log(cameraZoom) * (1 - e) + Math.log(shot.zoom) * e);
    cameraFollow.x += (shot.fx - cameraFollow.x) * e;
    cameraFollow.y += (shot.fy - cameraFollow.y) * e;
    shot.applied = { zoom: cameraZoom, x: cameraFollow.x, y: cameraFollow.y };
  };
}

// ------------------------------------------------------------------ The blow

// Attacks say one is coming; the lunge that follows is the wind-up.
for (const name of ["heroWeaponAttack", "heroUnarmedStrike", "foeAttack"]) {
  const base = { heroWeaponAttack, heroUnarmedStrike, foeAttack }[name];
  const wrapped = async (...args) => {
    shot.expect = closeupMode() === "all";
    try {
      return await base(...args);
    } finally {
      shot.expect = false;
      shot.idle = Math.min(shot.idle, 0.3);
    }
  };
  if (name === "heroWeaponAttack") heroWeaponAttack = wrapped;
  else if (name === "heroUnarmedStrike") heroUnarmedStrike = wrapped;
  else foeAttack = wrapped;
}

function closeupLine() {
  const a = shot.att.ent;
  const b = shot.tgt.ent;
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { ux: (b.x - a.x) / d, uy: (b.y - a.y) / d, d, side: Math.sign(Math.round(toView(b.x - a.x, b.y - a.y).x)) || (spinFacing(a.facing, turnNow()) === "left" ? -1 : 1) };
}

{
  const base = lungeAt;
  lungeAt = async function lungeAtInClose(attacker, target, strength = 12) {
    if (!shot.expect || !closeupWants(attacker, target)) return base(attacker, target, strength);
    shot.expect = false;
    const ranged = strength <= 5;
    faceToward(attacker.ent, target.ent.x, target.ent.y);
    closeupBegin(attacker, target, ranged);
    const fx = actorFx(attacker.ent);
    const { ux, uy, side } = closeupLine();
    await combatTween(ranged ? 0.3 : 0.26, (p) => {
      const q = 1 - (1 - p) ** 2;
      fx.ox = -ux * 7 * q;
      fx.oy = -uy * 5 * q;
      fx.tilt = (attacker.hero ? -0.06 : -0.13) * side * q;
    });
    return undefined;
  };

  const baseShot = launchProjectile;
  launchProjectile = async function launchProjectileInClose(from, to, options) {
    const filmed = shot.live && shot.att === from && shot.tgt === to;
    if (filmed) {
      shot.stage = "fly";
      shot.idle = 0;
      const fx = actorFx(from.ent);
      const { ox, oy, tilt } = fx;
      combatTween(0.12, (p) => {
        fx.ox = ox * (1 - p);
        fx.oy = oy * (1 - p);
        fx.tilt = tilt * (1 - p);
      });
    }
    await baseShot(from, to, options);
    if (filmed && shot.spell) closeupVerdict(shot.spell);
  };
}

const closeupReach = (gap) => clamp(gap - 30, 7, TILE * 1.6);

function closeupBig(tgtF, info) {
  return info.crit || (info.hit && tgtF.ent.hp <= tgtF.ent.maxHp * 0.3);
}

// Called with the roll decided and nothing yet done about it.
async function closeupOutcome(attF, tgtF, info) {
  const mode = closeupMode();
  if (mode === "off" || !closeupWants(attF, tgtF)) return;
  if (!shot.live || shot.att !== attF || shot.tgt !== tgtF) {
    if (mode === "key" && !closeupBig(tgtF, info)) return;
    closeupBegin(attF, tgtF, info.ranged);
    if (info.ranged) shot.stage = "land";
    await combatWait(0.34);
    if (!shot.live) return;
  }
  shot.idle = 0;
  const c = combatState;
  const { ux, uy, d, side } = closeupLine();
  const fx = actorFx(attF.ent);
  const from = { ox: fx.ox, oy: fx.oy, tilt: fx.tilt };
  if (!info.ranged) {
    const reach = closeupReach(d);
    if (info.crit) {
      c.slowmo = Math.max(c.slowmo, 0.32);
      combatSound("power");
    }
    await combatTween(0.12, (p) => {
      const q = p * p;
      fx.ox = from.ox + (ux * reach - from.ox) * q;
      fx.oy = from.oy + (uy * reach - from.oy) * q;
      fx.tilt = from.tilt + (0.16 * side - from.tilt) * q;
      shot.swing = q;
    });
  }
  if (!combatState || combatState !== c) return;
  const at = tgtF.ent;
  closeupVerdict(info);
  if (info.hit) {
    if (!info.ranged) fxSlash(at.x - ux * 22, at.y - 18 - uy * 22, { color: attF.hero ? "#ffe9a8" : "#ff9a7a", glow: "#ffffff" }, { life: 0.42, angle: Math.atan2(uy, ux), size: info.crit ? 32 : 25 });
    fxBurst(at.x - ux * 8, at.y - 20 - uy * 6, info.crit ? ["#ffe066", "#ffffff", "#ff8a3c"] : ["#ffd9a0", "#ffffff"], info.crit ? 26 : 12, info.crit ? 170 : 100);
    fxShake(info.crit ? 9 : 4);
    // The world stops for an instant as it connects.
    await combatWait(info.crit ? 0.16 : 0.08);
  } else if (["prone", "unconscious", "paralyzed", "stunned"].every((id) => !hasCondition(at, id))) {
    defend(at, attF.ent, defenceOf(at, { near: info.ac - info.total <= 4, ranged: info.ranged }));
  }
  // Back to where you stood, while the damage is counted.
  combatTween(0.3, (p) => {
    if (info.ranged) return;
    const q = 1 - p * p;
    const reach = closeupReach(d);
    fx.ox = ux * reach * q;
    fx.oy = uy * reach * q;
    if (!attF.ent.defeated) fx.tilt = 0.16 * side * q;
    shot.swing = q;
  });
}

// Spell attacks: the camera goes with the spell, and the verdict waits for it to arrive.
function closeupSpell(target, info) {
  const c = combatState;
  const mode = closeupMode();
  const tgtF = fighterOf(target);
  if (mode === "off" || !closeupWants(c?.heroF, tgtF) || (mode === "key" && !closeupBig(tgtF, info))) return;
  closeupBegin(c.heroF, tgtF, true);
  shot.spell = { ...info, ranged: true };
}

// ------------------------------------------------------------------ Saying so

function closeupVerdict(info) {
  shot.spell = null;
  shot.struck = true;
  shot.idle = 0;
  shot.stage = "land";
  let box = document.getElementById("closeupVerdict");
  if (!box) {
    box = document.createElement("div");
    box.id = "closeupVerdict";
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = "<strong></strong><span></span>";
    document.body.append(box);
  }
  const near = !info.hit && info.ac - info.total <= 4;
  const way = shot.tgt && !info.hit ? defenceOf(shot.tgt.ent, { near, ranged: info.ranged }) : "";
  const word = info.crit && info.hit ? "Critical!" : info.hit ? "Hit" : way === "block" ? "Blocked" : way === "parry" ? "Parried" : near ? "Glances off" : "Dodged";
  // Good news for you is gold; bad news is red.
  const mine = !!shot.att?.hero;
  box.className = `${info.hit === mine ? "good" : info.hit ? "bad" : "dull"}${info.crit && info.hit ? " crit" : ""}`;
  box.querySelector("strong").textContent = word;
  box.querySelector("span").textContent = `${info.total} against AC ${info.ac}`;
  box.style.animation = "none";
  void box.offsetWidth;
  box.style.animation = "";
  box.classList.add("on");
  clearTimeout(shot.label);
  shot.label = setTimeout(() => box.classList.remove("on"), 950);
}

// The verdict says it already.
{
  const base = fxFloat;
  fxFloat = function fxFloatInClose(text, color, x = player.x, y = player.y - 44, size = 16) {
    if (!shot.live) return base(text, color, x, y, size);
    if (text === "Miss" && shot.struck) return undefined;
    // Lettering that suits the usual view would fill the screen from here.
    return base(text, color, x, y + 12, size * 0.6);
  };
}

// The hero's own figure swings, or raises a guard.
{
  const base = drawHeroFigure;
  drawHeroFigure = function drawHeroFigureInClose(x, y, facing, stride, options = {}) {
    if (shot.live && !options.look && !options.still) {
      if (shot.att?.hero && shot.swing > 0.02 && !shot.ranged) options = { ...options, attack: shot.swing };
      else if (shot.tgt?.hero && !shot.struck) options = { ...options, guard: true };
    }
    const { cfx } = player;
    if (!options.look && !options.still && (cfx?.block || cfx?.parry)) options = { ...options, guard: false, block: cfx.block, parry: cfx.parry };
    base(x, y, facing, stride, options);
  };
}

// A click on the field cuts the close-up short.
document.getElementById("game")?.addEventListener("pointerdown", () => {
  if (shot.live) closeupRelease();
}, true);

{
  const row = document.querySelector(".tray-controls");
  if (row) {
    const label = document.createElement("label");
    label.className = "tray-auto closeup-choice";
    label.innerHTML = `Close-ups <select id="closeupSelect">${Object.entries(CLOSEUP_MODES).map(([id, name]) => `<option value="${id}">${name}</option>`).join("")}</select>`;
    row.append(label);
    const select = label.querySelector("select");
    select.value = closeupMode();
    select.addEventListener("change", () => {
      setCloseupMode(select.value);
      select.blur();
    });
  }
}
