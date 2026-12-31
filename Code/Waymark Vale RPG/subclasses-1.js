"use strict";
// Subclasses of the artificer, barbarian, bard and cleric. See subclasses.js for how a feature is built.

const ragingOnly = () => (H.raging ? "" : "Only while raging.");
const cantBeIn = (feet, word = "foe") => () => (H.foes(feet).length ? "" : `No ${word} within ${feet} ft.`);

// A teleport you can take on your turn.
function blinkAct(label, feet, o = {}) {
  return {
    label, icon: "✧", cost: "bonus", target: "tile", range: feet, color: "#9ad8ff", text: `Vanish, and step out of nowhere up to ${readValue(feet)} ft away.`, ...o,
    run: async (ctx, { point }) => { const from = entTile(player); if (await ctx.teleport(player, point)) { ctx.log(`${label}: you're somewhere else.`); await o.arrive?.(ctx, from); } },
  };
}

// Companions that fight at your side: called up at the start of a fight, or again as an action.
function petFeature(name, def, o = {}) {
  const call = async () => { if (!H.petNow(name)) await H.pet(H.ctx(name), { name, ...def() }); };
  return {
    fightStart: o.summoned ? undefined : call,
    pools: o.pools,
    acts: [{ label: `Call ${name}`, icon: "❖", cost: o.cost || "action", pool: o.pool, if: () => (H.petNow(name) ? "Already at your side." : ""), text: o.text || `Bring your ${name.toLowerCase()} back into the fight.`, run: async (ctx) => { await call(); ctx.log(`Your ${name.toLowerCase()} answers.`); } }, ...(o.acts || [])],
    guardAlly: o.guardAlly, guard: o.guard, hit: o.hit, extraAttack: o.extraAttack, kill: o.kill, turnStart: o.turnStart,
  };
}

// Has one of your companions strike, with your bonus action.
function petStrikeAct(name, label = `Command ${name}`, o = {}) {
  return { label, icon: "⚔", cost: "bonus", target: "creature", range: 120, text: `Your ${name.toLowerCase()} moves in and attacks the foe you point at.`, if: () => (H.petNow(name) ? "" : "It isn't here."), ...o,
    run: async (ctx, { targets }) => { const f = H.petNow(name); const t = targets[0] && foeFighter(targets[0]); if (!f || !t) return; if (fighterGap(f, t) > (f.ent.reach || 1) && !f.ent.ranged) { const spot = approachSquare(f, t, 60); if (spot) await walkPath(f, pathTo(pathField(f, 60), spot.tx, spot.ty)); } if (fighterGap(f, t) <= (f.ent.reach || 1) || f.ent.ranged) await allyAttack(f, t); } };
}

defineSubclasses("artificer", {
  alchemist: { name: "Alchemist", source: "Tasha's Cauldron", blurb: "Elixirs, acids and cures, brewed on the march.", spells: { 3: ["healing_word", "ray_of_sickness"], 5: ["flaming_sphere", "melfs_acid_arrow"], 9: ["gaseous_form", "mass_healing_word"], 13: ["blight", "death_ward"], 17: ["cloudkill", "raise_dead"] }, features: [
    [3, "Experimental Elixir", "Each long rest you find elixirs in your flasks (one, two at 6th, three at 15th); spend a slot for one more. What's in them is anyone's guess: healing, speed, toughness, boldness, flight or change.", {
      pools: { elixir: [() => 1 + H.tier(6, 15), "long"] },
      acts: [
        { label: "Drink Elixir", icon: "⚗", pool: "elixir", run: async (ctx) => drinkElixir(ctx) },
        { label: "Brew Elixir", icon: "⚗", pool: "slot", text: "Spend your lowest slot on an elixir of your choice.", run: async (ctx) => drinkElixir(ctx, await H.ask("Brew Elixir", "Which one?", Object.entries(ELIXIRS).map(([value, e]) => ({ value, label: e.name })))) },
      ] }],
    [5, "Alchemical Savant", "Add your Intelligence modifier to one roll of any spell that heals or does acid, fire, necrotic or poison damage.", { spellRoll: (ctx, dice, o) => { if (o.heal || ["acid", "fire", "necrotic", "poison"].includes(o.type)) o.flat += H.plus("int"); } }],
    [9, "Restorative Reagents", "Elixirs also give 2d6 + Intelligence temporary HP, and you can cast Lesser Restoration for free.", { daily: ["lesser_restoration"] }],
    [15, "Chemical Mastery", "Resistance to acid and poison, immunity to being poisoned; Greater Restoration and Heal once per long rest each.", { resist: ["acid", "poison"], condImmune: ["poisoned"], daily: ["greater_restoration", "heal"] }],
  ] },
  armorer: { name: "Armorer", source: "Tasha's Cauldron", blurb: "Your armor is a second body, and it hits back.", spells: { 3: ["magic_missile", "thunderwave"], 5: ["mirror_image", "shatter"], 9: ["hypnotic_pattern", "lightning_bolt"], 13: ["fire_shield", "greater_invisibility"], 17: ["passwall", "wall_of_force"] }, features: [
    [3, "Arcane Armor", "Trained in heavy armor, and its weight and strength needs don't trouble you. Pick the model you wear.", { armor: ["heavy"], choose: { key: "model", label: "Armor Model", options: {
      guardian: { name: "Guardian", text: "Thunder gauntlets (1d8 thunder); whoever they hit has disadvantage attacking anyone but you. Bonus action: a field of temporary HP equal to your level.", fx: { pools: { field: [() => H.pb, "long"] }, weaponNow: () => ({ id: "thunder_gauntlets", name: "Thunder Gauntlets", damage: [1, 8, 0], dmg: "thunder", ability: "int", bonus: H.tier(15) }), struck: async (b) => { if (b.weapon?.id === "thunder_gauntlets" && b.target.hp > 0) H.status(b.target, "gauntleted", { name: "Marked by thunder", icon: "⚡", rounds: 1, tick: "sourceStart", data: { taunt: player } }); }, foeEdges: (e) => { if (e.target !== player && H.on(e.attacker, "gauntleted")) e.dis.push("Thunder Gauntlets"); }, acts: [{ label: "Defensive Field", icon: "◈", cost: "bonus", pool: "field", run: async () => H.temp(player, H.lv) }] } },
      infiltrator: { name: "Infiltrator", text: "A lightning launcher (1d6 lightning, 90 ft, once a turn 1d6 more), +5 ft of speed and advantage on Stealth.", fx: { speed: 5, skillAdv: ["stealth"], acts: [{ label: "Lightning Launcher", icon: "⚡", cost: "attack", target: "creature", range: 90, color: "#9fb8ff", text: "1d6 lightning, and 1d6 more on the first hit each turn.", run: async (ctx, { targets }) => heroUnarmedStrike(targets[0], "Lightning Launcher", { ability: "int", ranged: true, dice: [H.once("launcher") ? 2 : 1, 6], type: "lightning", color: "#9fb8ff" }) }] } },
    } } }],
    [5, "Extra Attack", "Attack twice with the Attack action.", { extraAttack: true }],
    [9, "Armor Modifications", "Your armor takes two more infusions: +1 AC, and +1 to hit with what's built into it.", { acBonus: 1, attackBonus: ({ weapon }) => (weapon?.natural ? 1 : 0) }],
    [15, "Perfected Armor", "Guardian: reaction to drag a foe within 30 ft to you. Infiltrator: those your launcher hits glow, and have disadvantage against you.", { foeStart: async (f) => { if (H.pick("model")[0] === "guardian" && H.gap(f.ent) <= 30 && H.gap(f.ent) > 5 && !H.big(f.ent) && H.react()) { const ctx = H.ctx("Perfected Armor"); if (!ctx.save(f.ent, "str")) await pushCreature(f.ent, 30, entTile(player), { pull: true }); } }, struck: async (b) => { if (b.label === "Lightning Launcher" && b.target.hp > 0) H.status(b.target, "aglow", { name: "Aglow", rounds: 1, tick: "sourceStart", mods: { attackDis: "glowing", attackedAdv: "glowing" } }); } }],
  ] },
  artillerist: { name: "Artillerist", source: "Tasha's Cauldron", blurb: "A walking gun of your own design, and an arcane focus that kicks.", spells: { 3: ["shield", "thunderwave"], 5: ["scorching_ray", "shatter"], 9: ["fireball", "wind_wall"], 13: ["ice_storm", "wall_of_fire"], 17: ["cone_of_cold", "wall_of_force"] }, features: [
    [3, "Eldritch Cannon", "Action: build a turret (once a day free, then a slot). It acts right after you: flames (2d8 fire), force ballista (2d8, and a shove), or a protector's pulse (1d8 + Intelligence temporary HP). One more d8 from 9th.", {
      pools: { cannon: [1, "long"] },
      acts: [{ label: "Eldritch Cannon", icon: "✹", if: () => (featLeft("cannon") || featLeft("slot") ? (cannonCount() >= (H.lv >= 15 ? 2 : 1) ? "It's already set up." : "") : "No slots left."), run: async (ctx) => buildCannon(ctx) }],
    }],
    [5, "Arcane Firearm", "Your damage spells do 1d8 more.", { spellRoll: (ctx, dice, o) => { if (!o.heal && o.type && !ctx.firearm) { ctx.firearm = true; o.extra = [...(o.extra || []), { count: 1, sides: 8, label: "Arcane Firearm", color: "#7a4a2a" }]; } } }],
    [9, "Explosive Cannon", "Cannons do a die more; bonus action: blow one up for 3d8 force, Dexterity save for half.", { acts: [{ label: "Detonate Cannon", icon: "✺", cost: "bonus", if: () => (cannonCount() ? "" : "No cannon out."), run: async (ctx) => { const f = allyFighters().find((x) => x.ent.cannon); if (!f) return; const caught = H.around(f.ent, 20, "foes"); fxExplosion(f.ent.x, f.ent.y, TILE * 3, ctx.fx, { shake: 10 }); await dismissSummon(f.ent, null); await H.blast(ctx, caught, { save: "dex", dice: [3, 8], type: "force" }); } }] }],
    [15, "Fortified Position", "Two cannons at once, and you have half cover (+2 AC) beside one.", { mods: () => (allyFighters().some((f) => f.ent.cannon && H.gap(f.ent) <= 10) ? { acBonus: 2 } : null), allyMods: (ent) => (allyFighters().some((f) => f.ent.cannon && f.ent !== ent && entGapFeet(f.ent, ent) <= 10) ? { acBonus: 2 } : null) }],
  ] },
  battlesmith: { name: "Battle Smith", source: "Tasha's Cauldron", blurb: "A steel defender guards you while you work the front line.", spells: { 3: ["heroism", "shield"], 5: ["branding_smite", "warding_bond"], 9: ["aura_of_vitality", "conjure_barrage"], 13: ["aura_of_purity", "fire_shield"], 17: ["banishing_smite", "mass_cure_wounds"] }, features: [
    [3, "Battle Ready", "Trained with martial weapons, and Intelligence guides your magic ones.", { weapons: ["martial"], attackBonus: ({ weapon, style }) => (weapon && !weapon.natural ? Math.max(0, H.mod("int") - H.mod(weaponAttackAbility(weapon, style))) : 0), hit: { name: "Battle Ready", if: (b) => b.weapon && !b.weapon.natural, flat: (b) => Math.max(0, H.mod("int") - H.mod(b.ability)) } }],
    [3, "Steel Defender", "A construct that fights beside you and spoils attacks on your friends.", petFeature("Steel Defender", () => ({ hp: 2 + H.mod("int") + 5 * H.lv, ac: 15, attackBonus: H.pb + H.mod("int"), damage: [1, 8, H.pb], type: "force", speed: 40, look: "construct", creature: "construct", immune: ["poison"] }), { guardAlly: { name: "Deflect Attack", text: "Your defender gets in the way: roll again with disadvantage?", if: (i) => { const d = H.petNow("Steel Defender"); return d && d.ent !== i.victim && entGapFeet(d.ent, i.victim) <= 5; }, free: true, once: "round", run: (i) => { i.reroll = true; } }, guard: { name: "Deflect Attack", text: "Your defender gets in the way: roll again with disadvantage?", if: () => { const d = H.petNow("Steel Defender"); return d && H.gap(d.ent) <= 5; }, free: true, once: "round", run: (i) => { i.reroll = true; } }, acts: [petStrikeAct("Steel Defender")] })],
    [5, "Extra Attack", "Attack twice with the Attack action.", { extraAttack: true }],
    [9, "Arcane Jolt", "Once a turn, a hit does 2d6 more force, or heals you or a friend for as much (4d6 at 15th).", { pools: { jolt: [() => H.plus("int"), "long"] }, hit: { name: "Arcane Jolt", pool: "jolt", once: "turn", ask: "Loose a jolt with this hit?", options: [{ value: "hurt", label: "Harm" }, { value: "heal", label: "Heal" }], type: "force", dice: (b) => (b.choice === "heal" ? null : [2 + 2 * H.tier(15), 6]), after: async (ctx, t, b) => { if (b.choice === "heal") await H.heal(H.allies(30, true).sort((a, c) => a.hp / a.maxHp - c.hp / c.maxHp)[0], H.roll(2 + 2 * H.tier(15), 6), "Arcane Jolt"); } } }],
    [15, "Improved Defender", "Your defender has +2 AC and burns whoever it foils for 1d4 + Intelligence force.", { fightStart: async () => { const d = H.petNow("Steel Defender"); if (d) d.ent.ac += 2; } }],
  ] },
});

