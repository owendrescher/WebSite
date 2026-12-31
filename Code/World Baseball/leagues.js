// The five leagues, and where their numbers come from.
// Winter leagues: MLB's stats service, read straight from the browser, live.
// Japan: npb.jp through npb.js, or a saved copy in data/ for finished seasons.
// Both sources answer with the same shapes, so app.js does not care which league it is showing.

const LEAGUES = [
  { key: "lidom", tag: "DOM", id: 131, code: "LIDOM", place: "Dominican Republic", name: "Dominican Winter League", zone: "America/Santo_Domingo", cut: 4, robin: 18,
    wedge: "#1d55b0", ground: "#0f2a5c", deep: "#0a1d42", accent: "#ff5a52",
    format: "The top four play an 18-game round robin. The best two of those meet in the final." },
  { key: "lmp", tag: "MEX", id: 132, code: "LMP", place: "Mexico", name: "Mexican Pacific League", zone: "America/Hermosillo", cut: 8,
    wedge: "#157a4b", ground: "#0d3f2b", deep: "#082c1d", accent: "#ffb52e",
    format: "Eight of the ten teams go through, and every series is best of seven.",
    caution: "The league decides places on points from each half of the season. This table goes by overall record, so the order can differ." },
  { key: "lvbp", tag: "VEN", id: 135, code: "LVBP", place: "Venezuela", name: "Venezuelan Professional Baseball League", zone: "America/Caracas", cut: 5, robin: 16,
    wedge: "#9c2140", ground: "#4d1023", deep: "#380a18", accent: "#ffd23e", playoffs: { 2026: "2027-01-02" },
    format: "The top five play a 16-game round robin. The best two of those meet in the final." },
  { key: "lbprc", tag: "PUR", id: 133, code: "LBPRC", place: "Puerto Rico", name: "Roberto Clemente League", zone: "America/Puerto_Rico", cut: 4,
    wedge: "#0e8096", ground: "#0a4552", deep: "#06323c", accent: "#ff8a5c",
    format: "First place plays fourth and second plays third, best of seven. The winners meet in the final." },
  { key: "npb", tag: "JPN", id: 0, code: "NPB", place: "Japan", name: "Nippon Professional Baseball", zone: "Asia/Tokyo", cut: 3, groups: ["Central", "Pacific"],
    wedge: "#c2314a", ground: "#2b2440", deep: "#1d182d", accent: "#ff7b8d",
    format: "The top three in each league go through. First place waits in the Climax Series final stage and starts it one win ahead. The two winners play the Nippon Series, best of seven." },
];

// Team colours, taken from their logos.
const COLORS = {
  672: "#1f3f8f", 667: "#f4c018", 668: "#e5431f", 669: "#00784a", 670: "#b81f4c", 671: "#c8102e",
  673: "#1a479f", 674: "#00488f", 6483: "#22407a", 675: "#1f6b3f", 676: "#c8321c", 677: "#f0801f", 678: "#7d1f3d", 679: "#e4002b", 680: "#1f559f", 5482: "#14346e",
  688: "#8a1a34", 689: "#e02020", 4087: "#24409a", 685: "#0f4a80", 686: "#d41a1a", 687: "#f2c21a",
  692: "#ea4f1c", 693: "#d81414", 694: "#ee6a24", 695: "#f0b323", 696: "#1f3da6", 697: "#1f5f6c", 698: "#0a3d8a", 699: "#a5102a",
  T: "#f5d60a", G: "#f08300", DB: "#0055a5", C: "#d7000f", S: "#00984f", D: "#1561b8", H: "#f9ca00", L: "#1c468c", F: "#01699f", B: "#b09a4c", M: "#3b3d45", E: "#8f0a1c",
};

const SAVED_JAPAN = [2026]; // seasons in data/

// Saved seasons are scripts, not JSON, so they also load when the page is opened straight from the folder.
const saved = {};
const loadSaved = (key) => (saved[key] ??= new Promise((done, fail) => {
  const tag = Object.assign(document.createElement("script"), { src: `data/npb-${key}.js` });
  tag.onload = () => done(window.NPB_SAVED[key]);
  tag.onerror = () => { delete saved[key]; tag.remove(); fail(new Error("The saved season is missing.")); };
  document.head.append(tag);
}));

const API = "https://statsapi.mlb.com/api";
const cache = new Map();
function getJson(url, seconds = 300) {
  const had = cache.get(url);
  if (had && Date.now() - had.at < seconds * 1000) return had.data;
  const data = fetch(url, { signal: AbortSignal.timeout(20000) }).then((reply) => {
    if (!reply.ok) throw new Error(`${reply.status} from ${new URL(url, location).host}`);
    return reply.json();
  });
  cache.set(url, { at: Date.now(), data });
  data.catch(() => cache.get(url)?.data === data && cache.delete(url));
  return data;
}
const once = (job) => { let made; return () => (made ??= job().catch((error) => { made = null; throw error; })); };

