const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const node = Object.assign(document.createElement(tag), props); node.append(...kids.flat().filter((kid) => kid != null)); return node; };
const plain = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’'.]/g, "").toLowerCase();
const PIC = "https://upload.wikimedia.org/wikipedia/";
const NOTES = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"], MINOR = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"];
const LABELS = ["#d43a2c", "#1f5a8c", "#24704f", "#a8551a", "#6b2f7d", "#b8860f"];
const q = encodeURIComponent;
let songs = [], names = {}, artists = null, notes = {}, themes = [], first = 1946, last = 2026, from = 1946, to = 2026, theme = "", found = [], shown = 0, showing = 0;

const keyName = (song) => (song.key < 0 ? "" : `${(song.mode === 0 ? MINOR : NOTES)[song.key]} ${song.mode === 0 ? "minor" : "major"}`);
const nameOf = (id) => names[id] ?? id;
const ot = (number) => { const t = number % 100; return number + (t > 10 && t < 14 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[number % 10] ?? "th"); };
const inYears = (song) => song.charts.some(([year]) => year >= from && year <= to);

/** Everything but the years, so the bars can show where the rest is. */
function matches(skipTheme) {
  const words = plain($("search").value.trim()).split(/\s+/).filter(Boolean), key = $("key").value, [low, high] = $("tempo").value.split("-").map(Number), time = $("time").value;
  return songs.filter((song) => (skipTheme || !theme || song.themes.includes(theme)) && (!key || `${song.key}.${song.mode}` === key) && (!high || (song.tempo >= low && song.tempo <= high)) && (!time || song.time === time) && words.every((word) => song.find.includes(word)));
}
function draw() {
  const all = matches(true), hits = theme ? all.filter((song) => song.themes.includes(theme)) : all;
  const perYear = new Map(), perTheme = new Map();
  for (const song of hits) for (const [year] of song.charts) perYear.set(year, (perYear.get(year) ?? 0) + 1);
  for (const song of all) if (inYears(song)) for (const one of song.themes) perTheme.set(one, (perTheme.get(one) ?? 0) + 1);
  const top = Math.max(1, ...perYear.values());
  for (const bar of $("bars").children) { const n = perYear.get(+bar.dataset.year) ?? 0; bar.style.setProperty("--h", `${(100 * n) / top}%`); bar.className = +bar.dataset.year >= from && +bar.dataset.year <= to ? "in" : ""; bar.title = `${bar.dataset.year}: ${n} ${n === 1 ? "song" : "songs"}`; }
  for (const button of $("themes").children) { const n = perTheme.get(button.value) ?? 0; button.lastChild.textContent = n; button.classList.toggle("zero", !n); button.setAttribute("aria-pressed", button.value === theme); }
  for (const button of $("decades").children) button.setAttribute("aria-pressed", from === Math.max(first, +button.value) && to === Math.min(last, +button.value + 9));
  const at = (song) => song.charts.find(([year]) => year >= from && year <= to) ?? song.charts[0];
  found = hits.filter(inYears).sort((a, b) => { const [ya, na] = at(a), [yb, nb] = at(b); return from === to ? na - nb : na - nb || ya - yb; });
  if (from !== to && !theme && !$("search").value) found.sort((a, b) => at(a)[1] - at(b)[1] || at(b)[0] - at(a)[0]);
  const span = from === to ? from : `${from} to ${to}`;
  $("count").textContent = `${found.length.toLocaleString("en-US")} ${found.length === 1 ? "song" : "songs"}${theme ? `, ${theme.toLowerCase()}` : ""}, ${span}${from === to ? "" : ". Highest places first"}`;
  $("strips").replaceChildren(); shown = 0; more();
  document.querySelector("main").scrollTop = 0;
  if (!found.length) $("strips").append(el("p", { className: "empty", textContent: "No song fits all of that. Clear one of the choices." }));
}
function more() {
  const upTo = Math.min(shown + 90, found.length), part = document.createDocumentFragment();
  for (; shown < upTo; shown += 1) {
    const song = found[shown], [year, place] = song.charts.find(([y]) => y >= from && y <= to) ?? song.charts[0];
    const strip = el("button", { type: "button", className: "strip" }, el("b", { textContent: song.title }), el("span", { textContent: song.artist }), el("small", {}, el("i", { textContent: `${year}, no. ${place}`, style: "font-style:normal" }), el("i", { textContent: [keyName(song).replace(" major", "").replace(" minor", "m"), song.tempo || ""].filter(Boolean).join(", "), style: "font-style:normal" })));
    strip.song = song; if (song.id === showing) strip.setAttribute("aria-current", "true");
    strip.addEventListener("click", () => showSong(song, true));
    part.append(strip);
  }
  $("strips").append(part);
}

