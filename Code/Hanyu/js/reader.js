/* Reader — real texts by level, click any word for a gloss, then comprehension questions. */
(function () {
  const { h, icon } = HY;
  let lvl = null, showPy = false, pop = null;
  const KIND = { menu: "菜单", sign: "标识", chat: "聊天", notice: "通知", forecast: "天气", ticket: "车票", post: "帖子", email: "邮件", ad: "广告", news: "新闻", poem: "诗", essay: "散文", fiction: "小说", classical: "古文", story: "故事", letter: "书信", diary: "日记", recipe: "食谱", schedule: "时刻表", message: "短信", fable: "寓言", receipt: "小票", invitation: "邀请", review: "评论", biography: "传记", "popular science": "科普", editorial: "评论", speech: "演讲", abstract: "摘要", policy: "条例", contract: "合同", blog: "博客", forum: "论坛", ad: "广告", feature: "特写", interview: "采访", commentary: "评论", academic: "论文", science: "科普" };

  // readings + graded passages, in one shape
  function texts() {
    const r = (window.HY_READINGS || []).map((x) => ({ ...x, type: "reading" }));
    const p = (window.HY_PASSAGES || []).filter((x) => x.questions && x.questions.length).map((x) => ({
      id: x.id, level: x.level, title: x.title, zh: x.zh, kind: x.genre, source: "Graded story written for this app", authentic: false,
      layout: /dialogue/.test(x.genre) ? "lines" : "prose", paras: /dialogue/.test(x.genre) ? x.sentences.map((s) => s[0]) : [x.sentences.map((s) => s[0]).join("")],
      notes: [], questions: x.questions, type: "passage",
    }));
    return r.concat(p).sort((a, b) => a.level - b.level || (a.type === "reading" ? -1 : 1));
  }
  HY.readerTexts = texts;
  // the two halves of Read: silent reading with questions, and reading aloud
  HY.readTabs = (on) => h("div", { class: "seg-ctl small" },
    h("a", { href: "#read", class: on === "read" ? "on" : "" }, h("b", {}, "阅读"), " Read & answer"),
    h("a", { href: "#read/aloud", class: on === "aloud" ? "on" : "" }, h("b", {}, "朗读"), " Read aloud"));


  /* ---------- comprehension questions (shared by Read and Listen) ---------- */
  HY.quiz = (panel, qs, o) => {
    let qi = 0, answers = {};
    qs.forEach((q) => delete q._o);
    const draw = () => {
      if (qi >= qs.length) return score();
      const q = qs[qi];
      const fb = h("div", { class: "feedback", role: "status" });
      const order = (q._o = q._o || HY.shuffle(q.options.map((_, i) => i)));
      const opts = h("div", { class: "options long" }, order.map((oi, i) =>
        h("button", { class: "option", type: "button", "data-key": i + 1, "data-oi": oi, onclick: (e) => {
          if (answers[qi] != null) return;
          const ok = oi === q.answer;
          answers[qi] = ok;
          HY.sfx(ok ? "ok" : "no");
          e.currentTarget.classList.add(ok ? "right" : "wrong");
          opts.querySelector(`[data-oi="${q.answer}"]`).classList.add("right");
          fb.className = `feedback ${ok ? "ok" : "no"}`;
          fb.replaceChildren(h("b", {}, ok ? "正确 · Correct" : "不对 · Not quite"), q.explain ? h("span", {}, q.explain) : null);
          HY.speakify(fb);
          nextBtn.disabled = false;
          dots();
          o.onAnswer && o.onAnswer(qi, ok);
        } }, h("kbd", {}, String(i + 1)), h("span", {}, q.options[oi]))));
      const nextBtn = h("button", { class: "btn primary", type: "button", disabled: answers[qi] == null, onclick: () => { qi++; draw(); } }, qi === qs.length - 1 ? "See score" : "Next question", icon("right"));
      const dotEl = h("div", { class: "q-dots" });
      const dots = () => dotEl.replaceChildren(...qs.map((_, i) => h("i", { class: `${i === qi ? "now" : ""} ${answers[i] === true ? "ok" : answers[i] === false ? "no" : ""}` })));
      dots();
      panel.replaceChildren(
        h("div", { class: "q-top" }, h("span", { class: "eyebrow" }, `${o.eyebrow || "理解"} · question ${qi + 1} of ${qs.length}`), dotEl),
        h("h2", { class: "q-text" }, q.q),
        opts, fb,
        h("div", { class: "quiz-actions" }, nextBtn));
      o.setKeys((e) => {
        if (/^[1-4]$/.test(e.key)) { const b = panel.querySelector(`.option[data-key="${e.key}"]`); b && b.click(); return true; }
        if ((e.key === "Enter" || e.key === "ArrowRight") && !nextBtn.disabled) return nextBtn.click(), true;
        return o.keys ? o.keys(e) : false;
      });
    };
    const score = () => {
      const right = Object.values(answers).filter(Boolean).length;
      const s = qs.length ? right / qs.length : 1;
      const rec = (HY.state[o.store] = HY.state[o.store] || {});
      rec[o.id] = Math.max(rec[o.id] || 0, s);
      HY.save();
      HY.sfx(s === 1 ? "done" : s >= 0.6 ? "ok" : "no");
      const ws = [...new Set((o.words ? o.words() : []).filter((w) => HY.wordMap.has(w) && !HY.card(w)))].filter((w) => HY.wordMap.get(w).lvl >= o.level).slice(0, 12);
      panel.replaceChildren(
        h("div", { class: "seal big" }, s === 1 ? "优" : s >= 0.6 ? "良" : "练"),
        h("h2", {}, `${right} / ${qs.length} correct`),
        h("p", { class: "muted" }, o.note ? o.note(s) : ""),
        ws.length
          ? h("div", { class: "q-words" }, h("span", { class: "eyebrow" }, o.wordsLabel || "New words from this text"), h("div", { class: "chip-row" }, ws.map((w) => h("button", { class: "wchip", type: "button", onclick: () => HY.showWord(w) }, h("b", {}, w), h("small", {}, HY.wordMap.get(w).en.split(" · ")[0])))),
              h("button", { class: "link", type: "button", onclick: (e) => { ws.forEach((w) => HY.addCard(w)); HY.updateBadges(); e.currentTarget.replaceWith(h("small", { class: "muted" }, `${ws.length} words added to review`)); } }, "+ add all to review"))
          : null,
        h("div", { class: "quiz-actions" },
          h("button", { class: "btn", type: "button", onclick: () => { qi = 0; answers = {}; qs.forEach((q) => delete q._o); o.onRetry && o.onRetry(); draw(); } }, icon("undo"), " Try again"),
          h("button", { class: "btn primary", type: "button", onclick: () => HY.go(o.more[1]) }, o.more[0])));
      o.setKeys((e) => (o.keys ? o.keys(e) : false));
      o.onScore && o.onScore(s);
    };
    draw();
  };

  /* ---------- word segmentation & glosses ---------- */
  function lookup(w, notes) {
    const n = notes.get(w);
    if (n) return { w, py: n[1], en: n[2], note: true };
    const x = HY.word(w);
    if (x) return { w, py: x.py.includes(" ") ? HY.joinPy(x.py) : x.py, en: x.en, x };
    if ([...w].length === 1) { const c = HY.charMap.get(w); if (c) return { w, py: c.py, en: c.en }; }
    return null;
  }
  function segment(text, notes) {
    const out = [];
    const chars = [...text];
    for (let i = 0; i < chars.length;) {
      if (!HY.isHan(chars[i])) { out.push({ t: chars[i] }); i++; continue; }
      let hit = null;
      for (let L = Math.min(6, chars.length - i); L >= 1; L--) {
        const w = chars.slice(i, i + L).join("");
        if (L > 1 && !(notes.has(w) || HY.word(w))) continue;
        hit = { t: w, g: lookup(w, notes) };
        break;
      }
      out.push(hit);
      i += [...hit.t].length;
    }
    return out;
  }
  function closePop() { pop && pop.remove(); pop = null; HY.$$(".rw.sel").forEach((e) => e.classList.remove("sel")); }
  function showGloss(el, g) {
    closePop();
    el.classList.add("sel");
    const r = el.getBoundingClientRect();
    pop = h("div", { class: "gloss", role: "dialog" },
      h("div", { class: "gl-top" }, h("b", { "data-say": g.w }, g.w), HY.speaker(g.w)),
      g.py ? h("div", { class: "gl-py" }, g.py) : null,
      h("div", { class: "gl-en" }, g.en || "—"),
      g.x && g.x.lvl ? h("small", { class: "muted" }, HY.levelName(g.x.lvl)) : g.note ? h("small", { class: "muted" }, "note for this text") : null,
      HY.wordMap.has(g.w) && !HY.card(g.w) ? h("button", { class: "link", type: "button", onclick: (e) => { HY.addCard(g.w); e.currentTarget.replaceWith(h("small", { class: "muted" }, "added to review")); HY.updateBadges(); } }, "+ add to review") : null);
    document.body.append(pop);
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let x = Math.min(window.innerWidth - pw - 10, Math.max(10, r.left + r.width / 2 - pw / 2));
    let y = r.top - ph - 10;
    if (y < 10) y = r.bottom + 10;
    Object.assign(pop.style, { left: x + "px", top: y + "px" });
    HY.say(g.w);
  }
  document.addEventListener("pointerdown", (e) => { if (pop && !e.target.closest(".gloss,.rw")) closePop(); });

  /* ---------- list ---------- */
  function renderList(root) {
    lvl = lvl || Math.max(1, Math.min(7, HY.state.settings.level || 1));
    const all = texts().filter((t) => t.level === lvl);
    const done = HY.state.reading || {};
    root.append(
      h("header", { class: "page-head compact" },
        h("div", { class: "title-block" }, h("span", { class: "eyebrow" }, "阅读 · reading"), h("h1", {}, "Real texts, then questions")),
        h("div", { class: "words-tools" },
          h("div", { class: "seg-ctl small" }, [1, 2, 3, 4, 5, 6, 7].map((l) => h("button", { type: "button", class: l === lvl ? "on" : "", onclick: () => { lvl = l; HY.render(); } }, l === 7 ? "7–9" : `HSK ${l}`))),
          HY.readTabs("read"))),
      h("div", { class: "reading-grid", style: { "--rows": Math.max(2, Math.ceil(all.length / 5)) } },
        all.length
          ? all.map((t) => {
              const n = t.paras.join("").length;
              const best = done[t.id];
              return h("button", { class: `reading-tile ${t.authentic ? "authentic" : ""}`, type: "button", onclick: () => HY.go(`read/${t.id}`) },
                h("span", { class: "eyebrow" }, `${KIND[t.kind] || t.kind} · ${n} characters`),
                h("b", {}, t.zh),
                h("span", { class: "rt-title" }, t.title),
                h("small", {}, t.authentic ? t.source : t.type === "passage" ? "Graded story" : "Everyday text"),
                t.authentic ? h("i", { class: "rt-badge" }, "原文 authentic") : null,
                best != null ? h("i", { class: "rt-score" }, `${Math.round(best * 100)}%`) : null);
            })
          : h("div", { class: "empty" }, "No readings at this level yet.")),
      h("p", { class: "muted hint center" }, "Read without pinyin first: click any word for its sound and meaning. Then answer the questions."));
  }

  /* ---------- reader ---------- */
  function fit(el) {
    let size = 32;
    el.style.fontSize = size + "px";
    el.classList.remove("scrolls");
    while (size > 16 && el.scrollHeight > el.clientHeight + 1) el.style.fontSize = --size + "px";
    // the longest texts stay readable and scroll inside their own box instead of shrinking further
    if (el.scrollHeight > el.clientHeight + 1) el.classList.add("scrolls");
  }
  function renderText(root, t) {
    const notes = new Map((t.notes || []).map((n) => [n[0], n]));
    const textEl = h("div", { class: `reading-text ${t.layout === "lines" ? "lines" : ""} ${t.kind === "poem" ? "poem" : ""} ${showPy ? "with-py" : ""}` });
    const drawText = () => {
      textEl.className = `reading-text ${t.layout === "lines" ? "lines" : ""} ${t.kind === "poem" ? "poem" : ""} ${showPy ? "with-py" : ""}`;
      textEl.replaceChildren(...t.paras.map((p) =>
        h("p", {}, segment(p, notes).map((s) => {
          if (!s.g) return s.t;
          const el = h("span", { class: `rw ${s.g.note ? "noted" : ""}`, onclick: (e) => { e.stopPropagation(); showGloss(el, s.g); } });
          if (showPy && s.g.py) el.innerHTML = `<ruby>${HY.esc(s.t)}<rt>${HY.esc(s.g.py)}</rt></ruby>`;
          else el.textContent = s.t;
          return el;
        }))));
      requestAnimationFrame(() => fit(textEl));
    };
    const qPanel = h("div", { class: "q-panel" });
    root.append(
      h("header", { class: "lesson-top" },
        h("button", { class: "icon-btn", type: "button", "aria-label": "Back to readings", onclick: () => HY.go("read") }, icon("close")),
        h("div", { class: "lesson-title" }, h("small", {}, `${HY.levelName(t.level)} · ${t.source}`), h("b", {}, `${t.zh} · ${t.title}`)),
        h("div", { class: "read-tools" },
          h("button", { class: "btn ghost", type: "button", onclick: listen }, icon("sound"), " Listen"),
          t.type === "passage" ? h("a", { class: "btn ghost", href: `#read/aloud/${t.id}` }, icon("mic"), " Read aloud") : h("button", { class: "btn ghost", type: "button", onclick: () => HY.speakCheck(t.paras[0].split(/(?<=[。！？])/)[0], "", "", t.level <= 3) }, icon("mic"), " Say a line"),
          h("button", { class: `pill-toggle ${showPy ? "on" : ""}`, type: "button", onclick: (e) => { showPy = !showPy; e.currentTarget.classList.toggle("on", showPy); drawText(); } }, "拼音"))),
      h("div", { class: `reader-body ${t.paras.join("").length > 380 ? "long" : ""}` }, textEl, qPanel));
    drawText();
    drawQ();

    async function listen() {
      for (const p of t.paras) {
        for (const s of p.split(/(?<=[。！？；\n])/)) { if (HY.views.read._left) return; if (s.trim()) await HY.sayAsync(s); }
      }
    }
    function drawQ() {
      HY.quiz(qPanel, t.questions || [], {
        id: t.id, store: "reading",
        setKeys: (fn) => (HY.views.read._keys = fn),
        words: () => [...textEl.querySelectorAll(".rw")].map((e) => e.textContent), level: t.level,
        note: (s) => s === 1 ? "Full marks. Try reading it aloud, or the next text." : "Reread the parts the explanations pointed to, then try again.",
        more: ["More readings", "read"],
      });
    }
  }

  HY.reader = {
    segment, showGloss,
    list: renderList,
    open(root, id) {
      const t = texts().find((x) => x.id === id);
      if (!t) return false;
      renderText(root, t);
      return true;
    },
    close: closePop,
  };
})();
