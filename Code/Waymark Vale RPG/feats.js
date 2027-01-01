"use strict";
// Feats. Whenever your class gives you an Ability Score Improvement you may take one of these
// instead. Each is built from the same parts as a subclass feature, so it works by the same rules.
//   ab      raises one of these by 1 as well
//   need    { str: 13 }, or armor / caster / martial
//   picks   things to choose inside it: { key: { label, count, options(entry) } }
//   fx      what it does; given the entry you hold: { id, ability, picks }

const ABILITY_KEYS = ["str", "dex", "con", "int", "wis", "cha"];
const inHand = () => getEquippedItem("weapon");
const offBlade = () => { const item = getEquippedItem("shield"); return item?.type === "weapon" ? item : null; };
const shieldUp = () => { const item = getEquippedItem("shield"); return item?.type === "shield" ? item : null; };
const weaponKind = (item) => item?.baseId || item?.id || "";
const featDc = (ability) => 8 + H.pb + H.mod(ability);
const drop = (list, test) => { for (let i = list.length - 1; i >= 0; i -= 1) if (test.test(list[i])) list.splice(i, 1); };
const more = (count, sides) => Math.max(0, H.roll(count, sides) - H.roll(count, sides));
const ofType = (type) => (b) => (b.weapon?.dmg || (b.unarmed || !b.weapon ? "bludgeoning" : "slashing")) === type;
const spellsWhere = (test) => () => Object.fromEntries(Object.values(SPELLS).filter((spell) => spell.classes.length && test(spell)).sort((a, b) => a.name.localeCompare(b.name)).map((spell) => [spell.id, spell.name]));
const skillOptions = () => Object.fromEntries(Object.entries(SKILLS).map(([id, skill]) => [id, skill.name]));
const CASTING_OF = { bard: "cha", cleric: "wis", druid: "wis", sorcerer: "cha", warlock: "cha", wizard: "int" };

// Trading accuracy for weight: on until you turn it off.
const powerAct = (id, label, style) => ({
  id, label: () => `${label}: ${combatState?.[id] ? "on" : "off"}`, icon: "✸", cost: "free", text: `−5 to hit and +10 damage with ${style}. Press to turn it on or off.`,
  run: async () => { combatState[id] = !combatState[id]; H.say(`${label}: ${combatState[id] ? "every blow with all your weight behind it" : "back to careful strokes"}.`); },
});

