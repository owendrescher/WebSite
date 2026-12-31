/* Data layer: decodes the border files and answers "who was where, when?".

   Time is counted in months: year * 12 + month (0-11). The map for a month
   shows the world on that month's last day; a year on its own means December. */

const Data = (() => {
  const A = window.ATLAS;
  const MODERN = 1886 * 12;
  const FIRST_YEAR = -3400;
  const LAST_YEAR = 2026;
  const END = LAST_YEAR * 12 + 11;
  const KM2 = 6371.0088 ** 2;

  const polities = A.polities.rows.map((r, id) => ({
    id, name: r[0], color: r[1], seshat: r[2], wiki: r[3], qid: r[4], desc: r[5], text: r[6],
    flags: r[7], born: r[8], died: r[9], before: r[10], after: r[11], spans: []
  }));
  const groups = A.polities.groups.map(([name, color]) => ({ name, color }));
  // Colours taken from flags (pipeline/choose_colors.py)
  for (const [i, c] of Object.entries(A.colors?.p || {})) if (polities[i]) polities[i].color = c;
  for (const [i, c] of Object.entries(A.colors?.g || {})) groups[i].color = c;

  // ---------- Shapes ----------

  class Topology {
    constructor(raw, era) {
      this.era = era;
      this.raw = raw;
      this.flags = raw.flags;
      this.arcs = raw.arcs.map((flat) => {
        const out = new Float64Array(flat.length);
        let x = 0, y = 0;
        for (let i = 0; i < flat.length; i += 2) {
          out[i] = (x += flat[i]) / raw.q;
          out[i + 1] = (y += flat[i + 1]) / raw.q;
        }
        return out;
      });
      // A coastline always has land on the same side. An arc that shapes use
      // in both directions is a border between two neighbours.
      const dir = new Uint8Array(this.arcs.length);
      for (const shape of raw.shapes) for (const poly of shape) for (const ring of poly) for (const a of ring) {
        if (a < 0) dir[~a] |= 2; else dir[a] |= 1;
      }
      this.isCoast = (i) => (this.flags[i] & 1) && dir[i] !== 3;
      this.cache = new Map();
      this.lines = new Map();
    }

    ring(arcIds, light) {
      const pts = [];
      for (const id of arcIds) {
        const arc = this.arcs[id < 0 ? ~id : id];
        const n = arc.length / 2;
        const step = light && n > 8 ? 4 : 1;
        // Walk each arc the same way whichever side uses it, so that the
        // lighter version still matches its neighbour exactly.
        const idx = [];
        for (let i = 0; i < n - 1; i += step) idx.push(i);
        idx.push(n - 1);
        if (id < 0) idx.reverse();
        for (let j = pts.length ? 1 : 0; j < idx.length; j++) pts.push([arc[idx[j] * 2], arc[idx[j] * 2 + 1]]);
      }
      return pts;
    }

    // GeoJSON with the winding d3 expects (a ring wound the wrong way would
    // otherwise be read as "the whole globe except this").
    geometry(id, light = false) {
      const key = light ? -id - 1 : id;
      let g = this.cache.get(key);
      if (g) return g;
      const coordinates = [];
      for (const poly of this.raw.shapes[id]) {
        const rings = [];
        poly.forEach((arcIds, i) => {
          const r = this.ring(arcIds, light);
          if (r.length < 4) return;
          const a = signedArea(r);
          if (!a) return;
          if ((a > 0) === (i === 0)) r.reverse();
          if (i === 0 || rings.length) rings.push(r);
        });
        if (rings.length) coordinates.push(rings);
      }
      g = { type: "MultiPolygon", coordinates };
      if (this.cache.size > 6000) this.cache.clear();
      this.cache.set(key, g);
      return g;
    }

    line(id, wantCoast) {
      const key = wantCoast ? -id - 1 : id;
      let g = this.lines.get(key);
      if (g) return g;
      const coordinates = [];
      for (const poly of this.raw.shapes[id]) for (const ring of poly) for (const a of ring) {
        const i = a < 0 ? ~a : a;
        if (this.flags[i] & 2) continue;                 // the 180th meridian
        if (Boolean(this.isCoast(i)) !== wantCoast) continue;
        const arc = this.arcs[i];
        const pts = [];
        for (let j = 0; j < arc.length; j += 2) pts.push([arc[j], arc[j + 1]]);
        coordinates.push(pts);
      }
      g = { type: "MultiLineString", coordinates };
      if (this.lines.size > 6000) this.lines.clear();
      this.lines.set(key, g);
      return g;
    }

    bbox(id) {
      this.boxes ||= [];
      if (this.boxes[id]) return this.boxes[id];
      let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
      for (const poly of this.raw.shapes[id]) for (const a of poly[0]) {
        const arc = this.arcs[a < 0 ? ~a : a];
        for (let i = 0; i < arc.length; i += 2) {
          if (arc[i] < x0) x0 = arc[i];
          if (arc[i] > x1) x1 = arc[i];
          if (arc[i + 1] < y0) y0 = arc[i + 1];
          if (arc[i + 1] > y1) y1 = arc[i + 1];
        }
      }
      return (this.boxes[id] = [x0, y0, x1, y1]);
    }

    contains(id, [x, y]) {
      const b = this.bbox(id);
      if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return false;
      for (const poly of this.raw.shapes[id]) {
        let inside = false;
        for (const ring of poly) for (const a of ring) {
          const arc = this.arcs[a < 0 ? ~a : a];
          for (let i = 2; i < arc.length; i += 2) {
            const ay = arc[i - 1], by = arc[i + 1];
            if ((ay > y) !== (by > y) && x < ((arc[i] - arc[i - 2]) * (y - ay)) / (by - ay) + arc[i - 2]) inside = !inside;
          }
        }
        if (inside) return true;
      }
      return false;
    }

    // Area on the sphere, computed directly from the arcs.
    area(id) {
      this.areas ||= [];
      if (this.areas[id] != null) return this.areas[id];
      let sum = 0;
      const R = Math.PI / 180;
      for (const poly of this.raw.shapes[id]) poly.forEach((ring, ri) => {
        let s = 0;
        for (const a of ring) {
          const arc = this.arcs[a < 0 ? ~a : a];
          let part = 0;
          for (let i = 2; i < arc.length; i += 2) {
            part += (arc[i] - arc[i - 2]) * R * (2 + Math.sin(arc[i - 1] * R) + Math.sin(arc[i + 1] * R));
          }
          s += a < 0 ? -part : part;
        }
        sum += (ri ? -1 : 1) * Math.abs(s / 2);
      });
      return (this.areas[id] = sum * KM2);
    }
  }

  function signedArea(r) {
    let s = 0;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1];
    return s;
  }

  const topo = {
    old: new Topology(A.old, "old"),
    new: new Topology(A.new, "new"),
    us: new Topology(A.us, "us"),
    land: new Topology(A.base.land, "base"),
    lakes: new Topology(A.base.lakes, "base")
  };

  // ---------- Spans: one polity, one shape, one stretch of time ----------

  // Hand corrections (content/corrections.json)
  const fixes = A.content.fixes;
  const monthOf = (t) => { const [y, m] = t.split("-").map(Number); return y * 12 + m - 1; };
  const firstSeen = new Map();
  for (const r of [...A.old.spans, ...A.new.spans]) firstSeen.set(r[0], Math.min(firstSeen.get(r[0]) ?? Infinity, r[1]));
  const named = (key) => {
    const [name, year] = key.split("@");
    return polities.find((p) => p.name === name && (!year || Math.floor(firstSeen.get(p.id) / 12) === Number(year)));
  };
  const joined = new Map();
  for (const [keep, other] of fixes.same) {
    const k = named(keep), o = named(other);
    if (!k || !o || k === o) { console.warn("corrections.json: no match for", keep, other); continue; }
    joined.set(o.id, k);
    (k.aka ||= []).push(o.name);
    (k.qids ||= [k.qid]).push(o.qid);
    if (!k.flags.length) k.flags = o.flags;
    if (!k.text) Object.assign(k, { text: o.text, wiki: o.wiki, qid: o.qid });
    k.seshat = [...new Set([...k.seshat, ...o.seshat])];
    if (!k.before.length) k.before = o.before;
    if (!k.after.length) k.after = o.after;
  }
  const polityAt = (id) => joined.get(id) || polities[id];

  const spans = [];
  for (const r of A.old.spans) {
    spans.push({ p: polityAt(r[0]), a: r[1], b: r[2], s: r[3], t: topo.old, group: r[4] >= 0 ? groups[r[4]] : null, rel: r[5] || null, status: null, owner: 0, code: 0 });
  }
  for (const r of A.new.spans) {
    if (!r[6] && fixes.drop.some(([n, a, b]) => polities[r[0]].name === n && r[1] >= a * 12 && r[2] < (b + 1) * 12)) continue;
    spans.push({ p: polityAt(r[0]), a: r[1], b: r[2], s: r[3], t: topo.new, status: r[4], owner: r[5], code: r[6], capital: r[7] || null, capitalAt: r[8] || null });
  }
  for (const [name, from, to] of fixes.dates) {
    const own = spans.filter((s) => s.p.name === name).sort((x, y) => x.a - y.a);
    if (!own.length) { console.warn("corrections.json: no dates to fix for", name); continue; }
    if (from) own.filter((s) => s.a === own[0].a || s.a < monthOf(from)).forEach((s) => { s.a = monthOf(from); });
    if (to) own.filter((s) => s.b === own.at(-1).b || s.b > monthOf(to)).forEach((s) => { s.b = monthOf(to); });
  }
  for (const [name, was, to] of fixes.extend) for (const s of spans) if (s.p.name === name && s.b === monthOf(was)) s.b = monthOf(to);
  // States too small for the border data: a dot-sized shape of the right area
  topo.micro = new Topology({
    q: 1, flags: fixes.micro.map(() => 0), shapes: fixes.micro.map((_, i) => [[[i]]]),
    arcs: fixes.micro.map(({ at, km2 }) => {
      const r = Math.sqrt(km2 / Math.PI) / 111.2, c = Math.cos((at[1] * Math.PI) / 180), flat = [];
      let px = 0, py = 0;
      for (let i = 0; i <= 12; i++) {
        const t = ((i % 12) * Math.PI) / 6, x = at[0] + (r * Math.cos(t)) / c, y = at[1] + r * Math.sin(t);
        flat.push(x - px, y - py);
        px = x; py = y;
      }
      return flat;
    })
  }, "micro");
  fixes.micro.forEach((m, s) => m.rows.forEach(([from, to, status, owner, name, wiki]) => {
    const p = polities.find((q) => q.name === name && q.wiki === wiki) || polities.find((q) => q.name === name);
    if (p) spans.push({ p, a: monthOf(from), b: to ? monthOf(to) : END, s, t: topo.micro, status, owner, code: 0 });
  }));
  for (const [from, to] of Object.entries(fixes.rename)) for (const p of polities) if (p.name === from) p.name = to;
  spans.forEach((s, i) => { s.id = i; s.p.spans.push(s); });
  for (const p of polities) p.spans.sort((x, y) => x.a - y.a);
  const overlays = A.new.overlays.map((r) => ({ p: polityAt(r[0]), a: r[1], b: r[2], s: r[3], t: topo.new, owner: r[4] }));
  for (const [name, to] of fixes.overlayEnds) for (const o of overlays) if (o.p.name === name) o.b = Math.min(o.b, monthOf(to));
  for (const [area, from, to, owner, note] of fixes.control) {
    overlays.push({ p: { name: note.split(":")[0], color: "#8a8578" }, a: monthOf(from), b: to ? monthOf(to) : END, s: A.new.areas[area], t: topo.new, owner, note });
  }
  const usRows = A.us.rows.map((r) => ({ name: r[0], type: r[1], a: r[2], b: r[3], s: r[4], t: topo.us, date: r[5], change: r[6], cite: r[7] }));

  const activeAt = (list, m) => list.filter((s) => s.a <= m && m <= s.b);

  let frameCache = new Map();
  function frame(m) {
    let f = frameCache.get(m);
    if (f) return f;
    const list = activeAt(spans, m);
    const rulers = new Map();
    for (const s of list) if (s.code && !rulers.has(s.code)) rulers.set(s.code, s);
    const byPolity = new Map();
    for (const s of list) {
      let e = byPolity.get(s.p);
      if (!e) byPolity.set(s.p, (e = { p: s.p, spans: [], area: 0, main: s }));
      e.spans.push(s);
      const ar = s.t.area(s.s);
      e.area += ar;
      if (ar > e.main.t.area(e.main.s)) e.main = s;
    }
    f = { m, spans: list, rulers, byPolity, overlays: activeAt(overlays, m) };
    if (frameCache.size > 60) frameCache = new Map();
    frameCache.set(m, f);
    return f;
  }

  const rulerOf = (s, f) => (s.owner ? f.rulers.get(s.owner)?.p || null : null);

  function mix(hex, other, t) {
    const n = parseInt(hex.slice(1), 16), o = parseInt(other.slice(1), 16);
    const ch = (sh) => Math.round(((n >> sh) & 255) * (1 - t) + ((o >> sh) & 255) * t);
    return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
  }

  // Empires read as one colour family: the ruler in full, dependencies paler.
  function colorOf(s, f) {
    if (s.group) return s.group.name === s.p.name || s.p.color === s.group.color ? s.group.color : mix(s.group.color, "#ffffff", 0.22);
    const ruler = rulerOf(s, f);
    if (ruler && s.status !== "i" && s.status !== "u") return mix(ruler.color, "#ffffff", s.status === "a" ? 0.08 : 0.28);
    return s.p.color;
  }

  const STATUS = {
    i: "Independent", u: "Limited recognition", d: "Self-governing dominion", c: "Colony or territory",
    p: "Protectorate or vassal", m: "Mandate or trust territory", o: "Under occupation", a: "Annexed or integrated"
  };

  function statusText(s, f) {
    if (s.group && s.group.name !== s.p.name) return `Part of the ${s.group.name}`;
    if (!s.status || s.status === "i") return s.rel?.length ? cap(s.rel[0]) : "";
    const ruler = rulerOf(s, f);
    const by = ruler ? ruler.name : "";
    const phrase = {
      u: "Limited international recognition",
      d: `Self-governing dominion of the British Empire`,
      c: by ? `Ruled by ${by}` : "Colony or territory",
      p: by ? `Protectorate or vassal of ${by}` : "Protectorate",
      m: by ? `Mandate or trust territory under ${by}` : "International administration",
      o: by ? `Occupied by ${by}` : "Occupied by several powers",
      a: by ? `Annexed or integrated by ${by}` : "Integrated"
    };
    return phrase[s.status];
  }

  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);

  // ---------- What changed ----------

  function totalArea(p, m) {
    return activeAt(p.spans, m).reduce((sum, s) => sum + s.t.area(s.s), 0);
  }

  function changesIn(year) {
    if (year === 1886) return { seam: true, items: [] };
    const before = frame(year * 12 - 1), after = frame(year * 12 + 11);
    const items = [];
    const ended = new Map();
    for (const [p, e] of before.byPolity) if (!after.byPolity.has(p)) ended.set(p, e);
    for (const [p, e] of after.byPolity) {
      const old = before.byPolity.get(p);
      if (!old) {
        // Same CShapes territory, new regime: a renaming rather than a birth.
        const heir = [...ended.values()].find((x) => x.main.code && x.main.code === e.main.code);
        if (heir) {
          ended.delete(heir.p);
          items.push({ kind: "becomes", p, from: heir.p, area: e.area });
        } else items.push({ kind: "appears", p, area: e.area });
        continue;
      }
      const d = e.area - old.area;
      if (Math.abs(d) > Math.max(4000, 0.03 * old.area)) items.push({ kind: d > 0 ? "gains" : "loses", p, area: Math.abs(d) });
      else if (old.main.status !== e.main.status && e.main.status) items.push({ kind: "status", p, area: e.area, status: e.main.status, was: old.main.status });
    }
    for (const [p, e] of ended) items.push({ kind: "ends", p, area: e.area });
    const rank = { becomes: 0, appears: 0, ends: 0, status: 1, gains: 2, loses: 2 };
    items.sort((x, y) => rank[x.kind] - rank[y.kind] || y.area - x.area);
    return { items };
  }

  const changeYears = [...new Set(spans.flatMap((s) => [Math.floor(s.a / 12), s.b < END ? Math.floor((s.b + 1) / 12) : null]).filter((y) => y != null && y !== 0))].sort((a, b) => a - b);
  const nextChange = (y) => changeYears.find((c) => c > y);
  const prevChange = (y) => changeYears.findLast((c) => c < y);

  // Everyone who has held one spot, in order.
  function historyOf(lonlat) {
    const hits = [];
    for (const s of spans) if (s.t.contains(s.s, lonlat)) hits.push(s);
    hits.sort((x, y) => x.a - y.a || y.b - x.b);
    const out = [];
    for (const s of hits) {
      const last = out.findLast((o) => o.p === s.p);
      if (last && s.a <= last.b + 13) last.b = Math.max(last.b, s.b);
      else out.push({ p: s.p, a: s.a, b: s.b, span: s });
    }
    return out;
  }

  // Who held most of a shape over time: [{ p, a, b, others }]. Asked at a grid
  // of points inside it, so one occupied corner does not speak for the whole.
  function rulersOf(span) {
    const polys = span.t.geometry(span.s).coordinates;
    let best = null;
    for (const poly of polys) {
      let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
      for (const [x, y] of poly[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const v = (x1 - x0) * (y1 - y0);
      if (!best || v > best.v) best = { v, x0, y0, x1, y1 };
    }
    let points = [];
    for (let n = 7; n <= 28 && points.length < 14; n *= 2) {
      points = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const at = [best.x0 + (best.x1 - best.x0) * (i + 0.5) / n, best.y0 + (best.y1 - best.y0) * (j + 0.5) / n];
        if (span.t.contains(span.s, at)) points.push(at);
      }
    }
    if (points.length > 40) points = points.filter((_, i) => i % Math.ceil(points.length / 40) === 0);
    const tracks = points.map(historyOf).filter((t) => t.length);
    const times = [...new Set(tracks.flatMap((t) => t.flatMap((r) => [r.a, r.b + 1])))].sort((a, b) => a - b);
    const out = [];
    for (let i = 0; i < times.length - 1; i++) {
      const at = times[i], n = new Map();
      for (const t of tracks) {
        const r = t.findLast((x) => x.a <= at && x.b >= at);
        if (r) n.set(r.p, (n.get(r.p) || 0) + 1);
      }
      if (!n.size) continue;
      const order = [...n].sort((a, b) => b[1] - a[1]);
      const last = out.at(-1), stays = last && last.b === at - 1 && n.get(last.p) >= order[0][1] * 0.8;
      const p = stays ? last.p : order[0][0];
      if (last && last.p === p && at - last.b < 14) last.b = times[i + 1] - 1;
      else out.push({ p, a: at, b: times[i + 1] - 1, others: new Set() });
      for (const [q, c] of order) if (q !== p && c >= points.length * 0.08) out.at(-1).others.add(q);
    }
    return out;
  }

  // ---------- Flags ----------

  function flagFor(p, year) {
    if (!p.flags.length) return null;
    const ok = p.flags.filter(([, a, b]) => (a == null || a <= year) && (b == null || b >= year));
    const dated = ok.filter((f) => f[1] != null).sort((x, y) => y[1] - x[1]);
    if (dated.length) return { file: dated[0][0], sure: true };
    if (!ok.length) return null;
    const best = ok.find((f) => f[3]) || ok[0];
    const ends = p.spans.length ? p.spans[p.spans.length - 1].b : 0;
    // No date recorded: fine for a short-lived modern state, doubtful for one
    // that still exists, and often a reconstruction for anything early.
    return { file: best[0], sure: best[2] != null || (ends < END && p.spans[0].a > 1750 * 12) || year > 1990 };
  }

  // Wikimedia files a picture under the MD5 of its name. Working that out here
  // saves two redirects for every picture.
  const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0);
  const TURN = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  function md5(text) {
    const bytes = new TextEncoder().encode(text), n = bytes.length, w = new Int32Array(((n + 8) >> 6) * 16 + 16);
    bytes.forEach((b, i) => { w[i >> 2] |= b << ((i % 4) * 8); });
    w[n >> 2] |= 128 << ((n % 4) * 8);
    w[w.length - 2] = n * 8;
    let h = [1732584193, -271733879, -1732584194, 271733878];
    for (let o = 0; o < w.length; o += 16) {
      let [a, b, c, e] = h;
      for (let i = 0; i < 64; i++) {
        const r = i >> 4;
        const f = r === 0 ? (b & c) | (~b & e) : r === 1 ? (e & b) | (~e & c) : r === 2 ? b ^ c ^ e : c ^ (b | ~e);
        const g = r === 0 ? i : r === 1 ? (5 * i + 1) % 16 : r === 2 ? (3 * i + 5) % 16 : (7 * i) % 16;
        const x = (a + f + K[i] + w[o + g]) | 0, s = TURN[r * 4 + (i % 4)];
        a = e; e = c; c = b;
        b = (b + ((x << s) | (x >>> (32 - s)))) | 0;
      }
      h = [(h[0] + a) | 0, (h[1] + b) | 0, (h[2] + c) | 0, (h[3] + e) | 0];
    }
    return h.map((v) => [0, 8, 16, 24].map((s) => ((v >>> s) & 255).toString(16).padStart(2, "0")).join("")).join("");
  }
  function picUrl(file, width) {
    const name = (file.charAt(0).toUpperCase() + file.slice(1)).replace(/ /g, "_");
    if (!/\.(jpe?g|png|gif|svg|webp)$/i.test(name)) return flagUrl(file, width);
    const m = md5(name), safe = encodeURIComponent(name);
    return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[0]}/${m.slice(0, 2)}/${safe}/${width}px-${safe}${/\.svg$/i.test(name) ? ".png" : ""}`;
  }
  // The long way round, for small originals and files that were renamed
  const flagUrl = (file, width) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file.replace(/ /g, "_"))}?width=${width}`;

  // ---------- Text helpers ----------

  const yearLabel = (y) => (y <= 0 ? `${Math.max(1, -y)} BCE` : y < 1000 ? `${y} CE` : `${y}`);
  const spanLabel = (a, b) => {
    const y0 = Math.floor(a / 12), y1 = Math.floor(b / 12);
    if (b >= END) return `${yearLabel(y0)} – today`;
    return y0 === y1 ? yearLabel(y0) : `${y0 <= 0 && y1 <= 0 ? Math.max(1, -y0) : yearLabel(y0)} – ${yearLabel(y1)}`;
  };

  return {
    A, Topology, MODERN, FIRST_YEAR, LAST_YEAR, END, polities, groups, topo, spans, overlays, usRows, frame, rulerOf, colorOf, statusText, STATUS, mix,
    changesIn, nextChange, prevChange, changeYears, historyOf, rulersOf, flagFor, flagUrl, picUrl, md5, yearLabel, spanLabel, totalArea, activeAt,
    disputes: A.content.disputes, events: A.content.events, areas: A.new.areas, rivers: A.base.rivers
  };
})();
