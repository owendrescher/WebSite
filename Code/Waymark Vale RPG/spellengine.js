"use strict";
// Casting a spell: paying for it, finding who it touches, rolling attacks, saves and
// damage, and keeping track of what lasts (concentration, areas on the grid, summoned
// allies, and effects that outlive the fight). Spells themselves live in spells-*.js.

let castSerial = 0;

// ---------------------------------------------------------------- Foes as creatures

// Creature type, size and save modifiers for every kind of foe, after their 5e kin.
const FOE_STATS = {
  "Skeleton Sentry": { type: "undead", saves: { str: 0, dex: 2, con: 2, int: -2, wis: -1, cha: -3 }, vulnerable: ["bludgeoning"], immune: ["poison"], condImmune: ["exhaustion", "poisoned"] },
  "Skeleton Archer": { type: "undead", saves: { str: 0, dex: 2, con: 2, int: -2, wis: -1, cha: -3 }, vulnerable: ["bludgeoning"], immune: ["poison"], condImmune: ["exhaustion", "poisoned"] },
  "Barrow Wight": { type: "undead", saves: { str: 2, dex: 1, con: 2, int: 0, wis: 1, cha: 2 }, resist: ["necrotic", "nonmagical"], immune: ["poison"], condImmune: ["exhaustion", "poisoned"] },
  "Crypt Ghoul": { type: "undead", saves: { str: 1, dex: 2, con: 0, int: -2, wis: 0, cha: -2 }, immune: ["poison"], condImmune: ["charmed", "exhaustion", "poisoned"], riders: [{ cond: "paralyzed", save: "con", dc: 10, rounds: 10, repeat: "end", spare: "elf", text: "Its claws numb your limbs" }] },
  "Bog Corpse": { type: "undead", saves: { str: 1, dex: -2, con: 3, int: -4, wis: -2, cha: -3 }, immune: ["poison"], condImmune: ["poisoned"], riders: [{ cond: "poisoned", save: "con", dc: 11, rounds: 10, repeat: "end", tags: ["poison"], text: "Rot gets into the wound" }] },
  "Goblin Delver": { type: "humanoid", size: "Small", saves: { str: -1, dex: 2, con: 0, int: 0, wis: -1, cha: -1 } },
  "Goblin Slinger": { type: "humanoid", size: "Small", saves: { str: -1, dex: 2, con: 0, int: 0, wis: -1, cha: -1 } },
  "Goblin Hexer": { type: "humanoid", size: "Small", saves: { str: -1, dex: 2, con: 0, int: 1, wis: 2, cha: 1 }, caster: true },
  "Goblin Boss": { type: "humanoid", size: "Small", saves: { str: 0, dex: 2, con: 0, int: 0, wis: -1, cha: 0 } },
  "Kobold Sapper": { type: "humanoid", size: "Small", saves: { str: -2, dex: 2, con: -1, int: -1, wis: -2, cha: -1 } },
  "Kobold Slinger": { type: "humanoid", size: "Small", saves: { str: -2, dex: 2, con: -1, int: -1, wis: -2, cha: -1 } },
  "Cave Bear": { type: "beast", size: "Large", saves: { str: 4, dex: 0, con: 3, int: -4, wis: 1, cha: -2 } },
  "Dire Wolf": { type: "beast", size: "Large", saves: { str: 3, dex: 2, con: 2, int: -4, wis: 1, cha: -2 }, riders: [{ cond: "prone", save: "str", dc: 13, text: "It drags you down" }] },
  Wolf: { type: "beast", saves: { str: 1, dex: 2, con: 1, int: -4, wis: 1, cha: -2 }, riders: [{ cond: "prone", save: "str", dc: 11, text: "It knocks you off your feet" }] },
  "Wild Dog": { type: "beast", size: "Small", saves: { str: 0, dex: 2, con: 1, int: -4, wis: 1, cha: -2 } },
  "Marsh Hound": { type: "beast", saves: { str: 1, dex: 2, con: 1, int: -4, wis: 1, cha: -2 }, riders: [{ cond: "prone", save: "str", dc: 11, text: "It bowls you over" }] },
  "Stoneback Boar": { type: "beast", saves: { str: 2, dex: 0, con: 2, int: -4, wis: -1, cha: -3 }, riders: [{ cond: "prone", save: "str", dc: 11, text: "The charge knocks you flat", charge: true }] },
  "Marsh Lurker": { type: "monstrosity", saves: { str: 2, dex: 1, con: 2, int: -4, wis: 0, cha: -3 }, riders: [{ cond: "grappled", escape: 12, text: "It clamps on and holds" }] },
  "Barrow Bandit": { type: "humanoid", saves: { str: 0, dex: 1, con: 1, int: 0, wis: 0, cha: 0 } },
  "Bandit Captain": { type: "humanoid", saves: { str: 4, dex: 5, con: 2, int: 2, wis: 2, cha: 2 } },
  Bandit: { type: "humanoid", saves: { str: 0, dex: 1, con: 1, int: 0, wis: 0, cha: 0 } },
  "Bandit Scout": { type: "humanoid", saves: { str: 0, dex: 2, con: 1, int: 0, wis: 1, cha: 0 } },
  "Bandit Archer": { type: "humanoid", saves: { str: 0, dex: 2, con: 1, int: 0, wis: 1, cha: 0 } },
  Cutpurse: { type: "humanoid", saves: { str: -1, dex: 3, con: 0, int: 1, wis: 0, cha: 1 } },
  Raider: { type: "humanoid", saves: { str: 2, dex: 1, con: 2, int: -1, wis: 0, cha: 0 } },
  "River Knife": { type: "humanoid", saves: { str: 0, dex: 3, con: 0, int: 0, wis: 0, cha: 0 } },
  Poacher: { type: "humanoid", saves: { str: 0, dex: 2, con: 1, int: 0, wis: 1, cha: -1 } },
  "Toll Keeper": { type: "humanoid", saves: { str: 2, dex: 0, con: 2, int: 0, wis: 0, cha: 1 } },
};
const DEFAULT_FOE_STATS = { type: "humanoid", saves: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 } };

function foeStats(ent) {
  if (!ent) return DEFAULT_FOE_STATS;
  if (ent.summon) return ent.stats || DEFAULT_FOE_STATS;
  const base = FOE_STATS[baseFoeKind(ent.kind)] || DEFAULT_FOE_STATS;
  return { size: "Medium", ...base };
}

function foeTierBonus(ent) {
  const prefix = foePrefix(ent?.kind || "");
  return prefix.startsWith("Dread") ? 3 : prefix.startsWith("Hardened") ? 1 : 0;
}

function creatureType(ent) {
  if (ent === player) return "humanoid";
  if (ent?.polymorphed) return ent.polymorphed.type;
  return foeStats(ent).type;
}

function creatureSize(ent) {
  if (ent === player) return raceOf().size || "Medium";
  return foeStats(ent).size || "Medium";
}

function abilityModOf(ent, ability) {
  if (ent === player) return abilityMod(ability);
  return (foeStats(ent).saves?.[ability] || 0) + foeTierBonus(ent);
}

// A foe's saving throw, shown on the dice panel. `saved` is from the foe's side.
function foeSavingThrow(ent, ability, dc, label, options = {}) {
  const mods = statusMods(ent);
  const stats = foeStats(ent);
  if (mods.autoFail.includes(ability)) {
    if (!options.silent) showDiceRoll({ roll: 0, bonus: 0, total: 0, dc, success: true, label }, { reason: `${entName(ent)} ${ability.toUpperCase()} save`, breakdown: `${statusesOf(ent).map((s) => s.name).join(", ")}: fails automatically` });
    return { saved: false, total: 0, roll: 0 };
  }
  let adv = (mods.saveAdv.includes(ability) || mods.saveAdv.includes("all")) ? 1 : 0;
  let dis = (mods.saveDis.includes(ability) || mods.saveDis.includes("all")) ? 1 : 0;
  if (options.adv) adv += 1;
  if (options.dis) dis += 1;
  if (options.tags?.includes("charm") && (stats.condImmune || []).includes("charmed")) return { saved: true, total: 99, roll: 20, immune: true };
  const first = 1 + Math.floor(Math.random() * 20);
  const second = 1 + Math.floor(Math.random() * 20);
  const roll = (adv > 0) === (dis > 0) ? first : adv > 0 ? Math.max(first, second) : Math.min(first, second);
  const extra = rollStatusDice(mods.saveDice);
  spendOnceStatuses(ent, "saveDice");
  const bonus = (stats.saves?.[ability] || 0) + foeTierBonus(ent) + (mods.saveBonus || 0) + extra.total;
  const total = roll + bonus;
  const saved = total >= dc;
  if (!options.silent) {
    const edge = (adv > 0) !== (dis > 0) ? `${adv > 0 ? "Advantage" : "Disadvantage"} ${first}/${second}: ` : "";
    showDiceRoll({ roll, bonus, total, dc, success: !saved, label }, { reason: `${entName(ent)} ${ability.toUpperCase()} save`, breakdown: `${edge}${roll}${modText(bonus)}${extra.parts.length ? ` (${extra.parts.join(" ")})` : ""} = ${total} vs DC ${dc}` });
  }
  return { saved, total, roll };
}

// Any creature's ability check (escaping a web, a grapple...). Returns true on success.
function creatureCheck(ent, ability, dc, label, skill) {
  if (ent === player) return rollD20(ability, dc, label, { skill, dis: statusMods(player).checkDis ? "condition" : undefined }).success;
  const mods = statusMods(ent);
  const first = 1 + Math.floor(Math.random() * 20);
  const second = 1 + Math.floor(Math.random() * 20);
  const roll = mods.checkDis ? Math.min(first, second) : first;
  const total = roll + abilityModOf(ent, ability);
  showDiceRoll({ roll, bonus: total - roll, total, dc, success: total < dc, label }, { reason: `${entName(ent)}: ${label}`, breakdown: `${roll}${modText(total - roll)} = ${total} vs DC ${dc}` });
  return total >= dc;
}

