"use strict";
// Monsters from the 5e System Reference Document (SRD 5.1), with their stat blocks as
// written: AC, hit points, speed, saves, every attack with its to-hit and damage dice,
// damage resistances and immunities, and XP by challenge rating. They appear in the
// wilds by danger: the tougher the creature, the further from the Vale it roams.
//
// Each entry: size, type, cr, xp, ac, hp, speed, saves (final save bonuses),
// attacks [{ name, bonus, dice: [count, sides, flat], type, plus: [count, sides, type] }],
// multi (how many of the listed attacks it makes each turn, in order), riders,
// resist / immune / vulnerable / condImmune, biomes, look.

const BESTIARY = {
  Zombie: {
    size: "Medium", type: "undead", cr: 0.25, xp: 50, ac: 8, hp: 22, speed: 20,
    saves: { str: 1, dex: -2, con: 3, int: -4, wis: 0, cha: -3 },
    attacks: [{ name: "Slam", bonus: 3, dice: [1, 6, 1], type: "bludgeoning" }],
    immune: ["poison"], condImmune: ["poisoned"], traits: ["Undead Fortitude"],
    biomes: ["fields", "river", "crypt", "barrow"], intent: "Shambles on, whatever you do to it.",
    look: { skin: "#7d8a66", cloth: "#4a4438", hood: null, weapon: null, slump: true },
  },
  Kobold: {
    size: "Small", type: "humanoid", cr: 0.125, xp: 25, ac: 12, hp: 5, speed: 30,
    saves: { str: -2, dex: 2, con: -1, int: -1, wis: -2, cha: -1 },
    attacks: [{ name: "Dagger", bonus: 4, dice: [1, 4, 2], type: "piercing" }],
    traits: ["Pack Tactics", "Sunlight Sensitivity"], biomes: ["mountains", "road"], intent: "Yips and darts in with a dagger.",
    look: { skin: "#a8543a", cloth: "#5a3a2a", hood: null, weapon: "sword", muzzle: true, scale: 0.72 },
  },
  Goblin: {
    size: "Small", type: "humanoid", cr: 0.25, xp: 50, ac: 15, hp: 7, speed: 30,
    saves: { str: -1, dex: 2, con: 0, int: 0, wis: -1, cha: -1 },
    attacks: [{ name: "Scimitar", bonus: 4, dice: [1, 6, 2], type: "slashing" }],
    traits: ["Nimble Escape"], biomes: ["woods", "road"], intent: "Cackles, slashes, and slips away.",
    look: { skin: "#7a9a4a", cloth: "#4a3a2a", hood: null, weapon: "sword", scale: 0.78 },
  },
  Gargoyle: {
    size: "Medium", type: "elemental", cr: 2, xp: 450, ac: 15, hp: 52, speed: 30,
    saves: { str: 2, dex: 0, con: 3, int: -2, wis: 0, cha: -2 },
    attacks: [{ name: "Bite", bonus: 4, dice: [1, 6, 2], type: "piercing" }, { name: "Claws", bonus: 4, dice: [1, 6, 2], type: "slashing" }],
    multi: 2, resist: ["nonmagical"], immune: ["poison"], condImmune: ["exhaustion", "petrified", "poisoned"],
    traits: ["False Appearance", "Fly 60 ft"], biomes: ["mountains", "road"], intent: "A statue, until it moves.",
    look: { skin: "#7c7e80", cloth: "#5a5c5e", hood: null, weapon: null, horns: true, batWings: true },
  },
  Orc: {
    size: "Medium", type: "humanoid", cr: 0.5, xp: 100, ac: 13, hp: 15, speed: 30,
    saves: { str: 3, dex: 1, con: 3, int: -2, wis: 0, cha: 0 },
    attacks: [{ name: "Greataxe", bonus: 5, dice: [1, 12, 3], type: "slashing" }],
    traits: ["Aggressive"], biomes: ["mountains", "woods"], intent: "Charges in swinging a greataxe.",
    look: { skin: "#6f8a4a", cloth: "#4a3a2a", hood: null, helm: null, weapon: "axe", tusks: true },
  },
  Gnoll: {
    size: "Medium", type: "humanoid", cr: 0.5, xp: 100, ac: 15, hp: 22, speed: 30,
    saves: { str: 2, dex: 1, con: 0, int: -2, wis: 0, cha: -2 },
    attacks: [{ name: "Spear", bonus: 4, dice: [1, 6, 2], type: "piercing" }],
    traits: ["Rampage"], biomes: ["fields", "road"], intent: "Cackles and jabs with a spear.",
    look: { skin: "#a08a5a", cloth: "#5a4030", hood: null, weapon: "sword", muzzle: true, scale: 1.08 },
  },
  Hobgoblin: {
    size: "Medium", type: "humanoid", cr: 0.5, xp: 100, ac: 18, hp: 11, speed: 30,
    saves: { str: 1, dex: 1, con: 1, int: 0, wis: 0, cha: -1 },
    attacks: [{ name: "Longsword", bonus: 3, dice: [1, 8, 1], type: "slashing" }],
    traits: ["Martial Advantage"], biomes: ["road", "mountains"], intent: "Keeps formation, shield up.",
    look: { skin: "#c0623a", cloth: "#7a2a22", hood: null, helm: "#5e6268", weapon: "sword" },
  },
  Bugbear: {
    size: "Medium", type: "humanoid", cr: 1, xp: 200, ac: 16, hp: 27, speed: 30,
    saves: { str: 2, dex: 2, con: 1, int: -1, wis: 0, cha: -1 },
    attacks: [{ name: "Morningstar", bonus: 4, dice: [2, 8, 2], type: "piercing" }],
    traits: ["Brute", "Surprise Attack"], biomes: ["woods", "road"], intent: "Lurks, then hits very hard.",
    look: { skin: "#9a6a3a", cloth: "#4a3a2a", hood: null, weapon: "axe", scale: 1.15 },
  },
  "Giant Spider": {
    size: "Large", type: "beast", cr: 1, xp: 200, ac: 14, hp: 26, speed: 30,
    saves: { str: 2, dex: 3, con: 1, int: -4, wis: 0, cha: -3 },
    attacks: [{ name: "Bite", bonus: 5, dice: [1, 8, 3], type: "piercing", plus: [2, 8, "poison"], plusSave: { ability: "con", dc: 11 } }],
    riders: [{ cond: "restrained", save: "dex", dc: 12, escape: 12, text: "Web lashes around you" }],
    traits: ["Spider Climb", "Web Sense", "Web Walker"], biomes: ["woods", "cave", "mine"], intent: "Drops on a thread, fangs first.",
    look: { draw: "spider", color: "#2e2a2c", mark: "#8a2a24", scale: 1.5 },
  },
  "Brown Bear": {
    size: "Large", type: "beast", cr: 1, xp: 200, ac: 11, hp: 34, speed: 40,
    saves: { str: 4, dex: 0, con: 3, int: -4, wis: 1, cha: -2 },
    attacks: [{ name: "Bite", bonus: 6, dice: [1, 8, 4], type: "piercing" }, { name: "Claws", bonus: 6, dice: [2, 6, 4], type: "slashing" }],
    multi: 2, traits: ["Keen Smell"], biomes: ["woods", "mountains"], intent: "Rears up, then mauls.",
    look: { beast: { body: "#6a4a30", accent: "#3a2818", headColor: "#7a5638", ears: "round", earColor: "#3a2818", tail: 0.1, tailColor: "#3a2818", legs: 9, bodyHeight: 12, head: 7.5, snout: 0.75, snoutColor: "#8a6a48", legColor: "#4a3220", eye: "#2a1a10" }, scale: 1.45, long: 1.15 },
  },
  "White Dragon Wyrmling": {
    size: "Medium", type: "dragon", cr: 2, xp: 450, ac: 16, hp: 32, speed: 30,
    saves: { str: 2, dex: 2, con: 4, int: -3, wis: 2, cha: 2 },
    attacks: [{ name: "Bite", bonus: 4, dice: [1, 10, 2], type: "piercing", plus: [1, 4, "cold"] }],
    breath: { name: "Cold Breath", dice: [5, 8], type: "cold", save: "con", dc: 12, recharge: 5 },
    immune: ["cold"], biomes: ["mountains"], intent: "Hisses frost and snaps.",
    look: { draw: "dragon", body: "#dfe8ee", belly: "#b8c8d4", wing: "#a8c0d0", horn: "#e8e4d8", scale: 0.9 },
  },
  Ogre: {
    size: "Large", type: "giant", cr: 2, xp: 450, ac: 11, hp: 59, speed: 40,
    saves: { str: 4, dex: -1, con: 3, int: -3, wis: -2, cha: -2 },
    attacks: [{ name: "Greatclub", bonus: 6, dice: [2, 8, 4], type: "bludgeoning" }],
    biomes: ["mountains", "fields", "road", "cave"], intent: "Lumbers over and swings a tree-trunk club.",
    look: { skin: "#a08a64", cloth: "#5a4a32", hood: null, weapon: "club", scale: 1.55 },
  },
  Owlbear: {
    size: "Large", type: "monstrosity", cr: 3, xp: 700, ac: 13, hp: 59, speed: 40,
    saves: { str: 5, dex: 1, con: 3, int: -4, wis: 1, cha: -2 },
    attacks: [{ name: "Beak", bonus: 7, dice: [1, 10, 5], type: "piercing" }, { name: "Claws", bonus: 7, dice: [2, 8, 5], type: "slashing" }],
    multi: 2, traits: ["Keen Sight and Smell"], biomes: ["woods"], intent: "Screeches and tears.",
    look: { beast: { body: "#7a5a3a", accent: "#4a3422", headColor: "#c8b08a", ears: "point", earColor: "#7a5a3a", tail: 0.1, tailColor: "#4a3422", legs: 9, bodyHeight: 12, head: 8, snout: 0.45, snoutColor: "#3a3028", legColor: "#4a3422", eye: "#e0a030" }, scale: 1.45, long: 1.05, beak: true },
  },
  Minotaur: {
    size: "Large", type: "monstrosity", cr: 3, xp: 700, ac: 14, hp: 76, speed: 40,
    saves: { str: 4, dex: 0, con: 3, int: -2, wis: 3, cha: -1 },
    attacks: [{ name: "Greataxe", bonus: 6, dice: [2, 12, 4], type: "slashing" }, { name: "Gore", bonus: 6, dice: [2, 8, 4], type: "piercing" }],
    multi: 1, riders: [{ cond: "prone", save: "str", dc: 14, text: "The charge throws you down", charge: true }],
    traits: ["Charge", "Labyrinthine Recall", "Reckless"], biomes: ["mountains", "mine"], intent: "Lowers its horns and charges.",
    look: { skin: "#6a4a32", cloth: "#4a3a2a", hood: null, weapon: "axe", horns: true, scale: 1.5 },
  },
  "Red Dragon Wyrmling": {
    size: "Medium", type: "dragon", cr: 4, xp: 1100, ac: 17, hp: 75, speed: 30,
    saves: { str: 4, dex: 2, con: 5, int: 1, wis: 2, cha: 4 },
    attacks: [{ name: "Bite", bonus: 6, dice: [1, 10, 4], type: "piercing", plus: [1, 6, "fire"] }],
    breath: { name: "Fire Breath", dice: [7, 6], type: "fire", save: "dex", dc: 13, recharge: 5 },
    immune: ["fire"], biomes: ["mountains"], intent: "Smoke curls from its jaws.",
    look: { draw: "dragon", body: "#b8352a", belly: "#e0a060", wing: "#8a2a22", horn: "#e8d8b0", scale: 0.95 },
  },
  Troll: {
    size: "Large", type: "giant", cr: 5, xp: 1800, ac: 15, hp: 84, speed: 30,
    saves: { str: 4, dex: 1, con: 5, int: -2, wis: -1, cha: -2 },
    attacks: [{ name: "Bite", bonus: 7, dice: [1, 6, 4], type: "piercing" }, { name: "Claw", bonus: 7, dice: [2, 6, 4], type: "slashing" }, { name: "Claw", bonus: 7, dice: [2, 6, 4], type: "slashing" }],
    multi: 3, regenerate: { amount: 10, stoppedBy: ["acid", "fire"] }, traits: ["Keen Smell", "Regeneration"],
    biomes: ["river", "woods", "cave"], intent: "Wounds close as you watch.",
    look: { skin: "#5a7a52", cloth: "#3a3a2a", hood: null, weapon: null, long: true, scale: 1.6 },
  },
  "Hill Giant": {
    size: "Huge", type: "giant", cr: 5, xp: 1800, ac: 13, hp: 105, speed: 40,
    saves: { str: 5, dex: -1, con: 4, int: -3, wis: -1, cha: -2 },
    attacks: [{ name: "Greatclub", bonus: 8, dice: [3, 8, 5], type: "bludgeoning" }, { name: "Greatclub", bonus: 8, dice: [3, 8, 5], type: "bludgeoning" }],
    multi: 2, biomes: ["mountains", "fields", "road"], intent: "Bellows and swings for your head.",
    look: { skin: "#c09a70", cloth: "#6a5232", hood: null, weapon: "club", scale: 2.3 },
  },
  Wyvern: {
    size: "Large", type: "dragon", cr: 6, xp: 2300, ac: 13, hp: 110, speed: 20,
    saves: { str: 4, dex: 0, con: 3, int: -3, wis: 1, cha: -2 },
    attacks: [{ name: "Bite", bonus: 7, dice: [2, 6, 4], type: "piercing" }, { name: "Stinger", bonus: 7, dice: [2, 6, 4], type: "piercing", plus: [7, 6, "poison"], plusSave: { ability: "con", dc: 15 } }],
    multi: 2, biomes: ["mountains"], intent: "Wheels overhead, tail cocked.",
    look: { draw: "dragon", body: "#5a6a3a", belly: "#a0a070", wing: "#4a5a30", horn: "#d8d0b0", scale: 1.3, wyvern: true },
  },
  "Stone Giant": {
    size: "Huge", type: "giant", cr: 7, xp: 2900, ac: 17, hp: 126, speed: 40,
    saves: { str: 6, dex: 5, con: 8, int: 0, wis: 4, cha: -1 },
    attacks: [{ name: "Greatclub", bonus: 9, dice: [3, 8, 6], type: "bludgeoning" }, { name: "Greatclub", bonus: 9, dice: [3, 8, 6], type: "bludgeoning" }],
    multi: 2, traits: ["Stone Camouflage", "Rock Catching"], biomes: ["mountains"], intent: "Still as the cliff, until it isn't.",
    look: { skin: "#8a8c88", cloth: "#4a4c48", hood: null, weapon: "club", scale: 2.4 },
  },
  "Frost Giant": {
    size: "Huge", type: "giant", cr: 8, xp: 3900, ac: 15, hp: 138, speed: 40,
    saves: { str: 6, dex: -1, con: 8, int: -1, wis: 3, cha: 4 },
    attacks: [{ name: "Greataxe", bonus: 9, dice: [3, 12, 6], type: "slashing" }, { name: "Greataxe", bonus: 9, dice: [3, 12, 6], type: "slashing" }],
    multi: 2, immune: ["cold"], biomes: ["mountains"], intent: "Frost in its beard, an axe the size of a door.",
    look: { skin: "#b8ccd8", cloth: "#5a6a7a", hood: null, helm: "#8a9098", weapon: "axe", scale: 2.5 },
  },
  "Fire Giant": {
    size: "Huge", type: "giant", cr: 9, xp: 5000, ac: 18, hp: 162, speed: 30,
    saves: { str: 7, dex: 3, con: 10, int: 0, wis: 2, cha: 5 },
    attacks: [{ name: "Greatsword", bonus: 11, dice: [6, 6, 7], type: "slashing" }, { name: "Greatsword", bonus: 11, dice: [6, 6, 7], type: "slashing" }],
    multi: 2, immune: ["fire"], biomes: ["mountains"], intent: "Soot-black and smelling of the forge.",
    look: { skin: "#3a3230", cloth: "#7a2a1a", hood: null, helm: "#2a2624", weapon: "sword", scale: 2.5 },
  },
  "Young Green Dragon": {
    size: "Large", type: "dragon", cr: 8, xp: 3900, ac: 18, hp: 136, speed: 40,
    saves: { str: 4, dex: 4, con: 6, int: 3, wis: 4, cha: 5 },
    attacks: [{ name: "Bite", bonus: 7, dice: [2, 10, 4], type: "piercing", plus: [2, 6, "poison"] }, { name: "Claw", bonus: 7, dice: [2, 6, 4], type: "slashing" }, { name: "Claw", bonus: 7, dice: [2, 6, 4], type: "slashing" }],
    multi: 3, breath: { name: "Poison Breath", dice: [12, 6], type: "poison", save: "con", dc: 14, recharge: 5 },
    immune: ["poison"], condImmune: ["poisoned"], traits: ["Amphibious"], biomes: ["woods", "river"], intent: "Coils in the green, watching.",
    look: { draw: "dragon", body: "#3a7a42", belly: "#a8c070", wing: "#2a5a32", horn: "#d8d0a0", scale: 1.4 },
  },
  "Young Red Dragon": {
    size: "Large", type: "dragon", cr: 10, xp: 5900, ac: 18, hp: 178, speed: 40,
    saves: { str: 6, dex: 4, con: 9, int: 2, wis: 4, cha: 8 },
    attacks: [{ name: "Bite", bonus: 10, dice: [2, 10, 6], type: "piercing", plus: [1, 6, "fire"] }, { name: "Claw", bonus: 10, dice: [2, 6, 6], type: "slashing" }, { name: "Claw", bonus: 10, dice: [2, 6, 6], type: "slashing" }],
    multi: 3, breath: { name: "Fire Breath", dice: [16, 6], type: "fire", save: "dex", dc: 17, recharge: 5 },
    immune: ["fire"], biomes: ["mountains"], intent: "The air shimmers with its heat.",
    look: { draw: "dragon", body: "#b8352a", belly: "#e0a060", wing: "#8a2a22", horn: "#e8d8b0", scale: 1.5 },
  },
  "Young White Dragon": {
    size: "Large", type: "dragon", cr: 6, xp: 2300, ac: 17, hp: 133, speed: 40,
    saves: { str: 4, dex: 3, con: 7, int: -2, wis: 3, cha: 4 },
    attacks: [{ name: "Bite", bonus: 7, dice: [2, 10, 4], type: "piercing", plus: [1, 8, "cold"] }, { name: "Claw", bonus: 7, dice: [2, 6, 4], type: "slashing" }, { name: "Claw", bonus: 7, dice: [2, 6, 4], type: "slashing" }],
    multi: 3, breath: { name: "Cold Breath", dice: [10, 8], type: "cold", save: "con", dc: 15, recharge: 5 },
    immune: ["cold"], traits: ["Ice Walk"], biomes: ["mountains"], intent: "Circles the snowline, hungry.",
    look: { draw: "dragon", body: "#e4ecf2", belly: "#b8c8d4", wing: "#a0b8ca", horn: "#e8e4d8", scale: 1.4 },
  },
  "Young Black Dragon": {
    size: "Large", type: "dragon", cr: 7, xp: 2900, ac: 18, hp: 127, speed: 40,
    saves: { str: 4, dex: 5, con: 6, int: 1, wis: 3, cha: 5 },
    attacks: [{ name: "Bite", bonus: 7, dice: [2, 10, 4], type: "piercing", plus: [1, 8, "acid"] }, { name: "Claw", bonus: 7, dice: [2, 6, 4], type: "slashing" }, { name: "Claw", bonus: 7, dice: [2, 6, 4], type: "slashing" }],
    multi: 3, breath: { name: "Acid Breath", dice: [11, 8], type: "acid", save: "dex", dc: 14, recharge: 5 },
    immune: ["acid"], traits: ["Amphibious"], biomes: ["river"], intent: "Rises dripping from the reeds.",
    look: { draw: "dragon", body: "#26262c", belly: "#5a5a48", wing: "#1a1a20", horn: "#c8c0a0", scale: 1.4 },
  },
  "Young Blue Dragon": {
    size: "Large", type: "dragon", cr: 9, xp: 5000, ac: 18, hp: 152, speed: 40,
    saves: { str: 5, dex: 4, con: 8, int: 2, wis: 5, cha: 7 },
    attacks: [{ name: "Bite", bonus: 9, dice: [2, 10, 5], type: "piercing", plus: [1, 10, "lightning"] }, { name: "Claw", bonus: 9, dice: [2, 6, 5], type: "slashing" }, { name: "Claw", bonus: 9, dice: [2, 6, 5], type: "slashing" }],
    multi: 3, breath: { name: "Lightning Breath", dice: [10, 10], type: "lightning", save: "dex", dc: 16, recharge: 5 },
    immune: ["lightning"], biomes: ["fields", "road"], intent: "Crackles, then strikes from on high.",
    look: { draw: "dragon", body: "#2e5a9a", belly: "#8ab0d8", wing: "#22447a", horn: "#e0dcc8", scale: 1.45 },
  },
  "Adult Red Dragon": {
    size: "Huge", type: "dragon", cr: 17, xp: 18000, ac: 19, hp: 256, speed: 40,
    saves: { str: 8, dex: 6, con: 13, int: 3, wis: 7, cha: 11 },
    attacks: [{ name: "Bite", bonus: 14, dice: [2, 10, 8], type: "piercing", plus: [2, 6, "fire"] }, { name: "Claw", bonus: 14, dice: [2, 6, 8], type: "slashing" }, { name: "Claw", bonus: 14, dice: [2, 6, 8], type: "slashing" }, { name: "Tail", bonus: 14, dice: [2, 8, 8], type: "bludgeoning" }],
    multi: 3, breath: { name: "Fire Breath", dice: [18, 6], type: "fire", save: "dex", dc: 21, recharge: 5 },
    immune: ["fire"], traits: ["Legendary Resistance (3/Day)", "Frightful Presence"], biomes: ["mountains"], intent: "A mountain of scale and fury.",
    look: { draw: "dragon", body: "#a82e24", belly: "#e0a060", wing: "#7a2420", horn: "#e8d8b0", scale: 2.3 },
  },
  "Ancient Red Dragon": {
    size: "Gargantuan", type: "dragon", cr: 24, xp: 62000, ac: 22, hp: 546, speed: 40,
    saves: { str: 10, dex: 7, con: 16, int: 4, wis: 9, cha: 15 },
    attacks: [{ name: "Bite", bonus: 17, dice: [2, 10, 10], type: "piercing", plus: [4, 6, "fire"] }, { name: "Claw", bonus: 17, dice: [2, 6, 10], type: "slashing" }, { name: "Claw", bonus: 17, dice: [2, 6, 10], type: "slashing" }, { name: "Tail", bonus: 17, dice: [2, 8, 10], type: "bludgeoning" }],
    multi: 3, breath: { name: "Fire Breath", dice: [26, 6], type: "fire", save: "dex", dc: 24, recharge: 5 },
    immune: ["fire"], traits: ["Legendary Resistance (3/Day)", "Frightful Presence"], biomes: ["mountains"], rare: 0.15, intent: "Older than the kingdom, and it knows it.",
    look: { draw: "dragon", body: "#8e2018", belly: "#d89050", wing: "#621a16", horn: "#f0e0b8", scale: 3.3 },
  },
  Werewolf: {
    size: "Medium", type: "humanoid", cr: 3, xp: 700, ac: 12, hp: 58, speed: 30,
    saves: { str: 2, dex: 1, con: 2, int: 0, wis: 0, cha: 0 },
    attacks: [{ name: "Bite", bonus: 4, dice: [1, 8, 2], type: "piercing" }, { name: "Claws", bonus: 4, dice: [2, 4, 2], type: "slashing" }],
    multi: 2, immune: ["nonmagical"], traits: ["Keen Hearing and Smell", "Shapechanger"], biomes: ["woods", "road"], intent: "Half wolf, all teeth.",
    look: { skin: "#5e5650", cloth: "#3a3028", hood: null, weapon: null, muzzle: true, wolfEars: true, scale: 1.1 },
  },
  Chimera: {
    size: "Large", type: "monstrosity", cr: 6, xp: 2300, ac: 14, hp: 114, speed: 30,
    saves: { str: 4, dex: 0, con: 4, int: -4, wis: 2, cha: 0 },
    attacks: [{ name: "Bite", bonus: 7, dice: [2, 6, 4], type: "piercing" }, { name: "Horns", bonus: 7, dice: [1, 12, 4], type: "bludgeoning" }, { name: "Claws", bonus: 7, dice: [2, 6, 4], type: "slashing" }],
    multi: 3, breath: { name: "Fire Breath", dice: [7, 8], type: "fire", save: "dex", dc: 15, recharge: 5 },
    biomes: ["mountains", "fields"], intent: "Three heads, one temper.",
    look: { beast: { body: "#b08a4a", accent: "#6a4a28", headColor: "#c09a58", ears: "round", earColor: "#6a4a28", tail: 0.3, tailColor: "#4a6a3a", tailWidth: 1.6, legs: 10, bodyHeight: 10, head: 6.5, snout: 0.6, snoutColor: "#d0b070", legColor: "#8a6a3a", eye: "#d04020" }, scale: 1.4, long: 1.1, beak: false, horns: true },
  },
  Hydra: {
    size: "Huge", type: "monstrosity", cr: 8, xp: 3900, ac: 15, hp: 172, speed: 30,
    saves: { str: 5, dex: 1, con: 5, int: -4, wis: 0, cha: -2 },
    attacks: [{ name: "Bite", bonus: 8, dice: [1, 10, 5], type: "piercing" }, { name: "Bite", bonus: 8, dice: [1, 10, 5], type: "piercing" }, { name: "Bite", bonus: 8, dice: [1, 10, 5], type: "piercing" }, { name: "Bite", bonus: 8, dice: [1, 10, 5], type: "piercing" }, { name: "Bite", bonus: 8, dice: [1, 10, 5], type: "piercing" }],
    multi: 5, traits: ["Hold Breath", "Multiple Heads", "Reactive Heads", "Wakeful"], biomes: ["river"], intent: "Five heads rise from the water at once.",
    look: { beast: { body: "#3e6a5a", accent: "#2a4a3e", headColor: "#4a7a68", ears: "none", earColor: "#2a4a3e", tail: 0.25, tailColor: "#3e6a5a", tailWidth: 2, legs: 8, bodyHeight: 13, head: 5, snout: 0.9, snoutColor: "#5a8a76", legColor: "#2e5246", eye: "#e0c040" }, scale: 1.9, long: 1.3, heads: 5 },
  },
  Mummy: {
    size: "Medium", type: "undead", cr: 3, xp: 700, ac: 11, hp: 58, speed: 20,
    saves: { str: 3, dex: -1, con: 2, int: -2, wis: 2, cha: 1 },
    attacks: [{ name: "Rotting Fist", bonus: 5, dice: [2, 6, 3], type: "bludgeoning", plus: [3, 6, "necrotic"] }],
    riders: [{ cond: "frightened", save: "wis", dc: 11, rounds: 1, text: "Its dreadful glare holds you" }],
    vulnerable: ["fire"], resist: ["nonmagical"], immune: ["necrotic", "poison"], condImmune: ["charmed", "exhaustion", "frightened", "paralyzed", "poisoned"],
    biomes: ["fields", "crypt", "barrow"], intent: "Wrapped, slow and terribly patient.",
    look: { skin: "#d4c8a0", cloth: "#b8aa84", hood: null, weapon: null, slump: true, wraps: true },
  },
  "Giant Scorpion": {
    size: "Large", type: "beast", cr: 3, xp: 700, ac: 15, hp: 52, speed: 40,
    saves: { str: 2, dex: 1, con: 2, int: -5, wis: -1, cha: -4 },
    attacks: [{ name: "Claw", bonus: 4, dice: [1, 8, 2], type: "bludgeoning" }, { name: "Claw", bonus: 4, dice: [1, 8, 2], type: "bludgeoning" }, { name: "Sting", bonus: 4, dice: [1, 10, 2], type: "piercing", plus: [4, 10, "poison"], plusSave: { ability: "con", dc: 12 } }],
    multi: 3, traits: ["Blindsight 60 ft"], biomes: ["fields", "road", "mountains"], intent: "Claws open, tail raised.",
    look: { draw: "spider", scorpion: true, color: "#7a4a22", mark: "#3a2210", scale: 1.6 },
  },
  Griffon: {
    size: "Large", type: "monstrosity", cr: 2, xp: 450, ac: 12, hp: 59, speed: 30,
    saves: { str: 4, dex: 2, con: 3, int: -4, wis: 1, cha: -1 },
    attacks: [{ name: "Beak", bonus: 6, dice: [1, 8, 4], type: "piercing" }, { name: "Claws", bonus: 6, dice: [2, 6, 4], type: "slashing" }],
    multi: 2, traits: ["Keen Sight", "Fly 80 ft"], biomes: ["mountains"], intent: "Stoops from the crags, talons out.",
    look: { beast: { body: "#b08a52", accent: "#6a4a28", headColor: "#ece4d0", ears: "point", earColor: "#d8d0bc", tail: 0.3, tailColor: "#8a6a3a", legs: 10, bodyHeight: 10, head: 6, snout: 0.4, snoutColor: "#ece4d0", legColor: "#8a6a3a", eye: "#d0a020" }, scale: 1.35, long: 1.05, beak: true, beakAt: 4.5, wings: "#8a6a42" },
  },
  Skeleton: {
    size: "Medium", type: "undead", cr: 0.25, xp: 50, ac: 13, hp: 13, speed: 30,
    saves: { str: 0, dex: 2, con: 2, int: -2, wis: -1, cha: -3 },
    attacks: [{ name: "Shortsword", bonus: 4, dice: [1, 6, 2], type: "piercing" }],
    vulnerable: ["bludgeoning"], immune: ["poison"], condImmune: ["exhaustion", "poisoned"],
    biomes: ["road", "fields", "crypt", "barrow"], intent: "Rattles forward, blade first.",
    look: { skin: "#e4dcc4", cloth: "#5a5248", hood: null, weapon: "sword", bones: true, scale: 0.96 },
  },
  Ghoul: {
    size: "Medium", type: "undead", cr: 1, xp: 200, ac: 12, hp: 22, speed: 30,
    saves: { str: 1, dex: 2, con: 0, int: -2, wis: 0, cha: -2 },
    attacks: [{ name: "Bite", bonus: 2, dice: [2, 6, 2], type: "piercing" }, { name: "Claws", bonus: 4, dice: [2, 4, 2], type: "slashing" }],
    riders: [{ cond: "paralyzed", save: "con", dc: 10, rounds: 10, repeat: "end", spare: "elf", text: "Its claws numb your limbs" }],
    immune: ["poison"], condImmune: ["charmed", "exhaustion", "poisoned"],
    biomes: ["fields", "river", "crypt", "barrow"], intent: "Hungry, low and quick.",
    look: { skin: "#8a9a86", cloth: "#3a3630", hood: null, weapon: null, slump: true },
  },
  Ettin: {
    size: "Large", type: "giant", cr: 4, xp: 1100, ac: 12, hp: 85, speed: 40,
    saves: { str: 5, dex: -1, con: 3, int: -2, wis: 0, cha: -1 },
    attacks: [{ name: "Battleaxe", bonus: 7, dice: [2, 8, 5], type: "slashing" }, { name: "Morningstar", bonus: 7, dice: [2, 8, 5], type: "piercing" }],
    multi: 2, traits: ["Two Heads", "Wakeful"], biomes: ["mountains", "woods", "road"], intent: "Two heads argue; both arms swing.",
    look: { skin: "#9a8466", cloth: "#5a4a32", hood: null, weapon: "axe", tusks: true, twoHeads: true, scale: 1.6 },
  },
  Tarrasque: {
    size: "Gargantuan", type: "monstrosity", cr: 30, xp: 155000, ac: 25, hp: 676, speed: 40,
    saves: { str: 10, dex: 0, con: 10, int: 5, wis: 9, cha: 9 },
    attacks: [
      { name: "Bite", bonus: 19, dice: [4, 12, 10], type: "piercing" },
      { name: "Claw", bonus: 19, dice: [4, 8, 10], type: "slashing" },
      { name: "Claw", bonus: 19, dice: [4, 8, 10], type: "slashing" },
      { name: "Horns", bonus: 19, dice: [4, 10, 10], type: "piercing" },
      { name: "Tail", bonus: 19, dice: [4, 6, 10], type: "bludgeoning" },
    ],
    multi: 5, riders: [{ cond: "prone", save: "str", dc: 20, text: "Its tail sweeps you off your feet" }],
    immune: ["fire", "poison", "nonmagical"], condImmune: ["charmed", "frightened", "paralyzed", "poisoned"],
    traits: ["Legendary Resistance (3/Day)", "Magic Resistance", "Reflective Carapace", "Siege Monster"],
    biomes: ["mountains", "fields", "woods", "road", "river"], rare: 0.02, intent: "The end of the world, walking.",
    look: { draw: "tarrasque", body: "#5a4a3a", plate: "#7a6a52", belly: "#8a7a5a", horn: "#e0d4b0", scale: 4 },
  },
};

