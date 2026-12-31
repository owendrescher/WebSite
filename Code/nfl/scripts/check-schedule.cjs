// Run with node --test scripts/check-schedule.cjs. No packages or network needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const source = readFileSync(join(__dirname, '..', 'app.js'), 'utf8');
function scheduleContext(getJson, selectedDate = '2026-09-23') {
  const context = vm.createContext({
    URL, Intl, Date, Map, Promise,
    API_BASE: 'https://site.web.api.espn.com/apis/site/v2/sports/football/nfl',
    state: { selectedDate }, getJson, normalizeGame: (event) => event,
  });
  vm.runInContext(source.slice(source.indexOf('function todayValue()'), source.indexOf('function nflWeekOneStart(')), context);
  vm.runInContext(source.slice(source.indexOf('async function fetchScoreboard()'), source.indexOf('async function findMostRecentSlateDate(')), context);
  return context;
}

test('week queries seven supported dates and keeps late Eastern kickoffs', async () => {
  const requests = [];
  const games = [
    { id: 'thursday', date: '2026-09-25T00:15Z' },
    { id: 'monday', date: '2026-09-29T00:15Z' },
    { id: 'outside', date: '2026-09-30T17:00Z' },
  ];
  const context = scheduleContext(async (url) => {
    const dates = new URL(url).searchParams.get('dates');
    assert.match(dates, /^\d{8}$/);
    requests.push(dates);
    // Repeated/out-of-window upstream events must not leak into the slate.
    return { events: [...games, games[0]] };
  });
  const result = await context.fetchScoreboard();
  assert.deepEqual(requests.sort(), ['20260923', '20260924', '20260925', '20260926', '20260927', '20260928', '20260929']);
  assert.deepEqual(Array.from(result.games, (game) => game.id), ['thursday', 'monday']);
});

test('season history includes January/February and filters season/type locally', async () => {
  const requests = [];
  const context = scheduleContext(async (url) => {
    const year = new URL(url).searchParams.get('dates');
    requests.push(year);
    return { events: year === '2025' ? [
      { id: 'september', date: '2025-09-07T17:00Z', season: { year: 2025, type: 2 } },
      { id: 'old-playoff', date: '2025-01-12T18:00Z', season: { year: 2024, type: 3 } },
    ] : [
      { id: 'january', date: '2026-01-04T18:00Z', season: { year: 2025, type: 2 } },
      { id: 'super-bowl', date: '2026-02-08T23:30Z', season: { year: 2025, type: 3 } },
      { id: 'new-season', date: '2026-09-13T17:00Z', season: { year: 2026, type: 2 } },
    ] };
  });
  const [regular, playoffs] = await Promise.all([context.fetchSeasonScoreboard(2025, '2'), context.fetchSeasonScoreboard(2025, '3')]);
  assert.deepEqual(Array.from(regular, (game) => game.id), ['september', 'january']);
  assert.deepEqual(Array.from(playoffs, (game) => game.id), ['super-bowl']);
  assert.deepEqual(requests.sort(), ['2025', '2026']);
  const range = await context.fetchScoreboardRange('2025-12-31', '2026-01-06');
  assert.deepEqual(Array.from(range, (game) => game.id), ['january']);
});

test('failed calendar requests can be retried instead of caching rejection', async () => {
  let calls = 0;
  const context = scheduleContext(async () => {
    if (++calls === 1) throw new Error('Network unavailable');
    return { events: [] };
  });
  await assert.rejects(context.fetchCalendarScoreboard(2025), /Network unavailable/);
  await context.fetchCalendarScoreboard(2025);
  assert.equal(calls, 2);
});
