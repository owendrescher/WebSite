"use strict";
// What every creature can actually do in a fight: its named attacks, what it throws,
// its spells and tricks, and the traits that make one kind fight unlike another.
// Kits are written as shares of the creature's own numbers, so a Dread wolf and a
// first-night wolf fight the same way at different strengths. Monsters with a full
// stat block (bestiary.js) keep their own dice and only gain what's added here.
//
// Also here: the card that stops the fight to explain what was just done to you, and
// the running caption that says whose turn it is and what they're doing.

// ------------------------------------------------------------------ The kits

// An attack: { name, type, part (share of the creature's damage), ranged: [near, far],
//   shot: how the missile looks, plus: extra dice after a hit, status: what a hit does }
const blow = (name, type, part = 1, extra = {}) => ({ name, type, part, ...extra });
const missile = (name, type, near, far, part = 1, shot = null, extra = {}) => ({ name, type, part, ranged: [near, far], shot, ...extra });
const JAVELIN = missile("Javelin", "piercing", 30, 120, 0.85);
const LONGBOW = missile("Longbow", "piercing", 150, 600);
const SHORTBOW = missile("Shortbow", "piercing", 80, 320);
const SLING = missile("Sling", "bludgeoning", 30, 120, 1, { kind: "stone" });

// each: every attack in the list, every turn. first: which one it favours.
const KITS = {
  // Beasts
  Wolf: { melee: [blow("Bite", "piercing")] },
  "Dire Wolf": { melee: [blow("Bite", "piercing")] },
  "Wild Dog": { melee: [blow("Bite", "piercing")] },
  "Marsh Hound": { melee: [blow("Bite", "piercing")] },
  "Stoneback Boar": { melee: [blow("Tusks", "slashing")], traits: ["Charge", "Relentless"] },
  "Cave Bear": { melee: [blow("Bite", "piercing", 0.55), blow("Claws", "slashing", 0.7)], each: true },
  "Marsh Lurker": { melee: [blow("Bite", "piercing"), blow("Crush", "bludgeoning", 1.2)], traits: ["Drags You Under"] },

  // Outlaws
  Bandit: { melee: [blow("Scimitar", "slashing")], ranged: missile("Light Crossbow", "piercing", 80, 320) },
  "Bandit Scout": { melee: [blow("Shortsword", "piercing", 0.9)], ranged: LONGBOW, traits: ["Nimble Escape"] },
  "Bandit Archer": { melee: [blow("Shortsword", "piercing", 0.9)], ranged: LONGBOW },
  "Barrow Bandit": { melee: [blow("Shortsword", "piercing")], ranged: missile("Hand Crossbow", "piercing", 30, 120, 0.9), special: ["dust"] },
  "Bandit Captain": { melee: [blow("Scimitar", "slashing", 0.6), blow("Scimitar", "slashing", 0.6), blow("Dagger", "piercing", 0.4)], each: true, ranged: missile("Thrown Dagger", "piercing", 20, 60, 0.8) },
  Cutpurse: { melee: [blow("Dagger", "piercing")], ranged: missile("Thrown Dagger", "piercing", 20, 60), traits: ["Sneak Attack", "Nimble Escape", "Light Fingers"] },
  Raider: { melee: [blow("Greataxe", "slashing")], ranged: missile("Handaxe", "slashing", 20, 60, 0.85), traits: ["Aggressive"] },
  "River Knife": { melee: [blow("Dagger", "piercing", 0.6), blow("Off-hand Dagger", "piercing", 0.5)], each: true, ranged: missile("Thrown Dagger", "piercing", 20, 60, 0.9), traits: ["Nimble Escape"] },
  Poacher: { melee: [blow("Skinning Knife", "slashing", 0.8)], ranged: LONGBOW, special: ["snare"] },
  "Toll Keeper": { melee: [blow("Greatclub", "bludgeoning")], ranged: JAVELIN },
  "Hedge Mage": { melee: [blow("Quarterstaff", "bludgeoning")], ranged: missile("Fire Bolt", "fire", 120, 120, 1.3, { kind: "bolt", style: "orb", color: "#ff8a3c", glow: "#ffd59a" }, { spell: true }), special: ["holdPerson", "magicMissile"], shoots: true },

  // Goblins and kobolds
  "Goblin Delver": { melee: [blow("Miner's Pick", "piercing")], ranged: missile("Thrown Pick", "piercing", 20, 60, 0.8), traits: ["Nimble Escape"] },
  "Goblin Slinger": { melee: [blow("Dagger", "piercing", 0.8)], ranged: SLING, traits: ["Nimble Escape"] },
  "Goblin Hexer": { melee: [blow("Bone Dagger", "piercing")], ranged: missile("Ray of Sickness", "poison", 60, 60, 1.3, { kind: "bolt", style: "orb", color: "#8fd04a", glow: "#e6ffb0" }, { spell: true, status: { id: "poisoned", save: "con", rounds: 1 } }), special: ["bane", "blindness"], shoots: true },
  "Goblin Boss": { melee: [blow("Scimitar", "slashing", 0.65), blow("Scimitar", "slashing", 0.6)], each: true, ranged: JAVELIN, traits: ["Nimble Escape"] },
  "Kobold Sapper": { melee: [blow("Sharpened Pick", "piercing")], ranged: missile("Thrown Pick", "piercing", 20, 60, 0.8), special: ["bomb"], traits: ["Pack Tactics"] },
  "Kobold Slinger": { melee: [blow("Dagger", "piercing", 0.8)], ranged: SLING, traits: ["Pack Tactics"] },

  // The dead
  "Skeleton Sentry": { melee: [blow("Shortsword", "piercing")], ranged: SHORTBOW },
  "Skeleton Archer": { melee: [blow("Shortsword", "piercing", 0.9)], ranged: SHORTBOW },
  "Barrow Wight": { melee: [blow("Longsword", "slashing", 0.7), blow("Life Drain", "necrotic", 0.6)], each: true, ranged: LONGBOW },
  "Crypt Ghoul": { melee: [blow("Claws", "slashing"), blow("Bite", "piercing", 1.2)] },
  "Bog Corpse": { melee: [blow("Slam", "bludgeoning")], special: ["marshGas"] },

  // Farmyard and forest
  Dog: { melee: [blow("Bite", "piercing")] },
  Cat: { melee: [blow("Claws", "slashing")] },
  Horse: { melee: [blow("Hooves", "bludgeoning")] },
  Cow: { melee: [blow("Gore", "piercing")], traits: ["Charge"] },
  Goat: { melee: [blow("Ram", "bludgeoning")], traits: ["Charge"] },
  Pig: { melee: [blow("Tusks", "slashing")] },
  Sheep: { melee: [blow("Butt", "bludgeoning")] },
  Deer: { melee: [blow("Hooves", "piercing")] },
  Chicken: { melee: [blow("Beak", "piercing")] },
  Raven: { melee: [blow("Beak", "piercing")] },
};

