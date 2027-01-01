// The UFC page's data: ESPN's cards, the saved fight log, the rankings and the forecast. app.js draws it.
(() => {
  "use strict";
  const A = window.Arena;
  A.sport = { id: "ufc", path: "mma/ufc", colors: {} };
  const U = (window.UFC = {});
  const SITE = "https://site.api.espn.com/apis/site/v2/sports/mma/ufc/scoreboard", WEB = "https://site.web.api.espn.com/apis/common/v3/sports/mma/ufc/fightcenter/", CORE = "https://sports.core.api.espn.com/v2/sports/mma/athletes/";
  const WIKI = "https://en.wikipedia.org/w/api.php?action=parse&page=UFC_rankings&prop=wikitext&format=json&origin=*";

  /* ---------- small pieces ---------- */
  U.plain = (name) => String(name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/ı/g, "i").toLowerCase().replace(/[^a-z]/g, "");
  const inches = (text) => { const m = /(?:(\d+)')?\s*([\d.]+)?/.exec(String(text || "").replace(/"/g, "")); return m ? (Number(m[1]) || 0) * 12 + (Number(m[2]) || 0) : 0; };
  const seconds = (text) => { const m = /^(\d+):(\d+)/.exec(text || ""); return m ? Number(m[1]) * 60 + Number(m[2]) : 0; };
  U.photo = (id, width = 160) => `https://a.espncdn.com/combiner/i?img=/i/headshots/mma/players/full/${id}.png&w=${width}&h=${Math.round(width * 0.727)}`;
  U.body = (id, side) => `https://a.espncdn.com/combiner/i?img=/i/headshots/mma/players/stance/${side}/${id}.png&w=260`;
  const METHODS = { K: "KO/TKO", S: "Submission", U: "Unanimous decision", M: "Majority decision", P: "Split decision", D: "Disqualification", N: "No contest", X: "Draw" };
  U.methodName = (code) => METHODS[code] || "";
  U.kindOf = (code) => (code === "K" ? "K" : code === "S" ? "S" : "UMP".includes(code) && code ? "J" : "");
  const methodOf = (result) => { const n = result?.name || ""; return /tko/.test(n) || n === "ko" ? "K" : /submission/.test(n) ? "S" : /decision/.test(n) ? (/split/.test(n) ? "P" : /majority/.test(n) ? "M" : "U") : /draw/.test(n) ? "X" : /no-contest/.test(n) ? "N" : /dq|disq/.test(n) ? "D" : ""; };
  /** [knockdowns, significant strikes landed, tried, takedowns, submission tries, control seconds] */
  const line = (stats) => { const f = Object.fromEntries((stats || []).map((s) => [s.name, s.displayValue || "0"])); if (!f.sigStrikes) return 0; const [hit, tried] = f.sigStrikes.split("/"); return [parseInt(f.knockDowns) || 0, Number(hit) || 0, Number(tried) || 0, parseInt(f.takedowns) || 0, parseInt(f.submissions) || 0, seconds(f.timeInControl)]; };

  /* ---------- one event, the way the page uses it ---------- */
  U.readCard = (raw, extra = {}) => {
    const event = { id: String(raw.event.id), name: raw.event.name, start: raw.event.date, venue: raw.venue?.fullName || extra.venue || "", city: [raw.venue?.address?.city, raw.venue?.address?.state || raw.venue?.address?.country].filter(Boolean).join(", ") || extra.city || "", tv: extra.tv || "", segments: [], fights: [], videos: (raw.videos || []).map((v) => ({ title: v.headline || v.title || "", href: v.links?.web?.href || Object.values(v.links?.web || {}).find((x) => x?.href)?.href || "" })).filter((v) => v.href.startsWith("https://")) };
    for (const [key, part] of Object.entries(raw.cards || {})) {
      const segment = { key, name: part.displayName || "Fights", fights: [] };
      for (const c of part.competitions || []) {
        if ((c.competitors || []).length !== 2) continue;
        const note = c.note || "", type = c.status.type, off = /CANCEL|POSTPON/.test(type.name || ""), main = /Main Event/.test(note) && !/Co-/.test(note), title = /Title/i.test(note), result = c.status.result || {};
        const fight = { id: String(c.id), event: event.id, segment: key, segmentName: segment.name, cls: c.type?.text || "", note, main, title, rounds: main || title ? 5 : 3, state: off ? "off" : type.state, status: type.description || "", start: c.date, period: c.status.period || 0, clock: c.status.displayClock || "", method: methodOf(result), detail: result.displayDescription && result.displayDescription !== result.displayName ? result.displayDescription : "", methodText: result.displayName || "", total: "" };
        const rounds = (c.bets?.odds || []).find((o) => o.type === "total")?.values?.[0]; fight.total = rounds?.line ? rounds.line.replace(/^[ou]/, "") : "";
        fight.sides = [...c.competitors].sort((a, b) => a.order - b.order).map((side, i) => {
          const a = side.athlete, line_ = (side.bets?.odds || []).find((o) => o.type === "moneyline")?.values?.[0]?.odds;
          return { id: String(side.id), corner: i ? "blue" : "red", name: a.displayName, last: a.lastName || a.displayName, record: (side.displayRecord || "").replace(/-0$/, ""), flag: a.flag?.href || "", country: a.flag?.alt || a.country || "", height: a.displayHeight || "", weight: a.displayWeight || "", reach: a.displayReach || "", tall: inches(a.displayHeight), long: inches(a.displayReach), age: a.age || 0, stance: a.stance?.text || "", color: a.color || "", trim: a.alternateColor || "", stats: Object.fromEntries((side.stats || []).map((s) => [s.name, s.displayValue])), line: line(side.stats), winner: Boolean(side.winner), odds: /^[+-]\d+$/.test(line_ || "") ? Number(line_) : /^even$/i.test(line_ || "") ? 100 : 0 };
        });
        segment.fights.push(fight); event.fights.push(fight);
      }
      if (segment.fights.length) { segment.start = segment.fights.map((f) => f.start).sort()[0]; event.segments.push(segment); }
    }
    event.main = event.fights.find((f) => f.main) || event.fights[0];
    const open = event.fights.filter((f) => f.state !== "off");
    event.state = !open.length ? "off" : open.every((f) => f.state === "post") ? "post" : open.some((f) => f.state !== "pre") ? "in" : "pre";
    return event;
  };
  const extras = new Map();
  U.loadEvent = async (id, ttl) => U.readCard(await A.getJson(WEB + id, ttl), extras.get(String(id)));

  /* ---------- the fight log and the calendar ---------- */
  const unzip = async (url) => { const reply = await fetch(url); if (!reply.ok) throw new Error(`No saved log at ${url}`); return JSON.parse(await new Response(reply.body.pipeThrough(new DecompressionStream("gzip"))).text()); };
  /** The same line build_fight_log.py writes. */
  const toFight = (at, f) => [at, Number(f.sides[0].id), Number(f.sides[1].id), f.sides[0].winner ? 1 : f.sides[1].winner ? 2 : 0, f.method, f.detail, f.period, seconds(f.clock), f.cls, (f.main ? 1 : 0) + (f.title ? 2 : 0), f.sides[0].line, f.sides[1].line];
  const stamp = (when) => A.dayOf(when).replaceAll("-", "");
  U.load = async () => {
    const log = await unzip("data/fights.json.gz");
    const from = new Date(log.events.at(-1)[1] + "Z"), list = [];
    const reply = await A.getJson(`${SITE}?dates=${stamp(from)}-${stamp(Date.now() + 300 * 864e5)}&limit=200`, 300_000).catch(() => null);
    for (const e of reply?.events || []) {
      if (!e.competitions?.length || /Contender Series|Road to UFC|Semifinal/i.test(e.name)) continue; // tryouts
      const main = e.competitions.at(-1), venue = main.venue || e.competitions[0].venue || {}, starts = [...new Set(e.competitions.map((c) => c.date))].sort();
      const one = { id: String(e.id), name: e.name, start: e.date, mainStart: main.date, parts: starts.length, tv: main.broadcast || "", venue: venue.fullName || "", city: [venue.address?.city, venue.address?.state || venue.address?.country].filter(Boolean).join(", "), fights: e.competitions.length, done: e.competitions.every((c) => c.status.type.state === "post"), live: e.competitions.some((c) => c.status.type.state === "in") || (e.competitions.some((c) => c.status.type.state === "post") && e.competitions.some((c) => c.status.type.state === "pre")), cls: main.type?.abbreviation || "",
        sides: [...main.competitors].sort((a, b) => a.order - b.order).map((c) => ({ id: String(c.id), name: c.athlete.displayName, flag: c.athlete.flag?.href || "", record: (c.records?.[0]?.summary || "").replace(/-0$/, "") })),
        who: e.competitions.flatMap((c) => c.competitors.map((x, i) => [String(x.id), x.athlete.displayName, c.competitors[1 - i]?.athlete.displayName || "", c.date])) };
      list.push(one); extras.set(one.id, one);
    }
    const have = new Set(log.events.map((e) => e[0]));
    for (const one of list.filter((e) => e.done && !have.has(e.id))) try { addEvent(log, await U.loadEvent(one.id, 600_000)); } catch { /* the next visit tries again */ }
    return { log, calendar: list.sort((a, b) => a.start.localeCompare(b.start)), fresh: Boolean(reply), world: study(log) };
  };
  function addEvent(log, event) {
    const at = log.events.length; log.events.push([event.id, event.start.slice(0, 16), event.name, event.city]);
    for (const f of event.fights) if (f.state === "post" && f.period) { log.fights.push(toFight(at, f)); for (const s of f.sides) log.fighters[s.id] = [s.name, s.country, s.age ? new Date().getFullYear() - s.age - 0.5 : 0, s.tall, s.long, s.stance, s.color, s.record]; }
  }
  U.addResults = (data, event) => { if (data.log.events.some((e) => e[0] === event.id)) return false; addEvent(data.log, event); data.world = study(data.log); return true; };

  /* ---------- the forecast ----------
     Every fighter carries a rating that moves after each UFC fight, plus what the log says about striking, takedowns and control.
     The weights were fitted on fights from 2016 to 2024; 2025 and later were never used, so the record shown on the page is a fair test. */
  const WEIGHTS = { corner: 0.275, rating: 0.1773, age: 0.2561, old: 0.1587, reach: 0.0656, strikes: 0.1617, takedowns: 0.035, control: 0.0585, fights: -0.0208, debut: -0.1736, layoff: -0.1659 };
  const ENDS = { Welterweight: [0.329, 0.17, 0.501], Featherweight: [0.298, 0.173, 0.529], Bantamweight: [0.282, 0.193, 0.525], Lightweight: [0.329, 0.188, 0.483], Middleweight: [0.385, 0.183, 0.432], Flyweight: [0.235, 0.212, 0.553], Heavyweight: [0.48, 0.133, 0.387], "Women's Bantamweight": [0.233, 0.168, 0.599], "Light Heavyweight": [0.452, 0.168, 0.38], "Women's Strawweight": [0.151, 0.194, 0.655], "Women's Flyweight": [0.188, 0.204, 0.608] }, ANY = [0.319, 0.18, 0.501];
  const fresh = () => ({ rating: 1500, n: 0, time: 0, hit: 0, got: 0, td: 0, tdGot: 0, hold: 0, held: 0, kd: 0, last: 0, wins: [0, 0, 0], losses: [0, 0, 0], run: [], fights: [] });
  const yearsOf = (when) => { const d = new Date(when); return d.getUTCFullYear() + d.getUTCMonth() / 12 + d.getUTCDate() / 365; };
  const rate = (s, up, down) => (s[up] - s[down]) / (s.time / 60 + 12);
  /** born: year of birth, long: reach in inches */
  function chance(a, b, pa, pb, when) {
    const now = yearsOf(when), age = (p) => (p.born ? now - p.born : 31), past = (p) => Math.max(0, age(p) - 32), away = (s) => A.clamp(s.last ? now - s.last : 1, 0, 2);
    const x = { corner: 1, rating: (a.rating - b.rating) / 100, age: (age(pb) - age(pa)) / 5, old: (past(pb) - past(pa)) / 5, reach: pa.long && pb.long ? A.clamp(pa.long - pb.long, -8, 8) / 3 : 0, strikes: rate(a, "hit", "got") - rate(b, "hit", "got"), takedowns: 15 * (rate(a, "td", "tdGot") - rate(b, "td", "tdGot")), control: ((rate(a, "hold", "held") - rate(b, "hold", "held")) / 60) * 5, fights: (Math.min(a.n, 15) - Math.min(b.n, 15)) / 5, debut: (a.n ? 0 : 1) - (b.n ? 0 : 1), layoff: away(a) - away(b) };
    const parts = Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v * WEIGHTS[k]])), total = A.sum(Object.values(parts));
    return { red: 1 / (1 + Math.exp(-total)), parts };
  }
  /** How it ends if this fighter wins: knockout, submission, judges. */
  function ending(winner, loser, cls) {
    const base = ENDS[cls] || ANY, share = (list, i) => (list[i] + base[i] * 5) / (A.sum(list) + 5), raw = base.map((b, i) => b * (share(winner.wins, i) / b) ** 0.75 * (share(loser.losses, i) / b) ** 0.75), total = A.sum(raw);
    return raw.map((v) => v / total);
  }
  function study(log) {
    const people = new Map(), before = new Map(), at = (id) => { const k = String(id); if (!people.has(k)) people.set(k, fresh()); return people.get(k); };
    const facts = (id) => { const f = log.fighters[id] || []; return { born: f[2], long: f[4] }; };
    const order = log.fights.map((f, i) => [log.events[f[0]][1], f[0], -i, f]).sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1] || x[2] - y[2]));
    const test = { right: 0, all: 0, bands: [[0.5, 0], [0.6, 0], [0.7, 0], [0.8, 0]].map(([low]) => ({ low, right: 0, all: 0 })) };
    for (const [when, event, , f] of order) {
      const a = at(f[1]), b = at(f[2]), c = chance(a, b, facts(f[1]), facts(f[2]), `${when}Z`), ends = [ending(a, b, f[8]), ending(b, a, f[8])];
      before.set(`${log.events[event][0]}:${f[1]}:${f[2]}`, { ...c, ends, n: [a.n, b.n] });
      if (when >= "2025" && f[3]) { const sure = Math.max(c.red, 1 - c.red), hit = c.red > 0.5 === (f[3] === 1), band = [...test.bands].reverse().find((x) => sure >= x.low); test.all++; band.all++; if (hit) { test.right++; band.right++; } }
      a.fights.push(f); b.fights.push(f);
      if (f[4] === "N") continue;
      const won = f[3] === 1 ? 1 : f[3] === 2 ? 0 : 0.5, expect = 1 / (1 + 10 ** ((b.rating - a.rating) / 400)), k = 90 * ("KS".includes(f[4]) && f[4] ? 1.3 : 1) * (Math.min(a.n, b.n) < 3 ? 1.5 : 1), move = k * (won - expect), time = Math.max(30, (f[6] - 1) * 300 + f[7]), kind = f[4] === "K" ? 0 : f[4] === "S" ? 1 : 2;
      a.rating += move; b.rating -= move;
      for (const [s, mine, other, w] of [[a, f[10], f[11], won], [b, f[11], f[10], 1 - won]]) {
        s.n++; s.last = yearsOf(`${when}Z`); s.time += time; s.run.push(w);
        if (mine && other) { s.hit += mine[1]; s.got += other[1]; s.td += mine[3]; s.tdGot += other[3]; s.hold += mine[5]; s.held += other[5]; s.kd += mine[0]; }
        if (w === 1) s.wins[kind]++; else if (w === 0) s.losses[kind]++;
      }
    }
    return { people, before, test, get: (id) => people.get(String(id)) || fresh() };
  }
  /** Won 4 in a row: 4. Lost 2 in a row: -2. */
  U.streak = (s) => { let n = 0; for (let i = s.run.length - 1; i >= 0; i--) { const v = s.run[i]; if (v === 0.5) break; if (!n) n = v ? 1 : -1; else if (v ? n > 0 : n < 0) n += v ? 1 : -1; else break; } return n; };
  U.forecast = (data, fight) => {
    const [r, b] = fight.sides, seen = data.world.before.get(`${fight.event}:${r.id}:${b.id}`);
    if (seen) return seen;
    const a = data.world.get(r.id), z = data.world.get(b.id), fact = (s) => { const f = data.log.fighters[s.id]; return { born: f?.[2] || (s.age ? new Date().getFullYear() - s.age - 0.5 : 0), long: s.long || f?.[4] || 0 }; };
    return { ...chance(a, z, fact(r), fact(b), fight.start), ends: [ending(a, z, fight.cls), ending(z, a, fight.cls)], n: [a.n, z.n] };
  };
  U.market = (fight) => { const p = (o) => (o > 0 ? 100 / (o + 100) : -o / (-o + 100)), [a, b] = fight.sides; if (!a.odds || !b.odds) return null; const x = p(a.odds), y = p(b.odds); return x / (x + y); };

  /* ---------- rankings: the official list, as kept on Wikipedia ---------- */
  function readRankings(text) {
    const at = text.search(/^==\s*Men's media rankings/m); if (at < 0) return null;
    const parts = text.slice(at).split(/^={2,3}\s*(.*?)\s*={2,3}\s*$/m), out = [];
    for (let i = 1; i < parts.length; i += 2) {
      const rows = [];
      for (const row of parts[i + 1].split(/\n\|-/).slice(1)) {
        const m = /^[^\n]*\n!\s*(.*?)\n\|[^\n]*\n\|\s*(.*?)\n\|\s*(.*?)\n\|\s*(.*?)\n/s.exec(row); if (!m) continue;
        const name = m[2].replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\].*/s, "$1").replace(/<[^>]*>|\{\{.*?\}\}|'''?/g, "").trim(), place = m[1].replace(/.*\|/, "").replace(/[}\s]+$/, ""), champion = /^C|^IC|Champion/i.test(place), move = /\{\{fluc\|(-?\d+)/.exec(m[4]);
        if (name && (champion || /^\d/.test(place))) rows.push([champion ? 0 : parseInt(place), name, /new/i.test(m[4]) ? "new" : move ? Number(move[1]) : 0]);
      }
      if (rows.length >= 10) out.push({ name: parts[i].replace(/^(Men|Women)'s pound-for-pound/i, "$1's pound for pound"), date: /released on ([^,]*, \d+)/.exec(parts[i + 1])?.[1] || "", rows });
    }
    return out.length >= 10 ? out : null;
  }
  const ALIAS = { sharabutdinmagomedov: "sharamagomedov", abusupiyanmagomedov: "abusmagomedov", beatrizmesquita: "biamesquita", patriciopitbull: "patriciofreire", mizukiinoue: "mizuki", sumudaerji: "sumudaerji" };
  U.loadRankings = async (data) => {
    let list = null;
    try { list = readRankings((await A.getJson(WIKI, 3600_000)).parse.wikitext["*"]); } catch { /* offline: use the saved one */ }
    if (list) A.save("rankings", list); else list = A.load("rankings", null) || (await (await fetch("data/rankings.json")).json());
    const ids = new Map(), add = (id, name) => { const k = U.plain(name); ids.set(k, id); };
    for (const [id, f] of Object.entries(data.log.fighters)) add(id, f[0]);
    for (const e of data.calendar) for (const [id, name] of e.who) add(id, name);
    const find = (name) => { const k = U.plain(name); if (ids.has(k)) return ids.get(k); if (ids.has(ALIAS[k])) return ids.get(ALIAS[k]); const flipped = U.plain(name.split(" ").reverse().join(" ")); if (ids.has(flipped)) return ids.get(flipped); const last = U.plain(name.split(" ").at(-1)), close = Object.entries(data.log.fighters).filter(([, f]) => U.plain(f[0].split(" ").at(-1)) === last && U.plain(f[0]).slice(0, 3) === k.slice(0, 3)); return close.length === 1 ? close[0][0] : ""; };
    const best = new Map();
    for (const group of list) { group.rows = group.rows.map(([place, name, move]) => ({ place, name, move, id: find(name) })); if (!/pound/.test(group.name)) for (const r of group.rows) if (r.id) { const have = best.get(r.id) || []; have.push({ cls: group.name, place: r.place }); best.set(r.id, have); } }
    return { list, best };
  };
  U.rankOf = (rankings, id, cls) => { const have = rankings?.best.get(String(id)); return have ? have.find((r) => r.cls === cls) || [...have].sort((a, b) => a.place - b.place)[0] : null; };

  /* ---------- one fighter ---------- */
  U.loadFighter = async (id) => {
    const get = (path) => A.getJson(`${CORE}${id}${path}`, 600_000).catch(() => null), [bio, records, stats] = await Promise.all([get(""), get("/records"), get("/statistics")]);
    const flat = (list) => Object.fromEntries((list || []).map((s) => [s.name, Number(s.displayValue)]));
    return { bio, record: flat(records?.items?.[0]?.stats), text: records?.items?.[0]?.summary || "", stats: flat(stats?.splits?.categories?.[0]?.stats) };
  };
})();
