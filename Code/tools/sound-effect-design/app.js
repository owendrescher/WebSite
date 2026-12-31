const $ = (id) => document.getElementById(id), RATE = 44100;
let audio, source = null, name = "", from = 0, to = 1, result = null, playing = null, recorder = null, kept = [];
const engine = () => { audio ||= new AudioContext(); if (audio.state === "suspended") audio.resume(); return audio; };
const say = (text) => { $("status").textContent = text; };
const rnd = (a, b) => a + Math.random() * (b - a), pick = (...list) => list[Math.floor(Math.random() * list.length)];

/* ---------- sound makers: each fills a buffer from a few random numbers ---------- */
const WAVES = { square: (p) => p % 1 < .5 ? .7 : -.7, saw: (p) => (p % 1) * 2 - 1, sine: (p) => Math.sin(p * Math.PI * 2), tri: (p) => Math.abs((p % 1) * 4 - 2) - 1 };
function synth({ wave = "square", start = 440, end = start, curve = 1, hold = .05, fade = .2, attack = .002, jump = 0, jumpAt = .5, vibrato = 0, rate = 8, noise = 0, grain = 1, hum = 0 }) {
  const n = Math.round((attack + hold + fade) * RATE), out = new Float32Array(n); let phase = 0, held = 0, soft = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE, u = i / n; let pitch = start * (end / start) ** (u ** curve); if (jump && u > jumpAt) pitch *= jump;
    pitch *= 1 + vibrato * Math.sin(t * rate * Math.PI * 2); phase += pitch / RATE;
    if (i % Math.max(1, Math.round(grain * 2000 / Math.max(60, pitch))) === 0) held = Math.random() * 2 - 1;
    soft += (held - soft) * .5; const level = t < attack ? t / attack : t < attack + hold ? 1 : (1 - (t - attack - hold) / fade) ** 2;
    out[i] = ((WAVES[wave](phase) * (1 - noise) + soft * 1.4 * noise) + (hum ? Math.sin(t * hum * Math.PI * 2) * .5 : 0)) * level * .7;
  }
  return out;
}
const join = (...parts) => { const out = new Float32Array(parts.reduce((n, part) => n + part.length, 0)); let at = 0; for (const part of parts) { out.set(part, at); at += part.length; } return out; };
const gap = (time) => new Float32Array(Math.round(time * RATE));
const PADS = {
  Coin: () => synth({ wave: pick("square", "tri"), start: rnd(700, 1100), jump: pick(1.335, 1.5, 1.26), jumpAt: rnd(.15, .3), hold: .06, fade: rnd(.25, .45) }),
  Laser: () => synth({ wave: pick("saw", "square"), start: rnd(1200, 2600), end: rnd(80, 260), curve: rnd(.5, .9), hold: .04, fade: rnd(.12, .3) }),
  Jump: () => synth({ wave: pick("square", "tri"), start: rnd(170, 320), end: rnd(600, 950), curve: rnd(.7, 1.3), hold: .05, fade: rnd(.12, .22) }),
  Boom: () => synth({ wave: "sine", start: rnd(130, 220), end: 34, curve: .5, noise: rnd(.6, .85), grain: rnd(.7, 1.8), hold: .08, fade: rnd(.7, 1.5) }),
  Hit: () => synth({ wave: "saw", start: rnd(300, 560), end: rnd(60, 120), noise: rnd(.3, .6), grain: .5, hold: .02, fade: rnd(.08, .18) }),
  "Power up": () => { const base = rnd(260, 420), notes = pick([1, 1.25, 1.5, 2], [1, 1.335, 1.68, 2], [1, 1.5, 2, 3]); return join(...notes.map((n, i) => synth({ wave: "square", start: base * n, hold: .05, fade: i === notes.length - 1 ? .35 : .03, vibrato: i === notes.length - 1 ? .02 : 0 }))); },
  Blip: () => synth({ wave: pick("square", "sine", "tri"), start: rnd(500, 1300), hold: .03, fade: .04 }),
  Creature: () => synth({ wave: "saw", start: rnd(90, 190), end: rnd(60, 260), vibrato: rnd(.1, .3), rate: rnd(12, 30), noise: rnd(.1, .3), attack: .05, hold: .2, fade: rnd(.3, .7) }),
  Alarm: () => { const a = rnd(500, 800), b = a * rnd(1.2, 1.5), one = () => join(synth({ start: a, hold: .13, fade: .02 }), synth({ start: b, hold: .13, fade: .02 })); return join(one(), one(), one()); },
};

