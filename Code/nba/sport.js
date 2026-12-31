// Everything about basketball that the shared engine (../shared/arena) needs to know.
(() => {
  const A = window.Arena;
  const int = (text) => Math.trunc(Number(String(text ?? 0).replace("+", ""))) || 0;
  const split = (text) => { const [made, tried] = String(text || "0-0").split("-"); return [int(made), int(tried)]; };
  /** Normal curve: chance of landing above z. */
  const above = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), tail = 0.3989423 * Math.exp((-z * z) / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? tail : 1 - tail; };
  const isDouble = (r) => [r.pts, r.reb, r.ast, r.stl, r.blk].filter((v) => v >= 10).length;

  A.sport = {
    id: "nba", name: "NBA", path: "basketball/nba", title: "NBA Game Center", ball: "ball",
    periods: 4, periodSeconds: 720, overtimeSeconds: 300, clockCountsUp: false, gamesInSeason: () => 82,
    score: "Basket", scores: "Points", scoreShort: "PTS", feedTitle: "Highlight Feed", decimals: 0,
    periodName: (n) => (n <= 4 ? `Q${n}` : n === 5 ? "OT" : `${n - 4}OT`),
    colors: {
      ATL: ["c8102e", "fdb927"], BOS: ["007a33", "ba9653"], BKN: ["4a4f55", "ffffff"], CHA: ["1d8ca0", "7a5bc0"], CHI: ["ce1141", "ffffff"], CLE: ["860038", "fdbb30"], DAL: ["0064b1", "b8c4ca"],
      DEN: ["1d3f77", "fec524"], DET: ["1d42ba", "c8102e"], GS: ["1d428a", "ffc72c"], HOU: ["ce1141", "c4ced4"], IND: ["1b3f7a", "fdbb30"], LAC: ["1d428a", "c8102e"], LAL: ["552583", "fdb927"],
      MEM: ["5d76a9", "f5b112"], MIA: ["98002e", "f9a01b"], MIL: ["00471b", "eee1c6"], MIN: ["236192", "78be20"], NO: ["1c3f70", "c8a566"], NY: ["006bb6", "f58426"], OKC: ["007ac1", "ef3b24"],
      ORL: ["0077c0", "c4ced4"], PHI: ["006bb6", "ed174c"], PHX: ["5b3a9e", "e56020"], POR: ["e03a3e", "ffffff"], SAC: ["5a2d81", "a9b3ba"], SA: ["5c646b", "c4ced4"], TOR: ["ce1141", "b4975a"],
      UTAH: ["4e2a9e", "79a3dc"], WSH: ["1b3f7a", "e31837"],
    },

    /* ---------- season log columns: must match build_season_log.py ---------- */
    columns: ["id", "st", "min", "pts", "fgm", "fga", "tpm", "tpa", "ftm", "fta", "reb", "oreb", "ast", "to", "stl", "blk", "pf", "pm", "dnk"],
    goalieColumns: [],
    minutes: "min",
    readLines(summary, playoffs, players) {
      const dunks = {}, shots = [], lines = {};
      for (const play of summary.plays || []) {
        const who = play.participants?.[0]?.athlete?.id, kind = play.type?.text || "", x = play.coordinate?.x ?? -1, y = play.coordinate?.y ?? -99;
        if (!play.shootingPlay || !who || kind.includes("Free Throw")) continue;
        if (play.scoringPlay && /dunk/i.test(kind)) dunks[who] = (dunks[who] || 0) + 1;
        if (x >= 0 && x <= 50 && y >= -6 && y <= 90) shots.push([who, x, y, (play.scoringPlay ? 1 : 0) + (play.pointsAttempted === 3 || play.scoreValue === 3 || (play.text || "").includes("three point") ? 2 : 0)]);
      }
      for (const side of summary.boxscore?.players || []) {
        const p = [];
        for (const group of side.statistics) for (const entry of group.athletes) {
          if (entry.didNotPlay || !entry.stats?.length) continue;
          const stat = Object.fromEntries(group.keys.map((k, i) => [k, entry.stats[i]])), who = entry.athlete.id;
          players[who] = [entry.athlete.displayName, entry.athlete.shortName, entry.athlete.position?.abbreviation || "", String(entry.athlete.jersey ?? "")];
          p.push([who, entry.starter ? 1 : 0, int(stat.minutes), int(stat.points), ...split(stat["fieldGoalsMade-fieldGoalsAttempted"]), ...split(stat["threePointFieldGoalsMade-threePointFieldGoalsAttempted"]), ...split(stat["freeThrowsMade-freeThrowsAttempted"]),
            int(stat.rebounds), int(stat.offensiveRebounds), int(stat.assists), int(stat.turnovers), int(stat.steals), int(stat.blocks), int(stat.fouls), int(stat.plusMinus), dunks[who] || 0]);
        }
        lines[side.team.id] = { p: p.filter((r) => r[2] > 0) };
      }
      return { lines, shots };
    },

    /* ---------- players ---------- */
    positions: [["", "All"], ["G", "Guards"], ["F", "Forwards"], ["C", "Centers"]],
    inPosition: (pos, want) => !want || pos.includes(want),
    isGoalie: () => false,
    lineupSize: { S: 5, B: 6 },
    group: (pos, player) => (player?.starting ? "S" : "B"),
    groups: [["S", "Starting five"], ["B", "Bench"]],
    value: (r) => r.pts + 0.4 * r.fgm - 0.7 * r.fga - 0.4 * (r.fta - r.ftm) + 0.7 * r.oreb + 0.3 * (r.reb - r.oreb) + r.stl + 0.7 * r.ast + 0.7 * r.blk - 0.4 * r.pf - r.to,
    skills: [
      ["SCO", "Scoring", (t) => t.pts / t.gp], ["EFF", "Efficiency", (t) => t.pts / (2 * (t.fga + 0.44 * t.fta) || 1)], ["PLY", "Playmaking", (t) => t.ast / t.gp],
      ["REB", "Rebounding", (t) => t.reb / t.gp], ["DEF", "Steals and blocks", (t) => (t.stl + t.blk) / t.gp], ["3PT", "Three-point shooting", (t) => (t.tpm / t.gp) * (0.5 + t.tpm / (t.tpa || 1))],
    ],
    skillFilters: [["", "Any skill"], ["SCO", "Scorer"], ["EFF", "Efficient"], ["PLY", "Playmaker"], ["REB", "Rebounder"], ["DEF", "Stopper"], ["3PT", "Shooter"]],
    stats: {
      gp: ["GP", "Games", (t) => t.gp], ppg: ["PPG", "Points per game", (t) => t.pts / t.gp, 1, { rate: true }], rpg: ["RPG", "Rebounds per game", (t) => t.reb / t.gp, 1, { rate: true }],
      apg: ["APG", "Assists per game", (t) => t.ast / t.gp, 1, { rate: true }], spg: ["SPG", "Steals per game", (t) => t.stl / t.gp, 1, { rate: true }], bpg: ["BPG", "Blocks per game", (t) => t.blk / t.gp, 1, { rate: true }],
      fgp: ["FG%", "Field goal percentage", (t) => (t.fgm / t.fga) * 100, 1, { rate: true, need: (t) => t.fga >= t.gp * 6 }], tpp: ["3P%", "Three-point percentage", (t) => (t.tpm / t.tpa) * 100, 1, { rate: true, need: (t) => t.tpa >= t.gp * 3 }],
      ftp: ["FT%", "Free-throw percentage", (t) => (t.ftm / t.fta) * 100, 1, { rate: true, need: (t) => t.fta >= t.gp * 2 }], ts: ["TS%", "True shooting", (t) => (t.pts / (2 * (t.fga + 0.44 * t.fta))) * 100, 1, { rate: true, need: (t) => t.fga >= t.gp * 7 }],
      tpm: ["3PM", "Threes made", (t) => t.tpm], dnk: ["DUNK", "Dunks", (t) => t.dnk], topg: ["TO", "Turnovers per game", (t) => t.to / t.gp, 1, { rate: true }], pm: ["+/-", "Plus/minus", (t) => t.pm, 0, { signed: true }],
      dd: ["DD", "Double-doubles", (t) => t.dd], td: ["TD", "Triple-doubles", (t) => t.td], mpg: ["MPG", "Minutes per game", (t) => t.min / t.gp, 1, { rate: true }], pts: ["PTS", "Total points", (t) => t.pts],
      b30: ["30+", "Thirty-point games", (t) => t.b30],
    },
    extras: (r) => ({ dd: isDouble(r) >= 2 ? 1 : 0, td: isDouble(r) >= 3 ? 1 : 0, b30: r.pts >= 30 ? 1 : 0 }),
    leaders: [
      ["Scoring leaders", "Points, threes and shooting", ["ppg", "tpm", "ts", "fgp", "tpp", "ftp"]],
      ["Floor leaders", "Boards, assists and defense", ["rpg", "apg", "spg", "bpg", "dd", "pm"]],
      ["Fun leaders", "Dunks, big nights and heavy minutes", ["dnk", "b30", "td", "pts", "mpg", "topg"]],
    ],
    card: ["gp", "ppg", "rpg", "apg", "spg", "bpg", "fgp", "tpp", "ftp", "ts", "tpm", "topg", "mpg"], goalieCard: [],
    spotlight: ["ppg", "rpg", "apg", "ts"], goalieSpotlight: [], row: ["ppg", "rpg", "apg", "ts"],
    trend: [["pts", "Points", (r) => r.pts], ["pra", "Reb + ast", (r) => r.reb + r.ast]], goalieTrend: [],
    boxLine: (r) => [`${r.pts} PTS`, `${r.reb} REB`, `${r.ast} AST`, `${r.fgm}-${r.fga} FG`, r.tpa ? `${r.tpm}-${r.tpa} 3P` : "", r.stl ? `${r.stl} STL` : "", r.blk ? `${r.blk} BLK` : ""].filter(Boolean).map((part) => part.replace(" ", "\u00a0")).join(", "),
    boxColumns: [["PTS", (r) => r.pts], ["REB", (r) => r.reb], ["AST", (r) => r.ast], ["FG", (r) => `${r.fgm}-${r.fga}`], ["3P", (r) => `${r.tpm}-${r.tpa}`], ["+/-", (r) => A.signed(r.pm)], ["MIN", (r) => r.min]],
    stars: (r) => A.sport.value(r) / 9,
    targets: [["pts", "Points", (r) => r.pts], ["reb", "Rebounds", (r) => r.reb], ["ast", "Assists", (r) => r.ast], ["tpm", "Threes", (r) => r.tpm], ["pra", "Pts + reb + ast", (r) => r.pts + r.reb + r.ast], ["stl", "Steals", (r) => r.stl], ["blk", "Blocks", (r) => r.blk]],

    /* ---------- teams ---------- */
    teamStats: (() => {
      const trips = (t) => (t.own.fga + 0.44 * t.own.fta - t.own.oreb + t.own.to + t.opp.fga + 0.44 * t.opp.fta - t.opp.oreb + t.opp.to) / 2;
      return [
        ["PCT", "Win percentage", (t) => t.w / t.gp, 3, { dot: true }], ["L10", "Last ten", (t) => t.l10], ["DIFF", "Point difference per game", (t) => (t.gf - t.ga) / t.gp, 1, { signed: true }],
        ["PPG", "Points per game", (t) => t.gf / t.gp, 1], ["OPP", "Points allowed per game", (t) => t.ga / t.gp, 1, { low: true }], ["ORTG", "Points per 100 possessions", (t) => (t.own.pts / trips(t)) * 100, 1], ["DRTG", "Points allowed per 100 possessions", (t) => (t.opp.pts / trips(t)) * 100, 1, { low: true }],
        ["PACE", "Possessions per game", (t) => trips(t) / t.gp, 1], ["TS%", "True shooting", (t) => (t.own.pts / (2 * (t.own.fga + 0.44 * t.own.fta))) * 100, 1], ["3P%", "Three-point percentage", (t) => (t.own.tpm / t.own.tpa) * 100, 1], ["3PM", "Threes per game", (t) => t.own.tpm / t.gp, 1],
        ["REB", "Rebounds per game", (t) => t.own.reb / t.gp, 1], ["AST", "Assists per game", (t) => t.own.ast / t.gp, 1], ["TO", "Turnovers per game", (t) => t.own.to / t.gp, 1, { low: true }], ["DUNK", "Dunks per game", (t) => t.own.dnk / t.gp, 1],
      ];
    })(),
    compare: ["ORTG", "DRTG", "PACE", "TS%", "3P%", "3PM", "REB", "AST", "TO"],
    record: (t) => `${t.w}-${t.l}`,
    points: (t) => t.w / Math.max(1, t.gp),
    rank: (a, b) => b.w / Math.max(1, b.gp) - a.w / Math.max(1, a.gp) || b.w - a.w || b.gf - b.ga - (a.gf - a.ga),
    liveTeam: [["FG%", "fieldGoalPct"], ["3P", "threePointFieldGoalsMade-threePointFieldGoalsAttempted"], ["FT", "freeThrowsMade-freeThrowsAttempted"], ["REB", "totalRebounds"], ["AST", "assists"], ["TO", "totalTurnovers"], ["PAINT", "pointsInPaint"], ["FAST BREAK", "fastBreakPoints"]],

    /* ---------- forecast: weights from build notes in shared/arena/README.md ---------- */
    model: { mean: 114, home: 2.2, homeGames: 200, halfLife: 80, ridge: 5, shots: 0, carry: 0.7, margin: 0.12, tired: 0.1, missing: 0.02, goalie: 0, spread: 14.6, unit: "points" },
    project(player, context, { opponent, share = 1 }) {
      const mine = player.weights(25), t = player.sum, minutes = Math.min(40, mine.rate("min", 20, 1) * share);
      const per = (key, rate) => (t[key] + rate * 150) / (t.min + 150), soft = opponent ? 1 + ((opponent.ga + 114 * 8) / (opponent.gp + 8) / 114 - 1) * 0.7 : 1;
      const points = minutes * per("pts", 0.46) * soft + 0.4, boards = minutes * per("reb", 0.18), dimes = minutes * per("ast", 0.11), threes = minutes * per("tpm", 0.055);
      const wide = Math.min(8.2, 4.2 + 0.17 * points), over = (n) => above((n - 0.5 - points) / wide), habit = (t.dd + 0.3) / (t.gp + 5);
      const average = t.pts / t.gp, form = above((9.5 - boards) / (1.5 + boards * 0.3)), help = above((9.5 - dimes) / (1.4 + dimes * 0.32));
      const double = Math.min(0.95, 0.5 * habit + 0.5 * over(10) * (form + help - form * help));
      return { main: points, lines: [["PTS", points, 1], ["REB", boards, 1], ["AST", dimes, 1], ["3PM", threes, 1]], chances: { p30: over(30), p20: over(20), double, under: 1 - over(Math.ceil(average)) } };
    },
    projectionLabels: [["p20", "20+"], ["p30", "30+"], ["double", "Double-double"]],

    /* ---------- plays ---------- */
    readPlay(play) {
      const kind = (play.type?.text || "").replace("\n", " "), free = kind.includes("Free Throw"), shot = Boolean(play.shootingPlay) && !free;
      const three = shot && (play.pointsAttempted === 3 || play.scoreValue === 3);
      return { kind, shot, free, three, result: (play.scoringPlay ? 1 : 0) + (three ? 2 : 0), style: play.scoringPlay ? "goal" : shot ? "shot" : /foul/i.test(kind) ? "penalty" : /turnover|steal|traveling/i.test(kind) ? "hit" : "" };
    },
    toSurface: (play, game) => (play.team === game.home.id ? { x: 94 - 5.25 - play.y, y: play.x } : { x: 5.25 + play.y, y: 50 - play.x }),
    onSurface: (play) => play.x >= 0 && play.x <= 50 && play.y >= -6 && play.y <= 88,
    surface: `<svg viewBox="-2 -2 98 54" class="surface court" role="img" aria-label="Court">
      <defs><pattern id="planks" width="94" height="4" patternUnits="userSpaceOnUse"><rect width="94" height="4" class="wood"/><path class="grain" d="M0 0H94M0 2H94M13 0V2M41 2V4M66 0V2M85 2V4"/></pattern></defs>
      <rect width="94" height="50" fill="url(#planks)"/><path class="paint" d="M0 17H19V33H0zM94 17H75V33H94z"/>
      <path class="chalk" d="M47 0V50M41 25a6 6 0 1012 0 6 6 0 10-12 0M0 17H19V33H0M94 17H75V33H94M19 19a6 6 0 010 12M75 19a6 6 0 000 12M0 3H14A23.750 23.750 0 0114 47H0M94 3H80A23.750 23.750 0 0080 47H94M4 22v6M90 22v6"/>
      <circle class="rim" cx="5.250" cy="25" r=".9"/><circle class="rim" cx="88.750" cy="25" r=".9"/><rect class="boards" width="94" height="50"/><g class="marks"></g></svg>`,
    ends: "The away team shoots at the left basket, the home team at the right.",
    half: { box: "-1 -1 52 45", draw: `<rect class="wood" width="50" height="47"/><path class="paint" d="M17 0V19H33V0z"/><path class="chalk" d="M17 0V19H33V0M19 19a6 6 0 0012 0M3 0V14A23.750 23.750 0 0047 14V0M22 4h6"/><circle class="rim" cx="25" cy="5.250" r=".9"/><rect class="boards" width="50" height="47"/>`,
      at: ([, x, y]) => (y > 40 ? null : { x, y: y + 5.25 }) },
    zones: [["At the rim", ([, x, y]) => Math.hypot(x - 25, y) <= 4], ["Paint and midrange", ([, , , how]) => how < 2], ["Corner three", ([, , y]) => y <= 8.75], ["Above the break", () => true]],
    zoneLine: (shots) => { const made = shots.filter((s) => s[3] % 2).length; return `${made}-${shots.length}${shots.length ? `, ${((made / shots.length) * 100).toFixed(0)}%` : ""}`; },
    made: (result) => result % 2 === 1,

    /* ---------- the feed: see ../shared/arena/moments.js ---------- */
    feedKinds: [["", "Everything"], ["buzzer", "Buzzer beaters"], ["triple", "Triple-doubles"], ["big", "Big games"], ["clutch", "Clutch"], ["deep", "From the logo"]],
    horn: [[330, 0, 0.55], [415, 0.01, 0.55]],

    /* ---------- the lab ---------- */
    lab: {
      name: "Bucket Lab", href: "bucket-lab.html", question: "Who goes off<br>tonight?", lede: "Every likely rotation player for the day, ranked by projected points. Pick one to see how they did.",
      big: "p30", bigMoment: "Heat check!", bigCount: "30+ calls hit", unit: "players",
      calls: [
        ["p30", "30+", "Thirty points or more", (r) => r.pts >= 30], ["double", "DD", "Double-double", (r) => isDouble(r) >= 2],
        ["p20", "20+", "Twenty points or more", (r) => r.pts >= 20], ["under", "Cold", "Under the season average", (r, average) => r.pts < average],
      ],
      average: (player) => player.sum.pts / player.sum.gp,
      levels: [[0, "Two-way deal"], [25, "Sixth man"], [75, "Starter"], [150, "All-Star"], [300, "All-NBA"], [500, "MVP"], [800, "Hall of Famer"]],
      top: ["ppg", "ts", "mpg"], season: ["gp", "ppg", "rpg", "apg", "fgp", "tpp", "ts", "mpg"], form: [["PTS", (r) => r.pts], ["REB", (r) => r.reb], ["AST", (r) => r.ast]],
      against: (context, opponent) => { const at = (key) => A.teamStat(opponent, key); return [["OPP", at("OPP")], ["DRTG", at("DRTG")], ["PACE", at("PACE")], ["REB", at("REB")]]; },
      result: (r) => `${r.pts} PTS, ${r.reb} REB, ${r.ast} AST`,
    },
    postseason: "nba",
  };
})();
