// node --test scripts/check-team-comparison.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname, '../app.js'), 'utf8');
const context = vm.createContext({ Map, Date });
vm.runInContext(source.slice(source.indexOf('const TEAM_COMPARISON_METRICS ='), source.indexOf('let gameDialogGeneration =')), context);
const metricKeys = vm.runInContext('TEAM_COMPARISON_METRICS.map(metric => metric.key)', context);

test('offense, opponent production, sacks, interceptions and their given-up versions stay distinct', () => {
  const group = (name, values) => ({ name, stats: Object.entries(values).map(([name, value]) => ({ name, value })) });
  const payload = { season: { year: 2026, type: 2 }, results: {
    stats: { categories: [group('passing', { passingYards: 582, passingTouchdowns: 5, sacks: 4, interceptions: 3 }), group('rushing', { rushingYards: 289, rushingTouchdowns: 5 }), group('defensive', { sacks: 7 }), group('defensiveInterceptions', { interceptions: 6, interceptionTouchdowns: 1 }), group('general', { fumblesTouchdowns: 1 }), group('returning', { kickReturnTouchdowns: 1, puntReturnTouchdowns: 0 })] },
    opponent: [group('passing', { passingYards: 601, passingTouchdowns: 6 }), group('rushing', { rushingYards: 190, rushingTouchdowns: 2 }), group('defensiveInterceptions', { interceptionTouchdowns: 1 })],
  } };
  const row = context.normalizeTeamComparison(payload, { id: 2 }, 2026);
  assert.deepEqual({ ...row.values }, { passYards: 582, passTds: 5, rushYards: 289, rushTds: 5, passYardsAllowed: 601, passTdsAllowed: 6, rushYardsAllowed: 190, rushTdsAllowed: 2, sacks: 7, sacksAllowed: 4, ints: 6, intsThrown: 3, dstTds: 3, dstTdsAllowed: 1 });
  assert.equal(context.normalizeTeamComparison(payload, { id: 2 }, 2025), null);
  payload.season.type = 1;
  assert.equal(context.normalizeTeamComparison(payload, { id: 2 }, 2026), null);
});

test('32-team ranks use the correct direction and share ranks for ties', () => {
  const rows = Array.from({ length: 32 }, (_, i) => ({ id: String(i), values: Object.fromEntries(metricKeys.map((key) => [key, i])) }));
  rows[30].values.passTds = 31;
  const ranked = context.rankTeamComparisons(rows);
  assert.equal(ranked[31].ranks.passYards, 1);
  assert.equal(ranked[0].ranks.passYards, 32);
  assert.equal(ranked[0].ranks.passYardsAllowed, 1);
  assert.equal(ranked[0].ranks.sacksAllowed, 1);
  assert.equal(ranked[31].ranks.sacks, 1);
  assert.equal(ranked[30].ranks.passTds, 1);
  assert.equal(ranked[31].ranks.passTds, 1);
  assert.equal(ranked[29].ranks.passTds, 3);
  assert.equal(ranked[31].ranks.qbRushTds, 1);
  assert.equal(ranked[0].ranks.qbRushTdsAllowed, 1);
  assert.equal(ranked[0].ranks.teTdsAllowed, 1);
  assert.equal(ranked[31].ranks.ints, 1);
  assert.equal(ranked[0].ranks.intsThrown, 1);
});

test('missing league data never becomes a zero or an invented /32 rank', () => {
  const empty = context.normalizeTeamComparison({ season: { year: 2026, type: 2 }, results: {} }, { id: 1 }, 2026);
  assert(Object.values(empty.values).every((value) => value === null));
  const rows = Array.from({ length: 31 }, (_, i) => ({ id: String(i), values: Object.fromEntries(metricKeys.map((key) => [key, i])) }));
  assert(context.rankTeamComparisons(rows).every((row) => Object.values(row.ranks).every((rank) => rank === null)));
});

test('rows come in produce / give-up pairs, with pass TDs next to pass TDs allowed', () => {
  const keys = [...metricKeys];
  assert.equal(keys.indexOf('passTdsAllowed'), keys.indexOf('passTds') + 1);
  assert.equal(keys.indexOf('qbRushTdsAllowed'), keys.indexOf('qbRushTds') + 1);
  assert.equal(keys.indexOf('teTdsAllowed'), keys.indexOf('teTds') + 1);
  assert.equal(keys.indexOf('dstTdsAllowed'), keys.indexOf('dstTds') + 1);
  // Touchdown rows lead their sections.
  assert(keys.indexOf('passTds') < keys.indexOf('passYards'));
  assert(keys.indexOf('rushTds') < keys.indexOf('rushYards') && keys.indexOf('qbRushTds') < keys.indexOf('rushYards'));
  assert(keys.indexOf('dstTds') < keys.indexOf('sacks'));
});

