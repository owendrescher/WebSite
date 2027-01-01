"use strict";
// Subclasses: the engine. A subclass is a list of features, and a feature is
//   [level, name, text, fx]
// where fx plugs into the rules. Everything in fx is optional:
//   passive   armor, weapons, skills, expertise, saves (proficiencies), resist, immune, condImmune,
//             skillAdv, checkAdv, saveAdv, darkvision, speed, hp(level), ac(shield), acBonus, crit,
//             extraAttack, extraAttacks(), init(), saveBonus(key)
//   in fights mods(c), allyMods(ent), edges(e), foeEdges(e), hit (riders on your hits), arms (riders
//             you ready first), rescue (turning a miss), guard / guardAlly (reactions to a hit),
//             soak(info), survive, resave, slip(foe)
//   moments   fightStart, turnStart, turnEnd, foeStart, foeEnd, kill, hurt, struck, missed, dodged,
//             raged, surged, winded, flurried, precast, cast, tune, spellRoll, d20, rested, fightEnd
//   choices   choose: { key, label, count, options: { id: { name, text, level, fx } } }
//   uses      pools: { key: [max, "short" | "long"] }, acts: [things to do on your turn]
//   spells    spells: { level: [ids] }, atWill: [ids], daily: [ids]

const SUBCLASSES = {};
const CLASS_EXTRAS = {};
const SUBCLASS_LEVEL = { artificer: 3, barbarian: 3, bard: 3, cleric: 1, druid: 2, fighter: 3, monk: 3, paladin: 3, ranger: 3, rogue: 3, sorcerer: 1, warlock: 1, wizard: 2 };
const SUBCLASS_WORD = { artificer: "Specialism", barbarian: "Primal Path", bard: "College", cleric: "Divine Domain", druid: "Circle", fighter: "Archetype", monk: "Monastic Way", paladin: "Sacred Oath", ranger: "Conclave", rogue: "Archetype", sorcerer: "Sorcerous Origin", warlock: "Patron", wizard: "Arcane Tradition" };

function defineSubclasses(classId, list) {
  SUBCLASSES[classId] = { ...(SUBCLASSES[classId] || {}), ...list };
}

function readValue(value, ...args) {
  return typeof value === "function" ? value(...args) : value;
}

// ------------------------------------------------------------------ Shorthand for the data files

const H = {
  get lv() { return player.level; },
  get pb() { return player.proficiencyBonus; },
  get c() { return combatState; },
  get raging() { return !!combatState?.raging; },
  // Uses your reaction if you still have it.
  react() {
    const f = combatState?.heroF;
    if (!f?.reaction || !canReact(player)) return false;
    f.reaction = false;
    return true;
  },
  get fighting() { return !!combatState && !combatState.resolved; },
  mod: (key) => abilityMod(key),
  plus: (key) => Math.max(1, abilityMod(key)),
  tier: (...at) => at.filter((level) => player.level >= level).length,
  roll: (n, sides) => rollDicePlain(n, sides),
  say: (text) => (combatState ? appendCombatLog(text) : logEvent("Feature", text)),
  gap: (a, b = player) => entGapFeet(a, b),
  foes: (feet = 999) => (combatState ? aliveFoeFighters().map((f) => f.ent).filter((ent) => entGapFeet(player, ent) <= feet) : []),
  allies: (feet = 999, self = false) => (combatState ? [...(self ? [player] : []), ...allyFighters().map((f) => f.ent).filter((ent) => ent.hp > 0 && entGapFeet(player, ent) <= feet)] : self ? [player] : []),
  around: (ent, feet, side = "foes") => (combatState ? allFighterEnts().filter((other) => other !== ent && entGapFeet(ent, other) <= feet && (side === "all" || (side === "foes") === (entSide(other) === "foe"))) : []),
  nearest: (feet = 999) => H.foes(feet).sort((a, b) => entGapFeet(player, a) - entGapFeet(player, b))[0] || null,
  heal: (ent, amount, label = "Healing") => healCreature(ent, Math.max(0, Math.round(amount)), label),
  temp: (ent, amount) => { if (amount > 0) grantTempHp(ent, Math.round(amount)); },
  type: (ent) => creatureType(ent),
  big: (ent) => ["Huge", "Gargantuan"].includes(creatureSize(ent)),
  has: (id) => player.record?.subclassId === id && !!subclassOf(),
  pick: (key) => featPicks(key),
  left: (pool) => featLeft(pool),
  spend: (pool, n = 1) => featSpend(pool, n),
  give: (pool, n = 1) => featGive(pool, n),
  max: (pool) => featMax(pool),
  ask: (title, text, options) => askReaction({ title, text, options, free: true }),
  name: (ent) => (ent === player ? "you" : ent.kind || ent.name),
  hurt: (ent, amount, type, label) => hurtCreature(ent, amount, type, { label: label || "Feature" }),
  ring: (color) => { fxRing(player.x, player.y, color); combatSound?.("power"); },
  glow: (ent, color, glow = "#ffffff") => fxBurst(ent.x, ent.y - 20, [color, glow], 18, 80),
  // A status of the hero's own making; the same key refreshes rather than stacks.
  status(ent, key, o = {}) {
    const known = statusDef(key);
    if (!known) registerStatus(key, { name: o.name || key, icon: o.icon || "✦", color: o.color || "#c9b38a", text: o.text || "", mods: {} });
    return addStatus(ent, key, { castId: `feat:${key}`, source: player, ...o });
  },
  unstatus: (ent, key) => removeStatus(ent, key, { quiet: true }),
  on: (ent, key) => statusesOf(ent).some((status) => status.id === key),
  ctx: (name, ability, color, glow) => featCtx(name, ability, color, glow),
  blast: (ctx, targets, o) => featBlast(ctx, targets, o),
  // One more attack with whatever's in hand, outside the usual count.
  async strike(target, name = "Extra attack") {
    const f = target && foeFighter(target);
    if (!f || !fighterAlive(f)) return false;
    if (heroInReach(f)) await heroWeaponAttack(target, "melee", { reaction: true, name });
    else if (getEquippedItem("ranged") && !rangedBlocked() && fightersSee(combatState.heroF, f)) await heroWeaponAttack(target, "ranged", { reaction: true, name });
    else return false;
    return true;
  },
  cutThrough(c = combatState) { c.eco.disengaged = true; },
  move(feet) { if (combatState) combatState.eco.move += feet; },
  async pet(ctx, def, tile) {
    ctx.castId = `pet:${def.name}`;
    const f = await summonAlly(def, tile || freeTilesNear(entTile(player), 2)[1] || entTile(player), ctx);
    if (f) f.ent.petOf = def.name;
    return f;
  },
  petNow: (name) => allyFighters().find((f) => f.ent.petOf === name && f.ent.hp > 0) || null,
  // Once a turn / round / fight.
  once(key, span = "turn") {
    const c = combatState;
    if (!c) return false;
    c.featOnce ||= {};
    const stamp = span === "fight" ? 1 : span === "round" ? c.round : c.turnSerial || 0;
    if (c.featOnce[key] === stamp) return false;
    c.featOnce[key] = stamp;
    return true;
  },
  fresh(key, span = "turn") {
    const c = combatState;
    const stamp = span === "fight" ? 1 : span === "round" ? c?.round : c?.turnSerial || 0;
    return !!c && c.featOnce?.[key] !== stamp;
  },
};

