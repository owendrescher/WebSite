const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const node = Object.assign(document.createElement(tag), props); node.append(...kids.flat().filter((kid) => kid != null)); return node; };
const plain = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "").toLowerCase();
const PIC = "https://upload.wikimedia.org/wikipedia/";
let shows = [], people = {}, tab = "shows", open = "";

const PAIRS = [["#1b3a5c", "#f1c24b"], ["#c8321f", "#fbe9cf"], ["#10403b", "#f4a259"], ["#2a1a3e", "#ef8fa3"], ["#e7dcc3", "#a01f26"], ["#1d1d1f", "#e9e4d6"], ["#d98a1c", "#231a12"], ["#4c6b57", "#f6eccd"], ["#7a1533", "#f3bfa0"], ["#244a86", "#f6f1e4"]];
// One plain shape per subject, drawn behind the title.
const SHAPES = {
  war: '<path d="M0 260 70 190l50 40 60-90 60 100 60-50v210H0z"/>', politics: '<path d="M150 90v310M40 150h220M40 150l-30 90h60zM260 150l-30 90h60z" fill="none" stroke-width="12"/>', music: '<path d="M0 220h300M0 245h300M0 270h300M0 295h300M0 320h300" fill="none" stroke-width="4"/><circle cx="210" cy="300" r="26"/><path d="M233 300V170" fill="none" stroke-width="8"/>',
  crime: '<path d="M150 60 180 330l-30 70-30-70z"/>', family: '<path d="M40 230 150 120l110 110v170H40z"/>', faith: '<path d="M135 70h30v90h80v30h-80v210h-30V190H55v-30h80z"/>', race: '<circle cx="110" cy="250" r="95"/><circle cx="190" cy="250" r="95" fill="none" stroke-width="10"/>',
  romance: '<circle cx="112" cy="250" r="80"/><circle cx="192" cy="250" r="80"/>', time: '<circle cx="150" cy="250" r="120" fill="none" stroke-width="14"/><path d="M150 250V160M150 250l60 40" fill="none" stroke-width="14"/>', theatre: '<path d="M0 0h300v60C230 60 200 130 190 400h110V0M0 0v400h110C100 130 70 60 0 60z"/>', "show business": '<path d="M150 0 290 400H10z"/>',
  work: '<path d="M0 400V250h60v-60h60v90h60v-130h60v90h60v160z"/>', youth: '<path d="M150 90 180 200h115l-92 68 35 110-88-66-88 66 35-110-92-68h115z"/>', childhood: '<path d="M150 90 180 200h115l-92 68 35 110-88-66-88 66 35-110-92-68h115z"/>', illness: '<path d="M0 260h90l25-70 40 150 35-110 20 30h90" fill="none" stroke-width="12"/>', madness: '<path d="M150 250c0-20 30-20 30 5s-45 40-65 5 15-90 70-75 80 90 25 140-150 20-165-60 40-165 130-165" fill="none" stroke-width="12"/>',
  menace: '<path d="M90 60h120v340H90z"/><circle cx="190" cy="240" r="7" class="hole"/>', comedy: '<path d="M60 200c10 120 170 120 180 0" fill="none" stroke-width="20"/><circle cx="105" cy="140" r="15"/><circle cx="195" cy="140" r="15"/>', animals: '<path d="M60 400V170L90 90l45 60h30l45-60 30 80v230z"/>', science: '<g fill="none" stroke-width="8"><ellipse cx="150" cy="250" rx="130" ry="45"/><ellipse cx="150" cy="250" rx="130" ry="45" transform="rotate(60 150 250)"/><ellipse cx="150" cy="250" rx="130" ry="45" transform="rotate(120 150 250)"/></g>',
  art: '<path d="M50 110h200v250H50z"/>', magic: '<path d="M170 60 90 240h60l-30 160 100-210h-65z"/>', myth: '<path d="M60 400V120h30v280zM135 400V120h30v280zM210 400V120h30v280zM40 80h220v28H40z"/>', money: '<circle cx="150" cy="250" r="115"/>', class: '<path d="M0 400V330h75v-70h75v-70h75v-70h75v280z"/>', "fairy tales": '<path d="M60 400 90 150l20 250zM130 400l30-320 30 320zM210 400l25-230 25 230z"/>',
};
SHAPES.absurd = '<path d="M150 400V150M150 210l-60-50M150 180l55-60M150 260l45-30" fill="none" stroke-width="12"/>'; SHAPES.history = SHAPES.politics; SHAPES.schools = SHAPES.art; SHAPES.power = SHAPES.class; SHAPES.marriage = SHAPES.romance; SHAPES.love = SHAPES.romance; SHAPES.Ireland = SHAPES.family; SHAPES.England = SHAPES.absurd; SHAPES.desire = SHAPES.romance; SHAPES.friendship = SHAPES.race;