// Danger tier (0 by the Vale, 9 at the edge of the map) a creature of each CR first appears at.
function bestiaryTier(cr) {
  if (cr <= 0.5) return 0;
  if (cr <= 1) return 1;
  if (cr <= 3) return 2;
  if (cr <= 5) return 4;
  if (cr <= 8) return 5;
  if (cr <= 10) return 6;
  if (cr <= 17) return 8;
  return 9;
}

// -------------------------------------------------------------- Into the game's tables

for (const [kind, m] of Object.entries(BESTIARY)) {
  FOE_STATS[kind] = {
    type: m.type, size: m.size, saves: m.saves,
    resist: m.resist, immune: m.immune, vulnerable: m.vulnerable, condImmune: m.condImmune,
    riders: m.riders, srd: true,
  };
  FOE_SPEEDS[kind] = m.speed;
  if (m.look.draw || m.look.beast) FOE_LOOKS[kind] = m.look.beast ? { kind: "beast", spec: m.look.beast, scale: m.look.scale, long: m.look.long, srd: m.look } : { kind: "srd", srd: m.look };
  else FOE_LOOKS[kind] = { ...m.look, srd: m.look };
}

function bestiaryProfile(kind) {
  const m = BESTIARY[kind];
  const first = m.attacks[0];
  return { kind, hp: m.hp, ac: m.ac, attack: first.bonus, damage: first.dice, xp: m.xp, intent: m.intent };
}

