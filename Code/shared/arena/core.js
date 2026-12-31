// The shared engine behind the NHL and NBA Game Centers: dates, storage, ESPN requests and season logs.
// Load order: core.js, <league>/sport.js, model.js, then app.js or lab.js.
(() => {
  "use strict";
  const A = (window.Arena = {});

  /* ---------- small helpers ---------- */
  A.$ = (selector, from = document) => from.querySelector(selector);
  A.$$ = (selector, from = document) => [...from.querySelectorAll(selector)];
  A.esc = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  A.clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  A.sum = (list, pick = (x) => x) => list.reduce((total, one) => total + (pick(one) || 0), 0);
  A.signed = (value, digits = 0) => (value > 0 ? "+" : "") + value.toFixed(digits);
  A.pct = (value, digits = 0) => (Number.isFinite(value) ? `${(value * 100).toFixed(digits)}%` : "--");
  A.dec = (value, digits = 3) => (Number.isFinite(value) ? value.toFixed(digits).replace(/^(-?)0\./, "$1.") : "--");
  A.mmss = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;
  A.toSeconds = (text) => { const [m, s] = String(text || "0").split(":"); return s === undefined ? Number(m) || 0 : (Number(m) || 0) * 60 + (Number(s) || 0); };
  A.ordinal = (n) => n + (["th", "st", "nd", "rd"][(n % 100 >> 3) ^ 1 && n % 10] || "th");
  A.calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- dates: both leagues date their games by US Eastern time ---------- */
  const eastern = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" });
  A.dayOf = (when) => eastern.format(new Date(when));
  A.today = () => A.dayOf(Date.now());
  A.dayNumber = (day) => Math.round(Date.parse(`${day}T00:00:00Z`) / 864e5);
  A.shift = (day, by) => new Date((A.dayNumber(day) + by) * 864e5).toISOString().slice(0, 10);
  A.isDay = (text) => /^\d{4}-\d\d-\d\d$/.test(text || "") && !Number.isNaN(Date.parse(`${text}T00:00:00Z`)) && new Date(`${text}T00:00:00Z`).toISOString().startsWith(text);
  A.dayLabel = (day, options = { weekday: "short", month: "short", day: "numeric" }) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
  A.timeLabel = (when) => new Date(when).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  /** ESPN names a season after the year it ends in. */
  A.seasonOf = (day) => Number(day.slice(0, 4)) + (Number(day.slice(5, 7)) >= 8 ? 1 : 0);
  A.seasonLabel = (season) => `${season - 1}-${String(season).slice(2)}`;

  /* ---------- saved state ---------- */
  A.load = (key, fallback) => {
    try { const text = localStorage.getItem(`${A.sport.id}gc:${key}`); return text === null ? fallback : JSON.parse(text); } catch { return fallback; }
  };
  A.save = (key, value) => { try { localStorage.setItem(`${A.sport.id}gc:${key}`, JSON.stringify(value)); } catch { /* storage full or blocked */ } };

  /* ---------- requests ---------- */
  const answers = new Map();
  let running = 0;
  const waiting = [];
  const slot = () => new Promise((go) => { if (running < 8) { running++; go(); } else waiting.push(go); });
  const release = () => { const next = waiting.shift(); if (next) next(); else running--; };
  /** One request per address at a time, kept for `ttl` milliseconds. */
  A.getJson = (url, ttl = 60_000, tries = 2) => {
    const kept = answers.get(url);
    if (kept && Date.now() - kept.at < ttl) return kept.promise;
    const promise = (async () => {
      await slot();
      try {
        for (let turn = 1; ; turn++) {
          try {
            const reply = await fetch(url, { signal: AbortSignal.timeout(15_000), cache: "no-store" });
            if (!reply.ok) throw Object.assign(new Error(`${reply.status}`), { status: reply.status });
            return await reply.json();
          } catch (error) {
            if (turn >= tries || error.status === 404 || error.status === 400) throw error;
            await new Promise((go) => setTimeout(go, 700 * turn));
          }
        }
      } finally { release(); }
    })();
    answers.set(url, { at: Date.now(), promise });
    promise.catch(() => { if (answers.get(url)?.promise === promise) answers.delete(url); });
    if (answers.size > 220) answers.delete(answers.keys().next().value);
    return promise;
  };
  const SITE = () => `https://site.api.espn.com/apis/site/v2/sports/${A.sport.path}`;
  const COMMON = () => `https://site.web.api.espn.com/apis/common/v3/sports/${A.sport.path}`;
  const MINUTE = 60_000;
  A.api = {
    board: (day, ttl = 12_000) => A.getJson(`${SITE()}/scoreboard?dates=${day.replaceAll("-", "")}&limit=100`, ttl),
    month: (month) => A.getJson(`${SITE()}/scoreboard?dates=${month}&limit=600`, 10 * MINUTE),
    game: (id, ttl = 12_000) => A.getJson(`${SITE()}/summary?event=${id}`, ttl),
    injuries: () => A.getJson(`${SITE()}/injuries`, 15 * MINUTE),
    roster: (team) => A.getJson(`${SITE()}/teams/${team}/roster`, 30 * MINUTE),
    athlete: (id) => A.getJson(`${COMMON()}/athletes/${id}`, 30 * MINUTE),
    career: (id, type = 2) => A.getJson(`${COMMON()}/athletes/${id}/stats?seasontype=${type}`, 60 * MINUTE),
    bio: (id) => A.getJson(`${COMMON()}/athletes/${id}/bio`, 60 * MINUTE),
  };
  A.face = (id) => `https://a.espncdn.com/combiner/i?img=/i/headshots/${A.sport.id}/players/full/${id}.png&w=200&h=146`;
  A.logo = (team) => `https://a.espncdn.com/combiner/i?img=/i/teamlogos/${A.sport.id}/500-dark/${(team?.logoCode || team?.abbr || "").toLowerCase()}.png&w=120&h=120`;

  /* ---------- colours ---------- */
  const rgb = (hex) => [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16) || 0);
  const hexOf = (list) => `#${list.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
  const light = (hex) => { const [r, g, b] = rgb(hex).map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const mix = (hex, other, share) => { const a = rgb(hex), b = rgb(other); return hexOf(a.map((v, i) => v + (b[i] - v) * share)).slice(1); };
  /** Four roles per team, as on the MLB board: text that reads on dark, a fill, a deep fill and a trim. */
  A.palette = (abbr, color = "444444", alternate = "999999") => {
    const [main, trim] = A.sport.colors[abbr] || [color, alternate];
    if (window.OTSpirit) return OTSpirit.palette(main, trim);
    let text = light(main) < 0.02 && light(trim) > 0.12 ? trim : main;
    for (let turn = 0; light(text) < 0.3 && turn < 12; turn++) text = mix(text, "ffffff", 0.16);
    let fill = main;
    while (light(fill) > 0.2) fill = mix(fill, "000000", 0.14);
    return { text: `#${text}`, fill: `#${fill}`, deep: `#${mix(fill, "05070b", 0.62)}`, trim: `#${light(trim) < 0.05 ? mix(trim, "ffffff", 0.35) : trim}` };
  };
  const apart = (a, b) => { const x = rgb(a.slice(1)), y = rgb(b.slice(1)); return Math.hypot(...x.map((v, i) => v - y[i])); };
  /** Two blue teams would look the same on the ice or floor, so the visitors switch to their second color. */
  const settleColors = (game) => {
    const look = (team) => A.palette(team.abbr, team.color, team.alternate), far = () => apart(look(game.away).fill, look(game.home).fill);
    const best = [[false, false], [true, false], [false, true]].map(([a, h]) => { game.away.swap = a; game.home.swap = h; const away = A.teamPalette(game.away), home = A.teamPalette(game.home); return { a, h, d: apart(away.fill, home.fill) }; });
    const use = far() >= 70 ? best[0] : best[1].d >= 70 ? best[1] : best.reduce((x, y) => (y.d > x.d ? y : x));
    game.away.swap = use.a; game.home.swap = use.h;
    return game;
  };
  A.teamPalette = (team) => { const [main, trim] = A.sport.colors[team.abbr] || [team.color || "444444", team.alternate || "999999"]; return team.swap ? A.palette("", trim, main) : A.palette("", main, trim); };
  A.teamVars = (team, side = "team") => { const c = A.teamPalette(team); return `--${side}-text:${c.text};--${side}-fill:${c.fill};--${side}-deep:${c.deep};--${side}-trim:${c.trim}`; };

  /* ---------- a day's games ---------- */
  A.readGame = (event) => {
    const match = event.competitions[0], status = event.status || match.status, kind = status.type;
    const side = (where) => {
      const one = match.competitors.find((c) => c.homeAway === where) || {}, team = one.team || {};
      return {
        id: String(team.id), abbr: team.abbreviation || "TBD", name: team.displayName || team.name || "TBD", short: team.shortDisplayName || team.name || "TBD",
        color: team.color, alternate: team.alternateColor, logoCode: /\/([\w-]+)\.png/.exec(team.logo || "")?.[1],
        score: Number(one.score) || 0, line: (one.linescores || []).map((l) => Number(l.displayValue ?? l.value) || 0),
        record: one.records?.[0]?.summary || "", winner: one.winner === true,
        leaders: (one.leaders || []).map((l) => ({ kind: l.abbreviation, value: l.leaders?.[0]?.displayValue, id: l.leaders?.[0]?.athlete?.id, name: l.leaders?.[0]?.athlete?.shortName })).filter((l) => l.id),
        starter: one.probables?.[0]?.athlete ? { id: String(one.probables[0].playerId || one.probables[0].athlete.id), name: one.probables[0].athlete.shortName, sure: one.probables[0].status?.name || "Probable" } : null,
        stats: Object.fromEntries((one.statistics || []).map((s) => [s.name, s.displayValue])),
      };
    };
    const odds = (match.odds || []).find(Boolean);
    const state = kind.state === "in" ? "in" : kind.completed ? "post" : /POSTPONED|CANCELED/.test(kind.name) ? "off" : kind.state === "post" ? "post" : "pre";
    return settleColors({
      id: String(event.id), start: event.date, day: A.dayOf(event.date), state, final: state === "post" && kind.name === "STATUS_FINAL", status: kind.shortDetail || kind.detail || "", name: kind.name,
      clock: status.displayClock, period: status.period || 0, type: event.season?.type || 2, season: event.season?.year,
      note: (match.notes || []).map((n) => n.headline).filter(Boolean)[0] || "", series: match.series || null,
      venue: match.venue?.fullName || "", tv: (match.broadcasts || []).flatMap((b) => b.names || []).join(", "),
      odds: odds ? { line: odds.details || "", total: Number(odds.overUnder) || null, spread: Number(odds.spread) || null, home: odds.homeTeamOdds?.moneyLine ?? odds.moneyline?.home?.close?.odds ?? null, away: odds.awayTeamOdds?.moneyLine ?? odds.moneyline?.away?.close?.odds ?? null } : null,
      lastPlay: match.situation?.lastPlay?.text || "", away: side("away"), home: side("home"),
    });
  };
  A.dayGames = async (day, ttl) => {
    const answer = await A.api.board(day, ttl);
    // Exhibition sides such as All-Star teams have no place in the standings.
    return (answer.events || []).filter((e) => e.competitions?.[0]?.competitors?.length === 2).map(A.readGame);
  };

  /* ---------- season logs ----------
     A game is [id, day, awayId, homeId, awayScore, homeScore, periods, type, note, awayLines, homeLines].
     sport.js names the columns of each player's line. build_season_log.py writes the same thing. */
  const unzip = async (url) => {
    const reply = await fetch(url);
    if (!reply.ok) throw new Error(`No saved log at ${url}`);
    return JSON.parse(await new Response(reply.body.pipeThrough(new DecompressionStream("gzip"))).text());
  };
  const shelf = new Promise((ready) => {
    try {
      const ask = indexedDB.open("arena-games", 1);
      ask.onupgradeneeded = () => ask.result.createObjectStore("games");
      ask.onsuccess = () => ready(ask.result);
      ask.onerror = ask.onblocked = () => ready(null);
    } catch { ready(null); }
  });
  const shelfGet = async (keys) => {
    const base = await shelf;
    if (!base || !keys.length) return [];
    return new Promise((done) => {
      const store = base.transaction("games").objectStore("games"), found = [];
      let left = keys.length;
      for (const key of keys) {
        const ask = store.get(key);
        ask.onsuccess = ask.onerror = () => { if (ask.result) found.push(ask.result); if (!--left) done(found); };
      }
    });
  };
  const shelfPut = async (key, value) => { const base = await shelf; try { base?.transaction("games", "readwrite").objectStore("games").put(value, key); } catch { /* full or private window */ } };

  /** A finished game from ESPN's summary, in the season log's form. */
  A.normalizeGame = (summary, game) => {
    const players = {};
    const { lines, shots } = A.sport.readLines(summary, game.type !== 2, players);
    const away = lines[game.away.id], home = lines[game.home.id];
    if (!away?.p?.length || !home?.p?.length) return null;
    return { players, shots, row: [game.id, game.day, game.away.id, game.home.id, game.away.score, game.home.score, game.period, game.type, game.note, away, home] };
  };

  const seasons = new Map();
  /** The log for a season, topped up with games that finished after the file was built. */
  A.season = (season, onProgress) => {
    if (!seasons.has(season)) {
      const promise = openSeason(season, onProgress);
      seasons.set(season, promise);
      promise.catch(() => seasons.delete(season));
    }
    return seasons.get(season);
  };
  async function openSeason(season, onProgress = () => {}) {
    let log;
    try { log = await unzip(`data/${season}.json.gz`); } catch {
      if (season !== A.seasonOf(A.today())) throw new Error(`There is no saved log for ${A.seasonLabel(season)}.`);
      log = { season, teams: await standingsTeams(), players: {}, games: [], through: `${season - 1}-09-20` };
    }
    log.extraShots = {};
    log.stamp = 1;
    if (season === A.seasonOf(A.today())) { onProgress("Catching up on recent games"); await A.topUp(log).catch(() => { log.behind = true; }); }
    return log;
  }
  async function standingsTeams() {
    const answer = await A.getJson(`https://site.api.espn.com/apis/v2/sports/${A.sport.path}/standings?level=3`, 60 * MINUTE), teams = {};
    for (const conference of answer.children) for (const division of conference.children || [conference]) for (const { team } of division.standings.entries) {
      teams[team.id] = [team.abbreviation, team.displayName, conference.name.replace(" Conference", ""), division.name.replace(" Division", "")];
    }
    return teams;
  }
  /** Adds finished games the log does not have yet. Returns how many were new. */
  A.topUp = async (log) => {
    const known = new Set(log.games.map((g) => g[0])), today = A.today(), missing = [];
    const months = new Set();
    for (let day = A.shift(log.through, -1); day <= today; day = A.shift(day, 1)) months.add(day.slice(0, 7).replace("-", ""));
    for (const answer of await Promise.all([...months].map(A.api.month))) {
      for (const event of answer.events || []) {
        const game = A.readGame(event);
        if (game.final && [2, 3, 5].includes(game.type) && log.teams[game.away.id] && log.teams[game.home.id] && !known.has(game.id)) missing.push(game);
      }
    }
    const saved = await shelfGet(missing.map((g) => `${A.sport.id}:${g.id}`)), have = new Set(saved.map((s) => s.row[0]));
    const fresh = await Promise.all(missing.filter((g) => !have.has(g.id)).map(async (game) => {
      try {
        const one = A.normalizeGame(await A.api.game(game.id, 10 * MINUTE), game);
        if (one) shelfPut(`${A.sport.id}:${game.id}`, one);
        return one;
      } catch { log.behind = true; return null; }
    }));
    const added = [...saved, ...fresh.filter(Boolean)].filter((one) => !known.has(one.row[0]));
    for (const one of added) { log.games.push(one.row); Object.assign(log.players, one.players); log.extraShots[one.row[0]] = one.shots; }
    if (added.length) { log.games.sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : a[0] - b[0])); log.stamp++; }
    return added.length;
  };
  const shotFiles = new Map();
  /** Every shot of a season: { gameId: [[playerId, x, y, result], ...] }. Only fetched when a shot chart is opened. */
  A.shots = async (log) => {
    if (!shotFiles.has(log.season)) shotFiles.set(log.season, unzip(`data/${log.season}-shots.json.gz`).catch(() => ({})));
    return { ...(await shotFiles.get(log.season)), ...log.extraShots };
  };
})();
