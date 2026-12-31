"use strict";
// Handwork with weight to it. Whatever a worker moves is a real thing that was somewhere
// before they picked it up and is somewhere after they put it down: planks come off the
// lumber stack and go onto the sawhorse, sacks go from the mill's pile onto the cart,
// bales from the hay stack onto the wagon. A tree is felled with an axe whose blade bites
// the trunk where the notch is opening, then limbed, sawn into lengths, carried off a log
// at a time and its brush cleared by hand before a sapling goes in beside the stump.
//
// Bodies reach for real points. Poses here are built from where the hands must be on the
// ground (in the figure's own units, forward = +x, feet at 0), and the reach solver bends
// the body just enough to get them there. A worker can step in a little from the middle of
// their tile to stand where the work is (the nudge), which is only how they're drawn.

// ---------------------------------------------------------------- Bodies and reach

function hwFrame(npc) {
  const look = personLookForNpc(npc);
  const cached = npc.hwFrame;
  if (cached && cached.look === look) return cached;
  const plan = PERSON_PLANS[look.raceId] || PERSON_PLANS.human;
  const shape = BUILD_SHAPES[look.build] || BUILD_SHAPES.average;
  const geo = personGeometry(plan, look);
  npc.hwFrame = {
    look,
    A: plan.arm,
    sY: geo.top + 5 + (plan.slope || 0),
    scale: HEIGHT_SCALE[look.height] || 1,
    shF: plan.shoulder * shape.sh,
    handOut: Math.max(2, plan.armW * 0.56),
  };
  return npc.hwFrame;
}

// Bends to try, least effort first: a little squat, a lean from the hips.
const HW_BENDS = (() => {
  const list = [];
  for (const squat of [0, 0.08, 0.16, 0.24, 0.3]) for (const lean of [0, 0.12, 0.24, 0.36, 0.46]) list.push({ squat, lean, cost: squat * 1.3 + lean });
  return list.sort((a, b) => a.cost - b.cost);
})();

// A point on the ground frame, into the posed (bobbed, squatted, leaned) frame.
function hwInv(p, b) {
  const x = p[0];
  let y = p[1] - (b.bob || 0);
  y /= 1 - (b.squat || 0);
  const l = b.lean || 0;
  const c = Math.cos(l);
  const s = Math.sin(l);
  return [x * c + y * s, -x * s + y * c];
}

function hwBendFor(F, p, slack = 0.96) {
  for (const b of HW_BENDS) {
    const q = hwInv(p, b);
    if (Math.hypot(q[0], q[1] - F.sY) <= F.A * slack) return b;
  }
  return HW_BENDS[HW_BENDS.length - 1];
}

// Where to put a posed hand so it lands on ground point p, never past arm's length.
function hwHand(F, b, p, which) {
  const q = hwInv(p, b);
  const sx = which === "near" ? 0 : -1;
  let dx = q[0] - sx;
  let dy = q[1] - F.sY;
  const d = Math.hypot(dx, dy);
  const max = F.A * 1.02;
  if (d > max) {
    dx *= max / d;
    dy *= max / d;
  }
  return [dx / F.A, dy / F.A];
}

function hwPose(F, b, nearG, farG, extra = {}) {
  return {
    ...extra,
    lean: b.lean || 0,
    squat: b.squat || 0,
    bob: b.bob || 0,
    near: hwHand(F, b, nearG, "near"),
    far: hwHand(F, b, farG || [nearG[0] - 3, nearG[1] + 0.5], "far"),
  };
}

// Draw something that sits on the ground, from inside a pose's tool callback.
function hwGround(b, fn) {
  ctx.save();
  if (b.lean) ctx.rotate(-b.lean);
  if (b.squat) ctx.scale(1, 1 / (1 - b.squat));
  if (b.bob) ctx.translate(0, -b.bob);
  fn();
  ctx.restore();
}

const hwLerp = (a, b, k) => a + (b - a) * k;
const hwLerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const hwMixBend = (a, b, k) => ({ lean: hwLerp(a.lean || 0, b.lean || 0, k), squat: hwLerp(a.squat || 0, b.squat || 0, k), bob: hwLerp(a.bob || 0, b.bob || 0, k) });
const HW_STAND = { lean: 0, squat: 0, bob: 0 };

function hwRest(F) {
  return { near: [0.12 * F.A, F.sY + 0.96 * F.A], far: [-0.9, F.sY + 0.96 * F.A] };
}

function hwSide(npc) {
  return npc.facing === "left" ? -1 : 1;
}

function hwProfile(npc) {
  return npc.facing === "left" || npc.facing === "right";
}

function hwTrue(npc) {
  return npc.hwTrue || npc;
}

// Step in so that world point wx is D figure-units ahead; optionally put the feet at feetY.
function hwWant(npc, F, wx, D, feetY) {
  const at = hwTrue(npc);
  const side = hwSide(npc);
  const x = wx - side * D * F.scale - at.x;
  const y = feetY === undefined ? 0 : feetY - (at.y + 14);
  npc.hwNudgeWant = { x: clamp(x, -34, 34), y: clamp(y, -56, 56) };
}

// A world point in the figure's ground frame, as it is drawn right now.
function hwLocal(npc, F, wx, wy) {
  return [(wx - npc.x) * hwSide(npc) / F.scale, (wy - (npc.y + 14)) / F.scale];
}

// ---------------------------------------------------------------- The axe

const HW_L = 15; // grip to head

function hwDir(th) {
  return [Math.cos(th), Math.sin(th)];
}

// The side of the head the edge is on: +1 forward/up of the haft, -1 the other way.
function hwEdge(th, edge) {
  return edge > 0 ? [Math.sin(th), -Math.cos(th)] : [-Math.sin(th), Math.cos(th)];
}

// Where the grip must be for the edge to land on S.
function hwGripFor(S, th, edge) {
  const d = hwDir(th);
  const n = hwEdge(th, edge);
  return [S[0] - n[0] * 4 - d[0] * HW_L, S[1] - n[1] * 4 - d[1] * HW_L];
}

// How far ahead the edge lands when the hands are comfortably out in front.
function hwAxeReach(F, th, edge) {
  const d = hwDir(th);
  const n = hwEdge(th, edge);
  return 0.45 * F.A + n[0] * 4 + d[0] * HW_L;
}

function hwAxeHands(G, th) {
  const d = hwDir(th);
  return { near: [G[0] + d[0] * 2.2, G[1] + d[1] * 2.2], far: [G[0] - d[0] * 2.6, G[1] - d[1] * 2.6] };
}

// Both hands on the haft; the head where the haft points, the edge on its side.
function hwDrawAxe(h, f, edge) {
  const dx = h.x - f.x;
  const dy = h.y - f.y;
  const len = Math.hypot(dx, dy) || 1;
  const d = [dx / len, dy / len];
  const G = [(h.x + f.x) / 2, (h.y + f.y) / 2];
  const head = [G[0] + d[0] * HW_L, G[1] + d[1] * HW_L];
  strokeLine(f.x - d[0] * 3, f.y - d[1] * 3, head[0] + d[0] * 1.6, head[1] + d[1] * 1.6, WL_WOOD, 2.1);
  const n = edge > 0 ? [d[1], -d[0]] : [-d[1], d[0]];
  const at = (a, b) => [head[0] + d[0] * a + n[0] * b, head[1] + d[1] * a + n[1] * b];
  const p1 = at(-2.2, 0);
  const p2 = at(2.2, 0);
  const p3 = at(3.3, 4.9);
  const p4 = at(-3.5, 4.9);
  fillPolygon(WL_STEEL, p1[0], p1[1], p2[0], p2[1], p3[0], p3[1], p4[0], p4[1]);
  const q1 = at(-1.7, 0);
  const q2 = at(1.7, 0);
  const q3 = at(1.5, -1.8);
  const q4 = at(-1.5, -1.8);
  fillPolygon(WL_IRON, q1[0], q1[1], q2[0], q2[1], q3[0], q3[1], q4[0], q4[1]);
  strokeLine(p3[0], p3[1], p4[0], p4[1], "#eef1f4", 0.8);
}

