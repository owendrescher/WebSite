const $ = (id) => document.getElementById(id);
const KEY = "ot2-idioms", TEXT_KEY = "ot2-idioms-text", VIEW_KEY = "ot2-idioms-view", QUIZ_KEY = "ot2-idioms-quiz";
const KINDS = { idiom: "Idioms", simile: "Similes", sound: "Alliteration", rare: "Unusual words" };
const NAMES = { idiom: "Idiom", simile: "Simile", sound: "Alliteration", rare: "Unusual word" };
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* full or blocked */ } };
const make = (tag, props = {}, ...kids) => { const node = Object.assign(document.createElement(tag), props); node.append(...kids.filter((kid) => kid != null && kid !== "")); return node; };
const button = (label, onclick, props = {}) => make("button", { type: "button", textContent: label, onclick, ...props });
const upper = (words) => words[0].toUpperCase() + words.slice(1);
const pickOne = (items) => items[Math.floor(Math.random() * items.length)];
const shuffle = (items) => { items = [...items]; for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; } return items; };
const bare = (words) => words.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[‘’]/g, "'");

/* ---------- the library ---------- */
const lines = (block) => block.trim().split("\n");
const ENTRIES = [], BY_PHRASE = new Map(), SUBJECTS = [];
for (const line of lines(LIBRARY)) {
  if (line.startsWith("# ")) { SUBJECTS.push(line.slice(2)); continue; }
  const [phrase, means, marks = ""] = line.split("|");
  // Proper names keep their capitals on screen; matching ignores case.
  const show = phrase.replace(/\b(jack robinson|jack|rome|god|achilles|pandora's|murphy's|greek|dutch|irish|english|peter|paul|christmas|waterloo|damocles|trojan|hobson's|midas|methuselah|job|solomon|croesus|jekyll|hyde|samaritan|friday|joe|bloggs|john doe|johnny|hail mary|monday|james|rubicon|newcastle|titanic|bristol|january|york|venice|texas|america|american|russian|spain|cupid|styx|uncle tom cobley|clapham|mohicans|wellington|thomas|mary|jane|tom|harry|riley|larry|lucifer|englishmen|indians|swahili|don quixote|mackay|mccoy|dodge|heaven's|mr)\b/g, (word) => word.replace(/(^|\s)\w/g, (letter) => letter.toUpperCase())).replace(/\bi\b(?=$|\s|')/g, "I");
  const entry = { phrase, show: show === phrase ? phrase : show, means, marks, subject: SUBJECTS.at(-1), key: bare(phrase), sense: bare(means) };
  ENTRIES.push(entry); BY_PHRASE.set(phrase, entry);
}
for (const line of lines(STORIES)) { const [phrase, example, origin] = line.split("|"), entry = BY_PHRASE.get(phrase); if (entry) Object.assign(entry, { example, origin }); }
const ABROAD = lines(WORLD).map((line) => { const [language, phrase, reading, literal, means, english] = line.split("|"); return { language, phrase, reading, literal, means, english, key: bare([language, phrase, reading, literal, means, english].join(" ")) }; });
const sameAs = (phrase) => phrase.replace(/^(the|a|an) /, "").replace(/someone('s)?|one's|one/g, "").replace(/\s+/g, " ").trim();
const ABROAD_BY = Map.groupBy ? Map.groupBy(ABROAD, (item) => sameAs(item.english)) : ABROAD.reduce((all, item) => all.set(sameAs(item.english), [...(all.get(sameAs(item.english)) || []), item]), new Map());
const WHERE = { B: "British", A: "American", U: "Australian", O: "Old-fashioned", R: "Rude or likely to offend" };

/* ---------- your collection ---------- */
let saved = load(KEY, []); if (!Array.isArray(saved)) saved = [];
const kindOf = (item) => Object.keys(NAMES).find((name) => NAMES[name] === item.kind) || (/simile/i.test(item.kind) ? "simile" : /idiom|yours|language/i.test(item.kind) ? "idiom" : "rare");
const kept = (words) => saved.some((item) => item.text === words);
function toggle(item) { saved = kept(item.text) ? saved.filter((other) => other.text !== item.text) : [{ id: Date.now(), ...item }, ...saved]; keep(); }
function keep() { store(KEY, saved); drawSaved(); document.querySelectorAll("mark").forEach((mark) => mark.classList.toggle("kept", kept(found[mark.dataset.i].text))); document.querySelectorAll("[data-keep]").forEach((node) => { node.textContent = kept(node.dataset.keep) ? "Kept" : "Keep"; node.setAttribute("aria-pressed", kept(node.dataset.keep)); }); fillFrom(); }
const keepButton = (item) => { const node = button(kept(item.text) ? "Kept" : "Keep", (event) => { event.stopPropagation(); toggle(item); }); node.dataset.keep = item.text; node.setAttribute("aria-pressed", kept(item.text)); node.className = "keep"; return node; };
function drawSaved() {
  const words = bare($("filter").value.trim()), items = saved.filter((item) => bare(`${item.text} ${item.note || ""} ${item.context || ""}`).includes(words));
  $("total").textContent = saved.length || "";
  $("cards").replaceChildren(...items.map((item) => {
    const kind = kindOf(item), note = make("small", { textContent: item.note || item.context || "Add a note", contentEditable: "plaintext-only", spellcheck: false, title: "Click to edit" });
    if (note.contentEditable !== "plaintext-only") note.contentEditable = "true";
    note.setAttribute("role", "textbox"); note.setAttribute("aria-label", `Note for ${item.text}`);
    note.onkeydown = (event) => { if (event.key === "Enter") { event.preventDefault(); note.blur(); } };
    note.onblur = () => { const now = note.textContent.trim(); if (now !== (item.note || item.context || "Add a note")) { item.note = now; store(KEY, saved); note.textContent = now || item.context || "Add a note"; } };
    const card = make("article", { className: "card" }, make("p", { textContent: item.text }), note, item.context && item.note && item.context !== item.note ? make("q", { textContent: item.context }) : null,
      button("×", () => { saved = saved.filter((other) => other !== item); keep(); }, { ariaLabel: `Remove ${item.text}` }));
    card.dataset.kind = kind; return card;
  }));
  if (!items.length) $("cards").append(make("p", { className: "none", textContent: saved.length ? "Nothing matches." : "Empty so far. Anything you keep goes here." }));
}
$("filter").oninput = drawSaved;
$("add").onsubmit = (event) => { event.preventDefault(); const words = $("ownphrase").value.trim(); if (!words) return; if (kept(words)) saved = saved.filter((item) => item.text !== words); saved.unshift({ id: Date.now(), text: words, kind: "Yours", note: $("ownmeans").value.trim(), context: "" }); $("add").reset(); keep(); if (!$("marked").hidden) drawText(); $("ownphrase").focus(); };
const asText = () => saved.map((item) => `${item.text}${item.note ? `: ${item.note}` : ""}`).join("\n");
const download = (name, words) => { const link = make("a", { href: URL.createObjectURL(new Blob([words], { type: "text/plain" })), download: name }); link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 4000); };
$("copy").onclick = async () => { if (!saved.length) return; try { await navigator.clipboard.writeText(asText()); $("copy").textContent = "Copied"; } catch { $("copy").textContent = "Copying is blocked"; } setTimeout(() => $("copy").textContent = "Copy all", 1300); };
$("export").onclick = () => { if (saved.length) download("idioms.txt", asText()); };
$("cardsfile").onclick = () => { const clean = (words) => (words || "").replace(/[\t\n\r]+/g, " "); if (saved.length) download("idioms-anki.txt", saved.map((item) => `${clean(item.text)}\t${clean(item.note || item.context)}`).join("\n")); };
$("empty").onclick = () => { if (saved.length && confirm(`Remove all ${saved.length} from your collection?`)) { saved = []; keep(); } };

/* ---------- library view ---------- */
let shown = [], drawn = 0, day = null;
const SMALL = new Set("a an the of to in on or and be is it with for from by at as very not no something someone one one's have has get do make than that all too more who what so".split(" "));
const senseWords = (entry) => entry.senses ||= new Set((entry.sense.match(/[a-z]+/g) || []).filter((word) => !SMALL.has(word) && word.length > 2).map((word) => word.replace(/(ing|ed|ly|s)$/, "")));
let weights;
function alike(entry) {
  if (!weights) { weights = new Map(); for (const other of ENTRIES) for (const word of senseWords(other)) weights.set(word, (weights.get(word) || 0) + 1); }
  const mine = senseWords(entry), out = [];
  for (const other of ENTRIES) {
    if (other === entry || other.marks.includes("L")) continue;
    let score = other.sense === entry.sense ? 9 : 0; for (const word of senseWords(other)) if (mine.has(word)) score += 6 / Math.log2(3 + weights.get(word));
    if (!score) continue; if (other.subject === entry.subject) score *= 1.35; if (other.marks.includes("C")) score += .5;
    score /= Math.sqrt(senseWords(other).size + 1); if (score > 1.05) out.push([score, other]);
  }
  const wording = (phrase) => sameAs(phrase).split(" ").slice(-2).join(" "), used = new Set([wording(entry.phrase)]);
  return out.sort((a, b) => b[0] - a[0]).map(([, other]) => other).filter((other) => !used.has(wording(other.phrase)) && used.add(wording(other.phrase))).slice(0, 8);
}
const whereSaid = (entry) => [...entry.marks].map((mark) => WHERE[mark]).filter(Boolean).join(", ");
function detail(entry) {
  const box = make("div", { className: "detail" });
  if (entry.example) box.append(make("p", { className: "example", textContent: entry.example }));
  if (entry.origin) box.append(make("p", { textContent: entry.origin }));
  const abroad = ABROAD_BY.get(sameAs(entry.phrase)) || [];
  if (abroad.length) box.append(make("ul", { className: "abroad" }, ...abroad.slice(0, 6).map((item) => make("li", {}, make("b", { textContent: item.language }), ` ${item.phrase} `, make("i", { textContent: `“${item.literal}”` })))));
  const near = alike(entry);
  if (near.length) box.append(make("p", { className: "near" }, make("span", { textContent: "Close to it: " }), ...near.map((other) => button(other.show, (event) => { event.stopPropagation(); reveal(other); }, { title: other.means }))));
  const more = make("div", { className: "more" });
  box.append(make("p", { className: "row" }, keepButton({ text: entry.show, kind: NAMES.idiom, note: entry.means, context: "" }), entry.example ? null : "", button("Look it up on Wiktionary", (event) => { event.stopPropagation(); wiktionary(entry, more, event.target); }), button(entry.subject, (event) => { event.stopPropagation(); $("search").value = ""; $("subject").value = entry.subject; $("place").value = ""; search(); }, { title: "Everything on this subject" })), more);
  return box;
}
async function wiktionary(entry, out, from) {
  from.disabled = true; out.textContent = "Looking...";
  const tries = [entry.show, entry.show.replace(/^(a|an|the) /, ""), `be ${entry.show}`, entry.show.replace(/\bone's\b/, "someone's"), entry.show.replace(/^(have|get) /, "")], titles = [...new Set(tries)];
  try {
    const reply = await fetch(`https://en.wiktionary.org/w/api.php?${new URLSearchParams({ action: "query", prop: "extracts", explaintext: 1, redirects: 1, format: "json", origin: "*", exlimit: 1, titles: titles[0] })}`).then((r) => r.json());
    let page = Object.values(reply.query?.pages || {}).find((item) => item.extract);
    for (const title of titles.slice(1)) { if (page) break; const next = await fetch(`https://en.wiktionary.org/w/api.php?${new URLSearchParams({ action: "query", prop: "extracts", explaintext: 1, redirects: 1, format: "json", origin: "*", titles: title })}`).then((r) => r.json()); page = Object.values(next.query?.pages || {}).find((item) => item.extract); }
    if (!page) { out.textContent = "Wiktionary has no page under this wording."; from.disabled = false; return; }
    const english = page.extract.split(/\n(?===\s*[^=]+\s*==\n)/).find((part) => /^==\s*English/.test(part)) || page.extract;
    const part = (name) => (english.match(new RegExp(`===+\\s*${name}[^=]*===+\\n([\\s\\S]*?)(?=\\n===|$)`)) || [])[1]?.trim();
    const origin = part("Etymology"), senses = (part("(?:Verb|Noun|Phrase|Adjective|Adverb|Proverb|Prepositional phrase|Interjection)") || "").split("\n").slice(1).map((line) => line.trim()).filter(Boolean).slice(0, 4);
    const link = make("a", { href: `https://en.wiktionary.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`, target: "_blank", rel: "noopener", textContent: "Wiktionary" });
    out.replaceChildren(...(origin ? [make("p", { textContent: origin.split("\n")[0].slice(0, 600) })] : []), ...senses.map((line) => make("p", { textContent: line.slice(0, 260) })), make("small", {}, "From ", link, ", CC BY-SA."));
  } catch { out.textContent = "Couldn't reach Wiktionary. Check your connection and try again."; from.disabled = false; }
}
function row(entry) {
  const open = make("button", { type: "button", className: "entry" }, make("b", { textContent: entry.show }), make("span", { textContent: entry.means }), whereSaid(entry) ? make("small", { textContent: whereSaid(entry) }) : null);
  open.setAttribute("aria-expanded", "false");
  const item = make("article", { className: "item" }, open); item.entry = entry;
  open.onclick = () => { const was = item.querySelector(".detail"); document.querySelectorAll("#list .detail").forEach((node) => { node.previousElementSibling.setAttribute("aria-expanded", "false"); node.remove(); }); if (!was) { item.append(detail(entry)); open.setAttribute("aria-expanded", "true"); } };
  return item;
}
function rank(entry, words) {
  let score = 0; const phrase = entry.key;
  for (const word of words) {
    const at = phrase.search(new RegExp(`(^|[^a-z])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`)), sense = entry.sense.search(new RegExp(`(^|[^a-z])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
    if (at < 0 && sense < 0 && !entry.subject.toLowerCase().includes(word)) return 0; score += at >= 0 ? 5 : sense >= 0 ? 3 : 1;
  }
  return score + (phrase.includes(words.join(" ")) ? 4 : 0) + (phrase.startsWith(words.join(" ")) ? 3 : 0) + (entry.marks.includes("C") ? 1.5 : 0) + (entry.origin ? .5 : 0);
}
// Words people search by that the short meanings may not use.
const ALSO = { jealous: "envy", envious: "envy", mad: "angry", furious: "angry", broke: "money", dead: "die", death: "die", dying: "die", drunk: "drink", tired: "exhausted", sleepy: "sleep", scared: "frightened", afraid: "frightened", nervous: "worried", rich: "money", liar: "lie", lying: "lie", honest: "honest", fast: "quick", quickly: "quick", easy: "easily", hard: "difficult", stupid: "clever", happy: "happiness", sad: "sadness", rare: "rarely", often: "again", love: "in love", secret: "secretly", boring: "dull", annoying: "annoy" };
function search() {
  const typed = bare($("search").value.trim()), words = typed.split(/\s+/).filter(Boolean), subject = $("subject").value, place = $("place").value;
  const pool = ENTRIES.filter((entry) => (!subject || entry.subject === subject) && (!place || entry.marks.includes(place)));
  if (words.length) {
    const scored = pool.map((entry) => [rank(entry, words), entry]), also = words.length === 1 && ALSO[words[0]];
    if (also) scored.forEach((pair) => pair[0] ||= rank(pair[1], [also]) ? 1 : 0);
    shown = scored.filter(([score]) => score).sort((a, b) => b[0] - a[0] || a[1].key.localeCompare(b[1].key)).map(([, entry]) => entry);
  } else shown = [...pool].sort((a, b) => (b.marks.includes("C") - a.marks.includes("C")) || a.key.localeCompare(b.key));
  $("list").replaceChildren(); $("list").scrollTop = 0; drawn = 0;
  if (!words.length && !subject && !place) { day ||= ENTRIES.filter((entry) => entry.origin && entry.example)[Math.floor(Date.now() / 864e5) * 37 % ENTRIES.filter((entry) => entry.origin && entry.example).length]; $("list").append(make("section", { className: "today" }, make("small", { textContent: new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) }), make("h2", { textContent: upper(day.show) }), make("p", { textContent: `${upper(day.means)}.` }), make("p", { className: "example", textContent: day.example }), make("p", { textContent: day.origin }), keepButton({ text: day.show, kind: NAMES.idiom, note: day.means, context: "" }))); }
  $("list").append(make("p", { className: "count", textContent: shown.length ? `${shown.length.toLocaleString()} ${shown.length === 1 ? "phrase" : "phrases"}${words.length ? "" : ", best known first"}` : `Nothing for “${$("search").value.trim()}”. Try one word, or what it means.` }));
  more();
}
function more() { const next = shown.slice(drawn, drawn + 60); if (!next.length) return; drawn += next.length; $("list").append(...next.map(row)); }
$("list").addEventListener("scroll", () => { if ($("list").scrollTop + $("list").clientHeight > $("list").scrollHeight - 700) more(); });
addEventListener("scroll", () => { if (view === "library" && innerWidth <= 720 && $("list").getBoundingClientRect().bottom < innerHeight + 700) more(); });
function reveal(entry) {
  $("subject").value = ""; $("place").value = ""; $("search").value = entry.show; search();
  const at = shown.indexOf(entry); if (at > 0) { shown.splice(at, 1); shown.unshift(entry); document.querySelectorAll("#list .item").forEach((node) => node.remove()); drawn = 0; more(); }
  $("list").querySelector(".entry")?.click();
}
let wait; $("search").oninput = () => { clearTimeout(wait); wait = setTimeout(search, 110); };
$("subject").append(make("option", { value: "", textContent: "Every subject" }), ...[...SUBJECTS].sort().map((name) => make("option", { value: name, textContent: name }))); $("subject").onchange = $("place").onchange = search;
$("random").onclick = () => { const pool = ENTRIES.filter((entry) => !entry.marks.match(/[LR]/) && (!$("subject").value || entry.subject === $("subject").value) && (!$("place").value || entry.marks.includes($("place").value))); if (!pool.length) return; const entry = pickOne(pool), subject = $("subject").value, place = $("place").value; reveal(entry); $("subject").value = subject; $("place").value = place; };

/* ---------- your text ---------- */
let text = load(TEXT_KEY, ""), on = { idiom: true, simile: true, sound: true, rare: false }, found = []; if (typeof text !== "string") text = "";
const markable = () => { const yours = saved.filter((item) => item.kind === "Yours" && item.text.length > 3).map((item) => ({ phrase: item.text.toLowerCase(), means: item.note || "One of yours", marks: "" })); return [...yours, ...ENTRIES.filter((entry) => !entry.marks.includes("L"))]; };
function drawText() {
  const showing = text.trim() && !$("marked").hidden, words = (text.match(/[\p{L}'’-]+/gu) || []).length;
  if (showing) {
    found = analyze(text, markable(), on); const out = document.createDocumentFragment(); let at = 0;
    found.forEach((hit, i) => { const mark = make("mark", { tabIndex: 0, textContent: hit.text }); mark.dataset.kind = hit.kind; mark.dataset.i = i; mark.classList.toggle("kept", kept(hit.text)); out.append(text.slice(at, hit.start), mark); at = hit.end; });
    out.append(text.slice(at)); $("marked").replaceChildren(out);
  } else found = [];
  $("kinds").replaceChildren(...Object.entries(KINDS).map(([kind, name]) => { const node = button(name, () => { on[kind] = !on[kind]; drawText(); }); node.dataset.kind = kind; node.setAttribute("aria-pressed", on[kind]); if (showing && on[kind]) node.append(make("b", { textContent: found.filter((hit) => hit.kind === kind).length })); return node; }));
  $("stats").textContent = !words ? "" : !showing ? `${words.toLocaleString()} words` : `${words.toLocaleString()} words. ${found.length ? "Click a mark to keep it, or select any words of your own." : "Nothing marked in this one. Select any words to keep them."}`;
  $("edit").textContent = showing ? "Change the text" : "Mark it up"; $("edit").disabled = !words;
}
const page = (marked) => { $("marked").hidden = !marked; $("source").hidden = marked; drawText(); $("tip").hidden = $("keepsel").hidden = true; };
const setText = (words) => { text = words; $("source").value = words; store(TEXT_KEY, words); page(Boolean(words.trim())); $("marked").scrollTop = 0; };
$("source").oninput = () => { text = $("source").value; store(TEXT_KEY, text); drawText(); };
$("source").onpaste = () => setTimeout(() => { if (text.trim()) page(true); });
$("edit").onclick = () => { page($("marked").hidden); if ($("marked").hidden) $("source").focus(); };
$("open").onclick = () => $("file").click();
$("file").onchange = async () => { const file = $("file").files[0]; $("file").value = ""; if (!file) return; if (file.size > 2e6) { $("stats").textContent = "That file is over 2 MB. Try a shorter one."; return; } setText((await file.text()).replace(/\r\n?/g, "\n")); };
$("text").ondragover = (event) => event.preventDefault();
$("text").ondrop = async (event) => { const file = event.dataTransfer.files[0]; if (!file) return; event.preventDefault(); if (/^text\/|^$/.test(file.type) && file.size <= 2e6) setText((await file.text()).replace(/\r\n?/g, "\n")); else $("stats").textContent = "Only text files up to 2 MB open here."; };
$("sample").onclick = () => setText("I'd been burning the candle at both ends since March, and by the time the letter came I was hanging by a thread. My sister, who has a heart of gold and a voice like gravel in a tin bucket, told me to bite the bullet and drive home.\n\nSo I hit the road at the crack of dawn. The fields were as pale as old paper. Slow silver streams slid past the window, and the radio crackled like bacon in a pan. Somewhere past the reservoir it began to rain cats and dogs, and I thought of my father, who never once beat around the bush, and who would have called the whole thing a wild goose chase.\n\nHe was standing in the doorway when I got there, quiet as a coat on a hook. \"Better late than never,\" he said.");
const sentence = (start, end) => { const from = Math.max(0, text.slice(0, start).search(/[^.!?\n]*$/)), to = text.slice(end).search(/[.!?\n]|$/) + end + 1; return text.slice(from, to).trim().slice(0, 400); };
$("marked").onclick = (event) => { const mark = event.target.closest("mark"); if (!mark || !getSelection().isCollapsed) return; const hit = found[mark.dataset.i]; toggle({ text: hit.text, kind: NAMES[hit.kind], note: hit.means || "", context: sentence(hit.start, hit.end) }); tip(mark); };
$("marked").onkeydown = (event) => { if ((event.key === "Enter" || event.key === " ") && event.target.matches("mark")) { event.preventDefault(); event.target.click(); } };
function tip(mark) {
  const hit = found[mark.dataset.i], different = hit.entry?.show && hit.entry.show !== hit.text.toLowerCase();
  $("tip").replaceChildren(make("b", { textContent: hit.means ? upper(hit.means) : NAMES[hit.kind] }), different ? make("i", { textContent: hit.entry.show }) : "", make("small", { textContent: kept(hit.text) ? "Kept. Click to remove." : "Click to keep." }));
  $("tip").hidden = false; const box = mark.getClientRects()[0], size = $("tip").getBoundingClientRect();
  $("tip").style.left = `${Math.min(innerWidth - size.width - 10, Math.max(10, box.left))}px`; $("tip").style.top = `${box.top - size.height - 8 < 10 ? box.bottom + 8 : box.top - size.height - 8}px`;
}
for (const name of ["pointerover", "focusin"]) $("marked").addEventListener(name, (event) => { const mark = event.target.closest("mark"); mark ? tip(mark) : $("tip").hidden = true; });
$("marked").addEventListener("pointerleave", () => $("tip").hidden = true); $("marked").addEventListener("scroll", () => $("tip").hidden = $("keepsel").hidden = true);
document.addEventListener("selectionchange", () => {
  const chosen = getSelection(), words = chosen.toString().trim();
  if (!words || words.length > 200 || $("marked").hidden || !$("marked").contains(chosen.anchorNode) || !$("marked").contains(chosen.focusNode)) { $("keepsel").hidden = true; return; }
  const box = chosen.getRangeAt(0).getBoundingClientRect(); $("keepsel").hidden = false; $("tip").hidden = true; $("keepsel").textContent = kept(words) ? "Kept" : "Keep this"; $("keepsel").words = words;
  $("keepsel").style.left = `${Math.min(innerWidth - 110, Math.max(10, box.left))}px`; $("keepsel").style.top = `${Math.min(innerHeight - 46, box.bottom + 8)}px`;
});
$("keepsel").onpointerdown = (event) => event.preventDefault();
$("keepsel").onclick = () => { const words = $("keepsel").words, at = text.indexOf(words); if (!kept(words)) toggle({ text: words, kind: "Yours", note: "", context: at < 0 ? "" : sentence(at, at + words.length) }); getSelection().removeAllRanges(); };

/* ---------- other languages ---------- */
const VOICE = { French: "fr", Spanish: "es", German: "de", Italian: "it", Portuguese: "pt", Dutch: "nl", Swedish: "sv", Russian: "ru", Polish: "pl", Czech: "cs", Finnish: "fi", Turkish: "tr", Greek: "el", Arabic: "ar", Hebrew: "he", Hindi: "hi", Japanese: "ja", Korean: "ko", Chinese: "zh", Vietnamese: "vi", Indonesian: "id", Swahili: "sw", Irish: "ga", Welsh: "cy" };
const voices = () => ("speechSynthesis" in window ? speechSynthesis.getVoices() : []);
function say(item, from) { const code = VOICE[item.language], voice = voices().find((one) => one.lang.toLowerCase().startsWith(code)); if (!voice) { from.textContent = `No ${item.language} voice on this device`; return; } speechSynthesis.cancel(); const words = new SpeechSynthesisUtterance(item.phrase); words.voice = voice; words.lang = voice.lang; words.rate = .9; speechSynthesis.speak(words); }
function drawWorld() {
  const words = bare($("worldsearch").value.trim()).split(/\s+/).filter(Boolean), language = $("language").value, items = ABROAD.filter((item) => (!language || item.language === language) && words.every((word) => item.key.includes(word)));
  $("worldlist").replaceChildren(...items.map((item) => {
    const phrase = make("h3", { textContent: item.phrase, lang: VOICE[item.language] }); if (/Arabic|Hebrew/.test(item.language)) phrase.dir = "rtl";
    const english = BY_PHRASE.get(item.english);
    return make("article", { className: "foreign" }, make("small", { textContent: item.language }), phrase, item.reading ? make("p", { className: "reading", textContent: item.reading }) : null, make("p", { className: "literal", textContent: `“${upper(item.literal)}”` }), make("p", { textContent: `${upper(item.means)}.` }),
      make("p", { className: "row" }, keepButton({ text: item.phrase, kind: `Idiom, ${item.language}`, note: `“${item.literal}”: ${item.means}`, context: "" }), button("Hear it", (event) => say(item, event.target)), english ? button(english.show, () => { go("library"); reveal(english); }, { title: "In English" }) : null));
  }));
  if (!items.length) $("worldlist").append(make("p", { className: "count", textContent: "Nothing matches." }));
}
const LANGUAGES = [...new Set(ABROAD.map((item) => item.language))].sort();
$("language").append(make("option", { value: "", textContent: "Every language" }), ...LANGUAGES.map((name) => make("option", { value: name, textContent: name }))); $("language").onchange = $("worldsearch").oninput = drawWorld; voices();

/* ---------- quiz: missed questions come back sooner, known ones later ---------- */
let quiz = load(QUIZ_KEY, null); if (!quiz || typeof quiz.boxes !== "object") quiz = { boxes: {}, right: 0, asked: 0, best: 0 };
let run = 0, asked = null, recent = [];
function fillFrom() { const was = $("quizfrom").value, world = $("quizkind").value === "world"; $("quizfrom").replaceChildren(...(world ? [["", "Every language"], ...LANGUAGES.map((name) => [name, name])] : [["", "Well known"], ["*", "The whole library"], ["mine", "Your collection"], ...[...SUBJECTS].sort().map((name) => [name, name])]).map(([value, textContent]) => make("option", { value, textContent }))); $("quizfrom").value = [...$("quizfrom").options].some((option) => option.value === was) ? was : ""; }
function pool() {
  const from = $("quizfrom").value;
  if ($("quizkind").value === "world") return ABROAD.filter((item) => !from || item.language === from).map((item) => ({ ask: item.phrase, item, answer: item.means, key: item.phrase, like: item.language }));
  const plainOnes = ENTRIES.filter((entry) => !/[LR]/.test(entry.marks)), mine = new Set(saved.map((item) => bare(item.text)));
  return plainOnes.filter((entry) => from === "" ? entry.marks.includes("C") : from === "*" ? true : from === "mine" ? mine.has(entry.key) : entry.subject === from).map((entry) => ({ ask: entry.show, entry, answer: entry.means, key: entry.phrase, like: entry.subject }));
}
function choose(items) {
  const now = Date.now(), fresh = items.filter((item) => !recent.includes(item.key)), from = fresh.length ? fresh : items, due = from.filter((item) => quiz.boxes[item.key] && quiz.boxes[item.key][1] <= now), unseen = from.filter((item) => !quiz.boxes[item.key]);
  const picked = pickOne(due.length && (Math.random() < .6 || !unseen.length) ? due : unseen.length ? unseen : from); recent = [...recent, picked.key].slice(-Math.min(12, Math.floor(items.length / 2))); return picked;
}
const HOURS = [0, .05, 8, 48, 168, 720];
function answered(item, right) {
  const level = right ? Math.min(5, (quiz.boxes[item.key]?.[0] || 1) + 1) : 1; quiz.boxes[item.key] = [level, Date.now() + HOURS[level] * 36e5]; quiz.asked++; if (right) { quiz.right++; run++; quiz.best = Math.max(quiz.best, run); } else run = 0;
  store(QUIZ_KEY, quiz); drawScore();
}
const drawScore = () => { $("score").textContent = quiz.asked ? `${run} in a row, best ${quiz.best}. ${Math.round(quiz.right / quiz.asked * 100)}% of ${quiz.asked}.` : ""; };
function ask() {
  const kind = $("quizkind").value, items = pool(); drawScore();
  if (items.length < (kind === "finish" ? 1 : 4)) { $("question").replaceChildren(make("p", { className: "count", textContent: $("quizfrom").value === "mine" ? "Keep at least four idioms from the library first, then they show up here." : "Not enough phrases here for a quiz." })); return; }
  const item = asked = choose(items), box = make("div", { className: "ask" }), after = make("div", { className: "after" });
  after.setAttribute("role", "status");
  const done = (right, note) => {
    if (asked !== item || item.done) return; item.done = true; answered(item, right);
    const entry = item.entry; after.replaceChildren(make("p", {}, make("b", { textContent: right ? "Right. " : "No. " }), note), entry?.example ? make("p", { className: "example", textContent: entry.example }) : "", entry?.origin ? make("p", { textContent: entry.origin }) : "", make("p", { className: "row" }, button("Next", ask, { className: "next" }), keepButton(entry ? { text: entry.show, kind: NAMES.idiom, note: entry.means, context: "" } : { text: item.item.phrase, kind: `Idiom, ${item.item.language}`, note: `“${item.item.literal}”: ${item.item.means}`, context: "" })));
    after.querySelector(".next").focus({ preventScroll: true }); after.scrollIntoView({ block: "nearest" });
  };
  if (kind === "finish") {
    const words = item.ask.split(" "), usable = words.map((word, i) => [word.replace(/[^\p{L}'-]/gu, ""), i]).filter(([word]) => word.length > 2 && !SMALL.has(word.toLowerCase()) && !/^(one's|someone|their|your|you|oneself)$/.test(word)), [missing, at] = usable.length ? usable.at(-1) : [words.at(-1), words.length - 1];
    const field = make("input", { autocomplete: "off", spellcheck: false, ariaLabel: "The missing word" }); field.setAttribute("autocapitalize", "none"); field.style.width = `${Math.max(4, missing.length) + 2}ch`;
    const form = make("form", {}, make("h2", {}, `${words.slice(0, at).join(" ")} `, field, ` ${words[at].slice(missing.length)}${words.slice(at + 1).join(" ")}`), make("p", { textContent: upper(item.answer) }), make("p", { className: "row" }, make("button", { textContent: "Check" }), button("First letter", () => { if (!item.done) { field.value = missing[0]; field.focus(); } }), button("Show me", () => done(false, `It's “${item.ask}”.`))));
    form.onsubmit = (event) => { event.preventDefault(); if (item.done || !field.value.trim()) return; const given = bare(field.value.trim()), right = given === bare(missing) || given.replace(/our$/, "or") === bare(missing); field.value = missing; field.readOnly = true; done(right, `“${upper(item.ask)}”.`); };
    box.append(form); $("question").replaceChildren(box, after); field.focus({ preventScroll: true }); return;
  }
  const other = shuffle(items.length > 40 || kind === "world" ? items : [...items, ...pool.call(null)]), swap = kind === "which", seen = new Set([item.answer, item.ask]), wrong = [];
  const all = kind === "world" ? ABROAD.map((one) => ({ ask: one.phrase, answer: one.means })) : ENTRIES.filter((entry) => entry.marks.includes("C") && !/[LR]/.test(entry.marks)).map((entry) => ({ ask: entry.show, answer: entry.means, near: entry.subject === item.like }));
  const close = item.entry ? new Set(alike(item.entry).map((entry) => entry.means)) : new Set();
  for (const one of [...other, ...shuffle(all)]) { if (wrong.length === 3) break; const label = swap ? one.ask : one.answer; if (seen.has(label) || close.has(one.answer) || one.answer === item.answer) continue; seen.add(label); wrong.push(one); }
  const right = swap ? item.ask : item.answer, options = shuffle([right, ...wrong.map((one) => swap ? one.ask : one.answer)]);
  box.append(make("h2", { textContent: swap ? upper(item.answer) : item.ask, lang: item.item ? VOICE[item.item.language] : "en" }), item.item ? make("p", { textContent: `${item.item.language}. ${item.item.reading ? `${item.item.reading}. ` : ""}Word for word: “${item.item.literal}”` }) : "",
    make("div", { className: "options" }, ...options.map((label, i) => { const node = button(upper(label), () => { if (item.done) return; box.querySelectorAll(".options button").forEach((one) => { one.disabled = true; if (one.value === right) one.classList.add("right"); }); if (label !== right) node.classList.add("wrong"); done(label === right, label === right ? "" : `It's “${right}”.`); }); node.value = label; node.dataset.n = i + 1; return node; })));
  $("question").replaceChildren(box, after);
}
$("quizkind").onchange = () => { fillFrom(); ask(); }; $("quizfrom").onchange = ask;

/* ---------- moving between views ---------- */
let view = null;
function go(next) {
  if (next === view) return; view = next; store(VIEW_KEY, next); $("tip").hidden = $("keepsel").hidden = true;
  for (const node of document.querySelectorAll("nav button")) { const here = node.dataset.view === next; node.setAttribute("aria-current", here); $(node.dataset.view).hidden = !here; }
  if (next === "library" && !$("list").children.length) search(); if (next === "world" && !$("worldlist").children.length) drawWorld(); if (next === "text") drawText(); if (next === "quiz" && !$("question").children.length) ask();
}
document.querySelectorAll("nav button").forEach((node) => node.onclick = () => go(node.dataset.view));
addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.target.matches("input, textarea, select, [contenteditable]")) return;
  if (event.key === "/" && (view === "library" || view === "world")) { event.preventDefault(); $(view === "library" ? "search" : "worldsearch").focus(); }
  if (view === "quiz" && /^[1-4]$/.test(event.key)) $("question").querySelector(`.options [data-n="${event.key}"]:not(:disabled)`)?.click();
});
$("source").value = text; $("marked").hidden = !text.trim(); $("source").hidden = Boolean(text.trim()); fillFrom(); drawSaved();
{ const last = load(VIEW_KEY, null); go(["library", "text", "world", "quiz"].includes(last) ? last : text.trim() ? "text" : "library"); }
