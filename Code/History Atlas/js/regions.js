/* Places you can look at on their own: continents, smaller areas and the land
   of each country of today. A place is a piece of ground, not a state, so it
   stays the same while its rulers change. */

const Regions = (() => {
  // id, name, inside which place, [west, south, east, north] to show, countries.
  // East may go past 180. "+X" adds X's land without listing it as a country.
  const TABLE = [
    ["africa", "Africa", null, [-19, -36, 52, 38]],
    ["north-africa", "North Africa", "africa", [-18, 14, 38, 38], "Morocco|Algeria|Tunisia|Libya|Egypt|Sudan"],
    ["west-africa", "West Africa", "africa", [-26, 3, 17, 28], "Mauritania|Cape Verde|Senegal|The Gambia|Guinea-Bissau|Guinea|Sierra Leone|Liberia|Ivory Coast|Mali|Burkina Faso|Ghana|Togo|Benin|Niger|Nigeria"],
    ["central-africa", "Central Africa", "africa", [5, -14, 32, 24], "Chad|Cameroon|Central African Republic|Equatorial Guinea|São Tomé and Príncipe|Gabon|Republic of the Congo|DR Congo"],
    ["east-africa", "East Africa", "africa", [23, -13, 52, 19], "Eritrea|Djibouti|Ethiopia|Somalia|South Sudan|Uganda|Kenya|Rwanda|Burundi|Tanzania|Seychelles"],
    ["southern-africa", "Southern Africa", "africa", [10, -36, 58, -4], "Angola|Zambia|Malawi|Mozambique|Zimbabwe|Botswana|Namibia|South Africa|Lesotho|Eswatini|Madagascar|Comoros|Mauritius|Réunion"],
    ["europe", "Europe", null, [-25, 34, 50, 71.5]],
    ["british-isles", "Britain and Ireland", "europe", [-11, 49.5, 2.5, 60], "United Kingdom|Ireland"],
    ["nordic", "The Nordic countries", "europe", [-25, 54, 32, 71.5], "Iceland|Norway|Sweden|Finland|Denmark"],
    ["western-europe", "Western Europe", "europe", [-5.5, 41.5, 17.5, 55.3], "France|Belgium|Netherlands|Luxembourg|Germany|Switzerland|Liechtenstein|Austria|Monaco"],
    ["southern-europe", "Iberia and Italy", "europe", [-10, 35.5, 19, 47.3], "Portugal|Spain|Principality of Andorra|Gibraltar|Italy|San Marino|Vatican City|Malta"],
    ["eastern-europe", "Central and Eastern Europe", "europe", [11.5, 43.5, 41, 60], "Estonia|Latvia|Lithuania|Poland|Czech Republic|Slovakia|Hungary|Belarus|Ukraine|Moldova|Romania"],
    ["balkans", "The Balkans", "europe", [13, 34.5, 30, 47], "Slovenia|Croatia|Bosnia and Herzegovina|Serbia|Montenegro|Kosovo|Albania|North Macedonia|Bulgaria|Greece"],
    ["russia", "Russia", "europe", [27, 41, 190, 78], "Russia"],
    ["asia", "Asia", null, [26, -11, 150, 56]],
    ["middle-east", "The Middle East", "asia", [25, 12, 64, 42.5], "Turkey|Cyprus|Syria|Lebanon|Israel|Jordan|Iraq|Iran|Kuwait|Saudi Arabia|Bahrain|Qatar|United Arab Emirates|Oman|Yemen"],
    ["caucasus", "The Caucasus", "asia", [39.5, 38.2, 51, 44], "Georgia|Armenia|Azerbaijan"],
    ["central-asia", "Central Asia", "asia", [46, 29, 88, 56], "Kazakhstan|Uzbekistan|Turkmenistan|Kyrgyzstan|Tajikistan|Afghanistan (Taliban)"],
    ["south-asia", "South Asia", "asia", [60, 4, 98, 38], "Pakistan|India|Nepal|Bhutan|Bangladesh|Sri Lanka|Maldives"],
    ["east-asia", "East Asia", "asia", [73, 18, 147, 54], "People's Republic of China|Mongolia|North Korea|South Korea|Japan|Taiwan (Republic of China)"],
    ["southeast-asia", "Southeast Asia", "asia", [92, -11, 141.5, 29], "Myanmar|Thailand|Laos|Vietnam|Cambodia|Malaysia|Singapore|Brunei|Indonesia|East Timor|Philippines"],
    ["siberia", "Siberia and the Russian Far East", "asia", [60, 42, 190, 77], "+Russia"],
    ["north-america", "North America", null, [-168, 7, -50, 74]],
    ["northern-america", "The United States and Canada", "north-america", [-168, 24, -50, 74], "United States|Canada"],
    ["central-america", "Mexico and Central America", "north-america", [-118, 7, -77, 33], "Mexico|Guatemala|Belize|Honduras|El Salvador|Nicaragua|Costa Rica|Panama"],
    ["caribbean", "The Caribbean", "north-america", [-85.5, 9.5, -59, 27.5], "Cuba|Jamaica|Haiti|Dominican Republic|Puerto Rico|Bahamas|Saint Kitts and Nevis|Antigua and Barbuda|Guadeloupe|Commonwealth of Dominica|Martinique|Saint Lucia|Saint Vincent and the Grenadines|Barbados|Grenada|Trinidad and Tobago|Aruba|Curaçao|Sint Maarten"],
    ["greenland", "Greenland", "north-america", [-74, 59, -11, 84], "+Denmark"],
    ["south-america", "South America", null, [-82, -56, -34, 13]],
    ["andes", "The Andes", "south-america", [-82, -56, -57, 13], "Venezuela|Colombia|Ecuador|Peru|Bolivia|Chile"],
    ["guianas", "The Guianas", "south-america", [-62, 1, -51, 9], "Guyana|Suriname|French Guiana"],
    ["brazil-plata", "Brazil and the River Plate", "south-america", [-74, -56, -34, 6], "Brazil|Paraguay|Uruguay|Argentina"],
    ["oceania", "Oceania", null, [112, -48, 215, 21]],
    ["australia-nz", "Australia and New Zealand", "oceania", [112, -48, 180, -9], "Australia|New Zealand"],
    ["melanesia", "Melanesia", "oceania", [140, -23.5, 181, 0], "Papua New Guinea|Solomon Islands|Vanuatu|New Caledonia|Fiji"],
    ["micronesia", "Micronesia", "oceania", [130, -4, 178, 21], "Palau|Federated States of Micronesia|Marshall Islands|Nauru|Kiribati"],
    ["polynesia", "Polynesia", "oceania", [175, -25, 227, 0], "Tuvalu|Samoa|American Samoa|Tonga|Cook Islands|French Polynesia"]
  ];

  const today = Data.frame(Data.END).byPolity;
  const named = new Map([...today.keys()].map((p) => [p.name, p]));
  const boxOf = (r) => {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [x, y] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return [x0, y0, x1, y1];
  };
  const within = (x, y, [w, s, e, n]) => y >= s && y <= n && (((x - w) % 360) + 360) % 360 <= e - w;

  const all = [], byId = new Map();
  for (const [id, name, up, box, list] of TABLE) {
    const r = { kind: "region", id, name, up: up && byId.get(up), box, parts: [], countries: [], land: [] };
    for (const n of (list || "").split("|").filter(Boolean)) {
      const p = named.get(n.replace(/^\+/, ""));
      if (!p) { console.warn("No country of today is called", n); continue; }
      r.land.push(p);
      if (n[0] !== "+") r.countries.push(p);
    }
    all.push(r);
    byId.set(id, r);
    if (r.up) { r.up.parts.push(r); r.up.land.push(...r.land); r.up.countries.push(...r.countries); }
  }
  const alpha = (a, b) => a.name.localeCompare(b.name);
  for (const r of all) r.countries.sort(alpha);

  const lands = new Map();
  function country(p, up) {
    if (!today.has(p)) return null;
    if (!lands.has(p)) lands.set(p, { kind: "country", id: p.name, name: p.name, p, parts: [], countries: [p], land: [p] });
    const c = lands.get(p);
    c.up = up?.countries.includes(p) ? up : c.up || all.filter((r) => r.countries.includes(p)).at(-1) || null;
    return c;
  }
  // Area ids first, then the name of a country
  const find = (id) => byId.get(id) || (named.has(id) ? country(named.get(id)) : null);

  /* The ground itself: whole shapes where possible, else the parts of a country
     that lie in the area, so Greenland is not shown as Europe. */
  function ground(r) {
    if (r.ground) return r.ground;
    const pad = r.box && [r.box[0] - 6, r.box[1] - 6, r.box[2] + 6, r.box[3] + 10];
    const out = { whole: [], polys: [], boxes: [] };
    for (const p of new Set(r.land)) for (const s of today.get(p).spans) {
      const polys = s.t.geometry(s.s).coordinates;
      const keep = !pad || p.name === "Russia" ? polys : polys.filter((c) => { const b = boxOf(c[0]); return within((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, pad); });
      if (keep.length === polys.length) out.whole.push(s); else out.polys.push(...keep);
      for (const c of keep) out.boxes.push([boxOf(c[0]), c]);
    }
    return (r.ground = out);
  }

  function has(r, [x, y]) {
    for (const [b, poly] of ground(r).boxes) {
      if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
      let inside = false;
      for (const ring of poly) for (let j = 1; j < ring.length; j++) {
        const p = ring[j - 1], q = ring[j];
        if ((p[1] > y) !== (q[1] > y) && x < p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0])) inside = !inside;
      }
      if (inside) return true;
    }
    return false;
  }

  // Evenly spread points over the ground: whoever holds more points holds more land
  function points(r) {
    if (r.points) return r.points;
    const size = d3.sum(new Set(r.land), (p) => d3.sum(today.get(p).spans, (s) => s.t.area(s.s)));
    const out = [], rad = Math.PI / 180;
    const step = Math.sqrt(Math.max(size, 30) / (r.kind === "country" ? 220 : 650)) / 111.2;
    const seen = new Set();
    for (const [[x0, y0, x1, y1]] of ground(r).boxes) {
      for (let j = Math.ceil(y0 / step); j * step <= y1; j++) {
        const sx = step / Math.max(0.12, Math.cos(j * step * rad));
        for (let i = Math.ceil(x0 / sx); i * sx <= x1; i++) {
          const k = `${i},${j}`;
          if (seen.has(k)) continue;
          seen.add(k);
          if ((!r.box || within(i * sx, j * step, r.box)) && has(r, [i * sx, j * step])) out.push([i * sx, j * step]);
        }
      }
      if (out.length > 3000) break;
    }
    if (!out.length) for (const p of r.land) { const a = AtlasMap.anchorOf(today.get(p).main); if (a) out.push(a.at); }
    r.km2 = r.kind === "country" ? size : out.length * (step * 111.2) ** 2;
    r.held = out.map(() => new Map());
    return (r.points = out);
  }

  // Who holds each point. Smaller shapes win, as on the map.
  function owners(r, month) {
    const pts = points(r), spans = Data.frame(month).spans;
    const near = spans.filter((s) => { const b = s.t.bbox(s.s); return ground(r).boxes.some(([c]) => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]); });
    near.sort((a, b) => a.t.area(a.s) - b.t.area(b.s));
    return pts.map((at, i) => {
      for (const s of near) {
        const key = `${s.t.era}${s.s}`;
        let yes = r.held[i].get(key);
        if (yes === undefined) r.held[i].set(key, (yes = s.t.contains(s.s, at)));
        if (yes) return s;
      }
      return null;
    });
  }

  /* [{p, span, share}] with the largest first. Shapes meet imperfectly, so a
     sliver of one or two points is ignored. */
  function rulers(r, month) {
    const own = owners(r, month), by = new Map();
    for (const s of own) if (s) { const e = by.get(s.p) || { p: s.p, span: s, n: 0 }; e.n++; by.set(s.p, e); }
    const least = own.length > 100 ? 2 : 1;
    const kept = [...by.values()].filter((e) => e.n >= least), have = new Set(kept.map((e) => e.p));
    // States too small to hold a point still belong on the list
    if (r.kind === "region") for (const [p, e] of Data.frame(month).byPolity) {
      if (have.has(p) || e.area > r.km2 / 60) continue;
      const at = AtlasMap.anchorOf(e.main)?.at;
      if (at && has(r, at)) kept.push({ p, span: e.main, n: (e.area / r.km2) * own.length });
    }
    return kept.map((e) => ({ ...e, share: e.n / own.length })).sort((a, b) => b.n - a.n);
  }

  // Land that changed hands here between two moments
  function moves(r, from, to) {
    const a = owners(r, from), b = owners(r, to), by = new Map();
    a.forEach((s, i) => {
      const x = s?.p || null, y = b[i]?.p || null;
      if (x === y) return;
      const k = `${x?.name}>${y?.name}`, e = by.get(k) || { from: x, to: y, n: 0 };
      e.n++;
      by.set(k, e);
    });
    const least = Math.max(1, a.length * 0.008);
    return [...by.values()].filter((e) => e.n >= least).map((e) => ({ ...e, share: e.n / a.length })).sort((x, y) => y.n - x.n);
  }
  const movesIn = (r, year) => moves(r, (year - 1 || -1) * 12 + 11, year * 12 + 11);

  function nextMove(r, year, dir) {
    const ys = dir > 0 ? Data.changeYears.filter((y) => y > year && y !== 1886) : Data.changeYears.filter((y) => y < year && y !== 1886).reverse();
    for (const y of ys) if (movesIn(r, y).length) return y;
    return null;
  }

  // The places beside this one, for stepping through them one by one
  function siblings(r) {
    if (r.kind === "country") return r.up ? r.up.countries.map((p) => country(p, r.up)) : [r];
    return all.filter((x) => x.up === r.up);
  }
  function step(r, d) {
    const list = siblings(r), i = list.indexOf(r);
    return list[(i + d + list.length) % list.length];
  }
  const path = (r) => (r ? [...path(r.up), r] : []);

  return { all, top: all.filter((r) => !r.up), find, country, ground, has, points, rulers, moves, movesIn, nextMove, siblings, step, path };
})();
