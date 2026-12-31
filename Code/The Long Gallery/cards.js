"use strict";
/* Linked words in the prose, and the cards that open over them.
   Text in the data files marks its links as [[pQ90|Paris]], [[aQ5582|Vincent van Gogh]]
   or [[mcubism|Cubism]]. */

/* Small DOM builder. Text always goes in as text, never as markup. */
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "style") for (const [p, x] of Object.entries(v)) n.style.setProperty(p, x);
    else if (k.startsWith("on") || k in n) n[k] = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids.flat().filter(k => k || k === 0));
  return n;
}
const outLink = (href, text) => el("a", { href, target: "_blank", rel: "noopener", draggable: false }, text);

const LINKED = /\[\[([pam])([^|\]]+)\|([^\]]+)\]\]/g;
const plain = s => (s || "").replace(LINKED, "$3");
function rich(s) {
  const out = [];
  let from = 0;
  for (const m of (s || "").matchAll(LINKED)) {
    out.push(s.slice(from, m.index), term(m[1], m[2], m[3]));
    from = m.index + m[0].length;
  }
  out.push((s || "").slice(from));
  return out;
}
function term(type, id, words) {
  if (type === "m") return el("a", { className: "term", href: "#movement/" + id, draggable: false }, words);
  if (type === "p") return el("button", { className: "term place", type: "button", "data-place": id }, words);
  const who = window.PEOPLE?.[id];
  if (!who?.w) return words;
  const a = el("a", { href: "#artist/" + id });
  a.className = "term";
  a.dataset.artist = id;
  a.draggable = false;
  a.append(words);
  return a;
}

{
const card = el("div", { id: "card", popover: "manual", role: "tooltip" });
document.body.append(card);

/* Places and the map are only fetched once somebody might want them. */
const wanted = {};
const need = file => wanted[file] ||= new Promise((ok, no) =>
  document.head.append(el("script", { src: `data/${file}.js`, onload: ok, onerror: () => { delete wanted[file]; no(); } })));
addEventListener("load", () => setTimeout(() => { need("places").then(() => need("atlas")).catch(() => {}); }, 1200));

/* ---------------- the map ---------------- */
const INK = { sea: "#bcd0d3", land: "#f3eddf", here: "#e6c583", line: "#a8987a", text: "#5a4f3f", dot: "#b3261e" };
function outline(g, rings, X, Y) {
  g.beginPath();
  for (const r of rings) {
    let x = r[0], y = r[1];
    g.moveTo(X(x / 50), Y(y / 50));
    for (let i = 2; i < r.length; i += 2) g.lineTo(X((x += r[i]) / 50), Y((y += r[i + 1]) / 50));
    g.closePath();
  }
}
let world;
function worldMap(W, H, dpr) {
  if (world) return world;
  world = el("canvas", { width: W * dpr, height: H * dpr });
  const g = world.getContext("2d");
  g.scale(dpr, dpr);
  g.fillStyle = "#e4ecec"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#8f8775";
  for (const c of ATLAS) { outline(g, c.p, x => (x + 180) / 360 * W, y => (84 - y) / 142 * H); g.fill(); }
  return world;
}
function drawMap(cv, p) {
  const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), g = cv.getContext("2d");
  cv.width = W * dpr; cv.height = H * dpr;
  g.scale(dpr, dpr);
  // About 1,300 km across for a town, much more for a country.
  const k = W / (p.nation ? 34 : 13), flat = Math.max(.25, Math.cos(p.y * Math.PI / 180));
  const X = x => W / 2 + (x - p.x) * k * flat, Y = y => H / 2 - (y - p.y) * k;
  g.fillStyle = INK.sea; g.fillRect(0, 0, W, H);
  g.lineJoin = "round"; g.strokeStyle = INK.line; g.lineWidth = .8;
  const home = p.nation ? p.n : p.c;
  for (const c of ATLAS) {
    outline(g, c.p, X, Y);
    g.fillStyle = c.n === home ? INK.here : INK.land;
    g.fill("evenodd"); g.stroke();
  }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK.text;
  g.font = '500 12px "Alegreya Sans", sans-serif';
  const taken = [[W / 2 - 14, H / 2 - 14, W / 2 + 14, H / 2 + 14], [W - 88, H - 46, W, H]];
  for (const c of [...ATLAS].sort((a, b) => a.r - b.r)) {
    const x = X(c.x), y = Y(c.y), w = g.measureText(c.n).width / 2 + 3;
    if (x < w || x > W - w || y < 9 || y > H - 9 || taken.some(t => x + w > t[0] && x - w < t[2] && y + 8 > t[1] && y - 8 < t[3])) continue;
    taken.push([x - w, y - 8, x + w, y + 8]);
    g.fillText(c.n, x, y);
  }
  const x = W / 2, y = H / 2;
  g.beginPath(); g.arc(x, y, 5, 0, 7);
  g.fillStyle = INK.dot; g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke();
  // where in the world
  const w = 84, h = 42, l = W - w - 4, t = H - h - 4;
  g.drawImage(worldMap(w, h, dpr), l, t, w, h);
  g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.strokeRect(l, t, w, h);
  g.fillStyle = INK.dot; g.beginPath(); g.arc(l + (p.x + 180) / 360 * w, t + (84 - p.y) / 142 * h, 3, 0, 7); g.fill();
}

