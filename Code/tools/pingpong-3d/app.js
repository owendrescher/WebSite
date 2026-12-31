(() => {
const $ = (id) => document.getElementById(id), T = window.THREE, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
if (!T) { $("message").textContent = "The 3D engine did not load. Refresh to try again."; return; }
const HALF_W = 2.42, HALF_L = 4.4, TOP = .1, R = .11, NET = .52, G = 9.8;
const LEVELS = [{ reach: 2.5, slip: .17, pace: [1.12, 1.32], spread: .8 }, { reach: 3.8, slip: .08, pace: [.94, 1.16], spread: 1.35 }, { reach: 5.6, slip: .03, pace: [.76, .98], spread: 1.85 }];

/* ---------- scene ---------- */
const canvas = $("game"), renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.outputEncoding = T.sRGBEncoding;
const scene = new T.Scene(); scene.background = new T.Color(0x7f1a20); scene.fog = new T.Fog(new T.Color(0x7f1a20).convertSRGBToLinear(), 15, 34);
const camera = new T.PerspectiveCamera(46, 1, .1, 60);
scene.add(new T.HemisphereLight(0xffffff, 0xb09a94, .78));
const sun = new T.DirectionalLight(0xffffff, .55); sun.position.set(-3, 10, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -8, near: 1, far: 20 }); sun.shadow.bias = -.0006; scene.add(sun);
const flat = (color, rough = .8) => new T.MeshStandardMaterial({ color: new T.Color(color).convertSRGBToLinear(), roughness: rough });
const box = (w, h, d, material, x, y, z, parent = scene) => { const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), material); mesh.position.set(x, y, z); mesh.receiveShadow = mesh.castShadow = true; parent.add(mesh); return mesh; };
const floor = new T.Mesh(new T.PlaneGeometry(60, 60), flat(0xb3262b, .95)); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.7; floor.receiveShadow = true; scene.add(floor);
const white = flat(0xffffff, .6), dark = flat(0x1a2230, .7), wood = flat(0xc89a62, .7);
box(HALF_W * 2, .12, HALF_L * 2, flat(0x1463b8, .55), 0, TOP - .06, 0);
for (const [w, d, x, z] of [[.06, HALF_L * 2, -HALF_W + .03, 0], [.06, HALF_L * 2, HALF_W - .03, 0], [HALF_W * 2, .06, 0, -HALF_L + .03], [HALF_W * 2, .06, 0, HALF_L - .03], [.025, HALF_L * 2, 0, 0]]) box(w, .006, d, white, x, TOP + .002, z).castShadow = false;
for (const x of [-1.9, 1.9]) for (const z of [-3.1, 3.1]) box(.13, 1.6, .13, dark, x, -.86, z);
const mesh = document.createElement("canvas"); mesh.width = mesh.height = 16; { const g = mesh.getContext("2d"); g.strokeStyle = "#fff"; g.lineWidth = 2; g.strokeRect(0, 0, 16, 16); }
const weave = new T.CanvasTexture(mesh); weave.wrapS = weave.wrapT = T.RepeatWrapping; weave.repeat.set(70, 7);
const net = new T.Mesh(new T.PlaneGeometry(HALF_W * 2 + .4, NET), new T.MeshBasicMaterial({ map: weave, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false })); net.position.set(0, TOP + NET / 2, 0); scene.add(net);
box(HALF_W * 2 + .4, .045, .03, white, 0, TOP + NET, 0); for (const x of [-1, 1]) box(.05, NET + .1, .05, dark, x * (HALF_W + .2), TOP + NET / 2, 0);
for (const side of [-1, 1]) for (let i = -3; i <= 3; i++) box(2.7, .95, .07, flat(i % 2 ? 0x173a6b : 0x1a4580, .9), i * 2.75, -1.22, side < 0 ? -10.5 : 12).castShadow = false; // barriers
function makePaddle(rubber) {
  const paddle = new T.Group(), add = (geometry, material, y, z) => { const part = new T.Mesh(geometry, material); part.position.set(0, y, z); part.castShadow = true; paddle.add(part); return part; };
  const disc = new T.CylinderGeometry(.5, .5, .05, 40); disc.rotateX(Math.PI / 2);
  const front = new T.CylinderGeometry(.485, .485, .03, 40); front.rotateX(Math.PI / 2);
  add(disc, wood, 0, 0); add(front, flat(rubber, .75), 0, .035); add(front.clone(), flat(0x17181c, .75), 0, -.035); add(new T.BoxGeometry(.17, .5, .09), wood, -.68, 0);
  paddle.scale.setScalar(.84); scene.add(paddle); return paddle;
}
const you = makePaddle(0xd62a30), them = makePaddle(0xd62a30);
const ballMesh = new T.Mesh(new T.SphereGeometry(R, 24, 18), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .4, emissive: 0x555555 })); ballMesh.castShadow = true; scene.add(ballMesh);
const trail = Array.from({ length: 9 }, (_, i) => { const dot = new T.Mesh(ballMesh.geometry, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2 - i * .02 })); dot.scale.setScalar(.85 - i * .07); scene.add(dot); return dot; });
const mark = new T.Mesh(new T.RingGeometry(.12, .17, 30), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); mark.rotation.x = -Math.PI / 2; mark.position.y = TOP + .012; scene.add(mark);