// One blow: wind up over the shoulder, swing through, the blade bites and holds, is
// worked free, and comes back to the ready. Returns the grip, haft angle and lean.
function hwSwing(F, p, S, o) {
  const Gi = hwGripFor(S, o.thI, o.edge);
  const keys = [
    [0, o.ready[0], o.ready[1], o.leanReady],
    [o.top ?? 0.42, o.wind[0], o.wind[1], o.leanTop],
    [o.hit, Gi, o.thI, o.leanHit],
    [o.hit + 0.1, Gi, o.thI, o.leanHit],
    [o.hit + 0.23, [Gi[0] - 2.5, Gi[1] - 2], o.thI - 0.35, o.leanHit * 0.5],
    [1, o.ready[0], o.ready[1], o.leanReady],
  ];
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1][0]) i += 1;
  const a = keys[i];
  const b = keys[i + 1];
  const raw = clamp((p - a[0]) / Math.max(0.0001, b[0] - a[0]), 0, 1);
  // The downswing gathers speed; everything else eases.
  const k = i === 1 ? raw * raw : wlEase(raw);
  let G = hwLerp2(a[1], b[1], k);
  const th = hwLerp(a[2], b[2], k);
  if (i === 2) G = [G[0] + Math.sin(raw * 40) * 0.25 * (1 - raw), G[1]];
  return { G, th, lean: hwLerp(a[3], b[3], k), stuck: i === 2 };
}

// ---------------------------------------------------------------- Notches in standing trees

const hwNotches = new Map();

{
  const baseDrawTree = drawTree;
  drawTree = function drawTreeNotched(tree, cam, now) {
    baseDrawTree(tree, cam, now);
    if (!hwNotches.size) return;
    const key = tileKeyFromWorld(tree.x, tree.y - 4);
    const n = hwNotches.get(key);
    if (!n) return;
    if (performance.now() - n.at > 90000) {
      hwNotches.delete(key);
      return;
    }
    // The face cut opens toward whoever is cutting, deeper with every blow.
    const x = tree.x - cam.x + n.side * 3.5;
    const y = n.y - cam.y;
    const d = 0.8 + n.depth * 4.6;
    const h = 1.6 + n.depth * 2.4;
    fillPolygon("#e8cd98", x, y - h, x - n.side * d, y + 0.3, x, y + h * 0.55);
    strokeLine(x, y - h, x - n.side * d, y + 0.3, "#9c7a4a", 0.6);
    for (let i = 0; i < Math.floor(n.depth * 6); i += 1) {
      fillCircle(tree.x - cam.x + n.side * (5 + ((i * 7) % 9)), tree.y - cam.y + 1 + (i % 3), 0.9, "#e0c08a");
    }
  };

  const baseCut = cutTree;
  cutTree = function cutTreeClearNotch(tx, ty, fallSide) {
    hwNotches.delete(tileKey(tx, ty));
    const done = baseCut(tx, ty, fallSide);
    if (done) hwRecDefaults(lifeMemory().trees[tileKey(tx, ty)]);
    return done;
  };
}

// ---------------------------------------------------------------- A felled tree, cleared by hand

// Along the trunk from the stump, in the way it fell: three lengths, the cuts between
// them, the branches up in the crown.
const HW_PIECES = [[9, 26], [28, 45], [47, 63]];
const HW_CUTS = [27, 46, 64];
const HW_LIMBS = [58, 68, 77];
const HW_LIFT_NEED = 0.85;   // half the lift loop: hands are on it
const HW_SET_NEED = 0.85;    // half the set-down loop: it's down

function hwRecDefaults(rec) {
  if (!rec || rec.s !== "logs" || rec.limbs !== undefined) return;
  rec.limbs = 3;
  rec.cuts = 0;
  rec.hauled = 0;
  rec.cleared = false;
}

function hwLogSpan(x0, x1, y, r, capStart, capEnd) {
  const l = Math.min(x0, x1);
  const w = Math.abs(x1 - x0);
  if (w < 0.5) return;
  ctx.fillStyle = "#6b4a2c";
  ctx.fillRect(l, y - r, w, r * 2);
  ctx.fillStyle = "#7d5835";
  ctx.fillRect(l, y - r, w, r * 0.6);
  strokeLine(l + 1, y + r * 0.35, l + w - 1, y + r * 0.35, "#4e3520", 0.6);
  const cap = (x, cut) => {
    fillEllipse(x, y, r * 0.42, r, cut ? "#d6b37a" : "#5a3e24");
    if (cut) {
      ctx.strokeStyle = "#b08852";
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.22, r * 0.55, 0, 0, TAU);
      ctx.stroke();
    }
  };
  cap(x0, capStart);
  cap(x1, capEnd);
}

function hwLeafColor(rec) {
  const age = (rec.demoAge ?? worldMinutes() - rec.at);
  return age < 240 ? ["#4f7a3c", "#5f8a48"] : age < 900 ? ["#6e7a3c", "#7c8848"] : ["#8a7a44", "#97864e"];
}

function hwBrushPile(x, y, n, rec, seed) {
  if (n <= 0) return;
  const [dark, light] = hwLeafColor(rec);
  groundShadow(x, y + 2, 8 + n * 3, 4);
  for (let i = 0; i < 3 + n * 3; i += 1) {
    const a = ((seed >>> (i % 16)) % 100) / 100;
    const ox = (a - 0.5) * (8 + n * 5);
    const oy = -1 - (i % 3) * 2;
    strokeLine(x + ox - 5, y + oy + 2, x + ox + 6, y + oy - 2 - (i % 2) * 2, "#5e4128", 1.1);
  }
  for (let i = 0; i < 2 + n * 3; i += 1) {
    const a = ((seed >>> ((i * 3) % 18)) % 100) / 100;
    fillCircle(x + (a - 0.5) * (10 + n * 5), y - 3 - ((i * 5) % 6), 2.6 - (i % 3) * 0.4, i % 2 ? dark : light);
  }
}

function drawFallenTree(prop, rec, x, b, now) {
  hwRecDefaults(rec);
  const fs = rec.side || 1;
  const yC = b - 4;
  const at = (d) => x + fs * d;
  // The crown, while its top hasn't been sawn off: the stem and whatever limbs remain.
  if (rec.cuts < 3) {
    strokeLine(at(63), yC, at(84), yC - 1.5, "#6b4a2c", 3);
    const [dark, light] = hwLeafColor(rec);
    for (let k = 3 - rec.limbs; k < 3; k += 1) {
      const bx = at(HW_LIMBS[k]);
      const up = k % 2 ? 1 : -1;
      strokeLine(bx, yC, bx + fs * 7, yC + up * 7 - 2, "#5e4128", 1.6);
      for (let j = 0; j < 4; j += 1) {
        fillCircle(bx + fs * (4 + j * 2.5), yC + up * (4 + (j % 2) * 3) - 3, 3.6 - j * 0.4, j % 2 ? dark : light);
      }
    }
    for (let j = 0; j < 3; j += 1) fillCircle(at(82 + j * 2), yC - 2 - j, 2.8 - j * 0.5, j % 2 ? dark : light);
  }
  // The lengths still on the ground, joined until they're sawn apart.
  for (let i = 0; i < 3; i += 1) {
    if (i < rec.hauled) continue;
    const [a0, a1] = HW_PIECES[i];
    const joinedNext = i < 2 && rec.cuts <= i && rec.hauled <= i + 1;
    const end = joinedNext ? HW_PIECES[i + 1][0] : rec.cuts <= 2 && i === 2 ? 64 : a1;
    const r = 4.6 - i * 0.45;
    hwLogSpan(at(a0), at(end), yC, r, i === 0 || rec.cuts >= i, rec.cuts > i);
  }
  // A saw cut on its way through.
  if (rec.kerf && rec.kerf.i === rec.cuts && rec.cuts < 3 && performance.now() - rec.kerf.t < 4000) {
    const cx = at(HW_CUTS[rec.cuts]);
    const r = 4.6 - Math.min(2, rec.cuts) * 0.45;
    strokeLine(cx, yC - r, cx, yC - r + rec.kerf.d * r * 2, "#2e2014", 1.1);
  }
  // The brush from the limbs, heaped up beyond the crown until it's carried off.
  const brush = (3 - rec.limbs) + (rec.cuts >= 3 ? 1 : 0);
  if (brush > 0 && !rec.cleared) hwBrushPile(at(74), b + 5, brush, rec, prop.seed || 1);
}