// ------------------------------------------------------------------ Which features you have

function subclassOf(record = player, level = player.level) {
  const rec = record === player ? player.record : record;
  const def = SUBCLASSES[rec?.classId]?.[rec?.subclassId];
  return def && level >= SUBCLASS_LEVEL[rec.classId] ? def : null;
}

function subclassOwed() {
  return !!player.record && !!SUBCLASSES[player.classId] && player.level >= SUBCLASS_LEVEL[player.classId] && !SUBCLASSES[player.classId][player.record.subclassId];
}

function featureChoiceCount(choose, level = player.level) {
  return Math.min(readValue(choose.count ?? 1, level), Object.values(choose.options).filter((o) => (o.level || 0) <= level).length);
}

// What's been picked for a choice, topped up with the first options so nothing is ever left blank.
function picksFor(choose, record = player.record, level = player.level) {
  const allowed = Object.keys(choose.options).filter((id) => (choose.options[id].level || 0) <= level);
  const want = featureChoiceCount(choose, level);
  const have = (record?.picks?.[choose.key] || []).filter((id) => allowed.includes(id)).slice(0, want);
  for (const id of allowed) if (have.length < want && !have.includes(id)) have.push(id);
  return have;
}

const featCache = { key: "", list: [], fixed: null };

function featList() {
  const rec = player.record;
  if (!rec) return [];
  const key = `${player.classId}|${rec.subclassId}|${player.level}|${JSON.stringify(rec.picks || {})}|${JSON.stringify(player.feats || [])}|${player.res?.form?.id || ""}`;
  if (featCache.key === key) return featCache.list;
  const rows = [...(CLASS_EXTRAS[player.classId] || []), ...(subclassOf()?.features || []), ...(typeof featRows === "function" ? featRows() : [])].filter((row) => row[0] <= player.level);
  const list = [];
  for (const [, name, text, fx] of rows) {
    if (!fx) continue;
    list.push(Object.assign(fx, { _name: name, _text: text }));
    if (fx.choose) for (const id of picksFor(fx.choose)) {
      const option = fx.choose.options[id];
      if (option.fx) list.push(Object.assign(option.fx, { _name: option.name, _text: option.text }));
    }
  }
  const shape = typeof formFeature === "function" && formFeature();
  if (shape) list.push(shape);
  featCache.key = key;
  featCache.list = list;
  featCache.fixed = null;
  return list;
}

function featPicks(key) {
  for (const row of [...(CLASS_EXTRAS[player.classId] || []), ...(subclassOf()?.features || [])]) {
    if (row[0] <= player.level && row[3]?.choose?.key === key) return picksFor(row[3].choose);
  }
  return [];
}

// The passives, gathered once until something about you changes.
function featFixed() {
  const list = featList();
  if (featCache.fixed) return featCache.fixed;
  const out = { armor: [], weapons: [], skills: [], expertise: [], saves: [], resist: [], immune: [], condImmune: [], skillAdv: [], checkAdv: [], saveAdv: [], darkvision: null, crit: 20, extraAttack: false };
  featCache.fixed = out;
  for (const fx of list) {
    for (const key of ["armor", "weapons", "skills", "expertise", "saves", "resist", "immune", "condImmune", "skillAdv", "checkAdv", "saveAdv"]) if (fx[key]) out[key].push(...readValue(fx[key]));
    if (fx.darkvision) out.darkvision = fx.darkvision;
    if (fx.crit) out.crit = Math.min(out.crit, fx.crit);
    if (fx.extraAttack) out.extraAttack = true;
  }
  return out;
}

function featSum(key, ...args) {
  return featList().reduce((sum, fx) => (fx[key] === undefined ? sum : sum + (readValue(fx[key], ...args) || 0)), 0);
}

// Everyone with something to do at this moment, in turn. One that fails never stops the fight.
async function featMoment(key, ...args) {
  for (const fx of featList()) {
    if (typeof fx[key] !== "function") continue;
    if (combatState?.resolved && key !== "fightEnd") return;
    try {
      await fx[key](...args);
    } catch (error) {
      console.error(`${fx._name} (${key}) failed`, error);
    }
  }
}

// ------------------------------------------------------------------ Uses

const FEAT_RES = { ki: "ki", sorcery: "sorcery", rage: "rage", layOnHands: "layOnHands" };

function poolRow(pool) {
  for (const fx of featList()) if (fx.pools?.[pool]) return fx.pools[pool];
  return null;
}

function featMax(pool) {
  if (FEAT_RES[pool]) return freshResources()[FEAT_RES[pool]] || 0;
  const row = poolRow(pool);
  return row ? Math.max(0, readValue(row[0])) + (pool === "superiority" && H.has("battlemaster") && hasFeat("martial") ? 1 : 0) : 0;
}

function lowestSlot(min = 1) {
  if (classOf().slotTable === "pact") return player.res.pact > 0 ? player.res.pactLevel : 0;
  for (let level = min; level <= 9; level += 1) if (slotsLeft(level) > 0) return level;
  return 0;
}

function featLeft(pool) {
  if (!pool) return Infinity;
  if (pool === "slot") return lowestSlot() ? 1 : 0;
  if (FEAT_RES[pool]) return player.res[FEAT_RES[pool]] || 0;
  player.res.sub ||= {};
  return Math.min(featMax(pool), player.res.sub[pool] ?? featMax(pool));
}

function featSpend(pool, n = 1) {
  if (!pool) return true;
  if (featLeft(pool) < n) return false;
  if (pool === "slot") {
    const level = lowestSlot();
    if (classOf().slotTable === "pact") player.res.pact -= 1;
    else player.res.slots[level] -= 1;
    return level;
  }
  if (FEAT_RES[pool]) player.res[FEAT_RES[pool]] -= n;
  else player.res.sub[pool] = featLeft(pool) - n;
  return true;
}