// Townsfolk fight with whatever their work puts in their hands.
const FOLK_KITS = [
  [/captain/i, { melee: [blow("Longsword", "slashing", 0.75), blow("Shield Bash", "bludgeoning", 0.5)], each: true, ranged: JAVELIN }],
  [/guard|watch/i, { melee: [blow("Spear", "piercing")], ranged: missile("Thrown Spear", "piercing", 20, 60) }],
  [/smith/i, { melee: [blow("Forge Hammer", "bludgeoning")] }],
  [/hunter|scout|fletcher/i, { melee: [blow("Hunting Knife", "piercing")], ranged: SHORTBOW }],
  [/farm|shepherd|stable/i, { melee: [blow("Pitchfork", "piercing")] }],
  [/wood|carpent/i, { melee: [blow("Hatchet", "slashing")] }],
  [/fish|sail|dock/i, { melee: [blow("Boathook", "piercing")] }],
  [/./, { melee: [blow("Fists", "bludgeoning")] }],
];

const WEAPON_KITS = {
  sword: { melee: [blow("Sword", "slashing")] },
  axe: { melee: [blow("Axe", "slashing")] },
  dagger: { melee: [blow("Dagger", "piercing")] },
  bow: { melee: [blow("Knife", "piercing", 0.8)], ranged: SHORTBOW },
  hammer: { melee: [blow("Hammer", "bludgeoning")] },
  staff: { melee: [blow("Staff", "bludgeoning")] },
  spear: { melee: [blow("Spear", "piercing")], ranged: missile("Thrown Spear", "piercing", 20, 60) },
};

// Things the bestiary's monsters throw, breathe out and glare with, from their stat blocks.
const rock = (dice, bonus, near = 60, far = 240) => ({ name: "Rock", type: "bludgeoning", dice, bonus, ranged: [near, far], shot: { kind: "stone" } });
const SRD_EXTRAS = {
  Goblin: { ranged: { name: "Shortbow", type: "piercing", dice: [1, 6, 2], bonus: 4, ranged: [80, 320] } },
  Kobold: { ranged: { name: "Sling", type: "bludgeoning", dice: [1, 4, 2], bonus: 4, ranged: [30, 120], shot: { kind: "stone" } } },
  Orc: { ranged: { name: "Javelin", type: "piercing", dice: [1, 6, 3], bonus: 5, ranged: [30, 120] } },
  Gnoll: { ranged: { name: "Longbow", type: "piercing", dice: [1, 8, 1], bonus: 3, ranged: [150, 600] } },
  Hobgoblin: { ranged: { name: "Longbow", type: "piercing", dice: [1, 8, 1], bonus: 3, ranged: [150, 600] } },
  Bugbear: { ranged: { name: "Javelin", type: "piercing", dice: [1, 6, 2], bonus: 4, ranged: [30, 120] } },
  Skeleton: { ranged: { name: "Shortbow", type: "piercing", dice: [1, 6, 2], bonus: 4, ranged: [80, 320] } },
  Ogre: { ranged: { name: "Javelin", type: "piercing", dice: [2, 6, 4], bonus: 6, ranged: [30, 120] } },
  "Hill Giant": { ranged: rock([3, 10, 5], 8) },
  "Stone Giant": { ranged: rock([4, 10, 6], 9) },
  "Frost Giant": { ranged: rock([4, 10, 6], 9) },
  "Fire Giant": { ranged: rock([4, 10, 7], 11) },
  "Giant Spider": { special: ["web"] },
  Mummy: { special: ["glare"], traits: ["Mummy Rot"] },
  Minotaur: { traits: ["Charge", "Reckless"] },
  "Giant Scorpion": { traits: ["Grips With Its Claws"] },
};
{
  const riders = (kind, list) => {
    if (BESTIARY[kind]) BESTIARY[kind].riders = list;
    if (FOE_STATS[kind]) FOE_STATS[kind].riders = list;
  };
  const only = (kind, on) => riders(kind, (FOE_STATS[kind]?.riders || []).map((rider) => ({ ...rider, on })));
  only("Ghoul", ["Claws"]);
  only("Crypt Ghoul", ["Claws"]);
  only("Tarrasque", ["Tail"]);
  only("Minotaur", ["Gore"]);
  riders("Giant Spider", []);
  riders("Mummy", []);
  riders("Giant Scorpion", [{ cond: "grappled", escape: 12, on: ["Claw"], text: "A claw closes on you" }]);
}

// A caster for the outlaws, who until now had none.
Object.assign(FOE_LOOKS, { "Hedge Mage": { ...FOE_LOOKS.Cutpurse, cloth: "#3f3560", hood: "#2a2344", weapon: "staff" } });
FOE_STATS["Hedge Mage"] = { type: "humanoid", saves: { str: -1, dex: 2, con: 0, int: 3, wis: 1, cha: 0 }, caster: true };
FOE_FAMILIES["Hedge Mage"] = FOE_FAMILIES.Bandit;
for (const lead of ["Bandit", "Bandit Scout", "Barrow Bandit", "Cutpurse", "Raider", "Bandit Captain"]) if (FOE_CREWS[lead]) FOE_CREWS[lead] = { ...FOE_CREWS[lead], healer: "Hedge Mage" };

// A story foe wearing a bestiary monster's shape fights like it, at the story's strength.
function kitFor(kind) {
  if (KITS[kind]) return KITS[kind];
  const m = BESTIARY[kind];
  if (!m) return null;
  const count = Math.max(1, m.multi || 1);
  const list = Array.from({ length: Math.min(count, 3) }, (_, i) => m.attacks[i % m.attacks.length]);
  const share = list.length > 1 ? 1.25 / list.length : 1;
  const extra = SRD_EXTRAS[kind] || {};
  const throws = extra.ranged;
  return {
    melee: list.map((atk) => blow(atk.name, atk.type, share)), each: list.length > 1,
    ranged: throws ? missile(throws.name, throws.type, throws.ranged[0], throws.ranged[1], 1, throws.shot) : null,
    special: [...(extra.special || []), ...(m.breath ? ["breath"] : [])], breath: m.breath, traits: [...(m.traits || []), ...(extra.traits || [])],
  };
}

