// Shakespeare: every play and poem, as a book you can page through and search.
// Text: Project Gutenberg's Complete Works (public domain). Word meanings: see gloss.js.
const $ = (id) => document.getElementById(id);
const make = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return e;
};
const button = (text, onclick, className = "") => make("button", { type: "button", textContent: text, onclick, className });

/* ---------- what is remembered ---------- */
const KEY = "ot-shakespeare-v2";
let me = { at: {}, marks: {}, size: 1, night: false, last: "" };
try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* first visit */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* storage is off */ } };

const SKIN = {
  comedy: ["#7d3b1d", "#8c5a1e", "#6b3a2a", "#96552b"], tragedy: ["#4b1219", "#2b1a24", "#5d1a1a", "#3a1016"],
  history: ["#1f3557", "#2a4a6b", "#24304a", "#35506b"], poem: ["#4d5a24", "#3c4a2c", "#5c5a2a", "#445030"],
};
const KINDS = [["", "Everything"], ["tragedy", "Tragedies"], ["comedy", "Comedies"], ["history", "Histories"], ["poem", "Poems"]];
let works = [], book = null, slug = "";
const loaded = new Map();
const load = (s) => {
  if (!loaded.has(s)) loaded.set(s, fetch(`works/${s}.json?v=2`).then((r) => { if (!r.ok) throw Error(r.status); return r.json(); }).catch((e) => { loaded.delete(s); throw e; }));
  return loaded.get(s);
};
const partName = (p, title) => /^\d+$/.test(p.n) ? `Sonnet ${p.n}` : /^[IVX]+$/.test(p.n || "") ? `${p.a ? `Act ${p.a}, ` : "Induction, "}scene ${p.n}` : p.n ? p.n : p.a ? `Act ${p.a}, chorus` : title;
const bare = (t) => t.replace(/_/g, "");

