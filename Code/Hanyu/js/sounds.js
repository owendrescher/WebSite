/* Sounds — tones, the syllable chart, and a tone-hearing trainer. */
(function () {
  const { h, icon } = HY;
  const TABS = { tones: "Tones", changes: "Tone changes", chart: "Syllables", trainer: "Tone trainer" };
  const TONES = [
    { n: 1, name: "First · high level", chao: [5, 5], py: "mā", han: "妈", en: "mother", tip: "Hold it high and flat, like singing one note." },
    { n: 2, name: "Second · rising", chao: [3, 5], py: "má", han: "麻", en: "hemp; numb", tip: "Rises like a surprised “huh?”" },
    { n: 3, name: "Third · low dip", chao: [2, 1, 4], py: "mǎ", han: "马", en: "horse", tip: "In real speech usually just low and creaky; the rise only shows at the end of a phrase." },
    { n: 4, name: "Fourth · falling", chao: [5, 1], py: "mà", han: "骂", en: "to scold", tip: "Sharp drop from the top, like a firm “No!”" },
    { n: 5, name: "Neutral · light", chao: [3], py: "ma", han: "吗", en: "question particle", tip: "Short and unstressed; its pitch depends on the syllable before." },
  ];
  const INITIALS = [["b", "p", "m", "f"], ["d", "t", "n", "l"], ["g", "k", "h"], ["j", "q", "x"], ["zh", "ch", "sh", "r"], ["z", "c", "s"], ["y", "w"], ["∅"]];
  const ALL_INITIALS = INITIALS.flat().filter((i) => i !== "∅").sort((a, b) => b.length - a.length);
  let tab = "tones", trainer = null;

  function contour(chao, n) {
    const W = 120, H = 80, y = (v) => H - 8 - ((v - 1) / 4) * (H - 16);
    const pts = chao.length === 1 ? [[W / 2 - 6, y(chao[0])], [W / 2 + 6, y(chao[0])]] : chao.map((v, i) => [14 + (i * (W - 28)) / (chao.length - 1), y(v)]);
    const d = pts.length === 3 ? `M${pts[0]} Q${pts[1][0]},${pts[1][1] + 14} ${pts[2]}` : `M${pts[0]} L${pts[1]}`;
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", `0 0 ${W} ${H}`);
    s.setAttribute("class", `contour t${n}`);
    s.innerHTML = [1, 2, 3, 4, 5].map((v) => `<line x1="6" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" class="staff"/>`).join("") + `<path d="${d}" class="line"/>`;
    return s;
  }

  function tonePairs() {
    const best = {};
    HY.words.forEach((x) => {
      const sy = HY.sylls(x.py);
      if (sy.length !== 2 || [...x.w].length !== 2 || x.lvl > 4 || /[一不]/.test(x.w)) return;
      const k = `${HY.toneOf(sy[0])}${HY.toneOf(sy[1])}`;
      if (!best[k] || x.freq < best[k].freq) best[k] = x;
    });
    return best;
  }

  function renderTones(body) {
    const pairs = tonePairs();
    body.append(
      h("div", { class: "tone-cards" },
        TONES.map((t) =>
          h("button", { class: `tone-card t${t.n}`, type: "button", "data-say": t.han },
            contour(t.chao, t.n),
            h("b", { class: `t${t.n}` }, t.py),
            h("span", { class: "tc-name" }, t.name),
            h("span", { class: "tc-han" }, `${t.han} · ${t.en}`),
            h("small", {}, t.tip)))),
      h("div", { class: "pair-block" },
        h("div", { class: "pair-head" },
          h("span", { class: "eyebrow" }, "Tone pairs: the real unit of practice"),
          h("small", { class: "muted" }, "Tones change shape next to each other. Drill these 20 combinations until each feels automatic. Click to hear.")),
        h("div", { class: "pair-grid" },
          h("span", {}), [1, 2, 3, 4, 5].map((b) => h("span", { class: `ph t${b}` }, b === 5 ? "· neutral" : `+ ${b}`)),
          [1, 2, 3, 4].map((a) => [
            h("span", { class: `ph t${a}` }, `${a} +`),
            [1, 2, 3, 4, 5].map((b) => {
              const x = pairs[`${a}${b}`];
              return x
                ? h("button", { class: "pair", type: "button", "data-say": x.w, title: x.en }, h("b", { html: HY.hanHTML(x.w, x.py) }), h("small", { html: HY.pyHTML(x.py) }))
                : h("span", { class: "pair empty" }, "—");
            }),
          ]))),
      h("p", { class: "muted hint" }, "3 + 3 is spoken 2 + 3 (你好 → ní hǎo). The chart shows the written tones; listen for the change."));
  }

  /* --- tone changes: 你好 and friends --- */
  let changeGroup = 0;
  function renderChanges(body) {
    const G = window.HY_TONE_CHANGES || [];
    const side = h("div", { class: "tc-groups" });
    const main = h("div", { class: "tc-main" });
    const draw = () => {
      const g = G[changeGroup];
      HY.$$(".tc-group", side).forEach((b, i) => b.classList.toggle("on", i === changeGroup));
      main.replaceChildren(
        h("div", { class: "tc-head" },
          h("div", {}, h("span", { class: "eyebrow" }, g.zh), h("h2", {}, g.title), h("p", { class: "muted" }, g.rule)),
          h("button", { class: "btn primary", type: "button", onclick: () => HY.go(`class/TC-${g.id}/drill`) }, icon("mic"), " Drill these")),
        h("div", { class: "tc-grid" },
          g.words.map(([zh, written, spoken, en]) => {
            const changed = written !== spoken;
            return h("div", { class: `tc-card ${changed ? "changed" : ""}` },
              h("b", { class: "tc-han", "data-say": zh, html: HY.hanHTML(zh, spoken) }),
              h("div", { class: "tc-py" },
                changed ? h("span", { class: "tc-written", title: "written" }, HY.joinPy(written)) : null,
                changed ? h("span", { class: "tc-arrow" }, "→") : null,
                h("span", { class: "tc-spoken", html: HY.pyHTML(spoken) })),
              h("small", {}, en),
              h("div", { class: "tc-actions" },
                HY.speaker(zh),
                h("button", { class: "speaker mic", type: "button", title: "Say it", onclick: () => HY.speakCheck(zh, spoken, en) }, icon("mic"))));
          })));
      HY.speakify(main.querySelector(".tc-head p"));
    };
    G.forEach((g, i) => side.append(h("button", { class: "tc-group", type: "button", onclick: () => { changeGroup = i; draw(); } }, h("b", {}, g.zh), h("span", {}, g.title))));
    body.append(h("div", { class: "tc-layout" }, side, main));
    draw();
  }

  function initialOf(syl) {
    for (const i of ALL_INITIALS) if (syl.startsWith(i) && syl.length > i.length) return i;
    return "∅";
  }
  let chartInitial = "zh";
  function renderChart(body) {
    const sylls = Object.keys(window.HY_SYLLABLES || {});
    const grid = h("div", { class: "syl-grid" });
    const draw = () => {
      HY.$$(".ini", body).forEach((b) => b.classList.toggle("on", b.dataset.i === chartInitial));
      const list = sylls.filter((s) => initialOf(s) === chartInitial && s !== "r" && !/^(n|m|ng|hm|hng)$/.test(s));
      grid.replaceChildren(...list.map((s) => {
        const r = HY_SYLLABLES[s];
        return h("div", { class: "syl" },
          h("b", {}, s.replace(/v/g, "ü")),
          h("div", { class: "syl-tones" },
            [1, 2, 3, 4].map((t) => {
              const c = r[t - 1];
              const marked = markTone(s, t);
              return c
                ? h("button", { class: `t${t}`, type: "button", "data-say": c, title: `${marked}: ${c}` }, marked)
                : h("span", { class: "none" }, "·");
            })));
      }));
      grid.style.setProperty("--cols", list.length > 20 ? 6 : list.length > 12 ? 5 : 4);
    };
    body.append(
      h("div", { class: "initials" },
        INITIALS.map((g) => h("div", { class: "ini-group" }, g.map((i) => h("button", { class: "ini", type: "button", "data-i": i, onclick: () => { chartInitial = i; draw(); } }, i))))),
      grid,
      h("p", { class: "muted hint" }, "Each syllable is voiced with the most common character that has that reading. Dots mark syllable–tone combinations no common character uses."));
    draw();
  }
  function markTone(syl, t) {
    const M = { a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", ü: "ǖǘǚǜ" };
    const s = syl.replace(/v/g, "ü");
    let i = s.indexOf("a");
    if (i < 0) i = s.indexOf("e");
    if (i < 0) i = s.includes("ou") ? s.indexOf("o") : Math.max(...[...s].map((c, j) => ("aeiouü".includes(c) ? j : -1)));
    return i < 0 ? s : s.slice(0, i) + M[s[i]][t - 1] + s.slice(i + 1);
  }

  /* --- trainer --- */
  function pool(len) {
    const maxLvl = Math.max(2, (HY.state.settings.level || 1) + 1);
    return HY.words.filter((x) => {
      const sy = HY.sylls(x.py);
      if (sy.length !== len || [...x.w].length !== len || x.lvl > maxLvl || /[一不儿]/.test(x.w)) return false;
      const t = sy.map(HY.toneOf);
      for (let i = 1; i < t.length; i++) if (t[i] === 3 && t[i - 1] === 3) return false; // sandhi makes the answer ambiguous
      return len === 1 ? t[0] !== 5 : true;
    });
  }
  function renderTrainer(body) {
    const len = trainer?.len || 2;
    trainer = { len, list: pool(len), item: null, picks: [], checked: false };
    const area = h("div", { class: "trainer" });
    const score = HY.state.tones;
    body.append(
      h("div", { class: "trainer-top" },
        h("div", { class: "seg-ctl small" },
          [[1, "Single syllables"], [2, "Tone pairs"], [3, "Three syllables"]].map(([n, label]) =>
            h("button", { type: "button", class: n === len ? "on" : "", onclick: () => { trainer.len = n; body.replaceChildren(); renderTrainer(body); } }, label))),
        h("span", { class: "muted", id: "tone-score" }, score.total ? `${Math.round((100 * score.right) / score.total)}% of ${score.total} right` : "Listen, then mark each syllable's tone")),
      area);
    nextItem(area);
  }
  function nextItem(area) {
    const t = trainer;
    t.item = HY.pick(t.list);
    t.picks = Array(t.len).fill(0);
    t.checked = false;
    const answer = HY.sylls(t.item.py).map(HY.toneOf);
    const rows = h("div", { class: "trainer-rows" },
      answer.map((_, i) =>
        h("div", { class: "trow" },
          h("span", { class: "muted" }, `Syllable ${i + 1}`),
          [1, 2, 3, 4, 5].slice(0, t.len === 1 ? 4 : 5).map((n) =>
            h("button", { class: `tbtn t${n}`, type: "button", "data-n": n, onclick: (e) => {
              if (t.checked) return;
              t.picks[i] = n;
              HY.$$("button", e.currentTarget.parentElement).forEach((b) => b.classList.toggle("on", b === e.currentTarget));
              checkBtn.disabled = t.picks.some((p) => !p);
            } }, n === 5 ? "·" : ["ˉ", "ˊ", "ˇ", "ˋ"][n - 1], h("small", {}, n === 5 ? "neutral" : String(n)))))));
    const reveal = h("div", { class: "trainer-reveal" });
    const checkBtn = h("button", { class: "btn primary", type: "button", disabled: true, onclick: () => {
      t.checked = true;
      const ok = t.picks.every((p, i) => p === answer[i]);
      HY.state.tones.total++;
      if (ok) HY.state.tones.right++;
      HY.sfx(ok ? "ok" : "no");
      HY.save();
      HY.$$(".trow", rows).forEach((row, i) => HY.$$(".tbtn", row).forEach((b) => {
        const n = +b.dataset.n;
        if (n === answer[i]) b.classList.add("right");
        else if (n === t.picks[i]) b.classList.add("wrong");
      }));
      reveal.replaceChildren(
        h("div", { class: `tr-res ${ok ? "ok" : "no"}` }, ok ? "对了!" : "再听一下"),
        h("div", { class: "tr-word", "data-say": t.item.w, html: HY.hanHTML(t.item.w, t.item.py) }),
        h("div", { class: "tr-py", html: HY.pyHTML(t.item.py) }),
        h("div", { class: "muted" }, t.item.en));
      const s = HY.state.tones;
      HY.$("#tone-score").textContent = `${Math.round((100 * s.right) / s.total)}% of ${s.total} right`;
      checkBtn.replaceWith(nextBtn);
      nextBtn.focus();
    } }, "Check");
    const nextBtn = h("button", { class: "btn primary", type: "button", onclick: () => nextItem(area) }, "Next ", icon("right"));
    area.replaceChildren(
      h("button", { class: "big-play", type: "button", onclick: () => HY.say(t.item.w, { rate: 0.75 }), "aria-label": "Play again" }, icon("sound"), h("span", {}, "Play again (R)")),
      rows,
      h("div", { class: "quiz-actions" }, checkBtn),
      reveal);
    setTimeout(() => HY.say(t.item.w, { rate: 0.75 }), 250);
  }

  HY.views.sounds = {
    render(root, sub) {
      tab = TABS[sub] ? sub : tab;
      const body = h("div", { class: `sounds-body sb-${tab}` });
      root.append(
        h("header", { class: "page-head compact" },
          h("div", { class: "title-block" }, h("span", { class: "eyebrow" }, "发音 · sounds"), h("h1", {}, "Hear it before you read it")),
          h("div", { class: "seg-ctl" }, Object.entries(TABS).map(([k, v]) => h("a", { href: `#sounds/${k}`, class: k === tab ? "on" : "" }, v)))),
        body);
      ({ tones: renderTones, changes: renderChanges, chart: renderChart, trainer: renderTrainer })[tab](body);
      if (!HY.hasAudio()) body.prepend(h("div", { class: "warn" }, "This browser has no speech synthesis, so audio is unavailable."));
    },
    keys(e) {
      if (tab !== "trainer" || !trainer?.item) return;
      if (e.key === "r" || e.key === "R") return HY.say(trainer.item.w, { rate: 0.75 }), true;
      if (e.key === "Enter") { const b = HY.$(".trainer .quiz-actions .btn, .trainer .btn.primary:not([disabled])"); b && !b.disabled && b.click(); return true; }
      if (/^[1-5]$/.test(e.key) && !trainer.checked) {
        const i = trainer.picks.findIndex((p) => !p);
        const row = HY.$$(".trow")[i < 0 ? trainer.len - 1 : i];
        const b = row && HY.$(`.tbtn[data-n="${e.key}"]`, row);
        b && b.click();
        return true;
      }
    },
  };
})();
