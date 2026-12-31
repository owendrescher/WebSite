/*
 * MLB postseason center.
 *
 * Loaded before live-dashboard-prototype.js. Everything here only runs when called,
 * so it can freely use the dashboard's globals (getJson, escapeHtml, dateInput, ...),
 * which exist by the time any of these functions are invoked.
 *
 * Responsibilities:
 *  - Fetch and normalize the season's postseason series (Wild Card -> World Series).
 *  - Compute every series' state "as of" the selected dashboard date, so scrolling the
 *    date back through October replays the bracket exactly as it stood that day.
 *  - Know every postseason format MLB has used (WS-only, 4-team, 1981 split season,
 *    8-team, 10-team, the one-off 16-team 2020 field, 12-team), project the field
 *    before the postseason starts, and flag first/last years of each format.
 *  - Tag scoreboard cards with the series they belong to.
 *  - Render the Playoffs tab of the player card.
 */

const PS_GAME_TYPES = ['F', 'D', 'L', 'W'];
const PS_ROUND_RANK = { F: 1, D: 2, L: 3, W: 4 };
const PS_ROUND_NAMES = { F: 'Wild Card', D: 'Division Series', L: 'Championship Series', W: 'World Series' };
const PS_LIVE_POLL_MS = 30000;
const PS_IDLE_POLL_MS = 3 * 60 * 1000;

const psSeasonInfoCache = new Map();
const psSeriesCache = new Map();
const psGameIndexBySeason = new Map();
const psPlayerTabCache = new Map();
const psLeadersCache = new Map();
let psPageRenderSeq = 0;
let psPagePollTimer = 0;
let psPageLastFingerprint = '';
let psSelectedSeriesKey = '';
let psCardTagRefreshTimer = 0;

/* ------------------------------------------------------------------ */
/* Formats                                                             */
/* ------------------------------------------------------------------ */

const PS_FORMATS = {
  wsOnly: {
    key: 'wsOnly',
    name: 'Pennant winners only',
    teamsPerLeague: 1,
    rounds: ['W'],
    bestOf: { W: 7 },
    summary: 'The team with the best record in each league won the pennant and went straight to the World Series.',
  },
  lcs5: {
    key: 'lcs5',
    name: '4-team field',
    teamsPerLeague: 2,
    rounds: ['L', 'W'],
    bestOf: { L: 5, W: 7 },
    summary: 'East and West division winners met in a best-of-five League Championship Series; pennant winners played a best-of-seven World Series.',
  },
  split81: {
    key: 'split81',
    name: 'Split-season field',
    teamsPerLeague: 4,
    rounds: ['D', 'L', 'W'],
    bestOf: { D: 5, L: 5, W: 7 },
    summary: 'The strike split the season in two. First-half and second-half division winners met in a best-of-five Division Series, then a best-of-five LCS.',
  },
  lcs7: {
    key: 'lcs7',
    name: '4-team field',
    teamsPerLeague: 2,
    rounds: ['L', 'W'],
    bestOf: { L: 7, W: 7 },
    summary: 'East and West division winners met in a best-of-seven League Championship Series; pennant winners played a best-of-seven World Series.',
  },
  none: {
    key: 'none',
    name: 'No postseason',
    teamsPerLeague: 0,
    rounds: [],
    bestOf: {},
    summary: 'The players’ strike ended the season on August 11. No postseason or World Series was played.',
  },
  team8: {
    key: 'team8',
    name: '8-team field',
    teamsPerLeague: 4,
    rounds: ['D', 'L', 'W'],
    bestOf: { D: 5, L: 7, W: 7 },
    summary: 'Three division winners plus one wild card per league. Best-of-five Division Series, best-of-seven LCS and World Series. A wild card could not face its own division winner in the Division Series.',
  },
  team10: {
    key: 'team10',
    name: '10-team field',
    teamsPerLeague: 5,
    rounds: ['F', 'D', 'L', 'W'],
    bestOf: { F: 1, D: 5, L: 7, W: 7 },
    summary: 'Three division winners plus two wild cards per league. The wild cards met in a one-game Wild Card Game; the winner faced the #1 seed, and #2 faced #3.',
  },
  team16: {
    key: 'team16',
    name: '16-team field',
    teamsPerLeague: 8,
    rounds: ['F', 'D', 'L', 'W'],
    bestOf: { F: 3, D: 5, L: 7, W: 7 },
    summary: 'Top two in every division plus the two best remaining records in each league. Best-of-three Wild Card Series at the higher seed (1v8, 2v7, 3v6, 4v5); later rounds at neutral sites.',
  },
  team12: {
    key: 'team12',
    name: '12-team field',
    teamsPerLeague: 6,
    rounds: ['F', 'D', 'L', 'W'],
    bestOf: { F: 3, D: 5, L: 7, W: 7 },
    summary: 'Three division winners plus three wild cards per league. Seeds 1 and 2 get byes; best-of-three Wild Card Series at the higher seed (3v6, 4v5). No reseeding.',
  },
};

// Years where the format changed. Shown as a hoverable "?" next to the Playoff Picture title.
const PS_FORMAT_TRANSITIONS = {
  1968: { tags: ['Last year'], text: 'Last year before divisional play. From 1969 each league split into East and West divisions and the division winners met in a League Championship Series for the pennant.' },
  1969: { tags: ['First year'], text: 'First year of divisional play and the League Championship Series (best-of-five). Before 1969 the team with the best record in each league went straight to the World Series.' },
  1981: { tags: ['First year', 'Last year'], text: 'One-off split-season format. A midseason strike split the year into halves; each half’s division winners met in a Division Series before the LCS. Used only in 1981.' },
  1984: { tags: ['Last year'], text: 'Last year of the best-of-five LCS. It became best-of-seven in 1985.' },
  1985: { tags: ['First year'], text: 'First year of the best-of-seven League Championship Series (it had been best-of-five since 1969).' },
  1993: { tags: ['Last year'], text: 'Last year of the two-division, 4-team postseason. Three divisions and a wild card were adopted for 1994, but the strike cancelled that postseason, so the new format debuted in 1995.' },
  1994: { tags: ['No postseason'], text: 'The first season of three divisions and the wild card, but the players’ strike cancelled the postseason. It is the only year since 1904 without a World Series.' },
  1995: { tags: ['First year'], text: 'First postseason with the Division Series and a wild card: 8 teams, 3 division winners and 1 wild card per league.' },
  2011: { tags: ['Last year'], text: 'Last year of the 8-team postseason (one wild card per league). A second wild card and a one-game Wild Card Game were added in 2012.' },
  2012: { tags: ['First year'], text: 'First year of the 10-team format: a second wild card and a one-game Wild Card Game. That year only, the Division Series used a 2-3 home format (higher seed opened on the road) because the schedule was set late.' },
  2019: { tags: ['Last year'], text: 'Last 10-team postseason before the one-off 16-team 2020 field. The 10-team format returned for 2021.' },
  2020: { tags: ['First year', 'Last year'], text: 'One-off 16-team postseason after a 60-game season. Top two in each division plus two wild cards per league; best-of-three Wild Card Series at the higher seed, then a neutral-site bubble from the Division Series on.' },
  2021: { tags: ['Last year'], text: 'Last year of the 10-team format with a one-game Wild Card Game. It returned after the 2020 one-off, then was replaced by the 12-team format in 2022.' },
  2022: { tags: ['First year'], text: 'First year of the 12-team format: a third wild card, best-of-three Wild Card Series hosted by the higher seed, byes for the top two seeds in each league, and no reseeding.' },
};

function psFormatForSeason(season) {
  const year = Number(season) || new Date().getFullYear();
  if (year <= 1968) return PS_FORMATS.wsOnly;
  if (year === 1981) return PS_FORMATS.split81;
  if (year <= 1984) return PS_FORMATS.lcs5;
  if (year <= 1993) return PS_FORMATS.lcs7;
  if (year === 1994) return PS_FORMATS.none;
  if (year <= 2011) return PS_FORMATS.team8;
  if (year === 2020) return PS_FORMATS.team16;
  if (year <= 2021) return PS_FORMATS.team10;
  return PS_FORMATS.team12;
}

