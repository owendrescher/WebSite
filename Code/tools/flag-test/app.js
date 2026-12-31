// Flag Test. New flags come in fives, look-alikes are put side by side,
// and anything learned comes back after longer and longer gaps.
const $ = (id) => document.getElementById(id);
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat(9).filter((k) => k !== null && k !== undefined && k !== false && k !== "")); return e; };
const button = (kids, onclick, className = "") => make("button", { type: "button", onclick, className }, kids);
const byCode = new Map(FLAGS.map(([code, name, region, note, capital, ratio, other, near], i) => [code, { code, name, region, note, capital, ratio, i, other: other ? other.split(",") : [], near: near.split(" ") }]));
const all = [...byCode.values()], LAST = REGIONS.length - 1, DAY = 864e5, SOON = 10 * 6e4; // the last region is the territories
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const mix = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pairKey = (a, b) => [a, b].sort().join(" ");
const plain = (s) => s.toLowerCase().replace(/ø/g, "o").replace(/đ/g, "d").replace(/ł/g, "l").replace(/ı/g, "i").replace(/ß/g, "ss").replace(/æ/g, "ae").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, "and").replace(/\bsaint\b/g, "st").replace(/^the /, "").replace(/[^a-z]/g, "");
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/* ---------- what is remembered ---------- */
const KEY = "ot-flag-test-v1";
let me = { cards: {}, mixed: {}, region: null, best: 0, days: {}, test: { where: "all", many: "20", how: "name" } };
try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* first visit */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* storage is off */ } };
const card = (c) => me.cards[c], known = (c) => card(c)?.ivl >= 1, begun = (c) => card(c) && !known(c);
const today = () => new Date().toLocaleDateString("en-CA"), log = () => { me.days[today()] = (me.days[today()] || 0) + 1; };
// grade: 1 wrong, 2 right but slow, 3 right
function grade(c, g) {
  const k = card(c); if (!k) return; k.seen++; log();
  if (g === 1) { k.lapses++; k.ease = Math.max(1.3, k.ease - .2); k.ivl = 1; k.reps = 0; k.due = Date.now() + SOON; }
  else { k.reps++; if (g === 2) k.ease = Math.max(1.3, k.ease - .1); k.ivl = Math.round(Math.max(k.ivl + 1, k.ivl * (g === 2 ? 1.3 : k.ease)) * (.95 + Math.random() * .1) * 10) / 10; k.due = Date.now() + k.ivl * DAY; }
  save();
}
const start = (c) => me.cards[c] ||= { step: 0, ivl: 0, due: 0, ease: 2.5, reps: 0, lapses: 0, seen: 0 };
const settle = (c, days) => { const k = start(c); k.ivl = days; k.due = Date.now() + days * DAY * .85; k.reps++; k.step = 5; save(); };
const confuse = (a, b) => { if (a !== b) { const k = pairKey(a, b); me.mixed[k] = Math.min(5, (me.mixed[k] || 0) + 1); save(); } };

/* ---------- signal flags for the buttons ---------- */
const SIGNAL = {
  R: '<path fill="#d1242f" d="M0 0h30v30H0z"/><path fill="#ffd23d" d="M12 0h6v30h-6zM0 12h30v6H0z"/>', L: '<path fill="#ffd23d" d="M0 0h30v30H0z"/><path fill="#14212b" d="M15 0h15v15H15zM0 15h15v15H0z"/>',
  T: '<path fill="#d1242f" d="M0 0h10v30H0z"/><path fill="#fff" d="M10 0h10v30H10z"/><path fill="#1f4fa0" d="M20 0h10v30H20z"/>', M: '<path fill="#1f4fa0" d="M0 0h30v30H0z"/><path stroke="#fff" stroke-width="6" d="M0 0l30 30M30 0L0 30"/>',
  P: '<path fill="#1f4fa0" d="M0 0h30v30H0z"/><path fill="#fff" d="M10 10h10v10H10z"/>', S: '<path fill="#fff" d="M0 0h30v30H0z"/><path fill="#1f4fa0" d="M10 10h10v10H10z"/>',
};
const signal = (l) => { const s = make("span", { className: "signal" }); s.innerHTML = `<svg viewBox="0 0 30 30" aria-hidden="true">${SIGNAL[l]}</svg>`; return s; };

/* ---------- places: the world, or the inside of one country ---------- */
const SIDES = Object.entries(PLACES).map(([cc, [name, groups]]) => ({ cc, name, groups }));
for (const p of SIDES) { const start = []; p.groups.forEach(([title, list], g) => list.forEach(([id, name, full, capital, ratio, article, file, near, away]) => { const f = { away, code: `${p.cc}-${id}`.toUpperCase(), name, full, capital, ratio, article, file, near, other: full && full !== name ? [full] : [], cc: p.cc, sec: `${p.cc}${g}`, group: title, kin: p.name }; start.push(f); })); start.forEach((f) => { f.near = f.near.map((i) => start[i].code); byCode.set(f.code, f); }); p.flags = start; }
SIDES.sort((a, b) => a.name.localeCompare(b.name)); const sideOf = (cc) => SIDES.find((p) => p.cc === cc), every = [...byCode.values()], inner = every.filter((f) => f.cc);
const WORLD = REGIONS.map((title, k) => ({ id: `w${k}`, title, flags: all.filter((f) => f.region === k) })), sections = (cc) => cc ? sideOf(cc).groups.map(([title], g) => ({ id: `${cc}${g}`, title, flags: sideOf(cc).flags.filter((f) => f.sec === `${cc}${g}`) })) : WORLD;
all.forEach((f) => { f.sec = `w${f.region}`; f.group = REGIONS[f.region]; });
const knownIn = (list) => list.filter((f) => known(f.code)).length, due = () => every.filter((f) => known(f.code) && card(f.code).due <= Date.now()).sort((a, b) => card(a.code).due - card(b.code).due);

