(() => {
const $ = (id) => document.getElementById(id), T = window.THREE, P = window.PongPhysics;
if (!T || !P) { $("message").textContent = "The 3D engine did not load. Refresh to try again."; return; }
const { R, HALF_W, HALF_L, TOP, NET, NET_HALF, REST, vec, dot, mix, size, unit, clamp } = P;

/* speed: how fast time runs. reach: how far off the ball you can be and still hit it. safe: your shots always go in.
   early: how long before the ball a swipe still counts, in milliseconds. drive: pace a full swing adds. read: how much of their spin your arm allows for. free: turning the face without swinging.
   slack: pace given up to clear the net. The rest is how the opponent plays. */
const LEVELS = [
  { speed: .46, early: 520, reach: .5, safe: true, drive: 3.6, edge: .55, read: 1, free: 99, slack: .9, ring: .75, pace: [4.1, 4.8], wide: .34, pitch: [-.1, .15], yaw: 0, miss: .36, think: .26, legs: 1.9 },
  { speed: .58, early: 420, reach: .26, safe: true, drive: 5, edge: .66, read: 1, free: 99, slack: .8, ring: .5, pace: [4.6, 6.6], wide: .54, pitch: [-.3, .35], yaw: .25, miss: .27, think: .2, legs: 2.5 },
  { speed: .72, early: 260, reach: .19, safe: false, drive: 7.2, edge: 9, read: .94, free: 4, slack: .4, ring: 0, pace: [5.4, 8.4], wide: .58, pitch: [-.45, .6], yaw: .5, miss: .28, think: .14, legs: 3.5 },
];
const MAX_PITCH = .8, MAX_YAW = .75, TOUCH = matchMedia("(hover:none)").matches;
const between = ([a, b]) => a + Math.random() * (b - a), either = () => Math.random() * 2 - 1;

/* ---------- scene ---------- */
const canvas = $("game"), renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.outputEncoding = T.sRGBEncoding;
const tone = (hex) => new T.Color(hex).convertSRGBToLinear();
const scene = new T.Scene(); scene.background = new T.Color(0x5d1218); scene.fog = new T.Fog(0x5d1218, 7, 17);
const camera = new T.PerspectiveCamera(46, 1, .05, 40);
scene.add(new T.HemisphereLight(0xffffff, 0xb08a84, .72));
const lamp = new T.DirectionalLight(0xfff6e8, .62); lamp.position.set(-1.2, 5, 1.4); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048);
Object.assign(lamp.shadow.camera, { left: -2.6, right: 2.6, top: 3.4, bottom: -3.4, near: 1, far: 9 }); lamp.shadow.bias = -.0004; lamp.shadow.radius = 3; scene.add(lamp);
const flat = (color, rough = .8) => new T.MeshStandardMaterial({ color: tone(color), roughness: rough });
const box = (w, h, d, material, x, y, z, shadow = true) => { const part = new T.Mesh(new T.BoxGeometry(w, h, d), material); part.position.set(x, y, z); part.receiveShadow = true; part.castShadow = shadow; scene.add(part); return part; };
const white = flat(0xffffff, .6), dark = flat(0x1a2230, .6), wood = flat(0xc89a62, .65);
const floor = new T.Mesh(new T.PlaneGeometry(40, 40), flat(0xa9282d, .95)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
for (const [w, d, x, z] of [[6.4, .05, 0, -5], [6.4, .05, 0, 5], [.05, 10, -3.2, 0], [.05, 10, 3.2, 0]]) box(w, .004, d, white, x, .002, z, false);
box(HALF_W * 2, .03, HALF_L * 2, flat(0x1463b8, .5), 0, TOP - .015, 0);
box(HALF_W * 2 - .1, .05, HALF_L * 2 - .14, dark, 0, TOP - .055, 0);
for (const [w, d, x, z] of [[.02, HALF_L * 2, -HALF_W + .01, 0], [.02, HALF_L * 2, HALF_W - .01, 0], [HALF_W * 2, .02, 0, -HALF_L + .01], [HALF_W * 2, .02, 0, HALF_L - .01], [.004, HALF_L * 2, 0, 0]]) box(w, .002, d, white, x, TOP + .0005, z, false);
for (const x of [-.6, .6]) { for (const z of [-1.05, 1.05]) box(.045, .7, .045, dark, x, .35, z); box(.04, .04, 2.1, dark, x, .14, 0); }
const paint = (w, h, draw) => { const sheet = document.createElement("canvas"); sheet.width = w; sheet.height = h; draw(sheet.getContext("2d")); const map = new T.CanvasTexture(sheet); map.encoding = T.sRGBEncoding; return map; };
const weave = paint(16, 16, (g) => { g.strokeStyle = "#fff"; g.lineWidth = 2; g.strokeRect(0, 0, 16, 16); }); weave.wrapS = weave.wrapT = T.RepeatWrapping; weave.repeat.set(96, 8);
const net = new T.Mesh(new T.PlaneGeometry(NET_HALF * 2, NET, 24, 1), new T.MeshBasicMaterial({ map: weave, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false })); net.position.set(0, TOP + NET / 2, 0); scene.add(net);
const tape = box(NET_HALF * 2, .014, .008, white, 0, TOP + NET - .006, 0); for (const x of [-1, 1]) box(.02, NET + .05, .02, dark, x * NET_HALF, TOP + NET / 2 - .02, 0);
for (const z of [-5.6, 5.9]) for (let i = -3; i <= 3; i++) box(1.5, .72, .03, flat(i % 2 ? 0x17396a : 0x1b4784, .9), i * 1.53, .36, z, false);
for (const x of [-4.2, 4.2]) for (let i = -3; i <= 3; i++) box(.03, .72, 1.5, flat(i % 2 ? 0x17396a : 0x1b4784, .9), x, .36, i * 1.53, false);

function makePaddle(near) {
  const paddle = new T.Group(), add = (shape, material, y, z) => { const part = new T.Mesh(shape, material); part.position.set(0, y, z); part.castShadow = true; paddle.add(part); };
  const disc = (r, d) => { const shape = new T.CylinderGeometry(r, r, d, 44); shape.rotateX(Math.PI / 2); shape.scale(1, 1.05, 1); return shape; };
  const red = flat(0xd3242b, .6), black = flat(0x17181c, .6);
  add(disc(.0775, .007), wood, 0, 0); add(disc(.0755, .004), near ? red : black, 0, .0055); add(disc(.0755, .004), near ? black : red, 0, -.0055);
  add(new T.BoxGeometry(.03, .1, .022), wood, -.122, 0); add(new T.BoxGeometry(.05, .02, .016), wood, -.078, 0); add(new T.BoxGeometry(.033, .012, .025), dark, -.172, 0);
  paddle.scale.setScalar(1.3); scene.add(paddle); return paddle;
}
const you = makePaddle(true), them = makePaddle(false);
// The ball has an orange half and a stripe so its spin can be seen.
const skin = paint(256, 128, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#ff8a1f"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#1b2a44"; g.fillRect(122, 0, 12, 128); g.fillRect(0, 0, 6, 128); g.fillRect(250, 0, 6, 128); });
const ballMesh = new T.Mesh(new T.SphereGeometry(R * 1.2, 28, 20), new T.MeshStandardMaterial({ map: skin, roughness: .45, emissive: 0x3a3a3a })); ballMesh.castShadow = true; scene.add(ballMesh);
const ringOf = (a, b, opacity) => { const ring = new T.Mesh(new T.RingGeometry(a, b, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity, depthWrite: false, side: T.DoubleSide })); scene.add(ring); return ring; };
const mark = ringOf(.022, .034, 0); mark.rotation.x = -Math.PI / 2; mark.position.y = TOP + .004;
const guide = ringOf(.108, .118, 0);
// The trail is a ribbon coloured by spin.
const TAIL = 48, tail = [], tailShape = new T.BufferGeometry(), tailAt = new Float32Array(TAIL * 6), tailTint = new Float32Array(TAIL * 8);
tailShape.setAttribute("position", new T.BufferAttribute(tailAt, 3)); tailShape.setAttribute("color", new T.BufferAttribute(tailTint, 4));
{ const index = []; for (let i = 0; i < TAIL - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); tailShape.setIndex(index); }
const ribbon = new T.Mesh(tailShape, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide })); ribbon.frustumCulled = false; scene.add(ribbon);
const TINTS = { flat: tone(0xffffff), top: tone(0xffb52e), back: tone(0x6fd0ff), side: tone(0xa6f07a) }; let tint = TINTS.flat;