const seed = (text) => { let n = 7; for (const c of text) n = Math.imul(n ^ c.charCodeAt(0), 16777619); return n >>> 0; };
const link = (href, text) => el("a", { href, target: "_blank", rel: "noopener", textContent: text });
const q = encodeURIComponent;

function pic(name, className) {
  const person = people[name];
  const blank = () => el("i", { className: `${className} blank`, textContent: name.replace(/^[^\p{L}]+/u, "")[0] });
  if (!person?.i) return blank();
  const img = el("img", { className, src: PIC + person.i, alt: "", loading: "lazy", referrerPolicy: "no-referrer" });
  img.addEventListener("error", () => img.replaceWith(blank()));
  return img;
}

function showPage(show) {
  const n = seed(show.t), [a, b] = PAIRS[n % PAIRS.length], look = (n >> 4) % 4;
  const shape = show.g.map((tag) => SHAPES[tag]).find(Boolean) ?? SHAPES.theatre;
  const cover = el("section", { className: `cover look${look}` });
  cover.style.setProperty("--a", a); cover.style.setProperty("--b", b);
  const longest = Math.max(...show.t.split(/[\s-]+/).map((word) => word.length));
  const title = el("h2", { textContent: show.t });
  title.style.setProperty("--size", `min(${Math.min(170 / longest, 30).toFixed(1)}cqw, ${(show.t.length > 34 ? 13 : show.t.length > 20 ? 17 : 24)}cqh)`);
  const art = el("div", { className: "art" });
  const ink = look === 3 ? a : b;
  art.innerHTML = `<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true" fill="${ink}" stroke="${ink}" stroke-width="0" opacity=".17">${shape}</svg>`;
  art.append(title, el("p", { className: "by", textContent: show.w.join(", ") }));
  cover.append(el("div", { className: "band" }, show.k === "play" ? "A play" : "A musical", el("span", { textContent: show.y })), art);

  const roles = show.r.flatMap(([role, cast]) => [el("h3", { textContent: role }), el("div", { className: "trio" }, cast.map(([name, why]) => {
    const button = el("button", { type: "button" }, pic(name, "pic"), el("b", { textContent: name }), el("span", { textContent: why[0].toUpperCase() + why.slice(1) }));
    button.addEventListener("click", () => go(name));
    return button;
  }))]);
  const words = el("div", { className: "words" }, show.g.map((tag) => { const button = el("button", { type: "button", textContent: tag }); button.addEventListener("click", () => { setTab("shows"); $("search").value = $("when").value = $("kind").value = ""; $("theme").value = tag; list(); document.body.classList.remove("reading"); }); return button; }));
  const by = show.w[0];
  const inside = el("section", { className: "inside" }, back(), el("h2", { textContent: show.t }), el("p", { className: "opened", textContent: `First seen in ${show.y}, ${show.v}` }),
    el("p", { textContent: show.s }), el("p", { textContent: show.h }), words, roles,
    el("p", { className: "small", style: "margin-top:14px", textContent: "Up to three for each part, picked on awards, long runs and how often they are named. It is an opinion." }),
    el("h3", { textContent: show.w.length > 1 ? "The writers" : "The writer" }), el("div", { className: "words" }, show.w.map((name) => { const button = el("button", { type: "button", textContent: name }); button.addEventListener("click", () => go(name)); return button; })),
    el("div", { className: "script" }, el("b", { textContent: show.k === "play" ? "Read the script" : "Read the book of the show" }), el("p", { textContent: "Still in copyright, so it can't be printed here. These find a copy to borrow, buy or license." }),
      el("nav", {}, link(`https://archive.org/search?query=${q(`title:(${show.t.replace(/[":()!?]/g, " ")}) AND creator:(${by.split(" ").pop()}) AND mediatype:texts`)}`, "Borrow online"), link(`https://search.worldcat.org/search?q=${q(`${show.t} ${by}`)}`, "Find it in a library"), link(`https://www.abebooks.com/servlet/SearchResults?an=${q(by)}&tn=${q(show.t)}`, "Buy a copy"), link(`https://www.youtube.com/results?search_query=${q(`${show.t} ${show.k} ${show.y > 1980 ? "" : "stage"} scene`)}`, "See it played"), link(`https://en.wikipedia.org/wiki/${q(show.p.replaceAll(" ", "_"))}`, "Wikipedia"))),
  );
  return el("article", { className: "programme" }, cover, inside);
}

function personPage(name) {
  const person = people[name] ?? {};
  const wrote = shows.filter((show) => show.w.includes(name));
  const played = shows.flatMap((show) => show.r.flatMap(([role, cast]) => cast.filter(([who]) => who === name).map(([, why]) => [show, role, why])));
  const photo = person.i ? el("img", { src: PIC + person.i, alt: name, referrerPolicy: "no-referrer" }) : el("i", { textContent: name.replace(/^[^\p{L}]+/u, "")[0] });
  photo.addEventListener("error", () => photo.replaceWith(el("i", { textContent: name[0] })));
  const line = (show, left, right) => { const button = el("button", { type: "button" }, el("b", { textContent: left }), el("span", { textContent: right })); button.addEventListener("click", () => go(show.t)); return el("li", {}, button); };
  const partners = [...new Set([...wrote.flatMap((show) => show.w), ...played.flatMap(([show]) => show.r.flatMap(([, cast]) => cast.map(([who]) => who)))])].filter((who) => who !== name).slice(0, 12);
  const first = played[0];
  return el("article", { className: "programme person" }, el("section", { className: "cover" }, el("div", { className: "band" }, wrote.length ? "The writer" : "Who's who"), photo),
    el("section", { className: "inside" }, back(), el("h2", { textContent: name }), el("p", { className: "opened", textContent: person.d || "" }),
      person.x ? el("p", { textContent: person.x }) : null,
      played.length ? [el("h3", { textContent: "Parts" }), el("ul", { className: "credits" }, played.map(([show, role]) => line(show, role, `${show.t}, ${show.y}`)))] : null,
      wrote.length ? [el("h3", { textContent: "Wrote" }), el("ul", { className: "credits" }, wrote.map((show) => line(show, show.t, String(show.y))))] : null,
      partners.length ? [el("h3", { textContent: "In the same programmes" }), el("div", { className: "words" }, partners.map((who) => { const button = el("button", { type: "button", textContent: who }); button.addEventListener("click", () => go(who)); return button; }))] : null,
      el("div", { className: "words", style: "margin-top:20px" }, first ? link(`https://www.youtube.com/results?search_query=${q(`${name} ${first[0].t}`)}`, `Look for ${name} in ${first[0].t}`) : null, person.t ? link(`https://en.wikipedia.org/wiki/${q(person.t.replaceAll(" ", "_"))}`, "Wikipedia") : null)));
}

const back = () => { const button = el("button", { type: "button", id: "back", textContent: "Back to the list" }); button.addEventListener("click", () => document.body.classList.remove("reading")); return button; };
function go(name, quiet) {
  const show = shows.find((one) => one.t === name);
  if (!show && !people[name]) return;
  open = name;
  $("book").replaceChildren(show ? showPage(show) : personPage(name));
  scrollTo(0, 0);
  if (!quiet) document.body.classList.add("reading");
  history.replaceState(null, "", `#${q(name)}`);
  for (const button of $("list").children) button.toggleAttribute("aria-current", false), button.name === name && button.setAttribute("aria-current", "true");
}
function setTab(next) { tab = next; for (const button of document.querySelectorAll(".tabs button")) button.setAttribute("aria-selected", button.dataset.tab === tab); $("picks").hidden = tab !== "shows"; $("search").placeholder = tab === "shows" ? "A show, a part, a name" : "A name"; }

function list() {
  const words = plain($("search").value.trim()).split(/\s+/).filter(Boolean);
  let rows;
  if (tab === "shows") {
    const when = +$("when").value, kind = $("kind").value, theme = $("theme").value;
    rows = shows.filter((show) => (!when || Math.floor(show.y / 10) * 10 === when) && (!kind || show.k === kind) && (!theme || show.g.includes(theme)) && words.every((word) => show.find.includes(word)))
      .map((show) => [show.t, `${show.y}, ${show.w.length > 2 ? `${show.w[0]} and others` : show.w.join(" and ")}`, show.r[0][1][0][0]]);
  } else {
    const map = new Map();
    for (const show of shows) for (const name of tab === "writers" ? show.w : new Set(show.r.flatMap(([, cast]) => cast.map(([who]) => who)))) map.set(name, [...(map.get(name) ?? []), show.t]);
    rows = [...map].filter(([name, titles]) => words.every((word) => plain(`${name} ${titles.join(" ")}`).includes(word))).sort((a, b) => b[1].length - a[1].length || a[0].split(" ").pop().localeCompare(b[0].split(" ").pop())).map(([name, titles]) => [name, titles.length > 2 ? `${titles.length} shows` : titles.join(", "), name]);
  }
  $("count").textContent = `${rows.length} ${tab === "shows" ? (rows.length === 1 ? "show" : "shows, oldest first") : rows.length === 1 ? "person" : "people"}`;
  $("list").replaceChildren(...rows.map(([name, sub, face]) => {
    const button = el("button", { type: "button", name }, pic(face, ""), el("span", {}, el("b", { textContent: name }), el("small", { textContent: sub })));
    if (name === open) button.setAttribute("aria-current", "true");
    button.addEventListener("click", () => go(name));
    return button;
  }));
  $("list").scrollTop = 0;
}

fetch("plays.json?v=1").then((reply) => reply.json()).then((data) => {
  ({ shows, people } = data);
  shows.sort((a, b) => a.y - b.y || a.t.localeCompare(b.t));
  for (const show of shows) show.find = plain([show.t, show.w.join(" "), show.y, show.v, show.k, show.g.join(" "), show.s, ...show.r.flatMap(([role, cast]) => [role, ...cast.map(([name]) => name)])].join(" "));
  $("when").append(new Option("Any decade", ""), ...[...new Set(shows.map((show) => Math.floor(show.y / 10) * 10))].map((year) => new Option(`${year}s`, year)));
  $("theme").append(new Option("Any theme", ""), ...[...new Set(shows.flatMap((show) => show.g))].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })).map((tag) => new Option(tag, tag)));
  setTab("shows");
  for (const button of document.querySelectorAll(".tabs button")) button.addEventListener("click", () => { setTab(button.dataset.tab); $("search").value = ""; list(); });
  for (const id of ["search", "when", "kind", "theme"]) $(id).addEventListener("input", list);
  let start = ""; try { start = decodeURIComponent(location.hash.slice(1)); } catch { /* not a name */ }
  list();
  go(shows.some((show) => show.t === start) || people[start] ? start : "Les Misérables", !start);
  const now = $("list").querySelector("[aria-current]");
  if (now) $("list").scrollTop = now.offsetTop - $("list").offsetTop - $("list").clientHeight / 2;
}).catch(() => { $("count").textContent = "The programmes did not load. Refresh the page to try again."; });
