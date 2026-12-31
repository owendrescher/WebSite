// node --test scripts/check-announcer.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname, '../app.js'), 'utf8');
const game = { id: 'g1', shortName: 'CHI @ GB', away: { id: '3', abbrev: 'CHI', shortName: 'Bears' }, home: { id: '9', abbrev: 'GB', shortName: 'Packers' } };
const context = vm.createContext({ state: { games: [game] }, liveState: { seenScores: new Set() } });
vm.runInContext(source.slice(source.indexOf('function teamNicknameForGame('), source.indexOf('const announcer = {')), context);

test('field goals read the team and the score, leader last', () => {
  const plays = context.otherScoringPlays(game, { scoringPlays: [
    { id: 'fg1', text: 'Cairo Santos 41 Yd Field Goal', scoringType: { name: 'field-goal', displayName: 'Field Goal' }, team: { id: '3' }, awayScore: 25, homeScore: 23, period: { number: 4 }, clock: { displayValue: '2:00' } },
  ] });
  assert.equal(plays.length, 1);
  assert.equal(plays[0].speech, 'Bears field goal. 25 to 23, Bears.');
});

test('safeties are read; extra points, two-point tries, missed kicks and TDs are not', () => {
  const plays = context.otherScoringPlays(game, { scoringPlays: [
    { id: 's1', text: 'Safety', scoringType: { name: 'safety', displayName: 'Safety' }, team: { id: '9' }, awayScore: 7, homeScore: 9 },
    { id: 'td', text: 'X 5 Yd Run (Kick)', scoringType: { name: 'touchdown' }, team: { id: '3' }, awayScore: 7, homeScore: 7 },
    { id: 'pat', text: 'Extra point good', scoringType: { name: 'extra-point', displayName: 'Extra Point' }, team: { id: '3' } },
    { id: '2pt', text: 'Two-point conversion', scoringType: { name: 'two-point-conversion' }, team: { id: '3' } },
    { id: 'miss', text: 'Kicker 52 Yd Field Goal NO GOOD', scoringType: { name: 'field-goal' }, team: { id: '3' } },
  ] });
  assert.deepEqual([...plays.map((play) => play.speech)], ['Packers safety. 9 to 7, Packers.']);
  assert.equal(context.spokenScoreLine(game, 10, 10), 'Tied at 10.');
});

test('touchdown calls: team, scorer, yardage and type', () => {
  assert.equal(context.touchdownSpeech({ gameId: 'g1', team: 'CHI', scorer: "D'Andre Swift", result: '12 YD · Receiving TD' }), "Bears! D'Andre Swift! 12-yard receiving touchdown!");
  assert.equal(context.touchdownSpeech({ gameId: 'g1', team: 'GB', scorer: 'Xavier McKinney', result: '45 YD · Interception return TD' }), 'Packers! Xavier McKinney! 45-yard interception return touchdown!');
  assert.equal(context.touchdownSpeech({ gameId: 'g1', team: 'GB', scorer: '', result: 'Touchdown' }), 'Packers! Touchdown!');
});

test('announcements are ordered by game clock', () => {
  assert(context.gameClockOrder(2, '0:04') > context.gameClockOrder(2, '5:40'));
  assert(context.gameClockOrder(3, '14:00') > context.gameClockOrder(2, '0:04'));
});

test('announcer picks an American voice, never a British one, and honours the menu choice', () => {
  const voices = [
    { name: 'Google UK English Male', lang: 'en-GB' }, { name: 'Daniel', lang: 'en-GB' },
    { name: 'Microsoft Ryan Online (Natural) - English (United Kingdom)', lang: 'en-GB' },
    { name: 'Google US English', lang: 'en-US' }, { name: 'Microsoft Zira - English (United States)', lang: 'en-US' },
    { name: 'Microsoft David - English (United States)', lang: 'en-US' },
  ];
  const ctx = vm.createContext({ liveState: { voiceName: '' }, window: { speechSynthesis: { getVoices: () => voices } } });
  vm.runInContext(source.slice(source.indexOf('const ANNOUNCER_VOICE_PREFERENCES'), source.indexOf("if ('speechSynthesis' in window) {\n  window.speechSynthesis.addEventListener")), ctx);
  assert.equal(ctx.pickAnnouncerVoice().name, 'Microsoft David - English (United States)');
  voices.push({ name: 'Microsoft Andrew Online (Natural) - English (United States)', lang: 'en-US' });
  assert.equal(ctx.pickAnnouncerVoice().name, 'Microsoft Andrew Online (Natural) - English (United States)');
  voices.splice(3);
  assert.equal(ctx.pickAnnouncerVoice(), null); // only UK voices: browser default with lang en-US
  voices.push({ name: 'Google US English', lang: 'en-US' });
  assert.equal(ctx.pickAnnouncerVoice().name, 'Google US English');
  ctx.liveState.voiceName = 'Daniel';
  assert.equal(ctx.pickAnnouncerVoice().name, 'Daniel');
  assert.deepEqual([...ctx.announcerVoices().map((voice) => voice.name)], ['Google US English']);
});
