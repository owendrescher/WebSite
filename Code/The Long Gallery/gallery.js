"use strict";
{
const $ = id => document.getElementById(id);
const track = $("track"), PEOPLE = window.PEOPLE || {}, DAILY = window.DAILY || [];
// The walk starts at the newest movement and goes back in time, wing by wing.
const WINGS = [...new Set((window.MOVEMENTS || []).map(m => m.wing))].reverse();
const MOVEMENTS = [...window.MOVEMENTS || []].sort((a, b) => WINGS.indexOf(a.wing) - WINGS.indexOf(b.wing) || b.from - a.from || b.to - a.to);
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const DAY = 864e5;
const upper = s => s ? s[0].toUpperCase() + s.slice(1) : "";

/* ---------------- which day, which artist ---------------- */
// Days are counted on the viewer's own calendar, so the room changes at their midnight.
const todayNo = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY; };
const artistOn = day => DAILY[((day % DAILY.length) + DAILY.length) % DAILY.length];
const isoOf = day => new Date(day * DAY).toISOString().slice(0, 10);
const say = (day, opts) => new Date(day * DAY).toLocaleDateString(undefined, { timeZone: "UTC", ...opts });
const years = a => a.born && a.died ? `${a.born}–${a.died}` : a.born ? `born ${a.born}` : a.died ? `died ${a.died}` : "";

/* ---------------- finding the way ----------------
   #                    the lobby
   #today, #2026-12-04  the artist of that day
   #artist/Q5582        any artist's gallery
   #movements/cubism    the walk through the movements, at Cubism
   #movement/cubism     the Cubism room
   #artists             every name                        */
let day = null, openedOn, room, at = 0;
const rooms = {}, coming = {};
// Each room file calls openRoom({...}). Scripts, unlike fetch(), also work from file://.
window.openRoom = r => { rooms[r.id] = r; };
const fetchRoom = id => rooms[id] ? Promise.resolve() : coming[id] ||= new Promise(done => {
  document.head.append(el("script", { src: `data/rooms/${id}.js`, onload: done, onerror: () => { delete coming[id]; done(); } }));
});

// What an address leads to: which room file it needs, the wall colour, and how to show it.
function route(hash = location.hash) {
  const [place, id] = hash.slice(1).split("/"), date = /^(\d{4})-(\d\d)-(\d\d)$/.exec(place), now = todayNo();
  const gallery = (id, wall, here, d = null) => ({ id, wall, here, day: d, show: () => { day = d; rooms[id] ? hang(rooms[id]) : notice("This room wouldn’t open. Check your connection and reload."); } });
  if (!DAILY.length) return { wall: "slate", here: "", show: () => notice("The collection is missing. Run build_data.py to create it.") };
  if (date || place === "today") {
    const asked = date ? Date.UTC(date[1], date[2] - 1, date[3]) / DAY : now, d = Number.isFinite(asked) ? Math.min(asked, now) : now;
    return gallery(artistOn(d), PEOPLE[artistOn(d)].w, "today", d);
  }
  const m = MOVEMENTS.find(m => m.id === id);
  if (place === "artist" && PEOPLE[id]?.w) return gallery(id, PEOPLE[id].w, "artists");
  if (place === "movement" && m) return gallery(id, m.wall, "movements");
  if (place === "movements") return { wall: (m || MOVEMENTS[0]).wall, here: place, show: () => walk(id) };
  if (place === "artists") return { wall: "green", here: place, show: namesWall };
  return { wall: "slate", here: "", show: lobby };
}
function enter(to) {
  openedOn = todayNo();
  if (last.on !== openedOn) newDay();
  day = null; room = null;
  document.body.dataset.wall = to.wall;
  for (const a of document.querySelectorAll("[data-room]"))
    a.dataset.room === to.here ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  to.show();
}

/* ---------------- going from room to room ----------------
   Through a doorway: the view moves into it until the next room surrounds you.
   Home again: back out of the same doorway. Anywhere else: the pictures change on the wall. */
