"use strict";
// Tools, materials and road supplies, and the purse a new hero starts out with.

Object.assign(CATEGORY_LABELS, { tool: "Tool", material: "Material", supply: "Supplies" });

Object.assign(ICON_PATHS, {
  hammer: "M5 3h10l4 4-2 3h-4v11H9V10H5z",
  ingot: "M7 7h10l4 11H3zM8.600 9.500L7.400 13h9.200l-1.200-3.500z",
  hidecut: "M5 4h14l-2 4 2 4-2 4 2 4H5l2-4-2-4 2-4z",
  timber: "M2 8h16a4 4 0 0 1 0 8H2zM18 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  waterskin: "M9 2h5v3l-1 1c4 1 6 4 6 8 0 5-3 8-8 8s-8-4-8-8c0-3 3-7 7-8L9 5z",
  bedroll: "M4 7h13a5 5 0 0 1 0 10H4zM17 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM7 7h2v10H7z",
  mortar: "M3 10h12l5-7 2 1-5 6h4c0 6-3 10-9 11-6-1-9-5-9-11z",
  pot: "M4 8h16v2h2v3h-2c0 5-3 8-8 8s-8-3-8-8H2v-3h2zM9 3h6v3H9z",
  saw: "M2 6h14l6 5v5h-6v-3L4 14l-2-2 2-1-2-2 2-1z",
  crowbar: "M4 20L15 6c1-3 4-4 7-3l-1 2c-2-.500-3 .500-3.500 2L7 22z",
});

// ------------------------------------------------------------------ Tools of a trade

const TOOLS = {
  smith_tools: { name: "Smith's Tools", trade: "smith" },
  leather_tools: { name: "Leatherworker's Tools", trade: "leather" },
  carpenter_tools: { name: "Woodcarver's Tools", trade: "wood" },
  herbalism_kit: { name: "Herbalism Kit", trade: "herbs" },
  cook_tools: { name: "Cook's Utensils", trade: "cook" },
  jeweler_tools: { name: "Jeweler's Tools", trade: "jewel" },
};

const defineThing = (type, cat, rows) => {
  for (const [id, name, icon, value, weight, tint, summary, extras] of rows) itemCatalog[id] = { id, name, type, cat, icon, rarity: "common", value, weight, tint, summary, ...extras };
};

defineThing("tool", "tool", [
  ["smith_tools", "Smith's Tools", "hammer", 20, 8, "#aab4bd", "Hammer, tongs, files and a leather apron. For working metal at a forge."],
  ["leather_tools", "Leatherworker's Tools", "hidecut", 5, 5, "#b27a45", "Knives, an awl, waxed thread. For curing hides and stitching leather, by any fire."],
  ["carpenter_tools", "Woodcarver's Tools", "saw", 5, 5, "#c9a26a", "Saw, drawknife and plane. For bows, shields, staves and arrows."],
  ["herbalism_kit", "Herbalism Kit", "mortar", 5, 3, "#8fbf69", "Mortar, vials and clean linen. For brewing potions, and things that burn."],
  ["cook_tools", "Cook's Utensils", "pot", 1, 4, "#9a8a74", "A pot, a pan and a good spoon. For proper meals over a fire."],
  ["jeweler_tools", "Jeweler's Tools", "gem", 25, 2, "#d7c06a", "Loupe, pliers and fine files. For rings, amulets and setting stones."],
  ["thieves_tools", "Thieves' Tools", "key", 25, 1, "#b7bec5", "Picks, a tension bar and a small mirror. Opens what's meant to stay shut."],
  ["crowbar", "Crowbar", "crowbar", 2, 5, "#8b949c", "Advantage when you force a door. It isn't quiet."],
]);

