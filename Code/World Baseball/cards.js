// What opens on top of the page: a game, a player, a team, the search and the help.
const overlay = $("#lineupOverlay"), playerBox = $("#playerStatOverlay"), searchBox = $("#globalPlayerSearchOverlay");
let open = null; // the game card: { game, box, view, span, recent, pick, follow, ask }
let returnTo = null;
const show = (box) => { returnTo ??= document.activeElement; box.hidden = false; box.classList.add("open"); };
const hide = (box) => { box.hidden = true; box.classList.remove("open"); box.innerHTML = ""; };
function closeCards(all) {
  if (!playerBox.hidden) { hide(playerBox); playerAsk++; if (!all) return back(); }
  if (!searchBox.hidden) { hide(searchBox); if (!all) return back(); }
  if (!overlay.hidden) { stopReplay(); hide(overlay); open = null; }
  back();
}
function back() { if (overlay.hidden && playerBox.hidden && searchBox.hidden) { if (returnTo?.isConnected) returnTo.focus({ preventScroll: true }); returnTo = null; } }

// Where someone stands among the league's regulars, 1 to 99.
function standing(kind, one, get, low = false) {
  const need = needs()[kind], games = Math.max(...table().flatMap((part) => part.rows.map((row) => row.w + row.l + row.t)));
  const pool = [...(kind === "hit" ? state.bats : state.arms).values()].filter((each) => (kind === "hit" ? each.pa : innings(each.ip)) >= need * games * 0.35).map(get).filter(Number.isFinite), mine = get(one);
  if (pool.length < 8 || !Number.isFinite(mine)) return null;
  const share = pool.filter((n) => (low ? n > mine : n < mine)).length / pool.length;
  return Math.max(1, Math.min(99, Math.round(share * 98 + 1)));
}
const overall = (id) => { const bat = state.bats.get(id); return bat && bat.pa >= 30 ? standing("hit", bat, (one) => parseFloat(one.ops)) : null; };
const overallArm = (id) => { const arm = state.arms.get(id); return arm && innings(arm.ip) >= 10 ? standing("pit", arm, (one) => parseFloat(one.era), true) : null; };

// ---------- a game ----------
async function openGame(id) {
  let game = state.day.find((one) => one.id === id);
  const spot = state.games.find((one) => one.id === id) ?? game;
  if (!spot) return;
  open = { id, view: "lineups", span: state.league.source.ranges ? "7" : "season", pick: null, follow: true, last: {} };
  const mine = open, src = state.league.source;
  show(overlay);
  overlay.innerHTML = `<div class="lineup-backdrop" data-close></div><article class="lineup-modal"><div class="lineup-empty">Loading the game...</div></article>`;
  try {
    if (!game) { game = (await src.day(spot.date)).find((one) => one.id === id); game.date = spot.date; }
    mine.game = game;
    if (game.state === "live") mine.view = "live";
    await loadGame(mine);
    if (open === mine) { drawGame(); $(".lineup-close-btn", overlay)?.focus({ preventScroll: true }); }
  } catch (error) { if (open === mine) $(".lineup-modal", overlay).innerHTML = `<div class="lineup-empty">Couldn't load this game. ${esc(error.message)} <button type="button" class="toolbar-btn" data-close>Close</button></div>`; }
}
async function loadGame(mine) {
  const { game } = mine, src = state.league.source;
  mine.box = game.state === "off" || (game.state === "pre" && !state.league.id) ? null : await src.box(game.id).catch((error) => { if (game.state === "pre") return null; throw error; });
  // Before a lineup is posted, show the one each team used last.
  await Promise.all(["away", "home"].map(async (key, i) => {
    if (mine.box?.sides[i].bat.length) return;
    const club = game[key].id, before = state.games.filter((one) => one.state === "final" && one.date <= game.date && one.id !== game.id && [one.home.id, one.away.id].includes(club)).at(-1);
    const old = before && await src.box(before.id).catch(() => null);
    if (old) mine.last[key] = { side: old.sides[before.home.id === club ? 1 : 0], date: before.date };
  }));
  await loadSpan(mine);
}
async function loadSpan(mine) {
  if (mine.span === "season") { mine.recent = null; return; }
  const last = mine.game.date, list = await state.league.source.hitters([shiftDay(last, 1 - Number(mine.span)), last]).catch(() => []);
  mine.recent = new Map(list.map((one) => [one.id, one]));
}
async function refreshGame() {
  const mine = open;
  if (!mine?.game || overlay.hidden) return;
  const fresh = state.day.find((one) => one.id === mine.id);
  if (!fresh || (fresh.state !== "live" && mine.game.state === fresh.state)) return;
  mine.game = fresh;
  await loadGame(mine);
  if (open === mine) drawGame();
}
const sideOf = (i) => { const key = i ? "home" : "away", own = open.box?.sides[i]; return own?.bat.length ? { ...own, now: true } : { bat: [], pit: [], rest: [], ...open.last[key]?.side, now: false, date: open.last[key]?.date }; };
const nameTag = (person, text = surname(person)) => (person?.id ? `<button type="button" class="player-card-link" data-player="${esc(person.id)}">${esc(text)}</button>` : esc(text));