function hwStump(x, b, old) {
  ctx.fillStyle = old ? "#5a4a3a" : "#5e4128";
  ctx.fillRect(x - 6, b - 9, 12, 9);
  fillEllipse(x, b - 9, 6, 2.6, old ? "#a08c6c" : "#c9a56b");
  ctx.strokeStyle = old ? "#857256" : "#a07a46";
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.ellipse(x, b - 9, 3.4, 1.4, 0, 0, TAU);
  ctx.stroke();
}

{
  const baseDrawTreeLife = drawTreeLife;
  drawTreeLife = function drawTreeLifeByHand(prop, cam, now) {
    const rec = prop.tree;
    const stage = treeStage(rec);
    if (!stage) return;
    const x = prop.x - cam.x;
    const b = prop.y - cam.y + 14;
    if (stage === "logs" || stage === "stump") {
      groundShadow(x, b, 11);
      hwStump(x, b, false);
      if (stage === "logs") drawFallenTree(prop, rec, x, b, now);
      else for (let i = 0; i < 4; i += 1) fillCircle(x - 9 + ((prop.seed >>> (i * 3)) % 18), b - 1 - (i % 2), 1, "#d8b984");
      return;
    }
    // A sapling set in beside the old stump, which weathers while the tree comes back.
    if (rec.px) {
      hwStump(x, b - 1, true);
      const moved = { ...prop, x: prop.x + rec.px };
      baseDrawTreeLife(moved, cam, now);
      return;
    }
    baseDrawTreeLife(prop, cam, now);
  };
}

// ---------------------------------------------------------------- The woodcutter's round

let hwTripSerial = 0;

// Work along the trunk: stand in the row behind it, a little short of the spot, facing
// up the trunk toward the crown.
function hwAlong(npc, base, rec, type, act, offset, need, extra = {}) {
  const fs = rec.side || 1;
  const c = tileCenter(base.tx, base.ty);
  const wx = c.x + fs * offset;
  const face = fs > 0 ? "right" : "left";
  const ptx = Math.floor((wx - fs * 14) / TILE);
  // The near side first, so the work isn't hidden behind the trunk.
  for (const dy of [1, -1]) {
    for (const dx of [0, -fs, fs, -2 * fs]) {
      const sx = ptx + dx;
      const sy = base.ty + dy;
      if (!wlStandable(sx, sy)) continue;
      return wlNewTask(npc, {
        ...base, type, act, need, face,
        stand: tileCenter(sx, sy),
        at: { x: wx, y: c.y + 6 },
        grip: { x: wx, y: c.y + 6 },
        feetY: c.y + 4,
        depthY: c.y,
        cut: rec.cuts,
        ...extra,
      });
    }
  }
  return null;
}

function hwHaul(npc, base, item) {
  const stand = tileCenter(base.tx + base.side, base.ty);
  const pile = wlNearestProp(npc.life?.town, ["woodpile", "lumber"], stand.x, stand.y);
  if (!pile) {
    npc.carrying = null;
    return null;
  }
  return wlNewTask(npc, {
    ...base, type: "haul", act: "setdown", item, need: HW_SET_NEED,
    stand: { x: pile.work.x, y: pile.work.y }, face: pile.work.face, prop: pile,
    at: { x: pile.x, y: pile.y + 4 }, grip: hwPropGrip(pile, pile.work.face),
  });
}

// What a fallen tree needs next, read off the tree itself, so the work picks up where it
// left off after a night's sleep or a reload.
function hwStep(npc, tx, ty) {
  const key = tileKey(tx, ty);
  const mem = lifeMemory();
  let rec = mem.trees[key];
  if (!rec) return null;
  const side = -(rec.side || 1);
  const base = { tx, ty, side, kind: "forest" };
  if (npc.carrying === "log" || npc.carrying === "brush") {
    const haul = hwHaul(npc, base, npc.carrying);
    if (haul) return haul;
  }
  for (let guard = 0; guard < 12 && rec.s === "logs"; guard += 1) {
    hwRecDefaults(rec);
    let task = null;
    if (rec.limbs > 0) {
      task = hwAlong(npc, base, rec, "limb", "limb", HW_LIMBS[3 - rec.limbs] - 6, 3.4);
      if (!task) rec.limbs -= 1;
    } else if (rec.cuts < 3) {
      task = hwAlong(npc, base, rec, "buck", "buck", HW_CUTS[rec.cuts], 6);
      if (!task) rec.cuts += 1;
    } else if (rec.hauled < 3) {
      const [a0, a1] = HW_PIECES[rec.hauled];
      task = hwAlong(npc, base, rec, "lift", "lift", (a0 + a1) / 2, HW_LIFT_NEED, { item: "log" });
      if (!task) rec.hauled += 1;
    } else if (!rec.cleared) {
      task = hwAlong(npc, base, rec, "gather", "lift", 74, HW_LIFT_NEED, { item: "brush", grip: null });
      if (task) task.grip = { x: task.at.x, y: task.at.y + 4 };
      else rec.cleared = true;
    } else {
      setTreeState(key, "stump");
      rec = mem.trees[key];
      break;
    }
    if (task) return task;
  }
  if (rec?.s === "stump") {
    const c = tileCenter(tx, ty);
    for (const s of [side, -side]) {
      if (!wlStandable(tx + s, ty)) continue;
      return wlNewTask(npc, {
        ...base, side: s, type: "plant", act: "plant", need: 6,
        stand: tileCenter(tx + s, ty), face: s < 0 ? "right" : "left",
        at: { x: c.x + s * 9, y: c.y + 13 }, grip: { x: c.x + s * 9, y: c.y + 13 },
      });
    }
  }
  return null;
}

{
  const baseForestTask = forestTask;
  forestTask = function forestTaskResume(npc) {
    const L = npc.life;
    const anchor = L?.away || L?.home;
    if (anchor) {
      const ax = Math.floor(anchor.x / TILE);
      const ay = Math.floor(anchor.y / TILE);
      for (const [key, rec] of Object.entries(lifeMemory().trees)) {
        if (rec.by !== npc.id || (rec.s !== "logs" && rec.s !== "stump")) continue;
        const [tx, ty] = key.split(",").map(Number);
        if (Math.abs(tx - ax) > 16 || Math.abs(ty - ay) > 16) continue;
        const task = hwStep(npc, tx, ty);
        if (task) return task;
      }
    }
    if (npc.carrying) npc.carrying = null;
    return baseForestTask(npc);
  };

  const baseFinish = finishForestTask;
  finishForestTask = function finishForestTaskByHand(npc, task) {
    const key = tileKey(task.tx, task.ty);
    const rec = lifeMemory().trees[key];
    switch (task.type) {
      case "fell":
        baseFinish(npc, task);
        hwRecDefaults(lifeMemory().trees[key]);
        break;
      case "limb":
        if (rec) {
          rec.limbs = Math.max(0, (rec.limbs ?? 3) - 1);
          wlLeaves(task.at.x, task.at.y - 4, hwLeafColor(rec)[1], 4);
        }
        break;
      case "buck":
        if (rec) {
          rec.cuts = Math.min(3, (rec.cuts ?? 0) + 1);
          rec.kerf = null;
        }
        break;
      case "lift":
        if (rec) rec.hauled = Math.min(3, (rec.hauled ?? 0) + 1);
        npc.carrying = "log";
        hwRiseNow(npc);
        break;
      case "gather":
        if (rec) rec.cleared = true;
        npc.carrying = "brush";
        hwRiseNow(npc);
        break;
      case "haul":
        if (task.item === "log" && task.prop) addPropStock(task.prop, 1);
        npc.carrying = null;
        hwRiseNow(npc);
        break;
      case "plant":
        npc.carrying = null;
        setTreeState(key, "sapling");
        if (lifeMemory().trees[key]) lifeMemory().trees[key].px = task.side * 9;
        break;
      default:
        baseFinish(npc, task);
        break;
    }
  };

  nextForestTask = function nextForestTaskByHand(npc, done) {
    return hwStep(npc, done.tx, done.ty);
  };

  const baseValid = wlTaskValid;
  wlTaskValid = function wlTaskValidByHand(npc, task) {
    if (!task || task.kind !== "forest" || task.type === "fell") return baseValid(npc, task);
    if (task.type === "haul") return !!npc.carrying;
    const rec = lifeMemory().trees[tileKey(task.tx, task.ty)];
    if (!rec) return false;
    if (task.type === "plant") return rec.s === "stump";
    if (rec.s !== "logs") return false;
    hwRecDefaults(rec);
    switch (task.type) {
      case "limb": return rec.limbs > 0;
      case "buck": return rec.limbs === 0 && rec.cuts === task.cut;
      case "lift": return rec.cuts >= 3 && rec.hauled < 3 && !npc.carrying;
      case "gather": return rec.hauled >= 3 && !rec.cleared && !npc.carrying;
      default: return true;
    }
  };
}

