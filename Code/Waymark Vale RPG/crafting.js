"use strict";
// Shops that sell what they'd really sell, and making things yourself: smelting, tanning,
// smithing, brewing, cooking, and making good gear better. Everything rests on a roll.

// ------------------------------------------------------------------ Who sells and buys what

defineGear(MELEE, [
  ["pitchfork", "Pitchfork", "common", 1, 4, "For hay. Mostly.", { shape: "trident", c1: "#8f979e", c3: "#7a5633" }, { category: "simple", damage: [1, 6, 0], dmg: "piercing", twoHanded: true }],
]);
defineThing("consumable", "food", [
  ["roast_meat", "Roast Meat", "meat", 4, 1, "#a8582f", "Hot, salted and dripping.", { heal: [1, 6, 1] }],
  ["hearty_stew", "Hearty Stew", "pot", 8, 1.5, "#b5713a", "Fills you to the brim, and steadies you for the day.", { heal: [2, 4, 2], temp: 8 }],
  ["honey_cake", "Honey Cake", "bread", 6, 0.4, "#e2b04c", "Good for the spirits.", { heal: [1, 6, 2], temp: 4 }],
]);
Object.assign(FEEDS, { roast_meat: 45, hearty_stew: 90, honey_cake: 35 });
Object.assign(QUENCHES, { hearty_stew: 25 });

const REAL_SHELVES = {
  Smith: ["smith_tools", "iron_ingot", "steel_ingot", "charcoal"],
  Fletcher: ["ash_timber"],
  Tanner: ["leather_tools", "cured_leather", "thick_leather"],
  Herbalist: ["herbalism_kit", "glass_vial", "silverleaf", "bog_moss"],
  Merchant: ["linen", "thieves_tools"],
  Priest: ["prayer_beads"],
};
for (const [role, ids] of Object.entries(REAL_SHELVES)) SHOP_GEAR[role].always.push(...ids);
SHOP_GEAR.Merchant.stock.push("cook_tools", "jeweler_tools", "guard_lantern", "glass_vial", "tallow_candles");
Object.assign(SHOP_GEAR, {
  Farmer: { stock: ["sickle", "pitchfork", "apple_bundle", "honey_jar", "wheel_cheese", "game_meat"], count: 3, always: ["apple_bundle"], magic: 0 },
  Baker: { stock: ["honey_cake", "hardtack"], count: 1, always: ["cook_tools"], magic: 0 },
  Tavernkeep: { stock: ["wheel_cheese", "smoked_fish", "dried_meat"], count: 2, always: ["rations", "wine_bottle", "waterskin"], magic: 0 },
  Innkeeper: { stock: ["wheel_cheese", "smoked_fish", "dried_meat"], count: 2, always: ["rations", "wine_bottle", "waterskin"], magic: 0 },
  Carpenter: { stock: ["club", "quarterstaff", "wooden_shield", "greatclub"], count: 2, always: ["carpenter_tools", "ash_timber", "crowbar"], magic: 0 },
  Woodcutter: { stock: ["handaxe", "club"], count: 1, always: ["ash_timber", "charcoal"], magic: 0 },
  Shepherd: { stock: ["quarterstaff", "wheel_cheese", "plain_hide"], count: 2, always: ["linen"], magic: 0 },
  Goatherd: { stock: ["quarterstaff", "wheel_cheese", "plain_hide"], count: 2, always: ["wheel_cheese"], magic: 0 },
  Hunter: { stock: ["shortbow", "venison", "game_meat", "deer_hide", "dagger"], count: 3, always: ["arrows"], magic: 0 },
  Brewer: { stock: ["honey_jar"], count: 1, always: ["wine_bottle"], magic: 0 },
  Cooper: { stock: ["club"], count: 0, always: ["waterskin", "ash_timber"], magic: 0 },
});
// `also` is for things a whole category would be wrong for.
const isWooden = (item) => /bow|staff|club|javelin|crossbow/.test(item.baseId || item.id) || item.id === "wooden_shield";
Object.assign(SHOP_BUYERS, {
  Merchant: { label: "Trades in most things, but arms and armor fetch more at a smith", any: 0.45, cats: { valuable: 0.65, gem: 0.7, relic: 0.55, writing: 0.55, weapon: 0.35, armor: 0.35, shield: 0.35 } },
  Tavernkeep: { label: "Buys food, drink and something for the wall", cats: { food: 0.6, trophy: 0.45 } },
  Innkeeper: { label: "Buys food, drink and something for the wall", cats: { food: 0.6, trophy: 0.45 } },
  Tanner: { label: "Pays well for hides and leather", cats: { hide: 0.7 }, also: (item) => (["cured_leather", "thick_leather", "fine_fur"].includes(item.id) || (item.type === "armor" && /leather|hide|padded/.test(item.id)) ? 0.65 : 0) },
  Fletcher: { label: "Buys bows, arrows and feathers", cats: { ammo: 0.6 }, also: (item) => (item.style === "ranged" && isWooden(item) ? 0.65 : ["raven_feather", "ash_timber", "spider_silk"].includes(item.id) ? 0.6 : 0) },
  Carpenter: { label: "Buys timber, rope and nails", cats: {}, also: (item) => (["ash_timber", "frayed_rope", "bent_nails"].includes(item.id) ? 0.6 : 0) },
  Farmer: { label: "Buys farm tools and food", cats: { food: 0.4 }, also: (item) => (["sickle", "pitchfork"].includes(item.id) ? 0.6 : 0) },
});
SHOP_BUYERS.Smith.also = (item) => (/_ingot$|^charcoal$/.test(item.id) ? 0.6 : 0);
delete SHOP_BUYERS.Herbalist.cats.hide;
SHOP_GEAR.Smith.stock = SHOP_GEAR.Smith.stock.filter((id) => !["club", "greatclub", "whip"].includes(id));
SHOP_BUYERS.Herbalist.also = (item) => (["glass_vial", "linen"].includes(item.id) ? 0.5 : 0);
{
  const base = sellPrice;
  sellPrice = function sellPriceToTheRightPerson(npc, item) {
    const buyer = npcBuyer(npc);
    const rate = buyer?.also?.(item);
    if (rate && item.value) return Math.max(1, Math.min(Math.floor(item.value * 0.7), Math.round(item.value * rate)));
    // A smith has no use for a bow, a stick, or anything a cow used to wear.
    if (npc?.role === "Smith" && ((item.type === "weapon" && isWooden(item)) || item.ammoFor || /leather|hide|padded|wooden/.test(item.baseId || item.id))) return 0;
    return base(npc, item);
  };
}

