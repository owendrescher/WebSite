"use strict";
// Premade heroes, one per class, built the way an experienced player would:
// the right race for the job, the main ability first, sensible skills, the best
// gear the game has for them, and spells picked from the class favourites.

const DEV_BACKUP_KEY = "waymark-vale.dev-backup";

// asi: where ability increases go, in order, until each reaches 20.
const PRESETS = {
  barbarian: {
    name: "Brakka Stonefist", gender: "Woman", pronouns: "she/her", raceId: "halforc", subraceId: null, background: "outlander", alignment: "Chaotic Good",
    stats: { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 }, classSkills: ["perception", "animal"],
    asi: ["str", "con", "dex"], gear: { weapon: "greataxe", ranged: "handaxe", trinket: "climbing_cord" },
  },
  bard: {
    name: "Lyra Vane", gender: "Woman", pronouns: "she/her", raceId: "halfelf", subraceId: null, bonusChoices: ["dex", "con"], background: "entertainer", alignment: "Chaotic Good",
    stats: { str: 8, dex: 14, con: 13, int: 10, wis: 12, cha: 15 }, classSkills: ["persuasion", "deception", "insight"], raceSkills: ["perception", "stealth"],
    expertise: { 3: ["persuasion", "deception"], 10: ["perception", "insight"] },
    asi: ["cha", "dex", "con"], gear: { weapon: "rapier", ranged: "light_crossbow", armor: "leather_armor", trinket: "silver_tongue" },
  },
  cleric: {
    name: "Brother Odo", gender: "Man", pronouns: "he/him", raceId: "dwarf", subraceId: "hill", background: "acolyte", alignment: "Lawful Good",
    stats: { str: 13, dex: 10, con: 14, int: 8, wis: 15, cha: 12 }, classSkills: ["medicine", "persuasion"],
    asi: ["wis", "con", "str"], gear: { weapon: "iron_mace", ranged: "light_crossbow", armor: "wardens_hauberk", shield: "ember_ward", trinket: "holy_symbol" },
  },
  druid: {
    name: "Wren Ashgrove", gender: "Woman", pronouns: "she/her", raceId: "elf", subraceId: "wood", background: "hermit", alignment: "True Neutral",
    stats: { str: 8, dex: 13, con: 14, int: 12, wis: 15, cha: 10 }, classSkills: ["nature", "animal"],
    asi: ["wis", "con", "dex"], gear: { weapon: "scimitar", armor: "wardens_hauberk", shield: "ember_ward", trinket: "beast_whistle" },
  },
  fighter: {
    name: "Ser Garrick Vale", gender: "Man", pronouns: "he/him", raceId: "human", subraceId: "variant", bonusChoices: ["str", "con"], background: "soldier", alignment: "Lawful Good",
    stats: { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 }, classSkills: ["perception", "survival"], raceSkills: ["insight"],
    asi: ["str", "con", "dex"], gear: { weapon: "oathkeeper", ranged: "stormdraw", armor: "chain_mail", shield: "ember_ward", trinket: "owl_pendant" },
  },
  monk: {
    name: "Tamsin Quietfoot", gender: "Woman", pronouns: "she/her", raceId: "elf", subraceId: "wood", background: "hermit", alignment: "Lawful Neutral",
    stats: { str: 12, dex: 15, con: 13, int: 8, wis: 14, cha: 10 }, classSkills: ["acrobatics", "stealth"],
    asi: ["dex", "wis", "con"], gear: { weapon: "shortsword", ranged: "dagger", trinket: "quiet_ring" },
  },
  paladin: {
    name: "Dame Ysolde Brand", gender: "Woman", pronouns: "she/her", raceId: "dragonborn", subraceId: null, draconic: "gold", background: "noble", alignment: "Lawful Good",
    stats: { str: 15, dex: 10, con: 13, int: 8, wis: 12, cha: 14 }, classSkills: ["athletics", "insight"],
    asi: ["str", "cha", "con"], gear: { weapon: "oathkeeper", ranged: "handaxe", armor: "chain_mail", shield: "ember_ward", trinket: "lucky_coin" },
  },
  ranger: {
    name: "Fenn Longshot", gender: "Man", pronouns: "he/him", raceId: "elf", subraceId: "wood", background: "outlander", alignment: "Neutral Good",
    stats: { str: 12, dex: 15, con: 13, int: 10, wis: 14, cha: 8 }, classSkills: ["stealth", "nature", "investigation"],
    asi: ["dex", "wis", "con"], gear: { weapon: "thornbite", ranged: "stormdraw", armor: "wardens_hauberk", trinket: "hunters_horn" },
  },
  rogue: {
    name: "Pip Underbough", gender: "Man", pronouns: "he/him", raceId: "halfling", subraceId: "lightfoot", background: "criminal", alignment: "Chaotic Neutral",
    stats: { str: 8, dex: 15, con: 14, int: 12, wis: 13, cha: 10 }, classSkills: ["acrobatics", "perception", "sleight", "investigation"],
    expertise: { 1: ["stealth", "perception"], 6: ["sleight", "acrobatics"] },
    asi: ["dex", "con", "wis"], gear: { weapon: "thornbite", ranged: "shortbow", armor: "leather_armor", trinket: "thieves_gloves" },
  },
  sorcerer: {
    name: "Vexa Emberline", gender: "Woman", pronouns: "she/her", raceId: "tiefling", subraceId: null, background: "sage", alignment: "Chaotic Neutral",
    stats: { str: 8, dex: 13, con: 14, int: 10, wis: 12, cha: 15 }, classSkills: ["persuasion", "insight"],
    asi: ["cha", "con", "dex"], gear: { weapon: "dagger", ranged: "light_crossbow", trinket: "sage_lens" },
  },
  warlock: {
    name: "Corvin Hollowe", gender: "Man", pronouns: "he/him", raceId: "halfelf", subraceId: null, bonusChoices: ["con", "dex"], background: "charlatan", alignment: "Neutral",
    stats: { str: 8, dex: 13, con: 14, int: 10, wis: 12, cha: 15 }, classSkills: ["arcana", "intimidation"], raceSkills: ["perception", "stealth"],
    asi: ["cha", "con", "dex"], gear: { weapon: "dagger", ranged: "light_crossbow", armor: "leather_armor", trinket: "silver_tongue" },
  },
  wizard: {
    name: "Aldous Quill", gender: "Man", pronouns: "he/him", raceId: "elf", subraceId: "high", background: "sage", alignment: "Neutral Good",
    stats: { str: 8, dex: 13, con: 14, int: 15, wis: 12, cha: 10 }, classSkills: ["investigation", "medicine"],
    asi: ["int", "con", "dex"], gear: { weapon: "quarterstaff", ranged: "light_crossbow", trinket: "seeker_lens" },
  },
  artificer: {
    name: "Tamsin Cogwell", gender: "Woman", pronouns: "she/her", raceId: "gnome", subraceId: "rock", background: "sage", alignment: "Neutral Good",
    stats: { str: 8, dex: 14, con: 13, int: 15, wis: 12, cha: 10 }, classSkills: ["investigation", "perception"],
    asi: ["int", "con", "dex"], gear: { weapon: "quarterstaff", ranged: "light_crossbow", armor: "scale_mail", shield: "shield", trinket: "seeker_lens" },
  },
};