/* ---------- why it looks like that ---------- */
const SWATCH = { red: "#cf2030", crimson: "#b3123a", maroon: "#7a1636", white: "#fff", blue: "#1c479f", "light blue": "#6db7e4", "sky blue": "#4aa5dc", aquamarine: "#1eb2bd", turquoise: "#1eb2bd", green: "#12843c", yellow: "#fbcf1b", gold: "#e9b11d", "copper-yellow": "#d9822b", saffron: "#f79533", orange: "#ef7a1a", black: "#15181b", silver: "#c8ccd0", purple: "#6b3fa0", ochre: "#c1632b" };
const swatches = (term) => [...term.toLowerCase().matchAll(/light blue|sky blue|copper-yellow|aquamarine|turquoise|crimson|maroon|saffron|orange|yellow|purple|silver|ochre|white|black|green|gold(?!en)|blue|red/g)].slice(0, 3).map((m) => { const s = make("i", { className: "dab" }); s.style.background = SWATCH[m[0]]; return s; });
const read = new Map(), HINTS = /represent|symboli[sz]|stands? for|signif|recall|commemorat|refers? to|allud|derive|taken from|based on|inspired|legend|colou?rs?|adopted|designed/i;
async function wikiPage(title) { const r = await fetch(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&formatversion=2&origin=*&titles=${encodeURIComponent(title)}`), p = (await r.json()).query?.pages?.[0]; return p?.extract ? { title: p.title, text: p.extract.split(/\n=+ *(?:See also|References|External links|Notes|Gallery|Bibliography)/)[0] } : null; }
// Regions without a note of their own: the few sentences of the encyclopedia that explain the flag.
function wikiWhy(f) {
  if (!read.has(f.code)) read.set(f.code, (async () => {
    const long = f.full || f.name, tries = f.article ? [f.article] : [`Flag of ${long}`, `Flag of ${f.name}`, `Flag and coat of arms of ${long}`, `Coat of arms of ${long}`, `Coat of arms of ${f.name}`]; if (!f.article) { const r = await fetch(`https://en.wikipedia.org/w/api.php?action=query&redirects=1&format=json&formatversion=2&origin=*&titles=${encodeURIComponent(tries.join("|"))}`), q = (await r.json()).query, real = new Set(q.pages.filter((p) => !p.missing).map((p) => p.title)), to = new Map((q.redirects || []).map((x) => [x.from, x.to])); tries.splice(0, 9, ...tries.map((n) => to.get(n) || n).filter((n) => real.has(n) && /^(Flag|Coat|Symbols)/.test(n))); }
    for (const [title, whole] of [[tries[0], true], [long, false]]) { if (!title) continue; const p = await wikiPage(title); if (!p) continue;
      const lines = p.text.replace(/\n=+[^=\n]+=+\n?/g, "\n").split(/\n+|(?<=[a-z\d)”"][.!?]) (?=[A-Z“"])/).map((s) => s.trim()).filter((s) => s.length > 34 && s.length < 420), marked = lines.map((s, i) => [(/represent|symboli|stands? for|signif/i.test(s) ? 3 : 0) + (HINTS.test(s) ? 1 : 0) + (/\bflag\b/i.test(s) ? 1 : 0) + (/white|red|blue|green|yellow|gold|black/i.test(s) ? 1 : 0) - (/ISO|proportion|Pantone|RGB|hex|elections?|population/i.test(s) ? 3 : 0), i, s]).filter((x) => whole ? x[0] > 1 : /\bflag\b|coat of arms/i.test(x[2]) && x[0] > 1);
      const best = marked.sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 3).sort((a, b) => a[1] - b[1]).map((x) => x[2]); if (best.length) return { title: p.title, text: best.join(" ") }; }
    return null;
  })().catch(() => { read.delete(f.code); return null; }));
  return read.get(f.code);
}
function why(f, brief) {
  const w = WHY[f.code]; if (w) return make("div", { className: "why" }, make("dl", {}, w[0].map(([term, sense]) => [make("dt", {}, swatches(term), term), make("dd", { textContent: sense })])), brief ? "" : make("p", { textContent: w[1] }));
  const own = NOTES[f.code]; if (own) return make("div", { className: "why" }, make("p", { textContent: own }));
  const box = make("div", { className: "why" }, make("p", { className: "quiet", textContent: "Looking up the story." }));
  wikiWhy(f).then((got) => box.replaceChildren(got ? make("p", { textContent: got.text }) : make("p", { className: "quiet", textContent: "No explanation found for this one." }), got ? make("a", { href: `https://en.wikipedia.org/wiki/${encodeURIComponent(got.title.replace(/ /g, "_"))}`, target: "_blank", rel: "noopener", textContent: "From Wikipedia" }) : "")); return box;
}

