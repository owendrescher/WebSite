// The Game Center itself: scoreboard, forecasts, leaders, team stats, playoffs, game and player cards, tracker and feed.
(() => {
  "use strict";
  const A = window.Arena, S = A.sport, { $, $$, esc, clamp } = A;
  const nhl = S.id === "nhl";
  const state = {
    day: A.today(), page: "scoreboard", games: [], world: null, morning: null, now: null, injuries: null, error: "", loading: "",
    forecasts: new Map(), lineups: new Map(), boxes: new Map(), feed: new Map(), focus: null, turn: 0,
    picks: A.load("picks", {}), tracked: A.load("tracked", []), hide: A.load("hide", {}), options: { volume: 70, muted: false, tip: 40, accent: "", ...A.load("options", {}) },
    rail: { tab: "tracker", swap: false, compactTracker: false, compactFeed: false, trackerSort: "added", feedSort: "latest", feedKind: "", ...A.load("rail", {}) },
    sort: A.load("sort", "time"), leaders: { team: "", range: "season", pos: "", all: false, opponents: false }, teams: { divisions: true, sort: S.teamStats[0][0], down: true }, card: null, player: null, team: null,
  };
  const LENS = '<svg viewBox="0 0 24 24"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg>';
  const PAGES = [["scoreboard", "Scoreboard"], ["leaders", "Leaders"], ["teams", "Team Stats"], ["playoffs", "Playoff Picture"], ["forecasts", "Forecasts"]];

  /* ---------- frame ---------- */
  document.title = S.title;
  document.body.className = `arena arena-${S.id}`;
  document.body.innerHTML = `
    <div class="shell">
      <main class="main">
        <header class="top hd">
          <h1 class="hd-title">${S.name} Game Center</h1>
          <nav class="hd-leagues" aria-label="Switch league">${[["mlb", "../mlb/light_mlb.html"], ["nfl", "../nfl/database.html"], ["nhl", "../nhl/index.html"], ["nba", "../nba/index.html"], ["ufc", "../ufc/index.html"]].map(([id, to]) => (id === S.id ? `<span aria-current="page">${id}</span>` : `<a href="${to}">${id}</a>`)).join("")}</nav>
          <button class="hd-prev" data-do="step" data-by="-1" aria-label="Back a day">‹</button><input class="hd-field" id="day" type="date" aria-label="Date"><button class="hd-next" data-do="step" data-by="1" aria-label="Forward a day">›</button><button class="hd-today" data-do="today">Today</button>
          <span class="hd-note" id="summary"></span>
          <button class="hd-search" data-do="search" aria-label="Search players" data-tip="Search players  ( / )">${LENS}</button>
          <button class="hd-options" data-do="options" aria-label="Options and help" data-tip="Options and help">⚙</button>
          <button class="hd-lab" type="button" data-labs aria-haspopup="true" aria-expanded="false" title="HR Lab, Goal Lab and Bucket Lab">Labs</button>
          <nav class="tabs hd-tabs" role="tablist">${PAGES.map(([id, name]) => `<button role="tab" data-do="page" data-page="${id}">${name}</button>`).join("")}</nav>
          <button class="hd-sort" data-do="sort" id="sortButton" data-tip="Order the games by start time, or by how good they look"></button>
          <div class="menu hd-second-wrap"><button class="hd-second" data-do="menu" aria-expanded="false" id="hideButton">Hide</button><div class="menu-list" id="hideMenu" role="menu" hidden></div></div>
          <button class="hd-clear" data-do="clear-picks" id="clearPicks">Clear picks</button>
          <div class="bar hd-bar" id="bar"></div>
        </header>
        <section class="page" id="page" aria-live="off"></section>
      </main>
      <aside class="rail"><section class="panel" id="tracker"></section><section class="panel" id="feed"></section></aside>
    </div>
    <section class="layer" id="gameLayer" hidden></section><section class="layer" id="teamLayer" hidden></section><section class="layer" id="playerLayer" hidden></section><section class="layer" id="searchLayer" hidden></section><section class="layer" id="optionsLayer" hidden></section>
    <div class="tip" id="tip" role="tooltip" hidden></div><div class="toasts" id="toasts" aria-live="polite"></div>`;

  /* ---------- small pieces ---------- */
  const put = (node, html) => { if (node.lastHtml !== html) { node.lastHtml = html; node.innerHTML = html; } };
  const team = (id) => (state.now || state.morning)?.teams.get(String(id));
  const player = (id) => state.now?.players.get(String(id));
  const logo = (t, extra = "") => `<img class="logo ${extra}" src="${A.logo(t)}" alt="" loading="lazy">`;
  const face = (id, extra = "") => `<img class="face ${extra}" src="${A.face(id)}" alt="" loading="lazy" data-face>`;
  const empty = (text) => `<p class="empty">${text}</p>`;
  const save = (key) => A.save(key, state[key]);
  document.addEventListener("error", (event) => { const image = event.target; if (image.matches?.("[data-face]")) image.classList.add("is-missing"); else if (image.matches?.(".logo")) image.style.visibility = "hidden"; }, true);
  function toast(text) { const one = document.createElement("p"); one.textContent = text; $("#toasts").append(one); setTimeout(() => one.remove(), 3800); }
  const statusOf = (game) => (game.state === "pre" ? A.timeLabel(game.start) : game.state === "in" ? (/HALFTIME|END_PERIOD/.test(game.name) ? game.status : `${S.periodName(game.period, game.type)} ${game.clock}`) : game.state === "off" ? game.status : game.status.replace(/^Final\b/, "Final"));

  /* ---------- emoji: see badges.js ---------- */
  const starOf = (game) => { const f = state.forecasts.get(game?.id); if (!f) return ""; if (f.star === undefined) f.star = ["away", "home"].flatMap((side) => A.projectTeam(state.morning, state.lineups.get(game.id)[side], game[side === "away" ? "home" : "away"].id)).sort((a, b) => b.projection.main - a.projection.main)[0]?.player.id || ""; return f.star; };
  /** A player's emoji on this day, judged on the games before it. */
  /** Tonight's reason wins when the same emoji comes up twice. */
  const once = (list) => list.filter((one, i) => list.findIndex((other) => other[0] === one[0]) === i);
  function marks(id, { streak = true } = {}) {
    const p = state.morning?.players.get(String(id));
    if (!p) return [];
    const game = state.games.find((g) => g.away.id === p.team || g.home.id === p.team), run = streak && A.streakOf(p);
    return [...A.badges(p, { context: state.morning, day: state.day, opponent: game && (game.home.id === p.team ? game.away.id : game.home.id), star: starOf(game) }), ...(run ? [run] : [])];
  }
  const badges = (id, options) => A.badgeHtml(marks(id, options));

  /* ---------- sound ---------- */
  let audio;
  function horn(big = false) {
    if (state.options.muted || !state.options.volume) return;
    try {
      audio ||= new AudioContext(); audio.resume();
      const level = (state.options.volume / 100) * 0.16, now = audio.currentTime;
      for (const [pitch, wait, length] of S.horn) {
        const tone = audio.createOscillator(), gain = audio.createGain(), filter = audio.createBiquadFilter(), long = length * (big ? 1.5 : 1);
        tone.type = "sawtooth"; tone.frequency.value = pitch; filter.type = "lowpass"; filter.frequency.value = 1100;
        gain.gain.setValueAtTime(0, now + wait); gain.gain.linearRampToValueAtTime(level, now + wait + 0.05); gain.gain.setValueAtTime(level, now + wait + long * 0.7); gain.gain.linearRampToValueAtTime(0, now + wait + long);
        tone.connect(filter).connect(gain).connect(audio.destination); tone.start(now + wait); tone.stop(now + wait + long + 0.05);
      }
    } catch { /* no sound here */ }
  }

  /* ---------- loading a day ---------- */
  async function openDay(day, keep = {}) {
    const turn = ++state.turn;
    clearTimeout(timer);
    Object.assign(state, { day, games: [], morning: null, now: null, error: "", worldError: "", loading: "Loading games", card: keep.card ? state.card : null });
    state.forecasts.clear(); state.lineups.clear(); state.boxes.clear(); state.feed.clear();
    if (!keep.card) closeLayer("gameLayer");
    draw(); note();
    const board = A.dayGames(day).then((games) => { if (turn === state.turn) { state.games = games; state.loading = ""; draw(); fetchBoxes(); } })
      .catch(() => { if (turn === state.turn) { state.loading = ""; state.error = "ESPN's scoreboard didn't answer. Check the connection, then press Refresh."; draw(); } });
    const world = A.openDay(day).then(async (found) => {
      if (turn !== state.turn) return;
      state.world = found; state.morning = found.on(day); state.now = found.on(A.shift(day, 1));
      if (day >= A.today()) state.injuries = await (state.injuries || A.injuries().catch(() => null));
    }).catch((error) => { if (turn === state.turn) state.worldError = error.message; });
    await Promise.all([board, world]);
    if (turn !== state.turn) return;
    predict(); draw(); schedule();
    if (keep.game) openGame(keep.game, keep.tab);
  }
  /** Before or during a game the forecast knows the injuries and starters. For past days it only knows what came before. */
  function predict() {
    if (!state.morning) return;
    const injuries = state.day >= A.today() ? state.injuries : null;
    for (const game of state.games) {
      const away = A.lineup(state.morning, game.away.id, injuries), home = A.lineup(state.morning, game.home.id, injuries);
      state.lineups.set(game.id, { away, home });
      const net = (side, line) => game[side].starter?.id || starterFrom(game, side) || line.goalies[0]?.id;
      const forecast = A.forecast(state.morning, game, { ...(injuries ? { away, home } : {}), awayGoalie: net("away", away), homeGoalie: net("home", home) });
      if (forecast) state.forecasts.set(game.id, { ...forecast, awayGoalie: net("away", away), homeGoalie: net("home", home) });
    }
  }
  const starterFrom = (game, side) => { const list = state.boxes.get(game.id)?.lines[game[side].id]?.g; return list?.length ? list.reduce((a, b) => (b[4] > a[4] ? b : a))[0] : null; };
  const rowsOf = (game, side) => {
    const lines = state.boxes.get(game.id)?.lines[game[side].id];
    const read = (columns, list) => (list || []).map((line) => Object.fromEntries(columns.map((c, i) => [c, line[i]])));
    return lines ? [...read(S.columns, lines.p), ...read(S.goalieColumns, lines.g)] : [];
  };
  const isRunning = (game) => game.state === "in";
  let timer = 0;
  async function fetchBoxes(fresh = false) {
    const turn = state.turn, list = state.games.filter((g) => g.state === "in" || (g.state === "post" && (!state.boxes.get(g.id)?.final)));
    await Promise.all(list.map(async (game) => {
      try {
        const summary = await A.api.game(game.id, game.state === "in" ? 9000 : 600_000);
        if (turn !== state.turn) return;
        const names = {}, box = { ...S.readLines(summary, game.type !== 2, names), names, summary, final: game.state === "post" };
        const first = !state.boxes.has(game.id);
        state.boxes.set(game.id, box);
        const known = new Set((state.feed.get(game.id) || []).map((h) => h.id)), found = A.highlights(summary, game, state.forecasts.get(game.id)?.margin || 0);
        state.feed.set(game.id, found);
        const news = found.filter((h) => !known.has(h.id));
        if (!first && fresh && news.length && game.state === "in") { horn(news.some((h) => h.points >= 470)); flash(game.id, news.at(-1)); }
      } catch { /* the card still shows the score */ }
      if (turn === state.turn) { drawRail(); if (state.card?.id === game.id) drawGame(); }
    }));
    if (turn === state.turn) { if (state.page === "scoreboard") draw(); settle(); }
  }
  function flash(id, news) { const node = $(`.game[data-game="${id}"]`); if (!node) return; node.classList.add("just-scored"); setTimeout(() => node.classList.remove("just-scored"), 6000); toast(`${news.team.abbr}: ${news.title}`); }
  function schedule() {
    clearTimeout(timer);
    if (state.day !== A.today() && !state.games.some(isRunning)) return;
    const soon = state.games.some((g) => g.state === "pre" && Date.parse(g.start) - Date.now() < 9e5);
    timer = setTimeout(refresh, document.hidden ? 120_000 : state.games.some(isRunning) ? 15_000 : soon ? 30_000 : 180_000);
  }
  async function refresh() {
    const turn = state.turn;
    try {
      const games = await A.dayGames(state.day, 5000);
      if (turn !== state.turn) return;
      const ended = games.some((g) => g.final && state.games.find((old) => old.id === g.id && !old.final));
      state.games = games; state.error = "";
      await fetchBoxes(true);
      if (ended && state.world && state.day === A.today()) { await A.topUp(state.world.log).catch(() => {}); if (turn === state.turn) state.now = state.world.on(A.shift(state.day, 1)); }
      if (turn === state.turn) { draw(); if (state.card) drawGame(); }
    } catch { /* keep what is on screen and try again */ }
    if (turn === state.turn) schedule();
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - (state.seen || 0) > 20_000) { state.seen = Date.now(); if (state.day === A.today()) refresh(); } });

  /* ---------- picks ---------- */
  function pick(id, side) {
    const game = state.games.find((g) => g.id === id), kept = state.picks[id] || {};
    if (!game) return;
    if (game.state !== "pre") return toast(game.state === "in" ? "This game has started, so picks are locked." : "This game is over, so picks are locked.");
    const total = side === "over" || side === "under", field = total ? "total" : "side";
    if (total && !game.odds?.total) return toast("There is no total posted for this game yet.");
    if (kept[field] === side) delete kept[field]; else kept[field] = side;
    if (kept.side || kept.total) {
      const forecast = state.forecasts.get(id);
      state.picks[id] = { ...kept, day: game.day, away: game.away.abbr, home: game.home.abbr, line: kept.total ? kept.line ?? game.odds?.total : undefined, model: forecast ? (forecast.homeWin >= 0.5 ? "home" : "away") : undefined, chance: forecast && kept.side ? forecast[`${kept.side}Win`] : undefined };
    } else delete state.picks[id];
    save("picks"); draw();
  }
  function settle() {
    let changed = false;
    for (const game of state.games) {
      const one = state.picks[game.id];
      if (!one || !game.final || one.score) continue;
      const won = game.home.score > game.away.score ? "home" : "away", total = game.home.score + game.away.score;
      one.score = `${game.away.score}-${game.home.score}`; one.winner = won;
      if (one.side) one.hit = one.side === won;
      if (one.total) one.totalHit = total === one.line ? null : (total > one.line) === (one.total === "over");
      changed = true;
    }
    if (changed) save("picks");
    drawRail();
  }
  /** Picks left open on days that weren't looked at again. */
  async function settleOld() {
    const days = [...new Set(Object.values(state.picks).filter((p) => !p.score && p.day < A.today()).map((p) => p.day))].slice(-12);
    for (const day of days) { try { const games = await A.dayGames(day, 600_000), now = state.games; state.games = games; settle(); state.games = now; } catch { /* later */ } }
    drawRail();
  }

  /* ---------- the page ---------- */
  function draw() {
    $("#day").value = state.day;
    $$(".tabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.page === state.page));
    const live = state.games.filter(isRunning).length;
    put($("#summary"), state.loading ? "Loading games" : `<span>${live ? '<i class="live-dot"></i>' : ""}${live}/${state.games.length} Live Games</span><b>${A.dayLabel(state.day, { month: "long" })} ${A.ordinal(Number(state.day.slice(8)))}, ${state.day.slice(0, 4)}</b>`);
    const hidden = ["post", "in", "pre"].filter((k) => state.hide[k]).length, board = state.page === "scoreboard";
    put($("#hideButton"), hidden ? `Hide <b>${hidden}</b>` : "Hide");
    put($("#hideMenu"), [["post", "Past games"], ["in", "Ongoing games"], ["pre", "Future games"]].map(([id, name]) => `<button role="menuitemcheckbox" data-do="hide" data-state="${id}" aria-checked="${Boolean(state.hide[id])}"><i></i>${name}</button>`).join(""));
    put($("#sortButton"), state.sort === "hype" ? "Best first" : "Start time");
    $("#sortButton").disabled = $("#hideButton").disabled = !board;
    $("#clearPicks").disabled = !state.games.some((g) => g.state === "pre" && state.picks[g.id]);
    document.documentElement.style.setProperty("--top-h", `${$(".top").offsetHeight}px`);
    document.title = live ? `(${live} live) ${S.title}` : S.title;
    document.body.dataset.page = state.page;
    ({ scoreboard: drawBoard, forecasts: drawForecasts, leaders: drawLeaders, teams: drawTeams, playoffs: drawPlayoffs })[state.page]();
    drawRail();
  }
  const needsLog = () => (state.now ? "" : state.worldError ? empty(esc(state.worldError)) : empty("Warming up: reading every game of the season"));

  function drawBoard() {
    put($("#bar"), "");
    if (state.loading || state.error) return put($("#page"), `${empty(state.error || state.loading)}${state.error ? '<p class="center"><button class="chip" data-do="refresh">Refresh</button></p>' : ""}`);
    if (!state.games.length) return put($("#page"), `${empty(`The league has the night off on ${A.dayLabel(state.day)}. Try the arrows at the top.`)}<p class="center"><button class="chip" data-do="nearest" data-by="-1">Last game day</button> <button class="chip" data-do="nearest" data-by="1">Next game day</button></p>`);
    const order = { in: 0, pre: 1, post: 2, off: 3 }, hype = (g) => (g.state === "post" ? -1 : A.excitement(g, state.forecasts.get(g.id)));
    const list = state.games.filter((g) => !state.hide[g.state]).sort((a, b) => (b.id === state.focus) - (a.id === state.focus) || (state.sort === "hype" ? hype(b) - hype(a) : order[a.state] - order[b.state] || Date.parse(a.start) - Date.parse(b.start)));
    put($("#page"), list.length ? `<div class="games">${list.map(gameCard).join("")}</div>` : empty("Every game on this day is hidden. Use Hide at the top to bring them back."));
  }
  function gameCard(game) {
    const forecast = state.forecasts.get(game.id), pick_ = state.picks[game.id] || {}, over = game.state === "post", started = over || game.state === "in", hype = A.excitement(game, forecast);
    const row = (side) => {
      const t = game[side], full = state.morning?.teams.get(t.id), other = side === "away" ? "home" : "away", chosen = pick_.side === side;
      const result = !chosen ? "" : over ? (t.score > game[other].score ? "is-hit" : "is-miss") : started ? (t.score > game[other].score ? "is-ahead" : t.score < game[other].score ? "is-behind" : "") : "";
      return `<div class="row ${side} ${chosen ? "is-picked" : ""} ${result} ${over && t.score < game[other].score ? "is-loser" : ""}" style="${A.teamVars(t)}" data-do="pick" data-side="${side}" role="button" tabindex="0" aria-pressed="${chosen}" aria-label="Pick ${esc(t.name)}">
        <span class="mark">${logo(t)}${full?.streak ? `<span class="streak ${full.streak[0] === "W" ? "is-win" : "is-loss"}">${full.streak}</span>` : ""}</span><div class="who"><b>${esc(t.abbr)}</b><small>${esc((over || started ? t.record : full && full.gp ? S.record(full) : t.record).split(",")[0])}</small></div>
        <div class="meta">${cardMeta(game, side)}</div><span class="score">${started ? t.score : forecast ? `<small data-tip="Projected score">${forecast[`${side}Score`].toFixed(S.decimals)}</small>` : ""}</span></div>`;
    };
    const pips = started ? `<span class="pips" aria-hidden="true">${Array.from({ length: Math.max(S.periods, game.period) }, (_, i) => `<i class="${i + 1 < game.period || over ? "is-done" : i + 1 === game.period ? "is-now" : ""}"></i>`).join("")}</span>` : "";
    const last = state.feed.get(game.id)?.at(-1), text = game.state === "in" ? game.lastPlay || last?.title || "" : over ? game.note || last?.title || "" : forecast ? `${forecast.homeWin >= 0.5 ? game.home.abbr : game.away.abbr} ${A.pct(Math.max(forecast.homeWin, forecast.awayWin))}` : game.tv;
    return `<article class="game state-${game.state} ${game.id === state.focus ? "is-focus" : ""}" data-game="${game.id}">
      ${row("away")}
      <div class="strip"><button class="strip-open" data-do="open-game" data-tip="Open the game card  ( L )"><b class="status when is-${game.state === "off" ? "post" : game.state}">${esc(statusOf(game))}</b>${pips}${special(game)}<span class="last">${esc(text)}</span></button>
        ${game.state === "pre" && game.odds?.total ? `<span class="total" data-tip="Total from ${esc(game.odds.line)}. Pick under or over."><button data-do="pick" data-side="under" aria-pressed="${pick_.total === "under"}" aria-label="Under ${game.odds.total}">↓</button>${game.odds.total}<button data-do="pick" data-side="over" aria-pressed="${pick_.total === "over"}" aria-label="Over ${game.odds.total}">↑</button></span>` : ""}
        ${!over && hype ? `<span class="hype" style="--hype:${hype}%" data-tip="${isRunning(game) ? "How tense it is right now" : "How good it looks on paper"}: ${hype} of 100"><i></i>${hype}</span>` : ""}</div>
      ${row("home")}</article>`;
  }
  /** Hockey: man advantage. Basketball: a scoring run. */
  function special(game) {
    const summary = state.boxes.get(game.id)?.summary;
    if (!isRunning(game) || !summary) return "";
    const plays = A.plays(summary, game), latest = plays.at(-1);
    if (nhl) {
      const strength = latest?.raw.strength?.text, side = latest?.team === game.home.id ? game.home : game.away, up = strength === "Power Play" ? side : strength === "Shorthanded" ? (side === game.home ? game.away : game.home) : null;
      return up ? `<span class="tag hot">${up.abbr} PP</span>` : "";
    }
    const run = runOf(plays, game);
    return run.points >= 7 ? `<span class="tag hot">${run.team.abbr} ${run.points}-0 run</span>` : "";
  }
  function runOf(plays, game) {
    let points = 0, side = "";
    for (let i = plays.length - 1; i >= 0; i--) if (plays[i].scoring) { const before = plays[i - 1] || { home: 0, away: 0 }, scored = plays[i].home > before.home ? "home" : "away"; if (side && scored !== side) break; side = scored; points += plays[i][scored] - before[scored]; }
    return { points, team: game[side || "home"] };
  }
  function cardMeta(game, side) {
    const t = game[side], rows = rowsOf(game, side);
    if (game.state !== "pre" && rows.length) {
      const names = state.boxes.get(game.id).names, best = [...rows].sort((a, b) => S.stars(b) - S.stars(a))[0], net = rows.find((r) => r.sa !== undefined);
      return `<span><b>${esc(names[best.id]?.[0])}</b> ${game.state === "post" ? "" : A.badgeHtml(A.tonight(best))}</span><small>${esc(S.boxLine(best).split(", ").slice(0, 3).join(", "))}</small>${nhl && net && net !== best && isRunning(game) ? `<small>${esc(names[net.id]?.[0])} ${net.sv}/${net.sa}</small>` : ""}`;
    }
    if (nhl) {
      const id = game[side].starter?.id || state.forecasts.get(game.id)?.[`${side}Goalie`], goalie = state.morning?.players.get(id);
      if (goalie) return `<span><b>${esc(goalie.name)}</b> ${badges(id)}</span><small>${A.stat("svp", goalie.sum, state.morning)}, ${A.stat("gaa", goalie.sum, state.morning)} GAA</small><small>${game[side].starter ? esc(game[side].starter.sure) : "Likely"}</small>`;
      if (t.starter) return `<span><b>${esc(t.starter.name)}</b></span><small>${esc(t.starter.sure)}</small>`;
    }
    const lineup = state.lineups.get(game.id)?.[side], star = lineup && [...lineup.players].sort((a, b) => b.player.worth - a.player.worth)[0]?.player;
    return star ? `<span><b>${esc(star.name)}</b> ${badges(star.id)}</span><small>${S.row.slice(0, nhl ? 3 : 2).map((k) => `${A.stat(k, star.sum, state.morning)} ${S.stats[k][0]}`).join(", ")}</small>` : "";
  }

  /** Title on the left, one control on the right, as at the top of every MLB page. */
  const pageHead = (title, about, control = "") => `<header class="page-head"><div><h2>${title}</h2><p>${about}</p></div>${control}</header>`;

  /* ---------- forecasts page ---------- */
  function drawForecasts() {
    put($("#bar"), "");
    if (!state.morning) return put($("#page"), needsLog());
    const cards = state.games.map((game) => {
      const f = state.forecasts.get(game.id);
      if (!f) return "";
      const right = game.state === "post" ? (f.homeWin >= 0.5) === (game.home.score > game.away.score) : null, factor = [...f.factors].sort((a, b) => Math.abs(b.value) - Math.abs(a.value)).slice(0, 3);
      return `<article class="forecast" data-game="${game.id}">
        <header><button class="link" data-do="open-game" data-tab="forecast">${game.away.abbr} at ${game.home.abbr}</button><span>${esc(statusOf(game))}</span>${right === null ? "" : `<b class="verdict ${right ? "is-hit" : "is-miss"}">${right ? "Called it" : "Missed"}</b>`}</header>
        ${chanceBar(game, f)}
        <div class="projected"><span style="${A.teamVars(game.away)}">${logo(game.away)}<b>${f.awayScore.toFixed(1)}</b></span><small>projected${game.state === "post" ? `<br>final ${game.away.score}-${game.home.score}` : ""}</small><span style="${A.teamVars(game.home)}"><b>${f.homeScore.toFixed(1)}</b>${logo(game.home)}</span></div>
        <ul class="reasons">${factor.map((x) => `<li><span>${x.name}</span><b>${Math.abs(x.value) < 0.05 ? "Even" : `${x.value > 0 ? game.home.abbr : game.away.abbr} ${A.signed(Math.abs(x.value), nhl ? 2 : 1)}`}</b></li>`).join("")}</ul>
        ${game.odds?.line ? `<footer>Market: ${esc(game.odds.line)}${game.odds.total ? `, total ${game.odds.total}` : ""}. Model total ${f.total.toFixed(1)}.</footer>` : ""}</article>`;
    }).join("");
    const watch = state.games.flatMap((game) => ["away", "home"].flatMap((side) => { const l = state.lineups.get(game.id)?.[side]; return l ? A.projectTeam(state.morning, l, game[side === "away" ? "home" : "away"].id).map((e) => ({ ...e, game, side })) : []; })).sort((a, b) => b.projection.main - a.projection.main).slice(0, 12);
    put($("#page"), `${pageHead("Forecasts", `${A.dayLabel(state.day)}, built from games before this day${state.day >= A.today() ? " plus today's injury list" : ""}. The model never sees the betting line.`)}${cards ? `<div class="forecasts">${cards}</div>` : empty("Nothing to predict on this day.")}
      ${watch.length ? `<h2 class="section">Players to watch</h2><div class="watch">${watch.map((e, i) => `<button class="person" data-do="player" data-id="${e.player.id}" style="${A.teamVars(e.game[e.side])}"><i>${i + 1}</i>${face(e.player.id)}<span><b>${esc(e.player.name)} ${badges(e.player.id)}</b><small>${e.game[e.side].abbr} ${e.side === "home" ? "vs" : "at"} ${e.game[e.side === "home" ? "away" : "home"].abbr}</small></span><em>${projectionText(e.projection)}</em></button>`).join("")}</div>` : ""}
      <h2 class="section">The model's report card</h2><div id="modelRecord">${state.record?.key === recordKey() ? recordHtml(state.record) : empty("Replaying the season")}</div>`);
    if (state.record?.key !== recordKey()) replaySeason();
  }
  const projectionText = (p) => (nhl ? `${A.pct(p.chances.goal)}<small>to score</small>` : `${p.main.toFixed(1)}<small>points</small>`);
  const recordKey = () => `${state.now.season}/${state.world.log.stamp}/${state.day}`;
  async function replaySeason() {
    const key = recordKey();
    if (state.replaying === key) return;
    state.replaying = key;
    const result = await A.modelRecord(state.world.log, state.world.before, A.shift(state.day, 1));
    state.record = { ...result, key }; state.replaying = "";
    if (state.now && recordKey() === key && state.page === "forecasts" && $("#modelRecord")) put($("#modelRecord"), recordHtml(state.record));
  }
  const recordHtml = (r) => !r.count ? empty("No games to check yet this season.") : `<div class="record"><p><b>${A.pct(r.right / r.count, 1)}</b> of ${r.count} winners picked in ${A.seasonLabel(state.now.season)}, each using only earlier games. Always taking the home team: ${A.pct(r.home / r.count, 1)}. Injuries and goalies are left out of this replay.</p>
    <table><thead><tr><th>Model said</th><th>Games</th><th>Favorite won</th></tr></thead><tbody>${r.bins.filter((b) => b.n >= 5).map((b) => `<tr><td>${A.pct(b.said / b.n)}</td><td>${b.n}</td><td>${A.pct(b.won / b.n)}</td></tr>`).join("")}</tbody></table></div>`;
  const chanceBar = (game, f) => `<div class="chance" style="${A.teamVars(game.away, "a")};${A.teamVars(game.home, "h")};--share:${(f.awayWin * 100).toFixed(1)}%"><span><b>${A.pct(f.awayWin)}</b> ${game.away.abbr}</span><i></i><span>${game.home.abbr} <b>${A.pct(f.homeWin)}</b></span></div>`;

  /* ---------- leaders page ---------- */
  function drawLeaders() {
    const L = state.leaders, options = (list, now) => list.map(([v, n]) => `<option value="${v}" ${v === now ? "selected" : ""}>${n}</option>`).join("");
    const teams = state.now ? [...state.now.teams.values()].sort((a, b) => a.name.localeCompare(b.name)).map((t) => [t.id, t.name]) : [];
    put($("#bar"), `<label>Team <select data-set="team">${options([["", "League"], ...teams], L.team)}</select></label><label>Range <select data-set="range">${options([["season", "Season"], ["30", "Last 30 days"], ["14", "Last 14 days"], ["7", "Last 7 days"], ["1", "This day"]], L.range)}</select></label>
      <label>Position <select data-set="pos">${options(S.positions, L.pos)}</select></label><label>Minimum <select data-set="all">${options([["", "Qualified"], ["1", "Everyone"]], L.all ? "1" : "")}</select></label>
      <button class="chip" data-do="opponents" aria-pressed="${L.opponents}">Show today's opponents</button><span class="bar-note">${S.name} leaders | ${A.seasonLabel(A.seasonOf(state.day))}, through ${A.dayLabel(state.day, { month: "short", day: "numeric" })}</span>`);
    if (!state.now) return put($("#page"), needsLog());
    const since = L.range === "season" ? null : A.shift(state.day, 1 - Number(L.range)), playing = new Set(state.games.flatMap((g) => [g.away.id, g.home.id]));
    const pool = [...state.now.players.values()].filter((p) => (!L.team || p.team === L.team) && (!L.opponents || playing.has(p.team)) && S.inPosition(p.pos, L.pos)).map((p) => ({ p, t: since ? p.recent(0, since) : p.sum })).filter((e) => e.t.gp);
    const most = Math.max(1, ...pool.map((e) => e.t.gp));
    const board = (key) => {
      const [label, name, read, , how = {}] = S.stats[key], need = L.all ? 1 : how.goalie ? Math.max(1, most * 0.25) : most * 0.6;
      const list = pool.filter((e) => Boolean(how.goalie) === e.p.goalie && (!how.rate || (e.t.gp >= need && (L.all || !how.need || how.need(e.t))))).map((e) => ({ ...e, v: read(e.t, state.now.league) })).filter((e) => Number.isFinite(e.v) && (how.rate || how.signed || e.v > 0)).sort((a, b) => (how.low ? a.v - b.v : b.v - a.v)).slice(0, 10);
      const line = (e) => (e.p.goalie ? S.goalieSpotlight : S.spotlight).map((k) => `${A.stat(k, e.t, state.now)} ${S.stats[k][0]}`).join(", ");
      return `<article class="board"><header><b>${label}</b><span>${name}</span></header>${list.length ? list.map((e, i) => { const t = team(e.p.team); return `<button class="leader ${i ? "" : "is-first"}" data-do="player" data-id="${e.p.id}" style="${A.teamVars(t)}"><i>${i + 1}</i>${face(e.p.id)}<em class="abbr">${t.abbr}</em><span><b>${esc(e.p.name)} ${i ? "" : badges(e.p.id)}</b><small>${i ? `${esc(t.name)}` : line(e)}</small></span><strong>${A.stat(key, e.t, state.now)}</strong></button>`; }).join("") : empty("Nobody qualifies.")}</article>`;
    };
    const hot = pool.length ? hotBoard() : "";
    put($("#page"), `${hot}${S.leaders.filter(([, , keys]) => L.pos !== "G" || !nhl || S.stats[keys[0]][4]?.goalie).map(([title, about, keys]) => `<h2 class="section">${title} <small>${about}</small></h2><div class="boards">${keys.map(board).join("")}</div>`).join("")}`);
  }
  /** Who is above or below their own usual level over the last five games. */
  A.form = (p) => {
    if (p.goalie || p.games.length < 15) return 0;
    const v = p.games.map((g) => S.value(g.row)), last = v.slice(-5), rest = v.slice(0, -5), mean = A.sum(rest) / rest.length, sd = Math.sqrt(A.sum(rest, (x) => (x - mean) ** 2) / rest.length) || 1;
    return (A.sum(last) / 5 - mean) / (sd / Math.sqrt(5));
  };
  const formTag = (p) => (p ? badges(p.id) : "");
  function hotBoard() {
    const L = state.leaders, fresh = A.shift(state.day, -10), playing = new Set(state.games.flatMap((g) => [g.away.id, g.home.id]));
    const list = [...state.now.players.values()].filter((p) => p.games.at(-1)?.day >= fresh && p.overall >= 70 && (!L.team || p.team === L.team) && (!L.opponents || playing.has(p.team)) && S.inPosition(p.pos, L.pos)).map((p) => ({ p, z: A.form(p) }));
    const show = (rows, title) => `<article class="board streaks"><header><b>${title}</b><span>Last five games against their own season</span></header>${rows.map(({ p }) => { const t = p.recent(5); return `<button class="leader" data-do="player" data-id="${p.id}" style="${A.teamVars(team(p.team))}">${face(p.id)}<span><b>${esc(p.name)} ${badges(p.id)}</b><small>${S.row.map((k) => `${A.stat(k, t, state.now)} ${S.stats[k][0]}`).join(", ")}</small></span></button>`; }).join("") || empty("Nobody stands out right now.")}</article>`;
    return `<h2 class="section">Hot and cold <small>Good players on a heater, and good players who need a hug</small></h2><div class="boards two">${show(list.filter((e) => e.z > 1).sort((a, b) => b.z - a.z).slice(0, 6), "Hot")}${show(list.filter((e) => e.z < -1).sort((a, b) => a.z - b.z).slice(0, 6), "Cold")}</div>`;
  }

  /* ---------- team stats page ---------- */
  function drawTeams() {
    const T = state.teams;
    put($("#bar"), "");
    if (!state.now) return put($("#page"), needsLog());
    const all = [...state.now.teams.values()].filter((t) => t.gp), spec = S.teamStats.find((s) => s[0] === T.sort), value = (t) => { const v = spec[2](t); return typeof v === "string" ? Number(v.split("-")[0]) : v; };
    const order = (list) => (T.sort === S.teamStats[0][0] ? [...list].sort(S.rank) : [...list].sort((a, b) => (spec[4]?.low ? value(a) - value(b) : value(b) - value(a))));
    const sorted = (list) => (T.down ? order(list) : order(list).reverse());
    const table = (name, list) => `<div class="table-wrap"><table class="teams"><caption>${name}<span>${list.length} teams</span></caption><thead><tr><th>Team</th><th>${nhl ? "W-L-OTL" : "W-L"}</th>${S.teamStats.map(([key, about]) => `<th data-tip="${about}" aria-sort="${T.sort === key ? (T.down ? "descending" : "ascending") : "none"}"><button data-do="team-sort" data-key="${key}">${key}</button></th>`).join("")}<th>Streak</th></tr></thead><tbody>
      ${sorted(list).map((t) => `<tr style="${A.teamVars(t)}"><th><button data-do="team" data-id="${t.id}">${logo(t)}<b>${t.abbr}</b><span>${esc(t.name)}</span></button></th><td>${S.record(t)}</td>${S.teamStats.map(([key]) => { const rank = key === "L10" ? 0 : A.teamRank(state.now, t, key); return `<td ${rank ? `style="--heat:${(((all.length + 1) / 2 - rank) / (all.length / 2)).toFixed(2)}" class="heat ${rank <= all.length / 2 ? "is-good" : "is-poor"}" data-tip="${A.ordinal(rank)} in the league"` : ""}>${A.teamStat(t, key)}</td>`; }).join("")}<td>${t.streak}</td></tr>`).join("")}</tbody></table></div>`;
    const groups = T.divisions ? [...new Set(all.map((t) => `${t.conference}|${t.division}`))].sort().map((key) => { const [c, d] = key.split("|"); return table(`${d} <small>${c}</small>`, all.filter((t) => t.conference === c && t.division === d)); }) : [table("League", all)];
    put($("#page"), all.length ? pageHead("Team Stats", `${all.length} teams | ${A.seasonLabel(state.now.season)} regular season. Click a column to sort, or a team to open it.`, `<button class="chip" data-do="divisions" aria-pressed="${T.divisions}">Divisions ${T.divisions ? "on" : "off"}</button>`) + groups.join("") : empty("No games have been played yet this season."));
  }

  /* ---------- playoffs page ---------- */
  function drawPlayoffs() {
    if (!state.now) { put($("#bar"), ""); return put($("#page"), needsLog()); }
    const real = A.series(state.now), played = real.length > 0, B = A.bracket(state.now), season = A.seasonLabel(state.now.season);
    put($("#bar"), "");
    const banner = (inside) => `<section class="banner"><span class="flag">${played ? `${season} playoffs` : `If the ${season} playoffs started today`}</span><h2>Playoff Picture</h2><p>${played ? `Series as they stood after ${A.dayLabel(state.day)}` : `${A.dayLabel(state.day, { month: "short", day: "numeric" })} | ${nhl ? "Top three in each division plus two wild cards per conference." : "Six seeds per conference, then seeds 7 to 10 in the play-in. Level records are split by point difference, not the league's head-to-head rules."} Later rounds show the model's favorite, with its chance of winning that series.`}</p>${inside}</section>`;
    const line = (t, seed, right, note = "") => (t ? `<button class="seed" data-do="team" data-id="${t.id}" style="${A.teamVars(t)}"><i>${seed ?? ""}</i>${logo(t)}<b>${t.abbr}</b><small>${note || S.record(t)}</small><em>${right}</em></button>` : `<span class="seed is-open"><i></i><b>${note || "TBD"}</b></span>`);
    const seedOf = (t) => B[t.conference]?.seeds.get(t.id);
    // NBA seeds hang on head-to-head ties, which the log doesn't settle, so a played bracket leaves them out.
    const actual = (s) => { const need = s.round ? 4 : 1, over = Math.max(...Object.values(s.wins)) >= need, side = (t) => line(t, nhl ? seedOf(t) : "", s.wins[t.id], ""); return `<article class="series ${over ? "is-over" : ""}">${[s.high, s.low].map((t) => side(t).replace('class="seed"', `class="seed ${over && s.wins[t.id] < need ? "is-out" : ""}"`)).join("")}<footer>${over ? `${(s.wins[s.high.id] > s.wins[s.low.id] ? s.high : s.low).abbr} ${s.round ? `won in ${s.games.length}` : "advanced"}` : `Game ${s.games.length + 1} next`}</footer></article>`; };
    let html;
    if (played) {
      const rounds = [...new Set(real.map((s) => s.round))];
      html = banner(`<div class="bracket is-real">${rounds.map((r) => `<section><h3>${A.roundNames[r]}</h3>${real.filter((s) => s.round === r).map(actual).join("")}</section>`).join("")}</div>`);
    } else {
      const winner = (pair) => (!pair[0] || !pair[1] ? pair[0] || pair[1] : A.seriesChance(state.now, pair[0], pair[1]) >= 0.5 ? pair[0] : pair[1]), meet = (x, y) => [x, y].sort((a, b) => (a && b ? S.rank(a, b) : 0));
      const matchup = ([high, low, wait], guess) => { const p = high && low ? A.seriesChance(state.now, high, low) : null; return `<article class="series ${guess ? "is-guess" : ""}">${line(high, seedOf(high || {}) ?? "", p === null ? "" : A.pct(p))}${line(low, low && seedOf(low), p === null ? "" : A.pct(1 - p), low ? "" : `${wait}, from play-in`)}</article>`; };
      const side = (conference) => { const one = B[conference].pairs, two = [meet(winner(one[0]), winner(one[1])), meet(winner(one[2]), winner(one[3]))], three = [meet(winner(two[0]), winner(two[1]))]; return { rounds: [one, two, three], champion: winner(three[0]) }; };
      const west = side("Western"), east = side("Eastern"), names = nhl ? ["First round", "Second round", "West final", "East final", "Stanley Cup Final"] : ["First round", "Semifinals", "West finals", "East finals", "NBA Finals"];
      const column = (list, title, guess) => `<section><h4>${title}</h4><div>${list.map((pair) => matchup(pair, guess)).join("")}</div></section>`;
      const playIn = (conference) => (B[conference].playIn ? `<div class="play-in">${[[0, 1, "Winner is the 7 seed"], [2, 3, "Loser is out"]].map(([a, b, why]) => { const [x, y] = [B[conference].playIn[a], B[conference].playIn[b]], p = x && y ? 1 / (1 + Math.exp(-(state.now.ratings.net(x.id) - state.now.ratings.net(y.id) + state.now.ratings.home) * S.model.margin)) : 0.5; return `<article class="series">${line(x, seedOf(x || {}), A.pct(p))}${line(y, seedOf(y || {}), A.pct(1 - p))}<footer>${why}</footer></article>`; }).join("")}</div>` : "");
      const rank = [...state.now.teams.values()].filter((t) => t.gp).sort((a, b) => state.now.ratings.net(b.id) - state.now.ratings.net(a.id)).slice(0, 8);
      html = `${banner(`<div class="bracket-wide"><div class="half west"><h3>Western Conference</h3><div>${column(west.rounds[0], names[0])}${column(west.rounds[1], names[1], 1)}${column(west.rounds[2], names[2], 1)}</div></div><div class="half final"><h3>${names[4]}</h3><div>${column([meet(west.champion, east.champion)], "Model's pick", 1)}</div></div><div class="half east"><h3>Eastern Conference</h3><div>${column(east.rounds[2], names[3], 1)}${column(east.rounds[1], names[1], 1)}${column(east.rounds[0], names[0])}</div></div></div>`)}${B.Western.playIn ? `<h2 class="section">Play-in: win or go home</h2><div class="two-up">${playIn("Western")}${playIn("Eastern")}</div>` : ""}<h2 class="section">Strongest teams right now <small>Rating against an average team, recent games counting more</small></h2><div class="power">${rank.map((t, i) => `<button data-do="team" data-id="${t.id}" style="${A.teamVars(t)}"><i>${i + 1}</i>${logo(t)}<b>${t.abbr}</b><em>${A.signed(state.now.ratings.net(t.id), nhl ? 2 : 1)}</em></button>`).join("")}</div>`;
    }
    const length = S.gamesInSeason(state.now.season), hunt = (conference) => {
      const { hunt: list, cut } = B[conference];
      return `<div class="table-wrap"><table class="teams hunt"><caption>${conference}<span>${list.length} teams</span></caption><thead><tr><th>Team</th><th>Record</th><th data-tip="${nhl ? "Points" : "Games"} behind the last place">Back</th><th>Left</th><th data-tip="Pace for a full season">Pace</th><th data-tip="Their losses plus the last place's gains that would put them out">Out at</th></tr></thead><tbody>${list.map((t) => {
        const back = nhl ? cut.pts - t.pts : ((cut.w - t.w) + (t.l - cut.l)) / 2, left = length - t.gp, out = nhl ? t.pts + 2 * left - cut.pts + 1 : length + 1 - cut.w - t.l;
        return `<tr style="${A.teamVars(t)}"><th><button data-do="team" data-id="${t.id}">${logo(t)}<b>${t.abbr}</b><span>${esc(t.name)}</span></button></th><td>${S.record(t)}</td><td>${back || "-"}</td><td>${left}</td><td>${nhl ? Math.round((t.pts / t.gp) * length) + " pts" : `${Math.round((t.w / t.gp) * length)} wins`}</td><td>${out > 0 ? out : "Out"}</td></tr>`; }).join("")}</tbody></table></div>`;
    };
    put($("#page"), state.now.games.length ? `${html}<h2 class="section">${played ? "Missed out" : "Still in the hunt"}</h2><div class="two-up">${hunt("Western")}${hunt("Eastern")}</div>` : empty("No games have been played yet this season."));
  }

  /* ---------- side panels ---------- */
  function drawRail() {
    const R = state.rail;
    $(".rail").classList.toggle("is-swapped", R.swap);
    const picks = Object.entries(state.picks), done = picks.map(([, p]) => p).filter((p) => p.score);
    const wins = done.filter((p) => p.hit === true).length, losses = done.filter((p) => p.hit === false).length, model = done.filter((p) => p.side && p.model), modelWins = model.filter((p) => p.model === p.winner).length;
    put($("#tracker"), `<header><strong>Player Tracker</strong><b class="count">${state.tracked.length}</b><div class="panel-tools"><button data-do="rail" data-key="swap">Swap</button><button data-do="rail" data-key="compactTracker" aria-pressed="${R.compactTracker}">Compact</button><button data-do="rail" data-key="trackerSort">${{ added: "Time added", name: "By name", best: "Best day" }[R.trackerSort]}</button><button class="boxed" data-do="copy-tracker">Copy</button></div></header>
      <div class="panel-tabs"><button data-do="rail-tab" data-tab="tracker" aria-selected="${R.tab === "tracker"}">Players</button><button data-do="rail-tab" data-tab="picks" aria-selected="${R.tab === "picks"}">Picks ${wins}-${losses}</button>${R.tab === "tracker" && state.tracked.length ? '<button class="clear" data-do="clear-tracker">Clear all</button>' : ""}</div>
      <div class="panel-list ${R.compactTracker ? "is-compact" : ""}">${R.tab === "tracker" ? trackerHtml() : picksHtml(picks, { wins, losses, model: model.length, modelWins })}</div>`);
    if (!S.feedKinds.some(([k]) => k === R.feedKind)) R.feedKind = "";
    const items = [...state.feed.values()].flat().filter((h) => !R.feedKind || h.kinds.includes(R.feedKind)), time = (h) => Date.parse(h.play.wall) || Date.parse(h.game.start) + h.play.elapsed * 2000;
    items.sort((a, b) => (R.feedSort === "best" ? b.points - a.points : time(b) - time(a)));
    put($("#feed"), `<header><strong>${S.feedTitle}</strong><b class="count">${items.length}</b><div class="panel-tools"><button data-do="rail" data-key="swap">Swap</button><button data-do="rail" data-key="compactFeed" aria-pressed="${R.compactFeed}">Compact</button><button data-do="rail" data-key="feedSort">${R.feedSort === "best" ? "Best first" : "Latest first"}</button></div></header>
      <div class="panel-tabs is-kinds">${S.feedKinds.map(([v, n]) => `<button data-do="feed-kind" data-kind="${v}" aria-selected="${v === R.feedKind}">${n}</button>`).join("")}</div>
      <div class="panel-list ${R.compactFeed ? "is-compact" : ""}">${items.slice(0, 120).map(momentHtml).join("") || empty(state.games.length && !state.loading ? (state.games.every((g) => g.state === "pre") ? `${nhl ? "Goals, hat tricks, shutouts and fights" : "Buzzer beaters, triple-doubles, 30-point games and clutch shots"} show up here once the games start.` : state.rail.feedKind ? "Nothing of this kind yet." : "Nothing yet. It fills in as the games go on.") : "No games on this day.")}</div>`);
  }
  function momentHtml(h) {
    const before = h.test && state.morning ? (state.morning.players.get(h.who)?.games || []).filter((g) => (h.goalie || g.row.sa === undefined) && h.test(g.row)).length : null, row = h.feat && h.who ? findToday(h.who)?.row : null, tags = [...h.tags];
    if (!nhl && row && /Point Game/.test(h.title) && row.pts > Math.max(0, ...(state.morning?.players.get(h.who)?.games || []).map((g) => g.row.pts))) tags.push("Season high");
    const when = h.play.wall ? A.timeLabel(h.play.wall).replace(/\s/, "\u00a0") : "", first = before === null ? h.detail : `${A.ordinal(before + 1)} ${h.noun} of season`, second = h.feat ? (row ? S.boxLine(row).split(", ").slice(0, 3).join(", ") : before === null ? "" : h.detail) : h.help;
    return `<article class="moment ${h.id === state.openMoment ? "is-open" : ""}" style="${A.teamVars(h.team)}"><button class="moment-main" ${h.who ? `data-do="player" data-id="${h.who}"` : `data-do="open-game" data-id="${h.game.id}"`} aria-label="${esc(h.title)}"><span class="mark">${logo(h.team)}</span><span><b>${h.icon} ${esc(h.title)}</b><small>${esc([first, when].filter(Boolean).join(" | "))}</small>${second && second !== first ? `<small>${esc(second)}</small>` : ""}<small>${esc(h.score)} | ${S.periodName(h.play.period, h.game.type)} ${esc(h.play.clock)}</small>${tags.length ? `<em>${tags.map((t) => `<span class="tag">${t}</span>`).join("")}</em>` : ""}</span></button><button class="grade" data-do="moment" data-id="${esc(h.id)}" data-tip="${h.points} of 1000. Click for the breakdown.">${A.gradeOf(h.points)}</button>${h.id === state.openMoment ? `<dl>${Object.entries(h.parts).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}<dt>Total</dt><dd>${h.points} of 1000</dd>${h.swing ? `<dt>Win chance</dt><dd>${A.signed(h.swing * 100, 1)} points</dd>` : ""}</dl>` : ""}</article>`;
  }
  function findToday(id, teamId) {
    for (const game of state.games) for (const side of ["away", "home"]) {
      const row = rowsOf(game, side).find((r) => r.id === id);
      if (row || game[side].id === teamId) return { game, side, row };
    }
    return null;
  }
  function trackerHtml() {
    const list = state.tracked.map((one) => { const p = player(one.id), today = findToday(one.id, p?.team || one.team); return { ...one, p, today }; });
    if (state.rail.trackerSort === "name") list.sort((a, b) => a.name.localeCompare(b.name)); else if (state.rail.trackerSort === "best") list.sort((a, b) => (b.today?.row ? S.stars(b.today.row) : -9) - (a.today?.row ? S.stars(a.today.row) : -9)); else list.reverse();
    return list.map((one) => {
      const t = team(one.p?.team || one.team) || { abbr: "" }, { game, side, row } = one.today || {}, target = S.targets.find(([k]) => k === one.target?.key), have = row && target ? target[2](row) || 0 : 0;
      const where = !game ? "No game this day" : game.state === "pre" ? `${side === "home" ? "vs" : "at"} ${game[side === "home" ? "away" : "home"].abbr}, ${A.timeLabel(game.start)}` : `${game.away.abbr} ${game.away.score}, ${game.home.abbr} ${game.home.score}, ${statusOf(game)}`;
      return `<article class="tracked" style="${A.teamVars(t)}"><button class="tracked-main" data-do="player" data-id="${one.id}">${face(one.id)}<span><b>${esc(one.name)} ${badges(one.id)}</b><small>${esc(where)}</small>${row ? `<strong>${esc(S.boxLine(row))}</strong>` : game && game.state !== "pre" ? "<small>Not in the box score</small>" : ""}</span></button><button class="x" data-do="untrack" data-id="${one.id}" aria-label="Stop tracking ${esc(one.name)}">×</button>
        <div class="goal"><select data-target="${one.id}" aria-label="Target stat"><option value="">No target</option>${S.targets.map(([k, n]) => `<option value="${k}" ${one.target?.key === k ? "selected" : ""}>${n}</option>`).join("")}</select>${target ? `<input type="number" min="1" max="99" value="${one.target.count}" data-count="${one.id}" aria-label="Target number"><span class="meter ${have >= one.target.count ? "is-done" : ""}" style="--at:${clamp((have / one.target.count) * 100, 0, 100)}%"><i></i><b>${have}/${one.target.count}</b></span>` : ""}</div></article>`;
    }).join("") || empty("Nobody tracked yet. Open a player and press Track, or search with /.");
  }
  function picksHtml(picks, r) {
    const list = picks.sort((a, b) => (a[1].day < b[1].day ? 1 : -1)).slice(0, 60);
    return `${r.wins + r.losses ? `<p class="versus">You <b>${r.wins}-${r.losses}</b>${r.model ? `, the model <b>${r.modelWins}-${r.model - r.modelWins}</b> on the same games` : ""}</p>` : ""}${list.map(([id, p]) => {
      const mark = (hit) => (p.score ? (hit === null ? "Push" : hit ? "Won" : "Lost") : "Open"), kind = (hit) => (p.score ? (hit ? "is-hit" : hit === false ? "is-miss" : "") : "");
      return `<article class="picked"><button data-do="go" data-day="${p.day}" data-game="${id}"><small>${A.dayLabel(p.day, { month: "short", day: "numeric" })}, ${p.away} at ${p.home}${p.score ? `  ${p.score}` : ""}</small>${p.side ? `<span><b>${p[p.side]} to win</b>${p.chance ? `<small>model ${A.pct(p.chance)}</small>` : ""}<em class="${kind(p.hit)}">${mark(p.hit)}</em></span>` : ""}${p.total ? `<span><b>${p.total === "over" ? "Over" : "Under"} ${p.line}</b><em class="${kind(p.totalHit)}">${mark(p.totalHit)}</em></span>` : ""}</button></article>`; }).join("") || empty("Think you can beat the model? Click a team before its game to pick it to win.")}`;
  }

  /* ---------- layers ---------- */
  function openLayer(id) { const layer = $(`#${id}`); layer.hidden = false; layer.returnTo ||= document.activeElement; return layer; }
  function closeLayer(id) {
    const layer = $(`#${id}`);
    if (layer.hidden) return false;
    layer.hidden = true; layer.lastHtml = null; layer.innerHTML = "";
    if (id === "gameLayer") { stopReplay(); state.card = null; document.body.classList.remove("is-split"); address(); }
    layer.returnTo?.isConnected && layer.returnTo.focus?.(); layer.returnTo = null;
    return true;
  }
  const ORDER = ["optionsLayer", "searchLayer", "playerLayer", "teamLayer", "gameLayer"];
  const closeTop = () => ORDER.some((id) => closeLayer(id));

  /* ---------- game card ---------- */
  const WINDOWS = { 5: "L5", 10: "L10", season: "SZN" };
  const TABS = [["forecast", "Forecast"], ["lineups", "Lineups"], nhl ? ["goalies", "Goalies"] : ["rotation", "Rotation"], ["roster", "Roster"], ["live", "Live"]];
  function openGame(id, tab) {
    const game = state.games.find((g) => g.id === String(id));
    if (!game) return;
    stopReplay();
    const same = state.card?.tab && TABS.some(([t]) => t === state.card.tab) ? state.card.tab : null;
    state.card = { id: game.id, tab: tab || (same && !(same === "live" && game.state === "pre") ? same : game.state === "pre" ? "forecast" : game.state === "in" || state.worldError ? "live" : "lineups"), window: state.card?.window || "5", bench: state.card?.bench || false, series: null, split: document.body.classList.contains("is-split") };
    openLayer("gameLayer"); drawGame(); address();
    A.api.game(game.id, game.state === "post" ? 600_000 : 30_000).then((summary) => { if (state.card?.id === game.id) { state.card.series = summary.seasonseries?.[0] || null; state.card.summary = summary; drawGame(); } }).catch(() => {});
  }
  const cardGame = () => state.games.find((g) => g.id === state.card?.id);
  function drawGame() {
    const game = cardGame(), card = state.card;
    if (!game) return;
    if (replay.on && card.tab === "live") return; // the replay is drawing
    const f = state.forecasts.get(game.id), side = (where) => { const t = game[where], full = state.morning?.teams.get(t.id), picked = state.picks[game.id]?.side === where; return `<div class="side ${where}" style="${A.teamVars(t)}"><button class="mark side-logo ${picked ? "is-picked" : ""}" data-do="pick" data-side="${where}" aria-pressed="${picked}" data-tip="${game.state === "pre" ? "Pick this team" : "Picks are locked"}">${logo(t)}</button><div><p>${full?.streak ? `<span class="streak ${full.streak[0] === "W" ? "is-win" : "is-loss"}">${full.streak}</span>` : ""}<span class="pill">${full?.gp ? `${S.record(full)} | L10 ${full.l10} | ${where === "home" ? `Home ${full.homeRecord.slice(0, nhl ? 3 : 2).join("-")}` : `Away ${full.awayRecord.slice(0, nhl ? 3 : 2).join("-")}`}` : esc(t.record)}</span></p><p><button class="link" data-do="team" data-id="${t.id}"><span class="long">${esc(t.name)}</span><span class="short">${t.abbr}</span></button>${f ? `<b class="odds" data-tip="Chance of winning before the game">${A.pct(f[`${where}Win`])}</b>` : ""}</p></div></div>`; };
    const periods = Math.max(S.periods, game.away.line.length, game.home.line.length), started = game.state === "in" || game.state === "post";
    const table = `<table class="linescore"><thead><tr><th></th>${Array.from({ length: periods }, (_, i) => `<th>${S.periodName(i + 1, game.type).replace("Q", "")}</th>`).join("")}<th>T</th></tr></thead><tbody>${["away", "home"].map((w) => `<tr style="${A.teamVars(game[w])}"><th>${game[w].abbr}</th>${Array.from({ length: periods }, (_, i) => `<td>${game[w].line[i] ?? "-"}</td>`).join("")}<td>${started ? game[w].score : "-"}</td></tr>`).join("")}</tbody></table>`;
    put($("#gameLayer"), `<div class="scrim" data-do="close" data-layer="gameLayer"></div><article class="card game-card" role="dialog" aria-label="${game.away.abbr} at ${game.home.abbr}">
      <button class="turn prev" data-do="next-game" data-by="-1" aria-label="Previous game">‹</button><button class="turn next" data-do="next-game" data-by="1" aria-label="Next game">›</button>
      <header class="card-top"><strong>${game.away.abbr} @ ${game.home.abbr} <small>${isRunning(game) ? '<i class="live-dot"></i>' : ""}${esc(statusOf(game))}</small><button class="square" data-do="window" data-tip="Player stats over the last 5, last 10 or the whole season">${WINDOWS[card.window]}</button>${nhl ? "" : `<button class="square" data-do="bench" aria-pressed="${card.bench}" data-tip="Show both benches">BN</button>`}</strong>
        ${card.series ? `<div class="meetings" aria-label="${esc(card.series.description || "Series")}"><small>${esc(card.series.summary || "")}</small>${(card.series.events || []).slice(0, 7).map((e) => { const a = e.competitors.find((c) => c.homeAway === "away"), h = e.competitors.find((c) => c.homeAway === "home"), day = A.dayOf(e.date), won = e.competitors.find((c) => c.winner); return `<button data-do="go" data-day="${day}" data-game="${e.id}" class="${e.id === game.id ? "is-now" : ""}" ${won ? `style="${A.teamVars({ abbr: won.team.abbreviation })}"` : ""}><b>${a.score && e.statusType?.completed ? `${a.team.abbreviation} ${a.score}, ${h.team.abbreviation} ${h.score}` : `at ${h.team.abbreviation}`}</b><small>${A.dayLabel(day, { month: "short", day: "numeric" })}</small></button>`; }).join("")}</div>` : "<span></span>"}
        <nav class="card-tabs" role="tablist">${TABS.map(([id, name]) => `<button role="tab" data-do="card-tab" data-tab="${id}" aria-selected="${card.tab === id}">${name}</button>`).join("")}</nav>
        <button class="chip split" data-do="split" aria-pressed="${document.body.classList.contains("is-split")}" data-tip="Keep the scoreboard beside this card">Split</button><button class="x" data-do="close" data-layer="gameLayer" aria-label="Close">×</button></header>
      <div class="sides">${side("away")}${table}${side("home")}</div>
      <div class="card-body" data-tab="${card.tab}">${({ forecast: forecastTab, lineups: lineupsTab, goalies: goaliesTab, rotation: rotationTab, roster: rosterTab, live: liveTab })[card.tab](game, f)}</div>
      ${card.tab === "live" || !started ? "" : footer(game)}</article>`);
    if (card.tab === "live") paintLive(game);
  }
  function footer(game) {
    const summary = state.boxes.get(game.id)?.summary;
    if (!summary) return "";
    const plays = A.plays(summary, game), last = plays.at(-1), run = runOf(plays, game);
    const stats = (where) => Object.fromEntries((summary.boxscore?.teams?.find((t) => t.homeAway === where || String(t.team.id) === game[where].id)?.statistics || []).map((s) => [s.name, s.displayValue])), away = stats("away"), home = stats("home"), read = (from, key) => (typeof key === "function" ? key(from) : from[key]) ?? "--";
    return `<footer class="card-foot"><section><h4>Last play</h4><p>${esc(last?.text || "")}</p><small>${last ? `${S.periodName(last.period, game.type)} ${last.clock}` : ""}${!nhl && isRunning(game) && run.points > 4 ? `, ${run.team.abbr} on a ${run.points}-0 run` : ""}</small></section>
      <section><h4>Team totals</h4><table><thead><tr><th></th>${S.liveTeam.map(([n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>${[["away", away], ["home", home]].map(([w, from]) => `<tr style="${A.teamVars(game[w])}"><th>${game[w].abbr}</th>${S.liveTeam.map(([, k]) => `<td>${read(from, k)}</td>`).join("")}</tr>`).join("")}</tbody></table></section>
      <section><h4>Win chance</h4>${chanceChart(plays, game)}</section></footer>`;
  }
  /** The home team's chance of winning after every play. */
  function chanceChart(plays, game, upTo = plays.length) {
    const pre = state.forecasts.get(game.id)?.margin || 0, whole = S.periods * S.periodSeconds, end = Math.max(whole, plays.at(-1)?.elapsed || 0), points = [[0, A.liveChance(0, whole, pre)]];
    plays.slice(0, upTo).filter((p) => !p.shootout).forEach((p) => points.push([p.elapsed, A.liveChance(p.home - p.away, Math.max(A.secondsLeft(p.period, p.left, game.type), 0.5), pre, nhl && p.period > 3)]));
    if (game.state === "post" && upTo === plays.length) points.push([end, game.home.score > game.away.score ? 1 : 0]);
    const xy = points.map(([t, p]) => [(t / end) * 300, 60 - p * 60]), path = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(""), [lx, ly] = xy.at(-1), now = points.at(-1)[1], lead = now >= 0.5 ? game.home : game.away;
    return `<figure class="chance-chart" style="${A.teamVars(game.away, "a")};${A.teamVars(game.home, "h")}"><svg viewBox="0 -3 300 66" preserveAspectRatio="none" role="img" aria-label="${lead.abbr} ${A.pct(Math.max(now, 1 - now))}"><path class="mid" d="M0 30H300"/>${Array.from({ length: S.periods - 1 }, (_, i) => `<path class="mid" d="M${(((i + 1) * S.periodSeconds) / end) * 300} 0V60"/>`).join("")}<path class="area" d="${path}L${lx.toFixed(1)} 30L0 30Z"/><path class="curve" d="${path}"/></svg><figcaption><span>${game.home.abbr} top, ${game.away.abbr} bottom</span><b>${lead.abbr} ${A.pct(Math.max(now, 1 - now))}</b></figcaption></figure>`;
  }

  function forecastTab(game, f) {
    if (!f) return state.morning ? empty("There isn't enough data on one of these teams.") : needsLog();
    const a = state.morning.teams.get(game.away.id), h = state.morning.teams.get(game.home.id), most = Math.max(...f.factors.map((x) => Math.abs(x.value)), 0.01), unit = S.model.unit, digits = nhl ? 2 : 1, lineups = state.lineups.get(game.id);
    const winner = f.homeWin >= 0.5 ? game.home : game.away, sure = Math.max(f.homeWin, f.awayWin);
    const top = (side, other) => A.projectTeam(state.morning, lineups[side], game[other].id).slice(0, 8);
    const list = (side, other) => `<div class="projections" style="${A.teamVars(game[side])}"><h4>${game[side].abbr}</h4><table><thead><tr><th>Player</th>${nhl ? "" : S.stats && top(side, other)[0]?.projection.lines.map(([n]) => `<th>${n}</th>`).join("")}${S.projectionLabels.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>${top(side, other).map((e) => `<tr><th><button class="link" data-do="player" data-id="${e.player.id}">${esc(e.player.name)}</button>${formTag(e.player)}</th>${nhl ? "" : e.projection.lines.map(([, v, d]) => `<td>${v.toFixed(d)}</td>`).join("")}${S.projectionLabels.map(([k]) => `<td class="prob" style="--p:${(e.projection.chances[k] * 100).toFixed(0)}%">${A.pct(e.projection.chances[k])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    return `<div class="forecast-tab"><section class="headline"><p>${sure < 0.54 ? "Close to a coin flip" : `${winner.short} favored`}</p>${chanceBar(game, f)}<div class="projected big"><span style="${A.teamVars(game.away)}">${logo(game.away)}<b>${f.awayScore.toFixed(1)}</b></span><small>projected<br>score</small><span style="${A.teamVars(game.home)}"><b>${f.homeScore.toFixed(1)}</b>${logo(game.home)}</span></div>
        ${game.odds?.line ? `<small>Market: ${esc(game.odds.line)}${game.odds.total ? `, total ${game.odds.total}` : ""}. Model total ${f.total.toFixed(1)}.</small>` : ""}${f.thin ? "<small>Early in the season, so this leans on last year.</small>" : ""}</section>
      <section><h4>Why, in ${unit}</h4><ul class="factors" style="${A.teamVars(game.away, "a")};${A.teamVars(game.home, "h")}">${f.factors.map((x) => `<li><span>${x.name}<small>${esc(x.note)}</small></span><i class="${x.value >= 0 ? "to-home" : "to-away"}" style="--w:${((Math.abs(x.value) / most) * 50).toFixed(1)}%"></i><b>${Math.abs(x.value) < 0.05 ? "Even" : `${x.value > 0 ? game.home.abbr : game.away.abbr} ${A.signed(Math.abs(x.value), digits)}`}</b></li>`).join("")}</ul></section>
      <section><h4>Team against team <small>league rank in small type</small></h4><table class="versus-table" style="${A.teamVars(game.away, "a")};${A.teamVars(game.home, "h")}"><tbody>${S.compare.map((key) => { const ra = A.teamRank(state.morning, a, key), rh = A.teamRank(state.morning, h, key), neutral = key === "PACE"; return `<tr><td class="${!neutral && ra < rh ? "is-better" : ""}">${A.teamStat(a, key)} <small>${ra ?? ""}</small></td><th data-tip="${S.teamStats.find((s) => s[0] === key)[1]}">${key}</th><td class="${!neutral && rh < ra ? "is-better" : ""}"><small>${rh ?? ""}</small> ${A.teamStat(h, key)}</td></tr>`; }).join("")}</tbody></table></section>
      <section class="wide"><h4>Who to watch</h4><div class="two-up">${list("away", "home")}${list("home", "away")}</div></section></div>`;
  }

  function lineupsTab(game) {
    if (!state.morning) return needsLog();
    const card = state.card, started = game.state === "in" || game.state === "post", names = state.boxes.get(game.id)?.names || {}, used = new Map();
    const side = (where, other) => {
      const rows = started ? rowsOf(game, where) : [], lineup = state.lineups.get(game.id)?.[where] || { players: [], goalies: [], out: [] }, opponent = state.morning.teams.get(game[other].id);
      const list = rows.length ? rows.filter((r) => r.sa === undefined).map((r) => ({ id: r.id, row: r, starting: Boolean(r.st), pos: names[r.id]?.[2] || "" })) : lineup.players.map((e) => ({ id: e.player.id, starting: e.starting, pos: e.player.pos, share: e.share }));
      if (rows.length) list.sort((a, b) => b.row[S.minutes] - a.row[S.minutes]);
      const one = (e, i) => {
        const p = state.morning.players.get(e.id), stats = p?.sum.gp ? (card.window === "season" ? p.sum : p.recent(Number(card.window))) : null, proj = p?.sum.gp ? S.project(p, state.morning, { opponent, share: e.share || 1 }) : null, about = names[e.id] || [p?.name, p?.short, p?.pos];
        const emoji = once([...A.tonight(e.row), ...marks(e.id)]), z = p ? A.form(p) : 0;
        emoji.forEach((one) => used.set(one[1], one[0]));
        return `<li class="${z >= 1.6 ? "is-hot" : z <= -1.6 ? "is-cold" : ""}"><button data-do="player" data-id="${e.id}"><i>${i + 1}</i><span class="name"><b>${esc(about[0] || p?.name || "")}</b>${A.badgeHtml(emoji)}</span><small class="pos">${esc(about[2] || p?.pos || "")}</small><span class="line">${stats ? S.row.map((k) => `${A.stat(k, stats, state.morning)} ${S.stats[k][0]}`).join(", ") : "First games of the season"}</span>${e.row ? `<strong>${esc(S.boxLine(e.row))}</strong>` : ""}<em class="ovr" style="--v:${p?.overall ?? 40}" data-tip="Overall grade among this season's players">${p?.overall ?? "--"}<small>OVR</small></em><em class="proj" data-tip="${nhl ? "Chance of a goal in this game" : "Projected points in this game"}">${proj ? (nhl ? A.pct(proj.chances.goal) : proj.main.toFixed(0)) : "--"}<small>${nhl ? "GOAL" : "PTS"}</small></em></button></li>`;
      };
      const grouped = S.groups.map(([g, name]) => { const rest = list.filter((e) => S.group(e.pos, e) === g); return rest.length && (g !== "B" || card.bench || nhl) ? `<h4>${name}</h4><ol>${rest.map(one).join("")}</ol>` : ""; }).join("");
      return `<section class="lineup" style="${A.teamVars(game[where])};--mark:url('${A.logo(game[where])}')">${nhl ? goalieLine(game, where) : ""}${grouped || empty("The line-up is not out yet.")}</section>`;
    };
    const both = `${side("away", "home")}${side("home", "away")}`, key = A.badgeKey.filter(([, name]) => used.has(name));
    return `<div class="two-up">${both}</div><footer class="key">${key.length ? `<ul>${key.map(([mark, name, why]) => `<li><span>${mark}</span><b>${name}</b> ${why}</li>`).join("")}</ul>` : ""}<small>${started ? `Everyone who played, by ${nhl ? "ice" : "floor"} time.` : "Expected line-up, from who has been playing lately, less players listed as out."} Hover an emoji for the numbers behind it, or open the player.</small></footer>`;
  }
  function goalieLine(game, where) {
    const row = rowsOf(game, where).filter((r) => r.sa !== undefined).sort((a, b) => b.gtoi - a.gtoi)[0], id = row?.id || game[where].starter?.id || state.forecasts.get(game.id)?.[`${where}Goalie`], p = state.morning?.players.get(id), name = p?.name || state.boxes.get(game.id)?.names[id]?.[0] || game[where].starter?.name;
    return name ? `<button class="starter" data-do="player" data-id="${id}">${face(id)}<span><small>${row ? "In goal" : game[where].starter ? `${esc(game[where].starter.sure)} starter` : "Likely starter"}</small><b>${esc(name)} ${A.badgeHtml([...A.tonight(row), ...marks(id)])}</b><small>${p ? S.goalieSpotlight.map((k) => `${A.stat(k, p.sum, state.morning)} ${S.stats[k][0]}`).join(", ") : ""}</small></span>${row ? `<strong>${esc(S.boxLine(row))}</strong>` : ""}<em class="ovr" style="--v:${p?.overall ?? 40}">${p?.overall ?? "--"}<small>OVR</small></em></button>` : "";
  }
  function goaliesTab(game) {
    if (!state.morning) return needsLog();
    const side = (where, other) => {
      const list = [...state.morning.players.values()].filter((p) => p.goalie && p.team === game[where].id).sort((a, b) => b.sum.gtoi - a.sum.gtoi), foe = state.morning.teams.get(game[other].id);
      return `<section class="lineup" style="${A.teamVars(game[where])};--mark:url('${A.logo(game[where])}')">${goalieLine(game, where)}<h4>Against ${game[other].abbr}</h4><p class="facts">${[["Shots per game", "S/G"], ["Goals per game", "GF/G"], ["Shooting", "S%"], ["Power play", "PP%"]].map(([n, k]) => `<span><small>${n}</small><b>${A.teamStat(foe, k)}</b><small>${A.ordinal(A.teamRank(state.morning, foe, k) || 1)}</small></span>`).join("")}</p>
        <h4>Last starts</h4>${list.slice(0, 2).map((p) => `<div class="starts"><button class="link" data-do="player" data-id="${p.id}">${esc(p.name)}</button><small>${S.goalieCard.map((k) => `${A.stat(k, p.sum, state.morning)} ${S.stats[k][0]}`).join(", ")}</small><table><tbody>${p.games.slice(-5).reverse().map((g) => `<tr><td>${A.dayLabel(g.day, { month: "short", day: "numeric" })}</td><td>${g.home ? "vs" : "at"} ${team(g.opponent)?.abbr}</td><td class="${g.win ? "is-hit" : "is-miss"}">${g.win ? "W" : "L"} ${g.us}-${g.them}</td><td>${g.row.sv}/${g.row.sa}</td><td>${A.dec(g.row.sv / (g.row.sa || 1))}</td></tr>`).join("")}</tbody></table></div>`).join("") || empty("No goalie has played yet this season.")}</section>`;
    };
    return `<div class="two-up">${side("away", "home")}${side("home", "away")}</div>`;
  }
  function rotationTab(game) {
    if (!state.morning) return needsLog();
    const side = (where) => {
      const lineup = state.lineups.get(game.id)?.[where], rows = rowsOf(game, where), last = state.morning.teams.get(game[where].id).all.slice(-5);
      return `<section class="lineup" style="${A.teamVars(game[where])};--mark:url('${A.logo(game[where])}')"><h4>Minutes, last five games${rows.length ? " and this one" : ""}</h4><table class="minutes"><thead><tr><th>Player</th>${last.map((g) => `<th>${team(g.opponent)?.abbr}</th>`).join("")}<th>${rows.length ? "Now" : "Expect"}</th></tr></thead><tbody>${(lineup?.players || []).map((e) => { const now = rows.length ? rows.find((r) => r.id === e.player.id)?.min || 0 : Math.min(40, e.minutes * e.share); return `<tr><th><button class="link" data-do="player" data-id="${e.player.id}">${esc(e.player.name)}</button> ${badges(e.player.id)}${e.starting ? '<span class="tag">Starter</span>' : ""}</th>${last.map((g) => { const m = e.player.games.find((x) => x.id === g.id)?.row.min || 0; return `<td class="cell" style="--p:${(m / 42) * 100}%">${m || "-"}</td>`; }).join("")}<td class="cell is-now" style="--p:${(now / 42) * 100}%">${now ? Math.round(now) : "-"}</td></tr>`; }).join("")}</tbody></table></section>`;
    };
    return `<div class="two-up">${side("away")}${side("home")}</div>`;
  }
  function rosterTab(game) {
    const current = state.day >= A.shift(A.today(), -1);
    if (!state.injuries && current) { A.injuries().then((found) => { state.injuries = found; if (state.card?.tab === "roster") drawGame(); }).catch(() => {}); }
    const side = (where) => {
      const id = game[where].id, dressed = new Set(rowsOf(game, where).map((r) => r.id)), lineup = state.lineups.get(game.id)?.[where], hurt = current ? state.injuries?.byTeam[id] || [] : [];
      const expected = dressed.size ? dressed : new Set([...(lineup?.players || []).map((e) => e.player.id), ...(lineup?.goalies || []).slice(0, 2).map((p) => p.id), game[where].starter?.id, state.forecasts.get(game.id)?.[`${where}Goalie`]]), hurtIds = new Set(hurt.map((i) => i.id));
      const sitting = state.morning ? [...state.morning.players.values()].filter((p) => p.team === id && !p.goalie && !expected.has(p.id) && !hurtIds.has(p.id) && p.games.at(-1)?.day >= A.shift(state.day, -30)).sort((a, b) => b.worth - a.worth) : [];
      const young = state.morning ? [...state.morning.players.values()].filter((p) => p.team === id && p.sum.gp && p.sum.gp <= state.morning.teams.get(id).gp * 0.35 && !hurtIds.has(p.id)).sort((a, b) => b.worth - a.worth).slice(0, 5) : [];
      const who = (p, note) => `<li><button data-do="player" data-id="${p.id}"><b>${esc(p.name)} ${badges(p.id)}</b><small>${esc(p.pos)}</small><span class="line">${note}</span></button></li>`, line = (p) => (p.goalie ? S.goalieSpotlight : S.row).map((k) => `${A.stat(k, p.sum, state.morning)} ${S.stats[k][0]}`).join(", ");
      return `<section class="lineup" style="${A.teamVars(game[where])};--mark:url('${A.logo(game[where])}')"><h4>Injuries</h4>${current ? (hurt.length ? `<ul class="hurt">${hurt.map((i) => `<li data-tip="${esc(i.note)}"><b>${esc(i.name)}</b><em class="${i.out ? "is-miss" : ""}">${esc(i.status)}</em><small>${esc([i.part, i.back && `back around ${A.dayLabel(i.back, { month: "short", day: "numeric" })}`].filter(Boolean).join(", "))}</small></li>`).join("")}</ul>` : empty(state.injuries ? "Nobody listed." : "Loading the injury list")) : empty("Injury lists are only kept for today.")}
        <h4>Sitting out <small>played in the last month</small></h4>${sitting.length ? `<ul class="people">${sitting.map((p) => who(p, line(p))).join("")}</ul>` : empty("Nobody.")}<h4>Newcomers and call-ups <small>a third of the games or fewer</small></h4>${young.length ? `<ul class="people">${young.map((p) => who(p, line(p))).join("")}</ul>` : empty("Nobody.")}</section>`;
    };
    return `<div class="two-up">${side("away")}${side("home")}</div>`;
  }

  /* ---------- live tab and replay ---------- */
  const replay = { on: false, at: 0, speed: 1, paused: false, timer: 0, id: "" };
  function stopReplay() { clearTimeout(replay.timer); Object.assign(replay, { on: false, paused: false }); }
  function liveTab(game) {
    if (!state.boxes.get(game.id)) return empty(game.state === "pre" ? `Starts at ${A.timeLabel(game.start)}. The ${nhl ? "rink" : "court"}, shots and win chance appear here once it begins.` : "Loading the play-by-play");
    const names = state.boxes.get(game.id).names, side = (where) => `<section class="live-side" style="${A.teamVars(game[where])};--mark:url('${A.logo(game[where])}')"><h4>${game[where].abbr}</h4><ol>${rowsOf(game, where).sort((a, b) => S.stars(b) - S.stars(a)).slice(0, 14).map((r) => `<li><button data-do="player" data-id="${r.id}"><b>${esc(names[r.id]?.[0])} ${A.badgeHtml(A.tonight(r))}</b><small>${esc(S.boxLine(r))}</small></button></li>`).join("")}</ol></section>`;
    return `<div class="live">${side("away")}<div class="live-main"><div class="ticker" id="liveTicker"></div><div class="arena-floor" style="${A.teamVars(game.away, "a")};${A.teamVars(game.home, "h")}">${S.surface}<div class="floor-tools"><span class="legend"><i class="made"></i>${nhl ? "Goal" : "Made"}<i class="miss"></i>${nhl ? "Shot" : "Missed"}</span><span class="speeds" id="speeds"></span></div></div><p class="floor-note">${S.ends}</p>
      <div class="play-now" id="playNow"></div><div class="live-chart" id="liveChart"></div><div class="moments" id="liveMoments"></div><div class="numbers" id="liveNumbers"></div></div>${side("home")}</div>`;
  }
  function paintLive(game, upTo) {
    const box = state.boxes.get(game.id);
    if (!box || !$("#liveTicker")) return;
    if (box.plays?.from !== box.summary) { box.plays = A.plays(box.summary, game); box.plays.from = box.summary; }
    const plays = box.plays, at = upTo ?? plays.length, seen = plays.slice(0, at).filter((p) => !p.shootout), last = plays[at - 1], names = box.names, over = upTo === undefined;
    const side = (p) => (p.team === game.home.id ? "home" : "away");
    put($("#liveTicker"), `<b style="${A.teamVars(game.away)}">${game.away.abbr} <strong>${over ? game.away.score : last?.away ?? 0}</strong></b><span>${last ? `${S.periodName(last.period, game.type)} ${esc(last.clock)}` : ""}${replay.on ? "<small>Replay</small>" : isRunning(game) ? '<small><i class="live-dot"></i>Live</small>' : "<small>Final</small>"}</span><b style="${A.teamVars(game.home)}"><strong>${over ? game.home.score : last?.home ?? 0}</strong> ${game.home.abbr}</b>`);
    put($("#speeds"), replay.on ? `${[0.5, 1, 3, 5].map((s) => `<button data-do="speed" data-speed="${s}" aria-pressed="${replay.speed === s}">${s}x</button>`).join("")}<button data-do="pause">${replay.paused ? "Play" : "Pause"}</button><button data-do="replay-stop">${isRunning(game) ? "Back to live" : "End replay"}</button>` : `<button data-do="replay">Game replay</button>`);
    const shots = seen.filter((p) => p.shot && S.onSurface(p)), focus = shots.at(-1), marks = $(".surface .marks"), shape = (p) => { const { x, y } = S.toSurface(p, game), made = S.made(p.result); return `<circle class="${side(p)} ${made ? "made" : "miss"} ${p === focus ? "is-last" : ""}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(nhl ? (made ? 2.1 : 1.15) : made ? 0.95 : 0.8) * (p === focus ? 1.5 : 1)}" data-tip="${esc(`${S.periodName(p.period, game.type)} ${p.clock}: ${p.text}`)}"/>`; };
    if (marks) {
      let trail = "";
      if (focus) { const from = S.toSurface(focus, game), to = nhl ? { x: from.x > 100 ? 189 : 11, y: 42.5 } : { x: focus.team === game.home.id ? 88.75 : 5.25, y: 25 }, lift = nhl ? 0 : -Math.min(11, Math.hypot(to.x - from.x, to.y - from.y) * 0.35); trail = `<path class="trail ${side(focus)}" d="M${from.x} ${from.y}Q${(from.x + to.x) / 2} ${(from.y + to.y) / 2 + lift} ${to.x} ${to.y}" pathLength="1"/>`; }
      put(marks, shots.map(shape).join("") + trail);
    }
    const doer = last && names[last.who[0]];
    put($("#playNow"), last ? `${doer ? face(last.who[0]) : ""}<div><small>${last.team ? game[side(last)].abbr : ""} ${doer ? esc(doer[0]) : ""}</small><p>${esc(last.text)}</p></div>` : empty("⏳ Waiting for the first play"));
    put($("#liveChart"), chanceChart(plays, game, at));
    const best = (state.feed.get(game.id) || []).filter((h) => h.play.index < at).slice(-10);
    put($("#liveMoments"), best.map((h) => `<button data-do="jump" data-index="${h.play.index}" style="${A.teamVars(h.team)}" data-tip="${esc(h.title)}">${h.icon} ${esc(h.title)} <b>${A.gradeOf(h.points)}</b></button>`).join(""));
    const count = (w, test) => seen.filter((p) => p.team === game[w].id && test(p)).length, pair = (name, read, tip = "") => `<div ${tip ? `data-tip="${tip}"` : ""}><small>${name}</small><b>${read("away")}</b><b>${read("home")}</b></div>`;
    const unblocked = (p) => p.shot && p.result !== 3 && S.onSurface(p);
    const cells = nhl ? [pair("SHOTS", (w) => count(w, (p) => p.shot && p.result < 2)), pair("EXP. GOALS", (w) => A.sum(seen.filter((p) => p.team === game[w].id && unblocked(p) && p.period <= (game.type === 2 ? 4 : 99)), (p) => S.shotChance(Math.abs(p.x), p.y)).toFixed(1), "From where the shots were taken"), pair("SLOT SHOTS", (w) => count(w, (p) => unblocked(p) && Math.hypot(89 - Math.abs(p.x), p.y) <= 25)), pair("FACEOFFS", (w) => count(w, (p) => p.kind === "Face Off")), pair("HITS", (w) => count(w, (p) => p.kind === "Hit")), focus ? `<div><small>LAST SHOT</small><b>${Math.round(Math.hypot(89 - Math.abs(focus.x), focus.y))} ft</b><b>${A.pct(S.shotChance(Math.abs(focus.x), focus.y))}</b></div>` : ""]
      : [pair("FIELD GOALS", (w) => `${count(w, (p) => p.shot && p.scoring)}-${count(w, (p) => p.shot)}`), pair("THREES", (w) => `${count(w, (p) => p.three && p.scoring)}-${count(w, (p) => p.three)}`), pair("DUNKS", (w) => count(w, (p) => p.scoring && /dunk/i.test(p.kind))), pair("OFF. REB", (w) => count(w, (p) => p.kind === "Offensive Rebound")), pair("TURNOVERS", (w) => count(w, (p) => /turnover/i.test(p.kind))), focus ? `<div><small>LAST SHOT</small><b>${Math.round(Math.hypot(focus.x - 25, focus.y))} ft</b><b>${focus.scoring ? "Good" : "Missed"}</b></div>` : ""];
    put($("#liveNumbers"), cells.join(""));
  }
  function stepReplay() {
    const game = cardGame();
    if (!replay.on || !game || state.card.tab !== "live") return;
    const plays = state.boxes.get(game.id)?.plays || [];
    paintLive(game, replay.at);
    if (replay.at >= plays.length) { replay.on = false; return drawGame(); }
    const now = plays[replay.at];
    if (!replay.paused) { replay.at++; replay.timer = setTimeout(stepReplay, (now?.scoring && (nhl || now.shot) ? (nhl ? 1500 : 520) : now?.shot ? 330 : 130) / replay.speed); }
  }

  /* ---------- team card ---------- */
  function openTeam(id) {
    if (!team(id)) return;
    state.team = String(id); const layer = openLayer("teamLayer"), t = team(id), c = state.now, players = [...c.players.values()].filter((p) => p.team === t.id && p.sum.gp).sort((a, b) => (a.goalie - b.goalie) || b.overall - a.overall), today = state.games.find((g) => g.away.id === t.id || g.home.id === t.id);
    const keys = (goalie) => (goalie ? S.goalieCard : S.card);
    const table = (list, goalie) => (list.length ? `<div class="table-wrap"><table class="teams"><thead><tr><th>${goalie ? "Goalies" : "Players"}</th><th>OVR</th>${keys(goalie).map((k) => `<th data-tip="${S.stats[k][1]}">${S.stats[k][0]}</th>`).join("")}</tr></thead><tbody>${list.map((p) => `<tr><th><button data-do="player" data-id="${p.id}">${face(p.id)}<b>${esc(p.name)}</b><small>${esc(p.pos)}</small>${formTag(p)}</button></th><td>${p.overall}</td>${keys(goalie).map((k) => `<td>${A.stat(k, p.sum, c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : "");
    put(layer, `<div class="scrim" data-do="close" data-layer="teamLayer"></div><article class="card team-card" role="dialog" aria-label="${esc(t.name)}" style="${A.teamVars(t)}"><button class="turn prev" data-do="next-team" data-by="-1" aria-label="Previous team">‹</button><button class="turn next" data-do="next-team" data-by="1" aria-label="Next team">›</button>
      <header class="card-top"><strong>${logo(t)} ${esc(t.name)} <small>${S.record(t)}, ${t.division}</small></strong>${today ? `<button class="chip" data-do="open-game" data-id="${today.id}">${today.away.abbr} at ${today.home.abbr}, ${esc(statusOf(today))}</button>` : "<span></span>"}<button class="x" data-do="close" data-layer="teamLayer" aria-label="Close">×</button></header>
      <div class="card-body"><div class="ranks">${S.teamStats.filter(([k]) => k !== "L10").map(([k, n]) => { const r = A.teamRank(c, t, k); return `<div data-tip="${n}" class="${r <= 8 ? "is-good" : r > c.teams.size - 8 ? "is-poor" : ""}"><small>${k}</small><b>${A.teamStat(t, k)}</b><small>${r ? A.ordinal(r) : ""}</small></div>`; }).join("")}</div>
      <h4>Last ten games</h4><div class="results">${t.games.slice(-10).reverse().map((g) => { const o = team(g.opponent); return `<button data-do="go" data-day="${g.day}" data-game="${g.id}" class="${g.win ? "is-hit" : "is-miss"}">${logo(o)}<b>${g.win ? "W" : "L"} ${g.us}-${g.them}</b><small>${g.home ? "vs" : "at"} ${o.abbr}${g.late ? (g.shootout ? ", SO" : ", OT") : ""}</small><small>${A.dayLabel(g.day, { month: "short", day: "numeric" })}</small></button>`; }).join("") || empty("No games yet.")}</div>${table(players.filter((p) => !p.goalie), false)}${table(players.filter((p) => p.goalie), true)}</div></article>`);
  }

  /* ---------- player card ---------- */
  function openPlayer(id, tab = "stats") {
    if (!id || id === "undefined") return;
    state.player = { id: String(id), tab, metric: 0, count: 10 };
    openLayer("playerLayer"); drawPlayer();
    const mine = state.player;
    A.api.athlete(id).then((r) => { mine.about = r.athlete; if (state.player === mine) drawPlayer(); }).catch(() => {});
  }
  function drawPlayer() {
    const V = state.player, c = state.now, p = player(V.id), about = V.about, name = p?.name || about?.displayName || "Player", t = team(p?.team || about?.team?.id) || { abbr: about?.team?.abbreviation || "", id: "" }, tracked = state.tracked.some((x) => x.id === V.id);
    const emoji = once([...A.tonight(findToday(V.id, p?.team)?.row), ...marks(V.id)]);
    const goalie = p?.goalie, tabs = [["stats", "Stats"], ...(goalie ? [] : [["shots", "Shots"]]), ["career", nhl ? "Career" : "Contract"], ["playoffs", "Playoffs"]];
    const ranks = p && c ? Object.entries(S.stats).filter(([k, s]) => k !== "gp" && Boolean(s[4]?.goalie) === Boolean(goalie)).map(([k, s]) => { const mine = s[2](p.sum, c.league), low = s[4]?.low, need = (q) => q.sum.gp && q.goalie === p.goalie && (!s[4]?.rate || (q.sum.gp >= t.gp * (goalie ? 0.25 : 0.6) && (!s[4].need || s[4].need(q.sum)))); return Number.isFinite(mine) && (low || mine > 0) && need(p) && !["pim", "topg", "toi", "mpg"].includes(k) ? [k, 1 + [...c.players.values()].filter((q) => need(q) && (low ? s[2](q.sum, c.league) < mine : s[2](q.sum, c.league) > mine)).length] : [k, 999]; }).filter(([, r]) => r <= 25).sort((a, b) => a[1] - b[1]).slice(0, 3) : [];
    put($("#playerLayer"), `<div class="scrim" data-do="close" data-layer="playerLayer"></div><article class="card player-card" role="dialog" aria-label="${esc(name)}" style="${A.teamVars(t)}"><header class="card-top"><div class="player-name"><strong>${esc(name)} ${A.badgeHtml(emoji)}</strong><small>${[t.abbr, p?.jersey && `#${p.jersey}`].filter(Boolean).join(" ")}${p?.pos || about?.position ? ` | ${esc(p?.pos || about.position.abbreviation)}` : ""}</small>${ranks.length ? `<span class="ribbons">${ranks.map(([k, r]) => `<span data-tip="${A.ordinal(r)} in the league, ${S.stats[k][1].toLowerCase()}">${A.ordinal(r)} ${S.stats[k][0]}</span>`).join("")}</span>` : ""}</div>
        ${p?.overall ? `<b class="big-ovr"><small>OVR</small>${p.overall}</b><div class="skill-bars">${p.skills.map((s) => `<span data-tip="${s.name}: better than ${A.pct(s.place)} of the league"><small>${s.short}</small><b>${A.letter(s.place)}</b><i style="--p:${(s.place * 100).toFixed(0)}%"></i></span>`).join("")}</div>` : "<span></span><span></span>"}
        <nav class="card-tabs" role="tablist">${tabs.map(([id, n]) => `<button role="tab" data-do="player-tab" data-tab="${id}" aria-selected="${V.tab === id}">${n}</button>`).join("")}</nav><button class="chip" data-do="track" data-id="${V.id}" aria-pressed="${tracked}">${tracked ? "Tracking" : "Track"}</button><button class="x" data-do="close" data-layer="playerLayer" aria-label="Close">×</button></header>
      <div class="card-body player-body"><aside>${face(V.id, "portrait")}
        ${about ? `<p class="bio box">${[[about.age && `Age ${about.age}`, about.hand?.displayValue && `${goalie ? "Catches" : "Shoots"} ${about.hand.displayValue.toLowerCase()}`], [about.displayHeight, about.displayWeight], [about.displayBirthPlace], [about.displayDraft && `Drafted ${about.displayDraft}`]].map((l) => l.filter(Boolean).map(esc).join(" | ")).filter(Boolean).join("<br>")}</p>` : ""}${todayBlock(V.id, p)}${emoji.length ? `<ul class="why box">${emoji.map(([mark, n, why]) => `<li><span>${mark}</span><div><b>${n}</b><small>${esc(why)}</small></div></li>`).join("")}</ul>` : ""}</aside>
        <div class="player-main">${({ stats: statsTab, shots: shotsTab, career: careerTab, playoffs: playoffTab })[V.tab](V, p, c)}</div></div></article>`);
  }
  function todayBlock(id, p) {
    const today = findToday(id, p?.team);
    if (!today) return `<div class="today-line box"><h4>${A.dayLabel(state.day)}</h4><p>No game.</p></div>`;
    const { game, side, row } = today, other = game[side === "home" ? "away" : "home"], proj = p && !p.goalie && state.morning?.players.get(id)?.sum.gp ? S.project(state.morning.players.get(id), state.morning, { opponent: state.morning.teams.get(other.id) }) : null;
    return `<div class="today-line box"><h4>${side === "home" ? "vs" : "at"} ${other.abbr}, ${esc(statusOf(game))}</h4>${row ? `<p><b>${esc(S.boxLine(row))}</b></p>` : `<p>${game.state === "pre" ? "Not started." : "Did not play."}</p>`}${proj ? `<dl>${proj.lines.map(([n, v, d]) => `<dt>${n}</dt><dd>${v.toFixed(d)}</dd>`).join("")}${S.projectionLabels.map(([k, n]) => `<dt>${n}</dt><dd>${A.pct(proj.chances[k])}</dd>`).join("")}</dl><small>Projected before the game</small>` : ""}</div>`;
  }
  function statsTab(V, p, c) {
    if (!c) return needsLog();
    if (!p?.sum.gp) return empty(`No ${S.name} games in ${A.seasonLabel(A.seasonOf(state.day))} through this day.`);
    const keys = p.goalie ? S.goalieCard : S.card, split = (list) => A.totals(list), columns = [["Season", p.sum], ["Last 10", p.recent(10)], ["Last 5", p.recent(5)], ["Home", split(p.games.filter((g) => g.home))], ["Away", split(p.games.filter((g) => !g.home))]];
    const next = state.games.find((g) => [g.away.id, g.home.id].includes(p.team)), foe = next && (next.home.id === p.team ? next.away.id : next.home.id), versus = foe && p.games.filter((g) => g.opponent === foe && g.id !== next.id);
    if (versus?.length) columns.push([`vs ${team(foe).abbr}`, split(versus)]);
    const trend = p.goalie ? S.goalieTrend : S.trend, [, title, read] = trend[V.metric], games = p.games.slice(-V.count), values = games.map((g) => read(g.row)), most = Math.max(...values, 1), mean = A.sum(p.games, (g) => read(g.row)) / p.games.length;
    return `<div class="stats-grid"><div class="table-wrap"><table class="stat-table"><thead><tr><th>Stat</th>${columns.map(([n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>${keys.map((k) => `<tr><th data-tip="${S.stats[k][1]}">${S.stats[k][0]}</th>${columns.map(([, t]) => `<td>${A.stat(k, t, c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <section class="trend"><div class="tab-tools"><div class="segments">${trend.map(([, n], i) => `<button data-do="metric" data-index="${i}" aria-pressed="${V.metric === i}">${n}</button>`).join("")}</div><div class="segments">${[5, 10, 20, 40].map((n) => `<button data-do="trend-count" data-count="${n}" aria-pressed="${V.count === n}">${n}</button>`).join("")}</div></div>
        <div class="bars" style="--mean:${(mean / most) * 100}%">${games.map((g, i) => `<button data-do="go" data-day="${g.day}" data-game="${g.id}" data-tip="${A.dayLabel(g.day, { month: "short", day: "numeric" })} ${g.home ? "vs" : "at"} ${team(g.opponent)?.abbr}: ${esc(S.boxLine(g.row))}" aria-label="${values[i]} on ${g.day}"><i style="--h:${(values[i] / most) * 100}%" class="${values[i] >= mean ? "is-over" : ""}"></i>${games.length <= 20 ? `<b>${values[i]}</b>` : ""}</button>`).join("")}</div><small>${title}, last ${games.length} games. The line is the season average, ${mean.toFixed(1)}.</small></section>
      <section class="last-five"><h4>Last 5 opponents</h4><div class="results five">${p.games.slice(-5).reverse().map((g) => { const o = team(g.opponent); return `<button data-do="go" data-day="${g.day}" data-game="${g.id}" style="${A.teamVars(o)}">${logo(o)}<b>${g.home ? "vs" : "at"} ${o.abbr}</b><small class="${g.win ? "is-hit" : "is-miss"}">${g.win ? "W" : "L"} ${g.us}-${g.them}</small><small>${A.dayLabel(g.day, { month: "short", day: "numeric" })}</small><span>${S.boxLine(g.row).split(", ").map((x) => `<i>${esc(x)}</i>`).join("")}</span></button>`; }).join("")}</div></section></div>`;
  }
  function shotsTab(V, p) {
    if (!p || !state.world) return needsLog();
    if (!V.shots) { A.shots(state.world.log).then((all) => { V.shots = state.now.games.filter((g) => V.id && all[g[0]]).flatMap((g) => all[g[0]].filter((s) => s[0] === V.id)); if (state.player === V && V.tab === "shots") drawPlayer(); }); return empty("Loading every shot this season"); }
    const shown = V.shots.map((s) => [S.half.at(s), s]).filter(([at]) => at), groups = S.zones.map(([n]) => [n, []]);
    for (const s of V.shots) groups[S.zones.findIndex(([, test]) => test(s))][1].push(s);
    const sorted = shown.sort((a, b) => S.made(a[1][3]) - S.made(b[1][3]));
    return V.shots.length ? `<div class="shot-chart"><svg viewBox="${S.half.box}" class="surface ${nhl ? "rink" : "court"}" role="img" aria-label="Shot chart">${S.half.draw}<g class="marks">${sorted.map(([at, s]) => `<circle class="${S.made(s[3]) ? "made" : "miss"}" cx="${at.x.toFixed(1)}" cy="${at.y.toFixed(1)}" r="${nhl ? (S.made(s[3]) ? 1.5 : 0.8) : S.made(s[3]) ? 0.62 : 0.5}"/>`).join("")}</g></svg><div><h4>${V.shots.length} shots this season</h4><p class="legend"><i class="made"></i>${nhl ? "Goal" : "Made"}<i class="miss"></i>${nhl ? "Saved or wide" : "Missed"}</p><table><tbody>${groups.filter(([, l]) => l.length).map(([n, l]) => `<tr><th>${n}</th><td>${S.zoneLine(l)}</td></tr>`).join("")}</tbody></table>${nhl ? `<p>Goals above expected: <b>${A.signed(V.shots.filter((s) => s[3] === 1).length - A.sum(V.shots, (s) => S.shotChance(s[1], s[2])), 1)}</b></p><small>Expected goals come from where each shot was taken.</small>` : ""}</div></div>` : empty("No shots recorded this season.");
  }
  function careerTab(V, p) {
    if (!V.career) { Promise.all([A.api.career(V.id), A.api.bio(V.id).catch(() => null), !nhl && (p?.team || V.about?.team?.id) ? A.api.roster(p?.team || V.about.team.id).catch(() => null) : null]).then(([career, bio, roster]) => { V.career = { career, bio, contracts: roster?.athletes?.flatMap((a) => a.items || a).find((a) => a.id === V.id)?.contracts || [] }; if (state.player === V && V.tab === "career") drawPlayer(); }).catch(() => { V.career = {}; drawPlayer(); }); return empty("Loading the career"); }
    const { career, bio, contracts = [] } = V.career, money = (n) => (n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : `$${Math.round(n / 1000)}K`), deals = contracts.filter((d) => d.salary && d.season?.year >= A.seasonOf(A.today())).sort((a, b) => a.season.year - b.season.year);
    return `${nhl ? "" : `<h4>Contract</h4>${deals.length ? `<div class="deals">${deals.map((d) => `<div><small>${A.seasonLabel(d.season.year)}</small><b>${money(d.salary)}</b></div>`).join("")}</div>` : empty("No contract listed.")}`}${careerTable(career)}
      ${bio?.awards?.length ? `<h4>Awards</h4><ul class="awards">${bio.awards.map((a) => `<li><b>${esc(a.name)}</b> ${esc((a.seasons || []).join(", "))}</li>`).join("")}</ul>` : ""}${nhl ? "<small>ESPN doesn't publish NHL contracts, so there is no salary here.</small>" : ""}`;
  }
  function careerTable(career) {
    const group = career?.categories?.find((g) => g.statistics?.length);
    if (!group) return empty("Nothing on record.");
    const shown = group.labels.map((l, i) => i).filter((i) => !(nhl && ["SOG", "PROD"].includes(group.labels[i]))), only = (list) => shown.map((i) => list[i]); // ESPN's SOG here is shootout goals
    const names = Object.fromEntries(Object.values(career.teams || {}).map((t) => [t.id, t.abbreviation]));
    return `<h4>${esc(group.displayName?.trim() || "Career")}</h4><div class="table-wrap"><table class="stat-table"><thead><tr><th>Season</th><th>Team</th>${only(group.labels).map((l) => `<th>${esc(l)}</th>`).join("")}</tr></thead><tbody>${[...group.statistics].reverse().map((s) => `<tr><th>${esc(s.season?.displayName || s.season?.year || "")}</th><td>${esc(names[s.teamId] || "")}</td>${only(s.stats).map((v) => `<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody>${group.totals?.length ? `<tfoot><tr><th>Career</th><td></td>${only(group.totals).map((v) => `<td>${esc(v)}</td>`).join("")}</tr></tfoot>` : ""}</table></div>`;
  }
  function playoffTab(V, p, c) {
    if (!V.playoffs) { A.api.career(V.id, 3).then((r) => { V.playoffs = r; }).catch(() => { V.playoffs = {}; }).finally(() => { if (state.player === V && V.tab === "playoffs") drawPlayer(); }); return empty("Loading playoff games"); }
    const keys = p?.goalie ? S.goalieCard : S.card;
    return `${p?.postSum ? `<h4>${A.seasonLabel(c.season)} playoffs, through ${A.dayLabel(state.day)}</h4><p class="facts">${keys.map((k) => `<span><small>${S.stats[k][0]}</small><b>${A.stat(k, p.postSum, c)}</b></span>`).join("")}</p><div class="results wide">${p.post.slice(-10).reverse().map((g) => `<button data-do="go" data-day="${g.day}" data-game="${g.id}">${logo(team(g.opponent))}<b>${g.win ? "W" : "L"} ${g.us}-${g.them}</b><small>${esc(g.note)}</small><span>${esc(S.boxLine(g.row))}</span></button>`).join("")}</div>` : ""}${careerTable(V.playoffs)}`;
  }

  /* ---------- search ---------- */
  function openSearch() {
    const pick_ = (name, list) => `<label>${name} <select data-search="${name}">${list.map(([v, n]) => `<option value="${v}">${n}</option>`).join("")}</select></label>`;
    put(openLayer("searchLayer"), `<div class="scrim" data-do="close" data-layer="searchLayer"></div><article class="card search-card" role="dialog" aria-label="Player search"><header class="card-top"><strong>Player search</strong><button class="x" data-do="close" data-layer="searchLayer" aria-label="Close">×</button></header><div class="card-body"><input type="search" id="searchText" placeholder="Name or initials" autocomplete="off" aria-label="Name">
      <div class="search-filters">${pick_("Team", [["", "All teams"], ["today", "Playing this day"], ...(state.now ? [...state.now.teams.values()].sort((a, b) => a.name.localeCompare(b.name)).map((t) => [t.id, t.name]) : [])])}${pick_("Skill", S.skillFilters)}${pick_("Position", S.positions)}${pick_("Form", [["", "Any form"], ["hot", "Hot"], ["cold", "Cold"]])}</div><div id="searchResults"></div></div></article>`);
    $("#searchText").focus(); search();
  }
  const plain = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function search() {
    if (!state.now) return put($("#searchResults"), needsLog());
    const text = plain($("#searchText").value.trim()), [where, skill, pos, form] = ["Team", "Skill", "Position", "Form"].map((n) => $(`[data-search="${n}"]`).value), playing = new Set(state.games.flatMap((g) => [g.away.id, g.home.id]));
    const found = [...state.now.players.values()].filter((p) => p.sum.gp || p.postSum).filter((p) => {
      const name = plain(p.name), initials = name.split(/[\s-]+/).map((w) => w[0]).join("");
      return (!text || name.includes(text) || initials === text.replace(/\W/g, "")) && (!where || (where === "today" ? playing.has(p.team) : p.team === where)) && S.inPosition(p.pos, pos) && (!skill || p.skills?.some((s) => s.short === skill && s.place >= 0.85 && p.sum.gp >= 5)) && (!form || (form === "hot" ? A.form(p) >= 1.3 : A.form(p) <= -1.3));
    }).sort((a, b) => b.overall - a.overall);
    put($("#searchResults"), `<small>${found.length} player${found.length === 1 ? "" : "s"}</small>${found.slice(0, 40).map((p) => { const t = team(p.team), on = state.tracked.some((x) => x.id === p.id); return `<div class="found" style="${A.teamVars(t)}"><button data-do="player" data-id="${p.id}">${face(p.id)}<span><b>${esc(p.name)} ${badges(p.id)}</b><small>${t.abbr} ${esc(p.pos)}, ${(p.goalie ? S.goalieSpotlight : S.row).map((k) => `${A.stat(k, p.sum, state.now)} ${S.stats[k][0]}`).join(", ")}</small></span><em>${p.overall}</em></button><button class="chip" data-do="track" data-id="${p.id}" aria-pressed="${on}">${on ? "Tracking" : "Track"}</button></div>`; }).join("") || empty("Nobody matches.")}`);
  }
  function track(id) {
    const at = state.tracked.findIndex((x) => x.id === id);
    if (at >= 0) state.tracked.splice(at, 1); else { const p = player(id), about = state.player?.id === id ? state.player.about : null; state.tracked.push({ id, name: p?.name || about?.displayName || "Player", team: p?.team || about?.team?.id || "" }); }
    save("tracked"); drawRail();
  }

  /* ---------- options ---------- */
  function applyAccent() { const root = document.body.style; if (state.options.accent) root.setProperty("--accent", state.options.accent); else root.removeProperty("--accent"); }
  function openOptions() {
    const O = state.options, accent = O.accent || getComputedStyle(document.body).getPropertyValue("--accent").trim();
    const part = (title, text) => `<section><h4>${title}</h4><p>${text}</p></section>`, tab = state.optionsTab || "options";
    put(openLayer("optionsLayer"), `<div class="scrim" data-do="close" data-layer="optionsLayer"></div><article class="card options-card" role="dialog" aria-label="Options and help"><header class="card-top"><strong>Options</strong><button class="x" data-do="close" data-layer="optionsLayer" aria-label="Close">×</button></header><div class="card-body"><nav class="card-tabs" role="tablist"><button role="tab" data-do="options-tab" data-tab="options" aria-selected="${tab === "options"}">Options</button><button role="tab" data-do="options-tab" data-tab="help" aria-selected="${tab === "help"}">Help</button></nav>
      ${tab === "options" ? `<div class="option box"><label for="oTip">Tooltip delay</label><output id="tipOut">${(O.tip / 100).toFixed(1)} sec</output><input id="oTip" type="range" min="0" max="200" step="10" value="${O.tip}" data-option="tip"><small>How long to hover before a reason or explanation shows.</small></div>
      <div class="option box"><label for="oSound">Sound effects</label><output id="volumeOut">${O.volume}%</output><div><input id="oSound" type="range" min="0" max="100" value="${O.volume}" data-option="volume"><button class="chip" data-do="mute" aria-pressed="${!O.muted}">${O.muted ? "Off" : "On"}</button><button class="chip" data-do="test-sound">Try it</button></div><small>Plays when something new lands in the ${S.feedTitle.toLowerCase()}. Longer for the big ones.</small></div>
      <div class="option box"><label for="oColor">Site color</label><output></output><div><input id="oColor" type="color" value="${/^#[\da-f]{6}$/i.test(accent) ? accent : "#66d9ff"}" data-option="accent"><button class="chip" data-do="reset-accent">Reset color</button></div></div>
      ${part("Scoreboard", "Click a team before its game to pick the winner, and the arrows beside the total for under or over. Click the middle strip, middle-click the card, or press L over it to open the game. Ctrl-click a card to move it to the front.")}
      ${part(`${S.feedTitle} rating`, `Everything is scored on a 1000-point scale. ${nhl ? "Goals" : "Shots"}: win-chance swing up to 420, timing up to 180, difficulty up to 200 and the situation up to 200. Big nights: up to 640 for how rare the feat has been since October 2025, up to 200 for how close the game was and up to 100 for timing. Shutouts, comebacks${nhl ? " and fights" : ""} have their own scale. Click a grade to see its parts.`)}
      ${part("Best to watch", "Before a game this mixes how even it looks with how good the teams are. During a game it is how close the score is and how little time is left.")}`
      : `<section><h4>What the emoji mean</h4><ul class="key-list">${A.badgeKey.map(([mark, n, why]) => `<li><span>${mark}</span><div><b>${n}</b><small>${why[0].toUpperCase()}${why.slice(1)}.</small></div></li>`).join("")}</ul><p>A number such as 5G is a run of games: ${nhl ? "at least a point" : "20 or more points"} in each.</p></section>
      ${part("Keys", "<kbd>/</kbd> search, <kbd>←</kbd> <kbd>→</kbd> change day, or game or team while a card is open, <kbd>Esc</kbd> close.")}
      ${part("Where the numbers come from", `Scores, plays and injuries come from ESPN. Season stats, ratings and forecasts are worked out here from every box score. Grades and forecasts are this site's own, not official ${S.name} numbers.`)}`}</div></article>`);
  }

  /* ---------- tooltips ---------- */
  let tipTimer = 0;
  document.addEventListener("pointerover", (event) => {
    const from = event.target.closest?.("[data-tip]"), tip = $("#tip");
    clearTimeout(tipTimer); tip.hidden = true;
    if (!from || event.pointerType === "touch" || !from.dataset.tip) return;
    tipTimer = setTimeout(() => {
      if (!from.isConnected) return;
      tip.textContent = from.dataset.tip; tip.hidden = false;
      const box = from.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = `${clamp(box.left + box.width / 2 - w / 2, 6, innerWidth - w - 6)}px`; tip.style.top = `${box.top - h - 7 > 4 ? box.top - h - 7 : box.bottom + 7}px`;
    }, state.options.tip * 10);
  });

  /* ---------- address: ?date=2026-12-29&game=401893019&page=leaders ---------- */
  function address() {
    const query = new URLSearchParams();
    if (state.day !== A.today()) query.set("date", state.day);
    if (state.page !== "scoreboard") query.set("page", state.page);
    if (state.card) query.set("game", state.card.id);
    const text = query.toString();
    history.replaceState(history.state, "", `${location.pathname}${text ? `?${text}` : ""}`);
  }
  const note = address;
  const goTo = (day) => { if (A.isDay(day) && day !== state.day) openDay(day); };
  async function nearest(by) {
    const log = state.world?.log, days = log ? [...new Set(log.games.map((g) => g[1]))] : [];
    const kept = by < 0 ? days.filter((d) => d < state.day).at(-1) : days.find((d) => d > state.day);
    if (kept) return goTo(kept);
    const months = [0, 1, 2, 3, 4].map((n) => { const [y, m] = state.day.split("-").map(Number); return new Date(Date.UTC(y, m - 1 + n * by, 1)).toISOString().slice(0, 7).replace("-", ""); });
    for (const month of months) { const list = ((await A.api.month(month).catch(() => null))?.events || []).filter((e) => [2, 3, 5].includes(e.season?.type)).map((e) => A.dayOf(e.date)).filter((d) => (by < 0 ? d < state.day : d > state.day)).sort(); if (list.length) return goTo(by < 0 ? list.at(-1) : list[0]); }
    toast("No game day found nearby.");
  }

  /* ---------- what buttons do ---------- */
  const DO = {
    step: (d) => goTo(A.shift(state.day, Number(d.by))), today: () => goTo(A.today()), nearest: (d) => nearest(Number(d.by)), refresh: () => (state.error ? openDay(state.day) : refresh().then(() => toast("Up to date"))),
    page: (d) => { state.page = d.page; $("#page").scrollTop = 0; draw(); address(); }, sort: () => { state.sort = state.sort === "hype" ? "time" : "hype"; save("sort"); draw(); }, menu: () => openMenu($("#hideMenu").hidden), hide: (d) => { state.hide[d.state] = !state.hide[d.state]; save("hide"); draw(); },
    "clear-picks": () => { for (const g of state.games) if (g.state === "pre") delete state.picks[g.id]; save("picks"); draw(); },
    pick: (d, at) => { pick(at.closest("[data-game]")?.dataset.game || state.card?.id, d.side); if (state.card) drawGame(); }, "open-game": (d, at) => { const id = d.id || at.closest("[data-game]").dataset.game; if (d.id) { closeLayer("teamLayer"); closeLayer("playerLayer"); } openGame(id, d.tab); },
    close: (d) => closeLayer(d.layer), "card-tab": (d) => { stopReplay(); state.card.tab = d.tab; drawGame(); }, window: () => { const keys = ["5", "10", "season"]; state.card.window = keys[(keys.indexOf(state.card.window) + 1) % 3]; drawGame(); }, bench: () => { state.card.bench = !state.card.bench; drawGame(); },
    split: () => { document.body.classList.toggle("is-split"); drawGame(); }, "next-game": (d) => nextGame(Number(d.by)), "next-team": (d) => nextTeam(Number(d.by)),
    replay: () => { Object.assign(replay, { on: true, at: 1, paused: false }); stepReplay(); }, speed: (d) => { replay.speed = Number(d.speed); clearTimeout(replay.timer); stepReplay(); }, pause: () => { replay.paused = !replay.paused; clearTimeout(replay.timer); stepReplay(); }, "replay-stop": () => { stopReplay(); drawGame(); paintLive(cardGame()); },
    jump: (d) => { clearTimeout(replay.timer); Object.assign(replay, { on: true, paused: true, at: Number(d.index) + 1 }); paintLive(cardGame(), replay.at); },
    player: (d) => openPlayer(d.id), "player-tab": (d) => { state.player.tab = d.tab; drawPlayer(); }, metric: (d) => { state.player.metric = Number(d.index); drawPlayer(); }, "trend-count": (d) => { state.player.count = Number(d.count); drawPlayer(); },
    team: (d) => openTeam(d.id), track: (d) => { track(d.id); if (!$("#playerLayer").hidden) drawPlayer(); if (!$("#searchLayer").hidden) search(); }, untrack: (d) => track(d.id), search: openSearch, options: openOptions,
    go: (d) => { for (const id of ["playerLayer", "teamLayer"]) closeLayer(id); state.page = "scoreboard"; if (d.day === state.day) { draw(); openGame(d.game); } else { closeLayer("gameLayer"); openDay(d.day, { game: d.game }); } },
    opponents: () => { state.leaders.opponents = !state.leaders.opponents; draw(); }, divisions: () => { state.teams.divisions = !state.teams.divisions; draw(); }, "team-sort": (d) => { const T = state.teams; if (T.sort === d.key) T.down = !T.down; else Object.assign(T, { sort: d.key, down: true }); draw(); },
    "feed-kind": (d) => { state.rail.feedKind = d.kind; save("rail"); drawRail(); }, "rail-tab": (d) => { state.rail.tab = d.tab; save("rail"); drawRail(); }, rail: (d) => { const R = state.rail; R[d.key] = d.key === "trackerSort" ? { added: "name", name: "best", best: "added" }[R.trackerSort] : d.key === "feedSort" ? (R.feedSort === "best" ? "latest" : "best") : !R[d.key]; save("rail"); drawRail(); },
    moment: (d) => { state.openMoment = state.openMoment === d.id ? "" : d.id; drawRail(); }, "options-tab": (d) => { state.optionsTab = d.tab; openOptions(); }, mute: () => { state.options.muted = !state.options.muted; save("options"); drawRail(); if (!$("#optionsLayer").hidden) openOptions(); }, "test-sound": () => horn(true), "reset-accent": () => { state.options.accent = ""; save("options"); applyAccent(); openOptions(); },
    "clear-tracker": () => { if (!state.tracked.length) return; const old = state.tracked; state.tracked = []; save("tracked"); drawRail(); const undo = document.createElement("button"); undo.textContent = "Undo"; undo.className = "chip"; toast("Tracker cleared. "); $("#toasts").lastChild.append(undo); undo.onclick = () => { state.tracked = old; save("tracked"); drawRail(); undo.parentNode.remove(); }; },
    "copy-tracker": () => { const text = state.tracked.map((one) => { const t = findToday(one.id, player(one.id)?.team || one.team); return `${one.name}: ${t?.row ? S.boxLine(t.row) : t ? (t.game.state === "pre" ? "not started" : "did not play") : "no game"}`; }).join("\n"); navigator.clipboard.writeText(`${S.name}, ${A.dayLabel(state.day)}\n${text}`).then(() => toast("Copied"), () => toast("The browser didn't allow copying.")); },
  };
  function openMenu(open) { $("#hideMenu").hidden = !open; $("#hideButton").setAttribute("aria-expanded", open); }
  function nextGame(by) { const list = $$(".games .game").map((n) => n.dataset.game), ids = list.length ? list : state.games.map((g) => g.id); openGame(ids[(ids.indexOf(state.card.id) + by + ids.length) % ids.length]); }
  function nextTeam(by) { const list = [...state.now.teams.values()].sort((a, b) => a.name.localeCompare(b.name)); openTeam(list[(list.findIndex((t) => t.id === state.team) + by + list.length) % list.length].id); }
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".menu")) openMenu(false);
    const card = event.target.closest(".game");
    if (card && (event.ctrlKey || event.metaKey)) { event.preventDefault(); state.focus = state.focus === card.dataset.game ? null : card.dataset.game; return draw(); }
    if (card && event.altKey) return openGame(card.dataset.game);
    const at = event.target.closest("[data-do]");
    if (at && !at.disabled) { event.stopPropagation(); DO[at.dataset.do]?.(at.dataset, at); }
  });
  document.addEventListener("auxclick", (event) => { const card = event.button === 1 && event.target.closest(".game"); if (card) { event.preventDefault(); openGame(card.dataset.game); } });
  document.addEventListener("mousedown", (event) => { if (event.button === 1 && event.target.closest(".game")) event.preventDefault(); });
  document.addEventListener("change", (event) => {
    const at = event.target, { set, option, target, count } = at.dataset;
    if (at.id === "day") return A.isDay(at.value) && goTo(at.value);
    if (set) { state.leaders[set] = set === "all" ? Boolean(at.value) : at.value; return draw(); }
    if (at.dataset.search) return search();
    if (option) { save("options"); return; }
    const one = state.tracked.find((x) => x.id === (target || count));
    if (!one) return;
    if (target) one.target = at.value ? { key: at.value, count: one.target?.count || 1 } : null; else one.target.count = clamp(Math.round(Number(at.value)) || 1, 1, 99);
    save("tracked"); drawRail();
  });
  document.addEventListener("input", (event) => {
    if (event.target.id === "searchText") return search();
    const key = event.target.dataset.option;
    if (!key) return;
    state.options[key] = key === "accent" ? event.target.value : Number(event.target.value);
    if (key === "accent") applyAccent(); if (key === "volume") $("#volumeOut").textContent = `${state.options.volume}%`; if (key === "tip") $("#tipOut").textContent = `${(state.options.tip / 100).toFixed(1)} sec`;
  });
  let hovered = null;
  document.addEventListener("pointermove", (event) => { hovered = event.target.closest?.(".game") || null; }, { passive: true });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { if (!$("#hideMenu").hidden) { openMenu(false); $("#hideButton").focus(); return; } if (closeTop()) event.preventDefault(); return; }
    if (event.target.matches("input, select, textarea") || event.ctrlKey || event.metaKey || event.altKey) return;
    if ((event.key === "Enter" || event.key === " ") && event.target.matches(".row")) { event.preventDefault(); return event.target.click(); }
    if (event.key === "/") { event.preventDefault(); return openSearch(); }
    if (event.key.toLowerCase() === "l" && hovered?.isConnected) return openGame(hovered.dataset.game);
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by) return;
    const open = (id) => !$(`#${id}`).hidden;
    if (open("playerLayer") || open("searchLayer") || open("optionsLayer")) return;
    event.preventDefault();
    if (open("teamLayer")) nextTeam(by); else if (open("gameLayer")) nextGame(by); else goTo(A.shift(state.day, by));
  });

  /* ---------- start ---------- */
  A.state = state; // handy in the console
  applyAccent();
  const asked = new URLSearchParams(location.search), first = A.isDay(asked.get("date")) ? asked.get("date") : A.today();
  if (PAGES.some(([id]) => id === asked.get("page"))) state.page = asked.get("page");
  openDay(first, { game: asked.get("game") }).then(settleOld);
})();