function featGive(pool, n = 1) {
  if (FEAT_RES[pool]) player.res[FEAT_RES[pool]] = Math.min(featMax(pool), featLeft(pool) + n);
  else (player.res.sub ||= {})[pool] = Math.min(featMax(pool), featLeft(pool) + n);
}

{
  const baseShort = restoreOnShortRest;
  restoreOnShortRest = function restoreFeaturesShort() {
    baseShort();
    for (const fx of featList()) for (const [pool, [, rest]] of Object.entries(fx.pools || {})) if (readValue(rest) === "short" && player.res.sub) delete player.res.sub[pool];
    for (const fx of featList()) fx.rested?.("short");
  };
  const baseLong = restoreOnLongRest;
  restoreOnLongRest = function restoreFeaturesLong() {
    baseLong();
    player.res.sub = {};
    for (const fx of featList()) fx.rested?.("long");
    updateHud();
  };
}

// ------------------------------------------------------------------ Passives reach the rules

{
  const base = classOf;
  const made = { key: "", out: null };
  classOf = function classWithSubclass(record = player) {
    const cls = base(record);
    if (!player.record || (record !== player && record !== player.record)) return cls;
    const sub = subclassOf();
    const fixed = featFixed();
    if (made.key === featCache.key && made.out && made.cls === cls) return made.out;
    const out = { ...cls, armor: [...cls.armor, ...fixed.armor], weapons: [...cls.weapons, ...fixed.weapons], saves: [...cls.saves, ...fixed.saves] };
    out.features = [...cls.features, ...(sub ? sub.features : [])].sort((a, b) => a[0] - b[0]);
    if (sub?.third) Object.assign(out, { caster: sub.third, slotTable: "third" });
    // Sorcerers from before origins keep their scales until they choose.
    if (player.classId === "sorcerer" && !sub) out.mageArmor = true;
    Object.assign(made, { key: featCache.key, out, cls });
    return out;
  };

  const baseMods = activeHeroMods;
  activeHeroMods = function activeHeroModsWithFeatures() {
    const out = baseMods();
    if (!player.record) return out;
    const fixed = featFixed();
    for (const key of ["resist", "immune", "condImmune", "skillAdv", "checkAdv", "saveAdv"]) if (fixed[key].length) out[key] = [...(out[key] || []), ...fixed[key]];
    if (fixed.darkvision && out.darkvision !== "superior") out.darkvision = fixed.darkvision;
    const speed = featSum("speed");
    if (speed) out.speedBonus = (out.speedBonus || 0) + speed;
    return out;
  };

  const baseHp = maxHitPointsFor;
  maxHitPointsFor = function maxHitPointsWithFeatures(record, level, scores) {
    const sub = subclassOf(record, level);
    const extra = (sub?.features || []).reduce((sum, [at, , , fx]) => (at <= level && fx?.hp ? sum + fx.hp(level) : sum), 0);
    return baseHp(record, level, scores) + extra;
  };

  const baseRank = skillProficiencyRank;
  skillProficiencyRank = function skillRankWithFeatures(key) {
    const rank = baseRank(key);
    if (!player.record || rank === 2) return rank;
    const fixed = featFixed();
    return fixed.expertise.includes(key) ? 2 : fixed.skills.includes(key) ? 1 : rank;
  };

  const baseSave = saveModifier;
  saveModifier = function saveModifierWithFeatures(key) {
    return baseSave(key) + featSum("saveBonus", key);
  };

  const baseProficient = weaponIsProficient;
  weaponIsProficient = function weaponIsProficientWithFeatures(item) {
    return !!item?.natural || baseProficient(item);
  };

  const baseSync = syncPlayerDerived;
  syncPlayerDerived = function syncPlayerDerivedWithFeatures() {
    baseSync();
    if (!player.record) return;
    const held = getEquippedItem("shield");
    const shield = held?.type === "shield" ? held : null;
    const armor = getEquippedItem("armor");
    if (!armor) {
      const dex = numericMod(player.stats.dex);
      const usual = player.classId === "barbarian" ? 10 + dex + numericMod(player.stats.con)
        : player.classId === "monk" && !shield ? 10 + dex + numericMod(player.stats.wis)
          : classOf().mageArmor || activeHeroMods().acBase ? Math.max(13, activeHeroMods().acBase || 0) + dex : 10 + dex;
      const best = Math.max(0, ...featList().filter((fx) => fx.ac).map((fx) => fx.ac(shield) || 0));
      if (best > usual) player.ac += best - usual;
    }
    player.ac += featSum("acBonus", { armor, shield });
    if (typeof applyFormStats === "function") applyFormStats();
  };
}

// Subclasses that learn magic late: a third of a caster, from the wizard's list. And the artificer,
// whose half-casting starts at once.
{
  const baseTable = slotTableFor;
  slotTableFor = function slotTableWithThirds(record = player, level = player.level) {
    const row = record.classId === "artificer" ? FULL_SLOT_TABLE[Math.ceil(level / 2)] : subclassOf(record, level)?.third ? FULL_SLOT_TABLE[Math.ceil(level / 3)] : null;
    if (!row) return baseTable(record, level);
    const out = new Array(10).fill(0);
    row.forEach((count, index) => { out[index + 1] = count; });
    return out;
  };
  const baseCantrips = cantripsKnownFor;
  cantripsKnownFor = function cantripsWithThirds(record = player, level = player.level) {
    if (subclassOf(record, level)?.third) return level >= 10 ? 3 : 2;
    return baseCantrips(record, level);
  };
  const baseKnown = spellsKnownFor;
  const THIRD_KNOWN = [0, 0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13];
  spellsKnownFor = function knownWithThirds(record = player, level = player.level) {
    if (subclassOf(record, level)?.third) return THIRD_KNOWN[level];
    return baseKnown(record, level);
  };
  const basePrepared = preparedCountFor;
  preparedCountFor = function preparedWithArtificer(record = player, level = player.level, stats = player.stats) {
    if (record.classId === "artificer") return Math.max(1, numericMod(stats?.int ?? 10) + Math.floor(level / 2));
    return basePrepared(record, level, stats);
  };
  const baseList = classSpellList;
  classSpellList = function classSpellListWithSubclasses(classId, maxLevel = 9, minLevel = 0) {
    const list = baseList(classId === "fighter" || classId === "rogue" ? "wizard" : classId, maxLevel, minLevel);
    // Divine Soul learns from the cleric's list as well.
    if (classId === "sorcerer" && player.record?.subclassId === "divinesoul") for (const spell of baseList("cleric", maxLevel, minLevel)) if (!list.includes(spell)) list.push(spell);
    return list;
  };
}

