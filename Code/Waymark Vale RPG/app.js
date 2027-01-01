const canvas = document.getElementById("game");
let ctx = canvas.getContext("2d", { alpha: false });

const TILE = 40;
const GRID_FEET = 5;
const CHUNK_TILES = 24;
const CHUNK_SIZE = TILE * CHUNK_TILES;
const PLAYER_RADIUS = 15;
const LOAD_RADIUS = 2;
const STEP_DURATION = 0.16;
const MIN_VIEW_TILES_HIGH = 3;
const MAX_VIEW_TILES_HIGH = 100;

const directionVectors = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const movementKeys = {
  w: "up",
  arrowup: "up",
  s: "down",
  arrowdown: "down",
  a: "left",
  arrowleft: "left",
  d: "right",
  arrowright: "right",
};

const terrainColors = {
  grass: "#314f34",
  grass2: "#3e5e3d",
  meadow: "#4d7342",
  path: "#a78355",
  plaza: "#9a8865",
  bridgeH: "#8f643f",
  bridgeV: "#8f643f",
  dirt: "#7c6848",
  field: "#8c8a45",
  yard: "#86704d",
  garden: "#5c7d4d",
  orchard: "#61784a",
  pine: "#244031",
  marsh: "#486b58",
  grave: "#6d745d",
  sand: "#d1bb70",
  scree: "#7c776f",
  shallow: "#4d88a1",
  water: "#2d6f86",
  tree: "#24492e",
  stone: "#71706a",
  flower: "#c8a2a5",
};

const buildingPalettes = [
  { wall: "#986f4b", roof: "#5d3d38", trim: "#d9c7a1" },
  { wall: "#b18758", roof: "#47605b", trim: "#f1dfb8" },
  { wall: "#8f7c57", roof: "#704d41", trim: "#e5d1a8" },
  { wall: "#9f8e67", roof: "#4d5940", trim: "#ead8b4" },
];

const equipmentSlots = [
  ["weapon", "Main Hand"],
  ["ranged", "Ranged"],
  ["armor", "Armor"],
  ["shield", "Shield"],
  ["trinket", "Trinket"],
];

const itemCatalog = {
  longsword: {
    id: "longsword",
    name: "Longsword",
    type: "weapon",
    slot: "weapon",
    style: "melee",
    category: "martial",
    ability: "str",
    damage: [1, 8, 0],
    weight: 3,
    value: 15,
    summary: "Reliable steel for close work.",
  },
  shortbow: {
    id: "shortbow",
    name: "Shortbow",
    type: "weapon",
    slot: "ranged",
    style: "ranged",
    category: "simple",
    ability: "dex",
    damage: [1, 6, 0],
    weight: 2,
    value: 14,
    summary: "Light draw, quick release.",
  },
  leather_armor: {
    id: "leather_armor",
    name: "Leather Armor",
    type: "armor",
    slot: "armor",
    armorType: "light",
    armorBase: 11,
    dexCap: 10,
    weight: 10,
    value: 10,
    summary: "Supple hide and stitched plates.",
  },
  wooden_shield: {
    id: "wooden_shield",
    name: "Wooden Shield",
    type: "shield",
    slot: "shield",
    acBonus: 2,
    weight: 6,
    value: 8,
    summary: "Good oak, iron-rimmed.",
  },
  traveler_cloak: {
    id: "traveler_cloak",
    name: "Traveler's Cloak",
    type: "trinket",
    slot: "trinket",
    skillBonus: { ability: "wis", amount: 1, tag: "perception" },
    weight: 1,
    value: 5,
    summary: "Keeps rain, dust, and eyes off you.",
  },
  healing_potion: {
    id: "healing_potion",
    name: "Healing Potion",
    type: "consumable",
    heal: [2, 4, 2],
    weight: 0.2,
    value: 8,
    summary: "Restores a little life in a hurry.",
  },
  iron_mace: {
    id: "iron_mace",
    name: "Iron Mace",
    type: "weapon",
    slot: "weapon",
    style: "melee",
    category: "simple",
    ability: "str",
    damage: [1, 6, 1],
    weight: 4,
    value: 12,
    summary: "Heavy-headed, honest, and brutal.",
  },
  chain_shirt: {
    id: "chain_shirt",
    name: "Chain Shirt",
    type: "armor",
    slot: "armor",
    armorType: "medium",
    armorBase: 13,
    dexCap: 2,
    weight: 20,
    value: 50,
    summary: "Riveted rings over quilted cloth.",
  },
  guard_lantern: {
    id: "guard_lantern",
    name: "Guard Lantern",
    type: "trinket",
    slot: "trinket",
    skillBonus: { ability: "int", amount: 1, tag: "investigation" },
    weight: 1,
    value: 11,
    summary: "A hooded lamp etched with old watch marks.",
  },
  greataxe: { id: "greataxe", name: "Greataxe", type: "weapon", slot: "weapon", style: "melee", category: "martial", heavy: true, ability: "str", damage: [1, 12, 0], weight: 7, value: 30, summary: "Two-handed and terrifying. Heavy." },
  handaxe: { id: "handaxe", name: "Handaxe", type: "weapon", slot: "ranged", style: "melee", category: "simple", thrown: true, ability: "str", damage: [1, 6, 0], weight: 2, value: 5, summary: "Balanced for chopping or throwing." },
  rapier: { id: "rapier", name: "Rapier", type: "weapon", slot: "weapon", style: "melee", category: "martial", finesse: true, ability: "dex", damage: [1, 8, 0], weight: 2, value: 25, summary: "A duelist's blade. Finesse." },
  shortsword: { id: "shortsword", name: "Shortsword", type: "weapon", slot: "weapon", style: "melee", category: "martial", finesse: true, ability: "dex", damage: [1, 6, 0], weight: 2, value: 10, summary: "Quick and close. Finesse." },
  scimitar: { id: "scimitar", name: "Scimitar", type: "weapon", slot: "weapon", style: "melee", category: "martial", finesse: true, ability: "dex", damage: [1, 6, 0], weight: 3, value: 25, summary: "A curved, slashing blade. Finesse." },
  dagger: { id: "dagger", name: "Dagger", type: "weapon", slot: "weapon", style: "melee", category: "simple", finesse: true, thrown: true, ability: "dex", damage: [1, 4, 0], weight: 1, value: 2, summary: "Small enough to hide or throw. Finesse." },
  quarterstaff: { id: "quarterstaff", name: "Quarterstaff", type: "weapon", slot: "weapon", style: "melee", category: "simple", ability: "str", damage: [1, 6, 0], weight: 4, value: 1, summary: "Plain, sturdy and honest." },
  light_crossbow: { id: "light_crossbow", name: "Light Crossbow", type: "weapon", slot: "ranged", style: "ranged", category: "simple", ability: "dex", damage: [1, 8, 0], weight: 5, value: 25, summary: "Point, release, reload." },
  longbow: { id: "longbow", name: "Longbow", type: "weapon", slot: "ranged", style: "ranged", category: "martial", heavy: true, ability: "dex", damage: [1, 8, 0], weight: 2, value: 50, summary: "Tall and powerful. Heavy." },
  chain_mail: { id: "chain_mail", name: "Chain Mail", type: "armor", slot: "armor", armorType: "heavy", armorBase: 16, dexCap: 0, strReq: 13, stealthDis: true, weight: 55, value: 75, summary: "Interlocking rings, loud and heavy." },
};

const firstNames = [
  "Alden", "Bryn", "Calder", "Dessa", "Elian", "Fenn", "Garrick", "Hale",
  "Iona", "Jessa", "Kael", "Liora", "Merrin", "Nola", "Orin", "Petra",
  "Quill", "Rowan", "Sable", "Tamsin", "Ulric", "Vera", "Wyn", "Ysra"
];

const surnames = [
  "Ashwell", "Brindle", "Cask", "Dunlow", "Emberlane", "Fallow", "Greyford",
  "Hearth", "Irongate", "Juniper", "Kettle", "Lark", "Moss", "Nettle",
  "Oatbank", "Pike", "Quarry", "Reed", "Stonecup", "Thatch", "Underhill",
  "Vale", "Wick", "Yarrow"
];

const roles = [
  "Miller", "Smith", "Herbalist", "Teamster", "Innkeeper", "Scribe",
  "Goatherd", "Watch Captain", "Peddler", "Carpenter", "Scout", "Baker",
  "Farmer", "Stablehand", "Guard", "Brewer", "Shepherd", "Potter",
  "Priest", "Hunter", "Cooper", "Merchant", "Tanner", "Fletcher", "Woodcutter"
];

const moods = ["Guarded", "Warm", "Worried", "Shrewd", "Curious", "Tired"];

const secrets = [
  "keeps seeing candlelight in the abandoned granary",
  "owes coin to a masked lender from the north road",
  "found a brass key in the old well",
  "heard drums under the hill after midnight",
  "is hiding a map stitched into a flour sack",
  "believes the shrine bell rings when nobody is near it",
];

const hooks = [
  "missing sheep near the west copse",
  "strange tracks around the millrace",
  "a locked cellar beneath the market store",
  "a fever spreading from the river huts",
  "smoke rising from the quarry road",
  "a courier overdue from Thornbridge",
];

const mbtiWeights = [
  ["ISFJ", 13.8], ["ESFJ", 12.3], ["ISTJ", 11.6], ["ISFP", 8.8],
  ["ESTJ", 8.7], ["ESFP", 8.5], ["ENFP", 8.1], ["ISTP", 5.4],
  ["INFP", 4.4], ["ESTP", 4.3], ["INTP", 3.3], ["ENTP", 3.2],
  ["ENFJ", 2.5], ["INTJ", 2.1], ["ENTJ", 1.8], ["INFJ", 1.5],
];

const ancestryWeights = {
  village: [
    ["Human", 46], ["Halfling", 18], ["Dwarf", 13], ["Elf", 9],
    ["Gnome", 7], ["Tiefling", 4], ["Half-Orc", 3], ["Half-Elf", 5], ["Dragonborn", 3], ["Goliath", 2],
  ],
  fields: [
    ["Halfling", 36], ["Human", 34], ["Dwarf", 9], ["Elf", 8],
    ["Gnome", 7], ["Tiefling", 3], ["Half-Orc", 3], ["Half-Elf", 5], ["Dragonborn", 3], ["Goliath", 2],
  ],
  woods: [
    ["Elf", 42], ["Human", 24], ["Halfling", 11], ["Gnome", 9],
    ["Dwarf", 6], ["Tiefling", 5], ["Half-Orc", 3], ["Half-Elf", 5], ["Dragonborn", 3], ["Goliath", 2],
  ],
  mountains: [
    ["Dwarf", 58], ["Human", 19], ["Gnome", 8], ["Half-Orc", 7], ["Half-Elf", 5], ["Dragonborn", 3], ["Goliath", 2],
    ["Elf", 4], ["Halfling", 2], ["Tiefling", 2],
  ],
  river: [
    ["Human", 38], ["Halfling", 18], ["Elf", 15], ["Dwarf", 10],
    ["Gnome", 8], ["Tiefling", 7], ["Half-Orc", 4], ["Half-Elf", 5], ["Dragonborn", 3], ["Goliath", 2],
  ],
  road: [
    ["Human", 42], ["Halfling", 15], ["Dwarf", 13], ["Elf", 11],
    ["Tiefling", 8], ["Gnome", 6], ["Half-Orc", 5], ["Half-Elf", 5], ["Dragonborn", 3], ["Goliath", 2],
  ],
};

const genderWeights = {
  village: [["Woman", 49], ["Man", 48], ["Nonbinary", 3]],
  fields: [["Woman", 51], ["Man", 46], ["Nonbinary", 3]],
  woods: [["Woman", 47], ["Man", 45], ["Nonbinary", 8]],
  mountains: [["Man", 52], ["Woman", 45], ["Nonbinary", 3]],
  river: [["Woman", 48], ["Man", 47], ["Nonbinary", 5]],
  road: [["Man", 49], ["Woman", 47], ["Nonbinary", 4]],
};

const ancestryVisuals = {
  Human: { skin: "#d7a878", hair: "#3a2a24", body: "#6f4e72", accent: "#d8c395", height: 1, width: 1 },
  Halfling: { skin: "#c99162", hair: "#5b3928", body: "#8f7046", accent: "#e2b761", height: 0.76, width: 0.88 },
  Dwarf: { skin: "#bf815b", hair: "#7a4d30", body: "#5e6674", accent: "#c9a25f", height: 0.82, width: 1.2 },
  Elf: { skin: "#dfbe93", hair: "#e8dfbd", body: "#4d7f71", accent: "#b7d6a2", height: 1.12, width: 0.86 },
  Gnome: { skin: "#d9a871", hair: "#b5543d", body: "#526da1", accent: "#d9c44e", height: 0.68, width: 0.78 },
  Tiefling: { skin: "#9b4b66", hair: "#1f2026", body: "#553a76", accent: "#d5896f", height: 1.02, width: 0.96 },
  "Half-Orc": { skin: "#78915f", hair: "#20251e", body: "#7a5d3d", accent: "#d3d0b3", height: 1.08, width: 1.14 },
  "Half-Elf": { skin: "#d9b088", hair: "#6a4a30", body: "#5f6f7a", accent: "#c8cf9a", height: 1.04, width: 0.94 },
  Dragonborn: { skin: "#a8623d", hair: "#7f4a2f", body: "#6b3d3a", accent: "#d9b35f", height: 1.12, width: 1.12 },
  Goliath: { skin: "#a3a39b", hair: "#2a2a2c", body: "#5a5f52", accent: "#c9c4a8", height: 1.3, width: 1.24 },
};

const genderVisuals = {
  Woman: { waist: 0.84, hair: 1.08, sash: "#d08b96" },
  Man: { waist: 1.06, hair: 0.82, sash: "#7ea2c8" },
  Nonbinary: { waist: 0.94, hair: 0.95, sash: "#d6c36f" },
};

const animalTypes = {
  chicken: { body: "#d9caa1", accent: "#c55343", size: 0.55 },
  cat: { body: "#4d4a46", accent: "#d8c395", size: 0.5 },
  dog: { body: "#8f6b45", accent: "#2b2420", size: 0.72 },
  sheep: { body: "#eee5d0", accent: "#3f342c", size: 0.86 },
  goat: { body: "#b8aa8d", accent: "#4a4137", size: 0.78 },
  cow: { body: "#e6dfcf", accent: "#3b2b23", size: 1.18, long: 1.55 },
  horse: { body: "#8a5d3d", accent: "#2d211b", size: 1.12, long: 1.72 },
  pig: { body: "#d69a91", accent: "#8e4d56", size: 0.82, long: 1.18 },
  deer: { body: "#9a6b44", accent: "#f0dfb9", size: 0.92 },
  raven: { body: "#202329", accent: "#6f7380", size: 0.48 },
};

const animalWeights = {
  village: [["chicken", 26], ["cat", 18], ["dog", 16], ["sheep", 14], ["goat", 10], ["pig", 8], ["cow", 5], ["horse", 3]],
  fields: [["sheep", 28], ["goat", 18], ["cow", 15], ["horse", 11], ["chicken", 10], ["dog", 8], ["deer", 6], ["raven", 4]],
  woods: [["deer", 42], ["raven", 24], ["goat", 12], ["cat", 8], ["dog", 8], ["sheep", 6]],
  mountains: [["goat", 44], ["raven", 24], ["deer", 15], ["dog", 8], ["sheep", 5], ["horse", 4]],
  river: [["raven", 24], ["dog", 16], ["cat", 12], ["sheep", 12], ["goat", 10], ["cow", 8], ["horse", 6], ["deer", 12]],
  road: [["dog", 22], ["raven", 18], ["goat", 15], ["cat", 12], ["horse", 11], ["cow", 8], ["chicken", 8], ["deer", 6]],
};

const questTemplates = [
  { id: "lost_lambs", title: "Lost Lambs by the Fence", area: "fields", objective: "lost lambs", minigame: "timing", reward: 7, xp: 10, text: "Round up the lambs before they scatter into the west barley." },
  { id: "well_runes", title: "Runes in the Old Well", area: "village", objective: "well runes", minigame: "memory", reward: 8, xp: 12, text: "Copy the sequence carved below the well lip." },
  { id: "herb_basket", title: "Moonmint for the Healer", area: "woods", objective: "moonmint patch", minigame: "search", reward: 9, xp: 12, text: "Find clean moonmint without pulling nettles with it." },
  { id: "bridge_planks", title: "Loose Planks on Riverward Bridge", area: "river", objective: "broken bridge", minigame: "timing", reward: 10, xp: 14, text: "Set the planks while the river spray keeps shifting them." },
  { id: "goat_bell", title: "The Bell Goat", area: "mountains", objective: "bell goat", minigame: "barter", reward: 8, xp: 11, text: "Coax a stubborn goat down from the crags." },
  { id: "market_ledger", title: "The Market Ledger", area: "village", objective: "market ledger", minigame: "memory", reward: 6, xp: 9, text: "Rebuild the order of missing ledger marks." },
  { id: "mushroom_ring", title: "Mushrooms Under Blue Pines", area: "woods", objective: "mushroom ring", minigame: "search", reward: 9, xp: 13, text: "Pick the safe caps from a strange ring." },
  { id: "cart_axle", title: "Axle on the East Road", area: "road", objective: "stuck cart", minigame: "timing", reward: 11, xp: 12, text: "Brace the cart while the teamster resets the axle." },
  { id: "shrine_bell", title: "The Shrine Bell Rings Alone", area: "village", objective: "shrine bell", minigame: "memory", reward: 8, xp: 13, text: "Match the bell pattern before the echo fades." },
  { id: "river_eel", title: "Eel in the Millrace", area: "river", objective: "millrace eel", minigame: "timing", reward: 9, xp: 12, text: "Snare the eel when it flashes under the boards." },
  { id: "smoke_quarry", title: "Smoke at the Quarry Road", area: "mountains", objective: "smoke marker", minigame: "search", reward: 12, xp: 15, text: "Find the source of the smoke before dusk." },
  { id: "sly_peddler", title: "A Peddler's Odd Prices", area: "road", objective: "peddler camp", minigame: "barter", reward: 10, xp: 12, text: "Talk down a suspicious price without starting a scene." },
  { id: "courier_cache", title: "Courier Cache", area: "road", objective: "hidden cache", minigame: null, reward: 7, xp: 8, text: "Fetch a sealed pouch from a cairn near the road." },
  { id: "field_scarecrow", title: "Scarecrow Watch", area: "fields", objective: "tilted scarecrow", minigame: null, reward: 6, xp: 7, text: "Check the scarecrow that keeps turning toward town." },
  { id: "quiet_grave", title: "A Name on the Grave Marker", area: "woods", objective: "old grave", minigame: null, reward: 5, xp: 8, text: "Read the marker and bring the name back intact." },
];

const testQuestTemplates = [
  { id: "test_str_millstone", title: "STR: Lift the Millstone", area: "village", objective: "fallen millstone", minigame: "mash", ability: "STR", reward: 5, xp: 8, text: "Hammer the button to heave the millstone back into place." },
  { id: "test_dex_eel", title: "DEX: Snare the Eel", area: "river", objective: "flashing eel", minigame: "timing", ability: "DEX", reward: 5, xp: 8, text: "Stop the marker inside the green zone three times." },
  { id: "test_con_crates", title: "CON: Stack the Crates", area: "village", objective: "crate stack", minigame: "stack", ability: "CON", reward: 5, xp: 8, text: "Drop moving crates into a stable tower." },
  { id: "test_int_ledger", title: "INT: Balance the Ledger", area: "village", objective: "ledger slate", minigame: "math", ability: "INT", reward: 5, xp: 8, text: "Solve the arithmetic before Mara loses patience." },
  { id: "test_wis_riddle", title: "WIS: Riddle at the Shrine", area: "woods", objective: "riddle stone", minigame: "riddle", ability: "WIS", reward: 5, xp: 8, text: "Choose the answer that listens past the words." },
  { id: "test_cha_toast", title: "CHA: Rallying Toast", area: "road", objective: "nervous traveler", minigame: "typing", ability: "CHA", difficulty: 2, reward: 5, xp: 8, text: "Type the toast cleanly and quickly to win the room." },
];

const riddleBank = [
  { q: "I speak without a mouth and answer without ears. What am I?", a: "Echo", options: ["Echo", "Lantern", "River", "Shadow"] },
  { q: "The more you take from me, the larger I become.", a: "Hole", options: ["Debt", "Hole", "Fire", "Road"] },
  { q: "I follow every traveler, but vanish in full darkness.", a: "Shadow", options: ["Shadow", "Name", "Boot", "Coin"] },
];

const typingPhrases = [
  "steady hearts make steady hands",
  "the road is long but we are longer",
  "good courage keeps the lantern lit",
];

const xpThresholds = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000, 355000];
const ASI_LEVELS = [4, 8, 12, 16, 19];
// Fighters and rogues improve more often than anyone else.
const asiLevelsFor = (classId) => [...ASI_LEVELS, ...({ fighter: [6, 14], rogue: [10] }[classId] || [])].sort((a, b) => a - b);

const roleServices = {
  Tavernkeep: ["Quests", "Rooms", "Rumors"],
  Innkeeper: ["Quests", "Rooms", "Rumors"],
  Baker: ["Food", "Rumors"],
  Brewer: ["Food", "Rumors"],
  Herbalist: ["Tonics", "Healing", "Training"],
  "Hedge Healer": ["Tonics", "Healing", "Training"],
  Smith: ["Gear", "Training"],
  Carpenter: ["Supplies", "Training"],
  Guard: ["Rumors", "Training"],
  "Watch Captain": ["Rumors", "Training"],
  Scout: ["Rumors", "Training"],
  Hunter: ["Supplies", "Training"],
  Merchant: ["Trade", "Supplies"],
  Peddler: ["Trade", "Supplies"],
  Stablehand: ["Travel", "Rumors"],
  Miller: ["Food", "Rumors"],
  Priest: ["Blessing", "Rumors"],
  Fletcher: ["Gear"],
  Tanner: ["Gear"],
  Woodcutter: ["Rumors"],
};

const professionProps = {
  Tavernkeep: "mug",
  Innkeeper: "mug",
  Baker: "basket",
  Brewer: "mug",
  Smith: "hammer",
  Carpenter: "hammer",
  Herbalist: "satchel",
  "Hedge Healer": "satchel",
  Guard: "spear",
  "Watch Captain": "spear",
  Scout: "bow",
  Hunter: "bow",
  Stablehand: "rope",
  Miller: "sack",
  Shepherd: "crook",
  Farmer: "sack",
  Priest: "lantern",
  Merchant: "ledger",
  Peddler: "ledger",
  Scribe: "ledger",
  Woodcutter: "axe",
  Fletcher: "bow",
  Tanner: "satchel",
};

const hostileProfiles = {
  woods: [
    { kind: "Wolf", hp: 9, ac: 13, attack: 4, damage: [1, 6, 2], xp: 35, intent: "Circle and snap." },
    { kind: "Bandit Scout", hp: 12, ac: 12, attack: 3, damage: [1, 8, 1], xp: 45, intent: "Look for an opening." },
  ],
  road: [
    { kind: "Bandit", hp: 11, ac: 12, attack: 3, damage: [1, 6, 2], xp: 40, intent: "Rush with a rough blade." },
    { kind: "Cutpurse", hp: 8, ac: 14, attack: 4, damage: [1, 4, 3], xp: 35, intent: "Feint and dart away." },
  ],
  mountains: [
    { kind: "Raider", hp: 14, ac: 13, attack: 4, damage: [1, 8, 2], xp: 55, intent: "Crash downhill hard." },
    { kind: "Stoneback Boar", hp: 16, ac: 12, attack: 4, damage: [2, 4, 2], xp: 60, intent: "Charge straight through." },
  ],
  river: [
    { kind: "River Knife", hp: 10, ac: 13, attack: 4, damage: [1, 6, 2], xp: 42, intent: "Strike from wet cover." },
    { kind: "Marsh Hound", hp: 9, ac: 13, attack: 4, damage: [1, 6, 1], xp: 38, intent: "Bark and lunge." },
  ],
  fields: [
    { kind: "Wild Dog", hp: 8, ac: 12, attack: 3, damage: [1, 6, 1], xp: 30, intent: "Worry the flanks." },
    { kind: "Poacher", hp: 10, ac: 12, attack: 3, damage: [1, 8, 1], xp: 40, intent: "Loose an arrow then run." },
  ],
};

const dungeonEnemyProfiles = [
  { kind: "Goblin Delver", hp: 18, ac: 13, attack: 4, damage: [1, 6, 2], xp: 85, intent: "Slides in and cuts at the gaps." },
  { kind: "Skeleton Sentry", hp: 20, ac: 14, attack: 4, damage: [1, 8, 1], xp: 95, intent: "Holds the choke and batters forward." },
  { kind: "Barrow Bandit", hp: 16, ac: 13, attack: 5, damage: [1, 6, 3], xp: 90, intent: "Tests your guard with quick feints." },
];


const biomePresets = [
  { category: "fields", variant: "meadow", names: ["Amber Reach", "Longgrass", "Clover Plain", "Sunmeadow"] },
  { category: "fields", variant: "orchard", names: ["Apple March", "Cider Fold", "Pearbank", "Orchard Rise"] },
  { category: "fields", variant: "heath", names: ["Heather Step", "Bramble Flat", "Red Heath", "Thorn Heath"] },
  { category: "woods", variant: "broadwood", names: ["Blueleaf Wood", "Ashen Copse", "Hollow Bough", "Blackbriar Wood"] },
  { category: "woods", variant: "pinewood", names: ["Needle March", "Cold Pine", "Green Spire", "Moss Pine"] },
  { category: "mountains", variant: "highland", names: ["Slate Rise", "Grey Shelf", "Windbreak Heights", "Stone Crown"] },
  { category: "mountains", variant: "crags", names: ["Broken Teeth", "Raven Crags", "Iron Step", "Old Quarry Rim"] },
  { category: "river", variant: "fen", names: ["Reedfen", "Mirebank", "Stillwater Fen", "Glass Reed"] },
];

