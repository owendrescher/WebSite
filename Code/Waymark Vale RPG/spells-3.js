"use strict";
// 3rd-level spells (2014 Player's Handbook). Descriptions are written fresh for this game.

// ---------------------------------------------------------------- Statuses

registerStatus("beacon_of_hope", { name: "Beacon of Hope", icon: "☀", color: "#ffe9a8", text: "Advantage on Wisdom saves; healing spells restore the most they can.", mods: { saveAdv: ["wis"], maxHeal: true } });
registerStatus("bestow_curse", { name: "Cursed", icon: "✠", color: "#a05ac8", text: "Under a curse.", mods: {} });
registerStatus("bestow_curse_torpor", { name: "Torpor", icon: "✠", color: "#a05ac8", text: "The curse steals its action this turn.", mods: { noActions: true }, tick: "end" });
registerStatus("blinding_smite", { name: "Blinding Smite", icon: "◉", color: "#fff7c0", text: "Your next weapon hit deals 3d8 radiant and may blind." });
registerStatus("blink_ethereal", {
  name: "Ethereal", icon: "◌", color: "#b08cff", text: "Slipped into the Ethereal Plane: nothing on this plane can touch you.",
  mods: { immune: "all" }, tick: "start",
  onEnd: (ent) => {
    ent.untargetable = false;
    if (typeof actorFx === "function" && combatState) actorFx(ent).alpha = 1;
  },
});
registerStatus("crusaders_mantle", { name: "Crusader's Mantle", icon: "✚", color: "#ffd36b", text: "Weapon hits deal an extra 1d4 radiant." });
registerStatus("elemental_weapon", {
  name: "Elemental Weapon", icon: "⚔", color: "#ff9a3c", text: "Your weapon is magical and strikes with elemental force.",
  onEnd: () => {
    if (combatState) combatState.magicWeapon = false;
  },
});
registerStatus("fear_fleeing", { name: "Fleeing", icon: "!", color: "#b07ad8", text: "Spends its turn running from what it fears.", mods: { noActions: true }, tick: "end" });
registerStatus("fly", {
  name: "Flying", icon: "❦", color: "#d8e8f0", text: "Flies at 60 ft, passing over other creatures.",
  onEnd: (ent) => {
    ent.flies = false;
  },
});
registerStatus("gaseous_form", {
  name: "Gaseous Form", icon: "☁", color: "#b8c0c8", text: "A drifting mist: resists nonmagical weapons, advantage on STR, DEX and CON saves, flies at 10 ft, can't attack or cast.",
  onEnd: (ent) => {
    ent.flies = false;
    if (ent.s3NoAttack !== undefined) {
      ent.noAttack = ent.s3NoAttack;
      delete ent.s3NoAttack;
    }
  },
});
registerStatus("haste", {
  name: "Haste", icon: "»", color: "#ffe066", text: "+2 AC, double speed, advantage on DEX saves, and an extra action each turn.",
  mods: { acBonus: 2, speedMult: 2, saveAdv: ["dex"], hasteAction: true },
  onEnd: (ent) => {
    if (!combatState || combatState.resolved) return;
    if (ent === player ? player.hp <= 0 : ent.hp <= 0) return;
    const ownTurn = ent === player ? combatState.turn === "player" : combatState.actor === ent;
    addStatus(ent, "haste_lethargy", { source: player, rounds: ownTurn ? 2 : 1 });
    if (typeof appendCombatLog === "function") appendCombatLog(`A wave of lethargy follows the Haste: ${ent === player ? "you" : entName(ent)} can't move or act until after the next turn.`);
  },
});
registerStatus("haste_lethargy", { name: "Lethargy", icon: "⌛", color: "#8a8a6a", text: "Can't move or take actions.", mods: { noActions: true, speedZero: true }, tick: "end" });
registerStatus("hypnotic_pattern", { name: "Entranced", icon: "✺", color: "#ff9ad5", text: "Charmed by the pattern: incapacitated and speed 0. Damage snaps it out.", mods: { noActions: true, noReactions: true, speedZero: true } });
registerStatus("lightning_arrow", { name: "Lightning Arrow", icon: "➶", color: "#9ad8ff", text: "Your next weapon hit becomes a thunderbolt." });
registerStatus("magic_circle", { name: "Warded Out", icon: "◎", color: "#e8d8a0", text: "A magic circle hems it in: disadvantage on its attacks.", mods: { attackDis: "magic circle" } });
registerStatus("protection_from_energy", { name: "Protection from Energy", icon: "⛨", color: "#7cc8ff", text: "Resistance to one type of energy.", mods: {} });
registerStatus("slow", { name: "Slowed", icon: "⌛", color: "#8ab0c8", text: "Half speed, −2 AC, no reactions, and only an action or a bonus action each turn.", mods: { speedMult: 0.5, acBonus: -2, noReactions: true, oneAction: true } });
registerStatus("spirit_guardians_slowed", { name: "Hindered", icon: "✧", color: "#ffe9a8", text: "Spirits drag at it: half speed.", mods: { speedMult: 0.5 }, tick: "end" });
registerStatus("stinking_cloud", { name: "Retching", icon: "☁", color: "#b8c050", text: "Too sick to act this turn.", mods: { noActions: true }, tick: "end" });

// ---------------------------------------------------------------- Helpers (s3_)

const S3_ENERGY = {
  acid: { color: "#9fe04a", glow: "#e8ffb0", impact: "acid", area: "acid" },
  cold: { color: "#bfe8ff", glow: "#ffffff", impact: "frost", area: "frost" },
  fire: { color: "#ff7a2f", glow: "#ffd08a", impact: "flame", area: "flames" },
  lightning: { color: "#9ad8ff", glow: "#ffffff", impact: "lightning", area: "storm" },
  thunder: { color: "#c8b8ff", glow: "#ffffff", impact: "thunder", area: "thunder" },
};
const S3_ABILITY_NAMES = { str: "Strength", dex: "Dexterity", con: "Constitution", int: "Intelligence", wis: "Wisdom", cha: "Charisma" };

function s3_cap(text) {
  return text ? text[0].toUpperCase() + text.slice(1) : text;
}

function s3_flavor(ctx, text) {
  ctx.log(text);
  ctx.note(text);
  fxParticles(player.x, player.y - 24, ctx.fx, 12, 18, 46);
}

// A choice for the caster; falls back if the prompt is dismissed.
async function s3_pick(title, text, options, fallback) {
  let value = null;
  try {
    value = await askReaction({ title, text, options, free: true });
  } catch (error) {
    value = null;
  }
  return options.some((option) => option.value === value) ? value : fallback;
}

function s3_chooseEnergy(title, text, fallback = "fire") {
  return s3_pick(title, text, Object.keys(S3_ENERGY).map((type) => ({ value: type, label: s3_cap(type) })), fallback);
}

function s3_castStatus(ent, id, castId) {
  return statusesOf(ent).find((status) => status.id === id && status.castId === castId) || null;
}

// An invisible-ish zone that follows one creature, so a spell can act at the start or end of its turns.
function s3_marker(ctx, target, handlers) {
  return ctx.zone({ anchor: target, radius: 0, includeCenter: true, markOf: target, style: "mark", ...handlers });
}

async function s3_zoneSave(zone, ent, ability, options = {}) {
  const ctx = zone.ctx;
  const saved = ctx.save(ent, ability, { label: options.label || zone.name, tags: options.tags });
  await combatWait(0.3);
  return saved;
}

// Damage from a lingering area, rolled quietly so foes' turns don't wait on the dice tray.
async function s3_zoneHurt(zone, ent, dice, type, factor = 1) {
  const amount = Math.floor(rollDicePlain(dice[0], dice[1]) * factor);
  if (amount <= 0) {
    appendCombatLog(`${zone.name}: ${entName(ent)} ${ent === player ? "shrug" : "shrugs"} it off.`);
    return 0;
  }
  const dealt = await hurtCreature(ent, amount, type, { label: zone.name, colors: [zone.color || "#ffffff", zone.glow || "#ffffff"] });
  appendCombatLog(`${zone.name}: ${entName(ent)} ${ent === player ? "take" : "takes"} ${dealt} ${type}.`);
  return dealt;
}

function s3_poisonProof(ent) {
  if (ent === player) return immuneToCondition(player, "poisoned");
  const stats = foeStats(ent);
  return (stats.immune || []).includes("poison") || (stats.condImmune || []).includes("poisoned");
}

function s3_baseSpeed(ent) {
  if (ent === player) return player.speed;
  return fighterOf(ent)?.speed || 30;
}

function s3_corpsesNear(feet) {
  if (!combatState) return [];
  return (combatState.foes || []).filter((foe) => foe.hp <= 0 && !foe.s3Raised && entGapFeet(player, foe) <= feet);
}

// Healing that honors Beacon of Hope.
async function s3_heal(ctx, target, count, sides, flat) {
  if (["undead", "construct"].includes(ctx.type(target))) {
    ctx.log(`${ctx.spell.name} has no effect on ${ctx.nameOf(target)}.`);
    return 0;
  }
  spellFxImpact(target, { ...ctx.fx, impact: "heal" });
  let amount;
  if (statusMods(target).maxHeal) {
    amount = count * sides + flat;
    ctx.log(`Beacon of Hope: the healing is as strong as it can be (${amount}).`);
  } else {
    amount = await ctx.roll([count, sides], { heal: true, flat, flatLabel: ctx.ability.toUpperCase() });
  }
  const healed = await ctx.heal(target, amount);
  ctx.log(`${ctx.spell.name} restores ${healed} HP${target === player ? "" : ` to ${ctx.nameOf(target)}`}.`);
  return healed;
}

function s3_where(x, y) {
  const dir = compassBetween(player.x, player.y, x, y);
  return `${travelDistanceText(Math.hypot(x - player.x, y - player.y))} ${dir.name}`;
}

function s3_nearestDungeon() {
  let best = null;
  let bestDistance = Infinity;
  for (const chunk of chunks.values()) {
    const site = chunk.dungeon;
    if (!site) continue;
    const distance = Math.hypot(site.x - player.x, site.y - player.y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = site;
    }
  }
  return best;
}

function s3_hostilesAround(reach) {
  const pcx = worldToChunk(player.x);
  const pcy = worldToChunk(player.y);
  const out = [];
  for (const chunk of chunks.values()) {
    if (Math.abs(chunk.cx - pcx) > reach || Math.abs(chunk.cy - pcy) > reach) continue;
    for (const hostile of chunk.hostiles || []) if (!hostile.defeated) out.push(hostile);
  }
  return out.sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y));
}