function drawGame() {
  const { game, view } = open, ids = [game.away.id, game.home.id], begun = game.state === "live" || game.state === "final", japan = !state.league.id;
  const scrolls = Object.fromEntries($$("[data-scroll]", overlay).map((node) => [node.dataset.scroll, node.scrollTop]));
  const views = [["lineups", "Lineups"], ["pitching", "Pitching"], ["roster", "Roster"], ...(open.box?.plays.length ? [["live", "Live"]] : [])];
  if (!views.some(([id]) => id === open.view)) open.view = "lineups";
  const windows = { 7: "L7", 14: "L14", season: "YTD" }, meet = state.games.filter((one) => one.state === "final" && one.id !== game.id && one.date <= game.date && ids.includes(one.home.id) && ids.includes(one.away.id)).slice(-5);
  const spot = state.day.findIndex((one) => one.id === game.id), step = (by) => state.day[(spot + by + state.day.length) % state.day.length]?.id ?? "";
  overlay.style.cssText = `${teamVars(ids[0], "away")};${teamVars(ids[1], "home")};--live-away-color:${color(ids[0])};--live-home-color:${color(ids[1])};--live-away-rgb:${rgb(color(ids[0]))};--live-home-rgb:${rgb(color(ids[1]))}`;
  overlay.innerHTML = `<div class="lineup-backdrop" data-close></div><article class="lineup-modal is-view-${open.view}" role="dialog" aria-label="${esc(`${abbr(ids[0])} at ${abbr(ids[1])}`)}">
    ${spot >= 0 && state.day.length > 1 ? `<button type="button" class="lineup-nav-btn lineup-nav-prev" data-open="${esc(step(-1))}" aria-label="Previous game">‹</button><button type="button" class="lineup-nav-btn lineup-nav-next" data-open="${esc(step(1))}" aria-label="Next game">›</button>` : ""}
    <header class="lineup-modal-header"><div class="lineup-modal-title-wrap"><span class="lineup-modal-matchup">${esc(abbr(ids[0]))} @ ${esc(abbr(ids[1]))} | ${esc([sayDay(game.date, { month: "short", day: "numeric" }), clock(game.at)].filter(Boolean).join(", "))}</span>
        ${japan ? "" : `<button type="button" class="lineup-recent-toggle" data-span title="Which games the hitters' numbers cover">${windows[open.span]}</button>`}
        ${meet.length ? `<span class="lineup-series-strip"><span class="lineup-series-games">${meet.map((one) => { const won = one.home.score > one.away.score ? one.home : one.away, tone = color(won.id); return `<button type="button" class="lineup-series-game" data-open="${esc(one.id)}" title="${esc(`${sayDay(one.date)}: ${abbr(one.away.id)} ${one.away.score}, ${abbr(one.home.id)} ${one.home.score}`)}" style="--series-winner:${tone};--series-outline:${bright(tone)};--series-fill:${bright(tone)};--series-light:#fff;--series-dark:${tone};--series-trim:#fff"><img class="lineup-series-winner-logo" src="${logoOf(won.id)}" alt=""><b class="lineup-series-score">${Math.max(one.home.score, one.away.score)}-${Math.min(one.home.score, one.away.score)}</b></button>`; }).join("")}</span></span>` : ""}</div>
      <div class="lineup-view-toggle" role="tablist">${views.map(([id, name]) => `<button type="button" class="lineup-view-btn${id === open.view ? " active" : ""}" data-view="${id}" role="tab" aria-selected="${id === open.view}">${name}</button>`).join("")}</div>
      <button class="lineup-close-btn" type="button" data-close aria-label="Close">x</button></header>
    <div class="lineup-modal-body" data-scroll="body">${{ lineups: lineupsHtml, pitching: pitchingHtml, roster: rosterHtml, live: liveHtml }[open.view](game, ids)}</div>
    ${open.view === "lineups" ? footHtml(game, begun) : ""}</article>`;
  for (const node of $$("[data-scroll]", overlay)) node.scrollTop = scrolls[node.dataset.scroll] ?? 0;
}
const scoreHtml = (game, ids) => { const begun = game.state === "live" || game.state === "final"; return `<div class="lineup-state-scoreboard"><span class="lineup-state-away-code" data-team="${esc(ids[0])}" style="color:${bright(color(ids[0]))}">${esc(abbr(ids[0]))}</span><span class="lineup-state-score">${begun ? game.away.score ?? 0 : ""}</span><span class="lineup-state-inning">${esc(when(game))}</span><span class="lineup-state-score">${begun ? game.home.score ?? 0 : ""}</span><span class="lineup-state-home-code" data-team="${esc(ids[1])}" style="color:${bright(color(ids[1]))}">${esc(abbr(ids[1]))}</span></div>`; };
const armFull = (arm) => (arm ? `${arm.gs === undefined ? "" : arm.gs * 2 >= arm.g ? "SP | " : "RP | "}IP ${arm.ip} | ERA ${arm.era} | WHIP ${arm.whip} | HR/9 ${arm.hr9} | K/9 ${arm.k9}` : "No innings in this league yet");
const didPitch = (one) => `${one.ip} IP, ${one.er} ER, ${one.so} K, ${one.bb} BB${one.n ? `, ${one.n} pitches` : ""}`;
const didBat = (one) => [`${one.h}-${one.ab}`, one.hr && `${one.hr} HR`, one.d && `${one.d} 2B`, one.t && `${one.t} 3B`, one.r && `${one.r} R`, one.rbi && `${one.rbi} RBI`, one.bb && `${one.bb} BB`, one.so && `${one.so} K`, one.sb && `${one.sb} SB`].filter(Boolean).join(" ");
const pill = (list) => { const real = list.filter(([, n]) => n != null); return real.length ? `<span class="lineup-row-edge-score lineup-rating-edge"><span class="lineup-overall-rating-pill" style="--lineup-rating:${real[0][1]}%" title="Season OPS against the league's regulars, 1 to 99">${real.map(([name, n]) => `<span class="lineup-overall-rating-half"><small>${name}</small><b>${n}</b></span>`).join("")}</span></span>` : ""; };

