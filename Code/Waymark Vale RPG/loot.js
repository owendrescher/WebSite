"use strict";
// Everything you can find, carry and sell: the item tables, what each foe or
// stash can logically hold, the loot window and the shop's sell tab.

const RARITY = {
  common: { label: "Common", color: "#cfc6ae", boost: 1 },
  uncommon: { label: "Uncommon", color: "#7fd08a", boost: 1.12 },
  rare: { label: "Rare", color: "#6fb4ff", boost: 1.28 },
  epic: { label: "Epic", color: "#c58cff", boost: 1.42 },
  legendary: { label: "Legendary", color: "#ffb347", boost: 1.55 },
};

const CATEGORY_LABELS = {
  hide: "Hide", trophy: "Trophy", food: "Food", scrap: "Scrap", ore: "Ore", valuable: "Valuable", gem: "Gem",
  relic: "Relic", reagent: "Reagent", writing: "Writing", potion: "Potion", weapon: "Weapon", armor: "Armor", shield: "Shield", trinket: "Trinket",
};

// [id, name, icon, rarity, value, weight, summary, extras]
function defineLootItems(cat, rows) {
  for (const [id, name, icon, rarity, value, weight, summary, extras] of rows) {
    const usable = extras?.heal || extras?.xp || extras?.flask;
    itemCatalog[id] = { id, name, type: usable ? "consumable" : "loot", cat, icon, rarity, value, weight, summary, ...extras };
  }
}

