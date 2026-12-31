"use strict";
// What every class can do on its turn, after the 5e rules: weapon attacks with
// real reach and range, spells with their own ranges and areas, resources, and
// the enemy's attacks. The grid, turn order and presentation live in combat.js.

const UNDEAD_FOES = /Skeleton|Wight|Ghoul|Corpse/;

// Normal / long range in feet, by weapon id.
const WEAPON_RANGES = {
  light_crossbow: [80, 320], heavy_crossbow: [100, 400], hand_crossbow: [30, 120],
  shortbow: [80, 320], longbow: [150, 600], sling: [30, 120],
  handaxe: [20, 60], dagger: [20, 60], javelin: [30, 120], dart: [20, 60], spear: [20, 60], light_hammer: [20, 60],
};

const EXTRA_ATTACK_CLASSES = new Set(["barbarian", "fighter", "monk", "paladin", "ranger"]);

// How each class ability is used on the grid: what it costs and what it reaches.
const ABILITY_TACTICS = {
  second_wind: { cost: "bonus", target: "self", icon: "✚" },
  action_surge: { cost: "free", target: "self", icon: "⚡" },
  rage: { cost: "bonus", target: "self", icon: "♨" },
  reckless: { cost: "free", target: "self", icon: "!" },
  flurry: { cost: "bonus", target: "foe", range: 5, icon: "✊" },
  martial_arts: { cost: "bonus", target: "foe", range: 5, icon: "✊" },
  lay_on_hands: { cost: "action", target: "self", icon: "✋" },
  divine_smite: { cost: "free", target: "self", icon: "☀" },
  hunters_mark: { cost: "bonus", target: "foe", range: 90, icon: "◎" },
  hex: { cost: "bonus", target: "foe", range: 90, icon: "◉" },
  fire_bolt: { cost: "action", target: "foe", range: 120, icon: "🔥" },
  eldritch_blast: { cost: "action", target: "foe", range: 120, icon: "✦" },
  produce_flame: { cost: "action", target: "foe", range: 30, icon: "🔥" },
  guiding_bolt: { cost: "action", target: "foe", range: 120, icon: "✧" },
  sacred_flame: { cost: "action", target: "foe", range: 60, icon: "☼" },
  vicious_mockery: { cost: "action", target: "foe", range: 60, icon: "♪" },
  thunderwave: { cost: "action", target: "burst", radius: 10, icon: "◌" },
  burning_hands: { cost: "action", target: "cone", length: 15, icon: "🔥" },
  magic_missile: { cost: "action", target: "foe", range: 120, icon: "➹" },
  cure_wounds: { cost: "action", target: "self", icon: "✚" },
  healing_word: { cost: "bonus", target: "self", icon: "✚" },
  breath_weapon: { cost: "action", target: "breath", icon: "≋" },
};

const SPELL_LOOKS = {
  fire_bolt: { color: "#ff7a2f", glow: "#ffd08a", bolt: true },
  produce_flame: { color: "#ffa23a", glow: "#ffe0a0", bolt: true },
  eldritch_blast: { color: "#a86bff", glow: "#e2cbff", bolt: true },
  guiding_bolt: { color: "#ffe98a", glow: "#fffbe0", bolt: true },
  magic_missile: { color: "#7cc8ff", glow: "#e0f4ff", bolt: true },
  sacred_flame: { color: "#ffe9a8", glow: "#ffffff" },
  vicious_mockery: { color: "#d68cff", glow: "#f6e0ff" },
  thunderwave: { color: "#9fd4ff", glow: "#ffffff" },
  burning_hands: { color: "#ff7a2f", glow: "#ffd08a" },
};

function rollDicePlain(count, sides) {
  let total = 0;
  for (let i = 0; i < count; i += 1) total += Math.floor(Math.random() * sides) + 1;
  return total;
}

function playersTurn() {
  return !!combatState && combatState.turn === "player" && !combatState.resolved;
}

function betterOf(a, b) {
  return abilityMod(a) >= abilityMod(b) ? a : b;
}

function shillelaghWeapon(weapon, style) {
  return style !== "ranged" && !!weapon && /quarterstaff|club/.test(weapon.baseId || weapon.id || "") && typeof statusMods === "function" && (statusMods(player).shillelagh || hasLastingSpell?.("shillelagh"));
}

