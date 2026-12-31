// Statistics, ratings and forecasts. Everything here works from the season log up to a chosen day and nothing after it.
(() => {
  "use strict";
  const A = window.Arena, S = A.sport, M = S.model;
  const rowOf = (columns, list) => { const row = {}; for (let i = 0; i < columns.length; i++) row[columns[i]] = list[i]; return row; };
  const add = (total, row) => { for (const key in row) if (key !== "id") total[key] = (total[key] || 0) + row[key]; };
  const nothing = () => Object.fromEntries([...S.columns, ...S.goalieColumns].filter((c) => c !== "id").map((c) => [c, 0]));
  const isCupFinal = (note) => /Cup Championship/.test(note); // played, but not counted in the NBA standings

  /* ---------- the state of the league on the morning of a day ---------- */
  class Player {
    constructor(id, about) { [this.name, this.short, this.pos, this.jersey] = about; this.id = id; this.games = []; this.post = []; this.sum = null; this.postSum = null; }
    get goalie() { return S.isGoalie(this); }
    /** Recent games count for more: each game back is worth a little less. */
    weights(half) {
      const games = this.games.slice(-60);
      return { rate: (key, prior, priorWeight) => {
        const pick = typeof key === "function" ? key : (r) => r[key];
        let top = prior * priorWeight, bottom = priorWeight;
        games.forEach((g, i) => { const w = Math.exp((i - games.length + 1) / half); top += w * pick(g.row); bottom += w; });
        return top / bottom;
      } };
    }
    /** Totals over the last n games, or since a day. */
    recent(count, since) { return totals(since ? this.games.filter((g) => g.day >= since) : this.games.slice(-count)); }
  }
  const totals = (games) => {
    const sum = { ...nothing(), gp: games.length, w: 0, so: 0, dd: 0, td: 0, b30: 0 };
    for (const g of games) {
      add(sum, g.row);
      if (S.extras) add(sum, S.extras(g.row));
      if (g.win && g.decision) sum.w++;
      if (g.row.sa && !g.row.ga && g.row.gtoi > 3300) sum.so++;
    }
    return sum;
  };
  A.totals = totals;

  const contexts = new Map();
  /** The league before `day`: teams, players, ratings. */
  A.context = (log, day, before = null) => {
    const key = `${log.season}/${log.stamp}/${day}/${before ? 1 : 0}`;
    if (!contexts.has(key)) {
      if (contexts.size > 14) contexts.delete(contexts.keys().next().value);
      contexts.set(key, build(log, day, before));
    }
    return contexts.get(key);
  };
  function build(log, day, before) {
    const teams = new Map(), players = new Map(), games = log.games.filter((g) => g[1] < day);
    for (const [id, [abbr, name, conference, division]] of Object.entries(log.teams)) {
      teams.set(id, { id, abbr, name, conference, division, short: name.split(" ").pop(), logoCode: LOGO[abbr] || abbr, gp: 0, w: 0, l: 0, otl: 0, rw: 0, pts: 0, gf: 0, ga: 0, ppg: 0, ppo: 0, xppg: 0, xppo: 0, own: nothing(), opp: nothing(), games: [], homeRecord: [0, 0, 0], awayRecord: [0, 0, 0], all: [] });
    }
    for (const g of games) {
      const [id, when, awayId, homeId, awayScore, homeScore, periods, type, note, awayLines, homeLines] = g, regular = type === 2 && !isCupFinal(note);
      for (const [me, them, us, other, mine, theirs, home] of [[awayId, homeId, awayScore, homeScore, awayLines, homeLines, 0], [homeId, awayId, homeScore, awayScore, homeLines, awayLines, 1]]) {
        const team = teams.get(me);
        if (!team) continue;
        const win = us > other, late = periods > S.periods, entry = { id, day: when, opponent: them, home: Boolean(home), us, them: other, win, late, shootout: S.id === "nhl" && periods === 5 && type === 2, type, note };
        team.all.push({ ...entry, lines: mine });
        if (regular) {
          team.gp++; team.gf += us; team.ga += other; team.games.push(entry);
          const where = home ? team.homeRecord : team.awayRecord;
          if (win) { team.w++; team.pts += 2; where[0]++; if (!late) team.rw++; } else if (late && S.id === "nhl") { team.otl++; team.pts++; where[2]++; } else { team.l++; where[1]++; }
          if (mine.t) { team.ppg += mine.t[0]; team.ppo += mine.t[1]; }
          if (theirs.t) { team.xppg += theirs.t[0]; team.xppo += theirs.t[1]; }
          for (const line of mine.p) add(team.own, rowOf(S.columns, line));
          for (const line of theirs.p) add(team.opp, rowOf(S.columns, line));
          for (const line of mine.g || []) add(team.own, rowOf(S.goalieColumns, line));
        }
        const take = (line, columns, decision) => {
          const who = line[0];
          if (!players.has(who)) players.set(who, new Player(who, log.players[who] || ["Unknown", "Unknown", "", ""]));
          const player = players.get(who);
          player.team = me;
          (type === 2 ? player.games : player.post).push({ id, day: when, opponent: them, home: Boolean(home), win, us, them: other, decision, note, row: rowOf(columns, line) });
        };
        for (const line of mine.p) take(line, S.columns, true);
        if (mine.g?.length) { const first = mine.g.reduce((a, b) => (b[4] > a[4] ? b : a)); for (const line of mine.g) take(line, S.goalieColumns, line === first); }
      }
    }
    const league = { sv: 0, sa: 0 };
    for (const player of players.values()) {
      player.sum = totals(player.games);
      if (player.post.length) player.postSum = totals(player.post);
      league.sv += player.sum.sv || 0; league.sa += player.sum.sa || 0;
    }
    league.svp = league.sa ? league.sv / league.sa : 0.895;
    for (const team of teams.values()) {
      const last = team.games.slice(-10), wins = last.filter((g) => g.win).length, extra = last.filter((g) => !g.win && g.late).length;
      team.l10 = S.id === "nhl" ? `${wins}-${last.length - wins - extra}-${extra}` : `${wins}-${last.length - wins}`;
      let run = 0; const latest = team.games.at(-1);
      for (let i = team.games.length - 1; i >= 0 && team.games[i].win === latest.win; i--) run++;
      team.streak = latest ? `${latest.win ? "W" : "L"}${run}` : "";
    }
    const context = { log, day, season: log.season, teams, players, league, games, ratings: rate(games, day, before) };
    grade(context);
    return context;
  }
  const LOGO = S.id === "nhl" ? { UTA: "utah" } : {};

  /* ---------- team ratings: opponent-adjusted scoring and defending, recent games first ---------- */
  function rate(games, day, before) {
    const ids = [...new Set(games.flatMap((g) => [g[2], g[3]]).concat(Object.keys(before?.attack || {})))];
    const start = (which) => Object.fromEntries(ids.map((id) => [id, (before?.[which]?.[id] || 0) * M.carry]));
    const attack0 = start("attack"), defend0 = start("defend");
    let attack = { ...attack0 }, defend = { ...defend0 }, mean = M.mean, home = M.home;
    if (games.length) {
      const now = Math.min(A.dayNumber(day), A.dayNumber(games.at(-1)[1]) + 1);
      const shots = (lines) => A.sum(lines.p, (l) => l[3]);
      let goals = 0, tries = 0;
      const list = games.map((g) => { const one = { a: g[2], h: g[3], ya: g[4], yh: g[5], w: Math.exp((A.dayNumber(g[1]) - now) / M.halfLife) }; if (M.shots) { one.sa = shots(g[9]); one.sh = shots(g[10]); goals += g[4] + g[5]; tries += one.sa + one.sh; } return one; });
      if (M.shots) for (const g of list) { g.ya = (1 - M.shots) * g.ya + (M.shots * g.sa * goals) / tries; g.yh = (1 - M.shots) * g.yh + (M.shots * g.sh * goals) / tries; }
      const weight = A.sum(list, (g) => g.w);
      mean = A.sum(list, (g) => g.w * (g.ya + g.yh)) / (2 * weight);
      home = (A.sum(list, (g) => g.w * (g.yh - g.ya)) + M.home * M.homeGames) / (weight + M.homeGames);
      const total = Object.fromEntries(ids.map((id) => [id, M.ridge]));
      for (const g of list) { total[g.a] += g.w; total[g.h] += g.w; }
      const sweep = (prior, own, read) => {
        const next = Object.fromEntries(ids.map((id) => [id, prior[id] * M.ridge]));
        for (const g of list) read(g, next);
        for (const id of ids) next[id] /= total[id];
        return next;
      };
      for (let turn = 0; turn < 6; turn++) {
        attack = sweep(attack0, attack, (g, next) => { next[g.a] += g.w * (g.ya - mean + home / 2 - defend[g.h]); next[g.h] += g.w * (g.yh - mean - home / 2 - defend[g.a]); });
        defend = sweep(defend0, defend, (g, next) => { next[g.a] += g.w * (g.yh - mean - home / 2 - attack[g.h]); next[g.h] += g.w * (g.ya - mean + home / 2 - attack[g.a]); });
      }
    }
    return { attack, defend, mean, home, net: (id) => (attack[id] || 0) - (defend[id] || 0) };
  }
  const endings = new Map();
  /** Last season's closing ratings, which this season's start from. */
  A.before = (season) => {
    if (!endings.has(season)) endings.set(season, A.season(season - 1).then((log) => rate(log.games, "9999-12-31", null)).catch(() => null));
    return endings.get(season);
  };
  /** Opens a day: the season log, last season's ratings, and the league as it stood that morning. */
  A.openDay = async (day, onProgress) => {
    const season = A.seasonOf(day), [log, before] = await Promise.all([A.season(season, onProgress), A.before(season)]);
    return { log, before, on: (when) => A.context(log, when, before) };
  };

  /* ---------- grades ---------- */
  function grade(context) {
    const list = [...context.players.values()].filter((p) => p.sum.gp), most = Math.max(1, ...list.map((p) => p.sum.gp)), need = Math.max(1, Math.min(10, most * 0.25));
    const skaters = list.filter((p) => !p.goalie), goalies = list.filter((p) => p.goalie);
    const place = (group, value) => {
      const sorted = group.filter((p) => p.sum.gp >= need).map(value).filter(Number.isFinite).sort((a, b) => a - b);
      return (p) => { const v = value(p); let low = 0, high = sorted.length; while (low < high) { const mid = (low + high) >> 1; if (sorted[mid] <= v) low = mid + 1; else high = mid; } return sorted.length ? low / sorted.length : 0.5; };
    };
    const worth = (p) => { const t = p.sum, k = 6; return (S.value(t) + k * (S.id === "nhl" ? 0.35 : 5)) / (t.gp + k); };
    const overall = place(skaters, worth), skills = S.skills.map(([, , read]) => place(skaters, (p) => read(p.sum)));
    const saved = (p) => ((p.sum.sv - p.sum.sa * context.league.svp) / (p.sum.sa + 400)) * 1000, keep = place(goalies, saved);
    for (const p of skaters) { p.worth = worth(p); p.overall = Math.round(40 + 59 * overall(p) ** 1.25); p.skills = S.skills.map(([short, name], i) => ({ short, name, place: skills[i](p) })); }
    for (const p of goalies) { p.worth = saved(p); p.overall = Math.round(45 + 54 * keep(p)); p.skills = [{ short: "GOL", name: "Goaltending", place: keep(p) }]; }
  }
  A.letter = (place) => ["F", "D", "C-", "C", "C+", "B-", "B", "B+", "A-", "A", "A+"][[0.05, 0.15, 0.27, 0.4, 0.52, 0.64, 0.74, 0.83, 0.9, 0.96].filter((edge) => place >= edge).length];

  /* ---------- formatting ---------- */
  A.stat = (key, sum, context) => {
    const [, , read, digits = 0, how = {}] = S.stats[key];
    if (!sum?.gp) return "--";
    const value = read(sum, context?.league || { svp: 0.895 });
    if (!Number.isFinite(value)) return "--";
    return how.time ? A.mmss(value) : how.signed ? A.signed(value, digits) : digits === 3 ? A.dec(value) : value.toFixed(digits);
  };
  A.teamStat = (team, label) => {
    const [, , read, digits = 0, how = {}] = S.teamStats.find((s) => s[0] === label), value = team.gp ? read(team) : NaN;
    return typeof value === "string" ? value : !Number.isFinite(value) ? "--" : how.signed ? A.signed(value, digits) : how.dot ? A.dec(value, digits) : value.toFixed(digits);
  };
  /** Where a team stands in the league for a stat, 1 being best. */
  A.teamRank = (context, team, label) => {
    const [, , read, , how = {}] = S.teamStats.find((s) => s[0] === label), mine = read(team);
    return Number.isFinite(mine) ? 1 + [...context.teams.values()].filter((t) => t.gp && (how.low ? read(t) < mine : read(t) > mine)).length : null;
  };

  /* ---------- who is likely to play ---------- */
  A.injuries = async () => {
    const answer = await A.api.injuries(), byTeam = {}, byPlayer = {};
    for (const team of answer.injuries || []) byTeam[team.id] = team.injuries.map((i) => {
      const id = i.athlete.id || /\/id\/(\d+)/.exec(JSON.stringify(i.athlete.links || ""))?.[1];
      const one = { id: String(id), name: i.athlete.displayName, short: i.athlete.shortName || i.athlete.displayName, pos: i.athlete.position?.abbreviation || "", status: i.status, part: [i.details?.type, i.details?.detail].filter((t) => t && t !== "Not Specified").join(", "), back: i.details?.returnDate || "", note: i.shortComment || "" };
      one.out = /^(out|injured reserve|suspension|long)/i.test(i.status);
      return (byPlayer[one.id] = one);
    });
    return { byTeam, byPlayer };
  };
  /** Expected line-up: whoever has been playing lately, less anyone listed as out. */
  A.lineup = (context, teamId, injuries) => {
    const team = context.teams.get(teamId);
    if (!team) return { players: [], goalies: [], out: [] };
    const last = team.all.slice(-10), span = Math.max(1, last.length), seen = new Map();
    last.forEach((game, index) => { for (const line of [...game.lines.p, ...(game.lines.g || [])]) (seen.get(line[0]) || seen.set(line[0], []).get(line[0])).push([index, line]); });
    const everyone = [...seen].map(([id, lines]) => ({ player: context.players.get(id), lines, share: lines.length / span, latest: span - 1 - lines.at(-1)[0] })).filter((e) => e.player && e.player.team === teamId);
    const isOut = (e) => injuries?.byPlayer[e.player.id]?.out;
    const minutes = (e) => A.sum(e.lines, ([, line]) => line[S.columns.indexOf(S.minutes)]) / e.lines.length;
    const out = everyone.filter(isOut), ready = everyone.filter((e) => !isOut(e) && (e.latest <= 2 || e.share >= 0.6));
    const field = ready.filter((e) => !e.player.goalie).sort((a, b) => minutes(b) * (0.5 + b.share / 2) * (b.latest ? 0.9 : 1) - minutes(a) * (0.5 + a.share / 2) * (a.latest ? 0.9 : 1));
    let players;
    if (S.id === "nba") {
      const starts = (e) => A.sum(e.lines, ([i, line]) => line[1] * Math.exp((i - span) / 4));
      const five = new Set([...field].sort((a, b) => starts(b) - starts(a)).slice(0, 5));
      const total = A.sum(field.slice(0, 11), minutes), share = total ? A.clamp(240 / total, 0.85, 1.18) : 1;
      players = [...five, ...field.filter((e) => !five.has(e)).slice(0, 6)].map((e) => ({ player: e.player, starting: five.has(e), minutes: minutes(e), share }));
    } else {
      const pick = (kind) => field.filter((e) => S.group(e.player.pos) === kind).slice(0, S.lineupSize[kind]);
      players = [...pick("F"), ...pick("D")].map((e) => ({ player: e.player, minutes: minutes(e), share: 1 }));
    }
    const goalies = ready.filter((e) => e.player.goalie).sort((a, b) => b.player.sum.gtoi - a.player.sum.gtoi).map((e) => e.player);
    const cost = A.sum(out.filter((e) => !e.player.goalie), (e) => A.sum(e.lines, ([, line]) => S.value(rowOf(S.columns, line))) / span);
    return { players, goalies, out, cost: last.length >= 5 ? cost : 0 };
  };

  /* ---------- game forecast ---------- */
  /** game needs home.id, away.id and day. Lineups are optional, and only used for today and later. */
  A.forecast = (context, game, { away, home, awayGoalie, homeGoalie } = {}) => {
    const R = context.ratings, a = context.teams.get(game.away.id), h = context.teams.get(game.home.id);
    if (!a || !h) return null;
    const at = (which, id) => R[which][id] || 0, neutral = false;
    const homeScore = R.mean + at("attack", h.id) + at("defend", a.id), awayScore = R.mean + at("attack", a.id) + at("defend", h.id);
    const played = (team) => team.all.at(-1)?.day === A.shift(game.day, -1);
    const saves = (goalie) => { const p = goalie && context.players.get(goalie); return p?.sum.sa ? (p.sum.sv + context.league.svp * 600) / (p.sum.sa + 600) - context.league.svp : 0; };
    const factors = [
      { name: "Team strength", value: homeScore - awayScore, note: `${a.abbr} rated ${A.signed(R.net(a.id), S.id === "nhl" ? 2 : 1)}, ${h.abbr} ${A.signed(R.net(h.id), S.id === "nhl" ? 2 : 1)} against an average team` },
      { name: S.id === "nhl" ? "Home ice" : "Home court", value: neutral ? 0 : R.home, note: "League average this season" },
      { name: "Rest", value: (M.tired * (played(a) - played(h))) / M.margin, note: [played(a) && `${a.abbr} played yesterday`, played(h) && `${h.abbr} played yesterday`].filter(Boolean).join(", ") || "Neither team played yesterday" },
    ];
    if (M.goalie) factors.push({ name: "Goalies", value: (M.goalie * 28 * (saves(homeGoalie) - saves(awayGoalie))) / M.margin, note: awayGoalie && homeGoalie ? "From save percentage, pulled toward average" : "Starters not known yet" });
    if (away && home) factors.push({ name: "Missing players", value: (M.missing * (away.cost - home.cost)) / M.margin, note: "Players listed as out who have played lately" });
    const margin = A.sum(factors, (f) => f.value), shift = (margin - (homeScore - awayScore)) / 2;
    const homeWin = 1 / (1 + Math.exp(-margin * M.margin));
    return { homeWin, awayWin: 1 - homeWin, homeScore: homeScore + shift, awayScore: awayScore - shift, margin, total: homeScore + awayScore, factors, quality: R.net(a.id) + R.net(h.id), thin: Math.min(a.gp, h.gp) < 8 };
  };
  /** Projections for everyone in a line-up. */
  A.projectTeam = (context, lineup, opponentId) => lineup.players.filter((e) => e.player.sum.gp).map((e) => ({ ...e, projection: S.project(e.player, context, { opponent: context.teams.get(opponentId), share: e.share }) })).sort((a, b) => b.projection.main - a.projection.main);

  /* ---------- during a game ---------- */
  A.secondsLeft = (period, left, type) => (period <= S.periods ? (S.periods - period) * S.periodSeconds + left : S.id === "nhl" && period === 5 && type === 2 ? 0 : left);
  /** Chance that the home team wins from here. `pre` is the forecast's expected margin. */
  A.liveChance = (margin, left, pre = 0, overtime = false) => {
    if (left <= 0) return margin > 0 ? 1 : margin < 0 ? 0 : 0.5;
    const whole = S.periods * S.periodSeconds, share = left / whole;
    if (S.id === "nba") return 1 / (1 + Math.exp((-1.7 * (margin + pre * share)) / (M.spread * Math.sqrt(share) + 0.35)));
    if (overtime) return margin ? (margin > 0 ? 1 : 0) : 0.5 + pre * 0.08;
    const homeRate = Math.max(0.2, M.mean + pre / 2) * share, awayRate = Math.max(0.2, M.mean - pre / 2) * share;
    const odds = (rate) => { const list = [Math.exp(-rate)]; for (let n = 1; n < 12; n++) list.push((list[n - 1] * rate) / n); return list; };
    const h = odds(homeRate), a = odds(awayRate); let win = 0, tie = 0;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const end = margin + i - j; if (end > 0) win += h[i] * a[j]; else if (!end) tie += h[i] * a[j]; }
    return win + tie * (0.5 + pre * 0.08);
  };
  /** 0 to 100: how much a game is worth switching to right now. */
  A.excitement = (game, forecast) => {
    const close = S.id === "nhl" ? 4 : 9;
    if (game.state === "in") {
      const left = A.secondsLeft(game.period, A.toSeconds(game.clock), game.type), done = game.period > S.periods ? 1 : 1 - left / (S.periods * S.periodSeconds), gap = Math.abs(game.home.score - game.away.score);
      return Math.round(A.clamp(100 * Math.exp(-(S.id === "nhl" ? gap ** 1.5 : gap) / (close * (2.2 - 1.5 * done))) * (0.42 + 0.58 * done ** 1.4) + (game.period > S.periods ? 12 : 0), 1, 100));
    }
    if (!forecast) return 0;
    const even = 1 - Math.abs(forecast.homeWin - 0.5) * 2, quality = A.clamp(0.5 + forecast.quality / (S.id === "nhl" ? 1.6 : 22), 0, 1);
    return Math.round(100 * (0.55 * even + 0.45 * quality));
  };

  /** ESPN's plays, in one form for both sports. */
  A.plays = (summary, game) => {
    // ESPN puts the new score on every play from the same second, even ones before the goal, so only a score moves the score.
    // A shootout keeps its own count, which isn't the game's score.
    let before = 0, away = 0, home = 0;
    return (summary.plays || []).map((raw, index) => {
      const period = raw.period?.number || 1, clock = raw.clock?.displayValue || "0:00", long = game.type !== 2 && S.id === "nhl" && period > 3 ? 1200 : period <= S.periods ? S.periodSeconds : S.overtimeSeconds, seconds = A.toSeconds(clock);
      const left = S.clockCountsUp ? Math.max(0, long - seconds) : seconds;
      const elapsed = Math.min(period - 1, S.periods) * S.periodSeconds + Math.max(0, period - 1 - S.periods) * (long === 1200 ? 1200 : S.overtimeSeconds) + long - left;
      before = Math.max(before, elapsed);
      const shootout = S.id === "nhl" && game.type === 2 && period > 4;
      if (raw.scoringPlay && !shootout) { away = raw.awayScore || 0; home = raw.homeScore || 0; }
      return { shootout, index, id: raw.id, raw, period, clock: S.clockCountsUp && !shootout ? `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, "0")}` : clock, left, elapsed: before, text: raw.text || raw.type?.text || "", team: raw.team?.id ? String(raw.team.id) : "", scoring: Boolean(raw.scoringPlay), away, home, x: raw.coordinate?.x, y: raw.coordinate?.y, who: (raw.participants || []).map((p) => String(p.athlete?.id)), wall: raw.wallclock, ...S.readPlay(raw) };
    });
  };
  A.gradeOf = (points) => ["D", "C-", "C", "C+", "B-", "B", "B+", "A-", "A", "A+"][[90, 140, 200, 260, 320, 390, 470, 560, 680].filter((edge) => points >= edge).length];

  /* ---------- standings and the playoffs ---------- */
  A.standings = (context, where) => [...context.teams.values()].filter(where || (() => true)).sort(S.rank);
  A.bracket = (context) => Object.fromEntries(["Eastern", "Western"].map((conference) => {
    const all = A.standings(context, (t) => t.conference === conference);
    if (S.id === "nba") return [conference, { pairs: [[all[0], null, "8 seed"], [all[3], all[4]], [all[2], all[5]], [all[1], null, "7 seed"]], playIn: all.slice(6, 10), seeds: new Map(all.map((t, i) => [t.id, i + 1])), hunt: all.slice(10), cut: all[9], last: all[5] }];
    const divisions = [...new Set(all.map((t) => t.division))].map((d) => all.filter((t) => t.division === d)).sort((x, y) => S.rank(x[0], y[0]));
    const inDivision = new Set(divisions.flatMap((d) => d.slice(0, 3).map((t) => t.id))), wild = all.filter((t) => !inDivision.has(t.id));
    const seeds = new Map(divisions.flatMap((d) => d.slice(0, 3).map((t, i) => [t.id, `${d[0].division[0]}${i + 1}`])).concat(wild.map((t, i) => [t.id, `WC${i + 1}`])));
    return [conference, { pairs: [[divisions[0][0], wild[1]], [divisions[0][1], divisions[0][2]], [divisions[1][0], wild[0]], [divisions[1][1], divisions[1][2]]], seeds, hunt: wild.slice(2), cut: wild[1], last: wild[1] }];
  }));
  /** Chance of winning a best-of-seven with home advantage 2-2-1-1-1. */
  A.seriesChance = (context, high, low, wins = [0, 0]) => {
    const edge = context.ratings.net(high.id) - context.ratings.net(low.id), game = (home) => 1 / (1 + Math.exp(-(edge + home * context.ratings.home) * M.margin));
    const homeGames = [1, 1, -1, -1, 1, -1, 1], from = (a, b) => (a === 4 ? 1 : b === 4 ? 0 : (() => { const p = game(homeGames[a + b]); return p * from(a + 1, b) + (1 - p) * from(a, b + 1); })());
    return from(...wins);
  };
  /** Playoff series played so far, by round. */
  A.series = (context) => {
    const found = new Map();
    for (const g of context.games) {
      if (g[7] !== 3 && g[7] !== 5) continue;
      const key = [g[2], g[3]].sort().join("-") + (g[7] === 5 ? "p" : "");
      if (!found.has(key)) found.set(key, { round: roundOf(g[8], g[7]), conference: /^East/.test(g[8]) ? "Eastern" : /^West/.test(g[8]) ? "Western" : g[7] === 5 ? context.teams.get(g[3])?.conference : "", high: context.teams.get(g[3]), low: context.teams.get(g[2]), wins: { [g[2]]: 0, [g[3]]: 0 }, games: [], first: g[1] });
      const series = found.get(key);
      series.wins[g[4] > g[5] ? g[2] : g[3]]++; series.games.push(g);
    }
    return [...found.values()].sort((a, b) => a.round - b.round || (a.first < b.first ? -1 : 1));
  };
  const roundOf = (note, type) => (type === 5 ? 0 : /1st Round/.test(note) ? 1 : /2nd Round|Semifinal/.test(note) ? 2 : /^(East|West) Final/.test(note) ? 3 : /Final/.test(note) ? 4 : 1);
  A.roundNames = S.id === "nba" ? ["Play-in", "First round", "Conference semifinals", "Conference finals", "NBA Finals"] : ["", "First round", "Second round", "Conference finals", "Stanley Cup Final"];
  /** How the forecast has done on games before a day: used on the Forecasts page. */
  A.modelRecord = (log, before, day, onStep) => {
    const games = log.games.filter((g) => g[1] < day), days = [...new Set(games.map((g) => g[1]))];
    let right = 0, count = 0, home = 0, loss = 0; const bins = Array.from({ length: 5 }, () => ({ n: 0, said: 0, won: 0 }));
    return (async () => {
      for (const [index, when] of days.entries()) {
        const past = games.filter((g) => g[1] < when), R = rate(past, when, before), yesterday = new Set(past.filter((g) => g[1] === A.shift(when, -1)).flatMap((g) => [g[2], g[3]]));
        for (const g of games) if (g[1] === when) {
          const margin = R.home + R.net(g[3]) - R.net(g[2]) + (M.tired * (yesterday.has(g[2]) - yesterday.has(g[3]))) / M.margin, p = 1 / (1 + Math.exp(-margin * M.margin)), won = g[5] > g[4];
          count++; home += won; right += p > 0.5 === won; loss -= Math.log(won ? p : 1 - p);
          const sure = Math.max(p, 1 - p), bin = bins[Math.min(4, Math.floor((sure - 0.5) * 10))]; bin.n++; bin.said += sure; bin.won += p > 0.5 === won;
        }
        if (index % 12 === 0) { onStep?.(index / days.length); await new Promise((go) => setTimeout(go)); }
      }
      return { count, right, home, loss: loss / count, bins };
    })();
  };
})();
