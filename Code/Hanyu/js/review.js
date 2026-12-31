/* Review — spaced repetition over words from lessons and graded vocabulary. */
(function () {
  const { h, icon } = HY;
  const MODES = {
    read: { zh: "读", label: "Read", hint: "See the characters, recall sound and meaning" },
    listen: { zh: "听", label: "Listen", hint: "Hear it, recall the word and meaning" },
    recall: { zh: "写", label: "Recall", hint: "See the meaning, produce the Chinese" },
  };
  let q = [], cur = null, revealed = false, mode = "read", done = 0, card, gradeRow;

  function front(x) {
    if (mode === "read") return h("div", { class: "rv-han", html: HY.hanHTML(x.w, x.py) });
    if (mode === "listen") return h("button", { class: "rv-listen", type: "button", "data-say": x.w }, icon("sound"), h("span", {}, "Play again (space reveals)"));
    return h("div", { class: "rv-en" }, x.en);
  }
  function back(x) {
    const c = HY.card(x.w);
    return h("div", { class: "rv-back" },
      mode !== "read" ? h("div", { class: "rv-han small", html: HY.hanHTML(x.w, x.py), "data-say": x.w }) : null,
      h("div", { class: "rv-py", html: x.py.includes(" ") ? HY.pyHTML(x.py) : HY.esc(x.py) }),
      mode !== "recall" ? h("div", { class: "rv-en" }, x.en) : null,
      h("div", { class: "rv-chars" },
        [...x.w].filter(HY.isHan).map((ch) => {
          const cx = HY.charMap.get(ch);
          return h("span", { class: "rv-char" }, h("b", {}, ch), h("small", {}, cx ? `${cx.py} ${cx.en.split(" · ")[0]}` : ""));
        })),
      h("div", { class: "rv-meta" }, x.lvl ? HY.levelName(x.lvl) : "lesson word", c && c.lapses ? ` · missed ${c.lapses}×` : ""));
  }

  function next() {
    q = HY.dueCards();
    if (cur && q[0] === cur && q.length > 1) q.push(q.shift()); // avoid immediate repeat
    cur = q[0] || null;
    revealed = false;
    draw();
  }

  function draw() {
    const counter = HY.$("#rv-count");
    if (counter) counter.textContent = `${q.length} due · ${done} done this session`;
    if (!cur) return drawEmpty();
    const x = HY.word(cur);
    if (!x) {
      delete HY.state.cards[cur];
      HY.save();
      return next();
    }
    const c = HY.card(cur);
    card.replaceChildren(
      h("span", { class: "rv-tag" }, c.reps === 0 ? "new" : c.ivl < 1 ? "learning" : `interval ${HY.fmtWait(c.ivl * 864e5)}`),
      front(x),
      revealed ? back(x) : h("button", { class: "btn reveal", type: "button", onclick: reveal }, "Show answer ", h("kbd", {}, "space")));
    gradeRow.replaceChildren(
      ...(revealed
        ? [["Again", 1], ["Hard", 2], ["Good", 3], ["Easy", 4]].map(([label, g]) =>
            h("button", { class: `grade g${g}`, type: "button", onclick: () => grade(g) },
              h("b", {}, label), h("small", {}, HY.fmtWait(HY.preview(c, g))), h("kbd", {}, String(g))))
        : []));
    if (mode === "listen" || (revealed && mode !== "listen")) HY.say(x.w);
    HY.updateBadges();
  }
  function reveal() {
    if (!cur || revealed) return;
    revealed = true;
    draw();
  }
  function grade(g) {
    if (!cur || !revealed) return;
    HY.grade(cur, g);
    done++;
    next();
  }

  function drawEmpty() {
    const total = Object.keys(HY.state.cards).length;
    const soon = Object.values(HY.state.cards).map((c) => c.due).sort((a, b) => a - b)[0];
    const lvl = Math.max(1, HY.state.settings.level || 1);
    const left = Math.max(0, HY.state.settings.newPerDay - HY.newToday());
    const nl = HY.nextLesson();
    gradeRow.replaceChildren();
    card.replaceChildren(
      h("div", { class: "seal big" }, total ? "完" : "始"),
      h("h2", {}, total ? "Nothing due right now" : "Your review deck is empty"),
      h("p", { class: "muted" }, total ? `${total} words in your deck. Next card ${soon ? "in " + HY.fmtWait(soon - Date.now()) : "soon"}.` : "Lessons add their words here automatically. You can also pull new words straight from the HSK list, most frequent first."),
      h("div", { class: "rv-add" },
        h("button", { class: "btn primary", type: "button", onclick: () => addNew(left || 5) }, icon("plus"), ` Add ${left || 5} new words`),
        h("label", { class: "inline-select" }, "from ",
          h("select", { onchange: (e) => { HY.state.settings.level = +e.target.value; HY.save(); } },
            [1, 2, 3, 4, 5, 6, 7].map((l) => h("option", { value: l, selected: l === lvl }, `up to ${HY.levelName(l)}`)))),
        nl ? h("button", { class: "btn ghost", type: "button", onclick: () => HY.go(`lesson/${nl.id}`) }, `Or take a lesson: ${nl.title}`) : null));
  }
  function addNew(n) {
    const words = HY.nextNewWords(n);
    words.forEach((x) => HY.addCard(x.w));
    HY.toast(`Added ${words.map((x) => x.w).join("、")}`);
    next();
  }

  HY.views.review = {
    render(root) {
      done = 0;
      cur = null;
      card = h("div", { class: "rv-card" });
      gradeRow = h("div", { class: "grades" });
      root.append(
        h("header", { class: "page-head compact" },
          h("div", { class: "title-block" }, h("span", { class: "eyebrow" }, "复习 · review"), h("h1", {}, "Spaced repetition"), h("small", { id: "rv-count", class: "muted" }, "")),
          h("div", { class: "seg-ctl", role: "tablist" },
            Object.entries(MODES).map(([k, m]) =>
              h("button", { type: "button", class: k === mode ? "on" : "", title: m.hint, onclick: (e) => {
                mode = k;
                HY.$$(".seg-ctl button").forEach((b) => b.classList.toggle("on", b === e.currentTarget));
                revealed = false;
                draw();
              } }, h("b", {}, m.zh), " ", m.label)))),
        h("div", { class: "rv-wrap" }, card, gradeRow),
        h("p", { class: "muted hint center" }, "Space to reveal · 1 Again · 2 Hard · 3 Good · 4 Easy. Be honest: “Again” is how the schedule learns."));
      next();
    },
    keys(e) {
      if (e.key === " " || e.key === "Enter") return revealed ? grade(3) : reveal(), true;
      if (/^[1-4]$/.test(e.key) && revealed) return grade(+e.key), true;
      if (e.key === "r" && cur) return HY.say(cur), true;
    },
  };
})();