/* ---------- sound ---------- */
const store = (key, value) => { try { if (value === undefined) return localStorage.getItem("ot2.pingpong." + key); localStorage.setItem("ot2.pingpong." + key, value); } catch { /* storage blocked */ } return null; };
let audio, hiss, sound = store("sound") !== "0";
const wake = () => { try { audio ||= new AudioContext(); if (audio.state === "suspended") audio.resume(); } catch { /* no sound */ } };
function knock(pitch, loud = .2, length = .05, brush = 0) {
  if (!sound || !audio || audio.state !== "running") return;
  const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(pitch * 1.6, t); o.frequency.exponentialRampToValueAtTime(pitch, t + .018);
  g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(.001, t + length); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + length);
  if (!hiss) { hiss = audio.createBuffer(1, audio.sampleRate * .2, audio.sampleRate); const data = hiss.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1; }
  const n = audio.createBufferSource(), f = audio.createBiquadFilter(), a = audio.createGain(), last = .012 + brush * .11; n.buffer = hiss; f.type = "bandpass"; f.frequency.value = brush ? 3400 : 2300; f.Q.value = .8;
  a.gain.setValueAtTime(loud * (.5 + brush * .5), t); a.gain.exponentialRampToValueAtTime(.001, t + last); n.connect(f).connect(a).connect(audio.destination); n.start(t); n.stop(t + last);
}

/* ---------- match ---------- */
let wristed = { pitch: 0, yaw: 0 }; // how the face was turned on your last shot
let level = clamp(Number(store("level2") ?? 0) || 0, 0, 2), practice = false, score = [0, 0], server = 0, over = false, rally = 0, longest = 0;
// phase: ready (holding the ball), toss, live, dead. hitter: 0 you, 1 them. landed: bounces on the far side since the last hit.
let phase = "dead", hitter = 0, landed = 0, serving = false, own = 0, clipped = false, advice = "", timers = [];
const ball = { x: 0, y: 1, z: 1.7, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0 }, look = new T.Quaternion();
const IDLE = unit(vec(0, .1, -1)), THEIR_IDLE = unit(vec(0, .1, 1));
const arm = (z, n) => ({ x: 0, y: .95, z, face: n, goal: n, kick: vec(0, 0, 0), push: vec(0, 0, 0), roll: 0, at: null });
const hand = Object.assign(arm(1.72, IDLE), { own: 0, tall: .95, flickX: 0, flickY: 0, offX: 0, offY: 0, offZ: 0, stand: 1.4, locked: false, lockedAt: 0, lunge: false, pitch: 0, yaw: 0, toPitch: 0, toYaw: 0, base: 1.72, body: 0 }), foe = Object.assign(arm(-1.75, THEIR_IDLE), { wait: 0, slipX: 0, pitch: 0, yaw: 0 });
const later = (seconds, run) => timers.push({ seconds, run }), say = (text) => { $("message").textContent = text; };
const faceOf = (b) => { const v = P.velocity(b), dir = -Math.sign(b.z); return unit(mix(vec((b.x * .2 - b.x) * 1.5, 2.9, dir * 4.5), v, -1)); };