function psFormatTransition(season) {
  return PS_FORMAT_TRANSITIONS[Number(season)] || null;
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const PS_ID_TO_ABBR = (() => {
  const map = {};
  try {
    for (const [abbr, id] of Object.entries(TEAM_IDS || {})) map[Number(id)] = abbr;
  } catch {}
  return map;
})();

function psToday() {
  return formatDate(new Date());
}

function psSelectedDate() {
  const raw = (typeof dateInput !== 'undefined' && dateInput?.value) || '';
  return calendarDateOnly(raw) || psToday();
}

function psEsc(value) {
  return escapeHtml(value == null ? '' : String(value));
}

function psDateLabel(dateKey, options = {}) {
  const date = parseLocalDateValue ? parseLocalDateValue(dateKey) : new Date(`${dateKey}T12:00:00`);
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return String(dateKey || '');
  return date.toLocaleDateString('en-US', { weekday: options.weekday === false ? undefined : 'short', month: 'short', day: 'numeric' });
}

function psTimeLabel(gameDate) {
  const date = new Date(gameDate || '');
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function psLeagueFromTeamNode(team = {}) {
  const id = Number(team?.league?.id);
  if (id === 103) return 'AL';
  if (id === 104) return 'NL';
  const text = `${team?.name || ''} ${team?.abbreviation || ''}`;
  if (/\bAL\b|american/i.test(text)) return 'AL';
  if (/\bNL\b|national/i.test(text)) return 'NL';
  return '';
}

function psTeamFromApi(team = {}) {
  const id = Number(team?.id) || 0;
  const rawAbbr = String(team?.abbreviation || team?.teamCode || '').toUpperCase();
  const name = String(team?.name || team?.teamName || '');
  const league = psLeagueFromTeamNode(team);
  const knownAbbr = PS_ID_TO_ABBR[id] || '';
  const canonical = rawAbbr ? canonicalTeamAbbrev(rawAbbr) : '';
  const placeholder = !id
    || /^(AL|NL|TBD)$/.test(rawAbbr)
    || /\b(league|tbd|winner|wild card)\b/i.test(name)
    || (!knownAbbr && !rawAbbr);
  // Franchise ids are stable across relocations (Expos=120, Nationals=120). Only trust
  // the id map when it agrees with the abbreviation the API reported for that season.
  const abbr = placeholder ? '' : (knownAbbr && (!canonical || canonical === knownAbbr) ? knownAbbr : (canonical || rawAbbr));
  return {
    id,
    abbr,
    key: abbr || (id ? `id:${id}` : `tbd:${league || name}`),
    name: name || abbr || 'TBD',
    clubName: team?.clubName || team?.teamName || name,
    league,
    divisionId: Number(team?.division?.id) || 0,
    placeholder,
  };
}

function psTeamLogo(team) {
  if (!team || team.placeholder || !team.abbr) return 'placeholder.png';
  return getLogoPath(team.abbr) || 'placeholder.png';
}

function psTeamColor(team) {
  if (!team || team.placeholder || !team.abbr) return '#5c7088';
  return getTeamColor(team.abbr) || '#5c7088';
}

function psTeamShort(team) {
  if (!team || team.placeholder) return 'TBD';
  return displayTeamAbbrev(team.abbr) || team.abbr || team.name || 'TBD';
}

function psStandingTeamToTeam(standing) {
  if (!standing) return null;
  const abbr = canonicalTeamAbbrev(standing.abbreviation || '');
  return {
    id: Number(standing.id) || 0,
    abbr,
    key: abbr || `id:${standing.id}`,
    name: standing.name || abbr,
    clubName: standing.name || abbr,
    league: standing.league || '',
    divisionId: Number(standing.divisionId) || 0,
    placeholder: false,
    standing,
  };
}

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

async function psGetSeasonInfo(season) {
  const key = String(season);
  if (psSeasonInfoCache.has(key)) return psSeasonInfoCache.get(key);
  const promise = (async () => {
    const response = await getJson(`${MLB_API_BASE}/seasons/${encodeURIComponent(key)}?sportId=1`);
    const info = listify(response?.seasons)[0] || {};
    return {
      season: Number(key),
      regularSeasonEndDate: calendarDateOnly(info.regularSeasonEndDate || ''),
      postSeasonStartDate: calendarDateOnly(info.postSeasonStartDate || ''),
      postSeasonEndDate: calendarDateOnly(info.postSeasonEndDate || ''),
    };
  })().catch(() => {
    psSeasonInfoCache.delete(key);
    // Reasonable fallback: last Sunday of September / early November.
    return { season: Number(key), regularSeasonEndDate: `${key}-09-30`, postSeasonStartDate: `${key}-10-01`, postSeasonEndDate: `${key}-11-05` };
  });
  psSeasonInfoCache.set(key, promise);
  return promise;
}

function psNormalizeGame(game = {}) {
  const gameType = String(game?.gameType || '').toUpperCase();
  const status = game?.status || {};
  const detailed = String(status.detailedState || '');
  const abstract = String(status.abstractGameState || '');
  const linescore = game?.linescore || null;
  const side = (key) => {
    const node = game?.teams?.[key] || {};
    const score = node.score;
    return {
      team: psTeamFromApi(node.team || {}),
      score: Number.isFinite(Number(score)) && score !== '' && score != null ? Number(score) : null,
      isWinner: node.isWinner === true,
    };
  };
  const away = side('away');
  const home = side('home');
  const isFinal = abstract === 'Final' && !/postpon|cancel/i.test(detailed);
  const isLive = abstract === 'Live' || /in progress|manager challenge|review|delayed/i.test(detailed) && abstract !== 'Final' && abstract !== 'Preview';
  let winnerKey = '';
  if (isFinal) {
    if (away.isWinner) winnerKey = away.team.key;
    else if (home.isWinner) winnerKey = home.team.key;
    else if (away.score != null && home.score != null && away.score !== home.score) winnerKey = away.score > home.score ? away.team.key : home.team.key;
  }
  return {
    gamePk: String(game?.gamePk || ''),
    gameType,
    officialDate: calendarDateOnly(game?.officialDate || game?.gameDate || ''),
    gameDate: game?.gameDate || '',
    startTimeTbd: Boolean(status.startTimeTBD),
    seriesGameNumber: Number(game?.seriesGameNumber) || 0,
    gamesInSeries: Number(game?.gamesInSeries) || 0,
    ifNecessary: String(game?.ifNecessary || '').toUpperCase() === 'Y',
    description: String(game?.description || '').trim(),
    seriesDescription: String(game?.seriesDescription || '').trim(),
    detailed,
    abstract,
    isFinal,
    isLive,
    isCancelled: /postpon|cancel/i.test(detailed) && !isFinal,
    winnerKey,
    away,
    home,
    venue: game?.venue?.name || '',
    linescore: linescore ? {
      inning: Number(linescore.currentInning) || 0,
      ordinal: linescore.currentInningOrdinal || '',
      half: linescore.inningHalf || (linescore.isTopInning === false ? 'Bottom' : linescore.isTopInning === true ? 'Top' : ''),
      outs: Number(linescore.outs) || 0,
    } : null,
  };
}

function psSeriesLabels(round, league, bestOf) {
  const lg = league === 'AL' || league === 'NL' ? league : '';
  if (round === 'W') return { label: 'World Series', short: 'WS', round: 'World Series' };
  if (round === 'L') return { label: `${lg ? `${lg} ` : ''}Championship Series`, short: `${lg}CS`, round: 'LCS' };
  if (round === 'D') return { label: `${lg ? `${lg} ` : ''}Division Series`, short: `${lg}DS`, round: 'Division Series' };
  if (bestOf === 1) return { label: `${lg ? `${lg} ` : ''}Wild Card Game`, short: `${lg} WC`.trim(), round: 'Wild Card Game' };
  return { label: `${lg ? `${lg} ` : ''}Wild Card Series`, short: `${lg} WC`.trim(), round: 'Wild Card Series' };
}

function psNormalizeSeries(entry = {}) {
  const gameType = String(entry?.series?.gameType || '').toUpperCase();
  if (!PS_GAME_TYPES.includes(gameType)) return null;
  const rawGames = listify(entry?.games).filter((game) => PS_GAME_TYPES.includes(String(game?.gameType || '').toUpperCase()));
  if (!rawGames.length) return null;
  const normalized = rawGames.map(psNormalizeGame).filter((game) => game.gamePk && !game.isCancelled);
  // Keep one entry per series game number. A postponed game reappears with a new date;
  // prefer the final/live copy, otherwise the latest scheduled copy.
  const byNumber = new Map();
  for (const game of normalized) {
    const key = game.seriesGameNumber || `pk:${game.gamePk}`;
    const prev = byNumber.get(key);
    const score = (g) => (g.isFinal ? 3 : g.isLive ? 2 : 1);
    if (!prev || score(game) > score(prev) || (score(game) === score(prev) && game.officialDate > prev.officialDate)) byNumber.set(key, game);
  }
  const games = [...byNumber.values()].sort((a, b) => (a.seriesGameNumber - b.seriesGameNumber) || a.officialDate.localeCompare(b.officialDate));
  const first = games[0];
  const bestOf = Math.max(1, ...games.map((game) => game.gamesInSeries || 0));
  const teamA = first.home.team;
  const teamB = first.away.team;
  const leagues = new Set([teamA.league, teamB.league].filter(Boolean));
  let league = gameType === 'W' ? 'MLB' : (leagues.size === 1 ? [...leagues][0] : '');
  if (!league) {
    const desc = `${first.description} ${first.seriesDescription}`;
    league = /\bAL|american/i.test(desc) ? 'AL' : /\bNL|national/i.test(desc) ? 'NL' : '';
  }
  const labels = psSeriesLabels(gameType, league, bestOf);
  const letter = (String(entry?.series?.id || '').match(/_(\d+)$/) || [])[1] || '';
  return {
    id: String(entry?.series?.id || `${gameType}_${first.gamePk}`),
    letter,
    round: gameType,
    league,
    bestOf,
    needed: Math.floor(bestOf / 2) + 1,
    games,
    // Game 1 host is the higher seed in every format except some neutral-site rounds.
    teams: [teamA, teamB],
    label: labels.label,
    short: labels.short,
    roundName: labels.round,
  };
}

async function psGetSeries(season, options = {}) {
  const key = String(season);
  const now = Date.now();
  const cached = psSeriesCache.get(key);
  const isCurrentSeason = Number(key) >= new Date().getFullYear();
  const ttl = isCurrentSeason ? 20000 : 6 * 60 * 60 * 1000;
  if (cached && !options.force && now - cached.at < ttl) return cached.promise;
  const promise = (async () => {
    const url = new URL(`${MLB_API_BASE}/schedule/postseason/series`);
    url.searchParams.set('sportId', '1');
    url.searchParams.set('season', key);
    url.searchParams.set('hydrate', 'team,linescore');
    if (options.force) url.searchParams.set('_live', String(now));
    const response = await getJson(url.toString());
    const series = listify(response?.series).map(psNormalizeSeries).filter(Boolean);
    const index = new Map();
    for (const item of series) {
      for (const game of item.games) index.set(game.gamePk, { series: item, game });
    }
    psGameIndexBySeason.set(key, { index, series, loadedAt: Date.now() });
    return series;
  })().catch((error) => {
    if (psSeriesCache.get(key)?.promise === promise) psSeriesCache.delete(key);
    throw error;
  });
  psSeriesCache.set(key, { at: now, promise });
  return promise;
}

/* ------------------------------------------------------------------ */
/* Series state as of a date                                           */
/* ------------------------------------------------------------------ */

function psSeriesState(series, asOf = psSelectedDate(), options = {}) {
  const today = options.today || psToday();
  const wins = new Map();
  const played = [];
  let live = null;
  for (const game of series.games) {
    if (game.isFinal && game.winnerKey && game.officialDate <= asOf) {
      played.push(game);
      wins.set(game.winnerKey, (wins.get(game.winnerKey) || 0) + 1);
    } else if (game.isLive && game.officialDate === asOf && asOf === today) {
      live = game;
    }
  }
  const [a, b] = series.teams;
  const winsA = wins.get(a.key) || 0;
  const winsB = wins.get(b.key) || 0;
  let winner = null;
  let loser = null;
  if (winsA >= series.needed) { winner = a; loser = b; }
  else if (winsB >= series.needed) { winner = b; loser = a; }
  const lastPlayed = played[played.length - 1] || null;
  const remaining = series.games.filter((game) => !played.includes(game) && game !== live && game.officialDate >= asOf);
  const next = winner ? null : (remaining.find((game) => !game.isFinal || game.officialDate > asOf) || null);
  const started = played.length > 0 || Boolean(live);
  let status = '';
  if (winner) {
    status = series.bestOf === 1 ? `${psTeamShort(winner)} wins` : `${psTeamShort(winner)} wins ${Math.max(winsA, winsB)}-${Math.min(winsA, winsB)}`;
  } else if (started) {
    if (winsA === winsB) status = `Tied ${winsA}-${winsB}`;
    else status = `${psTeamShort(winsA > winsB ? a : b)} leads ${Math.max(winsA, winsB)}-${Math.min(winsA, winsB)}`;
  } else {
    const first = series.games[0];
    status = first ? `Starts ${psDateLabel(first.officialDate)}` : 'Upcoming';
  }
  const elimination = new Set();
  if (!winner && started) {
    if (winsA === series.needed - 1) elimination.add(b.key);
    if (winsB === series.needed - 1) elimination.add(a.key);
  }
  return {
    winsA, winsB, wins, winner, loser, played, live, next, started,
    over: Boolean(winner), status, lastPlayed, elimination,
    gameNumberNext: (live || next)?.seriesGameNumber || 0,
  };
}

function psWinsFor(state, team) {
  if (!state || !team) return 0;
  return state.wins.get(team.key) || 0;
}

/* ------------------------------------------------------------------ */
/* Seeding                                                             */
/* ------------------------------------------------------------------ */

function psStandingSort(a, b) {
  return (Number(b.pct) || 0) - (Number(a.pct) || 0)
    || (Number(b.wins) || 0) - (Number(a.wins) || 0)
    || (Number(a.losses) || 0) - (Number(b.losses) || 0)
    || (Number(a.leagueRank) || 99) - (Number(b.leagueRank) || 99)
    || String(a.name || '').localeCompare(String(b.name || ''));
}

function psWildCardSort(a, b) {
  const ra = Number(a.wildCardRank) || 99;
  const rb = Number(b.wildCardRank) || 99;
  if (ra < 99 || rb < 99) {
    // Wild-card rank from the standings already applies MLB's tiebreakers.
    const pctDiff = (Number(b.pct) || 0) - (Number(a.pct) || 0);
    if (Math.abs(pctDiff) > 1e-9) return pctDiff;
    if (ra !== rb) return ra - rb;
  }
  return psStandingSort(a, b);
}

function psDivisionGroups(teams) {
  const groups = new Map();
  for (const team of teams) {
    const key = team.divisionId || team.division || 'league';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(team);
  }
  for (const list of groups.values()) {
    list.sort((a, b) => {
      const ra = Number(a.divisionRank) || 99;
      const rb = Number(b.divisionRank) || 99;
      const pctDiff = (Number(b.pct) || 0) - (Number(a.pct) || 0);
      if (Math.abs(pctDiff) > 1e-9) return pctDiff;
      if (ra !== rb) return ra - rb;
      return psStandingSort(a, b);
    });
  }
  return groups;
}

function psDivisionLabel(standing) {
  const text = String(standing?.division || '');
  const match = text.match(/\b(East|Central|West)\b/i);
  return match ? match[1] : '';
}

// Returns [{ seed, team (standing row), label }] for one league.
function psProjectLeagueSeeds(standings, league, format) {
  const teams = listify(standings).filter((team) => team.league === league);
  if (!teams.length || !format.teamsPerLeague) return [];
  if (format.key === 'wsOnly') {
    const best = teams.slice().sort(psStandingSort)[0];
    return best ? [{ seed: 1, team: best, label: 'Pennant' }] : [];
  }
  const groups = psDivisionGroups(teams);
  const winners = [...groups.values()].map((list) => list[0]).filter(Boolean).sort(psStandingSort);
  const winnerIds = new Set(winners.map((team) => String(team.id)));
  if (format.key === 'lcs5' || format.key === 'lcs7' || format.key === 'split81') {
    // (1981 projections use full-season leaders; the real split-season field comes from the series.)
    return winners.slice(0, 2).map((team, index) => ({ seed: index + 1, team, label: `${psDivisionLabel(team) || 'Div'} champ` }));
  }
  const seeds = winners.slice(0, 3).map((team, index) => ({ seed: index + 1, team, label: index < 2 && format.key === 'team12' ? 'Bye' : 'Division' }));
  if (format.key === 'team16') {
    const runnersUp = [...groups.values()].map((list) => list[1]).filter(Boolean).sort(psStandingSort);
    runnersUp.slice(0, 3).forEach((team, index) => seeds.push({ seed: 4 + index, team, label: 'Div 2nd' }));
    const taken = new Set(seeds.map((row) => String(row.team.id)));
    teams.filter((team) => !taken.has(String(team.id))).sort(psWildCardSort).slice(0, 2)
      .forEach((team, index) => seeds.push({ seed: 7 + index, team, label: `WC${index + 1}` }));
    return seeds;
  }
  const wildCards = teams.filter((team) => !winnerIds.has(String(team.id))).sort(psWildCardSort);
  const wcCount = format.teamsPerLeague - 3;
  wildCards.slice(0, wcCount).forEach((team, index) => seeds.push({ seed: 4 + index, team, label: wcCount > 1 ? `WC${index + 1}` : 'Wild card' }));
  return seeds;
}

/* ------------------------------------------------------------------ */
/* Bracket model                                                       */
/* ------------------------------------------------------------------ */

function psLeagueSlotTemplate(format, seedRows) {
  const bo = format.bestOf;
  switch (format.key) {
    case 'team12':
      return [
        { id: 'F1', round: 'F', bestOf: bo.F, sides: [{ seed: 4 }, { seed: 5 }] },
        { id: 'F2', round: 'F', bestOf: bo.F, sides: [{ seed: 3 }, { seed: 6 }] },
        { id: 'D1', round: 'D', bestOf: bo.D, sides: [{ seed: 1 }, { from: 'F1' }] },
        { id: 'D2', round: 'D', bestOf: bo.D, sides: [{ seed: 2 }, { from: 'F2' }] },
        { id: 'L', round: 'L', bestOf: bo.L, sides: [{ from: 'D1' }, { from: 'D2' }] },
      ];
    case 'team10':
      return [
        { id: 'F1', round: 'F', bestOf: bo.F, sides: [{ seed: 4 }, { seed: 5 }] },
        { id: 'D1', round: 'D', bestOf: bo.D, sides: [{ seed: 1 }, { from: 'F1' }] },
        { id: 'D2', round: 'D', bestOf: bo.D, sides: [{ seed: 2 }, { seed: 3 }] },
        { id: 'L', round: 'L', bestOf: bo.L, sides: [{ from: 'D1' }, { from: 'D2' }] },
      ];
    case 'team16':
      return [
        { id: 'FA', round: 'F', bestOf: bo.F, sides: [{ seed: 1 }, { seed: 8 }] },
        { id: 'FD', round: 'F', bestOf: bo.F, sides: [{ seed: 4 }, { seed: 5 }] },
        { id: 'FB', round: 'F', bestOf: bo.F, sides: [{ seed: 2 }, { seed: 7 }] },
        { id: 'FC', round: 'F', bestOf: bo.F, sides: [{ seed: 3 }, { seed: 6 }] },
        { id: 'D1', round: 'D', bestOf: bo.D, sides: [{ from: 'FA' }, { from: 'FD' }] },
        { id: 'D2', round: 'D', bestOf: bo.D, sides: [{ from: 'FB' }, { from: 'FC' }] },
        { id: 'L', round: 'L', bestOf: bo.L, sides: [{ from: 'D1' }, { from: 'D2' }] },
      ];
    case 'team8': {
      // Wild card plays the best division winner unless they share a division.
      const bySeed = new Map(seedRows.map((row) => [row.seed, row.team]));
      const wc = bySeed.get(4);
      const sameDivision = (a, b) => a && b && (a.divisionId || a.division) === (b.divisionId || b.division);
      const opponent = sameDivision(wc, bySeed.get(1)) ? 2 : 1;
      const others = [1, 2, 3].filter((seed) => seed !== opponent);
      return [
        { id: 'D1', round: 'D', bestOf: bo.D, sides: [{ seed: opponent }, { seed: 4 }] },
        { id: 'D2', round: 'D', bestOf: bo.D, sides: [{ seed: others[0] }, { seed: others[1] }] },
        { id: 'L', round: 'L', bestOf: bo.L, sides: [{ from: 'D1' }, { from: 'D2' }] },
      ];
    }
    case 'split81':
      return [
        { id: 'D1', round: 'D', bestOf: bo.D, sides: [{ placeholder: 'East half champs' }, { placeholder: 'East half champs' }] },
        { id: 'D2', round: 'D', bestOf: bo.D, sides: [{ placeholder: 'West half champs' }, { placeholder: 'West half champs' }] },
        { id: 'L', round: 'L', bestOf: bo.L, sides: [{ from: 'D1' }, { from: 'D2' }] },
      ];
    case 'lcs5':
    case 'lcs7':
      return [{ id: 'L', round: 'L', bestOf: bo.L, sides: [{ seed: 1 }, { seed: 2 }] }];
    default:
      return [];
  }
}

function psSideFeederLabel(side, slotsById, format) {
  const officialSeeds = ['team10', 'team12', 'team16'].includes(format?.key);
  if (side.placeholder) return side.placeholder;
  if (side.seed) return officialSeeds ? `#${side.seed} seed` : 'Qualifier';
  const feeder = slotsById.get(side.from);
  if (!feeder) return 'TBD';
  const seeds = feeder.sides.map((s) => (s.seed ? `#${s.seed}` : '')).filter(Boolean);
  if (seeds.length === 2 && officialSeeds) return `${seeds[0]}/${seeds[1]} winner`;
  const round = feeder.round === 'F' ? 'WC' : feeder.round === 'D' ? 'DS' : feeder.round === 'L' ? 'LCS' : '';
  return `${round} winner`;
}

function psBuildBracket(context) {
  const { season, format, seedRowsByLeague, seriesList, asOf, mode } = context;
  const today = psToday();
  const fullDate = '9999-12-31';
  const leagues = {};
  const seedByTeamKey = new Map();
  const teamsByKey = new Map();
  for (const league of ['AL', 'NL']) {
    for (const row of seedRowsByLeague[league] || []) {
      const team = psStandingTeamToTeam(row.team);
      if (!team) continue;
      teamsByKey.set(team.key, team);
      seedByTeamKey.set(team.key, { seed: row.seed, label: row.label, league });
    }
  }
  const actual = mode === 'actual' ? seriesList : [];
  const used = new Set();

  for (const league of ['AL', 'NL']) {
    const seedRows = seedRowsByLeague[league] || [];
    const bySeed = new Map(seedRows.map((row) => [row.seed, psStandingTeamToTeam(row.team)]));
    const slots = psLeagueSlotTemplate(format, seedRows).map((slot) => ({ ...slot, league, series: null }));
    const slotsById = new Map(slots.map((slot) => [slot.id, slot]));
    const fullWinner = (slot) => (slot?.series ? psSeriesState(slot.series, fullDate, { today }).winner : null);
    const expectedTeams = (slot) => slot.sides.map((side) => {
      if (side.seed) return bySeed.get(side.seed) || null;
      if (side.from) return fullWinner(slotsById.get(side.from));
      return null;
    }).filter(Boolean);

    // 1) Assign real series to bracket slots by matching participants.
    if (actual.length) {
      for (const round of ['F', 'D', 'L']) {
        const roundSlots = slots.filter((slot) => slot.round === round);
        const pool = actual.filter((series) => series.round === round && series.league === league && !used.has(series.id));
        for (const slot of roundSlots) {
          const expected = expectedTeams(slot).map((team) => team.key);
          const match = pool.find((series) => !used.has(series.id) && series.teams.some((team) => expected.includes(team.key)));
          if (match) { slot.series = match; used.add(match.id); }
        }
        // Anything left (e.g. 1981, or projections that missed a tiebreaker) fills the remaining slots in order.
        const leftovers = pool.filter((series) => !used.has(series.id)).sort((a, b) => a.id.localeCompare(b.id));
        for (const slot of roundSlots) {
          if (slot.series || !leftovers.length) continue;
          slot.series = leftovers.shift();
          used.add(slot.series.id);
        }
      }
      // 2) Reconcile seeds with what actually happened (the higher seed hosts game 1).
      for (const slot of slots) {
        if (!slot.series) continue;
        const seededSides = slot.sides.filter((side) => side.seed);
        // Only Wild Card rounds are always hosted by the higher seed. Division Series in
        // 1995-97 and 2012 used a 2-3 format where the better team opened on the road.
        if (seededSides.length === 2 && slot.round === 'F') {
          const [high, low] = seededSides.map((side) => side.seed).sort((a, b) => a - b);
          const [host, visitor] = slot.series.teams;
          if (!host.placeholder) { seedByTeamKey.set(host.key, { ...(seedByTeamKey.get(host.key) || {}), seed: high, league }); bySeed.set(high, host); }
          if (!visitor.placeholder) { seedByTeamKey.set(visitor.key, { ...(seedByTeamKey.get(visitor.key) || {}), seed: low, league }); bySeed.set(low, visitor); }
        } else if (seededSides.length === 1) {
          const feederSide = slot.sides.find((side) => side.from);
          const feederWinner = feederSide ? fullWinner(slotsById.get(feederSide.from)) : null;
          const byeTeam = slot.series.teams.find((team) => !team.placeholder && (!feederWinner || team.key !== feederWinner.key));
          if (byeTeam && feederWinner) {
            seedByTeamKey.set(byeTeam.key, { ...(seedByTeamKey.get(byeTeam.key) || {}), seed: seededSides[0].seed, league });
            bySeed.set(seededSides[0].seed, byeTeam);
          }
        }
        for (const team of slot.series.teams) if (!team.placeholder && !teamsByKey.has(team.key)) teamsByKey.set(team.key, team);
      }
    }

    // 3) Resolve what each side shows as of the selected date.
    for (const slot of slots) {
      slot.state = slot.series ? psSeriesState(slot.series, asOf, { today }) : null;
    }
    const winnerAsOf = (slot) => slot?.state?.winner || null;
    for (const slot of slots) {
      const resolved = slot.sides.map((side) => {
        if (side.seed) return bySeed.get(side.seed) || null;
        if (side.from) return winnerAsOf(slotsById.get(side.from));
        return null;
      });
      let display;
      if (slot.series) {
        const seriesTeams = slot.series.teams.filter((team) => !team.placeholder);
        const known = resolved.filter(Boolean);
        const allKnown = known.length === slot.sides.length;
        const anyFeeder = slot.sides.some((side) => side.from);
        if (slot.state.started || allKnown || !anyFeeder) {
          // Use the series' own participants (ground truth), ordered by seed.
          display = slot.series.teams.map((team) => (team.placeholder ? null : team));
        } else {
          display = resolved.map((team) => (team ? (seriesTeams.find((t) => t.key === team.key) || team) : null));
        }
      } else {
        display = resolved;
      }
      slot.display = display.map((team, index) => ({
        team,
        placeholder: team ? '' : psSideFeederLabel(slot.sides[index] || {}, slotsById, format),
      }));
      // Higher seed on top.
      slot.display.sort((a, b) => {
        const sa = a.team ? (seedByTeamKey.get(a.team.key)?.seed || 99) : 100;
        const sb = b.team ? (seedByTeamKey.get(b.team.key)?.seed || 99) : 100;
        return sa - sb;
      });
    }
    const champSlot = slotsById.get('L');
    leagues[league] = {
      league,
      slots,
      slotsById,
      champion: champSlot ? winnerAsOf(champSlot) : (format.key === 'wsOnly' ? bySeed.get(1) : null),
      seedRows,
      bySeed,
    };
  }

  // World Series
  let wsSeries = actual.find((series) => series.round === 'W') || null;
  const wsSlot = { id: 'WS', round: 'W', bestOf: format.bestOf.W || 7, league: 'MLB', series: wsSeries, sides: [{ from: 'AL' }, { from: 'NL' }] };
  wsSlot.state = wsSeries ? psSeriesState(wsSeries, asOf, { today }) : null;
  const leagueChamp = (lg) => {
    if (format.key === 'wsOnly') {
      if (mode === 'actual' && wsSeries) return wsSeries.teams.find((team) => team.league === lg) || leagues[lg].champion;
      return leagues[lg].champion;
    }
    return leagues[lg].champion;
  };
  const alChamp = leagueChamp('AL');
  const nlChamp = leagueChamp('NL');
  const wsTeamFor = (lg, champ) => {
    if (!champ) return null;
    if (wsSeries) return wsSeries.teams.find((team) => team.key === champ.key) || champ;
    return champ;
  };
  wsSlot.display = [
    { team: wsTeamFor('AL', alChamp), placeholder: 'AL champion', league: 'AL' },
    { team: wsTeamFor('NL', nlChamp), placeholder: 'NL champion', league: 'NL' },
  ];
  const champion = wsSlot.state?.winner || null;
  return { season, format, mode, asOf, leagues, ws: wsSlot, champion, seedByTeamKey, teamsByKey };
}

/* ------------------------------------------------------------------ */
/* Page rendering                                                      */
/* ------------------------------------------------------------------ */

function psPipsHtml(wins, needed) {
  if (!(needed > 1)) return '';
  let html = '';
  for (let i = 0; i < needed; i += 1) html += `<i class="${i < wins ? 'is-on' : ''}"></i>`;
  return `<span class="ps-pips" aria-label="${wins} of ${needed} wins">${html}</span>`;
}

const PS_DIVISION_LETTER = { 200: 'W', 201: 'E', 202: 'C', 203: 'W', 204: 'E', 205: 'C' };

// Seeds are official from 2012 on. Earlier fields show WC / division letters instead.
function psSeedChipText(team, bracket) {
  const key = bracket.format.key;
  const seedInfo = bracket.seedByTeamKey.get(team.key);
  const standing = team.standing || bracket.teamsByKey.get(team.key)?.standing || null;
  const divisionId = Number(team.divisionId || standing?.divisionId) || 0;
  if (key === 'lcs5' || key === 'lcs7' || key === 'split81' || key === 'wsOnly') {
    return PS_DIVISION_LETTER[divisionId] || (key === 'wsOnly' ? team.league || '' : '');
  }
  if (key === 'team8') {
    if (!seedInfo) return '';
    return seedInfo.seed === 4 ? 'WC' : (PS_DIVISION_LETTER[divisionId] || String(seedInfo.seed));
  }
  return seedInfo?.seed ? String(seedInfo.seed) : '';
}

function psTeamRowHtml(entry, slot, bracket) {
  const team = entry.team;
  const state = slot.state;
  const needed = slot.series?.needed || (Math.floor((slot.bestOf || 1) / 2) + 1);
  if (!team) {
    return `<div class="ps-team is-tbd"><span class="ps-seed">–</span><span class="ps-logo-blank"></span><span class="ps-team-name"><strong>TBD</strong><small>${psEsc(entry.placeholder || '')}</small></span></div>`;
  }
  const seedText = psSeedChipText(team, bracket);
  const wins = psWinsFor(state, team);
  const isWinner = Boolean(state?.winner && state.winner.key === team.key);
  const isOut = Boolean(state?.loser && state.loser.key === team.key);
  const facingElimination = Boolean(state?.elimination?.has(team.key));
  const standing = team.standing || bracket.teamsByKey.get(team.key)?.standing || bracket.standingsByAbbr?.get(team.abbr) || null;
  const record = standing ? `${standing.wins}-${standing.losses}` : '';
  const classes = ['ps-team', isWinner ? 'is-winner' : '', isOut ? 'is-out' : '', facingElimination ? 'is-facing-elim' : ''].filter(Boolean).join(' ');
  const scoreCell = slot.series && (state?.started || isWinner)
    ? `<b class="ps-series-wins">${wins}</b>`
    : '';
  return `
    <div class="${classes}" style="--team-color:${psEsc(psTeamColor(team))}" role="button" tabindex="0" data-team-detail-team="${psEsc(team.abbr)}">
      <span class="ps-seed">${psEsc(seedText || '·')}</span>
      <img src="${psEsc(psTeamLogo(team))}" alt="" loading="lazy" />
      <span class="ps-team-name"><strong>${psEsc(psTeamShort(team))}</strong><small>${psEsc(record)}${facingElimination ? '<em class="ps-elim-flag">ELIM</em>' : ''}</small></span>
      ${psPipsHtml(wins, needed)}
      ${scoreCell}
    </div>
  `;
}

function psGameShortResult(game, series) {
  if (!game) return '';
  const away = psTeamShort(game.away.team);
  const home = psTeamShort(game.home.team);
  if (game.isFinal) return `${away} ${game.away.score ?? ''}, ${home} ${game.home.score ?? ''}`;
  return `${away} @ ${home}`;
}

function psLiveText(game) {
  if (!game) return '';
  const ls = game.linescore;
  const inning = ls?.inning ? `${ls.half === 'Bottom' ? 'Bot' : ls.half === 'Top' ? 'Top' : ls.half || ''} ${ls.ordinal || ls.inning}`.trim() : 'Live';
  const away = psTeamShort(game.away.team);
  const home = psTeamShort(game.home.team);
  const score = game.away.score != null && game.home.score != null ? ` · ${away} ${game.away.score}, ${home} ${game.home.score}` : '';
  return `${inning}${score}`;
}

function psSlotFooter(slot, asOf) {
  const state = slot.state;
  if (!slot.series) {
    return slot.mode === 'projected' ? 'Projected' : 'Awaiting matchup';
  }
  if (state.live) return `<span class="ps-live-dot"></span>LIVE G${state.live.seriesGameNumber} · ${psEsc(psLiveText(state.live))}`;
  if (state.over) {
    const last = state.lastPlayed;
    return last ? `Final ${psEsc(psDateLabel(last.officialDate, { weekday: false }))}` : 'Final';
  }
  const next = state.next;
  if (next) {
    const isToday = next.officialDate === asOf;
    const time = next.startTimeTbd ? 'TBD' : psTimeLabel(next.gameDate);
    const when = isToday ? `Today ${time}` : `${psDateLabel(next.officialDate)}${time ? ` ${time}` : ''}`;
    const tag = next.ifNecessary ? ' (if nec.)' : '';
    return `G${next.seriesGameNumber} · ${psEsc(when)}${tag}`;
  }
  return '';
}

function psSlotHtml(slot, bracket, options = {}) {
  const state = slot.state;
  const bestOf = slot.series?.bestOf || slot.bestOf || 1;
  const roundName = slot.series ? slot.series.short : (slot.round === 'F' ? (bestOf === 1 ? 'WC Game' : 'WC Series') : slot.round === 'D' ? `${slot.league}DS` : slot.round === 'L' ? `${slot.league}CS` : 'World Series');
  const status = state ? state.status : (bracket.mode === 'projected' ? 'Projected' : 'TBD');
  const classes = [
    'ps-series',
    `ps-round-${slot.round}`,
    state?.live ? 'is-live' : '',
    state?.over ? 'is-over' : '',
    state && !state.started && !state.over ? 'is-upcoming' : '',
    !slot.series ? 'is-pending' : '',
    options.feature ? 'is-feature' : '',
  ].filter(Boolean).join(' ');
  const key = slot.series ? slot.series.id : '';
  const selected = key && key === psSelectedSeriesKey ? ' is-selected' : '';
  const teams = slot.display || [];
  return `
    <article class="${classes}${selected}" ${key ? `data-ps-series="${psEsc(key)}" role="button" tabindex="0" aria-label="${psEsc(`${slot.series.label}: ${status}`)}"` : ''}>
      <header><span>${psEsc(roundName)}${bestOf > 1 ? ` · Bo${bestOf}` : ''}</span><b>${psEsc(status)}</b></header>
      ${teams.map((entry) => psTeamRowHtml(entry, { ...slot, bestOf }, bracket)).join('')}
      <footer>${psSlotFooter({ ...slot, mode: bracket.mode }, bracket.asOf)}</footer>
    </article>
  `;
}

function psRoundColumnLabel(format, round, league) {
  if (round === 'F') return format.bestOf.F === 1 ? 'Wild Card Game' : 'Wild Card';
  if (round === 'D') return `${league}DS`;
  if (round === 'L') return `${league}CS`;
  return 'World Series';
}

function psLeagueBracketHtml(bracket, league) {
  const data = bracket.leagues[league];
  const rounds = bracket.format.rounds.filter((round) => round !== 'W');
  if (!rounds.length) {
    const champ = data.champion;
    return `<div class="ps-league-pennant">${champ ? `<img src="${psEsc(psTeamLogo(champ))}" alt=""><strong>${psEsc(psTeamShort(champ))}</strong><small>${bracket.mode === 'projected' ? 'Leads the league' : 'Pennant winner'}</small>` : '<small>Pennant race</small>'}</div>`;
  }
  const columns = rounds.map((round) => {
    const slots = data.slots.filter((slot) => slot.round === round);
    return `
      <div class="ps-round-col ps-round-col-${round}" style="--ps-slot-count:${slots.length}">
        <span class="ps-round-label">${psEsc(psRoundColumnLabel(bracket.format, round, league))}</span>
        <div class="ps-round-slots">${slots.map((slot) => psSlotHtml(slot, bracket)).join('')}</div>
      </div>
    `;
  }).join('');
  return `<div class="ps-league-bracket ps-league-${league}" style="--ps-rounds:${rounds.length}">${columns}</div>`;
}

function psWorldSeriesHtml(bracket) {
  const ws = bracket.ws;
  const champ = bracket.champion;
  const trophy = champ
    ? `<div class="ps-champion" style="--team-color:${psEsc(psTeamColor(champ))}"><span>${psEsc(String(bracket.season))} Champions</span><img src="${psEsc(psTeamLogo(champ))}" alt=""><strong>${psEsc(champ.name || psTeamShort(champ))}</strong></div>`
    : '';
  return `
    <div class="ps-ws-hub">
      <span class="ps-round-label">World Series</span>
      ${psSlotHtml(ws, bracket, { feature: true })}
      ${trophy}
    </div>
  `;
}

function psRoundProgressHtml(bracket, seasonInfo) {
  const format = bracket.format;
  const all = [...Object.values(bracket.leagues).flatMap((data) => data.slots), bracket.ws];
  return `<ol class="ps-progress">${format.rounds.map((round) => {
    const slots = all.filter((slot) => slot.round === round);
    const withSeries = slots.filter((slot) => slot.series);
    const over = withSeries.length && slots.every((slot) => slot.state?.over);
    const live = slots.some((slot) => slot.state?.live);
    const started = slots.some((slot) => slot.state?.started);
    const firstDate = withSeries.map((slot) => slot.series.games[0]?.officialDate).filter(Boolean).sort()[0];
    const label = round === 'F' ? (format.bestOf.F === 1 ? 'Wild Card Game' : 'Wild Card Series') : PS_ROUND_NAMES[round];
    const state = over ? 'Complete' : live ? 'Live now' : started ? 'In progress' : firstDate ? `Begins ${psDateLabel(firstDate)}` : bracket.mode === 'projected' ? 'Projected' : 'Upcoming';
    const cls = over ? 'is-done' : (live || started) ? 'is-active' : '';
    return `<li class="${cls}"><b>${psEsc(label)}</b><span>${psEsc(state)}</span></li>`;
  }).join('')}</ol>`;
}

function psTodayGamesHtml(bracket, seriesList) {
  const asOf = bracket.asOf;
  const today = psToday();
  const games = [];
  for (const series of seriesList) {
    for (const game of series.games) {
      if (game.officialDate !== asOf) continue;
      games.push({ series, game });
    }
  }
  if (!games.length) return '';
  games.sort((a, b) => String(a.game.gameDate).localeCompare(String(b.game.gameDate)));
  const items = games.map(({ series, game }) => {
    const before = psSeriesState(series, addDaysToDateValue(asOf, -1), { today });
    const after = psSeriesState(series, asOf, { today });
    const elim = [...before.elimination].map((key) => series.teams.find((team) => team.key === key)).filter(Boolean);
    const isDecider = series.bestOf > 1 && game.seriesGameNumber === series.bestOf;
    const done = game.isFinal && game.officialDate <= asOf;
    let line = '';
    if (game.isFinal && game.officialDate <= asOf) line = `Final · ${psGameShortResult(game, series)}`;
    else if (game.isLive && asOf === today) line = `LIVE · ${psLiveText(game)}`;
    else line = `${psTeamShort(game.away.team)} @ ${psTeamShort(game.home.team)} · ${game.startTimeTbd ? 'TBD' : psTimeLabel(game.gameDate)}`;
    const flag = psGameStakesText({ series, game, before, after, elim, isDecider, done });
    return `
      <button type="button" class="ps-today-game${game.isLive && asOf === today ? ' is-live' : ''}" data-ps-series="${psEsc(series.id)}">
        <span class="ps-today-round">${psEsc(series.short)} · G${game.seriesGameNumber}</span>
        <strong>${psEsc(line)}</strong>
        <small>${psEsc(game.isFinal ? after.status : before.started ? `Series: ${before.status}` : 'Series opener')}${flag ? ` · ${psEsc(flag)}` : ''}</small>
      </button>
    `;
  }).join('');
  return `<section class="ps-today"><h3>${asOf === today ? 'Today' : psEsc(psDateLabel(asOf))} in the postseason</h3><div class="ps-today-list">${items}</div></section>`;
}

// What a game meant for the series: before it starts ("X facing elimination"), and once
// it is final ("X stays alive", "X advances").
function psGameStakesText({ series, game, before, after, elim, isDecider, done }) {
  if (done && after.winner) return `${psTeamShort(after.winner)} ${series.round === 'W' ? 'wins the World Series' : 'advances'}`;
  if (done && elim.length) {
    const survivor = elim.find((team) => team.key === game.winnerKey);
    if (survivor) return `${psTeamShort(survivor)} stays alive`;
  }
  if (done) return '';
  if (series.bestOf === 1) return 'Win or go home';
  if (isDecider) return 'Winner take all';
  if (elim.length === 2) return 'Both teams facing elimination';
  if (elim.length === 1) return `${psTeamShort(elim[0])} facing elimination`;
  const clinch = [...series.teams].find((team) => psWinsFor(before, team) === series.needed - 1);
  return clinch ? `${psTeamShort(clinch)} can clinch` : '';
}

function psSeriesDetailHtml(series, asOf) {
  if (!series) return '';
  const today = psToday();
  const state = psSeriesState(series, asOf, { today });
  const rows = series.games.map((game) => {
    const counted = state.played.includes(game);
    const isLive = state.live === game;
    const future = !counted && !isLive;
    const awayWon = counted && game.winnerKey === game.away.team.key;
    const homeWon = counted && game.winnerKey === game.home.team.key;
    const result = counted
      ? `<span class="${awayWon ? 'is-w' : ''}">${psEsc(psTeamShort(game.away.team))} ${game.away.score}</span> <i>@</i> <span class="${homeWon ? 'is-w' : ''}">${psEsc(psTeamShort(game.home.team))} ${game.home.score}</span>`
      : `${psEsc(psTeamShort(game.away.team))} <i>@</i> ${psEsc(psTeamShort(game.home.team))}`;
    const status = counted ? 'Final' : isLive ? `LIVE · ${psEsc(psLiveText(game))}` : `${game.startTimeTbd ? 'TBD' : psEsc(psTimeLabel(game.gameDate))}${game.ifNecessary ? ' · if necessary' : ''}`;
    return `<tr class="${isLive ? 'is-live' : future ? 'is-future' : ''}"><td>G${game.seriesGameNumber}</td><td>${psEsc(psDateLabel(game.officialDate))}</td><td>${result}</td><td>${status}</td><td>${psEsc(game.venue)}</td></tr>`;
  }).join('');
  return `
    <section class="ps-series-detail" data-ps-detail="${psEsc(series.id)}">
      <header>
        <div><span>${psEsc(series.label)} · best of ${series.bestOf}</span><strong>${psEsc(state.status)}</strong></div>
        <button type="button" class="ps-detail-close" data-ps-detail-close aria-label="Close series detail">×</button>
      </header>
      <div class="ps-table-wrap"><table class="ps-games-table"><thead><tr><th>Game</th><th>Date</th><th>Result</th><th>Status</th><th>Venue</th></tr></thead><tbody>${rows}</tbody></table></div>
    </section>
  `;
}

function psHuntHtml(standings, seedRowsByLeague, format) {
  const columnsFor = (league) => {
    const seeds = seedRowsByLeague[league] || [];
    const inIds = new Set(seeds.map((row) => String(row.team.id)));
    const teams = listify(standings).filter((team) => team.league === league);
    const groups = psDivisionGroups(teams);
    const leaderOf = new Map();
    for (const list of groups.values()) for (const team of list) leaderOf.set(String(team.id), list[0]);
    const lastIn = seeds.length ? seeds.slice().sort((a, b) => b.seed - a.seed).find((row) => !/^(Division|Bye|Div 2nd|Pennant|.*champ)$/.test(row.label || ''))?.team || null : null;
    return teams.filter((team) => !inIds.has(String(team.id))).map((team) => {
      const divLeader = leaderOf.get(String(team.id));
      const target = lastIn || divLeader || seeds[0]?.team || null;
      return {
        team,
        gb: playoffGamesBackFromTeam(target, team),
        divGb: playoffGamesBackFromTeam(divLeader, team),
        elim: team.wildCardEliminationNumber || team.eliminationNumber || '',
        eliminated: /^E$/i.test(String(team.wildCardEliminationNumber || '')) || /^e$/i.test(String(team.clinchIndicator || '')),
      };
    }).sort((a, b) => (Number(a.gb ?? 999) - Number(b.gb ?? 999)) || psStandingSort(a.team, b.team));
  };
  const al = columnsFor('AL');
  const nl = columnsFor('NL');
  const rows = Math.max(al.length, nl.length);
  if (!rows) return '';
  const targetLabel = format.teamsPerLeague > 4 || format.key === 'team8' ? 'WC GB' : 'GB';
  const cells = (row) => (row ? `
      <td class="name-cell">${playoffTeamCell(row.team)}</td>
      <td class="score-cell">${psEsc(playoffGamesBackText(row.gb))}</td>
      <td class="score-cell">${psEsc(playoffGamesBackText(row.divGb))}</td>
      <td>${psEsc(playoffRecordText(row.team))}</td>
      <td class="${row.eliminated ? 'ps-elim-x' : ''}">${psEsc(row.eliminated ? 'OUT' : row.elim || '--')}</td>
    ` : '<td class="name-cell is-empty">--</td><td>--</td><td>--</td><td>--</td><td>--</td>');
  return `
    <section class="hr-leaderboard-table-section playoff-hunt-card">
      <h3>In The Hunt</h3>
      <div class="hr-leaderboard-table-wrap playoff-table-wrap playoff-hunt-wrap">
        <table class="hr-leaderboard-table playoff-table playoff-hunt-table playoff-combined-hunt-table">
          <thead>
            <tr class="playoff-hunt-league-row"><th colspan="5">AL In The Hunt</th><th colspan="5">NL In The Hunt</th></tr>
            <tr><th>Team</th><th>${targetLabel}</th><th>DIV GB</th><th>Record</th><th title="Elimination number">E#</th><th>Team</th><th>${targetLabel}</th><th>DIV GB</th><th>Record</th><th title="Elimination number">E#</th></tr>
          </thead>
          <tbody>${Array.from({ length: rows }, (_, index) => `<tr>${cells(al[index])}${cells(nl[index])}</tr>`).join('')}</tbody>
        </table>
      </div>
    </section>
  `;
}

async function psGetPostseasonLeaders(season, startDate, endDate) {
  const key = `${season}:${startDate}:${endDate}`;
  const cached = psLeadersCache.get(key);
  if (cached && Date.now() - cached.at < 60000) return cached.promise;
  const fetchGroup = async (group) => {
    const url = new URL(`${MLB_API_BASE}/stats`);
    url.searchParams.set('stats', 'byDateRange');
    url.searchParams.set('group', group);
    url.searchParams.set('season', String(season));
    url.searchParams.set('gameType', 'P');
    url.searchParams.set('sportId', '1');
    url.searchParams.set('startDate', startDate);
    url.searchParams.set('endDate', endDate);
    url.searchParams.set('playerPool', 'ALL');
    url.searchParams.set('limit', '400');
    url.searchParams.set('hydrate', 'team');
    const response = await getJson(url.toString());
    return listify(response?.stats?.[0]?.splits);
  };
  const promise = Promise.all([fetchGroup('hitting'), fetchGroup('pitching')]).then(([hitting, pitching]) => ({ hitting, pitching }));
  promise.catch(() => psLeadersCache.delete(key));
  psLeadersCache.set(key, { at: Date.now(), promise });
  return promise;
}

function psInningsToOuts(value) {
  const [whole, part] = String(value || '0').split('.');
  return (Number(whole) || 0) * 3 + (Number(part) || 0);
}

function psLeadersHtml(data, teamGames) {
  if (!data) return '';
  const teamAbbr = (split) => {
    const team = psTeamFromApi(split.team || {});
    return team.abbr || '';
  };
  const gamesFor = (split) => teamGames.get(teamAbbr(split)) || 0;
  const board = (title, rows, valueFn, opts = {}) => {
    const list = rows
      .filter((split) => (opts.filter ? opts.filter(split) : true))
      .map((split) => ({ split, value: valueFn(split.stat || {}) }))
      .filter((row) => Number.isFinite(row.value) && (opts.allowZero || row.value > 0))
      .sort((a, b) => (opts.asc ? a.value - b.value : b.value - a.value) || (opts.tiebreak ? opts.tiebreak(b.split) - opts.tiebreak(a.split) : 0))
      .slice(0, 5);
    if (!list.length) return '';
    return `
      <article class="ps-leader-board">
        <h4>${psEsc(title)}</h4>
        <ol>${list.map(({ split, value }) => {
          const abbr = teamAbbr(split);
          return `<li><button type="button" class="ps-leader-name" data-ps-player-id="${psEsc(split.player?.id || '')}" data-ps-team="${psEsc(abbr)}" data-ps-role="${opts.pitcher ? 'pitcher' : 'hitter'}"><img src="${psEsc(abbr ? getLogoPath(abbr) : 'placeholder.png')}" alt="" loading="lazy" /><span>${psEsc(split.player?.fullName || 'Player')}</span></button><b>${psEsc(opts.format ? opts.format(value) : value)}</b></li>`;
        }).join('')}</ol>
      </article>
    `;
  };
  const hitters = data.hitting;
  const pitchers = data.pitching;
  const rate = (value) => Number.parseFloat(value);
  const qualifiedPa = (split) => (Number(split.stat?.plateAppearances) || 0) >= Math.max(6, gamesFor(split) * 2.5);
  const qualifiedIp = (split) => psInningsToOuts(split.stat?.inningsPitched) >= Math.max(9, gamesFor(split) * 3);
  const outsOf = (split) => psInningsToOuts(split.stat?.inningsPitched);
  const paOf = (split) => Number(split.stat?.plateAppearances) || 0;
  const avgFmt = (v) => v.toFixed(3).replace(/^0/, '');
  const html = [
    board('Home Runs', hitters, (s) => Number(s.homeRuns), { tiebreak: paOf }),
    board('RBI', hitters, (s) => Number(s.rbi), { tiebreak: paOf }),
    board('Batting Avg', hitters, (s) => rate(s.avg), { filter: qualifiedPa, format: avgFmt, tiebreak: paOf }),
    board('OPS', hitters, (s) => rate(s.ops), { filter: qualifiedPa, format: avgFmt, tiebreak: paOf }),
    board('Strikeouts', pitchers, (s) => Number(s.strikeOuts), { pitcher: true, tiebreak: outsOf }),
    board('ERA', pitchers, (s) => rate(s.era), { pitcher: true, asc: true, allowZero: true, filter: qualifiedIp, format: (v) => v.toFixed(2), tiebreak: outsOf }),
    board('Wins', pitchers, (s) => Number(s.wins), { pitcher: true }),
    board('Saves', pitchers, (s) => Number(s.saves), { pitcher: true }),
  ].filter(Boolean).join('');
  if (!html) return '';
  return `<section class="ps-leaders"><h3>Postseason Leaders</h3><div class="ps-leader-grid">${html}</div></section>`;
}

function psTeamGamesAsOf(seriesList, asOf) {
  const counts = new Map();
  for (const series of seriesList) {
    const state = psSeriesState(series, asOf);
    for (const game of state.played) {
      for (const team of [game.away.team, game.home.team]) {
        if (!team.abbr) continue;
        counts.set(team.abbr, (counts.get(team.abbr) || 0) + 1);
      }
    }
  }
  return counts;
}

function psTitleHtml(season, format) {
  const transition = psFormatTransition(season);
  if (!transition) return '<strong class="ps-title">Playoff Picture</strong>';
  const tipHtml = `<div class="ps-format-tip"><b>${psEsc(transition.tags.join(' · '))}</b><p>${psEsc(transition.text)}</p><small>${psEsc(format.name)}: ${psEsc(format.summary)}</small></div>`;
  const tipTitle = `${season}: ${transition.tags.join(' & ')}${transition.tags.includes('No postseason') ? '' : ' of a format'}`;
  const help = `<button type="button" class="ps-format-help" data-theme-tooltip-title="${psEsc(tipTitle)}" data-theme-tooltip-html="${psEsc(tipHtml)}" aria-label="${psEsc(`${tipTitle}. ${transition.text}`)}">?</button>`;
  return `<strong class="ps-title">Playoff Picture${help}</strong>`;
}

function psFingerprint(bracket, extra = '') {
  const parts = [];
  for (const slot of [...Object.values(bracket.leagues).flatMap((data) => data.slots), bracket.ws]) {
    const s = slot.state;
    parts.push(`${slot.id}:${slot.series?.id || '-'}:${s ? `${s.winsA}-${s.winsB}:${s.live ? psLiveText(s.live) : ''}:${s.next?.gamePk || ''}` : ''}:${(slot.display || []).map((d) => d.team?.key || '').join(',')}`);
  }
  return `${parts.join('|')}|${extra}`;
}

async function renderPlayoffCenter(options = {}) {
  const host = typeof hrLeaderboardPageEl !== 'undefined' ? hrLeaderboardPageEl : null;
  if (!host || currentOverlayPage !== 'hrLeaderboard') return;
  const seq = ++psPageRenderSeq;
  const asOf = psSelectedDate();
  const season = seasonForDate(asOf);
  const format = psFormatForSeason(season);
  const isCurrent = () => seq === psPageRenderSeq && currentOverlayPage === 'hrLeaderboard';
  if (!options.quiet || !host.querySelector('.ps-shell')) host.replaceChildren(createLeaderEmpty('Loading playoff picture...'));
  try {
    const seasonInfo = await psGetSeasonInfo(season);
    if (!isCurrent()) return;
    if (format.key === 'none') {
      host.replaceChildren(psShellElement(`
        <div class="playoff-picture-poster-head ps-head"><span>${psEsc(String(season))} season</span>${psTitleHtml(season, format)}<small>${psEsc(format.summary)}</small></div>
        <div class="leaders-empty">No postseason was played in ${psEsc(String(season))}.</div>
      `));
      psPageLastFingerprint = '';
      return;
    }
    const seriesList = await psGetSeries(season, { force: Boolean(options.force) }).catch(() => []);
    if (!isCurrent()) return;
    const regEnd = seasonInfo.regularSeasonEndDate || `${season}-09-30`;
    const anyStarted = seriesList.some((series) => series.games.some((game) => game.officialDate <= asOf));
    const mode = (anyStarted || (asOf > regEnd && seriesList.length)) ? 'actual' : 'projected';
    const standingsDate = mode === 'actual' ? regEnd : (asOf > regEnd ? regEnd : asOf);
    const standings = await getPlayoffStandings(standingsDate).catch(() => []);
    if (!isCurrent()) return;
    const seedRowsByLeague = {
      AL: psProjectLeagueSeeds(standings, 'AL', format),
      NL: psProjectLeagueSeeds(standings, 'NL', format),
    };
    const bracket = psBuildBracket({ season, format, seedRowsByLeague, seriesList, asOf, mode });
    bracket.standingsByAbbr = new Map(listify(standings).map((team) => [canonicalTeamAbbrev(team.abbreviation || ''), team]));
    let leadersHtml = '';
    if (mode === 'actual' && seasonInfo.postSeasonStartDate && asOf >= seasonInfo.postSeasonStartDate) {
      const end = seasonInfo.postSeasonEndDate && asOf > seasonInfo.postSeasonEndDate ? seasonInfo.postSeasonEndDate : asOf;
      const leaders = await psGetPostseasonLeaders(season, seasonInfo.postSeasonStartDate, end).catch(() => null);
      if (!isCurrent()) return;
      leadersHtml = psLeadersHtml(leaders, psTeamGamesAsOf(seriesList, asOf));
    }
    const fingerprint = psFingerprint(bracket, `${asOf}:${leadersHtml.length}:${psSelectedSeriesKey}`);
    if (options.quiet && fingerprint === psPageLastFingerprint && host.querySelector('.ps-shell')) {
      psSchedulePagePoll(bracket, seriesList);
      return;
    }
    psPageLastFingerprint = fingerprint;
    const kicker = mode === 'projected'
      ? `If the ${season} postseason started today`
      : bracket.champion
        ? `${season} postseason · final`
        : `${season} postseason · as of ${psDateLabel(asOf)}`;
    const subtitle = `${format.name}: ${format.summary}`;
    const selectedSeries = seriesList.find((series) => series.id === psSelectedSeriesKey) || null;
    const hasFirstRound = format.rounds.some((round) => round !== 'W');
    const html = `
      <div class="playoff-picture-poster-head ps-head">
        <span>${psEsc(kicker)}</span>
        ${psTitleHtml(season, format)}
        <small>${psEsc(formatLeadersDateLabel(asOf))} | ${psEsc(subtitle)}${options.loadingText ? ` | ${psEsc(options.loadingText)}` : ''}</small>
      </div>
      ${mode === 'actual' ? psRoundProgressHtml(bracket, seasonInfo) : ''}
      ${mode === 'actual' ? psTodayGamesHtml(bracket, seriesList) : ''}
      <div class="ps-canvas">
        <div class="ps-bracket-grid${hasFirstRound ? '' : ' is-ws-only'}" style="--ps-al-rounds:${Math.max(1, format.rounds.length - 1)}">
          <section class="ps-league-card ps-league-card-AL"><h3>American League</h3>${psLeagueBracketHtml(bracket, 'AL')}</section>
          ${psWorldSeriesHtml(bracket)}
          <section class="ps-league-card ps-league-card-NL"><h3>National League</h3>${psLeagueBracketHtml(bracket, 'NL')}</section>
        </div>
      </div>
      <div class="ps-detail-slot">${selectedSeries ? psSeriesDetailHtml(selectedSeries, asOf) : ''}</div>
      ${leadersHtml}
      ${mode === 'projected' ? psHuntHtml(standings, seedRowsByLeague, format) : ''}
    `;
    const scrollTop = host.querySelector('.ps-shell')?.scrollTop || 0;
    const shell = psShellElement(html);
    host.replaceChildren(shell);
    if (scrollTop) shell.scrollTop = scrollTop;
    psBindShell(shell, seriesList, asOf);
    psSchedulePagePoll(bracket, seriesList);
  } catch (error) {
    if (!isCurrent()) return;
    host.replaceChildren(createLeaderEmpty(`Could not load playoff picture (${error?.message || error}).`));
  }
}

function psShellElement(innerHtml) {
  const shell = document.createElement('div');
  shell.className = 'leaders-shell hr-leaderboard-shell playoff-picture-shell ps-shell';
  shell.innerHTML = `<section class="leaders-section playoff-picture-section ps-section">${innerHtml}</section>`;
  return shell;
}

function psBindShell(shell, seriesList, asOf) {
  shell.addEventListener('click', (event) => {
    const close = event.target.closest('[data-ps-detail-close]');
    if (close) {
      psSelectedSeriesKey = '';
      shell.querySelector('.ps-detail-slot').innerHTML = '';
      shell.querySelectorAll('.ps-series.is-selected').forEach((el) => el.classList.remove('is-selected'));
      return;
    }
    const player = event.target.closest('[data-ps-player-id]');
    if (player) {
      event.preventDefault();
      event.stopPropagation();
      const id = Number(player.dataset.psPlayerId);
      if (!(id > 0)) return;
      const role = player.dataset.psRole === 'pitcher' ? { forceRole: 'pitcher' } : {};
      openPlayerStatOverlay(id, buildLeaderOverlayGame({ playerId: id, teamAbbrev: player.dataset.psTeam || '' }), role);
      return;
    }
    if (event.target.closest('[data-team-detail-team]')) return; // team overlay handles it
    const card = event.target.closest('[data-ps-series]');
    if (!card) return;
    const key = card.dataset.psSeries;
    psSelectedSeriesKey = psSelectedSeriesKey === key ? '' : key;
    const series = seriesList.find((item) => item.id === psSelectedSeriesKey);
    const slot = shell.querySelector('.ps-detail-slot');
    slot.innerHTML = series ? psSeriesDetailHtml(series, asOf) : '';
    shell.querySelectorAll('.ps-series').forEach((el) => el.classList.toggle('is-selected', el.dataset.psSeries === psSelectedSeriesKey && Boolean(psSelectedSeriesKey)));
    if (series) slot.firstElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  shell.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const card = event.target.closest('.ps-series[data-ps-series]');
    if (!card || event.target.closest('[data-team-detail-team]')) return;
    event.preventDefault();
    card.click();
  });
}

function psSchedulePagePoll(bracket, seriesList) {
  window.clearTimeout(psPagePollTimer);
  const asOf = bracket.asOf;
  const today = psToday();
  if (asOf !== today || bracket.champion) return;
  const todaysGames = seriesList.flatMap((series) => series.games).filter((game) => game.officialDate === today);
  if (!todaysGames.length && bracket.mode === 'actual') return;
  const anyLive = todaysGames.some((game) => game.isLive);
  const allDone = todaysGames.length && todaysGames.every((game) => game.isFinal);
  if (allDone && bracket.mode === 'actual') return;
  const delay = anyLive ? PS_LIVE_POLL_MS : PS_IDLE_POLL_MS;
  psPagePollTimer = window.setTimeout(() => {
    if (currentOverlayPage !== 'hrLeaderboard' || document.hidden) {
      // Try again later; visibility changes will also trigger a refresh.
      psSchedulePagePoll(bracket, seriesList);
      return;
    }
    renderPlayoffCenter({ quiet: true, force: true });
  }, delay);
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && typeof currentOverlayPage !== 'undefined' && currentOverlayPage === 'hrLeaderboard') {
    window.setTimeout(() => renderPlayoffCenter({ quiet: true, force: true }), 800);
  }
});