const ELIXIRS = {
  healing: { name: "Healing", run: async () => H.heal(player, H.roll(2, 4) + H.mod("int"), "Elixir") },
  swift: { name: "Swiftness", run: async () => { H.status(player, "elixir_swift", { name: "Swiftness", rounds: 100, mods: { speedBonus: 10 } }); H.move(10); } },
  tough: { name: "Resilience", run: async () => H.status(player, "elixir_tough", { name: "Resilience", rounds: 100, mods: { acBonus: 1 } }) },
  bold: { name: "Boldness", run: async () => H.status(player, "elixir_bold", { name: "Boldness", rounds: 10, mods: { attackDice: [1, 4], saveDice: [1, 4] } }) },
  flight: { name: "Flight", run: async () => { player.flies = true; H.status(player, "elixir_flight", { name: "Flight", rounds: 100, onEnd: () => { player.flies = false; } }); } },
  change: { name: "Transformation", run: async () => H.status(player, "elixir_change", { name: "Transformed", rounds: 100, mods: { resist: ["slashing"], speedBonus: 5 } }) },
};
async function drinkElixir(ctx, id) {
  const key = ELIXIRS[id] ? id : Object.keys(ELIXIRS)[H.roll(1, 6) - 1];
  ctx.log(`You down the flask: ${ELIXIRS[key].name}.`);
  fxPuffs(player.x, player.y - 20, "#b7f08a", 10, 12, 18);
  await ELIXIRS[key].run();
  if (H.lv >= 9) H.temp(player, H.roll(2, 6) + H.mod("int"));
}

function cannonCount() {
  return combatState ? allyFighters().filter((f) => f.ent.cannon && f.ent.hp > 0).length : 0;
}
async function buildCannon(ctx) {
  if (H.left("cannon")) H.spend("cannon"); else H.spend("slot");
  const kind = await H.ask("Eldritch Cannon", "What does it do?", [{ value: "flame", label: "Flamethrower" }, { value: "ballista", label: "Force Ballista" }, { value: "protector", label: "Protector" }]) || "ballista";
  const n = 2 + H.tier(9);
  ctx.castId = `cannon${Math.random()}`;
  const f = await summonAlly({
    name: "Eldritch Cannon", hp: 5 * H.lv, ac: 18, speed: 0, look: "construct", creature: "construct", immune: ["poison", "psychic"], attackBonus: ctx.attackBonus, damage: [n, 8, 0], type: "force", ranged: 120,
    onHit: async (target) => pushCreature(target, 5, entTile(player)),
    act: kind === "ballista" ? null : async (self) => {
      if (kind === "protector") {
        const n1 = H.roll(1, 8) + H.mod("int");
        fxShockwave(self.ent.x, self.ent.y, "#9ac0f0", TILE * 2);
        for (const ent of [player, ...allyFighters().map((x) => x.ent)]) if (entGapFeet(self.ent, ent) <= 10) H.temp(ent, n1);
      } else {
        const caught = H.around(self.ent, 15, "foes");
        if (caught.length) { fxExplosion(self.ent.x, self.ent.y, TILE * 2, { color: "#ff7a2f", glow: "#ffd08a" }, { shake: 4 }); await H.blast(H.ctx("Flamethrower", "int", "#ff7a2f"), caught, { save: "dex", dice: [n, 8], type: "fire" }); }
      }
    },
  }, freeTilesNear(entTile(player), 2)[1], ctx);
  if (f) f.ent.cannon = true;
  ctx.log("Your cannon unfolds and takes aim.");
}

// ------------------------------------------------------------------ Barbarian

const STORM_AURAS = {
  desert: { name: "Desert", text: "Bonus action (and when you rage): foes within 10 ft take fire damage. Resistance to fire.", type: "fire" },
  sea: { name: "Sea", text: "Bonus action (and when you rage): lightning strikes a foe within 10 ft, Dexterity save for half. Resistance to lightning.", type: "lightning" },
  tundra: { name: "Tundra", text: "Bonus action (and when you rage): you and friends within 10 ft gain temporary HP. Resistance to cold.", type: "cold" },
};
async function stormAura() {
  const kind = H.pick("storm")[0];
  const n = 2 + H.tier(5, 10, 15, 20);
  const ctx = H.ctx("Storm Aura", "con", { desert: "#ff9a4a", sea: "#9fb8ff", tundra: "#bfe8ff" }[kind]);
  fxShockwave(player.x, player.y, ctx.fx.color, TILE * 2.4);
  if (kind === "desert") await H.blast(ctx, H.foes(10), { flat: n, type: "fire" });
  else if (kind === "sea") { const foe = H.nearest(10); if (foe) await H.blast(ctx, [foe], { save: "dex", dice: [1 + H.tier(10, 15, 20), 6], type: "lightning" }); }
  else for (const ent of H.allies(10, true)) H.temp(ent, n);
}

const TOTEM = (which) => ({
  bear: { name: "Bear", text: { a: "While raging, everything but psychic damage is halved.", b: "Twice the carrying strength; advantage on Strength checks.", c: "Raging, foes beside you have disadvantage attacking anyone else." }[which] },
  eagle: { name: "Eagle", text: { a: "While raging, Dash as a bonus action.", b: "Sight for miles: advantage on Perception.", c: "Raging, you fly." }[which] },
  elk: { name: "Elk", text: { a: "While raging, +15 ft of speed.", b: "Tireless on the road: +5 ft of speed.", c: "Bonus action, raging: bowl over a foe beside you (Strength save), 1d12 + Strength." }[which] },
  tiger: { name: "Tiger", text: { a: "While raging, you leap: +10 ft of movement on every turn.", b: "Trained in two more of the hunter's skills: Stealth and Athletics.", c: "Raging, a bonus-action attack after closing in." }[which] },
  wolf: { name: "Wolf", text: { a: "While raging, friends near you have advantage on their attacks.", b: "A tracker's nose: advantage on Survival.", c: "Bonus action, raging, after a hit: knock the foe prone." }[which] },
});
const TOTEM_A = TOTEM("a");
TOTEM_A.bear.fx = { soak: ({ damage, type }) => (H.raging && type !== "psychic" && !["bludgeoning", "piercing", "slashing"].includes(type) ? Math.floor(damage / 2) : 0) };
TOTEM_A.eagle.fx = { acts: [{ label: "Eagle's Dash", icon: "»", cost: "bonus", if: ragingOnly, run: async (ctx) => { H.move(player.speed); ctx.log("You swoop across the field."); } }] };
TOTEM_A.elk.fx = { mods: (c) => (c.raging ? { speedBonus: 15 } : null) };
TOTEM_A.tiger.fx = { mods: (c) => (c.raging ? { speedBonus: 10 } : null) };
TOTEM_A.wolf.fx = { allyMods: (ent) => (H.raging && H.gap(ent) <= 10 ? { attackAdv: "Wolf Totem" } : null) };
const TOTEM_B = TOTEM("b");
TOTEM_B.bear.fx = { checkAdv: ["str"] };
TOTEM_B.eagle.fx = { skillAdv: ["perception"], darkvision: true };
TOTEM_B.elk.fx = { speed: 5 };
TOTEM_B.tiger.fx = { skills: ["stealth", "athletics"] };
TOTEM_B.wolf.fx = { skillAdv: ["survival"] };
const TOTEM_C = TOTEM("c");
TOTEM_C.bear.fx = { foeEdges: (e) => { if (H.raging && e.target !== player && H.gap(e.attacker) <= 5) e.dis.push("Bear Totem"); } };
TOTEM_C.eagle.fx = { raged: async () => { player.flies = true; }, fightEnd: () => { player.flies = false; } };
TOTEM_C.elk.fx = { acts: [{ label: "Elk's Charge", icon: "⇉", cost: "bonus", target: "creature", range: 5, if: ragingOnly, ability: "str", run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "str", dice: [1, 12], flat: H.mod("str"), type: "bludgeoning", half: false, cond: "prone", rounds: null }) }] };
TOTEM_C.tiger.fx = { acts: [{ label: "Tiger's Pounce", icon: "⚔", cost: "bonus", once: "turn", if: ragingOnly, run: async () => H.strike(H.nearest(10), "Pounce") }] };
TOTEM_C.wolf.fx = { acts: [{ label: "Wolf's Takedown", icon: "⤓", cost: "bonus", afterAttack: true, if: ragingOnly, run: async (ctx) => { const foe = H.c.lastHit; if (foe?.hp > 0 && !H.big(foe)) { addStatus(foe, "prone", { source: player }); ctx.log(`${foe.kind} goes down.`); } } }] };

