"use strict";
// Gear by the 5e rules: where each thing is worn, what it weighs, what it does, and a
// hundred things to find or buy. gearart.js draws them; packui.js is the inventory screen.

const DAMAGE_COLORS = {
  slashing: "#d8dde2", piercing: "#d8dde2", bludgeoning: "#d8dde2", fire: "#ff7a2f", cold: "#8fdcff", lightning: "#9fb8ff", thunder: "#b7c9ff",
  poison: "#8fd04a", acid: "#c4e04a", radiant: "#ffe48a", necrotic: "#a86bd0", force: "#d79aff", psychic: "#e884c8",
};

equipmentSlots.splice(0, equipmentSlots.length,
  ["head", "Head"], ["neck", "Neck"], ["cloak", "Cloak"], ["armor", "Armor"], ["hands", "Hands"], ["belt", "Belt"], ["feet", "Feet"],
  ["weapon", "Main Hand"], ["shield", "Off Hand"], ["ranged", "Ranged"], ["ring1", "Left Ring"], ["ring2", "Right Ring"], ["trinket", "Wondrous"], ["pack", "Back"]);
const SLOT_LABELS = Object.fromEntries(equipmentSlots);

// ------------------------------------------------------------------ The hundred

const GEAR_ART = {};
const NEW_ITEM_IDS = [];
const MAGIC_GEAR = [];

function defineGear(shared, rows) {
  for (const [id, name, rarity, value, weight, summary, art, extras] of rows) {
    itemCatalog[id] = { id, name, rarity, value, weight, summary, ...shared, ...extras };
    GEAR_ART[id] = art;
    NEW_ITEM_IDS.push(id);
    if (shared.type !== "consumable" && !["common"].includes(rarity) && itemCatalog[id].slot) MAGIC_GEAR.push(id);
  }
}

const MELEE = { type: "weapon", slot: "weapon", style: "melee", ability: "str" };
const steel = "#c9d0d7";
const wood = "#6b4527";

// Plain weapons, straight from the weapon table.
defineGear(MELEE, [
  ["club", "Club", "common", 1, 2, "A stout stick with opinions.", { shape: "club", c1: "#7a5231" }, { category: "simple", damage: [1, 4, 0], dmg: "bludgeoning", light: true }],
  ["greatclub", "Greatclub", "common", 1, 10, "Most of a young tree.", { shape: "greatclub", c1: "#6a4526", c2: "#8a8f94" }, { category: "simple", damage: [1, 8, 0], dmg: "bludgeoning", twoHanded: true }],
  ["light_hammer", "Light Hammer", "common", 2, 2, "Drives nails, and other points home.", { shape: "hammer", c1: "#8d979f", c3: wood, size: 0.8 }, { category: "simple", damage: [1, 4, 0], dmg: "bludgeoning", light: true, thrown: true }],
  ["sickle", "Sickle", "common", 1, 2, "Harvest came early.", { shape: "sickle", c1: steel, c3: wood }, { category: "simple", damage: [1, 4, 0], dmg: "slashing", light: true }],
  ["spear", "Spear", "common", 1, 3, "The oldest good idea there is.", { shape: "spear", c1: steel, c3: "#7a5633" }, { category: "simple", damage: [1, 6, 0], versatile: [1, 8], dmg: "piercing", thrown: true }],
  ["battleaxe", "Battleaxe", "common", 10, 4, "Bearded edge, ash haft.", { shape: "axe", c1: "#b9c2ca", c3: "#5a3b20", c2: "#8a6a3a" }, { category: "martial", damage: [1, 8, 0], versatile: [1, 10], dmg: "slashing" }],
  ["warhammer", "Warhammer", "common", 15, 2, "Armor is only a suggestion.", { shape: "hammer", c1: "#a6b0b8", c3: "#4e3420", c2: "#c79a4e" }, { category: "martial", damage: [1, 8, 0], versatile: [1, 10], dmg: "bludgeoning" }],
  ["flail", "Flail", "common", 10, 2, "It arrives from an unexpected side.", { shape: "flail", c1: "#8b959e", c3: "#4e3420" }, { category: "martial", damage: [1, 8, 0], dmg: "bludgeoning" }],
  ["morningstar", "Morningstar", "common", 15, 4, "All points, no argument.", { shape: "morningstar", c1: "#97a1aa", c3: "#5a3b20" }, { category: "martial", damage: [1, 8, 0], dmg: "piercing" }],
  ["war_pick", "War Pick", "common", 5, 2, "Opens helmets like eggs.", { shape: "pick", c1: "#aab3bb", c3: "#4b301c" }, { category: "martial", damage: [1, 8, 0], dmg: "piercing" }],
  ["whip", "Whip", "common", 2, 3, "Braided hide. It cracks before it bites.", { shape: "whip", c1: "#5a3220", c3: "#2e1d12" }, { category: "martial", damage: [1, 4, 0], dmg: "slashing", finesse: true, reach: true }],
  ["trident", "Trident", "common", 5, 4, "Fishers know how to hold a grudge.", { shape: "trident", c1: "#9fc0b8", c3: "#5b4a34" }, { category: "martial", damage: [1, 6, 0], versatile: [1, 8], dmg: "piercing", thrown: true }],
  ["greatsword", "Greatsword", "common", 50, 6, "As long as its owner's reputation.", { shape: "greatsword", c1: "#dfe5ea", c2: "#8a6a3a", c3: "#33231a" }, { category: "martial", damage: [2, 6, 0], dmg: "slashing", heavy: true, twoHanded: true }],
  ["maul", "Maul", "common", 10, 10, "For doors, stakes and disagreements.", { shape: "maul", c1: "#87919a", c3: "#5a3b20" }, { category: "martial", damage: [2, 6, 0], dmg: "bludgeoning", heavy: true, twoHanded: true }],
  ["halberd", "Halberd", "common", 20, 6, "Axe, spear and hook on seven feet of ash.", { shape: "halberd", c1: "#c3cbd2", c3: "#6a4a2c", c2: "#a83a30" }, { category: "martial", damage: [1, 10, 0], dmg: "slashing", heavy: true, twoHanded: true, reach: true }],
]);

// Weapons with a name for themselves.
defineGear(MELEE, [
  ["flame_tongue", "Flame Tongue", "rare", 420, 3, "Speak, and the steel answers in fire.", { shape: "sword", c1: "#ffb45a", c2: "#c4452a", c3: "#3a1a12", glow: "#ff7a2f", fx: "fire" }, { baseId: "longsword", category: "martial", damage: [1, 8, 0], versatile: [1, 10], dmg: "slashing", elem: { dice: [2, 6], type: "fire" }, lightR: 1.7, attune: true }],
  ["frost_brand", "Frost Brand", "epic", 620, 6, "Rime creeps down the fuller. It never melts.", { shape: "greatsword", c1: "#bfeaff", c2: "#4a7fb0", c3: "#22384e", glow: "#8fdcff", fx: "cold" }, { baseId: "greatsword", category: "martial", damage: [2, 6, 0], dmg: "slashing", heavy: true, twoHanded: true, elem: { dice: [1, 6], type: "cold" }, fx: { resist: ["fire"] }, attune: true }],
  ["sun_blade", "Sun Blade", "epic", 640, 3, "A hilt. The rest is morning.", { shape: "sword", c1: "#fff3b0", c2: "#e8b23a", c3: "#6a4a1a", glow: "#ffe48a", fx: "radiant" }, { baseId: "longsword", category: "martial", finesse: true, damage: [1, 8, 0], versatile: [1, 10], dmg: "radiant", bonus: 2, vs: { types: ["undead"], dice: [1, 8], type: "radiant", label: "Undead bane" }, lightR: 1.9, attune: true }],
  ["dragon_slayer", "Dragon Slayer", "rare", 400, 3, "Scales are etched along the blade, one for each.", { shape: "sword", c1: "#c9e0d2", c2: "#3a8a5a", c3: "#1f3a2a", gem: "#5fe09a" }, { baseId: "longsword", category: "martial", damage: [1, 8, 0], versatile: [1, 10], dmg: "slashing", bonus: 1, vs: { types: ["dragon"], dice: [3, 6], type: "slashing", label: "Dragon bane" } }],
  ["mace_disruption", "Mace of Disruption", "rare", 380, 4, "The dead remember they are dead.", { shape: "mace", c1: "#f0dfa0", c3: "#6a5a3a", glow: "#ffe48a", fx: "radiant" }, { baseId: "iron_mace", category: "simple", damage: [1, 6, 0], dmg: "bludgeoning", vs: { types: ["undead", "fiend"], dice: [2, 6], type: "radiant", label: "Disruption" }, lightR: 1.5, attune: true }],
  ["dagger_venom", "Dagger of Venom", "rare", 260, 1, "Black oil beads along the edge by itself.", { shape: "dagger", c1: "#7fae52", c2: "#2f4a22", c3: "#1c2616", glow: "#8fd04a", fx: "poison" }, { baseId: "dagger", category: "simple", finesse: true, light: true, thrown: true, ability: "dex", damage: [1, 4, 0], dmg: "piercing", bonus: 1, elem: { dice: [1, 4], type: "poison" }, onHit: { save: "con", dc: 13, status: "poisoned", rounds: 2 } }],
  ["moon_sickle", "Moon Sickle", "uncommon", 160, 2, "Silver, and cold as a clear night.", { shape: "sickle", c1: "#dfe6ff", c2: "#8f9fe0", c3: "#3a3f66", glow: "#b9c6ff", fx: "radiant" }, { baseId: "sickle", category: "simple", light: true, damage: [1, 4, 0], dmg: "slashing", bonus: 1, elem: { dice: [1, 4], type: "radiant" } }],
  ["thunder_maul", "Hammer of Thunderbolts", "epic", 600, 10, "Every blow is followed by weather.", { shape: "maul", c1: "#7f8fc0", c2: "#e0c050", c3: "#2e2a44", glow: "#9fb8ff", fx: "lightning" }, { baseId: "maul", category: "martial", damage: [2, 6, 0], dmg: "bludgeoning", heavy: true, twoHanded: true, bonus: 1, elem: { dice: [1, 8], type: "thunder" }, onHit: { save: "str", dc: 15, status: "prone", rounds: null }, attune: true }],
  ["bloodthorn", "Bloodthorn Spear", "rare", 340, 3, "The briar shaft drinks, and shares.", { shape: "spear", c1: "#c43a4a", c3: "#4a2a2a", thorn: "#7a1f2a", glow: "#e04a5a", fx: "blood" }, { baseId: "spear", category: "simple", damage: [1, 6, 0], versatile: [1, 8], dmg: "piercing", thrown: true, bonus: 1, onHit: { heal: [1, 4] }, attune: true }],
  ["staff_striking", "Staff of Striking", "rare", 360, 4, "Knotted, banded, and impatient.", { shape: "staff", c1: "#8a5a34", c2: "#b48aff", glow: "#d79aff", fx: "force" }, { baseId: "quarterstaff", category: "simple", damage: [1, 6, 0], versatile: [1, 8], dmg: "bludgeoning", bonus: 2, elem: { dice: [1, 6], type: "force" }, attune: true }],
]);

defineGear({ type: "weapon", slot: "ranged", style: "ranged", ability: "dex" }, [
  ["hand_crossbow", "Hand Crossbow", "common", 75, 3, "Small enough to be a surprise.", { shape: "crossbow", c1: "#5a3a22", c2: "#9aa4ad", size: 0.62 }, { category: "martial", damage: [1, 6, 0], dmg: "piercing", light: true, loading: true, ammo: "bolt" }],
  ["heavy_crossbow", "Heavy Crossbow", "common", 50, 18, "Cranked with a windlass and a prayer.", { shape: "crossbow", c1: "#4a3424", c2: "#7c8791", size: 1.15 }, { category: "martial", damage: [1, 10, 0], dmg: "piercing", heavy: true, twoHanded: true, loading: true, ammo: "bolt" }],
  ["javelin", "Javelin", "common", 1, 2, "A spear that wants to leave.", { shape: "javelin", c1: steel, c3: "#8a6238" }, { style: "melee", ability: "str", category: "simple", damage: [1, 6, 0], dmg: "piercing", thrown: true }],
  ["dart", "Darts", "common", 1, 1, "A fistful of small regrets.", { shape: "dart", c1: "#b9c2ca", c2: "#c4452a" }, { category: "simple", finesse: true, damage: [1, 4, 0], dmg: "piercing", thrown: true }],
  ["oathbow", "Oathbow", "epic", 620, 2, "It whispers a name when you nock.", { shape: "longbow", c1: "#e8dcb0", c2: "#5fae7a", glow: "#a8f0b8", fx: "radiant" }, { baseId: "longbow", category: "martial", heavy: true, twoHanded: true, damage: [1, 8, 0], dmg: "piercing", ammo: "arrow", bonus: 1, elem: { dice: [1, 6], type: "radiant" }, attune: true }],
  ["javelin_lightning", "Javelin of Lightning", "uncommon", 180, 2, "Throw it and stand well back.", { shape: "javelin", c1: "#cfe0ff", c3: "#4a5a90", glow: "#9fb8ff", fx: "lightning" }, { baseId: "javelin", style: "melee", ability: "str", category: "simple", damage: [1, 6, 0], dmg: "piercing", thrown: true, elem: { dice: [2, 6], type: "lightning", only: "ranged" } }],
]);

