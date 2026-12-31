// World Baseball: the page around the cards. Laid out like MLB Game Center and using its stylesheets.
// Addresses: #lidom, #lidom/leaders, #lidom/scores/2026-12-22. The wheel in the corner picks the league.
// cards.js holds what opens on top: a game, a player, a team, the search.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const TABS = [["scores", "Scoreboard"], ["leaders", "Leaders"], ["teams", "Team Stats"], ["playoffs", "Playoff Picture"]];
const PAGES = { scores: "scores", leaders: "leadersPage", teams: "teamStatsPage", playoffs: "hrLeaderboardPage" };
const keep = (key, value) => { try { if (value === undefined) return JSON.parse(localStorage.getItem(`world-baseball-${key}`)); localStorage.setItem(`world-baseball-${key}`, JSON.stringify(value)); } catch { /* storage blocked: nothing is remembered */ } return null; };

const state = { league: null, tab: "scores", date: "", season: null, teams: {}, games: [], day: [], shown: "", bats: new Map(), arms: new Map(), team: "", range: "season", pos: "", need: "qualified", sort: ["pct", -1], all: "hit", allSort: null, every: false };
const seasons = new Map(); // league key -> seasonOf()
const season = (league, fresh) => { if (fresh || !seasons.has(league.key)) { const made = seasonOf(league); seasons.set(league.key, made); made.catch(() => seasons.get(league.key) === made && seasons.delete(league.key)); } return seasons.get(league.key); };

// ---------- colours and small pieces ----------
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (hex, other, amount) => { const a = rgb(hex), b = rgb(other); return `#${a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, "0")).join("")}`; };
const color = (id) => COLORS[id] ?? "#5a6070";
// The team's colour, lightened until it reads on the dark panels.
const bright = (hex) => { let out = hex; for (let i = 0; i < 12; i++) { const [r, g, b] = rgb(out); if (r * 0.299 + g * 0.587 + b * 0.114 > 150) break; out = mix(out, "#ffffff", 0.14); } return out; };
const team = (id) => state.teams[id];
const abbr = (id) => team(id)?.abbr ?? "TBD";
const logoOf = (id) => (COLORS[id] ? `logos/${esc(id)}.webp` : "icon.svg");
// Behind a panel. Stylesheets look from their own folder, so this has to be the whole address. Japan's crests are on white squares and look wrong there.
const crestBg = (id) => (state.league.id ? `url('${new URL(logoOf(id), document.baseURI).href}')` : "none");
const face = (id) => (/^\d+$/.test(id) ? `https://img.mlbstatic.com/mlb-photos/image/upload/d_people:generic:headshot:67:current.png/w_180,q_auto:best/v1/people/${id}/headshot/67/current` : "");
const portrait = (id, club, name) => `<img class="${name}${face(id) ? "" : " is-logo"}" src="${face(id) || logoOf(club)}" alt="" loading="lazy">`;
const suffix = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
const clock = (at) => (at ? new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "");
const lastName = (name) => { const words = String(name ?? "").split(" "); while (words.length > 1 && /^(jr|sr|ii|iii|iv)\.?$/i.test(words.at(-1))) words.pop(); return words.length > 1 ? words.slice(1).join(" ") : words[0]; };
const surname = (person) => person?.last ?? lastName(person?.name);
const teamVars = (id, side) => `--${side}-rgb:${rgb(color(id))};--${side}-row-bg:${mix(color(id), "#000000", 0.45)};--${side}-text:${bright(color(id))};--${side}-color:${bright(color(id))};--${side}-light:#fff;--${side}-dark:${color(id)};--${side}-trim:#fff;--${side}-secondary:${bright(color(id))};--${side}-tertiary:#fff;--${side}-selection:${bright(color(id))}`;
const empty = (text) => `<div class="leaders-empty">${text}</div>`;

// ---------- the wheel ----------
const STEP = 360 / LEAGUES.length, wheel = $("#wheel");
let turned = 0, at = 0; // turned is never wrapped, so the wheel takes the short way round
function drawWheel() {
  const point = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
  const wedge = (i, r = 100, hub = 25) => { const a = ((i - 0.5) * STEP * Math.PI) / 180, b = ((i + 0.5) * STEP * Math.PI) / 180; return `M${point(hub, a)}L${point(r, a)}A${r} ${r} 0 0 1 ${point(r, b)}L${point(hub, b)}A${hub} ${hub} 0 0 0 ${point(hub, a)}Z`; };
  wheel.innerHTML = `<svg viewBox="-110 -110 226 220" aria-hidden="true">
    <defs><pattern id="closed" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#2a323c"/><rect width="5" height="12" fill="#353f4b"/></pattern></defs>
    <circle class="rim" r="106"/>
    <g class="spin">${LEAGUES.map((one, i) => { const [x, y] = point(66, (i * STEP * Math.PI) / 180).split(" "); return `<g class="wedge" data-i="${i}" style="--c:${one.wedge}"><path d="${wedge(i)}"/><g transform="translate(${x} ${y})"><text class="label" y="9">${one.tag}</text></g></g>`; }).join("")}</g>
    <circle class="ball" r="23"/><path class="seam" d="M-16 -16.5C-9 -7 -9 7 -16 16.5M16 -16.5C9 -7 9 7 16 16.5"/>
    <path class="pointer" d="M88 0L115 -14V14Z"/></svg>`;
}
function turnTo(i, quick) {
  at = ((i % LEAGUES.length) + LEAGUES.length) % LEAGUES.length;
  const want = -at * STEP;
  turned = want + Math.round((turned - want) / 360) * 360;
  spin(quick);
  wheel.setAttribute("aria-valuenow", at + 1);
  wheel.setAttribute("aria-valuetext", `${LEAGUES[at].name}, ${LEAGUES[at].place}`);
}
function spin(quick) { wheel.classList.toggle("quick", !!quick); wheel.style.setProperty("--turn", `${turned}deg`); }
// Switch once the wheel has settled, so flicking past a league does not load it.
let settle = 0;
function choose(i) { turnTo(i); clearTimeout(settle); settle = setTimeout(() => { if (LEAGUES[at] !== state.league) location.hash = `#${LEAGUES[at].key}/${state.tab}`; }, 320); }

async function lightWheel() {
  const list = $("#leagueList");
  list.innerHTML = LEAGUES.map((one, i) => `<button type="button" data-league="${i}" style="--c:${one.wedge}"><i></i><span><b>${esc(one.place)}</b><small>${esc(one.name)}</small></span><em>Checking</em></button>`).join("");
  await Promise.all(LEAGUES.map(async (league, i) => {
    const now = await season(league).catch(() => null), row = $(`[data-league="${i}"]`, list);
    row.classList.toggle("is-on", !!now?.on);
    $("em", row).innerHTML = now ? `<strong>${esc(now.words)}</strong>${esc(now.detail)}` : "Couldn't check";
    $(`.wedge[data-i="${i}"]`, wheel).classList.toggle("closed", !!now && !now.on);
  }));
}