// Eight ways a barbarian's rage can bend the world.
const RAGE_SURGES = [
  ["Shadowy tendrils lash round you", async (ctx) => { const near = H.foes(30); await H.blast(ctx, near, { save: "con", dice: [1, 12], type: "necrotic", half: false }); H.temp(player, H.roll(1, 12)); }],
  ["You can step through the air", async () => { H.c.wildBlink = true; }],
  ["A flumph-like spirit drifts out and bursts", async (ctx) => { const foe = H.nearest(30); if (foe) await H.blast(ctx, H.around(foe, 5, "foes").concat(foe), { save: "dex", dice: [1, 6], type: "force" }); }],
  ["Magic settles into your weapon", async () => H.status(player, "wild_weapon", { name: "Wild weapon", rounds: 100, mods: { weaponHit: { dice: [1, 6], type: "force", kinds: ["weapon"] } } })],
  ["Anyone who hits you is struck by force", async () => H.status(player, "wild_thorns", { name: "Wild retribution", rounds: 100, mods: { retaliate: { dice: [1, 6], type: "force" } } })],
  ["Protective lights wheel about you", async () => { H.status(player, "wild_lights", { name: "Protective lights", rounds: 100, mods: { acBonus: 1 } }); for (const ent of H.allies(10)) H.status(ent, "wild_lights", { name: "Protective lights", rounds: 100, mods: { acBonus: 1 } }); }],
  ["Flowers and vines spring up: the ground turns to a tangle", async () => { addZone({ castId: "feat:vines", name: "Wild growth", tiles: sphereTiles(entTile(player), 15), difficult: true, style: "vines", color: "#7ab04a", rounds: 10 }); }],
  ["A bolt of light bursts from your chest", async (ctx) => { const foe = H.nearest(30); if (foe) await H.blast(ctx, [foe], { save: "con", dice: [1, 6], type: "radiant", half: false, cond: "blinded" }); }],
];
async function rageSurge() {
  const ctx = H.ctx("Wild Surge", "con", "#d68cff");
  let at = H.roll(1, 8) - 1;
  if (H.lv >= 14) {
    const other = H.roll(1, 8) - 1;
    at = ((await H.ask("Controlled Surge", "Two currents. Which one?", [{ value: at + 1, label: RAGE_SURGES[at][0] }, { value: other + 1, label: RAGE_SURGES[other][0] }])) || at + 1) - 1;
  }
  fxSwirl(player.x, player.y, ctx.fx);
  fxFloat("Wild Surge!", "#d68cff", player.x, player.y - 76, 20);
  ctx.log(`Wild Surge: ${RAGE_SURGES[at][0]}.`);
  await RAGE_SURGES[at][1](ctx);
}

const BEAST_FORMS = {
  bite: { name: "Bite", damage: [1, 8, 0], dmg: "piercing" },
  claws: { name: "Claws", damage: [1, 6, 0], dmg: "slashing" },
  tail: { name: "Tail", damage: [1, 8, 0], dmg: "piercing", reach: true },
};