// ---------------------------------------------------------------- Trips between piles

const HW_PILE_H = { woodpile: 12, lumber: 9, sacks: 11, crates: 12, hay: 12, barrels: 15, cart: 15, sawhorse: 13 };
const HW_ITEM_OF = { lumber: "plank", sacks: "sack", hay: "bale", crates: "crate", barrels: "barrel", woodpile: "log" };
const HW_TRIPS = {
  Carpenter: { on: ["carry"], from: ["lumber"], to: ["sawhorse"], item: "plank" },
  Miller: { on: ["load"], from: ["sacks"], to: ["cart"], item: "sack" },
  Teamster: { on: ["load"], from: ["hay", "crates", "sacks"], to: ["cart"] },
  Merchant: { on: ["load"], from: ["crates"], to: "door", item: "crate" },
  Laborer: { on: ["load", "carry"], porter: true },
};

function hwPropGrip(prop, face) {
  const side = face === "left" ? -1 : face === "right" ? 1 : 0;
  return { x: prop.x - side * 10, y: prop.y + 14 - (HW_PILE_H[prop.kind] || 10) };
}

function hwEnd(prop) {
  return { prop, stand: { x: prop.work.x, y: prop.work.y }, face: prop.work.face, grip: hwPropGrip(prop, prop.work.face) };
}

function hwDoor(b) {
  const face = { south: "up", north: "down", east: "left", west: "right" }[b.doorSide] || "up";
  return { door: true, building: b, stand: { x: b.entryX, y: b.entryY }, face, grip: null };
}

function hwNearest(list, x, y) {
  let best = null;
  let dist = Infinity;
  for (const item of list) {
    const d = Math.hypot(item.x - x, item.y - y);
    if (d < dist) {
      dist = d;
      best = item;
    }
  }
  return best;
}

function hwHasStock(prop) {
  return !PROP_STOCK[prop.kind] || propStock(prop) > 0;
}

function hwHasRoom(prop) {
  const spec = PROP_STOCK[prop.kind];
  return !spec || propStock(prop) < spec.max;
}

function hwPlanTrip(npc, goal, spec) {
  const town = npc.life?.town;
  if (!town) return null;
  const props = town.props.filter((p) => p.work);
  if (spec.porter) {
    // Goods out of a workshop to the store.
    const b = (town.buildings || []).find((bb) => bb.entryX !== undefined && Math.hypot(bb.entryX - goal.x, bb.entryY - goal.y) < TILE * 1.5);
    const sources = props.filter((p) => HW_ITEM_OF[p.kind] && p.kind !== "woodpile" && (b ? p.buildingId === b.id : Math.hypot(p.x - goal.x, p.y - goal.y) < TILE * 6) && propStock(p) > 0);
    const from = hwNearest(sources, goal.x, goal.y);
    if (!from) return null;
    const dest = hwNearest(props.filter((p) => p.kind === "crates" && p.buildingId !== from.buildingId && hwHasRoom(p)), from.x, from.y);
    let to = dest ? hwEnd(dest) : null;
    if (!to) {
      const shop = (town.buildings || []).filter((bb) => bb.entryX !== undefined && bb.id !== from.buildingId && /Store|Tavern|Bakery/.test(bb.kind));
      const near = shop.sort((p, q) => Math.hypot(p.entryX - from.x, p.entryY - from.y) - Math.hypot(q.entryX - from.x, q.entryY - from.y))[0];
      if (near) to = hwDoor(near);
    }
    if (!to) return null;
    return { id: ++hwTripSerial, phase: "get", item: HW_ITEM_OF[from.kind], from: hwEnd(from), to };
  }
  const here = props.find((p) => Math.abs(p.work.x - goal.x) < 2 && Math.abs(p.work.y - goal.y) < 2);
  const bId = here?.buildingId;
  const mine = (p) => (bId == null ? Math.hypot(p.x - goal.x, p.y - goal.y) < TILE * 8 : p.buildingId === bId);
  const from = hwNearest(props.filter((p) => spec.from.includes(p.kind) && mine(p) && hwHasStock(p) && (!PROP_STOCK[p.kind] || propStock(p) > 0)), goal.x, goal.y);
  if (!from) return null;
  let to = null;
  if (spec.to === "door") {
    const b = (town.buildings || []).find((bb) => bb.id === from.buildingId);
    if (b?.entryX !== undefined) to = hwDoor(b);
  } else {
    const dest = hwNearest(props.filter((p) => spec.to.includes(p.kind) && mine(p) && p !== from && hwHasRoom(p)), from.x, from.y);
    if (dest) to = hwEnd(dest);
  }
  if (!to) return null;
  return { id: ++hwTripSerial, phase: "get", item: spec.item || HW_ITEM_OF[from.kind], from: hwEnd(from), to };
}

function hwTripGoal(npc) {
  const T = npc.trip;
  const end = T.phase === "get" ? T.from : T.to;
  const act = T.phase === "get" ? "lift" : end.door ? "deliver" : "setdown";
  return { key: `trip:${T.id}:${T.phase}`, x: end.stand.x, y: end.stand.y, act, face: end.face };
}

// With nothing to fetch or nowhere to put it, do the trade's other work.
function hwTripFallback(npc, goal, spec) {
  const other = (npc.life.spots || []).find((s) => !spec.on.includes(s.act) && s.act !== "sell");
  if (other) return { key: `${goal.key}:other`, x: other.x, y: other.y, act: other.act, face: other.face };
  return { ...goal, key: `${goal.key}:wait`, act: "rest" };
}

{
  const baseWorkGoal = workGoal;
  workGoal = function workGoalWithTrips(npc, m) {
    const goal = baseWorkGoal(npc, m);
    const spec = HW_TRIPS[npc.life?.role];
    if (!spec || !goal || npc.life.kind === "away" || npc.life.kind === "field") {
      return goal;
    }
    // Something in hand is always taken where it was going.
    if (npc.trip && npc.trip.phase === "put") return hwTripGoal(npc);
    if (!spec.on.includes(goal.act)) {
      npc.trip = null;
      if (npc.carrying) npc.carrying = null;
      return goal;
    }
    if (!npc.trip) npc.trip = hwPlanTrip(npc, goal, spec);
    return npc.trip ? hwTripGoal(npc) : hwTripFallback(npc, goal, spec);
  };
}

function hwRiseNow(npc) {
  if (npc.hwLast) npc.hwRise = { at: performance.now(), ...npc.hwLast };
}

function hwTripTick(npc) {
  const T = npc.trip;
  if (!T || npc.moving || !npc.goal || !npc.act) return;
  if (npc.goal.key !== `trip:${T.id}:${T.phase}`) return;
  if (Math.abs(npc.x - npc.goal.x) > 2 || Math.abs(npc.y - npc.goal.y) > 2) return;
  const need = npc.act === "lift" ? HW_LIFT_NEED : npc.act === "setdown" ? HW_SET_NEED : 0.8;
  if ((npc.workT || 0) < need) return;
  if (T.phase === "get") {
    const prop = T.from.prop;
    if (prop && PROP_STOCK[prop.kind]) {
      if (propStock(prop) <= 0) {
        npc.trip = null;
        npc.goalTimer = 0;
        return;
      }
      addPropStock(prop, -1);
    }
    npc.carrying = T.item;
    T.phase = "put";
  } else {
    const prop = T.to.prop;
    if (prop && PROP_STOCK[prop.kind]) addPropStock(prop, 1);
    npc.carrying = null;
    npc.trip = null;
  }
  hwRiseNow(npc);
  npc.goalTimer = 0;
}

