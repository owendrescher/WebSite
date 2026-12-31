"use strict";
// Subclasses of the sorcerer, warlock and wizard, and the wild magic surge table.

// ------------------------------------------------------------------ Wild magic

const surge = (ctx) => ctx;
const nearestTo = (feet) => H.nearest(feet);
const buffHero = (key, name, rounds, mods, extra = {}) => H.status(player, `surge_${key}`, { name, icon: "✺", color: "#d68cff", rounds, mods, ...extra });
// Casts a spell for nothing, as if you'd meant to.
async function surgeCast(id, choice, level) {
  const spell = SPELLS[id];
  if (!spell || !H.fighting) return;
  await performSpell({ spell, ability: spellAbility() || "cha", use: "atWill", source: "Wild Magic" }, level || spell.level, {}, choice);
}
const surgeSummon = (name, def) => async (ctx) => { await H.pet(ctx, { name, ...def }); };

// Fifty things a surge can do, two numbers in the hundred each.
const WILD_SURGES = [
  ["For a minute, wild magic surges again at the start of every one of your turns.", async () => buffHero("again", "Surging", 10)],
  ["You can see everything invisible, for a minute.", async () => { for (const foe of H.foes()) if (H.on(foe, "invisible")) removeStatus(foe, "invisible"); buffHero("see", "Sees the unseen", 10, { attackBonus: 1 }); }],
  ["A thing of eyes and cogs blinks into being, looks at you, and stays a while.", surgeSummon("Clockwork Oddity", { hp: 27, ac: 16, damage: [1, 8, 3], type: "bludgeoning", look: "construct", creature: "construct" })],
  ["A Fireball goes off, centred on you.", async (ctx) => { fxExplosion(player.x, player.y, TILE * 4, { color: "#ff7a2f", glow: "#ffd08a" }, { shake: 14 }); fxFlash("#ffd08a", 0.35); await H.blast(ctx, [player, ...H.around(player, 20, "all")], { save: "dex", dice: [8, 6], type: "fire" }); }],
  ["Magic Missile streaks out of you at 5th level.", async (ctx) => { for (let i = 0; i < 7; i += 1) { const foe = H.foes(120)[i % Math.max(1, H.foes(120).length)]; if (foe && foe.hp > 0) await H.hurt(foe, H.roll(1, 4) + 1, "force", ctx.spell.name); } }],
  ["Your height changes by several inches.", async (ctx) => { const taller = Math.random() < 0.5; player.surgeSize = clamp((player.surgeSize || 1) * (taller ? 1.12 : 0.88), 0.72, 1.35); ctx.log(taller ? "You're taller. Your sleeves aren't." : "You're shorter. Everyone's polite about it."); }],
  ["Confusion rolls out from where you stand.", async (ctx) => H.blast(ctx, H.foes(10), { save: "wis", cond: "incapacitated", rounds: 3, repeat: "end" })],
  ["For a minute you regain 5 HP at the start of each turn.", async () => buffHero("regen", "Mending", 10)],
  ["A long beard of feathers grows from your chin, until you sneeze.", async () => { fxPuffs(player.x, player.y - 34, "#f4ead0", 14, 10, 20); }],
  ["Grease spreads under everyone's feet, yours first.", async (ctx) => H.blast(ctx, [player, ...H.around(player, 10, "all")], { save: "dex", cond: "prone", rounds: null })],
  ["The next creature you make save against a spell does it badly.", async () => { for (const foe of H.foes(60)) foe.saveTilt = { dis: true, why: "Wild Magic" }; }],
  ["Your skin turns a vivid blue.", async () => { player.surgeTint = "#3f6fd8"; }],
  ["An eye opens on your forehead: you're far more perceptive, for a minute.", async () => buffHero("eye", "Third Eye", 10, { attackAdv: "a third eye" })],
  ["For a minute, your spells take only a bonus action.", async () => { buffHero("quick", "Quickened", 10); if (H.c) H.c.eco.action += 1; }],
  ["You're flung 60 ft, to a place you can see.", async (ctx) => { const spots = freeTilesNear(entTile(player), 220, 9); const spot = spots[Math.floor(Math.random() * spots.length)]; if (spot) await ctx.teleport(player, spot); }],
  ["You're gone. The Astral Plane is cold, and very quiet.", async () => buffHero("astral", "Elsewhere", 1, { immune: ["all"], resist: ["all"] }, { tick: "start" })],
  ["The next damage spell you cast this minute does all it can.", async () => { H.c.surgeMax = true; }],
  ["Your age changes by several years.", async (ctx) => ctx.log(Math.random() < 0.5 ? "You feel oddly spry." : "Your knees file a complaint.")],
  ["Flumphs drift in. They're frightened of you, and of everything.", surgeSummon("Flumph", { hp: 7, ac: 12, damage: [1, 4, 2], type: "acid", flies: true, look: "spirit", creature: "aberration" })],
  ["You regain 2d10 HP.", async () => H.heal(player, H.roll(2, 10), "Wild Magic")],
  ["You become a potted plant until your next turn.", async () => buffHero("plant", "Potted plant", 1, { vulnerable: ["all"], noActions: true, noReactions: true, speedZero: true }, { tick: "start" })],
  ["For a minute, you can blink 20 ft on your turns.", async () => buffHero("blink", "Blinking", 10)],
  ["You begin to float.", async (ctx) => { player.flies = true; buffHero("levitate", "Floating", 10, {}, { onEnd: () => { player.flies = false; } }); ctx.log("Down is more of a suggestion."); }],
  ["A unicorn steps out of nowhere on your side.", surgeSummon("Unicorn", { hp: 67, ac: 12, damage: [2, 8, 4], type: "radiant", speed: 50, look: "steed", creature: "celestial" })],
  ["You can't speak. Pink bubbles come out instead.", async () => { fxPuffs(player.x, player.y - 40, "#ff9ad8", 16, 12, 30); buffHero("bubbles", "Bubbles", 10, {}); }],
  ["A shield of force hangs about you: +2 AC, and Magic Missile can't touch you.", async () => buffHero("shield", "Spectral shield", 10, { acBonus: 2 })],
  ["Drink won't touch you for days.", async () => player.exhaustion && (player.exhaustion -= 1)],
  ["Your hair falls out. It'll be back by tomorrow.", async () => { fxPuffs(player.x, player.y - 44, "#6a4a2a", 14, 8, 26); }],
  ["Anything you touch bursts into flame, for a minute.", async () => buffHero("flame", "Fiery touch", 10, { weaponHit: { dice: [1, 6], type: "fire" } })],
  ["You get your lowest spent spell slot back.", async (ctx) => { const full = slotTableFor(); const level = full.findIndex((n, i) => i > 0 && (player.res.slots?.[i] || 0) < n); if (level > 0) { player.res.slots[level] += 1; ctx.log(`A level ${level} slot fills again.`); } }],
  ["You have to shout. Everything. For a minute.", async (ctx) => ctx.log("\u201cWHAT?\u201d you say, at the top of your lungs.")],
  ["Fog rolls out from you.", async () => addZone({ castId: "feat:surgefog", name: "Fog", tiles: sphereTiles(entTile(player), 20), style: "fog", color: "#d8dce4", blocksSight: true, rounds: 5 })],
  ["Lightning leaps to up to three creatures near you.", async (ctx) => { for (const foe of H.foes(30).slice(0, 3)) { fxFlash("#d8e4ff", 0.15); await H.hurt(foe, H.roll(4, 10), "lightning", ctx.spell.name); } }],
  ["Something enormous and unseen takes notice of you. You're frightened.", async () => addStatus(player, "frightened", { castId: "feat:surge", rounds: 1 })],
  ["Everyone within 30 ft turns invisible.", async () => { for (const ent of [player, ...H.around(player, 30, "all")]) addStatus(ent, "invisible", { castId: "feat:surge", rounds: 10, data: { breakOnAct: true } }); }],
  ["For a minute, you resist every kind of damage.", async () => buffHero("resist", "Hard to hurt", 10, { resist: ["all"] })],
  ["Someone nearby is poisoned, for no reason at all.", async (ctx) => { const foe = nearestTo(60); if (foe) { addStatus(foe, "poisoned", { source: player, castId: "feat:surge", rounds: 10 }); ctx.log(`${foe.kind} goes green.`); } }],
  ["You glow: bright light all round, and anyone beside you is blinded.", async () => { fxFlash("#fff7d0", 0.5); for (const foe of H.foes(5)) addStatus(foe, "blinded", { source: player, castId: "feat:surge", rounds: 1 }); }],
  ["You turn into a sheep. Briefly.", async (ctx) => { if (typeof takeForm === "function") { takeForm("sheep"); ctx.log("Baa."); } }],
  ["Butterflies and petals fill the air, and nobody can aim.", async () => { fxPuffs(player.x, player.y - 30, "#ffb0d8", 26, 30, 40); for (const ent of [player, ...H.foes(30)]) H.status(ent, "petals", { name: "Petals", rounds: 1, mods: { attackDis: "petals" } }); }],
  ["You can take one more action, right now.", async () => { if (H.c) H.c.eco.action += 1; }],
  ["Everyone within 30 ft takes 1d10 necrotic, and you heal for all of it.", async (ctx) => { let sum = 0; for (const foe of H.foes(30)) sum += await H.hurt(foe, H.roll(1, 10), "necrotic", ctx.spell.name); if (sum) await H.heal(player, sum, ctx.spell.name); }],
  ["Mirror images of you appear.", async () => surgeCast("mirror_image", { targets: [player] })],
  ["You fly, for a minute.", async () => { player.flies = true; buffHero("fly", "Flying", 10, { speedBonus: 30 }, { onEnd: () => { player.flies = false; } }); }],
  ["You turn invisible until you attack.", async () => addStatus(player, "invisible", { castId: "feat:surge", rounds: 10, source: player, data: { breakOnAct: true } })],
  ["If you fall in the next minute, you come straight back.", async () => { H.c.surgeLife = true; buffHero("life", "Borrowed life", 10); }],
  ["You grow a size.", async () => { buffHero("big", "Enlarged", 10, { saveAdv: ["str"], weaponHit: { dice: [1, 4] } }); H.c.surgeBig = true; }],
  ["You, and everyone within 30 ft, can be hurt by blades more easily.", async () => { for (const ent of [player, ...H.around(player, 30, "all")]) H.status(ent, "surge_vuln", { name: "Thin-skinned", rounds: 10, mods: { vulnerable: ["piercing"] } }); }],
  ["Faint music plays wherever you are, for a minute.", async () => { fxPuffs(player.x, player.y - 40, "#ffd36b", 10, 10, 30); buffHero("music", "Theme music", 10, { saveBonus: 1 }); }],
  ["You get all your sorcery points back.", async () => { player.res.sorcery = featMax("sorcery"); }],
];