function weaponAttackAbility(weapon, style) {
  if (shillelaghWeapon(weapon, style)) return spellAbility() || "wis";
  if (!weapon) return player.classId === "monk" ? betterOf("str", "dex") : "str";
  if (weapon.finesse || (player.classId === "monk" && weaponIsProficient(weapon) && !weapon.heavy)) return betterOf("str", "dex");
  if (style === "ranged" && !weapon.thrown) return "dex";
  return weapon.ability || "str";
}

function martialArtsDie() {
  return player.level >= 17 ? 10 : player.level >= 11 ? 8 : player.level >= 5 ? 6 : 4;
}

// [count, sides, flat]. An unarmed strike without training is a flat 1.
function weaponDice(weapon, style = "melee") {
  if (shillelaghWeapon(weapon, style)) return [1, 8, weapon.damage?.[2] || 0];
  if (weapon?.versatile && style !== "ranged" && offHandFree()) return [weapon.versatile[0], weapon.versatile[1], weapon.damage[2] || 0];
  if (weapon?.damage) return weapon.damage;
  return player.classId === "monk" ? [1, martialArtsDie(), 0] : [1, 1, 0];
}

function weaponRange(weapon) {
  if (!weapon) return null;
  const known = WEAPON_RANGES[weapon.baseId || weapon.id];
  if (known) return known;
  if (weapon.thrown) return [20, 60];
  if (weapon.style === "ranged") return [80, 320];
  return null;
}

// Anyone can pick up a stone: an improvised weapon, 1d4 at 20/60 ft, no proficiency.
const THROWN_STONE = { id: "thrown_stone", name: "Thrown Stone", type: "weapon", slot: "ranged", style: "ranged", thrown: true, improvised: true, ability: "str", damage: [1, 4, 0] };

// What a ranged attack uses: your bow or sling, else a weapon you can throw, else a stone.
function heroRangedWeapon() {
  const ranged = getEquippedItem("ranged");
  if (ranged) return ranged;
  const main = getEquippedItem("weapon");
  return main?.thrown ? main : THROWN_STONE;
}

function extraAttackCount() {
  if (!EXTRA_ATTACK_CLASSES.has(player.classId) || player.level < 5) return 0;
  if (player.classId === "fighter") return player.level >= 20 ? 3 : player.level >= 11 ? 2 : 1;
  return 1;
}

function spellDiceCount(ability) {
  if (!ability.scales) return ability.dice[0];
  return ability.dice[0] + (player.level >= 17 ? 3 : player.level >= 11 ? 2 : player.level >= 5 ? 1 : 0);
}

function weaponAttackBonus(weapon, style) {
  return abilityMod(weaponAttackAbility(weapon, style)) + (weaponIsProficient(weapon) ? player.proficiencyBonus : 0);
}

// ------------------------------------------------------------- Edges and odds

// Everything on the battlefield that tilts a hero's attack, with its reason.
function heroAttackEdges(target, style, weapon) {
  const c = combatState;
  const adv = [];
  const dis = [];
  if (c.edge && (!c.edgeTarget || c.edgeTarget === target)) adv.push(c.edge);
  if (style === "melee" && c.reckless && weaponAttackAbility(weapon, style) === "str") adv.push("Reckless");
  const squares = fighterGap(c.heroF, foeFighter(target));
  if (style !== "melee") {
    const range = style === "spell" ? null : weaponRange(weapon);
    if (range && squares * GRID_FEET > range[0]) dis.push("long range");
    if (aliveFoeFighters().some((fighter) => fighterGap(fighter, c.heroF) <= 1 && canAct(fighter.ent))) dis.push("an enemy within 5 ft");
  }
  if (weapon?.heavy && raceOf().size === "Small") dis.push("heavy weapon in small hands");
  const marks = statusAttackEdges(player, target, squares, style !== "melee");
  adv.push(...marks.adv);
  dis.push(...marks.dis);
  return { adv: [...new Set(adv)], dis: [...new Set(dis)] };
}

function hitChance(bonus, ac, adv, dis) {
  let p = clamp((21 - (ac - bonus)) / 20, 0.05, 0.95);
  if (adv && !dis) p = 1 - (1 - p) * (1 - p);
  else if (dis && !adv) p *= p;
  return p;
}