{
  const baseUpdate = updateTownLife;
  updateTownLife = function updateTownLifeWithTrips(delta) {
    baseUpdate(delta);
    for (const chunk of chunks.values()) {
      if (!chunk.lifeful) continue;
      for (const npc of chunk.npcs) if (npc.life && npc.trip) hwTripTick(npc);
    }
  };
}

// Stacks that fill as the work is done, in step with the loop that fills them.
PROP_STOCK.sacks.every = 6;
PROP_STOCK.hay.every = 20;

// ---------------------------------------------------------------- Things in hand

const HW_SHOULDER = new Set(["log", "logs", "plank", "sack", "brush"]);

function hwDrawItem(item, x, y, info) {
  switch (item) {
    case "log":
    case "logs":
      wlLog(x - 3, y, 18, 0);
      break;
    case "plank":
      ctx.fillStyle = "#b8895a";
      ctx.fillRect(x - 16, y - 1.4, 26, 2.8);
      strokeLine(x - 16, y - 0.4, x + 10, y - 0.4, "#94693e", 0.5);
      break;
    case "sack":
      wlSack(x - 2, y - 2, 5.2);
      break;
    case "brush": {
      for (let i = -2; i <= 2; i += 1) strokeLine(x - 9, y + i * 0.6, x + 8, y - 3 + i * 1.6, "#5e4128", 1);
      for (let i = 0; i < 5; i += 1) fillCircle(x + 2 + i * 2, y - 3 + (i % 2) * 3 - i * 0.6, 2.2, i % 2 ? "#6e7a3c" : "#5f8a48");
      break;
    }
    case "bale":
      ctx.fillStyle = "#d8bc5a";
      ctx.fillRect(x - 6, y - 5, 12, 8);
      strokeLine(x - 2, y - 5, x - 2, y + 3, "#9c8a3a", 0.7);
      strokeLine(x + 2.5, y - 5, x + 2.5, y + 3, "#9c8a3a", 0.7);
      break;
    case "barrel":
      fillEllipse(x, y - 1, 5, 6.5, "#8a6238");
      strokeLine(x - 5, y - 3, x + 5, y - 3, "#4e4a44", 0.8);
      strokeLine(x - 5, y + 2, x + 5, y + 2, "#4e4a44", 0.8);
      break;
    case "sapling":
      strokeLine(x, y + 3, x, y - 9, "#6b4a2c", 1.2);
      fillCircle(x - 1.6, y - 9, 1.9, "#6fa24f");
      fillCircle(x + 1.6, y - 8, 1.7, "#7fb85a");
      fillEllipse(x, y + 3, 2.4, 1.6, "#4a3524");
      break;
    default:
      wlCrate(x, y - 2);
      break;
  }
  void info;
}

// Where the hands go to hold something while walking: on the shoulder, or out in front.
function hwHoldHands(F, item) {
  return HW_SHOULDER.has(item)
    ? { near: [0.3 * F.A, F.sY - 0.2 * F.A], far: [0.04 * F.A, F.sY - 0.16 * F.A] }
    : { near: [0.55 * F.A, F.sY + 0.62 * F.A], far: [0.36 * F.A, F.sY + 0.66 * F.A] };
}

function hwItemAt(item, h, f, F) {
  if (HW_SHOULDER.has(item)) return [(h.x + f.x) / 2 - 1, F.sY - 4];
  return [(h.x + f.x) / 2 + 1, (h.y + f.y) / 2 - 2];
}

function hwCarryPose(npc, now) {
  const F = hwFrame(npc);
  const item = npc.carrying;
  const hold = hwHoldHands(F, item);
  let b = HW_STAND;
  let near = hold.near;
  let far = hold.far;
  // Coming up out of a crouch with the load.
  const rise = npc.hwRise;
  if (rise && now - rise.at < 450) {
    const k = wlEase((now - rise.at) / 450);
    b = hwMixBend(rise.b, HW_STAND, k);
    near = hwLerp2(rise.near, hold.near, k);
    far = hwLerp2(rise.far, hold.far, k);
  }
  if (!hwProfile(npc)) {
    const inward = (F.shF + F.handOut * 0.6) / F.A;
    const front = !HW_SHOULDER.has(item);
    return {
      squat: b.squat * 0.6,
      near: front ? [0, 0.62, -inward + 0.2] : [0, -0.2, -inward * 0.4],
      far: front ? [0, 0.62, inward - 0.2] : [0, -0.2, inward * 0.4],
      [npc.facing === "up" && front ? "tool" : "overTool"](h, f, info) {
        if (npc.facing === "up" && front) return;
        if (HW_SHOULDER.has(item)) hwDrawItem(item, h.x - 2, F.sY - 4, info);
        else hwDrawItem(item, (h.x + (f?.x ?? h.x)) / 2, h.y - 1, info);
      },
    };
  }
  return hwPose(F, b, near, far, {
    overTool(h, f, info) {
      const at = hwItemAt(item, h, f || h, F);
      hwDrawItem(item, at[0], at[1], info);
    },
  });
}

// ---------------------------------------------------------------- What a job is reaching for

function hwJob(npc) {
  const task = npc.task;
  if (task && npc.goal?.key === `task:${task.id}`) return task;
  const T = npc.trip;
  if (T && npc.goal?.key === `trip:${T.id}:${T.phase}`) {
    const end = T.phase === "get" ? T.from : T.to;
    return { grip: end.grip, item: T.item, prop: end.prop };
  }
  return null;
}

// The facing tile, for work at a thing next to you without a plan behind it.
function hwFacingTile(npc) {
  const at = hwTrue(npc);
  const v = wlFacingVector(npc);
  const tx = Math.floor(at.x / TILE) + v.x;
  const ty = Math.floor(at.y / TILE) + v.y;
  return { tx, ty, c: tileCenter(tx, ty) };
}

// ---------------------------------------------------------------- Acts

// Felling: the face cut, low on the trunk, on the side toward the axe.
function hwFellTarget(npc) {
  const task = npc.task;
  const t = task && task.type === "fell" ? { tx: task.tx, ty: task.ty } : hwFacingTile(npc);
  const c = tileCenter(t.tx, t.ty);
  return { key: tileKey(t.tx, t.ty), x: c.x, base: c.y + TILE / 2 - 5 };
}

const HW_FELL = { thI: 0.85, edge: 1, hit: 0.53, leanReady: 0.03, leanTop: -0.07, leanHit: 0.12 };

WORK_ANIMS.fell = {
  period: 1.35,
  beats: [HW_FELL.hit],
  pose(p, npc) {
    const F = hwFrame(npc);
    const side = hwSide(npc);
    const tree = hwFellTarget(npc);
    const sx = tree.x - side * 3.5;
    const sy = tree.base - 12;
    if (hwProfile(npc)) hwWant(npc, F, sx, hwAxeReach(F, HW_FELL.thI, HW_FELL.edge));
    npc.hwDepth = 18;
    const S = hwLocal(npc, F, sx, sy);
    const o = { ...HW_FELL, ready: [[0.4 * F.A, F.sY + 0.8 * F.A], 1.4], wind: [[-0.15 * F.A, F.sY - 0.4 * F.A], -2.35] };
    const sw = hwSwing(F, p, S, o);
    const hands = hwAxeHands(sw.G, sw.th);
    const task = npc.task;
    const depth = task && task.type === "fell" ? clamp((npc.workT || 0) / task.need, 0, 1) : ((performance.now() / 1000) % 14) / 14;
    hwNotches.set(tree.key, { side, y: sy, depth, at: performance.now() });
    return hwPose(F, { lean: sw.lean }, hands.near, hands.far, { tool(h, f) { hwDrawAxe(h, f, HW_FELL.edge); } });
  },
  fx(npc, at, prop, side) {
    const tree = hwFellTarget(npc);
    const x = tree.x - side * 4;
    const y = tree.base - 12;
    wlBits(x, y, "#e8cd98", 4, 50, 55, 1.6, side);
    wlBits(x, y + 2, "#b08852", 2, 40, 40, 1.2, side);
    wlShakeTree(tree.x, tree.base - 15);
    if (Math.random() < 0.3) wlLeaves(tree.x, tree.base - 50, "#5f8a48", 2);
  },
};

