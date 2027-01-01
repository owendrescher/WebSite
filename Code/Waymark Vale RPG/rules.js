"use strict";
// The D&D 5e (2014) rules data and the small helpers that read a character.
// Loaded before app.js; helpers only touch `player` when they are called.

const ABILITIES = [
  { key: "str", name: "Strength" },
  { key: "dex", name: "Dexterity" },
  { key: "con", name: "Constitution" },
  { key: "int", name: "Intelligence" },
  { key: "wis", name: "Wisdom" },
  { key: "cha", name: "Charisma" },
];

const SKILLS = {
  acrobatics: { name: "Acrobatics", ability: "dex" },
  animal: { name: "Animal Handling", ability: "wis" },
  arcana: { name: "Arcana", ability: "int" },
  athletics: { name: "Athletics", ability: "str" },
  deception: { name: "Deception", ability: "cha" },
  history: { name: "History", ability: "int" },
  insight: { name: "Insight", ability: "wis" },
  intimidation: { name: "Intimidation", ability: "cha" },
  investigation: { name: "Investigation", ability: "int" },
  medicine: { name: "Medicine", ability: "wis" },
  nature: { name: "Nature", ability: "int" },
  perception: { name: "Perception", ability: "wis" },
  performance: { name: "Performance", ability: "cha" },
  persuasion: { name: "Persuasion", ability: "cha" },
  religion: { name: "Religion", ability: "int" },
  sleight: { name: "Sleight of Hand", ability: "dex" },
  stealth: { name: "Stealth", ability: "dex" },
  survival: { name: "Survival", ability: "wis" },
};
const SKILL_KEYS = Object.keys(SKILLS);

const TRAITS = {
  darkvision: ["Darkvision", "You see much further around you at night and underground."],
  superiorDarkvision: ["Superior Darkvision", "Your sight reaches very far at night and underground."],
  dwarvenResilience: ["Dwarven Resilience", "Advantage on saving throws against poison, and poison damage is halved."],
  dwarvenTraining: ["Dwarven Combat Training", "Proficient with battleaxes, handaxes and warhammers."],
  armorlessSpeed: ["Sturdy Stride", "Heavy armor never slows you down."],
  stonecunning: ["Stonecunning", "Advantage on History checks about stonework."],
  dwarvenToughness: ["Dwarven Toughness", "+1 maximum HP per level."],
  dwarvenArmor: ["Dwarven Armor Training", "Proficient with light and medium armor."],
  keenSenses: ["Keen Senses", "Proficient in Perception."],
  feyAncestry: ["Fey Ancestry", "Advantage on saving throws against being charmed."],
  elfTraining: ["Elf Weapon Training", "Proficient with longswords, shortswords, shortbows and longbows."],
  elfCantrip: ["Cantrip", "You know Fire Bolt, cast with Intelligence."],
  sunlightSensitivity: ["Sunlight Sensitivity", "Disadvantage on attacks and Perception in daylight."],
  gnomeCunning: ["Gnome Cunning", "Advantage on Intelligence, Wisdom and Charisma saving throws."],
  speakBeasts: ["Speak with Small Beasts", "Advantage on Animal Handling checks with small animals."],
  artificerLore: ["Artificer's Lore", "Advantage on History checks about magic and machinery."],
  skillVersatility: ["Skill Versatility", "Proficient in two skills of your choice."],
  menacing: ["Menacing", "Proficient in Intimidation."],
  relentless: ["Relentless Endurance", "Once per long rest, drop to 1 HP instead of 0."],
  savageAttacks: ["Savage Attacks", "Critical hits with melee weapons roll one extra weapon die."],
  lucky: ["Lucky", "When you roll a 1 on a d20, you reroll it."],
  brave: ["Brave", "Advantage on saving throws against being frightened."],
  nimble: ["Naturally Stealthy", "Advantage on Stealth when hiding in combat."],
  stoutResilience: ["Stout Resilience", "Advantage on saving throws against poison, and poison damage is halved."],
  hellishResistance: ["Hellish Resistance", "Fire damage is halved."],
  breathWeapon: ["Breath Weapon", "A short rest recharges a 2d6 breath, Dexterity or Constitution save for half. It grows with level."],
  draconicResistance: ["Draconic Resistance", "Damage of your ancestry's type is halved."],
  powerfulBuild: ["Powerful Build", "Carrying capacity doubled, and advantage on checks to lift, push or force heavy things."],
  stoneEndurance: ["Stone's Endurance", "Once per short rest, a hit of 5 or more is reduced by 1d12 + Constitution."],
  mountainBorn: ["Mountain Born", "Cold damage is halved."],
  smallFrame: ["Small", "You slip through tight spaces, but have disadvantage with Heavy weapons and on checks to force heavy things."],
};