const villageBuildingTemplates = [
  { id: "tavern", kind: "Tavern", label: "Hearth & Harrow", x: 6, y: -14, w: 5, h: 3, workforce: ["Tavernkeep"], occupants: 4, district: "North Row", doorSide: "south", pathTo: { x: 8, y: -10 } },
  { id: "forge", kind: "Forge", label: "Forge", x: 15, y: -15, w: 4, h: 4, workforce: ["Smith"], occupants: 2, district: "North Row", doorSide: "south", pathTo: { x: 17, y: -10 } },
  { id: "shrine", kind: "Shrine", label: "Shrine", x: -24, y: -18, w: 3, h: 4, workforce: ["Priest"], occupants: 1, district: "Bell Walk", doorSide: "east", pathTo: { x: -18, y: -15 }, plot: { x: -29, y: -22, w: 7, h: 5, terrain: "grave" } },
  { id: "healerHouse", kind: "Cottage", label: "Healer's Cottage", x: -8, y: -26, w: 3, h: 3, workforce: ["Herbalist"], occupants: 2, district: "North Verge", doorSide: "south", pathTo: { x: -6, y: -21 }, plot: { x: -12, y: -25, w: 5, h: 5, terrain: "garden" } },
  { id: "northCottage", kind: "Cottage", label: "Lantern House", x: 3, y: -26, w: 3, h: 3, workforce: ["Peddler"], occupants: 2, district: "North Verge", doorSide: "south", pathTo: { x: 5, y: -21 }, plot: { x: 0, y: -24, w: 4, h: 4, terrain: "yard" } },
  { id: "orchardHouse", kind: "Cottage", label: "Orchard House", x: 15, y: -26, w: 3, h: 3, workforce: ["Laborer"], occupants: 2, district: "Orchard Lane", doorSide: "south", pathTo: { x: 18, y: -21 }, plot: { x: 20, y: -26, w: 8, h: 7, terrain: "orchard" } },
  { id: "bakery", kind: "Bakery", label: "Bakery", x: -11, y: 12, w: 4, h: 3, workforce: ["Baker"], occupants: 2, district: "South Row", doorSide: "north", pathTo: { x: -9, y: 10 } },
  { id: "store", kind: "Store", label: "Store", x: 8, y: 12, w: 4, h: 3, workforce: ["Merchant"], occupants: 2, district: "South Row", doorSide: "north", pathTo: { x: 10, y: 10 } },
  { id: "stable", kind: "Stable", label: "Stable", x: 19, y: 12, w: 5, h: 3, workforce: ["Stablehand"], occupants: 2, district: "South Row", doorSide: "north", pathTo: { x: 21, y: 10 }, pen: { x: 26, y: 12, w: 6, h: 4 } },
  { id: "westFarm", kind: "Farmhouse", label: "West Fold Farm", x: -31, y: 12, w: 4, h: 3, workforce: ["Farmer"], occupants: 5, district: "West Fold", doorSide: "north", pathTo: { x: -29, y: 10 }, plot: { x: -35, y: 16, w: 13, h: 8, terrain: "field" } },
  { id: "southCottage", kind: "Cottage", label: "South Cottage", x: -23, y: 18, w: 3, h: 3, workforce: ["Shepherd"], occupants: 2, district: "West Fold", doorSide: "north", pathTo: { x: -21, y: 16 }, pen: { x: -29, y: 18, w: 5, h: 4 } },
  { id: "eastCottage", kind: "Cottage", label: "East Cottage", x: 19, y: 20, w: 3, h: 3, workforce: ["Carpenter"], occupants: 3, district: "East Spur", doorSide: "west", pathTo: { x: 17, y: 21 }, plot: { x: 23, y: 20, w: 7, h: 5, terrain: "garden" } },
];

const tavernSize = { w: 16, h: 12 };
// The room you're standing in, when it isn't an inn. The size above follows it.
let room = null;
const roomDoor = () => ({ x: (tavernSize.w / 2 + 0.5) * TILE, y: (tavernSize.h - 1.5) * TILE });
const roomPeople = () => (room ? tavernPatrons : [tavernkeeper, ...tavernPatrons]);
const tavernkeeper = {
  id: "tavernkeep",
  name: "Mara Hearth",
  role: "Tavernkeep",
  mood: "Busy",
  ancestry: "Human",
  gender: "Woman",
  personality: "ESFJ",
  x: 8.5 * TILE,
  y: 3.5 * TILE,
  speech: "",
  speechTimer: 0,
  lineIndex: 0,
  trust: 1,
  homeName: "Hearth & Harrow",
  workName: "Quest Board",
  district: "Market",
  serviceTags: ["Quests", "Rooms", "Rumors"],
  goods: buildTradeInventory("Tavernkeep", mulberry32(hashString("mara-goods"))),
  appearance: makeAppearance(mulberry32(hashString("mara-look")), "Human", "Woman", "Tavernkeep"),
};

const player = {
  name: "Mira Thorn",
  className: "Fighter",
  level: 1,
  hp: 12,
  maxHp: 12,
  ac: 14,
  gold: 18,
  xp: 0,
  speed: 30,
  proficiencyBonus: 2,
  potions: 2,
  reputation: 0,
  tempAc: 0,
  tempHp: 0,
  exhaustion: 0,
  statuses: [],
  activeSpells: [],
  concentration: null,
  magic: null,
  minutesElapsed: 0,
  inventory: [],
  equipment: {
    weapon: null,
    ranged: null,
    armor: null,
    shield: null,
    trinket: null,
  },
  stats: {
    str: 10,
    dex: 15,
    con: 13,
    int: 12,
    wis: 14,
    cha: 11,
  },
  x: TILE / 2,
  y: TILE / 2,
  fromX: TILE / 2,
  fromY: TILE / 2,
  targetX: TILE / 2,
  targetY: TILE / 2,
  moveProgress: 0,
  moving: false,
  facing: "down",
  walkClock: 0,
};

const keys = new Set();
const chunks = new Map();
const chunkTerrain = new Map();
const chunkQueue = [];
let chunkViewSignature = "";
const visibleChunkKeys = new Set();
let activeNpc = null;
let nearestNpc = null;
let lastTime = performance.now();
let currentChunkId = "";
let promptTimer = 0;
let worldSeed = Math.floor(Math.random() * 1000000);
let queuedDirection = null;
let gameMode = "world";
let worldReturnPosition = { x: TILE / 2, y: TILE / 2 };
let worldClock = 8 * 60;
let worldModel = null;
let tavernPatrons = [];
let availableQuests = [];
let activeQuests = [];
let completedQuestIds = new Set();
let questIdCounter = 0;
let currentObjective = null;
let minigame = null;
let nearbyThreat = null;
let combatState = null;
let diceOverlay = null;
const diceQueue = [];
const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
let freeCheckIndex = 0;
let cameraZoom = 1;
let targetZoom = 1;
const cameraFollow = { x: TILE / 2, y: TILE / 2 };
let questTrackerDirty = true;
let lastQuestTrackerTile = "";
let inventoryVisible = false;
let itemUidCounter = 1;
let dungeonSite = null;
let dungeonState = null;
let worldMovementTick = 0;

const ui = {
  healthGhost: document.getElementById("healthGhost"),
  xpFill: document.getElementById("xpFill"),
  diceFace: document.getElementById("diceFace"),
  heroName: document.getElementById("heroName"),
  heroClass: document.getElementById("heroClass"),
  heroLevel: document.getElementById("heroLevel"),
  proficiencyBonus: document.getElementById("proficiencyBonus"),
  heroSpeed: document.getElementById("heroSpeed"),
  hpNow: document.getElementById("hpNow"),
  hpMax: document.getElementById("hpMax"),
  healthFill: document.getElementById("healthFill"),
  armorClass: document.getElementById("armorClass"),
  gold: document.getElementById("gold"),
  xp: document.getElementById("xp"),
  xpNext: document.getElementById("xpNext"),
  regionName: document.getElementById("regionName"),
  areaName: document.getElementById("areaName"),
  timeOfDay: document.getElementById("timeOfDay"),
  localThreat: document.getElementById("localThreat"),
  kitBackdrop: document.getElementById("kitBackdrop"),
  kitPanel: document.getElementById("kitPanel"),
  equipmentGrid: document.getElementById("equipmentGrid"),
  inventoryList: document.getElementById("inventoryList"),
  carryWeight: document.getElementById("carryWeight"),
  carryValue: document.getElementById("carryValue"),
  potionCount: document.getElementById("potionCount"),
  inventoryToggleButton: document.getElementById("inventoryToggleButton"),
  toggleKitButton: document.getElementById("toggleKitButton"),
  settlementName: document.getElementById("settlementName"),
  settlementMood: document.getElementById("settlementMood"),
  populationCount: document.getElementById("populationCount"),
  homeCount: document.getElementById("homeCount"),
  worksiteCount: document.getElementById("worksiteCount"),
  prosperityScore: document.getElementById("prosperityScore"),
  serviceList: document.getElementById("serviceList"),
  nearbyList: document.getElementById("nearbyList"),
  eventLog: document.getElementById("eventLog"),
  prompt: document.getElementById("prompt"),
  npcPanel: document.getElementById("npcPanel"),
  npcRole: document.getElementById("npcRole"),
  npcName: document.getElementById("npcName"),
  npcText: document.getElementById("npcText"),
  npcAncestry: document.getElementById("npcAncestry"),
  npcGender: document.getElementById("npcGender"),
  npcMood: document.getElementById("npcMood"),
  npcHome: document.getElementById("npcHome"),
  npcWork: document.getElementById("npcWork"),
  npcServicePanel: document.getElementById("npcServicePanel"),
  questPanel: document.getElementById("questPanel"),
  questIntro: document.getElementById("questIntro"),
  questList: document.getElementById("questList"),
  questTracker: document.getElementById("questTracker"),
  minigamePanel: document.getElementById("minigamePanel"),
  minigameType: document.getElementById("minigameType"),
  minigameTitle: document.getElementById("minigameTitle"),
  minigameText: document.getElementById("minigameText"),
  minigameStage: document.getElementById("minigameStage"),
  statStr: document.getElementById("statStr"),
  statDex: document.getElementById("statDex"),
  statCon: document.getElementById("statCon"),
  statInt: document.getElementById("statInt"),
  statWis: document.getElementById("statWis"),
  statCha: document.getElementById("statCha"),
  modStr: document.getElementById("modStr"),
  modDex: document.getElementById("modDex"),
  modCon: document.getElementById("modCon"),
  modInt: document.getElementById("modInt"),
  modWis: document.getElementById("modWis"),
  modCha: document.getElementById("modCha"),
  dicePanel: document.getElementById("dicePanel"),
  diceReason: document.getElementById("diceReason"),
  diceOutcome: document.getElementById("diceOutcome"),
  diceBreakdown: document.getElementById("diceBreakdown"),
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function smoothStep(value, min, max) {
  if (max === min) return value >= max ? 1 : 0;
  const t = clamp((value - min) / (max - min), 0, 1);
  return t * t * (3 - 2 * t);
}

function minZoom() {
  return window.innerHeight / (TILE * MAX_VIEW_TILES_HIGH);
}

function maxZoom() {
  return window.innerHeight / (TILE * MIN_VIEW_TILES_HIGH);
}

function clampZoom() {
  cameraZoom = clamp(cameraZoom, minZoom(), maxZoom());
  targetZoom = clamp(targetZoom, minZoom(), maxZoom());
}

function updateCameraMotion(delta) {
  const zoomGap = targetZoom - cameraZoom;
  if (Math.abs(zoomGap) > 0.0005) {
    cameraZoom += zoomGap * (1 - Math.exp(-delta * 14));
  } else {
    cameraZoom = targetZoom;
  }
  const focus = (typeof combatCameraTarget === "function" && combatCameraTarget()) || player;
  const follow = 1 - Math.exp(-delta * (combatState ? 6 : 11));
  cameraFollow.x += (focus.x - cameraFollow.x) * follow;
  cameraFollow.y += (focus.y - cameraFollow.y) * follow;
  cameraFreedom += ((combatState ? 1 : 0) - cameraFreedom) * (1 - Math.exp(-delta * 5));
}

function snapCamera() {
  cameraFollow.x = player.x;
  cameraFollow.y = player.y;
  cameraFreedom = 0;
}

function visibleWidth() {
  return window.innerWidth / cameraZoom;
}

function visibleHeight() {
  return window.innerHeight / cameraZoom;
}

function setZoom(nextZoom) {
  targetZoom = nextZoom;
  if (combatState) combatState.userZoom = true;
  clampZoom();
  showPrompt(`Zoom: ${Math.round(window.innerHeight / targetZoom / TILE)} tiles high`);
}

function zoomBy(factor) {
  setZoom(targetZoom * factor);
}

function terrainDetailLevel() {
  const tilesHigh = visibleHeight() / TILE;
  if (tilesHigh > 58) return 0;
  if (tilesHigh > 30) return 1;
  return 2;
}

function actorDetailLevel() {
  const tilesHigh = visibleHeight() / TILE;
  if (tilesHigh > 52) return 0;
  if (tilesHigh > 26) return 1;
  return 2;
}

function hashString(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed) {
  return function random() {
    let t = seed += 0x6d2b79f5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomChoice(random, list) {
  return list[Math.floor(random() * list.length)];
}

function weightedChoice(random, entries) {
  const total = entries.reduce((sum, entry) => sum + entry[1], 0);
  let roll = random() * total;
  for (const [value, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  return entries[entries.length - 1][0];
}

function createItem(id, overrides = {}) {
  const base = itemCatalog[id];
  if (!base) return null;
  return {
    ...base,
    uid: `item:${itemUidCounter++}`,
    ...overrides,
  };
}

function addItemToInventory(id, overrides = {}) {
  const item = createItem(id, overrides);
  if (!item) return null;
  player.inventory.push(item);
  return item;
}

function inventoryItemByUid(uid) {
  return player.inventory.find((item) => item.uid === uid) || null;
}

function removeInventoryItem(uid) {
  const index = player.inventory.findIndex((item) => item.uid === uid);
  if (index < 0) return null;
  return player.inventory.splice(index, 1)[0];
}

function getEquippedItem(slot) {
  const uid = player.equipment?.[slot];
  return uid ? inventoryItemByUid(uid) : null;
}

function countInventoryItems(id) {
  return player.inventory.filter((item) => item.id === id).length;
}

function totalCarryWeight() {
  return player.inventory.reduce((sum, item) => sum + (item.weight || 0), 0);
}

function totalInventoryValue() {
  return player.inventory.reduce((sum, item) => sum + (item.value || 0), 0);
}

function equippedSkillBonus(tag) {
  if (!player.equipment) return 0;
  let bonus = 0;
  for (const [slot] of equipmentSlots) {
    const item = getEquippedItem(slot);
    if (item?.skillBonus && item.skillBonus.tag === tag) bonus += item.skillBonus.amount;
  }
  return bonus;
}

function ensureStarterKit() {
  if (player.inventory.length === 0) grantClassKit();
}

function equipInventoryItem(uid) {
  const item = inventoryItemByUid(uid);
  if (!item || !item.slot) return;
  player.equipment[item.slot] = uid;
  syncPlayerDerived();
  updateHud();
  logEvent("Kit", `${item.name} equipped.`);
}

function unequipSlot(slot) {
  const item = getEquippedItem(slot);
  if (!item) return;
  player.equipment[slot] = null;
  syncPlayerDerived();
  updateHud();
  logEvent("Kit", `${item.name} stowed.`);
}

function useInventoryItem(uid, options = {}) {
  const item = inventoryItemByUid(uid);
  if (!item) return;
  if (item.type === "consumable" && item.heal) {
    const heal = rollDamage(item.heal[0], item.heal[1], item.heal[2], item.name);
    player.hp = clamp(player.hp + heal, 1, player.maxHp);
    removeInventoryItem(uid);
    player.potions = countInventoryItems("healing_potion");
    if (!options.silent) logEvent("Item", `${item.name} restores ${heal} HP.`);
    updateHud();
  } else if (item.type === "consumable" && item.xp) {
    removeInventoryItem(uid);
    logEvent("Study", `You read the ${item.name}.`);
    gainXp(item.xp, item.name);
    updateHud();
  }
}

function toggleInventoryPanel(force) {
  inventoryVisible = force === undefined ? !inventoryVisible : !!force;
  if (inventoryVisible) {
    closeNpc();
    closeQuestPanel();
    closeMinigame();
  }
  ui.kitPanel.classList.toggle("hidden", !inventoryVisible);
  ui.kitBackdrop.classList.toggle("hidden", !inventoryVisible);
  if (inventoryVisible) renderKitPanel();
}

function equippedWeapon(style) {
  return getEquippedItem(style === "ranged" ? "ranged" : "weapon");
}

function snapToTile(value) {
  return Math.round(value / TILE) * TILE;
}

function snapToTileCenter(value) {
  return Math.floor(value / TILE) * TILE + TILE / 2;
}

function chunkKey(cx, cy) {
  return `${cx},${cy}`;
}

function worldToChunk(value) {
  return Math.floor(value / CHUNK_SIZE);
}

function rectsIntersect(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}



function mod(score) {
  const value = Math.floor((score - 10) / 2);
  return value >= 0 ? `+${value}` : `${value}`;
}

function numericMod(score) {
  return Math.floor((score - 10) / 2);
}

function proficiencyForLevel(level) {
  if (level >= 17) return 6;
  if (level >= 13) return 5;
  if (level >= 9) return 4;
  if (level >= 5) return 3;
  return 2;
}

function nextLevelXp(level) {
  return xpThresholds[Math.min(level, xpThresholds.length - 1)] || xpThresholds[xpThresholds.length - 1];
}

function gainXp(amount, label = "Progress") {
  player.xp += amount;
  levelUpIfNeeded();
  updateHud();
  logEvent("XP", `${label}: +${amount} XP.`);
}

function levelUpIfNeeded() {
  let leveled = false;
  while (player.level < xpThresholds.length - 1 && player.xp >= nextLevelXp(player.level)) {
    player.level += 1;
    player.proficiencyBonus = proficiencyForLevel(player.level);
    const before = player.maxHp;
    player.maxHp = maxHitPointsFor(player.record, player.level, player.stats);
    player.hp = player.maxHp;
    player.hitDiceLeft = player.level;
    player.res = freshResources(player.record, player.level);
    if (player.magic) player.magic.prepLocked = false;
    if (asiLevelsFor(player.classId).includes(player.level)) player.pendingAsi = (player.pendingAsi || 0) + 2;
    leveled = true;
    logEvent("Level", `Reached level ${player.level}. Max HP +${player.maxHp - before}, proficiency bonus now +${player.proficiencyBonus}.`);
    const asiNote = asiLevelsFor(player.classId).includes(player.level) ? " Raise your abilities, or choose a feat." : magicChoicesPending() ? " New spells to choose on your sheet." : "";
    showPrompt(`Level ${player.level}! You feel your skills deepen.${asiNote}`);
  }
  if (leveled) syncPlayerDerived();
}

function syncPlayerDerived() {
  player.proficiencyBonus = proficiencyForLevel(player.level);
  ensureStarterKit();
  const armor = getEquippedItem("armor");
  const shield = getEquippedItem("shield");
  const dexBonus = numericMod(player.stats.dex);
  const cls = classOf();
  let armorAc;
  if (armor) armorAc = armor.armorBase + Math.min(dexBonus, armor.dexCap ?? dexBonus);
  else if (player.classId === "barbarian") armorAc = 10 + dexBonus + numericMod(player.stats.con);
  else if (player.classId === "monk" && !shield) armorAc = 10 + dexBonus + numericMod(player.stats.wis);
  else if (cls.mageArmor || activeHeroMods().acBase) armorAc = Math.max(13, activeHeroMods().acBase || 0) + dexBonus;
  else armorAc = 10 + dexBonus;
  player.ac = armorAc + (shield?.acBonus || 0) + player.tempAc;
  // Speed: race first, then anything slowing the hero down.
  let speed = (subraceOf()?.speed || raceOf().speed) + (activeHeroMods().speedBonus || 0);
  if (armor?.strReq && player.stats.str < armor.strReq && !hasTrait("armorlessSpeed")) speed -= 10;
  if (totalCarryWeight() > carryCapacity()) speed -= 10;
  player.speed = Math.max(5, speed);
  player.potions = countInventoryItems("healing_potion");
}

function worldTimeLabel() {
  const hour = Math.floor(worldClock / 60) % 24;
  if (hour < 6) return "Before Dawn";
  if (hour < 10) return "Early Morning";
  if (hour < 13) return "Late Morning";
  if (hour < 17) return "Afternoon";
  if (hour < 20) return "Evening";
  return "Night";
}

// The clock runs on real time: one real second is one minute of the day, so a full
// day and night takes 24 real minutes. It holds still in fights and menus.
const CLOCK_MINUTES_PER_SECOND = 1;
let clockLabelTimer = 0;

function tickWorldClock(delta) {
  if (combatState || characterUiOpen || worldMapOpen || lootState || inventoryVisible) return;
  if (typeof devConsole !== "undefined" && devConsole.open) return;
  advanceWorldTime(delta * CLOCK_MINUTES_PER_SECOND);
  clockLabelTimer -= delta;
  if (clockLabelTimer <= 0) {
    clockLabelTimer = 1;
    const label = worldTimeLabel();
    if (ui.timeOfDay.textContent !== label) ui.timeOfDay.textContent = label;
  }
}

function advanceWorldTime(minutes) {
  worldClock = (worldClock + minutes) % (24 * 60);
  tickWorldMagic(minutes);
}

// ---------------------------------------------------------------- What the dice look like

// Each die drawn as the solid it is: [points, light] per face, brightest last. `at` is where the number goes.
const DIE_MODELS = {
  2: { at: [50, 50], round: true },
  4: { at: [40, 62], faces: [["50,5 66,94 95,72", -0.3], ["50,5 6,80 66,94", 0.12]] },
  6: { at: [42, 58], faces: [["74,26 90,10 90,74 74,90", -0.32], ["10,26 26,10 90,10 74,26", 0.26], ["10,26 74,26 74,90 10,90", 0.06]] },
  8: { at: [50, 49], faces: [["9,70 91,70 50,97", -0.34], ["50,3 9,28 9,70", -0.1], ["50,3 91,28 91,70", -0.2], ["50,3 91,70 9,70", 0.14]] },
  10: { at: [50, 47], faces: [["5,42 5,58 50,97 50,72 22,56", -0.22], ["95,42 95,58 50,97 50,72 78,56", -0.36], ["50,3 5,42 22,56", 0.02], ["50,3 95,42 78,56", -0.12], ["50,3 78,56 50,72 22,56", 0.16]] },
  12: { at: [50, 51], faces: [["50,3 77.6,12 94.7,35.5 76.6,41.3 50,22", 0.04], ["94.7,35.5 94.7,64.5 77.6,88 66.5,72.7 76.6,41.3", -0.24], ["77.6,88 50,97 22.4,88 33.5,72.7 66.5,72.7", -0.38], ["22.4,88 5.3,64.5 5.3,35.5 23.4,41.3 33.5,72.7", -0.18], ["5.3,35.5 22.4,12 50,3 50,22 23.4,41.3", 0.1], ["50,22 76.6,41.3 66.5,72.7 33.5,72.7 23.4,41.3", 0.16]] },
  20: { at: [50, 53], faces: [["50,3 91,26 74,64 50,24", -0.04], ["50,3 9,26 26,64 50,24", 0.08], ["91,26 91,74 74,64", -0.24], ["9,26 9,74 26,64", -0.12], ["91,74 50,97 74,64", -0.34], ["9,74 50,97 26,64", -0.26], ["50,97 74,64 26,64", -0.18], ["50,24 74,64 26,64", 0.2]] },
};
// A d3 is a six-sider read in halves; percentile dice are a pair of ten-siders.
const dieModelFor = (sides) => DIE_MODELS[sides] || (sides === 100 ? DIE_MODELS[10] : sides === 3 ? DIE_MODELS[6] : DIE_MODELS[Object.keys(DIE_MODELS).map(Number).find((n) => n >= sides) || 20]);

function dieFaces(sides) {
  const model = dieModelFor(sides);
  if (model.round) return '<circle class="face" cx="50" cy="50" r="45"/><circle class="edge" cx="50" cy="50" r="37"/>';
  return model.faces.map(([points, light]) => `<polygon class="face" points="${points}"/><polygon points="${points}" fill="${light < 0 ? "#000" : "#fff"}" fill-opacity="${Math.abs(light)}"/>`).join("");
}

function dieSvg(sides) {
  if (sides !== 100) return `<svg viewBox="0 0 100 100" aria-hidden="true">${dieFaces(sides)}</svg>`;
  return `<svg viewBox="0 0 150 100" aria-hidden="true"><g transform="translate(-4 4) scale(.92)">${dieFaces(10)}</g><g transform="translate(62 4) scale(.92)">${dieFaces(10)}</g></svg>`;
}

// One die with its number on it. Percentile dice show the tens on one and the ones on the other.
function dieMarkup(sides, value = "?", extra = "") {
  const [x, y] = dieModelFor(sides).at;
  return `<div class="die-model d${sides} ${extra}" data-sides="${sides}" style="--nx:${x}%;--ny:${y}%">${dieSvg(sides)}<b>${value}</b><small>d${sides}</small></div>`;
}

function showDiceRoll(result, options = {}) {
  const outcome = result.success === undefined ? "" : result.success ? "Success" : "Failure";
  const sides = Number((options.die || "d20").slice(1)) || 20;
  // `values`: every die that was thrown. `kept`: the one that counts, with advantage or disadvantage.
  const values = (options.values?.length ? options.values : [result.roll]).slice(0, 6);
  diceQueue.push({
    hold: options.duration || 1.05,
    rollTime: prefersReducedMotion ? 0 : 0.42,
    elapsed: 0,
    scrambleAt: 0,
    settled: false,
    sides,
    values,
    kept: options.kept,
    more: Math.max(0, (options.values?.length || 0) - 6),
    value: result.roll,
    total: result.total,
    reason: withoutDc(options.reason || result.label || "Check"),
    outcome: outcome || `${result.total}`,
    // An attack hits or misses, whoever is swinging. Red still means bad for you.
    word: outcome && / vs AC /.test(options.breakdown || "") ? ((options.hit ?? result.success) ? "Hit" : "Miss") : "",
    breakdown: withoutDc(options.breakdown || `${result.roll}${modText(result.bonus)} = ${result.total}`),
  });
  // Rolls can arrive in a burst (to-hit then damage), so never let the tray fall behind.
  if (diceQueue.length > 3) diceQueue.splice(0, diceQueue.length - 3);
  if (!diceOverlay) startNextDice();
}

// You're told what's being tested and how it went, never the number to beat.
function withoutDc(text) {
  return String(text).replace(/\s*(?:\bvs\.?|\bagainst|·|,|:)?\s*\(?DC \d+\)?(?=$|[\s.,;:)·!—-])/g, "").replace(/\(\s*\)/g, "").replace(/\s{2,}/g, " ").trim();
}

const diceFaceEl = document.getElementById("diceFace");

function startNextDice() {
  diceOverlay = diceQueue.shift() || null;
  if (!diceOverlay) {
    ui.dicePanel.classList.add("hidden");
    return;
  }
  const { sides, values } = diceOverlay;
  diceFaceEl.innerHTML = values.map(() => dieMarkup(sides)).join("");
  diceFaceEl.dataset.count = String(values.length);
  ui.diceReason.textContent = diceOverlay.reason;
  ui.diceOutcome.textContent = "";
  ui.diceBreakdown.textContent = "";
  ui.dicePanel.classList.remove("hidden", "is-success", "is-failure", "is-crit", "is-fumble", "is-settled");
  ui.dicePanel.classList.add("is-rolling");
  // Restart the tumble even when one roll follows another directly.
  void ui.dicePanel.offsetWidth;
  if (diceOverlay.rollTime === 0) settleDice();
}

function settleDice() {
  const die = diceOverlay;
  die.settled = true;
  let kept = false;
  [...diceFaceEl.children].forEach((el, index) => {
    const value = die.values[index];
    el.querySelector("b").textContent = value > 0 ? String(value) : "–";
    if (die.kept === undefined) return;
    if (value === die.kept && !kept) kept = true;
    else el.classList.add("dropped");
  });
  ui.diceOutcome.textContent = die.word || die.outcome;
  ui.diceBreakdown.textContent = `${die.breakdown}${die.more ? ` (${die.more} more dice)` : ""}`;
  ui.dicePanel.classList.remove("is-rolling");
  ui.dicePanel.classList.add("is-settled");
  if (die.outcome === "Success") ui.dicePanel.classList.add("is-success");
  if (die.outcome === "Failure") ui.dicePanel.classList.add("is-failure");
  if (die.sides === 20 && die.value === 20) ui.dicePanel.classList.add("is-crit");
  if (die.sides === 20 && die.value === 1) ui.dicePanel.classList.add("is-fumble");
}

function updateDiceOverlay(delta) {
  if (!diceOverlay) return;
  diceOverlay.elapsed += delta;
  if (!diceOverlay.settled) {
    if (diceOverlay.elapsed >= diceOverlay.rollTime) {
      settleDice();
    } else if (diceOverlay.elapsed >= diceOverlay.scrambleAt) {
      diceOverlay.scrambleAt = diceOverlay.elapsed + 0.055;
      for (const face of diceFaceEl.querySelectorAll("b")) face.textContent = String(1 + Math.floor(Math.random() * diceOverlay.sides));
    }
    return;
  }
  const hold = diceQueue.length > 0 ? Math.min(0.5, diceOverlay.hold) : diceOverlay.hold;
  if (diceOverlay.elapsed >= diceOverlay.rollTime + hold) startNextDice();
}

function clearDice() {
  diceQueue.length = 0;
  diceOverlay = null;
  ui.dicePanel.classList.add("hidden");
}

function rollOneD20() {
  const first = Math.floor(Math.random() * 20) + 1;
  // Halfling Lucky: a natural 1 is rerolled.
  if (first === 1 && hasTrait("lucky")) return Math.floor(Math.random() * 20) + 1;
  return first;
}

// The one d20 roll in the game: applies skills, proficiency, advantage and disadvantage.
function rollD20(abilityKey, dc, label = "Check", options = {}) {
  const edges = rollEdges(abilityKey, options);
  const hasAdv = edges.adv.length > 0;
  const hasDis = edges.dis.length > 0;
  const first = rollOneD20();
  const second = rollOneD20();
  let roll = first;
  if (hasAdv !== hasDis) roll = hasAdv ? Math.max(first, second) : Math.min(first, second);
  let bonus;
  if (options.skill) {
    bonus = skillModifier(options.skill) + (options.bonus || 0);
  } else {
    const abilityBonus = abilityKey ? numericMod(player.stats[abilityKey]) : 0;
    bonus = abilityBonus + (options.proficient ? player.proficiencyBonus : 0) + (options.bonus || 0);
  }
  const boost = typeof magicRollBonus === "function" ? magicRollBonus(abilityKey, options) : null;
  if (boost) bonus += boost.value;
  const total = roll + bonus;
  const crit = !!options.attack && roll === 20;
  const fumble = !!options.attack && roll === 1;
  let success;
  if (dc !== undefined && dc !== null) success = crit || (!fumble && total >= dc);
  const result = { roll, bonus, total, dc, success, label, crit, fumble };
  if (!options.silent) {
    let note = "";
    if (hasAdv !== hasDis) note = `${hasAdv ? "Advantage" : "Disadvantage"} (${(hasAdv ? edges.adv : edges.dis)[0]}) ${first}/${second}: `;
    if (boost) note = `${note}${boost.label} ${modText(boost.value)}; `;
    else if (hasAdv) note = "Advantage and disadvantage cancel: ";
    const versus = options.attack && dc ? ` vs AC ${dc}` : "";
    const pair = hasAdv !== hasDis ? { values: [first, second], kept: roll } : {};
    showDiceRoll(result, { reason: label, breakdown: `${note}${roll}${modText(bonus)} = ${total}${versus}`, ...pair });
  }
  return result;
}

function rollDamage(count, sides, bonus = 0, label = "Damage") {
  const values = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1);
  const roll = values.reduce((sum, value) => sum + value, 0);
  const total = Math.max(1, roll + bonus);
  showDiceRoll({ roll, bonus, total, success: undefined, label }, {
    die: `d${sides}`,
    values,
    reason: label,
    breakdown: `${count}d${sides}${modText(bonus)} = ${total}`,
    duration: 1.1,
  });
  return total;
}

function pixelScale() {
  return Math.min(window.devicePixelRatio || 1, 2);
}

function resize() {
  const scale = pixelScale();
  canvas.width = Math.floor(window.innerWidth * scale);
  canvas.height = Math.floor(window.innerHeight * scale);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  clampZoom();
  chunkViewSignature = "";
}

function tileKey(tx, ty) {
  return `${tx},${ty}`;
}

function tileKeyFromWorld(x, y) {
  return tileKey(Math.floor(x / TILE), Math.floor(y / TILE));
}

function tileCenter(tx, ty) {
  return { x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 };
}

function setSurfaceTile(surfaceTiles, tx, ty, terrain) {
  surfaceTiles.set(tileKey(tx, ty), terrain);
}

function stampSurfaceRect(surfaceTiles, tx, ty, width, height, terrain) {
  for (let y = ty; y < ty + height; y += 1) {
    for (let x = tx; x < tx + width; x += 1) {
      setSurfaceTile(surfaceTiles, x, y, terrain);
    }
  }
}

// A lane through control points (tile units; a straight band of width 2 along y = k is
// the same as points at y = k), smoothed into gentle bends.
function curvePoints(points, step = 0.25) {
  const out = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const n = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k += 1) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

function curveTiles(points, width) {
  const tiles = new Map();
  const r = width / 2;
  for (const [px, py] of curvePoints(points)) {
    for (let ty = Math.floor(py - r - 1); ty <= Math.ceil(py + r); ty += 1) {
      for (let tx = Math.floor(px - r - 1); tx <= Math.ceil(px + r); tx += 1) {
        if (Math.hypot(tx + 0.5 - px, ty + 0.5 - py) <= r + 0.02) tiles.set(tileKey(tx, ty), [tx, ty]);
      }
    }
  }
  return [...tiles.values()];
}

function stampSurfaceCurve(surfaceTiles, points, width, terrain) {
  for (const [tx, ty] of curveTiles(points, width)) setSurfaceTile(surfaceTiles, tx, ty, terrain);
}

// A yard round a house that isn't a ruled rectangle: corners worn off, a bed pushed out
// on one side. Shaped from its own position, not the town's dice.
function stampYard(surfaceTiles, x, y, w, h, terrain) {
  const hash = hashString(`yard:${x},${y},${w},${h}`);
  const noise = (tx, ty) => (hashString(`yard:${tx},${ty}:${hash}`) % 1000) / 1000;
  const bulge = hash % 4;
  for (let ty = y - 1; ty <= y + h; ty += 1) {
    for (let tx = x - 1; tx <= x + w; tx += 1) {
      const edgeX = tx === x - 1 || tx === x + w;
      const edgeY = ty === y - 1 || ty === y + h;
      const inside = tx >= x && tx < x + w && ty >= y && ty < y + h;
      const n = noise(tx, ty);
      if (edgeX && edgeY && n < 0.75) continue;
      if ((edgeX || edgeY) && !inside && n < 0.12) continue;
      if (inside || edgeX || edgeY) setSurfaceTile(surfaceTiles, tx, ty, terrain);
    }
  }
  const span = bulge < 2 ? w : h;
  for (let i = 0; i < span; i += 1) {
    const tx = bulge === 0 || bulge === 1 ? x + i : bulge === 2 ? x - 1 : x + w;
    const ty = bulge === 0 ? y - 1 : bulge === 1 ? y + h : y + i;
    if (noise(tx, ty + 99) < 0.45) continue;
    const ox = bulge === 2 ? -1 : bulge === 3 ? 1 : 0;
    const oy = bulge === 0 ? -1 : bulge === 1 ? 1 : 0;
    if (!surfaceTiles.has(tileKey(tx + ox, ty + oy))) setSurfaceTile(surfaceTiles, tx + ox, ty + oy, terrain === "yard" ? "garden" : terrain);
  }
}

// A town square as it wears in: cobbles round the middle, packed earth where the roads
// meet it, a ragged edge, and grass left in the corners.
function stampTownSquare(surfaceTiles, cx, cy, R, seed) {
  const noise = (x, y) => (hashString(`${seed}:square:${x},${y}`) % 1000) / 1000;
  const core = Math.max(1.6, R * 0.58);
  for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y += 1) {
    for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x += 1) {
      const d = Math.hypot(x - cx, y - cy);
      const n = noise(x, y);
      if (d <= core + (n - 0.5) * 0.9) setSurfaceTile(surfaceTiles, x, y, "plaza");
      else if (d <= R - 0.25 + (n - 0.5) * 1.1) setSurfaceTile(surfaceTiles, x, y, "path");
    }
  }
  surfaceTiles.townSquare = { cx, cy, R, core };
}

function stampSurfaceLine(surfaceTiles, x1, y1, x2, y2, terrain) {
  const stepX = x1 === x2 ? 0 : x2 > x1 ? 1 : -1;
  const stepY = y1 === y2 ? 0 : y2 > y1 ? 1 : -1;
  let x = x1;
  let y = y1;
  setSurfaceTile(surfaceTiles, x, y, terrain);
  while (x !== x2 || y !== y2) {
    if (x !== x2) x += stepX;
    else if (y !== y2) y += stepY;
    setSurfaceTile(surfaceTiles, x, y, terrain);
  }
}

function stampSurfaceBand(surfaceTiles, orientation, along, start, end, width, terrain = "path") {
  const from = Math.min(start, end);
  const to = Math.max(start, end);
  const half = Math.floor(width / 2);
  if (orientation === "horizontal") {
    stampSurfaceRect(surfaceTiles, from, along - half, to - from + 1, width, terrain);
  } else {
    stampSurfaceRect(surfaceTiles, along - half, from, width, to - from + 1, terrain);
  }
}

function distanceToSegment(x, y, segment) {
  const dx = segment.x2 - segment.x1;
  const dy = segment.y2 - segment.y1;
  const lengthSq = dx * dx + dy * dy || 1;
  let t = ((x - segment.x1) * dx + (y - segment.y1) * dy) / lengthSq;
  t = clamp(t, 0, 1);
  const px = segment.x1 + dx * t;
  const py = segment.y1 + dy * t;
  return {
    distance: Math.hypot(x - px, y - py),
    point: { x: px, y: py },
    t,
  };
}

function nearestSegmentInfo(x, y, segments) {
  let best = { distance: Infinity, point: { x, y }, segment: null };
  for (const segment of segments) {
    const test = distanceToSegment(x, y, segment);
    if (test.distance < best.distance) {
      best = { ...test, segment };
    }
  }
  return best;
}





function makeBiomeName(random, preset) {
  return randomChoice(random, preset.names);
}






function carveDungeonRect(tiles, x, y, w, h, value = "floor") {
  for (let ty = y; ty < y + h; ty += 1) {
    for (let tx = x; tx < x + w; tx += 1) {
      if (tiles[ty] && tiles[ty][tx] !== undefined) tiles[ty][tx] = value;
    }
  }
}

function carveDungeonHall(tiles, x1, y1, x2, y2) {
  let x = x1;
  let y = y1;
  tiles[y][x] = "floor";
  while (x !== x2) {
    x += x2 > x ? 1 : -1;
    tiles[y][x] = "floor";
  }
  while (y !== y2) {
    y += y2 > y ? 1 : -1;
    tiles[y][x] = "floor";
  }
}





function assignBuildingDoor(building) {
  const tx = Math.round(building.x / TILE);
  const ty = Math.round(building.y / TILE);
  const wTiles = Math.round(building.w / TILE);
  const hTiles = Math.round(building.h / TILE);
  const midX = tx + Math.floor(wTiles / 2);
  const midY = ty + Math.floor(hTiles / 2);
  if (building.doorSide === "north") {
    building.entryTx = midX;
    building.entryTy = ty - 1;
  } else if (building.doorSide === "south") {
    building.entryTx = midX;
    building.entryTy = ty + hTiles;
  } else if (building.doorSide === "west") {
    building.entryTx = tx - 1;
    building.entryTy = midY;
  } else {
    building.entryTx = tx + wTiles;
    building.entryTy = midY;
  }
  const entry = tileCenter(building.entryTx, building.entryTy);
  building.entryX = entry.x;
  building.entryY = entry.y;
}

function stampEntryPath(surfaceTiles, building, target, terrain = "path") {
  stampEntryPathTo(surfaceTiles, building, target, terrain);
  // Where the lane bends away from the old line, carry the path on until it meets it.
  let tx = target.x;
  let ty = target.y;
  const along = building.doorSide === "west" || building.doorSide === "east";
  const dx = along ? Math.sign(target.x - building.entryTx) || 0 : 0;
  const dy = along ? 0 : Math.sign(target.y - building.entryTy) || 0;
  const isRoad = (x, y) => {
    const t = surfaceTiles.get(tileKey(x, y));
    return t === "path" || t === "plaza";
  };
  const touching = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ox, oy]) => isRoad(x + ox, y + oy) && !(ox === -dx && oy === -dy));
  for (let i = 0; i < 4 && (dx || dy) && !touching(tx, ty); i += 1) {
    tx += dx;
    ty += dy;
    if (isRoad(tx, ty)) break;
    setSurfaceTile(surfaceTiles, tx, ty, terrain);
  }
}

