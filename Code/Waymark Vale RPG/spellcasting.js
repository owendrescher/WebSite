"use strict";
// Spellcasting after the 5e rules: slots by spell level, Pact Magic, cantrips and
// spells known or prepared class by class, the wizard's spellbook, concentration,
// rituals, upcasting, Metamagic, Eldritch Invocations and racial magic.
// Material components and casting times are left out on purpose: every spell is
// cast at once, and a spell that takes a minute or longer counts as an action.
//
// ---------------------------------------------------------------- Writing a spell
// defineSpells([{
//   id: "fireball", name: "Fireball", level: 3, school: "evocation",
//   classes: ["sorcerer", "wizard"],
//   cast: "action" | "bonus" | "reaction",           (default "action")
//   range: 150 | "self" | "touch",                    (feet; touch = 5)
//   target: "self" | "creature" | "creatures" | "point" | "cone" | "line" | "cube" | "aura" | "tile" | "none",
//   affects: "foe" | "ally" | "any" | "self",         (who a creature target may be; default "foe")
//   count: 3,                                         (for "creatures": how many)
//   area: { radius: 20 } | { length: 15 } | { length: 100, width: 5 } | { size: 15 },
//   conc: true, ritual: true,
//   duration: 10,                                     (rounds; 10 = 1 minute. minutes: for out-of-combat effects)
//   minutes: 60,                                      (how long a lasting effect lasts outside a fight)
//   text: "What it does, in our own words.",
//   fx: { ... },                                      (see spellfx.js)
//   attack: { ranged: true, dice: [1, 10], type: "fire", beams: false, rays: 1, onHit(ctx, target, crit) {} },
//   save: { ability: "dex", dice: [8, 6], type: "fire", half: true, tags: ["charm"], condition: { id, rounds, repeat }, onFail(ctx, t) {}, onSave(ctx, t) {} },
//   damage: { dice: [3, 4], flat: 3, type: "force" },  (automatic damage, no roll to hit or save)
//   heal: { dice: [1, 8], mod: true },
//   tempHp: { dice: [1, 4], flat: 4 },
//   status: { id: "bless", rounds: 10, ... } or a function (ctx, target) => options,
//   scale: true,                                      (cantrip dice grow at 5th, 11th and 17th level)
//   upcast: { dice: 1, targets: 1, rays: 1, heal: 1, tempHp: 5 } or (ctx) => {},
//   effect: async (ctx, target) => {},                (after the standard parts, once per target)
//   run: async (ctx) => {},                           (replaces the standard parts entirely)
//   outside: async (ctx) => {},                       (what it does when cast outside a fight)
//   sustain: { cost: "bonus", label: "Strike with the weapon", run: async (ctx) => {} },  (repeat use while it lasts)
// }]);
// The ctx handed to these functions is documented on makeSpellContext below.

const SPELLS = {};
const SPELL_LEVEL_NAMES = ["Cantrip", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"];
const SPELL_SCHOOLS = {
  abjuration: { name: "Abjuration", color: "#7cc8ff" },
  conjuration: { name: "Conjuration", color: "#ffd36b" },
  divination: { name: "Divination", color: "#c8e0ff" },
  enchantment: { name: "Enchantment", color: "#ff9ad5" },
  evocation: { name: "Evocation", color: "#ff7a3c" },
  illusion: { name: "Illusion", color: "#b08cff" },
  necromancy: { name: "Necromancy", color: "#7fd27a" },
  transmutation: { name: "Transmutation", color: "#e0b457" },
};

function defineSpell(def) {
  const spell = { cast: "action", target: "creature", affects: "foe", school: "evocation", classes: [], ...def };
  if (spell.range === "touch") spell.rangeFeet = 5;
  else if (spell.range === "self" || spell.range === undefined) spell.rangeFeet = 0;
  else spell.rangeFeet = spell.range;
  SPELLS[spell.id] = spell;
  return spell;
}

function defineSpells(list) {
  for (const def of list) defineSpell(def);
}

function spellById(id) {
  return SPELLS[id] || null;
}

function spellLevelName(level) {
  return level === 0 ? "Cantrip" : `${SPELL_LEVEL_NAMES[level]} level`;
}

// ---------------------------------------------------------------- Slot tables

// Spell slots by character level for full casters, 1st through 9th.
const FULL_SLOT_TABLE = [
  [],
  [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1],
];
const PACT_SLOT_COUNT = [0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4];
const PACT_SLOT_LEVEL = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5];
const ARCANUM_LEVELS = { 6: 11, 7: 13, 8: 15, 9: 17 };

