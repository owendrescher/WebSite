"use strict";
// Subclasses of the druid, fighter, monk and paladin. See subclasses.js for how a feature is built.

// ------------------------------------------------------------------ Druid

const LAND_SPELLS = {
  arctic: ["Arctic", ["hold_person", "spike_growth"], ["sleet_storm", "slow"], ["freedom_of_movement", "ice_storm"], ["commune_with_nature", "cone_of_cold"]],
  coast: ["Coast", ["mirror_image", "misty_step"], ["water_breathing", "water_walk"], ["control_water", "freedom_of_movement"], ["conjure_elemental", "scrying"]],
  desert: ["Desert", ["blur", "silence"], ["create_food_and_water", "protection_from_energy"], ["blight", "hallucinatory_terrain"], ["insect_plague", "wall_of_stone"]],
  forest: ["Forest", ["barkskin", "spider_climb"], ["call_lightning", "plant_growth"], ["divination", "freedom_of_movement"], ["commune_with_nature", "tree_stride"]],
  grassland: ["Grassland", ["invisibility", "pass_without_trace"], ["daylight", "haste"], ["divination", "freedom_of_movement"], ["dream", "insect_plague"]],
  mountain: ["Mountain", ["spider_climb", "spike_growth"], ["lightning_bolt", "meld_into_stone"], ["stone_shape", "stoneskin"], ["passwall", "wall_of_stone"]],
  swamp: ["Swamp", ["darkness", "melfs_acid_arrow"], ["water_walk", "stinking_cloud"], ["freedom_of_movement", "locate_creature"], ["insect_plague", "scrying"]],
  underdark: ["Underdark", ["spider_climb", "web"], ["gaseous_form", "stinking_cloud"], ["greater_invisibility", "stone_shape"], ["cloudkill", "insect_plague"]],
};
const landOption = ([name, ...tiers]) => ({ name, text: tiers.flat().map((id) => SPELLS[id]?.name).filter(Boolean).join(", "), fx: { spells: { 3: tiers[0], 5: tiers[1], 7: tiers[2], 9: tiers[3] } } });

// Totem spirits and halos: a glow about you that does something while it lasts.
const wildAct = (label, icon, o) => ({ label, icon, pool: "wild", ...o });
const starry = (id) => H.on(player, `star_${id}`);
const starDie = () => (H.lv >= 10 ? 2 : 1);

async function takeStarryForm() {
  const which = await H.ask("Starry Form", "Which constellation burns in you?", [{ value: "archer", label: "Archer" }, { value: "chalice", label: "Chalice" }, { value: "dragon", label: "Dragon" }]) || "archer";
  for (const id of ["archer", "chalice", "dragon"]) H.unstatus(player, `star_${id}`);
  H.status(player, `star_${which}`, { name: `Starry Form: ${capitalize(which)}`, icon: "✦", color: "#bcd0ff", rounds: 100, mods: H.lv >= 10 && which === "dragon" ? { speedBonus: 20 } : {} });
  if (which === "dragon" && H.lv >= 10) player.flies = true;
  fxSwirl(player.x, player.y, { color: "#8aa8ff", glow: "#ffffff" });
  H.say(`Points of light join into a figure over your skin: the ${which}.`);
}

const SPIRIT_TOTEMS = {
  bear: async (ent) => { H.temp(ent, 5 + H.lv); H.status(ent, "spirit_bear", { name: "Bear Spirit", rounds: 10, mods: { saveAdv: ["str"] } }); },
  hawk: async (ent) => H.status(ent, "spirit_hawk", { name: "Hawk Spirit", rounds: 10, mods: { attackDice: [1, 4] } }),
  unicorn: async (ent) => { await H.heal(ent, H.lv, "Unicorn Spirit"); H.status(ent, "spirit_unicorn", { name: "Unicorn Spirit", rounds: 10 }); },
};

defineSubclasses("druid", {
  dreams: { name: "Circle of Dreams", source: "Xanathar's Guide", blurb: "Tied to the Summer Court, and its balm.", features: [
    [2, "Balm of the Summer Court", "Bonus action: heal yourself or a friend within 120 ft with d6s from a pool equal to your level (up to half your level at a time), plus temporary HP for each.", { pools: { balm: [() => H.lv, "long"] }, acts: [{ label: "Balm of the Summer Court", icon: "✿", cost: "bonus", pool: "balm", target: "creature", affects: "ally", range: 120, color: "#b7f08a", run: async (ctx, { targets }) => { const n = Math.min(Math.max(1, Math.floor(H.lv / 2)), 1 + H.left("balm"), 1 + Math.ceil((targets[0].maxHp - targets[0].hp) / 4)); H.spend("balm", n - 1); await H.heal(targets[0], H.roll(n, 6), ctx.spell.name); H.temp(targets[0], n); } }] }],
    [6, "Hearth of Moonlight and Shadow", "Rest is safer where you sleep: advantage on Perception and Stealth.", { skillAdv: ["perception", "stealth"] }],
    [10, "Hidden Paths", "Bonus action: teleport up to 60 ft, Wisdom modifier times a day.", { pools: { paths: [() => H.plus("wis"), "long"] }, acts: [blinkAct("Hidden Paths", 60, { pool: "paths", color: "#b7f08a" })] }],
    [14, "Walker in Dreams", "Once a day each: Dream and Scrying, for nothing.", { daily: ["dream", "scrying"] }],
  ] },
  land: { name: "Circle of the Land", source: "Player's Handbook", blurb: "Old knowledge, and a country that knows you back.", features: [
    [2, "Bonus Cantrip", "You know Produce Flame as well.", { atWill: ["produce_flame"] }],
    [2, "Natural Recovery", "Your first short rest each day restores spell slots worth half your level.", { pools: { recovery: [1, "long"] }, rested: (kind) => { if (kind !== "short" || !H.left("recovery")) return; let left = Math.ceil(H.lv / 2); const full = slotTableFor(); let any = false; for (let level = Math.min(5, left); level >= 1; level -= 1) while (left >= level && (player.res.slots[level] || 0) < (full[level] || 0)) { player.res.slots[level] += 1; left -= level; any = true; } if (any) { H.spend("recovery"); logEvent("Natural Recovery", "The land gives you some of your magic back."); } } }],
    [3, "Circle Spells", "The country that made you a druid lends you its spells.", { choose: { key: "land", label: "Land", options: Object.fromEntries(Object.entries(LAND_SPELLS).map(([id, row]) => [id, landOption(row)])) } }],
    [6, "Land's Stride", "Difficult ground doesn't slow you, and plants don't hold you.", { mods: () => ({ speedBonus: 5 }), saveBonus: () => 0, fightStart: async () => { player.sureFooted = true; }, fightEnd: () => { player.sureFooted = false; } }],
    [10, "Nature's Ward", "Immune to poison, and to charm and fear from elementals and fey.", { immune: ["poison"], condImmune: ["poisoned", "charmed", "frightened"] }],
    [14, "Nature's Sanctuary", "Beasts and plants must make a Wisdom save to attack you, or lose the attack.", { guard: { name: "Nature's Sanctuary", auto: true, free: true, if: (i) => ["beast", "plant"].includes(H.type(i.foe)) && !foeSavingThrow(i.foe, "wis", spellSaveDcFor("wis"), "Nature's Sanctuary").saved, run: (i) => { i.hit = false; } } }],
  ] },
  moon: { name: "Circle of the Moon", source: "Player's Handbook", blurb: "The best shapeshifters there are.", features: [
    [2, "Combat Wild Shape", "Take a beast's form as a bonus action, and in it spend spell slots to heal 1d8 a level.", { acts: [{ label: "Mend Form", icon: "✚", cost: "bonus", pool: "slot", show: () => !!player.res?.form, text: "Spend your lowest slot: 1d8 HP a level for the form you're in.", run: async (ctx) => healForm(H.roll(Number(ctx && lastSlotSpent) || 1, 8)) }] }],
    [2, "Circle Forms", "Far stronger beasts: up to CR 1, and a third of your level from 6th."],
    [6, "Primal Strike", "Your claws and teeth count as magical, and do 1d6 more radiant.", { hit: { name: "Primal Strike", once: "turn", if: (b) => b.weapon?.form, dice: [1, 6], type: "radiant" } }],
    [10, "Elemental Wild Shape", "Two uses at once: become an air, earth, fire or water elemental."],
    [14, "Thousand Forms", "Alter Self, whenever you like.", { atWill: ["alter_self"] }],
  ] },
  sea: { name: "Circle of the Sea", source: "2024 Player's Handbook", blurb: "Tide and storm in a mortal body.", spells: { 3: ["fog_cloud", "gust_of_wind", "shatter"], 5: ["lightning_bolt", "water_breathing"], 7: ["control_water", "ice_storm"], 9: ["conjure_elemental", "hold_monster"] }, features: [
    [3, "Wrath of the Sea", "Bonus action, one Wild Shape: spray circles you for ten minutes. Now and as a bonus action each turn, a foe within reach takes Wisdom modifier d6 cold (Constitution save) and is thrown 15 ft.", { acts: [
      wildAct("Wrath of the Sea", "≋", { cost: "bonus", if: () => (H.on(player, "sea_wrath") ? "It's already about you." : ""), run: async () => { H.status(player, "sea_wrath", { name: "Wrath of the Sea", icon: "≋", color: "#6ab8e8", rounds: 100, mods: H.lv >= 10 ? { resist: ["cold", "lightning", "thunder"] } : {} }); if (H.lv >= 10) player.flies = true; await seaLash(); } }),
      { label: "Sea Lash", icon: "≋", cost: "bonus", show: () => H.on(player, "sea_wrath"), run: async () => seaLash() }] }],
    [6, "Aquatic Affinity", "The spray reaches 10 ft, and you swim like a fish.", { speed: 5 }],
    [10, "Stormborn", "In the spray you fly, and shrug off cold, lightning and thunder.", { fightEnd: () => { player.flies = false; } }],
    [14, "Oceanic Gift", "The spray goes round a friend as well: they resist cold and lightning, and strike back at whoever hits them.", { turnStart: async () => { if (H.on(player, "sea_wrath")) for (const ent of H.allies(60).slice(0, 1)) H.status(ent, "sea_gift", { name: "Oceanic Gift", rounds: 1, mods: { resist: ["cold", "lightning", "thunder"], acBonus: 1 } }); } }],
  ] },
  shepherd: { name: "Circle of the Shepherd", source: "Xanathar's Guide", blurb: "Beasts and fey come when you call, and fight harder for you.", features: [
    [2, "Speech of the Woods", "Speak with Animals, whenever you like.", { atWill: ["speak_with_animals"] }],
    [2, "Spirit Totem", "Bonus action, once per short rest: a spirit's aura helps everyone within 30 ft: Bear (5 + level temporary HP), Hawk (1d4 on attacks) or Unicorn (level in healing).", { pools: { totem: [1, "short"] }, acts: [{ label: "Spirit Totem", icon: "❦", cost: "bonus", pool: "totem", color: "#b7f08a", run: async (ctx) => { const which = await H.ask("Spirit Totem", "Which spirit do you call?", [{ value: "bear", label: "Bear" }, { value: "hawk", label: "Hawk" }, { value: "unicorn", label: "Unicorn" }]) || "bear"; fxShockwave(player.x, player.y, "#b7f08a", TILE * 6); for (const ent of H.allies(30, true)) await SPIRIT_TOTEMS[which](ent); ctx.log(`The ${which} spirit is with you.`); } }] }],
    [6, "Mighty Summoner", "What you summon has 2 more HP per hit die, and its blows count as magic.", { turnEnd: async () => mightySummons(), cast: async () => mightySummons() }],
    [10, "Guardian Spirit", "Your summoned creatures heal half your level at the end of your turn.", { turnEnd: async () => { for (const ent of H.allies(60)) if (ent.summon && ent.hp < ent.maxHp) await H.heal(ent, Math.floor(H.lv / 2), "Guardian Spirit"); } }],
    [14, "Faithful Summons", "Once a day, if you're about to fall, four beasts burst from the brush and you're left standing on 1 HP.", { pools: { faithful: [1, "long"] }, survive: { name: "Faithful Summons", pool: "faithful", hp: () => 1, color: "#b7f08a", run: async () => { for (let i = 1; i <= 4; i += 1) await H.pet(H.ctx("Faithful Summons"), { name: `Guardian Beast ${i}`, hp: 34, ac: 13, damage: [2, 6, 4], type: "piercing", speed: 40, look: "beast" }); } } }],
  ] },
  spores: { name: "Circle of Spores", source: "Tasha's Cauldron", blurb: "Rot is only life changing hands.", spells: { 2: ["chill_touch"], 3: ["blindness_deafness", "gentle_repose"], 5: ["animate_dead", "gaseous_form"], 7: ["blight", "confusion"], 9: ["cloudkill", "contagion"] }, features: [
    [2, "Halo of Spores", "Reaction, taken for you: a foe that starts its turn within 10 ft takes 1d4 necrotic (up to 1d10 later), Constitution save to avoid.", { foeStart: async (f) => { if (H.gap(f.ent) <= 10 && f.ent.hp > 0 && H.react()) { fxPuffs(f.ent.x, f.ent.y - 16, "#c9d08a", 8, 10, 16); await H.blast(H.ctx("Halo of Spores", "wis", "#c9d08a"), [f.ent], { save: "con", dice: [H.on(player, "symbiotic") ? 2 : 1, [4, 6, 8, 10][H.tier(6, 10, 14)]], type: "necrotic", half: false }); } } }],
    [2, "Symbiotic Entity", "Action, one Wild Shape: 4 × level temporary HP; the halo does twice as much, and your melee hits 1d6 necrotic more.", { acts: [wildAct("Symbiotic Entity", "☣", { color: "#c9d08a", run: async () => { H.temp(player, 4 * H.lv); H.status(player, "symbiotic", { name: "Symbiotic Entity", icon: "☣", color: "#c9d08a", rounds: 100 }); } })], hit: { name: "Symbiotic Entity", if: (b) => !b.ranged && H.on(player, "symbiotic"), dice: [1, 6], type: "necrotic" } }],
    [6, "Fungal Infestation", "Reaction: something dying within 10 ft gets up again on your side, for a while.", { pools: { fungal: [() => H.plus("wis"), "long"] }, kill: async (foe) => { if (H.left("fungal") && H.gap(foe) <= 10 && aliveFoes().length && !H.petNow("Spore Zombie") && H.react()) { H.spend("fungal"); await H.pet(H.ctx("Fungal Infestation"), { name: "Spore Zombie", hp: 12, ac: 8, damage: [1, 6, 1], type: "bludgeoning", speed: 20, look: "undead", creature: "undead" }, entTile(foe)); } } }],
    [10, "Spreading Spores", "Bonus action, while symbiotic: a 10-ft cloud of spores that hurts whoever's in it.", { acts: [{ label: "Spreading Spores", icon: "☁", cost: "bonus", target: "point", range: 30, area: { size: 10 }, if: () => (H.on(player, "symbiotic") ? "" : "Only as a Symbiotic Entity."), run: async (ctx, { tiles }) => addZone({ castId: "feat:spores", name: "Spores", tiles, style: "poison", color: "#c9d08a", rounds: 10, affects: "foes", onStart: async (ent) => H.blast(ctx, [ent], { save: "con", dice: [1, [4, 6, 8, 10][H.tier(6, 10, 14)]], type: "necrotic", half: false }) }) }] }],
    [14, "Fungal Body", "Never blinded, deafened, frightened or poisoned, and critical hits on you are only hits.", { condImmune: ["blinded", "deafened", "frightened", "poisoned"], guard: { name: "Fungal Body", auto: true, free: true, if: (i) => i.crit, run: (i) => { i.crit = false; } } }],
  ] },
  stars: { name: "Circle of Stars", source: "Tasha's Cauldron", blurb: "The oldest map there is, and you can read it.", spells: { 2: ["guidance", "guiding_bolt"] }, features: [
    [2, "Star Map", "Guiding Bolt for free, as many times a day as your proficiency bonus.", { pools: { starmap: [() => H.pb, "long"] }, costedPool: "starmap", costed: () => [["guiding_bolt", 1, 1]] }],
    [2, "Starry Form", "Bonus action, one Wild Shape. Archer: a bonus-action bolt each turn, 1d8 + Wisdom radiant. Chalice: your healing also heals another. Dragon: Constitution saves never roll below 10. From 10th, two dice, and the Dragon flies.", {
      acts: [wildAct("Starry Form", "✦", { cost: "bonus", color: "#bcd0ff", run: takeStarryForm }),
        { label: "Luminous Arrow", icon: "➶", cost: "bonus", target: "creature", range: 60, color: "#bcd0ff", show: () => starry("archer"), run: async (ctx, { targets }) => { const r = ctx.attackRoll(targets[0], { label: "Luminous Arrow" }); await ctx.wait(0.3); if (r.hit) await H.hurt(targets[0], H.roll(starDie() * (r.crit ? 2 : 1), 8) + H.mod("wis"), "radiant", "Luminous Arrow"); } }],
      cast: async (ctx) => { if (starry("chalice") && ctx.spell.heal && ctx.level > 0) { const who = H.allies(30, true).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; await H.heal(who, H.roll(starDie(), 8) + H.mod("wis"), "Chalice"); } },
      d20: (r) => { if (r.options.save && r.ability === "con" && H.fighting && starry("dragon")) r.min = 10; }, fightEnd: () => { player.flies = false; } }],
    [6, "Cosmic Omen", "The stars turn a d6 in your favour: a failed save you could still make, or an attack about to hit you.", { pools: { omen: [() => H.pb, "long"] }, resave: { name: "Cosmic Omen (Weal)", pool: "omen", add: () => H.roll(1, 6) }, guard: { name: "Cosmic Omen (Woe)", text: "Take a d6 off the attack?", pool: "omen", if: (i) => !i.crit && i.total - i.ac < 6, run: (i) => { i.hit = i.total - H.roll(1, 6) >= i.ac; } } }],
    [10, "Twinkling Constellations", "Your starry form is brighter, and you can change constellation at the start of each turn.", { acts: [{ label: "Change Constellation", icon: "✦", cost: "free", once: "turn", show: () => ["archer", "chalice", "dragon"].some(starry), run: takeStarryForm }] }],
    [14, "Full of Stars", "In starry form, bludgeoning, piercing and slashing are halved.", { mods: () => (["archer", "chalice", "dragon"].some(starry) ? { resist: ["bludgeoning", "piercing", "slashing"] } : null) }],
  ] },
  wildfire: { name: "Circle of Wildfire", source: "Tasha's Cauldron", blurb: "Sometimes the forest has to burn.", spells: { 2: ["burning_hands", "cure_wounds"], 3: ["flaming_sphere", "scorching_ray"], 5: ["plant_growth", "revivify"], 7: ["fire_shield", "wall_of_fire"], 9: ["flame_strike", "mass_cure_wounds"] }, features: [
    [2, "Wildfire Spirit", "Action, one Wild Shape: a spirit of flame bursts into being (Dexterity save or 2d6 fire to foes round it) and fights beside you. It can carry you across the field.", petFeature("Wildfire Spirit", () => ({ hp: 5 + 5 * H.lv, ac: 13, damage: [1, 6, H.pb], type: "fire", ranged: 60, speed: 30, flies: true, look: "elemental", creature: "elemental", immune: ["fire"] }), { summoned: true, pool: "wild", acts: [{ label: "Fiery Teleportation", icon: "✧", cost: "bonus", target: "tile", range: 15, if: () => (H.petNow("Wildfire Spirit") ? "" : "It isn't here."), color: "#ff8a3c", run: async (ctx, { point }) => { const near = H.foes(5); await ctx.teleport(player, point); await H.blast(ctx, near, { save: "dex", dice: [1, 6], flat: H.pb, type: "fire", half: false }); } }] })],
    [6, "Enhanced Bond", "With the spirit out, your fire and healing spells do 1d8 more.", { spellRoll: (ctx, dice, o) => { if (H.petNow("Wildfire Spirit") && (o.heal || o.type === "fire") && !ctx.bonded) { ctx.bonded = true; o.extra = [...(o.extra || []), { count: 1, sides: 8, label: "Enhanced Bond", color: "#8a3a1a" }]; } } }],
    [10, "Cauterizing Flames", "What dies within 30 ft leaves a flame: it heals you, or burns the next foe, for 2d10 + Wisdom.", { pools: { cauterize: [() => H.pb, "long"] }, kill: async (foe) => { if (H.gap(foe) > 30 || !H.left("cauterize")) return; const near = H.around(foe, 10, "foes").find((f) => f.hp > 0); if (player.hp > player.maxHp * 0.7 && !near) return; H.spend("cauterize"); const n = H.roll(2, 10) + H.mod("wis"); if (player.hp <= player.maxHp * 0.7) await H.heal(player, n, "Cauterizing Flames"); else await H.hurt(near, n, "fire", "Cauterizing Flames"); } }],
    [14, "Blazing Revival", "With the spirit out, falling costs the spirit instead: you stand on half your HP. Once a day.", { pools: { blazing: [1, "long"] }, survive: { name: "Blazing Revival", pool: "blazing", color: "#ff8a3c", if: () => !!H.petNow("Wildfire Spirit"), hp: () => player.maxHp / 2, run: async () => { const f = H.petNow("Wildfire Spirit"); if (f) await dismissSummon(f.ent, "The spirit gives its fire for you."); } } }],
  ] },
});

