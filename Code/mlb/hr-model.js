// Pure, deterministic model. No fetch, storage, system clock, target-day boxscores, or outcomes.
export const MODEL_VERSION = 'hr-pregame-v1';
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const ratio = (a, b, fallback = 0) => b > 0 ? a / b : fallback;
const dayDistance = (a, b) => (Date.parse(a + 'T12:00:00Z') - Date.parse(b + 'T12:00:00Z')) / 86400000;
const priorRate = (events, sample, prior, weight) => (events + prior * weight) / (sample + weight);

export function validateSnapshot(snapshot, date) {
  if (snapshot.schema !== 1 || snapshot.date !== date) throw new Error('Snapshot date/schema mismatch. Projection stopped.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || dayDistance(date, snapshot.through) !== 1) {
    throw new Error('The snapshot must end exactly one day before the selected date.');
  }
  if (snapshot.start >= date || !Array.isArray(snapshot.metrics) || !snapshot.metrics.includes('pa')) {
    throw new Error('Invalid feature coverage.');
  }
  if ((snapshot.recentGames || []).some(g => g.date >= date || g.date < snapshot.start)) {
    throw new Error('Future or out-of-coverage lineup history detected.');
  }
  for (const log of Object.values(snapshot.logs || {})) {
    for (const line of [...log.b, ...log.p]) if (line[0] >= date) throw new Error('Future game log detected.');
  }
}

function accessor(snapshot) {
  const indexes = Object.fromEntries(snapshot.metrics.map((key, i) => [key, i]));
  return (row, name) => Number(row?.[indexes[name]]) || 0;
}

function hittingSide(player, pitcherHand) {
  if (player.bats === 'S') return pitcherHand === 'L' ? 'R' : pitcherHand === 'R' ? 'L' : 'U';
  return ['L', 'R'].includes(player.bats) ? player.bats : 'U';
}

// Nine position slots prevent an implausible lineup of only outfielders / first basemen.
// Eligibility is supplied by prior-day roster positions, never the target game's boxscore.
export function inferLineup(snapshot, roster, team, pitcherHand, date) {
  const m = accessor(snapshot);
  const history = snapshot.recentGames.filter(g => g.date < date && (g.home === team || g.away === team));
  const candidates = roster.filter(p => p.position !== 'P' || m(snapshot.players[p.id]?.b?.all, 'pa') >= 20).map(p => {
    let rawStarts = 0, recentPA = 0, starts = 0, sameStarts = 0, orderSum = 0, orderWeight = 0, lastStart = '';
    for (const game of history) {
      const order = game.lineups[team]?.indexOf(String(p.id)) ?? -1;
      if (order < 0) continue;
      rawStarts++; recentPA += Number(game.pa?.[String(p.id)]) || 0;
      const opponent = game.home === team ? game.away : game.home;
      const same = ['L', 'R'].includes(pitcherHand) && game.starters[opponent]?.hand === pitcherHand;
      const weight = 2 ** (-dayDistance(date, game.date) / 10);
      starts += weight;
      if (same) sameStarts += weight;
      const orderW = weight * (same ? 3 : 1);
      orderSum += (order + 1) * orderW;
      orderWeight += orderW;
      if (game.date > lastStart) lastStart = game.date;
    }
    // Same-handed starts are deliberately more influential than the last game's lineup.
    const score = 0.35 * starts + 0.65 * sameStarts + 0.005;
    return {...p, score, starts, sameStarts, lastStart, rawStarts, recentPA,
      orderEstimate: orderWeight ? orderSum / orderWeight : 8.5,
      lineupEvidence: sameStarts > 1 ? 'handedness history' : starts > 1 ? 'recent starts' : 'roster only'};
  });
  const slots = ['C', '1B', '2B', '3B', 'SS', 'OF', 'OF', 'OF', 'DH'];
  const eligible = (p, slot) => {
    if (slot === 'DH') return true;
    if (slot === 'OF') return ['OF', 'LF', 'CF', 'RF'].includes(p.position);
    return p.position === slot;
  };
  // DP maximizes historical starting evidence while keeping every player unique.
  let states = new Map([[0, {score: 0, players: []}]]);
  for (const p of candidates) {
    const next = new Map(states);
    for (const [mask, state] of states) for (let i = 0; i < slots.length; i++) {
      if ((mask & (1 << i)) || !eligible(p, slots[i])) continue;
      const key = mask | (1 << i);
      const score = state.score + p.score;
      if (!next.has(key) || score > next.get(key).score) next.set(key, {score, players: [...state.players, {...p, inferredPosition: slots[i]}]});
    }
    states = next;
  }
  let selected = states.get(511)?.players;
  let positionalFallback = false;
  if (!selected) {
    // Historical roster position labels may be incomplete. Keep that limitation explicit.
    selected = candidates.sort((a, b) => b.score - a.score || Number(a.id) - Number(b.id)).slice(0, 9);
    positionalFallback = true;
  }
  selected.sort((a, b) => a.orderEstimate - b.orderEstimate || b.score - a.score || Number(a.id) - Number(b.id));
  return {players: selected.map((p, i) => ({...p, slot: i + 1})), positionalFallback,
    historyGames: history.length, handednessGames: history.filter(g => g.starters[g.home === team ? g.away : g.home]?.hand === pitcherHand).length};
}