function stampEntryPathTo(surfaceTiles, building, target, terrain = "path") {
  let tx = building.entryTx;
  let ty = building.entryTy;
  setSurfaceTile(surfaceTiles, tx, ty, terrain);
  if (building.doorSide === "west" || building.doorSide === "east") {
    while (tx !== target.x) {
      tx += target.x > tx ? 1 : -1;
      setSurfaceTile(surfaceTiles, tx, ty, terrain);
    }
    while (ty !== target.y) {
      ty += target.y > ty ? 1 : -1;
      setSurfaceTile(surfaceTiles, tx, ty, terrain);
    }
  } else {
    while (ty !== target.y) {
      ty += target.y > ty ? 1 : -1;
      setSurfaceTile(surfaceTiles, tx, ty, terrain);
    }
    while (tx !== target.x) {
      tx += target.x > tx ? 1 : -1;
      setSurfaceTile(surfaceTiles, tx, ty, terrain);
    }
  }
}

const noiseKeys = new Map();

// Noise seeds are resolved once per world instead of re-hashing a string per sample.
function noiseKey(label) {
  let key = noiseKeys.get(label);
  if (key === undefined) {
    key = hashString(`${worldSeed}:${label}`);
    noiseKeys.set(label, key);
  }
  return key;
}

function latticeHash(ix, iy, seed) {
  let h = seed ^ Math.imul(ix, 0x27d4eb2d) ^ Math.imul(iy, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function smoothNoise(x, y, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = x - x0;
  const ty = y - y0;
  const a = latticeHash(x0, y0, seed) / 4294967295;
  const b = latticeHash(x0 + 1, y0, seed) / 4294967295;
  const c = latticeHash(x0, y0 + 1, seed) / 4294967295;
  const d = latticeHash(x0 + 1, y0 + 1, seed) / 4294967295;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const top = a + (b - a) * sx;
  const bottom = c + (d - c) * sx;
  return top + (bottom - top) * sy;
}

function fractalNoise(x, y, seed) {
  // Three octaves with weights 1, 0.5, 0.25.
  const first = smoothNoise(x, y, seed);
  const second = smoothNoise(x * 2, y * 2, (seed + 0x9e3779b9) | 0);
  const third = smoothNoise(x * 4, y * 4, (seed + 0x3c6ef372) | 0);
  return (first + second * 0.5 + third * 0.25) / 1.75;
}

function randomColor(random, options) {
  return options[Math.floor(random() * options.length)];
}

function makeAppearance(random, ancestry, gender, role) {
  const ancestryBase = ancestryVisuals[ancestry] || ancestryVisuals.Human;
  const rolePalette = {
    Tavernkeep: ["#7f4d3f", "#9a6a43", "#5f3943"],
    Smith: ["#515660", "#6d5d4e", "#39404a"],
    Guard: ["#51657c", "#3f566f", "#6b735c"],
    "Watch Captain": ["#556a7d", "#4f5d76", "#5e5d45"],
    Baker: ["#9a7c52", "#8b5b43", "#6b4d39"],
    Priest: ["#6e5b7f", "#4e6a63", "#7b6c4f"],
    Herbalist: ["#4f7655", "#6d8b52", "#51715f"],
    Scout: ["#5a6c44", "#56736e", "#6c5a46"],
    Hunter: ["#566b44", "#6b5e43", "#5e6d4a"],
    Merchant: ["#5f5b7f", "#7b5b62", "#4e6680"],
  }[role] || ["#6f4e72", "#4d7f71", "#7a5d3d", "#526da1", "#8f7046"];
  const hairOptions = [ancestryBase.hair, "#312621", "#65453b", "#d2c7ab", "#3e3a4e"];
  const skinOptions = [ancestryBase.skin, ancestryBase.skin, ancestryBase.skin];
  const hairStylePool = gender === "Woman"
    ? ["long", "part", "bun", "braid", "crop"]
    : gender === "Man"
      ? ["crop", "part", "swept", "close", "bun"]
      : ["crop", "part", "braid", "bun", "swept"];
  const headwear = role === "Smith" || role === "Farmer" || role === "Miller"
    ? (random() > 0.58 ? "cap" : "none")
    : role === "Scout" || role === "Hunter"
      ? (random() > 0.68 ? "hood" : "none")
      : "none";
  const facialHairRoll = random();
  let facialHair = "none";
  if (gender === "Man") {
    if (facialHairRoll > 0.82) facialHair = "beard";
    else if (facialHairRoll > 0.68) facialHair = "mustache";
    else if (facialHairRoll > 0.58) facialHair = "goatee";
  } else if (gender === "Nonbinary" && facialHairRoll > 0.92) {
    facialHair = "goatee";
  }
  return {
    coat: randomColor(random, rolePalette),
    trim: randomColor(random, [ancestryBase.accent, "#d9caa1", "#c3d5a3", "#d3b074"]),
    hair: randomColor(random, hairOptions),
    skin: randomColor(random, skinOptions),
    eyes: randomColor(random, ["#34291f", "#3c2f26", "#44535e", "#5f4c31", "#43503e"]),
    prop: professionProps[role] || null,
    cloak: random() > 0.72,
    badge: gender === "Nonbinary" ? "#d6c36f" : gender === "Woman" ? "#d08b96" : "#7ea2c8",
    hairStyle: randomChoice(random, hairStylePool),
    headwear,
    facialHair,
    faceWidth: 0.94 + random() * 0.14,
    shoulder: 0.9 + random() * 0.18,
    coatFlare: 0.92 + random() * 0.16,
    jaw: 0.92 + random() * 0.14,
    freckles: random() > 0.84,
    weathered: random() > 0.78,
  };
}

function buildTradeInventory(role, random) {
  const stock = {
    Tavernkeep: [
      { name: "Hot Meal", price: 3, text: "Stew, bread and a mug of something. Fills you up and steadies you.", serve: "meal" },
      { name: "Mug of Ale", price: 1, text: "Takes the dust out of your throat.", serve: "ale" },
      { name: "Room for the Night", price: 6, text: "Eight hours in a bed, with breakfast. A long rest.", serve: "room" },
    ],
    Innkeeper: [
      { name: "Hot Meal", price: 3, text: "Stew, bread and a mug of something. Fills you up and steadies you.", serve: "meal" },
      { name: "Mug of Ale", price: 1, text: "Takes the dust out of your throat.", serve: "ale" },
      { name: "Room for the Night", price: 6, text: "Eight hours in a bed, with breakfast. A long rest.", serve: "room" },
    ],
    Baker: [
      { name: "Country Loaf", price: 2, text: "Baked this morning.", itemId: "country_loaf" },
      { name: "Sweet Roll", price: 1, text: "Still warm.", itemId: "sweet_roll" },
    ],
    Smith: [
      { name: "Whetstone", price: 1, text: "Puts an edge on a blade for a day's fighting.", itemId: "whetstone" },
      { name: "Wooden Shield", price: 8, text: "A sturdy village shield.", itemId: "wooden_shield" },
    ],
    Herbalist: [
      { name: "Minor Potion", price: 8, text: "Restore 6 HP.", itemId: "healing_potion" },
      { name: "Greater Healing Potion", price: 42, text: "Deep crimson. Restores far more.", itemId: "greater_healing" },
    ],
    Merchant: [
      { name: "Traveler's Cloak", price: 6, text: "Weathered wool and a good clasp.", itemId: "traveler_cloak" },
      { name: "Fire Flask", price: 18, text: "Throw it in a fight: burns every foe for 1d6.", itemId: "fire_flask" },
    ],
    Fletcher: [
      { name: "Shortbow", price: 25, text: "Light and quick to draw.", itemId: "shortbow" },
      { name: "Longbow", price: 50, text: "Tall, true and powerful.", itemId: "longbow" },
    ],
    Tanner: [
      { name: "Leather Armor", price: 10, text: "Cured and stitched here.", itemId: "leather_armor" },
    ],
    Peddler: [
      { name: "Hardtack", price: 2, text: "Keeps forever, more or less.", itemId: "hardtack" },
      { name: "Healing Potion", price: 10, text: "A stoppered red draft.", itemId: "healing_potion" },
    ],
  }[role];
  if (stock) return stock.map((item) => ({ ...item }));
  random();
  return [];
}

function localName(random, index) {
  return `${randomChoice(random, ["North", "West", "South", "High", "Bell", "River"])} ${["Cottage", "House", "Hold", "Lodge"][index % 4]}`;
}

function createVillageResident(random, building, role, slotIndex, homeName, ancestryTable = ancestryWeights.village) {
  const ancestry = weightedChoice(random, ancestryTable);
  const gender = weightedChoice(random, genderWeights.village);
  const personality = weightedChoice(random, mbtiWeights);
  const name = role === "Tavernkeep" ? "Mara Hearth" : `${randomChoice(random, firstNames)} ${randomChoice(random, surnames)}`;
  const anchorX = (building.entryX || (building.x + TILE / 2)) + ((slotIndex % 2) - 0.5) * TILE;
  const anchorY = (building.entryY || (building.y + building.h + TILE / 2)) + (Math.floor(slotIndex / 2) - 0.5) * TILE;
  return {
    id: `${building.id}:resident:${slotIndex}:${role.toLowerCase().replace(/[^a-z]/g, "")}`,
    name,
    role,
    mood: randomChoice(random, moods),
    ancestry,
    gender,
    personality,
    areaId: "village",
    dc: 10 + Math.floor(random() * 6),
    hook: randomChoice(random, hooks),
    secret: randomChoice(random, secrets),
    hasFullDialogue: role !== "Farmer" && role !== "Goatherd" && role !== "Shepherd" ? true : random() < 0.32,
    x: snapToTileCenter(anchorX),
    y: snapToTileCenter(anchorY),
    fromX: snapToTileCenter(anchorX),
    fromY: snapToTileCenter(anchorY),
    targetX: snapToTileCenter(anchorX),
    targetY: snapToTileCenter(anchorY),
    anchorX: snapToTileCenter(anchorX),
    anchorY: snapToTileCenter(anchorY),
    moveProgress: 0,
    moving: false,
    facing: randomChoice(random, ["up", "down", "left", "right"]),
    wander: random() < 0.26,
    wait: 0.8 + random() * 3.2,
    talked: false,
    helped: false,
    revealed: false,
    interacted: false,
    lineIndex: 0,
    speech: "",
    speechTimer: 0,
    trust: 0,
    homeName,
    workName: building.kind,
    district: building.district,
    serviceTags: roleServices[role] || [],
    goods: buildTradeInventory(role, random),
    appearance: makeAppearance(random, ancestry, gender, role),
  };
}

function createHouseholdRole(random, building) {
  const defaults = {
    Cottage: ["Farmer", "Farmer", "Child", "Child"],
    Farmhouse: ["Farmer", "Goatherd", "Child", "Child", "Grandparent"],
    Longhouse: ["Guard", "Guard", "Stablehand", "Child", "Child"],
    Tavern: ["Brewer", "Server", "Cook"],
    Stable: ["Stablehand", "Teamster", "Child"],
    Mill: ["Miller", "Miller", "Child"],
  }[building.kind] || ["Farmer", "Child", "Child"];
  const pick = defaults[Math.floor(random() * defaults.length)];
  if (pick === "Child" || pick === "Grandparent" || pick === "Server" || pick === "Cook") return "Laborer";
  return pick;
}

function buildVillageModel(seed, spec = null) {
  const random = spec?.random || mulberry32(hashString(`${seed}:village:model`));
  const buildings = [];
  const residents = [];
  const pens = [];
  const animals = [];
  const services = new Set();
  const surfaceTiles = new Map();
  let homeCount = 0;
  let population = 0;

  // The two old roads run straight through; the lanes off them wander a little.
  const roadBands = spec?.roadBands || [
    { orientation: "vertical", along: 0, start: -44, end: 38, width: 3 },
    { orientation: "horizontal", along: 0, start: -38, end: 38, width: 3 },
    { orientation: "horizontal", along: -14, start: -28, end: 20, width: 2, curve: [[-28, -14], [-17, -14.6], [-8, -12.6], [4, -13], [13, -12.6], [22, -11.6]] },
    { orientation: "horizontal", along: -28, start: -14, end: 34, width: 2, curve: [[-14, -27.4], [-6, -28.2], [4, -27.2], [14, -27.8], [24, -28], [34, -27.2]] },
    { orientation: "horizontal", along: 15, start: -24, end: 32, width: 2, curve: [[-24, 14], [-15, 16.4], [-6, 16.6], [2, 14.8], [12, 15.2], [24, 15], [32, 14.4]] },
    { orientation: "horizontal", along: 26, start: -42, end: -10, width: 2, curve: [[-42, 26.8], [-31, 26.6], [-20, 26.8], [-10, 25.8]] },
    { orientation: "vertical", along: -24, start: -30, end: 18, width: 2, curve: [[-24, -30], [-24.2, -20], [-22.6, -9], [-23.4, 2], [-24.8, 10], [-24.2, 18]] },
    { orientation: "vertical", along: 24, start: -28, end: 15, width: 2, curve: [[24, -28], [24.8, -17], [23.2, -6], [23.8, 5], [24, 15]] },
    { orientation: "vertical", along: -34, start: 0, end: 18, width: 2, curve: [[-34, 0], [-33.6, 9], [-33.4, 18]] },
  ];
  for (const road of roadBands) {
    if (road.curve) stampSurfaceCurve(surfaceTiles, road.curve, road.width, "path");
    else stampSurfaceBand(surfaceTiles, road.orientation, road.along, road.start, road.end, road.width, "path");
  }
  const groundStamps = spec?.stamps || [
    { x: -5, y: -5, w: 11, h: 11, terrain: "plaza" },
    { x: -2, y: -18, w: 5, h: 4, terrain: "yard" },
    { x: 20, y: -30, w: 11, h: 9, terrain: "orchard" },
    { x: -40, y: 23, w: 18, h: 10, terrain: "field" },
  ];
  for (const stamp of groundStamps) {
    if (stamp.terrain === "plaza" && stamp.w === stamp.h && stamp.w >= 5) {
      stampTownSquare(surfaceTiles, stamp.x + (stamp.w - 1) / 2, stamp.y + (stamp.h - 1) / 2, (stamp.w - 1) / 2, seed);
    } else {
      stampSurfaceRect(surfaceTiles, stamp.x, stamp.y, stamp.w, stamp.h, stamp.terrain);
    }
  }

  const villagePlans = spec?.plans || [
    { id: "tavern", kind: "Tavern", label: "Hearth & Harrow", x: 4, y: -9, w: 5, h: 3, workforce: ["Tavernkeep", "Brewer"], occupants: 5, district: "Market Cross", doorSide: "south", pathTo: { x: 6, y: -1 }, residential: true, visible: 0 },
    { id: "forge", kind: "Forge", label: "Forge", x: 18, y: -17, w: 4, h: 4, workforce: ["Smith"], occupants: 2, district: "North Row", doorSide: "south", pathTo: { x: 20, y: -12 }, residential: false, plot: { x: 17, y: -18, w: 6, h: 6, terrain: "yard" } },
    { id: "watchhouse", kind: "Longhouse", label: "Watchhouse", x: 27, y: -6, w: 4, h: 3, workforce: ["Watch Captain", "Guard"], occupants: 3, district: "East Spur", doorSide: "west", pathTo: { x: 24, y: -5 }, residential: false, visible: 1, plot: { x: 26, y: -8, w: 6, h: 6, terrain: "yard" } },
    { id: "shrine", kind: "Shrine", label: "Shrine", x: -33, y: -22, w: 3, h: 4, workforce: ["Priest"], occupants: 1, district: "Bell Walk", doorSide: "east", pathTo: { x: -24, y: -20 }, plot: { x: -38, y: -24, w: 7, h: 7, terrain: "grave" }, residential: false },
    { id: "healerHouse", kind: "Cottage", label: "Healer's Cottage", x: -9, y: -33, w: 3, h: 3, workforce: ["Herbalist"], occupants: 2, district: "North Verge", doorSide: "south", pathTo: { x: -8, y: -29 }, plot: { x: -13, y: -34, w: 6, h: 6, terrain: "garden" }, residential: true },
    { id: "northCottage", kind: "Cottage", label: "North Cottage", x: 5, y: -32, w: 3, h: 3, workforce: ["Laborer"], occupants: 2, district: "North Verge", doorSide: "south", pathTo: { x: 6, y: -28 }, plot: { x: 2, y: -33, w: 6, h: 6, terrain: "yard" }, residential: true },
    { id: "orchardHouse", kind: "Farmhouse", label: "Orchard House", x: 17, y: -32, w: 4, h: 3, workforce: ["Farmer", "Laborer"], occupants: 4, district: "Orchard Lane", doorSide: "south", pathTo: { x: 19, y: -28 }, plot: { x: 21, y: -33, w: 12, h: 10, terrain: "orchard" }, residential: true },
    { id: "bellCottage", kind: "Cottage", label: "Bell Cottage", x: -30, y: -33, w: 3, h: 3, workforce: ["Peddler"], occupants: 2, district: "Bell Walk", doorSide: "east", pathTo: { x: -25, y: -32 }, plot: { x: -34, y: -34, w: 6, h: 5, terrain: "yard" }, residential: true },
    { id: "carpenterHouse", kind: "Cottage", label: "Lantern House", x: -31, y: -7, w: 3, h: 3, workforce: ["Carpenter"], occupants: 3, district: "Bell Walk", doorSide: "east", pathTo: { x: -24, y: -5 }, plot: { x: -35, y: -8, w: 6, h: 5, terrain: "yard" }, residential: true },
    { id: "mill", kind: "Mill", label: "Mill", x: -39, y: 5, w: 4, h: 4, workforce: ["Miller"], occupants: 3, district: "Mill Spur", doorSide: "east", pathTo: { x: -34, y: 7 }, plot: { x: -40, y: 4, w: 7, h: 7, terrain: "yard" }, residential: true, visible: 1 },
    { id: "bakery", kind: "Bakery", label: "Bakery", x: -16, y: -6, w: 4, h: 3, workforce: ["Baker"], occupants: 2, district: "Market Cross", doorSide: "south", pathTo: { x: -14, y: -1 }, residential: false, visible: 1 },
    { id: "store", kind: "Store", label: "Store", x: -9, y: -9, w: 4, h: 3, workforce: ["Merchant"], occupants: 2, district: "Market Cross", doorSide: "south", pathTo: { x: -7, y: -1 }, residential: false, visible: 1 },
    { id: "stable", kind: "Stable", label: "Stable", x: 21, y: 18, w: 5, h: 3, workforce: ["Stablehand", "Teamster"], occupants: 3, district: "South Row", doorSide: "north", pathTo: { x: 23, y: 15 }, pen: { x: 28, y: 18, w: 6, h: 4 }, residential: true, visible: 1 },
    { id: "westFarm", kind: "Farmhouse", label: "West Fold Farm", x: -39, y: 23, w: 4, h: 3, workforce: ["Farmer", "Goatherd"], occupants: 5, district: "West Fold", doorSide: "south", pathTo: { x: -37, y: 26 }, pen: { x: -31, y: 23, w: 5, h: 4 }, plot: { x: -42, y: 27, w: 16, h: 8, terrain: "field" }, residential: true },
    { id: "riverFarm", kind: "Farmhouse", label: "Reedbank Farm", x: -21, y: 23, w: 4, h: 3, workforce: ["Farmer"], occupants: 4, district: "West Fold", doorSide: "south", pathTo: { x: -19, y: 26 }, pen: { x: -25, y: 23, w: 4, h: 4 }, plot: { x: -22, y: 27, w: 10, h: 8, terrain: "field" }, residential: true },
    { id: "southCottage", kind: "Cottage", label: "South Cottage", x: 10, y: 19, w: 3, h: 3, workforce: ["Shepherd"], occupants: 2, district: "South Row", doorSide: "north", pathTo: { x: 11, y: 16 }, plot: { x: 8, y: 18, w: 5, h: 5, terrain: "yard" }, residential: true },
    { id: "eastFarm", kind: "Farmhouse", label: "East Spur Farm", x: 28, y: -23, w: 4, h: 3, workforce: ["Farmer", "Stablehand"], occupants: 4, district: "East Spur", doorSide: "west", pathTo: { x: 24, y: -22 }, pen: { x: 33, y: -23, w: 4, h: 4 }, plot: { x: 31, y: -26, w: 10, h: 8, terrain: "field" }, residential: true },
    // Trades added later; kept last so the buildings above keep their looks and folk.
    { id: "workshop", kind: "Workshop", label: "Cooper's Workshop", x: -18, y: -20, w: 4, h: 3, workforce: ["Cooper"], occupants: 2, district: "Bell Walk", doorSide: "south", pathTo: { x: -16, y: -15 }, plot: { x: -19, y: -21, w: 6, h: 6, terrain: "yard" }, residential: false, visible: 1 },
    { id: "tannery", kind: "Tannery", label: "Tannery", x: -30, y: 12, w: 4, h: 3, workforce: ["Tanner"], occupants: 2, district: "Mill Spur", doorSide: "east", pathTo: { x: -25, y: 13 }, plot: { x: -31, y: 11, w: 6, h: 5, terrain: "yard" }, residential: false, visible: 1 },
    { id: "fletcher", kind: "Fletcher", label: "Fletcher's Yard", x: 27, y: 4, w: 3, h: 3, workforce: ["Fletcher"], occupants: 1, district: "East Spur", doorSide: "west", pathTo: { x: 24, y: 5 }, plot: { x: 26, y: 3, w: 6, h: 6, terrain: "yard" }, residential: false, visible: 1 },
  ];

  function addVillageBuilding(template, index) {
    const palette = randomChoice(random, buildingPalettes);
    const building = {
      id: template.id,
      x: template.x * TILE,
      y: template.y * TILE,
      w: template.w * TILE,
      h: template.h * TILE,
      kind: template.kind,
      label: template.label || (template.kind === "Cottage" ? localName(random, index) : template.kind),
      palette,
      district: template.district,
      doorSide: template.doorSide,
      workforce: template.workforce.slice(),
      occupants: template.occupants,
    };
    assignBuildingDoor(building);
    if (template.plot) {
      const p = template.plot;
      if (p.terrain === "yard" || p.terrain === "garden") stampYard(surfaceTiles, p.x + 1, p.y + 1, p.w - 2, p.h - 2, p.terrain);
      else stampSurfaceRect(surfaceTiles, p.x, p.y, p.w, p.h, p.terrain);
    } else if (template.kind === "Cottage" || template.kind === "Farmhouse") {
      stampYard(
        surfaceTiles,
        Math.round(building.x / TILE),
        Math.round(building.y / TILE),
        Math.round(building.w / TILE),
        Math.round(building.h / TILE),
        template.kind === "Farmhouse" ? "yard" : random() > 0.5 ? "yard" : "garden",
      );
    }
    stampEntryPath(surfaceTiles, building, template.pathTo);
    buildings.push(building);
    if (template.residential) homeCount += 1;
    population += template.occupants;
    for (const role of template.workforce) {
      for (const tag of roleServices[role] || []) services.add(tag);
    }

    const visibleCount = template.visible ?? (
      template.id === "tavern"
        ? 0
        : template.residential
          ? 1
          : Math.min(2, Math.max(1, template.workforce.length))
    );
    for (let slot = 0; slot < visibleCount; slot += 1) {
      const fallbackRole = template.residential ? createHouseholdRole(random, building) : template.workforce[template.workforce.length - 1];
      const role = template.workforce[slot] || fallbackRole;
      const resident = createVillageResident(random, building, role, slot, building.label, spec?.ancestry);
      residents.push(resident);
      for (const tag of resident.serviceTags) services.add(tag);
    }

    if (template.pen) {
      const pen = {
        x: template.pen.x * TILE,
        y: template.pen.y * TILE,
        w: template.pen.w * TILE,
        h: template.pen.h * TILE,
      };
      pens.push(pen);
      stampSurfaceRect(surfaceTiles, template.pen.x, template.pen.y, template.pen.w, template.pen.h, "yard");
      const pennedCount = template.kind === "Stable" ? 2 + Math.floor(random() * 2) : 1 + Math.floor(random() * 2);
      for (let i = 0; i < pennedCount; i += 1) {
        animals.push(makePennedAnimal(random, pen, i));
      }
    }
  }

  villagePlans.forEach((template, index) => addVillageBuilding(template, index));
  for (const piece of spec?.extraStructures || []) buildings.push(piece);
  // Homes, jobs, workplaces and the things in them (npclife.js).
  const townLife = typeof furnishVillage === "function" ? furnishVillage({ buildings, residents, pens, animals, surfaceTiles, roadBands }, spec, seed) : null;
  let minTx = Infinity;
  let minTy = Infinity;
  let maxTx = -Infinity;
  let maxTy = -Infinity;
  for (const key of surfaceTiles.keys()) {
    const [tx, ty] = key.split(",").map(Number);
    minTx = Math.min(minTx, tx);
    minTy = Math.min(minTy, ty);
    maxTx = Math.max(maxTx, tx);
    maxTy = Math.max(maxTy, ty);
  }

  const prosperity = spec?.prosperity ?? 5 + Math.floor(random() * 4);
  const mood = prosperity >= 8 ? "Thriving" : prosperity >= 6 ? "Stable" : "Strained";
  const worksiteCount = buildings.filter((building) => !building.wall).filter((building) => (
    building.kind !== "Cottage"
    || building.workforce.some((role) => role !== "Laborer")
  )).length;
  return {
    name: spec?.name || "Waymark Vale",
    townLife,
    mood,
    prosperity,
    buildings,
    residents,
    pens,
    animals,
    surfaceTiles,
    surfaceBounds: {
      left: minTx * TILE,
      top: minTy * TILE,
      right: (maxTx + 1) * TILE,
      bottom: (maxTy + 1) * TILE,
    },
    services: Array.from(services).sort(),
    population: Math.round(population * (spec?.populationScale || 1)),
    homeCount,
    worksiteCount,
  };
}

function structureIntersectsChunk(structure, cx, cy) {
  const left = cx * CHUNK_SIZE;
  const top = cy * CHUNK_SIZE;
  return structure.x < left + CHUNK_SIZE
    && structure.x + structure.w > left
    && structure.y < top + CHUNK_SIZE
    && structure.y + structure.h > top;
}


const STREET_TILES = new Set(["path", "plaza", "dirt"]);

function bridgeAcrossStreet(wx, wy) {
  const north = villageTerrainOverride(wx, wy - TILE);
  const south = villageTerrainOverride(wx, wy + TILE);
  return north && south ? "bridgeV" : "bridgeH";
}

function baseTerrain(wx, wy, randomValue) {
  const waterBand = waterBandAt(wx, wy);
  const wet = waterBand === "water" || waterBand === "shallow";
  const villageOverride = villageTerrainOverride(wx, wy);
  if (villageOverride) {
    if (!wet) return villageOverride;
    return STREET_TILES.has(villageOverride) ? bridgeAcrossStreet(wx, wy) : waterBand;
  }
  const roadInfo = nearestRoadInfo(wx, wy);
  if (roadInfo.segment && roadInfo.distance < TILE * 0.6) {
    if (wet) return roadInfo.segment.orientation === "horizontal" ? "bridgeH" : "bridgeV";
    return "path";
  }
  if (wet) return waterBand;
  const seedVein = noiseKey("terrain:vein");
  if (waterBand === "beach") return shoreTileAt(wx, wy, randomValue, seedVein);
  if (waterBand === "bank") {
    const vein = smoothNoise(wx * 0.0058 - 13, wy * 0.0058 + 29, seedVein);
    if (temperatureAt(wx, wy) < 0.25) return randomValue > 0.5 ? "rock" : "tundra";
    if (rainfallAt(wx, wy) < 0.3) return vein > 0.5 ? "sand" : "meadow";
    return vein > 0.55 ? "marsh" : randomValue > 0.5 ? "meadow" : "grass2";
  }
  if (roadInfo.segment && roadInfo.distance < TILE * 1.6) {
    return smoothNoise(wx * 0.0058 - 13, wy * 0.0058 + 29, seedVein) > 0.58 ? "dirt" : clearedGroundAt(wx, wy);
  }
  const terrain = biomeTileAt(wx, wy, randomValue, noiseKey("terrain:patch"), seedVein);
  // Settled ground has been cleared of trees, boulders and bog.
  if (BLOCKING_TERRAIN.has(terrain) || TREE_TERRAIN.has(terrain) || terrain === "marsh" || terrain === "shallow" || terrain === "mud" || terrain === "ice") {
    for (const settlement of chunkScope(worldToChunk(wx), worldToChunk(wy)).settlements) {
      if (insideFootprint(settlement, wx, wy)) return clearedGroundAt(wx, wy);
    }
  }
  return terrain;
}

function makeStructure(random, cx, cy, index, attempt = 0) {
  const palette = randomChoice(random, buildingPalettes);
  const w = (random() > 0.72 ? 4 : 3) * TILE;
  const h = (random() > 0.68 ? 4 : 3) * TILE;
  const chunkLeft = cx * CHUNK_SIZE;
  const chunkTop = cy * CHUNK_SIZE;
  const roadAnchor = nearestRoadInfo(chunkLeft + CHUNK_SIZE / 2, chunkTop + CHUNK_SIZE / 2);
  const orientation = roadAnchor.segment?.orientation || (random() > 0.5 ? "horizontal" : "vertical");
  let x = chunkLeft + TILE * 5;
  let y = chunkTop + TILE * 5;
  if (orientation === "vertical") {
    const roadX = roadAnchor.segment ? roadAnchor.point.x : chunkLeft + CHUNK_SIZE / 2;
    const side = (index + attempt) % 2 === 0 ? 1 : -1;
    x = roadX + side * (TILE * (3 + Math.floor(random() * 2)));
    y = chunkTop + TILE * (3 + ((index * 3 + attempt) % 15));
  } else {
    const roadY = roadAnchor.segment ? roadAnchor.point.y : chunkTop + CHUNK_SIZE / 2;
    const side = (index + attempt) % 2 === 0 ? 1 : -1;
    x = chunkLeft + TILE * (3 + ((index * 3 + attempt) % 15));
    y = roadY + side * (TILE * (3 + Math.floor(random() * 2)));
  }
  x += (random() - 0.5) * TILE;
  y += (random() - 0.5) * TILE;

  const typeRoll = random();
  let kind = "Cottage";
  if (typeRoll > 0.78) kind = "Barn";
  else if (typeRoll > 0.6) kind = "Store";
  else if (typeRoll < 0.16) kind = "Ruin";

  return {
    x: Math.round(x / TILE) * TILE,
    y: Math.round(y / TILE) * TILE,
    w,
    h,
    kind,
    palette,
    doorSide: orientation === "vertical" ? (x < (roadAnchor.point?.x || chunkLeft + CHUNK_SIZE / 2) ? "east" : "west") : (y < (roadAnchor.point?.y || chunkTop + CHUNK_SIZE / 2) ? "south" : "north"),
  };
}

function setTileAtWorld(tiles, cx, cy, tx, ty, terrain) {
  const localX = tx - cx * CHUNK_TILES;
  const localY = ty - cy * CHUNK_TILES;
  if (localX >= 0 && localX < CHUNK_TILES && localY >= 0 && localY < CHUNK_TILES) {
    tiles[localY][localX] = terrain;
  }
}

function stampChunkPath(tiles, cx, cy, startTx, startTy, endTx, endTy) {
  let tx = startTx;
  let ty = startTy;
  setTileAtWorld(tiles, cx, cy, tx, ty, "path");
  while (tx !== endTx) {
    tx += endTx > tx ? 1 : -1;
    setTileAtWorld(tiles, cx, cy, tx, ty, "path");
  }
  while (ty !== endTy) {
    ty += endTy > ty ? 1 : -1;
    setTileAtWorld(tiles, cx, cy, tx, ty, "path");
  }
}

function assignStructurePath(structure, tiles, cx, cy) {
  assignBuildingDoor(structure);
  const road = nearestRoadInfo(structure.entryX, structure.entryY);
  if (!road.segment) return;
  const targetTx = Math.floor(road.point.x / TILE);
  const targetTy = Math.floor(road.point.y / TILE);
  stampChunkPath(tiles, cx, cy, structure.entryTx, structure.entryTy, targetTx, targetTy);
}

function structureBounds(structure, margin = TILE * 1.15) {
  return {
    left: structure.x - margin,
    top: structure.y - margin,
    right: structure.x + structure.w + margin,
    bottom: structure.y + structure.h + margin,
  };
}

function boundsOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function tileAtWorld(tiles, cx, cy, x, y) {
  const tx = Math.floor((x - cx * CHUNK_SIZE) / TILE);
  const ty = Math.floor((y - cy * CHUNK_SIZE) / TILE);
  return tiles[ty]?.[tx] || "water";
}

function terrainIsWalkable(terrain) {
  return !BLOCKING_TERRAIN.has(terrain);
}

function hasWaterNear(tiles, cx, cy, x, y, radiusTiles) {
  for (let oy = -radiusTiles; oy <= radiusTiles; oy += 1) {
    for (let ox = -radiusTiles; ox <= radiusTiles; ox += 1) {
      if (tileAtWorld(tiles, cx, cy, x + ox * TILE, y + oy * TILE) === "water") return true;
    }
  }
  return false;
}

function pointInsidePenInterior(x, y, pens, margin = TILE * 0.2) {
  return (pens || []).some((pen) => (
    x > pen.x - margin
    && x < pen.x + pen.w + margin
    && y > pen.y - margin
    && y < pen.y + pen.h + margin
  ));
}

function structureTerrainIsClear(candidate, tiles, cx, cy) {
  const bounds = structureBounds(candidate, TILE * 3);
  for (let y = bounds.top; y <= bounds.bottom; y += TILE) {
    for (let x = bounds.left; x <= bounds.right; x += TILE) {
      if (tileAtWorld(tiles, cx, cy, x, y) === "water") return false;
    }
  }
  const footprint = structureBounds(candidate, TILE * 0.2);
  for (let y = footprint.top; y <= footprint.bottom; y += TILE) {
    for (let x = footprint.left; x <= footprint.right; x += TILE) {
      if (!terrainIsWalkable(tileAtWorld(tiles, cx, cy, x, y))) return false;
    }
  }
  return true;
}

function pointCollidesWithStructure(x, y, structures, margin = TILE * 0.7) {
  return structures.some((structure) => {
    const insideX = x > structure.x - margin && x < structure.x + structure.w + margin;
    const insideY = y > structure.y - margin && y < structure.y + structure.h + margin;
    return insideX && insideY;
  });
}

function pointIsClearInChunk(x, y, chunk, options = {}) {
  const terrain = tileAtWorld(chunk.tiles, chunk.cx, chunk.cy, x, y);
  if (!terrainIsWalkable(terrain)) return false;
  if (hasWaterNear(chunk.tiles, chunk.cx, chunk.cy, x, y, options.waterBuffer ?? 1)) return false;
  if (options.avoidPens && pointInsidePenInterior(x, y, chunk.pens || [])) return false;
  if (pointCollidesWithStructure(x, y, chunk.structures, options.structureMargin ?? TILE * 0.7)) return false;
  return true;
}

function findClearPointInChunk(random, chunk, preferred, options = {}) {
  if (preferred && pointIsClearInChunk(preferred.x, preferred.y, chunk, options)) return preferred;
  if (options.pen) {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const x = snapToTileCenter(options.pen.x + TILE * 0.8 + random() * Math.max(TILE, options.pen.w - TILE * 1.6));
      const y = snapToTileCenter(options.pen.y + TILE * 0.8 + random() * Math.max(TILE, options.pen.h - TILE * 1.6));
      if (pointIsClearInChunk(x, y, chunk, options)) return { x, y };
    }
  }
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const x = chunk.cx * CHUNK_SIZE + snapToTileCenter(TILE * 2 + random() * (CHUNK_SIZE - TILE * 4));
    const y = chunk.cy * CHUNK_SIZE + snapToTileCenter(TILE * 2 + random() * (CHUNK_SIZE - TILE * 4));
    if (pointIsClearInChunk(x, y, chunk, options)) return { x, y };
  }
  return {
    x: chunk.cx * CHUNK_SIZE + CHUNK_SIZE / 2,
    y: chunk.cy * CHUNK_SIZE + CHUNK_SIZE / 2,
  };
}