/* ------------------------------------------------------------------ */
/* Scoreboard card tags                                                */
/* ------------------------------------------------------------------ */

function psGameDateFromCard(game) {
  return calendarDateOnly(game?.officialDate || game?.gameDate || '') || psSelectedDate();
}

// Synchronous lookup used by the main dashboard. Returns null until the season's
// postseason series are loaded (loading is kicked off here).
function postseasonInfoForGame(game) {
  if (!game?.gamePk) return null;
  const dateKey = psGameDateFromCard(game);
  const month = Number(String(dateKey).slice(5, 7));
  if (month && month < 9) return null;
  const season = String(seasonForDate(dateKey));
  const loaded = psGameIndexBySeason.get(season);
  if (!loaded) {
    psEnsureSeriesForCards(season);
    return null;
  }
  return loaded.index.get(String(game.gamePk)) || null;
}

function psEnsureSeriesForCards(season) {
  const cached = psSeriesCache.get(String(season));
  if (cached) return;
  psGetSeries(season).then(() => psScheduleCardTagRefresh()).catch(() => {});
}

function psScheduleCardTagRefresh() {
  window.clearTimeout(psCardTagRefreshTimer);
  psCardTagRefreshTimer = window.setTimeout(() => {
    if (typeof gamesEl === 'undefined' || !gamesEl) return;
    gamesEl.querySelectorAll('.game-card[data-game-pk]').forEach((card) => {
      if (card._game) renderPostseasonCardTag(card, card._game);
    });
  }, 60);
}