const CANTRIPS_KNOWN = {
  bard: [2, 3, 4], cleric: [3, 4, 5], druid: [2, 3, 4], sorcerer: [4, 5, 6], warlock: [2, 3, 4], wizard: [3, 4, 5],
};
const SPELLS_KNOWN = {
  bard: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22],
  ranger: [0, 0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11],
  sorcerer: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15],
  warlock: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
};
const PREPARED_CASTERS = new Set(["cleric", "druid", "paladin", "wizard"]);
const RITUAL_CASTERS = new Set(["bard", "cleric", "druid", "wizard"]);
const SORCERY_POINT_COST = { 1: 2, 2: 3, 3: 5, 4: 6, 5: 7 };
const INVOCATIONS_KNOWN = [0, 0, 2, 2, 2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8];
const MAGICAL_SECRETS = [[10, 2], [14, 2], [18, 2]];

function casterKind(record = player) {
  return classOf(record).slotTable || null;
}

// [unused, 1st, 2nd, ... 9th]: how many slots of each level a character has.
function slotTableFor(record = player, level = player.level) {
  const kind = casterKind(record);
  const out = new Array(10).fill(0);
  let row = [];
  if (kind === "full") row = FULL_SLOT_TABLE[level] || [];
  else if (kind === "half") row = level >= 2 ? FULL_SLOT_TABLE[Math.ceil(level / 2)] || [] : [];
  row.forEach((count, index) => {
    out[index + 1] = count;
  });
  return out;
}

function pactSlotLevel(level = player.level) {
  return PACT_SLOT_LEVEL[level] || 0;
}

function pactSlotCount(level = player.level) {
  return PACT_SLOT_COUNT[level] || 0;
}

// The highest level of spell a character can learn or prepare.
function maxSpellLevelFor(record = player, level = player.level) {
  const kind = casterKind(record);
  if (kind === "pact") return pactSlotLevel(level);
  const table = slotTableFor(record, level);
  for (let i = 9; i >= 1; i -= 1) if (table[i] > 0) return i;
  return 0;
}

function cantripTier(level = player.level) {
  return level >= 17 ? 3 : level >= 11 ? 2 : level >= 5 ? 1 : 0;
}

function cantripsKnownFor(record = player, level = player.level) {
  const row = CANTRIPS_KNOWN[record.classId];
  if (!row) return 0;
  return row[level >= 10 ? 2 : level >= 4 ? 1 : 0];
}

function spellsKnownFor(record = player, level = player.level) {
  return SPELLS_KNOWN[record.classId]?.[level] ?? null;
}

function preparedCountFor(record = player, level = player.level, stats = player.stats) {
  const cls = record.classId;
  if (!PREPARED_CASTERS.has(cls)) return null;
  const mod = numericMod(stats?.[classOf(record).caster] ?? 10);
  if (cls === "paladin") return level >= 2 ? Math.max(1, mod + Math.floor(level / 2)) : 0;
  return Math.max(1, mod + level);
}

function spellbookSizeFor(level = player.level) {
  return 6 + (level - 1) * 2;
}

function invocationsKnownFor(level = player.level) {
  return INVOCATIONS_KNOWN[level] || 0;
}

function metamagicKnownFor(level = player.level) {
  return level >= 17 ? 4 : level >= 10 ? 3 : level >= 3 ? 2 : 0;
}

function magicalSecretsFor(level = player.level) {
  return MAGICAL_SECRETS.filter(([at]) => level >= at).reduce((sum, [, count]) => sum + count, 0);
}

function sorceryPointsFor(level = player.level) {
  return level >= 2 ? level : 0;
}

// ---------------------------------------------------------------- What a class can learn

function classSpellList(classId, maxLevel = 9, minLevel = 0) {
  return Object.values(SPELLS)
    .filter((spell) => spell.classes.includes(classId) && spell.level <= maxLevel && spell.level >= minLevel)
    .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
}

function anyClassSpellList(maxLevel = 9, minLevel = 0) {
  return Object.values(SPELLS)
    .filter((spell) => spell.classes.length && spell.level <= maxLevel && spell.level >= minLevel)
    .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
}

// ---------------------------------------------------------------- The hero's magic

function blankMagic() {
  return { cantrips: [], known: [], prepared: [], spellbook: [], invocations: [], metamagic: [], arcanum: {}, pactBoon: null, secrets: [], tome: [], racialCantrip: null, swapAt: 0, prepLocked: false };
}