function paintScore() {
  $("you-name").textContent = practice ? "Rally" : "You"; $("them-name").textContent = practice ? "Best" : "Them";
  $("you").textContent = practice ? rally : score[0]; $("them").textContent = practice ? longest : score[1];
  $("you-name").classList.toggle("serving", !practice && !server); $("them-name").classList.toggle("serving", !practice && !!server);
}
function ready() {
  const sum = score[0] + score[1]; phase = "ready"; tail.length = 0; own = landed = 0; clipped = hand.locked = hand.lunge = false; hand.at = foe.at = null; rally = 0;
  Object.assign(ball, { vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0 });
  server = practice ? 1 : score[0] >= 10 && score[1] >= 10 ? sum % 2 : Math.floor(sum / 2) % 2;
  hand.goal = IDLE; foe.goal = THEIR_IDLE; foe.slipX = 0;
  paintScore(); $("incoming").textContent = ""; say(server ? "" : TOUCH ? "Tap to serve" : "Click to serve");
  if (server) later(practice ? .5 : .9, toss);
}
const holdBall = () => { const who = server ? foe : hand; ball.x = who.x - (server ? 0 : .16); ball.y = .98; ball.z = who.z + (server ? .16 : -.16); };
function toss() { if (phase !== "ready") return; holdBall(); phase = "toss"; ball.vy = 1.9; if (!server) say(""); }

const shotName = (d) => { const all = Math.hypot(d.top, d.side); if (all < 500) return ["Flat", "flat"]; if (Math.abs(d.side) > Math.abs(d.top) * 1.2) return ["Sidespin", "side"]; const turn = Math.abs(d.side) > Math.abs(d.top) * .5 ? "Side-" : ""; const name = d.top > 0 ? "topspin" : "backspin"; return [turn ? turn + name : name[0].toUpperCase() + name.slice(1), d.top > 0 ? "top" : "back"]; };
function launch(who, arm, n, V) {
  const before = P.spin(ball); P.hit(ball, n, V);
  const told = P.describe(ball), [name, kind] = shotName(told);
  tint = TINTS[kind]; tail.length = 0; arm.face = n; arm.goal = who ? n : IDLE; arm.push = mix(vec(0, 0, 0), V, Math.min(1, 9 / (size(V) || 1)) * .75);
  arm.kick = vec(clamp(ball.x - arm.x, -.55, .55), ball.y - arm.y, clamp(ball.z - arm.z, -.3, .3));
  serving = phase === "toss"; phase = "live"; hand.locked = hand.lunge = false; hitter = who; landed = own = 0; clipped = false; rally++; if (!practice) longest = Math.max(longest, rally);
  knock(who ? 560 : 640, clamp(.1 + told.kmh / 160, .1, .32), .05, clamp(size(mix(P.spin(ball), before, -1)) / 600, 0, 1));
  const words = name;
  if (who) { $("incoming").textContent = words; $("incoming").className = kind + "-tint"; }
  else { $("shot").textContent = Math.hypot(wristed.pitch, wristed.yaw) > .1 ? words : ""; $("shot").className = kind + "-tint"; if (turning === null && !held.size) hand.toPitch = hand.toYaw = 0; } // an angle set by hand lasts one shot
  if (practice) paintScore();
  // whoever is receiving starts moving to where the ball will be
  const next = who ? hand : foe; next.at = P.intercept(ball, who ? 1 : -1); if (next.at) next.at.left = next.at.t; else next.goal = who ? IDLE : THEIR_IDLE;
  if (next.at) next.goal = faceOf(next.at);
  if (!who) { foe.wait = LEVELS[level].think; foe.slipX = either() * .03 * (practice ? 0 : 1); } else foe.at = null;
}

/* ---------- your shot ---------- */
/* The wrist follows the swing: up closes the face, down opens it, sideways turns it. An angle set by hand is added on top. */
const calm = (v) => Math.sign(v) * Math.max(0, Math.abs(v) - .5);
const wrist = (x, y) => ({ pitch: clamp(hand.pitch + clamp(calm(y) * .2, -.45, .45), -MAX_PITCH, MAX_PITCH), yaw: clamp(hand.yaw + clamp(calm(x) * .17, -.45, .45), -MAX_YAW, MAX_YAW) });
const lands = ({ land }) => !land.lost && land.clear > .01 && Math.abs(land.x) < HALF_W - .02 && land.z < -.1 && land.z > .03 - HALF_L;
function yourShot() {
  const set = LEVELS[level], swing = swingNow(), turned = wristed = wrist(swing.x, swing.y), sx = calm(swing.x), drive = clamp(calm(swing.y) / 2.6, -.6, 1.4), up = Math.max(0, drive), serve = phase === "toss";
  const power = set.safe ? Math.min(1, up) : up, x = clamp(ball.x * .15 + sx * .24 + hand.yaw * .8, -set.edge, set.edge);
  const want = { ...turned, slack: set.slack, pace: 4.5 + set.drive * power + 1.5 * Math.min(0, drive), x, z: -(.86 + .24 * Math.min(1, up) + (set.safe ? 0 : Math.max(0, drive - 1.05) * .9) + .5 * Math.min(0, drive)) };
  advice = "";
  if (serve) {
    const shot = P.planServe(ball, { ...want, pace: 4.3 + 2.4 * power, x: clamp(x, -.6, .6), z: -clamp(.75 + .3 * up + .4 * Math.min(0, drive), .4, 1.1) }) || P.planServe(ball, { pitch: 0, yaw: 0, pace: 4.5, x: 0, z: -.8 });
    if (shot) return launch(0, hand, shot.n, P.handFor(ball, shot.out, shot.n));
  }
  learn(swing);
  let shot = P.plan(ball, want);
  if (set.safe) for (const ease of [.6, .3, 0]) { if (lands(shot)) break; shot = P.plan(ball, { ...want, pitch: want.pitch * ease, yaw: want.yaw * ease, pace: 3.6 + (want.pace - 3.6) * ease, x: x * (.5 + ease * .5), z: -.9, slack: .9 }); }
  const { n } = shot; let V = P.handFor(ball, shot.out, n);
  // On Pro, turning the face by hand takes brushing, and you can only brush as fast as you swing.
  const extra = mix(V, P.handFor(ball, shot.square, shot.facing), -1), brush = mix(extra, n, -dot(extra, n)), much = size(brush), over = much - (set.free + 6 * Math.hypot(swing.x, swing.y));
  if (over > 0) { V = mix(V, brush, -over / much); if (over > .8) advice = "Swing faster when the paddle is angled"; }
  if (set.read < 1) V = mix(V, P.cross(P.spin(ball), n), R * (1 - set.read));
  launch(0, hand, n, V); hitch = .05 * Math.min(1, power); if (TOUCH) navigator.vibrate?.(8 + 10 * power);
}

