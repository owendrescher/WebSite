const $ = (id) => document.getElementById(id), KEY = "ot2.music.v2";
const NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"], isBlack = (n) => NAMES[n % 12].length > 1;
const INTERVALS = { 1: "Minor 2nd", 2: "Major 2nd", 3: "Minor 3rd", 4: "Major 3rd", 5: "Perfect 4th", 6: "Tritone", 7: "Perfect 5th", 8: "Minor 6th", 9: "Major 6th", 10: "Minor 7th", 11: "Major 7th", 12: "Octave" };
const TUNES = { 1: "Jaws", 2: "Happy Birthday", 3: "Smoke on the Water", 4: "When the Saints", 5: "Here Comes the Bride", 6: "The Simpsons", 7: "Twinkle, Twinkle", 8: "The Entertainer", 9: "My Bonnie", 10: "Somewhere (West Side Story)", 11: "Take On Me", 12: "Over the Rainbow" };
const CHORDS = { Major: [0, 4, 7], Minor: [0, 3, 7], Diminished: [0, 3, 6], Augmented: [0, 4, 8], "Dominant 7th": [0, 4, 7, 10], "Major 7th": [0, 4, 7, 11], "Minor 7th": [0, 3, 7, 10], "Sus 4": [0, 5, 7] };
const CHORD_HINT = { Major: "Bright", Minor: "Dark", Diminished: "Tense", Augmented: "Dreamy", "Dominant 7th": "Bluesy, wants to move", "Major 7th": "Soft, jazzy", "Minor 7th": "Mellow", "Sus 4": "Open, unfinished" };
const MODES = {
  notes: { name: "Notes", sets: { "White keys": [0, 2, 4, 5, 7, 9, 11], "All 12": NAMES.map((_, i) => i), "Five notes": [0, 2, 4, 7, 9] }, start: "You will hear C, then another note. Find it." },
  intervals: { name: "Intervals", sets: { "First four": [4, 5, 7, 12], "All but the hard ones": [2, 3, 4, 5, 7, 9, 12], All: Object.keys(INTERVALS).map(Number) }, start: "How far apart are the two notes?" },
  chords: { name: "Chords", sets: { "Major and minor": ["Major", "Minor"], Triads: ["Major", "Minor", "Diminished", "Augmented"], "With sevenths": Object.keys(CHORDS) }, start: "What kind of chord is it?" },
  reading: { name: "Reading", sets: { Treble: ["treble"], Bass: ["bass"], Both: ["treble", "bass"] }, start: "Play the note on the staff." },
};
const SOUNDS = ["Piano", "Organ", "Plain"];
let state = { mode: "notes", set: {}, sound: "Piano", volume: 60, misses: {}, best: {} };
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; const old = +localStorage.getItem("ot2-music-best"); if (old && !state.best.notes) state.best.notes = old; } catch { /* first visit */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private window */ } };
let question = null, done = true, right = 0, asked = 0, streak = 0, next, audio;

/* ---------- sound ---------- */
function tone(midi, wait = 0, length = 1.1, level = 1) {
  audio ||= new AudioContext(); if (audio.state === "suspended") audio.resume();
  const at = audio.currentTime + .02 + wait, f = 440 * 2 ** ((midi - 69) / 12), out = audio.createGain(), top = state.volume / 100 * .3 * level;
  const parts = { Piano: [[1, 1], [2, .45], [3, .22], [4, .1], [5.01, .05]], Organ: [[1, .7], [2, .5], [4, .3], [6, .12]], Plain: [[1, 1]] }[state.sound];
  out.gain.setValueAtTime(.0001, at); out.gain.exponentialRampToValueAtTime(top, at + (state.sound === "Piano" ? .006 : .04));
  if (state.sound === "Piano") out.gain.exponentialRampToValueAtTime(top * .25, at + length * .6); else out.gain.setValueAtTime(top * .8, at + length * .8);
  out.gain.exponentialRampToValueAtTime(.0001, at + length); out.connect(audio.destination);
  for (const [times, amount] of parts) { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f * times; g.gain.setValueAtTime(amount, at); if (state.sound === "Piano") g.gain.exponentialRampToValueAtTime(amount * .08 ** (times / 4), at + length); o.connect(g).connect(out); o.start(at); o.stop(at + length + .05); }
}
function hear() {
  if (!question) return; const { kind, notes } = question; let long = 1.2;
  if (kind === "notes") { tone(60, 0, .7, .6); tone(notes[0], .75, 1.3); long = 2; } else if (kind === "intervals") { tone(notes[0], 0, .8); tone(notes[1], .65, 1.1); if (done) { tone(notes[0], 1.7, 1.2, .8); tone(notes[1], 1.7, 1.2, .8); } long = 1.8; } else if (kind === "chords") { notes.forEach((n) => tone(n, 0, 1.9, .62)); if (done) notes.forEach((n, i) => tone(n, 1.9 + i * .28, .7, .8)); long = 2; } else tone(notes[0]);
  $("listen").classList.add("is-on"); clearTimeout(hear.off); hear.off = setTimeout(() => $("listen").classList.remove("is-on"), long * 1000);
}