/* ---------- effects: the same result is played, drawn and saved ---------- */
const KNOBS = {
  pitch: ["Pitch", -24, 24, 0, (v) => `${v > 0 ? "+" : ""}${v} st`, 1], speed: ["Speed", 25, 300, 100, (v) => `${v}%`, 5], echo: ["Echo", 0, 100, 0, (v) => `${v}%`, 1], room: ["Room", 0, 100, 0, (v) => `${v}%`, 1], tone: ["Muffle", 0, 100, 0, (v) => `${v}%`, 1],
  wobble: ["Wobble", 0, 30, 0, (v) => `${v} Hz`, 1], robot: ["Robot", 0, 400, 0, (v) => v ? `${v} Hz` : "Off", 5], crunch: ["Crunch", 0, 100, 0, (v) => `${v}%`, 1], drive: ["Drive", 0, 100, 0, (v) => `${v}%`, 1], volume: ["Volume", 0, 100, 90, (v) => `${v}%`, 1],
};
const CHARACTERS = { "Tiny robot": { pitch: 7, robot: 65, crunch: 35 }, "Basement monster": { pitch: -11, speed: 80, drive: 35, room: 40 }, "Old phone": { tone: 45, crunch: 25, drive: 30 }, "Next room": { tone: 82, room: 35 }, Cathedral: { room: 100, echo: 25 }, Chipmunk: { pitch: 12, speed: 120 } };
let knobs = Object.fromEntries(Object.entries(KNOBS).map(([key, spec]) => [key, spec[3]])), reverse = false;
const sample = (data, at) => { const i = Math.floor(at), f = at - i; return (data[i] || 0) * (1 - f) + (data[i + 1] || 0) * f; };
function resample(data, ratio) { const out = new Float32Array(Math.max(1, Math.floor(data.length / ratio))); for (let i = 0; i < out.length; i++) out[i] = sample(data, i * ratio); return out; }
function stretch(data, factor) { // overlap-add with a small search, so speed can change without pitch
  if (Math.abs(factor - 1) < .01 || data.length < 3000) return data;
  const size = 1764, hop = size / 2, out = new Float32Array(Math.ceil(data.length * factor) + size), n = Math.ceil(data.length * factor / hop);
  for (let k = 0; k < n; k++) {
    let at = Math.round(k * hop / factor), best = 0, top = -Infinity;
    if (k) for (let shift = -260; shift <= 260; shift += 10) { let sum = 0; for (let i = 0; i < hop; i += 12) sum += (data[at + shift + i] || 0) * out[k * hop + i]; if (sum > top) { top = sum; best = shift; } }
    at += best; for (let i = 0; i < size; i++) out[k * hop + i] += (data[at + i] || 0) * (.5 - .5 * Math.cos(2 * Math.PI * i / size));
  }
  return out.subarray(0, Math.ceil(data.length * factor));
}
function process() {
  if (!source) return null;
  let data = source.slice(Math.floor(from * source.length), Math.max(Math.floor(from * source.length) + 200, Math.floor(to * source.length)));
  if (reverse) data.reverse();
  const up = 2 ** (knobs.pitch / 12), speed = knobs.speed / 100; if (up !== 1) data = resample(data, up); data = stretch(data, up / speed);
  const tail = Math.max(knobs.echo ? 1.6 * knobs.echo / 100 + .3 : 0, knobs.room / 100 * 1.8), out = new Float32Array(data.length + Math.round(tail * RATE)); out.set(data);
  const steps = 2 ** (9 - knobs.crunch * .065), skip = 1 + Math.round(knobs.crunch / 9), drive = 1 + knobs.drive * .22, smooth = Math.exp(-2 * Math.PI * (18000 * (1 - knobs.tone / 100) ** 2.4 + 180) / RATE); let held = 0, low = 0, low2 = 0;
  for (let i = 0; i < data.length; i++) {
    let v = out[i]; const t = i / RATE;
    if (knobs.robot) v = v * .25 + v * Math.sin(t * knobs.robot * Math.PI * 2) * 1.1;
    if (knobs.drive) v = Math.tanh(v * drive) / Math.tanh(Math.min(drive, 3));
    if (knobs.crunch) { if (i % skip === 0) held = Math.round(v * steps) / steps; v = held; }
    if (knobs.tone) { low += (v - low) * (1 - smooth); low2 += (low - low2) * (1 - smooth); v = low2; }
    if (knobs.wobble) v *= .55 + .45 * Math.sin(t * knobs.wobble * Math.PI * 2);
    out[i] = v;
  }
  if (knobs.echo) { const delay = Math.round(.21 * RATE), back = knobs.echo / 100 * .68; for (let i = delay; i < out.length; i++) out[i] += out[i - delay] * back; }
  if (knobs.room) { const dry = out.slice(), wet = new Float32Array(out.length), size = .6 + knobs.room / 250; for (const [time, pan] of [[.0297, 1], [.0371, .9], [.0411, .95], [.0437, .85]]) { const d = Math.round(time * size * 1.6 * RATE), line = dry.slice(), back = .5 + knobs.room / 100 * .36; for (let i = d; i < line.length; i++) line[i] += line[i - d] * back; for (let i = d; i < line.length; i++) wet[i] += line[i] * pan * .25; } for (const time of [.005, .0017]) { const d = Math.round(time * RATE), line = wet.slice(); for (let i = d; i < wet.length; i++) { line[i] = -.7 * wet[i] + wet[i - d] + .7 * line[i - d]; } wet.set(line); } const mix = knobs.room / 100 * .75; for (let i = 0; i < out.length; i++) out[i] = dry[i] * (1 - mix * .5) + wet[i] * mix; }
  let peak = 0; for (const v of out) peak = Math.max(peak, Math.abs(v)); const gain = peak ? knobs.volume / 100 * .95 / peak : 1, edge = Math.min(200, out.length >> 1);
  for (let i = 0; i < out.length; i++) out[i] *= gain * Math.min(1, i / edge, (out.length - i) / edge);
  return out;
}