function diceText(count, sides, flat = 0) {
  if (sides <= 1) return `${count + flat}`;
  return `${count}d${sides}${flat ? modText(flat) : ""}`;
}

// What the target card and tooltip show before you commit to an attack.
function attackPreview(target, style) {
  const weapon = style === "ranged" ? heroRangedWeapon() : getEquippedItem("weapon");
  const edges = heroAttackEdges(target, style, weapon);
  const bonus = weaponAttackBonus(weapon, style);
  const dice = weaponDice(weapon, style);
  const flat = (dice[2] || 0) + abilityMod(weaponAttackAbility(weapon, style));
  const cover = style === "ranged" ? coverBonus(combatState.heroF, foeFighter(target)) : 0;
  return {
    cover, ac: foeEffectiveAc(target) + cover,
    name: weapon?.name || "Unarmed Strike",
    bonus,
    chance: hitChance(bonus + heroAttackBonusFromStatuses("weapon").bonus, foeEffectiveAc(target) + cover, edges.adv.length, edges.dis.length),
    damage: dice[1] <= 1 ? `${Math.max(1, 1 + flat)}` : diceText(dice[0], dice[1], flat),
    adv: edges.adv.length && !edges.dis.length,
    dis: edges.dis.length && !edges.adv.length,
    why: edges.adv.length && edges.dis.length ? `${edges.adv[0]} and ${edges.dis[0]} cancel out` : (edges.adv.length ? edges.adv : edges.dis).join(", "),
  };
}

// ------------------------------------------------------------- Hero attacks

function weaponDamageSpec(weapon, ability, style, target, crit, hadAdv) {
  const c = combatState;
  const mult = crit ? 2 : 1;
  const groups = [];
  const flat = [];
  const dice = weaponDice(weapon, style);
  const name = weapon?.name || "Unarmed Strike";
  if (dice[1] > 1) groups.push({ count: dice[0] * mult, sides: dice[1], label: name, color: "#8c2a24" });
  else flat.push({ value: 1, label: "Unarmed" });
  if (dice[2]) flat.push({ value: dice[2], label: "Weapon" });
  const mod = abilityMod(ability);
  if (mod) flat.push({ value: mod, label: ability.toUpperCase() });
  if (crit && style === "melee" && hasTrait("savageAttacks") && dice[1] > 1) groups.push({ count: 1, sides: dice[1], label: "Savage Attacks", color: "#7a3b1c" });
  if (c.raging && style === "melee" && ability === "str") flat.push({ value: player.level >= 9 ? 3 : 2, label: "Rage" });
  if (hasInvocation("lifedrinker") && style === "melee" && abilityMod("cha") > 0) flat.push({ value: abilityMod("cha"), label: "Lifedrinker" });
  if (player.classId === "rogue" && hadAdv && !c.sneakUsed && !weapon?.improvised && (weapon?.finesse || style === "ranged")) {
    c.sneakUsed = true;
    groups.push({ count: Math.ceil(player.level / 2) * mult, sides: 6, label: "Sneak Attack", color: "#34345a" });
  }
  return { title: `${name} damage`, groups, flat, crit, min: 1 };
}