/* Sound: a click at the song's tempo, and its home chord. */
let audio, ticking = 0;
const sound = () => { audio ??= new AudioContext(); audio.resume(); return audio; };
function note(freq, at, length, loud, type = "triangle") { const osc = audio.createOscillator(), gain = audio.createGain(); osc.type = type; osc.frequency.value = freq; gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(loud, at + 0.01); gain.gain.exponentialRampToValueAtTime(0.0008, at + length); osc.connect(gain).connect(audio.destination); osc.start(at); osc.stop(at + length + 0.05); }
function stopTick() { clearInterval(ticking); ticking = 0; document.querySelector(".disc")?.classList.remove("spin"); const button = $("tick"); if (button) button.textContent = "Click along"; }
function tick(song, button) {
  if (ticking) { stopTick(); return; }
  sound(); const gap = 60 / song.tempo, bar = parseInt(song.time, 10) || 4; let next = audio.currentTime + 0.06, beat = 0;
  const run = () => { while (next < audio.currentTime + 0.25) { note(beat % bar ? 900 : 1350, next, 0.05, 0.16, "square"); next += gap; beat += 1; } };
  run(); ticking = setInterval(run, 80); button.textContent = "Stop"; document.querySelector(".disc")?.classList.add("spin");
}
function chord(song) { sound(); const root = 130.81 * 2 ** (song.key / 12), now = audio.currentTime + 0.03; [0, song.mode === 0 ? 3 : 4, 7, 12].forEach((step, i) => note(root * 2 ** (step / 12), now + i * 0.14, 2.2, 0.13)); }

const SOURCE = { s: "from the sheet music, as given on Wikipedia", m: "worked out by musicians for McGill University", a: "measured from the recording by software, which can be a relative key or half or double the tempo out" };
function sourceLine(song) {
  const groups = new Map();
  ["key", "tempo", "time"].forEach((what, i) => { const from = song.src[i]; if (SOURCE[from]) groups.set(from, [...(groups.get(from) ?? []), what]); });
  const lines = [...groups].map(([from, what]) => `${what.join(what.length > 2 ? ", " : " and ")} ${SOURCE[from]}`);
  return lines.length ? `${lines.join("; ")}.`.replace(/^./, (c) => c.toUpperCase()) : "";
}
const loadNotes = (song) => { const decade = Math.floor(song.charts[0][0] / 10) * 10; return (notes[decade] ??= fetch(`notes-${decade}.json?v=1`).then((reply) => reply.json()).catch(() => { delete notes[decade]; return {}; })); };
const backButton = () => { const button = el("button", { type: "button", id: "back", textContent: "Back to the songs" }); button.addEventListener("click", () => { stopTick(); $("song").classList.remove("is-open"); }); return button; };
const row = (song, side) => { const button = el("button", { type: "button" }, song.title, el("span", { textContent: side })); button.addEventListener("click", () => showSong(song, true)); return el("li", {}, button); };
function pickTheme(name) { theme = theme === name ? "" : name; draw(); $("themes").querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "center" }); }