// Descriptive stat line for display only. Never feeds the probability.
export function statLine(m, row) {
  if (!row) return null;
  const r = (a, b) => ratio(m(row, a), m(row, b), null);
  const ab = m(row, 'ab'), hits = m(row, 'hits'), tb = m(row, 'tb'), pa = m(row, 'pa');
  return {pa, ab, tb, hr: m(row, 'hr'), hits, k: m(row, 'k'), bb: m(row, 'bb'),
    avg: r('hits', 'ab'), slg: r('tb', 'ab'), iso: ab ? (tb - hits) / ab : null,
    obp: pa ? (hits + m(row, 'bb')) / pa : null, hrRate: r('hr', 'pa'), kRate: r('k', 'pa'), bbRate: r('bb', 'pa'),
    barrel: r('barrel', 'bbe'), hard: r('hard', 'evN'), ev: r('evSum', 'evN'), la: r('laSum', 'laN'),
    air: r('air', 'bbe'), pull: r('pull', 'sprayN'), oppo: r('oppo', 'sprayN'),
    whiff: r('whiffs', 'swings'), swing: r('swings', 'pitches'), velo: r('veloSum', 'veloN'),
    hrPerAir: r('hr', 'air'), bbe: m(row, 'bbe'), xbh: m(row, 'xbh'), ...pitchingRates(m(row, 'outs'), m(row, 'hr'), m(row, 'k'), m(row, 'bb'), hits)};
}

function pitchingRates(outs, hr, k, bb, hits) {
  const per9 = x => outs ? x * 27 / outs : null;
  return {outs, ip: outs ? `${Math.floor(outs / 3)}.${outs % 3}` : '0.0', hr9: per9(hr), k9: per9(k), bb9: per9(bb), h9: per9(hits),
    whip: outs ? (bb + hits) * 3 / outs : null};
}