// ------------------------------------------------------------------ The crafts

const TRADES = {
  smith: { name: "Smithing", tool: "smith_tools", ability: "str", forge: true, seller: "a smith" },
  leather: { name: "Leatherwork", tool: "leather_tools", ability: "dex", seller: "a tanner" },
  wood: { name: "Woodcarving", tool: "carpenter_tools", ability: "dex", seller: "a carpenter" },
  herbs: { name: "Brewing", tool: "herbalism_kit", ability: "wis", seller: "a herbalist" },
  cook: { name: "Cooking", tool: "cook_tools", ability: "wis", seller: "a baker" },
  jewel: { name: "Jewelry", tool: "jeweler_tools", ability: "dex", seller: "a merchant, some weeks" },
};
const TRADE_BACKGROUNDS = { artisan: ["smith", "leather", "wood", "jewel"], folkhero: ["wood", "cook"], hermit: ["herbs"], outlander: ["leather", "cook"], noble: ["jewel"], sailor: ["wood", "cook"], soldier: ["smith"] };
const TRADE_CLASSES = { artificer: ["smith", "leather", "wood", "herbs", "jewel"], druid: ["herbs"], ranger: ["leather", "wood"], cleric: ["herbs"] };
const RANK_NAMES = ["Beginner", "Handy", "Practiced", "Skilled", "Expert", "Master"];
const RANK_AT = [0, 4, 11, 22, 38, 60];

const tradePractice = (trade) => (gearOf().trades ||= {})[trade] || 0;
const tradeRank = (trade) => RANK_AT.filter((need) => tradePractice(trade) >= need).length - 1;
function tradeTrained(trade) {
  return !!(TRADE_BACKGROUNDS[player.record?.backgroundId]?.includes(trade) || TRADE_CLASSES[player.classId]?.includes(trade) || (trade === "smith" && player.record?.raceId === "dwarf"));
}
const tradeBonus = (trade) => abilityMod(TRADES[trade].ability) + (tradeTrained(trade) ? player.proficiencyBonus : 0) + tradeRank(trade);

