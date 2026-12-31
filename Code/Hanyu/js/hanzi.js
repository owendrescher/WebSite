/* Hanzi — the 3,000 most frequent characters, with exact stroke order and tracing. */
(function () {
  const { h, icon } = HY;
  let idx = 0, writer = null, outline = true, statusEl, box, info, ro;

  function status(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  function makeWriter(ch) {
    box.querySelector(".hw")?.remove();
    const target = h("div", { class: "hw" });
    box.append(target);
    writer = null;
    if (!window.HanziWriter) return status("Stroke library failed to load.");
    const size = Math.floor(box.clientWidth);
    if (size < 40) return;
    status("Loading strokes…");
    writer = HanziWriter.create(target, ch, {
      width: size, height: size, padding: size * 0.06,
      showOutline: outline, showCharacter: false,
      strokeColor: "#f3e7d3", outlineColor: "rgba(243,231,211,.13)", radicalColor: "#e8a33d",
      highlightColor: "#e8503a", drawingColor: "#e8503a", drawingWidth: Math.max(10, size / 28),
      strokeAnimationSpeed: 1.1, delayBetweenStrokes: 180, showHintAfterMisses: 2, highlightOnComplete: true,
      charDataLoader: (c, ok, fail) =>
        fetch(`../shared/vendor/package/${encodeURIComponent(c)}.json`).then((r) => (r.ok ? r.json() : Promise.reject())).then(ok).catch(fail),
      onLoadCharDataSuccess: (d) => {
        HY.$("#hz-strokes") && (HY.$("#hz-strokes").textContent = d.strokes.length);
        status("Press Animate to watch, or Trace to write it yourself.");
        writer && writer.showCharacter();
      },
      onLoadCharDataError: () => status(location.protocol === "file:" ? "Stroke data needs the site to be served (not opened as a file)." : "No stroke data for this character."),
    });
  }

  function show(i, push = true) {
    idx = (i + HY.chars.length) % HY.chars.length;
    const x = HY.chars[idx];
    HY.state.hanziRank = x.rank;
    HY.save();
    if (push) history.replaceState(null, "", `#hanzi/${x.rank}`);
    const known = !!HY.state.knownChars[x.c];
    const words = HY.wordsContaining(x.c, 9);
    const self = HY.wordMap.get(x.c);
    const prevCum = idx ? HY.chars[idx - 1].cum : 0;
    info.replaceChildren(
      h("div", { class: "hz-rank" }, h("span", {}, `#${x.rank} most frequent`), h("span", {}, self ? HY.levelName(self.lvl) : "beyond core HSK words")),
      h("div", { class: "hz-char", "data-say": x.c }, x.c),
      h("div", { class: "hz-py" }, h("span", { html: HY.pyHTML(x.py) }), HY.speaker(x.c)),
      h("p", { class: "hz-en" }, self ? self.en : x.en),
      h("div", { class: "hz-facts" },
        h("div", {}, h("b", { id: "hz-strokes" }, "—"), h("span", {}, "strokes")),
        h("div", {}, h("b", {}, `${(x.cum - prevCum).toFixed(2)}%`), h("span", {}, "of all text")),
        h("div", {}, h("b", {}, `${x.cum.toFixed(1)}%`), h("span", {}, `covered by the top ${x.rank}`))),
      h("div", { class: "cov-bar", title: `Knowing the top ${x.rank} characters covers ${x.cum.toFixed(1)}% of running text` }, h("i", { style: { width: `${x.cum}%` } })),
      h("div", { class: "hz-words" },
        h("span", { class: "eyebrow" }, words.length ? "Learn it inside words" : "Common words"),
        h("div", { class: "chip-row" },
          words.length
            ? words.map((w) => h("button", { class: "wchip", type: "button", onclick: () => HY.showWord(w.w), title: `${HY.joinPy(w.py)}: ${w.en}` },
                h("b", {}, w.w), h("small", {}, `${HY.joinPy(w.py)} · ${w.en.split(" · ")[0]}`)))
            : h("span", { class: "muted" }, "Mostly appears on its own or in rarer words."))),
      h("div", { class: "hz-actions" },
        h("button", { class: `btn ${known ? "on" : ""}`, type: "button", onclick: () => {
          if (known) delete HY.state.knownChars[x.c];
          else HY.state.knownChars[x.c] = 1;
          HY.save();
          show(idx, false);
        } }, icon("check"), known ? " Known" : " Mark known"),
        self && !HY.card(x.c) ? h("button", { class: "btn ghost", type: "button", onclick: (e) => { HY.addCard(x.c); e.currentTarget.remove(); HY.toast(`${x.c} added to review`); HY.updateBadges(); } }, icon("plus"), " Review it") : null));
    const input = HY.$("#hz-rank");
    if (input) input.value = x.rank;
    makeWriter(x.c);
  }

  HY.views.hanzi = {
    render(root, arg) {
      let start = HY.state.hanziRank - 1 || 0;
      if (arg) {
        const n = parseInt(arg, 10);
        if (!isNaN(n)) start = n - 1;
        else {
          const found = HY.charMap.get(arg);
          if (found) start = found.rank - 1;
          else {
            HY.chars.push({ c: arg, py: HY.word(arg)?.py || "", en: HY.word(arg)?.en || "", cum: 100, rank: HY.chars.length + 1 });
            start = HY.chars.length - 1;
          }
        }
      }
      statusEl = h("span", { class: "hz-status", role: "status" }, "");
      box = h("div", { class: "tzg" }, h("i", { class: "tzg-h" }), h("i", { class: "tzg-v" }), h("i", { class: "tzg-d1" }), h("i", { class: "tzg-d2" }));
      info = h("section", { class: "hz-info" });
      const search = h("input", { id: "hz-find", type: "search", placeholder: "Find 字 or pinyin", "aria-label": "Find a character", onkeydown: (e) => {
        if (e.key !== "Enter") return;
        const v = e.target.value.trim();
        if (!v) return;
        const ch = [...v].find(HY.isHan);
        let hit = ch ? HY.charMap.get(ch) : HY.chars.find((c) => HY.plain(c.py) === HY.plain(v).replace(/\d/g, ""));
        if (hit) show(hit.rank - 1);
        else if (ch) HY.go(`hanzi/${encodeURIComponent(ch)}`);
        else HY.toast("Not in the top 3,000");
      } });
      root.append(
        h("header", { class: "page-head compact" },
          h("div", { class: "title-block" }, h("span", { class: "eyebrow" }, "汉字 · characters by frequency"), h("h1", {}, "Write the characters you'll meet most")),
          h("div", { class: "hz-picker" },
            h("label", { for: "hz-rank" }, "#"),
            h("input", { id: "hz-rank", type: "number", min: 1, max: 3000, inputmode: "numeric", onkeydown: (e) => e.key === "Enter" && show((+e.target.value || 1) - 1) }),
            h("button", { class: "icon-btn", type: "button", "aria-label": "Previous", onclick: () => show(idx - 1) }, icon("left")),
            h("button", { class: "icon-btn", type: "button", "aria-label": "Next", onclick: () => show(idx + 1) }, icon("right")),
            h("button", { class: "icon-btn", type: "button", "aria-label": "Random", title: "Random from top 1,000", onclick: () => show(Math.floor(Math.random() * 1000)) }, icon("shuffle")),
            search)),
        h("div", { class: "hz-body" },
          h("section", { class: "hz-write" },
            box,
            h("div", { class: "hz-controls" },
              h("button", { class: "btn", type: "button", onclick: () => writer && (writer.cancelQuiz(), writer.hideCharacter(), writer.animateCharacter({ onComplete: () => status("That's the exact order. Now try Trace.") })) }, icon("play"), " Animate"),
              h("button", { class: "btn primary", type: "button", onclick: trace }, icon("brush"), " Trace"),
              h("button", { class: `btn ${outline ? "on" : ""}`, type: "button", onclick: (e) => { outline = !outline; e.currentTarget.classList.toggle("on", outline); makeWriter(HY.chars[idx].c); } }, icon("eye"), " Outline"),
              h("button", { class: "btn ghost", type: "button", onclick: () => makeWriter(HY.chars[idx].c) }, icon("undo"), " Reset")),
            statusEl),
          info));
      let lastW = 0;
      ro = new ResizeObserver(() => {
        const w = Math.floor(box.clientWidth);
        if (Math.abs(w - lastW) > 4) { if (lastW) makeWriter(HY.chars[idx].c); lastW = w; }
      });
      requestAnimationFrame(() => {
        show(start, !arg);
        ro.observe(box);
      });
    },
    keys(e) {
      if (e.key === "ArrowRight") return show(idx + 1), true;
      if (e.key === "ArrowLeft") return show(idx - 1), true;
      if (e.key === "a") return writer && writer.animateCharacter(), true;
      if (e.key === "t") return trace(), true;
    },
    leave() {
      ro && ro.disconnect();
      writer = null;
    },
  };

  function trace() {
    if (!writer) return;
    writer.hideCharacter();
    let misses = 0;
    status("Write each stroke in order. Hints appear after two misses.");
    writer.quiz({
      onMistake: (d) => { misses++; status(`Stroke ${d.strokeNum + 1}: not quite; follow the faint path.`); },
      onCorrectStroke: (d) => status(d.strokesRemaining ? `Good: ${d.strokesRemaining} to go.` : ""),
      onComplete: () => {
        status(misses ? `Done with ${misses} slip${misses > 1 ? "s" : ""}. Again without hints?` : "Perfect stroke order.");
        HY.say(HY.chars[idx].c);
        if (!misses) { HY.state.knownChars[HY.chars[idx].c] = 1; HY.save(); }
      },
    });
  }
})();
