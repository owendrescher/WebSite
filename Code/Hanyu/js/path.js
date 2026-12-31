/* Path — the roadmap from first sounds to fluency. */
(function () {
  const { h, icon } = HY;
  const KIND = { grammar: "法", sound: "音", vocab: "词", skill: "技", culture: "俗", chars: "字" };
  let selected = null;

  function ring(pct, size = 44) {
    const r = size / 2 - 3, c = 2 * Math.PI * r;
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", `0 0 ${size} ${size}`);
    s.setAttribute("class", "ring");
    s.innerHTML = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}"/>`;
    return s;
  }

  function stat(label, value, sub) {
    return h("div", { class: "stat", title: sub || "" }, h("b", {}, value), h("span", {}, label));
  }

  HY.views.path = {
    render(root, stageId) {
      const stages = HY.sortedStages();
      if (!stages.length) {
        root.append(h("div", { class: "empty" }, "Curriculum files failed to load."));
        return;
      }
      const next = HY.nextLesson();
      selected = stageId || selected || (next ? next.stage : stages[0].id);
      const stage = HY.stageOf(selected) || stages[0];
      const due = HY.dueCards().length;
      const cov = HY.coverage();

      const head = h("header", { class: "page-head" },
        h("div", { class: "title-block" },
          h("span", { class: "eyebrow" }, "汉语之路"),
          h("h1", {}, "Your course")),
        h("div", { class: "stats" },
          stat("day streak", HY.streak()),
          stat("due now", due),
          stat("words learned", HY.learnedCount()),
          stat("text coverage", `${cov.toFixed(cov < 10 ? 1 : 0)}%`, "of characters in typical text")));

      const main = stages.filter((s) => s.n !== "C");
      const track = stages.filter((s) => s.n === "C");
      const strip = h("div", { class: "stage-strip", role: "tablist" },
        main.map((s, i) => {
          const p = HY.stageProgress(s);
          return h("button", {
            class: `stage-stone ${s.id === stage.id ? "on" : ""} ${p.pct === 1 ? "complete" : ""}`,
            role: "tab", "aria-selected": s.id === stage.id, type: "button",
            onclick: () => HY.go(`path/${s.id}`),
          },
            h("span", { class: "stone-n" }, String(i)),
            h("b", { class: "stone-zh" }, s.zh),
            h("span", { class: "stone-title" }, s.title),
            h("span", { class: "stone-band" }, s.band),
            h("span", { class: "stone-bar" }, h("i", { style: { width: `${p.pct * 100}%` } })));
        }),
        track.map((s) => {
          const p = HY.stageProgress(s);
          return h("button", { class: `stage-stone track ${s.id === stage.id ? "on" : ""}`, type: "button", onclick: () => HY.go(`path/${s.id}`) },
            h("span", { class: "stone-n" }, "∥"),
            h("b", { class: "stone-zh" }, s.zh),
            h("span", { class: "stone-title" }, s.title),
            h("span", { class: "stone-band" }, "parallel track"),
            h("span", { class: "stone-bar" }, h("i", { style: { width: `${p.pct * 100}%` } })));
        }));

      const p = HY.stageProgress(stage);
      const detail = h("section", { class: "stage-detail" },
        h("div", { class: "sd-head" },
          h("div", { class: "sd-zh" }, stage.zh),
          h("div", { class: "sd-text" },
            h("div", { class: "sd-meta" }, h("span", { class: "pill" }, stage.band), h("span", { class: "pill ghost" }, stage.hours), h("span", { class: "pill ghost" }, `${p.done}/${p.total} lessons`)),
            h("h2", {}, stage.title),
            h("p", {}, stage.goal))),
        h("div", { class: "lesson-grid", style: { "--rows": Math.ceil(stage.lessons.length / 3) } },
          stage.lessons.map((l, i) =>
            h("button", { class: `lesson-tile ${HY.isDone(l.id) ? "done" : ""} ${next && next.id === l.id ? "next" : ""}`, type: "button", title: l.summary, onclick: () => HY.go(`lesson/${l.id}`) },
              h("span", { class: "lt-kind", title: l.kind }, KIND[l.kind] || "学"),
              h("span", { class: "lt-body" }, h("b", {}, l.title), h("small", {}, l.summary)),
              h("span", { class: "lt-state" }, HY.isDone(l.id) ? icon("check") : String(i + 1))))));

      const reviewMsg = due ? `${due} card${due > 1 ? "s" : ""} waiting` : Object.keys(HY.state.cards).length ? "All caught up" : "Finish a lesson to start";
      const today = h("aside", { class: "today" },
        h("span", { class: "eyebrow" }, "Today"),
        next
          ? h("button", { class: "today-card primary-card", type: "button", onclick: () => HY.go(`lesson/${next.id}`) },
              h("small", {}, `Next lesson · ${HY.stageOf(next.stage).title}`),
              h("b", {}, next.title),
              h("span", {}, next.summary))
          : h("div", { class: "today-card" }, h("b", {}, "Every lesson complete."), h("span", {}, "Live in the language now: read, listen, talk.")),
        HY.testsDue && HY.testsDue().length
          ? h("button", { class: "today-card test-card", type: "button", onclick: () => HY.go(`class/${HY.testsDue()[0]}/test`) },
              h("small", {}, "听写 · written test due"),
              h("b", {}, (HY.classSetById(HY.testsDue()[0]) || {}).title || "Class set"),
              h("span", {}, "Write pinyin with tones and the English for each character."))
          : h("button", { class: "today-card", type: "button", onclick: () => HY.go("class") },
              h("small", {}, "Class"),
              h("b", {}, "Study a set, then say it"),
              h("span", {}, "The classroom routine: study → speak → test tomorrow.")),
        h("button", { class: "today-card", type: "button", onclick: () => HY.go("review") },
          h("small", {}, "Spaced review"), h("b", {}, reviewMsg), h("span", {}, "A few minutes daily beats an hour weekly.")),
        h("span", { class: "eyebrow muted-eyebrow" }, "Practice"),
        h("div", { class: "today-row" },
          h("button", { class: "today-mini", type: "button", onclick: () => HY.go("listen") }, h("b", {}, "听"), h("span", {}, "Listen")),
          h("button", { class: "today-mini", type: "button", onclick: () => HY.go("read") }, h("b", {}, "读"), h("span", {}, "Read")),
          h("button", { class: "today-mini", type: "button", onclick: () => HY.go("sounds/trainer") }, h("b", {}, "声"), h("span", {}, "Tones")),
          h("button", { class: "today-mini", type: "button", onclick: () => HY.go("flow") }, h("b", {}, "流"), h("span", {}, "Flow"))));

      root.append(head, strip, h("div", { class: "path-body" }, detail, today));
      HY.speakify(detail.querySelector(".sd-head"));
    },
    keys(e) {
      const stages = HY.sortedStages();
      const i = stages.findIndex((s) => s.id === selected);
      if (e.key === "ArrowRight" && i < stages.length - 1) return HY.go(`path/${stages[i + 1].id}`), true;
      if (e.key === "ArrowLeft" && i > 0) return HY.go(`path/${stages[i - 1].id}`), true;
    },
  };
})();