function postseasonCardSeriesText(info, game) {
  if (!info) return null;
  const { series, game: psGame } = info;
  const gameDate = psGame.officialDate;
  const today = psToday();
  // Series score entering this game, and after it if it's final.
  const before = psSeriesState(series, addDaysToDateValue(gameDate, -1), { today });
  const isFinal = psGame.isFinal && psGame.winnerKey;
  const after = isFinal ? psSeriesState(series, gameDate, { today }) : before;
  const elimination = [...before.elimination].map((key) => series.teams.find((team) => team.key === key)).filter(Boolean);
  const isDecider = series.bestOf > 1 && psGame.seriesGameNumber === series.bestOf;
  const flag = psGameStakesText({ series, game: psGame, before, after, elim: elimination, isDecider, done: Boolean(isFinal) });
  const status = isFinal ? after.status : before.started ? before.status : 'Series opener';
  return {
    round: series.short,
    label: series.label,
    gameText: series.bestOf > 1 ? `Game ${psGame.seriesGameNumber}` : (series.round === 'F' ? 'Wild Card Game' : ''),
    status,
    flag,
    series,
    psGame,
    winsFor: (abbr) => {
      const team = series.teams.find((t) => t.abbr && sameTeamAbbrev(t.abbr, abbr));
      return team ? psWinsFor(after, team) : null;
    },
  };
}

