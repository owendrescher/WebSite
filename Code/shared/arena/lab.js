// Goal Lab and Bucket Lab: call what a player will do, then see it happen. Results stay hidden until you call.
(() => {
  "use strict";
  const A = window.Arena, S = A.sport, L = S.lab, { $, esc } = A, nhl = S.id === "nhl";
  const state = { day: A.today(), games: [], context: null, world: null, list: [], pick: null, filter: "all", team: "", shown: 60, calls: A.load("lab-calls", {}), open: A.load("lab-revealed", []), sound: A.load("lab-sound", true), boxes: new Map(), turn: 0 };
  document.title = `${L.name}, ${S.title}`;
  document.body.className = `lab lab-${S.id}`;
  document.body.innerHTML = `
    <header class="head"><a class="back" href="./">${S.title}</a><strong>${L.name}</strong>
      <div class="when"><button data-do="step" data-by="-1" aria-label="Back a day">‹</button><input type="date" id="day" aria-label="Date"><button data-do="step" data-by="1" aria-label="Forward a day">›</button><button data-do="today">Today</button><button data-do="random">Random day</button></div>
      <button class="sound" data-do="sound" id="sound"></button></header>
    <section class="hero"><div><h1>${L.question}</h1><p>${L.lede}</p></div><div class="podium" id="podium"></div></section>
    <section class="score" id="score"></section>
    <main class="bench"><section><div class="filters" id="filters"></div><div class="players" id="players"></div></section><aside class="sheet" id="sheet"></aside></main>
    <section class="ledger" id="ledger"></section><div class="party" id="party" aria-live="polite"></div>`;

  const put = (node, html) => { if (node.lastHtml !== html) { node.lastHtml = html; node.innerHTML = html; } };
  const face = (id) => `<img class="face" src="${A.face(id)}" alt="" loading="lazy" data-face>`;
  document.addEventListener("error", (event) => { if (event.target.matches?.("[data-face]")) event.target.style.visibility = "hidden"; }, true);
  const worth = (p) => A.clamp(Math.round(2 / Math.max(p, 0.01)), 1, 25);
  const callId = (day, id) => `${day}/${id}`;
  const callOf = (entry) => state.calls[callId(state.day, entry.player.id)];
  const isOpenDay = () => state.open.includes(state.day);
  const locked = (entry) => isOpenDay() || (state.day >= A.today() && entry.game.state !== "pre") || entry.game.state === "off";
  const settled = () => Object.values(state.calls).filter((c) => c.state === "hit" || c.state === "miss").sort((a, b) => a.at - b.at);

  /* ---------- sound and confetti ---------- */
  let audio;
  function play(notes) {
    if (!state.sound) return;
    try {
      audio ||= new AudioContext(); audio.resume();
      for (const [pitch, wait, length] of notes) { const tone = audio.createOscillator(), gain = audio.createGain(), at = audio.currentTime + wait; tone.type = "triangle"; tone.frequency.value = pitch; gain.gain.setValueAtTime(0.14, at); gain.gain.exponentialRampToValueAtTime(0.001, at + length); tone.connect(gain).connect(audio.destination); tone.start(at); tone.stop(at + length); }
    } catch { /* no sound here */ }
  }
  function celebrate(call) {
    const big = call.key === L.big, party = $("#party");
    play(call.state === "miss" ? [[220, 0, 0.18], [165, 0.13, 0.3]] : big ? [...S.horn, [523, 0.5, 0.2], [659, 0.65, 0.2], [784, 0.8, 0.5]] : [[523, 0, 0.14], [659, 0.1, 0.14], [784, 0.2, 0.3]]);
    const bits = call.state === "hit" && !A.calm() ? Array.from({ length: big ? 90 : 34 }, (_, i) => `<i style="--x:${Math.random() * 100}vw;--drift:${(Math.random() - 0.5) * 220}px;--turn:${Math.random() * 900}deg;--wait:${Math.random() * 0.35}s;--tone:var(--tone${i % 3})"></i>`).join("") : "";
    party.innerHTML = `${bits}<p class="${call.state} ${big ? "is-big" : ""}">${call.state === "hit" ? `<b>${big ? L.bigMoment : "Called it"}</b><span>${esc(call.name)}: ${esc(call.line)}. +${call.points + call.bonus}${call.bonus ? `, with ${call.bonus} for the streak` : ""}</span>` : call.state === "void" ? `<b>No play</b><span>${esc(call.name)} didn't play, so the call doesn't count.</span>` : `<b>Not this time</b><span>${esc(call.name)}: ${esc(call.line)}.</span>`}</p>`;
    clearTimeout(celebrate.timer); celebrate.timer = setTimeout(() => { party.innerHTML = ""; }, big && call.state === "hit" ? 4200 : 3000);
  }

  /* ---------- results ---------- */
  async function boxOf(gameId, fresh) {
    if (state.boxes.has(gameId) && !fresh) return state.boxes.get(gameId);
    const summary = await A.api.game(gameId, 30_000), kind = summary.header?.competitions?.[0]?.status?.type || {};
    if (!kind.completed) return null;
    const read = S.readLines(summary, summary.header?.season?.type !== 2, {}), rows = new Map(Object.values(read.lines).flatMap((side) => side.p.map((line) => [line[0], Object.fromEntries(S.columns.map((c, i) => [c, line[i]]))])));
    state.boxes.set(gameId, rows);
    return rows;
  }
  async function settle(call) {
    const rows = await boxOf(call.game).catch(() => null);
    if (!rows) return false;
    const row = rows.get(call.id), test = L.calls.find(([k]) => k === call.key)[3];
    if (!row) Object.assign(call, { state: "void", line: "Did not play" });
    else {
      const hit = test(row, call.average), before = settled();
      let run = 0; for (let i = before.length - 1; i >= 0 && before[i].state === "hit"; i--) run++;
      Object.assign(call, { state: hit ? "hit" : "miss", line: L.result(row), at: Date.now(), bonus: hit && run >= 2 ? 2 : 0 });
    }
    A.save("lab-calls", state.calls);
    return true;
  }
  async function settleOpen(loud) {
    for (const call of Object.values(state.calls)) if (call.state === "open" && call.day <= A.today() && await settle(call)) { if (loud) celebrate(call); draw(); }
  }
  async function call(key) {
    const entry = state.pick, chance = entry?.projection.chances[key];
    if (!entry || callOf(entry) || locked(entry)) return;
    const one = { id: entry.player.id, name: entry.player.name, team: entry.team.abbr, day: state.day, game: entry.game.id, key, chance, points: worth(chance), average: L.average?.(entry.player), state: "open", at: Date.now(), bonus: 0, line: "" };
    state.calls[callId(state.day, one.id)] = one;
    A.save("lab-calls", state.calls); draw();
    if (entry.game.state === "post") { if (await settle(one)) celebrate(one); draw(); } else play([[440, 0, 0.12]]);
  }
  async function reveal() {
    if (!state.open.includes(state.day)) state.open.push(state.day);
    A.save("lab-revealed", state.open);
    await Promise.all(state.games.filter((g) => g.state === "post").map((g) => boxOf(g.id).catch(() => null)));
    draw();
  }

  /* ---------- a day ---------- */
  async function openDay(day) {
    const turn = ++state.turn;
    Object.assign(state, { day, games: [], list: [], pick: null, context: null, team: "", shown: 60, note: "Loading players" });
    history.replaceState(history.state, "", day === A.today() ? location.pathname : `${location.pathname}?date=${day}`);
    draw();
    try {
      const [games, world, injuries] = await Promise.all([A.dayGames(day, 60_000), A.openDay(day), day >= A.today() ? A.injuries().catch(() => null) : null]);
      if (turn !== state.turn) return;
      const context = world.on(day);
      Object.assign(state, { games, world, context });
      for (const game of games) for (const [side, other] of [["away", "home"], ["home", "away"]]) {
        const team = context.teams.get(game[side].id), opponent = context.teams.get(game[other].id);
        if (!team || !opponent) continue;
        const goalie = nhl ? context.players.get(game[other].starter?.id) || A.lineup(context, opponent.id, injuries).goalies[0] : null;
        for (const one of A.projectTeam(context, A.lineup(context, team.id, injuries), opponent.id)) if (one.player.sum.gp >= 5) state.list.push({ ...one, game, side, team, opponent, goalie });
      }
      state.list.sort((a, b) => b.projection.main - a.projection.main);
      state.list.forEach((e, i) => { e.rank = i + 1; });
      state.note = !games.length ? `No ${S.name} games on ${A.dayLabel(day)}.` : state.list.length ? "" : "Players show up once they have five games this season.";
      if (isOpenDay()) await reveal();
    } catch (error) { if (turn === state.turn) state.note = "The day couldn't be loaded. Check the connection and try again."; console.warn(error); }
    if (turn === state.turn) draw();
  }
  async function randomDay() {
    const log = Math.random() < 0.5 && state.world?.before ? state.world.before : state.world?.log, days = log ? [...new Set(log.games.filter((g) => g[7] === 2).map((g) => g[1]))].filter((d) => d < A.today()) : [];
    const pool = days.slice(Math.floor(days.length * 0.2)).filter((d) => !state.open.includes(d) && d !== state.day);
    if (pool.length) openDay(pool[Math.floor(Math.random() * pool.length)]);
  }

  /* ---------- drawing ---------- */
  function draw() {
    $("#day").value = state.day; $("#sound").textContent = state.sound ? "Sound on" : "Sound off";
    drawScore(); drawPodium(); drawPlayers(); drawSheet(); drawLedger();
  }
  function drawScore() {
    const done = settled(), hits = done.filter((c) => c.state === "hit"), points = A.sum(hits, (c) => c.points + c.bonus);
    let run = 0; for (let i = done.length - 1; i >= 0 && done[i].state === "hit"; i--) run++;
    const at = L.levels.filter(([need]) => points >= need).length - 1, [from, name] = L.levels[at], next = L.levels[at + 1];
    put($("#score"), `<div class="level"><small>Level ${at + 1}</small><b>${name}</b><i style="--at:${next ? ((points - from) / (next[0] - from)) * 100 : 100}%"></i><small>${next ? `${next[0] - points} points to ${next[1]}` : "Top level"}</small></div>
      ${[["Points", points], ["Record", `${hits.length}-${done.length - hits.length}`], ["Streak", run ? `${run}${run >= 2 ? ", next hit +2" : ""}` : "0"], [L.bigCount, hits.filter((c) => c.key === L.big).length], ["Open calls", Object.values(state.calls).filter((c) => c.state === "open").length]].map(([n, v]) => `<div><small>${n}</small><b>${v}</b></div>`).join("")}`);
  }
  function drawPodium() {
    put($("#podium"), state.list.slice(0, 3).map((e, i) => `<button data-do="pick" data-id="${e.player.id}" style="${A.teamVars(e.team)}" class="place-${i + 1}"><i>${i + 1}</i>${face(e.player.id)}<b>${esc(e.player.name)}</b><strong>${headline(e)}</strong><small>${L.top.map((k) => `${A.stat(k, e.player.sum, state.context)} ${S.stats[k][0]}`).join(", ")}</small></button>`).join(""));
  }
  const headline = (e) => (nhl ? `${A.pct(e.projection.chances.goal)} to score` : `${e.projection.main.toFixed(1)} points`);
  const badge = (c) => (c ? `<em class="${c.state}">${L.calls.find(([k]) => k === c.key)[1]}${c.state === "open" ? "" : c.state === "hit" ? ` +${c.points + c.bonus}` : c.state === "void" ? " void" : " missed"}</em>` : "");
  function drawPlayers() {
    const teams = [...new Map(state.list.map((e) => [e.team.id, e.team])).values()].sort((a, b) => a.abbr.localeCompare(b.abbr));
    const list = state.list.filter((e) => (!state.team || e.team.id === state.team) && (state.filter === "all" || (state.filter === "called") === Boolean(callOf(e)))), over = state.games.some((g) => g.state === "post");
    put($("#filters"), `<div class="segments">${[["all", "All"], ["uncalled", "Uncalled"], ["called", "Called"]].map(([k, n]) => `<button data-do="filter" data-filter="${k}" aria-pressed="${state.filter === k}">${n}</button>`).join("")}</div><select id="team" aria-label="Team"><option value="">Every team</option>${teams.map((t) => `<option value="${t.id}" ${t.id === state.team ? "selected" : ""}>${t.abbr}</option>`).join("")}</select><span>${A.dayLabel(state.day, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}, ${state.list.length} ${L.unit}</span>${over && !isOpenDay() ? `<button class="reveal" data-do="reveal" title="Shows every result and ends calling for this day">Reveal results</button>` : isOpenDay() ? "<span>Results revealed, so calling is closed for this day.</span>" : ""}`);
    put($("#players"), state.note ? `<p class="empty">${state.note}</p>` : `${list.slice(0, state.shown).map((e) => { const c = callOf(e), row = isOpenDay() ? state.boxes.get(e.game.id)?.get(e.player.id) : null, big = row && L.calls[0][3](row); return `<button class="card ${state.pick === e ? "is-picked" : ""} ${big ? "is-big" : ""}" data-do="pick" data-id="${e.player.id}" style="${A.teamVars(e.team)}"><i>${e.rank}</i>${face(e.player.id)}<span><b>${esc(e.player.name)}</b><small>${e.team.abbr} ${e.side === "home" ? "vs" : "at"} ${e.opponent.abbr}</small>${row ? `<small class="line">${esc(L.result(row))}</small>` : isOpenDay() && state.boxes.has(e.game.id) ? '<small class="line">Did not play</small>' : ""}</span><strong>${nhl ? A.pct(e.projection.chances.goal) : e.projection.main.toFixed(1)}</strong>${badge(c)}</button>`; }).join("") || '<p class="empty">Nobody here. Try another filter.</p>'}${list.length > state.shown ? '<button class="more" data-do="more">Show more</button>' : ""}`);
  }
  function drawSheet() {
    const e = state.pick, sheet = $("#sheet");
    sheet.classList.toggle("is-open", Boolean(e));
    if (!e) return put(sheet, `<p class="empty">Pick a player to see their season, recent games and shots, then make a call.</p><h3>How points work</h3><p>Harder calls pay more: about 2 divided by the chance, up to 25. From the third hit in a row, each hit adds 2. A player who sits out doesn't count.</p>`);
    const { player, projection } = e, c = callOf(e), shut = locked(e), stats = (keys) => keys.map((k) => `<div><small>${S.stats[k][0]}</small><b>${A.stat(k, player.sum, state.context)}</b></div>`).join("");
    put(sheet, `<div class="who" style="${A.teamVars(e.team)}">${face(player.id)}<div><b>${esc(player.name)}</b><small>${e.team.abbr} ${esc(player.pos)}, ${e.side === "home" ? "vs" : "at"} ${e.opponent.abbr}${state.day >= A.today() ? `, ${esc(e.game.state === "pre" ? A.timeLabel(e.game.start) : e.game.status)}` : ""}</small></div><button data-do="close" aria-label="Close">×</button></div>
      ${c && c.state !== "open" ? `<p class="result ${c.state}"><b>${c.state === "hit" ? `Hit, +${c.points + c.bonus}` : c.state === "void" ? "Void" : "Missed"}</b> ${esc(L.calls.find(([k]) => k === c.key)[2])}. ${esc(c.line)}</p>` : c ? `<p class="result"><b>Called:</b> ${esc(L.calls.find(([k]) => k === c.key)[2])}, worth ${c.points}. ${e.game.state === "pre" ? '<button data-do="undo">Take it back</button>' : "Waiting for the final."}</p>` : shut ? `<p class="result">${isOpenDay() ? "Results are out, so this day is closed." : e.game.state === "off" ? "This game is off." : "This game has started, so calls are closed."}</p>` : `<div class="calls">${L.calls.map(([k, short, name]) => `<button data-do="call" data-key="${k}" class="${k === L.big ? "is-big" : ""}"><b>${short}</b><span>${name}<small>${A.pct(projection.chances[k])} chance</small></span><strong>+${worth(projection.chances[k])}</strong></button>`).join("")}</div>`}
      <h3>Season</h3><div class="grid">${stats(L.season)}</div>
      <h3>Last seven games</h3><div class="form"><table><thead><tr><th></th>${player.games.slice(-7).map((g) => `<th>${state.context.teams.get(g.opponent)?.abbr || ""}</th>`).join("")}</tr></thead><tbody>${L.form.map(([n, read]) => `<tr><th>${n}</th>${player.games.slice(-7).map((g) => `<td class="${n === L.form[0][0] && L.calls[0][3](g.row) ? "is-hot" : ""}">${read(g.row)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <h3>Against ${esc(e.opponent.name)}</h3><div class="grid">${L.against(state.context, e.opponent, e.goalie).map(([n, v]) => `<div><small>${n}</small><b>${v}</b></div>`).join("")}</div>${e.goalie ? `<p class="note">${esc(e.goalie.name)} ${e.game[e.side === "home" ? "away" : "home"].starter?.id === e.goalie.id ? "starts" : "is likely"} in goal.</p>` : ""}
      <h3>Shots this season</h3><div id="shots">${e.shots || '<p class="empty">Loading</p>'}</div>`);
    if (!e.shots) A.shots(state.world.log).then((all) => {
      const marks = player.games.flatMap((g) => (all[g.id] || []).filter((s) => s[0] === player.id)).map((s) => [S.half.at(s), S.made(s[3])]).filter(([at]) => at).sort((a, b) => a[1] - b[1]);
      e.shots = `<svg viewBox="${S.half.box}" class="surface ${nhl ? "rink" : "court"}" style="${A.teamVars(e.team)}" role="img" aria-label="Shot chart">${S.half.draw}${marks.map(([at, made]) => `<circle class="shot ${made ? "made" : ""}" cx="${at.x.toFixed(1)}" cy="${at.y.toFixed(1)}" r="${nhl ? (made ? 1.6 : 0.8) : made ? 0.65 : 0.5}"/>`).join("")}</svg>`;
      if (state.pick === e) drawSheet();
    }).catch(() => { e.shots = '<p class="empty">No shot data.</p>'; });
  }
  function drawLedger() {
    const list = Object.values(state.calls).sort((a, b) => b.at - a.at), done = settled();
    if (!list.length) return put($("#ledger"), "");
    const by = L.calls.map(([k, , name]) => { const mine = done.filter((c) => c.key === k), hits = mine.filter((c) => c.state === "hit"); return `<tr><th>${name}</th><td>${hits.length}-${mine.length - hits.length}</td><td>${mine.length ? A.pct(A.sum(mine, (c) => c.chance) / mine.length) : "--"}</td><td>${mine.length ? A.pct(hits.length / mine.length) : "--"}</td><td>${A.sum(hits, (c) => c.points + c.bonus)}</td></tr>`; }).join("");
    put($("#ledger"), `<h2>Ledger</h2><div><table><thead><tr><th>Call</th><th>Record</th><th>Expected</th><th>Hit rate</th><th>Points</th></tr></thead><tbody>${by}</tbody></table><ol>${list.slice(0, 30).map((c) => `<li><button data-do="day" data-day="${c.day}"><small>${A.dayLabel(c.day, { month: "short", day: "numeric", year: "numeric" })}</small><b>${esc(c.name)}</b><span>${esc(L.calls.find(([k]) => k === c.key)[2])}${c.line ? `. ${esc(c.line)}` : ""}</span>${badge(c)}</button></li>`).join("")}</ol></div>`);
  }

  const go = (day) => { if (A.isDay(day) && day !== state.day) openDay(day); };
  const DO = {
    step: (d) => go(A.shift(state.day, Number(d.by))), today: () => go(A.today()), random: randomDay, day: (d) => { go(d.day); scrollTo({ top: 0, behavior: A.calm() ? "auto" : "smooth" }); },
    sound: () => { state.sound = !state.sound; A.save("lab-sound", state.sound); draw(); }, filter: (d) => { state.filter = d.filter; drawPlayers(); }, more: () => { state.shown += 60; drawPlayers(); },
    pick: (d) => { state.pick = state.list.find((e) => e.player.id === d.id); drawPlayers(); drawSheet(); $("#sheet").scrollTop = 0; }, close: () => { state.pick = null; drawPlayers(); drawSheet(); }, call: (d) => call(d.key), reveal,
    undo: () => { delete state.calls[callId(state.day, state.pick.player.id)]; A.save("lab-calls", state.calls); draw(); },
  };
  document.addEventListener("click", (event) => { const at = event.target.closest("[data-do]"); if (at) DO[at.dataset.do](at.dataset); });
  document.addEventListener("change", (event) => { if (event.target.id === "day") go(event.target.value); if (event.target.id === "team") { state.team = event.target.value; drawPlayers(); } });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && state.pick) DO.close(); });
  // Today's games: calls close at the start and settle at the final.
  setInterval(async () => {
    if (document.hidden || state.day !== A.today() || !state.games.length) return;
    const turn = state.turn, games = await A.dayGames(state.day, 30_000).catch(() => null);
    if (!games || turn !== state.turn) return;
    for (const fresh of games) { const old = state.games.find((g) => g.id === fresh.id); if (old) Object.assign(old, { state: fresh.state, status: fresh.status, final: fresh.final }); }
    draw(); settleOpen(true);
  }, 60_000);
  A.state = state;
  const asked = new URLSearchParams(location.search).get("date");
  openDay(A.isDay(asked) ? asked : A.today()).then(() => settleOpen(false));
})();