defineLootItems("hide", [
  ["wolf_pelt", "Wolf Pelt", "pelt", "common", 6, 3, "Thick grey fur. Tanners always want these."],
  ["dire_pelt", "Dire Wolf Pelt", "pelt", "uncommon", 18, 6, "Big enough to bed down on."],
  ["deer_hide", "Deer Hide", "pelt", "common", 6, 3, "Supple and soft. Tanners pay well for it."],
  ["plain_hide", "Rough Hide", "pelt", "common", 3, 3, "Ordinary leather, before anyone's worked it."],
  ["mangy_hide", "Mangy Dog Hide", "pelt", "common", 2, 2, "Patchy, but it will cut into straps."],
  ["marsh_hide", "Marsh Hound Hide", "pelt", "common", 5, 2, "Slick and nearly waterproof."],
  ["boar_hide", "Boar Hide", "pelt", "common", 8, 5, "Stiff with bristles, tough as boot leather."],
  ["bear_pelt", "Cave Bear Pelt", "pelt", "rare", 30, 9, "A winter's warmth and a good story."],
  ["lurker_hide", "Lurker Skin", "pelt", "uncommon", 14, 3, "Rubbery, faintly iridescent."],
]);
defineLootItems("trophy", [
  ["wolf_fang", "Wolf Fang", "fang", "common", 3, 0.1, "Sharp enough to prick a thumb."],
  ["dire_fang", "Dire Fang", "fang", "uncommon", 11, 0.2, "As long as your finger."],
  ["dog_tooth", "Dog Tooth", "fang", "common", 1, 0.1, "Children trade these for luck."],
  ["boar_tusk", "Boar Tusk", "fang", "common", 7, 0.5, "Yellowed ivory, carves beautifully."],
  ["bear_claw", "Cave Bear Claw", "claw", "uncommon", 13, 0.3, "Hunters wear these to be believed."],
  ["giant_rib", "Giant's Rib Shard", "bone", "rare", 34, 4, "Thicker than your arm and very old."],
  ["goblin_charm", "Goblin Tooth Charm", "amulet", "common", 3, 0.1, "Someone else's teeth, on a string."],
  ["kobold_scale", "Kobold Scale", "fang", "common", 2, 0.1, "Brick red and surprisingly hard."],
  ["bandit_tally", "Bandit Tally Stick", "bone", "common", 5, 0.1, "Notched debts. Some guards pay a bounty."],
]);
defineLootItems("food", [
  ["venison", "Venison", "meat", "common", 5, 2, "Lean and dark. Good over a campfire.", { heal: [1, 6, 1] }],
  ["game_meat", "Fresh Meat", "meat", "common", 2, 1, "Best eaten soon.", { heal: [1, 4, 0] }],
  ["wolf_haunch", "Stringy Haunch", "meat", "common", 2, 1, "Tough, but it's meat.", { heal: [1, 4, 0] }],
  ["boar_ribs", "Boar Ribs", "meat", "common", 5, 2, "Rich and fatty once roasted.", { heal: [1, 4, 1] }],
  ["bear_steak", "Bear Steak", "meat", "uncommon", 9, 2, "Dark, gamey and filling.", { heal: [1, 6, 2] }],
  ["hardtack", "Hardtack", "bread", "common", 1, 0.3, "Mostly a threat to your teeth.", { heal: [1, 2, 0] }],
  ["dried_meat", "Dried Meat", "meat", "common", 2, 0.3, "Salt, smoke and old cow.", { heal: [1, 3, 0] }],
  ["smoked_fish", "Smoked Fish", "fish", "common", 3, 0.4, "You'll smell of it for days.", { heal: [1, 4, 0] }],
  ["wheel_cheese", "Wheel of Cheese", "bread", "uncommon", 9, 3, "Sealed in wax, still good.", { heal: [2, 4, 0] }],
  ["honey_jar", "Jar of Wild Honey", "potion", "uncommon", 10, 1, "Sweet, golden and never spoils.", { heal: [1, 6, 1] }],
  ["apple_bundle", "Bundle of Apples", "bread", "common", 2, 1, "A little bruised.", { heal: [1, 3, 0] }],
  ["wine_bottle", "Bottle of Red Wine", "potion", "uncommon", 12, 1, "The seal is intact. The label is in old script."],
  ["rat_stick", "Rat on a Stick", "meat", "common", 1, 0.3, "Goblin cuisine. Still warm.", { heal: [1, 2, 0] }],
]);
defineLootItems("scrap", [
  ["bent_nails", "Handful of Bent Nails", "ore", "common", 1, 0.5, "A smith can straighten them."],
  ["frayed_rope", "Frayed Rope", "rope", "common", 1, 2, "Good for one more knot."],
  ["iron_scrap", "Iron Scrap", "ore", "common", 3, 3, "Broken hinges and buckle tongues."],
  ["copper_wire", "Coil of Copper Wire", "rope", "common", 4, 0.5, "Kobolds hoard this stuff."],
  ["tallow_candles", "Tallow Candles", "candle", "common", 1, 0.4, "Smoky, and they smell of sheep."],
  ["whittled_dice", "Whittled Dice", "cube", "common", 2, 0.1, "They always seem to roll a five."],
  ["bent_picks", "Bent Lockpicks", "key", "common", 4, 0.1, "Somebody's bad day."],
  ["shiny_junk", "Bag of Shiny Junk", "bag", "common", 3, 1, "Buttons, spoons and a doorknob."],
  ["stolen_spoon", "Stolen Silver Spoon", "key", "uncommon", 8, 0.1, "Engraved with a family's initials."],
  ["blasting_powder", "Blasting Powder", "bag", "uncommon", 15, 1, "Keep it far away from candles."],
  ["pick_head", "Miner's Pick Head", "ore", "common", 5, 3, "Worn but good steel."],
  ["iron_lantern", "Dented Lantern", "candle", "common", 4, 1, "The glass is cracked but it holds."],
]);
defineLootItems("ore", [
  ["copper_ore", "Copper Ore", "ore", "common", 4, 4, "Green-streaked and heavy."],
  ["iron_ore", "Iron Ore", "ore", "common", 6, 5, "Rust-red chunks from a good seam."],
  ["silver_ore", "Silver Ore", "ore", "uncommon", 16, 4, "Dull now, but it will shine."],
  ["mithral_flake", "Mithral Flakes", "ore", "epic", 90, 0.5, "Feather-light and impossibly bright."],
]);
defineLootItems("valuable", [
  ["copper_ring", "Copper Ring", "ring", "common", 4, 0.1, "It has turned somebody's finger green."],
  ["silver_ring", "Silver Ring", "ring", "uncommon", 14, 0.1, "Plain, well worn and well made."],
  ["gold_ring", "Gold Ring", "ring", "rare", 40, 0.1, "An inscription inside: 'always'."],
  ["bone_amulet", "Bone Amulet", "amulet", "common", 5, 0.2, "Carved with a little running hare."],
  ["silver_locket", "Silver Locket", "amulet", "uncommon", 22, 0.1, "A curl of hair inside."],
  ["pearl_earrings", "Pearl Earrings", "ring", "rare", 45, 0.1, "A matched pair, somehow."],
  ["jeweled_brooch", "Jeweled Brooch", "trinket", "rare", 60, 0.2, "A noble's cloak pin with a garnet heart."],
  ["gold_chain", "Heavy Gold Chain", "amulet", "epic", 110, 0.5, "A guildmaster's chain of office."],
  ["silver_chalice", "Silver Chalice", "chalice", "rare", 55, 1.5, "Dented, and still worth a fortune."],
  ["gilt_mirror", "Gilt Hand Mirror", "mask", "uncommon", 26, 1, "Your face looks tired in it."],
  ["ivory_comb", "Ivory Comb", "bone", "uncommon", 18, 0.1, "Teeth carved finer than hair."],
  ["silk_bolt", "Bolt of Silk", "rope", "uncommon", 30, 3, "Crimson. It still smells of cedar."],
  ["spice_pouch", "Pouch of Saffron", "bag", "rare", 50, 0.2, "Worth more than the horse that carried it."],
  ["merchant_seal", "Merchant's Seal", "key", "uncommon", 16, 0.2, "A guild will pay for its return."],
]);
defineLootItems("gem", [
  ["quartz", "Quartz", "gem", "common", 6, 0.1, "Clear and pretty.", { tint: "#e8e6f0" }],
  ["garnet", "Garnet", "gem", "uncommon", 16, 0.1, "Deep wine red.", { tint: "#c0394f" }],
  ["amethyst", "Amethyst", "gem", "uncommon", 22, 0.1, "Dark violet with a pale heart.", { tint: "#9a5bd6" }],
  ["topaz", "Topaz", "gem", "rare", 38, 0.1, "Honey-gold and flawless.", { tint: "#f0b840" }],
  ["sapphire", "Sapphire", "gem", "rare", 70, 0.1, "Cold, deep blue.", { tint: "#3f7fe0" }],
  ["emerald", "Emerald", "gem", "epic", 110, 0.1, "Green as a spring meadow.", { tint: "#35bd70" }],
  ["ruby", "Ruby", "gem", "epic", 130, 0.1, "It seems to hold a coal inside.", { tint: "#e8344a" }],
  ["diamond", "Diamond", "gem", "legendary", 260, 0.1, "It throws the light back in splinters.", { tint: "#dff4ff" }],
]);
defineLootItems("relic", [
  ["grave_coins", "Burial Coins", "coin", "common", 5, 0.2, "Struck by a kingdom nobody remembers."],
  ["bone_shards", "Bone Shards", "bone", "common", 1, 0.5, "Apothecaries grind these. Don't ask."],
  ["shroud_scrap", "Burial Shroud", "rope", "common", 3, 1, "Fine linen, centuries old."],
  ["prayer_beads", "Prayer Beads", "amulet", "uncommon", 14, 0.1, "Worn smooth by a thousand vigils."],
  ["funerary_mask", "Funerary Mask", "mask", "rare", 48, 1, "Beaten bronze, eyes closed."],
  ["old_tablet", "Clay Tablet", "book", "uncommon", 24, 2, "Tiny wedge-shaped script."],
  ["tarnished_crown", "Tarnished Crown", "crown", "epic", 140, 1, "A petty king's. It still fits somebody."],
  ["ghoul_nail", "Ghoul's Nail", "claw", "common", 4, 0.1, "Black, and it never quite dries."],
  ["wight_ring", "Wight's Signet", "ring", "rare", 52, 0.1, "So cold it aches through the glove."],
  ["idol", "Little Stone Idol", "trinket", "uncommon", 28, 1.5, "Smiling. You'd rather it didn't."],
]);
defineLootItems("reagent", [
  ["silverleaf", "Silverleaf", "herb", "common", 4, 0.1, "Pale leaves that help a wound knit."],
  ["bog_moss", "Bog Moss", "herb", "common", 3, 0.2, "Wet, sour and antiseptic."],
  ["firecap", "Firecap Mushroom", "mushroom", "uncommon", 9, 0.1, "Warm to the touch.", { tint: "#d8603c" }],
  ["moon_lily", "Moon Lily", "herb", "rare", 28, 0.1, "Closes the moment the sun finds it."],
  ["spider_silk", "Cave Spider Silk", "rope", "uncommon", 12, 0.1, "Strong as wire, light as breath."],
  ["raven_feather", "Raven Feather", "feather", "common", 2, 0.1, "Hedge witches swear by them."],
  ["fairy_dust", "Pinch of Fairy Dust", "bag", "rare", 42, 0.1, "It tickles, then it hums."],
  ["lodestone", "Lodestone", "ore", "uncommon", 18, 1, "Nails creep toward it."],
  ["lurker_gland", "Lurker Gland", "mushroom", "uncommon", 16, 0.3, "Keep it stoppered.", { tint: "#7fae62" }],
  ["giant_marrow", "Giant's Marrow", "bone", "rare", 40, 1, "Sought by every alchemist alive."],
  ["bear_fat", "Rendered Bear Fat", "potion", "common", 6, 1, "Herbalists cut salves with it."],
]);
defineLootItems("writing", [
  ["torn_map", "Torn Map", "scroll", "common", 3, 0.1, "One corner of somewhere."],
  ["old_journal", "Old Journal", "book", "uncommon", 12, 0.5, "Read it for a traveller's hard lessons.", { xp: 40 }],
  ["stolen_ledger", "Stolen Ledger", "book", "uncommon", 18, 1, "Names, sums and a very bad smell."],
  ["scroll_fragment", "Scroll Fragment", "scroll", "uncommon", 15, 0.1, "Half a spell, thankfully."],
  ["lore_scroll", "Scroll of Lost Lore", "scroll", "rare", 45, 0.1, "Read it to learn what an age forgot.", { xp: 120 }],
  ["wanted_poster", "Wanted Poster", "scroll", "common", 1, 0.1, "The likeness is unkind."],
]);
defineLootItems("potion", [
  ["greater_healing", "Greater Healing Potion", "potion", "rare", 30, 0.3, "Deep crimson, thick as syrup.", { heal: [4, 4, 4], potion: true, tint: "#e8344a" }],
  ["fire_flask", "Fire Flask", "potion", "uncommon", 14, 0.5, "Throw it in a fight: burns every foe for 1d6.", { flask: true, tint: "#f08a2c" }],
]);
Object.assign(itemCatalog.healing_potion, { potion: true, cat: "potion", icon: "potion", tint: "#d8604c" });

