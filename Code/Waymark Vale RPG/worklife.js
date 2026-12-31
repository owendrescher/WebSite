"use strict";
// Work you can see. Townsfolk move their whole bodies through their trades: the smith
// raises the hammer and sparks fly when it lands, the sawyer leans into the stroke, the
// farmer hoes, sows, waters and reaps. What they do stays done: woodcutters fell trees,
// buck the trunks, haul the logs to the woodpile and plant a sapling that grows back;
// fields go from stubble to furrows to green to gold; finished goods pile up beside the
// anvil, the oven and the bench and are carried off over the day. All of it is kept in
// the save (worldMemory.life), so the world you come back to is the one you left.

// ---------------------------------------------------------------- Small helpers

function wlEase(t) {
  t = Math.max(0, Math.min(1, t));
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

function wlMix(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

// A blow: slow lift over [0, up], a fast fall to the strike at `hit`, then rest.
function wlLift(p, up = 0.5, hit = 0.62) {
  if (p < up) return wlEase(p / up);
  if (p < hit) return 1 - ((p - up) / (hit - up)) ** 2;
  return 0;
}

// Out and back over one cycle, eased at both ends.
function wlSwing(p) {
  return (1 - Math.cos(p * Math.PI * 2)) / 2;
}

// A straight handle from a hand at an angle; returns its far end.
function wlHaft(h, angle, len, color = "#6d4e30", width = 2, back = 3) {
  const cx = Math.cos(angle);
  const sy = Math.sin(angle);
  strokeLine(h.x - cx * back, h.y - sy * back, h.x + cx * len, h.y + sy * len, color, width);
  return { x: h.x + cx * len, y: h.y + sy * len };
}

function wlBlock(at, angle, w, h, color, ox = 0) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.fillRect(-w / 2 + ox, -h / 2, w, h);
  ctx.restore();
}

function wlAngle(a, b) {
  return Math.atan2(b.y - a.y, b.x - a.x);
}

const WL_MOTION = () => !prefersReducedMotion;

function wlSparks(x, y, count = 6, colors = ["#ffd77a", "#ff9a3c", "#fff0b8"]) {
  if (!WL_MOTION()) return;
  for (let i = 0; i < count; i += 1) {
    addParticle({ type: "spark", color: colors[i % colors.length], x: x + (Math.random() - 0.5) * 6, y, vx: (Math.random() - 0.5) * 170, vy: -50 - Math.random() * 120, gravity: 420, life: 0.28 + Math.random() * 0.22, size: 1.4 + Math.random() });
  }
}

function wlBits(x, y, color, count = 4, spread = 60, up = 70, size = 1.6, side = 0) {
  if (!WL_MOTION()) return;
  for (let i = 0; i < count; i += 1) {
    addParticle({ type: "ember", color, x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 4, vx: (Math.random() - 0.5) * spread + side * 40, vy: -up * (0.4 + Math.random() * 0.8), gravity: 360, life: 0.45 + Math.random() * 0.3, size });
  }
}

function wlLeaves(x, y, color, count = 3, side = 0) {
  if (!WL_MOTION()) return;
  for (let i = 0; i < count; i += 1) {
    addParticle({ type: "leaf", color, x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 40 + side * 30, vy: -20 - Math.random() * 30, gravity: 90, life: 0.9 + Math.random() * 0.6, seed: Math.random() * 6 });
  }
}

function wlPuff(x, y, color = "#d8d0c0", size = 7, alpha = 0.35, vy = -18) {
  if (!WL_MOTION()) return;
  addParticle({ type: "puff", color, x: x + (Math.random() - 0.5) * 6, y, vx: (Math.random() - 0.5) * 14, vy, life: 1 + Math.random() * 0.5, size, alpha });
}

// ---------------------------------------------------------------- Tools in the hand

const WL_IRON = "#6d7278";
const WL_STEEL = "#b9bec4";
const WL_WOOD = "#6d4e30";

function wlHammer(h, angle) {
  const end = wlHaft(h, angle, 9, WL_WOOD, 1.8);
  wlBlock(end, angle, 3.4, 7, WL_IRON);
}

function wlAxe(h, angle, len = 15) {
  const end = wlHaft(h, angle, len, WL_WOOD, 2);
  ctx.save();
  ctx.translate(end.x, end.y);
  ctx.rotate(angle);
  fillPolygon(WL_STEEL, -3, 0, 2, -1.2, 3.2, -6.5, -2.5, -4.5);
  ctx.restore();
}

function wlHoe(h, angle) {
  const end = wlHaft(h, angle, 17, WL_WOOD, 1.8, 8);
  ctx.save();
  ctx.translate(end.x, end.y);
  ctx.rotate(angle);
  ctx.fillStyle = WL_IRON;
  ctx.fillRect(-1, 0, 2.4, 6);
  ctx.restore();
}

function wlFork(h, angle) {
  const end = wlHaft(h, angle, 18, WL_WOOD, 1.8, 8);
  ctx.save();
  ctx.translate(end.x, end.y);
  ctx.rotate(angle);
  for (const o of [-2, 0, 2]) strokeLine(0, o, 6, o * 1.4, WL_IRON, 0.9);
  ctx.restore();
}

function wlScythe(h, angle) {
  const end = wlHaft(h, angle, 20, WL_WOOD, 1.8, 10);
  ctx.save();
  ctx.translate(end.x, end.y);
  ctx.rotate(angle);
  ctx.strokeStyle = WL_STEEL;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-4, 8, -13, 9);
  ctx.stroke();
  ctx.restore();
}

function wlShovel(h, angle) {
  const end = wlHaft(h, angle, 15, WL_WOOD, 1.8, 8);
  wlBlock(end, angle, 6, 5, WL_IRON, 2);
}

function wlSword(h, angle) {
  const end = wlHaft(h, angle, 16, "#cfd4da", 1.8, 2);
  wlBlock(h, angle + Math.PI / 2, 5, 1.4, "#8c6a3c");
  fillCircle(end.x, end.y, 0.6, "#e8edf2");
}

function wlCrate(x, y, w = 11, color = "#a07a46") {
  ctx.fillStyle = color;
  ctx.fillRect(x - w / 2, y - w / 2, w, w * 0.85);
  ctx.strokeStyle = "#6a4d2a";
  ctx.lineWidth = 0.8;
  ctx.strokeRect(x - w / 2 + 0.4, y - w / 2 + 0.4, w - 0.8, w * 0.85 - 0.8);
}

function wlSack(x, y, r = 5.5) {
  fillEllipse(x, y, r, r * 1.15, "#c9b183");
  strokeLine(x - r * 0.5, y - r * 0.9, x + r * 0.5, y - r * 0.9, "#8c7a52", 1);
}

function wlLog(x, y, len = 20, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = "#6b4a2c";
  ctx.fillRect(-len / 2, -2.6, len, 5.2);
  strokeLine(-len / 2, -1, len / 2, -1, "#4e3520", 0.7);
  fillEllipse(len / 2, 0, 1.6, 2.6, "#c9a56b");
  ctx.restore();
}

function wlBread(x, y) {
  fillEllipse(x, y, 4.2, 2.6, "#c9944a");
  strokeLine(x - 2, y - 1, x + 2, y - 1, "#e8c07a", 0.7);
}

// ---------------------------------------------------------------- Work in the body
// Each act is a loop. `pose(p)` places the hands (in arm lengths from the shoulder,
// forward = +x when seen side-on) and draws the tool; `beats` are the moments in the
// loop where the work lands, and `fx` makes them seen.