defineGear({ type: "ammo", cat: "ammo", bundle: 20, qty: 20 }, [
  ["arrows", "Arrows", "common", 1, 1, "Goose feather, birch and iron.", { shape: "ammo", c1: steel, c2: "#e8dcc0" }, { ammoFor: "arrow" }],
  ["bolts", "Crossbow Bolts", "common", 1, 1.5, "Short, square-headed and rude.", { shape: "ammo", c1: "#8d979f", c2: "#8a5a34", bolt: true }, { ammoFor: "bolt" }],
  ["silvered_arrows", "Silvered Arrows", "uncommon", 40, 1, "For things that laugh at iron.", { shape: "ammo", c1: "#f2f6ff", c2: "#9fb0d0" }, { ammoFor: "arrow", bundle: 10, qty: 10, silvered: true }],
  ["fire_arrows", "Fire Arrows", "uncommon", 60, 1, "The heads smoulder in the quiver.", { shape: "ammo", c1: "#ff8a3a", c2: "#5a2418", glow: "#ff7a2f" }, { ammoFor: "arrow", bundle: 10, qty: 10, magic: true, elem: { dice: [1, 6], type: "fire" } }],
  ["thunder_bolts", "Thunder Bolts", "uncommon", 60, 1.5, "They hum against each other.", { shape: "ammo", c1: "#a9baff", c2: "#3a3f70", bolt: true, glow: "#9fb8ff" }, { ammoFor: "bolt", bundle: 10, qty: 10, magic: true, elem: { dice: [1, 6], type: "lightning" } }],
]);

// Armor by the armor table. Art: pattern, plate colour, trim, sleeve, leg and glove colours.
defineGear({ type: "armor", slot: "armor" }, [
  ["padded_armor", "Padded Armor", "common", 5, 8, "Quilted linen. Warm, and it rustles.", { shape: "armor", pattern: "quilt", c1: "#b7a37a", c2: "#7d6a44", sleeve: "#a08c64" }, { armorType: "light", armorBase: 11, dexCap: 10, stealthDis: true }],
  ["studded_leather", "Studded Leather", "common", 45, 13, "Tough hide, close-set rivets.", { shape: "armor", pattern: "studs", c1: "#4a3222", c2: "#c9b27a", sleeve: "#3d2a1d" }, { armorType: "light", armorBase: 12, dexCap: 10 }],
  ["hide_armor", "Hide Armor", "common", 10, 12, "Thick furs, badly cured.", { shape: "armor", pattern: "fur", c1: "#7a5a3a", c2: "#c2a57a", sleeve: "#6a4c30" }, { armorType: "medium", armorBase: 12, dexCap: 2 }],
  ["scale_mail", "Scale Mail", "common", 50, 45, "It sounds like a purse when you run.", { shape: "armor", pattern: "scales", c1: "#7f9a8c", c2: "#4e6358", sleeve: "#5b4632", pauldron: "#94ad9f" }, { armorType: "medium", armorBase: 14, dexCap: 2, stealthDis: true }],
  ["breastplate", "Breastplate", "common", 400, 20, "One good curve of steel.", { shape: "armor", pattern: "breast", c1: "#c2cad1", c2: "#8a6a3a", sleeve: "#6a4a2c" }, { armorType: "medium", armorBase: 14, dexCap: 2 }],
  ["half_plate", "Half Plate", "common", 750, 40, "The front half of courage.", { shape: "armor", pattern: "breast", c1: "#aeb8c1", c2: "#39434c", sleeve: "#8f9aa4", pauldron: "#c9d1d8", glove: "#a9b2ba" }, { armorType: "medium", armorBase: 15, dexCap: 2, stealthDis: true }],
  ["splint_armor", "Splint Armor", "common", 200, 60, "Upright strips of steel on leather.", { shape: "armor", pattern: "splint", c1: "#8a949d", c2: "#5a3b22", sleeve: "#6b757e", pauldron: "#a4adb5", legs: "#5e676f", glove: "#8b959e" }, { armorType: "heavy", armorBase: 17, dexCap: 0, strReq: 15, stealthDis: true }],
  ["plate_armor", "Plate Armor", "uncommon", 1500, 65, "A knight's fortune, polished daily.", { shape: "armor", pattern: "plate", c1: "#dbe2e8", c2: "#c79a4e", sleeve: "#b9c2ca", pauldron: "#eef2f5", legs: "#aab4bd", glove: "#d0d7dd" }, { armorType: "heavy", armorBase: 18, dexCap: 0, strReq: 15, stealthDis: true }],
  ["elven_chain", "Elven Chain", "rare", 480, 20, "It pours through your fingers like water.", { shape: "armor", pattern: "mail", c1: "#cfe6da", c2: "#5fae7a", sleeve: "#b9d6c8", glow: "#a8f0c8" }, { armorType: "medium", armorBase: 14, dexCap: 2, everyone: true }],
  ["dragon_scale_mail", "Dragon Scale Mail", "epic", 700, 45, "Shed willingly, or so the seller swears.", { shape: "armor", pattern: "scales", c1: "#b8362c", c2: "#5a120f", sleeve: "#7a1f1a", pauldron: "#d8543c", glow: "#ff7a2f", fx: "fire" }, { armorType: "medium", armorBase: 15, dexCap: 2, stealthDis: true, fx: { resist: ["fire"] }, attune: true }],
]);

defineGear({ type: "shield", slot: "shield", acBonus: 2, weight: 6 }, [
  ["steel_shield", "Steel Shield", "common", 10, 6, "Round, dented, dependable.", { shape: "round", c1: "#a9b3bc", c2: "#6a747d", boss: "#e0e6ea" }],
  ["knights_shield", "Shield +1", "uncommon", 180, 6, "A field of blue, and a star that never chips.", { shape: "kite", c1: "#2f5fa8", c2: "#e0b457", emblem: "star" }, { acBonus: 3 }],
  ["sentinel_shield", "Sentinel Shield", "uncommon", 200, 6, "The painted eye doesn't blink. You checked.", { shape: "round", c1: "#6a3f7a", c2: "#e0b457", emblem: "eye" }, { fx: { skillAdv: ["perception"], initAdv: true } }],
  ["frostguard", "Frostguard", "rare", 340, 6, "Strike it, and winter strikes back.", { shape: "kite", c1: "#9fd8f0", c2: "#e8faff", emblem: "flake", glow: "#8fdcff", fx: "cold" }, { fx: { resist: ["cold"], retaliate: { dice: [1, 6], type: "cold" } }, attune: true }],
]);