/* ---------- their shot ---------- */
function theirShot() {
  const set = LEVELS[level], serve = phase === "toss", low = ball.y < .9, told = P.describe(ball), care = practice ? .25 : 1 + rally * .03, easy = clamp((30 - told.kmh) / 14, 0, 1); // slow balls get attacked, long rallies wear them down
  const push = low && Math.random() < .55, pitch = push ? set.pitch[0] * Math.random() : between([0, set.pitch[1]]), yaw = Math.random() < .5 ? either() * set.yaw : 0;
  const wide = practice ? .35 : set.wide, away = level === 2 && Math.random() < .6 ? -Math.sign(hand.x || 1) * wide * (.5 + Math.random() * .5) : either() * wide;
  const want = { pitch: serve ? between(set.pitch) : pitch, yaw, slack: .6, pace: push ? between(set.pace) * .75 : set.pace[0] + (set.pace[1] - set.pace[0]) * clamp(Math.random() * .8 + easy * .45, 0, 1.1), x: away, z: .7 + Math.random() * .45 };
  const shot = serve ? P.planServe(ball, { ...want, pace: Math.min(want.pace, 6), x: away * .9 }) || P.planServe(ball, { pitch: 0, yaw: 0, pace: 4.5, x: 0, z: .8 }) : P.plan(ball, want);
  const V = P.handFor(ball, shot.out, shot.n);
  // Fast, spinning and wide balls are the ones they get wrong.
  if (!serve) { const wrong = set.miss * care * (.6 + told.kmh / 45 + Math.hypot(told.top, told.side) / 3600 + Math.abs(ball.x) * .5); V.x += either() * wrong; V.y += either() * wrong; V.z += either() * wrong; }
  foe.pitch = want.pitch; foe.yaw = want.yaw; launch(1, foe, shot.n, V);
}

function point(who, why) {
  if (phase !== "live") return; phase = "dead"; if (clipped && why !== "Point") why = "Net"; $("incoming").textContent = "";
  if (practice) { longest = Math.max(longest, rally); paintScore(); say(who && advice ? `${why}. ${advice}` : why === "Point" ? "" : why); later(who && advice ? 1.7 : .8, ready); return; }
  score[who]++; paintScore(); knock(who ? 220 : 880, .1, .18);
  const [a, b] = score;
  if (Math.max(a, b) >= 11 && Math.abs(a - b) >= 2) { over = true; say(`${a > b ? "You win" : "They win"} ${a}\u2013${b}. Longest rally ${longest}.`); return; }
  const help = who && hitter === 0 && advice; say(help ? `${why}. ${advice}` : why); later(help ? 2 : 1.2, ready);
}
function restart() { timers = []; score = [0, 0]; over = false; longest = rally = 0; advice = ""; $("shot").textContent = ""; ready(); }