test('QB rushing and TE touchdowns are credited to the team and charged to the opponent', () => {
  context.normalizedNflTeam = (value) => ({ JAC: 'JAX', WSH: 'WAS', LAR: 'LA' }[String(value || '').toUpperCase()] || String(value || '').toUpperCase());
  const rows = [
    { season: '2025', seasontype: 'REG', position: 'QB', team: 'BUF', opponentteam: 'MIA', rushingtds: '2', receivingtds: '0' },
    { season: '2025', seasontype: 'REG', position: 'RB', team: 'BUF', opponentteam: 'MIA', rushingtds: '3', receivingtds: '0' },
    { season: '2025', seasontype: 'REG', position: 'TE', team: 'LA', opponentteam: 'SF', rushingtds: '0', receivingtds: '1' },
    { season: '2025', seasontype: 'POST', position: 'QB', team: 'BUF', opponentteam: 'KC', rushingtds: '4', receivingtds: '0' },
  ];
  const totals = context.positionTouchdownsFromWeekly(rows, 2025);
  assert.equal(totals.get('BUF').qbRushTds, 2);
  assert.equal(totals.get('MIA').qbRushTdsAllowed, 2);
  assert.equal(totals.get('LA').teTds, 1);
  assert.equal(totals.get('SF').teTdsAllowed, 1);
  assert.equal(totals.get('MIA').teTds, 0);
  assert.equal(totals.has('KC'), false);
});

test('matchup edge compares a team with the opponent on the paired row', () => {
  const metric = vm.runInContext("TEAM_COMPARISON_METRICS.find(m => m.key === 'passTds')", context);
  const own = { ranks: { passTds: 3 } }; const opp = { ranks: { passTdsAllowed: 28 } };
  assert.equal(context.teamComparisonEdge(own, opp, metric).edge, 25);
  const resist = vm.runInContext("TEAM_COMPARISON_METRICS.find(m => m.key === 'passTdsAllowed')", context);
  assert.equal(context.teamComparisonEdge({ ranks: { passTdsAllowed: 28 } }, { ranks: { passTds: 3 } }, resist).edge, -25);
  assert.equal(context.teamComparisonEdge({ ranks: {} }, opp, metric), null);
});

test('ESPN box scores add QB rushing and TE touchdowns using roster positions', () => {
  context.normalizedNflTeam = (value) => ({ JAC: 'JAX', WSH: 'WAS', LAR: 'LA' }[String(value || '').toUpperCase()] || String(value || '').toUpperCase());
  context.emptyPositionTotals = vm.runInContext('emptyPositionTotals', context);
  const cat = (name, keys, rows) => ({ name, keys, athletes: rows.map(([id, stats]) => ({ athlete: { id }, stats })) });
  const summary = { boxscore: { players: [
    { team: { abbreviation: 'BUF' }, statistics: [
      cat('passing', ['completions/passingAttempts'], [['qb', ['12/19']]]),
      cat('rushing', ['rushingAttempts', 'rushingYards', 'yardsPerRushAttempt', 'rushingTouchdowns'], [['qb', ['10', '121', '12.1', '1']], ['rb', ['12', '50', '4.2', '2']]]),
      cat('receiving', ['receptions', 'receivingYards', 'yardsPerReception', 'receivingTouchdowns'], [['te', ['4', '40', '10', '1']], ['wr', ['5', '90', '18', '1']]]),
    ] },
    { team: { abbreviation: 'LAR' }, statistics: [
      cat('passing', ['completions/passingAttempts'], [['ramsqb', ['20/30']]]),
      cat('rushing', ['rushingAttempts', 'rushingYards', 'yardsPerRushAttempt', 'rushingTouchdowns'], [['ramsqb', ['3', '9', '3', '1']]]),
    ] },
  ] } };
  const totals = new Map();
  const positions = new Map([['BUF', new Map([['qb', 'QB'], ['rb', 'RB'], ['te', 'TE'], ['wr', 'WR']])], ['LA', new Map()]]);
  context.addBoxScorePositionTouchdowns(totals, summary, { away: { abbrev: 'BUF' }, home: { abbrev: 'LAR' } }, positions);
  assert.deepEqual({ ...totals.get('BUF') }, { qbRushTds: 1, qbRushTdsAllowed: 1, teTds: 1, teTdsAllowed: 0 });
  // No roster entry: a player with 5+ pass attempts counts as the QB.
  assert.deepEqual({ ...totals.get('LA') }, { qbRushTds: 1, qbRushTdsAllowed: 1, teTds: 0, teTdsAllowed: 1 });
});

test('matchup rating is opponent rank minus team rank, +31 at full strength', () => {
  assert.match(context.matchupRatingStyle(31), /34, 197, 94.*--matchup-a:0\.650/);
  assert.match(context.matchupRatingStyle(-31), /239, 68, 68/);
  assert.equal(context.matchupRatingStyle(0), '');
});
