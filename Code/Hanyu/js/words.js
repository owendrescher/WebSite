/* Words — the HSK 3.0 lexicon, paged to the screen instead of scrolled. */
(function () {
  const { h, icon } = HY;
  let level = 1, query = "", page = 0, sort = "freq", list = [], grid, pager, ro, perPage = 24;

  function filter() {
    const q = query.trim().toLowerCase();
    const qp = HY.plain(q).replace(/[\s']/g, "");
    let src = level === "deck" ? Object.keys(HY.state.cards).map(HY.word).filter(Boolean) : HY.words.filter((x) => level === "all" || x.lvl === level);
    if (q) {
      src = src.filter((x) =>
        HY.isHan(q) ? x.w.includes(q) : HY.plain(x.py).replace(/\s/g, "").startsWith(qp) || x.en.toLowerCase().includes(q));
    }
    list = src.slice().sort(sort === "freq" ? (a, b) => (a.freq || 1e9) - (b.freq || 1e9) : (a, b) => HY.plain(a.py).localeCompare(HY.plain(b.py)));
  }

  function measure() {
    const r = grid.getBoundingClientRect();
    const cols = Math.max(2, Math.floor((r.width + 10) / 176));
    const rows = Math.max(2, Math.floor((r.height + 10) / 104));
    perPage = cols * rows;
    grid.style.setProperty("--cols", cols);
    grid.style.setProperty("--rows", rows);
  }

  function draw() {
    const pages = Math.max(1, Math.ceil(list.length / perPage));
    page = Math.min(page, pages - 1);
    const slice = list.slice(page * perPage, (page + 1) * perPage);
    grid.replaceChildren(...slice.map((x) => {
      const c = HY.card(x.w);
      return h("button", { class: `wcard ${c ? (c.ivl >= 1 ? "known" : "learning") : ""}`, type: "button", onclick: () => HY.showWord(x.w) },
        h("b", { html: HY.hanHTML(x.w, x.py) }),
        h("span", { class: "wc-py", html: HY.pyHTML(x.py) }),
        h("small", {}, x.en.split(" · ")[0]),
        level === "all" || level === "deck" ? h("i", { class: "wc-lvl" }, x.lvl ? x.lvl === 7 ? "7–9" : x.lvl : "·") : null);
    }));
    if (!slice.length) grid.append(h("div", { class: "empty" }, level === "deck" ? "Your review deck is empty." : "No words match."));
    pager.replaceChildren(
      h("button", { class: "icon-btn", type: "button", disabled: page === 0, onclick: () => go(-1), "aria-label": "Previous page" }, icon("left")),
      h("span", {}, `${(page * perPage + 1).toLocaleString()}–${Math.min(list.length, (page + 1) * perPage).toLocaleString()} of ${list.length.toLocaleString()}`),
      h("button", { class: "icon-btn", type: "button", disabled: page >= pages - 1, onclick: () => go(1), "aria-label": "Next page" }, icon("right")));
    const bulk = HY.$("#bulk-add");
    if (bulk) bulk.hidden = level === "deck" || !slice.some((x) => !HY.card(x.w));
  }
  function go(d) {
    page += d;
    draw();
  }

  HY.views.words = {
    render(root) {
      grid = h("div", { class: "wgrid" });
      pager = h("div", { class: "pager" });
      const levels = [1, 2, 3, 4, 5, 6, 7];
      const chips = h("div", { class: "seg-ctl" },
        levels.map((l) => h("button", { type: "button", "data-l": l, class: level === l ? "on" : "", title: `${HY.words.filter((x) => x.lvl === l).length} words` }, l === 7 ? "7–9" : String(l))),
        h("button", { type: "button", "data-l": "all", class: level === "all" ? "on" : "" }, "All"),
        h("button", { type: "button", "data-l": "deck", class: level === "deck" ? "on" : "" }, "My deck"));
      chips.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        level = isNaN(+b.dataset.l) ? b.dataset.l : +b.dataset.l;
        HY.$$("button", chips).forEach((x) => x.classList.toggle("on", x === b));
        page = 0;
        filter();
        draw();
      });
      root.append(
        h("header", { class: "page-head compact" },
          h("div", { class: "title-block" }, h("span", { class: "eyebrow" }, "词汇 · HSK 3.0 vocabulary"), h("h1", {}, "11,000 words, most frequent first")),
          h("div", { class: "words-tools" },
            h("span", { class: "muted small-label" }, "HSK"), chips,
            h("label", { class: "search" }, icon("search"),
              h("input", { type: "search", placeholder: "汉字, pinyin or English", value: query, oninput: (e) => { query = e.target.value; page = 0; filter(); draw(); } })),
            h("select", { "aria-label": "Sort", onchange: (e) => { sort = e.target.value; filter(); draw(); } },
              h("option", { value: "freq", selected: sort === "freq" }, "By frequency"), h("option", { value: "py", selected: sort === "py" }, "By pinyin")))),
        grid,
        h("footer", { class: "words-foot" },
          h("span", { class: "legend" }, h("i", { class: "dot learning" }), "learning ", h("i", { class: "dot known" }), "learned"),
          pager,
          h("button", { id: "bulk-add", class: "btn ghost", type: "button", onclick: () => {
            const slice = list.slice(page * perPage, (page + 1) * perPage).filter((x) => !HY.card(x.w));
            slice.forEach((x) => HY.addCard(x.w));
            HY.toast(`Added ${slice.length} words to review`);
            HY.updateBadges();
            draw();
          } }, icon("plus"), " Add this page to review")));
      filter();
      ro = new ResizeObserver(() => { const before = perPage; measure(); if (before !== perPage || !grid.children.length) draw(); });
      ro.observe(grid);
    },
    keys(e) {
      if (e.key === "ArrowRight" && (page + 1) * perPage < list.length) return go(1), true;
      if (e.key === "ArrowLeft" && page > 0) return go(-1), true;
    },
    leave() { ro && ro.disconnect(); },
  };
})();