const scene = document.querySelector(".scene"), veil = $("veil");
const pause = ms => new Promise(done => setTimeout(done, ms));
let trip = 0, moves = [], camefrom = "", lasthash = "";
const move = (n, frames, duration, easing = "ease") => { const a = n.animate(frames, { duration, easing, fill: "both" }); moves.push(a); return a; };
const stopMoves = () => { moves.forEach(a => a.cancel()); moves = []; };
function doorTo(hash, section) {
  const near = [...track.querySelectorAll(".door[href]")].filter(d => { const b = d.getBoundingClientRect(); return b.width && b.right > 0 && b.left < innerWidth; });
  // In the lobby everything lies behind one of the three doors.
  return near.find(d => d.getAttribute("href") === hash) || near.find(d => section && d.dataset.leads === section);
}
// The wall, moved and enlarged until this doorway fills the window.
function inside(door) {
  const b = door.querySelector(".way").getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height * .48;
  return { transformOrigin: `${x}px ${y}px`,
    transform: `translate(${innerWidth / 2 - x}px,${innerHeight / 2 - y}px) scale(${Math.max(innerWidth / b.width, innerHeight / b.height) * 1.12})` };
}
// Which way the walls pass: along the menu, deeper into a section, or on to a later day.
function heading(from, to) {
  const spot = h => { const p = h.slice(1).split("/")[0], r = route(h); return [["today", "movements", "artists"].indexOf(r.here), /^(artist|movement)$/.test(p) ? 1 : 0, r.day ?? 0]; };
  const a = spot(from), b = spot(to), i = a.findIndex((x, n) => x !== b[n]);
  return i < 0 || b[i] > a[i] ? 1 : -1;
}
const outside = k => ({ transformOrigin: k.transformOrigin, transform: "none" });
async function picturesReady(most) {
  const list = [...track.querySelectorAll(".frame img, .way img")].filter(i => i.src && i.getBoundingClientRect().left < innerWidth);
  await Promise.race([Promise.all(list.map(i => i.decode().catch(() => {}))), pause(most)]);
}
async function travel() {
  const mine = ++trip, to = route(), hash = location.hash, left = camefrom, before = lasthash, gone = () => mine !== trip;
  const lucky = !!drawn && drawn === hash; // by the Random link, or straight through the portrait in the lobby
  drawn = "";
  camefrom = to.here; lasthash = hash;
  remember();
  if (lucky) {
    last.chance = { src: PEOPLE[to.id].f || PEOPLE[to.id].t, wall: to.wall, room: to.id, spot: -1 };
    last.newest = "artists";
    keep("places", JSON.stringify(last));
  }
  if (hash === $("random").getAttribute("href")) drawLot(to.id);
  for (const d of ["close", "past"]) if ($(d).open) $(d).close();
  window.hideCard();
  stopMoves();
  veil.hidden = true;
  const load = to.id ? fetchRoom(to.id) : Promise.resolve(), body = document.body;
  if (calm.matches) { await load; if (!gone()) enter(to); return; }
  // Only a slow connection ever sees this.
  const slow = setTimeout(() => { if (!gone()) { stopMoves(); veil.hidden = true; notice("Opening the gallery…"); } }, 1500);
  const done = () => {
    stopMoves(); veil.hidden = true; body.classList.remove("travelling", "atOnce");
    arrive(); // the pictures further along were left until now, so nothing interrupts the movement
    track.querySelectorAll(".frame img").forEach(i => i.sharpen?.());
    setTimeout(() => { if (!gone()) warmNext(); }, 600);
  };
  const face = lucky && warm(to.id);
  const door = doorTo(hash, to.here), home = !to.here && left;
  body.classList.add("travelling");

  if (door) { // in through the doorway
    const met = door.dataset.face === to.id; // their portrait already hangs in the doorway
    if (face && !met) { await Promise.race([face.ready, pause(500)]); if (gone()) return; }
    const k = inside(door), pic = door.querySelector(".way img");
    if (lucky && pic && !met) { // the doorway shows who you are about to meet
      move(pic, [{ opacity: 1 }, { opacity: 0 }], 360, "ease-in-out");
      if (face.img?.complete) {
        const fresh = el("img", { src: face.img.src, alt: "", draggable: false });
        pic.after(fresh);
        move(fresh, [{ opacity: 0 }, { opacity: 1 }], 360, "ease-in-out");
      }
    }
    veil.dataset.wall = to.wall;
    veil.hidden = false;
    for (const n of [scene, track]) move(n, [outside(k), k], 820, "cubic-bezier(.55,.05,.35,1)");
    move(veil, [{ opacity: 0 }, { opacity: 0, offset: .42 }, { opacity: 1, offset: .92 }, { opacity: 1 }], 820);
    await Promise.all([pause(820), load]);
    clearTimeout(slow);
    if (gone()) return;
    body.classList.add("atOnce"); // behind the veil the colour has to be right at once
    stopMoves();
    enter(to);
    move(track, [{ opacity: 0 }, { opacity: 0 }], 1);
    await picturesReady(450);
    if (gone()) return;
    stopMoves();
    veil.hidden = true;
    move(track, [{ opacity: 0 }, { opacity: 1 }], 520, "ease-out");
    await pause(530);

  } else if (home) { // the same journey backwards: the pictures go, the room shrinks into its doorway
    clearTimeout(slow);
    veil.dataset.wall = body.dataset.wall;
    veil.hidden = false;
    move(veil, [{ opacity: 0 }, { opacity: 1 }], 260, "ease-in-out");
    await pause(270);
    if (gone()) return;
    body.classList.add("atOnce");
    enter(to);
    const back = [...track.querySelectorAll(".door[href]")].find(d => d.dataset.leads === left);
    await picturesReady(400);
    if (gone()) return;
    stopMoves();
    if (back) {
      const k = inside(back);
      for (const n of [scene, track]) move(n, [k, outside(k)], 980, "cubic-bezier(.5,0,.15,1)");
    }
    move(veil, [{ opacity: 1 }, { opacity: 0, offset: .5 }, { opacity: 0 }], 980, "ease-in-out");
    await pause(990);

  } else if (document.startViewTransition) { // along the wall to another section
    await load;
    if (face) await Promise.race([face.ready, pause(700)]);
    clearTimeout(slow);
    if (gone()) return;
    document.documentElement.style.setProperty("--way", lucky ? 1 : heading(before, hash));
    document.documentElement.classList.toggle("stride", lucky); // a random artist is a longer walk: the whole wall goes by
    body.classList.add("atOnce");
    const t = document.startViewTransition(async () => { if (!gone()) { enter(to); await picturesReady(120); } });
    t.ready.catch(() => {});
    await t.finished.catch(() => {});

  } else {
    move(track, [{ opacity: 1 }, { opacity: 0 }], 190, "ease-in");
    await Promise.all([pause(190), load]);
    clearTimeout(slow);
    if (gone()) return;
    stopMoves();
    enter(to);
    move(track, [{ opacity: 0 }, { opacity: 1 }], 380, "ease-out");
    await pause(390);
  }
  if (!gone()) done();
}
/* The random link always points at a real gallery, drawn beforehand so it can be
   ready. Everyone comes up once before anyone comes up twice. */
let lots = [], drawn = "";
$("random").onclick = e => { drawn = e.ctrlKey || e.metaKey || e.shiftKey ? "" : $("random").getAttribute("href"); };
function drawLot(not) {
  const next = () => lots.findLastIndex(k => k !== not && k !== room?.id && k !== last.chance?.room);
  if (next() < 0) lots = shuffled(Object.keys(PEOPLE).filter(k => PEOPLE[k].w));
  const [id] = lots.splice(next(), 1);
  if (!id) return;
  $("random").href = "#artist/" + id;
}
const nextLot = () => route($("random").getAttribute("href")).id;
// Have an artist's room and the portrait at its entrance loaded and decoded before anyone sets off.
const warmed = new Map();
const warmNext = () => { warm(nextLot()); warm(track.querySelector("[data-face]")?.dataset.face); };
function warm(id) {
  if (!id || warmed.has(id)) return warmed.get(id);
  const w = {};
  warmed.set(id, w);
  if (warmed.size > 6) warmed.delete(warmed.keys().next().value);
  w.ready = fetchRoom(id).then(() => {
    const p = rooms[id]?.portrait;
    w.img = new Image();
    w.img.src = p ? src(p, innerWidth * (innerWidth < innerHeight ? .58 : .2) * dpr() * .85) : PEOPLE[id].t;
    return w.img.decode().catch(() => {});
  });
  return w;
}
for (const t of ["pointerenter", "focus"]) $("random").addEventListener(t, () => warm(nextLot()));
function shuffled(list) {
  for (let j = list.length - 1; j > 0; j--) { const k = Math.floor(Math.random() * (j + 1)); [list[j], list[k]] = [list[k], list[j]]; }
  return list;
}
// Start fetching a room as soon as someone reaches for it.
for (const t of ["pointerover", "focusin"]) document.addEventListener(t, e => {
  const a = e.target.closest?.('a[href^="#"]'), to = a && route(a.getAttribute("href"));
  if (to?.id) fetchRoom(to.id);
});
const goDay = d => { location.hash = d >= todayNo() ? "today" : isoOf(d); };
function notice(text) {
  settle("", [el("p", { className: "notice" }, text)]);
}
// Every view ends up here: put it on the wall, size it, and start at one end,
// at a given stop, or at a given panel.
function settle(kind, nodes, start = 0) {
  window.hideCard();
  document.body.dataset.view = kind;
  track.replaceChildren(...nodes);
  at = 0;
  fit();
  if (start instanceof Node) start = Math.max(0, S.indexOf(start));
  at = start;
  const n = S[start];
  track.scrollTo({ left: n && start ? track.scrollLeft + centre(n) : 0, behavior: "instant" });
  arrive();
}