function lineupsHtml(game, ids) {
  const head = (i) => { const id = ids[i], key = i ? "home" : "away", row = rowOf(id, game.date);
    const info = `<div class="lineup-team-info-line">${streak(id, game.date, `lineup-team-streak ${key}-lineup-streak`)}<span class="lineup-team-last7">${row ? `L10 ${row.ten} | ${i ? "Home" : "Away"} ${(i ? row.home : row.away).join("-")} | R/G ${(row.rs / Math.max(1, row.w + row.l + row.t)).toFixed(1)} | RA/G ${(row.ra / Math.max(1, row.w + row.l + row.t)).toFixed(1)}` : ""}</span></div><div class="lineup-team-score-line"><span class="${key}-lineup-team" data-team="${esc(id)}" style="color:${bright(color(id))}">${esc(abbr(id))}</span><span class="lineup-team-last7">${esc(team(id) ? record(id, game.date) : "")}</span></div>`;
    const crest = `<img class="lineup-logo ${key}-lineup-logo" data-team="${esc(id)}" src="${logoOf(id)}" alt="">`;
    return i ? `<div class="lineup-team-header lineup-team-header-home"><div class="lineup-team-lines lineup-team-lines-home">${info}</div>${crest}</div>` : `<div class="lineup-team-header">${crest}<div class="lineup-team-lines">${info}</div></div>`; };
  return `<div class="lineup-modal-columns"><div class="lineup-matchup-strip">${head(0)}${scoreHtml(game, ids)}${head(1)}</div>${[0, 1].map((i) => lineupSide(game, ids[i], i)).join("")}</div>`;
}
function lineupSide(game, id, i) {
  const key = i ? "home" : "away", side = sideOf(i), begun = side.now && side.pit.length > 0, starter = begun ? side.pit[0] : game.prob?.[key], arm = state.arms.get(starter?.id), tone = bright(color(id));
  const rows = side.bat.filter((one) => one.slot).map((one) => {
    const year = state.bats.get(one.id), last = open.recent ? open.recent.get(one.id) : year, ops = parseFloat(last?.ops), heat = open.recent && Number.isFinite(ops) && last.pa >= 5 ? Math.max(-1, Math.min(1, (ops - 0.72) / 0.35)) : 0, power = Math.abs(heat);
    const look = power >= 0.2 ? ` class="light-lineup-ops-tone ${heat > 0 ? "lineup-row-hot" : "lineup-row-cold"}${one.sub ? " is-sub" : ""}" style="--lite-performance-rgb:${heat > 0 ? "255,119,32" : "37,140,255"};--lite-performance-strength:${power};--lite-performance-alpha:${power * 0.44};--lite-performance-soft-alpha:${power * 0.12};--lite-performance-border-alpha:${power * 0.8};--lite-performance-glow-alpha:${power * 0.2};--team-color:${color(id)}"` : one.sub ? ' class="is-sub"' : "";
    const stats = last ? `${last.h}-${last.ab} | AVG ${last.avg} | OPS ${last.ops} | XBH ${last.d + last.t + last.hr} | HR ${last.hr}` : open.recent ? "No at-bats in this span" : "";
    return `<li${look}><span class="lineup-slot">${one.sub ? "" : one.slot}</span><span class="lineup-name"><span class="lineup-name-text" title="${esc(one.name)}">${nameTag(one)}${one.bats ? `<span class="handedness-tag">${one.bats}</span>` : ""}</span><span class="lineup-dashboard-stats">${stats}</span></span><span class="lineup-pos">${esc(one.pos)}</span>${pill([["OVR", overall(one.id)]])}<span class="lineup-dashboard-stats lineup-row-recent-stats">${stats}</span>${side.now && (begun || one.ab) ? `<span class="lineup-today">${didBat(one)}</span>` : ""}</li>`;
  }).join("");
  return `<section class="lineup-modal-team ${key}-lineup" style="--team-logo-bg:${crestBg(id)};--team-text:${tone};--team-light:#fff;--team-dark:${color(id)};--team-trim:#fff">
    <div class="lineup-team-pitcher ${key}-lineup-pitcher"${starter?.id ? ` data-player="${esc(starter.id)}"` : ""}><span class="lineup-team-pitcher-label">Starter</span><span class="lineup-team-pitcher-main pitcher-priority-line"><span class="lineup-team-pitcher-name pitcher-priority-name" style="color:${tone}">${starter ? `${esc(surname(starter))}${starter.throws ? `<span class="handedness-tag">${starter.throws}</span>` : ""}${begun ? `<small class="pitcher-game-k">${starter.so} K</small>` : ""}` : "Not named"}</span>${arm && overallArm(arm.id) != null ? `<span class="lineup-pitcher-overall-shell" style="--team-color:${tone}"><span class="lineup-pitcher-overall-pill" title="Season ERA against the league's regulars, 1 to 99"><small>OVR</small><b>${overallArm(arm.id)}</b></span></span>` : ""}<span class="lineup-team-pitcher-meta pitcher-priority-meta">${starter ? armFull(arm) : ""}</span></span></div>
    ${side.now ? "" : `<p class="scores-note">${side.bat.length ? `Not posted yet. This is the lineup from ${sayDay(side.date, { month: "short", day: "numeric" })}.` : "No lineup yet."}</p>`}<ol class="lineup-list ${key}-lineup-list">${rows}</ol></section>`;
}
function footHtml(game, begun) {
  if (!begun) return "";
  const n = game.now, line = game.line, many = Math.max(9, line[0].length, line[1].length), plays = open.box?.plays.filter((one) => one.text) ?? [];
  const list = n ? plays.slice(-3).reverse() : plays.filter((one) => one.scoring);
  const dots = (on, of) => Array.from({ length: of }, (_, i) => `<span class="dot${i < on ? " on" : ""}"></span>`).join("");
  const score = `<table class="line-score"><thead><tr><th></th>${Array.from({ length: many }, (_, i) => `<th>${i + 1}</th>`).join("")}<th>R</th><th>H</th><th>E</th></tr></thead><tbody>${["away", "home"].map((key, s) => `<tr><th style="color:${bright(color(game[key].id))}">${esc(abbr(game[key].id))}</th>${Array.from({ length: many }, (_, i) => `<td class="${line[s][i] > 0 ? "ran" : ""}">${esc(line[s][i] ?? "")}</td>`).join("")}<td class="r">${esc(game[key].score ?? 0)}</td><td>${esc(game[key].h ?? "")}</td><td>${esc(game[key].e ?? "")}</td></tr>`).join("")}</tbody></table>`;
  return `<section class="lineup-live-details with-line"><section class="detail-col play-col"><h4>${n ? "Play" : list.length ? "Scoring" : "Game"}</h4><ul class="ticker" data-scroll="plays">${list.map((one) => `<li>${esc(`${one.top ? "T" : "B"}${one.inning}. ${one.text}`)}${one.scoring ? ` <b>${one.away}-${one.home}</b>` : ""}</li>`).join("") || `<li>${esc(["w", "l", "s"].map((k, i) => game.dec[k] && `${["Won", "Lost", "Save"][i]}: ${game.dec[k].name}`).filter(Boolean).join(". "))}</li>`}</ul></section>
    <section class="detail-col line-col"><h4>${esc([game.venue, open.box?.crowd && `${open.box.crowd.toLocaleString("en-US")} fans`].filter(Boolean).join(" · ") || "Line score")}</h4>${score}</section>
    ${n ? `<section class="detail-col count-col"><h4>Count</h4>${[["B", n.balls, 3], ["S", n.strikes, 2], ["O", n.outs, 2]].map(([name, on, of]) => `<div class="count-row"><span>${name}</span><div class="dots">${dots(on, of)}</div></div>`).join("")}</section>` : ""}</section>`;
}

function pitchingHtml(game, ids) {
  return `<div class="lineup-pitching-grid"><div class="lineup-matchup-strip lineup-pitching-matchup-strip">${scoreHtml(game, ids)}</div>${ids.map((id, i) => {
    const key = i ? "home" : "away", side = open.box?.sides[i] ?? { pit: [] }, used = new Map(side.pit.map((one) => [one.id || one.name, one])), tone = bright(color(id)), staff = [...state.arms.values()].filter((one) => one.team === id);
    // Japan's official pages do not say who started, so anyone averaging three innings counts as a starter.
    const starts = (one) => (one.gs == null ? innings(one.ip) / one.g >= 3 : one.gs * 2 >= one.g), starter = side.pit[0] ?? game.prob?.[key];
    const row = (one) => { const did = used.get(one.id); return `<li class="bullpen-item"><div class="bullpen-main pitcher-priority-line"><span class="bullpen-name pitcher-priority-name" style="--pitcher-name-color:${tone};color:${tone}">${nameTag(one)}</span><span class="bullpen-stats pitcher-priority-meta">${armFull(one).replace(/^.P \| /, "")}${one.sv ? ` | SV ${one.sv}` : ""}</span></div><div class="bullpen-today">${did ? didPitch(did) : side.pit.length ? "Unused in this game" : `${one.g} games, ${one.w}-${one.l}`}</div></li>`; };
    const pen = staff.filter((one) => !starts(one)), sum = (list, get) => list.reduce((n, one) => n + get(one), 0), ip = sum(pen, (one) => innings(one.ip));
    const by = (a, b) => (used.has(b.id) ? 1 : 0) - (used.has(a.id) ? 1 : 0) || innings(b.ip) - innings(a.ip);
    return `<section class="lineup-pitching-panel ${key}-pitching" style="--team-logo-bg:${crestBg(id)};--team-text:${tone};--team-dark:${color(id)};--team-light:#fff;--team-trim:#fff"><div class="lineup-pitching-header">Pitching | <span class="lineup-pitching-team-code" style="color:${tone}">${esc(abbr(id))}</span></div>
      <div class="current-pitcher-card"${starter?.id ? ` data-player="${esc(starter.id)}"` : ""}><div class="pitching-card-label">Starter</div><div class="pitching-card-main pitcher-priority-line"><div class="pitching-card-name pitcher-priority-name" style="color:${tone}">${starter ? esc(starter.name) : "Not named"}</div><div class="pitching-card-meta pitcher-priority-meta">${starter ? armFull(state.arms.get(starter.id)) : ""}</div></div></div>
      ${side.pit.length ? `<div class="lineup-pitching-subhead">In this game</div><ol class="pitching-history-list">${side.pit.map((one) => `<li><span class="pitching-history-name" style="color:${tone}">${nameTag(one, one.name)}</span><span class="pitching-history-meta">${didPitch(one)}${one.note ? ` ${esc(one.note)}` : ""}</span></li>`).join("")}</ol>` : ""}
      <div class="lineup-pitching-subhead">Starters</div><ul class="rotation-list">${staff.filter(starts).sort(by).map(row).join("")}</ul>
      <div class="bullpen-summary-card"><div class="bullpen-summary-label" style="color:${tone}">Bullpen</div><div class="bullpen-summary-window">Season</div><div class="bullpen-summary-grid"><span><b>IP</b>${ip.toFixed(1)}</span><span><b>ERA</b>${ip ? ((sum(pen, (one) => Number(one.er)) * 9) / ip).toFixed(2) : "-"}</span><span><b>WHIP</b>${ip ? (sum(pen, (one) => Number(one.h) + Number(one.bb)) / ip).toFixed(2) : "-"}</span><span><b>HR/9</b>${ip ? ((sum(pen, (one) => Number(one.hr)) * 9) / ip).toFixed(2) : "-"}</span><span><b>K/9</b>${ip ? ((sum(pen, (one) => Number(one.so)) * 9) / ip).toFixed(2) : "-"}</span></div></div>
      <div class="lineup-pitching-subhead">Relief</div><ul class="bullpen-list">${pen.sort(by).map(row).join("")}</ul></section>`;
  }).join("")}</div>`;
}
function rosterHtml(game, ids) {
  return `<div class="lineup-roster-grid">${ids.map((id, i) => {
    const side = sideOf(i), tone = bright(color(id)), key = i ? "home" : "away", rest = side.rest ?? [];
    const list = (people, kind) => people.map((one, n) => { const line = kind === "hit" ? batLine(one) : armLine(one); return `<li class="roster-status-item"><span class="roster-status-rank">${n + 1}</span><div class="roster-status-main"><span class="roster-status-name">${nameTag(one, one.name)}</span></div><span class="roster-status-chip">${esc(one.pos || "")}</span><div class="roster-status-meta">${esc(line || "No games in this league yet")}</div></li>`; }).join("") || '<li class="roster-status-item"><span class="roster-status-rank">--</span><div class="roster-status-meta">Nobody listed</div></li>';
    return `<section class="lineup-roster-panel ${key}-roster" style="--team-logo-bg:${crestBg(id)};--team-text:${tone};--team-color:${color(id)};--team-text-color:${tone};--team-dark:${color(id)};--team-light:#fff;--team-trim:#fff"><div class="lineup-pitching-header">Roster | <span class="lineup-roster-team-code" style="color:${tone}">${esc(abbr(id))}</span></div>
      <div class="lineup-pitching-subhead">${side.now ? "Not in this game" : "Sat out last time"}</div><ul class="sitting-list roster-status-list">${list(rest.filter((one) => !/P$/.test(one.pos ?? "")), "hit")}</ul><div class="lineup-pitching-subhead">Pitchers not used</div><ul class="injury-list roster-status-list">${list(rest.filter((one) => /P$/.test(one.pos ?? "")), "pit")}</ul></section>`;
  }).join("")}</div>`;
}

