const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const node = Object.assign(document.createElement(tag), props); node.append(...kids.filter((kid) => kid != null)); return node; };
const plain = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const PIC = "https://upload.wikimedia.org/wikipedia/";
const PAGE = 40;
const KEEP = "owentools-shop-talk-kept";
const read = () => { try { return new Set(JSON.parse(localStorage.getItem(KEEP) || "[]")); } catch { return new Set(); } };

let quotes = [], people = {}, kept = read(), shown = PAGE, found = [];
const at = { craft: "", tag: "", person: "" };
const craftOf = (quote) => quote.g || people[quote.p].g;
const bare = (name) => name.replace(/ \([^)]*\)$/, "");

function face(name, big) {
  const person = people[name];
  if (!person?.i) return big ? null : el("i", { textContent: bare(name)[0] });
  const img = el("img", { src: PIC + person.i, alt: big ? bare(name) : "", loading: "lazy", referrerPolicy: "no-referrer", className: big ? "face" : "" });
  img.addEventListener("error", () => (big ? img.remove() : img.replaceWith(el("i", { textContent: bare(name)[0] }))));
  return img;
}
const years = (person) => (person.y ? `${person.y[0]}${person.y[1] ? ` to ${person.y[1]}` : ", living"}` : "");

function slip(quote) {
  const person = people[quote.p];
  const who = el("button", { type: "button", className: "who" }, face(quote.p), el("span", {}, el("b", { textContent: bare(quote.p) }), el("small", { textContent: person.d || person.g })));
  who.addEventListener("click", () => showPerson(quote.p, true));
  const source = el("span", {}, `${quote.w}${quote.y && !quote.w.includes(quote.y) ? ` (${quote.y})` : ""}. `,
    el("a", { href: quote.u, target: "_blank", rel: "noopener", textContent: quote.v === 1 ? "Checked against the text" : quote.v === 3 ? `Found in ${quote.b}` : "Source given on Wikiquote" }));
  if (quote.s) source.append(", ", el("a", { href: quote.s, target: "_blank", rel: "noopener", textContent: "original" }));
  const keep = el("button", { type: "button", textContent: "Keep" });
  const mark = () => { const on = kept.has(quote.q); keep.setAttribute("aria-pressed", on); keep.textContent = on ? "Kept" : "Keep"; };
  keep.addEventListener("click", () => {
    if (!kept.delete(quote.q)) kept.add(quote.q);
    try { localStorage.setItem(KEEP, JSON.stringify([...kept])); } catch { /* storage blocked */ }
    mark();
  });
  mark();
  const size = quote.q.length < 75 ? " short" : quote.q.length < 135 ? " mid" : "";
  const node = el("article", { className: "slip" + size }, el("blockquote", { textContent: quote.q }), who, el("footer", {}, source, keep));
  node.quote = quote;
  return node;
}

/** Take from each person in turn, so one of them never fills the page. */
function mix(list) {
  const piles = new Map();
  for (const quote of list) piles.has(quote.p) ? piles.get(quote.p).push(quote) : piles.set(quote.p, [quote]);
  const rows = [...piles.values()], out = [];
  for (let i = 0; out.length < list.length; i += 1) for (const pile of rows) if (pile[i]) out.push(pile[i]);
  return out;
}

function draw(keepPlace) {
  const words = plain($("search").value.trim()).split(/\s+/).filter(Boolean);
  const topic = $("topic").value, [from, to] = $("era").value.split("-").map(Number);
  const only = $("saved").getAttribute("aria-pressed") === "true";
  found = mix(quotes.filter((quote) => (!at.craft || craftOf(quote) === at.craft) && (!at.tag || people[quote.p].t.includes(at.tag)) && (!at.person || quote.p === at.person)
    && (!topic || quote.t.includes(topic)) && (!to || (quote.y && quote.y >= from && quote.y <= to)) && (!only || kept.has(quote.q)) && words.every((word) => quote.find.includes(word))));
  if (!keepPlace) { shown = PAGE; document.querySelector("main").scrollTop = 0; }
  const speakers = new Set(found.map((quote) => quote.p)).size;
  $("count").replaceChildren(`${found.length} ${found.length === 1 ? "quote" : "quotes"} from ${speakers} ${speakers === 1 ? "person" : "people"}`);
  for (const [key, text] of [["tag", at.tag], ["person", bare(at.person)]]) {
    if (!text) continue;
    const off = el("button", { type: "button", textContent: `${text} ×`, title: "Remove this filter" });
    off.style.cssText = "margin-left:14px;color:var(--yellow)";
    off.addEventListener("click", () => { at[key] = ""; draw(); });
    $("count").append(off);
  }
  $("slips").replaceChildren(...found.slice(0, shown).map(slip));
  $("more")?.remove();
  if (!found.length) $("slips").append(el("p", { className: "none", textContent: only && !kept.size ? "Press Keep under a quote and it will be here." : "Nothing matches. Try fewer words, or another craft." }));
  if (found.length > shown) {
    const more = el("button", { type: "button", id: "more", textContent: "Show more" });
    more.addEventListener("click", () => { $("slips").append(...found.slice(shown, shown + PAGE).map(slip)); shown += PAGE; if (shown >= found.length) more.remove(); });
    $("slips").after(more);
  }
  for (const button of $("crafts").children) button.setAttribute("aria-pressed", button.dataset.craft === at.craft);
}