let lastSlotSpent = 1;
{
  const base = featSpend;
  featSpend = function featSpendNoted(pool, n) {
    const out = base(pool, n);
    if (pool === "slot" && out) lastSlotSpent = out;
    return out;
  };
}

async function seaLash() {
  const foe = H.nearest(5 + 5 * H.tier(6));
  if (foe) await H.blast(H.ctx("Wrath of the Sea", "wis", "#6ab8e8"), [foe], { save: "con", dice: [H.plus("wis"), 6], type: "cold", half: false, push: H.big(foe) ? 0 : 15 });
}
function mightySummons() {
  for (const ent of H.allies(120)) if (ent.summon && !ent.mighty) {
    ent.mighty = true;
    const more = Math.max(4, Math.round(ent.maxHp * 0.25));
    ent.maxHp += more;
    ent.hp += more;
  }
}

// ------------------------------------------------------------------ Fighter

const MANEUVER_DIE = () => (H.has("battlemaster") ? [8, 10, 12][H.tier(10, 18)] : 6);
const maneuverDc = () => 8 + H.pb + Math.max(H.mod("str"), H.mod("dex"));
// Superiority dice go through one door so each maneuver only says what it adds.
const strikeManeuver = (name, text, o = {}) => ({ name, text, fx: { arms: { name, text, pool: "superiority", dice: () => [1, MANEUVER_DIE()], ability: "str", ...o, after: o.after ? async (ctx, t, b, d) => { ctx.dc = maneuverDc(); if (t.hp > 0 || o.evenDead) await o.after(ctx, t, b, d); } : undefined } } });
const MANEUVERS = {
  ambush: { name: "Ambush", text: "Add the die to initiative.", fx: { d20: (r) => { if (r.label === "Initiative" && H.left("superiority") > 0) { H.spend("superiority"); r.bonus += H.roll(1, MANEUVER_DIE()); } } } },
  bait: { name: "Bait and Switch", text: "Bonus action: slip aside, and your AC goes up by the die for a round.", fx: { acts: [{ label: "Bait and Switch", icon: "⇄", cost: "bonus", pool: "superiority", run: async () => { H.cutThrough(); H.status(player, "bait", { name: "Bait and Switch", rounds: 1, tick: "start", mods: { acBonus: H.roll(1, MANEUVER_DIE()) } }); } }] } },
  commander: { name: "Commander's Strike", text: "Bonus action: a friend beside a foe strikes at once, with your die added.", fx: { acts: [{ label: "Commander's Strike", icon: "⚑", cost: "bonus", pool: "superiority", if: () => (friendlyStriker() ? "" : "No friend is next to a foe."), run: async () => friendStrikes([1, MANEUVER_DIE()]) }] } },
  disarm: strikeManeuver("Disarming Attack", "Die of damage; Strength save or it drops what it fights with (a third off its blows).", { after: async (ctx, t) => H.blast(ctx, [t], { save: "str", after: async (x) => H.status(x, "disarmed", { name: "Disarmed", icon: "⚔", rounds: 2, mods: { attackDis: "disarmed" } }) }) }),
  distract: strikeManeuver("Distracting Strike", "Die of damage; the next friend to attack it has advantage.", { after: async (ctx, t) => H.status(t, "distracted", { name: "Distracted", rounds: 1, mods: { attackedAdv: "distracted" } }) }),
  evasive: { name: "Evasive Footwork", text: "Free: add the die to your AC until your next turn, and move untouched.", fx: { acts: [{ label: "Evasive Footwork", icon: "»", cost: "free", pool: "superiority", once: "turn", run: async () => { H.cutThrough(); H.status(player, "evasive", { name: "Evasive Footwork", rounds: 1, tick: "start", mods: { acBonus: H.roll(1, MANEUVER_DIE()) } }); } }] } },
  feint: { name: "Feinting Attack", text: "Bonus action: advantage on your next attack this turn, and the die in damage.", fx: { acts: [{ label: "Feint", icon: "◐", cost: "bonus", pool: "superiority", target: "creature", range: 5, run: async (ctx, { targets }) => { H.c.edge = "Feint"; H.c.edgeTarget = targets[0]; H.c.feint = targets[0]; } }], hit: { name: "Feinting Attack", if: (b) => H.c.feint === b.target, dice: () => [1, MANEUVER_DIE()], after: async () => { if (H.c) H.c.feint = null; } } } },
  goad: strikeManeuver("Goading Attack", "Die of damage; Wisdom save or it has disadvantage attacking anyone but you.", { after: async (ctx, t) => H.blast(ctx, [t], { save: "wis", after: async (x) => H.status(x, "goaded", { name: "Goaded", icon: "!", rounds: 1, data: { taunt: player } }) }) }),
  grapple: { name: "Grappling Strike", text: "After a melee hit, bonus action: seize it, with the die on your check.", fx: { acts: [{ label: "Grappling Strike", icon: "✋", cost: "bonus", pool: "superiority", afterAttack: true, if: () => (H.c?.lastHit?.hp > 0 && H.gap(H.c.lastHit) <= 5 ? "" : "Hit someone beside you first."), run: async (ctx) => { const t = H.c.lastHit; const mine = rollD20("str", null, "Grapple", { skill: "athletics", bonus: H.roll(1, MANEUVER_DIE()) }).total; if (mine >= H.roll(1, 20) + abilityModOf(t, "str")) { addStatus(t, "grappled", { source: player, castId: "feat:grapple", rounds: 10 }); ctx.log(`You have hold of ${t.kind}.`); } else ctx.log(`${t.kind} twists free.`); } }] } },
  lunge: strikeManeuver("Lunging Attack", "Die of damage, and 5 ft more reach while it's readied.", {}),
  maneuver: strikeManeuver("Maneuvering Attack", "Die of damage; a friend repositions or you do: 15 ft of movement with no attacks against it.", { evenDead: true, after: async () => { H.cutThrough(); H.move(15); } }),
  menace: strikeManeuver("Menacing Attack", "Die of damage; Wisdom save or frightened until your next turn ends.", { after: async (ctx, t) => H.blast(ctx, [t], { save: "wis", cond: "frightened", tags: ["fear"] }) }),
  parry: { name: "Parry", text: "Reaction: a melee hit does the die + Dexterity less.", fx: { guard: { name: "Parry", text: "Turn some of it aside?", pool: "superiority", if: (i) => !i.ranged, run: (i) => { i.cut = H.roll(1, MANEUVER_DIE()) + H.mod("dex"); } } } },
  precision: { name: "Precision Attack", text: "Add the die to an attack that missed.", fx: { rescue: { name: "Precision Attack", text: "Add a superiority die?", pool: "superiority", best: () => MANEUVER_DIE() - 1, bonus: () => H.roll(1, MANEUVER_DIE()) } } },
  push: strikeManeuver("Pushing Attack", "Die of damage; Strength save or shoved 15 ft.", { after: async (ctx, t) => { if (!H.big(t)) await H.blast(ctx, [t], { save: "str", push: 15 }); } }),
  rally: { name: "Rally", text: "Bonus action: a friend gains the die + Charisma in temporary HP.", fx: { acts: [{ label: "Rally", icon: "⚑", cost: "bonus", pool: "superiority", target: "creature", affects: "ally", range: 60, run: async (ctx, { targets }) => H.temp(targets[0], H.roll(1, MANEUVER_DIE()) + H.plus("cha")) }] } },
  riposte: { name: "Riposte", text: "Reaction: when a foe misses you in melee, strike back with the die added.", fx: { dodged: async (i) => { const f = i.f; if (!i.ranged && heroInReach(f) && H.left("superiority") && H.c.heroF.reaction && await H.ask("Riposte", `${f.ent.kind} missed and left an opening.`, [{ value: 1, label: "Strike back" }])) { H.react(); H.spend("superiority"); H.c.riposte = true; await H.strike(f.ent, "Riposte"); if (H.c) H.c.riposte = false; } }, hit: { name: "Riposte", if: () => H.c.riposte, dice: () => [1, MANEUVER_DIE()] } } },
  sweep: strikeManeuver("Sweeping Attack", "The die goes to another foe beside you.", { dice: null, evenDead: true, after: async (ctx, t) => { const o = H.foes(5).find((f) => f !== t && f.hp > 0); if (o) await H.hurt(o, H.roll(1, MANEUVER_DIE()), "slashing", "Sweeping Attack"); } }),
  tactical: { name: "Tactical Assessment", text: "A soldier's eye: advantage on History, Insight and Investigation.", fx: { skillAdv: ["history", "insight", "investigation"] } },
  brace: { name: "Brace", text: "Reaction: strike a foe that comes within reach, with the die added.", fx: { foeEnd: async (f) => { if (heroInReach(f) && !H.c.bracedFor?.has(f) && H.left("superiority") > 0 && H.c.heroF.reaction && await H.ask("Brace", `${f.ent.kind} has come within reach.`, [{ value: 1, label: "Strike" }])) { (H.c.bracedFor ||= new Set()).add(f); H.react(); H.spend("superiority"); H.c.riposte = true; await H.strike(f.ent, "Brace"); if (H.c) H.c.riposte = false; } }, hit: { name: "Brace", if: () => H.c.riposte && !featPicks("maneuvers").includes("riposte"), dice: () => [1, MANEUVER_DIE()] } } },
  presence: { name: "Commanding Presence", text: "Advantage on Intimidation, Performance and Persuasion.", fx: { skillAdv: ["intimidation", "performance", "persuasion"] } },
  quick: { name: "Quick Toss", text: "Bonus action: a thrown attack with the die added.", fx: { acts: [{ label: "Quick Toss", icon: "➹", cost: "bonus", pool: "superiority", target: "creature", range: 30, run: async (ctx, { targets }) => heroUnarmedStrike(targets[0], "Quick Toss", { ability: "str", ranged: true, dice: [2, MANEUVER_DIE()], type: "piercing" }) }] } },
  trip: strikeManeuver("Trip Attack", "Die of damage; Strength save or knocked prone.", { after: async (ctx, t) => { if (!H.big(t)) await H.blast(ctx, [t], { save: "str", cond: "prone", rounds: null }); } }),
};
function friendlyStriker() {
  for (const f of combatState ? allyFighters() : []) if (fighterAlive(f) && !f.ent.noAttack && canAct(f.ent)) { const foe = aliveFoeFighters().find((x) => fighterGap(f, x) <= (f.ent.reach || 1)); if (foe) return [f, foe]; }
  return null;
}
async function friendStrikes(dice) {
  const pair = friendlyStriker();
  if (!pair) return false;
  const [f, foe] = pair;
  const before = foe.ent.hp;
  if (f.ent.companion) await companionStrike(f, foe, "melee", false);
  else await allyAttack(f, foe);
  if (dice && foe.ent.hp > 0 && foe.ent.hp < before) await H.hurt(foe.ent, H.roll(...dice), null, "Commander's Strike");
  return true;
}

