import {normalizeOutcome, outcomeFor, summarizeOutcomes, gradePick, PICKS} from './hr-outcomes.js?v=20261209hr5';
const $ = id => document.getElementById(id);
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct = (value, d = 1) => value == null || !isFinite(value) ? '—' : (value * 100).toFixed(d) + '%';
const num = (value, digits = 1) => value == null || !isFinite(value) ? '—' : Number(value).toFixed(digits);
// Baseball convention: .285, 1.042
const avg = value => value == null || !isFinite(value) ? '—' : value >= 1 ? value.toFixed(3) : value.toFixed(3).replace(/^0/, '');
const ordinal = n => n + (['th','st','nd','rd'][(n % 100 - 20) % 10] || ['th','st','nd','rd'][n % 100] || 'th');
const API = 'https://statsapi.mlb.com/api/v1';
const STORE = 'hrlab:v1:';
let manifest, current, controller, worker, generation = 0, dateTimer, defaultDate = '', revealVisible = false, view = 'all';
const justRevealed = new Set();

// ---------- storage (per viewer, best effort) ----------
const store = {
  get(key, fallback) { try { const v = localStorage.getItem(STORE + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(STORE + key, JSON.stringify(value)); } catch { /* private mode */ } },
};
const dayState = date => store.get('day:' + date, {picks: {}, revealedAll: false});
const saveDay = (date, state) => store.set('day:' + date, state);
const rowKey = r => `${r.gameId}:${r.id}`;
let soundOn = store.get('sound', true);

// Keep only non-outcome fields at the HTTP boundary, then whitelist again in normalization.
export function normalizeSchedule(payload, date) {
  return (payload.dates || []).flatMap(d => d.games || []).filter(g => g.officialDate === date && g.gameType === 'R').map(g => {
    const team = side => {
      const t = g.teams[side];
      return {id: String(t.team.id), name: t.team.name, abbreviation: t.team.abbreviation || t.team.name,
        pitcher: t.probablePitcher ? {id: String(t.probablePitcher.id), name: t.probablePitcher.fullName,
          hand: t.probablePitcher.pitchHand?.code || 'U'} : null};
    };
    return {id: String(g.gamePk), date: g.officialDate, type: g.gameType,
      venue: {id: String(g.venue.id), name: g.venue.name}, away: team('away'), home: team('home')};
  });
}

async function request(url, signal) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const timeout = AbortSignal.timeout(18000);
      const response = await fetch(url, {signal: AbortSignal.any([signal, timeout])});
      if (!response.ok) throw new Error(`Data request failed (${response.status}).`);
      return await response.json();
    } catch (error) {
      if (signal.aborted || attempt === 1) throw error;
    }
  }
}

async function mapLimited(values, count, fn) {
  let next = 0;
  const result = [];
  await Promise.all(Array.from({length: Math.min(count, values.length)}, async () => {
    while (next < values.length) { const i = next++; result[i] = await fn(values[i]); }
  }));
  return result;
}

async function loadContext(date, signal) {
  const yesterday = new Date(date + 'T12:00:00Z');
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const rosterDate = yesterday.toISOString().slice(0, 10);
  const query = new URLSearchParams({sportId: '1', date, hydrate: 'team,probablePitcher',
    fields: 'dates,games,gamePk,officialDate,gameType,teams,away,home,team,id,name,abbreviation,probablePitcher,fullName,pitchHand,code,venue'});
  const games = normalizeSchedule(await request(`${API}/schedule?${query}`, signal), date);
  const ids = [...new Set(games.flatMap(g => [g.home.id, g.away.id]))];
  const failures = [];
  const entries = await mapLimited(ids, 6, async id => {
    const q = new URLSearchParams({rosterType: 'active', date: rosterDate, hydrate: 'person',
      fields: 'roster,person,id,fullName,batSide,pitchHand,code,position,abbreviation,jerseyNumber'});
    try {
      const payload = await request(`${API}/teams/${id}/roster?${q}`, signal);
      const roster = (payload.roster || []).map(r => ({id: String(r.person.id), name: r.person.fullName,
        bats: r.person.batSide?.code || 'U', throws: r.person.pitchHand?.code || 'U',
        jersey: r.jerseyNumber || '', position: r.position?.abbreviation || ''}));
      return [id, roster];
    } catch (error) {
      if (signal.aborted) throw error;
      failures.push(`Team ${id}: historical roster request failed; this team's hitters were omitted.`);
      return [id, []];
    }
  });
  return {date, rosterDate, games, rosters: Object.fromEntries(entries), failures};
}

// ---------- outcomes (evaluation only, loaded per game on demand) ----------
function gameStatuses() {
  if (!current.statusPromise) {
    const query = new URLSearchParams({sportId:'1', date:current.result.date, fields:'dates,games,gamePk,status,abstractGameState,detailedState'});
    current.statusPromise = request(`${API}/schedule?${query}`, controller.signal)
      .then(s => new Map((s.dates || []).flatMap(d => d.games || []).map(g => [String(g.gamePk), g.status])))
      .catch(error => { current.statusPromise = null; throw error; });
  }
  return current.statusPromise;
}

function loadGame(gameId) {
  current.outcomes ??= {};
  current.loading ??= {};
  if (current.outcomes[gameId]) return Promise.resolve(current.outcomes[gameId]);
  if (current.loading[gameId]) return current.loading[gameId];
  const target = current, signal = controller.signal;
  const job = (async () => {
    let value;
    try {
      const state = (await gameStatuses()).get(gameId);
      if (!state) value = {error: 'Game status unavailable'};
      else if (!['Final','Live'].includes(state.abstractGameState) || /postpon|cancel|suspend/i.test(state.detailedState || '')) value = normalizeOutcome(null, state);
      else value = normalizeOutcome(await request(`${API}/game/${gameId}/boxscore`, signal), state);
    } catch (error) {
      if (signal.aborted) throw error;
      value = {error: error.message};
    }
    if (target === current) target.outcomes[gameId] = value;
    delete target.loading[gameId];
    return value;
  })();
  current.loading[gameId] = job;
  return job;
}

// ---------- status helpers ----------
function status(message, error = false) { $('status').textContent = message; $('status').classList.toggle('error', error); }
function coverageDates() { return Object.values(manifest?.seasons || {}).flatMap(s => s.dates).sort((a,b) => a.date.localeCompare(b.date)); }
function evidence(row) { return `<span class="evidence ev-${row.evidence.toLowerCase()}" title="Sample size behind the estimate">${escape(row.evidence)} sample</span>`; }
const prettyDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric', timeZone:'UTC'});

// Tint a stat by whether it favors the hitter relative to a reference (league or season).
function tone(value, ref, higherFavorsHitter, threshold = 0.1) {
  if (value == null || ref == null || !ref || !isFinite(value)) return '';
  const diff = (value - ref) / ref;
  if (Math.abs(diff) < threshold) return '';
  return (diff > 0) === higherFavorsHitter ? 'up' : 'down';
}
function cell(label, value, cls = '', title = '') { return `<span class="st ${cls}"${title ? ` title="${escape(title)}"` : ''}><b>${escape(value)}</b><i>${escape(label)}</i></span>`; }
const shortDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', {month:'short', day:'numeric', timeZone:'UTC'});

