/* Read aloud — graded passages, sentence by sentence, with pitch feedback and (optionally) recognition. */
(function () {
  const { h, icon } = HY;
  let lvl = null, pid = null, si = 0, showPy = false, pyPref = null, showEn = false, results = {}, widget = null, playing = false;
  // pinyin sits under the characters by default up to HSK 3; the 拼音 toggle overrides that for the session
  const PY_UNTIL = 3;
  const P = () => window.HY_PASSAGES || [];

  function fit(el) {
    let size = 34;
    el.style.fontSize = size + "px";
    while (size > 15 && el.scrollHeight > el.clientHeight + 1) el.style.fontSize = --size + "px";
  }

  function renderPicker(root) {
    lvl = lvl || Math.max(1, Math.min(7, HY.state.settings.level || 1));
    const list = P().filter((p) => p.level === lvl);
    root.append(
      h("header", { class: "page-head compact" },
        h("div", { class: "title-block" }, h("span", { class: "eyebrow" }, "朗读 · read aloud"), h("h1", {}, "Read passages out loud: a little past comfortable")),
        h("div", { class: "words-tools" },
          h("div", { class: "seg-ctl small" }, [1, 2, 3, 4, 5, 6, 7].map((l) => h("button", { type: "button", class: l === lvl ? "on" : "", onclick: () => { lvl = l; HY.render(); } }, l === 7 ? "7–9" : `HSK ${l}`))),
          HY.readTabs("aloud"))),
      h("div", { class: "passage-grid" },
        list.length
          ? list.map((p) => {
              const n = p.sentences.reduce((a, s) => a + [...s[0]].filter(HY.isHan).length, 0);
              const done = (HY.state.read || {})[p.id];
              return h("button", { class: "passage-tile", type: "button", onclick: () => HY.go(`read/aloud/${p.id}`) },
                h("span", { class: "eyebrow" }, `${p.genre} · ${n} characters`),
                h("b", {}, p.zh),
                h("span", {}, p.title),
                h("small", {}, p.sentences[0][0] + (p.sentences[1] ? p.sentences[1][0] : "")),
                done ? h("i", { class: "pt-done" }, `${done.ok}/${done.total} sentences`) : null);
            })
          : h("div", { class: "empty" }, "Passages are loading or missing.")),
      h("p", { class: "muted hint center" }, "Read the whole passage once with the model, then sentence by sentence on your own. Speech recognition (Settings) adds a check of every character."));
  }

  function renderPassage(root, p) {
    si = Math.min(si, p.sentences.length - 1);
    results = {};
    showPy = pyPref != null ? pyPref : p.level <= PY_UNTIL;
    const para = h("div", { class: `passage-text ${showPy ? "with-py" : ""}` },
      p.sentences.map((s, i) => h("span", { class: "ps", "data-i": i, onclick: () => go(i) })));
    // a sentence's characters: with pinyin underneath when on, and missed characters marked after a recognition check
    const paint = (el, i) => {
      const [zh, py] = p.sentences[i];
      const r = results[i];
      const miss = r && r.heard && r.heard.ratio < 1 ? (k) => (r.heard.ok[k] ? "" : "miss") : null;
      if (showPy) el.innerHTML = HY.rubyHTML(zh, py, miss);
      else if (miss) { let k = 0; el.innerHTML = [...zh].map((c) => (HY.isHan(c) ? `<span class="${miss(k++)}">${HY.esc(c)}</span>` : HY.esc(c))).join(""); }
      else el.textContent = zh;
    };
    const cur = h("div", { class: "ps-current" });
    root.append(
      h("header", { class: "lesson-top" },
        h("button", { class: "icon-btn", type: "button", "aria-label": "Back to passages", onclick: () => HY.go("read/aloud") }, icon("close")),
        h("div", { class: "lesson-title" }, h("small", {}, `${HY.levelName(p.level)} · ${p.genre}`), h("b", {}, `${p.zh} · ${p.title}`)),
        h("div", { class: "read-tools" },
          h("button", { class: "btn ghost", type: "button", id: "play-all", onclick: playAll }, icon("play"), " Model reading"),
          h("button", { class: `pill-toggle ${showPy ? "on" : ""}`, type: "button", title: `Pinyin under the characters (on by default up to HSK ${PY_UNTIL})`, onclick: (e) => { showPy = pyPref = !showPy; e.currentTarget.classList.toggle("on", showPy); para.classList.toggle("with-py", showPy); HY.$$(".ps", para).forEach((el) => paint(el, +el.dataset.i)); draw(); requestAnimationFrame(() => fit(para)); } }, "拼音"),
          h("button", { class: `pill-toggle ${showEn ? "on" : ""}`, type: "button", onclick: (e) => { showEn = !showEn; e.currentTarget.classList.toggle("on", showEn); draw(); } }, "English"))),
      h("div", { class: "read-body" }, para, cur));
    HY.$$(".ps", para).forEach((el) => paint(el, +el.dataset.i));
    requestAnimationFrame(() => fit(para));
    draw();

    function draw() {
      HY.$$(".ps", para).forEach((el) => {
        const i = +el.dataset.i, r = results[i];
        el.className = `ps ${i === si ? "now" : ""} ${r ? (r.pass ? "ok" : "no") : ""}`;
      });
      const [zh, py, en] = p.sentences[si];
      const host = h("div", {});
      cur.replaceChildren(
        h("div", { class: "psc-head" },
          h("span", { class: "eyebrow" }, `Sentence ${si + 1} of ${p.sentences.length}`),
          h("div", { class: "psc-nav" },
            h("button", { class: "icon-btn", type: "button", disabled: si === 0, onclick: () => go(si - 1), "aria-label": "Previous sentence" }, icon("left")),
            h("button", { class: "icon-btn", type: "button", disabled: si === p.sentences.length - 1, onclick: () => go(si + 1), "aria-label": "Next sentence" }, icon("right")))),
        showPy ? h("div", { class: "psc-zh with-py", "data-say": zh, html: HY.rubyHTML(zh, py) }) : h("div", { class: "psc-zh", "data-say": zh }, zh),
        showEn ? h("div", { class: "muted" }, en) : null,
        host);
      widget = HY.mic.widget(host, {
        zh, py, maxMs: Math.min(20000, 3000 + [...zh].length * 500),
        onResult: (r) => {
          results[si] = r;
          paint(para.querySelector(`[data-i="${si}"]`), si);
          const st = (HY.state.read = HY.state.read || {});
          const ok = Object.values(results).filter((x) => x.pass).length;
          st[p.id] = { ok: Math.max(ok, (st[p.id] || {}).ok || 0), total: p.sentences.length };
          HY.save();
          const keep = [...HY.$(".vc-chart", cur).childNodes], kv = [...HY.$(".vc-verdict", cur).childNodes];
          draw();
          HY.$(".vc-chart", cur).replaceChildren(...keep);
          HY.$(".vc-verdict", cur).replaceChildren(...kv);
        },
      });
    }
    function go(i) {
      si = Math.max(0, Math.min(p.sentences.length - 1, i));
      draw();
    }
    async function playAll() {
      const btn = HY.$("#play-all");
      if (playing) { playing = false; speechSynthesis.cancel(); return; }
      playing = true;
      btn.replaceChildren(icon("pause"), " Stop");
      for (let i = si; i < p.sentences.length && playing; i++) {
        si = i;
        draw();
        await HY.sayAsync(p.sentences[i][0]);
        await new Promise((r) => setTimeout(r, 350));
      }
      playing = false;
      btn && btn.replaceChildren(icon("play"), " Model reading");
    }
    HY.views.read._keys = (e) => {
      if (e.key === "r" || e.key === "R") return widget && widget.record(), true;
      if (e.key === "ArrowRight") return go(si + 1), true;
      if (e.key === "ArrowLeft") return go(si - 1), true;
      if (e.key === "m" || e.key === "M") return HY.say(p.sentences[si][0]), true;
    };
  }

  HY.views.read = {
    render(root, a, b) {
      HY.views.read._keys = null;
      HY.views.read._left = false;
      if (a === "aloud") {
        const p = b && P().find((x) => x.id === b);
        if (p) { if (pid !== b) si = 0; pid = b; renderPassage(root, p); }
        else renderPicker(root);
        return;
      }
      if (a && HY.reader.open(root, a)) return;
      HY.reader.list(root);
    },
    keys(e) { return HY.views.read._keys ? HY.views.read._keys(e) : false; },
    leave() { playing = false; HY.views.read._left = true; HY.reader.close(); },
  };
})();
