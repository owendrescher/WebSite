"use strict";
// Conditions and lasting spell effects on anyone in a fight: the fifteen 5e
// conditions, exhaustion, and the statuses spells leave behind (Bless, Haste,
// Hex...). Each is a bag of modifiers the attack, save and movement code reads.
//
// A status on a creature:
//   { id, name, icon, color, mods, rounds, tick: "end" | "start" | "sourceStart",
//     save: { ability, dc, when: "end" | "start" }, source: entity, castId, text,
//     startDamage / endDamage: { dice: [n, sides], type, save, half } }
// rounds counts down at the tick; null lasts until removed or concentration ends.
//
// Modifiers (all optional):
//   attackAdv, attackDis            this creature's attacks
//   attackedAdv, attackedDis        attacks against it
//   meleeAttackedAdv, rangedAttackedDis   by distance (prone)
//   meleeCrit                       hits from within 5 ft are critical (paralyzed)
//   autoFail: ["str", "dex"]        saves it fails outright
//   saveAdv / saveDis: [abilities] or "all"
//   saveBonus, attackBonus, acBonus number
//   saveDice / attackDice: [count, sides] (negative count subtracts: Bane)
//   checkDis, checkAdv              ability checks
//   speedZero, speedMult, speedBonus
//   noActions, noReactions, noBonus, noMove
//   resist / immune / vulnerable: damage types or "all"
//   cantTarget: "source"            charmed: won't attack whoever charmed it
//   noApproach: "source"            frightened: won't move closer to the source
//   hitBonus: { dice: [n, sides], type, by: "source", kinds: ["weapon"|"spell"] }  extra damage when the source hits it
//   oneAction                       Slow: action or bonus action, not both

const CONDITIONS = {
  blinded: { name: "Blinded", icon: "◌", color: "#6a6a72", text: "Can't see. Its attacks have disadvantage; attacks against it have advantage.", mods: { attackDis: "blinded", attackedAdv: "target blinded" } },
  charmed: { name: "Charmed", icon: "♥", color: "#e8829a", text: "Won't attack whoever charmed it.", mods: { cantTarget: "source" } },
  deafened: { name: "Deafened", icon: "◍", color: "#8a8a9a", text: "Can't hear.", mods: {} },
  frightened: { name: "Frightened", icon: "!", color: "#b07ad8", text: "Disadvantage on attacks and checks while it can see the source of its fear, and it won't move closer to it.", mods: { attackDis: "frightened", checkDis: true, noApproach: "source" } },
  grappled: { name: "Grappled", icon: "✋", color: "#a8743c", text: "Speed 0.", mods: { speedZero: true } },
  incapacitated: { name: "Incapacitated", icon: "✕", color: "#8a6a5a", text: "Can't take actions or reactions.", mods: { noActions: true, noReactions: true } },
  invisible: { name: "Invisible", icon: "◇", color: "#9ac0f0", text: "Attacks against it have disadvantage; its own attacks have advantage.", mods: { attackAdv: "unseen", attackedDis: "target invisible" } },
  paralyzed: { name: "Paralyzed", icon: "⚡", color: "#e0d06a", text: "Can't move or act. Fails Strength and Dexterity saves. Attacks have advantage, and hits from within 5 ft are critical.", mods: { noActions: true, noReactions: true, speedZero: true, autoFail: ["str", "dex"], attackedAdv: "target paralyzed", meleeCrit: true } },
  petrified: { name: "Petrified", icon: "▣", color: "#9a9a90", text: "Turned to stone. Can't move or act, fails Strength and Dexterity saves, resists all damage.", mods: { noActions: true, noReactions: true, speedZero: true, autoFail: ["str", "dex"], attackedAdv: "target petrified", resist: "all" } },
  poisoned: { name: "Poisoned", icon: "☠", color: "#7ab04a", text: "Disadvantage on attacks and ability checks.", mods: { attackDis: "poisoned", checkDis: true } },
  prone: { name: "Prone", icon: "⤓", color: "#c9a35b", text: "Its attacks have disadvantage. Melee attacks against it have advantage, ranged ones disadvantage. Standing up costs half its speed.", mods: { attackDis: "prone", meleeAttackedAdv: "target prone", rangedAttackedDis: "target prone" } },
  restrained: { name: "Restrained", icon: "⛓", color: "#7a8a5a", text: "Speed 0. Its attacks and Dexterity saves have disadvantage; attacks against it have advantage.", mods: { speedZero: true, attackDis: "restrained", attackedAdv: "target restrained", saveDis: ["dex"] } },
  stunned: { name: "Stunned", icon: "✺", color: "#f2d06b", text: "Can't move or act. Fails Strength and Dexterity saves; attacks against it have advantage.", mods: { noActions: true, noReactions: true, speedZero: true, autoFail: ["str", "dex"], attackedAdv: "target stunned" } },
  unconscious: { name: "Unconscious", icon: "z", color: "#6a7ab0", text: "Asleep or knocked out: prone, can't act, fails Strength and Dexterity saves, and hits from within 5 ft are critical.", mods: { noActions: true, noReactions: true, speedZero: true, autoFail: ["str", "dex"], attackedAdv: "target unconscious", meleeCrit: true, rangedAttackedDis: null } },
  exhaustion: { name: "Exhaustion", icon: "⌛", color: "#8a7a6a", text: "Each level worsens: 1 disadvantage on checks, 2 speed halved, 3 disadvantage on attacks and saves.", mods: {} },
};