function kitOf(foe) {
  if (!foe) return {};
  if (foe.npcRef) return FOLK_KITS.find(([role]) => role.test(foe.npcRef.role || foe.npcRef.workName || "Neighbour"))[1];
  const kind = baseFoeKind(foe.kind);
  if (BESTIARY[kind]) return { ...(SRD_EXTRAS[kind] || {}), breath: BESTIARY[kind].breath, srd: true };
  return KITS[kind] || WEAPON_KITS[FOE_LOOKS[kind]?.weapon] || { melee: [blow("Strike", foeStats(foe).type === "beast" ? "piercing" : "bludgeoning")] };
}

function foeHasTrait(foe, name) {
  const starts = (list) => !!list?.some((trait) => trait.startsWith(name));
  return starts(srdOf(foe)?.traits) || starts(kitOf(foe).traits);
}

// The attack being made right now, whichever kind of stat block it comes from.
function strikeOf(foe) {
  if (!foe) return null;
  return foe.strike || foe.srdAttack || srdOf(foe)?.attacks[0] || null;
}

// ------------------------------------------------------------------ Dice from their own numbers

const averageDamage = ([n, d, b = 0]) => (n * (d + 1)) / 2 + b;

function shareDice(dice, part = 1) {
  if (part === 1) return dice.slice();
  const [n, d] = dice;
  const goal = averageDamage(dice) * part;
  const count = Math.max(1, Math.round(n * Math.min(part, 1.5)));
  const sides = [12, 10, 8, 6, 4].find((s) => s <= d && (count * (s + 1)) / 2 <= goal + 0.6) || Math.min(4, d);
  return [count, sides, Math.max(0, Math.round(goal - (count * (sides + 1)) / 2))];
}

// Dice for a trick or spell: so many d6, by how hard the creature hits.
function trickDice(foe, share = 1) {
  return [Math.max(1, Math.round((Math.max(4, averageDamage(foe.damage)) * share) / 3.5)), 6];
}

const trickDc = (foe) => clamp(8 + (foe.attackBonus || 2), 10, 18);
const diceWords = ([n, d, b]) => `${n}d${d}${b ? `+${b}` : ""}`;

// ------------------------------------------------------------------ Choosing and landing attacks

{
  const baseType = foeDamageType;
  foeDamageType = function foeDamageTypeKit(foe) {
    return foe.strike?.type || baseType(foe);
  };
  const baseRange = foeRange;
  foeRange = function foeRangeKit(foe) {
    return foe.strike?.ranged || kitOf(foe).ranged?.ranged || baseRange(foe);
  };
  const baseRanged = foeIsRanged;
  foeIsRanged = function foeIsRangedKit(foe) {
    const kit = kitOf(foe);
    return !!kit.ranged && (!!kit.shoots || baseRanged(foe));
  };
}

// The name of what's coming, over the one doing it and in the caption.
async function callStrike(f, atk, targetF) {
  if (!combatState || !atk) return;
  fxFloat(atk.name, atk.spell ? "#d9b8ff" : "#ffd2a8", f.ent.x, f.ent.y - 62, 15);
  tellTurn(`${f.ent.kind} ${atk.spell ? "casts" : atk.ranged ? "looses" : "attacks with"} ${atk.name}${targetF ? `, at ${targetF.hero ? "you" : targetF.ent.name || targetF.ent.kind}` : ""}…`, true);
  await combatWait(0.42);
}

function chooseBlows(foe, targetF) {
  const kit = kitOf(foe);
  if (kit.each) return kit.melee;
  const kind = baseFoeKind(foe.kind);
  // A ghoul claws until you're helpless, then feeds. A lurker holds on, then squeezes.
  if (kit.melee.length > 1 && (hasCondition(targetF.ent, "paralyzed") || (kit.melee[1].name === "Crush" && hasCondition(targetF.ent, "grappled")))) return [kit.melee[1]];
  return kind ? [kit.melee[0]] : [];
}

{
  const base = foeAttack;
  const strike = async (f, options, atk) => {
    const foe = f.ent;
    const kept = { damage: foe.damage, attackBonus: foe.attackBonus };
    foe.strike = atk;
    foe.damage = atk.dice || shareDice(foe.damage, atk.part);
    if (atk.bonus !== undefined) foe.attackBonus = atk.bonus;
    try {
      await callStrike(f, atk, options.target || combatState?.heroF);
      if (fightLive(combatState)) await base(f, { ...options, single: true });
    } finally {
      foe.strike = null;
      Object.assign(foe, kept);
    }
  };
  foeAttack = async function foeAttackWithKit(f, options = {}) {
    const fight = combatState;
    const foe = f.ent;
    const targetF = options.target || fight.heroF;
    const kit = kitOf(foe);
    const far = fighterGap(f, targetF) > 1;
    if (far && kit.ranged) {
      if (kit.ranged.spell && targetF.hero && (await offerCounterspell(foe, 1, kit.ranged.name))) return;
      if (fightLive(fight)) await strike(f, options, kit.ranged);
      return;
    }
    if (kit.srd) {
      const m = srdOf(foe);
      // A minotaur that has built up speed leads with its horns.
      if (m.attacks.some((atk) => atk.name === "Gore") && !options.opportunity && foeCharged(foe)) {
        await strike(f, options, m.attacks.find((atk) => atk.name === "Gore"));
        return;
      }
      await base(f, options);
      return;
    }
    const list = options.opportunity ? [kit.melee[0]] : chooseBlows(foe, targetF);
    const wasDown = !!fight.dying;
    for (let i = 0; i < list.length; i += 1) {
      if (!fightLive(fight) || foe.hp <= 0) return;
      // Nobody hacks away at someone who has dropped.
      if (targetF.hero ? player.hp <= 0 && (!wasDown || i > 0) : !fighterAlive(targetF)) return;
      await strike(f, options, list[i]);
    }
  };
}

const besideTarget = (f, targetF) => aliveFoeFighters().some((other) => other !== f && fighterGap(other, targetF) <= 1 && canAct(other.ent));

// Advantage and disadvantage that come from what the creature is.
function foeKitEdge(f, targetF, ranged) {
  const foe = f.ent;
  const adv = [];
  const dis = [];
  if (!foe.softGroup && foeHasTrait(foe, "Pack Tactics") && besideTarget(f, targetF)) adv.push("Pack Tactics");
  if (!ranged && hasStatus(foe, "foe_reckless")) adv.push("Reckless");
  if (!ranged && foe.strike?.name === "Crush") adv.push("has hold of you");
  if (ranged && aliveHeroSide().some((other) => fighterGap(f, other) <= 1 && canAct(other.ent))) dis.push("enemy beside it");
  return { adv, dis };
}

