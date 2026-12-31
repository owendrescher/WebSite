/* Listen — dialogues, calls and broadcasts read by a cast of distinct voices, then comprehension questions.
   Each speaker gets their own voice where the system has several Chinese voices, and always their own
   pitch and pace, so two people in one dialogue never sound alike even with a single installed voice. */
(function () {
  const { h, icon } = HY;
  const L = () => window.HY_LISTENING || [];
  const KIND = { dialogue: "对话", phone: "电话", announcement: "广播", interview: "采访", news: "新闻", voicemail: "留言", debate: "讨论", story: "故事", lecture: "讲座", drama: "广播剧", crosstalk: "相声", podcast: "播客" };
  const COLORS = ["#ef5a45", "#62a0f2", "#63be8d", "#d9a54a"];
  let lvl = null, showText = false, slow = false;
  let run = 0, playing = false, li = 0, plays = 0, cast = null, item = null;

  /* ---------- casting ---------- */
  const voiceGender = (v) =>
    /Xiaoshuang|Yunxia|Xiaoyou/i.test(v.name) ? "child"
      : /female|Xiao|Huihui|Yaoyao|Tingting|Meijia|Lili|Google 普通话|女/i.test(v.name) ? "f"
      : /\bmale|Yun|Kangkang|男/i.test(v.name) ? "m" : "?";
  // pitch and pace for each kind of person, relative to a voice of the same gender
  const PROFILE = {
    "m-child": [1.45, 1.05], "m-young": [0.95, 1.06], "m-adult": [0.82, 1], "m-old": [0.7, 0.86],
    "f-child": [1.6, 1.05], "f-young": [1.22, 1.06], "f-adult": [1.06, 1], "f-old": [0.94, 0.86],
  };
  function castFor(it) {
    const vs = HY.voices();
    const used = new Map();
    const quality = (v) => (/Natural|Online|Neural|Google/i.test(v.name) ? 2 : 0) + (v.name === (HY.voice() || {}).name ? 1 : 0);
    const out = it.speakers.map((sp, i) => {
      const g = sp.age === "child" ? "child" : sp.gender;
      const g2 = sp.age === "child" ? "f" : sp.gender; // a child sounds closer to a woman's voice than a man's
      const pick = vs.slice().sort((a, b) =>
        (used.get(a.name) || 0) - (used.get(b.name) || 0) ||
        (voiceGender(b) === g) - (voiceGender(a) === g) ||
        (voiceGender(b) === g2) - (voiceGender(a) === g2) ||
        quality(b) - quality(a))[0] || null;
      if (pick) used.set(pick.name, (used.get(pick.name) || 0) + 1);
      let [pitch, rate] = PROFILE[`${sp.gender}-${sp.age || "adult"}`] || [1, 1];
      const vg = pick ? voiceGender(pick) : "?";
      const kid = sp.age === "child";
      if (vg === "child") pitch = kid ? 1.05 : sp.gender === "m" ? 0.62 : 0.85; // a child voice is already high
      else if (sp.gender === "m" && !kid && vg !== "m") pitch *= 0.72; // a man read by a female voice needs a bigger push
      else if (vg === "m" && (sp.gender === "f" || kid)) pitch = Math.min(1.6, pitch * 1.3);
      return { ...sp, color: COLORS[i % COLORS.length], voice: pick, pitch, rate, vg };
    });
    // speakers sharing one voice are spread at least GAP apart in pitch, keeping their low-to-high order
    const GAP = 0.3;
    const groups = new Map();
    out.forEach((s) => { const k = s.voice ? s.voice.name : ""; groups.set(k, (groups.get(k) || []).concat(s)); });
    groups.forEach((g) => {
      g.sort((a, b) => a.pitch - b.pitch);
      for (let i = 1; i < g.length; i++) g[i].pitch = Math.max(g[i].pitch, g[i - 1].pitch + GAP);
      const over = g[g.length - 1].pitch - 2;
      if (over > 0) g.forEach((s) => (s.pitch -= over));
      g.forEach((s) => (s.pitch = Math.max(0.3, s.pitch)));
      // if a group is so crowded that pitch alone can't part them, vary pace as well
      if (g.length > 3) g.forEach((s, i) => (s.rate *= i % 2 ? 0.92 : 1.06));
    });
    return out;
  }
  const short = (v) => (v ? v.name.replace(/^(Microsoft|Google)\s*/i, "").replace(/\s*(Online|\(Natural\)|-).*$/i, "").trim() : "default voice");

  /* ---------- list ---------- */
  function renderList(root) {
    lvl = lvl || Math.max(1, Math.min(7, HY.state.settings.level || 1));
    const all = L().filter((t) => t.level === lvl);
    const done = HY.state.listening || {};
    const nVoices = HY.voices().length;
    root.append(
      h("header", { class: "page-head compact" },
        h("div", { class: "title-block" }, h("span", { class: "eyebrow" }, "听力 · listening"), h("h1", {}, "Hear who says what, then answer")),
        h("div", { class: "words-tools" },
          h("div", { class: "seg-ctl small" }, [1, 2, 3, 4, 5, 6, 7].map((l) => h("button", { type: "button", class: l === lvl ? "on" : "", onclick: () => { lvl = l; HY.render(); } }, l === 7 ? "7–9" : `HSK ${l}`))))),
      h("div", { class: "reading-grid", style: { "--rows": Math.max(2, Math.ceil(all.length / 5)) } },
        all.length
          ? all.map((t) => {
              const best = done[t.id];
              return h("button", { class: "reading-tile listen-tile", type: "button", onclick: () => HY.go(`listen/${t.id}`) },
                h("span", { class: "eyebrow" }, `${KIND[t.kind] || t.kind} · ${t.lines.length} lines`),
                h("b", {}, t.zh),
                h("span", { class: "rt-title" }, t.title),
                h("div", { class: "lt-cast" }, t.speakers.map((s, i) => h("span", { style: { "--c": COLORS[i % COLORS.length] } }, h("i", {}), s.name))),
                best != null ? h("i", { class: "rt-score" }, `${Math.round(best * 100)}%`) : null);
            })
          : h("div", { class: "empty" }, window.HY_LISTENING ? "No listening at this level yet." : "Listening content is missing.")),
      h("p", { class: "muted hint center" },
        nVoices > 1 ? `Listen first with the transcript hidden: ${nVoices} Chinese voices found, so speakers get different voices.`
          : nVoices === 1 ? "Listen first with the transcript hidden. Only one Chinese voice is installed, so speakers are told apart by pitch and pace: add more voices in your OS (or use Edge) for real variety."
          : "No Chinese voice found: install one in your OS speech settings (Edge has several built in)."));
  }

  /* ---------- player ---------- */
  function renderItem(root, t) {
    item = t;
    cast = castFor(t);
    const by = { get: (id) => cast.find((c) => c.id === id) }; // live, so a late recast takes effect
    li = 0; plays = 0; stop();
    const notes = new Map((t.notes || []).map((n) => [n[0], n]));
    const solo = cast.length === 1;

    const castEl = h("div", { class: `ls-cast n${cast.length}` }, cast.map((c) =>
      h("button", { class: "ls-person", type: "button", "data-sp": c.id, style: { "--c": c.color }, title: "Hear this voice", onclick: () => sample(c) },
        h("span", { class: "ls-avatar" }, [...c.name][0]),
        h("span", { class: "ls-who" }, h("b", {}, c.name), h("small", {}, c.role || ""), h("small", { class: "ls-voice" }, `${short(c.voice)} · ${c.pitch < 0.9 ? "low" : c.pitch > 1.15 ? "high" : "mid"}${c.rate < 0.95 ? " · slow" : ""}`)))));
    const lineEl = h("div", { class: "ls-text" });
    const timeline = h("div", { class: "ls-timeline" }, t.lines.map(([sp, txt], i) =>
      h("button", { type: "button", style: { "--c": by.get(sp).color, flex: String(Math.max(3, [...txt].length)) }, title: `Line ${i + 1}`, onclick: () => { stop(); li = i; drawLine(); playOne(i); } })));
    const playBtn = h("button", { class: "btn primary ls-play", type: "button", onclick: toggle }, icon("play"), " Play");
    const playsEl = h("small", { class: "muted" });
    const textBtn = h("button", { class: `pill-toggle ${showText ? "on" : ""}`, type: "button", onclick: (e) => { showText = !showText; e.currentTarget.classList.toggle("on", showText); drawText(); } }, "文本 transcript");
    const slowBtn = h("button", { class: `pill-toggle ${slow ? "on" : ""}`, type: "button", onclick: (e) => { slow = !slow; e.currentTarget.classList.toggle("on", slow); } }, "慢 slower");
    const qPanel = h("div", { class: "q-panel" });

    root.append(
      h("header", { class: "lesson-top" },
        h("button", { class: "icon-btn", type: "button", "aria-label": "Back to listening", onclick: () => HY.go("listen") }, icon("close")),
        h("div", { class: "lesson-title" }, h("small", {}, `${HY.levelName(t.level)} · ${KIND[t.kind] || t.kind}`), h("b", {}, `${t.zh} · ${t.title}`)),
        h("div", { class: "read-tools" }, slowBtn, textBtn)),
      h("div", { class: "reader-body" },
        h("div", { class: "ls-stage" },
          h("p", { class: "ls-setting" }, t.setting || ""),
          castEl,
          lineEl,
          timeline,
          h("div", { class: "ls-controls" },
            h("button", { class: "icon-btn", type: "button", "aria-label": "Previous line", title: "Previous line (←)", onclick: () => step(-1) }, icon("left")),
            playBtn,
            h("button", { class: "icon-btn", type: "button", "aria-label": "Next line", title: "Next line (→)", onclick: () => step(1) }, icon("right")),
            h("button", { class: "btn ghost", type: "button", title: "Replay this line (L)", onclick: () => { stop(); playOne(li); } }, icon("undo"), " Line"),
            playsEl)),
        qPanel));

    function drawText() {
      if (!showText) {
        // no words: just who is talking and how long the line is
        const [sp, txt] = t.lines[li];
        const c = by.get(sp);
        lineEl.className = "ls-text hidden-text";
        lineEl.replaceChildren(
          h("div", { class: "ls-now", style: { "--c": c.color } },
            h("span", { class: "ls-avatar sm" }, [...c.name][0]),
            h("div", { class: "ls-bars" }, Array.from({ length: Math.min(24, Math.max(4, Math.round([...txt].length / 2))) }, (_, i) => h("i", { style: { "--d": `${(i * 53) % 400}ms` } })))),
          h("small", { class: "muted" }, `Line ${li + 1} of ${t.lines.length} · transcript hidden: answer from what you hear`));
        return;
      }
      lineEl.className = `ls-text chat ${solo ? "solo" : ""}`;
      const order = cast.map((c) => c.id);
      lineEl.replaceChildren(...t.lines.map(([sp, txt], i) => {
        const c = by.get(sp);
        return h("div", { class: `ls-bubble ${!solo && order.indexOf(sp) % 2 ? "r" : ""} ${i === li ? "now" : ""}`, "data-li": i, style: { "--c": c.color } },
          solo ? null : h("small", {}, c.name),
          h("p", {}, HY.reader.segment(txt, notes).map((s) => {
            if (!s.g) return s.t;
            const el = h("span", { class: `rw ${s.g.note ? "noted" : ""}`, onclick: (e) => { e.stopPropagation(); HY.reader.showGloss(el, s.g); } }, s.t);
            return el;
          })));
      }));
      requestAnimationFrame(fitChat);
    }
    function fitChat() {
      if (!showText) return;
      let size = 22;
      lineEl.style.fontSize = size + "px";
      while (size > 17 && lineEl.scrollHeight > lineEl.clientHeight + 1) lineEl.style.fontSize = --size + "px";
      // long dialogues don't shrink below a readable size; the transcript follows the current line instead
      const cur = lineEl.querySelector(".ls-bubble.now");
      if (cur && lineEl.scrollHeight > lineEl.clientHeight + 1) lineEl.scrollTo({ top: cur.offsetTop - lineEl.clientHeight / 2 + cur.offsetHeight / 2, behavior: "smooth" });
    }
    function drawLine() {
      castEl.querySelectorAll(".ls-person").forEach((p) => p.classList.toggle("talking", playing && p.dataset.sp === t.lines[li][0]));
      timeline.querySelectorAll("button").forEach((b, i) => { b.classList.toggle("now", i === li); b.classList.toggle("past", i < li); });
      lineEl.classList.toggle("playing", playing);
      if (showText) {
        lineEl.querySelectorAll(".ls-bubble").forEach((b) => b.classList.toggle("now", +b.dataset.li === li));
        fitChat();
      } else drawText();
      playBtn.replaceChildren(icon(playing ? "pause" : "play"), playing ? " Pause" : li > 0 && li < t.lines.length - 1 ? " Resume" : plays ? " Play again" : " Play");
      playsEl.textContent = plays ? `heard ${plays}×` : "";
    }
    const opts = (c) => ({ voice: c.voice, pitch: c.pitch, rate: (HY.state.settings.rate || 0.9) * c.rate * (slow ? 0.75 : 1) });
    async function playFrom(start) {
      const my = ++run;
      playing = true;
      for (li = start; li < t.lines.length; li++) {
        drawLine();
        const [sp, txt] = t.lines[li];
        await HY.sayAsync(txt, opts(by.get(sp)));
        if (my !== run) return;
        // a longer pause when the speaker changes, like a real turn
        const next = t.lines[li + 1];
        await new Promise((r) => setTimeout(r, next && next[0] !== sp ? 520 : 260));
        if (my !== run) return;
      }
      li = t.lines.length - 1;
      playing = false;
      plays++;
      drawLine();
      if (plays === 1 && showText === false) HY.toast("Heard it once: answer what you can, then play it again.");
    }
    async function playOne(i) {
      const my = ++run;
      playing = true;
      li = i;
      drawLine();
      await HY.sayAsync(t.lines[i][1], opts(by.get(t.lines[i][0])));
      if (my !== run) return;
      playing = false;
      drawLine();
    }
    function sample(c) {
      stop();
      const mine = t.lines.find((l) => l[0] === c.id);
      HY.say(mine ? mine[1] : `我是${c.name}。`, opts(c));
    }
    function toggle() {
      if (playing) return stop(), drawLine();
      playFrom(li >= t.lines.length - 1 ? 0 : li);
    }
    function step(d) {
      const wasPlaying = playing;
      stop();
      li = Math.max(0, Math.min(t.lines.length - 1, li + d));
      wasPlaying ? playFrom(li) : (drawLine(), playOne(li));
    }
    const keys = (e) => {
      if (e.key === " " && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return toggle(), true;
      if (e.key === "ArrowLeft") return step(-1), true;
      if (e.key === "ArrowRight") return step(1), true;
      if (e.key === "l" || e.key === "L") return stop(), playOne(li), true;
      if (e.key === "t" || e.key === "T") return textBtn.click(), true;
      return false;
    };

    drawText();
    drawLine();
    HY.quiz(qPanel, t.questions || [], {
      id: t.id, store: "listening", eyebrow: "听力",
      setKeys: (fn) => (HY.views.listen._keys = (e) => keys(e) || fn(e)),
      words: () => t.lines.flatMap(([, txt]) => HY.reader.segment(txt, notes).filter((s) => s.g).map((s) => s.t)), level: t.level,
      wordsLabel: "New words you heard",
      note: (s) => s === 1 ? "Full marks. Turn on the transcript and shadow the lines you found hard." : "Play it again with the transcript on, and listen for the lines the explanations quote.",
      more: ["More listening", "listen"],
      onScore: () => { if (!showText) textBtn.click(); },
    });
  }
  function stop() {
    run++;
    playing = false;
    if (window.speechSynthesis) speechSynthesis.cancel();
  }

  HY.views.listen = {
    render(root, id) {
      HY.views.listen._keys = null;
      const t = id && L().find((x) => x.id === id);
      if (t) {
        renderItem(root, t);
        // voices load late in some browsers: recast once they arrive
        if (!HY.voices().length) {
          const recast = () => {
            if (item !== t || location.hash !== `#listen/${id}`) return document.removeEventListener("hy:voices", recast);
            if (!HY.voices().length) return;
            document.removeEventListener("hy:voices", recast);
            cast = castFor(t);
            if (!playing && !HY.$(".q-panel .option.right")) HY.render(); // only if nothing has been answered yet
          };
          document.addEventListener("hy:voices", recast);
        }
      } else renderList(root);
    },
    keys(e) { return HY.views.listen._keys ? HY.views.listen._keys(e) : false; },
    leave() { stop(); HY.reader.close(); },
  };
  HY.listenCast = castFor;
})();