const angle = (event) => { const box = wheel.getBoundingClientRect(); return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI; };
let drag = null;
wheel.addEventListener("pointerdown", (event) => { drag = { last: angle(event), moved: 0, on: event.target.closest(".wedge")?.dataset.i, touch: event.pointerType !== "mouse" }; wheel.setPointerCapture(event.pointerId); });
wheel.addEventListener("pointermove", (event) => {
  if (!drag) return;
  const now = angle(event), by = ((now - drag.last + 540) % 360) - 180;
  drag.last = now; drag.moved += Math.abs(by); turned += by;
  if (drag.moved > 6) spin(true);
});
const drop = () => {
  if (!drag) return;
  const { moved, on, touch } = drag;
  drag = null;
  if (moved > 6) return choose(Math.round(-turned / STEP));
  if (touch) $(".picker").classList.toggle("is-open"); // fingers have no hover, so a tap opens the list
  else if (on != null) choose(Number(on));
  else spin();
};
wheel.addEventListener("pointerup", drop);
wheel.addEventListener("pointercancel", drop);
let rolled = 0;
wheel.addEventListener("wheel", (event) => { event.preventDefault(); if (event.timeStamp - rolled < 200 || Math.abs(event.deltaY) < 4) return; rolled = event.timeStamp; choose(at + Math.sign(event.deltaY)); }, { passive: false });
wheel.addEventListener("keydown", (event) => { const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]; if (by) { event.preventDefault(); choose(at + by); } });

// ---------- moving around ----------
const go = (tab, date = "") => { location.hash = `#${state.league.key}/${tab}${date ? `/${date}` : ""}`; };
async function route() {
  const [key, tab = "scores", date = ""] = location.hash.slice(1).split("/");
  let league = LEAGUES.find((one) => one.key === key) ?? LEAGUES.find((one) => one.key === keep("league"));
  if (!league) { // first visit: whoever is playing
    const open = await Promise.all(LEAGUES.map((one) => season(one).then((now) => now.on, () => false)));
    league = LEAGUES[Math.max(0, open.indexOf(true))];
  }
  closeCards(true);
  $(".picker").classList.remove("is-open");
  const changed = state.league !== league;
  if (changed) Object.assign(state, { league, season: null, teams: {}, games: [], day: [], shown: "", bats: new Map(), arms: new Map(), team: "", range: "season", pos: "", need: "qualified", allSort: null, every: false });
  keep("league", league.key);
  state.tab = PAGES[tab] ? tab : "scores";
  state.date = /^\d{4}-\d\d-\d\d$/.test(date) ? date : "";
  turnTo(LEAGUES.indexOf(league));
  document.title = `${league.code} · World Baseball`;
  document.body.dataset.dashboardPage = { scores: "scoreboard", leaders: "leaders", teams: "teamStats", playoffs: "hrLeaderboard" }[state.tab];
  $("#name").textContent = league.name;
  $("#overlay").style.setProperty("--league", league.wedge);
  for (const box of $$("#tabs, #mobileTabs")) box.innerHTML = TABS.map(([id, name]) => `<button type="button" role="tab" data-tab="${id}" aria-selected="${id === state.tab}">${name}</button>`).join("");
  for (const [id, page] of Object.entries(PAGES)) $(`#${page}`).hidden = id !== state.tab;
  $("#leadersToolbar").hidden = state.tab !== "leaders";
  const page = $(`#${PAGES[state.tab]}`);
  if (changed) { $("#status").textContent = ""; $("#dashboardSummary").textContent = "Loading games"; $("#hrList").innerHTML = ""; for (const id of Object.values(PAGES)) $(`#${id}`).innerHTML = empty("Loading..."); drawTracker(); }
  else if (!page.childElementCount) page.innerHTML = empty("Loading...");
  try {
    const [now, teams] = await Promise.all([season(league), league.source.teams()]);
    if (state.league !== league) return;
    Object.assign(state, { season: now, games: now.games, teams });
    $("#status").innerHTML = `<b class="${now.on ? "is-on" : ""}">${esc(now.words)}</b> ${esc(now.detail)}`;
    if (changed) loadPeople(league);
    await draw();
  } catch (error) { fail(error); }
}
// Season lines for everyone, used all over: cards, tooltips, home run grades.
async function loadPeople(league) {
  const [bats, arms] = await Promise.all([league.source.hitters(), league.source.pitchers()]).catch(() => [[], []]);
  if (state.league !== league) return;
  state.bats = new Map(bats.map((one) => [one.id, one]));
  state.arms = new Map(arms.map((one) => [one.id, one]));
  if (state.tab === "scores" && state.shown) { drawScores(); drawFeed(); }
  drawTracker();
}
function fail(error) { console.warn(error); $(`#${PAGES[state.tab]}`).innerHTML = empty(`Couldn't load this. ${esc(error.message)}<br><button type="button" class="toolbar-btn" data-again>Try again</button>`); }
async function draw() {
  const { league, tab } = state, current = () => state.league === league && state.tab === tab;
  try {
    await loadDay();
    if (!current()) return;
    await { scores: drawScores, leaders: drawLeaders, teams: drawTeams, playoffs: drawPlayoffs }[tab](current);
  } catch (error) { if (current()) fail(error); }
}
addEventListener("hashchange", route);

// ---------- the day ----------
const playDays = () => [...new Set(state.games.filter((one) => one.state !== "off").map((one) => one.date))].sort();
function bestDay() {
  const now = today(state.league.zone), live = state.games.find((one) => one.state === "live");
  if (live) return live.date;
  const days = playDays();
  return days.includes(now) ? now : days.filter((day) => day < now).at(-1) ?? days[0] ?? now;
}
async function loadDay() {
  const { league } = state, date = state.date || bestDay(), days = playDays();
  const list = await league.source.day(date);
  if (state.league !== league || (state.date || bestDay()) !== date) return;
  for (const game of list) game.date = date;
  Object.assign(state, { day: list, shown: date });
  const input = $("#dateInput");
  Object.assign(input, { value: date, min: days[0] ?? "", max: days.at(-1) ?? "" });
  $("#datePrevBtn").dataset.day = days.filter((day) => day < date).at(-1) ?? "";
  $("#dateNextBtn").dataset.day = days.find((day) => day > date) ?? "";
  for (const button of $$(".date-step-btn")) button.disabled = !button.dataset.day;
  const live = list.filter((one) => one.state === "live").length, [, , d] = date.split("-");
  $("#dashboardSummary").innerHTML = `<span>${live ? '<i class="gc-live-dot"></i>' : ""}${live}/${list.length} Live Games</span> <span>${sayDay(date, { month: "long" })} ${Number(d)}<sup>${suffix(Number(d)).replace(/\d+/, "")}</sup>, ${date.slice(0, 4)}</span>`;
  drawFeed();
}

// A team's record after the games of that day.
function record(id, date) {
  const n = { w: 0, l: 0, t: 0 };
  for (const one of state.games) {
    if (one.type !== "R" || one.state !== "final" || one.date > date || (one.home.id !== id && one.away.id !== id)) continue;
    const by = (one.home.score - one.away.score) * (one.home.id === id ? 1 : -1);
    n[by > 0 ? "w" : by < 0 ? "l" : "t"]++;
  }
  return `${n.w}-${n.l}${n.t ? `-${n.t}` : ""}`;
}
const tables = new Map();
function table(date = "9999") { // standings after a day, or as of now
  if (tables.games !== state.games) { tables.clear(); tables.games = state.games; }
  if (!tables.has(date)) tables.set(date, standings(state.games.map((one) => (one.date > date && one.state === "final" ? { ...one, state: "pre" } : one)), state.teams));
  return tables.get(date);
}
const rowOf = (id, date) => table(date).flatMap((part) => part.rows).find((row) => row.team.id === id);
const streak = (id, date, extra = "") => { const run = rowOf(id, date)?.streak ?? ""; return run && run !== "-" ? `<span class="team-streak ${extra} ${run[0] === "W" ? "is-win-streak" : run[0] === "L" ? "is-loss-streak" : ""}">${run}</span>` : ""; };

