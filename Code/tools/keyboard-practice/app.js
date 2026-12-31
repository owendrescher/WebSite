const $ = (id) => document.getElementById(id), KEY = "ot2.keyboard";
let state = { language: "Spanish", drill: "Home row", labels: true, hints: true, logs: {} }; try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* first visit */ }
if (!LAYOUTS[state.language]) state.language = "Spanish";
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private window */ } };
const DRILLS = ["Home row", "Top row", "Bottom row", "All letters", "Words", "Sentences"], pick = (list) => list[Math.floor(Math.random() * list.length)];

/* ---------- layouts ---------- */
const DEAD = { "´": "\u0301", "΄": "\u0301", "`": "\u0300", "^": "\u0302", "¨": "\u0308", "~": "\u0303" };
function read(layout) { // { code: [plain, shifted] }, and the way to type each character
  const keys = {}, ways = new Map();
  layout.rows.forEach((row, r) => row.split(" ").forEach((cell, i) => { const code = CODES[r][i]; if (!code) return; const list = []; for (const [, char, dead] of cell.matchAll(/(لا|[\s\S])(\*?)/gu)) { if (dead && !DEAD[char]) { list.push({ char }); if (list.length < 2) list.push({ char: "*" }); } else list.push({ char, dead: !!dead }); } keys[code] = list.slice(0, 2); }));
  for (const [code, list] of Object.entries(keys)) list.forEach((entry, shift) => { if (!entry.dead && !ways.has(entry.char)) ways.set(entry.char, [{ code, shift: !!shift, char: entry.char }]); });
  for (const [code, list] of Object.entries(keys)) list.forEach((entry, shift) => { if (!entry.dead) return; for (const base of "aeiouAEIOUαεηιουωΑΕΗΙΟΥΩ") { const whole = (base + DEAD[entry.char]).normalize("NFC"), rest = ways.get(base); if (whole.length === 1 && rest && !ways.has(whole)) ways.set(whole, [{ code, shift: !!shift, char: entry.char, dead: true }, ...rest]); } });
  ways.set(" ", [{ code: "Space", shift: false, char: " " }]); return { keys, ways };
}
const LEAD = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], VOWEL = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"], TAIL = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
const PAIRS = { ㅘ: "ㅗㅏ", ㅙ: "ㅗㅐ", ㅚ: "ㅗㅣ", ㅝ: "ㅜㅓ", ㅞ: "ㅜㅔ", ㅟ: "ㅜㅣ", ㅢ: "ㅡㅣ", ㄳ: "ㄱㅅ", ㄵ: "ㄴㅈ", ㄶ: "ㄴㅎ", ㄺ: "ㄹㄱ", ㄻ: "ㄹㅁ", ㄼ: "ㄹㅂ", ㄽ: "ㄹㅅ", ㄾ: "ㄹㅌ", ㄿ: "ㄹㅍ", ㅀ: "ㄹㅎ", ㅄ: "ㅂㅅ" };
const jamo = (char) => { const n = char.charCodeAt(0) - 0xac00; if (n < 0 || n > 11171) return [char]; return [LEAD[Math.floor(n / 588)], VOWEL[Math.floor(n % 588 / 28)], TAIL[n % 28]].filter(Boolean).flatMap((part) => [...(PAIRS[part] || part)]); };
let layout, board, target = [], at = 0, stroke = 0, strokes = [], began = 0, typed = 0, wrong = 0, meaning = "", missed = new Set(), bad = false, rtl;
const strokesFor = (char) => jamo(char).flatMap((part) => board.ways.get(part) || []);

/* ---------- lessons ---------- */
const letters = (row) => CODES[row].flatMap((code) => (board.keys[code] || []).slice(0, 1).filter((entry) => !entry.dead && /\p{L}/u.test(entry.char) && [...entry.char].length === 1).map((entry) => entry.char));
const log = () => state.logs[state.language] ||= {};
const weak = () => Object.entries(log()).filter(([, [hit, miss]]) => miss && miss / (hit + miss) > .08).sort((a, b) => b[1][1] / (b[1][0] + b[1][1]) - a[1][1] / (a[1][0] + a[1][1])).slice(0, 5).map(([char]) => char);
function lesson() {
  meaning = ""; const row = { "Home row": 2, "Top row": 1, "Bottom row": 3 }[state.drill]; let text;
  if (state.drill === "Sentences") { let line; do line = pick(layout.lines); while (line[0] === target.join("") && layout.lines.length > 1); [text, meaning] = line; }
  else if (state.drill === "Words") text = Array.from({ length: 7 }, () => pick(layout.words)).join(" ");
  else { const pool = row === undefined ? [1, 2, 3].flatMap(letters) : letters(row), hard = weak().filter((char) => pool.includes(char)); text = Array.from({ length: 8 }, () => Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => hard.length && Math.random() < .35 ? pick(hard) : pick(pool)).join("")).join(" "); }
  target = [...text].filter((char) => strokesFor(char).length); at = stroke = typed = wrong = began = 0; missed = new Set(); bad = false; draw();
}

