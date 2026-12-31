/* Guide — the method and plan, as chapters of single-screen pages. */
(function () {
  const { h, icon } = HY;
  let ch = 0, pg = 0, pageEl, navEl;
  const G = () => window.HY_GUIDE || [];

  function draw() {
    const chapter = G()[ch];
    const page = chapter.pages[pg];
    HY.$$(".g-ch", navEl).forEach((b, i) => b.classList.toggle("on", i === ch));
    const flat = G().flatMap((c, ci) => c.pages.map((_, pi) => [ci, pi]));
    const at = flat.findIndex(([a, b]) => a === ch && b === pg);
    const body = h("article", { class: "g-page" },
      h("span", { class: "eyebrow" }, `${chapter.zh} · ${chapter.title}${chapter.pages.length > 1 ? ` · ${pg + 1}/${chapter.pages.length}` : ""}`),
      h("h2", {}, page.h),
      h("div", { class: "g-body", html: page.html }));
    HY.speakify(body);
    pageEl.replaceChildren(body,
      h("footer", { class: "g-foot" },
        h("button", { class: "btn ghost", type: "button", disabled: at === 0, onclick: () => step(-1) }, icon("left"), " Previous"),
        h("span", { class: "g-dots" }, flat.map((_, i) => h("i", { class: i === at ? "on" : "" }))),
        h("button", { class: "btn primary", type: "button", disabled: at === flat.length - 1, onclick: () => step(1) }, "Next ", icon("right"))));
    body.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "ease-out" });
    history.replaceState(null, "", `#guide/${chapter.id}/${pg + 1}`);
  }
  function step(d) {
    const flat = G().flatMap((c, ci) => c.pages.map((_, pi) => [ci, pi]));
    const at = flat.findIndex(([a, b]) => a === ch && b === pg);
    const n = flat[at + d];
    if (n) { [ch, pg] = n; draw(); }
  }

  HY.views.guide = {
    render(root, chapterId, pageNo) {
      const i = G().findIndex((c) => c.id === chapterId);
      if (i >= 0) { ch = i; pg = Math.max(0, Math.min(G()[i].pages.length - 1, (+pageNo || 1) - 1)); }
      navEl = h("nav", { class: "g-nav" },
        h("span", { class: "eyebrow" }, "道 · the guide"),
        h("h1", {}, "How to become fluent"),
        G().map((c, i) => h("button", { class: "g-ch", type: "button", onclick: () => { ch = i; pg = 0; draw(); } }, h("b", {}, c.zh), h("span", {}, c.title))));
      pageEl = h("section", { class: "g-main" });
      root.append(navEl, pageEl);
      draw();
    },
    keys(e) {
      if (e.key === "ArrowRight") return step(1), true;
      if (e.key === "ArrowLeft") return step(-1), true;
      if (e.key === "ArrowDown") { if (ch < G().length - 1) { ch++; pg = 0; draw(); } return true; }
      if (e.key === "ArrowUp") { if (ch > 0) { ch--; pg = 0; draw(); } return true; }
    },
  };
})();