// One weapon attack. `reaction` attacks (opportunity attacks) cost nothing else.
async function heroWeaponAttack(target, style, options = {}) {
  const c = combatState;
  const weapon = options.offhand ? getEquippedItem("shield") : style === "ranged" ? heroRangedWeapon() : getEquippedItem("weapon");
  if (!options.reaction) spendAttack();
  const shot = style === "ranged" ? spendAmmo(weapon) : null;
  gearAttack = { weapon, style, offhand: !!options.offhand, shot };
  const ability = weaponAttackAbility(weapon, style);
  const label = weapon?.name || "Unarmed Strike";
  const edges = heroAttackEdges(target, style, weapon);
  const hadAdv = edges.adv.length > 0 && edges.dis.length === 0;
  breakHiding();
  const targetF = foeFighter(target);
  if (style === "ranged") await lungeAt(c.heroF, targetF, 4);
  else await lungeAt(c.heroF, targetF, 13);
  const boost = heroAttackBonusFromStatuses("weapon");
  const boostDice = rollStatusDice(boost.dice);
  const cover = style === "ranged" ? coverBonus(c.heroF, targetF) : 0;
  const result = rollD20(ability, foeEffectiveAc(target) + cover, options.name ? `${options.name}: ${label}` : options.offhand ? `Off Hand: ${label}` : options.reaction ? `Opportunity Attack: ${label}` : label, {
    attack: true,
    bonus: boost.bonus + boostDice.total,
    proficient: weaponIsProficient(weapon) || (player.magic?.pactBoon === "blade" && player.classId === "warlock"),
    adv: edges.adv.join(", ") || undefined,
    dis: edges.dis.join(", ") || undefined,
  });
  if (c.edge && edges.adv.includes(c.edge)) {
    c.edge = null;
    c.edgeTarget = null;
  }
  if (style === "ranged") await launchProjectile(c.heroF, targetF, { kind: weapon.improvised || /sling/.test(weapon.baseId || weapon.id) ? "stone" : "arrow", hit: result.success, tip: shot?.elem ? DAMAGE_COLORS[shot.elem.type] : weapon.elem && itemActive(weapon) ? DAMAGE_COLORS[weapon.elem.type] : null });
  await combatWait(0.42);
  const blow = { target, style, weapon, ability, label, hadAdv, result, ranged: style === "ranged", spec: null, crit: false };
  await featAttackRolled(blow);
  await closeupOutcome(c.heroF, targetF, { hit: result.success, crit: result.crit, ranged: style === "ranged", total: result.total, ac: result.dc });
  if (!result.success) {
    combatSound("miss");
    actorDodge(target);
    await featMissed(blow);
    appendCombatLog(`${label} misses ${target.kind}${result.fumble ? " (natural 1)" : ""}.`);
    combatState.status = result.fumble ? "A clumsy swing that finds only air." : "The attack goes wide.";
    return;
  }
  const crit = result.crit || (style === "melee" && statusMods(target).meleeCrit);
  if (crit && !result.crit) fxFloat("Helpless: critical!", "#ffe066", target.x, target.y - 70, 14);
  const spec = weaponDamageSpec(weapon, ability, style, target, crit, hadAdv);
  const extras = heroHitExtras(target, "weapon", crit);
  spec.groups.push(...extras.groups);
  Object.assign(blow, { spec, crit });
  await featHitChoices(blow);
  if (style === "melee") {
    const smite = await offerDivineSmite(target, crit);
    if (smite) spec.groups.push(smite);
  }
  const roll = await rollDamageTray(spec);
  // The fight can end while the dice are still tumbling.
  if (!combatState || combatState.resolved || target.hp <= 0) return;
  const typed = typedWeaponDamage(target, spec, roll, weapon, shot);
  gearHitFx(target, weapon, shot, crit);
  if (typed.total > 0) await hurtFoe(target, typed.total, { crit, label });
  else fxFloat("Immune", "#d8d2c0", target.x, target.y - 72, 14);
  wakeOnDamage(target);
  appendCombatLog(`${crit ? "Critical! " : ""}${label} hits ${target.kind} for ${typed.total}${roll.extras}${typed.note}.`);
  await gearAfterHit(target, weapon, shot, typed.total);
  await featAfterHit(blow, typed.total);
  for (const after of extras.after) await after.run(makeSpellContext({ spell: SPELLS[after.status.data?.spellId] || { id: "rider", name: after.status.name, fx: {} }, ability: spellAbility() || "cha" }, 1), target, after.status);
}