const WORK_ANIMS = {
  hammer: {
    period: 0.95,
    beats: [0.62],
    pose(p) {
      const lift = wlLift(p);
      const near = wlMix([0.85, 0.5], [0.05, -0.95], lift);
      const angle = 0.95 + (-2.35 - 0.95) * lift;
      return {
        near, far: [0.92, 0.55], lean: 0.05 + (1 - lift) * 0.1,
        tool(h) { wlHammer(h, angle); },
        farTool(f) {
          strokeLine(f.x, f.y, f.x + 8, f.y + 3, "#3a3d42", 1.2);
          const glow = Math.max(0.25, 1 - p * 0.6);
          strokeLine(f.x + 7, f.y + 3, f.x + 13, f.y + 3.5, `rgba(255,${130 + glow * 90},60,${0.6 + glow * 0.4})`, 2.2);
        },
      };
    },
    fx(npc, at) { wlSparks(at.x, at.y - 6, 7); },
  },
  quench: {
    period: 4,
    beats: [0.42, 0.52, 0.62],
    pose(p) {
      const dip = p < 0.35 ? 0 : p < 0.45 ? wlEase((p - 0.35) / 0.1) : p < 0.75 ? 1 : 1 - wlEase((p - 0.75) / 0.15);
      const near = wlMix([0.7, 0.2], [0.98, 0.75], dip);
      const glow = p < 0.4 ? 1 : Math.max(0, 1 - (p - 0.4) * 5);
      return {
        near, far: [near[0] - 0.12, near[1] + 0.05], lean: dip * 0.18,
        tool(h) {
          strokeLine(h.x, h.y, h.x + 9, h.y + 2, "#3a3d42", 1.3);
          strokeLine(h.x + 8, h.y + 2, h.x + 15, h.y + 3, glow > 0.05 ? `rgba(255,${120 + glow * 100},60,1)` : "#5c6066", 2.2);
        },
      };
    },
    fx(npc, at) { for (let i = 0; i < 2; i += 1) wlPuff(at.x, at.y - 10, "#e8e8e8", 8, 0.45, -30); },
  },
  shovel: {
    period: 1.8,
    beats: [0.62],
    pose(p) {
      const t = p < 0.45 ? 0 : p < 0.65 ? wlEase((p - 0.45) / 0.2) : 1 - wlEase((p - 0.65) / 0.35);
      const near = wlMix([0.85, 0.72], [0.9, 0.1], t);
      const far = wlMix([0.35, 0.55], [0.45, 0.15], t);
      return { near, far, lean: 0.2 - t * 0.12, squat: 0.08 * (1 - t), tool(h, f) { wlShovel(f, wlAngle(f, h) + 0.0); } };
    },
    fx(npc, at, prop) {
      if (prop) prop.flare = performance.now();
      wlBits(at.x, at.y - 6, "#ffb65a", 4, 40, 90, 1.4);
    },
  },
  saw: {
    period: 0.75,
    beats: [0.0, 0.5],
    pose(p) {
      const s = wlSwing(p);
      return {
        near: [0.55 + s * 0.45, 0.55], far: [0.98, 0.66], lean: 0.2 + s * 0.05,
        tool(h) {
          ctx.save();
          ctx.translate(h.x, h.y);
          ctx.rotate(0.32);
          ctx.fillStyle = WL_STEEL;
          ctx.fillRect(0, -1, 15, 3);
          ctx.fillStyle = "#8c6a3c";
          ctx.fillRect(-3, -2, 4, 4);
          ctx.restore();
        },
      };
    },
    fx(npc, at) { wlBits(at.x, at.y - 2, "#e0c08a", 2, 30, 20, 1.2); },
  },
  carry: {
    period: 3,
    beats: [0.5],
    pose(p) {
      const down = p < 0.35 ? 0 : p < 0.55 ? wlEase((p - 0.35) / 0.2) : p < 0.8 ? 1 - wlEase((p - 0.55) / 0.25) : 0;
      const near = wlMix([0.15, -0.25], [0.75, 0.9], down);
      const holding = p < 0.5;
      return {
        near, far: [near[0] - 0.15, near[1] - 0.05], squat: down * 0.22, lean: down * 0.25,
        overTool(h) { if (holding) wlCrate(h.x - 2, h.y - 5); },
      };
    },
    fx(npc, at) { wlPuff(at.x, at.y + 8, "#cbbd9a", 5, 0.3, -6); },
  },
  load: {
    period: 2.6,
    beats: [0.78],
    pose(p) {
      const down = p < 0.15 ? wlEase(p / 0.15) : p < 0.35 ? 1 : p < 0.55 ? 1 - wlEase((p - 0.35) / 0.2) : 0;
      const lift = p < 0.55 ? 0 : p < 0.78 ? wlEase((p - 0.55) / 0.23) : 1 - wlEase((p - 0.78) / 0.22);
      let near = wlMix([0.6, 0.25], [0.78, 0.95], down);
      near = wlMix(near, [1.0, -0.05], lift);
      const holding = p > 0.25 && p < 0.8;
      return {
        near, far: [near[0] - 0.12, near[1] + 0.04], squat: down * 0.25, lean: down * 0.28 + lift * 0.08,
        overTool(h) { if (holding) wlCrate(h.x + 1, h.y - 3); },
      };
    },
    fx(npc, at) { wlPuff(at.x, at.y + 6, "#cbbd9a", 5, 0.3, -6); },
  },
  sack: {
    period: 3,
    beats: [0.8],
    pose(p) {
      const down = p < 0.2 ? wlEase(p / 0.2) : p < 0.35 ? 1 : p < 0.55 ? 1 - wlEase((p - 0.35) / 0.2) : 0;
      const up = p < 0.35 ? 0 : p < 0.55 ? wlEase((p - 0.35) / 0.2) : p < 0.72 ? 1 : 0;
      const drop = p < 0.72 ? 0 : p < 0.82 ? wlEase((p - 0.72) / 0.1) : 1 - wlEase((p - 0.82) / 0.18);
      let near = wlMix([0.5, 0.5], [0.8, 0.95], down);
      near = wlMix(near, [0.15, -0.35], up);
      near = wlMix(near, [1.0, 0.35], drop);
      const holding = p > 0.28 && p < 0.82;
      return { near, far: [near[0] - 0.2, near[1] + 0.05], squat: down * 0.25, lean: down * 0.3 + drop * 0.12, overTool(h) { if (holding) wlSack(h.x - 1, h.y - 5); } };
    },
    fx(npc, at) { wlPuff(at.x, at.y, "#f0e8d8", 6, 0.45, -10); },
  },
  scrape: {
    period: 1.3,
    beats: [0.5],
    pose(p) {
      const t = p < 0.55 ? wlEase(p / 0.55) : 1 - wlEase((p - 0.55) / 0.45);
      const near = wlMix([0.6, 0.0], [1.0, 0.65], t);
      return { near, far: [near[0] - 0.05, near[1] + 0.08], lean: 0.22 + t * 0.08, tool(h) { strokeLine(h.x - 1, h.y + 1, h.x + 4, h.y + 4, WL_STEEL, 2.2); } };
    },
    fx(npc, at) { wlBits(at.x, at.y - 4, "#e2cfae", 3, 30, 25, 1.2); },
  },
  stir: {
    period: 2.2,
    beats: [0.25, 0.75],
    pose(p) {
      const a = p * Math.PI * 2;
      const near = [0.8 + Math.cos(a) * 0.18, 0.15 + Math.sin(a) * 0.1];
      return { near, far: [near[0] - 0.15, near[1] - 0.25], lean: 0.12, tool(h) { wlHaft(h, 1.25, 16, WL_WOOD, 2, 8); } };
    },
    fx(npc, at) { wlPuff(at.x, at.y - 14, "#cfd3b8", 6, 0.3, -20); },
  },
  fletch: {
    period: 2.4,
    beats: [0.5],
    pose(p) {
      const twist = Math.sin(p * Math.PI * 4) * 0.08;
      return {
        near: [0.72 + twist, 0.32], far: [0.5, 0.36], squat: 0.12, lean: 0.12,
        farTool(f) {
          strokeLine(f.x - 2, f.y, f.x + 14, f.y - 1, "#c9a56b", 1.2);
          fillPolygon("#8b9096", f.x + 14, f.y - 2.2, f.x + 17.5, f.y - 1, f.x + 14, f.y + 0.2);
          fillPolygon("#e8e0c8", f.x - 2, f.y - 0.4, f.x + 2.5, f.y - 3, f.x + 2.5, f.y + 0.4);
        },
      };
    },
    fx(npc, at) { wlLeaves(at.x, at.y - 6, "#efe9da", 1); },
  },
  aim: {
    period: 3.2,
    beats: [0.7],
    pose(p) {
      const draw = p < 0.15 ? 0 : p < 0.55 ? wlEase((p - 0.15) / 0.4) : p < 0.7 ? 1 : 0;
      const near = p < 0.7 ? wlMix([0.85, -0.05], [0.15, -0.05], draw) : wlMix([0.05, -0.12], [0.85, -0.05], wlEase((p - 0.7) / 0.3));
      const loaded = p < 0.7;
      return {
        near, far: [1.0, -0.05],
        farTool(f, h) {
          ctx.strokeStyle = "#7a5a33";
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.arc(f.x - 6 - draw * 1.5, f.y, 12, -1.1, 1.1);
          ctx.stroke();
          const top = { x: f.x - 6 - draw * 1.5 + Math.cos(-1.1) * 12, y: f.y + Math.sin(-1.1) * 12 };
          const bottom = { x: top.x, y: f.y - Math.sin(-1.1) * 12 };
          const pull = loaded && h ? h : { x: top.x - 0.5, y: f.y };
          strokeLine(top.x, top.y, pull.x, pull.y, "#e8e0c8", 0.6);
          strokeLine(pull.x, pull.y, bottom.x, bottom.y, "#e8e0c8", 0.6);
          if (loaded && h) {
            strokeLine(h.x, h.y, f.x + 5, f.y, "#c9a56b", 1);
            fillPolygon("#8b9096", f.x + 5, f.y - 1.2, f.x + 8, f.y, f.x + 5, f.y + 1.2);
          }
        },
      };
    },
    fx(npc, at, prop, side) {
      if (!prop || prop.kind !== "target") return;
      (prop.flights ||= []).push({ fromX: npc.x + side * 14, fromY: npc.y - 18, t0: performance.now(), dur: 260 + Math.hypot(prop.x - npc.x, prop.y - npc.y) * 2.2 });
    },
  },
  bake: {
    period: 3.6,
    beats: [0.3, 0.85],
    pose(p) {
      const out = p < 0.3 ? wlEase(p / 0.3) : p < 0.45 ? 1 : p < 0.75 ? 1 - wlEase((p - 0.45) / 0.3) : 0;
      const near = [0.4 + out * 0.6, 0.35];
      const loaf = p > 0.45 && p < 0.88;
      return {
        near, far: [near[0] - 0.3, 0.4], lean: out * 0.15,
        tool(h) {
          const end = wlHaft(h, 0.05, 16, "#9a7448", 1.8, 8);
          fillEllipse(end.x + 3, end.y + 0.5, 5, 1.8, "#9a7448");
          if (loaf) wlBread(end.x + 3, end.y - 1.5);
        },
      };
    },
    fx(npc, at, prop, side, beat) {
      if (beat === 0 && prop) prop.flare = performance.now();
      else wlPuff(at.x, at.y - 14, "#f0e4d0", 5, 0.25, -14);
    },
  },
  sell: {
    period: 5,
    beats: [],
    pose(p) {
      const wave = p > 0.1 && p < 0.32 ? Math.sin((p - 0.1) / 0.22 * Math.PI) : 0;
      const near = wave > 0 ? [0.7, 0.35 - wave * 0.8 + Math.sin(p * 60) * 0.06 * wave] : [0.75, 0.55];
      return { near, far: [0.65, 0.6] };
    },
  },
  pick: {
    period: 2.6,
    beats: [0.45],
    pose(p) {
      const reach = p < 0.4 ? wlEase(p / 0.4) : p < 0.5 ? 1 : 1 - wlEase((p - 0.5) / 0.35);
      const near = wlMix([0.25, 0.55], [0.85, 1.0], reach);
      return {
        near, far: [-0.05, 0.7], squat: 0.18 + reach * 0.08, lean: 0.12 + reach * 0.2,
        farTool(f) {
          ctx.fillStyle = "#9c7a48";
          ctx.fillRect(f.x - 5, f.y, 10, 6);
          fillCircle(f.x - 2, f.y, 1.8, "#5f9050");
          fillCircle(f.x + 2, f.y - 0.5, 1.6, "#7fae5e");
        },
        overTool(h) { if (p > 0.45 && p < 0.8) fillCircle(h.x, h.y - 1, 1.8, "#5f9050"); },
      };
    },
    fx(npc, at) { wlLeaves(at.x, at.y + 6, "#6f9a4f", 2); },
  },
  water: {
    period: 3,
    beats: [0.25, 0.4, 0.55, 0.7],
    pose(p) {
      const tilt = p < 0.15 ? wlEase(p / 0.15) : p < 0.8 ? 1 : 1 - wlEase((p - 0.8) / 0.2);
      return {
        near: [0.75, 0.35], far: [0.55, 0.3], lean: 0.06 + tilt * 0.08,
        tool(h) {
          ctx.save();
          ctx.translate(h.x + 3, h.y + 2);
          ctx.rotate(tilt * 0.55);
          ctx.fillStyle = "#7c8188";
          ctx.fillRect(-4, -3, 9, 7);
          strokeLine(4, -1, 10, -4, "#7c8188", 1.5);
          ctx.restore();
        },
      };
    },
    fx(npc, at, prop, side) {
      if (!WL_MOTION()) return;
      for (let i = 0; i < 3; i += 1) addParticle({ type: "ember", color: "#9ccbe8", x: npc.x + side * 22, y: npc.y - 12, vx: side * (10 + Math.random() * 14), vy: 10, gravity: 340, life: 0.35, size: 1.1 });
    },
  },
  fork: {
    period: 2,
    beats: [0.6],
    pose(p) {
      const t = p < 0.4 ? 0 : p < 0.6 ? wlEase((p - 0.4) / 0.2) : 1 - wlEase((p - 0.6) / 0.4);
      const near = wlMix([0.95, 0.8], [0.6, -0.45], t);
      const far = wlMix([0.45, 0.6], [0.2, -0.2], t);
      return { near, far, lean: 0.22 - t * 0.2, squat: 0.06 * (1 - t), tool(h, f) { wlFork(f, wlAngle(f, h)); } };
    },
    fx(npc, at, prop, side) { wlLeaves(npc.x + side * 18, npc.y - 26, "#d8bc5a", 4, side); },
  },
  groom: {
    period: 1.2,
    beats: [],
    pose(p) {
      const s = wlSwing(p);
      return { near: [0.95, 0.25 + s * 0.35], far: [0.9, 0.15], lean: 0.08, tool(h) { strokeLine(h.x - 2, h.y + 2, h.x + 3, h.y + 2, "#5a3f27", 2.4); } };
    },
  },
  tend: {
    period: 3,
    beats: [0.6],
    pose(p) {
      const t = p < 0.45 ? wlEase(p / 0.45) : p < 0.65 ? 1 : 1 - wlEase((p - 0.65) / 0.35);
      return { near: wlMix([0.5, 0.45], [0.95, 0.55], t), far: [0.4, 0.5], squat: 0.12 + t * 0.12, lean: t * 0.15 };
    },
    fx(npc, at, prop, side) { wlBits(npc.x + side * 20, npc.y - 2, "#e8d26a", 3, 30, 20, 1); },
  },
  hoe: {
    period: 1.5,
    beats: [0.65],
    pose(p) {
      const lift = wlLift(p, 0.5, 0.65);
      const near = wlMix([0.95, 0.6], [0.3, -0.55], lift);
      const far = wlMix([0.55, 0.48], [0.0, -0.35], lift);
      return { near, far, lean: 0.24 - lift * 0.2, tool(h, f) { wlHoe(f, wlAngle(f, h)); } };
    },
    fx(npc, at, prop, side) {
      wlBits(npc.x + side * 22, npc.y + 10, "#6b4a2c", 4, 40, 60, 1.8, side * 0.3);
      wlPuff(npc.x + side * 22, npc.y + 12, "#b49a72", 6, 0.3, -6);
    },
  },
  sow: {
    period: 1.6,
    beats: [0.62],
    pose(p) {
      const t = p < 0.35 ? 0 : p < 0.62 ? wlEase((p - 0.35) / 0.27) : 1 - wlEase((p - 0.62) / 0.38);
      return {
        near: wlMix([0.2, 0.62], [1.0, 0.15], t), far: [0.1, 0.62], squat: 0.06, lean: 0.08,
        farTool(f) { fillEllipse(f.x, f.y + 3, 4, 4.6, "#d8c89a"); strokeLine(f.x - 2.5, f.y - 1, f.x + 2.5, f.y - 1, "#8c7a52", 1); },
      };
    },
    fx(npc, at, prop, side) {
      if (!WL_MOTION()) return;
      for (let i = 0; i < 5; i += 1) addParticle({ type: "ember", color: "#f0dc8a", x: npc.x + side * 14, y: npc.y - 18, vx: side * (30 + Math.random() * 50), vy: -20 - Math.random() * 20, gravity: 260, life: 0.5, size: 1 });
    },
  },
  harvest: {
    period: 1.8,
    beats: [0.6],
    pose(p) {
      const sweep = p < 0.45 ? 0 : p < 0.65 ? wlEase((p - 0.45) / 0.2) : 1 - wlEase((p - 0.65) / 0.35);
      const near = wlMix([-0.15, 0.3], [1.0, 0.55], sweep);
      const far = wlMix([-0.35, 0.1], [0.7, 0.42], sweep);
      return { near, far, lean: 0.1 + sweep * 0.12, tool(h, f) { wlScythe(h, wlAngle(f, h) + 0.25); } };
    },
    fx(npc, at, prop, side) {
      wlLeaves(npc.x + side * 22, npc.y - 4, "#d8bc5a", 4, side);
      wlPuff(npc.x + side * 20, npc.y + 6, "#e2d2a0", 6, 0.25, -10);
    },
  },
  spar: {
    period: 1.4,
    beats: [0.55],
    pose(p) {
      const lift = wlLift(p, 0.42, 0.55);
      const near = wlMix([1.0, 0.35], [0.2, -0.8], lift);
      return { near, far: [0.1, 0.55], lean: 0.18 - lift * 0.22, tool(h) { wlSword(h, -0.35 + (1 - lift) * 0.85 - lift * 1.6); } };
    },
    fx(npc, at) { wlBits(at.x, at.y - 18, "#c9a56b", 3, 50, 40, 1.4); },
  },
  ring: {
    period: 3,
    beats: [0.45],
    pose(p) {
      const t = p < 0.2 ? 0 : p < 0.45 ? wlEase((p - 0.2) / 0.25) : 1 - wlEase((p - 0.45) / 0.55);
      const near = wlMix([0.35, -1.0], [0.35, 0.15], t);
      return { near, far: [near[0] - 0.05, near[1] - 0.25], squat: t * 0.06, tool(h) { strokeLine(h.x, h.y - 26 - (1 - t) * 6, h.x, h.y + 4, "#d8d0c0", 1); } };
    },
    fx(npc, at, prop) { if (prop) prop.rang = performance.now(); },
  },
  pray: {
    period: 6,
    beats: [0.5],
    pose(p) {
      const breath = Math.sin(p * Math.PI * 2) * 0.03;
      return { near: [0.55, 0.18 + breath], far: [0.5, 0.2 + breath], squat: 0.28, lean: 0.14 };
    },
    fx(npc) {
      if (!WL_MOTION()) return;
      addParticle({ type: "mote", color: "#f4e2a0", x: npc.x + (Math.random() - 0.5) * 10, y: npc.y - 30, vx: 0, vy: -16, life: 1.6, size: 1.4 });
    },
  },
  write: {
    period: 1,
    beats: [],
    pose(p) {
      const s = Math.sin(p * Math.PI * 6) * 0.04;
      return {
        near: [0.72 + s, 0.42], far: [0.58, 0.5],
        farTool(f) { ctx.fillStyle = "#e8e0c8"; ctx.fillRect(f.x - 2, f.y - 1, 12, 5); strokeLine(f.x, f.y + 1, f.x + 8, f.y + 1, "#9a8a6a", 0.5); },
        tool(h) { strokeLine(h.x, h.y, h.x + 3, h.y - 5, "#f0ead8", 1); },
      };
    },
  },
  chop: {
    period: 1.6,
    beats: [0.62],
    pose(p) {
      const lift = wlLift(p);
      const near = wlMix([0.9, 0.55], [0.05, -1.05], lift);
      const far = wlMix([0.72, 0.5], [-0.05, -0.92], lift);
      return { near, far, lean: 0.18 - lift * 0.25, tool(h, f) { wlAxe(h, wlAngle(f, h), 13); } };
    },
    fx(npc, at, prop, side) {
      wlLeaves(at.x, at.y - 4, "#c9a56b", 3, side);
      wlBits(at.x, at.y - 2, "#e0c08a", 3, 70, 60, 1.6);
    },
  },
  fell: {
    period: 1.25,
    beats: [0.58],
    pose(p) {
      const back = p < 0.45 ? wlEase(p / 0.45) : 1;
      const swing = p < 0.45 ? 0 : p < 0.6 ? wlEase((p - 0.45) / 0.15) : 1 - wlEase((p - 0.6) / 0.4);
      const near = wlMix(wlMix([0.6, 0.3], [-0.3, 0.15], back * (1 - swing)), [1.0, 0.32], swing);
      const far = [near[0] - 0.18, near[1] + 0.05];
      return { near, far, lean: -0.08 * back * (1 - swing) + swing * 0.16, tool(h, f) { wlAxe(h, wlAngle(f, h) + 0.15, 14); } };
    },
    fx(npc, at, prop, side) {
      wlBits(at.x - side * 10, at.y + 4, "#e0c08a", 4, 60, 50, 1.6, -side);
      wlLeaves(at.x, at.y - 46, "#5f8a48", 2);
      wlShakeTree(at.x, at.y);
    },
  },
  buck: null,
  stack: {
    period: 2,
    beats: [0.45],
    pose(p) {
      const down = p < 0.45 ? wlEase(p / 0.45) : 1 - wlEase((p - 0.45) / 0.55);
      const holding = p < 0.45;
      const near = wlMix([0.2, -0.3], [0.9, 0.85], down);
      return { near, far: [near[0] - 0.15, near[1] + 0.02], squat: down * 0.25, lean: down * 0.3, overTool(h) { if (holding) wlLog(h.x - 3, h.y - 3, 22, 0.05); } };
    },
    fx(npc, at) { wlPuff(at.x, at.y + 6, "#b49a72", 6, 0.3, -6); },
  },
  plant: {
    period: 1.4,
    beats: [0.5],
    pose(p) {
      const pat = Math.abs(Math.sin(p * Math.PI * 2));
      return {
        near: [0.85, 0.95 - pat * 0.2], far: [0.7, 0.95], squat: 0.34, lean: 0.32,
        overTool(h) { strokeLine(h.x + 3, h.y + 2, h.x + 3, h.y - 8, "#6b4a2c", 1.2); fillCircle(h.x + 1.5, h.y - 8, 1.8, "#6fa24f"); fillCircle(h.x + 4.5, h.y - 7, 1.6, "#7fb85a"); },
      };
    },
    fx(npc, at) { wlBits(at.x, at.y + 10, "#5b3f28", 2, 20, 20, 1.6); },
  },
  feed: {
    period: 1.8,
    beats: [0.62],
    pose(p) {
      const t = p < 0.35 ? 0 : p < 0.62 ? wlEase((p - 0.35) / 0.27) : 1 - wlEase((p - 0.62) / 0.38);
      return {
        near: wlMix([0.5, 0.4], [1.0, 0.05], t), far: [0.45, 0.45], lean: 0.05,
        farTool(f) { fillEllipse(f.x, f.y + 2, 5, 2.4, "#9c7a48"); fillEllipse(f.x, f.y + 0.8, 4, 1.2, "#e8d26a"); },
      };
    },
    fx(npc, at, prop, side) {
      if (!WL_MOTION()) return;
      for (let i = 0; i < 6; i += 1) addParticle({ type: "ember", color: "#e8d26a", x: npc.x + side * 14, y: npc.y - 16, vx: side * (20 + Math.random() * 60), vy: -10 - Math.random() * 20, gravity: 300, life: 0.45, size: 1 });
    },
  },
  wash: {
    period: 4,
    beats: [],
    pose(p) {
      const up = 0.5 + Math.sin(p * Math.PI * 2) * 0.15;
      return { near: [0.7, -0.7 * up - 0.3], far: [0.45, -0.7 * up - 0.25], tool(h, f) { ctx.fillStyle = "#ebe4d2"; ctx.fillRect(Math.min(h.x, f.x) - 1, Math.min(h.y, f.y), Math.abs(h.x - f.x) + 3, 13); } };
    },
  },
  shape: {
    period: 0.9,
    beats: [],
    pose(p) {
      const j = Math.sin(p * Math.PI * 2) * 0.03;
      return {
        near: [0.85 + j, 0.55], far: [0.72 - j, 0.6], squat: 0.28, lean: 0.18,
        tool(h) { fillEllipse(h.x + 3, h.y + 2, 4.2, 5, "#b0745a"); fillEllipse(h.x + 3, h.y - 2.4, 2.6, 1, "#7e5040"); },
      };
    },
  },
  eat: {
    period: 4,
    beats: [],
    pose(p) {
      const up = p > 0.25 && p < 0.5 ? Math.sin((p - 0.25) / 0.25 * Math.PI) : 0;
      const near = wlMix([0.45, 0.42], [0.35, -0.45], up);
      return { near, far: [0.35, 0.55], keepProp: false, overTool(h) { wlBread(h.x + 1, h.y - 1); } };
    },
  },
  chat: {
    period: 3.5,
    beats: [],
    pose(p) {
      const a = p * Math.PI * 2;
      return { near: [0.6 + Math.sin(a) * 0.12, 0.2 + Math.cos(a * 2) * 0.18], far: p > 0.5 ? [0.55, 0.3 + Math.sin(a * 3) * 0.1] : [0.2, 0.9] };
    },
  },
  rest: {
    period: 4,
    beats: [],
    pose(p) {
      const b = Math.sin(p * Math.PI * 2) * 0.05;
      return { near: [0.85, 0.28 + b], far: [0.75, 0.34 - b], squat: 0.36, lean: 0.1 };
    },
  },
  sit: {
    period: 5,
    beats: [],
    pose() { return { near: [0.5, 0.7], far: [0.45, 0.72], squat: 0.32 }; },
  },
};
WORK_ANIMS.buck = WORK_ANIMS.chop;