function findNearbyClearPointInChunk(random, chunk, preferred, radiusTiles = 3, options = {}) {
  if (!preferred) return findClearPointInChunk(random, chunk, preferred, options);
  const baseTx = Math.floor(preferred.x / TILE);
  const baseTy = Math.floor(preferred.y / TILE);
  const candidates = [];
  for (let dy = -radiusTiles; dy <= radiusTiles; dy += 1) {
    for (let dx = -radiusTiles; dx <= radiusTiles; dx += 1) {
      const distance = Math.abs(dx) + Math.abs(dy);
      if (distance > radiusTiles) continue;
      const tx = baseTx + dx;
      const ty = baseTy + dy;
      candidates.push({
        x: tx * TILE + TILE / 2,
        y: ty * TILE + TILE / 2,
        distance: Math.hypot(dx, dy) + random() * 0.08,
      });
    }
  }
  candidates.sort((a, b) => a.distance - b.distance);
  for (const candidate of candidates) {
    if (worldToChunk(candidate.x) !== chunk.cx || worldToChunk(candidate.y) !== chunk.cy) continue;
    if (options.pen) {
      const insidePen = candidate.x > options.pen.x + TILE * 0.45
        && candidate.x < options.pen.x + options.pen.w - TILE * 0.45
        && candidate.y > options.pen.y + TILE * 0.45
        && candidate.y < options.pen.y + options.pen.h - TILE * 0.45;
      if (!insidePen) continue;
    }
    if (pointIsClearInChunk(candidate.x, candidate.y, chunk, options)) return candidate;
  }
  return findClearPointInChunk(random, chunk, preferred, options);
}

function moveEntityTo(entity, point) {
  entity.x = point.x;
  entity.y = point.y;
  entity.fromX = point.x;
  entity.fromY = point.y;
  entity.targetX = point.x;
  entity.targetY = point.y;
}

function settleEntityInChunk(entity, random, chunk, options = {}) {
  const point = findNearbyClearPointInChunk(random, chunk, { x: entity.x, y: entity.y }, options.radiusTiles || 3, options);
  moveEntityTo(entity, point);
  if (entity.anchorX !== undefined && entity.anchorY !== undefined && !options.keepAnchor) {
    entity.anchorX = point.x;
    entity.anchorY = point.y;
  }
}

function structureIsClear(candidate, structures, tiles, cx, cy) {
  const protectedCenter = {
    left: -TILE * 1.2,
    top: -TILE * 1.2,
    right: TILE * 2.2,
    bottom: TILE * 2.2,
  };
  if (boundsOverlap(structureBounds(candidate, TILE * 0.25), protectedCenter)) return false;
  if (!structureTerrainIsClear(candidate, tiles, cx, cy)) return false;
  const candidateBounds = structureBounds(candidate, TILE * 1.35);
  return structures.every((structure) => !boundsOverlap(candidateBounds, structureBounds(structure)));
}