defineSubclasses("barbarian", {
  ancestral: { name: "Ancestral Guardian", source: "Xanathar's Guide", blurb: "Your forebears fight at your shoulder.", features: [
    [3, "Ancestral Protectors", "Raging, the first foe you hit each turn is dogged by spirits: it comes for you, and has disadvantage against anyone else.", { struck: async (b) => { if (H.raging && b.target.hp > 0 && H.once("ancestors")) H.status(b.target, "ancestors", { name: "Dogged by spirits", icon: "☽", color: "#9ad8ff", rounds: 1, tick: "sourceStart", data: { taunt: player } }); }, foeEdges: (e) => { if (e.target !== player && H.on(e.attacker, "ancestors")) e.dis.push("Ancestral Protectors"); } }],
    [6, "Spirit Shield", "Raging, reaction: a friend within 30 ft takes 2d6 less from a hit (3d6 at 10th, 4d6 at 14th).", { guardAlly: { name: "Spirit Shield", text: "Send the ancestors to turn some of it aside?", if: (i) => H.raging && H.gap(i.victim) <= 30, run: (i) => { i.cut = H.roll(2 + H.tier(10, 14), 6); if (H.lv >= 14) i.after = async (cut) => { await H.hurt(i.foe, cut, "force", "Vengeful Ancestors"); }; } } }],
    [10, "Consult the Spirits", "Once per long rest each: Augury and Clairvoyance.", { daily: ["augury", "clairvoyance"], ability: "wis" }],
    [14, "Vengeful Ancestors", "What Spirit Shield turns aside, the attacker takes as force."],
  ] },
  battlerager: { name: "Battlerager", source: "Sword Coast Guide", blurb: "Spiked armor and no sense of self-preservation.", features: [
    [3, "Battlerager Armor", "Raging, bonus action: slam a foe with your spikes for 1d4 + Strength piercing.", { acts: [{ label: "Spiked Armor", icon: "✹", cost: "bonus", target: "creature", range: 5, if: ragingOnly, run: async (ctx, { targets }) => heroUnarmedStrike(targets[0], "Spiked Armor", { ability: "str", dice: [1, 4], type: "piercing" }) }] }],
    [6, "Reckless Abandon", "Attack recklessly while raging and gain temporary HP equal to your Constitution modifier.", { turnEnd: async (c) => { if (c.raging && c.reckless) H.temp(player, H.plus("con")); } }],
    [10, "Battlerager Charge", "Raging, Dash as a bonus action.", { acts: [{ label: "Charge", icon: "»", cost: "bonus", if: ragingOnly, run: async () => H.move(player.speed) }] }],
    [14, "Spiked Retribution", "Raging, anyone who hits you from beside you takes 3 piercing.", { hurt: async (d, f, info) => { if (H.raging && f && info.melee) await H.hurt(f.ent, 3, "piercing", "Spiked Retribution"); } }],
  ] },
  beast: { name: "Path of the Beast", source: "Tasha's Cauldron", blurb: "Rage brings out fangs, claws or a lashing tail.", features: [
    [3, "Form of the Beast", "When you rage, choose: a bite (1d8, and it heals you while you're below half), claws (1d6, with an extra attack) or a tail (1d8 with 10 ft of reach, and a reaction that parries).", {
      raged: async (c) => { c.beastForm = await H.ask("Form of the Beast", "What does the rage bring out of you?", [{ value: "bite", label: "Fangs" }, { value: "claws", label: "Claws" }, { value: "tail", label: "Tail" }]) || "claws"; H.say(`Your body twists: ${BEAST_FORMS[c.beastForm].name.toLowerCase()}!`); updateCombatPanel(); },
      weaponNow: () => { const c = H.c; return c?.raging && c.beastForm ? { id: `beast_${c.beastForm}`, ability: "str", bonus: 0, ...BEAST_FORMS[c.beastForm] } : null; },
      extraAttacks: () => (H.raging && H.c.beastForm === "claws" ? 1 : 0),
      struck: async (b) => { if (b.weapon?.id === "beast_bite" && player.hp < player.maxHp / 2 && H.once("bite")) await H.heal(player, H.pb, "Bite"); },
      guard: { name: "Lashing Tail", text: "Bat it aside with 1d8 more AC?", if: (i) => H.c.beastForm === "tail" && H.raging && !i.crit && i.total - i.ac < 8, run: (i) => { const up = H.roll(1, 8); i.hit = i.total >= i.ac + up; } },
    }],
    [6, "Bestial Soul", "Your natural weapons count as magical, you climb and leap like an animal: advantage on Athletics.", { skillAdv: ["athletics"], speed: 5 }],
    [10, "Infectious Fury", "When your natural weapons hit, a Wisdom save or your curse does 2d12 psychic.", { pools: { fury: [() => H.pb, "long"] }, arms: { name: "Infectious Fury", text: "WIS save or 2d12 psychic.", pool: "fury", ability: "con", if: (b) => b.weapon?.natural, after: async (ctx, t) => { if (t.hp > 0) await H.blast(ctx, [t], { save: "wis", dice: [2, 12], type: "psychic", half: false }); } } }],
    [14, "Call the Hunt", "When you rage, friends within 30 ft are caught up in it: you gain 5 temporary HP for each, and they do 1d6 more on their hits.", { raged: async () => { const friends = H.allies(30); if (friends.length) H.temp(player, 5 * friends.length); for (const ent of friends) H.status(ent, "hunt", { name: "The hunt", rounds: 10, mods: { attackDice: [1, 6] } }); } }],
  ] },
  berserker: { name: "Berserker", source: "Player's Handbook", blurb: "Rage without limits, and the price that comes with it.", features: [
    [3, "Frenzy", "Raging, a melee attack as a bonus action every turn after the first. It costs you a level of exhaustion when the fight is over.", { acts: [{ label: "Frenzied Strike", icon: "⚔", cost: "bonus", target: "creature", range: () => heroReach() * GRID_FEET, if: ragingOnly, run: async (ctx, { targets }) => { H.c.frenzied = true; await H.strike(targets[0], "Frenzy"); } }], fightEnd: (fight) => { if (fight.frenzied) { player.exhaustion = Math.min(5, (player.exhaustion || 0) + 1); logEvent("Frenzy", "The rage drains out of you, and takes something with it: one level of exhaustion."); } } }],
    [6, "Mindless Rage", "You can't be charmed or frightened while raging.", { mods: (c) => (c.raging ? { condImmune: ["charmed", "frightened"] } : null), raged: async () => { for (const id of ["charmed", "frightened"]) removeStatus(player, id); } }],
    [10, "Intimidating Presence", "Action: a foe within 30 ft makes a Wisdom save or is frightened of you.", { acts: [{ label: "Intimidating Presence", icon: "!", target: "creature", range: 30, ability: "cha", run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "frightened", rounds: 2, tags: ["fear"] }) }] }],
    [14, "Retaliation", "Reaction: hit back at a foe beside you that hurts you.", { hurt: async (d, f) => { if (f && heroInReach(f) && H.react()) await H.strike(f.ent, "Retaliation"); } }],
  ] },
  giant: { name: "Path of the Giant", source: "Bigby's Glory of the Giants", blurb: "Rage swells you to a giant's size, with a giant's elements.", features: [
    [3, "Giant's Havoc", "Raging, you grow: 5 ft more reach, and your rage bonus counts with thrown weapons too.", { reach: () => (H.raging ? 1 + H.tier(14) : 0), hit: { name: "Giant's Havoc", if: (b) => H.raging && b.ranged && b.weapon?.thrown, flat: () => 2 + H.tier(9) } }],
    [3, "Giant's Power", "You know Druidcraft and Thaumaturgy.", { atWill: ["druidcraft", "thaumaturgy"], ability: "wis" }],
    [6, "Elemental Cleaver", "When you rage, your weapon takes on an element: 1d6 more damage (2d6 at 14th).", { raged: async (c) => { c.cleaver = await H.ask("Elemental Cleaver", "What burns in your weapon?", ["acid", "cold", "fire", "lightning", "thunder"].map((t) => ({ value: t, label: capitalize(t) }))) || "fire"; }, hit: { name: "Elemental Cleaver", if: (b) => H.raging && b.weapon && H.c.cleaver, dice: () => [1 + H.tier(14), 6], type: () => H.c.cleaver } }],
    [10, "Mighty Impel", "Raging, bonus action: hurl a creature beside you 30 ft (Strength save), 1d6 for the landing and prone.", { acts: [{ label: "Mighty Impel", icon: "⇉", cost: "bonus", target: "creature", range: () => heroReach() * 5, ability: "str", if: ragingOnly, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "str", half: false, dice: [1, 6], type: "bludgeoning", push: 30, cond: "prone", rounds: null }) }] }],
    [14, "Demiurgic Colossus", "Bigger still: 10 ft more reach, and your cleaver bites twice as deep."],
  ] },
  storm: { name: "Storm Herald", source: "Xanathar's Guide", blurb: "A storm rides out with your rage.", features: [
    [3, "Storm Aura", "Choose what weather lives in you.", { choose: { key: "storm", label: "Storm", options: STORM_AURAS }, raged: stormAura, acts: [{ label: "Storm Aura", icon: "≋", cost: "bonus", if: ragingOnly, run: stormAura }] }],
    [6, "Storm Soul", "Resistance to your storm's element.", { resist: () => [STORM_AURAS[H.pick("storm")[0]].type] }],
    [10, "Shielding Storm", "Friends within 10 ft share that resistance while you rage.", { allyMods: (ent) => (H.raging && H.gap(ent) <= 10 ? { resist: [STORM_AURAS[H.pick("storm")[0]].type] } : null) }],
    [14, "Raging Storm", "Desert: whoever hits you burns. Sea: your hits can knock prone. Tundra: ice holds a foe where it stands each turn.", {
      hurt: async (d, f) => { if (H.raging && f && H.pick("storm")[0] === "desert" && H.gap(f.ent) <= 10 && H.react()) await H.blast(H.ctx("Raging Storm", "con", "#ff9a4a"), [f.ent], { save: "dex", flat: Math.floor(H.lv / 2), type: "fire", half: false }); },
      struck: async (b) => { if (H.raging && H.pick("storm")[0] === "sea" && b.target.hp > 0 && H.once("sea")) await H.blast(H.ctx("Raging Storm", "con", "#9fb8ff"), [b.target], { save: "str", cond: "prone", rounds: null }); },
      turnStart: async (c) => { const foe = H.nearest(10); if (c.raging && foe && H.pick("storm")[0] === "tundra") await H.blast(H.ctx("Raging Storm", "con", "#bfe8ff"), [foe], { save: "str", cond: "restrained", rounds: 1 }); },
    }],
  ] },
  totem: { name: "Totem Warrior", source: "Player's Handbook", blurb: "A spirit animal lends you its nature.", features: [
    [3, "Spirit Seeker", "Speak with Animals and Beast Sense, whenever you've time for them.", { atWill: ["speak_with_animals", "beast_sense"], ability: "wis" }],
    [3, "Totem Spirit", "Choose the animal whose strength you borrow in a rage.", { choose: { key: "totem3", label: "Totem Spirit", options: TOTEM_A } }],
    [6, "Aspect of the Beast", "Choose the animal whose gifts you keep all day.", { choose: { key: "totem6", label: "Aspect", options: TOTEM_B } }],
    [10, "Spirit Walker", "Commune with Nature once per long rest.", { daily: ["commune_with_nature"], ability: "wis" }],
    [14, "Totemic Attunement", "Choose the animal whose power you wield outright.", { choose: { key: "totem14", label: "Attunement", options: TOTEM_C } }],
  ] },
  wildmagic: { name: "Wild Magic", source: "Tasha's Cauldron", blurb: "Your rage tears holes in the world, and things come through.", features: [
    [3, "Magic Awareness", "Sense magic nearby, a few times a day.", { atWill: ["detect_magic"], ability: "con" }],
    [3, "Wild Surge", "Every rage rolls on a table of eight: life-stealing tendrils, walking through air, spirits that burst, a charged weapon, retribution, guarding lights, tangled ground or blinding light.", { raged: rageSurge, acts: [{ ...blinkAct("Wild Step", 30), show: () => H.c?.wildBlink, if: ragingOnly }] }],
    [6, "Bolstering Magic", "Action: you or a friend add 1d3 to attacks for a fight, or your lowest spent slot returns.", { pools: { bolster: [() => H.pb, "long"] }, acts: [{ label: "Bolstering Magic", icon: "✚", pool: "bolster", target: "creature", affects: "ally", range: 5, run: async (ctx, { targets }) => H.status(targets[0], "bolstered", { name: "Bolstered", rounds: 100, mods: { attackDice: [1, 3] } }) }] }],
    [10, "Unstable Backlash", "Hurt while raging, your surge rolls again (reaction).", { hurt: async () => { if (H.raging && H.react()) await rageSurge(); } }],
    [14, "Controlled Surge", "Roll twice on the table and take the one you like."],
  ] },
  worldtree: { name: "World Tree", source: "2024 Player's Handbook", blurb: "Your rage taps the tree that holds up every world.", features: [
    [3, "Vitality of the Tree", "When you rage, temporary HP equal to your level; and each turn, a friend within 10 ft gets some.", { raged: async () => H.temp(player, H.lv), turnStart: async (c) => { const friend = H.allies(10).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if (c.raging && friend) H.temp(friend, H.roll(2 + H.tier(9, 16), 6)); } }],
    [6, "Branches of the Tree", "Raging, reaction, taken for you: a foe starting its turn within 30 ft is snatched to your side and held (Strength save).", { foeStart: async (f) => { if (H.raging && H.gap(f.ent) <= 30 && H.gap(f.ent) > 5 && H.react()) await H.blast(H.ctx("Branches of the Tree", "str", "#7ab04a"), [f.ent], { save: "str", pull: 30, cond: "restrained", rounds: 1 }); } }],
    [10, "Battering Roots", "10 ft more reach on your turn, and your hits push or topple.", { reach: () => (H.c?.turn === "player" && !naturalWeapon() ? 1 : 0), arms: { name: "Battering Roots", text: "Topple them (CON save).", once: "turn", ability: "str", after: async (ctx, t) => { if (t.hp > 0) await H.blast(ctx, [t], { save: "con", push: 5, cond: "prone", rounds: null }); } } }],
    [14, "Travel Along the Tree", "Raging, bonus action: teleport up to 60 ft.", { acts: [blinkAct("Tree Walk", 60, { if: ragingOnly, color: "#7ab04a" })] }],
  ] },
  zealot: { name: "Zealot", source: "Xanathar's Guide", blurb: "Some god wants you angry.", features: [
    [3, "Divine Fury", "Raging, the first hit each turn does 1d6 + half your level more.", { choose: { key: "fury", label: "Divine Fury", options: { radiant: { name: "Radiant", text: "Holy light." }, necrotic: { name: "Necrotic", text: "Grave cold." } } }, hit: { name: "Divine Fury", once: "turn", if: (b) => H.raging && b.weapon, dice: [1, 6], flat: () => Math.floor(H.lv / 2), type: () => H.pick("fury")[0] } }],
    [3, "Warrior of the Gods", "If you do fall, you're sent back in far better shape than most.", { afterLoss: () => { player.hp = Math.max(player.hp, Math.floor(player.maxHp * 0.75)); } }],
    [6, "Fanatical Focus", "Once a rage, a failed saving throw is rolled again.", { resave: { name: "Fanatical Focus", once: "fight", if: () => H.raging } }],
    [10, "Zealous Presence", "Bonus action, once per long rest: you and friends within 60 ft have advantage on attacks and saves until your next turn.", { pools: { presence: [1, "long"] }, acts: [{ label: "Zealous Presence", icon: "☀", cost: "bonus", pool: "presence", run: async (ctx) => { for (const ent of H.allies(60, true)) H.status(ent, "zealous", { name: "Zealous", rounds: 1, tick: "sourceStart", mods: { attackAdv: "Zealous Presence", saveAdv: "all" } }); ctx.log("Your battle cry shakes the air."); } }] }],
    [14, "Rage Beyond Death", "While you rage, falling doesn't stop you: up to three times a fight you keep going on 1 HP.", { survive: { name: "Rage Beyond Death", hp: () => 1, if: () => { const c = H.c; if (!c?.raging || (c.beyond || 0) >= 3) return false; c.beyond = (c.beyond || 0) + 1; return true; } } }],
  ] },
});

// ------------------------------------------------------------------ Bard

const insp = () => inspirationDie();
// Flourishes and strikes that burn an inspiration die with a hit.
const inspArm = (name, text, o) => ({ name, text, pool: "insp", dice: () => [1, insp()], ...o });