/* ---------- screen ---------- */
function trace(g, data, w, h, color) { g.fillStyle = color; const step = data.length / w; for (let x = 0; x < w; x++) { let low = 0, high = 0; const a = Math.floor(x * step), b = Math.max(a + 1, Math.floor((x + 1) * step)), jump = Math.max(1, Math.floor((b - a) / 60)); for (let i = a; i < b; i += jump) { low = Math.min(low, data[i]); high = Math.max(high, data[i]); } g.fillRect(x, h / 2 - high * h * .42, 1, Math.max(1, (high - low) * h * .42)); } }
function draw() {
  const c = $("wave"), g = c.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1), w = c.width = Math.round(c.clientWidth * dpr), h = c.height = Math.round(c.clientHeight * dpr);
  g.fillStyle = "rgb(31 42 18 / .13)"; for (let i = 1; i < 10; i++) g.fillRect(Math.round(i * w / 10), 0, 1, h); g.fillRect(0, h / 2, w, 1);
  if (source) { trace(g, source, w, h, "#1f2a12"); g.fillStyle = "rgb(174 189 134 / .72)"; g.fillRect(0, 0, from * w, h); g.fillRect(to * w, 0, w, h); }
  for (const [id, at] of [["from", from], ["to", to]]) { $(id).style.left = `${at * 100}%`; $(id).hidden = !source; $(id).setAttribute("aria-valuenow", Math.round(at * 100)); }
  $("name").textContent = source ? name : "No sound yet"; $("time").textContent = result ? `${(result.length / RATE).toFixed(2)}s` : ""; for (const id of ["play", "keep", "save"]) $(id).disabled = !source;
}
let pending; function rework(play) { clearTimeout(pending); pending = setTimeout(() => { result = process(); draw(); if (play) start(); }, play ? 90 : 0); }
function load(data, label, play = true) { source = data; name = label; from = 0; to = 1; rework(play); }
function start(data = result) {
  stop(); if (!data) return; const ctx = engine(), buffer = ctx.createBuffer(1, data.length, RATE); buffer.copyToChannel(data, 0);
  const node = ctx.createBufferSource(), began = ctx.currentTime; node.buffer = buffer; node.connect(ctx.destination); node.start(); playing = node; $("play").textContent = "Stop"; $("play").classList.add("is-on");
  node.onended = () => { if (playing === node) stop(); };
  const long = (to - from) * source.length / RATE / (knobs.speed / 100);
  (function move() { if (playing !== node) return; const u = Math.min(1, (ctx.currentTime - began) / long); $("head").style.opacity = data === result && u < 1 ? 1 : 0; $("head").style.left = `${(reverse ? to - (to - from) * u : from + (to - from) * u) * 100}%`; requestAnimationFrame(move); })();
}
function stop() { const node = playing; playing = null; try { node?.stop(); } catch { /* already over */ } $("play").textContent = "Play"; $("play").classList.remove("is-on"); $("head").style.opacity = 0; }