const WORN = { type: "wondrous" };
defineGear({ ...WORN, slot: "head" }, [
  ["iron_helm", "Iron Helm", "common", 12, 4, "By the rules it adds no AC. By the look of it, nobody argues.", { shape: "helm", c1: "#9aa4ad", c2: "#c2cad1" }, { fx: { skills: { intimidation: 1 } } }],
  ["headband_intellect", "Headband of Intellect", "uncommon", 220, 1, "Your thoughts line up and salute.", { shape: "band", c1: "#3f6fc0", c2: "#7fd0ff", glow: "#7fd0ff" }, { fx: { set: { int: 19 } }, attune: true }],
  ["circlet_blasting", "Circlet of Blasting", "uncommon", 200, 1, "Three red stones, all looking forward.", { shape: "circlet", c1: "#e0b457", c2: "#ff5a3a", glow: "#ff7a2f" }, { charges: 1, maxCharges: 1, zap: { range: 120, attack: 5, shots: 3, dice: [2, 6, 0], type: "fire" } }],
  ["eyes_eagle", "Goggles of the Eagle", "uncommon", 180, 1, "The horizon steps closer.", { shape: "goggles", c1: "#8a5a34", c2: "#ffd36b" }, { fx: { skillAdv: ["perception"] }, attune: true }],
  ["hat_disguise", "Hat of Disguise", "uncommon", 190, 1, "It has been several hats already today.", { shape: "widehat", c1: "#5a3f8a", c2: "#e884c8" }, { fx: { skillAdv: ["deception"] }, attune: true }],
  ["helm_brilliance", "Helm of Brilliance", "epic", 680, 4, "Diamonds, rubies and fire opals, all awake.", { shape: "greathelm", c1: "#f0d890", c2: "#ff9a4a", glow: "#ffe48a", fx: "radiant" }, { fx: { resist: ["fire"] }, lightR: 1.9, charges: 2, maxCharges: 2, zap: { range: 120, radius: 2, save: "dex", dc: 18, dice: [6, 6, 0], type: "fire" }, attune: true }],
]);
defineGear({ ...WORN, slot: "cloak" }, [
  ["winter_mantle", "Winter Mantle", "common", 15, 5, "Wolf at the collar, wool to the heel.", { shape: "cloak", c1: "#6b6f78", c2: "#e4ded0", trim: "fur" }, { fx: { skills: { survival: 1 } } }],
  ["cloak_protection", "Cloak of Protection", "uncommon", 260, 1, "Blows slide a finger's width aside.", { shape: "cloak", c1: "#2f4f8a", c2: "#e0b457", trim: "runes", glow: "#9fc0ff" }, { fx: { ac: 1, saves: 1 }, attune: true }],
  ["cloak_elvenkind", "Cloak of Elvenkind", "uncommon", 240, 1, "The colour of wherever you happen to be.", { shape: "cloak", c1: "#4a7050", c2: "#a8d08a", trim: "leaves" }, { fx: { skillAdv: ["stealth"] }, attune: true }],
  ["cloak_displacement", "Cloak of Displacement", "rare", 460, 1, "You are standing slightly to the left of yourself.", { shape: "cloak", c1: "#241f3a", c2: "#a86bd0", trim: "stars", glow: "#a86bd0", fx: "shadow" }, { fx: { displace: true }, attune: true }],
  ["ember_cloak", "Cloak of Embers", "rare", 380, 1, "The hem is always just about to catch.", { shape: "cloak", c1: "#8f2f1c", c2: "#ffb04a", trim: "flames", glow: "#ff7a2f", fx: "fire" }, { fx: { resist: ["fire"], retaliate: { dice: [1, 4], type: "fire" } }, attune: true }],
]);
defineGear({ ...WORN, slot: "feet" }, [
  ["travel_boots", "Traveler's Boots", "common", 8, 3, "Double-soled, for long roads.", { shape: "boots", c1: "#5a3a22", c2: "#8a6238" }, { fx: { skills: { athletics: 1 } } }],
  ["boots_striding", "Boots of Striding and Springing", "uncommon", 240, 1, "Your load stops mattering to your feet.", { shape: "boots", c1: "#3f7a5a", c2: "#e0b457", trim: "spring" }, { fx: { minSpeed: 30, unburdened: true, skillAdv: ["athletics"] }, attune: true }],
  ["boots_elvenkind", "Boots of Elvenkind", "uncommon", 220, 1, "Leaves don't notice you.", { shape: "boots", c1: "#6a8a5a", c2: "#c9e0a0", trim: "curl" }, { fx: { skillAdv: ["stealth"] } }],
  ["boots_speed", "Boots of Speed", "rare", 480, 1, "Click the heels, and hold on to your hat.", { shape: "boots", c1: "#b8362c", c2: "#ffe48a", trim: "wings", glow: "#ffe48a" }, { charges: 1, maxCharges: 1, boost: { status: "gear_haste", rounds: 10, cost: "bonus", text: "Double your speed for the fight, and foes strike at you as you pass with disadvantage." }, attune: true }],
  ["boots_winterlands", "Boots of the Winterlands", "uncommon", 230, 1, "Ice becomes just another floor.", { shape: "boots", c1: "#8fb0c8", c2: "#f2f6ff", trim: "fur" }, { fx: { resist: ["cold"] }, attune: true }],
]);
defineGear({ ...WORN, slot: "hands" }, [
  ["gauntlets_ogre", "Gauntlets of Ogre Power", "uncommon", 260, 2, "Nineteen Strength, whatever yours was.", { shape: "gauntlets", c1: "#8a7a5a", c2: "#c9b27a" }, { fx: { set: { str: 19 } }, attune: true }],
  ["bracers_defense", "Bracers of Defense", "rare", 360, 1, "For those who trust their skin.", { shape: "bracers", c1: "#c79a4e", c2: "#fff0b0", bare: true, glow: "#ffe48a" }, { fx: { bareAc: 2 }, attune: true }],
  ["bracers_archery", "Bracers of Archery", "uncommon", 220, 1, "The string never bites twice.", { shape: "bracers", c1: "#5a3b22", c2: "#8fd08a", bare: true }, { fx: { bowDamage: 2 }, attune: true }],
  ["gloves_thievery", "Gloves of Thievery", "uncommon", 230, 1, "Invisible once they're on. Nearly.", { shape: "gloves", c1: "#2b2630", c2: "#6a5a7a" }, { fx: { skills: { sleight: 5 } } }],
  ["gloves_climbing", "Gloves of Swimming and Climbing", "uncommon", 190, 1, "Palms like a gecko's.", { shape: "gloves", c1: "#3f8a8a", c2: "#a0e0d0" }, { fx: { skills: { athletics: 5 } }, attune: true }],
]);
defineGear({ ...WORN, slot: "belt" }, [
  ["bandolier", "Bandolier", "common", 12, 2, "Two more loops for things you need in a hurry.", { shape: "bandolier", c1: "#5a3a22", c2: "#c79a4e" }, { beltSlots: 2 }],
  ["belt_giant", "Belt of Hill Giant Strength", "rare", 560, 1, "Twenty-one Strength. Mind the door handles.", { shape: "belt", c1: "#7a5a3a", c2: "#e0b457", gem: "#c4452a" }, { fx: { set: { str: 21 } }, attune: true }],
  ["belt_dwarvenkind", "Belt of Dwarvenkind", "rare", 460, 1, "Your chin itches. That's normal.", { shape: "belt", c1: "#4a5560", c2: "#c9d0d7", gem: "#4a90d0" }, { fx: { add: { con: 2 }, resist: ["poison"], skillAdv: ["persuasion"] }, attune: true }],
]);
defineGear({ ...WORN, slot: "neck" }, [
  ["amulet_health", "Amulet of Health", "rare", 480, 1, "Nineteen Constitution, beating against your chest.", { shape: "amulet", c1: "#e0b457", c2: "#e0405a", glow: "#ff8a9a" }, { fx: { set: { con: 19 } }, attune: true }],
  ["periapt_closure", "Periapt of Wound Closure", "uncommon", 220, 1, "Cuts lose interest in you.", { shape: "amulet", c1: "#c9d0d7", c2: "#5fc080" }, { fx: { hitDiceDouble: true }, attune: true }],
  ["necklace_fireballs", "Necklace of Fireballs", "rare", 380, 1, "Do not fidget with it.", { shape: "beads", c1: "#e0b457", c2: "#ff5a2a", glow: "#ff7a2f" }, { charges: 4, maxCharges: 4, spent: true, zap: { range: 60, radius: 4, save: "dex", dc: 15, dice: [6, 6, 0], type: "fire" } }],
  ["brooch_shielding", "Brooch of Shielding", "uncommon", 190, 1, "Stray magic goes out like a match.", { shape: "brooch", c1: "#c9d0d7", c2: "#d79aff" }, { fx: { resist: ["force"] }, attune: true }],
]);
defineGear({ ...WORN, slot: "ring1", weight: 0.1 }, [
  ["ring_protection", "Ring of Protection", "rare", 380, 0.1, "A plain band with excellent timing.", { shape: "ring", c1: "#c9d0d7", c2: "#7fb8ff" }, { fx: { ac: 1, saves: 1 }, attune: true }],
  ["ring_fire", "Ring of Fire Resistance", "rare", 320, 0.1, "Candles lean toward it.", { shape: "ring", c1: "#e0b457", c2: "#ff5a2a" }, { fx: { resist: ["fire"] }, attune: true }],
  ["ring_warmth", "Ring of Warmth", "uncommon", 200, 0.1, "Like holding a mug of something hot.", { shape: "ring", c1: "#b8743c", c2: "#ffd08a" }, { fx: { resist: ["cold"] }, attune: true }],
  ["ring_regeneration", "Ring of Regeneration", "epic", 660, 0.1, "It grows a new leaf whenever you bleed.", { shape: "ring", c1: "#5fae7a", c2: "#d0ffb0", glow: "#8fe08a" }, { fx: { regen: [1, 6] }, attune: true }],
  ["ring_ram", "Ring of the Ram", "rare", 380, 0.1, "Small horns, large headbutt.", { shape: "ring", c1: "#c79a4e", c2: "#f3e6c0" }, { charges: 3, maxCharges: 3, zap: { range: 60, attack: 7, dice: [2, 10, 0], type: "force", status: "prone" }, attune: true }],
  ["ring_jumping", "Ring of Jumping", "uncommon", 180, 0.1, "Your heels are never quite convinced by the ground.", { shape: "ring", c1: "#8fb0e0", c2: "#e0f4ff" }, { fx: { skillAdv: ["acrobatics"] }, attune: true }],
]);
defineGear({ ...WORN, slot: "trinket" }, [
  ["wand_missiles", "Wand of Magic Missiles", "uncommon", 260, 1, "Three darts of light. They don't miss.", { shape: "wand", c1: "#5a3f8a", c2: "#7cc8ff", glow: "#7cc8ff" }, { charges: 7, maxCharges: 7, zap: { range: 120, sure: true, shots: 3, dice: [1, 4, 1], type: "force" } }],
  ["wand_web", "Wand of Web", "uncommon", 240, 1, "Something with eight legs donated the core.", { shape: "wand", c1: "#8a8a80", c2: "#f2f0e4" }, { charges: 4, maxCharges: 4, zap: { range: 60, radius: 1, save: "dex", dc: 15, status: "restrained", rounds: 4, type: "bludgeoning", color: "#f2f0e4" }, attune: true }],
  ["wand_lightning", "Wand of Lightning Bolts", "rare", 520, 1, "Hold the other end. The other end.", { shape: "wand", c1: "#39406a", c2: "#cfe0ff", glow: "#9fb8ff" }, { charges: 3, maxCharges: 3, zap: { range: 100, save: "dex", dc: 15, dice: [8, 6, 0], type: "lightning" }, attune: true }],
  ["luckstone", "Stone of Good Luck", "uncommon", 260, 0.2, "Smooth, grey, and on your side.", { shape: "stone", c1: "#8f9aa4", c2: "#b8f0a0" }, { fx: { checks: 1, saves: 1 }, attune: true }],
  ["driftglobe", "Driftglobe", "uncommon", 160, 1, "A small sun that follows you like a dog.", { shape: "globe", c1: "#fff0b0", c2: "#e0b457", glow: "#ffe48a" }, { lightR: 2.2 }],
]);
defineGear({ type: "pack", slot: "pack" }, [
  ["backpack", "Backpack", "common", 2, 5, "Straps, buckles and somebody else's crumbs.", { shape: "pack", c1: "#7a5231", c2: "#4a3020" }, { slots: 24 }],
  ["handy_haversack", "Handy Haversack", "rare", 360, 5, "What you want is always on top.", { shape: "pack", c1: "#3f6a5a", c2: "#e0b457", glow: "#a8f0c8" }, { slots: 36, holds: 120 }],
  ["bag_holding", "Bag of Holding", "uncommon", 320, 15, "It's much bigger once you're in it.", { shape: "sack", c1: "#4a3f7a", c2: "#c58cff", glow: "#c58cff" }, { slots: 48, holds: 500 }],
]);

defineGear({ type: "consumable", cat: "potion" }, [
  ["superior_healing", "Superior Healing Potion", "rare", 90, 0.5, "Scarlet, and it glows a little.", { shape: "potion", c1: "#ff3a5a", c2: "#ffb0c0", glow: "#ff6a8a" }, { heal: [8, 4, 8], potion: true }],
  ["giant_strength", "Potion of Giant Strength", "uncommon", 70, 0.5, "A sliver of fingernail floats in it. A large one.", { shape: "potion", c1: "#b8743c", c2: "#ffe0a0" }, { buff: { minutes: 60, mods: { setStats: { str: 21 } }, text: "Strength 21 for an hour" } }],
  ["potion_speed", "Potion of Speed", "rare", 120, 0.5, "Yellow, streaked with black, and swirling on its own.", { shape: "potion", c1: "#ffd23a", c2: "#3a2a10", glow: "#ffe48a" }, { buff: { minutes: 10, mods: { speedBonus: 30, gearAc: 2 }, text: "+30 ft speed and +2 AC for ten minutes" } }],
  ["potion_heroism", "Potion of Heroism", "uncommon", 80, 0.5, "It bubbles as if it were cheering.", { shape: "potion", c1: "#4a90ff", c2: "#d0e8ff", glow: "#7fb8ff" }, { buff: { minutes: 60, temp: 10, mods: { gearBless: true }, text: "10 temporary HP, and +1d4 to attacks for an hour" } }],
  ["acid_vial", "Acid Vial", "common", 25, 1, "The cork is glass, for good reason.", { shape: "vial", c1: "#c4e04a", c2: "#f4ffb0" }, { flask: true, zap: { range: 20, attack: 0, dice: [2, 6, 0], type: "acid" } }],
  ["holy_water", "Holy Water", "common", 25, 1, "Blessed at dawn. Burns the dead and the damned.", { shape: "vial", c1: "#dff4ff", c2: "#ffe48a", glow: "#ffe48a" }, { flask: true, zap: { range: 20, attack: 0, dice: [2, 6, 0], type: "radiant", types: ["undead", "fiend"] } }],
  ["frost_flask", "Frost Flask", "uncommon", 30, 1, "Hold it in a glove.", { shape: "vial", c1: "#8fdcff", c2: "#ffffff", glow: "#8fdcff" }, { flask: true, zap: { range: 20, radius: 1, save: "con", dc: 13, dice: [2, 6, 0], type: "cold" } }],
  ["scroll_fireball", "Scroll of Fireball", "rare", 140, 0.1, "The ink is warm. Read it aloud, once.", { shape: "scroll", c1: "#e8d8a8", c2: "#e0482a", glow: "#ff7a2f" }, { flask: true, scroll: 3, zap: { range: 150, radius: 4, save: "dex", dc: 15, dice: [8, 6, 0], type: "fire" } }],
]);
CATEGORY_LABELS.ammo = "Ammunition";
CATEGORY_LABELS.wondrous = "Wondrous";
CATEGORY_LABELS.pack = "Pack";

// ------------------------------------------------------------------ What was already in the world gets the same care

{
  const upgrade = (id, fields, art) => {
    if (!itemCatalog[id]) return;
    Object.assign(itemCatalog[id], fields);
    if (art) GEAR_ART[id] = art;
  };
  const slash = { dmg: "slashing" };
  const pierce = { dmg: "piercing" };
  upgrade("longsword", { ...slash, versatile: [1, 10] }, { shape: "sword", c1: "#dfe5ea", c2: "#c79a4e", c3: "#4b301c" });
  upgrade("shortsword", { ...pierce, light: true }, { shape: "shortsword", c1: "#d5dce2", c2: "#8a949d", c3: "#3a2a1c" });
  upgrade("scimitar", { ...slash, light: true }, { shape: "curved", c1: "#dfe5ea", c2: "#c79a4e", c3: "#5a2418" });
  upgrade("rapier", pierce, { shape: "rapier", c1: "#eef2f5", c2: "#c9b27a", c3: "#2b1d14" });
  upgrade("dagger", { ...pierce, light: true }, { shape: "dagger", c1: "#dfe5ea", c2: "#8a6a3a", c3: "#3a2a1c" });
  upgrade("handaxe", { ...slash, light: true }, { shape: "handaxe", c1: "#b9c2ca", c3: "#6b4527" });
  upgrade("iron_mace", { dmg: "bludgeoning" }, { shape: "mace", c1: "#9aa3ab", c3: "#5a3b20" });
  upgrade("quarterstaff", { dmg: "bludgeoning", versatile: [1, 8] }, { shape: "staff", c1: "#6b4a2a", c2: "#8a6238" });
  upgrade("greataxe", { ...slash, twoHanded: true }, { shape: "greataxe", c1: "#c3c9cf", c3: "#5a3b20", c2: "#7c8791" });
  upgrade("shortbow", { ...pierce, twoHanded: true, ammo: "arrow" }, { shape: "bow", c1: "#7a5231", c2: "#c9b27a" });
  upgrade("longbow", { ...pierce, twoHanded: true, ammo: "arrow" }, { shape: "longbow", c1: "#5a3b22", c2: "#c9b27a" });
  upgrade("light_crossbow", { ...pierce, twoHanded: true, loading: true, ammo: "bolt" }, { shape: "crossbow", c1: "#6b4527", c2: "#8d979f", size: 0.85 });
  upgrade("thornbite", { ...pierce, baseId: "rapier" }, { shape: "rapier", c1: "#a8e0a0", c2: "#3a6a34", c3: "#1f2f1a", thorn: "#4a8a3a", glow: "#8fd08a" });
  upgrade("widows_kiss", { ...pierce, baseId: "dagger", light: true }, { shape: "dagger", c1: "#c9b8d8", c2: "#6a1f3a", c3: "#1c1016", glow: "#c05a8a" });
  upgrade("oathkeeper", { ...slash, baseId: "longsword", versatile: [1, 10] }, { shape: "sword", c1: "#f2f6ff", c2: "#e0b457", c3: "#2f4f8a", gem: "#7fb8ff", glow: "#cfe0ff" });
  upgrade("stormdraw", { ...pierce, baseId: "longbow", twoHanded: true, ammo: "arrow" }, { shape: "longbow", c1: "#4a5a90", c2: "#cfe0ff", glow: "#9fb8ff", fx: "lightning" });
  upgrade("leather_armor", {}, { shape: "armor", pattern: "leather", c1: "#7a5231", c2: "#c9a45c", sleeve: "#5b3f28" });
  upgrade("chain_shirt", {}, { shape: "armor", pattern: "mail", c1: "#8a96a2", c2: "#5a3b22", sleeve: "#7c8791" });
  upgrade("chain_mail", {}, { shape: "armor", pattern: "mail", c1: "#a4aeb7", c2: "#7a2f28", sleeve: "#8f9aa4", legs: "#7c8791", glove: "#a9b2ba" });
  upgrade("wardens_hauberk", {}, { shape: "armor", pattern: "mail", c1: "#b9c9a8", c2: "#3f6a3a", sleeve: "#9fb08e", pauldron: "#5a8a4a", glow: "#a8d08a" });
  upgrade("wooden_shield", {}, { shape: "heater", c1: "#8c5a2e", c2: "#c79a4e" });
  upgrade("ember_ward", { fx: { resist: ["fire"] } }, { shape: "kite", c1: "#7a2418", c2: "#ff9a3a", emblem: "flame", glow: "#ff7a2f", fx: "fire" });
  upgrade("traveler_cloak", { slot: "cloak" }, { shape: "cloak", c1: "#6a5a40", c2: "#c79a4e", trim: "plain" });
  upgrade("guard_lantern", { lightR: 1.8 }, { shape: "lantern", c1: "#8a6a3a", c2: "#ffd36b", glow: "#ffd36b" });
  upgrade("thieves_gloves", { slot: "hands" }, { shape: "gloves", c1: "#4a3828", c2: "#8a6a4a" });
  upgrade("climbing_cord", { slot: "belt" }, { shape: "belt", c1: "#b49a6a", c2: "#8a949d", rope: true });
  upgrade("champions_belt", { slot: "belt" }, { shape: "belt", c1: "#8f2f2c", c2: "#ffd36b", gem: "#fff0b0" });
  upgrade("quiet_ring", { slot: "ring1" }, { shape: "ring", c1: "#5a5a6a", c2: "#a0a0c0" });
  upgrade("owl_pendant", { slot: "neck" }, { shape: "amulet", c1: "#a08050", c2: "#ffd36b" });
  upgrade("circlet_ages", { slot: "head" }, { shape: "circlet", c1: "#d9c47a", c2: "#8fd0e0", glow: "#8fd0e0" });
  upgrade("seeker_lens", { slot: "head" }, { shape: "goggles", c1: "#c79a4e", c2: "#a0e0ff" });
  upgrade("holy_symbol", { slot: "neck" }, { shape: "amulet", c1: "#c9d0d7", c2: "#fff0b0" });
  upgrade("fire_flask", { zap: { range: 20, radius: 1, dice: [1, 6, 0], type: "fire", sure: true } }, { shape: "vial", c1: "#f08a2c", c2: "#ffe08a", glow: "#ff7a2f" });
  upgrade("healing_potion", {}, { shape: "potion", c1: "#d8604c", c2: "#ffc0b0" });
  upgrade("greater_healing", {}, { shape: "potion", c1: "#e8344a", c2: "#ffc0c8" });
}

