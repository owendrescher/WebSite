/* What a state lived from: output per year, goods it sold, its money. Compiled by
   pipeline/build_economy.py from Wikipedia and Wikidata. */

const Economy = (() => {
  const A = window.ATLAS.economy || { states: {} };
  const of = (p) => (p && (A.states[p.wiki] || A.states[p.name])) || null;

  // The figure nearest to a year, if one is near enough
  const near = (list, y, reach) => {
    let best = null;
    for (const x of list || []) if (Math.abs(x[0] - y) <= reach && (!best || Math.abs(x[0] - y) < Math.abs(best[0] - y))) best = x;
    return best;
  };
  const reach = (y) => (y < 1800 ? 60 : y < 1900 ? 15 : y < 1950 ? 6 : 3);
  // The closest account in time: the shortest stretch of years that holds this one
  const during = (list, y) => (list || []).filter((x) => x.a <= y && y <= x.b).sort((x, z) => (x.b - x.a) - (z.b - z.a));

  /* Everything known for one year. */
  function at(p, y) {
    const e = of(p);
    if (!e) return null;
    // A full list from the time itself says more than a passing remark
    const worth = (g) => g.b - g.a - (g.list.length > 3 ? 80 : g.list.length > 2 ? 30 : 0) - (g.y && Math.abs(g.y - y) < 20 ? 400 : 0);
    const goods = during(e.goods, y).sort((x, z) => worth(x) - worth(z))[0], coins = (e.money || []).filter(([, a, b]) => (a == null || a <= y) && (b == null || b >= y));
    const dated = coins.filter((c) => c[1] != null).sort((x, z) => z[1] - x[1]);
    return {
      gdp: near(e.gdp, y, reach(y)), each: near(e.eachp || e.each, y, reach(y)), fair: Boolean(e.eachp), hdi: near(e.hdi, y, 2), jobless: near(e.jobless, y, 2), prices: near(e.prices, y, 1), debt: near(e.debt, y, 2), growth: near(e.growth, y, 1),
      goods: goods?.list || [], goodsOf: goods || null, trade: during(e.trade, y)[0] || null,
      money: dated.length ? dated.slice(0, 2).map((c) => c[0]) : coins.length <= 3 ? coins.map((c) => c[0]) : [],
      said: during(e.said, y).slice(0, 3)
    };
  }
  const trim = (v) => d3.format(".3~r")(v);
  const dollars = (v) => (v >= 1e12 ? `$${trim(v / 1e12)} trillion` : v >= 1e9 ? `$${trim(v / 1e9)} billion` : v >= 1e6 ? `$${trim(v / 1e6)} million` : `$${d3.format(",")(Number(d3.format(".3r")(v)))}`);
  const has = (p) => Boolean(of(p));
  return { of, at, has, dollars };
})();