function aliveHeroSide() {
  const c = combatState;
  return c ? [c.heroF, ...allyFighters()].filter((other) => fighterAlive(other)) : [];
}

registerStatus("foe_reckless", { name: "Reckless", icon: "‼", color: "#ff9c6a", text: "It swings without a thought for defence: attacks against it have advantage.", mods: { attackedAdv: "reckless foe" } });
registerStatus("life_drained", { name: "Life Drained", icon: "☠", color: "#a7b6d8", text: "The grave has hold of you: you can't regain hit points.", mods: { noHeal: true } });
registerStatus("mummy_rot", { name: "Mummy Rot", icon: "☣", color: "#b8a86a", text: "Rot runs through the wound: you can't regain hit points.", mods: { noHeal: true } });

async function extraHurt(f, victim, dice, type, label) {
  if (!combatState || victim.hp <= 0) return 0;
  await srdExtraDamage(f.ent, victim, { name: label, plus: [dice[0], dice[1], type] });
  await combatWait(0.3);
  return 1;
}

function onceATurn(foe, what) {
  const key = `${what}:${combatState.round}`;
  foe.usedOnce ||= {};
  if (foe.usedOnce[what] === key) return false;
  foe.usedOnce[what] = key;
  return true;
}

// A foe's hit has landed and its damage is done. What else comes with it?
async function foeBlowLands(f, targetF, info) {
  const fight = combatState;
  if (!fightLive(fight)) return;
  const foe = f.ent;
  const victim = targetF.ent;
  const atk = strikeOf(foe);
  const type = foeDamageType(foe);
  const standing = () => fightLive(fight) && victim.hp > 0;
  if (standing() && foeHasTrait(foe, "Martial Advantage") && besideTarget(f, targetF) && onceATurn(foe, "martial")) await extraHurt(f, victim, [2, 6], type, "Martial Advantage");
  if (standing() && foeHasTrait(foe, "Surprise Attack") && fight.round === 1 && onceATurn(foe, "surprise")) await extraHurt(f, victim, [2, 6], type, "Surprise Attack");
  if (standing() && foeHasTrait(foe, "Sneak Attack") && (info.edge || besideTarget(f, targetF)) && onceATurn(foe, "sneak")) await extraHurt(f, victim, trickDice(foe, 0.6), type, "Sneak Attack");
  if (standing() && !info.ranged && foeHasTrait(foe, "Charge") && foeCharged(foe) && onceATurn(foe, "charge")) await extraHurt(f, victim, srdOf(foe) ? [2, 8] : trickDice(foe, 0.5), type, "Charge");
  if (standing() && atk?.status) await tryCondition(f, targetF, { name: atk.name, spell: atk.spell, save: atk.status.save, cond: atk.status });
  if (standing() && atk?.name === "Life Drain") {
    const healed = Math.min(foe.maxHp - foe.hp, Math.round(averageDamage(foe.damage)));
    if (healed > 0) {
      foe.hp += healed;
      fxFloat(`+${healed}`, "#9fe08a", foe.x, foe.y - 50, 17);
      appendCombatLog(`${foe.kind} drinks in ${healed} of the life it took.`);
    }
    await tryCondition(f, targetF, { name: "Life Drain", save: "con", cond: { id: "life_drained", rounds: 2 }, text: "Its cold hand pulls the warmth out of you." });
  }
  if (standing() && foeHasTrait(foe, "Mummy Rot")) await tryCondition(f, targetF, { name: "Mummy Rot", save: "con", dc: 12, cond: { id: "mummy_rot", rounds: 10 }, text: "The wound greys at the edges as you look at it." });
  if (standing() && targetF.hero && foeHasTrait(foe, "Light Fingers") && !foe.tookGold && player.gold > 0) {
    foe.tookGold = Math.min(player.gold, 2 + Math.floor(Math.random() * 6) + player.level);
    player.gold -= foe.tookGold;
    fight.spoils.gold += foe.tookGold;
    fxFloat(`-${foe.tookGold} gold`, "#f4d78a", player.x, player.y - 74, 16);
    appendCombatLog(`${foe.kind} cuts ${foe.tookGold} gold from your belt. Win, and you'll have it back.`);
    updateHud();
  }
  if (fightLive(fight) && victim.hp <= 0 && !targetF.hero && !info.ranged && foeHasTrait(foe, "Rampage") && onceATurn(foe, "rampage")) {
    const next = aliveHeroSide().filter((other) => fighterGap(f, other) <= 4).sort((a, b) => fighterGap(f, a) - fighterGap(f, b))[0];
    if (next) {
      appendCombatLog(`${foe.kind} howls over the fallen and goes for ${next.hero ? "you" : next.ent.kind} (Rampage).`);
      const spot = fighterGap(f, next) > 1 ? approachSquare(f, next, 15) : null;
      if (spot) await walkPath(f, pathTo(pathField(f, 15), spot.tx, spot.ty));
      if (fightLive(fight) && fighterAlive(f) && fighterGap(f, next) <= 1) await foeAttack(f, { target: next, opportunity: true });
    }
  }
}

// ------------------------------------------------------------------ Moving like what they are

function foeCharged(foe) {
  const from = foe.turnFrom;
  const f = combatState && fighterOf(foe);
  return !!from && !!f && tileGap(from, fighterTile(f)) >= 3;
}

// Orcs and raiders come at you faster than they walk.
function foeExtraMove(f, targetF, speed) {
  if (!foeHasTrait(f.ent, "Aggressive") || fighterGap(f, targetF) <= 1 + speed / GRID_FEET || speed <= 0) return 0;
  appendCombatLog(`${f.ent.kind} breaks into a run (Aggressive).`);
  return speed;
}

function foeCanThrow(f, targetF) {
  const { ranged } = kitOf(f.ent);
  return !!ranged && fighterGap(f, targetF) > 1 && fighterGap(f, targetF) * GRID_FEET <= ranged.ranged[1] && fightersSee(f, targetF);
}