const DRACONIC_ANCESTRIES = {
  black: { name: "Black", damage: "acid", save: "dex", color: "#3b3f46" },
  blue: { name: "Blue", damage: "lightning", save: "dex", color: "#3f6d9c" },
  brass: { name: "Brass", damage: "fire", save: "dex", color: "#b58f46" },
  bronze: { name: "Bronze", damage: "lightning", save: "dex", color: "#8f6a3a" },
  copper: { name: "Copper", damage: "acid", save: "dex", color: "#a8623d" },
  gold: { name: "Gold", damage: "fire", save: "dex", color: "#c9a23f" },
  green: { name: "Green", damage: "poison", save: "con", color: "#4f7d4c" },
  red: { name: "Red", damage: "fire", save: "dex", color: "#a33f33" },
  silver: { name: "Silver", damage: "cold", save: "con", color: "#a7b0b8" },
  white: { name: "White", damage: "cold", save: "con", color: "#d9dfe2" },
};

// `build` scales the sprite: h is height, w is shoulder width.
const RACES = {
  dragonborn: {
    name: "Dragonborn", size: "Medium", speed: 30, build: { h: 1.1, w: 1.1 }, skin: "#a33f33", hair: "#a33f33",
    blurb: "Proud dragon-blooded warriors with a breath weapon.",
    bonus: { str: 2, cha: 1 }, traits: ["breathWeapon", "draconicResistance"], languages: ["Common", "Draconic"],
  },
  dwarf: {
    name: "Dwarf", size: "Medium", speed: 25, build: { h: 0.84, w: 1.2 }, skin: "#bf815b", hair: "#7a4d30",
    blurb: "Stout folk of stone and forge, hard to poison and hard to move.",
    bonus: { con: 2 }, traits: ["darkvision", "dwarvenResilience", "dwarvenTraining", "armorlessSpeed", "stonecunning"], languages: ["Common", "Dwarvish"],
    subraces: {
      hill: { name: "Hill Dwarf", bonus: { wis: 1 }, traits: ["dwarvenToughness"] },
      mountain: { name: "Mountain Dwarf", bonus: { str: 2 }, traits: ["dwarvenArmor"] },
    },
  },
  elf: {
    name: "Elf", size: "Medium", speed: 30, build: { h: 1.04, w: 0.9 }, skin: "#dfbe93", hair: "#e8dfbd",
    blurb: "Graceful, long-lived and keen-eyed.",
    bonus: { dex: 2 }, traits: ["darkvision", "keenSenses", "feyAncestry"], skills: ["perception"], languages: ["Common", "Elvish"],
    subraces: {
      high: { name: "High Elf", bonus: { int: 1 }, traits: ["elfTraining", "elfCantrip"] },
      wood: { name: "Wood Elf", bonus: { wis: 1 }, speed: 35, traits: ["elfTraining"] },
      drow: { name: "Drow", bonus: { cha: 1 }, skin: "#5c5266", hair: "#e4e2ea", traits: ["superiorDarkvision", "sunlightSensitivity"] },
    },
  },
  gnome: {
    name: "Gnome", size: "Small", speed: 25, build: { h: 0.72, w: 0.82 }, skin: "#d9a871", hair: "#b5543d",
    blurb: "Small, curious and very hard to fool with magic.",
    bonus: { int: 2 }, traits: ["smallFrame", "darkvision", "gnomeCunning"], languages: ["Common", "Gnomish"],
    subraces: {
      forest: { name: "Forest Gnome", bonus: { dex: 1 }, traits: ["speakBeasts"] },
      rock: { name: "Rock Gnome", bonus: { con: 1 }, traits: ["artificerLore"] },
    },
  },
  halfelf: {
    name: "Half-Elf", size: "Medium", speed: 30, build: { h: 1.02, w: 0.96 }, skin: "#d9b088", hair: "#6a4a30",
    blurb: "Charismatic and adaptable, at home in two worlds.",
    bonus: { cha: 2 }, bonusChoice: 2, skillChoice: 2, traits: ["darkvision", "feyAncestry", "skillVersatility"], languages: ["Common", "Elvish"],
  },
  halforc: {
    name: "Half-Orc", size: "Medium", speed: 30, build: { h: 1.08, w: 1.14 }, skin: "#8a9a6a", hair: "#20251e",
    blurb: "Fierce, enduring and very hard to bring down.",
    bonus: { str: 2, con: 1 }, traits: ["darkvision", "menacing", "relentless", "savageAttacks"], skills: ["intimidation"], languages: ["Common", "Orc"],
  },
  halfling: {
    name: "Halfling", size: "Small", speed: 25, build: { h: 0.74, w: 0.86 }, skin: "#c99162", hair: "#5b3928",
    blurb: "Small, brave and impossibly lucky.",
    bonus: { dex: 2 }, traits: ["smallFrame", "lucky", "brave"], languages: ["Common", "Halfling"],
    subraces: {
      lightfoot: { name: "Lightfoot Halfling", bonus: { cha: 1 }, traits: ["nimble"] },
      stout: { name: "Stout Halfling", bonus: { con: 1 }, traits: ["stoutResilience"] },
    },
  },
  human: {
    name: "Human", size: "Medium", speed: 30, build: { h: 1, w: 1 }, skin: "#d7a878", hair: "#3a2a24",
    blurb: "Ambitious and versatile; found everywhere.",
    bonus: {}, traits: [], languages: ["Common", "Elvish"],
    subraces: {
      standard: { name: "Human", bonus: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 }, traits: [] },
      variant: { name: "Variant Human", note: "Starts with a feat, which you choose once you're in the world.", bonus: {}, bonusChoice: 2, skillChoice: 1, traits: ["skillVersatility"] },
    },
  },
  tiefling: {
    name: "Tiefling", size: "Medium", speed: 30, build: { h: 1.02, w: 0.96 }, skin: "#9b4b66", hair: "#1f2026",
    blurb: "Infernal heritage, sharp wits and a cool head in a fire.",
    bonus: { cha: 2, int: 1 }, traits: ["darkvision", "hellishResistance"], languages: ["Common", "Infernal"],
  },
  goliath: {
    name: "Goliath", size: "Medium", speed: 30, build: { h: 1.3, w: 1.22 }, skin: "#a3a39b", hair: "#2a2a2c",
    blurb: "Towering mountain folk. Medium by the rules, but they carry like something much larger.",
    bonus: { str: 2, con: 1 }, traits: ["powerfulBuild", "stoneEndurance", "mountainBorn"], skills: ["athletics"], languages: ["Common", "Giant"],
  },
};