// Statuses spells leave behind. Spell files add to this with registerStatus.
const SPELL_STATUSES = {};

function registerStatus(id, def) {
  SPELL_STATUSES[id] = def;
}

function statusDef(id) {
  return CONDITIONS[id] || SPELL_STATUSES[id] || null;
}

function statusesOf(ent) {
  if (!ent) return [];
  if (!ent.statuses) ent.statuses = [];
  return ent.statuses;
}

function hasStatus(ent, id) {
  return statusesOf(ent).some((status) => status.id === id);
}

// Conditions that bring others with them, as the rules say.
const CONDITION_IMPLIES = {
  paralyzed: ["incapacitated"],
  petrified: ["incapacitated"],
  stunned: ["incapacitated"],
  unconscious: ["incapacitated", "prone"],
};

function hasCondition(ent, id) {
  return statusesOf(ent).some((status) => status.id === id || CONDITION_IMPLIES[status.id]?.includes(id));
}

// Creature traits that make a condition impossible (undead can't be poisoned, and so on).
function immuneToCondition(ent, id) {
  if (ent === player) {
    if (id === "charmed" && hasTrait("feyAncestry") && combatState) return false;
    return (player.condImmune || []).includes(id) || activeHeroMods().condImmune?.includes?.(id);
  }
  const stats = foeStats(ent);
  return (stats.condImmune || []).includes(id);
}

// Puts a status on a creature. Returns the status, or null if it couldn't take hold.
function addStatus(ent, id, options = {}) {
  const def = statusDef(id);
  if (!def || !ent) return null;
  if (CONDITIONS[id] && immuneToCondition(ent, id)) {
    if (!options.quiet) fxFloat("Immune", "#d8d2c0", ent.x, ent.y - 60, 14);
    return null;
  }
  const list = statusesOf(ent);
  const existing = list.find((status) => status.id === id && status.castId === options.castId);
  const status = existing || { id };
  Object.assign(status, {
    name: options.name || def.name,
    icon: options.icon || def.icon || "✦",
    color: options.color || def.color || "#c9b38a",
    text: options.text || def.text || "",
    mods: { ...(def.mods || {}), ...(options.mods || {}) },
    rounds: options.rounds ?? def.rounds ?? null,
    tick: options.tick || def.tick || "end",
    save: options.save || def.save || null,
    source: options.source || null,
    castId: options.castId || null,
    startDamage: options.startDamage || def.startDamage || null,
    endDamage: options.endDamage || def.endDamage || null,
    level: options.level ?? status.level,
    data: options.data || status.data || null,
    onEnd: options.onEnd || def.onEnd || null,
  });
  if (!existing) list.push(status);
  if (!options.quiet && typeof fxFloat === "function" && ent.x !== undefined) {
    fxFloat(status.name, status.color, ent.x, ent.y - 64, 15);
  }
  if (id === "prone" && typeof actorFx === "function") actorFx(ent).tilt = ent === player ? 0.5 : 0.6;
  if (id === "invisible" && typeof actorFx === "function") actorFx(ent).alpha = 0.35;
  if (typeof updateCombatPanel === "function" && combatState) updateCombatPanel();
  return status;
}