// Trinkets you can wear, and a short list of named treasures.
const wearable = (id, name, rarity, value, tag, amount, summary) => ({ id, name, type: "trinket", slot: "trinket", rarity, value, weight: 0.2, skillBonus: { amount, tag }, summary });
for (const entry of [
  wearable("lucky_coin", "Lucky Coin", "uncommon", 18, "persuasion", 1, "Worn thin by nervous thumbs."),
  wearable("thieves_gloves", "Thief's Gloves", "uncommon", 22, "sleight", 1, "Soft kid leather, fingertips cut away."),
  wearable("holy_symbol", "Silver Holy Symbol", "uncommon", 24, "religion", 1, "Warm, even in a cold room."),
  wearable("sage_lens", "Sage's Lens", "uncommon", 26, "arcana", 1, "Things look truer through it."),
  wearable("climbing_cord", "Climber's Cord", "uncommon", 16, "athletics", 1, "Never slips, never frays."),
  wearable("surgeon_kit", "Surgeon's Kit", "uncommon", 24, "medicine", 1, "Needles, gut and a steady habit."),
  wearable("hunters_horn", "Hunter's Horn", "uncommon", 20, "survival", 1, "Every creature in the wood knows it."),
  wearable("beast_whistle", "Beast Whistle", "uncommon", 18, "animal", 1, "Dogs tilt their heads at it."),
  wearable("quiet_ring", "Ring of the Quiet Step", "rare", 70, "stealth", 2, "Your footfalls forget to land."),
  wearable("seeker_lens", "Seeker's Monocle", "rare", 70, "investigation", 2, "Small details step forward."),
  wearable("owl_pendant", "Owl Pendant", "rare", 75, "perception", 2, "You catch yourself listening with it."),
  wearable("silver_tongue", "Silver Tongue Pin", "rare", 80, "deception", 2, "Everything sounds true with this on."),
  wearable("circlet_ages", "Circlet of Ages", "epic", 200, "history", 3, "You remember things you never knew."),
  { id: "thornbite", name: "Thornbite", type: "weapon", slot: "weapon", style: "melee", category: "martial", finesse: true, ability: "dex", damage: [1, 8, 2], weight: 2, value: 240, rarity: "epic", summary: "A briar-etched rapier that never quite stops growing." },
  { id: "widows_kiss", name: "Widow's Kiss", type: "weapon", slot: "weapon", style: "melee", category: "simple", finesse: true, thrown: true, ability: "dex", damage: [1, 4, 3], weight: 1, value: 200, rarity: "epic", summary: "A black dagger that weighs nothing and misses nothing." },
  { id: "oathkeeper", name: "Oathkeeper", type: "weapon", slot: "weapon", style: "melee", category: "martial", ability: "str", damage: [1, 8, 3], weight: 3, value: 420, rarity: "legendary", summary: "A knight's longsword. It hums when you speak the truth." },
  { id: "stormdraw", name: "Stormdraw", type: "weapon", slot: "ranged", style: "ranged", category: "martial", heavy: true, ability: "dex", damage: [1, 8, 3], weight: 2, value: 420, rarity: "legendary", summary: "A longbow strung with something that isn't gut. Its arrows crack." },
  { id: "wardens_hauberk", name: "Warden's Hauberk", type: "armor", slot: "armor", armorType: "medium", armorBase: 15, dexCap: 2, weight: 18, value: 380, rarity: "legendary", summary: "Chain so fine it pours. Worn by the old road wardens." },
  { id: "ember_ward", name: "Emberward", type: "shield", slot: "shield", acBonus: 3, weight: 5, value: 240, rarity: "epic", summary: "A shield whose rim never cools." },
]) {
  itemCatalog[entry.id] = entry;
}

const ICON_PATHS = {
  pelt: "M6 4l3 2h6l3-2-1 5 3 3-3 1 1 5-3-1-1 3-2-2-2 2-1-3-3 1 1-5-3-1 3-3z",
  fang: "M8 3h8c0 7-2 13-4 18-2-5-4-11-4-18z",
  claw: "M6 21C7 12 11 5 19 3c-2 4-3 7-3 10 0 4-2 7-5 8z",
  meat: "M3 13c0-5 5-8 9-7 2 .4 3 1.400 4 2.400L19 5l2.400 2.400-3.200 3c.8 1.600 1 3.400 0 5-2 3.400-6 4.600-9.600 3.600C5 18 3 16 3 13z",
  coin: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 3.500a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11z",
  gem: "M7 4h10l4 6-9 11L3 10z",
  ring: "M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM9 2h6l1 3-4 3-4-3z",
  amulet: "M6 2c0 6 3 9 6 10 3-1 6-4 6-10h-2c0 4-2 7-4 8-2-1-4-4-4-8zM12 12.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z",
  chalice: "M6 3h12c0 6-2 9-5 10v5h3v3H8v-3h3v-5C8 12 6 9 6 3z",
  scroll: "M6 4h11a3 3 0 0 1 3 3h-3v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3h3z",
  book: "M5 3h13a1 1 0 0 1 1 1v17H7a2 2 0 0 1-2-2z",
  potion: "M10 2h4v5c3 1 5 4 5 7a7 7 0 0 1-14 0c0-3 2-6 5-7z",
  bone: "M7 3a3 3 0 0 1 2.800 4l7.200 7.200A3 3 0 1 1 20 19a3 3 0 1 1-5 2.200 3 3 0 0 1 .8-3L7.800 10A3 3 0 1 1 4 7.200 3 3 0 0 1 7 3z",
  blade: "M18 2h4v4L10 18l1.500 1.500-1.500 1.500-2.500-2.500L4 22l-2-2 3.500-3.500L3 14l1.500-1.500L6 14z",
  bow: "M6 2c8 2 14 8 16 16l-2 .6C18.300 11.300 12.700 5.700 5.400 4zM5 3l14 15-1.500 1.500-14-15zM2 2l5 1-4 4z",
  armor: "M7 3l5 2 5-2 4 4-3 3v11H6V10L3 7z",
  shield: "M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z",
  herb: "M11 22V13C7 13 3 10 3 4c5 0 8 3 8.500 6C12 6 15 3 21 2c0 6-3 10-8 11v9z",
  ore: "M4 17l3-8 5-4 6 3 3 9-4 3H8z",
  key: "M8 2a5 5 0 0 1 3.500 8.500L21 20v2h-4l-1-1v-2h-2l-1-1v-2h-1l-3-3A5 5 0 1 1 8 2z",
  bag: "M9 3h6l-1 4c4 2 6 6 6 9 0 3-3 5-8 5s-8-2-8-5c0-3 2-7 6-9z",
  feather: "M20 3C11 3 6 9 6 16l-2 5h2l2-4c7 0 12-6 12-14z",
  bread: "M4 10c0-3 4-5 8-5s8 2 8 5c0 1-1 2-2 2v7H6v-7c-1 0-2-1-2-2z",
  fish: "M2 12c3-4 7-6 11-6 3 0 5 2 6 3l3-3v12l-3-3c-1 1-3 3-6 3-4 0-8-2-11-6z",
  mask: "M4 5c5-2 11-2 16 0v7c0 5-4 9-8 10-4-1-8-5-8-10z",
  mushroom: "M3 12a9 8 0 0 1 18 0zM9 13h6v7a3 2 0 0 1-6 0z",
  rope: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  candle: "M10 9h4v12h-4zM12 2c2 2 3 3 3 4.500A3 3 0 0 1 9 6.500C9 5 10 4 12 2z",
  cube: "M12 2l9 5v10l-9 5-9-5V7z",
  crown: "M3 7l5 4 4-7 4 7 5-4-2 12H5z",
  trinket: "M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z",
};