defineThing("loot", "material", [
  ["iron_ingot", "Iron Ingot", "ingot", 2, 2, "#8f979e", "Smelted clean and ready for the hammer."],
  ["steel_ingot", "Steel Ingot", "ingot", 4, 2, "#cfd8e0", "Iron and charcoal, folded until they agree."],
  ["copper_ingot", "Copper Ingot", "ingot", 3, 2, "#c98254", "Soft and bright. Good for wire and fittings."],
  ["silver_ingot", "Silver Ingot", "ingot", 18, 1, "#e6ecf2", "Werewolves dislike it. Everyone else is fond of it."],
  ["mithral_ingot", "Mithral Ingot", "ingot", 130, 0.5, "#bfeaf5", "Light as a held breath.", { rarity: "epic" }],
  ["cured_leather", "Cured Leather", "hidecut", 3, 1, "#a5703e", "Supple, sound and ready to cut."],
  ["thick_leather", "Thick Leather", "hidecut", 7, 2, "#6f4526", "Boiled hard enough to turn a knife."],
  ["fine_fur", "Fine Fur", "pelt", 12, 2, "#c9b694", "Brushed, tanned and very warm."],
  ["ash_timber", "Seasoned Ash", "timber", 2, 3, "#c79f68", "Straight-grained. It bends before it breaks."],
  ["charcoal", "Sack of Charcoal", "bag", 1, 2, "#4d4a48", "A hotter fire than wood alone."],
  ["linen", "Length of Linen", "rope", 2, 0.5, "#e8dfc8", "Bandages, padding, wicks and shirts."],
  ["glass_vial", "Glass Vial", "potion", 1, 0.1, "#bcd8dc", "Empty, for now."],
]);

defineThing("loot", "supply", [
  ["waterskin", "Waterskin", "waterskin", 1, 4, "#8a5a33", "Holds four good drinks. Fill it at any well, stream or inn.", { sips: 4, maxSips: 4, usable: true }],
  ["whetstone", "Whetstone", "ore", 1, 1, "#9aa3a8", "A day's edge on any blade: +1 damage, unless it's blunt by nature.", { usable: true }],
  ["bedroll", "Bedroll", "bedroll", 1, 5, "#7d8a5c", "The difference between sleeping rough and sleeping badly."],
]);
defineThing("consumable", "food", [
  ["rations", "Travel Rations", "bread", 1, 1, "#c9a468", "Jerky, hard biscuit, nuts and dried fruit. A full day's food.", { heal: [1, 4, 0], feeds: 45 }],
]);
itemCatalog.rations.cat = "food";

// ------------------------------------------------------------------ What a new hero can spend

// The rulebook's starting wealth for each trade, taking the average roll.
const CLASS_WEALTH = { artificer: 125, barbarian: 50, bard: 125, cleric: 125, druid: 50, fighter: 125, monk: 13, paladin: 125, ranger: 125, rogue: 100, sorcerer: 75, warlock: 100, wizard: 100 };
const BACKGROUND_START = {
  acolyte: { gold: 15, items: ["prayer_beads"] }, charlatan: { gold: 15, items: ["whittled_dice"] }, criminal: { gold: 15, items: ["crowbar"] },
  entertainer: { gold: 15, items: ["wine_bottle"] }, folkhero: { gold: 10, items: ["carpenter_tools"] }, artisan: { gold: 15, items: ["leather_tools"] },
  hermit: { gold: 5, items: ["herbalism_kit"] }, noble: { gold: 25, items: ["silver_ring"] }, outlander: { gold: 10, items: ["quarterstaff"] },
  sage: { gold: 10, items: ["old_journal"] }, sailor: { gold: 10, items: ["club"] }, soldier: { gold: 10, items: ["bandit_tally"] }, urchin: { gold: 10, items: ["dagger"] },
};
// Nobody leaves home without these.
const TRAVEL_BASICS = ["waterskin", "rations", "rations"];

const STARTER_SHOP = [
  ["Melee weapons", ["dagger", "club", "quarterstaff", "sickle", "spear", "light_hammer", "greatclub", "war_pick", "trident", "whip", "shortsword", "battleaxe", "flail", "iron_mace", "longsword", "warhammer", "morningstar", "halberd", "maul", "scimitar", "rapier", "greataxe", "greatsword"]],
  ["Ranged weapons", ["dart", "javelin", "handaxe", "shortbow", "light_crossbow", "longbow", "heavy_crossbow", "hand_crossbow", "arrows", "bolts"]],
  ["Armor and shields", ["padded_armor", "leather_armor", "hide_armor", "studded_leather", "chain_shirt", "scale_mail", "chain_mail", "wooden_shield", "steel_shield", "iron_helm"]],
  ["For the road", ["healing_potion", "rations", "bedroll", "traveler_cloak", "travel_boots", "guard_lantern", "bandolier", "fire_flask", "holy_water", "acid_vial"]],
  ["Tools", ["thieves_tools", "crowbar", "smith_tools", "leather_tools", "carpenter_tools", "herbalism_kit", "cook_tools"]],
];