// Fills in reasonable picks for a hero who has none yet (an older save, or a quick start).
function suggestedMagic(record, level, stats) {
  const magic = blankMagic();
  const cls = record.classId;
  const maxLevel = maxSpellLevelFor(record, level);
  const favorites = CLASS_SPELL_FAVORITES[cls] || [];
  const pick = (pool, count, taken = []) => {
    const chosen = [];
    for (const id of favorites) if (chosen.length < count && pool.some((spell) => spell.id === id) && !taken.includes(id)) chosen.push(id);
    for (const spell of pool) if (chosen.length < count && !chosen.includes(spell.id) && !taken.includes(spell.id)) chosen.push(spell.id);
    return chosen;
  };
  // Leveled spells: first one of each level, highest first, then the favourites, then the rest.
  const pickSpread = (pool, count, taken = []) => {
    const chosen = [];
    const levels = [...new Set(pool.map((spell) => spell.level))].sort((a, b) => b - a);
    const rank = (spell) => (favorites.includes(spell.id) ? favorites.indexOf(spell.id) : 999);
    for (const lv of levels) {
      if (chosen.length >= count) break;
      const best = pool.filter((spell) => spell.level === lv && !taken.includes(spell.id)).sort((a, b) => rank(a) - rank(b))[0];
      if (best) chosen.push(best.id);
    }
    for (const id of pick(pool, count + chosen.length, [...taken, ...chosen])) if (chosen.length < count) chosen.push(id);
    return chosen;
  };
  magic.cantrips = pick(classSpellList(cls, 0), cantripsKnownFor(record, level));
  const leveled = classSpellList(cls, maxLevel, 1);
  const known = spellsKnownFor(record, level);
  if (known !== null) magic.known = pickSpread(leveled, known);
  if (cls === "wizard") {
    magic.spellbook = pickSpread(leveled, Math.min(leveled.length, spellbookSizeFor(level)));
    magic.prepared = pickSpread(leveled.filter((spell) => magic.spellbook.includes(spell.id)), preparedCountFor(record, level, stats));
  } else if (PREPARED_CASTERS.has(cls)) {
    magic.prepared = pickSpread(leveled, Math.min(leveled.length, preparedCountFor(record, level, stats)));
  }
  if (cls === "warlock") {
    magic.invocations = INVOCATION_FAVORITES.filter((id) => invocationAllowed(id, level, magic)).slice(0, invocationsKnownFor(level));
    if (level >= 3) magic.pactBoon = "tome";
    if (magic.pactBoon === "tome") magic.tome = pick(anyClassSpellList(0), 3, magic.cantrips);
    for (const [spellLevel, at] of Object.entries(ARCANUM_LEVELS)) {
      if (level >= at) magic.arcanum[spellLevel] = pick(classSpellList("warlock", Number(spellLevel), Number(spellLevel)).filter((spell) => { try { return !spell.blocked?.({}); } catch { return true; } }), 1)[0] || null;
    }
  }
  if (cls === "sorcerer") magic.metamagic = ["quickened", "twinned", "careful", "empowered"].slice(0, metamagicKnownFor(level));
  if (cls === "bard") magic.secrets = pick(anyClassSpellList(Math.min(maxLevel, 9), 1).filter((spell) => !spell.classes.includes("bard")), magicalSecretsFor(level));
  if (hasTrait("elfCantrip", record)) magic.racialCantrip = "fire_bolt";
  magic.swapAt = level;
  return magic;
}