const ARCANE_SHOTS = {
  banish: ["Banishing Arrow", "Charisma save or banished until your next turn ends.", { after: async (ctx, t) => H.blast(ctx, [t], { save: "cha", after: async (x) => { addStatus(x, "incapacitated", { source: player, castId: "feat:banish", rounds: 1, name: "Banished", mods: { speedZero: true, immune: ["all"] } }); } }) }],
  beguile: ["Beguiling Arrow", "2d6 psychic; Wisdom save or charmed.", { dice: () => [2 + 2 * H.tier(18), 6], type: "psychic", after: async (ctx, t) => H.blast(ctx, [t], { save: "wis", cond: "charmed", tags: ["charm"] }) }],
  burst: ["Bursting Arrow", "2d6 force to it and everything within 10 ft of it.", { dice: () => [2 + 2 * H.tier(18), 6], type: "force", evenDead: true, after: async (ctx, t) => { fxExplosion(t.x, t.y, TILE * 2.4, { color: "#b08cff", glow: "#ffffff" }, { shake: 7 }); await H.blast(ctx, H.around(t, 10, "foes"), { dice: [2 + 2 * H.tier(18), 6], type: "force" }); } }],
  enfeeble: ["Enfeebling Arrow", "2d6 necrotic; Constitution save or its blows are weak for a round.", { dice: () => [2 + 2 * H.tier(18), 6], type: "necrotic", after: async (ctx, t) => H.blast(ctx, [t], { save: "con", after: async (x) => H.status(x, "enfeebled", { name: "Enfeebled", rounds: 1, mods: { attackDis: "enfeebled" } }) }) }],
  grasp: ["Grasping Arrow", "2d6 poison, and brambles: held in place for a while.", { dice: () => [2 + 2 * H.tier(18), 6], type: "poison", after: async (ctx, t) => { addStatus(t, "restrained", { source: player, castId: "feat:grasp", rounds: 3, name: "Grasping brambles", save: { ability: "str", dc: ctx.dc, when: "end" } }); } }],
  pierce: ["Piercing Arrow", "1d6 more, straight through: everything behind it takes the same.", { dice: () => [1 + H.tier(18), 6], evenDead: true, after: async (ctx, t, b, dealt) => { const behind = H.around(t, 25, "foes").filter((o) => H.gap(o) > H.gap(t)).slice(0, 2); await H.blast(ctx, behind, { save: "dex", flat: dealt, type: "piercing" }); } }],
  seek: ["Seeking Arrow", "1d6 force; it bends round cover, and gives its target away.", { dice: () => [1 + H.tier(18), 6], type: "force", after: async (ctx, t) => H.status(t, "sought", { name: "Marked", rounds: 1, mods: { attackedAdv: "marked" } }) }],
  shadow: ["Shadow Arrow", "2d6 psychic; Wisdom save or blinded to all but what's beside it.", { dice: () => [2 + 2 * H.tier(18), 6], type: "psychic", after: async (ctx, t) => H.blast(ctx, [t], { save: "wis", cond: "blinded" }) }],
};

const RUNES = {
  cloud: { name: "Cloud Rune", text: "Advantage on Deception and Sleight of Hand. Reaction, once per short rest: an attack that hits you lands on another foe instead.", fx: { skillAdv: ["deception", "sleight"], pools: { rCloud: [() => 1 + H.tier(15), "short"] }, guard: { name: "Cloud Rune", text: "Send the blow into someone else?", pool: "rCloud", if: (i) => H.around(player, 30).some((o) => o !== i.foe), run: async (i) => { i.hit = false; const o = H.around(player, 30).find((x) => x !== i.foe); if (o) await H.hurt(o, H.roll(i.foe.damage?.[0] || 1, i.foe.damage?.[1] || 8) + (i.foe.damage?.[2] || 0), "slashing", "Cloud Rune"); } } } },
  fire: { name: "Fire Rune", text: "With a hit, once per short rest: 2d6 fire, and fiery shackles (Strength save) that hold and burn.", fx: { pools: { rFire: [() => 1 + H.tier(15), "short"] }, arms: { name: "Fire Rune", text: "2d6 fire, and STR save or shackled.", pool: "rFire", dice: [2, 6], type: "fire", ability: "con", after: async (ctx, t) => { if (t.hp > 0) await H.blast(ctx, [t], { save: "str", cond: "restrained", rounds: 10, repeat: "end" }); } } } },
  frost: { name: "Frost Rune", text: "Advantage on Animal Handling and Intimidation. Bonus action: +2 on Strength and Constitution saves for the fight.", fx: { skillAdv: ["animal", "intimidation"], pools: { rFrost: [() => 1 + H.tier(15), "short"] }, acts: [{ label: "Frost Rune", icon: "❄", cost: "bonus", pool: "rFrost", run: async () => H.status(player, "rune_frost", { name: "Frost Rune", rounds: 100, mods: { saveBonus: 2, attackBonus: 1 } }) }] } },
  stone: { name: "Stone Rune", text: "Advantage on Insight, and you see in the dark. Reaction: a foe ending its turn within 30 ft makes a Wisdom save or stands dreaming.", fx: { skillAdv: ["insight"], darkvision: "superior", pools: { rStone: [() => 1 + H.tier(15), "short"] }, foeEnd: async (f) => { if (H.gap(f.ent) <= 30 && H.left("rStone") && H.c.heroF.reaction && await H.ask("Stone Rune", `Lull ${f.ent.kind} into a dream?`, [{ value: 1, label: "Yes" }])) { H.react(); H.spend("rStone"); await H.blast(H.ctx("Stone Rune", "con", "#b8a890"), [f.ent], { save: "wis", cond: "incapacitated", rounds: 10, repeat: "end", tags: ["charm"] }); } } } },
  hill: { name: "Hill Rune", text: "Resistance to poison. Bonus action: physical damage halved for the fight.", level: 7, fx: { resist: ["poison"], pools: { rHill: [() => 1 + H.tier(15), "short"] }, acts: [{ label: "Hill Rune", icon: "▲", cost: "bonus", pool: "rHill", run: async () => H.status(player, "rune_hill", { name: "Hill Rune", rounds: 10, mods: { resist: ["bludgeoning", "piercing", "slashing"] } }) }] } },
  storm: { name: "Storm Rune", text: "Advantage on Arcana. Bonus action: for a minute, you see each blow coming: attacks on you are often turned to misses.", level: 7, fx: { skillAdv: ["arcana"], pools: { rStorm: [() => 1 + H.tier(15), "short"] }, acts: [{ label: "Storm Rune", icon: "⚡", cost: "bonus", pool: "rStorm", run: async () => H.status(player, "rune_storm", { name: "Storm Rune", rounds: 10 }) }], guard: { name: "Storm Rune", auto: true, if: () => H.on(player, "rune_storm"), run: (i) => { i.reroll = true; } } } },
};

const psiDie = () => [6, 8, 10, 12][H.tier(5, 11, 17)];