const H_WINDOWS = [5, 10, 20], P_WINDOWS = [1, 3];
let bWin = store.get('bWin', 10), pWin = store.get('pWin', 1);
if (!H_WINDOWS.includes(bWin)) bWin = 10;
if (!P_WINDOWS.includes(pWin)) pWin = 1;

function heatTag(h) {
  if (!h || h.label === 'steady') return '';
  const word = h.label === 'hot' ? 'Hot' : 'Cold';
  return `<span class="heat ${h.label}" title="Last 10 games: ${avg(h.recentSlg)} SLG over ${h.recentPA} PA, against ${avg(h.baseSlg)} before that. That gap is ${Math.abs(h.z).toFixed(1)} standard deviations, beyond normal 10-game swings.">${word}</span>`;
}

// One form row in the stat grid. Every window is rendered once; CSS shows the selected one, so switching is instant.
function winButton(kind, windows, label) {
  const cur = kind === 'b' ? bWin : pWin;
  return `<button type="button" class="win-btn" data-cycle="${kind}" title="${kind === 'b' ? 'Last 5, 10 or 20 games' : 'Last start or last 3 starts (GS = games started)'}. Press to switch for every ${kind === 'b' ? 'hitter' : 'starter'}.">${windows.map(n =>
    `<span class="wl wl-${kind}${n}">${label(n)}</span>`).join('')}<span class="cyc" aria-hidden="true">⇄</span></button>`;
}
function hitterFormRow(r, L) {
  const f = r.form?.batter, season = r.profile?.batter?.all || {};
  const cells = n => {
    const w = f?.windows?.[n];
    if (!w || !w.pa) return `<span class="fw fw-b${n} fw-empty">No games before the cutoff</span>`;
    return `<span class="fw fw-b${n}" title="${escape(shortDate(w.from))} to ${escape(shortDate(w.to))}, ${w.pa} PA">${cell('H-AB', `${w.hits}-${w.ab}`)}${cell('HR', w.hr, w.hr ? 'up' : '')}${cell('XBH', w.xbh)}${cell('AVG', avg(w.avg), tone(w.avg, season.avg, true, .15))}${cell('SLG', avg(w.slg), tone(w.slg, season.slg, true, .15))}${cell('ISO', avg(w.iso), tone(w.iso, season.iso, true, .2))}${cell('K%', pct(w.kRate,0), tone(w.kRate, season.kRate, false, .15))}${cell('Barrel', pct(w.barrel,0), tone(w.barrel, season.barrel, true, .2))}</span>`;
  };
  return `${winButton('b', H_WINDOWS, n => `L${n}`)}${H_WINDOWS.map(cells).join('')}`;
}
function pitcherFormRow(r, L) {
  const f = r.form?.pitcher, season = r.profile?.pitcher?.all || {};
  const unit = f?.unit === 'outing' ? 'outing' : 'start';
  const cells = n => {
    const w = f?.windows?.[n];
    if (!w || !w.n) return `<span class="fw fw-p${n} fw-empty">No ${unit}s before the cutoff</span>`;
    const title = `${w.n === 1 ? 'Last ' + unit : 'Last ' + w.n + ' ' + unit + 's'}: ${w.dates.map(shortDate).join(', ')}`;
    const body = n === 1
      ? `${cell('IP', w.ip)}${cell('H', w.hits)}${cell('HR', w.hr, w.hr ? 'up' : '')}${cell('BB', w.bb)}${cell('K', w.k)}${cell('Pitches', w.pitches)}${cell('AVG', avg(w.avg), tone(w.avg, season.avg, true, .15))}${cell('SLG', avg(w.slg), tone(w.slg, season.slg, true, .15))}`
      : `${cell('IP', w.ip)}${cell('HR/9', num(w.hr9,2), tone(w.hr9, season.hr9, true, .2))}${cell('K/9', num(w.k9), tone(w.k9, season.k9, false, .15))}${cell('BB/9', num(w.bb9), tone(w.bb9, season.bb9, true, .2))}${cell('H/9', num(w.h9), tone(w.h9, season.h9, true, .15))}${cell('WHIP', num(w.whip,2), tone(w.whip, season.whip, true, .15))}${cell('AVG', avg(w.avg), tone(w.avg, season.avg, true, .15))}${cell('SLG', avg(w.slg), tone(w.slg, season.slg, true, .15))}`;
    return `<span class="fw fw-p${n}" title="${escape(title)}">${body}</span>`;
  };
  return `${winButton('p', P_WINDOWS, n => `${n} ${unit === 'start' ? 'GS' : 'G'}`)}${P_WINDOWS.map(cells).join('')}`;
}

// Full recent-form tables for the breakdown dialog.
function hitterForm(r) {
  const f = r.form?.batter;
  if (!f) return '<p class="detail-note">No game log before the cutoff.</p>';
  return `<table class="mini"><thead><tr><th></th><th>Dates</th><th>H-AB</th><th>HR</th><th>XBH</th><th>AVG</th><th>SLG</th><th>K%</th></tr></thead><tbody>${H_WINDOWS.map(n => { const w = f.windows[n];
    return `<tr><th>L${n}</th><td>${escape(shortDate(w.from))}–${escape(shortDate(w.to))}</td><td>${w.hits}-${w.ab}</td><td>${w.hr}</td><td>${w.xbh}</td><td>${avg(w.avg)}</td><td>${avg(w.slg)}</td><td>${pct(w.kRate,0)}</td></tr>`; }).join('')}</tbody></table>
    ${f.heat ? `<p class="detail-note">Heat check: last 10 games ${avg(f.heat.recentSlg)} SLG vs ${avg(f.heat.baseSlg)} before them (${f.heat.z >= 0 ? '+' : ''}${f.heat.z.toFixed(1)} SD). Hot or cold needs at least 1.5 SD and a .075 SLG gap.</p>` : '<p class="detail-note">Not enough plate appearances for a heat check (25 recent and 100 earlier).</p>'}`;
}
function pitcherForm(r) {
  const f = r.form?.pitcher;
  if (!f) return '<p class="detail-note">No appearances before the cutoff.</p>';
  return `<table class="mini"><thead><tr><th></th><th>Dates</th><th>IP</th><th>H</th><th>HR</th><th>BB</th><th>K</th><th>HR/9</th><th>WHIP</th></tr></thead><tbody>${P_WINDOWS.map(n => { const w = f.windows[n];
    return `<tr><th>${n === 1 ? 'Last' : 'L' + n}</th><td>${w.dates.map(shortDate).join(', ')}</td><td>${w.ip}</td><td>${w.hits}</td><td>${w.hr}</td><td>${w.bb}</td><td>${w.k}</td><td>${num(w.hr9,2)}</td><td>${num(w.whip,2)}</td></tr>`; }).join('')}</tbody></table>`;
}

