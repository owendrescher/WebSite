/* Side panel: the world in a year, one polity, or one disputed history. */

const Panel = (() => {
  const root = document.getElementById("panel");
  let go = {};
  let place = null;          // the piece of ground being looked at, see regions.js
  let pressed = null;        // which account's claim is drawn on the map

  // Small element builder; text is always inserted as text, never as HTML.
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "class") el.className = v;
      else if (k === "style") el.style.cssText = v;
      else el.setAttribute(k, v);
    }
    el.append(...kids.flat(Infinity).filter((x) => x != null && x !== false));
    return el;
  }

  const link = (text, url) => h("a", { href: url, target: "_blank", rel: "noopener" }, text);
  const wikiUrl = (t) => `https://en.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, "_"))}`;
  const km2 = (v) => `${d3.format(",")(Number(d3.format(".3r")(v)))} km²`;
  const swatch = (color) => h("span", { class: "swatch", style: `background:${color}` });
  const back = (label = place ? (place.kind === "country" ? `The land of ${place.name}` : place.name) : "The whole world") => h("button", { class: "back", type: "button", onclick: () => go.world() }, "‹ ", label);
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function shortList(items, make, limit, label) {
    const ul = h("ul", { class: "list" }, items.slice(0, limit).map(make));
    if (items.length <= limit) return [ul];
    const more = h("button", { class: "more", type: "button", onclick: () => { ul.append(...items.slice(limit).map(make)); more.remove(); } }, `Show ${items.length - limit} more ${label}`);
    return [ul, more];
  }

  // ---------- Less to read at once ----------

  /* The first sentence or two. Full stops after initials and titles do not end
     a sentence; a very long one is cut at a comma. */
  const NOT_AN_END = /(?:^|[\s(.])(?:[A-Za-z]|St|Dr|Mr|Mrs|Ms|Gen|Col|Lt|Sgt|Capt|Prof|Rev|Hon|Mt|Ft|Jr|Sr|No|vs|c|ca|approx|lit|Sept|Oct|Nov|Dec|Jan|Feb|Aug|Inc|Ltd|Co)\.$/;
  function brief(text, max = 170) {
    const flat = text.split("\n").find(Boolean) || "";
    if (flat.length <= max) return flat;
    const parts = [];
    for (const x of flat.match(/.+?(?:[.!?]["”’)]*(?=\s|$)|$)/g) || [flat]) {
      if (parts.length && NOT_AN_END.test(parts.at(-1))) parts[parts.length - 1] += x; else parts.push(x);
    }
    let out = parts.shift().trim();
    while (parts.length && (out + parts[0]).length <= max) out += ` ${parts.shift().trim()}`;
    if (out.length <= max * 1.25) return out;
    const head = out.slice(0, max), cut = Math.max(head.lastIndexOf(", "), head.lastIndexOf("; "), head.lastIndexOf(": "));
    return `${head.slice(0, cut > max * 0.5 ? cut : head.lastIndexOf(" ")).replace(/(?:[\s,;:(–-]+(?:the|a|an|of|in|on|at|to|for|from|by|with|and|or|as|that|which|who|his|her|its|their|is|was|were|[,;:(–-]))*[\s,;:(–-]*$/i, "")}…`;
  }

  // The years stand beside a title already
  // Two articles often tell the same event
  const words = (s) => new Set((s.toLowerCase().match(/[a-zà-ÿ]{4,}/g) || []));
  const alike = (a, b) => { const x = words(a), y = words(b); let n = 0; for (const w of x) if (y.has(w)) n++; return n / Math.max(1, Math.min(x.size, y.size)) > 0.55; };

  // "In 1582, the Hōjō clan…": the date stands in front already
  const undated = (t) => t.replace(/^In (?:(?:early|late|mid|the (?:spring|summer|autumn|winter) of|[A-Z][a-z]+)[ -])?\d{3,4}, (.)/, (m, c) => c.toUpperCase());
  const bare = (t) => t.replace(/\s*\((?:c\. ?)?\d{3,4}\D.*\)$/, "").replace(/:?\s*\d{3,4}\s?[–-]\s?\d{2,4}$/, "") || t;

  // A paragraph that opens when asked
  function gist(text, max = 170, after = null) {
    const short = brief(text, max), full = text.split("\n").filter(Boolean);
    const box = h("div", { class: "gist" }, h("p", null, short, " "));
    const longer = full.length > 1 || full[0] !== short;
    if (longer || after) box.firstChild.append(h("button", { class: "more", type: "button", onclick: () => box.replaceChildren(...full.map((t) => h("p", null, t)), after || "") }, longer ? "Read more" : "Source"));
    return box;
  }

  function sentences(text) {
    const out = [];
    for (const line of text.split("\n").filter(Boolean)) {
      const parts = [];
      for (const x of line.match(/.+?(?:[.!?]["”’)]*(?=\s|$)|$)/g) || [line]) {
        if (parts.length && NOT_AN_END.test(parts.at(-1))) parts[parts.length - 1] += x; else parts.push(x);
      }
      out.push(...parts.map((x) => x.trim()).filter((x) => x.length > 2));
    }
    return out;
  }
  // Names that have an article of their own stand out, so a list can be skimmed
  function marked(text, links = []) {
    let best = null;
    for (const l of links) {
      const name = l.replace(/ \(.*\)$/, ""), i = name.length > 3 ? text.indexOf(name) : -1;
      if (i >= 0 && (!best || i < best.i)) best = { i, n: name.length };
    }
    return best ? [text.slice(0, best.i), h("b", null, text.slice(best.i, best.i + best.n)), text.slice(best.i + best.n)] : [text];
  }
  /* Running text as bullet points, one thought each. Very short sentences join
     the one before, very long ones are cut at a comma until opened. */
  function thoughts(text, each = 190) {
    const out = [];
    for (const s of sentences(text)) {
      if (out.length && (s.length < 45 || out.at(-1).length < 45) && out.at(-1).length + s.length < each) out[out.length - 1] += ` ${s}`;
      else out.push(s);
    }
    return out.map((s) => s.replace(/^(?:However|Moreover|Furthermore|In addition|Additionally|Nevertheless|Meanwhile|Also|Thus|Therefore|Consequently|As a result), (.)/, (m, c) => c.toUpperCase()));
  }
  function points(text, { most = 5, each = 190, links = [], after = null } = {}) {
    const all = thoughts(text, each), ul = h("ul", { class: "points" }, all.slice(0, most).map((s) => h("li", null, marked(brief(s, each), links))));
    const cut = all.length > most || all.slice(0, most).some((s) => brief(s, each) !== s), box = h("div", null, ul);
    if (cut) box.append(h("button", { class: "more", type: "button", onclick: (e) => { ul.replaceChildren(...all.map((s) => h("li", null, marked(s, links)))); e.target.remove(); } }, all.length > most ? `Show ${all.length - most} more` : "Show in full"));
    if (after) box.append(after);
    return box;
  }
  const bullets = (list, cls = "") => h("ul", { class: `points ${cls}` }, list.filter(Boolean).map((x) => h("li", null, x)));

  // Sections stay folded until wanted, are only filled in then, and stay open from year to year
  const opened = new Set(["p-lang", "p-econ", "w-changes", "w-econ", "g-lang", "g-econ", "w-lang"]);
  function fold(id, title, note, fill) {
    const d = h("details", { class: "fold" }, h("summary", null, h("b", null, title), note != null && h("span", { class: "when" }, note)));
    const draw = () => { if (d.children.length === 1) d.append(h("div", { class: "fold-body" }, fill())); };
    if (opened.has(id)) { d.open = true; draw(); }
    d.addEventListener("toggle", () => { if (d.open) { opened.add(id); draw(); } else opened.delete(id); });
    return d;
  }

  // A picture that fades in, tries the long address if the short one fails, and leaves no gap
  const shapes = new Map();   // pictures shown before need no second entrance
  function photo(file, width, alt, gone) {
    const known = shapes.has(`${file}|${width}`);
    const img = h("img", { class: `photo${known ? " is-in is-known" : ""}`, alt, decoding: known ? "sync" : "async", onload: () => { img.classList.add("is-in"); shapes.set(`${file}|${width}`, img.naturalWidth / img.naturalHeight); }, onerror: () => { if (img.dataset.again) return gone ? gone() : img.remove(); img.dataset.again = 1; img.src = Data.flagUrl(file, width); } });
    img.src = Data.picUrl(file, width);
    return img;
  }
  const commonsUrl = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`;
  const commons = (file, text = "Image credit") => link(text, commonsUrl(file));
  const playButton = (label, title, act) => h("button", { class: "story-button", type: "button", title, "aria-label": title, onclick: act }, h("i", { "aria-hidden": "true" }), label);

  // ---------- The world in a year ----------

  // Finding out who lived outside any state takes a moment. While the years run
  // the last count stands in, and is put right as soon as they stop.
  let playing = false, counted = null, later = null;
  function outside(month) {
    if (!playing || !counted || Math.abs(counted.month - month) > 100 * 12) counted = { month, list: Peoples.active(month).filter((x) => !Peoples.claimedBy(x.s, month)) };
    return counted.list;
  }

  function world(month) {
    const year = Math.floor(month / 12), when = Data.yearLabel(year);
    const f = Data.frame(month), n = f.byPolity.size;
    const out = [h("h2", null, `The world in ${when}`)];
    const wild = outside(month), tongues = Tongues.grouped(wild);
    const big = [...f.byPolity.values()].sort((a, b) => b.area - a.area);
    out.push(bullets([
      n ? h("span", null, h("b", null, `${n} ${n === 1 ? "state or territory" : "states and territories"}`), " on the map.") : "No states are mapped for this year.",
      big[0] && h("span", null, "The largest is ", h("b", null, big[0].p.name), `, about ${km2(big[0].area)}.`),
      wild.length > 1 && h("span", null, h("b", null, `${wild.length} peoples`), ` are shown outside any state${tongues.length > 2 ? `, speaking languages of ${tongues.length} groups` : ""}.`),
      "Click a country or a people to fly in."
    ]));

    const reach = year < 0 ? 60 : year < 1000 ? 25 : year < 1700 ? 10 : year < 1880 ? 4 : 1;
    const near = Data.events.filter((e) => Math.abs(e.y - year) <= reach).sort((a, b) => Math.abs(a.y - year) - Math.abs(b.y - year)).slice(0, 6).sort((a, b) => a.y - b.y || (a.m || 0) - (b.m || 0));
    if (near.length) out.push(h("h3", null, "Around this time"));
    for (const e of near) out.push(h("div", { class: "moment" },
      h("span", { class: "when" }, e.m ? `${MONTHS[e.m - 1]} ${Data.yearLabel(e.y)}` : `${e.y < -500 ? "About " : ""}${Data.yearLabel(e.y)}`),
      h("b", null, e.t), points(e.x, { most: 2, each: 170, after: h("p", { class: "small" }, e.s.map(([t, u], i) => [i ? ", " : "", link(t, u)])) })));

    if (n) {
      out.push(h("h3", null, "Largest"), ...shortList(big, (e) => h("li", null, h("button", { class: "row-button", type: "button", onclick: () => go.polity(e.p, true) }, swatch(Data.colorOf(e.main, f)), h("b", null, e.p.name), h("span", { class: "when" }, km2(e.area)))), 8, "states"));
      const rich = [...f.byPolity.values()].map((e) => ({ e, v: Economy.of(e.p)?.gdp && Economy.at(e.p, year).gdp })).filter((x) => x.v && Math.abs(x.v[0] - year) <= 1).sort((a, b) => b.v[1] - a.v[1]);
      if (rich.length > 20) out.push(fold("w-econ", "Largest economies", null, () => [...shortList(rich, ({ e, v }) => h("li", null, h("button", { class: "row-button", type: "button", onclick: () => go.polity(e.p, true) }, swatch(Data.colorOf(e.main, f)), h("span", { class: "grow" }, h("b", null, e.p.name), Economy.at(e.p, year).goods.length > 0 && h("span", { class: "small" }, ` ${Economy.at(e.p, year).goods.slice(0, 2).join(", ")}`)), h("span", { class: "when" }, Economy.dollars(v[1])))), 8, "economies"), h("p", { class: "small" }, "Yearly output in US dollars of the time, with the main exports.")]));
      else {
        const sold = big.map((e) => ({ e, g: Economy.at(e.p, year)?.goods })).filter((x) => x.g?.length);
        if (sold.length) out.push(fold("w-econ", "What they sold", null, () => soldList(sold, f)));
      }
      if (tongues.length) out.push(fold("w-lang", "Languages outside the states", `${tongues.length} groups`, () => nativeTongues(wild)));
    }

    const ch = Data.changesIn(year), us = Data.usRows.filter((r) => Math.floor(r.a / 12) === year && r.change);
    out.push(fold("w-changes", "Changes this year", ch.seam ? null : ch.items.length || "none", () => {
      if (ch.seam) return h("p", null, "From 1886 the borders come from a more precise dataset, so small shifts this year are not real events.");
      if (ch.items.length) return [...shortList(ch.items, (c) => h("li", null, changeRow(c, f)), 12, "changes"), year < 1886 && h("p", { class: "small" }, "Before 1886 a change can appear a few years after it happened.")];
      const p = Data.prevChange(year), q = Data.nextChange(year);
      return h("ul", { class: "list" },
        p != null && h("li", null, h("button", { class: "row-button", type: "button", onclick: () => go.year(p) }, "Previous change", h("span", { class: "when" }, Data.yearLabel(p)))),
        q != null && h("li", null, h("button", { class: "row-button", type: "button", onclick: () => go.year(q) }, "Next change", h("span", { class: "when" }, Data.yearLabel(q)))));
    }));
    if (us.length) out.push(fold("w-us", "Inside the United States", us.length, () => us.map((r) => h("div", { class: "event" }, h("span", { class: "when" }, r.date), h("b", null, r.name), gist(r.change, 140, h("p", { class: "small" }, `Newberry Library Atlas ${r.cite}`))))));
    const ds = Data.disputes.filter((d) => year >= d.from && (!d.to || year <= d.to));
    if (ds.length) out.push(fold("w-disputes", "Disputed histories", ds.length, () => h("ul", { class: "list" }, ds.map((d) => disputeRow(d, `since ${d.from}`)))));
    if (year < 1960) out.push(fold("w-peoples", "Peoples outside any state", null, () => shortList(wild, peopleRow, 12, "peoples")));
    out.push(fold("w-areas", "Look at one area", null, () => h("ul", { class: "places" }, Regions.top.map((r) => h("li", null, h("button", { type: "button", onclick: () => go.place(r) }, r.name))))),
      fold("w-note", "What blank land means", null, () => h("p", null, coverageNote(year))));
    return out;
  }
  const soldList = (list, f) => shortList(list, ({ e, g }) => h("li", null, h("button", { class: "row-button", type: "button", onclick: () => go.polity(e.p, true) }, swatch(Data.colorOf(e.main, f)), h("span", { class: "grow" }, h("b", null, e.p.name), h("span", { class: "small sold" }, first(g.slice(0, 5).join(", ")))))), 8, "states");
  const disputeRow = (d, note) => h("li", null, h("button", { class: "row-button", type: "button", onclick: () => go.dispute(d) }, h("span", { class: "pin" }, "≠"), h("b", null, d.title), note && h("span", { class: "when" }, note)));

  // ---------- One piece of ground: a continent, an area, a country's land ----------

  const inText = (n) => n.replace(/^The /, "the ");
  const placeButtons = (r) => [
    r.parts.length > 0 && [h("h3", { class: "places-title" }, r.up ? "Smaller areas" : "Areas"), h("ul", { class: "places" }, r.parts.map((x) => h("li", null, h("button", { type: "button", onclick: () => go.place(x) }, x.name))))],
    r.kind === "region" && r.countries.length > 1 && [h("h3", { class: "places-title" }, "Country by country"), h("ul", { class: "places" }, r.countries.map((p) => h("li", null, h("button", { type: "button", onclick: () => go.place(Regions.country(p, r.self || r)) }, p.name))))]
  ].filter(Boolean).flat();

  function ground(r, month) {
    const year = Math.floor(month / 12), when = Data.yearLabel(year), f = Data.frame(month);
    const list = Regions.rulers(r, month), one = r.kind === "country";
    const up = r.up;
    const out = [h("button", { class: "back", type: "button", onclick: () => go.place(up) }, "‹ ", up ? up.name : "The whole world"), h("h2", null, `${one && !/^The /.test(r.name) ? `The land of ${r.name}` : r.name} in ${when}`)];
    const held = d3.sum(list, (e) => e.share), pct = (v) => (v >= 0.995 ? "all" : v < 0.01 ? "under 1%" : `${Math.round(v * 100)}%`);
    const locals = Peoples.active(month).filter((x) => Regions.has(r, x.s.at)), tongues = Tongues.grouped(locals);
    out.push(bullets([
      !list.length ? `No state held this land in ${when}, as far as the map records.` : list.length === 1
        ? h("span", null, h("b", null, list[0].p.name), ` held ${pct(list[0].share)} of this land.`)
        : h("span", null, h("b", null, `${list.length} states and territories`), ` shared this land${held < 0.97 ? `. Together they held about ${pct(held)} of it` : ""}.`),
      locals.length > 1 && h("span", null, h("b", null, `${locals.length} peoples`), ` are recorded here${tongues.length > 1 ? `, with languages of ${tongues.length} groups` : ""}.`)]));
    const jump = (d, label, title) => h("button", { class: "pill", type: "button", title, "aria-label": title, onclick: () => { const y = Regions.nextMove(r, year, d); if (y != null) go.year(y); } }, label);
    out.push(h("div", { class: "actions" }, playButton("Story", `Play the story of ${inText(r.name)}`, () => (one ? go.story("land", r.p) : go.story("region", r))),
      jump(-1, "‹ Earlier", "Go to the last time land changed hands here"), jump(1, "Later ›", "Go to the next time land changes hands here")));
    const row = (p, color, share, more) => h("li", null, h("button", { class: "row-button", type: "button", onclick: () => go.polity(p) }, swatch(color), h("span", { class: "grow" }, h("b", null, p.name), more && h("span", { class: "small" }, ` ${more}`), h("span", { class: "share", style: `width:${Math.max(2, share * 100)}%;background:${color}` })), h("span", { class: "when" }, pct(share))));
    // Colonies and dependencies counted with the power that ruled them
    const powers = [...d3.group(list, (e) => Data.rulerOf(e.span, f) || e.p)].map(([p, v]) => ({ p, v, share: d3.sum(v, (e) => e.share) })).sort((a, b) => b.share - a.share);
    const grouped = powers.length < list.length * 0.8;
    if (grouped) out.push(h("h3", null, "The powers behind it"), ...shortList(powers, (g) => row(g.p, Data.colorOf(f.byPolity.get(g.p)?.main || g.v[0].span, f), g.share, g.v.length > 1 ? `${g.v.length} territories` : null), 5, "powers"));
    const each = () => shortList(list, (e) => row(e.p, Data.colorOf(e.span, f), e.share), grouped ? 20 : 6, "states");
    if (grouped) out.push(fold("g-each", "Each state and territory", list.length, each));
    else if (list.length) out.push(h("h3", null, "Who held it"), ...each());

    const ch = year === 1886 ? [] : Regions.movesIn(r, year);
    if (ch.length) out.push(fold("g-moves", `Changed hands in ${when}`, ch.length, () => h("ul", { class: "list" }, ch.slice(0, 14).map((c) => h("li", null, h("button", { class: "row-button", type: "button", onclick: () => go.polity(c.to || c.from) }, swatch((c.to || c.from).color),
      h("span", null, c.from && c.to ? [h("b", null, c.from.name), " to ", h("b", null, c.to.name)] : c.to ? [h("b", null, c.to.name), " takes land no state held"] : [h("b", null, c.from.name), " no longer holds land here"]), h("span", { class: "when" }, km2(c.share * r.km2))))))));

    if (r.parts.length) out.push(fold("g-parts", r.up ? "Smaller areas" : "Areas", r.parts.length, () => placeButtons({ ...r, kind: "", parts: r.parts }).slice(1)));
    if (r.kind === "region" && r.countries.length > 1) out.push(fold("g-countries", "Country by country", r.countries.length, () => placeButtons({ ...r, parts: [], kind: "region", countries: r.countries, self: r }).slice(1)));
    const sold = list.map((x) => ({ e: f.byPolity.get(x.p), g: Economy.at(x.p, year)?.goods })).filter((x) => x.e && x.g?.length);
    if (sold.length) out.push(fold("g-econ", "What they sold", null, () => soldList(sold, f)));
    const folk = Peoples.active(month).filter((x) => Regions.has(r, x.s.at));
    if (Tongues.grouped(folk).length) out.push(fold("g-lang", "Languages of its peoples", `${Tongues.grouped(folk).length} groups`, () => nativeTongues(folk)));
    if (folk.length) out.push(fold("g-peoples", "Native and Indigenous peoples", folk.length, () => shortList(folk, peopleRow, 12, "peoples")));
    const ds = Data.disputes.filter((d) => year >= d.from && (!d.to || year <= d.to) && Regions.has(r, d.point));
    if (ds.length) out.push(fold("g-disputes", "Disputed histories", ds.length, () => h("ul", { class: "list" }, ds.map((d) => disputeRow(d)))));
    return out;
  }

  function coverageNote(year) {
    if (year >= 1886) return "Blank land is uninhabited or has no claimed ruler in the data.";
    if (year >= 1500) return "Land without a state was home to the peoples named on it, and to many not recorded here. Its colour shows which family their languages belong to.";
    return "Land without a state was mostly inhabited. Names in italics mark early cultures, known mainly from archaeology.";
  }

  function changeRow(c, f) {
    const e = f.byPolity.get(c.p);
    const color = e ? Data.colorOf(e.main, f) : c.p.color;
    const b = h("b", null, c.p.name);
    const text = {
      appears: [b, " appears"], ends: [b, " ends"], becomes: [h("b", null, c.from?.name), " becomes ", b],
      gains: [b, ` gains ${km2(c.area)}`], loses: [b, ` loses ${km2(c.area)}`],
      status: [b, `: ${(Data.STATUS[c.status] || "").toLowerCase()}`]
    }[c.kind];
    return h("button", { class: "row-button", type: "button", onclick: () => go.polity(c.p, true) }, swatch(color), h("span", null, text));
  }

  // ---------- One polity ----------

  function polity(p, month, spot) {
    const year = Math.floor(month / 12);
    const f = Data.frame(month);
    const e = f.byPolity.get(p);
    const main = e?.main || p.spans[p.spans.length - 1];
    const out = [back()];

    const ruler = e && Data.rulerOf(main, f), when = Data.yearLabel(year);
    const own = Data.flagFor(p, year);
    const flag = own || (ruler && Data.flagFor(ruler, year));
    const status = e ? Data.statusText(main, f) : "";
    const head = h("header", { class: "who" });
    if (flag) head.append(h("a", { class: "who-flag", href: commonsUrl(flag.file), target: "_blank", rel: "noopener", title: `${own ? "Flag" : `Flag of ${ruler.name}, the ruling power`}${flag.sure ? "" : " (undated, may be a later one)"}. Image credit` }, photo(flag.file, 120, `Flag of ${own ? p.name : ruler.name}`, () => head.querySelector(".who-flag")?.remove())));
    head.append(h("div", null, h("h2", { class: p.name.length > 22 ? "is-long" : "" }, p.name), h("div", { class: "status-line" }, swatch(Data.colorOf(main, f)), status || Data.spanLabel(p.spans[0].a, Math.max(...p.spans.map((x) => x.b))))));
    out.push(head);
    const then = !e && standIn(p, month);
    if (!e) out.push(h("p", null, `Not on the map in ${when}. `, then && [h("button", { class: "more", type: "button", onclick: () => go.polity(then.p) }, `See ${then.p.name}, which held this land`), " "], h("button", { class: "more", type: "button", onclick: () => go.polity(p, true, peak(p)) }, `Go to ${Data.yearLabel(Math.floor(peak(p) / 12))}`)), p.text && points(p.text, { most: 6, after: p.wiki && source(p.wiki) }));

    const spotHere = spot || (e && AtlasMap.anchorOf(e.main)?.at);
    const home = History.homeland(p, spotHere);
    out.push(h("div", { class: "actions" },
      home !== p && playButton("Story", `Play the story of ${p.name}`, () => go.story("state", p, spotHere)),
      home && (home === p || spot) && playButton(home === p ? "Story" : `Story of this land, now ${home.name}`, home === p ? `Play the story of ${p.name}` : `Play the story of the land that is now ${home.name}`, () => go.story("land", p, spotHere))));
    if (e) out.push(yearCard(p, home, year, main, f, e));
    const trade = e && economy(p, home, year, ruler), mark = trade && Economy.at(p, year);
    if (trade) out.push(fold("p-econ", "Economy and exports", mark?.goods[0] ? Tongues.join(mark.goods.slice(0, 2)).replace(" and ", ", ") : null, () => economy(p, home, year, ruler)));
    const said = stateTongues(p, ruler, e, month);
    if (said) out.push(fold("p-lang", "Languages", null, () => stateTongues(p, ruler, e, month)));

    out.push(fold("p-about", `About ${p.name}`, null, () => {
      const facts = [["On the map", runs(p).map((r) => Data.spanLabel(r.a, r.b)).slice(0, 4).join(", ")]];
      if (p.born != null || p.died != null) facts.push(["Dates given by Wikidata", p.died != null ? `${p.born != null ? Data.yearLabel(p.born) : "unknown"} – ${Data.yearLabel(p.died)}` : `founded ${Data.yearLabel(p.born)}`]);
      if (main.rel?.length && main.group) facts.push(["Relations", main.rel.join("; ")]);
      return [p.text && points(p.text, { most: 8 }), p.wiki && h("p", { class: "small" }, link(`Wikipedia: ${p.wiki}`, wikiUrl(p.wiki)), p.text ? " (CC BY-SA)" : ""), h("dl", { class: "facts" }, facts.flatMap(([k, v]) => [h("dt", null, k), h("dd", null, v)]))];
    }));
    out.push(fold("p-size", "Size over time", e ? km2(e.area) : null, () => extentChart(p, month)));

    const chain = (title, rows) => rows.length > 0 && [h("h4", null, title), h("ul", { class: "list" }, rows.map(([name, wiki]) => {
      const t = Data.polities.find((q) => q.spans.length && ((wiki && q.wiki === wiki) || q.name === name));
      return h("li", null, t
        ? h("button", { class: "row-button", type: "button", onclick: () => go.polity(t, true, t.spans[0].a > month || t.spans.at(-1).b < month ? peak(t) : null) }, swatch(t.color), h("b", null, name), h("span", { class: "when" }, Data.spanLabel(t.spans[0].a, t.spans.at(-1).b)))
        : h("span", { class: "row-button" }, wiki ? link(name, wikiUrl(wiki)) : name));
    }))];
    if (p.before.length || p.after.length) out.push(fold("p-chain", "Before and after", null, () => [chain("Came before", p.before), chain("Came after", p.after)].filter(Boolean)));
    if (spot) out.push(fold("p-spot", "Who has held this spot", null, () => [h("p", { class: "small" }, `At ${coord(spot)}, the point you clicked.`),
      ...shortList(Data.historyOf(spot), (r) => h("li", null, h("button", {
        class: `row-button${r.a <= month && month <= r.b ? " is-now" : ""}`, type: "button",
        onclick: () => go.polity(r.p, false, r.a <= month && month <= r.b ? null : Math.floor((r.a + r.b) / 24) * 12 + 11, spot)
      }, swatch(r.p.color), h("b", null, r.p.name), h("span", { class: "when" }, Data.spanLabel(r.a, r.b)))), 14, "rulers")]));
    const folk = e ? Peoples.within(e.spans, month) : [];
    if (folk.length) out.push(fold("p-peoples", "Native and Indigenous peoples", folk.length, () => [...shortList(folk, peopleRow, 12, "peoples"), h("p", { class: "small" }, "Numbers are populations when each was described, mostly 1850 to 1950.")]));
    const inArea = Data.disputes.filter((d) => year >= d.from && d.areas.some((id) => Data.areas[id] != null && e?.spans.some((x) => touches(x, d.point))));
    if (inArea.length) out.push(fold("p-disputes", "Disputed histories", inArea.length, () => h("ul", { class: "list" }, inArea.map((d) => disputeRow(d)))));

    out.push(fold("p-sources", "Sources", null, () => h("ul", { class: "cites" },
      h("li", null, "Borders: ", main.t.era === "micro" ? "too small for the border datasets, so it is drawn as a dot with dates compiled for this atlas" : main.code ? link("CShapes 2.0", "https://icr.ethz.ch/data/cshapes/") : link("Cliopatria", "https://doi.org/10.1038/s41597-025-04516-9"),
        main.t.era === "micro" ? "." : main.code ? ". Names, rulers and occupations compiled for this atlas." : ". Approximate, dated to the year at best."),
      flag && h("li", null, "Flag: ", commons(flag.file, "Wikimedia Commons"), own ? (flag.sure ? "." : ". Undated in the source, so this may be a later flag or a reconstruction.") : `. It is the flag of ${ruler.name}, the ruling power.`),
      p.qid && h("li", null, "Flags and succession: ", link(`Wikidata ${p.qid}`, `https://www.wikidata.org/wiki/${p.qid}`)),
      p.seshat.length > 0 && h("li", null, "Research data: ", p.seshat.slice(0, 4).flatMap((x, i) => [i ? ", " : "", link(`Seshat ${x}`, `https://seshat-db.com/core/polity/${encodeURIComponent(x)}`)])))));
    return out;
  }

  // ---------- Languages ----------

  const familyButton = (x) => h("button", { class: "family", type: "button", onclick: () => go.family(x) }, swatch(x.color), x.name);
  const tongueLink = (t) => link(t.name, wikiUrl(t.wiki));
  function nativeTongues(list) {
    const groups = Tongues.grouped(list);
    if (!groups.length) return null;
    const row = (g) => h("li", null, familyButton(g.f), g.names.length > 0 && h("span", null, ` ${Tongues.join(g.names, 7)}`));
    const out = shortList(groups, row, 6, "families");
    out[0].className = "points is-families";
    return out;
  }
  function stateTongues(p, ruler, e, month) {
    const own = Tongues.of(p), set = own || Tongues.of(ruler), folk = e ? Peoples.within(e.spans, month).filter((x) => !x.p.early) : [];
    if (!set && !folk.length) return null;
    const year = Math.floor(month / 12), out = [];
    if (set) {
      const lead = set.official.length ? set.official : set.common, rest = set.official.length ? set.common : [];
      out.push(h("h4", null, set.official.length ? (own ? "Official" : `Official under ${ruler.name}`) : "Spoken in this state"));
      const row = (t) => { const x = Tongues.facts(t); return h("li", null, h("b", null, tongueLink(t)), x && `: ${x}`); };
      const list = shortList(lead, row, 6, "languages");
      list[0].className = "points";
      out.push(...list);
      if (rest.length) out.push(h("h4", null, "Also widely spoken"), h("p", null, rest.slice(0, 24).flatMap((t, i) => [i ? ", " : "", tongueLink(t)])));
      if (set.regional.length) out.push(h("h4", null, "Recognised in some regions"), h("p", null, set.regional.slice(0, 24).flatMap((t, i) => [i ? ", " : "", tongueLink(t)])));
      out.push(h("p", { class: "small" }, "From the fact box of ", link(`Wikipedia: ${set.src}`, wikiUrl(set.src)), `, which covers the state's whole life rather than ${Data.yearLabel(year)} alone.`));
    }
    const native = nativeTongues(folk);
    if (native) out.push(h("h4", null, "Languages of the peoples living here"), ...native);
    return out;
  }

  // One family: what it is, who spoke it, how its languages are doing
  const RISK = [["safe", "safe"], ["vulnerable", "vulnerable"], ["definitely endangered", "endangered"], ["severely endangered", "severely endangered"], ["critically endangered", "nearly lost"], ["extinct", "no longer spoken"]];
  const riskOf = (t) => RISK.find(([k]) => (t.risk || "").toLowerCase().includes(k))?.[1];
  function family(f, month) {
    const year = Math.floor(month / 12), all = Peoples.speakers(f), now = Peoples.speakers(f, month), by = d3.group(all.filter((p) => p.tongue.name), (p) => p.tongue.name);
    const tongues = [...by].map(([name, v]) => ({ name, v, t: v[0].tongue, n: Math.max(0, ...v.map((p) => p.tongue.speakers || 0)) })).sort((a, b) => b.n - a.n || b.v.length - a.v.length);
    const lost = tongues.filter((x) => riskOf(x.t) === "no longer spoken").length, risky = tongues.filter((x) => /endangered|lost/.test(riskOf(x.t) || "")).length;
    const out = [back(), h("h2", { class: f.name.length > 22 ? "is-long" : null }, f.name), h("div", { class: "status-line" }, swatch(f.color), /^(Languages|Other|Pueblo)|isolate/.test(f.name) ? "Group of languages" : "Language family")];
    out.push(bullets([
      f.note,
      `${all.length} ${all.length === 1 ? "people" : "peoples"} on this map ${all.length === 1 ? "speaks" : "speak or spoke"} ${tongues.length === 1 ? "one language" : `${tongues.length} languages`} of this group.`,
      tongues[0]?.n > 0 && `Most speakers among them today: ${tongues[0].name}, about ${Tongues.many(tongues[0].n)}.`,
      lost + risky > 0 && `UNESCO counts ${risky} of them as endangered${lost ? ` and ${lost} as no longer spoken` : ""}.`,
      !now.length && `None of them is placed on the map in ${Data.yearLabel(year)}.`
    ]), h("p", { class: "small" }, "Read more: ", link(`Wikipedia: ${f.wiki}`, wikiUrl(f.wiki))));
    out.push(h("h3", null, "Languages and their peoples"));
    const list = shortList(tongues, (x) => h("li", null, h("b", null, x.t.wiki ? link(x.name, wikiUrl(x.t.wiki)) : x.name), [x.n ? `about ${Tongues.many(x.n)} speakers` : "", riskOf(x.t) || ""].filter(Boolean).map((y) => `, ${y}`).join(""),
      h("div", { class: "folk" }, x.v.slice(0, 8).map((p, i) => [i ? ", " : "", h("button", { type: "button", onclick: () => go.people(p, true) }, p.name)]), x.v.length > 8 && ` and ${x.v.length - 8} more`)), 14, "languages");
    list[0].className = "points";
    out.push(...list, h("p", { class: "small" }, "Languages, speakers and UNESCO status come from Wikidata. The outline on the map is an estimate: every place is given to the nearest recorded people, and related ones are joined."));
    return out;
  }

  // ---------- What a state lived from ----------

  const share = (v) => `${d3.format(".2~f")(v)}%`;
  const first = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  const lived = (c) => `${Data.yearLabel(c.a)} – ${c.b >= Data.LAST_YEAR ? "today" : Data.yearLabel(c.b)}`;

  // Output per person, year by year. Point at it to read a year, press to go there
  function moneyChart(p, year) {
    const raw = Economy.of(p), rows = raw?.eachp || raw?.each;
    if (!rows || rows.length < 8) return null;
    const WIDTH = 340, HEIGHT = 92, x = d3.scaleLinear([rows[0][0], rows.at(-1)[0]], [2, WIDTH - 2]), y = d3.scaleLinear([0, d3.max(rows, (r) => r[1])], [HEIGHT, 6]);
    const svg = d3.create("svg").attr("class", "chart money").attr("viewBox", `0 0 ${WIDTH} 110`).attr("role", "img").attr("aria-label", `Output per person, from ${Economy.dollars(rows[0][1])} in ${rows[0][0]} to ${Economy.dollars(rows.at(-1)[1])} in ${rows.at(-1)[0]}`);
    svg.append("line").attr("class", "base").attr("x1", 0).attr("x2", WIDTH).attr("y1", HEIGHT).attr("y2", HEIGHT);
    svg.append("path").attr("class", "under").attr("d", d3.area((r) => x(r[0]), HEIGHT, (r) => y(r[1]))(rows));
    svg.append("path").attr("class", "line").attr("d", d3.line((r) => x(r[0]), (r) => y(r[1]))(rows));
    const cross = svg.append("line").attr("class", "now").attr("y1", 0).attr("y2", HEIGHT), dot = svg.append("circle").attr("class", "dot").attr("r", 4);
    svg.append("text").attr("x", 0).attr("y", 106).text(rows[0][0]);
    svg.append("text").attr("x", WIDTH).attr("y", 106).attr("text-anchor", "end").text(rows.at(-1)[0]);
    const read = h("b"), note = h("span", { class: "when" });
    const at = (v) => {
      const r = rows.reduce((a, c) => (Math.abs(c[0] - v) < Math.abs(a[0] - v) ? c : a)), far = Math.abs(r[0] - v) > 2;
      for (const el of [cross, dot]) el.style("display", far ? "none" : null);
      cross.attr("x1", x(r[0])).attr("x2", x(r[0]));
      dot.attr("cx", x(r[0])).attr("cy", y(r[1]));
      const shown = far ? rows.at(-1) : r;
      read.textContent = Economy.dollars(shown[1]);
      note.textContent = ` in ${shown[0]}`;
      return r;
    };
    at(year);
    svg.on("pointermove", (ev) => at(x.invert(d3.pointer(ev)[0]))).on("pointerleave", () => at(year)).on("click", (ev) => go.year(at(x.invert(d3.pointer(ev)[0]))[0]));
    return [h("h4", null, "Output per person"), h("p", { class: "readout" }, read, note, raw.eachp ? ", adjusted for prices in each country" : ""), svg.node()];
  }

  function economy(p, home, year, ruler) {
    const own = Economy.at(p, year), land = home && home !== p ? Economy.at(home, year) : null;
    const any = [own, land].filter(Boolean), pick = (test) => any.find(test);
    const goods = pick((x) => x.goods.length), tr = own?.trade, said = [...(own?.said || []), ...(land?.said || [])].slice(0, 3), coins = own?.money || [];
    if (!goods && !tr && !said.length && !coins.length && !own?.gdp) return null;
    const out = [], of = (v, how) => v && `${how(v[1])}${v[0] === year ? "" : ` (${v[0]})`}`, pc = (v) => share(v).replace("-", "−");
    const facts = [["Output per person", of(own?.each, Economy.dollars)], ["Whole economy", of(own?.gdp, Economy.dollars)], ["Growth in the year", of(own?.growth, pc)], ["Price rise in the year", of(own?.prices, pc)], ["Out of work", of(own?.jobless, pc)], ["Government debt", own?.debt && `${of(own.debt, pc)} of output`],
      ["Human development", own?.hdi && `${own.hdi[1]}, ${own.hdi[1] >= 0.8 ? "very high" : own.hdi[1] >= 0.7 ? "high" : own.hdi[1] >= 0.55 ? "medium" : "low"}`], ["Money", coins.slice(0, 3).join(", ")]].filter(([, v]) => v);
    if (facts.length) out.push(h("dl", { class: "tiles" }, facts.map(([k, v]) => h("div", null, h("dt", null, k), h("dd", null, v)))));
    const line = moneyChart(p, year);
    if (line && year > 1960) out.push(...line);
    if (goods) {
      const g = goods.goodsOf;
      out.push(h("h4", null, g.y ? "Top exports" : "Goods it was known to sell", h("span", null, g.y ? (Math.abs(g.y - year) > 1 ? `As listed for ${g.y}` : `In ${g.y}`) : lived(g))), h("ol", { class: "goods" }, g.list.map((x) => h("li", null, first(x)))),
        g.x && h("p", { class: "quote" }, g.x), source(g.src));
    }
    if (tr) {
      const bars = (title, sum, list) => list?.length > 0 && h("div", null, h("h4", null, title, sum && h("span", null, `${Economy.dollars(sum)} in ${tr.y}`)), h("ul", { class: "bars" }, list.slice(0, 5).map(([n, v]) => h("li", null, h("span", null, n), h("span", { class: "when" }, share(v)), h("i", { style: `width:${(v / Math.max(...list.map((z) => z[1]), 25)) * 100}%` })))));
      out.push(h("div", { class: "two" }, bars("Sold to", tr.sells, tr.to), bars("Bought from", tr.buys, tr.from)), bullets([
        tr.in?.length > 0 && h("span", null, h("b", null, "Bought abroad: "), Tongues.join(tr.in, 7), "."),
        tr.work?.length > 0 && h("span", null, h("b", null, "Main industries: "), Tongues.join(tr.work, 8), "."),
        tr.sec?.length > 1 && h("span", null, h("b", null, "Where output comes from: "), tr.sec.map(([n, v]) => `${n} ${share(v)}`).join(", "), ".")]), source(tr.src));
    }
    for (const c of said) out.push(h("h4", null, c.h ? bare(c.h) : "How it worked", h("span", null, lived(c))), points(c.x, { most: c.h ? 2 : 4, each: 190, after: source(c.src) }));
    if (own?.gdp) out.push(h("p", { class: "small" }, "Yearly figures are in US dollars, from the tables in ", Economy.of(p).table ? link(`Wikipedia: ${Economy.of(p).table}`, wikiUrl(Economy.of(p).table)) : "Wikipedia", " (mostly IMF data) and from Wikidata."));
    return out;
  }

  // ---------- What the country was like in this year ----------

  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  function person(l) {
    const none = () => h("span", { class: "no-face", "aria-hidden": "true" }, l.name[0]);
    const img = l.img && photo(l.img, 120, "", () => img.replaceWith(none()));
    return h("div", { class: "person" }, img || none(), h("div", null, h("b", null, l.name), h("span", null, `${brief(l.office ? cap(l.office) : l.kind === "gov" ? "Head of government" : "Head of state", 46)}, ${l.b && l.b !== l.a ? `${Data.yearLabel(l.a)} – ${Data.yearLabel(l.b)}` : `from ${Data.yearLabel(l.a)}`}`)));
  }
  const source = (x) => h("p", { class: "small" }, "From ", link(`Wikipedia: ${x}`, wikiUrl(x)), " (CC BY-SA)");
  // Each event on a line: when, what, and where it was read
  const eventPoints = (list, most) => {
    const row = (x) => h("li", null, h("span", { class: "when" }, History.dateText(x)), " ", marked(brief(undated(x.x), 200), x.links), " ", h("a", { class: "src", href: wikiUrl(x.src), target: "_blank", rel: "noopener", title: `Source: Wikipedia, ${x.src}` }, "source"));
    const out = shortList(list, row, most, "events");
    out[0].className = "points";
    return out;
  };

  // Shown whole, in its own shape: wide ones across, tall ones beside the words
  function picture(file, alt, caption, beside = []) {
    const row = h("div", { class: "lead" }), fig = h("figure", { class: "chapter-pic" });
    const img = photo(file, 640, alt, () => { fig.remove(); row.classList.add("no-pic"); });
    const r = shapes.get(`${file}|640`);
    if (r) { row.classList.toggle("is-tall", r < 1 / 0.92); fig.classList.add("is-in"); img.style.aspectRatio = r; }
    img.addEventListener("load", () => { row.classList.toggle("is-tall", img.naturalHeight > img.naturalWidth * 0.92); fig.classList.add("is-in"); });
    fig.append(img, h("figcaption", null, caption && h("span", null, caption), commons(file)));
    row.append(fig, h("div", { class: "beside" }, beside));
    return row;
  }

  function yearCard(p, home, year, main, f, e) {
    const box = h("section", { class: "year-card" });
    const ruler = Data.rulerOf(main, f);
    const need = [p, home, ruler].filter((x, i, all) => x && all.indexOf(x) === i && History.has(x));
    const draw = () => {
      const own = History.peek(p), land = home && home !== p && History.peek(home), boss = ruler && History.peek(ruler);
      const s = own && History.stateIn(own, year), t = land && History.stateIn(land, year), r = boss && History.stateIn(boss, year);
      const out = [];
      const ch = s?.chapter && (s.chapterExact || !t?.chapterExact) ? s.chapter : t?.chapter;
      const people = s ? [...s.state.slice(0, 1), ...s.gov.slice(0, 1).filter((g) => !s.state.some((x) => x.name === g.name))] : [];
      const above = !people.length && r ? r.state.slice(0, 1) : [];
      const faces = (people.length || above.length) && h("div", { class: "people" }, [...people, ...above].map(person));
      const pop = s?.population, city = main.capital || s?.capital[0];
      const facts = [city && ["Capital", city], pop && ["Population", `${short(pop[1])}${pop[0] === year ? "" : ` (${Data.yearLabel(pop[0])})`}`], ["Area", km2(e.area)], s?.government.length && ["Government", cap(s.government[0])]].filter(Boolean);
      const tiles = h("dl", { class: "tiles" }, facts.slice(0, 4).map(([k, v]) => h("div", null, h("dt", null, k), h("dd", null, v))));
      if (ch?.pics[0]) out.push(picture(ch.pics[0].file, ch.pics[0].cap || ch.title, ch.pics[0].cap, [faces, tiles].filter(Boolean)));
      else out.push(h("div", { class: "lead" }, h("div", { class: "beside" }, [faces, tiles].filter(Boolean))));

      if (ch) out.push(h("h4", null, bare(ch.title), h("span", null, ch.b > ch.a ? `${Data.yearLabel(ch.a)} – ${ch.b >= Data.LAST_YEAR ? "today" : Data.yearLabel(ch.b)}` : Data.yearLabel(ch.a))), points(ch.x, { most: 6, links: ch.links, after: source(ch.src) }));
      const all = [...(s?.events || []), ...(t?.events || [])].filter((x, i, a) => a.findIndex((o) => o.x === x.x || (o.m === x.m && alike(o.x, x.x))) === i);
      // The three that matter most first, in the order they happened
      const top = new Set([...all].sort((a, b) => b.lv - a.lv || b.links.length - a.links.length).slice(0, 7)), order = (a, b) => (a.m || 13) - (b.m || 13) || (a.d || 32) - (b.d || 32);
      const list = [...all.filter((x) => top.has(x)).sort(order), ...all.filter((x) => !top.has(x)).sort(order)];
      if (list.length) out.push(h("h4", null, `In ${Data.yearLabel(year)}`), ...eventPoints(list, 7));
      else {
        const close = [...new Map([s?.before, t?.before, s?.after, t?.after].filter(Boolean).map((x) => [x.x, x])).values()].sort((x, y) => x.y - y.y);
        if (close.length) out.push(h("h4", null, "Just before and after"), ...eventPoints(close, 4));
      }
      box.replaceChildren(...out.flat());
    };
    if (need.every((x) => History.peek(x) !== undefined)) draw();
    else { box.classList.add("is-loading"); Promise.all(need.map(History.load)).then(() => { box.classList.remove("is-loading"); draw(); }); }
    return box;
  }
  const short = (n) => (n >= 1e9 ? `${d3.format(".3r")(n / 1e9)} billion` : n >= 1e6 ? `${d3.format(".3~r")(n / 1e6)} million` : d3.format(",")(n));

  const touches = (s, pt) => s.t.contains(s.s, pt);
  const coord = ([x, y]) => `${Math.abs(y).toFixed(1)}° ${y < 0 ? "S" : "N"}, ${Math.abs(x).toFixed(1)}° ${x < 0 ? "W" : "E"}`;

  function runs(p) {
    const out = [];
    for (const s of p.spans) {
      const last = out[out.length - 1];
      if (last && s.a <= last.b + 13) last.b = Math.max(last.b, s.b);
      else out.push({ a: s.a, b: s.b });
    }
    return out;
  }

  // A moment when the polity was at its largest
  function peak(p) {
    let best = p.spans[0].a, area = -1;
    for (const s of p.spans) {
      const v = Data.totalArea(p, s.b);
      if (v > area) { area = v; best = s.b; }
    }
    return Math.min(Data.END, Math.floor(best / 12) * 12 + (best % 12 === 11 ? 11 : ((best % 12) + 12) % 12));
  }

  function extentChart(p, month) {
    const WIDTH = 340, HEIGHT = 56;
    const times = [...new Set(p.spans.flatMap((s) => [s.a, s.b + 1]))].sort((a, b) => a - b);
    const a = times[0], b = Math.max(times[times.length - 1], a + 12);
    const x = d3.scaleLinear([a, b], [0, WIDTH]);
    const steps = times.slice(0, -1).map((t, i) => ({ t, u: times[i + 1], v: Data.totalArea(p, t) }));
    const top = d3.max(steps, (d) => d.v) || 1;
    const y = d3.scaleLinear([0, top], [HEIGHT, 2]);
    let d = `M0,${HEIGHT}`;
    for (const s of steps) d += `L${x(s.t).toFixed(1)},${y(s.v).toFixed(1)}L${x(s.u).toFixed(1)},${y(s.v).toFixed(1)}`;
    d += `L${WIDTH},${HEIGHT}Z`;
    const svg = d3.create("svg").attr("class", "chart").attr("viewBox", `0 0 ${WIDTH} 74`).attr("role", "img")
      .attr("aria-label", `Area over time, largest about ${km2(top)}`);
    svg.append("path").attr("class", "fill").attr("d", d).attr("fill", Data.mix(p.color, "#1a2326", 0.15));
    const now = svg.append("line").attr("class", "now").attr("y1", -2).attr("y2", HEIGHT);
    svg.node().moveTo = (m) => now.attr("x1", x(m)).attr("x2", x(m)).style("display", m >= a && m <= b ? null : "none");
    svg.node().moveTo(month);
    svg.append("text").attr("x", 0).attr("y", 70).text(Data.yearLabel(Math.floor(a / 12)));
    svg.append("text").attr("x", WIDTH).attr("y", 70).attr("text-anchor", "end").text(b > Data.END ? "today" : Data.yearLabel(Math.floor((b - 1) / 12)));
    svg.append("text").attr("x", WIDTH / 2).attr("y", 70).attr("text-anchor", "middle").text(`largest: ${km2(top)}`);
    svg.on("click", (ev) => {
      const m = Math.round(x.invert(d3.pointer(ev)[0]));
      let yy = Math.floor(Math.max(a, Math.min(b - 1, m)) / 12);
      go.year(yy === 0 ? 1 : yy);
    });
    return svg.node();
  }

  // ---------- A disputed history ----------

  const cites = (list) => h("ul", { class: "cites" }, list.map((s) => h("li", null, link(s.t, s.u))));

  function dispute(d) {
    const out = [back(), h("h2", null, d.title), h("h3", null, "What both sides accept"), points(d.agreed, { most: 8, each: 260 }), h("h3", null, "The accounts")];
    d.sides.forEach((s, i) => {
      const btn = h("button", { class: "text-button", type: "button", "aria-pressed": pressed === i, onclick: () => { pressed = pressed === i ? null : i; go.claim(d, pressed == null ? null : s); } }, pressed === i ? "Claim shown on map" : "Show this claim on the map");
      out.push(h("section", { class: "side" }, h("div", { class: "party" }, s.party), h("p", { class: "claim" }, s.claim), points(s.text, { most: 8, each: 260, after: cites(s.sources) }), btn));
    });
    out.push(h("h3", null, "What the record shows"), points(d.record.text, { most: 8, each: 260, after: cites(d.record.sources) }),
      fold("d-map", "How this map draws it", null, () => h("p", null, d.map)));
    return out;
  }

  // ---------- Native and Indigenous peoples ----------

  const peopleRow = ({ p }) => h("li", null, h("button", { class: "row-button", type: "button", onclick: () => go.people(p, true) }, swatch(p.color), h("span", null, h("b", null, p.name), p.tongue.name && p.family && p.tongue.name !== p.name && h("span", { class: "small" }, ` ${p.tongue.name}`)), p.pop && h("span", { class: "when" }, d3.format(",")(p.pop))));
  function people(p, month) {
    const year = Math.floor(month / 12), [a, b] = Peoples.span(p);
    const place = p.seg.find((s) => s.a <= month && month <= s.b), over = place && Peoples.claimedBy(place, month);
    const out = [back(), h("h2", { class: p.name.length > 22 ? "is-long" : null }, p.name)];
    out.push(h("div", { class: "status-line" }, swatch(p.color), p.desc || (p.early ? "Early culture" : "Native people")));
    out.push(h("div", { class: "actions" }, playButton("Story", `Play the story of ${p.name}`, () => go.story("people", p))));
    const area = Peoples.areaAt(p, month);
    const facts = [];
    if (over) facts.push(["Claimed by", h("button", { class: "more", type: "button", style: "margin:0;padding:0;font-size:inherit", onclick: () => go.polity(over, true) }, over.name)]);
    if (p.pop) facts.push(["Population", `${d3.format(",")(p.pop)}${p.year ? `, when described about ${Data.yearLabel(p.year)}` : ""}`]);
    if (area) facts.push([`Treaty land in ${Data.yearLabel(year)}`, km2(area)]);
    if (p.alt.length) facts.push(["Also called", p.alt.join(", ")]);
    const list0 = facts.length && h("dl", { class: "facts" }, facts.map(([k, v]) => h("div", null, h("dt", null, k), h("dd", null, v))));
    if (p.pic) out.push(picture(p.pic, p.name, null, list0 || [])); else if (list0) out.push(list0);
    if (!Peoples.placeAt(p, month)) out.push(h("p", null, `Not on the map in ${Data.yearLabel(year)}. `, h("button", { class: "more", type: "button", onclick: () => go.people(p, true, a) }, `Go to ${Data.yearLabel(Math.floor(a / 12))}`)));

    const t = p.tongue, kin = p.family ? Peoples.speakers(p.family, month).filter((x) => x !== p) : [], at = place?.at;
    if (at) kin.sort((x, y) => d3.geoDistance(at, x.seg[0].at) - d3.geoDistance(at, y.seg[0].at));
    if (p.text) out.push(h("h3", null, "At a glance"), points(p.text, { most: 6, after: source(p.wiki) }));
    else out.push(h("p", { class: "small" }, "No article could be matched to this people with confidence. ", link("Search Wikipedia", `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(`${p.name} people`)}`)));
    if (t.name) out.push(h("h3", null, "Language"), bullets([
      p.family ? h("span", null, h("b", null, t.wiki ? link(t.name, wikiUrl(t.wiki)) : t.name), ", part of ", familyButton(p.family)) : h("span", null, h("b", null, t.name), "."),
      p.family?.note,
      t.speakers > 0 && `About ${Tongues.many(t.speakers)} speakers today.`,
      riskOf(t) && `UNESCO status: ${riskOf(t)}.`,
      t.script?.length > 0 && `Written in ${Tongues.join(t.script)} script.`,
      kin.length > 0 && h("span", { class: "folk" }, "Related peoples nearby: ", kin.slice(0, 6).map((x, i) => [i ? ", " : "", h("button", { type: "button", onclick: () => go.people(x, true) }, x.name)]), ".")
    ]), !p.family && h("p", { class: "small" }, "This culture left no writing of its own, so its language is inferred by scholars."));
    if (p.qid) out.push(folkYear(p, year));

    const notes = p.seg.filter((s) => s.note);
    if (notes.length) out.push(h("h3", null, "Removal and loss"), ...notes.map((s) => h("div", { class: "event" }, h("span", { class: "when" }, Data.yearLabel(Math.floor((s.b + 1) / 12))), points(s.note))));
    const list = [...p.land, ...(p.shared || [])].sort((x, y) => x.b - y.b);
    if (list.length) out.push(fold("n-land", "Land taken by the United States", list.length, () => [h("p", { class: "small" }, "From the official schedule of 1899. Each year links to the treaty or order."),
      ...shortList(list, (l) => h("li", null, h("div", { class: `row-button${Math.floor(l.b / 12) === year ? " is-now" : ""}` },
        l.url.startsWith("http") ? link(l.date.slice(0, 4), l.url) : l.date.slice(0, 4),
        h("button", { class: "more", type: "button", style: "margin:0;padding:0", onclick: () => go.people(p, true, l.b - 1) }, km2(l.t.area(l.s))), l.others.length > 0 && h("span", { class: "when" }, "shared"))), 12, "tracts")]));
    if (p.res.length) out.push(fold("n-res", "Reservations today", p.res.length, () => h("ul", { class: "list" }, p.res.map((r) => h("li", { class: "row-button" }, h("b", null, r.name), h("span", { class: "when" }, km2(r.km2)))))));

    out.push(fold("n-sources", "Sources", null, () => h("ul", { class: "cites" },
      p.ref && h("li", null, "Location and population: ", link(`D-PLACE, ${p.ref}`, "https://d-place.org/"), p.year ? `. It describes one moment, about ${Data.yearLabel(p.year)}. The map shows the same place from ${Data.yearLabel(Math.floor(a / 12))}${b >= Data.END ? " to today" : ""}, which is an approximation.` : "."),
      !p.ref && p.seg.length > 0 && h("li", null, "Place and dates were set by hand for this atlas and are approximate."),
      list.length > 0 && h("li", null, "Land: ", link("Tribal Lands Ceded to the United States", "https://catalog.data.gov/dataset/tribal-lands-ceded-to-the-united-states-feature-layer"), ", US Forest Service, from Royce's schedule of 1899. It is the US government's own record, and it includes treaties signed under force or never honoured."),
      p.res.length > 0 && h("li", null, "Reservations: US Census Bureau, 2023. Earlier outlines were often larger."))));
    return out;
  }

  // Filled in when the people's own history has loaded
  function folkYear(p, year) {
    const box = h("section", { class: "year-card" });
    History.load(p).then((hist) => {
      const s = hist && History.stateIn(hist, year);
      if (!s) return;
      const out = [], ch = s.chapter;
      if (ch) {
        out.push(h("h4", null, ch.title, h("span", null, `Around ${Data.yearLabel(year)}`)), points(ch.x, { most: 6, links: ch.links, after: source(ch.src) }));
        if (ch.pics[0]) out.push(picture(ch.pics[0].file, ch.pics[0].cap || ch.title, ch.pics[0].cap));
      }
      if (s.events.length) out.push(h("h4", null, `In ${Data.yearLabel(year)}`), ...eventPoints(s.events, 7));
      box.replaceChildren(...out);
    });
    return box;
  }

  function empty(spot, month, fam) {
    const hist = Data.historyOf(spot);
    const year = Math.floor(month / 12);
    const here = Peoples.near(spot, month, 1.4).slice(0, 12);
    const own = fam || here[0]?.p.family;
    const out = here.length && own
      ? [back(), h("h2", null, "Land without a state"), bullets([
        h("span", null, "People here spoke ", familyButton(own), " languages.".replace(" languages", /[Ll]anguage/.test(own.name) ? "" : " languages")),
        own.note,
        h("span", null, "The nearest recorded people: ", h("b", null, here[0].p.name), here[0].p.tongue.name ? `, whose language is ${here[0].p.tongue.name}.` : "."),
        `No state or empire claimed this place (${coord(spot)}) in ${Data.yearLabel(year)}.`]), h("h3", null, "Peoples around here, nearest first"), h("ul", { class: "list" }, here.map(peopleRow))]
      : here.length
      ? [back(), h("h2", null, "Land without a state"), h("p", null, `No state or empire claimed ${coord(spot)} in ${Data.yearLabel(year)}. These peoples lived around here, nearest first:`), h("ul", { class: "list" }, here.map(peopleRow))]
      : [back(), h("h2", null, "No mapped state here"), h("p", null, `No state or empire is recorded at ${coord(spot)} in ${Data.yearLabel(year)}. ${coverageNote(year)}`)];
    if (hist.length) {
      out.push(h("h3", null, "Who has held this spot"));
      out.push(h("ul", { class: "list" }, hist.map((r) => h("li", null, h("button", { class: "row-button", type: "button", onclick: () => go.polity(r.p, false, Math.floor((r.a + r.b) / 24) * 12 + 11, spot) }, swatch(r.p.color), h("b", null, r.p.name), h("span", { class: "when" }, Data.spanLabel(r.a, r.b)))))));
    }
    return out;
  }

  // ---------- While the years run ----------

  /* A card whose parts never move: each fact has its own place and only its words
     change. The full page comes back when time stands still. */
  let live = null;

  // One line of text. Words fade over, figures just change. `hold`: shortest time to read it
  function slot(el, { hold = 0, plain = false } = {}) {
    let want = null, shown = null, at = -1e9, timer = null;
    const put = () => {
      timer = null;
      if (want.key === shown) return;
      shown = want.key;
      at = performance.now();
      el.replaceChildren(...[want.make()].flat().filter((x) => x != null && x !== false));
      if (!plain) el.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 380, easing: "ease-out" });
    };
    return (key, make = () => key) => {
      if (want?.key === key) return;
      want = { key, make };
      if (timer) return;
      const wait = at + hold - performance.now();
      if (wait > 0) timer = setTimeout(put, wait); else put();
    };
  }
  const tile = (name, opts) => { const dd = h("dd"), set = slot(dd, opts); return { el: h("div", null, h("dt", null, name), dd), set: (v) => set(v || "–", () => (v ? v : h("span", { class: "none", title: "Not recorded" }, "–"))) }; };

  /* A ranking where everyone keeps the same line for as long as they are in it.
     Only the bars grow and shrink. */
  function board(n, title) {
    const lines = d3.range(n).map(() => {
      const dot = swatch("transparent"), name = h("b"), bar = h("span", { class: "share" }), val = h("span", { class: "when" });
      const el = h("button", { class: "row-button", type: "button", onclick: () => line.p && go.polity(line.p) }, dot, h("span", { class: "grow" }, name, bar), val);
      const line = { el, dot, name, bar, val, p: null };
      return line;
    });
    const set = (list) => {
      const near = new Map(list.slice(0, n + 3).map((x) => [x.p, x])), top = list.slice(0, n);
      for (const l of lines) if (l.p && !near.has(l.p)) l.p = null;
      // Someone just below the line only stays while there is room
      for (const x of top) if (!lines.some((l) => l.p === x.p)) {
        const l = lines.find((y) => !y.p) || lines.find((y) => !top.some((t) => t.p === y.p));
        if (!l) continue;
        l.p = x.p;
        l.name.textContent = x.p.name;
        l.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: "ease-out" });
      }
      for (const l of lines) {
        const x = l.p && near.get(l.p);
        l.el.classList.toggle("is-free", !x);
        if (!x) continue;
        l.dot.style.background = l.bar.style.background = x.color;
        l.bar.style.width = `${Math.max(1.5, x.part * 100)}%`;
        l.val.textContent = x.text;
      }
    };
    return { el: h("div", null, h("h3", null, title), h("ul", { class: "list" }, lines.map((l) => h("li", null, l.el)))), set };
  }
  const when = (m) => Data.yearLabel(Math.floor(m / 12));
  const yearOf = (m) => h("span", { class: "live-year" }, when(m));

  function liveWorld(r) {
    const year = yearOf(0), one = r?.kind === "country";
    const title = h("h2", null, r ? `${one && !/^The /.test(r.name) ? `The land of ${r.name}` : r.name} in ` : "The world in ", year);
    const a = tile(r ? "States and territories here" : "States and territories", { plain: true }), b = tile(r ? "Most land held by" : "Largest", { hold: 1800 }), c = tile(r ? "Peoples recorded here" : "Peoples outside any state", { plain: true }), d = tile("Share of this land", { plain: true });
    const rows = board(r ? 8 : 10, r ? "Who held it" : "Largest"), news = h("div", { class: "live-news" }), tell = slot(news, { hold: 4200 });
    let counted = null;
    return {
      nodes: [r && h("button", { class: "back", type: "button", onclick: () => go.place(r.up) }, "‹ ", r.up ? r.up.name : "The whole world"), title, h("dl", { class: "tiles" }, a.el, c.el, b.el, r && d.el), !r && h("h3", null, "Around this time"), !r && news, rows.el],
      update(m) {
        const y = Math.floor(m / 12), f = Data.frame(m);
        year.textContent = when(m);
        if (r) {
          const list = Regions.rulers(r, m);
          if (!counted || Math.abs(counted.y - y) >= 10) counted = { y, n: Peoples.active(m).filter((x) => Regions.has(r, x.s.at)).length };
          a.set(list.length ? String(list.length) : "none");
          b.set(list[0]?.p.name);
          d.set(list[0] ? `${Math.round(list[0].share * 100)}%` : "–");
          rows.set(list.map((e) => ({ p: e.p, color: Data.colorOf(e.span, f), part: e.share, text: e.share < 0.01 ? "under 1%" : `${Math.round(e.share * 100)}%` })));
        } else {
          const list = [...f.byPolity.values()].sort((x, z) => z.area - x.area);
          a.set(String(list.length));
          b.set(list[0]?.p.name);
          rows.set(list.slice(0, 16).map((e) => ({ p: e.p, color: Data.colorOf(e.main, f), part: e.area / list[0].area, text: km2(e.area) })));
          const last = Data.events.filter((e) => e.y * 12 + (e.m || 12) - 1 <= m && y - e.y < (y < 0 ? 200 : y < 1500 ? 90 : 25)).sort((x, z) => z.y - x.y || (z.m || 13) - (x.m || 13))[0];
          if (last) tell(`${last.y}${last.t}`, () => [h("span", { class: "when" }, Data.yearLabel(last.y)), h("b", null, last.t), h("p", null, brief(last.x, 150))]);
        }
        c.set(String(r ? counted.n : outside(m).length));
      }
    };
  }

  // Who holds the land of a state in a year when the state itself is not there
  function standIn(p, month) {
    const home = History.homeland(p) || p, at = AtlasMap.anchorOf(Data.frame(Data.END).byPolity.get(home)?.main || home.spans.reduce((a, b) => (b.t.area(b.s) > a.t.area(a.s) ? b : a)))?.at, f = Data.frame(month);
    const s = at && f.spans.find((x) => x.t.contains(x.s, at));
    return s ? f.byPolity.get(s.p) : null;
  }

  function livePolity(p) {
    const main0 = p.spans[0], year = yearOf(0), flagBox = h("span", { class: "who-flag" }), setFlag = slot(flagBox), dot = swatch(p.color), status = h("span"), setStatus = slot(status, { hold: 1200 });
    const face = h("div", { class: "live-person" }), setFace = slot(face, { hold: 1500 });
    const t = { city: tile("Capital", { hold: 800 }), pop: tile("Population", { plain: true }), area: tile("Area", { plain: true }), gov: tile("Government", { hold: 1200 }), gdp: tile("Output per person", { plain: true }), goods: tile("Known for selling", { hold: 2500 }) };
    const era = h("div", { class: "live-era" }), setEra = slot(era, { hold: 2500 }), news = h("div", { class: "live-news" }), tell = slot(news, { hold: 3000 });
    const chart = extentChart(p, main0.a), home = History.homeland(p);
    let from = null;
    History.load(p);
    if (home) History.load(home);
    return {
      nodes: [back(), h("header", { class: "who" }, flagBox, h("div", null, h("h2", { class: p.name.length > 22 ? "is-long" : "" }, p.name), h("div", { class: "status-line" }, dot, status))), h("p", { class: "live-when" }, year), face,
        h("dl", { class: "tiles" }, Object.values(t).map((x) => x.el)), h("h3", null, "The time"), era, h("h3", null, "What happened"), news, h("h3", null, "Size over time"), chart],
      update(m) {
        const y = Math.floor(m / 12), f = Data.frame(m), here = f.byPolity.get(p), e = here || standIn(p, m), q = e?.p || p, ruler = e && Data.rulerOf(e.main, f);
        year.textContent = when(m);
        const own = Data.flagFor(q, y), flag = own || (ruler && Data.flagFor(ruler, y));
        setFlag(flag?.file || "", () => (flag ? photo(flag.file, 120, "") : null));
        if (e) dot.style.background = Data.colorOf(e.main, f);
        setStatus(here ? Data.statusText(e.main, f) || "On the map" : e ? `Part of ${q.name.replace(/^The /, "the ")}` : "No state here yet");
        chart.moveTo(m);
        if (q !== p && History.peek(q) === undefined) History.load(q);
        const book = History.peek(q), land = home && home !== q && History.peek(home), s = book && History.stateIn(book, y), g = land && History.stateIn(land, y);
        if (ruler && !s?.state.length) History.load(ruler);
        const boss = ruler && History.peek(ruler), over = boss && History.stateIn(boss, y).state[0], who = s?.state[0] || s?.gov[0] || over;
        setFace(who ? `${who.name}${who.a}` : "", () => (who ? person(who) : h("div", { class: "person" }, h("span", { class: "no-face", "aria-hidden": "true" }, "?"), h("div", null, h("b", null, "Ruler not recorded"), h("span", null, "for these years")))));
        t.city.set(e?.main.capital || s?.capital[0]);
        t.pop.set(s?.population && short(s.population[1]));
        t.area.set(e && km2(e.area));
        t.gov.set(s?.government[0] && cap(s.government[0]));
        const money = Economy.at(q, y);
        t.gdp.set(money?.each && `${Economy.dollars(money.each[1])}${money.each[0] === y ? "" : ` (${money.each[0]})`}`);
        t.goods.set(money?.goods.slice(0, 3).join(", "));
        const ch = (s?.chapter && (s.chapterExact || !g?.chapterExact) ? s.chapter : g?.chapter) || null;
        setEra(ch ? ch.title + ch.a : "", () => (ch ? [h("b", null, bare(ch.title)), h("span", { class: "when" }, ch.b > ch.a ? `${Data.yearLabel(ch.a)} – ${ch.b >= Data.LAST_YEAR ? "today" : Data.yearLabel(ch.b)}` : Data.yearLabel(ch.a))] : h("span", { class: "none" }, "no account of these years")));
        // The weightiest event since the last look
        const list = [...(book?.events || []), ...(land?.events || [])].filter((x) => x.y <= y && x.y > (from == null || from > y ? y - 3 : Math.max(from, y - 60)));
        const x = list.sort((i, j) => j.lv - i.lv || j.links.length - i.links.length || j.y - i.y)[0];
        if (x) { tell(x.x, () => [h("span", { class: "when" }, History.dateText(x)), h("p", null, brief(undated(x.x), 210))]); from = y; }
        else if (from == null || from > y) from = y;
      }
    };
  }

  function show(view, month, keepScroll, running = false) {
    clearTimeout(later);
    playing = running;
    if (running) {
      // These pages hardly change with the years
      if (view.kind !== "world" && view.kind !== "polity") { later = setTimeout(() => show(view, month, true), 1200); return; }
      const key = `${view.kind}|${view.p?.id}|${place?.id}`;
      if (live?.key !== key) {
        const top = root.scrollTop;
        live = { key, top, ...(view.kind === "polity" ? livePolity(view.p) : liveWorld(place)) };
        root.replaceChildren(h("div", { class: "live" }, live.nodes.flat().filter(Boolean)));
        root.scrollTop = 0;
      }
      live.update(month);
      later = setTimeout(() => show(view, month, true), 2600);
      return;
    }
    const held = live;
    live = null;
    const top = held ? held.top : root.scrollTop;
    if (view.kind !== "dispute") pressed = null;
    const nodes = view.kind === "polity" ? polity(view.p, month, view.spot) : view.kind === "people" ? people(view.p, month) : view.kind === "dispute" ? dispute(view.d) : view.kind === "empty" ? empty(view.spot, month, view.f) : view.kind === "family" ? family(view.f, month) : place ? ground(place, month) : world(month);
    root.replaceChildren(...nodes.flat().filter(Boolean));
    root.scrollTop = keepScroll ? top : 0;
    if (held) root.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
  }

  return { get running() { return Boolean(live); }, slot, brief, alike, undated, thoughts, marked, stateTongues, riskOf, bare, photo, show, setPlace: (r) => { place = r; }, placeButtons, peak, h, link, MONTHS, resetClaim: () => { pressed = null; }, handlers: (x) => { go = x; } };
})();