Object.assign(ACTS, {
  fell: { label: "Felling a tree", say: ["Timber!", "Stand clear of that one.", "Good straight trunk, this."] },
  buck: { label: "Bucking the trunk into logs", say: ["Logs for the woodpile.", "Mind the saw."] },
  stack: { label: "Stacking logs", say: ["That's the stack topped up."] },
  plant: { label: "Planting a sapling", say: ["One down, one planted.", "It'll be a tree again before you know it."] },
  sow: { label: "Sowing seed", say: ["Thin and even.", "Crows had better keep off."] },
  water: { label: "Watering", say: ["Thirsty work.", "Dry week."] },
});

// ---------------------------------------------------------------- Where the work lands

function wlFacingVector(npc) {
  return directionVectors[npc.facing] || directionVectors.down;
}

function wlTownPropAt(town, tx, ty) {
  if (!town) return null;
  if (!town.propIndex) {
    town.propIndex = new Map();
    for (const prop of town.props) town.propIndex.set(tileKey(prop.tx, prop.ty), prop);
  }
  return town.propIndex.get(tileKey(tx, ty)) || null;
}

function wlChunkPropAt(tx, ty) {
  const chunk = chunks.get(chunkKey(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES)));
  if (!chunk) return null;
  return (chunk.lifeProps || []).find((prop) => prop.tx === tx && prop.ty === ty) || null;
}