/* ---------- match ---------- */
const store = (key, value) => { try { if (value === undefined) return localStorage.getItem("ot2.pingpong." + key); localStorage.setItem("ot2.pingpong." + key, value); } catch { return null; } };
let level = clamp(Number(store("level") ?? 1), 0, 2), score = [0, 0], server = 0, live = false, waiting = false, over = false, hitter = 0, bounces = 0, serving = false, longest = 0, rally = 0;
const ball = { p: new T.Vector3(), v: new T.Vector3(), curve: 0, drop: 0 }, past = [];
const hand = { x: 0, z: 4.75, vx: 0, vy: 0, yaw: 0, pitch: 0, swing: 0 }, foe = { x: 0, to: 0, swing: 0 };
let audio; const knock = (pitch, level = .2, length = .05) => { try { audio ||= new AudioContext(); if (audio.state === "suspended") return; const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(pitch * 1.5, t); o.frequency.exponentialRampToValueAtTime(pitch, t + .02); g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(.001, t + length); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + length); } catch { /* no sound */ } };

const say = (text) => { $("message").textContent = text; };
function paintScore() { $("you").textContent = score[0]; $("them").textContent = score[1]; $("you-serve").classList.toggle("serving", !server); $("them-serve").classList.toggle("serving", !!server); }
function ready() {
  live = false; waiting = true; past.length = 0; ball.curve = 0; ball.v.set(0, 0, 0);
  server = score[0] >= 10 && score[1] >= 10 ? (score[0] + score[1]) % 2 : Math.floor((score[0] + score[1]) / 2) % 2;
  paintScore(); say(server ? "" : matchMedia("(hover:none)").matches ? "Tap to serve" : "Click to serve");
  if (server) setTimeout(() => { if (waiting && !document.querySelector("dialog[open]")) strike(1); else if (waiting) setTimeout(ready, 400); }, 1100);
}
// Send the ball so that it lands at (x, z) after `time` seconds, higher if that is what clears the net.
function send(x, z, time, curve, own) {
  for (let i = 0; i < 40; i++) {
    const vy = (TOP + R - ball.p.y + .5 * G * time * time) / time, vz = (z - ball.p.z) / time, atNet = -ball.p.z / vz;
    if (own || ball.p.y + vy * atNet - .5 * G * atNet * atNet > TOP + NET + R + .05) { ball.v.set((x - ball.p.x) / time - .5 * curve * time, vy, vz); break; }
    time += .03;
  }
  ball.curve = curve; bounces = 0;
}
function strike(who) {
  serving = waiting; waiting = false; live = true; hitter = who; rally = serving ? 1 : rally + 1; if (serving) say("");
  knock(who ? 620 : 720);
  if (who) {
    const plan = LEVELS[level]; foe.swing = 1;
    if (serving) ball.p.set(foe.x, .75, -4.7);
    const x = clamp((Math.random() * 2 - 1) * plan.spread + (level === 2 ? -Math.sign(hand.x) * .5 : 0), -2.1, 2.1), z = 2.1 + Math.random() * 1.7;
    send(x, z, plan.pace[0] + Math.random() * (plan.pace[1] - plan.pace[0]) + (serving ? .12 : 0), (Math.random() * 2 - 1) * level * 1.4, false);
  } else {
    hand.swing = 1;
    if (serving) ball.p.set(hand.x, .7, hand.z - .2);
    const power = clamp(-hand.vy / 2600, 0, 1.25), side = clamp(hand.vx / 2600, -1.1, 1.1), off = clamp((ball.p.x - hand.x) * .8, -.6, .6);
    const x = hand.yaw * 2.7 + side * 1.5 + off + ball.p.x * .25, loft = hand.pitch * .5;
    const z = -(2.5 + power * (serving ? .9 : 1.75) + loft * .7 + (Math.random() - .5) * .35), curve = clamp(-side * 2.6 - hand.yaw * 1.3, -4, 4);
    send(x, z, clamp(1.12 - power * .5 + loft * .45, .5, 1.6), curve, false);
    $("shot").textContent = `${Math.round(ball.v.length() * 5.4)} km/h${Math.abs(curve) > 1.4 ? ", spin" : ""}`;
  }
  longest = Math.max(longest, rally); aimFoe();
}
function aimFoe() { foe.to = hitter ? 0 : clamp(ball.p.x + ball.v.x * ((-4.7 - ball.p.z) / ball.v.z) + .5 * ball.curve * ((-4.7 - ball.p.z) / ball.v.z) ** 2 , -3.3, 3.3); if (hitter) return;
  // harder, wider and spinning balls are the ones they get wrong
  const slip = LEVELS[level].slip + clamp(-ball.v.z - 6, 0, 6) * .035 + Math.abs(ball.curve) * .03 + Math.max(0, Math.abs(foe.to) - 1.2) * .08; if (Math.random() < slip) foe.to += (Math.random() < .5 ? -1 : 1) * (.7 + Math.random() * .5); }