// Strike, then slip out of reach before you can answer.
async function foeSlipAway(f, targetF) {
  const foe = f.ent;
  if (!targetF || !foeHasTrait(foe, "Nimble Escape") || fighterGap(f, targetF) > 1 || !canAct(foe) || foe.hp > foe.maxHp * 0.7) return;
  if (statusMods(foe).speedZero || Math.random() < 0.4) return;
  f.disengaged = true;
  appendCombatLog(`${foe.kind} ducks away before you can answer (Nimble Escape).`);
  await foeRetreat(f, Math.max(GRID_FEET, Math.floor(effectiveSpeed(foe, f.speed) / 2 / GRID_FEET) * GRID_FEET));
}

// ------------------------------------------------------------------ Spells and tricks

// near: how far it reaches, in feet. burst: squares round the target. cone/line: feet.
const FOE_TRICKS = {
  bane: { name: "Bane", spell: 1, uses: 1, near: 30, save: "cha", cond: { id: "bane", rounds: 10 }, words: "A curse settles on you, and every swing feels a moment late.", fx: { color: "#9a6ad8", glow: "#e2c8ff" } },
  blindness: { name: "Blindness", spell: 2, uses: 1, near: 30, min: 3, save: "con", cond: { id: "blinded", rounds: 10, repeat: "end" }, words: "The world goes out like a lamp.", fx: { color: "#3a3048", glow: "#a890d0" } },
  holdPerson: { name: "Hold Person", spell: 2, uses: 1, near: 60, min: 4, save: "wis", person: true, cond: { id: "paralyzed", rounds: 10, repeat: "end" }, words: "Every muscle you own stops listening.", fx: { color: "#d8c46a", glow: "#fff3b8" } },
  magicMissile: { name: "Magic Missile", spell: 1, uses: 2, near: 120, sure: true, dice: () => [3, 4, 3], type: "force", words: "Three darts of light bend round your guard. They never miss.", fx: { color: "#a88cff", glow: "#f0e8ff", darts: true } },
  dust: { name: "Grave Dust", uses: 1, near: 5, save: "con", cond: { id: "blinded", rounds: 1 }, words: "A fistful of barrow dust, straight in the eyes.", fx: { color: "#a89a80", glow: "#e0d4b8" } },
  snare: { name: "Snare", uses: 1, near: 30, save: "dex", cond: { id: "restrained", escape: 11 }, words: "A wire loop you never saw snaps tight round your leg.", fx: { color: "#8a7a58", glow: "#d8c89a" } },
  web: { name: "Web", recharge: 5, near: 60, save: "dex", dc: 12, cond: { id: "restrained", escape: 12 }, words: "Sticky silk lashes your arms to your sides.", fx: { color: "#e8e8e0", glow: "#ffffff" } },
  bomb: { name: "Powder Bomb", uses: 1, near: 60, burst: 1, save: "dex", dice: (foe) => trickDice(foe, 1.4), type: "fire", half: true, words: "A clay pot, a hissing fuse, and no time to think.", fx: { color: "#ff8a3c", glow: "#ffe0a0", blast: true } },
  marshGas: { name: "Marsh Gas", recharge: 6, near: 15, cone: 15, save: "con", dice: (foe) => trickDice(foe, 1), type: "poison", half: true, words: "It opens its mouth, and the bog comes out.", fx: { color: "#7a9a4a", glow: "#d0e890" } },
  glare: { name: "Dreadful Glare", uses: 1, near: 60, save: "wis", dc: 11, cond: { id: "frightened", rounds: 1 }, words: "It looks at you, and something very old in you wants to run.", fx: { color: "#b07ad8", glow: "#e8c8ff" } },
};

const tricksLeft = (foe, id) => {
  const trick = FOE_TRICKS[id];
  foe.tricks ||= {};
  return foe.tricks[id] ?? trick.uses ?? 1;
};

// Its breath, a spell or a trick, if there's one worth using. True if that was its action.
async function foeSpecial(f, targetF) {
  const foe = f.ent;
  if (!targetF || !fighterAlive(targetF) || combatState.dying) return false;
  const kit = kitOf(foe);
  if (kit.breath && (await foeBreathes(f, targetF, kit.breath))) return true;
  const ready = [];
  for (const id of kit.special || []) {
    const trick = FOE_TRICKS[id];
    if (!trick) continue;
    if (trick.recharge && tricksLeft(foe, id) <= 0 && rollDicePlain(1, 6) >= trick.recharge) foe.tricks[id] = 1;
    if (tricksLeft(foe, id) <= 0 || (trick.min && player.level < trick.min && !foeTierBonus(foe))) continue;
    if (fighterGap(f, targetF) * GRID_FEET > trick.near || !fightersSee(f, targetF)) continue;
    if (trick.cond && (hasStatus(targetF.ent, trick.cond.id) || immuneToCondition(targetF.ent, trick.cond.id))) continue;
    // It won't catch itself in its own blast.
    if (trick.burst && fighterGap(f, targetF) <= trick.burst) continue;
    ready.push(id);
  }
  if (!ready.length || Math.random() < 0.25) return false;
  await useTrick(f, targetF, ready[Math.floor(Math.random() * ready.length)]);
  return true;
}

function tilesOfTrick(f, targetF, trick) {
  const at = fighterTile(targetF);
  if (trick.cone || trick.line) return templateTiles({ kind: trick.line ? "line" : "cone", length: trick.line || trick.cone }, fighterTile(f), at.tx, at.ty);
  if (!trick.burst) return [];
  const tiles = [];
  for (let dy = -trick.burst; dy <= trick.burst; dy += 1) for (let dx = -trick.burst; dx <= trick.burst; dx += 1) {
    const tile = { tx: at.tx + dx, ty: at.ty + dy };
    if (!combatTerrain(tile.tx, tile.ty).blocked) tiles.push(tile);
  }
  return tiles;
}

const onTiles = (tiles) => aliveHeroSide().filter((other) => {
  const at = fighterTile(other);
  return tiles.some((tile) => tile.tx === at.tx && tile.ty === at.ty);
});

async function useTrick(f, targetF, id) {
  const fight = combatState;
  const foe = f.ent;
  const trick = FOE_TRICKS[id];
  foe.tricks[id] = tricksLeft(foe, id) - 1;
  await castWindup(f, trick);
  if (!fightLive(fight)) return;
  if (trick.spell && targetF.hero && (await offerCounterspell(foe, trick.spell, trick.name))) {
    fxBurst(foe.x, foe.y - 24, ["#9ad8ff", "#ffffff"], 18, 90);
    await combatWait(0.6);
    return;
  }
  if (!fightLive(fight)) return;
  const tiles = tilesOfTrick(f, targetF, trick);
  const caught = tiles.length ? onTiles(tiles) : [targetF];
  if (!caught.includes(targetF)) caught.push(targetF);
  if (trick.cone || trick.line) fxCone(tiles, trick.fx.color);
  else for (let i = 0; i < (trick.fx.darts ? 3 : 1); i += 1) await launchProjectile(f, targetF, { kind: "bolt", style: trick.fx.darts ? "dart" : "orb", color: trick.fx.color, glow: trick.fx.glow, hit: true, curve: (i - 1) * 20 });
  if (trick.fx.blast) {
    fxExplosion(targetF.ent.x, targetF.ent.y, TILE * 1.4, trick.fx);
    fxShake(9);
    combatSound("blast");
  }
  await combatWait(0.4);
  await landTrick(f, caught, trick);
}