/* ---------- questions: anything missed comes up more often ---------- */
const mode = () => MODES[state.mode], setName = () => mode().sets[state.set[state.mode]] ? state.set[state.mode] : Object.keys(mode().sets)[0], options = () => mode().sets[setName()];
const missKey = (answer, kind = state.mode) => `${kind}:${answer}`;
function choose(list) { const weights = list.map((item) => (1 + Math.min(6, state.misses[missKey(item)]?.[0] || 0) * .9) * (item === question?.answer && list.length > 2 ? .25 : 1)); let r = Math.random() * weights.reduce((a, b) => a + b, 0); return list[weights.findIndex((w) => (r -= w) <= 0)] ?? list[0]; }
const STAFF = { treble: { bottom: 30, low: 60, high: 81 }, bass: { bottom: 18, low: 40, high: 60 } }, STEPS = [0, 2, 4, 5, 7, 9, 11], stepOf = (midi) => Math.floor(midi / 12 - 1) * 7 + STEPS.indexOf(midi % 12);
function ask() {
  clearTimeout(next); done = false; const kind = state.mode;
  if (kind === "notes") { const answer = choose(options()); question = { kind, answer, notes: [60 + answer] }; }
  else if (kind === "intervals") { const answer = choose(options()), low = 52 + Math.floor(Math.random() * 13); question = { kind, answer, notes: Math.random() < .75 ? [low, low + answer] : [low + answer, low] }; }
  else if (kind === "chords") { const answer = choose(options()), root = 52 + Math.floor(Math.random() * 12); question = { kind, answer, notes: CHORDS[answer].map((n) => root + n) }; }
  else { const clef = options()[Math.floor(Math.random() * options().length)], { low, high } = STAFF[clef], notes = []; for (let n = low; n <= high; n++) if (!isBlack(n)) notes.push(n); let pick; do pick = notes[Math.floor(Math.random() * notes.length)]; while (pick === question?.notes[0]); question = { kind, clef, answer: pick % 12, notes: [pick] }; }
  document.querySelectorAll(".good, .bad, .played").forEach((el) => el.classList.remove("good", "bad", "played"));
  $("say").className = ""; $("say").textContent = mode().start; $("listen").querySelector("span").textContent = kind === "reading" ? "Hear it" : "Hear it again";
  drawStaff(); if (kind !== "reading") hear();
}
function answer(value) {
  if (done || !question) { if (state.mode === "notes" || state.mode === "reading") tone(60 + value); return; }
  done = true; asked++; const ok = value === question.answer, key = missKey(question.answer), log = state.misses[key] ||= [0, 0]; log[1]++; const box = $("keys").hidden ? $("choices") : $("keys"), target = box.querySelector(`[data-v="${question.answer}"]`), chosen = box.querySelector(`[data-v="${value}"]`);
  if (ok) { right++; streak++; log[0] = Math.max(0, log[0] - .5); state.best[state.mode] = Math.max(state.best[state.mode] || 0, streak); } else { streak = 0; log[0]++; chosen?.classList.add("bad"); }
  target?.classList.add("good"); $("say").className = ok ? "good" : "bad"; $("say").textContent = `${ok ? "Yes," : "No, it was"} ${label(question.answer)}.${state.mode === "intervals" ? ` Think of ${TUNES[question.answer]}.` : ""}`;
  if (!ok || state.mode === "reading") setTimeout(hear, 250); paint(); save(); next = setTimeout(ask, ok ? 1500 : state.mode === "chords" ? 4600 : 3300);
}
const label = (value, kind = state.mode) => kind === "notes" || kind === "reading" ? NAMES[value] : kind === "intervals" ? INTERVALS[value].replace(/^\w/, (c) => c.toLowerCase()) : value.toLowerCase();