/* ---------- one small step of time ---------- */
function step(h) {
  const set = LEVELS[level];
  moveFoe(h, set);
  for (const arm of [hand, foe]) for (const k of ["x", "y", "z"]) { arm.push[k] += (-170 * arm.kick[k] - 24 * arm.push[k]) * h; arm.kick[k] += arm.push[k] * h; }
  if (phase === "ready") return holdBall();
  if (phase === "toss") {
    const who = server ? foe : hand; ball.vy -= 9.81 * h; ball.y += ball.vy * h; if (server) ball.x = who.x;
    if (ball.vy < 0 && ball.y < .99) server ? theirShot() : yourShot();
    return;
  }
  const { x, y, z } = ball; P.step(ball, h);
  const spot = Math.exp(-h * .05); ball.wx *= spot; ball.wy *= spot; ball.wz *= spot;
  if (z * ball.z < 0 && Math.abs(ball.x) < NET_HALF) {
    const k = z / (z - ball.z), at = y + (ball.y - y) * k, top = TOP + NET;
    if (at > TOP && at < top - R * .2) { ball.z = z; ball.vz *= -.1; ball.vx *= .3; ball.vy *= .4; ball.wx *= .3; ball.wz *= .3; clipped = true; shake = 1; knock(150, .14, .1); if (phase === "live" && Math.sign(z) === (hitter ? -1 : 1)) foe.at = hand.at = null; }
    else if (at >= top - R * .2 && at < top + R) { const deep = 1 - (at - top) / R; ball.vz *= 1 - .45 * clamp(deep, 0, 1); ball.vy = Math.abs(ball.vy) * .3 + .7 * (1 - clamp(deep, 0, 1) * .5); clipped = true; shake = .6; knock(260, .12, .07); const to = hitter ? hand : foe; if (phase === "live") { to.at = P.intercept(ball, hitter ? 1 : -1); if (to.at) to.at.left = to.at.t; } }
  }
  if (ball.y <= REST && y > REST && Math.abs(ball.x) < HALF_W + R * .5 && Math.abs(ball.z) < HALF_L + R * .5) {
    ball.y = REST; const fall = -ball.vy; P.bounce(ball); knock(410, clamp(fall * .06, .02, .18), .05);
    mark.position.x = ball.x; mark.position.z = ball.z; mark.material.opacity = .85;
    if (phase === "live") {
      const mine = ball.z > 0 ? 0 : 1;
      if (mine === hitter) { own++; if (!serving || own > 1 || landed) { if (landed) point(hitter, "Point"); else point(1 - hitter, "Net"); } }
      else if (serving && !own) point(1 - hitter, "Fault");
      else if (++landed === 2) point(hitter, hitter ? "Double bounce" : "Point");
      else if (landed === 1 && serving && clipped) { phase = "dead"; rally = 0; say("Let. Serve again"); later(1, ready); }
    }
  }
  if (ball.y < R && ball.vy < 0) { ball.y = R; ball.vy *= -.72; ball.vx *= .8; ball.vz *= .8; ball.wx *= .6; ball.wy *= .6; ball.wz *= .6; if (phase === "dead" && ball.vy > .4) knock(300, .03, .04); }
  if (phase !== "live") return;
  if (landed === 1) {
    if (hitter && ball.z > hand.z && ball.z < hand.base + .32 && ball.y > .3 && ball.y < 1.9 && Math.abs(ball.x - (following() ? hand.x : hand.own)) < set.reach) {
      // the ball leaves at the quickest part of the swipe, and one that starts a touch late still counts
      if (ball.z > hand.base + .16 || ball.y < .55 || (ball.vy < 0 && ball.y < TOP + .11 && ball.z < HALF_L + .1) || (swinging() && peaked())) return yourShot();
    }
    if (!hitter && ball.z < foe.z && ball.z > foe.z - .3 && ball.y > .35 && Math.abs(ball.x - foe.x) < .16) return theirShot();
  }
  if (ball.y < .55 || Math.abs(ball.z) > 3.6 || Math.abs(ball.x) > 2.6) {
    if (landed) { if (ball.y < .3 || Math.abs(ball.z) > 3.6 || Math.abs(ball.x) > 2.6) { if (hitter) advice = ""; point(hitter, hitter ? "Missed" : "Point"); } }
    else point(1 - hitter, Math.abs(ball.z) > HALF_L && Math.abs(ball.x) < HALF_W + .25 ? "Long" : Math.abs(ball.x) > HALF_W ? "Wide" : "Net");
  }
}
function moveFoe(h, set) {
  let x = 0, z = -1.75, y = .95;
  if (phase === "live" && !hitter && foe.at) { foe.wait -= h; if (foe.wait > 0) { x = foe.x; z = foe.z; } else { x = clamp(foe.at.x + foe.slipX, -1.7, 1.7); z = foe.at.z + .01; } y = foe.at.y; }
  else if (phase === "ready" || phase === "toss") { x = server ? -.25 : 0; y = .97; }
  const most = set.legs * h * (practice ? 1.6 : 1), dx = x - foe.x, dz = z - foe.z, far = Math.hypot(dx, dz), k = far > most ? most / far : 1, calm = Math.min(1, h * 14);
  foe.x += dx * Math.max(Math.min(k, 1), 0) * (far > most ? 1 : calm); foe.z += dz * k * (far > most ? 1 : calm); foe.y += (y - foe.y) * Math.min(1, h * 9);
}

/* ---------- controls ---------- */
/* Your hand. The pointer's place moves the paddle, its speed is the swing. */
let strength = clamp(Number(store("strength")) || 1, .5, 2), flip = store("flip") === "1";
const track = [], swings = [], fingers = new Map(), held = new Set(); let turning = null, servedAt = 0;
const pointer = { x: 0, y: -.2, used: false }; let autoUntil = 0;
// While you are setting the angle you cannot also move, so the paddle lines itself up.
const following = () => hand.locked || turning !== null || performance.now() < autoUntil;
const swinging = () => { const s = swingNow(); return Math.hypot(s.x, s.y) > .9; };
const unitPx = () => Math.min(innerHeight, innerWidth * .8);
function place(event, fresh) {
  const now = event.timeStamp; if (fresh) { track.length = 0; swings.length = 0; }
  track.push({ x: event.clientX, y: event.clientY, t: now }); while (track.length > 2 && now - track[0].t > 45) track.shift();
  const from = track[0], gap = Math.max(12, now - from.t) / 1000 * unitPx() / strength;
  if (track.length > 1) { swings.push({ x: (event.clientX - from.x) / gap, y: (from.y - event.clientY) / gap, t: now }); while (swings.length > 60) swings.shift(); }
  pointer.x = event.clientX / innerWidth * 2 - 1; pointer.y = 1 - (event.clientY - (event.pointerType === "touch" ? 80 : 0)) / innerHeight * 2; pointer.used = true;
}
/* The fastest part of the last moment counts, so you do not have to peak exactly on the ball. */
let usual = clamp(Number(store("usual")) || 2.4, 1.2, 4.5);
function swingNow(early = LEVELS[level].early) {
  const now = performance.now(); let best = vec(0, 0, 0), most = .25;
  for (const s of swings) {
    const age = now - s.t; if (age > early) continue;
    // running across to reach the ball is not a swipe
    const x = s.t < hand.lockedAt ? s.x * .3 : s.x, fast = Math.hypot(x, s.y) * (1 - age / early * .4); if (fast > most) { most = fast; best = { x, y: s.y }; }
  }
  const gain = 2.4 / usual, k = gain * Math.min(1, 7 / (Math.hypot(best.x, best.y) * gain || 1)); return { x: best.x * k, y: best.y * k };
}
/* Learn how fast this hand and this mouse or touchpad usually swipe, so a normal swipe is a normal shot. */
function learn(swing) {
  const raw = Math.hypot(swing.x, swing.y) * usual / 2.4 / strength; if (raw < .9) return;
  usual = clamp(usual + (Math.min(raw, 5) - usual) * .08, 1.2, 4.5); store("usual", usual.toFixed(2));
}
function peaked() {
  const last = swings[swings.length - 1]; if (!last || performance.now() - last.t > 45) return true;
  let most = 0; for (const s of swings) if (last.t - s.t < 160) most = Math.max(most, Math.hypot(s.x, s.y));
  return Math.hypot(last.x, last.y) < most * .85;
}
// The face turns any way, out to the edge of the dial.
const setFace = (pitch, yaw) => { const far = Math.max(1, Math.hypot(pitch / MAX_PITCH, yaw / MAX_YAW)); hand.toPitch = pitch / far; hand.toYaw = yaw / far; };
const turn = (pitch, yaw) => setFace(hand.toPitch + pitch, hand.toYaw + yaw);
const square = () => { hand.toPitch = hand.toYaw = 0; };
const begin = () => { if (over) { restart(); return true; } if (phase === "ready" && !server) { servedAt = performance.now(); toss(); return true; } return false; };
const drag = (event, old) => turn(-(event.clientY - old.y) * .0055, (event.clientX - old.x) * .0055);