// ---------- scoreboard ----------
function when(game) {
  if (game.state === "off") return game.detail || "Postponed";
  if (game.state === "final") return game.line[0].length > 9 ? `Final/${game.line[0].length}` : "Final";
  if (game.state === "live") return `${{ Top: "Top", Bottom: "Bot", Middle: "Mid", End: "End" }[game.now.half] ?? ""} ${game.now.inning ?? ""}`.trim() || "Live";
  return clock(game.at) || "Time TBD";
}
const batLine = (person) => { const one = state.bats.get(person?.id); return one ? `${one.avg} AVG, ${one.hr} HR` : ""; };
const armLine = (person) => { const one = state.arms.get(person?.id); return one ? `${one.era} ERA, ${one.w}-${one.l}` : ""; };
// The line beside each team: who is up and pitching, who starts, or who won and lost.
function beside(game, key) {
  const say = (label, person, line) => (person ? `<b>${esc(surname({ name: person.name.replace(/ \(.*\)$/, "") }))}</b><small>${esc([label, line].filter(Boolean).join(" · "))}</small>` : "");
  if (game.state === "live") {
    const batting = /top|end/i.test(game.now.half ?? "") ? "away" : "home";
    return key === batting ? say("At bat", game.now.batter, batLine(game.now.batter)) : say("Pitching", game.now.pitcher, armLine(game.now.pitcher));
  }
  if (game.state === "final") {
    const won = game[key].score > game[key === "away" ? "home" : "away"].score, person = won ? game.dec.w : game.dec.l;
    if (!person) return "";
    const own = person.name.match(/\((.*)\)$/)?.[1];
    return say(won ? "Won" : "Lost", person, own ?? armLine(person)) + (won && game.dec.s ? `<small>Save ${esc(surname({ name: game.dec.s.name.replace(/ \(.*\)$/, "") }))}</small>` : "");
  }
  return game.state === "pre" ? say("Starts", game.prob[key], armLine(game.prob[key])) || "<small>Starter not named</small>" : "";
}
function card(game) {
  const n = game.now ?? { bases: [], balls: 0, strikes: 0, outs: 0 }, begun = game.state === "live" || game.state === "final";
  const row = (key) => { const id = game[key].id, tone = bright(color(id));
    return `<div class="score-row ${key}-row"><div class="team-left">
      <div class="team-logo-stack"><img class="team-logo ${key}-logo" src="${logoOf(id)}" alt="">${streak(id, game.date, "team-logo-streak")}</div>
      <div class="team-id"><span class="team ${key}" style="color:${tone}">${esc(team(id)?.abbr ?? game[key].name)}</span><span class="team-record-line"><span class="team-record" style="color:${tone}">${esc(team(id) ? record(id, game.date) : "")}</span></span></div>
      <div class="meta-block ${key}-meta"><span class="matchup-line" style="color:${tone}">${beside(game, key)}</span></div></div></div>`; };
  const note = game.last || (game.state === "final" ? endNote(game) : game.state === "pre" ? game.venue ?? "" : "");
  return `<article class="game-card is-${game.state}" data-game="${esc(game.id)}" tabindex="0" role="button" aria-label="${esc(`${abbr(game.away.id)} at ${abbr(game.home.id)}, ${when(game)}`)}" style="${teamVars(game.away.id, "away")};${teamVars(game.home.id, "home")}">
    <div class="scoreboard" style="--sb-scale:1"><div class="scoreboard-main">${row("away")}${row("home")}
      <div class="score-state-strip">
        <div class="score-mini-diamond"><span class="score-mini-base second${n.bases[1] ? " on occupied is-on active" : ""}"></span><span class="score-mini-base first${n.bases[0] ? " on occupied is-on active" : ""}"></span><span class="score-mini-base third${n.bases[2] ? " on occupied is-on active" : ""}"></span></div>
        <span class="score-mini-count score-mini-balls">B <strong>${n.balls}</strong></span><span class="score-mini-count score-mini-strikes">S <strong>${n.strikes}</strong></span><span class="score-mini-count score-mini-outs">O <strong>${n.outs}</strong></span>
        <div class="score-mini-context"><span class="score-mini-inning">${esc(when(game))}</span><span class="score-mini-last-play" title="${esc(note)}">${esc(note)}</span></div>
      </div></div>
      <div class="scoreboard-side"><span class="score away-score" style="color:${mix(color(game.away.id), "#000000", 0.25)}">${esc(begun ? game.away.score ?? 0 : "-")}</span><span class="score home-score" style="color:${mix(color(game.home.id), "#000000", 0.25)}">${esc(begun ? game.home.score ?? 0 : "-")}</span></div>
    </div></article>`;
}
const endNote = (game) => [game.special || game.round, `${game.away.h ?? "-"} and ${game.home.h ?? "-"} hits`, game.hr.length && `${game.hr.length} HR`].filter(Boolean).join(" · ");

function drawScores() {
  const page = $("#scores"), now = today(state.league.zone), date = state.shown;
  if (!date) return;
  const next = state.games.find((one) => one.date > date && one.state === "pre");
  const note = date !== now && !state.date ? (state.season.on ? "No games today. Showing the last day played." : `The season is over. Showing its last day, ${sayDay(date)}.`) : "";
  const held = document.activeElement?.closest?.("[data-game]")?.dataset.game, scroll = page.scrollTop;
  page.innerHTML = `${note ? `<p class="scores-note">${note}</p>` : ""}
    <section id="games" class="games" style="--games-columns:${Math.max(3, Math.min(4, state.day.length))}">${state.day.map(card).join("")}</section>
    ${state.day.length ? "" : empty(`No games on ${sayDay(date)}.${next ? ` Next: ${sayDay(next.date)}.` : ""}`)}
    <section class="leaders-section team-stats-section scores-standings">${standingsHtml(date)}</section>`;
  page.scrollTop = scroll;
  if (held) $(`#games [data-game="${held}"]`)?.focus();
}
// The space under a short slate holds the standings after that day.
function standingsHtml(date) {
  const head = ["Team", "W", "L", "PCT", "GB", "Home", "Away", "L10", "Strk", "R", "RA", "Dif"];
  return table(date).map(({ group, rows }) => `<section class="team-stats-division"><header class="team-stats-division-head"><strong>${group ? `${esc(group)} League` : "Standings"}</strong><span>through ${sayDay(date)}</span></header>
    <div class="team-stats-table-wrap"><table class="team-stats-table"><thead><tr>${head.map((one) => `<th>${one}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><td>${teamCell(r.team)}</td><td>${r.w}</td><td>${r.l}</td><td>${rate(r.pct)}</td><td>${r.gb > 0 ? r.gb.toFixed(1) : "-"}</td><td>${r.home.join("-")}</td><td>${r.away.join("-")}</td><td>${r.ten}</td><td>${r.streak}</td><td>${r.rs}</td><td>${r.ra}</td><td>${r.rs > r.ra ? "+" : ""}${r.rs - r.ra}</td></tr>`).join("")}</tbody></table></div></section>`).join("");
}
const teamCell = (one) => `<div class="team-stats-team" data-team="${esc(one.id)}" role="button" tabindex="0"><img src="${logoOf(one.id)}" alt=""><span style="color:${bright(color(one.id))}">${esc(one.abbr)}</span><small>${esc(one.name)}</small></div>`;