// The stat block a foe was made from, if it came from the bestiary.
function srdOf(foe) {
  return foe ? BESTIARY[baseFoeKind(foe.kind)] || null : null;
}

// Monsters out in the wilds: by biome, and only where the land is dangerous enough.
{
  const baseMakeHostile = makeHostile;
  makeHostile = function makeHostileWithBestiary(random, cx, cy, index, areaProfile, chunk) {
    const foe = baseMakeHostile(random, cx, cy, index, areaProfile, chunk);
    const tier = dangerTierAt(foe.x, foe.y);
    const roll = random();
    const pool = Object.entries(BESTIARY).filter(([, m]) => m.biomes.includes(areaProfile.id) && bestiaryTier(m.cr) <= tier && bestiaryTier(m.cr) >= tier - 5);
    if (!pool.length || roll > 0.45) return foe;
    const [kind, m] = pool[Math.floor(random() * pool.length)];
    if (m.rare && random() > m.rare) return foe;
    const p = bestiaryProfile(kind);
    Object.assign(foe, { kind, name: kind, hp: p.hp, maxHp: p.hp, ac: p.ac, attackBonus: p.attack, damage: p.damage, xpReward: p.xp, intent: p.intent, srd: true });
    return foe;
  };
}

// Their damage types come from the attack, not a guess from the name.
{
  const baseType = foeDamageType;
  foeDamageType = function foeDamageTypeSrd(foe) {
    const m = srdOf(foe);
    if (m) return foe.srdAttack?.type || m.attacks[0].type;
    return baseType(foe);
  };
}