// Favourites lead the quick picks, so a suggested hero starts with a sensible kit.
const CLASS_SPELL_FAVORITES = {
  bard: ["vicious_mockery", "minor_illusion", "mage_hand", "healing_word", "dissonant_whispers", "thunderwave", "faerie_fire", "heroism", "shatter", "hold_person", "hypnotic_pattern", "dimension_door", "polymorph", "greater_invisibility", "mass_cure_wounds", "hold_monster", "ottos_irresistible_dance", "mordenkainens_magnificent_mansion", "feeblemind", "power_word_kill"],
  cleric: ["sacred_flame", "guidance", "spare_the_dying", "thaumaturgy", "light", "cure_wounds", "guiding_bolt", "bless", "healing_word", "shield_of_faith", "spiritual_weapon", "aid", "lesser_restoration", "hold_person", "spirit_guardians", "revivify", "mass_healing_word", "guardian_of_faith", "banishment", "flame_strike", "greater_restoration", "heal", "blade_barrier", "fire_storm", "holy_aura", "mass_heal"],
  druid: ["produce_flame", "shillelagh", "guidance", "druidcraft", "cure_wounds", "entangle", "thunderwave", "healing_word", "faerie_fire", "moonbeam", "flaming_sphere", "spike_growth", "call_lightning", "conjure_animals", "plant_growth", "polymorph", "ice_storm", "wall_of_fire", "insect_plague", "mass_cure_wounds", "sunbeam", "heal", "fire_storm", "sunburst", "shapechange"],
  paladin: ["bless", "cure_wounds", "shield_of_faith", "divine_favor", "wrathful_smite", "aid", "magic_weapon", "find_steed", "revivify", "crusaders_mantle", "banishment", "death_ward", "destructive_wave", "dispel_evil_and_good"],
  ranger: ["hunters_mark", "cure_wounds", "ensnaring_strike", "hail_of_thorns", "goodberry", "pass_without_trace", "spike_growth", "conjure_animals", "lightning_arrow", "freedom_of_movement", "conjure_volley", "swift_quiver"],
  sorcerer: ["fire_bolt", "ray_of_frost", "mage_hand", "shocking_grasp", "minor_illusion", "light", "magic_missile", "shield", "burning_hands", "chromatic_orb", "scorching_ray", "misty_step", "fireball", "haste", "counterspell", "polymorph", "greater_invisibility", "cone_of_cold", "chain_lightning", "disintegrate", "finger_of_death", "delayed_blast_fireball", "incendiary_cloud", "meteor_swarm"],
  warlock: ["eldritch_blast", "minor_illusion", "mage_hand", "hex", "armor_of_agathys", "hellish_rebuke", "misty_step", "darkness", "hold_person", "hunger_of_hadar", "counterspell", "fly", "dimension_door", "banishment", "hold_monster", "circle_of_death", "eyebite", "finger_of_death", "plane_shift", "dominate_monster", "feeblemind", "power_word_kill", "foresight"],
  wizard: ["fire_bolt", "mage_hand", "minor_illusion", "ray_of_frost", "light", "magic_missile", "shield", "mage_armor", "sleep", "detect_magic", "find_familiar", "misty_step", "scorching_ray", "web", "invisibility", "fireball", "counterspell", "haste", "fly", "polymorph", "greater_invisibility", "wall_of_force", "cone_of_cold", "chain_lightning", "disintegrate", "finger_of_death", "forcecage", "sunburst", "power_word_stun", "meteor_swarm", "wish"],
};
const INVOCATION_FAVORITES = ["agonizing_blast", "repelling_blast", "armor_of_shadows", "devils_sight", "eldritch_spear", "fiendish_vigor", "mask_of_many_faces", "thirsting_blade", "one_with_shadows", "lifedrinker", "witch_sight"];

function ensureMagic() {
  if (!player.magic) player.magic = player.record?.magic ? structuredCloneSafe(player.record.magic) : null;
  if (!player.magic || typeof player.magic !== "object") player.magic = suggestedMagic(player.record || player, player.level, player.stats);
  const magic = { ...blankMagic(), ...player.magic };
  player.magic = magic;
  for (const key of ["cantrips", "known", "prepared", "spellbook", "invocations", "metamagic", "secrets", "tome"]) {
    magic[key] = (magic[key] || []).filter((id) => key === "invocations" || key === "metamagic" ? true : !!SPELLS[id]);
  }
  if (hasTrait("elfCantrip") && !magic.racialCantrip) magic.racialCantrip = "fire_bolt";
  return magic;
}

function structuredCloneSafe(value) {
  return JSON.parse(JSON.stringify(value));
}

// Spells granted by race, each with the ability it is cast with and how often.
function racialSpells(record = player, level = player.level) {
  const list = [];
  if (record.raceId === "tiefling") {
    list.push({ id: "thaumaturgy", ability: "cha", use: "atWill" });
    if (level >= 3) list.push({ id: "hellish_rebuke", ability: "cha", use: "longRest", castLevel: 2 });
    if (level >= 5) list.push({ id: "darkness", ability: "cha", use: "longRest" });
  }
  if (record.raceId === "elf" && record.subraceId === "drow") {
    list.push({ id: "dancing_lights", ability: "cha", use: "atWill" });
    if (level >= 3) list.push({ id: "faerie_fire", ability: "cha", use: "longRest" });
    if (level >= 5) list.push({ id: "darkness", ability: "cha", use: "longRest" });
  }
  if (hasTrait("elfCantrip", record)) {
    const choice = (record === player ? player.magic?.racialCantrip : record.magic?.racialCantrip) || "fire_bolt";
    list.push({ id: choice, ability: "int", use: "atWill" });
  }
  if (record.raceId === "gnome" && record.subraceId === "forest") list.push({ id: "minor_illusion", ability: "int", use: "atWill" });
  return list.filter((entry) => SPELLS[entry.id]);
}

// Spells an Eldritch Invocation lets a warlock cast, and how.
function invocationSpells() {
  const out = [];
  for (const id of player.magic?.invocations || []) {
    const inv = INVOCATIONS[id];
    if (inv?.spell && SPELLS[inv.spell]) out.push({ id: inv.spell, ability: "cha", use: inv.use || "atWill", castLevel: inv.castLevel, source: inv.name, invocation: id, noSlot: true });
  }
  return out;
}