function makeNpc(random, cx, cy, index, nearStructure, areaProfile) {
  const name = `${randomChoice(random, firstNames)} ${randomChoice(random, surnames)}`;
  const role = randomChoice(random, roles);
  const mood = randomChoice(random, moods);
  const ancestry = weightedChoice(random, ancestryWeights[areaProfile.id] || ancestryWeights.road);
  const gender = weightedChoice(random, genderWeights[areaProfile.id] || genderWeights.road);
  const personality = weightedChoice(random, mbtiWeights);
  const dc = 9 + Math.floor(random() * 7);
  const hook = randomChoice(random, hooks);
  const secret = randomChoice(random, secrets);
  const hasFullDialogue = random() < (areaProfile.id === "village" ? 0.28 : 0.18)
    || role === "Watch Captain"
    || role === "Hedge Healer";
  const x = nearStructure
    ? (nearStructure.entryX || (nearStructure.x + nearStructure.w / 2)) + (random() - 0.5) * 60
    : cx * CHUNK_SIZE + 120 + random() * (CHUNK_SIZE - 240);
  const y = nearStructure
    ? (nearStructure.entryY || (nearStructure.y + nearStructure.h)) + (random() - 0.5) * 60
    : cy * CHUNK_SIZE + 120 + random() * (CHUNK_SIZE - 240);
  const snappedX = snapToTileCenter(x);
  const snappedY = snapToTileCenter(y);

  return {
    id: `${cx},${cy}:${index}`,
    name,
    role,
    mood,
    ancestry,
    gender,
    personality,
    areaId: areaProfile.id,
    dc,
    hook,
    secret,
    hasFullDialogue,
    x: snappedX,
    y: snappedY,
    fromX: snappedX,
    fromY: snappedY,
    targetX: snappedX,
    targetY: snappedY,
    anchorX: snappedX,
    anchorY: snappedY,
    moveProgress: 0,
    moving: false,
    facing: randomChoice(random, ["up", "down", "left", "right"]),
    wander: random() < 0.28,
    wait: 0.7 + random() * 3.8,
    talked: false,
    helped: false,
    revealed: false,
    interacted: false,
    lineIndex: 0,
    speech: "",
    speechTimer: 0,
    trust: 0,
    homeName: nearStructure?.label || nearStructure?.kind || `${areaProfile.name} Cottage`,
    workName: nearStructure?.kind || areaProfile.name,
    district: areaProfile.name,
    serviceTags: roleServices[role] || [],
    goods: buildTradeInventory(role, random),
    appearance: makeAppearance(random, ancestry, gender, role),
  };
}

function makeAnimal(random, cx, cy, index, areaProfile) {
  const type = weightedChoice(random, animalWeights[areaProfile.id] || animalWeights.road);
  const x = cx * CHUNK_SIZE + TILE * 2 + random() * (CHUNK_SIZE - TILE * 4);
  const y = cy * CHUNK_SIZE + TILE * 2 + random() * (CHUNK_SIZE - TILE * 4);
  return {
    id: `${cx},${cy}:animal:${index}`,
    type,
    x: snapToTileCenter(x),
    y: snapToTileCenter(y),
    fromX: snapToTileCenter(x),
    fromY: snapToTileCenter(y),
    targetX: snapToTileCenter(x),
    targetY: snapToTileCenter(y),
    moveProgress: 0,
    moving: false,
    facing: randomChoice(random, ["up", "down", "left", "right"]),
    wander: random() < 0.55,
    wait: 0.5 + random() * 4,
    bob: random() * Math.PI * 2,
    pen: null,
    speech: "",
    speechTimer: 0,
  };
}

function makePen(random, structure, index) {
  const side = index % 2 === 0 ? 1 : -1;
  const w = 4 * TILE;
  const h = 3 * TILE;
  const x = Math.round((structure.x + side * (structure.w + TILE * 1.5)) / TILE) * TILE;
  const y = Math.round((structure.y + structure.h - h + random() * TILE) / TILE) * TILE;
  return { x, y, w, h };
}

function penIsClear(pen, chunk, structures, pens) {
  const bounds = {
    left: pen.x - TILE,
    top: pen.y - TILE,
    right: pen.x + pen.w + TILE,
    bottom: pen.y + pen.h + TILE,
  };
  for (let y = bounds.top; y <= bounds.bottom; y += TILE) {
    for (let x = bounds.left; x <= bounds.right; x += TILE) {
      if (tileAtWorld(chunk.tiles, chunk.cx, chunk.cy, x, y) === "water") return false;
    }
  }
  const penBounds = { left: pen.x, top: pen.y, right: pen.x + pen.w, bottom: pen.y + pen.h };
  if (structures.some((structure) => boundsOverlap(penBounds, structureBounds(structure, TILE * 0.4)))) return false;
  if (pens.some((other) => boundsOverlap(penBounds, { left: other.x - TILE, top: other.y - TILE, right: other.x + other.w + TILE, bottom: other.y + other.h + TILE }))) return false;
  return true;
}

function makePennedAnimal(random, pen, index) {
  const type = weightedChoice(random, [["cow", 34], ["horse", 26], ["sheep", 18], ["goat", 12], ["pig", 10]]);
  const x = snapToTileCenter(pen.x + TILE + random() * Math.max(TILE, pen.w - TILE * 2));
  const y = snapToTileCenter(pen.y + TILE + random() * Math.max(TILE, pen.h - TILE * 2));
  return {
    id: `pen:${pen.x}:${pen.y}:${index}`,
    type,
    x,
    y,
    fromX: x,
    fromY: y,
    targetX: x,
    targetY: y,
    moveProgress: 0,
    moving: false,
    facing: randomChoice(random, ["up", "down", "left", "right"]),
    wander: true,
    wait: 0.5 + random() * 3,
    bob: random() * Math.PI * 2,
    pen,
    speech: "",
    speechTimer: 0,
  };
}

function makeHostile(random, cx, cy, index, areaProfile, chunk) {
  const pool = hostileProfiles[areaProfile.id] || hostileProfiles.road;
  const point = findClearPointInChunk(random, chunk, null, { waterBuffer: 2, structureMargin: TILE * 1.2 });
  const profile = scaleFoe(randomChoice(random, pool), dangerTierAt(point.x, point.y));
  return {
    id: `${cx},${cy}:hostile:${index}`,
    kind: profile.kind,
    name: profile.kind,
    x: point.x,
    y: point.y,
    fromX: point.x,
    fromY: point.y,
    targetX: point.x,
    targetY: point.y,
    anchorX: point.x,
    anchorY: point.y,
    moveProgress: 0,
    moving: false,
    facing: randomChoice(random, ["up", "down", "left", "right"]),
    wander: true,
    wait: 0.8 + random() * 3.6,
    hp: profile.hp,
    maxHp: profile.hp,
    ac: profile.ac,
    attackBonus: profile.attack,
    damage: profile.damage,
    xpReward: profile.xp,
    intent: profile.intent,
    speech: "",
    speechTimer: 0,
    inCombat: false,
  };
}


// Terrain is generated separately from a chunk's buildings and creatures: the
// renderer needs its neighbours' tiles to blend edges, not their inhabitants.
// Land is worked out a row at a time, so that it can be spread over several frames.
const growingTerrain = new Map();

function startChunkTerrain(cx, cy) {
  const areaProfile = getAreaProfile(cx, cy);
  const random = mulberry32(hashString(`${worldSeed}:waymark:${cx}:${cy}`));
  const grainSeed = noiseKey("tile-grain");
  const detailSeed = noiseKey("tile-detail");
  // Open ocean far from any shore needs no working out at all.
  const left = cx * CHUNK_SIZE;
  const top = cy * CHUNK_SIZE;
  const deepSea = landHeightAt(left, top) < -0.04 && landHeightAt(left + CHUNK_SIZE, top) < -0.04
    && landHeightAt(left, top + CHUNK_SIZE) < -0.04 && landHeightAt(left + CHUNK_SIZE, top + CHUNK_SIZE) < -0.04;
  return { cx, cy, tiles: [], grains: [], random, areaProfile, landTiles: 0, seed: worldSeed, grainSeed, detailSeed, deepSea };
}

// Works until the time given. True once the land is ready.
function growChunkTerrain(cx, cy, until = Infinity) {
  const key = chunkKey(cx, cy);
  if (chunkTerrain.has(key)) return true;
  let part = growingTerrain.get(key);
  if (!part || part.seed !== worldSeed) {
    if (growingTerrain.size > 40) growingTerrain.clear();
    part = startChunkTerrain(cx, cy);
    growingTerrain.set(key, part);
  }
  const { tiles, grains, grainSeed, detailSeed, deepSea } = part;
  for (let ty = tiles.length; ty < CHUNK_TILES; ty += 1) {
    if (until !== Infinity && performance.now() >= until) return false;
    const row = [];
    const grainRow = [];
    for (let tx = 0; tx < CHUNK_TILES; tx += 1) {
      const gridX = cx * CHUNK_TILES + tx;
      const gridY = cy * CHUNK_TILES + ty;
      if (deepSea) {
        row.push("water");
      } else {
        const wx = gridX * TILE + TILE / 2;
        const wy = gridY * TILE + TILE / 2;
        // A value per tile, never one shared by a grid of another size: two grids that
        // nearly line up beat against each other and draw bands across the ground.
        const terrain = baseTerrain(wx, wy, latticeHash(gridX, gridY, detailSeed) / 4294967295);
        if (terrain !== "water") part.landTiles += 1;
        row.push(terrain);
      }
      grainRow.push(latticeHash(gridX, gridY, grainSeed));
    }
    tiles.push(row);
    grains.push(grainRow);
  }
  growingTerrain.delete(key);
  chunkTerrain.set(key, { cx, cy, tiles, grains, random: part.random, areaProfile: part.areaProfile, landTiles: part.landTiles });
  return true;
}

function generateChunkTerrain(cx, cy) {
  growChunkTerrain(cx, cy);
  return chunkTerrain.get(chunkKey(cx, cy));
}

// Roads belong to travellers: nothing is built across one.
function structureSitsOnRoad(structure) {
  const margin = TILE;
  for (let y = structure.y - margin; y <= structure.y + structure.h + margin; y += TILE) {
    for (let x = structure.x - margin; x <= structure.x + structure.w + margin; x += TILE) {
      if (nearestRoadInfo(x, y).distance < TILE * 1.1) return true;
    }
  }
  return false;
}

function generateChunk(cx, cy) {
  const key = chunkKey(cx, cy);
  if (chunks.has(key)) return chunks.get(key);

  const { tiles, grains, random, areaProfile, landTiles } = generateChunkTerrain(cx, cy);

  // Water with barely a rock showing has nobody living on it.
  if (landTiles < 60) {
    const empty = { cx, cy, tiles, grains, structures: [], pens: [], npcs: [], animals: [], hostiles: [], areaProfile, signs: [], sites: [], dungeon: null };
    chunks.set(key, empty);
    return empty;
  }

  const nearVillage = chunkContainsVillage(cx, cy);
  const structureChance = areaProfile.id === "road" || areaProfile.id === "fields" ? 0.25 : areaProfile.id === "river" ? 0.14 : 0.06;
  let structures = [];
  let pens = [];
  let npcs = [];
  let animals = [];
  if (nearVillage) {
    const villageSlice = villageEntitiesForChunk(cx, cy);
    structures = villageSlice.structures;
    pens = villageSlice.pens;
    npcs = villageSlice.npcs;
    animals = villageSlice.animals;
    const villageChunk = { cx, cy, tiles, grains, structures, pens, areaProfile };
    for (const npc of npcs) {
      settleEntityInChunk(npc, random, villageChunk, {
        radiusTiles: 3,
        waterBuffer: 1,
        structureMargin: TILE * 0.65,
        avoidPens: true,
      });
    }
    for (const animal of animals) {
      if (animal.pen) {
        settleEntityInChunk(animal, random, villageChunk, {
          radiusTiles: 2,
          waterBuffer: 0,
          structureMargin: TILE * 0.4,
          pen: animal.pen,
          keepAnchor: true,
        });
      } else {
        settleEntityInChunk(animal, random, villageChunk, {
          radiusTiles: 2,
          waterBuffer: 1,
          structureMargin: TILE * 0.6,
          avoidPens: true,
        });
      }
    }
  } else {
    const roadNearby = nearestRoadInfo(cx * CHUNK_SIZE + CHUNK_SIZE / 2, cy * CHUNK_SIZE + CHUNK_SIZE / 2).distance < TILE * 5.5;
    const structureCount = roadNearby && random() < structureChance ? 1 + (random() > 0.88 ? 1 : 0) : 0;
    for (let i = 0; i < structureCount; i += 1) {
      for (let attempt = 0; attempt < 18; attempt += 1) {
        const candidate = makeStructure(random, cx, cy, i, attempt);
        if (structureIsClear(candidate, structures, tiles, cx, cy) && !structureSitsOnRoad(candidate)) {
          candidate.label = candidate.kind;
          assignStructurePath(candidate, tiles, cx, cy);
          structures.push(candidate);
          break;
        }
      }
    }

    const draftChunk = { cx, cy, tiles, grains, structures, areaProfile };
    if (areaProfile.id === "fields" || areaProfile.id === "road") {
      for (let i = 0; i < structures.length; i += 1) {
        const structure = structures[i];
        if ((structure.kind === "Cottage" || structure.kind === "Barn" || structure.kind === "Store") && random() < 0.38) {
          const candidate = makePen(random, structure, i);
          if (penIsClear(candidate, draftChunk, structures, pens)) pens.push(candidate);
        }
      }
    }

    const npcCount = structures.length > 0 && random() > 0.82 ? 1 : 0;
    for (let i = 0; i < npcCount; i += 1) {
      const npc = makeNpc(random, cx, cy, i, structures[i % Math.max(1, structures.length)], areaProfile);
      settleEntityInChunk(npc, random, draftChunk, { radiusTiles: 3, waterBuffer: 2, avoidPens: true });
      npcs.push(npc);
    }

    const animalCount = random() > 0.52 ? 1 + Math.floor(random() * 2) : 0;
    for (let i = 0; i < animalCount; i += 1) {
      const animal = makeAnimal(random, cx, cy, i, areaProfile);
      settleEntityInChunk(animal, random, draftChunk, { radiusTiles: 2, waterBuffer: 1, structureMargin: TILE, avoidPens: true });
      if (pointIsClearInChunk(animal.x, animal.y, draftChunk, {})) animals.push(animal);
    }
    for (const pen of pens) {
      const pennedCount = 1 + Math.floor(random() * 2);
      for (let i = 0; i < pennedCount; i += 1) {
        animals.push(makePennedAnimal(random, pen, i));
      }
    }
  }

  const draftChunk = { cx, cy, tiles, grains, structures, areaProfile };
  const hostiles = [];
  if (!nearVillage && areaProfile.id !== "village" && random() > (areaProfile.id === "road" ? 0.86 : 0.68)) {
    const hostileCount = 1 + Math.floor(random() * (areaProfile.id === "mountains" ? 2 : 1));
    for (let i = 0; i < hostileCount; i += 1) {
      const lead = makeHostile(random, cx, cy, i, areaProfile, draftChunk);
      for (const hostile of expandWorldHostile(lead, draftChunk)) {
        if (!worldMemory.defeated[hostile.id] && pointIsClearInChunk(hostile.x, hostile.y, draftChunk, {})) hostiles.push(hostile);
      }
    }
  }

  // Anyone who left to travel with you isn't here any more.
  const gone = worldMemory.recruited || {};
  const keep = (list) => list.filter((entry) => !gone[entry.id] && !worldMemory.defeated[entry.id]);
  const chunk = { cx, cy, tiles, grains, structures, pens, npcs: keep(npcs), animals: keep(animals), hostiles: keep(hostiles), areaProfile };
  decorateChunk(chunk);
  chunks.set(key, chunk);
  return chunk;
}

function preloadChunks() {
  const pcx = worldToChunk(player.x);
  const pcy = worldToChunk(player.y);
  const viewWidth = window.innerWidth / Math.min(cameraZoom, targetZoom);
  const viewHeight = window.innerHeight / Math.min(cameraZoom, targetZoom);
  // Only what the window can actually show: it's far wider than it is tall.
  const radiusX = Math.max(LOAD_RADIUS, Math.ceil(viewWidth / (CHUNK_SIZE * 2)) + 1);
  const radiusY = Math.max(LOAD_RADIUS, Math.ceil(viewHeight / (CHUNK_SIZE * 2)) + 1);
  const signature = `${pcx},${pcy},${radiusX},${radiusY}`;
  if (signature === chunkViewSignature) return;
  chunkViewSignature = signature;
  unloadFarChunks(pcx, pcy, radiusX, radiusY);
  visibleChunkKeys.clear();
  chunkQueue.length = 0;
  for (let cy = pcy - radiusY; cy <= pcy + radiusY; cy += 1) {
    for (let cx = pcx - radiusX; cx <= pcx + radiusX; cx += 1) {
      const key = chunkKey(cx, cy);
      visibleChunkKeys.add(key);
      if (chunks.has(key)) continue;
      if (Math.abs(cx - pcx) <= 1 && Math.abs(cy - pcy) <= 1) generateChunk(cx, cy);
      else chunkQueue.push({ cx, cy, distance: (cx - pcx) ** 2 + (cy - pcy) ** 2 });
    }
  }
  // Farthest first, because the pump takes work from the end of the list.
  chunkQueue.sort((a, b) => b.distance - a.distance);
}

// Fills in the rest of the view a few milliseconds per frame, nearest chunks first.
// How long that took this frame, so that painting the ground can take less.
let landWorkMs = 0;

function pumpChunkQueue(budgetMs) {
  const start = performance.now();
  try {
    buildQueuedChunks(start, budgetMs);
  } finally {
    landWorkMs = performance.now() - start;
  }
}

function buildQueuedChunks(start, budgetMs) {
  while (chunkQueue.length > 0 && performance.now() - start < budgetMs) {
    const next = chunkQueue[chunkQueue.length - 1];
    if (!isTestChunk(next.cx, next.cy) && !growChunkTerrain(next.cx, next.cy, start + budgetMs)) return;
    chunkQueue.pop();
    generateChunk(next.cx, next.cy);
  }
}

function isBlocked(x, y, options = {}) {
  if (gameMode === "tavern" && !options.world) {
    return isTavernBlocked(x, y, options);
  }
  if (gameMode === "dungeon" && !options.world) {
    return isDungeonBlocked(x, y, options);
  }

  const cx = worldToChunk(x);
  const cy = worldToChunk(y);
  const chunk = generateChunk(cx, cy);
  const tx = Math.floor((x - cx * CHUNK_SIZE) / TILE);
  const ty = Math.floor((y - cy * CHUNK_SIZE) / TILE);
  const terrain = chunk.tiles[ty]?.[tx];
  if (!terrainIsWalkable(terrain)) {
    return true;
  }

  for (let ncy = cy - 1; ncy <= cy + 1; ncy += 1) for (let ncx = cx - 1; ncx <= cx + 1; ncx += 1) {
    const nearby = chunks.get(chunkKey(ncx, ncy));
    if (!nearby) continue;
    for (const structure of nearby.structures) {
      const insideX = x > structure.x - PLAYER_RADIUS && x < structure.x + structure.w + PLAYER_RADIUS;
      const insideY = y > structure.y - PLAYER_RADIUS && y < structure.y + structure.h + PLAYER_RADIUS;
      if (insideX && insideY) return true;
    }
    for (const npc of nearby.npcs) {
      if (options.ignore === npc || options.ignoreNpcs) continue;
      if (Math.hypot(npc.x - x, npc.y - y) < PLAYER_RADIUS * 1.6) return true;
    }
    for (const animal of nearby.animals || []) {
      if (options.ignore === animal || options.ignoreAnimals || animal.inCombat) continue;
      if (Math.hypot(animal.x - x, animal.y - y) < PLAYER_RADIUS * 1.25) return true;
    }
    for (const hostile of nearby.hostiles || []) {
      if (options.ignore === hostile || options.ignoreHostiles) continue;
      if (hostile.defeated) continue;
      if (Math.hypot(hostile.x - x, hostile.y - y) < PLAYER_RADIUS * 1.45) return true;
    }
    for (const site of nearby.sites || []) {
      if (site.solid && Math.hypot(site.x - x, site.y - y) < site.solid) return true;
    }
    for (const pen of nearby.pens || []) {
      const insideX = x > pen.x && x < pen.x + pen.w;
      const insideY = y > pen.y && y < pen.y + pen.h;
      const nearFenceX = Math.min(Math.abs(x - pen.x), Math.abs(x - (pen.x + pen.w))) < PLAYER_RADIUS;
      const nearFenceY = Math.min(Math.abs(y - pen.y), Math.abs(y - (pen.y + pen.h))) < PLAYER_RADIUS;
      if ((insideX && nearFenceY) || (insideY && nearFenceX)) return true;
    }
  }

  return false;
}

function isDungeonBlocked(x, y, options = {}) {
  if (!dungeonState) return true;
  const tx = Math.floor(x / TILE);
  const ty = Math.floor(y / TILE);
  if (tx < 0 || ty < 0 || tx >= dungeonState.size.w || ty >= dungeonState.size.h) return true;
  const tile = dungeonState.tiles[ty]?.[tx] || "wall";
  if (tile === "wall") return true;
  if (dungeonState.chest && !options.ignoreChest && Math.hypot(dungeonState.chest.x - x, dungeonState.chest.y - y) < PLAYER_RADIUS * 1.25) {
    return true;
  }
  for (const hostile of dungeonState.hostiles) {
    if (hostile.defeated || options.ignore === hostile || options.ignoreHostiles) continue;
    if (Math.hypot(hostile.x - x, hostile.y - y) < PLAYER_RADIUS * 1.45) return true;
  }
  return false;
}

function isTavernBlocked(x, y, options = {}) {
  const tx = Math.floor(x / TILE);
  const ty = Math.floor(y / TILE);
  if (tx < 1 || ty < 1 || tx >= tavernSize.w - 1 || ty >= tavernSize.h - 1) return true;
  const furniture = room ? room.solids : [
    { x: 1, y: 1, w: 14, h: 1 },
    { x: 6, y: 3, w: 5, h: 1 },
    { x: 3, y: 5, w: 2, h: 2 },
    { x: 8, y: 6, w: 2, h: 2 },
    { x: 12, y: 5, w: 2, h: 2 },
  ];
  for (const item of furniture) {
    if (tx >= item.x && tx < item.x + item.w && ty >= item.y && ty < item.y + item.h) return true;
  }
  if (!room && options.ignore !== tavernkeeper && Math.hypot(tavernkeeper.x - x, tavernkeeper.y - y) < PLAYER_RADIUS * 1.55) return true;
  for (const patron of tavernPatrons) {
    if (options.ignore === patron) continue;
    if (Math.hypot(patron.x - x, patron.y - y) < PLAYER_RADIUS * 1.55) return true;
  }
  return false;
}

function directionIsHeld(direction) {
  return Object.entries(movementKeys).some(([key, value]) => value === direction && keys.has(key));
}

// A quick tap still counts if it lands while the last step is finishing.
const TAP_MEMORY_MS = 280;
const tappedDirections = new Map();

function directionIsWanted(direction) {
  return directionIsHeld(direction) || performance.now() - (tappedDirections.get(direction) ?? -Infinity) < TAP_MEMORY_MS;
}

// Which of two opposite directions is wanted: the newer one if it's both.
function wantedOf(a, b) {
  if (queuedDirection === b && directionIsWanted(b)) return b;
  return directionIsWanted(a) ? a : directionIsWanted(b) ? b : null;
}

// Can the hero go one square this way? Diagonals follow the same rule as in a fight: no
// cutting the corner of a wall, but you can pass beside a person.
function stepIsClear(dx, dy, options = {}) {
  const x = snapToTileCenter(player.x);
  const y = snapToTileCenter(player.y);
  if (isBlocked(x + dx * TILE, y + dy * TILE, options)) return false;
  const tx = Math.floor(x / TILE);
  const ty = Math.floor(y / TILE);
  const fenced = (ax, ay, bx, by) => gameMode === "world" && typeof fenceBetweenTiles === "function" && fenceBetweenTiles(ax, ay, bx, by);
  if (!dx || !dy) return !fenced(tx, ty, tx + dx, ty + dy);
  const solid = { ignoreNpcs: true, ignoreAnimals: true, ignoreHostiles: true };
  return !isBlocked(x + dx * TILE, y, solid) && !isBlocked(x, y + dy * TILE, solid)
    && !fenced(tx, ty, tx + dx, ty) && !fenced(tx, ty, tx, ty + dy)
    && !fenced(tx + dx, ty, tx + dx, ty + dy) && !fenced(tx, ty + dy, tx + dx, ty + dy);
}

function beginStep(dx, dy, options = {}) {
  player.facing = dx < 0 ? "left" : dx > 0 ? "right" : dy < 0 ? "up" : "down";
  if (!stepIsClear(dx, dy, options)) return false;
  player.fromX = snapToTileCenter(player.x);
  player.fromY = snapToTileCenter(player.y);
  player.targetX = player.fromX + dx * TILE;
  player.targetY = player.fromY + dy * TILE;
  // A diagonal is further, so it takes longer: the pace stays the same.
  player.stepLength = Math.hypot(dx, dy);
  player.moveProgress = 0;
  player.moving = true;
  fxStep();
  return true;
}

function startTileMove(direction) {
  const vector = directionVectors[direction];
  if (vector) beginStep(vector.x, vector.y);
}

// Hold a direction and after three squares the walk becomes a run.
const RUN_AFTER_STEPS = 3;
const RUN_SPEED = 1.7;

function heroPace() {
  return player.sneaking ? 0.5 : player.running ? RUN_SPEED : 1;
}

function stopRunning() {
  player.stepsInRow = 0;
  player.running = false;
}

// Leaning on somebody who's in the way: after a moment you squeeze past.
const SQUEEZE_AFTER = 0.35;
let leaning = 0;

function squeezePast(vector, delta) {
  const solid = { ignoreNpcs: true, ignoreAnimals: true };
  const x = snapToTileCenter(player.x) + vector.x * TILE;
  const y = snapToTileCenter(player.y) + vector.y * TILE;
  const waiting = typeof stories !== "undefined" && stories.near.some((person) => Math.hypot(person.x - x, person.y - y) < 20);
  if (gameMode !== "world" || waiting || !stepIsClear(vector.x, vector.y, solid)) {
    leaning = 0;
    return;
  }
  leaning += delta;
  if (leaning < SQUEEZE_AFTER) return;
  leaning = 0;
  beginStep(vector.x, vector.y, solid);
}