// `o` can change the strike: { ability, dice, type, bonus, ranged }.
async function heroUnarmedStrike(target, label, o = {}) {
  const ability = o.ability || betterOf("str", "dex");
  const targetF = foeFighter(target);
  if (!targetF || target.hp <= 0) return;
  const edges = heroAttackEdges(target, o.ranged ? "ranged" : "melee", null);
  const hadAdv = edges.adv.length > 0 && !edges.dis.length;
  breakHiding();
  await lungeAt(combatState.heroF, targetF, o.ranged ? 4 : 12);
  const boost = heroAttackBonusFromStatuses("weapon");
  const result = rollD20(ability, foeEffectiveAc(target), label, { attack: true, proficient: true, bonus: (o.bonus || 0) + boost.bonus + rollStatusDice(boost.dice).total, adv: edges.adv.join(", ") || undefined, dis: edges.dis.join(", ") || undefined });
  if (o.ranged) await launchProjectile(combatState.heroF, targetF, { kind: "bolt", color: o.color || "#ffe9a8", glow: "#ffffff", hit: result.success });
  await combatWait(0.42);
  const blow = { target, style: o.ranged ? "ranged" : "melee", weapon: null, ability, label, hadAdv, result, ranged: !!o.ranged, unarmed: true, spec: null, crit: result.crit, flurry: /Flurry/.test(label) };
  await featAttackRolled(blow);
  await closeupOutcome(combatState.heroF, targetF, { hit: result.success, crit: result.crit, ranged: !!o.ranged, total: result.total, ac: result.dc });
  if (!result.success) {
    combatSound("miss");
    actorDodge(target);
    await featMissed(blow);
    appendCombatLog(`${label}: the strike misses ${target.kind}.`);
    return;
  }
  const mult = result.crit ? 2 : 1;
  const flat = abilityMod(ability) ? [{ value: abilityMod(ability), label: ability.toUpperCase() }] : [];
  const dice = o.dice || [1, martialArtsDie()];
  const type = o.type || "bludgeoning";
  blow.spec = { title: `${label} damage`, groups: [{ count: dice[0] * mult, sides: dice[1], label: o.dice ? label : "Martial Arts", color: "#6d4a24", type }], flat, crit: result.crit, min: 1 };
  blow.spec.groups.push(...heroHitExtras(target, "weapon", result.crit).groups);
  await featHitChoices(blow);
  const roll = await rollDamageTray(blow.spec);
  if (!combatState) return;
  const typed = typedWeaponDamage(target, blow.spec, roll, { dmg: type, bonus: player.level >= 6 ? 1 : 0 }, null);
  if (typed.total > 0) await hurtFoe(target, typed.total, { crit: result.crit, label });
  else fxFloat("Immune", "#d8d2c0", target.x, target.y - 72, 14);
  wakeOnDamage(target);
  appendCombatLog(`${label} hits ${target.kind} for ${typed.total}${roll.extras}${typed.note}.`);
  await featAfterHit(blow, typed.total);
}

// ------------------------------------------------------------- Resources

function spendAbilityResource(ability) {
  if (!ability.res || ability.res === "layOnHands") return true;
  if ((player.res[ability.res] || 0) < 1) return false;
  player.res[ability.res] -= 1;
  return true;
}

function abilityRemaining(ability) {
  return ability.res ? player.res[ability.res] || 0 : null;
}

// A mark whose target has fallen can be moved without spending another slot.
function markCanTransfer(ability) {
  const mark = combatState?.mark;
  return (ability.id === "hex" || ability.id === "hunters_mark") && !!mark && mark.target.hp <= 0;
}

function abilityBlockedReason(ability) {
  const c = combatState;
  if (ability.res && abilityRemaining(ability) < 1 && !markCanTransfer(ability)) return "Nothing left until you rest.";
  if (ability.id === "rage" && c?.raging) return "Already raging.";
  if ((ability.id === "hex" || ability.id === "hunters_mark") && c?.mark && c.mark.target.hp > 0) return `Already on ${c.mark.target.kind}.`;
  if (ability.id === "divine_smite" && c?.smiteReady) return "Already prepared.";
  if ((ability.kind === "heal" || ability.id === "second_wind" || ability.id === "lay_on_hands") && player.hp >= player.maxHp) return "You're unhurt.";
  return "";
}

// ------------------------------------------------------------- Spells and features

function enemySavingThrow(saveName, dc, label, enemy = combatState.enemy) {
  return foeSavingThrow(enemy, saveName, dc, label).saved;
}

