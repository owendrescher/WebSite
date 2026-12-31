// Everything about hockey that the shared engine (../shared/arena) needs to know.
(() => {
  const A = window.Arena;
  const int = (text) => Math.trunc(Number(String(text ?? 0).replace("+", ""))) || 0;

  /** Chance that an unblocked shot from here goes in. Fitted to 172,460 shots from 2025-26 and 2026-27. The net is at (89, 0). */
  const shotChance = (x, y) => {
    const away = Math.hypot(89 - x, y), angle = Math.atan2(Math.abs(y), Math.max(89 - x, 0.1)) * 57.296;
    return away > 70 ? 0.01 : 1 / (1 + Math.exp(1.0363 + 0.0402 * away + 0.01326 * angle));
  };

  A.sport = {
    id: "nhl", name: "NHL", path: "hockey/nhl", title: "NHL Game Center", ball: "puck",
    periods: 3, periodSeconds: 1200, overtimeSeconds: 300, clockCountsUp: true, gamesInSeason: (season) => (season >= 2027 ? 84 : 82),
    score: "Goal", scores: "Goals", scoreShort: "G", feedTitle: "Goal Feed", decimals: 1,
    periodName: (n, type) => (n <= 3 ? A.ordinal(n) : type !== 2 ? (n === 4 ? "OT" : `${n - 3}OT`) : n === 4 ? "OT" : "SO"),
    colors: {
      ANA: ["fc4c02", "b9975b"], BOS: ["fcb514", "231f20"], BUF: ["1e4fa3", "ffb81c"], CGY: ["d2001c", "faaf19"], CAR: ["ce1126", "a4a9ad"], CHI: ["cf0a2c", "ff671b"],
      COL: ["6f263d", "4b93d1"], CBJ: ["12408a", "ce1126"], DAL: ["00804f", "a2aaad"], DET: ["ce1126", "ffffff"], EDM: ["0b3b8c", "ff4c00"], FLA: ["c8102e", "b9975b"],
      LA: ["6d747b", "d7dce0"], MIN: ["17563f", "ddcba4"], MTL: ["af1e2d", "3f74c9"], NSH: ["ffb81c", "3b5ba5"], NJ: ["ce1126", "ffffff"], NYI: ["00539b", "f47d30"],
      NYR: ["0038a8", "ce1126"], OTT: ["c52032", "c2912c"], PHI: ["f74902", "ffffff"], PIT: ["fcb514", "cfc493"], SJ: ["00798a", "ea7200"], SEA: ["0b6a7a", "99d9d9"],
      STL: ["0b4ea2", "fcb514"], TB: ["0f4da2", "ffffff"], TOR: ["1351a5", "ffffff"], UTA: ["3f7fae", "8fd0f0"], VAN: ["00508f", "2fa36b"], VGK: ["b4975a", "5f6e77"],
      WSH: ["c8102e", "5b83c9"], WPG: ["12407c", "ac162c"],
    },

    /* ---------- season log columns: must match build_season_log.py ---------- */
    columns: ["id", "g", "a", "s", "pm", "toi", "pptoi", "hit", "blk", "tk", "gv", "fow", "fol", "pim", "ppg", "ppa"],
    goalieColumns: ["id", "sv", "sa", "ga", "gtoi"],
    minutes: "toi",
    readLines(summary, playoffs, players) {
      const power = {}, found = [], sides = {}, lines = {};
      for (const play of summary.plays || []) {
        const period = play.period?.number, team = play.team?.id, kind = play.type?.text, x = play.coordinate?.x ?? 999, y = play.coordinate?.y, people = play.participants || [];
        if ((period > 4 && !playoffs) || !team || !["Goal", "Shot", "Missed"].includes(kind) || Math.abs(x) > 100 || !people.length) continue;
        if (kind === "Goal" && play.strength?.text === "Power Play") for (const one of people) {
          if (["scorer", "assister"].includes(one.type)) (power[one.athlete.id] ||= [0, 0])[one.type === "scorer" ? 0 : 1]++;
        }
        found.push([people[0].athlete.id, `${team}/${period}`, x, y, { Goal: 1, Shot: 0, Missed: 2 }[kind]]);
        sides[`${team}/${period}`] = (sides[`${team}/${period}`] || 0) + (x > 0 ? 1 : -1);
      }
      const shots = found.map(([who, key, x, y, how]) => (sides[key] >= 0 ? [who, x, y, how] : [who, -x, -y, how]));
      for (const side of summary.boxscore?.players || []) {
        const p = [], g = [];
        for (const group of side.statistics) for (const entry of group.athletes) {
          if (!entry.stats?.length) continue;
          const stat = Object.fromEntries(group.keys.map((k, i) => [k, entry.stats[i]])), who = entry.athlete.id;
          players[who] = [entry.athlete.displayName, entry.athlete.shortName, entry.athlete.position?.abbreviation || "", String(entry.athlete.jersey ?? "")];
          if (group.name === "goalies") g.push([who, int(stat.saves), int(stat.shotsAgainst), int(stat.goalsAgainst), A.toSeconds(stat.timeOnIce)]);
          else p.push([who, int(stat.goals), int(stat.assists), int(stat.shotsTotal), int(stat.plusMinus), A.toSeconds(stat.timeOnIce), A.toSeconds(stat.powerPlayTimeOnIce),
            int(stat.hits), int(stat.blockedShots), int(stat.takeaways), int(stat.giveaways), int(stat.faceoffsWon), int(stat.faceoffsLost), int(stat.penaltyMinutes), ...(power[who] || [0, 0])]);
        }
        lines[side.team.id] = { p: p.filter((r) => r[5] > 0), g: g.filter((r) => r[4] > 0) };
      }
      for (const side of summary.boxscore?.teams || []) {
        const stat = Object.fromEntries((side.statistics || []).map((s) => [s.name, s.displayValue]));
        (lines[side.team.id] ||= { p: [], g: [] }).t = [int(stat.powerPlayGoals), int(stat.powerPlayOpportunities)];
      }
      return { lines, shots };
    },

    /* ---------- players ---------- */
    positions: [["", "All"], ["F", "Forwards"], ["C", "C"], ["LW", "LW"], ["RW", "RW"], ["D", "D"], ["G", "Goalies"]],
    inPosition: (pos, want) => !want || pos === want || (want === "F" && ["C", "LW", "RW", "F"].includes(pos)),
    isGoalie: (player) => player.pos === "G",
    lineupSize: { F: 12, D: 6 },
    group: (pos) => (pos === "D" ? "D" : "F"),
    groups: [["F", "Forwards"], ["D", "Defense"]],
    /** One game's worth, for ratings and for judging how much a missing player costs. */
    value: (r) => r.g * 0.75 + r.a * 0.55 + r.s * 0.075 + r.blk * 0.04,
    skills: [
      ["SCO", "Scoring", (t) => t.g / t.gp], ["PLY", "Playmaking", (t) => t.a / t.gp], ["SHT", "Shot volume", (t) => t.s / t.gp],
      ["DEF", "Defending", (t) => (t.blk + t.tk + t.hit * 0.3) / t.gp], ["PP", "Power play", (t) => (t.ppg + t.ppa) / t.gp],
    ],
    skillFilters: [["", "Any skill"], ["SCO", "Scorer"], ["PLY", "Playmaker"], ["SHT", "Volume shooter"], ["DEF", "Defender"], ["PP", "Power-play threat"], ["GOL", "Quality goalie"]],
    /** key, label, name, value from season totals, digits, options */
    stats: {
      gp: ["GP", "Games", (t) => t.gp], g: ["G", "Goals", (t) => t.g], a: ["A", "Assists", (t) => t.a], p: ["PTS", "Points", (t) => t.g + t.a],
      ppgame: ["P/GP", "Points per game", (t) => (t.g + t.a) / t.gp, 2, { rate: true }], s: ["SOG", "Shots on goal", (t) => t.s],
      sgame: ["S/GP", "Shots per game", (t) => t.s / t.gp, 1, { rate: true }], shp: ["S%", "Shooting percentage", (t) => (t.g / t.s) * 100, 1, { rate: true, need: (t) => t.s >= t.gp * 1.5 }],
      pm: ["+/-", "Plus/minus", (t) => t.pm, 0, { signed: true }], ppp: ["PPP", "Power-play points", (t) => t.ppg + t.ppa], ppg: ["PPG", "Power-play goals", (t) => t.ppg],
      hit: ["HIT", "Hits", (t) => t.hit], blk: ["BLK", "Blocked shots", (t) => t.blk], tk: ["TK", "Takeaways", (t) => t.tk], pim: ["PIM", "Penalty minutes", (t) => t.pim],
      fo: ["FO%", "Faceoffs won", (t) => (t.fow / (t.fow + t.fol)) * 100, 1, { rate: true, need: (t) => t.fow + t.fol >= t.gp * 5 }],
      toi: ["TOI", "Ice time per game", (t) => t.toi / t.gp, 0, { time: true, rate: true }],
      w: ["W", "Wins", (t) => t.w, 0, { goalie: true }], svp: ["SV%", "Save percentage", (t) => t.sv / t.sa, 3, { goalie: true, rate: true }],
      gaa: ["GAA", "Goals against average", (t) => (t.ga * 3600) / t.gtoi, 2, { goalie: true, rate: true, low: true }],
      so: ["SO", "Shutouts", (t) => t.so, 0, { goalie: true }], sv: ["SV", "Saves", (t) => t.sv, 0, { goalie: true }],
      gsa: ["GSAA", "Goals saved above average", (t, lg) => t.sv - t.sa * lg.svp, 1, { goalie: true, signed: true }],
    },
    leaders: [
      ["Scoring leaders", "Goals, assists and points", ["g", "a", "p", "ppgame", "s", "shp"]],
      ["Goaltending leaders", "Wins, save percentage and goals against", ["w", "svp", "gaa", "gsa", "so", "sv"]],
      ["Two-way leaders", "Power play, hits, blocks and faceoffs", ["ppp", "pm", "hit", "blk", "tk", "fo"]],
    ],
    card: ["gp", "g", "a", "p", "s", "shp", "pm", "ppp", "hit", "blk", "fo", "toi"], goalieCard: ["gp", "w", "svp", "gaa", "gsa", "so", "sv"],
    spotlight: ["g", "a", "p", "pm"], goalieSpotlight: ["w", "svp", "gaa"], row: ["g", "a", "p", "s"],
    trend: [["p", "Points", (r) => r.g + r.a], ["s", "Shots", (r) => r.s]], goalieTrend: [["sv", "Saves", (r) => r.sv], ["ga", "Goals against", (r) => r.ga]],
    boxLine: (r) => (r.sa !== undefined ? `${r.sv}/${r.sa} saves, ${r.ga} GA` : [`${r.g} G`, `${r.a} A`, `${r.s} SOG`, r.pm ? `${A.signed(r.pm)}` : "", r.hit ? `${r.hit} HIT` : "", r.blk ? `${r.blk} BLK` : ""].filter(Boolean).map((part) => part.replace(" ", "\u00a0")).join(", ")),
    boxColumns: [["G", (r) => r.g], ["A", (r) => r.a], ["SOG", (r) => r.s], ["+/-", (r) => A.signed(r.pm)], ["HIT", (r) => r.hit], ["BLK", (r) => r.blk], ["TOI", (r) => A.mmss(r.toi)]],
    stars: (r) => (r.sa !== undefined ? (r.sa >= 15 ? (r.sv / r.sa - 0.89) * 28 : 0) : r.g * 1.6 + r.a + r.s * 0.08 + r.pm * 0.2),
    targets: [["g", "Goals", (r) => r.g], ["p", "Points", (r) => r.g + r.a], ["a", "Assists", (r) => r.a], ["s", "Shots", (r) => r.s], ["hit", "Hits", (r) => r.hit], ["blk", "Blocks", (r) => r.blk], ["sv", "Saves", (r) => r.sv]],

    /* ---------- teams ---------- */
    teamStats: [
      ["PTS", "Points", (t) => t.pts], ["P%", "Points percentage", (t) => t.pts / (t.gp * 2), 3, { dot: true }], ["RW", "Regulation wins", (t) => t.rw], ["L10", "Last ten", (t) => t.l10],
      ["DIFF", "Goal difference", (t) => t.gf - t.ga, 0, { signed: true }], ["GF/G", "Goals per game", (t) => t.gf / t.gp, 2], ["GA/G", "Goals allowed per game", (t) => t.ga / t.gp, 2, { low: true }],
      ["PP%", "Power play", (t) => (t.ppg / t.ppo) * 100, 1], ["PK%", "Penalty kill", (t) => 100 - (t.xppg / t.xppo) * 100, 1], ["S/G", "Shots per game", (t) => t.own.s / t.gp, 1], ["SA/G", "Shots allowed per game", (t) => t.opp.s / t.gp, 1, { low: true }],
      ["S%", "Shooting percentage", (t) => (t.own.g / t.own.s) * 100, 1], ["SV%", "Save percentage", (t) => t.own.sv / t.own.sa, 3, { dot: true }], ["FO%", "Faceoffs won", (t) => (t.own.fow / (t.own.fow + t.own.fol)) * 100, 1], ["HIT/G", "Hits per game", (t) => t.own.hit / t.gp, 1],
    ],
    compare: ["GF/G", "GA/G", "PP%", "PK%", "S/G", "SA/G", "S%", "SV%", "FO%"],
    record: (t) => `${t.w}-${t.l}-${t.otl}`,
    points: (t) => t.pts,
    rank: (a, b) => b.pts - a.pts || a.gp - b.gp || b.rw - a.rw || b.gf - b.ga - (a.gf - a.ga),
    liveTeam: [["SOG", "shotsTotal"], ["PP", (s) => (s.powerPlayOpportunities ? `${s.powerPlayGoals}/${s.powerPlayOpportunities}` : "--")], ["FO%", "faceoffPercent"], ["HIT", "hits"], ["BLK", "blockedShots"], ["GV", "giveaways"], ["TK", "takeaways"], ["PIM", "penaltyMinutes"]],

    /* ---------- forecast: weights from build notes in shared/arena/README.md ---------- */
    model: { mean: 3.05, home: 0.2, homeGames: 200, halfLife: 80, ridge: 8, shots: 0.7, carry: 0.7, margin: 0.8233, tired: 0.1854, missing: 0.0697, goalie: 0.0776, spread: 2.53, unit: "goals" },
    project(player, context, { opponent }) {
      const mine = player.weights(25), prior = 3;
      const shots = mine.rate("s", 1.6, prior), points = mine.rate((r) => r.g + r.a, 0.45, prior);
      const finish = (player.sum.g + 0.095 * 60) / (player.sum.s + 60), softness = opponent ? (opponent.ga + 3.05 * 15) / (opponent.gp + 15) / 3.05 : 1;
      const goals = shots * finish * softness, none = Math.exp(-shots);
      return { main: goals, lines: [["G", goals, 2], ["PTS", points, 2], ["SOG", shots, 1]], chances: { goal: 1 - Math.exp(-goals), point: 1 - Math.exp(-points), blank: Math.exp(-points), shots3: 1 - none * (1 + shots + shots * shots / 2) } };
    },
    projectionLabels: [["goal", "Goal"], ["point", "Point"], ["shots3", "3+ shots"]],

    /* ---------- plays ---------- */
    shotChance,
    readPlay(play) {
      const kind = play.type?.text || "", ends = { Goal: 1, Shot: 0, Missed: 2, Blocked: 3 };
      return { kind, shot: kind in ends, result: ends[kind], style: kind === "Goal" ? "goal" : kind === "Hit" ? "hit" : /Shot|Missed|Blocked/.test(kind) ? "shot" : play.strength && /minutes|Penalty|penalty/.test(play.text) ? "penalty" : "" };
    },
    toSurface: (play) => ({ x: play.x + 100, y: 42.5 - play.y }),
    onSurface: (play) => Number.isFinite(play.x) && Math.abs(play.x) <= 100 && Math.abs(play.y) <= 43,
    surface: `<svg viewBox="-2 -2 204 89" class="surface rink" role="img" aria-label="Rink">
      <defs><clipPath id="boards"><rect width="200" height="85" rx="28"/></clipPath></defs>
      <rect class="ice" width="200" height="85" rx="28"/>
      <g clip-path="url(#boards)"><path class="line blue" d="M75 0V85M125 0V85"/><path class="line red" d="M100 0V85"/><path class="line thin red" d="M11 0V85M189 0V85"/>
        <circle class="ring blue" cx="100" cy="42.500" r="15"/><circle class="dot blue" cx="100" cy="42.500" r="1"/>
        <circle class="ring red" cx="31" cy="20.500" r="15"/><circle class="ring red" cx="31" cy="64.500" r="15"/><circle class="ring red" cx="169" cy="20.500" r="15"/><circle class="ring red" cx="169" cy="64.500" r="15"/>
        <path class="dot red" d="M30 20.500a1 1 0 102 0 1 1 0 10-2 0M30 64.500a1 1 0 102 0 1 1 0 10-2 0M168 20.500a1 1 0 102 0 1 1 0 10-2 0M168 64.500a1 1 0 102 0 1 1 0 10-2 0M79 20.500a1 1 0 102 0 1 1 0 10-2 0M79 64.500a1 1 0 102 0 1 1 0 10-2 0M119 20.500a1 1 0 102 0 1 1 0 10-2 0M119 64.500a1 1 0 102 0 1 1 0 10-2 0"/>
        <path class="crease" d="M11 38.500h4.500a6 6 0 010 8H11zM189 38.500h-4.500a6 6 0 000 8H189z"/><path class="net" d="M11 39.500H7.500v6H11M189 39.500h3.500v6H189"/></g>
      <rect class="boards" width="200" height="85" rx="28"/><g class="marks"></g></svg>`,
    ends: "Teams change ends every period, so shots appear where they were taken.",
    /** The half used for a player's shot chart, with the net at the top. */
    half: { box: "-2 -2 89 82", draw: `<rect class="ice" x="0" y="0" width="85" height="100" rx="26"/><path class="line blue" d="M0 75H85"/><path class="line thin red" d="M2 11H83"/><circle class="ring red" cx="20.500" cy="31" r="15"/><circle class="ring red" cx="64.500" cy="31" r="15"/><path class="crease" d="M38.500 11v4.500a6 6 0 008 0V11z"/><path class="net" d="M39.500 11V7.500h6V11"/><rect class="boards" x="0" y="0" width="85" height="100" rx="26"/>`,
      at: ([, x, y]) => (x < 24 ? null : { x: 42.5 + y, y: 100 - x }) },
    zones: [["Slot", ([, x, y]) => Math.hypot(89 - x, y) <= 25 && Math.abs(y) <= 15], ["Circles", ([, x, y]) => Math.hypot(89 - x, y) <= 40], ["Point", ([, x]) => x >= 25], ["Other", () => true]],
    zoneLine: (shots) => { const on = shots.filter((s) => s[3] < 2).length, in_ = shots.filter((s) => s[3] === 1).length; return `${in_} G on ${on} SOG${on ? `, ${((in_ / on) * 100).toFixed(1)}%` : ""}`; },
    made: (result) => result === 1,

    /* ---------- the feed: see ../shared/arena/moments.js ---------- */
    feedKinds: [["", "Everything"], ["big", "Big nights"], ["clutch", "Clutch"], ["pp", "Power play"], ["goalie", "Goalies"], ["fight", "Fights"]],
    horn: [[196, 0, 1.15], [247, 0.02, 1.15], [294, 0.04, 1.15]],

    /* ---------- the lab ---------- */
    lab: {
      name: "Goal Lab", href: "goal-lab.html", question: "Who scores<br>tonight?", lede: "Every likely skater for the day, ranked by the model's chance of a goal. Pick one to see how they did.",
      big: "goal", bigMoment: "He shoots, he scores!", bigCount: "Goal calls hit", unit: "skaters",
      calls: [
        ["goal", "G", "Scores a goal", (r) => r.g > 0], ["point", "PT", "Any goal or assist", (r) => r.g + r.a > 0],
        ["shots3", "3+", "Three or more shots on goal", (r) => r.s >= 3], ["blank", "0", "No points", (r) => r.g + r.a === 0],
      ],
      levels: [[0, "Rookie"], [25, "Fourth liner"], [75, "Top six"], [150, "All-Star"], [300, "Rocket Richard"], [500, "Hart Trophy"], [800, "Hall of Famer"]],
      top: ["g", "sgame", "shp"], season: ["gp", "g", "a", "s", "shp", "ppg", "toi"], form: [["G", (r) => r.g], ["A", (r) => r.a], ["SOG", (r) => r.s]],
      against: (context, opponent, goalie) => [["GA/G", (opponent.ga / opponent.gp).toFixed(2)], ["SA/G", (opponent.opp.s / opponent.gp).toFixed(1)], ["PK", `${(100 - (opponent.xppg / Math.max(1, opponent.xppo)) * 100).toFixed(0)}%`], ...(goalie ? [["SV%", A.dec(goalie.sum.sv / goalie.sum.sa)], ["GAA", ((goalie.sum.ga * 3600) / goalie.sum.gtoi).toFixed(2)]] : [])],
      result: (r) => `${r.g} G, ${r.a} A, ${r.s} SOG`,
    },
    postseason: "nhl",
  };
})();