function removeStatus(ent, statusOrId, options = {}) {
  const list = statusesOf(ent);
  const gone = list.filter((status) => status === statusOrId || status.id === statusOrId);
  if (!gone.length) return false;
  ent.statuses = list.filter((status) => !gone.includes(status));
  for (const status of gone) {
    if (status.id === "prone" && !hasCondition(ent, "prone") && typeof actorFx === "function") actorFx(ent).tilt = 0;
    if (status.id === "invisible" && !hasCondition(ent, "invisible") && typeof actorFx === "function") actorFx(ent).alpha = 1;
    status.onEnd?.(ent, status);
    if (!options.quiet && combatState && typeof appendCombatLog === "function") appendCombatLog(CONDITIONS[status.id] ? `${entName(ent)} ${ent === player ? "are" : "is"} no longer ${status.name.toLowerCase()}.` : `${status.name} ends on ${ent === player ? "you" : entName(ent)}.`);
  }
  if (typeof updateCombatPanel === "function" && combatState) updateCombatPanel();
  return true;
}

function removeStatusesByCast(castId) {
  if (!castId) return;
  const everyone = [player, ...(combatState?.fighters || []).map((fighter) => fighter.ent)];
  for (const ent of new Set(everyone)) {
    for (const status of statusesOf(ent).filter((entry) => entry.castId === castId)) removeStatus(ent, status, { quiet: true });
  }
}

function entName(ent) {
  if (ent === player) return "You";
  return ent?.kind || ent?.name || "It";
}

// Everything on a creature, folded into one set of modifiers.
function statusMods(ent) {
  const out = { saveAdv: [], saveDis: [], autoFail: [], resist: [], immune: [], vulnerable: [], attackAdv: [], attackDis: [], attackedAdv: [], attackedDis: [], meleeAttackedAdv: [], rangedAttackedDis: [], saveDice: [], attackDice: [], hitBonus: [], condImmune: [] };
  const add = (key, value) => {
    if (value === undefined || value === null || value === false) return;
    if (Array.isArray(out[key])) {
      if (Array.isArray(value) && (key === "saveDice" || key === "attackDice")) out[key].push(value);
      else if (Array.isArray(value)) out[key].push(...value);
      else out[key].push(value);
    } else if (typeof value === "number") out[key] = (out[key] || 0) + value;
    else out[key] = out[key] || value;
  };
  const exhaustion = ent === player ? player.exhaustion || 0 : 0;
  for (const status of statusesOf(ent)) {
    const mods = status.mods || {};
    for (const [key, value] of Object.entries(mods)) {
      if (key === "hitBonus") out.hitBonus.push({ ...value, source: status.source, castId: status.castId, name: status.name });
      else add(key, value);
    }
    for (const implied of CONDITION_IMPLIES[status.id] || []) for (const [key, value] of Object.entries(CONDITIONS[implied].mods)) add(key, value);
  }
  if (exhaustion >= 1) out.checkDis = true;
  if (exhaustion >= 2) out.speedMult = (out.speedMult || 1) * 0.5;
  if (exhaustion >= 3) {
    out.attackDis.push("exhaustion");
    out.saveDis.push("all");
  }
  if (exhaustion >= 5) out.speedZero = true;
  return out;
}

function canAct(ent) {
  return !statusMods(ent).noActions;
}

function canReact(ent) {
  const mods = statusMods(ent);
  return !mods.noReactions && !mods.noActions;
}

// The speed a creature has this turn after its conditions.
function effectiveSpeed(ent, base) {
  const mods = statusMods(ent);
  if (mods.speedZero || mods.noMove) return 0;
  let speed = base + (mods.speedBonus || 0);
  if (mods.speedMult) speed = Math.floor((speed * mods.speedMult) / GRID_FEET) * GRID_FEET;
  return Math.max(0, speed);
}

