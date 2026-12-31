/* Native and Indigenous peoples: where they lived, the land Native nations held
   in the United States until each treaty, and reservations today. */

const Peoples = (() => {
  const A = window.ATLAS.peoples, END = Data.END;
  if (!A) return { all: [], families: [], areasAt: () => [], areaOf: () => null, speakers: () => [], active: () => [], landAt: () => [], resAt: () => [], mark: () => 0, near: () => [], within: () => [], claimedBy: () => null };
  const topo = { land: new Data.Topology(A.land, "land"), res: new Data.Topology(A.res, "res"), area: new Data.Topology(A.areas, "area") };
  const families = A.families.map(([name, color, wiki, note], i) => ({ kind: "family", i, name, color, wiki, note }));
  const entity = (name, color, [wiki, desc, text, pic, key]) => ({ kind: "people", name, color, wiki, desc, text, pic, qid: key || "", seg: [], land: [], res: [], alt: [], spans: [], flags: [], aka: [] });

  const all = A.rows.map(([name, seg, pop, year, about, alt, ref, region, r, color, [fam, tongue, speakers, risk, script, page]]) => Object.assign(entity(name, color, about), {
    pop, year, alt, ref, region, r, family: families[fam] || null, tongue: { name: tongue, speakers, risk, script, wiki: page }, early: seg[0][1] < 1500 * 12, seg: seg.map(([a, b, x, y, note]) => ({ a, b, at: [x, y], note }))
  }));
  const byWiki = new Map();
  for (const e of all) if (e.wiki && !e.early && !byWiki.has(e.wiki)) byWiki.set(e.wiki, e);
  const nations = A.nations.map(([name, color, ...about]) => {
    let e = byWiki.get(about[0]) || all.find((x) => x.name === name);
    if (!e) { e = entity(name, color, about); all.push(e); if (e.wiki) byWiki.set(e.wiki, e); }
    e.nation = name;
    return e;
  });
  const land = A.land.rows.map(([n, a, b, s, date, url, others]) => ({ p: nations[n], a, b, s, t: topo.land, date, url, others: others.map((o) => nations[o]) }));
  for (const l of land) { l.p.land.push(l); for (const o of l.others) if (o !== l.p) (o.shared ||= []).push(l); }
  // Where each family was spoken. The same outline often lasts through several periods
  const early = A.early.map((n) => all.find((e) => e.name.trim() === n.trim()));
  const areas = [], lastOf = new Map();
  for (const [g, a, b, s] of A.areas.rows.sort((x, y) => x[1] - y[1])) {
    const was = lastOf.get(g);
    if (was && was.s === s && was.b === a - 1) { was.b = b; continue; }
    const of = g < 0 ? early[-1 - g] : families[g], row = { a, b, s, t: topo.area, of, color: of.color };
    areas.push(row);
    lastOf.set(g, row);
  }
  const plain = (s) => s.toLowerCase().replace(/[^a-z ]/g, "");
  const res = A.res.rows.map(([name, a, b, s, km2]) => {
    const first = plain(name).split(" ").find((w) => w.length > 3 && !/^(fort|santa|white|eastern|northern|southern|reservation|spirit|standing|lower|upper|river|rock|pine|lake|indian)$/.test(w));
    const p = first && all.find((e) => !e.early && (e.land.length || e.region?.includes("U.S.A.")) && plain(`${e.name} ${e.nation || ""}`).split(" ").includes(first));
    const row = { name, a, b, s, t: topo.res, km2, p: p || null };
    if (p) p.res.push(row);
    return row;
  });
  for (const e of all) e.land.sort((x, y) => x.b - y.b);

  // Everything that can change, so the map knows when to redraw
  const marks = [...new Set([...all.flatMap((e) => e.seg.flatMap((s) => [s.a, s.b + 1])), ...land.flatMap((l) => [l.a, l.b + 1]), ...areas.flatMap((l) => [l.a, l.b + 1]), ...res.map((r) => r.a)])].sort((a, b) => a - b);
  const mark = (m) => d3.bisectRight(marks, m);

  // The largest and best recorded first: they get room for their names
  const weight = (e) => (e.land.length ? 60000 : 0) + (e.pop ?? (e.early ? 40000 : 9000)) + (e.wiki ? 4000 : 0);
  const ranked = all.filter((e) => e.seg.length).sort((a, b) => weight(b) - weight(a));
  const memo = { key: null, list: [] };
  function active(m) {
    const k = mark(m);
    if (memo.key !== k) {
      memo.key = k;
      memo.list = ranked.flatMap((p) => { const s = p.seg.find((x) => x.a <= m && m <= x.b); return s ? [{ p, s }] : []; });
    }
    return memo.list;
  }
  const landAt = (m) => land.filter((l) => l.a <= m && m <= l.b);
  const areasAt = (m) => areas.filter((l) => l.a <= m && m <= l.b);
  const areaOf = (f, m) => areas.find((l) => l.of === f && l.a <= m && m <= l.b) || null;
  // Every people that speaks a language of one family
  const speakers = (f, m = null) => all.filter((e) => e.family === f && (m == null || e.seg.some((s) => s.a <= m && m <= s.b)));
  const resAt = (m) => res.filter((r) => r.a <= m && m <= r.b);

  // Which state claimed the place at that time. Shapes last for years, so each
  // place and shape is compared only once.
  // Coasts are drawn roughly, so a place just offshore still counts
  const AROUND = [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]];
  const inside = new Map();
  function claimedBy(s, m) {
    let known = inside.get(s);
    if (!known) inside.set(s, (known = new Map()));
    let best = null;
    for (const x of Data.frame(m).spans) {
      const b = x.t.bbox(x.s);
      if (s.at[0] < b[0] - 1 || s.at[0] > b[2] + 1 || s.at[1] < b[1] - 1 || s.at[1] > b[3] + 1) continue;
      const key = `${x.t.era}${x.s}`;
      let yes = known.get(key);
      if (yes === undefined) known.set(key, (yes = AROUND.some(([dx, dy]) => x.t.contains(x.s, [s.at[0] + dx, s.at[1] + dy]))));
      if (yes && (!best || x.t.area(x.s) < best.t.area(best.s))) best = x;
    }
    return best?.p || null;
  }

  const km = (a, b) => d3.geoDistance(a, b) * 6371;
  const near = (at, m, reach = 1) => active(m).map((x) => ({ ...x, d: km(at, x.s.at) })).filter((x) => x.d < Math.max(180, x.p.r * reach)).sort((a, b) => a.d - b.d);
  const within = (spans, m) => active(m).filter((x) => spans.some((s) => s.t.contains(s.s, x.s.at)));

  function span(e) {
    const own = [...e.seg, ...e.land, ...(e.shared || []), ...e.res];
    return own.length ? [Math.min(...own.map((x) => x.a)), Math.max(...own.map((x) => x.b))] : [1500 * 12, END];
  }
  const placeAt = (e, m) => {
    const s = e.seg.find((x) => x.a <= m && m <= x.b);
    if (s) return { at: s.at, r: e.r };
    const l = [...e.land, ...(e.shared || []), ...e.res].filter((x) => x.a <= m && m <= x.b).sort((x, y) => y.t.area(y.s) - x.t.area(x.s))[0];
    return l ? { row: l } : null;
  };
  const areaAt = (e, m) => e.land.reduce((n, l) => n + (l.a <= m && m <= l.b ? l.t.area(l.s) : 0), 0);

  return { all, families, areasAt, areaOf, speakers, active, landAt, resAt, mark, claimedBy, near, within, span, placeAt, areaAt };
})();