const MEATS = ["game_meat", "wolf_haunch", "boar_ribs", "venison", "bear_steak"];
const STRINGS = ["frayed_rope", "linen", "spider_silk"];
const SMALL_GEMS = ["garnet", "amethyst", "topaz"];
const FINE_GEMS = ["sapphire", "emerald", "ruby", "diamond"];
// [what it makes, how many, what it takes, how hard, minutes]
const RECIPES = {
  smith: [
    ["Smelting", [
      ["iron_ingot", 2, { iron_ore: 1 }, 8, 40], ["iron_ingot", 1, { iron_scrap: 1 }, 8, 30], ["iron_ingot", 1, { bent_nails: 3 }, 8, 30], ["steel_ingot", 2, { iron_ingot: 2, charcoal: 1 }, 11, 60],
      ["copper_ingot", 1, { copper_ore: 1 }, 8, 40], ["silver_ingot", 1, { silver_ore: 1 }, 12, 50], ["mithral_ingot", 1, { mithral_flake: 1, charcoal: 1 }, 18, 90],
    ]],
    ["Weapons", [
      ["dagger", 1, { iron_ingot: 1 }, 9, 60], ["sickle", 1, { iron_ingot: 1, ash_timber: 1 }, 9, 60], ["spear", 1, { iron_ingot: 1, ash_timber: 1 }, 9, 60], ["handaxe", 1, { iron_ingot: 1, ash_timber: 1 }, 10, 70], ["light_hammer", 1, { iron_ingot: 1, ash_timber: 1 }, 9, 60],
      ["iron_mace", 1, { iron_ingot: 2 }, 11, 90], ["shortsword", 1, { steel_ingot: 1, cured_leather: 1 }, 12, 120], ["scimitar", 1, { steel_ingot: 1, cured_leather: 1 }, 13, 120], ["rapier", 1, { steel_ingot: 1, copper_ingot: 1 }, 14, 150], ["longsword", 1, { steel_ingot: 2, cured_leather: 1 }, 13, 150],
      ["battleaxe", 1, { steel_ingot: 2, ash_timber: 1 }, 12, 120], ["warhammer", 1, { steel_ingot: 2, ash_timber: 1 }, 12, 120], ["morningstar", 1, { steel_ingot: 2, ash_timber: 1 }, 13, 140], ["flail", 1, { steel_ingot: 2, ash_timber: 1 }, 13, 140], ["halberd", 1, { steel_ingot: 2, ash_timber: 2 }, 14, 180], ["greataxe", 1, { steel_ingot: 3, ash_timber: 1 }, 14, 180], ["greatsword", 1, { steel_ingot: 4, cured_leather: 1 }, 15, 240], ["maul", 1, { iron_ingot: 4, ash_timber: 1 }, 12, 150],
    ]],
    ["Armor", [
      ["iron_helm", 1, { iron_ingot: 2, linen: 1 }, 11, 120], ["steel_shield", 1, { steel_ingot: 2, cured_leather: 1 }, 12, 150], ["chain_shirt", 1, { steel_ingot: 5, linen: 1 }, 14, 360], ["scale_mail", 1, { steel_ingot: 7, cured_leather: 2 }, 14, 420], ["chain_mail", 1, { steel_ingot: 9, linen: 2 }, 16, 480],
      ["breastplate", 1, { steel_ingot: 12, thick_leather: 2, silver_ingot: 2 }, 18, 900], ["splint_armor", 1, { steel_ingot: 14, thick_leather: 4 }, 18, 960], ["half_plate", 1, { steel_ingot: 18, thick_leather: 4, silver_ingot: 3 }, 20, 1200], ["plate_armor", 1, { steel_ingot: 26, thick_leather: 6, silver_ingot: 6, mithral_ingot: 1 }, 23, 2400],
    ]],
  ],
  leather: [
    ["Curing", [
      ["cured_leather", 1, { plain_hide: 1 }, 7, 40], ["cured_leather", 2, { deer_hide: 1 }, 9, 45], ["cured_leather", 1, { mangy_hide: 1 }, 9, 40], ["cured_leather", 1, { marsh_hide: 1 }, 9, 40], ["thick_leather", 1, { boar_hide: 1 }, 10, 60], ["thick_leather", 1, { cured_leather: 2 }, 10, 60], ["thick_leather", 2, { lurker_hide: 1 }, 13, 60],
      ["fine_fur", 1, { wolf_pelt: 1 }, 10, 60], ["fine_fur", 2, { dire_pelt: 1 }, 12, 70], ["fine_fur", 3, { bear_pelt: 1 }, 13, 90],
    ]],
    ["Making", [
      ["waterskin", 1, { cured_leather: 1 }, 7, 40], ["backpack", 1, { cured_leather: 2 }, 9, 90], ["whip", 1, { cured_leather: 2 }, 10, 60], ["bandolier", 1, { cured_leather: 2, copper_ingot: 1 }, 11, 90], ["travel_boots", 1, { cured_leather: 2, thick_leather: 1 }, 11, 120], ["bedroll", 1, { linen: 2, fine_fur: 1 }, 8, 60], ["winter_mantle", 1, { fine_fur: 2, linen: 1 }, 12, 150],
      ["padded_armor", 1, { linen: 4 }, 10, 180], ["leather_armor", 1, { cured_leather: 4 }, 11, 240], ["hide_armor", 1, { thick_leather: 2, fine_fur: 1 }, 11, 240], ["studded_leather", 1, { cured_leather: 3, thick_leather: 2, iron_ingot: 1 }, 14, 300],
    ]],
  ],
  wood: [
    ["Bows and arrows", [
      ["arrows", 1, { ash_timber: 1, iron_ingot: 1, raven_feather: 1 }, 9, 60], ["bolts", 1, { ash_timber: 1, iron_ingot: 1 }, 9, 60], ["fire_arrows", 1, { arrows: 20, firecap: 1, linen: 1 }, 14, 60], ["silvered_arrows", 1, { arrows: 20, silver_ingot: 1 }, 13, 60],
      ["shortbow", 1, { ash_timber: 2, "*string": 1 }, 11, 150], ["longbow", 1, { ash_timber: 3, "*string": 1 }, 13, 240], ["light_crossbow", 1, { ash_timber: 2, steel_ingot: 1, "*string": 1 }, 13, 240], ["heavy_crossbow", 1, { ash_timber: 3, steel_ingot: 2, "*string": 1 }, 15, 300],
    ]],
    ["Carving", [["charcoal", 2, { ash_timber: 1 }, 6, 40], ["club", 1, { ash_timber: 1 }, 6, 30], ["quarterstaff", 1, { ash_timber: 1 }, 8, 40], ["javelin", 1, { ash_timber: 1, iron_ingot: 1 }, 9, 40], ["wooden_shield", 1, { ash_timber: 2, cured_leather: 1 }, 10, 120]]],
  ],
  herbs: [
    ["Potions", [["healing_potion", 1, { silverleaf: 2, glass_vial: 1 }, 10, 60], ["greater_healing", 1, { silverleaf: 3, bear_fat: 1, glass_vial: 1 }, 14, 90], ["superior_healing", 1, { silverleaf: 4, moon_lily: 1, glass_vial: 1 }, 18, 120], ["giant_strength", 1, { giant_marrow: 1, bog_moss: 2, glass_vial: 1 }, 16, 120], ["potion_heroism", 1, { fairy_dust: 1, silverleaf: 2, glass_vial: 1 }, 16, 120], ["potion_speed", 1, { fairy_dust: 1, moon_lily: 1, glass_vial: 1 }, 18, 120]]],
    ["Flasks", [["fire_flask", 1, { firecap: 1, bear_fat: 1, glass_vial: 1 }, 12, 60], ["fire_flask", 2, { blasting_powder: 1, linen: 1, glass_vial: 2 }, 14, 60], ["acid_vial", 1, { lurker_gland: 1, glass_vial: 1 }, 13, 60], ["frost_flask", 1, { moon_lily: 1, bog_moss: 1, glass_vial: 1 }, 14, 60]]],
  ],
  cook: [["Over the fire", [["roast_meat", 1, { "*meat": 1 }, 6, 25], ["hearty_stew", 1, { "*meat": 1, bog_moss: 1 }, 10, 50], ["hearty_stew", 2, { "*meat": 2, apple_bundle: 1 }, 11, 50], ["dried_meat", 2, { "*meat": 1 }, 9, 90], ["rations", 2, { dried_meat: 2, hardtack: 1, apple_bundle: 1 }, 8, 30], ["honey_cake", 2, { honey_jar: 1, country_loaf: 1 }, 10, 40]]]],
  jewel: [["At the bench", [
    ["silver_ring", 1, { silver_ingot: 1 }, 10, 60], ["silver_ingot", 1, { silver_ring: 1, stolen_spoon: 1 }, 8, 30], ["gold_ring", 1, { gold_chain: 1 }, 10, 60], ["luckstone", 1, { lodestone: 1, quartz: 1, fairy_dust: 1 }, 17, 240], ["periapt_closure", 1, { silver_locket: 1, garnet: 1, moon_lily: 1 }, 17, 240], ["ring_warmth", 1, { silver_ring: 1, topaz: 1, firecap: 1 }, 17, 240],
    ["ring_fire", 1, { gold_ring: 1, ruby: 1, firecap: 2 }, 20, 360], ["ring_protection", 1, { gold_ring: 1, sapphire: 1, fairy_dust: 1, silver_ingot: 1 }, 21, 480], ["amulet_health", 1, { gold_chain: 1, ruby: 1, giant_marrow: 1 }, 23, 600],
  ]]],
};
const WILD = { "*meat": { ids: MEATS, name: "Any raw meat" }, "*string": { ids: STRINGS, name: "Rope, linen or silk" }, "*gem": { ids: SMALL_GEMS, name: "Garnet, amethyst or topaz" }, "*jewel": { ids: FINE_GEMS, name: "Sapphire, emerald, ruby or diamond" } };