// The tile someone is working on, and the thing there if any.
function wlWorkTarget(npc) {
  if (npc.task?.at) return { x: npc.task.at.x, y: npc.task.at.y, prop: npc.task.prop || null };
  const v = wlFacingVector(npc);
  const tx = Math.floor(npc.x / TILE) + v.x;
  const ty = Math.floor(npc.y / TILE) + v.y;
  const prop = npc.workProp && npc.workProp.tx === tx && npc.workProp.ty === ty ? npc.workProp
    : (wlTownPropAt(npc.life?.town, tx, ty) || wlChunkPropAt(tx, ty));
  npc.workProp = prop;
  const c = tileCenter(tx, ty);
  return { x: c.x, y: c.y + 4, prop };
}

// ---------------------------------------------------------------- Poses for drawing

function npcAnimClock(npc, now) {
  if (npc.life && npc.workT !== undefined && npc.workT !== null) return npc.workT;
  return now / 1000 + ((npc.hashCache || 0) % 1000) / 137;
}

function npcPoseFor(npc, now) {
  if (npc.inCombat || npc.knockedOut) return null;
  if (npc.carrying && (npc.moving || !npc.act)) return wlCarryPose(npc.carrying);
  if (npc.moving && npc.goal?.act === "carry" && npc.life?.role === "Laborer") return wlCarryPose("crate");
  if (!npc.act || npc.moving || npc === activeNpc) return null;
  const anim = WORK_ANIMS[npc.act];
  if (!anim) return null;
  const t = npcAnimClock(npc, now);
  const p = (t / anim.period) % 1;
  const pose = anim.pose(p, npc, t);
  // Beats: when the blow lands, something happens where it lands.
  if (anim.beats?.length && anim.fx && renderState.frame !== npc.beatFrame) {
    npc.beatFrame = renderState.frame;
    const cycles = t / anim.period;
    npc.beatSeen ||= {};
    anim.beats.forEach((beat, index) => {
      const n = Math.floor(cycles - beat);
      const last = npc.beatSeen[index];
      npc.beatSeen[index] = n;
      if (last === undefined || n === last || n < 0 || n - last > 2) return;
      const target = wlWorkTarget(npc);
      const side = npc.facing === "left" ? -1 : 1;
      anim.fx(npc, target, target.prop, side, index);
      if (target.prop) target.prop.worked = performance.now();
    });
  }
  return pose;
}

function wlCarryPose(kind) {
  return {
    near: [0.18, -0.32], far: [0.02, -0.28],
    overTool(h) {
      if (kind === "logs") {
        wlLog(h.x - 4, h.y - 4, 26, -0.08);
        wlLog(h.x - 2, h.y - 8, 22, -0.05);
      } else if (kind === "sack") wlSack(h.x - 2, h.y - 6);
      else if (kind === "sheaf") {
        for (let i = -2; i <= 2; i += 1) strokeLine(h.x - 2, h.y, h.x - 6 + i * 2, h.y - 14, "#d8bc5a", 1.2);
      } else wlCrate(h.x - 2, h.y - 6);
    },
  };
}

// ---------------------------------------------------------------- What's kept

function lifeMemory() {
  const mem = (worldMemory.life ||= {});
  mem.trees ||= {};
  mem.crops ||= {};
  mem.stock ||= {};
  return mem;
}

// Things that pile up, how fast, and how fast they're carried off (in game minutes).
const PROP_STOCK = {
  anvil: { every: 16, max: 4, decay: 240 },
  sawhorse: { every: 14, max: 4, decay: 300 },
  lumber: { every: 0, max: 5, decay: 420 },
  woodpile: { every: 9, max: 6, decay: 300 },
  barrels: { every: 24, max: 2, decay: 720 },
  wheel: { every: 15, max: 5, decay: 200 },
  rack: { every: 20, max: 3, decay: 420 },
  bench: { every: 12, max: 6, decay: 240 },
  target: { every: 0, max: 6, decay: 90 },
  oven: { every: 12, max: 6, decay: 70 },
  sacks: { every: 12, max: 4, decay: 240 },
  cart: { every: 9, max: 4, decay: 150 },
  crates: { every: 14, max: 3, decay: 300 },
  trough: { every: 6, max: 3, decay: 160 },
  hay: { every: 0, max: 4, decay: 360 },
  herbs: { every: 10, max: 4, decay: 150 },
  coop: { every: 4, max: 3, decay: 25 },
  washline: { every: 8, max: 4, decay: 300 },
};

function propStock(prop) {
  const spec = PROP_STOCK[prop.kind];
  if (!spec) return 0;
  const mem = lifeMemory();
  const rec = mem.stock[prop.id];
  if (!rec) return 0;
  // A record left by something else that once had this id (the town was re-laid).
  if (rec[2] && rec[2] !== prop.kind) {
    delete mem.stock[prop.id];
    return 0;
  }
  const now = worldMinutes();
  if (spec.decay && rec[0] > 0) {
    const gone = Math.floor((now - rec[1]) / spec.decay);
    if (gone > 0) {
      rec[0] = Math.max(0, rec[0] - gone);
      rec[1] += gone * spec.decay;
    }
  }
  if (rec[0] <= 0 && now - rec[1] > 1440) delete mem.stock[prop.id];
  return rec[0] || 0;
}

function addPropStock(prop, amount = 1) {
  const spec = PROP_STOCK[prop.kind];
  if (!spec) return;
  const have = propStock(prop);
  const mem = lifeMemory();
  const rec = mem.stock[prop.id] || [0, worldMinutes()];
  rec[0] = Math.max(0, Math.min(spec.max, have + amount));
  rec[2] = prop.kind;
  if (have <= 0 || amount > 0) rec[1] = worldMinutes();
  mem.stock[prop.id] = rec;
}

// ---------------------------------------------------------------- Trees that fall and grow

const FELLABLE = new Set(["tree", "pine", "snowpine", "autumn", "jungle", "palm", "acacia"]);
const SAPLING_YOUNG = 300;  // game minutes from planting to a young tree
const SAPLING_FULL = 960;   // and to a full one again
const STUMP_REPLANT = 1440; // an untended stump gets a sapling after a day
const treeShakes = new Map();
let treeTerrainStamp = null;

function wlTileTerrain(tx, ty) {
  const chunk = chunks.get(chunkKey(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES)));
  if (!chunk) return null;
  return chunk.tiles[ty - Math.floor(ty / CHUNK_TILES) * CHUNK_TILES]?.[tx - Math.floor(tx / CHUNK_TILES) * CHUNK_TILES] ?? null;
}

// Where a tree record stands now: logs, stump, seedling, young, or grown back (null).
function treeStage(rec, now = worldMinutes()) {
  if (rec.demoAge !== undefined) now = rec.at + rec.demoAge;
  if (rec.s === "logs") return "logs";
  if (rec.s === "stump") return now - rec.at >= STUMP_REPLANT ? (now - rec.at - STUMP_REPLANT >= SAPLING_FULL ? null : now - rec.at - STUMP_REPLANT >= SAPLING_YOUNG ? "young" : "seedling") : "stump";
  const age = now - rec.at;
  if (age >= SAPLING_FULL) return null;
  return age >= SAPLING_YOUNG ? "young" : "seedling";
}

function treeGrowth(rec, now = worldMinutes()) {
  if (rec.demoAge !== undefined) now = rec.at + rec.demoAge;
  const planted = rec.s === "stump" ? rec.at + STUMP_REPLANT : rec.at;
  return clamp((now - planted) / SAPLING_FULL, 0, 1);
}