canvas.addEventListener("pointerdown", (event) => {
  wake(); event.preventDefault(); document.activeElement?.blur?.();
  fingers.set(event.pointerId, { x: event.clientX, y: event.clientY }); try { canvas.setPointerCapture(event.pointerId); } catch { /* pointer already gone */ }
  if (event.pointerType === "touch") { if (fingers.size === 1) { place(event, true); begin(); } else if (turning === null) turning = event.pointerId; }
  else if (event.button === 2 || !begin()) turning = event.pointerId;
});
addEventListener("pointermove", (event) => {
  if ($("help").open || event.target === dial) return;
  const old = fingers.get(event.pointerId);
  if (turning === event.pointerId && old) { drag(event, old); track.length = 0; } else if (event.pointerType !== "touch" || old) for (const part of event.getCoalescedEvents?.().length ? event.getCoalescedEvents() : [event]) place(part);
  if (old) { old.x = event.clientX; old.y = event.clientY; }
});
const lift = (event) => { fingers.delete(event.pointerId); if (turning === event.pointerId) { turning = null; track.length = 0; } };
canvas.addEventListener("pointerup", lift); canvas.addEventListener("pointercancel", lift); canvas.addEventListener("lostpointercapture", lift);
canvas.addEventListener("contextmenu", (event) => event.preventDefault());
canvas.addEventListener("dblclick", () => { if (performance.now() - servedAt > 700) square(); });
/* A wheel clicks in steps of 120; a touchpad sends many small moves. Rolling or sliding forward closes the face on both. */
let padUntil = 0;
canvas.addEventListener("wheel", (event) => {
  event.preventDefault(); const now = performance.now(); autoUntil = now + 900; const notch = event.deltaMode !== 0 || (Math.abs(event.wheelDeltaY || event.wheelDeltaX || 0) % 120 === 0 && Math.abs(event.deltaY || event.deltaX) >= 60);
  if (!notch) padUntil = now + 500; const pad = now < padUntil, way = (pad ? 1 : -1) * (flip ? -1 : 1), scale = event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? 300 : 1;
  const dx = clamp(event.deltaX * scale, -140, 140), dy = clamp(event.deltaY * scale, -140, 140);
  if (event.shiftKey && !pad) turn(0, (dx || dy) * .0012 * (flip ? -1 : 1)); else turn(dy * way * (pad ? .0022 : .0012), dx * (pad ? -way * .0022 : .0012));
}, { passive: false });
const KEYS = { w: [1, 0], s: [-1, 0], d: [0, 1], a: [0, -1] };
addEventListener("keydown", (event) => {
  if ($("help").open || event.ctrlKey || event.altKey || event.metaKey) return; const key = event.key.toLowerCase();
  if (KEYS[key]) held.add(key); if (key === "x") square();
  if (key === " " && event.target.tagName !== "BUTTON") { event.preventDefault(); wake(); begin(); }
});
addEventListener("keyup", (event) => held.delete(event.key.toLowerCase())); addEventListener("blur", () => { held.clear(); fingers.clear(); turning = null; });
/* The dial can be dragged too, which is the one-finger way to set the face. */
const dial = $("dial"), setDial = (event) => { const r = dial.getBoundingClientRect(); setFace((1 - (event.clientY - r.top) / r.height * 2) * 1.25 * MAX_PITCH, ((event.clientX - r.left) / r.width * 2 - 1) * 1.25 * MAX_YAW); };
dial.addEventListener("pointerdown", (event) => { event.preventDefault(); wake(); dial.setPointerCapture(event.pointerId); setDial(event); });
dial.addEventListener("pointermove", (event) => { if (dial.hasPointerCapture(event.pointerId)) setDial(event); });
dial.addEventListener("dblclick", square);