const ARMOR_ALL = ["light", "medium", "heavy", "shield"];
const SIMPLE = ["simple"];
const SIMPLE_MARTIAL = ["simple", "martial"];

const CLASSES = {
  barbarian: {
    name: "Barbarian", hitDie: 12, primary: "str", saves: ["str", "con"], skillCount: 2,
    skills: ["animal", "athletics", "intimidation", "nature", "perception", "survival"],
    armor: ["light", "medium", "shield"], weapons: SIMPLE_MARTIAL,
    kit: { weapon: "greataxe", ranged: "handaxe", extra: ["healing_potion", "healing_potion"] },
    blurb: "Rage through anything. Huge hit points, no armor needed.",
    abilities: ["rage", "reckless"],
    features: [[1, "Rage", "Twice per long rest: +2 melee damage, physical damage halved, advantage on Strength."], [1, "Unarmored Defense", "AC is 10 + Dexterity + Constitution without armor."], [2, "Reckless Attack", "Advantage on your next melee attack; the enemy has advantage on you."]],
  },
  bard: {
    name: "Bard", hitDie: 8, primary: "cha", caster: "cha", slotTable: "full", saves: ["dex", "cha"], skillCount: 3,
    skills: SKILL_KEYS, armor: ["light"], weapons: ["simple", "rapier", "longsword", "shortsword", "hand_crossbow"],
    kit: { weapon: "rapier", ranged: "light_crossbow", armor: "leather_armor", extra: ["healing_potion", "healing_potion"] },
    blurb: "Magic through words and music. Good at every skill.",
    abilities: [],
    features: [[1, "Spellcasting", "Charisma magic. You know a set number of bard spells and can swap one each level. Rituals need no slot."], [10, "Magical Secrets", "Learn two spells from any class's list (again at 14th and 18th)."], [2, "Jack of All Trades", "Add half your proficiency bonus to checks you are not proficient in."], [3, "Expertise", "Double proficiency in two skills you choose on your sheet."]],
  },
  cleric: {
    name: "Cleric", hitDie: 8, primary: "wis", caster: "wis", slotTable: "full", saves: ["wis", "cha"], skillCount: 2,
    skills: ["history", "insight", "medicine", "persuasion", "religion"], armor: ["light", "medium", "shield"], weapons: SIMPLE,
    kit: { weapon: "iron_mace", ranged: "light_crossbow", armor: "chain_shirt", shield: "wooden_shield", extra: ["healing_potion", "healing_potion"] },
    blurb: "Divine healer and armored warrior of a chosen god.",
    abilities: [],
    features: [[1, "Spellcasting", "Wisdom magic. You prepare cleric spells each day: Wisdom modifier + level. Rituals need no slot."]],
  },
  druid: {
    name: "Druid", hitDie: 8, primary: "wis", caster: "wis", slotTable: "full", saves: ["int", "wis"], skillCount: 2,
    skills: ["arcana", "animal", "insight", "medicine", "nature", "perception", "religion", "survival"], armor: ["light", "medium", "shield"],
    weapons: ["quarterstaff", "scimitar", "dagger", "sling", "iron_mace"],
    kit: { weapon: "scimitar", armor: "leather_armor", shield: "wooden_shield", extra: ["healing_potion", "healing_potion"] },
    blurb: "Wielder of the wild's magic, healer and storm-caller.",
    abilities: [],
    features: [[1, "Spellcasting", "Wisdom magic. You prepare druid spells each day: Wisdom modifier + level. Rituals need no slot."]],
  },
  fighter: {
    name: "Fighter", hitDie: 10, primary: "str", saves: ["str", "con"], skillCount: 2,
    skills: ["acrobatics", "animal", "athletics", "history", "insight", "intimidation", "perception", "survival"], armor: ARMOR_ALL, weapons: SIMPLE_MARTIAL,
    kit: { weapon: "longsword", ranged: "shortbow", armor: "chain_shirt", shield: "wooden_shield", trinket: "traveler_cloak", extra: ["healing_potion", "healing_potion"] },
    blurb: "Master of weapons and armor who keeps going after others stop.",
    abilities: ["second_wind", "action_surge"],
    features: [[1, "Second Wind", "Once per short rest, heal 1d10 + level."], [2, "Action Surge", "Once per short rest, act again immediately."]],
  },
  monk: {
    name: "Monk", hitDie: 8, primary: "dex", saves: ["str", "dex"], skillCount: 2,
    skills: ["acrobatics", "athletics", "history", "insight", "religion", "stealth"], armor: [], weapons: ["simple", "shortsword"],
    kit: { weapon: "shortsword", ranged: "dagger", extra: ["healing_potion", "healing_potion"] },
    blurb: "Lightning hands and an unbreakable focus. No armor at all.",
    abilities: ["martial_arts", "flurry"],
    features: [[1, "Martial Arts", "Weapon strikes can use Dexterity, and each one is followed by a free 1d4 unarmed strike."], [1, "Unarmored Defense", "AC is 10 + Dexterity + Wisdom without armor or a shield."], [2, "Flurry of Blows", "Spend 1 ki for two extra unarmed strikes."]],
  },
  paladin: {
    name: "Paladin", hitDie: 10, primary: "str", caster: "cha", slotTable: "half", saves: ["wis", "cha"], skillCount: 2,
    skills: ["athletics", "insight", "intimidation", "medicine", "persuasion", "religion"], armor: ARMOR_ALL, weapons: SIMPLE_MARTIAL,
    kit: { weapon: "longsword", ranged: "handaxe", armor: "chain_shirt", shield: "wooden_shield", extra: ["healing_potion", "healing_potion"] },
    blurb: "A holy warrior bound by an oath, healing and smiting.",
    abilities: ["lay_on_hands"],
    features: [[1, "Lay on Hands", "A pool of 5 HP per level, spent as healing."], [2, "Spellcasting", "Charisma magic. You prepare paladin spells: Charisma modifier + half your level."], [2, "Divine Smite", "After a melee hit, spend a slot: 2d8 radiant, +1d8 per slot level above 1st (max 5d8), +1d8 against undead and fiends."]],
  },
  ranger: {
    name: "Ranger", hitDie: 10, primary: "dex", caster: "wis", slotTable: "half", saves: ["str", "dex"], skillCount: 3,
    skills: ["animal", "athletics", "insight", "investigation", "nature", "perception", "stealth", "survival"], armor: ["light", "medium", "shield"], weapons: SIMPLE_MARTIAL,
    kit: { weapon: "shortsword", ranged: "longbow", armor: "leather_armor", extra: ["healing_potion", "healing_potion"] },
    blurb: "Wilderness hunter with a bow and a tracker's eye.",
    abilities: [],
    features: [[1, "Natural Explorer", "Advantage on Survival checks to follow tracks."], [2, "Spellcasting", "Wisdom magic. You know a set number of ranger spells and can swap one each level."]],
  },
  rogue: {
    name: "Rogue", hitDie: 8, primary: "dex", saves: ["dex", "int"], skillCount: 4,
    skills: ["acrobatics", "athletics", "deception", "insight", "intimidation", "investigation", "perception", "performance", "persuasion", "sleight", "stealth"],
    armor: ["light"], weapons: ["simple", "longsword", "rapier", "shortsword", "hand_crossbow"],
    kit: { weapon: "rapier", ranged: "shortbow", armor: "leather_armor", trinket: "guard_lantern", extra: ["healing_potion", "healing_potion"] },
    blurb: "Skills for everything, and a deadly strike when you have the edge.",
    abilities: [], expertiseAt1: 2,
    features: [[1, "Sneak Attack", "With advantage and a finesse or ranged weapon, add 1d6 per 2 levels (rounded up)."], [1, "Expertise", "Double proficiency in two skills."], [2, "Cunning Action", "Hiding in combat no longer ends your turn."]],
  },
  sorcerer: {
    name: "Sorcerer", hitDie: 6, primary: "cha", caster: "cha", slotTable: "full", saves: ["con", "cha"], skillCount: 2,
    skills: ["arcana", "deception", "insight", "intimidation", "persuasion", "religion"], armor: [], weapons: ["dagger", "dart", "sling", "quarterstaff", "light_crossbow"],
    kit: { weapon: "dagger", ranged: "light_crossbow", extra: ["healing_potion", "healing_potion"] },
    blurb: "Magic in the blood: raw, explosive power.",
    abilities: [], mageArmor: true,
    features: [[1, "Spellcasting", "Charisma magic. You know a set number of sorcerer spells and can swap one each level."], [1, "Draconic Hide", "Without armor, AC is 13 + Dexterity."], [2, "Font of Magic", "Sorcery points equal to your level: turn slots into points and points into slots."], [3, "Metamagic", "Two Metamagic options to bend your spells (a third at 10th, a fourth at 17th)."]],
  },
  warlock: {
    name: "Warlock", hitDie: 8, primary: "cha", caster: "cha", slotTable: "pact", saves: ["wis", "cha"], skillCount: 2,
    skills: ["arcana", "deception", "history", "intimidation", "investigation", "nature", "religion"], armor: ["light"], weapons: SIMPLE,
    kit: { weapon: "dagger", ranged: "light_crossbow", armor: "leather_armor", extra: ["healing_potion", "healing_potion"] },
    blurb: "A pact with something vast. Few spells, recovered on a short rest.",
    abilities: [],
    features: [[1, "Pact Magic", "Charisma magic. Few slots, all of your highest level, and they return on a short rest."], [2, "Eldritch Invocations", "Secrets that sharpen your blast or grant spells at will."], [3, "Pact Boon", "Blade, Chain or Tome."], [11, "Mystic Arcanum", "One 6th-level spell once per long rest (7th at 13, 8th at 15, 9th at 17)."]],
  },
  wizard: {
    name: "Wizard", hitDie: 6, primary: "int", caster: "int", slotTable: "full", saves: ["int", "wis"], skillCount: 2,
    skills: ["arcana", "history", "insight", "investigation", "medicine", "religion"], armor: [], weapons: ["dagger", "dart", "sling", "quarterstaff", "light_crossbow"],
    kit: { weapon: "quarterstaff", ranged: "dagger", extra: ["healing_potion", "healing_potion"] },
    blurb: "Scholar of the arcane, fragile and devastating.",
    abilities: [],
    features: [[1, "Spellcasting", "Intelligence magic. Your spellbook grows by two spells a level; you prepare Intelligence modifier + level of them. Rituals from the book need no slot."], [1, "Arcane Recovery", "Once a day, a short rest restores slots with combined levels up to half your level (none 6th or higher)."]],
  },
};