function setTileTerrain(tx, ty, terrain) {
  const cx = Math.floor(tx / CHUNK_TILES);
  const cy = Math.floor(ty / CHUNK_TILES);
  const lx = tx - cx * CHUNK_TILES;
  const ly = ty - cy * CHUNK_TILES;
  const record = chunkTerrain.get(chunkKey(cx, cy));
  if (record?.tiles[ly]) record.tiles[ly][lx] = terrain;
  const chunk = chunks.get(chunkKey(cx, cy));
  if (chunk?.tiles[ly]) chunk.tiles[ly][lx] = terrain;
  // Only neighbours whose painted margin reaches this tile need painting again.
  const pad = (typeof TERRAIN_PAD === "number" ? TERRAIN_PAD : 2) + 1;
  const near = (l, o) => o === 0 || (o < 0 ? l < pad : l >= CHUNK_TILES - pad);
  for (let oy = -1; oy <= 1; oy += 1) for (let ox = -1; ox <= 1; ox += 1) {
    const other = chunks.get(chunkKey(cx + ox, cy + oy));
    if (!other || !near(lx, ox) || !near(ly, oy)) continue;
    if (ox === 0 && oy === 0) other.visuals = null;
    if (typeof releaseBake === "function") releaseBake(other);
    other.lifeGrid = null;
  }
}

// Make a freshly generated stretch of land match what's been cut and grown.
function applyTreeMemory(record, cx, cy) {
  record.treeMem = worldMemory;
  const mem = lifeMemory();
  const now = worldMinutes();
  // Undo anything a different save had cut.
  for (const [key, original] of Object.entries(record.cutTiles || {})) {
    if (mem.trees[key]) continue;
    const [tx, ty] = key.split(",").map(Number);
    const row = record.tiles[ty - cy * CHUNK_TILES];
    if (row) row[tx - cx * CHUNK_TILES] = original;
    delete record.cutTiles[key];
  }
  for (const [key, rec] of Object.entries(mem.trees)) {
    const [tx, ty] = key.split(",").map(Number);
    if (Math.floor(tx / CHUNK_TILES) !== cx || Math.floor(ty / CHUNK_TILES) !== cy) continue;
    const row = record.tiles[ty - cy * CHUNK_TILES];
    if (!row) continue;
    const lx = tx - cx * CHUNK_TILES;
    if (!treeStage(rec, now)) {
      row[lx] = rec.t;
      delete mem.trees[key];
      continue;
    }
    record.cutTiles ||= {};
    if (!record.cutTiles[key]) record.cutTiles[key] = rec.t;
    row[lx] = rec.g;
  }
}

function wlTreeProp(key, rec) {
  const [tx, ty] = key.split(",").map(Number);
  const c = tileCenter(tx, ty);
  return { id: `tree:${key}`, kind: "treelife", key, tx, ty, x: c.x, y: c.y, solid: true, seed: hashString(key), tree: rec };
}

// Keep a chunk's stumps and saplings in its list of things to draw and walk round.
function syncTreeProps(chunk) {
  if (!chunk.lifeProps) return;
  const mem = lifeMemory();
  const now = worldMinutes();
  const keep = chunk.lifeProps.filter((prop) => prop.kind !== "treelife" || prop.demo);
  chunk.treeTiles = new Set();
  for (const [key, rec] of Object.entries(mem.trees)) {
    const [tx, ty] = key.split(",").map(Number);
    if (Math.floor(tx / CHUNK_TILES) !== chunk.cx || Math.floor(ty / CHUNK_TILES) !== chunk.cy) continue;
    const stage = treeStage(rec, now);
    if (!stage) continue;
    keep.push(wlTreeProp(key, rec));
    if (stage !== "seedling") chunk.treeTiles.add(key);
  }
  chunk.lifeProps = keep;
  chunk.lifeGrid = null;
}

function wlChunkOfTile(tx, ty) {
  return chunks.get(chunkKey(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES))) || null;
}

function cutTree(tx, ty, fallSide) {
  const terrain = wlTileTerrain(tx, ty);
  if (!FELLABLE.has(terrain)) return false;
  const key = tileKey(tx, ty);
  const c = tileCenter(tx, ty);
  const ground = (typeof clearedGroundAt === "function" && clearedGroundAt(c.x, c.y)) || "grass";
  const chunk = wlChunkOfTile(tx, ty);
  const grain = chunk?.grains?.[ty - chunk.cy * CHUNK_TILES]?.[tx - chunk.cx * CHUNK_TILES] || 0;
  lifeMemory().trees[key] = { s: "logs", at: worldMinutes(), t: terrain, g: ground, side: fallSide, grain };
  const record = chunkTerrain.get(chunkKey(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES)));
  if (record) (record.cutTiles ||= {})[key] = terrain;
  setTileTerrain(tx, ty, ground);
  if (chunk) {
    syncTreeProps(chunk);
    // The tree going over, for anyone watching.
    if (typeof treeSprite === "function") {
      chunk.lifeProps.push({ id: `fall:${key}`, kind: "felling", tx, ty, x: c.x, y: c.y, solid: false, sprite: treeSprite(terrain, grain), side: fallSide, start: performance.now(), seed: 1 });
    }
  }
  return true;
}

function setTreeState(key, s) {
  const rec = lifeMemory().trees[key];
  if (!rec) return;
  rec.s = s;
  rec.at = worldMinutes();
  const [tx, ty] = key.split(",").map(Number);
  const chunk = wlChunkOfTile(tx, ty);
  if (chunk) syncTreeProps(chunk);
}

// Saplings come of age; stumps nobody tends get replanted.
function growTrees() {
  const mem = lifeMemory();
  const now = worldMinutes();
  for (const [key, rec] of Object.entries(mem.trees)) {
    const stage = treeStage(rec, now);
    if (stage === rec.shown) continue;
    const [tx, ty] = key.split(",").map(Number);
    const chunk = wlChunkOfTile(tx, ty);
    if (!stage) {
      delete mem.trees[key];
      if (chunk) {
        const record = chunkTerrain.get(chunkKey(chunk.cx, chunk.cy));
        if (record?.cutTiles) delete record.cutTiles[key];
        setTileTerrain(tx, ty, rec.t);
        syncTreeProps(chunk);
      }
      continue;
    }
    rec.shown = stage;
    if (chunk) syncTreeProps(chunk);
  }
}

function wlShakeTree(x, y) {
  treeShakes.set(tileKeyFromWorld(x, y - 4), performance.now() + 420);
}

// ---------------------------------------------------------------- Fields through the seasons
// 0 stubble, 1 tilled, 2 sown, 3 sprouting, 4 green, 5 ripe.

const CROP_GROW = 330;   // game minutes per stage once sown
const CROP_WET = 0.55;   // watered crops grow this much faster
const CROP_FORGET = 2880;

function defaultCropStage(fence, tx, ty) {
  const day = Math.floor(worldMinutes() / 1440) + (hashString(fence.id) % 6);
  return [1, 2, 3, 4, 5, 5][day % 6];
}

function cropState(fence, tx, ty) {
  const mem = lifeMemory();
  const key = tileKey(tx, ty);
  const rec = mem.crops[key];
  const now = worldMinutes();
  if (!rec) return { stage: defaultCropStage(fence, tx, ty), wet: false };
  let [stage, at, wet] = rec;
  if (stage >= 2 && stage < 5) stage = Math.min(5, stage + Math.floor((now - at) / (CROP_GROW * (wet ? CROP_WET : 1))));
  if (now - at > CROP_FORGET && stage === 5) {
    delete mem.crops[key];
    return { stage: defaultCropStage(fence, tx, ty), wet: false };
  }
  return { stage, wet: !!wet && now - at < 480 };
}

function setCrop(tx, ty, stage, wet = 0) {
  lifeMemory().crops[tileKey(tx, ty)] = [stage, worldMinutes(), wet];
}

function wlFenceFor(field) {
  if (field.fence) return field.fence;
  const town = field.town;
  field.fence = town?.fences.find((f) => f.tiles && field.tiles.length && f.tiles.has(tileKey(field.tiles[0].tx, field.tiles[0].ty))) || null;
  return field.fence;
}

// ---------------------------------------------------------------- Jobs with a plan

let wlTaskSerial = 0;

function wlStandable(tx, ty) {
  const terrain = wlTileTerrain(tx, ty);
  if (!terrain || !terrainIsWalkable(terrain) || terrain === "shallow") return false;
  const chunk = wlChunkOfTile(tx, ty);
  if (!chunk || chunk.propTiles?.has(tileKey(tx, ty)) || chunk.treeTiles?.has(tileKey(tx, ty))) return false;
  return lifeTileCost(tx, ty) > 0;
}

function wlTaskGoal(npc, task) {
  return { key: `task:${task.id}`, x: task.stand.x, y: task.stand.y, act: task.act, face: task.face };
}

function wlNewTask(npc, fields) {
  return { id: ++wlTaskSerial, ...fields };
}

// A woodcutter's round: fell, buck, haul, plant.
function forestTask(npc) {
  const L = npc.life;
  const anchor = L.away || L.home;
  if (!anchor) return null;
  const mem = lifeMemory();
  const ax = Math.floor(anchor.x / TILE);
  const ay = Math.floor(anchor.y / TILE);
  // Don't strip the place bare: a few cuts at a time.
  let open = 0;
  for (const key of Object.keys(mem.trees)) {
    const [tx, ty] = key.split(",").map(Number);
    if (Math.abs(tx - ax) <= 14 && Math.abs(ty - ay) <= 14 && treeStage(mem.trees[key]) !== null && mem.trees[key].by === npc.id) open += 1;
  }
  if (open >= 3) return null;
  let best = null;
  const seed = (L.seed + wlTaskSerial * 7) >>> 0;
  for (let r = 2; r <= 12 && !(best && best.score < 120); r += 1) {
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const tx = ax + dx;
        const ty = ay + dy;
        if (!FELLABLE.has(wlTileTerrain(tx, ty)) || mem.trees[tileKey(tx, ty)]) continue;
        for (const side of [-1, 1]) {
          if (!wlStandable(tx + side, ty)) continue;
          // Fell it into a clearing, not across the next tree.
          let crowd = 0;
          for (const k of [1, 2]) {
            const fx = tx - side * k;
            if (FELLABLE.has(wlTileTerrain(fx, ty)) && !mem.trees[tileKey(fx, ty)]) crowd += 1;
          }
          const score = (hashString(`${tx},${ty}`) ^ seed) % 97 + crowd * 120;
          if (!best || score < best.score) best = { tx, ty, side, score };
        }
      }
    }
  }
  if (!best) return null;
  const stand = tileCenter(best.tx + best.side, best.ty);
  const at = tileCenter(best.tx, best.ty);
  return wlNewTask(npc, { type: "fell", tx: best.tx, ty: best.ty, stand, at: { x: at.x, y: at.y + 2 }, act: "fell", face: best.side < 0 ? "right" : "left", need: 13, side: best.side });
}