/* ---------- home ---------- */
// A picture from Wikimedia is asked for again, twice, before it is given up.
const patient = (img) => { let n = 0; img.addEventListener("error", () => { if (n < 2) setTimeout(() => { const s = img.src; img.src = ""; img.src = s; }, [2500, 9000][n++]); else img.classList.add("lost"); }); return img; };
const tile = (f, extra = "") => { if (f.cc) { const i = make("img", { className: `tile ${extra}`, alt: "", loading: "lazy", draggable: false, referrerPolicy: "no-referrer" }); patient(i).src = f.src || srcOf(f); return i; } const t = make("i", { className: `tile ${extra}` }); t.style.backgroundPosition = `${f.i % 16 / 15 * 100}% ${Math.floor(f.i / 16) / (Math.ceil(all.length / 16) - 1) * 100}%`; return t; };
const srcOf = (f) => f.away ? COMMONS(f.away) : f.cc ? `regions/${f.code}.webp` : `flags/${f.code}.svg`;
const flag = (f) => { const i = make("img", { alt: "", draggable: false, className: "print", referrerPolicy: "no-referrer" }); patient(i).src = srcOf(f); i.style.aspectRatio = f.ratio; i.style.setProperty("--r", f.ratio); return i; };
const pole = (code) => { const c = make("canvas"), p = make("div", { className: "pole" }, make("b"), c); p.cloth = new Cloth(c); p.cloth.show(code); return p; };
let place = null, sideList = false, sought = "";
const open_ = (s) => s.flags.some((f) => !known(f.code)), nextSection = () => { const list = sections(place); return list.find((s) => s.id === me.at && open_(s)) || list.find((s) => open_(s) && s.flags.some((f) => begun(f.code))) || list.find(open_); };
function go(cc, list = false) { place = cc; sideList = list; sought = ""; home(); $("wall").scrollTop = 0; }
function home() { quit(); $("deck").hidden = true; $("home").hidden = false; mast(); wall(); }
function mast() {
  const d = due(), s = nextSection(), here = place ? sideOf(place).flags : all, learnt = knownIn(here), tired = d[0] || pick(here.filter((f) => !known(f.code))) || pick(here);
  const act = (l, name, more, run_, off, lead) => { const b = button([signal(l), make("b", { textContent: name }), make("span", { textContent: more })], run_, `act${lead ? " lead" : ""}`); b.disabled = !!off; return b; };
  const next = d.length ? 0 : every.filter((f) => known(f.code)).reduce((n, f) => Math.min(n, card(f.code).due), Infinity), wait = next === Infinity || !next ? "Flags you have learned come back here" : next - Date.now() < DAY ? "More later today" : `More in ${count(Math.ceil((next - Date.now()) / DAY), "day")}`;
  const review_ = act("R", "Review", d.length ? `${count(d.length, "flag")} due today` : wait, review, !d.length, d.length), some = s?.flags.some((f) => begun(f.code)), learn_ = act("L", some ? "Carry on learning" : "Learn five flags", s ? s.title : "Every flag here is learned", () => learn(s), !s, !d.length);
  $("mast").replaceChildren(make("h1", { textContent: "Flag Test" }), make("p", { className: "sum", textContent: `${place ? sideOf(place).name : "The world"}: ${learnt} of ${here.length} learned.` }), pole(tired.code), make("div", { className: "acts" }, d.length ? [review_, learn_] : [learn_, review_],
    act("T", "Test yourself", "Any place, any length", setTest), act("M", "Mix-ups", "Flags that look alike", mixups), place ? "" : act("P", "Paint", "Colour them from memory", paint), act("S", "Sixty seconds", best() ? `Best so far: ${best()}` : "As many as you can", sprint)));
}
const best = () => me.bests?.[place || "w"] || (place ? 0 : me.best);
const spot = (f, sub) => { const k = card(f.code), ok = known(f.code), b = button([tile(f), make("span", { textContent: f.name }), sub ? make("small", { textContent: f.kin || REGIONS[f.region] }) : ""], () => open(f.code), `spot ${ok ? "known" : k ? "begun" : ""}`); return b; };
function wall() {
  const find = make("input", { type: "search", value: sought, placeholder: "Find any flag", ariaLabel: "Find any flag", oninput: () => { sought = find.value; fill(); } }), body = make("div", { className: "body" });
  const tab = (words, on, run_) => { const b = button(words, run_, "tab"); b.setAttribute("aria-pressed", on); return b; };
  $("wall").replaceChildren(make("header", {}, tab("The world", !place && !sideList, () => go(null)), tab("Inside a country", sideList || !!place, () => go(null, true)), find), body);
  const fill = () => {
    const t = plain(sought); if (t) { const hit = every.map((f) => [f, plain(f.name)]).filter(([f, n]) => n.includes(t) || f.other.some((o) => plain(o).startsWith(t)) || f.kin && plain(f.kin).startsWith(t) && t.length > 3).sort((a, b) => (b[1].startsWith(t) - a[1].startsWith(t)) || !!a[0].cc - !!b[0].cc).map((x) => x[0]); return body.replaceChildren(make("section", {}, make("div", { className: "head" }, make("h2", { textContent: hit.length ? count(hit.length, "flag") : "No flag by that name" })), make("div", { className: "tiles" }, hit.slice(0, 120).map((f) => spot(f, true))))); }
    if (sideList) return body.replaceChildren(make("p", { className: "intro", textContent: `${inner.length.toLocaleString("en")} flags of states, provinces and counties in ${SIDES.length} places. Pick one to learn its flags.` }), make("div", { className: "lands" }, SIDES.map((p) => { const n = knownIn(p.flags), f = byCode.get(p.cc) || p.flags[0], b = button([tile(f), make("b", { textContent: p.name }), make("small", { textContent: n ? `${n} of ${p.flags.length}` : count(p.flags.length, "flag") })], () => go(p.cc), "land"); return b; })));
    body.replaceChildren(place ? make("div", { className: "head place" }, make("h2", { textContent: sideOf(place).name }), button("All countries", () => go(null, true), "small")) : "", ...sections(place).map((s) => { const n = knownIn(s.flags); return make("section", {}, make("div", { className: "head" }, make("h3", { textContent: s.title }), make("small", { textContent: n === s.flags.length ? "All learned" : `${n} of ${s.flags.length} learned` }), n < s.flags.length ? button("Learn", () => { me.at = s.id; save(); learn(s); }, "small") : "", button("Test", () => { me.test.where = s.id; test(s.flags, s.title); }, "small")), make("div", { className: "tiles" }, s.flags.map((f) => spot(f)))); }));
  }; fill();
}
const line = (a, b) => PAIRS[pairKey(a, b)];
const nextTime = (c) => { const k = card(c); if (!k || !known(c)) return ""; const d = Math.round((k.due - Date.now()) / DAY); return k.due <= Date.now() ? "Due for review now." : d < 1 ? "Comes back later today." : `Comes back in ${count(d, "day")}.`; };
function open(c) { // everything about one flag
  const f = byCode.get(c), twins = f.near.filter((n) => line(c, n)).slice(0, 4), box = $("card"), p = sideOf(c), sub = f.cc ? `${f.group}, ${f.kin}` : REGIONS[f.region];
  box.replaceChildren(button("Close", () => box.close(), "close"), pole(c), make("div", { className: "about" }, make("h2", { textContent: f.name }), make("p", { className: "quiet", textContent: [f.capital && `Capital: ${f.capital}`, sub].filter(Boolean).join(". ") }), why(f), f.note && !f.cc ? make("p", { className: "spotit" }, make("b", { textContent: "How to spot it. " }), f.note) : "", twins.length ? make("h3", { textContent: "Easy to confuse with" }) : "", twins.map((n) => make("div", { className: "twin" }, button(flag(byCode.get(n)), () => open(n)), make("p", {}, make("b", { textContent: byCode.get(n).name }), line(c, n)))),
    make("div", { className: "two" }, p ? button(`See ${p.flags.length} flags inside`, () => { box.close(); go(p.cc); }, "go") : "", known(c) ? "" : button("I know this one already", () => { settle(c, 4); box.close(); home(); }, "plain")), known(c) ? make("p", { className: "quiet", textContent: nextTime(c) }) : "", f.file ? make("a", { href: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.file)}`, target: "_blank", rel: "noopener", textContent: "Picture: Wikimedia Commons" }) : ""));
  box.scrollTop = 0; if (!box.open) box.showModal();
}
$("card").onclick = (e) => { if (e.target === $("card")) $("card").close(); };

/* ---------- asking ---------- */
let run = null; // the session under way
const quit = () => { if (run) { clearTimeout(run.t); clearInterval(run.clock); } run = null; };
function begin(kind, props) { quit(); if ($("card").open) $("card").close(); $("home").hidden = true; $("deck").hidden = false; $("line").replaceChildren(); $("tally").textContent = ""; $("streak").textContent = ""; $("stage").className = ""; run = { kind, right: 0, row: 0, wrong: [], said: new Map(), done: 0, ...props }; }
$("leave").onclick = home;
const loud = () => { $("sound").textContent = me.quiet ? "Sound off" : "Sound on"; }; $("sound").onclick = () => { me.quiet = !me.quiet; save(); loud(); }; loud();
let air = null; function note_(ok) { if (me.quiet) return; try { air ||= new AudioContext(); const t = air.currentTime; (ok ? [[660, 0], [990, .09]] : [[196, 0]]).forEach(([hz, at]) => { const o = air.createOscillator(), g = air.createGain(); o.type = "triangle"; o.frequency.value = hz; g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(.09, t + at + .015); g.gain.exponentialRampToValueAtTime(.0008, t + at + (ok ? .4 : .3)); o.connect(g).connect(air.destination); o.start(t + at); o.stop(t + at + .45); }); } catch { /* no sound */ } }
const hoist = (f, ok) => { const t = tile(f, ok ? "" : "missed"); $("line").append(t); while ($("line").childElementCount > 26) $("line").firstElementChild.remove(); };
const mark = (ok) => { note_(ok); run.row = ok ? run.row + 1 : 0; $("streak").textContent = run.row > 2 ? `${run.row} in a row` : ""; };
function apart(a, b) { let row = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); row = next; } return row[b.length]; }
const books = new Map(), bookFor = (f) => { const k = f.cc || "w"; if (!books.has(k)) books.set(k, new Map((f.cc ? sideOf(k).flags : all).flatMap((x) => [x.name, ...x.other].map((n) => [plain(n), x.code])).reverse())); return books.get(k); };
function readName(text, f) { // a small slip is forgiven, unless it spells another place
  const names = bookFor(f), t = plain(text); if (names.has(t)) return names.get(t); if (t.length < 4) return null;
  const list = [...names].map(([n, c]) => [apart(t, n), n, c]).sort((a, b) => a[0] - b[0]), [d, n, c] = list[0]; if (d > (n.length > 8 ? 2 : 1)) return null; return list.some((x) => x[2] !== c && x[0] === d) ? null : c;
}
// Wrong answers worth choosing between: flags you have mixed up, then look-alikes, then neighbours.
function others(f, n, hard) {
  const pool = f.cc ? sideOf(f.cc).flags : f.region === LAST ? all : all.filter((x) => x.region !== LAST), inPool = new Set(pool.map((x) => x.code)), names = new Set([f.name]), out = new Set(), can = (c) => c !== f.code && inPool.has(c) && !names.has(byCode.get(c).name), add = (c) => { if (can(c) && !out.has(c)) { out.add(c); names.add(byCode.get(c).name); } };
  if (hard) { mix(Object.keys(me.mixed).filter((k) => k.split(" ").includes(f.code))).slice(0, 2).forEach((k) => add(k.split(" ").find((c) => c !== f.code))); for (const c of [...f.near.slice(0, 3), ...mix(f.near.slice(3))]) if (out.size < n) add(c); }
  else for (const x of mix(pool.filter((x) => x.sec === f.sec && !f.near.slice(0, 4).includes(x.code)))) if (out.size < n - 1) add(x.code);
  for (const x of mix(pool)) { if (out.size >= n) break; if (hard || !f.near.slice(0, 3).includes(x.code)) add(x.code); } for (const x of mix(inner)) { if (out.size >= n) break; if (!names.has(x.name)) { out.add(x.code); names.add(x.name); } }
  return [...out].slice(0, n).map((c) => byCode.get(c));
}
/* mode: name (see the flag, choose the name), flag (see the name, choose the flag), type.
   done(ok, answer, ms, side, helped) is called once; afterwards the caller shows what comes next. */
function ask(f, mode, { hard = true, options } = {}, done) {
  const at = performance.now(), side = make("div", { className: "side" }), stage = $("stage"), what = f.cc ? `Which flag of ${f.kin} is this?` : "Whose flag is this?"; let over = false, helped = false;
  const finish_ = (code, el) => { if (over) return; over = true; const ok = code === f.code; if (el) el.classList.add(ok ? "yes" : "no"); if (!ok) stage.querySelector(`[data-c="${f.code}"]`)?.classList.add("yes"); stage.classList.add("answered"); help?.remove(); mark(ok); if (ok) p?.cloth.cheer(); else { stage.classList.add("bump"); setTimeout(() => stage.classList.remove("bump"), 400); } hoist(f, ok); if (!ok) run.said.set(f.code, code); done(ok, code, performance.now() - at, side, helped); };
  stage.className = mode; let p = null, help = null; run.keys = null; run.go = null;
  const halve = (box, n) => run.kind === "sprint" || box.children.length < 4 ? null : button("Take some away", () => { helped = true; mix([...box.children].filter((b) => b.dataset.c !== f.code)).slice(0, n).forEach((b) => { b.disabled = true; }); help.remove(); }, "plain help");
  if (mode === "flag") {
    const list = options || mix([f, ...others(f, 5, hard)]), grid = make("div", { className: "grid" }, list.map((o, i) => { const b = button([make("kbd", { textContent: i + 1 }), flag(o)], () => finish_(o.code, b), "pick"); b.dataset.c = o.code; b.ariaLabel = `Flag ${i + 1}`; return b; }));
    help = halve(grid, 3); stage.replaceChildren(make("h2", { textContent: f.cc ? `${f.name}, ${f.kin}` : f.name }), grid, side); if (help) side.append(help); run.keys = (n) => grid.children[n - 1]?.click();
  } else {
    p = pole(f.code); let box; side.append(make("h2", { className: "q", textContent: what }));
    if (mode === "type") {
      const input = make("input", { type: "text", placeholder: "Type the name", ariaLabel: what, autocomplete: "off", spellcheck: false }), hint = make("p", { className: "quiet" }); help = button("First letters", () => { helped = true; hint.textContent = `It starts with ${f.name.slice(0, 2)}.`; help.remove(); input.focus(); }, "plain"); box = make("form", {}, input, make("div", { className: "two" }, make("button", { textContent: "Answer" }), help, button("I don’t know", () => finish_("", box), "plain")), hint);
      box.onsubmit = (e) => { e.preventDefault(); if (over || !input.value.trim()) return; const c = readName(input.value, f); if (!c && !box.dataset.once) { box.dataset.once = 1; box.classList.add("shake"); setTimeout(() => box.classList.remove("shake"), 400); input.select(); hint.textContent = "No place by that name. Check the spelling and try once more."; return; } input.blur(); input.disabled = true; finish_(c || "?", box); };
      setTimeout(() => input.isConnected && input.focus({ preventScroll: true }), 60);
    } else { const list = options || mix([f, ...others(f, 3, hard)]); box = make("div", { className: "names" }, list.map((o, i) => { const b = button([make("kbd", { textContent: i + 1 }), o.name], () => finish_(o.code, b), "pick"); b.dataset.c = o.code; return b; })); run.keys = (n) => box.children[n - 1]?.click(); help = halve(box, 2); }
    side.append(box); if (mode !== "type" && help) side.append(help); stage.replaceChildren(p, side);
  }
}
// What is said after an answer: the verdict, the difference if it was wrong, and why the flag looks as it does.
const five = (f) => { const k = card(f.code), n = known(f.code) ? 5 : k?.step || 0; return make("span", { className: "dots", ariaLabel: `${n} of 5 steps` }, [1, 2, 3, 4, 5].map((i) => make("i", { className: i <= n ? "on" : "" }))); };
const GOOD = ["Right", "Yes", "Correct", "That’s it"];
function told(f, ok, code, side, next) {
  const go_ = button("Next", () => { clearTimeout(run?.t); if (run) next(); }, "go"), other = !ok && byCode.get(code), said = other && line(f.code, code); if (other) confuse(f.code, code);
  const skip = make("label", { className: "skip" }, make("input", { type: "checkbox", checked: !!me.brisk, onchange: (e) => { me.brisk = e.target.checked; save(); } }), make("span", { textContent: "Move straight on when I’m right" }));
  side.append(make("div", { className: `word ${ok ? "good" : "bad"}` }, make("p", { className: "verdict" }, make("b", { textContent: ok ? pick(GOOD) : "Not this time" }), five(f), make("small", { textContent: known(f.code) ? nextTime(f.code) || "Learned" : card(f.code) ? "until it’s learned" : "" })),
    ok ? "" : make("div", { className: "versus" }, make("figure", {}, flag(f), make("figcaption", {}, make("b", { textContent: f.name }), "This was it")), other ? make("figure", {}, flag(other), make("figcaption", {}, make("b", { textContent: other.name }), "You chose this")) : ""),
    said ? make("p", { className: "tell", textContent: said }) : "", why(f, !!said), f.note && !said && !f.cc && !ok ? make("p", { className: "spotit" }, make("b", { textContent: "How to spot it. " }), f.note) : "", make("div", { className: "two last" }, go_, ok ? skip : "")));
  run.go = go_; if (ok && me.brisk) run.t = setTimeout(() => go_.isConnected && go_.click(), 1300); setTimeout(() => go_.isConnected && go_.focus({ preventScroll: true }), 80);
  if (innerWidth < 861) side.lastElementChild.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
addEventListener("keydown", (e) => {
  if (!run || e.ctrlKey || e.metaKey || e.altKey || $("card").open) return; if (e.key === "Escape") return home();
  if ((e.key === "Enter" || e.key === " ") && run.go?.isConnected && e.target.tagName !== "BUTTON" && e.target.tagName !== "INPUT") { e.preventDefault(); return run.go.click(); }
  if (e.target.type !== "text" && /^[1-9]$/.test(e.key) && !$("stage").classList.contains("answered")) run.keys?.(+e.key);
});

/* ---------- learning: five at a time ---------- */
// Each flag is shown, then chosen from easy names, picked out from look-alikes, named among look-alikes, and typed.
const STEPS = [null, ["name", false], ["flag", true], ["name", true], ["type", true]];
function learn(s) {
  const list = s.flags.filter((f) => begun(f.code)).slice(0, 5); for (const f of s.flags) { if (list.length >= 5) break; if (!card(f.code) && !list.some((x) => line(x.code, f.code))) list.push(f); } for (const f of s.flags) { if (list.length >= 5) break; if (!known(f.code) && !list.includes(f)) list.push(f); }
  if (!list.length) return home(); begin("learn", { five: list, last: null, turn: 0, asked: {}, sec: s }); learnNext();
}
const learnTally = () => { $("tally").textContent = `${run.five.filter((x) => known(x.code)).length} of ${run.five.length} learned`; };
function learnNext() {
  const { five } = run, step = (f) => card(f.code)?.step ?? 0, left = five.filter((f) => !known(f.code)); learnTally(); if (!left.length) return learned();
  const going = left.filter((f) => step(f) > 0), fresh = left.find((f) => step(f) === 0); run.turn++;
  if (fresh && (going.length < 2 || (going.length < 3 && run.turn % 3 === 0))) return meet(fresh);
  const can = going.length > 1 ? going.filter((f) => f !== run.last) : going, f = can.sort((a, b) => (run.asked[a.code] || 0) - (run.asked[b.code] || 0))[0]; run.last = f; run.asked[f.code] = run.turn;
  const [mode, hard] = STEPS[Math.min(4, step(f))]; ask(f, mode, { hard }, (ok, code, ms, side, helped) => { const k = card(f.code); k.seen++; log(); if (ok) k.step += helped ? 0 : 1; else { k.step = Math.max(1, k.step - 1); k.lapses++; } if (k.step >= 5) settle(f.code, 1); save(); learnTally(); told(f, ok, code, side, learnNext); });
}
function meet(f) {
  run.last = f; run.asked[f.code] = run.turn; run.keys = null; const go_ = button("Got it", () => { start(f.code).step = 1; save(); learnNext(); }, "go"), twin = f.near.find((n) => line(f.code, n) && card(n)); run.go = go_;
  $("stage").className = "meet"; $("stage").replaceChildren(pole(f.code), make("div", { className: "side" }, make("p", { className: "quiet", textContent: "A new flag" }), make("h2", { textContent: f.name }), f.capital ? make("p", { className: "quiet", textContent: `Capital: ${f.capital}` }) : "", make("div", { className: "word" }, why(f), twin ? make("div", { className: "twin" }, flag(byCode.get(twin)), make("p", {}, make("b", { textContent: byCode.get(twin).name }), line(f.code, twin))) : ""), go_)); go_.focus({ preventScroll: true });
}
function learned() { const s = run.sec, more = open_(s), rest = run.rest; finish(rest?.length ? "Five more fixed" : more ? "Five more learned" : `${s.title}, all learned`, "They come back tomorrow, then after longer and longer gaps.", run.five, [rest?.length ? button("Next ones", () => drill(rest), "go") : more ? button("Next five", () => learn(s), "go") : "", button("Done", home, more || rest?.length ? "plain" : "go")]); }
function finish(title, text, flags, buttons, extra) { $("stage").className = "over"; run.keys = null; run.go = buttons.find((b) => b); const said = run.said; $("stage").replaceChildren(make("h2", { textContent: title }), text ? make("p", { textContent: text }) : "", extra || "", make("div", { className: "shown" }, flags.map((f) => { const o = said?.get(f.code), w = byCode.get(o); return button([flag(f), make("span", { textContent: f.name }), o !== undefined ? make("small", { textContent: w ? `You said ${w.name}` : "No answer" }) : ""], () => open(f.code)); })), make("div", { className: "two" }, buttons)); }

/* ---------- review: what is due, harder as it gets older ---------- */
function review() { const list = due().slice(0, 25); if (!list.length) return home(); begin("review", { list: mix(list), again: new Set(), total: list.length }); reviewNext(); }
function reviewNext() {
  const f = run.list.shift(); $("tally").textContent = `${run.list.length + (f ? 1 : 0)} left`;
  if (!f) { const miss = [...run.again].map((c) => byCode.get(c)); return finish(miss.length ? `${run.total - miss.length} of ${run.total} right first time` : `All ${run.total} right`, miss.length ? "You will see these again soon." : "", miss, [due().length ? button("Keep going", review, "go") : "", button("Done", home, due().length ? "plain" : "go")]); }
  const k = card(f.code), old = k.ivl, mode = run.again.has(f.code) ? "name" : old < 3 ? pick(["name", "flag"]) : old < 9 ? pick(["flag", "type"]) : "type";
  ask(f, mode, {}, (ok, code, ms, side, helped) => { if (!run.again.has(f.code)) grade(f.code, ok ? helped || ms > (mode === "type" ? 16000 : 9000) ? 2 : 3 : 1); if (!ok) { run.again.add(f.code); run.list.splice(Math.min(3, run.list.length), 0, f); } told(f, ok, code, side, reviewNext); });
}

/* ---------- the test ---------- */
function setTest() {
  const here = place; begin("set"); const t = me.test, spots = here ? [[here, `All of ${sideOf(here).name}`], ...(sections(here).length > 1 ? sections(here).map((s) => [s.id, s.title]) : []), ["all", "Countries of the world"], ["known", "Ones I have learned"]] : [["all", "Every country"], ["known", "Ones I have learned"], ["inner", "Regions of any country"], ...WORLD.map((s) => [s.id, s.title])]; if (!spots.some(([v]) => v === String(t.where))) t.where = spots[0][0];
  const group = (key, title, list) => make("fieldset", {}, make("legend", { textContent: title }), list.map(([v, n]) => make("label", {}, make("input", { type: "radio", name: key, value: v, checked: String(t[key]) === String(v), onchange: () => { t[key] = v; save(); } }), make("span", { textContent: n }))));
  $("stage").className = "set"; const go_ = button("Start", () => { const w = t.where, s = [...WORLD, ...(here ? sections(here) : [])].find((x) => x.id === w); test(w === "known" ? every.filter((f) => known(f.code)) : w === "inner" ? inner : s ? s.flags : here && w === here ? sideOf(here).flags : all.filter((f) => f.region !== LAST), spots.find(([v]) => v === w)[1]); }, "go"); run.go = go_;
  $("stage").replaceChildren(make("h2", { textContent: "Test yourself" }), group("where", "Flags from", spots), group("many", "How many", [["10", "10"], ["20", "20"], ["50", "50"], ["all", "All of them"]]), group("how", "How", [["name", "Choose the name"], ["flag", "Choose the flag"], ["type", "Type the name"]]), go_);
}
function test(pool, title) { const t = me.test; if (!pool.length) { pool = all.filter((f) => f.region !== LAST); title = "Every country"; } save(); const list = mix(pool).slice(0, t.many === "all" ? pool.length : +t.many); begin("test", { list, total: list.length, how: t.how, began: Date.now(), title }); testNext(); }
function testNext() {
  const f = run.list[run.done]; $("tally").textContent = f ? `${run.done + 1} of ${run.total}, ${run.right} right` : ""; if (!f) return marks();
  ask(f, run.how, {}, (ok, code, ms, side, helped) => { run.done++; log(); if (ok) { run.right++; if (known(f.code)) { if (card(f.code).due <= Date.now()) grade(f.code, helped ? 2 : 3); } else if (run.how === "type" && !helped) settle(f.code, 4); } else { run.wrong.push(f); if (known(f.code)) grade(f.code, 1); else { start(f.code).step = Math.min(card(f.code).step, 1); save(); } } $("tally").textContent = `${run.done} of ${run.total}, ${run.right} right`; told(f, ok, code, side, testNext); });
}
function marks() {
  const { right, total, wrong, how, began, list, title } = run, s = Math.round((Date.now() - began) / 1000), miss = [...new Set(wrong)], key = `${title}|${how}|${total}`, last = (me.past ||= {})[key]; me.past[key] = right; save();
  const by = new Map(); for (const f of list) { const k = f.cc && title.startsWith("Regions") ? f.kin : f.group, r = by.get(k) || [0, 0]; r[1]++; if (!wrong.includes(f)) r[0]++; by.set(k, r); }
  const rows = [...by].sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).slice(0, 8), table = by.size > 1 ? make("div", { className: "by" }, rows.map(([k, [a, b]]) => { const m = make("meter", { min: 0, max: b, value: a }); return make("div", {}, make("span", { textContent: k }), m, make("b", { textContent: `${a} of ${b}` })); })) : "";
  finish(`${right} of ${total}`, `${title}, ${Math.floor(s / 60)} min ${s % 60} s.${last !== undefined ? ` Last time you got ${last}.` : ""}${miss.length ? " Click a flag you missed to read about it." : ""}`, miss, [miss.length ? button("Learn the ones I missed", () => drill(miss), "go") : "", button("Another test", () => { setTest(); }, "plain"), button("Done", home, miss.length ? "plain" : "go")], table);
}
// Missed flags go through the same steps as new ones, five at a time.
function drill(list) { const some = list.slice(0, 5); some.forEach((f) => { const k = start(f.code); k.step = 0; k.ivl = 0; }); save(); const s = sections(some[0].cc || null).find((x) => x.id === some[0].sec); begin("learn", { five: some, last: null, turn: 0, asked: {}, sec: s, rest: list.slice(5) }); learnNext(); }

/* ---------- mix-ups: two flags side by side, then which is which ---------- */
function mixups() {
  const inHere = (k) => k.split(" ").every((c) => byCode.has(c) && (byCode.get(c).cc || null) === place), mine = Object.entries(me.mixed).filter(([k, n]) => n > 0 && inHere(k)).sort((a, b) => b[1] - a[1]).map(([k]) => k), seen = (k) => k.split(" ").filter((c) => card(c)).length, stock = place ? [...new Set(sideOf(place).flags.filter((f) => f.near[0]).map((f) => pairKey(f.code, f.near[0])))] : Object.keys(PAIRS), famous = mix(stock).sort((a, b) => seen(b) - seen(a)).filter((k) => !mine.includes(k)), pairs = [...mine.slice(0, 4), ...famous].slice(0, 5);
  begin("mix", { pairs, at: 0, mine: new Set(mine) }); pairShow();
}
function pairShow() {
  const k = run.pairs[run.at]; $("tally").textContent = k ? `Pair ${run.at + 1} of ${run.pairs.length}` : ""; if (!k) { const w = [...new Set(run.wrong)]; return finish(`${run.right} of ${run.done} right`, w.length ? "Still easy to confuse:" : "No mistakes.", w, [button("Five more pairs", mixups, "go"), button("Done", home, "plain")]); }
  const two = k.split(" ").map((c) => byCode.get(c)), go_ = button("Test me on them", () => { run.quiz = mix([two[0], two[1], pick(two), pick(two)]); pairAsk(two); }, "go"); run.go = go_; run.keys = null;
  $("stage").className = "pair"; $("stage").replaceChildren(make("div", { className: "both" }, two.map((f) => make("figure", {}, flag(f), make("figcaption", { textContent: f.name }), PAIRS[k] ? "" : why(f, true)))), PAIRS[k] ? make("p", { className: "big", textContent: PAIRS[k] }) : "", run.mine.has(k) ? make("p", { className: "quiet", textContent: "You have mixed these up before." }) : "", go_); go_.focus({ preventScroll: true });
}
function pairAsk(two) {
  const f = run.quiz.shift(), k = pairKey(two[0].code, two[1].code); if (!f) { run.at++; return pairShow(); } const mode = run.quiz.length % 2 ? "flag" : "name";
  ask(f, mode, { options: mode === "flag" ? mix(two) : two }, (ok, code, ms, side) => { run.done++; if (ok) { run.right++; if (me.mixed[k]) { me.mixed[k] -= .5; if (me.mixed[k] <= 0) delete me.mixed[k]; save(); } } else run.wrong.push(f); told(f, ok, code, side, () => pairAsk(two)); });
}

/* ---------- sixty seconds ---------- */
function sprint() {
  const here = place, pool = here ? sideOf(here).flags : all.filter((f) => f.region !== LAST), old = best(); begin("sprint", { ends: Date.now() + 60000, bag: mix(pool), pool }); const clock = () => { const s = Math.ceil((run.ends - Date.now()) / 1000); $("tally").textContent = `${Math.max(0, s)} s, ${run.right} right`; if (s <= 0) { clearInterval(run.clock); if (run.right > old) { (me.bests ||= {})[here || "w"] = run.right; save(); } finish(`${count(run.right, "flag")} in sixty seconds`, run.right > old ? "Your best so far." : `Your best is ${old}.`, [...new Set(run.wrong)], [button("Again", sprint, "go"), button("Done", home, "plain")]); } }; run.clock = setInterval(clock, 200); sprintNext();
}
function sprintNext() { if (!run.bag.length) run.bag = mix(run.pool); const f = run.bag.pop(); if (run.bag.length) picture(run.bag.at(-1).code).catch(() => {}); ask(f, "name", { hard: false }, (ok, code) => { if (ok) run.right++; else { run.wrong.push(f); confuse(f.code, code); } const mine = run; run.t = setTimeout(() => run === mine && Date.now() < run.ends && sprintNext(), ok ? 230 : 1300); }); }

/* ---------- painting from memory ---------- */
// Only flags made of a few flat shapes. Any shape that is fully covered by others is left alone.
const PAINT = "fr de it ie be nl lu at pl hu bg ua ru ch dk fi se no jp ng ml gn ro td lt lv ee am ye mu ga sl id mc ci cz cg bd pw la sd ps jo kw tt bs ma bj mg ne gh ax fo".split(" ").filter((c) => byCode.has(c));
const POTS = [["Red", "#d3202e"], ["Dark red", "#8c1530"], ["Orange", "#f07f1c"], ["Yellow", "#fdd116"], ["Green", "#0f8a3c"], ["Light blue", "#5bb3e6"], ["Blue", "#1a3f8f"], ["Black", "#111418"], ["White", "#ffffff"]];
function lab(hex) { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), f = (t) => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; }
const hexOf = (css) => { const m = css.match(/[\d.]+/g); return m ? `#${m.slice(0, 3).map((v) => Math.round(+v).toString(16).padStart(2, "0")).join("")}` : "#000000"; };
const gap = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
const fits = (true_, pot) => { const d = POTS.map((p) => gap(true_, p[1])), mine = d[POTS.findIndex((p) => p[1] === pot)]; return mine <= Math.min(...d) * 1.3 + 2; };
function paint() { const mine = PAINT.filter((c) => card(c)); begin("paint", { list: [...mix(mine).slice(0, 5), ...mix(PAINT.filter((c) => !mine.includes(c)))].slice(0, 8).map((c) => byCode.get(c)), total: 8 }); paintNext(); }
async function paintNext() {
  const f = run.list[run.done], mineRun = run; $("tally").textContent = f ? `${run.done + 1} of ${run.total}` : ""; run.keys = null; run.go = null; if (!f) return finish(`${run.right} of ${run.total} painted right`, "", [...new Set(run.wrong)], [button("Paint more", paint, "go"), button("Done", home, "plain")]);
  let text; try { text = await (await fetch(`flags/${f.code}.svg`)).text(); } catch { return home(); } if (run !== mineRun) return;
  const box = make("div", { className: "canvas" }); box.style.setProperty("--r", f.ratio); box.append(document.importNode(new DOMParser().parseFromString(text, "image/svg+xml").documentElement, true)); const svg = box.firstElementChild; if (!svg.hasAttribute("viewBox")) svg.setAttribute("viewBox", `0 0 ${parseFloat(svg.getAttribute("width"))} ${parseFloat(svg.getAttribute("height"))}`); svg.removeAttribute("width"); svg.removeAttribute("height"); svg.setAttribute("preserveAspectRatio", "none");
  let pot = POTS[0][1], over = false; const pots = make("div", { className: "pots" }, POTS.map(([n, c], i) => { const b = button("", () => { pot = c; pots.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); }, i ? "" : "on"); b.ariaLabel = b.title = n; b.style.background = c; return b; })), check = button("Check", () => done(), "go"), side = make("div", { className: "side" }, pots, check);
  $("stage").className = "paint"; $("stage").replaceChildren(make("h2", { textContent: f.name }), box, side); run.keys = (n) => pots.children[n - 1]?.click(); check.disabled = true; run.go = check;
  const shapes = [...svg.querySelectorAll("path,rect,circle,polygon,ellipse")], r = svg.getBoundingClientRect(), seen = new Map(); for (let i = 1; i < 60; i++) for (let j = 1; j < 40; j++) { const e = document.elementFromPoint(r.left + r.width * i / 60, r.top + r.height * j / 40), k = shapes.indexOf(e); if (k >= 0) seen.set(k, (seen.get(k) || 0) + 1); }
  const parts = shapes.map((e, k) => ({ e, stroke: getComputedStyle(e).fill === "none", k })).filter((p) => (seen.get(p.k) || 0) > 1).map((p) => ({ ...p, real: hexOf(getComputedStyle(p.e)[p.stroke ? "stroke" : "fill"]) }));
  parts.forEach((p, i) => { const put = (c) => { p.e.style[p.stroke ? "stroke" : "fill"] = c; if (!p.stroke && getComputedStyle(p.e).stroke !== "none") p.e.style.stroke = c; }; p.put = put; put(`hsl(205 14% ${88 - i * 8}%)`); p.e.style.cursor = "pointer"; p.e.style.transition = "fill .18s, stroke .18s"; p.e.addEventListener("click", () => { if (over) return; p.mine = pot; put(pot); check.disabled = parts.some((q) => !q.mine); }); });
  const done = () => { if (over) return; over = true; const bad = parts.filter((p) => !fits(p.real, p.mine)); run.done++; log(); mark(!bad.length); hoist(f, !bad.length); if (bad.length) run.wrong.push(f); else run.right++; pots.remove(); check.remove(); $("stage").classList.add("answered"); const go = button("Next", () => { clearTimeout(run?.t); if (run) paintNext(); }, "go"); run.go = go;
    side.append(make("div", { className: `word ${bad.length ? "bad" : "good"}` }, make("p", { className: "verdict" }, make("b", { textContent: bad.length ? `${count(bad.length, "part")} the wrong colour` : pick(GOOD) })), bad.length ? make("div", { className: "versus" }, make("figure", {}, flag(f), make("figcaption", {}, make("b", { textContent: "The real one" })))) : "", why(f), go)); if (!bad.length) { parts.forEach((p) => p.put(p.real)); } go.focus({ preventScroll: true }); };
}
home();
