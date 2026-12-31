const $ = (id) => document.getElementById(id);
const USER_KEY = "owentools2.poetry.user.v3", MARK_KEY = "owentools2.poetry.marked", SIZE_KEY = "owentools2.poetry.size";
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* full or blocked */ } };
const slug = (text) => text.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

const FROST = [
  ["The Road Not Taken", "Two roads diverged in a yellow wood,\nAnd sorry I could not travel both\nAnd be one traveler, long I stood\nAnd looked down one as far as I could\nTo where it bent in the undergrowth;\n\nThen took the other, as just as fair,\nAnd having perhaps the better claim,\nBecause it was grassy and wanted wear;\nThough as for that the passing there\nHad worn them really about the same,\n\nAnd both that morning equally lay\nIn leaves no step had trodden black.\nOh, I kept the first for another day!\nYet knowing how way leads on to way,\nI doubted if I should ever come back.\n\nI shall be telling this with a sigh\nSomewhere ages and ages hence:\nTwo roads diverged in a wood, and I—\nI took the one less traveled by,\nAnd that has made all the difference."],
  ["Fire and Ice", "Some say the world will end in fire,\nSome say in ice.\nFrom what I’ve tasted of desire\nI hold with those who favor fire.\nBut if it had to perish twice,\nI think I know enough of hate\nTo say that for destruction ice\nIs also great\nAnd would suffice."],
  ["Nothing Gold Can Stay", "Nature’s first green is gold,\nHer hardest hue to hold.\nHer early leaf’s a flower;\nBut only so an hour.\nThen leaf subsides to leaf.\nSo Eden sank to grief,\nSo dawn goes down to day.\nNothing gold can stay."],
  ["Stopping by Woods on a Snowy Evening", "Whose woods these are I think I know.\nHis house is in the village though;\nHe will not see me stopping here\nTo watch his woods fill up with snow.\n\nMy little horse must think it queer\nTo stop without a farmhouse near\nBetween the woods and frozen lake\nThe darkest evening of the year.\n\nHe gives his harness bells a shake\nTo ask if there is some mistake.\nThe only other sound’s the sweep\nOf easy wind and downy flake.\n\nThe woods are lovely, dark and deep,\nBut I have promises to keep,\nAnd miles to go before I sleep,\nAnd miles to go before I sleep."],
].map(([title, text]) => ({ title, author: "Robert Frost", text, source: "Public domain" }));

let mine = read(USER_KEY, []), marked = new Set(read(MARK_KEY, [])), bundled = [], shown = [], open = null, onlyMarked = false, onlyOriginal = false;
let poets = {}, mode = "poems", reading = null, view = read("owentools2.poetry.view", "both");
let size = read(SIZE_KEY, 1.32);

const all = () => [...mine, ...bundled];
function key(poem) { return poem.key ||= `${slug(poem.author || "unknown")}/${slug(poem.english || poem.title || "") || "untitled"}`; }
const make = (tag, props = {}, ...kids) => { const node = Object.assign(document.createElement(tag), props); node.append(...kids.flat(3).filter((kid) => kid != null && kid !== "")); return node; };
const poetOf = (poem) => poets[poem.author], nameOf = (poem) => poetOf(poem)?.name || poem.author;
const plain = (words) => words.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[‘’ʻ]/g, "'");
function prepare(poems) {
  for (const poem of poems) {
    poem.text ||= (poem.lines || []).join("\n");
    poem.count = poem.text.split("\n").filter((line) => line.trim()).length;
    poem.find = plain(`${poem.title}\n${poem.english || ""}\n${poem.author} ${nameOf(poem)}\n${poem.text}\n${poem.original || ""}`);
  }
  return poems;
}

