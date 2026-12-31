"use strict";
// How spells look. Every spell carries an `fx` description that mixes the pieces
// below, so each one reads differently on the field:
//   fx: {
//     color, glow,                         main and highlight colours
//     cast:   "rune" | "spiral" | "flare" | "pray" | "nature" | "dark" | "song" | "mind" | "storm" | "frost" | "touch"
//     travel: "bolt" | "orb" | "beam" | "ray" | "lightning" | "darts" | "arrow" | "spear" | "shard" | "rock" | "skull" | "note" | "chain" | "wave" | "none"
//     impact: "burst" | "explode" | "flame" | "frost" | "radiant" | "necrotic" | "poison" | "acid" | "thunder" | "psychic" | "force"
//             | "vines" | "charm" | "sleep" | "heal" | "shield" | "sparkle" | "shadow" | "stone" | "water" | "wind" | "lightning" | "chains" | "glyph" | "none"
//     area:   "fireball" | "flames" | "frost" | "cloud" | "storm" | "radiant" | "darkness" | "web" | "vines" | "spikes" | "quake" | "water" | "wind" | "thunder" | "arcane" | "acid" | "meteor" | "insects" | "holy" | "pattern" | "sound"
//     zone:   how a lasting area is drawn (same names as area, plus "wall", "fog", "ice", "grease", "silence", "glyph", "stone", "force")
//     particle: "spark" | "ember" | "snow" | "leaf" | "note" | "star" | "bubble" | "rune" | "feather" | "drop" | "skull" | "heart" | "zz"
//     glyph: a character floated over the target (♪, ☠, ❄...)
//   }

const spellFxList = [];

function addSpellFx(fx) {
  fx.start = performance.now();
  if (turnNow()) {
    if (fx.x !== undefined) fx.pin ||= pinFor(fx.x, fx.y);
    if (fx.x0 !== undefined) Object.assign(fx, { pin0: pinFor(fx.x0, fx.y0), pin1: pinFor(fx.x1, fx.y1) });
    if (fx.angle) fx.angle += (turnNow() * Math.PI) / 2;
  }
  fx.life = (fx.life || 0.6) * (combatState ? combatPace() : 1);
  spellFxList.push(fx);
  return fx;
}

function fxPace(seconds) {
  return combatState ? combatWait(seconds) : new Promise((resolve) => setTimeout(resolve, seconds * 1000));
}

function fxColors(fx) {
  return { color: fx?.color || "#f4d78a", glow: fx?.glow || "#ffffff" };
}

// ---------------------------------------------------------------- Particles

const FX_GLYPHS = { note: ["♪", "♫"], star: ["✦", "✧"], rune: ["ᚠ", "ᚱ", "ᛟ", "ᛉ", "ᚦ"], skull: ["☠"], heart: ["♥"], zz: ["z", "Z"], feather: ["❦"] };

function fxParticles(x, y, fx, count = 12, spread = 18, rise = 60) {
  const { color, glow } = fxColors(fx);
  const kind = fx?.particle || "spark";
  const n = prefersReducedMotion ? Math.min(4, count) : count;
  for (let i = 0; i < n; i += 1) {
    const px = x + (Math.random() - 0.5) * spread * 2;
    const py = y + (Math.random() - 0.5) * spread;
    const c = Math.random() < 0.6 ? color : glow;
    if (FX_GLYPHS[kind]) {
      const list = FX_GLYPHS[kind];
      addParticle({ type: "text", text: list[Math.floor(Math.random() * list.length)], color: c, x: px, y: py, vx: (Math.random() - 0.5) * 30, vy: -rise * (0.4 + Math.random() * 0.6), life: 0.9 + Math.random() * 0.5, size: 11 + Math.random() * 6 });
    } else if (kind === "ember") {
      addParticle({ type: "ember", color: c, x: px, y: py, vx: (Math.random() - 0.5) * 30, vy: -rise * (0.5 + Math.random()), life: 0.6 + Math.random() * 0.6, size: 1.6 + Math.random() * 2 });
    } else if (kind === "snow") {
      addParticle({ type: "spark", color: Math.random() < 0.5 ? "#ffffff" : c, x: px, y: py - 20, vx: (Math.random() - 0.5) * 20, vy: 20 + Math.random() * 30, life: 0.8 + Math.random() * 0.6, size: 1.6 + Math.random() * 1.4 });
    } else if (kind === "leaf") {
      addParticle({ type: "leaf", color: c, x: px, y: py, vx: (Math.random() - 0.5) * 50, vy: -rise * 0.4 + Math.random() * 20, gravity: 40, life: 1 + Math.random() * 0.6, seed: Math.random() * 9 });
    } else if (kind === "bubble" || kind === "drop") {
      addParticle({ type: "mote", color: c, x: px, y: py, vx: (Math.random() - 0.5) * 20, vy: kind === "drop" ? 40 + Math.random() * 40 : -rise * 0.6, life: 0.8 + Math.random() * 0.4, size: 2 + Math.random() * 2 });
    } else {
      addParticle({ type: "spark", color: c, x: px, y: py, vx: (Math.random() - 0.5) * 60, vy: -rise * (0.4 + Math.random()), gravity: 20, life: 0.5 + Math.random() * 0.5, size: 1.6 + Math.random() * 1.8 });
    }
  }
}

function fxPuffs(x, y, color, count = 10, size = 14, spread = 24) {
  for (let i = 0; i < count; i += 1) {
    addParticle({ type: "puff", color, x: x + (Math.random() - 0.5) * spread * 2, y: y + (Math.random() - 0.5) * spread, vx: (Math.random() - 0.5) * 16, vy: -6 - Math.random() * 10, life: 0.9 + Math.random() * 0.8, size: size * (0.6 + Math.random() * 0.6), alpha: 0.55 });
  }
}

// ---------------------------------------------------------------- Primitives

function fxBeam(x0, y0, x1, y1, fx, options = {}) {
  return addSpellFx({ kind: "beam", x0, y0, x1, y1, ...fxColors(fx), width: options.width || 7, life: options.life || 0.45, wobble: options.wobble || 0, spiral: !!options.spiral });
}

function fxLightning(x0, y0, x1, y1, fx, options = {}) {
  return addSpellFx({ kind: "lightning", x0, y0, x1, y1, ...fxColors(fx), life: options.life || 0.4, forks: options.forks ?? 2, width: options.width || 2.6 });
}

function fxCircle(x, y, radius, fx, options = {}) {
  return addSpellFx({ kind: "circle", x, y, radius, ...fxColors(fx), life: options.life || 0.9, runes: options.runes ?? 6, spin: options.spin ?? 1 });
}

function fxPillar(x, y, fx, options = {}) {
  return addSpellFx({ kind: "pillar", x, y, ...fxColors(fx), width: options.width || 26, height: options.height || 220, life: options.life || 0.7 });
}

function fxExplosion(x, y, radius, fx, options = {}) {
  fxShake(options.shake ?? Math.min(14, radius / 10));
  combatSound?.("blast");
  return addSpellFx({ kind: "explosion", x, y, radius, ...fxColors(fx), life: options.life || 0.75 });
}

