/* Flow — passive, timed exposure: a word appears, then its sound, pinyin and meaning. */
(function () {
  const { h, icon } = HY;
  let timer = null, playing = true, lvl = null, speed = 1, src = "level", stageEl, history = [], hi = -1;
  const PACE = [ // ms: pinyin appears, meaning appears, next word
    [1800, 3400, 6000],
    [1200, 2300, 4200],
    [800, 1500, 2800],
  ];

  function pool() {
    if (src === "deck") {
      const d = Object.keys(HY.state.cards).map(HY.word).filter(Boolean);
      if (d.length) return d;
    }
    return HY.words.filter((x) => x.lvl === lvl);
  }
  function pickWord() {
    const p = pool();
    // weight towards frequent words: pick the min-frequency of two random draws
    const a = HY.pick(p), b = HY.pick(p);
    return (a.freq || 1e9) < (b.freq || 1e9) ? a : b;
  }

  function showWord(x) {
    clearTimeout(timer);
    const [tPy, tEn, tNext] = PACE[speed];
    const chars = [...x.w].filter(HY.isHan);
    const node = h("div", { class: "flow-card" },
      h("div", { class: "flow-han", html: HY.hanHTML(x.w, x.py), "data-say": x.w, style: { "--n": Math.max(1, chars.length) } }),
      h("div", { class: "flow-py fade", html: HY.pyHTML(x.py) }),
      h("div", { class: "flow-en fade" }, x.en),
      h("div", { class: "flow-meta fade" },
        x.lvl ? h("span", {}, HY.levelName(x.lvl)) : null,
        x.cls ? h("span", {}, `量词 ${[...x.cls].join(" ")}`) : null,
        HY.card(x.w) ? h("span", {}, "in your deck") : h("button", { class: "link", type: "button", onclick: (e) => { HY.addCard(x.w); e.currentTarget.replaceWith(h("span", {}, "added")); HY.updateBadges(); } }, "+ add to review")));
    stageEl.replaceChildren(node);
    HY.say(x.w);
    const [py, en, meta] = HY.$$(".fade", node);
    const step = (el, t) => setTimeout(() => el.classList.add("in"), playing ? t : 0);
    step(py, tPy);
    step(en, tEn);
    step(meta, tEn);
    if (playing) timer = setTimeout(forward, tNext);
  }
  function forward() {
    if (hi < history.length - 1) hi++;
    else { history.push(pickWord()); hi = history.length - 1; if (history.length > 200) { history.shift(); hi--; } }
    showWord(history[hi]);
  }
  function back() {
    if (hi > 0) { hi--; showWord(history[hi]); }
  }
  function toggle() {
    playing = !playing;
    const b = HY.$("#flow-play");
    if (b) b.replaceChildren(icon(playing ? "pause" : "play"));
    if (playing) timer = setTimeout(forward, 900);
    else { clearTimeout(timer); HY.$$(".flow-card .fade").forEach((e) => e.classList.add("in")); }
  }

  HY.views.flow = {
    render(root) {
      lvl = lvl || Math.max(1, HY.state.settings.level || 1);
      stageEl = h("div", { class: "flow-stage" });
      const controls = h("div", { class: "flow-controls" },
        h("div", { class: "seg-ctl small" },
          [1, 2, 3, 4, 5, 6, 7].map((l) => h("button", { type: "button", class: src === "level" && l === lvl ? "on" : "", onclick: (e) => { lvl = l; src = "level"; mark(e); restart(); } }, l === 7 ? "7–9" : `HSK ${l}`)),
          h("button", { type: "button", class: src === "deck" ? "on" : "", onclick: (e) => { src = "deck"; mark(e); restart(); } }, "My deck")),
        h("div", { class: "flow-buttons" },
          h("button", { class: "icon-btn", type: "button", "aria-label": "Previous word", onclick: back }, icon("left")),
          h("button", { id: "flow-play", class: "icon-btn big", type: "button", "aria-label": "Play or pause", onclick: toggle }, icon(playing ? "pause" : "play")),
          h("button", { class: "icon-btn", type: "button", "aria-label": "Next word", onclick: forward }, icon("right"))),
        h("div", { class: "seg-ctl small" },
          ["Slow", "Steady", "Brisk"].map((s, i) => h("button", { type: "button", class: i === speed ? "on" : "", onclick: (e) => { speed = i; mark(e); } }, s))));
      function mark(e) { HY.$$("button", e.currentTarget.parentElement).forEach((b) => b.classList.toggle("on", b === e.currentTarget)); }
      function restart() { history = []; hi = -1; forward(); }
      root.append(
        h("header", { class: "page-head compact" },
          h("div", { class: "title-block" }, h("span", { class: "eyebrow" }, "流 · exposure flow"), h("h1", {}, "Let the words wash over you")),
          h("p", { class: "muted flow-explain" }, "Read the characters first. Try to recall the sound before it plays, and the meaning before it appears. Space pauses, arrows step.")),
        stageEl, controls);
      restart();
    },
    keys(e) {
      if (e.key === " ") return toggle(), true;
      if (e.key === "ArrowRight") return forward(), true;
      if (e.key === "ArrowLeft") return back(), true;
    },
    leave() { clearTimeout(timer); },
  };
})();