// Spells a subclass brings, always ready; and the few it lets you cast for something other than a slot.
function subclassSpellIds(level = player.level) {
  const out = [];
  const add = (table) => {
    for (const [at, ids] of Object.entries(table || {})) if (Number(at) <= level) out.push(...ids);
  };
  add(readValue(subclassOf()?.spells));
  for (const fx of featList()) add(readValue(fx.spells));
  return [...new Set(out)].filter((id) => SPELLS[id]);
}

{
  const base = castableSpells;
  castableSpells = function castableWithSubclass() {
    const entries = base();
    if (!player.record) return entries;
    const sub = subclassOf();
    const ability = classOf().caster || sub?.ability || CLASSES[player.classId].primary;
    const have = new Set(entries.map((entry) => `${entry.spell.id}:${entry.use}`));
    const add = (id, info) => {
      const spell = SPELLS[id];
      const key = `${id}:${info.use}`;
      if (!spell || have.has(key)) return;
      have.add(key);
      entries.push({ spell, ability, source: sub?.name || classOf().name, ...info });
    };
    if (classOf().caster) for (const id of subclassSpellIds()) if (SPELLS[id].level === 0 || SPELLS[id].level <= maxSpellLevelFor()) add(id, { use: SPELLS[id].level === 0 ? "atWill" : "slot" });
    for (const fx of featList()) {
      for (const id of readValue(fx.atWill) || []) add(id, { use: "atWill", ability: fx.ability || ability });
      for (const id of readValue(fx.daily) || []) add(id, { use: "daily", ability: fx.ability || ability });
      for (const [id, cost, castLevel] of readValue(fx.costed) || []) add(id, { use: "costed", pool: fx.costedPool || "ki", cost, castLevel, ability: fx.ability || ability });
    }
    return entries;
  };
  const baseLevels = castLevelsFor;
  castLevelsFor = function castLevelsWithSubclass(entry) {
    const at = entry.castLevel || entry.spell.level;
    if (entry.use === "daily") return player.res.sub?.[`cast:${entry.spell.id}`] ? [] : [at];
    if (entry.use === "costed") return featLeft(entry.pool) >= entry.cost ? [at] : [];
    return baseLevels(entry);
  };
  const baseSpend = spendSpellResource;
  spendSpellResource = function spendWithSubclass(entry, level) {
    if (entry.use === "daily") {
      (player.res.sub ||= {})[`cast:${entry.spell.id}`] = 1;
      return true;
    }
    if (entry.use === "costed") return featSpend(entry.pool, entry.cost);
    return baseSpend(entry, level);
  };
}

// ------------------------------------------------------------------ What a feature does

function featCtx(name, ability, color = "#ffd479", glow = "#ffffff") {
  const key = ability || classOf().caster || subclassOf()?.ability || CLASSES[player.classId].primary;
  const ctx = makeSpellContext({ spell: { id: "feat", name, level: 0, fx: { color, glow }, classes: [] }, ability: key }, 0);
  ctx.fresh = true;
  return ctx;
}

// Everyone caught saves (or doesn't), and takes what follows.
async function featBlast(ctx, targets, o = {}) {
  const total = o.dice ? await spellRoll(ctx, o.dice, { type: o.type, flat: o.flat || 0 }) : o.flat || 0;
  const told = [];
  for (const target of targets) {
    if (!target || !ctx.alive(target)) continue;
    const saved = o.save ? ctx.save(target, o.save, { tags: o.tags }) : false;
    if (o.save) await ctx.wait(targets.length > 1 ? 0.2 : 0.4);
    let dealt = 0;
    if (total) {
      spellFxImpact(target, ctx.fx);
      const amount = saved ? (o.half === false ? 0 : Math.floor(total / 2)) : total;
      if (amount) dealt = await ctx.hurt(target, amount, o.type, { quiet: targets.length > 1 });
    }
    told.push(`${H.name(target)}${total ? ` ${dealt}` : ""}${o.save ? (saved ? " (saved)" : " (failed)") : ""}`);
    if (saved || !ctx.alive(target)) continue;
    if (o.cond) addStatus(target, o.cond, { source: player, castId: `feat:${ctx.spell.name}`, rounds: o.rounds ?? 1, tick: o.tick, save: o.repeat ? { ability: o.save, dc: ctx.dc, when: o.repeat } : null, data: o.data || null });
    if (o.push) await pushCreature(target, o.push, entTile(player));
    if (o.pull) await pushCreature(target, o.pull, entTile(player), { pull: true });
    if (o.after) await o.after(target, dealt);
  }
  if (told.length) ctx.log(`${ctx.spell.name}: ${told.join(", ")}.`);
  await settleDyingFoes();
  return told.length;
}

// Extra dice, by the damage roll's own rules: doubled on a critical, typed for resistances.
function addRiderDice(blow, rider) {
  const mult = blow.crit ? 2 : 1;
  const type = readValue(rider.type, blow);
  const color = type && DAMAGE_COLORS[type] ? shade(DAMAGE_COLORS[type], -0.4) : "#6a4a7a";
  const dice = readValue(rider.dice, blow);
  const label = rider.name || rider._name || "Feature";
  if (dice && dice[0] > 0) blow.spec.groups.push({ count: rider.raw ? dice[0] : dice[0] * mult, sides: dice[1], label, color, type });
  const flat = readValue(rider.flat, blow);
  if (flat) blow.spec.flat.push({ value: flat, label });
}

const riderReady = (rider, blow) => (!rider.if || rider.if(blow)) && (!rider.once || H.fresh(`rider:${rider.name || rider._name}`, rider.once)) && featLeft(rider.pool) >= (rider.cost || 1);

function useRider(rider, blow) {
  if (rider.once) H.once(`rider:${rider.name || rider._name}`, rider.once);
  if (rider.pool) featSpend(rider.pool, rider.cost || 1);
  addRiderDice(blow, rider);
  if (rider.after) (blow.afters ||= []).push(rider);
}

function allRiders(key) {
  const out = [];
  for (const fx of featList()) {
    const list = readValue(fx[key]);
    for (const rider of Array.isArray(list) ? list : list ? [list] : []) {
      rider._name = fx._name;
      out.push(rider);
    }
  }
  return out;
}