function wlNearestProp(town, kinds, x, y) {
  let best = null;
  let dist = Infinity;
  for (const prop of town?.props || []) {
    if (!kinds.includes(prop.kind) || !prop.work) continue;
    const d = Math.hypot(prop.x - x, prop.y - y);
    if (d < dist) {
      dist = d;
      best = prop;
    }
  }
  return best;
}

function nextForestTask(npc, done) {
  switch (done.type) {
    case "fell":
      return wlNewTask(npc, { ...done, type: "buck", act: "buck", need: 8 });
    case "buck": {
      const pile = wlNearestProp(npc.life.town, ["lumber", "woodpile"], done.stand.x, done.stand.y);
      npc.carrying = "logs";
      if (!pile) return wlNewTask(npc, { ...done, type: "plant", act: "plant", need: 5 });
      return wlNewTask(npc, { type: "haul", tx: done.tx, ty: done.ty, side: done.side, stand: { x: pile.work.x, y: pile.work.y }, at: { x: pile.x, y: pile.y + 4 }, prop: pile, act: "stack", face: pile.work.face, need: 2.2, back: done });
    }
    case "haul":
      return wlNewTask(npc, { ...done.back, type: "plant", act: "plant", need: 5 });
    default:
      return null;
  }
}

function finishForestTask(npc, task) {
  const key = tileKey(task.tx, task.ty);
  switch (task.type) {
    case "fell":
      // It goes over away from the axe.
      if (cutTree(task.tx, task.ty, -task.side)) {
        lifeMemory().trees[key].by = npc.id;
        if (gameMode === "world" && actorOnScreen(npc, camera()) && !(npc.speechTimer > 0)) {
          npc.speech = "Timber!";
          npc.speechTimer = 2.4;
        }
      }
      break;
    case "buck":
      setTreeState(key, "stump");
      break;
    case "haul":
      npc.carrying = null;
      if (task.prop) addPropStock(task.prop, 1);
      break;
    case "plant":
      npc.carrying = null;
      setTreeState(key, "sapling");
      break;
    default:
      break;
  }
}

// A farmer's round: whatever the field needs most, tile by tile.
function fieldTask(npc) {
  const L = npc.life;
  const field = L.town.fields[L.fieldIdx];
  if (!field) return null;
  field.town = L.town;
  const fence = wlFenceFor(field);
  if (!fence) return null;
  const claims = (field.claims ||= new Map());
  const tiles = field.tiles;
  const start = (L.seed + wlTaskSerial) % tiles.length;
  let pick = null;
  let rank = 9;
  for (let i = 0; i < tiles.length; i += 1) {
    const tile = tiles[(start + i) % tiles.length];
    const key = tileKey(tile.tx, tile.ty);
    const claim = claims.get(key);
    if (claim && claim !== npc.id) continue;
    const { stage, wet } = cropState(fence, tile.tx, tile.ty);
    const r = stage === 5 ? 0 : stage === 0 ? 1 : stage === 1 ? 2 : stage >= 2 && !wet ? 3 : 9;
    if (r < rank) {
      rank = r;
      pick = { tile, stage };
      if (r === 0) break;
    }
  }
  if (!pick) {
    const tile = tiles[start];
    pick = { tile, stage: -1 };
  }
  const { tile, stage } = pick;
  claims.set(tileKey(tile.tx, tile.ty), npc.id);
  const act = rank === 0 ? "harvest" : rank === 1 ? "hoe" : rank === 2 ? "sow" : rank === 3 ? "water" : "hoe";
  const need = { harvest: 5, hoe: 6, sow: 4, water: 3 }[act];
  const face = (tile.ty + tile.tx) % 2 ? "left" : "right";
  return wlNewTask(npc, { type: rank === 9 ? "weed" : act, tx: tile.tx, ty: tile.ty, stand: { x: tile.x, y: tile.y }, at: { x: tile.x, y: tile.y + 6 }, act, face, need, fence, field, stage });
}

function finishFieldTask(npc, task) {
  const { tx, ty, fence, field } = task;
  field?.claims?.delete(tileKey(tx, ty));
  if (!fence) return;
  const { stage } = cropState(fence, tx, ty);
  switch (task.type) {
    case "harvest":
      if (stage === 5) {
        setCrop(tx, ty, 0);
        npc.sheaves = (npc.sheaves || 0) + 1;
      }
      break;
    case "hoe":
      if (stage === 0) setCrop(tx, ty, 1);
      break;
    case "sow":
      if (stage === 1) setCrop(tx, ty, 2);
      break;
    case "water":
      if (stage >= 2 && stage < 5) setCrop(tx, ty, stage, 1);
      break;
    default:
      break;
  }
}

function wlTaskValid(npc, task) {
  if (!task) return false;
  if (task.type === "fell") return FELLABLE.has(wlTileTerrain(task.tx, task.ty)) && !lifeMemory().trees[tileKey(task.tx, task.ty)];
  if (task.type === "buck" || task.type === "plant") {
    const rec = lifeMemory().trees[tileKey(task.tx, task.ty)];
    return !!rec && (task.type === "buck" ? rec.s === "logs" : rec.s !== "sapling");
  }
  return true;
}

// Archers shoot from a few paces back.
function wlAimSpot(goal) {
  const tx = Math.floor(goal.x / TILE);
  const ty = Math.floor(goal.y / TILE);
  const v = directionVectors[goal.face] || directionVectors.right;
  for (const back of [4, 3, 2]) {
    let ok = true;
    for (let i = 1; i <= back && ok; i += 1) if (!wlStandable(tx - v.x * i, ty - v.y * i)) ok = false;
    if (ok) {
      const c = tileCenter(tx - v.x * back, ty - v.y * back);
      return { ...goal, key: `${goal.key}:aim`, x: c.x, y: c.y };
    }
  }
  return goal;
}

{
  const baseWorkGoal = workGoal;
  workGoal = function workGoalWithTasks(npc, m) {
    const L = npc.life;
    if (L.role === "Woodcutter" && (L.kind === "away" || L.kind === "forest")) {
      if (!wlTaskValid(npc, npc.task) || npc.task.kind !== "forest") {
        npc.task = forestTask(npc);
        if (npc.task) npc.task.kind = "forest";
      }
      if (npc.task) return wlTaskGoal(npc, npc.task);
      // Nothing left to fell nearby: split what's been brought in.
      const pile = wlNearestProp(L.town, ["woodpile", "lumber"], L.home?.x ?? 0, L.home?.y ?? 0);
      if (pile) return { key: `wood:${pile.id}`, x: pile.work.x, y: pile.work.y, act: "chop", face: pile.work.face };
      return baseWorkGoal(npc, m);
    }
    if (L.kind === "field") {
      if (!npc.task || npc.task.kind !== "field") {
        npc.task = fieldTask(npc);
        if (npc.task) npc.task.kind = "field";
      }
      if (npc.task) return wlTaskGoal(npc, npc.task);
    }
    const goal = baseWorkGoal(npc, m);
    if (goal?.act === "aim") return wlAimSpot(goal);
    return goal;
  };
}

// ---------------------------------------------------------------- The working day, ticked

function wlProduce(npc, delta) {
  const target = wlWorkTarget(npc);
  const prop = target.prop;
  if (!prop) return;
  prop.worked = performance.now();
  const spec = PROP_STOCK[prop.kind];
  if (!spec || !spec.every) return;
  npc.makeT = (npc.makeT || 0) + delta;
  prop.progress = Math.min(1, npc.makeT / spec.every);
  if (npc.makeT < spec.every) return;
  npc.makeT = 0;
  prop.progress = 0;
  addPropStock(prop, 1);
}

function wlTickWorker(npc, delta) {
  const goal = npc.goal;
  const atWork = npc.act && !npc.moving && goal && !goal.inside && Math.abs(npc.x - goal.x) < 2 && Math.abs(npc.y - goal.y) < 2;
  const key = atWork ? `${goal.key}:${npc.act}` : null;
  if (key !== npc.workKey) {
    npc.workKey = key;
    npc.workT = 0;
    npc.makeT = 0;
    npc.beatSeen = null;
  }
  if (!atWork) return;
  npc.workT += delta;
  const task = npc.task;
  if (task && goal.key === `task:${task.id}`) {
    if (npc.workT < task.need) return;
    if (task.kind === "forest") {
      finishForestTask(npc, task);
      const next = nextForestTask(npc, task);
      npc.task = next ? { ...next, kind: "forest" } : null;
    } else if (task.kind === "field") {
      finishFieldTask(npc, task);
      npc.task = null;
    }
    npc.goalTimer = 0;
    return;
  }
  // Archery: arrows gather in the target, and get pulled out again.
  if (npc.act === "aim") {
    const anim = WORK_ANIMS.aim;
    const shots = Math.floor(npc.workT / anim.period + 0.3);
    if (shots !== npc.shots) {
      npc.shots = shots;
      const target = wlTargetProp(npc);
      if (target) {
        if (propStock(target) >= 6) lifeMemory().stock[target.id] = [0, worldMinutes()];
        else addPropStock(target, 1);
      }
    }
    return;
  }
  wlProduce(npc, delta);
}

function wlTargetProp(npc) {
  const v = wlFacingVector(npc);
  for (let i = 1; i <= 5; i += 1) {
    const tx = Math.floor(npc.x / TILE) + v.x * i;
    const ty = Math.floor(npc.y / TILE) + v.y * i;
    const prop = wlTownPropAt(npc.life?.town, tx, ty);
    if (prop) return prop.kind === "target" ? prop : null;
  }
  return null;
}

let wlGrowTimer = 0;

