"use strict";
// What the classes themselves needed before their subclasses could stand on it: Channel Divinity,
// Bardic Inspiration, fighting styles, stunning strikes, auras and the rest. And the artificer.

CLASSES.artificer = {
  name: "Artificer", hitDie: 8, primary: "int", caster: "int", slotTable: "half", saves: ["con", "int"], skillCount: 2,
  skills: ["arcana", "history", "investigation", "medicine", "nature", "perception", "sleight"], armor: ["light", "medium", "shield"], weapons: SIMPLE,
  kit: { weapon: "iron_mace", ranged: "light_crossbow", armor: "chain_shirt", shield: "wooden_shield", extra: ["healing_potion", "healing_potion"] },
  blurb: "Magic by way of tools and invention: turrets, elixirs, armor and iron companions.",
  abilities: [],
  features: [[1, "Spellcasting", "Intelligence magic, worked through tools. You prepare spells each day: Intelligence modifier + half your level."]],
};
PREPARED_CASTERS.add("artificer");
RITUAL_CASTERS.add("artificer");
CANTRIPS_KNOWN.artificer = [2, 2, 3];
CLASS_SPELL_FAVORITES.artificer = ["fire_bolt", "mending", "guidance", "cure_wounds", "faerie_fire", "grease", "sanctuary", "heat_metal", "web", "invisibility", "haste", "revivify", "fly", "stoneskin", "otilukes_resilient_sphere", "bigbys_hand", "animate_objects"];
for (const id of ("acid_splash fire_bolt guidance light mage_hand mending message poison_spray prestidigitation ray_of_frost resistance shocking_grasp spare_the_dying thorn_whip "
  + "alarm cure_wounds detect_magic disguise_self expeditious_retreat faerie_fire false_life feather_fall grease identify jump longstrider purify_food_and_drink sanctuary "
  + "aid alter_self arcane_lock blur continual_flame darkvision enhance_ability enlarge_reduce heat_metal invisibility lesser_restoration levitate magic_mouth magic_weapon protection_from_poison rope_trick see_invisibility spider_climb web "
  + "blink create_food_and_water dispel_magic elemental_weapon fly glyph_of_warding haste protection_from_energy revivify water_breathing water_walk "
  + "arcane_eye fabricate freedom_of_movement leomunds_secret_chest mordenkainens_faithful_hound mordenkainens_private_sanctum otilukes_resilient_sphere stone_shape stoneskin "
  + "animate_objects bigbys_hand creation greater_restoration wall_of_stone").split(" ")) if (SPELLS[id] && !SPELLS[id].classes.includes("artificer")) SPELLS[id].classes.push("artificer");

// Sorcerers get their scales from the Draconic Bloodline now, not from the class.
CLASSES.sorcerer.mageArmor = false;
CLASSES.sorcerer.features = CLASSES.sorcerer.features.filter(([, name]) => name !== "Draconic Hide");

// Everyone who can do it does it the same way.
const EVASION = {
  d20After: (result, options, ability) => { if (options.save && ability === "dex" && combatState) player.evade = { share: result.success ? 1 : 0.5, at: combatState.turnSerial }; },
  soak: ({ damage, blow }) => {
    const { evade } = player;
    if (!evade || evade.at !== combatState?.turnSerial) return 0;
    player.evade = null;
    void blow;
    return Math.floor(damage * evade.share);
  },
};