// Every spell the hero can cast right now, with how: [{ spell, source, ability, use, ... }].
function castableSpells() {
  const magic = ensureMagic();
  const cls = player.classId;
  const ability = classOf().caster;
  const entries = [];
  const seen = new Set();
  const add = (id, info) => {
    const spell = SPELLS[id];
    if (!spell) return;
    const key = `${id}:${info.use || "slot"}`;
    if (seen.has(key)) return;
    seen.add(key);
    entries.push({ spell, ability: info.ability || ability, use: info.use || (spell.level === 0 ? "atWill" : "slot"), source: info.source || classOf().name, ...info });
  };
  if (ability) {
    for (const id of magic.cantrips) add(id, {});
    for (const id of magic.tome || []) add(id, { source: "Book of Shadows" });
    const leveled = PREPARED_CASTERS.has(cls) ? magic.prepared : magic.known;
    for (const id of leveled) add(id, {});
    for (const id of magic.secrets || []) add(id, { source: "Magical Secrets" });
    if (cls === "warlock") {
      for (const [spellLevel, id] of Object.entries(magic.arcanum || {})) if (id) add(id, { use: "arcanum", arcanumLevel: Number(spellLevel), source: "Mystic Arcanum" });
      for (const entry of invocationSpells()) add(entry.id, entry);
    }
  }
  for (const entry of racialSpells()) add(entry.id, { ...entry, source: raceDisplayName() });
  return entries;
}

// Rituals a hero may cast without a slot: wizards from their spellbook, others from what they have ready.
function ritualSpells() {
  const magic = ensureMagic();
  const cls = player.classId;
  const ids = new Set();
  if (RITUAL_CASTERS.has(cls)) {
    const pool = cls === "wizard" ? magic.spellbook : PREPARED_CASTERS.has(cls) ? magic.prepared : magic.known;
    for (const id of pool) if (SPELLS[id]?.ritual) ids.add(id);
  }
  if (magic.pactBoon === "tome" && (magic.invocations || []).includes("book_of_ancient_secrets")) {
    for (const id of magic.rituals || []) if (SPELLS[id]?.ritual) ids.add(id);
  }
  return [...ids].map((id) => SPELLS[id]);
}

// ---------------------------------------------------------------- Resources

function freshSpellResources(record, level) {
  const kind = casterKind(record);
  const res = { slots: slotTableFor(record, level), pact: 0, pactLevel: 0, arcanum: {}, sorcery: 0, racial: {}, invocation: {}, arcaneRecovery: 0 };
  if (kind === "pact") {
    res.pact = pactSlotCount(level);
    res.pactLevel = pactSlotLevel(level);
    for (const [spellLevel, at] of Object.entries(ARCANUM_LEVELS)) if (level >= at) res.arcanum[spellLevel] = 1;
  }
  if (record.classId === "sorcerer") res.sorcery = sorceryPointsFor(level);
  if (record.classId === "wizard") res.arcaneRecovery = 1;
  for (const entry of racialSpells(record, level)) if (entry.use === "longRest") res.racial[entry.id] = 1;
  for (const [id, inv] of Object.entries(INVOCATIONS)) if (inv.use === "longRest") res.invocation[id] = 1;
  return res;
}

function maxSlots(level) {
  return slotTableFor(player, player.level)[level] || 0;
}

function slotsLeft(level) {
  if (classOf().slotTable === "pact") return level === player.res.pactLevel ? player.res.pact : 0;
  return player.res.slots?.[level] || 0;
}

function totalSlotsLeft() {
  if (classOf().slotTable === "pact") return player.res.pact || 0;
  return (player.res.slots || []).reduce((sum, count) => sum + (count || 0), 0);
}

// The slot levels a spell could be cast with right now.
function castLevelsFor(entry) {
  const spell = entry.spell;
  if (spell.level === 0) return [0];
  if (entry.use === "longRest") return (player.res.racial?.[spell.id] || player.res.invocation?.[entry.invocation] || 0) > 0 ? [entry.castLevel || spell.level] : [];
  if (entry.use === "atWill") return [entry.castLevel || spell.level];
  if (entry.use === "arcanum") return (player.res.arcanum?.[entry.arcanumLevel] || 0) > 0 ? [entry.arcanumLevel] : [];
  if (classOf().slotTable === "pact") return player.res.pact > 0 && player.res.pactLevel >= spell.level ? [player.res.pactLevel] : [];
  const levels = [];
  for (let level = spell.level; level <= 9; level += 1) if (slotsLeft(level) > 0) levels.push(level);
  return levels;
}

function spendSpellResource(entry, level) {
  const spell = entry.spell;
  if (spell.level === 0 || entry.use === "atWill" || entry.ritual) return true;
  if (entry.use === "longRest") {
    if (entry.invocation) player.res.invocation[entry.invocation] = 0;
    else player.res.racial[spell.id] = 0;
    return true;
  }
  if (entry.use === "arcanum") {
    player.res.arcanum[entry.arcanumLevel] = 0;
    return true;
  }
  if (classOf().slotTable === "pact") {
    if (player.res.pact < 1) return false;
    player.res.pact -= 1;
    return true;
  }
  if ((player.res.slots[level] || 0) < 1) return false;
  player.res.slots[level] -= 1;
  return true;
}