// ---- Live: the field, the strike zone and every pitch ----
const FIELD = `<defs><pattern id="mow" width="70" height="720" patternUnits="userSpaceOnUse" patternTransform="rotate(10 500 650)"><rect width="35" height="720" fill="#fff" opacity=".035"/><rect x="35" width="35" height="720" fill="#000" opacity=".035"/></pattern></defs>
  <path class="live-lab-svg-outfield" d="M500 650L185 335L286 191.2L500 110L714 191.2L815 335Z"/><path class="live-lab-svg-outfield-mow" fill="url(#mow)" d="M500 650L185 335L286 191.2L500 110L714 191.2L815 335Z"/><path class="live-lab-svg-warning-track" d="M185 335L286 191.2L500 110L714 191.2L815 335L792.1 357.9L700.3 220.5L500 142.4L299.7 220.5L207.9 357.9Z"/>
  <path class="live-lab-svg-foul" d="M500 650L185 335"/><path class="live-lab-svg-foul" d="M500 650L815 335"/><polygon class="live-lab-svg-infield-grass" points="500,650 585.9,564.1 500,478.2 414.1,564.1"/><polyline class="live-lab-svg-basepath" points="500,650 585.9,564.1 500,478.2 414.1,564.1 500,650"/><circle class="live-lab-svg-mound-dirt" cx="500" cy="568.3" r="12.2"/><rect class="live-lab-svg-rubber" x="490" y="565.3" width="20" height="6" rx="1.5"/><path class="live-lab-svg-home-dirt" d="M482.8 632.8Q500 672 517.2 632.8Q500 638 482.8 632.8"/>`;