function authors() {
  const names = new Map(), places = new Map(), chosen = $("author").value, from = $("place").value;
  for (const poem of all()) { const place = poetOf(poem)?.place || "Elsewhere"; places.set(place, (places.get(place) || 0) + 1); if (!from || place === from) names.set(poem.author, (names.get(poem.author) || 0) + 1); }
  $("place").replaceChildren(new Option("Everywhere", ""), ...[...places].sort((a, b) => a[0].localeCompare(b[0])).map(([place, count]) => new Option(`${place} (${count})`, place))); $("place").value = from;
  $("author").replaceChildren(new Option("Every poet", ""), ...[...names].map(([name, count]) => [name, poets[name]?.name || name, count]).sort((a, b) => a[1].localeCompare(b[1])).map(([name, called, count]) => new Option(`${called} (${count})`, name)));
  $("author").value = names.has(chosen) ? chosen : "";
}
const years = (poet) => poet?.years || "", face = (poet, className = "") => poet?.image ? make("img", { className, src: poet.image, alt: "", loading: "lazy", referrerPolicy: "no-referrer", onerror() { this.replaceWith(make("i", { className: "blankface " + className, textContent: (poet.name || "?")[0] })); } }) : make("i", { className: "blankface " + className, textContent: (poet?.name || "?")[0] });

function list() {
  const words = plain($("search").value.trim()), author = $("author").value, sort = $("sort").value, place = $("place").value;
  if (mode === "poets") {
    const count = new Map(); for (const poem of all()) count.set(poem.author, (count.get(poem.author) || 0) + 1);
    const when = (name) => poets[name]?.when ?? 9999, called = (name) => poets[name]?.name || name;
    const names = [...count.keys()].filter((name) => (!author || name === author) && (!place || (poets[name]?.place || "Elsewhere") === place) && (!words || plain(`${called(name)} ${poets[name]?.place || ""} ${poets[name]?.who || ""} ${poets[name]?.movement || ""} ${poets[name]?.politics || ""}`).includes(words))).sort((a, b) => sort === "old" ? when(a) - when(b) : called(a).localeCompare(called(b)));
    $("count").textContent = `${names.length} poet${names.length === 1 ? "" : "s"}`;
    $("list").replaceChildren(...names.map((name) => { const poet = poets[name] || { name }, link = make("a", { href: "#poet/" + slug(name) }, face(poet), make("span", {}, make("b", { textContent: poet.name || name }), make("small", { textContent: [poet.place, years(poet), `${count.get(name)} here`].filter(Boolean).join(", ") }))); link.poet = name; if (reading === name) link.setAttribute("aria-current", "true"); return make("li", { className: "person" }, link); }));
    if (!names.length) $("list").innerHTML = '<li class="none">No poet matches.</li>'; return;
  }
  shown = all().filter((poem) => (!author || poem.author === author) && (!place || (poetOf(poem)?.place || "Elsewhere") === place) && (!words || poem.find.includes(words)) && (!onlyMarked || marked.has(key(poem))) && (!onlyOriginal || poem.original));
  const byTitle = (a, b) => a.title.localeCompare(b.title, "en", { ignorePunctuation: true, numeric: true });
  shown.sort(sort === "title" ? byTitle : sort === "short" ? (a, b) => a.count - b.count : sort === "old" ? (a, b) => (poetOf(a)?.when ?? 9999) - (poetOf(b)?.when ?? 9999) || byTitle(a, b) : sort === "added" ? (a, b) => (b.added || "").localeCompare(a.added || "") : (a, b) => nameOf(a).localeCompare(nameOf(b)) || byTitle(a, b));
  $("count").textContent = `${shown.length} poem${shown.length === 1 ? "" : "s"}`;
  $("list").replaceChildren(...shown.map((poem) => {
    const link = make("a", { href: "#" + key(poem) }, make("b", { textContent: poem.english || poem.title }), make("small", { textContent: `${nameOf(poem)}${poem.language ? `, ${poem.language}` : ""}, ${poem.count} line${poem.count === 1 ? "" : "s"}` })); link.poem = poem;
    if (poem === open && !reading) link.setAttribute("aria-current", "true"); return make("li", {}, link);
  }));
  if (!shown.length) $("list").innerHTML = `<li class="none">${onlyMarked && !marked.size ? "Nothing bookmarked yet." : "No poem matches."}</li>`;
}