/* ---------------- what goes on a card ---------------- */
function placeCard(id) {
  const p = window.PLACES?.[id];
  if (!p) return [el("p", {}, "Finding the map…")];
  const map = el("canvas", { role: "img", "aria-label": `Map showing ${p.n}` });
  const photo = p.i && el("figure", {}, el("img", { src: p.i, alt: `${p.of || p.n} today`, onerror: e => {
    e.target.closest("figure").remove(); card.classList.remove("two");
    if (window.ATLAS) drawMap(map, p);
    place();
  } }));
  card.classList.toggle("two", !!photo);
  card.draw = () => window.ATLAS ? drawMap(map, p) : need("atlas").then(() => map.isConnected && drawMap(map, p)).catch(() => {});
  return [el("div", { className: "pair" }, el("figure", {}, map), photo),
    el("h4", {}, p.n, p.c && el("span", {}, p.c)),
    p.i && el("small", {}, p.of ? `Photo: ${p.of}, the capital. ` : "Photo: ", outLink(p.p, p.l || "Wikimedia Commons"))];
}
function artistCard(id) {
  const a = PEOPLE[id];
  const line = (k, date, at) => (date || at) && el("p", {}, el("span", {}, k), [date, at].filter(Boolean).join(", "));
  return [el("div", { className: "who" },
    a.f && el("figure", {}, el("img", { src: a.f, alt: `${a.s ? "Self-portrait" : "Portrait"} of ${a.n}`,
      onerror: e => { e.target.closest("figure").remove(); place(); } }),
      el("figcaption", {}, a.s ? "Self-portrait" + (a.s > 1 ? `, ${a.s}` : "") : "Portrait")),
    el("div", {}, el("h4", {}, a.n), line("Born", a.b, a.bi), line("Died", a.d, a.di),
      el("a", { className: "go", href: "#artist/" + id }, "Visit gallery")))];
}

/* ---------------- opening and closing ---------------- */
const WAIT = 500; // how long to rest on a word before its card opens
let over = null, next = null, opening, closing;
const forget = () => { clearTimeout(opening); next = null; };
function place() {
  if (!over?.isConnected) return hide();
  const t = over.getClientRects()[0] || over.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight, gap = 9;
  const x = Math.max(10, Math.min(innerWidth - w - 10, t.left + t.width / 2 - w / 2));
  const y = t.top - h - gap > 8 ? t.top - h - gap : Math.max(8, Math.min(innerHeight - h - 8, t.bottom + gap));
  card.style.left = x + "px"; card.style.top = y + "px";
}
function show(t) {
  forget();
  clearTimeout(closing);
  if (over === t) return;
  hide();
  over = t;
  const id = t.dataset.place;
  card.className = id ? "isPlace" : "isArtist";
  card.draw = null;
  // Anything outside an open dialog is inert, so the card moves inside it.
  (document.querySelector("dialog[open]") || document.body).append(card);
  const fill = () => {
    card.replaceChildren(...(id ? placeCard(id) : artistCard(t.dataset.artist)).filter(Boolean));
    card.draw?.();
    place();
  };
  card.showPopover?.();
  t.setAttribute("aria-describedby", "card");
  fill();
  if (id && !window.PLACES) need("places").then(() => over === t && fill()).catch(() => {
    if (over === t) card.replaceChildren(el("p", {}, "The map wouldn’t load. Check your connection."));
  });
}
function hide() { forget(); shut(); }
function shut() {
  clearTimeout(closing);
  over?.removeAttribute("aria-describedby");
  over = null;
  if (card.matches(":popover-open")) card.hidePopover();
}
window.hideCard = hide;
const termAt = e => e.target.closest?.("[data-place], [data-artist]");
const leave = () => { clearTimeout(closing); closing = setTimeout(shut, 220); };
function soon(t) {
  if (t === next) return;
  forget();
  next = t;
  opening = setTimeout(() => t.isConnected && show(t), WAIT);
  // Fetch its picture meanwhile, so the card opens complete.
  const pic = t.dataset.place ? window.PLACES?.[t.dataset.place]?.i : PEOPLE[t.dataset.artist]?.f;
  if (pic) new Image().src = pic;
}

document.addEventListener("pointerover", e => {
  if (e.pointerType !== "mouse" || e.buttons) return;
  const t = termAt(e);
  if (t && t !== over) soon(t); else forget();
  if (t && t === over || card.contains(e.target)) clearTimeout(closing);
  else if (over) leave();
});
document.documentElement.addEventListener("pointerleave", forget);
document.addEventListener("focusin", e => {
  const t = termAt(e);
  if (t === over && t || card.contains(e.target)) return;
  if (over) hide();
  if (t && t.matches(":focus-visible")) soon(t);
});
// A finger cannot hover: the first tap opens the card, which holds the way in.
let touch = false;
document.addEventListener("pointerdown", e => {
  touch = e.pointerType !== "mouse";
  if (over && !card.contains(e.target) && !termAt(e)) hide();
}, true);
document.addEventListener("click", e => {
  const t = termAt(e);
  if (!t) return;
  if (t.dataset.place) { e.preventDefault(); show(t); }
  else if (touch && over !== t) { e.preventDefault(); show(t); }
  else hide();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && over) { e.preventDefault(); e.stopPropagation(); hide(); }
}, true);
addEventListener("hashchange", hide);
}