// Magic weapons stand in for the plain ones they're based on.
const PRESET_BASE_IDS = { oathkeeper: "longsword", thornbite: "rapier", stormdraw: "longbow", widows_kiss: "dagger" };

function presetRecord(classId, subclassId) {
  const p = PRESETS[classId];
  const record = {
    name: p.name, gender: p.gender, pronouns: p.pronouns, raceId: p.raceId, subraceId: p.subraceId, draconic: p.draconic || "red",
    classId, subclassId: subclassId || PRESET_SUBCLASSES[classId], picks: {}, backgroundId: p.background, alignment: p.alignment === "Neutral" ? "True Neutral" : p.alignment, method: "standard",
    baseStats: { ...p.stats }, rolled: null, bonusChoices: [...(p.bonusChoices || [])],
    classSkills: [...p.classSkills], raceSkills: [...(p.raceSkills || [])], expertise: [...(p.expertise?.[1] || [])],
    look: randomLookFor(p.raceId, p.subraceId),
  };
  // Skills the race or background already gives can't be picked again: swap in others.
  const granted = grantedSkills(record);
  const pool = CLASSES[classId].skills.filter((key) => !granted.includes(key));
  record.classSkills = record.classSkills.map((key) => (granted.includes(key) ? pool.find((alt) => !record.classSkills.includes(alt)) || key : key));
  record.raceSkills = record.raceSkills.filter((key) => !granted.includes(key) && !record.classSkills.includes(key));
  return record;
}