const FIGHTING_STYLES = {
  defense: { name: "Defense", text: "+1 AC while you wear armor.", fx: { acBonus: ({ armor }) => (armor ? 1 : 0) } },
  dueling: { name: "Dueling", text: "+2 damage with a one-handed melee weapon and no other weapon in hand.", fx: { hit: { name: "Dueling", if: (b) => !b.ranged && b.weapon && !b.weapon.twoHanded && getEquippedItem("shield")?.type !== "weapon", flat: 2 } } },
  archery: { name: "Archery", text: "+2 to hit with ranged weapons.", fx: { attackBonus: ({ style }) => (style === "ranged" ? 2 : 0) } },
  great: { name: "Great Weapon Fighting", text: "Low damage dice with two-handed weapons are rolled again; on the whole, a point or two more on every hit.", fx: { hit: { name: "Great Weapon", if: (b) => !b.ranged && (b.weapon?.twoHanded || b.weapon?.versatile), flat: () => H.roll(1, 2) } } },
  two: { name: "Two-Weapon Fighting", text: "Your off hand hits as hard as your main one.", fx: { hit: { name: "Two-Weapon", if: () => gearAttack?.offhand, flat: (b) => Math.max(0, abilityMod(b.ability)) } } },
  protection: { name: "Protection", text: "Reaction, with a shield: a foe attacking a friend beside you rolls again with disadvantage.", fx: { guardAlly: { name: "Protection", text: "Put your shield in the way?", if: (i) => getEquippedItem("shield")?.type === "shield" && H.gap(i.victim) <= 5, run: (i) => { i.reroll = true; } } } },
  blind: { name: "Blind Fighting", text: "You feel where foes beside you are: being blinded or fighting the unseen never costs you.", fx: { edges: (e) => { if (e.squares <= 2) e.dis = e.dis.filter((why) => !/blind|invisible|unseen/.test(why)); } } },
  interception: { name: "Interception", text: "Reaction: a hit on a friend beside you does 1d10 + proficiency less.", fx: { guardAlly: { name: "Interception", text: "Catch part of the blow?", if: (i) => H.gap(i.victim) <= 5, run: (i) => { i.cut = H.roll(1, 10) + H.pb; } } } },
};
const styleRow = (level) => [level, "Fighting Style", "A way of fighting you've made your own.", { choose: { key: "style", label: "Fighting Style", count: 1, options: FIGHTING_STYLES } }];

const inspirationDie = () => [6, 8, 10, 12][H.tier(5, 10, 15)];
const destroyUnder = () => [0, 100, 200, 450, 700, 1100][H.tier(5, 8, 11, 14, 17)];

// Anything that turns: fear until hurt, or destruction for the weakest.
async function turnCreatures(ctx, targets, kinds, word) {
  let any = false;
  for (const foe of targets) {
    if (!kinds.includes(creatureType(foe))) continue;
    any = true;
    if (ctx.save(foe, "wis", { tags: ["fear"] })) {
      ctx.log(`${foe.kind} stands its ground.`);
      continue;
    }
    if (kinds.includes("undead") && (foe.xpReward || 0) <= destroyUnder() && destroyUnder()) {
      fxPillar(foe.x, foe.y, { color: "#ffe9a8", glow: "#ffffff" }, { width: 20, height: 130, life: 0.5 });
      await hurtCreature(foe, foe.hp, null, { label: word, quiet: true });
      ctx.log(`${foe.kind} is destroyed.`);
    } else addStatus(foe, "frightened", { source: player, castId: "feat:turned", rounds: 10, name: "Turned", data: { endsOnDamage: true } });
    await combatWait(0.2);
  }
  if (!any) ctx.log("No one here answers to that.");
  await settleDyingFoes();
}