defineSubclasses("fighter", {
  archer: { name: "Arcane Archer", source: "Xanathar's Guide", blurb: "Elven magic woven into the flight of an arrow.", armWord: "Arcane Shot", features: [
    [3, "Arcane Archer Lore", "Trained in Arcana and Nature.", { skills: ["arcana", "nature"], atWill: ["prestidigitation"], ability: "int" }],
    [3, "Arcane Shot", "Twice per short rest, a ranged hit carries magic. You know two of these (more at 7th, 10th, 15th and 18th).", { pools: { shot: [2, "short"] }, choose: { key: "shots", label: "Arcane Shots", count: () => 2 + H.tier(7, 10, 15, 18), options: Object.fromEntries(Object.entries(ARCANE_SHOTS).map(([id, [name, text, o]]) => [id, { name, text, fx: { arms: { name, text, pool: "shot", if: (b) => b.ranged && b.weapon, ability: "int", color: "#b08cff", ...o, after: o.after && (async (ctx, t, b, d) => { if (t.hp > 0 || o.evenDead) await o.after(ctx, t, b, d); }) } } }])) } }],
    [7, "Magic Arrow", "Every arrow you loose is magical: +1 to hit and damage.", { attackBonus: ({ style }) => (style === "ranged" ? 1 : 0), hit: { name: "Magic Arrow", if: (b) => b.ranged && b.weapon, flat: 1 } }],
    [7, "Curving Shot", "An arrow that misses turns in the air: a second roll at another foe, for a bonus action.", { missed: async (b) => { if (!b.ranged || !b.weapon || !H.c.eco.bonus) return; const o = H.around(b.target, 60, "foes")[0]; if (o && await H.ask("Curving Shot", `Bend the miss towards ${o.kind}?`, [{ value: 1, label: "Bend it" }])) { H.c.eco.bonus -= 1; await H.strike(o, "Curving Shot"); } } }],
    [15, "Ever-Ready Shot", "Start a fight with no shots left and you get one back.", { fightStart: async () => { if (!H.left("shot")) H.give("shot"); } }],
  ] },
  banneret: { name: "Banneret", source: "Sword Coast Guide", blurb: "The Purple Dragon Knight: others fight better near you.", features: [
    [3, "Rallying Cry", "Your Second Wind heals friends within 60 ft for your level too.", { winded: async () => { for (const ent of H.allies(60)) await H.heal(ent, H.lv, "Rallying Cry"); } }],
    [7, "Royal Envoy", "Expertise in Persuasion.", { expertise: ["persuasion"] }],
    [10, "Inspiring Surge", "Your Action Surge lets a friend strike at once (two at 18th).", { surged: async () => { for (let i = 0; i <= H.tier(18); i += 1) await friendStrikes(); } }],
    [15, "Bulwark", "Your Indomitable steadies friends: +2 on their saves near you.", { allyMods: (ent) => (H.gap(ent) <= 60 ? { saveBonus: 2 } : null) }],
  ] },
  battlemaster: { name: "Battle Master", source: "Player's Handbook", blurb: "A student of the art, with an answer for everything.", armWord: "Maneuvers", features: [
    [3, "Combat Superiority", "Four superiority dice (d8, later d10 and d12) per short rest, and three maneuvers to spend them on; more as you rise.", { pools: { superiority: [() => 4 + H.tier(7, 15), "short"] }, choose: { key: "maneuvers", label: "Maneuvers", count: () => 3 + 2 * H.tier(7, 10, 15), options: MANEUVERS }, foeEdges: (e) => { if (e.target !== player && H.on(e.attacker, "goaded")) e.dis.push("goaded"); }, reach: () => (H.c?.armed === "Lunging Attack" ? 1 : 0) }],
    [3, "Student of War", "Trained in two crafts: advantage on Investigation.", { skillAdv: ["investigation"] }],
    [7, "Know Your Enemy", "You size a foe up at a glance: its AC and HP are never a mystery, and you add 1 to hit after your first round.", { attackBonus: () => (H.c?.round > 1 ? 1 : 0) }],
    [15, "Relentless", "Start a fight with no dice and you get one back.", { fightStart: async () => { if (!H.left("superiority")) H.give("superiority"); } }],
  ] },
  cavalier: { name: "Cavalier", source: "Xanathar's Guide", blurb: "Nothing gets past you to the ones you guard.", features: [
    [3, "Bonus Proficiency", "Trained in Animal Handling and Persuasion.", { skills: ["animal", "persuasion"] }],
    [3, "Unwavering Mark", "Foes you hit in melee are marked: disadvantage attacking anyone else, and a bonus-action strike with half your level more if they try.", { pools: { mark: [() => H.plus("str"), "long"] }, struck: async (b) => { if (!b.ranged && b.target.hp > 0) H.status(b.target, "marked", { name: "Marked", icon: "⚑", rounds: 1, tick: "sourceStart", data: { taunt: player } }); }, foeEdges: (e) => { if (e.target !== player && H.on(e.attacker, "marked") && H.gap(e.attacker) <= 5) e.dis.push("Unwavering Mark"); }, acts: [{ label: "Marked Strike", icon: "⚔", cost: "bonus", pool: "mark", target: "creature", range: 5, run: async (ctx, { targets }) => { H.c.markStrike = true; await H.strike(targets[0], "Marked Strike"); if (H.c) H.c.markStrike = false; } }], hit: { name: "Unwavering Mark", if: () => H.c.markStrike, flat: () => Math.floor(H.lv / 2) } }],
    [7, "Warding Maneuver", "Reaction: +1d8 AC for you or a friend beside you against a hit, and half damage if it still lands.", { pools: { warding: [() => H.plus("con"), "long"] }, guard: { name: "Warding Maneuver", text: "Raise your guard?", pool: "warding", run: wardingRun }, guardAlly: { name: "Warding Maneuver", text: "Cover them?", pool: "warding", if: (i) => H.gap(i.victim) <= 5, run: wardingRun } }],
    [10, "Hold the Line", "Foes that end their turn beside you can't slip off: their speed drops to nothing if you hit them.", { struck: async (b) => { if (!b.ranged && b.target.hp > 0) H.status(b.target, "held_line", { name: "Held", rounds: 1, mods: { speedZero: true } }); } }],
    [15, "Ferocious Charger", "Move 10 ft and hit: Strength save or knocked prone, once a turn.", { struck: async (b) => { if (!b.ranged && b.target.hp > 0 && H.once("charger")) { const ctx = H.ctx("Ferocious Charger", "str"); await H.blast(ctx, [b.target], { save: "str", cond: "prone", rounds: null }); } } }],
    [18, "Vigilant Defender", "A fresh reaction for every foe's turn.", { foeStart: async () => { if (H.c) H.c.heroF.reaction = true; } }],
  ] },
  champion: { name: "Champion", source: "Player's Handbook", blurb: "No tricks. Just better at it than you.", features: [
    [3, "Improved Critical", "Critical hits on a 19 or 20.", { crit: 19 }],
    [7, "Remarkable Athlete", "Half your proficiency bonus on Strength, Dexterity and Constitution checks you're untrained in, and on initiative.", { d20: (r) => { if (r.label === "Initiative" || (!r.options.attack && !r.options.save && ["str", "dex", "con"].includes(r.ability) && r.options.skill && !skillProficiencyRank(r.options.skill))) r.bonus += Math.ceil(H.pb / 2); } }],
    [10, "Additional Fighting Style", "A second fighting style.", { choose: { key: "style2", label: "Second Style", options: Object.fromEntries(Object.entries(FIGHTING_STYLES).map(([id, s]) => [`${id}2`, s]).reverse()) } }],
    [15, "Superior Critical", "Critical hits on 18, 19 or 20.", { crit: 18 }],
    [18, "Survivor", "Below half your HP, you heal 5 + Constitution at the start of every turn.", { turnStart: async () => { if (player.hp > 0 && player.hp <= player.maxHp / 2) await H.heal(player, 5 + H.mod("con"), "Survivor"); } }],
  ] },
  echo: { name: "Echo Knight", source: "Explorer's Guide to Wildemount", blurb: "The you that might have been fights beside you.", features: [
    [3, "Manifest Echo", "Bonus action: a grey copy of you appears. It strikes when you do, and you can change places with it.", petFeature("Echo", () => ({ hp: 1 + H.tier(18) * 9, ac: 14 + H.pb, attackBonus: H.pb + Math.max(H.mod("str"), H.mod("dex")), damage: [1, 10, Math.max(H.mod("str"), H.mod("dex"))], type: "force", speed: 30, look: "spirit", creature: "construct", immune: ["poison"] }), { summoned: true, cost: "bonus", acts: [{ label: "Swap with Echo", icon: "⇄", cost: "free", once: "turn", if: () => (H.petNow("Echo") ? "" : "No echo out."), run: async (ctx) => { const e = H.petNow("Echo").ent; const a = { x: player.x, y: player.y }; fxPuffs(player.x, player.y - 16, "#9ab0c8", 8, 10, 16); player.x = e.x; player.y = e.y; e.x = a.x; e.y = a.y; H.move(-15); ctx.log("You and your echo trade places."); } }] })],
    [3, "Unleash Incarnation", "Your echo strikes again, Constitution modifier times a day.", { pools: { unleash: [() => H.plus("con"), "long"] }, acts: [{ label: "Unleash Incarnation", icon: "⚔", cost: "free", pool: "unleash", once: "turn", target: "creature", range: 60, afterAttack: true, if: () => (H.petNow("Echo") ? "" : "No echo out."), run: async (ctx, choice) => petStrikeAct("Echo").run(ctx, choice) }] }],
    [7, "Echo Avatar", "See through your echo's eyes: advantage on Perception.", { skillAdv: ["perception"] }],
    [10, "Shadow Martyr", "Once per short rest, your echo takes a blow meant for you or a friend.", { pools: { martyr: [1, "short"] }, guard: { name: "Shadow Martyr", text: "Let the echo take it?", pool: "martyr", if: () => !!H.petNow("Echo"), run: async (i) => { i.hit = false; const e = H.petNow("Echo"); if (e) await dismissSummon(e.ent, "Your echo takes the blow and scatters."); } }, guardAlly: { name: "Shadow Martyr", text: "Let the echo take it?", pool: "martyr", if: (i) => { const e = H.petNow("Echo"); return e && e.ent !== i.victim; }, run: async (i) => { i.hit = false; const e = H.petNow("Echo"); if (e) await dismissSummon(e.ent, "Your echo takes the blow and scatters."); } } }],
    [15, "Reclaim Potential", "When an echo is broken, you gain 2d6 + Constitution temporary HP.", { pools: { reclaim: [() => H.plus("con"), "long"] }, turnStart: async (c) => { const out = !!H.petNow("Echo"); if (c.echoWas && !out && H.left("reclaim")) { H.spend("reclaim"); H.temp(player, H.roll(2, 6) + H.mod("con")); } c.echoWas = out; }, turnEnd: async (c) => { c.echoWas = !!H.petNow("Echo"); } }],
    [18, "Legion of One", "Two echoes, and one more Unleash each fight.", { fightStart: async () => { H.give("unleash"); }, acts: [{ label: "Second Echo", icon: "❖", cost: "bonus", if: () => (!H.petNow("Echo") ? "Call the first one first." : H.petNow("Second Echo") ? "Both are here." : ""), run: async (ctx) => { await H.pet(ctx, { name: "Second Echo", hp: 10, ac: 14 + H.pb, attackBonus: H.pb + Math.max(H.mod("str"), H.mod("dex")), damage: [1, 10, 4], type: "force", look: "spirit", creature: "construct" }); } }] }],
  ] },
  eldritch: { name: "Eldritch Knight", source: "Player's Handbook", blurb: "Steel first. Then fire.", third: "int", features: [
    [3, "Spellcasting", "Wizard spells, learned slowly: Intelligence is your casting ability."],
    [3, "Weapon Bond", "Your weapon can't be taken from you, and leaps to your hand: +1 on initiative.", { init: 1 }],
    [7, "War Magic", "Cast a cantrip with your action, then attack as a bonus action (from 18th, after any spell).", warMagic(7)],
    [10, "Eldritch Strike", "A foe you've hit has disadvantage on its next save against your spells.", { struck: async (b) => { if (b.weapon && b.target.hp > 0) b.target.saveTilt = { dis: true, why: "Eldritch Strike" }; } }],
    [15, "Arcane Charge", "Action Surge also teleports you: up to 30 ft.", { surged: async (_, ...rest) => { void rest; H.c.arcaneCharge = H.c.turnSerial; }, acts: [blinkAct("Arcane Charge", 30, { cost: "free", once: "turn", show: () => H.c?.arcaneCharge !== undefined && H.c.arcaneCharge === H.c.turnSerial })] }],
    [18, "Improved War Magic", "War Magic works with any spell."],
  ] },
  psi: { name: "Psi Warrior", source: "Tasha's Cauldron", blurb: "Your mind hits as hard as your sword.", features: [
    [3, "Psionic Power", "Psionic dice (twice your proficiency bonus a day, one back on a short rest). Once a turn, a hit does a die + Intelligence more force; a reaction shields you or a friend for as much; and you can shove things about with a thought.", { pools: { psi: [() => 2 * H.pb, "long"] }, rested: (kind) => { if (kind === "short") H.give("psi"); }, arms: { name: "Psionic Strike", text: "A psionic die + INT force.", pool: "psi", once: "turn", ability: "int", dice: () => [1, psiDie()], flat: () => Math.max(0, H.mod("int")), type: "force", after: async (ctx, t) => { if (H.lv >= 7 && t.hp > 0) await H.blast(ctx, [t], { save: "str", cond: "prone", rounds: null, push: 10 }); } }, guard: { name: "Protective Field", text: "Throw up a wall of thought?", pool: "psi", run: (i) => { i.cut = Math.max(1, H.roll(1, psiDie()) + H.mod("int")); } }, guardAlly: { name: "Protective Field", text: "Shield them with a thought?", pool: "psi", if: (i) => H.gap(i.victim) <= 30, run: (i) => { i.cut = Math.max(1, H.roll(1, psiDie()) + H.mod("int")); } }, atWill: ["mage_hand"], ability: "int" }],
    [7, "Telekinetic Adept", "Your psionic strike throws foes down (Strength save), and once per short rest you leap: fly at twice your speed for a turn.", { pools: { leap: [() => H.plus("int"), "long"] }, acts: [{ label: "Psi-Powered Leap", icon: "»", cost: "bonus", pool: "leap", run: async () => { player.flies = true; H.move(player.speed); H.cutThrough(); } }], turnEnd: async () => { player.flies = false; }, fightEnd: () => { player.flies = false; } }],
    [10, "Guarded Mind", "Resistance to psychic, and you throw off charm and fear at the start of your turn.", { resist: ["psychic"], turnStart: async () => { for (const id of ["charmed", "frightened"]) if (H.on(player, id)) removeStatus(player, id); } }],
    [15, "Bulwark of Force", "Bonus action, once a day: half cover (+2 AC) for you and friends within 30 ft.", { pools: { bulwark: [1, "long"] }, acts: [{ label: "Bulwark of Force", icon: "◈", cost: "bonus", pool: "bulwark", run: async () => { for (const ent of H.allies(30, true)) H.status(ent, "bulwark", { name: "Bulwark of Force", rounds: 10, mods: { acBonus: 2 } }); } }] }],
    [18, "Telekinetic Master", "Telekinesis once a day, with a weapon attack as a bonus action each turn you hold it.", { daily: ["telekinesis"], ability: "int", acts: [{ label: "Telekinetic Strike", icon: "⚔", cost: "bonus", show: () => (combatState?.casts || []).some((r) => r.spell?.id === "telekinesis"), target: "creature", range: 60, run: async (ctx, { targets }) => H.strike(targets[0], "Telekinetic Strike") }] }],
  ] },
  rune: { name: "Rune Knight", source: "Tasha's Cauldron", blurb: "Giants' runes on your gear, and some of their size.", armWord: "Fire Rune", features: [
    [3, "Bonus Proficiencies", "Smith's tools and the giants' tongue: advantage on History.", { skillAdv: ["history"] }],
    [3, "Rune Carver", "Two runes on your gear (three at 7th, four at 10th, five at 15th), each with something it always does and something it does once per short rest.", { choose: { key: "runes", label: "Runes", count: () => 2 + H.tier(7, 10, 15), options: RUNES } }],
    [3, "Giant's Might", "Bonus action, proficiency bonus times a day: grow Large for a minute. Advantage on Strength, and once a turn 1d6 more (d8 at 10th, d10 at 18th).", { pools: { might: [() => H.pb, "long"] }, acts: [{ label: "Giant's Might", icon: "▲", cost: "bonus", pool: "might", if: () => (H.on(player, "might") ? "You're already huge." : ""), run: async (ctx) => { H.status(player, "might", { name: "Giant's Might", icon: "▲", rounds: 10, mods: { saveAdv: ["str"] } }); ctx.log("You grow until your shadow covers them."); } }], hit: { name: "Giant's Might", once: "turn", if: () => H.on(player, "might"), dice: () => [1, [6, 8, 10][H.tier(10, 18)]] }, reach: () => (H.fighting && H.lv >= 18 && H.on(player, "might") ? 1 : 0) }],
    [7, "Runic Shield", "Reaction: a hit on a friend within 60 ft is rolled again.", { pools: { runic: [() => H.pb, "long"] }, guardAlly: { name: "Runic Shield", text: "Make it roll again?", pool: "runic", if: (i) => H.gap(i.victim) <= 60, run: (i) => { i.reroll = true; } } }],
    [10, "Great Stature", "You've grown, for good: 1d8 with Giant's Might."],
    [15, "Master of Runes", "Every rune works twice per short rest."],
    [18, "Runic Juggernaut", "Giant's Might makes you Huge: 1d10, and 5 ft more reach."],
  ] },
  samurai: { name: "Samurai", source: "Xanathar's Guide", blurb: "Will is a weapon too.", features: [
    [3, "Bonus Proficiency", "Trained in Persuasion.", { skills: ["persuasion"] }],
    [3, "Fighting Spirit", "Bonus action, three times a day: advantage on every weapon attack this turn, and 5 temporary HP (10 at 10th, 15 at 15th).", { pools: { spirit: [3, "long"] }, acts: [{ label: "Fighting Spirit", icon: "火", cost: "bonus", pool: "spirit", run: async () => { H.status(player, "spirit", { name: "Fighting Spirit", rounds: 1, mods: { attackAdv: "Fighting Spirit" } }); H.c.spirited = H.c.turnSerial; H.temp(player, 5 + 5 * H.tier(10, 15)); H.ring("#e2553b"); } }] }],
    [7, "Elegant Courtier", "Add your Wisdom modifier to Persuasion, and you're trained in Wisdom saves.", { saves: ["wis"], d20: (r) => { if (r.options.skill === "persuasion") r.bonus += H.plus("wis"); } }],
    [10, "Tireless Spirit", "Start a fight with no Fighting Spirit left and you get one back.", { fightStart: async () => { if (!H.left("spirit")) H.give("spirit"); } }],
    [15, "Rapid Strike", "Once a turn, trade advantage for one more attack.", { acts: [{ label: "Rapid Strike", icon: "⚔", cost: "free", once: "turn", afterAttack: true, target: "creature", range: 60, if: () => (H.c?.spirited === H.c?.turnSerial ? "" : "Needs your Fighting Spirit this turn."), run: async (ctx, { targets }) => H.strike(targets[0], "Rapid Strike") }] }],
    [18, "Strength before Death", "Once a day, when you'd fall you act instead: you're up on a quarter of your HP with an attack at whoever's nearest.", { pools: { deathstrike: [1, "long"] }, survive: { name: "Strength before Death", pool: "deathstrike", hp: () => player.maxHp / 4, color: "#e2553b", run: async () => { const foe = H.nearest(5); if (foe) await H.strike(foe, "Strength before Death"); } } }],
  ] },
});