/* ---------- typing: the physical key is read, so the computer's own layout doesn't matter ---------- */
function press(code, shift) {
  const want = strokes[stroke]; if (!want) return; began ||= performance.now(); typed++;
  const ok = want.code === code && (want.code === "Space" || want.shift === shift); mark(want.char, ok, true);
  if (ok) { bad = false; if (++stroke >= strokes.length) next(); else draw(); } else fail();
}
function mark(char, ok) { if (char === " ") return; const entry = log()[char] ||= [0, 0]; if (entry[0] + entry[1] > 60) { entry[0] *= .5; entry[1] *= .5; } entry[ok ? 0 : 1]++; }
function fail() { wrong++; missed.add(at); bad = true; draw(); }
function next() { at++; stroke = 0; bad = false; if (at >= target.length) { finish(); return; } draw(); }
function finish() { const speed = Math.round(target.length / 5 / ((performance.now() - began) / 60000)), clean = Math.round((typed - wrong) / typed * 100); const best = state.best ||= {}, key = `${state.language}, ${state.drill}`; const record = clean >= 90 && speed > (best[key] || 0); if (record) best[key] = speed; save(); lesson(); $("stats").innerHTML = `Last: <b>${speed}</b> words a minute, <b>${clean}%</b> right${record ? ". Your best yet" : best[key] ? `. Best ${best[key]}` : ""}`; }
const byChar = (typedChar) => { began ||= performance.now(); typed++; if (typedChar === target[at]) { mark(typedChar, true); next(); } else { mark(target[at], false); fail(); } };
addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || (event.altKey && !event.getModifierState("AltGraph"))) return; const el = document.querySelector(`[data-code="${event.code}"]`); el?.classList.add("down");
  if (event.target.closest?.("button, input:not(#phone)") && (event.code === "Space" || event.code === "Enter" || event.code === "Tab")) return; if (event.code === "Tab" || !event.code) return;
  if (event.code === "Escape") { lesson(); return; } if (board.keys[event.code] || event.code === "Space") { event.preventDefault(); if (!event.repeat) press(event.code, event.shiftKey); }
});
addEventListener("keyup", (event) => document.querySelector(`[data-code="${event.code}"]`)?.classList.remove("down")); addEventListener("blur", () => document.querySelectorAll(".down").forEach((el) => el.classList.remove("down")));
$("phone").addEventListener("input", (event) => { const value = $("phone").value.normalize("NFC"); if (event.isComposing && [...value].at(-1) !== target[at]) return; $("phone").value = ""; for (const char of value) byChar(char); }); // phone keyboards send text, not keys
$("paper").onclick = () => matchMedia("(hover: none)").matches ? $("phone").focus() : $("paper").focus({ preventScroll: true });