async function castWindup(f, trick) {
  const foe = f.ent;
  fxFloat(trick.spell ? `Casts ${trick.name}` : trick.name, trick.fx.glow, foe.x, foe.y - 66, 18);
  tellTurn(`${foe.kind} ${trick.spell ? "is casting" : "uses"} ${trick.name}!`, true);
  if (trick.spell) fxCircle(foe.x, foe.y + 10, 30, trick.fx, { runes: 4 + trick.spell, life: 1.1 });
  combatSound("power");
  await combatWait(1);
}

// Everyone caught makes one save against one roll of the dice.
async function landTrick(f, caught, trick) {
  const fight = combatState;
  const foe = f.ent;
  const dc = (trick.dc ? trick.dc + foeTierBonus(foe) : trickDc(foe));
  const dice = trick.dice?.(foe);
  const full = dice ? rollDicePlain(dice[0], dice[1]) + (dice[2] || 0) : 0;
  for (const targetF of caught) {
    if (!fightLive(fight) || foe.hp <= 0) return;
    if (!fighterAlive(targetF)) continue;
    const victim = targetF.ent;
    if (trick.person && creatureType(victim) !== "humanoid") continue;
    let saved = false;
    if (trick.save) {
      saved = targetF.hero ? heroSavingThrow(trick.save, dc, `${foe.kind}: ${trick.name}`, { tags: trick.spell ? ["magic"] : [] }).success : foeSavingThrow(victim, trick.save, dc, trick.name).saved;
      await combatWait(0.9);
    }
    let dealt = 0;
    if (dice && (!saved || trick.half)) {
      const amount = saved ? Math.floor(full / 2) : full;
      dealt = await hurtCreature(victim, amount, trick.type, { label: trick.name, source: f });
      appendCombatLog(`${trick.name} ${saved ? "clips" : "catches"} ${targetF.hero ? "you" : victim.kind}: ${dealt || 0} ${trick.type}.`);
    }
    let status = null;
    if (trick.cond && !saved && fightLive(fight) && victim.hp > 0) status = giveCondition(f, victim, trick.cond, trick.save, dc);
    if (!dice) appendCombatLog(status ? heldWords(trick.name, targetF, status) : `${targetF.hero ? "You shake" : `${victim.kind} shakes`} off ${trick.name}.`);
    if (targetF.hero && fightLive(fight)) await explainToHero({ foe, name: trick.name, spell: trick.spell, words: trick.words, save: trick.save, saved, dealt, type: trick.type, status });
  }
}

function giveCondition(f, victim, cond, save, dc) {
  const status = addStatus(victim, cond.id, {
    source: f.ent, rounds: cond.rounds || null,
    save: cond.repeat ? { ability: save, dc, when: cond.repeat } : null,
    data: cond.escape ? { escape: cond.escape + foeTierBonus(f.ent) } : null,
  });
  if (status && victim === player && ["paralyzed", "stunned", "unconscious", "incapacitated"].includes(cond.id)) endConcentration("You lose your focus.");
  return status;
}

// "Snare: you are restrained." But a curse is just itself: "Bane takes hold of you."
function heldWords(name, targetF, status) {
  const whom = targetF.hero ? "you" : targetF.ent.kind;
  return CONDITIONS[status.id] ? `${name}: ${whom} ${targetF.hero ? "are" : "is"} ${status.name.toLowerCase()}.` : `${name} takes hold of ${whom}.`;
}

// A condition riding on a hit.
async function tryCondition(f, targetF, { name, spell, save, dc, cond, text }) {
  const victim = targetF.ent;
  if (hasStatus(victim, cond.id) || immuneToCondition(victim, cond.id)) return;
  const need = dc ? dc + foeTierBonus(f.ent) : trickDc(f.ent);
  const saved = targetF.hero ? heroSavingThrow(save, need, `${f.ent.kind}: ${name}`).success : foeSavingThrow(victim, save, need, name).saved;
  await combatWait(0.7);
  if (saved || !combatState) {
    if (combatState) appendCombatLog(`${targetF.hero ? "You shake" : `${victim.kind} shakes`} off ${name}.`);
    return;
  }
  const status = giveCondition(f, victim, cond, save, need);
  if (!status) return;
  appendCombatLog(heldWords(name, targetF, status));
  if (targetF.hero) await explainToHero({ foe: f.ent, name, spell, words: text, save, saved: false, status });
}

// Breath: as far as its size allows, a cone or a line, and everyone in it.
async function foeBreathes(f, targetF, breath) {
  const foe = f.ent;
  if (foe.breathReady === false) {
    if (rollDicePlain(1, 6) < breath.recharge) return false;
    foe.breathReady = true;
    appendCombatLog(`${foe.kind} draws a deep breath.`);
  }
  const reach = /Ancient/.test(foe.kind) ? 90 : /Adult/.test(foe.kind) ? 60 : /Wyrmling/.test(foe.kind) || foeStats(foe).size === "Medium" ? 15 : 30;
  const straight = breath.type === "lightning" || breath.type === "acid";
  if (fighterGap(f, targetF) * GRID_FEET > reach || !fightersSee(f, targetF)) return false;
  foe.breathReady = false;
  const color = { fire: "#ff7a2c", cold: "#a8e0ff", acid: "#a8d83c", lightning: "#8ab8ff", poison: "#7ab04a" }[breath.type] || "#ffffff";
  const trick = {
    name: breath.name, near: reach, [straight ? "line" : "cone"]: reach, save: breath.save, dc: srdOf(foe) ? breath.dc : trickDc(foe) - foeTierBonus(foe), type: breath.type, half: true,
    dice: () => (srdOf(foe) ? breath.dice : trickDice(foe, 1.8)), fx: { color, glow: "#ffffff" },
    words: { fire: "The air itself catches.", cold: "Your breath freezes before it leaves you.", acid: "It hisses where it lands, and it lands on you.", lightning: "A white line, and then the noise.", poison: "A green fog with teeth in it." }[breath.type],
  };
  await castWindup(f, trick);
  if (!fightLive(combatState)) return true;
  const tiles = tilesOfTrick(f, targetF, trick);
  fxCone(tiles, color);
  fxShake(12);
  combatSound("blast");
  await combatWait(0.5);
  const caught = onTiles(tiles);
  if (!caught.includes(targetF)) caught.push(targetF);
  await landTrick(f, caught, trick);
  return true;
}