const FEATS = {
  alert: { name: "Alert", kind: "General", text: "+5 to initiative, and foes you can't see gain nothing by it.", fx: () => ({ init: 5, foeEdges: (e) => drop(e.adv, /unseen|invisible|hidden|can't see/i) }) },
  athlete: { name: "Athlete", kind: "General", ab: ["str", "dex"], text: "Advantage on Athletics and Acrobatics checks.", fx: () => ({ skillAdv: ["athletics", "acrobatics"] }) },
  actor: { name: "Actor", kind: "Skill", ab: ["cha"], text: "Advantage on Deception and Performance.", fx: () => ({ skillAdv: ["deception", "performance"] }) },
  charger: { name: "Charger", kind: "Fighting", text: "After you Dash, a bonus action makes one melee attack, with 5 more damage.", fx: () => ({
    hit: { name: "Charger", if: () => !!combatState.charging, flat: 5 },
    acts: [{ id: "feat:charger", label: "Charge", icon: "»", cost: "bonus", target: "creature", range: 5, if: () => (combatState.dashedAt === combatState.turnSerial ? "" : "Dash first."), run: async (ctx, { targets }) => { combatState.charging = true; try { await H.strike(targets[0], "Charge"); } finally { if (combatState) combatState.charging = false; } } }],
  }) },
  chef: { name: "Chef", kind: "General", ab: ["con", "wis"], text: "You cook on a short rest: you and your companions each recover 1d8 more HP.", fx: () => ({ rested: (kind) => { if (kind === "short") for (const ent of [player, ...party()]) if (ent.hp > 0) ent.hp = Math.min(ent.maxHp, ent.hp + H.roll(1, 8)); } }) },
  crossbow: { name: "Crossbow Expert", kind: "Fighting", text: "Crossbows load at once, a foe beside you doesn't spoil your shots, and after attacking, a bonus action fires a hand crossbow.", fx: () => ({
    edges: (e) => { if (e.style === "ranged") drop(e.dis, /enemy within 5 ft/); },
    acts: [{ id: "feat:handbow", label: "Hand Crossbow", icon: "➶", cost: "bonus", afterAttack: true, target: "creature", range: 30, show: () => weaponKind(getEquippedItem("ranged")) === "hand_crossbow", run: async (ctx, { targets }) => heroWeaponAttack(targets[0], "ranged", { reaction: true, name: "Crossbow Expert" }) }],
  }) },
  crusher: { name: "Crusher", kind: "Fighting", ab: ["str", "con"], text: "Once a turn, a bludgeoning hit shoves the target 5 ft. Critical ones leave it open: attacks on it have advantage for a round.", fx: () => ({ struck: async (b) => {
    if (!ofType("bludgeoning")(b) || b.target.hp <= 0) return;
    if (b.crit) H.status(b.target, "crushed", { name: "Reeling", rounds: 1, mods: { attackedAdv: "reeling" } });
    if (!H.big(b.target) && H.once("crusher")) await pushCreature(b.target, 5, entTile(player));
  } }) },
  duelist: { name: "Defensive Duelist", kind: "Fighting", need: { dex: 13 }, text: "Reaction, with a finesse weapon in hand: add your proficiency bonus to your AC against one melee hit.", fx: () => ({ guard: { name: "Defensive Duelist", text: "Turn the blade aside?", if: (i) => !i.ranged && !i.crit && !!inHand()?.finesse && i.roll + i.attackBonus < i.ac + H.pb, run: (i) => { i.hit = false; } } }) },
  dual: { name: "Dual Wielder", kind: "Fighting", text: "+1 AC with a weapon in each hand, and neither needs to be light.", fx: () => ({ acBonus: () => (inHand() && offBlade() ? 1 : 0) }) },
  delver: { name: "Dungeon Delver", kind: "General", text: "Advantage on Perception and Investigation underground, and on saves against traps; traps do half damage.", fx: () => ({
    d20: (r) => { if ((gameMode === "dungeon" && ["perception", "investigation"].includes(r.options.skill)) || (r.options.save && /trap|dart|pit|blade|snare/i.test(r.label) && !combatState)) r.adv.push("Dungeon Delver"); },
  }) },
  durable: { name: "Durable", kind: "General", ab: ["con"], text: "Hit dice never heal you for less than twice your Constitution modifier.", fx: () => ({}) },
  adept: { name: "Elemental Adept", kind: "Magic", need: { caster: true }, text: "Your spells ignore resistance to one element, and their dice never land on a 1.", picks: { element: { label: "Element", count: 1, options: () => ({ acid: "Acid", cold: "Cold", fire: "Fire", lightning: "Lightning", thunder: "Thunder" }) } },
    fx: (entry) => ({ element: entry.picks.element?.[0], spellRoll: (ctx, dice, o) => { if (o.type === entry.picks.element?.[0]) for (let i = 0; i < dice[0]; i += 1) if (Math.random() * dice[1] < 1) o.flat += 1; } }) },
  fey: { name: "Fey Touched", kind: "Magic", ab: ["int", "wis", "cha"], text: "Cast Misty Step once a day, and one 1st-level enchantment or divination.", picks: { spell: { label: "Spell", count: 1, options: spellsWhere((s) => s.level === 1 && /enchantment|divination/.test(s.school)) } }, fx: (entry) => ({ ability: entry.ability, daily: ["misty_step", ...(entry.picks.spell || [])] }) },
  style: { name: "Fighting Initiate", kind: "Fighting", need: { martial: true }, text: "Learn one fighting style.", picks: { style: { label: "Style", count: 1, options: () => Object.fromEntries(Object.entries(FIGHTING_STYLES).filter(([id]) => !featPicks("style").includes(id)).map(([id, o]) => [id, `${o.name}: ${o.text}`])) } }, fx: (entry) => ({ ...(FIGHTING_STYLES[entry.picks.style?.[0]]?.fx || {}) }) },
  grappler: { name: "Grappler", kind: "Fighting", need: { str: 13 }, text: "Advantage on attacks against anyone you have hold of.", fx: () => ({ edges: (e) => { if (statusesOf(e.target).some((s) => s.id === "grappled" && s.source === player)) e.adv.push("your grip"); } }) },
  great: { name: "Great Weapon Master", kind: "Fighting", text: "A melee critical or a kill earns another swing as a bonus action. With a heavy weapon you can take −5 to hit for +10 damage.", fx: () => ({
    attackBonus: ({ weapon, style }) => (combatState?.heavyBlows && style === "melee" && weapon?.heavy ? -5 : 0),
    hit: { name: "Great Weapon Master", if: (b) => combatState.heavyBlows && !b.ranged && b.weapon?.heavy, flat: 10 },
    struck: async (b) => { if (b.crit && !b.ranged && b.weapon) combatState.cleaveAt = combatState.turnSerial; },
    kill: async (foe, mine) => { if (mine && gearAttack?.style === "melee") combatState.cleaveAt = combatState.turnSerial; },
    acts: [{ id: "feat:cleave", label: "Another Swing", icon: "⚔", cost: "bonus", target: "creature", range: 5, show: () => combatState?.cleaveAt === combatState?.turnSerial, run: async (ctx, { targets }) => { combatState.cleaveAt = -1; await H.strike(targets[0], "Great Weapon Master"); } },
      { ...powerAct("heavyBlows", "Heavy Blows", "heavy melee weapons"), show: () => !!inHand()?.heavy }],
  }) },
  healer: { name: "Healer", kind: "General", text: "Action: whoever's worst hurt beside you, or you yourself, gets back 1d6 + 4 + your level in HP. Once per point of proficiency bonus each short rest.", fx: () => ({ pools: { healer: [() => H.pb, "short"] }, acts: [{ id: "feat:healer", label: "Tend Wounds", icon: "✚", pool: "healer", run: async () => { const who = H.allies(5, true).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; H.heal(who, H.roll(1, 6) + 4 + H.lv, "Healer"); } }] }) },
  heavy: { name: "Heavily Armored", kind: "Armor", ab: ["str"], need: { armor: "medium" }, text: "Training with heavy armor.", fx: () => ({ armor: ["heavy"] }) },
  heavymaster: { name: "Heavy Armor Master", kind: "Armor", ab: ["str"], need: { armor: "heavy" }, text: "In heavy armor, every blow from a weapon does 3 less.", fx: () => ({ soak: ({ type, blow }) => (blow && getEquippedItem("armor")?.armorType === "heavy" && (!type || /bludgeoning|piercing|slashing/.test(type)) ? 3 : 0) }) },
  leader: { name: "Inspiring Leader", kind: "General", need: { cha: 13 }, text: "After any rest, you and your companions start with temporary HP equal to your level + Charisma.", fx: () => ({ rested: () => { for (const ent of [player, ...party()]) ent.tempHp = Math.max(ent.tempHp || 0, H.lv + H.mod("cha")); } }) },
  mind: { name: "Keen Mind", kind: "Skill", ab: ["int"], text: "One field of learning: proficiency in it, or expertise if you had that.", picks: { lore: { label: "Field", count: 1, options: () => ({ arcana: "Arcana", history: "History", investigation: "Investigation", nature: "Nature", religion: "Religion" }) } }, fx: (entry) => studied(entry.picks.lore) },
  light: { name: "Lightly Armored", kind: "Armor", ab: ["str", "dex"], text: "Training with light armor.", fx: () => ({ armor: ["light"] }) },
  lucky: { name: "Lucky", kind: "General", text: "3 luck points a day. Spend one to roll a missed attack or a failed save in a fight again, or to make a foe roll a hit on you again.", fx: () => ({
    pools: { luck: [3, "long"] },
    rescue: { name: "Lucky", text: "Spend a luck point and roll again?", pool: "luck", reroll: true },
    resave: { name: "Lucky", pool: "luck" },
    guard: { name: "Lucky", text: "Spend a luck point and make it roll again?", pool: "luck", free: true, run: (i) => { i.reroll = true; } },
  }) },
  mageslayer: { name: "Mage Slayer", kind: "Fighting", text: "Advantage on saves while a spellcaster is beside you, and when one there hurts you, your reaction strikes back.", fx: () => ({
    d20: (r) => { if (r.options.save && H.fighting && H.foes(5).some(isCaster)) r.adv.push("Mage Slayer"); },
    hurt: async (damage, f) => { if (f && isCaster(f.ent) && H.gap(f.ent) <= 5 && H.c.heroF.reaction && await H.ask("Mage Slayer", `${f.ent.kind} is within your reach.`, [{ value: 1, label: "Strike back" }]) && H.react()) await H.strike(f.ent, "Mage Slayer"); },
  }) },
  initiate: { name: "Magic Initiate", kind: "Magic", text: "Two cantrips from one class's list, and one 1st-level spell of theirs once a day.", picks: {
    from: { label: "Learn from a", count: 1, options: () => Object.fromEntries(Object.keys(CASTING_OF).map((id) => [id, CLASSES[id].name])) },
    cantrips: { label: "Cantrips", count: 2, options: (entry) => spellsWhere((s) => s.level === 0 && s.classes.includes(entry.picks.from?.[0]))() },
    spell: { label: "Spell", count: 1, options: (entry) => spellsWhere((s) => s.level === 1 && s.classes.includes(entry.picks.from?.[0]))() },
  }, fx: (entry) => ({ ability: CASTING_OF[entry.picks.from?.[0]], atWill: entry.picks.cantrips || [], daily: entry.picks.spell || [] }) },
  martial: { name: "Martial Adept", kind: "Fighting", text: "Two maneuvers, and one superiority die (d6) to spend on them each short rest.", picks: { moves: { label: "Maneuvers", count: 2, options: () => Object.fromEntries(Object.entries(MANEUVERS).map(([id, o]) => [id, `${o.name}: ${o.text}`])) } }, fx: (entry) => [{ pools: { superiority: [1, "short"] } }, ...(entry.picks.moves || []).map((id) => ({ ...MANEUVERS[id].fx, _name: MANEUVERS[id].name, _text: MANEUVERS[id].text }))] },
  mediummaster: { name: "Medium Armor Master", kind: "Armor", need: { armor: "medium" }, text: "Medium armor no longer spoils your Stealth, and up to +3 of your Dexterity counts toward its AC.", fx: () => ({ acBonus: ({ armor }) => (armor?.armorType === "medium" && H.mod("dex") > (armor.dexCap ?? 2) && (armor.dexCap ?? 2) < 3 ? 1 : 0) }) },
  mobile: { name: "Mobile", kind: "Fighting", text: "+10 ft of speed, and anyone you've attacked this turn can't strike at you as you leave.", fx: () => ({ speed: 10, struck: async (b) => noteSwing(b), missed: async (b) => noteSwing(b), slip: (foe) => combatState?.swungAt?.get(foe) === combatState?.turnSerial }) },
  moderate: { name: "Moderately Armored", kind: "Armor", ab: ["str", "dex"], need: { armor: "light" }, text: "Training with medium armor and shields.", fx: () => ({ armor: ["medium", "shield"] }) },
  observant: { name: "Observant", kind: "Skill", ab: ["int", "wis"], text: "+5 to passive Perception, and you pick up on people without trying: +5 to passive Insight.", fx: () => ({ notice: 5 }) },
  piercer: { name: "Piercer", kind: "Fighting", ab: ["str", "dex"], text: "Once a turn, roll one piercing damage die again and keep the better. Critical hits roll one more.", fx: () => ({ hit: [
    { name: "Piercer", once: "turn", if: ofType("piercing"), flat: (b) => more(1, weaponDice(b.weapon, b.style)[1]) },
    { name: "Piercer (critical)", if: (b) => b.crit && ofType("piercing")(b), raw: true, dice: (b) => [1, weaponDice(b.weapon, b.style)[1]] },
  ] }) },
  polearm: { name: "Polearm Master", kind: "Fighting", text: "With a glaive, halberd, pike, staff or spear: after attacking, a bonus action strikes with the butt (1d4), and a foe that steps into reach can be met with your reaction.", fx: () => ({
    acts: [{ id: "feat:butt", label: "Butt of the Pole", icon: "⚔", cost: "bonus", afterAttack: true, target: "creature", range: 5, show: poleInHand, run: async (ctx, { targets }) => heroUnarmedStrike(targets[0], "Butt of the Pole", { ability: weaponAttackAbility(inHand(), "melee"), dice: [1, 4] }) }],
    foeStart: async (f) => { combatState.wasNear = heroInReach(f) ? f : null; },
    foeEnd: async (f) => { if (poleInHand() && combatState.wasNear !== f && heroInReach(f) && H.c.heroF.reaction && await H.ask("Polearm Master", `${f.ent.kind} has stepped into your reach.`, [{ value: 1, label: "Strike" }]) && H.react()) await H.strike(f.ent, "Polearm Master"); },
  }) },
  resilient: { name: "Resilient", kind: "General", ab: ABILITY_KEYS, text: "Proficiency in saving throws with the ability you raise.", fx: (entry) => ({ saves: entry.ability ? [entry.ability] : [] }) },
  savage: { name: "Savage Attacker", kind: "Fighting", text: "Once a turn, roll a melee weapon's damage twice and keep the better.", fx: () => ({ hit: { name: "Savage Attacker", once: "turn", if: (b) => !b.ranged && !!b.weapon, flat: (b) => { const dice = weaponDice(b.weapon, b.style); return more(dice[0], dice[1]); } } }) },
  sentinel: { name: "Sentinel", kind: "Fighting", text: "Your opportunity attacks stop a foe where it stands, and Disengaging doesn't save it. When a foe beside you hits a friend, your reaction strikes it.", fx: () => ({ guardAlly: { name: "Sentinel", text: "Strike while it's turned away?", if: (i) => H.gap(i.foe) <= 5, run: async (i) => { await H.strike(i.foe, "Sentinel"); } } }) },
  shadow: { name: "Shadow Touched", kind: "Magic", ab: ["int", "wis", "cha"], text: "Cast Invisibility once a day, and one 1st-level illusion or necromancy.", picks: { spell: { label: "Spell", count: 1, options: spellsWhere((s) => s.level === 1 && /illusion|necromancy/.test(s.school)) } }, fx: (entry) => ({ ability: entry.ability, daily: ["invisibility", ...(entry.picks.spell || [])] }) },
  sharp: { name: "Sharpshooter", kind: "Fighting", text: "Long range and cover don't trouble your shots, and you can take −5 to hit for +10 damage with a ranged weapon.", fx: () => ({
    edges: (e) => { if (e.style === "ranged") drop(e.dis, /long range/); },
    attackBonus: ({ style }) => (combatState?.deadAim && style === "ranged" ? -5 : 0),
    hit: { name: "Sharpshooter", if: (b) => combatState.deadAim && b.ranged && !!b.weapon && !b.unarmed, flat: 10 },
    acts: [{ ...powerAct("deadAim", "Dead Aim", "ranged weapons"), show: () => !!getEquippedItem("ranged") }],
  }) },
  shield: { name: "Shield Master", kind: "Armor", text: "With a shield up: +2 to Dexterity saves, and after attacking, a bonus action knocks a foe down (Strength save).", fx: () => ({
    saveBonus: (key) => (key === "dex" && shieldUp() ? 2 : 0),
    acts: [{ id: "feat:bash", label: "Shield Bash", icon: "◈", cost: "bonus", afterAttack: true, target: "creature", range: 5, show: () => !!shieldUp(), run: async (ctx, { targets }) => { ctx.dc = featDc("str"); if (H.big(targets[0])) ctx.log(`${targets[0].kind} is too big to knock over.`); else await H.blast(ctx, targets, { save: "str", cond: "prone", rounds: null }); } }],
  }) },
  expert: { name: "Skill Expert", kind: "Skill", ab: ABILITY_KEYS, text: "Proficiency in one skill, and expertise in one you already know.", picks: {
    skill: { label: "New skill", count: 1, options: () => Object.fromEntries(Object.entries(skillOptions()).filter(([id]) => !player.skills.includes(id))) },
    mastery: { label: "Expertise in", count: 1, options: (entry) => Object.fromEntries(Object.entries(skillOptions()).filter(([id]) => (player.skills.includes(id) || entry.picks.skill?.includes(id)) && !player.expertise?.includes(id))) },
  }, fx: (entry) => ({ skills: entry.picks.skill || [], expertise: entry.picks.mastery || [] }) },
  skilled: { name: "Skilled", kind: "Skill", text: "Proficiency in three more skills.", picks: { skills: { label: "Skills", count: 3, options: () => Object.fromEntries(Object.entries(skillOptions()).filter(([id]) => !player.skills.includes(id))) } }, fx: (entry) => ({ skills: entry.picks.skills || [] }) },
  skulker: { name: "Skulker", kind: "Skill", need: { dex: 13 }, text: "A shot that misses from hiding doesn't give you away.", fx: () => ({ missed: async (b) => { if (b.ranged && combatState.hidAt === combatState.turnSerial) { combatState.heroHidden = true; H.say("Nobody saw where that came from. You're still hidden."); } } }) },
  slasher: { name: "Slasher", kind: "Fighting", ab: ["str", "dex"], text: "Once a turn, a slashing hit slows the target by 10 ft. Critical ones give it disadvantage on attacks for a round.", fx: () => ({ struck: async (b) => {
    if (!ofType("slashing")(b) || b.target.hp <= 0) return;
    if (b.crit) H.status(b.target, "slashed", { name: "Badly cut", rounds: 1, mods: { attackDis: "badly cut" } });
    if (H.once("slasher")) H.status(b.target, "hamstrung", { name: "Hamstrung", rounds: 1, mods: { speedBonus: -10 } });
  } }) },
  sniper: { name: "Spell Sniper", kind: "Magic", need: { caster: true }, text: "Spells you aim reach twice as far and ignore cover. Learn one cantrip that makes an attack.", picks: { cantrip: { label: "Cantrip", count: 1, options: spellsWhere((s) => s.level === 0 && !!s.attack) } }, fx: (entry) => ({ atWill: entry.picks.cantrip || [] }) },
  brawler: { name: "Tavern Brawler", kind: "Fighting", ab: ["str", "con"], text: "Your fists do 1d4, you're handy with anything you can throw, and after a melee hit a bonus action takes hold of the target.", fx: () => ({
    acts: [{ id: "feat:seize", label: "Grab Hold", icon: "✋", cost: "bonus", afterAttack: true, if: () => (H.c?.lastHit?.hp > 0 && H.gap(H.c.lastHit) <= 5 ? "" : "Hit someone beside you first."), run: async (ctx) => {
      const t = H.c.lastHit;
      if (rollD20("str", null, "Grapple", { skill: "athletics" }).total >= H.roll(1, 20) + abilityModOf(t, "str")) { addStatus(t, "grappled", { source: player, castId: "feat:seize", rounds: 10 }); ctx.log(`You have hold of ${t.kind}.`); } else ctx.log(`${t.kind} twists free.`);
    } }],
  }) },
  telekinetic: { name: "Telekinetic", kind: "Magic", ab: ["int", "wis", "cha"], text: "You know Mage Hand, and a bonus action shoves a creature within 30 ft back 5 ft (Strength save).", fx: (entry) => ({ ability: entry.ability, atWill: ["mage_hand"], acts: [{ id: "feat:shove", label: "Telekinetic Shove", icon: "⇢", cost: "bonus", target: "creature", range: 30, run: async (ctx, { targets }) => { ctx.dc = featDc(entry.ability || "int"); await H.blast(ctx, targets, { save: "str", push: 5 }); } }] }) },
  telepathic: { name: "Telepathic", kind: "Magic", ab: ["int", "wis", "cha"], text: "Cast Detect Thoughts once a day. People's minds are a little open to you: advantage on Insight.", fx: (entry) => ({ ability: entry.ability, daily: ["detect_thoughts"], skillAdv: ["insight"] }) },
  tough: { name: "Tough", kind: "General", text: "2 more HP for every level you have, now and later.", fx: () => ({ featHp: (level) => level * 2 }) },
  warcaster: { name: "War Caster", kind: "Magic", need: { caster: true }, text: "Advantage on the saves that keep your concentration.", fx: () => ({ d20: (r) => { if (/^Concentration/.test(r.label)) r.adv.push("War Caster"); } }) },
  weapons: { name: "Weapon Master", kind: "Fighting", ab: ["str", "dex"], text: "Training with four weapons of your choice.", picks: { weapons: { label: "Weapons", count: 4, options: () => Object.fromEntries(Object.values(itemCatalog).filter((item) => item.type === "weapon" && item.category && !item.baseId && (item.rarity || "common") === "common" && !CLASSES[player.classId].weapons.includes(item.category)).map((item) => [item.id, item.name])) } }, fx: (entry) => ({ weapons: entry.picks.weapons || [] }) },
};

const isCaster = (ent) => !!(ent.spells?.length || ent.caster || /Hexer|Mage|Shaman|Cultist|Priest|Witch|Acolyte|Warlock|Wizard|Sorcer|Necromancer|Lich/i.test(ent.kind || ""));
const poleInHand = () => /^(glaive|halberd|pike|quarterstaff|spear)$/.test(weaponKind(inHand()));
const noteSwing = (b) => { if (!b.ranged && combatState) (combatState.swungAt ||= new Map()).set(b.target, combatState.turnSerial); };
const studied = (list = []) => ({ skills: list.filter((id) => !player.skills.includes(id)), expertise: list.filter((id) => player.skills.includes(id)) });

// ------------------------------------------------------------------ The feats you have

const hasFeat = (id) => !!player.feats?.some((entry) => entry.id === id);

const featMade = new Map();
function featRows() {
  const rows = [];
  for (const entry of player.feats || []) {
    const def = FEATS[entry.id];
    if (!def) continue;
    const key = `${JSON.stringify(entry)}|${player.skills}|${player.expertise}`;
    if (!featMade.has(key)) featMade.set(key, [].concat(def.fx(entry)));
    for (const fx of featMade.get(key)) rows.push([1, fx._name || def.name, fx._text || def.text, fx]);
  }
  return rows;
}

// Two points for every improvement your level has earned, less what you've spent.
const isVariantHuman = () => player.record?.raceId === "human" && player.record.subraceId === "variant";
const freeFeatOwed = () => isVariantHuman() && !player.feats?.some((entry) => entry.free);
const improvementOwed = () => !!player.record && (player.pendingAsi > 0 || freeFeatOwed());

function countImprovements() {
  player.feats ||= [];
  const earned = asiLevelsFor(player.classId).filter((at) => at <= player.level).length * 2;
  const raised = Object.values(player.asiGains || {}).reduce((sum, amount) => sum + amount, 0) - player.feats.filter((entry) => entry.ability).length;
  const spent = raised + player.feats.filter((entry) => !entry.free).length * 2;
  player.pendingAsi = Math.max(0, earned - spent);
}

function featProblem(id) {
  const { need } = FEATS[id];
  if (hasFeat(id) && id !== "adept") return "You have this already.";
  if (!need) return "";
  for (const key of ABILITY_KEYS) if (need[key] && player.stats[key] < need[key]) return `Needs ${key.toUpperCase()} ${need[key]}.`;
  if (need.armor && !classOf().armor.includes(need.armor)) return `Needs training with ${need.armor} armor.`;
  if (need.caster && !castableSpells().length) return "Needs at least one spell.";
  if (need.martial && !classOf().weapons.includes("martial")) return "Needs training with martial weapons.";
  return "";
}

function rebuildHero() {
  const before = player.maxHp;
  featCache.key = "";
  player.maxHp = maxHitPointsFor(player.record, player.level, player.stats);
  player.hp = clamp(player.hp + Math.max(0, player.maxHp - before), 1, player.maxHp);
  ensureMagic();
  syncPlayerDerived();
  updateHud();
  saveGame();
}

function raiseAbility(key, amount) {
  player.asiGains = player.asiGains || {};
  player.asiGains[key] = (player.asiGains[key] || 0) + amount;
  player.stats[key] += amount;
}

// ------------------------------------------------------------------ Choosing

const improve = { open: false, feat: null, draft: null, raise: {}, kind: "All", detail: false };
const FEAT_KINDS = ["All", "General", "Fighting", "Armor", "Magic", "Skill"];

const featOverlay = document.createElement("div");
featOverlay.id = "featOverlay";
featOverlay.className = "hidden";
document.body.append(featOverlay);

function openImprove() {
  if (combatState) {
    showPrompt("Finish the fight first.");
    return;
  }
  Object.assign(improve, { open: true, feat: player.pendingAsi > 0 ? null : firstFeat(), draft: null, raise: {}, detail: false });
  if (improve.feat) improve.draft = { id: improve.feat, picks: {} };
  characterUiOpen = true;
  drawImprove();
}

const firstFeat = () => Object.keys(FEATS).find((id) => !featProblem(id));

function closeImprove() {
  improve.open = false;
  featOverlay.classList.add("hidden");
  characterUiOpen = sheetIsOpen() || !!creator;
}

const raiseSpent = () => Object.values(improve.raise).reduce((sum, amount) => sum + amount, 0);
// One improvement at a time, as at the table: two points or a feat.
const raiseMost = () => Math.min(2, player.pendingAsi);

function pickProblem(def, draft) {
  if (def.ab && !draft.ability) return "Choose the ability it raises.";
  for (const [key, pick] of Object.entries(def.picks || {})) {
    const most = Math.min(pick.count, Object.keys(pick.options(draft)).length);
    if ((draft.picks[key] || []).length < most) return `${pick.label}: choose ${most}.`;
  }
  return "";
}

function featDetailHtml() {
  const def = FEATS[improve.feat];
  const { draft } = improve;
  const problem = featProblem(improve.feat);
  const needs = Object.entries(def.need || {}).map(([key, value]) => (ABILITY_KEYS.includes(key) ? `${key.toUpperCase()} ${value}` : { armor: `training with ${value} armor`, caster: "at least one spell", martial: "training with martial weapons" }[key]));
  return `<h3>${escapeHtml(def.name)}</h3><p class="lead">${escapeHtml(def.text)}</p>
    ${needs.length ? `<p class="feat-need${problem ? " lacking" : ""}">Needs ${needs.join(", ")}.</p>` : problem ? `<p class="feat-need">${problem}</p>` : ""}
    ${def.ab ? `<h3>${def.ab.length > 1 ? "Raise one by 1" : "Raises"}</h3><div class="choice-grid small">${def.ab.map((key) => {
      const full = player.stats[key] >= 20;
      return `<button type="button" class="choice-card ${draft.ability === key ? "on" : ""}" data-feat-ability="${key}"><strong>${ABILITIES.find((entry) => entry.key === key).name}</strong><span>${full ? "Already 20" : `${player.stats[key]} to ${player.stats[key] + 1}`}</span></button>`;
    }).join("")}</div>` : ""}
    ${Object.entries(def.picks || {}).map(([key, pick]) => {
      const options = Object.entries(pick.options(draft));
      const most = Math.min(pick.count, options.length);
      return options.length ? `<h3>${pick.label}${most > 1 ? ` <small>choose ${most}</small>` : ""}</h3><div class="choice-grid small">${options.map(([id, name]) => {
        const [title, ...rest] = name.split(": ");
        return `<button type="button" class="choice-card ${draft.picks[key]?.includes(id) ? "on" : ""}" data-feat-pick="${id}" data-feat-key="${key}"><strong>${escapeHtml(title)}</strong>${rest.length ? `<span>${escapeHtml(rest.join(": "))}</span>` : ""}</button>`;
      }).join("")}</div>` : "";
    }).join("")}`;
}

function raiseHtml() {
  const left = raiseMost() - raiseSpent();
  return `<h3>Raise your abilities</h3><p class="lead">${raiseMost()} point${raiseMost() === 1 ? "" : "s"} to spend: both on one ability, or one each on two. ${left} left.</p>
    <div class="raise-list">${ABILITIES.map(({ key, name }) => {
      const now = player.stats[key];
      const add = improve.raise[key] || 0;
      return `<div class="${add ? "on" : ""}"><b>${name}</b><span>${now}${add ? ` → ${now + add}` : ""} <small>${modSign(numericMod(now + add))}</small></span><button type="button" data-raise="${key}" data-by="-1" ${add ? "" : "disabled"} aria-label="Lower ${name}">−</button><button type="button" data-raise="${key}" data-by="1" ${left > 0 && now + add < 20 ? "" : "disabled"} aria-label="Raise ${name}">+</button></div>`;
    }).join("")}</div>`;
}

function drawImprove(keep = false) {
  const scroll = keep ? [".feat-list", ".path-detail"].map((name) => featOverlay.querySelector(name)?.scrollTop || 0) : null;
  const onlyFeat = player.pendingAsi <= 0;
  const def = improve.feat && FEATS[improve.feat];
  const problem = def ? featProblem(improve.feat) || pickProblem(def, improve.draft) : raiseSpent() < raiseMost() ? "Spend every point." : "";
  const list = Object.entries(FEATS).filter(([, feat]) => improve.kind === "All" || feat.kind === improve.kind)
    .map(([id, feat]) => [id, feat, featProblem(id)]).sort((a, b) => !!a[2] - !!b[2] || a[1].name.localeCompare(b[1].name));
  featOverlay.innerHTML = `<div class="sheet ${improve.detail ? "detail" : ""}" role="dialog" aria-label="Improve">
    <header class="sheet-head"><div><p class="eyebrow">${onlyFeat ? "Variant Human" : `Level ${player.level} ${CLASSES[player.classId].name}`}</p><h2>${onlyFeat ? "Choose a Feat" : "Ability Scores or a Feat"}</h2></div><button type="button" class="x-close" data-improve="close" title="Close (Esc)" aria-label="Close">&times;</button></header>
    <div class="path-body">
      <div class="feat-side">
        ${onlyFeat ? "" : `<button type="button" class="feat-raise ${def ? "" : "on"}" data-improve="raise"><strong>Raise your abilities</strong><span>+2 to one, or +1 to two</span></button>`}
        <div class="feat-kinds">${FEAT_KINDS.map((kind) => `<button type="button" data-kind="${kind}" class="${kind === improve.kind ? "on" : ""}">${kind}</button>`).join("")}</div>
        <div class="feat-list">${list.map(([id, feat, why]) => `<button type="button" data-feat="${id}" class="${id === improve.feat ? "on" : ""}${why ? " lacking" : ""}"><strong>${escapeHtml(feat.name)}</strong><span>${escapeHtml(why || feat.text)}</span></button>`).join("")}</div>
      </div>
      <div class="path-detail">${def ? featDetailHtml() : raiseHtml()}</div>
    </div>
    <footer class="path-foot"><p>${problem || (def ? "This choice is for good." : "")}</p>${improve.detail ? `<button type="button" class="feat-back" data-improve="back">All feats</button>` : ""}<button type="button" class="primary" data-improve="take" ${problem ? "disabled" : ""}>${def ? `Take ${escapeHtml(def.name)}` : "Raise them"}</button></footer>
  </div>`;
  featOverlay.classList.remove("hidden");
  if (scroll) [".feat-list", ".path-detail"].forEach((name, index) => { featOverlay.querySelector(name).scrollTop = scroll[index]; });
}

function takeImprovement() {
  const def = improve.feat && FEATS[improve.feat];
  if (def) {
    if (featProblem(improve.feat) || pickProblem(def, improve.draft)) return;
    const entry = { id: improve.feat, picks: improve.draft.picks, at: player.level };
    const { ability } = improve.draft;
    if (ability && player.stats[ability] < 20) {
      raiseAbility(ability, 1);
      entry.ability = ability;
    } else if (ability) entry.picks.atMost = [ability];
    if (freeFeatOwed()) entry.free = true;
    player.feats.push(entry);
    showPrompt(`${def.name}. ${def.text}`);
    logEvent("Feat", `You've learned ${def.name}.`);
    fxColumn(player.x, player.y, "#ffd76a");
  } else {
    if (raiseSpent() !== raiseMost() || !raiseMost()) return;
    for (const [key, amount] of Object.entries(improve.raise)) if (amount) raiseAbility(key, amount);
    logEvent("Level", `Raised ${Object.entries(improve.raise).filter(([, amount]) => amount).map(([key, amount]) => `${key.toUpperCase()} by ${amount}`).join(" and ")}.`);
  }
  countImprovements();
  rebuildHero();
  closeImprove();
  if (improvementOwed()) openImprove();
  else if (sheetIsOpen()) renderSheet();
}

featOverlay.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || button.disabled || button.closest(".page-bar")) return;
  const data = button.dataset;
  if (data.improve === "close") return closeImprove();
  if (data.improve === "take") return takeImprovement();
  if (data.improve === "back") improve.detail = false;
  else if (data.improve === "raise") Object.assign(improve, { feat: null, draft: null, detail: true });
  else if (data.kind) improve.kind = data.kind;
  else if (data.feat) {
    const def = FEATS[data.feat];
    Object.assign(improve, { feat: data.feat, detail: true, draft: { id: data.feat, picks: {}, ability: def.ab?.length === 1 ? def.ab[0] : undefined } });
    drawImprove(true);
    featOverlay.querySelector(".path-detail").scrollTop = 0;
    return undefined;
  } else if (data.raise) improve.raise[data.raise] = (improve.raise[data.raise] || 0) + Number(data.by);
  else if (data.featAbility) improve.draft.ability = data.featAbility;
  else if (data.featPick) {
    const { draft } = improve;
    const pick = FEATS[improve.feat].picks[data.featKey];
    const had = draft.picks[data.featKey] || [];
    draft.picks[data.featKey] = had.includes(data.featPick) ? had.filter((id) => id !== data.featPick) : [...had.slice(had.length >= pick.count ? 1 : 0), data.featPick];
    // What you can choose next may hang on what you just chose.
    for (const [key, other] of Object.entries(FEATS[improve.feat].picks)) {
      if (key === data.featKey || !draft.picks[key]) continue;
      const open = other.options(draft);
      draft.picks[key] = draft.picks[key].filter((id) => open[id]);
    }
  }
  drawImprove(true);
  return undefined;
});

window.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !improve.open) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  closeImprove();
}, true);