const startingPurse = (record) => (CLASS_WEALTH[record.classId] ?? 75) + (BACKGROUND_START[record.backgroundId]?.gold ?? 10);
const starterCost = (gear) => Object.entries(gear || {}).reduce((sum, [id, count]) => sum + (itemCatalog[id]?.value || 0) * count, 0);
const starterLeft = (record) => startingPurse(record) - starterCost(record.gear);

// Whether this choice of class and people knows how to use a thing.
function starterTrained(record, item) {
  const cls = CLASSES[record.classId];
  const traits = raceTraitIds(record);
  if (item.type === "weapon") {
    if (cls.weapons.some((entry) => entry === item.id || entry === item.category)) return true;
    return (traits.includes("elfTraining") && ["longsword", "shortsword", "shortbow", "longbow"].includes(item.id)) || (traits.includes("dwarvenTraining") && ["battleaxe", "handaxe", "warhammer"].includes(item.id));
  }
  const kind = item.slot === "shield" ? "shield" : item.armorType;
  return !kind || cls.armor.includes(kind) || (traits.includes("dwarvenArmor") && kind !== "heavy" && kind !== "shield");
}

// What an experienced traveller of this trade would buy with the money.
function suggestedGear(record) {
  const gear = {};
  const kit = CLASSES[record.classId].kit;
  let left = startingPurse(record);
  const take = (id) => {
    const price = itemCatalog[id]?.value;
    if (price === undefined || price > left) return false;
    gear[id] = (gear[id] || 0) + 1;
    left -= price;
    return true;
  };
  const cheaper = { greataxe: "battleaxe", rapier: "shortsword", scimitar: "sickle", longsword: "spear", chain_shirt: "leather_armor", light_crossbow: "dart", longbow: "shortbow", shortbow: "javelin" };
  for (const slot of ["weapon", "armor", "shield", "ranged"]) {
    let id = kit[slot];
    while (id && !take(id)) id = cheaper[id];
  }
  take("healing_potion");
  take("rations");
  take("bedroll");
  take("healing_potion");
  return gear;
}

// Puts on the best of what's been chosen: one of each, in the slots where they belong.
function outfitFrom(record) {
  player.inventory = [];
  player.equipment = {};
  for (const [slot] of equipmentSlots) player.equipment[slot] = null;
  for (const [id, count] of Object.entries(record.gear || {})) {
    if (!itemCatalog[id]) continue;
    const bundle = itemCatalog[id].bundle;
    if (bundle) addItemToInventory(id, { qty: bundle * count });
    else for (let i = 0; i < count; i += 1) addItemToInventory(id);
  }
  for (const id of [...(BACKGROUND_START[record.backgroundId]?.items || []), ...TRAVEL_BASICS]) addItemToInventory(id);
  const worth = (item) => (starterTrained(record, item) ? 1000 : 0) + (item.value || 0);
  for (const item of [...player.inventory].sort((a, b) => worth(b) - worth(a))) {
    if (!item.slot) continue;
    if (item.type === "shield" && getEquippedItem("weapon")?.twoHanded) continue;
    const slot = slotsFor(item)[0];
    if (!slot || player.equipment[slot]) continue;
    if (!starterTrained(record, item) && item.type !== "weapon") continue;
    player.equipment[slot] = item.uid;
  }
}

