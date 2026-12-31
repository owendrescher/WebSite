/* Lesson player — one slide per screen, then a short quiz. */
(function () {
  const { h, icon } = HY;
  const ROLE = { s: "Subject", v: "Verb", o: "Object", k: "Key", m: "Modifier", t: "Time", p: "Place", x: "" };
  let st = null; // { lesson, steps, i, answers, score }

  function vocabEntry(v) {
    if (Array.isArray(v)) return HY.word(v[0]) || { w: v[0], py: v[1], en: v[2] };
    return HY.word(v) || { w: v, py: "", en: "" };
  }
  // Lesson pinyin is written joined with tone marks ("Wǒ shì xuésheng.") — colour by tone if possible.
  function sentencePy(py) {
    if (!HY.state.settings.toneColors) return HY.esc(py);
    return HY.esc(py).replace(/[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+/g, (w) =>
      HY.splitSyllables(w).map((s) => `<span class="t${HY.toneOf(s)}">${s}</span>`).join(""));
  }
  function pyLine(py) {
    return h("div", { class: `ex-py py-${HY.state.settings.pinyin}`, html: sentencePy(py) });
  }

  function exampleRow([zh, py, en], big) {
    return h("div", { class: `example ${big ? "big" : ""}` },
      HY.speaker(zh),
      h("button", { class: "speaker mic", type: "button", title: "Say it: check your tones", "aria-label": `Say ${zh}`, onclick: () => HY.speakCheck(zh, py, en) }, icon("mic")),
      h("div", { class: "ex-text" },
        h("div", { class: "ex-zh", "data-say": zh }, zh),
        py ? pyLine(py) : null,
        en ? h("div", { class: "ex-en" }, en) : null));
  }

  const SLIDES = {
    text: (s) => h("div", { class: "slide-text" }, h("p", { html: s.body })),
    tip: (s) => h("div", { class: "slide-tip" }, h("div", { class: "tip-seal" }, "注"), h("p", { html: s.body })),
    pattern: (s) =>
      h("div", { class: "slide-pattern" },
        h("div", { class: "pattern" },
          s.parts.map(([label, role]) =>
            h("div", { class: `slot r-${role || "x"}` }, h("b", {}, label), HY.isHan(label) && role !== "k" && ROLE[role] ? h("small", {}, ROLE[role]) : null))),
        s.note ? h("p", { class: "note", html: s.note }) : null),
    examples: (s) => h("div", { class: "slide-examples" }, s.items.map((it) => exampleRow(it, s.items.length <= 3))),
    contrast: (s) =>
      h("div", { class: "slide-contrast" },
        h("div", { class: "bad" }, h("span", { class: "mark" }, "✕"), h("div", {}, h("div", { class: "ex-zh strike" }, s.bad[0]), h("div", { class: "ex-en" }, s.bad[1]))),
        h("div", { class: "good" }, h("span", { class: "mark" }, "✓"), exampleRow(s.good, true))),
    table: (s) =>
      h("div", { class: "slide-table" },
        h("table", {},
          s.head ? h("thead", {}, h("tr", {}, s.head.map((c) => h("th", { html: c })))) : null,
          h("tbody", {}, s.rows.map((r) => h("tr", {}, r.map((c) => h("td", { html: c }))))))),
  };

  function renderIntro(l) {
    const stage = HY.stageOf(l.stage);
    const vocab = (l.vocab || []).map(vocabEntry);
    return h("div", { class: "slide intro" },
      h("span", { class: "eyebrow" }, `${stage.zh} · ${stage.title} · ${l.kind}`),
      h("h1", {}, l.title),
      h("p", { class: "lead" }, l.summary),
      vocab.length
        ? h("div", { class: "intro-vocab" },
            h("span", { class: "eyebrow" }, "Words you'll meet"),
            h("div", { class: "vocab-row" },
              vocab.map((x) =>
                h("button", { class: "vchip", type: "button", "data-say": x.w },
                  h("b", { html: HY.hanHTML(x.w, x.py) }),
                  x.py ? h("span", { html: x.py.includes(" ") ? HY.pyHTML(x.py) : sentencePy(x.py) }) : null,
                  h("small", {}, (x.en || "").split(" · ")[0])))))
        : null);
  }

  function renderSlide(s) {
    const body = (SLIDES[s.t] || SLIDES.text)(s);
    const el = h("div", { class: `slide slide-${s.t}` }, s.h ? h("h2", {}, s.h) : null, body);
    if (s.t !== "examples" && s.t !== "contrast") HY.speakify(body);
    return el;
  }

  /* ---- quiz ---- */
  function renderQuiz(q, idx, total) {
    const wrap = h("div", { class: "slide quiz" }, h("span", { class: "eyebrow" }, `Check · ${idx + 1} of ${total}`));
    const fb = h("div", { class: "feedback", role: "status" });
    const finish = (ok, explain) => {
      st.answers[st.i] = ok;
      HY.sfx(ok ? "ok" : "no");
      fb.className = `feedback ${ok ? "ok" : "no"}`;
      fb.replaceChildren(h("b", {}, ok ? "正确 · Correct" : "不对 · Not quite"), explain ? h("span", { html: explain }) : null);
      HY.speakify(fb);
      syncNav();
    };
    if (q.type === "choice" || q.type === "fill") {
      let prompt;
      if (q.type === "fill") {
        const [a, b] = q.zh.split(/_{2,}/);
        prompt = h("div", { class: "fill-line" }, h("span", {}, a), h("span", { class: "blank" }, "　"), h("span", {}, b || ""));
        wrap.append(prompt, q.en ? h("div", { class: "ex-en" }, q.en) : null);
      } else wrap.append(h("h2", { html: HY.esc(q.q) }));
      // shuffle once per visit so the right answer isn't always in the same slot
      q._order = q._order && st.answers[st.i] != null ? q._order : HY.shuffle(q.options.map((_, i) => i));
      const order = q._order;
      const opts = h("div", { class: `options ${q.options.some((o) => o.length > 14) ? "long" : ""}` },
        order.map((oi, i) =>
          h("button", { class: "option", type: "button", "data-key": i + 1, "data-oi": oi, onclick: (e) => {
            if (st.answers[st.i] != null) return;
            const ok = oi === q.answer;
            e.currentTarget.classList.add(ok ? "right" : "wrong");
            opts.querySelector(`[data-oi="${q.answer}"]`).classList.add("right");
            if (prompt) {
              prompt.querySelector(".blank").textContent = q.options[q.answer];
              setTimeout(() => HY.say(q.zh.replace(/_{2,}/, q.options[q.answer])), 450);
            }
            finish(ok, q.explain);
          } }, h("kbd", {}, String(i + 1)), h("span", {}, q.options[oi]))));
      wrap.append(opts);
    } else if (q.type === "order") {
      const pool = h("div", { class: "tokens pool" });
      const line = h("div", { class: "tokens line" });
      let order = HY.shuffle(q.tokens.map((t, i) => ({ t, i })));
      if (order.every((x, i) => x.i === i) && order.length > 1) order = order.reverse();
      const check = h("button", { class: "btn primary", type: "button", disabled: true, onclick: () => {
        const got = [...line.children].map((c) => c.textContent).join("");
        const ok = got === q.tokens.join("");
        line.classList.add(ok ? "right" : "wrong");
        check.remove();
        setTimeout(() => HY.say(q.tokens.join("")), 450);
        finish(ok, ok ? "" : `Correct order: <b>${HY.esc(q.tokens.join(" "))}</b>`);
      } }, "Check");
      const move = (btn) => {
        if (st.answers[st.i] != null) return;
        (btn.parentElement === pool ? line : pool).append(btn);
        check.disabled = pool.children.length > 0;
      };
      order.forEach(({ t }) => pool.append(h("button", { class: "token", type: "button", onclick: (e) => move(e.currentTarget) }, t)));
      wrap.append(h("h2", {}, q.en), line, pool, h("div", { class: "quiz-actions" }, check));
    }
    wrap.append(fb);
    // revisiting an answered question: show the answer instead of a dead, blank quiz
    if (st.answers[st.i] != null) {
      const ok = st.answers[st.i];
      fb.className = `feedback ${ok ? "ok" : "no"}`;
      fb.append(h("b", {}, ok ? "正确 · Correct" : "不对 · Not quite"));
      if (q.type === "order") {
        HY.$$(".token", wrap).forEach((t) => t.remove());
        q.tokens.forEach((t) => HY.$(".line", wrap).append(h("span", { class: "token" }, t)));
        HY.$(".quiz-actions", wrap).replaceChildren();
      } else {
        const right = wrap.querySelector(`[data-oi="${q.answer}"]`);
        right && right.classList.add("right");
        const blank = wrap.querySelector(".blank");
        if (blank) blank.textContent = q.options[q.answer];
      }
    }
    return wrap;
  }

  function renderFinish() {
    const l = st.lesson;
    const graded = st.steps.filter((s) => s.kind === "quiz").length;
    const right = Object.values(st.answers).filter(Boolean).length;
    const added = (l.vocab || []).map(vocabEntry).filter((x) => x.en).map((x) => (HY.addCard(x.w, HY.wordMap.has(x.w) ? null : { w: x.w, py: x.py, en: x.en, lvl: 0 }) ? x.w : null)).filter(Boolean);
    const first = !HY.isDone(l.id);
    HY.state.done[l.id] = { score: graded ? right / graded : 1, at: Date.now() };
    HY.sfx("done");
    if (first) HY.logToday("lessons");
    HY.save();
    HY.updateBadges();
    const nxt = HY.nextLesson();
    return h("div", { class: "slide finish" },
      h("div", { class: "seal big" }, right === graded ? "优" : right >= graded / 2 ? "良" : "练"),
      h("h1", {}, graded ? `${right} / ${graded} correct` : "Lesson complete"),
      h("p", { class: "lead" }, added.length ? `${added.length} new word${added.length > 1 ? "s" : ""} added to your review queue: ${added.join("、")}` : "Its words are already in your review queue."),
      h("div", { class: "finish-actions" },
        nxt ? h("button", { class: "btn primary", type: "button", onclick: () => HY.go(`lesson/${nxt.id}`) }, "Next: ", nxt.title, icon("right")) : null,
        h("button", { class: "btn", type: "button", onclick: () => HY.go("review") }, "Review now"),
        h("button", { class: "btn ghost", type: "button", onclick: () => HY.go(`path/${l.stage}`) }, "Back to path"),
        h("button", { class: "btn ghost", type: "button", onclick: () => HY.go(`lesson/${l.id}`) }, icon("undo"), " Redo")));
  }

  let stageEl, prevBtn, nextBtn, bar;
  function syncNav() {
    const s = st.steps[st.i];
    prevBtn.disabled = st.i === 0;
    const blocked = s.kind === "quiz" && st.answers[st.i] == null;
    nextBtn.disabled = blocked || s.kind === "finish";
    nextBtn.hidden = s.kind === "finish";
    nextBtn.lastChild.previousSibling.textContent = st.i === st.steps.length - 2 ? "Finish" : s.kind === "quiz" && blocked ? "Answer to continue" : "Next";
    [...bar.children].forEach((seg, i) => {
      seg.className = `seg ${st.steps[i].kind} ${i < st.i ? "past" : ""} ${i === st.i ? "now" : ""} ${st.answers[i] === true ? "ok" : st.answers[i] === false ? "no" : ""}`;
    });
  }
  function show(i) {
    st.i = Math.max(0, Math.min(st.steps.length - 1, i));
    const s = st.steps[st.i];
    const node = s.kind === "intro" ? renderIntro(st.lesson) : s.kind === "slide" ? renderSlide(s.data) : s.kind === "quiz" ? renderQuiz(s.data, s.n, s.of) : renderFinish();
    stageEl.replaceChildren(node);
    node.animate([{ opacity: 0, transform: "translateX(14px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "ease-out" });
    syncNav();
  }

  HY.views.lesson = {
    nav: "path",
    render(root, id) {
      const l = HY.lesson(id);
      if (!l) return HY.go("path");
      const quiz = l.quiz || [];
      const steps = [{ kind: "intro" }]
        .concat((l.slides || []).map((d) => ({ kind: "slide", data: d })))
        .concat(quiz.map((d, n) => ({ kind: "quiz", data: d, n, of: quiz.length })))
        .concat([{ kind: "finish" }]);
      st = { lesson: l, steps, i: 0, answers: {} };
      bar = h("div", { class: "lesson-bar" }, steps.map(() => h("i", { class: "seg" })));
      prevBtn = h("button", { class: "btn ghost", type: "button", onclick: () => show(st.i - 1) }, icon("left"), " Back");
      nextBtn = h("button", { class: "btn primary", type: "button", onclick: () => show(st.i + 1) }, h("span", {}, "Next"), icon("right"));
      stageEl = h("div", { class: "lesson-stage" });
      const stage = HY.stageOf(l.stage);
      root.append(
        h("header", { class: "lesson-top" },
          h("button", { class: "icon-btn", type: "button", "aria-label": "Close lesson", onclick: () => HY.go(`path/${l.stage}`) }, icon("close")),
          h("div", { class: "lesson-title" }, h("small", {}, `${stage.zh} ${stage.title}`), h("b", {}, l.title)),
          bar,
          h("button", { class: "pill-toggle", type: "button", title: "Pinyin visibility (P)", onclick: () => cyclePinyin() }, "拼音 ", h("span", { id: "py-mode" }, HY.state.settings.pinyin))),
        stageEl,
        h("footer", { class: "lesson-foot" }, prevBtn, h("span", { class: "muted hint" }, "← → to move · 1–4 to answer · P pinyin"), nextBtn));
      show(0);
    },
    keys(e) {
      if (!st) return;
      if (e.key === "ArrowRight" || e.key === "Enter") { if (!nextBtn.disabled) show(st.i + 1); return true; }
      if (e.key === "ArrowLeft") { if (st.i) show(st.i - 1); return true; }
      if (e.key === "p" || e.key === "P") return cyclePinyin(), true;
      if (/^[1-6]$/.test(e.key)) {
        const b = HY.$(`.option[data-key="${e.key}"]`);
        if (b) return b.click(), true;
      }
    },
    leave() { st = null; },
    _debug: { show: (i) => show(i), steps: () => st && st.steps.length },
  };

  function cyclePinyin() {
    const order = ["show", "hover", "hide"];
    const s = HY.state.settings;
    s.pinyin = order[(order.indexOf(s.pinyin) + 1) % 3];
    HY.save();
    const m = HY.$("#py-mode");
    if (m) m.textContent = s.pinyin;
    HY.$$(".ex-py").forEach((el) => (el.className = `ex-py py-${s.pinyin}`));
  }
  HY.cyclePinyin = cyclePinyin;
})();