Object.assign(CLASS_EXTRAS, {
  barbarian: [
    [2, "Danger Sense", "Advantage on Dexterity saving throws.", { saveAdv: ["dex"] }],
    [5, "Fast Movement", "+10 ft of speed out of heavy armor.", { speed: () => (getEquippedItem("armor")?.armorType === "heavy" ? 0 : 10) }],
    [7, "Feral Instinct", "Advantage on initiative.", { d20: (r) => { if (r.label === "Initiative") r.adv.push("Feral Instinct"); } }],
    [9, "Brutal Critical", "Critical hits in melee roll one more weapon die (two at 13th, three at 17th).", { hit: { name: "Brutal Critical", if: (b) => b.crit && !b.ranged, raw: true, dice: (b) => [1 + H.tier(13, 17), weaponDice(b.weapon)[1]] } }],
    [11, "Relentless Rage", "Raging and about to fall: a Constitution save (DC 10, and 5 more each time) keeps you at 1 HP.", { survive: { name: "Relentless Rage", hp: () => 1, color: "#e2553b", if: () => { if (!H.c?.raging) return false; H.c.relentDc = (H.c.relentDc ?? 5) + 5; return heroSavingThrow("con", H.c.relentDc, "Relentless Rage").success; } } }],
  ],
  bard: [
    [1, "Bardic Inspiration", "Bonus action: a friend within 60 ft adds a d6 to their next attack (d8 at 5th, d10 at 10th, d12 at 15th). As many times as your Charisma modifier per long rest; per short rest from 5th.", {
      pools: { insp: [() => H.plus("cha"), () => (H.lv >= 5 ? "short" : "long")] },
      acts: [{ label: "Bardic Inspiration", icon: "♫", cost: "bonus", pool: "insp", target: "creature", affects: "ally", range: 60, color: "#ffd36b", if: () => (H.allies(60).length ? "" : "No friend within 60 ft."),
        run: async (ctx, { targets }) => { const who = targets[0]; if (!who || who === player) { H.give("insp"); return; } H.status(who, "inspired", { name: "Inspired", icon: "♫", color: "#ffd36b", rounds: 10, mods: { attackDice: [1, inspirationDie()] }, data: { oneAttack: true } }); await featMoment("inspired", who, ctx); ctx.log(`You strike up a few bars, and ${H.name(who)} stands taller.`); } }],
    }],
    [2, "Song of Rest", "Short rests give back 1d6 more hit points (d8 at 9th, d10 at 13th, d12 at 17th).", { rested: (kind) => { if (kind === "short" && player.hp < player.maxHp) H.heal(player, H.roll(1, [6, 8, 10, 12][H.tier(9, 13, 17)]), "Song of Rest"); } }],
  ],
  cleric: [
    [2, "Channel Divinity: Turn Undead", "Action: every undead within 30 ft makes a Wisdom save or flees from you until hurt. From 5th level the weakest are simply destroyed. Once per short rest, twice at 6th, three times at 18th.", {
      pools: { cd: [() => 1 + H.tier(6, 18), "short"] },
      acts: [{ label: "Turn Undead", icon: "☥", pool: "cd", target: "burst", radius: 30, color: "#ffe9a8", if: () => (H.foes(30).some((f) => H.type(f) === "undead") ? "" : "No undead within 30 ft."), run: async (ctx, { targets }) => turnCreatures(ctx, targets, ["undead"], "Turn Undead") }],
    }],
    [10, "Divine Intervention", "Action, once per long rest: call on your god. A percentile roll at or under your level (always, at 20th) and it answers: you're made whole and every foe takes 8d8 radiant.", {
      pools: { plea: [1, "long"] },
      acts: [{ label: "Divine Intervention", icon: "☀", pool: "plea", run: async (ctx) => { const roll = H.roll(1, 100); if (H.lv < 20 && roll > H.lv) { ctx.log(`You pray (${roll}, needing ${H.lv} or less). Silence.`); return; } ctx.log("Your god answers."); fxFlash("#fff2b0", 0.5); await H.heal(player, player.maxHp, "Divine Intervention"); await H.blast(ctx, H.foes(), { dice: [8, 8], type: "radiant" }); } }],
    }],
  ],
  fighter: [
    styleRow(1),
    [9, "Indomitable", "A saving throw you fail is rolled again. Once per long rest (twice at 13th, three times at 17th).", { pools: { indomitable: [() => 1 + H.tier(13, 17), "long"] }, resave: { name: "Indomitable", pool: "indomitable" } }],
  ],
  monk: [
    [2, "Unarmored Movement", "+10 ft of speed without armor or shield, growing to +30.", { speed: () => (getEquippedItem("armor") || getEquippedItem("shield")?.type === "shield" ? 0 : 10 + 5 * H.tier(6, 10, 14, 18)) }],
    [2, "Patient Defense, Step of the Wind", "1 ki, bonus action: Dodge; or Dash and Disengage together.", { acts: [
      { label: "Patient Defense", icon: "◈", cost: "bonus", pool: "ki", if: () => (H.c?.dodging ? "Already dodging." : ""), run: async (ctx) => { H.c.dodging = true; H.ring("#b7d9f2"); ctx.log("You settle, watching everything: attacks against you have disadvantage."); } },
      { label: "Step of the Wind", icon: "»", cost: "bonus", pool: "ki", run: async (ctx) => { H.cutThrough(); H.move(player.speed); H.ring("#d8f0ff"); ctx.log(`You're gone like a breeze: ${player.speed} ft more, and no one gets a parting blow.`); } }] }],
    [3, "Deflect Missiles", "Reaction: a ranged weapon hit does 1d10 + Dexterity + level less.", { guard: { name: "Deflect Missiles", auto: true, if: (i) => i.ranged, run: (i) => { i.cut = H.roll(1, 10) + H.mod("dex") + H.lv; } } }],
    [5, "Stunning Strike", "Ready it, then hit: 1 ki, and a Constitution save or they're stunned until the end of your next turn.", { arms: { name: "Stunning Strike", text: "1 ki on your next melee hit: CON save or stunned.", pool: "ki", if: (b) => !b.ranged, ability: "wis", color: "#f2d06b", after: async (ctx, target) => { if (target.hp > 0) await H.blast(ctx, [target], { save: "con", cond: "stunned", rounds: 1 }); } } }],
    [7, "Evasion", "Dexterity saves for half damage: none on a success, half on a failure.", EVASION],
    [7, "Stillness of Mind", "Charm and fear slide off you at the start of your turn.", { turnStart: async () => { for (const id of ["charmed", "frightened"]) if (H.on(player, id)) removeStatus(player, id); } }],
    [10, "Purity of Body", "Immune to poison.", { immune: ["poison"], condImmune: ["poisoned"] }],
    [14, "Diamond Soul", "Proficient in every saving throw, and 1 ki rolls a failed one again.", { saves: ["str", "dex", "con", "int", "wis", "cha"], resave: { name: "Diamond Soul", pool: "ki" } }],
    [18, "Empty Body", "Action, 4 ki: invisible, and resistant to everything but force, for a minute.", { acts: [{ label: "Empty Body", icon: "◇", pool: "ki", n: 4, run: async (ctx) => { addStatus(player, "invisible", { castId: "feat:empty", rounds: 10, source: player, mods: { resist: ["acid", "bludgeoning", "cold", "fire", "lightning", "necrotic", "piercing", "poison", "psychic", "radiant", "slashing", "thunder"] } }); ctx.log("You empty yourself out, and there's nothing there to hit."); } }] }],
  ],
  paladin: [
    styleRow(2),
    [3, "Channel Divinity", "Your oath gives you ways to use it. Once per short rest.", { pools: { cd: [1, "short"] } }],
    [6, "Aura of Protection", "You and friends within 10 ft (30 at 18th) add your Charisma modifier to saving throws.", { saveBonus: () => Math.max(1, H.mod("cha")), allyMods: (ent) => (H.gap(ent) <= paladinAura() ? { saveBonus: H.plus("cha") } : null) }],
    [10, "Aura of Courage", "You can't be frightened, nor can friends close to you.", { condImmune: ["frightened"], allyMods: (ent) => (H.gap(ent) <= paladinAura() ? { condImmune: ["frightened"] } : null) }],
    [11, "Improved Divine Smite", "Every melee weapon hit does 1d8 more radiant damage.", { hit: { name: "Improved Smite", if: (b) => !b.ranged && b.weapon, dice: [1, 8], type: "radiant" } }],
  ],
  ranger: [
    styleRow(2),
    [1, "Favored Foe", "Once a turn, a hit marks your quarry for 1d4 more damage (d6 at 6th, d8 at 14th). As many hits as your proficiency bonus per long rest.", { pools: { favored: [() => H.pb, "long"] }, arms: { name: "Favored Foe", text: "Your next hit does extra damage to your quarry.", pool: "favored", once: "turn", dice: () => [1, [4, 6, 8][H.tier(6, 14)]] } }],
    [20, "Foe Slayer", "Once a turn, add your Wisdom modifier to a hit.", { hit: { name: "Foe Slayer", once: "turn", flat: () => H.plus("wis") } }],
  ],
  rogue: [
    [5, "Uncanny Dodge", "Reaction, taken for you: an attack that hits you does half damage.", { guard: { name: "Uncanny Dodge", auto: true, run: (i) => { i.cut = "half"; } } }],
    [7, "Evasion", "Dexterity saves for half damage: none on a success, half on a failure.", EVASION],
    [11, "Reliable Talent", "Checks with skills you're trained in never roll lower than 10.", { d20: (r) => { if (r.options.skill && skillProficiencyRank(r.options.skill)) r.min = Math.max(r.min, 10); } }],
    [15, "Slippery Mind", "Proficient in Wisdom saving throws.", { saves: ["wis"] }],
    [18, "Elusive", "No attack against you has advantage.", { foeEdges: (e) => { if (e.target === player && canAct(player)) e.adv.length = 0; } }],
    [20, "Stroke of Luck", "Once per short rest, turn a miss into a hit.", { pools: { stroke: [1, "short"] }, rescue: { name: "Stroke of Luck", text: "Make it a hit?", pool: "stroke", force: true } }],
  ],
  sorcerer: [
    [20, "Sorcerous Restoration", "A short rest gives back 4 sorcery points.", { rested: (kind) => { if (kind === "short") H.give("sorcery", 4); } }],
  ],
  artificer: [
    [1, "Magical Tinkering", "Bits of glowing, humming, whispering clutter: advantage on Investigation, and light when you want it.", { skillAdv: ["investigation"], darkvision: true }],
    [2, "Infuse Item", "Inventions you keep running (one at 2nd, two at 6th, three at 10th, four at 14th).", { choose: { key: "infuse", label: "Infusions", count: () => 1 + H.tier(6, 10, 14), options: {
      weapon: { name: "Enhanced Weapon", text: "+1 to hit and damage with weapons, +2 from 10th level.", fx: { attackBonus: () => 1 + H.tier(10), hit: { name: "Enhanced Weapon", flat: () => 1 + H.tier(10) } } },
      defense: { name: "Enhanced Defense", text: "+1 AC, +2 from 10th level.", fx: { acBonus: () => 1 + H.tier(10) } },
      repulsion: { name: "Repulsion Shield", text: "Reaction, 4 a day: shove a foe that hits you in melee 15 ft away.", fx: { pools: { repulse: [4, "long"] }, guard: { name: "Repulsion", text: "Shove it 15 ft off once the blow lands?", pool: "repulse", if: (i) => !i.ranged, run: (i) => { i.cut = 1; i.after = () => pushCreature(i.foe, 15, entTile(player)); } } } },
      homunculus: { name: "Homunculus Servant", text: "A small brass thing flies beside you in fights and spits force.", fx: { fightStart: async () => { await H.pet(H.ctx("Homunculus Servant"), { name: "Homunculus", hp: 1 + H.mod("int") + H.lv, ac: 13, damage: [1, 4, H.pb], type: "force", ranged: 30, speed: 30, flies: true, look: "familiar", creature: "construct" }); } } },
      resistant: { name: "Resistant Armor", text: "Resistance to fire and cold.", level: 6, fx: { resist: ["fire", "cold"] } },
      winged: { name: "Winged Boots", text: "+15 ft of speed, over anything.", level: 6, fx: { speed: 15 } },
    } } }],
    [7, "Flash of Genius", "Reaction, taken for you: add your Intelligence modifier to a saving throw you'd fail. Intelligence modifier times per long rest.", { pools: { genius: [() => H.plus("int"), "long"] }, resave: { name: "Flash of Genius", pool: "genius", add: () => H.plus("int") } }],
    [20, "Soul of Artifice", "+1 to saving throws for each thing you're attuned to, and once per long rest you refuse to fall.", { pools: { soul: [1, "long"] }, saveBonus: () => gearOf().attuned.length, survive: { name: "Soul of Artifice", pool: "soul", hp: () => 1 } }],
  ],
});

function paladinAura() {
  return H.lv >= 18 ? 30 : 10;
}

for (const [id, rows] of Object.entries(CLASS_EXTRAS)) CLASSES[id].features.push(...rows.map(([level, name, text]) => [level, name, text]));