function fxVines(x, y, fx, options = {}) {
  const seeds = Array.from({ length: options.count || 6 }, () => ({ a: Math.random() * TAU, r: 10 + Math.random() * 10, curl: (Math.random() - 0.5) * 3, h: 18 + Math.random() * 20 }));
  return addSpellFx({ kind: "vines", x, y, ...fxColors(fx), seeds, life: options.life || 1.1, thorns: !!options.thorns });
}

function fxBubble(x, y, fx, options = {}) {
  return addSpellFx({ kind: "bubble", x, y, ...fxColors(fx), rx: options.rx || 24, ry: options.ry || 30, life: options.life || 0.9 });
}

function fxGlyph(x, y, text, fx, options = {}) {
  return addSpellFx({ kind: "glyph", x, y, text, ...fxColors(fx), life: options.life || 1, size: options.size || 26 });
}

function fxChains(x, y, fx, options = {}) {
  return addSpellFx({ kind: "chains", x, y, ...fxColors(fx), life: options.life || 1 });
}

function fxSwirl(x, y, fx, options = {}) {
  return addSpellFx({ kind: "swirl", x, y, ...fxColors(fx), radius: options.radius || 34, life: options.life || 0.8, inward: options.inward ?? true });
}

function fxMeteor(x, y, fx, options = {}) {
  return addSpellFx({ kind: "meteor", x, y, ...fxColors(fx), life: options.life || 0.5, from: options.from || { x: x - 160, y: y - 320 } });
}

function fxCracks(x, y, radius, fx, options = {}) {
  const arms = Array.from({ length: options.count || 7 }, () => {
    let a = Math.random() * TAU;
    const pts = [[0, 0]];
    let r = 0;
    while (r < radius) {
      r += 8 + Math.random() * 10;
      a += (Math.random() - 0.5) * 0.7;
      pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.55]);
    }
    return pts;
  });
  return addSpellFx({ kind: "cracks", x, y, ...fxColors(fx), arms, life: options.life || 1.1 });
}

function fxSlash(x, y, fx, options = {}) {
  return addSpellFx({ kind: "slash", x, y, ...fxColors(fx), angle: options.angle ?? -0.7, size: options.size || 30, life: options.life || 0.35 });
}

function fxHand(x, y, fx, options = {}) {
  return addSpellFx({ kind: "hand", x, y, ...fxColors(fx), life: options.life || 0.8, size: options.size || 1 });
}

function fxTiles(tiles, fx, options = {}) {
  return addSpellFx({ kind: "tiles", tiles: tiles.map((t) => ({ ...t, d: Math.random() })), ...fxColors(fx), life: options.life || 0.8, style: options.style || fx?.area || "arcane", origin: options.origin || null });
}

function fxWave(x, y, fx, options = {}) {
  return addSpellFx({ kind: "wave", x, y, ...fxColors(fx), radius: options.radius || 80, life: options.life || 0.5, angle: options.angle ?? null, spread: options.spread ?? Math.PI * 2 });
}

// ---------------------------------------------------------------- Spell moments

function entFoot(ent) {
  return { x: ent.x, y: ent.y + 8 };
}

function entChest(ent) {
  return { x: ent.x, y: ent.y - 20 };
}

// The caster gathering power, by tradition.
async function spellFxCast(ctx) {
  const fx = ctx.fx || {};
  const { color, glow } = fxColors(fx);
  const x = player.x;
  const y = player.y;
  const school = SPELL_SCHOOLS[ctx.spell.school]?.color || color;
  combatState && combatSound("power");
  const style = fx.cast || (ctx.spell.level === 0 ? "flare" : "rune");
  if (style === "rune" || ctx.spell.level >= 3) fxCircle(x, y + 10, 26 + ctx.level * 3, { color: school, glow }, { runes: 4 + ctx.level, life: 0.7 + ctx.level * 0.05 });
  if (style === "spiral" || style === "mind") fxSwirl(x, y - 20, { color, glow }, { radius: 30, inward: true });
  if (style === "pray") {
    fxPillar(x, y, { color: "#fff2b0", glow: "#ffffff" }, { width: 18, height: 120, life: 0.55 });
    fxParticles(x, y - 40, { color: "#fff2b0", glow: "#ffffff", particle: "star" }, 6, 14, 40);
  }
  if (style === "nature") fxParticles(x, y, { color: "#8fc25a", glow: "#e6ffb0", particle: "leaf" }, 12, 20, 50);
  if (style === "dark") fxPuffs(x, y - 10, "#2a1838", 8, 12, 16);
  if (style === "song") fxParticles(x, y - 30, { color, glow, particle: "note" }, 6, 16, 50);
  if (style === "storm") fxLightning(x - 10, y - 120, x, y - 30, { color, glow }, { forks: 1, life: 0.25 });
  if (style === "frost") fxParticles(x, y - 20, { color: "#bfe8ff", glow: "#ffffff", particle: "snow" }, 12, 18, 30);
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * TAU;
    addParticle({ type: "spark", color: i % 2 ? color : glow, x: x + Math.cos(angle) * 22, y: y - 16 + Math.sin(angle) * 10, vx: -Math.cos(angle) * 40, vy: -Math.sin(angle) * 20 - 30, gravity: 0, life: 0.45, size: 2 });
  }
  if (combatState) {
    const actor = actorFx(player);
    await combatTween(0.22, (p) => {
      actor.lift = Math.sin(p * Math.PI) * 3;
    });
  }
  if (ctx.tiles?.length) await spellFxArea(ctx, ctx.tiles);
}

// Before the roll (launch) a short wind-up; after it, the spell flies to its mark.
async function spellFxTravel(ctx, target, launch, hit = true) {
  const fx = ctx.fx || {};
  const travel = fx.travel || (ctx.spell.attack || ctx.spell.damage ? "bolt" : "none");
  if (travel === "none" || target === player || !combatState) return;
  const from = { x: player.x, y: player.y - 22 };
  const to = { x: target.x + (hit ? 0 : (Math.random() - 0.5) * 34), y: target.y - 20 + (hit ? 0 : (Math.random() - 0.5) * 24) };
  if (launch) {
    fxParticles(from.x, from.y, fx, 5, 8, 20);
    return;
  }
  const heroF = combatState.heroF;
  const targetF = fighterOf(target);
  switch (travel) {
    case "beam":
    case "ray":
      fxBeam(from.x, from.y, to.x, to.y, fx, { width: travel === "ray" ? 4 : 8, spiral: travel === "ray", life: 0.45 });
      await fxPace(0.25);
      break;
    case "lightning":
      fxLightning(from.x, from.y, to.x, to.y, fx, { forks: 3 });
      combatSound("blast");
      await fxPace(0.2);
      break;
    case "chain":
      fxBeam(from.x, from.y, to.x, to.y, { ...fx, color: fx.color }, { width: 3, wobble: 6, life: 0.6 });
      await fxPace(0.2);
      break;
    case "wave":
      fxWave(from.x, from.y + 20, fx, { radius: Math.hypot(to.x - from.x, to.y - from.y) + 20, angle: Math.atan2(to.y - from.y, to.x - from.x), spread: 0.8 });
      await fxPace(0.3);
      break;
    case "darts":
      launchProjectile(heroF, targetF, { kind: "bolt", style: "dart", color: fx.color, glow: fx.glow, hit, curve: -24 });
      await fxPace(0.06);
      await launchProjectile(heroF, targetF, { kind: "bolt", style: "dart", color: fx.color, glow: fx.glow, hit, curve: 24 });
      break;
    default:
      await launchProjectile(heroF, targetF, { kind: "bolt", style: travel, color: fx.color, glow: fx.glow, hit, curve: travel === "orb" ? -10 : 0 });
      break;
  }
}