async function featAttackRolled(blow) {
  const { result } = blow;
  if (combatState) combatState.lastTarget = blow.target;
  if (result.success || result.dc === undefined) return;
  for (const way of allRiders("rescue")) {
    if (result.success) return;
    if (way.if && !way.if(blow)) continue;
    if (way.once && !H.fresh(`rescue:${way.name}`, way.once)) continue;
    if (featLeft(way.pool) < (way.cost || 1)) continue;
    const short = result.dc - result.total;
    if (!way.force && !way.reroll && (result.fumble || short > readValue(way.best))) continue;
    if (!way.auto) {
      const yes = await askReaction({ title: way.name, text: `${blow.label} misses by ${Math.max(1, short)}. ${way.text}`, options: [{ value: 1, label: way.verb || "Use it" }], free: true });
      if (!yes) continue;
    }
    featSpend(way.pool, way.cost || 1);
    if (way.once) H.once(`rescue:${way.name}`, way.once);
    if (way.force) result.success = true;
    else if (way.reroll) {
      const roll = rollOneD20();
      result.total += roll - result.roll;
      result.roll = roll;
      result.crit = roll >= critFrom(blow.target);
      result.success = result.crit || (roll !== 1 && result.total >= result.dc);
    } else {
      const add = way.bonus();
      result.total += add;
      result.success = result.total >= result.dc;
      way.spent?.(add);
    }
    appendCombatLog(`${way.name}: ${result.total} against AC ${result.dc}, ${result.success ? "a hit after all" : "still a miss"}.`);
    fxFloat(way.name, "#ffd36b", player.x, player.y - 66, 15);
  }
}

async function featHitChoices(blow) {
  for (const rider of allRiders("hit")) {
    if (!riderReady(rider, blow)) continue;
    if (rider.ask) {
      const yes = await askReaction({ title: rider.name || rider._name, text: readValue(rider.ask, blow), options: readValue(rider.options, blow) || [{ value: 1, label: "Use it" }], free: true });
      if (!yes) continue;
      blow.choice = yes;
    }
    useRider(rider, blow);
  }
  const armed = combatState.armed;
  if (armed) {
    const rider = allRiders("arms").find((entry) => entry.name === armed);
    if (!rider) combatState.armed = null;
    else if (riderReady(rider, blow)) {
      combatState.armed = null;
      fxFloat(rider.name, "#ffd36b", player.x, player.y - 66, 15);
      useRider(rider, blow);
    }
  }
}

async function featAfterHit(blow, dealt) {
  const { target } = blow;
  if (combatState) combatState.lastHit = target;
  for (const rider of blow.afters || []) {
    if (!combatState || combatState.resolved) return;
    try {
      await rider.after(featCtx(rider.name || rider._name, rider.ability, rider.color), target, blow, dealt);
    } catch (error) {
      console.error(`${rider.name || rider._name} failed`, error);
    }
  }
  await featMoment("struck", blow, dealt);
}

async function featMissed(blow) {
  await featMoment("missed", blow);
}

// Reactions when a foe's attack is about to land on you or a friend.
async function featDefend(f, targetF, info) {
  const i = { ...info, f, foe: f.ent, victim: targetF.ent, onHero: !!targetF.hero, cut: 0, why: "" };
  if (!i.hit) {
    if (i.onHero) await featMoment("dodged", i);
    return i;
  }
  const ways = allRiders(i.onHero ? "guard" : "guardAlly").filter((way) => (!way.if || way.if(i)) && featLeft(way.pool) >= (way.cost || 1)
    && (!way.once || H.fresh(`guard:${way.name}`, way.once)) && (way.free || (combatState.heroF.reaction && canReact(player))));
  let chosen = ways.find((way) => way.auto);
  const asks = ways.filter((way) => !way.auto);
  if (asks.length) {
    const pick = await askReaction({
      title: asks.length === 1 ? asks[0].name : `${i.foe.kind} is about to hit ${H.name(i.victim)}`,
      text: `${asks.length > 1 ? "" : `${i.foe.kind}'s attack will hit ${H.name(i.victim)}. `}${asks.map((way) => (asks.length > 1 ? `${way.name}: ${way.text}` : way.text)).join(" ")}`,
      options: asks.map((way, index) => ({ value: index + 1, label: asks.length > 1 ? way.name : "Use it" })),
    });
    if (pick) chosen = asks[pick - 1];
  }
  if (!chosen) return i;
  featSpend(chosen.pool, chosen.cost || 1);
  if (chosen.once) H.once(`guard:${chosen.name}`, chosen.once);
  if (!chosen.free) combatState.heroF.reaction = false;
  fxFloat(chosen.name, "#b7d9f2", player.x, player.y - 66, 15);
  await chosen.run(i);
  i.why ||= chosen.name;
  if (i.reroll) {
    const again = 1 + Math.floor(Math.random() * 20);
    if (again < i.roll) {
      i.hit = again !== 1 && again + i.attackBonus >= i.ac;
      i.crit = false;
    }
    appendCombatLog(`${chosen.name}: ${i.foe.kind} rolls again with disadvantage and ${i.hit ? "still hits" : "misses"}.`);
  } else if (!i.hit) appendCombatLog(`${chosen.name}: ${i.foe.kind}'s attack comes to nothing.`);
  return i;
}

function critFrom(target) {
  return Math.min(featFixed().crit, ...featList().filter((fx) => fx.critOn).map((fx) => fx.critOn(target) || 20));
}

// ------------------------------------------------------------------ Hooks into the rules