/* ---------------- images ---------------- */
// Wikimedia only serves these widths.
const SIZES = [330, 500, 960, 1280, 1920, 3840];
function src(img, need) {
  const w = SIZES.find(s => s >= need) || 3840;
  return img.thumb && w < img.w ? img.thumb.replace("{}", w) : img.full;
}
const dpr = () => Math.min(devicePixelRatio || 1, 2);
function picture(img, alt, ready) {
  const n = el("img", { alt, draggable: false, style: { "--ar": (img.w / img.h).toFixed(4) } });
  n.load = () => {
    n.load = () => {};
    n.onerror = () => {
      n.onerror = () => n.classList.add("failed");
      n.src = src(img, 330);
    };
    const best = src(img, (n.clientWidth || 500) * dpr() * .85);
    if (!ready || ready === best || !document.body.classList.contains("travelling")) { n.src = best; return; }
    n.src = ready; // good enough while moving; the sharper one follows
    n.sharpen = () => { n.sharpen = null; const i = new Image(); i.src = best; i.decode().then(() => { n.src = best; }, () => {}); };
  };
  return n;
}

/* ---------------- hanging a room ---------------- */
const FLAT = /fresco|wall painting|mural|mosaic|ceiling/i;
const SOLID = /sculpt|statue|relief|bust|monument|fountain|equestrian|installation|altar/i;
const PAPER = /print|drawing|engraving|etching|woodcut|lithograph|poster|sketch|watercolou?r|manuscript|illustration/i;
function frameFor(w) {
  const k = `${w.kind || ""} ${w.medium || ""}`, year = +(/\d{4}/.exec(w.year || "") || [0])[0];
  if (FLAT.test(k)) return "bare";
  if (SOLID.test(w.kind || "") || PAPER.test(k)) return "mat";
  // Photographs of caves, objects and buildings, and anything older than framed pictures.
  if (w.by === undefined && !room?.portrait && !/paint|triptych|altarpiece|polyptych/i.test(k) || /BC/.test(w.year || "")) return "mat";
  return year >= 1885 ? "slim" : "gilt";
}

// The build has already checked recorded sizes against the picture. With one
// measurement the picture's shape gives the other; with none, `usual` is the
// side of a typical work by the artist (1) or of its kind (0).
function size(w) {
  const ar = w.img.w / w.img.h;
  if (w.hcm && w.wcm) return { h: w.hcm, w: w.wcm, says: inCm({ h: w.hcm, w: w.wcm }) };
  if (w.hcm) return { h: w.hcm, w: w.hcm * ar, says: one(w.hcm) + " high" };
  if (w.wcm) return { h: w.wcm / ar, w: w.wcm, says: one(w.wcm) + " wide" };
  if (w.usual) return { h: w.usual[0] / Math.sqrt(ar), w: w.usual[0] * Math.sqrt(ar), guess: true,
    says: "Estimated size", why: `No size is recorded. Drawn at the usual size of ${w.usual[1] ? "this artist’s works" : "works of this kind"}.` };
  return null;
}
const one = n => n >= 1000 ? `${+(n / 100).toFixed(1)} m` : `${n} cm`;
const inCm = s => s.h >= 1000 || s.w >= 1000 ? `${+(s.h / 100).toFixed(1)} × ${+(s.w / 100).toFixed(1)} m` : `${s.h} × ${s.w} cm`;

// The work beside a 170 cm visitor, drawn to the same scale.
function scaleDrawing(s) {
  const W = 92, H = 54, k = Math.min(H / Math.max(170, s.h, 150 + s.h / 2), (W - 4) / (s.w + 85));
  const p = 170 * k, w = Math.max(s.w * k, 1.5), h = Math.max(s.h * k, 1.5);
  const bottom = Math.max(0, 150 - s.h / 2) * k;
  const NS = "http://www.w3.org/2000/svg", make = (t, a) => {
    const n = document.createElementNS(NS, t);
    for (const i in a) n.setAttribute(i, a[i]);
    return n;
  };
  const width = Math.ceil(p * .36 + 25 * k + w + 3);
  const svg = make("svg", { width, height: H + 1, "aria-hidden": "true" });
  const body = make("path", { fill: "#1e1c1a", transform: `translate(0 ${H - p}) scale(${p / 100})`,
    d: "M18 0a7.5 7.5 0 1 1 0 15a7.5 7.5 0 1 1 0-15M11 17h14q6 0 6 7v29h-5V28h-1v72h-6V58h-2v42h-6V28h-1v25H5V24q0-7 6-7z" });
  svg.append(body,
    make("rect", { x: p * .36 + 25 * k, y: H - bottom - h, width: w, height: h, ...(s.guess ? { fill: "#a33b2c38", stroke: "#a33b2c", "stroke-dasharray": "3 2" } : { fill: "#a33b2c" }) }),
    make("path", { d: `M0 ${H + .5}H${width}`, stroke: "#1e1c1a" }));
  return svg;
}

// "Painting" under a painting says nothing; "Fountain" or "Woodcut print" does.
const meta = w => [w.by, w.year, upper(w.medium || (/^(painting|sculpture|work of art|artwork)$/.test(w.kind) ? "" : w.kind)), w.place].filter(Boolean);

function workPanel(w) {
  const s = size(w);
  const panel = el("section", { className: "panel work", "aria-label": w.title }, el("i", { className: "lamp" }));
  const img = picture(w.img, `${w.title}${w.year ? ", " + w.year : ""}`);
  const look = e => { S[at] === panel ? inspect(w, img.currentSrc) : go(S.indexOf(panel)); e.stopPropagation(); };
  // Fetch the close-up as soon as someone reaches for it.
  const ready = () => { if (S[at] === panel) new Image().src = closeUp(w.img); };
  panel.append(el("button", { className: "hang", "aria-label": `Look closer at ${w.title}`, onclick: look, onpointerenter: ready, onfocus: ready },
    el("span", { className: "frame " + frameFor(w) }, img)));
  panel.append(el("div", { className: "placard" },
    el("h3", {}, w.title),
    meta(w).map(m => el("p", { className: "meta" }, rich(m))),
    w.text && el("p", { className: "about" }, rich(w.text)),
    el("div", { className: "foot" },
      s && el("div", { className: "scale", title: s.why || "" }, scaleDrawing(s), el("span", {}, s.says)),
      el("button", { className: "look", onclick: look }, "Look closer"))));
  panel.ratio = w.img.w / w.img.h;
  panel.title_ = w.title;
  panel.work = w;
  return panel;
}

const icon = d => { const t = document.createElement("template"); t.innerHTML = `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`; return t.content.firstChild; };
function dayBar() {
  return el("div", { className: "days" },
    el("button", { "aria-label": "Previous day’s artist", onclick: () => goDay(day - 1) }, icon("M15 5l-7 7 7 7")),
    el("time", { dateTime: isoOf(day) }, day === openedOn ? "Today, " + say(day, { day: "numeric", month: "long" })
      : say(day, { weekday: "short", day: "numeric", month: "long" })),
    el("button", { "aria-label": "Next day’s artist", disabled: day >= openedOn, onclick: () => goDay(day + 1) }, icon("M9 5l7 7-7 7")),
    el("button", { className: "text", onclick: showPast }, "Past artists"));
}
const facts = list => el("dl", {}, list.filter(f => f[1].length).flatMap(([k, v]) =>
  [el("dt", {}, k), el("dd", {}, v.flatMap((x, i) => [i ? ", " : "", ...rich(x)]))]));
const source = (href, own) => el("p", { className: "src" }, own ? "More on " : "Text from ", outLink(href, "Wikipedia"),
  own ? "" : [", ", outLink("https://creativecommons.org/licenses/by-sa/4.0/", "CC BY-SA")]);