const BACKGROUNDS = {
  acolyte: { name: "Acolyte", skills: ["insight", "religion"], feature: "Shelter of the Faithful", text: "Raised in service to a temple." },
  charlatan: { name: "Charlatan", skills: ["deception", "sleight"], feature: "False Identity", text: "You have always had a way with marks." },
  criminal: { name: "Criminal", skills: ["deception", "stealth"], feature: "Criminal Contact", text: "You know how the other side lives." },
  entertainer: { name: "Entertainer", skills: ["acrobatics", "performance"], feature: "By Popular Demand", text: "You thrive in front of a crowd." },
  folkhero: { name: "Folk Hero", skills: ["animal", "survival"], feature: "Rustic Hospitality", text: "Common folk still tell your story." },
  artisan: { name: "Guild Artisan", skills: ["insight", "persuasion"], feature: "Guild Membership", text: "A trade in your hands and a guild at your back." },
  hermit: { name: "Hermit", skills: ["medicine", "religion"], feature: "Discovery", text: "Years alone taught you something unusual." },
  noble: { name: "Noble", skills: ["history", "persuasion"], feature: "Position of Privilege", text: "Born to a name that opens doors." },
  outlander: { name: "Outlander", skills: ["athletics", "survival"], feature: "Wanderer", text: "You grew up far from any road." },
  sage: { name: "Sage", skills: ["arcana", "history"], feature: "Researcher", text: "A life among books and questions." },
  sailor: { name: "Sailor", skills: ["athletics", "perception"], feature: "Ship's Passage", text: "Years of rope, rain and open water." },
  soldier: { name: "Soldier", skills: ["athletics", "intimidation"], feature: "Military Rank", text: "You served, and it still shows." },
  urchin: { name: "Urchin", skills: ["sleight", "stealth"], feature: "City Secrets", text: "You survived on the streets, alone." },
};