async function wildSurge(why = "Wild Magic Surge") {
  if (!H.fighting) return;
  const ctx = surge(H.ctx("Wild Magic", "cha", "#d68cff", "#ffffff"));
  const draw = () => H.roll(1, 100);
  let roll = draw();
  if (H.lv >= 14 && H.has("wildmagic") && player.classId === "sorcerer") {
    const other = draw();
    const row = (n) => WILD_SURGES[Math.ceil(n / 2) - 1][0];
    const pick = await H.ask("Controlled Chaos", "Two surges, and you choose.", [{ value: roll, label: `${roll}: ${row(roll)}` }, { value: other, label: `${other}: ${row(other)}` }]);
    if (pick) roll = pick;
  }
  const [text, run] = WILD_SURGES[Math.ceil(roll / 2) - 1];
  fxSwirl(player.x, player.y, { color: "#d68cff", glow: "#7cf0ff" });
  fxFlash("#d68cff", 0.25);
  fxFloat("Wild Magic!", "#e8a8ff", player.x, player.y - 78, 22);
  combatSound("power");
  appendCombatLog(`${why} (${roll}): ${text}`);
  await combatWait(0.5);
  try {
    await run(ctx);
  } catch (error) {
    console.error("Wild surge failed", roll, error);
  }
  await settleDyingFoes();
  updateHud();
  updateCombatPanel();
}

const WILD_FX = {
  pools: { tides: [1, "long"] },
  acts: [
    { label: "Tides of Chaos", icon: "✺", cost: "free", pool: "tides", text: "Advantage on your next attack. While it's spent, any spell you cast with a slot is sure to surge, and that gives it back.", run: async (ctx) => { H.c.edge = "Tides of Chaos"; H.c.edgeTarget = null; H.status(player, "tides", { name: "Tides of Chaos", icon: "✺", color: "#d68cff", rounds: 1, mods: { saveAdv: "all" } }); ctx.log("Luck runs your way, for now."); } },
    { ...blinkAct("Surge Blink", 20, { once: "turn" }), show: () => H.on(player, "surge_blink") },
  ],
  cast: async (ctx, entry) => {
    if (!H.fighting || ctx.spell.level < 1 || entry.source === "Wild Magic") return;
    const owed = !H.left("tides");
    if (owed) H.give("tides");
    if (owed || H.roll(1, 20) === 1) await wildSurge();
  },
  turnStart: async () => {
    if (H.on(player, "surge_regen")) await H.heal(player, 5, "Wild Magic");
    if (H.on(player, "surge_again")) await wildSurge("Surging still");
  },
  spellRoll: (ctx, dice, o) => { if (H.c?.surgeMax && o.type && !o.heal) { H.c.surgeMax = false; o.max = true; o.maxWhy = "Wild Magic"; } },
  survive: { name: "Borrowed Life", if: () => H.c.surgeLife, hp: () => { H.c.surgeLife = false; return H.roll(4, 10); } },
  fightEnd: () => { player.flies = false; },
};

// ------------------------------------------------------------------ Sorcerer

const DRAGON_LINES = Object.fromEntries([["black", "Black", "acid"], ["blue", "Blue", "lightning"], ["brass", "Brass", "fire"], ["bronze", "Bronze", "lightning"], ["copper", "Copper", "acid"], ["gold", "Gold", "fire"], ["green", "Green", "poison"], ["red", "Red", "fire"], ["silver", "Silver", "cold"], ["white", "White", "cold"]].map(([id, name, type]) => [id, { name, text: capitalize(type), type }]));
const bloodType = () => DRAGON_LINES[H.pick("bloodline")[0]]?.type || "fire";
const MOONS = {
  full: { name: "Full Moon", text: "Shield, Lesser Restoration and light; your friends' saves are steadier.", spells: ["shield", "lesser_restoration", "dispel_magic", "death_ward", "rarys_telepathic_bond"], fx: { allyMods: (ent) => (H.gap(ent) <= 30 ? { saveBonus: 1 } : null) } },
  new: { name: "New Moon", text: "Ray of Sickness, Blindness and vampires' magic; advantage on Stealth.", spells: ["ray_of_sickness", "blindness_deafness", "vampiric_touch", "confusion", "hold_monster"], fx: { skillAdv: ["stealth"] } },
  crescent: { name: "Crescent Moon", text: "Color Spray, Alter Self and illusions; you resist necrotic and radiant.", spells: ["color_spray", "alter_self", "phantom_steed", "hallucinatory_terrain", "mislead"], fx: { resist: ["necrotic", "radiant"] } },
};
const sorc = (label, icon, n, o) => ({ label, icon, pool: "sorcery", n, ability: "cha", ...o });