// Older saves stored one number of slots; they get a full set at the new levels.
function migrateResources() {
  const res = player.res || {};
  if (!Array.isArray(res.slots)) {
    const fresh = freshResources(player.record, player.level);
    player.res = { ...fresh, ...Object.fromEntries(Object.entries(res).filter(([key]) => !["slots", "arcaneRecovery"].includes(key))), slots: fresh.slots };
  }
  const fresh = freshSpellResources(player.record, player.level);
  for (const key of ["pact", "pactLevel", "sorcery"]) if (player.res[key] === undefined) player.res[key] = fresh[key];
  for (const key of ["arcanum", "racial", "invocation"]) if (!player.res[key]) player.res[key] = fresh[key];
}

// Arcane Recovery: slots with combined levels up to half the wizard's level, none 6th or higher.
function arcaneRecoveryBudget() {
  return Math.ceil(player.level / 2);
}

function recoverArcaneSlots(levels) {
  let budget = arcaneRecoveryBudget();
  const got = [];
  for (const level of levels.sort((a, b) => b - a)) {
    if (level >= 6 || level > budget) continue;
    if ((player.res.slots[level] || 0) >= maxSlots(level)) continue;
    player.res.slots[level] += 1;
    budget -= level;
    got.push(level);
  }
  return got;
}

// Arcane Recovery without asking: the biggest slots that fit, after a short rest.
function autoArcaneRecovery() {
  if (player.classId !== "wizard" || !player.res.arcaneRecovery) return [];
  let budget = arcaneRecoveryBudget();
  const got = [];
  for (let level = Math.min(5, budget); level >= 1; level -= 1) {
    while (level <= budget && (player.res.slots[level] || 0) < maxSlots(level)) {
      player.res.slots[level] += 1;
      budget -= level;
      got.push(level);
    }
  }
  if (got.length) player.res.arcaneRecovery = 0;
  return got;
}

// Font of Magic.
function convertSlotToPoints(level) {
  if (player.classId !== "sorcerer" || (player.res.slots[level] || 0) < 1) return false;
  player.res.slots[level] -= 1;
  player.res.sorcery = Math.min(sorceryPointsFor(), player.res.sorcery + level);
  return true;
}

function convertPointsToSlot(level) {
  const cost = SORCERY_POINT_COST[level];
  if (player.classId !== "sorcerer" || !cost || player.res.sorcery < cost || player.level < 2) return false;
  player.res.sorcery -= cost;
  player.res.slots[level] = (player.res.slots[level] || 0) + 1;
  return true;
}

// ---------------------------------------------------------------- Learning

// What still waits to be chosen after a level-up (or a fresh hero with no picks).
function magicChoicesOwed() {
  const magic = ensureMagic();
  const record = player.record || player;
  const cls = player.classId;
  const owed = { cantrips: 0, known: 0, spellbook: 0, prepared: 0, invocations: 0, metamagic: 0, arcanum: [], pactBoon: false, secrets: 0, tome: 0, swap: false, racialCantrip: false };
  if (!classOf().caster && !racialSpells().length) return owed;
  owed.cantrips = Math.max(0, cantripsKnownFor(record) - magic.cantrips.length);
  const known = spellsKnownFor(record);
  if (known !== null) owed.known = Math.max(0, known - magic.known.length);
  if (cls === "wizard") owed.spellbook = Math.max(0, spellbookSizeFor() - magic.spellbook.length);
  const prepared = preparedCountFor(record);
  if (prepared !== null) owed.prepared = Math.max(0, prepared - magic.prepared.length);
  if (cls === "warlock") {
    owed.invocations = Math.max(0, invocationsKnownFor() - magic.invocations.length);
    owed.pactBoon = player.level >= 3 && !magic.pactBoon;
    if (magic.pactBoon === "tome") owed.tome = Math.max(0, 3 - (magic.tome || []).length);
    for (const [spellLevel, at] of Object.entries(ARCANUM_LEVELS)) if (player.level >= at && !magic.arcanum[spellLevel]) owed.arcanum.push(Number(spellLevel));
  }
  if (cls === "sorcerer") owed.metamagic = Math.max(0, metamagicKnownFor() - magic.metamagic.length);
  if (cls === "bard") owed.secrets = Math.max(0, magicalSecretsFor() - magic.secrets.length);
  owed.swap = known !== null && player.level > 1 && magic.swapAt < player.level;
  owed.racialCantrip = hasTrait("elfCantrip") && !magic.racialCantrip;
  return owed;
}