{
  const baseMods = statusMods;
  const LISTS = ["saveAdv", "saveDis", "autoFail", "resist", "immune", "vulnerable", "attackAdv", "attackDis", "attackedAdv", "attackedDis", "meleeAttackedAdv", "rangedAttackedDis", "condImmune"];
  const merge = (out, mods) => {
    for (const [key, value] of Object.entries(mods || {})) {
      if (value === undefined || value === null || value === false) continue;
      if (LISTS.includes(key)) out[key].push(...[].concat(value));
      else if (key === "saveDice" || key === "attackDice" || key === "hitBonus") out[key].push(value);
      else if (typeof value === "number") out[key] = (out[key] || 0) + value;
      else out[key] ||= value;
    }
  };
  let inside = false;
  statusMods = function statusModsWithFeatures(ent) {
    const out = baseMods(ent);
    if (inside || !combatState || !ent) return out;
    const mine = ent === player;
    if (!mine && !ent.summon && !ent.companion) return out;
    inside = true;
    try {
      for (const fx of featList()) merge(out, mine ? fx.mods?.(combatState) : fx.allyMods?.(ent));
    } finally {
      inside = false;
    }
    return out;
  };

  const baseEdges = heroAttackEdges;
  heroAttackEdges = function heroAttackEdgesWithFeatures(target, style, weapon) {
    const edges = baseEdges(target, style, weapon);
    const e = { target, style, weapon, adv: edges.adv, dis: edges.dis, squares: fighterGap(combatState.heroF, foeFighter(target)) };
    for (const fx of featList()) fx.edges?.(e);
    return { adv: [...new Set(e.adv)], dis: [...new Set(e.dis)] };
  };
  const baseStatusEdges = statusAttackEdges;
  statusAttackEdges = function statusAttackEdgesWithFeatures(attacker, target, squares, ranged) {
    const edges = baseStatusEdges(attacker, target, squares, ranged);
    if (attacker !== player) for (const fx of featList()) fx.foeEdges?.({ attacker, target, squares, ranged, adv: edges.adv, dis: edges.dis });
    return edges;
  };

  // Flat bonuses to hit: the real roll and the odds you're shown.
  const baseStatusBonus = heroAttackBonusFromStatuses;
  heroAttackBonusFromStatuses = function attackBonusWithFeatures(kind) {
    const out = baseStatusBonus(kind);
    if (gearAttack) out.bonus += featSum("attackBonus", gearAttack);
    return out;
  };
  const basePreview = weaponAttackBonus;
  weaponAttackBonus = function weaponAttackBonusWithFeatures(weapon, style) {
    return basePreview(weapon, style) + featSum("attackBonus", { weapon, style });
  };

  // Sneak Attack also works when a friend is beside the target, as the rules say.
  const baseSpec = weaponDamageSpec;
  weaponDamageSpec = function weaponDamageSpecWithFeatures(weapon, ability, style, target, crit, hadAdv) {
    let edge = hadAdv;
    if (!edge && player.classId === "rogue") {
      const e = heroAttackEdges(target, style, weapon);
      edge = !e.dis.length && (allyFighters().some((f) => fighterAlive(f) && fighterGap(f, foeFighter(target)) <= 1) || featList().some((fx) => fx.sneakOn?.(target, style)));
    }
    return baseSpec(weapon, ability, style, target, crit, edge);
  };

  const baseExtra = extraAttackCount;
  extraAttackCount = function extraAttackCountWithFeatures() {
    let count = baseExtra();
    if (!count && featFixed().extraAttack) count = 1;
    return count + featSum("extraAttacks");
  };

  const baseD20 = rollD20;
  rollD20 = function rollD20WithFeatures(ability, dc, label = "Check", options = {}) {
    if (!player.record) return baseD20(ability, dc, label, options);
    const o = { ...options };
    const more = { bonus: 0, adv: [], dis: [], min: 0, ability, label, options };
    if (label === "Initiative") more.bonus += featSum("init");
    for (const fx of featList()) fx.d20?.(more);
    if (more.bonus) o.bonus = (o.bonus || 0) + more.bonus;
    if (more.adv.length) o.adv = [o.adv === true ? "advantage" : o.adv, ...more.adv].filter(Boolean).join(", ");
    if (more.dis.length) o.dis = [o.dis === true ? "disadvantage" : o.dis, ...more.dis].filter(Boolean).join(", ");
    const result = baseD20(ability, dc, label, o);
    if (more.min && result.roll < more.min) {
      result.total += more.min - result.roll;
      result.roll = more.min;
      if (dc !== undefined && dc !== null) result.success = result.total >= dc;
    }
    if (o.attack && !result.crit && result.roll >= critFrom(combatState?.lastTarget)) result.crit = result.success = true;
    for (const fx of featList()) fx.d20After?.(result, options, ability);
    return result;
  };

  // A die decided beforehand (Portent and its like).
  const baseDie = rollOneD20;
  rollOneD20 = function rollOneD20Fated() {
    if (player.fatedDie) {
      const value = player.fatedDie;
      player.fatedDie = 0;
      return value;
    }
    return baseDie();
  };

  const baseHeroSave = heroSavingThrow;
  heroSavingThrow = function heroSavingThrowWithFeatures(ability, dc, label, options = {}) {
    const result = baseHeroSave(ability, dc, label, options);
    if (result.success) return result;
    for (const way of allRiders("resave")) {
      if (way.if && !way.if(ability, options)) continue;
      const add = readValue(way.add) || 0;
      if (add && result.total + add < dc) continue;
      if (featLeft(way.pool) < (way.cost || 1) || (way.once && !H.once(`resave:${way.name}`, way.once))) continue;
      featSpend(way.pool, way.cost || 1);
      const again = add ? { ...result, total: result.total + add, success: result.total + add >= dc } : way.pass ? { success: true, total: dc } : baseHeroSave(ability, dc, `${way.name}: ${label}`, { ...options, ...(way.options || {}) });
      H.say(`${way.name}: you ${again.success ? "shake it off" : "still fail"}.`);
      if (again.success) return again;
    }
    return result;
  };

  // What hinders a foe's next save: { die: [n, sides], dis, roll }.
  const baseFoeSave = foeSavingThrow;
  foeSavingThrow = function foeSavingThrowWithFeatures(ent, ability, dc, label, options = {}) {
    const tilt = ent?.saveTilt;
    if (tilt) ent.saveTilt = null;
    const curse = featList().some((fx) => fx.foeSaveDis?.(ent, ability, label));
    let out = baseFoeSave(ent, ability, dc, label, { ...options, dis: options.dis || tilt?.dis || curse });
    if (tilt && !out.immune && (tilt.die || tilt.roll)) {
      const change = tilt.roll ? tilt.roll - out.roll : -rollDicePlain(tilt.die[0], tilt.die[1]);
      const total = out.total + change;
      out = { ...out, total, saved: total >= dc };
      H.say(`${tilt.why}: ${H.name(ent)}'s save becomes ${total}, ${out.saved ? "still enough" : "not enough"}.`);
    }
    if (ent) ent.lastSaved = out.saved;
    return out;
  };

  const cutDamage = (raw, type, info) => {
    let damage = raw;
    for (const fx of featList()) {
      if (damage <= 0 || !fx.soak) continue;
      const cut = Math.min(damage, fx.soak({ damage, type, ...info }) || 0);
      if (cut > 0) {
        damage -= cut;
        if (combatState) fxFloat(`${fx._name} -${cut}`, "#b7d9f2", player.x, player.y - 80, 13);
      }
    }
    return damage;
  };
  const baseTakes = heroTakesHit;
  heroTakesHit = function heroTakesHitWithFeatures(damage, type) {
    const left = cutDamage(damage, type, { blow: true });
    if (left <= 0) return { damage: 0, note: " (turned aside)" };
    return baseTakes(left, type);
  };
  const baseSpellHurt = heroTakesSpellDamage;
  heroTakesSpellDamage = async function heroTakesSpellDamageWithFeatures(amount, type, label, options) {
    const left = cutDamage(amount, type, { blow: false });
    return left > 0 ? baseSpellHurt(left, type, label, options) : 0;
  };

  const baseFalls = heroFalls;
  heroFalls = async function heroFallsUnless() {
    if (combatState && !combatState.resolved && !combatState.dying) {
      for (const way of allRiders("survive")) {
        if ((way.if && !way.if()) || featLeft(way.pool) < (way.cost || 1)) continue;
        featSpend(way.pool, way.cost || 1);
        player.hp = clamp(Math.round(way.hp()), 1, player.maxHp);
        fxPillar(player.x, player.y, { color: way.color || "#ffe9a8", glow: "#ffffff" }, { width: 26, height: 150, life: 0.7 });
        fxFloat(way.name, "#ffe9a8", player.x, player.y - 70, 20);
        appendCombatLog(`${way.name}: you should have fallen, but you're still up with ${player.hp} HP.`);
        updateHud();
        updateCombatPanel();
        await way.run?.();
        return;
      }
    }
    await baseFalls();
  };

  const baseAfter = afterHeroDamaged;
  afterHeroDamaged = async function afterHeroDamagedWithFeatures(damage, sourceF, info = {}) {
    await baseAfter(damage, sourceF, info);
    if (combatState && player.hp > 0) await featMoment("hurt", damage, sourceF && fighterAlive(sourceF) ? sourceF : null, info);
  };

  const baseFoeFalls = foeFalls;
  foeFalls = async function foeFallsWithFeatures(foe) {
    if (!combatState || foe.falling) return baseFoeFalls(foe);
    const mine = combatState.turn === "player";
    await baseFoeFalls(foe);
    if (combatState && !foe.killNoted) {
      foe.killNoted = true;
      await featMoment("kill", foe, mine);
    }
    return undefined;
  };

  const baseStart = creatureTurnStart;
  creatureTurnStart = async function creatureTurnStartWithFeatures(fighter) {
    const c = combatState;
    // Counts every turn anyone takes: it's what "once a turn" is measured by.
    c.turnSerial = (c.turnSerial || 0) + 1;
    if (!c.featBegun) {
      c.featBegun = true;
      await featMoment("fightStart", c);
    }
    const ok = await baseStart(fighter);
    if (!ok || !combatState) return ok;
    if (fighter.hero) {
      c.heroTurns = (c.heroTurns || 0) + 1;
      await featMoment("turnStart", c);
    } else if (!fighter.ally) await featMoment("foeStart", fighter);
    await settleDyingFoes();
    return fighterAlive(fighter) && fightLive(c) && (fighter.hero || aliveFoes().length > 0);
  };
  const baseEnd = creatureTurnEnd;
  creatureTurnEnd = async function creatureTurnEndWithFeatures(fighter) {
    if (combatState && fighterAlive(fighter)) {
      if (fighter.hero) await featMoment("turnEnd", combatState);
      else if (!fighter.ally) await featMoment("foeEnd", fighter);
      await settleDyingFoes();
    }
    return baseEnd(fighter);
  };

  const baseRun = runCombatAbility;
  runCombatAbility = async function runCombatAbilityWithFeatures(ability, choice) {
    await baseRun(ability, choice);
    if (!combatState || combatState.resolved) return;
    const moment = { rage: "raged", action_surge: "surged", second_wind: "winded", flurry: "flurried", martial_arts: "bonusStrike" }[ability.id];
    if (moment) await featMoment(moment, moment === "raged" ? combatState : choice?.foe);
  };

  const baseFinish = finishCombat;
  finishCombat = function finishCombatWithFeatures(fight) {
    for (const fx of featList()) fx.fightEnd?.(fight);
    player.untargetable = false;
    baseFinish(fight);
  };

  const baseReach = heroReach;
  heroReach = function heroReachWithFeatures() {
    return baseReach() + featSum("reach");
  };
  const baseLoss = resolveCombatLoss;
  resolveCombatLoss = function resolveCombatLossWithFeatures(fight) {
    baseLoss(fight);
    for (const fx of featList()) fx.afterLoss?.();
    updateHud();
  };

  const baseChoose = foeChooseTarget;
  foeChooseTarget = function foeChooseTargetTaunted(f) {
    const pull = statusesOf(f.ent).find((status) => status.data?.taunt);
    if (pull) {
      const to = fighterOf(pull.data.taunt);
      if (to && fighterAlive(to)) return to;
    }
    return baseChoose(f);
  };

  const baseThreats = opportunityThreats;
  opportunityThreats = function opportunityThreatsWithFeatures(mover, from, to) {
    const list = baseThreats(mover, from, to);
    return mover.hero ? list.filter((f) => !featList().some((fx) => fx.slip?.(f.ent))) : list;
  };
}