// The service draws the park 250 wide with home plate at 125, 198. One of its units is about 2.5 feet.
const landed = (hit) => [500 + (hit.x - 125.4) * 3.37, 650 - (198.3 - hit.y) * 3.37];
const hitKind = (event) => (/home run/i.test(event) ? "is-homer" : /single|double$|triple$/i.test(event) && !/play/i.test(event) ? "is-hit" : "is-out");
function liveHtml(game, ids) {
  const { box } = open, plays = box.plays, live = game.state === "live";
  if (open.follow || !open.pick) open.pick = { play: plays.length - 1, pitch: -1 };
  const play = plays[open.pick.play], pitch = play.pitches.at(open.pick.pitch) ?? play.pitches.at(-1), own = plays.filter((one) => one.batter.id === play.batter.id), done = game.state === "final" && open.follow;
  const order = (i) => { const side = box.sides[i], tone = color(ids[i]), arm = side.pit.at(-1), year = state.arms.get(arm?.id);
    const current = new Map(); // the man in each spot now
    for (const one of side.bat) if (one.slot) current.set(one.slot, one);
    return `<aside class="live-lab-lineup live-lab-${i ? "home" : "away"}-side" style="--live-team-color:${tone};--team-logo-bg:${crestBg(ids[i])}"><header><strong style="color:${bright(tone)}">${esc(abbr(ids[i]))}</strong><span>Order</span></header>
      ${arm ? `<div class="live-lab-pitcher-card" data-player="${esc(arm.id)}" role="button" tabindex="0" style="--live-team-color:${tone}"><span>${live ? "Pitcher" : "Last pitcher"}</span><strong>${esc(arm.last)} ${arm.n ? `<span class="pitch-count-inline">(P${arm.n})</span>` : ""}</strong><em>${esc([arm.throws && `${arm.throws}HP`, `IP ${arm.ip}`, year && `ERA ${year.era}`, year && `WHIP ${year.whip}`].filter(Boolean).join(" | "))}</em></div>` : ""}
      <ol class="live-lab-lineup-list">${[...current.values()].map((one) => { const tag = !live ? "" : String(box.next?.up) === one.id ? "UP" : String(box.next?.deck) === one.id ? "DECK" : ""; return `<li class="${one.id === play.batter.id ? "is-selected" : ""}${tag === "DECK" ? " is-due" : ""}" data-batter="${esc(one.id)}" role="button" tabindex="0" style="--live-team-color:${tone}"><span class="live-lab-order">${one.slot}</span><strong>${esc(one.last)}</strong><em>${didBat(one)}</em><span class="live-lab-status-badge${tag ? " is-due" : ""}">${tag}</span></li>`; }).join("")}</ol></aside>`; };
  const traces = own.map((one, n) => { const on = one.at === play.at ? " is-selected" : "";
    if (!one.hit) return `<g class="live-lab-svg-plate-result${on}" data-play="${one.at}"><title>${esc(one.text)}</title><circle cx="${452 - n * 24}" cy="672" r="9"/><text x="${452 - n * 24}" y="675.5">${n + 1}</text></g>`;
    const [x, y] = landed(one.hit), lift = /grounds|ground|bunt/i.test(one.text) ? 20 : 170;
    return `<g class="live-lab-svg-contact ${hitKind(one.event)}${on}" data-play="${one.at}"><title>${esc(one.text)}</title><path d="M500 650Q${((500 + x) / 2).toFixed(1)} ${Math.min(y, 650) + (650 - y) / 2 - lift} ${x.toFixed(1)} ${y.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/><text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}">${n + 1}</text></g>`; }).join("");
  const bases = [[585.9, 564.1], [500, 478.2], [414.1, 564.1]].map(([x, y], i) => `<g class="live-lab-svg-base-group${(live && open.follow ? game.now?.bases : play.bases)?.[i] ? " is-occupied" : ""}" transform="translate(${x} ${y})"><rect class="live-lab-svg-base" x="-7" y="-7" width="14" height="14" transform="rotate(45)"/></g>`).join("");
  const dots = (on, of, kind) => Array.from({ length: of }, (_, i) => `<span class="live-lab-dot${i < on ? ` is-on ${kind}` : ""}"></span>`).join("");
  const count = live && open.follow ? game.now : { balls: pitch?.balls ?? 0, strikes: pitch?.strikes ?? 0, outs: play.count.outs ?? 0 };
  const place = (one) => { if (one.x == null || one.y == null) return ""; const x = Math.max(2, Math.min(98, 50 + (one.x / 0.708) * 32)), y = Math.max(2, Math.min(98, 50 - (one.y / 0.85) * 32)); return `left:${x.toFixed(1)}%;top:${y.toFixed(1)}%`; };
  const say = (one, i) => { const last = play.pitches[i - 1] ?? { balls: 0, strikes: 0 }; return one.kind === "inplay" ? "In play" : one.kind === "ball" ? `${one.balls}-${one.strikes} Ball` : `${one.balls}-${one.strikes} ${/foul/i.test(one.call) ? "Foul" : last.strikes === one.strikes ? one.call : "Strike"}`; };
  const metric = (name, v) => (v == null || v === "" ? "" : `<div class="live-lab-metric"><span>${name}</span><strong>${esc(v)}</strong></div>`);
  const at = play.pitches.indexOf(pitch);
  return `<div class="lineup-live-lab-grid" style="--live-away-color:${color(ids[0])};--live-home-color:${color(ids[1])}">${order(0)}
    <section class="live-lab-center"><div class="live-lab-score-strip"><span class="live-lab-score">${done || (live && open.follow) ? game.away.score ?? 0 : play.away}</span><strong>${done ? "Final" : live && open.follow ? esc(when(game)) : `${play.top ? "Top" : "Bot"} ${suffix(play.inning)}`}</strong><span class="live-lab-score">${done || (live && open.follow) ? game.home.score ?? 0 : play.home}</span></div>
      <section class="live-lab-field-shell"><div class="live-lab-field"><svg class="live-lab-field-svg" viewBox="-50 95 1100 595" role="img" aria-label="Where ${esc(play.batter.name)} hit the ball">${FIELD}<g>${traces}</g><g>${bases}</g></svg></div>
        ${open.follow ? "" : `<button class="live-lab-live-btn" type="button" data-live>${live ? "Live" : "Last play"}</button>`}<button class="live-lab-replay-btn" type="button" data-replay>${replay ? "Stop" : "Game Replay"}</button></section>
      <section class="live-lab-play"><div><span class="eyebrow">${live && open.follow ? "Current Matchup" : "Matchup"}</span><h3>${esc(play.batter.name)} vs ${esc(play.pitcher.name)}</h3></div><p>${esc(play.text || "At bat now.")}</p>
        <div class="live-lab-pitch-timeline">${play.pitches.map((one, i) => `<button type="button" class="live-lab-pitch-seq-chip is-${one.kind}${i === at ? " is-selected is-current" : ""}" data-pitch="${i}"><b>${i + 1}</b><span>${esc(say(one, i))}</span></button>`).join("")}</div>
        <div class="live-lab-outcomes">${own.map((one, n) => `<button type="button" class="live-lab-outcome-btn${one.at === play.at ? " is-selected" : ""}" data-play="${one.at}">${n + 1}. ${one.top ? "T" : "B"}${one.inning} ${esc(one.event || "At bat")}</button>`).join("")}</div></section>
      <section class="live-lab-pitch-row"><div class="live-lab-zone-card"><div class="live-lab-counts"><span>B</span><div class="live-lab-dots">${dots(count.balls, 4, "ball")}</div><span>S</span><div class="live-lab-dots">${dots(count.strikes, 3, "strike")}</div><span>O</span><div class="live-lab-dots">${dots(count.outs, 3, "out")}</div></div>
        <div class="live-lab-zone">${play.pitches.map((one, i) => (place(one) ? `<button type="button" class="live-lab-pitch-marker is-${one.kind}${i === at ? " is-selected is-current" : ""}" data-pitch="${i}" style="${place(one)}" title="${esc(one.call)}">${i + 1}</button>` : "")).join("")}</div></div>
        <div class="live-lab-metrics">${metric("No.", pitch && `#${at + 1}`)}${metric("Count", pitch && `${pitch.balls}-${pitch.strikes}`)}${metric("Call", pitch?.call)}${metric("Pitch", pitch?.type)}${metric("Velo", pitch?.speed && `${pitch.speed} mph`)}${metric("Spin", pitch?.spin)}${metric("Break", pitch?.brk && `${pitch.brk.toFixed(1)}"`)}${metric("EV", play.hit?.speed && `${play.hit.speed} mph`)}${metric("LA", play.hit?.angle != null ? `${play.hit.angle} deg` : "")}${metric("Dist", play.hit?.far && `${play.hit.far} ft`)}</div></section></section>${order(1)}</div>`;
}
let replay = 0;
function stopReplay() { clearInterval(replay); replay = 0; }
function toggleReplay() {
  if (replay) { stopReplay(); return drawGame(); }
  open.follow = false; open.pick = { play: 0, pitch: -1 };
  replay = setInterval(() => { if (!open || open.view !== "live" || open.pick.play >= open.box.plays.length - 1) { stopReplay(); if (open?.view === "live") { open.follow = true; drawGame(); } return; } open.pick = { play: open.pick.play + 1, pitch: -1 }; drawGame(); }, 1300);
  drawGame();
}

// Clicks that belong to the cards. Returns true when it handled one.
function cardClick(event) {
  const on = (key) => event.target.closest(`[data-${key}]`);
  let hit;
  if (on("close")) { closeCards(); return true; }
  if ((hit = on("track"))) { track({ id: hit.dataset.track, name: hit.dataset.name, team: hit.dataset.club, pitching: !!hit.dataset.pitching }); const kept = isTracked(hit.dataset.track); hit.textContent = kept ? "Tracking" : "Track"; hit.classList.toggle("active", kept); return true; }
  if ((hit = on("ptab"))) { for (const one of $$("[data-ptab]", playerBox)) one.classList.toggle("active", one === hit); for (const one of $$("[data-ppanel]", playerBox)) one.hidden = one.dataset.ppanel !== hit.dataset.ptab; return true; }
  if (!open?.game || overlay.hidden) return false;
  if ((hit = on("open"))) { stopReplay(); openGame(hit.dataset.open); return true; }
  if ((hit = on("view"))) { stopReplay(); open.view = hit.dataset.view; drawGame(); return true; }
  if (on("span")) { const mine = open; mine.span = { 7: "14", 14: "season", season: "7" }[mine.span]; loadSpan(mine).then(() => open === mine && drawGame()); return true; }
  if (on("replay")) { toggleReplay(); return true; }
  if (on("live")) { stopReplay(); open.follow = true; drawGame(); return true; }
  if ((hit = on("batter"))) { const last = open.box.plays.findLast((one) => one.batter.id === hit.dataset.batter); if (last) { stopReplay(); open.follow = false; open.pick = { play: last.at, pitch: -1 }; drawGame(); } return true; }
  if ((hit = on("play"))) { stopReplay(); open.follow = false; open.pick = { play: Number(hit.dataset.play), pitch: -1 }; drawGame(); return true; }
  if ((hit = on("pitch"))) { stopReplay(); open.follow = false; open.pick.pitch = Number(hit.dataset.pitch); drawGame(); return true; }
  return false;
}