function hitterStats(r, L) {
  const a = r.profile?.batter?.all || {}, s = r.profile?.batter?.split || {};
  const vs = r.pitcherHand === 'U' ? 'vs all' : `vs ${r.pitcherHand}HP`;
  return `<div class="statgrid">
    <span class="sg-label">Season</span>
    ${cell('PA', a.pa ?? 0)}${cell('HR', a.hr ?? 0, tone(a.hrRate, L.hrRate, true))}${cell('XBH', a.xbh ?? 0)}${cell('AVG', avg(a.avg), tone(a.avg, L.avg, true))}${cell('SLG', avg(a.slg), tone(a.slg, L.slg, true))}${cell('ISO', avg(a.iso), tone(a.iso, L.iso, true), 'Isolated power: SLG minus AVG')}${cell('K%', pct(a.kRate,0), tone(a.kRate, L.kRate, false))}${cell('BB%', pct(a.bbRate,0), tone(a.bbRate, L.bbRate, true))}
    <span class="sg-label">${escape(vs)}</span>
    ${cell('PA', s.pa ?? 0)}${cell('HR', s.hr ?? 0, tone(s.hrRate, L.hrRate, true))}${cell('XBH', s.xbh ?? 0)}${cell('AVG', avg(s.avg), tone(s.avg, L.avg, true))}${cell('SLG', avg(s.slg), tone(s.slg, L.slg, true))}${cell('ISO', avg(s.iso), tone(s.iso, L.iso, true))}${cell('HR%', pct(s.hrRate), tone(s.hrRate, L.hrRate, true), 'Home runs per plate appearance')}${cell('K%', pct(s.kRate,0), tone(s.kRate, L.kRate, false))}
    <span class="sg-label">Contact</span>
    ${cell('Barrel', pct(s.barrel), tone(s.barrel, L.barrel, true), 'Barrels per batted ball')}${cell('Hard', pct(s.hard,0), tone(s.hard, L.hard, true), 'Batted balls 95+ mph')}${cell('EV', num(s.ev), tone(s.ev, L.ev, true, 0.02), 'Average exit velocity, mph')}${cell('LA', num(s.la,0) + '°', '', 'Average launch angle')}${cell('Air', pct(s.air,0), tone(s.air, L.air, true), 'Fly balls and line drives per batted ball')}${cell('Pull', pct(s.pull,0), tone(s.pull, L.pull, true))}${cell('HR/Air', pct(s.hrPerAir,0), tone(s.hrPerAir, L.hrPerAir, true), 'Home runs per fly ball or line drive')}${cell('Whiff', pct(s.whiff,0), tone(s.whiff, L.whiff, false), 'Misses per swing')}
    ${hitterFormRow(r, L)}
  </div>`;
}

function pitcherStats(r, L) {
  const a = r.profile?.pitcher?.all || {}, s = r.profile?.pitcher?.split || {};
  const vs = r.stand === 'U' ? 'vs all' : `vs ${r.stand}HB`;
  const mix = (r.arsenal || []).slice(0, 4).map(p => `<span class="pitch" title="${escape(p.type)} usage vs ${escape(r.stand)}HB, average velocity"><b>${escape(p.type)}</b> ${pct(p.usage,0)}${p.velocity ? ` · ${num(p.velocity)}` : ''}</span>`).join('');
  const rates = (x) => `${cell('IP', x.ip ?? '0.0')}${cell('HR/9', num(x.hr9,2), tone(x.hr9, L.hr9, true))}${cell('K/9', num(x.k9), tone(x.k9, L.k9, false))}${cell('BB/9', num(x.bb9), tone(x.bb9, L.bb9, true))}${cell('H/9', num(x.h9), tone(x.h9, L.h9, true))}`;
  return `<div class="statgrid">
    <span class="sg-label">Season</span>
    ${rates(a)}${cell('WHIP', num(a.whip,2), tone(a.whip, L.whip, true))}${cell('AVG', avg(a.avg), tone(a.avg, L.avg, true))}${cell('SLG', avg(a.slg), tone(a.slg, L.slg, true))}
    <span class="sg-label">${escape(vs)}</span>
    ${rates(s)}${cell('AVG', avg(s.avg), tone(s.avg, L.avg, true))}${cell('SLG', avg(s.slg), tone(s.slg, L.slg, true))}${cell('ISO', avg(s.iso), tone(s.iso, L.iso, true))}
    <span class="sg-label">Allowed</span>
    ${cell('Barrel', pct(s.barrel), tone(s.barrel, L.barrel, true))}${cell('Hard', pct(s.hard,0), tone(s.hard, L.hard, true))}${cell('EV', num(s.ev), tone(s.ev, L.ev, true, 0.02))}${cell('LA', num(s.la,0) + '°')}${cell('Air', pct(s.air,0), tone(s.air, L.air, true))}${cell('HR/Air', pct(s.hrPerAir,0), tone(s.hrPerAir, L.hrPerAir, true))}${cell('Whiff', pct(s.whiff,0), tone(s.whiff, L.whiff, false))}${cell('Velo', num(a.velo), '', 'Average velocity, all pitches')}
    ${pitcherFormRow(r, L)}
  </div>${mix ? `<div class="mix">${mix}</div>` : ''}`;
}

const FACTOR_NAMES = {pitcher:'Starter', contact:'Contact', arsenal:'Pitch mix', park:'Park', spray:'Spray', bullpen:'Bullpen'};
function factorTags(r) {
  return Object.entries(FACTOR_NAMES).map(([k, label]) => [label, r.factors[k]])
    .filter(([, v]) => Math.abs(v - 1) >= 0.04).sort((a, b) => Math.abs(b[1] - 1) - Math.abs(a[1] - 1)).slice(0, 3)
    .map(([label, v]) => `<span class="ftag ${v > 1 ? 'up' : 'down'}">${label} ${v > 1 ? '+' : '−'}${Math.round(Math.abs(v - 1) * 100)}%</span>`).join('');
}

// ---------- result tile ----------
function resultLine(b) {
  const parts = [];
  if (b.hr) parts.push(b.hr > 1 ? `${b.hr} HR` : 'HR');
  if (b.triples) parts.push(b.triples > 1 ? `${b.triples} 3B` : '3B');
  if (b.doubles) parts.push(b.doubles > 1 ? `${b.doubles} 2B` : '2B');
  const singles = b.hits - b.xbh;
  if (singles > 0) parts.push(singles > 1 ? `${singles} 1B` : '1B');
  return parts.join(', ');
}
function headline(o) {
  const b = o.batter;
  if (!b?.pa) return o.label;
  if (b.hr) return b.hr > 1 ? `${b.hr} homers` : 'Homered';
  if (b.triples) return 'Tripled';
  if (b.doubles) return 'Doubled';
  if (b.hits) return b.hits > 1 ? `${b.hits} singles` : 'Singled';
  return 'Hitless';
}
function resultTile(r) {
  const o = outcomeFor(r, current?.outcomes);
  if (o.kind === 'unknown') return `<div class="tile-face loading"><span>Pulling box score</span></div>`;
  const b = o.batter;
  const cls = b?.pa ? (b.hr ? 'r-hr' : b.xbh ? 'r-xbh' : b.hits ? 'r-h' : 'r-none') : 'r-void';
  return `<div class="tile-face ${cls} ${justRevealed.has(rowKey(r)) ? 'flip' : ''}">
    <strong>${escape(headline(o))}</strong>
    ${b?.pa ? `<span class="line">${b.hits} for ${b.ab}${resultLine(b) ? ' · ' + resultLine(b) : ''}</span>
      <span class="sub">${b.pa} PA · ${b.rbi} RBI · ${b.k} K · ${b.bb} BB${b.started ? '' : ' · off bench'}${o.final ? '' : ' · in progress'}</span>` : ''}
    ${o.pitcher ? `<span class="sub">Starter ${escape(o.pitcher.ip)} IP, ${o.pitcher.hr} HR, ${o.pitcher.k} K</span>` : ''}
  </div>`;
}