function wardingRun(i) {
  const up = H.roll(1, 8);
  if (!i.crit && i.total < i.ac + up) i.hit = false;
  else i.cut = "half";
}
// Attack as a bonus action once you've cast a cantrip with your action (any spell, later).
function warMagic(at) {
  void at;
  return { cast: async (ctx) => { if (H.c && ctx.spell.cast !== "bonus" && (ctx.spell.level === 0 || H.lv >= 18)) H.c.warMagic = H.c.turnSerial; }, acts: [{ label: "War Magic", icon: "⚔", cost: "bonus", target: "creature", range: 60, show: () => H.c?.warMagic !== undefined && H.c.warMagic === H.c.turnSerial, run: async (ctx, { targets }) => H.strike(targets[0], "War Magic") }] };
}

// ------------------------------------------------------------------ Monk

const martialDie = () => [4, 6, 8, 10][H.tier(5, 11, 17)];
const kiAct = (label, icon, n, o) => ({ label, icon, pool: "ki", n, ability: "wis", ...o });

defineSubclasses("monk", {
  astral: { name: "Way of the Astral Self", source: "Tasha's Cauldron", blurb: "Your true self has more arms.", features: [
    [3, "Arms of the Astral Self", "Bonus action, 1 ki: spectral arms for ten minutes. Foes within 10 ft take two martial dice of force (Dexterity save), and your fists use Wisdom, reach 10 ft and do force damage.", { acts: [kiAct("Astral Arms", "✋", 1, { cost: "bonus", color: "#9ab8ff", if: () => (H.on(player, "astral") ? "They're already out." : ""), run: async (ctx) => { H.status(player, "astral", { name: "Arms of the Astral Self", icon: "✋", color: "#9ab8ff", rounds: 100 }); await H.blast(ctx, H.foes(10), { save: "dex", dice: [2, martialDie()], type: "force", half: false }); } })], weaponNow: () => (H.on(player, "astral") ? { id: "astral_arms", name: "Astral Arms", damage: [1, martialDie(), 0], dmg: "force", ability: "wis", reach: true, bonus: 0 } : null) }],
    [6, "Visage of the Astral Self", "Your astral face sees true: advantage on Insight and Intimidation, and the dark is no matter.", { skillAdv: ["insight", "intimidation"], darkvision: "superior" }],
    [11, "Body of the Astral Self", "With arms out: one hit a turn does another martial die, and energy that strikes you is partly caught (1d10 + Wisdom).", { hit: { name: "Empowered Arms", once: "turn", if: (b) => b.weapon?.id === "astral_arms", dice: () => [1, martialDie()], type: "force" }, soak: ({ type }) => (["acid", "cold", "fire", "force", "lightning", "thunder"].includes(type) && H.fighting && H.on(player, "astral") && H.react() ? H.roll(1, 10) + H.mod("wis") : 0) }],
    [17, "Awakened Astral Self", "Complete: +2 AC and a third strike when you attack twice.", { mods: () => (H.on(player, "astral") ? { acBonus: 2 } : null), extraAttacks: () => (H.fighting && H.on(player, "astral") ? 1 : 0) }],
  ] },
  dragon: { name: "Way of the Ascendant Dragon", source: "Fizban's Treasury", blurb: "Discipline, and a dragon's breath.", features: [
    [3, "Draconic Disciple", "Your blows can carry a dragon's element; advantage on Intimidation and Persuasion.", { skillAdv: ["intimidation", "persuasion"], choose: { key: "wyrm", label: "Element", options: Object.fromEntries(["fire", "cold", "lightning", "acid", "poison"].map((t) => [t, { name: capitalize(t), text: "" }])) }, hit: { name: "Draconic Strike", once: "turn", if: (b) => !b.ranged, flat: 1, type: () => H.pick("wyrm")[0] } }],
    [3, "Breath of the Dragon", "In place of an attack: a 20-ft cone, two martial dice (three at 11th), Dexterity save for half.", { pools: { breathD: [() => H.pb, "long"] }, acts: [{ label: "Dragon Breath", icon: "≋", cost: "attack", pool: "breathD", target: "cone", area: { length: 20 }, ability: "wis", color: "#ff8a3c", run: async (ctx, { targets, tiles }) => { fxCone(tiles, ctx.fx.color); await H.blast(ctx, targets, { save: "dex", dice: [2 + H.tier(11), martialDie()], type: H.pick("wyrm")[0] }); } }] }],
    [6, "Wings Unfurled", "Step of the Wind gives you wings for the turn.", { pools: { wings: [() => H.pb, "long"] }, acts: [{ label: "Wings Unfurled", icon: "»", cost: "bonus", pool: "wings", run: async () => { player.flies = true; H.cutThrough(); H.move(player.speed); } }], turnEnd: async () => { player.flies = false; }, fightEnd: () => { player.flies = false; } }],
    [11, "Aspect of the Wyrm", "Bonus action, once a day (or 3 ki): foes within 10 ft make a Wisdom save or are frightened, and your friends resist your element.", { pools: { aspect: [1, "long"] }, acts: [{ label: "Aspect of the Wyrm", icon: "♛", cost: "bonus", pool: "aspect", target: "burst", radius: 10, ability: "wis", run: async (ctx, { targets }) => { await H.blast(ctx, targets, { save: "wis", cond: "frightened", rounds: 10, repeat: "end", tags: ["fear"] }); for (const ent of H.allies(10, true)) H.status(ent, "wyrm", { name: "Aspect of the Wyrm", rounds: 100, mods: { resist: [H.pick("wyrm")[0]] } }); } }] }],
    [17, "Ascendant Aspect", "Your breath can be vast: 4 dice in 60 ft for 1 ki more; and you see through dark and disguise.", { darkvision: "superior", acts: [{ label: "Great Breath", icon: "≋", cost: "attack", pool: "ki", target: "cone", area: { length: 60 }, once: "turn", ability: "wis", run: async (ctx, { targets, tiles }) => { fxCone(tiles, "#ff8a3c"); await H.blast(ctx, targets, { save: "dex", dice: [4, martialDie()], type: H.pick("wyrm")[0] }); } }] }],
  ] },
  drunken: { name: "Way of the Drunken Master", source: "Xanathar's Guide", blurb: "They never see it coming. You're not sure you do.", features: [
    [3, "Bonus Proficiencies", "Trained in Performance.", { skills: ["performance"] }],
    [3, "Drunken Technique", "Flurry of Blows also disengages you and gives 10 ft of movement.", { flurried: async () => { H.cutThrough(); H.move(10); } }],
    [6, "Tipsy Sway", "Reaction, 1 ki: a foe's miss lands on another foe beside you. And you're up from prone for next to nothing.", { dodged: async (i) => { if (i.ranged || H.left("ki") < 1 || !H.c.heroF.reaction) return; const o = H.foes(5).find((f) => f !== i.foe); if (o && await H.ask("Tipsy Sway", `Let ${i.foe.kind}'s swing carry into ${o.kind}? (1 ki)`, [{ value: 1, label: "Sway" }])) { H.react(); H.spend("ki"); await H.hurt(o, H.roll(i.foe.damage?.[0] || 1, i.foe.damage?.[1] || 6) + (i.foe.damage?.[2] || 0), "bludgeoning", "Tipsy Sway"); } }, turnStart: async () => { if (H.on(player, "prone")) removeStatus(player, "prone"); } }],
    [11, "Drunkard's Luck", "2 ki, when an attack misses: roll it again.", { rescue: { name: "Drunkard's Luck", text: "Roll it again for 2 ki?", pool: "ki", cost: 2, reroll: true, once: "turn" } }],
    [17, "Intoxicated Frenzy", "Flurry of Blows strikes up to three more foes.", { flurried: async (first) => { for (const foe of H.foes(5).filter((f) => f !== first).slice(0, 3)) await heroUnarmedStrike(foe, "Intoxicated Frenzy"); } }],
  ] },
  elements: { name: "Way of the Four Elements", source: "Player's Handbook", blurb: "Earth, water, fire and air, at the end of your fists.", features: [
    [3, "Disciple of the Elements", "Disciplines you fuel with ki. You know one, and more at 6th, 11th and 17th.", { choose: { key: "disciplines", label: "Disciplines", count: () => 2 + H.tier(6, 11, 17), options: {
      fangs: { name: "Fangs of the Fire Snake", text: "1 ki, free: your fists reach 10 ft and do 1d10 fire more this turn.", fx: { acts: [kiAct("Fire Snake", "🜂", 1, { cost: "free", once: "turn", run: async () => H.status(player, "firesnake", { name: "Fire Snake", rounds: 1, color: "#ff8a3c" }) })], reach: () => (H.fighting && H.on(player, "firesnake") ? 1 : 0), hit: { name: "Fire Snake", if: (b) => !b.ranged && H.on(player, "firesnake"), dice: [1, 10], type: "fire", once: "turn" } } },
      fist: { name: "Fist of Unbroken Air", text: "2 ki: 3d10 at 30 ft, Strength save; thrown back 20 ft and prone.", fx: { acts: [kiAct("Unbroken Air", "✊", 2, { target: "creature", range: 30, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "str", dice: [3, 10], type: "bludgeoning", push: 20, cond: "prone", rounds: null }) })] } },
      whip: { name: "Water Whip", text: "2 ki: 3d10 at 30 ft, Dexterity save; dragged 25 ft to you.", fx: { acts: [kiAct("Water Whip", "≋", 2, { target: "creature", range: 30, color: "#6ab8e8", run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "dex", dice: [3, 10], type: "bludgeoning", pull: 25, cond: "prone", rounds: null }) })] } },
      cinder: { name: "Sweeping Cinder Strike", text: "2 ki: Burning Hands.", fx: { costed: [["burning_hands", 2, 1]], ability: "wis" } },
      thunder: { name: "Fist of Four Thunders", text: "2 ki: Thunderwave.", fx: { costed: [["thunderwave", 2, 1]], ability: "wis" } },
      gale: { name: "Rush of the Gale Spirits", text: "2 ki: Gust of Wind.", fx: { costed: [["gust_of_wind", 2, 2]], ability: "wis" } },
      winter: { name: "Clench of the North Wind", text: "3 ki: Hold Person.", level: 6, fx: { costed: [["hold_person", 3, 2]], ability: "wis" } },
      gong: { name: "Gong of the Summit", text: "3 ki: Shatter.", level: 6, fx: { costed: [["shatter", 3, 2]], ability: "wis" } },
      phoenix: { name: "Flames of the Phoenix", text: "4 ki: Fireball.", level: 11, fx: { costed: [["fireball", 4, 3]], ability: "wis" } },
      mist: { name: "Mist Stance", text: "4 ki: Gaseous Form.", level: 11, fx: { costed: [["gaseous_form", 4, 3]], ability: "wis" } },
      ride: { name: "Ride the Wind", text: "4 ki: Fly.", level: 11, fx: { costed: [["fly", 4, 3]], ability: "wis" } },
      mountain: { name: "Eternal Mountain Defense", text: "5 ki: Stoneskin.", level: 17, fx: { costed: [["stoneskin", 5, 4]], ability: "wis" } },
      river: { name: "River of Hungry Flame", text: "5 ki: Wall of Fire.", level: 17, fx: { costed: [["wall_of_fire", 5, 4]], ability: "wis" } },
      breath: { name: "Breath of Winter", text: "6 ki: Cone of Cold.", level: 17, fx: { costed: [["cone_of_cold", 6, 5]], ability: "wis" } },
      wave: { name: "Wave of Rolling Earth", text: "6 ki: Wall of Stone.", level: 17, fx: { costed: [["wall_of_stone", 6, 5]], ability: "wis" } },
    } } }],
    [3, "Elemental Attunement", "Small tricks with fire, water, earth and air: Prestidigitation and Druidcraft.", { atWill: ["prestidigitation", "druidcraft"], ability: "wis" }],
    [6, "Extra Discipline", "Another discipline."], [11, "Greater Disciplines", "Another discipline, from a deeper list."], [17, "Master of Four Elements", "Another discipline, from the deepest list."],
  ] },
  kensei: { name: "Way of the Kensei", source: "Xanathar's Guide", blurb: "The sword is a brush. The fight is the painting.", features: [
    [3, "Path of the Kensei", "Trained with martial weapons, which count as your own. Attack unarmed or feint and you have +2 AC; bonus action: ranged hits do 1d4 more.", { weapons: ["martial"], acts: [{ label: "Agile Parry", icon: "◈", cost: "bonus", afterAttack: true, run: async () => H.status(player, "agile", { name: "Agile Parry", rounds: 1, tick: "start", mods: { acBonus: 2 } }) }], hit: { name: "Kensei's Shot", if: (b) => b.ranged && b.weapon, dice: [1, 4], once: "turn" } }],
    [6, "One with the Blade", "Your weapons are magical; 1 ki with a hit does a martial die more.", { arms: { name: "Deft Strike", text: "A martial die more.", pool: "ki", once: "turn", if: (b) => b.weapon, dice: () => [1, martialDie()] } }],
    [11, "Sharpen the Blade", "Bonus action, up to 3 ki: that much to hit and damage for the fight.", { acts: [kiAct("Sharpen the Blade", "⚔", 3, { cost: "bonus", if: () => (H.on(player, "sharpened") ? "Already keen." : ""), run: async () => H.status(player, "sharpened", { name: "Sharpened Blade", rounds: 10, mods: { weaponHit: { attackBonus: 3, dice: [3, 1], kinds: ["weapon"] } } }) })] }],
    [17, "Unerring Accuracy", "Once a turn, a weapon attack that misses is rolled again.", { rescue: { name: "Unerring Accuracy", auto: true, reroll: true, once: "turn", if: (b) => b.weapon } }],
  ] },
  longdeath: { name: "Way of the Long Death", source: "Sword Coast Guide", blurb: "You have studied dying, mostly in others.", features: [
    [3, "Touch of Death", "Dropping a foe within 5 ft gives you Wisdom modifier + level temporary HP.", { kill: async (foe) => { if (H.gap(foe) <= 5) H.temp(player, H.plus("wis") + H.lv); } }],
    [6, "Hour of Reaping", "Action: every foe within 30 ft makes a Wisdom save or is frightened of you.", { acts: [{ label: "Hour of Reaping", icon: "☠", target: "burst", radius: 30, ability: "wis", run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "frightened", tags: ["fear"] }) }] }],
    [11, "Mastery of Death", "1 ki: when you'd fall, you don't. You stay on 1 HP.", { survive: { name: "Mastery of Death", pool: "ki", hp: () => 1, color: "#7fd27a" } }],
    [17, "Touch of the Long Death", "Action, up to 10 ki: 2d10 necrotic each, Constitution save for half.", { acts: [{ label: "Long Death", icon: "☠", pool: "ki", target: "creature", range: 5, ability: "wis", run: async (ctx, { targets }) => { const n = 1 + Math.min(9, H.left("ki")); H.spend("ki", n - 1); await H.blast(ctx, targets, { save: "con", dice: [2 * n, 10], type: "necrotic" }); } }] }],
  ] },
  mercy: { name: "Way of Mercy", source: "Tasha's Cauldron", blurb: "The same hands that heal.", features: [
    [3, "Implements of Mercy", "Trained in Insight and Medicine.", { skills: ["insight", "medicine"] }],
    [3, "Hand of Healing", "Action, 1 ki: heal a martial die + Wisdom. Part of a Flurry, it's free.", { acts: [kiAct("Hand of Healing", "✚", 1, { target: "creature", affects: "ally", range: 5, color: "#b7f0d0", run: async (ctx, { targets }) => mercyHeal(targets[0]) })], flurried: async () => { const who = H.allies(5, true).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if (who && who.hp < who.maxHp) await mercyHeal(who); } }],
    [3, "Hand of Harm", "Once a turn, 1 ki with an unarmed hit: a martial die + Wisdom necrotic more.", { arms: { name: "Hand of Harm", text: "A martial die + WIS necrotic.", pool: "ki", once: "turn", if: (b) => b.unarmed || !b.weapon, dice: () => [1, martialDie()], flat: () => H.plus("wis"), type: "necrotic", after: async (ctx, t) => { if (H.lv >= 6 && t.hp > 0) addStatus(t, "poisoned", { source: player, castId: "feat:harm", rounds: 1 }); } } }],
    [6, "Physician's Touch", "Your healing hand also ends blindness, paralysis, poison or stunning; your harming one poisons."],
    [11, "Flurry of Healing and Harm", "In a Flurry, both hands are free.", { flurried: async (t) => { if (t?.hp > 0) await H.hurt(t, H.roll(1, martialDie()) + H.plus("wis"), "necrotic", "Hand of Harm"); } }],
    [17, "Hand of Ultimate Mercy", "Once a day, the dead rise under your hands: you, too, when you'd fall, with 4d10 + Wisdom HP.", { pools: { ultimate: [1, "long"] }, survive: { name: "Hand of Ultimate Mercy", pool: "ultimate", hp: () => H.roll(4, 10) + H.mod("wis") } }],
  ] },
  openhand: { name: "Way of the Open Hand", source: "Player's Handbook", blurb: "The master's art, without decoration.", features: [
    [3, "Open Hand Technique", "Flurry of Blows also knocks a foe down (Dexterity save) or throws it 15 ft (Strength save), or takes away its reactions.", { flurried: async (t) => { if (!t || t.hp <= 0) return; const how = await H.ask("Open Hand Technique", `What does it do to ${t.kind}?`, [{ value: "trip", label: "Knock it down" }, { value: "push", label: "Throw it back" }, { value: "daze", label: "Stop its reactions" }]); const ctx = H.ctx("Open Hand", "wis"); if (how === "trip") await H.blast(ctx, [t], { save: "dex", cond: "prone", rounds: null }); else if (how === "push") await H.blast(ctx, [t], { save: "str", push: 15 }); else if (how === "daze") H.status(t, "dazed_hand", { name: "Off balance", rounds: 1, mods: { noReactions: true } }); } }],
    [6, "Wholeness of Body", "Action, once a day: heal three times your level.", { pools: { wholeness: [1, "long"] }, acts: [{ label: "Wholeness of Body", icon: "✚", pool: "wholeness", run: async (ctx) => H.heal(player, 3 * H.lv, ctx.spell.name) }] }],
    [11, "Tranquility", "You begin each day under a Sanctuary: the first attack on you in a fight, the attacker thinks better of (Wisdom save).", { guard: { name: "Tranquility", auto: true, free: true, once: "fight", if: (i) => !foeSavingThrow(i.foe, "wis", spellSaveDcFor("wis"), "Tranquility").saved, run: (i) => { i.hit = false; } } }],
    [17, "Quivering Palm", "3 ki on an unarmed hit, and you hold its life in your hand. Action: end it. Constitution save, or it drops; 10d10 necrotic if it saves.", { arms: { name: "Quivering Palm", text: "Set the vibrations.", pool: "ki", cost: 3, if: (b) => !b.ranged && (b.unarmed || !b.weapon), after: async (ctx, t) => { if (t.hp > 0) H.status(t, "quivering", { name: "Quivering Palm", icon: "✋", rounds: null }); } }, acts: [{ label: "End the Vibrations", icon: "✋", ability: "wis", if: () => (H.foes().some((f) => H.on(f, "quivering")) ? "" : "No one carries them."), run: async (ctx) => { const t = H.foes().find((f) => H.on(f, "quivering")); H.unstatus(t, "quivering"); if (ctx.save(t, "con")) ctx.log(`${t.kind} holds together, for ${await H.hurt(t, H.roll(10, 10), "necrotic", "Quivering Palm")}.`); else { ctx.log(`${t.kind} simply stops.`); await H.hurt(t, t.hp, null, "Quivering Palm"); } await settleDyingFoes(); } }] }],
  ] },
  shadow: { name: "Way of Shadow", source: "Player's Handbook", blurb: "They never found out who.", features: [
    [3, "Shadow Arts", "2 ki each: Darkness, Darkvision, Pass without Trace or Silence. You know Minor Illusion.", { atWill: ["minor_illusion"], costed: [["darkness", 2, 2], ["darkvision", 2, 2], ["pass_without_trace", 2, 2], ["silence", 2, 2]], ability: "wis" }],
    [6, "Shadow Step", "Bonus action: from shadow to shadow, 60 ft, and advantage on your next melee attack.", { acts: [blinkAct("Shadow Step", 60, { once: "turn", color: "#5a4a7a", arrive: async () => { H.c.edge = "Shadow Step"; H.c.edgeTarget = null; } })] }],
    [11, "Cloak of Shadows", "Action: become invisible, until you strike.", { acts: [{ label: "Cloak of Shadows", icon: "◇", run: async () => addStatus(player, "invisible", { castId: "feat:cloak", rounds: 10, source: player, data: { breakOnAct: true } }) }] }],
    [17, "Opportunist", "Reaction: strike a foe that a friend has just hurt.", { foeStart: async (f) => { if (heroInReach(f) && f.ent.hp < f.ent.maxHp && H.allies().some((a) => entGapFeet(a, f.ent) <= 5) && H.react()) await H.strike(f.ent, "Opportunist"); } }],
  ] },
  sunsoul: { name: "Way of the Sun Soul", source: "Xanathar's Guide", blurb: "You burn, and it shows.", features: [
    [3, "Radiant Sun Bolt", "In place of an attack: a bolt of light at 30 ft, martial die + Dexterity radiant. 1 ki, bonus action, after attacking: two more.", { acts: [
      { label: "Sun Bolt", icon: "☀", cost: "attack", target: "creature", range: 30, color: "#ffe28a", run: async (ctx, { targets }) => heroUnarmedStrike(targets[0], "Sun Bolt", { ranged: true, type: "radiant", color: "#ffe28a" }) },
      kiAct("Twin Sun Bolts", "☀", 1, { cost: "bonus", afterAttack: true, target: "creature", range: 30, run: async (ctx, { targets }) => { for (let i = 0; i < 2; i += 1) if (targets[0].hp > 0) await heroUnarmedStrike(targets[0], "Sun Bolt", { ranged: true, type: "radiant", color: "#ffe28a" }); } })] }],
    [6, "Searing Arc Strike", "Bonus action, 2 ki, after attacking: Burning Hands.", { acts: [kiAct("Searing Arc", "🜂", 2, { cost: "bonus", afterAttack: true, target: "cone", area: { length: 15 }, color: "#ffb04a", run: async (ctx, { targets, tiles }) => { fxCone(tiles, "#ffb04a"); await H.blast(ctx, targets, { save: "dex", dice: [3, 6], type: "fire" }); } })] }],
    [11, "Searing Sunburst", "Action: a 20-ft burst within 150 ft, 2d6 radiant (Constitution save), and 2d6 more for each ki, up to 3.", { acts: [{ label: "Searing Sunburst", icon: "✺", target: "point", range: 150, area: { radius: 20 }, ability: "wis", color: "#ffe28a", run: async (ctx, { targets, point }) => { const n = Math.min(3, H.left("ki")); H.spend("ki", n); fxExplosion(point.tx * TILE + 20, point.ty * TILE + 20, TILE * 4, ctx.fx, { shake: 8 }); await H.blast(ctx, targets, { save: "con", dice: [2 + 2 * n, 6], type: "radiant", half: false }); } }] }],
    [17, "Sun Shield", "You shine: whoever hits you in melee takes 5 + Wisdom radiant.", { hurt: async (d, f, info) => { if (f && info.melee && f.ent.hp > 0) await H.hurt(f.ent, 5 + H.mod("wis"), "radiant", "Sun Shield"); } }],
  ] },
});