// What a foe does to you when its attack lands: knock you prone, paralyze, poison, grab.
async function applyFoeRiders(foe, victim) {
  const stats = foeStats(foe);
  for (const rider of stats.riders || []) {
    if (victim.hp !== undefined && victim !== player && victim.hp <= 0) return;
    if (victim === player && player.hp <= 0) return;
    if (rider.spare && victim === player && player.raceId === rider.spare) {
      appendCombatLog(`${rider.text}, but your elven blood shrugs it off.`);
      continue;
    }
    if (rider.on && !rider.on.includes(strikeOf(foe)?.name)) continue;
    if (rider.charge && !foeCharged(foe)) continue;
    if (hasCondition(victim, rider.cond)) continue;
    const dc = rider.dc ? rider.dc + foeTierBonus(foe) : null;
    if (rider.save) {
      const saved = victim === player ? heroSavingThrow(rider.save, dc, `${foe.kind}: ${CONDITIONS[rider.cond].name}`, { tags: rider.tags }).success : foeSavingThrow(victim, rider.save, dc, CONDITIONS[rider.cond].name).saved;
      await combatWait(0.35);
      if (saved) continue;
    }
    const status = addStatus(victim, rider.cond, {
      source: foe,
      rounds: rider.rounds || null,
      save: rider.repeat ? { ability: rider.save, dc, when: rider.repeat } : null,
      data: rider.escape ? { escape: rider.escape + foeTierBonus(foe) } : null,
    });
    if (status) {
      appendCombatLog(`${rider.text}: ${victim === player ? "you are" : `${entName(victim)} is`} ${CONDITIONS[rider.cond].name.toLowerCase()}.`);
      if (victim === player && ["paralyzed", "stunned", "unconscious", "incapacitated"].includes(rider.cond)) endConcentration("You lose your focus.");
      if (victim === player) await explainCondition(foe, status, { name: strikeOf(foe)?.name, text: rider.text, save: rider.save });
    }
  }
}

// ---------------------------------------------------------------- Creatures on the field

function sideOf(fighter) {
  if (!fighter) return "none";
  return fighter.hero || fighter.ally ? "hero" : "foe";
}

function entSide(ent) {
  if (ent === player) return "hero";
  return ent?.summon ? "hero" : "foe";
}

function allyFighters() {
  return (combatState?.fighters || []).filter((fighter) => fighter.ally && fighterAlive(fighter));
}

function allFighterEnts() {
  return (combatState?.fighters || []).filter((fighter) => fighterAlive(fighter)).map((fighter) => fighter.ent);
}

function creaturesOnTiles(tiles) {
  const keys = new Set(tiles.map((tile) => `${tile.tx},${tile.ty}`));
  return (combatState?.fighters || []).filter((fighter) => fighterAlive(fighter) && keys.has(`${fighterTile(fighter).tx},${fighterTile(fighter).ty}`)).map((fighter) => fighter.ent);
}

function entTile(ent) {
  return { tx: Math.floor(ent.x / TILE), ty: Math.floor(ent.y / TILE) };
}

function entGapFeet(a, b) {
  return tileGap(entTile(a), entTile(b)) * GRID_FEET;
}

function heroEffectiveAc() {
  const mods = statusMods(player);
  const lasting = activeHeroMods();
  let ac = player.ac + (mods.acBonus || 0);
  if (lasting.acMin || mods.acMin) ac = Math.max(ac, lasting.acMin || 0, mods.acMin || 0);
  return ac;
}

function foeEffectiveAc(ent) {
  const mods = statusMods(ent);
  let ac = ent.ac + (mods.acBonus || 0);
  if (mods.acMin) ac = Math.max(ac, mods.acMin);
  return ac;
}

// Hit points the hero loses from a spell, a zone or a lingering effect.
async function heroTakesSpellDamage(amount, type, label, options = {}) {
  let damage = amount;
  const adjusted = adjustDamage(player, damage, type);
  damage = adjusted.amount;
  if (combatState?.raging && ["bludgeoning", "piercing", "slashing"].includes(type)) damage = Math.floor(damage / 2);
  damage = absorbTempHp(player, damage);
  player.hp = Math.max(0, player.hp - damage);
  if (combatState) heroHurtFx(damage, false, null);
  else fxFloat(`-${damage}`, "#ff7a62", player.x, player.y - 50, 20);
  if (adjusted.note && combatState) appendCombatLog(`(${adjusted.note})`);
  updateHud();
  if (damage > 0) await afterHeroDamaged(damage, options.source || null, { label });
  if (player.hp <= 0 && combatState && (damage > 0 || !combatState.dying)) await heroFalls();
  return damage;
}

function absorbTempHp(ent, damage) {
  const temp = ent === player ? player.tempHp || 0 : ent.tempHp || 0;
  if (!temp || damage <= 0) return damage;
  const used = Math.min(temp, damage);
  if (ent === player) player.tempHp = temp - used;
  else ent.tempHp = temp - used;
  if (combatState) fxFloat(`(${used} temp)`, "#9ac0f0", ent.x, ent.y - 70, 13);
  return damage - used;
}

// Everything that happens after the hero takes damage: concentration, Hellish Rebuke, Armor of Agathys.
async function afterHeroDamaged(damage, sourceFighter, info = {}) {
  if (player.hp <= 0) {
    endConcentration("You fall, and your spell unravels.");
    return;
  }
  wakeOnDamage(player);
  const held = player.concentration;
  if (held) {
    const dc = Math.max(10, Math.floor(damage / 2));
    const result = heroSavingThrow("con", dc, `Concentration: ${held.name}`);
    await combatWait(0.45);
    if (player.concentration === held) {
      if (!result.success) endConcentration(`The blow breaks your concentration on ${held.name}.`);
      else if (combatState) appendCombatLog(`You hold your concentration on ${held.name}.`);
    }
  }
  if (sourceFighter && combatState && fighterAlive(sourceFighter)) {
    if (info.melee) await retaliate(sourceFighter);
    await offerHellishRebuke(sourceFighter);
  }
}

// Wards that strike back at whoever hits you in melee.
async function retaliate(attacker) {
  for (const status of [...statusesOf(player)]) {
    const back = status.mods?.retaliate;
    if (!back || !fighterAlive(attacker)) continue;
    let amount = back.flat || 0;
    if (back.dice) amount += rollDicePlain(back.dice[0], back.dice[1]);
    if (amount <= 0) continue;
    spellFxImpact(attacker.ent, { color: status.color, glow: "#ffffff", style: back.type === "cold" ? "frost" : "burst" });
    await hurtCreature(attacker.ent, amount, back.type, { label: status.name });
    appendCombatLog(`${status.name} strikes back: ${attacker.ent.kind} takes ${amount} ${back.type}.`);
    if (back.once) removeStatus(player, status, { quiet: true });
  }
  if ((player.tempHp || 0) <= 0) {
    for (const status of statusesOf(player).filter((s) => s.mods?.retaliate?.whileTemp)) removeStatus(player, status, { quiet: true });
  }
}

// Damage to anyone on the field, by any means.
async function hurtCreature(ent, amount, type, options = {}) {
  if (ent === player) return heroTakesSpellDamage(amount, type, options.label || "Damage", options);
  const adjusted = adjustDamage(ent, amount, type);
  let dealt = absorbTempHp(ent, adjusted.amount);
  if (adjusted.note && amount > 0) fxFloat(adjusted.note.startsWith("immune") ? "Immune" : adjusted.note.startsWith("resists") ? "Resisted" : "Vulnerable!", "#d8d2c0", ent.x, ent.y - 72, 13);
  if (dealt <= 0) {
    if (adjusted.amount === 0 && amount > 0 && combatState) appendCombatLog(`${entName(ent)} is unharmed (${adjusted.note}).`);
    return 0;
  }
  if (ent.summon) {
    await hurtAlly(ent, dealt, options);
    return dealt;
  }
  await hurtFoe(ent, dealt, { ...options, quiet: options.quiet });
  wakeOnDamage(ent);
  return dealt;
}

async function hurtAlly(ent, amount, options = {}) {
  ent.hp = Math.max(0, ent.hp - amount);
  fxFloat(`-${amount}`, "#ffb08a", ent.x, ent.y - 46, 18);
  actorFlinch(ent, player.x, player.y, 6);
  if (ent.hp <= 0 && ent.companion) companionDowned(ent);
  else if (ent.hp <= 0) await dismissSummon(ent, `${ent.kind} is destroyed.`);
  updateCombatPanel();
}

// Sleep, Hypnotic Pattern and the like end when the sleeper is hurt.
function wakeOnDamage(ent) {
  for (const status of [...statusesOf(ent)]) {
    if (status.data?.endsOnDamage) removeStatus(ent, status);
    else if (status.data?.saveOnDamage && status.save) {
      const saved = statusSave(ent, status.save.ability, status.save.dc, `${status.name}: shake it off`);
      if (saved) removeStatus(ent, status);
    }
  }
}