// Multiattack: each attack in the stat block in turn, with its own bonus, dice and type,
// and any extra elemental or poison dice after a hit.
{
  const baseAttack = foeAttack;
  foeAttack = async function foeAttackSrd(f, options = {}) {
    const foe = f.ent;
    const fight = combatState;
    const m = srdOf(foe);
    if (!m || options.opportunity) return baseAttack(f, options);
    if (m.breath && foe.breathReady !== false && Math.random() < 0.5) {
      await srdBreath(f, m.breath);
      return;
    }
    const count = Math.max(1, m.multi || 1);
    for (let i = 0; i < count; i += 1) {
      if (!combatState || combatState !== fight || (foe.hp !== undefined && foe.hp <= 0) || player.hp <= 0) return;
      const atk = m.attacks[i % m.attacks.length];
      foe.srdAttack = atk;
      foe.attackBonus = atk.bonus;
      foe.damage = atk.dice;
      const before = options.target ? options.target.ent.hp : player.hp;
      await baseAttack(f, options);
      const victim = options.target ? options.target.ent : player;
      // The blow may have ended the fight; nothing more lands after that.
      if (atk.plus && combatState && combatState === fight && victim.hp < before && victim.hp > 0) await srdExtraDamage(foe, victim, atk);
    }
    const first = m.attacks[0];
    foe.srdAttack = null;
    foe.attackBonus = first.bonus;
    foe.damage = first.dice;
  };
}