// ------------------------------------------------------------------ Where things go

function catalogField(item, key) {
  return item?.[key] ?? itemCatalog[item?.id]?.[key];
}

function slotsFor(item) {
  if (!item?.slot) return [];
  if (item.type === "weapon") {
    if (item.ammo || (item.style === "ranged")) return ["ranged"];
    const list = ["weapon"];
    if ((item.light || (hasFeat("dual") && item.style !== "ranged")) && !item.twoHanded) list.push("shield");
    if (item.thrown) list.push("ranged");
    return item.slot === "ranged" ? ["ranged", ...list.filter((slot) => slot !== "ranged")] : list;
  }
  if (item.slot === "ring1" || item.slot === "ring2") return ["ring1", "ring2"];
  return [item.slot];
}

function offHandFree() {
  return !getEquippedItem("shield");
}

function freshGear() {
  return { version: 1, attuned: [], belt: [null, null, null, null], sets: [null, null], set: 0, hide: {}, ammo: {}, clock: worldClock };
}

function gearOf() {
  if (!player.gear) {
    player.gear = freshGear();
    fitOutHero();
  }
  return player.gear;
}

// A hero from before all this gets a pack, ammunition and up-to-date gear.
function fitOutHero() {
  if (!player.inventory.length) return;
  if (!player.inventory.some((item) => item.slot === "pack")) player.equipment.pack = addItemToInventory("backpack").uid;
  for (const kind of new Set(player.inventory.map((item) => itemCatalog[item.id]?.ammo).filter(Boolean))) {
    if (!player.inventory.some((item) => item.ammoFor === kind)) addItemToInventory(kind === "bolt" ? "bolts" : "arrows");
  }
}

// Brings saved items up to the catalog, and puts anything in an impossible slot somewhere it can go.
function tidyGear() {
  const eq = player.equipment;
  for (const item of player.inventory) {
    const base = itemCatalog[item.id];
    if (!base) continue;
    for (const key in base) if (item[key] === undefined) item[key] = base[key];
    if (base.slot && item.type !== "weapon") item.slot = base.slot;
    if (item.type === "trinket" && base.slot === "head" && base.type === "wondrous") item.type = base.type;
  }
  for (const [slot] of equipmentSlots) if (eq[slot] === undefined) eq[slot] = null;
  for (const [slot] of equipmentSlots) {
    const item = getEquippedItem(slot);
    if (!item) {
      eq[slot] = null;
      continue;
    }
    const fits = slotsFor(item);
    if (fits.includes(slot)) continue;
    eq[slot] = null;
    const open = fits.find((name) => !getEquippedItem(name));
    if (open) eq[open] = item.uid;
  }
  if (getEquippedItem("weapon")?.twoHanded) eq.shield = null;
  // Part-used bundles of the same ammunition go together.
  const bundles = new Map();
  for (const item of [...player.inventory]) {
    if (!item.ammoFor) continue;
    const first = bundles.get(item.id);
    if (!first) bundles.set(item.id, item);
    else {
      first.qty += item.qty;
      removeInventoryItem(item.uid);
    }
  }
  const gear = gearOf();
  gear.attuned = gear.attuned.filter((uid) => inventoryItemByUid(uid));
}

// ------------------------------------------------------------------ What it does

const ATTUNE_LIMIT = 3;

function isAttuned(item) {
  return !!player.gear?.attuned.includes(item.uid);
}

function itemActive(item) {
  return !!item && (!item.attune || isAttuned(item));
}

function wornItems() {
  return equipmentSlots.map(([slot]) => getEquippedItem(slot)).filter(Boolean);
}

const gearCache = { key: "", fx: null };

function gearFx() {
  if (!player.equipment || !player.gear) return { skills: {}, skillAdv: [], resist: [], set: {}, add: {}, ac: 0, saves: 0, checks: 0 };
  const key = `${Object.values(player.equipment).join()}|${player.gear.attuned.join()}|${player.inventory.length}`;
  if (gearCache.key === key) return gearCache.fx;
  const out = { skills: {}, skillAdv: [], resist: [], set: {}, add: {}, ac: 0, saves: 0, checks: 0, retaliate: [], light: 0, regen: [], bowDamage: 0, bareAc: 0 };
  for (const item of wornItems()) {
    if (!itemActive(item)) continue;
    if (item.lightR) out.light = Math.max(out.light, item.lightR);
    const fx = item.fx;
    if (!fx || typeof fx !== "object") continue;
    for (const [tag, amount] of Object.entries(fx.skills || {})) out.skills[tag] = (out.skills[tag] || 0) + amount;
    for (const [stat, score] of Object.entries(fx.set || {})) out.set[stat] = Math.max(out.set[stat] || 0, score);
    for (const [stat, amount] of Object.entries(fx.add || {})) out.add[stat] = (out.add[stat] || 0) + amount;
    out.skillAdv.push(...(fx.skillAdv || []));
    out.resist.push(...(fx.resist || []));
    for (const name of ["ac", "saves", "checks", "bowDamage", "bareAc"]) out[name] += fx[name] || 0;
    if (fx.retaliate) out.retaliate.push({ ...fx.retaliate, name: item.name });
    if (fx.regen) out.regen.push(fx.regen);
    for (const name of ["displace", "unburdened", "initAdv", "hitDiceDouble"]) out[name] ||= fx[name];
    if (fx.minSpeed) out.minSpeed = Math.max(out.minSpeed || 0, fx.minSpeed);
  }
  gearCache.key = key;
  gearCache.fx = out;
  return out;
}

// Belts, gauntlets and potions move the scores themselves; the change is undone before the next one.
function applyGearStats() {
  const stats = player.stats;
  if (player.gearStatRef === stats) for (const [key, amount] of Object.entries(player.gearDelta || {})) stats[key] -= amount;
  else player.gearHp = 0;
  const base = { ...stats };
  const fx = gearFx();
  const delta = {};
  const potions = {};
  for (const spell of player.activeSpells || []) for (const [key, score] of Object.entries(spell.mods?.setStats || {})) potions[key] = Math.max(potions[key] || 0, score);
  for (const { key } of ABILITIES) {
    const wanted = Math.max(stats[key] + (fx.add[key] ? Math.max(0, Math.min(fx.add[key], 20 - stats[key])) : 0), fx.set[key] || 0, potions[key] || 0);
    if (wanted !== stats[key]) delta[key] = wanted - stats[key];
  }
  for (const [key, amount] of Object.entries(delta)) stats[key] += amount;
  player.gearStatRef = stats;
  player.gearDelta = delta;
  const extra = player.level * (numericMod(stats.con) - numericMod(base.con));
  const change = extra - (player.gearHp || 0);
  if (change) {
    player.maxHp = Math.max(1, player.maxHp + change);
    if (player.hp > 0) player.hp = clamp(player.hp + change, 1, player.maxHp);
  }
  player.gearHp = extra;
}

{
  const base = maxHitPointsFor;
  maxHitPointsFor = function maxHitPointsWithGear(record, level, scores) {
    // Anyone who recounts from the live scores has already counted the gear.
    if (scores === player.stats && player.gearStatRef === scores) player.gearHp = level * (numericMod(scores.con) - numericMod(scores.con - (player.gearDelta?.con || 0)));
    return base(record, level, scores);
  };
}

// ------------------------------------------------------------------ Weight, by the encumbrance rules

const COINS_PER_POUND = 50;

// Fifty coins to the pound. Past the first hundred you carry platinum, worth ten each.
function coinWeight() {
  const gold = player.gold || 0;
  const small = Math.min(gold, 100);
  return (small + (gold - small) / 10) / COINS_PER_POUND;
}
const BARE_SLOTS = 12;

function itemWeight(item) {
  const each = item.weight || 0;
  return item.bundle ? (each * item.qty) / item.bundle : each;
}

function stowedWeight() {
  return player.inventory.reduce((sum, item) => sum + (itemIsEquipped(item) ? 0 : itemWeight(item)), 0);
}

totalCarryWeight = function carriedPounds() {
  const worn = player.inventory.reduce((sum, item) => sum + (itemIsEquipped(item) ? itemWeight(item) : 0), 0);
  const stowed = Math.max(0, stowedWeight() - (getEquippedItem("pack")?.holds || 0));
  return worn + stowed + coinWeight();
};

const LOAD_STATES = [
  { id: "light", name: "Unencumbered", text: "Full speed.", speed: 0 },
  { id: "encumbered", name: "Encumbered", text: "−10 ft speed.", speed: -10 },
  { id: "heavy", name: "Heavily Encumbered", text: "−20 ft speed, and disadvantage on attacks, checks and saves with Strength, Dexterity or Constitution.", speed: -20, dis: true },
  { id: "over", name: "Over Your Limit", text: "You can only drag this: 5 ft speed. Drop something.", speed: -99, dis: true },
];

function loadState() {
  const cap = carryCapacity();
  const weight = totalCarryWeight();
  const level = weight > cap ? 3 : gearFx().unburdened ? 0 : weight > (cap * 2) / 3 ? 2 : weight > cap / 3 ? 1 : 0;
  return { ...LOAD_STATES[level], level, weight, cap, at: [cap / 3, (cap * 2) / 3, cap] };
}

function packSlots() {
  return getEquippedItem("pack")?.slots || BARE_SLOTS;
}

function stowedStacks() {
  return inventoryStacks((item) => !itemIsEquipped(item));
}

// Why this can't be picked up, or nothing if it can.
function carryProblem(item) {
  const joins = player.inventory.some((held) => !itemIsEquipped(held) && (item.ammoFor ? held.id === item.id : stackKey(held) === stackKey(item)));
  if (!joins && stowedStacks().length >= packSlots()) return `all ${packSlots()} of your carrying slots are full.`;
  const pack = getEquippedItem("pack");
  const spare = Math.max(0, (pack?.holds || 0) - stowedWeight());
  if (totalCarryWeight() + Math.max(0, itemWeight(item) - spare) > carryCapacity()) return `it would take you past your ${carryCapacity()} lb limit.`;
  return "";
}