async function healCreature(ent, amount, label) {
  if (ent === player) {
    if (player.hp <= 0) return 0;
    const before = player.hp;
    player.hp = Math.min(player.maxHp, player.hp + amount);
    if (combatState) healFx(player.hp - before);
    else fxFloat(`+${player.hp - before}`, "#9fe08a", player.x, player.y - 52, 20);
    updateHud();
    return player.hp - before;
  }
  const before = ent.hp;
  ent.hp = Math.min(ent.maxHp, ent.hp + amount);
  fxFloat(`+${ent.hp - before}`, "#9fe08a", ent.x, ent.y - 50, 19);
  fxBurst(ent.x, ent.y - 18, ["#9fe08a", "#e6ffd8"], 12, 60);
  updateCombatPanel();
  return ent.hp - before;
}

function grantTempHp(ent, amount) {
  if (ent === player) {
    player.tempHp = Math.max(player.tempHp || 0, amount);
    updateHud();
  } else ent.tempHp = Math.max(ent.tempHp || 0, amount);
  fxFloat(`+${amount} temp HP`, "#9ac0f0", ent.x, ent.y - 56, 15);
}

// ---------------------------------------------------------------- Moving creatures

function tileFree(tile, except = null) {
  if (!combatState) return true;
  if (combatTerrain(tile.tx, tile.ty).blocked) return false;
  return !occupantAt(tile.tx, tile.ty, except);
}

async function placeEnt(ent, tile, options = {}) {
  const x = tile.tx * TILE + TILE / 2;
  const y = tile.ty * TILE + TILE / 2;
  if (options.slide && combatState) {
    const fromX = ent.x;
    const fromY = ent.y;
    await combatTween(options.time || 0.22, (p) => {
      ent.x = fromX + (x - fromX) * p;
      ent.y = fromY + (y - fromY) * p;
    });
  }
  ent.x = x;
  ent.y = y;
  if (ent === player) {
    player.fromX = player.targetX = x;
    player.fromY = player.targetY = y;
  }
  if (ent.npcRef) {
    ent.npcRef.x = x;
    ent.npcRef.y = y;
  }
  if (combatState) {
    focusOn(fighterOf(ent));
    await zonesOnEnter(fighterOf(ent));
  }
}

// Shoves a creature straight away from (or toward) a square, stopping at walls and bodies.
async function pushCreature(ent, feet, from, options = {}) {
  if (!combatState || feet <= 0) return 0;
  const start = entTile(ent);
  const dx = Math.sign(start.tx - from.tx) * (options.pull ? -1 : 1);
  const dy = Math.sign(start.ty - from.ty) * (options.pull ? -1 : 1);
  if (!dx && !dy) return 0;
  let tile = start;
  let moved = 0;
  for (let i = 0; i < feet / GRID_FEET; i += 1) {
    const next = { tx: tile.tx + dx, ty: tile.ty + dy };
    if (options.pull && next.tx === from.tx && next.ty === from.ty) break;
    if (!tileFree(next, fighterOf(ent))) break;
    tile = next;
    moved += GRID_FEET;
  }
  if (moved) {
    await placeEnt(ent, tile, { slide: true, time: 0.12 + moved / 200 });
    fxBurst(ent.x, ent.y + 6, ["#c9b98c", "#efe6cf"], 8, 60);
  }
  return moved;
}

function freeTilesNear(tile, count, maxRing = 6) {
  const out = [];
  for (let ring = 0; ring <= maxRing && out.length < count; ring += 1) {
    for (let dy = -ring; dy <= ring; dy += 1) for (let dx = -ring; dx <= ring; dx += 1) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring || out.length >= count) continue;
      const t = { tx: tile.tx + dx, ty: tile.ty + dy };
      if (tileFree(t) && !out.some((o) => o.tx === t.tx && o.ty === t.ty)) out.push(t);
    }
  }
  return out;
}

// ---------------------------------------------------------------- Areas

function sphereTiles(center, radiusFeet) {
  const reach = radiusFeet / GRID_FEET;
  const tiles = [];
  const r = Math.ceil(reach);
  for (let dy = -r; dy <= r; dy += 1) for (let dx = -r; dx <= r; dx += 1) {
    if (Math.hypot(dx, dy) > reach + 0.35) continue;
    tiles.push({ tx: center.tx + dx, ty: center.ty + dy });
  }
  return tiles;
}

// A cube of `size` feet: centered on the point, or pushed out from the caster's square.
function cubeTiles(origin, toward, sizeFeet, fromSelf) {
  const n = Math.max(1, Math.round(sizeFeet / GRID_FEET));
  let x0;
  let y0;
  if (fromSelf) {
    const dx = Math.sign(toward.tx - origin.tx);
    const dy = Math.sign(toward.ty - origin.ty);
    x0 = dx > 0 ? origin.tx + 1 : dx < 0 ? origin.tx - n : origin.tx - Math.floor(n / 2);
    y0 = dy > 0 ? origin.ty + 1 : dy < 0 ? origin.ty - n : origin.ty - Math.floor(n / 2);
    if (!dx && !dy) y0 = origin.ty + 1;
  } else {
    x0 = toward.tx - Math.floor((n - 1) / 2);
    y0 = toward.ty - Math.floor((n - 1) / 2);
  }
  const tiles = [];
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) tiles.push({ tx: x0 + x, ty: y0 + y });
  return tiles;
}

function lineTiles(origin, toward, lengthFeet, widthFeet = 5) {
  const base = templateTiles({ kind: "line", length: lengthFeet }, origin, toward.tx, toward.ty);
  if (widthFeet <= 5) return base;
  const out = [...base];
  const angle = Math.atan2(toward.ty - origin.ty, toward.tx - origin.tx);
  const nx = Math.round(-Math.sin(angle));
  const ny = Math.round(Math.cos(angle));
  for (const tile of base) {
    const side = { tx: tile.tx + nx, ty: tile.ty + ny };
    if (!combatTerrain(side.tx, side.ty).blocked && !out.some((o) => o.tx === side.tx && o.ty === side.ty)) out.push(side);
  }
  return out;
}

// A wall: a straight run of squares across the line from the caster to the point.
function wallTiles(origin, point, lengthFeet) {
  const n = Math.max(1, Math.round(lengthFeet / GRID_FEET));
  const angle = Math.atan2(point.ty - origin.ty, point.tx - origin.tx) + Math.PI / 2;
  const tiles = [];
  for (let i = 0; i < n; i += 1) {
    const offset = i - Math.floor((n - 1) / 2);
    const tile = { tx: point.tx + Math.round(Math.cos(angle) * offset), ty: point.ty + Math.round(Math.sin(angle) * offset) };
    if (!tiles.some((t) => t.tx === tile.tx && t.ty === tile.ty)) tiles.push(tile);
  }
  return tiles;
}

// The squares a spell would touch if aimed at `at` right now.
function spellAreaTiles(spell, at, meta = {}) {
  if (!combatState) return [];
  const origin = fighterTile(combatState.heroF);
  const area = spell.area || {};
  switch (spell.target) {
    case "cone":
      return templateTiles({ kind: "cone", length: area.length || 15 }, origin, at.tx, at.ty);
    case "line":
      return lineTiles(origin, at, area.length || 60, area.width || 5);
    case "cube":
      return cubeTiles(origin, at, area.size || 15, spell.range === "self");
    case "aura":
      return sphereTiles(origin, area.radius || 10).filter((tile) => tile.tx !== origin.tx || tile.ty !== origin.ty);
    case "wall":
      return wallTiles(origin, at, area.length || 60).filter((tile) => !combatTerrain(tile.tx, tile.ty).blocked || area.through);
    case "point":
      if (area.size) return cubeTiles(origin, at, area.size, false);
      return sphereTiles(at, area.radius || 5).filter((tile) => !combatTerrain(tile.tx, tile.ty).blocked || area.through);
    default:
      return [];
  }
}

function spellRangeFeet(spell, meta = {}) {
  let range = spell.rangeFeet || 0;
  if (meta.distant) range = spell.range === "touch" ? 30 : range * 2;
  if (spell.id === "eldritch_blast" && hasInvocation("eldritch_spear")) range = 300;
  return range;
}

// ---------------------------------------------------------------- Zones on the grid

function zonesHere(tx, ty) {
  return (combatState?.zones || []).filter((zone) => zoneTileSet(zone).has(`${tx},${ty}`));
}

function zoneTileSet(zone) {
  if (zone.anchor) {
    const tile = entTile(zone.anchor);
    if (!zone._tiles || zone._at !== `${tile.tx},${tile.ty}`) {
      zone._at = `${tile.tx},${tile.ty}`;
      zone._tiles = new Set(sphereTiles(tile, zone.radius).filter((t) => zone.includeCenter || t.tx !== tile.tx || t.ty !== tile.ty).map((t) => `${t.tx},${t.ty}`));
    }
    return zone._tiles;
  }
  if (!zone._tiles) zone._tiles = new Set(zone.tiles.map((t) => `${t.tx},${t.ty}`));
  return zone._tiles;
}

function zoneTilesList(zone) {
  return [...zoneTileSet(zone)].map((key) => {
    const [tx, ty] = key.split(",").map(Number);
    return { tx, ty };
  });
}

function moveZone(zone, tiles) {
  zone.tiles = tiles;
  zone._tiles = null;
}

// Flags combat.js folds into the ground under each square.
function zoneTerrain(tx, ty) {
  let blocked = false;
  let difficult = false;
  let sight = false;
  for (const zone of combatState?.zones || []) {
    if (!zone.blocks && !zone.difficult && !zone.blocksSight) continue;
    if (!zoneTileSet(zone).has(`${tx},${ty}`)) continue;
    if (zone.blocks) blocked = true;
    if (zone.difficult) difficult = true;
    if (zone.blocksSight) sight = true;
  }
  return { blocked, difficult, sight };
}

function addZone(def) {
  const c = combatState;
  if (!c) return null;
  c.zones ||= [];
  const zone = { color: "#c9b38a", style: "glow", rounds: null, hits: new Map(), ...def };
  c.zones.push(zone);
  c.terrainEpoch = (c.terrainEpoch || 0) + 1;
  return zone;
}

