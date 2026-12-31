/* Class — the intensive-classroom routine:
   1 预习 study a set of words · 2 课堂 say every word until the tones are right ·
   3 听写 next day, a written test: numbered hanzi -> pinyin with tones + English. */
(function () {
  const { h, icon } = HY;
  let source = null, listPage = 0, sel = null, drill = null;
  const DAY = 864e5;

  /* ---------- sets ---------- */
  function lessonSets() {
    return HY.sortedStages().flatMap((s) =>
      s.lessons
        .map((l) => ({ id: `L-${l.id}`, title: l.title, sub: `${s.zh} ${s.title}`, words: (l.vocab || []).map((v) => (Array.isArray(v) ? v[0] : v)).filter((w) => HY.word(w)) }))
        .filter((x) => x.words.length >= 3));
  }
  function hskSets(lvl) {
    const size = HY.state.settings.setSize || 10;
    const ws = HY.words.filter((x) => x.lvl === lvl).sort((a, b) => a.freq - b.freq);
    const out = [];
    for (let i = 0; i < ws.length; i += size) out.push({ id: `H${lvl}-${i / size + 1}`, title: `${HY.levelName(lvl)} · set ${i / size + 1}`, sub: ws.slice(i, i + 4).map((x) => x.w).join(" "), words: ws.slice(i, i + size).map((x) => x.w) });
    return out;
  }
  function weakSet() {
    const ws = Object.entries(HY.state.cards).filter(([, c]) => c.lapses > 0 || (c.reps && c.ivl < 1)).sort((a, b) => b[1].lapses - a[1].lapses).slice(0, 10).map(([w]) => w).filter(HY.word);
    return ws.length >= 3 ? [{ id: "weak", title: "Your weakest words", sub: "most-missed in review", words: ws }] : [];
  }
  function toneSets() {
    return (window.HY_TONE_CHANGES || []).map((g) => {
      const spoken = {};
      g.words.forEach(([w, written, sp, en]) => {
        spoken[w] = sp;
        if (!HY.word(w)) HY.extraWords.set(w, { w, py: written, en, lvl: 0 });
      });
      return { id: `TC-${g.id}`, title: g.title, sub: `${g.zh} · ${g.words.slice(0, 3).map((x) => x[0]).join(" ")}`, words: g.words.map((x) => x[0]), spoken };
    });
  }
  function sets(src) {
    if (src === "tones") return toneSets();
    if (src === "lessons") return lessonSets();
    if (src === "weak") return weakSet();
    return hskSets(+src.slice(3));
  }
  function setById(id) {
    if (id === "weak") return weakSet()[0];
    if (id.startsWith("L-")) return lessonSets().find((s) => s.id === id);
    if (id.startsWith("TC-")) return toneSets().find((s) => s.id === id);
    const m = id.match(/^H(\d)-/);
    return m ? hskSets(+m[1]).find((s) => s.id === id) : null;
  }
  const rec = (id) => (HY.state.sets[id] = HY.state.sets[id] || { tests: [] });
  HY.testsDue = () =>
    Object.entries(HY.state.sets).filter(([, r]) => r.testDue && r.testDue <= Date.now()).map(([id]) => id);
  function status(id) {
    const r = HY.state.sets[id];
    if (!r) return { label: "new", cls: "" };
    const best = r.tests.length ? Math.max(...r.tests.map((t) => t.score)) : null;
    if (r.testDue && r.testDue <= Date.now()) return { label: "test due", cls: "due" };
    if (best != null) return { label: `test ${Math.round(best * 100)}%`, cls: best >= 0.9 ? "good" : "meh" };
    if (r.drilled) return { label: "test tomorrow", cls: "wait" };
    if (r.studied) return { label: "studied", cls: "wait" };
    return { label: "new", cls: "" };
  }
  function tomorrow() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(4, 0, 0, 0);
    return d.getTime();
  }

  /* ---------- the class home: set list + set card ---------- */
  function renderHome(root) {
    const lvl = Math.max(1, HY.state.settings.level || 1);
    source = source || `hsk${lvl}`;
    const srcs = [["lessons", "Lessons"], ["hsk", "HSK lists"], ["tones", "变调 Tone changes"], ["weak", "Weak words"]];
    const isHsk = source.startsWith("hsk");
    const listEl = h("div", { class: "set-list" });
    const pager = h("div", { class: "pager" });
    const panel = h("section", { class: "set-panel" });
    const due = HY.testsDue();
    root.append(
      h("header", { class: "page-head compact" },
        h("div", { class: "title-block" }, h("h1", {}, "Class")),
        h("div", { class: "seg-ctl small" }, srcs.map(([k, label]) => h("button", { type: "button", class: (k === "hsk" ? isHsk : k === source) ? "on" : "", onclick: () => { source = k === "hsk" ? (isHsk ? source : `hsk${lvl}`) : k; listPage = 0; HY.render(); } }, label)))),
      due.length
        ? h("div", { class: "due-strip" }, h("b", {}, "听写 Tests due: "), due.map((id) => { const s = setById(id); return s ? h("button", { class: "link", type: "button", onclick: () => HY.go(`class/${id}/test`) }, s.title) : null; }))
        : "",
      h("div", { class: "class-body" },
        h("div", { class: "set-col" },
          isHsk ? h("div", { class: "seg-ctl small level-seg" }, [1, 2, 3, 4, 5, 6, 7].map((l) => h("button", { type: "button", class: source === `hsk${l}` ? "on" : "", onclick: () => { source = `hsk${l}`; listPage = 0; HY.render(); } }, l === 7 ? "7–9" : String(l)))) : null,
          listEl, pager),
        panel));
    const all = sets(source);
    if (!sel || !all.some((s) => s.id === sel)) {
      const firstOpen = all.find((s) => !(HY.state.sets[s.id] || {}).tests?.length) || all[0];
      sel = firstOpen ? firstOpen.id : null;
      if (firstOpen) listPage = Math.floor(all.indexOf(firstOpen) / 8);
    }
    const draw = () => {
      const per = Math.max(4, Math.floor((listEl.clientHeight + 8) / 62));
      const pages = Math.max(1, Math.ceil(all.length / per));
      listPage = Math.min(listPage, pages - 1);
      listEl.replaceChildren(...all.slice(listPage * per, (listPage + 1) * per).map((s) => {
        const stt = status(s.id);
        return h("button", { class: `set-tile ${s.id === sel ? "on" : ""}`, type: "button", onclick: () => { sel = s.id; draw(); drawPanel(); } },
          h("span", { class: "st-body" }, h("b", {}, s.title), h("small", {}, s.sub)),
          h("span", { class: `st-status ${stt.cls}` }, stt.label));
      }));
      if (!all.length) listEl.append(h("div", { class: "empty" }, source === "weak" ? "No weak words yet: review some cards first." : "No sets."));
      pager.replaceChildren(
        h("button", { class: "icon-btn", type: "button", disabled: listPage === 0, onclick: () => { listPage--; draw(); } }, icon("left")),
        h("span", {}, `${listPage + 1} / ${pages}`),
        h("button", { class: "icon-btn", type: "button", disabled: listPage >= pages - 1, onclick: () => { listPage++; draw(); } }, icon("right")));
    };
    const drawPanel = () => {
      const s = all.find((x) => x.id === sel);
      if (!s) return panel.replaceChildren(h("div", { class: "empty" }, "Pick a set."));
      const r = HY.state.sets[s.id] || { tests: [] };
      const last = r.tests[r.tests.length - 1];
      const step = (n, zh, title, text, done, route, primary) =>
        h("button", { class: `class-step ${done ? "done" : ""} ${primary ? "primary" : ""}`, type: "button", onclick: () => HY.go(`class/${s.id}/${route}`) },
          h("span", { class: "cs-n" }, done ? icon("check") : String(n)), h("b", {}, zh), h("strong", {}, title), h("small", {}, text));
      const testText = r.testDue ? (r.testDue <= Date.now() ? "Due now" : "Unlocks tomorrow, or take it now") : last ? `Last: ${Math.round(last.score * 100)}%` : "Write pinyin + tones + English";
      const nextStep = !r.studied ? 1 : !r.drilled ? 2 : 3;
      panel.replaceChildren(
        h("div", { class: "sp-head" }, h("span", { class: "eyebrow" }, s.sub), h("h2", {}, s.title), h("span", { class: "muted" }, `${s.words.length} words`)),
        h("div", { class: "class-steps" },
          step(1, "预习", "Study", "Learn sound, tones and meaning", r.studied, "study", nextStep === 1),
          step(2, "课堂", "Speak", "Say each word until the tones are right", r.drilled, "drill", nextStep === 2),
          step(3, "听写", "Test", testText, !!last && !r.testDue, "test", nextStep === 3)),
        h("div", { class: "sp-words" },
          s.words.map((w) => {
            const x = HY.word(w);
            return h("button", { class: "sp-word", type: "button", onclick: () => HY.showWord(w) }, h("b", { html: HY.hanHTML(w, x.py) }), h("small", {}, x.en.split(" · ")[0]));
          })));
    };
    requestAnimationFrame(() => { draw(); drawPanel(); });
  }

  /* ---------- 1 study ---------- */
  function renderStudy(root, s) {
    let playing = false;
    const grid = h("div", { class: "study-grid", style: { "--n": s.words.length } },
      s.words.map((w, i) => {
        const x = HY.word(w);
        return h("div", { class: "study-card", "data-i": i },
          h("span", { class: "sc-n" }, String(i + 1)),
          h("b", { class: "sc-han", "data-say": w, html: HY.hanHTML(w, x.py) }),
          h("span", { class: "sc-py", html: HY.pyHTML(x.py) }),
          h("small", {}, x.en),
          h("div", { class: "sc-actions" }, HY.speaker(w), h("button", { class: "speaker", type: "button", title: "Say it", onclick: () => HY.speakCheck(w, x.py, x.en) }, icon("mic"))));
      }));
    const playAll = async (btn) => {
      if (playing) { playing = false; return; }
      playing = true;
      btn.replaceChildren(icon("pause"), " Stop");
      for (let i = 0; i < s.words.length && playing; i++) {
        HY.$$(".study-card").forEach((c) => c.classList.toggle("now", +c.dataset.i === i));
        await HY.sayAsync(s.words[i]);
        await new Promise((r) => setTimeout(r, 900));
        if (playing) { await HY.sayAsync(s.words[i]); await new Promise((r) => setTimeout(r, 1300)); }
      }
      playing = false;
      HY.$$(".study-card").forEach((c) => c.classList.remove("now"));
      btn.replaceChildren(icon("play"), " Play all (each twice)");
    };
    root.append(
      classTop(s, 1),
      grid,
      h("footer", { class: "class-foot" },
        h("button", { class: "btn", type: "button", onclick: (e) => playAll(e.currentTarget) }, icon("play"), " Play all (each twice)"),
        h("span", { class: "muted hint" }, "Say each one aloud after the audio. Tomorrow you'll write them from the characters alone."),
        h("button", { class: "btn primary", type: "button", onclick: () => { rec(s.id).studied = Date.now(); HY.save(); HY.go(`class/${s.id}/drill`); } }, "Ready: start speaking ", icon("right"))));
    HY.views.class._stop = () => (playing = false);
  }

  function classTop(s, n) {
    const steps = [["预习", "Study", "study"], ["课堂", "Speak", "drill"], ["听写", "Test", "test"]];
    return h("header", { class: "lesson-top" },
      h("button", { class: "icon-btn", type: "button", "aria-label": "Back to class", onclick: () => HY.go("class") }, icon("close")),
      h("div", { class: "lesson-title" }, h("small", {}, s.sub), h("b", {}, s.title)),
      h("div", { class: "class-tabs" }, steps.map(([zh, t, r], i) => h("a", { href: `#class/${s.id}/${r}`, class: i + 1 === n ? "on" : "" }, h("b", {}, zh), ` ${t}`))));
  }

  /* ---------- 2 speaking drill ---------- */
  function renderDrill(root, s) {
    drill = { s, i: 0, tries: s.words.map(() => 0), state: s.words.map(() => null), hint: false };
    const dots = h("div", { class: "drill-dots" }, s.words.map((_, i) => h("i", { "data-i": i })));
    const stage = h("div", { class: "drill-stage" });
    root.append(classTop(s, 2), dots, stage);
    if (!HY.mic.supported()) stage.before(h("div", { class: "warn" }, "No microphone access in this browser: use the self-check buttons instead."));
    show();

    function paintDots() {
      HY.$$("i", dots).forEach((d, i) => (d.className = `${drill.state[i] || ""} ${i === drill.i ? "now" : ""}`));
    }
    function show() {
      paintDots();
      if (drill.i >= s.words.length) return finish();
      const w = s.words[drill.i], x0 = HY.word(w);
      const x = s.spoken && s.spoken[w] ? { ...x0, py: s.spoken[w] } : x0;
      const tries = drill.tries[drill.i];
      const showPy = drill.hint || tries >= 2;
      const host = h("div", { class: "drill-voice" });
      const nextBtn = h("button", { class: "btn primary", type: "button", hidden: drill.state[drill.i] !== "ok", onclick: advance }, "Next ", icon("right"));
      const moveOn = h("button", { class: "btn ghost", type: "button", hidden: tries < 4 || drill.state[drill.i] === "ok", onclick: () => { drill.state[drill.i] = "skip"; advance(); } }, "Move on for now");
      stage.replaceChildren(
        h("div", { class: "drill-card" },
          h("span", { class: "eyebrow" }, `${drill.i + 1} of ${s.words.length}${tries ? ` · attempt ${tries + 1}` : ""}`),
          h("div", { class: "drill-han" }, w),
          h("div", { class: `drill-py ${showPy ? "" : "hidden"}`, html: HY.pyHTML(x.py) }),
          !showPy ? h("button", { class: "link", type: "button", onclick: () => { drill.hint = true; show(); } }, "Show pinyin (H)") : null,
          h("div", { class: "muted" }, x.en)),
        host,
        h("div", { class: "drill-actions" },
          HY.mic.supported() ? null : h("button", { class: "btn", type: "button", onclick: () => mark(true) }, "I said it right"),
          moveOn, nextBtn));
      drill.widget = HY.mic.supported() ? HY.mic.widget(host, { zh: w, py: x.py, maxMs: 4000, onResult: (r) => mark(r.pass) }) : null;
      drill.next = nextBtn;
      if (!HY.mic.supported()) host.replaceChildren(h("button", { class: "btn", type: "button", "data-say": w }, icon("sound"), " Model"));
    }
    function mark(pass) {
      drill.tries[drill.i]++;
      if (pass) {
        drill.state[drill.i] = drill.tries[drill.i] === 1 ? "ok" : "ok";
        drill.first = drill.first || {};
        if (drill.tries[drill.i] === 1) drill.first[drill.i] = true;
        paintDots();
        drill.next.hidden = false;
        clearTimeout(drill.timer);
        drill.timer = setTimeout(() => drill && drill.s === s && drill.state[drill.i] === "ok" && advance(), 1600);
      } else {
        drill.state[drill.i] = "no";
        paintDots();
        if (drill.tries[drill.i] === 2 || drill.tries[drill.i] === 4) {
          // reveal the pinyin / the move-on button without losing the feedback
          const verdict = HY.$(".vc-verdict", stage);
          const chart = HY.$(".vc-chart", stage);
          const keep = [verdict && [...verdict.childNodes], chart && [...chart.childNodes]];
          show();
          if (keep[0]) HY.$(".vc-verdict", stage).replaceChildren(...keep[0]);
          if (keep[1]) HY.$(".vc-chart", stage).replaceChildren(...keep[1]);
        }
        setTimeout(() => HY.say(s.words[drill.i]), 500);
      }
    }
    function advance() {
      clearTimeout(drill.timer);
      drill.i++;
      drill.hint = false;
      show();
    }
    function finish() {
      const first = Object.keys(drill.first || {}).length;
      const skipped = drill.state.filter((x) => x === "skip").length;
      const r = rec(s.id);
      r.drilled = Date.now();
      r.testDue = tomorrow();
      r.studied = r.studied || Date.now();
      HY.logToday("lessons");
      HY.save();
      setTimeout(() => HY.sfx("done"), 700);
      stage.replaceChildren(h("div", { class: "slide finish" },
        h("div", { class: "seal big" }, first === s.words.length ? "优" : "练"),
        h("h1", {}, `${first} of ${s.words.length} right first time`),
        h("p", { class: "lead" }, skipped ? `${skipped} word${skipped > 1 ? "s" : ""} still need work: go over ${skipped > 1 ? "them" : "it"} tonight. ` : "", "Your written test unlocks tomorrow: you'll see the characters, numbered, and write the pinyin with tones and the English."),
        h("div", { class: "finish-actions" },
          h("button", { class: "btn primary", type: "button", onclick: () => HY.go(`class/${s.id}/drill`) }, icon("undo"), " Drill again"),
          h("button", { class: "btn", type: "button", onclick: () => HY.go(`class/${s.id}/test`) }, "Test now anyway"),
          h("button", { class: "btn ghost", type: "button", onclick: () => HY.go("class") }, "Back to class"))));
      drill = null;
    }
    HY.views.class._keys = (e) => {
      if (!drill) return;
      if (e.key === "r" || e.key === "R") return drill.widget && drill.widget.record(), true;
      if (e.key === "h" || e.key === "H") return (drill.hint = true), show(), true;
      if (e.key === "m" || e.key === "M") return HY.say(s.words[drill.i]), true;
      if ((e.key === "ArrowRight" || e.key === "Enter") && drill.next && !drill.next.hidden) return advance(), true;
    };
  }

  /* ---------- 3 written test ---------- */
  const SYL_RE = /[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+[0-5]?/g;
  function normPy(str) {
    const s = str.toLowerCase().replace(/u:/g, "ü").replace(/v/g, "ü").replace(/['’\-\s.,]/g, "");
    const out = [];
    (s.match(SYL_RE) || []).forEach((tok) => {
      const m = tok.match(/^(.+?)([0-5]?)$/);
      const parts = HY.splitSyllables(m[1]);
      parts.forEach((p, i) => {
        let t = HY.toneOf(p);
        if (i === parts.length - 1 && m[2] !== "") t = +m[2] || 5;
        out.push({ base: HY.plain(p).replace(/v/g, "ü"), tone: t });
      });
    });
    return out;
  }
  function gradePy(input, x) {
    const got = normPy(input), exp = normPy(x.py);
    if (!got.length) return { ok: false, why: "blank" };
    const chars = [...x.w];
    if (got.length !== exp.length || got.some((g, i) => g.base !== exp[i].base)) return { ok: false, why: "sound" };
    const toneOk = got.every((g, i) => {
      const e = exp[i].tone;
      if (g.tone === e) return true;
      if (e === 5) return g.tone === HY.toneOf((HY.charMap.get(chars[i]) || {}).py || "") || g.tone === 5;
      if (chars[i] === "一") return [1, 2, 4].includes(g.tone);
      if (chars[i] === "不") return [2, 4].includes(g.tone);
      return false;
    });
    return toneOk ? { ok: true } : { ok: false, why: got.every((g) => g.tone === 5) ? "no tones" : "tones" };
  }
  const STOP = new Set("to a an the of be is are sb sth one's someone something (used etc or and in on for with as".split(" "));
  const stem = (w) => w.replace(/(ing|ed|es|s|ly)$/, "");
  const words = (t) => t.toLowerCase().replace(/\([^)]*\)/g, " ").split(/[^a-z']+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);
  function gradeEn(input, x) {
    const u = input.trim().toLowerCase();
    if (!u) return { ok: false, why: "blank" };
    const gloss = x.en.toLowerCase();
    if (gloss.includes(u)) return { ok: true };
    const g = new Set(words(gloss));
    const uw = words(u);
    if (uw.some((w) => g.has(w))) return { ok: true };
    return { ok: null }; // unsure, learner/teacher decides
  }

  function renderTest(root, s) {
    const items = HY.shuffle(s.words);
    const rows = items.map((w, i) => {
      const py = h("input", { type: "text", class: "t-py", placeholder: "pinyin + tones", autocomplete: "off", spellcheck: "false", "aria-label": `Pinyin for ${i + 1}` });
      const en = h("input", { type: "text", class: "t-en", placeholder: "English", autocomplete: "off", "aria-label": `English for ${i + 1}` });
      const res = h("div", { class: "t-res" });
      const row = h("div", { class: "t-row" }, h("span", { class: "t-n" }, `${i + 1}.`), h("b", { class: "t-han" }, w), py, en, res);
      return { w, py, en, res, row, x: HY.word(w) };
    });
    const submit = h("button", { class: "btn primary", type: "button", onclick: grade }, "Hand in ", icon("check"));
    const scoreEl = h("div", { class: "t-score" });
    root.append(
      classTop(s, 3),
      h("div", { class: "test-sheet", style: { "--rows": Math.ceil(rows.length / (rows.length > 6 ? 2 : 1)) } },
        h("div", { class: `test-grid ${rows.length > 6 ? "two" : ""}` }, rows.map((r) => r.row))),
      h("footer", { class: "class-foot" },
        h("span", { class: "muted hint" }, "Type tone numbers (ma3) or marks (mǎ). Neutral tone: 5 or no number. Tab moves between boxes."),
        scoreEl, submit));
    rows[0].py.focus();
    rows.forEach((r, i) => {
      r.en.addEventListener("keydown", (e) => { if (e.key === "Enter") (rows[i + 1] ? rows[i + 1].py : submit).focus(); });
      r.py.addEventListener("keydown", (e) => { if (e.key === "Enter") r.en.focus(); });
    });
    let graded = false;
    function tally() {
      const n = rows.filter((r) => r.pyOk && r.enOk).length;
      scoreEl.replaceChildren(h("b", {}, `${n} / ${rows.length}`), h("span", { class: "muted" }, " fully correct"));
      return n / rows.length;
    }
    function grade() {
      if (graded) return;
      graded = true;
      rows.forEach((r) => {
        const p = gradePy(r.py.value, r.x), e = gradeEn(r.en.value, r.x);
        r.pyOk = p.ok;
        r.enOk = e.ok === true;
        r.py.classList.add(p.ok ? "ok" : "no");
        r.en.classList.add(e.ok ? "ok" : e.ok === null ? "unsure" : "no");
        r.py.readOnly = r.en.readOnly = true;
        const fix = h("button", { class: "link small", type: "button", hidden: e.ok === true, onclick: () => { r.enOk = true; r.en.className = "t-en ok"; fix.remove(); save(); } }, "my English was right");
        r.res.replaceChildren(
          h("span", { class: "t-ans", html: `${HY.pyHTML(r.x.py)} · ${HY.esc(r.x.en.split(" · ").slice(0, 2).join(" · "))}` }),
          !p.ok ? h("span", { class: "t-why" }, { blank: "left blank", sound: "wrong syllables", tones: "check the tones", "no tones": "tones missing" }[p.why]) : null,
          fix);
        r.row.querySelector(".t-han").setAttribute("data-say", r.w);
      });
      submit.replaceWith(h("button", { class: "btn primary", type: "button", onclick: () => HY.go("class") }, "Done"));
      const sc = save();
      HY.sfx(sc === 1 ? "done" : sc >= 0.7 ? "ok" : "no");
    }
    function save() {
      const score = tally();
      const r = rec(s.id);
      const today = HY.today();
      const last = r.tests[r.tests.length - 1];
      if (last && last.day === today && last.live) Object.assign(last, { score });
      else r.tests.push({ at: Date.now(), day: today, score, live: true });
      r.testDue = null;
      // anything missed goes straight back into review
      rows.filter((x) => !(x.pyOk && x.enOk)).forEach((x) => {
        if (!HY.card(x.w)) HY.addCard(x.w);
        else HY.state.cards[x.w].due = Date.now();
      });
      HY.save();
      HY.updateBadges();
      return score;
    }
  }

  HY.views.class = {
    render(root, id, step) {
      drill = null;
      HY.views.class._keys = null;
      if (!id) return renderHome(root);
      const s = setById(id);
      if (!s) return HY.go("class");
      sel = id;
      root.classList.add("view-classwork");
      ({ study: renderStudy, drill: renderDrill, test: renderTest })[step || "study"](root, s);
    },
    keys(e) {
      return HY.views.class._keys ? HY.views.class._keys(e) : false;
    },
    leave() {
      HY.views.class._stop && HY.views.class._stop();
      if (drill) clearTimeout(drill.timer);
      drill = null;
    },
  };
  HY.classSetById = setById;
  HY.classGrade = { py: gradePy, en: gradeEn };
})();