// ---- dates ----
const today = (zone) => new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date());
const shiftDay = (day, by) => { const at = new Date(`${day}T12:00:00Z`); at.setUTCDate(at.getUTCDate() + by); return at.toISOString().slice(0, 10); };
const sayDay = (day, options = { month: "long", day: "numeric" }) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });

const rate = (value) => (Number.isFinite(value) ? value.toFixed(3).replace(/^0/, "") : "-");
const innings = (ip) => { const [whole, part = 0] = String(ip).split("."); return (Number(whole) || 0) + Number(part) / 3; }; // Japan writes "+" for a pitcher who got nobody out

// ---- the winter leagues ----
const WINTER = LEAGUES.filter((one) => one.id);
const winterYear = () => { const [year, month] = today("America/Santo_Domingo").split("-").map(Number); return month >= 8 ? year : year - 1; };

const winterDates = (year) => getJson(`${API}/v1/leagues?leagueIds=${WINTER.map((one) => one.id)},162&season=${year}`, 3600)
  .then((data) => Object.fromEntries(data.leagues.map((one) => [one.id, one.seasonDateInfo ?? {}])));

// Every game of the winter, all four leagues at once, scores only.
const winterGames = (year) => getJson(`${API}/v1/schedule?sportId=17&leagueId=${WINTER.map((one) => one.id)}&startDate=${year}-09-15&endDate=${year + 1}-02-20`
  + "&hydrate=team&fields=dates,date,games,gamePk,gameType,gameDate,status,abstractGameState,detailedState,codedGameState,teams,away,home,team,id,name,abbreviation,teamName,league,score,seriesDescription,ifNecessary,rescheduleDate", 60)
  .then((data) => {
    const games = new Map();
    for (const day of data.dates) for (const one of day.games) {
      const league = one.teams.home.team.league?.id ?? one.teams.away.team.league?.id;
      const off = /postponed|cancel|suspended/i.test(one.status.detailedState);
      const game = {
        id: String(one.gamePk), date: day.date, at: one.gameDate, type: one.gameType, league,
        round: "RSEA".includes(one.gameType) ? "" : one.seriesDescription,
        state: off ? "off" : { Final: "final", Live: "live" }[one.status.abstractGameState] ?? "pre",
        home: { id: String(one.teams.home.team.id), score: one.teams.home.score }, away: { id: String(one.teams.away.team.id), score: one.teams.away.score },
        open: /determined|tbd/i.test(one.teams.home.team.name + one.teams.away.team.name),
      };
      // A postponed game is listed again on its new date.
      const kept = games.get(game.id);
      if (!kept || kept.state === "off") games.set(game.id, game);
    }
    // In the order they were played, so streaks and last-ten records come out right.
    return [...games.values()].sort((a, b) => a.date.localeCompare(b.date) || a.at.localeCompare(b.at));
  });

const per9 = (n, ip) => { const whole = innings(ip); return whole ? ((n * 9) / whole).toFixed(2) : "-"; };
const hitLine = (s) => ({ g: s.gamesPlayed, pa: s.plateAppearances, ab: s.atBats, r: s.runs, h: s.hits, d: s.doubles, t: s.triples, hr: s.homeRuns, tb: s.totalBases, hbp: s.hitByPitch, sf: s.sacFlies, rbi: s.rbi, sb: s.stolenBases, bb: s.baseOnBalls, so: s.strikeOuts, avg: s.avg, obp: s.obp, slg: s.slg, ops: s.ops });
const pitLine = (s) => ({ g: s.gamesPlayed, gs: s.gamesStarted, w: s.wins, l: s.losses, sv: s.saves, hld: s.holds, ip: s.inningsPitched, h: s.hits, er: s.earnedRuns, hr: s.homeRuns, bb: s.baseOnBalls, so: s.strikeOuts, era: s.era, whip: s.whip, k9: per9(s.strikeOuts, s.inningsPitched), hr9: per9(s.homeRuns, s.inningsPitched) });