defineSubclasses("sorcerer", {
  aberrant: { name: "Aberrant Mind", source: "Tasha's Cauldron", blurb: "Something got in, and liked it there.", spells: { 1: ["dissonant_whispers", "arms_of_hadar"], 3: ["calm_emotions", "detect_thoughts"], 5: ["hunger_of_hadar", "sending"], 7: ["evards_black_tentacles", "compulsion"], 9: ["rarys_telepathic_bond", "telekinesis"] }, features: [
    [1, "Telepathic Speech", "You speak mind to mind: advantage on Insight.", { skillAdv: ["insight"], atWill: ["message"] }],
    [6, "Psionic Sorcery", "Cast your psionic spells with sorcery points instead of slots: as many as the spell's level.", { costedPool: "sorcery", costed: () => ["dissonant_whispers", "arms_of_hadar", "calm_emotions", "detect_thoughts", ...(H.lv >= 5 ? ["hunger_of_hadar"] : []), ...(H.lv >= 7 ? ["evards_black_tentacles", "compulsion"] : []), ...(H.lv >= 9 ? ["telekinesis"] : [])].map((id) => [id, SPELLS[id].level, SPELLS[id].level]) }],
    [6, "Psychic Defenses", "Resistance to psychic, and advantage on saves against charm and fear.", { resist: ["psychic"], saveAdv: ["wis"] }],
    [14, "Revelation in Flesh", "Bonus action, 1 point: your body changes for ten minutes. You fly, see the unseen, and slip any hold.", { acts: [sorc("Revelation in Flesh", "☉", 1, { cost: "bonus", run: async () => { player.flies = true; H.status(player, "revelation", { name: "Revelation in Flesh", rounds: 100, mods: { condImmune: ["grappled", "restrained"], attackBonus: 1 }, onEnd: () => { player.flies = false; } }); } })], fightEnd: () => { player.flies = false; } }],
    [18, "Warping Implosion", "Action, once a day: teleport 120 ft, and everything within 30 ft of where you were is dragged in for 3d10 force (Strength save for half).", { pools: { implosion: [1, "long"] }, acts: [blinkAct("Warping Implosion", 120, { cost: "action", pool: "implosion", color: "#b08cff", arrive: async (ctx, from) => { const caught = creaturesOnTiles(sphereTiles(from, 30)).filter((e) => entSide(e) === "foe"); fxExplosion(from.tx * TILE + 20, from.ty * TILE + 20, TILE * 4, { color: "#5a2a8a", glow: "#e8a8ff" }, { shake: 12 }); for (const e of caught) await pushCreature(e, 30, from, { pull: true }); await H.blast(ctx, caught, { save: "str", dice: [3, 10], type: "force" }); } })] }],
  ] },
  clockwork: { name: "Clockwork Soul", source: "Tasha's Cauldron", blurb: "Order runs in your blood, and keeps time.", spells: { 1: ["alarm", "protection_from_evil_and_good"], 3: ["aid", "lesser_restoration"], 5: ["dispel_magic", "protection_from_energy"], 7: ["freedom_of_movement", "fabricate"], 9: ["greater_restoration", "wall_of_force"] }, features: [
    [1, "Restore Balance", "Reaction, proficiency bonus times a day: advantage or disadvantage within 60 ft comes to nothing. A foe's roll against you with advantage is taken again.", { pools: { balance: [() => H.pb, "long"] }, guard: { name: "Restore Balance", text: "Even the odds, and make it roll again?", pool: "balance", run: (i) => { i.reroll = true; } } }],
    [6, "Bastion of Law", "Action, 1 to 5 sorcery points: that many d8s of warding on you or a friend.", { acts: [sorc("Bastion of Law", "◈", 1, { target: "creature", affects: "ally", range: 30, run: async (ctx, { targets }) => { const n = 1 + Math.min(4, H.left("sorcery")); H.spend("sorcery", n - 1); H.temp(targets[0], H.roll(n, 8)); ctx.log(`${n}d8 of order stand between ${H.name(targets[0])} and harm.`); } })] }],
    [14, "Trance of Order", "Bonus action, once a day: for a minute no attack on you has advantage, and your own d20s never fall below 10.", { pools: { trance: [1, "long"] }, acts: [{ label: "Trance of Order", icon: "⚙", cost: "bonus", pool: "trance", run: async () => H.status(player, "trance", { name: "Trance of Order", icon: "⚙", rounds: 10 }) }], d20: (r) => { if (H.fighting && H.on(player, "trance")) r.min = 10; }, foeEdges: (e) => { if (e.target === player && H.on(player, "trance")) e.adv.length = 0; } }],
    [18, "Clockwork Cavalcade", "Action, once a day: spirits of order sweep a 30-ft cube. They heal 100 HP among your side, and end spells on your foes.", { pools: { cavalcade: [1, "long"] }, acts: [{ label: "Clockwork Cavalcade", icon: "⚙", pool: "cavalcade", run: async (ctx) => { let left = 100; for (const ent of H.allies(30, true)) { const n = Math.min(left, ent.maxHp - ent.hp); if (n > 0) { await H.heal(ent, n, ctx.spell.name); left -= n; } } } }] }],
  ] },
  divinesoul: { name: "Divine Soul", source: "Xanathar's Guide", blurb: "A god had a hand in you.", spells: { 1: ["cure_wounds", "bless"] }, features: [
    [1, "Divine Magic", "Learn spells from the cleric's list as well as your own."],
    [1, "Favored by the Gods", "Once per short rest: 2d4 on a save you failed or an attack that missed.", { pools: { favored: [1, "short"] }, resave: { name: "Favored by the Gods", pool: "favored", add: () => H.roll(2, 4) }, rescue: { name: "Favored by the Gods", text: "Add 2d4?", pool: "favored", best: 8, bonus: () => H.roll(2, 4) } }],
    [6, "Empowered Healing", "Low healing dice are rolled again, for a few HP more.", { spellRoll: (ctx, dice, o) => { if (o.heal) o.flat += Math.ceil(dice[0] * 1.2); } }],
    [14, "Otherworldly Wings", "Bonus action: wings of light. You fly.", { acts: [{ label: "Wings", icon: "♆", cost: "bonus", if: () => (player.flies ? "Already aloft." : ""), run: async () => { player.flies = true; H.status(player, "wings", { name: "Otherworldly Wings", rounds: null }); } }], fightEnd: () => { player.flies = false; } }],
    [18, "Unearthly Recovery", "Bonus action, once a day, below half HP: heal half your maximum.", { pools: { unearthly: [1, "long"] }, acts: [{ label: "Unearthly Recovery", icon: "✚", cost: "bonus", pool: "unearthly", if: () => (player.hp <= player.maxHp / 2 ? "" : "Only below half your HP."), run: async (ctx) => H.heal(player, Math.floor(player.maxHp / 2), ctx.spell.name) }] }],
  ] },
  draconic: { name: "Draconic Bloodline", source: "Player's Handbook", blurb: "Somewhere back there was a dragon.", features: [
    [1, "Dragon Ancestor", "Your line's element, and advantage on Charisma checks when you lean on the name: Persuasion.", { choose: { key: "bloodline", label: "Ancestor", options: DRAGON_LINES }, skillAdv: ["persuasion"] }],
    [1, "Draconic Resilience", "1 more HP a level, and scales: AC is 13 + Dexterity without armor.", { hp: (level) => level, ac: () => 13 + H.mod("dex") }],
    [6, "Elemental Affinity", "Add your Charisma modifier to spells of your element, and resist it.", { resist: () => [bloodType()], spellRoll: (ctx, dice, o) => { if (o.type === bloodType() && !ctx.affinity) { ctx.affinity = true; o.flat += H.plus("cha"); } } }],
    [14, "Dragon Wings", "Bonus action: wings. You fly.", { acts: [{ label: "Dragon Wings", icon: "♆", cost: "bonus", if: () => (player.flies ? "Already aloft." : ""), run: async () => { player.flies = true; H.status(player, "wings", { name: "Dragon Wings", rounds: null }); } }], fightEnd: () => { player.flies = false; } }],
    [18, "Draconic Presence", "Action, 5 points: awe or terror to 60 ft for a minute (Wisdom save).", { acts: [sorc("Draconic Presence", "♛", 5, { target: "burst", radius: 60, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "frightened", rounds: 10, repeat: "end", tags: ["fear"] }) })] }],
  ] },
  lunar: { name: "Lunar Sorcery", source: "Dragonlance", blurb: "Your magic waxes and wanes.", features: [
    [1, "Lunar Embodiment", "The phase you stand under gives you spells, always ready, and something of its nature.", { choose: { key: "moon", label: "Phase", options: MOONS }, spells: () => { const s = MOONS[H.pick("moon")[0]].spells; return { 1: [s[0]], 3: [s[1]], 5: [s[2]], 7: [s[3]], 9: [s[4]] }; } }],
    [1, "Moon Fire", "You know Sacred Flame, and it can burn two foes side by side.", { atWill: ["sacred_flame"], cast: async (ctx) => { const t = ctx.targets[0]; if (ctx.spell.id === "sacred_flame" && t && t !== player) { const o = H.around(t, 5, "foes")[0]; if (o) await H.blast(ctx, [o], { save: "dex", dice: [ctx.tier, 8], type: "radiant", half: false }); } } }],
    [6, "Lunar Boons", "Metamagic comes cheaper: one sorcery point back whenever you cast a spell of 3rd level or higher.", { cast: async (ctx) => { if (ctx.level >= 3) H.give("sorcery"); } }],
    [6, "Waxing and Waning", "Change phase as a bonus action, for 1 point.", { acts: [sorc("Change Phase", "☾", 1, { cost: "bonus", run: async (ctx) => { const way = await H.ask("Change Phase", "Which moon?", Object.entries(MOONS).map(([value, m]) => ({ value, label: m.name }))); if (way) { (player.record.picks ||= {}).moon = [way]; ctx.log(`The ${MOONS[way].name.toLowerCase()} rises in you.`); } } })] }],
    [14, "Lunar Empowerment", "Full: attacks and Wisdom saves with an edge. New: hard to hit in the dark. Crescent: harder to hurt.", { mods: () => ({ full: { attackBonus: 1, saveAdv: ["wis"] }, new: { attackedDis: "New Moon" }, crescent: { acBonus: 1 } }[H.pick("moon")[0]]) }],
    [18, "Lunar Phenomenon", "Bonus action, once a day. Full: foes near you are blinded and a friend healed 3d8. New: 3d10 necrotic and no moving. Crescent: teleport 60 ft, and resist everything for a round.", { pools: { phenomenon: [1, "long"] }, acts: [{ label: "Lunar Phenomenon", icon: "☾", cost: "bonus", pool: "phenomenon", ability: "cha", run: async (ctx) => { const m = H.pick("moon")[0]; if (m === "full") { await H.blast(ctx, H.foes(30), { save: "con", cond: "blinded" }); await H.heal(player, H.roll(3, 8), ctx.spell.name); } else if (m === "new") await H.blast(ctx, H.foes(30), { save: "dex", dice: [3, 10], type: "necrotic", cond: "restrained" }); else { const spot = freeTilesNear(entTile(player), 160, 8).pop(); if (spot) await ctx.teleport(player, spot); H.status(player, "crescent", { name: "Crescent", rounds: 1, mods: { resist: ["all"] } }); } } }] }],
  ] },
  shadow: { name: "Shadow Magic", source: "Xanathar's Guide", blurb: "You were dead, once, a little.", features: [
    [1, "Eyes of the Dark", "You see far in the dark; from 3rd level, Darkness for 2 sorcery points.", { darkvision: "superior", costedPool: "sorcery", costed: () => (H.lv >= 3 ? [["darkness", 2, 2]] : []) }],
    [1, "Strength of the Grave", "Once a day, about to fall: a Charisma save leaves you on 1 HP.", { pools: { grave: [1, "long"] }, survive: { name: "Strength of the Grave", pool: "grave", hp: () => 1, color: "#8a7ab0", if: () => heroSavingThrow("cha", 12, "Strength of the Grave").success } }],
    [6, "Hound of Ill Omen", "Bonus action, 3 points: a hound of shadow hunts one foe, which has disadvantage on saves against you while the hound is beside it.", { acts: [sorc("Hound of Ill Omen", "♞", 3, { cost: "bonus", target: "creature", range: 120, if: () => (H.petNow("Hound of Ill Omen") ? "It's already hunting." : ""), run: async (ctx, { targets }) => { await H.pet(ctx, { name: "Hound of Ill Omen", hp: 37, ac: 14, damage: [2, 6, 3], type: "piercing", speed: 50, look: "beast", lookOptions: { color: "#1c1826", glow: "#b08cff" } }, freeTilesNear(entTile(targets[0]), 1)[0]); } })], foeSaveDis: (ent) => { const h = H.fighting && H.petNow("Hound of Ill Omen"); return !!h && entGapFeet(h.ent, ent) <= 5; } }],
    [14, "Shadow Walk", "Bonus action: from shadow to shadow, 120 ft.", { acts: [blinkAct("Shadow Walk", 120, { color: "#5a4a7a", once: "turn" })] }],
    [18, "Umbral Form", "Bonus action, 6 points: a shadow for a minute: everything but force and radiant is halved.", { acts: [sorc("Umbral Form", "☽", 6, { cost: "bonus", run: async () => H.status(player, "umbral", { name: "Umbral Form", icon: "☽", rounds: 10, mods: { resist: ["acid", "bludgeoning", "cold", "fire", "lightning", "necrotic", "piercing", "poison", "psychic", "slashing", "thunder"] } }) })] }],
  ] },
  storm: { name: "Storm Sorcery", source: "Xanathar's Guide", blurb: "Born in a gale, and never quite set down.", features: [
    [1, "Wind Speaker", "The wind's own tongue: advantage on Nature.", { skillAdv: ["nature"] }],
    [1, "Tempestuous Magic", "After a spell of 1st level or higher, the wind carries you 10 ft untouched.", { cast: async (ctx) => { if (H.fighting && ctx.level > 0) { H.cutThrough(); H.move(10); } } }],
    [6, "Heart of the Storm", "Resistance to lightning and thunder; cast one, and foes within 10 ft take half your level as well.", { resist: ["lightning", "thunder"], cast: async (ctx) => { if (H.fighting && ctx.level > 0 && [ctx.spell.attack?.type, ctx.spell.save?.type, ctx.spell.damage?.type].some((t) => ["lightning", "thunder"].includes(t))) await H.blast(H.ctx("Heart of the Storm", "cha", "#9fb8ff"), H.foes(10), { flat: Math.floor(H.lv / 2), type: "lightning" }); } }],
    [6, "Storm Guide", "You tell the weather what to do: advantage on Survival.", { skillAdv: ["survival"] }],
    [14, "Storm's Fury", "Reaction: a foe that hits you in melee takes your level in lightning, and is thrown 20 ft (Strength save).", { hurt: async (d, f, info) => { if (f && info.melee && f.ent.hp > 0 && H.react()) { await H.hurt(f.ent, H.lv, "lightning", "Storm's Fury"); if (f.ent.hp > 0) await H.blast(H.ctx("Storm's Fury", "cha", "#9fb8ff"), [f.ent], { save: "str", push: 20 }); } } }],
    [18, "Wind Soul", "Immune to lightning and thunder, and you fly.", { immune: ["lightning", "thunder"], fightStart: async () => { player.flies = true; }, fightEnd: () => { player.flies = false; }, speed: 30 }],
  ] },
  wildmagic: { name: "Wild Magic", source: "Player's Handbook", blurb: "You don't cast spells so much as let them out.", features: [
    [1, "Wild Magic Surge", "Cast a spell with a slot, and one time in twenty magic gets away from you: a roll on a table of a hundred, from fireballs to potted plants.", WILD_FX],
    [1, "Tides of Chaos", "Take advantage on a roll whenever you like. After that, the next spell you cast with a slot is certain to surge, and gives this back."],
    [6, "Bend Luck", "2 sorcery points: 1d4 on a save you failed or an attack that missed, or off a blow about to land.", { rescue: { name: "Bend Luck", text: "2 points for 1d4?", pool: "sorcery", cost: 2, best: 4, bonus: () => H.roll(1, 4) }, resave: { name: "Bend Luck", pool: "sorcery", cost: 2, add: () => H.roll(1, 4) }, guard: { name: "Bend Luck", text: "2 points to take 1d4 off it?", pool: "sorcery", cost: 2, if: (i) => !i.crit && i.total - i.ac < 4, run: (i) => { i.hit = i.total - H.roll(1, 4) >= i.ac; } } }],
    [14, "Controlled Chaos", "Roll twice on the surge table, and choose."],
    [18, "Spell Bombardment", "Once a turn, a die that shows its highest on a damage roll is rolled again and added.", { spellRoll: (ctx, dice, o) => { if (o.type && !o.heal && !ctx.bombard) { ctx.bombard = true; const chance = 1 - ((dice[1] - 1) / dice[1]) ** dice[0]; if (Math.random() < chance) o.extra = [...(o.extra || []), { count: 1, sides: dice[1], label: "Spell Bombardment", color: "#7a3a9a" }]; } } }],
  ] },
});