// ------------------------------------------------------------------ Sheet and levelling

{
  const baseSheet = renderSheet;
  renderSheet = function renderSheetWithFeats() {
    baseSheet();
    const root = document.getElementById("sheetOverlay");
    if (improvementOwed()) {
      const call = document.createElement("button");
      call.type = "button";
      call.className = "improve-call";
      call.innerHTML = `<b>${player.pendingAsi > 0 ? "Improve yourself" : "Choose a feat"}</b><span>${player.pendingAsi > 0 ? "Raise your abilities, or learn a feat" : "Variant humans start with one"}</span>`;
      call.addEventListener("click", (event) => {
        event.stopPropagation();
        openImprove();
      });
      root.querySelector(".sheet-head")?.after(call);
    }
    const heading = [...root.querySelectorAll(".sheet-columns h3")].find((node) => node.textContent === "Class Features");
    if (!heading) return;
    const next = asiLevelsFor(player.classId).find((at) => at > player.level);
    const rows = (player.feats || []).filter((entry) => FEATS[entry.id]).map((entry) => {
      const def = FEATS[entry.id];
      const picked = Object.entries(def.picks || {}).flatMap(([key, pick]) => (entry.picks[key] || []).map((id) => (SPELLS[id]?.name || SKILLS[id]?.name || CLASSES[id]?.name || itemCatalog[id]?.name || MANEUVERS[id]?.name || (pick.label === "Style" && FIGHTING_STYLES[id]?.name) || id)));
      return `<li><b>${escapeHtml(def.name)}${picked.length ? ` (${escapeHtml(picked.join(", "))})` : ""}.</b> ${escapeHtml(def.text)}${entry.ability ? ` ${entry.ability.toUpperCase()} +1.` : ""}</li>`;
    });
    if (next) rows.push(`<li class="locked">Next improvement or feat at level ${next}.</li>`);
    heading.insertAdjacentHTML("beforebegin", `<h3>Feats</h3><ul class="trait-list">${rows.join("")}</ul>`);
  };

  const baseLevel = levelUpIfNeeded;
  levelUpIfNeeded = function levelUpWithFeats() {
    const before = player.level;
    baseLevel();
    if (player.level > before) {
      countImprovements();
      pathNudge();
    }
  };
  const baseApply = applyCharacter;
  applyCharacter = function applyCharacterWithFeats(record, options = {}) {
    // Half of some feats is an ability point, which is kept with the other points you've spent.
    if (!options.keepProgress) player.feats = [];
    featCache.key = "";
    baseApply(record, options);
    countImprovements();
  };
}

