// Reads characters from the VS Battles Wiki: every version a page lists, with its ratings, abilities, resistances and weaknesses.
const WIKI = "https://vsbattles.fandom.com", STATS = ["Power", "Speed", "Toughness", "Stamina", "Range", "Skill"];
// The wiki rates in words. These are its own scales, weakest first; the place on the scale becomes the 1 to 100 rating.
const LEVELS = ["below average human", "human", "athlete", "street", "wall", "small building", "building", "large building", "city block", "multi-city block", "small town", "town", "large town", "small city", "city", "large city", "mountain", "large mountain", "island", "large island", "small country", "country", "large country", "continent", "multi-continent", "moon", "small planet", "planet", "large planet", "dwarf star", "small star", "star", "large star", "solar system", "multi-solar system", "galaxy", "multi-galaxy", "universe", "low multiverse", "multiverse", "low complex multiverse", "complex multiverse", "high complex multiverse", "hyperverse", "outerverse", "high outerverse", "boundless"];
const SPEEDS = ["below average human", "average human", "normal human", "athletic human", "peak human", "superhuman", "subsonic", "transonic", "supersonic", "hypersonic", "high hypersonic", "massively hypersonic", "sub-relativistic", "relativistic", "ftl", "massively ftl", "infinite speed", "immeasurable", "irrelevant", "omnipresent"];
const STAMINAS = ["low", "below average", "average", "above average", "athletic", "high", "very high", "peak human", "superhuman", "extremely high", "limitless", "infinite"];
const RANGES = ["below standard", "standard melee", "extended melee", "several meters", "tens of meters", "hundreds of meters", "kilometers", "tens of kilometers", "hundreds of kilometers", "thousands of kilometers", "planetary", "interplanetary", "stellar", "interstellar", "galactic", "intergalactic", "universal", "low multiversal", "multiversal", "complex multiversal", "outerversal", "boundless"];
const MINDS = ["mindless", "low", "below average", "average", "above average", "high", "gifted", "genius", "extraordinary genius", "supergenius", "nigh-omniscient", "omniscient"];
const FIELDS = { Power: ["Attack Potency", LEVELS, 4], Speed: ["Speed", SPEEDS, 8], Toughness: ["Durability", LEVELS, 4], Stamina: ["Stamina", STAMINAS, 10], Range: ["Range", RANGES, 8], Skill: ["Intelligence", MINDS, 10] };
// tier code, what it is called, index in LEVELS, what one full attack does
const TIERS = [["10-C", "Below average human", 0, "Weaker than an ordinary adult"], ["10-B", "Human", 1, "An ordinary adult"], ["10-A", "Athlete", 2, "A trained fighter"], ["9-C", "Street", 3, "The very top of what people can do"], ["9-B", "Wall", 4, "Smashes through a brick wall"], ["9-A", "Small building", 5, "Destroys a room or a small house"], ["8-C", "Building", 6, "Brings down a building"], ["High 8-C", "Large building", 7, "Brings down a tower"], ["8-B", "City block", 8, "Levels a block"], ["8-A", "Several city blocks", 9, "Levels a neighbourhood"], ["Low 7-C", "Small town", 10, "Wipes out a village"], ["7-C", "Town", 11, "Wipes out a town"], ["High 7-C", "Large town", 12, "Wipes out a large town"], ["Low 7-B", "Small city", 13, "Wipes out a small city"], ["7-B", "City", 14, "Wipes out a city"], ["7-A", "Mountain", 16, "Blows a mountain apart"], ["High 7-A", "Large mountain", 17, "Blows a great mountain apart"], ["6-C", "Island", 18, "Sinks an island"], ["High 6-C", "Large island", 19, "Sinks a large island"], ["Low 6-B", "Small country", 20, "Destroys a small country"], ["6-B", "Country", 21, "Destroys a country"], ["High 6-B", "Large country", 22, "Destroys a large country"], ["6-A", "Continent", 23, "Destroys a continent"], ["High 6-A", "Several continents", 24, "Scours most of the surface of the Earth"], ["5-C", "Moon", 25, "Destroys the Moon"], ["Low 5-B", "Small planet", 26, "Destroys a planet like Mercury"], ["5-B", "Planet", 27, "Destroys the Earth"], ["5-A", "Large planet", 28, "Destroys a planet like Jupiter"], ["High 5-A", "Dwarf star", 29, "Destroys the smallest stars"], ["Low 4-C", "Small star", 30, "Destroys a small star"], ["4-C", "Star", 31, "Destroys the Sun"], ["High 4-C", "Large star", 32, "Destroys a giant star"], ["4-B", "Solar system", 33, "Destroys a solar system"], ["4-A", "Several solar systems", 34, "Destroys many stars at once"], ["3-C", "Galaxy", 35, "Destroys a galaxy"], ["3-B", "Several galaxies", 36, "Destroys many galaxies"], ["3-A", "Universe", 37, "Destroys everything in the observable universe"], ["Low 2-C", "Universe and its time", 37.5, "Destroys a universe with its past and future"], ["2-C", "Low multiverse", 38, "Destroys a few universes"], ["2-B", "Multiverse", 39, "Destroys thousands of universes or more"], ["2-A", "Endless multiverse", 39.5, "Destroys infinitely many universes"], ["Low 1-C", "Low complex multiverse", 40, "Acts one dimension above that"], ["1-C", "Complex multiverse", 41, "Several dimensions above"], ["High 1-C", "High complex multiverse", 42, "Ten or eleven dimensions"], ["1-B", "Hyperverse", 43, "Any finite number of dimensions"], ["1-A", "Outerverse", 44, "Beyond dimensions altogether"], ["High 1-A", "High outerverse", 45, "Beyond that hierarchy"], ["0", "Boundless", 46, "No limit of any kind"]];