// ------------------------------------------------------------------ Warlock

const curseOn = (ent) => H.on(ent, "hexcurse");
const GENIES = { dao: ["Dao", "bludgeoning", "sanctuary"], djinni: ["Djinni", "thunder", "thunderwave"], efreeti: ["Efreeti", "fire", "burning_hands"], marid: ["Marid", "cold", "fog_cloud"] };
const genieType = () => GENIES[H.pick("genie")[0]][1];

defineSubclasses("warlock", {
  archfey: { name: "The Archfey", source: "Player's Handbook", blurb: "Beautiful, ancient, and easily bored.", spells: { 1: ["faerie_fire", "sleep"], 3: ["calm_emotions", "phantasmal_force"], 5: ["blink", "plant_growth"], 7: ["dominate_beast", "greater_invisibility"], 9: ["dominate_person", "seeming"] }, features: [
    [1, "Fey Presence", "Action, once per short rest: foes within 10 ft make a Wisdom save or are charmed or frightened.", { pools: { presenceF: [1, "short"] }, acts: [{ label: "Fey Presence", icon: "✿", pool: "presenceF", target: "burst", radius: 10, color: "#b7f08a", run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "frightened", tags: ["fear"] }) }] }],
    [6, "Misty Escape", "Reaction, once per short rest: when you're hurt, vanish, and reappear up to 60 ft away.", { pools: { mistyE: [1, "short"] }, hurt: async (d, f) => { if (!H.left("mistyE") || !H.c.heroF.reaction || player.hp <= 0) return; if (await H.ask("Misty Escape", "Vanish?", [{ value: 1, label: "Vanish" }])) { H.react(); H.spend("mistyE"); const from = f ? entTile(f.ent) : entTile(player); const spot = freeTilesNear(entTile(player), 160, 8).sort((a, b) => tileGap(b, from) - tileGap(a, from))[0]; if (spot) await H.ctx("Misty Escape").teleport(player, spot); addStatus(player, "invisible", { castId: "feat:mistyE", rounds: 1, tick: "start", source: player, data: { breakOnAct: true } }); } } }],
    [10, "Beguiling Defenses", "Immune to charm, and whoever tries it is caught instead.", { condImmune: ["charmed"], saveAdv: ["wis"] }],
    [14, "Dark Delirium", "Action, once per short rest: a foe within 60 ft makes a Wisdom save or is lost in a dream for a minute.", { pools: { delirium: [1, "short"] }, acts: [{ label: "Dark Delirium", icon: "☾", pool: "delirium", target: "creature", range: 60, run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "incapacitated", rounds: 10, data: { endsOnDamage: true }, tags: ["charm"] }) }] }],
  ] },
  celestial: { name: "The Celestial", source: "Xanathar's Guide", blurb: "The light has terms and conditions.", spells: { 1: ["cure_wounds", "guiding_bolt"], 3: ["flaming_sphere", "lesser_restoration"], 5: ["daylight", "revivify"], 7: ["guardian_of_faith", "wall_of_fire"], 9: ["flame_strike", "greater_restoration"] }, features: [
    [1, "Bonus Cantrips", "You know Light and Sacred Flame.", { atWill: ["light", "sacred_flame"] }],
    [1, "Healing Light", "Bonus action: heal yourself or a friend within 60 ft from a pool of 1 + level d6s.", { pools: { hlight: [() => 1 + H.lv, "long"] }, acts: [{ label: "Healing Light", icon: "✚", cost: "bonus", pool: "hlight", target: "creature", affects: "ally", range: 60, color: "#ffe9a8", run: async (ctx, { targets }) => { const n = Math.min(H.plus("cha"), 1 + H.left("hlight"), 1 + Math.ceil((targets[0].maxHp - targets[0].hp) / 4)); H.spend("hlight", n - 1); await H.heal(targets[0], H.roll(n, 6), ctx.spell.name); } }] }],
    [6, "Radiant Soul", "Resistance to radiant; add your Charisma modifier to fire and radiant spells.", { resist: ["radiant"], spellRoll: (ctx, dice, o) => { if (["fire", "radiant"].includes(o.type) && !ctx.radsoul) { ctx.radsoul = true; o.flat += H.plus("cha"); } } }],
    [10, "Celestial Resilience", "After any rest, and at the start of a fight, you and your friends gain temporary HP.", { fightStart: async () => { H.temp(player, H.lv + H.mod("cha")); for (const ent of H.allies(60)) H.temp(ent, Math.floor(H.lv / 2) + H.mod("cha")); } }],
    [14, "Searing Vengeance", "Once a day, about to fall: you rise on half your HP in a blaze, 2d8 + Charisma radiant to foes within 30 ft, and they're blinded.", { pools: { searing: [1, "long"] }, survive: { name: "Searing Vengeance", pool: "searing", hp: () => player.maxHp / 2, run: async () => H.blast(H.ctx("Searing Vengeance", "cha", "#ffe9a8"), H.foes(30), { dice: [2, 8], flat: H.mod("cha"), type: "radiant", cond: "blinded" }) } }],
  ] },
  fathomless: { name: "The Fathomless", source: "Tasha's Cauldron", blurb: "It's a long way down, and something's home.", spells: { 1: ["create_or_destroy_water", "thunderwave"], 3: ["gust_of_wind", "silence"], 5: ["lightning_bolt", "sleet_storm"], 7: ["control_water", "evards_black_tentacles"], 9: ["bigbys_hand", "cone_of_cold"] }, features: [
    [1, "Tentacle of the Deeps", "Bonus action: a spectral tentacle does 1d8 cold (2d8 at 10th) at 60 ft and slows its target 10 ft, now and as a bonus action each turn.", { pools: { tentacle: [() => H.pb, "long"] }, acts: [{ label: "Tentacle", icon: "≀", cost: "bonus", target: "creature", range: 60, color: "#4ab0c8", if: () => (H.c?.tentacle || H.left("tentacle") ? "" : "Nothing left until you rest."), run: async (ctx, { targets }) => { if (!H.c.tentacle) { H.spend("tentacle"); H.c.tentacle = true; } const r = ctx.attackRoll(targets[0], { label: "Tentacle of the Deeps" }); await ctx.wait(0.3); if (r.hit) { await H.hurt(targets[0], H.roll((1 + H.tier(10)) * (r.crit ? 2 : 1), 8), "cold", "Tentacle"); H.status(targets[0], "tentacled", { name: "Dragged", rounds: 1, mods: { speedBonus: -10 } }); } } }] }],
    [1, "Gift of the Sea", "You breathe water and swim: 5 ft more speed.", { speed: 5 }],
    [6, "Oceanic Soul", "Resistance to cold.", { resist: ["cold"] }],
    [6, "Guardian Coil", "Reaction: your tentacle takes 1d8 off a hit on you or a friend (2d8 at 10th).", { guard: { name: "Guardian Coil", text: "Coil round it?", if: () => H.c.tentacle, run: (i) => { i.cut = H.roll(1 + H.tier(10), 8); } }, guardAlly: { name: "Guardian Coil", text: "Coil round it?", if: () => H.c.tentacle, run: (i) => { i.cut = H.roll(1 + H.tier(10), 8); } } }],
    [10, "Grasping Tentacles", "Evard's Black Tentacles once a day for nothing, with temporary HP equal to your level.", { daily: ["evards_black_tentacles"], cast: async (ctx) => { if (ctx.spell.id === "evards_black_tentacles") H.temp(player, H.lv); } }],
    [14, "Fathomless Plunge", "Action, once per short rest: you and yours are gone in a rush of water, and surface up to 60 ft off.", { pools: { plunge: [1, "short"] }, acts: [blinkAct("Fathomless Plunge", 60, { cost: "action", pool: "plunge", color: "#4ab0c8" })] }],
  ] },
  fiend: { name: "The Fiend", source: "Player's Handbook", blurb: "You read the contract. Most of it.", spells: { 1: ["burning_hands", "command"], 3: ["blindness_deafness", "scorching_ray"], 5: ["fireball", "stinking_cloud"], 7: ["fire_shield", "wall_of_fire"], 9: ["flame_strike", "hallow"] }, features: [
    [1, "Dark One's Blessing", "Drop a foe and gain Charisma modifier + level temporary HP.", { kill: async (foe, mine) => { if (mine) H.temp(player, H.plus("cha") + H.lv); } }],
    [6, "Dark One's Own Luck", "Once per short rest, 1d10 on a save you'd fail.", { pools: { luck: [1, "short"] }, resave: { name: "Dark One's Own Luck", pool: "luck", add: () => H.roll(1, 10) } }],
    [10, "Fiendish Resilience", "Resistance to a kind of damage you choose.", { choose: { key: "resilience", label: "Resistance", options: Object.fromEntries(["fire", "slashing", "piercing", "bludgeoning", "cold", "lightning", "necrotic", "poison", "psychic", "acid", "thunder", "radiant"].map((t) => [t, { name: capitalize(t), text: "", fx: { resist: [t] } }])) } }],
    [14, "Hurl Through Hell", "Once a day, with a hit: the foe goes somewhere terrible and comes back a turn later, 10d10 psychic worse.", { pools: { hell: [1, "long"] }, arms: { name: "Hurl Through Hell", text: "10d10 psychic.", pool: "hell", ability: "cha", after: async (ctx, t) => { if (t.hp <= 0) return; fxPillar(t.x, t.y, { color: "#ff4a1c", glow: "#ffd08a" }, { width: 26, height: 150, life: 0.8 }); if (H.type(t) !== "fiend") await H.hurt(t, H.roll(10, 10), "psychic", "Hurl Through Hell"); if (t.hp > 0) addStatus(t, "incapacitated", { source: player, castId: "feat:hell", rounds: 1 }); } } }],
  ] },
  genie: { name: "The Genie", source: "Tasha's Cauldron", blurb: "Your patron lives very well. You get the lamp.", spells: () => ({ 1: ["detect_evil_and_good", GENIES[H.pick("genie")[0]][2]], 3: ["phantasmal_force", { dao: "spike_growth", djinni: "gust_of_wind", efreeti: "scorching_ray", marid: "blur" }[H.pick("genie")[0]]], 5: ["create_food_and_water", { dao: "meld_into_stone", djinni: "wind_wall", efreeti: "fireball", marid: "sleet_storm" }[H.pick("genie")[0]]], 7: ["phantasmal_killer", { dao: "stone_shape", djinni: "greater_invisibility", efreeti: "fire_shield", marid: "control_water" }[H.pick("genie")[0]]], 9: ["creation", { dao: "wall_of_stone", djinni: "seeming", efreeti: "flame_strike", marid: "cone_of_cold" }[H.pick("genie")[0]]] }), features: [
    [1, "Genie's Vessel", "A lamp, ring or bottle, roomy inside. Once a turn, a hit does your proficiency bonus more of your patron's element.", { choose: { key: "genie", label: "Kind of genie", options: Object.fromEntries(Object.entries(GENIES).map(([id, [name, type]]) => [id, { name, text: capitalize(type) }])) }, hit: { name: "Genie's Wrath", once: "turn", flat: () => H.pb, type: () => genieType() }, cast: async (ctx) => { const t = ctx.targets[0]; if (H.fighting && ctx.spell.attack && t && t !== player && t.hp > 0 && H.once("rider:Genie's Wrath")) await H.hurt(t, H.pb, genieType(), "Genie's Wrath"); } }],
    [6, "Elemental Gift", "Resistance to your patron's element, and flight for ten minutes, a few times a day.", { resist: () => [genieType()], pools: { gift: [() => H.pb, "long"] }, acts: [{ label: "Elemental Gift", icon: "»", cost: "bonus", pool: "gift", run: async () => { player.flies = true; H.status(player, "gift", { name: "Flying", rounds: 100, mods: { speedBonus: 5 }, onEnd: () => { player.flies = false; } }); } }], fightEnd: () => { player.flies = false; } }],
    [10, "Sanctuary Vessel", "Ten minutes in the vessel is a rest: short rests heal your proficiency bonus more.", { rested: (kind) => { if (kind === "short" && player.hp < player.maxHp) H.heal(player, H.pb, "Sanctuary Vessel"); } }],
    [14, "Limited Wish", "Action, once a day: ask for a spell of 6th level or lower, from any list, and have it.", { pools: { wish: [1, "long"] }, acts: [{ label: "Limited Wish", icon: "✦", pool: "wish", run: async (ctx) => { const id = await H.ask("Limited Wish", "What do you ask for?", [{ value: "heal", label: "Heal" }, { value: "chain_lightning", label: "Chain Lightning" }, { value: "sunbeam", label: "Sunfire" }]); if (id === "heal") await H.heal(player, 70, ctx.spell.name); else if (id === "chain_lightning") { fxFlash("#d8e4ff", 0.3); await H.blast(ctx, H.foes(150).slice(0, 4), { save: "dex", dice: [10, 8], type: "lightning" }); } else await H.blast(ctx, H.foes(60), { save: "con", dice: [6, 8], type: "radiant", cond: "blinded" }); } }] }],
  ] },
  oldone: { name: "The Great Old One", source: "Player's Handbook", blurb: "It doesn't know you exist. It's better that way.", spells: { 1: ["dissonant_whispers", "tashas_hideous_laughter"], 3: ["detect_thoughts", "phantasmal_force"], 5: ["clairvoyance", "sending"], 7: ["dominate_beast", "evards_black_tentacles"], 9: ["dominate_person", "telekinesis"] }, features: [
    [1, "Awakened Mind", "You speak into minds: advantage on Insight, and Message whenever you like.", { skillAdv: ["insight"], atWill: ["message"] }],
    [6, "Entropic Ward", "Reaction, once per short rest: an attack on you rolls again with disadvantage; if it misses, you've advantage on your next.", { pools: { entropic: [1, "short"] }, guard: { name: "Entropic Ward", text: "Bend chance against it?", pool: "entropic", run: (i) => { i.reroll = true; H.c.edge = "Entropic Ward"; H.c.edgeTarget = i.foe; } } }],
    [10, "Thought Shield", "Resistance to psychic, and what hurts your mind hurts theirs.", { resist: ["psychic"], soak: ({ damage, type }) => { const foe = H.fighting && type === "psychic" && H.nearest(60); if (foe) void H.hurt(foe, Math.floor(damage / 2), "psychic", "Thought Shield"); return 0; } }],
    [14, "Create Thrall", "Action: a broken mind is yours. A foe at a quarter HP or less stops fighting you (Wisdom save).", { acts: [{ label: "Create Thrall", icon: "☉", target: "creature", range: 5, run: async (ctx, { targets }) => { if (targets[0].hp > targets[0].maxHp / 4) { ctx.log(`${targets[0].kind}'s will isn't broken yet.`); return; } await H.blast(ctx, targets, { save: "wis", cond: "charmed", rounds: 100 }); } }] }],
  ] },
  hexblade: { name: "The Hexblade", source: "Xanathar's Guide", blurb: "The sword chose you. It's still choosing.", spells: { 1: ["shield", "wrathful_smite"], 3: ["blur", "branding_smite"], 5: ["blink", "elemental_weapon"], 7: ["phantasmal_killer", "staggering_smite"], 9: ["banishing_smite", "cone_of_cold"] }, features: [
    [1, "Hex Warrior", "Trained in medium armor, shields and martial weapons; Charisma guides a one-handed weapon.", { armor: ["medium", "shield"], weapons: ["martial"], attackBonus: ({ weapon, style }) => (weapon && !weapon.twoHanded && !weapon.natural ? Math.max(0, H.mod("cha") - H.mod(weaponAttackAbility(weapon, style))) : 0), hit: { name: "Hex Warrior", if: (b) => b.weapon && !b.weapon.twoHanded && !b.weapon.natural, flat: (b) => Math.max(0, H.mod("cha") - H.mod(b.ability)) } }],
    [1, "Hexblade's Curse", "Bonus action, once per short rest: a cursed foe takes your proficiency bonus more from you, you crit it on 19, and its death heals you.", { pools: { hexcurse: [1, "short"] }, acts: [{ label: "Hexblade's Curse", icon: "☠", cost: "bonus", pool: "hexcurse", target: "creature", range: 30, color: "#8a5ab0", run: async (ctx, { targets }) => H.status(targets[0], "hexcurse", { name: "Hexblade's Curse", icon: "☠", color: "#8a5ab0", rounds: 10 }) }], hit: { name: "Hexblade's Curse", if: (b) => curseOn(b.target), flat: () => H.pb }, spellRoll: (ctx, dice, o) => { if (o.type && !o.heal && ctx.targets[0] && ctx.targets[0] !== player && curseOn(ctx.targets[0])) o.flat += H.pb; }, critOn: (t) => (t && curseOn(t) ? 19 : 20), kill: async (foe) => { if ((foe.statuses || []).some((s) => s.id === "hexcurse") || H.c.cursedNow === foe) await H.heal(player, H.lv + H.plus("cha"), "Hexblade's Curse"); }, struck: async (b) => { if (curseOn(b.target)) H.c.cursedNow = b.target; } }],
    [6, "Accursed Specter", "Once a day, a slain foe's spirit rises to fight for you.", { pools: { specter: [1, "long"] }, kill: async (foe, mine) => { if (mine && H.left("specter") && aliveFoes().length && !H.petNow("Accursed Specter")) { H.spend("specter"); await H.pet(H.ctx("Accursed Specter"), { name: "Accursed Specter", hp: 22 + Math.floor(H.lv / 2), ac: 12, attackBonus: 4 + H.mod("cha"), damage: [3, 6, 0], type: "necrotic", speed: 50, flies: true, look: "undead", creature: "undead" }, entTile(foe)); } } }],
    [10, "Armor of Hexes", "Reaction, taken for you: half the time, a cursed foe's hit simply misses.", { guard: { name: "Armor of Hexes", auto: true, if: (i) => curseOn(i.foe) && Math.random() < 0.5, run: (i) => { i.hit = false; } } }],
    [14, "Master of Hexes", "When a cursed foe dies, the curse leaps to another.", { kill: async (foe) => { const next = H.nearest(30); if (H.c.cursedNow === foe && next) H.status(next, "hexcurse", { name: "Hexblade's Curse", icon: "☠", color: "#8a5ab0", rounds: 10 }); } }],
  ] },
  undead: { name: "The Undead", source: "Van Richten's Guide", blurb: "Death made an exception, and then an offer.", spells: { 1: ["bane", "false_life"], 3: ["blindness_deafness", "phantasmal_force"], 5: ["phantom_steed", "speak_with_dead"], 7: ["death_ward", "greater_invisibility"], 9: ["antilife_shell", "cloudkill"] }, features: [
    [1, "Form of Dread", "Bonus action, proficiency bonus times a day: a minute of horror. 1d10 + level temporary HP, no fear, and once a turn whoever you hit makes a Wisdom save or is frightened.", { pools: { dread: [() => H.pb, "long"] }, acts: [{ label: "Form of Dread", icon: "☠", cost: "bonus", pool: "dread", if: () => (H.on(player, "dread") ? "You're already wearing it." : ""), run: async (ctx) => { H.temp(player, H.roll(1, 10) + H.lv); H.status(player, "dread", { name: "Form of Dread", icon: "☠", color: "#8a9a8a", rounds: 10, mods: { condImmune: ["frightened"] } }); ctx.log("What they see now is not you."); } }], struck: async (b) => { if (b.target.hp > 0) await dreadStrike(b.target); }, cast: async (ctx) => { const t = ctx.targets[0]; if (ctx.spell.attack && t && t !== player && t.hp > 0) await dreadStrike(t); } }],
    [6, "Grave Touched", "In dread, your hits do a die of necrotic more; you need no food or air.", { hit: { name: "Grave Touched", once: "turn", if: () => H.on(player, "dread"), dice: [1, 8], type: "necrotic" } }],
    [10, "Necrotic Husk", "Resistance to necrotic (immunity in dread). Once a day, about to fall: 1 HP, and 2d10 + level necrotic to everyone near.", { mods: () => (H.on(player, "dread") ? { immune: ["necrotic"] } : null), resist: ["necrotic"], pools: { husk: [1, "long"] }, survive: { name: "Necrotic Husk", pool: "husk", hp: () => 1, color: "#8a9a8a", run: async () => H.blast(H.ctx("Necrotic Husk", "cha", "#7fd27a"), H.foes(30), { dice: [2, 10], flat: H.lv, type: "necrotic" }) } }],
    [14, "Spirit Projection", "Action, once a day: your spirit fights outside your body for the fight. You fly, blades are halved, and necrotic you deal heals you.", { pools: { spiritp: [1, "long"] }, acts: [{ label: "Spirit Projection", icon: "☾", pool: "spiritp", run: async () => { player.flies = true; H.status(player, "projection", { name: "Spirit Projection", icon: "☾", rounds: 100, mods: { resist: ["bludgeoning", "piercing", "slashing"] }, onEnd: () => { player.flies = false; } }); } }], struck: async (b, dealt) => { if (H.on(player, "projection") && dealt && H.once("projheal")) await H.heal(player, Math.floor(dealt / 4), "Spirit Projection"); }, fightEnd: () => { player.flies = false; } }],
  ] },
  undying: { name: "The Undying", source: "Sword Coast Guide", blurb: "It found a way out. It's showing you the door.", spells: { 1: ["false_life", "ray_of_sickness"], 3: ["blindness_deafness", "silence"], 5: ["feign_death", "speak_with_dead"], 7: ["aura_of_life", "death_ward"], 9: ["contagion", "legend_lore"] }, features: [
    [1, "Among the Dead", "You know Spare the Dying. Undead must make a Wisdom save to attack you, or lose the attack.", { atWill: ["spare_the_dying"], guard: { name: "Among the Dead", auto: true, free: true, once: "round", if: (i) => H.type(i.foe) === "undead" && !foeSavingThrow(i.foe, "wis", spellSaveDcFor("cha"), "Among the Dead").saved, run: (i) => { i.hit = false; } } }],
    [6, "Defy Death", "Once a day, about to fall: 1d8 + Constitution HP instead.", { pools: { defy: [1, "long"] }, survive: { name: "Defy Death", pool: "defy", hp: () => H.roll(1, 8) + H.plus("con") } }],
    [10, "Undying Nature", "No need of breath, food or much sleep: advantage on Constitution saves.", { saveAdv: ["con"] }],
    [14, "Indestructible Life", "Bonus action, once per short rest: 1d8 + level HP.", { pools: { indestructible: [1, "short"] }, acts: [{ label: "Indestructible Life", icon: "✚", cost: "bonus", pool: "indestructible", run: async (ctx) => H.heal(player, H.roll(1, 8) + H.lv, ctx.spell.name) }] }],
  ] },
});