function winterSource(league) {
  const year = winterYear();
  const abbreviations = { 678: "CUL", 694: "ANZ" };
  const teams = once(async () => {
    const data = await getJson(`${API}/v1/teams?sportId=17&leagueIds=${league.id}&season=${year}`, 3600);
    return Object.fromEntries(data.teams.map((one) => [one.id, { id: String(one.id), name: one.name, short: one.teamName, abbr: abbreviations[one.id] ?? one.abbreviation, park: one.venue?.name, group: "" }]));
  });
  const games = async () => {
    const own = await teams();
    return (await winterGames(year)).filter((one) => (one.open ? one.league === league.id || roundIn(one.round, league) : own[one.home.id] || own[one.away.id]));
  };
  // Playoff games without teams yet belong to no league, so their round's name has to say.
  const roundIn = (round, of) => (round ?? "").toUpperCase().includes(of.code);

  const stats = async (group, range) => {
    const span = range ? `stats=byDateRange&startDate=${range[0]}&endDate=${range[1]}` : "stats=season";
    const data = await getJson(`${API}/v1/stats?${span}&group=${group}&sportId=17&leagueIds=${league.id}&season=${year}&gameType=R&playerPool=ALL&limit=2000`);
    return (data.stats[0]?.splits ?? []).map((one) => ({
      id: String(one.player.id), name: one.player.fullName, team: String(one.team?.id ?? ""), pos: one.position?.abbreviation ?? "",
      ...(group === "hitting" ? hitLine : pitLine)(one.stat),
    }));
  };

  const personLines = (data, group, type) => (data.stats ?? []).find((one) => one.type.displayName === type && one.group.displayName === group)?.splits ?? [];

  return {
    year, label: `${year}–${String(year + 1).slice(2)}`, live: true, ranges: true, teams, games,
    source: 'Scores and stats come from <a href="https://www.mlb.com/es/ligas-invernales">MLB\'s winter league coverage</a> and update on their own during games.',

    async day(date) {
      const data = await getJson(`${API}/v1/schedule?sportId=17&leagueId=${league.id}&date=${date}&hydrate=linescore,team,probablePitcher,decisions,homeRuns`, 15);
      const list = (data.dates[0]?.games ?? []).map((one) => {
        const line = one.linescore ?? {}, off = /postponed|cancel|suspended/i.test(one.status.detailedState);
        const side = (key) => ({ id: String(one.teams[key].team.id), name: one.teams[key].team.name, score: one.teams[key].score, h: line.teams?.[key]?.hits, e: line.teams?.[key]?.errors,
          rec: one.teams[key].leagueRecord ? `${one.teams[key].leagueRecord.wins}-${one.teams[key].leagueRecord.losses}` : "" });
        const person = (who) => (who ? { id: String(who.id), name: who.fullName } : null);
        const state = off ? "off" : { Final: "final", Live: "live" }[one.status.abstractGameState] ?? "pre";
        return {
          id: String(one.gamePk), at: one.status.startTimeTBD ? "" : one.gameDate, state, detail: one.status.detailedState, venue: one.venue?.name, round: "RSEA".includes(one.gameType) ? "" : one.seriesDescription,
          special: one.gameType === "A" ? "All-Star Game" : one.gameType === "E" ? "Exhibition" : "",
          away: side("away"), home: side("home"),
          line: ["away", "home"].map((key) => (line.innings ?? []).map((inning) => inning[key]?.runs ?? "")),
          now: state === "live" ? { inning: line.currentInningOrdinal, half: line.inningState, outs: line.outs ?? 0, balls: line.balls ?? 0, strikes: line.strikes ?? 0,
            bases: [line.offense?.first, line.offense?.second, line.offense?.third].map(Boolean), batter: person(line.offense?.batter), pitcher: person(line.defense?.pitcher) } : null,
          prob: { away: person(one.teams.away.probablePitcher), home: person(one.teams.home.probablePitcher) },
          dec: { w: person(one.decisions?.winner), l: person(one.decisions?.loser), s: person(one.decisions?.save) },
          hr: (one.homeRuns ?? []).map((play) => ({
            batter: person(play.matchup?.batter), pitcher: person(play.matchup?.pitcher), team: String(one.teams[play.about.halfInning === "top" ? "away" : "home"].team.id),
            inning: play.about.inning, runs: play.result.rbi, count: play.result.description?.match(/\((\d+)\)/)?.[1] ?? "", score: `${play.result.awayScore}-${play.result.homeScore}`,
          })),
        };
      });
      await Promise.all(list.filter((one) => one.state === "live").map(async (one) => {
        const plays = await getJson(`${API}/v1/game/${one.id}/playByPlay?fields=allPlays,result,description`, 15).catch(() => null);
        one.last = plays?.allPlays?.filter((play) => play.result.description).at(-1)?.result.description ?? "";
      }));
      return list;
    },

    async box(id) {
      const feed = await getJson(`${API}/v1.1/game/${id}/feed/live`, 15);
      const { boxscore, linescore, plays } = feed.liveData, known = feed.gameData.players;
      const about = (one) => { const full = known[`ID${one.person.id}`] ?? {}; return { id: String(one.person.id), name: one.person.fullName, last: full.useLastName ?? full.lastName ?? one.person.fullName, no: one.jerseyNumber ?? "", bats: full.batSide?.code ?? "", throws: full.pitchHand?.code ?? "", pos: one.allPositions?.map((p) => p.abbreviation).join("-") || one.position?.abbreviation || "" }; };
      const sides = ["away", "home"].map((key) => {
        const club = boxscore.teams[key], player = (pid) => club.players[`ID${pid}`];
        const order = Object.values(club.players).filter((one) => one.battingOrder).sort((a, b) => a.battingOrder - b.battingOrder);
        const used = new Set([...order.map((one) => one.person.id), ...club.pitchers]);
        return {
          bat: order.map((one) => { const s = one.stats.batting; return { ...about(one), slot: Math.floor(one.battingOrder / 100), sub: one.battingOrder % 100 > 0, ab: s.atBats ?? 0, h: s.hits ?? 0, r: s.runs ?? 0, d: s.doubles ?? 0, t: s.triples ?? 0, hr: s.homeRuns ?? 0, rbi: s.rbi ?? 0, bb: s.baseOnBalls ?? 0, so: s.strikeOuts ?? 0, sb: s.stolenBases ?? 0 }; }),
          pit: club.pitchers.map(player).filter(Boolean).map((one) => { const s = one.stats.pitching; return { ...about(one), note: s.note ?? "", ip: s.inningsPitched ?? "0.0", h: s.hits ?? 0, r: s.runs ?? 0, er: s.earnedRuns ?? 0, bb: s.baseOnBalls ?? 0, so: s.strikeOuts ?? 0, hr: s.homeRuns ?? 0, n: s.numberOfPitches ?? s.pitchesThrown ?? 0 }; }),
          rest: Object.values(club.players).filter((one) => !used.has(one.person.id)).map(about),
        };
      });
      const list = (plays.allPlays ?? []).map((play, at) => {
        const { about: when, matchup, result } = play, hit = play.playEvents?.findLast((event) => event.hitData)?.hitData;
        const spots = [matchup.postOnFirst, matchup.postOnSecond, matchup.postOnThird].map(Boolean);
        return {
          at, inning: when.inning, top: when.isTopInning, text: result.description ?? "", event: result.event ?? "", scoring: !!when.isScoringPlay, away: result.awayScore ?? 0, home: result.homeScore ?? 0, runs: result.rbi ?? 0,
          batter: { id: String(matchup.batter.id), name: matchup.batter.fullName, hand: matchup.batSide?.code ?? "" }, pitcher: { id: String(matchup.pitcher.id), name: matchup.pitcher.fullName, hand: matchup.pitchHand?.code ?? "" },
          count: play.count ?? {}, bases: spots, time: when.endTime ?? "",
          hit: hit?.coordinates?.coordX != null ? { x: hit.coordinates.coordX, y: hit.coordinates.coordY, speed: hit.launchSpeed, far: hit.totalDistance, angle: hit.launchAngle } : null,
          pitches: (play.playEvents ?? []).filter((event) => event.isPitch).map((event) => {
            const data = event.pitchData ?? {}, spot = data.coordinates ?? {}, middle = ((data.strikeZoneTop ?? 3.3) + (data.strikeZoneBottom ?? 1.6)) / 2;
            // Only the Dominican league measures feet over the plate. The others give a spot on a 250-wide picture, matched to feet here.
            const px = spot.pX ?? (spot.x != null ? 3.05 - 0.0261 * spot.x : null), pz = spot.pZ ?? (spot.y != null ? 8.56 - 0.0356 * spot.y : null);
            return { call: event.details?.description ?? "", kind: event.details?.isInPlay ? "inplay" : event.details?.isStrike ? "strike" : "ball", balls: event.count?.balls ?? 0, strikes: event.count?.strikes ?? 0,
              type: event.details?.type?.description ?? "", speed: data.startSpeed, spin: data.breaks?.spinRate, brk: data.breaks?.breakLength, x: px, y: pz == null ? null : pz - middle };
          }),
        };
      });
      return { sides, plays: list, crowd: feed.gameData.gameInfo?.attendance, next: { up: linescore.offense?.batter?.id, deck: linescore.offense?.onDeck?.id } };
    },

    // What the home run list needs on top of day(): the pitch, the count and the distance.
    async homers(game) {
      const data = await getJson(`${API}/v1/game/${game.id}/playByPlay?fields=allPlays,result,eventType,description,rbi,awayScore,homeScore,about,inning,halfInning,endTime,isTopInning,matchup,batter,pitcher,id,fullName,pitchHand,code,count,balls,strikes,outs,playEvents,isPitch,details,type,pitchData,startSpeed,hitData,totalDistance,launchSpeed,launchAngle`, game.state === "final" ? 3600 : 15);
      return data.allPlays.filter((play) => play.result.eventType === "home_run").map((play) => {
        const pitch = play.playEvents.findLast((event) => event.hitData) ?? play.playEvents.at(-1) ?? {}, before = play.playEvents.filter((event) => event.isPitch).at(-2)?.count ?? { balls: 0, strikes: 0 };
        return { key: `${play.matchup.batter.id}:${play.about.inning}`, batter: { id: String(play.matchup.batter.id), name: play.matchup.batter.fullName }, pitcher: { id: String(play.matchup.pitcher.id), name: play.matchup.pitcher.fullName, hand: play.matchup.pitchHand?.code ?? "" },
          team: play.about.halfInning === "top" ? game.away.id : game.home.id, top: play.about.halfInning === "top", inning: play.about.inning, runs: play.result.rbi, away: play.result.awayScore, home: play.result.homeScore, number: play.result.description?.match(/\((\d+)\)/)?.[1] ?? "",
          time: play.about.endTime, balls: before.balls, strikes: before.strikes, outs: pitch.count?.outs ?? play.count?.outs, far: pitch.hitData?.totalDistance, exit: pitch.hitData?.launchSpeed, angle: pitch.hitData?.launchAngle, type: pitch.details?.type?.description ?? "", speed: pitch.pitchData?.startSpeed };
      });
    },

    hitters: (range) => stats("hitting", range), pitchers: (range) => stats("pitching", range),
    async teamStats() {
      const [hit, pit, field] = await Promise.all(["hitting", "pitching", "fielding"].map((group) => getJson(`${API}/v1/teams/stats?stats=season&group=${group}&sportIds=17&leagueIds=${league.id}&season=${year}&gameType=R`)));
      const out = {}, each = (data, pick) => { for (const one of data.stats?.[0]?.splits ?? []) Object.assign(out[one.team.id] ??= {}, pick(one.stat)); };
      each(hit, (s) => ({ hr: s.homeRuns, sb: s.stolenBases, lob: s.leftOnBase, avg: s.avg, slg: s.slg, ops: s.ops, kh: s.strikeOuts, bbh: s.baseOnBalls }));
      each(pit, (s) => ({ era: s.era, whip: s.whip, kp: s.strikeOuts, bbp: s.baseOnBalls }));
      each(field, (s) => ({ e: s.errors }));
      return out;
    },

    async player(id, pitching) {
      const group = pitching ? "pitching" : "hitting", shape = pitching ? pitLine : hitLine;
      const [who, log, years, majors, hands] = await Promise.all([
        getJson(`${API}/v1/people/${id}`, 3600),
        getJson(`${API}/v1/people/${id}/stats?stats=gameLog&group=${group}&sportId=17&leagueId=${league.id}&season=${year}`),
        getJson(`${API}/v1/people/${id}/stats?stats=yearByYear&group=${group}&sportId=17&leagueId=${league.id}`, 3600),
        getJson(`${API}/v1/people/${id}/stats?stats=career&group=${group}&sportId=1`, 3600).catch(() => ({})),
        getJson(`${API}/v1/people/${id}/stats?stats=statSplits&sitCodes=vl,vr&group=${group}&sportId=17&leagueId=${league.id}&season=${year}`).catch(() => ({})),
      ]);
      const own = await teams(), person = who.people[0];
      return {
        name: person.fullName, photo: `https://img.mlbstatic.com/mlb-photos/image/upload/d_people:generic:headshot:67:current.png/w_180,q_auto:best/v1/people/${id}/headshot/67/current`,
        pos: person.primaryPosition?.abbreviation ?? "", hand: (pitching ? person.pitchHand : person.batSide)?.code ?? "",
        bio: [[person.currentAge && `Age ${person.currentAge}`, person.batSide && `B/T ${person.batSide.code}/${person.pitchHand?.code ?? "-"}`], [person.height && `Ht ${person.height.replace("\\", "")}`, person.weight && `Wt ${person.weight}`], [[person.birthCity, person.birthCountry].filter(Boolean).join(", ")], [person.mlbDebutDate && `MLB debut ${sayDay(person.mlbDebutDate, { month: "short", day: "numeric", year: "numeric" })}`]].map((line) => line.filter(Boolean).join(" · ")).filter(Boolean),
        splits: personLines(hands, group, "statSplits").map((one) => ({ side: one.split?.code === "vl" ? "L" : "R", ...shape(one.stat), avg: one.stat.avg, slg: one.stat.slg })),
        log: personLines(log, group, "gameLog").map((one) => ({ date: one.date, vs: own[one.opponent?.id]?.abbr ?? one.opponent?.name ?? "", home: one.isHome, ...shape(one.stat) })).reverse(),
        years: personLines(years, group, "yearByYear").filter((one) => !one.league || one.league.id === league.id).map((one) => ({ year: `${one.season}–${String(Number(one.season) + 1).slice(2)}`, team: own[one.team?.id]?.abbr ?? one.team?.name ?? "", ...shape(one.stat) })).reverse(),
        majors: personLines(majors, group, "career")[0] ? shape(personLines(majors, group, "career")[0].stat) : null,
      };
    },
  };
}