function s3_dungeonReport() {
  if (gameMode !== "dungeon" || !dungeonState) return [];
  const lines = [];
  const left = (dungeonState.hostiles || []).filter((hostile) => !hostile.defeated && hostile.hp > 0);
  lines.push(left.length ? `${left.length} hostile${left.length === 1 ? "" : "s"} still haunt${left.length === 1 ? "s" : ""} ${dungeonState.name}${left[0] ? `; the nearest, a ${left[0].kind}, is ${s3_where(left[0].x, left[0].y)}` : ""}.` : `Nothing hostile stirs in ${dungeonState.name}.`);
  const chest = dungeonState.chest;
  if (chest && !chest.opened) lines.push(`An unopened chest waits ${s3_where(chest.x, chest.y)}.`);
  return lines;
}

// What a scrying sensor shows: the nearest town, a nearby dungeon, your quest marks.
function s3_scryReport() {
  if (gameMode === "dungeon") return s3_dungeonReport();
  if (gameMode !== "world") return ["Your sight slips through the walls and out into the vale, but nothing there needs your eye right now."];
  const lines = [];
  const town = typeof nearestSettlement === "function" ? nearestSettlement(player.x, player.y) : null;
  if (town) lines.push(`${town.name} lies ${s3_where(town.x, town.y)}.`);
  const dungeon = s3_nearestDungeon();
  if (dungeon) lines.push(`${dungeon.name} yawns ${s3_where(dungeon.x, dungeon.y)}.`);
  for (const quest of (activeQuests || []).filter((entry) => !entry.completed).slice(0, 3)) lines.push(`Your errand "${quest.template.title}" is ${s3_where(quest.x, quest.y)}.`);
  const threats = s3_hostilesAround(2);
  if (threats.length) lines.push(`${threats.length} hostile${threats.length === 1 ? "" : "s"} prowl nearby; the closest is ${s3_where(threats[0].x, threats[0].y)}.`);
  return lines.length ? lines : ["The land around you is quiet."];
}

async function s3_callBolt(ctx, tiles, alreadyDrawn) {
  if (!tiles?.length) return;
  if (!alreadyDrawn) await spellFxArea(ctx, tiles);
  const victims = ctx.creaturesIn(tiles);
  if (!victims.length) {
    ctx.log("Lightning cracks down into empty ground.");
    return;
  }
  let total = null;
  for (const ent of victims) {
    if (!ctx.alive(ent)) continue;
    spellFxImpact(ent, ctx.fx);
    const saved = ctx.save(ent, "dex");
    await ctx.wait(0.25);
    total ??= await ctx.roll([3 + ctx.upcast, 10], { type: "lightning" });
    const dealt = await ctx.hurt(ent, saved ? Math.floor(total / 2) : total, "lightning", { quiet: true });
    ctx.log(`Call Lightning: ${ctx.nameOf(ent)} ${saved ? "saves, takes" : "fails, takes"} ${dealt} lightning.`);
  }
  await settleDyingFoes();
}

async function s3_vampiricTouch(ctx, target) {
  if (!target || !ctx.alive(target)) return;
  await spellFxTravel(ctx, target, true);
  const result = ctx.attackRoll(target, { melee: true });
  await spellFxTravel(ctx, target, false, result.hit);
  await ctx.wait(0.3);
  if (!result.hit) {
    combatSound("miss");
    if (target !== player) actorDodge(target);
    ctx.log(`Vampiric Touch misses ${ctx.nameOf(target)}.`);
    return;
  }
  spellFxImpact(target, ctx.fx);
  const extras = heroHitExtras(target, "spell", result.crit);
  const total = await ctx.roll([3 + ctx.upcast, 6], { type: "necrotic", crit: result.crit, extra: extras.groups });
  const dealt = await ctx.hurt(target, total, "necrotic", { crit: result.crit });
  ctx.log(`${result.crit ? "Critical! " : ""}Vampiric Touch drains ${dealt} necrotic from ${ctx.nameOf(target)}.`);
  for (const after of extras.after) await after.run(ctx, target, after.status);
  const gain = Math.floor(dealt / 2);
  if (gain > 0) {
    fxBeam(target.x, target.y - 20, player.x, player.y - 22, { color: "#a01830", glow: "#ff8a9a" }, { width: 4, wobble: 4, life: 0.5 });
    const healed = await ctx.heal(player, gain);
    ctx.log(`You drink in ${healed} HP.`);
  }
}

async function s3_glyphBurst(ctx, zone, type) {
  removeZone(zone);
  const center = ctx.point;
  const look = S3_ENERGY[type] || S3_ENERGY.fire;
  const fx = { ...ctx.fx, color: look.color, glow: look.glow, impact: look.impact };
  const tiles = sphereTiles(center, 20).filter((tile) => !combatTerrain(tile.tx, tile.ty).blocked);
  fxGlyph(center.tx * TILE + TILE / 2, center.ty * TILE, "ᛟ", fx, { size: 34, life: 0.8 });
  fxExplosion(center.tx * TILE + TILE / 2, center.ty * TILE + TILE / 2, 130, fx, { shake: 9 });
  fxTiles(tiles, fx, { style: look.area });
  appendCombatLog(`The glyph of warding erupts in a burst of ${type}!`);
  await combatWait(0.3);
  const total = rollDicePlain(5 + ctx.upcast, 8);
  for (const ent of creaturesOnTiles(tiles)) {
    if (!ctx.alive(ent)) continue;
    spellFxImpact(ent, fx);
    const saved = ctx.save(ent, "dex", { label: "Glyph of Warding" });
    await combatWait(0.25);
    const dealt = await hurtCreature(ent, saved ? Math.floor(total / 2) : total, type, { label: "Glyph of Warding", colors: [look.color, look.glow] });
    appendCombatLog(`Glyph of Warding: ${entName(ent)} ${saved ? "dodges partly, taking" : "is caught, taking"} ${dealt} ${type}.`);
  }
  await settleDyingFoes();
}

async function s3_dispelOne(ctx, info) {
  if (info.level > ctx.level) {
    const check = rollD20(ctx.ability, 10 + info.level, `Dispel Magic vs ${info.name}`, {});
    await ctx.wait(0.45);
    if (!check.success) {
      ctx.log(`${info.name} holds against your unweaving.`);
      return false;
    }
  }
  if (info.castId) endCast(info.castId, `${info.name} is dispelled.`);
  else if (info.zone) {
    removeZone(info.zone);
    ctx.log(`${info.name} is dispelled.`);
  }
  return true;
}

const S3_SUMMONS = {
  tiger: { name: "Saber-Toothed Tiger", hp: 52, ac: 12, attackBonus: 6, damage: [1, 10, 5], type: "piercing", speed: 40, look: "beast", lookOptions: { color: "#c8903a", glow: "#ffe0a0" }, saves: { str: 4, dex: 2, con: 2, int: -4, wis: 1, cha: -3 } },
  bear: { name: "Brown Bear", hp: 34, ac: 11, attackBonus: 6, damage: [2, 6, 4], type: "slashing", speed: 40, look: "beast", lookOptions: { color: "#7a5434", glow: "#e0c090" }, saves: { str: 4, dex: 0, con: 3, int: -4, wis: 1, cha: -2 } },
  blackBear: { name: "Black Bear", hp: 19, ac: 11, attackBonus: 3, damage: [2, 4, 2], type: "slashing", speed: 40, look: "beast", lookOptions: { color: "#3a3430", glow: "#c8b8a0" }, saves: { str: 2, dex: 0, con: 2, int: -4, wis: 1, cha: -2 } },
  wolf: {
    name: "Wolf", hp: 11, ac: 13, attackBonus: 4, damage: [2, 4, 2], type: "piercing", speed: 40, look: "beast", lookOptions: { color: "#8a8a8a", glow: "#e8e8e8" }, saves: { str: 1, dex: 2, con: 1, int: -4, wis: 1, cha: -2 },
    onHit: async (target) => {
      if (target === player || hasCondition(target, "prone") || ["Huge", "Gargantuan"].includes(creatureSize(target))) return;
      const saved = foeSavingThrow(target, "str", 11, "Wolf: knocked down").saved;
      await combatWait(0.3);
      if (!saved && addStatus(target, "prone", { source: player })) appendCombatLog(`The wolf drags ${target.kind} to the ground.`);
    },
  },
  skeleton: { name: "Skeleton", hp: 13, ac: 13, attackBonus: 4, damage: [1, 6, 2], type: "piercing", speed: 30, look: "undead", creature: "undead", immune: ["poison"], condImmune: ["exhaustion", "poisoned"], saves: { str: 0, dex: 2, con: 2, int: -2, wis: -1, cha: -3 } },
  zombie: { name: "Zombie", hp: 22, ac: 8, attackBonus: 3, damage: [1, 6, 1], type: "bludgeoning", speed: 20, look: "undead", lookOptions: { color: "#7a8a5a", glow: "#c8e09a" }, creature: "undead", immune: ["poison"], condImmune: ["poisoned"], saves: { str: 1, dex: -2, con: 3, int: -4, wis: -2, cha: -3 } },
};

// ---------------------------------------------------------------- Spells