async function showSong(song, open) {
  stopTick(); showing = song.id;
  for (const strip of $("strips").children) strip.toggleAttribute("aria-current", false), strip.song === song && strip.setAttribute("aria-current", "true");
  const label = el("div", {}, el("b", { textContent: song.title }), el("small", { textContent: song.artist })), disc = el("div", { className: "disc" }, label);
  disc.style.setProperty("--label", LABELS[song.id % LABELS.length]);
  const by = el("p", { className: "by" });
  // Turn each credited artist inside the billing into a link.
  let rest = song.artist;
  for (const id of song.artists) { const name = nameOf(id), at = rest.indexOf(name); if (at < 0) continue; const button = el("button", { type: "button", textContent: name }); button.addEventListener("click", () => showArtist(id, true)); by.append(rest.slice(0, at), button); rest = rest.slice(at + name.length); }
  by.append(rest);
  if (!by.children.length) { const button = el("button", { type: "button", textContent: song.artist }); button.addEventListener("click", () => showArtist(song.artists[0], true)); by.replaceChildren(button); }
  const facts = el("dl", { className: "facts" });
  const fact = (name, value, action) => { const dd = el("dd", { textContent: value || "Not known", className: value ? "" : "none" }); if (value && action) dd.append(" ", action); facts.append(el("div", {}, el("dt", { textContent: name }), dd)); return dd; };
  const hear = el("button", { type: "button", textContent: "Hear it" }); hear.addEventListener("click", () => chord(song));
  const click = el("button", { type: "button", id: "tick", textContent: "Click along" }); click.addEventListener("click", () => tick(song, click));
  fact("Key", keyName(song), hear); fact("Tempo", song.tempo ? `${song.tempo} bpm` : "", click); const time = fact("Time", song.time); const change = fact("Key changes", { n: "None" }[song.src[3]] ?? "");
  const tags = el("div", { className: "tags" }, song.themes.map((name) => { const button = el("button", { type: "button", textContent: name }); button.addEventListener("click", () => { $("song").classList.remove("is-open"); if (theme !== name) pickTheme(name); }); return button; }));
  const search = q(`${song.title} ${song.artist}`), late = el("div");
  const wiki = el("a", { target: "_blank", rel: "noopener", textContent: "Wikipedia", hidden: true });
  const near = song.themes.length ? songs.filter((other) => other !== song && other.themes[0] === song.themes[0]).map((other) => [other.themes.filter((name) => song.themes.includes(name)).length * 12 - Math.abs(other.charts[0][0] - song.charts[0][0]) - Math.abs((other.tempo || 100) - (song.tempo || 100)) / 9 - other.charts[0][1] / 25, other]).sort((a, b) => b[0] - a[0]).slice(0, 6) : [];
  $("song").replaceChildren(backButton(), disc, el("h2", { textContent: song.title }), by, tags, facts, el("p", { className: "src", textContent: sourceLine(song) }), late,
    el("div", { className: "links" }, el("a", { href: `https://genius.com/search?q=${search}`, target: "_blank", rel: "noopener", textContent: "Read the lyrics" }), el("a", { href: `https://www.youtube.com/results?search_query=${search}`, target: "_blank", rel: "noopener", textContent: "Listen" }), wiki),
    el("h3", { textContent: "On the year-end chart" }), el("p", { textContent: song.charts.map(([year, place]) => `${ot(place)} in ${year}`).join(", ") + (song.genre ? `. ${song.genre[0].toUpperCase()}${song.genre.slice(1)}` : "") }),
    ...(near.length ? [el("h3", { textContent: "More like it" }), el("ul", { className: "rows" }, near.map(([, other]) => row(other, `${other.artist.split(/ featuring | feat\. /)[0]}, ${other.charts[0][0]}`)))] : []));
  $("song").scrollTop = 0; if (open) $("song").classList.add("is-open");
  history.replaceState(null, "", `#${song.id}`);
  const extra = (await loadNotes(song))[song.id];
  if (!extra || showing !== song.id) return;
  if (extra.l) { wiki.href = `https://en.wikipedia.org/wiki/${q(extra.l.replaceAll(" ", "_"))}`; wiki.hidden = false; }
  if (extra.m) time.textContent = extra.m.join(", ");
  if (extra.c) { const half = extra.c.length / 2, says = extra.c.slice(0, half).map((note, i) => note.replace(/b$/, "♭").replace("#", "♯") + (extra.c[half + i] === "min" ? "m" : "")); change.className = ""; change.textContent = says.length > 5 ? `${says.length - 1} of them` : says.join(" to "); change.title = says.join(" to "); }
  if (extra.k) { change.className = ""; change.textContent = "Yes"; late.append(el("h3", { textContent: "The key change" }), el("p", { textContent: extra.k })); }
  if (extra.b) late.append(el("h3", { textContent: "What it is about" }), el("p", { textContent: extra.b }));
  const made = [["Written by", extra.w], ["Produced by", extra.p], ["From", extra.a]].filter(([, value]) => value);
  if (made.length) late.append(el("h3", { textContent: "Made by" }), ...made.map(([what, value]) => el("p", { textContent: `${what} ${value}` })));
}

