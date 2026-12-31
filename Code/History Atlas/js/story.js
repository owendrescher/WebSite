/* Story mode: a slideshow of everything that changed in one place. */

const Story = (() => {
  const root = document.getElementById("story");
  const { h, link, brief, bare, thoughts, marked, alike } = Panel;
  const wiki = (t) => `https://en.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, "_"))}`;
  const km2 = (v) => `${d3.format(",")(Number(d3.format(".3r")(v)))} km²`;
  const DEPTHS = [["Highlights", 3], ["Full story", 2], ["Every event", 1]];
  let go = {}, now = null, timer = null, token = 0;
  const PACE = { slow: 1.6, normal: 1, fast: 0.6 };
  let pace = "normal";

  const listed = (ps) => {
    const names = ps.slice(0, 6).map((p) => p.name), more = ps.length - names.length;
    if (more > 0) names.push(`${more} other${more > 1 ? "s" : ""}`);
    return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
  };
  const monthOf = (y, m) => Math.max(Data.FIRST_YEAR * 12 + 11, Math.min(Data.END, (y || 1) * 12 + (m ? m - 1 : 11)));

  // ---------- Choosing the slides ----------

  function eventSlide(e, p) {
    // "American Civil War: General Johnston surrenders…" has its headline already
    const head = /^([A-Z][^:.;\n]{3,52}): (?=\S.{20})/.exec(e.x);
    return { title: head?.[1], kind: "event", y: e.y, m: monthOf(e.y, e.m), sort: e.y * 372 + (e.m ? (e.m - 1) * 31 + (e.d || 31) : 371), date: History.dateText(e), text: head ? e.x.slice(head[0].length).replace(/^./, (c) => c.toUpperCase()) : e.x, links: e.links, src: e.src, lv: e.lv, p };
  }
  const chapterSlide = (c, p) => ({
    kind: "chapter", y: c.a, m: monthOf(Math.max(c.a, Data.FIRST_YEAR)), sort: c.a * 372 - 1, date: c.b > c.a ? `${Data.yearLabel(c.a)} – ${c.b >= Data.LAST_YEAR ? "today" : Data.yearLabel(c.b)}` : Data.yearLabel(c.a),
    title: bare(c.title), text: c.x, pics: c.pics, links: c.links, src: c.src, p
  });

  function leaderSlides(hist, p, lo, hi, kinds) {
    return hist.leaders.filter((l) => kinds.includes(l.kind) && l.a >= lo && l.a <= hi).map((l) => ({
      kind: "leader", y: l.a, m: monthOf(l.a), sort: l.a * 372 + 370, date: Data.yearLabel(l.a), title: l.name,
      text: `${l.name} ${/king|queen|emperor|empress|sultan|shah|tsar|caliph|monarch|khan|pharaoh/i.test(l.office) ? "comes to the throne" : "takes office"}${l.office ? ` as ${l.office}` : l.kind === "gov" ? " as head of government" : " as head of state"}${l.b && l.b !== l.a ? `, until ${Data.yearLabel(l.b)}` : ""}.`,
      pics: l.img ? [{ file: l.img, cap: l.name }] : [], links: [l.name], src: null, p
    }));
  }

  // Moments when a state's own territory grew or shrank noticeably
  function borderSlides(p, lo, hi) {
    const out = [];
    const own = p.spans.filter((s) => !"cdpm".includes(s.status)), begun = Math.min(...own.map((s) => s.a));
    const times = [...new Set(own.flatMap((s) => [s.a, s.b + 1]))].sort((a, b) => a - b);
    let area = null;
    for (const t of times) {
      const v = own.reduce((sum, s) => sum + (s.a <= t && s.b >= t ? s.t.area(s.s) : 0), 0);
      const y = Math.floor(t / 12);
      const seam = y === 1886 || t < begun + 24;
      if (area && v && !seam && y >= lo && y <= hi && Math.abs(v - area) > Math.max(2500, area * 0.08)) {
        const up = v > area, pct = Math.round(Math.abs(v / area - 1) * 100);
        out.push({ kind: "border", change: Math.abs(Math.log(v / area)), y, m: t, sort: t / 12 * 372 + 369, date: Data.yearLabel(y), title: up ? "The borders move out" : "The borders shrink",
          text: `${p.name} ${up ? "grows" : "shrinks"} from about ${km2(area)} to ${km2(v)}${pct < 1000 ? `, ${up ? "up" : "down"} ${pct}%` : ""}.${y < 1886 ? " The map data is sampled, so this may have happened a few years earlier." : ""}`, links: [], src: null, p });
      }
      if (v && (!area || Math.abs(v - area) > Math.max(2500, area * 0.08) || seam)) area = v;
    }
    return out;
  }

  // What was spoken, as a slide of its own
  function languageSlide(p, y, m, sort, date) {
    const set = p.kind !== "people" && Tongues.of(p), list = [];
    if (set) {
      const lead = set.official.length ? set.official : set.common, rest = set.official.length ? [...set.common, ...set.regional] : set.regional;
      if (set.official.length) list.push(`Official: ${Tongues.join(set.official.map((t) => t.name), 8)}.`);
      for (const t of lead.slice(0, 3)) { const x = Tongues.facts(t); if (x) list.push(`${t.name}: ${x}.`); }
      if (rest.length) list.push(`Also spoken: ${Tongues.join(rest.map((t) => t.name), 9)}.`);
      const at = p.spans.filter((s) => s.a <= m && m <= s.b), native = Tongues.grouped(Peoples.within(at, m));
      if (native.length) list.push(`Families of its native peoples: ${Tongues.join(native.map((g) => g.f.name), 6)}.`);
      return list.length > 1 ? [{ kind: "language", y, m, sort, date, title: `The languages of ${p.name}`, list, text: list.join(" "), links: [...lead, ...rest].slice(0, 5).map((t) => t.wiki), src: set.src, p }] : [];
    }
    const t = p.tongue;
    if (!t?.name || !p.family) return [];
    const kin = Peoples.speakers(p.family).filter((x) => x !== p), at = p.seg[0]?.at;
    if (at) kin.sort((a, b) => d3.geoDistance(at, a.seg[0].at) - d3.geoDistance(at, b.seg[0].at));
    list.push(`Language: ${t.name}, of the group ${p.family.name}.`, p.family.note);
    if (t.speakers) list.push(`About ${Tongues.many(t.speakers)} people speak it today.`);
    if (Panel.riskOf(t)) list.push(`UNESCO status: ${Panel.riskOf(t)}.`);
    if (kin.length) list.push(`Related peoples nearby: ${Tongues.join(kin.slice(0, 6).map((x) => x.name))}.`);
    return [{ kind: "language", y, m, sort, date, title: "Their language", list, text: list.join(" "), links: [t.wiki, p.family.wiki].filter(Boolean), src: null, by: "Language data from Wikidata. ", p }];
  }

  /* What a state sold and earned: a few moments, as far apart as the sources allow */
  function economySlides(p, lo, hi, most = 3) {
    const e = Economy.of(p);
    if (!e) return [];
    const all = (e.goods || []).filter((g) => g.list.length > 1 && g.b >= lo && g.a <= hi).sort((a, b) => a.a - b.a), full = all.filter((g) => g.y), past = all.filter((g) => !g.y), pick = [];
    for (let i = 0; i < Math.min(most - (full.length ? 1 : 0), past.length); i++) pick.push(past[Math.floor((i * past.length) / Math.min(most, past.length))]);
    return [...pick, ...full.slice(0, 1)].map((g) => {
      const y = g.y ? Math.min(hi, g.y) : Math.max(lo, Math.min(hi, g.b - g.a > 120 ? g.a + 40 : Math.round((g.a + g.b) / 2))), now = Economy.at(p, y), tr = g.y && now.trade, list = [`${g.y ? "Top exports" : "Known for selling"}: ${Tongues.join(g.list, 8)}.`];
      if (g.x) list.push(g.x);
      if (tr?.sells) list.push(`Sales abroad: ${Economy.dollars(tr.sells)}${tr.buys ? `, purchases ${Economy.dollars(tr.buys)}` : ""}.`);
      if (tr?.to?.length) list.push(`Main buyers: ${tr.to.slice(0, 5).map(([n, v]) => `${n} ${Math.round(v)}%`).join(", ")}.`);
      if (tr?.work?.length) list.push(`Main industries: ${Tongues.join(tr.work, 7)}.`);
      for (const c of now.said.slice(0, 2)) if (list.length < 5) list.push(...thoughts(c.x, EACH).slice(0, 2));
      return { kind: "economy", y, m: monthOf(y), sort: y * 372 + 368, date: g.y ? String(g.y) : `${Data.yearLabel(g.a)} – ${Data.yearLabel(g.b)}`, title: `What ${/ (Empire|Kingdom|Dynasty|Republic|Caliphate|Sultanate|Union|Confederation|States|Netherlands)$|^(Kingdom|Empire|Republic|Duchy|Sultanate) of |^United/.test(p.name) ? "the " : ""}${p.name.replace(/^The /, "the ")} sold`, list: list.slice(0, 6), text: list.join(" "), links: g.y ? [] : g.list.slice(0, 2).map(first), src: g.src, p };
    });
  }
  const first = (x) => x.charAt(0).toUpperCase() + x.slice(1);

  // A people's story: their own article, removals, and each year land was taken
  async function buildPeople(p, depth) {
    const slides = [], [a, b] = Peoples.span(p), book = await History.load(p);
    const onMap = (m) => Math.max(a, Math.min(b, m));
    slides.push({ kind: "rule", y: Math.floor(a / 12), m: onMap(a), sort: -1e9, date: Data.spanLabel(a, b), title: p.name, text: p.text || `${p.name}${p.desc ? `: ${p.desc}` : ""}.`, links: [p.wiki].filter(Boolean), pics: p.pic ? [{ file: p.pic, cap: p.name }] : [], src: p.wiki || null, p });
    slides.push(...languageSlide(p, Math.floor(a / 12), onMap(a), -1e9 + 1, Data.spanLabel(a, b)));
    if (book) {
      slides.push(...book.chapters.map((c) => ({ ...chapterSlide(c, p), m: onMap(monthOf(Math.max(c.a, Data.FIRST_YEAR))) })));
      for (const e of book.events.filter((x) => x.lv >= depth)) {
        const s = { ...eventSlide(e, p), m: onMap(monthOf(e.y, e.m)) };
        if (!slides.some((o) => o.kind === "event" && Math.abs(o.y - s.y) < 2 && alike(o.text, s.text))) slides.push(s);
      }
    }
    for (const s of p.seg) if (s.note) {
      const y = Math.floor((s.b + 1) / 12);
      slides.push({ kind: "border", y, m: s.b, sort: y * 372, date: Data.yearLabel(y), title: "Removal and loss", text: s.note, links: [], src: null, p, by: "Compiled for this atlas. " });
    }
    const years = d3.rollups([...p.land, ...(p.shared || [])], (v) => v, (l) => Number(l.date.slice(0, 4))).map(([y, v]) => ({ y, v, area: d3.sum(v, (l) => l.t.area(l.s)) }))
      .sort((x, y) => y.area - x.area).slice(0, depth === 3 ? 6 : depth === 2 ? 14 : 99);
    for (const { y, v, area } of years) {
      const others = [...new Set(v.flatMap((l) => [l.p, ...l.others]))].filter((o) => o !== p).map((o) => ({ name: o.nation || o.name }));
      slides.push({ kind: "border", y, m: Math.max(...v.map((l) => l.b)), sort: y * 372 + 300, date: Data.yearLabel(y), title: "Land taken by the United States",
        text: `${v.length > 1 ? `${v.length} tracts, about ${km2(area)} in all, pass` : `About ${km2(area)} passes`} out of Native hands by treaty or government order.${others.length ? `\nThe schedule also names ${listed(others)}.` : ""}`,
        links: [], src: null, p, by: "Measured from Royce's schedule of land cessions, 1899. " });
    }
    return { slides: slides.sort((x, y) => x.sort - y.sort), home: p };
  }

  /* A continent or an area: the turning points of each country in it, so that
     no single country fills the whole show. */
  async function buildRegion(r, depth) {
    const slides = [], most = depth === 3 ? 120 : depth === 2 ? 320 : 900, each = Math.max(depth === 3 ? 4 : 8, Math.round(most / r.countries.length));
    const books = await Promise.all(r.countries.map(History.load));
    r.countries.forEach((p, i) => {
      const b = books[i];
      if (!b) return;
      const big = b.events.filter((e) => e.y >= Data.FIRST_YEAR && (e.lv === 3 || depth < 3)).sort((x, y) => y.lv - x.lv || (y.links.length - x.links.length));
      // Spread over time: a few from every stretch, not only recent years
      const eras = d3.group(big, (e) => (e.y < 1500 ? Math.floor(e.y / 250) : e.y < 1900 ? 100 + Math.floor(e.y / 50) : 1000 + Math.floor(e.y / 20))), rows = [...eras.values()], take = [];
      for (let k = 0; take.length < each && rows.some((v) => v[k]); k++) for (const v of rows) if (v[k] && take.length < each) take.push(v[k]);
      slides.push(...take.map((e) => ({ ...eventSlide(e, p), place: p.name })));
    });
    slides.sort((a, b) => a.sort - b.sort);
    const out = [];
    for (const s of slides) if (!out.slice(-12).some((o) => Math.abs(o.y - s.y) < 2 && alike(o.text, s.text))) out.push(s);
    for (const d of Data.disputes) if (Regions.has(r, d.point)) out.push({ kind: "dispute", y: d.from, m: monthOf(d.from), sort: d.from * 372 + 371, date: Data.yearLabel(d.from), title: d.title, text: `This history is told in conflicting ways.\n${d.sides.map((s) => `${s.party}: ${s.claim}.`).join("\n")}`, links: [], src: null, p: r.countries[0], d });
    return { slides: out.sort((a, b) => a.sort - b.sort), home: r };
  }

  async function build(scope, p, spot, depth) {
    if (scope === "region") return buildRegion(p, depth);
    if (p.kind === "people") return buildPeople(p, depth);
    const home = History.homeland(p, spot);
    const slides = [];
    const add = (list) => { for (const s of list) if (!slides.some((o) => o.kind !== "chapter" && s.kind !== "chapter" && Math.abs(o.y - s.y) < 2 && alike(o.text, s.text))) slides.push(s); };
    const overlaps = (c) => slides.filter((s) => s.kind === "chapter").some((s) => Math.abs(s.y - c.a) < 15);
    // Asked about a country of today: follow all of it, not the point clicked
    const at = home === p ? null : spot;
    if (scope === "land" && home) {
      const rule = at ? Data.historyOf(at) : Data.rulersOf(Data.frame(Data.END).byPolity.get(home).main);
      const books = await Promise.all([home, ...rule.map((r) => r.p)].map(History.load));
      const book = books[0];
      if (book) {
        if (depth < 3) add(book.chapters.filter((c) => c.b >= Data.FIRST_YEAR).map((c) => chapterSlide(c, home)));
        add(book.events.filter((e) => e.lv >= depth && e.y >= Data.FIRST_YEAR).map((e) => eventSlide(e, home)));
      }
      rule.forEach((r, i) => {
        const y = Math.floor(r.a / 12), end = Math.floor(r.b / 12), b = books[i + 1];
        const prev = i ? rule[i - 1].p.name : null;
        if (prev !== r.p.name) slides.push({ kind: "rule", y, m: r.a, sort: (r.a / 12) * 372 - 2, date: Data.spanLabel(r.a, r.b), title: r.p.name,
          text: `${prev ? (r.others?.size ? `${r.p.name} now holds more of this land than any other state. Before it, that was ${prev}.` : `Rule here passes from ${prev} to ${r.p.name}.`) : `The first state the map records here is ${r.p.name}.`}${r.others?.size ? ` ${at ? "" : `Parts of today's ${home.name} belong${r.b > r.a + 12 ? " at some point" : ""} to ${listed([...r.others])}.`}` : ""}\n${r.p.text || ""}`, links: [r.p.wiki].filter(Boolean), src: r.p.wiki || null, p: r.p, big: true });
        if (!b || r.p === home) return;
        // A far-flung empire's own news is only background here
        const mine = b.events.filter((e) => e.y >= y && e.y <= end && e.lv >= Math.max(2, depth));
        const local = History.homeland(r.p) === home;
        add((local ? mine : mine.filter((e) => e.lv === 3).slice(0, depth === 3 ? 2 : 5)).map((e) => eventSlide(e, r.p)));
        if (depth < 3) add(b.chapters.filter((c) => c.a >= y - 5 && c.a <= end && !overlaps(c)).slice(0, local ? 20 : 2).map((c) => chapterSlide(c, r.p)));
        if (local && depth < 3) add(leaderSlides(b, r.p, y, end, depth === 1 ? ["state", "gov"] : ["state"]));
      });
      if (book) {
        const from = Math.floor(home.spans[0].a / 12);
        slides.push(...languageSlide(home, from, home.spans[0].a, from * 372 - 1, Data.spanLabel(home.spans[0].a, Data.END)));
        if (depth < 3) add(leaderSlides(book, home, from, Data.LAST_YEAR, depth === 1 ? ["state", "gov"] : ["state"]));
        add(borderSlides(home, from, Data.LAST_YEAR));
      }
      {
        const own = economySlides(home, Data.FIRST_YEAR, Data.LAST_YEAR, 4);
        slides.push(...own);
        for (const r of rule) if (r.p !== home && slides.filter((x) => x.kind === "economy").length < 6) {
          const a = Math.floor(r.a / 12), b = Math.floor(r.b / 12);
          if (History.homeland(r.p) === home) slides.push(...economySlides(r.p, a, b, 1).filter((x) => !slides.some((o) => o.kind === "economy" && Math.abs(o.y - x.y) < 25)));
        }
      }
    } else {
      const lo = Math.floor(p.spans[0].a / 12), hi = Math.floor(p.spans.reduce((m, s) => Math.max(m, s.b), -1e9) / 12);
      const book = await History.load(p);
      slides.push({ kind: "rule", y: lo, m: p.spans[0].a, sort: lo * 372 - 3, date: Data.spanLabel(p.spans[0].a, hi * 12 + 11), title: p.name, text: p.text || `${p.name} appears on the map.`, links: [p.wiki].filter(Boolean), src: p.wiki || null, p, big: true });
      slides.push(...languageSlide(p, lo, p.spans[0].a, lo * 372 - 2.5, Data.spanLabel(p.spans[0].a, hi * 12 + 11)));
      slides.push(...economySlides(p, lo, hi));
      if (book) {
        if (depth < 3) add(book.chapters.filter((c) => c.b >= lo && c.a <= hi).map((c) => chapterSlide(c, p)));
        add(book.events.filter((e) => e.y >= lo - 5 && e.y <= hi + 3 && e.lv >= depth).map((e) => eventSlide(e, p)));
        if (depth < 3) add(leaderSlides(book, p, lo, hi, depth === 1 ? ["state", "gov"] : ["state"]));
      }
      add(borderSlides(p, lo, hi));
      const heirs = p.after.map((a) => a[0]).slice(0, 4);
      if (hi < Data.LAST_YEAR) slides.push({ kind: "rule", y: hi, m: hi * 12 + 11, sort: hi * 372 + 999, date: Data.yearLabel(hi), title: `The end of ${p.name}`, text: heirs.length ? `It is followed by ${heirs.join(", ")}.` : `${p.name} leaves the map.`, links: p.after.map((a) => a[1]).filter(Boolean), src: null, p });
    }
    const where = home && Data.frame(Data.END).byPolity.get(home);
    for (const d of Data.disputes) {
      const touches = scope === "land" ? where?.spans.some((s) => s.t.contains(s.s, d.point)) : p.spans.some((s) => s.b >= d.from * 12 && s.t.contains(s.s, d.point));
      if (touches) slides.push({ kind: "dispute", y: d.from, m: monthOf(d.from), sort: d.from * 372 + 371, date: Data.yearLabel(d.from), title: d.title, text: `This history is told in conflicting ways.\n${d.sides.map((s) => `${s.party}: ${s.claim}.`).join("\n")}`, links: [], src: null, p: home || p, d });
    }
    slides.sort((a, b) => a.sort - b.sort);
    return { slides, home };
  }

  /* Highlights should be watchable in a few minutes: keep the slides that say
     most, spread over the whole story. */
  const MOST = 44;
  function pickBest(slides) {
    // A few of the largest border changes are enough: the map shows the rest
    const moves = slides.filter((s) => s.kind === "border" && s.change).sort((a, b) => b.change - a.change).slice(6);
    slides = slides.filter((s) => !moves.includes(s));
    if (slides.length <= MOST) return slides;
    const worth = (s) => (s.kind === "rule" ? 5 : s.kind === "dispute" || s.kind === "language" || s.kind === "economy" ? 9 : s.kind === "border" ? 1 : s.kind === "leader" ? 1 : 2) + (s.lv === 3 ? 2 : 0) + (s.pics?.length ? 1.5 : 0) + Math.min(1.5, (s.links?.length || 0) * 0.25) - (s.text.length < 30 ? 2 : 0);
    const size = slides.length / (MOST - 2), out = [slides[0]];
    for (let k = 0; k < MOST - 2; k++) {
      const part = slides.slice(Math.max(1, Math.floor(k * size)), Math.min(slides.length - 1, Math.floor((k + 1) * size)));
      if (part.length) out.push(part.reduce((a, b) => (worth(b) > worth(a) ? b : a)));
    }
    return [...out, slides.at(-1)];
  }

  // ---------- Pictures for a slide ----------

  function candidates(s) {
    const out = [...(s.pics || [])];
    // Articles on languages mostly open with a map: a picture of the time says more
    if (s.kind === "language") return out;
    for (const l of s.links || []) { const x = History.picOf(l); if (x) out.push(x); }
    return out;
  }

  // Nothing of its own: borrow from the chapter that covers the same years
  function borrowed(s) {
    const out = [];
    for (const c of now.chapters) if ( c.pics?.length && Math.abs(c.y - s.y) < (s.kind === "border" || s.kind === "language" ? 400 : 60)) out.push(...c.pics.map((x) => ({ ...x, loan: c.date, gap: Math.abs(c.y - s.y) })));
    return out.sort((a, b) => a.gap - b.gap);
  }

  function flagOf(s) {
    const f = s.p && Data.flagFor(s.p, Math.floor(s.m / 12));
    const file = f?.file;
    return file && !now.broken.has(file) ? { file, cap: `Flag of ${s.p.name}`, flag: true } : null;
  }

  function choose(s, i) {
    const planned = now.plan[i];
    if (planned && !now.broken.has(planned.file)) return planned;
    const recent = new Set();
    for (let k = Math.max(0, i - 6); k < i; k++) if (now.plan[k]) recent.add(now.plan[k].file);
    const own = candidates(s).filter((x) => !now.broken.has(x.file));
    return own.find((x) => !recent.has(x.file)) || borrowed(s).find((x) => !now.broken.has(x.file) && !recent.has(x.file)) || own[0] || flagOf(s);
  }

  // No larger than it will be shown
  const wide = () => ((root.clientWidth || 600) * Math.min(devicePixelRatio || 1, 2) > 700 ? 960 : 500);
  const sources = (x) => [x.url ? x.url.replace(/\/\d+px-/, (m) => (parseInt(m.slice(1), 10) > wide() ? `/${wide()}px-` : m)) : Data.picUrl(x.file, wide()), Data.flagUrl(x.file, wide())];

  // Pictures are fetched before their slide comes up, and kept for going back
  function fetchPic(x) {
    if (now.imgs.has(x.file)) return now.imgs.get(x.file);
    const img = new Image(), urls = sources(x);
    img.decoding = "async";
    img.alt = x.cap || "";
    const pic = { img, state: "loading" };
    pic.ready = new Promise((done) => {
      img.onload = () => { pic.state = "ok"; done(true); };
      img.onerror = () => { if (urls.length > 1) { urls.shift(); img.src = urls[0]; } else { pic.state = "bad"; done(false); } };
    });
    img.src = urls[0];
    now.imgs.set(x.file, pic);
    return pic;
  }

  function figure(i) {
    const show = now, s = now.slides[i], x = choose(s, i), fig = h("figure", { class: "story-pic" });
    // No picture at all: the year fills its place
    if (!x) { fig.classList.add("is-none"); fig.append(h("span", { style: `--c:${s.p?.color || "#8aa5a0"}` }, Data.yearLabel(s.y))); return fig; }
    now.plan[i] = x;
    const pic = fetchPic(x);
    if (x.flag) fig.classList.add("is-flag");
    if (pic.state !== "ok") fig.classList.add("is-waiting");
    const by = h("span", { class: "credit" }, link("Picture", `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x.file.replace(/ /g, "_"))}`));
    fig.append(h("div", { class: "frame" }, pic.img), h("figcaption", null, h("span", null, x.loan ? `From the same period: ${x.cap || x.loan}` : x.cap || ""), by));
    const shape = () => {
      const { naturalWidth: w, naturalHeight: t } = pic.img;
      if (!w || !fig.isConnected) return false;
      fig.style.setProperty("--r", (w / t).toFixed(3));
      fig.style.setProperty("--most", `${Math.round(w * 1.7)}px`);
      return true;
    };
    fig.shape = shape;
    pic.ready.then((ok) => {
      if (now !== show) return;
      if (ok) { if (shape()) fit(); fig.classList.remove("is-waiting"); if (now.i === i) History.credit(x.file).then((c) => { if (c) by.append(`: ${c}`); }); return; }
      now.broken.add(x.file);
      now.plan[i] = null;
      if (fig.isConnected) fig.replaceWith(figure(i));
    });
    return fig;
  }

  // Look up and fetch what the next slides need
  async function getReady(i) {
    const mine = now, titles = [];
    for (let k = i; k < now.slides.length && titles.length < 50; k++) titles.push(...(now.slides[k].links || []).slice(0, 3));
    await History.lookUp(titles);
    if (now !== mine) return;
    for (let k = i; k < Math.min(now.slides.length, i + 5); k++) {
      const x = choose(now.slides[k], k);
      if (x) { now.plan[k] = x; fetchPic(x); }
    }
  }

  // ---------- Showing it ----------

  /* A slide is a headline and a handful of points: what happened first, then what
     else was going on, so that a single event does not stand alone. */
  const EACH = 175;
  function pointsOf(s) {
    if (s.said) return s.said;
    const main = s.list || thoughts(s.text, EACH), book = s.p && s.p.kind !== "region" ? History.peek(s.p) : null, also = [];
    if (book && s.kind !== "language" && s.kind !== "economy" && main.length < 4) {
      const near = s.y < 1500 ? 25 : s.y < 1850 ? 6 : 2, shown = new Set(now.slides.map((x) => x.text));
      const list = book.events.filter((e) => Math.abs(e.y - s.y) <= near && !shown.has(e.x) && e.x.length > 30 && !alike(e.x, s.text) && !main.some((x) => alike(x, e.x)) && (!s.title || !e.x.startsWith(s.title)));
      list.sort((a, b) => b.lv - a.lv || Math.abs(a.y - s.y) - Math.abs(b.y - s.y) || b.links.length - a.links.length);
      also.push(...list.filter((e, i) => list.findIndex((o) => alike(o.x, e.x)) === i).slice(0, 4 - Math.min(3, main.length - 1)).filter((e) => !now.told.has(e.x) || now.told.get(e.x) === s));
      also.sort((a, b) => a.y - b.y || (a.m || 13) - (b.m || 13));
      for (const e of also) now.told.set(e.x, s);
    }
    return (s.said = { main, also });
  }
  // Who ruled, how many lived there: the same few facts beside every slide
  function standing(s) {
    const p = s.p?.spans?.length ? s.p : null, y = Math.floor(s.m / 12), out = { Leader: "", Capital: "", Population: "", Area: "", "Output per person": "", "Known for selling": "" };
    if (!p) return null;
    const e = Data.frame(s.m).byPolity.get(p), book = History.peek(p), st = book && History.stateIn(book, y), money = Economy.at(p, y);
    out.Leader = (st?.state[0] || st?.gov[0])?.name;
    out.Capital = e && (e.main.capital || st?.capital[0]);
    out.Population = st?.population && Tongues.many(st.population[1]);
    out.Area = e && km2(e.area);
    out["Output per person"] = money?.each && Economy.dollars(money.each[1]);
    out["Known for selling"] = money?.goods.slice(0, 2).join(", ");
    return out;
  }

  /* Everything has to be seen at once, because the next slide comes by itself.
     The picture, the facts and the words each have a fixed place. When the words
     need more room they get smaller, and the last of the extra points go. */
  function fit() {
    const stage = root.querySelector(".story-stage"), box = stage?.querySelector(".story-text");
    if (!box || stage.classList.contains("is-open")) return;
    const over = () => box.scrollHeight > box.clientHeight + 1;
    box.classList.remove("is-small");
    if (over()) box.classList.add("is-small");
    while (over()) {
      const last = [...box.querySelectorAll(".is-also li")].at(-1) || [...box.querySelectorAll(".points:not(.is-also) li")].slice(2).at(-1);
      if (!last) break;
      if (last.matches(".is-also li:only-child")) last.parentNode.previousElementSibling?.remove();
      last.remove();
    }
  }

  function drawSlide() {
    const s = now.slides[now.i], i = now.i;
    const stage = root.querySelector(".story-stage");
    const { main, also } = pointsOf(s), most = 6;
    const items = (full) => main.slice(0, full ? 99 : most).map((x) => h("li", null, marked(full ? x : brief(x, EACH), s.links)));
    const words = h("div", { class: "story-words" }, h("ul", { class: `points${main.length === 1 ? " is-one" : ""}` }, items(false)),
      also.length > 0 && [h("h3", null, "Also around this time"), h("ul", { class: "points is-also" }, also.map((e) => h("li", null, h("span", { class: "when" }, e.y === s.y && !e.m ? Data.yearLabel(e.y) : History.dateText(e)), " ", marked(brief(Panel.undated(e.x), 150), e.links))))]);
    const source = s.src ? ["From ", link(`Wikipedia: ${s.src}`, wiki(s.src)), " (CC BY-SA)"] : s.by ? s.by.trim() : s.kind === "border" ? "Measured from the map's border data" : s.kind === "leader" ? "From Wikidata" : null;
    const longer = main.length > most || main.some((x) => brief(x, EACH) !== x);
    const more = longer && h("button", { class: "more", type: "button", onclick: () => {
      setAuto(false);
      stage.classList.add("is-open");
      words.replaceChildren(h("ul", { class: "points" }, items(true)), s.links?.length ? h("p", { class: "small" }, "Read on: ", s.links.slice(0, 4).flatMap((l, k) => [k ? ", " : "", link(l, wiki(l))])) : "");
      more.remove();
    } }, "Read all");
    const body = h("div", { class: `story-text is-${s.kind}` },
      h("p", { class: "story-date" }, s.place ? `${s.date} · ${s.place}` : s.date),
      s.title && h("h2", { class: s.title.length > 40 ? "is-long" : "" }, s.title),
      words,
      h("div", { class: "story-foot" }, more, s.d && h("button", { class: "more", type: "button", onclick: () => { close(); go.dispute(s.d); } }, "Compare the accounts"), h("span", { class: "small" }, source)));
    stage.classList.remove("is-open");
    const fig = figure(i);
    // The facts stay where they are. Only what has changed is written anew
    now.facts ||= (() => {
      const rows = new Map(), el = h("dl", { class: "story-facts" });
      for (const k of ["Leader", "Capital", "Population", "Area", "Output per person", "Known for selling"]) {
        const dd = h("dd"), dt = h("dt", null, k), row = h("div", null, dt, dd);
        rows.set(k, { row, set: Panel.slot(dd) });
        el.append(row);
      }
      return { el, rows };
    })();
    const known = standing(s);
    now.facts.el.hidden = !now.slides.some((x) => x.p?.spans?.length);
    for (const [k, r] of now.facts.rows) r.set(known?.[k] || "–");
    let side = stage.querySelector(".story-side");
    if (!side) { side = h("div", { class: "story-side" }, h("div", { class: "story-frame" }), now.facts.el); stage.replaceChildren(side, body); }
    else stage.querySelector(".story-text").replaceWith(body);
    side.firstChild.replaceChildren(fig);
    fig.shape?.();
    fit();
    root.querySelector(".story-count").textContent = `${i + 1} of ${now.slides.length}`;
    root.querySelector("input[type=range]").value = i;
    root.querySelector(".story-prev").disabled = i === 0;
    root.querySelector(".story-next").disabled = i === now.slides.length - 1;
  }

  // Long enough to read what is shown
  const timeFor = (s) => {
    const { main, also } = pointsOf(s), n = (s.title || "").length + d3.sum(main.slice(0, 6), (x) => Math.min(EACH, x.length)) + d3.sum(also, (e) => Math.min(150, e.x.length)) * 0.6;
    return PACE[pace] * Math.max(5500, Math.min(17000, 3000 + n * 24));
  };

  const mark = (ms) => {
    const bar = root.querySelector(".story-time");
    if (!bar) return;
    bar.getAnimations().forEach((a) => a.cancel());
    if (ms) bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ms, fill: "forwards" });
  };

  async function show(i) {
    if (!now || !now.slides.length) return;
    now.i = Math.max(0, Math.min(now.slides.length - 1, i));
    clearTimeout(timer);
    const s = now.slides[now.i], mine = ++token, had = now.plan[now.i];
    // The first slide waits a moment for its own picture rather than borrow one
    if (!had) await Promise.race([getReady(now.i), new Promise((r) => setTimeout(r, 900))]);
    if (!now || mine !== token) return;
    drawSlide();
    if (now.auto) schedule();
    getReady(now.i + 1);
    requestAnimationFrame(() => { if (now && mine === token) go.storyMoment(s.p, s.m); });
  }

  function schedule() {
    clearTimeout(timer);
    if (now.i >= now.slides.length - 1) return setAuto(false);
    const mine = token, i = now.i + 1, ms = timeFor(now.slides[now.i]);
    mark(ms);
    timer = setTimeout(async () => {
      // Give a late picture a little more time, but never stop for it
      const next = now?.plan[i] && now.imgs.get(now.plan[i].file);
      if (next?.state === "loading") await Promise.race([next.ready, new Promise((r) => setTimeout(r, 2500))]);
      if (now?.auto && mine === token) show(i);
    }, ms);
  }

  function setAuto(on) {
    if (!now) return;
    if (on && now.i >= now.slides.length - 1) { now.auto = true; show(0); }
    now.auto = on;
    clearTimeout(timer);
    mark(0);
    const b = root.querySelector(".story-play");
    b.classList.toggle("is-playing", on);
    b.setAttribute("aria-label", on ? "Pause slideshow" : "Play slideshow");
    if (on) schedule();
  }

  const icon = (d) => { const s = d3.create("svg").attr("viewBox", "0 0 16 16").attr("aria-hidden", "true"); for (const [p, c] of d) s.append("path").attr("d", p).attr("class", c || null); return s.node(); };

  async function open(scope, p, spot, { depth = 3, year = null } = {}) {
    const mine = ++token;
    clearTimeout(timer);
    root.hidden = false;
    document.body.classList.add("in-story");
    const home = p.kind === "people" || scope === "region" ? p : History.homeland(p, spot);
    const name = scope === "land" && home ? home.name : p.name;
    root.replaceChildren(h("p", { class: "story-wait" }, `Gathering the story of ${name}…`));
    let { slides } = await build(scope, p, spot, depth);
    const books = await Promise.all([home, p].filter((x) => x && x.kind !== "region").map(History.load));
    if (depth === 3) {
      // Little is marked as a highlight here: choose from the full story
      if (slides.length < 30) slides = (await build(scope, p, spot, 2)).slides;
      slides = pickBest(slides);
    }
    if (mine !== token) return;
    now = { scope, p, spot, depth, slides, i: 0, plan: [], chapters: books.flatMap((b) => (b?.chapters || []).map((c) => ({ y: c.a, pics: c.pics, date: c.title }))), imgs: new Map(), told: new Map(), broken: new Set(), auto: false, name, home };
    const start = year == null ? 0 : Math.max(0, slides.findIndex((s) => s.y >= year));
    root.replaceChildren(
      h("header", { class: "story-head" }, h("strong", null, `The story of ${name.replace(/^The /, "the ")}`),
        h("label", { class: "story-speed" }, h("span", { class: "sr" }, "Speed"), h("select", { onchange: (e) => { pace = e.target.value; if (now.auto) schedule(); } }, [["Slow", "slow"], ["Normal", "normal"], ["Fast", "fast"]].map(([t, v]) => h("option", { value: v, selected: v === pace }, t)))),
        h("label", null, h("span", { class: "sr" }, "How much detail"), h("select", { onchange: (e) => open(scope, p, spot, { depth: Number(e.target.value), year: now.slides[now.i]?.y }) }, DEPTHS.map(([t, v]) => h("option", { value: v, selected: v === depth }, t)))),
        h("button", { class: "story-close", type: "button", "aria-label": "Close the story", title: "Close (Esc)", onclick: close }, icon([["M4 4l8 8M12 4l-8 8"]]))),
      h("div", { class: "story-progress" }, h("div", { class: "story-time" })),
      h("div", { class: "story-stage", "aria-live": "polite" }, slides.length ? h("p", { class: "story-wait" }, "Finding the pictures…") : null),
      h("footer", { class: "story-nav" },
        h("button", { class: "story-prev", type: "button", "aria-label": "Previous slide", onclick: () => { setAuto(false); show(now.i - 1); } }, icon([["M10 3L5 8l5 5"]])),
        h("button", { class: "story-play", type: "button", "aria-label": "Play slideshow", onclick: () => setAuto(!now.auto) }, icon([["M5 3l8 5-8 5z", "icon-play"], ["M5.5 3v10M10.5 3v10", "icon-pause"]])),
        h("button", { class: "story-next", type: "button", "aria-label": "Next slide", onclick: () => { setAuto(false); show(now.i + 1); } }, icon([["M6 3l5 5-5 5"]])),
        h("input", { type: "range", min: 0, max: Math.max(0, slides.length - 1), value: 0, "aria-label": "Slide", oninput: (e) => { setAuto(false); show(Number(e.target.value)); } }),
        h("span", { class: "story-count" })));
    if (!slides.length) return root.querySelector(".story-stage").replaceChildren(h("p", { class: "story-wait" }, "Nothing is recorded for this place yet."));
    go.storyFrame(scope, p, home);
    // It plays by itself. Arrow keys, the slider or the button take over.
    await show(start);
    if (now && mine === token - 1) setAuto(true);
  }

  function close() {
    if (root.hidden) return;
    token++;
    clearTimeout(timer);
    root.hidden = true;
    document.body.classList.remove("in-story");
    const was = now;
    now = null;
    if (was) go.storyEnd(was);
  }

  document.addEventListener("keydown", (e) => {
    if (root.hidden || !now || e.target.matches("input[type=search], select") || e.ctrlKey || e.metaKey || e.altKey) return;
    const act = { ArrowRight: () => { setAuto(false); show(now.i + 1); }, ArrowLeft: () => { setAuto(false); show(now.i - 1); }, " ": () => setAuto(!now.auto), Escape: close }[e.key];
    if (!act || (e.key === " " && e.target.closest("button, a"))) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    act();
  }, true);

  return { open, close, build, handlers: (x) => { go = x; }, get active() { return !root.hidden; }, get state() { return now; } };
})();