// ------------------------------------------------------------------ Where a feat bends a rule

{
  const baseHp = maxHitPointsFor;
  maxHitPointsFor = function maxHitPointsWithFeats(record, level, scores) {
    const mine = record === player.record;
    return baseHp(record, level, scores) + (mine && hasFeat("tough") ? level * 2 : 0);
  };
  const basePassive = passivePerception;
  passivePerception = () => basePassive() + (hasFeat("observant") ? 5 : 0);

  const baseDash = heroDash;
  heroDash = function heroDashNoted(cost) {
    if (combatState) combatState.dashedAt = combatState.turnSerial;
    baseDash(cost);
  };
  const baseBreak = breakHiding;
  breakHiding = function breakHidingNoted() {
    if (combatState?.heroHidden) combatState.hidAt = combatState.turnSerial;
    baseBreak();
  };
  const baseLoading = rangedBlocked;
  rangedBlocked = () => (hasFeat("crossbow") ? "" : baseLoading());
  const baseCover = coverBonus;
  coverBonus = function coverBonusPastCover(from, to) {
    if (from?.hero && hasFeat(castNow ? "sniper" : "sharp")) return 0;
    return baseCover(from, to);
  };
  const baseRange = spellRangeFeet;
  spellRangeFeet = (spell, meta) => baseRange(spell, meta) * (spell.attack && spell.range !== "touch" && hasFeat("sniper") ? 2 : 1);

  const baseAdjust = adjustDamage;
  adjustDamage = function adjustDamageAdept(ent, amount, type) {
    const out = baseAdjust(ent, amount, type);
    if (castNow && ent !== player && /^resists/.test(out.note) && player.feats?.some((entry) => entry.id === "adept" && entry.picks.element?.[0] === type)) return { amount, note: "" };
    return out;
  };
  const baseDice = weaponDice;
  weaponDice = function weaponDiceBrawling(weapon, style) {
    const dice = baseDice(weapon, style);
    return !weapon && dice[1] < 4 && hasFeat("brawler") ? [1, 4, 0] : dice;
  };
  const baseProficient = weaponIsProficient;
  weaponIsProficient = (item) => (!!item?.improvised && hasFeat("brawler")) || baseProficient(item);

  const baseOff = offhandReady;
  offhandReady = function offhandReadyDual() {
    const off = offBlade();
    const main = inHand();
    return baseOff() || (hasFeat("dual") && main && off && !main.twoHanded && !off.twoHanded ? off : null);
  };

  // Sentinels: nobody slips past by being careful, and nobody gets any further.
  const baseThreats = opportunityThreats;
  opportunityThreats = function opportunityThreatsSentinel(mover, from, to) {
    const list = baseThreats(mover, from, to);
    const hero = combatState?.heroF;
    if (mover.hero || mover.ally || !mover.disengaged || !hasFeat("sentinel") || !hero || list.includes(hero)) return list;
    const near = tileGap(fighterTile(hero), from) <= heroReach() && tileGap(fighterTile(hero), to) > heroReach();
    return near && fighterAlive(hero) && hero.reaction && canReact(player) ? [...list, hero] : list;
  };
  const baseOpportunity = opportunityAttack;
  opportunityAttack = async function opportunityAttackSentinel(attacker, mover) {
    const before = mover.ent.hp;
    await baseOpportunity(attacker, mover);
    if (combatState && attacker.hero && hasFeat("sentinel") && mover.ent.hp > 0 && mover.ent.hp < before) {
      mover.haltedAt = combatState.turnSerial;
      fxFloat("Stopped", "#ffd36b", mover.ent.x, mover.ent.y - 70, 15);
    }
  };
}