// ---------- right side: tracked players and home runs ----------
let tracked = [];
try { tracked = JSON.parse(localStorage.getItem("world-baseball-tracked:v1")) ?? []; } catch { /* nothing saved */ }
const isTracked = (id) => tracked.some((one) => one.league === state.league.key && one.id === id);
function track(person) {
  tracked = isTracked(person.id) ? tracked.filter((one) => !(one.league === state.league.key && one.id === person.id)) : [...tracked, { league: state.league.key, ...person }];
  try { localStorage.setItem("world-baseball-tracked:v1", JSON.stringify(tracked)); } catch { /* kept until the page closes */ }
  drawTracker();
}
const lineOf = (one, pitching) => (pitching ? `${one.ip} IP, ${one.er} ER, ${one.so} K` : `${one.h}-${one.ab}${one.hr ? `, ${one.hr} HR` : ""}${one.rbi ? `, ${one.rbi} RBI` : ""}${one.bb ? `, ${one.bb} BB` : ""}`);
function drawTracker() {
  const { league } = state, box = $("#playerTrackerList"), mine = tracked.filter((one) => one.league === league.key), old = Object.fromEntries($$("[data-line]", box).map((node) => [node.dataset.line, node.textContent]));
  $("#playerTrackerTotalCount").textContent = mine.length;
  box.innerHTML = mine.map((one) => { const tone = color(one.team), line = one.pitching ? armLine(one) : batLine(one);
    return `<div class="panel-item player-track-item" data-player="${esc(one.id)}" style="--tracker-team-color:${bright(tone)};--tracker-team-rgb:${rgb(tone)}">${portrait(one.id, one.team, "player-track-face")}
      <div class="player-track-copy"><div class="player-track-compact-line"><strong>${esc(lastName(one.name))}</strong><span>${esc(line)}</span></div>
        <div class="player-track-name-row"><strong>${esc(one.name)}</strong></div><div class="player-track-meta"><span>${esc([abbr(one.team), line].filter(Boolean).join(" | "))}</span></div>
        <div class="player-track-line" data-line="${esc(one.id)}">${esc(old[one.id] ?? "")}</div></div>
      <button class="player-track-remove" type="button" data-untrack="${esc(one.id)}" aria-label="Stop tracking ${esc(one.name)}">X</button></div>`; }).join("") || '<div class="lineup-empty">No players tracked yet. Open a player and choose Track.</div>';
  for (const one of mine) league.source.player(one.id, one.pitching).then((full) => {
    const spot = $(`[data-line="${CSS.escape(one.id)}"]`, box), last = full.log[0];
    if (spot && state.league === league) spot.textContent = last ? `${sayDay(last.date, { month: "short", day: "numeric" })} ${last.home ? "vs" : "@"} ${team(last.vs)?.abbr ?? last.vs}: ${lineOf(last, one.pitching)}` : "No games yet";
  }, () => {});
}

// The grade MLB Game Center gives a home run, out of 1000: walk-off, inning, what it did to the score, runs, pitcher, distance.
function gradeHomer(hit) {
  if (hit.away == null) return null;
  const runs = hit.runs, mine = hit.top ? hit.away : hit.home, other = hit.top ? hit.home : hit.away, before = mine - runs;
  const walkOff = !hit.top && hit.inning >= 9 && before <= other && mine > other ? (before < other ? (runs >= 4 ? 250 : 230) : 180) : 0;
  const inning = hit.inning <= 3 ? 10 : { 4: 30, 5: 45, 6: 60, 7: 75, 8: 95, 9: 115 }[hit.inning] ?? 120;
  const swing = before > other ? 20 : mine < other ? 60 : mine === other ? 110 : before === other ? 140 : 180;
  const score = walkOff + inning + swing + (runs >= 4 ? 150 : runs === 3 ? 115 : runs === 2 ? 75 : 35) + pitcherPoints(state.arms.get(hit.pitcher.id)) + (hit.far ? [[360, 10], [380, 25], [400, 40], [420, 60], [440, 75], [460, 88]].find(([feet]) => hit.far < feet)?.[1] ?? 100 : 0);
  return score;
}
function pitcherPoints(arm) {
  if (!arm) return 0;
  const ip = innings(arm.ip), per = ip ? (arm.hr * 9) / ip : Infinity;
  const base = per <= 0.4 ? 200 : per <= 0.7 ? 175 : per <= 1 ? 140 : per <= 1.3 ? 100 : per <= 1.7 ? 60 : 25;
  return base * (ip < 20 ? 0.45 : ip < 40 ? 0.65 : ip < 70 ? 0.8 : ip < 110 ? 0.95 : 1);
}
const letter = (score) => (score < 150 ? "C" : score < 200 ? "C+" : score <= 250 ? "B-" : score < 300 ? "B" : score <= 350 ? "B+" : score <= 400 ? "A-" : score <= 450 ? "A" : score < 500 ? "A+" : "S");

let feed = [], best = false;
async function drawFeed() {
  const { league, shown, day } = state, src = league.source;
  const simple = day.flatMap((game) => game.hr.map((hit) => ({ ...hit, game, number: hit.count })));
  if (!$("#hrList").childElementCount) feed = [];
  if (feed.for !== `${league.key} ${shown}`) { feed = simple; feed.for = `${league.key} ${shown}`; showFeed(); }
  if (!src.homers) { feed = Object.assign(simple, { for: feed.for }); return showFeed(); }
  const full = (await Promise.all(day.filter((game) => game.hr.length).map((game) => src.homers(game).then((list) => list.map((hit) => ({ ...hit, game })), () => simple.filter((hit) => hit.game === game))))).flat();
  if (state.league !== league || state.shown !== shown) return;
  feed = Object.assign(full, { for: `${league.key} ${shown}` });
  showFeed();
}
function showFeed() {
  const graded = feed.map((hit) => ({ ...hit, score: gradeHomer(hit) }));
  graded.sort((a, b) => (best ? (b.score ?? 0) - (a.score ?? 0) : 0) || String(b.time ?? "").localeCompare(String(a.time ?? "")) || b.inning - a.inning);
  $("#hrList").innerHTML = graded.map((hit) => {
    const tone = color(hit.team), arm = state.arms.get(hit.pitcher?.id), kind = ["", "Solo", "2 Run", "3 Run", "Grand Slam"][hit.runs] ?? "";
    const lines = [[hit.number ? `${suffix(Number(hit.number))} HR of season` : "", hit.far ? `${hit.far} ft` : "", clock(hit.time)].filter(Boolean).join(" | "),
      [hit.pitcher?.name && `Off ${hit.pitcher.name}${hit.pitcher.hand ? ` (${hit.pitcher.hand})` : ""}`, arm && `${arm.hr} HR allowed`].filter(Boolean).join(" | "),
      [hit.balls != null && `${hit.balls}-${hit.strikes}`, hit.outs != null && `${hit.outs} ${hit.outs === 1 ? "Out" : "Outs"}`, `${hit.top == null ? "Inning" : hit.top ? "Top" : "Bot"} ${hit.top == null ? hit.inning : suffix(hit.inning)}`].filter(Boolean).join(", "),
      [hit.speed && `${hit.speed} mph ${hit.type}`, hit.exit && `${hit.exit} mph off the bat`].filter(Boolean).join(" | ")].filter(Boolean);
    return `<div class="panel-item hr-item" data-game="${esc(hit.game.id)}" role="button" tabindex="0" style="--hr-team-color:${tone};--hr-team-rgb:${rgb(tone)};--hr-team-readable:${bright(tone)};--hr-team-secondary:${bright(tone)};--hr-team-tertiary:#fff">
      <img class="hr-logo" src="${logoOf(hit.team)}" alt=""><div class="hr-compact-line"><strong class="hr-compact-player" style="color:${bright(tone)}">${esc(lastName(hit.batter.name))}</strong><span class="hr-compact-detail"> · ${esc([hit.number && `${suffix(Number(hit.number))} HR`, hit.far && `${hit.far} ft`, `inning ${hit.inning}`].filter(Boolean).join(" · "))}</span></div>
      <div class="hr-copy"><div class="hr-name" style="color:${bright(tone)}">${esc(hit.batter.name)} ${kind}${hit.runs === 4 ? "" : " Homerun"}</div><div class="hr-meta">${lines.map(esc).join("\n")}</div></div>
      <div class="hr-rating" title="${hit.score == null ? "Season home runs" : `Home run grade: ${Math.round(hit.score)} of 1000`}">${hit.score == null ? esc(hit.number ? `#${hit.number}` : "HR") : letter(hit.score)}</div></div>`;
  }).join("") || '<div class="lineup-empty">No home runs on this day.</div>';
}