/* ---------- searching ---------- */
// Words may run over a line end, and ’ may be typed as ' or left out.
function pattern(q) {
  const words = q.toLowerCase().replace(/[’‘'`]/g, "").match(/[a-zà-ÿ0-9]+/g);
  if (!words || words.join("").length < 2) return null;
  const w = words.map((x) => [...x].join("[’‘']?"));
  return new RegExp(`(?<![a-zà-ÿ])[’‘]?${w.join("[^a-zà-ÿ0-9]+")}`, "gi");
}
// One long string for each scene, with the place where each line begins.
function scan(w) {
  if (w.scan) return w.scan;
  w.scan = w.parts.map((p) => {
    let text = "", who = ""; const starts = [];
    p.l.forEach((l, j) => {
      if (l[0] === "s") who = l[1];
      if (l[0] === "l" || l[0] === "p") { starts.push([text.length, j, who]); text += `${bare(l[1])}\n`; }
    });
    return { text, starts };
  });
  return w.scan;
}
function look(w, re, who) {
  const out = [];
  scan(w).forEach(({ text, starts }, i) => {
    let k = 0;
    for (const m of text.matchAll(re)) {
      while (k + 1 < starts.length && starts[k + 1][0] <= m.index) k++;
      const [from, j, name] = starts[k];
      if (who && !name.toLowerCase().includes(who)) continue;
      out.push({ i, j, who: name, from: m.index - from, long: m[0].length, text, start: from });
    }
  });
  return out;
}
function quote(h) { // the words found, with a little on each side
  const a = h.start + h.from, z = a + h.long, stop = h.text.indexOf("\n", z);
  let from = h.start, to = stop < 0 ? h.text.length : stop;
  if (a - from > 70) from = h.text.indexOf(" ", a - 60) + 1;
  if (to - z > 90) to = h.text.lastIndexOf(" ", z + 80);
  return [from > h.start ? "… " : "", h.text.slice(from, a), make("mark", { textContent: h.text.slice(a, z).replace(/\n/g, " / ") }), h.text.slice(z, to), to < stop ? " …" : ""];
}

/* ---------- the shelf ---------- */
let search = 0, asking = { q: "", kind: "", who: "" };
function shelf() {
  book = null; $("desk").hidden = true; $("shelf").hidden = false; document.title = "Shakespeare"; hush(); shut(); document.body.classList.remove("dark");
  const rows = make("div", { className: "rows" }), hits = make("div", { className: "hits" });
  const q = make("input", { type: "search", placeholder: "Search every line", ariaLabel: "Search every line", value: asking.q });
  const who = make("input", { type: "search", placeholder: "Spoken by anyone", ariaLabel: "Spoken by", value: asking.who, className: "who" });
  const kind = make("select", { ariaLabel: "Which works" }, KINDS.map(([v, t]) => new Option(t, v, false, v === asking.kind)));
  const order = [["Tragedies", ["tragedy"]], ["Comedies", ["comedy"]], ["Histories and poems", ["history", "poem"]]];
  rows.append(...order.map(([name, kinds]) => make("div", { className: "shelf" }, make("span", { textContent: name }), kinds.flatMap((k) => works.filter((w) => w[2] === k).sort((a, b) => a[3] - b[3])).map(([s, t, kindOf, year, words], i) => {
    const b = make("button", { type: "button", className: `spine${me.at[s] ? " begun" : ""}`, title: `${t}, about ${year}`, onclick: () => openBook(s) }, make("b", { textContent: t }));
    b.style.setProperty("--skin", SKIN[kindOf][(i * 7 + words) % 4]); b.style.setProperty("--tall", 74 + Math.min(20, words / 1500));
    return b;
  }))));
  const last = works.find((w) => w[0] === me.last);
  let wait; const go = () => { asking = { q: q.value, kind: kind.value, who: who.value }; clearTimeout(wait); wait = setTimeout(() => find(rows, hits), 260); };
  q.oninput = who.oninput = kind.onchange = go;
  $("shelf").replaceChildren(
    make("div", { className: "top" }, make("h1", { textContent: "Shakespeare" }), last && button(`Go on with ${last[1]}`, () => openBook(last[0]), "resume"), make("div", { className: "ask" }, q, who, kind)),
    rows, hits);
  if (asking.q) find(rows, hits);
}
async function find(rows, hits) {
  const re = pattern(asking.q), t = ++search, who = asking.who.trim().toLowerCase();
  rows.hidden = !!re; if (!re) return hits.replaceChildren();
  if (!hits.childElementCount) hits.replaceChildren(make("p", { className: "quiet", textContent: "Opening the books." }));
  const pool = works.filter((w) => !asking.kind || w[2] === asking.kind); let missed = 0;
  const got = (await Promise.all(pool.map(async (w) => { try { return [w, look(await load(w[0]), re, who)]; } catch { missed++; return [w, []]; } }))).filter((g) => g[1].length).sort((a, b) => b[1].length - a[1].length);
  if (t !== search) return;
  const all = got.reduce((n, g) => n + g[1].length, 0), most = got[0]?.[1].length || 1;
  hits.replaceChildren(
    make("p", { className: "quiet", textContent: all ? `Found ${all.toLocaleString()} ${all === 1 ? "time" : "times"} in ${got.length} ${got.length === 1 ? "work" : "works"}.` : "No line like that." }),
    missed ? make("p", { className: "quiet", textContent: `${missed} of the books would not load, so this may not be all of it.` }) : "",
    ...got.map(([w, list], n) => {
      const box = make("details", { open: n < 3 }), bar = make("i"); bar.style.width = `${Math.max(2, list.length / most * 100)}%`;
      box.append(make("summary", {}, make("b", { textContent: w[1] }), make("span", {}, bar), make("small", { textContent: list.length })));
      const fill = (upto) => { box.querySelectorAll("button").forEach((b) => b.remove()); box.append(...list.slice(0, upto).map((h) => hitRow(h, w[0], w[1])), ...(list.length > upto ? [button(`Show ${Math.min(100, list.length - upto)} more`, () => fill(upto + 100), "more")] : [])); };
      if (box.open) fill(5); else box.addEventListener("toggle", () => { if (box.open && !box.querySelector("button")) fill(12); });
      return box;
    }));
}
const hitRow = (h, s, title) => {
  const w = loaded.get(s), row = make("button", { type: "button", onclick: () => openBook(s, h.i, h.j, asking.q) }, make("span", {}, quote(h)), make("small"));
  w.then((b) => { row.lastChild.textContent = [h.who && h.who.toLowerCase().replace(/(^|[ -])\w/g, (c) => c.toUpperCase()), partName(b.parts[h.i], title)].filter(Boolean).join(", "); });
  return row;
};

/* ---------- setting the book ---------- */
let els = [], pageOf = [], heads = [], page = 0, pages = 1, leaf = 0, two = true;
const inked = (t) => t.split("_").map((s, i) => i % 2 ? make("em", { textContent: s }) : s);
async function openBook(s, i, j, words = "") {
  let w; try { w = await load(s); } catch { $("shelf").append(make("p", { textContent: "That book would not open. Check the connection and try again." })); return; }
  book = w; slug = s; const info = works.find((x) => x[0] === s);
  $("shelf").hidden = true; $("desk").hidden = false; $("title").textContent = w.t; document.title = w.t; shut();
  const text = $("text"), all = document.createDocumentFragment(); els = []; heads = [];
  const put = (e, part, line) => { all.append(e); els.push({ e, part, line }); return e; };
  put(make("div", { className: "front" }, make("small", { textContent: "William Shakespeare" }), make("h1", { textContent: w.t }), make("small", { textContent: `About ${info[3]}` })), -1, 0);
  if (w.cast.length) {
    put(make("h3", { textContent: "The characters", className: "opens" }), -1, 1);
    w.cast.forEach((c, k) => put(make("p", { className: "cast", textContent: bare(c) }), -1, 2 + k));
    if (w.set) put(make("p", { className: "way", textContent: w.set }), -1, 500);
  }
  let act = null;
  w.parts.forEach((p, k) => {
    if ((p.a || "") !== act && p.a) put(make("h2", { textContent: `Act ${p.a}`, className: "opens" }), k, -2);
    const first = act === null || ((p.a || "") !== act && !p.a); act = p.a || "";
    heads[k] = els.length; put(make("h3", { className: first && !p.a ? "opens" : "" , textContent: /^\d+$/.test(p.n) ? p.n : /^[IVX]+$/.test(p.n || "") ? `Scene ${p.n}` : p.n || (p.a ? "Chorus" : w.t) }), k, -1);
    if (p.p) put(make("p", { className: "place", textContent: bare(p.p) }), k, -1);
    p.l.forEach((l, n) => {
      const e = make("p", { className: { s: "who", l: "l", p: "prose", d: "way", b: "gap" }[l[0]] }, l[0] === "b" ? "" : l[0] === "l" || l[0] === "p" ? inked(l[1]) : bare(l[1]));
      if (l[2]) e.style.setProperty("--in", l[2]);
      put(e, k, n);
    });
  });
  put(make("p", { className: "end", textContent: "The end" }), w.parts.length - 1, 1e6);
  text.replaceChildren(all); text.classList.toggle("sonnets", s === "sonnets");
  const was = me.at[s];
  lay(i === undefined ? was || [-1, 0] : [i, j ?? -2]);
  hunt(words, i === undefined ? null : [i, j]);
}
// Columns do the page breaking. Each column is one page.
function lay(at = me.at[slug] || [-1, 0], again = false) {
  if (!book) return;
  clearLeaf(); hush();
  document.body.classList.toggle("dark", me.night); $("night").textContent = me.night ? "Light" : "Dark";
  const win = $("window"), text = $("text"); two = innerWidth > 860;
  document.documentElement.style.setProperty("--type", me.size);
  const gap = two ? Math.round(Math.min(150, win.clientWidth * .115)) : 40, col = two ? Math.floor((win.clientWidth - gap) / 2) : win.clientWidth;
  leaf = col + gap; text.style.columnWidth = `${col}px`; text.style.columnGap = `${gap}px`; text.style.width = `${two ? col * 2 + gap : col}px`; text.style.transform = "none";
  const left = text.getBoundingClientRect().left;
  pageOf = els.map(({ e }) => Math.round(((e.getClientRects()[0] || e.getBoundingClientRect()).left - left) / leaf - .2));
  const r = [...els.at(-1).e.getClientRects()].at(-1); pages = Math.round((r.left - left) / leaf - .2) + 1;
  const tall = win.clientHeight; $("slide").max = pages - 1; show(pageFor(at));
  if (win.clientHeight !== tall && !again) lay(at, true); // the line under the page was empty until now, and filling it moved the page breaks
}
function indexFor([part, line]) { let k = els.findIndex((x) => x.part === part && x.line >= line); if (k < 0) k = els.findIndex((x) => x.part >= part); return Math.max(0, k); }
const pageFor = (at) => pageOf[indexFor(at)] || 0;
const firstOn = (p) => { let k = pageOf.findIndex((x) => x >= p); if (k < 0) k = els.length - 1; return k; };
function show(p) {
  page = Math.max(0, Math.min(pages - 1, p)); if (two) page -= page % 2;
  $("text").style.transform = `translateX(${-page * leaf}px)`;
  const k = firstOn(page), here = els[k], side = [...$("folio").children];
  side[0].textContent = page ? page + 1 : ""; side[1].textContent = two && page + 1 < pages ? page + 2 : "";
  $("prev").disabled = page <= 0; $("next").disabled = page + (two ? 2 : 1) >= pages;
  $("slide").value = page; $("slide").style.setProperty("--done", `${pages > 1 ? page / (pages - 1) * 100 : 0}%`);
  $("count").textContent = `Page ${page + 1} of ${pages}`; $("where").textContent = here.part < 0 ? "" : partName(book.parts[here.part], "");
  me.at[slug] = [here.part, here.line]; me.last = slug; save(); ribbon(); hush();
}

/* ---------- turning a page ---------- */
const still = matchMedia("(prefers-reduced-motion: reduce)");
let turning = null;
function clearLeaf() { if (turning) { clearTimeout(turning.t); turning.e.remove(); turning = null; } }
// A copy of one page, made of only the lines on it.
function copyPage(p) {
  const win = $("window").getBoundingClientRect(), x0 = win.left + (p - page) * leaf, out = make("div", { className: "copy" }), from = Math.max(0, firstOn(p) - 1);
  for (let k = from; k < els.length && pageOf[k] <= p; k++) {
    const rects = [...els[k].e.getClientRects()]; let above = 0;
    for (const r of rects) {
      if (Math.abs(r.left - x0) < leaf / 2) { const c = els[k].e.cloneNode(true); c.style.cssText += `;position:absolute;margin:0;left:${r.left - x0}px;top:${r.top - win.top - above}px;width:${r.width}px`; if (rects.length > 1) { c.style.clipPath = `inset(${above}px -9px ${Math.max(0, rects.reduce((n, q) => n + q.height, 0) - above - r.height)}px -9px)`; } out.append(c); break; }
      above += r.height;
    }
  }
  return out;
}
function step(by) {
  if (!book) return;
  clearLeaf(); const jump = two ? 2 : 1, to = page + by * jump;
  if (to < 0 || to >= pages) return;
  if (still.matches || document.hidden) return show(to);
  const spread = $("spread"), box = $("window").getBoundingClientRect(), edge = spread.getBoundingClientRect();
  const stage = make("div", { className: "stage" }), inside = (c, right) => { c.style.left = `${box.left - edge.left - (right ? edge.width / 2 : 0) + (right ? leaf : 0)}px`; c.style.top = `${box.top - edge.top}px`; c.style.width = `${leaf}px`; c.style.height = `${box.height}px`; return c; };
  if (two) {
    const stay = by > 0 ? copyPage(page) : copyPage(page + 1), front = by > 0 ? copyPage(page + 1) : copyPage(page); show(to);
    const back = by > 0 ? copyPage(page) : copyPage(page + 1);
    stage.append(make("div", { className: `half ${by > 0 ? "lhs" : "rhs"}` }, inside(stay, by < 0)));
    stage.append(make("div", { className: `sheet ${by > 0 ? "on" : "back"}` }, make("div", { className: `face ${by > 0 ? "rhs" : "lhs"}` }, inside(front, by > 0)), make("div", { className: `face under ${by > 0 ? "lhs" : "rhs"}` }, inside(back, by < 0))));
  } else {
    const c = copyPage(page); show(to);
    stage.append(make("div", { className: `whole ${by > 0 ? "off" : "offback"}` }, inside(c, false)));
  }
  spread.append(stage); turning = { e: stage, t: setTimeout(clearLeaf, two ? 560 : 260) };
}
const leap = (at) => { clearLeaf(); show(pageFor(at)); };

/* ---------- the drawer: contents, bookmarks, search ---------- */
let open = "", words = "", found = [], now = -1;
function shut() { open = ""; $("drawer").hidden = true; for (const b of ["contents", "seek"]) $(b).classList.remove("on"); }
function drawer(which) {
  if (open === which) return shut(); open = which; const d = $("drawer"); d.hidden = false; d.className = which; $("contents").classList.toggle("on", which === "contents"); $("seek").classList.toggle("on", which === "seek");
  const go = (at) => () => { leap(at); if (!two || innerWidth < 1100) shut(); };
  if (which === "contents") {
    const here = els[firstOn(page)].part, list = make("div", { className: slug === "sonnets" ? "grid" : "" }), marks = me.marks[slug] || []; let act = null;
    if (book.cast.length) list.append(make("button", { type: "button", onclick: go([-1, 1]) }, make("span", { textContent: "The characters" }), make("small", { textContent: pageFor([-1, 1]) + 1 })));
    book.parts.forEach((p, k) => {
      if (p.a && p.a !== act) list.append(make("h3", { textContent: `Act ${p.a}` })); act = p.a;
      const b = make("button", { type: "button", onclick: go([k, -2]), className: k === here ? "here" : "" }, make("span", { textContent: /^\d+$/.test(p.n) ? p.n : /^[IVX]+$/.test(p.n || "") ? `${p.n}. ${bare(p.p || "")}` : p.n || (p.a ? "Chorus" : book.t) }), make("small", { textContent: pageOf[heads[k]] + 1 }));
      list.append(b);
    });
    d.replaceChildren(...(marks.length ? [make("h3", { textContent: "Bookmarks" }), ...marks.map((m) => make("button", { type: "button", onclick: go(m) }, make("span", { textContent: m[2] }), make("small", { textContent: pageFor(m) + 1 })))] : []), list);
    d.querySelector(".here")?.scrollIntoView({ block: "center" });
  } else {
    const box = make("input", { type: "search", placeholder: `Search ${book.t}`, ariaLabel: "Search this book", value: words }), out = make("div"); let wait;
    box.oninput = () => { clearTimeout(wait); wait = setTimeout(() => { hunt(box.value); list(); }, 160); };
    box.onkeydown = (e) => { if (e.key === "Enter" && found.length) { e.preventDefault(); toHit((now + (e.shiftKey ? found.length - 1 : 1)) % found.length); } };
    const list = () => out.replaceChildren(make("p", { className: "quiet", textContent: !pattern(words) ? "Enter goes to the next one." : found.length ? `Found ${found.length} ${found.length === 1 ? "time" : "times"}.` : "Not in this one." }), ...found.slice(0, 400).map((h, k) => make("button", { type: "button", className: k === now ? "here" : "", onclick: () => { toHit(k); if (innerWidth < 1100) shut(); } }, make("span", {}, quote(h)), make("small", { textContent: pageFor([h.i, h.j]) + 1 }))));
    d.replaceChildren(box, out); list(); box.focus();
  }
}
const glow = globalThis.CSS?.highlights && globalThis.Highlight;
function hunt(q, at) {
  words = q || ""; const re = pattern(words); found = re ? look(book, re, "") : []; now = at ? found.findIndex((h) => h.i === at[0] && h.j === at[1]) : -1; paint();
}
function toHit(k) { now = k; const h = found[k]; leap([h.i, h.j]); paint(); document.querySelectorAll("#drawer .here").forEach((b) => b.classList.remove("here")); $("drawer").querySelectorAll("button")[k]?.classList.add("here"); }
function paint() { // colour the words found, without touching the page
  if (!glow) return; CSS.highlights.delete("found"); CSS.highlights.delete("now"); if (!found.length) return;
  const place = new Map(els.map((x) => [`${x.part}.${x.line}`, x.e])), all = [], one = [];
  found.forEach((h, k) => {
    let from = h.from, left = h.long, j = h.j;
    while (left > 0) {
      const e = place.get(`${h.i}.${j}`); if (!e) break;
      const size = e.textContent.length, take = Math.min(left, size - from);
      if (take > 0) { const r = document.createRange(), a = spot(e, from), z = spot(e, from + take); r.setStart(...a); r.setEnd(...z); (k === now ? one : all).push(r); }
      left -= take + 1; from = 0; const l = book.parts[h.i].l; do j++; while (l[j] && l[j][0] !== "l" && l[j][0] !== "p"); if (!l[j]) break;
    }
  });
  CSS.highlights.set("found", new Highlight(...all)); CSS.highlights.set("now", new Highlight(...one));
}
function spot(e, n) { const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let t, last = null; while ((t = walk.nextNode())) { last = t; if (n <= t.length) return [t, n]; n -= t.length; } return [last || e, last ? last.length : 0]; }

/* ---------- bookmarks ---------- */
const markHere = () => (me.marks[slug] || []).findIndex((m) => { const p = pageFor(m); return p >= page && p < page + (two ? 2 : 1); });
function ribbon() { const on = markHere() >= 0; $("ribbon").hidden = !on; $("mark").classList.toggle("on", on); }
$("mark").onclick = () => {
  const list = me.marks[slug] ||= [], at = markHere();
  if (at >= 0) list.splice(at, 1);
  else { let k = firstOn(page); while (k < els.length - 1 && !/\b(l|prose)\b/.test(els[k].e.className)) k++; if (pageOf[k] > page + 1) k = firstOn(page); const x = els[k], t = x.e.textContent; list.push([x.part, x.line, t.length > 60 ? `${t.slice(0, 58).replace(/\s\S*$/, "")} …` : t]); list.sort((a, b) => a[0] - b[0] || a[1] - b[1]); }
  save(); ribbon(); if (open === "contents") { open = ""; drawer("contents"); }
};

/* ---------- controls ---------- */
$("prev").onclick = () => step(-1); $("next").onclick = () => step(1); $("back").onclick = shelf;
$("contents").onclick = () => drawer("contents"); $("seek").onclick = () => drawer("seek");
$("slide").oninput = () => { clearLeaf(); show(+$("slide").value); };
const size = (by) => { me.size = Math.max(.8, Math.min(1.5, Math.round((me.size + by) * 10) / 10)); save(); const at = me.at[slug]; lay(at); };
$("smaller").onclick = () => size(-.1); $("larger").onclick = () => size(.1); $("night").onclick = () => { me.night = !me.night; save(); lay(); };
addEventListener("keydown", (e) => {
  if (!book) return;
  if ((e.ctrlKey || e.metaKey) && e.key === "f") { e.preventDefault(); if (open !== "seek") drawer("seek"); else $("drawer").querySelector("input").select(); return; }
  if (e.key === "Escape") return !$("gloss").hidden ? hush() : open ? shut() : shelf();
  if (e.target.closest("input, select") || e.ctrlKey || e.altKey || e.metaKey) return;
  if (["ArrowRight", "PageDown"].includes(e.key) || (e.key === " " && e.target === document.body)) { e.preventDefault(); step(1); }
  if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); step(-1); }
  if (e.key === "Home") show(0); if (e.key === "End") show(pages - 1);
});
let drag = null, swiped = false, wheel = 0;
$("spread").addEventListener("touchstart", (e) => { drag = e.touches[0].clientX; swiped = false; }, { passive: true });
$("spread").addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - drag; if (Math.abs(d) > 50) { swiped = true; step(d < 0 ? 1 : -1); } });
$("spread").addEventListener("wheel", (e) => { if (e.ctrlKey || Date.now() - wheel < 420 || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 12) return; wheel = Date.now(); step((e.deltaY || e.deltaX) > 0 ? 1 : -1); }, { passive: true });
let resized; addEventListener("resize", () => { clearTimeout(resized); resized = setTimeout(() => lay(), 150); });