// What the target sees when the spell lands.
function spellFxImpact(target, fx = {}) {
  if (!target) return;
  const { color, glow } = fxColors(fx);
  const x = target.x;
  const y = target.y - 20;
  const style = fx.impact || fx.style || "burst";
  switch (style) {
    case "explode":
      fxExplosion(x, y, 46, fx, { shake: 6 });
      break;
    case "flame":
      fxParticles(x, y + 10, { color, glow, particle: "ember" }, 18, 14, 90);
      fxBurst(x, y, [color, glow, "#ffffff"], 12, 80);
      break;
    case "frost":
      fxParticles(x, y, { color: "#bfe8ff", glow: "#ffffff", particle: "snow" }, 16, 16, 20);
      addSpellFx({ kind: "shards", x, y, color: color || "#bfe8ff", glow, life: 0.8 });
      break;
    case "radiant":
      fxPillar(x, y + 20, { color: color || "#fff2b0", glow }, { width: 22, height: 160, life: 0.6 });
      fxParticles(x, y, { color, glow, particle: "star" }, 6, 14, 40);
      break;
    case "necrotic":
      fxPuffs(x, y, "#1e2a1a", 6, 10, 12);
      fxParticles(x, y, { color: color || "#7fd27a", glow, particle: "skull" }, 3, 12, 40);
      fxSwirl(x, y, { color: color || "#7fd27a", glow }, { radius: 26, inward: true, life: 0.6 });
      break;
    case "poison":
      fxPuffs(x, y, color || "#7ab04a", 8, 12, 14);
      fxParticles(x, y, { color, glow, particle: "bubble" }, 8, 12, 30);
      break;
    case "acid":
      fxParticles(x, y - 10, { color: color || "#9fe04a", glow, particle: "drop" }, 14, 16, 10);
      fxPuffs(x, y + 6, color || "#9fe04a", 4, 8, 10);
      break;
    case "thunder":
      fxWave(x, y + 18, { color, glow }, { radius: 60, life: 0.4 });
      fxShake(6);
      break;
    case "psychic":
      fxSwirl(x, y - 6, { color: color || "#ff9ad5", glow }, { radius: 24, inward: false, life: 0.7 });
      fxGlyph(x, y - 30, fx.glyph || "✺", { color, glow }, { size: 20 });
      break;
    case "force":
      fxWave(x, y + 18, { color, glow }, { radius: 40, life: 0.3 });
      fxBurst(x, y, [color, glow], 14, 110);
      break;
    case "vines":
      fxVines(x, y + 24, { color: color || "#6fa84a", glow }, { thorns: !!fx.thorns });
      break;
    case "charm":
      fxParticles(x, y - 20, { color: color || "#ff9ad5", glow, particle: "heart" }, 6, 14, 40);
      fxSwirl(x, y, { color: color || "#ff9ad5", glow }, { radius: 22 });
      break;
    case "sleep":
      fxParticles(x, y - 24, { color: color || "#b8c4ff", glow, particle: "zz" }, 5, 10, 30);
      fxPuffs(x, y, "#b8c4ff", 4, 10, 12);
      break;
    case "heal":
      fxColumn(x, y + 20, color || "#9fe08a");
      fxSwirl(x, y, { color: color || "#9fe08a", glow }, { radius: 24, inward: false, life: 0.6 });
      break;
    case "shield":
      fxBubble(x, y + 2, { color, glow }, { life: 1 });
      break;
    case "shadow":
      fxPuffs(x, y, "#1a1220", 8, 14, 14);
      fxSwirl(x, y, { color: color || "#6a4a9a", glow }, { radius: 26, inward: true });
      break;
    case "stone":
      fxBurst(x, y, ["#8f877a", "#c9b98c", color], 18, 100);
      fxCracks(x, y + 24, 30, { color: "#3a2c1a", glow: color }, { count: 5, life: 0.8 });
      break;
    case "water":
      fxParticles(x, y, { color: color || "#6ab0e8", glow, particle: "drop" }, 18, 20, 70);
      fxWave(x, y + 20, { color: color || "#6ab0e8", glow }, { radius: 34, life: 0.4 });
      break;
    case "wind":
      fxSwirl(x, y, { color: color || "#d8e8f0", glow }, { radius: 36, inward: false, life: 0.6 });
      break;
    case "lightning":
      fxLightning(x + (Math.random() - 0.5) * 30, y - 160, x, y + 10, { color, glow }, { forks: 3 });
      fxBurst(x, y + 10, [color, glow], 16, 120);
      break;
    case "chains":
      fxChains(x, y + 10, { color, glow });
      break;
    case "glyph":
      fxGlyph(x, y - 34, fx.glyph || "✦", { color, glow });
      break;
    case "none":
      break;
    default:
      fxBurst(x, y, [color, glow, "#ffffff"], 16, 95);
      fxParticles(x, y, fx, 6, 12, 40);
  }
  if (fx.glyph && style !== "glyph" && style !== "psychic") fxGlyph(x, y - 40, fx.glyph, { color, glow }, { size: 18, life: 0.9 });
}

// An area washing over its squares, by kind.
async function spellFxArea(ctx, tiles) {
  if (!combatState || !tiles.length) return;
  const fx = ctx.fx || {};
  const style = fx.area || "arcane";
  const cx = tiles.reduce((sum, t) => sum + t.tx, 0) / tiles.length * TILE + TILE / 2;
  const cy = tiles.reduce((sum, t) => sum + t.ty, 0) / tiles.length * TILE + TILE / 2;
  const radius = Math.sqrt(tiles.length) * TILE * 0.55;
  if (style === "fireball" || style === "meteor") {
    const target = { x: cx, y: cy };
    if (style === "meteor") {
      fxMeteor(cx, cy, fx);
      await fxPace(0.45);
    } else {
      fxBeam(player.x, player.y - 22, cx, cy - 10, fx, { width: 5, life: 0.3 });
      await fxPace(0.25);
    }
    fxExplosion(target.x, target.y, radius, fx);
    fxFlash(fx.glow || "#ffd08a", 0.28);
  } else if (style === "storm") {
    for (let i = 0; i < Math.min(5, tiles.length); i += 1) {
      const t = tiles[Math.floor(Math.random() * tiles.length)];
      fxLightning(t.tx * TILE + TILE / 2 + (Math.random() - 0.5) * 40, t.ty * TILE - 160, t.tx * TILE + TILE / 2, t.ty * TILE + TILE / 2, fx, { forks: 2 });
    }
    fxFlash("#e0f0ff", 0.2);
  } else if (style === "thunder" || style === "sound") {
    fxWave(cx, cy, fx, { radius: radius * 1.2, life: 0.5 });
    fxWave(cx, cy, { color: "#ffffff" }, { radius: radius * 0.8, life: 0.35 });
    fxShake(8);
  } else if (style === "quake") {
    fxCracks(cx, cy, radius, { color: "#3a2c1a", glow: fx.color }, { count: 9 });
    fxShake(14);
  } else if (style === "radiant" || style === "holy") {
    fxPillar(cx, cy, fx, { width: radius * 1.1, height: 260, life: 0.8 });
    fxFlash("#fff7d0", 0.25);
  }
  fxTiles(tiles, fx, { style, origin: ctx.spell.target === "cone" || ctx.spell.target === "line" ? { x: player.x, y: player.y } : null });
  combatSound("blast");
  await fxPace(0.35);
}