// ------------------------------------------------------------------ Counting and spending

const looseItems = (id) => player.inventory.filter((item) => !itemIsEquipped(item) && (WILD[id]?.ids || [id]).includes(item.id)).sort((a, b) => (a.value || 0) - (b.value || 0));
const countLoose = (id) => looseItems(id).reduce((sum, item) => sum + (item.ammoFor ? item.qty || 0 : 1), 0);
const partName = (id) => WILD[id]?.name || itemCatalog[id].name;
const canMake = (needs) => Object.entries(needs).every(([id, n]) => countLoose(id) >= n);

function spendParts(needs, share = 1) {
  for (const [id, n] of Object.entries(needs)) {
    let left = Math.ceil(n * share);
    for (const item of looseItems(id)) {
      if (left <= 0) break;
      if (item.ammoFor) {
        const used = Math.min(left, item.qty || 0);
        item.qty -= used;
        left -= used;
        if (item.qty <= 0) removeInventoryItem(item.uid);
      } else {
        removeInventoryItem(item.uid);
        left -= 1;
      }
    }
  }
}

const partsCost = (needs) => Object.entries(needs).reduce((sum, [id, n]) => sum + (id === "arrows" ? 1 : (itemCatalog[WILD[id]?.ids[0] || id].value || 1) * n), 0);

function nearForge() {
  if (gameMode === "tavern") return !!worldRoomHas("anvil");
  if (gameMode !== "world") return false;
  for (const key of visibleChunkKeys) if ((chunks.get(key)?.lifeProps || []).some((prop) => prop.kind === "anvil" && Math.hypot(prop.x - player.x, prop.y - player.y) < TILE * 4)) return true;
  return false;
}
// Rooms you can walk into come later in the load order.
const worldRoomHas = (kind) => typeof roomHas === "function" && roomHas(kind);

function craftProblem(trade) {
  const craft = TRADES[trade];
  if (!countInventoryItems(craft.tool)) return `You need ${itemCatalog[craft.tool].name.toLowerCase()}. You can buy them from ${craft.seller}.`;
  if (craft.forge && !nearForge()) return "This needs a forge. Stand near a smith's anvil.";
  if (trade === "cook" && gameMode === "dungeon") return "Not down here. The smoke would bring everything in the place.";
  return "";
}

// How it's likely to go, in words.
function oddsWords(trade, dc) {
  const chance = clamp((21 - (dc - tradeBonus(trade))) / 20, 0.05, 0.95);
  return chance >= 0.9 ? "Almost certain" : chance >= 0.7 ? "Likely" : chance >= 0.5 ? "Better than even" : chance >= 0.3 ? "Risky" : "A long shot";
}