// Limbing: short downward blows where each branch meets the trunk.
const HW_LIMB = { thI: 0.95, edge: -1, hit: 0.55, leanReady: 0.22, leanTop: 0.08, leanHit: 0.34 };

function hwAlongPoint(npc, F) {
  const job = hwJob(npc);
  if (job?.grip) {
    if (hwProfile(npc)) return { wx: job.grip.x, wy: job.grip.y, feetY: job.feetY, depthY: job.depthY };
  }
  const t = hwFacingTile(npc);
  return { wx: t.c.x - hwSide(npc) * 8, wy: t.c.y + 10, feetY: undefined, depthY: undefined };
}

WORK_ANIMS.limb = {
  period: 1.15,
  beats: [HW_LIMB.hit],
  pose(p, npc) {
    const F = hwFrame(npc);
    const pt = hwAlongPoint(npc, F);
    if (hwProfile(npc)) hwWant(npc, F, pt.wx, hwAxeReach(F, HW_LIMB.thI, HW_LIMB.edge), pt.feetY);
    if (pt.depthY !== undefined) npc.hwDepth = pt.depthY - hwTrue(npc).y;
    const S = hwLocal(npc, F, pt.wx, pt.wy);
    const o = { ...HW_LIMB, ready: [[0.35 * F.A, F.sY + 0.95 * F.A], 1.3], wind: [[-0.05 * F.A, F.sY - 0.25 * F.A], -2.0] };
    const sw = hwSwing(F, p, S, o);
    const hands = hwAxeHands(sw.G, sw.th);
    return hwPose(F, { lean: sw.lean, squat: 0.16 }, hands.near, hands.far, { tool(h, f) { hwDrawAxe(h, f, HW_LIMB.edge); } });
  },
  fx(npc, at) {
    const job = hwJob(npc);
    const x = job?.grip?.x ?? at.x;
    const y = job?.grip?.y ?? at.y;
    wlBits(x, y, "#e0c08a", 3, 50, 45, 1.4);
    wlLeaves(x + 6, y - 2, "#5f8a48", 2);
  },
};

// Bucking: a bow saw through the trunk, stroke by stroke, the kerf going down.
WORK_ANIMS.buck = {
  period: 0.9,
  beats: [0.1, 0.6],
  pose(p, npc, t) {
    const F = hwFrame(npc);
    const pt = hwAlongPoint(npc, F);
    const D = 0.55 * F.A + 12;
    if (hwProfile(npc)) hwWant(npc, F, pt.wx, D, pt.feetY);
    if (pt.depthY !== undefined) npc.hwDepth = pt.depthY - hwTrue(npc).y;
    const S = hwLocal(npc, F, pt.wx, pt.wy);
    const task = npc.task;
    const prog = task && task.type === "buck" ? clamp((npc.workT || 0) / task.need, 0, 1) : ((t || 0) % 6) / 6;
    if (task && task.type === "buck") {
      const rec = lifeMemory().trees[tileKey(task.tx, task.ty)];
      if (rec) rec.kerf = { i: task.cut, d: prog, t: performance.now() };
    }
    // Into the cut a little deeper each stroke; push and draw back along the blade.
    const stroke = Math.sin(p * TAU) * 5;
    const ang = 0.32;
    const sink = prog * 7;
    const H = [S[0] - 12 * Math.cos(ang) + stroke * Math.cos(ang), S[1] - 12 * Math.sin(ang) + sink + stroke * Math.sin(ang)];
    const brace = [S[0] - 7, S[1] - 1];
    const b = hwBendFor(F, H, 0.92);
    return hwPose(F, b, H, brace, {
      tool(h) {
        const d = [Math.cos(ang), Math.sin(ang)];
        const tip = [h.x + d[0] * 22, h.y + d[1] * 22];
        strokeLine(h.x, h.y, tip[0], tip[1], "#c9ced3", 1.1);
        ctx.strokeStyle = WL_WOOD;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(h.x - d[0] * 1.5, h.y - d[1] * 1.5);
        ctx.quadraticCurveTo(h.x + d[0] * 11 + d[1] * 9, h.y + d[1] * 11 - d[0] * 9, tip[0] + d[0] * 1.5, tip[1] + d[1] * 1.5);
        ctx.stroke();
      },
    });
  },
  fx(npc, at) {
    const job = hwJob(npc);
    const x = job?.grip?.x ?? at.x;
    const y = (job?.grip?.y ?? at.y) + 4;
    wlBits(x, y, "#e8d2a0", 3, 26, 14, 1.1);
  },
};

// Lifting: bend to the thing, get both hands to it, and come up with it (the coming up
// is in the carry pose, once it's in hand).
function hwLiftGrip(npc, F) {
  const job = hwJob(npc);
  if (job?.grip && hwProfile(npc)) return { wx: job.grip.x, wy: job.grip.y, feetY: job.feetY, depthY: job.depthY, item: job.item };
  return null;
}

WORK_ANIMS.lift = {
  period: 1.7,
  pose(p, npc) {
    const F = hwFrame(npc);
    const rest = hwRest(F);
    const g = hwLiftGrip(npc, F);
    if (!g) {
      const k = wlEase(Math.min(1, p / 0.5));
      return { squat: 0.3 * k, bob: 3 * k, near: hwLerp2([0.15, 0.95], [0.3, 1.0], k), far: hwLerp2([0.15, 0.95], [0.3, 1.0], k) };
    }
    const D = 0.72 * F.A + 2;
    hwWant(npc, F, g.wx, D, g.feetY);
    npc.hwDepth = g.depthY !== undefined ? g.depthY - hwTrue(npc).y : 10;
    const G = hwLocal(npc, F, g.wx, g.wy);
    const target = hwBendFor(F, G, 0.93);
    const k = wlEase(Math.min(1, p / 0.5));
    const b = hwMixBend(HW_STAND, target, k);
    const near = hwLerp2(rest.near, G, k);
    const far = hwLerp2(rest.far, [G[0] - 4, G[1] + 0.5], k);
    npc.hwLast = { b, near, far };
    return hwPose(F, b, near, far);
  },
};

// Setting down: lower it from where it's held to where it goes, and let go.
WORK_ANIMS.setdown = {
  period: 1.7,
  pose(p, npc) {
    const F = hwFrame(npc);
    const item = npc.carrying;
    const hold = hwHoldHands(F, item || "crate");
    const job = hwJob(npc);
    if (!job?.grip || !hwProfile(npc)) {
      const k = wlEase(Math.min(1, p / 0.5));
      return {
        squat: 0.25 * k, bob: 2 * k, near: [0.4, hwLerp(0.3, 0.9, k)], far: [0.3, hwLerp(0.3, 0.9, k)],
        overTool(h) { if (item) hwDrawItem(item, h.x, h.y - 2); },
      };
    }
    const D = 0.72 * F.A + 2;
    hwWant(npc, F, job.grip.x, D);
    npc.hwDepth = 10;
    const G = hwLocal(npc, F, job.grip.x, job.grip.y - 3);
    const target = hwBendFor(F, G, 0.93);
    const k = wlEase(Math.min(1, p / 0.5));
    // Down off the shoulder to the chest first, then out and down.
    const mid = [0.5 * F.A, F.sY + 0.55 * F.A];
    const near = k < 0.4 ? hwLerp2(hold.near, mid, k / 0.4) : hwLerp2(mid, G, (k - 0.4) / 0.6);
    const far = [near[0] - 4, near[1] + 0.5];
    const b = hwMixBend(HW_STAND, target, k);
    npc.hwLast = { b, near, far };
    return hwPose(F, b, near, far, {
      overTool(h, f, info) {
        if (!item) return;
        const shoulder = HW_SHOULDER.has(item) && k < 0.4;
        const at = shoulder ? hwItemAt(item, h, f || h, F) : [(h.x + (f?.x ?? h.x)) / 2 + 1, h.y - 2];
        hwDrawItem(item, at[0], at[1], info);
      },
    });
  },
};