function point(who, why) {
  if (!live) return; live = false; score[who]++; paintScore(); knock(who ? 220 : 880, .12, .18);
  const [a, b] = score;
  if (Math.max(a, b) >= 11 && Math.abs(a - b) >= 2) { over = true; say(`${a > b ? "You win" : "They win"} ${a}\u2013${b}. Longest rally ${longest}.`); return; }
  say(why); setTimeout(ready, 1250);
}
function restart() { score = [0, 0]; over = false; longest = 0; live = false; ready(); }

function step(dt) {
  foe.x += clamp((live && !hitter ? foe.to : foe.to * .5) - foe.x, -LEVELS[level].reach * dt, LEVELS[level].reach * dt);
  if (!live) { if (waiting) ball.p.set(server ? foe.x : hand.x, .62, server ? -4.6 : hand.z - .25); else if (ball.p.y > -1.58) { ball.v.y -= G * dt; ball.p.addScaledVector(ball.v, dt); } return; }
  const before = ball.p.z;
  ball.v.y -= G * dt; ball.v.x += ball.curve * dt; ball.p.addScaledVector(ball.v, dt);
  const { p, v } = ball;
  if (before * p.z <= 0 && before !== p.z && p.y < TOP + NET + R * .6 && p.y > TOP && Math.abs(p.x) < HALF_W + .2) { v.z *= -.08; v.x *= .2; p.z = before; knock(170, .12, .1); hitter ? point(0, "Net") : point(1, "Net"); return; }
  if (p.y <= TOP + R && v.y < 0 && p.y > TOP - .25 && Math.abs(p.x) < HALF_W + R / 2 && Math.abs(p.z) < HALF_L + R / 2) {
    const side = p.z > 0 ? 0 : 1; p.y = TOP + R; v.y *= -.9; v.z *= .97; ball.curve *= .5; knock(430, .16);
    mark.position.x = p.x; mark.position.z = p.z; mark.material.opacity = .8;
    if (side === hitter) return point(1 - hitter, hitter ? "Short" : "Short");
    if (++bounces === 2) return point(hitter, hitter ? "Too slow" : "Point");
  }
  if (bounces === 1) {
    if (hitter && p.z > hand.z - .3 && before <= p.z && Math.abs(p.x - hand.x) < .74 && p.y > -.3 && p.y < 2.6) return strike(0);
    if (!hitter && p.z < -4.5 && Math.abs(p.x - foe.x) < .6 && p.y > -.3) return strike(1);
  }
  if (p.y < -1.6 || Math.abs(p.z) > 9 || Math.abs(p.x) > 8) bounces ? point(hitter, hitter ? "Missed" : "Point") : point(1 - hitter, "Out");
}

/* ---------- drawing ---------- */
function show(dt) {
  hand.swing = Math.max(0, hand.swing - dt * 5); foe.swing = Math.max(0, foe.swing - dt * 5);
  const near = live && hitter === 1 && ball.p.z > 1 ? clamp(ball.p.y, .35, 1.9) : .55;
  you.position.x = hand.x; you.position.y += (near - you.position.y) * Math.min(1, dt * 14); you.position.z = hand.z - Math.sin(hand.swing * Math.PI) * .5;
  you.rotation.set(-.12 - hand.pitch * .7, -hand.yaw, clamp(-hand.x * .32, -.8, .8));
  them.position.set(foe.x, live && !hitter && ball.p.z < -1 ? clamp(ball.p.y, .35, 1.8) : .6, -4.85 + Math.sin(foe.swing * Math.PI) * .5); them.rotation.set(.1, 0, clamp(foe.x * .3, -.7, .7));
  ballMesh.position.copy(ball.p);
  if (live) { past.unshift(ball.p.clone()); past.length = Math.min(past.length, 20); }
  trail.forEach((dot, i) => { const at = past[(i + 1) * 2]; dot.visible = live && !!at; if (at) dot.position.copy(at); });
  mark.material.opacity = Math.max(0, mark.material.opacity - dt * 1.3);
  $("needle").setAttribute("transform", `translate(${(hand.yaw * 34).toFixed(1)} ${(-hand.pitch * 34).toFixed(1)})`);
  hand.vx *= Math.exp(-dt * 9); hand.vy *= Math.exp(-dt * 9);
}
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  const back = Math.max(1, 1.02 / camera.aspect); camera.position.set(0, 3.1 + back * 1.35, 7.1 + back * 2.6); camera.fov = clamp(41 + (back - 1) * 26, 41, 66); camera.lookAt(0, -.1, -.4); camera.updateProjectionMatrix();
}