function craftRoll(trade, dc, label) {
  const result = rollD20(TRADES[trade].ability, dc, label, { bonus: tradeBonus(trade) - abilityMod(TRADES[trade].ability) });
  result.margin = result.total - dc;
  return result;
}

function practise(trade, amount) {
  const before = tradeRank(trade);
  gearOf().trades[trade] = tradePractice(trade) + amount;
  if (tradeRank(trade) > before) {
    logEvent("Craft", `Your ${TRADES[trade].name.toLowerCase()} improves: ${RANK_NAMES[tradeRank(trade)]}, +${tradeRank(trade)}.`);
    fxFloat?.(RANK_NAMES[tradeRank(trade)], "#ffe08a", player.x, player.y - 60, 18);
  }
}

// The same grades you find in the world: rough, plain, fine, masterwork.
function craftedItem(id, step, cost) {
  const base = itemCatalog[id];
  const grade = { "-1": ["Rough", 0.4, "common", "You can see where the hammer slipped."], 0: ["", 1, "common", ""], 1: ["Fine", 2.6, "uncommon", "Your own good work."], 2: ["Masterwork", 6, "rare", "The best thing you've ever made."] }[step];
  const over = { rarity: step > 0 ? grade[2] : base.rarity, value: Math.max(1, Math.round(Math.min(base.value * grade[1], cost * 1.3 * Math.max(1, grade[1])))), made: true };
  if (grade[0]) Object.assign(over, { name: `${grade[0]} ${base.name}`, summary: `${base.summary} ${grade[3]}` });
  if (base.damage) over.damage = [base.damage[0], base.damage[1], (base.damage[2] || 0) + step];
  if (base.armorBase) over.armorBase = base.armorBase + (step === 2 ? 1 : step < 0 ? -1 : 0);
  if (base.acBonus && step === 2) over.acBonus = base.acBonus + 1;
  return createItem(id, over);
}

const GRADED = ["weapon", "armor", "shield"];

function makeRecipe(trade, [id, qty, needs, dc, minutes]) {
  if (craftProblem(trade) || !canMake(needs)) return;
  const base = itemCatalog[id];
  const roll = craftRoll(trade, dc, `${TRADES[trade].name}: ${base.name}`);
  advanceWorldTime(minutes);
  practise(trade, roll.success ? 2 : 1);
  if (!roll.success) {
    const ruined = roll.roll === 1 || roll.margin <= -8;
    spendParts(needs, ruined ? 1 : 0.5);
    if (GRADED.includes(base.type) && !ruined && roll.margin >= -3) {
      spendParts(needs, 0.5);
      player.inventory.push(craftedItem(id, -1, partsCost(needs)));
      return craftSaid(false, `It holds together, just. You've made a rough ${base.name.toLowerCase()}.`);
    }
    return craftSaid(false, ruined ? "It goes badly wrong, and everything you put in is ruined." : "It doesn't come out. You save about half of what you put in.");
  }
  const cost = partsCost(needs);
  spendParts(needs);
  if (GRADED.includes(base.type) && !base.ammo?.length && base.slot && !base.ammoFor) {
    const step = roll.roll === 20 || roll.margin >= 12 ? 2 : roll.margin >= 6 ? 1 : 0;
    const item = craftedItem(id, step, cost);
    player.inventory.push(item);
    return craftSaid(true, `${["You've made a", "Better than you hoped: a", "You turn it over twice to be sure. A"][step]} ${item.name.toLowerCase()}.`, item);
  }
  const extra = ["material", "potion", "food"].includes(itemCategory(base)) && roll.margin >= 8 ? 1 : 0;
  let made = null;
  if (base.bundle) made = addItemToInventory(id, { qty: base.bundle });
  else for (let i = 0; i < qty + extra; i += 1) made = addItemToInventory(id);
  return craftSaid(true, `${base.name}${base.bundle ? ` ×${base.bundle}` : qty + extra > 1 ? ` ×${qty + extra}` : ""}.${extra ? " You got one more out of it than you should have." : ""}`, made);
}

// ------------------------------------------------------------------ Taking things apart

function scrapYield(item) {
  if (itemIsEquipped(item) || item.ammoFor || !["weapon", "armor", "shield"].includes(item.type)) return null;
  const key = `${item.baseId || ""} ${item.id}`;
  const lb = itemWeight(item) || 1;
  const out = {};
  const put = (id, n) => { if (n > 0) out[id] = Math.round(n); };
  let trade = "smith";
  if (item.type === "armor" && /leather|hide/.test(key)) {
    trade = "leather";
    put(/studded|hide_armor/.test(key) ? "thick_leather" : "cured_leather", Math.max(1, lb / 5));
  } else if (/padded/.test(key)) {
    trade = "leather";
    put("linen", 2);
  } else if (/whip/.test(key)) {
    trade = "leather";
    put("cured_leather", 1);
  } else if (isWooden(item) && !/crossbow/.test(key)) {
    trade = "wood";
    put("ash_timber", 1);
  } else {
    const good = (itemCatalog[item.id].value || 0) >= 10 || item.type === "armor";
    put(/elven_chain/.test(key) ? "mithral_ingot" : good ? "steel_ingot" : "iron_ingot", Math.max(1, lb / (item.type === "armor" ? 6 : 3)));
  }
  if (item.silvered) put("silver_ingot", 1);
  if (["rare", "epic", "legendary"].includes(itemCatalog[item.id].rarity)) put(itemCatalog[item.id].rarity === "rare" ? "topaz" : "sapphire", 1);
  return { trade, out };
}