defineSubclasses("bard", {
  creation: { name: "College of Creation", source: "Tasha's Cauldron", blurb: "Your songs echo the one that made the world.", features: [
    [3, "Mote of Potential", "Your inspiration leaves a note hanging in the air: a friend you inspire also gains a die's worth of temporary HP, and a burst of thunder catches a foe by them.", { inspired: async (who, ctx) => { H.temp(who, H.roll(1, insp()) + H.mod("cha")); const foe = H.around(who, 5, "foes")[0]; if (foe) await H.blast(ctx, [foe], { save: "con", dice: [1, insp()], type: "thunder" }); } }],
    [3, "Performance of Creation", "Sing something into being: advantage on checks of the hand (Sleight of Hand, Investigation).", { skillAdv: ["sleight", "investigation"] }],
    [6, "Animating Performance", "Action, once per long rest (or a slot): a dancing item fights for you.", petFeature("Dancing Item", () => ({ hp: 10 + 5 * H.lv, ac: 16, attackBonus: spellAttackBonusFor("cha"), damage: [1, 10, H.pb], type: "force", speed: 30, look: "construct", creature: "construct" }), { summoned: true, pool: "dancing", pools: { dancing: [1, "long"] }, acts: [petStrikeAct("Dancing Item")] })],
    [14, "Creative Crescendo", "Three dancing items, not one.", { acts: [{ label: "Crescendo", icon: "♬", pool: "insp", if: () => (H.petNow("Dancing Item") ? (H.petNow("Second Item") ? "They're all dancing." : "") : "Start one dancing first."), text: "Two more items join the dance.", run: async (ctx) => { for (const name of ["Second Item", "Third Item"]) await H.pet(ctx, { name, hp: 5 * H.lv, ac: 16, damage: [1, 10, H.pb], type: "force", look: "construct", creature: "construct" }); } }] }],
  ] },
  dance: { name: "College of Dance", source: "2024 Player's Handbook", blurb: "Never where the blade falls.", features: [
    [3, "Dazzling Footwork", "Without armor or shield, AC is 10 + Dexterity + Charisma; unarmed strikes use Dexterity and your inspiration die; and inspiring someone lets you strike as well. Advantage on Performance.", { skillAdv: ["performance"], ac: (shield) => (shield ? 0 : 10 + H.mod("dex") + H.mod("cha")), inspired: async () => { const foe = H.nearest(5); if (foe) await heroUnarmedStrike(foe, "Dance Strike", { ability: "dex", dice: [1, insp()], type: "bludgeoning" }); }, acts: [{ label: "Agile Strike", icon: "✊", cost: "bonus", pool: "insp", target: "creature", range: 5, run: async (ctx, { targets }) => heroUnarmedStrike(targets[0], "Agile Strike", { ability: "dex", dice: [1, insp()] }) }] }],
    [6, "Inspiring Movement", "Reaction, one inspiration: when a foe ends its turn beside you, you slip half your speed away and it can't stop you.", { foeEnd: async (f) => { if (H.gap(f.ent) <= 5 && H.left("insp") > 1 && H.c.heroF.reaction && await H.ask("Inspiring Movement", `${f.ent.kind} is right beside you. Dance away?`, [{ value: 1, label: "Slip away" }])) { H.react(); H.spend("insp"); const spots = freeTilesNear(entTile(player), 40, 3).filter((t) => tileGap(t, entTile(f.ent)) >= 3); if (spots[0]) await placeEnt(player, spots[0], { slide: true }); } } }],
    [6, "Tandem Footwork", "You and your friends start fights on the front foot: add your inspiration die to initiative.", { d20: (r) => { if (r.label === "Initiative") r.bonus += H.roll(1, insp()); } }],
    [14, "Leading Evasion", "Dexterity saves for half damage: none on a success, half on a failure.", EVASION],
  ] },
  eloquence: { name: "College of Eloquence", source: "Tasha's Cauldron", blurb: "Words that never miss.", features: [
    [3, "Silver Tongue", "Persuasion and Deception never roll below 10.", { d20: (r) => { if (["persuasion", "deception"].includes(r.options.skill)) r.min = 10; } }],
    [3, "Unsettling Words", "Bonus action, one inspiration: a foe within 60 ft subtracts the die from its next saving throw.", { acts: [{ label: "Unsettling Words", icon: "❝", cost: "bonus", pool: "insp", target: "creature", range: 60, run: async (ctx, { targets }) => { targets[0].saveTilt = { die: [1, insp()], why: "Unsettling Words" }; H.glow(targets[0], "#d68cff"); ctx.log(`Your words get under ${targets[0].kind}'s skin.`); } }] }],
    [6, "Unfailing Inspiration", "Inspiration isn't spent on a miss: it holds for the whole fight.", { inspired: async (who) => { const s = statusesOf(who).find((x) => x.id === "inspired"); if (s) s.data = null; } }],
    [6, "Universal Speech", "Everyone understands you: Tongues, whenever you like.", { atWill: ["tongues"] }],
    [14, "Infectious Inspiration", "Your inspiration jumps to a second friend for nothing.", { inspired: async (who) => { const next = H.allies(60).find((ent) => ent !== who && !H.on(ent, "inspired")); if (next) H.status(next, "inspired", { name: "Inspired", rounds: 10, mods: { attackDice: [1, insp()] } }); } }],
  ] },
  glamour: { name: "College of Glamour", source: "Xanathar's Guide", blurb: "Feywild beauty, used without mercy.", features: [
    [3, "Mantle of Inspiration", "Bonus action, one inspiration: you and friends within 60 ft gain 5 temporary HP (8, 11, 14 at higher levels) and move without drawing attacks.", { acts: [{ label: "Mantle of Inspiration", icon: "✿", cost: "bonus", pool: "insp", run: async (ctx) => { for (const ent of H.allies(60, true)) H.temp(ent, 5 + 3 * H.tier(5, 10, 15)); H.cutThrough(); ctx.log("Fey splendour falls over your side."); } }] }],
    [3, "Enthralling Performance", "Advantage on Persuasion and Performance.", { skillAdv: ["persuasion", "performance"] }],
    [6, "Mantle of Majesty", "Command as a bonus action, free, once per long rest.", { daily: ["command"] }],
    [14, "Unbreakable Majesty", "Bonus action, once per short rest: whoever attacks you must first make a Charisma save or falter.", { pools: { majesty: [1, "short"] }, acts: [{ label: "Unbreakable Majesty", icon: "♛", cost: "bonus", pool: "majesty", run: async () => H.status(player, "majesty", { name: "Unbreakable Majesty", rounds: 10 }) }], guard: { name: "Unbreakable Majesty", auto: true, free: true, once: "round", if: (i) => H.on(player, "majesty") && !foeSavingThrow(i.foe, "cha", spellSaveDcFor("cha"), "Unbreakable Majesty").saved, run: (i) => { i.hit = false; } } }],
  ] },
  lore: { name: "College of Lore", source: "Player's Handbook", blurb: "You know something about everything, and a cutting remark for the rest.", features: [
    [3, "Bonus Proficiencies", "Trained in three more skills.", { choose: { key: "loreSkills", label: "Extra skills", count: 3, options: Object.fromEntries(SKILL_KEYS.map((key) => [key, { name: SKILLS[key].name, text: "", fx: { skills: [key] } }])) } }],
    [3, "Cutting Words", "Reaction, one inspiration: take the die off an attack that would hit you or a friend within 60 ft.", { guard: { name: "Cutting Words", text: "Put it off its stroke?", pool: "insp", if: (i) => !i.crit && i.total - i.ac < insp(), run: (i) => { i.hit = i.total - H.roll(1, insp()) >= i.ac; } }, guardAlly: { name: "Cutting Words", text: "Put it off its stroke?", pool: "insp", if: (i) => !i.crit && H.gap(i.foe) <= 60 && i.total - i.ac < insp(), run: (i) => { i.hit = i.total - H.roll(1, insp()) >= i.ac; } } }],
    [6, "Additional Magical Secrets", "Two spells from any list: Counterspell and Fireball are the usual thefts.", { spells: { 6: ["counterspell", "fireball"] } }],
    [14, "Peerless Skill", "Spend an inspiration die on a check of your own, automatically when it would matter.", { d20After: (result, options) => { if (options.skill && result.success === false && result.dc - result.total <= insp() && H.left("insp") > 1) { H.spend("insp"); result.total += H.roll(1, insp()); result.success = result.total >= result.dc; H.say(`Peerless Skill: ${result.total} against ${result.dc}.`); } } }],
  ] },
  spirits: { name: "College of Spirits", source: "Van Richten's Guide", blurb: "The dead tell the best stories.", features: [
    [3, "Guiding Whispers", "You know Guidance.", { atWill: ["guidance"] }],
    [3, "Tales from Beyond", "Bonus action, one inspiration: draw a tale from the other side and let it out. You never know which.", { acts: [{ label: "Tales from Beyond", icon: "☾", cost: "bonus", pool: "insp", color: "#9ad8ff", run: async (ctx) => spiritTale(ctx) }] }],
    [6, "Spiritual Focus", "Your damage and healing spells do 1d6 more.", { spellRoll: (ctx, dice, o) => { if ((o.heal || o.type) && !ctx.spiritFocus) { ctx.spiritFocus = true; o.extra = [...(o.extra || []), { count: 1, sides: 6, label: "Spiritual Focus", color: "#5a7a9a" }]; } } }],
    [14, "Mystical Connection", "Draw two tales, and tell the one you like."],
  ] },
  swords: { name: "College of Swords", source: "Xanathar's Guide", blurb: "Blade tricks that aren't tricks.", armWord: "Blade Flourish", features: [
    [3, "Bonus Proficiencies", "Trained in medium armor; Dueling or Two-Weapon Fighting.", { armor: ["medium"], weapons: ["scimitar"], choose: { key: "bladeStyle", label: "Fighting Style", options: { dueling: FIGHTING_STYLES.dueling, two: FIGHTING_STYLES.two } } }],
    [3, "Blade Flourish", "+10 ft on turns you attack. With a hit, an inspiration die of damage and: Defensive (as much AC), Slashing (as much to another foe beside you), Mobile (shove them away).", { struck: async () => { if (H.once("flourishStep")) H.move(10); }, arms: [
      inspArm("Defensive Flourish", "Die of damage, and that much AC until your next turn.", { after: async () => H.status(player, "flourish", { name: "Defensive Flourish", rounds: 1, tick: "start", mods: { acBonus: H.roll(1, insp()) } }) }),
      inspArm("Slashing Flourish", "Die of damage to them, and to another foe beside you.", { after: async (ctx, t) => { const other = H.foes(5).find((f) => f !== t); if (other) await H.hurt(other, H.roll(1, insp()), "slashing", "Slashing Flourish"); } }),
      inspArm("Mobile Flourish", "Die of damage, and push them 5 ft and more.", { after: async (ctx, t) => { if (t.hp > 0) await pushCreature(t, 5 + 5 * Math.floor(insp() / 5), entTile(player)); } }),
    ] }],
    [6, "Extra Attack", "Attack twice with the Attack action.", { extraAttack: true }],
    [14, "Master's Flourish", "Flourishes cost nothing once a turn: a d6 instead of your die.", { hit: { name: "Master's Flourish", once: "turn", if: (b) => b.weapon && !combatState.armed, dice: [1, 6] } }],
  ] },
  valor: { name: "College of Valor", source: "Player's Handbook", blurb: "You were there, and you were in front.", features: [
    [3, "Bonus Proficiencies", "Trained in medium armor, shields and martial weapons.", { armor: ["medium", "shield"], weapons: ["martial"] }],
    [3, "Combat Inspiration", "Those you inspire do the die in damage too, or add it to their AC.", { inspired: async (who) => { H.status(who, "valor", { name: "Combat Inspiration", rounds: 10, mods: { acBonus: Math.ceil(insp() / 4) } }); } }],
    [6, "Extra Attack", "Attack twice with the Attack action.", { extraAttack: true }],
    [14, "Battle Magic", "Cast a spell with your action, and make a weapon attack as a bonus action.", { cast: async (ctx) => { if (H.c && ctx.spell.level > 0) H.c.battleMagic = H.c.turnSerial; }, acts: [{ label: "Battle Magic", icon: "⚔", cost: "bonus", show: () => H.c?.battleMagic === H.c?.turnSerial, target: "creature", range: () => heroReach() * 5, run: async (ctx, { targets }) => H.strike(targets[0], "Battle Magic") }] }],
  ] },
  whispers: { name: "College of Whispers", source: "Xanathar's Guide", blurb: "Secrets are a knife with no handle.", armWord: "Psychic Blades", features: [
    [3, "Psychic Blades", "Once a turn, spend an inspiration with a weapon hit: 2d6 psychic (3d6 at 5th, 5d6 at 10th, 8d6 at 15th).", { arms: { name: "Psychic Blades", text: "Extra psychic damage.", pool: "insp", once: "turn", dice: () => [[2, 3, 5, 8][H.tier(5, 10, 15)], 6], type: "psychic" } }],
    [3, "Words of Terror", "Action, once per short rest: a foe that can hear you makes a Wisdom save or is frightened.", { pools: { terror: [1, "short"] }, acts: [{ label: "Words of Terror", icon: "!", pool: "terror", target: "creature", range: 30, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "frightened", rounds: 10, repeat: "end", tags: ["fear"] }) }] }],
    [6, "Mantle of Whispers", "Wear a dead man's shadow: Disguise Self at will, and advantage on Deception.", { atWill: ["disguise_self"], skillAdv: ["deception"] }],
    [14, "Shadow Lore", "Action, once per long rest: a foe hears its worst secret (Wisdom save) and won't lift a hand to you.", { pools: { lore: [1, "long"] }, acts: [{ label: "Shadow Lore", icon: "☽", pool: "lore", target: "creature", range: 30, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "charmed", rounds: 100, tags: ["charm"] }) }] }],
  ] },
});

