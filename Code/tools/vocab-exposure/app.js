const $ = (id) => document.getElementById(id), KEY = "ot2.vocab";
const LANGUAGES = { French: [1, "fr-FR"], Italian: [2, "it-IT"], German: [3, "de-DE"], Spanish: [4, "es-ES"], "Chinese (pinyin)": [5, "zh-CN"] };
const TOPICS = { Animals: "Animals", Food: "Food", Verbs: "Verbs", Adjectives: "Adjectives", Jobs: "Professions", Time: "Times", "Linking words": "Conjunctions", Numbers: "Numbers" };
const PAINT = [["#f4c7d4", "#5c1030"], ["#ffd84d", "#3b2a00"], ["#1d4ed8", "#dbe7ff"], ["#b8e3c5", "#0f3d27"], ["#e4572e", "#fff1e6"], ["#d9cdf4", "#33195f"], ["#0f5257", "#d5f2e3"], ["#f3ead7", "#7a1f2b"]];
const LEARNED = 12; // sightings after which a word only comes back now and then
let state = { language: "French", topic: "Animals", pace: 5, voice: true, seen: {}, own: {} }; try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* first visit */ }
if (!LANGUAGES[state.language]) state.language = "French";
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private window */ } };
let words = [], word = null, recent = [], paused = false, clock = 0, shown = false, turn = 0, paint = Math.floor(Math.random() * PAINT.length); const files = new Map();
const mark = (w) => state.seen[`${state.language}|${w[0]}`] ||= [0, 0]; // sightings, known