const ALIGNMENTS = ["Lawful Good", "Neutral Good", "Chaotic Good", "Lawful Neutral", "True Neutral", "Chaotic Neutral", "Lawful Evil", "Neutral Evil", "Chaotic Evil"];

// kind: attack (spell attack), save (enemy saves), heal, missile, or special.
const COMBAT_ABILITIES = {
  second_wind: { name: "Second Wind", level: 1, res: "secondWind", kind: "special", text: "Bonus action. Heal 1d10 + your level." },
  action_surge: { name: "Action Surge", level: 2, res: "actionSurge", kind: "special", free: true, text: "Gain one more action this turn." },
  rage: { name: "Rage", level: 1, res: "rage", kind: "special", text: "Bonus action. +2 Strength melee damage, and damage you take is halved." },
  reckless: { name: "Reckless", level: 2, kind: "special", free: true, text: "Advantage on Strength melee attacks this turn; attacks against you have advantage until your next turn." },
  martial_arts: { name: "Martial Arts", level: 1, kind: "special", text: "After the Attack action, one unarmed strike as a bonus action." },
  flurry: { name: "Flurry of Blows", level: 2, res: "ki", kind: "special", text: "1 ki: two unarmed strikes as a bonus action, after the Attack action." },
  lay_on_hands: { name: "Lay on Hands", level: 1, res: "layOnHands", kind: "special", text: "Spend your healing pool." },
  breath_weapon: { name: "Breath Weapon", level: 1, res: "breath", kind: "breath", text: "A 15-ft cone (or 30-ft line): 2d6, save for half." },
};