function itemIconName(item) {
  if (item.icon && ICON_PATHS[item.icon]) return item.icon;
  if (item.style === "ranged") return "bow";
  if (item.type === "weapon") return "blade";
  if (item.type === "armor") return "armor";
  if (item.type === "shield") return "shield";
  if (item.type === "trinket") return "trinket";
  return "potion";
}

function itemRarity(item) {
  return RARITY[item.rarity] ? item.rarity : "common";
}

function itemIconSvg(item) {
  const color = item.tint || RARITY[itemRarity(item)].color;
  return `<svg class="item-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="${color}" fill-rule="evenodd" stroke="rgba(10,6,2,0.6)" stroke-width="0.7" d="${ICON_PATHS[itemIconName(item)]}"/></svg>`;
}

function itemCategory(item) {
  return item.cat || (item.type === "consumable" ? "potion" : item.type);
}

// ------------------------------------------------------------------ What things carry

const LOOT_POOLS = {
  thief: [["bent_picks", 5], ["bandit_tally", 7], ["whittled_dice", 6], ["frayed_rope", 5], ["hardtack", 6], ["dried_meat", 6], ["tallow_candles", 4], ["wanted_poster", 3], ["copper_ring", 5], ["silver_ring", 3], ["bone_amulet", 3], ["silver_locket", 1.2], ["stolen_ledger", 2], ["wine_bottle", 2], ["merchant_seal", 1.5], ["healing_potion", 2], ["fire_flask", 1.2], ["torn_map", 2], ["lucky_coin", 0.5], ["thieves_gloves", 0.5], ["quartz", 1.2], ["garnet", 0.6]],
  hunter: [["wolf_pelt", 4], ["raven_feather", 4], ["dried_meat", 6], ["frayed_rope", 3], ["boar_tusk", 2], ["silverleaf", 3], ["hunters_horn", 0.6], ["beast_whistle", 0.5]],
  river: [["smoked_fish", 7], ["frayed_rope", 4], ["bog_moss", 4], ["copper_ring", 2], ["bandit_tally", 4], ["silver_ring", 1], ["pearl_earrings", 0.3], ["wine_bottle", 1]],
  goblin: [["shiny_junk", 8], ["goblin_charm", 7], ["rat_stick", 6], ["stolen_spoon", 3], ["bent_nails", 4], ["copper_wire", 3], ["firecap", 2], ["bone_amulet", 2], ["healing_potion", 1], ["quartz", 1], ["torn_map", 1]],
  kobold: [["kobold_scale", 8], ["copper_wire", 7], ["blasting_powder", 3], ["iron_scrap", 4], ["tallow_candles", 4], ["copper_ore", 3], ["quartz", 1.2], ["fire_flask", 1]],
  skeleton: [["bone_shards", 9], ["grave_coins", 7], ["shroud_scrap", 3], ["prayer_beads", 1.5], ["copper_ring", 1.5], ["old_tablet", 0.6]],
  ghoul: [["ghoul_nail", 8], ["bone_shards", 6], ["grave_coins", 5], ["shroud_scrap", 3], ["silver_ring", 1.5], ["prayer_beads", 1.5], ["wight_ring", 0.3]],
  folk: [["apple_bundle", 3], ["hardtack", 3], ["tallow_candles", 2], ["copper_ring", 1]],
  grave: [["grave_coins", 8], ["bone_shards", 4], ["shroud_scrap", 4], ["prayer_beads", 5], ["silver_locket", 3], ["funerary_mask", 2], ["old_tablet", 3], ["idol", 2], ["wight_ring", 1], ["gold_ring", 1], ["tarnished_crown", 0.25], ["holy_symbol", 0.8]],
  treasure: [["silver_ring", 6], ["silver_locket", 5], ["gilt_mirror", 4], ["ivory_comb", 4], ["gold_ring", 3], ["pearl_earrings", 2], ["jeweled_brooch", 2], ["silver_chalice", 2], ["gold_chain", 0.5], ["wine_bottle", 3], ["merchant_seal", 3]],
  gems: [["quartz", 10], ["garnet", 7], ["amethyst", 5], ["topaz", 3], ["sapphire", 1.6], ["emerald", 0.7], ["ruby", 0.6], ["diamond", 0.12]],
  mine: [["copper_ore", 7], ["iron_ore", 7], ["silver_ore", 3], ["pick_head", 4], ["iron_lantern", 3], ["blasting_powder", 2], ["lodestone", 2], ["mithral_flake", 0.2]],
  cave: [["spider_silk", 5], ["firecap", 5], ["bear_fat", 3], ["bone_shards", 4], ["lodestone", 2], ["quartz", 3], ["giant_marrow", 0.5]],
  trade: [["silk_bolt", 3], ["spice_pouch", 1.2], ["wheel_cheese", 4], ["wine_bottle", 4], ["apple_bundle", 5], ["hardtack", 4], ["merchant_seal", 2], ["iron_scrap", 4], ["frayed_rope", 4], ["stolen_ledger", 1]],
  larder: [["hardtack", 6], ["dried_meat", 6], ["apple_bundle", 5], ["wheel_cheese", 3], ["honey_jar", 2], ["smoked_fish", 4], ["wine_bottle", 2], ["healing_potion", 1]],
  herbs: [["silverleaf", 8], ["bog_moss", 6], ["firecap", 4], ["moon_lily", 1.5], ["raven_feather", 4], ["honey_jar", 2], ["healing_potion", 2], ["fairy_dust", 0.5]],
  lore: [["torn_map", 5], ["old_journal", 5], ["scroll_fragment", 5], ["old_tablet", 3], ["lore_scroll", 1], ["sage_lens", 0.4]],
  charms: [["lucky_coin", 3], ["thieves_gloves", 3], ["holy_symbol", 3], ["sage_lens", 3], ["climbing_cord", 3], ["surgeon_kit", 3], ["hunters_horn", 3], ["beast_whistle", 3], ["quiet_ring", 1], ["seeker_lens", 1], ["owl_pendant", 1], ["silver_tongue", 1], ["circlet_ages", 0.2]],
  potions: [["healing_potion", 8], ["fire_flask", 3], ["greater_healing", 1.5]],
};