// Recent form from per-game logs (display only).
// Hitters: last 5 / 10 / 20 games. Pitchers: last start and last 3 starts (appearances for relievers/openers).
// Hot/cold compares last-10 SLG with the same hitter's SLG *before* those games, scaled by how much
// SLG naturally varies over that many at-bats, so a hot label means a change unlikely to be noise alone.
export const HEAT = {games: 10, minRecentPA: 25, minBasePA: 100, z: 1.5, minDiff: 0.075};
export function recentForm(snapshot, pid, season) {
  const log = snapshot.logs?.[String(pid)], F = snapshot.logFields;
  if (!log || !F) return null;
  const rows = (kind, list) => list.map(line => Object.fromEntries(F[kind].map((f, i) => [f, line[i]])));
  const sum = list => list.reduce((a, g) => { for (const [k, v] of Object.entries(g)) if (typeof v === 'number') a[k] = (a[k] || 0) + v; return a; }, {});
  const out = {};
  const games = rows('b', log.b);
  if (games.length) {
    const window = n => {
      const t = sum(games.slice(-n)), list = games.slice(-n);
      return {n: list.length, from: list[0]?.date, to: list.at(-1)?.date, pa: t.pa || 0, ab: t.ab || 0, hits: t.hits || 0,
        hr: t.hr || 0, xbh: t.xbh || 0, avg: ratio(t.hits, t.ab, null), slg: ratio(t.tb, t.ab, null),
        iso: t.ab ? (t.tb - t.hits) / t.ab : null, kRate: ratio(t.k, t.pa, null), barrel: ratio(t.barrel, t.bbe, null)};
    };
    out.batter = {windows: Object.fromEntries([5, 10, 20].map(n => [n, window(n)])), heat: heat(sum(games.slice(-HEAT.games)), season)};
  }
  const apps = rows('p', log.p);
  if (apps.length) {
    const starts = apps.filter(a => a.start);
    const pool = starts.length ? starts : apps;
    const window = n => {
      const list = pool.slice(-n), t = sum(list);
      return {n: list.length, dates: list.map(a => a.date), ...pitchingRates(t.outs || 0, t.hr || 0, t.k || 0, t.bb || 0, t.hits || 0),
        hr: t.hr || 0, k: t.k || 0, bb: t.bb || 0, hits: t.hits || 0, pitches: t.pitches || 0, pa: t.pa || 0,
        avg: ratio(t.hits, t.ab, null), slg: ratio(t.tb, t.ab, null)};
    };
    out.pitcher = {unit: starts.length ? 'start' : 'outing', windows: {1: window(1), 3: window(3)}};
  }
  return out;
}

function heat(recent, season) {
  if (!season || !recent.ab) return null;
  const base = {pa: season.pa - recent.pa, ab: season.ab - recent.ab, hits: season.hits - recent.hits,
    tb: season.tb - recent.tb, xbh: season.xbh - recent.xbh, hr: season.hr - recent.hr};
  if (recent.pa < HEAT.minRecentPA || base.pa < HEAT.minBasePA || base.ab <= 0) return null;
  const recentSlg = recent.tb / recent.ab, baseSlg = base.tb / base.ab;
  // Per-AB variance of total bases from the hitter's own baseline mix (doubles stand in for all non-HR XBH).
  const singles = base.hits - base.xbh, others = base.xbh - base.hr;
  const meanSq = (singles + 4 * others + 16 * base.hr) / base.ab;
  const sd = Math.sqrt(Math.max(meanSq - baseSlg ** 2, 0.01) / recent.ab);
  const diff = recentSlg - baseSlg, z = diff / sd;
  const label = z >= HEAT.z && diff >= HEAT.minDiff ? 'hot' : z <= -HEAT.z && diff <= -HEAT.minDiff ? 'cold' : 'steady';
  return {label, z, diff, recentSlg, baseSlg, recentPA: recent.pa};
}

function regressMetric(m, row, numerator, denominator, reference, strength) {
  return priorRate(m(row, numerator), m(row, denominator), reference, strength);
}

