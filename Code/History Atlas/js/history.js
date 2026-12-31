/* Written history: loads data/history/*.js when a place is opened, answers
   "what was going on here that year", and finds pictures on Wikipedia. */

const History = (() => {
  const files = new Set([...(window.ATLAS.historyIndex || []), ...Peoples.all.map((p) => p.qid).filter(Boolean)]);
  const loaded = new Map();
  const keyOf = (q) => String(q || "").replace(/[^\w-]/g, "");

  function loadKey(k) {
    if (!files.has(k)) return Promise.resolve(null);
    if (!loaded.has(k)) {
      loaded.set(k, new Promise((resolve) => {
        const s = document.createElement("script");
        s.src = `data/${k[0] === "W" ? "peoples" : "history"}/${k}.js`;
        s.onload = () => resolve(window.ATLAS_H?.[k] || null);
        s.onerror = () => { loaded.delete(k); resolve(null); };
        document.head.append(s);
      }));
    }
    return loaded.get(k);
  }

  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const ready = new Map();

  // One polity may be joined from several records (see corrections.json)
  async function load(p) {
    if (ready.has(p)) return ready.get(p);
    const raws = (await Promise.all([...new Set([p.qid, ...(p.qids || [])])].map((q) => loadKey(keyOf(q))))).filter(Boolean);
    const h = { events: [], chapters: [], leaders: [], gov: [], cap: [], pop: [] };
    for (const r of raws) {
      const src = (i, y) => r.s[i].replace("%d", y);
      for (const [y, len, m, d, x, l, s, lv] of r.e) h.events.push({ y, to: y + len, m, d, x, links: l, src: src(s, y), lv });
      for (const [title, a, b, x, i, l, s] of r.c) h.chapters.push({ title, a, b, x, pics: i.map(([file, cap]) => ({ file, cap })), links: l, src: src(s, a) });
      for (const [kind, office, name, a, b, img] of r.k) h.leaders.push({ kind, office, name, a, b, img });
      h.gov.push(...r.g); h.cap.push(...r.cap); h.pop.push(...r.pop);
    }
    h.events.sort((a, b) => a.y - b.y || (a.m || 13) - (b.m || 13) || (a.d || 32) - (b.d || 32));
    h.chapters.sort((a, b) => a.a - b.a || b.b - a.b);
    h.pop.sort((a, b) => a[0] - b[0]);
    // A missing last year means "until the next one"
    for (const k of ["state", "gov"]) {
      const list = h.leaders.filter((l) => l.kind === k && l.a != null).sort((a, b) => a.a - b.a);
      list.forEach((l, i) => {
        const next = list.slice(i + 1).find((n) => n.a > l.a);
        l.end = l.b ?? (next ? next.a : l.a > 1990 ? Data.LAST_YEAR : l.a + 25);
      });
    }
    h.leaders = h.leaders.filter((l) => l.a != null);
    h.alive = Data.frame(Data.END).byPolity.has(p);
    const out = raws.length ? h : null;
    ready.set(p, out);
    return out;
  }
  const peek = (p) => ready.get(p);

  // The country of today that stands where a polity stood
  function homeland(p, spot) {
    const f = Data.frame(Data.END);
    if (p && f.byPolity.has(p)) return p;
    const at = spot || (p && AtlasMap.anchorOf(p.spans.reduce((a, b) => (b.t.area(b.s) > a.t.area(a.s) ? b : a)))?.at);
    if (!at) return null;
    let best = null;
    for (const s of f.spans) if (s.t.contains(s.s, at) && (!best || s.t.area(s.s) < best.t.area(best.s))) best = s;
    return best?.p || null;
  }

  // Undated facts about a living country describe it today, not a century ago
  const inForce = (list, year, dated_only) => {
    if (dated_only) list = list.filter((x) => x[1] != null || x[2] != null);
    const ok = list.filter(([, a, b]) => (a == null || a <= year) && (b == null || b >= year));
    const dated = ok.filter((x) => x[1] != null).sort((x, y) => y[1] - x[1]);
    return (dated.length ? dated.slice(0, 1) : ok.length <= 3 ? ok : []).map((x) => x[0]);
  };

  /* What the country was like in one year. */
  function stateIn(h, year) {
    const lead = (k) => h.leaders.filter((l) => l.kind === k && l.a <= year && l.end >= year).sort((a, b) => b.a - a.a);
    const inside = h.chapters.filter((c) => c.a <= year && c.b >= year).sort((a, b) => (a.b - a.a) - (b.b - b.a));
    const gap = (c) => Math.max(c.a - year, year - c.b, 0);
    const near = inside[0] || [...h.chapters].sort((a, b) => gap(a) - gap(b))[0];
    const pop = h.pop.length ? h.pop.reduce((a, b) => (Math.abs(b[0] - year) < Math.abs(a[0] - year) ? b : a)) : null;
    const now = h.events.filter((e) => e.y <= year && e.to >= year && (e.y === year || e.to - e.y < 12));
    return {
      state: lead("state"), gov: lead("gov"), government: inForce(h.gov, year, h.alive && year < Data.LAST_YEAR - 15), capital: inForce(h.cap, year),
      population: pop && Math.abs(pop[0] - year) <= (year < 1900 ? 25 : 10) ? pop : null,
      chapter: near && gap(near) <= (year < 1500 ? 120 : 40) ? near : null, chapterExact: Boolean(inside[0]),
      more: inside.slice(1, 4), events: now,
      before: h.events.filter((e) => e.y < year && e.lv > 1).at(-1), after: h.events.find((e) => e.y > year && e.lv > 1)
    };
  }

  const dateText = (e) => `${e.d ? `${e.d} ` : ""}${e.m ? `${MONTHS[e.m - 1]} ` : ""}${Data.yearLabel(e.y)}${e.to > e.y ? ` – ${Data.yearLabel(e.to)}` : ""}`;

  // ---------- Pictures ----------

  const BAD = /\b(flag|banner|coat|arms|logo|icon|symbol|emblem|seal|locator|location|blank|map|karte|mapa|carte|standard|ensign|extent|territor(?:y|ies|ial)|expansion|signature|insignia|chart|diagram)\b|_map|map_|locator|\.(svg|tiff?|pdf|ogg|webm|ogv)$/i;
  const pics = new Map();
  const ask = async (host, params) => {
    const q = new URLSearchParams({ action: "query", format: "json", formatversion: "2", origin: "*", ...params });
    for (let i = 0; i < 4; i++) {
      const r = await fetch(`https://${host}/w/api.php?${q}`);
      if (r.ok) return (await r.json()).query || {};
      if (r.status !== 429 && r.status < 500) break;
      await new Promise((done) => setTimeout(done, 1000 * (Number(r.headers.get("Retry-After")) || 4 * (i + 1))));
    }
    return {};
  };

  let queue = Promise.resolve();
  function lookUp(titles) {
    const todo = [...new Set(titles)].filter((t) => !pics.has(t)).slice(0, 50);
    if (!todo.length) return queue;
    for (const t of todo) pics.set(t, null);
    queue = queue.then(async () => {
      try {
        const q = await ask("en.wikipedia.org", { prop: "pageimages", piprop: "thumbnail|name", pithumbsize: "960", pilimit: "50", pilicense: "free", redirects: "1", titles: todo.join("|") });
        const hop = new Map([...(q.normalized || []), ...(q.redirects || [])].map((r) => [r.from, r.to]));
        const by = new Map((q.pages || []).map((p) => [p.title, p]));
        for (const t of todo) {
          let x = t;
          for (let i = 0; i < 4 && hop.has(x); i++) x = hop.get(x);
          const p = by.get(x);
          if (p?.thumbnail && p.pageimage && !BAD.test(p.pageimage)) pics.set(t, { file: p.pageimage.replace(/_/g, " "), url: p.thumbnail.source, cap: x.replace(/ \(.*\)$/, "") });
        }
      } catch { for (const t of todo) pics.delete(t); }
    });
    return queue;
  }
  const picOf = (title) => pics.get(title) || null;

  const credits = new Map();
  async function credit(file) {
    if (!credits.has(file)) {
      credits.set(file, ask("commons.wikimedia.org", { prop: "imageinfo", iiprop: "extmetadata", iiextmetadatafilter: "Artist|LicenseShortName", titles: `File:${file}` })
        .then((q) => {
          const m = q.pages?.[0]?.imageinfo?.[0]?.extmetadata;
          if (!m) return null;
          const who = new DOMParser().parseFromString(m.Artist?.value || "", "text/html").body.textContent.replace(/\s+/g, " ").trim().replace(/^(.{4,}?)\s*\1/, "$1").replace(/^Unknown author.*/, "Unknown author");
          return [who.length > 70 ? `${who.slice(0, 68)}…` : who, m.LicenseShortName?.value].filter(Boolean).join(", ");
        }).catch(() => null));
    }
    return credits.get(file);
  }

  return { load, peek, homeland, stateIn, dateText, lookUp, picOf, credit, has: (p) => [p.qid, ...(p.qids || [])].some((q) => files.has(keyOf(q))) };
})();