function spellFxSummon(ent) {
  const look = ent.look || {};
  fxCircle(ent.x, ent.y + 10, 30, { color: look.color, glow: look.glow }, { runes: 5 });
  fxPuffs(ent.x, ent.y - 10, look.color || "#ffffff", 8, 12, 14);
  fxParticles(ent.x, ent.y - 10, { color: look.color, glow: look.glow, particle: "star" }, 8, 16, 50);
  ent.appear = performance.now();
}

function spellFxVanish(ent) {
  const look = ent.look || {};
  fxPuffs(ent.x, ent.y - 10, look.color || "#ffffff", 8, 12, 14);
  fxBurst(ent.x, ent.y - 16, [look.color || "#ffffff", look.glow || "#ffffff"], 14, 70);
}

async function spellFxBlink(ent, tile, fx = {}) {
  const { color, glow } = fxColors({ color: fx?.color || "#b08cff", glow: fx?.glow || "#ffffff" });
  fxSwirl(ent.x, ent.y - 16, { color, glow }, { radius: 26, inward: true, life: 0.4 });
  fxPuffs(ent.x, ent.y - 6, color, 6, 10, 10);
  if (combatState) {
    const a = actorFx(ent);
    await combatTween(0.16, (p) => {
      a.alpha = 1 - p;
    });
    a.alpha = 1;
  }
  const x = tile.tx * TILE + TILE / 2;
  const y = tile.ty * TILE + TILE / 2;
  fxSwirl(x, y - 16, { color, glow }, { radius: 26, inward: false, life: 0.45 });
  fxBurst(x, y - 16, [color, glow], 12, 80);
}

async function spellFxCounter(caster) {
  fxBeam(player.x, player.y - 22, caster.x, caster.y - 22, { color: "#9ad8ff", glow: "#ffffff" }, { width: 5, life: 0.4 });
  fxGlyph(caster.x, caster.y - 50, "⊘", { color: "#9ad8ff", glow: "#ffffff" }, { size: 30 });
  combatSound("power");
  await fxPace(0.4);
}

function spellFxSmite(target, color) {
  fxPillar(target.x, target.y, { color, glow: "#ffffff" }, { width: 20, height: 140, life: 0.5 });
  fxBurst(target.x, target.y - 20, [color, "#ffffff"], 20, 120);
  fxFlash("#fff2b0", 0.2);
}

// ---------------------------------------------------------------- Drawing