function removeZone(zone) {
  const c = combatState;
  if (!zone || !c?.zones || !c.zones.includes(zone)) return;
  c.zones = c.zones.filter((entry) => entry !== zone);
  c.terrainEpoch = (c.terrainEpoch || 0) + 1;
  // onEnd is the end-of-turn handler; onRemove runs once when the zone goes away.
  zone.onRemove?.(zone);
}

// A creature stepping into a zone for the first time this turn.
async function zonesOnEnter(fighter) {
  if (!fighter || !combatState) return;
  const tile = fighterTile(fighter);
  for (const zone of zonesHere(tile.tx, tile.ty)) {
    if (!zone.onEnter && !zone.onMove) continue;
    if (zone.affects === "foes" && sideOf(fighter) === "hero") continue;
    if (zone.onMove) await zone.onMove(fighter.ent, zone);
    if (!zone.onEnter) continue;
    const serial = combatState.turnSerial || 0;
    if (zone.hits.get(fighter.ent) === serial) continue;
    zone.hits.set(fighter.ent, serial);
    await zone.onEnter(fighter.ent, zone);
    if (!fighterAlive(fighter)) return;
  }
}

async function zonesOnTurn(fighter, when) {
  if (!fighter || !combatState) return;
  const tile = fighterTile(fighter);
  for (const zone of zonesHere(tile.tx, tile.ty)) {
    if (zone.affects === "foes" && sideOf(fighter) === "hero") continue;
    const run = when === "start" ? zone.onStart || zone.onEnter : zone.onEnd;
    if (!run) continue;
    const serial = combatState.turnSerial || 0;
    if (when === "start") {
      if (zone.hits.get(fighter.ent) === serial) continue;
      zone.hits.set(fighter.ent, serial);
    }
    await run(fighter.ent, zone);
    if (!fighterAlive(fighter)) return;
  }
}

// ---------------------------------------------------------------- Summons

const SUMMON_LOOKS = {
  beast: { shape: "beast", color: "#8a6a44", glow: "#ffe0a0" },
  spirit: { shape: "spirit", color: "#9ad8ff", glow: "#ffffff" },
  weapon: { shape: "weapon", color: "#ffe9a8", glow: "#ffffff" },
  elemental: { shape: "elemental", color: "#ff8a3c", glow: "#ffd479" },
  fey: { shape: "fey", color: "#b7f08a", glow: "#ffffff" },
  undead: { shape: "undead", color: "#b8c4a0", glow: "#d8ff9a" },
  construct: { shape: "construct", color: "#b8a890", glow: "#ffffff" },
  hand: { shape: "hand", color: "#7cc8ff", glow: "#e0f4ff" },
  sphere: { shape: "sphere", color: "#ff7a2f", glow: "#ffd08a" },
  steed: { shape: "steed", color: "#d8d0c0", glow: "#fff7dc" },
  familiar: { shape: "familiar", color: "#c8b8ff", glow: "#ffffff" },
  celestial: { shape: "celestial", color: "#fff2b0", glow: "#ffffff" },
  fiend: { shape: "fiend", color: "#d84a3c", glow: "#ffb08a" },
};

// Brings an ally onto the field. def: { name, hp, ac, attackBonus, damage: [n, s, flat], type, speed, look, noAttack, commanded, stats }
async function summonAlly(def, tile, ctx) {
  const c = combatState;
  if (!c) return null;
  const spot = tileFree(tile) ? tile : freeTilesNear(tile, 1)[0];
  if (!spot) return null;
  const look = { ...(SUMMON_LOOKS[def.look] || SUMMON_LOOKS.spirit), ...(def.lookOptions || {}) };
  const ent = {
    kind: def.name, name: def.name, summon: true, hp: def.hp, maxHp: def.hp, ac: def.ac || 12,
    attackBonus: def.attackBonus ?? spellAttackBonusFor(ctx?.ability), damage: def.damage || [1, 6, 0], dtype: def.type || "bludgeoning",
    x: spot.tx * TILE + TILE / 2, y: spot.ty * TILE + TILE / 2, look, statuses: [], castId: ctx?.castId, stats: { type: def.creature || "beast", saves: def.saves || { str: 2, dex: 2, con: 2, int: -2, wis: 1, cha: -2 }, condImmune: def.condImmune || [], immune: def.immune || [], resist: def.resist || [] },
    noAttack: !!def.noAttack, flies: !!def.flies, reach: def.reach || 1, onHit: def.onHit || null, ranged: def.ranged || null, appear: 0,
  };
  const fighter = { ent, hero: false, ally: true, name: def.name, speed: def.speed ?? 30, initBonus: 0, reaction: true, castId: ctx?.castId, commanded: !!def.commanded, act: def.act || null };
  fighter.init = (c.heroF.init || 10) - 0.5;
  c.fighters.push(fighter);
  const heroIndex = c.order.indexOf(c.heroF);
  c.order.splice(heroIndex + 1, 0, fighter);
  if (c.turnIndex > heroIndex) c.turnIndex += 1;
  spellFxSummon(ent);
  renderInitiative(true);
  updateCombatPanel();
  await combatWait(0.3);
  return fighter;
}

async function dismissSummon(ent, message) {
  const c = combatState;
  if (!c) return;
  const fighter = fighterOf(ent);
  if (!fighter) return;
  ent.defeated = true;
  ent.hp = 0;
  spellFxVanish(ent);
  const index = c.order.indexOf(fighter);
  c.fighters = c.fighters.filter((entry) => entry !== fighter);
  if (index >= 0) {
    c.order.splice(index, 1);
    if (c.turnIndex >= index) c.turnIndex -= 1;
  }
  if (message) appendCombatLog(message);
  renderInitiative(true);
  updateCombatPanel();
}

// An ally's turn: close on the nearest foe and strike, unless it waits for orders.
async function allyTurn(fight, f) {
  fight.turn = "ally";
  fight.actor = f.ent;
  f.reaction = true;
  focusOn(f);
  updateCombatPanel();
  await turnBanner(f.ent.name || f.ent.kind, "Your side", "ally");
  if (!fightLive(fight)) return;
  await tickStatuses(f.ent, "start");
  await zonesOnTurn(f, "start");
  if (!fighterAlive(f) || !fightLive(fight)) return;
  if (f.act) {
    await f.act(f);
  } else if (!f.commanded && !f.ent.noAttack && canAct(f.ent)) {
    await allyFightStep(f, effectiveSpeed(f.ent, f.speed));
  }
  if (fighterAlive(f)) await tickStatuses(f.ent, "end");
  await turnRest(fight);
  fight.actor = null;
}

async function allyFightStep(f, budget) {
  const foes = aliveFoeFighters();
  if (!foes.length) return;
  const reach = f.ent.reach || 1;
  let target = foes.slice().sort((a, b) => fighterGap(f, a) - fighterGap(f, b))[0];
  if (f.ent.ranged && fighterGap(f, target) * GRID_FEET <= f.ent.ranged && fightersSee(f, target)) {
    await allyAttack(f, target);
    return;
  }
  if (fighterGap(f, target) > reach && budget > 0) {
    const field = pathField(f, budget);
    const spot = approachSquare(f, target, budget);
    const steps = spot ? pathTo(field, spot.tx, spot.ty) : closestApproach(field, target);
    if (steps.length) await walkPath(f, steps);
  }
  if (!fighterAlive(f) || !fightLive(combatState)) return;
  target = aliveFoeFighters().filter((foe) => fighterGap(f, foe) <= reach).sort((a, b) => a.ent.hp - b.ent.hp)[0];
  if (target) await allyAttack(f, target);
}

async function allyAttack(f, targetF) {
  const ent = f.ent;
  const target = targetF.ent;
  await lungeAt(f, targetF, 10);
  const edges = statusAttackEdges(ent, target, fighterGap(f, targetF), !!ent.ranged && fighterGap(f, targetF) > 1);
  const adv = edges.adv.length > 0;
  const dis = edges.dis.length > 0;
  const a = 1 + Math.floor(Math.random() * 20);
  const b = 1 + Math.floor(Math.random() * 20);
  const roll = adv === dis ? a : adv ? Math.max(a, b) : Math.min(a, b);
  const total = roll + ent.attackBonus;
  const ac = foeEffectiveAc(target);
  const hit = roll !== 1 && (roll === 20 || total >= ac);
  const crit = roll === 20 || (hit && statusMods(target).meleeCrit && fighterGap(f, targetF) <= 1);
  showDiceRoll({ roll, bonus: ent.attackBonus, total, dc: ac, success: hit, label: `${ent.kind} attack` }, { reason: `${ent.kind} attacks ${target.kind}`, breakdown: `${roll}${modText(ent.attackBonus)} = ${total} vs AC ${ac}` });
  if (ent.ranged && fighterGap(f, targetF) > 1) await launchProjectile(f, targetF, { kind: "bolt", color: ent.look.color, glow: ent.look.glow, hit });
  await combatWait(0.35);
  await closeupOutcome(f, targetF, { hit, crit, ranged: !!ent.ranged && fighterGap(f, targetF) > 1, total, ac });
  if (!hit) {
    actorDodge(target);
    appendCombatLog(`${ent.kind} misses ${target.kind}.`);
    return;
  }
  const [n, sides, flat] = ent.damage;
  const amount = Math.max(1, rollDicePlain(n * (crit ? 2 : 1), sides) + (flat || 0));
  const dealt = await hurtCreature(target, amount, ent.dtype, { label: ent.kind, crit, colors: [ent.look.color, ent.look.glow] });
  appendCombatLog(`${crit ? "Critical! " : ""}${ent.kind} hits ${target.kind} for ${dealt}.`);
  if (ent.onHit && target.hp > 0) await ent.onHit(target, f);
}