function postseasonRecordLine(game, side) {
  const info = postseasonInfoForGame(game);
  if (!info) return '';
  const text = postseasonCardSeriesText(info, game);
  const abbr = side === 'away' ? game.away : game.home;
  const wins = text.winsFor(abbr);
  const opponentAbbr = side === 'away' ? game.home : game.away;
  const oppWins = text.winsFor(opponentAbbr);
  if (wins == null || oppWins == null) return '';
  return `${text.round} ${wins}-${oppWins}`;
}

function renderPostseasonCardTag(card, game) {
  if (!card || !game) return;
  const info = postseasonInfoForGame(game);
  let tag = card.querySelector(':scope > .ps-card-tag');
  if (!info) {
    tag?.remove();
    card.classList.remove('is-postseason-game');
    return;
  }
  const text = postseasonCardSeriesText(info, game);
  if (!tag) {
    tag = document.createElement('div');
    tag.className = 'ps-card-tag';
    card.prepend(tag);
  }
  card.classList.add('is-postseason-game');
  card.dataset.postseasonRound = info.series.round;
  const pieces = [text.round, text.gameText, text.status].filter(Boolean);
  tag.classList.toggle('is-elimination', Boolean(text.flag));
  tag.innerHTML = `<b>${psEsc(text.round)}</b>${text.gameText ? `<span>${psEsc(text.gameText.replace('Game ', 'G'))}</span>` : ''}<em>${psEsc(text.status)}</em>${text.flag ? `<i>${psEsc(text.flag)}</i>` : ''}`;
  tag.dataset.themeTooltipTitle = `${text.label}${text.gameText ? ` · ${text.gameText}` : ''}`;
  tag.dataset.themeTooltipHtml = psCardTagTooltipHtml(text);
  tag.setAttribute('aria-label', pieces.join(', '));
  // Record lines: postseason feeds report the series W-L as the team record, so label it.
  const awayRecord = card.querySelector('.away-record');
  const homeRecord = card.querySelector('.home-record');
  const awayLine = postseasonRecordLine(game, 'away');
  const homeLine = postseasonRecordLine(game, 'home');
  if (awayRecord && awayLine) awayRecord.textContent = awayLine;
  if (homeRecord && homeLine) homeRecord.textContent = homeLine;
}