function breakDown(item) {
  const plan = scrapYield(item);
  if (!plan || craftProblem(plan.trade)) return;
  const roll = craftRoll(plan.trade, 9, plan.trade === "smith" ? "Smelting" : "Taking apart");
  removeInventoryItem(item.uid);
  advanceWorldTime(30);
  practise(plan.trade, 1);
  const got = [];
  for (const [id, n] of Object.entries(plan.out)) {
    const count = roll.success ? n + (roll.margin >= 9 && n > 1 ? 1 : 0) : Math.floor(n / 2);
    for (let i = 0; i < count; i += 1) addItemToInventory(id);
    if (count) got.push(`${itemCatalog[id].name}${count > 1 ? ` ×${count}` : ""}`);
  }
  craftSaid(roll.success, got.length ? `${plan.trade === "smith" ? "Melted down" : "Taken apart"}: ${got.join(", ")}.` : "Nothing worth keeping comes out of it.");
}

// ------------------------------------------------------------------ Making good things better

const IMPROVEMENTS = [
  { dc: 13, minutes: 120, needs: { metal: 2, charcoal: 1, "*gem": 1 } },
  { dc: 18, minutes: 240, needs: { metal: 3, silver_ingot: 2, "*jewel": 1 } },
  { dc: 23, minutes: 480, needs: { mithral_ingot: 1, silver_ingot: 2, "*jewel": 2 } },
];
function improvePlan(item) {
  if (!["weapon", "armor", "shield"].includes(item.type) || item.ammoFor) return null;
  const now = item.type === "weapon" ? item.bonus || 0 : item.tempered || ((itemCatalog[item.id].rarity || "common") !== "common" && item.id !== "plate_armor" ? 1 : 0);
  const next = IMPROVEMENTS[now];
  if (!next) return null;
  const leather = item.type === "armor" && /leather|hide|padded/.test(item.id);
  const wooden = isWooden(item);
  const trade = leather ? "leather" : wooden ? "wood" : "smith";
  const needs = {};
  for (const [id, n] of Object.entries(next.needs)) {
    if (id === "charcoal" && trade !== "smith") needs.linen = n;
    else needs[id === "metal" ? { leather: "thick_leather", wood: "ash_timber", smith: "steel_ingot" }[trade] : id] = n;
  }
  return { item, now, trade, needs, dc: next.dc, minutes: next.minutes, gain: item.type === "weapon" ? `+${now + 1} to hit and damage` : `AC +1, for +${now + 1} in all` };
}

function improveItem(plan) {
  const { item, now, trade, needs, dc, minutes } = plan;
  if (craftProblem(trade) || !canMake(needs)) return;
  const roll = craftRoll(trade, dc, `Improving: ${item.name}`);
  advanceWorldTime(minutes);
  practise(trade, roll.success ? 4 : 2);
  spendParts(needs, roll.success || roll.roll === 1 ? 1 : 0.5);
  if (!roll.success) return craftSaid(false, roll.roll === 1 ? "It takes everything you give it and is no better for it." : "It won't take. The piece is unharmed, but half your materials are gone.");
  item.name = `${item.name.replace(/^\+\d /, "").replace(/ \+\d$/, "")} +${now + 1}`;
  if (item.type === "weapon") item.bonus = now + 1;
  else {
    item.tempered = now + 1;
    if (item.armorBase) item.armorBase += 1;
    else item.acBonus = (item.acBonus || 0) + 1;
  }
  item.rarity = ["uncommon", "rare", "epic"][now];
  item.value = Math.round((item.value || 1) + partsCost(needs) * 0.9);
  syncPlayerDerived();
  return craftSaid(true, `${item.name}. It sits differently in the hand.`, item);
}

function silverWeapon(item) {
  const needs = { silver_ingot: 2 };
  if (craftProblem("smith") || !canMake(needs)) return;
  const roll = craftRoll("smith", 12, `Silvering: ${item.name}`);
  advanceWorldTime(90);
  practise("smith", 2);
  spendParts(needs, roll.success ? 1 : 0.5);
  if (!roll.success) return craftSaid(false, "The silver beads and runs off. Half of it is lost in the coals.");
  item.silvered = true;
  item.value = (item.value || 1) + 20;
  return craftSaid(true, `${item.name} now has a silver edge.`, item);
}

// ------------------------------------------------------------------ The bench

const craftPanel = document.createElement("section");
craftPanel.id = "craftPanel";
craftPanel.className = "hud craft-panel hidden";
craftPanel.setAttribute("aria-label", "Crafting");
document.getElementById("kitPanel").after(craftPanel);
const bench = { open: false, trade: "smith", mode: "make", pick: 0, uid: null, said: null };

function openBench(trade) {
  if (combatState || minigame) return;
  toggleInventoryPanel(false);
  closeNpc();
  if (activeSite) closeSkillSite();
  if (trade) bench.trade = trade;
  else if (!countInventoryItems(TRADES[bench.trade].tool)) bench.trade = Object.keys(TRADES).find((key) => countInventoryItems(TRADES[key].tool)) || bench.trade;
  activeSite = { kind: "storyPanel", title: "Crafting", done: false, bench: true };
  Object.assign(bench, { open: true, said: null });
  craftPanel.classList.remove("hidden");
  renderBench();
}
function closeBench() {
  bench.open = false;
  craftPanel.classList.add("hidden");
  if (activeSite?.bench) activeSite = null;
}
{
  const base = closeSkillSite;
  closeSkillSite = function closeSkillSiteAndBench() {
    if (bench.open) closeBench();
    base();
  };
}