/* ---------- abilities, sorted into the kinds that change a fight ---------- */
const KINDS = {
  time: { name: "Time", test: /^time (stop|manip|paradox)|temporal/i, does: "Takes extra turns", attack: true },
  mind: { name: "Mind", test: /mind|telepath|madness|sleep|fear manip|empath|hypno|(?<!extrasensory )perception|memory|illusion|dream|subjective/i, does: "Makes the other lose turns", attack: true },
  soul: { name: "Soul", test: /soul|death manip|life manip|spirit(ual)? manip/i, does: "Hurts past any toughness, and the dead stay down", attack: true },
  erase: { name: "Erasure", test: /existence erasure|void|concept|reality warp|(?<!a)causality|law manip|plot|information manip|fate|nonexist.*manip/i, does: "Wipes parts of the other away", attack: true },
  matter: { name: "Matter", test: /matter|atomic|transmut|quantum|disintegr|deconstruct|durability negat|molecul|biological manip|petrif|blood|flesh/i, does: "Gets past toughness", attack: true },
  seal: { name: "Sealing", test: /sealing|^bfr|battlefield removal|pocket reality/i, does: "Can end it in one move", attack: true },
  status: { name: "Weakening", test: /poison|paralys|curse manip|hex|disease|statistics reduction|corrosi|acid|^ice|gravity|status effect|pain manip|absorption|drain/i, does: "Wears the other down each turn", attack: true },
  nullify: { name: "Nullifying", test: /power (null|absor|negat|theft|steal|modif)|ability (null|negat)/i, does: "Turns the other's abilities off", attack: true },
  space: { name: "Space", test: /spatial|teleport|portal|black hole|dimensional (travel|storage manip)/i, does: "Slips away and strikes from nowhere", attack: true },
  regen: { name: "Healing", test: /regenerat|healing/i, does: "Recovers every turn" },
  undying: { name: "Undying", test: /immortal|resurrect|undead/i, does: "Gets back up" },
  ghost: { name: "Untouchable", test: /intangib|corporeal|abstract/i, does: "Blows pass through" },
  shield: { name: "Shield", test: /force ?field|damage (reduc|transf)|invulner|reflection|barrier/i, does: "Soaks up the first blows" },
  foresee: { name: "Foresight", test: /precog|clairvoy|instinctive|extrasensory|analytic/i, does: "Harder to hit" },
  hidden: { name: "Hiding", test: /invisib|stealth|duplicat|camoufl/i, does: "Harder to hit, gets the first blow" },
  grow: { name: "Growing", test: /statistics amp|transformation|rage|reactive|accelerated dev|adaptation|power mimic|berserk|empower|enhanced willpower|supernatural willpower/i, does: "Gets stronger as it goes on" },
  fly: { name: "Flight", test: /flight|levitat|air manip/i, does: "Reaches anyone, hard to reach" },
  touch: { name: "Hits ghosts", test: /non-?physical interaction/i, does: "Can hurt the untouchable" } };
const kindOf = (name) => Object.keys(KINDS).find((key) => KINDS[key].test.test(name));

