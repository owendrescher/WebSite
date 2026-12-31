/* What was spoken where: the languages of states, from their Wikipedia articles,
   and those of the peoples living on the same land. */

const Tongues = (() => {
  const A = window.ATLAS.languages || { tongues: [], states: {} };
  const all = A.tongues.map(([name, title, branch, family, n, scripts]) => ({ name, wiki: title || name, branch, family, n, scripts }));

  // { official, common, regional }: the names the article gives for a state
  function of(p) {
    const rows = p && (A.states[p.wiki] || A.states[p.name]);
    if (!rows) return null;
    const pick = (k) => rows.filter((r) => r[0] === k).map((r) => all[r[1]]);
    return { official: pick("o"), common: pick("c"), regional: pick("r"), src: p.wiki };
  }

  // Languages of the peoples in a list, joined by family, largest group first
  function grouped(list) {
    const by = d3.group(list.filter((x) => x.p.family), (x) => x.p.family);
    return [...by].map(([f, v]) => ({ f, peoples: v.map((x) => x.p), names: [...new Set(v.map((x) => x.p.tongue.name).filter(Boolean))] })).sort((a, b) => b.peoples.length - a.peoples.length);
  }

  const many = (n) => (n >= 1e9 ? `${d3.format(".2r")(n / 1e9)} billion` : n >= 1e6 ? `${d3.format(".2~r")(n / 1e6)} million` : d3.format(",")(Number(d3.format(".2r")(n))));
  // "Romance, Indo-European. About 210 million speakers today. Latin script."
  function facts(t) {
    const kin = [t.branch, t.family].filter(Boolean).join(", ");
    return [kin && `${kin} language`.replace(/languages? language$/, "language").replace(/isolate language$/, "isolate").replace("Creole and contact languages language", "creole or contact language"), t.n > 0 && `about ${many(t.n)} speakers today`, t.scripts?.length && `written in ${t.scripts.slice(0, 2).join(" and ")}${/Latin|Cyrillic|Arabic|Greek/.test(t.scripts[0]) ? " script" : ""}`].filter(Boolean).join("; ");
  }
  const join = (names, most = 99) => { const v = names.slice(0, most), rest = names.length - v.length; if (rest > 0) v.push(`${rest} more`); return v.length > 1 ? `${v.slice(0, -1).join(", ")} and ${v.at(-1)}` : v[0] || ""; };

  return { of, grouped, facts, many, join };
})();
