// Emoji beside a player's name. Each is [emoji, short name, reason], and the reason always gives the numbers behind it.
(() => {
  const A = window.Arena, S = A.sport, nhl = S.id === "nhl";
  const add = (rows, read) => rows.reduce((total, g) => total + read(g.row), 0);
  const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

  /** What every emoji means, for the help page and the key under the line-ups. */
  A.badgeKey = nhl ? [
    ["🔥", "Hot", "last five games well above their own season level. Goalies get one for each strong start in a row, up to three"],
    ["❄️", "Cold", "last five games well below their own season level. Goalies get one for each poor start in a row, up to three"],
    ["🚨", "Goal streak", "four or more goals in the last five games"],
    ["🎩", "Hat trick", "a hat trick in the last five games"],
    ["🍎", "Setting them up", "five or more assists in the last five games"],
    ["🎯", "Shooting a lot", "twenty or more shots on goal in the last five games"],
    ["🐍", "Snakebit", "fifteen or more shots in the last five games and no goals"],
    ["⚡", "Power play", "three or more power-play points in the last five games"],
    ["💪", "Physical", "eighteen or more hits in the last five games"],
    ["🧱", "Wall", "skaters: twelve or more blocks in the last five games. Goalies: .930 or better over the last five starts"],
    ["🥊", "Penalty box", "twelve or more penalty minutes in the last five games"],
    ["🚪", "Shutout", "a shutout in the last five starts"],
    ["🧀", "Leaky", "a goalie allowing 3.75 or more per 60 minutes over the last five starts"],
  ] : [
    ["🔥", "Hot", "last five games well above their own season level. Two when it is far above"],
    ["❄️", "Cold", "last five games well below their own season level. Two when it is far below"],
    ["🧨", "Scoring burst", "two or more 30-point games in the last five"],
    ["🎯", "Sharpshooter", "45% or better from three in the last five games, on four or more tries a game"],
    ["🧱", "Bricks", "25% or worse from three in the last five games, on five or more tries a game"],
    ["👑", "Triple-double", "a triple-double in the last five games"],
    ["🪄", "Playmaker", "nine or more assists a game over the last five"],
    ["🧹", "Cleaning the glass", "eleven or more rebounds a game over the last five"],
    ["🔒", "Lockdown", "three or more steals and blocks a game over the last five"],
    ["🔨", "Dunking", "ten or more dunks in the last five games"],
    ["🧈", "Butterfingers", "four or more turnovers a game over the last five"],
  ];
  A.badgeKey.push(["👍", "Likes this opponent", "well above their season level against this team, in two or more games"], ["👎", "Struggles with this opponent", "well below their season level against this team, in two or more games"],
    ["⭐", "Best chance", nhl ? "the best chance of a goal in this game, by the model" : "the most projected points in this game, by the model"], ["😴", "Short rest", nhl ? "a goalie who also played yesterday" : "played 34 or more minutes yesterday"], ["🩹", "Just back", "missed four or more team games and has played at most two since"]);

  const strong = (r) => r.sa >= 15 && r.sv / r.sa >= 0.917, poor = (r) => r.sa >= 10 && r.sv / r.sa < 0.885;
  const inARow = (games, test) => { let n = 0; for (let i = games.length - 1; i >= 0 && test(games[i].row); i--) n++; return n; };

  /**
   * p: the player as of that morning. at: { context, opponent, day, star }.
   * Everything here comes from games before the one being looked at.
   */
  A.badges = (p, at = {}) => {
    if (!p?.games.length) return [];
    const found = [], put = (...one) => found.push(one), games = p.games, last = games.slice(-5), n = last.length, average = (list) => add(list, S.value) / list.length;
    const line = (list) => { const t = A.totals(list); return S.row.slice(0, 3).map((k) => `${A.stat(k, t, at.context)} ${S.stats[k][0]}`).join(", "); };
    if (p.goalie) {
      const starts = games.filter((g) => g.row.gtoi >= 1200), five = starts.slice(-5), sv = add(five, (r) => r.sv), sa = add(five, (r) => r.sa), ga = add(five, (r) => r.ga), time = add(five, (r) => r.gtoi), good = Math.min(3, inARow(starts, strong)), bad = Math.min(3, inARow(starts, poor));
      if (good) put("🔥".repeat(good), "Hot", `${count(inARow(starts, strong), "strong start")} in a row, each .917 or better`);
      if (bad) put("❄️".repeat(bad), "Cold", `${count(inARow(starts, poor), "poor start")} in a row, each under .885`);
      if (five.length >= 4 && sv / sa >= 0.93) put("🧱", "Wall", `${sv} saves on ${sa} shots (${A.dec(sv / sa)}) over the last ${five.length} starts`);
      if (five.length >= 4 && (ga * 3600) / time >= 3.75) put("🧀", "Leaky", `${ga} goals allowed over the last ${five.length} starts, ${((ga * 3600) / time).toFixed(2)} per 60 minutes`);
      const zeros = five.filter((g) => !g.row.ga && g.row.gtoi >= 3300).length;
      if (zeros) put("🚪", "Shutout", `${count(zeros, "shutout")} in the last ${five.length} starts`);
    } else {
      const z = A.form(p), whole = A.totals(games);
      if (z >= 1.6) put(z >= 2.5 ? "🔥🔥" : "🔥", "Hot", `Last five: ${line(last)}. Season: ${line(games)}`);
      if (z <= -1.6) put(z <= -2.5 ? "❄️❄️" : "❄️", "Cold", `Last five: ${line(last)}. Season: ${line(games)}`);
      if (n >= 4 && nhl) {
        const [g, a, s, pp, hit, blk, pim] = [(r) => r.g, (r) => r.a, (r) => r.s, (r) => r.ppg + r.ppa, (r) => r.hit, (r) => r.blk, (r) => r.pim].map((read) => add(last, read)), hats = last.filter((x) => x.row.g >= 3);
        if (hats.length) put("🎩", "Hat trick", `Hat trick on ${A.dayLabel(hats.at(-1).day, { month: "short", day: "numeric" })}`);
        if (g >= 4) put("🚨", "Goal streak", `${g} goals in the last ${n} games`);
        if (a >= 5) put("🍎", "Setting them up", `${a} assists in the last ${n} games`);
        if (s >= 20) put("🎯", "Shooting a lot", `${s} shots on goal in the last ${n} games`);
        if (s >= 15 && !g) put("🐍", "Snakebit", `No goals on ${s} shots in the last ${n} games`);
        if (pp >= 3) put("⚡", "Power play", `${pp} power-play points in the last ${n} games`);
        if (hit >= 18) put("💪", "Physical", `${hit} hits in the last ${n} games`);
        if (blk >= 12) put("🧱", "Wall", `${blk} blocked shots in the last ${n} games`);
        if (pim >= 12) put("🥊", "Penalty box", `${pim} penalty minutes in the last ${n} games`);
      } else if (n >= 4) {
        const [made, tried, dunks, ast, reb, stops, lost] = [(r) => r.tpm, (r) => r.tpa, (r) => r.dnk, (r) => r.ast, (r) => r.reb, (r) => r.stl + r.blk, (r) => r.to].map((read) => add(last, read)), big = last.filter((g) => g.row.pts >= 30).length, triple = last.filter((g) => S.extras(g.row).td).length, each = (v) => (v / n).toFixed(1);
        if (big >= 2) put("🧨", "Scoring burst", `${big} games of 30 or more points in the last ${n}`);
        if (triple) put("👑", "Triple-double", `${count(triple, "triple-double")} in the last ${n} games`);
        if (tried / n >= 4 && made / tried >= 0.45) put("🎯", "Sharpshooter", `${made} of ${tried} from three (${A.pct(made / tried)}) in the last ${n} games`);
        if (tried / n >= 5 && made / tried <= 0.25) put("🧱", "Bricks", `${made} of ${tried} from three (${A.pct(made / tried)}) in the last ${n} games`);
        if (ast / n >= 9) put("🪄", "Playmaker", `${each(ast)} assists a game over the last ${n}`);
        if (reb / n >= 11) put("🧹", "Cleaning the glass", `${each(reb)} rebounds a game over the last ${n}`);
        if (stops / n >= 3) put("🔒", "Lockdown", `${each(stops)} steals and blocks a game over the last ${n}`);
        if (dunks >= 10) put("🔨", "Dunking", `${dunks} dunks in the last ${n} games`);
        if (lost / n >= 4) put("🧈", "Butterfingers", `${each(lost)} turnovers a game over the last ${n}`);
      }
      const met = at.opponent ? games.filter((g) => g.opponent === at.opponent) : [], foe = at.context?.teams.get(at.opponent)?.abbr;
      if (met.length >= 2 && whole.gp >= 12) {
        const usual = average(games), then = average(met);
        if (then >= usual * 1.35) put("👍", "Likes this opponent", `${line(met)} in ${met.length} games against ${foe}. Season: ${line(games)}`);
        else if (then <= usual * 0.6) put("👎", "Struggles with this opponent", `${line(met)} in ${met.length} games against ${foe}. Season: ${line(games)}`);
      }
    }
    if (at.star === p.id) put("⭐", "Best chance", nhl ? "Best chance of a goal in this game, by the model" : "Most projected points in this game, by the model");
    const yesterday = at.day && games.at(-1).day === A.shift(at.day, -1) ? games.at(-1).row : null;
    if (yesterday && p.goalie) put("😴", "Short rest", `Also played yesterday: ${yesterday.sv} saves on ${yesterday.sa} shots`);
    if (yesterday && !nhl && yesterday.min >= 34) put("😴", "Short rest", `Played ${yesterday.min} minutes yesterday`);
    const all = at.context?.teams.get(p.team)?.all;
    if (all && !p.goalie && games.length > 4) {
      const played = new Set(games.map((g) => g.id)), since = all.slice(all.findIndex((g) => g.id === games[0].id)).map((g) => played.has(g.id));
      let back = 0, away = 0, i = since.length - 1;
      for (; i >= 0 && since[i]; i--) back++;
      for (; i >= 0 && !since[i]; i--) away++;
      if (back >= 1 && back <= 2 && away >= 4) put("🩹", "Just back", `Missed ${away} games, and has played ${back === 1 ? "once" : "twice"} since`);
    }
    return found;
  };

  /** Runs of games, written as a number the way hit streaks are on the MLB board. */
  A.streakOf = (p) => {
    if (!p || p.goalie) return null;
    const n = inARow(p.games, nhl ? (r) => r.g + r.a > 0 : (r) => r.pts >= 20);
    return n >= 3 ? [`${n}G`, nhl ? "Point streak" : "20-point streak", `${nhl ? "A point" : "20 or more points"} in ${n} straight games`] : null;
  };

  /** What a player has done in this game. */
  A.tonight = (r) => {
    if (!r) return [];
    if (r.sa !== undefined) return [r.sv >= 35 && ["🧱", "Busy night", `${r.sv} saves in this game`], r.gtoi >= 3300 && !r.ga && ["🚪", "Shutout", "Hasn't allowed a goal in this game"]].filter(Boolean);
    if (nhl) return [r.g >= 3 && ["🎩", "Hat trick", `${r.g} goals in this game`], r.g + r.a >= 4 && ["🌟", "Big night", `${r.g + r.a} points in this game`]].filter(Boolean);
    return [S.extras(r).td && ["👑", "Triple-double", `${S.boxLine(r).split(", ").slice(0, 3).join(", ")} in this game`], r.pts >= 40 && ["🌋", "Erupted", `${r.pts} points in this game`], r.tpm >= 7 && ["💦", "Splash", `${r.tpm} threes in this game`]].filter(Boolean);
  };

  A.badgeHtml = (list) => (list.length ? `<span class="badges">${list.map(([mark, name, why]) => `<span class="badge ${/^\d/.test(mark) ? "is-count" : ""}" role="img" data-tip="${A.esc(`${name}: ${why}`)}" aria-label="${A.esc(`${name}: ${why}`)}">${mark}</span>`).join("")}</span>` : "");
})();