async function dreadStrike(target) {
  if (H.on(player, "dread") && H.once("dread")) await H.blast(H.ctx("Form of Dread", "cha", "#8a9a8a"), [target], { save: "wis", cond: "frightened", rounds: 1, tags: ["fear"] });
}

// ------------------------------------------------------------------ Wizard

const isSchool = (ctx, school) => ctx.spell.school === school && ctx.level > 0;
const savant = (school) => [2, `${capitalize(school)} Savant`, `Copying ${school} spells comes easily: advantage on Arcana.`, { skillAdv: ["arcana"] }];
const BLADESONG = "bladesong";
const TRANSMUTER = {
  darkvision: { name: "Darkvision", text: "See in the dark.", fx: { darkvision: true } },
  speed: { name: "Swiftness", text: "+10 ft of speed.", fx: { speed: 10 } },
  con: { name: "Endurance", text: "Proficiency in Constitution saves.", fx: { saves: ["con"] } },
  fire: { name: "Resist Fire", text: "", fx: { resist: ["fire"] } }, cold: { name: "Resist Cold", text: "", fx: { resist: ["cold"] } }, lightning: { name: "Resist Lightning", text: "", fx: { resist: ["lightning"] } }, acid: { name: "Resist Acid", text: "", fx: { resist: ["acid"] } }, thunder: { name: "Resist Thunder", text: "", fx: { resist: ["thunder"] } },
};
// Ward and other pools of points that soak damage.
const wardMax = () => 2 * H.lv + H.mod("int");