defineSpells([
  {
    id: "animate_dead", name: "Animate Dead", level: 3, school: "necromancy", classes: ["cleric", "wizard"],
    range: 10, target: "none", lasts: true, combatOnly: true,
    text: "You raise a corpse within 10 ft as a skeleton or zombie servant that fights at your side. Each slot above 3rd raises two more.",
    short: "Raise a fallen foe as a skeleton or zombie.",
    fx: { color: "#b8c4a0", glow: "#d8ff9a", cast: "dark", impact: "necrotic", particle: "skull", glyph: "☠" },
    blocked: () => (combatState && !combatState.resolved && !s3_corpsesNear(10).length ? "No corpse within 10 ft." : ""),
    run: async (ctx) => {
      const corpses = s3_corpsesNear(10).slice(0, 1 + 2 * ctx.upcast);
      if (!corpses.length) {
        ctx.log("There is no corpse close enough to raise.");
        return;
      }
      const kind = await s3_pick("Animate Dead", "Raise the dead as what?", [{ value: "skeleton", label: "Skeleton (sword, AC 13)" }, { value: "zombie", label: "Zombie (tough, slow)" }], "skeleton");
      for (const corpse of corpses) {
        corpse.s3Raised = true;
        fxPuffs(corpse.x, corpse.y - 6, "#1e2a1a", 8, 12, 14);
        fxParticles(corpse.x, corpse.y - 10, ctx.fx, 8, 14, 50);
        const fighter = await ctx.summon({ ...S3_SUMMONS[kind] }, entTile(corpse));
        if (fighter) ctx.log(`The remains of ${corpse.kind} lurch up as a ${S3_SUMMONS[kind].name.toLowerCase()} under your command.`);
      }
    },
  },
  {
    id: "aura_of_vitality", name: "Aura of Vitality", level: 3, school: "evocation", classes: ["paladin"],
    range: "self", target: "self", conc: true, duration: 10, minutes: 1,
    text: "Healing energy radiates 30 ft around you for a minute. Each turn, as a bonus action, you can restore 2d6 hit points to one creature in the aura, yourself included.",
    short: "Bonus action each turn: heal 2d6 within 30 ft.",
    fx: { color: "#9fe08a", glow: "#f0fff0", cast: "pray", impact: "heal", particle: "leaf" },
    sustain: {
      cost: "bonus", label: "Vital Pulse", icon: "✚", target: "creature", affects: "ally", range: 30,
      text: "Aura of Vitality: restore 2d6 HP to a creature within 30 ft.",
      run: async (ctx, choice) => {
        const target = (choice.targets || [])[0] || player;
        await s3_heal(ctx, target, 2, 6, 0);
      },
    },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        let total = 0;
        for (let i = 0; i < 10; i += 1) total += rollDicePlain(2, 6);
        const healed = await ctx.heal(player, total);
        s3_flavor(ctx, `For a minute you bathe in warm light, restoring ${healed} HP.`);
        return;
      }
      fxCircle(player.x, player.y + 10, 60, ctx.fx, { runes: 8, life: 1.2 });
      ctx.log("A warm aura of vitality spreads around you. Use a bonus action to heal within it.");
    },
  },
  {
    id: "beacon_of_hope", name: "Beacon of Hope", level: 3, school: "abjuration", classes: ["cleric"],
    range: 30, target: "aura", area: { radius: 30 }, affects: "ally", includeSelf: true, conc: true, duration: 10, combatOnly: true,
    text: "You and your allies within 30 ft are filled with hope for a minute: advantage on Wisdom saves (and death saves), and any healing spell restores the most hit points it can.",
    short: "Allies: advantage on WIS saves, maximum healing.",
    fx: { color: "#ffe9a8", glow: "#ffffff", cast: "pray", area: "holy", impact: "radiant", particle: "star", glyph: "☀" },
    run: async (ctx) => {
      const allies = [player, ...ctx.targets.filter((ent) => ent !== player && ctx.isAlly(ent))];
      for (const ent of allies) {
        spellFxImpact(ent, ctx.fx);
        ctx.addStatus(ent, "beacon_of_hope");
      }
      ctx.log(`Hope blazes in ${allies.length === 1 ? "you" : `you and ${allies.length - 1} ${allies.length === 2 ? "ally" : "allies"}`}.`);
    },
  },
  {
    id: "bestow_curse", name: "Bestow Curse", level: 3, school: "necromancy", classes: ["bard", "cleric", "wizard"],
    range: "touch", target: "creature", conc: true, duration: 10, combatOnly: true,
    text: "Touch a creature: Wisdom save or it is cursed for a minute. Choose: disadvantage on one ability's saves and checks; disadvantage attacking you; a Wisdom save each turn or it loses its action; or your attacks and spells deal it an extra 1d8 necrotic. At 4th level the curse needs no concentration and lasts 10 minutes; at 5th and above it lasts the rest of the fight.",
    short: "WIS save or a lasting curse of your choice.",
    fx: { color: "#7a3a9a", glow: "#e0b0ff", cast: "dark", travel: "none", impact: "shadow", particle: "skull", glyph: "✠" },
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      spellFxImpact(target, ctx.fx);
      const saved = ctx.save(target, "wis");
      await ctx.wait(0.45);
      if (saved) {
        ctx.log(`${ctx.nameOf(target)} throws off the curse.`);
        return;
      }
      const kind = await s3_pick("Bestow Curse", `${target.kind} is yours to curse. What form does it take?`, [
        { value: "doom", label: "Doom: +1d8 necrotic from you" },
        { value: "weak", label: "Weakness: one ability falters" },
        { value: "dread", label: "Dread: disadvantage attacking" },
        { value: "torpor", label: "Torpor: may lose its action" },
      ], "doom");
      if (kind === "weak") {
        const ability = await s3_pick("Bestow Curse", "Which ability withers?", Object.keys(S3_ABILITY_NAMES).map((key) => ({ value: key, label: S3_ABILITY_NAMES[key] })), "wis");
        ctx.addStatus(target, "bestow_curse", { name: `Cursed (${S3_ABILITY_NAMES[ability]})`, text: `Disadvantage on ${S3_ABILITY_NAMES[ability]} saves and on ability checks.`, mods: { saveDis: [ability], checkDis: true } });
      } else if (kind === "dread") {
        ctx.addStatus(target, "bestow_curse", { name: "Cursed (Dread)", text: "Disadvantage on attack rolls.", mods: { attackDis: "cursed" } });
      } else if (kind === "torpor") {
        ctx.addStatus(target, "bestow_curse", { name: "Cursed (Torpor)", text: "Wisdom save each turn or it does nothing." });
        s3_marker(ctx, target, {
          onStart: async (ent, zone) => {
            if (ent !== target) return;
            if (!s3_castStatus(ent, "bestow_curse", ctx.castId) || !ctx.alive(ent)) {
              removeZone(zone);
              return;
            }
            const resisted = await s3_zoneSave(zone, ent, "wis", { label: "Bestow Curse: torpor" });
            if (!resisted) {
              ctx.addStatus(ent, "bestow_curse_torpor", { rounds: 1 });
              appendCombatLog(`The curse grips ${entName(ent)}: it can only stand and shudder.`);
            }
          },
        });
      } else {
        ctx.addStatus(target, "bestow_curse", { name: "Cursed (Doom)", text: "Takes an extra 1d8 necrotic from your attacks and spells.", mods: { hitBonus: { dice: [1, 8], type: "necrotic", kinds: ["weapon", "spell"] } } });
      }
      ctx.log(`A curse settles on ${ctx.nameOf(target)}.`);
      if (ctx.level >= 4) {
        const record = ctx.record();
        if (record) {
          record.conc = false;
          record.rounds = ctx.level === 4 ? 100 : null;
        }
        if (player.concentration?.castId === ctx.castId) player.concentration = null;
        ctx.log("Cast at a higher level, the curse holds without your concentration.");
      }
    },
  },
  {
    id: "blinding_smite", name: "Blinding Smite", level: 3, school: "evocation", classes: ["paladin"],
    cast: "bonus", range: "self", target: "self", conc: true, duration: 10, combatOnly: true,
    text: "The next time you hit with a melee weapon attack this minute, your weapon flares with light: an extra 3d8 radiant, and the target makes a Constitution save or is blinded until the spell ends (it repeats the save at the end of each of its turns).",
    short: "Next weapon hit: +3d8 radiant, CON save or blinded.",
    fx: { color: "#fff7c0", glow: "#ffffff", cast: "pray", impact: "radiant", glyph: "◉" },
    run: async (ctx) => {
      ctx.addStatus(player, "blinding_smite", {
        data: { spellId: "blinding_smite", dc: ctx.dc },
        mods: {
          weaponHit: {
            dice: [3, 8], type: "radiant", kinds: ["weapon"], color: "#b8902e", once: true,
            onHit: async (hitCtx, target, status) => {
              const dc = status.data?.dc || ctx.dc;
              if (!target || target.hp <= 0) {
                endCast(status.castId, null);
                return;
              }
              spellFxSmite(target, "#fff7c0");
              const saved = statusSave(target, "con", dc, "Blinding Smite");
              await combatWait(0.35);
              if (saved) {
                appendCombatLog(`${entName(target)} blinks away the glare.`);
                endCast(status.castId, null);
                return;
              }
              addStatus(target, "blinded", { source: player, castId: status.castId, save: { ability: "con", dc, when: "end" } });
              appendCombatLog(`${entName(target)} is blinded by the smite.`);
            },
          },
        },
      });
      fxGlyph(player.x, player.y - 60, "◉", ctx.fx, { size: 24 });
      ctx.log("Your weapon gathers a blinding light for your next hit.");
    },
  },
  {
    id: "blink", name: "Blink", level: 3, school: "transmutation", classes: ["sorcerer", "wizard"],
    range: "self", target: "self", duration: 10, combatOnly: true,
    text: "For a minute, at the end of each of your turns, roll a d20. On 11 or higher you vanish into the Ethereal Plane until the start of your next turn, where nothing on this plane can see or harm you.",
    short: "End of each turn: 50% to vanish until your next turn.",
    fx: { color: "#b08cff", glow: "#f0e0ff", cast: "spiral", impact: "sparkle", particle: "star", zone: "glyph" },
    onEnd: () => {
      player.untargetable = false;
      if (typeof actorFx === "function" && combatState) actorFx(player).alpha = 1;
    },
    run: async (ctx) => {
      ctx.zone({
        anchor: player, radius: 0, includeCenter: true, style: "pattern",
        onEnd: async (ent, zone) => {
          if (!zone || ent !== player || player.hp <= 0) return;
          const roll = rollDicePlain(1, 20);
          fxFloat(`Blink: ${roll}`, "#b08cff", player.x, player.y - 70, 15);
          await combatWait(0.3);
          if (roll < 11) {
            appendCombatLog(`Blink (${roll}): you stay on this plane.`);
            return;
          }
          await spellFxBlink(player, entTile(player), ctx.fx);
          ctx.addStatus(player, "blink_ethereal", { rounds: 1 });
          player.untargetable = true;
          if (typeof actorFx === "function") actorFx(player).alpha = 0.25;
          appendCombatLog(`Blink (${roll}): you slip into the Ethereal Plane.`);
        },
      });
      ctx.log("Your outline begins to flicker between worlds.");
    },
  },
  {
    id: "call_lightning", name: "Call Lightning", level: 3, school: "conjuration", classes: ["druid"],
    range: 120, target: "point", area: { radius: 5 }, conc: true, duration: 100, combatOnly: true,
    text: "A storm cloud gathers overhead for 10 minutes. A bolt strikes a point you choose: each creature within 5 ft makes a Dexterity save, taking 3d10 lightning, half on a save. Each turn you can use your action to call another bolt. +1d10 per slot level above 3rd.",
    short: "DEX save, 3d10 lightning; call a bolt each turn.",
    fx: { color: "#c8d8ff", glow: "#ffffff", cast: "storm", area: "storm", impact: "lightning" },
    blocked: () => (gameMode === "dungeon" ? "No open sky for a storm cloud here." : ""),
    sustain: {
      cost: "action", label: "Call Lightning", icon: "ϟ", target: "point", range: 120, area: { radius: 5 },
      text: "Call Lightning: bring a bolt down on a point (DEX save, 3d10 lightning).",
      run: async (ctx, choice) => s3_callBolt(ctx, choice.tiles || [], false),
    },
    run: async (ctx) => {
      ctx.log("Thunderheads boil overhead.");
      await s3_callBolt(ctx, ctx.tiles, true);
    },
  },
  {
    id: "clairvoyance", name: "Clairvoyance", level: 3, school: "divination", classes: ["bard", "cleric", "sorcerer", "wizard"],
    range: "self", target: "none", conc: true, minutes: 10, noCombat: true,
    text: "You conjure an invisible sensor in a place you know or nearby, and see through it. Reveals the nearest town, any dungeon close by, where your errands lie and what prowls around you; in a dungeon, what still lurks inside.",
    short: "Scry: towns, dungeons, threats and quests nearby.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "mind", particle: "rune", glyph: "⊙" },
    run: async (ctx) => {
      const lines = s3_scryReport();
      for (const line of lines) ctx.log(line);
      s3_flavor(ctx, `Your sensor drifts out: ${lines[0]}`);
    },
  },
  {
    id: "conjure_animals", name: "Conjure Animals", level: 3, school: "conjuration", classes: ["druid", "ranger"],
    range: 60, target: "tile", conc: true, duration: 600, minutes: 60, combatOnly: true,
    text: "Fey spirits take the shape of beasts and fight beside you for up to an hour: one beast of challenge 2, two of challenge 1, four of challenge 1/2, or eight of challenge 1/4. A 5th-level slot doubles the number, 7th triples it, 9th quadruples it.",
    short: "Summon beasts that fight for you.",
    fx: { color: "#8a6a44", glow: "#ffe0a0", cast: "nature", particle: "leaf" },
    run: async (ctx) => {
      const mult = ctx.level >= 9 ? 4 : ctx.level >= 7 ? 3 : ctx.level >= 5 ? 2 : 1;
      const choice = await s3_pick("Conjure Animals", "Which beasts answer your call?", [
        { value: 1, label: `${mult} saber-toothed tiger${mult > 1 ? "s" : ""} (CR 2)` },
        { value: 2, label: `${2 * mult} brown bears (CR 1)` },
        { value: 4, label: `${4 * mult} black bears (CR 1/2)` },
        { value: 8, label: `${8 * mult} wolves (CR 1/4)` },
      ], 8);
      const kind = { 1: "tiger", 2: "bear", 4: "blackBear", 8: "wolf" }[choice];
      const count = choice * mult;
      const spots = ctx.freeTilesNear(ctx.point || entTile(player), count);
      let made = 0;
      for (const spot of spots) {
        const def = S3_SUMMONS[kind];
        const fighter = await ctx.summon({ ...def, creature: "beast" }, spot);
        if (fighter) made += 1;
      }
      ctx.log(made ? `${made} ${S3_SUMMONS[kind].name.toLowerCase()}${made === 1 ? "" : "s"} bound${made === 1 ? "s" : ""} out of the green shimmer.` : "No room for the beasts to appear.");
    },
  },
  {
    id: "conjure_barrage", name: "Conjure Barrage", level: 3, school: "conjuration", classes: ["ranger"],
    range: "self", target: "cone", area: { length: 60 }, combatOnly: true,
    text: "You loose one arrow or throw one weapon, and it becomes a storm of copies across a 60-ft cone. Each creature there makes a Dexterity save, taking 3d8 damage of the weapon's type, half on a save.",
    short: "60-ft cone, DEX save, 3d8 piercing.",
    fx: { color: "#c9b98c", glow: "#ffffff", cast: "flare", area: "spikes", impact: "burst", particle: "spark" },
    run: async (ctx) => {
      const type = /sling/.test(getEquippedItem("ranged")?.id || "") ? "bludgeoning" : "piercing";
      const sv = { ability: "dex", dice: [3, 8], type, half: true };
      let total = null;
      for (const target of ctx.targets) {
        if (!ctx.alive(target)) continue;
        fxBeam(player.x, player.y - 22, target.x, target.y - 20, ctx.fx, { width: 2, life: 0.3 });
        spellFxImpact(target, ctx.fx);
        const saved = ctx.save(target, sv.ability);
        await ctx.wait(0.25);
        total ??= await ctx.roll(sv.dice, { type });
        const dealt = await ctx.hurt(target, saved ? Math.floor(total / 2) : total, type, { quiet: true });
        ctx.log(`Conjure Barrage: ${ctx.nameOf(target)} ${saved ? "saves, takes" : "fails, takes"} ${dealt} ${type}.`);
      }
      if (!ctx.targets.length) ctx.log("The barrage rattles across empty ground.");
      await settleDyingFoes();
    },
  },
  {
    id: "counterspell", name: "Counterspell", level: 3, school: "abjuration", classes: ["sorcerer", "warlock", "wizard"],
    cast: "reaction", range: 60, target: "none", combatOnly: true,
    text: "When a creature within 60 ft casts a spell, you try to interrupt it. A spell of 3rd level or lower fails; a higher one fails if you pass a spellcasting check against 10 + its level. A higher slot stops higher spells outright.",
    short: "Reaction: stop a foe's spell.",
    fx: { color: "#9ad8ff", glow: "#ffffff", cast: "rune", impact: "glyph", glyph: "⊘" },
    run: async (ctx) => {
      ctx.log("Counterspell is a reaction: when a foe within 60 ft starts casting, you'll be asked whether to counter it.");
    },
  },
  {
    id: "create_food_and_water", name: "Create Food and Water", level: 3, school: "conjuration", classes: ["cleric", "paladin"],
    range: 30, target: "none", noCombat: true,
    text: "You create enough plain food and fresh water to sustain fifteen people for a day. The food spoils after a day.",
    short: "Conjure a day's food for a crowd.",
    fx: { color: "#e0c080", glow: "#fff7dc", cast: "pray", particle: "drop" },
    outside: (ctx) => spellById("create_food_and_water").run(ctx),
    run: async (ctx) => {
      let made = 0;
      if (typeof itemCatalog !== "undefined" && itemCatalog.hardtack) {
        for (let i = 0; i < 5; i += 1) if (addItemToInventory("hardtack")) made += 1;
      }
      if (typeof syncPlayerDerived === "function") syncPlayerDerived();
      s3_flavor(ctx, made ? `Loaves and fresh water appear; you pack ${made} rations of hardtack and drink your fill.` : "Bread and fresh water appear, enough to feed a village table.");
    },
  },
  {
    id: "crusaders_mantle", name: "Crusader's Mantle", level: 3, school: "evocation", classes: ["paladin"],
    range: "self", target: "self", conc: true, duration: 10, combatOnly: true,
    text: "Holy power pours from you in a 30-ft aura for a minute. Weapon hits by you and your friends in the aura deal an extra 1d4 radiant.",
    short: "Weapon hits deal +1d4 radiant.",
    fx: { color: "#ffd36b", glow: "#fff7dc", cast: "pray", impact: "shield", particle: "star" },
    run: async (ctx) => {
      ctx.addStatus(player, "crusaders_mantle", { mods: { weaponHit: { dice: [1, 4], type: "radiant", kinds: ["weapon"], color: "#b8902e" } } });
      fxCircle(player.x, player.y + 10, 70, ctx.fx, { runes: 10, life: 1.3 });
      fxPillar(player.x, player.y, ctx.fx, { width: 40, height: 160, life: 0.7 });
      ctx.log("A mantle of holy power settles over you: your weapon hits burn with radiance.");
    },
  },
  {
    id: "daylight", name: "Daylight", level: 3, school: "evocation", classes: ["cleric", "druid", "paladin", "ranger", "sorcerer"],
    range: 60, target: "self", minutes: 60,
    text: "A 60-ft sphere of bright light spreads from a point for an hour. Magical darkness of 3rd level or lower that it touches is dispelled.",
    short: "Bright light for an hour; burns away darkness.",
    fx: { color: "#fff7d0", glow: "#ffffff", cast: "flare", impact: "radiant", particle: "star" },
    run: async (ctx) => {
      fxFlash("#fff7d0", 0.35);
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { light: 3 } });
        s3_flavor(ctx, "Noon-bright light pours from the air around you.");
        return;
      }
      fxPillar(player.x, player.y, ctx.fx, { width: 120, height: 280, life: 0.9 });
      const heroTile = entTile(player);
      let cleared = 0;
      for (const zone of [...(combatState.zones || [])]) {
        const style = zone.style || zone.ctx?.fx?.zone;
        if (style !== "darkness") continue;
        if (!zoneTilesList(zone).some((tile) => tileGap(tile, heroTile) * GRID_FEET <= 60)) continue;
        const level = zone.ctx?.level ?? zone.spell?.level ?? 9;
        if (level > 3) continue;
        if (zone.castId) endCast(zone.castId, `${zone.name || "The darkness"} burns away in the daylight.`);
        else removeZone(zone);
        cleared += 1;
      }
      ctx.log(cleared ? "Daylight floods the field and the magical darkness is gone." : "Daylight floods the field.");
    },
  },
  {
    id: "dispel_magic", name: "Dispel Magic", level: 3, school: "abjuration", classes: ["bard", "cleric", "druid", "paladin", "sorcerer", "warlock", "wizard"],
    range: 120, target: "tile", occupiedOk: true,
    text: "Choose a creature or a spot. Every spell of 3rd level or lower on it ends. For each stronger spell, make a spellcasting check against 10 + its level to end it. Higher slots end higher spells outright.",
    short: "End spells on a creature or a spot.",
    fx: { color: "#7cc8ff", glow: "#e0f4ff", cast: "rune", impact: "force", glyph: "✕" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        s3_flavor(ctx, "You feel for hostile enchantments and find none here to unweave.");
        return;
      }
      const at = ctx.point;
      if (!at) return;
      fxGlyph(at.tx * TILE + TILE / 2, at.ty * TILE + TILE / 2 - 20, "✕", ctx.fx, { size: 32 });
      const found = [];
      const seen = new Set([ctx.castId]);
      for (const zone of zonesHere(at.tx, at.ty)) {
        if (zone.castId) {
          if (seen.has(zone.castId)) continue;
          seen.add(zone.castId);
          found.push({ castId: zone.castId, level: castRecord(zone.castId)?.level ?? zone.ctx?.level ?? zone.spell?.level ?? 3, name: zone.name || "The spell" });
        } else found.push({ zone, level: zone.spell?.level ?? 3, name: zone.name || "The spell" });
      }
      const ent = fighterAtTile(at.tx, at.ty)?.ent;
      if (ent) {
        spellFxImpact(ent, ctx.fx);
        for (const status of statusesOf(ent)) {
          if (!status.castId || seen.has(status.castId)) continue;
          seen.add(status.castId);
          const record = castRecord(status.castId);
          found.push({ castId: status.castId, level: record?.level ?? status.level ?? 3, name: record?.name || status.name });
        }
        if (ent.summon && ent.castId && !seen.has(ent.castId)) {
          seen.add(ent.castId);
          found.push({ castId: ent.castId, level: castRecord(ent.castId)?.level ?? 3, name: castRecord(ent.castId)?.name || ent.kind });
        }
      }
      if (!found.length) {
        ctx.log("Dispel Magic finds no spell there to unravel.");
        return;
      }
      for (const info of found) await s3_dispelOne(ctx, info);
    },
  },
  {
    id: "elemental_weapon", name: "Elemental Weapon", level: 3, school: "transmutation", classes: ["paladin"],
    range: "touch", target: "self", conc: true, duration: 600, minutes: 60, combatOnly: true,
    text: "Your weapon becomes magical for an hour, with +1 to attack rolls and an extra 1d4 damage of the element you choose (acid, cold, fire, lightning or thunder). A 5th-level slot makes it +2 and 2d4; 7th or higher, +3 and 3d4.",
    short: "+1 to hit and +1d4 elemental damage.",
    fx: { color: "#ff9a3c", glow: "#fff2c0", cast: "rune", impact: "flame", particle: "spark" },
    blocked: () => (getEquippedItem("weapon") || getEquippedItem("ranged") ? "" : "You need a weapon in hand."),
    run: async (ctx) => {
      const type = await s3_chooseEnergy("Elemental Weapon", "Which element wakes in your weapon?", "fire");
      const step = ctx.level >= 7 ? 3 : ctx.level >= 5 ? 2 : 1;
      const look = S3_ENERGY[type];
      ctx.addStatus(player, "elemental_weapon", {
        name: `Elemental Weapon (${type})`, color: look.color,
        mods: { weaponHit: { attackBonus: step, dice: [step, 4], type, kinds: ["weapon"], color: shade(look.color, -0.35) } },
      });
      combatState.magicWeapon = true;
      spellFxImpact(player, { ...ctx.fx, color: look.color, glow: look.glow, impact: look.impact });
      ctx.log(`Your weapon hums with ${type}: +${step} to hit and +${step}d4 ${type}.`);
    },
  },
  {
    id: "fear", name: "Fear", level: 3, school: "illusion", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: "self", target: "cone", area: { length: 30 }, conc: true, duration: 10, combatOnly: true,
    text: "A phantom of each creature's worst fear fills a 30-ft cone. Each creature there makes a Wisdom save or drops what it holds and is frightened for a minute. A frightened creature must Dash away from you each turn, and only once it ends a turn out of your sight can it repeat the save.",
    short: "30-ft cone, WIS save or frightened and fleeing.",
    fx: { color: "#b07ad8", glow: "#f0d8ff", cast: "dark", area: "darkness", impact: "psychic", glyph: "!" },
    save: {
      ability: "wis", tags: ["fear"], condition: { id: "frightened" },
      onFail: async (ctx, target) => {
        if (!s3_castStatus(target, "frightened", ctx.castId)) return;
        s3_marker(ctx, target, {
          onStart: async (ent, zone) => {
            if (ent !== target) return;
            if (!ctx.alive(ent) || !s3_castStatus(ent, "frightened", ctx.castId)) {
              removeZone(zone);
              return;
            }
            const f = fighterOf(ent);
            if (!f || !ctx.isFoe(ent) || !canAct(ent)) return;
            const speed = effectiveSpeed(ent, f.speed);
            if (speed > 0 && typeof foeRetreat === "function") await foeRetreat(f, speed * 2);
            ctx.addStatus(ent, "fear_fleeing", { rounds: 1, quiet: true });
            appendCombatLog(`${entName(ent)} flees from you in terror.`);
          },
          onEnd: async (ent, zone) => {
            if (!zone || ent !== target || !ctx.alive(ent)) return;
            const fear = s3_castStatus(ent, "frightened", ctx.castId);
            if (!fear || creatureSees(ent, player)) return;
            const saved = ctx.save(ent, "wis", { tags: ["fear"], label: "Fear: steady itself" });
            await combatWait(0.3);
            if (saved) {
              removeStatus(ent, fear);
              removeZone(zone);
            }
          },
        });
      },
    },
  },
  {
    id: "feign_death", name: "Feign Death", level: 3, school: "necromancy", classes: ["bard", "cleric", "druid", "wizard"],
    range: "touch", target: "self", ritual: true, minutes: 60, noCombat: true,
    text: "A willing creature falls into a deathlike trance for an hour: to any examination it is dead. It is blinded and incapacitated, resists all damage but psychic, and any disease or poison in it is held in check.",
    short: "Appear dead for an hour.",
    fx: { color: "#8a8a9a", glow: "#d8d8e0", cast: "dark", impact: "none", particle: "skull" },
    run: async (ctx) => {
      s3_flavor(ctx, "Your breath stills and your skin cools. To anyone looking, you are a corpse; you can still hear everything around you. You rouse yourself when you choose.");
    },
  },
  {
    id: "fireball", name: "Fireball", level: 3, school: "evocation", classes: ["sorcerer", "wizard"],
    range: 150, target: "point", area: { radius: 20 }, combatOnly: true,
    text: "A bead of flame streaks to a point and blooms into a 20-ft-radius explosion. Each creature in it makes a Dexterity save, taking 8d6 fire, half on a save. +1d6 per slot level above 3rd.",
    short: "20-ft radius, DEX save, 8d6 fire.",
    fx: { color: "#ff6a1f", glow: "#ffd08a", cast: "flare", area: "fireball", impact: "flame", particle: "ember" },
    save: { ability: "dex", dice: [8, 6], type: "fire", half: true },
    upcast: { dice: 1 },
  },
  {
    id: "fly", name: "Fly", level: 3, school: "transmutation", classes: ["sorcerer", "warlock", "wizard"],
    range: "touch", target: "creatures", affects: "ally", count: 1, conc: true, duration: 100, minutes: 10,
    text: "A willing creature you touch gains a flying speed of 60 ft for 10 minutes, soaring over other creatures. One more creature per slot level above 3rd.",
    short: "Flying speed 60 ft for 10 minutes.",
    fx: { color: "#d8e8f0", glow: "#ffffff", cast: "spiral", impact: "wind", particle: "feather" },
    upcast: { targets: 1 },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { speedBonus: Math.max(0, 60 - player.speed) } });
        s3_flavor(ctx, "You rise off the ground and skim along at a flier's pace.");
        return;
      }
      for (const target of ctx.targets) {
        if (!ctx.alive(target)) continue;
        spellFxImpact(target, ctx.fx);
        ctx.addStatus(target, "fly", { mods: { speedBonus: Math.max(0, 60 - s3_baseSpeed(target)) } });
        target.flies = true;
        ctx.log(`${s3_cap(ctx.nameOf(target))} ${target === player ? "lift" : "lifts"} into the air.`);
      }
    },
  },
  {
    id: "gaseous_form", name: "Gaseous Form", level: 3, school: "transmutation", classes: ["sorcerer", "warlock", "wizard"],
    range: "touch", target: "creature", affects: "ally", conc: true, duration: 600, minutes: 60,
    text: "A willing creature becomes a drifting mist for an hour. It flies at 10 ft, resists nonmagical weapon damage, has advantage on Strength, Dexterity and Constitution saves, and can slip through tiny gaps, but it can't attack, cast spells, or speak.",
    short: "Mist form: resistant and evasive, can't attack.",
    fx: { color: "#b8c0c8", glow: "#f0f4f8", cast: "spiral", impact: "shadow", particle: "bubble" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { resist: ["bludgeoning", "piercing", "slashing"] } });
        s3_flavor(ctx, "Your body thins to a drifting mist that can seep under doors and through keyholes.");
        return;
      }
      const target = ctx.targets[0] || player;
      fxPuffs(target.x, target.y - 10, "#b8c0c8", 12, 16, 18);
      ctx.addStatus(target, "gaseous_form", { mods: { resist: ["nonmagical"], saveAdv: ["str", "dex", "con"], speedBonus: 10 - s3_baseSpeed(target) } });
      target.flies = true;
      if (target !== player) {
        target.s3NoAttack = !!target.noAttack;
        target.noAttack = true;
      }
      ctx.log(`${s3_cap(ctx.nameOf(target))} ${target === player ? "dissolve" : "dissolves"} into a drifting mist.`);
    },
  },
  {
    id: "glyph_of_warding", name: "Glyph of Warding", level: 3, school: "abjuration", classes: ["bard", "cleric", "wizard"],
    range: "touch", target: "tile", combatOnly: true,
    text: "You trace a faint glyph on the ground beside you. When a foe steps onto it, it explodes in a 20-ft radius of acid, cold, fire, lightning or thunder (your choice): Dexterity save, 5d8 damage, half on a save. +1d8 per slot level above 3rd.",
    short: "A trap glyph: 20-ft burst, DEX save, 5d8.",
    fx: { color: "#ffd36b", glow: "#ffffff", cast: "rune", impact: "explode", zone: "glyph", particle: "rune" },
    run: async (ctx) => {
      const type = await s3_chooseEnergy("Glyph of Warding", "What does the glyph unleash when triggered?", "fire");
      const look = S3_ENERGY[type];
      ctx.zone({
        tiles: [ctx.point], style: "glyph", color: look.color, glow: look.glow, affects: "foes", name: "Glyph of Warding",
        onEnter: async (ent, zone) => {
          if (!ctx.isFoe(ent)) return;
          await s3_glyphBurst(ctx, zone, type);
        },
      });
      fxGlyph(ctx.point.tx * TILE + TILE / 2, ctx.point.ty * TILE + TILE / 2 - 10, "ᛟ", { color: look.color, glow: look.glow }, { size: 24 });
      ctx.log(`You inscribe a glyph of ${type}. It waits for an enemy's step.`);
    },
  },
  {
    id: "haste", name: "Haste", level: 3, school: "transmutation", classes: ["sorcerer", "wizard"],
    range: 30, target: "creature", affects: "ally", conc: true, duration: 10, combatOnly: true,
    text: "A willing creature speeds up for a minute: its speed doubles, it gains +2 AC and advantage on Dexterity saves, and it gets an extra action each turn (one attack, Dash, Disengage, Hide or Use an Object). When the spell ends it can't move or act until after its next turn.",
    short: "+2 AC, double speed, extra action; lethargy after.",
    fx: { color: "#ffe066", glow: "#ffffff", cast: "spiral", impact: "sparkle", particle: "spark", glyph: "»" },
    status: { id: "haste" },
    quietStatus: true,
    effect: async (ctx, target) => {
      if (!target) return;
      spellFxImpact(target, ctx.fx);
      ctx.log(`${s3_cap(ctx.nameOf(target))} ${target === player ? "blur" : "blurs"} with sudden speed.`);
    },
  },
  {
    id: "hunger_of_hadar", name: "Hunger of Hadar", level: 3, school: "conjuration", classes: ["warlock"],
    range: 150, target: "point", area: { radius: 20 }, conc: true, duration: 10, combatOnly: true,
    text: "You open a 20-ft sphere onto the cold dark between the stars for a minute. Nothing sees inside it and the ground is difficult. A creature starting its turn there takes 2d6 cold; one ending its turn there makes a Dexterity save or takes 2d6 acid from groping tendrils. Cold damage +1d6 per slot level above 3rd.",
    short: "Void: 2d6 cold each turn, DEX or 2d6 acid.",
    fx: { color: "#2a1838", glow: "#7a4aa8", cast: "dark", area: "darkness", zone: "darkness", impact: "shadow" },
    run: async (ctx) => {
      const cold = [2 + ctx.upcast, 6];
      ctx.zone({
        tiles: ctx.tiles, style: "darkness", blocksSight: true, difficult: true,
        onStart: async (ent, zone) => {
          if (!ctx.alive(ent)) return;
          spellFxImpact(ent, { color: "#bfe8ff", glow: "#ffffff", impact: "frost" });
          await s3_zoneHurt(zone, ent, cold, "cold");
        },
        onEnd: async (ent, zone) => {
          if (!zone || !ctx.alive(ent)) return;
          const saved = await s3_zoneSave(zone, ent, "dex", { label: "Hunger of Hadar: tendrils" });
          if (saved) return;
          spellFxImpact(ent, { color: "#9fe04a", glow: "#e8ffb0", impact: "acid" });
          await s3_zoneHurt(zone, ent, [2, 6], "acid");
        },
      });
      ctx.log("A sphere of starless hunger opens on the field.");
    },
  },
  {
    id: "hypnotic_pattern", name: "Hypnotic Pattern", level: 3, school: "illusion", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 120, target: "point", area: { size: 30 }, conc: true, duration: 10, combatOnly: true,
    text: "A twisting pattern of colors fills a 30-ft cube. Each creature that sees it makes a Wisdom save or is charmed for a minute: incapacitated and unable to move. Taking damage, or being shaken awake, ends it.",
    short: "30-ft cube, WIS save or entranced.",
    fx: { color: "#ff9ad5", glow: "#ffffff", cast: "mind", area: "pattern", impact: "charm" },
    save: { ability: "wis", tags: ["charm"], condition: { id: "hypnotic_pattern", options: { data: { endsOnDamage: true } } } },
  },
  {
    id: "leomunds_tiny_hut", name: "Leomund's Tiny Hut", level: 3, school: "evocation", classes: ["bard", "wizard"],
    range: "self", target: "none", ritual: true, minutes: 480, noCombat: true,
    text: "A 10-ft dome of force springs up around you for 8 hours. Nothing can get in, weather can't reach you, and the air inside stays comfortable: a safe place to sleep, even somewhere you otherwise couldn't rest.",
    short: "A safe dome: take a long rest anywhere.",
    fx: { color: "#9ac0f0", glow: "#ffffff", cast: "rune", impact: "shield" },
    run: async (ctx) => {
      fxBubble(player.x, player.y, ctx.fx, { rx: 46, ry: 40, life: 1.6 });
      if (typeof longRest !== "function") {
        s3_flavor(ctx, "A dome of shimmering force rises around you.");
        return;
      }
      longRest();
      s3_flavor(ctx, "A dome of shimmering force closes over you. You sleep the night through, untroubled.");
    },
  },
  {
    id: "lightning_arrow", name: "Lightning Arrow", level: 3, school: "transmutation", classes: ["ranger"],
    cast: "bonus", range: "self", target: "self", conc: true, duration: 10, combatOnly: true,
    text: "Your next weapon attack this minute turns to lightning: on a hit it deals an extra 4d8 lightning, and every other creature within 10 ft of the target makes a Dexterity save or takes 2d8 lightning (half on a save). Both grow by 1d8 per slot level above 3rd.",
    short: "Next hit: +4d8 lightning and a 10-ft burst.",
    fx: { color: "#9ad8ff", glow: "#ffffff", cast: "storm", impact: "lightning", particle: "spark", glyph: "➶" },
    blocked: () => (getEquippedItem("ranged") ? "" : "You need a ranged weapon."),
    run: async (ctx) => {
      const up = ctx.upcast;
      ctx.addStatus(player, "lightning_arrow", {
        data: { spellId: "lightning_arrow", dc: ctx.dc, upcast: up },
        mods: {
          weaponHit: {
            dice: [4 + up, 8], type: "lightning", kinds: ["weapon"], color: "#3a6a9a", once: true,
            onHit: async (hitCtx, target, status) => {
              const d = status.data || {};
              fxLightning(target.x, target.y - 160, target.x, target.y - 10, { color: "#9ad8ff", glow: "#ffffff" }, { forks: 4 });
              fxWave(target.x, target.y, { color: "#9ad8ff", glow: "#ffffff" }, { radius: 90, life: 0.45 });
              const near = allFighterEnts().filter((ent) => ent !== target && entGapFeet(target, ent) <= 10);
              const total = rollDicePlain(2 + (d.upcast || 0), 8);
              for (const ent of near) {
                const saved = statusSave(ent, "dex", d.dc || ctx.dc, "Lightning Arrow");
                await combatWait(0.25);
                const dealt = await hurtCreature(ent, saved ? Math.floor(total / 2) : total, "lightning", { label: "Lightning Arrow", colors: ["#9ad8ff", "#ffffff"] });
                appendCombatLog(`Lightning Arrow arcs into ${entName(ent)} for ${dealt}.`);
              }
              endCast(status.castId, null);
            },
          },
        },
      });
      fxGlyph(player.x, player.y - 60, "➶", ctx.fx, { size: 24 });
      ctx.log("Lightning crackles along your next shot.");
    },
  },
  {
    id: "lightning_bolt", name: "Lightning Bolt", level: 3, school: "evocation", classes: ["sorcerer", "wizard"],
    range: "self", target: "line", area: { length: 100, width: 5 }, combatOnly: true,
    text: "A bolt of lightning 100 ft long and 5 ft wide blasts out from you. Each creature in the line makes a Dexterity save, taking 8d6 lightning, half on a save. +1d6 per slot level above 3rd.",
    short: "100-ft line, DEX save, 8d6 lightning.",
    fx: { color: "#7ab8ff", glow: "#ffffff", cast: "storm", area: "sound", impact: "lightning" },
    save: { ability: "dex", dice: [8, 6], type: "lightning", half: true },
    upcast: { dice: 1 },
    run: async (ctx) => {
      const far = ctx.tiles.reduce((best, tile) => (!best || tileGap(tile, entTile(player)) > tileGap(best, entTile(player)) ? tile : best), null);
      if (far) {
        fxLightning(player.x, player.y - 22, far.tx * TILE + TILE / 2, far.ty * TILE + TILE / 2 - 10, ctx.fx, { forks: 5, width: 4, life: 0.5 });
        fxFlash("#d0e8ff", 0.25);
        combatSound("blast");
        await ctx.wait(0.2);
      }
      await standardSpell(ctx);
    },
  },
  {
    id: "magic_circle", name: "Magic Circle", level: 3, school: "abjuration", classes: ["cleric", "paladin", "warlock", "wizard"],
    range: 10, target: "point", area: { radius: 10 }, duration: 600, minutes: 60, combatOnly: true,
    text: "You draw a 10-ft circle of warding against celestials, elementals, fey, fiends or undead for an hour. Creatures of that kind struggle against it: their attacks are made at disadvantage, and they can't charm, frighten or possess anyone within. +10 minutes per slot level above 3rd.",
    short: "Ward against undead, fiends, fey and more.",
    fx: { color: "#e8d8a0", glow: "#ffffff", cast: "rune", area: "holy", zone: "radiant" },
    run: async (ctx) => {
      const kind = await s3_pick("Magic Circle", "Which kind of creature does the circle hold back?", [
        { value: "undead", label: "Undead" }, { value: "fiend", label: "Fiends" }, { value: "fey", label: "Fey" },
        { value: "elemental", label: "Elementals" }, { value: "celestial", label: "Celestials" },
      ], "undead");
      ctx.zone({ tiles: ctx.tiles, style: "radiant", name: `Magic Circle (${kind})` });
      let warded = 0;
      for (const foe of ctx.foes()) {
        if (ctx.type(foe) !== kind) continue;
        ctx.addStatus(foe, "magic_circle");
        fxGlyph(foe.x, foe.y - 56, "◎", ctx.fx, { size: 20 });
        warded += 1;
      }
      ctx.log(`A silver circle flares against ${kind}${warded ? `: ${warded} foe${warded === 1 ? "" : "s"} recoil${warded === 1 ? "s" : ""}` : ""}.`);
    },
  },
  {
    id: "major_image", name: "Major Image", level: 3, school: "illusion", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 120, target: "point", area: { size: 20 }, conc: true, duration: 100, minutes: 10,
    text: "You create a convincing illusion of an object, creature or scene up to a 20-ft cube, with sound, smell and temperature, for 10 minutes. On the field it is a solid-looking barrier that blocks sight. Away from a fight it is a fine tool for misdirection.",
    short: "A big illusion: blocks sight; helps deceive.",
    fx: { color: "#b08cff", glow: "#ffffff", cast: "spiral", zone: "fog", particle: "star" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { skillAdv: ["deception"] } });
        s3_flavor(ctx, "A vivid illusion takes shape at your command: advantage on Deception for the next 10 minutes.");
        return;
      }
      ctx.zone({ tiles: ctx.tiles, blocksSight: true, style: "fog", color: "#9a7ad8", glow: "#ffffff", name: "Major Image" });
      ctx.log("A towering illusion rises across the field, blocking sight.");
    },
  },
  {
    id: "mass_healing_word", name: "Mass Healing Word", level: 3, school: "evocation", classes: ["cleric"],
    cast: "bonus", range: 60, target: "creatures", affects: "ally", count: 6,
    text: "You call out words of restoration, and up to six creatures you can see within 60 ft each regain 1d4 + your spellcasting modifier hit points. +1d4 per slot level above 3rd.",
    short: "Up to six allies: heal 1d4 + mod.",
    fx: { color: "#9fe08a", glow: "#ffffff", cast: "song", impact: "heal", particle: "note" },
    run: async (ctx) => {
      const targets = ctx.targets.length ? ctx.targets : [player];
      for (const target of targets.slice(0, 6)) {
        if (target === player ? player.hp <= 0 : !ctx.alive(target)) continue;
        await s3_heal(ctx, target, 1 + ctx.upcast, 4, Math.max(0, ctx.mod));
      }
    },
  },
  {
    id: "meld_into_stone", name: "Meld into Stone", level: 3, school: "transmutation", classes: ["cleric", "druid"],
    range: "touch", target: "none", ritual: true, minutes: 480, noCombat: true,
    text: "You step into a stone wall or boulder and merge with it for up to 8 hours, hidden from everything outside. Here: a safe hour sealed in stone lets you take a short rest even where camping is too dangerous.",
    short: "Hide inside stone; rest safely.",
    fx: { color: "#8f877a", glow: "#c9b98c", cast: "nature", impact: "stone" },
    run: async (ctx) => {
      spellFxImpact(player, ctx.fx);
      if (typeof shortRest === "function") shortRest();
      s3_flavor(ctx, "You sink into the stone and rest, hidden and safe, before stepping back out.");
    },
  },
  {
    id: "nondetection", name: "Nondetection", level: 3, school: "abjuration", classes: ["bard", "ranger", "wizard"],
    range: "touch", target: "self", minutes: 480,
    noCombat: true,
    text: "For 8 hours you are hidden from divination magic: no scrying sensor can see you and no spell can locate you.",
    short: "Hidden from scrying for 8 hours.",
    fx: { color: "#6a6a8a", glow: "#c8c8e0", cast: "rune", particle: "rune" },
    run: async (ctx) => {
      ctx.lasting({ mods: {} });
      s3_flavor(ctx, "A veil settles over you. No seer's eye will find you for the next 8 hours.");
    },
  },
  {
    id: "phantom_steed", name: "Phantom Steed", level: 3, school: "illusion", classes: ["wizard"],
    range: 30, target: "none", ritual: true, minutes: 60, noCombat: true,
    text: "A quiet, horse-like creature of shadow appears and carries you for an hour at a speed of 100 ft, about 13 miles an hour.",
    short: "Ride at 100 ft speed for an hour.",
    fx: { color: "#d8d0c0", glow: "#fff7dc", cast: "spiral", particle: "star" },
    run: async (ctx) => {
      ctx.lasting({ mods: { speedBonus: Math.max(0, 100 - player.speed) } });
      fxPuffs(player.x, player.y, "#3a3440", 10, 16, 20);
      s3_flavor(ctx, "A grey shadow-horse forms beneath you and sets off at a tireless gallop.");
    },
  },
  {
    id: "plant_growth", name: "Plant Growth", level: 3, school: "transmutation", classes: ["bard", "druid", "ranger"],
    range: 150, target: "point", area: { radius: 100 },
    text: "Cast in a moment, plants in a 100-ft radius surge into a tangled thicket; every foot of movement there costs much more, and you can spare spots you choose (here, the squares around you). Cast over 8 hours, the land within half a mile is enriched and yields twice the harvest for a year.",
    short: "Overgrowth: 100-ft radius of choking brush.",
    fx: { color: "#4f8a32", glow: "#c8f090", cast: "nature", area: "vines", zone: "thorns", particle: "leaf" },
    outside: (ctx) => spellById("plant_growth").run(ctx),
    run: async (ctx) => {
      if (!ctx.inCombat) {
        s3_flavor(ctx, "You bless the soil. For a year the fields within half a mile will bear twice their usual harvest.");
        return;
      }
      const b = combatState.bounds;
      const spared = [player, ...allyFighters().map((f) => f.ent)].map((ent) => entTile(ent));
      const tiles = ctx.tiles.filter((tile) => (!b || (tile.tx >= b.x0 && tile.tx <= b.x1 && tile.ty >= b.y0 && tile.ty <= b.y1)) && !spared.some((spot) => tileGap(spot, tile) <= 1));
      ctx.zone({ tiles, difficult: true, style: "thorns", color: "#4f8a32", glow: "#c8f090", name: "Overgrowth" });
      ctx.log("Brush and briar erupt across the field.");
    },
  },
  {
    id: "protection_from_energy", name: "Protection from Energy", level: 3, school: "abjuration", classes: ["cleric", "druid", "ranger", "sorcerer", "wizard"],
    range: "touch", target: "creature", affects: "ally", conc: true, duration: 600, minutes: 60,
    text: "For an hour, a willing creature you touch resists one damage type of your choice: acid, cold, fire, lightning or thunder.",
    short: "Resist one energy type for an hour.",
    fx: { color: "#7cc8ff", glow: "#ffffff", cast: "rune", impact: "shield", particle: "spark" },
    run: async (ctx) => {
      const type = await s3_chooseEnergy("Protection from Energy", "Which energy do you ward against?", "fire");
      const look = S3_ENERGY[type];
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { resist: [type] }, name: `Protection from ${s3_cap(type)}` });
        s3_flavor(ctx, `A ${type}-proof ward settles over you for the hour.`);
        return;
      }
      const target = ctx.targets[0] || player;
      spellFxImpact(target, { ...ctx.fx, color: look.color, glow: look.glow });
      ctx.addStatus(target, "protection_from_energy", { name: `Protection from ${s3_cap(type)}`, color: look.color, mods: { resist: [type] } });
      ctx.log(`${s3_cap(ctx.nameOf(target))} ${target === player ? "are" : "is"} warded against ${type}.`);
    },
  },
  {
    id: "remove_curse", name: "Remove Curse", level: 3, school: "abjuration", classes: ["cleric", "paladin", "warlock", "wizard"],
    range: "touch", target: "creature", affects: "ally",
    text: "Your touch ends every curse on a creature.",
    short: "End all curses on a creature.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", impact: "glyph", glyph: "✚" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      spellFxImpact(target, ctx.fx);
      const curses = statusesOf(target).filter((status) => /curse|hex/.test(status.id));
      if (!curses.length) {
        if (ctx.inCombat) ctx.log(`No curse clings to ${ctx.nameOf(target)}.`);
        else s3_flavor(ctx, "Warm light washes over you; no curse clings to you.");
        return;
      }
      for (const status of curses) {
        if (status.castId) endCast(status.castId, null);
        removeStatus(target, status);
      }
      ctx.log(`The curse lifts from ${ctx.nameOf(target)}.`);
    },
  },
  {
    id: "revivify", name: "Revivify", level: 3, school: "necromancy", classes: ["cleric", "paladin"],
    range: "touch", target: "none",
    text: "You touch a creature that died within the last minute, and it returns to life with 1 hit point. It can't bring back those who died of old age or are missing vital parts.",
    short: "Restore life to one who died a minute ago.",
    fx: { color: "#9fe08a", glow: "#fffbe0", cast: "pray", impact: "heal", particle: "star" },
    blocked: () => "No one has died within the last minute.",
    run: async (ctx) => {
      ctx.log("There is no fallen companion to bring back.");
    },
  },
  {
    id: "sending", name: "Sending", level: 3, school: "evocation", classes: ["bard", "cleric", "wizard"],
    range: "self", target: "none", noCombat: true,
    text: "You send a message of up to twenty-five words to a creature you know, anywhere; it hears you, recognizes you, and can answer at once.",
    short: "A short message to anyone you know.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "mind", particle: "note" },
    outside: (ctx) => spellById("sending").run(ctx),
    run: async (ctx) => {
      const quest = (activeQuests || []).find((entry) => !entry.completed);
      s3_flavor(ctx, quest ? `You send word about "${quest.template.title}". A brief reply comes back: they are counting on you.` : "Your words leap across the miles. A familiar voice answers, glad to hear from you.");
    },
  },
  {
    id: "sleet_storm", name: "Sleet Storm", level: 3, school: "conjuration", classes: ["druid", "sorcerer", "wizard"],
    range: 150, target: "point", area: { radius: 40 }, conc: true, duration: 10, combatOnly: true,
    text: "Freezing rain and sleet lash a 40-ft-radius area for a minute. It is heavily obscured and difficult ground; a creature entering it or starting its turn there makes a Dexterity save or falls prone, and anyone concentrating must pass a Constitution save or lose their focus.",
    short: "Icy area: DEX or prone; blinds and slows.",
    fx: { color: "#cfeeff", glow: "#ffffff", cast: "frost", area: "frost", zone: "ice", particle: "snow" },
    run: async (ctx) => {
      ctx.zone({
        tiles: ctx.tiles, style: "ice", difficult: true, blocksSight: true,
        onEnter: async (ent, zone) => {
          if (!ctx.alive(ent)) return;
          fxParticles(ent.x, ent.y - 30, { color: "#cfeeff", glow: "#ffffff", particle: "snow" }, 8, 14, 20);
          if (!hasCondition(ent, "prone")) {
            const saved = await s3_zoneSave(zone, ent, "dex", { label: "Sleet Storm: keep footing" });
            if (!saved && ctx.addStatus(ent, "prone", { castId: null, quiet: false })) appendCombatLog(`${entName(ent)} ${ent === player ? "slip" : "slips"} and ${ent === player ? "fall" : "falls"} on the ice.`);
          }
          if (ent === player && player.concentration) {
            const kept = heroSavingThrow("con", ctx.dc, `Sleet Storm: concentration on ${player.concentration.name}`).success;
            await combatWait(0.3);
            if (!kept) endConcentration("The stinging sleet breaks your concentration.");
          }
        },
      });
      ctx.log("Sleet hammers down over a wide circle.");
    },
  },
  {
    id: "slow", name: "Slow", level: 3, school: "transmutation", classes: ["sorcerer", "wizard"],
    range: 120, target: "point", area: { size: 40 }, selective: true, conc: true, duration: 10, combatOnly: true,
    text: "Up to six creatures of your choice in a 40-ft cube make a Wisdom save or are slowed for a minute: half speed, −2 AC and Dexterity saves, no reactions, and only an action or a bonus action each turn. Each repeats the save at the end of its turns.",
    short: "Up to six foes: WIS save or slowed.",
    fx: { color: "#8ab0c8", glow: "#e0f0ff", cast: "mind", area: "arcane", impact: "chains", glyph: "⌛" },
    save: { ability: "wis", condition: { id: "slow", repeat: "end" } },
    run: async (ctx) => {
      ctx.targets = ctx.targets.filter((ent) => ctx.isFoe(ent)).slice(0, 6);
      if (!ctx.targets.length) {
        ctx.log("No foe stands in the area.");
        return;
      }
      await standardSpell(ctx);
    },
  },
  {
    id: "speak_with_dead", name: "Speak with Dead", level: 3, school: "necromancy", classes: ["bard", "cleric"],
    range: 10, target: "none", minutes: 10, noCombat: true,
    text: "You grant a semblance of life to a corpse, and it answers up to five questions with what it knew in life. Here the dead tell you about dangers and treasure nearby.",
    short: "Question a corpse about what lies near.",
    fx: { color: "#6fb86a", glow: "#e8ffd8", cast: "dark", particle: "skull" },
    run: async (ctx) => {
      let lines = s3_dungeonReport();
      if (!lines.length && gameMode === "world") {
        const dungeon = s3_nearestDungeon();
        lines = dungeon ? [`A dry voice rasps of ${dungeon.name}, ${s3_where(dungeon.x, dungeon.y)}, where the dead are many.`] : ["The bones you find have nothing to tell."];
      }
      if (!lines.length) lines = ["There are no remains here to question."];
      for (const line of lines) ctx.log(line);
      s3_flavor(ctx, lines[0]);
    },
  },
  {
    id: "speak_with_plants", name: "Speak with Plants", level: 3, school: "transmutation", classes: ["bard", "druid", "ranger"],
    range: "self", target: "none", minutes: 10, noCombat: true,
    text: "For 10 minutes plants within 30 ft can talk to you and tell you who has passed by in the last day. They tell you what hostile creatures roam nearby and where.",
    short: "Plants tell you who has passed.",
    fx: { color: "#8fc25a", glow: "#f0ffd0", cast: "nature", particle: "leaf", glyph: "❀" },
    run: async (ctx) => {
      if (gameMode !== "world") {
        s3_flavor(ctx, gameMode === "dungeon" ? "Only pale moss grows here; it remembers little but damp and dark." : "A potted herb tells you, at length, about the cook's temper.");
        return;
      }
      const threats = s3_hostilesAround(2);
      const text = threats.length ? `The grass whispers of ${threats.length} hostile${threats.length === 1 ? "" : "s"} nearby; a ${threats[0].kind} passed ${s3_where(threats[0].x, threats[0].y)}.` : "The grass reports nothing dangerous has passed this way all day.";
      s3_flavor(ctx, text);
    },
  },
  {
    id: "spirit_guardians", name: "Spirit Guardians", level: 3, school: "conjuration", classes: ["cleric"],
    range: "self", target: "aura", area: { radius: 15 }, conc: true, duration: 100, minutes: 10, combatOnly: true,
    text: "Guardian spirits circle you in a 15-ft radius for 10 minutes. Enemies there move at half speed, and when one enters the area or starts its turn there it makes a Wisdom save, taking 3d8 radiant, half on a save. +1d8 per slot level above 3rd.",
    short: "15-ft aura: WIS save, 3d8 radiant, half speed.",
    fx: { color: "#ffe9a8", glow: "#ffffff", cast: "pray", zone: "radiant", impact: "radiant", particle: "feather" },
    run: async (ctx) => {
      const dice = [3 + ctx.upcast, 8];
      ctx.zone({
        anchor: player, radius: 15, affects: "foes", style: "radiant",
        onEnter: async (ent, zone) => {
          if (!ctx.isFoe(ent) || !ctx.alive(ent)) return;
          fxParticles(ent.x, ent.y - 30, { color: "#ffe9a8", glow: "#ffffff", particle: "feather" }, 6, 14, 30);
          spellFxImpact(ent, { color: "#ffe9a8", glow: "#ffffff", impact: "radiant" });
          const saved = await s3_zoneSave(zone, ent, "wis");
          await s3_zoneHurt(zone, ent, dice, "radiant", saved ? 0.5 : 1);
          if (ctx.alive(ent)) ctx.addStatus(ent, "spirit_guardians_slowed", { rounds: 1, quiet: true });
        },
      });
      ctx.log("Spectral guardians wheel around you.");
    },
  },
  {
    id: "stinking_cloud", name: "Stinking Cloud", level: 3, school: "conjuration", classes: ["bard", "sorcerer", "wizard"],
    range: 90, target: "point", area: { radius: 20 }, conc: true, duration: 10, combatOnly: true,
    text: "A 20-ft sphere of yellow, nauseating gas hangs in place for a minute, blocking sight. A creature starting its turn inside makes a Constitution save or spends its turn retching. Creatures that don't breathe or are immune to poison are unaffected.",
    short: "Gas cloud: CON save or lose the turn.",
    fx: { color: "#b8c050", glow: "#eef0a0", cast: "rune", area: "cloud", zone: "poison", impact: "poison", particle: "bubble" },
    run: async (ctx) => {
      ctx.zone({
        tiles: ctx.tiles, style: "poison", blocksSight: true,
        onStart: async (ent, zone) => {
          if (!ctx.alive(ent)) return;
          if (s3_poisonProof(ent)) {
            appendCombatLog(`${entName(ent)} ${ent === player ? "ignore" : "ignores"} the stench.`);
            return;
          }
          spellFxImpact(ent, { color: "#b8c050", glow: "#eef0a0", impact: "poison" });
          const saved = await s3_zoneSave(zone, ent, "con", { tags: ["poison"] });
          if (saved) return;
          ctx.addStatus(ent, "stinking_cloud", { rounds: 1, quiet: true });
          appendCombatLog(`${entName(ent)} ${ent === player ? "double" : "doubles"} over, retching.`);
        },
      });
      ctx.log("A reeking yellow cloud rolls out over the field.");
    },
  },
  {
    id: "tongues", name: "Tongues", level: 3, school: "divination", classes: ["bard", "cleric", "sorcerer", "warlock", "wizard"],
    range: "touch", target: "self", minutes: 60, noCombat: true,
    text: "For an hour you understand any spoken language and everyone understands you. Nothing is lost in translation: advantage on Insight checks to read what people really mean.",
    short: "Understand and be understood by all.",
    fx: { color: "#ffd36b", glow: "#ffffff", cast: "mind", particle: "rune" },
    run: async (ctx) => {
      ctx.lasting({ mods: { skillAdv: ["insight"] } });
      s3_flavor(ctx, "Every voice around you becomes plain speech: advantage on Insight for the next hour.");
    },
  },
  {
    id: "vampiric_touch", name: "Vampiric Touch", level: 3, school: "necromancy", classes: ["warlock", "wizard"],
    range: "touch", target: "creature", conc: true, duration: 10, combatOnly: true,
    text: "Your hand crackles with shadow for a minute. Make a melee spell attack: 3d6 necrotic on a hit, and you regain half the damage dealt. You can repeat the attack with your action each turn. +1d6 per slot level above 3rd.",
    short: "Melee spell attack, 3d6 necrotic, heal half.",
    fx: { color: "#a01830", glow: "#ff8a9a", cast: "dark", travel: "chain", impact: "necrotic", particle: "drop" },
    sustain: {
      cost: "action", label: "Vampiric Touch", icon: "☽", target: "creature", affects: "foe", range: 5,
      text: "Vampiric Touch: melee spell attack, 3d6 necrotic, regain half.",
      run: async (ctx, choice) => s3_vampiricTouch(ctx, (choice.targets || [])[0]),
    },
    run: async (ctx) => s3_vampiricTouch(ctx, ctx.targets[0]),
  },
  {
    id: "water_breathing", name: "Water Breathing", level: 3, school: "transmutation", classes: ["druid", "ranger", "sorcerer", "wizard"],
    range: 30, target: "self", ritual: true, minutes: 1440, noCombat: true,
    text: "Up to ten willing creatures can breathe underwater for 24 hours, while still breathing air normally.",
    short: "Breathe underwater for a day.",
    fx: { color: "#6ab0e8", glow: "#e0f4ff", cast: "spiral", impact: "water", particle: "bubble" },
    run: async (ctx) => {
      ctx.lasting({ mods: {} });
      spellFxImpact(player, ctx.fx);
      s3_flavor(ctx, "Your breath turns cool and easy. You could breathe beneath the river for a whole day.");
    },
  },
  {
    id: "water_walk", name: "Water Walk", level: 3, school: "transmutation", classes: ["cleric", "druid", "ranger", "sorcerer"],
    range: 30, target: "self", ritual: true, minutes: 60, noCombat: true,
    text: "For an hour, up to ten willing creatures can walk across water and other liquids as if on firm ground. Crossing rivers, fords and slick logs becomes easy (advantage on Acrobatics).",
    short: "Walk on water for an hour.",
    fx: { color: "#4a90d8", glow: "#ffffff", cast: "nature", impact: "water", particle: "drop" },
    run: async (ctx) => {
      ctx.lasting({ mods: { skillAdv: ["acrobatics"] } });
      s3_flavor(ctx, "Water firms under your feet like packed earth: advantage on Acrobatics for the hour.");
    },
  },
  {
    id: "wind_wall", name: "Wind Wall", level: 3, school: "evocation", classes: ["druid", "ranger"],
    range: 120, target: "wall", area: { length: 50 }, conc: true, duration: 10, combatOnly: true,
    text: "A howling wall of wind 50 ft long rises for a minute. Each creature in it when it forms makes a Strength save, taking 3d8 bludgeoning, half on a save. Arrows, bolts and other missiles can't pass through it.",
    short: "50-ft wall: STR save 3d8; stops missiles.",
    fx: { color: "#e8f4ff", glow: "#ffffff", cast: "storm", area: "wind", zone: "wind", impact: "wind", particle: "leaf" },
    save: { ability: "str", dice: [3, 8], type: "bludgeoning", half: true },
    run: async (ctx) => {
      ctx.zone({ tiles: ctx.tiles, style: "wind", blocksSight: true, color: "#e8f4ff", glow: "#ffffff", name: "Wind Wall" });
      ctx.log("A roaring wall of wind tears upward; no missile will cross it.");
      await standardSpell(ctx);
    },
  },
]);