/* ---------- drawing ---------- */
let shake = 0; const aim = new T.Vector3(), AHEAD = new T.Vector3(0, 0, -1), BEHIND = new T.Vector3(0, 0, 1), side = new T.Vector3(), eye = new T.Vector3(), turnBy = new T.Quaternion(), rollBy = new T.Quaternion(), axis = new T.Vector3();
function pose(mesh, arm, ahead, dt, pitch, yaw, dir) {
  const k = Math.min(1, dt * 11); arm.face = unit(vec(arm.face.x + (arm.goal.x - arm.face.x) * k, arm.face.y + (arm.goal.y - arm.face.y) * k, arm.face.z + (arm.goal.z - arm.face.z) * k));
  const n = arm.struck > 0 ? arm.face : P.tilt(arm.face, pitch, yaw, dir);
  turnBy.setFromUnitVectors(ahead, axis.set(n.x, n.y, n.z)); mesh.quaternion.slerp(turnBy.multiply(rollBy.setFromAxisAngle(BEHIND, arm.roll)), Math.min(1, dt * 30));
  mesh.position.set(arm.x + arm.kick.x, Math.max(.2, arm.y + arm.kick.y), arm.z + arm.kick.z);
}
function moveHand(dt) {
  for (const key of held) turn(KEYS[key][0] * 1.9 * dt, KEYS[key][1] * 1.9 * dt);
  const soft = 1 - Math.exp(-dt * 20); hand.pitch += (hand.toPitch - hand.pitch) * soft; hand.yaw += (hand.toYaw - hand.yaw) * soft;
  const coming = phase === "live" && hitter && hand.at, ease = 1 - Math.exp(-dt * 9), set = LEVELS[level];
  hand.base += ((coming ? hand.at.z : 1.72) - hand.base) * ease;
  // The paddle sits under the pointer.
  aim.set(pointer.x, pointer.y, .5).unproject(camera).sub(camera.position); const far = (hand.base - camera.position.z) / aim.z;
  hand.stand += ((!server && (phase === "ready" || phase === "toss") ? .6 : 1.4) - hand.stand) * ease; const { stand } = hand; // serves are hit from behind the table
  hand.own = clamp(camera.position.x + aim.x * far, -stand, stand); hand.tall = clamp(camera.position.y + aim.y * far, .5, 1.5);
  // As the ball arrives, a paddle that is close enough is drawn onto it. Once lined up after the bounce it stays there,
  // so a swipe cannot drag it off. The pull is an offset from your hand that fades, so nothing ever jumps.
  let toX = 0, toY = 0, toZ = -clamp(hand.flickY * .035, -.06, .13), rate = 7;
  if (coming) {
    const gap = Math.abs(hand.at.x - hand.own), ahead = hand.base - ball.z;
    if (!hand.locked && landed === 1 && gap < set.reach && (set.safe || ahead < .45)) { hand.locked = true; hand.lockedAt = performance.now() - 40; }
    const auto = following(), pull = auto ? 1 : gap < set.reach ? clamp(1 - ahead / 1.5, 0, 1) : 0;
    // swipe, and the paddle goes out to meet the ball
    if (hand.locked && ahead < (set.safe ? .5 : .28) && ahead > 0 && ball.y > TOP + .08 && swinging()) hand.lunge = true;
    if (pull) { const on = ahead < .25 || hand.lunge; toX = ((on ? ball.x : hand.at.x) - hand.own) * pull; rate = on ? 30 : 16; }
    toY = (clamp(ahead < .25 || hand.lunge ? ball.y : hand.at.y, .4, 1.6) - hand.tall) * (auto ? 1 : clamp(1.15 - ahead / 1.5, 0, 1)); // height always looks after itself
    if (hand.lunge) hand.offZ = Math.max(ball.z - hand.base, hand.offZ - 5 * dt);
    else if (landed === 1 && ahead < 0 && pull) toZ = Math.min(.18, -ahead); // give a little with the ball while it waits for you
  } else if (phase === "toss" && !server) { toX = ball.x - hand.own; toY = (ball.vy < 0 ? .99 : .9) - hand.tall; toZ = ball.vy < 0 ? ball.z - hand.base : 0; rate = 13; }
  const ease2 = 1 - Math.exp(-dt * rate); hand.offX += (toX - hand.offX) * ease2; hand.offY += (toY - hand.offY) * ease2; if (!hand.lunge) hand.offZ += (toZ - hand.offZ) * (1 - Math.exp(-dt * (toZ > 0 ? 30 : 13)));
  hand.sx = hand.sx === undefined ? hand.own : hand.sx + (hand.own - hand.sx) * (1 - Math.exp(-dt * 60)); hand.sy = hand.sy === undefined ? hand.tall : hand.sy + (hand.tall - hand.sy) * (1 - Math.exp(-dt * 60));
  hand.x = hand.sx + hand.offX; hand.y = hand.sy + hand.offY; hand.z = hand.base + hand.offZ; hand.body += (hand.x - hand.body) * (1 - Math.exp(-dt * 2.2));
  const s = swingNow(140), flex = 1 - Math.exp(-dt * 18); hand.flickX += (s.x - hand.flickX) * flex; hand.flickY += (s.y - hand.flickY) * flex;
}
function show(dt, sim) {
  const roll = 1 - Math.exp(-dt * 9); hand.roll += (clamp(-(hand.x - hand.body * .6) * 1.9, -1.35, 1.35) - hand.roll) * roll; foe.roll += (clamp(-foe.x * 1.3, -1.2, 1.2) - foe.roll) * roll;
  const turned = wrist(hand.flickX, hand.flickY); pose(you, hand, AHEAD, dt, turned.pitch, turned.yaw, -1); pose(them, foe, BEHIND, dt, 0, 0, 1);
  ballMesh.position.set(ball.x, ball.y, ball.z);
  // Real spin is a blur, so the ball is drawn turning slower than it is.
  const w = Math.hypot(ball.wx, ball.wy, ball.wz); if (w > .1) { turnBy.setFromAxisAngle(axis.set(ball.wx / w, ball.wy / w, ball.wz / w), w * sim * .16); look.premultiply(turnBy).normalize(); ballMesh.quaternion.copy(look); }
  camera.getWorldPosition(eye); ribbon.visible = tail.length > 2;
  for (let i = 0; i < TAIL; i++) {
    const at = tail[Math.min(i, tail.length - 1)] || ball, next = tail[Math.min(i + 1, tail.length - 1)] || at, prev = tail[Math.max(0, Math.min(i, tail.length - 1) - 1)] || at, fade = 1 - i / Math.max(2, tail.length - 1);
    side.set(prev.x - next.x, prev.y - next.y, prev.z - next.z).cross(axis.set(eye.x - at.x, eye.y - at.y, eye.z - at.z)).normalize().multiplyScalar(R * .95 * Math.max(0, fade));
    tailAt.set([at.x + side.x, at.y + side.y, at.z + side.z, at.x - side.x, at.y - side.y, at.z - side.z], i * 6);
    const a = Math.max(0, fade) * .6; tailTint.set([tint.r, tint.g, tint.b, a, tint.r, tint.g, tint.b, a], i * 8);
  }
  tailShape.attributes.position.needsUpdate = tailShape.attributes.color.needsUpdate = true;
  mark.material.opacity = Math.max(0, mark.material.opacity - dt * 1.1);
  const coming = phase === "live" && hitter && hand.at; if (coming) { guide.position.set(hand.at.x, hand.at.y, hand.z); guide.scale.setScalar(1 + clamp((hand.z - ball.z) / 2.6, 0, 1) * 1.5); } // closes in as the ball arrives
  guide.material.opacity += ((coming ? LEVELS[level].ring : 0) - guide.material.opacity) * Math.min(1, dt * 10);
  shake = Math.max(0, shake - dt * 2.5); net.rotation.x = tape.rotation.x = Math.sin(shake * 26) * shake * .12;
  $("needle").setAttribute("transform", `translate(${(turned.yaw / MAX_YAW * 37).toFixed(1)} ${(-turned.pitch / MAX_PITCH * 37).toFixed(1)})`);
  camera.position.x += (hand.body * .32 - camera.position.x) * Math.min(1, dt * 5); camera.lookAt(camera.position.x * .45, .72, -.35);
}
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  const back = clamp(1.25 / camera.aspect, 1, 2.4); camera.position.set(0, 1.62 + (back - 1) * .55, 3.35 + (back - 1) * 1.15); camera.fov = clamp(46 + (back - 1) * 14, 46, 64); camera.updateProjectionMatrix();
}