function verse(text, lang) {
  let number = 0;
  return make("div", { className: "verse", lang: lang || "", dir: lang ? "auto" : "" }, text.split(/\r?\n/).map((line) => {
    const p = document.createElement("p"), indent = line.match(/^\s*/)[0].replace(/\t/g, "    ").length;
    p.textContent = line.trim(); if (indent) p.style.marginLeft = `${Math.min(indent, 24) * .3}em`;
    if (line.trim() && ++number % 10 === 0) p.dataset.n = number;
    return p;
  }));
}
function show(poem, scroll) {
  open = poem; reading = null; $("leaf").hidden = false; $("poet").hidden = true;
  const poet = poetOf(poem);
  $("title").textContent = poem.english || poem.title; $("title").lang = "";
  $("by").replaceChildren(make("button", { type: "button", textContent: nameOf(poem), title: "About the poet", onclick: () => goPoet(poem.author) }));
  $("note").replaceChildren(...[poem.english && poem.english !== poem.title ? make("span", { textContent: poem.title, lang: poem.lang || "", dir: "auto" }) : null, poem.note ? make("span", { textContent: poem.note }) : null].filter(Boolean)); $("note").hidden = !$("note").childNodes.length;
  const two = poem.original && view === "both"; $("leaf").classList.toggle("two", !!two);
  $("lines").replaceChildren(...(poem.original ? view === "original" ? [verse(poem.original, poem.lang)] : two ? [verse(poem.original, poem.lang), verse(poem.text)] : [verse(poem.text)] : [verse(poem.text)]));
  $("view").hidden = !poem.original; $("view").textContent = { both: "Side by side", english: "English only", original: "Original only" }[view];
  $("source").textContent = poem.added ? `Added ${new Date(poem.added).toLocaleDateString()}` : [poem.year, poem.by ? `Translated by ${poem.by}` : "", poem.source || (poem.original ? "Translated for this page" : "PoetryDB, public domain")].filter(Boolean).join(". ");
  $("about").replaceChildren(...(poet ? [make("button", { type: "button", onclick: () => goPoet(poem.author) }, face(poet), make("span", {}, make("b", { textContent: poet.name }), make("small", { textContent: [years(poet), poet.place].filter(Boolean).join(", ") }), make("em", { textContent: poet.short || "" })))] : []));
  $("delete").hidden = !mine.includes(poem);
  document.title = `${poem.english || poem.title}, ${nameOf(poem)}`;
  const isMarked = marked.has(key(poem));
  $("mark").hidden = false; $("mark").setAttribute("aria-pressed", isMarked); $("mark").textContent = isMarked ? "Bookmarked" : "Bookmark"; $("ribbon").hidden = !isMarked;
  $("page").scrollTop = 0; current((link) => link.poem === poem, scroll);
}
function current(test, scroll) { for (const link of $("list").querySelectorAll("a")) { const is = test(link); if (is) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current"); if (is && scroll) link.scrollIntoView({ block: "center" }); } }
function showPoet(name, scroll) {
  const poet = poets[name] || { name }, theirs = all().filter((poem) => poem.author === name).sort((a, b) => a.title.localeCompare(b.title, "en", { numeric: true })); reading = name; $("leaf").hidden = true; $("poet").hidden = false; $("ribbon").hidden = $("view").hidden = $("mark").hidden = $("delete").hidden = true;
  const facts = [["Born", poet.born], ["Died", poet.died], ["From", poet.country], ["Wrote in", poet.languages], ["Also", poet.jobs], ["Movement", poet.movement], ["Religion", poet.religion]].filter(([, value]) => value);
  $("poet").replaceChildren(make("div", { className: "top" }, face(poet, "portrait"), make("div", {}, make("h2", { textContent: poet.name || name }), make("p", { className: "years", textContent: [years(poet), poet.who].filter(Boolean).join(". ") }), facts.length ? make("dl", {}, facts.map(([label, value]) => [make("dt", { textContent: label }), make("dd", { textContent: value })])) : null)),
    ...(poet.bio ? [make("p", { className: "bio", textContent: poet.bio })] : [make("p", { className: "bio", textContent: name === "Anonymous" ? "Nobody knows who wrote these." : /Anonymous/.test(name) ? "Nobody knows who wrote this." : "Nothing reliable is recorded about this poet beyond the poems." })]),
    ...(poet.politics ? [make("h3", { textContent: "Politics" }), make("p", { className: "bio", textContent: poet.politics })] : []),
    make("h3", { textContent: theirs.length === 1 ? "Here" : `${theirs.length} poems here` }), make("ul", { className: "theirs" }, theirs.map((poem) => make("li", {}, make("a", { href: "#" + key(poem), textContent: poem.english || poem.title, onclick: (event) => { event.preventDefault(); if (mode === "poems") { $("search").value = ""; $("place").value = ""; authors(); $("author").value = name; list(); } go(poem); } })))),
    ...(poet.link ? [make("p", { className: "credit" }, "Facts and picture from ", make("a", { href: poet.link, target: "_blank", rel: "noopener", textContent: "Wikipedia" }), " and Wikidata, CC BY-SA.")] : []));
  document.title = poet.name || name; $("page").scrollTop = 0; current((link) => link.poet === name, scroll);
}
const goPoet = (name) => { history.replaceState(null, "", "#poet/" + slug(name)); document.body.classList.add("reading"); showPoet(name, true); };
const go = (poem, scroll = true) => { if (!poem) return; history.replaceState(null, "", "#" + key(poem)); document.body.classList.add("reading"); show(poem, scroll); };
const step = (by) => { if (mode === "poets" || reading) { const links = [...$("list").querySelectorAll(mode === "poets" ? "a" : "nothing")], at = links.findIndex((link) => link.poet === reading); if (links.length) return goPoet(links[(at + by + links.length) % links.length].poet); } const at = shown.indexOf(open); if (shown.length) go(shown[(at + by + shown.length) % shown.length]); };
function tab(to) { mode = to; $("tab-poems").setAttribute("aria-pressed", to === "poems"); $("tab-poets").setAttribute("aria-pressed", to === "poets"); $("search").placeholder = to === "poets" ? "Name, country, movement, politics" : "Title, poet or a line you remember"; $("search").value = ""; $("only-marked").hidden = $("only-original").hidden = to === "poets"; list(); $("list").scrollTop = 0; }
$("tab-poems").onclick = () => tab("poems"); $("tab-poets").onclick = () => tab("poets");

$("list").onclick = (event) => { const link = event.target.closest("a"); if (link && !event.ctrlKey) { event.preventDefault(); if (link.poet) { history.replaceState(null, "", link.getAttribute("href")); document.body.classList.add("reading"); showPoet(link.poet); } else go(link.poem, false); } };
for (const id of ["search", "author", "sort"]) $(id).addEventListener("input", list); $("place").addEventListener("input", () => { authors(); list(); });
$("only-original").onclick = () => { onlyOriginal = !onlyOriginal; $("only-original").setAttribute("aria-pressed", onlyOriginal); list(); };
$("view").onclick = () => { view = { both: "english", english: "original", original: "both" }[view]; write("owentools2.poetry.view", view); show(open); };
$("only-marked").onclick = () => { onlyMarked = !onlyMarked; $("only-marked").setAttribute("aria-pressed", onlyMarked); list(); };
$("random").onclick = () => { if (mode === "poets") { const links = $("list").querySelectorAll("a"); if (links.length) goPoet(links[Math.floor(Math.random() * links.length)].poet); return; } const pool = shown.filter((poem) => poem !== open); go((pool.length ? pool : all())[Math.floor(Math.random() * (pool.length || all().length))]); };
$("prev").onclick = () => step(-1); $("next").onclick = () => step(1);
$("back").onclick = () => document.body.classList.remove("reading");
$("mark").onclick = () => { const id = key(open); marked.has(id) ? marked.delete(id) : marked.add(id); write(MARK_KEY, [...marked]); const top = $("page").scrollTop; show(open); $("page").scrollTop = top; if (onlyMarked) list(); };
const resize = (by) => { size = Math.min(2.1, Math.max(1, size + by)); write(SIZE_KEY, size); document.documentElement.style.setProperty("--size", size + "rem"); };
$("smaller").onclick = () => resize(-.12); $("bigger").onclick = () => resize(.12); resize(0);
addEventListener("keydown", (event) => { if (/INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || $("add").open || event.ctrlKey || event.altKey) return; if (event.key === "ArrowLeft") step(-1); if (event.key === "ArrowRight") step(1); });
const poetAt = (hash) => hash.startsWith("#poet/") && Object.keys(poets).find((name) => "#poet/" + slug(name) === hash);
addEventListener("hashchange", () => { const name = poetAt(location.hash); if (name) { if (name !== reading) goPoet(name); return; } const poem = all().find((entry) => "#" + key(entry) === location.hash); if (poem && poem !== open) go(poem); });

$("add-open").onclick = () => { $("add-note").textContent = ""; $("add").showModal(); };
$("new-file").onchange = async (event) => { const file = event.target.files[0]; if (!file) return; $("new-text").value = await file.text(); $("new-title").value ||= file.name.replace(/\.\w+$/, ""); };
$("save").onclick = () => {
  const text = $("new-text").value.trim();
  if (!text) { $("add-note").textContent = "The poem itself is still empty."; return; }
  const [poem] = prepare([{ id: crypto.randomUUID?.() || String(Date.now()), title: $("new-title").value.trim() || "Untitled", author: $("new-author").value.trim() || "Unknown", text, added: new Date().toISOString() }]);
  while (all().some((other) => key(other) === key(poem))) poem.key = `${key(poem)}-${mine.length + 1}`;
  mine.unshift(poem); keep(); $("add").close(); for (const id of ["new-title", "new-author", "new-text", "new-file"]) $(id).value = "";
  if (mode === "poets") tab("poems"); $("search").value = ""; $("place").value = ""; authors(); $("author").value = ""; list(); go(poem);
};
const keep = () => write(USER_KEY, mine.map(({ find, count, original, ...poem }) => poem));
$("delete").onclick = () => { if (!confirm(`Delete "${open.title}"?`)) return; mine = mine.filter((poem) => poem !== open); keep(); authors(); list(); go(shown[0] || all()[0]); };
$("export").onclick = () => { const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([JSON.stringify(all().map(({ title, author, text }) => ({ title, author, text })), null, 2)], { type: "application/json" })); link.download = "poetry-archive.json"; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000); };

async function start() {
  let note = ""; const get = async (file) => { const answer = await fetch(file); if (!answer.ok) throw 0; return answer.json(); };
  const [first, world, people] = await Promise.all(["poems-500.json", "world.json?v=20261230", "poets.json?v=20261230"].map((file) => get(file).catch(() => null)));
  if (!first || !world) note = "The main collection needs the site running. ";
  poets = people || {}; prepare(mine);
  bundled = prepare([...(first || []), ...FROST, ...(world || []).map(([title, author, text, source, by, more, lang, language, original, english, year]) => ({ title, author, text, source, by, note: more, lang, language, original, english, year }))]);
  const used = new Set(); for (const poem of bundled) { let k = key(poem), n = 1; while (used.has(k)) k = `${poem.key}-${++n}`; poem.key = k; used.add(k); }
  authors(); list(); if (note) $("count").textContent = note + $("count").textContent;
  const name = poetAt(location.hash), asked = all().find((poem) => "#" + key(poem) === location.hash);
  if (name) goPoet(name); else if (asked) go(asked); else show(bundled.find((poem) => poem.title === "靜夜思") || bundled[0], true);
}
start();