// One damage roll, and everyone caught makes their own save.
async function castAreaSave(label, save, dc, spec, victims, look = {}) {
  breakHiding();
  const roll = await rollDamageTray(spec);
  if (!combatState) return;
  const parts = [];
  for (const foe of victims) {
    if (foe.hp <= 0) continue;
    const saved = enemySavingThrow(save, dc, label, foe);
    const dealt = saved ? Math.max(1, Math.floor(roll.total / 2)) : roll.total;
    parts.push(`${foe.kind} ${dealt}${saved ? " (saved)" : ""}`);
    hurtCreature(foe, dealt, look.type, { label, colors: [look.color || "#ffb05c", look.glow || "#ffd479"], quiet: true });
    await combatWait(0.2);
  }
  await combatWait(0.5);
  await settleDyingFoes();
  appendCombatLog(parts.length ? `${label}: ${parts.join(", ")}.` : `${label} catches no one.`);
  combatState.status = parts.length ? `${label} rolls over them.` : "The blast hits nothing but ground.";
}

async function heroHeal(label, groups, flat) {
  const roll = await rollDamageTray({ title: label, groups, flat, heal: true });
  const before = player.hp;
  player.hp = clamp(player.hp + roll.total, 1, player.maxHp);
  healFx(player.hp - before);
  appendCombatLog(`${label} restores ${player.hp - before} HP.`);
  updateHud();
}

function breathShape() {
  const ancestry = DRACONIC_ANCESTRIES[player.draconic] || DRACONIC_ANCESTRIES.red;
  return ["black", "blue", "brass", "bronze", "copper"].includes(player.draconic) ? { kind: "line", length: 30, ancestry } : { kind: "cone", length: 15, ancestry };
}

// Runs a class ability once its cost is paid and its target chosen.
async function runCombatAbility(ability, choice) {
  const c = combatState;
  const target = choice?.foe || null;
  const victims = choice?.foes || [];
  switch (ability.kind) {
    case "breath": {
      const shape = breathShape();
      const ancestry = shape.ancestry;
      const dc = 8 + abilityMod("con") + player.proficiencyBonus;
      const count = player.level >= 16 ? 5 : player.level >= 11 ? 4 : player.level >= 6 ? 3 : 2;
      fxCone(choice.tiles, ancestry.color);
      combatSound("blast");
      fxShake(7);
      await castAreaSave(`${ancestry.name} breath`, ancestry.save, dc, { title: `${ancestry.name} breath (${ancestry.damage})`, groups: [{ count, sides: 6, label: `${ancestry.damage} breath`, color: shade(ancestry.color, -0.3) }], flat: [], min: 1 }, victims, { color: ancestry.color, type: ancestry.damage });
      return;
    }
    default:
      break;
  }
  switch (ability.id) {
    case "second_wind":
      await heroHeal("Second Wind", [{ count: 1, sides: 10, label: "Second Wind", color: "#2f6b36" }], [{ value: player.level, label: "Level" }]);
      c.status = "Breath returns to your chest.";
      break;
    case "action_surge":
      c.eco.action += 1;
      c.eco.surged = true;
      fxRing(player.x, player.y, "#f4d78a");
      combatSound("power");
      appendCombatLog("Action Surge: you push past your limit and gain another action.");
      c.status = "You have another action this turn.";
      break;
    case "rage":
      c.raging = true;
      fxRing(player.x, player.y, "#e2553b");
      fxBurst(player.x, player.y - 20, ["#e2553b", "#ffb05c", "#ffffff"], 20, 110);
      fxShake(6);
      combatSound("power");
      appendCombatLog("You fly into a Rage.");
      c.status = "+2 melee damage with Strength, and damage against you is halved.";
      break;
    case "reckless":
      c.reckless = true;
      c.recklessActive = true;
      combatSound("power");
      appendCombatLog("You throw caution aside: advantage on your melee attacks, but they get it against you.");
      c.status = "Reckless: advantage on Strength melee attacks until your next turn.";
      break;
    case "flurry":
      await heroUnarmedStrike(target, "Flurry of Blows");
      if (target.hp > 0) await heroUnarmedStrike(target, "Flurry of Blows");
      c.status = "Your fists blur.";
      break;
    case "martial_arts":
      await heroUnarmedStrike(target, "Martial Arts");
      break;
    case "lay_on_hands": {
      const heal = Math.min(player.res.layOnHands, player.maxHp - player.hp);
      player.res.layOnHands -= heal;
      player.hp += heal;
      healFx(heal);
      appendCombatLog(`Lay on Hands restores ${heal} HP.`);
      c.status = "Holy light knits your wounds.";
      break;
    }
    default:
      break;
  }
}