// ---------- pick control ----------
function pickCell(r, state) {
  const key = rowKey(r), pick = state.picks[key]?.pick;
  if (pick) {
    const g = gradePick(pick, r, current.outcomes);
    const earned = current.score?.byKey.get(key);
    const verdict = g.state === 'win' ? `+${earned?.total ?? g.points}` : g.state === 'miss' ? 'Miss' : g.state === 'void' ? 'Void' : '…';
    return `<div class="called c-${g.state} ${justRevealed.has(key) ? 'fresh' : ''}" data-called="${escape(key)}" title="${escape(PICKS[pick].name)}${g.state === 'void' ? ': ' + escape(g.reason) : ''}">
      <span class="called-pick">${escape(PICKS[pick].label)}</span><span class="called-verdict">${verdict}</span></div>`;
  }
  if (state.revealedAll) return `<div class="called c-locked" title="Results were revealed before a call was made"><span class="called-pick">—</span><span class="called-verdict">No call</span></div>`;
  return `<div class="picker" role="group" aria-label="Your call for ${escape(r.name)}">${Object.entries(PICKS).map(([k, p]) =>
    `<button type="button" class="pick p-${k.toLowerCase()}" data-pick="${k}" data-key="${escape(key)}" title="${escape(p.name)}: ${p.points} pts" aria-label="${escape(p.name)} for ${escape(r.name)}">${escape(p.label)}</button>`).join('')}</div>`;
}

function rowHTML(r, index) {
  const state = current.state, L = current.result.league || {}, max = current.result.rows[0]?.probability || 1;
    const shown = !!state.picks[rowKey(r)] || revealVisible;
    const o = shown ? outcomeFor(r, current.outcomes) : null;
    return `<tr class="matchup-row ${o?.kind === 'hr' ? 'actual-homer' : ''}" data-row="${escape(rowKey(r))}">
    <td class="pick-cell" data-label="Your call">${pickCell(r, state)}</td>
    <td class="projection-cell" data-label="Model">
      <span class="rank">${index + 1}</span>
      <span class="hr-number">${pct(r.probability)}</span>
      <span class="bar"><span style="width:${Math.max(4, r.probability / max * 100).toFixed(1)}%"></span></span>
      <span class="prob-label">chance of 1+ HR</span>
      <div class="ftags">${factorTags(r)}</div>
      ${evidence(r)}
      <button class="why link" data-detail="${index}">Why this number</button>
    </td>
    <td class="hitter-cell" data-label="Hitter">
      <div class="who"><span class="jersey">${r.jersey ? escape(r.jersey) : '–'}</span><div>
        <span class="name-line"><button class="player-name link" title="Open player card" data-card="${index}">${escape(r.name)}</button>${heatTag(r.form?.batter?.heat)}</span>
        <small>${escape(r.team)} ${r.side === 'home' ? 'vs' : '@'} ${escape(r.opponent)} · bats ${escape(r.bats)} · hitting ${ordinal(r.slot)} · ${r.recentStarts} starts in 30 days</small></div></div>
      ${hitterStats(r, L)}
    </td>
    <td class="pitcher-cell" data-label="Opposing starter">
      <div class="who"><span class="hand-badge" title="Throws">${r.pitcherHand === 'U' ? '?' : r.pitcherHand}HP</span><div>
        ${r.pitcherId ? `<button class="pitcher-name link" title="Open player card" data-card="${index}" data-role="pitcher">` : '<span class="pitcher-name">'}${escape(r.pitcherName)}${r.pitcherJersey ? ` <span class="jersey-inline">#${escape(r.pitcherJersey)}</span>` : ''}${r.pitcherId ? '</button>' : '</span>'}
        <small>${escape(r.opponent)} · ${escape(r.venue)}</small></div></div>
      ${pitcherStats(r, L)}
    </td>
    <td class="actual-cell" data-label="Result">${shown ? resultTile(r) : `<div class="tile-face facedown" aria-label="Hidden until you make a call"><span>?</span></div>`}</td></tr>`;
  }

// Redraw one hitter's row in place (a full redraw of 250+ rows is slow).
function updateRow(key) {
  const el = document.querySelector(`#projectionRows > tr[data-row="${CSS.escape(key)}"]`);
  if (!el) return;
  const index = current.result.rows.findIndex(r => rowKey(r) === key);
  el.outerHTML = rowHTML(current.result.rows[index], index);
  justRevealed.delete(key);
}

function renderRows() {
  if (!current) return;
  const state = current.state;
  const search = $('playerFilter').value.trim().toLowerCase();
  const L = current.result.league || {};
  const max = current.result.rows[0]?.probability || 1;
  const sorters = {
    model: null,
    hot: ({row}) => -(row.form?.batter?.heat?.z ?? -99),
    hr: ({row}) => -(row.profile?.batter?.all?.hr ?? 0),
    barrel: ({row}) => -(row.profile?.batter?.split?.barrel ?? 0),
    pitcher: ({row}) => -(row.profile?.pitcher?.split?.hr9 ?? 0),
  };
  const by = sorters[$('sortBy').value];
  const rows = current.result.rows.map((row, index) => ({row, index})).filter(({row}) => {
    const called = !!state.picks[rowKey(row)];
    if (view === 'open' && (called || state.revealedAll)) return false;
    if (view === 'called' && !called) return false;
    return `${row.name} ${row.team} ${row.opponent} ${row.pitcherName}`.toLowerCase().includes(search);
  });
  if (by) rows.sort((a, b) => by(a) - by(b) || a.index - b.index);
  $('projectionRows').innerHTML = rows.map(({row, index}) => rowHTML(row, index)).join('');
  $('emptyFilter').hidden = rows.length > 0;
  justRevealed.clear();
}

// ---------- scoring ----------
const STREAK_BONUS = 2, STREAK_FROM = 3;
const LEVELS = [[0,'Rookie'],[25,'Prospect'],[75,'Everyday starter'],[150,'All-Star'],[300,'Silver Slugger'],[500,'MVP'],[800,'Hall of Famer']];
function scoreDay() {
  const state = current.state, byRow = new Map(current.result.rows.map(r => [rowKey(r), r]));
  const graded = Object.entries(state.picks).map(([key, p]) => ({key, ...p, g: byRow.get(key) ? gradePick(p.pick, byRow.get(key), current.outcomes) : {state: 'void'}}))
    .sort((a, b) => a.t - b.t);
  let points = 0, won = 0, lost = 0, hr = 0, streak = 0, best = 0, waiting = 0;
  const byKey = new Map();
  for (const p of graded) {
    if (p.g.state === 'win') {
      streak++; won++; if (p.pick === 'HR') hr++;
      const bonus = streak >= STREAK_FROM ? STREAK_BONUS : 0;
      points += p.g.points + bonus; best = Math.max(best, streak);
      byKey.set(p.key, {total: p.g.points + bonus, base: p.g.points, bonus, streak});
    } else if (p.g.state === 'miss') { lost++; streak = 0; }
    else if (p.g.state === 'waiting') waiting++;
  }
  return {points, won, lost, hr, streak, best, waiting, total: graded.length, byKey};
}