// ---------------------------------------------------------------- Character maths

function raceOf(record = player) {
  return RACES[record.raceId] || RACES.human;
}

function subraceOf(record = player) {
  return raceOf(record).subraces?.[record.subraceId] || null;
}

function classOf(record = player) {
  return CLASSES[record.classId] || CLASSES.fighter;
}

function raceDisplayName(record = player) {
  return subraceOf(record)?.name || raceOf(record).name;
}

function hasTrait(id, record = player) {
  return raceOf(record).traits.includes(id) || !!subraceOf(record)?.traits.includes(id);
}

function raceTraitIds(record = player) {
  return [...raceOf(record).traits, ...(subraceOf(record)?.traits || [])];
}

// Fixed racial bonuses plus any free choices (Half-Elf, Variant Human).
function racialBonuses(record) {
  const race = raceOf(record);
  const sub = subraceOf(record);
  const totals = {};
  for (const source of [race.bonus, sub?.bonus]) {
    for (const [key, amount] of Object.entries(source || {})) totals[key] = (totals[key] || 0) + amount;
  }
  for (const key of (record.bonusChoices || []).slice(0, racialChoiceCount(record))) totals[key] = (totals[key] || 0) + 1;
  return totals;
}

function racialChoiceCount(record) {
  return raceOf(record).bonusChoice || subraceOf(record)?.bonusChoice || 0;
}

function racialSkillChoiceCount(record) {
  return raceOf(record).skillChoice || subraceOf(record)?.skillChoice || 0;
}

function finalAbilityScores(record) {
  const bonus = racialBonuses(record);
  const scores = {};
  for (const { key } of ABILITIES) scores[key] = (record.baseStats?.[key] ?? 10) + (bonus[key] || 0);
  return scores;
}

// Skills a character gets without choosing them.
function grantedSkills(record) {
  return [...new Set([...(raceOf(record).skills || []), ...(BACKGROUNDS[record.backgroundId]?.skills || [])])];
}

function allSkillProficiencies(record) {
  return [...new Set([...grantedSkills(record), ...(record.classSkills || []), ...(record.raceSkills || [])])];
}

function abilityMod(key) {
  return numericMod(player.stats[key]);
}