function psCardTagTooltipHtml(text) {
  const series = text.series;
  const lines = series.games.map((game) => {
    const done = game.isFinal && game.winnerKey;
    const current = game.gamePk === text.psGame.gamePk;
    const result = done
      ? `${psTeamShort(game.away.team)} ${game.away.score}, ${psTeamShort(game.home.team)} ${game.home.score}`
      : `${psTeamShort(game.away.team)} @ ${psTeamShort(game.home.team)}${game.ifNecessary ? ' (if nec.)' : ''}`;
    return `<div class="ps-tip-row${current ? ' is-current' : ''}"><span>G${game.seriesGameNumber}</span><span>${psEsc(psDateLabel(game.officialDate))}</span><span>${psEsc(result)}</span></div>`;
  }).join('');
  return `<div class="ps-card-tip"><strong>${psEsc(text.status)}</strong>${text.flag ? `<em>${psEsc(text.flag)}</em>` : ''}${lines}</div>`;
}

/* ------------------------------------------------------------------ */
/* Player card: Playoffs tab                                           */
/* ------------------------------------------------------------------ */

function psProfileGroups(profile) {
  const position = String(profile?.position || profile?.primaryPosition?.abbreviation || '').toUpperCase();
  if (position === 'TWP' || position === 'Y') return ['hitting', 'pitching'];
  if (position === 'P' || (typeof isPitcherProfile === 'function' && isPitcherProfile(profile))) return ['pitching'];
  return ['hitting'];
}