// What a monster does before anything else on its turn: terror, recklessness, new heads.
async function foeOpening(f) {
  const foe = f.ent;
  foe.turnFrom = fighterTile(f);
  if (foeHasTrait(foe, "Frightful Presence") && !foe.showedPresence) {
    foe.showedPresence = true;
    const trick = { name: "Frightful Presence", save: "wis", dc: srdOf(foe)?.cr >= 20 ? 21 : 19, cond: { id: "frightened", rounds: 10, repeat: "end" }, words: "It turns its whole attention on you, and your knees make up their own mind.", fx: { color: "#b07ad8", glow: "#f0d0ff" } };
    await castWindup(f, trick);
    fxShockwave(foe.x, foe.y, trick.fx.color, TILE * 5);
    await landTrick(f, aliveHeroSide().filter((other) => fightersSee(f, other)), trick);
  }
  if (!fightLive(combatState)) return;
  if (foeHasTrait(foe, "Reckless") && foe.hp > foe.maxHp * 0.4) {
    addStatus(foe, "foe_reckless", { rounds: 1, tick: "start" });
    appendCombatLog(`${foe.kind} fights recklessly: it's harder to dodge now, and easier to hit.`);
  }
  if (foe.lostHeads) {
    if (foe.srdHeadsBurned) appendCombatLog(`${foe.kind}'s necks are seared shut. Nothing grows back.`);
    else {
      foe.heads += foe.lostHeads * 2;
      foe.hp = Math.min(foe.maxHp, foe.hp + 10 * foe.lostHeads);
      appendCombatLog(`Two heads grow where each was lost: ${foe.kind} has ${foe.heads}. Fire would stop that.`);
      fxFloat(`${foe.heads} heads!`, "#9fe08a", foe.x, foe.y - 70, 18);
      await combatWait(0.8);
    }
    foe.lostHeads = 0;
    foe.srdHeadsBurned = false;
  }
}

{
  const base = hurtFoe;
  hurtFoe = async function hurtFoeKit(target, amount, options = {}) {
    if (target && combatState && target.hp > 0) {
      const type = target.srdHitType;
      if (foeHasTrait(target, "Relentless") && amount >= target.hp && amount - target.hp <= 7 + foeTierBonus(target) * 4 && !target.relentlessUsed && !options.crit) {
        target.relentlessUsed = true;
        amount = target.hp - 1;
        appendCombatLog(`${target.kind} should be down, and isn't (Relentless).`);
        if (amount <= 0) return undefined;
      }
      if (foeHasTrait(target, "Multiple Heads")) {
        target.heads ||= 5;
        if (type === "fire") target.srdHeadsBurned = true;
        const turn = combatState.turnSerial || 0;
        if (target.headTurn !== turn) Object.assign(target, { headTurn: turn, headHurt: 0 });
        target.headHurt += amount;
        if (target.headHurt >= 25 && target.heads > 1 && amount < target.hp) {
          target.headHurt = -Infinity;
          target.heads -= 1;
          target.lostHeads = (target.lostHeads || 0) + 1;
          appendCombatLog(`One of ${target.kind}'s heads comes off.`);
        }
      }
    }
    return base(target, amount, options);
  };

  const baseSave = foeSavingThrow;
  foeSavingThrow = function foeSavingThrowKit(ent, ability, dc, label, options = {}) {
    const proof = ent && !ent.summon && foeHasTrait(ent, "Magic Resistance");
    const out = baseSave(ent, ability, dc, label, proof ? { ...options, adv: true } : options);
    if (!out.saved && ent && !ent.summon && foeHasTrait(ent, "Legendary Resistance") && (ent.legendary ?? 3) > 0) {
      ent.legendary = (ent.legendary ?? 3) - 1;
      fxFloat("Legendary Resistance", "#f4d78a", ent.x, ent.y - 74, 16);
      appendCombatLog(`${ent.kind} fails, and simply refuses to (${ent.legendary} Legendary Resistance${ent.legendary === 1 ? "" : "s"} left).`);
      return { ...out, saved: true };
    }
    return out;
  };
}

// A new fight finds everyone fresh.
{
  const base = combatReady;
  combatReady = function combatReadyKit(ent) {
    const foe = base(ent);
    for (const key of ["tricks", "strike", "srdAttack", "usedOnce", "heads", "lostHeads", "headTurn", "legendary", "relentlessUsed", "tookGold", "showedPresence", "turnFrom", "breathReady"]) delete foe[key];
    return foe;
  };
  // The card on a target lists what it can do.
  const baseLine = creatureLine;
  creatureLine = function creatureLineKit(foe) {
    const kit = kitOf(foe);
    const parts = [baseLine(foe)];
    const word = (atk) => `${atk.name} +${atk.bonus ?? foe.attackBonus} ${diceWords(atk.dice || shareDice(foe.damage, atk.part))} ${atk.type}`;
    if (!kit.srd) parts.push(`${kit.each ? "Multiattack: " : ""}${(kit.melee || []).map(word).join(", ")}`);
    if (kit.ranged) parts.push(`${word(kit.ranged)} (${kit.ranged.ranged[0] === kit.ranged.ranged[1] ? kit.ranged.ranged[0] : kit.ranged.ranged.join("/")} ft)`);
    const tricks = (kit.special || []).map((id) => FOE_TRICKS[id]?.name || (id === "breath" ? kit.breath?.name : "")).filter(Boolean);
    if (tricks.length) parts.push(`Also: ${tricks.join(", ")}`);
    const traits = [...new Set([...(srdOf(foe)?.traits || []), ...(kit.traits || [])])];
    if (traits.length) parts.push(traits.join(", "));
    return parts.join(" · ");
  };
}

// ------------------------------------------------------------------ The card

const QUIET_CARDS_KEY = "waymark-vale.quietCards";
const effectCard = { resolve: null, quiet: new Set() };
try {
  effectCard.quiet = new Set(JSON.parse(localStorage.getItem(QUIET_CARDS_KEY) || "[]"));
} catch (error) {
  // No storage: every card shows.
}