function animateNumber(el, to) {
  const from = Number(el.textContent) || 0;
  if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = to; return; }
  const t0 = performance.now(), dur = 700;
  const step = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

function renderScore() {
  if (!current) return;
  const s = current.score = scoreDay();
  animateNumber($('scorePoints'), s.points);
  $('scoreRecord').textContent = `${s.won}–${s.lost}`;
  $('scoreStreak').textContent = s.streak;
  $('scoreHR').textContent = s.hr;
  $('scoreboard').classList.toggle('on-fire', s.streak >= STREAK_FROM);
  $('sbDate').textContent = prettyDate(current.result.date);
  $('scorePending').textContent = s.waiting ? `${s.waiting} call${s.waiting > 1 ? 's' : ''} loading` : s.total ? `${s.total} call${s.total > 1 ? 's' : ''} · best streak ${s.best}` : 'No calls yet';
  const ledger = store.get('ledger', {});
  if (s.total) ledger[current.result.date] = {points: s.points, won: s.won, lost: s.lost};
  else delete ledger[current.result.date];
  store.set('ledger', ledger);
  const days = Object.values(ledger), total = days.reduce((n, d) => n + d.points, 0);
  $('ledgerPoints').textContent = total;
  $('ledgerDays').textContent = `${days.length} day${days.length === 1 ? '' : 's'}`;
  const i = LEVELS.findLastIndex(([min]) => total >= min), next = LEVELS[i + 1];
  $('levelName').textContent = LEVELS[i][1];
  $('levelNext').textContent = next ? `${next[0] - total} pts to ${next[1]}` : 'Top of the ladder';
  $('levelBar').style.width = next ? `${((total - LEVELS[i][0]) / (next[0] - LEVELS[i][0]) * 100).toFixed(1)}%` : '100%';
  if (current.lastLevel != null && i > current.lastLevel) toast(`Promoted to ${LEVELS[i][1]}`, 'gold');
  current.lastLevel = i;
}