/* ---------- drawing ---------- */
function drawStaff() {
  $("staff").toggleAttribute("hidden", state.mode !== "reading"); if (state.mode !== "reading") return;
  const line = (y, a = 14, b = 246) => `<path d="M${a} ${y}H${b}" stroke="#1c130d" stroke-width="1.6"/>`, clef = question?.clef || options()[0]; let out = [0, 1, 2, 3, 4].map((i) => line(103 - i * 14)).join("");
  out += clef === "treble" ? `<path d="M46 118c-9 3-13-6-6-10M46 118c8-2 7-10 6-18L42 36c-1-13 5-20 9-20 5 4 4 17-3 25C38 52 28 60 29 76c1 13 13 20 24 17 12-3 14-19 4-24-9-4-18 4-15 12 1 4 4 6 7 7" fill="none" stroke="#1c130d" stroke-width="3.4" stroke-linecap="round"/>` : `<circle cx="37" cy="62" r="5.500" fill="#1c130d"/><path d="M33 58c2-12 26-14 27 5 0 18-14 32-31 40" fill="none" stroke="#1c130d" stroke-width="4" stroke-linecap="round"/><circle cx="69" cy="54" r="3" fill="#1c130d"/><circle cx="69" cy="69" r="3" fill="#1c130d"/>`;
  if (question) { const step = stepOf(question.notes[0]) - STAFF[clef].bottom, y = 103 - step * 7, up = step < 4; for (let s = -2; s >= step; s -= 2) out += line(103 - s * 7, 143, 177); for (let s = 10; s <= step; s += 2) out += line(103 - s * 7, 143, 177); out += `<ellipse cx="160" cy="${y}" rx="9.500" ry="6.800" transform="rotate(-18 160 ${y})" fill="#1c130d"/><path d="M${up ? 168.5 : 151.5} ${y}v${up ? -44 : 44}" stroke="#1c130d" stroke-width="2"/>`; }
  $("staff").innerHTML = out;
}
function board() {
  const piano = state.mode === "notes" || state.mode === "reading"; $("keys").hidden = !piano; $("choices").hidden = piano;
  if (piano) {
    const live = state.mode === "notes" ? options() : STEPS; $("keys").style.setProperty("--n", 7); let white = 0;
    $("keys").replaceChildren(...NAMES.map((name, i) => { const b = document.createElement("button"); b.type = "button"; b.dataset.v = i; b.textContent = name; b.className = isBlack(i) ? "black" : "white"; if (!live.includes(i)) b.classList.add("off"), b.tabIndex = -1; if (isBlack(i)) b.style.left = `${white / 7 * 100}%`; else white++; b.onclick = () => answer(i); return b; }));
  } else $("choices").replaceChildren(...options().map((value, i) => { const b = document.createElement("button"); b.type = "button"; b.dataset.v = value; b.innerHTML = `${state.mode === "intervals" ? INTERVALS[value] : value}<small>${state.mode === "intervals" ? TUNES[value] : CHORD_HINT[value]}</small>`; b.title = i < 9 ? `Key ${i + 1}` : ""; b.onclick = () => answer(value); return b; }));
}
const toggles = (box, list, on, click) => $(box).replaceChildren(...list.map((name) => { const b = document.createElement("button"); b.type = "button"; b.textContent = name; b.setAttribute("aria-pressed", name === on); b.onclick = () => click(name); return b; }));
function paint() {
  $("right").textContent = right; $("asked").textContent = asked; $("streak").textContent = streak; $("best").textContent = state.best[state.mode] || 0;
  const list = Object.entries(state.misses).filter(([key, [missed]]) => key.startsWith(state.mode + ":") && missed >= 1).sort((a, b) => b[1][0] - a[1][0]).slice(0, 4), most = list[0]?.[1][0];
  $("misses").replaceChildren(...list.map(([key, [missed]]) => { const row = document.createElement("div"), value = key.split(":")[1], text = label(isNaN(value) ? value : +value); row.className = "miss"; row.innerHTML = `<span>${text[0].toUpperCase() + text.slice(1)}</span><i style="width:${missed / most * 100}%"></i><span>${Math.ceil(missed)}</span>`; return row; })); if (!list.length) $("misses").textContent = "Nothing yet. Missed ones will come up more often.";
}
function setup() {
  clearTimeout(next); question = null; done = true; right = asked = streak = 0;
  $("modes").replaceChildren(...Object.entries(MODES).map(([key, { name }]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = name; b.setAttribute("aria-pressed", key === state.mode); b.onclick = () => { state.mode = key; save(); setup(); }; return b; }));
  toggles("include", Object.keys(mode().sets), setName(), (name) => { state.set[state.mode] = name; save(); setup(); }); toggles("sound", SOUNDS, state.sound, (name) => { state.sound = name; save(); toggles("sound", SOUNDS, name, () => {}); setupSound(); tone(64); });
  $("volume").value = state.volume; $("listen").querySelector("span").textContent = "Start"; $("say").className = ""; $("say").textContent = mode().start; board(); drawStaff(); paint();
}
const setupSound = () => toggles("sound", SOUNDS, state.sound, (name) => { state.sound = name; save(); setupSound(); tone(64); });
$("listen").onclick = () => question ? hear() : ask();
$("volume").oninput = () => { state.volume = +$("volume").value; save(); }; $("volume").onchange = () => tone(64);
addEventListener("keydown", (event) => { if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return; const key = event.key.toLowerCase(), piano = !$("keys").hidden; if (key === " ") { event.preventDefault(); $("listen").click(); } else if (key === "enter" && done && question && event.target.tagName !== "BUTTON") ask(); else if (piano && /^[a-g]$/.test(key)) { const at = NAMES.indexOf(event.shiftKey ? key.toUpperCase() + "♯" : key.toUpperCase()), b = $("keys").querySelector(`[data-v="${at}"]`); if (b && !b.classList.contains("off")) answer(at); } else if (!piano && /^[1-9]$/.test(key)) $("choices").children[key - 1]?.click(); });
setup();