async function psFetchPlayerPostseason(playerId, season, group) {
  const key = `${playerId}:${season}:${group}`;
  const cached = psPlayerTabCache.get(key);
  const isCurrentSeason = Number(season) >= new Date().getFullYear();
  if (cached && (!isCurrentSeason || Date.now() - cached.at < 60000)) return cached.promise;
  const promise = (async () => {
    const base = `${MLB_API_BASE}/people/${encodeURIComponent(playerId)}/stats`;
    const [summary, log] = await Promise.all([
      getJson(`${base}?stats=season,career,yearByYear&group=${group}&season=${season}&gameType=P`),
      getJson(`${base}?stats=gameLog&group=${group}&season=${season}&gameType=P`),
    ]);
    const byType = (type) => listify(summary?.stats).find((entry) => entry?.type?.displayName === type);
    return {
      season: listify(byType('season')?.splits)[0]?.stat || null,
      career: listify(byType('career')?.splits)[0]?.stat || null,
      years: listify(byType('yearByYear')?.splits).map((split) => ({ season: split.season, team: split.team, stat: split.stat })),
      log: listify(log?.stats?.[0]?.splits),
    };
  })();
  promise.catch(() => psPlayerTabCache.delete(key));
  psPlayerTabCache.set(key, { at: Date.now(), promise });
  return promise;
}