// ------------------------------------------------------------------ AC, speed and the rest

let lastLoadLevel = null;

syncPlayerDerived = function syncPlayerDerivedWithGear() {
  player.proficiencyBonus = proficiencyForLevel(player.level);
  ensureStarterKit();
  gearOf();
  tidyGear();
  applyGearStats();
  const fx = gearFx();
  const lasting = activeHeroMods();
  const armor = getEquippedItem("armor");
  const held = getEquippedItem("shield");
  const shield = held?.type === "shield" ? held : null;
  const dex = numericMod(player.stats.dex);
  const cls = classOf();
  let ac;
  if (armor) ac = armor.armorBase + Math.min(dex, armor.dexCap ?? dex);
  else if (player.classId === "barbarian") ac = 10 + dex + numericMod(player.stats.con);
  else if (player.classId === "monk" && !shield) ac = 10 + dex + numericMod(player.stats.wis);
  else if (cls.mageArmor || lasting.acBase) ac = Math.max(13, lasting.acBase || 0) + dex;
  else ac = 10 + dex;
  if (!armor && !shield) ac += fx.bareAc;
  player.ac = ac + (shield?.acBonus || 0) + player.tempAc + fx.ac + (lasting.gearAc || 0);
  const walk = Math.max(subraceOf()?.speed || raceOf().speed, fx.minSpeed || 0) + (lasting.speedBonus || 0);
  const load = loadState();
  // The worse of a heavy load and armor you're too weak for; they don't add up.
  const weak = armor?.strReq && player.stats.str < armor.strReq && !hasTrait("armorlessSpeed") && !fx.unburdened ? -10 : 0;
  player.speed = load.level === 3 ? 5 : Math.max(5, walk + Math.min(load.speed, weak));
  player.potions = countInventoryItems("healing_potion");
  if (lastLoadLevel !== null && load.level !== lastLoadLevel) logEvent("Load", `${load.name}: ${load.text}`);
  lastLoadLevel = load.level;
};

{
  const base = updateHud;
  updateHud = function updateHudWithLoad() {
    // Coins and finds change the load too, so speed follows them.
    if (player.gear && player.record && lastLoadLevel !== null && loadState().level !== lastLoadLevel) syncPlayerDerived();
    dawnCheck();
    return base();
  };
}

{
  const base = activeHeroMods;
  activeHeroMods = function activeHeroModsWithGear() {
    const out = base();
    const { resist } = gearFx();
    if (resist.length) out.resist = [...(out.resist || []), ...resist];
    return out;
  };
}

{
  const base = darkvisionRange;
  darkvisionRange = function lightAndDarkvision() {
    return Math.max(base(), gearFx().light || 0);
  };
}

{
  const base = equippedSkillBonus;
  equippedSkillBonus = function equippedSkillBonusWithFx(tag) {
    const fx = gearFx();
    return base(tag) + (fx.skills[tag] || 0) + (fx.checks || 0);
  };
  const baseSave = saveModifier;
  saveModifier = function saveModifierWithGear(key) {
    return baseSave(key) + (gearFx().saves || 0);
  };
  const baseEdges = rollEdges;
  rollEdges = function rollEdgesWithGear(ability, options = {}) {
    const edges = baseEdges(ability, options);
    const fx = gearFx();
    if (options.skill && fx.skillAdv.includes(options.skill)) edges.adv.push("your gear");
    if (options.initiative && fx.initAdv) edges.adv.push("Sentinel Shield");
    if (["str", "dex", "con"].includes(options.skill ? SKILLS[options.skill].ability : ability) && player.gear && loadState().dis) edges.dis.push("a heavy load");
    return edges;
  };
  const baseRoll = rollD20;
  rollD20 = function rollD20Geared(ability, dc, label, options = {}) {
    return baseRoll(ability, dc, label, label === "Initiative" ? { ...options, initiative: true } : options);
  };
  const baseProficient = armorIsProficient;
  armorIsProficient = function armorIsProficientGeared(item) {
    return !!item?.everyone || baseProficient(item);
  };
}

// ------------------------------------------------------------------ Attunement

function attuneItem(item) {
  const gear = gearOf();
  if (!item?.attune || isAttuned(item)) return false;
  if (gear.attuned.length >= ATTUNE_LIMIT) {
    kitSay(`You're attuned to ${ATTUNE_LIMIT} things already. End one bond first.`);
    return false;
  }
  gear.attuned.push(item.uid);
  logEvent("Attuned", `${item.name} wakes to you (${gear.attuned.length} of ${ATTUNE_LIMIT}).`);
  fxRing?.(player.x, player.y, RARITY[itemRarity(item)].color);
  return true;
}

// Attuning takes a short rest spent holding the thing.
function attuneByResting(uid) {
  const item = inventoryItemByUid(uid);
  if (!item) return;
  if (combatState) return kitSay("Attuning takes a short rest. Not in a fight.");
  if (gearOf().attuned.length >= ATTUNE_LIMIT) return kitSay(`You're attuned to ${ATTUNE_LIMIT} things already. End one bond first.`);
  if (attuneItem(item)) shortRest();
  syncPlayerDerived();
  updateHud();
}

function endAttunement(uid) {
  const gear = gearOf();
  const item = inventoryItemByUid(uid);
  gear.attuned = gear.attuned.filter((held) => held !== uid);
  if (item) kitSay(`You let go of ${item.name}. Its magic sleeps.`);
  syncPlayerDerived();
  updateHud();
}

function attuneWorn() {
  for (const item of wornItems()) if (item.attune && !isAttuned(item) && gearOf().attuned.length < ATTUNE_LIMIT) attuneItem(item);
}

{
  const baseShort = shortRest;
  shortRest = function shortRestWithGear() {
    if (combatState && !combatState.resolved) return;
    const before = player.hp;
    baseShort();
    if (gearFx().hitDiceDouble && player.hp > before) {
      const extra = Math.min(player.hp - before, player.maxHp - player.hp);
      player.hp += extra;
      if (extra) logEvent("Rest", `The Periapt of Wound Closure restores ${extra} more HP.`);
    }
    attuneWorn();
    syncPlayerDerived();
    updateHud();
  };
  const baseLong = restoreOnLongRest;
  restoreOnLongRest = function restoreOnLongRestWithGear() {
    if (player.gear) attuneWorn();
    if (player.record) syncPlayerDerived();
    baseLong();
  };
}

// Charges come back at dawn: 1d6 + 1 of them, up to what the thing can hold.
function dawnCheck() {
  const gear = player.gear;
  if (!gear || gear.clock === worldClock) return;
  const span = (worldClock - (gear.clock ?? worldClock) + 1440) % 1440;
  const wait = (360 - (gear.clock ?? worldClock) + 1440) % 1440;
  gear.clock = worldClock;
  if (!wait || wait > span) return;
  for (const item of player.inventory) {
    if (!item.maxCharges || item.spent || item.charges >= item.maxCharges) continue;
    item.charges = Math.min(item.maxCharges, item.charges + 2 + Math.floor(Math.random() * 6));
    logEvent("Dawn", `${item.name} has ${item.charges} charge${item.charges === 1 ? "" : "s"} again.`);
  }
}

{
  const base = tickWorldMagic;
  let owed = 0;
  tickWorldMagic = function tickWorldMagicWithGear(minutes) {
    base(minutes);
    const { regen } = gearFx();
    if (!regen?.length || player.hp <= 0 || player.hp >= player.maxHp) return;
    owed += minutes;
    let healed = 0;
    for (; owed >= 10; owed -= 10) for (const dice of regen) healed += rollDicePlain(dice[0], dice[1]);
    if (healed) player.hp = Math.min(player.maxHp, player.hp + healed);
  };
}

// ------------------------------------------------------------------ Putting things on

let kitNote = "";

function kitSay(text) {
  kitNote = text;
  if (combatState) {
    combatState.status = text;
    updateCombatPanel();
  }
  logEvent("Kit", text);
  if (inventoryVisible) renderKitPanel();
}

const DON_MINUTES = { light: 1, medium: 5, heavy: 10 };
const DOFF_MINUTES = { light: 1, medium: 1, heavy: 5 };

// In a fight: one weapon or trinket in or out for free each turn, a shield costs your action, and armor has to wait.
function kitGate(slot) {
  const c = combatState;
  if (!c) return "";
  if (!playersTurn() || c.busy) return "You can only change gear on your own turn.";
  if (["armor", "head", "cloak", "feet", "hands", "belt", "pack"].includes(slot)) return `There's no time to change that in a fight.${slot === "armor" ? " Armor takes minutes to put on." : ""}`;
  const held = getEquippedItem("shield");
  if (slot === "shield" && (held?.type === "shield" || c.donningShield)) {
    if (!canPay("action")) return "A shield takes your action, and it's spent.";
    pay("action");
    return "";
  }
  if (!c.eco.handled) {
    c.eco.handled = true;
    return "";
  }
  if (!canPay("action")) return "You've already handled one thing this turn, and your action is spent.";
  pay("action");
  return "";
}

function chooseSlot(item, wanted) {
  const fits = slotsFor(item);
  if (wanted && fits.includes(wanted)) return wanted;
  if (fits[0] === "ring1") return fits.find((slot) => !getEquippedItem(slot)) || "ring1";
  return fits[0];
}

equipInventoryItem = function equipGear(uid, wanted = null) {
  const item = inventoryItemByUid(uid);
  const slot = item && chooseSlot(item, wanted);
  if (!slot) return false;
  if (player.equipment[slot] === uid) return true;
  if (combatState) combatState.donningShield = item.type === "shield";
  const refused = kitGate(slot);
  if (refused) {
    kitSay(refused);
    return false;
  }
  const eq = player.equipment;
  const old = getEquippedItem(slot);
  for (const [name] of equipmentSlots) if (eq[name] === uid) eq[name] = null;
  eq[slot] = uid;
  const notes = [];
  // Two hands is all anyone has.
  if (slot === "weapon" && item.twoHanded && getEquippedItem("shield")) {
    notes.push(`It needs both hands, so you stow your ${getEquippedItem("shield").name}.`);
    eq.shield = null;
  }
  if (slot === "shield" && getEquippedItem("weapon")?.twoHanded) {
    notes.push(`Your ${getEquippedItem("weapon").name} needs both hands, so you stow it.`);
    eq.weapon = null;
  }
  if (slot === "armor" && !combatState) {
    const minutes = (DON_MINUTES[item.armorType] || 0) + (old ? DOFF_MINUTES[old.armorType] || 0 : 0);
    if (minutes) {
      advanceWorldTime(minutes);
      notes.push(`That took ${minutes} minute${minutes === 1 ? "" : "s"}.`);
    }
  }
  if (item.attune && !isAttuned(item)) notes.push("Its magic sleeps until you attune to it over a short rest.");
  if (item.damage && !weaponIsProficient(item)) notes.push("You aren't proficient with it.");
  if (!armorIsProficient(item)) notes.push("You aren't trained in it: disadvantage on Strength and Dexterity rolls.");
  syncPlayerDerived();
  updateHud();
  kitSay(`${item.name} equipped. ${notes.join(" ")}`.trim());
  if (!combatState) lootTone(320, 0.08, 0.04, "triangle");
  if (combatState) updateCombatPanel();
  return true;
};

unequipSlot = function stowGear(slot) {
  const item = getEquippedItem(slot);
  if (!item) return;
  if (slot === "pack" && stowedStacks().length + 1 > BARE_SLOTS) {
    kitSay(`Without it you can only carry ${BARE_SLOTS} things. Empty it first, or swap it for another pack.`);
    return;
  }
  const refused = kitGate(slot);
  if (refused) {
    kitSay(refused);
    return;
  }
  player.equipment[slot] = null;
  if (slot === "armor" && !combatState) advanceWorldTime(DOFF_MINUTES[item.armorType] || 0);
  syncPlayerDerived();
  updateHud();
  kitSay(`${item.name} stowed.`);
  if (combatState) updateCombatPanel();
};

// Two weapon sets. The other one is only there once you've put a weapon in it.
const SET_SLOTS = ["weapon", "shield", "ranged"];

function otherSetReady() {
  const other = gearOf().sets[gearOf().set ? 0 : 1];
  return !!other && ["weapon", "ranged"].some((slot) => inventoryItemByUid(other[slot]));
}