function drawSpellEffects(cam, now) {
  if (!spellFxList.length) return;
  ctx.save();
  for (let i = spellFxList.length - 1; i >= 0; i -= 1) {
    const fx = spellFxList[i];
    const t = (now - fx.start) / (fx.life * 1000);
    if (t >= 1) {
      spellFxList.splice(i, 1);
      continue;
    }
    if (t < 0) continue;
    drawOneSpellFx(fx, t, cam, now);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

function jagged(x0, y0, x1, y1, roughness, seed) {
  const pts = [[x0, y0]];
  const steps = Math.max(4, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 16));
  const nx = -(y1 - y0);
  const ny = x1 - x0;
  const len = Math.hypot(nx, ny) || 1;
  for (let i = 1; i < steps; i += 1) {
    const p = i / steps;
    const off = (Math.sin(seed * 13.1 + i * 7.7) + (Math.random() - 0.5)) * roughness;
    pts.push([x0 + (x1 - x0) * p + (nx / len) * off, y0 + (y1 - y0) * p + (ny / len) * off]);
  }
  pts.push([x1, y1]);
  return pts;
}

function strokePath(pts, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

function beamEnds(fx, cam) {
  const a = { x: fx.x0, y: fx.y0, pin: fx.pin0 };
  const b = { x: fx.x1, y: fx.y1, pin: fx.pin1 };
  return [atX(a, cam), atY(a, cam), atX(b, cam), atY(b, cam)];
}

function drawOneSpellFx(fx, t, cam, now) {
  const fade = 1 - t;
  const ease = 1 - (1 - t) * (1 - t);
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  switch (fx.kind) {
    case "beam": {
      const [x0, y0, x1, y1] = beamEnds(fx, cam);
      const grow = Math.min(1, t * 5);
      const ex = x0 + (x1 - x0) * grow;
      const ey = y0 + (y1 - y0) * grow;
      const w = fx.width * (t < 0.2 ? 1 : fade) * (1 + Math.sin(now / 30) * 0.15);
      ctx.globalAlpha = fade;
      const pts = fx.wobble ? jagged(x0, y0, ex, ey, fx.wobble, now / 200) : [[x0, y0], [ex, ey]];
      strokePath(pts, colorWithAlpha(fx.color, 0.35), w * 2.6);
      strokePath(pts, fx.color, w);
      strokePath(pts, fx.glow, Math.max(1, w * 0.35));
      if (fx.spiral) {
        ctx.globalAlpha = fade * 0.8;
        const len = Math.hypot(ex - x0, ey - y0);
        const ang = Math.atan2(ey - y0, ex - x0);
        ctx.save();
        ctx.translate(x0, y0);
        ctx.rotate(ang);
        ctx.strokeStyle = fx.glow;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let d = 0; d < len; d += 3) ctx.lineTo(d, Math.sin(d / 6 - now / 40) * w * 1.4);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case "lightning": {
      ctx.globalAlpha = fade * (0.6 + Math.random() * 0.4);
      const [x0, y0, x1, y1] = beamEnds(fx, cam);
      const main = jagged(x0, y0, x1, y1, 14, now / 50);
      strokePath(main, colorWithAlpha(fx.color, 0.4), fx.width * 4);
      strokePath(main, fx.color, fx.width);
      strokePath(main, fx.glow, fx.width * 0.4);
      for (let i = 0; i < fx.forks; i += 1) {
        const from = main[Math.floor(main.length * (0.3 + 0.15 * i))] || main[0];
        const fork = jagged(from[0], from[1], from[0] + (Math.random() - 0.5) * 70, from[1] + 20 + Math.random() * 40, 8, now / 70 + i);
        strokePath(fork, fx.color, fx.width * 0.6);
      }
      break;
    }
    case "circle": {
      const x = atX(fx, cam);
      const y = atY(fx, cam);
      const r = fx.radius * (0.4 + ease * 0.6);
      const alpha = Math.sin(Math.min(1, t * 1.2) * Math.PI);
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.45, 0, 0, TAU);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.78, r * 0.35, 0, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = fx.glow;
      ctx.font = `700 ${Math.max(8, r * 0.28)}px ${SERIF}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const runes = FX_GLYPHS.rune;
      for (let i = 0; i < fx.runes; i += 1) {
        const a = (i / fx.runes) * TAU + (now / 900) * fx.spin;
        ctx.fillText(runes[i % runes.length], x + Math.cos(a) * r * 0.89, y + Math.sin(a) * r * 0.4);
      }
      break;
    }
    case "pillar": {
      const x = atX(fx, cam);
      const y = atY(fx, cam);
      const w = fx.width * (t < 0.15 ? t / 0.15 : fade);
      const grad = ctx.createLinearGradient(x, y - fx.height, x, y);
      grad.addColorStop(0, colorWithAlpha(fx.color, 0));
      grad.addColorStop(0.7, colorWithAlpha(fx.color, 0.7));
      grad.addColorStop(1, colorWithAlpha(fx.glow, 0.95));
      ctx.globalAlpha = 1;
      ctx.fillStyle = grad;
      ctx.fillRect(x - w / 2, y - fx.height, w, fx.height);
      ctx.fillStyle = colorWithAlpha(fx.glow, 0.8 * fade);
      ctx.fillRect(x - w / 6, y - fx.height, w / 3, fx.height);
      ctx.globalAlpha = fade;
      ctx.fillStyle = colorWithAlpha(fx.color, 0.5);
      ctx.beginPath();
      ctx.ellipse(x, y, w * 1.2, w * 0.4, 0, 0, TAU);
      ctx.fill();
      break;
    }
    case "explosion": {
      const x = atX(fx, cam);
      const y = atY(fx, cam);
      const r = fx.radius * (0.25 + ease * 0.85);
      ctx.globalAlpha = fade;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, colorWithAlpha("#ffffff", 0.95 * fade));
      grad.addColorStop(0.35, colorWithAlpha(fx.glow, 0.9 * fade));
      grad.addColorStop(0.75, colorWithAlpha(fx.color, 0.7 * fade));
      grad.addColorStop(1, colorWithAlpha(fx.color, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.75, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = colorWithAlpha(fx.glow, fade);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, y + r * 0.2, r * 1.25, r * 0.55, 0, 0, TAU);
      ctx.stroke();
      break;
    }
    case "vines": {
      const x = atX(fx, cam);
      const y = atY(fx, cam);
      const grow = Math.min(1, t * 2.5);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = Math.min(1, fade * 2);
      for (const seed of fx.seeds) {
        const bx = x + Math.cos(seed.a) * seed.r;
        const by = y + Math.sin(seed.a) * seed.r * 0.4;
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        for (let k = 1; k <= 8; k += 1) {
          const p = (k / 8) * grow;
          ctx.lineTo(bx + Math.sin(p * 4 + seed.curl) * 6 * p, by - seed.h * p * 1.6);
        }
        ctx.stroke();
        if (fx.thorns) {
          ctx.fillStyle = fx.glow;
          for (let k = 2; k < 8; k += 2) {
            const p = (k / 8) * grow;
            fillCircle(bx + Math.sin(p * 4 + seed.curl) * 6 * p + 2, by - seed.h * p * 1.6, 1.4, fx.glow);
          }
        }
      }
      break;
    }
    case "bubble": {
      const x = atX(fx, cam);
      const y = atY(fx, cam);
      const s = t < 0.2 ? t / 0.2 : 1;
      ctx.globalAlpha = fade;
      ctx.fillStyle = colorWithAlpha(fx.color, 0.18);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y - 8, fx.rx * s, fx.ry * s, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = colorWithAlpha(fx.glow, 0.7);
      ctx.beginPath();
      ctx.ellipse(x - fx.rx * 0.3, y - 8 - fx.ry * 0.4, fx.rx * 0.3 * s, fx.ry * 0.18 * s, -0.5, 0, Math.PI);
      ctx.stroke();
      break;
    }
    case "glyph": {
      const x = atX(fx, cam);
      const y = atY(fx, cam) - ease * 18;
      ctx.globalAlpha = Math.sin(t * Math.PI);
      ctx.font = `700 ${fx.size}px ${SERIF}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = fx.color;
      ctx.shadowColor = fx.glow;
      ctx.shadowBlur = 12;
      ctx.fillText(fx.text, x, y);
      ctx.shadowBlur = 0;
      break;
    }
    case "chains": {
      const x = atX(fx, cam);
      const y = atY(fx, cam);
      ctx.globalAlpha = Math.sin(t * Math.PI);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2;
      for (let ring = 0; ring < 3; ring += 1) {
        const ry = y - 8 - ring * 14;
        const spin = now / 300 + ring;
        for (let k = 0; k < 7; k += 1) {
          const a = (k / 7) * TAU + spin;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * 16, ry + Math.sin(a) * 5, 3.5, 2.2, a, 0, TAU);
          ctx.stroke();
        }
      }
      break;
    }
    case "swirl": {
      const x = atX(fx, cam);
      const y = atY(fx, cam);
      ctx.globalAlpha = Math.sin(t * Math.PI);
      for (let k = 0; k < 10; k += 1) {
        const a = (k / 10) * TAU + now / 160;
        const r = fx.radius * (fx.inward ? 1 - t * 0.8 : 0.2 + t * 0.8);
        fillCircle(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.5, 2.2, k % 2 ? fx.color : fx.glow);
      }
      break;
    }
    case "meteor": {
      const x1 = atX(fx, cam);
      const y1 = atY(fx, cam);
      const x0 = atX(fx.from, cam) + (fx.x - fx.from.x) * 0;
      const y0 = atY(fx.from, cam);
      const hx = x0 + (x1 - x0) * ease;
      const hy = y0 + (y1 - y0) * ease;
      ctx.globalAlpha = 1;
      strokePath([[x0 + (x1 - x0) * Math.max(0, ease - 0.35), y0 + (y1 - y0) * Math.max(0, ease - 0.35)], [hx, hy]], colorWithAlpha(fx.color, 0.6), 10);
      fillCircle(hx, hy, 9, fx.glow);
      fillCircle(hx, hy, 14, colorWithAlpha(fx.color, 0.5));
      break;
    }
    case "cracks": {
      const x = atX(fx, cam);
      const y = atY(fx, cam);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = Math.min(1, fade * 2);
      for (const arm of fx.arms) {
        const n = Math.max(2, Math.ceil(arm.length * Math.min(1, t * 3)));
        strokePath(arm.slice(0, n).map(([px, py]) => [x + px, y + py]), fx.color, 2.4);
      }
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = fade * 0.6;
      for (const arm of fx.arms) {
        const n = Math.max(2, Math.ceil(arm.length * Math.min(1, t * 3)));
        strokePath(arm.slice(0, n).map(([px, py]) => [x + px, y + py]), fx.glow, 1);
      }
      break;
    }
    case "slash": {
      const x = atX(fx, cam);
      const y = atY(fx, cam);
      ctx.globalAlpha = fade;
      ctx.strokeStyle = fx.glow;
      ctx.lineWidth = 4 * fade + 1;
      ctx.beginPath();
      ctx.arc(x, y, fx.size, fx.angle - 1.1 * ease, fx.angle + 1.1 * ease);
      ctx.stroke();
      ctx.strokeStyle = colorWithAlpha(fx.color, 0.6);
      ctx.lineWidth = 9 * fade;
      ctx.stroke();
      break;
    }
    case "hand": {
      const x = atX(fx, cam);
      const y = atY(fx, cam) - (1 - ease) * 30;
      ctx.globalAlpha = Math.sin(t * Math.PI) * 0.9;
      drawSpectralHand(x, y, fx.size * 1.2, fx.color, fx.glow, now);
      break;
    }
    case "wave": {
      const x = atX(fx, cam);
      const y = atY(fx, cam);
      const r = fx.radius * ease;
      ctx.globalAlpha = fade;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 6 * fade + 1;
      ctx.beginPath();
      if (fx.angle === null) ctx.ellipse(x, y, r, r * 0.5, 0, 0, TAU);
      else ctx.ellipse(x, y, r, r * 0.5, 0, fx.angle - fx.spread / 2, fx.angle + fx.spread / 2);
      ctx.stroke();
      ctx.strokeStyle = fx.glow;
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    }
    case "shards": {
      const x = atX(fx, cam);
      const y = atY(fx, cam);
      ctx.globalAlpha = fade;
      for (let k = 0; k < 7; k += 1) {
        const a = (k / 7) * TAU;
        const r = 6 + ease * 18;
        ctx.fillStyle = k % 2 ? fx.color : fx.glow;
        ctx.save();
        ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(9, 0);
        ctx.lineTo(0, 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case "tiles": {
      const alpha = Math.sin(Math.min(1, t * 1.3) * Math.PI);
      for (const tile of fx.tiles) {
        const [x, y] = tileRect(tile.tx, tile.ty, cam);
        let delay = 0;
        if (fx.origin) delay = Math.min(0.5, Math.hypot(tile.tx * TILE - fx.origin.x, tile.ty * TILE - fx.origin.y) / 900);
        const local = clamp((t - delay) / (1 - delay), 0, 1);
        if (local <= 0) continue;
        const a = alpha * Math.sin(local * Math.PI);
        drawAreaTile(fx.style, x, y, a, fx, now, tile.d);
      }
      break;
    }
    default:
      break;
  }
  ctx.globalAlpha = 1;
}

// One square of an area flashing by.
function drawAreaTile(style, x, y, a, fx, now, seed) {
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  ctx.globalAlpha = a;
  switch (style) {
    case "flames":
    case "fireball":
    case "meteor":
      ctx.fillStyle = colorWithAlpha(fx.color, 0.55);
      ctx.fillRect(x, y, TILE, TILE);
      if (typeof drawFlame === "function") {
        ctx.globalCompositeOperation = "lighter";
        drawFlame(cx + (seed - 0.5) * 12, cy + 12, 0.5 + seed * 0.4, now, seed * 30);
      }
      break;
    case "frost":
      ctx.fillStyle = colorWithAlpha("#cfeeff", 0.5);
      ctx.fillRect(x, y, TILE, TILE);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1;
      for (let k = 0; k < 3; k += 1) {
        const a = k * (Math.PI / 3) + seed;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(a) * 10, cy - Math.sin(a) * 10);
        ctx.lineTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10);
        ctx.stroke();
      }
      break;
    case "cloud":
    case "acid":
    case "insects":
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(softDot(fx.color), cx - 30, cy - 30, 60, 60);
      if (style === "insects") for (let k = 0; k < 5; k += 1) fillCircle(cx + Math.sin(now / 90 + k * 2 + seed * 9) * 12, cy + Math.cos(now / 70 + k * 3) * 9, 1.2, "#201810");
      break;
    case "darkness":
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(6,2,10,${0.8})`;
      ctx.fillRect(x, y, TILE, TILE);
      break;
    case "vines":
    case "web":
    case "spikes":
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = style === "web" ? 1 : 2;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 4);
      ctx.lineTo(x + TILE - 4, y + TILE - 4);
      ctx.moveTo(x + TILE - 4, y + 4);
      ctx.lineTo(x + 4, y + TILE - 4);
      ctx.stroke();
      break;
    case "storm":
    case "thunder":
    case "sound":
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
      break;
    case "radiant":
    case "holy":
      ctx.fillStyle = colorWithAlpha(fx.glow || "#fff2b0", 0.5);
      ctx.fillRect(x, y, TILE, TILE);
      break;
    case "pattern":
      ctx.fillStyle = `hsla(${(now / 6 + seed * 360) % 360}, 90%, 65%, 0.55)`;
      ctx.fillRect(x, y, TILE, TILE);
      break;
    case "water":
      ctx.fillStyle = colorWithAlpha("#4a90d8", 0.5);
      ctx.fillRect(x, y, TILE, TILE);
      break;
    case "quake":
      ctx.fillStyle = colorWithAlpha("#6a5030", 0.45);
      ctx.fillRect(x, y + Math.sin(now / 30 + seed * 9) * 2, TILE, TILE);
      break;
    case "wind":
      ctx.strokeStyle = colorWithAlpha("#e8f4ff", 0.8);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 9 + seed * 6, now / 100, now / 100 + 3);
      ctx.stroke();
      break;
    default:
      ctx.fillStyle = colorWithAlpha(fx.color, 0.45);
      ctx.fillRect(x, y, TILE, TILE);
      ctx.strokeStyle = fx.glow;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
  }
  ctx.globalCompositeOperation = "lighter";
}

// Lasting areas on the grid.
function drawSpellZones(cam, now) {
  const zones = combatState?.zones;
  if (!zones?.length) return;
  ctx.save();
  for (const zone of zones) {
    const style = zone.style || zone.ctx?.fx?.zone || zone.ctx?.fx?.area || "arcane";
    const fx = { color: zone.color || "#c9b38a", glow: zone.glow || "#ffffff" };
    for (const tile of zoneTilesList(zone)) {
      const [x, y] = tileRect(tile.tx, tile.ty, cam);
      const seed = ((tile.tx * 928371 + tile.ty * 1237) % 1000) / 1000;
      drawZoneTile(style, x, y, fx, now, seed, zone);
    }
    if (zone.anchor && style !== "darkness") {
      const ax = atX(zone.anchor, cam);
      const ay = atY(zone.anchor, cam) + 10;
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(ax, ay, zone.radius / GRID_FEET * TILE + TILE / 2, (zone.radius / GRID_FEET * TILE + TILE / 2) * 0.5, 0, 0, TAU);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawZoneTile(style, x, y, fx, now, seed, zone) {
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  const pulse = prefersReducedMotion ? 0.5 : 0.5 + Math.sin(now / 400 + seed * 6) * 0.5;
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  switch (style) {
    case "fog":
    case "cloud":
    case "acid":
    case "insects":
    case "poison":
      ctx.globalAlpha = 0.55 + pulse * 0.15;
      ctx.drawImage(softDot(fx.color), cx - 34 + Math.sin(now / 900 + seed * 9) * 4, cy - 34, 68, 68);
      if (style === "insects") for (let k = 0; k < 4; k += 1) fillCircle(cx + Math.sin(now / 90 + k * 2 + seed * 9) * 13, cy + Math.cos(now / 70 + k * 3) * 10, 1.2, "#201810");
      break;
    case "darkness":
      ctx.fillStyle = "rgba(4,1,8,0.88)";
      ctx.fillRect(x, y, TILE, TILE);
      break;
    case "web":
      ctx.strokeStyle = "rgba(235,235,225,0.75)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (let k = 0; k < 4; k += 1) {
        const a = (k / 4) * Math.PI + seed;
        ctx.moveTo(cx - Math.cos(a) * 20, cy - Math.sin(a) * 20);
        ctx.lineTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 8 + seed * 4, 0, TAU);
      ctx.stroke();
      break;
    case "vines":
    case "spikes":
    case "thorns":
      ctx.strokeStyle = colorWithAlpha(fx.color, 0.9);
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 3; k += 1) {
        const bx = x + 8 + ((seed * 7 + k * 0.37) % 1) * (TILE - 16);
        const by = y + TILE - 6;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + 6, by - 10, bx - 2, by - 16 - pulse * 3);
        ctx.stroke();
        if (style !== "vines") fillCircle(bx - 2, by - 16 - pulse * 3, 1.3, fx.glow);
      }
      break;
    case "flames":
    case "fire":
      ctx.fillStyle = colorWithAlpha(fx.color, 0.28);
      ctx.fillRect(x, y, TILE, TILE);
      ctx.globalCompositeOperation = "lighter";
      if (typeof drawFlame === "function") drawFlame(cx, cy + 12, 0.45 + seed * 0.2, now, seed * 40);
      break;
    case "ice":
    case "frost":
      ctx.fillStyle = "rgba(200,235,255,0.35)";
      ctx.fillRect(x, y, TILE, TILE);
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
      break;
    case "grease":
      ctx.fillStyle = "rgba(60,40,10,0.45)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 17, 12, seed, 0, TAU);
      ctx.fill();
      break;
    case "wall":
    case "force":
    case "stone":
      ctx.fillStyle = style === "stone" ? "rgba(110,100,90,0.92)" : colorWithAlpha(fx.color, 0.4 + pulse * 0.15);
      ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
      ctx.strokeStyle = style === "stone" ? "#3a3026" : fx.glow;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
      break;
    case "radiant":
    case "holy":
    case "glyph":
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = colorWithAlpha(fx.color, 0.16 + pulse * 0.12);
      ctx.fillRect(x, y, TILE, TILE);
      if (seed < 0.3) {
        ctx.fillStyle = colorWithAlpha(fx.glow, 0.6);
        ctx.font = `700 12px ${SERIF}`;
        ctx.textAlign = "center";
        ctx.fillText(FX_GLYPHS.rune[Math.floor(seed * 16) % 5], cx, cy + 4);
      }
      break;
    case "silence":
      ctx.fillStyle = "rgba(180,190,220,0.15)";
      ctx.fillRect(x, y, TILE, TILE);
      break;
    case "storm":
      ctx.fillStyle = "rgba(60,70,100,0.25)";
      ctx.fillRect(x, y, TILE, TILE);
      break;
    case "water":
      ctx.fillStyle = `rgba(60,120,200,${0.3 + pulse * 0.1})`;
      ctx.fillRect(x, y, TILE, TILE);
      break;
    case "pattern":
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `hsla(${(now / 8 + seed * 360) % 360}, 90%, 60%, 0.25)`;
      ctx.fillRect(x, y, TILE, TILE);
      break;
    case "wind":
      ctx.strokeStyle = "rgba(230,240,255,0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 8 + seed * 8, now / 150 + seed * 6, now / 150 + seed * 6 + 2.4);
      ctx.stroke();
      break;
    default:
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = colorWithAlpha(fx.color, 0.14 + pulse * 0.1);
      ctx.fillRect(x, y, TILE, TILE);
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
}

// Summoned allies: luminous figures, each by kind.
function drawSummons(cam, now) {
  for (const fighter of combatState?.fighters || []) {
    if (!fighter.ally || !fighterAlive(fighter) || fighter.ent.companion) continue;
    const ent = fighter.ent;
    const applied = beginActorFx(ent, atX(ent, cam), atY(ent, cam) + 14);
    const appear = ent.appear ? clamp((now - ent.appear) / 500, 0, 1) : 1;
    ctx.globalAlpha *= appear;
    drawSummonFigure(ent, atX(ent, cam), atY(ent, cam) + 12, 1, now);
    endActorFx(applied);
    ctx.globalAlpha = 1;
  }
}

function drawSummonFigure(ent, x, y, scale = 1, now = performance.now()) {
  if (ent.companion) {
    drawCompanionFigure(ent, x, y, scale, now);
    return;
  }
  const look = ent.look || SUMMON_LOOKS.spirit;
  const color = look.color;
  const glow = look.glow;
  const bob = prefersReducedMotion ? 0 : Math.sin(now / 300 + (ent.x || 0)) * 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 5, 0, 0, TAU);
  ctx.fill();
  const spectral = ["spirit", "weapon", "hand", "sphere", "celestial", "familiar"].includes(look.shape);
  if (spectral) ctx.globalCompositeOperation = "lighter";
  switch (look.shape) {
    case "beast":
    case "steed": {
      const body = look.shape === "steed" ? 1.3 : 1;
      fillEllipse(0, -14 + bob * 0.3, 14 * body, 8, color);
      fillEllipse(12 * body, -20 + bob * 0.3, 6, 5, color);
      fillPolygon(shade(color, -0.2), [10 * body, -24], [13 * body, -30], [15 * body, -24]);
      for (const lx of [-9, -3, 5, 10]) strokeLine(lx * body, -8, lx * body, 0, shade(color, -0.3), 2.5);
      strokeLine(-14 * body, -16, -20 * body, -22 + bob, color, 2);
      fillCircle(14 * body, -21, 1, glow);
      break;
    }
    case "weapon": {
      ctx.rotate(-0.6 + Math.sin(now / 400) * 0.1);
      const grad = ctx.createLinearGradient(0, -50, 0, -10);
      grad.addColorStop(0, glow);
      grad.addColorStop(1, color);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-3, -18 + bob);
      ctx.lineTo(0, -54 + bob);
      ctx.lineTo(3, -18 + bob);
      ctx.closePath();
      ctx.fill();
      strokeLine(-8, -18 + bob, 8, -18 + bob, color, 3);
      strokeLine(0, -18 + bob, 0, -8 + bob, color, 3);
      break;
    }
    case "hand":
      drawSpectralHand(0, -30 + bob, 1.4, color, glow, now);
      break;
    case "sphere": {
      const r = 14;
      const grad = ctx.createRadialGradient(0, -24 + bob, 2, 0, -24 + bob, r);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.4, glow);
      grad.addColorStop(1, colorWithAlpha(color, 0.2));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, -24 + bob, r, 0, TAU);
      ctx.fill();
      break;
    }
    case "elemental": {
      for (let k = 0; k < 5; k += 1) {
        const r = 12 - k * 2;
        fillCircle(Math.sin(now / 200 + k) * 3, -10 - k * 9 + bob, r, k % 2 ? color : shade(color, 0.2));
      }
      fillCircle(-3, -40 + bob, 1.6, glow);
      fillCircle(3, -40 + bob, 1.6, glow);
      break;
    }
    case "undead": {
      fillEllipse(0, -18, 8, 12, shade(color, -0.2));
      fillCircle(0, -34, 7, color);
      fillCircle(-2.5, -35, 1.4, glow);
      fillCircle(2.5, -35, 1.4, glow);
      strokeLine(-6, -22, -12, -14 + bob, color, 2.5);
      strokeLine(6, -22, 12, -14 - bob, color, 2.5);
      break;
    }
    case "construct": {
      ctx.fillStyle = color;
      ctx.fillRect(-9, -36, 18, 26);
      ctx.fillStyle = shade(color, -0.25);
      ctx.fillRect(-7, -46, 14, 10);
      fillCircle(-3, -41, 1.5, glow);
      fillCircle(3, -41, 1.5, glow);
      break;
    }
    case "fey":
    case "celestial":
    case "fiend":
    case "familiar":
    case "spirit":
    default: {
      const small = look.shape === "familiar" ? 0.6 : 1;
      ctx.globalAlpha *= 0.85;
      const grad = ctx.createLinearGradient(0, -48 * small, 0, 0);
      grad.addColorStop(0, glow);
      grad.addColorStop(1, colorWithAlpha(color, 0.1));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-10 * small, -4);
      ctx.quadraticCurveTo(-13 * small, -36 * small + bob, 0, -46 * small + bob);
      ctx.quadraticCurveTo(13 * small, -36 * small + bob, 10 * small, -4);
      ctx.quadraticCurveTo(0, -10, -10 * small, -4);
      ctx.fill();
      fillCircle(-3 * small, -36 * small + bob, 1.6, look.shape === "fiend" ? "#ffcc66" : "#ffffff");
      fillCircle(3 * small, -36 * small + bob, 1.6, look.shape === "fiend" ? "#ffcc66" : "#ffffff");
      if (look.shape === "celestial" || look.shape === "fey") {
        strokeLine(-6, -30 + bob, -20, -40 + bob, colorWithAlpha(glow, 0.7), 2);
        strokeLine(6, -30 + bob, 20, -40 + bob, colorWithAlpha(glow, 0.7), 2);
      }
      if (look.shape === "fiend") {
        fillPolygon(color, [-5, -44 + bob], [-8, -52 + bob], [-2, -45 + bob]);
        fillPolygon(color, [5, -44 + bob], [8, -52 + bob], [2, -45 + bob]);
      }
    }
  }
  ctx.restore();
}

function drawSpectralHand(x, y, size, color, glow, now) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.fillStyle = colorWithAlpha(color, 0.7);
  ctx.strokeStyle = glow;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 6, 8, 9, 0, 0, TAU);
  ctx.fill();
  for (let k = 0; k < 4; k += 1) {
    const fx = -6 + k * 4;
    ctx.beginPath();
    ctx.ellipse(fx, -6 - (k === 1 || k === 2 ? 3 : 0) + Math.sin(now / 200 + k) * 0.8, 1.8, 6, 0, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(-10, 4, 1.8, 5, -0.8, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// Little marks over creatures under a condition or a spell.
function drawStatusMarks(cam, now) {
  for (const fighter of combatState?.fighters || []) {
    if (!fighterAlive(fighter)) continue;
    const list = statusesOf(fighter.ent);
    const conc = fighter.hero && player.concentration;
    if (!list.length && !conc) continue;
    const ent = fighter.ent;
    const x = atX(ent, cam);
    const y = atY(ent, cam) - 56;
    const shown = list.slice(0, 5);
    const w = 13;
    let start = x - ((shown.length + (conc ? 1 : 0)) * w) / 2 + w / 2;
    ctx.save();
    ctx.font = `700 10px ${SERIF}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const status of shown) {
      ctx.fillStyle = "rgba(12,8,6,0.82)";
      ctx.beginPath();
      ctx.arc(start, y, 6, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = status.color;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = status.color;
      ctx.fillText(status.icon || "✦", start, y + 0.5);
      start += w;
    }
    if (conc) {
      ctx.fillStyle = "rgba(12,8,6,0.82)";
      ctx.beginPath();
      ctx.arc(start, y, 6, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#9ad8ff";
      ctx.stroke();
      ctx.fillStyle = "#9ad8ff";
      ctx.fillText("◎", start, y + 0.5);
    }
    ctx.restore();
    // Conditions shown on the body.
    if (hasCondition(ent, "restrained") || hasCondition(ent, "grappled")) {
      ctx.save();
      ctx.strokeStyle = "rgba(200,190,160,0.7)";
      ctx.lineWidth = 1.2;
      for (let k = 0; k < 3; k += 1) {
        ctx.beginPath();
        ctx.ellipse(x, atY(ent, cam) - 8 - k * 9, 11, 3.5, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (hasCondition(ent, "paralyzed") || hasCondition(ent, "stunned")) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let k = 0; k < 3; k += 1) {
        const a = now / 250 + (k * TAU) / 3;
        fillCircle(x + Math.cos(a) * 12, atY(ent, cam) - 44 + Math.sin(a) * 4, 1.8, hasCondition(ent, "stunned") ? "#f2d06b" : "#e0f06a");
      }
      ctx.restore();
    }
  }
}

// Spell projectiles: drawn by combat.js's projectile pass.
function drawSpellProjectile(proj) {
  const style = proj.style;
  ctx.globalCompositeOperation = "lighter";
  switch (style) {
    case "orb":
      fillCircle(0, 0, 16, colorWithAlpha(proj.color, 0.3));
      fillCircle(0, 0, 9, proj.color);
      fillCircle(-2, -2, 4, proj.glow);
      break;
    case "dart":
      fillPolygon(proj.glow, [-10, -2], [8, 0], [-10, 2]);
      fillCircle(0, 0, 6, colorWithAlpha(proj.color, 0.4));
      break;
    case "spear":
      strokeLine(-22, 0, 10, 0, proj.color, 3);
      fillPolygon(proj.glow, [10, -4], [18, 0], [10, 4]);
      break;
    case "shard":
      fillPolygon(proj.color, [-12, -3], [12, 0], [-12, 3]);
      fillPolygon(proj.glow, [-6, -1], [10, 0], [-6, 1]);
      break;
    case "rock":
      ctx.globalCompositeOperation = "source-over";
      fillCircle(0, 0, 7, proj.color || "#8f877a");
      fillCircle(-2, -2, 2.5, "#c9b98c");
      break;
    case "skull":
      fillCircle(0, 0, 10, colorWithAlpha(proj.color, 0.4));
      ctx.font = `700 14px ${SERIF}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = proj.glow;
      ctx.fillText("☠", 0, 0);
      break;
    case "note":
      ctx.font = `700 16px ${SERIF}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = proj.color;
      ctx.fillText("♪", 0, 0);
      break;
    case "arrow":
      strokeLine(-14, 0, 6, 0, proj.color, 2.5);
      fillPolygon(proj.glow, [6, -3], [12, 0], [6, 3]);
      break;
    default:
      fillCircle(0, 0, 11, colorWithAlpha(proj.color, 0.35));
      fillCircle(0, 0, 6, proj.color);
      fillCircle(0, 0, 3, proj.glow);
  }
}