// ---------------------------------------------------------------- Concentration and lasting casts

// A cast that lasts: its statuses, zones, summons and repeatable actions share its castId.
function beginCast(spell, ctx) {
  const record = { castId: ctx.castId, spell, level: ctx.level, rounds: ctx.rounds, conc: !!spell.conc, ctx, sustain: spell.sustain || null, name: spell.name };
  if (combatState) {
    combatState.casts ||= [];
    combatState.casts.push(record);
  }
  if (spell.conc) {
    endConcentration(player.concentration ? `You let ${player.concentration.name} go.` : null);
    player.concentration = { castId: ctx.castId, spellId: spell.id, name: spell.name, level: ctx.level };
  }
  return record;
}

function castRecord(castId) {
  return (combatState?.casts || []).find((entry) => entry.castId === castId) || null;
}

function endCast(castId, message) {
  if (!castId) return;
  removeStatusesByCast(castId);
  if (combatState) {
    for (const zone of (combatState.zones || []).filter((entry) => entry.castId === castId)) removeZone(zone);
    for (const fighter of (combatState.fighters || []).filter((entry) => entry.ally && entry.castId === castId)) dismissSummon(fighter.ent, null);
    const record = castRecord(castId);
    record?.onEnd?.(record);
    record?.spell.onEnd?.(record.ctx);
    combatState.casts = (combatState.casts || []).filter((entry) => entry.castId !== castId);
  }
  const lasting = (player.activeSpells || []).filter((entry) => entry.castId === castId);
  if (lasting.length) {
    player.activeSpells = player.activeSpells.filter((entry) => entry.castId !== castId);
    for (const entry of lasting) SPELLS[entry.id]?.onLastingEnd?.(entry);
    syncPlayerDerived();
  }
  if (player.concentration?.castId === castId) player.concentration = null;
  if (message && combatState) appendCombatLog(message);
  else if (message) logEvent("Magic", message);
  if (combatState) updateCombatPanel();
  updateHud();
}

function endConcentration(message) {
  const conc = player.concentration;
  if (!conc) return;
  player.concentration = null;
  if (combatState) fxFloat(`${conc.name} ends`, "#c9b38a", player.x, player.y - 66, 14);
  endCast(conc.castId, message);
}

// Casts count down on the caster's turn.
function tickCasts() {
  for (const record of [...(combatState?.casts || [])]) {
    if (record.rounds === null || record.rounds === undefined) continue;
    record.rounds -= 1;
    if (record.rounds <= 0) endCast(record.castId, `${record.name} ends.`);
  }
  for (const zone of [...(combatState?.zones || [])]) {
    if (zone.castId || zone.rounds === null || zone.rounds === undefined) continue;
    zone.rounds -= 1;
    if (zone.rounds <= 0) removeZone(zone);
  }
}

// Effects that outlast a fight, measured in game minutes.
function addLastingSpell(ctx, info) {
  player.activeSpells ||= [];
  player.activeSpells = player.activeSpells.filter((entry) => !(entry.id === ctx.spell.id && !info.stack));
  const minutes = (info.minutes || ctx.spell.minutes || 60) * (ctx.meta?.extended ? 2 : 1);
  const entry = { id: ctx.spell.id, castId: ctx.castId, name: info.name || ctx.spell.name, mods: info.mods || {}, endsAt: worldMinutes() + minutes, conc: !!ctx.spell.conc, text: info.text || ctx.spell.text, color: ctx.fx?.color || "#c9b38a", data: info.data || null };
  player.activeSpells.push(entry);
  syncPlayerDerived();
  updateHud();
  return entry;
}

function hasLastingSpell(id) {
  return (player.activeSpells || []).some((entry) => entry.id === id);
}

function worldMinutes() {
  return player.minutesElapsed || 0;
}

// Called whenever game time passes.
function tickWorldMagic(minutes) {
  player.minutesElapsed = (player.minutesElapsed || 0) + minutes;
  const now = player.minutesElapsed;
  for (const entry of [...(player.activeSpells || [])]) {
    if (entry.endsAt <= now) endCast(entry.castId, `${entry.name} fades.`);
  }
}

// ---------------------------------------------------------------- Turn hooks

// Start of anyone's turn in a fight. Returns false if the creature can do nothing this turn.
async function creatureTurnStart(fighter) {
  const c = combatState;
  c.turnSerial = (c.turnSerial || 0) + 1;
  if (fighter.hero) {
    tickCasts();
    tickSourceStatuses(player);
  }
  await tickStatuses(fighter.ent, "start");
  if (!fighterAlive(fighter)) return false;
  await zonesOnTurn(fighter, "start");
  if (!fighterAlive(fighter) || !fightLive(c)) return false;
  return true;
}

async function creatureTurnEnd(fighter) {
  if (!combatState || !fighterAlive(fighter)) return;
  await zonesOnTurn(fighter, "end");
  if (!fighterAlive(fighter)) return;
  await tickStatuses(fighter.ent, "end");
}

// When a fight ends, what was only for the fight goes away.
function clearCombatMagic(fight) {
  for (const record of [...(fight.casts || [])]) {
    const keeps = record.spell.minutes && record.spell.minutes > 1 && record.keepAfterFight;
    if (!keeps) endCast(record.castId, null);
  }
  for (const fighter of fight.fighters) {
    if (fighter.ent === player) player.statuses = (player.statuses || []).filter((status) => status.lasting);
    else fighter.ent.statuses = [];
  }
  fight.zones = [];
  player.tempHp = Math.min(player.tempHp || 0, player.tempHpLasting || 0);
}

// ---------------------------------------------------------------- Reactions

async function offerHellishRebuke(attacker) {
  if (!combatState || !combatState.heroF.reaction || !canReact(player)) return;
  if (entGapFeet(player, attacker.ent) > 60 || !fightersSee(combatState.heroF, attacker)) return;
  const entry = castableSpells().find((e) => e.spell.id === "hellish_rebuke" && castLevelsFor(e).length);
  if (!entry) return;
  const levels = castLevelsFor(entry);
  const choice = await askReaction({
    title: "Hellish Rebuke",
    text: `${attacker.ent.kind} hurt you. Answer with hellfire? (Dexterity save, ${2 + Math.max(0, levels[0] - 1)}d10 fire, half on a save.)`,
    options: levels.map((level) => ({ value: level, label: level === entry.spell.level ? "Rebuke" : `Rebuke (${SPELL_LEVEL_NAMES[level]} level)` })),
  });
  if (!choice) return;
  combatState.heroF.reaction = false;
  spendSpellResource(entry, choice);
  await performSpell(entry, choice, {}, { foes: [attacker.ent], targets: [attacker.ent] });
}

// Shield: asked when a hit would miss with +5 AC.
async function offerShield(total, ac, foe) {
  if (!combatState?.heroF.reaction || !canReact(player) || hasStatus(player, "shield_spell")) return false;
  if (total >= ac + 5) return false;
  const entry = castableSpells().find((e) => e.spell.id === "shield" && castLevelsFor(e).length);
  if (!entry) return false;
  const levels = castLevelsFor(entry);
  const choice = await askReaction({
    title: "Shield",
    text: `${foe.kind} rolled ${total} against your AC ${ac}. Raise a Shield (+5 AC until your next turn) and turn the hit into a miss?`,
    options: [{ value: levels[0], label: "Cast Shield" }],
  });
  if (!choice) return false;
  combatState.heroF.reaction = false;
  spendSpellResource(entry, choice);
  await performSpell(entry, choice, {}, { targets: [player] });
  return true;
}

// Counterspell against a foe casting a spell (the Goblin Hexer's healing).
async function offerCounterspell(caster, spellLevel, what) {
  if (!combatState?.heroF.reaction || !canReact(player)) return false;
  if (entGapFeet(player, caster) > 60 || !creatureSees(player, caster)) return false;
  const entry = castableSpells().find((e) => e.spell.id === "counterspell" && castLevelsFor(e).length);
  if (!entry) return false;
  const levels = castLevelsFor(entry);
  const choice = await askReaction({
    title: "Counterspell",
    text: `${caster.kind} is casting ${what}. Counter it?`,
    options: levels.map((level) => ({ value: level, label: level === 3 ? "Counterspell" : `Counterspell (${SPELL_LEVEL_NAMES[level]})` })),
  });
  if (!choice) return false;
  combatState.heroF.reaction = false;
  spendSpellResource(entry, choice);
  await spellFxCounter(caster);
  if (spellLevel <= choice) {
    appendCombatLog(`Counterspell: ${caster.kind}'s ${what} unravels.`);
    return true;
  }
  const check = rollD20(entry.ability || spellAbility(), 10 + spellLevel, "Counterspell", {});
  if (check.success) appendCombatLog(`Counterspell: you tear ${caster.kind}'s ${what} apart.`);
  else appendCombatLog(`Counterspell fails: ${what} goes through.`);
  return check.success;
}