{
  const baseKit = grantClassKit;
  grantClassKit = function grantChosenKit() {
    const record = player.record;
    if (!record?.gear) {
      baseKit();
      for (const id of TRAVEL_BASICS) addItemToInventory(id);
      return;
    }
    player.gear = null;
    outfitFrom(record);
    gearOf();
    syncPlayerDerived();
    autoBelt();
  };

  // An empty pack stays empty: losing everything means having nothing.
  ensureStarterKit = function ensureStarterKitOnlyBefore() {
    if (!player.record && player.inventory.length === 0) baseKit();
  };

  const baseApply = applyCharacter;
  applyCharacter = function applyCharacterWithPurse(record, options = {}) {
    const kept = options.keepProgress ? { inventory: player.inventory, equipment: player.equipment, gear: player.gear } : null;
    baseApply(record, options);
    if (kept) {
      // A change of heart about who you are doesn't change what's in your bag.
      Object.assign(player, kept);
      syncPlayerDerived();
    } else if (record.gear) player.gold = Math.max(0, starterLeft(record));
  };
}

// ------------------------------------------------------------------ The shopping step

CREATOR_STEPS.splice(CREATOR_STEPS.findIndex(([id]) => id === "identity"), 0, ["gear", "Gear"]);

function creatorGearStep(draft) {
  if (creator.edit) return `<h3>Your gear</h3><p class="note">You keep everything you're carrying, and your gold. Buy, sell and make more out in the world.</p>`;
  draft.gear ||= {};
  const left = starterLeft(draft);
  const bg = BACKGROUND_START[draft.backgroundId];
  const mine = [...bg.items, ...TRAVEL_BASICS].map((id) => itemCatalog[id].name);
  const tab = creator.gearTab || 0;
  const row = (id) => {
    const item = itemCatalog[id];
    const count = draft.gear[id] || 0;
    const trained = starterTrained(draft, item);
    const facts = gearTraitsFor(draft, item);
    return `<div class="buy-row ${count ? "on" : ""}">
      ${itemIconSvg(item)}
      <div><b>${escapeHtml(item.name)}${item.bundle ? ` (${item.bundle})` : ""}</b><small>${escapeHtml(facts)}${trained ? "" : ` <em>Not trained</em>`}</small></div>
      <span class="buy-price">${item.value} gold</span>
      <span class="buy-count"><button type="button" data-unbuy="${id}" aria-label="Put back ${escapeHtml(item.name)}" ${count ? "" : "disabled"}>−</button><b>${count}</b><button type="button" data-buy="${id}" aria-label="Buy ${escapeHtml(item.name)}" ${item.value > left ? "disabled" : ""}>+</button></span>
    </div>`;
  };
  return `
    <div class="purse"><div><small>Left to spend</small><b class="${left < 0 ? "over" : ""}">${left} gold</b></div>
      <p>${CLASS_WEALTH[draft.classId]} from life as ${/^[AEIOU]/.test(CLASSES[draft.classId].name) ? "an" : "a"} ${CLASSES[draft.classId].name.toLowerCase()}, ${bg.gold} from your ${BACKGROUNDS[draft.backgroundId].name} background. What you don't spend, you keep. Bows and crossbows come with 20 shots.</p>
      <div class="purse-actions"><button type="button" class="pill" data-act="suggestgear">Suggest a pack</button><button type="button" class="pill" data-act="cleargear">Put it all back</button></div></div>
    <p class="note">Yours already: a backpack, ${escapeHtml(mine.filter((name, i) => mine.indexOf(name) === i).map((name) => { const n = mine.filter((m) => m === name).length; return `${name.toLowerCase()}${n > 1 ? ` ×${n}` : ""}`; }).join(", "))}.</p>
    <div class="pill-row buy-tabs">${STARTER_SHOP.map(([name], index) => `<button type="button" class="pill ${index === tab ? "on" : ""}" data-gear-tab="${index}">${name}</button>`).join("")}</div>
    <div class="buy-list">${STARTER_SHOP[tab][1].map(row).join("")}</div>`;
}