// ---- Japan ----
function japanSource(league) {
  const [nowYear, nowMonth] = today(league.zone).split("-").map(Number);
  let year = nowMonth >= 3 ? nowYear : nowYear - 1;
  const source = { year, label: String(year), live: false, ranges: false,
    source: 'Results come from <a href="https://npb.jp/eng/">NPB\'s official site</a>, which posts each box score after the game ends.' };

  const teams = async () => Object.fromEntries(Object.entries(NPB.TEAMS).map(([id, one]) => [id, { id, ...one, label: one.short }]));
  const season = once(async () => {
    if (SAVED_JAPAN.includes(year)) return loadSaved(year);
    // Opened from the folder there is no server to pass npb.jp through.
    const games = location.protocol === "file:" ? [] : await NPB.calendar(year);
    if (games.length) return { year, games };
    // The new season is not up yet, or npb.jp can't be reached: show the last saved one.
    year = Math.max(...SAVED_JAPAN);
    Object.assign(source, { year, label: String(year) });
    return loadSaved(year);
  });
  const lists = once(async () => (await season()).players ?? NPB.players(year));
  const boxes = {};
  const month = loadSaved;
  const box = async (id) => ((await season()).final ? (await month(`${id.slice(0, 4)}-${id.slice(4, 6)}`))[id] : (boxes[id] ??= NPB.box(id).catch((error) => { delete boxes[id]; throw error; })));

  const parts = (name) => { const cut = name.lastIndexOf(", "); return cut < 0 ? [name, ""] : [name.slice(0, cut), name.slice(cut + 2)]; }; // "Stewart, Jr., Carter"
  const flip = (name) => parts(name).reverse().join(" ").trim();
  const from = (keys, one) => Object.fromEntries(keys.map((key, i) => [key, one.s[i]]));
  const hitter = (one) => { const s = from(NPB.HIT, one); return { ...s, ops: rate(Number(s.obp) + Number(s.slg)) }; };
  const pitcher = (one) => { const s = from(NPB.PIT, one), ip = innings(s.ip); return { ...s, ip: s.ip === "+" ? "0.0" : s.ip, era: /\d/.test(s.era) ? s.era : "-", whip: ip ? ((s.h + s.bb) / ip).toFixed(2) : "-", k9: per9(s.so, s.ip), hr9: per9(s.hr, s.ip) }; };
  const row = (shape) => (one) => ({ id: `${one.t}:${one.n}`, name: flip(one.n), team: one.t, pos: "", ...shape(one) });

  // Box scores print "Maki", or "Y.Yamamoto" when two teammates share a surname.
  const isHim = (printed, last, first, dotted) => {
    if (!printed.endsWith(last)) return false;
    if (printed === last) return !dotted;
    const start = printed.slice(0, -last.length);
    if (!start.endsWith(".")) return false;
    const letters = start.slice(0, -1);
    return first.startsWith(letters) || first.split("-").map((part) => part[0]).join("") === letters; // "AK.Lin" is An-Ko Lin
  };

  const state = (one, now) => (one.off ? "off" : one.hs != null ? "final" : one.d < now ? "off" : "pre");
  const games = async () => {
    const now = today(league.zone);
    return (await season()).games.map((one) => ({ id: one.id, date: one.d, at: "", type: one.r ? "P" : "R", round: one.r ?? "", state: state(one, now), home: { id: one.h, score: one.hs ?? undefined }, away: { id: one.a, score: one.as ?? undefined } }));
  };
  const unwrap = (text) => { const found = text?.match(/^(.+?) \( ?(.+?) ?\)$/); return found ? { name: `${found[1]} (${found[2].replace(/ /g, "")})` } : null; };

  return Object.assign(source, {
    teams, games, season,
    async day(date) {
      const list = (await games()).filter((one) => one.date === date);
      return Promise.all(list.map(async (one) => {
        const sheet = one.state === "final" ? await box(one.id).catch(() => null) : null;
        const side = (key, i) => ({ id: one[key].id, name: NPB.TEAMS[one[key].id].name, score: one[key].score, h: sheet?.rhe[i]?.[1], e: sheet?.rhe[i]?.[2], rec: "" });
        return { id: one.id, at: "", clock: sheet?.t, state: one.state, detail: "Postponed", venue: sheet?.v, round: one.round, special: "", away: side("away", 0), home: side("home", 1), line: sheet?.line ?? [[], []], now: null, prob: {},
          dec: { w: unwrap(sheet?.w), l: unwrap(sheet?.l), s: unwrap(sheet?.s) },
          hr: (sheet?.hr ?? []).map((hit) => ({ batter: { name: hit.n }, pitcher: { name: hit.o }, team: hit.t, inning: hit.i, runs: hit.on + 1, count: hit.c })) };
      }));
    },
    async box(id) {
      const sheet = await box(id), game = (await games()).find((one) => one.id === id), { hit, pit } = await lists();
      const teams = [game.away.id, game.home.id];
      const find = (pool, team, printed) => { // the full name behind "Maki" or "Y.Yamamoto", when only one player fits
        const fits = pool.filter((one) => one.t === team && isHim(printed, ...parts(one.n), false));
        return fits.length === 1 ? { id: `${team}:${fits[0].n}`, full: flip(fits[0].n) } : { id: "", full: printed };
      };
      const about = (pool, team, printed) => { const one = find(pool, team, printed); return { id: one.id, name: one.full, last: printed, no: "", bats: "", throws: "" }; };
      return { sides: [0, 1].map((side) => {
        const team = teams[side]; let slot = 0;
        const bat = sheet.b[side].map(([name, pos, ab, h, rbi, bb, hbp, so, sub]) => ({ ...about(hit, team, name), pos, sub: !!sub, slot: sub ? slot : ++slot, ab, h, rbi, bb, so, hr: sheet.hr.filter((one) => one.t === team && one.n === name).length }));
        const arms = sheet.p[side].map(([name, note, ip, bf, h, bb, hbp, so, er]) => ({ ...about(pit, team, name), note, ip, h, er, bb, so, pos: "P" }));
        const used = new Set([...bat, ...arms].map((one) => one.id));
        const rest = [...hit.filter((one) => one.s[1] >= 60).map((one) => [one, ""]), ...pit.map((one) => [one, "P"])].filter(([one]) => one.t === team && !used.has(`${team}:${one.n}`)).map(([one, pos]) => ({ id: `${team}:${one.n}`, name: flip(one.n), last: parts(one.n)[0], pos }));
        return { bat, pit: arms, rest: [...new Map(rest.map((one) => [one.id, one])).values()] };
      }), plays: [], crowd: Number(sheet.att.replace(/,/g, "")) || 0, line: sheet.line, rhe: sheet.rhe };
    },
    hitters: async () => (await lists()).hit.filter((one) => one.s[1]).map(row(hitter)),
    pitchers: async () => (await lists()).pit.map(row(pitcher)),
    async teamStats() {
      const { hit, pit } = await lists(), out = {};
      for (const id of Object.keys(NPB.TEAMS)) {
        const bats = hit.filter((one) => one.t === id).map((one) => from(NPB.HIT, one)), arms = pit.filter((one) => one.t === id).map((one) => from(NPB.PIT, one));
        const add = (list, key) => list.reduce((sum, one) => sum + (key === "ip" ? innings(one.ip) : Number(one[key])), 0);
        const [ab, h, bb, hbp, sf, tb, ip] = [add(bats, "ab"), add(bats, "h"), add(bats, "bb"), add(bats, "hbp"), add(bats, "sf"), add(bats, "tb"), add(arms, "ip")];
        out[id] = { hr: add(bats, "hr"), sb: add(bats, "sb"), avg: rate(h / ab), slg: rate(tb / ab), kh: add(bats, "so"), bbh: bb, bbp: add(arms, "bb"), ops: rate((h + bb + hbp) / (ab + bb + hbp + sf) + tb / ab), era: ((add(arms, "er") * 9) / ip).toFixed(2), whip: ((add(arms, "h") + add(arms, "bb")) / ip).toFixed(2), kp: add(arms, "so") };
      }
      return out;
    },
    async player(id, pitching) {
      const [team, name] = id.split(":"), [last, first] = parts(name);
      const all = (await games()).filter((one) => one.state === "final" && (one.home.id === team || one.away.id === team));
      if ((await season()).final) await Promise.all([...new Set(all.map((one) => one.date.slice(0, 7)))].map(month));
      const recent = (await season()).final ? all : all.slice(-15); // each one is a page of its own during the season
      const sheets = await Promise.all(recent.map((one) => box(one.id).catch(() => null)));
      const own = sheets.map((sheet, i) => sheet?.[pitching ? "p" : "b"][recent[i].home.id === team ? 1 : 0] ?? []);
      const dotted = own.some((list) => list.some(([printed]) => printed !== last && isHim(printed, last, first)));
      const log = [];
      own.forEach((list, i) => {
        const line = list.find(([printed]) => isHim(printed, last, first, dotted));
        if (!line) return;
        const game = recent[i], home = game.home.id === team, base = { date: game.date, vs: (home ? game.away : game.home).id, home, round: game.round };
        const homers = sheets[i].hr.filter((hit) => hit.t === team && isHim(hit.n, last, first, dotted)).length;
        log.push(pitching ? { ...base, note: line[1], ip: line[2], h: line[4], bb: line[5], so: line[7], er: line[8] } : { ...base, ab: line[2], h: line[3], rbi: line[4], bb: line[5], so: line[7], hr: homers });
      });
      const mark = [...(await lists()).hit, ...(await lists()).pit].find((one) => one.t === team && one.n === name)?.x;
      return { name: flip(name), photo: "", pos: "", hand: mark === "*" ? "L" : mark === "+" ? "S" : "R", splits: [], bio: [NPB.TEAMS[team].name, mark === "*" ? (pitching ? "Throws left-handed" : "Bats left-handed") : mark === "+" ? "Switch hitter" : pitching ? "Throws right-handed" : "Bats right-handed"], log: log.reverse(), years: [], majors: null };
    },
  });
}