// Divine Smite: after a melee hit, a paladin may spend a slot for radiant damage.
async function offerDivineSmite(target, crit) {
  if (player.classId !== "paladin" || player.level < 2) return null;
  const levels = [];
  for (let level = 1; level <= 5; level += 1) if (slotsLeft(level) > 0) levels.push(level);
  if (!levels.length) return null;
  const fiendish = ["undead", "fiend"].includes(creatureType(target));
  const dice = (level) => Math.min(5, 1 + level) + (fiendish ? 1 : 0);
  const choice = await askReaction({
    title: "Divine Smite",
    text: `You hit ${target.kind}. Spend a spell slot to smite? (${fiendish ? "+1d8 against undead and fiends; " : ""}dice double on a critical.)`,
    options: levels.map((level) => ({ value: level, label: `${SPELL_LEVEL_NAMES[level]}: ${dice(level) * (crit ? 2 : 1)}d8` })),
    free: true,
  });
  if (!choice) return null;
  player.res.slots[choice] -= 1;
  spellFxSmite(target, "#ffe9a8");
  return { count: dice(choice) * (crit ? 2 : 1), sides: 8, label: "Divine Smite", color: "#b8902e", type: "radiant" };
}

// ---------------------------------------------------------------- Attack riders from spells

// Extra dice on the hero's hits from spells: Hex, Hunter's Mark, Divine Favor, smites, Elemental Weapon...
function heroHitExtras(target, kind, crit) {
  const groups = [];
  const after = [];
  const mult = crit ? 2 : 1;
  for (const bonus of statusMods(target).hitBonus) {
    if (bonus.source && bonus.source !== player) continue;
    if (bonus.kinds && !bonus.kinds.includes(kind)) continue;
    groups.push({ count: bonus.dice[0] * mult, sides: bonus.dice[1], label: bonus.name, color: bonus.color || "#5d3592", type: bonus.type });
  }
  for (const status of [...statusesOf(player)]) {
    const w = status.mods?.weaponHit;
    if (!w || (w.kinds && !w.kinds.includes(kind))) continue;
    if (w.dice) groups.push({ count: w.dice[0] * mult, sides: w.dice[1], label: status.name, color: w.color || status.color, type: w.type });
    if (w.onHit) after.push({ status, run: w.onHit });
    if (w.once) after.push({ status, run: () => removeStatus(player, status, { quiet: true }) });
  }
  return { groups, after };
}

function heroAttackBonusFromStatuses(kind) {
  let bonus = 0;
  const dice = [];
  for (const status of statusesOf(player)) {
    const w = status.mods?.weaponHit;
    if (w?.attackBonus && (!w.kinds || w.kinds.includes(kind))) bonus += w.attackBonus;
  }
  for (const entry of statusMods(player).attackDice) dice.push(entry);
  bonus += statusMods(player).attackBonus || 0;
  return { bonus, dice };
}

// ---------------------------------------------------------------- Casting

function spellAttackBonusFor(ability) {
  const key = ability || spellAbility();
  return key ? abilityMod(key) + player.proficiencyBonus : 0;
}

function spellSaveDcFor(ability) {
  const key = ability || spellAbility();
  return key ? 8 + abilityMod(key) + player.proficiencyBonus : 10;
}

function makeSpellContext(entry, level, meta = {}, choice = {}) {
  const spell = entry.spell;
  const ability = entry.ability || spellAbility() || "cha";
  const inCombat = !!combatState && !combatState.resolved;
  castSerial += 1;
  const ctx = {
    spell, entry, level, meta, choice, inCombat, ability,
    upcast: Math.max(0, level - spell.level),
    tier: cantripTier(),
    mod: abilityMod(ability),
    dc: spellSaveDcFor(ability),
    attackBonus: spellAttackBonusFor(ability),
    castId: `cast${Date.now().toString(36)}${castSerial}`,
    rounds: spell.duration ? spell.duration * (meta.extended ? 2 : 1) : null,
    targets: choice.targets || choice.foes || (choice.foe ? [choice.foe] : []),
    tiles: choice.tiles || [],
    point: choice.point || null,
    shared: {},
    fx: spell.fx || {},
    heightenedUsed: false,
    caster: player,
  };
  ctx.log = (text) => (inCombat ? appendCombatLog(text) : logEvent("Magic", text));
  ctx.note = (text) => {
    if (combatState) combatState.status = text;
    else showPrompt(text);
  };
  ctx.wait = (seconds) => (inCombat ? combatWait(seconds) : Promise.resolve());
  ctx.isHero = (ent) => ent === player;
  ctx.isFoe = (ent) => ent !== player && !ent?.summon;
  ctx.isAlly = (ent) => ent === player || !!ent?.summon;
  ctx.nameOf = (ent) => (ent === player ? "you" : ent.kind || ent.name);
  ctx.tileOf = (ent) => entTile(ent);
  ctx.gap = (a, b) => entGapFeet(a, b);
  ctx.type = (ent) => creatureType(ent);
  ctx.size = (ent) => creatureSize(ent);
  ctx.fighter = (ent) => fighterOf(ent);
  ctx.dice = (n, sides) => rollDicePlain(n, sides);
  ctx.alive = (ent) => (ent === player ? player.hp > 0 : ent.hp > 0 && !ent.defeated);
  ctx.save = (target, saveAbility, options = {}) => spellSave(ctx, target, saveAbility, options);
  ctx.attackRoll = (target, options = {}) => spellAttackRoll(ctx, target, options);
  ctx.roll = (dice, options = {}) => spellRoll(ctx, dice, options);
  ctx.rollShared = async (key, dice, options = {}) => {
    if (ctx.shared[key] === undefined) ctx.shared[key] = await spellRoll(ctx, dice, options);
    return ctx.shared[key];
  };
  ctx.hurt = (target, amount, type, options = {}) => hurtCreature(target, amount, type, { label: spell.name, colors: [ctx.fx.color || "#ffd479", ctx.fx.glow || "#ffffff"], ...options });
  ctx.heal = (target, amount) => healCreature(target, amount, spell.name);
  ctx.tempHp = (target, amount) => grantTempHp(target, amount);
  ctx.addStatus = (target, id, options = {}) => addStatus(target, id, { source: player, castId: ctx.castId, rounds: options.rounds !== undefined ? options.rounds : null, color: ctx.fx.color, ...options });
  ctx.condition = ctx.addStatus;
  ctx.removeStatus = (target, id) => removeStatus(target, id);
  ctx.push = (target, feet, options = {}) => pushCreature(target, feet, options.from || entTile(player), options);
  ctx.teleport = (ent, tile) => spellTeleport(ent, tile, ctx);
  ctx.zone = (def) => addZone({ castId: ctx.castId, name: spell.name, color: ctx.fx.color, glow: ctx.fx.glow, spell, ctx, ...def });
  ctx.summon = (def, tile) => summonAlly(def, tile || ctx.point || freeTilesNear(entTile(player), 2)[1] || entTile(player), ctx);
  ctx.lasting = (info = {}) => addLastingSpell(ctx, info);
  ctx.creaturesIn = (tiles) => (inCombat ? creaturesOnTiles(tiles) : []);
  ctx.creaturesNear = (ent, feet, filter = "all") => (inCombat ? allFighterEnts().filter((other) => other !== ent && entGapFeet(ent, other) <= feet && (filter === "all" || (filter === "foes" ? ctx.isFoe(other) : ctx.isAlly(other)))) : []);
  ctx.foes = () => (inCombat ? aliveFoeFighters().map((f) => f.ent) : []);
  ctx.sphere = (tile, feet) => sphereTiles(tile, feet);
  ctx.freeTilesNear = (tile, count) => freeTilesNear(tile, count);
  ctx.endCast = (message) => endCast(ctx.castId, message);
  ctx.record = () => castRecord(ctx.castId);
  return ctx;
}

// A saving throw against one of the hero's spells, from whoever makes it.
function spellSave(ctx, target, ability, options = {}) {
  const label = options.label || ctx.spell.name;
  if (ctx.isAlly(target)) {
    if (ctx.meta.careful) {
      fxFloat("Careful", "#ffd36b", target.x, target.y - 60, 13);
      return true;
    }
    if (target === player) return heroSavingThrow(ability, ctx.dc, label, { tags: options.tags }).success;
    return foeSavingThrow(target, ability, ctx.dc, label, options).saved;
  }
  const heighten = ctx.meta.heightened && !ctx.heightenedUsed && (!ctx.meta.heightenTarget || ctx.meta.heightenTarget === target);
  if (heighten) ctx.heightenedUsed = true;
  const result = foeSavingThrow(target, ability, options.dc || ctx.dc, label, { ...options, dis: options.dis || heighten });
  return result.saved;
}

// A spell attack roll from the hero against any creature.
function spellAttackRoll(ctx, target, options = {}) {
  const c = combatState;
  const targetF = fighterOf(target);
  const heroF = c.heroF;
  const squares = targetF ? fighterGap(heroF, targetF) : 1;
  const ranged = options.melee ? false : (ctx.spell.attack?.ranged ?? squares > 1);
  const edges = statusAttackEdges(player, target, squares, ranged);
  const adv = [...edges.adv];
  const dis = [...edges.dis];
  if (c.edge && (!c.edgeTarget || c.edgeTarget === target)) {
    adv.push(c.edge);
    c.edge = null;
    c.edgeTarget = null;
  }
  if (ranged && heroIsEngaged()) dis.push("an enemy within 5 ft");
  if (options.adv) adv.push(options.adv);
  const extra = heroAttackBonusFromStatuses("spell");
  const dice = rollStatusDice(extra.dice);
  const ac = (target === player ? heroEffectiveAc() : foeEffectiveAc(target)) + (ranged ? coverBonus(heroF, targetF) : 0);
  const result = rollD20(null, ac, options.label || ctx.spell.name, {
    attack: true,
    bonus: ctx.attackBonus + extra.bonus + dice.total,
    adv: adv.join(", ") || undefined,
    dis: dis.join(", ") || undefined,
  });
  let crit = result.crit;
  if (result.success && !ranged && statusMods(target).meleeCrit && squares <= 1) crit = true;
  closeupSpell(target, { hit: result.success, crit, total: result.total, ac });
  return { hit: result.success, crit, roll: result.roll, result };
}

