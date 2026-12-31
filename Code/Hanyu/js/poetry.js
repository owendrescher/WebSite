/* Poetry — real poems, author cited, with a modern-Mandarin rendering (今译) and an English translation.
   Show only the original, or line it up against either translation or both. */
(function () {
  const { h, icon } = HY;
  const ERAS = [
    ["all", "All"],
    ["early", "先秦·汉魏"],
    ["唐", "唐 Tang"],
    ["宋", "宋 Song"],
    ["later", "元明清"],
    ["现代", "现代 Modern"],
  ];
  const MODES = [
    ["zh", "原文", "Mandarin only"],
    ["modern", "今译", "Modern Chinese"],
    ["en", "英译", "English"],
    ["both", "全部", "All"],
  ];
  const eraOf = (d) => (/唐/.test(d) ? "唐" : /宋/.test(d) ? "宋" : /元|明|清/.test(d) ? "later" : /现代|民国/.test(d) ? "现代" : "early");
  let era = "all", sel = null, mode = "zh", showPy = false, page = 0, run = 0;

  const P = () => window.HY_POEMS || [];
  const filtered = () => P().filter((p) => era === "all" || eraOf(p.dynasty) === era);

  // words of a line (dictionary + the poem's notes), carrying the poem's own pinyin for each character
  function lineWords(line, py, notes) {
    const syl = (py || "").split(/\s+/).filter(Boolean);
    let k = 0;
    return HY.reader.segment(line, notes).map((s) => {
      if (!s.g && !HY.isHan(s.t)) return { t: s.t };
      const n = [...s.t].filter(HY.isHan).length;
      const p = syl.slice(k, k + n);
      k += n;
      return { t: s.t, py: p, g: s.g ? { ...s.g, py: p.join(" ") || s.g.py } : { w: s.t, py: p.join(" "), en: "" } };
    });
  }

  function fit(el, max, min) {
    let size = max;
    el.style.fontSize = size + "px";
    while (size > min && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) el.style.fontSize = --size + "px";
  }

  HY.views.poetry = {
    render(root, id) {
      const list = filtered();
      if (id && P().some((p) => p.id === id)) sel = id;
      if (!sel || !P().some((p) => p.id === sel)) sel = (list[0] || P()[0] || {}).id;
      const listEl = h("div", { class: "po-list" });
      const pager = h("div", { class: "pager" });
      const stage = h("section", { class: "po-stage" });
      root.append(
        h("header", { class: "page-head compact" },
          h("div", { class: "title-block" }, h("span", { class: "eyebrow" }, "诗 · poetry"), h("h1", {}, "Real poems, in the original")),
          h("div", { class: "words-tools" },
            h("div", { class: "seg-ctl small" }, ERAS.map(([k, label]) => h("button", { type: "button", class: k === era ? "on" : "", onclick: () => { era = k; page = 0; const f = filtered(); if (f.length && !f.some((p) => p.id === sel)) sel = f[0].id; HY.render(); } }, label))))),
        h("div", { class: "po-body" }, h("div", { class: "po-col" }, listEl, pager), stage));

      let per = 8;
      function drawList() {
        const items = filtered();
        per = Math.max(4, Math.floor((listEl.clientHeight + 6) / 58));
        const pages = Math.max(1, Math.ceil(items.length / per));
        const si = items.findIndex((p) => p.id === sel);
        page = Math.min(Math.max(0, page), pages - 1);
        listEl.replaceChildren(...items.slice(page * per, (page + 1) * per).map((p) =>
          h("button", { class: `po-row ${p.id === sel ? "on" : ""}`, type: "button", onclick: () => { stop(); sel = p.id; drawList(); drawStage(); } },
            h("b", {}, p.title),
            h("span", {}, `${p.author} · ${p.dynasty}`),
            h("small", {}, p.titleEn || ""))));
        if (!items.length) listEl.append(h("div", { class: "empty" }, window.HY_POEMS ? "No poems in this period yet." : "Poems are missing."));
        pager.replaceChildren(
          h("button", { class: "icon-btn", type: "button", disabled: page === 0, "aria-label": "Previous page", onclick: () => { page--; drawList(); } }, icon("left")),
          h("span", {}, `${page + 1} / ${pages}`),
          h("button", { class: "icon-btn", type: "button", disabled: page >= pages - 1, "aria-label": "Next page", onclick: () => { page++; drawList(); } }, icon("right")));
        return si;
      }

      function drawStage() {
        const p = P().find((x) => x.id === sel);
        if (!p) return stage.replaceChildren(h("div", { class: "empty" }, "Pick a poem."));
        if (location.hash !== `#poetry/${p.id}`) history.replaceState(null, "", `#poetry/${p.id}`);
        const notes = new Map((p.notes || []).map((n) => [n[0], n]));
        const wantModern = mode === "modern" || mode === "both";
        const wantEn = mode === "en" || mode === "both";
        const original = (line, i) => h("span", { class: "po-clause", "data-li": i },
          lineWords(line[0], line[1], notes).map((w) => {
            if (!w.g) return w.t;
            const el = h("span", { class: `rw ${w.g.note ? "noted" : ""}`, onclick: (e) => { e.stopPropagation(); HY.reader.showGloss(el, w.g); } });
            if (showPy && w.py.length) el.innerHTML = [...w.t].map((c) => (HY.isHan(c) ? `<ruby>${HY.esc(c)}<rt>${HY.esc(w.py.shift() || "")}</rt></ruby>` : HY.esc(c))).join("");
            else el.textContent = w.t;
            return el;
          }));
        // longer poems read as couplets (two clauses a row), each beside its two translated lines
        const pair = p.lines.length > 6 && p.lines.every((l) => [...l[0]].length <= 12);
        const rows = [];
        for (let i = 0; i < p.lines.length; i += pair ? 2 : 1) rows.push(pair ? [i, i + 1].filter((k) => k < p.lines.length) : [i]);
        const tr = (arr, r) => r.map((k) => h("span", { class: "po-trl" }, (arr || [])[k] || ""));
        const text = h("div", { class: `po-text mode-${mode} ${showPy ? "with-py" : ""} cols-${1 + wantModern + wantEn} ${pair ? "paired" : ""}` },
          rows.map((r) => h("div", { class: "po-line", "data-from": r[0], "data-to": r[r.length - 1] },
            h("div", { class: "po-orig" }, r.map((k) => original(p.lines[k], k))),
            wantModern ? h("div", { class: "po-tr po-modern" }, tr(p.modern, r)) : null,
            wantEn ? h("div", { class: "po-tr po-en" }, tr(p.en, r)) : null)));
        const listenBtn = h("button", { class: "btn ghost", type: "button", onclick: () => (playing() ? stop() : listen()) }, icon("sound"), " Listen");
        stage.replaceChildren(
          h("div", { class: "po-head" },
            h("div", { class: "po-title" },
              h("h2", { "data-say": p.title }, p.title),
              h("span", { class: "po-title-en" }, p.titleEn || ""),
              h("p", { class: "po-cite" }, h("b", {}, p.author), ` ${p.authorEn || ""} · ${p.dynasty}${p.dates ? ` · ${p.dates}` : ""}${p.form ? ` · ${p.form}` : ""}`)),
            h("div", { class: "po-tools" },
              h("div", { class: "seg-ctl small" }, MODES.map(([k, zh, en]) => h("button", { type: "button", class: k === mode ? "on" : "", title: en, onclick: () => { mode = k; drawStage(); } }, h("b", {}, zh), ` ${en}`))),
              h("div", { class: "po-tools-row" },
                h("button", { class: `pill-toggle ${showPy ? "on" : ""}`, type: "button", onclick: () => { showPy = !showPy; drawStage(); } }, "拼音"),
                listenBtn))),
          text,
          h("div", { class: "po-foot" },
            p.about ? h("p", { class: "po-about" }, p.about) : null,
            (p.notes || []).length ? h("div", { class: "po-notes" }, p.notes.map((n) => h("button", { class: "po-note", type: "button", onclick: () => HY.say(n[0]) }, h("b", {}, n[0]), h("span", {}, n[1]), h("small", {}, n[2])))) : null));
        requestAnimationFrame(() => {
          fit(text, mode === "zh" ? (showPy ? 34 : 40) : 26, mode === "zh" ? 16 : 14);
          // a poem too long for the screen at a readable size scrolls inside its own box rather than shrinking further
          text.classList.toggle("scrolls", text.scrollHeight > text.clientHeight + 1);
        });

        function playing() { return listenBtn.classList.contains("on"); }
        async function listen() {
          const my = ++run;
          listenBtn.classList.add("on");
          listenBtn.replaceChildren(icon("pause"), " Stop");
          await HY.sayAsync(`${p.title}，${p.author}`, { rate: 0.8 });
          for (let i = 0; i < p.lines.length && my === run; i++) {
            text.querySelectorAll(".po-line").forEach((l) => {
              const on = +l.dataset.from <= i && i <= +l.dataset.to;
              l.classList.toggle("now", on);
              if (on && text.classList.contains("scrolls")) l.scrollIntoView({ block: "nearest", behavior: "smooth" });
            });
            await HY.sayAsync(p.lines[i][0], { rate: 0.72 });
            await new Promise((r) => setTimeout(r, 250));
          }
          if (my !== run) return;
          text.querySelectorAll(".po-line.now").forEach((l) => l.classList.remove("now"));
          listenBtn.classList.remove("on");
          listenBtn.replaceChildren(icon("sound"), " Listen");
        }
      }
      function stop() {
        run++;
        if (window.speechSynthesis) speechSynthesis.cancel();
        const b = HY.$(".po-tools .btn.on");
        if (b) { b.classList.remove("on"); b.replaceChildren(icon("sound"), " Listen"); }
        HY.$$(".po-line.now").forEach((l) => l.classList.remove("now"));
      }
      function move(d) {
        const items = filtered();
        const i = items.findIndex((p) => p.id === sel);
        const n = items[Math.max(0, Math.min(items.length - 1, i + d))];
        if (!n) return;
        stop();
        sel = n.id;
        page = Math.floor(items.indexOf(n) / per);
        drawList();
        drawStage();
      }
      HY.views.poetry._keys = (e) => {
        if (e.key === "ArrowDown" || e.key === "j") return move(1), true;
        if (e.key === "ArrowUp" || e.key === "k") return move(-1), true;
        const m = { 1: "zh", 2: "modern", 3: "en", 4: "both" }[e.key];
        if (m) return (mode = m), drawStage(), true;
        if (e.key === "p" || e.key === "P") return (showPy = !showPy), drawStage(), true;
        if (e.key === " ") { const b = HY.$(".po-tools .btn.ghost"); b && b.click(); return true; }
        return false;
      };
      HY.views.poetry._stop = stop;
      requestAnimationFrame(() => {
        per = Math.max(4, Math.floor((listEl.clientHeight + 6) / 58));
        const i = filtered().findIndex((p) => p.id === sel);
        if (i >= 0) page = Math.floor(i / per);
        drawList();
        drawStage();
      });
    },
    keys(e) { return HY.views.poetry._keys ? HY.views.poetry._keys(e) : false; },
    leave() { HY.views.poetry._stop && HY.views.poetry._stop(); HY.reader.close(); },
  };
})();