// drops are rolled one at a time, so a pelt can be ruined. coins: [chance, dice, sides].
const FOE_LOOT = {
  wolf: { drops: [["wolf_pelt", 0.85], ["wolf_fang", 0.6], ["wolf_haunch", 0.35]] },
  direwolf: { drops: [["dire_pelt", 0.95], ["dire_fang", 0.8], ["wolf_haunch", 0.6]] },
  dog: { drops: [["mangy_hide", 0.7], ["dog_tooth", 0.5]] },
  hound: { drops: [["marsh_hide", 0.75], ["dog_tooth", 0.5], ["bog_moss", 0.25]] },
  boar: { drops: [["boar_hide", 0.85], ["boar_tusk", 0.7], ["boar_ribs", 0.6]] },
  bear: { drops: [["bear_pelt", 0.95], ["bear_claw", 0.85], ["bear_steak", 0.7], ["bear_fat", 0.5]] },
  lurker: { drops: [["lurker_hide", 0.8], ["lurker_gland", 0.55], ["bog_moss", 0.4]] },
  bandit: { coins: [0.85, 2, 6], pool: "thief", count: [1, 2], gear: 0.14 },
  captain: { coins: [1, 4, 6], pool: "thief", count: [2, 3], gear: 0.5, extraPool: "treasure", extraChance: 0.5 },
  poacher: { coins: [0.6, 1, 6], pool: "hunter", count: [1, 2], gear: 0.12, drops: [["wolf_pelt", 0.3]] },
  riverknife: { coins: [0.75, 2, 4], pool: "river", count: [1, 2], gear: 0.1 },
  raider: { coins: [0.7, 2, 6], pool: "thief", count: [1, 2], gear: 0.22, drops: [["iron_scrap", 0.4]] },
  goblin: { coins: [0.45, 1, 6], pool: "goblin", count: [1, 2], gear: 0.07 },
  boss: { coins: [0.9, 3, 6], pool: "goblin", count: [2, 3], gear: 0.35, extraPool: "treasure", extraChance: 0.3 },
  hexer: { coins: [0.4, 1, 4], pool: "herbs", count: [1, 2], gear: 0, drops: [["goblin_charm", 0.8]] },
  kobold: { coins: [0.35, 1, 4], pool: "kobold", count: [1, 2], gear: 0.04 },
  skeleton: { pool: "skeleton", count: [1, 2], gear: 0.1 },
  ghoul: { pool: "ghoul", count: [1, 2], gear: 0 },
  wight: { coins: [0.6, 2, 6], pool: "grave", count: [2, 3], gear: 0.3 },
  bog: { pool: "ghoul", count: [1, 1], gear: 0, drops: [["bog_moss", 0.7]] },
  deer: { drops: [["deer_hide", 0.9], ["venison", 0.9], ["antler", 0.45]] },
  livestock: { drops: [["plain_hide", 0.8], ["game_meat", 0.8]] },
  fowl: { drops: [["game_meat", 0.6]] },
  pet: { drops: [] },
  folk: { coins: [0.7, 1, 4], pool: "folk", count: [0, 1], gear: 0 },
};

const FOE_FAMILIES = {
  Deer: "deer", Cow: "livestock", Horse: "livestock", Goat: "livestock", Pig: "livestock", Sheep: "livestock", Chicken: "fowl", Raven: "pet", Cat: "pet", Dog: "pet",
  Wolf: "wolf", "Dire Wolf": "direwolf", "Wild Dog": "dog", "Marsh Hound": "hound", "Stoneback Boar": "boar", "Cave Bear": "bear", "Marsh Lurker": "lurker",
  Bandit: "bandit", "Bandit Scout": "bandit", "Bandit Archer": "bandit", Cutpurse: "bandit", "Barrow Bandit": "bandit", "Bandit Captain": "captain", Poacher: "poacher", "River Knife": "riverknife", Raider: "raider",
  "Goblin Delver": "goblin", "Goblin Slinger": "goblin", "Goblin Boss": "boss", "Goblin Hexer": "hexer", "Kobold Sapper": "kobold", "Kobold Slinger": "kobold",
  "Skeleton Sentry": "skeleton", "Skeleton Archer": "skeleton", "Crypt Ghoul": "ghoul", "Barrow Wight": "wight", "Bog Corpse": "bog",
};

// A stash holds what its place would hold. Each pool gives one item.
const STASH_LOOT = {
  chest_barrow: { gold: [4, 8], pools: ["grave", "grave", "treasure"], gear: 0.5, gems: 0.3, charm: 0.2 },
  chest_crypt: { gold: [4, 8], pools: ["grave", "grave", "lore"], gear: 0.4, gems: 0.3, charm: 0.25 },
  chest_mine: { gold: [3, 8], pools: ["mine", "mine", "gems"], gear: 0.4, gems: 0.6, charm: 0.1 },
  chest_cave: { gold: [2, 6], pools: ["cave", "cave", "potions"], gear: 0.3, gems: 0.3, charm: 0.1 },
  chest_hideout: { gold: [6, 8], pools: ["thief", "treasure", "treasure"], gear: 0.5, gems: 0.3, charm: 0.2 },
  chest_sunken: { gold: [3, 8], pools: ["treasure", "herbs", "grave"], gear: 0.35, gems: 0.4, charm: 0.2 },
  coffer: { gold: [2, 6], pools: ["treasure", "potions"], gear: 0.15, gems: 0.2, charm: 0.1 },
  crate: { gold: [0, 0], pools: ["larder", "trade"], gear: 0.1, gems: 0, charm: 0 },
  loose_stone: { gold: [3, 6], pools: ["treasure"], gear: 0, gems: 0.4, charm: 0.15 },
  sarcophagus: { gold: [2, 8], pools: ["grave", "grave"], gear: 0.25, gems: 0.2, charm: 0.15 },
  wagon: { gold: [2, 6], pools: ["trade", "trade", "larder"], gear: 0.15, gems: 0.05, charm: 0.05 },
  lockbox: { gold: [4, 8], pools: ["treasure", "lore"], gear: 0, gems: 0.3, charm: 0.1 },
  hollow: { gold: [1, 8], pools: ["thief", "potions"], gear: 0.15, gems: 0.1, charm: 0.05 },
  buried: { gold: [4, 6], pools: ["treasure", "thief"], gear: 0.1, gems: 0.3, charm: 0.1 },
  cairn: { gold: [1, 6], pools: ["grave", "lore"], gear: 0.2, gems: 0.15, charm: 0.1 },
  well: { gold: [3, 4], pools: ["treasure"], gear: 0, gems: 0.15, charm: 0.1 },
  statue: { gold: [2, 6], pools: ["lore", "treasure"], gear: 0, gems: 0.2, charm: 0.15 },
  stones: { gold: [0, 0], pools: ["lore", "herbs"], gear: 0, gems: 0.35, charm: 0.2 },
  grave: { gold: [2, 6], pools: ["grave", "grave"], gear: 0.15, gems: 0.1, charm: 0.05 },
  tower: { gold: [2, 8], pools: ["lore", "treasure"], gear: 0.35, gems: 0.1, charm: 0.1 },
  farm: { gold: [1, 6], pools: ["larder", "larder"], gear: 0.05, gems: 0, charm: 0.02 },
  hermit: { gold: [0, 0], pools: ["herbs", "potions"], gear: 0, gems: 0, charm: 0.1 },
  ring: { gold: [0, 0], pools: ["herbs", "herbs"], gear: 0, gems: 0.1, charm: 0.1 },
  bones: { gold: [0, 0], pools: ["cave"], fixed: ["giant_rib"], gear: 0, gems: 0, charm: 0 },
  hive: { gold: [0, 0], pools: ["herbs"], fixed: ["honey_jar"], gear: 0, gems: 0, charm: 0 },
  blind: { gold: [1, 4], pools: ["hunter", "larder"], gear: 0.2, gems: 0, charm: 0.1 },
  camp_bandit: { gold: [6, 8], pools: ["thief", "treasure", "larder"], gear: 0.6, gems: 0.25, charm: 0.15 },
  camp_goblin: { gold: [3, 6], pools: ["goblin", "goblin", "treasure"], gear: 0.35, gems: 0.2, charm: 0.1 },
  camp_raider: { gold: [5, 8], pools: ["thief", "mine", "treasure"], gear: 0.7, gems: 0.2, charm: 0.1 },
  camp_river: { gold: [4, 6], pools: ["river", "trade"], gear: 0.35, gems: 0.2, charm: 0.1 },
};