const SPIRIT_TALES = [
  ["the clever animal", async () => H.status(player, "tale_animal", { name: "Clever Animal", rounds: 10, mods: { attackDice: [1, insp()] } })],
  ["the renowned duelist", async (ctx) => { const t = H.nearest(30); if (t) { const r = ctx.attackRoll(t, {}); if (r.hit) await H.hurt(t, H.roll(2 * (r.crit ? 2 : 1), insp()) + H.mod("cha"), "force", "Tale"); } }],
  ["the beloved friends", async () => { for (const ent of H.allies(60, true)) H.temp(ent, H.roll(1, insp()) + H.mod("cha")); }],
  ["the runaway", async () => { H.cutThrough(); H.move(30); }],
  ["the avenger", async () => H.status(player, "tale_avenger", { name: "The Avenger", rounds: 10, mods: { retaliate: { dice: [1, insp()], type: "force" } } })],
  ["the traveler", async () => { H.temp(player, H.roll(1, insp()) + H.lv); H.status(player, "tale_traveler", { name: "The Traveler", rounds: 10, mods: { speedBonus: 10, acBonus: 1 } }); }],
  ["the beguiler", async (ctx) => { const t = H.nearest(60); if (t) await H.blast(ctx, [t], { save: "wis", dice: [2, insp()], type: "psychic", half: false, cond: "incapacitated" }); }],
  ["the phantom", async () => addStatus(player, "invisible", { castId: "feat:phantom", rounds: 1, tick: "start", source: player })],
  ["the brute", async (ctx) => H.blast(ctx, H.foes(30), { save: "str", dice: [3, insp()], type: "thunder", cond: "prone", rounds: null })],
  ["the dragon", async (ctx) => H.blast(ctx, H.foes(30), { save: "dex", dice: [4, insp()], type: "fire" })],
  ["the angel", async (ctx) => H.heal(player, H.roll(2, insp()) + H.mod("cha"), ctx.spell.name)],
  ["the mind-bender", async (ctx) => { const t = H.nearest(60); if (t) await H.blast(ctx, [t], { save: "int", dice: [3, insp()], type: "psychic", half: false, cond: "stunned" }); }],
];
async function spiritTale(ctx) {
  let at = H.roll(1, insp()) - 1;
  if (H.lv >= 14) {
    const other = H.roll(1, insp()) - 1;
    at = ((await H.ask("Mystical Connection", "Two voices. Whose story?", [{ value: at + 1, label: SPIRIT_TALES[at][0] }, { value: other + 1, label: SPIRIT_TALES[other][0] }])) || at + 1) - 1;
  }
  ctx.log(`You tell the tale of ${SPIRIT_TALES[at][0]}.`);
  fxPuffs(player.x, player.y - 24, "#9ad8ff", 12, 14, 24);
  await SPIRIT_TALES[at][1](ctx);
}

// ------------------------------------------------------------------ Cleric

const divineStrike = (type) => [8, "Divine Strike", `Once a turn, a weapon hit does 1d8 more${typeof type === "string" ? ` ${type}` : ""} damage (2d8 at 14th).`, { hit: { name: "Divine Strike", once: "turn", if: (b) => b.weapon, dice: () => [1 + H.tier(14), 8], type } }];
const potentCasting = [8, "Potent Spellcasting", "Add your Wisdom modifier to your cantrips' damage.", { spellRoll: (ctx, dice, o) => { if (ctx.spell.level === 0 && !o.heal) o.flat += H.plus("wis"); } }];
const cdAct = (label, icon, o) => ({ label, icon, pool: "cd", color: "#ffe9a8", ...o });