{
  const baseUpdateTownLife = updateTownLife;
  updateTownLife = function updateTownLifeWithWork(delta) {
    baseUpdateTownLife(delta);
    for (const chunk of chunks.values()) {
      if (!chunk.lifeful) continue;
      for (const npc of chunk.npcs) if (npc.life) wlTickWorker(npc, delta);
    }
    wlGrowTimer -= delta;
    if (wlGrowTimer <= 0) {
      wlGrowTimer = 2;
      growTrees();
    }
  };

  // Freshly made land matches what's been cut.
  const baseTerrain = generateChunkTerrain;
  generateChunkTerrain = function generateChunkTerrainWithTrees(cx, cy) {
    const record = baseTerrain(cx, cy);
    if (record.treeMem !== worldMemory) applyTreeMemory(record, cx, cy);
    return record;
  };

  const baseGenerate = generateChunk;
  generateChunk = function generateChunkWithTrees(cx, cy) {
    const fresh = !chunks.has(chunkKey(cx, cy));
    const chunk = baseGenerate(cx, cy);
    if ((fresh || chunk.treeMem !== worldMemory) && chunk.lifeProps) {
      chunk.treeMem = worldMemory;
      syncTreeProps(chunk);
    }
    return chunk;
  };

  // Stumps, logs and young trees are in the way; seedlings aren't.
  const baseBlocked = isBlocked;
  isBlocked = function isBlockedWithTrees(x, y, options = {}) {
    if (baseBlocked(x, y, options)) return true;
    if (gameMode !== "world" && !options.world) return false;
    const chunk = chunks.get(chunkKey(worldToChunk(x), worldToChunk(y)));
    return !!chunk?.treeTiles?.has(tileKeyFromWorld(x, y));
  };

  const baseGrid = lifeGrid;
  lifeGrid = function lifeGridWithTrees(chunk) {
    if (chunk.lifeGrid) return chunk.lifeGrid;
    const grid = baseGrid(chunk);
    for (const key of chunk.treeTiles || []) {
      const [tx, ty] = key.split(",").map(Number);
      const lx = tx - chunk.cx * CHUNK_TILES;
      const ly = ty - chunk.cy * CHUNK_TILES;
      if (lx >= 0 && ly >= 0 && lx < CHUNK_TILES && ly < CHUNK_TILES) grid[ly * CHUNK_TILES + lx] = 0;
    }
    return grid;
  };

  // A tree being chopped shivers with each blow.
  const baseDrawTree = drawTree;
  drawTree = function drawTreeShaking(tree, cam, now) {
    const until = treeShakes.size ? treeShakes.get(tileKeyFromWorld(tree.x, tree.y - 4)) : 0;
    if (!until || until < performance.now()) {
      baseDrawTree(tree, cam, now);
      return;
    }
    const left = (until - performance.now()) / 420;
    ctx.save();
    const sx = atX(tree, cam);
    const sy = atY(tree, cam);
    ctx.translate(sx, sy);
    ctx.rotate(Math.sin(now / 28) * 0.035 * left);
    ctx.translate(-sx, -sy);
    baseDrawTree(tree, cam, now);
    ctx.restore();
  };

  // The old hand overlays give way to whole-body work.
  drawNpcActivity = function drawNpcActivityNone() {};
}

// ---------------------------------------------------------------- Drawing what's been done

function drawTreeLife(prop, cam, now) {
  const rec = prop.tree;
  const stage = treeStage(rec);
  const x = atX(prop, cam);
  const y = atY(prop, cam);
  const b = y + 14;
  if (!stage) return;
  if (stage === "logs" || stage === "stump") {
    groundShadow(x, b, 11);
    // Stump.
    ctx.fillStyle = "#5e4128";
    ctx.fillRect(x - 6, b - 9, 12, 9);
    fillEllipse(x, b - 9, 6, 2.6, "#c9a56b");
    ctx.strokeStyle = "#a07a46";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.ellipse(x, b - 9, 3.4, 1.4, 0, 0, TAU);
    ctx.stroke();
    if (stage === "logs") {
      const side = rec.side || 1;
      const fresh = (rec.demoAge ?? worldMinutes() - rec.at) < 60;
      // The trunk lies where it fell, branches and all.
      ctx.save();
      ctx.translate(x + side * 26, b - 4);
      groundShadow(0, 4, 26, 5);
      ctx.fillStyle = "#6b4a2c";
      ctx.fillRect(-24, -4, 48, 8);
      strokeLine(-24, -1.5, 24, -1.5, "#4e3520", 0.8);
      strokeLine(-20, 2, 20, 2, "#4e3520", 0.6);
      fillEllipse(-side * 24, 0, 2.4, 4, "#c9a56b");
      if (fresh) {
        for (let i = 0; i < 5; i += 1) fillCircle(side * (10 + i * 4), -6 + (i % 2) * 8, 5 - i * 0.4, i % 2 ? "#4f7a3c" : "#5f8a48");
      }
      ctx.restore();
    } else {
      for (let i = 0; i < 4; i += 1) fillCircle(x - 9 + ((prop.seed >>> (i * 3)) % 18), b - 1 - (i % 2), 1, "#d8b984");
    }
    return;
  }
  // A sapling growing back into a tree.
  const g = treeGrowth(rec);
  if (stage === "seedling") {
    fillEllipse(x, b - 1, 8, 3, "#4a3524");
    const h = 6 + g * 30;
    strokeLine(x, b - 1, x, b - h, "#6b4a2c", 1.4);
    const sway = prefersReducedMotion ? 0 : Math.sin(now / 700 + prop.seed) * 1.2;
    for (let i = 0; i < 3 + Math.floor(g * 8); i += 1) {
      const ly = b - h + i * 2.2;
      fillEllipse(x + (i % 2 ? 3 : -3) + sway, ly, 2.6, 1.5, i % 2 ? "#6fa24f" : "#7fb85a", i % 2 ? 0.5 : -0.5);
    }
    return;
  }
  const sprite = typeof treeSprite === "function" ? treeSprite(rec.t, rec.grain || 0) : null;
  if (!sprite) return;
  const scale = 0.45 + g * 0.55;
  const base = atY(prop, cam) + TILE / 2 - 5;
  ctx.drawImage(sprite.canvas, x - sprite.ax * scale, base - sprite.ay * scale, sprite.w * scale, sprite.h * scale);
}

function drawFelling(prop, cam, now, chunk) {
  const elapsed = (now - prop.start) / 1000;
  const x = atX(prop, cam);
  const base = atY(prop, cam) + TILE / 2 - 5;
  const fall = Math.min(1, elapsed / 1.4);
  const angle = (prop.side || 1) * (Math.PI / 2) * fall * fall * fall;
  const fade = elapsed < 1.4 ? 1 : Math.max(0, 1 - (elapsed - 1.4) / 0.4);
  if (elapsed >= 1.4 && !prop.landed) {
    prop.landed = true;
    renderState.shake = Math.max(renderState.shake || 0, actorOnScreen(prop, cam) ? 2.5 : 0);
    for (let i = 0; i < 5; i += 1) wlPuff(prop.x + (prop.side || 1) * (10 + i * 10), prop.y + 10, "#c8b48c", 10, 0.4, -10);
    wlLeaves(prop.x + (prop.side || 1) * 30, prop.y, "#5f8a48", 6);
  }
  if (fade <= 0) {
    prop.gone = true;
    return;
  }
  const s = prop.sprite;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(x, base);
  ctx.rotate(angle);
  ctx.drawImage(s.canvas, -s.ax, -s.ay, s.w, s.h);
  ctx.restore();
  void chunk;
}

function drawFieldTile(stage, wet, x, y, tx, ty, now, hash) {
  // Soil first: worked ground is darker, wet ground darker still.
  if (stage >= 1 && stage <= 3) {
    ctx.fillStyle = wet ? "rgba(52,36,22,0.42)" : "rgba(80,56,32,0.32)";
    ctx.fillRect(x - TILE / 2 + 2, y - TILE / 2 + 2, TILE - 4, TILE - 4);
  }
  if (stage >= 1) {
    for (let r = -1; r <= 1; r += 1) {
      const fy = y + r * 11;
      strokeLine(x - 17, fy + 1.5, x + 17, fy + 1.5, "rgba(46,30,16,0.45)", 2);
      strokeLine(x - 17, fy - 0.5, x + 17, fy - 0.5, "rgba(150,118,80,0.35)", 1);
    }
  }
  const sway = prefersReducedMotion ? 0 : Math.sin(now / 700 + tx * 0.7 + ty * 0.3) * 1.2;
  if (stage === 0) {
    for (let i = 0; i < 7; i += 1) {
      const sx = x - 15 + ((hash >>> (i * 2)) % 30);
      const sy = y - 12 + (i * 5) % 24;
      strokeLine(sx, sy + 2, sx + 1, sy - 2, "#b89c60", 1);
    }
  } else if (stage === 2) {
    for (let r = -1; r <= 1; r += 1) for (let i = -2; i <= 2; i += 1) fillCircle(x + i * 7 + (r % 2) * 3, y + r * 11, 0.9, "#e0cf94");
  } else if (stage === 3) {
    for (let r = -1; r <= 1; r += 1) for (let i = -2; i <= 2; i += 1) {
      const sx = x + i * 7 + (r % 2) * 3;
      const sy = y + r * 11;
      strokeLine(sx, sy, sx - 1.5 + sway * 0.3, sy - 3.5, "#79b04f", 1.1);
      strokeLine(sx, sy, sx + 1.5 + sway * 0.3, sy - 3.5, "#8ec25e", 1.1);
    }
  } else if (stage >= 4) {
    const ripe = stage === 5;
    for (let r = -1; r <= 1; r += 1) for (let i = -1; i <= 1; i += 1) {
      const sx = x + i * 11 + (r % 2) * 3;
      const sy = y + r * 11 + 5;
      const top = ripe ? 15 : 11;
      strokeLine(sx, sy, sx + sway, sy - top, ripe ? "#b8a24a" : "#6d8a3a", 1.4);
      strokeLine(sx - 2, sy, sx - 3 + sway, sy - top + 4, ripe ? "#a8923e" : "#5f7e32", 1.1);
      if (ripe) fillEllipse(sx + sway, sy - top, 2, 3.4, "#e0c25a");
      else fillEllipse(sx + sway, sy - top + 1, 1.6, 2.6, "#7fa04a");
    }
  }
}

{
  drawFieldCrops = function drawFieldCropsByStage(fence, cam, now) {
    if (!fence.tiles) return;
    for (const key of fence.tiles) {
      const [tx, ty] = key.split(",").map(Number);
      const [left, top] = tileRect(tx, ty, cam);
      const x = left + TILE / 2;
      const y = top + TILE / 2;
      if (x < -TILE || y < -TILE || x > visibleWidth() + TILE || y > visibleHeight() + TILE) continue;
      const state = fence.demoStage ? { stage: fence.demoStage(tx, ty), wet: false } : cropState(fence, tx, ty);
      drawFieldTile(state.stage, state.wet, x, y, tx, ty, now, hashString(key));
    }
  };

  const baseDrawProp = drawLifeProp;
  drawLifeProp = function drawLifePropWithWork(prop, cam, now, detail = 2) {
    if (prop.kind === "treelife") {
      if (detail === 0) return;
      drawTreeLife(prop, cam, now);
      return;
    }
    if (prop.kind === "felling") {
      drawFelling(prop, cam, now);
      if (prop.gone) {
        const chunk = wlChunkOfTile(prop.tx, prop.ty);
        if (chunk) chunk.lifeProps = chunk.lifeProps.filter((other) => other !== prop);
      }
      return;
    }
    baseDrawProp(prop, cam, now, detail);
    if (detail > 0) drawPropWork(prop, cam, now);
  };
}

function propBusy(prop, ms = 1600) {
  return prop.worked && performance.now() - prop.worked < ms;
}