// Advantage and disadvantage reasons when `attacker` attacks `target` from `squares` away.
function statusAttackEdges(attacker, target, squares, ranged) {
  const adv = [];
  const dis = [];
  const a = statusMods(attacker);
  const t = statusMods(target);
  adv.push(...a.attackAdv);
  dis.push(...a.attackDis);
  adv.push(...t.attackedAdv);
  dis.push(...t.attackedDis);
  if (squares <= 1 && !ranged) adv.push(...t.meleeAttackedAdv);
  if (squares > 1 || ranged) dis.push(...t.rangedAttackedDis);
  // Frightened only bites while the creature can see what frightens it.
  const fear = statusesOf(attacker).find((status) => status.id === "frightened");
  if (fear && fear.source && fear.source !== target && !statusesOf(attacker).some((status) => status.mods?.attackDis && status.id !== "frightened")) {
    const index = dis.indexOf("frightened");
    if (index >= 0 && !creatureSees(attacker, fear.source)) dis.splice(index, 1);
  }
  return { adv: [...new Set(adv.filter(Boolean))], dis: [...new Set(dis.filter(Boolean))] };
}

function creatureSees(a, b) {
  if (!combatState || !a || !b) return true;
  const fa = fighterOf(a);
  const fb = fighterOf(b);
  if (!fa || !fb) return true;
  if (hasCondition(a, "blinded")) return false;
  if (hasCondition(b, "invisible") && !hasStatus(a, "see_invisible")) return false;
  return fightersSee(fa, fb);
}

function fighterOf(ent) {
  return combatState?.fighters.find((fighter) => fighter.ent === ent) || null;
}

// Extra dice to add to a d20 (Bless +1d4, Bane −1d4...). Returns { total, parts }.
function rollStatusDice(list) {
  let total = 0;
  const parts = [];
  for (const [count, sides] of list) {
    const value = rollDicePlain(Math.abs(count), sides) * Math.sign(count);
    total += value;
    parts.push(`${value >= 0 ? "+" : ""}${value} (${Math.abs(count)}d${sides})`);
  }
  return { total, parts };
}

// Damage after resistance, immunity and vulnerability.
function adjustDamage(ent, amount, type) {
  if (!type || amount <= 0) return { amount, note: "" };
  const mods = statusMods(ent);
  const base = ent === player ? heroDamageTraits() : foeStats(ent);
  const resist = [...(base.resist || []), ...mods.resist];
  const immune = [...(base.immune || []), ...mods.immune];
  const vulnerable = [...(base.vulnerable || []), ...mods.vulnerable];
  const physical = ["bludgeoning", "piercing", "slashing"].includes(type);
  const matches = (list) => list.includes(type) || list.includes("all") || (physical && list.includes("nonmagical") && !combatState?.magicWeapon);
  if (matches(immune)) return { amount: 0, note: `immune to ${type}` };
  let result = amount;
  let note = "";
  if (matches(resist)) {
    result = Math.floor(result / 2);
    note = `resists ${type}`;
  }
  if (matches(vulnerable)) {
    result *= 2;
    note = `vulnerable to ${type}`;
  }
  return { amount: result, note };
}

function heroDamageTraits() {
  const resist = [];
  if (hasTrait("hellishResistance")) resist.push("fire");
  if (hasTrait("draconicResistance")) resist.push((DRACONIC_ANCESTRIES[player.draconic] || DRACONIC_ANCESTRIES.red).damage);
  if (hasTrait("dwarvenResilience") || hasTrait("stoutResilience")) resist.push("poison");
  const lasting = activeHeroMods();
  for (const type of lasting.resist || []) if (!resist.includes(type)) resist.push(type);
  return { resist, immune: [...(lasting.immune || [])], vulnerable: [] };
}

// Effects that last outside a fight (Mage Armor, Aid, Longstrider...), as one set of mods.
function activeHeroMods() {
  const out = {};
  for (const spell of player.activeSpells || []) {
    for (const [key, value] of Object.entries(spell.mods || {})) {
      if (typeof value === "number") out[key] = (out[key] || 0) + value;
      else if (Array.isArray(value)) out[key] = [...(out[key] || []), ...value];
      else out[key] = value;
    }
  }
  return out;
}