// Takes the next square. Two directions make a diagonal, and if that's blocked you slide
// along whatever is in the way.
function takeNextStep(delta) {
  // Up is always up the screen, whichever way you're looking.
  const spin = (id) => (id && turnNow() ? spinFacing(id, -turnNow()) : id);
  const newestKey = queuedDirection;
  const keyUp = wantedOf("up", "down");
  const upright = spin(keyUp);
  const sideways = spin(wantedOf("left", "right"));
  tappedDirections.clear();
  if (!upright && !sideways) {
    leaning = 0;
    return typeof takeWalkStep === "function" && takeWalkStep();
  }
  if (typeof cancelWalk === "function") cancelWalk();
  const newest = upright && newestKey === keyUp ? upright : sideways || upright;
  if (upright && sideways) {
    const dx = directionVectors[sideways].x + directionVectors[upright].x;
    const dy = directionVectors[sideways].y + directionVectors[upright].y;
    if (stepIsClear(dx, dy)) return beginStep(dx, dy);
    const open = [newest, newest === upright ? sideways : upright].find((id) => stepIsClear(directionVectors[id].x, directionVectors[id].y));
    if (open) return beginStep(directionVectors[open].x, directionVectors[open].y);
  }
  startTileMove(newest);
  if (!player.moving && !(typeof reactionResolve !== "undefined" && reactionResolve)) squeezePast(directionVectors[newest], delta);
  return player.moving;
}

function movePlayer(delta) {
  if (combatState || inventoryVisible || characterUiOpen || activeNpc || activeSite || lootState || worldMapOpen
    || (typeof reactionResolve !== "undefined" && reactionResolve)) {
    stopRunning();
    return;
  }
  // Time left over at the end of one square goes into the next, so walking never stutters.
  let time = delta;
  for (let squares = 0; squares < 4 && time > 0; squares += 1) {
    if (!player.moving) {
      if (!takeNextStep(time)) {
        stopRunning();
        return;
      }
      player.stepsInRow = (player.stepsInRow || 0) + 1;
      player.running = !player.sneaking && player.stepsInRow > RUN_AFTER_STEPS;
      if (player.running) fxStep();
    }
    const rate = ((player.speed / 30) * heroPace()) / STEP_DURATION / (player.stepLength || 1);
    const spent = Math.min(time, (1 - player.moveProgress) / rate);
    time -= spent;
    player.moveProgress = Math.min(1, player.moveProgress + spent * rate);
    player.x = player.fromX + (player.targetX - player.fromX) * player.moveProgress;
    player.y = player.fromY + (player.targetY - player.fromY) * player.moveProgress;
    player.walkClock += spent;
    if (player.moveProgress < 0.9999) return;
    player.x = player.targetX;
    player.y = player.targetY;
    player.moving = false;
    player.walkClock = 0;
    // Sneaking rests a frame on each square, which is when your Stealth is rolled.
    if (player.sneaking) return;
  }
}

// Indoors the view rests on the room. In a fight it comes loose and follows the action.
let cameraFreedom = 0;

function easedCamera(x, y) {
  return {
    x: x + (cameraFollow.x - visibleWidth() / 2 - x) * cameraFreedom,
    y: y + (cameraFollow.y - visibleHeight() / 2 - y) * cameraFreedom,
  };
}

// The world can be looked at from any of four sides. Everything is kept in world
// coordinates; these turn a spot into where it lies on the turned view, and back.
let viewTurn = 0;
const turnNow = () => (gameMode === "world" ? viewTurn : 0);

function toView(x, y, turn = turnNow()) {
  return turn === 0 ? { x, y } : turn === 1 ? { x: -y, y: x } : turn === 2 ? { x: -x, y: -y } : { x: y, y: -x };
}
const fromView = (x, y, turn = turnNow()) => toView(x, y, (4 - turn) % 4);

const TURN_ORDER = ["up", "right", "down", "left"];
const spinFacing = (facing, turn) => TURN_ORDER[(TURN_ORDER.indexOf(facing) + turn + 4) % 4] || facing;

// Where a thing is on screen. Heights are always straight up, so anything whose spot has a
// lift worked into it carries a pin: the point on the ground it belongs to.
function atX(thing, cam) {
  if (!turnNow()) return thing.x - cam.x;
  const { pin } = thing;
  return pin ? toView(pin.x, pin.y).x + thing.x - pin.x - cam.x : toView(thing.x, thing.y).x - cam.x;
}
function atY(thing, cam) {
  if (!turnNow()) return thing.y - cam.y;
  const { pin } = thing;
  return pin ? toView(pin.x, pin.y).y + thing.y - pin.y - cam.y : toView(thing.x, thing.y).y - cam.y;
}

// Effects are given a spot over somebody ("on their chest"): find whose, and pin it there.
function pinFor(x, y) {
  if (!turnNow()) return null;
  let best = null;
  let bestGap = 40;
  const people = combatState ? combatState.fighters.map((fighter) => fighter.ent) : [player, ...(typeof party === "function" ? party() : [])];
  for (const ent of people) {
    const dx = x - ent.x;
    const dy = y - ent.y;
    if (Math.abs(dx) > 24 || dy > 22 || dy < -74) continue;
    const gap = Math.abs(dx) + Math.max(0, dy);
    if (gap < bestGap) [best, bestGap] = [ent, gap];
  }
  return best ? { x: best.x, y: best.y } : { x, y };
}

// The spot in the world under the pointer.
function pointerSpot(event, cam = camera()) {
  return fromView(event.clientX / cameraZoom + cam.x, event.clientY / cameraZoom + cam.y);
}

// The part of the world that's on screen.
function worldInView(cam, margin = 0) {
  const a = fromView(cam.x - margin, cam.y - margin);
  const b = fromView(cam.x + visibleWidth() + margin, cam.y + visibleHeight() + margin);
  return { x0: Math.min(a.x, b.x), y0: Math.min(a.y, b.y), x1: Math.max(a.x, b.x), y1: Math.max(a.y, b.y) };
}

function camera() {
  if (gameMode === "tavern") {
    return easedCamera((tavernSize.w * TILE - visibleWidth()) / 2, (tavernSize.h * TILE - visibleHeight()) / 2);
  }
  if (gameMode === "dungeon" && dungeonState) {
    const maxX = Math.max(0, dungeonState.size.w * TILE - visibleWidth());
    const maxY = Math.max(0, dungeonState.size.h * TILE - visibleHeight());
    return easedCamera(clamp(cameraFollow.x - visibleWidth() / 2, 0, maxX), clamp(cameraFollow.y - visibleHeight() / 2, 0, maxY));
  }
  // Snap to device pixels so the baked terrain stays crisp while panning.
  const snap = cameraZoom * pixelScale();
  const middle = toView(cameraFollow.x, cameraFollow.y);
  return {
    x: Math.round((middle.x - visibleWidth() / 2) * snap) / snap,
    y: Math.round((middle.y - visibleHeight() / 2) * snap) / snap,
  };
}

function chunkIsVisible(chunk, cam) {
  const left = chunk.cx * CHUNK_SIZE;
  const top = chunk.cy * CHUNK_SIZE;
  const seen = worldInView(cam, TILE);
  return left < seen.x1 && left + CHUNK_SIZE > seen.x0 && top < seen.y1 && top + CHUNK_SIZE > seen.y0;
}

function getAreaName(cx, cy) {
  return getAreaProfile(cx, cy).name;
}

let lastLoggedArea = "";

function checkArea() {
  const cx = worldToChunk(player.x);
  const cy = worldToChunk(player.y);
  const id = chunkKey(cx, cy);
  if (id !== currentChunkId) {
    currentChunkId = id;
    refreshCurrentSettlement();
    const name = getAreaName(cx, cy);
    ui.areaName.textContent = name;
    ui.regionName.textContent = getAreaProfile(cx, cy).region;
    updateSettlementPanel();
    if (name !== lastLoggedArea) logEvent("Area", name);
    lastLoggedArea = name;
  }
}

function getTavernDoor() {
  const tavern = nearestTavern();
  return tavern ? { x: tavern.entryX, y: tavern.entryY } : null;
}

function isNearTavernDoor() {
  if (gameMode !== "world") return false;
  const door = getTavernDoor();
  if (!door) return false;
  return Math.hypot(player.x - door.x, player.y - door.y) < TILE * 1.25;
}

function isNearTavernExit() {
  if (gameMode !== "tavern") return false;
  const door = roomDoor();
  return Math.hypot(player.x - door.x, player.y - door.y) < TILE * 1.1;
}

function isNearDungeonEntrance() {
  if (gameMode !== "world" || !dungeonSite) return false;
  return Math.hypot(player.x - dungeonSite.x, player.y - dungeonSite.y) < TILE * 1.2;
}

function isNearDungeonExit() {
  if (gameMode !== "dungeon" || !dungeonState) return false;
  return Math.hypot(player.x - dungeonState.entrance.x, player.y - dungeonState.entrance.y) < TILE * 1.15;
}

function nearestDungeonChest() {
  if (gameMode !== "dungeon" || !dungeonState || dungeonState.chest.opened) return null;
  if (dungeonState.hostiles.some((hostile) => !hostile.defeated)) return null;
  return Math.hypot(player.x - dungeonState.chest.x, player.y - dungeonState.chest.y) < TILE * 1.15 ? dungeonState.chest : null;
}

function nearestDungeonHostile() {
  if (gameMode !== "dungeon" || !dungeonState) return null;
  let closest = null;
  let distance = TILE * 1.8;
  for (const hostile of dungeonState.hostiles) {
    if (hostile.defeated) continue;
    const nextDistance = Math.hypot(hostile.x - player.x, hostile.y - player.y);
    if (nextDistance < distance) {
      distance = nextDistance;
      closest = hostile;
    }
  }
  return closest;
}

function enterDungeon() {
  if (!dungeonSite) return;
  rememberSites(skillSites);
  dungeonState = buildDungeonForSite(dungeonSite);
  skillSitesDirty = true;
  worldReturnPosition = { x: player.x, y: player.y };
  fxIris();
  gameMode = "dungeon";
  combatState = null;
  closeNpc();
  closeQuestPanel();
  closeCombat();
  player.x = dungeonState.entrance.x;
  player.y = dungeonState.entrance.y;
  player.fromX = player.x;
  player.fromY = player.y;
  player.targetX = player.x;
  player.targetY = player.y;
  player.moving = false;
  player.facing = "up";
  snapCamera();
  ui.regionName.textContent = dungeonState.name;
  ui.areaName.textContent = "Entry Vault";
  updateHud();
  logEvent("Dungeon", `You descend into ${dungeonState.name}.`);
}

function leaveDungeon() {
  rememberSites(skillSites);
  fxIris();
  gameMode = "world";
  player.x = worldReturnPosition.x;
  player.y = worldReturnPosition.y;
  player.fromX = player.x;
  player.fromY = player.y;
  player.targetX = player.x;
  player.targetY = player.y;
  player.moving = false;
  player.facing = "down";
  snapCamera();
  currentChunkId = "";
  preloadChunks();
  checkArea();
  updateHud();
  logEvent("Dungeon", `You climb back out of ${dungeonState?.name || "the depths"}.`);
}

function openDungeonChest() {
  const chest = nearestDungeonChest();
  if (!chest) return;
  chest.opened = true;
  worldMemory.chests[chest.id] = 1;
  fxChestOpen(chest);
  openLootWindow(rollStashLoot(`chest_${dungeonState.kind}`, dungeonState.tier || 0, chest.gold), {
    title: `Chest of ${dungeonState.name}`,
    subtitle: "The lid comes up with a groan.",
  });
}

const settledObjectives = new WeakSet();
function settleQuestObjectives() {
  for (const objective of activeQuests) {
    if (objective.completed || settledObjectives.has(objective)) continue;
    if (!chunks.has(chunkKey(worldToChunk(objective.x), worldToChunk(objective.y)))) continue;
    settledObjectives.add(objective);
    const clear = (x, y) => !isBlocked(x, y, { ignoreNpcs: true, ignoreAnimals: true, ignoreHostiles: true });
    if (clear(objective.x, objective.y)) continue;
    outer: for (let ring = 1; ring < 10; ring += 1) {
      for (let oy = -ring; oy <= ring; oy += 1) {
        for (let ox = -ring; ox <= ring; ox += 1) {
          if (Math.max(Math.abs(ox), Math.abs(oy)) !== ring) continue;
          const x = objective.x + ox * TILE;
          const y = objective.y + oy * TILE;
          if (!clear(x, y)) continue;
          objective.x = x;
          objective.y = y;
          break outer;
        }
      }
    }
  }
}

function nearestQuestObjective() {
  if (gameMode !== "world") return null;
  settleQuestObjectives();
  let closest = null;
  let distance = TILE * 1.4;
  for (const objective of activeQuests) {
    if (objective.completed) continue;
    const nextDistance = Math.hypot(objective.x - player.x, objective.y - player.y);
    if (nextDistance < distance) {
      distance = nextDistance;
      closest = objective;
    }
  }
  return closest;
}

function nearestTavernActor() {
  let closest = null;
  let distance = TILE * 1.35;
  for (const actor of roomPeople()) {
    const nextDistance = Math.hypot(actor.x - player.x, actor.y - player.y);
    if (nextDistance < distance) {
      distance = nextDistance;
      closest = actor;
    }
  }
  return closest;
}

function nearestHostile() {
  if (gameMode !== "world") return null;
  let closest = null;
  let distance = TILE * 1.8;
  const pcx = worldToChunk(player.x);
  const pcy = worldToChunk(player.y);
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk) continue;
    if (Math.abs(chunk.cx - pcx) > 1 || Math.abs(chunk.cy - pcy) > 1) continue;
    for (const hostile of chunk.hostiles || []) {
      if (hostile.defeated) continue;
      const nextDistance = Math.hypot(hostile.x - player.x, hostile.y - player.y);
      if (nextDistance < distance) {
        distance = nextDistance;
        closest = hostile;
      }
    }
  }
  return closest;
}

function updateNearestNpc() {
  if (combatState) {
    nearestNpc = null;
    currentObjective = null;
    nearbyThreat = null;
    hidePrompt();
    return;
  }
  if (gameMode === "dungeon") {
    nearestNpc = null;
    currentObjective = null;
    nearbyThreat = nearestDungeonHostile();
    currentSite = nearestSkillSite();
    if (currentSite && !activeSite) {
      showPrompt(`Space: ${currentSite.title}`);
    } else if (nearbyThreat) {
      showPrompt(`Attack: engage ${nearbyThreat.kind}`);
    } else if (nearestDungeonChest()) {
      showPrompt("Space: open chest");
    } else if (isNearDungeonExit()) {
      showPrompt("Space: leave dungeon");
    } else {
      hidePrompt();
    }
    return;
  }
  currentObjective = nearestQuestObjective();
  nearbyThreat = nearestHostile();
  if (gameMode === "tavern") {
    nearestNpc = nearestTavernActor();
    currentSite = nearestSkillSite();
    if (currentSite && !activeSite && !activeNpc) {
      showPrompt(`Space: ${currentSite.title}`);
    } else if (nearestNpc === tavernkeeper && !activeNpc) {
      showPrompt(`Space: talk to ${tavernkeeper.name}`);
    } else if (nearestNpc && !activeNpc) {
      showPrompt(`Space: talk to ${nearestNpc.name}`);
    } else if (isNearTavernExit()) {
      showPrompt(room ? "Space: go outside" : "Space: leave tavern");
    } else if (!activeNpc) {
      hidePrompt();
    }
    return;
  }

  refreshNearbyDungeon();
  currentSign = nearestSign();
  nearestNpc = null;
  let nearestDistance = 66;
  const pcx = worldToChunk(player.x);
  const pcy = worldToChunk(player.y);
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk) continue;
    if (Math.abs(chunk.cx - pcx) > 1 || Math.abs(chunk.cy - pcy) > 1) continue;
    for (const npc of chunk.npcs) {
      const distance = Math.hypot(npc.x - player.x, npc.y - player.y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestNpc = npc;
      }
    }
  }

  currentSite = nearestSkillSite();
  if (nearbyThreat && !activeNpc && !combatState) {
    showPrompt(`Attack: engage ${nearbyThreat.kind}`);
  } else if (currentSite && !activeNpc && !activeSite) {
    showPrompt(`Space: ${currentSite.title}`);
  } else if (currentObjective && !activeNpc) {
    showPrompt(`Space: ${currentObjective.template.objective}`);
  } else if (isNearDungeonEntrance() && !activeNpc) {
    showPrompt(`Space: enter ${dungeonSite.name}`);
  } else if (isNearTavernDoor() && !activeNpc) {
    showPrompt(`Space: enter ${nearestTavern().label}`);
  } else if (!activeNpc && !activeSite && caravanComesFirst()) {
    showPrompt("Space: travel by caravan");
  } else if (nearestNpc && !activeNpc) {
    showPrompt(`Space: talk to ${nearestNpc.name}, ${nearestNpc.ancestry} ${nearestNpc.role}`);
  } else if (currentSign && !activeNpc && !activeSite) {
    showPrompt(currentSign.kind === "caravan" ? "Space: travel by caravan" : "Space: read signpost");
  } else if (!activeNpc) {
    hidePrompt();
  }
}

function updateNpcSpeech(delta) {
  if (tavernkeeper.speechTimer > 0) tavernkeeper.speechTimer = Math.max(0, tavernkeeper.speechTimer - delta);
  for (const patron of tavernPatrons) {
    if (patron.speechTimer > 0) patron.speechTimer = Math.max(0, patron.speechTimer - delta);
  }
  if (gameMode === "dungeon") return;
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk) continue;
    for (const npc of chunk.npcs) {
      if (npc.speechTimer > 0) {
        npc.speechTimer = Math.max(0, npc.speechTimer - delta);
      }
    }
    for (const animal of chunk.animals || []) {
      animal.bob += delta * 5;
      if (animal.speechTimer > 0) animal.speechTimer = Math.max(0, animal.speechTimer - delta);
    }
  }
}

function updateActorWander(actor, delta, speed, options = {}) {
  if (!actor.wander || actor.inCombat) return;
  if (actor.moving) {
    actor.moveProgress = Math.min(1, actor.moveProgress + delta / speed);
    actor.x = actor.fromX + (actor.targetX - actor.fromX) * actor.moveProgress;
    actor.y = actor.fromY + (actor.targetY - actor.fromY) * actor.moveProgress;
    if (actor.moveProgress >= 1) {
      actor.x = actor.targetX;
      actor.y = actor.targetY;
      actor.moving = false;
      actor.wait = 1 + Math.random() * 4;
    }
    return;
  }
  actor.wait -= delta;
  if (actor.wait > 0) return;
  const direction = randomChoice(Math.random, ["up", "down", "left", "right"]);
  const vector = directionVectors[direction];
  const nextX = snapToTileCenter(actor.x) + vector.x * TILE;
  const nextY = snapToTileCenter(actor.y) + vector.y * TILE;
  actor.facing = direction;
  if (actor.pen) {
    const insidePen = nextX > actor.pen.x + TILE * 0.5
      && nextX < actor.pen.x + actor.pen.w - TILE * 0.5
      && nextY > actor.pen.y + TILE * 0.5
      && nextY < actor.pen.y + actor.pen.h - TILE * 0.5;
    if (!insidePen) {
      actor.wait = 0.7 + Math.random() * 2.4;
      return;
    }
  }
  if (actor.anchorX !== undefined && actor.anchorY !== undefined && options.anchorRadius) {
    if (Math.hypot(nextX - actor.anchorX, nextY - actor.anchorY) > options.anchorRadius) {
      actor.wait = 0.7 + Math.random() * 2.4;
      return;
    }
  }
  const fenced = gameMode === "world" && typeof fenceBetweenTiles === "function"
    && fenceBetweenTiles(Math.floor(actor.x / TILE), Math.floor(actor.y / TILE), Math.floor(nextX / TILE), Math.floor(nextY / TILE), { closed: true });
  if (!fenced && !isBlocked(nextX, nextY, { ignore: actor, ignoreNpcs: options.ignoreNpcs, ignoreAnimals: options.ignoreAnimals })) {
    actor.fromX = snapToTileCenter(actor.x);
    actor.fromY = snapToTileCenter(actor.y);
    actor.targetX = nextX;
    actor.targetY = nextY;
    actor.moveProgress = 0;
    actor.moving = true;
  } else {
    actor.wait = 0.7 + Math.random() * 2.4;
  }
}

function updateWorldMovement(delta) {
  const detail = actorDetailLevel();
  const step = detail === 0 ? 0.12 : detail === 1 ? 0.06 : 0;
  if (step > 0) {
    worldMovementTick += delta;
    if (worldMovementTick < step) return;
    delta = worldMovementTick;
    worldMovementTick = 0;
  } else {
    worldMovementTick = 0;
  }
  if (gameMode === "tavern") {
    for (const patron of tavernPatrons) updateActorWander(patron, delta, 0.42, { ignoreAnimals: true, anchorRadius: TILE * 3 });
    return;
  }
  if (gameMode === "dungeon") return;
  const pcx = worldToChunk(player.x);
  const pcy = worldToChunk(player.y);
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk) continue;
    if (Math.abs(chunk.cx - pcx) > 2 || Math.abs(chunk.cy - pcy) > 2) continue;
    for (const npc of chunk.npcs) updateActorWander(npc, delta, 0.42, { ignoreAnimals: true, anchorRadius: TILE * 3 });
    for (const animal of chunk.animals || []) updateActorWander(animal, delta, 0.32, { ignoreNpcs: true, anchorRadius: animal.pen ? TILE * 99 : TILE * 2.5 });
    for (const hostile of chunk.hostiles || []) updateActorWander(hostile, delta, 0.38, { ignoreNpcs: true, ignoreAnimals: true, anchorRadius: TILE * 4 });
  }
}

function showPrompt(text) {
  if (ui.prompt.textContent !== text) ui.prompt.textContent = text;
  if (ui.prompt.classList.contains("hidden")) ui.prompt.classList.remove("hidden");
  promptTimer = 0.2;
}

function hidePrompt() {
  if (!ui.prompt.classList.contains("hidden")) ui.prompt.classList.add("hidden");
}



function logEvent(label, text) {
  const item = document.createElement("li");
  item.innerHTML = `<span>${label}</span> ${withoutDc(text)}`;
  ui.eventLog.prepend(item);
  while (ui.eventLog.children.length > 80) {
    ui.eventLog.lastChild.remove();
  }
}

function updateHud() {
  syncPlayerDerived();
  const dungeonNearby = dungeonSite && gameMode === "world" && Math.hypot(dungeonSite.x - player.x, dungeonSite.y - player.y) < TILE * 6;
  ui.heroName.textContent = player.name;
  ui.heroClass.textContent = `${raceDisplayName()} ${player.className}`;
  ui.heroLevel.textContent = player.level;
  ui.proficiencyBonus.textContent = `+${player.proficiencyBonus}`;
  ui.heroSpeed.textContent = player.speed;
  ui.hpNow.textContent = player.hp;
  ui.hpMax.textContent = player.maxHp;
  const hpPercent = `${(player.hp / player.maxHp) * 100}%`;
  ui.healthFill.style.width = hpPercent;
  ui.healthGhost.style.width = hpPercent;
  ui.healthFill.parentElement.classList.toggle("is-low", player.hp / player.maxHp <= 0.34);
  const xpFloor = xpThresholds[player.level - 1] || 0;
  const xpCeiling = player.level < xpThresholds.length - 1 ? nextLevelXp(player.level) : player.xp || 1;
  ui.xpFill.style.width = `${clamp((player.xp - xpFloor) / Math.max(1, xpCeiling - xpFloor), 0, 1) * 100}%`;
  ui.armorClass.textContent = player.ac;
  ui.gold.textContent = player.gold;
  ui.xp.textContent = player.xp;
  ui.xpNext.textContent = player.level < xpThresholds.length - 1 ? nextLevelXp(player.level) : "Max";
  ui.timeOfDay.textContent = worldTimeLabel();
  ui.localThreat.textContent = nearbyThreat
    ? nearbyThreat.kind
    : gameMode === "dungeon"
      ? "Delve"
      : dungeonNearby
        ? "Watching"
        : dangerLabel();

  for (const [key, value] of Object.entries(player.stats)) {
    const title = key[0].toUpperCase() + key.slice(1);
    ui[`stat${title}`].textContent = value;
    ui[`mod${title}`].textContent = mod(value);
  }
  if (inventoryVisible) renderKitPanel();
  updateSettlementPanel();
  updateNearbyList();
  updateCombatPanel();
}

function itemActionLabel(item) {
  if (item.type === "consumable") return "Use";
  if (item.slot) return "Equip";
  return "";
}

function itemMetaText(item) {
  const pieces = [];
  if (item.damage) pieces.push(`${item.damage[0]}d${item.damage[1]}${modText(item.damage[2] || 0)}${weaponIsProficient(item) ? "" : " (not proficient)"}`);
  if ((item.armorType || item.slot === "shield") && !armorIsProficient(item)) pieces.push("Not proficient: disadvantage on Str/Dex rolls");
  if (item.armorBase) pieces.push(`AC ${item.armorBase}${item.dexCap < 10 ? ` + Dex (${item.dexCap})` : ""}`);
  if (item.acBonus) pieces.push(`AC +${item.acBonus}`);
  if (item.skillBonus) pieces.push(`${SKILLS[item.skillBonus.tag]?.name || item.skillBonus.tag} +${item.skillBonus.amount}`);
  if (item.weight !== undefined) pieces.push(`${item.weight} wt`);
  return pieces.join(" | ");
}