// ---------- celebration ----------
const fx = {canvas: null, ctx: null, parts: [], running: false};
function fxInit() {
  if (fx.canvas) return;
  fx.canvas = Object.assign(document.createElement('canvas'), {className: 'fx', ariaHidden: 'true'});
  document.body.append(fx.canvas);
  fx.ctx = fx.canvas.getContext('2d');
  const size = () => { fx.canvas.width = innerWidth * devicePixelRatio; fx.canvas.height = innerHeight * devicePixelRatio; };
  size(); addEventListener('resize', size);
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function burst(x, y, count, colors, power = 1) {
  if (calm()) return;
  fxInit();
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, v = (2 + Math.random() * 7) * power;
    fx.parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4 * power, life: 1, decay: .008 + Math.random() * .012,
      size: 3 + Math.random() * 5, color: colors[i % colors.length], spin: Math.random() * 6, ball: Math.random() < .12});
  }
  if (!fx.running) { fx.running = true; requestAnimationFrame(fxTick); }
}
function fxTick() {
  const {ctx, canvas} = fx, d = devicePixelRatio;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  fx.parts = fx.parts.filter(p => p.life > 0);
  for (const p of fx.parts) {
    p.x += p.vx; p.y += p.vy; p.vy += .28; p.vx *= .985; p.life -= p.decay; p.spin += .2;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.save(); ctx.translate(p.x * d, p.y * d); ctx.rotate(p.spin);
    if (p.ball) { ctx.fillStyle = '#f4f2ea'; ctx.beginPath(); ctx.arc(0, 0, p.size * d, 0, 7); ctx.fill();
      ctx.strokeStyle = '#e2483d'; ctx.lineWidth = d; ctx.beginPath(); ctx.arc(-p.size * d * .9, 0, p.size * d * .7, -.9, .9); ctx.stroke(); }
    else { ctx.fillStyle = p.color; ctx.fillRect(-p.size * d / 2, -p.size * d / 4, p.size * d, p.size * d / 2); }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  if (fx.parts.length) requestAnimationFrame(fxTick); else { fx.running = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
}
function floatPoints(fromEl, text) {
  const target = $('scorePoints').getBoundingClientRect(), from = fromEl.getBoundingClientRect();
  const el = Object.assign(document.createElement('div'), {className: 'float-points', textContent: text});
  document.body.append(el);
  const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2;
  el.style.left = x0 + 'px'; el.style.top = y0 + 'px';
  const dx = target.left + target.width / 2 - x0, dy = target.top + target.height / 2 - y0;
  const visible = target.bottom > 0 && target.top < innerHeight;
  const anim = el.animate(calm() ? [{opacity: 1}, {opacity: 0}] : [
    {transform: 'translate(-50%,-50%) scale(.6)', opacity: 0},
    {transform: 'translate(-50%,-90%) scale(1.5)', opacity: 1, offset: .25},
    visible ? {transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.7)`, opacity: .9}
            : {transform: 'translate(-50%,-260%) scale(1)', opacity: 0}], {duration: 1300, easing: 'cubic-bezier(.5,0,.3,1)'});
  anim.onfinish = () => { el.remove(); bump('scorePoints'); };
}
let toastTimer;
function toast(text, tone = '') {
  let el = document.querySelector('.toast');
  if (!el) { el = Object.assign(document.createElement('div'), {className: 'toast', role: 'status'}); document.body.append(el); }
  el.textContent = text; el.className = `toast show ${tone}`;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
function gone(name) {
  if (calm()) { toast(`${name} went deep`, 'red'); return; }
  const el = Object.assign(document.createElement('div'), {className: 'gone'});
  el.innerHTML = `<span>Gone!</span><small>${escape(name)} went deep</small>`;
  document.body.append(el);
  document.body.classList.add('shake');
  setTimeout(() => document.body.classList.remove('shake'), 500);
  const cx = innerWidth / 2, cy = innerHeight / 2;
  burst(cx, cy, 160, ['#e2483d', '#f5c542', '#eef1e7'], 1.5);
  setTimeout(() => { burst(cx * .5, cy * .8, 70, ['#f5c542', '#eef1e7'], 1.1); burst(cx * 1.5, cy * .8, 70, ['#e2483d', '#eef1e7'], 1.1); }, 350);
  setTimeout(() => el.remove(), 1900);
}

let audio;
function blip(notes, type = 'triangle', gain = .08) {
  if (!soundOn) return;
  try {
    audio ??= new AudioContext();
    notes.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .09;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + .22);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .25);
    });
  } catch { /* audio unavailable */ }
}
function bump(id) { const el = $(id); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function playHomer() {
  if (!soundOn) return;
  try { const a = new Audio('homerun.mp3'); a.volume = 0.45; a.play().catch(() => {}); } catch { /* no audio */ }
}

function celebrate(key, pick, row) {
  const g = gradePick(pick, row, current.outcomes);
  const rowEl = document.querySelector(`[data-row="${CSS.escape(key)}"]`);
  const tile = rowEl?.querySelector('.tile-face') || rowEl;
  if (g.state === 'win') {
    const earned = current.score.byKey.get(key);
    const r = (rowEl?.querySelector('[data-called]') || tile)?.getBoundingClientRect();
    if (r) burst(r.left + r.width / 2, r.top + r.height / 2, pick === 'HR' ? 60 : 36, pick === 'HR' ? ['#e2483d', '#f5c542', '#fff'] : ['#f5c542', '#eef1e7', '#8cc8e6']);
    if (tile) floatPoints(rowEl.querySelector('[data-called]') || tile, `+${earned.total}`);
    rowEl?.classList.add('row-win');
    if (pick === 'HR') { gone(row.name); playHomer(); } else blip([523, 659, 784, 1047]);
    if (earned.bonus) setTimeout(() => toast(`${earned.streak} in a row · +${earned.bonus} streak bonus`, 'gold'), 500);
    else if (pick !== 'HR' && row.probability < 0.08 && current.outcomes) {/* quiet */}
  } else if (g.state === 'miss') {
    rowEl?.querySelector('[data-called]')?.classList.add('shake-x');
    blip([196, 147], 'sine', .05);
    if (g.o?.kind === 'hr') toast(`${row.name} homered. An HR call paid 10.`, 'red');
  } else if (g.state === 'void') toast(`${row.name}: ${g.reason}. Call voided.`);
}

async function makePick(key, pick) {
  if (!current || current.state.picks[key] || current.state.revealedAll) return;
  const row = current.result.rows.find(r => rowKey(r) === key);
  if (!row) return;
  const target = current;
  target.state.picks[key] = {pick, t: Date.now()};
  saveDay(target.result.date, target.state);
  renderScore(); updateRow(key);
  try { await loadGame(row.gameId); } catch { return; }
  if (target !== current) return;
  justRevealed.add(key);
  renderScore(); updateRow(key);
  celebrate(key, pick, row);
}

// ---------- page render ----------
function render(result, context, audit, elapsed) {
  current = {result, context, audit, state: dayState(result.date), outcomes: undefined};
  $('revealButton').disabled = false;
  $('results').hidden = false;
  $('batterCount').textContent = result.rows.length;
  $('gameCount').textContent = context.games.length;
  $('cutoffDate').textContent = prettyDate(result.through);
  $('loadTime').textContent = (elapsed / 1000).toFixed(1) + ' s';
  $('cutoffBanner').innerHTML = `<span>Projecting <strong>${escape(prettyDate(result.date))}</strong> (${escape(result.date)}), using statistics and rosters through <strong>${escape(result.through)}</strong>. No same-day results are in the model.</span>`;
  const L = result.league || {};
  $('topCards').innerHTML = result.rows.slice(0,3).map((r,i) => {
    const s = r.profile?.batter?.split || {};
    return `<article class="top-card">
      <div class="tc-head"><span class="tc-rank">${i+1}</span><span>${escape(r.team)} ${r.side === 'home' ? 'vs' : '@'} ${escape(r.opponent)}</span></div>
      <h3><button class="link" title="Open player card" data-card="${i}">${escape(r.name)}</button></h3>
      <p class="tc-vs">vs ${r.pitcherId ? `<button class="link" title="Open player card" data-card="${i}" data-role="pitcher">${escape(r.pitcherName)}</button>` : escape(r.pitcherName)}, ${r.pitcherHand}HP · ${escape(r.venue)}</p>
      <div class="probability">${pct(r.probability)}</div>
      <div class="tc-stats">${cell('HR', r.profile?.batter?.all?.hr ?? 0)}${cell('ISO', avg(s.iso), tone(s.iso, L.iso, true))}${cell('Barrel', pct(s.barrel), tone(s.barrel, L.barrel, true))}${cell('EV', num(s.ev), tone(s.ev, L.ev, true, 0.02))}</div>
      <div class="card-bottom">${evidence(r)}<button class="secondary small" data-detail="${i}">Full breakdown</button></div></article>`;
  }).join('');
  const notes = [...context.failures, ...result.notes];
  if (result.leaguePA < 10000) notes.unshift('Early-season sample: estimates are heavily regressed. No prior-season data is included.');
  if (audit.excludedDelayedGames.length) notes.push(`${audit.excludedDelayedGames.length} suspended/resumed game(s) excluded to avoid backdated outcomes.`);
  notes.push('Lineups are weighted recent starts, not confirmed participation. Active-roster status is as of the previous day; day-of injuries and rest are unknown.');
  notes.push('Percentages are uncalibrated estimates, conditional on starting and the model’s assumed plate appearances.');
  notes.push('Stat colors compare with the league average through the cutoff: gold favors the hitter, blue favors the pitcher.');
  $('notes').innerHTML = notes.map(n => `<li>${escape(n)}</li>`).join('');
  $('noteCount').textContent = `(${notes.length})`;
  renderScore();
  renderRows();
  // Restore earlier calls for this day by loading just the games that were called.
  const calledGames = [...new Set(Object.keys(current.state.picks).map(k => k.split(':')[0]))];
  if (calledGames.length) {
    const target = current;
    Promise.allSettled(calledGames.map(loadGame)).then(() => { if (target === current) { renderScore(); renderRows(); } });
  }
  // Warm the game-status request so the first call only waits for one box score.
  const warm = current;
  setTimeout(() => { if (warm === current) gameStatuses().catch(() => {}); }, 400);
  if (current.state.revealedAll) $('outcomeStatus').textContent = 'Results were revealed for this day, so uncalled hitters are locked.';
  status(context.games.length ? (result.rows.length ? '' : 'No hitters could be ranked because historical active rosters were unavailable.') : 'No regular-season games are scheduled for this date.');
}

function renderOutcomes() {
  if (!current?.outcomes) return;
  renderScore();
  renderRows();
  $('outcomeSummary').hidden = !revealVisible;
  $('revealButton').textContent = revealVisible ? 'Hide actual results' : 'Reveal actual results';
  const s = summarizeOutcomes(current.result.rows, current.outcomes);
  const me = scoreDay();
  $('outcomeSummary').innerHTML = `<div><b>${me.points}</b><span>your points (${me.won}–${me.lost})</span></div><div><b>${s.topHitters} / ${s.topEligible}</b><span>model top 10 who homered</span></div><div><b>${s.hitters} / ${s.eligible}</b><span>board hitters who homered</span></div><div><b>${s.homeRuns}</b><span>total HR on the board</span></div><div><b>${s.didNotBat}</b><span>did not bat</span></div>`;
  $('outcomeStatus').textContent = revealVisible
    ? `All results shown. Uncalled hitters are now locked for this day. Rankings and percentages are unchanged.${s.unavailable ? ` ${s.unavailable} result(s) unavailable and not counted.` : ''}`
    : 'Results hidden. Your calls still show their results.';
}

async function revealResults() {
  if (!current) return;
  if (current.allLoaded) { revealVisible = !revealVisible; renderOutcomes(); return; }
  const token = generation, target = current;
  $('revealButton').disabled = true;
  $('outcomeStatus').textContent = 'Loading every box score…';
  target.state.revealedAll = true;
  saveDay(target.result.date, target.state);
  try {
    await mapLimited(target.context.games.map(g => g.id), 4, id => loadGame(id));
    if (token !== generation || target !== current) return;
    current.allLoaded = true;
    revealVisible = true;
    renderOutcomes();
  } catch (error) {
    if (token === generation && !controller.signal.aborted) $('outcomeStatus').textContent = `Results could not be loaded: ${error.message} The projections are unchanged; try again.`;
  } finally { if (token === generation) $('revealButton').disabled = false; }
}

function showDetail(index) {
  const r = current?.result.rows[index];
  if (!r) return;
  const L = current.result.league || {};
  const stats = [ ['Estimated 1+ HR', pct(r.probability)], ['Expected PA', num(r.expectedPA)], ['HR / matchup PA', `${r.sample.splitHR} / ${r.sample.splitPA}`],
    ['Barrel / batted ball', pct(r.sample.barrelPct)], ['Hard hit', pct(r.sample.hardPct)], ['Average exit velocity', num(r.sample.ev) + ' mph'],
    ['Pull / opposite', `${pct(r.sample.pullPct)} / ${pct(r.sample.oppoPct)}`], ['Air contact', pct(r.sample.flyPct)], ['SLG vs pitcher hand', avg(r.sample.slg)],
    ['Strikeout / walk', `${pct(r.sample.kPct)} / ${pct(r.sample.bbPct)}`], ['Pitcher HR / split PA', `${r.sample.pitcherHR} / ${r.sample.pitcherPA}`], ['Park sample PA', r.sample.parkPA],
    ['Starts, last 30 days', r.recentStarts], ['PA, last 30 days', r.recentPA], ['League HR / PA', pct(L.hrRate, 2)] ];
  const factors = [['Pitcher HR allowance',r.factors.pitcher],['Contact quality',r.factors.contact],['Pitch-mix matchup',r.factors.arsenal],['Park / batting side',r.factors.park],['Spray / park',r.factors.spray],['Bullpen HR allowance',r.factors.bullpen]];
  $('detailBody').innerHTML = `<h2 class="detail-title">${escape(r.name)}</h2><p class="detail-subtitle">${escape(r.team)} · hitting ${ordinal(r.slot)} · bats ${escape(r.bats)}<br>vs ${escape(r.pitcherName)} (${r.pitcherHand}HP) at ${escape(r.venue)}</p>
    <div class="detail-grid">${stats.map(([label,value])=>`<div class="detail-stat"><b>${escape(value)}</b><span>${escape(label)}</span></div>`).join('')}</div>
    <h3>What moves the estimate</h3><div class="factor-list">${factors.map(([label,value])=>`<div class="factor"><span>${label}</span><span class="fbar"><span class="${value >= 1 ? 'up' : 'down'}" style="${value >= 1 ? 'left:50%' : `right:50%`};width:${Math.min(50, Math.abs(value - 1) * 100).toFixed(1)}%"></span></span><b>${num(value,2)}×</b></div>`).join('')}</div>
    <p class="detail-note">Regressed hitter HR per PA: ${pct(r.factors.batterRate)}. After adjustments: ${pct(r.starterPerPA)} per PA against the starter and ${pct(r.bullpenPerPA)} against the bullpen, over an assumed ${num(r.starterPA)} starter PA of ${num(r.expectedPA)} total.</p>
    <h3>Recent form: ${escape(r.name)}</h3>${hitterForm(r)}
    <h3>Recent form: ${escape(r.pitcherName)}</h3>${pitcherForm(r)}
    <h3>Starter's pitch mix against ${escape(r.stand)}HB</h3>${r.arsenal.length ? `<div class="table-wrap"><table class="mini"><thead><tr><th>Pitch</th><th>Usage</th><th>Velocity</th><th>Hitter HR / PA vs pitch</th></tr></thead><tbody>${r.arsenal.slice(0,8).map(p=>`<tr><td>${escape(p.type)}</td><td>${pct(p.usage)}</td><td>${num(p.velocity)} mph</td><td>${p.hr} / ${p.pa}</td></tr>`).join('')}</tbody></table></div>` : '<p class="detail-note">No pre-cutoff arsenal sample; no pitch-mix adjustment applied.</p>'}
    <p class="detail-note">Lineup basis: ${escape(r.lineupEvidence)}. Weighted starts against this hand: ${num(r.sameHandStarts)}. Last inferred start: ${escape(r.lastStart || 'none in 30-day window')}.</p>
    <p class="detail-note">All inputs end ${escape(current.result.through)}. Game ${escape(r.gameId)} · ${escape(current.result.model)}. Estimates, not calibrated probabilities.</p>`;
  $('detailDialog').showModal();
}

// ---------- player cards: the Game Center's own card, in a frame set to this day ----------
let cardFrame = null, cardCall = 0;
function cardFrameFor(date) {
  if (cardFrame?.dataset.date === date) return cardFrame;
  cardFrame?.remove();
  cardFrame = Object.assign(document.createElement('iframe'), {className: 'player-card-frame', title: 'Player card', hidden: true,
    src: `light_mlb.html?embedPlayers=1&date=${encodeURIComponent(date)}`});
  cardFrame.dataset.date = date;
  cardFrame.ready = new Promise(resolve => cardFrame.addEventListener('load', resolve, {once: true}));
  document.body.append(cardFrame);
  return cardFrame;
}
async function openCard(index, role) {
  const r = current?.result.rows[index];
  if (!r) return;
  const call = ++cardCall, frame = cardFrameFor(current.result.date), pitcher = role === 'pitcher';
  frame.hidden = false;
  document.documentElement.classList.add('card-open');
  await frame.ready;
  if (call !== cardCall || frame !== cardFrame || frame.hidden) return;
  frame.focus();
  frame.contentWindow.openEmbeddedPlayerCard({playerId: pitcher ? r.pitcherId : r.id, role: pitcher ? 'pitcher' : 'hitter', gamePk: r.gameId,
    team: pitcher ? r.opponent : r.team, opponent: pitcher ? r.team : r.opponent, side: pitcher === (r.side === 'home') ? 'away' : 'home', jersey: pitcher ? r.pitcherJersey : r.jersey,
    pitcher: pitcher || !r.pitcherId ? null : {id: r.pitcherId, name: r.pitcherName, hand: r.pitcherHand},
    hideResult: !current.state.picks[rowKey(r)] && !revealVisible,
    splits: {hitting: {[r.id]: bothHands(r.profile?.batter, r.pitcherHand)}, pitching: {[r.pitcherId]: bothHands(r.profile?.pitcher, r.stand)}}});
}
// The model keeps the split for this matchup; the other hand is what is left of the season.
function bothHands(side, hand) {
  if (!side?.split || !side.all || !['L', 'R'].includes(hand)) return null;
  const rest = Object.fromEntries(Object.entries(side.all).map(([k, v]) => [k, typeof v === 'number' ? v - (side.split[k] || 0) : v]));
  return {[hand]: side.split, [hand === 'L' ? 'R' : 'L']: rest};
}
function hideCard() {
  if (cardFrame) cardFrame.hidden = true;
  document.documentElement.classList.remove('card-open');
}
addEventListener('message', event => {
  if (event.origin === location.origin && event.source === cardFrame?.contentWindow && event.data?.type === 'player-card-closed') hideCard();
});
addEventListener('keydown', event => { if (event.key === 'Escape' && cardFrame && !cardFrame.hidden) hideCard(); });
// Start loading as soon as someone reaches for a name, so the card opens sooner.
document.addEventListener('pointerover', event => { if (current && event.target.closest?.('[data-card]')) cardFrameFor(current.result.date); });

async function run(date) {
  hideCard();
  clearTimeout(dateTimer);
  const token = ++generation;
  controller?.abort(); worker?.terminate();
  controller = new AbortController();
  const signal = controller.signal;
  current = null;
  revealVisible = false;
  $('revealButton').textContent = 'Reveal actual results';
  $('revealButton').disabled = true;
  $('outcomeSummary').hidden = true;
  $('outcomeStatus').textContent = '';
  $('detailDialog').close();
  $('results').hidden = true;
  $('runButton').disabled = true;
  $('playerFilter').value = '';
  const started = performance.now();
  try {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Enter a complete game date, including a four-digit year.');
    if (!manifest) throw new Error('Historical dates are still loading. Please try again in a moment.');
    if (!coverageDates().some(d => d.date === date)) {
      const dates = coverageDates();
      throw new Error(`This date has no complete snapshot. Available dates: ${dates[0].date} through ${dates.at(-1).date}. Only the prepared 2026 season is currently available; no stale or future statistics will be substituted.`);
    }
    status('Loading matchups and prior-day rosters…');
    $('cutoffBanner').textContent = `Preparing ${date}…`;
    const context = await loadContext(date, signal);
    if (token !== generation) return;
    status('Crunching matchups…');
    const localWorker = worker = new Worker('./hr-worker.js?v=20261209hr5', {type: 'module'});
    const payload = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => { localWorker.terminate(); reject(new Error('Historical snapshot load timed out. Try again.')); }, 30000);
      signal.addEventListener('abort', () => { clearTimeout(timer); reject(new DOMException('Canceled', 'AbortError')); }, {once:true});
      localWorker.onmessage = e => { clearTimeout(timer); localWorker.terminate(); e.data.error ? reject(new Error(e.data.error)) : resolve(e.data); };
      localWorker.onerror = e => { clearTimeout(timer); localWorker.terminate(); reject(new Error(e.message || 'Projection worker failed.')); };
      localWorker.postMessage({context});
    });
    if (token !== generation) return;
    render(payload.result, context, payload.audit, performance.now() - started);
    history.replaceState(null, '', '?date=' + encodeURIComponent(date));
  } catch (error) {
    if (token === generation && !signal.aborted) { status(error.message, true); $('cutoffBanner').textContent = 'No projection published. Missing or invalid inputs are never replaced with future or stale data.'; }
  } finally { if (token === generation) $('runButton').disabled = false; }
}

$('projectionForm').addEventListener('submit', event => {event.preventDefault(); run($('projectionDate').value);});
$('projectionDate').addEventListener('change', () => {
  clearTimeout(dateTimer);
  const date = $('projectionDate').value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(date) && Number(date.slice(0,4)) >= 1900) dateTimer = setTimeout(() => run(date), 500);
});
$('seasonEndButton').addEventListener('click', () => { if(defaultDate) {$('projectionDate').value=defaultDate; run(defaultDate);} });
$('revealButton').addEventListener('click', revealResults);
$('randomButton').addEventListener('click', () => {
  const dates = coverageDates().filter(d => d.pa >= 10000 && d.games > 0);
  if (!dates.length) return;
  const date = dates[Math.floor(Math.random() * dates.length)].date;
  $('projectionDate').value = date; run(date);
});
$('playerFilter').addEventListener('input', renderRows);
$('sortBy').addEventListener('change', renderRows);
for (const b of document.querySelectorAll('.seg-btn')) b.addEventListener('click', () => {
  view = b.dataset.view;
  document.querySelectorAll('.seg-btn').forEach(x => x.classList.toggle('active', x === b));
  renderRows();
});
// Start fetching a game's box score as soon as the pointer reaches its call buttons (never displayed until a call).
document.addEventListener('pointerover', event => {
  const picker = event.target.closest('.picker');
  if (!picker || !current) return;
  const key = picker.querySelector('[data-key]')?.dataset.key;
  const gameId = key?.split(':')[0];
  if (gameId && !current.outcomes?.[gameId] && !current.loading?.[gameId]) loadGame(gameId).catch(() => {});
});
document.addEventListener('click', event => {
  const cycle = event.target.closest('[data-cycle]');
  if (cycle) {
    if (cycle.dataset.cycle === 'b') { bWin = H_WINDOWS[(H_WINDOWS.indexOf(bWin) + 1) % H_WINDOWS.length]; store.set('bWin', bWin); }
    else { pWin = P_WINDOWS[(P_WINDOWS.indexOf(pWin) + 1) % P_WINDOWS.length]; store.set('pWin', pWin); }
    applyWindows(); return;
  }
  const pick = event.target.closest('[data-pick]');
  if (pick) { makePick(pick.dataset.key, pick.dataset.pick); return; }
  const card = event.target.closest('[data-card]');
  if (card) { openCard(Number(card.dataset.card), card.dataset.role); return; }
  const button = event.target.closest('[data-detail]');
  if (button) showDetail(Number(button.dataset.detail));
});
$('closeDialog').addEventListener('click', () => $('detailDialog').close());
$('exportButton').addEventListener('click', () => {
  if (!current) return;
  const {statusPromise, loading, ...plain} = current;
  const blob = new Blob([JSON.stringify(plain,null,2)], {type:'application/json'});
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = `hr-projection-${current.result.date}-${current.result.model}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
const soundBtn = document.createElement('button');
soundBtn.type = 'button'; soundBtn.className = 'ghost sound';
const paintSound = () => { soundBtn.textContent = soundOn ? 'Sound on' : 'Sound off'; soundBtn.setAttribute('aria-pressed', soundOn); };
soundBtn.addEventListener('click', () => { soundOn = !soundOn; store.set('sound', soundOn); paintSound(); });
paintSound();
$('projectionForm').append(soundBtn);

function applyWindows() { const b = document.querySelector('.board-wrap'); b.dataset.bw = bWin; b.dataset.pw = pWin; }
applyWindows();

async function initialize() {
  try {
    if (location.protocol === 'file:') throw new Error('Open through the site server. For local use, run: python -m http.server 8000, then visit http://localhost:8000/hr-projections.html');
    const response = await fetch('./data/hr-projections/manifest.json', {cache:'no-store'});
    if (!response.ok) throw new Error('Historical snapshots are not built. Run python tools/build_hr_snapshots.py --season 2026.');
    manifest = await response.json();
    const dates = coverageDates();
    if (!dates.length) throw new Error('No complete historical snapshots are available.');
    const today = new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    const completed = Object.values(manifest.seasons).map(s => s.regularSeasonEndDate || s.dates.filter(d=>d.games>0).at(-1)?.date)
      .filter(date=>date && date < today && dates.some(d=>d.date===date)).sort();
    defaultDate = completed.at(-1) || dates.filter(d=>d.games>0 && d.date<=today).at(-1)?.date || dates.at(-1).date;
    $('projectionDate').min = dates[0].date; $('projectionDate').max = dates.at(-1).date;
    $('seasonEndButton').title = `Last regular-season day, ${defaultDate}`;
    const requested = new URLSearchParams(location.search).get('date');
    const date = requested || defaultDate;
    $('projectionDate').value = date;
    await run(date);
  } catch (error) { status(error.message, true); $('cutoffBanner').textContent = 'Historical data unavailable.'; }
}
initialize();