function craftSaid(good, text, item = null) {
  bench.said = { good, text };
  if (item) bench.made = item.uid;
  tidyGear();
  syncPlayerDerived();
  logEvent("Craft", text);
  if (good) coinSound?.(1);
  updateHud();
  saveGame();
  renderBench();
}

function partsList(needs) {
  const list = gearEl("ul", "part-list");
  for (const [id, n] of Object.entries(needs)) {
    const have = countLoose(id);
    const row = gearEl("li", have >= n ? "" : "short");
    row.innerHTML = `${itemIconSvg(itemCatalog[WILD[id]?.ids[0] || id])}<span>${escapeHtml(partName(id))}</span><b>${have} of ${n}</b>`;
    list.append(row);
  }
  return list;
}

const timeWords = (minutes) => (minutes < 60 ? `${minutes} minutes` : minutes < 1440 ? `${Number((minutes / 60).toFixed(1))} hours` : `${Number((minutes / 1440).toFixed(1))} days`);

function benchDetail({ item, title, note, trade, needs, dc, minutes, action, run, extra }) {
  const side = gearEl("div", "bench-detail");
  const head = gearEl("div", "bench-item");
  head.innerHTML = itemIconSvg(item);
  const words = gearEl("div");
  words.append(gearEl("h3", "", title), gearEl("p", "", note));
  head.append(words);
  const facts = gearEl("ul", "detail-traits");
  for (const line of gearTraits(item)) facts.append(gearEl("li", line.startsWith("!") ? "bad" : "", line.replace(/^!/, "")));
  side.append(head, facts);
  if (needs) side.append(gearEl("h4", "", "Takes"), partsList(needs));
  if (extra) side.append(extra);
  const problem = craftProblem(trade);
  const foot = gearEl("div", "bench-foot");
  foot.append(gearEl("p", "", problem || `${TRADES[trade].name} check. ${oddsWords(trade, dc)}. Takes ${timeWords(minutes)}.`));
  const go = gearButton(action, run, "primary");
  go.disabled = !!problem || (needs && !canMake(needs));
  foot.append(go);
  side.append(foot);
  return side;
}

