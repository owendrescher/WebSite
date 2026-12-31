// Reads Japan's official results pages (npb.jp, English) into plain data.
// They come through /npb-live/ (see _redirects and server.py), because npb.jp does not allow other sites to read it.
// tools/save_npb.py uses this same file to save a finished season into data/.
const NPB = (() => {
  // Team codes as npb.jp writes them. `page` is the code in its file names.
  const TEAMS = {
    T: { abbr: "HAN", name: "Hanshin Tigers", short: "Hanshin", group: "Central" },
    G: { abbr: "YOM", name: "Yomiuri Giants", short: "Yomiuri", group: "Central" },
    DB: { abbr: "DNA", name: "Yokohama DeNA BayStars", short: "DeNA", group: "Central" },
    C: { abbr: "HIR", name: "Hiroshima Toyo Carp", short: "Hiroshima", group: "Central" },
    S: { abbr: "YAK", name: "Tokyo Yakult Swallows", short: "Yakult", group: "Central" },
    D: { abbr: "CHU", name: "Chunichi Dragons", short: "Chunichi", group: "Central" },
    H: { abbr: "SOF", name: "Fukuoka SoftBank Hawks", short: "SoftBank", group: "Pacific" },
    L: { abbr: "SEI", name: "Saitama Seibu Lions", short: "Seibu", group: "Pacific" },
    F: { abbr: "NIP", name: "Hokkaido Nippon-Ham Fighters", short: "Nippon-Ham", group: "Pacific" },
    B: { abbr: "ORX", name: "Orix Buffaloes", short: "Orix", group: "Pacific" },
    M: { abbr: "LOT", name: "Chiba Lotte Marines", short: "Lotte", group: "Pacific" },
    E: { abbr: "RAK", name: "Tohoku Rakuten Golden Eagles", short: "Rakuten", group: "Pacific" },
  };
  const MONTHS = ["04", "05", "06", "07", "08", "09", "10", "11"]; // "04" also holds March

  async function page(path) {
    const reply = await fetch(`/npb-live/${path}`);
    if (!reply.ok) throw new Error(`npb.jp: ${reply.status}`);
    return new DOMParser().parseFromString(await reply.text(), "text/html");
  }
  const text = (node) => (node?.textContent ?? "").replace(/\s+/g, " ").trim();
  const num = (value) => (/^-?\d+$/.test(value) ? Number(value) : null);

  function readCalendar(doc, year) {
    const games = [];
    for (const cell of doc.querySelectorAll("td.stschedule")) {
      const day = text(cell.querySelector(".teschedate"));
      const month = doc.querySelector(".tenamesubtitle") && text(doc.querySelector(".tenamesubtitle")).match(/\((\w+) \d{4}\)/)?.[1];
      const linked = cell.innerHTML.match(/(?:gm|s)(\d{4})(\d{2})(\d{2})/);
      const at = month ? new Date(`${month} 1, ${year}`).getMonth() + 1 : 0;
      const date = linked ? `${linked[1]}-${linked[2]}-${linked[3]}` : at && day ? `${year}-${String(at).padStart(2, "0")}-${day.padStart(2, "0")}` : "";
      if (!date) continue;
      let round = "";
      for (const line of cell.querySelectorAll(".stvsteam div")) {
        const words = text(line);
        const found = words.match(/^([A-Z]{1,2})\s*([\d*]*)\s*-\s*([\d*]*)\s*([A-Z]{1,2})$/);
        if (!found) { if (words) round = words; continue; }
        const [, home, hs, as, away] = found;
        if (!TEAMS[home] || !TEAMS[away]) continue;
        const id = line.querySelector("a")?.getAttribute("href")?.match(/s(\d+)\.html/)?.[1] ?? `${date}-${home}-${away}`;
        const game = { id, d: date, h: home, a: away, hs: num(hs), as: num(as) };
        if (hs === "*") game.off = 1;
        if (round) game.r = round;
        games.push(game);
      }
    }
    return games;
  }

  const HIT = ["g", "pa", "ab", "r", "h", "d", "t", "hr", "tb", "rbi", "sb", "cs", "sh", "sf", "bb", "ibb", "hbp", "so", "gdp", "avg", "slg", "obp"];
  const PIT = ["g", "w", "l", "sv", "hld", "hp", "cg", "sho", "nwg", "pct", "bf", "ip", "h", "hr", "bb", "ibb", "hbp", "so", "wp", "bk", "r", "er", "era"];
  function readPlayers(doc, team, kind) {
    const keys = kind === "b" ? HIT : PIT;
    const rows = [];
    for (const row of doc.querySelectorAll("tr")) {
      const cells = [...row.children].filter((cell) => cell.tagName === "TD");
      if (cells.length !== keys.length + 1) continue;
      const raw = text(cells[0]);
      const mark = raw.match(/^[*+]/)?.[0];
      const player = { n: raw.replace(/^[*+]\s*/, ""), t: team };
      if (!/,|\w/.test(player.n)) continue;
      if (mark) player.x = mark;
      player.s = keys.map((key, i) => {
        const value = text(cells[i + 1]).replace(/\s/g, "");
        return ["avg", "slg", "obp", "era", "ip", "pct"].includes(key) ? value : Number(value) || 0;
      });
      rows.push(player);
    }
    return rows;
  }

  // "[DB] Maki ( 17, 3rd inn. off Takemaru, 0 on )", or with two in a game:
  // "[D] Hosokawa 2 ( 17, 1st inn. off Y.Saitoh, 0 on ; 5th inn. off H.Kikuchi, 1 on )". The number is his total after the game.
  function readHomers(line) {
    const found = line.match(/^\[(\w+)\] (.+?)(?: \d+)? \( ?(\d+), (.+?) ?\)$/);
    if (!found) return [];
    const each = [...found[4].matchAll(/(\d+)\w+ inn\. off (.+?), (\d) on/g)];
    return each.map(([, i, o, on], at) => ({ t: found[1], n: found[2], c: +found[3] - each.length + 1 + at, i: +i, o, on: +on }));
  }

  function readBox(doc) {
    const box = { line: [[], []], rhe: [], b: [[], []], p: [[], []] };
    const all = text(doc.body);
    box.v = text([...doc.querySelectorAll("td")].find((cell) => !cell.children.length && cell.parentElement?.textContent.includes("Att.") && text(cell)) ?? null);
    box.att = all.match(/Att\. - ([\d,]+)/)?.[1] ?? "";
    box.t = all.match(/\( ?(\d+:\d+) - \d+:\d+ ?\)/)?.[1] ?? "";
    // Line score: the visiting team's row comes first.
    const scoring = [...doc.querySelectorAll("tr")].filter((row) => row.querySelector(":scope > td.gmscoreteam"));
    scoring.slice(0, 2).forEach((row, side) => {
      box.line[side] = [...row.querySelectorAll(":scope > td.gmscore")].map((cell) => text(cell)).filter(Boolean);
      const end = box.line[side].indexOf("-"); // after it come runs, hits and errors
      if (end >= 0) box.line[side].length = end;
      box.rhe[side] = [...row.children].map((cell) => text(cell)).filter((value) => /^\d+$/.test(value)).slice(-3).map(Number);
    });
    const after = (label) => {
      const cell = [...doc.querySelectorAll("td")].find((one) => text(one).replace(/\s/g, "") === `${label}:`);
      return text(cell?.nextElementSibling ?? null);
    };
    box.w = after("WP"); box.l = after("LP"); box.s = after("Sv");
    box.hr = [...doc.querySelectorAll("td.gmresults")].map(text).flatMap(readHomers);
    // Two batting tables, then two pitching tables.
    const tables = [...doc.querySelectorAll("table")].filter((one) => one.querySelector(":scope > tbody > tr.gmstats"));
    const kinds = { b: [], p: [] };
    for (const table of tables) ([...table.rows[0].cells].some((cell) => text(cell) === "IP") ? kinds.p : kinds.b).push(table);
    kinds.b.slice(0, 2).forEach((table, side) => {
      for (const row of [...table.rows].slice(1)) {
        const cells = [...row.cells].map(text);
        if (cells.length < 7 || !cells[0]) continue;
        const [name, pos = ""] = cells[0].split(/, (?=[^,]*$)/);
        const entry = [name, pos, ...cells.slice(1, 7).map(Number)];
        if (row.cells[0].className === "gmnxtbatter") entry.push(1);
        box.b[side].push(entry);
      }
    });
    kinds.p.slice(0, 2).forEach((table, side) => {
      for (const row of [...table.rows].slice(1)) {
        const cells = [...row.cells].map(text);
        if (cells.length < 8 || !cells[0]) continue;
        const stats = cells.slice(-6).map(Number);
        const [name, mark = ""] = cells[0].split(/, (?=\()/);
        const outs = cells.slice(1, -6).join("").replace(/\s/g, "");
        box.p[side].push([name, mark.replace(/[()]/g, ""), outs.startsWith(".") ? `0${outs}` : outs, ...stats]);
      }
    });
    return box;
  }

  // Several pages at once, but never more than `width`, to go easy on npb.jp.
  async function pool(items, width, job) {
    const out = [];
    let next = 0;
    await Promise.all(Array.from({ length: width }, async () => {
      while (next < items.length) { const i = next++; out[i] = await job(items[i], i); }
    }));
    return out;
  }

  const calendar = async (year, months = MONTHS) =>
    (await pool(months, 4, (month) => page(`${year}/calendar/index_${month}.html`).then((doc) => readCalendar(doc, year), () => []))).flat();
  const players = async (year) => {
    const jobs = Object.keys(TEAMS).flatMap((team) => ["b", "p"].map((kind) => [team, kind]));
    const lists = await pool(jobs, 4, ([team, kind]) => page(`${year}/stats/id${kind}1_${team.toLowerCase()}.html`).then((doc) => readPlayers(doc, team, kind), () => []));
    return { hit: lists.filter((_, i) => jobs[i][1] === "b").flat(), pit: lists.filter((_, i) => jobs[i][1] === "p").flat() };
  };
  const box = async (id) => readBox(await page(`${id.slice(0, 4)}/games/s${id}.html`));

  return { TEAMS, HIT, PIT, calendar, players, box, pool };
})();
