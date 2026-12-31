/* Idioms — chengyu, everyday metaphors, proverbs and two-part sayings, most common first.
   Order: corpus frequency rank from the HSK word data where the expression is listed there,
   otherwise the compiler's estimate (1 = hear it weekly … 5 = literary), slotted between ranks. */
(function () {
  const { h, icon } = HY;
  const TYPES = [
    ["all", "All", ""],
    ["chengyu", "成语", "Chengyu"],
    ["guanyongyu", "惯用语", "Metaphors"],
    ["yanyu", "谚语", "Proverbs"],
    ["xiehouyu", "歇后语", "Two-part"],
  ];
  const TYPE_NAME = { chengyu: "成语 · four-character idiom", guanyongyu: "惯用语 · everyday metaphor", yanyu: "谚语 · proverb", xiehouyu: "歇后语 · two-part saying" };
  const EST_RANK = [12000, 25000, 45000, 80000, 150000];
  let type = "all", query = "", sel = 0, page = 0, testMode = false, revealed = false;

  let cache = null, cacheSrc = null, cacheLen = -1;
  function all() {
    const src = window.HY_IDIOMS || [];
    if (cache && cacheSrc === src && cacheLen === src.length) return cache;
    cacheSrc = src;
    cacheLen = src.length;
    const seen = new Set();
    cache = src
      .filter((x) => x && x.zh && !seen.has(x.zh) && seen.add(x.zh))
      .map((x, i) => {
        const wd = HY.wordMap.get(x.zh);
        const corpus = wd && wd.freq && wd.freq < 1e6 ? wd.freq : null;
        const key = corpus || EST_RANK[Math.min(5, Math.max(1, x.est || 3)) - 1] + i; // i keeps the compiler's order within a tier
        return { ...x, corpus, key, inDict: !!wd };
      })
      .sort((a, b) => a.key - b.key)
      .map((x, i) => ({ ...x, rank: i + 1 }));
    return cache;
  }
  const bars = (x) => {
    const k = x.key;
    const n = k < 10000 ? 5 : k < 20000 ? 4 : k < 40000 ? 3 : k < 80000 ? 2 : 1;
    return h("span", { class: "id-bars", title: x.corpus ? `corpus frequency rank ${x.corpus.toLocaleString()}` : "estimated frequency" },
      [1, 2, 3, 4, 5].map((i) => h("i", { class: i <= n ? "on" : "" })));
  };
  const split = (x) => (x.type === "xiehouyu" ? x.zh.split(/——|—/) : [x.zh]);
  const plainPy = (x) => x.py.replace(/\s*——\s*/g, " — ");
  // tone-coloured characters when the pinyin lines up one syllable per character
  const han = (x) => {
    const chars = [...x.zh].filter(HY.isHan);
    const syl = x.py.split(/\s+/).filter((s) => /[a-zü]/i.test(s));
    return x.type !== "xiehouyu" && chars.length === syl.length && chars.length === [...x.zh].length ? HY.hanHTML(x.zh, x.py) : HY.esc(x.zh);
  };

  function filtered() {
    const q = query.trim().toLowerCase();
    const bare = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
    const qb = bare(q);
    return all().filter((x) => (type === "all" || x.type === type) &&
      (!q || x.zh.includes(q) || (qb && bare(x.py).includes(qb)) || `${x.en} ${x.lit || ""}`.toLowerCase().includes(q)));
  }

  HY.views.idioms = {
    render(root) {
      const list = filtered();
      sel = Math.min(sel, Math.max(0, list.length - 1));
      const listEl = h("div", { class: "id-list" });
      const pager = h("div", { class: "pager" });
      const panel = h("section", { class: "id-panel" });
      const search = h("input", { type: "search", placeholder: "成语, pinyin or English", value: query, oninput: (e) => { query = e.target.value; sel = 0; page = 0; draw(); drawPanel(); } });
      const counts = Object.fromEntries(TYPES.map(([k]) => [k, k === "all" ? all().length : all().filter((x) => x.type === k).length]));
      root.append(
        h("header", { class: "page-head compact" },
          h("div", { class: "title-block" }, h("span", { class: "eyebrow" }, "喻 · idioms & figures of speech"), h("h1", {}, "Figures of speech")),
          h("div", { class: "words-tools" },
            h("div", { class: "seg-ctl small" }, TYPES.map(([k, zh, en]) =>
              h("button", { type: "button", class: k === type ? "on" : "", title: en, onclick: () => { type = k; sel = 0; page = 0; HY.render(); } }, k === "all" ? `All ${counts.all}` : h("span", {}, h("b", {}, zh), ` ${en}`)))),
            search,
            h("button", { class: `pill-toggle ${testMode ? "on" : ""}`, type: "button", title: "Hide the meaning until you reveal it (Space)", onclick: (e) => { testMode = !testMode; revealed = false; e.currentTarget.classList.toggle("on", testMode); drawPanel(); } }, "考 Test me"))),
        h("div", { class: "id-body" }, h("div", { class: "id-col" }, listEl, pager), panel));

      let per = 8;
      function draw() {
        const items = filtered();
        per = Math.max(4, Math.floor((listEl.clientHeight + 6) / 54));
        const pages = Math.max(1, Math.ceil(items.length / per));
        page = Math.min(Math.max(0, page), pages - 1);
        listEl.replaceChildren(...items.slice(page * per, (page + 1) * per).map((x, j) => {
          const i = page * per + j;
          return h("button", { class: `id-row ${i === sel ? "on" : ""}`, type: "button", onclick: () => { sel = i; revealed = false; draw(); drawPanel(); } },
            h("span", { class: "id-rank" }, String(x.rank)),
            h("b", {}, split(x)[0]),
            h("span", { class: "id-short" }, testMode && i === sel && !revealed ? "…" : x.en),
            bars(x));
        }));
        if (!items.length) listEl.append(h("div", { class: "empty" }, window.HY_IDIOMS ? "Nothing matches." : "Idiom lists are missing."));
        pager.replaceChildren(
          h("button", { class: "icon-btn", type: "button", disabled: page === 0, "aria-label": "Previous page", onclick: () => { page--; draw(); } }, icon("left")),
          h("span", {}, `${page + 1} / ${pages}`),
          h("button", { class: "icon-btn", type: "button", disabled: page >= pages - 1, "aria-label": "Next page", onclick: () => { page++; draw(); } }, icon("right")));
      }
      function drawPanel() {
        const x = filtered()[sel];
        if (!x) return panel.replaceChildren(h("div", { class: "empty" }, "Pick an expression."));
        const parts = split(x);
        const hide = testMode && !revealed;
        const meaning = h("div", { class: `id-meaning ${hide ? "hidden" : ""}`, onclick: () => { if (hide) { revealed = true; drawPanel(); draw(); } } },
          h("p", { class: "id-en" }, x.en),
          x.lit ? h("p", { class: "id-lit" }, h("span", {}, "Literally "), `“${x.lit}”`) : null,
          x.use ? h("p", { class: "id-use" }, x.use) : null,
          x.story ? h("p", { class: "id-story" }, h("span", { class: "eyebrow" }, "典故 · origin"), x.story) : null,
          hide ? h("span", { class: "id-cover" }, "Guess the meaning, then click or press Space") : null);
        panel.replaceChildren(
          h("div", { class: "id-meta" },
            h("span", { class: "pill" }, TYPE_NAME[x.type] || x.type),
            h("span", { class: "muted" }, `#${x.rank} · ${x.corpus ? `corpus rank ${x.corpus.toLocaleString()}` : "estimated frequency"}`),
            bars(x)),
          h("div", { class: `id-zh ${x.type === "xiehouyu" ? "xhy" : ""} ${[...x.zh].length > 7 ? "long" : ""}` },
            x.type === "xiehouyu"
              ? [h("span", { "data-say": parts[0] }, parts[0]), h("span", { class: "id-dash" }, "——"), h("span", { class: `id-punch ${hide ? "hidden" : ""}`, "data-say": parts.slice(1).join("") }, parts.slice(1).join(""))]
              : h("span", { "data-say": x.zh, html: han(x) })),
          h("div", { class: "id-py" }, h("span", {}, hide && x.type === "xiehouyu" ? plainPy(x).split(" — ")[0] + " — …" : plainPy(x)), HY.speaker(x.zh.replace(/[（(].*?[)）]/g, "").replace(/——/g, "，"))),
          meaning,
          x.ex ? h("div", { class: "id-ex" }, h("p", { class: "id-ex-zh" }, x.ex[0], " ", HY.speaker(x.ex[0])), h("p", { class: `muted ${hide ? "blur" : ""}` }, x.ex[1])) : null,
          h("div", { class: "id-actions" },
            h("button", { class: "icon-btn", type: "button", "aria-label": "Previous", title: "Previous (↑)", onclick: () => move(-1) }, icon("left")),
            h("button", { class: "btn ghost", type: "button", onclick: () => HY.speakCheck(x.zh.replace(/[（(].*?[)）]/g, "").replace(/——/g, ""), x.type === "xiehouyu" ? "" : x.py.replace(/\s+/g, " "), x.en) }, icon("mic"), " Say it"),
            x.inDict && !HY.card(x.zh)
              ? h("button", { class: "btn ghost", type: "button", onclick: (e) => { HY.addCard(x.zh); HY.updateBadges(); e.currentTarget.replaceWith(h("small", { class: "muted" }, "added to review")); } }, "+ Review")
              : x.inDict ? h("small", { class: "muted" }, "in your review deck") : null,
            h("button", { class: "icon-btn", type: "button", "aria-label": "Next", title: "Next (↓)", onclick: () => move(1) }, icon("right"))));
        HY.speakify(panel.querySelector(".id-ex-zh"));
      }
      function move(d) {
        const n = filtered().length;
        if (!n) return;
        sel = Math.max(0, Math.min(n - 1, sel + d));
        revealed = false;
        if (sel < page * per || sel >= (page + 1) * per) page = Math.floor(sel / per);
        draw();
        drawPanel();
      }
      HY.views.idioms._keys = (e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "j") return move(1), true;
        if (e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "k") return move(-1), true;
        if (e.key === " " && testMode && !revealed) return (revealed = true), drawPanel(), draw(), true;
        if (e.key === "l" || e.key === "L") { const x = filtered()[sel]; x && HY.say(x.zh.replace(/[（(].*?[)）]/g, "").replace(/——/g, "，")); return true; }
        return false;
      };
      requestAnimationFrame(() => { if (sel >= 0) page = Math.floor(sel / Math.max(4, Math.floor((listEl.clientHeight + 6) / 54))); draw(); drawPanel(); });
    },
    keys(e) { return HY.views.idioms._keys ? HY.views.idioms._keys(e) : false; },
  };
})();