// Handing it in at a door: held out, and it's taken inside.
WORK_ANIMS.deliver = {
  period: 1.6,
  pose(p, npc) {
    const F = hwFrame(npc);
    const item = npc.carrying;
    const hold = hwHoldHands(F, item || "crate");
    const k = wlEase(Math.min(1, p / 0.45));
    return hwPose(F, { lean: 0.06 * k }, hwLerp2(hold.near, [0.75 * F.A, F.sY + 0.45 * F.A], k), hwLerp2(hold.far, [0.55 * F.A, F.sY + 0.5 * F.A], k), {
      overTool(h, f, info) {
        if (item && p < 0.5) hwDrawItem(item, (h.x + (f?.x ?? h.x)) / 2 + 1, h.y - 2, info);
      },
    });
  },
};

// Planting: kneel, dig, take the sapling from the satchel, set it, firm it in.
WORK_ANIMS.plant = {
  period: 6,
  beats: [0.1, 0.2, 0.3, 0.75, 0.85],
  pose(p, npc) {
    const F = hwFrame(npc);
    const job = hwJob(npc);
    const kneel = { squat: 0.36, lean: 0.34 };
    let G;
    if (job?.grip && hwProfile(npc)) {
      hwWant(npc, F, job.grip.x, 0.7 * F.A + 1);
      G = hwLocal(npc, F, job.grip.x, job.grip.y - 1);
    } else {
      G = [0.7 * F.A + 1, -1];
    }
    npc.hwDepth = 18;
    let near;
    let far;
    let held = false;
    let set = false;
    if (p < 0.35) {
      // Scooping out a hole, a hand at a time.
      const s = (p / 0.35) * 3;
      const ph = s % 1;
      const scoop = Math.sin(ph * Math.PI);
      near = [G[0] + 1 - scoop * 3, G[1] - scoop * 4];
      far = [G[0] - 3 + Math.sin(((s + 0.5) % 1) * Math.PI) * 2, G[1] - 1];
    } else if (p < 0.5) {
      // Round to the satchel at the hip, and back with the sapling.
      const k = (p - 0.35) / 0.15;
      const hip = [-0.1 * F.A, F.sY + 0.75 * F.A];
      near = k < 0.5 ? hwLerp2(G, hip, wlEase(k * 2)) : hwLerp2(hip, [G[0], G[1] - 8], wlEase((k - 0.5) * 2));
      far = [G[0] - 4, G[1] - 1];
      held = k >= 0.5;
    } else if (p < 0.65) {
      const k = wlEase((p - 0.5) / 0.15);
      near = hwLerp2([G[0], G[1] - 8], [G[0], G[1] - 4], k);
      far = [G[0] - 3, G[1] - 2];
      held = true;
    } else {
      // Firming the soil round it with both hands.
      const pat = Math.abs(Math.sin((p - 0.65) * 24));
      near = [G[0] + 3, G[1] - 1 - pat * 2.5];
      far = [G[0] - 4, G[1] - 1 - (1 - pat) * 2.5];
      set = true;
    }
    return hwPose(F, kneel, near, far, {
      tool(h) {
        if (held) hwDrawItem("sapling", h.x + 1, h.y + 2);
        if (set) hwGround(kneel, () => hwDrawItem("sapling", G[0], G[1] - 2));
        hwGround(kneel, () => fillEllipse(G[0], G[1] + 1, 4.5, 1.6, "#4a3524"));
      },
    });
  },
  fx(npc, at) {
    const job = hwJob(npc);
    wlBits(job?.grip?.x ?? at.x, (job?.grip?.y ?? at.y) - 2, "#5b3f28", 2, 22, 22, 1.5);
  },
};

// Splitting at the block: set a round, split it, gather the halves onto the pile.
const HW_SPLIT = { thI: 0.12, edge: -1, hit: 0.54, top: 0.46, leanReady: 0.05, leanTop: -0.1, leanHit: 0.18 };

WORK_ANIMS.chop = {
  period: 2.8,
  beats: [HW_SPLIT.hit],
  pose(p, npc) {
    const F = hwFrame(npc);
    const Bx = hwAxeReach(F, HW_SPLIT.thI, HW_SPLIT.edge);
    const S = [Bx, -13];
    const rest = hwRest(F);
    const pile = [Bx + 13, -7];
    const restAxe = { G: [Bx - 9, -5], th: -0.35 };
    let b = { lean: 0.05 };
    let near;
    let far;
    let axeIn = false;
    let round = "none";   // none, hand, block, split, halvesHand
    let halves = 0;       // how far apart the halves have fallen
    if (p < 0.1) {
      const k = wlEase(p / 0.1);
      b = hwMixBend(HW_STAND, hwBendFor(F, pile, 0.93), k);
      near = hwLerp2(rest.near, pile, k);
      far = hwLerp2(rest.far, [pile[0] - 4, pile[1]], k);
      round = p > 0.07 ? "hand" : "none";
    } else if (p < 0.2) {
      const k = wlEase((p - 0.1) / 0.1);
      const to = [Bx, -11];
      b = hwMixBend(hwBendFor(F, pile, 0.93), hwBendFor(F, to, 0.93), k);
      near = hwLerp2(pile, to, k);
      far = [near[0] - 4, near[1]];
      round = k < 0.9 ? "hand" : "block";
    } else if (p < 0.24) {
      const k = wlEase((p - 0.2) / 0.04);
      const hands = hwAxeHands(restAxe.G, restAxe.th);
      b = hwMixBend(hwBendFor(F, [Bx, -11], 0.93), { lean: 0.1, squat: 0.1 }, k);
      near = hwLerp2([Bx, -11], hands.near, k);
      far = hwLerp2([Bx - 4, -11], hands.far, k);
      round = "block";
      axeIn = k > 0.6;
    } else if (p < 0.78) {
      // The swing runs from picking the axe up (0.24) to laying it down again (0.78).
      const span = 0.78 - 0.24;
      const sw = hwSwing(F, (p - 0.24) / span, S, {
        ...HW_SPLIT,
        ready: [restAxe.G, restAxe.th],
        wind: [[-0.1 * F.A, F.sY - 0.55 * F.A], -1.9],
        top: (HW_SPLIT.top - 0.24) / span,
        hit: (HW_SPLIT.hit - 0.24) / span,
      });
      const hands = hwAxeHands(sw.G, sw.th);
      near = hands.near;
      far = hands.far;
      b = { lean: sw.lean };
      axeIn = true;
      round = p < HW_SPLIT.hit ? "block" : "split";
      halves = p < HW_SPLIT.hit ? 0 : Math.min(1, (p - HW_SPLIT.hit) / 0.08);
    } else if (p < 0.9) {
      const k = wlEase((p - 0.78) / 0.12);
      const at = [Bx, -3];
      b = hwMixBend({ lean: 0.05 }, hwBendFor(F, at, 0.93), k);
      near = hwLerp2(hwAxeHands(restAxe.G, restAxe.th).near, [Bx + 5, -3], k);
      far = hwLerp2(hwAxeHands(restAxe.G, restAxe.th).far, [Bx - 5, -3], k);
      round = "split";
      halves = 1;
    } else {
      const k = wlEase((p - 0.9) / 0.1);
      const at = [Bx, -3];
      b = hwMixBend(hwBendFor(F, at, 0.93), hwBendFor(F, pile, 0.93), k);
      near = hwLerp2([Bx + 5, -3], pile, k);
      far = hwLerp2([Bx - 5, -3], [pile[0] - 4, pile[1]], k);
      round = k < 0.85 ? "halvesHand" : "none";
    }
    return hwPose(F, b, near, far, {
      tool(h, f) {
        hwGround(b, () => {
          // The chopping block, and the axe leaning on it when it's not in hand.
          groundShadow(Bx, 0.5, 7, 2.5);
          ctx.fillStyle = "#6b4a2c";
          ctx.fillRect(Bx - 5, -7, 10, 7);
          fillEllipse(Bx, -7, 5, 1.8, "#c9a56b");
          if (!axeIn) {
            const hands = hwAxeHands(restAxe.G, restAxe.th);
            hwDrawAxe({ x: hands.near[0], y: hands.near[1] }, { x: hands.far[0], y: hands.far[1] }, HW_SPLIT.edge);
          }
          const roundAt = (x, y, half) => {
            ctx.fillStyle = "#7d5835";
            ctx.fillRect(x - (half ? 2 : 4), y - 6, half ? 4 : 8, 6);
            fillEllipse(x, y - 6, half ? 2 : 4, 1.4, "#d6b37a");
          };
          if (round === "block") roundAt(Bx, -7, false);
          if (round === "split") {
            const fall = halves;
            roundAt(Bx - 2 - fall * 6, -7 + fall * 6, true);
            roundAt(Bx + 2 + fall * 6, -7 + fall * 6, true);
          }
        });
        if (round === "hand") {
          ctx.fillStyle = "#7d5835";
          ctx.fillRect(h.x - 4, h.y - 4, 8, 6);
          fillEllipse(h.x, h.y - 4, 4, 1.4, "#d6b37a");
        }
        if (round === "halvesHand") {
          ctx.fillStyle = "#7d5835";
          ctx.fillRect(h.x - 2, h.y - 5, 4, 6);
          ctx.fillRect((f?.x ?? h.x) - 2, (f?.y ?? h.y) - 5, 4, 6);
        }
        if (axeIn) hwDrawAxe(h, f || h, HW_SPLIT.edge);
      },
    });
  },
  fx(npc, at, prop, side) {
    const F = hwFrame(npc);
    const Bx = hwAxeReach(F, HW_SPLIT.thI, HW_SPLIT.edge);
    const x = hwTrue(npc).x + side * Bx * F.scale;
    const y = hwTrue(npc).y + 14 - 13 * F.scale;
    wlBits(x, y, "#e8cd98", 5, 70, 60, 1.6);
  },
};