function magicChoicesPending() {
  const owed = magicChoicesOwed();
  return owed.cantrips + owed.known + owed.spellbook + owed.invocations + owed.metamagic + owed.secrets + owed.tome + owed.arcanum.length + (owed.pactBoon ? 1 : 0) + (owed.racialCantrip ? 1 : 0);
}

// Spells a hero could pick for a given list ("cantrips", "known", "spellbook", "secrets", "tome", "arcanum6"...).
function learnableSpells(listKey) {
  const magic = ensureMagic();
  const cls = player.classId;
  const maxLevel = maxSpellLevelFor();
  const owned = new Set([...magic.cantrips, ...magic.known, ...magic.spellbook, ...magic.secrets, ...(magic.tome || [])]);
  let pool = [];
  if (listKey === "cantrips") pool = classSpellList(cls, 0);
  else if (listKey === "known" || listKey === "spellbook") pool = classSpellList(cls, maxLevel, 1);
  else if (listKey === "secrets") pool = anyClassSpellList(maxLevel, 0);
  else if (listKey === "tome") pool = anyClassSpellList(0);
  else if (listKey === "racialCantrip") pool = classSpellList("wizard", 0);
  else if (listKey.startsWith("arcanum")) {
    const level = Number(listKey.slice(7));
    pool = classSpellList("warlock", level, level);
  } else if (listKey === "prepared") {
    if (cls === "wizard") return magic.spellbook.map((id) => SPELLS[id]).filter(Boolean);
    pool = classSpellList(cls, maxLevel, 1);
  }
  return pool.filter((spell) => listKey === "prepared" || !owned.has(spell.id) || listKey === "racialCantrip");
}

// ---------------------------------------------------------------- Eldritch Invocations

const INVOCATIONS = {
  agonizing_blast: { name: "Agonizing Blast", text: "Add your Charisma modifier to each Eldritch Blast beam's damage.", needs: { cantrip: "eldritch_blast" } },
  armor_of_shadows: { name: "Armor of Shadows", text: "Cast Mage Armor on yourself at will, without a slot.", spell: "mage_armor" },
  ascendant_step: { name: "Ascendant Step", text: "Cast Levitate on yourself at will.", spell: "levitate", level: 9 },
  beast_speech: { name: "Beast Speech", text: "Cast Speak with Animals at will.", spell: "speak_with_animals" },
  beguiling_influence: { name: "Beguiling Influence", text: "You gain proficiency in Deception and Persuasion.", skills: ["deception", "persuasion"] },
  bewitching_whispers: { name: "Bewitching Whispers", text: "Cast Compulsion once with a warlock slot.", spell: "compulsion", use: "longRest", level: 7 },
  book_of_ancient_secrets: { name: "Book of Ancient Secrets", text: "Inscribe two 1st-level rituals in your Book of Shadows and cast them as rituals.", pact: "tome" },
  chains_of_carceri: { name: "Chains of Carceri", text: "Cast Hold Monster at will on a celestial, fiend or elemental.", spell: "hold_monster", level: 15, pact: "chain" },
  devils_sight: { name: "Devil's Sight", text: "You see normally in darkness, magical or not, out to 120 ft." },
  dreadful_word: { name: "Dreadful Word", text: "Cast Confusion once with a warlock slot.", spell: "confusion", use: "longRest", level: 7 },
  eldritch_sight: { name: "Eldritch Sight", text: "Cast Detect Magic at will.", spell: "detect_magic" },
  eldritch_spear: { name: "Eldritch Spear", text: "Eldritch Blast reaches 300 ft.", needs: { cantrip: "eldritch_blast" } },
  eyes_of_the_rune_keeper: { name: "Eyes of the Rune Keeper", text: "You can read all writing." },
  fiendish_vigor: { name: "Fiendish Vigor", text: "Cast False Life on yourself at will as a 1st-level spell.", spell: "false_life" },
  gaze_of_two_minds: { name: "Gaze of Two Minds", text: "Perceive through a willing humanoid's senses." },
  lifedrinker: { name: "Lifedrinker", text: "Your pact weapon deals extra necrotic damage equal to your Charisma modifier.", level: 12, pact: "blade" },
  mask_of_many_faces: { name: "Mask of Many Faces", text: "Cast Disguise Self at will.", spell: "disguise_self" },
  master_of_myriad_forms: { name: "Master of Myriad Forms", text: "Cast Alter Self at will.", spell: "alter_self", level: 15 },
  minions_of_chaos: { name: "Minions of Chaos", text: "Cast Conjure Elemental once with a warlock slot.", spell: "conjure_elemental", use: "longRest", level: 9 },
  mire_the_mind: { name: "Mire the Mind", text: "Cast Slow once with a warlock slot.", spell: "slow", use: "longRest", level: 5 },
  misty_visions: { name: "Misty Visions", text: "Cast Silent Image at will.", spell: "silent_image" },
  one_with_shadows: { name: "One with Shadows", text: "In dim light or darkness, stand still to become invisible until you move or act.", level: 5 },
  otherworldly_leap: { name: "Otherworldly Leap", text: "Cast Jump on yourself at will.", spell: "jump", level: 9 },
  repelling_blast: { name: "Repelling Blast", text: "Each Eldritch Blast beam that hits pushes the target 10 ft away.", needs: { cantrip: "eldritch_blast" } },
  sculptor_of_flesh: { name: "Sculptor of Flesh", text: "Cast Polymorph once with a warlock slot.", spell: "polymorph", use: "longRest", level: 7 },
  sign_of_ill_omen: { name: "Sign of Ill Omen", text: "Cast Bestow Curse once with a warlock slot.", spell: "bestow_curse", use: "longRest", level: 5 },
  thief_of_five_fates: { name: "Thief of Five Fates", text: "Cast Bane once with a warlock slot.", spell: "bane", use: "longRest" },
  thirsting_blade: { name: "Thirsting Blade", text: "Attack twice with your pact weapon when you take the Attack action.", level: 5, pact: "blade" },
  visions_of_distant_realms: { name: "Visions of Distant Realms", text: "Cast Arcane Eye at will.", spell: "arcane_eye", level: 15 },
  voice_of_the_chain_master: { name: "Voice of the Chain Master", text: "Speak through your familiar and perceive through its senses at any distance.", pact: "chain" },
  whispers_of_the_grave: { name: "Whispers of the Grave", text: "Cast Speak with Dead at will.", spell: "speak_with_dead", level: 9 },
  witch_sight: { name: "Witch Sight", text: "You see the true form of shapechangers and illusions within 30 ft.", level: 15 },
};