// ------------------------------------------------------------- Taking hits

function heroTakesHit(rawDamage, type) {
  let damage = rawDamage;
  const notes = [];
  const adjusted = adjustDamage(player, damage, type);
  if (adjusted.note) notes.push(adjusted.note);
  damage = adjusted.amount;
  if (combatState?.raging) {
    damage = Math.max(1, Math.floor(damage / 2));
    notes.push("Rage halves it");
  }
  if (damage >= 5 && player.res.stoneEndurance > 0) {
    player.res.stoneEndurance -= 1;
    const reduced = Math.max(1, rollDicePlain(1, 12) + abilityMod("con"));
    damage = Math.max(0, damage - reduced);
    notes.push(`Stone's Endurance absorbs ${reduced}`);
  }
  const beforeTemp = player.tempHp || 0;
  damage = absorbTempHp(player, damage);
  if (beforeTemp && beforeTemp !== (player.tempHp || 0)) notes.push(`${beforeTemp - (player.tempHp || 0)} absorbed by temporary HP`);
  player.hp = Math.max(0, player.hp - damage);
  if (player.hp === 0 && player.res.relentless > 0) {
    player.res.relentless = 0;
    player.hp = 1;
    notes.push("Relentless Endurance keeps you standing");
  }
  return { damage, note: notes.length ? ` (${notes.join("; ")})` : "" };
}

function foeIsRanged(foe) {
  return foe.role === "archer" || /Archer|Slinger/.test(foe.kind) || FOE_LOOKS[baseFoeKind(foe.kind)]?.weapon === "bow";
}

function foeRange(foe) {
  return /Slinger/.test(foe.kind) ? [30, 120] : [80, 320];
}

function foeDamageType(foe) {
  const base = baseFoeKind(foe.kind);
  if (/Slinger|Skeleton Sentry|Bog Corpse/.test(base)) return "bludgeoning";
  if (FOE_LOOKS[base]?.kind === "beast" || /Archer|Poacher|Lurker|Ghoul/.test(base)) return "piercing";
  return "slashing";
}