function swapWeaponSet() {
  const gear = gearOf();
  const next = gear.set ? 0 : 1;
  // An empty set starts as a copy of what you're holding: changing sets never leaves you bare-handed.
  if (!otherSetReady()) {
    if (combatState) return kitSay("You've nothing else readied.");
    gear.sets[gear.set] = Object.fromEntries(SET_SLOTS.map((slot) => [slot, player.equipment[slot]]));
    gear.sets[next] = { ...gear.sets[gear.set] };
    gear.set = next;
    updateHud();
    return kitSay(`Weapon set ${next + 1} starts as a copy of set ${next ? 1 : 2}. Equip what you'd rather have in it.`);
  }
  const wanted = gear.sets[next];
  const shieldMoves = [getEquippedItem("shield"), inventoryItemByUid(wanted.shield)].some((item) => item?.type === "shield") && wanted.shield !== player.equipment.shield;
  if (combatState) combatState.donningShield = shieldMoves;
  const refused = kitGate(shieldMoves ? "shield" : "weapon");
  if (refused) return kitSay(refused);
  gear.sets[gear.set] = Object.fromEntries(SET_SLOTS.map((slot) => [slot, player.equipment[slot]]));
  gear.set = next;
  for (const slot of SET_SLOTS) player.equipment[slot] = inventoryItemByUid(wanted[slot]) ? wanted[slot] : null;
  const twoHanded = getEquippedItem("weapon")?.twoHanded;
  if (twoHanded && getEquippedItem("shield")?.type === "shield") player.equipment.shield = null;
  syncPlayerDerived();
  updateHud();
  const names = SET_SLOTS.map((slot) => getEquippedItem(slot)?.name).filter(Boolean);
  kitSay(`Weapon set ${next + 1}: ${names.join(", ") || "nothing"}`);
  if (combatState) updateCombatPanel();
  else fxFloat(`Set ${next + 1}`, "#f4d78a", player.x, player.y - 60, 14);
  return undefined;
}

{
  const wrapKit = (base) => function kitWithGear(...args) {
    player.gear = null;
    const out = base(...args);
    player.gear = null;
    gearOf();
    syncPlayerDerived();
    autoBelt();
    return out;
  };
  grantClassKit = wrapKit(grantClassKit);
  if (typeof applyPreset === "function") applyPreset = wrapKit(applyPreset);
  const base = applySave;
  applySave = function applySaveWithGear(data) {
    lastLoadLevel = null;
    const fresh = !data.gear;
    base(data);
    syncPlayerDerived();
    if (fresh) {
      attuneWorn();
      autoBelt();
      syncPlayerDerived();
    }
    // Left bare-handed by an empty second set: take your weapons up again.
    if (!player.equipment.weapon && !player.equipment.ranged && otherSetReady()) swapWeaponSet();
    player.hp = clamp(data.hp, 1, player.maxHp);
  };
}

// ------------------------------------------------------------------ The belt: what you can reach in a hurry

function beltSize() {
  return 4 + (getEquippedItem("belt")?.beltSlots || 0);
}

function isBeltItem(item) {
  return item?.type === "consumable";
}

function autoBelt() {
  const belt = gearOf().belt;
  const size = beltSize();
  while (belt.length < size) belt.push(null);
  for (const item of player.inventory) {
    if (!isBeltItem(item) || item.cat === "food" || item.xp || belt.slice(0, size).includes(item.id)) continue;
    const open = belt.findIndex((id, index) => index < size && !id);
    if (open < 0) return;
    belt[open] = item.id;
  }
}

function useBeltSlot(index) {
  const id = gearOf().belt[index];
  const item = id && player.inventory.find((held) => held.id === id);
  if (!item) {
    showPrompt(id ? `You're out of ${itemCatalog[id]?.name || "that"}.` : "That loop on your belt is empty.");
    return;
  }
  if (item.zap) {
    showPrompt(`${item.name} is for a fight.`);
    return;
  }
  useInventoryItem(item.uid);
}

{
  const base = useInventoryItem;
  useInventoryItem = function useGearItem(uid, options = {}) {
    const item = inventoryItemByUid(uid);
    if (!item) return;
    if (combatState) {
      toggleInventoryPanel(false);
      heroDrink(item);
      return;
    }
    if (item.buff) {
      drinkBuff(item);
      return;
    }
    if (item.heal && player.hp >= player.maxHp && !options.silent) {
      kitSay("You're already at full health.");
      return;
    }
    base(uid, options);
  };
}

function drinkBuff(item) {
  const { buff } = item;
  removeInventoryItem(item.uid);
  player.activeSpells = (player.activeSpells || []).filter((entry) => entry.id !== `potion:${item.id}`);
  player.activeSpells.push({ id: `potion:${item.id}`, castId: `potion:${item.id}:${Date.now()}`, name: item.name, mods: buff.mods, endsAt: worldMinutes() + buff.minutes, conc: false, text: buff.text, color: GEAR_ART[item.id].c1, data: null });
  if (buff.temp) player.tempHp = Math.max(player.tempHp || 0, buff.temp);
  syncPlayerDerived();
  updateHud();
  logEvent("Item", `${item.name}: ${buff.text}.`);
  fxFloat(item.name, GEAR_ART[item.id].c1, player.x, player.y - 60, 14);
  fxBurst(player.x, player.y - 20, [GEAR_ART[item.id].c1, GEAR_ART[item.id].c2], 18, 60);
}

function heroDrink(item) {
  heroAct(async (fight) => {
    if (!canPay("action") || !player.inventory.includes(item)) {
      fight.status = "You've no action left for that.";
      return;
    }
    if (!item.buff && !item.heal) {
      fight.status = "Not in the middle of a fight.";
      return;
    }
    pay("action");
    if (item.buff) {
      const speed = player.speed;
      drinkBuff(item);
      fight.eco.move += Math.max(0, player.speed - speed);
      appendCombatLog(`You drink the ${item.name}: ${item.buff.text}.`);
      return;
    }
    removeInventoryItem(item.uid);
    player.potions = countInventoryItems("healing_potion");
    await heroHeal(item.name, [{ count: item.heal[0], sides: item.heal[1], label: item.name, color: "#8a2a4a" }], item.heal[2] ? [{ value: item.heal[2], label: "Potion" }] : []);
  });
}

window.addEventListener("keydown", (event) => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "")) return;
  const key = event.key.toLowerCase();
  if (characterUiOpen || worldMapOpen || lootState || minigame || activeNpc || activeSite || stories.open) return;
  if (/^[6-9]$/.test(key) && !combatState && !inventoryVisible) {
    event.preventDefault();
    useBeltSlot(Number(key) - 6);
  }
});

// ------------------------------------------------------------------ Ammunition

function ammoFor(weapon) {
  if (!weapon?.ammo) return null;
  const chosen = gearOf().ammo[weapon.ammo];
  const list = player.inventory.filter((item) => item.ammoFor === weapon.ammo && item.qty > 0);
  return list.find((item) => item.id === chosen) || list.sort((a, b) => (a.value || 0) - (b.value || 0))[0] || null;
}

function ammoLeftFor(weapon) {
  return weapon?.ammo ? ammoFor(weapon)?.qty || 0 : null;
}

function spendAmmo(weapon) {
  const shot = ammoFor(weapon);
  if (!shot) return null;
  shot.qty -= 1;
  if (combatState) {
    combatState.shots ||= {};
    combatState.shots[shot.id] = (combatState.shots[shot.id] || 0) + 1;
    if (weapon.loading) combatState.loaded = combatState.turnSerial || 0;
  }
  if (shot.qty <= 0) {
    removeInventoryItem(shot.uid);
    logEvent("Ammunition", `That was the last of your ${shot.name.toLowerCase()}.`);
  }
  return shot;
}

{
  // An empty bow is a stick: fall back on something to throw.
  const base = heroRangedWeapon;
  heroRangedWeapon = function heroRangedWeaponWithAmmo() {
    const weapon = base();
    if (!weapon.ammo || ammoFor(weapon)) return weapon;
    const main = getEquippedItem("weapon");
    return main?.thrown ? main : THROWN_STONE;
  };
}

// A crossbow takes your whole action to load, so it looses one bolt a turn.
function rangedBlocked() {
  const c = combatState;
  if (!c || !heroRangedWeapon().loading) return "";
  return c.loaded !== undefined && c.loaded === (c.turnSerial || 0) ? "Loading: one shot a turn with a crossbow." : "";
}

{
  const base = finishCombat;
  finishCombat = function finishCombatWithArrows(fight) {
    const found = [];
    if (player.hp > 0) {
      for (const [id, shots] of Object.entries(fight?.shots || {})) {
        const back = Math.floor(shots / 2);
        if (!back) continue;
        addItemToInventory(id, { qty: back });
        found.push(`${back} ${itemCatalog[id].name.toLowerCase()}`);
      }
      if (fight) fight.shots = {};
    }
    gearAttack = null;
    const out = base(fight);
    tidyGear();
    if (found.length) logEvent("Ammunition", `You gather up ${found.join(" and ")} from the field.`);
    syncPlayerDerived();
    return out;
  };
}

// ------------------------------------------------------------------ Attacking with it

let gearAttack = null;

function heroReach() {
  return getEquippedItem("weapon")?.reach ? 2 : 1;
}

function heroInReach(fighter) {
  const gap = fighterGap(combatState.heroF, fighter);
  return gap <= 1 || (gap <= heroReach() && fightersSee(combatState.heroF, fighter));
}

const reachCache = {};
function reachSquares(reach) {
  if (reachCache[reach]) return reachCache[reach];
  const out = [];
  for (let dx = -reach; dx <= reach; dx += 1) for (let dy = -reach; dy <= reach; dy += 1) if (dx || dy) out.push([dx, dy]);
  return (reachCache[reach] = out);
}

function isMagicWeapon(weapon) {
  return !!weapon && (!!weapon.bonus || !!weapon.elem || !!weapon.vs || ["rare", "epic", "legendary"].includes(weapon.rarity));
}

{
  const base = heroWeaponAttack;
  heroWeaponAttack = async function heroWeaponAttackGeared(target, style, options = {}) {
    if (style === "ranged" && !options.reaction && rangedBlocked()) {
      combatState.status = rangedBlocked();
      return undefined;
    }
    try {
      return await base(target, style, options);
    } finally {
      gearAttack = null;
    }
  };
  const baseBonus = heroAttackBonusFromStatuses;
  heroAttackBonusFromStatuses = function heroAttackBonusWithGear(kind) {
    const out = baseBonus(kind);
    if (gearAttack?.weapon && itemActive(gearAttack.weapon)) out.bonus += gearAttack.weapon.bonus || 0;
    if (activeHeroMods().gearBless) out.dice = [...out.dice, [1, 4]];
    return out;
  };
  const basePreview = weaponAttackBonus;
  weaponAttackBonus = function weaponAttackBonusGeared(weapon, style) {
    return basePreview(weapon, style) + (weapon && itemActive(weapon) ? weapon.bonus || 0 : 0);
  };
  const baseEdges = heroAttackEdges;
  heroAttackEdges = function heroAttackEdgesGeared(target, style, weapon) {
    const edges = baseEdges(target, style, weapon);
    if (style !== "spell" && loadState().dis) edges.dis.push("a heavy load");
    return edges;
  };
  const baseSpec = weaponDamageSpec;
  weaponDamageSpec = function weaponDamageSpecGeared(weapon, ability, style, target, crit, hadAdv) {
    const spec = baseSpec(weapon, ability, style, target, crit, hadAdv);
    const mult = crit ? 2 : 1;
    // A second blade gets no help from your arm.
    if (gearAttack?.offhand) spec.flat = spec.flat.filter((part) => part.label !== ability.toUpperCase() || part.value < 0);
    const add = (dice, type, label) => spec.groups.push({ count: dice[0] * mult, sides: dice[1], label, color: shade(DAMAGE_COLORS[type], -0.4), type });
    if (weapon && itemActive(weapon)) {
      if (weapon.bonus) spec.flat.push({ value: weapon.bonus, label: "Magic" });
      if (weapon.elem && (!weapon.elem.only || weapon.elem.only === style)) add(weapon.elem.dice, weapon.elem.type, weapon.elem.type);
      if (weapon.vs?.types.includes(creatureType(target))) add(weapon.vs.dice, weapon.vs.type, weapon.vs.label);
    }
    const shot = gearAttack?.shot;
    if (shot?.elem) add(shot.elem.dice, shot.elem.type, shot.name);
    if (style === "ranged" && weapon?.ammo === "arrow" && gearFx().bowDamage) spec.flat.push({ value: gearFx().bowDamage, label: "Bracers" });
    return spec;
  };
}

// Each part of the blow meets the target's resistances by its own type.
function typedWeaponDamage(target, spec, roll, weapon, shot) {
  const main = weapon?.dmg || (weapon?.improvised || !weapon ? "bludgeoning" : "slashing");
  const parts = {};
  const add = (type, amount) => { parts[type] = (parts[type] || 0) + amount; };
  let at = 0;
  for (const group of spec.groups) {
    let sum = 0;
    for (let i = 0; i < group.count; i += 1) sum += roll.values[at + i] || 0;
    at += group.count;
    add(group.type || (/Smite/.test(group.label) ? "radiant" : main), sum);
  }
  add(main, spec.flat.reduce((sum, part) => sum + part.value, 0));
  if (main !== "bludgeoning" && player.gear?.honed > worldMinutes()) add(main, 1);
  const c = combatState;
  const before = c.magicWeapon;
  if (isMagicWeapon(weapon) || weapon?.silvered || shot?.magic || shot?.silvered) c.magicWeapon = true;
  let total = 0;
  const notes = [];
  for (const [type, amount] of Object.entries(parts)) {
    const met = adjustDamage(target, amount, type);
    total += met.amount;
    if (met.note) notes.push(met.note);
  }
  c.magicWeapon = before;
  // Nothing resisted: keep the tray's own total, with its floor of one.
  return { total: notes.length ? Math.max(0, total) : roll.total, note: notes.length ? ` (${notes.join("; ")})` : "" };
}