function skillProficiencyRank(key) {
  if (player.expertise?.includes(key)) return 2;
  return player.skills?.includes(key) ? 1 : 0;
}

function skillModifier(key) {
  const rank = skillProficiencyRank(key);
  let bonus = abilityMod(SKILLS[key].ability) + rank * player.proficiencyBonus;
  if (rank === 0 && player.classId === "bard" && player.level >= 2) bonus += Math.floor(player.proficiencyBonus / 2);
  bonus += equippedSkillBonus(key);
  return bonus;
}

function saveModifier(key) {
  return abilityMod(key) + (classOf().saves.includes(key) ? player.proficiencyBonus : 0);
}

function passivePerception() {
  return 10 + skillModifier("perception");
}

function spellAbility() {
  return classOf().caster || (hasTrait("elfCantrip") ? "int" : null);
}

function spellAttackBonus() {
  const ability = spellAbility();
  return ability ? abilityMod(ability) + player.proficiencyBonus : 0;
}

function spellSaveDc() {
  const ability = spellAbility();
  return ability ? 8 + abilityMod(ability) + player.proficiencyBonus : 0;
}

// Total spell slots of every level (Pact Magic slots for a warlock).
function maxSpellSlots(record = player, level = player.level) {
  if (classOf(record).slotTable === "pact") return pactSlotCount(level);
  return slotTableFor(record, level).reduce((sum, count) => sum + count, 0);
}

function maxHitPointsFor(record, level, scores) {
  const die = classOf(record).hitDie;
  const conMod = numericMod(scores.con);
  const perLevel = Math.floor(die / 2) + 1 + conMod;
  const tough = hasTrait("dwarvenToughness", record) ? level : 0;
  const magic = record === player.record && typeof activeHeroMods === "function" ? activeHeroMods().maxHp || 0 : 0;
  return Math.max(1, die + conMod) + Math.max(1, perLevel) * (level - 1) + tough + magic;
}

function carryCapacity() {
  return player.stats.str * 15 * (hasTrait("powerfulBuild") ? 2 : 1);
}

function darkvisionRange() {
  const lasting = typeof activeHeroMods === "function" ? activeHeroMods() : {};
  if (lasting.light) return Math.max(lasting.light, hasTrait("superiorDarkvision") ? 2.3 : 1);
  if (hasTrait("superiorDarkvision") || lasting.darkvision === "superior") return 2.3;
  if (lasting.darkvision) return 1.6;
  return hasTrait("darkvision") ? 1.6 : 1;
}

function isDaylight() {
  const hour = (worldClock / 60) % 24;
  return gameMode === "world" && hour >= 6 && hour < 19;
}

function halvesDamageOfType(type) {
  if (!type) return false;
  if (type === "poison" && (hasTrait("dwarvenResilience") || hasTrait("stoutResilience"))) return true;
  if (type === "fire" && hasTrait("hellishResistance")) return true;
  if (type === "cold" && hasTrait("mountainBorn")) return true;
  if (activeHeroMods().resist?.includes(type)) return true;
  return hasTrait("draconicResistance") && DRACONIC_ANCESTRIES[player.draconic]?.damage === type;
}

function weaponIsProficient(item) {
  if (!item) return true;
  const allowed = classOf().weapons;
  if (allowed.includes(item.id) || allowed.includes(item.baseId) || allowed.includes(item.category)) return true;
  if (hasTrait("elfTraining") && ["longsword", "shortsword", "shortbow", "longbow"].includes(item.id)) return true;
  return hasTrait("dwarvenTraining") && ["battleaxe", "handaxe", "warhammer"].includes(item.id);
}

function armorIsProficient(item) {
  if (!item) return true;
  const type = item.slot === "shield" ? "shield" : item.armorType;
  if (!type) return true;
  if (classOf().armor.includes(type)) return true;
  return hasTrait("dwarvenArmor") && (type === "light" || type === "medium");
}

function wearingUnprofessedArmor() {
  return !armorIsProficient(getEquippedItem("armor")) || !armorIsProficient(getEquippedItem("shield"));
}