function renderKitPanel() {
  if (!ui.equipmentGrid || !ui.inventoryList) return;
  ui.carryWeight.textContent = `${totalCarryWeight().toFixed(1)}/${carryCapacity()}`;
  ui.carryValue.textContent = totalInventoryValue();
  ui.potionCount.textContent = countInventoryItems("healing_potion");

  ui.equipmentGrid.innerHTML = "";
  for (const [slot, label] of equipmentSlots) {
    const item = getEquippedItem(slot);
    const card = document.createElement("article");
    card.className = "equipment-card";
    const header = document.createElement("header");
    const title = document.createElement("h3");
    title.textContent = label;
    const tag = document.createElement("span");
    tag.className = "slot-tag";
    tag.textContent = item ? item.name : "Empty";
    header.append(title, tag);
    const text = document.createElement("p");
    text.textContent = item ? `${item.summary} ${itemMetaText(item)}` : "Nothing equipped in this slot.";
    card.append(header, text);
    if (item) {
      const actions = document.createElement("div");
      actions.className = "equipment-actions";
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Stow";
      button.addEventListener("click", () => unequipSlot(slot));
      actions.append(button);
      card.append(actions);
    }
    ui.equipmentGrid.append(card);
  }

  ui.inventoryList.innerHTML = "";
  const order = ["weapon", "ranged", "armor", "shield", "trinket", "potion", "food", "gem", "valuable", "relic", "writing", "reagent", "hide", "trophy", "ore", "scrap"];
  const rank = (item) => {
    const index = order.indexOf(item.slot || itemCategory(item));
    return index < 0 ? order.length : index;
  };
  const stacks = inventoryStacks().sort((a, b) => rank(a.item) - rank(b.item) || (b.item.value || 0) - (a.item.value || 0) || a.item.name.localeCompare(b.item.name));
  for (const stack of stacks) {
    const { item, items, equipped } = stack;
    const rarity = itemRarity(item);
    const card = document.createElement("article");
    card.className = `inventory-card rarity-${rarity}`;
    card.style.setProperty("--rarity", RARITY[rarity].color);
    const header = document.createElement("header");
    const title = document.createElement("h3");
    title.innerHTML = `${itemIconSvg(item)}<span></span>`;
    title.querySelector("span").textContent = `${item.name}${items.length > 1 ? ` ×${items.length}` : ""}`;
    const tag = document.createElement("span");
    tag.className = "item-tag";
    tag.textContent = equipped ? "Equipped" : CATEGORY_LABELS[itemCategory(item)] || item.slot || item.type;
    header.append(title, tag);
    const text = document.createElement("p");
    text.textContent = item.summary;
    const meta = document.createElement("div");
    meta.className = "inventory-meta";
    meta.textContent = [itemMetaText(item), `${item.value || 0} g`].filter(Boolean).join(" | ");
    const verdict = item.slot && !equipped ? compareWithEquipped(item) : null;
    if (verdict) {
      const note = document.createElement("strong");
      note.className = `gear-verdict ${verdict.gain > 0 ? "better" : verdict.gain < 0 ? "worse" : "same"}`;
      note.textContent = verdict.text;
      meta.prepend(note);
    }
    card.append(header, text, meta);
    const actions = document.createElement("div");
    actions.className = "inventory-actions";
    if (item.slot && !equipped) {
      const equipButton = document.createElement("button");
      equipButton.type = "button";
      equipButton.textContent = "Equip";
      equipButton.addEventListener("click", () => equipInventoryItem(item.uid));
      actions.append(equipButton);
    }
    if (item.type === "consumable" && !item.flask) {
      const useButton = document.createElement("button");
      useButton.type = "button";
      useButton.textContent = item.xp ? "Read" : "Use";
      useButton.addEventListener("click", () => {
        useInventoryItem(item.uid);
        renderKitPanel();
      });
      actions.append(useButton);
    }
    if (!equipped) {
      const dropButton = document.createElement("button");
      dropButton.type = "button";
      dropButton.textContent = "Drop";
      dropButton.addEventListener("click", () => {
        removeInventoryItem(item.uid);
        logEvent("Kit", `Dropped ${item.name}.`);
        updateHud();
        renderKitPanel();
      });
      actions.append(dropButton);
    }
    if (actions.children.length > 0) card.append(actions);
    ui.inventoryList.append(card);
  }
}

function updateSettlementPanel() {
  if (gameMode === "dungeon" && dungeonState) {
    const activeHostiles = dungeonState.hostiles.filter((hostile) => !hostile.defeated).length;
    document.getElementById("settlementRank").textContent = "Dungeon";
    ui.settlementName.textContent = dungeonState.name;
    ui.settlementMood.textContent = activeHostiles > 0 ? "Occupied" : "Cleared";
    ui.populationCount.textContent = activeHostiles;
    ui.homeCount.textContent = 0;
    ui.worksiteCount.textContent = 1;
    ui.prosperityScore.textContent = dungeonState.chest.opened ? 0 : dungeonState.chest.gold;
    ui.serviceList.innerHTML = "";
    for (const service of [
      "Old Wards",
      dungeonState.chest.opened ? "Chest Opened" : "Sealed Chest",
      activeHostiles > 0 ? "Enemy Active" : "Enemy Cleared",
      "Exit Stair",
    ]) {
      const chip = document.createElement("span");
      chip.textContent = service;
      ui.serviceList.append(chip);
    }
    return;
  }
  if (!worldModel) return;
  const home = worldModel.settlement;
  const inside = home && insideFootprint(home, player.x, player.y, 6);
  document.getElementById("settlementRank").textContent = `${inside ? "" : "Nearest "}${worldModel.rankLabel || "Village"}`;
  ui.settlementName.textContent = worldModel.name;
  ui.settlementMood.textContent = worldModel.mood;
  ui.populationCount.textContent = worldModel.population;
  ui.homeCount.textContent = worldModel.homeCount;
  ui.worksiteCount.textContent = worldModel.worksiteCount;
  ui.prosperityScore.textContent = worldModel.prosperity;
  ui.serviceList.innerHTML = "";
  for (const service of worldModel.services) {
    const chip = document.createElement("span");
    chip.textContent = service;
    ui.serviceList.append(chip);
  }
}

function updateNearbyList() {
  if (!ui.nearbyList) return;
  const items = [];
  if (gameMode === "dungeon") {
    if (nearestDungeonChest()) items.push("Treasure chest within reach");
    if (nearbyThreat) items.push(`${nearbyThreat.kind} guarding the chamber`);
    if (isNearDungeonExit()) items.push("Stairs back to the surface");
    if (items.length < 1) items.push("Cold stone, old dust, and no immediate movement.");
    syncListRows(ui.nearbyList, items.slice(0, 4), false);
    return;
  }
  if (nearestNpc) {
    items.push(`${nearestNpc.name}, ${nearestNpc.role}, ${nearestNpc.district || nearestNpc.workName}`);
  }
  if (nearbyThreat) {
    const distance = Math.round((Math.hypot(nearbyThreat.x - player.x, nearbyThreat.y - player.y) / TILE) * GRID_FEET);
    items.push(`${nearbyThreat.kind} ${distance} ft away`);
  }
  if (currentObjective && !currentObjective.completed) {
    items.push(`Q${currentObjective.marker}: ${currentObjective.template.title}`);
  }
  if (dungeonSite) {
    const siteDistance = Math.hypot(dungeonSite.x - player.x, dungeonSite.y - player.y);
    if (siteDistance < TILE * 6) {
      items.push(`${dungeonSite.name} ${Math.round((siteDistance / TILE) * GRID_FEET)} ft away`);
    }
  }
  const building = nearestStructure();
  if (building) {
    items.push(`${building.label || building.kind} in ${building.district || getAreaProfile(worldToChunk(building.x), worldToChunk(building.y)).name}`);
  }
  if (items.length < 1) items.push("No immediate concerns nearby.");
  syncListRows(ui.nearbyList, items.slice(0, 4), false);
}

function nearestStructure() {
  if (gameMode !== "world") return null;
  let closest = null;
  let distance = TILE * 4.5;
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk) continue;
    for (const structure of chunk.structures) {
      const centerX = structure.x + structure.w / 2;
      const centerY = structure.y + structure.h / 2;
      const nextDistance = Math.hypot(centerX - player.x, centerY - player.y);
      if (nextDistance < distance) {
        distance = nextDistance;
        closest = structure;
      }
    }
  }
  return closest;
}

function directionToQuest(objective) {
  if (gameMode !== "world") return "marked outside";
  const dx = objective.x - player.x;
  const dy = objective.y - player.y;
  const distanceFeet = Math.max(5, Math.round((Math.hypot(dx, dy) / TILE) * GRID_FEET / 5) * 5);
  const vertical = dy < -TILE ? "N" : dy > TILE ? "S" : "";
  const horizontal = dx < -TILE ? "W" : dx > TILE ? "E" : "";
  return `${distanceFeet} ft ${vertical}${horizontal || ""}`.trim();
}

// Rewrites a list in place: rows whose content is unchanged are left alone, so
// walking around doesn't rebuild (and re-animate) the whole panel.
function syncListRows(list, rows, asHtml = true) {
  if (!list) return;
  // Once shown, a list only ever has its words changed: nothing slides in again.
  if (list.children.length) list.classList.add("settled");
  while (list.children.length > rows.length) list.lastChild.remove();
  rows.forEach((content, index) => {
    let item = list.children[index];
    if (!item) {
      item = document.createElement("li");
      list.append(item);
    }
    if (item.dataset.content === content) return;
    item.dataset.content = content;
    if (asHtml) item.innerHTML = content;
    else item.textContent = content;
  });
}

// Rows for the work you've taken on; the stories add theirs to the end.
function questTrackerRows() {
  return activeQuests.filter((quest) => !quest.completed).map((quest) => {
    const area = getAreaProfile(worldToChunk(quest.x), worldToChunk(quest.y)).name;
    return `<span class="quest-pin">Q${quest.marker}</span><div>${quest.template.title}<small>${area}, ${directionToQuest(quest)}</small></div>`;
  });
}

function updateQuestTracker() {
  questTrackerDirty = false;
  lastQuestTrackerTile = `${Math.floor(player.x / TILE)},${Math.floor(player.y / TILE)},${gameMode}`;
  const rows = questTrackerRows();
  syncListRows(ui.questTracker, rows.length ? rows : [`<span class="quest-pin">-</span><div>No active quests<small>Ask a tavernkeeper for work.</small></div>`]);
}

function markQuestTrackerDirty() {
  questTrackerDirty = true;
}

function updateQuestTrackerIfNeeded() {
  const tileKey = `${Math.floor(player.x / TILE)},${Math.floor(player.y / TILE)},${gameMode}`;
  const dungeonNearby = dungeonSite && gameMode === "world" && Math.hypot(dungeonSite.x - player.x, dungeonSite.y - player.y) < TILE * 6;
  // Setting text to what it already says still makes the browser lay the page out again.
  const hour = worldTimeLabel();
  const threat = nearbyThreat ? nearbyThreat.kind : gameMode === "dungeon" ? "Delve" : dungeonNearby ? "Watching" : dangerLabel();
  if (ui.timeOfDay.textContent !== hour) ui.timeOfDay.textContent = hour;
  if (ui.localThreat.textContent !== threat) ui.localThreat.textContent = threat;
  if (questTrackerDirty || tileKey !== lastQuestTrackerTile) {
    updateQuestTracker();
    updateNearbyList();
  }
}

function quickNpcLines(npc) {
  const type = npc.personality;
  const topic = npc.hook || "the roads tonight";
  const lines = [];
  lines.push(type[0] === "E" ? `Busy day for ${topic}.` : `Keep your voice down about ${topic}.`);
  lines.push(type[1] === "S" ? `I work out of ${npc.workName || "the lane"} and saw tracks at dawn.` : `This has the shape of old trouble settling in ${npc.district || "town"}.`);
  lines.push(type[2] === "T" ? "Bring proof before you ask for trust." : `Folk in ${npc.homeName || "the village"} are sleeping lightly.`);
  lines.push(type[3] === "J" ? "Make a plan before sunset." : "Stay loose. Plans break fast here.");
  if (npc.revealed) lines.push(`Remember: ${npc.secret}.`);
  if ((npc.serviceTags || []).length > 0) lines.push(`I can help with ${(npc.serviceTags || []).join(", ").toLowerCase()}.`);
  return lines;
}

function quickSpeak(npc) {
  const lines = quickNpcLines(npc);
  const line = lines[npc.lineIndex % lines.length];
  npc.lineIndex += 1;
  npc.talked = true;
  npc.interacted = true;
  npc.speech = line;
  npc.speechTimer = 3.2;
  showPrompt(`${npc.name}: ${line}`);
  logEvent("Talk", `${npc.name}: ${line}`);
  return line;
}

function buyNpcItem(npc, item) {
  const price = priceFor(npc, item);
  if (player.gold < price) {
    ui.npcText.textContent = `${npc.name} gives you an apologetic shrug. You need ${price} gold.`;
    return;
  }
  player.gold -= price;
  if (item.itemId) {
    const gained = addItemToInventory(item.itemId);
    ui.npcText.textContent = `${npc.name} hands over ${gained?.name.toLowerCase() || item.name.toLowerCase()}. ${item.text}`;
  } else if (item.serve) {
    serveHero(npc, item);
  } else {
    ui.npcText.textContent = `${npc.name} wraps it up for you. ${item.text}`;
  }
  updateHud();
  logEvent("Trade", `${npc.name}: ${item.name} for ${price} gold.`);
}

function interactWithNearestOrActive() {
  if (minigame || lootState || worldMapOpen) return;
  if (activeNpc || activeSite) return;
  if (currentSite) {
    openSkillSite(currentSite);
    return;
  }
  if (gameMode === "dungeon") {
    if (nearestDungeonChest()) {
      openDungeonChest();
      return;
    }
    if (isNearDungeonExit()) {
      leaveDungeon();
    }
    return;
  }
  if (gameMode === "tavern") {
    if (isNearTavernExit()) {
      leaveTavern();
      return;
    }
    openNpc(nearestTavernActor());
    return;
  }
  if (currentObjective) {
    startObjective(currentObjective);
    return;
  }
  if (isNearDungeonEntrance()) {
    enterDungeon();
    return;
  }
  if (isNearTavernDoor()) {
    enterTavern();
    return;
  }
  if (caravanComesFirst()) {
    openCaravans();
    return;
  }
  if (nearestNpc) {
    openNpc(nearestNpc);
    return;
  }
  if (currentSign) openSignpost(currentSign);
}

function modText(value) {
  if (value === 0) return "";
  return value > 0 ? `+${value}` : `${value}`;
}

// Short rest: spend a hit die to heal, and short-rest abilities come back.
function shortRest() {
  if (combatState && !combatState.resolved) return;
  const before = player.hp;
  let spent = false;
  if (player.hp < player.maxHp && player.hitDiceLeft > 0) {
    player.hitDiceLeft -= 1;
    spent = true;
    const heal = rollDamage(1, classOf().hitDie, abilityMod("con"), "Hit Die");
    const least = hasFeat("durable") ? Math.max(2, abilityMod("con") * 2) : 1;
    player.hp = clamp(player.hp + Math.max(least, heal), 1, player.maxHp);
  }
  restoreOnShortRest();
  if (typeof companionsRest === "function") companionsRest("short");
  advanceWorldTime(60);
  updateHud();
  updateQuestTracker();
  logEvent("Rest", spent
    ? `Short rest: spent a hit die and recovered ${player.hp - before} HP (${player.hitDiceLeft} left).`
    : player.hp < player.maxHp ? "Short rest: no hit dice left to heal with." : "Short rest: abilities recovered.");
}

function longRest() {
  restoreOnLongRest();
  if (typeof companionsRest === "function") companionsRest("long");
  advanceWorldTime(8 * 60);
  updateHud();
  updateQuestTracker();
  logEvent("Rest", "Long rest: full HP, spells and abilities restored.");
}

function createTavernPatrons(innKey = "tavern", innName = "Hearth & Harrow", settlement = null) {
  const random = mulberry32(hashString(`${worldSeed}:tavern:patrons:${innKey}`));
  const table = settlement && !settlement.vale ? SETTLEMENT_WEIGHTS[settlement.flavor] : ancestryWeights.village;
  const spots = [
    { x: 3.5, y: 7.5 }, { x: 5.5, y: 5.5 }, { x: 8.5, y: 8.5 },
    { x: 10.5, y: 6.5 }, { x: 12.5, y: 7.5 }, { x: 13.5, y: 4.5 },
  ];
  const count = 2 + Math.floor(random() * 4);
  tavernPatrons = [];
  for (let i = 0; i < count; i += 1) {
    const spot = spots[i % spots.length];
    const ancestry = weightedChoice(random, table);
    const gender = weightedChoice(random, genderWeights.village);
    tavernPatrons.push({
      id: `patron:${innKey}:${i}`,
      name: `${randomChoice(random, firstNames)} ${randomChoice(random, surnames)}`,
      role: randomChoice(random, ["Patron", "Minstrel", "Drover", "Traveler", "Card Player"]),
      mood: randomChoice(random, moods),
      ancestry,
      gender,
      personality: weightedChoice(random, mbtiWeights),
      x: spot.x * TILE,
      y: spot.y * TILE,
      fromX: spot.x * TILE,
      fromY: spot.y * TILE,
      targetX: spot.x * TILE,
      targetY: spot.y * TILE,
      moveProgress: 0,
      moving: false,
      facing: randomChoice(random, ["up", "down", "left", "right"]),
      wander: random() < 0.32,
      wait: 1 + random() * 4,
      speech: "",
      speechTimer: 0,
      lineIndex: 0,
      talked: false,
      helped: false,
      revealed: false,
      hasFullDialogue: false,
      trust: 0,
      homeName: innName,
      workName: "Common Room",
      district: "Market",
      serviceTags: [],
      goods: [],
      appearance: makeAppearance(random, ancestry, gender, "Traveler"),
    });
    restoreNpc(tavernPatrons[tavernPatrons.length - 1]);
  }
}

function enterTavern() {
  const inn = nearestTavern();
  if (inn) prepareTavernFor(inn);
  worldReturnPosition = { x: player.x, y: player.y };
  fxIris();
  gameMode = "tavern";
  combatState = null;
  closeNpc();
  closeQuestPanel();
  closeCombat();
  player.x = 8.5 * TILE;
  player.y = 10.5 * TILE;
  player.fromX = player.x;
  player.fromY = player.y;
  player.targetX = player.x;
  player.targetY = player.y;
  player.moving = false;
  player.facing = "up";
  snapCamera();
  ui.regionName.textContent = worldModel?.name || "";
  ui.areaName.textContent = tavernkeeper.homeName;
  updateHud();
  logEvent("Enter", "Warm lamplight and cedar smoke close around you.");
}

function leaveTavern() {
  fxIris();
  gameMode = "world";
  closeQuestPanel();
  player.x = worldReturnPosition.x;
  player.y = worldReturnPosition.y;
  player.fromX = player.x;
  player.fromY = player.y;
  player.targetX = player.x;
  player.targetY = player.y;
  player.moving = false;
  player.facing = "down";
  snapCamera();
  currentChunkId = "";
  preloadChunks();
  checkArea();
  updateHud();
  logEvent("Exit", "You step back outside.");
}

function pickQuestTemplates() {
  const pool = questTemplates
    .filter((template) => !completedQuestIds.has(`${currentBoardKey}:${template.id}`))
    .filter((template) => !activeQuests.some((quest) => quest.boardKey === currentBoardKey && quest.template.id === template.id));
  // What's pinned up at an inn stays pinned up until you take it. Finished work makes room for more.
  const random = mulberry32(hashString(`${worldSeed}:quest-board:${currentBoardKey}`));
  const count = 2 + Math.floor(random() * 3);
  const order = questTemplates.map((template) => [random(), template]).sort((a, b) => a[0] - b[0]).map(([, template]) => template);
  const taken = activeQuests.filter((quest) => quest.boardKey === currentBoardKey && !quest.completed).length;
  availableQuests = order.filter((template) => pool.includes(template)).slice(0, Math.max(0, count - taken));
}

function renderQuestPanel() {
  ui.questIntro.textContent = availableQuests.length > 0
    ? `${tavernKeeperFirstName} wipes a mug dry and nods toward the road board. Take what you mean to do; other inns post their own work.`
    : `${tavernKeeperFirstName} taps the empty board. Try the inn in the next town.`;
  document.getElementById("questPanelInn").textContent = tavernkeeper.homeName;
  ui.questList.innerHTML = "";
  if (availableQuests.length < 1) {
    const empty = document.createElement("p");
    empty.textContent = "No available quests.";
    ui.questList.append(empty);
    return;
  }
  for (const template of availableQuests) {
    const card = document.createElement("article");
    card.className = "quest-card";
    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = template.title;
    const text = document.createElement("p");
    text.textContent = `${template.text} Reward: ${template.reward} gold, ${template.xp} XP.`;
    info.append(title, text);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Accept";
    button.addEventListener("click", () => acceptQuest(template.id));
    card.append(info, button);
    ui.questList.append(card);
  }
}

function openQuestPanel() {
  tavernkeeper.speech = availableQuests.length > 0
    ? "Work? Aye. Pick one and I will mark your map."
    : "That is the board cleared for now. Finish what you took.";
  tavernkeeper.speechTimer = 3.2;
  renderQuestPanel();
  ui.questPanel.classList.remove("hidden");
}

function closeQuestPanel() {
  ui.questPanel.classList.add("hidden");
}

function objectiveLocation(template) {
  const [cx, cy, random] = objectiveChunkFor(template, worldModel?.settlement || settlementAtCell(0, 0));
  const chunk = generateChunk(cx, cy);
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const x = cx * CHUNK_SIZE + snapToTileCenter(TILE * 2 + random() * (CHUNK_SIZE - TILE * 4));
    const y = cy * CHUNK_SIZE + snapToTileCenter(TILE * 2 + random() * (CHUNK_SIZE - TILE * 4));
    const tx = Math.floor((x - cx * CHUNK_SIZE) / TILE);
    const ty = Math.floor((y - cy * CHUNK_SIZE) / TILE);
    const terrain = chunk.tiles[ty]?.[tx];
    const terrainClear = terrainIsWalkable(terrain);
    const structureClear = chunk.structures.every((structure) => {
      const insideX = x > structure.x - TILE && x < structure.x + structure.w + TILE;
      const insideY = y > structure.y - TILE && y < structure.y + structure.h + TILE;
      return !(insideX && insideY);
    });
    if (terrainClear && structureClear) return { x, y };
  }
  return { x: cx * CHUNK_SIZE + CHUNK_SIZE / 2, y: cy * CHUNK_SIZE + CHUNK_SIZE / 2 };
}

function acceptQuest(templateId) {
  const template = availableQuests.find((quest) => quest.id === templateId);
  if (!template) return;
  questIdCounter += 1;
  const location = objectiveLocation(template);
  const tier = dangerTierAt(location.x, location.y);
  const objective = {
    id: `${template.id}:${questIdCounter}`,
    marker: questIdCounter,
    boardKey: currentBoardKey,
    template: { ...template, reward: Math.round(template.reward * (1 + tier * 0.5)), xp: Math.round(template.xp * (1 + tier * 0.6)) },
    x: location.x,
    y: location.y,
    completed: false,
  };
  activeQuests.push(objective);
  availableQuests = availableQuests.filter((quest) => quest.id !== templateId);
  renderQuestPanel();
  updateQuestTracker();
  const area = getAreaProfile(worldToChunk(objective.x), worldToChunk(objective.y)).name;
  logEvent("Quest", `Q${objective.marker} ${template.title} marked in ${area}.`);
  tavernkeeper.speech = "Marked it. Follow the road and keep your eyes open.";
  tavernkeeper.speechTimer = 3.4;
}

function closeMinigame() {
  minigame = null;
  ui.minigamePanel.classList.add("hidden");
}

function startObjective(objective) {
  if (!objective || objective.completed) return;
  if (!objective.template.minigame) {
    completeQuestObjective(objective, "You handle the errand without trouble.");
    return;
  }
  startMinigame(objective);
}

function startMinigame(objective) {
  const type = objective.template.minigame;
  const random = mulberry32(hashString(`${worldSeed}:minigame:${objective.id}`));
  minigame = {
    objective,
    type,
    ability: objective.template.ability || "DEX",
    marker: random(),
    direction: random() > 0.5 ? 1 : -1,
    progress: 0,
    mistakes: 0,
    sequence: [],
    index: 0,
    found: new Set(),
    targetCells: new Set(),
    answer: "",
    options: [],
    prompt: "",
    target: 18,
    stackTarget: 0.5,
    stackWidth: 0.34,
    startedAt: performance.now(),
    requiredWpm: 0,
  };
  ui.minigameType.textContent = `${minigame.ability} ${type.toUpperCase()}`;
  ui.minigameTitle.textContent = objective.template.title;
  ui.minigameText.textContent = objective.template.text;
  ui.minigamePanel.classList.remove("hidden");

  if (type === "memory") {
    const runes = ["A", "B", "C", "D"];
    minigame.sequence = Array.from({ length: 4 }, () => randomChoice(random, runes));
  } else if (type === "search") {
    while (minigame.targetCells.size < 3) minigame.targetCells.add(Math.floor(random() * 16));
  } else if (type === "barter") {
    minigame.answer = randomChoice(random, ["Kind", "Firm", "Clever", "Patient"]);
  } else if (type === "math") {
    const a = 8 + Math.floor(random() * 15);
    const b = 4 + Math.floor(random() * 11);
    const c = 2 + Math.floor(random() * 8);
    minigame.prompt = `${a} + ${b} x ${c}`;
    minigame.answer = String(a + b * c);
    minigame.options = makeAnswerOptions(random, Number(minigame.answer));
  } else if (type === "typing") {
    minigame.answer = randomChoice(random, typingPhrases);
    minigame.requiredWpm = Math.round((22 + (objective.template.difficulty || 1) * 8) * (matchMedia("(pointer: coarse)").matches ? 0.6 : 1)); // thumbs are slower than a keyboard
    minigame.startedAt = performance.now();
  } else if (type === "riddle") {
    const riddle = randomChoice(random, riddleBank);
    minigame.prompt = riddle.q;
    minigame.answer = riddle.a;
  } else if (type === "mash") {
    minigame.target = 18;
  } else if (type === "stack") {
    minigame.marker = random();
    minigame.stackTarget = 0.5;
    minigame.stackWidth = 0.34;
  }
  renderMinigame();
}

function makeAnswerOptions(random, answer) {
  const options = new Set([String(answer)]);
  while (options.size < 4) {
    const miss = answer + Math.floor(random() * 13) - 6;
    if (miss !== answer && miss > 0) options.add(String(miss));
  }
  return Array.from(options).sort(() => random() - 0.5);
}