function openingWall(r) {
  // "Dutch painter (1632–1675)": the dates are already on the wall.
  const what = upper((r.what || "").replace(/\s*\([^)]*\d[^)]*\)\s*$/, ""));
  const face = r.portrait && picture(r.portrait, `Portrait of ${r.name}`, warmed.get(r.id)?.img?.complete && warmed.get(r.id).img.src);
  return el("div", { className: "opening" },
    el("section", { className: "panel name", "aria-label": r.name },
      face && el("span", { className: "frame " + (+(r.died || 2000).toString().slice(-4) > 1900 ? "slim" : "gilt") }, face),
      el("div", {}, day !== null && dayBar(), el("h1", {}, r.name), el("p", { className: "life" }, years(r)),
        what && el("p", { className: "what" }, what))),
    el("section", { className: "panel bio", "aria-label": "About the artist" },
      el("div", { className: "bioText" }, el("p"),
        facts([["Born", [r.born, r.bornIn].filter(Boolean)], ["Died", [r.died, r.diedIn].filter(Boolean)],
          ["Movement", r.movement || []], ["Taught by", r.teacher || []]]),
        source(r.wiki))));
}

/* ---------------- doorways ---------------- */
function doorway({ wall, title, note, img, href, label, leads }) {
  const d = el(href ? "a" : "div", { className: "door", draggable: false },
    el("span", { className: "sign" }, el("b", {}, title), note && el("span", {}, note)),
    el("span", { className: "way" }, img ? el("img", { src: img, alt: "", draggable: false }) : label && el("em", {}, label)));
  d.dataset.wall = wall;
  if (href) d.href = href;
  if (leads) d.dataset.leads = leads; // which section this lobby door belongs to
  return d;
}
const thumb = img => img && src(img, 480);
const movementDoor = (m, note) => doorway({ wall: m.wall, title: m.name, note: note || m.dates, img: thumb(m.lead?.img), href: "#movement/" + m.id });

function mini(d) {
  const a = PEOPLE[artistOn(d)];
  return el("button", { className: "mini", onclick: () => goDay(d) },
    el("img", { src: a.t, alt: "", loading: "lazy", draggable: false }),
    el("b", {}, a.n), el("span", {}, say(d, { day: "numeric", month: "short" })));
}
const exit = (...kids) => el("section", { className: "panel exit", "aria-label": "Way out" }, ...kids);

