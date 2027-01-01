/* Nothing scrolls on a desktop window: a list or page that is taller than its space is split into tabs that each fit.
   Shared by MLB, NFL, NHL, NBA and UFC. Phones and small tablets (1000px and under) keep normal scrolling.
   A rule names a box, the units it is made of (an element, or a set shown together), and what to call them. */
(() => {
  const WIDE = 1001, text = (e) => (e?.textContent || "").replace(/\s+/g, " ").trim(), all = (root, s) => [...root.querySelectorAll(s)];
  const seen = (e) => e.getClientRects().length > 0, activeTab = () => text(document.querySelector(".hd-tabs .active, .hd-tabs .is-active, .hd-tabs [aria-selected='true']"));
  /** Two columns side by side turn pages together: row 1 with row 1, and so on. */
  const pairs = (columns) => Array.from({ length: Math.max(0, ...columns.map((c) => c.length)) }, (_, i) => columns.map((c) => c[i]).filter(Boolean));
  const headOf = (e) => { for (let n = e.closest("ol, ul, table") || e; n; n = n.previousElementSibling) if (/^H\d$/.test(n.tagName)) return text(n.firstChild); return ""; };
  const own = (e) => text(e?.firstChild) || text(e);

  const STAGE = [[".percentage-guide, .dialog-forecast-hero, .score-build", "The pick"], [".roster-evolution-section", "Roster change"], [".matchup-equation-section", "Matchup math"], [".verified-starter-board", "Starters"], [".dialog-signal-grid", "Most likely"], [".dialog-unit-hero", "Unit grades"], [".forecast-personnel-panel, .forecast-personnel-grid", "Players"], [".matchup-source-strip, .alignment-row", "Receivers"], [".coverage-history", "Past meetings"], [".outclassed-section", "Mismatches"], [".defense-identity-grid", "Defense style"], [".offense-scheme-grid", "Man or zone"], [".scheme-direction-head, .scheme-signal-grid", "Scheme fit"], [".coordinator-layer", "Coaches"], [".dialog-layer-card", "Team stack"], [".coverage-availability", "Data"]];
  const RULES = [
    /* UFC */
    { box: ".arena-ufc #page", key: () => activeTab() + (document.querySelector("#bar")?.dataset.key || ""), units: (b) => all(b, ".bout, .event, .board, .forecast, tbody tr").filter((e) => !e.matches("tr") || !e.closest(".forecast")), name: (e) => e.matches(".event") ? "#Events" : e.matches("tr") ? "#Events" : e.dataset.part || e.dataset.group || "More", together: (e) => e.dataset.part || e.dataset.group || "x" },
    { box: ".arena-ufc .card-body", units: (b) => { const c = all(b, ".form"); return c.length ? pairs(c.map((s) => all(s, "li"))) : all(b, ".history > li, .found"); }, key: () => document.querySelector("#searchText")?.value || "", name: (e) => e.matches(".found") ? "#Fighters" : "#Fights" },
    /* NHL and NBA */
    { box: ".arena:not(.arena-ufc) #page", heads: "h2.section", key: activeTab, units: (b) => { const wraps = all(b, ".table-wrap"); return wraps.length === 1 && !b.querySelector(".banner") ? all(b, "tbody tr") : all(b, ".game, .forecast, .person, .board, .banner, .power, #modelRecord, .play-in, .table-wrap").filter((e) => !e.closest("#modelRecord") || e.id); },
      name: (e) => e.matches(".game") ? "#Games" : e.matches(".forecast") ? "Forecasts" : e.matches(".person") ? "Players to watch" : e.matches(".banner") ? "Bracket" : e.matches(".power") ? "Power ranking" : e.matches(".play-in") ? "Play-in" : e.id ? "Model report card" : e.matches(".table-wrap") && document.querySelector(".arena .banner") ? "In the hunt" : e.matches("tr") ? "#Teams" : e.matches(".streaks") ? "Hot and cold" : text(e.querySelector("header b")) || own(e.querySelector("caption")),
      together: (e) => e.matches(".board") ? (e.matches(".streaks") ? "hot" : text(e.closest(".boards")?.previousElementSibling)) : e.matches(".table-wrap") && e.querySelector("caption small") ? text(e.querySelector("caption small")) : e.matches(".banner") ? "bracket" : e.id || e.classList[0] },
    { box: ".arena:not(.arena-ufc) .card-body", heads: "h4", key: () => document.querySelector("#searchText")?.value || "", units: (b) => { const found = all(b, ".found"); if (found.length) return found; if (b.closest(".options-card")) return all(b, ".option, section, .key-list li").filter((e) => !e.querySelector(".key-list")); const live = b.querySelector(".live"); if (live) return innerWidth <= 1200 ? [[live.querySelector(".live-main")], all(live, ".live-side")] : []; const c = all(b, ".two-up > .lineup"); return c.length ? [...pairs(c.map((s) => all(s, "li, tbody tr"))), ...all(b, "footer.key")] : all(b, "table.teams tbody tr"); },
      name: (e) => e.matches(".found") ? "#Players" : e.closest(".options-card") ? (e.matches(".option") ? "Settings" : e.matches("li") ? "Emoji key" : text(e.querySelector("h4")) || "Settings") : e.matches(".live-main") ? "The game" : e.matches(".live-side") ? "Players" : e.matches(".key") ? "Emoji key" : headOf(e) || (e.closest("table") ? own(e.closest("table").querySelector("th")) : "Players") },
    { box: ".arena .panel-list", small: true, key: () => text(document.querySelector(".is-kinds [aria-selected='true']")), units: (b) => all(b, ".moment, .tracked, .picked") },
    /* NFL */
    { box: ".gc-nfl #scoreboardPage", units: (b) => all(b, ".compact-game-card"), name: () => "#Games" },
    { box: ".gc-nfl #forecastPage", units: (b) => [["#forecastStatus", "#forecastHero"], ["#forecastLikely"], ["#forecastTendencies"], ["#forecastUnits"], ["#forecastCoverage"], ["#forecastCoaches"], [".forecast-method"]].map((set) => set.flatMap((s) => all(b, s)).filter((e) => e.childElementCount)).filter((set) => set.length),
      name: (e) => ({ forecastStatus: "The matchup", forecastLikely: "Most likely", forecastTendencies: "Tendencies", forecastUnits: "Unit vs unit", forecastCoverage: "Coverage", forecastCoaches: "Coaches" })[e.id] || "How it works", together: (e) => e.id || "method" },
    { box: ".gc-nfl #teamsPage", units: (b) => { const d = all(b, ".division-block"); return d.length > 1 ? d : all(b, "tbody tr"); }, name: (e) => e.matches("tr") ? "#Teams" : text(e.querySelector(".division-title")).split(" ")[0], together: (e) => e.matches("tr") ? "t" : text(e.querySelector(".division-title")).split(" ")[0] },
    { box: ".gc-nfl #leadersPage", units: (b) => all(b, ".leader-card"), name: (e) => e.dataset.group, together: (e) => e.dataset.group },
    { box: ".gc-nfl #matchupsPage", units: (b) => { const sides = all(b, ".coverage-side"); return [...pairs(sides.map((e) => all(e, ".alignment-list > .alignment-row"))), ...pairs(sides.map((e) => all(e, ".tight-end-coverage > .alignment-row"))), ...all(b, "#matchupBoard > :not(.projected-grid):not(.matchup-source-strip)"), ...all(b, ".coverage-data-card")].filter((u) => !Array.isArray(u) || u.length); },
      name: (e) => e.closest(".tight-end-coverage") ? "Tight ends" : e.matches(".alignment-row") ? "Receivers" : e.matches(".coverage-data-card") ? "Import history" : "Past meetings", together: (e) => e.matches(".alignment-row") ? "sides" : e.className },
    { box: ".gc-nfl #touchdownFeed", small: true, units: (b) => all(b, ".td-item") },
    { box: ".gc-nfl #gameDialog", at: ".game-detail-tab-panel.active", heads: ".depth-lanes .eyebrow", key: () => text(document.querySelector(".madden-dialog-tabs .active")) + text(document.querySelector(".depth-matchup-toggle .active")), units: (b) => { const p = b.querySelector(".game-detail-tab-panel.active"); if (!p) return []; if (p.matches(".forecast-stage-panel") && !p.querySelector(":scope > .team-comparison")) return [...p.children].filter((e) => !e.matches(".pg, .forecast-stage-footer")).flatMap((e) => { if (e.matches(".forecast-personnel-grid")) { const c = [...e.children]; return c.length > 2 ? Array.from({ length: Math.ceil(c.length / 2) }, (_, i) => c.slice(i * 2, i * 2 + 2)) : [e]; } return e.matches(".projected-grid") ? pairs(all(e, ".coverage-side").map((c) => all(c, ".alignment-row"))) : [e]; }); const depth = p.querySelector(".depth-chart-grid.active"); if (depth) return pairs(all(depth, ".depth-lanes > div").map((c) => all(c, ".depth-player"))); const boards = all(p, ".player-stat-board"); if (boards.length) return boards; return p.querySelector(".dialog-team-stats") ? [...p.children] : []; },
      name: (e) => e.closest(".forecast-stage-panel") ? (STAGE.find(([css]) => e.matches(css)) || [0, text(e.querySelector("header strong")) || "More"])[1] : e.matches(".depth-player") ? "#Spots" : e.matches(".dialog-team-stats") ? "Totals" : text(e.querySelector(".eyebrow")) || "More", together: (e) => e.closest(".forecast-stage-panel") && e.matches(".coverage-availability") ? "x" : e.matches(".player-stat-board") ? text(e.querySelector(".eyebrow")) : "x" },
    /* MLB */
    { box: ".gc-mlb #games", units: (b) => all(b, ".game-card"), name: () => "#Games" },
    { box: ".gc-mlb .leaders-shell", heads: ".leaders-section-header", key: activeTab, units: (b) => { const d = all(b, ".team-stats-division"); if (d.length > 1) return d; if (d.length) return all(d[0], "tbody tr"); const ps = b.querySelector(".playoff-hunt-card"); if (ps) return [all(b, ".ps-head, .ps-canvas"), [ps]]; const c = all(b, ".leader-card"); return c.length ? c : all(b, "tbody tr"); },
      name: (e) => e.matches(".leader-card") ? text(e.querySelector(".leader-card-header > :first-child")) : e.matches(".team-stats-division") ? own(e.querySelector(".team-stats-division-head > :first-child")) : e.matches(".ps-head") ? "Bracket" : e.matches(".playoff-hunt-card") ? "In the hunt" : "#Teams",
      together: (e) => e.matches(".leader-card") ? text(e.closest(".leaders-section")?.querySelector(".leaders-section-title")) : e.matches(".team-stats-division") ? text(e.querySelector(".team-stats-division-head")).slice(0, 2) : e.classList[0] },
    { box: ".gc-mlb #hrList", small: true, units: (b) => all(b, ".hr-item") },
    { box: ".gc-mlb #playerTrackerList", small: true, units: (b) => [...b.children].filter((e) => !e.matches(".pg")) },
  ];
  /* Things that belong in one piece are drawn a little smaller when the window is short. */
  const SHRINK = [[".arena .card-body", ".live"], [".arena .card-body", ".forecast-tab"], [".arena .card-body", ".player-body"], [".arena-ufc .card-body", ".duel"], [".arena-ufc .card-body", ".fight-forecast"], [".arena-ufc .options-card .card-body", ":scope > *"], [".gc-mlb .lineup-modal-body", ".lineup-pitching-grid"], [".gc-mlb .lineup-modal-body", ".lineup-modal-columns"], [".gc-mlb .player-stat-body", ".player-stat-right"], [".gc-mlb .team-detail-body", ":scope > :not(.leaders-empty)"], [".gc-nfl #gameDialog", ".game-detail-tab-panel.active"]];

  /* Wide tables and the bracket are drawn smaller instead of scrolling sideways: [the box that scrolls, what is in it]. */
  const WIDTH = [[".gc-mlb .team-stats-table-wrap", "table"], [".gc-mlb .ps-canvas", ":scope > *"], [".gc-mlb .playoff-table-wrap", "table"], [".gc-nfl .table-wrap", "table"], [".arena .table-wrap", "table"], [".arena .bracket-wide", ":scope > *"]];
  function narrow() {
    for (const [where, what] of WIDTH) for (const box of all(document, where)) {
      if (!seen(box)) continue;
      const list = all(box, what), size = `${box.clientWidth}`;
      if (box.dataset.fitWidth === size && box.scrollWidth <= box.clientWidth + 1) continue;
      let z = 1; for (const e of list) e.style.zoom = ""; box.dataset.fitWidth = size;
      for (let i = 0; i < 12 && box.scrollWidth > box.clientWidth + 1 && z > 0.5; i++) { z = Math.max(0.5, Math.min(z - 0.02, z * (box.clientWidth / box.scrollWidth))); for (const e of list) e.style.zoom = z; }
    }
  }

  const off = (e, hide) => { if (e.hasAttribute("data-off") !== hide) e.toggleAttribute("data-off", hide); };
  const set = (u) => (Array.isArray(u) ? u : [u]);
  const over = (box) => box.scrollHeight > box.clientHeight + 1;

  function clear(box, s) { for (const e of s.touched) off(e, false); s.touched.clear(); s.zoomed.forEach((e) => (e.style.zoom = "")); s.zoomed = []; }
  function show(box, rule, s, from, to) {
    const on = new Set(s.units.slice(from, to).flatMap(set)), items = s.units.flatMap(set);
    for (const e of items) { s.touched.add(e); off(e, !on.has(e)); }
    const shells = new Map();
    for (const e of items) for (let p = e.parentElement; p && p !== box; p = p.parentElement) shells.set(p, shells.get(p) || on.has(e));
    for (const [e, live] of shells) { s.touched.add(e); off(e, !live); }
    if (rule.heads) for (const h of all(box, rule.heads)) {
      let has = false, live = false;
      for (let n = h.nextElementSibling; n && !n.matches(rule.heads); n = n.nextElementSibling) for (const e of items) if (n === e || n.contains(e)) { has = true; if (on.has(e)) live = true; }
      if (has) { s.touched.add(h); off(h, !live); }
    }
  }
  function split(box, rule, s) {
    const n = s.units.length, pages = [], same = (i) => (rule.together ? rule.together(set(s.units[i])[0]) : "");
    for (let from = 0; from < n;) {
      let stop = from + 1; while (stop < n && same(stop) === same(from)) stop++;
      let low = from + 1, high = stop;
      show(box, rule, s, from, high);
      if (over(box)) { high--; while (low < high) { const mid = Math.ceil((low + high) / 2); show(box, rule, s, from, mid); if (over(box)) high = mid - 1; else low = mid; } } else low = high;
      pages.push([from, low]); from = low;
    }
    return pages;
  }
  function names(rule, s) {
    const raw = s.pages.map(([a, b]) => { const list = [...new Set(s.units.slice(a, b).map((u) => (rule.name ? rule.name(set(u)[0]) : "#")).filter(Boolean))]; return list[0]?.[0] === "#" ? `${list[0].slice(1)} ${a + 1}${b - a > 1 ? `–${b}` : ""}`.trim() : list.length > 4 ? `${list.slice(0, 3).join(" · ")} +${list.length - 3}` : list.join(" · "); });
    const count = {}, at = {}; raw.forEach((x) => (count[x] = (count[x] || 0) + 1));
    return raw.map((x) => (count[x] > 1 ? `${x} ${(at[x] = (at[x] || 0) + 1)}` : x));
  }
  function paint(box, rule, s) {
    s.at = Math.min(s.at, s.pages.length - 1);
    const label = rule.small || s.pages.length > 12 ? null : s.labels;
    const html = label ? label.map((x, i) => `<button type="button" data-pg="${i}" aria-current="${i === s.at}"></button>`).join("") : `<button type="button" data-pg="${s.at - 1}" ${s.at ? "" : "disabled"} aria-label="Previous">‹</button><span>${s.at + 1} of ${s.pages.length}</span><button type="button" data-pg="${s.at + 1}" ${s.at < s.pages.length - 1 ? "" : "disabled"} aria-label="Next">›</button>`;
    if (s.html !== html + s.labels) { s.html = html + s.labels; s.nav.innerHTML = html; if (label) [...s.nav.children].forEach((b, i) => (b.textContent = label[i])); s.nav.classList.toggle("is-small", !label); }
    show(box, rule, s, ...s.pages[s.at]);
    // One unit taller than the whole window: draw it smaller rather than let it scroll.
    if (over(box) && s.pages[s.at][1] - s.pages[s.at][0] === 1) shrink(box, set(s.units[s.pages[s.at][0]]), s);
  }
  function shrink(box, list, s) {
    let z = 1;
    for (let i = 0; i < 10 && over(box) && z > 0.55; i++) { z = Math.max(0.55, z - 0.05); for (const e of list) e.style.zoom = z; }
    s.zoomed.push(...list);
  }
  const store = new WeakMap();
  function fit(box, rule) {
    let s = store.get(box);
    if (!s) { s = { at: 0, units: [], pages: [], touched: new Set(), zoomed: [], key: "" }; store.set(box, s); watch.observe(box);
      s.nav = document.createElement("nav"); s.nav.className = "pg"; s.nav.setAttribute("aria-label", "Pages");
      s.nav.addEventListener("click", (e) => { e.stopPropagation(); const b = e.target.closest("[data-pg]"); if (b && !b.disabled) turn(box, rule, s, Number(b.dataset.pg)); });
      let last = 0; box.addEventListener("wheel", (e) => { if (s.pages.length < 2 || e.ctrlKey || Math.abs(e.deltaY) < 8 || e.target.closest("select, input")) return; e.preventDefault(); if (Date.now() - last < 260) return; last = Date.now(); turn(box, rule, s, s.at + Math.sign(e.deltaY)); }, { passive: false }); }
    const wide = innerWidth >= WIDE, units = wide ? rule.units(box) : [], key = rule.key ? rule.key() : "", size = `${box.clientWidth}x${box.clientHeight}`;
    const flat = units.flatMap(set), old = s.flat || [], same = flat.length === old.length && flat.every((e, i) => e === old[i]);
    if (same && size === s.size && key === s.key && (!over(box) || box.scrollHeight === s.stuck) && (s.pages.length < 2 || s.nav.isConnected)) return;
    if (key !== s.key) s.at = 0;
    clear(box, s); s.nav.remove(); box.classList.toggle("pg-box", units.length > 0);
    Object.assign(s, { units, flat, key, size, pages: [], html: "" });
    if (!units.length || !over(box)) { s.size = `${box.clientWidth}x${box.clientHeight}`; return; }
    let first = set(units[0])[0]; while (first.parentElement !== box) first = first.parentElement;
    if (rule.heads) while (first.previousElementSibling?.matches(rule.heads)) first = first.previousElementSibling;
    const place = rule.at && box.querySelector(rule.at); if (place) place.prepend(s.nav); else first.before(s.nav); s.nav.innerHTML = "<button>0</button>"; s.nav.classList.toggle("is-small", Boolean(rule.small));
    s.pages = split(box, rule, s); s.labels = names(rule, s); paint(box, rule, s); s.size = `${box.clientWidth}x${box.clientHeight}`;
    // Still too tall after all that: leave it until something changes, or it would be laid out again on every frame.
    s.stuck = over(box) ? box.scrollHeight : 0;
  }
  function turn(box, rule, s, to) { if (to < 0 || to >= s.pages.length || to === s.at) return; s.at = to; s.zoomed.forEach((e) => (e.style.zoom = "")); s.zoomed = []; paint(box, rule, s); s.stuck = over(box) ? box.scrollHeight : 0; }

  /* Phones: a row of tabs slides so the open one is in view. */
  const slid = new WeakMap();
  function slide() {
    for (const row of all(document, ".hd-tabs, .madden-dialog-tabs, .card-tabs, .player-stat-tabs, .lineup-view-toggle")) {
      if (!seen(row) || row.scrollWidth <= row.clientWidth + 1) continue;
      const on = row.querySelector(".active, .is-active, [aria-selected='true']"), now = on && `${text(on)}${row.clientWidth}`;
      if (!on || slid.get(row) === now) continue;
      slid.set(row, now); const a = on.getBoundingClientRect(), b = row.getBoundingClientRect(); row.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2;
    }
  }
  function scan() {
    if (innerWidth < WIDE) slide();
    if (innerWidth >= WIDE) narrow();
    for (const rule of RULES) for (const box of all(document, rule.box)) if (seen(box)) try { fit(box, rule); } catch (error) { console.warn("[pages]", rule.box, error); }
    if (innerWidth >= WIDE) for (const [where, what] of SHRINK) for (const box of all(document, where)) {
      const list = all(box, what).filter(seen), e = list[0]; if (!e || store.get(box)?.pages.length > 1) continue;
      const size = `${innerWidth}x${innerHeight}`; if (e.dataset.fitSize === size && !over(box)) continue;
      for (const one of list) one.style.zoom = ""; e.dataset.fitSize = size; if (over(box)) shrink(box, list, { zoomed: [] });
    }
    for (const e of all(document, ".hr-rating, .grade")) { const g = text(e)[0] || ""; if (e.dataset.g !== g) e.dataset.g = g; }
  }
  let due = 0;
  const soon = () => { if (!due) due = requestAnimationFrame(() => { due = 0; scan(); }); };
  const watch = new ResizeObserver(soon);
  const start = () => {
    new MutationObserver((list) => { if (list.some((m) => !m.target.closest?.(".pg, .marquee-track, .overflow-marquee"))) soon(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "open"] });
    addEventListener("resize", soon); soon();
    // A hidden window draws no frames, so check again now and then.
    setInterval(() => { if (document.hidden) scan(); }, 1000);
  };
  if (document.body) start(); else addEventListener("DOMContentLoaded", start);
})();