// The facts worth knowing before you own it.
function gearTraitsFor(draft, item) {
  if (item.damage || item.armorBase || item.acBonus) {
    const facts = [];
    if (item.damage) facts.push(`${item.damage[0]}d${item.damage[1]} ${item.dmg || ""}`.trim());
    if (item.armorBase) facts.push(`AC ${item.armorBase}${item.dexCap === 0 ? "" : item.dexCap && item.dexCap < 10 ? " + Dex (up to 2)" : " + Dex"}, ${item.armorType}`);
    if (item.acBonus) facts.push(`AC +${item.acBonus}`);
    for (const [key, label] of [["light", "light"], ["finesse", "finesse"], ["thrown", "thrown"], ["heavy", "heavy"], ["twoHanded", "two-handed"], ["reach", "reach"], ["stealthDis", "noisy"]]) if (item[key]) facts.push(label);
    if (item.versatile) facts.push(`${item.versatile[0]}d${item.versatile[1]} two-handed`);
    if (item.strReq) facts.push(`needs Strength ${item.strReq}`);
    return facts.join(" · ");
  }
  return item.summary || "";
}

// Choosing a poorer life after filling the basket sends the dearest things back.
function trimStarterGear(draft) {
  while (draft.gear && starterLeft(draft) < 0) {
    const [id] = Object.entries(draft.gear).sort((a, b) => itemCatalog[b[0]].value - itemCatalog[a[0]].value)[0] || [];
    if (!id) return;
    draft.gear[id] -= 1;
    if (draft.gear[id] <= 0) delete draft.gear[id];
  }
}

{
  const baseClick = handleCreatorClick;
  handleCreatorClick = function handleCreatorClickWithShop(event) {
    const target = event.target.closest?.("button");
    const draft = creator?.draft;
    const data = target?.dataset;
    if (!draft || !target || target.disabled) return baseClick(event);
    if (data.buy) {
      if (itemCatalog[data.buy].value <= starterLeft(draft)) {
        draft.gear[data.buy] = (draft.gear[data.buy] || 0) + 1;
        coinSound(1);
      }
    } else if (data.unbuy) {
      draft.gear[data.unbuy] -= 1;
      if (draft.gear[data.unbuy] <= 0) delete draft.gear[data.unbuy];
    } else if (data.gearTab) {
      creator.gearTab = Number(data.gearTab);
      creator.resetScroll = true;
    } else if (data.act === "suggestgear") draft.gear = suggestedGear(draft);
    else if (data.act === "cleargear") draft.gear = {};
    else {
      if (data.act === "quickstart") {
        if (!draft.gear || !Object.keys(draft.gear).length) draft.gear = suggestedGear(draft);
      }
      const out = baseClick(event);
      if (creator && data.act === "randomize" && !creator.edit) {
        draft.gear = suggestedGear(draft);
        renderCreator();
      } else if (creator && (data.class || data.background)) {
        trimStarterGear(draft);
        drawCreatorPreview();
      }
      return out;
    }
    renderCreator();
    return undefined;
  };

  const baseReview = creatorReviewStep;
  creatorReviewStep = function creatorReviewWithGear(draft) {
    const html = baseReview(draft).replace("Changing class replaces your gear with that class's starting kit.", "So is everything you're carrying.");
    if (creator.edit) return html;
    const list = Object.entries(draft.gear || {}).map(([id, count]) => `${itemCatalog[id].name}${count > 1 ? ` ×${count}` : ""}`);
    const armed = Object.keys(draft.gear || {}).some((id) => itemCatalog[id].damage);
    return `${html}<h3>Gear</h3><p class="note">${escapeHtml(list.join(", ")) || "Nothing bought yet."} ${starterLeft(draft)} gold in your purse.${armed ? "" : " <b>You haven't bought a weapon.</b>"}</p>`;
  };

  const baseOpen = openCreator;
  openCreator = function openCreatorWithPurse(options = {}) {
    baseOpen(options);
    if (!creator.edit) creator.draft.gear ||= {};
  };

  // The figure beside the choices wears what's in the basket.
  const baseLook = lookFromRecord;
  lookFromRecord = function lookFromBasket(record) {
    if (!record.gear || creator?.edit) return creator?.edit ? dressInGear(heroLookBase(record)) : baseLook(record);
    const kept = { inventory: player.inventory, equipment: player.equipment, gear: player.gear };
    try {
      outfitFrom(record);
      player.gear = freshGear();
      return dressInGear(heroLookBase(record));
    } finally {
      Object.assign(player, kept);
    }
  };
}