defineSubclasses("cleric", {
  arcana: { name: "Arcana Domain", source: "Sword Coast Guide", blurb: "Magic itself is the god.", spells: { 1: ["detect_magic", "magic_missile"], 3: ["magic_weapon", "nystuls_magic_aura"], 5: ["dispel_magic", "magic_circle"], 7: ["arcane_eye", "leomunds_secret_chest"], 9: ["planar_binding", "teleportation_circle"] }, features: [
    [1, "Arcane Initiate", "Trained in Arcana, with two wizard cantrips: Fire Bolt and Ray of Frost.", { skills: ["arcana"], atWill: ["fire_bolt", "ray_of_frost"] }],
    [2, "Arcane Abjuration", "Channel Divinity: turn a celestial, elemental, fey or fiend. From 5th, weak ones are sent home.", { acts: [cdAct("Arcane Abjuration", "✦", { target: "creature", range: 30, run: async (ctx, { targets }) => turnCreatures(ctx, targets, ["celestial", "elemental", "fey", "fiend"], "Arcane Abjuration") })] }],
    [6, "Spell Breaker", "Your healing spells also lift a condition.", { cast: async (ctx) => { if (ctx.spell.heal) { const bad = statusesOf(player).find((s) => CONDITIONS[s.id] && s.source !== player); if (bad) removeStatus(player, bad); } } }],
    potentCasting,
    [17, "Arcane Mastery", "Four great spells from the wizard's shelf: Disintegrate, Finger of Death, Sunburst and Meteor Swarm.", { spells: { 17: ["disintegrate", "finger_of_death", "sunburst", "meteor_swarm"] } }],
  ] },
  death: { name: "Death Domain", source: "Dungeon Master's Guide", blurb: "Everything ends. You help.", spells: { 1: ["false_life", "ray_of_sickness"], 3: ["blindness_deafness", "ray_of_enfeeblement"], 5: ["animate_dead", "vampiric_touch"], 7: ["blight", "death_ward"], 9: ["antilife_shell", "cloudkill"] }, features: [
    [1, "Reaper", "Trained with martial weapons, and you know Chill Touch, which leaps to a second foe beside the first.", { weapons: ["martial"], atWill: ["chill_touch"], cast: async (ctx) => { if (ctx.spell.id === "chill_touch" && ctx.targets[0]) { const next = H.around(ctx.targets[0], 5, "foes")[0]; if (next) { const r = ctx.attackRoll(next); if (r.hit) await H.hurt(next, H.roll(1 + ctx.tier, 8), "necrotic", "Reaper"); } } } }],
    [2, "Touch of Death", "Channel Divinity with a melee hit: 5 + twice your level necrotic.", { arms: { name: "Touch of Death", text: "5 + twice your level necrotic.", pool: "cd", if: (b) => !b.ranged, flat: null, after: async (ctx, t) => { if (t.hp > 0) ctx.log(`Touch of Death: ${await H.hurt(t, 5 + 2 * H.lv, "necrotic", "Touch of Death")} necrotic.`); } } }],
    [6, "Inescapable Destruction", "Your necrotic damage ignores resistance: 2 more on every necrotic roll, at the least.", { spellRoll: (ctx, dice, o) => { if (o.type === "necrotic") o.flat += 2 + H.tier(11, 17) * 2; } }],
    divineStrike("necrotic"),
    [17, "Improved Reaper", "Necromancy spells aimed at one foe strike another beside it for half.", { cast: async (ctx) => { if (ctx.spell.school === "necromancy" && ctx.spell.level > 0 && ctx.spell.level <= 5 && ctx.targets.length === 1 && ctx.targets[0] !== player) { const next = H.around(ctx.targets[0], 5, "foes")[0]; if (next) await H.hurt(next, H.roll(2 + ctx.level, 8), "necrotic", "Improved Reaper"); } } }],
  ] },
  forge: { name: "Forge Domain", source: "Xanathar's Guide", blurb: "Fire, iron and patience.", spells: { 1: ["identify", "searing_smite"], 3: ["heat_metal", "magic_weapon"], 5: ["elemental_weapon", "protection_from_energy"], 7: ["fabricate", "wall_of_fire"], 9: ["animate_objects", "creation"] }, features: [
    [1, "Blessing of the Forge", "Trained in heavy armor. Each day you bless your armor or your weapon: +1.", { armor: ["heavy"], choose: { key: "forge", label: "Blessing", options: { armor: { name: "Armor", text: "+1 AC.", fx: { acBonus: ({ armor }) => (armor ? 1 : 0) } }, weapon: { name: "Weapon", text: "+1 to hit and damage.", fx: { attackBonus: 1, hit: { name: "Forge Blessing", if: (b) => b.weapon, flat: 1 } } } } } }],
    [2, "Artisan's Blessing", "Channel Divinity: conjure a wall of molten scrap about you; foes beside you burn for 2d6 + level fire.", { acts: [cdAct("Artisan's Blessing", "⚒", { target: "burst", radius: 5, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "dex", dice: [2, 6], flat: H.lv, type: "fire" }) })] }],
    [6, "Soul of the Forge", "Resistance to fire, and +1 AC in heavy armor.", { resist: ["fire"], acBonus: ({ armor }) => (armor?.armorType === "heavy" ? 1 : 0) }],
    divineStrike("fire"),
    [17, "Saint of Forge and Fire", "Immune to fire; in heavy armor, ordinary blows are halved.", { immune: ["fire"], resist: () => (getEquippedItem("armor")?.armorType === "heavy" ? ["nonmagical"] : []) }],
  ] },
  grave: { name: "Grave Domain", source: "Xanathar's Guide", blurb: "You stand on the line between, and hold it.", spells: { 1: ["bane", "false_life"], 3: ["gentle_repose", "ray_of_enfeeblement"], 5: ["revivify", "vampiric_touch"], 7: ["blight", "death_ward"], 9: ["antilife_shell", "raise_dead"] }, features: [
    [1, "Circle of Mortality", "Healing someone at a quarter of their hit points or less rolls the highest on every die. You know Spare the Dying.", { atWill: ["spare_the_dying"], spellRoll: (ctx, dice, o) => { const who = ctx.targets[0] || player; if (o.heal && who.hp <= who.maxHp / 4) { o.max = true; o.maxWhy = "Circle of Mortality"; } } }],
    [1, "Eyes of the Grave", "Feel the undead: advantage on Perception and Religion.", { skillAdv: ["perception", "religion"] }],
    [2, "Path to the Grave", "Channel Divinity: curse a foe within 30 ft. The next hit on it does double.", { acts: [cdAct("Path to the Grave", "☠", { target: "creature", range: 30, run: async (ctx, { targets }) => H.status(targets[0], "gravepath", { name: "Path to the Grave", icon: "☠", color: "#8a9a8a", rounds: 2, mods: { vulnerable: ["all"] } }) })], struck: async (b) => { if (H.on(b.target, "gravepath")) H.unstatus(b.target, "gravepath"); }, cast: async (ctx) => { for (const t of ctx.targets) if (t !== player && ctx.spell.level + 1 && (ctx.spell.attack || ctx.spell.save)) H.unstatus(t, "gravepath"); } }],
    [6, "Sentinel at Death's Door", "Reaction: a critical hit on you or a friend within 30 ft becomes an ordinary one.", { pools: { sentinel: [() => H.plus("wis"), "long"] }, guard: { name: "Sentinel at Death's Door", auto: true, pool: "sentinel", if: (i) => i.crit, run: (i) => { i.crit = false; } }, guardAlly: { name: "Sentinel at Death's Door", auto: true, pool: "sentinel", if: (i) => i.crit && H.gap(i.victim) <= 30, run: (i) => { i.crit = false; } } }],
    potentCasting,
    [17, "Keeper of Souls", "Once a turn, something dying within 60 ft gives you or a friend back its hit dice in HP.", { kill: async (foe) => { if (H.gap(foe) <= 60 && H.once("souls")) await H.heal(H.allies(60, true).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0], Math.max(2, Math.round(foe.maxHp / 6)), "Keeper of Souls"); } }],
  ] },
  knowledge: { name: "Knowledge Domain", source: "Player's Handbook", blurb: "Your god collects truths.", spells: { 1: ["command", "identify"], 3: ["augury", "suggestion"], 5: ["nondetection", "speak_with_dead"], 7: ["arcane_eye", "confusion"], 9: ["legend_lore", "scrying"] }, features: [
    [1, "Blessings of Knowledge", "Expertise in two fields of study.", { choose: { key: "studies", label: "Fields of study", count: 2, options: Object.fromEntries(["arcana", "history", "nature", "religion"].map((key) => [key, { name: SKILLS[key].name, text: "", fx: { expertise: [key] } }])) } }],
    [2, "Knowledge of the Ages", "Channel Divinity: for ten minutes you're trained in everything.", { acts: [cdAct("Knowledge of the Ages", "✎", { run: async (ctx) => { ctx.lasting({ minutes: 10, name: "Knowledge of the Ages", mods: { checkAdv: ["str", "dex", "con", "int", "wis", "cha"] } }); ctx.log("Ten lifetimes of craft settle into your hands."); } })] }],
    [6, "Read Thoughts", "Channel Divinity: a foe within 60 ft makes a Wisdom save or you're in its mind: it can't harm you while you hold it.", { acts: [cdAct("Read Thoughts", "☉", { target: "creature", range: 60, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "charmed", rounds: 10, tags: ["charm"] }) })] }],
    potentCasting,
    [17, "Visions of the Past", "Places and things tell you their history: advantage on History, Insight and Investigation.", { skillAdv: ["history", "insight", "investigation"] }],
  ] },
  life: { name: "Life Domain", source: "Player's Handbook", blurb: "The best healers there are.", spells: { 1: ["bless", "cure_wounds"], 3: ["lesser_restoration", "spiritual_weapon"], 5: ["beacon_of_hope", "revivify"], 7: ["death_ward", "guardian_of_faith"], 9: ["mass_cure_wounds", "raise_dead"] }, features: [
    [1, "Disciple of Life", "Trained in heavy armor. Healing spells heal 2 + the spell's level more.", { armor: ["heavy"], spellRoll: (ctx, dice, o) => { if (o.heal && ctx.level > 0) o.flat += 2 + ctx.level; } }],
    [2, "Preserve Life", "Channel Divinity: 5 × your level in healing, shared among the badly hurt within 30 ft (up to half their HP).", { acts: [cdAct("Preserve Life", "✚", { run: async (ctx) => { let left = 5 * H.lv; for (const ent of H.allies(30, true).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)) { const need = Math.min(left, Math.floor(ent.maxHp / 2) - ent.hp); if (need > 0) { await H.heal(ent, need, ctx.spell.name); left -= need; } } ctx.log(`Preserve Life mends ${5 * H.lv - left} HP.`); } })] }],
    [6, "Blessed Healer", "Healing someone else heals you for 2 + the spell's level.", { cast: async (ctx) => { if (ctx.spell.heal && ctx.level > 0 && ctx.targets.some((t) => t !== player)) await H.heal(player, 2 + ctx.level, "Blessed Healer"); } }],
    divineStrike("radiant"),
    [17, "Supreme Healing", "Healing spells roll the highest on every die.", { spellRoll: (ctx, dice, o) => { if (o.heal) { o.max = true; o.maxWhy = "Supreme Healing"; } } }],
  ] },
  light: { name: "Light Domain", source: "Player's Handbook", blurb: "Let there be, and let it burn.", spells: { 1: ["burning_hands", "faerie_fire"], 3: ["flaming_sphere", "scorching_ray"], 5: ["daylight", "fireball"], 7: ["guardian_of_faith", "wall_of_fire"], 9: ["flame_strike", "scrying"] }, features: [
    [1, "Warding Flare", "Reaction: a flash in the eyes; a foe about to hit you rolls again with disadvantage. You know Light.", { atWill: ["light"], pools: { flare: [() => H.plus("wis"), "long"] }, guard: { name: "Warding Flare", text: "Dazzle it, and make it roll again with disadvantage?", pool: "flare", if: (i) => H.gap(i.foe) <= 30, run: (i) => { fxFlash("#fff7d0", 0.3); i.reroll = true; } } }],
    [2, "Radiance of the Dawn", "Channel Divinity: foes within 30 ft take 2d10 + level radiant, Constitution save for half.", { acts: [cdAct("Radiance of the Dawn", "☀", { target: "burst", radius: 30, run: async (ctx, { targets }) => { fxFlash("#fff2b0", 0.4); await H.blast(ctx, targets, { save: "con", dice: [2, 10], flat: H.lv, type: "radiant" }); } })] }],
    [6, "Improved Flare", "Warding Flare protects friends within 30 ft as well.", { guardAlly: { name: "Warding Flare", text: "Dazzle it, and make it roll again with disadvantage?", pool: "flare", if: (i) => H.gap(i.foe) <= 30, run: (i) => { i.reroll = true; } } }],
    potentCasting,
    [17, "Corona of Light", "Action: sunlight pours from you; foes within 60 ft have disadvantage on saves against your fire and radiance.", { acts: [{ label: "Corona of Light", icon: "☼", run: async () => H.status(player, "corona", { name: "Corona of Light", rounds: 10, color: "#ffe9a8" }) }], foeSaveDis: (ent) => H.fighting && H.on(player, "corona") && H.gap(ent) <= 60 }],
  ] },
  nature: { name: "Nature Domain", source: "Player's Handbook", blurb: "Green things listen when you pray.", spells: { 1: ["animal_friendship", "speak_with_animals"], 3: ["barkskin", "spike_growth"], 5: ["plant_growth", "wind_wall"], 7: ["dominate_beast", "grasping_vine"], 9: ["insect_plague", "tree_stride"] }, features: [
    [1, "Acolyte of Nature", "Trained in heavy armor and Nature, and you know Shillelagh and Thorn Whip.", { armor: ["heavy"], skills: ["nature"], atWill: ["shillelagh", "thorn_whip"] }],
    [2, "Charm Animals and Plants", "Channel Divinity: beasts and plants within 30 ft make a Wisdom save or are charmed.", { acts: [cdAct("Charm Animals", "♣", { target: "burst", radius: 30, run: async (ctx, { targets }) => { const wild = targets.filter((t) => ["beast", "plant"].includes(H.type(t))); if (wild.length) await H.blast(ctx, wild, { save: "wis", cond: "charmed", rounds: 10, tags: ["charm"], data: { endsOnDamage: true } }); else ctx.log("Nothing wild is listening."); } })] }],
    [6, "Dampen Elements", "Reaction, taken for you: acid, cold, fire, lightning or thunder does half.", { soak: ({ damage, type }) => (["acid", "cold", "fire", "lightning", "thunder"].includes(type) && H.react() ? Math.floor(damage / 2) : 0) }],
    divineStrike(() => "cold"),
    [17, "Master of Nature", "Charmed beasts and plants fight for you: they turn on their fellows.", { foeStart: async (f) => { if (["beast", "plant"].includes(H.type(f.ent)) && H.on(f.ent, "charmed")) { const other = H.around(f.ent, 10, "foes")[0]; if (other) await H.hurt(other, H.roll(f.ent.damage?.[0] || 1, f.ent.damage?.[1] || 6), "piercing", "Master of Nature"); } } }],
  ] },
  order: { name: "Order Domain", source: "Tasha's Cauldron", blurb: "The law, with teeth.", spells: { 1: ["command", "heroism"], 3: ["hold_person", "zone_of_truth"], 5: ["mass_healing_word", "slow"], 7: ["compulsion", "locate_creature"], 9: ["commune", "dominate_person"] }, features: [
    [1, "Voice of Authority", "Trained in heavy armor. Cast a slotted spell on a friend, and they strike at once.", { armor: ["heavy"], skills: ["persuasion"], cast: async (ctx) => { if (!H.fighting || ctx.level < 1) return; const friend = ctx.targets.find((t) => t !== player && entSide(t) === "hero"); const f = friend && fighterOf(friend); const foe = f && aliveFoeFighters().find((x) => fighterGap(f, x) <= 1); if (foe) { ctx.log(`Voice of Authority: ${friend.kind || friend.name} strikes on your word.`); if (friend.companion) await companionStrike(f, foe, "melee", false); else await allyAttack(f, foe); } } }],
    [2, "Order's Demand", "Channel Divinity: foes within 30 ft make a Wisdom save or are charmed until your next turn ends.", { acts: [cdAct("Order's Demand", "⚖", { target: "burst", radius: 30, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "charmed", rounds: 1, tags: ["charm"], data: { endsOnDamage: true } }) })] }],
    [6, "Embodiment of the Law", "Enchantments as a bonus action, a few times a day: you get your action back.", { pools: { law: [() => H.plus("wis"), "long"] }, cast: async (ctx) => { const eco = H.c?.eco; if (eco && ctx.spell.school === "enchantment" && ctx.level > 0 && ctx.spell.cast !== "bonus" && eco.bonus > 0 && H.left("law")) { H.spend("law"); eco.bonus -= 1; eco.action += 1; ctx.log("Embodiment of the Law: that took only a bonus action."); } } }],
    divineStrike("psychic"),
    [17, "Order's Wrath", "Foes you've struck with Divine Strike take 2d8 more from the next friend's hit.", { struck: async (b) => { if (b.target.hp > 0 && H.once("wrath")) H.status(b.target, "wrath", { name: "Order's Wrath", rounds: 1, mods: { hitBonus: { dice: [2, 8], type: "psychic" } } }); } }],
  ] },
  peace: { name: "Peace Domain", source: "Tasha's Cauldron", blurb: "Bind them together, and nothing gets through.", spells: { 1: ["heroism", "sanctuary"], 3: ["aid", "warding_bond"], 5: ["beacon_of_hope", "sending"], 7: ["aura_of_purity", "otilukes_resilient_sphere"], 9: ["greater_restoration", "rarys_telepathic_bond"] }, features: [
    [1, "Emboldening Bond", "Action, proficiency bonus times a day: you and friends within 30 ft add 1d4 to attacks and saves for the fight.", { skills: ["insight"], pools: { bond: [() => H.pb, "long"] }, acts: [{ label: "Emboldening Bond", icon: "∞", pool: "bond", run: async () => { for (const ent of H.allies(30, true)) H.status(ent, "bond", { name: "Emboldened", icon: "∞", color: "#b7f0d0", rounds: 100, mods: { attackDice: [1, 4], saveDice: [1, 4] } }); } }] }],
    [2, "Balm of Peace", "Channel Divinity: move freely, healing yourself and each friend near you for 2d6 + Wisdom.", { acts: [cdAct("Balm of Peace", "✿", { run: async (ctx) => { H.cutThrough(); for (const ent of H.allies(30, true)) await H.heal(ent, H.roll(2, 6) + H.plus("wis"), ctx.spell.name); } })] }],
    [6, "Protective Bond", "Reaction: a bonded friend's wound is yours to take, at half.", { guardAlly: { name: "Protective Bond", text: "Take the blow in their place?", if: (i) => H.on(i.victim, "bond") && H.gap(i.victim) <= 30 + 30 * H.tier(17), run: (i) => { i.cut = 999; i.after = async (cut) => { await heroTakesSpellDamage(H.lv >= 17 ? Math.floor(cut / 2) : cut, "force", "Protective Bond"); }; } } }],
    potentCasting,
    [17, "Expansive Bond", "The bond reaches further, and wounds you take for others are halved."],
  ] },
  tempest: { name: "Tempest Domain", source: "Player's Handbook", blurb: "The sky is on your side.", spells: { 1: ["fog_cloud", "thunderwave"], 3: ["gust_of_wind", "shatter"], 5: ["call_lightning", "sleet_storm"], 7: ["control_water", "ice_storm"], 9: ["destructive_wave", "insect_plague"] }, features: [
    [1, "Wrath of the Storm", "Trained in heavy armor and martial weapons. Reaction: a foe beside you that hits you takes 2d8 lightning, Dexterity save for half.", { armor: ["heavy"], weapons: ["martial"], pools: { wrath: [() => H.plus("wis"), "long"] }, hurt: async (d, f, info) => { if (f && info.melee && f.ent.hp > 0 && H.left("wrath") && H.react()) { H.spend("wrath"); await H.blast(H.ctx("Wrath of the Storm", "wis", "#9fb8ff"), [f.ent], { save: "dex", dice: [2, 8], type: "lightning" }); } } }],
    [2, "Destructive Wrath", "Channel Divinity: your next lightning or thunder spell does the most it can.", { acts: [cdAct("Destructive Wrath", "⚡", { cost: "free", if: () => (H.c?.wrathful ? "Already called." : ""), run: async (ctx) => { H.c.wrathful = true; ctx.log("Thunder answers. Your next lightning or thunder does its worst."); } })], spellRoll: (ctx, dice, o) => { if (H.c?.wrathful && ["lightning", "thunder"].includes(o.type)) { H.c.wrathful = false; o.max = true; o.maxWhy = "Destructive Wrath"; } } }],
    [6, "Thunderbolt Strike", "Your lightning throws foes 10 ft back.", { cast: async (ctx) => { if ([ctx.spell.attack?.type, ctx.spell.save?.type, ctx.spell.damage?.type].includes("lightning")) for (const t of ctx.targets) if (t !== player && t.hp > 0 && !H.big(t)) await pushCreature(t, 10, entTile(player)); } }],
    divineStrike("thunder"),
    [17, "Stormborn", "You fly.", { fightStart: async () => { player.flies = true; }, fightEnd: () => { player.flies = false; }, speed: 10 }],
  ] },
  trickery: { name: "Trickery Domain", source: "Player's Handbook", blurb: "Your god is laughing. At them, you hope.", spells: { 1: ["charm_person", "disguise_self"], 3: ["mirror_image", "pass_without_trace"], 5: ["blink", "dispel_magic"], 7: ["dimension_door", "polymorph"], 9: ["dominate_person", "modify_memory"] }, features: [
    [1, "Blessing of the Trickster", "Advantage on Stealth.", { skillAdv: ["stealth"] }],
    [2, "Invoke Duplicity", "Channel Divinity: a perfect double of you. While it lasts you have advantage on attacks, and foes pick the wrong one one time in two, once a round.", { acts: [cdAct("Invoke Duplicity", "◐", { run: async () => H.status(player, "duplicity", { name: "Duplicity", icon: "◐", rounds: 10, mods: { attackAdv: "Duplicity" } }) })], guard: { name: "Wrong one", auto: true, free: true, once: "round", if: () => H.on(player, "duplicity") && Math.random() < 0.5, run: (i) => { i.hit = false; } } }],
    [6, "Cloak of Shadows", "Channel Divinity: invisible until your next turn ends.", { acts: [cdAct("Cloak of Shadows", "◇", { run: async () => addStatus(player, "invisible", { castId: "feat:cloak", rounds: 2, source: player, data: { breakOnAct: true } }) })] }],
    divineStrike("poison"),
    [17, "Improved Duplicity", "Four doubles: foes are fooled twice a round.", { guard: { name: "Wrong one again", auto: true, free: true, once: "round", if: () => H.on(player, "duplicity") && Math.random() < 0.5, run: (i) => { i.hit = false; } } }],
  ] },
  twilight: { name: "Twilight Domain", source: "Tasha's Cauldron", blurb: "The gentle dark, and what keeps watch in it.", spells: { 1: ["faerie_fire", "sleep"], 3: ["moonbeam", "see_invisibility"], 5: ["aura_of_vitality", "leomunds_tiny_hut"], 7: ["aura_of_life", "greater_invisibility"], 9: ["circle_of_power", "mislead"] }, features: [
    [1, "Eyes of Night", "Trained in heavy armor and martial weapons, and you see in the dark better than owls.", { armor: ["heavy"], weapons: ["martial"], darkvision: "superior" }],
    [1, "Vigilant Blessing", "Advantage on initiative.", { d20: (r) => { if (r.label === "Initiative") r.adv.push("Vigilant Blessing"); } }],
    [2, "Twilight Sanctuary", "Channel Divinity: for a minute, everyone on your side within 30 ft gets 1d6 + level temporary HP each round and shakes off charm and fear.", { acts: [cdAct("Twilight Sanctuary", "☾", { color: "#b8a8ff", run: async () => { H.status(player, "sanctuary_twilight", { name: "Twilight Sanctuary", icon: "☾", color: "#b8a8ff", rounds: 10 }); await twilightPulse(); } })], turnEnd: async () => { if (H.on(player, "sanctuary_twilight")) await twilightPulse(); } }],
    [6, "Steps of Night", "In dim light or a fight, you fly for a while.", { pools: { steps: [() => H.pb, "long"] }, acts: [{ label: "Steps of Night", icon: "»", cost: "bonus", pool: "steps", run: async () => { player.flies = true; H.status(player, "steps_night", { name: "Flying", rounds: 10, onEnd: () => { player.flies = false; } }); } }] }],
    divineStrike("radiant"),
    [17, "Twilight Shroud", "Your sanctuary gives half cover: +2 AC.", { mods: () => (H.on(player, "sanctuary_twilight") ? { acBonus: 2 } : null), allyMods: (ent) => (H.on(player, "sanctuary_twilight") && H.gap(ent) <= 30 ? { acBonus: 2 } : null) }],
  ] },
  war: { name: "War Domain", source: "Player's Handbook", blurb: "Victory is a prayer.", spells: { 1: ["divine_favor", "shield_of_faith"], 3: ["magic_weapon", "spiritual_weapon"], 5: ["crusaders_mantle", "spirit_guardians"], 7: ["freedom_of_movement", "stoneskin"], 9: ["flame_strike", "hold_monster"] }, features: [
    [1, "War Priest", "Trained in heavy armor and martial weapons. After attacking, attack again as a bonus action, a few times a day.", { armor: ["heavy"], weapons: ["martial"], pools: { warpriest: [() => H.plus("wis"), "long"] }, acts: [{ label: "War Priest", icon: "⚔", cost: "bonus", pool: "warpriest", afterAttack: true, target: "creature", range: 60, run: async (ctx, { targets }) => H.strike(targets[0], "War Priest") }] }],
    [2, "Guided Strike", "Channel Divinity: +10 to an attack that missed.", { rescue: { name: "Guided Strike", text: "Channel Divinity for +10?", pool: "cd", best: 10, bonus: () => 10 } }],
    [6, "War God's Blessing", "Channel Divinity, reaction: a friend's blow is guided too. You and friends within 30 ft have +2 to hit for a round.", { acts: [cdAct("War God's Blessing", "⚑", { cost: "bonus", run: async () => { for (const ent of H.allies(30, true)) H.status(ent, "wargod", { name: "War God's Blessing", rounds: 1, mods: { attackDice: [2, 4] } }); } })] }],
    divineStrike(() => undefined),
    [17, "Avatar of Battle", "Ordinary blows are halved.", { resist: ["nonmagical"] }],
  ] },
});

async function twilightPulse() {
  const n = H.roll(1, 6) + H.lv;
  fxShockwave(player.x, player.y, "#b8a8ff", TILE * 5);
  for (const ent of H.allies(30, true)) {
    H.temp(ent, n);
    for (const id of ["charmed", "frightened"]) if (H.on(ent, id)) removeStatus(ent, id);
  }
}