function rollDiceRaw(count, sides) {
  let total = 0;
  for (let i = 0; i < count; i += 1) total += 1 + Math.floor(Math.random() * sides);
  return total;
}

function rollFromPool(poolName, tier) {
  const pool = LOOT_POOLS[poolName];
  if (!pool?.length) return null;
  const weighted = pool.map(([id, weight]) => [id, weight * (RARITY[itemCatalog[id]?.rarity]?.boost || 1) ** tier]);
  const total = weighted.reduce((sum, entry) => sum + entry[1], 0);
  let pick = Math.random() * total;
  for (const [id, weight] of weighted) {
    pick -= weight;
    if (pick <= 0) return id;
  }
  return weighted[0][0];
}

// A hide can be torn or prime, and that is worth knowing before you carry it home.
function gradedItem(id, tier) {
  const base = itemCatalog[id];
  if (!base) return null;
  if (base.cat !== "hide") return createItem(id);
  const roll = Math.random() + tier * 0.03;
  if (roll < 0.25) return createItem(id, { name: `Torn ${base.name}`, value: Math.max(1, Math.round(base.value * 0.5)), summary: `${base.summary} A bad cut has spoiled part of it.` });
  if (roll > 0.82) return createItem(id, { name: `Prime ${base.name}`, value: Math.round(base.value * 1.7), rarity: base.rarity === "common" ? "uncommon" : "rare", summary: `${base.summary} Barely a mark on it.` });
  return createItem(id);
}

const GEAR_BASES = ["longsword", "shortsword", "scimitar", "rapier", "dagger", "handaxe", "iron_mace", "quarterstaff", "greataxe", "shortbow", "longbow", "light_crossbow", "leather_armor", "chain_shirt", "chain_mail", "wooden_shield"];
const NAMED_TREASURES = ["thornbite", "widows_kiss", "ember_ward", "oathkeeper", "stormdraw", "wardens_hauberk"];

// A gear drop: usually somebody's battered kit, occasionally something fine.
function rollGear(tier, allowNamed = false) {
  if (allowNamed && tier >= 1 && Math.random() < 0.015 + tier * 0.008) return createItem(randomChoice(Math.random, NAMED_TREASURES));
  const id = randomChoice(Math.random, GEAR_BASES);
  const base = itemCatalog[id];
  const roll = Math.random() + tier * 0.035;
  let quality = { worn: true, step: -1, price: 0.4, rarity: "common", note: "It has seen better days." };
  if (roll >= 0.32) quality = { step: 0, price: 1, rarity: "common", note: "" };
  if (roll >= 0.76) quality = { prefix: "Fine", step: 1, price: 2.6, rarity: "uncommon", note: "Good balance and careful work." };
  if (roll >= 0.96) quality = { prefix: "Masterwork", step: 2, price: 6, rarity: "rare", note: "Made by somebody who cared." };
  const wornWord = base.damage ? "Rusty" : base.acBonus ? "Cracked" : "Worn";
  const prefix = quality.worn ? wornWord : quality.prefix;
  const overrides = { rarity: quality.rarity, value: Math.max(1, Math.round((base.value || 5) * quality.price)) };
  if (prefix) {
    overrides.name = `${prefix} ${base.name}`;
    overrides.summary = `${base.summary} ${quality.note}`;
  }
  if (base.damage) overrides.damage = [base.damage[0], base.damage[1], (base.damage[2] || 0) + quality.step];
  // Armor improves more slowly than blades: only masterwork adds a point of AC.
  if (base.armorBase) overrides.armorBase = base.armorBase + (quality.step === 2 ? 1 : quality.worn ? -1 : 0);
  if (base.acBonus && quality.step === 2) overrides.acBonus = base.acBonus + 1;
  return createItem(id, overrides);
}

function rollFoeLoot(foe, tier = 0) {
  const base = String(foe.kind || "").replace(/^(Hardened|Dread) /, "");
  const family = foe.npcRef ? "folk" : (foe.lootFamily || FOE_FAMILIES[base]);
  const table = FOE_LOOT[family] || FOE_LOOT.bandit;
  const result = { gold: 0, items: [] };
  if (table.coins && Math.random() < table.coins[0]) result.gold += Math.round(rollDiceRaw(table.coins[1], table.coins[2]) * (1 + tier * 0.45));
  for (const [id, chance] of table.drops || []) {
    if (Math.random() < chance) result.items.push(gradedItem(id, tier));
  }
  if (table.pool) {
    const [low, high] = table.count;
    const count = low + Math.floor(Math.random() * (high - low + 1));
    for (let i = 0; i < count; i += 1) result.items.push(gradedItem(rollFromPool(table.pool, tier), tier));
  }
  if (table.extraPool && Math.random() < table.extraChance) result.items.push(gradedItem(rollFromPool(table.extraPool, tier), tier));
  if (table.gear && Math.random() < table.gear) result.items.push(rollGear(tier));
  result.items = result.items.filter(Boolean);
  return result;
}

function rollStashLoot(kind, tier = 0, goldOverride = null) {
  const table = STASH_LOOT[kind] || STASH_LOOT.lockbox;
  const result = { gold: goldOverride ?? 0, items: [] };
  if (goldOverride === null && table.gold[0]) result.gold = Math.round(rollDiceRaw(table.gold[0], table.gold[1]) * (1 + tier * 0.6));
  for (const id of table.fixed || []) result.items.push(createItem(id));
  for (const pool of table.pools) result.items.push(gradedItem(rollFromPool(pool, tier), tier));
  if (Math.random() < 0.3 + tier * 0.04) result.items.push(gradedItem(rollFromPool(randomChoice(Math.random, table.pools), tier), tier));
  if (Math.random() < table.gear) result.items.push(rollGear(tier, true));
  if (Math.random() < table.gems) result.items.push(createItem(rollFromPool("gems", tier)));
  if (Math.random() < table.charm) result.items.push(createItem(rollFromPool("charms", tier)));
  result.items = result.items.filter(Boolean);
  return result;
}

// ------------------------------------------------------------------ Sound

let lootAudio = null;