async function srdExtraDamage(foe, victim, atk) {
  const [count, sides, type] = atk.plus;
  let total = 0;
  for (let i = 0; i < count; i += 1) total += 1 + Math.floor(Math.random() * sides);
  if (atk.plusSave && victim === player) {
    const saved = heroSavingThrow(atk.plusSave.ability, atk.plusSave.dc, `${foe.kind}: ${atk.name}`).success;
    if (saved) total = Math.floor(total / 2);
  }
  if (victim === player) {
    const taken = heroTakesHit(total, type);
    appendCombatLog(`${atk.name}: ${taken.damage} ${type} damage${taken.note}.`);
    updateHud();
    if (player.hp <= 0) await heroFalls();
  } else {
    const dealt = await hurtCreature(victim, total, type, { label: foe.kind });
    appendCombatLog(`${atk.name}: ${dealt} ${type} damage to ${victim.kind}.`);
  }
}

// A breath weapon: everyone in front of it saves for half. It recharges on a 5 or 6.
async function srdBreath(f, breath) {
  const foe = f.ent;
  foe.breathReady = false;
  appendCombatLog(`${foe.kind} uses ${breath.name}!`);
  let total = 0;
  for (let i = 0; i < breath.dice[0]; i += 1) total += 1 + Math.floor(Math.random() * breath.dice[1]);
  const saved = heroSavingThrow(breath.save, breath.dc, `${foe.kind}: ${breath.name}`).success;
  const dealt = saved ? Math.floor(total / 2) : total;
  const taken = heroTakesHit(dealt, breath.type);
  appendCombatLog(`${breath.name} ${saved ? "singes" : "engulfs"} you: ${taken.damage} ${breath.type} damage${taken.note}.`);
  updateHud();
  if (player.hp <= 0) await heroFalls();
}