// Handling in place, where there's no trip behind it: lift it from where it sits, and set
// it back down. Nothing appears or vanishes.
function hwHandle(item) {
  return {
    period: 3.4,
    pose(p, npc) {
      const F = hwFrame(npc);
      const rest = hwRest(F);
      const G = [0.72 * F.A + 2, item === "log" ? -3 : -6];
      const hold = hwHoldHands(F, "crate");
      const down = hwBendFor(F, G, 0.93);
      let b;
      let near;
      let held;
      if (p < 0.25) {
        const k = wlEase(p / 0.25);
        b = hwMixBend(HW_STAND, down, k);
        near = hwLerp2(rest.near, G, k);
        held = false;
      } else if (p < 0.45) {
        const k = wlEase((p - 0.25) / 0.2);
        b = hwMixBend(down, HW_STAND, k);
        near = hwLerp2(G, hold.near, k);
        held = true;
      } else if (p < 0.6) {
        b = HW_STAND;
        near = hold.near;
        held = true;
      } else if (p < 0.82) {
        const k = wlEase((p - 0.6) / 0.22);
        b = hwMixBend(HW_STAND, down, k);
        near = hwLerp2(hold.near, G, k);
        held = true;
      } else {
        const k = wlEase((p - 0.82) / 0.18);
        b = hwMixBend(down, HW_STAND, k);
        near = hwLerp2(G, rest.near, k);
        held = false;
      }
      const far = [near[0] - 4, near[1] + 0.5];
      return hwPose(F, b, near, far, {
        tool(h, f, info) {
          if (!info?.profile) return;
          if (!held) hwGround(b, () => hwDrawItem(item, G[0] + 2, G[1] + (item === "log" ? 0 : 2)));
        },
        overTool(h, f, info) {
          if (held) hwDrawItem(item, (h.x + (f?.x ?? h.x)) / 2 + 1, h.y - 1, info);
        },
      });
    },
  };
}

WORK_ANIMS.carry = hwHandle("crate");
WORK_ANIMS.load = hwHandle("crate");
WORK_ANIMS.stack = hwHandle("log");

// Filling a sack: scoop from the bin into it, tie it off, and heave it onto the pile.
WORK_ANIMS.sack = {
  period: 6,
  beats: [0.15, 0.32, 0.49],
  pose(p, npc) {
    const F = hwFrame(npc);
    const bin = [0.35 * F.A, -11];
    const sackAt = [0.72 * F.A + 5, 0];
    let b = { lean: 0.15, squat: 0.08 };
    let near;
    let far = [sackAt[0] - 3, -9];
    let fill = 0.25;
    let carried = 0;
    if (p < 0.55) {
      const s = (p / 0.55) * 3;
      const ph = s % 1;
      fill = 0.25 + Math.min(3, s) / 3 * 0.6;
      near = ph < 0.4 ? hwLerp2([sackAt[0] - 1, -12], bin, wlEase(ph / 0.4)) : hwLerp2(bin, [sackAt[0] - 1, -12], wlEase((ph - 0.4) / 0.6));
      far = [sackAt[0] - 4, -10];
    } else if (p < 0.68) {
      fill = 0.9;
      const twist = Math.sin((p - 0.55) * 60) * 1.2;
      near = [sackAt[0] + twist, -13];
      far = [sackAt[0] - 2 - twist, -12.5];
    } else if (p < 0.8) {
      fill = 1;
      const k = wlEase((p - 0.68) / 0.12);
      const grab = [sackAt[0], -9];
      b = hwMixBend(b, hwBendFor(F, grab, 0.93), k);
      near = hwLerp2([sackAt[0], -13], grab, k);
      far = [near[0] - 4, near[1]];
    } else {
      fill = 1;
      const k = wlEase((p - 0.8) / 0.2);
      carried = k;
      const from = [sackAt[0], -9];
      const to = [sackAt[0] + 12, -12];
      b = hwMixBend(hwBendFor(F, from, 0.93), { lean: 0.32, squat: 0.05 }, k);
      near = hwLerp2(from, to, k);
      far = [near[0] - 4, near[1] + 0.5];
    }
    return hwPose(F, b, near, far, {
      tool(h, f, info) {
        if (!info?.profile) return;
        hwGround(b, () => {
          // The bin it comes out of.
          ctx.fillStyle = "#8a6238";
          ctx.fillRect(bin[0] - 4, -10, 8, 10);
          fillEllipse(bin[0], -10, 4, 1.4, "#eadfc4");
          if (!carried) wlSack(sackAt[0], -5 * fill, 3.6 + fill * 1.8);
        });
        if (carried && carried < 0.98) wlSack(h.x + 1, h.y + 2, 5.4);
      },
    });
  },
  fx(npc, at, prop, side) {
    const F = hwFrame(npc);
    const x = hwTrue(npc).x + side * (0.72 * F.A + 5) * F.scale;
    wlPuff(x, hwTrue(npc).y + 2, "#f0e8d8", 4, 0.35, -8);
  },
};

// ---------------------------------------------------------------- Wiring

{
  const basePose = npcPoseFor;
  npcPoseFor = function npcPoseGrounded(npc, now) {
    npc.hwNudgeWant = null;
    npc.hwDepth = undefined;
    if (npc.inCombat || npc.knockedOut || npc.react) return basePose(npc, now);
    if (npc.carrying && (npc.moving || !npc.act || (npc.act !== "setdown" && npc.act !== "deliver"))) return hwCarryPose(npc, now);
    if (npc.moving) {
      // Straightening up from whatever they just put down.
      const rise = npc.hwRise;
      if (rise && now - rise.at < 450 && hwProfile(npc)) {
        const F = hwFrame(npc);
        const rest = hwRest(F);
        const k = wlEase((now - rise.at) / 450);
        return hwPose(F, hwMixBend(rise.b, HW_STAND, k), hwLerp2(rise.near, rest.near, k), hwLerp2(rise.far, rest.far, k));
      }
      return null;
    }
    return basePose(npc, now);
  };

  // Drawn where they've stepped to; the shadow, the wounds, the lot go with them.
  const baseDraw = drawNpc;
  drawNpc = function drawNpcStepped(npc, cam, now = performance.now(), detail = actorDetailLevel()) {
    const dt = Math.min(0.1, (now - (npc.hwDrawnAt || now)) / 1000);
    npc.hwDrawnAt = now;
    const n = (npc.hwNudge ||= { x: 0, y: 0 });
    const x = npc.x;
    const y = npc.y;
    npc.hwTrue = { x, y };
    npc.x = x + n.x;
    npc.y = y + n.y;
    try {
      baseDraw(npc, cam, now, detail);
    } finally {
      npc.x = x;
      npc.y = y;
    }
    const want = npc.moving ? null : npc.hwNudgeWant;
    const rate = Math.min(1, dt * (npc.moving ? 10 : 5));
    n.x += ((want?.x || 0) - n.x) * rate;
    n.y += ((want?.y || 0) - n.y) * rate;
  };
}