function showPerson(name, open) {
  const person = people[name], box = $("person");
  if (!person) return;
  const tags = el("div", { className: "tags" }, ...[...new Set([person.g, ...person.t])].map((tag, i) => {
    const button = el("button", { type: "button", textContent: tag });
    button.addEventListener("click", () => { Object.assign(at, i ? { craft: "", tag, person: "" } : { craft: tag, tag: "", person: "" }); box.classList.remove("is-open"); draw(); });
    return button;
  }));
  const count = quotes.filter((quote) => quote.p === name).length;
  const all = el("button", { type: "button", textContent: count === 1 ? "See their quote" : `See their ${count} quotes` });
  all.style.cssText = "color:var(--yellow);text-decoration:underline;text-underline-offset:3px";
  all.addEventListener("click", () => { Object.assign(at, { craft: "", tag: "", person: name }); $("search").value = $("topic").value = $("era").value = ""; $("saved").setAttribute("aria-pressed", false); box.classList.remove("is-open"); draw(); });
  const close = el("button", { type: "button", id: "close", textContent: "Back to the quotes" });
  close.addEventListener("click", () => box.classList.remove("is-open"));
  const parts = [close, face(name, true), el("h2", { textContent: bare(name) }), el("p", { className: "years", textContent: years(person) }), tags];
  if (person.x) parts.push(el("p", { textContent: person.x }));
  parts.push(el("p", {}, all, ...(person.w ? [" · ", el("a", { href: `https://en.wikipedia.org/wiki/${encodeURIComponent(person.w)}`, target: "_blank", rel: "noopener", textContent: "Wikipedia" })] : []),
    ...(!person.y?.[0] || person.y[0] > 1875 ? [" · ", el("a", { href: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${bare(name)} ${/Singing|Piano|Strings|Guitar|Jazz|Dance|Acting/.test(person.g) ? "masterclass OR interview" : "interview"}`)}`, target: "_blank", rel: "noopener", textContent: "Hear them talk" })] : [])));
  const link = (other) => { const button = el("button", { type: "button", textContent: bare(other) }); button.addEventListener("click", () => showPerson(other, true)); return button; };
  if (person.a.length) parts.push(el("h3", { textContent: "What the others say" }), ...person.a.map((said) => el("blockquote", {}, said.q, el("footer", {}, link(said.by), said.w.replace(said.by, ""))))) ;
  const spoke = Object.entries(people).flatMap(([other, it]) => it.a.filter((said) => said.by === name).map((said) => [other, said]));
  if (spoke.length) parts.push(el("h3", { textContent: "On the others" }), ...spoke.map(([other, said]) => el("blockquote", {}, said.q, el("footer", {}, "About ", link(other)))));
  const near = Object.keys(people).filter((other) => other !== name && people[other].g === person.g).map((other) => [people[other].t.filter((tag) => person.t.includes(tag)).length * 60 - Math.abs((people[other].y?.[0] ?? 0) - (person.y?.[0] ?? 0)), other]).sort((a, b) => b[0] - a[0]).slice(0, 7);
  if (near.length) parts.push(el("h3", { textContent: "Same trade" }), el("div", { className: "kin" }, ...near.map(([, other]) => link(other))));
  box.replaceChildren(...parts.filter(Boolean));
  box.scrollTop = 0;
  if (open) { box.classList.add("is-open"); if (matchMedia("(max-width: 900px)").matches) close.focus(); }
  for (const node of document.querySelectorAll(".slip.is-on")) node.classList.remove("is-on");
  history.replaceState(null, "", `#${encodeURIComponent(name)}`);
}

fetch("craft.json?v=2").then((reply) => reply.json()).then((data) => {
  ({ quotes, people } = data);
  for (const quote of quotes) { const person = people[quote.p]; quote.find = plain([quote.p, quote.q, quote.w, craftOf(quote), person.g, person.t.join(" "), person.d].join(" ")); }
  const count = (list) => list.reduce((map, one) => map.set(one, (map.get(one) || 0) + 1), new Map());
  const crafts = [...count(quotes.map(craftOf))].sort((a, b) => a[0].localeCompare(b[0]));
  $("crafts").append(...[["", quotes.length], ...crafts].map(([craft, n]) => {
    const button = el("button", { type: "button" }, craft || "Everything", el("span", { textContent: n }));
    button.dataset.craft = craft;
    button.addEventListener("click", () => { Object.assign(at, { craft, tag: "", person: "" }); draw(); });
    return button;
  }));
  $("topic").append(new Option("Any subject", ""), ...[...count(quotes.flatMap((quote) => quote.t))].sort((a, b) => a[0].localeCompare(b[0])).map(([topic]) => new Option(topic, topic)));
  // A new order each day.
  const day = Math.floor(Date.now() / 864e5);
  const spin = (text) => { let n = day; for (const c of text) n = Math.imul(n ^ c.charCodeAt(0), 16777619); return n >>> 0; };
  quotes.sort((a, b) => spin(a.q) - spin(b.q));
  $("search").addEventListener("input", () => draw());
  $("topic").addEventListener("change", () => draw());
  $("era").addEventListener("change", () => draw());
  $("saved").addEventListener("click", () => { $("saved").setAttribute("aria-pressed", $("saved").getAttribute("aria-pressed") !== "true"); draw(); });
  $("draw").addEventListener("click", () => {
    if (!found.length) return;
    const quote = found[Math.floor(Math.random() * found.length)];
    showPerson(quote.p);
    const node = [...$("slips").children].find((one) => one.quote === quote) ?? slip(quote);
    $("slips").prepend(node);
    node.classList.add("is-on");
    document.querySelector("main").scrollTo({ top: 0, behavior: "smooth" });
  });
  let start = ""; try { start = decodeURIComponent(location.hash.slice(1)); } catch { /* not a name */ }
  draw();
  showPerson(people[start] ? start : quotes[0].p);
}).catch(() => { $("slips").append(el("p", { className: "none", textContent: "The quotes did not load. Refresh the page to try again." })); });