// Everything that grants advantage or disadvantage on a d20, with its reason.
function rollEdges(ability, options = {}) {
  const adv = [];
  const dis = [];
  const tags = options.tags || [];
  const skill = options.skill;
  if ((options.attack || ability === "str" || ability === "dex") && wearingUnprofessedArmor()) dis.push("armor you aren't trained in");
  if (skill === "stealth" && getEquippedItem("armor")?.stealthDis && !(getEquippedItem("armor").armorType === "medium" && hasFeat("mediummaster"))) dis.push("noisy armor");
  if ((skill === "perception" || options.attack) && hasTrait("sunlightSensitivity") && isDaylight()) dis.push("sunlight");
  if (tags.includes("stone") && hasTrait("stonecunning")) adv.push("Stonecunning");
  if (tags.includes("craft") && hasTrait("artificerLore")) adv.push("Artificer's Lore");
  if (tags.includes("smallBeast") && hasTrait("speakBeasts")) adv.push("Speak with Small Beasts");
  if (tags.includes("heavy")) {
    if (hasTrait("powerfulBuild")) adv.push("Powerful Build");
    if (raceOf().size === "Small") dis.push("your small frame");
  }
  if (tags.includes("tracking") && player.classId === "ranger") adv.push("Natural Explorer");
  if (tags.includes("hide") && hasTrait("nimble")) adv.push("Naturally Stealthy");
  if (options.save) {
    if (tags.includes("poison") && (hasTrait("dwarvenResilience") || hasTrait("stoutResilience"))) adv.push("poison resilience");
    if (tags.includes("fear") && hasTrait("brave")) adv.push("Brave");
    if (tags.includes("charm") && hasTrait("feyAncestry")) adv.push("Fey Ancestry");
    if (["int", "wis", "cha"].includes(ability) && tags.includes("magic") && hasTrait("gnomeCunning")) adv.push("Gnome Cunning");
  }
  if (ability === "str" && !options.attack && typeof combatState !== "undefined" && combatState?.raging) adv.push("Rage");
  if (typeof activeHeroMods === "function") {
    const lasting = activeHeroMods();
    const statusEdge = statusMods(player);
    if (skill && (lasting.skillAdv || []).some((entry) => entry === skill || entry === SKILLS[skill]?.ability)) adv.push("magic");
    if (!options.attack && !options.save && (lasting.checkAdv || []).includes(ability)) adv.push("magic");
    if (options.save && (lasting.saveAdv || []).includes(ability)) adv.push("magic");
    if (!options.attack && !options.save && (statusEdge.checkDis || (lasting.checkDis && !skill))) dis.push("condition");
    if (skill && (lasting.skillDis || []).includes(skill)) dis.push("magic");
  }
  if (options.adv) adv.push(options.adv === true ? "advantage" : options.adv);
  if (options.dis) dis.push(options.dis === true ? "disadvantage" : options.dis);
  return { adv, dis };
}

function freshResources(record = player, level = player.level) {
  const cls = classOf(record);
  const res = {
    ...freshSpellResources(record, level),
    secondWind: record.classId === "fighter" ? 1 : 0,
    actionSurge: record.classId === "fighter" && level >= 2 ? 1 : 0,
    rage: record.classId === "barbarian" ? (level >= 6 ? 4 : level >= 3 ? 3 : 2) : 0,
    ki: record.classId === "monk" && level >= 2 ? level : 0,
    layOnHands: record.classId === "paladin" ? level * 5 : 0,
    breath: record.raceId === "dragonborn" ? 1 : 0,
    stoneEndurance: record.raceId === "goliath" ? 1 : 0,
    relentless: record.raceId === "halforc" ? 1 : 0,
  };
  void cls;
  return res;
}

function availableCombatAbilities() {
  const ids = [...classOf().abilities];
  if (raceOf().traits.includes("breathWeapon")) ids.push("breath_weapon");
  return ids.filter((id) => player.level >= COMBAT_ABILITIES[id].level).map((id) => ({ id, ...COMBAT_ABILITIES[id] }));
}

function restoreOnShortRest() {
  const full = freshResources();
  const res = player.res;
  res.secondWind = full.secondWind;
  res.actionSurge = full.actionSurge;
  res.breath = full.breath;
  res.stoneEndurance = full.stoneEndurance;
  res.ki = full.ki;
  if (classOf().slotTable === "pact") {
    res.pact = full.pact;
    res.pactLevel = full.pactLevel;
  }
  const recovered = autoArcaneRecovery();
  if (recovered.length) logEvent("Magic", `Arcane Recovery restores ${recovered.map((level) => SPELL_LEVEL_NAMES[level]).join(", ")}-level slot${recovered.length > 1 ? "s" : ""}.`);
  player.restEpoch = (player.restEpoch || 0) + 1;
}

function restoreOnLongRest() {
  player.res = freshResources();
  if (player.magic) player.magic.prepLocked = false;
  player.exhaustion = Math.max(0, (player.exhaustion || 0) - 1);
  player.hp = player.maxHp;
  const dice = player.level;
  player.hitDiceLeft = Math.min(dice, (player.hitDiceLeft || 0) + Math.max(1, Math.floor(dice / 2)));
  player.restEpoch = (player.restEpoch || 0) + 1;
}
