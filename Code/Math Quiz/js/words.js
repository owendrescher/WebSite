/* Word and people cards: reads data/words-*.js and data/people.js, marks the first use of each term on a page, and shows the card. */
(function () {
  const MQ = window.MQ, { md, esc } = MQ;
  const WORDS = (MQ.WORDS = []), PEOPLE = (MQ.PEOPLE = []), byKey = {};
  const lines = (s) => s.split("\n").map((l) => l.trim()).filter(Boolean);
  MQ.words = (src) => lines(src).forEach((l) => {
    const [names, scope, def, fig] = l.split("::").map((x) => x.trim()), f = names.split(";").map((x) => x.trim());
    WORDS.push({ name: f[0].replace(/^!/, ""), forms: f.filter((x) => x[0] !== "!"), scope: scope.split(/\s+/).filter(Boolean), def, fig });
  });
  MQ.people = (src) => lines(src).forEach((l) => {
    const [key, name, sort, forms, scope, dates, degrees, sum, photo, credit] = l.split("|").map((x) => x.trim());
    PEOPLE.push((byKey[key] = { key, name, sort: sort || name.split(" ").pop(), forms: forms.split(";"), scope: scope.split(/\s+/).filter(Boolean), dates, degrees, sum, photo, credit, person: true }));
  });

  /* ---------- finding terms ---------- */
  const plural = (w) => (/[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : /(s|x|z|ch|sh)$/.test(w) ? w + "es" : w + "s");
  const same = (s) => s.replace(/ /g, " ").replace(/[’‘]/g, "'").replace(/[‐-–]/g, "-");
  const CLUE = { "@fluid": /pressure|fluid/i, "@hall": /Hall (effect|conduct|voltage|resist|steps|plateau)/ };
  /* how well an entry suits this page: the class beats its stage, which beats no scope; -1 is out of scope */
  const suits = (e, ctx) => {
    if (!e.scope.length) return 0;
    const c = MQ.course(ctx.c) || {};
    return Math.max(...e.scope.map((s) => (CLUE[s] ? (ctx.sci && CLUE[s].test(ctx.text || "") ? 4 : -1) : s === "sci" ? (ctx.sci ? 3 : -1) : s.startsWith("sci:") ? (ctx.sci && s.slice(4) === ctx.c ? 4 : -1) : ctx.sci && !e.person ? -1 : s === c.id ? 3 : s === c.stage ? 2 : -1)));
  };
  const cache = {};
  function finder(ctx) {
    const clues = ctx.sci ? Object.keys(CLUE).filter((k) => CLUE[k].test(ctx.text || "")).join() : "", id = [ctx.c, ctx.sci, clues, WORDS.length, PEOPLE.length].join("/");
    if (cache[id]) return cache[id];
    const best = new Map(), maths = [];
    const put = (form, e, o) => {
      const s = suits(e, ctx), k = (e.person ? "p:" : "w:") + form + "/" + (o.whole || "");
      if (s < 0 || (best.has(k) && best.get(k).s >= s)) return;
      best.set(k, { form, e, s, ...o });
    };
    WORDS.forEach((e) => e.forms.forEach((f) => {
      if (f.includes("$")) { const [pre, tex, post] = f.split("$"); if (suits(e, ctx) >= 0) maths.push({ pre, tex, post, e }); return; }
      const l = same(f.toLowerCase());
      put(l, e, {}); put(plural(l), e, { auto: true });
    }));
    PEOPLE.forEach((e) => e.forms.forEach((f) => { const [whole, part] = f.split(":"); if (part === undefined) put(f, e, {}); else if (part) put(part, e, { whole, off: whole.indexOf(part) }); }));
    const first = new Map();
    best.forEach((x) => { const k = /[\p{L}\p{N}]+/u.exec(x.form)[0].toLowerCase(); if (!first.has(k)) first.set(k, []); first.get(k).push(x); });
    first.forEach((l) => l.sort((a, b) => b.form.length - a.form.length || !!a.e.person - !!b.e.person || !!a.auto - !!b.auto));
    maths.sort((a, b) => (b.pre + b.post).length - (a.pre + a.post).length);
    return (cache[id] = { first, maths });
  }
  const solid = (c) => !!c && /[\p{L}\p{N}]/u.test(c);
  /* [{at, len, e}] for a piece of text, longest match first */
  function scan(text, F) {
    const t = same(text), low = t.toLowerCase(), out = [], re = /[\p{L}\p{N}]+/gu;
    let m, from = 0;
    while ((m = re.exec(t))) {
      if (m.index < from) continue;
      const i = m.index;
      for (const x of F.first.get(m[0].toLowerCase()) || []) {
        const end = i + x.form.length, p = x.e.person;
        if ((p ? t : low).slice(i, end) !== x.form || solid(t[end]) || (!p && (t[end] === "-" || t[i - 1] === "-"))) continue;
        if (x.whole && t.slice(i - x.off, i - x.off + x.whole.length) !== x.whole) continue;
        out.push({ at: i, len: x.form.length, e: x.e });
        from = end;
        break;
      }
    }
    return out;
  }
  MQ.scanText = (text, ctx) => scan(text, finder(ctx));

  /* ---------- marking a page ---------- */
  const SKIP = "a, button, input, svg, .katex, .vw, .vid, .fld, .figb svg, code";
  const tag = (e) => { const s = document.createElement("span"); s.className = "vw"; s.tabIndex = 0; s.setAttribute("role", "button"); s.entry = e; return s; };
  let live = [];
  const ready = () => WORDS.length && PEOPLE.length;
  function run({ el, ctx }) {
    const F = finder({ ...ctx, text: el.textContent }), seen = new Set(), names = [];
    const note = (e) => { seen.add(e); if (e.person && e.photo) names.push(e); };
    /* p-value and the like: a formula followed by text */
    if (F.maths.length) el.querySelectorAll(".katex").forEach((k) => {
      if (k.closest("a, button, .vw, .vid, .katex-display")) return;
      const a = k.querySelector("annotation"), tex = a && a.textContent, A = k.previousSibling, B = k.nextSibling;
      const x = F.maths.find((q) => q.tex === tex && (!q.pre || (A && A.nodeType === 3 && same(A.data).toLowerCase().endsWith(q.pre.toLowerCase()))) && (!q.post || (B && B.nodeType === 3 && same(B.data).replace(/^⁠/, "").startsWith(q.post) && !solid(B.data[q.post.length + (B.data[0] === "⁠" ? 1 : 0)]))));
      if (!x || seen.has(x.e)) return;
      note(x.e);
      const s = tag(x.e);
      k.before(s);
      if (x.pre) s.append(A.splitText(A.data.length - x.pre.length));
      s.append(k);
      if (x.post) { const n = x.post.length + (B.data[0] === "⁠" ? 1 : 0); B.splitText(n); s.append(B); }
    });
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.data.trim() && !n.parentElement.closest(SKIP) ? 1 : 2) }), nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach((n) => {
      let cut = 0;
      scan(n.data, F).forEach(({ at, len, e }) => {
        if (seen.has(e)) return;
        note(e);
        const mid = n.splitText(at - cut);
        cut = at + len;
        const rest = mid.splitText(len), s = tag(e);
        mid.replaceWith(s); s.append(mid);
        n = rest;
      });
    });
    if (names.length) idle(() => names.forEach(preload));
  }
  const idle = (MQ.idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 200)));
  /* call again after every redraw; works before the word files have arrived, which then mark what is on screen */
  MQ.mark = (els, ctx) => {
    hide();
    live = live.filter((x) => x.el.isConnected);
    [].concat(els).forEach((el) => { if (!el) return; const x = { el, ctx }; live = live.filter((y) => y.el !== el); live.push(x); if (ready()) run(x); });
  };
  MQ.wordsReady = () => { live = live.filter((x) => x.el.isConnected); live.forEach(run); };

  /* ---------- the card ---------- */
  const card = document.createElement("div");
  card.id = "wcard"; card.hidden = true; card.setAttribute("role", "status");
  document.body.append(card);
  let anchor = null, timer = 0, pinned = false;
  const src = (p) => `img/people/${p.key}.jpg`;
  const got = {};
  const preload = (p) => { if (p.photo && !got[p.key]) (got[p.key] = new Image()).src = src(p); };
  const face = (p) => (p.photo ? `<img src="${src(p)}" alt="" decoding="async">` : `<i aria-hidden="true">${esc(p.name.split(/[\s-]+/).filter((w) => /^\p{Lu}/u.test(w)).map((w) => w[0]).filter((x, i, a) => !i || i === a.length - 1).join(""))}</i>`);
  const CAP = `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M1 8l9-4.5L19 8l-9 4.5z" fill="currentColor"/><path d="M5 11v3.2c2.8 2.1 7.2 2.1 10 0V11M18 8.4V14" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;
  const personHtml = (p, back) => `<div class="pic face">${face(p)}</div><div class="txt">${back ? `<button type="button" class="back" data-back>‹ ${md(back.name)}</button>` : ""}<b>${esc(p.name)}</b><span class="when">${esc(p.dates)}</span><p>${md(p.sum)}</p><p class="deg"><span class="sr">Degrees: </span>${CAP}<span>${esc(p.degrees)}</span></p>${p.credit ? `<p class="cred">Photo: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.photo.replace(/ /g, "_"))}" target="_blank" rel="noopener">${esc(p.credit)}</a></p>` : ""}</div>`;
  const NAMES = { found: "Foundations", hs: "High school", ug: "Undergraduate", grad: "Graduate", sci: "Science pages" };
  /* said only when a word has more than one meaning */
  const where = (e) => { if (!e.scope.length) return "Elsewhere"; const n = e.scope.map((s) => NAMES[s] || (MQ.course(s) || {}).title).filter(Boolean); return n.length > 3 ? n.slice(0, 2).join(", ") + " and more" : n.join(", "); };
  /* the name of a term, read for people only */
  const namedAfter = (e) => {
    const F = finder({ c: (e.scope.find((s) => MQ.course(s)) || (here && here.c) || "") }), only = { first: new Map([...F.first].map(([k, l]) => [k, l.filter((x) => x.e.person)]).filter((x) => x[1].length)) };
    return e.after || (e.after = [...new Set(scan(e.name.replace(/\$/g, ""), only).map((x) => x.e))].slice(0, 3));
  };
  let here = null, shownWord = null;
  const wordHtml = (list) => {
    const e = list[0], people = namedAfter(e), fig = list.map((x) => x.fig).find((f) => f && (MQ.wordFigs || {})[f]);
    return `${fig ? `<div class="pic fg">${MQ.wordFigs[fig]()}</div>` : ""}<div class="txt"><b>${md(e.name)}</b>${list.map((x) => `<p>${list.length > 1 ? `<span class="fld">${where(x)}</span>` : ""}${md(x.def)}</p>`).join("")}${people.length ? `<div class="chips">${people.map((p) => `<button type="button" data-who="${p.key}"><span class="face">${face(p)}</span>${esc(p.sort.replace(/^(.*), (.*)$/, "$2 $1"))}</button>`).join("")}</div>` : ""}</div>`;
  };
  function place() {
    const r = [...anchor.getClientRects()], a = r[0] || anchor.getBoundingClientRect(), z = r[r.length - 1] || a, gap = 8, W = innerWidth, H = innerHeight;
    card.style.left = card.style.top = "0px";
    const w = card.offsetWidth, h = card.offsetHeight, below = z.bottom + gap, above = a.top - gap - h;
    const up = below + h > H - 6 && (above >= 6 || a.top > H - z.bottom), ref = up ? a : z;
    card.style.left = Math.round(Math.max(8, Math.min(ref.left + ref.width / 2 - w / 2, W - w - 8))) + "px";
    card.style.top = Math.round(Math.max(6, Math.min(up ? above : below, H - h - 6))) + "px";
    card.dataset.up = up;
  }
  function open(el) {
    clearTimeout(timer);
    if (anchor === el && !card.hidden) return;
    if (anchor) anchor.removeAttribute("aria-describedby");
    const e = el.entry, all = el.senses || [e];
    here = (live.find((x) => x.el.contains(el)) || {}).ctx || null;
    anchor = el; shownWord = e.person ? null : all;
    card.className = e.person ? "person" : "entry" + (all.some((x) => x.fig && (MQ.wordFigs || {})[x.fig]) ? "" : " plain");
    card.innerHTML = e.person ? personHtml(e) : wordHtml(all);
    card.hidden = false;
    el.setAttribute("aria-describedby", "wcard");
    if (!e.person) namedAfter(e).forEach(preload);
    place();
  }
  function hide() { clearTimeout(timer); if (anchor) anchor.removeAttribute("aria-describedby"); anchor = null; pinned = false; card.hidden = true; }
  MQ.hideCard = hide;
  const later = (f, ms) => { clearTimeout(timer); timer = setTimeout(f, ms); };
  const term = (t) => (t && t.closest ? t.closest(".vw") : null);
  document.addEventListener("pointerover", (ev) => {
    if (ev.pointerType === "touch") return;
    const el = term(ev.target);
    if (el) { if (el.entry.person) preload(el.entry); if (el !== anchor) { pinned = false; later(() => el.isConnected && open(el), card.hidden ? 110 : 60); } else clearTimeout(timer); }
    else if (card.contains(ev.target)) clearTimeout(timer);
    else if (anchor && !pinned) later(hide, 180); else if (!anchor) clearTimeout(timer);
  });
  document.documentElement.addEventListener("pointerleave", () => { if (!pinned) later(hide, 180); });
  document.addEventListener("pointerdown", (ev) => { if (anchor && !card.contains(ev.target) && term(ev.target) !== anchor) hide(); });
  document.addEventListener("click", (ev) => {
    const el = term(ev.target);
    if (el) { if (anchor === el && pinned && !card.hidden) hide(); else { open(el); pinned = true; } return; }
    const b = ev.target.closest && ev.target.closest("#wcard button");
    if (!b) return;
    if (b.dataset.who) { card.className = "person"; card.innerHTML = personHtml(byKey[b.dataset.who], shownWord[0]); }
    else { card.className = "entry" + (shownWord.some((x) => x.fig) ? "" : " plain"); card.innerHTML = wordHtml(shownWord); }
    pinned = true;
    place();
    const f = card.querySelector("button");
    if (f && ev.detail === 0) f.focus();
  });
  document.addEventListener("focusin", (ev) => { const el = term(ev.target); if (el && el.matches(":focus-visible")) open(el); });
  document.addEventListener("focusout", (ev) => { if (anchor && (!pinned || ev.relatedTarget) && !card.contains(ev.relatedTarget) && !term(ev.relatedTarget)) later(hide, 60); });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && anchor) { const a = anchor; if (card.contains(document.activeElement)) a.focus(); hide(); ev.stopPropagation(); return; }
    const el = term(ev.target);
    if (el && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); ev.stopPropagation(); open(el); pinned = true; const b = card.querySelector("button"); if (b) b.focus(); }
  }, true);
  window.addEventListener("resize", () => { if (anchor) requestAnimationFrame(() => { if (!anchor) return; if (anchor.isConnected && anchor.getClientRects().length) place(); else hide(); }); });

  /* ---------- lists for the index page ---------- */
  const bare = (s) => s.replace(/\$\\sigma\$/g, "sigma").replace(/[$\\{}^]/g, "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  MQ.termList = (kind) => {
    if (kind === "people") return PEOPLE.map((p) => ({ name: p.name, senses: [p], k: bare(p.sort), p })).sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
    const m = new Map();
    WORDS.forEach((w) => { const k = bare(w.name); if (!m.has(k)) m.set(k, { name: w.name, senses: [], k }); m.get(k).senses.push(w); });
    return [...m.values()].sort((a, b) => a.k.localeCompare(b.k, "en"));
  };
  /* turn elements holding data-t (a place in the list) into terms */
  MQ.bindTerms = (box, list) => box.querySelectorAll("[data-t]").forEach((el) => { const x = list[el.dataset.t]; el.entry = x.senses[0]; el.senses = x.senses; });
  MQ.openTerm = (el) => { open(el); pinned = true; };
})();