function wayOut(r) {
  if (r.kind === "movement") {
    const i = MOVEMENTS.findIndex(m => m.id === r.id), later = MOVEMENTS[i - 1], earlier = MOVEMENTS[i + 1];
    return exit(later && movementDoor(later, "Later"), earlier && movementDoor(earlier, "Earlier"));
  }
  if (day === null) {
    const ids = (r.movement || []).map(m => /^\[\[m([^|]+)/.exec(m)?.[1]).filter(Boolean).slice(0, 2);
    return exit(...ids.map(id => movementDoor(MOVEMENTS.find(m => m.id === id))),
      doorway({ wall: PEOPLE[artistOn(todayNo())].w, title: "Today’s artist", note: PEOPLE[artistOn(todayNo())].n, img: PEOPLE[artistOn(todayNo())].t, href: "#today" }));
  }
  const next = PEOPLE[artistOn(day + 1)], latest = day >= todayNo();
  return exit(el("div", { className: "recent" }, el("h2", {}, "Recently in this room"),
      el("div", { className: "minis" }, ...[1, 2, 3, 4].map(i => mini(day - i)))),
    latest ? doorway({ wall: next.w, title: "Tomorrow", label: "A new artist opens at midnight" })
      : doorway({ wall: next.w, title: "Next day", note: next.n, img: next.t, href: day + 1 >= todayNo() ? "#today" : "#" + isoOf(day + 1) }));
}

function movementWall(r) {
  return el("div", { className: "opening hall" },
    el("section", { className: "panel name", "aria-label": r.name },
      el("div", {}, el("h1", {}, r.name), el("p", { className: "life" }, r.dates),
        el("p", { className: "what" }, r.where.flatMap((x, i) => [i ? ", " : "", ...rich(x)])),
        el("a", { className: "back", href: "#movements/" + r.id, draggable: false }, "All movements"))),
    el("section", { className: "panel bio", "aria-label": "About the movement" },
      el("div", { className: "bioText" }, el("p"), facts([["Artists", r.artists]]), source(r.wiki, true))));
}

function hang(r) {
  room = r;
  document.title = r.name + (day === null ? "" : ", artist of the day") + " | The Long Gallery";
  const works = r.works.map(workPanel), place = r.kind === "movement" ? last.movements : day === null ? last.chance : last.today?.day === day ? last.today : null;
  settle("room", [r.kind === "movement" ? movementWall(r) : openingWall(r), ...works, wayOut(r)],
    place?.room === r.id && works[place.spot] || 0);
}

/* ---------------- lobby ----------------
   Each doorway frames what you last stood in front of in there, and leads back
   to that spot, for the rest of the day or until Reset. The artists' door does so
   for a random artist, who stays (overnight too) until Reset or "All artists".
   Otherwise it has another self-portrait every time, never by anyone who is
   already in one of the other two doorways. */
const last = { movements: null, today: null, chance: null, artist: "", newest: "", on: 0 };
const newDay = () => Object.assign(last, { movements: null, today: null, artist: "", newest: "", on: todayNo() });
const forgetPlaces = () => { newDay(); last.chance = null; };
$("list").onclick = () => { last.chance = null; location.hash = "artists"; };
const fileOf = url => decodeURIComponent(/\/[0-9a-f]\/[0-9a-f]{2}\/([^/?]+)/.exec(url || "")?.[1] || url || "");
let resetting = false;
function remember() {
  if (resetting) { resetting = false; return; }
  const n = S[at], view = document.body.dataset.view;
  if (view === "walk" && n?.movement) {
    last.movements = leadOf(n.movement);
    last.newest = "movements";
  } else if (view === "room" && room) {
    // At the introduction that is the portrait; at the way out, the last work.
    const spot = n?.work ? room.works.indexOf(n.work) : n?.classList.contains("exit") ? room.works.length - 1 : -1;
    const w = room.works[spot] || (room.portrait ? { img: room.portrait } : room.works[0]);
    const show = w => ({ src: thumb(w.img), by: w.by || "" }), near = room.works.filter(x => x !== w);
    // The spares are for when another doorway already has the same picture.
    const seen = { ...show(w), wall: room.wall, room: room.id, spot, spare: near.slice(0, 2).map(show) };
    if (room.kind === "movement") {
      const m = MOVEMENTS.find(m => m.id === room.id);
      last.movements = { ...seen, wall: m.wall, href: "#movement/" + m.id, name: m.name };
    } else if (day !== null) last.today = { ...seen, day };
    else if (last.chance?.room === room.id) last.chance = seen;
    else last.artist = room.id;
    if (last.artist !== room.id || day !== null) { last.newest = room.kind ? "movements" : day !== null ? "today" : "artists"; new Image().src = seen.src; }
  }
  last.on = openedOn;
  keep("places", JSON.stringify(last));
}
const leadOf = m => m.lead && { src: thumb(m.lead.img), by: m.lead.by || "", wall: m.wall, href: "#movements/" + m.id, name: m.name };
$("reset").onclick = () => {
  forgetPlaces();
  keep("places", "");
  if (document.body.dataset.view !== "lobby") { resetting = true; location.hash = ""; return; }
  setTimeout(warmNext, 1200);
  if (calm.matches || !document.startViewTransition) return lobby();
  document.documentElement.style.setProperty("--way", 0); // the pictures change where they hang
  document.documentElement.classList.remove("stride");
  document.startViewTransition(async () => { lobby(); await picturesReady(250); }).ready.catch(() => {});
};
let deck = [];
function selfPortrait(taken, barred) {
  const before = keep("face"), fits = id => id !== before && PEOPLE[id]?.s && PEOPLE[id].f && PEOPLE[id].w && !barred(id) && !taken.has(fileOf(PEOPLE[id].f));
  let id = last.artist; // whoever you were just visiting, if they painted themselves
  last.artist = "";
  for (let i = 0; !fits(id) && i < 2000; i++) {
    if (!deck.length) { // all of them once, in a new order, before anyone returns
      deck = shuffled(Object.keys(PEOPLE).filter(k => PEOPLE[k].s && PEOPLE[k].f && PEOPLE[k].w));
    }
    id = deck.pop();
  }
  deck = deck.filter(k => k !== id);
  keep("face", id);
  return { ...PEOPLE[id], id };
}
function lobby() {
  // Behind the second door is today's artist, or the past day you were looking at.
  const past = last.today && last.today.day < todayNo() ? last.today.day : null;
  const id = artistOn(past ?? todayNo()), a = PEOPLE[id], taken = new Set();
  const pick = list => {
    const real = list.filter(x => x?.src), x = real.find(x => !taken.has(fileOf(x.src))) || real[0];
    taken.add(fileOf(x.src));
    return x;
  };
  const kept = p => p ? [p, ...(p.spare || []).map(x => ({ ...p, ...x }))] : [], c = last.chance;
  const choose = {
    movements: () => pick([...kept(last.movements), ...MOVEMENTS.map(leadOf)]),
    today: () => pick([...kept(last.today?.room === id && last.today), { src: a.t }, { src: a.f }]),
    artists: () => c && pick([...kept(c), { ...c, src: PEOPLE[c.room].t }]),
  };
  // Whoever has no other picture to offer goes first, then the room you just left, then the other kept ones.
  const rank = k => k === "movements" && last.movements && !last.movements.spare ? 0 : k === last.newest ? 1 : (k === "artists" ? c : last[k]) ? 2 : k === "today" ? 3 : 4;
  const shown = {};
  for (const k of Object.keys(choose).sort((x, y) => rank(x) - rank(y))) shown[k] = choose[k]();
  const m = shown.movements, face = !c && selfPortrait(taken, p => p === id || m.by.includes(`[[a${p}|`) || plain(m.by) === PEOPLE[p].n);
  document.title = "The Long Gallery";
  settle("lobby", [el("section", { className: "panel lobby", "aria-label": "Lobby" },
    el("h1", {}, "The Long Gallery"),
    el("div", { className: "doors" },
      doorway({ leads: "movements", wall: m.wall, title: "Movements", note: last.movements ? m.name : `${MOVEMENTS.length} rooms, back to the first marks`, img: m.src, href: last.movements ? m.href : "#movements" }),
      doorway({ leads: "today", wall: a.w, title: past === null ? "Today’s artist" : say(past, { day: "numeric", month: "long" }), note: a.n, img: shown.today.src, href: past === null ? "#today" : "#" + isoOf(past) }),
      c ? doorway({ leads: "artists", wall: c.wall, title: "Random artist", note: PEOPLE[c.room].n, img: shown.artists.src, href: "#artist/" + c.room })
        : doorway({ leads: "artists", wall: "green", title: "Artists", note: `${Object.values(PEOPLE).filter(p => p.w).length} galleries`, img: face.f, href: "#artists" })))]);
  // The door leads to everyone; a middle click on the portrait goes in to that artist.
  // They are then kept like any random artist.
  if (face) {
    const door = track.querySelector("[data-leads=artists]"), way = door.querySelector(".way");
    door.dataset.face = face.id;
    way.addEventListener("pointerenter", () => warm(face.id));
    way.addEventListener("auxclick", e => {
      if (e.button !== 1) return;
      e.preventDefault();
      location.hash = drawn = "#artist/" + face.id;
    });
  }
}

/* ---------------- the walk through the movements ---------------- */
function walk(id) {
  document.title = "Movements | The Long Gallery";
  const panels = MOVEMENTS.map(m => {
    const img = m.lead && picture(m.lead.img, plain([m.lead.title, m.lead.by].filter(Boolean).join(", ")));
    const n = el("section", { className: "panel style", "aria-label": m.name }, el("i", { className: "lamp" }),
      img && el("a", { className: "hang", href: "#movement/" + m.id, draggable: false, "aria-label": `Enter ${m.name}`,
        onclick: e => { if (S[at] !== n) { e.preventDefault(); go(S.indexOf(n)); } } },
        el("span", { className: "frame " + frameFor(m.lead) }, img)),
      el("div", { className: "wallText" },
        el("h2", {}, el("a", { href: "#movement/" + m.id, draggable: false }, m.name)),
        el("p", { className: "life" }, m.dates),
        el("p", { className: "lead" }, rich(m.text)),
        m.artists.length > 0 && el("p", { className: "with" }, m.artists.slice(0, 6).flatMap((x, i) => [i ? ", " : "", ...rich(x)])),
        el("a", { className: "enter", href: "#movement/" + m.id, draggable: false }, "Enter the room")));
    n.movement = m;
    n.title_ = m.name;
    return n;
  });
  const start = Math.max(0, MOVEMENTS.findIndex(m => m.id === id));
  settle("walk", panels, start);
}

/* ---------------- every name ---------------- */
// Filed by surname, except for people known by a first name: Leonardo da Vinci is under L.
function filing(n) {
  const name = n.replace(/ (the )?(Elder|Younger|I|II|III)$/, "");
  const key = / (da|of|the|del|della|di|ud-Dīn) /.test(name) ? name : name.split(" ").pop() + " " + name;
  return key.normalize("NFD").replace(/[^\w ]/g, "").toUpperCase();
}
const ORDERS = { fame: "Most popular", old: "Oldest first", young: "Newest first", name: "Name, A to Z" };
const keep = (k, v) => { try { return v === undefined ? localStorage.getItem("gallery-" + k) : localStorage.setItem("gallery-" + k, v); } catch { return null; } };
const bornIn = v => v === undefined || v === null ? "Date unknown" : `${Math.floor(Math.abs(v) / 100) * 100 || "1"}s${v < 0 ? " BC" : ""}`;
function namesWall() {
  document.title = "Artists | The Long Gallery";
  const all = Object.entries(PEOPLE).filter(([, p]) => p.w).map(([id, p]) => ({ id, p, key: filing(p.n), land: p.k || "Country unknown" }));
  const byName = (a, b) => a.key < b.key ? -1 : 1, when = (x, none) => x.p.v ?? none;
  const SORT = { name: byName, fame: (a, b) => (b.p.r || 0) - (a.p.r || 0) || byName(a, b),
    old: (a, b) => when(a, 9999) - when(b, 9999) || byName(a, b), young: (a, b) => when(b, -9999) - when(a, -9999) || byName(a, b) };
  const lands = {};
  for (const x of all) lands[x.land] = (lands[x.land] || 0) + 1;
  const az = Object.keys(lands).sort((a, b) => (a === "Country unknown") - (b === "Country unknown") || a.localeCompare(b));
  const option = (value, text) => el("option", { value }, text);
  const list = el("div", { className: "names" });
  const fold = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const show = () => {
    const order = sort.value, where = land.value, q = fold(find.value.trim());
    const hits = all.filter(x => fold(x.p.n).includes(q) && (where === "all" || where === "each" || x.land === where)).sort(SORT[order]);
    if (where === "each") hits.sort((a, b) => az.indexOf(a.land) - az.indexOf(b.land)); // stable, so the order within a country holds
    const group = (x, i) => q ? "" : where === "each" ? x.land : where !== "all" && order === "fame" ? ""
      : order === "name" ? x.key[0] : order === "fame" ? `${Math.floor(i / 50) * 50 + 1}–${Math.min(hits.length, Math.floor(i / 50) * 50 + 50)}` : bornIn(x.p.v);
    let last = "";
    list.replaceChildren(...hits.flatMap((x, i) => {
      const row = el("p", {}, term("a", x.id, x.p.n), el("span", {}, [x.p.y, where === "all" && x.p.k].filter(Boolean).join(", ")));
      const g = group(x, i);
      if (g === last) return [row];
      last = g;
      // A heading never sits alone at the foot of a column.
      return [el("div", { className: "letter", "data-letter": g }, el("h2", {}, g, where === "each" && el("small", {}, lands[g])), row)];
    }));
    if (!hits.length) list.append(el("p", { className: "nobody" }, "Nobody by that name has a gallery here."));
    note.textContent = order === "fame" ? "Popularity counts the languages of Wikipedia that have an article on the artist."
      : order === "name" ? "" : "Ordered by year of birth.";
    track.scrollTo({ left: 0, behavior: "instant" });
    at = 0;
    drawPlan(); arrive();
  };
  const pick = (id, name, kids, was, first) => {
    const n = el("select", { id, onchange: () => { keep(id, n.value); show(); } }, kids);
    n.value = was;
    if (n.selectedIndex < 0) n.value = first;
    return n;
  };
  const find = el("input", { type: "search", id: "find", placeholder: "Find an artist", autocomplete: "off", "aria-label": "Find an artist", oninput: show });
  const sort = pick("order", "Sort by", Object.entries(ORDERS).map(([v, t]) => option(v, t)), keep("order"), "fame");
  const land = pick("land", "Country", [option("all", "All together"), option("each", "Grouped by country"),
    el("optgroup", { label: "One country" }, az.map(c => option(c, `${c} (${lands[c]})`)))], keep("land"), "all");
  const note = el("p", { className: "how" });
  settle("names", [el("section", { className: "panel roll", "aria-label": "Artists" },
    el("div", { className: "rollHead" }, el("h1", {}, "Artists"), find,
      el("label", {}, el("span", {}, "Sort by"), sort), el("label", {}, el("span", {}, "Country"), land), note), list)]);
  show();
}

/* ---------------- making everything fit without scrolling ---------------- */
let S = []; // the places to stop along this wall
function fit() {
  for (const h of track.querySelectorAll(".name h1")) { // a long surname gets smaller letters, never a break inside it
    h.style.cssText = "overflow-wrap: normal";
    const over = h.scrollWidth / h.clientWidth;
    if (over > 1) h.style.fontSize = parseFloat(getComputedStyle(h).fontSize) / over * .98 + "px";
  }
  S = [...track.querySelectorAll(".opening, .panel")].filter(n => {
    const c = getComputedStyle(n);
    return c.display !== "contents" && c.scrollSnapAlign !== "none";
  });
  drawPlan();
  if (!room) return;
  const bio = track.querySelector(".bioText"), p = bio.firstChild, big = room.kind === "movement" ? 3 : 0;
  let words = room.text || "";
  p.replaceChildren(...rich(words));
  for (let s = (innerWidth > 1500 ? 22 : 19) + (innerWidth > 900 ? big : 0); s >= 14; s -= .5) {
    bio.style.setProperty("--fs", s + "px");
    if (bio.scrollHeight <= bio.clientHeight + 1) break;
  }
  // Last resort on tiny screens: drop whole sentences, never half a link.
  while (bio.scrollHeight > bio.clientHeight + 1) {
    const ends = [...words.matchAll(/[.!?]["”’]?\s/g)].map(m => m.index + 1)
      .filter(i => words.slice(0, i).split("[[").length === words.slice(0, i).split("]]").length);
    if (!ends.length) break;
    words = words.slice(0, ends.pop());
    p.replaceChildren(...rich(words));
  }

  const css = getComputedStyle(track.querySelector(".work"));
  const open = innerHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
  for (const panel of track.querySelectorAll(".work")) {
    const card = panel.querySelector(".placard"), text = card.querySelector(".about");
    if (!text) continue;
    text.style.display = ""; text.style.webkitLineClamp = "none";
    const stacked = css.flexDirection === "column";
    const room_ = open - (stacked ? panel.querySelector(".hang").offsetHeight + 20 + 34 : 40);
    const over = card.offsetHeight - room_;
    if (over <= 0) continue;
    const line = parseFloat(getComputedStyle(text).lineHeight);
    const lines = Math.floor((text.offsetHeight - over) / line);
    if (lines >= 1) text.style.webkitLineClamp = lines; else text.style.display = "none";
  }
}

/* ---------------- walking ---------------- */
const centre = n => { const b = n.getBoundingClientRect(); return b.left + b.width / 2 - innerWidth / 2; };
const glide = () => calm.matches ? "instant" : "smooth";
function go(i) {
  if (document.body.dataset.view === "names") // no stops: walk most of a screen at a time
    return track.scrollBy({ left: (i > at ? 1 : -1) * (i === -1 && at > 0 || i === 1e9 ? 1e6 : innerWidth * .8), behavior: glide() });
  if (!S.length) return;
  i = Math.max(0, Math.min(S.length - 1, i));
  const far = Math.abs(i - at) > 6;
  track.scrollTo({ left: track.scrollLeft + centre(S[i]), behavior: far ? "instant" : glide() });
}
let passing;
function arrive() {
  const view = document.body.dataset.view;
  if (view === "names") {
    if (Math.abs(track.scrollLeft - at) > 40) { window.hideCard(); at = track.scrollLeft; }
    $("prev").disabled = track.scrollLeft < 5;
    $("next").disabled = track.scrollLeft > track.scrollWidth - innerWidth - 5;
    const passed = [...track.querySelectorAll("[data-letter]")].filter(n => n.getBoundingClientRect().left < innerWidth * .45).length;
    if ($("jump").options.length) $("jump").selectedIndex = track.scrollLeft < 5 ? 0 : Math.max(0, passed - 1);
    return;
  }
  $("prev").disabled = $("next").disabled = true;
  if (!S.length) return;
  const gaps = S.map(n => Math.abs(centre(n))), was = at;
  at = gaps.indexOf(Math.min(...gaps));
  if (at !== was) window.hideCard();
  const moving = document.body.classList.contains("travelling"), seen = n => { const b = n.getBoundingClientRect(); return b.right > 0 && b.left < innerWidth; };
  S.slice(Math.max(0, at - 1), at + 3).filter(n => !moving || seen(n)).forEach(n => n.querySelectorAll(".frame img").forEach(i => i.load()));
  $("prev").disabled = at === 0;
  $("next").disabled = at === S.length - 1;
  const marks = $("plan").querySelectorAll("button");
  marks.forEach((b, i) => i === at ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
  if (view === "walk") {
    const m = S[at].movement;
    $("jump").value = m.id;
    $("plan").querySelectorAll(".wing").forEach(w => w.classList.toggle("on", w.dataset.wing === m.wing));
    // The paint changes, and the address follows, once you stop somewhere.
    clearTimeout(passing);
    passing = setTimeout(() => {
      if (document.body.dataset.view !== "walk") return;
      document.body.dataset.wall = m.wall;
      history.replaceState(null, "", "#movements/" + m.id);
    }, 90);
  } else if (room) {
    const first = S.findIndex(n => n.classList.contains("work"));
    $("count").textContent = at < first ? "Introduction" : at === S.length - 1 ? "Way out" : `${at - first + 1} of ${room.works.length}`;
  }
}
// The strip on the floor is an elevation of the wall: each work at its own shape.
function drawPlan() {
  const view = document.body.dataset.view, plan = $("plan");
  const heads = [...track.querySelectorAll("[data-letter]")], toHead = n => track.scrollTo({ left: track.scrollLeft + n.getBoundingClientRect().left - 40, behavior: glide() });
  const many = heads.map(n => n.dataset.letter).join("").length * 9.5 + heads.length * 10 > innerWidth - 260; // too many to fit on the strip
  $("jump").hidden = view !== "walk" && !(view === "names" && heads.length > 1);
  $("jump").classList.toggle("always", view === "names" && many);
  $("count").hidden = view !== "room";
  $("list").hidden = view !== "room" || day !== null || !last.chance || last.chance.room !== room?.id;
  if (view === "walk") {
    const wings = WINGS.filter(w => MOVEMENTS.some(m => m.wing === w));
    plan.replaceChildren(...wings.map(w => el("div", { className: "wing", "data-wing": w, style: { "flex-grow": MOVEMENTS.filter(m => m.wing === w).length } },
      el("span", {}, w), el("div", {}, MOVEMENTS.map((m, i) => m.wing === w &&
        el("button", { title: `${m.name}, ${m.dates}`, "aria-label": m.name, onclick: () => go(i) }, el("i")))))));
    $("jump").onchange = () => go(MOVEMENTS.findIndex(m => m.id === $("jump").value));
    $("jump").replaceChildren(...wings.map(w => el("optgroup", { label: w },
      MOVEMENTS.filter(m => m.wing === w).map(m => el("option", { value: m.id }, m.name)))));
  } else if (view === "names") {
    plan.replaceChildren(...(many || heads.length < 2 ? [] : heads).map(n => el("button", { onclick: () => toHead(n) }, n.dataset.letter)));
    $("jump").replaceChildren(...heads.map((n, i) => el("option", { value: i }, n.dataset.letter)));
    $("jump").onchange = () => toHead(heads[$("jump").value]);
  } else plan.replaceChildren(...(view === "room" ? S : []).map((n, i, all) => {
    const r = n.ratio || (i ? .5 : 1.9), h = n.ratio ? Math.min(20, Math.sqrt(300 / r)) : i ? 24 : 13;
    const name = n.title_ || (i === all.length - 1 ? "Way out" : "Introduction");
    return el("button", { title: name, "aria-label": name, onclick: () => go(i) },
      el("i", { style: { width: Math.min(34, h * r) + "px", height: h + "px" } }));
  }));
}

let ticking;
track.addEventListener("scroll", () => {
  if (!ticking) ticking = requestAnimationFrame(() => { ticking = 0; arrive(); });
}, { passive: true });
$("prev").onclick = () => go(at - 1); // in the names view `at` is a scroll position, and only the direction counts
$("next").onclick = () => go(at + 1);

addEventListener("keydown", e => {
  if (document.querySelector("dialog[open]") || e.altKey || e.ctrlKey || e.metaKey || e.target.matches("input, select") && !(e.key === "Escape" && e.target.matches("input") && !e.target.value)) return;
  if (e.key === "Escape") { // anything open closes first; after that, back to the entrance
    if (!e.repeat && !e.defaultPrevented && document.body.dataset.view !== "lobby") { e.preventDefault(); location.hash = ""; }
    return;
  }
  const to = { ArrowRight: at + 1, ArrowLeft: at - 1, PageDown: at + 1, PageUp: at - 1, Home: -1, End: 1e9 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  go(to);
});

// An ordinary mouse wheel takes one step per notch; sideways trackpad swipes stay native.
let wheelRest = 0;
track.addEventListener("wheel", e => {
  if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault();
  if (document.body.dataset.view === "names") return void (track.scrollLeft += e.deltaY * (e.deltaMode ? 30 : 1));
  if (e.timeStamp < wheelRest || Math.abs(e.deltaY) < 8) return;
  wheelRest = e.timeStamp + 480;
  go(at + Math.sign(e.deltaY));
}, { passive: false });

// Dragging with a mouse. Touch uses the browser's own swipe.
let grab = null, dragged = false;
track.addEventListener("pointerdown", e => {
  dragged = false;
  if (e.pointerType === "mouse" && e.button === 0 && !e.target.closest("input")) grab = { x: e.clientX, left: track.scrollLeft, at };
});
addEventListener("pointermove", e => {
  if (!grab) return;
  const dx = e.clientX - grab.x;
  if (!dragged && Math.abs(dx) < 6) return;
  dragged = true;
  track.classList.add("drag");
  track.scrollLeft = grab.left - dx;
});
function letGo(e) {
  if (!grab) return;
  const dx = e.clientX - grab.x, from = grab.at;
  grab = null;
  if (!dragged) return;
  if (document.body.dataset.view === "names") return track.classList.remove("drag");
  window.hideCard();
  arrive();
  go(at === from && Math.abs(dx) > 60 ? from - Math.sign(dx) : at);
  // Snapping back on straight away would jump past the glide.
  setTimeout(() => grab || track.classList.remove("drag"), calm.matches ? 0 : 650);
}
addEventListener("pointerup", letGo);
addEventListener("pointercancel", letGo);
track.addEventListener("click", e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);

/* ---------------- looking closely ---------------- */
const stage = $("stage"), big = $("big");
const STEP = 2.2; // how far one press of + goes
const closeUp = img => src(img, Math.min(innerWidth, innerHeight * img.w / img.h) * dpr() * .8);
let view, shown;
function paint(ease) {
  big.style.transition = ease && !calm.matches ? "transform .16s ease-out" : "none";
  const b = stage.getBoundingClientRect();
  view.z = Math.max(1, Math.min(view.max, view.z));
  view.x = Math.min(0, Math.max(b.width * (1 - view.z), view.x));
  view.y = Math.min(0, Math.max(b.height * (1 - view.z), view.y));
  big.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.z})`;
  $("zoomOut").disabled = view.z <= 1;
  $("zoomIn").disabled = view.z >= view.max;
  // Fetch a sharper file once the picture is larger than the one on show.
  const img = shown.img, fitted = Math.min(b.width, b.height * img.w / img.h);
  const want = src(img, fitted * view.z * dpr() * .8);
  const width = SIZES.find(s => s >= fitted * view.z * dpr() * .8) || 3840;
  if (width > view.got) {
    view.got = width;
    const mine = view, pre = new Image();
    pre.onload = () => { if (view === mine && mine.got === width) big.src = want; };
    pre.src = want;
  }
}
function zoom(by, cx, cy, ease) {
  const b = stage.getBoundingClientRect();
  cx = (cx ?? b.left + b.width / 2) - b.left; cy = (cy ?? b.top + b.height / 2) - b.top;
  const z = Math.max(1, Math.min(view.max, view.z * by)), k = z / view.z;
  view.x = cx - (cx - view.x) * k; view.y = cy - (cy - view.y) * k; view.z = z;
  paint(ease);
}
function inspect(w, onWall) {
  shown = w;
  const s = size(w), i = w.img;
  view = { x: 0, y: 0, z: 1, max: 12, got: 0 };
  big.alt = w.title;
  big.src = onWall || src(i, 500); // already loaded, so it opens at once
  $("closeLabel").replaceChildren(
    el("h2", { id: "closeTitle" }, w.title),
    el("p", {}, [w.by || (room.kind ? "" : room.name), ...meta(w).filter(m => m !== w.by), s && !s.guess && s.says].filter(Boolean).flatMap((m, n) => [n ? ". " : "", ...rich(m)]), "."),
    w.text ? el("p", {}, rich(w.text)) : "",
    w.wiki ? el("p", {}, outLink(w.wiki, "Read more on Wikipedia")) : "",
    w.from ? el("small", {}, "Description from ", outLink(w.from, w.from.includes("commons.") ? "Wikimedia Commons" : "the artist’s Wikipedia article")) : "",
    el("small", {}, "Image: ", i.credit ? i.credit + ", " : "",
      i.licenseUrl ? outLink(i.licenseUrl, i.license) : i.license || "see source", ", ", outLink(i.page, "Wikimedia Commons")));
  label(true);
  $("close").showModal();
  $("shut").focus();
  paint();
}
function label(on) {
  $("closeLabel").hidden = !on;
  $("toggleLabel").textContent = on ? "Hide label" : "Show label";
  $("toggleLabel").setAttribute("aria-expanded", on);
}
$("toggleLabel").onclick = () => { label($("closeLabel").hidden); paint(); };
$("shut").onclick = () => $("close").close();
$("zoomIn").onclick = () => zoom(STEP, undefined, undefined, true);
$("zoomOut").onclick = () => zoom(1 / STEP, undefined, undefined, true);
$("close").addEventListener("close", () => { view = null; big.removeAttribute("src"); });
$("close").addEventListener("keydown", e => {
  if (e.key === "+" || e.key === "=") zoom(STEP, undefined, undefined, true);
  else if (e.key === "-") zoom(1 / STEP, undefined, undefined, true);
  else if (e.key.startsWith("Arrow") && view.z > 1) {
    e.preventDefault();
    view.x += { ArrowLeft: 90, ArrowRight: -90 }[e.key] || 0;
    view.y += { ArrowUp: 90, ArrowDown: -90 }[e.key] || 0;
    paint();
  }
});
stage.addEventListener("wheel", e => { e.preventDefault(); zoom(Math.exp(-Math.max(-160, Math.min(160, e.deltaY * (e.deltaMode ? 30 : 1))) * (e.ctrlKey ? .012 : .0045)), e.clientX, e.clientY); }, { passive: false });
stage.addEventListener("dblclick", e => zoom(view.z > 1.05 ? 1 / view.z : 4, e.clientX, e.clientY, true));
const fingers = new Map();
stage.addEventListener("pointerdown", e => { stage.setPointerCapture(e.pointerId); fingers.set(e.pointerId, e); });
stage.addEventListener("pointermove", e => {
  const was = fingers.get(e.pointerId);
  if (!was || !view) return;
  const other = [...fingers.values()].find(f => f.pointerId !== e.pointerId);
  fingers.set(e.pointerId, e);
  if (other) {
    const gap = f => Math.hypot(f.clientX - other.clientX, f.clientY - other.clientY) || 1;
    view.x += (e.clientX - was.clientX) / 2; view.y += (e.clientY - was.clientY) / 2;
    zoom(gap(e) / gap(was), (e.clientX + other.clientX) / 2, (e.clientY + other.clientY) / 2);
  } else {
    view.x += e.clientX - was.clientX; view.y += e.clientY - was.clientY;
    paint();
  }
});
for (const t of ["pointerup", "pointercancel"]) stage.addEventListener(t, e => fingers.delete(e.pointerId));

/* ---------------- past artists ---------------- */
function showPast() {
  const today = todayNo(), n = Math.min(60, DAILY.length - 1);
  $("pastList").replaceChildren(...Array.from({ length: n }, (_, i) => mini(today - i - 1)));
  $("past").showModal();
}
$("shutPast").onclick = () => $("past").close();
$("past").addEventListener("click", e => { if (e.target === $("past")) $("past").close(); });

/* ---------------- housekeeping ---------------- */
let resizing;
addEventListener("resize", () => {
  clearTimeout(resizing);
  const stood = S[at];
  resizing = setTimeout(() => {
    fit();
    const n = S.includes(stood) ? stood : S[0];
    if (n && document.body.dataset.view !== "names") track.scrollTo({ left: track.scrollLeft + centre(n), behavior: "instant" });
    arrive();
    if (view) paint();
  }, 120);
});
addEventListener("hashchange", travel);
// A tab left open overnight moves on to the new day's artist.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && openedOn !== todayNo() && /^#?(today)?$/.test(location.hash)) travel();
});
document.fonts?.ready.then(() => { if (S.length) { fit(); arrive(); } });
addEventListener("pagehide", () => { remember(); });
try { const kept = JSON.parse(keep("places") || "{}"); if (PEOPLE[kept.chance?.room]?.w) last.chance = kept.chance; else kept.chance = null; if (kept.on === todayNo() && (!kept.today || DAILY.includes(kept.today.room))) Object.assign(last, kept); } catch { /* start afresh */ }
drawLot(route().id);
setTimeout(warmNext, 1000);
{ const to = route(); camefrom = to.here; lasthash = location.hash; document.body.dataset.wall = to.wall; (to.id ? fetchRoom(to.id) : Promise.resolve()).then(() => trip || enter(to)); }
}