function lootTone(frequency, duration = 0.16, volume = 0.05, type = "triangle", delay = 0) {
  try {
    lootAudio = lootAudio || new (window.AudioContext || window.webkitAudioContext)();
    if (lootAudio.state === "suspended") lootAudio.resume();
    const start = lootAudio.currentTime + delay;
    const oscillator = lootAudio.createOscillator();
    const gain = lootAudio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(lootAudio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  } catch (error) {
    // Sound is a garnish: a browser that refuses it loses nothing else.
  }
}

function coinSound(count = 3) {
  for (let i = 0; i < Math.min(count, 6); i += 1) {
    lootTone(1900 + Math.random() * 900, 0.07, 0.03, "square", i * 0.055);
    lootTone(3100 + Math.random() * 500, 0.05, 0.015, "triangle", i * 0.055 + 0.01);
  }
}

const RARITY_CHORDS = {
  common: [392],
  uncommon: [523, 659],
  rare: [523, 659, 784],
  epic: [587, 740, 880, 1175],
  legendary: [523, 659, 784, 1047, 1319, 1568],
};

function rarityChime(rarity) {
  (RARITY_CHORDS[rarity] || RARITY_CHORDS.common).forEach((frequency, index) => lootTone(frequency, 0.34, 0.04, "triangle", index * 0.07));
}

function packThud() {
  lootTone(150, 0.1, 0.06, "sine");
  lootTone(92, 0.13, 0.05, "sine", 0.02);
}

// ------------------------------------------------------------------ The loot window

let lootState = null;

function openLootWindow(loot, { title = "Spoils", subtitle = "" } = {}) {
  const items = (loot?.items || []).filter(Boolean);
  const coins = loot?.gold || 0;
  if (!items.length && !coins) {
    showPrompt(subtitle || "Nothing worth carrying away.");
    logEvent("Loot", `${title}: nothing worth taking.`);
    return;
  }
  if (lootState) closeLootWindow();
  lootState = { title, entries: items.map((item) => ({ item, taken: false })), coins, takenNames: [] };
  if (coins) {
    player.gold += coins;
    updateHud();
  }
  document.getElementById("lootTitle").textContent = title;
  document.getElementById("lootSubtitle").textContent = subtitle;
  document.getElementById("lootPanel").classList.remove("hidden");
  document.getElementById("lootBackdrop").classList.remove("hidden");
  renderLootTiles();
}

function renderLootTiles() {
  const holder = document.getElementById("lootGrid");
  holder.innerHTML = "";
  let order = 0;
  const step = prefersReducedMotion ? 0 : 110;
  if (lootState.coins) {
    const tile = document.createElement("div");
    tile.className = "loot-tile loot-coins";
    tile.style.animationDelay = `${order * step}ms`;
    tile.innerHTML = `<svg class="item-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="#f1d47a" fill-rule="evenodd" stroke="rgba(10,6,2,0.6)" stroke-width="0.7" d="${ICON_PATHS.coin}"/></svg><strong>${lootState.coins} gold</strong><small>Into your purse</small>`;
    holder.append(tile);
    const pieces = Math.ceil(lootState.coins / 4);
    setTimeout(() => coinSound(pieces), order * step + 60);
    order += 1;
  }
  for (const entry of lootState.entries) {
    const { item } = entry;
    const rarity = itemRarity(item);
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = `loot-tile rarity-${rarity}`;
    tile.style.animationDelay = `${order * step}ms`;
    tile.style.setProperty("--rarity", RARITY[rarity].color);
    tile.innerHTML = `${itemIconSvg(item)}<strong>${item.name}</strong><small>${RARITY[rarity].label} ${CATEGORY_LABELS[itemCategory(item)] || ""}</small><em>${item.value} g · ${item.weight} wt</em>`;
    tile.title = `${item.summary || ""} ${itemMetaText(item)}`.trim();
    tile.addEventListener("click", () => takeLootEntry(entry, tile));
    entry.tile = tile;
    holder.append(tile);
    setTimeout(() => {
      if (lootState && !entry.taken) rarityChime(rarity);
    }, order * step + 40);
    order += 1;
  }
  updateLootFooter();
}

function updateLootFooter() {
  if (!lootState) return;
  document.getElementById("lootCarry").textContent = `${totalCarryWeight().toFixed(0)} / ${carryCapacity()} lb · ${Math.max(0, packSlots() - stowedStacks().length)} slots free`;
  const left = lootState.entries.filter((entry) => !entry.taken).length;
  document.getElementById("lootTakeAll").textContent = left ? `Take All (${left})` : "Done";
  document.getElementById("lootLeave").classList.toggle("hidden", !left);
}

function takeLootEntry(entry, tile, quiet = false) {
  if (!lootState || entry.taken) return false;
  const { item } = entry;
  const problem = carryProblem(item);
  if (problem) {
    tile.classList.remove("too-heavy");
    void tile.offsetWidth;
    tile.classList.add("too-heavy");
    document.getElementById("lootSubtitle").textContent = `${item.name} won't fit: ${problem} Leave it, or drop something from your inventory.`;
    lootTone(130, 0.14, 0.05, "sawtooth");
    return false;
  }
  entry.taken = true;
  player.inventory.push(item);
  lootState.takenNames.push(item.name);
  flyItemToPack(item, tile);
  tile.classList.add("taken");
  tile.disabled = true;
  if (!quiet) packThud();
  const rarity = itemRarity(item);
  if (rarity === "epic" || rarity === "legendary") {
    rarityChime(rarity);
    fxBanner(`${RARITY[rarity].label} Find`, item.name);
    fxFlash(RARITY[rarity].color, 0.18);
  }
  updateHud();
  updateLootFooter();
  if (lootState.entries.every((other) => other.taken)) setTimeout(closeLootWindow, prefersReducedMotion ? 120 : 620);
  return true;
}

function lootTakeAll() {
  if (!lootState) return;
  const left = lootState.entries.filter((entry) => !entry.taken);
  if (!left.length) {
    closeLootWindow();
    return;
  }
  left.forEach((entry, index) => {
    setTimeout(() => {
      if (lootState && !entry.taken && takeLootEntry(entry, entry.tile, true)) lootTone(420 + index * 70, 0.09, 0.05, "triangle");
    }, prefersReducedMotion ? 0 : index * 90);
  });
}

function flyItemToPack(item, tile) {
  const button = document.getElementById("inventoryToggleButton");
  if (!button) return;
  if (!prefersReducedMotion) {
    const from = tile.getBoundingClientRect();
    const to = button.getBoundingClientRect();
    const ghost = document.createElement("div");
    ghost.className = "loot-ghost";
    ghost.innerHTML = itemIconSvg(item);
    ghost.style.left = `${from.left + from.width / 2 - 18}px`;
    ghost.style.top = `${from.top + 8}px`;
    document.body.append(ghost);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + 26);
    const flight = ghost.animate([
      { transform: "translate(0,0) scale(1.1)", opacity: 1 },
      { transform: `translate(${dx * 0.42}px, ${dy * 0.3 - 46}px) scale(1.3)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.35)`, opacity: 0.85 },
    ], { duration: 520, easing: "cubic-bezier(.45,.05,.55,.95)" });
    flight.onfinish = () => ghost.remove();
  }
  setTimeout(() => {
    button.classList.remove("pack-bump");
    void button.offsetWidth;
    button.classList.add("pack-bump");
  }, prefersReducedMotion ? 0 : 480);
}

function closeLootWindow() {
  if (!lootState) return;
  const { title, takenNames, coins, entries } = lootState;
  const parts = [];
  if (coins) parts.push(`${coins} gold`);
  if (takenNames.length) parts.push(takenNames.length > 4 ? `${takenNames.slice(0, 4).join(", ")} and ${takenNames.length - 4} more` : takenNames.join(", "));
  if (parts.length) logEvent("Loot", `${title}: ${parts.join(", ")}.`);
  const left = entries.filter((entry) => !entry.taken).length;
  if (left) logEvent("Loot", `Left ${left} item${left === 1 ? "" : "s"} behind.`);
  lootState = null;
  document.getElementById("lootPanel").classList.add("hidden");
  document.getElementById("lootBackdrop").classList.add("hidden");
  updateHud();
  saveGame();
}

document.getElementById("lootTakeAll").addEventListener("click", lootTakeAll);
document.getElementById("lootLeave").addEventListener("click", closeLootWindow);
document.getElementById("lootClose").addEventListener("click", closeLootWindow);

// ------------------------------------------------------------------ Selling

