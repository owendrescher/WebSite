// The feed: every goal in hockey, and in basketball the plays and stat lines people talk about afterwards.
// Each one is graded out of 1000, the way home runs are on the MLB board.
(() => {
  const A = window.Arena, S = A.sport, nhl = S.id === "nhl", { clamp } = A;

  /**
   * How often each feat happens per game, counted over every game from October 2025 to December 29, 2026
   * (1,813 NBA games, 2,030 NHL games). The rarer it is, the more it is worth.
   */
  const RATE = nhl ? { hat: 0.07, four: 0.002, points4: 0.121, points5: 0.022, shutout: 0.086, saves40: 0.03 }
    : { p30: 0.741, p40: 0.11, p50: 0.014, triple: 0.1, reb20: 0.019, ast15: 0.028, threes8: 0.051, blk6: 0.021, stl6: 0.024 };
  const rare = (rate) => Math.round(clamp(120 + 75 * Math.log2(1 / rate), 0, 640));

  /** Stat-line feats: name, icon, how rare, filter, test, and what to call it in "3rd ... of season". */
  const FEATS = nhl ? [
    ["Hat Trick", "🎩", RATE.hat, "big", (r) => r.g >= 3, "hat trick"], ["4-Goal Game", "🎩", RATE.four, "big", (r) => r.g >= 4, "4-goal game"],
    ["4-Point Night", "🌟", RATE.points4, "big", (r) => r.g + r.a >= 4, "4-point night"], ["5-Point Night", "🌟", RATE.points5, "big", (r) => r.g + r.a >= 5, "5-point night"],
  ] : [
    ["Triple-Double", "👑", RATE.triple, "triple", (r) => S.extras(r).td, "triple-double"],
    ["30-Point Game", "🔥", RATE.p30, "big", (r) => r.pts >= 30, "30-point game"], ["40-Point Game", "🌋", RATE.p40, "big", (r) => r.pts >= 40, "40-point game"], ["50-Point Game", "🐐", RATE.p50, "big", (r) => r.pts >= 50, "50-point game"],
    ["20-Rebound Game", "🧹", RATE.reb20, "big", (r) => r.reb >= 20, "20-rebound game"], ["15-Assist Game", "🪄", RATE.ast15, "big", (r) => r.ast >= 15, "15-assist game"],
    ["8 Threes", "💦", RATE.threes8, "big", (r) => r.tpm >= 8, "game with 8 threes"], ["6 Blocks", "🚫", RATE.blk6, "big", (r) => r.blk >= 6, "6-block game"], ["6 Steals", "🧤", RATE.stl6, "big", (r) => r.stl >= 6, "6-steal game"],
  ];

  /** Adds one play to the running stat lines, so a feat can be dated to the play that completed it. */
  function tally(lines, play) {
    const people = play.raw.participants || [], text = play.text, kind = play.kind;
    const give = (at, key, amount = 1) => { const id = people[at]?.athlete?.id; if (!id) return; const row = (lines[id] ||= nhl ? { g: 0, a: 0, sv: 0, fight: 0 } : { pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, tpm: 0 }); row[key] += amount; };
    if (nhl) {
      if (kind === "Goal") people.forEach((p, i) => { if (p.type === "scorer") give(i, "g"); if (p.type === "assister") give(i, "a"); });
      if (kind === "Shot") people.forEach((p, i) => { if (p.type === "saver") give(i, "sv"); });
      return;
    }
    if (play.scoring) { give(0, "pts", play.raw.scoreValue || 0); if (play.three) give(0, "tpm"); }
    if (play.scoring && / assists\)/.test(text)) give(1, "ast");
    if (/ Rebound$/.test(kind)) give(0, "reb");
    if (/ steals\)/.test(text)) give(1, "stl");
    if (/ blocks /.test(text)) give(1, "blk");
  }
  A.tally = tally;

  A.highlights = (summary, game, pre = 0) => {
    const names = {}, home = new Set(), found = [], lines = {}, done = new Set();
    for (const side of summary.boxscore?.players || []) for (const group of side.statistics) for (const e of group.athletes) { names[e.athlete.id] = e.athlete.displayName; if (String(side.team.id) === game.home.id) home.add(e.athlete.id); }
    const plays = A.plays(summary, game).filter((p) => !p.shootout), whole = S.periods * S.periodSeconds, score = (p) => `${game.away.abbr} ${p.away}, ${game.home.abbr} ${p.home}`;
    const read = S.readLines(summary, game.type !== 2, {}).lines, box = Object.values(read);
    /** How much was still at stake: 1 in a tied game, near 0 in a blowout. */
    const stake = (p, left) => { const c = A.liveChance(p.home - p.away, Math.max(left, 1), pre, nhl && p.period > 3); return 4 * c * (1 - c); };
    const push = (play, isHome, one) => found.push({ tags: [], kinds: [], swing: 0, ...one, id: `${game.id}:${play.id}${one.feat ? `:${one.title}:${one.who || ""}` : ""}`, game, play, team: isHome ? game.home : game.away, against: isHome ? game.away : game.home, score: score(play), points: Math.min(1000, A.sum(Object.values(one.parts))) });

    let last = { away: 0, home: 0 };
    plays.forEach((play, index) => {
      const left = A.secondsLeft(play.period, play.left, game.type), extra = play.period > S.periods, late = extra ? 1 : 1 - left / whole;
      tally(lines, play);
      if (play.scoring) {
        const mine = play.team === game.home.id, sign = mine ? 1 : -1, after = sign * (play.home - play.away), before = sign * (last.home - last.away), sudden = extra && nhl;
        const was = A.liveChance(last.home - last.away, sudden ? 1 : left, pre, sudden), now = sudden ? (mine ? 1 : 0) : A.liveChance(play.home - play.away, left, pre), swing = Math.abs(now - was);
        // Did this put the team ahead for good? Only known once the game is over.
        const winner = game.state === "post" && before <= 0 && after > 0 && plays.slice(index + 1).every((p) => sign * (p.home - p.away) > 0);
        const one = (nhl ? goal : basket)(play, { before, after, winner, name: names[play.who[0]] || play.text.split(" makes ")[0], names, lines, game });
        if (one) push(play, mine, { who: play.who[0], swing: mine ? now - was : was - now, ...one, parts: { "Win chance": Math.round(Math.min(1, swing / 0.45) * 420), Timing: Math.round(late ** 2 * 180 * Math.min(1, 0.25 + swing * 6)), ...one.parts } });
      }
      for (const id of new Set(play.who)) for (const [title, icon, rate, kind, test, noun] of FEATS) {
        if (!lines[id] || done.has(title + id) || !test(lines[id])) continue;
        done.add(title + id);
        // Credit it only when the box score agrees, since a stat can be changed after the play.
        if (!box.some((t) => t.p.some((r) => r[0] === id && test(Object.fromEntries(S.columns.map((c, i) => [c, r[i]])))))) continue;
        push(play, home.has(id), { who: id, feat: true, icon, title: `${names[id]} ${title}`, noun, test, detail: nhl ? `${lines[id].g} G, ${lines[id].a} A at the time` : `${lines[id].pts} PTS, ${lines[id].reb} REB, ${lines[id].ast} AST at the time`, kinds: [kind], parts: { Rarity: rare(rate), Stakes: Math.round(200 * stake(play, left)), Timing: Math.round(100 * late ** 2) } });
      }
      last = play;
    });

    if (nhl) fights(plays, (play, who, one) => push(play, home.has(who), one), names, lines);
    if (game.state === "post" && plays.length) theEnd(plays, game, read, names, (isHome, one) => push(plays.at(-1), isHome, one));
    // A bigger feat on the same night replaces the smaller one: a 40-point game is also a 30-point game.
    const over = { "30-Point Game": ["40-Point Game", "50-Point Game"], "40-Point Game": ["50-Point Game"], "4-Point Night": ["5-Point Night"], "Hat Trick": ["4-Goal Game"] };
    return found.filter((h) => !h.feat || !Object.entries(over).some(([small, big]) => h.title === `${names[h.who]} ${small}` && big.some((b) => done.has(b + h.who)))).sort((a, b) => a.play.index - b.play.index);
  };

  const buzzer = (play) => play.left <= (nhl ? 5 : 1);
  function goal(play, { before, after, winner, name, names, lines }) {
    const people = play.raw.participants || [], scorer = people.find((p) => p.type === "scorer"), helpers = people.filter((p) => p.type === "assister").map((p) => p.athlete.displayName || p.athlete.shortName), strength = play.raw.strength?.text || "", id = scorer?.athlete.id;
    const far = Math.hypot(89 - Math.abs(play.x), play.y), chance = S.shotChance(Math.abs(play.x), play.y), empty = strength === "Empty Net" || /empty net/i.test(play.text), extra = play.period >= 4, short = strength === "Shorthanded", power = strength === "Power Play", count = lines[id]?.g || 1;
    const how = /\)\s+([A-Z][\w-]+(?: [A-Z][\w-]+)?)(?:,|$)/.exec(play.text)?.[1] || "", horn = buzzer(play) && !empty, tags = [], shootingAlone = /penalty shot/i.test(play.text);
    if (winner && !extra) tags.push("Game winner"); else if (after === 1 && !extra) tags.push("Go-ahead"); else if (after === 0) tags.push("Ties it");
    if (horn) tags.push(`${play.left < 1 ? "Under a second" : `${Math.round(play.left)} seconds`} left`);
    if (count === 2) tags.push("2nd goal of the game"); if (count >= 3) tags.push(`${A.ordinal(count)} goal of the game`);
    const type = extra ? "Overtime Winner" : horn ? "Buzzer-Beater Goal" : shootingAlone ? "Penalty-Shot Goal" : empty ? "Empty-Net Goal" : short ? "Shorthanded Goal" : power ? "Power-Play Goal" : "Goal";
    return {
      who: id, icon: extra ? "🏆" : horn ? "⏰" : short ? "🩳" : power ? "⚡" : empty ? "🥅" : "🚨", title: `${names[id] || name} ${type}`, tags,
      detail: [`${A.ordinal(scorer?.ytdGoals ?? 1)} goal of season`, `${Math.round(far)} ft${how ? ` ${how.toLowerCase()}` : ""}`].join(" | "), help: helpers.length ? `From ${helpers.join(", ")}` : "Unassisted",
      kinds: [power && "pp", (extra || horn || winner || (play.period === 3 && Math.abs(after) <= 1)) && "clutch"].filter(Boolean),
      parts: { Difficulty: empty ? 10 : Math.round(200 * (1 - Math.min(chance, 0.3) / 0.3)), Situation: extra || horn ? 200 : short ? 160 : after === 0 ? 100 : after === 1 ? 90 : 20 },
    };
  }

  /** Buzzer beaters, game winners, late shots that tie it or take the lead, and shots from the logo. */
  function basket(play, { before, after, winner, name }) {
    const lateGame = play.period >= 4, feet = play.shot ? Math.hypot(play.x - 25, play.y) : 0, horn = play.shot && buzzer(play), logo = play.three && feet >= 33 && feet < 90;
    const ahead = before <= 0 && after > 0, level = before < 0 && after === 0, wins = winner && lateGame && play.left <= 60, clutch = lateGame && play.left <= 120 && (ahead || level);
    if (!horn && !logo && !wins && !clutch) return null;
    const dunk = /dunk/i.test(play.kind), shot = play.free ? "Free Throw" : play.three ? "Three" : dunk ? "Dunk" : /layup/i.test(play.kind) ? "Layup" : "Jumper", helper = /\(([^)]+) assists\)/.exec(play.text)?.[1], tags = [];
    const title = horn && wins ? `Buzzer-Beater ${shot} to Win It` : horn ? `Buzzer-Beater ${shot}` : wins ? `Game-Winning ${shot}` : clutch ? `${ahead ? "Go-Ahead" : "Game-Tying"} ${shot}` : `${Math.round(feet)}-Foot Three`;
    if (horn && !lateGame) tags.push(`Ends ${S.periodName(play.period)}`); if (horn && !wins && ahead) tags.push("Go-ahead"); if (horn && level) tags.push("Ties it"); if (logo && (horn || clutch || wins)) tags.push("From the logo"); if (dunk && /alley/i.test(play.kind)) tags.push("Alley-oop");
    return {
      icon: wins ? "🏆" : horn ? "⏰" : clutch ? "🧊" : "🛸", title: `${name} ${title}`, tags,
      detail: [play.free ? "At the line" : `${Math.max(1, Math.round(feet))} ft ${(play.three ? "three" : shot).toLowerCase()}`, `${play.left < 60 ? `${play.left.toFixed(1)} seconds` : play.clock} left in ${S.periodName(play.period)}`].join(" | "), help: helper ? `From ${helper}` : play.free ? "" : "Unassisted",
      kinds: [horn && "buzzer", (clutch || wins || (horn && lateGame && Math.abs(before) <= 3)) && "clutch", logo && "deep"].filter(Boolean),
      parts: { Difficulty: play.free ? 30 : Math.round(clamp((feet - 4) * 6, dunk ? 90 : 30, 200)), Situation: horn ? 200 : wins ? 200 : clutch ? 150 : 20 },
    };
  }

  /** ESPN lists a fight once for each player, so the two halves are put back together by the clock. */
  function fights(plays, push, names, lines) {
    const seen = new Set();
    for (const play of plays.filter((p) => p.kind === "Fighting")) {
      const [a, b] = play.who, key = `${play.period}/${play.clock}/${[a, b].sort().join()}`;
      if (!a || !b || seen.has(key)) continue;
      seen.add(key);
      for (const id of [a, b]) (lines[id] ||= { g: 0, a: 0, sv: 0, fight: 0 }).fight = 1;
      push(play, a, { who: a, feat: true, icon: "🥊", title: `${names[a] || "Fight"} vs ${names[b] || "opponent"} Fight`, detail: `${S.periodName(play.period)} ${play.clock}`, kinds: ["fight"], parts: { Entertainment: 330 } });
    }
    for (const [id, r] of Object.entries(lines)) if (r.fight && r.g && r.a) push(plays.findLast((p) => p.who.includes(id)), id, { who: id, feat: true, icon: "🤠", title: `${names[id]} Gordie Howe Hat Trick`, detail: "A goal, an assist and a fight", kinds: ["big", "fight"], parts: { Rarity: 620 } });
  }

  /** Things only known at the final whistle: shutouts, 40-save games and comebacks. */
  function theEnd(plays, game, lines, names, push) {
    const won = game.home.score > game.away.score, sign = won ? 1 : -1, winner = won ? game.home : game.away, hole = Math.max(0, ...plays.map((p) => -sign * (p.home - p.away))), margin = Math.abs(game.home.score - game.away.score);
    if (nhl) for (const [teamId, team] of Object.entries(lines)) for (const [id, sv, sa, ga, time] of team.g || []) {
      const mine = teamId === game.home.id, base = { who: id, feat: true, goalie: true, detail: `${sv} saves on ${sa} shots`, kinds: ["goalie"] };
      if (!ga && time >= 3300) push(mine, { ...base, icon: "🚪", title: `${names[id]} Shutout`, noun: "shutout", test: (r) => !r.ga && r.gtoi >= 3300, parts: { Rarity: rare(RATE.shutout), Saves: Math.round(clamp((sv - 15) * 8, 0, 240)), Closeness: Math.round(clamp(140 - margin * 35, 0, 140)) } });
      else if (sv >= 40) push(mine, { ...base, icon: "🧱", title: `${names[id]} ${sv}-Save Game`, noun: "40-save game", test: (r) => r.sv >= 40, parts: { Rarity: rare(RATE.saves40), Closeness: Math.round(clamp(140 - margin * 35, 0, 140)) } });
    }
    const least = nhl ? 3 : 15;
    if (hole >= least) push(won, { feat: true, icon: "🚀", title: `${winner.name} ${hole}-${nhl ? "Goal" : "Point"} Comeback`, detail: `Trailed by ${hole}, won by ${margin}`, kinds: ["big", "clutch"], parts: { "Size of the hole": Math.round(clamp(nhl ? 420 + (hole - 3) * 200 : 280 + (hole - 15) * 28, 0, 800)), Closeness: Math.round(clamp(nhl ? 150 - margin * 40 : 150 - margin * 12, 0, 150)) } });
  }
})();
