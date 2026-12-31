const $ = (id) => document.getElementById(id), FILES = { Adjectives: "Adjectives.csv", Verbs: "Verbs.csv", "Linking words": "Conjunctions.csv", "Top 1000": "Top 1000.csv", Time: "Times.csv", Jobs: "Professions.csv", Animals: "Animals.csv", Food: "Food.csv", Numbers: "Numbers.csv" };
// each language: column in the lists, voice, and the colours of the page
const LANGUAGES = { French: [1, "fr-FR", "#e3e9f4", "#17233f", "#c8372d"], Italian: [2, "it-IT", "#e2efdf", "#16321f", "#c43c2e"], German: [3, "de-DE", "#f7e3a1", "#221c14", "#b3261e"], Spanish: [4, "es-ES", "#fbd9b5", "#4a1220", "#c2391b"], Chinese: [5, "zh-CN", "#f6d3cd", "#4c0f14", "#a87400"] };
let settings = { language: "French", words: "Adjectives", band: 0, amount: 10, voice: true }; try { settings = { ...settings, ...JSON.parse(localStorage.getItem("language-match-settings")) }; } catch { /* first visit */ }
if (!LANGUAGES[settings.language]) settings.language = "French"; if (!FILES[settings.words]) settings.words = "Adjectives";
const remember = () => { try { localStorage.setItem("language-match-settings", JSON.stringify(settings)); } catch { /* private window */ } };
const lists = new Map(), shuffle = (list) => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
let pairs = [], picked = null, links = [], right = 0, wrong = 0, missed = new Set(), clock = 0, running = false, helped = false, turn = 0, bad = null;

const say = (text, language) => { if (!settings.voice || !window.speechSynthesis) return; speechSynthesis.cancel(); const line = new SpeechSynthesisUtterance(text); line.lang = language; speechSynthesis.speak(line); };
async function rows(name) { if (!lists.has(name)) { const answer = await fetch(`wordsets/${encodeURIComponent(FILES[name])}`); if (!answer.ok) throw new Error("no list"); lists.set(name, Papa.parse((await answer.text()).trim()).data); } return lists.get(name); }
async function deal() {
  const mine = ++turn, column = LANGUAGES[settings.language][0]; let all; try { all = await rows(settings.words); } catch { if (mine === turn) $("tally").textContent = "The word list didn't load. The site needs to be running."; return; } if (mine !== turn) return;
  if (settings.words === "Top 1000" && settings.band < 10) all = all.slice(Math.floor(all.length * settings.band / 10), Math.floor(all.length * (settings.band + 1) / 10));
  const used = new Set(), old = new Set(pairs.map((p) => p[0])), usable = shuffle(all.map((r) => [r[0]?.trim(), r[column]?.trim()]).filter((p) => p[0] && p[1])), fresh = usable.filter((p) => !old.has(p[0])), order = [...fresh, ...usable.filter((p) => old.has(p[0]))];
  pairs = order.filter(([a, b]) => { const x = a.toLowerCase(), y = `~${b.toLowerCase()}`; if (used.has(x) || used.has(y)) return false; used.add(x); used.add(y); return true; }).slice(0, settings.amount); start();
}
function start() {
  picked = null; links = []; right = wrong = clock = 0; missed = new Set(); running = helped = false; $("done").hidden = true; $("hint").hidden = !pairs.length; const [, voice, back, ink, thread] = LANGUAGES[settings.language]; for (const [name, value] of [["back", back], ["ink", ink], ["thread", thread]]) document.documentElement.style.setProperty(`--${name}`, value);
  $("board").classList.toggle("compact", pairs.length > 12); const card = (index, side) => { const b = document.createElement("button"); b.type = "button"; b.className = "word"; b.textContent = pairs[index][side]; b.lang = side ? voice : "en"; b.dataset.index = index; b.dataset.side = side; return b; };
  const order = pairs.map((_, i) => i); let other = shuffle(order); $("english").replaceChildren(...shuffle(order).map((i) => card(i, 0))); $("other").replaceChildren(...other.map((i) => card(i, 1))); tally(); best(); draw(); time();
}