// TODO (not reached in the timebox): Rampage, Martial Advantage, Aggressive, Surprise
// Attack, Legendary Resistance, Frightful Presence, Magic Resistance, Reflective
// Carapace, the hydra's heads growing back, mummy rot, lycanthropy, the scorpion's
// grapple, flying, the mummy's glare as its own action, Large-and-up creatures filling
// more than one grid square, and these monsters in dungeons (DUNGEON_KINDS pools go
// through scaleFoe, which would bend their stat blocks). Hero weapon hits carry no
// damage type yet, so "nonmagical" immunity (werewolf) and resistance (mummy) only
// catch typed damage.

// Breath weapons recharge on a 5 or 6 at the start of the monster's turn.
{
  const srdAttack = foeAttack;
  foeAttack = async function foeAttackRecharge(f, options = {}) {
    const foe = f.ent;
    const m = srdOf(foe);
    if (m?.breath && foe.breathReady === false && !options.opportunity && 1 + Math.floor(Math.random() * 6) >= m.breath.recharge) {
      foe.breathReady = true;
      appendCombatLog(`${foe.kind} draws a deep breath.`);
    }
    return srdAttack(f, options);
  };
}

// ------------------------------------------------------------------------- Looks

{
  const baseDrawFoe = drawFoe;
  drawFoe = function drawFoeSrd(kind, x, y, side, stride, detail, now = performance.now()) {
    const look = FOE_LOOKS[baseFoeKind(kind)];
    const srd = look?.srd;
    if (!srd) return baseDrawFoe(kind, x, y, side, stride, detail, now);
    if (srd.draw === "spider") return drawSrdSpider(srd, x, y, side, stride, now);
    if (srd.draw === "dragon") return drawSrdDragon(srd, x, y, side, stride, now);
    if (srd.draw === "tarrasque") return drawSrdTarrasque(srd, x, y, side, stride, now);
    if (look.kind === "beast") {
      baseDrawFoe(kind, x, y, side, stride, detail, now);
      if (srd.beak) {
        const s = look.scale;
        const hx = x + side * (14 * s * (look.long || 1) + (srd.beakAt ?? 9) * s);
        const hy = y - (look.spec.legs + look.spec.bodyHeight) * s - 2 * s;
        fillPolygon("#3a3028", hx, hy - 2 * s, hx + side * 6 * s, hy + 1 * s, hx, hy + 3 * s);
      }
      if (srd.wings) {
        // Folded eagle wings along the back, lifting a little as it breathes.
        const s = look.scale;
        const bx = x - side * 2 * s;
        const by = y - (look.spec.legs + look.spec.bodyHeight) * s - 1 * s;
        const lift = Math.sin(now / 520) * 1.5 * s;
        fillPolygon(srd.wings, bx + side * 8 * s, by + 2 * s, bx - side * 14 * s, by - 8 * s - lift, bx - side * 10 * s, by + 5 * s);
        fillPolygon(shade(srd.wings, -0.15), bx + side * 4 * s, by + 3 * s, bx - side * 12 * s, by - 3 * s - lift, bx - side * 8 * s, by + 6 * s);
      }
      if (srd.heads) {
        // The hydra's other heads, each on its own neck from the shoulders.
        const s = look.scale;
        const nx = x + side * 10 * s * (look.long || 1);
        const ny = y - (look.spec.legs + look.spec.bodyHeight) * s + 2 * s;
        for (let i = 1; i < srd.heads; i += 1) {
          const sway = Math.sin(now / 420 + i * 1.7) * 1.5 * s;
          const hx = nx + side * (i - 2.5) * 5 * s + sway;
          const hy = ny - (14 + (i % 2) * 5) * s;
          strokeLine(nx, ny, hx, hy, look.spec.body, 3 * s);
          fillEllipse(hx + side * 1.8 * s, hy, 4 * s, 2.8 * s, look.spec.headColor);
          fillEllipse(hx + side * 2.6 * s, hy - 0.8 * s, 0.7 * s, 0.7 * s, look.spec.eye);
        }
      }
      if (srd.horns) {
        // The chimera's goat head, horns raised behind the lion's.
        const s = look.scale;
        const hx = x + side * (14 * s * (look.long || 1) + 2 * s);
        const hy = y - (look.spec.legs + look.spec.bodyHeight) * s - 4 * s;
        fillEllipse(hx, hy, 3.6 * s, 3.2 * s, "#8a8070");
        strokeLine(hx - side * 1 * s, hy - 2 * s, hx - side * 5 * s, hy - 8 * s, "#e0d4b0", 1.6 * s);
        strokeLine(hx + side * 1 * s, hy - 2 * s, hx - side * 2 * s, hy - 9 * s, "#e0d4b0", 1.6 * s);
      }
      return;
    }
    // People-shaped monsters, drawn at their size from the feet up.
    const s = srd.scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (srd.slump) ctx.rotate(side * 0.08);
    baseDrawFoe(kind, 0, 0, side, stride / s, detail, now);
    ctx.scale(side, 1);
    const top = -33 + Math.sin(now / 340) * 0.6;
    if (srd.tusks) {
      fillPolygon("#ece4cc", 1, top - 3, 2.4, top - 7, 3.2, top - 3);
      fillPolygon("#ece4cc", 5, top - 3, 6.4, top - 7, 7.2, top - 3);
    }
    if (srd.horns) {
      strokeLine(-4, top - 12, -10, top - 18, "#e0d4b0", 2.6);
      strokeLine(5, top - 12, 11, top - 18, "#e0d4b0", 2.6);
      fillEllipse(4, top - 5, 5, 3.6, srd.skin);
    }
    if (srd.muzzle) fillEllipse(7, top - 6, 4.4, 2.8, shade(srd.skin, -0.12));
    if (srd.batWings) {
      // Stone wings folded up behind the shoulders.
      const lift = Math.sin(now / 600) * 0.8;
      fillPolygon(shade(srd.skin, -0.18), -4, top + 4, -15, top - 14 - lift, -12, top + 2, -15, top + 14);
      fillPolygon(shade(srd.skin, -0.08), -4, top + 6, -11, top - 6 - lift, -9, top + 10);
    }
    if (srd.bones) {
      // Hollow eye, a row of teeth, and ribs showing through the rags.
      fillEllipse(4.4, top - 8, 1.8, 1.9, "#1a1612");
      fillEllipse(0.6, top - 7.6, 1.4, 1.6, "#2a2420");
      strokeLine(0.5, top - 3.4, 6, top - 3.4, "#5a5044", 0.7);
      for (let i = 0; i < 4; i += 1) strokeLine(-4, top + 6 + i * 2.6, 4, top + 6 + i * 2.6, "#e4dcc4", 1.1);
    }
    if (srd.wraps) {
      // Loose grave-wrappings across the head and body.
      for (let i = 0; i < 7; i += 1) {
        const wy = top - 10 + i * 4.2;
        strokeLine(-6, wy + (i % 2) * 1.2, 6, wy - 0.8 + (i % 2) * 1.2, "rgba(90,78,52,0.55)", 0.8);
      }
      strokeLine(5, top + 8, 9, top + 16 + Math.sin(now / 300) * 1.5, srd.cloth, 1.4);
    }
    if (srd.wolfEars) {
      fillPolygon(shade(srd.skin, -0.15), -4, top - 12, -2, top - 19, 1, top - 13);
      fillPolygon(shade(srd.skin, -0.15), 1, top - 13, 4, top - 19, 5, top - 12);
    }
    if (srd.twoHeads) {
      // The ettin's second head, set back on the far shoulder.
      fillEllipse(-7, top - 7, 5.4, 5.6, shade(srd.skin, -0.1));
      fillEllipse(-4.6, top - 8, 1, 1, "#1a1410");
      fillPolygon("#ece4cc", -5.5, top - 2.5, -4.4, top - 6, -3.6, top - 2.5);
    }
    if (srd.weapon === "club") strokeLine(10, top + 18, 16, top - 6, "#6a4a28", 4.2);
    ctx.restore();
  };
}