// Who buys what, and how keenly. Anyone listed here gets the shop marker.
const SHOP_BUYERS = {
  Merchant: { label: "Buys anything", any: 0.5, cats: { valuable: 0.65, gem: 0.7, relic: 0.55, writing: 0.55 } },
  Peddler: { label: "Buys anything, cheaply", any: 0.38, cats: { scrap: 0.6 } },
  Smith: { label: "Pays well for arms, armor and metal", cats: { weapon: 0.7, armor: 0.7, shield: 0.7, scrap: 0.7, ore: 0.7 } },
  Herbalist: { label: "Pays well for reagents and potions", cats: { reagent: 0.7, potion: 0.6, food: 0.3, hide: 0.25 } },
  Hunter: { label: "Pays well for hides and trophies", cats: { hide: 0.7, trophy: 0.7, food: 0.4 } },
  Priest: { label: "Pays well for relics and writing", cats: { relic: 0.7, writing: 0.6, valuable: 0.35 } },
  Tavernkeep: { label: "Buys food, drink and trophies", cats: { food: 0.6, trophy: 0.45, valuable: 0.3 } },
  Innkeeper: { label: "Buys food, drink and trophies", cats: { food: 0.6, trophy: 0.45, valuable: 0.3 } },
  Baker: { label: "Buys food", cats: { food: 0.6 } },
  Brewer: { label: "Buys food and reagents", cats: { food: 0.5, reagent: 0.35 } },
  Miller: { label: "Buys food", cats: { food: 0.5 } },
};

function npcBuyer(npc) {
  return npc && !npc.knockedOut ? SHOP_BUYERS[npc.role] || null : null;
}

function npcTrades(npc) {
  return !!(npc?.goods?.length || npcBuyer(npc));
}

function sellPrice(npc, item) {
  const buyer = npcBuyer(npc);
  if (!buyer || !item.value) return 0;
  const rate = buyer.cats?.[itemCategory(item)] ?? buyer.any ?? 0;
  if (!rate) return 0;
  const mood = [0.7, 0.85, 1, 1.08, 1.15][npc.attitude ?? 2] ?? 1;
  // The cap keeps resale below every shop's best price, so nothing can be flipped for profit.
  return Math.max(1, Math.min(Math.floor(item.value * 0.7), Math.round(item.value * rate * mood)));
}

function itemIsEquipped(item) {
  return Object.values(player.equipment || {}).includes(item.uid);
}

function stackKey(item) {
  return `${item.id}|${item.name}|${item.value}|${item.damage || ""}|${item.armorBase || ""}`;
}

function inventoryStacks(filter = () => true) {
  const stacks = new Map();
  for (const item of player.inventory) {
    if (!filter(item)) continue;
    const equipped = itemIsEquipped(item);
    const key = equipped ? `equipped:${item.uid}` : stackKey(item);
    if (!stacks.has(key)) stacks.set(key, { item, items: [], equipped });
    stacks.get(key).items.push(item);
  }
  return [...stacks.values()];
}

function renderNpcServicePanel(npc, tab = null) {
  const panel = ui.npcServicePanel;
  panel.innerHTML = "";
  const buyer = npcBuyer(npc);
  const goods = npc.goods || [];
  if (!buyer && !goods.length) {
    const serviceTags = npc.serviceTags || [];
    if (!serviceTags.length) return;
    const card = document.createElement("article");
    card.className = "service-card";
    card.innerHTML = `<div><h3>${serviceTags.join(", ")}</h3><p>${npc.name} can help with ${serviceTags.join(", ").toLowerCase()}.</p></div>`;
    panel.append(card);
    return;
  }
  let shopTab = tab || "buy";
  if (!goods.length) shopTab = "sell";
  if (!buyer) shopTab = "buy";
  if (buyer && goods.length) {
    const tabs = document.createElement("div");
    tabs.className = "shop-tabs";
    for (const [id, label] of [["buy", "Buy"], ["sell", "Sell"]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.className = shopTab === id ? "active" : "";
      button.addEventListener("click", () => renderNpcServicePanel(npc, id));
      tabs.append(button);
    }
    panel.append(tabs);
  }
  if (shopTab === "sell") renderSellList(npc, panel, buyer);
  else renderBuyList(npc, panel, goods);
}

function renderBuyList(npc, panel, goods) {
  for (const entry of goods) {
    const card = document.createElement("article");
    card.className = "service-card";
    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = `${entry.name} (${priceFor(npc, entry)}g)`;
    const text = document.createElement("p");
    text.textContent = entry.text;
    info.append(title, text);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Buy";
    button.addEventListener("click", () => {
      const before = player.gold;
      buyNpcItem(npc, entry);
      if (player.gold < before) coinSound(2);
    });
    card.append(info, button);
    panel.append(card);
  }
}

function renderSellList(npc, panel, buyer) {
  const note = document.createElement("p");
  note.className = "shop-note";
  note.textContent = `${buyer.label}. You have ${player.gold} gold.`;
  panel.append(note);
  const stacks = inventoryStacks((item) => !itemIsEquipped(item) && sellPrice(npc, item) > 0)
    .sort((a, b) => sellPrice(npc, b.item) - sellPrice(npc, a.item));
  if (!stacks.length) {
    const empty = document.createElement("p");
    empty.className = "shop-note";
    empty.textContent = "You have nothing this buyer wants. Anything you're wearing has to be stowed first.";
    panel.append(empty);
    return;
  }
  const junk = stacks.filter((stack) => stack.item.type === "loot");
  const junkTotal = junk.reduce((sum, stack) => sum + sellPrice(npc, stack.item) * stack.items.length, 0);
  if (junk.length > 1) {
    const all = document.createElement("button");
    all.type = "button";
    all.className = "shop-sell-all";
    all.textContent = `Sell all loot for ${junkTotal} gold`;
    all.title = "Sells hides, trophies, valuables and the like. Gear, food and potions stay in your pack.";
    all.addEventListener("click", () => sellItems(npc, junk.flatMap((stack) => stack.items)));
    panel.append(all);
  }
  for (const stack of stacks) {
    const { item, items } = stack;
    const price = sellPrice(npc, item);
    const card = document.createElement("article");
    card.className = "service-card sell-card";
    card.style.setProperty("--rarity", RARITY[itemRarity(item)].color);
    const info = document.createElement("div");
    info.className = "sell-info";
    info.innerHTML = `${itemIconSvg(item)}<div><h3>${item.name}${items.length > 1 ? ` ×${items.length}` : ""}</h3><p>${price}g each</p></div>`;
    info.title = item.summary || "";
    const actions = document.createElement("div");
    actions.className = "sell-actions";
    const one = document.createElement("button");
    one.type = "button";
    one.textContent = "Sell";
    one.addEventListener("click", () => sellItems(npc, [items[0]]));
    actions.append(one);
    if (items.length > 1) {
      const every = document.createElement("button");
      every.type = "button";
      every.textContent = "All";
      every.addEventListener("click", () => sellItems(npc, items));
      actions.append(every);
    }
    card.append(info, actions);
    panel.append(card);
  }
}

function sellItems(npc, items) {
  let total = 0;
  for (const item of items) {
    total += sellPrice(npc, item);
    removeInventoryItem(item.uid);
  }
  if (!total) return;
  player.gold += total;
  coinSound(2 + items.length);
  const label = items.length === 1 ? items[0].name : `${items.length} items`;
  ui.npcText.textContent = `${npc.name} counts out ${total} gold for ${items.length === 1 ? label : label.toLowerCase()}.`;
  logEvent("Trade", `Sold ${label} to ${npc.name} for ${total} gold.`);
  updateHud();
  renderNpcServicePanel(npc, "sell");
  saveGame();
}