/* ---------- threads ---------- */
const knot = (el) => { const box = $("board").getBoundingClientRect(), r = el.getBoundingClientRect(); return [(el.dataset.side === "0" ? r.right - 15 : r.left + 15) - box.left, r.top + r.height / 2 - box.top]; };
const curve = ([x, y], [u, v]) => { const pull = Math.max(24, Math.abs(u - x) * .42) * Math.sign(u - x || 1); return `M${x} ${y}C${x + pull} ${y + 10} ${u - pull} ${v + 10} ${u} ${v}`; };
function draw(pointer) { const path = (d, cls) => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); p.setAttribute("class", cls); return p; }; $("threads").replaceChildren(...links.map(([a, b]) => path(curve(knot(a), knot(b)), "")), ...(bad ? [path(curve(knot(bad[0]), knot(bad[1])), "bad")] : []), ...(picked && pointer ? [path(curve(knot(picked), pointer), "loose")] : [])); }
function pick(el) { picked?.classList.remove("on"); picked = el; el?.classList.add("on"); }
function choose(el) {
  if (!el || el.classList.contains("matched")) return; running = true; say(el.textContent, el.lang === "en" ? "en-US" : el.lang); if (!picked || picked.dataset.side === el.dataset.side) { pick(picked === el ? null : el); return; }
  const first = picked; pick(null); const ok = pairs[first.dataset.index][el.dataset.side] === el.textContent;
  if (ok) { right++; links.push([first, el]); for (const b of [first, el]) b.classList.add("matched"); if (links.length === pairs.length) finish(); }
  else { wrong++; missed.add(first.dataset.index); missed.add(el.dataset.index); bad = [first, el]; for (const b of bad) { b.classList.remove("wrong"); b.offsetWidth; b.classList.add("wrong"); } setTimeout(() => { if (bad?.[0] === first) { bad = null; draw(); } }, 420); } tally(); draw();
}
let from = null; $("board").addEventListener("pointerdown", (e) => { const el = e.target.closest(".word"); if (!el || e.button || el.classList.contains("matched")) return; from = { el, x: e.clientX, y: e.clientY, pulled: false }; });
addEventListener("pointermove", (e) => { if (!from || Math.hypot(e.clientX - from.x, e.clientY - from.y) < 8 && !from.pulled) return; if (!from.pulled) { from.pulled = true; if (picked !== from.el) { pick(null); choose(from.el); } } const box = $("board").getBoundingClientRect(); draw([e.clientX - box.left, e.clientY - box.top]); });
addEventListener("pointerup", (e) => { if (!from) return; const { pulled, el } = from; from = null; if (!pulled) return; const over = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".word"); $("board").dataset.pulled = "1"; setTimeout(() => delete $("board").dataset.pulled); if (over && over !== el && over.dataset.side !== el.dataset.side && !over.classList.contains("matched")) choose(over); else { pick(null); draw(); } });
addEventListener("pointercancel", () => { from = null; pick(null); draw(); }); $("board").addEventListener("click", (e) => { if (!$("board").dataset.pulled) choose(e.target.closest(".word")); });

/* ---------- the score ---------- */
const key = () => `highscore-list-${FILES[settings.words]}-${settings.language}-${settings.amount}`, scores = () => { try { return JSON.parse(localStorage.getItem(key())) || []; } catch { return []; } };
const tally = () => $("tally").textContent = `${right} of ${pairs.length} tied${wrong ? `, ${wrong} wrong` : ""}`, time = () => $("time").textContent = clock.toFixed(1);
function best(mine) { $("best").replaceChildren(...scores().map((s) => { const li = document.createElement("li"); li.textContent = `${Number(s.time).toFixed(1)}s, ${Math.round(s.acc)}%`; if (s.time === mine) li.style.fontWeight = 800; return li; })); }
function finish() {
  running = false; $("hint").hidden = true; const acc = (right / (right + wrong) * 100).toFixed(1); let list = scores(); if (!helped && pairs.length === settings.amount) { list = [...list, { time: clock, acc }].sort((a, b) => a.time - b.time).slice(0, 5); try { localStorage.setItem(key(), JSON.stringify(list)); } catch { /* private window */ } }
  $("result").textContent = helped ? "Done, with help" : list[0]?.time === clock ? "Your best time" : "All tied"; const slips = [...missed].map((i) => pairs[i].join(" is ")); $("slips").textContent = slips.length ? `Look again at: ${slips.slice(0, 6).join(", ")}.` : "No mistakes."; $("done").hidden = false; best(clock); time(); say("", "en-US");
}
$("hint").onclick = () => { const open = [...document.querySelectorAll("#english .word:not(.matched)")], el = picked?.dataset.side === "0" ? picked : open[0]; if (!el) return; helped = true; const pair = [...document.querySelectorAll("#other .word:not(.matched)")].find((b) => b.dataset.index === el.dataset.index); pick(null); choose(el); choose(pair); };
let last = performance.now(); (function tick(now = last) { if (running) { clock += Math.min(.25, (now - last) / 1000); time(); } last = now; requestAnimationFrame(tick); })();

const fill = (id, options, value, change) => { $(id).append(...options.map(([text, v]) => new Option(text, v))); $(id).value = value; $(id).onchange = () => { change($(id).value); $("band").hidden = settings.words !== "Top 1000"; remember(); deal(); }; };
fill("language", Object.keys(LANGUAGES).map((n) => [n, n]), settings.language, (v) => settings.language = v); fill("words", Object.keys(FILES).map((n) => [n, n]), settings.words, (v) => settings.words = v);
fill("band", [...Array.from({ length: 10 }, (_, i) => [`${i * 100 + 1} to ${(i + 1) * 100}`, i]), ["All of them", 10]], settings.band, (v) => settings.band = +v); fill("amount", [5, 10, 15, 20, 25].map((n) => [`${n} pairs`, n]), settings.amount, (v) => settings.amount = +v); $("band").hidden = settings.words !== "Top 1000";
const voice = () => $("voice").textContent = settings.voice ? "Voice on" : "Voice off"; $("voice").onclick = () => { settings.voice = !settings.voice; if (!settings.voice) window.speechSynthesis?.cancel(); voice(); remember(); }; voice();
$("deal").onclick = $("more").onclick = deal; $("same").onclick = start; new ResizeObserver(() => draw()).observe($("board")); document.fonts?.ready.then(() => draw()); deal();