function renderMinigame() {
  if (!minigame) return;
  ui.minigameStage.innerHTML = "";
  if (minigame.type === "timing") {
    const track = document.createElement("div");
    track.className = "timing-track";
    const zone = document.createElement("div");
    zone.className = "timing-zone";
    const marker = document.createElement("div");
    marker.className = "timing-marker";
    marker.style.left = `${minigame.marker * 100}%`;
    track.append(zone, marker);
    const meter = document.createElement("div");
    meter.className = "mini-meter";
    const fill = document.createElement("span");
    fill.style.width = `${minigame.progress * 34}%`;
    meter.append(fill);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Stop";
    button.addEventListener("click", handleTimingStop);
    ui.minigameStage.append(track, meter, button);
  } else if (minigame.type === "memory") {
    const pattern = document.createElement("p");
    pattern.textContent = `Pattern: ${minigame.sequence.join(" ")}`;
    const buttons = document.createElement("div");
    buttons.className = "mini-buttons";
    for (const rune of ["A", "B", "C", "D"]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = rune;
      button.addEventListener("click", () => handleMemoryChoice(rune));
      buttons.append(button);
    }
    ui.minigameStage.append(pattern, buttons);
  } else if (minigame.type === "search") {
    const hint = document.createElement("p");
    hint.textContent = `Find ${3 - minigame.found.size} useful signs.`;
    const grid = document.createElement("div");
    grid.className = "search-grid";
    for (let i = 0; i < 16; i += 1) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = minigame.found.has(i) ? "Found" : "?";
      if (minigame.found.has(i)) button.classList.add("found");
      button.addEventListener("click", () => handleSearchCell(i));
      grid.append(button);
    }
    ui.minigameStage.append(hint, grid);
  } else if (minigame.type === "barter") {
    const hint = document.createElement("p");
    hint.textContent = "Read the moment and choose an approach.";
    const buttons = document.createElement("div");
    buttons.className = "mini-buttons";
    for (const option of ["Kind", "Firm", "Clever", "Patient"]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = option;
      button.addEventListener("click", () => handleBarter(option));
      buttons.append(button);
    }
    ui.minigameStage.append(hint, buttons);
  } else if (minigame.type === "math") {
    const problem = document.createElement("p");
    problem.textContent = `${minigame.prompt} = ?`;
    const buttons = document.createElement("div");
    buttons.className = "mini-buttons";
    for (const option of minigame.options) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = option;
      button.addEventListener("click", () => handleMath(option));
      buttons.append(button);
    }
    ui.minigameStage.append(problem, buttons);
  } else if (minigame.type === "mash") {
    const hint = document.createElement("p");
    hint.textContent = `Power: ${minigame.progress}/${minigame.target}`;
    const meter = document.createElement("div");
    meter.className = "mini-meter";
    const fill = document.createElement("span");
    fill.style.width = `${Math.min(100, (minigame.progress / minigame.target) * 100)}%`;
    meter.append(fill);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Push";
    button.addEventListener("click", handleMash);
    ui.minigameStage.append(hint, meter, button);
  } else if (minigame.type === "typing") {
    const phrase = document.createElement("p");
    phrase.textContent = `${minigame.answer} (${minigame.requiredWpm} WPM required)`;
    const input = document.createElement("input");
    input.className = "mini-input";
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("autocorrect", "off");
    input.placeholder = "Type the line exactly";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Speak";
    button.addEventListener("click", () => handleTyping(input.value));
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") handleTyping(input.value);
    });
    ui.minigameStage.append(phrase, input, button);
    input.focus();
  } else if (minigame.type === "riddle") {
    const question = document.createElement("p");
    question.textContent = minigame.prompt;
    const input = document.createElement("input");
    input.className = "mini-input";
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.placeholder = "Type your answer";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Answer";
    button.addEventListener("click", () => handleRiddle(input.value));
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") handleRiddle(input.value);
    });
    ui.minigameStage.append(question, input, button);
    input.focus();
  } else if (minigame.type === "stack") {
    const track = document.createElement("div");
    track.className = "timing-track";
    const zone = document.createElement("div");
    zone.className = "timing-zone";
    zone.style.left = `${(minigame.stackTarget - minigame.stackWidth / 2) * 100}%`;
    zone.style.width = `${minigame.stackWidth * 100}%`;
    const marker = document.createElement("div");
    marker.className = "timing-marker";
    marker.style.left = `${minigame.marker * 100}%`;
    track.append(zone, marker);
    const hint = document.createElement("p");
    hint.textContent = `Stack height: ${minigame.progress}/4`;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Drop";
    button.addEventListener("click", handleStackDrop);
    ui.minigameStage.append(track, hint, button);
  }
}

function updateMinigame(delta) {
  if (!minigame) return;
  if (minigame.type === "mash") {
    minigame.progress = Math.max(0, minigame.progress - delta * 2.6);
    return;
  }
  if (minigame.type !== "timing" && minigame.type !== "stack") return;
  minigame.marker += delta * 0.9 * minigame.direction;
  if (minigame.marker > 1) {
    minigame.marker = 1;
    minigame.direction = -1;
  } else if (minigame.marker < 0) {
    minigame.marker = 0;
    minigame.direction = 1;
  }
  const marker = ui.minigameStage.querySelector(".timing-marker");
  if (marker) marker.style.left = `${minigame.marker * 100}%`;
}

function handleTimingStop() {
  if (!minigame) return;
  if (minigame.marker >= 0.42 && minigame.marker <= 0.58) {
    minigame.progress += 1;
    if (minigame.progress >= 3) {
      completeQuestObjective(minigame.objective, "Good hands and good timing finish the job.");
      return;
    }
  } else {
    minigame.mistakes += 1;
    if (minigame.mistakes >= 3) {
      player.hp = Math.max(1, player.hp - 1);
      updateHud();
      minigame.mistakes = 0;
      logEvent("Slip", "The work costs you 1 HP.");
    }
  }
  renderMinigame();
}

function handleMemoryChoice(choice) {
  if (!minigame) return;
  if (choice === minigame.sequence[minigame.index]) {
    minigame.index += 1;
    if (minigame.index >= minigame.sequence.length) {
      completeQuestObjective(minigame.objective, "You keep the pattern straight.");
      return;
    }
    ui.minigameText.textContent = `Correct. ${minigame.sequence.length - minigame.index} marks remain.`;
  } else {
    minigame.index = 0;
    ui.minigameText.textContent = "The pattern slips. Start again.";
  }
}

function handleSearchCell(index) {
  if (!minigame || minigame.found.has(index)) return;
  if (minigame.targetCells.has(index)) {
    minigame.found.add(index);
    if (minigame.found.size >= minigame.targetCells.size) {
      completeQuestObjective(minigame.objective, "You find exactly what the job needed.");
      return;
    }
  } else {
    minigame.mistakes += 1;
    ui.minigameText.textContent = minigame.mistakes > 1 ? "Still nothing useful there." : "That sign leads nowhere.";
  }
  renderMinigame();
}

function handleBarter(option) {
  if (!minigame) return;
  if (option === minigame.answer) {
    completeQuestObjective(minigame.objective, "You choose the right pressure and the matter turns.");
  } else {
    minigame.mistakes += 1;
    ui.minigameText.textContent = minigame.mistakes >= 2
      ? `They soften after the failed angle. Try ${minigame.answer.toLowerCase()}.`
      : "That approach lands poorly.";
  }
}

function handleMath(option) {
  if (!minigame) return;
  if (option === minigame.answer) {
    completeQuestObjective(minigame.objective, "The numbers settle cleanly.");
  } else {
    minigame.mistakes += 1;
    ui.minigameText.textContent = minigame.mistakes >= 2
      ? `The ledger margin suggests ${minigame.answer}.`
      : "The arithmetic does not balance.";
  }
}

function handleMash() {
  if (!minigame) return;
  minigame.progress += 1;
  if (minigame.progress >= minigame.target) {
    completeQuestObjective(minigame.objective, "You put your back into it and the weight moves.");
    return;
  }
  renderMinigame();
}

function handleTyping(value) {
  if (!minigame) return;
  const typed = value.trim().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"'); // phones curl their quotes
  const elapsedMinutes = Math.max(0.01, (performance.now() - minigame.startedAt) / 60000);
  const words = typed.length / 5;
  const wpm = Math.round(words / elapsedMinutes);
  if (typed === minigame.answer && wpm >= minigame.requiredWpm) {
    completeQuestObjective(minigame.objective, `The words land cleanly at ${wpm} WPM.`);
  } else if (typed === minigame.answer) {
    minigame.mistakes += 1;
    ui.minigameText.textContent = `Clean line, but ${wpm} WPM is too slow. Need ${minigame.requiredWpm} WPM.`;
  } else {
    minigame.mistakes += 1;
    ui.minigameText.textContent = "The room winces at the stumble. Try the line exactly.";
  }
}

function handleRiddle(option) {
  if (!minigame) return;
  const answer = option.trim().toLowerCase();
  if (answer === minigame.answer.toLowerCase()) {
    completeQuestObjective(minigame.objective, "The quiet answer feels true.");
  } else {
    minigame.mistakes += 1;
    ui.minigameText.textContent = minigame.mistakes >= 2
      ? "Listen for what answers without speaking."
      : "That answer has the wrong shape.";
  }
}

function handleStackDrop() {
  if (!minigame) return;
  const drift = Math.abs(minigame.marker - minigame.stackTarget);
  if (drift <= minigame.stackWidth / 2) {
    minigame.progress += 1;
    minigame.stackTarget = minigame.marker;
    minigame.stackWidth = Math.max(0.12, minigame.stackWidth * 0.82);
    if (minigame.progress >= 4) {
      completeQuestObjective(minigame.objective, "The tower holds steady.");
      return;
    }
  } else {
    minigame.mistakes += 1;
    minigame.stackWidth = Math.max(0.1, minigame.stackWidth * 0.72);
    ui.minigameText.textContent = minigame.mistakes >= 2 ? "Breathe, then drop over the last crate." : "The crate clips the edge.";
  }
  renderMinigame();
}

function completeQuestObjective(objective, resultText) {
  objective.completed = true;
  completedQuestIds.add(`${objective.boardKey}:${objective.template.id}`);
  player.gold += objective.template.reward;
  gainXp(objective.template.xp, objective.template.title);
  updateHud();
  updateQuestTracker();
  logEvent("Done", `${objective.template.title}: +${objective.template.reward} gold, +${objective.template.xp} XP.`);
  fxBanner("Quest Complete", objective.template.title);
  showPrompt(resultText);
  closeMinigame();
}

function startWorldAttack() {
  if (combatState) return;
  if (gameMode === "tavern") {
    showPrompt("No blades in the tavern.");
    return;
  }
  const target = nearbyThreat || nearestEngageable();
  if (!target) {
    showPrompt("Nothing in reach or bowshot to attack.");
    return;
  }
  engageHostile(target);
}

function performObserve() {
  if (combatState || minigame) return;
  fxRipple("#cfe3ef");
  if (searchForHidden()) return;
  if (gameMode === "dungeon") {
    const chest = nearestDungeonChest();
    if (chest) {
      showPrompt("A sealed chest waits beyond the old chamber.");
    } else if (nearbyThreat) {
      showPrompt(`${nearbyThreat.kind}: ${nearbyThreat.intent}`);
    } else {
      showPrompt("Dust, old stone, and a stair back to daylight.");
    }
    return;
  }
  if (gameMode !== "world") {
    showPrompt("Take that back outside.");
    return;
  }
  const dc = nearbyThreat ? 12 : 10;
  const result = rollD20("wis", dc, "Perception", { skill: "perception" });
  if (result.success) {
    const text = nearbyThreat
      ? `${nearbyThreat.kind}: ${nearbyThreat.intent}`
      : nearestNpc
        ? `${nearestNpc.name} seems ${nearestNpc.mood.toLowerCase()} and tied to ${nearestNpc.hook}.`
        : "You catch fresh tracks, a stronger road line, and the shape of the land.";
    showPrompt(text);
    logEvent("Observe", text);
  } else {
    showPrompt("Nothing beyond the obvious settles into focus.");
  }
}

function performSearch() {
  if (combatState || minigame) return;
  fxRipple("#e0b457");
  if (searchForHidden()) return;
  if (gameMode === "dungeon") {
    const chest = nearestDungeonChest();
    if (chest) {
      openDungeonChest();
    } else {
      showPrompt("You turn up only grit and old mortar.");
    }
    return;
  }
  if (gameMode !== "world") {
    showPrompt("There is not much to search in arm's reach here.");
    return;
  }
  const dc = 11;
  const result = rollD20("int", dc, "Investigation", { skill: "investigation" });
  if (result.success) {
    const gold = 1 + Math.floor(Math.random() * 5);
    player.gold += gold;
    const reward = randomChoice(Math.random, ["herbs", "a tucked coin purse", "a clean trail mark", "a useful scrap of cord"]);
    showPrompt(`You find ${reward} and ${gold} gold.`);
    logEvent("Search", `Found ${reward} and ${gold} gold.`);
  } else {
    showPrompt("You turn up only dust and old boot prints.");
  }
  updateHud();
}

function campAction() {
  if (combatState || minigame) return;
  if (gameMode === "dungeon") {
    showPrompt("This is a bad place to lower your guard.");
    return;
  }
  if (gameMode !== "world") {
    openRestMenu(false);
    return;
  }
  openRestMenu(true);
}

function resetMap() {
  worldSeed = Math.floor(Math.random() * 1000000);
  clearWorldMemos();
  worldMemory = freshWorldMemory();
  player.party = [];
  player.partyRefusals = {};
  chunks.clear();
  chunkTerrain.clear();
  chunkQueue.length = 0;
  chunkViewSignature = "";
  noiseKeys.clear();
  resetRenderCaches();
  fxIris();
  visibleChunkKeys.clear();
  worldModel = settlementModel(settlementAtCell(0, 0));
  dungeonSite = null;
  dungeonState = null;
  activeQuests = [];
  availableQuests = [];
  completedQuestIds = new Set();
  questIdCounter = 0;
  currentBoardKey = "";
  sceneSites = [];
  prepareTavernFor(worldModel.buildings.find((building) => building.kind === "Tavern"), { fresh: true });
  gameMode = "world";
  worldClock = 8 * 60;
  activeNpc = null;
  nearestNpc = null;
  nearbyThreat = null;
  combatState = null;
  closeCombat();
  clearDice();
  currentChunkId = "";
  queuedDirection = null;
  // Just south of the well in the square.
  player.x = TILE / 2;
  player.y = TILE * 2.5;
  snapCamera();
  player.fromX = TILE / 2;
  player.fromY = TILE * 2.5;
  player.targetX = TILE / 2;
  player.targetY = TILE * 2.5;
  player.moveProgress = 0;
  player.moving = false;
  player.facing = "down";
  player.walkClock = 0;
  player.tempAc = 0;
  restoreOnLongRest();
  buildSkillSites();
  closeSkillSite();
  ui.eventLog.innerHTML = "";
  closeNpc();
  closeQuestPanel();
  closeMinigame();
  closeCombat();
  toggleInventoryPanel(false);
  preloadChunks();
  updateHud();
  updateQuestTracker();
  checkArea();
  logEvent("Seed", `A new hero sets out across ${CONTINENT_NAME}.`);
  saveGame();
}

// One bad frame must never end the game: the next frame is always asked for first,
// and a fight that can't be drawn or updated is called off instead of freezing.
const loopFaults = { streak: 0, seen: new Set() };

function gameLoop(now) {
  requestAnimationFrame(gameLoop);
  try {
    gameFrame(now);
    loopFaults.streak = 0;
  } catch (error) {
    recoverFromFault(error);
  }
}

function recoverFromFault(error) {
  loopFaults.streak += 1;
  const message = String(error?.message || error);
  if (!loopFaults.seen.has(message)) {
    loopFaults.seen.add(message);
    console.error("Frame error", error);
  }
  // Undo whatever half-finished drawing left behind.
  for (let i = 0; i < 40; i += 1) ctx.restore();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.filter = "none";
  if (combatState && loopFaults.streak >= 3) {
    loopFaults.streak = 0;
    abandonCombat(combatState, "Something went wrong, so the fight was called off.");
  }
}

// Each part of the world moves on its own: if one can't this frame, the rest still do.
function frameStep(run) {
  try {
    run();
  } catch (error) {
    const message = String(error?.message || error);
    if (loopFaults.seen.has(message)) return;
    loopFaults.seen.add(message);
    console.error("Frame step error", error);
  }
}

function gameFrame(now) {
  const delta = Math.min(0.05, Math.max(0, now - lastTime) / 1000);
  lastTime = now;

  // The world holds still while you study the map, and needn't be redrawn behind it.
  if (worldMapOpen) return;

  frameStep(() => movePlayer(delta));
  frameStep(() => tickWorldClock(delta));
  frameStep(() => updateCameraMotion(delta));
  if (gameMode === "world") {
    frameStep(preloadChunks);
    frameStep(() => pumpChunkQueue(4));
    frameStep(checkArea);
  }
  if (skillSitesDirty) frameStep(refreshSkillSites);
  frameStep(() => updateAutosave(delta));
  frameStep(() => updateNearestNpc());
  frameStep(() => tickDiscoveries(delta));
  frameStep(() => tickWaypoint(delta));
  frameStep(() => tickStories(delta));
  frameStep(() => updateQuestTrackerIfNeeded());
  frameStep(() => updateNpcSpeech(delta));
  if (!combatState) frameStep(() => updateWorldMovement(delta));
  if (!combatState) frameStep(() => updateStealth(delta, now));
  frameStep(() => updateCompanions(delta));
  frameStep(() => updateMinigame(delta));
  frameStep(() => updateDiceOverlay(delta));
  updateCombat(delta);
  render(now, delta * combatTimeScale());

  if (promptTimer > 0) {
    promptTimer -= delta;
  }
}

window.addEventListener("resize", resize);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  // Ctrl+C and the like belong to the browser.
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (characterUiOpen) {
    if (typeof spellbookIsOpen === "function" && spellbookIsOpen()) {
      if (key === "escape" || key === "b") closeSpellbook();
      return;
    }
    if (key === "escape") {
      if (creator && !creatorRequired) closeCreator();
      else if (!creator) closeSheet();
    } else if (key === "c" && !creator) {
      closeSheet();
    }
    return;
  }
  if (event.target?.tagName === "INPUT" && key !== "escape") return;
  if (lootState) {
    if (key === "escape") closeLootWindow();
    else if ((key === " " || key === "enter" || key === "e") && !event.repeat) lootTakeAll();
    event.preventDefault();
    return;
  }
  if (worldMapOpen) {
    if (skipRide()) {
      event.preventDefault();
      return;
    }
    if (key === "m" || key === "escape") closeWorldMap();
    else if (key === "+" || key === "=") zoomWorldMap(1.3);
    else if (key === "-") zoomWorldMap(1 / 1.3);
    else mapKey(key);
    event.preventDefault();
    return;
  }
  if (combatState && combatKey(event)) return;
  if (key === "shift" && !event.repeat && !combatState && !minigame && !activeNpc && !activeSite) {
    toggleSneak();
    return;
  }
  if (key === "g" && !combatState && !minigame) {
    toggleGrid();
    return;
  }
  if (key === "m" && !combatState && !minigame) {
    event.preventDefault();
    openWorldMap();
    return;
  }
  if (key === "c") {
    event.preventDefault();
    openSheet();
    return;
  }
  if (key === "b" && !combatState && !minigame) {
    event.preventDefault();
    openSpellbook();
    return;
  }
  if (key === "i") {
    event.preventDefault();
    toggleInventoryPanel();
    return;
  }
  if (inventoryVisible && key !== "escape") {
    event.preventDefault();
    return;
  }
  if (key === "+" || key === "=") {
    event.preventDefault();
    zoomBy(1.2);
    return;
  }
  if (key === "-" || key === "_") {
    event.preventDefault();
    zoomBy(1 / 1.2);
    return;
  }
  if (key in movementKeys) {
    queuedDirection = movementKeys[key];
    keys.add(key);
    if (!event.repeat) {
      tappedDirections.set(queuedDirection, performance.now());
      // Walking off ends a conversation.
      if (activeNpc) closeNpc();
      if (activeSite) closeSkillSite();
    }
    event.preventDefault();
  }
  if (key === "1") {
    event.preventDefault();
    performObserve();
  }
  if (key === "2") {
    event.preventDefault();
    performSearch();
  }
  if (key === "3") {
    event.preventDefault();
    startWorldAttack();
  }
  if (key === "4") {
    event.preventDefault();
    campAction();
  }
  if (key === "5") {
    event.preventDefault();
    toggleSheet();
  }
  if (key === " ") {
    event.preventDefault();
    if (minigame && minigame.type === "mash") {
      handleMash();
    } else if (!event.repeat) {
      if (minigame && minigame.type === "timing") handleTimingStop();
      else if (minigame && minigame.type === "stack") handleStackDrop();
      else interactWithNearestOrActive();
    }
  }
  if ((key === "e" || (key === "enter" && !event.target?.closest?.("button"))) && !event.repeat) interactWithNearestOrActive();
  if (key === "h" && !event.repeat) quickHeal();
  if (key === "r" && !event.repeat) toggleJourney();
  if (key === "escape") {
    toggleInventoryPanel(false);
    closeNpc();
    closeSkillSite();
    closeQuestPanel();
    closeMinigame();
    closeCombat();
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  keys.delete(key);
  if (movementKeys[key] && queuedDirection === movementKeys[key] && !directionIsHeld(queuedDirection)) {
    queuedDirection = null;
  }
});

canvas.addEventListener("wheel", (event) => {
  event.preventDefault();
  zoomBy(event.deltaY < 0 ? 1.12 : 1 / 1.12);
}, { passive: false });

document.querySelectorAll("[data-collapse]").forEach((button) => {
  const panel = button.closest(".hud");
  if (window.innerWidth <= 760) panel.classList.add("collapsed");
  // Pulled down to a narrow window, it folds away rather than cover the world.
  window.matchMedia("(max-width: 760px)").addEventListener("change", (event) => {
    panel.classList.toggle("collapsed", event.matches);
    button.setAttribute("aria-expanded", String(!event.matches));
  });
  button.setAttribute("aria-expanded", String(!panel.classList.contains("collapsed")));
  button.addEventListener("click", () => {
    const collapsed = panel.classList.toggle("collapsed");
    button.setAttribute("aria-expanded", String(!collapsed));
  });
});

canvas.addEventListener("pointerdown", (event) => {
  if (lootState || worldMapOpen) return;
  if (combatState) {
    fightPress(event);
    return;
  }
  // A click outside a conversation closes it.
  if (activeNpc || activeSite) {
    closeNpc();
    closeSkillSite();
    return;
  }
  const cam = camera();
  const { x: wx, y: wy } = pointerSpot(event, cam);
  if (gameMode === "dungeon") {
    const chest = nearestDungeonChest();
    if (chest && Math.hypot(chest.x - wx, chest.y - wy) < 28) {
      openDungeonChest();
      return;
    }
    const hostile = dungeonState.hostiles.find((h) => !h.defeated && Math.hypot(h.x - wx, h.y - wy) < 28);
    if (hostile) {
      clickHostile(hostile);
      return;
    }
    if (isNearDungeonExit() && Math.hypot(dungeonState.entrance.x - wx, dungeonState.entrance.y - wy) < 30) {
      leaveDungeon();
      return;
    }
    walkToClick(event, wx, wy);
    return;
  }
  if (gameMode === "tavern") {
    const actor = nearestTavernActor();
    if (actor && Math.hypot(actor.x - wx, actor.y - wy) < 30) {
      openNpc(actor);
      return;
    }
    walkToClick(event, wx, wy);
    return;
  }
  const clickedSite = nearestSkillSite();
  if (clickedSite && Math.hypot(clickedSite.x - wx, clickedSite.y - wy) < 40) {
    openSkillSite(clickedSite);
    return;
  }
  if (caravanWagonNear(wx, wy + 16, TILE * 1.1)) {
    if (caravanWagonNear(player.x, player.y, CARAVAN_REACH * 1.4)) openCaravans();
    else walkToClick(event, wx, wy);
    return;
  }
  const objective = nearestQuestObjective();
  if (objective && Math.hypot(objective.x - wx, objective.y - wy) < 34) {
    startObjective(objective);
    return;
  }
  if (dungeonSite && Math.hypot(dungeonSite.x - wx, dungeonSite.y - wy) < 32 && Math.hypot(dungeonSite.x - player.x, dungeonSite.y - player.y) < 92) {
    enterDungeon();
    return;
  }
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk) continue;
    for (const hostile of chunk.hostiles || []) {
      if (!hostile.defeated && Math.hypot(hostile.x - wx, hostile.y - wy) < 28) {
        clickHostile(hostile);
        return;
      }
    }
  }
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk) continue;
    for (const animal of chunk.animals || []) {
      if (Math.hypot(animal.x - wx, animal.y - (wy + 4)) < 24) {
        promptAnimal(animal);
        return;
      }
    }
    for (const npc of chunk.npcs) {
      if (Math.hypot(npc.x - wx, npc.y - wy) < 28 && Math.hypot(npc.x - player.x, npc.y - player.y) < 92) {
        openNpc(npc);
        return;
      }
    }
  }
  walkToClick(event, wx, wy);
});

document.getElementById("closeNpc").addEventListener("click", () => closeNpc());
document.getElementById("restButton").addEventListener("click", shortRest);
document.getElementById("gridButton").addEventListener("click", () => toggleGrid());
document.getElementById("zoomInButton").addEventListener("click", () => zoomBy(1.2));
document.getElementById("zoomOutButton").addEventListener("click", () => zoomBy(1 / 1.2));
document.getElementById("inventoryToggleButton").addEventListener("click", () => toggleInventoryPanel());
document.getElementById("toggleKitButton").addEventListener("click", () => toggleInventoryPanel(false));
document.getElementById("kitBackdrop").addEventListener("click", () => toggleInventoryPanel(false));
document.getElementById("closeQuest").addEventListener("click", closeQuestPanel);
document.getElementById("closeMinigame").addEventListener("click", closeMinigame);
document.getElementById("worldObserveButton").addEventListener("click", performObserve);
document.getElementById("worldSearchButton").addEventListener("click", performSearch);
document.getElementById("worldAttackButton").addEventListener("click", startWorldAttack);
document.getElementById("worldCampButton").addEventListener("click", campAction);
document.getElementById("worldRollButton").addEventListener("click", () => toggleSheet());
document.getElementById("closeEncounter").addEventListener("click", () => closeSkillSite());
document.getElementById("heroName").addEventListener("click", () => toggleSheet());

function bootGame() {
  resize();
  const save = loadCharacterRecord() ? readSave() : null;
  if (save) {
    worldSeed = save.seed;
    noiseKeys.clear();
  }
  worldModel = settlementModel(settlementAtCell(0, 0));
  buildSkillSites();
  initCharacter();
  if (save) worldMemory = { ...freshWorldMemory(), ...(save.memory || {}) };
  prepareTavernFor(worldModel.buildings.find((building) => building.kind === "Tavern"), { fresh: true });
  if (save) loadSaveSafely(save);
  for (const step of [pickQuestTemplates, refreshCurrentSettlement, preloadChunks, updateHud, () => toggleInventoryPanel(false), updateQuestTracker, checkArea]) frameStep(step);
  if (save?.arrivedInNewWorld) logEvent("World", `The land has changed: you are in ${CONTINENT_NAME} now, setting out from the Vale with all you carried.`);
  logEvent("Begin", save ? "You pick up the road where you left it." : "A road sign creaks above the green as Waymark Vale wakes around you.");
  snapCamera();
  lastTime = performance.now();
  frameStep(() => render(lastTime, 0));
  document.body.classList.remove("booting");
  // The timer covers tabs where the fade never runs, such as one opened in the background.
  const loader = document.getElementById("loader");
  loader?.addEventListener("animationend", () => loader.remove());
  setTimeout(() => loader?.remove(), 700);
  window.waymarkBootMs = performance.now();
  frameStep(warmWorldMap);
  requestAnimationFrame(gameLoop);
}

// Yield for one frame so the loader is on screen before any world generation runs.
// A timer backs up the frame request, because background tabs get no frames.
let booted = false;
function bootOnce() {
  if (booted) return;
  booted = true;
  bootGame();
}
function scheduleBoot() {
  requestAnimationFrame(() => setTimeout(bootOnce, 0));
  setTimeout(bootOnce, 400);
}
// Deferred scripts run before DOMContentLoaded, so this waits for the ones after this file.
if (document.readyState !== "complete") document.addEventListener("DOMContentLoaded", scheduleBoot);
else scheduleBoot();