/* ---------- controls ---------- */
const fingers = new Map(); let lastMove = null, moved = 0;
function place(event) {
  const now = performance.now(), spread = 2.9 * Math.max(1, 1.15);
  if (lastMove) { const gap = Math.max(8, now - lastMove.t) / 1000; hand.vx += ((event.clientX - lastMove.x) / gap - hand.vx) * .45; hand.vy += ((event.clientY - lastMove.y) / gap - hand.vy) * .45; }
  lastMove = { x: event.clientX, y: event.clientY, t: now };
  hand.x = clamp((event.clientX / innerWidth * 2 - 1) * spread * clamp(innerWidth / innerHeight, .75, 1.5), -3.1, 3.1); hand.z = 4.55 + clamp(event.clientY / innerHeight, .3, 1) * .55;
}
const turn = (yaw, pitch) => { hand.yaw = clamp(hand.yaw + yaw, -1, 1); hand.pitch = clamp(hand.pitch + pitch, -1, 1); };
canvas.addEventListener("pointerdown", (event) => { audio?.resume(); fingers.set(event.pointerId, event); if (fingers.size === 1) { lastMove = null; place(event); if (over) restart(); else if (waiting && !server) strike(0); } });
addEventListener("pointermove", (event) => {
  if (event.target !== canvas && !fingers.has(event.pointerId)) return;
  if (fingers.size > 1 && fingers.has(event.pointerId)) { const old = fingers.get(event.pointerId); if ([...fingers.keys()][1] === event.pointerId) turn((event.clientX - old.clientX) / 130, -(event.clientY - old.clientY) / 130); else place(event); fingers.set(event.pointerId, event); return; }
  place(event);
});
for (const name of ["pointerup", "pointercancel"]) addEventListener(name, (event) => fingers.delete(event.pointerId));
canvas.addEventListener("wheel", (event) => { event.preventDefault(); if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) turn((event.deltaX || event.deltaY) * .0024, 0); else turn(event.deltaY * .0016, 0); }, { passive: false });
const straight = () => { hand.yaw = hand.pitch = 0; };
canvas.addEventListener("dblclick", straight);
addEventListener("keydown", (event) => {
  if ($("help").open || event.ctrlKey || event.altKey || event.metaKey) return; const key = event.key.toLowerCase();
  if (key === "a") turn(-.16, 0); if (key === "d") turn(.16, 0); if (key === "w") turn(0, .16); if (key === "s") turn(0, -.16); if (key === "x") straight();
  if (key === " " && event.target.tagName !== "BUTTON") { event.preventDefault(); over ? restart() : waiting && !server && strike(0); }
});
const setLevel = (next) => { level = next; store("level", level); document.querySelectorAll("#levels button").forEach((button) => button.setAttribute("aria-pressed", +button.dataset.level === level)); };
$("levels").onclick = (event) => { if (event.target.dataset.level) setLevel(+event.target.dataset.level); event.target.blur(); };
$("restart").onclick = (event) => { event.currentTarget.blur(); restart(); };
$("help-open").onclick = () => $("help").showModal();
$("help").addEventListener("close", () => { store("seen", 1); audio ||= new AudioContext(); });

let last = performance.now();
function frame(now) {
  const dt = Math.min(.04, (now - last) / 1000); last = now;
  if (!$("help").open) for (let i = 0; i < 4; i++) step(dt / 4);
  show(dt); renderer.render(scene, camera); requestAnimationFrame(frame);
}
window.pingpong = { ball, hand, foe, step, strike, get score() { return score; }, get live() { return live; }, get waiting() { return waiting; }, get server() { return server; }, get hitter() { return hitter; } };
addEventListener("resize", resize); resize(); setLevel(level); ready(); requestAnimationFrame(frame);
if (!store("seen")) $("help").showModal();
})();
