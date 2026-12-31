/* Team colors for all four Game Centers, worked out one way. spirit.css draws with them.
   Every element about one team gets: --t fill, --td deep fill, --t2 trim (jersey stripe), --tx text that reads on dark.
   NHL and NBA set team colors in shared/arena/core.js, which calls OTSpirit.palette. MLB and NFL elements are found here by the logo in them. */
window.OTSpirit = (() => {
  const rgb = (hex) => { let h = String(hex || "").replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) || 0); };
  const hex = (list) => `#${list.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
  const light = (c) => { const [r, g, b] = rgb(c).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const mix = (a, b, share) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * share)); };
  const contrast = (a, b) => { const x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const chroma = (c) => { const v = rgb(c); return Math.max(...v) - Math.min(...v); };
  const known = new Map();
  /** Dark navy and forest green would look black on a dark page, so they are turned up until the hue shows. Blacks become charcoal. */
  const palette = (main, trim, third) => {
    const key = `${main}|${trim}|${third}`; if (known.has(key)) return known.get(key);
    let fill = hex(rgb(main));
    if (chroma(fill) < 18 && light(fill) < 0.03) fill = "#2b3038";
    else for (let turn = 0; light(fill) < 0.034 && turn < 30; turn++) fill = hex(rgb(fill).map((v) => v * 1.09 + 0.6));
    if (chroma(fill) >= 18 && chroma(fill) < 70) { const v = rgb(fill), mid = (Math.max(...v) + Math.min(...v)) / 2; fill = hex(v.map((x) => mid + (x - mid) * 1.7)); }
    while (light(fill) > 0.19) fill = mix(fill, "#000000", 0.1);
    let text = light(main) < 0.02 && light(trim) > 0.12 ? hex(rgb(trim)) : hex(rgb(main));
    for (let turn = 0; light(text) < 0.32 && turn < 14; turn++) text = mix(text, "#ffffff", 0.16);
    const options = [trim, third].filter(Boolean).map((c) => hex(rgb(c))).filter((c) => light(c) > 0.04);
    const far = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot(...x.map((v, i) => v - y[i])); };
    const stripe = options.find((c) => chroma(c) > 60 && (contrast(c, fill) >= 2 || (far(c, fill) > 130 && light(c) > 0.09))) || options.find((c) => contrast(c, fill) >= 2) || (options[0] && chroma(options[0]) > 60 ? mix(options[0], "#ffffff", 0.35) : "#ffffff");
    const out = { fill, deep: mix(fill, "#05070b", 0.55), trim: stripe, text }; known.set(key, out); return out;
  };

  /* ---------- MLB and NFL: find the team ---------- */
  let nicknames;
  const colorsOf = (code) => {
    if (typeof NFL_TEAM_COLORS !== "undefined") return NFL_TEAM_COLORS[typeof normalizedNflTeam === "function" ? normalizedNflTeam(code.toUpperCase()) : code.toUpperCase()];
    if (typeof TEAM_PALETTES === "undefined" || typeof getLogoPath !== "function") return null;
    if (!nicknames) nicknames = Object.fromEntries(Object.keys(TEAM_PALETTES).map((team) => [getLogoPath(team).replace(/^.*\/|\.\w+$/g, "").toLowerCase(), team]));
    return TEAM_PALETTES[nicknames[decodeURIComponent(code).toLowerCase()]];
  };
  const LOGO = /(?:Logos|nfl\/500(?:-dark)?(?:\/scoreboard)?)\/([^/."'?]+)\.png/i;
  const teamIn = (el) => { for (const img of el.querySelectorAll("img")) { const hit = LOGO.exec(img.getAttribute("src") || ""); if (hit) return hit[1]; } return LOGO.exec(el.getAttribute("style") || "")?.[1]; };
  const TEAMS = {
    "gc-nfl": ".nfl-score-row, .leader-row, .td-item, .nfl-table tbody tr, .forecast-team, .score-build-row, .dialog-team-pick, .matchup-team-head, .unit-card, .coverage-deep-card, .coach-card, .defense-identity-card, .offense-scheme-card, .dialog-score-row, .coverage-side, .dialog-forecast-team, .forecast-personnel-panel, .baseline-math-row",
    "gc-mlb": ".score-row, .leader-item, .leader-spotlight, .hr-item, .ps-team, .team-stats-table tbody tr, .lineup-team-header, .lineup-modal-team, .lineup-pitching-panel, .player-track-item, .team-detail-card, .global-player-search-result",
  };
  const paint = (el) => {
    const code = teamIn(el); if ((el.dataset.tm || "") === (code || "")) return;
    const colors = code && colorsOf(code); el.classList.toggle("tm", !!colors); el.dataset.tm = code || "";
    if (!colors) return;
    const c = palette(...colors); el.style.setProperty("--t", c.fill); el.style.setProperty("--td", c.deep); el.style.setProperty("--t2", c.trim); el.style.setProperty("--tx", c.text);
  };
  /** Boxes about one game: --at and --ht are the two teams. */
  const PAIRS = ".dialog-head, .forecast-matchup-card, .lineup-modal";
  const pair = (el) => { const teams = el.querySelectorAll(".tm"); if (teams.length < 2) return; for (const [name, one] of [["--at", teams[0]], ["--ht", [...teams].find((t) => t.dataset.tm !== teams[0].dataset.tm)]]) { const c = one?.style.getPropertyValue("--t"); if (c && el.style.getPropertyValue(name) !== c) el.style.setProperty(name, c); } };
  /** The line under the header is the day's games in team colors, visitors then home. */
  const slate = () => {
    const head = document.querySelector(".hd"), rows = [...document.querySelectorAll(".score-row.tm, .nfl-score-row.tm, .game > .row")]; if (!head || !rows.length) return;
    const wide = 100 / rows.length, bands = rows.map((row, i) => { const s = row.style, fill = s.getPropertyValue("--t") || s.getPropertyValue("--team-fill"), trim = s.getPropertyValue("--t2") || s.getPropertyValue("--team-trim"), at = (n) => `${((i + n) * wide).toFixed(2)}%`; return `${fill} ${at(0)} ${at(0.72)}, ${trim} ${at(0.72)} ${at(0.86)}, ${fill} ${at(0.86)} ${at(1)}`; });
    const value = `linear-gradient(90deg, ${bands.join(", ")})`; if (head.dataset.slate !== value) { head.dataset.slate = value; head.style.setProperty("--slate", value); }
  };
  const run = () => { const list = TEAMS[Object.keys(TEAMS).find((name) => document.body.classList.contains(name))]; if (list) for (const el of document.querySelectorAll(list)) paint(el); if (list) for (const el of document.querySelectorAll(PAIRS)) pair(el); slate(); };
  let waiting = 0;
  const soon = () => { if (!waiting) waiting = setTimeout(() => { waiting = 0; run(); }, 60); };
  const start = () => { run(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] }); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  return { palette, run };
})();