export function projectBatter(snapshot, batter, pitcher, game, slot, side, rosterPlayer) {
  const m = accessor(snapshot);
  const league = snapshot.league.all;
  const baseline = priorRate(m(league, 'hr'), m(league, 'pa'), 0.03, 200);
  const hand = ['L', 'R'].includes(pitcher?.throws) ? pitcher.throws : 'U';
  const stand = hittingSide(batter, hand);
  const bAll = batter.b?.all;
  const bSplit = hand === 'U' ? bAll : batter.b?.[hand];
  const pAll = pitcher?.p?.all;
  const pSplit = stand === 'U' ? pAll : pitcher?.p?.[stand];
  const handLeague = snapshot.league[stand + ':' + hand] || league;
  const handBaseline = priorRate(m(handLeague, 'hr'), m(handLeague, 'pa'), baseline, 250);
  const batterBase = priorRate(m(bAll, 'hr'), m(bAll, 'pa'), baseline, 200);
  const batterRate = priorRate(m(bSplit, 'hr'), m(bSplit, 'pa'), batterBase, 100);
  const pitcherBase = priorRate(m(pAll, 'hr'), m(pAll, 'pa'), baseline, 300);
  const pitcherRate = priorRate(m(pSplit, 'hr'), m(pSplit, 'pa'), pitcherBase, 150);
  const pitcherFactor = clamp(pitcherRate / handBaseline, 0.55, 1.8);

  const leagueBarrel = ratio(m(league, 'barrel'), m(league, 'bbe'), 0.07);
  const leagueHard = ratio(m(league, 'hard'), m(league, 'evN'), 0.38);
  const leagueAir = ratio(m(league, 'air'), m(league, 'bbe'), 0.45);
  const leagueEV = ratio(m(league, 'evSum'), m(league, 'evN'), 88);
  const quality = (row) => {
    const barrel = regressMetric(m, row, 'barrel', 'bbe', leagueBarrel, 80);
    const hard = regressMetric(m, row, 'hard', 'evN', leagueHard, 80);
    const air = regressMetric(m, row, 'air', 'bbe', leagueAir, 80);
    const ev = regressMetric(m, row, 'evSum', 'evN', leagueEV, 80);
    return clamp(1 + 0.12 * (ratio(barrel, leagueBarrel, 1) - 1)
      + 0.08 * (ratio(hard, leagueHard, 1) - 1) + 0.08 * (ratio(air, leagueAir, 1) - 1)
      + 0.01 * (ev - leagueEV), 0.8, 1.25);
  };
  const contactFactor = quality(bSplit) * Math.sqrt(quality(pSplit));

  const pitchRows = Object.entries(pitcher?.p || {}).filter(([key]) => key.endsWith(':' + stand));
  const pitchTotal = pitchRows.reduce((sum, [, r]) => sum + m(r, 'pitches'), 0);
  let arsenalRaw = 0;
  const arsenal = [];
  for (const [key, row] of pitchRows) {
    const type = key.split(':')[0];
    const hitterRow = batter.b?.[type + ':' + hand];
    const usage = ratio(m(row, 'pitches'), pitchTotal);
    const against = priorRate(m(hitterRow, 'hr'), m(hitterRow, 'pa'), batterRate, 80);
    arsenalRaw += usage * ratio(against, batterRate, 1);
    arsenal.push({type, usage, pa: m(hitterRow, 'pa'), hr: m(hitterRow, 'hr'),
      velocity: ratio(m(row, 'veloSum'), m(row, 'veloN'), null)});
  }
  // Terminal-pitch outcomes are noisy; pitch-specific affinity receives only a modest adjustment.
  const arsenalFactor = pitchTotal ? clamp(1 + 0.2 * (arsenalRaw - 1), 0.85, 1.15) : 1;

  const parkRows = snapshot.parks[String(game.venue.id)] || {};
  const park = parkRows[stand];
  const standLeague = snapshot.league[stand] || league;
  const standRate = priorRate(m(standLeague, 'hr'), m(standLeague, 'pa'), baseline, 250);
  const parkRate = priorRate(m(park, 'hr'), m(park, 'pa'), standRate, 2000);
  const parkFactor = clamp(parkRate / standRate, 0.75, 1.3);
  const pull = priorRate(m(bSplit, 'pull'), m(bSplit, 'sprayN'), 0.4, 80);
  const oppo = priorRate(m(bSplit, 'oppo'), m(bSplit, 'sprayN'), 0.25, 80);
  let sprayRaw = 0;
  for (const [direction, share] of [['pull', pull], ['oppo', oppo], ['center', 1 - pull - oppo]]) {
    const ref = snapshot.league[stand + ':' + direction];
    const local = parkRows[stand + ':' + direction];
    const refRate = priorRate(m(ref, 'hr'), m(ref, 'air'), 0.08, 100);
    const localRate = priorRate(m(local, 'hr'), m(local, 'air'), refRate, 300);
    sprayRaw += share * ratio(localRate, refRate, 1);
  }
  const sprayFactor = clamp(1 + 0.25 * (sprayRaw - 1), 0.9, 1.1);

  const opponent = game[side === 'away' ? 'home' : 'away'];
  const pen = snapshot.bullpens[String(opponent.id)];
  const penRow = pen?.[stand] || pen?.all;
  const penRate = priorRate(m(penRow, 'hr'), m(penRow, 'pa'), standRate, 400);
  const penFactor = clamp(penRate / standRate, 0.7, 1.5);
  const common = parkFactor * sprayFactor;
  const starterPerPA = clamp(batterRate * pitcherFactor * contactFactor * arsenalFactor * common, 0.002, 0.18);
  const bullpenPerPA = clamp(batterRate * penFactor * quality(bSplit) * common, 0.002, 0.18);
  const expectedPA = clamp(4.65 - 0.1 * (slot - 1) - (side === 'home' ? 0.1 : 0), 3.5, 5);
  const starterPA = Math.min(2.2, expectedPA); // fixed pregame assumption, never realized game length
  const probability = 1 - (1 - starterPerPA) ** starterPA * (1 - bullpenPerPA) ** (expectedPA - starterPA);
  return {
    id: String(rosterPlayer.id), name: rosterPlayer.name || batter.name, team: game[side].abbreviation,
    jersey: rosterPlayer.jersey || '', pitcherJersey: pitcher?.jersey || '',
    opponent: opponent.abbreviation, gameId: game.id, side, slot, bats: batter.bats || 'U', stand,
    pitcherId: opponent.pitcher?.id || null, pitcherName: opponent.pitcher?.name || 'Starter unknown',
    pitcherHand: hand, venue: game.venue.name, probability, expectedPA, starterPA, starterPerPA, bullpenPerPA,
    sample: {pa: m(bAll, 'pa'), splitPA: m(bSplit, 'pa'), hr: m(bAll, 'hr'), splitHR: m(bSplit, 'hr'),
      pitcherPA: m(pSplit, 'pa'), pitcherHR: m(pSplit, 'hr'), parkPA: m(park, 'pa'),
      avg: ratio(m(bSplit, 'hits'), m(bSplit, 'ab'), null),
      seasonAvg: ratio(m(bAll, 'hits'), m(bAll, 'ab'), null),
      seasonSlg: ratio(m(bAll, 'tb'), m(bAll, 'ab'), null),
      pitcherTotalPA: m(pAll, 'pa'), pitcherTotalHR: m(pAll, 'hr'),
      pitcherK: ratio(m(pSplit, 'k'), m(pSplit, 'pa'), null),
      pitcherBB: ratio(m(pSplit, 'bb'), m(pSplit, 'pa'), null),
      pitcherAvg: ratio(m(pSplit, 'hits'), m(pSplit, 'ab'), null),
      pitcherSlg: ratio(m(pSplit, 'tb'), m(pSplit, 'ab'), null),
      barrelPct: ratio(m(bSplit, 'barrel'), m(bSplit, 'bbe'), null),
      hardPct: ratio(m(bSplit, 'hard'), m(bSplit, 'evN'), null),
      ev: ratio(m(bSplit, 'evSum'), m(bSplit, 'evN'), null),
      flyPct: ratio(m(bSplit, 'air'), m(bSplit, 'bbe'), null),
      kPct: ratio(m(bSplit, 'k'), m(bSplit, 'pa'), null), bbPct: ratio(m(bSplit, 'bb'), m(bSplit, 'pa'), null),
      pullPct: ratio(m(bSplit, 'pull'), m(bSplit, 'sprayN'), null),
      oppoPct: ratio(m(bSplit, 'oppo'), m(bSplit, 'sprayN'), null),
      slg: ratio(m(bSplit, 'tb'), m(bSplit, 'ab'), null)},
    factors: {batterRate, pitcher: pitcherFactor, contact: contactFactor, arsenal: arsenalFactor,
      park: parkFactor, spray: sprayFactor, bullpen: penFactor},
    arsenal: arsenal.sort((a, b) => b.usage - a.usage),
    evidence: m(bSplit, 'pa') >= 150 && m(pSplit, 'pa') >= 100 ? 'Established' : m(bSplit, 'pa') >= 50 ? 'Limited' : 'Thin',
    lineupEvidence: rosterPlayer.lineupEvidence, sameHandStarts: rosterPlayer.sameStarts,
    lastStart: rosterPlayer.lastStart, recentStarts: rosterPlayer.rawStarts || 0, recentPA: rosterPlayer.recentPA || 0,
    profile: {batter: {all: statLine(m, bAll), split: statLine(m, bSplit)},
      pitcher: {all: statLine(m, pAll), split: statLine(m, pSplit), name: pitcher?.name || null}},
    form: {batter: recentForm(snapshot, rosterPlayer.id, statLine(m, bAll))?.batter || null,
      pitcher: opponent.pitcher?.id ? recentForm(snapshot, opponent.pitcher.id)?.pitcher || null : null},
  };
}