for (const league of LEAGUES) league.source = league.id ? winterSource(league) : japanSource(league);

// ---- in season or not ----
// { on, words, detail, start, end, next }: `on` lights the league up on the wheel.
async function seasonOf(league) {
  const now = today(league.zone), src = league.source;
  const games = (await src.games()).filter((one) => one.state !== "off");
  const main = games.filter((one) => one.type === "R"), post = games.filter((one) => one.round);
  const dates = league.id ? (await winterDates(src.year).catch(() => ({})))[league.id] ?? {} : {};
  const start = main[0]?.date ?? dates.regularSeasonStartDate;
  const over = main.at(-1)?.date ?? dates.regularSeasonEndDate;
  const playoffs = post[0]?.date ?? league.playoffs?.[src.year] ?? dates.postSeasonStartDate ?? "";
  const end = [post.at(-1)?.date, dates.postSeasonEndDate, over].filter(Boolean).sort().at(-1);
  const left = games.filter((one) => one.date === now).length;
  const base = { start, over, playoffs, end, games, today: left };
  if (now < start) return { ...base, on: false, words: "Off season", detail: `Starts ${sayDay(start)}` };
  if (now <= over) return { ...base, on: true, words: "In season", detail: `Regular season ends ${sayDay(over)}` };
  if (playoffs && now < playoffs) return { ...base, on: true, words: "In season", detail: `Playoffs start ${sayDay(playoffs)}` };
  if (now <= end && (league.id || !(await src.season()).final)) return { ...base, on: true, words: "Playoffs", detail: `Final ends by ${sayDay(end)}` };
  const next = league.id ? (await winterDates(src.year + 1).catch(() => ({})))[league.id]?.regularSeasonStartDate : "";
  return { ...base, on: false, words: "Off season", detail: next ? `Starts again ${sayDay(next)}` : `Ended ${sayDay(end)}. Starts again in late ${sayDay(start, { month: "long" })}` };
}