// Counts down statuses at the start or end of a creature's turn, with saves to end them.
async function tickStatuses(ent, when) {
  const list = [...statusesOf(ent)];
  for (const status of list) {
    if (!statusesOf(ent).includes(status)) continue;
    const damage = when === "start" ? status.startDamage : status.endDamage;
    if (damage) await statusDamage(ent, status, damage);
    if (ent.hp !== undefined && ent.hp <= 0) return;
    if (status.save && status.save.when === when) {
      const passed = statusSave(ent, status.save.ability, status.save.dc, `${status.name}: end it`);
      if (passed) {
        removeStatus(ent, status);
        continue;
      }
    }
    if (status.tick === when && status.rounds !== null && status.rounds !== undefined) {
      status.rounds -= 1;
      if (status.rounds <= 0) removeStatus(ent, status);
    }
  }
}

// Statuses that count down on their caster's turn (Guiding Bolt's glow, Faerie Fire...).
function tickSourceStatuses(source) {
  const everyone = [player, ...(combatState?.fighters || []).map((fighter) => fighter.ent)];
  for (const ent of new Set(everyone)) {
    for (const status of [...statusesOf(ent)]) {
      if (status.tick !== "sourceStart" || status.source !== source || status.rounds === null) continue;
      status.rounds -= 1;
      if (status.rounds <= 0) removeStatus(ent, status);
    }
  }
}

async function statusDamage(ent, status, damage) {
  let amount = rollDicePlain(damage.dice[0], damage.dice[1]) + (damage.flat || 0);
  if (damage.save) {
    const saved = statusSave(ent, damage.save, damage.dc || status.save?.dc || spellSaveDc(), `${status.name}`);
    if (saved) amount = damage.half ? Math.floor(amount / 2) : 0;
  }
  if (amount <= 0) return;
  if (ent === player) await heroTakesSpellDamage(amount, damage.type, status.name);
  else await hurtFoe(ent, amount, { label: status.name, type: damage.type, colors: [status.color, "#ffffff"] });
  appendCombatLog(`${status.name}: ${entName(ent)} ${ent === player ? "take" : "takes"} ${amount} ${damage.type || ""} damage.`);
}

// A saving throw by anyone: the hero rolls with the dice panel, foes roll quietly with theirs.
function statusSave(ent, ability, dc, label) {
  if (ent === player) return heroSavingThrow(ability, dc, label).success;
  return foeSavingThrow(ent, ability, dc, label).saved;
}

function heroSavingThrow(ability, dc, label, options = {}) {
  const mods = statusMods(player);
  const outside = activeHeroMods();
  if (mods.autoFail.includes(ability)) {
    appendCombatLog?.(`${label}: you fail automatically.`);
    showDiceRoll({ roll: 0, bonus: 0, total: 0, dc, success: false, label }, { reason: label, breakdown: "Automatic failure" });
    return { success: false, total: 0 };
  }
  const adv = [];
  const dis = [];
  if (mods.saveAdv.includes(ability) || mods.saveAdv.includes("all")) adv.push("spell");
  if (mods.saveDis.includes(ability) || mods.saveDis.includes("all")) dis.push("condition");
  if (options.adv) adv.push(options.adv);
  const extra = rollStatusDice(mods.saveDice);
  spendOnceStatuses(player, "saveDice");
  const bonus = saveModifier(ability) - abilityMod(ability) + (mods.saveBonus || 0) + (outside.saveBonus || 0) + extra.total;
  return rollD20(ability, dc, extra.parts.length ? `${label} (${extra.parts.join(" ")})` : label, { save: true, tags: options.tags, bonus, adv: adv.join(", ") || undefined, dis: dis.join(", ") || undefined });
}

// Guidance and Resistance help once, then they're spent.
function spendOnceStatuses(ent, key) {
  for (const status of [...statusesOf(ent)]) {
    if (status.data?.once && status.mods?.[key]) removeStatus(ent, status, { quiet: true });
  }
}