export function buildProjections(snapshot, context) {
  validateSnapshot(snapshot, context.date);
  if (context.rosterDate !== snapshot.through) throw new Error('Roster cutoff does not match statistical cutoff.');
  const rows = [], notes = [];
  for (const game of context.games) {
    if (game.date !== context.date || game.type !== 'R') continue;
    for (const side of ['away', 'home']) {
      const team = game[side], opponent = game[side === 'away' ? 'home' : 'away'];
      const roster = context.rosters[String(team.id)];
      if (!roster?.length) { notes.push(`${team.name}: prior-day active roster unavailable; no lineup ranked.`); continue; }
      const pitcherId = String(opponent.pitcher?.id);
      const priorRosterPitcher = context.rosters[String(opponent.id)]?.find(p => String(p.id) === pitcherId);
      const knownPitcher = snapshot.players[pitcherId];
      const pitcher = {...(knownPitcher || {p: {}}), jersey: priorRosterPitcher?.jersey || '',
        throws: knownPitcher?.throws || (opponent.pitcher?.hand && opponent.pitcher.hand !== 'U' ? opponent.pitcher.hand : priorRosterPitcher?.throws || 'U')};
      const hand = pitcher?.throws || 'U';
      if (hand === 'U') notes.push(`${team.abbreviation}: starter/hand unknown; using neutral matchup estimates.`);
      const inferred = inferLineup(snapshot, roster, String(team.id), hand, context.date);
      if (inferred.positionalFallback) notes.push(`${team.abbreviation}: incomplete position coverage; lineup uses highest prior starting evidence.`);
      if (!inferred.handednessGames) notes.push(`${team.abbreviation}: no recent starts against ${hand}HP in the snapshot; using all recent starts.`);
      for (const p of inferred.players) {
        const existing = snapshot.players[String(p.id)];
        const batter = {...(existing || {b: {}}), bats: existing?.bats || p.bats || 'U'};
        rows.push(projectBatter(snapshot, batter, pitcher, game, p.slot, side, p));
      }
    }
  }
  rows.sort((a, b) => b.probability - a.probability || Number(a.id) - Number(b.id) || Number(a.gameId) - Number(b.gameId));
  const lm = accessor(snapshot);
  return {model: MODEL_VERSION, date: context.date, through: snapshot.through, rows,
    league: statLine(lm, snapshot.league.all),
    notes: [...new Set(notes)], leaguePA: snapshot.leaguePA,
    assumptions: {lineups: 'Inferred from prior starts and prior-day active roster; not confirmed.',
      matchup: 'Historical schedule probable pitchers; not a timestamped pregame archive.',
      probability: 'Uncalibrated heuristic estimates, conditional on starting and assumed plate appearances.'}};
}