const PS_HIT_COLUMNS = [
  ['G', (s) => s.gamesPlayed], ['PA', (s) => s.plateAppearances], ['H', (s) => s.hits], ['2B', (s) => s.doubles],
  ['HR', (s) => s.homeRuns], ['RBI', (s) => s.rbi], ['R', (s) => s.runs], ['BB', (s) => s.baseOnBalls], ['SO', (s) => s.strikeOuts],
  ['SB', (s) => s.stolenBases], ['AVG', (s) => s.avg], ['OBP', (s) => s.obp], ['SLG', (s) => s.slg], ['OPS', (s) => s.ops],
];
const PS_PITCH_COLUMNS = [
  ['G', (s) => s.gamesPlayed], ['GS', (s) => s.gamesStarted], ['W-L', (s) => `${s.wins ?? 0}-${s.losses ?? 0}`], ['SV', (s) => s.saves],
  ['IP', (s) => s.inningsPitched], ['H', (s) => s.hits], ['ER', (s) => s.earnedRuns], ['BB', (s) => s.baseOnBalls], ['SO', (s) => s.strikeOuts],
  ['HR', (s) => s.homeRuns], ['ERA', (s) => s.era], ['WHIP', (s) => s.whip], ['K/9', (s) => s.strikeoutsPer9Inn],
];

function psStatTable(rows, columns, firstHeader) {
  if (!rows.length) return '';
  return `
    <div class="ps-table-wrap">
      <table class="player-stat-table ps-player-table">
        <thead><tr><th>${psEsc(firstHeader)}</th>${columns.map(([label]) => `<th>${psEsc(label)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((row) => `<tr class="${row.className || ''}"><td>${row.labelHtml || psEsc(row.label)}</td>${columns.map(([, fn]) => `<td>${psEsc(fn(row.stat || {}) ?? '--')}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>
  `;
}

function psRoundForLogEntry(entry, season) {
  const loaded = psGameIndexBySeason.get(String(season));
  const pk = String(entry?.game?.gamePk || '');
  const info = loaded?.index.get(pk);
  if (info) return { round: info.series.round, short: info.series.short, gameNumber: info.game.seriesGameNumber, label: info.series.label };
  const type = String(entry?.gameType || '').toUpperCase();
  if (PS_GAME_TYPES.includes(type)) return { round: type, short: PS_ROUND_NAMES[type] || type, gameNumber: 0, label: PS_ROUND_NAMES[type] || type };
  return { round: '?', short: 'Postseason', gameNumber: 0, label: 'Postseason' };
}

function psSumHitting(stats) {
  const total = { gamesPlayed: 0, plateAppearances: 0, atBats: 0, hits: 0, doubles: 0, triples: 0, homeRuns: 0, rbi: 0, runs: 0, baseOnBalls: 0, strikeOuts: 0, stolenBases: 0, hitByPitch: 0, sacFlies: 0, totalBases: 0 };
  for (const s of stats) for (const key of Object.keys(total)) total[key] += Number(s?.[key]) || 0;
  const avg = total.atBats ? total.hits / total.atBats : 0;
  const obpDen = total.atBats + total.baseOnBalls + total.hitByPitch + total.sacFlies;
  const obp = obpDen ? (total.hits + total.baseOnBalls + total.hitByPitch) / obpDen : 0;
  const slg = total.atBats ? total.totalBases / total.atBats : 0;
  const fmt = (v) => v.toFixed(3).replace(/^0/, '');
  return { ...total, avg: fmt(avg), obp: fmt(obp), slg: fmt(slg), ops: fmt(obp + slg) };
}

function psSumPitching(stats) {
  const total = { gamesPlayed: 0, gamesStarted: 0, wins: 0, losses: 0, saves: 0, hits: 0, earnedRuns: 0, baseOnBalls: 0, strikeOuts: 0, homeRuns: 0 };
  let outs = 0;
  for (const s of stats) {
    for (const key of Object.keys(total)) total[key] += Number(s?.[key]) || 0;
    outs += psInningsToOuts(s?.inningsPitched);
  }
  const ip = outs / 3;
  return {
    ...total,
    inningsPitched: `${Math.floor(outs / 3)}.${outs % 3}`,
    era: ip ? ((total.earnedRuns * 9) / ip).toFixed(2) : '-.--',
    whip: ip ? ((total.hits + total.baseOnBalls) / ip).toFixed(2) : '-.--',
    strikeoutsPer9Inn: ip ? ((total.strikeOuts * 9) / ip).toFixed(2) : '-.--',
  };
}

function psGameLogLine(entry, group) {
  const s = entry?.stat || {};
  if (group === 'pitching') {
    const dec = Number(s.wins) ? 'W' : Number(s.losses) ? 'L' : Number(s.saves) ? 'SV' : Number(s.holds) ? 'HLD' : '';
    return `${s.inningsPitched ?? '0.0'} IP, ${s.hits ?? 0} H, ${s.earnedRuns ?? 0} ER, ${s.baseOnBalls ?? 0} BB, ${s.strikeOuts ?? 0} K${dec ? ` · ${dec}` : ''}`;
  }
  return s.summary || `${s.hits ?? 0}-${s.atBats ?? 0}`;
}

async function renderPlayerPostseasonTab(profile = activePlayerStatContext?.profile || null) {
  const host = document.getElementById('playerStatPostseason');
  if (!host) return;
  if (!profile?.id) {
    host.innerHTML = '<div class="player-stat-loading">Playoffs tab needs a player.</div>';
    return;
  }
  const season = seasonForDate(psSelectedDate());
  const token = `${profile.id}:${season}:${Date.now()}`;
  host.dataset.psToken = token;
  host.innerHTML = '<div class="player-stat-loading">Loading postseason stats...</div>';
  try {
    const groups = psProfileGroups(profile);
    await psGetSeries(season).catch(() => []);
    const results = await Promise.all(groups.map((group) => psFetchPlayerPostseason(profile.id, season, group).then((data) => ({ group, data }))));
    if (host.dataset.psToken !== token) return;
    const sections = results.map(({ group, data }) => psPlayerGroupHtml(group, data, season, profile)).join('');
    host.innerHTML = `<div class="ps-player">${sections || '<div class="player-stat-loading">No postseason stats.</div>'}</div>`;
  } catch (error) {
    if (host.dataset.psToken !== token) return;
    host.innerHTML = '<div class="player-stat-loading">Postseason stats unavailable for this player.</div>';
  }
}

function psPlayerGroupHtml(group, data, season, profile) {
  const columns = group === 'pitching' ? PS_PITCH_COLUMNS : PS_HIT_COLUMNS;
  const title = group === 'pitching' ? 'Pitching' : 'Hitting';
  const asOf = psSelectedDate();
  // Respect the selected date so stepping back through October replays the run.
  const log = data.log
    .filter((entry) => !entry?.date || calendarDateOnly(entry.date) <= asOf)
    .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
  const fullSeasonShown = log.length === data.log.length;
  const seasonStat = fullSeasonShown && data.season
    ? data.season
    : (log.length ? (group === 'pitching' ? psSumPitching(log.map((e) => e.stat)) : psSumHitting(log.map((e) => e.stat))) : null);
  const byRound = new Map();
  for (const entry of log) {
    const round = psRoundForLogEntry(entry, season);
    const key = round.round;
    if (!byRound.has(key)) byRound.set(key, { round, stats: [] });
    byRound.get(key).stats.push(entry.stat);
  }
  const roundRows = [...byRound.values()]
    .sort((a, b) => (PS_ROUND_RANK[a.round.round] || 9) - (PS_ROUND_RANK[b.round.round] || 9))
    .map(({ round, stats }) => ({ label: round.short, stat: group === 'pitching' ? psSumPitching(stats) : psSumHitting(stats) }));
  const seasonRows = [];
  if (seasonStat) seasonRows.push({ label: `${season} total`, stat: seasonStat, className: 'is-total' });
  const logRows = log.slice().reverse().map((entry) => {
    const round = psRoundForLogEntry(entry, season);
    const opp = psTeamFromApi(entry.opponent || {});
    const result = entry.isWin === true ? 'W' : entry.isWin === false ? 'L' : '';
    return `<tr><td>${psEsc(psDateLabel(calendarDateOnly(entry.date), { weekday: false }))}</td><td>${psEsc(`${round.short}${round.gameNumber ? ` G${round.gameNumber}` : ''}`)}</td><td>${entry.isHome ? 'vs' : '@'} ${psEsc(psTeamShort(opp))}</td><td class="${result === 'W' ? 'is-w' : result === 'L' ? 'is-l' : ''}">${psEsc(result)}</td><td>${psEsc(psGameLogLine(entry, group))}</td></tr>`;
  }).join('');
  // On an earlier date, later playoffs have not happened yet: count this one up to that day, and no others after it.
  const sum = group === 'pitching' ? psSumPitching : psSumHitting;
  const years = fullSeasonShown ? data.years : data.years
    .filter((row) => Number(row.season) <= Number(season) && (Number(row.season) !== Number(season) || log.length))
    .map((row) => Number(row.season) === Number(season) ? { ...row, stat: sum(log.map((entry) => entry.stat)) } : row);
  const career = fullSeasonShown ? data.career : years.length ? sum(years.map((row) => row.stat)) : null;
  const yearRows = years
    .slice()
    .sort((a, b) => String(b.season).localeCompare(String(a.season)))
    .map((row) => ({ label: `${row.season}${row.team?.name ? ` ${psTeamShort(psTeamFromApi(row.team))}` : ''}`, stat: row.stat }));
  if (career) yearRows.push({ label: 'Career', stat: career, className: 'is-total' });
  const noneThisYear = !log.length;
  return `
    <section class="ps-player-group">
      <h4>${psEsc(String(season))} Postseason ${psEsc(title)}${!fullSeasonShown ? ` <small>through ${psEsc(psDateLabel(asOf, { weekday: false }))}</small>` : ''}</h4>
      ${noneThisYear ? `<div class="ps-player-empty">${psEsc(profile?.fullName || 'This player')} has not appeared in the ${psEsc(String(season))} postseason${!fullSeasonShown ? ' as of this date' : ''}.</div>` : psStatTable([...seasonRows, ...roundRows], columns, 'Split')}
      ${logRows ? `<h5>Game log</h5><div class="ps-table-wrap"><table class="player-stat-table ps-player-log"><thead><tr><th>Date</th><th>Game</th><th>Opp</th><th>Res</th><th>Line</th></tr></thead><tbody>${logRows}</tbody></table></div>` : ''}
      ${yearRows.length ? `<h5>Career postseason</h5>${psStatTable(yearRows, columns, 'Year')}` : ''}
    </section>
  `;
}

/* Expose a few entry points for the main dashboard / console debugging. */
window.MLBPostseason = {
  formatForSeason: psFormatForSeason,
  formatTransition: psFormatTransition,
  getSeries: psGetSeries,
  seriesState: psSeriesState,
  projectLeagueSeeds: psProjectLeagueSeeds,
  buildBracket: psBuildBracket,
  render: renderPlayoffCenter,
};