function drawSrdSpider(srd, x, y, side, stride, now) {
  const s = srd.scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side * s, s);
  fillEllipse(0, 0, 16, 4, "rgba(10,10,10,0.25)");
  const step = Math.sin(now / 90) * stride * 3;
  for (let i = 0; i < 4; i += 1) {
    const ox = -6 + i * 4.6;
    const sw = (i % 2 ? step : -step);
    for (const dir of [-1, 1]) {
      const kx = ox + dir * 9 + sw;
      ctx.lineCap = "round";
      strokeLine(ox, -9, kx, -16, srd.color, 2);
      strokeLine(kx, -16, kx + dir * 4 + sw * 0.5, 0, srd.color, 1.6);
    }
  }
  if (srd.scorpion) {
    // Segmented tail curling up over the back to the sting, and two pincers forward.
    const sway = Math.sin(now / 380) * 1.2;
    const seg = [[-12, -10], [-17, -15], [-18, -22], [-14, -28 + sway], [-8, -30 + sway]];
    for (let i = 0; i < seg.length - 1; i += 1) strokeLine(seg[i][0], seg[i][1], seg[i + 1][0], seg[i + 1][1], shade(srd.color, i % 2 ? 0.08 : -0.04), 3.6 - i * 0.4);
    fillPolygon("#2a1a0c", -8, -31 + sway, -3, -28 + sway, -7, -28.5 + sway);
    for (const dy of [-1, 1]) {
      strokeLine(8, -8 + dy, 13, -10 + dy * 2, srd.color, 2.2);
      fillEllipse(15, -10 + dy * 2.6, 3.4, 1.9, shade(srd.color, 0.06));
      strokeLine(16, -10 + dy * 2.6, 19, -10 + dy * 1.6, srd.mark, 1);
    }
    fillEllipse(-4, -9, 10, 5, srd.color);
    fillEllipse(-4, -10.5, 7, 2.4, shade(srd.color, 0.12));
  } else {
    fillEllipse(-7, -10, 9, 7.5, srd.color);
    fillEllipse(-8, -12, 4, 3, srd.mark);
  }
  fillEllipse(4, -9, 5.5, 4.6, shade(srd.color, 0.1));
  for (const ey of [-11, -9]) {
    fillCircle(8.4, ey, 1.1, "#d83a2a");
    fillCircle(7, ey - 0.6, 0.8, "#d83a2a");
  }
  strokeLine(9, -7, 11, -4, "#1a1616", 1.4);
  ctx.restore();
}

