/* Typing — type Chinese with your own pinyin keyboard: copy, or dictation from audio. */
(function () {
  const { h, icon } = HY;
  let source = null, mode = "copy", queue = [], qi = 0, started = 0, composing = false, session = { chars: 0, ms: 0, errors: 0, lines: 0 };
  const strip = (s) => [...s].filter(HY.isHan);

  function lessonSentences(stageId) {
    const s = HY.stageOf(stageId);
    if (!s) return [];
    const out = [];
    s.lessons.forEach((l) => (l.slides || []).forEach((sl) => {
      if (sl.t === "examples") sl.items.forEach((it) => out.push(it));
      if (sl.t === "contrast" && sl.good) out.push(sl.good);
    }));
    return out.filter(([zh]) => strip(zh).length >= 3 && strip(zh).length <= 32);
  }
  function build() {
    if (source.startsWith("p:")) {
      const p = (window.HY_PASSAGES || []).find((x) => x.id === source.slice(2));
      return p ? p.sentences.slice() : [];
    }
    return HY.shuffle(lessonSentences(source.slice(2))).slice(0, 15);
  }

  HY.views.type = {
    render(root) {
      const stages = HY.sortedStages().filter((s) => s.n !== "C");
      const passages = window.HY_PASSAGES || [];
      if (!source) source = `s:${(stages[Math.min(stages.length - 1, Math.max(1, HY.state.settings.level || 1))] || stages[0]).id}`;
      queue = build();
      qi = 0;
      const sel = h("select", { "aria-label": "What to type", onchange: (e) => { source = e.target.value; HY.render(); } },
        h("optgroup", { label: "Lesson sentences" }, stages.map((s) => h("option", { value: `s:${s.id}`, selected: source === `s:${s.id}` }, `${s.zh} ${s.title} (${s.band})`))),
        h("optgroup", { label: "Passages" }, passages.map((p) => h("option", { value: `p:${p.id}`, selected: source === `p:${p.id}` }, `${HY.levelName(p.level)} · ${p.zh} ${p.title}`))));
      const area = h("div", { class: "type-area" });
      root.append(
        h("header", { class: "page-head compact" },
          h("div", { class: "title-block" }, h("span", { class: "eyebrow" }, "打字 · typing"), h("h1", {}, "Type it in Chinese")),
          h("div", { class: "words-tools" },
            h("div", { class: "seg-ctl small" },
              [["copy", "抄 Copy"], ["dict", "听写 Dictation"]].map(([k, label]) => h("button", { type: "button", class: k === mode ? "on" : "", onclick: () => { mode = k; HY.render(); } }, label))),
            sel)),
        area,
        h("footer", { class: "class-foot" },
          h("span", { class: "muted hint" }, "Use your system pinyin keyboard (Windows: Win + Space to switch). Type whole words, 'dianhua' → 电话, not single syllables. Punctuation is optional."),
          h("span", { class: "type-stats", id: "type-stats" })));
      drawLine(area);
      stats();
    },
    keys(e) {
      if (e.key === "Escape") return false;
    },
  };

  function stats() {
    const el = HY.$("#type-stats");
    if (!el) return;
    const cpm = session.ms ? Math.round((session.chars / session.ms) * 60000) : 0;
    const acc = session.chars ? Math.round((100 * session.chars) / (session.chars + session.errors)) : 100;
    el.replaceChildren(h("b", {}, `${cpm}`), " chars/min · ", h("b", {}, `${acc}%`), " accuracy · ", h("b", {}, `${session.lines}`), " lines");
  }

  function drawLine(area) {
    if (!queue.length) return area.replaceChildren(h("div", { class: "empty" }, "Nothing to type here yet."));
    if (qi >= queue.length) {
      area.replaceChildren(h("div", { class: "slide finish" },
        h("div", { class: "seal big" }, "完"),
        h("h1", {}, "Set complete"),
        h("div", { class: "finish-actions" }, h("button", { class: "btn primary", type: "button", onclick: () => HY.render() }, icon("undo"), " Another round"))));
      return;
    }
    const [zh, py, en] = queue[qi];
    const target = strip(zh);
    started = 0;
    let errors = 0, lastLen = 0;
    const chars = h("div", { class: `type-target ${mode === "dict" ? "dict" : ""}` }, target.map((c) => h("span", { class: "tc" }, mode === "dict" ? "　" : c)));
    const input = h("input", { class: "type-input", type: "text", autocomplete: "off", spellcheck: "false", lang: "zh-CN", placeholder: mode === "dict" ? "Listen, then type what you hear…" : "Type the sentence…", "aria-label": "Your typing" });
    const hint = h("div", { class: "type-hint" },
      mode === "copy" ? h("span", { class: "muted" }, py) : h("button", { class: "btn ghost", type: "button", onclick: () => HY.say(zh, { rate: 0.8 }) }, icon("sound"), " Play again (Ctrl+Enter)"),
      h("span", { class: "muted" }, en));
    area.replaceChildren(h("span", { class: "eyebrow" }, `Line ${qi + 1} of ${queue.length}`), chars, input, hint);
    input.focus();
    if (mode === "dict") setTimeout(() => HY.say(zh, { rate: 0.8 }), 300);

    const check = () => {
      const got = strip(input.value);
      if (!started && got.length) started = performance.now();
      const spans = [...chars.children];
      let allOk = got.length >= target.length;
      spans.forEach((sp, i) => {
        const g = got[i];
        sp.className = `tc ${g == null ? "" : g === target[i] ? "ok" : "no"}`;
        if (mode === "dict") sp.textContent = g == null ? "　" : g === target[i] ? target[i] : g;
        if (g !== target[i]) allOk = false;
      });
      if (got.length > lastLen) {
        const bad = got.slice(lastLen).filter((g, k) => g !== target[lastLen + k]).length;
        errors += bad;
        if (bad) HY.sfx("miss");
      }
      lastLen = got.length;
      if (allOk) {
        const ms = performance.now() - (started || performance.now());
        session.chars += target.length;
        session.ms += Math.max(ms, 500);
        session.errors += errors;
        session.lines++;
        const t = HY.state.typing;
        t.chars += target.length; t.ms += Math.max(ms, 500); t.errors += errors;
        HY.save();
        stats();
        input.readOnly = true;
        chars.classList.add("done");
        if (mode === "dict") spans.forEach((sp, i) => (sp.textContent = target[i]));
        HY.sfx("ok");
        setTimeout(() => HY.say(zh), 350);
        setTimeout(() => { qi++; drawLine(area); }, 1300);
      }
    };
    input.addEventListener("compositionstart", () => (composing = true));
    input.addEventListener("compositionend", () => { composing = false; check(); });
    input.addEventListener("input", () => { if (!composing) check(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.ctrlKey) { e.preventDefault(); HY.say(zh, { rate: 0.8 }); }
      if (e.key === "Enter" && !composing && mode === "dict" && !input.value) HY.say(zh, { rate: 0.8 });
      if (e.key === "Escape") { qi++; drawLine(area); }
    });
  }
})();