// Rolls damage or healing dice on the tray. Empowered Spell rerolls the lowest dice.
async function spellRoll(ctx, dice, options = {}) {
  const [count, sides] = dice;
  const mult = options.crit ? 2 : 1;
  const groups = [{ count: count * mult, sides, label: options.label || ctx.spell.name, color: options.heal ? "#2f6b36" : shade(ctx.fx.color || "#7a4a2a", -0.35) }];
  for (const extra of options.extra || []) groups.push({ ...extra, count: extra.count * mult });
  const flat = [];
  if (options.flat) flat.push({ value: options.flat, label: options.flatLabel || ctx.ability.toUpperCase() });
  if (!ctx.inCombat || !combatState) {
    let total = (options.flat || 0);
    const thrown = [];
    for (const group of groups) for (let i = 0; i < group.count; i += 1) {
      const value = 1 + Math.floor(Math.random() * group.sides);
      if (group.sides === sides) thrown.push(value);
      total += value;
    }
    total = Math.max(options.min ?? 0, total);
    showDiceRoll({ roll: total - (options.flat || 0), bonus: options.flat || 0, total, label: ctx.spell.name }, { die: `d${sides}`, values: thrown, reason: options.title || ctx.spell.name, breakdown: `${count * mult}d${sides}${modText(options.flat || 0)} = ${total}` });
    return total;
  }
  const result = await rollDamageTray({
    title: options.title || `${ctx.spell.name}${options.type ? ` (${options.type})` : ""}${options.heal ? " healing" : ""}`,
    groups, flat, crit: !!options.crit, heal: !!options.heal, min: options.min ?? (options.heal ? 0 : 1),
  });
  let total = result.total;
  if (ctx.meta.empowered && !options.heal && !ctx.empowerUsed && result.values?.length) {
    ctx.empowerUsed = true;
    const rerolls = Math.max(1, abilityMod("cha"));
    const values = [...result.values].map((value, i) => ({ value, sides: i < groups[0].count ? sides : groups[1]?.sides || sides })).sort((a, b) => a.value - b.value);
    let gain = 0;
    for (const die of values.slice(0, rerolls)) {
      if (die.value > die.sides / 2) continue;
      const fresh = 1 + Math.floor(Math.random() * die.sides);
      gain += fresh - die.value;
    }
    total = Math.max(1, total + gain);
    appendCombatLog(`Empowered Spell rerolls the low dice: ${gain >= 0 ? "+" : ""}${gain}.`);
    fxFloat(`Empowered ${gain >= 0 ? "+" : ""}${gain}`, "#ffd36b", player.x, player.y - 70, 14);
  }
  return total;
}

async function spellTeleport(ent, tile, ctx) {
  if (!tile) return false;
  if (ctx?.inCombat !== false && combatState && !tileFree(tile, fighterOf(ent))) return false;
  await spellFxBlink(ent, tile, ctx?.fx);
  await placeEnt(ent, tile);
  if (ent === player) snapCameraSoft?.();
  return true;
}

function snapCameraSoft() {
  if (!combatState) snapCamera();
}

// The whole cast, once it is paid for and aimed.
async function performSpell(entry, level, meta = {}, choice = {}) {
  const spell = entry.spell;
  const ctx = makeSpellContext(entry, level, meta, choice);
  if (ctx.inCombat) breakHiding();
  if (spell.target === "self" && !ctx.targets.length) ctx.targets = [player];
  if (spell.conc || spell.duration || spell.sustain || spell.lasts) beginCast(spell, ctx);
  await spellFxCast(ctx);
  try {
    if (spell.run) await spell.run(ctx);
    else if (!ctx.inCombat && spell.outside) await spell.outside(ctx);
    else await standardSpell(ctx);
  } catch (error) {
    console.error(`Spell ${spell.id} failed`, error);
    ctx.log(`${spell.name} fizzles.`);
  }
  if (ctx.inCombat) {
    await settleDyingFoes();
    updateCombatPanel();
  }
  // A concentration spell that left nothing behind is over at once.
  if (spell.conc && player.concentration?.castId === ctx.castId && !spellLeftAnything(ctx)) {
    player.concentration = null;
    if (combatState) combatState.casts = (combatState.casts || []).filter((record) => record.castId !== ctx.castId);
  }
  updateHud();
  return ctx;
}

function spellLeftAnything(ctx) {
  const id = ctx.castId;
  if ((player.activeSpells || []).some((entry) => entry.castId === id)) return true;
  if (!combatState) return false;
  if ((combatState.zones || []).some((zone) => zone.castId === id)) return true;
  if (combatState.fighters.some((fighter) => fighter.castId === id)) return true;
  if (castRecord(id)?.sustain || castRecord(id)?.keep) return true;
  return allFighterEnts().some((ent) => statusesOf(ent).some((status) => status.castId === id));
}

// Attack, save, damage, healing and statuses described by the spell's data.
async function standardSpell(ctx) {
  const spell = ctx.spell;
  if (typeof spell.upcast === "function") spell.upcast(ctx);
  const up = typeof spell.upcast === "object" ? spell.upcast : {};
  const scaleDice = (dice) => {
    if (!dice) return dice;
    let count = dice[0];
    if (spell.scale && spell.level === 0) count = dice[0] * (1 + ctx.tier);
    if (up.dice) count += up.dice * ctx.upcast;
    return [count, dice[1]];
  };
  const targets = ctx.targets.filter((t) => ctx.alive(t));
  if (spell.attack) {
    const atk = spell.attack;
    let rays = (atk.rays || 1) + (up.rays || 0) * ctx.upcast;
    if (atk.beams && spell.level === 0) rays += ctx.tier;
    const order = [];
    if (ctx.choice.rayTargets?.length) order.push(...ctx.choice.rayTargets);
    else for (let i = 0; i < rays; i += 1) order.push(targets[i % Math.max(1, targets.length)]);
    for (const target of order.slice(0, rays)) {
      if (!target || !ctx.alive(target)) continue;
      await spellFxTravel(ctx, target, true);
      const result = spellAttackRoll(ctx, target, { melee: atk.ranged === false });
      await spellFxTravel(ctx, target, false, result.hit);
      await ctx.wait(0.3);
      if (!result.hit) {
        combatSound("miss");
        if (target !== player) actorDodge(target);
        ctx.log(`${spell.name} misses ${ctx.nameOf(target)}.`);
        if (atk.onMiss) await atk.onMiss(ctx, target);
        continue;
      }
      spellFxImpact(target, ctx.fx);
      let dealt = 0;
      if (atk.dice) {
        const extras = heroHitExtras(target, "spell", result.crit);
        let flat = atk.flat === "mod" ? ctx.mod : atk.flat || 0;
        if (spell.id === "eldritch_blast" && hasInvocation("agonizing_blast")) flat += abilityMod("cha");
        const total = await spellRoll(ctx, atk.beams ? atk.dice : scaleDice(atk.dice), { type: atk.type, crit: result.crit, flat, extra: extras.groups, flatLabel: spell.id === "eldritch_blast" ? "Agonizing" : undefined });
        dealt = await ctx.hurt(target, total, atk.type, { crit: result.crit });
        ctx.log(`${result.crit ? "Critical! " : ""}${spell.name} hits ${ctx.nameOf(target)} for ${dealt}${atk.type ? ` ${atk.type}` : ""}.`);
        for (const after of extras.after) await after.run(ctx, target, after.status);
      }
      if (atk.onHit && ctx.alive(target)) await atk.onHit(ctx, target, result.crit, dealt);
      if (spell.id === "eldritch_blast" && hasInvocation("repelling_blast") && ctx.alive(target) && target !== player) await ctx.push(target, 10);
    }
  } else if (spell.save) {
    const sv = spell.save;
    let shared = null;
    const area = !!spell.area || spell.target === "cone" || spell.target === "line" || spell.target === "cube" || spell.target === "aura" || spell.target === "point";
    for (const target of targets) {
      if (!ctx.alive(target)) continue;
      if (sv.only && !sv.only(ctx, target)) {
        ctx.log(`${spell.name} has no hold on ${ctx.nameOf(target)}.`);
        continue;
      }
      spellFxImpact(target, { ...ctx.fx, style: ctx.fx.impact || ctx.fx.style });
      const saved = spellSave(ctx, target, sv.ability, { tags: sv.tags, adv: sv.adv?.(ctx, target), dis: sv.dis?.(ctx, target) });
      await ctx.wait(area ? 0.25 : 0.45);
      let dealt = 0;
      if (sv.dice) {
        if (!saved || sv.half) {
          let total;
          if (area) {
            shared ??= await spellRoll(ctx, scaleDice(sv.dice), { type: sv.type, flat: sv.flat === "mod" ? ctx.mod : sv.flat || 0 });
            total = shared;
          } else {
            total = await spellRoll(ctx, scaleDice(sv.dice), { type: sv.type, flat: sv.flat === "mod" ? ctx.mod : sv.flat || 0, extra: heroHitExtras(target, "save", false).groups.filter(() => false) });
          }
          const amount = saved ? Math.floor(total / 2) : total;
          dealt = await ctx.hurt(target, amount, sv.type, { quiet: area });
          ctx.log(`${spell.name}: ${ctx.nameOf(target)} ${saved ? "saves, takes" : "fails, takes"} ${dealt}${sv.type ? ` ${sv.type}` : ""}.`);
        } else {
          combatSound("miss");
          ctx.log(`${ctx.nameOf(target)} shrugs off ${spell.name}.`);
        }
      } else {
        ctx.log(`${spell.name}: ${ctx.nameOf(target)} ${saved ? "resists" : "fails the save"}.`);
      }
      if (!saved && ctx.alive(target)) {
        if (sv.condition) {
          const cond = typeof sv.condition === "function" ? sv.condition(ctx, target) : sv.condition;
          if (cond) ctx.addStatus(target, cond.id, { rounds: cond.rounds ?? null, save: cond.repeat ? { ability: cond.saveAbility || sv.ability, dc: ctx.dc, when: cond.repeat } : null, ...cond.options });
        }
        if (sv.onFail) await sv.onFail(ctx, target, dealt);
      } else if (saved && sv.onSave && ctx.alive(target)) await sv.onSave(ctx, target, dealt);
    }
    if (area) await settleDyingFoes();
  } else if (spell.damage) {
    const dmg = spell.damage;
    for (const target of targets) {
      if (!ctx.alive(target)) continue;
      await spellFxTravel(ctx, target, true);
      await spellFxTravel(ctx, target, false, true);
      spellFxImpact(target, ctx.fx);
      const total = await spellRoll(ctx, scaleDice(dmg.dice), { type: dmg.type, flat: dmg.flat === "mod" ? ctx.mod : dmg.flat || 0 });
      const dealt = await ctx.hurt(target, total, dmg.type);
      ctx.log(`${spell.name} strikes ${ctx.nameOf(target)} for ${dealt}.`);
    }
  }
  if (spell.heal) {
    const h = spell.heal;
    const count = h.dice ? h.dice[0] + (up.heal ?? up.dice ?? 0) * ctx.upcast : 0;
    for (const target of targets.length ? targets : [player]) {
      if (target === player ? player.hp <= 0 : !ctx.alive(target)) continue;
      if (["undead", "construct"].includes(creatureType(target))) {
        ctx.log(`${spell.name} has no effect on ${ctx.nameOf(target)}.`);
        continue;
      }
      spellFxImpact(target, { color: ctx.fx.color || "#9fe08a", glow: "#ffffff", style: "heal" });
      let amount = h.flat || 0;
      if (h.mod) amount += Math.max(0, ctx.mod);
      if (h.dice) amount = await spellRoll(ctx, [count, h.dice[1]], { heal: true, flat: amount, flatLabel: h.mod ? ctx.ability.toUpperCase() : "Flat" });
      if (h.perLevel) amount += h.perLevel * ctx.upcast;
      const healed = await ctx.heal(target, amount);
      ctx.log(`${spell.name} restores ${healed} HP${target === player ? "" : ` to ${ctx.nameOf(target)}`}.`);
    }
  }
  if (spell.tempHp) {
    const t = spell.tempHp;
    for (const target of targets.length ? targets : [player]) {
      let amount = (t.flat || 0) + (t.perLevel || up.tempHp || 0) * ctx.upcast;
      if (t.dice) amount += rollDicePlain(t.dice[0], t.dice[1]);
      if (t.mod) amount += Math.max(0, ctx.mod);
      ctx.tempHp(target, amount);
      ctx.log(`${spell.name}: ${amount} temporary hit points${target === player ? "" : ` for ${ctx.nameOf(target)}`}.`);
    }
  }
  if (spell.status) {
    for (const target of targets.length ? targets : [player]) {
      if (!ctx.alive(target)) continue;
      const options = typeof spell.status === "function" ? spell.status(ctx, target) : { ...spell.status };
      if (!options) continue;
      const id = options.id;
      if (!ctx.inCombat && target === player && (spell.minutes || 0) >= 1) {
        ctx.lasting({ mods: options.mods || statusDef(id)?.mods || {}, name: options.name || spell.name });
      }
      if (ctx.inCombat || target !== player) ctx.addStatus(target, id, { rounds: options.rounds ?? null, ...options });
      if (!spell.quietStatus) ctx.log(`${spell.name}: ${ctx.nameOf(target)} ${target === player ? "are" : "is"} ${(options.name || statusDef(id)?.name || spell.name).toLowerCase()}.`);
    }
  }
  if (spell.effect) {
    for (const target of targets.length ? targets : [null]) {
      if (target && !ctx.alive(target)) continue;
      await spell.effect(ctx, target);
    }
  }
}