// Spells: a moment before, a hand on the numbers, and a moment after.
let castNow = null;
{
  const baseCtx = makeSpellContext;
  makeSpellContext = function makeSpellContextTuned(entry, level, meta = {}, choice = {}) {
    const ctx = baseCtx(entry, level, meta, choice);
    if (castNow && !castNow.ctx && entry.spell === castNow.spell) {
      castNow.ctx = ctx;
      for (const fx of featList()) fx.tune?.(ctx);
    }
    return ctx;
  };
  const basePerform = performSpell;
  performSpell = async function performSpellWithFeatures(entry, level, meta = {}, choice = {}) {
    await featMoment("precast", entry, level, meta, choice);
    const outer = castNow;
    castNow = { spell: entry.spell, ctx: null };
    let ctx;
    try {
      ctx = await basePerform(entry, level, meta, choice);
    } finally {
      castNow = outer;
    }
    await featMoment("cast", ctx, entry);
    return ctx;
  };
  const baseRoll = spellRoll;
  spellRoll = async function spellRollWithFeatures(ctx, dice, options = {}) {
    if (ctx.spell.id === "feat") return baseRoll(ctx, dice, options);
    const o = { ...options, flat: options.flat || 0 };
    for (const fx of featList()) fx.spellRoll?.(ctx, dice, o);
    if (!o.flat) delete o.flat;
    if (!o.max) return baseRoll(ctx, dice, o);
    const total = dice[0] * dice[1] * (o.crit ? 2 : 1) + (o.flat || 0);
    ctx.log(`${o.maxWhy || "At full strength"}: every die shows its highest, ${total}.`);
    return total;
  };
  const baseHurt = hurtCreature;
  hurtCreature = async function hurtCreatureSparing(ent, amount, type, options = {}) {
    if (castNow?.ctx?.spare && entSide(ent) === "hero" && options.label === castNow.spell.name) {
      fxFloat("Spared", "#ffd36b", ent.x, ent.y - 60, 13);
      return 0;
    }
    return baseHurt(ent, amount, type, options);
  };
}

