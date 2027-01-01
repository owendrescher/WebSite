// Ball flight, bounces and paddle contact for Pingpong 3D, in metres, seconds and radians.
// x is right, y is up, and z runs from the opponent (negative) to you (positive), with the net at 0.
// A ball is a flat object: position x y z, velocity vx vy vz, spin wx wy wz. Nothing in here draws or keeps score.
(() => {
const R = .02, HALF_W = .7625, HALF_L = 1.37, TOP = .76, NET = .1525, NET_HALF = .915, REST = TOP + R;
const G = 9.81, AIR = .279, DRAG = AIR * .4;        // AIR is half the air density times the ball's area over its mass
const TABLE = { bounce: .9, grip: .4, mu: .25 };
const RUBBER = { bounce: .8, grip: .6, mu: 1.1 };   // tacky rubber holds the ball and throws some of the spin back

const vec = (x, y, z) => ({ x, y, z }), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => vec(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const mix = (a, b, k) => vec(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k), size = (a) => Math.sqrt(dot(a, a));
const unit = (a) => { const s = size(a) || 1; return vec(a.x / s, a.y / s, a.z / s); };
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const velocity = (b) => vec(b.vx, b.vy, b.vz), spin = (b) => vec(b.wx, b.wy, b.wz);

/* One step through the air: gravity, drag, and the sideways push a spinning ball gets. */
function step(b, h) {
  const { vx, vy, vz, wx, wy, wz } = b, v2 = vx * vx + vy * vy + vz * vz, v = Math.sqrt(v2);
  const cx = wy * vz - wz * vy, cy = wz * vx - wx * vz, cz = wx * vy - wy * vx;
  const push = AIR * R * v2 / (2 * R * Math.sqrt(cx * cx + cy * cy + cz * cz) + v2 + 1e-9), slow = DRAG * v;
  const ax = push * cx - slow * vx, ay = push * cy - slow * vy - G, az = push * cz - slow * vz;
  b.x += vx * h + ax * h * h / 2; b.y += vy * h + ay * h * h / 2; b.z += vz * h + az * h * h / 2;
  b.vx += ax * h; b.vy += ay * h; b.vz += az * h;
}

/* The ball meets a surface with normal n moving at speed V. Friction turns rubbing into spin, and spin into speed. */
function contact(b, n, V, surface) {
  const rel = mix(velocity(b), V, -1), into = dot(rel, n);
  if (into >= 0) return false;
  const press = -(1 + surface.bounce) * into, rub = mix(mix(rel, n, -into), cross(spin(b), n), -R);
  let grip = surface.grip; const rubbing = size(rub);
  if (rubbing * grip > surface.mu * press) grip = surface.mu * press / rubbing;
  const turn = cross(n, rub);
  b.vx += n.x * press - rub.x * grip; b.vy += n.y * press - rub.y * grip; b.vz += n.z * press - rub.z * grip;
  const k = 1.5 * grip / R; b.wx += turn.x * k; b.wy += turn.y * k; b.wz += turn.z * k;
  return true;
}
const UP = vec(0, 1, 0), STILL = vec(0, 0, 0);
const bounce = (b) => contact(b, UP, STILL, TABLE), hit = (b, n, V) => contact(b, n, V, RUBBER);

/* What a paddle facing n can really do when asked to send the ball off at velocity out: past the grip limit the rubber slips. */
function reachable(b, out, n) {
  const v = velocity(b), change = mix(out, v, -1), press = Math.max(0, dot(change, n)); let rub = mix(change, n, -dot(change, n));
  const most = RUBBER.mu * press, s = size(rub); if (s > most) rub = mix(STILL, rub, most / s);
  return { out: mix(mix(v, n, press), rub, 1), w: mix(spin(b), cross(n, rub), -1.5 / R) };
}
/* How the paddle has to move for that to happen. */
function handFor(b, out, n) {
  const v = velocity(b), change = mix(out, v, -1), press = dot(change, n); let rub = mix(change, n, -press);
  const most = RUBBER.mu * Math.max(0, press), s = size(rub); if (s > most) rub = mix(STILL, rub, most / s);
  const along = dot(v, n), tangent = mix(mix(mix(v, n, -along), cross(spin(b), n), -R), rub, 1 / RUBBER.grip);
  return mix(tangent, n, along + press / (1 + RUBBER.bounce));
}

const sendOff = (b, out, w) => ({ x: b.x, y: b.y, z: b.z, vx: out.x, vy: out.y, vz: out.z, wx: w.x, wy: w.y, wz: w.z });
/* Follow a shot to where it lands. A serve bounces once on its own side first. */
function fly(b, serve) {
  let clear = -1, first = null; const H = .004;
  for (let t = 0; t < 2.6; t += H) {
    const { x, y, z } = b; step(b, H);
    if (z * b.z < 0) clear = y + (b.y - y) * z / (z - b.z) - (TOP + NET + R);
    if (b.y <= REST && y > REST && b.vy < 0) {
      const k = (y - REST) / (y - b.y), at = { x: x + (b.x - x) * k, z: z + (b.z - z) * k, t: t + H * k, fall: -b.vy, clear, first };
      if (!serve || first) return at;
      first = at; b.x = at.x; b.z = at.z; b.y = REST; bounce(b); clear = -1;
    }
    if (b.y < -3) break;
  }
  return { x: b.x, z: b.z, t: 1, fall: 4, clear, first, lost: true };
}

/* The launch that lands at (tx, tz) at this pace off a paddle facing n. With no n the spin is left as it is. */
function solve(b, n, pace, tx, tz, serve, firstZ) {
  const dir = Math.sign(tz - b.z) || 1, goal = serve ? firstZ : tz, span = Math.abs(goal - b.z);
  const time = span / pace, ask = vec((tx - b.x) / (Math.abs(tz - b.z) / pace), (REST - b.y) / time + G * time / 2, dir * pace);
  let land, w, out;
  for (let i = 0; i < 12; i++) {
    ({ out, w } = n ? reachable(b, ask, n) : { out: { ...ask }, w: spin(b) }); land = fly(sendOff(b, out, w), serve);
    const mark = serve ? land.first || land : land, missZ = span - (mark.z - b.z) * dir, missX = tx - land.x;
    if (Math.abs(missZ) < .01 && Math.abs(missX) < .01) break;
    if (i === 11) break;
    ask.x += missX / Math.max(.15, land.t) * .85; ask.y += clamp(missZ * mark.fall / (pace * Math.max(.08, mark.t)) * .8, -1.6, 1.6);
  }
  return { out, w, land };
}

/* Turn a facing by the player's tilt. pitch over 0 leans the top toward the net; yaw over 0 faces right. */
function tilt(n, pitch, yaw, dir) {
  const a = dir * pitch, c = Math.cos(a), s = Math.sin(a), y = n.y * c - n.z * s, z = n.y * s + n.z * c;
  const e = Math.cos(dir * yaw), f = Math.sin(dir * yaw);
  return vec(n.x * e + z * f, y, z * e - n.x * f);
}

/* Work out a shot. The player picks the face, pace and aim; the arm finds the swing that goes with them.
   slack: how much pace may be given up to clear the net. */
function plan(b, want) {
  const dir = Math.sign(want.z - b.z) || 1; let { pace } = want, z = want.z, shot, square;
  for (let tries = 0; ; tries++) {
    square = solve(b, null, pace, b.x * .2, z);
    const facing = unit(mix(square.out, velocity(b), -1)), n = tilt(facing, want.pitch, want.yaw, dir);
    shot = { ...solve(b, n, pace, want.x, z), n, facing, square: square.out, pace };
    if (shot.land.clear > .025 || pace < want.pace * (1 - want.slack) || pace < 2.6) return shot;
    pace *= .94; if (Math.abs(z) < 1.1) z += dir * .06;
  }
}
function planServe(b, want) {
  const dir = Math.sign(want.z - b.z) || 1; let best = null;
  const look = (pitch, yaw) => {
    for (const k of [1, .9, 1.12, .8, 1.25, .7, .6, 1.4]) {
      const pace = want.pace * k; if (pace < 2.4) continue;
      for (const first of [.95, .7, 1.15, .45]) {
        const square = solve(b, null, pace, want.x, want.z, true, -dir * first).out, facing = unit(mix(square, velocity(b), -1)), n = tilt(facing, pitch, yaw, dir);
        const shot = solve(b, n, pace, want.x, want.z, true, -dir * first), { land } = shot, deep = land.z * dir;
        if (land.lost || !land.first || land.first.z * dir > -.08 || Math.abs(land.first.x) > HALF_W - .02 || land.clear < .012 || deep < .12 || deep > HALF_L - .07 || Math.abs(land.x) > HALF_W - .03) continue;
        const cost = Math.abs(land.z - want.z) + Math.abs(k - 1) * 1.2;
        if (!best || cost < best.cost) best = { ...shot, n, facing, square, pace, cost };
      }
    }
    return best;
  };
  // A face turned too far for a legal serve is eased back until one exists.
  for (const ease of [1, .75, .5, .25, 0]) if (look(want.pitch * ease, want.yaw * ease)) return { ...best, ease };
  return null;
}

/* Where a ball can be hit after it bounces on this side (1 is yours, -1 theirs). null if it never bounces there. */
function intercept(ball, side, bounced) {
  const b = { ...ball }, H = .004; let up = bounced;
  for (let t = 0; t < 3; t += H) {
    const { y, z } = b; step(b, H);
    if (z * b.z < 0 && b.y < TOP + NET) return null;
    if (b.y <= REST && y > REST && b.vy < 0 && Math.abs(b.x) < HALF_W + R && Math.abs(b.z) < HALF_L + R) {
      if (up) return { ...b, t };
      b.y = REST; bounce(b); if (b.z * side > 0) up = true;
    }
    const far = b.z * side;
    if (up && ((far > 1.72 && b.y < 1.3) || far > 2.5 || (b.vy < 0 && b.y < .93 && far > .2))) return { ...b, t };
    if (b.y < .3) return null;
  }
  return null;
}

/* Spin in the terms players use, in turns a minute. side over 0 curves the ball to the right as its hitter sees it. */
function describe(b) {
  const flat = Math.hypot(b.vx, b.vz) || 1, fx = b.vx / flat, fz = b.vz / flat, rpm = 60 / (2 * Math.PI);
  return { top: (b.wx * fz - b.wz * fx) * rpm, side: -b.wy * rpm, kmh: Math.hypot(b.vx, b.vy, b.vz) * 3.6 };
}

window.PongPhysics = { R, HALF_W, HALF_L, TOP, NET, NET_HALF, REST, vec, dot, cross, mix, size, unit, clamp, velocity, spin, step, bounce, hit, handFor, tilt, plan, planServe, intercept, describe, fly };
})();
