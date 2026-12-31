// node --test scripts/check-touchdowns.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../app.js'), 'utf8');
const context = vm.createContext({ Intl, Date, Map, Set,
  teamPalette: () => ({ primary: '#123456', secondary: '#abcdef' }),
  readableTeamColor: (color) => color, statusText: () => 'Final',
});
for (const [start, end] of [
  ['function touchdownPlays(', 'function enrichGameFromSummary('],
  ['function normalizeTouchdownPlay(', 'function gameScoreboardHtml('],
  ['function touchdownTeam(', 'function populatePropOptions('],
]) vm.runInContext(source.slice(source.indexOf(start), source.indexOf(end)), context);
const game = { id: 'game', date: '2025-09-07T17:00Z', shortName: 'TB @ ATL', away: { id: '27', abbrev: 'TB' }, home: { id: '1', abbrev: 'ATL' } };
const score = { id: '110', text: 'Bijan Robinson 50 Yd pass from Michael Penix Jr. (Younghoe Koo Kick)', scoringType: { name: 'touchdown' }, team: { id: '1' }, period: { number: 1 }, clock: { displayValue: '13:14' }, homeScore: 7, awayScore: 0 };
const detail = { ...score, text: '(Shotgun) M.Penix pass short right to B.Robinson for 50 yards, TOUCHDOWN.', wallclock: '2025-09-07T17:05:23Z' };

test('scoring summary and play-by-play become one TD with full scorer and passer', () => {
  const summary = { scoringPlays: [score], drives: { previous: [{ plays: [detail] }], current: { plays: [detail] } }, boxscore: { players: [{ statistics: [{ athletes: [{ athlete: { id: '4430807', displayName: 'Bijan Robinson' } }] }] }] } };
  const items = context.dedupeTouchdowns(context.touchdownPlays(summary).map((play) => context.normalizeTouchdownPlay(game, play, summary)).filter(Boolean));
  assert.equal(items.length, 1);
  assert.equal(items[0].scorer, 'Bijan Robinson');
  assert.equal(items[0].detail, 'Pass from Michael Penix Jr.');
  assert.match(items[0].result, /50 YD.*Receiving TD/);
  assert.match(items[0].headshot, /4430807/);
  assert.equal(items[0].sortTime, Date.parse(detail.wallclock));
  assert.equal(items[0].raw, detail.text);
});

test('rushing, defensive and special-teams summaries identify scorer and outcome', () => {
  for (const [text, name, kind] of [
    ['James Cook III 8 Yd Run (Kick)', 'James Cook III', 'Rushing'],
    ['Kenny Moore II 41 Yd Interception Return (Kick)', 'Kenny Moore II', 'Interception return'],
    ['Nick Bolton 36 Yd Fumble Return (Kick)', 'Nick Bolton', 'Fumble return'],
    ['Denzel Ward 0 Yd Fumble Recovery (Kick)', 'Denzel Ward', 'Fumble recovery'],
    ['Devin Hester 90 Yd Kickoff Return (Kick)', 'Devin Hester', 'Kick return'],
  ]) {
    const parsed = context.parseTouchdownText(text);
    assert.equal(parsed.scorer, name);
    assert(parsed.result.includes(kind));
  }
});

test('duplicates ignore wording but retain different scores by the same player', () => {
  const items = [context.normalizeTouchdownPlay(game, score), context.normalizeTouchdownPlay(game, detail), context.normalizeTouchdownPlay(game, { ...score, id: 'later', period: { number: 4 }, clock: { displayValue: '1:10' } })];
  const unique = context.dedupeTouchdowns(items).sort((a, b) => b.sortTime - a.sortTime);
  assert.equal(unique.length, 2);
  assert.equal(unique[0].id, 'later');
  assert.equal(context.normalizeTouchdownPlay(game, { ...detail, text: 'TOUCHDOWN overturned. No Play.' }), null);
});

test('real event timestamps order overlapping games, newest first', () => {
  const early = context.normalizeTouchdownPlay(game, detail);
  const late = context.normalizeTouchdownPlay({ ...game, id: 'other' }, { ...detail, wallclock: '2025-09-07T17:15:00Z' });
  assert.deepEqual([early, late].sort((a, b) => b.sortTime - a.sortTime).map((item) => item.gameId), ['other', 'game']);
});

test('a failed or partial summary never wipes a game\'s touchdowns; a real one can remove overturned TDs', () => {
  const ctx = vm.createContext({});
  vm.runInContext(`const lastScoringSummaries = new Map(); this.summaries = lastScoringSummaries;
    ${source.slice(source.indexOf('function mergeTouchdownUpdate('), source.indexOf('function touchdownPlays('))}
    ${source.slice(source.indexOf('function dedupeTouchdowns('), source.indexOf('function populatePropOptions('))}`, ctx);
  const td = (gameId, id, sortTime) => ({ gameId, id, sortTime });
  const current = [td('a', '1', 1), td('a', '2', 2), td('b', '3', 3), td('c', '4', 4)];
  ctx.summaries.set('a', { scoringPlays: [] });
  ctx.summaries.set('b', {});
  // a: loaded, TD 2 overturned. b: answered without scoring data. c: request failed.
  const merged = ctx.mergeTouchdownUpdate(current, [td('a', '1', 1)], new Set(['a', 'b']));
  assert.deepEqual([...merged.map((item) => item.id)], ['4', '3', '1']);
});