// ------------------------------------------------------------------ Things to do on your turn

function actReason(act) {
  const c = combatState;
  if (featLeft(act.pool) < (act.n || 1)) return act.pool === "slot" ? "No spell slots left." : act.pool === "ki" ? "Not enough ki." : act.pool === "sorcery" ? "Not enough sorcery points." : "Nothing left until you rest.";
  if (c) {
    const cost = act.cost || "action";
    if (cost === "attack" ? !canAttack() : !canPay(cost)) return cost === "attack" ? "No attacks left this turn." : `No ${costLabel(cost).toLowerCase()} left.`;
    if (act.afterAttack && !c.eco.attackedThisTurn) return "Take the Attack action first.";
    if (act.once && !H.fresh(`act:${act.id}`, act.once)) return act.once === "fight" ? "Once a fight." : "Once a turn.";
  }
  return act.if?.() || "";
}

function payAct(act) {
  if (act.pool) act.paid = featSpend(act.pool, act.n || 1);
  if (act.once) H.once(`act:${act.id}`, act.once);
}

function startAct(act) {
  const c = combatState;
  const cost = act.cost || "action";
  const ctx = () => featCtx(act.label, act.ability, act.color, act.glow);
  if (!act.target || act.target === "self") {
    heroAct(async () => {
      if (actReason(act)) return;
      if (cost === "attack") spendAttack();
      else pay(cost);
      payAct(act);
      await act.run(ctx(), {});
    });
    return;
  }
  if (act.target === "burst") {
    const targets = H.around(player, act.radius || 10, act.affects === "all" ? "all" : act.affects === "ally" ? "allies" : "foes");
    if (!targets.length) {
      c.status = `${act.label}: no one within ${act.radius || 10} ft.`;
      updateCombatPanel();
      return;
    }
    heroAct(async () => {
      if (actReason(act)) return;
      pay(cost);
      payAct(act);
      fxShockwave(player.x, player.y, act.color || "#ffd479", ((act.radius || 10) / GRID_FEET) * TILE);
      await act.run(ctx(), { targets });
    });
    return;
  }
  const sustain = {
    label: act.label, target: act.target, range: readValue(act.range) ?? 60, affects: act.affects || (act.target === "creature" || act.target === "creatures" ? "foe" : undefined), area: readValue(act.area), selective: act.selective, count: readValue(act.count) || 1,
    cost: cost === "attack" ? "free" : cost,
    run: async (_, choice) => {
      if (cost === "attack") spendAttack();
      payAct(act);
      await act.run(ctx(), choice);
    },
  };
  beginSustain({ ctx: ctx(), name: act.label, castId: act.id }, sustain);
}

function featActions() {
  const list = [];
  for (const fx of featList()) for (const act of readValue(fx.acts) || []) {
    if (act.show && !act.show()) continue;
    act.id ||= `feat:${fx._name}:${act.label}`;
    list.push({
      id: act.id, icon: act.icon || "✦", label: readValue(act.label), cost: act.cost || "action", kind: "class feat",
      detail: act.text || fx._text, count: act.pool && act.pool !== "slot" ? featLeft(act.pool) : null, blocked: actReason(act), run: () => startAct(act),
    });
  }
  const arms = allRiders("arms");
  if (arms.length) {
    const armed = combatState.armed;
    const pool = arms.find((rider) => rider.pool)?.pool;
    const able = arms.filter((rider) => featLeft(rider.pool) >= (rider.cost || 1));
    const word = subclassOf()?.armWord || "Technique";
    list.push({
      id: "feat:arm", icon: "✸", label: armed ? `Ready: ${armed}` : word, cost: "free", kind: "class feat", count: pool ? featLeft(pool) : null,
      detail: armed ? "Your next hit carries it. Press to change your mind." : `Ready something to go with your next hit: ${arms.map((rider) => rider.name).join(", ")}.`,
      blocked: !able.length ? "Nothing left until you rest." : "",
      run: async () => {
        const c = combatState;
        if (armed) c.armed = null;
        else {
          const at = able.length === 1 ? 1 : await H.ask(word, able.map((rider) => `${rider.name}: ${rider.text}`).join(" "), able.map((rider, index) => ({ value: index + 1, label: rider.name })));
          if (at && combatState === c) {
            c.armed = able[at - 1].name;
            c.status = `${c.armed}: ${able[at - 1].text}`;
          }
        }
        if (combatState) updateCombatPanel();
      },
    });
  }
  return list;
}

{
  const base = heroActionList;
  heroActionList = function heroActionListWithFeatures() {
    const list = base();
    const at = list.findIndex((entry) => entry.id === "dash");
    list.splice(at < 0 ? list.length : at, 0, ...featActions());
    return list;
  };
}

// ------------------------------------------------------------------ Natural weapons and forms

// Claws, soul blades and the like take the place of what's in your hand while they last.
function naturalWeapon() {
  if (typeof formWeapon === "function") {
    const own = formWeapon();
    if (own) return own;
  }
  if (!combatState) return null;
  for (const fx of featList()) {
    const made = fx.weaponNow?.();
    if (made) return { type: "weapon", slot: "weapon", category: "natural", natural: true, weight: 0, value: 0, rarity: "common", style: "melee", uid: "natural", ...made };
  }
  return null;
}

{
  const base = getEquippedItem;
  getEquippedItem = function getEquippedItemOrClaws(slot) {
    if (slot === "weapon" && player.record) {
      const own = naturalWeapon();
      if (own) return own;
    }
    return base(slot);
  };
  const baseActive = itemActive;
  itemActive = (item) => !!item?.natural || baseActive(item);
}