/* ---------- controls ---------- */
const padList = Object.entries(PADS).map(([label, make], i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.onclick = () => { engine(); load(make(), label); say("Press again for another."); b.classList.add("is-on"); setTimeout(() => b.classList.remove("is-on"), 130); }; return b; });
$("pads").append(...padList);
function knob(key) {
  const [label, min, max, first, show, step] = KNOBS[key], el = document.createElement("div"), i = document.createElement("i"), b = document.createElement("b"), out = document.createElement("span"); el.className = "knob"; el.tabIndex = 0; el.setAttribute("role", "slider"); el.setAttribute("aria-label", label); el.setAttribute("aria-valuemin", min); el.setAttribute("aria-valuemax", max); b.textContent = label; el.append(i, b, out); el.title = "Drag up or down. Double-click to reset.";
  const paint = () => { i.style.setProperty("--turn", `${-135 + (knobs[key] - min) / (max - min) * 270}deg`); out.textContent = show(knobs[key]); el.setAttribute("aria-valuenow", knobs[key]); el.setAttribute("aria-valuetext", show(knobs[key])); };
  const set = (value, play) => { knobs[key] = Math.max(min, Math.min(max, Math.round(value / step) * step)); paint(); marks(); if (play && source) rework(true); };
  el.onpointerdown = (event) => { event.preventDefault(); el.focus({ preventScroll: true }); el.setPointerCapture(event.pointerId); const y = event.clientY, x = event.clientX, was = knobs[key]; el.onpointermove = (e) => set(was + (y - e.clientY + (e.clientX - x)) / 170 * (max - min)); el.onpointerup = el.onpointercancel = () => { el.onpointermove = el.onpointerup = el.onpointercancel = null; if (knobs[key] !== was && source) rework(true); }; };
  el.ondblclick = () => set(first, true); el.onkeydown = (event) => { const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[event.key]; if (by) { event.preventDefault(); set(knobs[key] + by * step, true); } };
  el.addEventListener("wheel", (event) => { event.preventDefault(); set(knobs[key] - Math.sign(event.deltaY) * step * 2, true); }, { passive: false });
  el.paint = paint; paint(); return el;
}
const knobList = Object.keys(KNOBS).map(knob); $("knobs").append(...knobList);
const settings = (changes = {}) => { knobs = Object.fromEntries(Object.entries(KNOBS).map(([key, spec]) => [key, changes[key] ?? spec[3]])); knobList.forEach((el) => el.paint()); marks(); if (source) rework(true); };
const charList = Object.entries(CHARACTERS).map(([label, changes]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.match = changes; b.onclick = () => settings(b.getAttribute("aria-pressed") === "true" ? {} : changes); return b; }), back = document.createElement("button"); back.type = "button"; back.textContent = "Backwards"; back.onclick = () => { reverse = !reverse; marks(); if (source) rework(true); }; $("chars").append(...charList, back);
function marks() { charList.forEach((b) => b.setAttribute("aria-pressed", Object.entries(KNOBS).every(([key, spec]) => knobs[key] === (b.match[key] ?? spec[3])))); back.setAttribute("aria-pressed", reverse); }
$("reset").onclick = () => { reverse = false; from = 0; to = 1; settings(); };
$("play").onclick = () => playing ? stop() : start();
for (const id of ["from", "to"]) {
  const move = (value) => { if (id === "from") from = Math.max(0, Math.min(to - .02, value)); else to = Math.min(1, Math.max(from + .02, value)); draw(); };
  $(id).onpointerdown = (event) => { event.preventDefault(); $(id).setPointerCapture(event.pointerId); const box = $("wave").getBoundingClientRect(); $(id).onpointermove = (e) => move((e.clientX - box.left) / box.width); $(id).onpointerup = () => { $(id).onpointermove = $(id).onpointerup = null; rework(true); }; };
  $(id).onkeydown = (event) => { const by = { ArrowLeft: -.01, ArrowRight: .01 }[event.key]; if (by) { event.preventDefault(); move((id === "from" ? from : to) + by); rework(true); } };
}
async function decode(blob, label) { try { const buffer = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await blob.arrayBuffer()), data = new Float32Array(buffer.length); for (let ch = 0; ch < buffer.numberOfChannels; ch++) { const part = buffer.getChannelData(ch); for (let i = 0; i < data.length; i++) data[i] += part[i] / buffer.numberOfChannels; } const long = buffer.duration > 60; load(long ? data.slice(0, 60 * RATE) : data, label, false); say(long ? "Using the first minute." : "Loaded. Drag the edges to trim it."); } catch { say("That file could not be read as sound."); } }
$("file").onchange = (event) => { const file = event.target.files[0]; if (file) decode(file, file.name.replace(/\.\w+$/, "")); event.target.value = ""; };
addEventListener("dragover", (event) => event.preventDefault()); addEventListener("drop", (event) => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (file) decode(file, file.name.replace(/\.\w+$/, "")); });
$("record").onclick = async () => {
  if (recorder) { recorder.stop(); return; }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { say("No microphone, or it is blocked for this site."); return; }
  stop(); const parts = [], ctx = engine(), meter = ctx.createAnalyser(), began = performance.now(), levels = []; ctx.createMediaStreamSource(stream).connect(meter); const block = new Float32Array(meter.fftSize);
  recorder = new MediaRecorder(stream); recorder.ondataavailable = (event) => parts.push(event.data); $("record").textContent = "Stop"; $("record").classList.add("is-on"); say("Recording.");
  recorder.onstop = () => { stream.getTracks().forEach((track) => track.stop()); recorder = null; $("record").textContent = "Record"; $("record").classList.remove("is-on"); decode(new Blob(parts), "Recording"); }; recorder.start();
  (function listen() { if (!recorder) return; meter.getFloatTimeDomainData(block); levels.push(Math.max(...block.map(Math.abs))); const c = $("wave"), g = c.getContext("2d"), bar = 4; g.clearRect(0, 0, c.width, c.height); g.fillStyle = "#1f2a12"; levels.slice(-Math.floor(c.width / bar)).forEach((v, i) => g.fillRect(i * bar, c.height / 2 - v * c.height * .45, 2, Math.max(2, v * c.height * .9))); $("name").textContent = "Recording"; const s = (performance.now() - began) / 1000; $("time").textContent = `${s.toFixed(1)}s`; if (s > 60) recorder.stop(); requestAnimationFrame(listen); })();
};
function wav(data) { const view = new DataView(new ArrayBuffer(44 + data.length * 2)), text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0))); text(0, "RIFF"); view.setUint32(4, 36 + data.length * 2, true); text(8, "WAVEfmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, RATE, true); view.setUint32(28, RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, data.length * 2, true); data.forEach((v, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true)); return new Blob([view], { type: "audio/wav" }); }
const save = (data, label) => { const link = document.createElement("a"); link.href = URL.createObjectURL(wav(data)); link.download = `${label.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "sound"}.wav`; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 2000); };
$("save").onclick = () => save(result, name);
$("keep").onclick = () => { kept.unshift({ data: result, label: `${name} ${kept.length + 1}` }); kept = kept.slice(0, 12); shelf(); say("Kept until you close the page."); };
function shelf() { $("shelf").hidden = !kept.length; $("kept").replaceChildren(...kept.map((item) => { const row = document.createElement("div"); row.className = "kept"; const make = (label, click) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.onclick = click; return b; }; row.append(item.label, make("Play", () => start(item.data)), make("Save", () => save(item.data, item.label)), make("×", () => { kept = kept.filter((other) => other !== item); shelf(); })); return row; })); }
addEventListener("keydown", (event) => { if (event.ctrlKey || event.metaKey || event.altKey || event.target.tagName === "INPUT") return; if (/^[1-9]$/.test(event.key)) padList[event.key - 1].click(); if (event.key === " " && event.target.tagName !== "BUTTON" && source) { event.preventDefault(); $("play").click(); } });
new ResizeObserver(() => !recorder && draw()).observe($("wave")); marks(); draw();
window.soundEffects = { process, get result() { return result; }, get knobs() { return knobs; } };