// ---------- leaders ----------
const LOW = new Set(["era", "whip", "hr9"]);
const RATES = new Set(["avg", "obp", "slg", "ops", "era", "whip", "k9"]);
const BOARDS = [["Batting Leaders", "Hits, average, power, and speed", "hit", [["h", "Hits"], ["avg", "AVG"], ["hr", "HR"], ["rbi", "RBI"], ["slg", "SLG"], ["ops", "OPS"], ["sb", "SB"]]],
  ["Pitching Leaders", "Run prevention and strikeout pace", "pit", [["so", "K"], ["era", "ERA"], ["whip", "WHIP"], ["k9", "K/9"], ["w", "Wins"], ["sv", "Saves"], ["ip", "IP"]]]];
const COLUMNS = {
  hit: [["g", "G"], ["pa", "PA"], ["ab", "AB"], ["r", "R"], ["h", "H"], ["d", "2B"], ["t", "3B"], ["hr", "HR"], ["rbi", "RBI"], ["sb", "SB"], ["bb", "BB"], ["so", "SO"], ["avg", "AVG"], ["obp", "OBP"], ["slg", "SLG"], ["ops", "OPS"]],
  pit: [["g", "G"], ["w", "W"], ["l", "L"], ["sv", "SV"], ["hld", "HLD"], ["ip", "IP"], ["h", "H"], ["er", "ER"], ["hr", "HR"], ["bb", "BB"], ["so", "SO"], ["era", "ERA"], ["whip", "WHIP"], ["k9", "K/9"]],
};
const RANGES = [["season", "Season"], ["7", "Last 7 days"], ["14", "Last 14 days"], ["30", "Last 30 days"]];
const value = (one, key) => { const n = key === "ip" ? innings(one.ip) : parseFloat(one[key]); return Number.isFinite(n) ? n : LOW.has(key) ? Infinity : -Infinity; };
const order = (list, key, up = LOW.has(key)) => [...list].sort((a, b) => (key === "name" ? a.name.localeCompare(b.name) * (up ? 1 : -1) : (value(a, key) - value(b, key)) * (up ? 1 : -1) || (b.pa ?? 0) - (a.pa ?? 0)));
// Rate stats need playing time: 3.1 plate appearances or 1 inning per team game in Japan, 2.7 and 0.8 in the winter leagues.
const needs = () => (state.league.id ? { hit: 2.7, pit: 0.8 } : { hit: 3.1, pit: 1 });
async function people(range = state.range) {
  const last = state.games.filter((one) => one.type === "R" && one.state === "final").at(-1)?.date, span = range === "season" || !last ? null : [shiftDay(last, 1 - Number(range)), last];
  const [hit, pit] = await Promise.all([state.league.source.hitters(span), state.league.source.pitchers(span)]), played = {};
  for (const one of state.games) if (one.type === "R" && one.state === "final" && (!span || one.date >= span[0])) for (const id of [one.home.id, one.away.id]) played[id] = (played[id] ?? 0) + 1;
  const need = needs(), mark = (kind) => (one) => ({ ...one, enough: (kind === "hit" ? one.pa : innings(one.ip)) >= need[kind] * (played[one.team] ?? 0) });
  return { span, hit: hit.map(mark("hit")), pit: pit.map(mark("pit")) };
}
const POSITIONS = [["", "All"], ["C", "C"], ["1B", "1B"], ["2B", "2B"], ["3B", "3B"], ["SS", "SS"], ["MIF", "Middle IF"], ["OF", "OF"], ["DH", "DH"]];
const plays = (pos, want) => !want || (want === "MIF" ? /^(2B|SS)$/ : want === "OF" ? /^(OF|LF|CF|RF)$/ : new RegExp(`^${want}$`)).test(pos);
let pools = null;
const pages = {}; // which leader each card starts from
async function drawLeaders(current) {
  const ready = await people();
  if (!current()) return;
  const now = today(state.league.zone), rivals = state.team && state.team !== "today" ? new Set([state.team]) : null;
  const playing = new Set(state.games.filter((one) => one.date === now && one.state !== "off").flatMap((one) => [one.home.id, one.away.id]));
  const here = (one) => (state.team === "today" ? playing.has(one.team) : !rivals || rivals.has(one.team));
  pools = { hit: ready.hit.filter((one) => here(one) && plays(one.pos, state.pos)), pit: state.pos ? [] : ready.pit.filter(here), span: ready.span };
  const choice = (name, key, list) => `<label class="leaders-filter"><span>${name}</span><select data-set="${key}">${list.map(([id, label]) => `<option value="${esc(id)}"${id === state[key] ? " selected" : ""}>${esc(label)}</option>`).join("")}</select></label>`;
  const clubs = Object.values(state.teams).sort((a, b) => a.name.localeCompare(b.name)).map((one) => [one.id, one.name]);
  $("#leadersToolbar").innerHTML = choice("Team", "team", [["", "League"], ...(playing.size ? [["today", "Playing today"]] : []), ...clubs]) + (state.league.source.ranges ? choice("Range", "range", RANGES) + choice("Pos", "pos", POSITIONS) : "") + choice("Min PA/IP", "need", [["qualified", "Qualified"], ["all", "All"]])
    + `<div class="leaders-context">${ready.span ? `${sayDay(ready.span[0])} to ${sayDay(ready.span[1])}` : `${esc(state.league.source.label)} season leaders`} across ${esc(state.league.code)}</div>`;
  const page = $("#leadersPage"), scroll = $(".leaders-shell", page)?.scrollTop ?? 0;
  page.innerHTML = `<div class="leaders-shell">${BOARDS.filter(([, , kind]) => pools[kind].length).map(([title, about, kind, boards]) => `<section class="leaders-section"><div class="leaders-section-header"><span class="leaders-section-title">${title}</span><span class="leaders-section-subtitle">${about}</span></div><div class="leaders-card-grid">${boards.map(([key, name]) => `<article class="leader-card" data-board="${kind}:${key}:${name}"></article>`).join("")}</div></section>`).join("") || empty("Nobody fits those filters.")}
    <section class="leaders-section team-stats-section"><div class="leaders-section-header"><div><span class="leaders-section-title">Every Player</span><span class="leaders-section-subtitle">Choose a column to sort</span></div><span class="all-kind"><button type="button" class="team-stats-division-toggle" data-all="hit">Hitters</button><button type="button" class="team-stats-division-toggle" data-all="pit">Pitchers</button></span></div><div id="everyone"></div></section></div>`;
  $$("[data-board]", page).forEach(drawBoard);
  drawEveryone();
  $(".leaders-shell", page).scrollTop = scroll;
}
function drawBoard(box) {
  const [kind, key, name] = box.dataset.board.split(":"), pool = state.need === "qualified" && RATES.has(key) ? pools[kind].filter((one) => one.enough) : pools[kind];
  const top = order(pool, key).filter((one) => Number.isFinite(value(one, key)) && (LOW.has(key) || value(one, key) > 0)).slice(0, 10).map((one, i) => ({ ...one, rank: i + 1 }));
  const from = top.length ? (((pages[name] ?? 0) % top.length) + top.length) % top.length : 0, [first, ...rest] = [...top.slice(from), ...top.slice(0, from)];
  const line = (one) => (kind === "hit" ? `AVG ${one.avg} | SLG ${one.slg} | OPS ${one.ops} | HR ${one.hr} | RBI ${one.rbi}` : `ERA ${one.era} | WHIP ${one.whip} | K ${one.so} | IP ${one.ip} | W-L ${one.w}-${one.l}`);
  box.innerHTML = `<header class="leader-card-header"><span class="leader-card-label">${name}</span><span class="leader-card-meta">${kind === "hit" ? "hitting" : "pitching"} ${top.length > 1 ? `<button type="button" data-page="1" aria-label="Next leader">${from + 1}/${top.length} ›</button>` : ""}</span></header>
    <div class="leader-card-board"><div class="leader-card-body">${first ? `<section class="leader-spotlight is-clickable" data-player="${esc(first.id)}" role="button" tabindex="0" style="--team-color:${color(first.team)}"><div class="leader-spotlight-main"><div class="leader-spotlight-media">${portrait(first.id, first.team, "leader-spotlight-avatar")}<img class="leader-spotlight-logo" src="${logoOf(first.team)}" alt=""></div>
      <div class="leader-spotlight-copy"><div class="leader-spotlight-name-row"><span class="leader-spotlight-team">${esc(abbr(first.team))}</span><span class="leader-spotlight-name">${esc(first.name)}</span></div><div class="leader-spotlight-summary">${line(first)}</div></div></div>
      <div class="leader-spotlight-value-wrap"><div class="leader-spotlight-value">${esc(first[key])}</div><div class="leader-spotlight-value-label">${name}</div></div></section>
      <ol class="leader-list">${rest.map((one) => `<li class="leader-item is-clickable" data-player="${esc(one.id)}" role="button" tabindex="0"><span class="leader-rank">${one.rank}</span><div class="leader-avatar-wrap">${portrait(one.id, one.team, "leader-avatar")}<img class="leader-team-logo" src="${logoOf(one.team)}" alt=""></div>
        <div class="leader-player"><div class="leader-player-top"><span class="leader-team-chip" style="--team-color:${bright(color(one.team))}">${esc(abbr(one.team))}</span><span class="leader-name">${esc(one.name)}</span></div><span class="leader-detail">${esc(team(one.team)?.name ?? "")}</span></div><span class="leader-value">${esc(one[key])}</span></li>`).join("")}</ol>` : '<div class="leader-empty">No leaders yet for this filter.</div>'}</div></div>`;
}
function drawEveryone() {
  const kind = state.all, columns = COLUMNS[kind], [key, up] = state.allSort ?? [kind === "hit" ? "pa" : "ip", false], list = order(pools[kind], key, up), shown = state.every ? list : list.slice(0, 25);
  for (const one of $$("[data-all]")) one.classList.toggle("active", one.dataset.all === kind);
  const head = (id, name) => `<th><button type="button" class="team-stats-sort-btn${id === key ? " active" : ""}" data-allsort="${id}"><span>${name}</span><span class="team-stats-sort-indicator">${id === key ? (up ? "▲" : "▼") : ""}</span></button></th>`;
  $("#everyone").innerHTML = `<div class="team-stats-table-wrap"><table class="team-stats-table"><thead><tr>${head("name", "Player")}${columns.map(([id, name]) => head(id, name)).join("")}</tr></thead><tbody>${shown.map((one) => `<tr><td><div class="team-stats-team" data-player="${esc(one.id)}" role="button" tabindex="0"><img src="${logoOf(one.team)}" alt=""><span style="color:${bright(color(one.team))}">${esc(abbr(one.team))}</span><small>${esc(one.name)}</small></div></td>${columns.map(([id]) => `<td>${esc(one[id] ?? "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${shown.length < list.length ? `<button type="button" class="toolbar-btn show-all" data-every>Show all ${list.length}</button>` : ""}`;
}

// ---------- team stats ----------
const TEAM_COLUMNS = [["abbr", "Team"], ["pct", "Record"], ["gb", "GB"], ["ten", "L10"], ["dif", "Run Dif"], ["rs", "R"], ["ra", "RA"], ["hr", "HR"], ["sb", "SB"], ["lob", "LOB"], ["avg", "AVG"], ["slg", "SLG"], ["ops", "OPS"], ["era", "ERA"], ["whip", "WHIP"], ["e", "E"], ["kp", "K (P)"], ["kh", "K (H)"], ["bbp", "BB (P)"], ["bbh", "BB (H)"]];
async function drawTeams(current) {
  const extra = await state.league.source.teamStats();
  if (!current()) return;
  const groups = table().map(({ group, rows }) => ({ group, rows: rows.map((r) => ({ ...r, ...extra[r.team.id], abbr: r.team.abbr, dif: r.rs - r.ra })) })), any = groups[0].rows[0], columns = TEAM_COLUMNS.filter(([key]) => any[key] != null), [key, way] = state.sort;
  const cell = (r, id) => ({ abbr: () => teamCell(r.team), pct: () => `${r.w}-${r.l}${r.t ? `-${r.t}` : ""}`, gb: () => (r.gb > 0 ? r.gb.toFixed(1) : "-"), dif: () => `${r.dif > 0 ? "+" : ""}${r.dif}` })[id]?.() ?? esc(r[id]);
  const by = (a, b) => (key === "abbr" ? a.abbr.localeCompare(b.abbr) : parseFloat(a[key]) - parseFloat(b[key])) * way;
  $("#teamStatsPage").innerHTML = `<div class="leaders-shell team-stats-shell"><section class="leaders-section team-stats-section"><div class="leaders-section-header"><div><span class="leaders-section-title">Team Stats</span><span class="leaders-section-subtitle">${Object.keys(state.teams).length} teams | ${esc(state.league.source.label)} regular season</span></div></div>
    ${groups.map(({ group, rows }) => `<section class="team-stats-division"><header class="team-stats-division-head"><strong>${group ? `${esc(group)} League` : esc(state.league.code)}</strong><span>${rows.length} teams</span></header><div class="team-stats-table-wrap"><table class="team-stats-table"><thead><tr>${columns.map(([id, name]) => `<th><button type="button" class="team-stats-sort-btn${id === key ? " active" : ""}" data-teamsort="${id}"><span>${name}</span><span class="team-stats-sort-indicator">${id === key ? (way > 0 ? "▲" : "▼") : ""}</span></button></th>`).join("")}</tr></thead>
      <tbody>${[...rows].sort(by).map((r) => `<tr>${columns.map(([id]) => `<td>${cell(r, id)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>`).join("")}</section></div>`;
}

// ---------- playoff picture ----------
// Each round is { name, best, series: [{ teams: [{ id, seed, wins } or { note }], need, done }] }. Real results replace the projection as they come.
function bracket(group, rows) {
  const { league } = state, post = state.games.filter((one) => one.round && !one.open), seed = (n) => ({ id: rows[n - 1].team.id, seed: n, wins: 0 }), tbd = (note) => ({ note });
  const plan = {
    lidom: [["Round Robin", "18 games", [[1, 2, 3, 4]]], ["Final", "Bo7", [["RR first", "RR second"]]]],
    lvbp: [["Round Robin", "16 games", [[1, 2, 3, 4, 5]]], ["Final", "Bo7", [["RR first", "RR second"]]]],
    lbprc: [["Semifinals", "Bo7", [[1, 4], [2, 3]]], ["Final", "Bo7", [["1/4 winner", "2/3 winner"]]]],
    lmp: [["First Round", "Bo7", [[1, 8], [4, 5], [2, 7], [3, 6]]], ["Semifinals", "Bo7", [["Winner", "Winner"], ["Winner", "Winner"]]], ["Final", "Bo7", [["SF winner", "SF winner"]]]],
    npb: [["First Stage", "Bo3", [[2, 3]]], ["Final Stage", "Bo6", [[1, "First stage winner"]]]],
  }[league.key];
  const mine = new Set(rows.map((row) => row.team.id)), taken = new Set(), rounds = [];
  plan.forEach(([name, best, series], i) => {
    const robin = /robin/i.test(name), final = i === plan.length - 1 && league.key !== "npb";
    const played = post.filter((one) => mine.has(one.home.id) && mine.has(one.away.id) && (league.key === "npb" ? new RegExp(i ? "CS Final" : "CS First") : robin ? /robin/i : final ? /final|champ/i : i ? /semi/i : /quarter|first|wild|semi|division/i).test(one.round) && !(final && /semi|quarter/i.test(one.round)) && !taken.has(one));
    played.forEach((one) => taken.add(one));
    if (!played.length) return rounds.push({ name, best, series: series.map((teams) => ({ teams: teams.map((one) => (typeof one === "number" ? seed(one) : tbd(one))) })) });
    const pairs = new Map();
    for (const one of played) {
      const key = robin ? "all" : [one.home.id, one.away.id].sort().join();
      if (!pairs.has(key)) pairs.set(key, { wins: {}, lost: {}, open: false });
      const it = pairs.get(key);
      for (const side of [one.home, one.away]) it.wins[side.id] ??= league.key === "npb" && i === 1 && rows[0].team.id === side.id ? 1 : 0;
      if (one.state === "final" && one.home.score !== one.away.score) { const [win, lose] = one.home.score > one.away.score ? [one.home.id, one.away.id] : [one.away.id, one.home.id]; it.wins[win]++; it.lost[lose] = (it.lost[lose] ?? 0) + 1; } else if (one.state !== "final") it.open = true;
    }
    rounds.push({ name, best, series: [...pairs.values()].map((it) => { const list = Object.entries(it.wins).map(([id, wins]) => ({ id, wins, lost: it.lost[id] ?? 0, seed: rows.findIndex((row) => row.team.id === id) + 1 })).sort((a, b) => b.wins - a.wins || a.seed - b.seed); return { teams: list, real: true, done: !it.open, robin }; }) });
  });
  return rounds;
}
function seriesHtml(name, best, one, big = "") {
  const need = Math.ceil(Number(best.match(/Bo(\d)/)?.[1] ?? 0) / 2) + (best === "Bo6" ? 1 : 0), won = one.real && one.done && !one.robin;
  const status = !one.real ? "Projected" : one.done ? "Final" : "In progress";
  return `<article class="ps-series ${one.real ? (one.done ? "is-final" : "is-live") : "is-pending"} ${big}"><header><span>${esc(name)} · ${best}</span><b>${status}</b></header>${one.teams.map((t, i) => (t.id ? `<div class="ps-team${won && i === 0 ? " is-winner" : won ? " is-eliminated" : ""}" style="--team-color:${color(t.id)}" role="button" tabindex="0" data-team="${esc(t.id)}"><span class="ps-seed">${t.seed || ""}</span><img src="${logoOf(t.id)}" alt=""><span class="ps-team-name"><strong>${esc(abbr(t.id))}</strong><small>${one.robin ? `${t.wins}-${t.lost}` : record(t.id, "9999")}</small></span>${need && !one.robin ? `<span class="ps-pips">${Array.from({ length: need }, (_, n) => `<i class="${n < t.wins ? "is-on is-won won" : ""}"></i>`).join("")}</span>` : ""}</div>` : `<div class="ps-team is-tbd"><span class="ps-seed">–</span><span class="ps-logo-blank"></span><span class="ps-team-name"><strong>TBD</strong><small>${esc(t.note)}</small></span></div>`)).join("")}<footer>${one.real ? (won ? `${esc(abbr(one.teams[0].id))} won ${one.teams[0].wins}-${one.teams[1]?.wins ?? 0}` : status) : "Projected"}</footer></article>`;
}
async function drawPlayoffs(current) {
  const { league } = state, src = league.source, caribbean = league.id ? (await winterDates(src.year).catch(() => ({})))[162] : null;
  if (!current()) return;
  const groups = table(), japan = groups.length > 1, over = state.games.some((one) => one.round && !one.open && one.state === "final");
  const side = ({ group, rows }, flip) => { const rounds = bracket(group, rows); if (flip) rounds.reverse(); const most = Math.max(...rounds.map((one) => one.series.length));
    return `<section class="ps-league-card ps-league-card-${flip ? "NL" : "AL"}"><h3>${group ? `${esc(group)} League` : esc(league.name)}</h3><div class="ps-league-bracket" style="--ps-rounds:${rounds.length}">${rounds.map((one) => `<div class="ps-round-col" style="--ps-slot-count:${one.series.length}"><span class="ps-round-label">${one.name}</span><div class="ps-round-slots">${one.series.map((it) => seriesHtml(one.name, one.best, it)).join("")}</div></div>`).join("")}</div></section>`; };
  let middle = "";
  if (japan) {
    const last = state.games.filter((one) => /nippon/i.test(one.round) && one.state === "final"), wins = {};
    for (const one of last) { for (const id of [one.home.id, one.away.id]) wins[id] ??= 0; if (one.home.score !== one.away.score) wins[one.home.score > one.away.score ? one.home.id : one.away.id]++; }
    const teams = Object.entries(wins).map(([id, n]) => ({ id, wins: n, seed: groups.flatMap((part) => part.rows.map((row, i) => [row.team.id, i + 1])).find(([one]) => one === id)?.[1] })).sort((a, b) => b.wins - a.wins);
    middle = `<div class="ps-ws-hub"><span class="ps-round-label">Nippon Series</span>${seriesHtml("Nippon Series", "Bo7", teams.length ? { real: true, done: teams[0].wins >= 4, teams } : { teams: [{ note: "Central champion" }, { note: "Pacific champion" }] }, "is-feature")}</div>`;
  }
  const hunt = groups.map(({ group, rows }) => ({ group, last: rows[league.cut - 1], rows: rows.slice(league.cut) })), long = Math.max(...hunt.map((one) => one.rows.length)), sure = !league.caution, finished = groups.every(({ rows }) => rows.every((one) => !one.left));
  const start = state.season.playoffs, day = sayDay(state.games.filter((one) => one.state === "final").at(-1)?.date ?? today(league.zone), { month: "short", day: "numeric" });
  $("#hrLeaderboardPage").innerHTML = `<div class="leaders-shell hr-leaderboard-shell playoff-picture-shell ps-shell${japan ? "" : " is-one-league"}"><section class="leaders-section playoff-picture-section ps-section"><div class="playoff-picture-poster-head ps-head"><span>${over ? `The ${esc(src.label)} postseason` : "If the postseason started today"}</span><strong class="ps-title">Playoff Picture</strong><small>${day} | ${esc(league.format)}${start && !over ? ` Starts ${sayDay(start)}.` : ""}${league.caution ? ` ${esc(league.caution)}` : ""}</small></div>
    <div class="ps-canvas"><div class="ps-bracket-grid" style="--ps-al-rounds:${japan ? 2 : 3}">${side(groups[0])}${middle}${japan ? side(groups[1], true) : ""}</div></div>
    <section class="hr-leaderboard-table-section playoff-hunt-card"><h3>${finished ? "Missed Out" : "In The Hunt"}</h3><div class="hr-leaderboard-table-wrap playoff-table-wrap playoff-hunt-wrap"><table class="hr-leaderboard-table playoff-table playoff-hunt-table${japan ? " playoff-combined-hunt-table" : ""}"><thead>${japan ? `<tr class="playoff-hunt-league-row">${hunt.map((one) => `<th colspan="5">${esc(one.group)}</th>`).join("")}</tr>` : ""}<tr>${hunt.map(() => `<th>Team</th><th>GB of ${suffix(league.cut)}</th><th>Record</th><th>Left</th><th>${sure ? "E#" : "L10"}</th>`).join("")}</tr></thead>
      <tbody>${Array.from({ length: long }, (_, i) => `<tr>${hunt.map(({ rows, last }) => { const r = rows[i]; if (!r) return "<td colspan='5'></td>"; const gb = (last.w - r.w + (r.l - last.l)) / 2, number = r.w + r.left + 1 - last.w; return `<td class="name-cell"><span class="playoff-team-cell" data-team="${esc(r.team.id)}" role="button" tabindex="0" style="--team-color:${color(r.team.id)}"><img src="${logoOf(r.team.id)}" alt=""><span><strong>${esc(r.team.abbr)}</strong><small>${esc(r.team.name)}</small></span></span></td><td class="score-cell">${gb > 0 ? gb.toFixed(1) : "0.0"}</td><td>${r.w}-${r.l}${r.t ? `-${r.t}` : ""}</td><td>${r.left}</td><td>${sure ? (number > 0 && r.left ? number : "Out") : r.ten}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div></section>
    ${caribbean?.regularSeasonStartDate ? `<p class="scores-note">The Caribbean Series follows, ${sayDay(caribbean.regularSeasonStartDate)} to ${sayDay(caribbean.seasonEndDate ?? caribbean.regularSeasonEndDate)}.</p>` : ""}</section></div>`;
}

// ---------- clicks ----------
document.addEventListener("click", (event) => {
  const on = (key) => event.target.closest(`[data-${key}]`);
  let hit;
  if (!event.target.closest(".picker")) $(".picker").classList.remove("is-open");
  if ((hit = on("league"))) return choose(Number(hit.dataset.league));
  if ((hit = on("untrack"))) return track({ id: hit.dataset.untrack });
  if ((hit = on("rail"))) return railButton(hit);
  if ((hit = on("tab"))) return go(hit.dataset.tab, state.date);
  if ((hit = on("day")) && hit.dataset.day) return go(state.tab, hit.dataset.day);
  if ((hit = on("page"))) { const box = hit.closest("[data-board]"), name = box.dataset.board.split(":")[2]; pages[name] = (pages[name] ?? 0) + 1; return drawBoard(box); }
  if ((hit = on("teamsort"))) { const key = hit.dataset.teamsort, way = key === "abbr" || LOW.has(key) || key === "gb" ? 1 : -1; state.sort = [key, state.sort[0] === key ? -state.sort[1] : way]; return draw(); }
  if ((hit = on("allsort"))) { const key = hit.dataset.allsort; state.allSort = [key, state.allSort?.[0] === key ? !state.allSort[1] : key === "name" || LOW.has(key)]; return drawEveryone(); }
  if ((hit = on("all"))) { Object.assign(state, { all: hit.dataset.all, allSort: null, every: false }); return drawEveryone(); }
  if (on("every")) { state.every = true; return drawEveryone(); }
  if (on("again")) return route();
  if (event.target.closest("#searchBtn")) return openSearch();
  if (event.target.closest("#helpBtn")) return openHelp();
  if (event.target.closest("#playerTrackerCopyBtn")) return navigator.clipboard?.writeText(tracked.filter((one) => one.league === state.league.key).map((one) => one.name).join("\n"));
  if (cardClick(event)) return;
  if ((hit = on("player")) && hit.dataset.player) return openPlayer(hit.dataset.player);
  if ((hit = on("team"))) return openTeam(hit.dataset.team);
  if ((hit = on("game"))) return openGame(hit.dataset.game);
});
document.addEventListener("keydown", (event) => { if ((event.key === "Enter" || event.key === " ") && event.target.matches("[role=button]:not(button)")) { event.preventDefault(); event.target.click(); } if (event.key === "Escape") closeCards(); });
document.addEventListener("change", (event) => {
  if (event.target.id === "dateInput" && event.target.value) go(state.tab, event.target.value);
  if (event.target.matches("[data-set]")) { state[event.target.dataset.set] = event.target.value; state.every = false; draw(); }
});
function railButton(button) {
  const what = button.dataset.rail;
  if (what === "swap") { keep("swap", !keep("swap")); return dressRail(); }
  if (what === "order") { best = !best; button.textContent = best ? "best first" : "latest first"; return showFeed(); }
  keep(what, !keep(what)); dressRail();
}
function dressRail() {
  const swap = !!keep("swap");
  $("#betDisplay").style.order = swap ? 3 : 2; $("#hrDisplay").style.order = swap ? 2 : 3;
  $("#rail").dataset.railOrder = swap ? "hr-first" : "tracker-first";
  for (const id of ["betDisplay", "hrDisplay"]) { $(`#${id}`).classList.toggle("is-compact", !!keep(id)); $(`[data-rail="${id}"]`).setAttribute("aria-pressed", !!keep(id)); }
}

// ---------- staying current ----------
let refreshed = Date.now();
setInterval(async () => {
  const { league } = state;
  if (document.hidden || !league?.source.live || !state.season) return;
  if (Date.now() - refreshed < (state.day.some((one) => one.state === "live") ? 20e3 : 120e3)) return;
  refreshed = Date.now();
  try {
    const now = await season(league, true);
    if (state.league !== league) return;
    Object.assign(state, { season: now, games: now.games });
    if (state.tab === "scores") await draw(); else await loadDay();
    refreshGame();
  } catch { /* the next round tries again */ }
}, 5000);
