// Evaluation-only module. Never imported by the projection model or its worker.
export function normalizeOutcome(boxscore, status) {
  const detail = status?.detailedState || 'Status unavailable';
  const canceled = /postpon|cancel|suspend/i.test(detail);
  const final = status?.abstractGameState === 'Final' && !canceled;
  const live = status?.abstractGameState === 'Live' && !canceled;
  const players = {};
  for (const side of ['away', 'home']) {
    for (const p of Object.values(boxscore?.teams?.[side]?.players || {})) {
      const b = p.stats?.batting || {}, arm = p.stats?.pitching || {};
      const pa = Number(b.plateAppearances) || 0;
      const order = Number(p.battingOrder);
      const doubles = Number(b.doubles) || 0, triples = Number(b.triples) || 0, hr = Number(b.homeRuns) || 0;
      players[String(p.person.id)] = {
        name: p.person.fullName, pa, ab: Number(b.atBats) || 0, hits: Number(b.hits) || 0,
        doubles, triples, hr, xbh: doubles + triples + hr, runs: Number(b.runs) || 0, rbi: Number(b.rbi) || 0,
        k: Number(b.strikeOuts) || 0, bb: Number(b.baseOnBalls) || 0, tb: Number(b.totalBases) || 0,
        appeared: Number(b.gamesPlayed) > 0 || pa > 0,
        started: Number.isFinite(order) && order > 0 && order % 100 === 0,
        pitching: Number(arm.gamesPitched) > 0 || arm.inningsPitched != null ? {
          ip: arm.inningsPitched || '0.0', hr: Number(arm.homeRuns) || 0,
          k: Number(arm.strikeOuts) || 0, hits: Number(arm.hits) || 0,
          er: Number(arm.earnedRuns) || 0, bb: Number(arm.baseOnBalls) || 0,
          pitches: Number(arm.numberOfPitches ?? arm.pitchesThrown) || null,
        } : null,
      };
    }
  }
  return {final, live, detail, players};
}

export function outcomeFor(row, outcomes) {
  const game = outcomes?.[row.gameId];
  if (!game) return {kind: 'unknown', label: 'Not loaded'};
  if (game.error) return {kind: 'unavailable', label: 'Unavailable'};
  if (!game.final && !game.live) return {kind: 'pending', label: game.detail};
  const batter = game.players[row.id];
  if (!batter?.pa) return {kind: game.final ? 'dnp' : 'pending', label: game.final ? (batter?.appeared ? 'No plate appearance' : 'Did not bat') : 'No PA yet', batter, final:game.final};
  const best = batter.hr ? 'HR' : batter.xbh ? 'XBH' : batter.hits ? 'H' : 'NONE';
  return {kind: batter.hr ? 'hr' : 'nohr', best, label: batter.hr ? `${batter.hr} HR` : game.final ? 'No home run' : 'No HR yet',
    batter, pitcher: game.players[row.pitcherId]?.pitching, final: game.final};
}

// The game: call the hitter's best outcome tier. Bigger calls pay more.
export const PICKS = {
  HR:   {label: 'HR',   name: 'Home run',  points: 10, hits: b => b.hr > 0},
  XBH:  {label: 'XBH',  name: 'Extra-base hit (2B, 3B or HR)', points: 4, hits: b => b.xbh > 0},
  H:    {label: 'H',    name: 'Any hit',   points: 2, hits: b => b.hits > 0},
  NONE: {label: '0',    name: 'No hit',    points: 3, hits: b => b.hits === 0},
};

// Returns state: 'waiting' (results not loaded), 'void' (no PA / not final), 'win' or 'miss'.
export function gradePick(pick, row, outcomes) {
  const rule = PICKS[pick];
  const o = outcomeFor(row, outcomes);
  if (o.kind === 'unknown') return {state: 'waiting', o};
  if (!o.final || !o.batter?.pa) return {state: 'void', o, reason: o.kind === 'dnp' ? o.label : o.kind === 'unavailable' ? 'Result unavailable' : 'Game not final'};
  const win = rule.hits(o.batter);
  return {state: win ? 'win' : 'miss', o, points: win ? rule.points : 0};
}

export function summarizeOutcomes(rows, outcomes) {
  const eligible = rows.map(r => outcomeFor(r, outcomes)).filter(o => o.final && o.batter?.pa > 0);
  const top = rows.slice(0, 10).map(r => outcomeFor(r, outcomes)).filter(o => o.final && o.batter?.pa > 0);
  return {eligible: eligible.length, hitters: eligible.filter(o=>o.kind==='hr').length,
    homeRuns: eligible.reduce((n,o)=>n+o.batter.hr,0), topEligible: top.length, topHitters: top.filter(o=>o.kind==='hr').length,
    didNotBat: rows.filter(r=>outcomeFor(r,outcomes).kind==='dnp').length,
    unavailable: rows.filter(r=>['unavailable','unknown'].includes(outcomeFor(r,outcomes).kind)).length};
}