async function mercyHeal(who) {
  await H.heal(who, H.roll(1, martialDie()) + H.plus("wis"), "Hand of Healing");
  if (H.lv >= 6) for (const id of ["blinded", "deafened", "paralyzed", "poisoned", "stunned"]) if (H.on(who, id)) { removeStatus(who, id); break; }
}

// ------------------------------------------------------------------ Paladin

const oathAct = (label, icon, o) => ({ label, icon, pool: "cd", ability: "cha", color: "#ffe9a8", ...o });
const oathVow = (label, icon, text, mods, o = {}) => oathAct(label, icon, { text, run: async (ctx) => { H.status(player, `vow_${label}`, { name: label, icon, rounds: 10, mods: readValue(mods) }); ctx.log(text); }, ...o });
// A 20th-level form: one minute, once a day.
const apotheosis = (label, icon, text, mods, o = {}) => [20, label, text, { pools: { apotheosis: [1, "long"] }, acts: [{ label, icon, pool: "apotheosis", ability: "cha", run: async (ctx) => { H.status(player, "apotheosis", { name: label, icon, color: "#ffe9a8", rounds: 10, mods: readValue(mods) }); fxPillar(player.x, player.y, { color: "#ffe9a8", glow: "#ffffff" }, { width: 30, height: 170, life: 0.9 }); ctx.log(text); if (o.flies) player.flies = true; } }, ...(o.fx?.acts || [])], ...withoutActs(o.fx), fightEnd: () => { if (o.flies) player.flies = false; } }];
const withoutActs = (fx = {}) => Object.fromEntries(Object.entries(fx).filter(([key]) => key !== "acts"));
const exalted = () => H.fighting && H.on(player, "apotheosis");
const near = (ent) => H.gap(ent) <= paladinAura();