/** Artists without a stored profile are asked for when they are opened. */
const asked = {};
function lookUp(id) {
  return (asked[id] ??= fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${q(id.replaceAll(" ", "_"))}`, { signal: AbortSignal.timeout(4000) })
    .then((reply) => (reply.ok ? reply.json() : {}))
    .then((page) => (page.type === "standard" ? { d: page.description, x: page.extract, i: page.thumbnail?.source?.replace(/^https:\/\/[a-z]+\.wikimedia\.org\/wikipedia\//, "").split("?")[0], t: page.title } : {}))
    .catch(() => { delete asked[id]; return {}; }));
}

async function showArtist(id, open) {
  stopTick(); showing = -1;
  const theirs = songs.filter((song) => song.artists.includes(id)), name = nameOf(id), count = new Map(), keys = new Map();
  for (const song of theirs) { for (const one of song.themes) count.set(one, (count.get(one) ?? 0) + 1); if (song.key >= 0) keys.set(keyName(song), (keys.get(keyName(song)) ?? 0) + 1); }
  const years = theirs.flatMap((song) => song.charts.map(([year]) => year)), tempos = theirs.map((song) => song.tempo).filter(Boolean).sort((a, b) => a - b);
  artists ??= fetch("artists.json?v=1").then((reply) => reply.json()).catch(() => ({}));
  const about = (await artists)[id] ?? (await lookUp(id));
  if (showing !== -1) return;
  const holder = el("div"), disc = el("div", { className: `disc ${about.i ? "artist" : ""}` }, holder);
  if (about.i) { const img = el("img", { src: PIC + about.i, alt: name, referrerPolicy: "no-referrer" }); img.addEventListener("error", () => img.remove()); holder.append(img); } else holder.append(el("b", { textContent: name }));
  const top = (map) => [...map].sort((a, b) => b[1] - a[1]);
  const all = el("button", { type: "button", className: "link", textContent: `Show ${theirs.length === 1 ? "the song" : `all ${theirs.length} songs`} on the left` });
  all.addEventListener("click", () => { reset(); $("search").value = name; draw(); $("song").classList.remove("is-open"); });
  const facts = el("dl", { className: "facts" }, [["Songs here", theirs.length], ["Years", Math.min(...years) === Math.max(...years) ? years[0] : `${Math.min(...years)} to ${Math.max(...years)}`], ["Usual tempo", tempos.length ? `${tempos[tempos.length >> 1]} bpm` : "Not known"], ["Most used key", top(keys)[0]?.[0] ?? "Not known"]].map(([what, value]) => el("div", {}, el("dt", { textContent: what }), el("dd", { textContent: value }))));
  const partners = [...new Set(theirs.flatMap((song) => song.artists))].filter((other) => other !== id).slice(0, 10);
  $("song").replaceChildren(backButton(), disc, el("h2", { textContent: name }), el("p", { className: "by", textContent: about.d ?? "" }), el("div", { className: "tags" }, top(count).slice(0, 5).map(([one]) => { const button = el("button", { type: "button", textContent: one }); button.addEventListener("click", () => { reset(); $("search").value = name; theme = one; draw(); $("song").classList.remove("is-open"); }); return button; })), facts, el("p", {}, all),
    ...(about.x ? [el("p", { textContent: about.x })] : []), ...(about.t ? [el("div", { className: "links" }, el("a", { href: `https://en.wikipedia.org/wiki/${q(about.t.replaceAll(" ", "_"))}`, target: "_blank", rel: "noopener", textContent: "Wikipedia" }))] : []),
    el("h3", { textContent: "Year-end hits" }), el("ul", { className: "rows" }, theirs.map((song) => row(song, `${ot(song.charts[0][1])}, ${song.charts[0][0]}`))),
    ...(partners.length ? [el("h3", { textContent: "Shared a hit with" }), el("p", {}, partners.flatMap((other, i) => { const button = el("button", { type: "button", className: "link", textContent: nameOf(other) }); button.addEventListener("click", () => showArtist(other, true)); return i ? [", ", button] : [button]; }))] : []));
  $("song").scrollTop = 0; if (open) $("song").classList.add("is-open");
  history.replaceState(null, "", `#${q(id)}`);
}
function reset() { for (const id of ["search", "key", "tempo", "time"]) $(id).value = ""; theme = ""; from = first; to = last; }

