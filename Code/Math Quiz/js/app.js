/* Math Quiz interface: class picker, class page, study guides, practice, results. */
(function () {
  const MQ = window.MQ, { md, esc, math } = MQ;
  const $ = (id) => document.getElementById(id), view = $("view");
  const KEY = "owentools.mathQuiz.v2";
  const A = "ABCDEFGH";

  /* ---------- saved progress ---------- */
  let store = { topics: {}, stage: "found", count: 10, timer: "off" };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* practice works without storage */ } };
  /* mastery = correct answers among the last 10 for a topic */
  const mastery = (c, t) => ((store.topics[c + "/" + t] || {}).r || []).reduce((a, b) => a + b, 0) / 10;
  const record = (c, t, ok) => {
    const k = c + "/" + t, o = store.topics[k] || (store.topics[k] = { n: 0, r: [] });
    o.n++; o.r.push(ok ? 1 : 0); o.r = o.r.slice(-10);
    store.last = { c, t }; save();
  };
  const courseMastery = (c) => c.topics.reduce((s, t) => s + mastery(c.id, t.id), 0) / c.topics.length;
  const levelWord = (m, n) => (!n ? "Not started" : m >= 0.8 ? "Strong" : m >= 0.5 ? "Getting there" : "Just started");
  const meter = (m) => `<div class="meter"><i style="width:${Math.round(m * 100)}%"></i></div>`;

  /* ---------- loading class files ---------- */
  const loading = {};
  const load = (id) => loading[id] || (loading[id] = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "data/" + id + ".js";
    s.onload = () => (MQ.data[id] ? res(MQ.data[id]) : rej(new Error("empty")));
    s.onerror = () => { delete loading[id]; s.remove(); rej(new Error("missing")); };
    document.head.append(s);
  }));

  /* science pages and video lists load when a page or the search first needs them; the rest works without them */
  const extras = {};
  const extra = (src) => extras[src] || (extras[src] = new Promise((res) => {
    const s = document.createElement("script");
    s.src = `data/${src}.js`;
    s.onload = res;
    s.onerror = () => { delete extras[src]; s.remove(); res(); };
    document.head.append(s);
  }));
  const loadVideos = () => Promise.all(MQ.VIDEO_FILES.map((f) => extra("videos-" + f)));
  /* definitions and people: fetched once the page is up and the browser is idle */
  let wordsIn = false, wordsP = null;
  const WORDS = [...MQ.WORD_FILES.map((f) => "words-" + f), "people", "words-figs"];
  const loadWords = (MQ.loadWords = () => wordsP || (wordsP = Promise.all(WORDS.map(extra)).then(() => {
    if (WORDS.every((f) => extras[f])) { wordsIn = true; MQ.wordsReady(); } else wordsP = null; /* a file did not arrive: the next page tries again */
  })));
  const loadSci = (MQ.loadSci = () => Promise.all(MQ.SCI_FILES.map((f) => extra("science-" + f))));

  /* ---------- fitting content to the screen ---------- */
  const over = (el) => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
  function fit(el, min = 12) {
    el.style.fontSize = "";
    el.querySelectorAll(".katex-display, .wide").forEach((k) => { k.style.fontSize = ""; });
    let size = parseFloat(getComputedStyle(el).fontSize);
    /* wide formulas shrink on their own before everything else does */
    el.querySelectorAll(".katex-display").forEach((k) => { const w = k.querySelector(".katex-html"), need = w ? w.scrollWidth : 0; if (need > k.clientWidth + 1 && k.clientWidth) k.style.fontSize = Math.max(55, Math.floor((k.clientWidth / need) * 97)) + "%"; });
    while (over(el) && size > min) { size -= 0.5; el.style.fontSize = size + "px"; }
  }
  /* Spread blocks over as many pages as needed so nothing scrolls */
  function paginate(box, blocks) {
    const pages = [];
    box.style.fontSize = "";
    let rest = blocks.slice();
    while (rest.length) {
      box.innerHTML = "";
      let n = 0;
      for (const b of rest) {
        box.insertAdjacentHTML("beforeend", b);
        if (box.scrollHeight > box.clientHeight + 1 && n > 0) break;
        n++;
      }
      pages.push(rest.slice(0, n).join(""));
      rest = rest.slice(n);
    }
    return pages.length ? pages : [""];
  }
  const attr = (s) => esc(s).replace(/"/g, "&quot;");
  const clock = (s) => (s >= 3600 ? Math.floor(s / 3600) + ":" + String(Math.floor(s / 60) % 60).padStart(2, "0") : Math.floor(s / 60)) + ":" + String(s % 60).padStart(2, "0");
  const step = (i, s) => `<div class="blk num"><b>${i + 1}</b><div>${md(s)}</div></div>`;
  const figBlock = (svg, cap) => `<div class="blk figb">${svg}${cap ? `<p>${md(cap)}</p>` : ""}</div>`;

  let relayout = null, lastHash = "";
  const show = (html, stage) => { MQ.hideCard(); relayout = null; view.innerHTML = html; lastHash = location.hash; if (slideTo) slide(); if (stage) view.dataset.stage = stage; else delete view.dataset.stage; };
  const crumbs = (list) => { $("crumbs").innerHTML = list.map(([t, h]) => `<span class="sep">/</span>` + (h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`)).join(""); };
  const failed = (id) => show(`<div class="view msg"><h2>That class didn't load</h2><p>Check your connection and try again.</p><button class="btn main" data-act="retry" data-id="${esc(id)}">Try again</button></div>`);

  /* ---------- home ---------- */
  /* both home pages carry the switch between the maths and science sides in the top bar */
  const sides = (on) => { $("crumbs").innerHTML = `<span class="seg" role="group" aria-label="Browse by">${[["Maths", "#/"], ["Science", "#/science"]].map(([t, h]) => `<a href="${h}" ${t === on ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</span>`; };
  const cardGrid = (cards, n) => () => {
    const w = cards.clientWidth, h = cards.clientHeight;
    let best = 1, score = -1;
    for (let c = w < 560 ? 2 : 3; c <= Math.max(3, Math.min(n, 6)); c++) {
      const cw = w / c, ch = h / Math.ceil(n / c);
      if (cw < 165 && c > 2) break;
      const s = Math.min(cw / 1.45, ch) - (c * Math.ceil(n / c) - n) * 4;
      if (s > score) { score = s; best = c; }
      if (w < 560) break;
    }
    cards.style.setProperty("--cols", best);
  };
  function home() {
    const st = MQ.STAGES.find((s) => s.id === store.stage) || MQ.STAGES[0];
    const list = MQ.CATALOG.filter((c) => c.stage === st.id);
    const last = store.last && MQ.course(store.last.c), lt = last && last.topics.find((t) => t.id === store.last.t);
    sides("Maths");
    document.title = "Math Quiz";
    show(`<div class="view home">
      <div class="stages" role="tablist" aria-label="Stage">${MQ.STAGES.map((s) => `<button class="stage" role="tab" data-act="stage" data-id="${s.id}" data-stage="${s.id}" aria-selected="${s.id === st.id}"><b>${s.title}</b><span>${s.sub}</span></button>`).join("")}</div>
      <div class="cards" role="tabpanel" aria-label="${st.title} classes">${list.map((c) => `<a class="card" href="#/c/${c.id}"><div class="in"><div class="glyph" aria-hidden="true">${math(c.glyph)}</div><h3>${c.title}</h3><p>${c.blurb}</p>${meter(courseMastery(c))}</div></a>`).join("")}</div>
      <div class="homefoot"><span>${MQ.CATALOG.length} classes, ${MQ.CATALOG.reduce((s, c) => s + c.topics.length, 0)} topics. Progress is saved in this browser.</span>
        ${lt ? `<a class="btn" href="#/c/${last.id}"><span>Continue ${esc(last.title)}</span></a>` : ""}
        <button class="btn" data-act="mix" data-id="${st.id}"><span>Mixed practice</span></button></div>
    </div>`, st.id);
    relayout = cardGrid(view.querySelector(".cards"), list.length);
    relayout();
    const si = MQ.STAGES.indexOf(st);
    guide = { across: (d) => {
      const to = MQ.STAGES[si + d];
      if (to) { store.stage = to.id; save(); home(); return true; }
      if (d > 0) { store.science = MQ.SCIENCES[0].id; return hop("#/science"); }
      return false;
    } };
  }

  /* ---------- browsing by science: science tabs, subject cards, smaller topics, pages ---------- */
  const count = (s) => s.groups.reduce((n, g) => n + g.pages.length, 0), many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  function scienceHome(id) {
    const S0 = MQ.SCIENCES, sc = S0.find((x) => x.id === (id || store.science)) || S0[0];
    store.science = sc.id; save();
    sides("Science");
    document.title = sc.title + " | Math Quiz";
    show(`<div class="view home">
      <nav class="stages sciences" aria-label="Sciences">${S0.map((x) => `<a class="stage" href="#/science/${x.id}" data-stage="${x.look}" ${x === sc ? 'aria-current="page"' : ""}><b>${x.title}</b></a>`).join("")}</nav>
      <div class="cards subjects">${sc.subjects.map((s) => `<a class="card" href="#/science/${sc.id}/${s.id}"><div class="in"><div class="glyph" aria-hidden="true">${math(s.glyph)}</div><h3>${s.title}</h3><p>${s.blurb}</p><span class="cnt">${many(count(s), "page")}${s.groups.length > 1 ? `, ${s.groups.length} topics` : ""}</span></div></a>`).join("")}</div>
      <div class="homefoot"><span>${many(sc.subjects.reduce((n, s) => n + count(s), 0), "page")} on ${sc.title.toLowerCase()}, each with a worked example and the maths behind it.</span></div>
    </div>`, sc.look);
    relayout = cardGrid(view.querySelector(".cards"), sc.subjects.length);
    relayout();
    const si = S0.indexOf(sc);
    guide = { across: (d) => {
      if (S0[si + d]) return hop("#/science/" + S0[si + d].id);
      if (d < 0) { store.stage = MQ.STAGES[MQ.STAGES.length - 1].id; save(); return hop("#/"); }
      return hop("#/words/a");
    } };
  }
  async function subjectPage(sid, uid, gid, cid, pid) {
    const sc = MQ.SCIENCES.find((x) => x.id === sid), s = sc && sc.subjects.find((x) => x.id === uid), here = location.hash;
    if (!s) return scienceHome(sid);
    await loadSci();
    if (location.hash !== here) return;
    const g = s.groups.find((x) => x.id === gid) || s.groups[0], base = `#/science/${sid}/${uid}`;
    /* easiest maths first */
    const order = (c) => MQ.CATALOG.findIndex((k) => k.id === c);
    const list = g.pages.map(([c, p]) => ({ c: MQ.course(c), x: sci(c).find((k) => k.id === p), h: `${base}/${g.id}/${c}/${p}` })).filter((k) => k.x).sort((a, b) => order(a.c.id) - order(b.c.id));
    if (!list.length) return failed(uid);
    const at = list.findIndex((k) => k.c.id === cid && k.x.id === pid);
    if (at >= 0) {
      const { c, x } = list[at], nx = list[at + 1];
      crumbs([[s.title, base], ...(g.title ? [[g.title, `${base}/${g.id}`]] : [])]);
      document.title = `${x.title} | ${s.title} | Math Quiz`;
      return connection(c, x, { stage: sc.look, side: list.map((k, i) => [k.x.title, k.h, i === at]), next: nx && nx.h, label: `The maths is from <a href="#/c/${c.id}">${c.title}</a>` });
    }
    crumbs([["Science", "#/science/" + sid], [s.title]]);
    document.title = `${s.title} | Math Quiz`;
    show(`<div class="view subject${s.groups.length > 1 ? "" : " one"}">
      <div class="about"><div class="glyph" aria-hidden="true">${math(s.glyph)}</div><h1>${s.title}</h1><p>${s.blurb}</p>${s.groups.length > 1 ? `<nav class="groups" aria-label="Topics">${s.groups.map((k) => `<a href="${base}/${k.id}" ${k === g ? 'aria-current="page"' : ""}>${k.title}</a>`).join("")}</nav>` : ""}</div>
      <div class="right"><div class="links"></div><div class="pager" hidden><span></span><button class="btn small" data-act="gprev">Back</button><button class="btn small" data-act="gnext">More</button></div></div></div>`, sc.look);
    MQ.mark(view.querySelector(".about > p"), { c: "", sci: true });
    const box = view.querySelector(".links"), bar = view.querySelector(".pager"), rows = list.map(({ c, x, h }) => `<a href="${h}"><span class="fld">${c.title}, ${MQ.STAGES.find((k) => k.id === c.stage).title.toLowerCase()} maths${x.research ? ", research idea" : ""}</span><b>${x.title}</b><p>${md(x.sum)}</p></a>`);
    let pages = [], p = 0;
    const draw = () => { box.innerHTML = pages[p]; bar.querySelector("span").textContent = `List ${p + 1} of ${pages.length}`; bar.querySelector('[data-act="gprev"]').disabled = !p; bar.querySelector('[data-act="gnext"]').disabled = p === pages.length - 1; };
    const beside = (d) => { const to = sc.subjects[sc.subjects.indexOf(s) + d]; return hop(to && `#/science/${sid}/${to.id}${d < 0 ? "/" + to.groups[to.groups.length - 1].id : ""}`); };
    const gi = s.groups.indexOf(g), turn = (d) => { p = Math.min(Math.max(p + d, 0), pages.length - 1); draw(); };
    guide = {
      go: turn,
      /* through this subject's own topics first, then on to the subject beside it */
      down: (d) => { if (pages[p + d]) { turn(d); return true; } return s.groups[gi + d] ? hop(`${base}/${s.groups[gi + d].id}`) : beside(d); },
      across: (d) => d > 0 && beside(d),
    };
    relayout = () => { bar.hidden = true; pages = paginate(box, rows); if (pages.length > 1) { bar.hidden = false; pages = paginate(box, rows); } p = Math.min(p, pages.length - 1); draw(); };
    relayout();
  }

  /* ---------- class page ---------- */
  const seg = (name, opts, cur) => `<span class="seg" role="group" aria-label="${name}">${opts.map(([v, t]) => `<button type="button" data-act="set" data-k="${name}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${t}</button>`).join("")}</span>`;
  function aboutHtml(c) {
    const links = (l) => `<ul>${l.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul>`;
    return `<p>${c.blurb}</p>
      ${c.pre.length ? `<section><h2>Comes after</h2><ul>${c.pre.map((p) => `<li><a href="#/c/${p}">${MQ.course(p).title}</a></li>`).join("")}</ul></section>` : ""}
      <section><h2>Free reading</h2>${links(c.src)}</section>
      ${c.syl.length ? `<section><h2>Topics checked against</h2>${links(c.syl.map((s) => MQ.SYLLABI[s]))}</section>` : ""}`;
  }
  function coursePage(id) {
    const c = MQ.course(id);
    if (!c) return home();
    store.stage = c.stage; save();
    crumbs([[c.title]]);
    document.title = c.title + " | Math Quiz";
    show(`<div class="view course">
      <div class="about"><div class="glyph" aria-hidden="true">${math(c.glyph)}</div><h1>${c.title}</h1><button class="btn small more" data-act="about" data-id="${id}">About</button>${aboutHtml(c)}</div>
      <div class="right">
        <ol class="topics">${c.topics.map((t) => { const m = mastery(id, t.id), n = (store.topics[id + "/" + t.id] || {}).n || 0; return `<li class="topic"><h3><a href="#/c/${id}/guide/${t.id}">${t.title}</a></h3><div class="lvl">${meter(m)}${levelWord(m, n)}</div><button class="btn small" data-act="start" data-c="${id}" data-t="${t.id}" aria-label="Practice: ${esc(t.title)}">Practice</button></li>`; }).join("")}</ol>
        <a class="scirow" href="#/c/${id}/science"><b>In science</b><span></span></a>
        <div class="session"><span class="lab"><span>Questions</span>${seg("count", [[5, "5"], [10, "10"], [20, "20"]], store.count)}</span>
          <span class="lab"><span>Timer</span>${seg("timer", [["off", "Off"], ["up", "Clock"], ["60", "1 min"], ["180", "3 min"]], store.timer)}</span>
          <button class="btn main" data-act="start" data-c="${id}">Practice all topics</button></div>
      </div></div>`, c.stage);
    load(id).catch(() => {});
    MQ.mark(view.querySelector(".about > p"), { c: id });
    const mates = MQ.CATALOG.filter((x) => x.stage === c.stage), beside = (d) => { const to = mates[mates.indexOf(c) + d]; return hop(to && "#/c/" + to.id); };
    guide = { down: beside, across: (d) => d > 0 && beside(d) };
    const row = view.querySelector(".scirow span");
    loadSci().then(() => { row.textContent = [...new Set(sci(id).map(field))].join(", "); });
  }

  /* ---------- in science ---------- */
  const sci = (id) => MQ.SCI[id] || [], field = (x) => MQ.FIELDS[x.field][0];
  async function sciencePage(id, sid) {
    const c = MQ.course(id), here = location.hash;
    if (!c) return home();
    await loadSci();
    if (location.hash !== here) return;
    const list = sci(id), x = list.find((k) => k.id === sid);
    if (!list.length) return failed(id);
    if (!x) {
      crumbs([[c.title, "#/c/" + id], ["In science"]]);
      document.title = c.title + " in science | Math Quiz";
      return show(`<div class="view science"><h1>${c.title} in science</h1><div class="links">${list.map((k) => `<a href="#/c/${id}/science/${k.id}"><span class="fld">${field(k)}${k.research ? ", research idea" : ""}</span><b>${k.title}</b><p>${md(k.sum)}</p></a>`).join("")}</div></div>`, c.stage);
    }
    crumbs([[c.title, "#/c/" + id], ["In science", `#/c/${id}/science`]]);
    document.title = `${x.title} | ${c.title} in science | Math Quiz`;
    const nextX = list[list.indexOf(x) + 1];
    connection(c, x, { stage: c.stage, side: list.map((k) => [k.title, `#/c/${id}/science/${k.id}`, k === x]), next: nextX && `#/c/${id}/science/${nextX.id}`, label: field(x) });
  }
  /* one science page, reached from its class or from its science */
  function connection(c, x, { stage, side, next, label }) {
    const id = c.id, first = c.topics.find((t) => t.id === x.uses[0]);
    reader({
      stage, title: x.title, label: "Page sections", side, ctx: { c: id, sci: true },
      sections: [
        { name: "The link", fig: x.fig && x.fig(), cap: x.cap, blocks: [`<div class="blk fld">${label}${x.research ? ". This is a research idea, not settled science." : ""}</div>`, ...x.what.map((s) => `<div class="blk">${md(s)}</div>`)] },
        { name: "Example", blocks: [`<div class="blk q">${md(x.ex.q)}</div>`, ...x.ex.s.map((s, i) => step(i, s)), `<div class="blk ans"><b>Answer</b>${md(x.ex.a)}</div>`] },
        { name: "Learn more", blocks: [`<div class="blk">The maths used here:</div>`, ...x.uses.map((u) => `<div class="blk lnk"><a href="#/c/${id}/guide/${u}">${c.topics.find((t) => t.id === u).title}</a></div>`), `<div class="blk">Free reading on the science:</div>`, ...x.src.map(([t, u]) => `<div class="blk lnk"><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></div>`)] },
      ],
      main: `<a class="btn main" href="#/c/${id}/guide/${first.id}">Study guide</a>`,
      next, nextWord: "Next link",
    });
  }

  /* ---------- study guide ---------- */
  async function guidePage(id, tid, want) {
    const c = MQ.course(id), t = c && c.topics.find((x) => x.id === tid);
    if (!t) return home();
    const here = location.hash;
    let D;
    try { [D] = await Promise.all([load(id), loadVideos()]); } catch (e) { return failed(id); }
    if (location.hash !== here) return;
    const g = (D[tid] || {}).guide;
    if (!g) return failed(id);
    crumbs([[c.title, "#/c/" + id], ["Guide"]]);
    document.title = t.title + " guide | Math Quiz";
    const li = c.topics.indexOf(t), nextT = c.topics[li + 1];
    const exs = [].concat(g.ex);
    const sections = [
      { name: "Key ideas", blocks: g.ideas.map((s) => `<div class="blk">${md(s)}</div>`), fig: g.fig, cap: g.figcap },
      { name: "Approach", blocks: g.approach.map((s, i) => step(i, s)) },
      { name: exs.length > 1 ? "Examples" : "Example", blocks: exs.flatMap((e) => [`<div class="blk q">${md(e.q)}</div>`, ...(e.fig ? [figBlock(e.fig)] : []), ...e.s.map((s, i) => step(i, s)), `<div class="blk ans"><b>Answer</b>${md(e.a)}</div>`]) },
      { name: "Mistakes", blocks: g.traps.map((s) => `<div class="blk">${md(s)}</div>`) },
    ];
    const V = (MQ.VID[id] || {})[tid] || [];
    if (V.length) sections.push({ name: "Videos", blocks: V.map((v) => `<div class="blk vid"><button type="button" class="play" data-act="play" data-v="${v.id}" data-at="${v.at || 0}" data-t="${attr(v.title)}" aria-label="Play ${attr(v.title)}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M6 3.5v13l11-6.5z" fill="currentColor"/></svg></button><div><b>${esc(v.title)}</b><span class="by">${esc(v.by)}${v.len ? ", " + clock(v.len) : ""}${v.at ? `, starts at ${clock(v.at)}` : ""}</span>${v.note ? `<p>${md(v.note)}</p>` : ""}</div></div>`) });
    reader({
      stage: c.stage, title: t.title, label: "Guide sections", sections, want, ctx: { c: id },
      side: c.topics.map((x) => [x.title, `#/c/${id}/guide/${x.id}`, x === t]),
      main: `<button class="btn main" data-act="start" data-c="${id}" data-t="${tid}">Practice</button>`,
      next: nextT && `#/c/${id}/guide/${nextT.id}`, nextWord: "Next topic",
    });
  }
  /* a page of tabbed sections, split over as many screens as they need */
  function reader({ stage, title, label, side, sections, want, main, next, nextWord, ctx }) {
    show(`<div class="view guide">
      <ol class="side">${side.map(([t, h, on]) => `<li><a href="${h}" ${on ? 'aria-current="page"' : ""}>${t}</a></li>`).join("")}</ol>
      <article class="sheet"><header><h1>${title}</h1><span class="seg" role="group" aria-label="${label}">${sections.map((s, i) => `<button type="button" data-act="gsec" data-i="${i}">${s.name}</button>`).join("")}</span></header>
        <div class="read"></div>
        <footer><span class="where"></span><button class="btn" data-act="gprev" aria-label="Previous page">Back</button><button class="btn" data-act="gnext">Next</button>${main}</footer></article></div>`, stage);
    const read = view.querySelector(".read");
    let pages = [], at = 0;
    const build = () => {
      pages = [];
      sections.forEach((s, i) => {
        const side = s.fig && read.clientWidth > 640;
        read.className = "read" + (side ? " withfig" : "");
        const figHtml = side ? `<div class="figbox">${s.fig}${s.cap ? `<p>${md(s.cap)}</p>` : ""}</div>` : "";
        read.innerHTML = `<div class="pagebox"></div>${figHtml}`;
        const blocks = s.fig && !side ? [...s.blocks, figBlock(s.fig, s.cap)] : s.blocks;
        paginate(read.firstChild, blocks).forEach((html) => pages.push({ i, html, figHtml }));
      });
    };
    const draw = () => {
      const p = pages[at];
      read.className = "read" + (p.figHtml ? " withfig" : "");
      read.innerHTML = `<div class="pagebox">${p.html}</div>${p.figHtml}`;
      fit(read.firstChild);
      MQ.mark(read, ctx);
      view.querySelectorAll('[data-act="gsec"]').forEach((b, i) => b.setAttribute("aria-pressed", i === p.i));
      view.querySelector(".where").textContent = `Page ${at + 1} of ${pages.length}`;
      view.querySelector('[data-act="gprev"]').disabled = at === 0;
      const nx = view.querySelector('[data-act="gnext"]'), end = at === pages.length - 1;
      nx.textContent = end && next ? nextWord : "Next";
      nx.disabled = end && !next;
    };
    guide = {
      go: (d) => { if (at + d >= pages.length && next && d > 0) { location.hash = next; return; } at = Math.min(Math.max(at + d, 0), pages.length - 1); draw(); },
      sec: (i) => { at = pages.findIndex((p) => p.i === i); draw(); },
      across: (d) => { if (!pages[at + d]) return false; at += d; draw(); return true; },
      down: (d) => { const k = side[side.findIndex((x) => x[2]) + d]; return hop(k && k[1]); },
    };
    relayout = () => { const s = pages[at] ? pages[at].i : want || 0; build(); at = Math.max(0, pages.findIndex((p) => p.i === s)); draw(); };
    relayout();
  }
  let guide = null;

  /* ---------- index of words and people ---------- */
  const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
  async function indexPage(kind, letter, want) {
    const here = location.hash;
    crumbs([]);
    $("crumbs").innerHTML = `<span class="seg" role="group" aria-label="Index of">${[["Words", "words"], ["People", "people"]].map(([t, k]) => `<a href="#/${k}" ${k === kind ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</span>`;
    document.title = (kind === "words" ? "Words" : "People") + " | Math Quiz";
    if (!wordsIn) { show(`<div class="view msg"><p>Opening the index</p></div>`, "ug"); await loadWords(); if (location.hash !== here) return; }
    const all = MQ.termList(kind), of = (x) => (/[a-z]/.test(x.k[0]) ? x.k[0] : "a"), have = LETTERS.filter((l) => all.some((x) => of(x) === l));
    if (!all.length) return failed("");
    const at = have.includes(letter) ? letter : have[0], list = all.filter((x) => of(x) === at), li = have.indexOf(at);
    show(`<div class="view index">
      <nav class="letters" aria-label="First letter">${LETTERS.map((l) => (have.includes(l) ? `<a href="#/${kind}/${l}" ${l === at ? 'aria-current="page"' : ""}>${l.toUpperCase()}</a>` : `<span>${l.toUpperCase()}</span>`)).join("")}</nav>
      <div class="terms ${kind}"></div>
      <div class="homefoot"><span>${kind === "words" ? `${all.length} words. Point at one, or tap it, to see what it means.` : `${all.length} people. Point at a name, or tap it, to see who they were.`}</span><div class="pager" hidden><span></span><button class="btn small" data-act="gprev">Back</button><button class="btn small" data-act="gnext">More</button></div></div></div>`, "ug");
    const box = view.querySelector(".terms"), bar = view.querySelector(".pager");
    let per = list.length, p = 0, n = 1, was = "";
    const draw = () => {
      box.innerHTML = list.slice(p * per, (p + 1) * per).map((x, i) => `<div><span class="vw" tabindex="0" role="button" data-t="${p * per + i}">${kind === "words" ? md(x.name) : family(x.p)}</span>${x.p ? `<small>${esc(x.p.dates)}</small>` : ""}</div>`).join("");
      MQ.hideCard(); MQ.bindTerms(box, list);
      bar.hidden = n < 2; bar.querySelector("span").textContent = `${p + 1} of ${n}`;
      bar.querySelector('[data-act="gprev"]').disabled = !p; bar.querySelector('[data-act="gnext"]').disabled = p === n - 1;
    };
    relayout = () => {
      const keep = p * per, w = box.clientWidth, cols = Math.max(1, Math.floor((w + (kind === "words" ? 20 : 44)) / (kind === "words" ? (w < 500 ? 155 : 262) : w < 620 ? 330 : 310))), rh = w < 500 || matchMedia("(hover: none)").matches ? 42 : 34, rows = Math.max(1, Math.floor(box.clientHeight / rh));
      if (was === cols + "/" + rows + "/" + rh && box.firstChild) return;
      was = cols + "/" + rows + "/" + rh;
      per = cols * rows; n = Math.ceil(list.length / per); p = Math.min(Math.floor(keep / per), n - 1);
      box.style.setProperty("--cols", cols); box.style.setProperty("--rows", rows); box.style.setProperty("--rh", rh + "px");
      draw();
    };
    if (want === "end") p = 1e6;
    relayout();
    const turn = (d) => { p = Math.min(Math.max(p + d, 0), n - 1); draw(); };
    guide = {
      go: turn,
      down: (d) => hop(have[li + d] && `#/${kind}/${have[li + d]}`),
      across: (d) => {
        if (p + d >= 0 && p + d < n) { turn(d); return true; }
        if (have[li + d]) return hop(`#/${kind}/${have[li + d]}${d < 0 ? "/end" : ""}`);
        if (kind === "words") return hop(d > 0 ? "#/people" : "#/science/" + MQ.SCIENCES[MQ.SCIENCES.length - 1].id);
        return d < 0 && hop("#/words/z/end");
      },
    };
    /* arriving from the search: show that term's card */
    if (want && want !== "end") {
      const i = list.findIndex((x) => slug(x) === want);
      if (i >= 0) { p = Math.floor(i / per); draw(); const el = box.querySelector(`[data-t="${i}"]`); el.classList.add("found"); setTimeout(() => el.isConnected && MQ.openTerm(el), 60); }
    }
  }
  /* the part of the name the list is sorted by stands out */
  const family = (p) => { const i = p.name.toLowerCase().lastIndexOf(p.sort.toLowerCase()); return i < 0 ? esc(p.name) : `${esc(p.name.slice(0, i))}<b>${esc(p.name.slice(i, i + p.sort.length))}</b>${esc(p.name.slice(i + p.sort.length))}`; };
  const slug = (x) => x.k.replace(/[^a-z0-9]+/g, "-");

  /* ---------- building a session ---------- */
  const seed = () => Math.floor(Math.random() * 4294967295);
  function pickQuestions(pairs, n) {
    const r = MQ.rng(seed());
    const decks = r.shuffle(pairs).map(([c, t]) => ({ c, t, defs: (MQ.data[c][t] || {}).qs || [], left: [], used: new Set() })).filter((d) => d.defs.length);
    const out = [], seen = new Set(), sig = (q) => q.q + JSON.stringify([q.a, q.set, q.mat, q.iv, (q.mc || []).slice().sort(), (q.multi || []).map(String).sort()]);
    for (let i = 0, miss = 0; out.length < n && decks.length && miss < decks.length * 6; i++) {
      const d = decks[i % decks.length];
      /* go through every question type before repeating one; fixed questions appear once */
      if (!d.left.length) d.left = r.shuffle(d.defs.map((_, k) => k).filter((k) => typeof d.defs[k] === "function" || !d.used.has(k)));
      if (!d.left.length) { miss++; continue; }
      const k = d.left.shift();
      d.used.add(k);
      let q = null;
      for (let tries = 0; tries < 12; tries++) {
        try { q = MQ.make(d.defs[k], seed()); } catch (e) { q = null; break; }
        if (!seen.has(sig(q))) break;
        q = null;
      }
      if (!q) { miss++; continue; }
      miss = 0;
      seen.add(sig(q));
      out.push({ c: d.c, t: d.t, def: d.defs[k], q, status: null, secs: 0 });
    }
    return out.map((x, i) => [x, i]).sort((a, b) => a[0].q.lv - b[0].q.lv || a[1] - b[1]).map((x) => x[0]);
  }
  let S = null; /* current session */
  /* open chosen question types directly, e.g. MQ.open("calc1", "limits", [0, 2]); used by the layout checks */
  MQ.open = async (c, t, ks) => { await load(c); begin({ c, t }, ks.map((k) => { const def = MQ.data[c][t].qs[k]; return { c, t, def, q: MQ.make(def, seed()), status: null, secs: 0 }; })); };
  async function start(scope) {
    const pairs = [];
    if (scope.stage) {
      const r = MQ.rng(seed()), all = MQ.CATALOG.filter((c) => c.stage === scope.stage), begun = all.filter((c) => courseMastery(c) > 0);
      const chosen = r.sample(begun.length >= 3 ? begun : all, 6);
      show(`<div class="view msg"><p>Choosing questions</p></div>`, scope.stage);
      await Promise.all(chosen.map((c) => load(c.id).then(() => r.sample(c.topics, 3).forEach((t) => pairs.push([c.id, t.id]))).catch(() => {})));
      if (!pairs.length) return failed(chosen[0].id);
    } else {
      try { await load(scope.c); } catch (e) { return failed(scope.c); }
      MQ.course(scope.c).topics.filter((t) => !scope.t || t.id === scope.t).forEach((t) => pairs.push([scope.c, t.id]));
    }
    begin(scope, pickQuestions(pairs, Number(store.count)));
  }
  function begin(scope, items) {
    if (!items.length) return failed(scope.c || "");
    S = { scope, items, at: 0, timer: store.timer, t0: Date.now(), over: false };
    if (location.hash === "#/practice") practice(); else location.hash = "#/practice";
  }

  /* ---------- practice ---------- */
  const cur = () => S.items[S.at];
  const opt = () => ({ logE: MQ.course(cur().c).stage === "grad" });
  const KEYS = {
    expr: ["^", "/", "sqrt(", "(", ")", "pi", "e"], set: ["^", "/", "sqrt(", ",", "±", "pi"],
    iv: ["<", "≤", ">", "≥", " or ", "∞", "/"], fields: ["/", "^", "sqrt(", "(", ")", "pi"], mat: ["-", "/", "sqrt("],
  };
  const KEYLABEL = { "sqrt(": "√", pi: "π", " or ": "or", "^": "x<sup>n</sup>", "/": "÷" };
  const TIPS = {
    set: "Separate answers with commas, like 2, -3. Type none if there are none.",
    iv: "Type an inequality like x < 3, or an interval like (-inf, 3).",
    multi: "Select every option that is true.",
    order: "Tap the steps in the order they should go. Tap again to undo.",
    mc: "",
  };

  function practice() {
    if (!S) return home();
    if (S.over) return results();
    const it = cur(), c = MQ.course(it.c), t = c.topics.find((x) => x.id === it.t), q = it.q, kind = MQ.kind(q);
    crumbs([[c.title, "#/c/" + c.id], ["Practice"]]);
    document.title = "Practice | Math Quiz";
    const right = S.items.filter((x) => x.status === "ok").length, done = S.items.filter((x) => x.status).length;
    const tall = ["mc", "multi", "order"].includes(kind);
    show(`<div class="view practice">
      <div class="strip"><div class="pips">${S.items.map((x, i) => `<button class="pip ${x.status || ""}" data-act="goto" data-i="${i}" ${i === S.at ? 'aria-current="step"' : ""} aria-label="Question ${i + 1}${x.status ? (x.status === "ok" ? ", correct" : ", missed") : ""}"><i></i></button>`).join("")}</div>
        <span class="tally" id="clock" ${S.timer === "off" ? "hidden" : ""}></span><span class="tally"><b>${right}</b> of ${done} right</span><button class="ghost" data-act="end">Finish</button></div>
      <div class="desk ${tall ? "tall" : ""} ${it.status ? "done" : ""}" data-show="why">
        <section class="pane ask" aria-label="Question"><header><span>${t.title}</span>${it.status ? `<button class="btn small flip" data-act="flip" data-v="why">See explanation</button>` : `<span>${S.at + 1} of ${S.items.length}</span>`}</header>
          <div class="qbody"><div>${md(q.q)}</div>${q.fig ? `<div class="qfig">${q.fig}</div>` : ""}</div></section>
        <section class="pane reply" aria-label="Your answer"><div class="rbody"></div><div class="rfoot"></div></section>
      </div></div>`, c.stage);
    if (it.status || it.reveal) explain(); else answerUI();
    /* no word cards while a question is open: they could give the answer away */
    if (it.status) MQ.mark(view.querySelector(".qbody > div"), { c: c.id });
    const lay = () => {
      const qb = view.querySelector(".qbody"), rb = view.querySelector(".rbody");
      fit(qb, 11);
      /* short of room: drop the symbol keys and tip before shrinking the question too far */
      if (qb.clientHeight && rb.querySelector(".keys") && (over(qb) || parseFloat(getComputedStyle(qb).fontSize) < 14)) { rb.classList.add("tight"); fit(qb, 11); }
    };
    const inner = relayout;
    relayout = () => { if (inner) inner(); lay(); };
    lay();
    it.since = Date.now();
    tick();
  }

  function answerUI() {
    const it = cur(), q = it.q, kind = MQ.kind(q), body = view.querySelector(".rbody"), foot = view.querySelector(".rfoot");
    const box = (attrs, val, label) => `<input class="in" ${attrs} value="${esc(String(val || "")).replace(/"/g, "&quot;")}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${label}">`;
    const d = it.draft;
    let html = "";
    if (kind === "expr" || kind === "set" || kind === "iv") html = `<div class="field">${box(`placeholder="Your answer"`, d, "Your answer")}${q.plusC ? "<span>+ C</span>" : ""}</div>`;
    if (kind === "fields") html = `<div class="fields ${q.a.length > 2 && (q.labels || []).every((l) => l.length < 22) ? "two" : ""}">` + q.a.map((_, i) => `<label class="field"><span>${math((q.labels || [])[i] || "")}</span>${box(`data-i="${i}"`, (d || [])[i], "Entry " + (i + 1))}</label>`).join("") + "</div>";
    if (kind === "mat") html = `<div class="mgrid" style="grid-template-columns:repeat(${q.mat[0].length},minmax(0,1fr))">${q.mat.map((r, i) => r.map((_, j) => box(`data-i="${i}" data-j="${j}"`, ((d || [])[i] || [])[j], `Row ${i + 1}, column ${j + 1}`)).join("")).join("")}</div>`;
    if (kind === "mc") html = `<div class="opts">${q.mc.map((o, i) => `<button class="opt" data-act="pick" data-i="${i}" aria-pressed="${d === i}"><b>${A[i]}</b><span>${md(o)}</span></button>`).join("")}</div>`;
    if (kind === "multi") html = `<div class="opts">${q.multi.map((o, i) => `<button class="opt" data-act="pick" data-i="${i}" aria-pressed="${(d || []).includes(i)}"><b>${A[i]}</b><span>${md(o[0])}</span></button>`).join("")}</div>`;
    if (kind === "order") html = `<div class="opts">${q.start.map((o) => { const n = (d || []).indexOf(o); return `<button class="opt" data-act="pick" data-i="${o}" aria-pressed="${n >= 0}"><b>${n >= 0 ? n + 1 : "·"}</b><span>${md(q.order[o])}</span></button>`; }).join("")}</div>`;
    if (kind === "proof") html = `<h2>Write it out on paper</h2><p>When you have a complete argument, compare it with a model proof and mark your own work against a short checklist.</p>`;
    const typed = KEYS[kind];
    body.innerHTML = (TIPS[kind] ? `<p class="tip">${TIPS[kind]}</p>` : "") + html
      + (typed ? `<div class="preview" aria-live="polite"></div><div class="keys" aria-label="Symbols">${typed.map((k) => `<button type="button" data-act="key" data-v="${k}" aria-label="Insert ${k.trim()}">${KEYLABEL[k] || k}</button>`).join("")}</div>` : "")
      + `<div class="note" id="note" role="status" ${it.hinted ? "" : "hidden"}>${it.hinted ? md(hintOf(q)) : ""}</div>`;
    foot.innerHTML = `${hintOf(q) ? `<button class="btn" data-act="hint">Hint</button>` : ""}${kind === "proof" ? "" : `<button class="btn" data-act="giveup">Show answer</button>`}<button class="btn main" data-act="check">${kind === "proof" ? "Compare" : "Check"}</button>`;
    if (typed) {
      lastInput = body.querySelector("input.in");
      preview();
      if (matchMedia("(hover: hover)").matches || window.innerWidth > 820) lastInput.focus();
    }
    fitReply(body);
    relayout = () => fitReply(body);
  }
  function fitReply(body) {
    const o = body.querySelector(".opts");
    body.classList.remove("tight");
    if (!o) { if (over(body)) body.classList.add("tight"); return fit(body, 12); }
    o.style.fontSize = "";
    let s = parseFloat(getComputedStyle(o).fontSize);
    const full = s;
    while (over(body) && s > 13.5) { s -= 0.5; o.style.fontSize = s + "px"; }
    if (!over(body)) return;
    /* many long options on a small phone: close up the spacing, then shrink the rest of the way */
    body.classList.add("tight");
    s = Math.min(full, 15);
    o.style.fontSize = s + "px";
    while (over(body) && s > 11) { s -= 0.5; o.style.fontSize = s + "px"; }
  }
  const hintOf = (q) => q.hint || (q.why && q.why.length > 1 ? q.why[0] : "");
  let lastInput = null;

  function readAnswer() {
    const q = cur().q, kind = MQ.kind(q), ins = [...view.querySelectorAll(".rbody input.in")];
    if (kind === "fields") return ins.map((x) => x.value);
    if (kind === "mat") { const m = q.mat.map(() => []); ins.forEach((x) => { m[x.dataset.i][x.dataset.j] = x.value; }); return m; }
    if (KEYS[kind]) return ins[0] ? ins[0].value : "";
    return cur().draft;
  }
  function preview() {
    const p = view.querySelector(".preview");
    if (!p || !lastInput) return;
    const kind = MQ.kind(cur().q), v = lastInput.value.trim();
    let out = "";
    if (v) {
      try {
        const tex = (s) => MQ.tex(s.replace(/^[a-z]\s*=\s*/i, "").replace(/%$/, ""));
        if (kind === "iv") out = v.replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/\binf\b/g, "∞").replace(/\bU\b/g, "∪");
        else if (/^(none|dne|no solutions?|does not exist)$/i.test(v)) out = "";
        else out = math(kind === "set" ? MQ.splitTop(v.replace(/±/g, "+")).length && !v.includes("±") ? MQ.splitTop(v).map(tex).join(",\\; ") : "\\pm " + tex(v.replace("±", "")) : tex(v));
      } catch (e) { out = ""; }
    }
    p.innerHTML = out ? `<span>Reads as</span><span>${kind === "iv" ? esc(out) : out}</span>` : "";
  }
  function answerShown(it) {
    const q = it.q, k = MQ.kind(q), r = it.resp;
    if (r === undefined || r === null) return "";
    if (k === "mc") return md(q.mc[r]);
    if (k === "multi") return r.length ? esc(r.map((i) => A[i]).sort().join(", ")) : "none selected";
    if (k === "order" || k === "proof") return "";
    if (k === "mat") return esc(r.map((x) => x.join(", ")).join("; "));
    return esc(Array.isArray(r) ? r.join(", ") : r);
  }

  function note(html) { const n = $("note"); if (!n) return; n.hidden = false; n.innerHTML = html; if (relayout) relayout(); }
  function check() {
    const it = cur(), q = it.q, kind = MQ.kind(q), resp = readAnswer();
    if (kind === "proof") { it.reveal = true; return practice(); }
    if (kind === "order" && (!resp || resp.length < q.order.length)) return note("Number every step first.");
    if (kind === "multi" && (!resp || !resp.length)) return note("Select at least one option.");
    const res = MQ.check(q, resp, opt());
    if (!res.ok && res.nudge) { it.draft = resp; note(esc(res.nudge)); if (lastInput && lastInput.isConnected) lastInput.focus(); return; }
    it.resp = resp;
    settle(res.ok ? "ok" : "no");
  }
  function settle(status) {
    const it = cur();
    it.status = status;
    it.secs += (Date.now() - (it.since || Date.now())) / 1000;
    record(it.c, it.t, status === "ok");
    practice();
  }

  function explain() {
    const it = cur(), q = it.q, kind = MQ.kind(q), body = view.querySelector(".rbody"), foot = view.querySelector(".rfoot");
    const judge = kind === "proof" && !it.status, ans = MQ.answerText(q), yours = it.status === "no" ? answerShown(it) : "";
    const blocks = [];
    if (kind === "proof") {
      q.proof.model.forEach((s, i) => blocks.push(step(i, s)));
      blocks.push(`<div class="blk ans"><b>Your proof should</b>${q.proof.rubric.map((s) => `<div class="rub"><span aria-hidden="true">✓</span><div>${md(s)}</div></div>`).join("")}</div>`);
    } else {
      if (it.status === "no" && kind === "multi") blocks.push(`<div class="blk ans"><b>True</b>${q.multi.map((m, i) => (m[1] ? `<div><b>${A[i]}</b> ${md(m[0])}</div>` : "")).join("")}</div>`);
      else if (it.status === "no" && ans) blocks.push(`<div class="blk ans"><b>Answer</b>${md(ans)}</div>`);
      if (kind === "order" && it.status === "no") q.order.forEach((s, i) => blocks.push(step(i, s)));
      (kind === "order" && it.status === "no" ? q.why.map((s) => `<div class="blk">${md(s)}</div>`) : q.why.map((s, i) => (q.why.length > 1 ? step(i, s) : `<div class="blk">${md(s)}</div>`))).forEach((b) => blocks.push(b));
    }
    if (q.whyfig) blocks.push(figBlock(q.whyfig));
    const head = judge ? `<div class="verdict"><b>Model proof</b></div>` : `<div class="verdict ${it.gave ? "" : it.status}" role="status"><b>${it.status === "ok" ? "Correct" : it.timeout ? "Out of time" : it.gave ? "Here's how" : "Not quite"}</b>${it.status === "ok" && ans && kind !== "multi" ? `<span>${md(ans)}</span>` : yours ? `<span>You answered ${yours}</span>` : ""}</div>`;
    body.innerHTML = head + `<div class="pagebox"></div>`;
    const box = body.querySelector(".pagebox"), last = S.at === S.items.length - 1, left = S.items.some((x) => !x.status);
    foot.innerHTML = `<button class="btn small flip" data-act="flip" data-v="ask">Question</button><span class="pager"></span>` + (judge
      ? `<button class="btn" data-act="self" data-v="no" style="margin-left:auto">Not yet</button><button class="btn main" data-act="self" data-v="ok" style="margin-left:0">My proof works</button>`
      : `<a class="btn small" href="#/c/${it.c}/guide/${it.t}">Guide</a><button class="btn main" data-act="next">${last && !left ? "Results" : "Next"}</button>`);
    let pages = [], at = 0;
    const draw = () => {
      box.innerHTML = pages[at];
      fit(box, 11.5);
      MQ.mark(box, { c: it.c });
      const pg = foot.querySelector(".pager");
      pg.innerHTML = pages.length > 1 ? `<button class="btn small" data-act="pg" data-d="-1" aria-label="Previous part" ${at ? "" : "disabled"}>‹</button>${at + 1}/${pages.length}<button class="btn small" data-act="pg" data-d="1" aria-label="Next part" ${at < pages.length - 1 ? "" : "disabled"}>›</button>` : "";
    };
    pager = (d) => { at = Math.min(Math.max(at + d, 0), pages.length - 1); draw(); };
    relayout = () => {
      if (!box.clientHeight) return;
      foot.querySelector(".pager").innerHTML = `<button class="btn small">‹</button>1/2<button class="btn small">›</button>`;
      pages = paginate(box, blocks); at = Math.min(at, pages.length - 1); draw();
    };
    relayout();
    const nx = foot.querySelector('[data-act="next"]');
    if (nx) nx.focus({ preventScroll: true });
  }
  let pager = null;

  function next() {
    const n = S.items.length;
    for (let k = 1; k <= n; k++) { const i = (S.at + k) % n; if (!S.items[i].status) { S.at = i; return practice(); } }
    S.over = true;
    results();
  }
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  function tick() {
    const el = $("clock");
    if (!el || !S || S.over || S.timer === "off") return;
    if (S.timer === "up") { el.innerHTML = `<b>${fmt((Date.now() - S.t0) / 1000)}</b>`; return; }
    const it = cur(), spent = it.secs + (it.status || it.reveal ? 0 : (Date.now() - it.since) / 1000), rem = Math.max(0, Number(S.timer) - spent);
    el.innerHTML = `<b>${fmt(Math.ceil(rem))}</b>`;
    el.classList.toggle("low", rem <= 10);
    if (!rem && !it.status && !it.reveal) { it.timeout = true; it.resp = null; settle("no"); }
  }
  setInterval(tick, 500);
  const leaveQ = () => { const it = cur(); if (!it.status) { it.draft = readAnswer(); it.secs += (Date.now() - (it.since || Date.now())) / 1000; } };

  /* ---------- results ---------- */
  function results() {
    const done = S.items.filter((x) => x.status), ok = done.filter((x) => x.status === "ok").length;
    if (!done.length) { const sc = S.scope; S = null; location.hash = sc.c ? "#/c/" + sc.c : "#/"; return; }
    const by = {};
    done.forEach((x) => { const k = x.c + "/" + x.t; (by[k] = by[k] || { c: x.c, t: x.t, n: 0, ok: 0 }).n++; if (x.status === "ok") by[k].ok++; });
    const rows = Object.values(by).sort((a, b) => a.ok / a.n - b.ok / b.n || b.n - a.n).slice(0, 8), missed = done.length - ok;
    const stage = S.scope.stage || MQ.course(S.scope.c).stage;
    crumbs(S.scope.c ? [[MQ.course(S.scope.c).title, "#/c/" + S.scope.c], ["Results"]] : [["Results"]]);
    document.title = "Results | Math Quiz";
    show(`<div class="view results">
      <div class="about"><div class="big">${ok}/${done.length}</div><p>${missed === 0 ? "Every answer right." : missed === 1 ? "One to look at again." : `${missed} to look at again.`} ${S.timer === "off" ? "" : "Time: " + fmt(done.reduce((s, x) => s + x.secs, 0)) + "."}</p>
        <div class="qchips" aria-label="Review questions">${S.items.map((x, i) => (x.status ? `<button class="${x.status}" data-act="review" data-i="${i}" aria-label="Review question ${i + 1}, ${x.status === "ok" ? "correct" : "missed"}">${i + 1}</button>` : "")).join("")}</div>
        <div class="acts"><button class="btn main" data-act="again">New questions</button>${missed ? `<button class="btn" data-act="retry-missed">Retry missed</button>` : ""}<a class="btn" href="${S.scope.c ? "#/c/" + S.scope.c : "#/"}">${S.scope.c ? "All topics" : "All classes"}</a></div></div>
      <div class="tbl">${rows.map((x) => `<div class="row"><span>${MQ.course(x.c).topics.find((t) => t.id === x.t).title}</span>${meter(x.ok / x.n)}<span class="n">${x.ok}/${x.n}</span><a class="btn small" href="#/c/${x.c}/guide/${x.t}">Guide</a></div>`).join("")}</div></div>`, stage);
  }

  /* ---------- search ---------- */
  /* lower case, no accents, words separated by single spaces, so that matching can start at a word */
  const plain = (s) => " " + s.replace(/\be\s*&\s*m\b/gi, "em").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const entry = (h, t, s, words, extra = "") => ({ h, t, s, title: plain(t), words: plain(words), extra: plain(extra) });
  const makeIndex = () => MQ.SCIENCES.flatMap((sc) => [
    entry("#/science/" + sc.id, sc.title, "Science", "science"),
    ...sc.subjects.flatMap((s) => [
      entry(`#/science/${sc.id}/${s.id}`, s.title, `${sc.title}, ${many(count(s), "page")}`, s.words + " " + sc.title, s.blurb),
      ...s.groups.filter((g) => g.title).map((g) => entry(`#/science/${sc.id}/${s.id}/${g.id}`, g.title, `${s.title}, ${many(g.pages.length, "page")}`, s.title)),
    ]),
  ]).concat(MQ.CATALOG.flatMap((c) => [
    entry("#/c/" + c.id, c.title, MQ.STAGES.find((s) => s.id === c.stage).title, c.blurb),
    ...c.topics.map((t) => ({ ...entry(`#/c/${c.id}/guide/${t.id}`, t.title, c.title, c.title), extra: plain(((MQ.VID[c.id] || {})[t.id] || []).map((v) => v.title + " " + v.by).join(" ")) })),
    ...sci(c.id).map((x) => entry(`#/c/${c.id}/science/${x.id}`, x.title, `${field(x)} in ${c.title}`, `${field(x)} ${x.tags} in science`, `${MQ.FIELDS[x.field][1]} ${x.sum.replace(/\$[^$]*\$/g, " ")} ${c.title}`)),
  ]));
  const termIndex = () => ["words", "people"].flatMap((kind) => MQ.termList(kind).map((x) => {
    const l = /[a-z]/.test(x.k[0]) ? x.k[0] : "a";
    return { ...entry(`#/${kind}/${l}/${slug(x)}`, "", x.p ? `Person, ${esc(x.p.dates)}` : "Definition", x.senses.flatMap((s) => s.forms).join(" ").replace(/\$/g, "")), t: x.p ? esc(x.name) : md(x.name), title: plain(x.name.replace(/\$/g, "")), term: true };
  }));
  const rank = (x, w) => (x.title.startsWith(" " + w) ? 5 : x.title.includes(" " + w) ? 4 : x.words.includes(" " + w) ? 2 : x.extra.includes(" " + w) ? 1 : 0);
  let INDEX = makeIndex(), TERMS = [], hits = [], shown = [0];
  function search() {
    const words = plain($("searchInput").value).split(" ").filter(Boolean);
    const score = (x, loose) => {
      let sum = 0;
      for (const w of words) {
        const r = rank(x, w) || (w.length > 4 && rank(x, w.slice(0, -1)) * 0.9) || (loose && w.length > 3 && x.title.includes(w) ? 1 : 0);
        if (!r) return 0;
        sum += r;
      }
      return sum;
    };
    /* a term whose whole name was typed comes first; other definitions come after pages that match as well */
    const typed = " " + words.join(" "), full = (x) => (x.term ? (x.title === typed ? 9 : -0.5) : 0);
    const find = (loose) => INDEX.concat(TERMS).map((x) => [x, score(x, loose && !x.term)]).filter((x) => x[1] > 0).map(([x, s]) => [x, s + full(x)]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    hits = words.length ? find(false) : [];
    if (words.length && !hits.length) hits = find(true);
    shown = [0];
    drawHits();
  }
  /* as many results as fit on the screen, with buttons for the rest */
  function drawHits() {
    const box = $("searchResults"), from = shown[shown.length - 1];
    box.innerHTML = hits.length || !plain($("searchInput").value).trim() ? "" : `<p class="tip">Nothing matches. Try a broader word, like “integral” or “physics”.</p>`;
    const room = Math.min(520, innerHeight - box.getBoundingClientRect().top - 90);
    let n = from;
    for (; n < hits.length; n++) {
      box.insertAdjacentHTML("beforeend", `<a href="${hits[n].h}" class="${n === from ? "first" : ""}">${hits[n].t}<span>${hits[n].s}</span></a>`);
      if (box.offsetHeight > room && n > from) { box.lastChild.remove(); break; }
    }
    const more = $("searchMore");
    more.hidden = n - from >= hits.length;
    more.innerHTML = `<span>${from + 1} to ${n} of ${hits.length}</span><button class="btn small" data-act="hits" data-d="-1" ${from ? "" : "disabled"}>Back</button><button class="btn small" data-act="hits" data-d="1" data-n="${n}" ${n < hits.length ? "" : "disabled"}>More</button>`;
  }
  /* a channel or video name finds the topics that use it */
  let full = false;
  const openSearch = () => {
    $("searchInput").value = "";
    $("search").showModal();
    search();
    if (!TERMS.length) loadWords().then(() => { if (!wordsIn) return; TERMS = termIndex(); if ($("search").open && plain($("searchInput").value).trim()) search(); });
    if (!full) Promise.all([loadSci(), loadVideos()]).then(() => { full = Object.keys(MQ.SCI).length === MQ.CATALOG.length; INDEX = makeIndex(); if ($("search").open && plain($("searchInput").value).trim()) search(); });
  };

  /* ---------- events ---------- */
  const ACT = {
    stage: (d) => { trail = []; store.stage = d.id; save(); home(); view.querySelector('[aria-selected="true"]').focus(); },
    mix: (d) => start({ stage: d.id }),
    start: (d) => start({ c: d.c, t: d.t }),
    set: (d, b) => { store[d.k] = d.v; save(); b.parentNode.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); },
    about: (d) => { $("sheet").innerHTML = `<div class="about"><h1>${MQ.course(d.id).title}</h1>${aboutHtml(MQ.course(d.id))}</div><button class="btn" data-act="close">Close</button>`; $("sheet").showModal(); },
    close: () => $("sheet").close(),
    play: (d) => {
      const at = Number(d.at);
      $("sheet").className = "player";
      $("sheet").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${d.v}?autoplay=1&rel=0${at ? "&start=" + at : ""}" title="${attr(d.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="acts"><a class="btn" href="https://www.youtube.com/watch?v=${d.v}${at ? "&t=" + at + "s" : ""}" target="_blank" rel="noopener">Open on YouTube</a><button class="btn main" data-act="close">Close</button></div>`;
      $("sheet").showModal();
    },
    hits: (d) => { if (d.d > 0) shown.push(Number(d.n)); else shown.pop(); drawHits(); ($("searchMore").querySelector(`[data-d="${d.d}"]:not(:disabled)`) || $("searchMore").querySelector("button:not(:disabled)")).focus(); },
    retry: () => route(),
    gsec: (d) => guide.sec(Number(d.i)), gprev: () => guide.go(-1), gnext: () => guide.go(1),
    goto: (d) => { leaveQ(); S.at = Number(d.i); practice(); },
    end: () => { leaveQ(); S.over = true; results(); },
    hint: () => { cur().hinted = true; note(md(hintOf(cur().q))); },
    giveup: () => { cur().gave = true; cur().resp = null; settle("no"); },
    check, next: () => (S.reviewing ? (S.reviewing = false, S.over = true, results()) : next()),
    self: (d) => settle(d.v),
    flip: (d) => { view.querySelector(".desk").dataset.show = d.v; if (relayout) relayout(); },
    pg: (d) => pager(Number(d.d)),
    pick: (d, b) => {
      const it = cur(), i = Number(d.i), k = MQ.kind(it.q);
      if (k === "mc") it.draft = i;
      else { const a = it.draft || []; it.draft = a.includes(i) ? a.filter((x) => x !== i) : [...a, i]; }
      view.querySelectorAll(".opt").forEach((o) => {
        const v = Number(o.dataset.i), on = k === "mc" ? v === it.draft : it.draft.includes(v);
        o.setAttribute("aria-pressed", on);
        if (k === "order") o.firstChild.textContent = on ? it.draft.indexOf(v) + 1 : "·";
      });
      b.focus();
    },
    key: (d) => { const x = lastInput; if (!x) return; const s = x.selectionStart, e = x.selectionEnd; x.value = x.value.slice(0, s) + d.v + x.value.slice(e); x.focus(); x.setSelectionRange(s + d.v.length, s + d.v.length); preview(); },
    review: (d) => { S.over = false; S.reviewing = true; S.at = Number(d.i); practice(); },
    again: () => start(S.scope),
    "retry-missed": () => {
      /* same question types, with fresh numbers where they are randomized */
      const items = S.items.filter((x) => x.status === "no").map((x) => ({ c: x.c, t: x.t, def: x.def, q: MQ.make(x.def, seed()), status: null, secs: 0 }));
      begin(S.scope, items);
    },
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b && !b.disabled) { ACT[b.dataset.act](b.dataset, b); return; }
    if (e.target.tagName === "DIALOG") e.target.close();
    if (e.target.closest("dialog a[href^='#']")) e.target.closest("dialog").close();
  });
  view.addEventListener("focusin", (e) => { if (e.target.matches("input.in")) { lastInput = e.target; preview(); } });
  view.addEventListener("input", (e) => { if (e.target.matches("input.in")) { preview(); const n = $("note"); if (n && !cur().hinted) n.hidden = true; } });
  $("sheet").addEventListener("close", () => { $("sheet").innerHTML = ""; $("sheet").className = ""; });
  $("searchInput").addEventListener("input", search);
  $("searchInput").addEventListener("keydown", (e) => { const f = $("searchResults").querySelector("a"); if (e.key === "Enter" && f) f.click(); });
  $("searchBtn").addEventListener("click", openSearch);
  $("themeBtn").addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    store.theme = document.documentElement.dataset.theme = dark ? "light" : "dark";
    save();
  });
  document.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]") || e.altKey) return;
    const typing = e.target.matches("input");
    if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) { e.preventDefault(); return openSearch(); }
    if (e.ctrlKey || e.metaKey) return;
    const inGuide = /\/(guide|science|words|people)(\/|$)/.test(location.hash), inQ = location.hash === "#/practice" && S && !S.over;
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d && !typing) { if (inGuide && guide && guide.go) guide.go(d); else if (inQ && pager && (cur().status || cur().reveal)) pager(d); }
    if (!inQ || cur().status || cur().reveal) return;
    if (e.key === "Enter" && (typing || e.target.matches(".opt, main, body"))) { e.preventDefault(); check(); }
    const n = "12345678".indexOf(e.key) >= 0 ? Number(e.key) - 1 : "abcdefgh".indexOf(e.key.toLowerCase()), o = view.querySelectorAll(".opt");
    if (!typing && e.key.length === 1 && n >= 0 && o[n]) o[n].click();
  });

  /* ---------- swipes (touchpad, mouse wheel, touch screen) ----------
     Down / up: next / previous page in the side list; on a class or subject page, the next / previous class or subject.
     Left / right: next / previous part of a page, tab of a home page, or next class or subject; otherwise back a level.
     After swiping back a level, the opposite swipe returns to where you were, for as many levels as you went back. */
  let trail = [], bySwipe = false;
  const hop = (h) => { if (h) location.replace(h); return !!h; };
  const levelUp = () => {
    const p = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    if (p[0] === "c") return p[2] === "guide" || (p[2] === "science" && !p[3]) ? "#/c/" + p[1] : p[2] === "science" ? `#/c/${p[1]}/science` : "#/";
    if (p[0] === "words" || p[0] === "people") return "#/";
    if (p[0] === "science" && p[2]) return p[5] ? "#/" + p.slice(0, 4).join("/") : "#/science/" + p[1];
    return "";
  };
  let slideTo = "";
  function swipe(axis, d) {
    if (document.querySelector("dialog[open]")) return;
    if (axis === "y") { slideTo = d > 0 ? "up" : "down"; if (!guide || !guide.down || !guide.down(d)) slideTo = ""; else if (location.hash === lastHash) slide(); return; }
    slideTo = d > 0 ? "left" : "right";
    const here = location.hash || "#/", back = trail[trail.length - 1];
    if (d > 0 && back && back.at === here) { trail.pop(); bySwipe = true; location.hash = back.from; return; }
    if (guide && guide.across && guide.across(d)) { trail = []; if (location.hash === lastHash) slide(); return; }
    const h = d < 0 && levelUp();
    if (h) { trail.push({ at: h, from: here }); bySwipe = true; location.hash = h; } else slideTo = "";
  }
  /* a short slide in the direction of the swipe */
  function slide() {
    const el = view.querySelector(slideTo === "left" || slideTo === "right" ? ".read, .terms" : ".sheet, .links, .terms") || view.firstElementChild;
    if (el && slideTo && !matchMedia("(prefers-reduced-motion: reduce)").matches) el.animate([{ opacity: 0.2, transform: { up: "translateY(28px)", down: "translateY(-28px)", left: "translateX(28px)", right: "translateX(-28px)" }[slideTo] }, { opacity: 1, transform: "none" }], { duration: 170, easing: "ease-out" });
    slideTo = "";
  }
  /* One swipe is one step: after a step, ignore the rest of the gesture and its glide, until it pauses or clearly speeds up again. */
  let gx = 0, gy = 0, lastT = 0, stepT = -1e9, lastD = 0, held = false;
  window.addEventListener("wheel", (e) => {
    if (e.ctrlKey || document.querySelector("dialog[open]")) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 400 : 1, sx = e.shiftKey && !e.deltaX;
    const dx = (sx ? e.deltaY : e.deltaX) * unit, dy = sx ? 0 : e.deltaY * unit, d = Math.abs(dx) > Math.abs(dy) ? dx : dy, t = e.timeStamp;
    const paused = t - lastT > 160, again = t - stepT > 420 && ((Math.abs(d) > 30 && Math.abs(d) > Math.abs(lastD) * 1.6) || (Math.abs(d) >= 100 && d === lastD));
    if (paused || (held && again)) { gx = gy = 0; held = false; }
    lastT = t; lastD = d;
    if (held) return;
    gx += dx; gy += dy;
    const x = Math.abs(gx) > Math.abs(gy);
    if (Math.abs(x ? gx : gy) < 50) return;
    held = true; stepT = t;
    swipe(x ? "x" : "y", Math.sign(x ? gx : gy));
  }, { passive: false });
  let touch = null;
  view.addEventListener("touchstart", (e) => { touch = e.touches.length === 1 && !e.target.closest("input") ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  view.addEventListener("touchend", (e) => {
    if (!touch) return;
    const dx = touch[0] - e.changedTouches[0].clientX, dy = touch[1] - e.changedTouches[0].clientY, x = Math.abs(dx) > Math.abs(dy);
    touch = null;
    if (Math.abs(x ? dx : dy) > 50 && Math.max(Math.abs(dx), Math.abs(dy)) > 1.4 * Math.min(Math.abs(dx), Math.abs(dy))) swipe(x ? "x" : "y", Math.sign(x ? dx : dy));
  }, { passive: true });

  let rt = 0;
  const again = () => { clearTimeout(rt); rt = setTimeout(() => { if (relayout) relayout(); }, 60); };
  window.addEventListener("resize", again);
  if (document.fonts) { document.fonts.ready.then(again); document.fonts.addEventListener("loadingdone", again); }

  function route() {
    const p = location.hash.replace(/^#\/?/, "").split("/");
    guide = null; pager = null;
    if (p[0] === "c" && p[2] === "guide") guidePage(p[1], p[3]);
    else if (p[0] === "c" && p[2] === "science") sciencePage(p[1], p[3]);
    else if (p[0] === "c") coursePage(p[1]);
    else if (p[0] === "science") p[2] ? subjectPage(p[1], p[2], p[3], p[4], p[5]) : scienceHome(p[1]);
    else if (p[0] === "words" || p[0] === "people") indexPage(p[0], p[1], p[2]);
    else if (p[0] === "practice") practice();
    else home();
  }
  let prev = location.hash;
  window.addEventListener("hashchange", () => { if (!bySwipe) trail = []; bySwipe = false; if (prev === "#/practice" && S && !S.over && view.querySelector(".practice")) leaveQ(); prev = location.hash; route(); if (!wordsIn) quiet(); view.focus({ preventScroll: true }); if (location.hash === "#/practice" && lastInput && lastInput.isConnected) lastInput.focus(); });
  route();
  /* after the page has settled */
  const quiet = () => setTimeout(() => MQ.idle(loadWords), 300);
  if (document.readyState === "complete") quiet(); else window.addEventListener("load", quiet);
})();