/* ---------- what a word means ---------- */
const hush = () => { $("gloss").hidden = true; }; let asked = 0;
$("window").addEventListener("click", async (e) => {
  if (swiped) { swiped = false; return; }
  if (!$("gloss").hidden) return hush(); if (String(getSelection())) return;
  const pos = document.caretPositionFromPoint?.(e.clientX, e.clientY), r = pos ? null : document.caretRangeFromPoint?.(e.clientX, e.clientY), node = pos?.offsetNode || r?.startContainer, n = pos ? pos.offset : r?.startOffset;
  if (!node || node.nodeType !== 3 || !node.parentElement.closest(".l, .prose")) return;
  const s = node.data, isW = (c) => c && /[A-Za-zÀ-ÿ’-]/.test(c); let a = n, z = n; while (isW(s[a - 1])) a--; while (isW(s[z])) z++;
  const word = s.slice(a, z).replace(/^[’-]+(?=\w{3})|[-]+$/g, "").replace(/’$/, ""); if (!/[A-Za-z]/.test(word)) return;
  const range = document.createRange(); range.setStart(node, a); range.setEnd(node, z); const at = range.getBoundingClientRect(); if (e.clientX < at.left - 6 || e.clientX > at.right + 6 || e.clientY < at.top - 6 || e.clientY > at.bottom + 6) return;
  const box = $("gloss"), t = ++asked, put = (...kids) => { box.replaceChildren(make("b", { textContent: word }), ...kids.filter(Boolean)); box.hidden = false; const h = box.offsetHeight; box.style.left = `${Math.max(12, Math.min(innerWidth - box.offsetWidth - 12, at.left))}px`; box.style.top = `${at.bottom + h + 12 > innerHeight ? Math.max(8, at.top - h - 6) : at.bottom + 6}px`; };
  put(make("p", { textContent: "Looking it up." }));
  const spot = els.find((x) => x.e.contains(node)), k = els.indexOf(spot), part = book.parts[spot?.part] || {}, near = new Set(); for (const x of els.slice(Math.max(0, k - 3), k + 4)) if (x.part === spot.part) words_(x.e.textContent).forEach((v) => near.add(v));
  let line = 1; for (const [kind, text] of (part.l || []).slice(0, spot?.line || 0)) if (kind === "l") line++; else if (kind === "p") line += Math.max(1, Math.round(text.length / 62));
  if (spot && part.l?.[spot.line]?.[0] === "p") line += Math.round(n / 62); const here = { code: CODES[slug], act: part.a ? ROMAN[part.a] || 0 : 0, scene: ROMAN[part.n] || +part.n || 1, line, near, plain: words_(word)[0] || "", ...beside(s, a, z) };
  try {
    const m = await meaning(word, here); if (t !== asked) return; if (!m) return put(make("p", { textContent: "Not in the glossaries or the dictionary. It may be a name." }));
    const same = m.head.toLowerCase() === word.toLowerCase(); put(make("small", { textContent: [same ? "" : m.head, m.pos].filter(Boolean).join(", ") }), m.here ? make("p", { className: "here", textContent: m.here }) : null, ...(m.usual || []).map((d, i) => make("p", { className: i ? "" : "here", textContent: d })), m.more?.length ? make("small", { textContent: m.here ? "Elsewhere in Shakespeare" : "In Shakespeare it can also mean" }) : null, ...(m.more || []).map((d) => make("p", { textContent: d })), make("cite", { textContent: m.from }));
  } catch { if (t === asked) put(make("p", { textContent: "The dictionary did not answer." })); }
});

fetch("works/index.json?v=2").then((r) => { if (!r.ok) throw Error(r.status); return r.json(); }).then(async (w) => {
  works = w; await Promise.race([Promise.all(['400 20px "IM Fell DW Pica"', 'italic 400 20px "IM Fell DW Pica"', '400 20px "IM Fell English SC"', '400 20px "Source Serif 4"'].map((f) => document.fonts?.load(f))), new Promise((r) => setTimeout(r, 900))]).catch(() => {});
  const [s, i] = location.hash.slice(1).split("/"); if (works.some((x) => x[0] === s)) openBook(s, i ? +i : undefined); else shelf();
  document.fonts?.addEventListener?.("loadingdone", () => { if (book) lay(); }); // a letter shape that came late moves the page breaks
}).catch(() => $("shelf").replaceChildren(make("h1", { textContent: "Shakespeare" }), make("p", { textContent: location.protocol === "file:" ? "This one needs the site running. Open it from owentools instead of the folder." : "The books would not load. Reload the page to try again." })));