// What's been made, and what's going on, at each kind of workplace.
function drawPropWork(prop, cam, now) {
  const x = atX(prop, cam);
  const y = atY(prop, cam);
  const b = y + 14;
  const n = prop.demoStock ?? propStock(prop);
  const busy = propBusy(prop);
  switch (prop.kind) {
    case "anvil": {
      if (busy) {
        // The hot iron on the face of the anvil.
        const glow = 0.6 + Math.sin(now / 90) * 0.2;
        strokeLine(x - 6, b - 20, x + 4, b - 20, `rgba(255,${150 + glow * 60},70,1)`, 2);
        renderState.frameLights.push({ x, y: b - 20, r: 40, color: "#ff9a4c", a: 0.35 * glow });
      }
      for (let i = 0; i < n; i += 1) {
        const lx = x + 15 + i * 3.5;
        if (i % 2) {
          strokeLine(lx, b, lx + 1, b - 15, "#a9b0b8", 2);
          strokeLine(lx - 2.5, b - 4, lx + 3, b - 4, "#5a3f27", 1.6);
        } else {
          ctx.strokeStyle = "#7c8188";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(lx, b - 4, 3, Math.PI * 0.15, Math.PI * 1.85);
          ctx.stroke();
        }
      }
      break;
    }
    case "coal": {
      const flare = prop.flare && now - prop.flare < 600 ? 1 - (now - prop.flare) / 600 : 0;
      if (flare > 0) {
        fillEllipse(x, b - 7, 12, 5, `rgba(255,150,60,${0.45 * flare})`);
        renderState.frameLights.push({ x, y: b - 6, r: 90, color: "#ff8a3c", a: 0.5 * flare });
      }
      if (busy && WL_MOTION() && Math.random() < 0.08) wlPuff(prop.x, prop.y - 8, "#4a4440", 6, 0.35, -26);
      break;
    }
    case "quench":
      if (busy && WL_MOTION() && Math.random() < 0.05) wlPuff(prop.x, prop.y - 10, "#e8e8e8", 6, 0.3, -24);
      break;
    case "sawhorse": {
      // The plank being cut, and the cut planks stacked alongside.
      const cut = prop.progress || 0;
      if (busy) {
        strokeLine(x - 3 + cut * 2, b - 17, x - 3 + cut * 2, b - 12, "#6a4d2a", 1);
        fillEllipse(x, b - 1, 6 + cut * 4, 1.6, "rgba(224,192,138,0.75)");
      }
      for (let i = 0; i < n; i += 1) {
        ctx.fillStyle = i % 2 ? "#c9a56b" : "#b8925c";
        ctx.fillRect(x - 15, b + 3 - i * 3, 30, 3);
      }
      break;
    }
    case "lumber":
    case "woodpile": {
      for (let i = 0; i < n; i += 1) {
        const row = Math.floor(i / 3);
        const col = i % 3;
        const lx = x - 10 + col * 9 + (row % 2) * 4;
        const ly = b - 18 - row * 6;
        ctx.fillStyle = "#6b4a2c";
        ctx.fillRect(lx - 4, ly - 2.5, 8, 5);
        fillEllipse(lx + 4, ly, 1.6, 2.5, "#c9a56b");
      }
      if (prop.kind === "woodpile" && busy) {
        // The chopping block with a round on it.
        ctx.fillStyle = "#5e4128";
        ctx.fillRect(x + 12, b - 7, 9, 7);
        fillEllipse(x + 16.5, b - 7, 4.5, 1.8, "#c9a56b");
      }
      break;
    }
    case "barrels":
      for (let i = 0; i < n; i += 1) {
        const bx = x - 4 + i * 9;
        fillEllipse(bx, b + 4, 5, 6.5, "#7a5230");
        ctx.fillStyle = "#332217";
        ctx.fillRect(bx - 5, b + 1, 10, 1.2);
        ctx.fillRect(bx - 5, b + 6, 10, 1.2);
      }
      break;
    case "wheel": {
      if (busy) {
        // The wheel spins, and the pot on it rises.
        const a = now / 80;
        strokeLine(x + Math.cos(a) * 8, b - 12 + Math.sin(a) * 2, x - Math.cos(a) * 8, b - 12 - Math.sin(a) * 2, "rgba(60,40,30,0.5)", 1);
        const h = 4 + (prop.progress || 0) * 6;
        fillEllipse(x, b - 14 - h / 2, 4.5, h / 2 + 1, "#b0745a");
      }
      for (let i = 0; i < n; i += 1) {
        const px = x - 14 + i * 6;
        fillEllipse(px, b + 2, 2.6, 3.4, i % 2 ? "#a86a50" : "#b98466");
        fillEllipse(px, b - 1.2, 1.6, 0.7, "#6e4636");
      }
      break;
    }
    case "rack": {
      // The hide on the frame goes from raw to scraped to tanned.
      const p = prop.progress || 0;
      const raw = [214, 160, 140];
      const tan = [176, 124, 76];
      const mix = raw.map((c, i) => Math.round(c + (tan[i] - c) * p));
      fillEllipse(x, b - 16, 9, 8, `rgb(${mix.join(",")})`);
      for (let i = 0; i < n; i += 1) {
        ctx.fillStyle = i % 2 ? "#8a5a34" : "#9a6a40";
        ctx.fillRect(x + 12, b - 3 - i * 3, 10, 3);
      }
      break;
    }
    case "vat":
      if (busy) {
        for (let i = 0; i < 3; i += 1) fillCircle(x - 5 + ((now / 120 + i * 7) % 10), b - 17 + Math.sin(now / 150 + i) * 0.8, 1.2, "rgba(220,210,160,0.6)");
        if (WL_MOTION() && Math.random() < 0.05) wlPuff(prop.x, prop.y - 6, "#cfd3b8", 6, 0.25, -18);
      }
      break;
    case "bench":
      for (let i = 0; i < Math.min(n, 6); i += 1) {
        const ax = x - 10 + i * 4;
        strokeLine(ax, b - 18, ax + 1, b - 30, "#c9a56b", 1);
        fillPolygon("#e8e0c8", ax + 1, b - 30, ax - 1, b - 27, ax + 3, b - 27);
      }
      break;
    case "target": {
      const nowT = performance.now();
      for (let i = 0; i < n; i += 1) {
        const ax = x - 4 + ((prop.seed >>> (i * 3)) % 9);
        const ay = b - 26 + ((prop.seed >>> (i * 4 + 1)) % 9);
        strokeLine(ax, ay, ax - 6, ay + 2, "#c9a56b", 1);
        fillPolygon("#e8e0c8", ax - 6, ay + 2, ax - 9, ay, ax - 9, ay + 4);
      }
      // Arrows on the way.
      prop.flights = (prop.flights || []).filter((f) => nowT - f.t0 < f.dur);
      for (const f of prop.flights) {
        const t = (nowT - f.t0) / f.dur;
        const archer = { x: f.fromX, y: f.fromY + 12 };
        const ax = atX(archer, cam);
        const ay = atY(archer, cam) - 12;
        const fx = ax + (x - ax) * t;
        const fy = ay + (y - 12 - ay) * t - Math.sin(t * Math.PI) * 10;
        const a = Math.atan2(y - 12 - ay, x - ax);
        strokeLine(fx - Math.cos(a) * 7, fy - Math.sin(a) * 7, fx, fy, "#c9a56b", 1.2);
      }
      break;
    }
    case "oven": {
      const flare = prop.flare && now - prop.flare < 900 ? 1 - (now - prop.flare) / 900 : 0;
      if (flare > 0) renderState.frameLights.push({ x, y: b - 10, r: 80, color: "#ff9a4c", a: 0.45 * flare });
      for (let i = 0; i < n; i += 1) wlBread(x - 12 + (i % 3) * 8, b + 4 - Math.floor(i / 3) * 3);
      if (busy && WL_MOTION() && Math.random() < 0.05) wlPuff(prop.x + 6, prop.y - 30, "#9a948c", 7, 0.3, -26);
      break;
    }
    case "sacks":
      for (let i = 0; i < n; i += 1) wlSack(x + 14 + (i % 2) * 7, b - 5 - Math.floor(i / 2) * 7, 4.6);
      break;
    case "cart":
      for (let i = 0; i < n; i += 1) {
        if (i % 2) wlSack(x - 8 + i * 5, b - 18, 4.2);
        else wlCrate(x - 8 + i * 5, b - 19, 8);
      }
      break;
    case "crates":
      for (let i = 0; i < n; i += 1) wlCrate(x + 16, b - 4 - i * 9, 9);
      break;
    case "trough":
      if (n > 0) fillEllipse(x, b - 9, 12, 2 + n * 0.5, "rgba(90,150,190,0.75)");
      break;
    case "hay":
      for (let i = 0; i < n; i += 1) {
        ctx.fillStyle = i % 2 ? "#d8bc5a" : "#c9ac4a";
        ctx.fillRect(x + 12 + (i % 2) * 4, b - 6 - Math.floor(i / 2) * 6, 10, 6);
        strokeLine(x + 12 + (i % 2) * 4, b - 3 - Math.floor(i / 2) * 6, x + 22 + (i % 2) * 4, b - 3 - Math.floor(i / 2) * 6, "#8c7a3a", 0.7);
      }
      break;
    case "herbs":
      // Picked bushes are thinner until they grow back.
      for (let i = 0; i < n; i += 1) fillCircle(x - 10 + i * 7, b - 6, 3.2, "rgba(110,88,60,0.55)");
      break;
    case "coop":
      for (let i = 0; i < n * 6; i += 1) fillCircle(x - 14 + ((prop.seed >>> (i % 16)) % 28), b + 8 + (i * 3) % 10, 0.9, "#e8d26a");
      break;
    case "washline": {
      const sway = prefersReducedMotion ? 0 : Math.sin(now / 600 + prop.seed) * 1.5;
      for (let i = 0; i < n; i += 1) {
        ctx.fillStyle = ["#ebe4d2", "#c9d6e0", "#e0c8c0", "#d8dcc0"][i % 4];
        ctx.fillRect(x - 16 + i * 8 + sway * 0.4, b - 26, 6, 10 + sway * 0.3);
      }
      break;
    }
    case "bell": {
      const rang = prop.rang && now - prop.rang < 2200 ? 1 - (now - prop.rang) / 2200 : 0;
      if (rang > 0) {
        ctx.strokeStyle = `rgba(240,220,150,${0.7 * rang})`;
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 2; i += 1) {
          const r = 10 + (1 - rang) * 26 + i * 8;
          ctx.beginPath();
          ctx.arc(x, b - 30, r, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        }
      }
      break;
    }
    case "beehive":
      if (WL_MOTION() && worldClock > 420 && worldClock < 1140) {
        for (let i = 0; i < 3; i += 1) {
          const a = now / 300 + i * 2.1 + prop.seed;
          fillCircle(x + Math.cos(a) * 12, b - 14 + Math.sin(a * 1.3) * 6, 0.9, "#2a2418");
        }
      }
      break;
    default:
      break;
  }
}