defineSubclasses("paladin", {
  ancients: { name: "Oath of the Ancients", source: "Player's Handbook", blurb: "Keep the light. Laugh in the dark.", spells: { 3: ["ensnaring_strike", "speak_with_animals"], 5: ["moonbeam", "misty_step"], 9: ["plant_growth", "protection_from_energy"], 13: ["ice_storm", "stoneskin"], 17: ["commune_with_nature", "tree_stride"] }, features: [
    [3, "Nature's Wrath", "Channel Divinity: vines seize a foe within 10 ft (Strength save each turn).", { acts: [oathAct("Nature's Wrath", "❦", { target: "creature", range: 10, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "str", cond: "restrained", rounds: 10, repeat: "end" }) })] }],
    [3, "Turn the Faithless", "Channel Divinity: fey and fiends within 30 ft make a Wisdom save or flee.", { acts: [oathAct("Turn the Faithless", "☥", { target: "burst", radius: 30, run: async (ctx, { targets }) => turnCreatures(ctx, targets, ["fey", "fiend"], "Turn the Faithless") })] }],
    [7, "Aura of Warding", "Damage from spells and energy is halved for you and friends near you.", { soak: ({ damage, blow }) => (!blow ? Math.floor(damage / 2) : 0), allyMods: (ent) => (near(ent) ? { resist: ["acid", "cold", "fire", "force", "lightning", "necrotic", "poison", "psychic", "radiant", "thunder"] } : null) }],
    [15, "Undying Sentinel", "Once a day, when you'd fall, you stay on 1 HP.", { pools: { undying: [1, "long"] }, survive: { name: "Undying Sentinel", pool: "undying", hp: () => 1 } }],
    apotheosis("Elder Champion", "❦", "A force of nature for a minute: 10 HP back every turn, and foes near you save badly against you.", {}, { fx: { turnStart: async () => { if (exalted() && player.hp < player.maxHp) await H.heal(player, 10, "Elder Champion"); }, foeSaveDis: (ent) => exalted() && H.gap(ent) <= 10 } }),
  ] },
  conquest: { name: "Oath of Conquest", source: "Xanathar's Guide", blurb: "Kneel.", spells: { 3: ["armor_of_agathys", "command"], 5: ["hold_person", "spiritual_weapon"], 9: ["bestow_curse", "fear"], 13: ["dominate_beast", "stoneskin"], 17: ["cloudkill", "dominate_person"] }, features: [
    [3, "Conquering Presence", "Channel Divinity: foes within 30 ft make a Wisdom save or are frightened for a minute.", { acts: [oathAct("Conquering Presence", "!", { target: "burst", radius: 30, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "frightened", rounds: 10, repeat: "end", tags: ["fear"] }) })] }],
    [3, "Guided Strike", "Channel Divinity: +10 to an attack that missed.", { rescue: { name: "Guided Strike", text: "Channel Divinity for +10?", pool: "cd", best: 10, bonus: () => 10 } }],
    [7, "Aura of Conquest", "Foes frightened of you near you can't move, and take half your level psychic each turn.", { foeStart: async (f) => { if (near(f.ent) && H.on(f.ent, "frightened")) { H.status(f.ent, "conquered", { name: "Rooted by fear", rounds: 1, mods: { speedZero: true } }); await H.hurt(f.ent, Math.floor(H.lv / 2), "psychic", "Aura of Conquest"); } } }],
    [15, "Scornful Rebuke", "Whoever hits you takes your Charisma modifier in psychic.", { hurt: async (d, f) => { if (f && f.ent.hp > 0) await H.hurt(f.ent, H.plus("cha"), "psychic", "Scornful Rebuke"); } }],
    apotheosis("Invincible Conqueror", "♛", "For a minute all damage is halved, you strike once more each turn, and critical hits come on a 19.", { resist: ["all"] }, { fx: { extraAttacks: () => (exalted() ? 1 : 0), critOn: () => (exalted() ? 19 : 20) } }),
  ] },
  crown: { name: "Oath of the Crown", source: "Sword Coast Guide", blurb: "The law, the realm, and the people in it.", spells: { 3: ["command", "compelled_duel"], 5: ["warding_bond", "zone_of_truth"], 9: ["aura_of_vitality", "spirit_guardians"], 13: ["banishment", "guardian_of_faith"], 17: ["circle_of_power", "geas"] }, features: [
    [3, "Champion Challenge", "Channel Divinity, bonus action: foes within 30 ft make a Wisdom save or must fight you and stay near you.", { acts: [oathAct("Champion Challenge", "⚑", { cost: "bonus", target: "burst", radius: 30, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", after: async (t) => H.status(t, "challenged", { name: "Challenged", rounds: 10, data: { taunt: player } }) }) })] }],
    [3, "Turn the Tide", "Channel Divinity, bonus action: friends (and you) at half HP or less regain 1d6 + Charisma.", { acts: [oathAct("Turn the Tide", "✚", { cost: "bonus", run: async (ctx) => { for (const ent of H.allies(30, true)) if (ent.hp <= ent.maxHp / 2) await H.heal(ent, H.roll(1, 6) + H.plus("cha"), ctx.spell.name); } })] }],
    [7, "Divine Allegiance", "Reaction: take a blow meant for a friend beside you.", { guardAlly: { name: "Divine Allegiance", text: "Take it in their place?", if: (i) => H.gap(i.victim) <= 5, run: (i) => { i.cut = 999; i.after = async (cut) => { await heroTakesSpellDamage(cut, "force", "Divine Allegiance"); }; } } }],
    [15, "Unyielding Spirit", "Advantage on saves against being paralyzed or stunned, and on Constitution saves at large.", { saveAdv: ["con"] }],
    apotheosis("Exalted Champion", "♛", "For an hour, ordinary blows are halved and you and your friends near you have advantage on Wisdom saves.", { resist: ["nonmagical"], saveAdv: ["wis"] }, { fx: { allyMods: (ent) => (exalted() && H.gap(ent) <= 30 ? { saveAdv: ["wis"] } : null) } }),
  ] },
  devotion: { name: "Oath of Devotion", source: "Player's Handbook", blurb: "The knight in the stories.", spells: { 3: ["protection_from_evil_and_good", "sanctuary"], 5: ["lesser_restoration", "zone_of_truth"], 9: ["beacon_of_hope", "dispel_magic"], 13: ["freedom_of_movement", "guardian_of_faith"], 17: ["commune", "flame_strike"] }, features: [
    [3, "Sacred Weapon", "Channel Divinity: for a minute your weapon shines, and adds your Charisma modifier to hit.", { acts: [oathAct("Sacred Weapon", "☀", { cost: "bonus", run: async () => H.status(player, "sacred", { name: "Sacred Weapon", icon: "☀", rounds: 10, mods: { attackBonus: H.plus("cha") } }) })] }],
    [3, "Turn the Unholy", "Channel Divinity: fiends and undead within 30 ft make a Wisdom save or flee.", { acts: [oathAct("Turn the Unholy", "☥", { target: "burst", radius: 30, run: async (ctx, { targets }) => turnCreatures(ctx, targets, ["fiend", "undead"], "Turn the Unholy") })] }],
    [7, "Aura of Devotion", "You and friends near you can't be charmed.", { condImmune: ["charmed"], allyMods: (ent) => (near(ent) ? { condImmune: ["charmed"] } : null) }],
    [15, "Purity of Spirit", "Aberrations, celestials, elementals, fey, fiends and undead have disadvantage attacking you.", { foeEdges: (e) => { if (e.target === player && ["aberration", "celestial", "elemental", "fey", "fiend", "undead"].includes(H.type(e.attacker))) e.dis.push("Purity of Spirit"); } }],
    apotheosis("Holy Nimbus", "☀", "Sunlight for a minute: foes starting their turn within 30 ft take 10 radiant, and you have advantage against the spells of fiends and undead.", { saveAdv: "all" }, { fx: { foeStart: async (f) => { if (exalted() && H.gap(f.ent) <= 30) await H.hurt(f.ent, 10, "radiant", "Holy Nimbus"); } } }),
  ] },
  glory: { name: "Oath of Glory", source: "Tasha's Cauldron", blurb: "They'll sing about this one.", spells: { 3: ["guiding_bolt", "heroism"], 5: ["enhance_ability", "magic_weapon"], 9: ["haste", "protection_from_energy"], 13: ["compulsion", "freedom_of_movement"], 17: ["commune", "flame_strike"] }, features: [
    [3, "Peerless Athlete", "Channel Divinity, bonus action: advantage on Athletics and Acrobatics, and 10 ft more on your moves.", { acts: [oathVow("Peerless Athlete", "»", "For ten minutes your body does whatever you ask of it.", { speedBonus: 10, saveAdv: ["str", "dex"] }, { cost: "bonus" })] }],
    [3, "Inspiring Smite", "Channel Divinity, after a smite: 2d8 + level temporary HP shared among your side.", { acts: [oathAct("Inspiring Smite", "✸", { cost: "bonus", afterAttack: true, run: async () => { const all = H.allies(30, true); const each = Math.ceil((H.roll(2, 8) + H.lv) / all.length); for (const ent of all) H.temp(ent, each); } })] }],
    [7, "Aura of Alacrity", "+10 ft of speed for you, and for friends near you.", { speed: 10, allyMods: (ent) => (near(ent) ? { speedBonus: 10 } : null) }],
    [15, "Glorious Defense", "Reaction: add your Charisma modifier to the AC of whoever's about to be hit; if it misses, strike the attacker.", { pools: { gloryD: [() => H.plus("cha"), "long"] }, guard: { name: "Glorious Defense", text: "Turn it aside?", pool: "gloryD", if: (i) => !i.crit && i.total - i.ac < H.plus("cha"), run: gloryRun }, guardAlly: { name: "Glorious Defense", text: "Turn it aside?", pool: "gloryD", if: (i) => !i.crit && H.gap(i.victim) <= 10 && i.total - i.ac < H.plus("cha"), run: gloryRun } }],
    apotheosis("Living Legend", "♛", "For a minute: once a turn a missed attack hits instead, and a failed save is rolled again.", {}, { fx: { rescue: { name: "Living Legend", auto: true, force: true, once: "turn", if: () => exalted() }, resave: { name: "Living Legend", once: "round", if: () => exalted() } } }),
  ] },
  oathbreaker: { name: "Oathbreaker", source: "Dungeon Master's Guide", blurb: "You swore. Then you stopped.", spells: { 3: ["hellish_rebuke", "inflict_wounds"], 5: ["crown_of_madness", "darkness"], 9: ["animate_dead", "bestow_curse"], 13: ["blight", "confusion"], 17: ["contagion", "dominate_person"] }, features: [
    [3, "Control Undead", "Channel Divinity: an undead within 30 ft makes a Wisdom save or stops fighting you.", { acts: [oathAct("Control Undead", "☠", { target: "creature", range: 30, run: async (ctx, { targets }) => { if (H.type(targets[0]) !== "undead") { H.give("cd"); ctx.log("That's no undead."); return; } await H.blast(ctx, targets, { save: "wis", cond: "charmed", rounds: 100 }); } })] }],
    [3, "Dreadful Aspect", "Channel Divinity: foes within 30 ft make a Wisdom save or are frightened for a minute.", { acts: [oathAct("Dreadful Aspect", "!", { target: "burst", radius: 30, color: "#8a5ab0", run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "frightened", rounds: 10, repeat: "end", tags: ["fear"] }) })] }],
    [7, "Aura of Hate", "Add your Charisma modifier to melee weapon damage.", { hit: { name: "Aura of Hate", if: (b) => !b.ranged && b.weapon, flat: () => H.plus("cha") } }],
    [15, "Supernatural Resistance", "Bludgeoning, piercing and slashing from ordinary weapons is halved.", { resist: ["nonmagical"] }],
    apotheosis("Dread Lord", "☠", "Gloom for a minute: frightened foes near you take 4d10 psychic each turn, and attacks against you falter.", { attackedDis: "Dread Lord" }, { fx: { foeStart: async (f) => { if (exalted() && H.gap(f.ent) <= 30 && H.on(f.ent, "frightened")) await H.hurt(f.ent, H.roll(4, 10), "psychic", "Dread Lord"); }, acts: [{ label: "Shadow Strike", icon: "⚔", cost: "bonus", ability: "cha", show: exalted, target: "creature", range: 30, run: async (ctx, { targets }) => { const r = ctx.attackRoll(targets[0], { melee: true }); if (r.hit) await H.hurt(targets[0], H.roll(3, 10) + H.mod("cha"), "necrotic", "Shadow Strike"); } }] } }),
  ] },
  redemption: { name: "Oath of Redemption", source: "Xanathar's Guide", blurb: "Everyone deserves a second chance. Some take convincing.", spells: { 3: ["sanctuary", "sleep"], 5: ["calm_emotions", "hold_person"], 9: ["counterspell", "hypnotic_pattern"], 13: ["otilukes_resilient_sphere", "stoneskin"], 17: ["hold_monster", "wall_of_force"] }, features: [
    [3, "Emissary of Peace", "Channel Divinity: +5 on Persuasion; and always, advantage on it.", { skillAdv: ["persuasion"], acts: [oathVow("Emissary of Peace", "✿", "Your words carry weight, and blades hesitate: +1 AC for the fight.", { acBonus: 1 }, { cost: "bonus" })] }],
    [3, "Rebuke the Violent", "Channel Divinity, reaction: a foe that hurts a friend within 30 ft takes the same damage (Wisdom save for half).", { guardAlly: { name: "Rebuke the Violent", text: "Turn its violence back on it?", pool: "cd", if: (i) => H.gap(i.foe) <= 30, run: (i) => { i.cut = 1; i.after = async (cut, rest) => { await H.blast(H.ctx("Rebuke the Violent", "cha"), [i.foe], { save: "wis", flat: (rest || 0) + 1, type: "radiant" }); }; } } }],
    [7, "Aura of the Guardian", "Reaction: take the damage a friend near you would take. Nothing reduces it.", { guardAlly: { name: "Aura of the Guardian", text: "Take it in their place?", if: (i) => near(i.victim), run: (i) => { i.cut = 999; i.after = async (cut) => { await heroTakesSpellDamage(cut, "force", "Aura of the Guardian"); }; } } }],
    [15, "Protective Spirit", "End your turn below half HP and you heal 1d6 + half your level.", { turnEnd: async () => { if (player.hp > 0 && player.hp < player.maxHp / 2) await H.heal(player, H.roll(1, 6) + Math.floor(H.lv / 2), "Protective Spirit"); } }],
    [20, "Emissary of Redemption", "All damage from others is halved, and half of what they do comes back to them as radiant, so long as you haven't struck them first.", { soak: ({ damage }) => Math.floor(damage / 2), hurt: async (d, f) => { if (f && f.ent.hp > 0 && f.ent.hp === f.ent.maxHp) await H.hurt(f.ent, Math.ceil(d / 2), "radiant", "Emissary of Redemption"); } }],
  ] },
  vengeance: { name: "Oath of Vengeance", source: "Player's Handbook", blurb: "Some things can't be forgiven, so don't.", spells: { 3: ["bane", "hunters_mark"], 5: ["hold_person", "misty_step"], 9: ["haste", "protection_from_energy"], 13: ["banishment", "dimension_door"], 17: ["hold_monster", "scrying"] }, features: [
    [3, "Abjure Enemy", "Channel Divinity: a foe within 60 ft makes a Wisdom save or is frightened and rooted.", { acts: [oathAct("Abjure Enemy", "✋", { target: "creature", range: 60, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "frightened", rounds: 10, tags: ["fear"], after: async (t) => H.status(t, "abjured", { name: "Rooted", rounds: 10, mods: { speedZero: true }, data: { endsOnDamage: true } }) }) })] }],
    [3, "Vow of Enmity", "Channel Divinity, bonus action: advantage on every attack against one foe for a minute.", { acts: [oathAct("Vow of Enmity", "☍", { cost: "bonus", target: "creature", range: 10, run: async (ctx, { targets }) => { H.status(targets[0], "enmity", { name: "Vow of Enmity", icon: "☍", color: "#e2553b", rounds: 10 }); ctx.log(`${targets[0].kind}. You, and no one else.`); } })], edges: (e) => { if (H.on(e.target, "enmity")) e.adv.push("Vow of Enmity"); } }],
    [7, "Relentless Avenger", "Your opportunity attacks let you follow: 10 ft more movement on every turn you hit.", { struck: async () => { if (H.once("avenger")) H.move(10); } }],
    [15, "Soul of Vengeance", "Reaction: strike the foe you've sworn against when it attacks.", { foeEnd: async (f) => { if (H.on(f.ent, "enmity") && heroInReach(f) && H.react()) await H.strike(f.ent, "Soul of Vengeance"); } }],
    apotheosis("Avenging Angel", "♆", "Wings for an hour, and an aura of menace: foes that come within 30 ft make a Wisdom save or are frightened.", {}, { flies: true, fx: { foeStart: async (f) => { if (exalted() && H.gap(f.ent) <= 30 && !f.ent.menaced) { f.ent.menaced = true; await H.blast(H.ctx("Avenging Angel", "cha"), [f.ent], { save: "wis", cond: "frightened", rounds: 10, tags: ["fear"], data: { endsOnDamage: true } }); } } } }),
  ] },
  watchers: { name: "Oath of the Watchers", source: "Tasha's Cauldron", blurb: "Someone has to look the other way: outward.", spells: { 3: ["alarm", "detect_magic"], 5: ["moonbeam", "see_invisibility"], 9: ["counterspell", "nondetection"], 13: ["aura_of_purity", "banishment"], 17: ["hold_monster", "scrying"] }, features: [
    [3, "Watcher's Will", "Channel Divinity: you and friends within 30 ft have advantage on Intelligence, Wisdom and Charisma saves for a minute.", { acts: [oathAct("Watcher's Will", "☉", { run: async () => { for (const ent of H.allies(30, true)) H.status(ent, "watchers", { name: "Watcher's Will", rounds: 10, mods: { saveAdv: ["int", "wis", "cha"] } }); } })] }],
    [3, "Abjure the Extraplanar", "Channel Divinity: aberrations, celestials, elementals, fey and fiends within 30 ft make a Wisdom save or flee.", { acts: [oathAct("Abjure the Extraplanar", "☥", { target: "burst", radius: 30, run: async (ctx, { targets }) => turnCreatures(ctx, targets, ["aberration", "celestial", "elemental", "fey", "fiend"], "Abjure the Extraplanar") })] }],
    [7, "Aura of the Sentinel", "Add your proficiency bonus to initiative.", { init: () => H.pb }],
    [15, "Vigilant Rebuke", "When you shake off a mental attack, 2d8 + Charisma force comes back at the nearest foe.", { d20After: (r, options, ability) => { if (options.save && r.success && ["int", "wis", "cha"].includes(ability) && H.fighting) { const foe = H.nearest(30); if (foe && H.react()) void H.hurt(foe, H.roll(2, 8) + H.mod("cha"), "force", "Vigilant Rebuke"); } } }],
    apotheosis("Mortal Bulwark", "◈", "For a minute you see everything as it is, and have advantage on attacks against things from other worlds; your hits can send them home.", {}, { fx: { edges: (e) => { if (exalted() && ["aberration", "celestial", "elemental", "fey", "fiend"].includes(H.type(e.target))) e.adv.push("Mortal Bulwark"); }, struck: async (b) => { if (exalted() && b.target.hp > 0 && ["aberration", "celestial", "elemental", "fey", "fiend"].includes(H.type(b.target))) await H.blast(H.ctx("Mortal Bulwark", "cha"), [b.target], { save: "cha", after: async (t) => { await H.hurt(t, t.hp, null, "Banished"); } }); } } }),
  ] },
});

async function gloryRun(i) {
  i.hit = false;
  const f = i.f;
  if (heroInReach(f)) await H.strike(f.ent, "Glorious Defense");
}