const PACT_BOONS = {
  blade: { name: "Pact of the Blade", text: "Your weapon is your pact weapon: you are proficient with it, and it counts as magical." },
  chain: { name: "Pact of the Chain", text: "You learn Find Familiar, and your familiar can take a special form: imp, pseudodragon, quasit or sprite." },
  tome: { name: "Pact of the Tome", text: "A Book of Shadows holds three cantrips from any class's list." },
};

function invocationAllowed(id, level = player.level, magic = player.magic) {
  const inv = INVOCATIONS[id];
  if (!inv) return false;
  if (inv.level && level < inv.level) return false;
  if (inv.pact && magic?.pactBoon !== inv.pact) return false;
  if (inv.needs?.cantrip && !(magic?.cantrips || []).includes(inv.needs.cantrip) && !(magic?.tome || []).includes(inv.needs.cantrip)) return false;
  return true;
}

function hasInvocation(id) {
  return player.classId === "warlock" && (player.magic?.invocations || []).includes(id);
}

// ---------------------------------------------------------------- Metamagic

const METAMAGIC = {
  careful: { name: "Careful Spell", cost: 1, text: "You and your allies automatically succeed on this spell's saving throw." },
  distant: { name: "Distant Spell", cost: 1, text: "Double the range; a touch spell reaches 30 ft." },
  empowered: { name: "Empowered Spell", cost: 1, text: "Reroll your lowest damage dice, up to your Charisma modifier." },
  extended: { name: "Extended Spell", cost: 1, text: "Double the duration, up to 24 hours." },
  heightened: { name: "Heightened Spell", cost: 3, text: "One target has disadvantage on its first save against the spell." },
  quickened: { name: "Quickened Spell", cost: 2, text: "Cast an action spell as a bonus action." },
  subtle: { name: "Subtle Spell", cost: 1, text: "Cast without words or gestures: it works inside Silence, and no one sees you cast." },
  twinned: { name: "Twinned Spell", cost: 0, text: "A single-target spell takes a second target. Costs the spell's level in points (1 for a cantrip)." },
};

function metamagicCost(id, spell, level) {
  if (id === "twinned") return Math.max(1, level || 0);
  return METAMAGIC[id].cost;
}

function metamagicAllowed(id, spell) {
  if (id === "quickened") return spell.cast === "action";
  if (id === "twinned") return spell.target === "creature" && !spell.area && !spell.noTwin;
  if (id === "extended") return !!(spell.duration || spell.minutes);
  if (id === "careful") return !!spell.save && !!spell.area;
  if (id === "heightened") return !!spell.save;
  if (id === "empowered") return !!(spell.attack?.dice || spell.save?.dice || spell.damage?.dice || spell.dealsDamage);
  if (id === "distant") return spell.rangeFeet > 0 || spell.range === "touch";
  return true;
}