async function foeAttack(f, options = {}) {
  const c = combatState;
  const foe = f.ent;
  const targetF = options.target || c.heroF;
  const victim = targetF.ent;
  const onHero = !!targetF.hero;
  const gap = fighterGap(f, targetF);
  const ranged = gap > 1;
  const adv = [];
  const dis = [];
  const edge = foeAttackEdge(foe);
  if (edge.pack) adv.push("Pack Tactics");
  const own = foeKitEdge(f, targetF, ranged);
  adv.push(...own.adv.filter((why) => !adv.includes(why)));
  dis.push(...own.dis);
  if (onHero) {
    if (c.recklessActive) adv.push("Reckless");
    if (c.dodging) dis.push("Dodge");
    if (c.heroHidden) dis.push("can't see you");
  }
  if (foe.rattled) {
    dis.push("rattled");
    foe.rattled = false;
  }
  if (ranged && gap * GRID_FEET > foeRange(foe)[0]) dis.push("long range");
  const marks = statusAttackEdges(foe, victim, gap, ranged);
  adv.push(...marks.adv);
  dis.push(...marks.dis);
  const hasAdv = adv.length > 0;
  const hasDis = dis.length > 0;
  const first = Math.floor(Math.random() * 20) + 1;
  const second = Math.floor(Math.random() * 20) + 1;
  const roll = hasAdv === hasDis ? first : hasAdv ? Math.max(first, second) : Math.min(first, second);
  const foeMods = statusMods(foe);
  const extra = rollStatusDice(foeMods.attackDice);
  const attackBonus = foe.attackBonus + edge.bonus + extra.total + (foeMods.attackBonus || 0);
  const total = roll + attackBonus;
  for (const status of statusesOf(foe).filter((entry) => entry.data?.consumeOnAttack)) removeStatus(foe, status, { quiet: true });
  const cover = ranged ? coverBonus(f, targetF) : 0;
  const ac = (onHero ? heroEffectiveAc() : foeEffectiveAc(victim)) + cover;
  let hit = roll !== 1 && (roll === 20 || total >= ac);
  let crit = roll === 20 || (hit && !ranged && statusMods(victim).meleeCrit);
  if (ranged) {
    await lungeAt(f, targetF, 4);
    await launchProjectile(f, targetF, { kind: /Slinger/.test(foe.kind) ? "stone" : "arrow", ...(strikeOf(foe)?.shot || {}), hit });
  } else {
    await lungeAt(f, targetF, 13);
  }
  const edgeNote = hasAdv === hasDis ? "" : `${hasAdv ? "Advantage" : "Disadvantage"} (${(hasAdv ? adv : dis).join(", ")}) ${first}/${second}: `;
  const how = strikeOf(foe)?.name;
  const label = options.opportunity ? `${foe.kind}: opportunity attack` : `${foe.kind}: ${how || "attack"}${onHero ? "" : ` on ${victim.kind}`}`;
  showDiceRoll({ roll, bonus: attackBonus, total, dc: ac, success: !hit, label }, {
    reason: label,
    hit,
    breakdown: `${edgeNote}${roll}+${attackBonus}${edge.note ? ` (${edge.note})` : ""}${extra.parts.length ? ` (${extra.parts.join(" ")})` : ""} = ${total} vs AC ${ac}`,
  });
  await combatWait(0.48);
  if (hit && onHero && roll !== 20 && (await offerShield(total, ac, foe))) {
    hit = total >= heroEffectiveAc() + cover;
    if (!hit) appendCombatLog("Your Shield flares and turns the blow.");
  }
  const guard = await featDefend(f, targetF, { hit, crit, roll, total, ac, ranged, attackBonus, options });
  if (!combatState || combatState !== c || c.resolved || foe.hp <= 0) return;
  hit = guard.hit;
  crit = guard.crit;
  await closeupOutcome(f, targetF, { hit, crit, ranged, total, ac });
  if (!hit) {
    combatSound("miss");
    actorDodge(victim);
    appendCombatLog(`${foe.kind} ${options.opportunity ? "lashes out as you pass, and " : ""}misses ${onHero ? "you" : victim.kind}${how ? ` with its ${how.toLowerCase()}` : ""}.`);
    return;
  }
  const dice = foe.damage;
  const flat = dice[2] ? [{ value: dice[2], label: foe.kind }] : [];
  const type = foeDamageType(foe);
  const roll2 = await rollDamageTray({ title: `${foe.kind} damage (${type})`, groups: [{ count: dice[0] * (crit ? 2 : 1), sides: dice[1], label: foe.kind, color: "#3b2a2a" }], flat, crit, auto: true, foe: true, min: 1 });
  if (guard.cut) {
    const cut = Math.min(roll2.total, guard.cut === "half" ? Math.ceil(roll2.total / 2) : guard.cut);
    roll2.total -= cut;
    appendCombatLog(`${guard.why}: ${cut} damage turned aside.`);
    if (guard.after) await guard.after(cut, roll2.total);
  }
  if (!onHero) {
    const dealt = await hurtCreature(victim, roll2.total, type, { crit, label: foe.kind });
    appendCombatLog(`${crit ? "Critical! " : ""}${foe.kind} hits ${victim.kind}${how ? ` with its ${how.toLowerCase()}` : ""} for ${dealt} ${type}.`);
    await foeBlowLands(f, targetF, { crit, ranged, edge: hasAdv && !hasDis });
    if (combatState === c && fighterAlive(targetF)) await applyFoeRiders(foe, victim);
    return;
  }
  const taken = heroTakesHit(roll2.total, type);
  heroHurtFx(taken.damage, crit, f);
  appendCombatLog(`${crit ? "Critical! " : ""}${foe.kind} hits you${how ? ` with its ${how.toLowerCase()}` : ""} for ${taken.damage} ${type}${taken.note}.`);
  updateHud();
  if (player.hp <= 0) {
    endConcentration(null);
    await heroFalls();
    return;
  }
  await foeBlowLands(f, targetF, { crit, ranged, edge: hasAdv && !hasDis });
  if (combatState !== c || c.resolved || player.hp <= 0) return;
  await applyFoeRiders(foe, player);
  if (taken.damage > 0) await afterHeroDamaged(taken.damage, f, { melee: !ranged });
  updateCombatPanel();
  if (player.hp <= 0) await heroFalls();
}