const HIT_FX = {
  fire: ["#ff7a2f", "#ffd08a", "#ffb04a"], cold: ["#8fdcff", "#ffffff", "#c8f0ff"], lightning: ["#9fb8ff", "#ffffff", "#e0e8ff"], thunder: ["#b7c9ff", "#ffffff", "#8090d0"],
  poison: ["#8fd04a", "#4a7a22", "#d0f08a"], acid: ["#c4e04a", "#f4ffb0", "#80a020"], radiant: ["#ffe48a", "#ffffff", "#ffc84a"], force: ["#d79aff", "#ffffff", "#a86bff"],
};

function elementFx(x, y, type, strength = 1) {
  const colors = HIT_FX[type];
  if (!colors) return;
  fxBurst(x, y - 20, colors, Math.round(16 * strength), 90);
  if (type === "thunder" || type === "lightning" || strength > 1.4) fxShockwave(x, y, colors[0], TILE * 0.9 * strength);
  if (type === "fire" || type === "radiant") fxFlash(colors[0], 0.08 * strength);
}

function gearHitFx(target, weapon, shot, crit) {
  const type = shot?.elem?.type || (weapon && itemActive(weapon) ? weapon.elem?.type || (weapon.vs?.types.includes(creatureType(target)) ? weapon.vs.type : null) : null);
  if (type) elementFx(target.x, target.y, type, crit ? 1.7 : 1);
}

async function gearAfterHit(target, weapon, shot, dealt) {
  const hit = weapon && itemActive(weapon) ? weapon.onHit : null;
  if (!hit || dealt <= 0) return;
  if (hit.heal && player.hp < player.maxHp) {
    const healed = Math.min(player.maxHp - player.hp, rollDicePlain(hit.heal[0], hit.heal[1]));
    player.hp += healed;
    healFx(healed);
    appendCombatLog(`${weapon.name} drinks deep: you recover ${healed} HP.`);
    updateHud();
  }
  if (hit.status && target.hp > 0 && !statusSave(target, hit.save, hit.dc, weapon.name)) {
    addStatus(target, hit.status, { rounds: hit.rounds, source: player });
  }
}

{
  const base = retaliate;
  retaliate = async function retaliateWithGear(attacker) {
    await base(attacker);
    for (const back of gearFx().retaliate || []) {
      if (!combatState || !fighterAlive(attacker)) return;
      const amount = rollDicePlain(back.dice[0], back.dice[1]);
      elementFx(attacker.ent.x, attacker.ent.y, back.type);
      const dealt = await hurtCreature(attacker.ent, amount, back.type, { label: back.name });
      appendCombatLog(`${back.name} strikes back: ${attacker.ent.kind} takes ${dealt} ${back.type}.`);
    }
  };
  // Displacement holds until something lands, then flickers until your next turn.
  const baseEdges = statusAttackEdges;
  statusAttackEdges = function statusAttackEdgesGeared(attacker, target, squares, ranged) {
    const edges = baseEdges(attacker, target, squares, ranged);
    if (target === player && gearFx().displace && combatState && combatState.displacedAt !== combatState.round) edges.dis.push("Cloak of Displacement");
    return edges;
  };
  const baseHit = heroTakesHit;
  heroTakesHit = function heroTakesHitGeared(damage, type) {
    const out = baseHit(damage, type);
    if (combatState && out.damage > 0) combatState.displacedAt = combatState.round;
    return out;
  };
}

registerStatus("gear_haste", { name: "Boots of Speed", icon: "»", color: "#ffe48a", text: "Speed doubled.", mods: { speedMult: 2 } });

// ------------------------------------------------------------------ Extra things to do in a fight

function offhandReady() {
  const main = getEquippedItem("weapon");
  const off = getEquippedItem("shield");
  return main?.light && off?.type === "weapon" && off.light ? off : null;
}

function zapText(item) {
  const { zap } = item;
  const bits = [`${zap.range} ft`];
  if (zap.dice) bits.push(`${zap.shots > 1 ? `${zap.shots} × ` : ""}${zap.dice[0]}d${zap.dice[1]}${zap.dice[2] ? `+${zap.dice[2]}` : ""} ${zap.type}`);
  if (zap.radius) bits.push(`${zap.radius * GRID_FEET} ft around the target`);
  if (zap.save) bits.push(`${zap.save.toUpperCase()} save${zap.dice ? " for half" : ""}`);
  if (zap.status) bits.push(CONDITIONS[zap.status].name.toLowerCase());
  if (zap.types) bits.push(`only ${zap.types.join(" and ")}`);
  return bits.join(", ");
}

function gearActions() {
  const c = combatState;
  const list = [];
  const off = offhandReady();
  if (off) {
    const targets = heroMeleeTargets().filter((foe) => fighterGap(c.heroF, foeFighter(foe)) <= 1);
    list.push({
      id: "offhand", icon: "⚔", label: `Off Hand: ${off.name}`, cost: "bonus", detail: `A second strike with your ${off.name}: ${diceText(...weaponDice(off).slice(0, 2))}, without your ability modifier.`,
      blocked: !canPay("bonus") ? "No bonus action left." : !c.eco.attackedThisTurn ? "Take the Attack action first." : !targets.length ? "No foe within 5 ft." : "",
      run: () => heroAct(async () => {
        const target = targets.includes(c.enemy) ? c.enemy : targets[0];
        if (!target || !canPay("bonus")) return;
        pay("bonus");
        await heroWeaponAttack(target, "melee", { reaction: true, offhand: true });
      }),
    });
  }
  const noAction = !canPay("action") ? "No action left." : "";
  const seen = new Set();
  for (const item of player.inventory) {
    if (item.type !== "consumable" || !item.zap || seen.has(item.id)) continue;
    seen.add(item.id);
    list.push({ id: `use:${item.id}`, icon: item.scroll ? "≣" : "✹", label: item.name, cost: "action", count: countInventoryItems(item.id), detail: `${item.scroll ? "Read" : "Throw"}: ${zapText(item)}.${item.scroll && !spellAbility() ? ` You're no caster: an Arcana check or it's wasted.` : ""}`, blocked: noAction, run: () => setCombatMode({ kind: "flask", id: item.id, item }) });
  }
  for (const id of gearOf().belt.slice(0, beltSize())) {
    const item = id && player.inventory.find((held) => held.id === id && held.buff);
    if (item) list.push({ id: `use:${id}`, icon: "⚗", label: item.name, cost: "action", count: countInventoryItems(id), detail: `Drink: ${item.buff.text}.`, blocked: noAction, run: () => heroDrink(item) });
  }
  for (const item of wornItems()) {
    if (item.type === "consumable" || !itemActive(item)) continue;
    const empty = item.charges <= 0 ? (item.spent ? "It's used up." : "No charges left until dawn.") : "";
    if (item.zap) list.push({ id: `use:${item.id}`, icon: "✦", label: item.name, cost: "action", count: item.charges, detail: `${zapText(item)}. Uses a charge.`, blocked: empty || noAction, run: () => setCombatMode({ kind: "flask", id: item.id, item }) });
    if (item.boost) {
      list.push({
        id: `use:${item.id}`, icon: "»", label: item.name, cost: item.boost.cost, count: item.charges, detail: item.boost.text, blocked: empty || (!canPay(item.boost.cost) ? "No bonus action left." : ""),
        run: () => heroAct(async (fight) => {
          if (item.charges <= 0 || !canPay(item.boost.cost)) return;
          pay(item.boost.cost);
          item.charges -= 1;
          addStatus(player, item.boost.status, { rounds: item.boost.rounds, source: player });
          fight.eco.move += player.speed;
          fxBurst(player.x, player.y, [GEAR_ART[item.id].c1, GEAR_ART[item.id].c2], 20, 80);
          appendCombatLog(`${item.name}: your speed is doubled.`);
        }),
      });
    }
  }
  if (otherSetReady()) list.push({ id: "swapset", icon: "⇄", label: `Weapon Set ${gearOf().set ? 1 : 2}`, cost: "free", detail: "Swap to your other weapon set. Free once a turn; a shield takes your action.", blocked: "", run: swapWeaponSet });
  return list;
}

// Flasks, scrolls, wands and rings: one flow for anything pointed at a foe.
function heroZap(foe, item) {
  heroAct(async (fight) => {
    const { zap } = item;
    if (!canPay("action")) return;
    if (item.type === "consumable" ? !player.inventory.includes(item) : item.charges <= 0) return;
    const target = foeFighter(foe);
    if (!target || !fightersSee(fight.heroF, target)) {
      fight.status = "No line of sight.";
      return;
    }
    pay("action");
    breakHiding();
    if (item.type === "consumable") removeInventoryItem(item.uid);
    else {
      item.charges -= 1;
      if (item.spent && item.charges <= 0) {
        removeInventoryItem(item.uid);
        syncPlayerDerived();
        appendCombatLog(`The last of the ${item.name} is gone.`);
      }
    }
    if (item.scroll && !spellAbility()) {
      const read = rollD20("int", 10 + item.scroll, `Read ${item.name}`, { skill: "arcana" });
      await combatWait(0.5);
      if (!read.success) {
        appendCombatLog("The words slip away, and the scroll crumbles.");
        fight.status = "The scroll is wasted.";
        return;
      }
    }
    const color = zap.color || DAMAGE_COLORS[zap.type];
    await lungeAt(fight.heroF, target, 5);
    let landed = true;
    let shots = zap.shots || 1;
    if (zap.attack !== undefined) {
      let hits = 0;
      let crit = false;
      const edges = heroAttackEdges(foe, "spell", null);
      for (let i = 0; i < shots; i += 1) {
        const bonus = zap.attack || (item.flask ? abilityMod("dex") : 0);
        const result = rollD20(null, foeEffectiveAc(foe), item.name, { attack: true, bonus, adv: edges.adv.join(", ") || undefined, dis: edges.dis.join(", ") || undefined });
        await launchProjectile(fight.heroF, target, { kind: "bolt", color, glow: "#ffffff", hit: result.success });
        if (result.success) hits += 1;
        crit ||= result.crit;
      }
      landed = hits > 0;
      shots = hits + (crit ? 1 : 0);
      if (landed) await combatWait(0.3);
    } else {
      for (let i = 0; i < shots; i += 1) await launchProjectile(fight.heroF, target, { kind: "bolt", color, glow: "#ffffff", hit: true });
    }
    if (!landed) {
      combatSound("miss");
      actorDodge(foe);
      appendCombatLog(`${item.name} misses ${foe.kind}.`);
      return;
    }
    const center = fighterTile(target);
    const victims = (zap.radius ? aliveFoeFighters().filter((fighter) => tileGap(fighterTile(fighter), center) <= zap.radius) : [target]).map((fighter) => fighter.ent);
    if (zap.radius) fxShockwave(foe.x, foe.y, color, TILE * (zap.radius + 0.4));
    elementFx(foe.x, foe.y, zap.type, zap.radius ? 2 : 1.2);
    let rolled = 0;
    if (zap.dice) {
      const roll = await rollDamageTray({ title: `${item.name} (${zap.type})`, groups: [{ count: zap.dice[0] * shots, sides: zap.dice[1], label: item.name, color: shade(color, -0.4) }], flat: zap.dice[2] ? [{ value: zap.dice[2] * shots, label: "Magic" }] : [], min: 1 });
      if (!fightLive(fight)) return;
      rolled = roll.total;
    }
    const told = [];
    for (const victim of victims) {
      if (victim.hp <= 0) continue;
      if (zap.types && !zap.types.includes(creatureType(victim))) {
        told.push(`${victim.kind} is only wet`);
        continue;
      }
      const saved = zap.save ? statusSave(victim, zap.save, zap.dc, item.name) : false;
      if (rolled) {
        const dealt = await hurtCreature(victim, saved ? Math.floor(rolled / 2) : rolled, zap.type, { label: item.name, quiet: victims.length > 1 });
        told.push(`${victim.kind} takes ${dealt ?? 0}${saved ? " (saved)" : ""}`);
      }
      if (zap.status && !saved && victim.hp > 0) addStatus(victim, zap.status, { rounds: zap.rounds ?? null, source: player });
      if (!rolled) told.push(`${victim.kind} ${saved ? "slips free" : `is ${CONDITIONS[zap.status].name.toLowerCase()}`}`);
    }
    await combatWait(0.4);
    appendCombatLog(`${item.name}: ${told.join(", ")}.`);
    fight.status = `${item.name} does its work.`;
    updateHud();
  });
}

// ------------------------------------------------------------------ Words about it