/* ---------- reading wikitext ---------- */
const clean = (text) => text.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, "").replace(/\{\{([^{}|]*)(?:\|([^{}]*))?\}\}/g, (_, a, b) => b ? b.split("|").pop() : a).replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/\[https?:\S+ ([^\]]*)\]/g, "$1").replace(/<[^>]*>|'''?/g, "").replace(/&nbsp;|\u00a0/g, " ").replace(/\u200b/g, "").replace(/\s+/g, " ").trim();
const asides = (text) => { for (let i = 0; i < 6; i++) { const next = text.replace(/\([^()]*\)/g, " "); if (next === text) break; text = next; } return text; };
const HEADS = "Attack Potency|Speed|Lifting Strength|Striking Strength|Durability|Stamina|Range|Standard Equipment|Optional Equipment|Intelligence|Weakness(?:es)?|Standard Tactics|Notable Attacks|Tier|Name|Key|Origin|Gender|Age|Classification|Powers and Abilities|Feats|Note|Notes", NEXT = new RegExp(`'''\\s*(?:\\[\\[(?:[^\\]|\\n]*\\|)?)?(?:${HEADS})(?:\\]\\])?\\s*(?::\\s*'''|'''\\s*:)|\\n==`, "i");
const TAB = /(?:\|-\||\{\{!\}\}-\{\{!\}\}|!-!)\s*([^=\n]{0,90})=/g;
function section(text, heading, long = 9000) {
  const start = text.search(new RegExp(`'''\\s*(?:\\[\\[(?:[^\\]|\\n]*\\|)?)?${heading}(?:\\]\\])?\\s*(?::\\s*'''|'''\\s*:)`, "i")); if (start < 0) return null;
  let body = text.slice(start + 3, start + long); body = body.slice(body.indexOf("'''") + 3); const end = body.search(NEXT); return (end >= 0 ? body.slice(0, end) : body).replace(/^\s*:/, "").replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, "");
}
const wordsOf = (name) => name.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]+/g, " ").split(" ").filter((w) => w && !["the", "with", "and", "of", "in", "as", "state", "form"].includes(w));
const alike = (a, b) => { const [x, y] = [wordsOf(a), wordsOf(b)], [few, all] = x.length < y.length ? [x, y] : [y, x]; return few.length > 0 && few.every((w) => all.includes(w)); };
// One piece of text per version. Pages part them with a bar, or with tabs named after the versions.
function pieces(raw, forms) {
  if (raw === null) return forms.map(() => null); const marked = raw.replace(/\{\{#tag:tabber\s*\|?|<\/?tabber>|\{\{(?:Border|Scroll ?box)[^\n]*?Content\s*=/gi, " ").replace(TAB, (_, name) => `\u0001${name.replace(/[|\u0001\u0002]/g, "")}\u0002`), parts = marked.split("\u0001");
  if (parts.length > 1) { const out = forms.map(() => null); for (const part of parts.slice(1)) { const [name, body] = part.split("\u0002"); forms.forEach((form, i) => { if (out[i] === null && alike(form, name)) out[i] = body; }); } if (out.some((v) => v !== null)) { let last = out.find((v) => v !== null); return out.map((v) => { last = v ?? last; return asides(clean(last)); }); } }
  const list = asides(clean(marked.replace(/\u0001[^\u0002]*\u0002/g, " "))).replace(/^[:\s|*}]+/, "").split("|").map((v) => v.trim()).filter((v, i) => v || i); return forms.map((_, i) => list[Math.min(i, list.length - 1)] ?? "");
}
// Some pages repeat the whole block of ratings under a tab for each version.
function field(text, heading, forms, long) {
  const find = new RegExp(`'''\\s*(?:\\[\\[(?:[^\\]|\\n]*\\|)?)?${heading}(?:\\]\\])?\\s*(?::\\s*'''|'''\\s*:)`, "gi"), at = [...text.matchAll(find)].map((m) => m.index); if (at.length < 2 || forms.length < 2) return pieces(section(text, heading, long), forms);
  const tabs = [...text.matchAll(TAB)].map((m) => [m.index, forms.map((form, i) => alike(form, m[1]) ? i : -1).filter((i) => i >= 0)]).filter(([, hit]) => hit.length && hit.length < forms.length), out = forms.map(() => null);
  at.forEach((from, n) => { const body = section(text.slice(from, from + long), heading, long), hit = tabs.filter(([i]) => i < from).at(-1)?.[1] || [Math.min(n, forms.length - 1)], own = pieces(body, [""]); for (const i of hit) out[i] ??= own[0]; });
  let last = out.find((v) => v !== null) ?? null; return out.map((v) => last = v ?? last);
}
function rate(body, field) {
  if (body === null) return null; const [, scale, floor] = FIELDS[field]; body = body.replace(/\s+/g, " ").replace(/ ([,.;|])/g, "$1").replace(/^[:\s*}]+/, "").trim(); const low = body.toLowerCase().replace(/faster than light/g, "ftl").replace(/speed of light/g, "relativistic");
  // the first rating given is the character as they usually are
  let best = -1, first = Infinity; scale.forEach((word, i) => { const at = low.search(new RegExp(`(?<![\\w-])${word}(?![\\w])`)); if (at >= 0 && (at < first || (at === first && word.length > scale[best].length))) { best = i; first = at; } });
  const opening = body.split(/[.;,}]/)[0].trim().slice(0, 70); if (best < 0) return { words: "", value: null };
  const plus = low.slice(first + scale[best].length, first + scale[best].length + 8).includes("+") ? .5 : 0;
  return { value: Math.round(floor + (best + plus) / (scale.length - 1) * (100 - floor)), words: opening.toLowerCase().includes(scale[best]) ? opening : scale[best][0].toUpperCase() + scale[best].slice(1) };
}
const levelValue = (index) => Math.round(4 + index / (LEVELS.length - 1) * 96);
const tierOf = (words) => { const code = words.match(/(?:(?:High|Low) )?(?:1[01]|\d)-[ABC]\b/i)?.[0] || (/(^|\s)0(\s|,|$)/.test(words) ? "0" : ""); return code && TIERS.find(([c]) => c.toLowerCase() === code.toLowerCase()); };
const closestTier = (value) => TIERS.reduce((a, b) => Math.abs(levelValue(b[2]) - value) < Math.abs(levelValue(a[2]) - value) ? b : a);
function abilities(raw, forms) {
  const own = forms.map(() => ({ has: {}, resist: {}, list: [], seen: false, more: false, ...HARD() })); if (!raw) return own; let now = forms.map((_, i) => i), resisting = -1, tab = false;
  const text = raw.replace(/\{\{#tag:tabber\s*\|?|<\/?tabber>|\{\{(?:Border|Scroll ?box)[^\n]*?Content\s*=/gi, "\n").replace(TAB, (_, name) => `\n\u0001${name}\n`);
  for (const line of text.split("\n")) {
    if (line[0] === "\u0001") { const name = line.slice(1), hit = forms.map((form, i) => alike(form, name) ? i : -1).filter((i) => i >= 0); if (hit.length && hit.length < forms.length) { now = hit; hit.forEach((i) => own[i].seen = true); } tab = /resist/i.test(name); resisting = -1; continue; }
    if (/previous|same as|all (of )?(his|her|their|its)|plus/i.test(line) && line.length < 220) now.forEach((i) => { if (own[i].seen) own[i].more = true; });
    const stars = line.match(/^\s*[*:]*/)[0].trim().length, bare = asides(line.replace(/\[https?:[^\s\]]* ?/g, "")), names = [...bare.matchAll(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g)].filter((m) => !m[1].includes(":")); if (resisting >= 0 && line.trim() && stars <= resisting) resisting = -1;
    let here = tab || resisting >= 0;
    for (const m of names) {
      const page = m[1].split("#")[0].trim(); if (/^resistances?$/i.test(page)) { here = true; resisting = stars; continue; } if (/^immunity|^invulnerability$/i.test(page) && here) continue; let kind = kindOf(page); let level = /^[\s*:'\[]*(?:passive |possibly |likely |via \w+ )*(?:limited|minor|weak)\b/i.test(bare) || /limited|minor|weak/i.test(bare.slice(Math.max(0, m.index - 24), m.index)) ? 1 : 2; if (kind === "regen") level = /godly/i.test(line) ? 4 : /high/i.test(line) ? 3 : /mid/i.test(line) ? 2 : 1; let dead = null; if (/^immortality$/i.test(page) && !here) { dead = immortal(line); if (!dead.lives && !dead.deathless) kind = null; else level = Math.max(1, dead.lives); }
      for (const i of now) { const mine = own[i]; hardLine(mine, page, line, here, level === 1 && kind !== "regen" && !dead); if (dead?.deathless) mine.gates.deathless ??= "Immortality"; if (here) { const k = /acausal/i.test(page) ? "time" : kind; if (k && KINDS[k].attack) mine.resist[k] ??= page; } else { if (kind && (!mine.has[kind] || mine.has[kind][0] < level)) mine.has[kind] = [level, page]; if (/acausal/i.test(page)) mine.resist.time ??= page; if (!mine.list.includes(page) && mine.list.length < 60) mine.list.push(page); } }
    }
  }
  for (let i = 1; i < own.length; i++) if (own[i].more || !own[i].list.length) { const from = own[i - 1]; own[i].has = { ...from.has, ...own[i].has }; own[i].resist = { ...from.resist, ...own[i].resist }; for (const key of ["elems", "immune", "gates"]) own[i][key] = { ...from[key], ...own[i][key] }; own[i].keys = [...new Set([...from.keys, ...own[i].keys])]; own[i].list = [...new Set([...from.list, ...own[i].list])].slice(0, 60); }
  return own;
}
const blank = (name) => ({ name, tier: "", image: "", link: "", stats: STATS.map(() => 50), words: STATS.map(() => ""), has: {}, resist: [], list: [], weak: "", forms: [], form: 0, ...HARD() });
function readPage(text, title) {
  const key = section(text, "Key", 3000), forms = key ? asides(clean(key.split("\n")[0])).split("|").map((v) => v.trim().slice(0, 60)).filter(Boolean) : []; if (!forms.length) forms.push("");
  const tiers = pieces((section(text, "[^'\\n]{0,40}?Tier", 3000) || "").split("\n")[0], forms), fields = STATS.map((stat) => field(text, FIELDS[stat][0], forms, 30000)), can = abilities(section(text, "Powers and Abilities", 260000), forms), weak = field(text, "Weakness(?:es)?", forms, 6000);
  const lore = `${section(text, "Powers and Abilities", 260000) || ""} ${text.slice(Math.max(0, text.search(/Notable Attacks/i)))}`.slice(0, 200000).replace(/<ref[\s\S]*?(<\/ref>|\/>)|https?:\S+|\[\[(File|Media|Category):[^\]]*\]\]/gi, ""), versions = forms.map((name, i) => {
    let found = 0; const stats = [], words = [], tier = tiers[i] || ""; STATS.forEach((stat, k) => { let got = rate(fields[k][i], stat); let value = got?.value; if (stat === "Power") { const t = tierOf(tier), same = forms.length > 1 && fields[k].every((v) => v === fields[k][0]) && new Set(tiers).size > 1; if (t && (!value || same)) { value = levelValue(t[2]); got = { ...got, words: `${t[1]} level` }; } } if (value) found++; stats.push(value ? Math.min(100, value) : null); words.push(got?.words || ""); });
    if (stats[2] === null && stats[0] !== null) { stats[2] = stats[0]; words[2] = "Not listed, taken from power"; } const { elems, immune, gates, keys } = can[i], note = (weak[i] || ""); return { name, elems, immune, gates, keys, style: styleOf(lore, can[i].list), weakTo: weakTo(note), tier: tier.slice(0, 70), stats: stats.map((v) => v ?? 50), words, found, has: can[i].has, resist: Object.keys(can[i].resist), list: can[i].list, weak: (weak[i] || "").slice(0, 260).replace(/^(None notable|None|Unknown|N\/A).*$/i, "") };
  });
  return { title, versions: versions.filter((v) => v.found).map((v) => settle(v, title)) };
}
const asFighter = (page, form = 0, image = "") => { const { name, ...rest } = page.versions[form]; return { ...blank(page.title.replace(/\s*\([^)]*\)$/, "").slice(0, 40)), ...rest, version: name, form, forms: page.versions, image, page: page.title, link: `${WIKI}/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}` }; };

/* ---------- asking the wiki ---------- */
const wiki = async (query) => { const answer = await fetch(`${WIKI}/api.php?origin=*&format=json&${new URLSearchParams(query)}`, { signal: AbortSignal.timeout(20000) }); if (!answer.ok) throw new Error(answer.status); return answer.json(); };
const picture = async (title) => Object.values((await wiki({ action: "query", titles: title, prop: "pageimages", piprop: "thumbnail", pithumbsize: 600, redirects: 1 })).query?.pages || {})[0]?.thumbnail?.source || "";
async function fetchFighter(title) { const [page, image] = await Promise.all([wiki({ action: "parse", page: title, prop: "wikitext", redirects: 1 }), picture(title).catch(() => "")]), text = page.parse?.wikitext?.["*"]; if (!text) throw new Error("empty"); const read = readPage(text, page.parse.title); return read.versions.length ? asFighter(read, 0, image) : null; }
async function findTitles(words) { const [first, wider] = await Promise.all([wiki({ action: "opensearch", search: words, limit: 10 }), wiki({ action: "query", list: "search", srsearch: words, srlimit: 8 }).catch(() => null)]); return [...new Set([...first[1], ...(wider?.query?.search || []).map((hit) => hit.title)])].filter((title) => !/\(Verse\)|\/|:/.test(title)).slice(0, 9); }