function renderBench() {
  if (!bench.open) return;
  const listAt = craftPanel.querySelector(".bench-list")?.scrollTop || 0;
  const same = bench.shown === `${bench.trade}${bench.mode}`;
  bench.shown = `${bench.trade}${bench.mode}`;
  craftPanel.replaceChildren();
  const head = gearEl("header");
  const title = gearEl("div");
  const rank = tradeRank(bench.trade);
  title.append(gearEl("p", "eyebrow", "Crafting"), gearEl("h2", "", { make: TRADES[bench.trade].name, scrap: "Take Apart", improve: "Improve" }[bench.mode]));
  head.append(title, gearButton("×", closeBench, "x-close", "Close"));
  const tabs = gearEl("div", "pill-row");
  for (const [key, craft] of Object.entries(TRADES)) {
    const tab = gearButton(craft.name, () => { Object.assign(bench, { mode: "make", trade: key, pick: 0, said: null }); renderBench(); }, `pill ${bench.mode === "make" && bench.trade === key ? "on" : ""} ${countInventoryItems(craft.tool) ? "" : "lacking"}`, countInventoryItems(craft.tool) ? "" : `You don't have ${itemCatalog[craft.tool].name.toLowerCase()}`);
    tabs.append(tab);
  }
  for (const [mode, label] of [["scrap", "Take Apart"], ["improve", "Improve"]]) tabs.append(gearButton(label, () => { Object.assign(bench, { mode, uid: null, said: null }); renderBench(); }, `pill other ${bench.mode === mode ? "on" : ""}`));
  const list = gearEl("div", "bench-list");
  let detail = gearEl("div", "bench-detail");
  const addRow = (item, name, small, on, ready, run) => {
    const row = gearButton("", run, `bench-row ${on ? "on" : ""} ${ready ? "ready" : ""}`);
    row.innerHTML = `${itemIconSvg(item)}<span>${escapeHtml(name)}<small>${escapeHtml(small)}</small></span>`;
    list.append(row);
  };
  if (bench.mode === "make") {
    let index = 0;
    for (const [group, rows] of RECIPES[bench.trade]) {
      list.append(gearEl("h4", "", group));
      for (const recipe of rows) {
        const mine = index;
        const [id, qty, needs, dc, minutes] = recipe;
        const base = itemCatalog[id];
        const count = base.bundle || qty;
        addRow(base, `${base.name}${count > 1 ? ` ×${count}` : ""}`, Object.entries(needs).map(([part, n]) => `${n > 1 ? `${n} × ` : ""}${partName(part).toLowerCase()}`).join(", "), bench.pick === mine, canMake(needs), () => { Object.assign(bench, { pick: mine, said: null }); renderBench(); });
        if (bench.pick === mine) {
          detail = benchDetail({ item: base, title: base.name, note: base.summary, trade: bench.trade, needs, dc, minutes, action: "Make it", run: () => makeRecipe(bench.trade, recipe),
            extra: GRADED.includes(base.type) ? gearEl("p", "bench-note", "A good roll makes it Fine (+1 damage) or Masterwork (+2 damage, or +1 AC). A poor one leaves it Rough.") : null });
        }
        index += 1;
      }
    }
  } else {
    const things = player.inventory.filter((item) => (bench.mode === "scrap" ? scrapYield(item) : improvePlan(item) || (item.type === "weapon" && !item.silvered && !isWooden(item))));
    if (!things.some((item) => item.uid === bench.uid)) bench.uid = things[0]?.uid;
    if (!things.length) list.append(gearEl("p", "bench-note", bench.mode === "scrap" ? "You've no spare weapons or armor. What you're wearing is left alone." : "Nothing you carry can be improved."));
    for (const item of things) {
      const scrap = bench.mode === "scrap" ? scrapYield(item) : null;
      const plan = scrap ? null : improvePlan(item);
      addRow(item, item.name, scrap ? Object.entries(scrap.out).map(([id, n]) => `${n} ${itemCatalog[id].name.toLowerCase()}`).join(", ") : plan ? plan.gain : "As good as it can be", bench.uid === item.uid, scrap ? !craftProblem(scrap.trade) : plan && canMake(plan.needs), () => { Object.assign(bench, { uid: item.uid, said: null }); renderBench(); });
      if (bench.uid !== item.uid) continue;
      if (scrap) detail = benchDetail({ item, title: item.name, note: `Gives ${Object.entries(scrap.out).map(([id, n]) => `${n} ${itemCatalog[id].name.toLowerCase()}`).join(" and ")}. The item is gone for good.`, trade: scrap.trade, dc: 9, minutes: 30, action: scrap.trade === "smith" ? "Melt it down" : "Take it apart", run: () => breakDown(item) });
      else {
        const silver = item.type === "weapon" && !item.silvered && !isWooden(item) ? gearButton(`Silver the edge (${countLoose("silver_ingot")} of 2 silver ingots)`, () => silverWeapon(item), "bench-silver") : null;
        if (silver) silver.disabled = !!craftProblem("smith") || countLoose("silver_ingot") < 2;
        detail = plan ? benchDetail({ item, title: item.name, note: `Improving it gives ${plan.gain}.`, trade: plan.trade, needs: plan.needs, dc: plan.dc, minutes: plan.minutes, action: "Improve it", run: () => improveItem(plan), extra: silver }) : gearEl("div", "bench-detail");
        if (!plan && silver) detail.append(gearEl("h3", "", item.name), silver);
      }
    }
  }
  const body = gearEl("div", "bench-body");
  body.append(list, detail);
  const skill = gearEl("p", `bench-said ${bench.said ? (bench.said.good ? "good" : "bad") : ""}`, bench.said?.text || `${RANK_NAMES[rank]} at ${TRADES[bench.trade].name.toLowerCase()}${tradeTrained(bench.trade) ? ", and trained in it" : ""}. ${modText(tradeBonus(bench.trade))} to your rolls. Practice makes you better.`);
  skill.setAttribute("aria-live", "polite");
  craftPanel.append(head, tabs, body, skill);
  if (same) list.scrollTop = listAt;
}

// ------------------------------------------------------------------ Ways in

window.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() !== "k" || event.repeat || event.ctrlKey || event.metaKey || event.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "")) return;
  if (bench.open) closeBench();
  else if (!combatState && !minigame && !characterUiOpen && !worldMapOpen && !lootState && !activeNpc) openBench();
});
{
  const button = gearButton("Craft", () => openBench(), "kit-craft", "Craft (K)");
  document.getElementById("toggleKitButton").before(button);

  let atForge = false;
  const baseNear = updateNearestNpc;
  updateNearestNpc = function updateNearestAndForge() {
    baseNear();
    atForge = false;
    if (gameMode !== "world" || combatState || activeNpc || activeSite || !ui.prompt.classList.contains("hidden") || !countInventoryItems("smith_tools")) return;
    atForge = nearForge();
    if (atForge) showPrompt("Space: work at the forge");
  };
  const baseInteract = interactWithNearestOrActive;
  interactWithNearestOrActive = function interactOrForge() {
    if (atForge && !activeSite && !activeNpc && !currentSite && !nearestNpc) return openBench("smith");
    return baseInteract();
  };

  const baseUse = useInventoryItem;
  useInventoryItem = function useOrSharpen(uid, options = {}) {
    const item = inventoryItemByUid(uid);
    if (item?.id !== "whetstone") return baseUse(uid, options);
    if (combatState) return undefined;
    removeInventoryItem(uid);
    gearOf().honed = worldMinutes() + 24 * 60;
    advanceWorldTime(10);
    logEvent("Gear", "You put an edge on your blades. +1 damage until this time tomorrow.");
    kitSay("Sharp enough to shave with: +1 damage for a day.");
    updateHud();
    return undefined;
  };

  // Proper cooking does more than fill a hole.
  const baseEat = eatItem;
  eatItem = function eatSomethingGood(item, quiet = false) {
    const { temp } = itemCatalog[item.id];
    if (!baseEat(item, quiet)) return false;
    if (temp) {
      player.tempHp = Math.max(player.tempHp || 0, temp + Math.floor(player.level / 2));
      if (!quiet) logEvent("Food", `A proper meal. ${player.tempHp} temporary HP.`);
      updateHud();
    }
    return true;
  };
}