function drawSrdDragon(srd, x, y, side, stride, now) {
  const s = srd.scale;
  const flap = Math.sin(now / 260) * 0.25;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side * s, s);
  fillEllipse(0, 0, 22, 5, "rgba(10,10,10,0.25)");
  // Tail
  ctx.lineCap = "round";
  strokeLine(-12, -12, -22, -10, srd.body, 6);
  strokeLine(-22, -10, -30, -4 + Math.sin(now / 500) * 2, srd.body, 3.6);
  fillPolygon(srd.horn, -30, -6, -35, -3, -30, -1);
  // Far wing
  ctx.save();
  ctx.translate(-2, -20);
  ctx.rotate(-0.4 - flap);
  fillPolygon(shade(srd.wing, -0.15), 0, 0, -6, -22, 10, -26, 18, -8);
  ctx.restore();
  // Legs
  const sw = stride * 3;
  for (const [lx, d] of [[-8, 1], [8, -1]]) {
    strokeLine(lx, -12, lx + sw * d, 0, shade(srd.body, -0.2), 4.4);
    if (!srd.wyvern || lx < 0) strokeLine(lx + 3, -12, lx + 3 - sw * d, 0, srd.body, 4.4);
  }
  // Body and belly
  fillEllipse(0, -15, 15, 8.5, srd.body);
  fillEllipse(1, -11, 11, 4.4, srd.belly);
  for (let i = -10; i <= 8; i += 4) fillPolygon(srd.horn, i, -22.5, i + 2, -26, i + 4, -22.5);
  // Neck and head
  strokeLine(10, -18, 17, -28, srd.body, 6.4);
  fillEllipse(20, -30, 6.4, 4.4, srd.body);
  fillEllipse(25, -28.6, 4.4, 2.6, shade(srd.body, 0.08));
  strokeLine(17, -33, 13, -38, srd.horn, 2);
  strokeLine(20, -33.5, 17.4, -39, srd.horn, 1.8);
  fillCircle(21, -31, 1.2, "#f2d040");
  // Near wing
  ctx.save();
  ctx.translate(2, -19);
  ctx.rotate(-0.25 + flap);
  fillPolygon(srd.wing, 0, 0, -10, -26, 4, -32, 22, -14, 14, -4);
  strokeLine(0, 0, 4, -32, shade(srd.wing, -0.3), 1.2);
  strokeLine(0, 0, 22, -14, shade(srd.wing, -0.3), 1.2);
  ctx.restore();
  ctx.lineCap = "butt";
  ctx.restore();
}

function drawSrdTarrasque(srd, x, y, side, stride, now) {
  const s = srd.scale;
  const breathe = Math.sin(now / 600) * 0.8;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side * s, s);
  fillEllipse(0, 0, 20, 4, "rgba(10,10,10,0.3)");
  ctx.lineCap = "round";
  strokeLine(-10, -12, -24, -6, srd.body, 6);
  strokeLine(-24, -6, -32, -1, srd.body, 3.4);
  const sw = stride * 2;
  strokeLine(-6, -12, -7 + sw, 0, shade(srd.body, -0.2), 5);
  strokeLine(6, -14, 6 - sw, 0, srd.body, 5.4);
  fillEllipse(0, -18 + breathe, 13, 11, srd.body);
  fillEllipse(2, -12 + breathe, 9, 5, srd.belly);
  for (let i = 0; i < 5; i += 1) fillEllipse(-9 + i * 4.4, -26 + breathe + Math.abs(i - 2) * 1.6, 3.4, 2.6, srd.plate);
  strokeLine(8, -16, 12, -10, srd.body, 3.4);
  strokeLine(12, -10, 14, -9, srd.horn, 1.4);
  fillEllipse(15, -27 + breathe, 7, 5.4, srd.body);
  fillEllipse(20, -24 + breathe, 4.6, 2.6, shade(srd.body, -0.1));
  ctx.fillStyle = "#f4ecd8";
  for (let i = 0; i < 3; i += 1) ctx.fillRect(17 + i * 1.6, -23.4 + breathe, 0.8, 1.6);
  strokeLine(12, -31 + breathe, 9, -37, srd.horn, 2);
  strokeLine(15, -32 + breathe, 15, -38, srd.horn, 1.8);
  fillCircle(17, -28.4 + breathe, 1, "#f2c030");
  ctx.lineCap = "butt";
  ctx.restore();
}

// The stat block's attacks on the monster's card in a fight.
{
  const baseLine = creatureLine;
  creatureLine = function creatureLineSrd(foe) {
    const m = srdOf(foe);
    const line = baseLine(foe);
    if (!m) return line;
    const dice = ([n, d, b]) => `${n}d${d}${b ? `+${b}` : ""}`;
    const attacks = m.attacks.slice(0, Math.max(1, m.multi || 1)).map((a) => `${a.name} +${a.bonus} ${dice(a.dice)} ${a.type}${a.plus ? ` + ${a.plus[0]}d${a.plus[1]} ${a.plus[2]}` : ""}`);
    const parts = [`CR ${m.cr < 1 ? `1/${Math.round(1 / m.cr)}` : m.cr}`, `${m.multi > 1 ? "Multiattack: " : ""}${attacks.join(", ")}`];
    if (m.breath) parts.push(`${m.breath.name} ${m.breath.dice[0]}d${m.breath.dice[1]} (DC ${m.breath.dc} ${m.breath.save.toUpperCase()}, recharge 5–6)`);
    return `${line} · ${parts.join(" · ")}`;
  };
}

// ------------------------------------------------------------- Traits in a fight

// Remember what kind of harm last landed, for traits that care (fire on a troll,
// radiant on a zombie).
{
  const baseHurt = hurtCreature;
  hurtCreature = async function hurtCreatureSrd(ent, amount, type, options = {}) {
    if (ent && ent !== player && srdOf(ent)) {
      ent.srdHitType = type;
      if (type === "fire" || type === "acid") ent.srdBurned = true;
    }
    return baseHurt(ent, amount, type, options);
  };
}

// Undead Fortitude: a zombie brought to 0 makes a Con save (DC 5 + the damage) to
// drop to 1 instead, unless the damage was radiant or from a critical hit.
{
  const baseHurtFoe = hurtFoe;
  hurtFoe = async function hurtFoeSrd(target, amount, options = {}) {
    const m = srdOf(target);
    const type = target?.srdHitType;
    if (target) target.srdHitType = null;
    if (m?.traits?.includes("Undead Fortitude") && target.hp > 0 && amount >= target.hp && type !== "radiant" && !options.crit) {
      const roll = 1 + Math.floor(Math.random() * 20);
      const dc = 5 + amount;
      if (roll + m.saves.con >= dc) {
        appendCombatLog(`${target.kind} should fall, but keeps coming (Undead Fortitude ${roll}+${m.saves.con} vs DC ${dc}).`);
        amount = target.hp - 1;
        if (amount <= 0) return;
      }
    }
    return baseHurtFoe(target, amount, options);
  };
}

// Regeneration: at the start of its turn a troll regains 10 hit points, unless fire
// or acid hurt it since its last turn. (Not yet: a troll at 0 HP getting back up; the ghoul's paralysis riding only on its claws, not its bite.)
{
  const baseFoeTurn = foeTurn;
  foeTurn = async function foeTurnSrd(fight, f) {
    const foe = f.ent;
    const m = srdOf(foe);
    if (m?.regenerate && foe.hp > 0) {
      if (foe.srdBurned) appendCombatLog(`${foe.kind}'s burns stop its wounds closing.`);
      else if (foe.hp < foe.maxHp) {
        const healed = Math.min(m.regenerate.amount, foe.maxHp - foe.hp);
        foe.hp += healed;
        fxFloat(`+${healed}`, "#8ad870", foe.x, foe.y - 60, 16);
        appendCombatLog(`${foe.kind} regenerates ${healed} hit points.`);
      }
      foe.srdBurned = false;
    }
    return baseFoeTurn(fight, f);
  };
}