fetch("songs.json?v=1").then((reply) => reply.json()).then((data) => {
  themes = data.themes; names = data.names;
  songs = data.songs.map(([title, artist, ids, charts, tags, key, mode, tempo, time, src, genre], id) => ({ id, title, artist, artists: ids, charts, themes: tags, key, mode, tempo, time, src, genre, find: plain([title, artist, ...ids.map((one) => names[one] ?? one), tags.join(" "), genre].join(" ")) }));
  const years = songs.flatMap((song) => song.charts.map(([year]) => year)); first = from = Math.min(...years); last = to = Math.max(...years);
  for (let year = first; year <= last; year += 1) { const bar = el("i"); bar.dataset.year = year; $("bars").append(bar); }
  for (let year = Math.floor(first / 10) * 10; year <= last; year += 10) { const button = el("button", { type: "button", value: year, title: `${year}s` }, el("small", { textContent: String(year).slice(0, 2) }), `${String(year).slice(2)}s`); button.style.left = `${(100 * (Math.max(year, first) - first)) / (last - first + 1)}%`; button.addEventListener("click", () => { const a = Math.max(first, year), b = Math.min(last, year + 9); [from, to] = from === a && to === b ? [first, last] : [a, b]; draw(); }); $("decades").append(button); }
  const inOrder = [...themes].sort((a, b) => a.localeCompare(b));
  $("themes").append(...inOrder.map((name) => { const button = el("button", { type: "button", value: name }, el("em", { textContent: name }), el("span")); button.addEventListener("click", () => pickTheme(name)); return button; }));
  for (const mode of [1, 0]) for (let key = 0; key < 12; key += 1) $("key").append(new Option(keyName({ key, mode }), `${key}.${mode}`));
  const times = new Map(); for (const song of songs) if (song.time) times.set(song.time, (times.get(song.time) ?? 0) + 1);
  $("time").append(...[...times].sort((a, b) => b[1] - a[1]).map(([time]) => new Option(time, time)));
  let wait; $("search").addEventListener("input", () => { clearTimeout(wait); wait = setTimeout(draw, 130); });
  for (const id of ["key", "tempo", "time"]) $(id).addEventListener("change", draw);
  $("clear").addEventListener("click", () => { reset(); draw(); });
  // Press one year, or drag across several.
  let anchor = null; const yearAt = (event) => { const box = $("bars").getBoundingClientRect(); return Math.min(last, Math.max(first, first + Math.floor(((event.clientX - box.left) / box.width) * (last - first + 1)))); };
  $("bars").addEventListener("pointerdown", (event) => { const year = yearAt(event); if (from === to && from === year) { from = first; to = last; draw(); return; } anchor = year; $("bars").setPointerCapture(event.pointerId); from = to = year; draw(); });
  $("bars").addEventListener("pointermove", (event) => { if (anchor === null) return; const year = yearAt(event), a = Math.min(anchor, year), b = Math.max(anchor, year); if (a !== from || b !== to) { from = a; to = b; draw(); } });
  for (const kind of ["pointerup", "pointercancel"]) $("bars").addEventListener(kind, () => { anchor = null; });
  document.querySelector("main").addEventListener("scroll", (event) => { const box = event.target; if (shown < found.length && box.scrollTop + box.clientHeight > box.scrollHeight - 900) more(); }, { passive: true });
  addEventListener("pagehide", stopTick);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopTick(); });
  let start = ""; try { start = decodeURIComponent(location.hash.slice(1)); } catch { /* not an address */ }
  draw();
  if (start && songs[start]) showSong(songs[start]); else if (start && songs.some((song) => song.artists.includes(start))) showArtist(start); else showSong(found[0]);
}).catch(() => { $("count").textContent = "The songs did not load. Refresh the page to try again."; });