// ---- standings, worked out from the results so every league counts the same way ----
function standings(games, teams) {
  const rows = Object.fromEntries(Object.values(teams).map((team) => [team.id, { team, w: 0, l: 0, t: 0, rs: 0, ra: 0, home: [0, 0], away: [0, 0], form: [], left: 0 }]));
  for (const game of games) {
    if (game.type !== "R") continue;
    for (const [me, them, where] of [["home", "away", "home"], ["away", "home", "away"]]) {
      const row = rows[game[me].id];
      if (!row) continue;
      if (game.state === "pre" || game.state === "live") row.left++;
      if (game.state !== "final" || game[me].score == null) continue;
      const mine = game[me].score, other = game[them].score;
      row.rs += mine; row.ra += other;
      const result = mine > other ? "W" : mine < other ? "L" : "T";
      row[result.toLowerCase()]++; row.form.push(result);
      if (result !== "T") row[where][result === "W" ? 0 : 1]++;
    }
  }
  const sorted = Object.values(rows).map((row) => ({ ...row, pct: row.w + row.l ? row.w / (row.w + row.l) : 0 })).sort((a, b) => b.pct - a.pct || b.w - a.w || b.rs - b.ra - (a.rs - a.ra));
  const groups = [...new Set(sorted.map((row) => row.team.group))].sort();
  return groups.map((group) => {
    const list = sorted.filter((row) => row.team.group === group), top = list[0];
    list.forEach((row) => {
      row.gb = (top.w - row.w + (row.l - top.l)) / 2;
      const ten = row.form.slice(-10), last = row.form.at(-1);
      row.ten = `${ten.filter((one) => one === "W").length}-${ten.filter((one) => one === "L").length}`;
      let run = 0;
      while (last && row.form.at(-1 - run) === last) run++;
      row.streak = last ? last + run : "-";
    });
    return { group, rows: list };
  });
}