/* ---------- buttons ---------- */
const press = (button, on) => button.setAttribute("aria-pressed", on);
const setLevel = (next) => { level = next; store("level2", level); document.querySelectorAll("#levels button").forEach((button) => press(button, +button.dataset.level === level)); };
$("levels").onclick = (event) => { if (event.target.dataset.level) setLevel(+event.target.dataset.level); event.target.blur(); };
$("practice").onclick = (event) => { practice = !practice; press($("practice"), practice); event.currentTarget.blur(); restart(); };
$("restart").onclick = (event) => { event.currentTarget.blur(); restart(); };
$("help-open").onclick = () => { held.clear(); $("help").showModal(); };
$("help").addEventListener("close", () => { store("seen3", 1); wake(); track.length = swings.length = 0; });
$("strength").value = strength; $("strength").oninput = (event) => { strength = +event.target.value; store("strength", strength); };
$("flip").checked = flip; $("flip").onchange = (event) => { flip = event.target.checked; store("flip", flip ? 1 : 0); };
$("sound").checked = sound; $("sound").onchange = (event) => { sound = event.target.checked; store("sound", sound ? 1 : 0); };

/* ---------- time ---------- */
// Time eases off a little as the ball reaches you and picks up again once you have hit it.
let flow = 1, hitch = 0;
const H = .002; let last = performance.now(), spare = 0, sinceTail = 0;
function advance(dt) {
  for (const timer of timers) timer.seconds -= dt; const due = timers.filter((timer) => timer.seconds <= 0); timers = timers.filter((timer) => timer.seconds > 0); due.forEach((timer) => timer.run());
  moveHand(dt); hand.struck = Math.max(0, (hand.struck || 0) - dt); const was = hitter, before = rally;
  flow += ((phase !== "live" ? 1 : !hitter ? 1.2 : landed ? .82 : 1.02) - flow) * Math.min(1, dt * 7); hitch = Math.max(0, hitch - dt);
  const sim = dt * LEVELS[level].speed * flow * (hitch > 0 ? .25 : 1); spare += sim;
  while (spare >= H) { spare -= H; step(H); sinceTail += H; if (sinceTail >= .008 && (phase === "live" || phase === "dead")) { sinceTail = 0; tail.unshift({ x: ball.x, y: ball.y, z: ball.z }); if (tail.length > TAIL) tail.pop(); } }
  if ((was !== hitter || before !== rally) && !hitter && phase === "live") hand.struck = .22;
  return sim;
}
function frame(now) {
  const dt = Math.min(.04, Math.max(0, now - last) / 1000); last = now;
  const sim = $("help").open ? 0 : advance(dt); show(dt, sim); renderer.render(scene, camera); requestAnimationFrame(frame);
}
window.pingpong = { ball, hand, foe, swings, pointer, advance, toss, setLevel, restart, get state() { return { phase, hitter, landed, serving, score: [...score], server, over, rally, longest, practice, advice, message: $("message").textContent }; } };
addEventListener("resize", resize); resize(); setLevel(level); press($("practice"), false); ready(); requestAnimationFrame(frame);
if (!store("seen3")) $("help").showModal();
})();