const SAVE_NAMES = { str: "Strength", dex: "Dexterity", con: "Constitution", int: "Intelligence", wis: "Wisdom", cha: "Charisma" };

function howLong(status) {
  if (!status) return "";
  const bits = [];
  if (status.data?.escape) bits.push("Until you break free. Use your action to try (Strength or Dexterity).");
  else if (status.id === "prone") bits.push("Until you stand up, which takes half your movement.");
  else if (status.rounds === 1) bits.push("Until the end of your next turn.");
  else if (status.rounds) bits.push(`Up to ${status.rounds} rounds.`);
  else bits.push("Until it's removed, or the fight ends.");
  if (status.save) bits.push(`You try a ${SAVE_NAMES[status.save.ability]} save at the ${status.save.when} of each of your turns, and passing one ends it.`);
  return bits.join(" ");
}

// Stops the fight until you've read what was just done to you.
function explainToHero({ foe, name, spell, words, save, saved, dealt, type, status }) {
  if (!combatState || combatState.resolved || effectCard.quiet.has(name)) return Promise.resolve();
  closeEffectCard();
  let box = document.getElementById("effectCard");
  if (!box) {
    box = document.createElement("section");
    box.id = "effectCard";
    box.className = "effect-card hidden";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "What just happened");
    document.body.append(box);
    box.addEventListener("click", (event) => {
      if (event.target.closest("button")) closeEffectCard();
    });
  }
  const rows = [];
  if (save) rows.push(["Your save", `${SAVE_NAMES[save]}: <b class="${saved ? "good" : "bad"}">${saved ? "passed" : "failed"}</b>`]);
  if (dealt !== undefined && type) rows.push(["Damage", dealt ? `${dealt} ${escapeHtml(type)}${saved ? " (halved)" : ""}` : "None"]);
  if (status) rows.push([escapeHtml(status.name), escapeHtml(heroWords(status.text))], ["Lasts", escapeHtml(howLong(status))]);
  else if (saved && !type) rows.push(["Effect", "You shake it off. Nothing happens."]);
  box.innerHTML = `
    <div>
      <p class="eyebrow">${escapeHtml(foe.kind)} ${spell ? `casts a level ${spell === true ? 1 : spell} spell` : "on you"}</p>
      <h2>${escapeHtml(name || status?.name || "")}</h2>
      ${words ? `<p class="words">${escapeHtml(words)}</p>` : ""}
      <dl>${rows.map(([label, text]) => `<div><dt>${label}</dt><dd>${text}</dd></div>`).join("")}</dl>
      <footer><label><input type="checkbox"> Don't stop for ${escapeHtml(name || "this")} again</label><button type="button" class="primary">Continue <kbd>Space</kbd></button></footer>
    </div>`;
  box.dataset.name = name || "";
  box.classList.remove("hidden");
  combatState.told = 0;
  return new Promise((resolve) => {
    effectCard.resolve = resolve;
  });
}

// Conditions are written about "it". On your own card they're about you.
function heroWords(text) {
  return String(text || "").replace(/\bIts\b/g, "Your").replace(/\bits\b/g, "your").replace(/\bagainst it\b/g, "against you").replace(/\bit can see\b/g, "you can see").replace(/\bit won't\b/g, "you won't").replace(/\bcharmed it\b/g, "charmed you").replace(/\bhalf your speed\b/g, "half your movement").replace(/\bFails\b/g, "You fail").replace(/^Can't/, "You can't");
}

function explainCondition(foe, status, { name, text, save }) {
  return explainToHero({ foe, name: name || status.name, words: text ? `${text}.` : "", save, saved: false, status });
}

function closeEffectCard() {
  const box = document.getElementById("effectCard");
  if (box && !box.classList.contains("hidden")) {
    if (box.querySelector("input")?.checked && box.dataset.name) {
      effectCard.quiet.add(box.dataset.name);
      try {
        localStorage.setItem(QUIET_CARDS_KEY, JSON.stringify([...effectCard.quiet]));
      } catch (error) {
        // Remembered for this visit only.
      }
    }
    box.classList.add("hidden");
  }
  const done = effectCard.resolve;
  effectCard.resolve = null;
  done?.();
}

window.addEventListener("keydown", (event) => {
  if (!effectCard.resolve) return;
  event.stopImmediatePropagation();
  if (![" ", "Enter", "Escape"].includes(event.key) || event.repeat) return;
  event.preventDefault();
  closeEffectCard();
}, true);

{
  const base = closeupHeld;
  closeupHeld = function closeupHeldForCard() {
    return !!effectCard.resolve || base();
  };
  const baseEnd = finishCombat;
  finishCombat = function finishCombatKit(fight) {
    closeEffectCard();
    showTell(null);
    return baseEnd(fight);
  };
}

// ------------------------------------------------------------------ The caption

// While it isn't your turn, the last few things that happened stay on screen in words.
function showTell(fight) {
  const box = document.getElementById("turnTell");
  if (!box) return;
  const show = !!fight && fight.turn !== "player" && fight.turn !== "intro" && !!fight.tell?.length;
  box.classList.toggle("hidden", !show);
  if (!show) return;
  box.querySelector("strong").textContent = fight.active?.ent.name || fight.active?.ent.kind || "";
  box.querySelector("ol").innerHTML = fight.tell.slice(-3).map((line) => `<li class="${line.now ? "now" : ""}">${escapeHtml(line.text)}</li>`).join("");
}

function tellTurn(text, now = false) {
  const fight = combatState;
  if (!fight || fight.resolved) return;
  fight.tell ||= [];
  // "Wolf attacks with Bite…" gives way to how it went.
  fight.tell = fight.tell.filter((line) => !line.now);
  fight.tell.push({ text, now });
  if (!now) fight.told = (fight.told || 0) + text.length;
  showTell(fight);
}

{
  const base = appendCombatLog;
  appendCombatLog = function appendCombatLogTold(text) {
    base(text);
    if (combatState) tellTurn(withoutDc(text));
  };
  const baseBanner = turnBanner;
  turnBanner = async function turnBannerTold(title, subtitle, side) {
    if (combatState) {
      combatState.tell = [];
      combatState.told = 0;
      showTell(combatState);
    }
    return baseBanner(title, subtitle, side);
  };
}

// Long enough to read what happened before the next one starts.
async function turnRest(fight) {
  if (!fightLive(fight)) return;
  const words = fight.told || 0;
  fight.told = 0;
  await combatWait(clamp(0.7 + words * 0.013, 0.8, 2.4));
}