// ---------------------------------------------------------------- Casting from the hero's side

// Why a spell can't be cast right now ("" when it can).
function spellBlockedReason(entry, level, meta = {}) {
  const spell = entry.spell;
  const c = combatState;
  const inFight = !!c && !c.resolved;
  if (!castLevelsFor(entry).includes(level) && !entry.ritual) return spell.level === 0 ? "" : "No slot of that level left.";
  if (spell.cast === "reaction" && !spell.castOnTurn) return "Cast as a reaction when its moment comes.";
  if (inFight) {
    if (!canAct(player)) return "You can't act.";
    const cost = meta.quickened ? "bonus" : spell.cast === "bonus" ? "bonus" : "action";
    if (!canPay(cost)) return `No ${costLabel(cost).toLowerCase()} left.`;
    const eco = c.eco;
    if (eco.bonusSpell && !(spell.level === 0 && cost === "action")) return "After a bonus-action spell, only an action cantrip.";
    if (cost === "bonus" && eco.leveledSpell) return "You already cast a leveled spell this turn.";
    if (cost === "bonus" && eco.actionSpell && spell.level > 0) return "After casting a spell with your action, no bonus-action spell but a cantrip.";
    if (!meta.subtle && silencedHere(player)) return "Silence: no spoken spells.";
    if (spell.noCombat) return "Not something to cast mid-fight.";
  } else {
    if (spell.combatOnly) return "Only useful in a fight.";
  }
  const pointCost = Object.keys(meta).filter((key) => METAMAGIC[key] && meta[key]).reduce((sum, key) => sum + metamagicCost(key, spell, level), 0);
  if (pointCost > (player.res.sorcery || 0)) return "Not enough sorcery points.";
  return spell.blocked?.(entry, level) || "";
}

function silencedHere(ent) {
  if (!combatState) return false;
  const tile = entTile(ent);
  return zonesHere(tile.tx, tile.ty).some((zone) => zone.silence);
}

function spendMetamagic(spell, level, meta) {
  let cost = 0;
  for (const key of Object.keys(meta)) if (METAMAGIC[key] && meta[key]) cost += metamagicCost(key, spell, level);
  player.res.sorcery = Math.max(0, (player.res.sorcery || 0) - cost);
  return cost;
}

// Called by the spell panel once a spell is aimed. Pays the costs and casts.
function commitSpell(entry, level, meta, choice) {
  const spell = entry.spell;
  if (!combatState || combatState.resolved) {
    castOutsideCombat(entry, level, meta, choice);
    return;
  }
  heroAct(async (fight) => {
    const cost = meta.quickened ? "bonus" : spell.cast === "bonus" ? "bonus" : "action";
    pay(cost);
    if (cost === "bonus") fight.eco.bonusSpell = true;
    else if (spell.level > 0) fight.eco.actionSpell = true;
    if (spell.level > 0) fight.eco.leveledSpell = true;
    if (!entry.ritual) spendSpellResource(entry, level);
    spendMetamagic(spell, level, meta);
    const metaNames = Object.keys(meta).filter((key) => METAMAGIC[key] && meta[key]).map((key) => METAMAGIC[key].name);
    appendCombatLog(`You cast ${spell.name}${level > spell.level ? ` at ${SPELL_LEVEL_NAMES[level]} level` : ""}${metaNames.length ? ` (${metaNames.join(", ")})` : ""}.`);
    fight.status = `${spell.name}!`;
    await performSpell(entry, level, meta, choice);
  });
}

async function castOutsideCombat(entry, level, meta = {}, choice = {}) {
  const spell = entry.spell;
  const reason = spellBlockedReason(entry, level, meta);
  if (reason && !entry.ritual) {
    showPrompt(reason);
    return false;
  }
  if (!entry.ritual) spendSpellResource(entry, level);
  spendMetamagic(spell, level, meta);
  if (entry.ritual) advanceWorldTime(10);
  logEvent("Magic", `You cast ${spell.name}${entry.ritual ? " as a ritual" : ""}${level > spell.level ? ` at ${SPELL_LEVEL_NAMES[level]} level` : ""}.`);
  await performSpell(entry, level, meta, { targets: [player], ...choice });
  if (typeof renderSheet === "function" && document.getElementById("sheetPanel") && !document.getElementById("sheetPanel").classList.contains("hidden")) renderSheet();
  saveGame();
  return true;
}

// ---------------------------------------------------------------- Repeatable actions while a spell lasts

function sustainActions() {
  const out = [];
  for (const record of combatState?.casts || []) {
    const sustain = typeof record.sustain === "function" ? record.sustain(record.ctx) : record.sustain;
    if (!sustain) continue;
    out.push({ record, sustain });
  }
  return out;
}

async function runSustain(record, sustain, choice) {
  heroAct(async (fight) => {
    pay(sustain.cost || "action");
    breakHiding();
    record.ctx.inCombat = true;
    await sustain.run(record.ctx, choice || {});
    await settleDyingFoes();
  });
}

// ---------------------------------------------------------------- Lasting boons on rolls

// Guidance, Resistance and the like add a die to the next check or save, then fade.
function magicRollBonus(ability, options = {}) {
  if (options.attack) return null;
  const list = player.activeSpells || [];
  const key = options.save ? "saveDice" : options.skill || !options.save ? "checkDice" : null;
  if (!key) return null;
  const entry = list.find((spell) => spell.mods?.[key]);
  if (!entry) return null;
  const [count, sides] = entry.mods[key];
  const value = rollDicePlain(count, sides);
  if (entry.mods.once) endCast(entry.castId, null);
  return { value, label: `${entry.name} ${count}d${sides}` };
}