function gearTraits(item) {
  const out = [];
  const signed = (n) => (n > 0 ? `+${n}` : `${n}`);
  const names = (list) => list.map((tag) => SKILLS[tag]?.name || tag).join(", ");
  if (item.damage) {
    const worn = item.versatile ? ` (${item.versatile[0]}d${item.versatile[1]} in two hands)` : "";
    out.push(`${item.damage[0]}d${item.damage[1]}${item.damage[2] ? signed(item.damage[2]) : ""} ${item.dmg || ""}${worn}`);
    if (item.silvered) out.push("Silvered: bites things that shrug off plain steel");
    if (item.bonus) out.push(`${signed(item.bonus)} to hit and damage`);
    if (item.elem) out.push(`+${item.elem.dice[0]}d${item.elem.dice[1]} ${item.elem.type}${item.elem.only ? " when thrown" : ""}`);
    if (item.vs) out.push(`+${item.vs.dice[0]}d${item.vs.dice[1]} ${item.vs.type} against ${item.vs.types.join(" and ")}`);
    if (item.onHit?.heal) out.push(`Each hit heals you ${item.onHit.heal[0]}d${item.onHit.heal[1]}`);
    if (item.onHit?.status) out.push(`On a hit: ${item.onHit.save.toUpperCase()} save or ${CONDITIONS[item.onHit.status].name.toLowerCase()}`);
    const props = [];
    for (const [key, label] of [["light", "Light"], ["finesse", "Finesse"], ["thrown", "Thrown"], ["heavy", "Heavy"], ["twoHanded", "Two-handed"], ["reach", "Reach 10 ft"], ["loading", "Loading"]]) if (item[key]) props.push(label);
    const range = item.thrown || item.style === "ranged" ? weaponRange(item) : null;
    if (range) props.push(`Range ${range[0]}/${range[1]} ft`);
    if (item.ammo) props.push(`Uses ${item.ammo}s`);
    if (props.length) out.push(props.join(", "));
    if (!weaponIsProficient(item)) out.push("!Not proficient: no proficiency bonus");
  }
  if (item.armorBase) out.push(`AC ${item.armorBase}${item.dexCap >= 10 ? " + Dex" : item.dexCap ? ` + Dex (up to ${item.dexCap})` : ""}, ${item.armorType}`);
  if (item.acBonus) out.push(`AC ${signed(item.acBonus)}`);
  if (item.strReq) out.push(`${player.stats.str < item.strReq ? "!" : ""}Needs Strength ${item.strReq}, or −10 ft speed`);
  if (item.stealthDis) out.push("!Disadvantage on Stealth");
  if (!armorIsProficient(item)) out.push("!Not trained: disadvantage on Str and Dex rolls");
  if (item.skillBonus) out.push(`${SKILLS[item.skillBonus.tag]?.name || item.skillBonus.tag} +${item.skillBonus.amount}`);
  const fx = item.fx && typeof item.fx === "object" ? item.fx : {};
  if (fx.ac) out.push(`AC ${signed(fx.ac)}`);
  if (fx.saves) out.push(`All saves ${signed(fx.saves)}`);
  if (fx.checks) out.push(`All skills ${signed(fx.checks)}`);
  if (fx.bareAc) out.push(`AC ${signed(fx.bareAc)} with no armor or shield`);
  if (fx.bowDamage) out.push(`Bow damage ${signed(fx.bowDamage)}`);
  for (const [stat, score] of Object.entries(fx.set || {})) out.push(`${ABILITIES.find((a) => a.key === stat).name} becomes ${score}, if it was lower`);
  for (const [stat, score] of Object.entries(fx.add || {})) out.push(`${ABILITIES.find((a) => a.key === stat).name} ${signed(score)}, up to 20`);
  for (const [tag, amount] of Object.entries(fx.skills || {})) out.push(`${names([tag])} ${signed(amount)}`);
  if (fx.skillAdv) out.push(`Advantage on ${names(fx.skillAdv)}`);
  if (fx.initAdv) out.push("Advantage on initiative");
  if (fx.resist) out.push(`Resistance to ${fx.resist.join(", ")}`);
  if (fx.retaliate) out.push(`Whoever hits you up close takes ${fx.retaliate.dice[0]}d${fx.retaliate.dice[1]} ${fx.retaliate.type}`);
  if (fx.displace) out.push("Attacks on you have disadvantage until one lands each round");
  if (fx.regen) out.push(`Heals ${fx.regen[0]}d${fx.regen[1]} every ten minutes`);
  if (fx.hitDiceDouble) out.push("Hit dice heal twice as much");
  if (fx.minSpeed) out.push(`Speed at least ${fx.minSpeed} ft`);
  if (fx.unburdened) out.push("A load doesn't slow you until your limit");
  if (item.lightR) out.push("Sheds light");
  if (item.zap) out.push(zapText(item));
  if (item.boost) out.push(item.boost.text);
  if (item.maxCharges) out.push(`${item.charges} of ${item.maxCharges} charges${item.spent ? ", and no more after" : ", back at dawn"}`);
  if (item.scroll) out.push(`Casters read it freely; others need an Arcana check`);
  if (item.heal) out.push(`Heals ${item.heal[0]}d${item.heal[1]}${item.heal[2] ? `+${item.heal[2]}` : ""}`);
  if (item.buff) out.push(item.buff.text);
  if (item.ammoFor) {
    if (item.elem) out.push(`+${item.elem.dice[0]}d${item.elem.dice[1]} ${item.elem.type}`);
    if (item.silvered) out.push("Counts against creatures that shrug off plain steel");
    out.push(`For ${item.ammoFor === "bolt" ? "crossbows" : "bows"}. Half can be recovered after a fight`);
  }
  if (item.slots) out.push(`${item.slots} carrying slots`);
  if (item.holds) out.push(`The first ${item.holds} lb inside weighs nothing`);
  if (item.beltSlots) out.push(`${item.beltSlots} more belt slots`);
  return out;
}

itemMetaText = function gearMetaText(item) {
  const bits = gearTraits(item).map((text) => text.replace(/^!/, ""));
  if (item.weight !== undefined) bits.push(`${Number(itemWeight(item).toFixed(2))} lb`);
  return bits.join(" | ");
};

{
  const base = stackKey;
  stackKey = function stackKeyGeared(item) {
    return item.ammoFor ? `ammo:${item.id}` : `${base(item)}|${item.maxCharges ? item.uid : ""}`;
  };
  const baseCompare = compareWithEquipped;
  compareWithEquipped = function compareWithEquippedGeared(item) {
    if (item.type === "shield" && getEquippedItem("shield")?.type === "weapon") return null;
    return item.damage || item.armorBase || item.acBonus ? baseCompare({ ...item, slot: chooseSlot(item) }) : null;
  };
  const baseSell = sellPrice;
  sellPrice = function sellPriceByCount(npc, item) {
    if (!item.bundle) return baseSell(npc, item);
    const value = Math.floor((item.value * item.qty) / item.bundle);
    return value ? baseSell(npc, { ...item, value }) : 0;
  };
  const baseAttackCat = itemCategory;
  itemCategory = function itemCategoryGeared(item) {
    return item.type === "wondrous" ? "wondrous" : baseAttackCat(item);
  };
  Object.assign(SHOP_BUYERS.Smith.cats, { ammo: 0.5 });
  Object.assign(SHOP_BUYERS.Priest.cats, { wondrous: 0.5 });
}

// ------------------------------------------------------------------ Where to find it

const PLAIN_ARMS = NEW_ITEM_IDS.filter((id) => itemCatalog[id].rarity === "common" && ["weapon", "armor", "shield"].includes(itemCatalog[id].type) && itemCatalog[id].value <= 200);
GEAR_BASES.push(...PLAIN_ARMS);
LOOT_POOLS.potions.push(["superior_healing", 0.4], ["giant_strength", 1], ["potion_speed", 0.5], ["potion_heroism", 1], ["acid_vial", 2], ["holy_water", 2], ["frost_flask", 1.5], ["scroll_fireball", 0.4]);
LOOT_POOLS.thief.push(["arrows", 3], ["bolts", 2], ["acid_vial", 0.6], ["bandolier", 0.3]);
LOOT_POOLS.hunter.push(["arrows", 6], ["silvered_arrows", 0.4], ["travel_boots", 0.4]);
LOOT_POOLS.grave.push(["holy_water", 1], ["iron_helm", 0.5]);
LOOT_POOLS.lore.push(["scroll_fireball", 0.4]);
LOOT_POOLS.cave.push(["fire_arrows", 0.5], ["thunder_bolts", 0.5]);
LOOT_POOLS.charms.push(...MAGIC_GEAR.filter((id) => itemCatalog[id].type === "wondrous" && itemCatalog[id].rarity !== "epic").map((id) => [id, itemCatalog[id].rarity === "uncommon" ? 1.2 : 0.35]));

function rollMagicGear(tier) {
  const weights = { uncommon: 10, rare: 3 + tier * 1.5, epic: tier * 0.5 };
  return createItem(weightedChoice(Math.random, MAGIC_GEAR.map((id) => [id, weights[itemCatalog[id].rarity] || 0])));
}

{
  const base = rollGear;
  rollGear = function rollGearWithMagic(tier, allowNamed = false) {
    return Math.random() < (allowNamed ? 0.12 : 0.03) + tier * (allowNamed ? 0.05 : 0.02) ? rollMagicGear(tier) : base(tier, allowNamed);
  };
}

const plain = (...slots) => NEW_ITEM_IDS.filter((id) => itemCatalog[id].rarity === "common" && slots.includes(itemCatalog[id].slot));
const SHOP_GEAR = {
  Smith: { stock: ["longsword", "shortsword", "chain_shirt", "chain_mail", "plate_armor", ...plain("weapon", "shield"), "scale_mail", "breastplate", "half_plate", "splint_armor", "iron_helm"], count: 7, always: ["steel_shield"], magic: 0.35, kind: ["weapon", "armor", "shield"] },
  Fletcher: { stock: ["light_crossbow", "heavy_crossbow", "hand_crossbow", "javelin", "dart", "silvered_arrows", "fire_arrows", "thunder_bolts"], count: 4, always: ["arrows", "bolts"], magic: 0 },
  Tanner: { stock: ["studded_leather", "padded_armor", "hide_armor", "travel_boots", "winter_mantle", "whip", "bandolier"], count: 4, always: ["backpack"], magic: 0 },
  Merchant: { stock: ["winter_mantle", "travel_boots", "bandolier", "acid_vial", "potion_heroism", "giant_strength", "scroll_fireball", "holy_water"], count: 4, always: ["backpack", "bedroll", "waterskin", "rations"], magic: 1, kind: ["wondrous", "pack"] },
  Peddler: { stock: ["frost_flask", "acid_vial", "tallow_candles", "travel_boots", "honey_jar", "glass_vial", "linen"], count: 4, always: ["waterskin"], magic: 0.5, kind: ["wondrous"] },
  Herbalist: { stock: ["superior_healing", "giant_strength", "potion_speed", "potion_heroism", "acid_vial", "frost_flask"], count: 3, always: [], magic: 0 },
  Priest: { stock: ["mace_disruption", "periapt_closure"], count: 0, always: ["holy_water"], magic: 0.25, kind: ["wondrous"] },
};

// The shelves change every week, and the same shop shows the same things all week.
function stockShop(npc) {
  const shop = SHOP_GEAR[npc?.role];
  if (!shop || !npcBuyer(npc) && !npc.goods?.length) return;
  const week = Math.floor(worldMinutes() / (7 * 24 * 60));
  if (npc.stockedWeek === week) return;
  npc.stockedWeek = week;
  const random = mulberry32(hashString(`${npc.id}:${week}:stock`));
  const ids = [...shop.always];
  const shelf = [...shop.stock];
  for (let i = 0; i < shop.count && shelf.length; i += 1) ids.push(shelf.splice(Math.floor(random() * shelf.length), 1)[0]);
  if (random() < shop.magic) {
    const finds = MAGIC_GEAR.filter((id) => shop.kind.includes(itemCatalog[id].type) && itemCatalog[id].rarity !== "epic" && id !== "plate_armor");
    ids.push(finds[Math.floor(random() * finds.length)]);
    if (shop.magic >= 1) ids.push(finds[Math.floor(random() * finds.length)]);
  }
  const had = new Set((npc.goods || []).filter((entry) => !entry.weekly).map((entry) => entry.itemId));
  npc.goods = (npc.goods || []).filter((entry) => !entry.weekly);
  for (const id of new Set(ids)) if (!had.has(id)) npc.goods.push({ name: itemCatalog[id].name, price: itemCatalog[id].value, text: itemCatalog[id].summary, itemId: id, weekly: true });
}

{
  const basePanel = renderNpcServicePanel;
  renderNpcServicePanel = function renderNpcServicePanelStocked(npc, tab = null) {
    stockShop(npc);
    return basePanel(npc, tab);
  };
  const baseBuy = buyNpcItem;
  buyNpcItem = function buyWhatYouCanCarry(npc, entry) {
    const item = entry.itemId ? itemCatalog[entry.itemId] : null;
    const problem = item && player.gold >= priceFor(npc, entry) ? carryProblem(item) : "";
    if (problem) {
      ui.npcText.textContent = `${npc.name} looks at your pack and shakes their head: ${problem}`;
      return;
    }
    baseBuy(npc, entry);
    tidyGear();
    autoBelt();
    syncPlayerDerived();
  };
}
