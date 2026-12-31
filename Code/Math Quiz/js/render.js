/* Text with $inline$ / $$display$$ math, **bold** and *italic*, rendered to HTML through KaTeX. */
(function () {
  const MQ = window.MQ;
  MQ.MACROS = {
    "\\R": "\\mathbb{R}", "\\C": "\\mathbb{C}", "\\Z": "\\mathbb{Z}", "\\Q": "\\mathbb{Q}", "\\N": "\\mathbb{N}", "\\F": "\\mathbb{F}", "\\P": "\\mathbb{P}", "\\E": "\\mathbb{E}",
    "\\id": "\\operatorname{id}", "\\im": "\\operatorname{im}", "\\rank": "\\operatorname{rank}", "\\tr": "\\operatorname{tr}", "\\Hom": "\\operatorname{Hom}", "\\Ext": "\\operatorname{Ext}", "\\Tor": "\\operatorname{Tor}",
    "\\Gal": "\\operatorname{Gal}", "\\Aut": "\\operatorname{Aut}", "\\End": "\\operatorname{End}", "\\Spec": "\\operatorname{Spec}", "\\Var": "\\operatorname{Var}", "\\Cov": "\\operatorname{Cov}", "\\Res": "\\operatorname{Res}",
    "\\ord": "\\operatorname{ord}", "\\lcm": "\\operatorname{lcm}", "\\sgn": "\\operatorname{sgn}", "\\diag": "\\operatorname{diag}", "\\spn": "\\operatorname{span}", "\\supp": "\\operatorname{supp}", "\\coker": "\\operatorname{coker}", "\\ch": "\\operatorname{char}",
  };
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  MQ.esc = esc;
  MQ.math = function (src, display, strict) {
    /* generated formulas sometimes carry an exponent of 1: x^{1} shows as x (but S^1, L^1 and \\int_x^1 are left alone) */
    src = src.replace(/(?<![_\\a-zA-Z])([xyzt)])\^(?:\{1\}|1(?![\d,_]))/g, "$1");
    if (!window.katex) return `<code>${esc(src)}</code>`;
    return window.katex.renderToString(src, { displayMode: !!display, throwOnError: !!strict, strict: "ignore", macros: { ...MQ.MACROS } });
  };
  /* let long inline lists wrap: KaTeX only breaks after operators, so allow a break after commas outside groups */
  function wrappable(t) {
    if (t.length < 34 || /\\begin|\\left|\\middle/.test(t)) return t;
    let d = 0, out = "";
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (c === "\\") { out += c + (t[++i] || ""); continue; }
      if (c === "{") d++;
      if (c === "}") d--;
      out += c === "," && d === 0 ? ",\\allowbreak " : c;
    }
    return out;
  }
  MQ.md = function (s, strict) {
    return String(s).split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map((p, i) => {
      if (p.length > 4 && p.startsWith("$$")) return MQ.math(p.slice(2, -2), true, strict);
      if (p.length > 2 && p[0] === "$") return MQ.math(wrappable(p.slice(1, -1)), false, strict);
      /* keep punctuation on the same line as the formula before it */
      return (i && /^[.,;:?!)]/.test(p) ? "&#8288;" : "") + esc(p).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*([^*\s][^*]*?)\*/g, "<i>$1</i>").replace(/\n/g, "<br>");
    }).join("");
  };
})();
