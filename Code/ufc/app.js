// The UFC Game Center: fight card, schedule, results, rankings, leaders, forecasts, fight and fighter cards, tracker, picks and highlights.
// data.js loads everything; the frame, type and paging come from ../shared, the same as the other Game Centers.
(() => {
  "use strict";
  const A = window.Arena, U = window.UFC, { $, $$, esc, clamp, pct } = A;
  const state = {
    data: null, event: null, feedEvent: null, page: "card", rankings: null, error: "", loading: "Loading the fight card…", turn: 0, card: null, fighter: null, seen: new Map(),
    picks: A.load("picks", {}), tracked: A.load("tracked", []), sort: A.load("sort", "main"), options: { volume: 70, muted: false, tip: 40, accent: "", odds: true, ...A.load("options", {}) },
    rail: { tab: "tracker", kind: "", sort: "best", ...A.load("rail", {}) }, leaders: { range: "12", cls: "" }, year: "", division: "",
  };
  const LENS = '<svg viewBox="0 0 24 24"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg>';
  const PAGES = [["card", "Fight Card"], ["schedule", "Schedule"], ["results", "Results"], ["rankings", "Rankings"], ["leaders", "Leaders"], ["forecasts", "Forecasts"]];
  const LEAGUES = [["mlb", "../mlb/light_mlb.html"], ["nfl", "../nfl/database.html"], ["nhl", "../nhl/index.html"], ["nba", "../nba/index.html"], ["ufc", ""]];

  /* ---------- frame ---------- */
  document.body.className = "arena arena-ufc";
  document.body.innerHTML = `
    <div class="shell">
      <main class="main">
        <header class="top hd">
          <h1 class="hd-title">UFC Game Center</h1>
          <nav class="hd-leagues" aria-label="Switch league">${LEAGUES.map(([id, to]) => (to ? `<a href="${to}">${id}</a>` : `<span aria-current="page">${id}</span>`)).join("")}</nav>
          <button class="hd-prev" data-do="step" data-by="-1" aria-label="Previous event" data-tip="Previous event">‹</button><input class="hd-field" id="day" type="date" aria-label="Date. Opens the nearest event"><button class="hd-next" data-do="step" data-by="1" aria-label="Following event" data-tip="Following event">›</button><button class="hd-today" data-do="next-event" data-tip="Live now, or the next event coming up">Next</button>
          <span class="hd-note" id="summary"></span>
          <button class="hd-search" data-do="search" aria-label="Search fighters" data-tip="Search fighters  ( / )">${LENS}</button>
          <button class="hd-options" data-do="options" aria-label="Options and help" data-tip="Options and help">⚙</button>
          <button class="hd-lab" type="button" data-labs aria-haspopup="true" aria-expanded="false" title="HR Lab, Goal Lab and Bucket Lab">Labs</button>
          <nav class="tabs hd-tabs" role="tablist">${PAGES.map(([id, name]) => `<button role="tab" data-do="page" data-page="${id}">${name}</button>`).join("")}</nav>
          <button class="hd-sort" data-do="sort" id="sortButton" data-tip="Main event first, or the order the fights happen"></button>
          <button class="hd-second" data-do="refresh" data-tip="Check for new results">Refresh</button>
          <button class="hd-clear" data-do="clear-picks" id="clearPicks">Clear picks</button>
          <div class="bar hd-bar" id="bar"></div>
        </header>
        <section class="page" id="page" aria-live="off"></section>
      </main>
      <aside class="rail"><section class="panel" id="tracker"></section><section class="panel" id="feed"></section></aside>
    </div>
    <section class="layer" id="fightLayer" hidden></section><section class="layer" id="playerLayer" hidden></section><section class="layer" id="searchLayer" hidden></section><section class="layer" id="optionsLayer" hidden></section>
    <div class="tip" id="tip" role="tooltip" hidden></div><div class="toasts" id="toasts" aria-live="polite"></div>`;

  /* ---------- small pieces ---------- */
  const put = (node, html) => { if (node.lastHtml !== html) { node.lastHtml = html; node.innerHTML = html; } };
  const save = (key) => A.save(key, state[key]);
  const empty = (text) => `<p class="empty">${text}</p>`;
  const SHADE = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 116"><g fill="#fff" fill-opacity=".34"><circle cx="80" cy="46" r="27"/><path d="M26 116c4-27 28-37 54-37s50 10 54 37z"/></g></svg>');
  const face = (id, extra = "", width = 160) => `<img class="face ${extra}" src="${U.photo(id, width)}" alt="" loading="lazy" data-face>`;
  const body = (id, side) => `<img class="standing" src="${U.body(id, side)}" alt="" data-body="${id}">`;
  const flag = (side) => (side.flag ? `<img class="flag-pic" src="${esc(side.flag)}" alt="${esc(side.country)}" title="${esc(side.country)}" loading="lazy" data-flag>` : "");
  document.addEventListener("error", (event) => {
    const image = event.target; if (!image.matches) return;
    if (image.dataset.body) { const id = image.dataset.body; delete image.dataset.body; image.dataset.face = ""; image.classList.add("is-head"); image.src = U.photo(id, 400); }
    else if (image.dataset.face !== undefined) { delete image.dataset.face; image.classList.add("is-shade"); image.src = SHADE; }
    else if (image.dataset.flag !== undefined) image.remove();
  }, true);
  const toast = (text) => { const one = document.createElement("p"); one.textContent = text; $("#toasts").append(one); setTimeout(() => one.remove(), 4500); };
  const date = (when, options) => new Date(when).toLocaleDateString("en-US", options);
  const long = (when) => date(when, { weekday: "long", month: "long", day: "numeric", ...(new Date(when).getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) });
  const short = (when) => date(when, { weekday: "short", month: "short", day: "numeric" });
  const shortYear = (when) => date(when, { month: "short", day: "numeric", year: "numeric" });
  const zone = new Intl.DateTimeFormat("en-US", { timeZoneName: "short" }).formatToParts(new Date()).find((p) => p.type === "timeZoneName")?.value || "";
  const time = (when) => A.timeLabel(when);
  const localDay = (when) => { const d = new Date(when); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const until = (when) => { const days = A.dayNumber(localDay(when)) - A.dayNumber(localDay(Date.now())), minutes = Math.round((new Date(when) - Date.now()) / 60000); return minutes < 1 ? "Starting now" : minutes < 60 ? `In ${minutes} minute${minutes === 1 ? "" : "s"}` : days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`; };
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const CORNERS = { red: A.palette("", "c41e2c", "ffc2c2"), blue: A.palette("", "1c5fc2", "b9d6ff") };
  const vars = (c) => `--team-text:${c.text};--team-fill:${c.fill};--team-deep:${c.deep};--team-trim:${c.trim}`;
  const corner = (side) => vars(CORNERS[side]);
  /** Away from a fight, a fighter wears the color of the country they fight for. */
  const country = (id, color) => { const from = state.data?.log.fighters[id], c = from?.[1] === "Brazil" ? "#009b3a" : color || from?.[6] || "#4b5563"; return vars(A.palette("", c.replace("#", ""), "f2d680")); };
  const nameOf = (id) => state.data.log.fighters[id]?.[0] || state.data.calendar.flatMap((e) => e.who).find((w) => w[0] === String(id))?.[1] || "";
  const winnerOf = (fight) => fight.sides.find((s) => s.winner);
  const when = (fight) => (fight.state === "pre" ? (new Date(fight.start) - Date.now() < 864e5 ? time(fight.start) : `${short(fight.start)}`) : fight.state === "in" ? `Live, round ${fight.period || 1}${/\d:\d/.test(fight.clock) ? ` ${fight.clock}` : ""}` : fight.state === "off" ? "Cancelled" : "Final");
  const pill = (kind, text) => `<b class="when is-${kind === "off" ? "post" : kind}">${esc(text)}</b>`;
  const ending = (fight) => (fight.method ? `${U.methodName(fight.method)}${fight.detail ? ` (${fight.detail.toLowerCase()})` : ""}` : fight.methodText);
  const spoken = (fight) => ending(fight).replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
  const endingTime = (fight) => (U.kindOf(fight.method) === "J" ? `${fight.period} rounds` : `Round ${fight.period}, ${fight.clock}`);
  const odds = (n) => (n > 0 ? `+${n}` : String(n));
  const isNumber = (name) => /^UFC \d+/.test(name);
  const headline = (name) => name.replace(/^UFC Fight Night: /, "");

  /* ---------- emoji beside a name, each with its reason ---------- */
  const KEY = [["👑", "Champion", "holds the title in their weight class"], ["🔥", "Hot", "three or more UFC wins in a row"], ["❄️", "Cold", "two or more UFC losses in a row"], ["🥊", "Knockout threat", "at least three UFC knockouts, and half of their UFC wins or more"], ["🐍", "Submission threat", "at least three UFC submissions, and 40% of their UFC wins or more"], ["🧱", "Hard to finish", "eight or more UFC fights and never stopped in one"], ["🩹", "Long layoff", "more than 14 months since the last UFC fight"]];
  function badges(id, { layoff = false } = {}) {
    const s = state.data.world.get(id), run = U.streak(s), wins = A.sum(s.wins), rank = state.rankings?.best.get(String(id)), out = [], title = rank?.find((r) => !r.place);
    if (title) out.push(["👑", "Champion", title.cls]);
    if (run >= 3) out.push(["🔥", "Hot", `${run} UFC wins in a row`]); if (run <= -2) out.push(["❄️", "Cold", `${-run} UFC losses in a row`]);
    if (s.wins[0] >= 3 && s.wins[0] / wins >= 0.5) out.push(["🥊", "Knockout threat", `${s.wins[0]} of ${wins} UFC wins by knockout`]);
    if (s.wins[1] >= 3 && s.wins[1] / wins >= 0.4) out.push(["🐍", "Submission threat", `${s.wins[1]} of ${wins} UFC wins by submission`]);
    if (s.n >= 8 && !s.losses[0] && !s.losses[1]) out.push(["🧱", "Hard to finish", `never stopped in ${s.n} UFC fights`]);
    const now = new Date(), gap = s.last ? now.getFullYear() + now.getMonth() / 12 - s.last : 0; if (layoff && gap > 14 / 12) out.push(["🩹", "Long layoff", `${Math.round(gap * 12)} months since the last UFC fight`]);
    return out.length ? `<span class="badges">${out.map(([mark, name, why]) => `<span class="badge" role="img" data-tip="${esc(`${name}: ${why}`)}" aria-label="${esc(`${name}: ${why}`)}">${mark}</span>`).join("")}</span>` : "";
  }
  /** "Champion" or "#4". Rankings are today's, so old cards don't show them. */
  const rankText = (id, cls, fight) => { if (fight && fight.state === "post" && Date.now() - new Date(fight.start) > 45 * 864e5) return ""; const r = U.rankOf(state.rankings, id, cls); return r ? (r.place ? `#${r.place}${cls && r.cls !== cls ? ` ${r.cls.replace("Women's ", "")}` : ""}` : "Champion") : ""; };
  const forecast = (fight) => (fight.forecast ||= U.forecast(state.data, fight));

  /* ---------- sound ---------- */
  let audio;
  function bell(times = 1) {
    if (state.options.muted || !state.options.volume) return;
    try {
      audio ||= new AudioContext(); audio.resume(); const level = (state.options.volume / 100) * 0.2;
      for (let i = 0; i < times; i++) for (const [pitch, loud] of [[740, 1], [1480, 0.5], [2210, 0.25]]) { const at = audio.currentTime + i * 0.32, tone = audio.createOscillator(), gain = audio.createGain(); tone.frequency.value = pitch; gain.gain.setValueAtTime(level * loud, at); gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.1); tone.connect(gain).connect(audio.destination); tone.start(at); tone.stop(at + 1.15); }
    } catch { /* no sound here */ }
  }

  /* ---------- loading ---------- */
  const events = () => state.events ||= [...new Map([...state.data.log.events.map((e) => [e[0], { id: e[0], start: `${e[1]}Z`, name: e[2], city: e[3], done: true }]), ...state.data.calendar.map((e) => [e.id, e])]).values()].sort((a, b) => a.start.localeCompare(b.start));
  const nextUp = () => events().find((e) => e.live) || events().find((e) => !e.done && new Date(e.start) > Date.now() - 9 * 3600e3) || events().at(-1);
  const upcoming = () => state.data.calendar.filter((e) => !e.done && new Date(e.start) > Date.now() - 9 * 3600e3);
  async function start() {
    draw();
    try { state.data = await U.load(); } catch (error) { console.warn(error); state.error = "The fight log didn't load."; return draw(); }
    const ask = new URLSearchParams(location.search), wanted = events().find((e) => e.id === ask.get("event"));
    if (PAGES.some(([id]) => id === ask.get("page"))) state.page = ask.get("page");
    U.loadRankings(state.data).then((r) => { state.rankings = r; draw(); drawOpen(); }, () => { state.rankings = { list: [], best: new Map(), failed: true }; draw(); });
    await openEvent((wanted || nextUp()).id, { fight: ask.get("fight") });
    loadFeed();
  }
  async function openEvent(id, { fight } = {}) {
    const turn = ++state.turn; state.loading = "Loading the fight card…"; state.error = ""; if (state.event?.id !== String(id)) state.event = null; draw();
    try { const event = await U.loadEvent(id, 15_000); if (turn !== state.turn) return; settle(event); state.loading = ""; if (fight && event.fights.some((f) => f.id === fight)) openFight(fight); loadFeed(); }
    catch (error) { if (turn !== state.turn) return; console.warn(error); state.loading = ""; state.error = "ESPN didn't answer. Check the connection and press Refresh."; }
    address(); draw();
  }
  /** Take in a fresh copy of the event, and announce what finished since the last one. */
  function settle(event) {
    const old = state.event?.id === event.id ? state.event : null; state.event = event;
    if (old) for (const f of event.fights) { const was = old.fights.find((x) => x.id === f.id), w = winnerOf(f); if (was && was.state !== "post" && f.state === "post") { toast(w ? `${w.name} wins by ${spoken(f)}` : `${f.sides[0].last} vs. ${f.sides[1].last}: ${spoken(f)}`); bell(U.kindOf(f.method) === "J" ? 1 : 3); } else if (was?.state === "pre" && f.state === "in") toast(`${f.sides[0].name} vs. ${f.sides[1].name} is starting`); }
    if (event.state === "post" && U.addResults(state.data, event)) { state.events = null; const one = state.data.calendar.find((e) => e.id === event.id); if (one) one.done = true, one.live = false; }
    gradePicks(event);
  }
  async function loadFeed() {
    if (!state.data) return;
    const event = state.event, showable = event?.fights.some((f) => f.state === "post");
    if (showable) { state.feedEvent = event; return drawRail(); }
    const last = events().filter((e) => e.done).at(-1); if (!last || state.feedEvent?.id === last.id) return drawRail();
    try { state.feedEvent = await U.loadEvent(last.id, 600_000); gradePicks(state.feedEvent); } catch { /* the feed stays empty */ }
    drawRail();
  }
  async function refresh(loud) {
    if (!state.data || !state.event) return start();
    try { const event = await U.loadEvent(state.event.id, 1000); if (event.id !== state.event.id) return; settle(event); loadFeed(); draw(); drawOpen(); if (loud) toast("Up to date"); } catch { if (loud) toast("ESPN didn't answer."); }
  }
  let ticks = 0;
  setInterval(() => {
    tickClocks(); ticks++; const e = state.event; if (!e || document.hidden || e.state === "post") return;
    const near = e.state === "in" || Math.abs(new Date(e.start) - Date.now()) < 20 * 60e3 || (e.state === "pre" && new Date(e.start) < Date.now());
    if (ticks % (near ? 20 : 600) === 0) refresh();
  }, 1000);

  /* ---------- picks ---------- */
  function pick(id, which) {
    const fight = state.event?.fights.find((f) => f.id === id); if (!fight) return;
    if (fight.state !== "pre") return toast(fight.state === "off" ? "This fight is off." : "Picks lock when the fight starts.");
    if (state.picks[id]?.side === which) delete state.picks[id];
    else state.picks[id] = { side: which, event: state.event.id, title: state.event.name, day: fight.start, red: fight.sides[0].name, blue: fight.sides[1].name, chance: which === "red" ? forecast(fight).red : 1 - forecast(fight).red };
    save("picks"); draw(); drawOpen();
  }
  function gradePicks(event) { let changed = false; for (const f of event.fights) { const p = state.picks[f.id]; if (p && f.state === "post" && p.hit === undefined) { const w = winnerOf(f); p.hit = w ? w.corner === p.side : null; changed = true; } } if (changed) save("picks"); }

  /* ---------- drawing ---------- */
  function draw() {
    const e = state.event, order = state.sort === "main" ? "Main first" : "In order";
    for (const tab of $$(".hd-tabs button")) { tab.setAttribute("aria-selected", tab.dataset.page === state.page); tab.classList.toggle("active", tab.dataset.page === state.page); }
    $("#sortButton").textContent = order; $("#sortButton").hidden = state.page !== "card" && state.page !== "forecasts";
    if (e && document.activeElement !== $("#day")) $("#day").value = localDay(e.start);
    const mine = e ? e.fights.filter((f) => state.picks[f.id] && f.state === "pre").length : 0; $("#clearPicks").disabled = !mine;
    put($("#summary"), e ? `<b>${esc(e.name)}</b> ${e.fights.length} fights${mine ? `, ${mine} picked` : ""}` : "");
    put($("#bar"), barHtml());
    const page = $("#page"); page.dataset.page = state.page;
    if (!state.data) put(page, empty(state.error || state.loading)); else put(page, { card: cardPage, schedule: schedulePage, results: resultsPage, rankings: rankingsPage, leaders: leadersPage, forecasts: forecastsPage }[state.page]());
    tickClocks(); drawRail();
  }
  const option = (value, name, now) => `<option value="${esc(value)}" ${value === now ? "selected" : ""}>${esc(name)}</option>`;
  const DIVISIONS = ["Heavyweight", "Light Heavyweight", "Middleweight", "Welterweight", "Lightweight", "Featherweight", "Bantamweight", "Flyweight", "Women's Bantamweight", "Women's Flyweight", "Women's Strawweight"];
  function barHtml() {
    if (!state.data) return "";
    const years = [...new Set(events().filter((e) => e.done).map((e) => e.start.slice(0, 4)))].reverse();
    if (state.page === "results") return `<label>Year <select data-set="year">${years.map((y) => option(y, y, state.year || years[0])).join("")}</select></label>`;
    if (state.page === "leaders") return `<label>When <select data-set="range">${option("12", "Last 12 months", state.leaders.range)}${years.map((y) => option(y, y, state.leaders.range)).join("")}${option("all", "Since 2014", state.leaders.range)}</select></label><label>Weight class <select data-set="cls">${option("", "All", state.leaders.cls)}${DIVISIONS.map((d) => option(d, d, state.leaders.cls)).join("")}</select></label>`;
    return "";
  }

  /* ---------- fight card ---------- */
  function cardPage() {
    const e = state.event; if (!e) return empty(state.error || state.loading); if (!e.fights.length) return empty(`The fights for ${esc(e.name)} haven't been announced.`);
    const spot = e.fights.find((f) => f.state === "in") || e.main, after = state.sort === "main", next = e.state === "in" && !e.fights.some((f) => f.state === "in") ? [...e.fights].reverse().find((f) => f.state === "pre") : null;
    const parts = after ? e.segments : [...e.segments].reverse();
    return `${hero(e, next || spot, Boolean(next))}<div class="bouts">${parts.map((part) => `<h3 class="part"><b>${esc(part.name)}</b>${e.state === "post" ? "" : ` ${time(part.start)}`}</h3>` + (after ? part.fights : [...part.fights].reverse()).filter((f) => f.id !== (next || spot).id || e.fights.length === 1).map((f) => boutHtml(f)).join("")).join("")}</div>`;
  }
  function hero(e, f, isNext) {
    const [r, b] = f.sides, win = winnerOf(f), w = forecast(f), pre = e.state === "pre", side = (s, chance) => {
      const rank = rankText(s.id, f.cls, f), chosen = state.picks[f.id]?.side === s.corner;
      return `<div class="hero-side ${s.corner} ${win && win !== s ? "is-beaten" : ""}" style="${corner(s.corner)}">${body(s.id, s.corner === "red" ? "left" : "right")}<div class="hero-name"><button class="link" data-do="fighter" data-id="${s.id}">${esc(s.name)}</button><p>${flag(s)}<span>${esc(s.record)}</span>${rank ? `<b class="rank">${esc(rank)}</b>` : ""}${badges(s.id)}</p>${f.state === "pre" ? `<button class="pick ${chosen ? "is-on" : ""}" data-do="pick" data-id="${f.id}" data-side="${s.corner}" aria-pressed="${chosen}">${chosen ? "Your pick" : "Pick"} <b>${pct(chance)}</b></button>` : win === s ? '<b class="won">Winner</b>' : ""}</div></div>`;
    };
    const rows = [...e.segments].reverse().map((part) => `<li><span>${esc(part.name)}</span><b>${time(part.start)}</b></li>`).join("");
    const middle = f.state === "post" ? `<p class="hero-result">${win ? `${esc(win.name)} won` : esc(ending(f))}</p><p>${win ? `${esc(ending(f))}. ` : ""}${esc(endingTime(f))}</p>` : f.state === "in" ? `<p class="hero-result">Round ${f.period || 1} of ${f.rounds}</p><p>${/\d:\d/.test(f.clock) ? esc(f.clock) : "Under way"}</p>` : pre ? `<div class="countdown" data-count="${esc(e.start)}"></div><p class="soft">until the first fight</p>` : '<p class="hero-result">Up next</p>';
    return `<section class="hero state-${e.state}" data-fight="${f.id}">${side(r, w.red)}<div class="hero-middle">
      <p class="hero-when">${e.state === "pre" ? pill("pre", `Upcoming, ${until(e.start).toLowerCase()}`) : e.state === "in" ? pill("in", f.state === "in" ? "Live now" : "Event is live") : pill("post", "Finished")}</p>
      <h2>${esc(e.name)}</h2><p class="hero-day">${esc(long(e.start))}</p>${middle}
      ${e.state === "post" ? "" : `<ul class="hero-times" data-tip="Your time, ${esc(zone)}">${rows}</ul>`}
      <p class="soft">${esc([e.venue, e.city].filter(Boolean).join(", "))}${e.tv ? `${e.venue || e.city ? ". " : ""}${e.state === "post" ? "Shown" : "Watch"} on <b>${esc(e.tv)}</b>` : ""}</p>
      <p class="hero-foot"><span>${isNext ? "Next fight" : f.main ? "Main event" : esc(f.segmentName)}${f.title ? ", title fight" : ""}</span><span>${esc(f.cls)}</span><span>${f.rounds} rounds</span><button class="chip" data-do="open-fight" data-id="${f.id}">Full matchup</button></p></div>${side(b, 1 - w.red)}</section>`;
  }
  function boutHtml(f) {
    const w = forecast(f), win = winnerOf(f), row = (s, chance) => {
      const chosen = state.picks[f.id]?.side === s.corner, rank = rankText(s.id, f.cls, f), hit = chosen && f.state === "post" ? (win ? (win === s ? "is-hit" : "is-miss") : "") : "";
      const right = f.state === "pre" || f.state === "off" ? `<span class="score" data-tip="Chance of winning, from the forecast"><b>${Math.round(chance * 100)}<i>%</i></b>${state.options.odds && s.odds ? `<small>${odds(s.odds)}</small>` : ""}</span>` : f.state === "post" ? `<span class="score is-text">${win === s ? "Won" : win ? "Lost" : f.method === "N" ? "No contest" : "Draw"}</span>` : `<span class="score" data-tip="Significant strikes landed"><b>${s.line ? s.line[1] : 0}</b><small>strikes</small></span>`;
      return `<div class="corner row ${s.corner} ${chosen ? "is-picked" : ""} ${hit} ${win && win !== s ? "is-loser" : ""}" style="${corner(s.corner)}" data-do="pick" data-id="${f.id}" data-side="${s.corner}" role="button" tabindex="0" aria-pressed="${chosen}" aria-label="Pick ${esc(s.name)}">${face(s.id)}<div class="name"><b>${esc(s.name)}</b><small>${flag(s)}${esc(s.record)}${rank ? `<em>${esc(rank)}</em>` : ""}${badges(s.id)}</small></div>${right}</div>`;
    };
    const text = f.state === "post" ? `${ending(f)}${U.kindOf(f.method) === "J" ? "" : `, R${f.period} ${f.clock}`}` : f.cls;
    return `<article class="bout game state-${f.state}" data-fight="${f.id}" data-part="${esc(f.segmentName)}">${row(f.sides[0], w.red)}<button class="bout-strip" data-do="open-fight" data-id="${f.id}" data-tip="Open the matchup">${pill(f.state, when(f))}<span>${esc(text)}</span>${f.title ? '<b class="tag hot">Title</b>' : /Co-Main/.test(f.note) ? '<b class="tag">Co-main</b>' : ""}<small>${f.state === "post" ? esc(f.cls) : `${f.rounds} rounds`}</small></button>${row(f.sides[1], 1 - w.red)}</article>`;
  }
  function tickClocks() {
    for (const node of $$("[data-count]")) { const left = Math.max(0, Math.floor((new Date(node.dataset.count) - Date.now()) / 1000)), parts = [[Math.floor(left / 86400), "days"], [Math.floor(left / 3600) % 24, "hours"], [Math.floor(left / 60) % 60, "min"], [left % 60, "sec"]]; if (node.children.length !== 4) node.innerHTML = parts.map(([, n]) => `<span><b></b><small>${n}</small></span>`).join(""); parts.forEach(([n], i) => { const b = node.children[i].firstChild, t = String(n).padStart(i ? 2 : 1, "0"); if (b.textContent !== t) b.textContent = t; }); }
  }

  /* ---------- schedule ---------- */
  function schedulePage() {
    const list = upcoming(); if (!list.length) return empty(state.data.fresh ? "No events are on the calendar yet." : "ESPN's calendar didn't load. Press Refresh to try again.");
    const now = nextUp();
    return `<div class="events">${list.map((e) => { const [r, b] = e.sides, named = r && !/TBA|TBD/i.test(r.name + b.name), side = (s, c) => `<span class="event-side" style="${corner(c)}">${face(s.id)}<b>${esc(s.name)}</b><small>${flag(s)}${esc(s.record)}</small></span>`;
      return `<article class="event ${e.id === now.id ? "is-next" : ""}"><button data-do="event" data-id="${e.id}"><header><span class="day"><small>${date(e.start, { month: "short" })}</small><b>${new Date(e.start).getDate()}</b><small>${date(e.start, { weekday: "short" })}</small></span><span class="event-title">${pill(e.live ? "in" : "pre", e.live ? "Live now" : until(e.start))}<strong>${esc(isNumber(e.name) ? e.name : headline(e.name))}</strong><small>${isNumber(e.name) ? "Numbered event" : "Fight Night"}${e.cls ? `, ${esc(e.cls.toLowerCase())}` : ""}</small></span></header>${named ? `<div class="event-sides">${side(r, "red")}<i>vs</i>${side(b, "blue")}</div>` : '<p class="soft">Main event to be announced</p>'}<footer><span><b>${time(e.start)}</b> first fight${e.mainStart && e.mainStart !== e.start ? `, <b>${time(e.mainStart)}</b> main card` : ""}</span><span>${esc([e.venue, e.city].filter(Boolean).join(", "))}</span><span>${e.tv ? `<b>${esc(e.tv)}</b>, ` : ""}${e.fights} fight${e.fights === 1 ? "" : "s"} so far</span></footer></button></article>`; }).join("")}</div>`;
  }

  /* ---------- results ---------- */
  function resultsPage() {
    const done = events().filter((e) => e.done), year = state.year || done.at(-1).start.slice(0, 4), log = state.data.log, at = new Map(log.events.map((e, i) => [e[0], i])), by = new Map(); for (const f of log.fights) { if (!by.has(f[0])) by.set(f[0], []); by.get(f[0]).push(f); }
    return `<div class="table-wrap"><table class="teams results-table"><thead><tr><th>Event</th><th>Date</th><th>Main event</th><th>How it ended</th><th>Finishes</th></tr></thead><tbody>${done.filter((e) => e.start.startsWith(year)).reverse().map((e) => { const list = by.get(at.get(e.id)) || [], m = list.find((f) => f[9] & 1) || list[0]; if (!m) return ""; const [w, l] = m[3] === 2 ? [m[2], m[1]] : [m[1], m[2]];
      return `<tr style="${country(w)}"><th><button data-do="event" data-id="${e.id}">${face(w)}<b>${esc(headline(e.name).replace(/:.*/, ""))}</b></button></th><td>${date(e.start, { month: "short", day: "numeric" })}</td><td class="left"><b>${esc(nameOf(w))}</b> ${m[3] ? "beat" : "vs."} ${esc(nameOf(l))}</td><td class="left">${esc(U.methodName(m[4]))}${U.kindOf(m[4]) === "J" ? "" : `, round ${m[6]} ${clock(m[7])}`}</td><td>${list.filter((f) => "KS".includes(f[4]) && f[4]).length} of ${list.length}</td></tr>`; }).join("")}</tbody></table></div>`;
  }

  /* ---------- rankings ---------- */
  function rankingsPage() {
    const R = state.rankings; if (!R) return empty("Loading the rankings…"); if (!R.list.length) return empty("The rankings didn't load. Press Refresh to try again.");
    const order = ["Men's pound for pound", "Women's pound for pound", ...DIVISIONS], list = order.map((n) => R.list.find((g) => g.name.toLowerCase() === n.toLowerCase())).filter(Boolean), next = nextFights();
    return `<div class="boards ranks-list">${list.map((g) => `<section class="board" data-group="${/pound/.test(g.name) ? "Pound for pound" : /Women/.test(g.name) ? "Women" : "Men"}"><header><b>${esc(g.name)}</b><span data-tip="Official UFC media rankings, as kept on Wikipedia">${esc(g.date.replace(/, \d+$/, "").replace(/^(\w{3})\w*/, "$1"))}</span></header>${g.rows.map((r, i) => { const s = r.id && state.data.log.fighters[r.id], on = next.get(r.id); return `<button class="leader ${i ? "" : "is-first"}" style="${country(r.id)}" ${r.id ? `data-do="fighter" data-id="${r.id}"` : "disabled"}><i>${r.place || "C"}</i>${face(r.id || 0)}<span><b>${esc(r.name)}</b><small>${esc(s ? s[7].replace(/-0$/, "") : "")}${on ? `${s ? ", " : ""}fights ${date(on.start, { month: "short", day: "numeric" })}` : ""}</small></span>${r.move === "new" ? '<em class="move">New</em>' : r.move ? `<em class="move ${r.move > 0 ? "is-hit" : "is-miss"}" data-tip="Places moved since the last rankings">${r.move > 0 ? "▴" : "▾"}${Math.abs(r.move)}</em>` : ""}</button>`; }).join("")}</section>`).join("")}</div>`;
  }
  /** id -> {event, start, other} for everyone with a fight coming up */
  function nextFights() { const map = new Map(); for (const e of upcoming()) for (const [id, , other, at] of e.who) if (!map.has(id)) map.set(id, { event: e, start: at, other }); return map; }

  /* ---------- leaders ---------- */
  function leadersPage() {
    const { range, cls } = state.leaders, log = state.data.log, floor = range === "12" ? new Date(Date.now() - 365 * 864e5).toISOString() : range === "all" ? "" : range, list = log.fights.filter((f) => { const d = log.events[f[0]][1]; return (range === "12" || range === "all" ? d >= floor : d.startsWith(range)) && (!cls || f[8] === cls); });
    const sum = new Map(), at = (id) => { if (!sum.has(id)) sum.set(id, { id, n: 0, w: 0, ko: 0, sub: 0, kd: 0, hit: 0, tried: 0, td: 0, hold: 0 }); return sum.get(id); }, quick = { K: [], S: [] };
    for (const f of list) { for (const [id, mine, won] of [[f[1], f[10], f[3] === 1], [f[2], f[11], f[3] === 2]]) { const s = at(id); s.n++; if (won) { s.w++; if (f[4] === "K") s.ko++; if (f[4] === "S") s.sub++; } if (mine) { s.kd += mine[0]; s.hit += mine[1]; s.tried += mine[2]; s.td += mine[3]; s.hold += mine[5]; } } if (quick[f[4]] && f[3]) quick[f[4]].push({ id: f[f[3]], other: f[3 - f[3]], t: (f[6] - 1) * 300 + f[7], event: log.events[f[0]] }); }
    const all = [...sum.values()], row = (one, value, text, i) => `<button class="leader ${i ? "" : "is-first"}" style="${country(one.id)}" data-do="fighter" data-id="${one.id}"><i>${i + 1}</i>${face(one.id)}<span><b>${esc(nameOf(one.id))}</b><small>${esc(text)}</small></span><strong>${value}</strong></button>`;
    const board = (group, name, note, rows) => (rows.length ? `<section class="board" data-group="${group}"><header><b>${name}</b><span>${note}</span></header>${rows.join("")}</section>` : "");
    const top = (group, name, note, key, show = (v) => v, text = (s) => `${s.n} fight${s.n === 1 ? "" : "s"}`) => board(group, name, note, all.filter((s) => s[key] > 0).sort((a, b) => b[key] - a[key] || a.n - b.n).slice(0, 6).map((s, i) => row(s, show(s[key]), text(s), i)));
    const speed = (kind, name) => board("Finishes", name, "time of the finish", quick[kind].sort((a, b) => a.t - b.t).slice(0, 6).map((q, i) => row(q, clock(q.t), `beat ${nameOf(q.other)}`, i)));
    const active = [...state.data.world.people].filter(([id, s]) => s.last > new Date().getFullYear() + new Date().getMonth() / 12 - 1.6 && (!cls || s.fights.at(-1)?.[8] === cls)), runs = active.map(([id, s]) => ({ id, run: U.streak(s), s })).filter((x) => x.run > 1).sort((a, b) => b.run - a.run).slice(0, 6), rated = active.filter(([, s]) => s.n >= 4).sort((a, b) => b[1].rating - a[1].rating).slice(0, 6);
    return `<div class="boards">${top("Winning", "Wins", "in the UFC", "w")}${board("Winning", "Win streaks", "active now", runs.map((x, i) => row(x, x.run, `last beat ${nameOf(x.s.fights.at(-1)[1] === Number(x.id) ? x.s.fights.at(-1)[2] : x.s.fights.at(-1)[1])}`, i)))}${board("Winning", "Highest rated", "forecast rating today", rated.map(([id, s], i) => row({ id }, Math.round(s.rating), `${A.sum(s.wins)}-${A.sum(s.losses)} since 2014`, i)))}${top("Finishes", "Knockouts", "wins by KO/TKO", "ko")}${top("Finishes", "Submissions", "wins by submission", "sub")}${speed("K", "Fastest knockouts")}${speed("S", "Fastest submissions")}${top("Striking and grappling", "Knockdowns", "scored", "kd")}${top("Striking and grappling", "Strikes landed", "significant", "hit", (v) => v, (s) => `${pct(s.hit / s.tried)} accuracy, ${s.n} fight${s.n === 1 ? "" : "s"}`)}${top("Striking and grappling", "Takedowns", "landed", "td")}${top("Striking and grappling", "Control time", "minutes on top", "hold", clock)}</div>`;
  }

  /* ---------- forecasts ---------- */
  const likely = (fight) => { const w = forecast(fight), red = w.red >= 0.5, side = fight.sides[red ? 0 : 1], ends = w.ends[red ? 0 : 1], i = ends.indexOf(Math.max(...ends)); return { side, chance: red ? w.red : 1 - w.red, how: ["by knockout", "by submission", "on the scorecards"][i], ends }; };
  const split = (fight) => { const w = forecast(fight), both = [0, 1, 2].map((i) => w.red * w.ends[0][i] + (1 - w.red) * w.ends[1][i]); return `<div class="ends" role="img" aria-label="Knockout ${pct(both[0])}, submission ${pct(both[1])}, decision ${pct(both[2])}">${[["KO/TKO", 0], ["Submission", 1], ["Decision", 2]].map(([n, i]) => `<span class="end-${i}" style="flex:${Math.max(0.27, both[i])}"><b>${pct(both[i])}</b><small>${n}</small></span>`).join("")}</div>`; };
  const bar = (fight) => { const w = forecast(fight); return `<div class="chance-bar" style="--red:${(w.red * 100).toFixed(1)}%"><span>${pct(w.red)}</span><span>${pct(1 - w.red)}</span></div>`; };
  function forecastsPage() {
    const e = state.event; if (!e) return empty(state.error || state.loading);
    const list = state.sort === "main" ? e.fights : [...e.segments].reverse().flatMap((p) => [...p.fights].reverse()), T = state.data.world.test;
    return `<div class="forecasts">${list.map((f) => { const l = likely(f), m = U.market(f), w = forecast(f), win = winnerOf(f), apart = m !== null && (m > 0.5) !== (w.red > 0.5);
      return `<article class="forecast" data-part="${esc(f.segmentName)}"><header>${pill(f.state, when(f))}<span>${esc(f.cls)}</span><button data-do="open-fight" data-id="${f.id}">Details</button></header><div class="forecast-names">${f.sides.map((s) => `<span class="${s.corner}" style="${corner(s.corner)}">${face(s.id)}<b>${esc(s.name)}</b></span>`).join("")}</div>${bar(f)}<p><b>${esc(l.side.name)}</b> most likely ${l.how}.${win ? (win === l.side ? ' <b class="is-hit">Right.</b>' : ` <b class="is-miss">Wrong, ${esc(win.last)} won.</b>`) : ""}</p>${split(f)}<footer>${Math.min(...w.n) < 2 ? "Little UFC history, so treat this one loosely." : m === null ? "No betting line yet." : apart ? `The betting line leans the other way: ${esc(f.sides[m > 0.5 ? 0 : 1].name)} ${pct(Math.max(m, 1 - m))}.` : `The betting line agrees: ${pct(Math.max(m, 1 - m))}.`}</footer></article>`; }).join("")}
      <section class="forecast model" id="modelRecord" data-part="How good is this?"><header><b>How good is this?</b></header><p>Since the start of 2025 it called <b>${T.right} of ${T.all}</b> UFC fights, or <b>${pct(T.right / T.all)}</b>. It was built only on earlier fights.</p><table class="stat-table"><thead><tr><th>How sure it was</th><th>Fights</th><th>Right</th></tr></thead><tbody>${T.bands.map((b, i) => `<tr><th>${Math.round(b.low * 100)}${i < 3 ? `–${Math.round(b.low * 100) + 9}%` : "% or more"}</th><td>${b.all}</td><td>${pct(b.right / b.all)}</td></tr>`).join("")}</tbody></table><footer>Uses each fighter's results, age, reach, striking, takedowns and time off.</footer></section></div>`;
  }

  /* ---------- side panels ---------- */
  function highlights(event) {
    return event.fights.filter((f) => f.state === "post").map((f) => {
      const win = winnerOf(f), kind = U.kindOf(f.method), w = forecast(f), took = (f.period - 1) * 300 + (Number(f.clock.split(":")[0]) * 60 + Number(f.clock.split(":")[1]) || 0), total = A.sum(f.sides, (s) => (s.line ? s.line[1] : 0)), downs = A.sum(f.sides, (s) => (s.line ? s.line[0] : 0)), chance = win ? (win.corner === "red" ? w.red : 1 - w.red) : 1, beaten = win && f.sides.find((s) => s !== win);
      const late = kind && kind !== "J" && f.period >= f.rounds, back = win && beaten.line && win.line && beaten.line[1] + beaten.line[0] * 20 > win.line[1] + win.line[0] * 20 + 12 && kind !== "J";
      const parts = { Result: kind === "K" ? 420 : kind === "S" ? 400 : f.method === "P" ? 250 : win ? 160 : 90 };
      if (kind && kind !== "J") parts.Speed = Math.round(Math.max(0, 200 - took * 0.3)); if (downs) parts.Knockdowns = Math.min(150, downs * 50); if (win && chance < 0.45) parts.Upset = Math.round((0.5 - chance) * 500); if (back) parts.Comeback = 120; if (late) parts["Last-round finish"] = 80; if (f.title) parts["Title fight"] = 120; else if (f.main) parts["Main event"] = 60; if (total > 150) parts.Action = Math.round(Math.min(180, (total - 150) * 0.9));
      const points = Math.min(1000, A.sum(Object.values(parts))), tags = [win && chance < 0.45 && "Upset", took < 60 && kind && kind !== "J" && "Under a minute", back && "Comeback", late && "Last round", f.title && "Title fight", downs >= 3 && `${downs} knockdowns`, total > 250 && `${total} strikes`].filter(Boolean);
      return { f, win, beaten, kind, points, parts, tags, title: !win ? `${f.sides[0].last} vs. ${f.sides[1].last}` : win.name, how: ending(f) };
    });
  }
  const grade = (p) => (p >= 800 ? "A+" : p >= 680 ? "A" : p >= 570 ? "A-" : p >= 480 ? "B+" : p >= 400 ? "B" : p >= 320 ? "B-" : p >= 240 ? "C+" : "C");
  function drawRail() {
    const R = state.rail; if (!state.data) { put($("#tracker"), "<header><strong>Tracker</strong></header>"); put($("#feed"), "<header><strong>Highlights</strong></header>"); return; }
    const graded = Object.values(state.picks).filter((p) => p.hit === true || p.hit === false), wins = graded.filter((p) => p.hit).length;
    put($("#tracker"), `<header><strong>Tracker</strong></header><div class="panel-tabs"><button data-do="rail-tab" data-tab="tracker" aria-selected="${R.tab === "tracker"}">Fighters</button><button data-do="rail-tab" data-tab="picks" aria-selected="${R.tab === "picks"}">Picks ${wins}-${graded.length - wins}</button>${R.tab === "tracker" && state.tracked.length ? '<button class="clear" data-do="clear-tracker">Clear all</button>' : ""}</div><div class="panel-list">${R.tab === "picks" ? picksHtml() : trackerHtml()}</div>`);
    const event = state.feedEvent, list = event ? highlights(event).filter((h) => !R.kind || (R.kind === "U" ? h.parts.Upset : h.kind === R.kind)) : []; if (R.sort === "best") list.sort((a, b) => b.points - a.points);
    put($("#feed"), `<header><strong>Highlights</strong><div class="panel-tools"><button data-do="feed-sort">${R.sort === "best" ? "Best first" : "Latest first"}</button><button data-do="mute" aria-pressed="${!state.options.muted}">Sound ${state.options.muted ? "off" : "on"}</button></div></header><div class="panel-tabs is-kinds">${[["", "All"], ["K", "Knockouts"], ["S", "Submissions"], ["U", "Upsets"]].map(([v, n]) => `<button data-do="feed-kind" data-kind="${v}" aria-selected="${v === R.kind}">${n}</button>`).join("")}</div>${event ? `<p class="feed-from">${event.state === "in" ? "Live from" : "From"} ${esc(event.name)}, ${date(event.start, { month: "short", day: "numeric" })}</p>` : ""}<div class="panel-list">${list.map((h) => `<article class="moment" style="${corner((h.win || h.f.sides[0]).corner)}"><button class="moment-main" data-do="feed-fight" data-id="${h.f.id}">${face((h.win || h.f.sides[0]).id)}<span><b>${esc(h.title)}</b><small>${esc(h.how)}${h.beaten ? ` over ${esc(h.beaten.name)}` : ""}</small><small>${esc(endingTime(h.f))}, ${esc(h.f.cls.toLowerCase())}</small>${h.tags.length ? `<em>${h.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</em>` : ""}</span></button><button class="grade" data-do="moment" data-id="${h.f.id}" data-tip="${h.points} of 1000. Click for the breakdown.">${grade(h.points)}</button>${state.openMoment === h.f.id ? `<dl>${Object.entries(h.parts).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}<dt>Total</dt><dd>${h.points} of 1000</dd></dl>` : ""}</article>`).join("") || empty(event ? "None on this card." : "Finishes and upsets land here.")}</div>`);
  }
  function trackerHtml() {
    const next = nextFights();
    return state.tracked.map((one) => { const on = next.get(one.id), s = state.data.world.get(one.id), last = s.fights.at(-1), live = state.event?.fights.find((f) => f.state === "in" && f.sides.some((x) => x.id === one.id)), other = last && (last[1] === Number(one.id) ? last[2] : last[1]), won = last && last[3] && last[last[3]] === Number(one.id);
      return `<article class="tracked" style="${country(one.id)}"><button class="tracked-main" data-do="fighter" data-id="${one.id}">${face(one.id)}<span><b>${esc(one.name)} ${badges(one.id)}</b>${live ? `<strong>${esc(when(live))}</strong>` : on ? `<strong>${esc(short(on.start))}, ${until(on.start).toLowerCase()}</strong><small>vs. ${esc(on.other)}</small>` : "<small>No fight booked</small>"}${last ? `<small>Last: ${!last[3] ? "drew with" : won ? "beat" : "lost to"} ${esc(nameOf(other))}</small>` : ""}</span></button><button class="x" data-do="track" data-id="${one.id}" aria-label="Stop tracking ${esc(one.name)}">✕</button></article>`; }).join("") || empty("Track a fighter from their card or from search, and their next fight shows here.");
  }
  function picksHtml() { const list = Object.entries(state.picks).sort((a, b) => b[1].day.localeCompare(a[1].day)); return list.map(([id, p]) => `<article class="picked"><button data-do="event" data-id="${p.event}" data-fight="${id}"><small>${shortYear(p.day)}, ${esc(headline(p.title))}</small><span><b>${esc(p[p.side])}</b><small>over ${esc(p[p.side === "red" ? "blue" : "red"])}</small><em class="${p.hit === true ? "is-hit" : p.hit === false ? "is-miss" : ""}">${p.hit === true ? "Right" : p.hit === false ? "Wrong" : p.hit === null ? "No result" : pct(p.chance)}</em></span></button></article>`).join("") || empty("Click a fighter before the fight to pick them to win."); }

  /* ---------- layers ---------- */
  function openLayer(id) { const layer = $(`#${id}`); layer.hidden = false; layer.returnTo ||= document.activeElement; return layer; }
  function closeLayer(id) { const layer = $(`#${id}`); if (layer.hidden) return false; layer.hidden = true; layer.lastHtml = null; layer.innerHTML = ""; if (id === "fightLayer") { state.card = null; address(); } if (id === "playerLayer") state.fighter = null; if (layer.returnTo?.isConnected) layer.returnTo.focus?.(); layer.returnTo = null; return true; }
  const closeTop = () => ["optionsLayer", "playerLayer", "searchLayer", "fightLayer"].some(closeLayer);
  const drawOpen = () => { if (state.card) drawFight(); if (state.fighter) drawFighter(); };

  /* ---------- fight card layer ---------- */
  const pool = () => state.card?.pool || state.event;
  function openFight(id, from = state.event) { const f = from?.fights.find((x) => x.id === id); if (!f) return; const keep = state.card?.tab; state.card = { id, pool: from === state.event ? null : from, tab: keep && (keep !== "stats" || f.state !== "pre") ? keep : f.state === "pre" || f.state === "off" ? "tape" : "stats" }; openLayer("fightLayer"); drawFight(); address(); }
  function drawFight() {
    const e = pool(), f = e?.fights.find((x) => x.id === state.card.id); if (!f) return closeLayer("fightLayer");
    const w = forecast(f), win = winnerOf(f), tabs = [...(f.state === "post" || f.state === "in" ? [["stats", "Fight Stats"]] : []), ["tape", "Tale of the Tape"], ["forecast", "Forecast"], ["form", "Recent Fights"]];
    const side = (s, i) => { const chosen = state.picks[f.id]?.side === s.corner, rank = rankText(s.id, f.cls, f); return `<div class="side ${i ? "home" : "away"}" style="${corner(s.corner)}"><button class="side-face ${chosen ? "is-picked" : ""}" data-do="pick" data-id="${f.id}" data-side="${s.corner}" aria-pressed="${chosen}" data-tip="${f.state === "pre" ? `Pick ${esc(s.name)}` : "Picks are locked"}">${face(s.id, "", 240)}</button><div><p><button class="link" data-do="fighter" data-id="${s.id}">${esc(s.name)}</button></p><p>${flag(s)}<span class="pill">${esc(s.record)}${rank ? `, ${esc(rank)}` : ""}</span>${badges(s.id)}</p></div>${f.state === "post" ? (win === s ? '<b class="won">Won</b>' : "") : `<b class="odds" data-tip="Chance of winning">${pct(i ? 1 - w.red : w.red)}</b>`}</div>`; };
    put($("#fightLayer"), `<div class="scrim" data-do="close" data-layer="fightLayer"></div><article class="card game-card" role="dialog" aria-label="${esc(`${f.sides[0].name} vs. ${f.sides[1].name}`)}"><button class="turn prev" data-do="next-fight" data-by="-1" aria-label="Previous fight">‹</button><button class="turn next" data-do="next-fight" data-by="1" aria-label="Following fight">›</button>
      <header class="card-top"><strong>${pill(f.state, when(f))}<small>${esc(f.main ? "Main event" : f.segmentName)}, ${esc(f.cls.toLowerCase())}${f.title ? " title" : ""}, ${f.rounds} rounds</small></strong><nav class="card-tabs" role="tablist">${tabs.map(([id, n]) => `<button role="tab" data-do="card-tab" data-tab="${id}" aria-selected="${id === state.card.tab}">${n}</button>`).join("")}</nav><button class="x" data-do="close" data-layer="fightLayer" aria-label="Close">✕</button></header>
      <div class="sides">${side(f.sides[0], 0)}<div class="sides-middle">${f.state === "post" ? `<b>${esc(ending(f))}</b><small>${esc(endingTime(f))}</small>` : f.state === "in" ? `<b>Round ${f.period || 1}</b><small>${esc(f.clock)}</small>` : `<b>${time(f.start)}</b><small>${esc(f.segmentName)} start</small>`}</div>${side(f.sides[1], 1)}</div>
      <div class="card-body">${{ stats: statsTab, tape: tapeTab, forecast: forecastTab, form: formTab }[state.card.tab](f, e)}</div></article>`);
  }
  const versus = (rows) => `<table class="versus-table duel"><tbody>${rows.map(([name, a, b, x, y, low]) => { const has = Number.isFinite(x) && Number.isFinite(y) && x !== y, first = has && (low ? x < y : x > y); return `<tr><td class="${first ? "is-better" : ""}">${esc(a || "--")}</td><th>${esc(name)}</th><td class="${has && !first ? "is-better" : ""}">${esc(b || "--")}</td></tr>`; }).join("")}</tbody></table>`;
  const photos = (f, middle) => `<div class="face-off"><div class="stand red" style="${corner("red")}">${body(f.sides[0].id, "left")}</div><div>${middle}</div><div class="stand blue" style="${corner("blue")}">${body(f.sides[1].id, "right")}</div></div>`;
  const num = (v) => (v === undefined || v === "" ? NaN : Number(v));
  function tapeTab(f) {
    const [a, b] = f.sides, world = state.data.world, x = world.get(a.id), y = world.get(b.id), career = f.state === "pre" || f.state === "off", stat = (s, k) => (career ? s.stats[k] : undefined), ends = (s) => `${s.wins[0]} KO, ${s.wins[1]} sub, ${s.wins[2]} dec`, run = (s) => { const n = U.streak(s); return n > 0 ? `Won ${n}` : n < 0 ? `Lost ${-n}` : "--"; }, share = (v) => (v === undefined ? "" : `${Math.round(v)}%`);
    return photos(f, versus([["Record", a.record, b.record], ["Age", String(a.age || ""), String(b.age || ""), a.age, b.age, true], ["Height", a.height, b.height, a.tall, b.tall], ["Reach", a.reach, b.reach, a.long, b.long], ["Stance", a.stance, b.stance], ["Country", a.country, b.country], ["UFC wins since 2014", ends(x), ends(y)], ["Current run", run(x), run(y), U.streak(x), U.streak(y)],
      ...(career ? [["Strikes landed a minute", stat(a, "strikeLPM"), stat(b, "strikeLPM"), num(stat(a, "strikeLPM")), num(stat(b, "strikeLPM"))], ["Strike accuracy", share(stat(a, "strikeAccuracy")), share(stat(b, "strikeAccuracy")), num(stat(a, "strikeAccuracy")), num(stat(b, "strikeAccuracy"))], ["Takedowns per 15 minutes", stat(a, "takedownAvg"), stat(b, "takedownAvg"), num(stat(a, "takedownAvg")), num(stat(b, "takedownAvg"))], ["Takedown accuracy", share(stat(a, "takedownAccuracy")), share(stat(b, "takedownAccuracy")), num(stat(a, "takedownAccuracy")), num(stat(b, "takedownAccuracy"))], ["Submission tries per 15 minutes", stat(a, "submissionAvg"), stat(b, "submissionAvg"), num(stat(a, "submissionAvg")), num(stat(b, "submissionAvg"))]] : []), ...(state.options.odds && (a.odds || b.odds) ? [["Betting line", a.odds ? odds(a.odds) : "", b.odds ? odds(b.odds) : ""]] : [])]));
  }
  function statsTab(f, e) {
    const [a, b] = f.sides; if (!a.line || !b.line) return empty("No numbers for this fight yet.");
    const part = (s, k) => s.stats[k] || "0/0", hit = (s, k) => parseInt(part(s, k)) || 0, of = (t) => String(t).replace("/", " of "), row = (name, k) => [name, of(part(a, k)), of(part(b, k)), hit(a, k), hit(b, k)];
    const clip = e.videos?.filter((v) => f.sides.some((s) => U.plain(v.title).includes(U.plain(s.last)))).slice(0, 2) || [];
    return photos(f, `${versus([["Knockdowns", String(a.line[0]), String(b.line[0]), a.line[0], b.line[0]], row("Significant strikes", "sigStrikes"), row("All strikes", "totalStrikes"), row("To the head", "headStrikes"), row("To the body", "bodyStrikes"), row("To the legs", "legStrikes"), row("Takedowns", "takedowns"), ["Submission tries", String(a.line[4]), String(b.line[4]), a.line[4], b.line[4]], ["Control time", clock(a.line[5]), clock(b.line[5]), a.line[5], b.line[5]]])}${clip.map((v) => `<a class="chip clip" href="${esc(v.href)}" target="_blank" rel="noopener">Watch on ESPN: ${esc(v.title)}</a>`).join("")}`);
  }
  const REASONS = { rating: "Results against good opponents", age: "Younger", reach: "Longer reach", strikes: "Lands more than they take", takedowns: "Takedowns", control: "Control on the ground", debut: "UFC experience", layoff: "Fought more recently" };
  function forecastTab(f) {
    const w = forecast(f), m = U.market(f), l = likely(f), parts = { ...w.parts, age: w.parts.age + w.parts.old }, list = Object.entries(REASONS).map(([k, n]) => [n, parts[k]]).filter(([, v]) => Math.abs(v) >= 0.03).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])), top = Math.max(0.3, ...list.map(([, v]) => Math.abs(v)));
    return `<div class="fight-forecast"><section class="wide"><p class="call"><b>${esc(l.side.name)}</b> ${pct(l.chance)}, most likely ${l.how}</p>${bar(f)}${m === null || !state.options.odds ? "" : `<small>The betting line gives ${esc(f.sides[m > 0.5 ? 0 : 1].name)} ${pct(Math.max(m, 1 - m))}.</small>`}</section>
      <section><h4>What tips it</h4><ul class="tips">${list.map(([n, v]) => `<li><span>${n}</span><i><u class="${v > 0 ? "red" : "blue"}" style="width:${(Math.abs(v) / top) * 50}%"></u></i><b>${esc(f.sides[v > 0 ? 0 : 1].name)}</b></li>`).join("") || "<li><span>Nothing separates them on paper.</span></li>"}</ul></section>
      <section><h4>How each one wins</h4><table class="stat-table ends-table"><thead><tr><th>Fighter</th><th>KO/TKO</th><th>Submission</th><th>Decision</th></tr></thead><tbody>${f.sides.map((s, i) => `<tr><th>${esc(s.name)}</th>${w.ends[i].map((v) => `<td>${pct(v * (i ? 1 - w.red : w.red))}</td>`).join("")}</tr>`).join("")}</tbody></table>${split(f)}<small>${Math.min(...w.n) < 2 ? "One of them has little UFC history, so treat this loosely. " : ""}The Forecasts tab shows how often this is right.</small></section></div>`;
  }
  const fightsOf = (id, before) => state.data.world.get(id).fights.filter((x) => !before || state.data.log.events[x[0]][1] < before.slice(0, 16)).slice().reverse();
  function pastFight(x, id, tag = "li") {
    const red = x[1] === Number(id), won = x[3] === (red ? 1 : 2), word = !x[3] ? (x[4] === "N" ? "NC" : "D") : won ? "W" : "L", other = red ? x[2] : x[1], event = state.data.log.events[x[0]];
    return `<${tag} class="past"><b class="mark-${word}">${word}</b>${face(other)}<span><b>${esc(nameOf(other))}</b><small>${esc(U.methodName(x[4]))}${U.kindOf(x[4]) === "J" ? "" : `, round ${x[6]} ${clock(x[7])}`}</small></span><button class="link" data-do="event" data-id="${event[0]}">${esc(headline(event[2]).replace(/:.*/, ""))}<small>${shortYear(`${event[1]}Z`)}</small></button></${tag}>`;
  }
  function formTab(f) { const cut = f.state === "post" ? f.start : ""; return `<div class="two-up">${f.sides.map((s) => { const list = fightsOf(s.id, cut); return `<section class="form" style="${corner(s.corner)}"><h4>${esc(s.name)}</h4><ul>${list.slice(0, 12).map((x) => pastFight(x, s.id)).join("") || '<li class="empty">No UFC fights yet.</li>'}</ul></section>`; }).join("")}</div>`; }

  /* ---------- fighter card ---------- */
  function openFighter(id, tab = "overview") { if (!id) return; const mine = (state.fighter = { id: String(id), tab, more: null }); openLayer("playerLayer"); drawFighter(); U.loadFighter(id).then((more) => { mine.more = more; if (state.fighter === mine) drawFighter(); }); }
  function drawFighter() {
    const V = state.fighter, known = state.data.log.fighters[V.id] || [], s = state.data.world.get(V.id), { bio, record = {}, stats = {}, text } = V.more || {}, name = known[0] || bio?.displayName || nameOf(V.id) || "Fighter", on = nextFights().get(V.id), tracked = state.tracked.some((x) => x.id === V.id), ranks = state.rankings?.best.get(V.id) || [];
    const rec = (text || known[7] || "").replace(/-0$/, ""), nick = bio?.nickname, facts = [["Record", rec], ["Weight class", bio?.weightClass?.text || s.fights.at(-1)?.[8]], ["Age", bio?.age], ["Height", bio?.displayHeight], ["Reach", bio?.displayReach], ["Stance", bio?.stance?.text || known[5]], ["From", bio?.citizenship || known[1]], ["Gym", bio?.association?.name]].filter(([, v]) => v);
    const wins = [["Knockouts", record.tkos], ["Submissions", record.submissions], ["Decisions", Number.isFinite(record.wins) ? Math.max(0, record.wins - record.tkos - record.submissions) : NaN]], losses = [["Knockouts", record.tkoLosses], ["Submissions", record.submissionLosses], ["Decisions", Number.isFinite(record.losses) ? Math.max(0, record.losses - record.tkoLosses - record.submissionLosses) : NaN]];
    const bars = (title, list, total, kind) => `<section class="box"><h4>${title} <small>${Number.isFinite(total) ? total : ""}</small></h4><ul class="how ${kind}">${list.map(([n, v]) => `<li><span>${n}</span><i><u style="width:${total ? ((v || 0) / total) * 100 : 0}%"></u></i><b>${Number.isFinite(v) ? v : "--"}</b></li>`).join("")}</ul></section>`;
    const time_ = s.time / 60, each = (v) => (time_ ? (v / time_) * 15 : NaN), dec = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : "--");
    const numbers = [["Strikes landed a minute", dec(stats.strikeLPM, 2)], ["Strikes taken a minute", dec(time_ ? s.got / time_ : NaN, 2)], ["Strike accuracy", Number.isFinite(stats.strikeAccuracy) ? `${Math.round(stats.strikeAccuracy)}%` : "--"], ["Knockdowns since 2014", s.kd], ["Takedowns per 15 min", dec(stats.takedownAvg, 2)], ["Takedowns allowed per 15 min", dec(each(s.tdGot), 2)], ["Submission tries per 15 min", dec(stats.submissionAvg, 2)], ["Control per 15 min", time_ ? clock(Math.round(each(s.hold))) : "--"]];
    const list = fightsOf(V.id), overview = `<div class="player-body fighter-body"><aside><div class="portrait-tall">${body(V.id, "left")}</div></aside><div class="fighter-main">${on ? `<button class="next-fight" data-do="event" data-id="${on.event.id}" data-who="${V.id}">${pill("pre", until(on.start))}<span><b>vs. ${esc(on.other)}</b><small>${esc(short(on.start))}, ${time(on.start)}, ${esc(headline(on.event.name))}</small></span></button>` : '<p class="next-fight is-none">No fight booked</p>'}<dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl><div class="two-up">${bars("Wins", wins, record.wins, "is-win")}${bars("Losses", losses, record.losses, "is-loss")}</div><dl class="facts is-stats">${numbers.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>${list.length ? `<section class="latest"><h4>Latest fights</h4><ul>${list.slice(0, 4).map((x) => pastFight(x, V.id)).join("")}</ul></section>` : ""}</div></div>`;
    const history = list.length ? `<ul class="history">${list.map((x) => pastFight(x, V.id)).join("")}</ul>` : empty("No UFC fights since 2014.");
    put($("#playerLayer"), `<div class="scrim" data-do="close" data-layer="playerLayer"></div><article class="card player-card fighter-card" role="dialog" aria-label="${esc(name)}" style="${country(V.id, bio?.citizenshipCountry?.color)}"><header class="card-top"><div class="player-name"><strong>${esc(name)} ${badges(V.id, { layoff: true })}</strong><small>${[nick && `"${esc(nick)}"`, ...ranks.map((r) => (r.place ? `#${r.place} ${esc(r.cls.toLowerCase())}` : `${esc(r.cls)} champion`))].filter(Boolean).join(", ")}</small></div><nav class="card-tabs" role="tablist"><button role="tab" data-do="fighter-tab" data-tab="overview" aria-selected="${V.tab === "overview"}">Overview</button><button role="tab" data-do="fighter-tab" data-tab="history" aria-selected="${V.tab === "history"}">UFC Fights ${list.length}</button></nav><button class="chip" data-do="track" data-id="${V.id}" aria-pressed="${tracked}">${tracked ? "Tracking" : "Track"}</button><button class="x" data-do="close" data-layer="playerLayer" aria-label="Close">✕</button></header><div class="card-body">${V.tab === "history" ? history : overview}</div></article>`);
  }

  /* ---------- search and options ---------- */
  function openSearch() { if (!state.data) return; put(openLayer("searchLayer"), `<div class="scrim" data-do="close" data-layer="searchLayer"></div><article class="card search-card" role="dialog" aria-label="Search fighters"><header class="card-top"><strong>Search fighters</strong><span></span><button class="x" data-do="close" data-layer="searchLayer" aria-label="Close">✕</button></header><div class="card-body"><input id="searchText" type="search" placeholder="Name or country" autocomplete="off" aria-label="Name or country"><div id="searchResults"></div></div></article>`); $("#searchText").focus(); search(); }
  function search() {
    const text = U.plain($("#searchText").value), next = nextFights(), log = state.data.log.fighters, people = new Map(Object.entries(log).map(([id, f]) => [id, [f[0], f[1], f[7]]])); for (const e of state.data.calendar) for (const [id, name] of e.who) if (!people.has(id)) people.set(id, [name, "", ""]);
    const found = [...people].filter(([id, p]) => (text ? U.plain(p[0]).includes(text) || U.plain(p[1]).startsWith(text) : state.rankings?.best.has(id) || next.has(id))).map(([id, p]) => ({ id, p, score: state.data.world.get(id).last * 200 + (next.has(id) ? 300 : 0) + state.data.world.get(id).rating / 4 + (text && U.plain(p[0]).startsWith(text) ? 200 : 0) })).sort((a, b) => b.score - a.score);
    put($("#searchResults"), `<small>${found.length} fighter${found.length === 1 ? "" : "s"}${text ? "" : " ranked or booked"}</small>${found.slice(0, 40).map(({ id, p }) => { const on = next.get(id), tracked = state.tracked.some((x) => x.id === id), s = state.data.world.get(id), rank = rankText(id, s.fights.at(-1)?.[8]); return `<div class="found" style="${country(id)}"><button data-do="fighter" data-id="${id}">${face(id)}<span><b>${esc(p[0])} ${badges(id)}</b><small>${[esc(p[1]), esc(p[2].replace(/-0$/, "")), rank, on && `fights ${esc(short(on.start))}`].filter(Boolean).join(", ")}</small></span></button><button class="chip" data-do="track" data-id="${id}" aria-pressed="${tracked}">${tracked ? "Tracking" : "Track"}</button></div>`; }).join("") || empty("Nobody matches.")}`);
  }
  function track(id) { const at = state.tracked.findIndex((x) => x.id === String(id)); if (at >= 0) state.tracked.splice(at, 1); else state.tracked.unshift({ id: String(id), name: nameOf(id) || state.fighter?.more?.bio?.displayName || "Fighter" }); save("tracked"); drawRail(); if (state.fighter) drawFighter(); if (!$("#searchLayer").hidden) search(); }
  const applyAccent = () => { const ok = /^#[\da-f]{6}$/i.test(state.options.accent); for (const k of ["--accent", "--hd-accent"]) ok ? document.body.style.setProperty(k, state.options.accent) : document.body.style.removeProperty(k); };
  function openOptions() {
    const O = state.options, tab = state.optionsTab || "options";
    put(openLayer("optionsLayer"), `<div class="scrim" data-do="close" data-layer="optionsLayer"></div><article class="card options-card" role="dialog" aria-label="Options and help"><header class="card-top"><strong>Options and help</strong><nav class="card-tabs" role="tablist"><button role="tab" data-do="options-tab" data-tab="options" aria-selected="${tab === "options"}">Options</button><button role="tab" data-do="options-tab" data-tab="help" aria-selected="${tab === "help"}">Help</button></nav><button class="x" data-do="close" data-layer="optionsLayer" aria-label="Close">✕</button></header><div class="card-body">${tab === "options" ? `<div class="option box"><label for="oSound">Sound effects</label><output id="volumeOut">${O.volume}%</output><div><input id="oSound" type="range" min="0" max="100" value="${O.volume}" data-option="volume"><button class="chip" data-do="mute" aria-pressed="${!O.muted}">${O.muted ? "Off" : "On"}</button><button class="chip" data-do="test-sound">Try it</button></div><small>A bell when a fight ends. Three rings for a finish.</small></div>
      <div class="option box"><label>Betting lines</label><output></output><div><button class="chip" data-do="toggle-odds" aria-pressed="${O.odds}">${O.odds ? "Shown" : "Hidden"}</button></div></div>
      <div class="option box"><label for="oTip">Tooltip delay</label><output id="tipOut">${(O.tip / 100).toFixed(1)} sec</output><input id="oTip" type="range" min="0" max="200" step="10" value="${O.tip}" data-option="tip"></div>
      <div class="option box"><label for="oColor">Site color</label><output></output><div><input id="oColor" type="color" value="${/^#[\da-f]{6}$/i.test(O.accent) ? O.accent : "#f0c04c"}" data-option="accent"><button class="chip" data-do="reset-accent">Reset color</button></div></div>`
      : `<section><h4>What the emoji mean</h4><ul class="key-list">${KEY.map(([mark, n, why]) => `<li><span>${mark}</span><div><b>${n}</b><small>${why[0].toUpperCase()}${why.slice(1)}.</small></div></li>`).join("")}</ul></section><section><h4>Getting around</h4><p>Click a fighter on the card to pick them. Click the strip between two fighters to open the matchup. Arrow keys move between events, or between fights when a matchup is open. Press / to search.</p></section><section><h4>Where it comes from</h4><p>Cards, results, photos and betting lines: ESPN. Rankings: the official UFC media rankings, as kept on Wikipedia. Fight history covers UFC fights since 2014. All times are your own.</p></section>`}</div></article>`);
  }

  /* ---------- tooltips ---------- */
  let tipTimer = 0;
  document.addEventListener("pointerover", (event) => {
    const from = event.target.closest?.("[data-tip]"), tip = $("#tip"); clearTimeout(tipTimer); tip.hidden = true;
    if (!from || event.pointerType === "touch" || !from.dataset.tip) return;
    tipTimer = setTimeout(() => { if (!from.isConnected) return; tip.textContent = from.dataset.tip; tip.hidden = false; const box = from.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = `${clamp(box.left + box.width / 2 - w / 2, 6, innerWidth - w - 6)}px`; tip.style.top = `${box.top - h - 7 > 4 ? box.top - h - 7 : box.bottom + 7}px`; }, state.options.tip * 10);
  });

  /* ---------- address: ?event=600062421&fight=401932014&page=rankings ---------- */
  function address() { const query = new URLSearchParams(); if (state.data && state.event && state.event.id !== nextUp()?.id) query.set("event", state.event.id); if (state.page !== "card") query.set("page", state.page); if (state.card && !state.card.pool) query.set("fight", state.card.id); const text = query.toString(); history.replaceState(history.state, "", `${location.pathname}${text ? `?${text}` : ""}`); }
  function step(by) { if (!state.data) return; const list = events(), now = state.event?.id || nextUp().id, to = list[list.findIndex((e) => e.id === now) + by]; if (to) openEvent(to.id); else toast(by > 0 ? "That's the last event announced." : "That's the first event in the log."); }
  const toCard = (id, options) => { for (const layer of ["playerLayer", "searchLayer", "fightLayer"]) closeLayer(layer); state.page = "card"; return openEvent(id, options); };

  /* ---------- what buttons do ---------- */
  const DO = {
    step: (d) => step(Number(d.by)), "next-event": () => { if (state.data) { state.page = "card"; openEvent(nextUp().id); } }, refresh: () => refresh(true), page: (d) => { state.page = d.page; $("#page").scrollTop = 0; draw(); address(); }, sort: () => { state.sort = state.sort === "main" ? "order" : "main"; save("sort"); draw(); },
    "clear-picks": () => { for (const f of state.event?.fights || []) if (f.state === "pre") delete state.picks[f.id]; save("picks"); draw(); drawOpen(); }, pick: (d) => pick(d.id, d.side), "open-fight": (d) => openFight(d.id), "feed-fight": (d) => openFight(d.id, state.feedEvent),
    "next-fight": (d) => nextFight(Number(d.by)), "card-tab": (d) => { state.card.tab = d.tab; drawFight(); }, close: (d) => closeLayer(d.layer), fighter: (d) => openFighter(d.id), "fighter-tab": (d) => { state.fighter.tab = d.tab; drawFighter(); },
    event: async (d) => { await toCard(d.id, { fight: d.fight }); if (d.who) { const f = state.event?.fights.find((x) => x.sides.some((s) => s.id === d.who)); if (f) openFight(f.id); } }, track: (d) => track(d.id), search: openSearch, options: openOptions, "options-tab": (d) => { state.optionsTab = d.tab; openOptions(); },
    "rail-tab": (d) => { state.rail.tab = d.tab; save("rail"); drawRail(); }, "feed-kind": (d) => { state.rail.kind = d.kind; save("rail"); drawRail(); }, "feed-sort": () => { state.rail.sort = state.rail.sort === "best" ? "latest" : "best"; save("rail"); drawRail(); }, moment: (d) => { state.openMoment = state.openMoment === d.id ? "" : d.id; drawRail(); },
    mute: () => { state.options.muted = !state.options.muted; save("options"); drawRail(); if (!$("#optionsLayer").hidden) openOptions(); }, "test-sound": () => bell(3), "toggle-odds": () => { state.options.odds = !state.options.odds; save("options"); openOptions(); draw(); drawOpen(); }, "reset-accent": () => { state.options.accent = ""; save("options"); applyAccent(); openOptions(); },
    "clear-tracker": () => { const old = state.tracked; state.tracked = []; save("tracked"); drawRail(); const undo = document.createElement("button"); undo.textContent = "Undo"; undo.className = "chip"; toast("Tracker cleared. "); $("#toasts").lastChild.append(undo); undo.onclick = () => { state.tracked = old; save("tracked"); drawRail(); undo.parentNode.remove(); }; },
  };
  function nextFight(by) { const list = pool().fights, at = list.findIndex((f) => f.id === state.card.id); openFight(list[(at + by + list.length) % list.length].id, pool()); }
  document.addEventListener("click", (event) => { const at = event.target.closest("[data-do]"); if (at && !at.disabled) { event.stopPropagation(); DO[at.dataset.do]?.(at.dataset, at); } });
  document.addEventListener("change", (event) => {
    const at = event.target, { set, option: key } = at.dataset;
    if (at.id === "day" && state.data && A.isDay(at.value)) { const near = [...events()].sort((a, b) => Math.abs(A.dayNumber(localDay(a.start)) - A.dayNumber(at.value)) - Math.abs(A.dayNumber(localDay(b.start)) - A.dayNumber(at.value)))[0]; at.blur(); return openEvent(near.id); }
    if (set) { if (set === "year") state.year = at.value; else state.leaders[set] = at.value; return draw(); } if (key) save("options");
  });
  document.addEventListener("input", (event) => { if (event.target.id === "searchText") return search(); const key = event.target.dataset.option; if (!key) return; state.options[key] = key === "accent" ? event.target.value : Number(event.target.value); if (key === "accent") applyAccent(); if (key === "volume") $("#volumeOut").textContent = `${state.options.volume}%`; if (key === "tip") $("#tipOut").textContent = `${(state.options.tip / 100).toFixed(1)} sec`; });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { if (closeTop()) event.preventDefault(); return; }
    if (event.target.matches("input, select, textarea") || event.ctrlKey || event.metaKey || event.altKey) return;
    if ((event.key === "Enter" || event.key === " ") && event.target.matches(".corner")) { event.preventDefault(); return event.target.click(); }
    if (event.key === "/") { event.preventDefault(); return openSearch(); }
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || ["playerLayer", "searchLayer", "optionsLayer"].some((id) => !$(`#${id}`).hidden)) return;
    event.preventDefault(); if (state.card) nextFight(by); else step(by);
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && state.event && state.event.state !== "post") refresh(); });
  applyAccent(); start();
})();