const parse = (text) => text.split(/\r?\n/).map((line) => { const cells = [], find = /("(?:[^"]|"")*"|[^,]*)(,|$)/g; let match; while ((match = find.exec(line)) && (cells.push(match[1].replace(/^"|"$/g, "").replace(/""/g, '"').trim()), match[2])); return cells; });
async function load() {
  const mine = ++turn, [column] = LANGUAGES[state.language]; words = [];
  if (state.topic === "My words") words = state.own[state.language] || [];
  else { const file = TOPICS[state.topic] || TOPICS[state.topic = "Animals"]; try { if (!files.has(file)) { const answer = await fetch(`../language-match/wordsets/${encodeURIComponent(file)}.csv`); if (!answer.ok) throw 0; files.set(file, parse(await answer.text())); } if (mine !== turn) return; const seen = new Set(); words = files.get(file).filter((row) => row[0] && row[column] && !seen.has(row[column]) && seen.add(row[column])).map((row) => [state.language === "German" ? row[column] : row[column].toLowerCase(), row[0].toLowerCase()]); } catch { if (mine !== turn) return; } }
  recent = []; save(); next();
}
function choose() {
  const open = words.filter((w) => !mark(w)[1]), pool = open.length ? open : words; if (!pool.length) return null;
  // work through a dozen at a time: words already begun come first, then new ones
  const begun = pool.filter((w) => mark(w)[0] > 0 && mark(w)[0] < LEARNED).slice(0, 12), fresh = pool.filter((w) => !mark(w)[0]), group = begun.concat(fresh.slice(0, Math.max(0, 12 - begun.length))), old = pool.filter((w) => mark(w)[0] >= LEARNED), from = old.length && (Math.random() < .12 || !group.length) ? old : group, rest = from.filter((w) => !recent.includes(w[0])), list = rest.length ? rest : from;
  const weights = list.map((w) => 1 / (1 + mark(w)[0] * .35)); let r = Math.random() * weights.reduce((a, b) => a + b, 0); return list[weights.findIndex((v) => (r -= v) <= 0)] || list[0];
}
const say = () => { if (!word || !window.speechSynthesis) return; speechSynthesis.cancel(); const line = new SpeechSynthesisUtterance(word[0]); line.lang = LANGUAGES[state.language][1]; line.voice = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-") === line.lang) || null; line.rate = .9; speechSynthesis.speak(line); };
function next() {
  word = choose(); clock = 0; shown = false; $("meaning").classList.remove("show"); paint = (paint + 1) % PAINT.length; const [back, ink] = PAINT[paint]; document.body.style.setProperty("--back", back); document.body.style.setProperty("--ink", ink); for (const b of [$("known"), $("again"), $("next")]) b.hidden = !word;
  const h = $("word"); if (!word) { h.lang = "en"; h.textContent = state.topic === "My words" ? "No words yet" : "Not loaded"; h.style.setProperty("--fit", "11cqw"); $("meaning").textContent = state.topic === "My words" ? "Add some under All words." : "The word lists need the site running."; $("meaning").classList.add("show"); $("count").textContent = ""; return; }
  recent = [word[0], ...recent].slice(0, 4); const seen = mark(word); seen[0]++; save(); h.lang = LANGUAGES[state.language][1]; h.textContent = word[0]; h.style.setProperty("--fit", `${Math.min(23, 150 / Math.max(4, Math.max(...word[0].split(/[\s/-]+/).map((part) => part.length)) * 1.02, word[0].length * .62))}cqw`); h.classList.remove("in"); h.offsetWidth; h.classList.add("in"); $("meaning").textContent = word[1];
  const known = words.filter((w) => mark(w)[1]).length; $("count").textContent = `${seen[0] === 1 ? "New" : `Seen ${seen[0]} times`}. ${known} of ${words.length} known`; if (state.voice && !paused && navigator.userActivation?.hasBeenActive) say();
}
function reveal() { shown = true; $("meaning").classList.add("show"); }
const know = () => { if (!word) return; mark(word)[1] = 1; save(); next(); }, pause = (on = !paused) => { paused = on; $("pause").textContent = paused ? "Carry on" : "Pause"; if (paused) { reveal(); speechSynthesis?.cancel(); } };
let last = performance.now(); function frame(now) { const step = Math.min(100, now - last) / 1000; last = now; if (word && !paused && !$("list").open) { clock += step; if (!shown && clock > state.pace * .42) reveal(); $("timer").style.transform = `scaleX(${Math.min(1, clock / state.pace)})`; if (clock >= state.pace) next(); } requestAnimationFrame(frame); }

function table() { const known = words.filter((w) => mark(w)[1]).length; $("list-title").textContent = `${state.topic}, ${state.language}`; $("list-note").textContent = `${known} of ${words.length} known.`; $("words").replaceChildren(...words.map((w) => { const row = document.createElement("tr"), [seen, done] = mark(w); row.className = done ? "is-known" : ""; for (const text of [w[0], w[1], seen ? `seen ${seen}` : ""]) { const cell = document.createElement("td"); cell.textContent = text; row.append(cell); } const cell = document.createElement("td"), b = document.createElement("button"); b.type = "button"; b.textContent = done ? "Bring back" : "Known"; b.onclick = () => { mark(w)[1] = done ? 0 : 1; save(); table(); }; cell.append(b); row.append(cell); return row; })); $("own").value = (state.own[state.language] || []).map((w) => w.join(", ")).join("\n"); }
$("language").append(...Object.keys(LANGUAGES).map((name) => new Option(name, name))); $("topic").append(...[...Object.keys(TOPICS), "My words"].map((name) => new Option(name, name))); $("language").value = state.language; $("topic").value = TOPICS[state.topic] ? state.topic : state.topic === "My words" ? "My words" : "Animals"; $("pace").value = state.pace;
$("language").onchange = () => { state.language = $("language").value; load(); }; $("topic").onchange = () => { state.topic = $("topic").value; load(); }; $("pace").oninput = () => { state.pace = +$("pace").value; $("pace").title = `${state.pace} seconds a word`; save(); };
const voice = () => { $("voice").textContent = `Voice ${state.voice ? "on" : "off"}`; $("voice").setAttribute("aria-pressed", state.voice); }; $("voice").onclick = () => { state.voice = !state.voice; if (!state.voice) speechSynthesis?.cancel(); else say(); voice(); save(); };
$("known").onclick = know; $("again").onclick = say; $("next").onclick = next; $("pause").onclick = () => pause(); $("list-open").onclick = () => { table(); $("list").showModal(); }; $("list-close").onclick = () => $("list").close(); $("list").addEventListener("close", () => word && mark(word)[1] && next());
$("own-save").onclick = () => { state.own[state.language] = $("own").value.split("\n").map((line) => { const at = line.search(/[,\t=]/); return at < 0 ? null : [line.slice(0, at).trim(), line.slice(at + 1).trim()]; }).filter((w) => w?.[0] && w[1]); state.topic = "My words"; $("topic").value = "My words"; $("list").close(); load(); };
$("forget").onclick = () => { if (!confirm("Forget what you have seen and marked in this list?")) return; for (const w of words) delete state.seen[`${state.language}|${w[0]}`]; save(); $("list").close(); next(); };
addEventListener("keydown", (event) => { if ($("list").open || event.ctrlKey || event.metaKey || event.altKey || /INPUT|SELECT|TEXTAREA|BUTTON/.test(event.target.tagName)) return; if (event.key === " ") { event.preventDefault(); pause(); } if (event.key === "ArrowRight") next(); if (event.key === "Enter") know(); });
voice(); load(); requestAnimationFrame(frame);