// Ability increases for every ASI level reached, poured into the priorities in order.
function presetAsiGains(record, level, order) {
  const base = finalAbilityScores(record);
  const gains = {};
  let points = asiLevelsFor(record.classId).filter((at) => at <= level).length * 2;
  for (const key of order) {
    while (points > 0 && base[key] + (gains[key] || 0) < 20) {
      gains[key] = (gains[key] || 0) + 1;
      points -= 1;
    }
  }
  return gains;
}

function backupRealHero() {
  if (localStorage.getItem(DEV_BACKUP_KEY)) return false;
  saveGame();
  try {
    localStorage.setItem(DEV_BACKUP_KEY, JSON.stringify({
      save: localStorage.getItem(SAVE_KEY),
      character: localStorage.getItem(CHARACTER_STORAGE_KEY),
      at: new Date().toISOString(),
    }));
    return true;
  } catch {
    return false;
  }
}

function applyPreset(classId, level = 20, subclassId = null) {
  const p = PRESETS[classId];
  if (!p) return null;
  const L = clamp(Math.round(level) || 20, 1, 20);
  const backedUp = backupRealHero();
  const record = presetRecord(classId, subclassId);
  record.magic = completeDraftMagic(record);
  saveCharacterRecord(record);
  applyCharacter(record, { keepProgress: false });

  player.level = L;
  player.xp = xpThresholds[L - 1] || 0;
  player.asiGains = presetAsiGains(record, L, p.asi);
  player.pendingAsi = 0;
  player.stats = finalAbilityScores(record);
  for (const [key, amount] of Object.entries(player.asiGains)) player.stats[key] += amount;
  player.proficiencyBonus = proficiencyForLevel(L);
  player.maxHp = maxHitPointsFor(record, L, player.stats);
  player.hp = player.maxHp;
  player.hitDiceLeft = L;
  player.tempHp = 0;
  player.exhaustion = 0;
  player.activeSpells = [];
  player.concentration = null;
  player.expertise = Object.entries(p.expertise || {}).filter(([at]) => Number(at) <= L).flatMap(([, keys]) => keys);
  player.res = freshResources(record, L);
  player.magic = suggestedMagic(record, L, player.stats);
  ensureMagic();
  player.magic.prepLocked = false;
  migrateResources?.();

  // The best kit for the job, plus supplies.
  player.inventory = [];
  player.equipment = { weapon: null, ranged: null, armor: null, shield: null, trinket: null };
  for (const [slot, id] of Object.entries(p.gear)) {
    const item = addItemToInventory(id, { slot, ...(PRESET_BASE_IDS[id] ? { baseId: PRESET_BASE_IDS[id] } : {}) });
    if (item) player.equipment[slot] = item.uid;
  }
  for (let i = 0; i < 5; i += 1) addItemToInventory("healing_potion");
  player.gold = Math.max(player.gold || 0, 1000);
  syncPlayerDerived();
  if (typeof refreshParty === "function") refreshParty();
  renderState.lastHp = null;
  updateHud();
  markQuestTrackerDirty();
  saveGame();
  return { record, level: L, backedUp };
}

function restoreRealHero() {
  const raw = localStorage.getItem(DEV_BACKUP_KEY);
  if (!raw) return false;
  const backup = JSON.parse(raw);
  saveDisabled = true;
  if (backup.save) localStorage.setItem(SAVE_KEY, backup.save);
  else localStorage.removeItem(SAVE_KEY);
  if (backup.character) localStorage.setItem(CHARACTER_STORAGE_KEY, backup.character);
  localStorage.removeItem(DEV_BACKUP_KEY);
  location.reload();
  return true;
}