// ---------- a player ----------
let playerAsk = 0;
const shell = (label, html, style = "") => `<div class="player-stat-backdrop" data-close></div><article class="player-stat-modal" role="dialog" aria-label="${esc(label)}" style="${style}">${html}</article>`;
const shellVars = (id) => { const tone = color(id); return `--player-team-primary:${tone};--player-team-secondary:${bright(tone)};--player-team-tertiary:${bright(tone)};--player-team-text:${bright(tone)}`; };
const grade = (n) => (n >= 95 ? "A+" : n >= 85 ? "A" : n >= 75 ? "A-" : n >= 65 ? "B+" : n >= 50 ? "B" : n >= 40 ? "B-" : n >= 28 ? "C+" : n >= 15 ? "C" : "D");
const plain = (head, rows) => `<table class="player-stat-table"><thead><tr>${head.map((one) => `<th>${one}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
function addUp(list, pitching) {
  const sum = (key) => list.reduce((n, one) => n + (Number(one[key]) || 0), 0);
  if (pitching) { const ip = list.reduce((n, one) => n + innings(one.ip), 0), outs = Math.round(ip * 3), per = (n) => (ip ? n.toFixed(2) : "-"); return { g: list.length, ip: `${Math.floor(outs / 3)}.${outs % 3}`, h: sum("h"), er: sum("er"), bb: sum("bb"), so: sum("so"), hr: list[0]?.hr == null ? null : sum("hr"), era: per((sum("er") * 9) / ip), whip: per((sum("h") + sum("bb")) / ip), k9: per((sum("so") * 9) / ip) }; }
  const ab = sum("ab"), full = list.some((one) => one.tb != null), on = ab + sum("bb") + sum("hbp") + sum("sf"), obp = (sum("h") + sum("bb") + sum("hbp")) / on, slg = sum("tb") / ab;
  return { g: list.length, ab, h: sum("h"), bb: sum("bb"), so: sum("so"), rbi: sum("rbi"), hr: sum("hr"), sb: full ? sum("sb") : null, avg: rate(sum("h") / ab), ...(full ? { obp: rate(obp), slg: rate(slg), ops: rate(obp + slg) } : {}) };
}
async function openPlayer(id) {
  const { league } = state, src = league.source, ask = ++playerAsk;
  if (!searchBox.hidden) hide(searchBox);
  show(playerBox);
  playerBox.innerHTML = shell("Player", '<div class="lineup-empty">Loading the player...</div>');
  try {
    if (!state.bats.size) await loadPeople(league);
    const bat = state.bats.get(id), arm = state.arms.get(id), pitching = !!arm && !(bat && bat.pa > arm.g * 4), here = pitching ? arm : bat, full = await src.player(id, pitching);
    if (ask !== playerAsk) return;
    const club = here?.team ?? "", kind = pitching ? "pit" : "hit", log = full.log, last = log[0];
    const rows = pitching ? [["g", "G"], ["ip", "IP"], ["h", "H"], ["er", "ER"], ["bb", "BB"], ["so", "K"], ["hr", "HR"], ["era", "ERA"], ["whip", "WHIP"], ["k9", "K/9"]] : [["g", "G"], ["ab", "AB"], ["h", "H"], ["bb", "BB"], ["so", "K"], ["rbi", "RBI"], ["hr", "HR"], ["sb", "SB"], ["avg", "AVG"], ["obp", "OBP"], ["slg", "SLG"], ["ops", "OPS"]];
    const fortnight = last ? addUp(log.filter((one) => one.date > shiftDay(last.date, -14)), pitching) : {}, few = pitching ? 5 : 10, latest = last ? addUp(log.slice(0, few), pitching) : {};
    // Best place on any leaderboard.
    const games = Math.max(...table().flatMap((part) => part.rows.map((row) => row.w + row.l + row.t))), pool = [...(pitching ? state.arms : state.bats).values()], enough = (one) => (pitching ? innings(one.ip) : one.pa) >= needs()[kind] * games;
    const place = here ? BOARDS[pitching ? 1 : 0][3].map(([key, name]) => { const list = order(RATES.has(key) ? pool.filter(enough) : pool, key), n = list.findIndex((one) => one.id === id); return { n: n < 0 ? 999 : list.findIndex((one) => one[key] === here[key]) + 1, name, total: here[key], key }; }).filter((one) => one.n <= 10 && Number(one.total) > 0).sort((a, b) => a.n - b.n)[0] : null;
    const marks = !here ? [] : pitching ? [["OVR", (one) => parseFloat(one.era), true], ["K", (one) => parseFloat(one.k9)], ["CTRL", (one) => (one.bb * 9) / innings(one.ip), true], ["HR AVD", (one) => parseFloat(one.hr9), true]] : [["OVR", (one) => parseFloat(one.ops)], ["PWR", (one) => one.slg - one.avg], ["CON", (one) => parseFloat(one.avg)], ["K AVD", (one) => one.so / one.pa, true]];
    const bars = marks.map(([name, get, low], i) => { const n = standing(kind, here, get, low); return n == null ? "" : `<div class="triangle-grade-bar${n >= 80 ? " is-elite" : ""}${i ? "" : " is-overall"}" title="Against the league's regulars: better than ${n}%"><div><span>${name}</span><b>${i ? grade(n) : n}</b></div><i><em style="width:${n}%"></em></i></div>`; }).join("");
    const pos = full.pos || here?.pos || (pitching ? "P" : ""), vs = (one) => `${one.home ? "vs" : "@"} ${team(one.vs)?.abbr ?? one.vs}`;
    const groups = []; // consecutive games against one opponent
    for (const one of log) { if (groups.at(-1)?.[0].vs !== one.vs) groups.push([]); groups.at(-1).push(one); }
    const clubBy = Object.fromEntries(Object.values(state.teams).map((one) => [one.abbr, one.id])), crest = (name) => (team(name) ? name : clubBy[name] ?? "");
    const series = groups.slice(0, 5).map((part) => { const sum = addUp(part, pitching), opp = crest(part[0].vs); return `<article class="pitcher-opponent-history-col batter-series-history-col" style="--opp-color:${color(opp)}"><img src="${logoOf(opp)}" alt="${esc(part[0].vs)}"><div class="batter-series-lines">${pitching ? `<b>${sum.ip} IP</b><span>ER ${sum.er}</span><span>K ${sum.so}</span><span>BB ${sum.bb}</span>` : `<b>${sum.h}-${sum.ab}</b><span>AVG ${sum.avg}</span><span>HR ${sum.hr}</span><span>RBI ${sum.rbi}</span>`}<span>${sayDay(part.at(-1).date, { month: "short", day: "numeric" })}</span></div></article>`; }).join("");
    const logHead = pitching ? [["ip", "IP"], ["h", "H"], ["er", "ER"], ["bb", "BB"], ["so", "K"], ["hr", "HR"]] : [["ab", "AB"], ["r", "R"], ["h", "H"], ["d", "2B"], ["t", "3B"], ["hr", "HR"], ["rbi", "RBI"], ["bb", "BB"], ["so", "K"], ["sb", "SB"]], logKeys = logHead.filter(([key]) => log.some((one) => one[key] != null));
    const yearKeys = COLUMNS[kind], line = (one, name) => `<tr><th>${name}</th>${yearKeys.map(([key]) => `<td>${esc(one[key] ?? "")}</td>`).join("")}</tr>`;
    playerBox.innerHTML = shell(full.name, `<header class="player-stat-header"><div class="player-stat-title"><strong style="color:${bright(color(club))}">${esc(full.name)}${full.hand ? `<span class="handedness-tag">${full.hand}</span>` : ""}</strong><span>${club ? `<button type="button" class="player-card-link" data-team="${esc(club)}">${esc(team(club)?.name ?? "")}</button>` : ""}${pos ? ` | ${esc(pos)}` : ""}</span></div>
        ${place ? `<div class="player-stat-leader-badges"><span class="player-stat-leader-ribbon"><b>${suffix(place.n)}</b><small>Rank</small></span><span class="player-stat-leader-ribbon"><b>${place.name}</b><small>Stat</small></span><span class="player-stat-leader-ribbon"><b>${esc(place.total)}</b><small>Total</small></span></div>` : ""}
        ${bars ? `<div class="player-stat-header-grade-bars">${bars}</div>` : ""}
        <div class="player-stat-tabs"><button type="button" class="player-stat-tab active" data-ptab="stats">Stats</button><button type="button" class="player-stat-tab" data-ptab="log">Game Log</button>${full.years.length || full.majors ? '<button type="button" class="player-stat-tab" data-ptab="career">Career</button>' : ""}<button type="button" class="player-stat-tab track-tab${isTracked(id) ? " active" : ""}" data-track="${esc(id)}" data-name="${esc(full.name)}" data-club="${esc(club)}" data-pitching="${pitching ? 1 : ""}">${isTracked(id) ? "Tracking" : "Track"}</button></div>
        <button class="player-stat-close" type="button" data-close aria-label="Close">x</button></header>
      <div class="player-stat-body" data-ppanel="stats"><section class="player-stat-left"><div class="player-stat-headshot-wrap">${full.photo ? `<img class="player-stat-headshot" src="${esc(full.photo)}" alt="">` : `<img class="player-stat-headshot is-logo" src="${logoOf(club)}" alt="">`}</div><div class="player-stat-bio">${full.bio.map(esc).join("<br>")}</div>
          ${last ? `<div class="player-stat-block"><div class="player-last-game"><div class="player-last-game-top"><span>LAST GAME</span><em>${sayDay(last.date, { month: "short", day: "numeric" })} ${esc(vs(last))}</em></div><div class="player-last-game-line"><b>${pitching ? `${last.ip} IP` : `${last.h}-${last.ab}`}</b></div><div class="player-last-game-chips">${(pitching ? [["ER", last.er], ["K", last.so], ["BB", last.bb]] : [["HR", last.hr], ["RBI", last.rbi], ["BB", last.bb], ["K", last.so]]).map(([name, n]) => `<span>${name} ${n ?? 0}</span>`).join("")}</div></div></div>` : ""}</section>
        <section class="player-stat-right"><div class="player-stat-block stat-main">${here ? `<table class="player-stat-table player-stat-comparison-table"><thead><tr><th>Stat</th><th>Season</th><th>14D</th><th>${few}G</th></tr></thead><tbody>${rows.map(([key, name]) => `<tr><th>${name}</th><td>${esc(here[key] ?? "--")}</td><td>${esc(fortnight[key] ?? "--")}</td><td>${esc(latest[key] ?? "--")}</td></tr>`).join("")}</tbody></table>` : "<p>No regular season stats in this league yet.</p>"}</div>
          <div class="player-stat-block stat-side">${full.splits.length ? `<table class="player-stat-table handed-splits-table"><thead><tr><th>Split</th>${(pitching ? ["AVG", "SLG", "HR", "K"] : ["H-AB", "AVG", "SLG", "HR"]).map((one) => `<th>${one}</th>`).join("")}</tr></thead><tbody>${full.splits.map((one) => `<tr><th>Vs ${one.side}H${pitching ? "B" : "P"}</th>${(pitching ? [one.avg, one.slg, one.hr, one.so] : [`${one.h}-${one.ab}`, one.avg, one.slg, one.hr]).map((v) => `<td>${esc(v ?? "--")}</td>`).join("")}</tr>`).join("")}</tbody></table>` : ""}${log.length > 1 ? graph(log.slice(0, 10).reverse(), pitching) : ""}</div>
          ${series ? `<div class="player-stat-block stat-series"><strong>LAST ${Math.min(5, groups.length)} SERIES</strong><div class="pitcher-opponent-history-grid batter-series-history-grid">${series}</div></div>` : ""}</section></div>
      <div class="player-stat-wide" data-ppanel="log" hidden>${log.length ? plain(["Date", "Opp", ...logKeys.map(([, name]) => name)], log.map((one) => `<tr><th>${sayDay(one.date, { month: "short", day: "numeric" })}${one.round ? " (post)" : ""}</th><td>${esc(vs(one))}</td>${logKeys.map(([key]) => `<td>${esc(one[key] ?? "")}</td>`).join("")}</tr>`)) : "<p>No games yet.</p>"}</div>
      <div class="player-stat-wide" data-ppanel="career" hidden>${plain(["Season", ...yearKeys.map(([, name]) => name)], [...full.years.map((one) => line(one, `${esc(one.year)} ${esc(one.team)}`)), ...(full.majors ? [line(full.majors, "MLB career")] : [])])}</div>`, shellVars(club));
    $(".player-stat-close", playerBox).focus({ preventScroll: true });
  } catch (error) { if (ask === playerAsk) playerBox.innerHTML = shell("Player", `<div class="lineup-empty">Couldn't load this player. ${esc(error.message)} <button type="button" class="toolbar-btn" data-close>Close</button></div>`); }
}
// Game by game lines, oldest first.
function graph(list, pitching) {
  const lines = (pitching ? [["so", "K", "#7bd0ff"], ["ip", "IP", "#79e4a0"], ["er", "ER", "#ff6b7d"]] : [["h", "H", "#ffd166"], ["tb", "TB", "#7bd0ff"], ["hr", "HR", "#ff6b7d"], ["sb", "SB", "#79e4a0"]]).filter(([key]) => list.some((one) => one[key] != null));
  const num = (one, key) => (key === "ip" ? innings(one.ip) : Number(one[key]) || 0), top = Math.max(4, ...list.flatMap((one) => lines.map(([key]) => num(one, key)))), x = (i) => 28 + (i * 262) / (list.length - 1), y = (n) => 94 - (n / top) * 80, short = (one) => sayDay(one.date, { month: "numeric", day: "numeric" });
  return `<div class="savant-performance-graph-card"><div class="savant-performance-graph-head"><span>Last ${list.length} Games</span><div>${lines.map(([, name, tone]) => `<span style="--metric-color:${tone}">${name}</span>`).join("")}</div></div><svg viewBox="0 0 320 118" role="img" aria-label="The last ${list.length} games">${[0, 0.5, 1].map((part) => `<line class="grid" x1="28" x2="290" y1="${y(top * part)}" y2="${y(top * part)}"/><text class="tick" x="6" y="${y(top * part) + 3}">${Math.round(top * part)}</text>`).join("")}
    ${lines.map(([key, name, tone]) => `<g style="--metric-color:${tone}"><polyline points="${list.map((one, i) => `${x(i).toFixed(1)},${y(num(one, key)).toFixed(1)}`).join(" ")}"/>${list.map((one, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(num(one, key)).toFixed(1)}" r="2.7"><title>${short(one)}: ${key === "ip" ? one.ip : num(one, key)} ${name}</title></circle>`).join("")}</g>`).join("")}${list.map((one, i) => (i % Math.ceil(list.length / 5) === 0 ? `<text class="tick" x="${x(i) - 9}" y="110">${short(one)}</text>` : "")).join("")}</svg></div>`;
}

// ---------- a team ----------
async function openTeam(id) {
  const one = team(id), { league } = state, ask = ++playerAsk;
  if (!one) return;
  show(playerBox);
  if (!state.bats.size) await loadPeople(league);
  if (ask !== playerAsk) return;
  const games = state.games.filter((game) => game.state !== "off" && (game.home.id === id || game.away.id === id)), done = games.filter((game) => game.state === "final"), next = games.filter((game) => game.state === "pre" && !game.open);
  const group = table().find((part) => part.rows.some((row) => row.team.id === id)), row = rowOf(id), place = group.rows.findIndex((part) => part.team.id === id) + 1;
  const list = (part) => `<ul class="team-games">${part.map((game) => { const home = game.home.id === id, opp = home ? game.away : game.home, mine = home ? game.home : game.away, won = mine.score > opp.score; return `<li data-openday="${esc(game.id)}" role="button" tabindex="0"><span>${sayDay(game.date, { month: "short", day: "numeric" })}</span><img src="${logoOf(opp.id)}" alt=""><b>${home ? "vs" : "@"} ${esc(abbr(opp.id))}</b><em class="${game.state !== "final" ? "" : won ? "won" : mine.score === opp.score ? "" : "lost"}">${game.state === "final" ? `${won ? "W" : mine.score === opp.score ? "T" : "L"} ${mine.score}-${opp.score}` : esc(clock(game.at) || "TBD")}</em></li>`; }).join("")}</ul>`;
  const people = (kind, pool, key) => plain([kind === "hit" ? "Hitters" : "Pitchers", ...COLUMNS[kind].map(([, name]) => name)], order([...pool.values()].filter((p) => p.team === id), key, false).map((p) => `<tr><th>${nameTag(p, p.name)}</th>${COLUMNS[kind].map(([k]) => `<td>${esc(p[k] ?? "")}</td>`).join("")}</tr>`));
  playerBox.innerHTML = shell(one.name, `<header class="player-stat-header"><div class="player-stat-title"><strong style="color:${bright(color(id))}">${esc(one.name)}</strong><span>${row.w}-${row.l}${row.t ? `-${row.t}` : ""} | ${suffix(place)}${group.group ? ` in the ${esc(group.group)} League` : ""}${one.park ? ` | ${esc(one.park)}` : ""}</span></div>
      <div class="player-stat-tabs"><button type="button" class="player-stat-tab active" data-ptab="games">Games</button><button type="button" class="player-stat-tab" data-ptab="hit">Hitters</button><button type="button" class="player-stat-tab" data-ptab="pit">Pitchers</button></div><button class="player-stat-close" type="button" data-close aria-label="Close">x</button></header>
    <div class="player-stat-body" data-ppanel="games"><section class="player-stat-left"><div class="player-stat-headshot-wrap"><img class="player-stat-headshot is-logo" src="${logoOf(id)}" alt=""></div><div class="player-stat-bio">Home ${row.home.join("-")}<br>Away ${row.away.join("-")}<br>Last ten ${row.ten}<br>Streak ${row.streak}<br>Runs ${row.rs}, allowed ${row.ra}</div></section>
      <section class="player-stat-right"><div class="player-stat-block"><strong>LATEST GAMES</strong>${done.length ? list(done.slice(-10).reverse()) : "<p>None played yet.</p>"}</div><div class="player-stat-block"><strong>COMING UP</strong>${next.length ? list(next.slice(0, 10)) : "<p>Nothing on the schedule.</p>"}</div></section></div>
    <div class="player-stat-wide" data-ppanel="hit" hidden>${people("hit", state.bats, "pa")}</div><div class="player-stat-wide" data-ppanel="pit" hidden>${people("pit", state.arms, "ip")}</div>`, shellVars(id));
  $(".player-stat-close", playerBox).focus({ preventScroll: true });
}
playerBox.addEventListener("click", (event) => { const hit = event.target.closest("[data-openday]"); if (hit) { hide(playerBox); playerAsk++; openGame(hit.dataset.openday); } });

// ---------- search and help ----------
const fold = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
function openSearch() {
  show(searchBox);
  searchBox.innerHTML = `<div class="global-player-search-backdrop" data-close></div><div class="global-player-search-panel" role="search"><label for="findPlayer">Player Search</label><input id="findPlayer" type="search" autocomplete="off" spellcheck="false" placeholder="Name of anyone in the ${esc(state.league.name)}"><div class="global-player-search-results" id="found"></div><button class="global-player-search-close" type="button" data-close aria-label="Close search">x</button></div>`;
  const input = $("#findPlayer"), seek = () => {
    const words = fold(input.value).split(/\s+/).filter(Boolean), all = [...new Map([...state.arms, ...state.bats]).values()];
    const fits = words.length ? all.filter((one) => words.every((word) => fold(one.name).split(/\s+/).some((part) => part.startsWith(word)))).slice(0, 12) : [];
    $("#found").innerHTML = fits.map((one) => `<button type="button" class="global-player-search-result" data-player="${esc(one.id)}" style="--result-team-color:${bright(color(one.team))}">${portrait(one.id, one.team, "found-face")}<span><strong>${esc(one.name)}</strong><small>${esc(team(one.team)?.name ?? "")} · ${esc(state.bats.get(one.id) === one ? batLine(one) : armLine(one))}</small></span></button>`).join("") || `<div class="global-player-search-empty">${words.length ? "No matching players" : "Type part of a name"}</div>`;
  };
  input.addEventListener("input", seek);
  seek();
  input.focus();
}
function openHelp() {
  const help = $("#help"), { league } = state, need = needs();
  help.innerHTML = `<button type="button" class="lineup-close-btn" aria-label="Close">x</button><h2>Reading the board</h2>
    <p>Turn, scroll or click the wheel to change league. Grey slices are out of season; point at the wheel to see every league's dates.</p>
    <p>Open a game for lineups, pitching, rosters and${league.id ? " every pitch" : " the box score"}. Orange hitters are hot over the days shown on the L7 button, blue ones are cold.</p>
    <p>OVR and the grades compare a player with the league's regulars, from 1 to 99: hitters by OPS, pitchers by ERA. They are worked out here, not official.</p>
    <p>Home runs are graded like the ones in MLB Game Center. Outside the Dominican league nobody measures distance, so those top out a little lower. Japan's feed gives the number of the home run instead.</p>
    <p>Qualified means ${need.hit} plate appearances or ${need.pit} innings per team game.</p><p>${league.source.source}</p>`;
  help.showModal();
}
$("#help").addEventListener("click", (event) => { if (event.target.id === "help" || event.target.closest(".lineup-close-btn")) $("#help").close(); });

drawWheel();
dressRail();
lightWheel();
route();