function portentDice() {
  const list = (player.res.sub ||= {}).portentDice ||= Array.from({ length: 2 + H.tier(14) }, () => H.roll(1, 20));
  return list;
}

defineSubclasses("wizard", {
  abjuration: { name: "School of Abjuration", source: "Player's Handbook", blurb: "The best defence.", features: [
    savant("abjuration"),
    [2, "Arcane Ward", "Your first abjuration of the day raises a ward of 2 × level + Intelligence HP that takes damage before you do. Each more adds twice its level.", { cast: async (ctx) => { if (!isSchool(ctx, "abjuration")) return; const sub = (player.res.sub ||= {}); sub.ward = sub.wardUp ? Math.min(wardMax(), (sub.ward || 0) + 2 * ctx.level) : wardMax(); sub.wardUp = true; fxShockwave(player.x, player.y, "#9ab8ff", TILE); H.say(`Arcane Ward: ${sub.ward} HP.`); }, soak: ({ damage }) => { const sub = player.res.sub || {}; const cut = Math.min(sub.ward || 0, damage); if (cut) sub.ward -= cut; return cut; } }],
    [6, "Projected Ward", "Reaction: your ward takes a hit for a friend within 30 ft.", { guardAlly: { name: "Projected Ward", text: "Let your ward take it?", if: (i) => (player.res.sub?.ward || 0) > 0 && H.gap(i.victim) <= 30, run: (i) => { const sub = player.res.sub; i.cut = sub.ward; i.after = (cut) => { sub.ward = Math.max(0, sub.ward - cut); }; } } }],
    [10, "Improved Abjuration", "Add your proficiency bonus when your magic wrestles other magic: advantage on Arcana, and Dispel Magic is always ready.", { spells: { 10: ["dispel_magic", "counterspell"] } }],
    [14, "Spell Resistance", "Damage from spells is halved, and you've advantage on saves against them.", { soak: ({ damage, blow }) => (blow ? 0 : Math.floor(damage / 2)), saveAdv: ["dex", "con", "wis"] }],
  ] },
  bladesinging: { name: "Bladesinging", source: "Tasha's Cauldron", blurb: "Elven swordplay, set to a spell.", features: [
    [2, "Training in War and Song", "Trained in light armor, a one-handed weapon and Performance.", { armor: ["light"], weapons: ["rapier", "longsword", "shortsword", "scimitar"], skills: ["performance"] }],
    [2, "Bladesong", "Bonus action, proficiency bonus times a day: a minute of grace. Intelligence to AC, +10 ft, and advantage on Acrobatics.", { pools: { song: [() => H.pb, "long"] }, acts: [{ label: "Bladesong", icon: "♪", cost: "bonus", pool: "song", if: () => (H.on(player, BLADESONG) ? "You're already in it." : ["medium", "heavy"].includes(getEquippedItem("armor")?.armorType) || getEquippedItem("shield")?.type === "shield" ? "Not in heavy gear or with a shield." : ""), run: async () => { H.status(player, BLADESONG, { name: "Bladesong", icon: "♪", color: "#9ad8ff", rounds: 10, mods: { acBonus: H.plus("int"), speedBonus: 10 } }); H.ring("#9ad8ff"); } }] }],
    [6, "Extra Attack", "Attack twice; and a cantrip with your action leaves a bonus-action attack.", { extraAttack: true, ...warMagic(6) }],
    [10, "Song of Defense", "In the song, reaction: spend your lowest slot to take 5 off the damage per level.", { guard: { name: "Song of Defense", text: "Spend a slot to turn it aside?", pool: "slot", if: () => H.on(player, BLADESONG), run: (i) => { i.cut = 5 * lastSlotSpent; } } }],
    [14, "Song of Victory", "In the song, add your Intelligence modifier to melee damage.", { hit: { name: "Song of Victory", if: (b) => !b.ranged && H.on(player, BLADESONG), flat: () => H.plus("int") } }],
  ] },
  chronurgy: { name: "Chronurgy Magic", source: "Explorer's Guide to Wildemount", blurb: "You've already read this.", features: [
    [2, "Chronal Shift", "Reaction, twice a day: a roll that went wrong is made again. A hit on you, a missed attack, or a failed save.", { pools: { shift: [2, "long"] }, guard: { name: "Chronal Shift", text: "Wind it back?", pool: "shift", run: (i) => { i.reroll = true; } }, rescue: { name: "Chronal Shift", text: "Wind it back?", pool: "shift", reroll: true }, resave: { name: "Chronal Shift", pool: "shift" } }],
    [2, "Temporal Awareness", "Add your Intelligence modifier to initiative.", { init: () => H.plus("int") }],
    [6, "Momentary Stasis", "Action: a foe Large or smaller within 60 ft makes a Constitution save or is stopped in time until your next turn ends.", { pools: { stasis: [() => H.plus("int"), "long"] }, acts: [{ label: "Momentary Stasis", icon: "⌛", pool: "stasis", target: "creature", range: 60, color: "#9ad8ff", run: async (ctx, { targets }) => H.blast(ctx, targets.filter((t) => !H.big(t)), { save: "con", cond: "stunned", data: { endsOnDamage: true } }) }] }],
    [10, "Arcane Abeyance", "Hold a spell in a bead and let it go without a thought: once per short rest, a spell of 4th level or lower gives your action back.", { pools: { abeyance: [1, "short"] }, cast: async (ctx) => { if (H.fighting && ctx.level >= 1 && ctx.level <= 4 && H.left("abeyance") && H.c.eco.action < 1 && await H.ask("Arcane Abeyance", "Was that one from the bead? You get your action back.", [{ value: 1, label: "Yes" }])) { H.spend("abeyance"); H.c.eco.action += 1; } } }],
    [14, "Convergent Future", "Reaction: decide how a roll comes out. A blow at you misses; it costs you a level of exhaustion.", { guard: { name: "Convergent Future", text: "Choose the future where it missed, for a level of exhaustion?", if: () => (player.exhaustion || 0) < 2, run: (i) => { i.hit = false; player.exhaustion = (player.exhaustion || 0) + 1; } } }],
  ] },
  conjuration: { name: "School of Conjuration", source: "Player's Handbook", blurb: "Now it's here.", features: [
    savant("conjuration"),
    [2, "Minor Conjuration", "Any small thing you've seen, in your hand, for an hour: advantage on Sleight of Hand and Investigation.", { skillAdv: ["sleight", "investigation"] }],
    [6, "Benign Transposition", "Action: teleport 30 ft. Comes back when you rest, or cast a conjuration.", { pools: { transposition: [1, "long"] }, acts: [blinkAct("Benign Transposition", 30, { cost: "action", pool: "transposition" })], cast: async (ctx) => { if (isSchool(ctx, "conjuration")) H.give("transposition"); } }],
    [10, "Focused Conjuration", "Damage never breaks your concentration on a conjuration: Constitution saves have advantage.", { saveAdv: ["con"] }],
    [14, "Durable Summons", "What you summon has 30 temporary HP.", { turnEnd: async () => { for (const ent of H.allies(120)) if (ent.summon && !ent.durable) { ent.durable = true; H.temp(ent, 30); } } }],
  ] },
  divination: { name: "School of Divination", source: "Player's Handbook", blurb: "You knew they'd say that.", features: [
    savant("divination"),
    [2, "Portent", "Two d20s rolled each morning (three at 14th). Spend one in place of a roll: yours, as a free action, or a foe's next save.", { rested: (kind) => { if (kind === "long") portentDice(); }, acts: [
      { label: () => `Portent: yours (${portentDice().join(", ") || "none"})`, id: "feat:portent:me", icon: "☉", cost: "free", if: () => (portentDice().length ? (player.fatedDie ? "Already chosen." : "") : "None left today."), run: async (ctx) => { const n = await choosePortent("your next d20"); if (n) { player.fatedDie = n; ctx.log(`Your next roll will be a ${n}.`); } } },
      { label: "Portent: a foe's save", icon: "☉", cost: "free", target: "creature", range: 120, if: () => (portentDice().length ? "" : "None left today."), run: async (ctx, { targets }) => { const n = await choosePortent(`${targets[0].kind}'s next save`); if (n) { targets[0].saveTilt = { roll: n, why: "Portent" }; ctx.log(`${targets[0].kind}'s next save will be a ${n}.`); } } }] }],
    [6, "Expert Divination", "Cast a divination of 2nd level or higher and a lower slot comes back.", { cast: async (ctx) => { if (!isSchool(ctx, "divination") || ctx.level < 2) return; const full = slotTableFor(); for (let level = Math.min(5, ctx.level - 1); level >= 1; level -= 1) if ((player.res.slots[level] || 0) < (full[level] || 0)) { player.res.slots[level] += 1; H.say(`Expert Divination: a level ${level} slot comes back.`); return; } } }],
    [10, "The Third Eye", "Darkvision, sight of the unseen, and any script.", { darkvision: "superior", atWill: ["comprehend_languages"] }],
    [14, "Greater Portent", "Three dice, not two."],
  ] },
  enchantment: { name: "School of Enchantment", source: "Player's Handbook", blurb: "They'd love to help.", features: [
    savant("enchantment"),
    [2, "Hypnotic Gaze", "Action: a foe within 5 ft makes a Wisdom save or stands there, staring, while you hold it.", { acts: [{ label: "Hypnotic Gaze", icon: "☉", target: "creature", range: 5, color: "#e88ac8", run: async (ctx, { targets }) => H.blast(ctx, targets, { save: "wis", cond: "incapacitated", rounds: 2, data: { endsOnDamage: true }, tags: ["charm"], after: async (t) => H.status(t, "gazed", { name: "Hypnotised", rounds: 2, mods: { speedZero: true }, data: { endsOnDamage: true } }) }) }] }],
    [6, "Instinctive Charm", "Reaction: a foe about to hit you makes a Wisdom save, or hits its neighbour.", { guard: { name: "Instinctive Charm", text: "Suggest someone else?", if: (i) => H.around(i.foe, 10, "foes").length > 0, run: async (i) => { if (!foeSavingThrow(i.foe, "wis", spellSaveDcFor("int"), "Instinctive Charm", { tags: ["charm"] }).saved) { i.hit = false; const o = H.around(i.foe, 10, "foes")[0]; if (o) await H.hurt(o, H.roll(i.foe.damage?.[0] || 1, i.foe.damage?.[1] || 6) + (i.foe.damage?.[2] || 0), "slashing", "Instinctive Charm"); } } } }],
    [10, "Split Enchantment", "An enchantment aimed at one creature takes a second beside it.", { cast: async (ctx, entry) => { const t = ctx.targets[0]; if (!H.fighting || H.c.splitting || !isSchool(ctx, "enchantment") || ctx.targets.length !== 1 || !t || t === player || ctx.spell.target !== "creature") return; const o = H.around(t, 30, "foes")[0]; if (!o) return; H.c.splitting = true; try { await performSpell({ ...entry, use: "atWill" }, ctx.level, {}, { targets: [o] }); } finally { if (H.c) H.c.splitting = false; } } }],
    [14, "Alter Memories", "They don't remember it was you: advantage on Deception and Persuasion.", { skillAdv: ["deception", "persuasion"] }],
  ] },
  evocation: { name: "School of Evocation", source: "Player's Handbook", blurb: "Fire, but polite.", features: [
    savant("evocation"),
    [2, "Sculpt Spells", "Your evocations leave you and your friends unharmed.", { tune: (ctx) => { if (ctx.spell.school === "evocation" && !ctx.spell.heal) ctx.spare = true; } }],
    [6, "Potent Cantrip", "A foe that saves against your damaging cantrip still takes half.", { spellRoll: (ctx, dice, o) => { if (ctx.spell.level === 0 && o.type) o.flat += 1; }, cast: async (ctx) => { const t = ctx.targets[0]; if (H.fighting && ctx.spell.level === 0 && ctx.spell.save?.type && t && t !== player && t.hp > 0 && t.lastSaved) await H.hurt(t, Math.floor(H.roll(ctx.tier, 8) / 2), ctx.spell.save.type, "Potent Cantrip"); } }],
    [10, "Empowered Evocation", "Add your Intelligence modifier to one roll of any evocation.", { spellRoll: (ctx, dice, o) => { if (ctx.spell.school === "evocation" && !o.heal && !ctx.empowered) { ctx.empowered = true; o.flat += H.plus("int"); } } }],
    [14, "Overchannel", "Free: the next spell of 5th level or lower does all it can. The first each day is free; after that it hurts you.", { acts: [{ label: "Overchannel", icon: "✺", cost: "free", if: () => (H.c?.overchannel ? "Ready." : ""), run: async (ctx) => { H.c.overchannel = true; ctx.log("You open the channel all the way."); } }], spellRoll: (ctx, dice, o) => { if (H.c?.overchannel && ctx.level > 0 && ctx.level <= 5 && o.type && !o.heal) { ctx.overed = true; o.max = true; o.maxWhy = "Overchannel"; } }, cast: async (ctx) => { if (!ctx.overed || !H.c) return; H.c.overchannel = false; const sub = (player.res.sub ||= {}); const n = sub.overs = (sub.overs || 0) + 1; if (n > 1) await heroTakesSpellDamage(H.roll(n * ctx.level, 12), "necrotic", "Overchannel"); } }],
  ] },
  graviturgy: { name: "Graviturgy Magic", source: "Explorer's Guide to Wildemount", blurb: "What goes up is up to you.", features: [
    [2, "Adjust Density", "Action: a creature within 30 ft is made light (+10 ft, advantage on nothing heavy) or heavy (-10 ft, and it hits badly).", { acts: [{ label: "Adjust Density", icon: "▼", target: "creature", affects: "any", range: 30, run: async (ctx, { targets }) => { const t = targets[0]; const mine = entSide(t) === "hero"; H.status(t, "density", { name: mine ? "Light" : "Heavy", rounds: 10, mods: mine ? { speedBonus: 10 } : { speedBonus: -10, saveDis: ["dex"] } }); } }] }],
    [6, "Gravity Well", "Your spells move whoever they touch 5 ft.", { cast: async (ctx) => { if (H.fighting && ctx.level > 0) for (const t of ctx.targets) if (t !== player && t.hp > 0) await pushCreature(t, 5, entTile(player)); } }],
    [10, "Violent Attraction", "Reaction: a friend's hit lands 1d10 harder; and yours, once a turn.", { pools: { attraction: [() => H.plus("int"), "long"] }, hit: { name: "Violent Attraction", once: "turn", pool: "attraction", dice: [1, 10] }, spellRoll: (ctx, dice, o) => { if (ctx.spell.attack && o.type && H.left("attraction") && !ctx.attracted) { ctx.attracted = true; H.spend("attraction"); o.extra = [...(o.extra || []), { count: 1, sides: 10, label: "Violent Attraction", color: "#3a3a6a" }]; } } }],
    [14, "Event Horizon", "Action, once a day: for a minute foes starting within 30 ft make a Strength save or take 2d10 force and can't move.", { pools: { horizon: [1, "long"] }, acts: [{ label: "Event Horizon", icon: "●", pool: "horizon", run: async () => H.status(player, "horizon", { name: "Event Horizon", icon: "●", rounds: 10 }) }], foeStart: async (f) => { if (H.on(player, "horizon") && H.gap(f.ent) <= 30) await H.blast(H.ctx("Event Horizon", "int", "#5a5ab0"), [f.ent], { save: "str", dice: [2, 10], type: "force", cond: "restrained" }); } }],
  ] },
  illusion: { name: "School of Illusion", source: "Player's Handbook", blurb: "None of this is real. The knife is.", features: [
    savant("illusion"),
    [2, "Improved Minor Illusion", "You know Minor Illusion, with sound and sight together: advantage on Deception.", { atWill: ["minor_illusion"], skillAdv: ["deception"] }],
    [6, "Malleable Illusions", "Reshape an illusion you're holding, whenever you like: Silent Image is always ready.", { spells: { 6: ["silent_image", "major_image"] } }],
    [10, "Illusory Self", "Reaction, once per short rest: they hit the you that isn't there.", { pools: { illself: [1, "short"] }, guard: { name: "Illusory Self", text: "Let it hit the copy?", pool: "illself", run: (i) => { fxPuffs(player.x, player.y - 20, "#c8b8ff", 14, 14, 26); i.hit = false; } } }],
    [14, "Illusory Reality", "Bonus action: make a piece of an illusion real for a minute: a wall between you and them (+5 AC against shots, +2 otherwise).", { acts: [{ label: "Illusory Reality", icon: "◫", cost: "bonus", once: "fight", run: async () => H.status(player, "illwall", { name: "Real enough", rounds: 10, mods: { acBonus: 2, rangedAttackedDis: "an illusion made real" } }) }] }],
  ] },
  necromancy: { name: "School of Necromancy", source: "Player's Handbook", blurb: "Waste not.", features: [
    savant("necromancy"),
    [2, "Grim Harvest", "Once a turn, kill with a spell and heal twice its level (three times, for necromancy).", { kill: async () => { const cast = castNow?.ctx || H.c.lastCast; if (cast && cast.level > 0 && H.c.lastCastAt !== undefined && H.c.lastCastAt === H.c.turnSerial && H.once("harvest")) await H.heal(player, cast.level * (cast.spell.school === "necromancy" ? 3 : 2), "Grim Harvest"); }, precast: async (entry, level) => { if (H.c) { H.c.lastCastAt = H.c.turnSerial; H.c.lastCast = { spell: entry.spell, level }; } } }],
    [6, "Undead Thralls", "Animate Dead is always ready, and your undead are tougher and hit harder.", { spells: { 6: ["animate_dead"] }, turnEnd: async () => { for (const ent of H.allies(200)) if (ent.summon && H.type(ent) === "undead" && !ent.thrall) { ent.thrall = true; ent.maxHp += H.lv; ent.hp += H.lv; ent.damage = [ent.damage[0], ent.damage[1], (ent.damage[2] || 0) + H.pb]; } } }],
    [10, "Inured to Undeath", "Resistance to necrotic, and nothing lowers your maximum HP.", { resist: ["necrotic"] }],
    [14, "Command Undead", "Action: an undead within 60 ft makes a Charisma save or stops fighting you for good.", { acts: [{ label: "Command Undead", icon: "☠", target: "creature", range: 60, run: async (ctx, { targets }) => { if (H.type(targets[0]) !== "undead") { ctx.log("It isn't undead."); return; } await H.blast(ctx, targets, { save: "cha", cond: "charmed", rounds: 1000 }); } }] }],
  ] },
  scribes: { name: "Order of Scribes", source: "Tasha's Cauldron", blurb: "The book is awake. It has notes.", features: [
    [2, "Wizardly Quill", "A quill that needs no ink: advantage on Arcana and History.", { skillAdv: ["arcana", "history"] }],
    [2, "Awakened Spellbook", "Your spells borrow each other's elements: whatever a foe resists, you use something else. +1 on every damage roll of a spell.", { spellRoll: (ctx, dice, o) => { if (o.type && !o.heal) { o.flat += 1; const t = ctx.targets[0]; if (t && t !== player && H.fighting) { const m = statusMods(t); if ((t.stats?.resist || []).includes(o.type) || m.resist.includes(o.type)) o.type = "force"; } } } }],
    [6, "Manifest Mind", "The book's mind floats out as a spectral thing beside you, and spells come from it: it strikes for force.", petFeature("Manifest Mind", () => ({ hp: 10 + H.lv, ac: 14, damage: [1, 8, H.mod("int")], type: "force", ranged: 60, flies: true, look: "familiar", creature: "construct" }), { summoned: true, cost: "bonus", pool: "mind", pools: { mind: [() => H.pb, "long"] } })],
    [10, "Master Scrivener", "Each day you write yourself a scroll: one free 2nd-level spell, cast stronger.", { daily: ["scorching_ray"] }],
    [14, "One with the Word", "Advantage on Arcana; and, once a day, about to fall, the book takes it: pages burn, and you're left with 1 HP for each level.", { pools: { word: [1, "long"] }, survive: { name: "One with the Word", pool: "word", hp: () => H.lv } }],
  ] },
  transmutation: { name: "School of Transmutation", source: "Player's Handbook", blurb: "Everything is something else, with patience.", features: [
    savant("transmutation"),
    [2, "Minor Alchemy", "Wood to stone to iron to copper, for an hour: advantage on Investigation.", { skillAdv: ["investigation"] }],
    [6, "Transmuter's Stone", "A stone that lends you one thing at a time.", { choose: { key: "stone", label: "Transmuter's Stone", options: TRANSMUTER } }],
    [10, "Shapechanger", "Polymorph once per short rest, into a beast of CR 1 or less: take a form of your own.", { pools: { shapechanger: [1, "short"] }, acts: [{ label: "Shapechanger", icon: "❧", pool: "shapechanger", if: () => (player.res.form ? "Already changed." : ""), run: async () => chooseForm({ free: true, cr: 1 }) }] }],
    [14, "Master Transmuter", "Action, once a day: burn the stone for a miracle. You're healed to full, and every curse, poison and disease is gone.", { pools: { panacea: [1, "long"] }, acts: [{ label: "Panacea", icon: "✚", pool: "panacea", run: async (ctx) => { await H.heal(player, player.maxHp, ctx.spell.name); for (const s of [...statusesOf(player)]) if (CONDITIONS[s.id]) removeStatus(player, s, { quiet: true }); player.exhaustion = 0; } }] }],
  ] },
  war: { name: "War Magic", source: "Xanathar's Guide", blurb: "Half abjurer, half evoker, all business.", features: [
    [2, "Arcane Deflection", "Reaction: +2 AC against a hit, or +4 on a save you failed. Only cantrips until your next turn ends, in the books; here it costs your reaction.", { guard: { name: "Arcane Deflection", text: "+2 AC against it?", if: (i) => !i.crit && i.total - i.ac < 2, run: async (i) => { i.hit = false; if (H.lv >= 14) await deflectingShroud(); } }, resave: { name: "Arcane Deflection", add: () => (H.fighting && H.c.heroF.reaction ? 4 : 0), once: "round" } }],
    [2, "Tactical Wit", "Add your Intelligence modifier to initiative.", { init: () => H.plus("int") }],
    [6, "Power Surge", "Once a turn, a spell's damage gets half your level more, from surges you store.", { pools: { surges: [() => H.plus("int"), "long"] }, spellRoll: (ctx, dice, o) => { if (H.fighting && ctx.level > 0 && o.type && !o.heal && H.left("surges") && H.once("powersurge")) { H.spend("surges"); o.flat += Math.floor(H.lv / 2); } } }],
    [10, "Durable Magic", "While you concentrate: +2 AC and +2 on saves.", { mods: (c) => ((c.casts || []).some((r) => r.conc) ? { acBonus: 2, saveBonus: 2 } : null) }],
    [14, "Deflecting Shroud", "Arcane Deflection also strikes up to three foes for half your level in force."],
  ] },
});

async function deflectingShroud() {
  for (const foe of H.foes(60).slice(0, 3)) await H.hurt(foe, Math.floor(H.lv / 2), "force", "Deflecting Shroud");
}
async function choosePortent(what) {
  const list = portentDice();
  const at = list.length === 1 ? 1 : await H.ask("Portent", `Which die for ${what}?`, list.map((n, i) => ({ value: i + 1, label: `${n}` })));
  return at ? list.splice(at - 1, 1)[0] : null;
}