/* ---------- drawing ---------- */
function draw() {
  strokes = at < target.length ? strokesFor(target[at]) : []; const spans = document.createDocumentFragment(), joined = /[\u0600-\u06ff]/.test(target.join("")), run = (text, cls) => { if (!text) return; const span = document.createElement("span"); span.className = cls; span.textContent = text; spans.append(span); };
  if (joined) { run(target.slice(0, at).join(""), "ok"); run((at && /\p{L}/u.test(target[at - 1]) ? "\u200d" : "") + target[at] + (/\p{L}/u.test(target[at + 1] || "") ? "\u200d" : ""), `now${bad ? " wrong" : ""}`); run((/\p{L}/u.test(target[at] || "") && /\p{L}/u.test(target[at + 1] || "") ? "\u200d" : "") + target.slice(at + 1).join(""), ""); }
  else target.forEach((char, i) => run(i === at && char === " " ? "\u00a0" : char, i < at ? missed.has(i) ? "miss" : "ok" : i === at ? `now${bad ? " wrong" : ""}` : ""));
  $("text").dir = layout.rtl ? "rtl" : "ltr"; $("text").lang = layout.tag; $("text").replaceChildren(spans); const parts = jamo(target[at] || ""); $("meaning").textContent = meaning; if (!meaning && parts.length > 1 && state.drill === "Words") $("meaning").textContent = parts.join(" ");
  document.querySelectorAll(".next").forEach((el) => el.classList.remove("next")); const want = strokes[stroke];
  if (want && state.hints) { document.querySelector(`[data-code="${want.code}"]`)?.classList.add("next"); if (want.shift) document.querySelector(`[data-code="${/^(Key[QWERTASDFGZXCVB]|Digit[1-5]|Backquote)$/.test(want.code) ? "ShiftRight" : "ShiftLeft"}"]`)?.classList.add("next"); }
  if (began && typed > 3) $("stats").innerHTML = `<b>${Math.round(at / 5 / Math.max(.02, (performance.now() - began) / 60000))}</b> words a minute, <b>${Math.round((typed - wrong) / typed * 100)}%</b> right`;
  const hard = weak(); $("weak").textContent = hard.length ? `Needs work: ${hard.join("  ")}` : "";
}
function build() {
  layout = LAYOUTS[state.language]; board = read(layout); const us = (code) => code.replace(/^(Key|Digit)/, "").replace(/^(\w{2,})$/, (name) => ({ Backquote: "`", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Backslash: "\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/" }[name] || name));
  const cap = (code, label = "", wide = 1, cls = "") => { const el = document.createElement("div"); el.className = `key ${cls}`; el.dataset.code = code; el.style.flexGrow = wide; const list = board.keys[code]; if (list) { const plain = list[0]?.char || "", upper = list[1]?.char; el.textContent = plain.length === 1 && upper === plain.toUpperCase() && upper !== plain ? upper : plain; if (upper && el.textContent !== upper) { const sup = document.createElement("sup"); sup.textContent = upper; el.append(sup); } if (state.language !== "English") { const small = document.createElement("small"); small.textContent = us(code); if (small.textContent !== el.firstChild?.data) el.append(small); } } else el.textContent = label; return el; };
  const line = (...caps) => { const row = document.createElement("div"); row.className = "line"; row.append(...caps); return row; }, bump = (code) => /Key[FJ]$/.test(code) ? "bump" : "";
  $("board").replaceChildren(line(...CODES[0].map((c) => cap(c)), cap("Backspace", "delete", 1.9, "mod")), line(cap("Tab", "tab", 1.45, "mod"), ...CODES[1].map((c, i) => cap(c, "", i === 12 ? 1.45 : 1))), line(cap("CapsLock", "caps", 1.75, "mod"), ...CODES[2].map((c) => cap(c, "", 1, bump(c))), cap("Enter", "return", 2.2, "mod")), line(cap("ShiftLeft", "shift", 2.25, "mod"), ...CODES[3].map((c) => cap(c)), cap("ShiftRight", "shift", 2.75, "mod")), line(cap("ControlLeft", "", 4, "mod"), cap("Space", "", 7.6), cap("ControlRight", "", 4, "mod")));
  const row = (box, names, on, click) => $(box).replaceChildren(...names.map((name) => { const b = document.createElement("button"); b.type = "button"; b.textContent = name; b.setAttribute("aria-pressed", name === on); b.onclick = () => { click(name); save(); build(); $("paper").focus({ preventScroll: true }); }; return b; }));
  row("languages", Object.keys(LAYOUTS), state.language, (name) => state.language = name); row("drills", DRILLS, state.drill, (name) => state.drill = name);
  $("labels").checked = state.labels; $("hints").checked = state.hints; $("board").classList.toggle("no-labels", !state.labels); $("stats").textContent = "Your own keyboard can stay as it is. Just press the lit key."; lesson();
}
$("labels").onchange = () => { state.labels = $("labels").checked; $("board").classList.toggle("no-labels", !state.labels); save(); }; $("hints").onchange = () => { state.hints = $("hints").checked; save(); draw(); };
build(); if (matchMedia("(hover: hover)").matches) $("paper").focus({ preventScroll: true });
window.keyboardPractice = { check: () => Object.entries(LAYOUTS).map(([name, l]) => { const b = read(l), gone = new Set(); for (const text of [...l.words, ...l.lines.map((x) => x[0])]) for (const c of text) for (const part of jamo(c)) if (!b.ways.has(part)) gone.add(part); return `${name}: ${Object.keys(b.keys).length} keys${gone.size ? `, cannot type ${[...gone].join(" ")}` : ""}`; }), get want() { return strokes[stroke]; }, get at() { return at; }, get target() { return target.join(""); } };
