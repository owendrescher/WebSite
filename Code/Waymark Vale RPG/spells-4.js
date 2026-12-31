"use strict";
// 4th-level spells (2014 Player's Handbook). Descriptions are written fresh for this game.

// ---------------------------------------------------------------- Statuses

registerStatus("banishment", { name: "Banished", icon: "⊗", color: "#c58cff", text: "Shunted to a harmless demiplane: can't act, move or be harmed until the spell ends.", mods: { noActions: true, noReactions: true, speedZero: true, immune: ["all"] }, onEnd: (ent) => s4_setAlpha(ent, 1) });
registerStatus("compulsion", { name: "Compelled", icon: "➜", color: "#ff8ad0", text: "Must spend its movement walking the way the caster wills. Wisdom save at the end of each of its turns.", mods: {} });
registerStatus("compulsion_spent", { name: "Compelled", icon: "➜", color: "#ff8ad0", text: "Its movement is spent going where it was told.", mods: { noMove: true }, tick: "end" });
registerStatus("confusion", { name: "Confused", icon: "?", color: "#d070ff", text: "Rolls a d10 each turn to see what it does. Wisdom save at the end of each of its turns.", mods: { noReactions: true } });
registerStatus("confusion_dazed", { name: "Bewildered", icon: "?", color: "#d070ff", text: "Lost in confusion this turn.", mods: { noActions: true, speedZero: true }, tick: "end" });
registerStatus("death_ward", { name: "Death Ward", icon: "☥", color: "#f0e6c0", text: "The next time it would drop to 0 hit points, it drops to 1 instead.", mods: {} });
registerStatus("dominate_beast_spent", { name: "Dominated", icon: "♞", color: "#e07a9a", text: "It has done its master's bidding this turn.", mods: { noActions: true }, tick: "end" });
registerStatus("fire_shield_warm", { name: "Fire Shield (warm)", icon: "♨", color: "#ff7a2f", text: "Resistance to cold. Melee attackers take 2d8 fire.", mods: { resist: ["cold"], retaliate: { dice: [2, 8], type: "fire" } } });
registerStatus("fire_shield_chill", { name: "Fire Shield (chill)", icon: "❄", color: "#9fd4ff", text: "Resistance to fire. Melee attackers take 2d8 cold.", mods: { resist: ["fire"], retaliate: { dice: [2, 8], type: "cold" } } });
registerStatus("freedom_of_movement", { name: "Freedom of Movement", icon: "⇶", color: "#9ad8a8", text: "Can't be paralyzed, restrained or grappled by magic or force.", mods: {} });
registerStatus("aura_of_life", { name: "Aura of Life", icon: "✚", color: "#9fe08a", text: "Resistance to necrotic damage.", mods: { resist: ["necrotic"] } });
registerStatus("aura_of_purity", { name: "Aura of Purity", icon: "❂", color: "#e8f4ff", text: "Resistance to poison, and advantage on the Constitution saves that ward off poison, paralysis and stunning.", mods: { resist: ["poison"], saveAdv: ["con"] } });
registerStatus("otilukes_resilient_sphere", { name: "Resilient Sphere", icon: "◯", color: "#7cf0ff", text: "Sealed in a shimmering sphere: nothing gets in or out, and nothing can harm it.", mods: { noActions: true, noReactions: true, speedZero: true, immune: ["all"] }, onEnd: (ent) => { ent.untargetable = false; } });
registerStatus("polymorph", { name: "Polymorphed", icon: "✿", color: "#e0b457", text: "Turned into a toad. Its toad body has 1 hit point; when that is gone it changes back.", mods: { noActions: true, noReactions: true }, onEnd: (ent) => s4_revertPolymorph(ent, false) });
registerStatus("staggering_smite", { name: "Staggering Smite", icon: "✺", color: "#d68cff", text: "Your next weapon hit deals 4d6 psychic and may leave the target reeling.", mods: { weaponHit: { dice: [4, 6], type: "psychic", once: true, onHit: (ctx, target, status) => s4_staggerRider(ctx, target, status) } } });
registerStatus("staggering_smite_reeling", { name: "Staggered", icon: "✺", color: "#d68cff", text: "Disadvantage on attacks and ability checks, and no reactions.", mods: { attackDis: "staggered", checkDis: true, noReactions: true }, tick: "end" });
registerStatus("stoneskin", { name: "Stoneskin", icon: "▦", color: "#8f877a", text: "Skin hard as stone: resistance to nonmagical bludgeoning, piercing and slashing.", mods: { resist: ["nonmagical"] } });

// ---------------------------------------------------------------- Helpers for this file

function s4_setAlpha(ent, alpha) {
  if (combatState && typeof actorFx === "function" && ent) actorFx(ent).alpha = alpha;
}

// Asks the player to pick one option; "Not now" falls back to the first.
async function s4_choose(title, text, options) {
  const value = await askReaction({ title, text, options, free: true });
  return value ?? options[0].value;
}

// A tiny zone that rides on one creature, so a spell can act at the start or end of its turns.
function s4_turnHook(ctx, ent, hooks) {
  return ctx.zone({ anchor: ent, radius: 0, includeCenter: true, style: hooks.style || "glyph", name: hooks.name || ctx.spell.name, onStart: hooks.onStart, onEnd: hooks.onEnd });
}

// A buff that lasts beyond the fight on the hero (a lasting entry plus a status kept between fights).
function s4_buff(ctx, target, id, options = {}) {
  const minutes = options.minutes || ctx.spell.minutes || 60;
  const def = statusDef(id) || {};
  if (target === player) {
    removeStatus(player, id, { quiet: true });
    ctx.lasting({ mods: options.lastingMods || def.mods || {}, minutes, name: options.name || ctx.spell.name });
    const status = addStatus(player, id, { source: player, castId: ctx.castId, color: ctx.fx.color, name: options.name, mods: options.mods, data: options.data });
    if (status) status.lasting = true;
    const record = ctx.record();
    if (record) record.keepAfterFight = true;
    return status;
  }
  return ctx.addStatus(target, id, { name: options.name, mods: options.mods, data: options.data });
}

function s4_say(ctx, text) {
  ctx.log(text);
  ctx.note(text);
}

function s4_where(x, y) {
  const way = compassBetween(player.x, player.y, x, y);
  return `${travelDistanceText(Math.hypot(x - player.x, y - player.y))} ${way.name} ${way.arrow}`;
}

// Hostile creatures around the hero outside a fight, nearest first.
function s4_hostilesNear(radius) {
  const list = [];
  if (gameMode === "dungeon" && dungeonState) {
    for (const hostile of dungeonState.hostiles || []) {
      if (!hostile.defeated) list.push(hostile);
    }
  } else if (gameMode === "world") {
    for (const chunk of chunks.values()) {
      for (const hostile of chunk.hostiles || []) {
        if (!hostile.defeated) list.push(hostile);
      }
    }
  }
  return list
    .map((hostile) => ({ hostile, d: Math.hypot(hostile.x - player.x, hostile.y - player.y) }))
    .filter((entry) => entry.d <= radius)
    .sort((a, b) => a.d - b.d);
}

function s4_npcsNear(radius) {
  const list = [];
  if (gameMode !== "world") return list;
  for (const chunk of chunks.values()) {
    for (const npc of chunk.npcs || []) list.push(npc);
  }
  return list
    .map((npc) => ({ npc, d: Math.hypot(npc.x - player.x, npc.y - player.y) }))
    .filter((entry) => entry.d <= radius)
    .sort((a, b) => a.d - b.d);
}

const S4_FEET = TILE / GRID_FEET; // pixels per foot

// A spell attack made from somewhere other than the hero (a hound, a guardian).
async function s4_spellStrike(ctx, from, target, dice, type, label) {
  const edges = statusAttackEdges(from, target, 1, false);
  const adv = edges.adv.length > 0;
  const dis = edges.dis.length > 0;
  const a = 1 + Math.floor(Math.random() * 20);
  const b = 1 + Math.floor(Math.random() * 20);
  const roll = adv === dis ? a : adv ? Math.max(a, b) : Math.min(a, b);
  const total = roll + ctx.attackBonus;
  const ac = target === player ? heroEffectiveAc() : foeEffectiveAc(target);
  const hit = roll !== 1 && (roll === 20 || total >= ac);
  const crit = roll === 20 || (hit && statusMods(target).meleeCrit);
  showDiceRoll({ roll, bonus: ctx.attackBonus, total, dc: ac, success: hit, label }, { reason: `${label} attacks ${ctx.nameOf(target)}`, breakdown: `${roll}${modText(ctx.attackBonus)} = ${total} vs AC ${ac}` });
  await ctx.wait(0.35);
  if (!hit) {
    if (target !== player) actorDodge(target);
    ctx.log(`${label} misses ${ctx.nameOf(target)}.`);
    return 0;
  }
  spellFxImpact(target, ctx.fx);
  const amount = rollDicePlain(dice[0] * (crit ? 2 : 1), dice[1]);
  const dealt = await ctx.hurt(target, amount, type, { crit });
  ctx.log(`${crit ? "Critical! " : ""}${label} hits ${ctx.nameOf(target)} for ${dealt} ${type}.`);
  return dealt;
}

// Polymorph: the toad shape is a cushion of temporary hit points over the creature's own.
function s4_revertPolymorph(ent, dropped) {
  const form = ent?.polymorphed;
  if (!form) return;
  delete ent.polymorphed;
  ent.ac = form.ac;
  ent.attackBonus = form.attackBonus;
  ent.damage = form.damage;
  ent.tempHp = 0;
  removeStatus(ent, "polymorph", { quiet: true });
  if (combatState && ent.x !== undefined) {
    fxBurst(ent.x, ent.y - 20, ["#e0b457", "#fff7dc"], 16, 80);
    fxFloat("True form", "#e0b457", ent.x, ent.y - 60, 14);
    appendCombatLog(`${entName(ent)} ${dropped ? "is knocked out of its toad shape" : "shifts back into its true form"}.`);
  }
}

function s4_spendDeathWard(ent) {
  const ward = statusesOf(ent).find((status) => status.id === "death_ward");
  if (!ward) return false;
  removeStatus(ent, ward, { quiet: true });
  if (ent === player && ward.castId) endCast(ward.castId, null);
  if (ent.x !== undefined) fxFloat("Death Ward!", "#f0e6c0", ent.x, ent.y - 70, 16);
  const text = `Death Ward flares: ${ent === player ? "you stay" : `${entName(ent)} stays`} on your feet with 1 hit point.`;
  if (combatState) appendCombatLog(text);
  else logEvent("Magic", text);
  return true;
}

// Death Ward and Polymorph hook into damage here: every hit on anyone passes through absorbTempHp.
const s4_baseAbsorbTempHp = absorbTempHp;
absorbTempHp = function s4AbsorbTempHp(ent, damage) {
  const left = s4_baseAbsorbTempHp(ent, damage);
  if (ent && ent !== player && ent.polymorphed && damage > 0 && (ent.tempHp || 0) <= 0) s4_revertPolymorph(ent, true);
  const hp = ent === player ? player.hp : ent?.hp;
  if (left > 0 && hp > 0 && left >= hp && s4_spendDeathWard(ent)) return hp - 1;
  return left;
};

async function s4_staggerRider(ctx, target, status) {
  if (target && target.hp > 0) {
    const saved = ctx.save(target, "wis", { label: "Staggering Smite" });
    if (!saved) {
      addStatus(target, "staggering_smite_reeling", { source: player, rounds: 1, castId: null });
      appendCombatLog(`${entName(target)} reels from the blow: disadvantage on attacks and checks, and no reactions.`);
    } else appendCombatLog(`${entName(target)} shakes off the psychic jolt.`);
  }
  if (status?.castId) endCast(status.castId, null);
}

const S4_EXTRAPLANAR = ["aberration", "celestial", "elemental", "fey", "fiend"];

async function s4_conjure(ctx, defs) {
  const anchor = ctx.point || entTile(player);
  const tiles = ctx.freeTilesNear(anchor, defs.length);
  let made = 0;
  for (let i = 0; i < defs.length; i += 1) {
    const fighter = await ctx.summon(defs[i], tiles[i] || anchor);
    if (fighter) made += 1;
  }
  return made;
}

function s4_conjureMultiplier(ctx) {
  return ctx.level >= 8 ? 3 : ctx.level >= 6 ? 2 : 1;
}

async function s4_poisonRider(target, dc, dice, label) {
  if (!target || target.hp <= 0) return;
  const saved = target === player ? heroSavingThrow("con", dc, label, { tags: ["poison"] }).success : foeSavingThrow(target, "con", dc, label).saved;
  const amount = rollDicePlain(dice[0], dice[1]);
  const dealt = await hurtCreature(target, saved ? Math.floor(amount / 2) : amount, "poison", { label });
  appendCombatLog(`${label}: ${entName(target)} takes ${dealt} poison.`);
}

// ---------------------------------------------------------------- Spells

defineSpells([
  {
    id: "arcane_eye", name: "Arcane Eye", level: 4, school: "divination", classes: ["wizard"],
    range: 30, target: "none", conc: true, minutes: 60, noCombat: true,
    text: "You create an invisible eye that floats where you send it for up to an hour, seeing in every direction and in the dark. It scouts the land around you, marking places on your map and spotting who lurks nearby.",
    short: "Scout ahead: reveal nearby places and hostiles.",
    fx: { color: "#8fd0ff", glow: "#ffffff", cast: "mind", impact: "glyph", glyph: "◉", particle: "star" },
    outside: async (ctx) => {
      fxGlyph(player.x, player.y - 70, "◉", ctx.fx, { size: 30, life: 1.6 });
      const found = gameMode === "world" ? revealMapAround(player.x, player.y, 2) : 0;
      const seen = s4_hostilesNear(CHUNK_SIZE * 2).slice(0, 3);
      const parts = [];
      if (gameMode === "world") parts.push(found ? `The eye charts ${found} new place${found === 1 ? "" : "s"} on your map.` : "The eye finds nothing new to mark on your map.");
      parts.push(seen.length ? `It spies ${seen.map((e) => `${e.hostile.kind || e.hostile.name} (${s4_where(e.hostile.x, e.hostile.y)})`).join(", ")}.` : "It sees no one hostile nearby.");
      s4_say(ctx, parts.join(" "));
      ctx.lasting({ mods: {}, minutes: 60 });
    },
  },
  {
    id: "aura_of_life", name: "Aura of Life", level: 4, school: "abjuration", classes: ["paladin"],
    range: "self", target: "self", conc: true, duration: 100, minutes: 10,
    text: "Life-giving energy radiates 30 ft from you for 10 minutes. You and your allies resist necrotic damage, and none of you can have your hit point maximum reduced.",
    short: "You and allies resist necrotic.",
    fx: { color: "#9fe08a", glow: "#f4ffe8", cast: "pray", impact: "heal", particle: "leaf", glyph: "✚" },
    run: async (ctx) => {
      s4_buff(ctx, player, "aura_of_life");
      spellFxImpact(player, ctx.fx);
      if (ctx.inCombat) {
        for (const ally of allyFighters()) {
          if (ctx.gap(player, ally.ent) <= 30) ctx.addStatus(ally.ent, "aura_of_life");
        }
      }
      ctx.log("A warm green aura surrounds you: you and your allies resist necrotic damage.");
    },
  },
  {
    id: "aura_of_purity", name: "Aura of Purity", level: 4, school: "abjuration", classes: ["paladin"],
    range: "self", target: "self", conc: true, duration: 100, minutes: 10,
    text: "A cleansing aura spreads 30 ft from you for 10 minutes. You and your allies can't catch disease, resist poison damage, and have advantage on saves against being poisoned, paralyzed or stunned and the like.",
    short: "Resist poison; advantage against crippling conditions.",
    fx: { color: "#e8f4ff", glow: "#ffffff", cast: "pray", impact: "shield", particle: "feather" },
    run: async (ctx) => {
      s4_buff(ctx, player, "aura_of_purity");
      spellFxImpact(player, ctx.fx);
      if (ctx.inCombat) {
        for (const ally of allyFighters()) {
          if (ctx.gap(player, ally.ent) <= 30) ctx.addStatus(ally.ent, "aura_of_purity");
        }
      }
      ctx.log("A clean white light washes around you: poison and sickness find no purchase.");
    },
  },
  {
    id: "banishment", name: "Banishment", level: 4, school: "abjuration", classes: ["cleric", "paladin", "sorcerer", "warlock", "wizard"],
    range: 60, target: "creatures", count: 1, conc: true, duration: 10, combatOnly: true,
    text: "You try to send a creature to another plane: Charisma save or it vanishes into a harmless demiplane, helpless, for as long as you concentrate (up to a minute). A creature from another plane that stays gone the full minute never comes back. One more target per slot level above 4th.",
    short: "CHA save or banished while you concentrate.",
    fx: { color: "#c58cff", glow: "#ffffff", cast: "rune", travel: "ray", impact: "force", glyph: "⊗", particle: "rune" },
    upcast: { targets: 1 },
    save: {
      ability: "cha",
      onFail: async (ctx, target) => {
        const status = ctx.addStatus(target, "banishment");
        if (!status) return;
        s4_setAlpha(target, 0.12);
        fxSwirl(target.x, target.y - 20, ctx.fx, { radius: 30, inward: true, life: 0.7 });
        ctx.log(`${ctx.nameOf(target)} winks out of existence.`);
        ctx.shared.banished ||= [];
        ctx.shared.banished.push(target);
        const record = ctx.record();
        if (record && !record.onEnd) {
          record.onEnd = (rec) => {
            for (const ent of ctx.shared.banished || []) {
              s4_setAlpha(ent, 1);
              if (rec.rounds <= 0 && S4_EXTRAPLANAR.includes(creatureType(ent)) && ent.hp > 0) {
                ent.hp = 0;
                if (combatState) appendCombatLog(`${entName(ent)} stays on its home plane for good.`);
              } else if (ent.hp > 0 && combatState) appendCombatLog(`${entName(ent)} reappears.`);
            }
          };
        }
      },
    },
  },
  {
    id: "blight", name: "Blight", level: 4, school: "necromancy", classes: ["druid", "sorcerer", "warlock", "wizard"],
    range: 30, target: "creature", combatOnly: true,
    only: (ent) => !["undead", "construct"].includes(creatureType(ent)), onlyText: "Blight has no hold on undead or constructs.",
    text: "Necrotic energy drains the moisture from a living creature: Constitution save, 8d8 necrotic, half on a success. Undead and constructs are untouched. +1d8 per slot level above 4th.",
    short: "CON save, 8d8 necrotic (half on save).",
    fx: { color: "#6b7a3a", glow: "#c9d88a", cast: "dark", travel: "wave", impact: "necrotic", particle: "leaf" },
    upcast: { dice: 1 },
    save: { ability: "con", dice: [8, 8], type: "necrotic", half: true, only: (ctx, target) => !["undead", "construct"].includes(ctx.type(target)) },
  },
  {
    id: "compulsion", name: "Compulsion", level: 4, school: "enchantment", classes: ["bard"],
    range: "self", target: "aura", area: { radius: 30 }, selective: true, conc: true, duration: 10, combatOnly: true,
    text: "Foes within 30 ft who hear you must make a Wisdom save or be compelled: on each of their turns they spend all their movement walking away from you before they act. They repeat the save at the end of each of their turns.",
    short: "WIS save or foes march away from you each turn.",
    fx: { color: "#ff8ad0", glow: "#fff0fa", cast: "mind", area: "sound", impact: "charm", particle: "heart", glyph: "➜" },
    run: async (ctx) => {
      for (const target of ctx.targets) {
        if (!ctx.alive(target) || target === player) continue;
        spellFxImpact(target, ctx.fx);
        const saved = ctx.save(target, "wis", { tags: ["charm"] });
        await ctx.wait(0.25);
        if (saved) {
          ctx.log(`${ctx.nameOf(target)} ignores the compulsion.`);
          continue;
        }
        const status = ctx.addStatus(target, "compulsion", { save: { ability: "wis", dc: ctx.dc, when: "end" } });
        if (!status) continue;
        const hook = s4_turnHook(ctx, target, {
          style: "pattern",
          onStart: async (ent, zone) => {
            if (!statusesOf(ent).includes(status)) {
              removeZone(zone);
              return;
            }
            const f = fighterOf(ent);
            if (!f) return;
            const moved = await pushCreature(ent, effectiveSpeed(ent, f.speed || 30), entTile(player));
            ctx.addStatus(ent, "compulsion_spent", { rounds: 1 });
            ctx.log(`${entName(ent)} is compelled away from you${moved ? ` (${moved} ft)` : ", but is blocked"}.`);
          },
        });
        status.onEnd = () => removeZone(hook);
        ctx.log(`${ctx.nameOf(target)} is compelled.`);
      }
    },
  },
  {
    id: "confusion", name: "Confusion", level: 4, school: "enchantment", classes: ["bard", "druid", "sorcerer", "wizard"],
    range: 90, target: "point", area: { radius: 10 }, conc: true, duration: 10, combatOnly: true,
    text: "Creatures in a 10-ft-radius sphere must make a Wisdom save or be confused. Each turn a confused creature rolls a d10: on a 1 it wanders off, on 2–6 it does nothing, on 7–8 it attacks a random creature within reach, on 9–10 it acts normally. It repeats the save at the end of each of its turns. Radius +5 ft per slot level above 4th.",
    short: "WIS save or confused: random behaviour each turn.",
    fx: { color: "#d070ff", glow: "#ffe0ff", cast: "spiral", area: "pattern", impact: "psychic", glyph: "?", zone: "pattern" },
    run: async (ctx) => {
      let targets = ctx.targets;
      if (ctx.upcast && ctx.point) {
        const tiles = ctx.sphere(ctx.point, 10 + 5 * ctx.upcast).filter((tile) => !combatTerrain(tile.tx, tile.ty).blocked);
        fxTiles(tiles, ctx.fx, { style: "pattern" });
        targets = ctx.creaturesIn(tiles);
      }
      for (const target of targets) {
        if (!ctx.alive(target)) continue;
        spellFxImpact(target, ctx.fx);
        const saved = ctx.save(target, "wis");
        await ctx.wait(0.25);
        if (saved) {
          ctx.log(`${ctx.nameOf(target)} keeps its wits.`);
          continue;
        }
        const status = ctx.addStatus(target, "confusion", { save: { ability: "wis", dc: ctx.dc, when: "end" } });
        if (!status) continue;
        const hook = s4_turnHook(ctx, target, { style: "pattern", onStart: (ent, zone) => s4_confusedTurn(ctx, ent, zone, status) });
        status.onEnd = () => removeZone(hook);
        ctx.log(`${ctx.nameOf(target)} ${target === player ? "are" : "is"} confused.`);
      }
    },
  },
  {
    id: "conjure_minor_elementals", name: "Conjure Minor Elementals", level: 4, school: "conjuration", classes: ["druid", "wizard"],
    range: 90, target: "tile", conc: true, minutes: 60, combatOnly: true,
    text: "You call up minor elementals that fight at your side for up to an hour: here, four mephits of fire, ice, dust or mud. Twice as many with a 6th-level slot, three times with an 8th.",
    short: "Summon four mephits.",
    fx: { color: "#ff8a3c", glow: "#ffd479", cast: "rune", particle: "ember", glyph: "✹" },
    run: async (ctx) => {
      const kinds = {
        magma: { name: "Magma Mephit", hp: 22, ac: 11, attackBonus: 3, damage: [2, 4, 1], type: "fire", color: "#ff7a2f", glow: "#ffd08a", immune: ["fire", "poison"], vulnerable: ["cold"] },
        ice: { name: "Ice Mephit", hp: 21, ac: 11, attackBonus: 3, damage: [2, 4, 1], type: "cold", color: "#9fd4ff", glow: "#ffffff", immune: ["cold", "poison"], vulnerable: ["fire"] },
        dust: { name: "Dust Mephit", hp: 17, ac: 12, attackBonus: 4, damage: [1, 4, 2], type: "slashing", color: "#c9b98c", glow: "#fff2c0", immune: ["poison"], vulnerable: ["fire"] },
        mud: { name: "Mud Mephit", hp: 27, ac: 11, attackBonus: 3, damage: [1, 6, 1], type: "bludgeoning", color: "#7a5a3a", glow: "#c9a35b", immune: ["poison"], vulnerable: [] },
      };
      const pick = await s4_choose("Conjure Minor Elementals", "Which elementals answer your call?", [
        { value: "magma", label: "Magma mephits (fire)" },
        { value: "ice", label: "Ice mephits (cold)" },
        { value: "dust", label: "Dust mephits" },
        { value: "mud", label: "Mud mephits" },
      ]);
      const k = kinds[pick] || kinds.magma;
      const count = 4 * s4_conjureMultiplier(ctx);
      const defs = Array.from({ length: count }, () => ({
        name: k.name, hp: k.hp, ac: k.ac, attackBonus: k.attackBonus, damage: k.damage, type: k.type, speed: 30, flies: true,
        look: "elemental", lookOptions: { color: k.color, glow: k.glow }, creature: "elemental", immune: k.immune, condImmune: ["poisoned"],
        saves: { str: -1, dex: 1, con: 1, int: -2, wis: 0, cha: 0 },
      }));
      const made = await s4_conjure(ctx, defs);
      ctx.log(`${made} ${k.name}${made === 1 ? "" : "s"} burst into being at your call.`);
    },
  },
  {
    id: "conjure_woodland_beings", name: "Conjure Woodland Beings", level: 4, school: "conjuration", classes: ["druid", "ranger"],
    range: 60, target: "tile", conc: true, minutes: 60, combatOnly: true,
    text: "Fey creatures step out of the green to fight for you for up to an hour: two dryads, four satyrs or eight blink dogs. Twice as many with a 6th-level slot, three times with an 8th.",
    short: "Summon fey allies.",
    fx: { color: "#b7f08a", glow: "#ffffff", cast: "nature", particle: "leaf", glyph: "❦" },
    run: async (ctx) => {
      const kinds = {
        dryad: { n: 2, name: "Dryad", hp: 22, ac: 11, attackBonus: 6, damage: [1, 8, 4], type: "bludgeoning", color: "#8fc25a" },
        satyr: { n: 4, name: "Satyr", hp: 31, ac: 14, attackBonus: 3, damage: [2, 4, 1], type: "bludgeoning", color: "#c9a35b" },
        blink: { n: 8, name: "Blink Dog", hp: 22, ac: 13, attackBonus: 3, damage: [1, 6, 1], type: "piercing", color: "#e8d870" },
      };
      const pick = await s4_choose("Conjure Woodland Beings", "Which fey come to your aid?", [
        { value: "dryad", label: "Two dryads" },
        { value: "satyr", label: "Four satyrs" },
        { value: "blink", label: "Eight blink dogs" },
      ]);
      const k = kinds[pick] || kinds.dryad;
      const count = k.n * s4_conjureMultiplier(ctx);
      const defs = Array.from({ length: count }, () => ({
        name: k.name, hp: k.hp, ac: k.ac, attackBonus: k.attackBonus, damage: k.damage, type: k.type, speed: k.name === "Blink Dog" ? 40 : 30,
        look: "fey", lookOptions: { color: k.color, glow: "#ffffff" }, creature: "fey", saves: { str: 0, dex: 2, con: 0, int: 0, wis: 2, cha: 2 },
      }));
      const made = await s4_conjure(ctx, defs);
      ctx.log(`${made} ${k.name}${made === 1 ? "" : "s"} step out of the green to fight beside you.`);
    },
  },
  {
    id: "control_water", name: "Control Water", level: 4, school: "transmutation", classes: ["cleric", "druid", "wizard"],
    range: 300, target: "point", area: { size: 20 }, conc: true, duration: 100, minutes: 10,
    text: "You command water in a large area for up to 10 minutes: flood it, part it, redirect its flow, or spin a whirlpool. In a fight, a churning vortex fills the area: hard going, and a creature that enters or starts its turn there makes a Strength save or takes 2d8 bludgeoning and is dragged 10 ft toward the centre.",
    short: "A whirlpool: STR save or 2d8 and pulled in.",
    fx: { color: "#4a90d8", glow: "#bfe4ff", cast: "spiral", area: "water", zone: "water", impact: "water", particle: "drop" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        s4_say(ctx, "The nearby water heaves and obeys you: it rises, parts, or turns its current at your gesture for the next ten minutes.");
        ctx.lasting({ mods: {}, minutes: 10 });
        return;
      }
      const center = ctx.point;
      const churn = async (ent) => {
        if (!ctx.alive(ent)) return;
        spellFxImpact(ent, ctx.fx);
        const saved = ctx.save(ent, "str", { label: "Whirlpool" });
        if (saved) {
          ctx.log(`${ctx.nameOf(ent)} fights the current.`);
          return;
        }
        const dealt = await ctx.hurt(ent, rollDicePlain(2, 8), "bludgeoning");
        ctx.log(`The whirlpool batters ${ctx.nameOf(ent)} for ${dealt}.`);
        if (ctx.alive(ent)) await ctx.push(ent, 10, { from: center, pull: true });
      };
      const zone = ctx.zone({ tiles: ctx.tiles, difficult: true, style: "water", onEnter: churn });
      for (const target of ctx.targets) {
        zone.hits.set(target, combatState.turnSerial || 0);
        await churn(target);
      }
      ctx.log("Water surges up and spins into a roaring whirlpool.");
    },
  },
  {
    id: "death_ward", name: "Death Ward", level: 4, school: "abjuration", classes: ["cleric", "paladin"],
    range: "touch", target: "creature", affects: "ally", minutes: 480,
    text: "You touch a creature and ward it against death for 8 hours. The first time it would drop to 0 hit points, it drops to 1 instead, and the spell ends.",
    short: "The next fatal blow leaves 1 HP instead.",
    fx: { color: "#f0e6c0", glow: "#ffffff", cast: "pray", impact: "glyph", glyph: "☥" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      spellFxImpact(target, ctx.fx);
      s4_buff(ctx, target, "death_ward", { minutes: 480 });
      ctx.log(`A pale ankh glows over ${ctx.nameOf(target)}: death will be turned aside once.`);
    },
  },
  {
    id: "dimension_door", name: "Dimension Door", level: 4, school: "conjuration", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 500, target: "tile",
    text: "You step through a door in space and appear at a spot you choose up to 500 ft away. A willing creature next to you may come along. Outside a fight you leap up to 500 ft the way you are facing.",
    short: "Teleport up to 500 ft, bringing an adjacent ally.",
    fx: { color: "#7a5cff", glow: "#e6dcff", cast: "spiral", impact: "glyph", glyph: "▯", particle: "star" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        if (gameMode !== "world") {
          s4_say(ctx, "The door opens on solid stone in every direction: there is nowhere safe to step here.");
          return;
        }
        const v = directionVectors[player.facing] || directionVectors.down;
        const sx = snapToTileCenter(player.x);
        const sy = snapToTileCenter(player.y);
        let spot = null;
        for (let step = 100; step >= 2; step -= 1) {
          const x = sx + v.x * TILE * step;
          const y = sy + v.y * TILE * step;
          if (!isBlocked(x, y)) {
            spot = { x, y, step };
            break;
          }
        }
        if (!spot) {
          s4_say(ctx, "There is no open ground ahead to step out onto.");
          return;
        }
        fxSwirl(player.x, player.y - 16, ctx.fx, { radius: 26, inward: true, life: 0.5 });
        player.x = player.fromX = player.targetX = spot.x;
        player.y = player.fromY = player.targetY = spot.y;
        player.moving = false;
        snapCamera();
        fxSwirl(player.x, player.y - 16, ctx.fx, { radius: 26, inward: false, life: 0.5 });
        s4_say(ctx, `You step through a door of violet light and come out ${spot.step * GRID_FEET} ft ahead.`);
        return;
      }
      const tile = ctx.point;
      const companion = allyFighters().find((f) => ctx.gap(player, f.ent) <= 5);
      const moved = await ctx.teleport(player, tile);
      if (!moved) {
        ctx.log("The door won't open onto that square.");
        return;
      }
      ctx.log("You step through a door in space.");
      if (companion && fighterAlive(companion)) {
        const spot = ctx.freeTilesNear(tile, 1)[0];
        if (spot && (await ctx.teleport(companion.ent, spot))) ctx.log(`${companion.ent.kind} comes through with you.`);
      }
    },
  },
  {
    id: "divination", name: "Divination", level: 4, school: "divination", classes: ["cleric"],
    range: "self", target: "none", ritual: true, noCombat: true,
    text: "You ask your god about a goal or event in the coming week and receive a short, truthful omen. Here: the gods point you toward an unexplored place of danger and tell you how deadly it is.",
    short: "An omen: where danger waits, and how much.",
    fx: { color: "#ffe9a8", glow: "#ffffff", cast: "pray", particle: "rune" },
    outside: async (ctx) => {
      fxPillar(player.x, player.y, { color: "#ffe9a8", glow: "#ffffff" }, { width: 20, height: 160, life: 0.9 });
      if (gameMode !== "world") {
        s4_say(ctx, `The answer comes as a whisper: "The danger here is ${dangerLabel().toLowerCase()}. Tread as if every door is watched."`);
        return;
      }
      const unexplored = () => Object.entries(worldMemory.seen || {})
        .filter(([id, seen]) => seen.k === "dungeon" && !worldMemory.sites?.[id])
        .map(([id, seen]) => ({ id, seen, d: Math.hypot(seen.x - player.x, seen.y - player.y) }))
        .sort((a, b) => a.d - b.d);
      let list = unexplored();
      if (!list.length) {
        revealMapAround(player.x, player.y, 5);
        list = unexplored();
      }
      const here = `Here the land is ${dangerLabel().toLowerCase()} danger.`;
      if (!list.length) {
        s4_say(ctx, `The omen is quiet about hidden places. ${here}`);
        return;
      }
      const best = list[0].seen;
      const label = DANGER_LABELS[dangerTierAt(best.x, best.y)].toLowerCase();
      s4_say(ctx, `An omen: ${best.n || "a dark place below the earth"} waits ${s4_where(best.x, best.y)}, and its danger is ${label}. ${here} (It is marked on your map.)`);
    },
  },
  {
    id: "dominate_beast", name: "Dominate Beast", level: 4, school: "enchantment", classes: ["druid", "sorcerer"],
    range: 60, target: "creature", conc: true, duration: 10, combatOnly: true,
    only: (ent) => creatureType(ent) === "beast", onlyText: "Only a beast can be dominated.",
    text: "You seize the mind of a beast: Wisdom save (with advantage if you are fighting it) or it is charmed and fights for you, turning on your foes each turn. Each time it takes damage it gets another save. Lasts up to a minute (longer with higher slots).",
    short: "WIS save or a beast fights for you.",
    fx: { color: "#e07a9a", glow: "#ffe0ea", cast: "mind", travel: "chain", impact: "charm", glyph: "♞" },
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      if (ctx.type(target) !== "beast") {
        ctx.log(`${ctx.nameOf(target)} is no beast; the spell slides off.`);
        return;
      }
      await spellFxTravel(ctx, target, false, true);
      spellFxImpact(target, ctx.fx);
      const saved = ctx.save(target, "wis", { tags: ["charm"], adv: true });
      await ctx.wait(0.4);
      if (saved) {
        ctx.log(`${ctx.nameOf(target)} shakes its head and resists.`);
        return;
      }
      const status = ctx.addStatus(target, "charmed", { name: "Dominated", icon: "♞", save: { ability: "wis", dc: ctx.dc, when: "damage" }, data: { saveOnDamage: true } });
      if (!status) {
        ctx.log(`${ctx.nameOf(target)} can't be charmed.`);
        return;
      }
      const hook = s4_turnHook(ctx, target, {
        style: "glyph",
        onStart: async (ent, zone) => {
          if (!statusesOf(ent).includes(status)) {
            removeZone(zone);
            return;
          }
          const f = fighterOf(ent);
          if (!f) return;
          const foes = aliveFoeFighters().filter((other) => other !== f).sort((a, b) => fighterGap(f, a) - fighterGap(f, b));
          let foe = foes[0];
          if (!foe) {
            ctx.log(`${entName(ent)} waits for your command.`);
          } else {
            if (fighterGap(f, foe) > 1) await pushCreature(ent, effectiveSpeed(ent, f.speed || 30), fighterTile(foe), { pull: true });
            if (fighterAlive(foe) && fighterAlive(f) && fighterGap(f, foe) <= 1) {
              ctx.log(`At your will, ${entName(ent)} turns on ${foe.ent.kind}.`);
              await foeAttack(f, { target: foe });
            } else ctx.log(`${entName(ent)} prowls toward ${foe.ent.kind}.`);
          }
          if (fighterAlive(f)) ctx.addStatus(ent, "dominate_beast_spent", { rounds: 1 });
        },
      });
      status.onEnd = () => removeZone(hook);
      ctx.log(`${ctx.nameOf(target)} bows to your will.`);
    },
  },
  {
    id: "evards_black_tentacles", name: "Evard's Black Tentacles", level: 4, school: "conjuration", classes: ["wizard"],
    range: 90, target: "point", area: { size: 20 }, conc: true, duration: 10, combatOnly: true,
    text: "Writhing black tentacles fill a 20-ft square, which becomes difficult terrain. A creature caught there when you cast it, or that enters or starts its turn there, makes a Dexterity save or takes 3d6 bludgeoning and is restrained. A restrained creature that starts its turn there takes 3d6 again; it can spend its action on a Strength check to tear free.",
    short: "DEX save or 3d6 and restrained; difficult terrain.",
    fx: { color: "#2a1838", glow: "#8a5ab8", cast: "dark", area: "vines", zone: "thorns", impact: "chains" },
    run: async (ctx) => {
      const grab = async (ent) => {
        if (!ctx.alive(ent)) return;
        const held = statusesOf(ent).find((status) => status.id === "restrained" && status.castId === ctx.castId);
        if (held) {
          const dealt = await ctx.hurt(ent, rollDicePlain(3, 6), "bludgeoning");
          ctx.log(`The tentacles crush ${ctx.nameOf(ent)} for ${dealt}.`);
          return;
        }
        spellFxImpact(ent, ctx.fx);
        const saved = ctx.save(ent, "dex");
        if (saved) {
          ctx.log(`${ctx.nameOf(ent)} slips between the tentacles.`);
          return;
        }
        const dealt = await ctx.hurt(ent, rollDicePlain(3, 6), "bludgeoning");
        if (ctx.alive(ent)) ctx.addStatus(ent, "restrained", { name: "Black Tentacles", data: { escape: ctx.dc, escapeAbility: "str" } });
        ctx.log(`Tentacles seize ${ctx.nameOf(ent)}: ${dealt} bludgeoning, and restrained.`);
      };
      const zone = ctx.zone({ tiles: ctx.tiles, difficult: true, style: "thorns", color: "#3a2050", glow: "#8a5ab8", onEnter: grab });
      for (const target of ctx.targets) {
        zone.hits.set(target, combatState.turnSerial || 0);
        await grab(target);
      }
    },
  },
  {
    id: "fabricate", name: "Fabricate", level: 4, school: "transmutation", classes: ["wizard"],
    range: 120, target: "none", noCombat: true,
    text: "You turn raw materials into finished goods of the same stuff: timber into a bridge, flax into rope, wood into a staff. Fine work like weapons and armor needs the right tools. Here: you shape fallen timber into a sound quarterstaff.",
    short: "Turn raw timber into a quarterstaff.",
    fx: { color: "#e0b457", glow: "#fff2c0", cast: "rune", particle: "spark" },
    outside: async (ctx) => {
      if (gameMode === "tavern") {
        s4_say(ctx, "There is no raw timber in here to work with.");
        return;
      }
      fxCircle(player.x + 26, player.y + 6, 18, ctx.fx, { runes: 3, life: 1 });
      const item = addItemToInventory("quarterstaff");
      if (typeof renderInventory === "function") renderInventory();
      s4_say(ctx, item ? "Fallen wood twists and smooths under your hands into a sound quarterstaff (added to your pack)." : "The materials refuse to take shape.");
    },
  },
  {
    id: "fire_shield", name: "Fire Shield", level: 4, school: "evocation", classes: ["wizard"],
    range: "self", target: "self", duration: 100, minutes: 10,
    text: "Wispy flames wreath you for 10 minutes. A warm shield gives resistance to cold; a chill shield gives resistance to fire. Whenever a creature within 5 ft hits you with a melee attack, the shield flares: it takes 2d8 fire (warm) or cold (chill).",
    short: "Resist cold or fire; melee attackers take 2d8.",
    fx: { color: "#ff9a3c", glow: "#bfe8ff", cast: "flare", impact: "shield", particle: "ember" },
    run: async (ctx) => {
      const pick = await s4_choose("Fire Shield", "Which shield do you raise?", [
        { value: "warm", label: "Warm shield (resist cold, burns attackers)" },
        { value: "chill", label: "Chill shield (resist fire, freezes attackers)" },
      ]);
      removeStatus(player, "fire_shield_warm", { quiet: true });
      removeStatus(player, "fire_shield_chill", { quiet: true });
      const id = pick === "chill" ? "fire_shield_chill" : "fire_shield_warm";
      s4_buff(ctx, player, id, { minutes: 10, lastingMods: { resist: [pick === "chill" ? "fire" : "cold"], light: 1.3 } });
      spellFxImpact(player, { ...ctx.fx, color: pick === "chill" ? "#9fd4ff" : "#ff7a2f" });
      ctx.log(pick === "chill" ? "Pale blue flames wrap you in a freezing shield." : "Red-gold flames wrap you in a burning shield.");
    },
  },
  {
    id: "freedom_of_movement", name: "Freedom of Movement", level: 4, school: "abjuration", classes: ["bard", "cleric", "druid", "ranger"],
    range: "touch", target: "creature", affects: "ally", minutes: 60,
    text: "For an hour a willing creature you touch moves freely: difficult terrain doesn't slow it, magic can't reduce its speed or paralyze or restrain it, and it can slip out of grabs and bonds. Here: it can't be paralyzed, restrained or grappled, and any such hold on it breaks.",
    short: "Immune to paralysis, restraint and grapples.",
    fx: { color: "#9ad8a8", glow: "#ffffff", cast: "rune", impact: "wind", particle: "feather" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      const freed = ["paralyzed", "restrained", "grappled"];
      for (const id of freed) removeStatus(target, id, { quiet: true });
      if (target === player) s4_buff(ctx, player, "freedom_of_movement", { minutes: 60, lastingMods: { condImmune: freed } });
      else {
        if (target.stats) target.stats.condImmune = [...new Set([...(target.stats.condImmune || []), ...freed])];
        ctx.addStatus(target, "freedom_of_movement");
      }
      spellFxImpact(target, ctx.fx);
      ctx.log(`${target === player ? "You move" : `${ctx.nameOf(target)} moves`} as freely as the wind.`);
    },
  },
  {
    id: "giant_insect", name: "Giant Insect", level: 4, school: "transmutation", classes: ["druid"],
    range: 30, target: "tile", conc: true, duration: 100, minutes: 10, combatOnly: true,
    text: "You swell ordinary insects into giants that obey you for up to 10 minutes: ten giant spiders, five giant wasps, or one giant scorpion. Their bites and stings carry poison.",
    short: "Summon giant spiders, wasps or a scorpion.",
    fx: { color: "#8a7a3a", glow: "#e8e0a0", cast: "nature", particle: "bubble", glyph: "⋇" },
    run: async (ctx) => {
      const pick = await s4_choose("Giant Insect", "Which insects grow to your command?", [
        { value: "scorpion", label: "One giant scorpion" },
        { value: "wasp", label: "Five giant wasps" },
        { value: "spider", label: "Ten giant spiders" },
      ]);
      const kinds = {
        scorpion: { n: 1, name: "Giant Scorpion", hp: 52, ac: 15, attackBonus: 4, damage: [2, 8, 4], type: "piercing", speed: 40, poison: [4, 10], dc: 12, color: "#8a5a2a" },
        wasp: { n: 5, name: "Giant Wasp", hp: 13, ac: 12, attackBonus: 4, damage: [1, 6, 2], type: "piercing", speed: 50, poison: [3, 6], dc: 11, flies: true, color: "#e0c040" },
        spider: { n: 10, name: "Giant Spider", hp: 26, ac: 14, attackBonus: 5, damage: [1, 8, 3], type: "piercing", speed: 30, poison: [2, 8], dc: 11, color: "#3a3030" },
      };
      const k = kinds[pick] || kinds.scorpion;
      const defs = Array.from({ length: k.n }, () => ({
        name: k.name, hp: k.hp, ac: k.ac, attackBonus: k.attackBonus, damage: k.damage, type: k.type, speed: k.speed, flies: !!k.flies,
        look: "beast", lookOptions: { color: k.color, glow: "#e8e0a0" }, creature: "beast",
        onHit: (target) => s4_poisonRider(target, k.dc, k.poison, `${k.name} venom`),
      }));
      const made = await s4_conjure(ctx, defs);
      ctx.log(`${made} ${k.name}${made === 1 ? "" : "s"} swell to monstrous size, eager to fight for you.`);
    },
  },
  {
    id: "grasping_vine", name: "Grasping Vine", level: 4, school: "conjuration", classes: ["druid", "ranger"],
    range: 30, target: "tile", cast: "bonus", conc: true, duration: 10, combatOnly: true,
    text: "A vine sprouts from the ground in an open square for up to a minute. When you cast it, and as a bonus action on later turns, it lashes at a creature within 30 ft of it: Dexterity save or be dragged 20 ft toward the vine.",
    short: "Bonus action: DEX save or pulled 20 ft to the vine.",
    fx: { color: "#4f8a2a", glow: "#d8ff9a", cast: "nature", travel: "chain", impact: "vines", thorns: true, zone: "vines" },
    run: async (ctx) => {
      ctx.shared.vine = ctx.point;
      ctx.zone({ tiles: [ctx.point], style: "vines" });
      fxVines(ctx.point.tx * TILE + TILE / 2, ctx.point.ty * TILE + TILE / 2 + 10, ctx.fx, { thorns: true, count: 8 });
      ctx.log("A thick, thorny vine bursts out of the ground.");
      const near = ctx.foes().filter((foe) => tileGap(ctx.point, entTile(foe)) * GRID_FEET <= 30).sort((a, b) => tileGap(ctx.point, entTile(a)) - tileGap(ctx.point, entTile(b)))[0];
      if (near) await s4_vineLash(ctx, near);
    },
    sustain: {
      cost: "bonus", label: "Lash with the vine", icon: "❦", target: "creature", range: 60, affects: "foe",
      text: "Grasping Vine: lash a creature within 30 ft of the vine (DEX save or pulled 20 ft toward it).",
      run: async (ctx, choice) => {
        const target = choice.targets?.[0];
        if (target) await s4_vineLash(ctx, target);
      },
    },
  },
  {
    id: "greater_invisibility", name: "Greater Invisibility", level: 4, school: "illusion", classes: ["bard", "sorcerer", "wizard"],
    range: "touch", target: "creature", affects: "ally", conc: true, duration: 10, minutes: 1,
    text: "You or a creature you touch turn invisible for up to a minute, and stay invisible even while attacking or casting spells.",
    short: "Invisible for a minute, even while attacking.",
    fx: { color: "#9ac0f0", glow: "#ffffff", cast: "spiral", impact: "glyph", glyph: "◇" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { skillAdv: ["stealth"] }, minutes: 1 });
        s4_say(ctx, "You fade from sight: advantage on Stealth for the next minute.");
        return;
      }
      spellFxImpact(target, ctx.fx);
      ctx.addStatus(target, "invisible", { name: "Greater Invisibility" });
      ctx.log(`${target === player ? "You vanish" : `${ctx.nameOf(target)} vanishes`} from sight, and attacking won't break it.`);
    },
  },
  {
    id: "guardian_of_faith", name: "Guardian of Faith", level: 4, school: "conjuration", classes: ["cleric"],
    range: 30, target: "tile", combatOnly: true,
    text: "A Large spectral guardian appears in an open square and stands watch for 8 hours. A hostile creature that comes within 10 ft of it for the first time on a turn, or starts its turn there, makes a Dexterity save or takes 20 radiant (10 on a success). The guardian vanishes once it has dealt 60 damage.",
    short: "A guardian: foes near it take 20 radiant (DEX half).",
    fx: { color: "#ffe08a", glow: "#ffffff", cast: "pray", zone: "holy", impact: "radiant", glyph: "♰" },
    run: async (ctx) => {
      const state = { dealt: 0 };
      const center = ctx.point;
      const post = ctx.zone({ tiles: [center], blocks: true, style: "radiant", name: "Guardian of Faith" });
      fxPillar(center.tx * TILE + TILE / 2, center.ty * TILE + TILE / 2, ctx.fx, { width: 34, height: 200, life: 1 });
      fxGlyph(center.tx * TILE + TILE / 2, center.ty * TILE - 20, "♰", ctx.fx, { size: 34, life: 1.6 });
      const aura = ctx.zone({
        tiles: ctx.sphere(center, 10).filter((tile) => tile.tx !== center.tx || tile.ty !== center.ty),
        affects: "foes", style: "holy",
        onEnter: async (ent) => {
          if (!ctx.isFoe(ent) || !ctx.alive(ent) || state.dealt >= 60) return;
          spellFxImpact(ent, ctx.fx);
          const saved = ctx.save(ent, "dex");
          const dealt = await ctx.hurt(ent, saved ? 10 : 20, "radiant");
          state.dealt += dealt;
          ctx.log(`The guardian's halberd of light strikes ${ctx.nameOf(ent)} for ${dealt}${saved ? " (half)" : ""}.`);
          if (state.dealt >= 60) {
            removeZone(aura);
            removeZone(post);
            ctx.log("Its duty done, the guardian fades away.");
          }
        },
      });
      ctx.log("A towering spectral guardian takes up its watch.");
    },
  },
  {
    id: "hallucinatory_terrain", name: "Hallucinatory Terrain", level: 4, school: "illusion", classes: ["bard", "druid", "warlock", "wizard"],
    range: 300, target: "none", minutes: 1440, noCombat: true,
    text: "For 24 hours the land around you looks, sounds and smells like different terrain: a field becomes a swamp, a road a thicket. Here: your trail and camp are disguised, giving you advantage on Stealth for the day.",
    short: "Disguise the land: advantage on Stealth for 24 hours.",
    fx: { color: "#8fb87a", glow: "#e8ffd8", cast: "spiral", particle: "leaf" },
    outside: async (ctx) => {
      fxParticles(player.x, player.y - 10, ctx.fx, 24, 60, 30);
      ctx.lasting({ mods: { skillAdv: ["stealth"] }, minutes: 1440 });
      s4_say(ctx, "The land around you shimmers into a convincing false thicket: your trail is hidden, and you have advantage on Stealth for the next day.");
    },
  },
  {
    id: "ice_storm", name: "Ice Storm", level: 4, school: "evocation", classes: ["druid", "sorcerer", "wizard"],
    range: 300, target: "point", area: { radius: 20 }, combatOnly: true,
    text: "Hailstones pound a 20-ft-radius cylinder. Each creature there makes a Dexterity save: 2d8 bludgeoning plus 4d6 cold, half on a success. The ground stays icy and difficult until the end of your next turn. +1d8 bludgeoning per slot level above 4th.",
    short: "DEX save, 2d8 bludgeoning + 4d6 cold; icy ground.",
    fx: { color: "#bfe8ff", glow: "#ffffff", cast: "frost", area: "frost", zone: "ice", impact: "frost", particle: "snow" },
    run: async (ctx) => {
      ctx.zone({ tiles: ctx.tiles, difficult: true, style: "ice", castId: null, rounds: 2, name: "Icy ground" });
      fxShake(8);
      if (!ctx.targets.length) {
        ctx.log("Hail hammers the empty ground and leaves it slick with ice.");
        return;
      }
      const hail = await ctx.roll([2 + ctx.upcast, 8], { type: "bludgeoning", title: "Ice Storm (hail)" });
      const cold = await ctx.roll([4, 6], { type: "cold", title: "Ice Storm (cold)" });
      for (const target of ctx.targets) {
        if (!ctx.alive(target)) continue;
        spellFxImpact(target, ctx.fx);
        const saved = ctx.save(target, "dex");
        await ctx.wait(0.2);
        const a = await ctx.hurt(target, saved ? Math.floor(hail / 2) : hail, "bludgeoning", { quiet: true });
        const b = ctx.alive(target) ? await ctx.hurt(target, saved ? Math.floor(cold / 2) : cold, "cold", { quiet: true }) : 0;
        ctx.log(`Ice Storm: ${ctx.nameOf(target)} ${saved ? "saves, takes" : "fails, takes"} ${a} bludgeoning and ${b} cold.`);
      }
    },
  },
  {
    id: "leomunds_secret_chest", name: "Leomund's Secret Chest", level: 4, school: "conjuration", classes: ["wizard"],
    range: "touch", target: "none", noCombat: true,
    text: "You hide a chest and everything in it on the Ethereal Plane, and can call it back whenever you like. The game has no hidden stash, so the chest is only for show.",
    short: "Hide a chest in the Ethereal Plane (flavour only).",
    fx: { color: "#c9a35b", glow: "#fff2c0", cast: "rune", impact: "glyph", glyph: "▣" },
    outside: async (ctx) => {
      fxGlyph(player.x + 24, player.y - 30, "▣", ctx.fx, { size: 26, life: 1.4 });
      s4_say(ctx, "A small chest fades into the Ethereal Plane, ready to be called back. (There is no separate stash in this game; your pack holds everything.)");
    },
  },
  {
    id: "locate_creature", name: "Locate Creature", level: 4, school: "divination", classes: ["bard", "cleric", "druid", "paladin", "ranger", "wizard"],
    range: "self", target: "none", conc: true, minutes: 60, noCombat: true,
    text: "For up to an hour you sense the direction of a creature you know, or the nearest of a kind, if it is within 1,000 ft. Here: you sense the nearest hostile creature and the nearest person.",
    short: "Sense the nearest foe and person within 1,000 ft.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "mind", impact: "glyph", glyph: "⌖" },
    outside: async (ctx) => {
      const reach = 1000 * S4_FEET;
      const foe = s4_hostilesNear(reach)[0];
      const person = s4_npcsNear(reach)[0];
      const parts = [];
      parts.push(foe ? `Something hostile, ${foe.hostile.kind || foe.hostile.name}, lies ${s4_where(foe.hostile.x, foe.hostile.y)}.` : "No hostile creature stirs within 1,000 ft.");
      if (person) parts.push(`The nearest person, ${person.npc.name || "a stranger"}, is ${s4_where(person.npc.x, person.npc.y)}.`);
      fxGlyph(player.x, player.y - 70, "⌖", ctx.fx, { size: 28, life: 1.4 });
      ctx.lasting({ mods: {}, minutes: 60 });
      s4_say(ctx, parts.join(" "));
    },
  },
  {
    id: "mordenkainens_faithful_hound", name: "Mordenkainen's Faithful Hound", level: 4, school: "conjuration", classes: ["wizard"],
    range: 30, target: "tile", minutes: 480,
    text: "An invisible phantom watchdog guards a spot for 8 hours. It barks when anything hostile comes near, and it bites a foe within 5 ft of it each round: a spell attack for 4d8 piercing. Foes can't single it out. Outside a fight it keeps watch, giving you advantage on Perception.",
    short: "Invisible watchdog: bites for 4d8 each round.",
    fx: { color: "#b8c4d8", glow: "#ffffff", cast: "rune", impact: "force", glyph: "☾" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { skillAdv: ["perception"] }, minutes: 480 });
        s4_say(ctx, "An unseen hound settles at your side to keep watch: advantage on Perception for the next 8 hours.");
        return;
      }
      const fighter = await ctx.summon({
        name: "Faithful Hound", hp: 40, ac: 14, speed: 0, noAttack: true, look: "spirit", lookOptions: { color: "#b8c4d8", glow: "#ffffff" }, creature: "construct",
        immune: ["poison", "psychic"], condImmune: ["charmed", "frightened", "poisoned"],
        act: async (f) => {
          const near = aliveFoeFighters().filter((other) => fighterGap(f, other) <= 1).sort((a, b) => a.ent.hp - b.ent.hp);
          if (!near.length) return;
          await s4_spellStrike(ctx, f.ent, near[0].ent, [4, 8], "piercing", "Faithful Hound");
        },
      }, ctx.point);
      if (!fighter) {
        ctx.log("There is no room for the hound.");
        return;
      }
      fighter.ent.untargetable = true;
      s4_setAlpha(fighter.ent, 0.45);
      ctx.log("A phantom hound takes its post, unseen and growling.");
    },
  },
  {
    id: "mordenkainens_private_sanctum", name: "Mordenkainen's Private Sanctum", level: 4, school: "abjuration", classes: ["wizard"],
    range: 120, target: "none", minutes: 1440, noCombat: true,
    text: "You seal an area for 24 hours against scrying, teleportation and eavesdropping: no sound or sight passes its walls unless you allow it. Here: your camp is warded for the day.",
    short: "Ward an area against spying for 24 hours.",
    fx: { color: "#7cc8ff", glow: "#e0f4ff", cast: "rune", impact: "glyph", glyph: "⌂" },
    outside: async (ctx) => {
      fxCircle(player.x, player.y + 10, 70, ctx.fx, { runes: 10, life: 1.6 });
      ctx.lasting({ mods: {}, minutes: 1440 });
      s4_say(ctx, "Invisible wards close around you: no eye, ear or portal can pry into this place for the next day.");
    },
  },
  {
    id: "otilukes_resilient_sphere", name: "Otiluke's Resilient Sphere", level: 4, school: "evocation", classes: ["wizard"],
    range: 30, target: "creature", affects: "any", conc: true, duration: 10, combatOnly: true,
    text: "A shimmering sphere of force seals in a creature for up to a minute (Dexterity save if unwilling). Nothing passes in or out: the creature inside can't be harmed and can't affect anything outside.",
    short: "Seal a creature away: no harm in or out.",
    fx: { color: "#7cf0ff", glow: "#ffffff", cast: "rune", travel: "orb", impact: "shield" },
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      await spellFxTravel(ctx, target, false, true);
      if (ctx.isFoe(target)) {
        const saved = ctx.save(target, "dex");
        await ctx.wait(0.35);
        if (saved) {
          ctx.log(`${ctx.nameOf(target)} darts out before the sphere closes.`);
          return;
        }
      }
      spellFxImpact(target, ctx.fx);
      const status = ctx.addStatus(target, "otilukes_resilient_sphere");
      if (status && ctx.isAlly(target)) target.untargetable = true;
      ctx.log(`A shimmering sphere seals ${ctx.nameOf(target)} away.`);
    },
  },
  {
    id: "phantasmal_killer", name: "Phantasmal Killer", level: 4, school: "illusion", classes: ["wizard"],
    range: 120, target: "creature", conc: true, duration: 10, combatOnly: true,
    text: "You pull a creature's deepest fear into a phantasm only it can see: Wisdom save or it is frightened for up to a minute. At the end of each of its turns it makes another Wisdom save, taking 4d10 psychic on a failure; a success ends the spell. +1d10 per slot level above 4th.",
    short: "WIS save or frightened; 4d10 psychic each turn.",
    fx: { color: "#5a3a7a", glow: "#d8a8ff", cast: "mind", travel: "wave", impact: "shadow", glyph: "☽" },
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      await spellFxTravel(ctx, target, false, true);
      spellFxImpact(target, ctx.fx);
      const saved = ctx.save(target, "wis", { tags: ["fear"] });
      await ctx.wait(0.4);
      if (saved) {
        ctx.log(`${ctx.nameOf(target)} sees through the phantasm.`);
        return;
      }
      const status = ctx.addStatus(target, "frightened", { name: "Phantasmal Killer", icon: "☽" });
      if (!status) {
        ctx.log(`${ctx.nameOf(target)} knows no fear.`);
        return;
      }
      const dice = [4 + ctx.upcast, 10];
      const hook = s4_turnHook(ctx, target, {
        style: "storm",
        onEnd: async (ent, zone) => {
          if (!statusesOf(ent).includes(status)) {
            removeZone(zone);
            return;
          }
          const passed = ctx.save(ent, "wis", { label: "Phantasmal Killer" });
          await ctx.wait(0.3);
          if (passed) {
            ctx.log(`${entName(ent)} tears free of the nightmare.`);
            removeStatus(ent, status);
            return;
          }
          fxGlyph(ent.x, ent.y - 60, "☽", ctx.fx, { size: 24 });
          const dealt = await ctx.hurt(ent, rollDicePlain(dice[0], dice[1]), "psychic");
          ctx.log(`The phantasm claws at ${entName(ent)}'s mind: ${dealt} psychic.`);
        },
      });
      status.onEnd = () => removeZone(hook);
      ctx.log(`${ctx.nameOf(target)} sees its worst nightmare step out of the dark.`);
    },
  },
  {
    id: "polymorph", name: "Polymorph", level: 4, school: "transmutation", classes: ["bard", "druid", "sorcerer", "wizard"],
    range: 60, target: "creature", conc: true, minutes: 60, combatOnly: true,
    text: "You twist a creature into a beast for up to an hour: Wisdom save or it becomes, here, a harmless toad with 1 hit point. When the toad's hit points run out it changes back, and leftover damage carries over to its true form.",
    short: "WIS save or turned into a toad.",
    fx: { color: "#e0b457", glow: "#fff7dc", cast: "spiral", travel: "ray", impact: "glyph", glyph: "✿", particle: "leaf" },
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target) || target === player) return;
      await spellFxTravel(ctx, target, false, true);
      spellFxImpact(target, ctx.fx);
      const saved = ctx.save(target, "wis");
      await ctx.wait(0.4);
      if (saved) {
        ctx.log(`${ctx.nameOf(target)} holds its shape.`);
        return;
      }
      target.polymorphed = { type: "beast", ac: target.ac, attackBonus: target.attackBonus, damage: target.damage };
      target.ac = 11;
      target.attackBonus = 0;
      target.damage = [1, 1, 0];
      target.tempHp = 1;
      if (!ctx.addStatus(target, "polymorph", { name: "Polymorphed (toad)" })) {
        s4_revertPolymorph(target, false);
        return;
      }
      fxPuffs(target.x, target.y - 10, "#e0b457", 10, 14, 18);
      ctx.log(`With a pop, ${ctx.nameOf(target)} becomes a bewildered toad.`);
    },
  },
  {
    id: "staggering_smite", name: "Staggering Smite", level: 4, school: "evocation", classes: ["paladin"],
    range: "self", target: "self", cast: "bonus", conc: true, duration: 10, combatOnly: true,
    text: "The next time you hit with a melee weapon attack within the minute, the blow also deals 4d6 psychic, and the target makes a Wisdom save or has disadvantage on attacks and ability checks and can't take reactions until the end of its next turn.",
    short: "Next hit: +4d6 psychic; WIS save or reeling.",
    fx: { color: "#d68cff", glow: "#ffffff", cast: "flare", impact: "psychic", glyph: "✺", particle: "spark" },
    run: async (ctx) => {
      ctx.addStatus(player, "staggering_smite", { data: { spellId: "staggering_smite" } });
      fxSlash(player.x, player.y - 24, ctx.fx, { size: 34, life: 0.5 });
      ctx.log("Your weapon thrums with mind-shaking force.");
    },
  },
  {
    id: "stone_shape", name: "Stone Shape", level: 4, school: "transmutation", classes: ["cleric", "druid", "wizard"],
    range: "touch", target: "tile",
    text: "You mould a piece of stone into any shape you like: a passage, a door, a crude weapon. In a fight you raise a 5-ft pillar of stone in an open square next to you, blocking movement and sight.",
    short: "Shape stone; raise a blocking pillar.",
    fx: { color: "#a89880", glow: "#e8dcc8", cast: "rune", impact: "stone", zone: "stone", particle: "spark" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        s4_say(ctx, "Stone softens like clay under your palms, and you mould it as you wish before it sets hard again.");
        return;
      }
      ctx.zone({ tiles: [ctx.point], blocks: true, blocksSight: true, style: "stone", name: "Stone pillar" });
      fxCracks(ctx.point.tx * TILE + TILE / 2, ctx.point.ty * TILE + TILE / 2 + 10, 30, { color: "#3a2c1a", glow: ctx.fx.color }, { count: 5 });
      fxShake(4);
      ctx.log("The ground heaves up into a pillar of stone.");
    },
  },
  {
    id: "stoneskin", name: "Stoneskin", level: 4, school: "abjuration", classes: ["druid", "ranger", "sorcerer", "wizard"],
    range: "touch", target: "creature", affects: "ally", conc: true, minutes: 60,
    text: "For up to an hour a willing creature's flesh turns hard as stone: it resists nonmagical bludgeoning, piercing and slashing damage.",
    short: "Resist nonmagical weapon damage.",
    fx: { color: "#8f877a", glow: "#d8d0c0", cast: "rune", impact: "stone", particle: "spark" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      spellFxImpact(target, ctx.fx);
      s4_buff(ctx, target, "stoneskin", { minutes: 60 });
      ctx.log(`${target === player ? "Your" : `${ctx.nameOf(target)}'s`} skin turns grey and hard as granite.`);
    },
  },
  {
    id: "wall_of_fire", name: "Wall of Fire", level: 4, school: "evocation", classes: ["druid", "sorcerer", "wizard"],
    range: 120, target: "wall", area: { length: 60 }, conc: true, duration: 10, combatOnly: true,
    text: "A 60-ft wall of opaque flame rises for up to a minute. Creatures in its path make a Dexterity save: 5d8 fire, half on a success. The far side scorches: a creature that ends its turn within 10 ft of that side or inside the wall takes 5d8 fire, as does one entering the wall. +1d8 per slot level above 4th.",
    short: "DEX save 5d8 fire; burns those who linger.",
    fx: { color: "#ff6a1a", glow: "#ffd479", cast: "flare", area: "flames", zone: "flames", impact: "flame", particle: "ember" },
    run: async (ctx) => {
      const n = 5 + ctx.upcast;
      const origin = entTile(player);
      const point = ctx.point;
      let dx = Math.sign(point.tx - origin.tx);
      const dy = Math.sign(point.ty - origin.ty);
      if (!dx && !dy) dx = 1;
      const wall = ctx.tiles;
      const wallKeys = new Set(wall.map((t) => `${t.tx},${t.ty}`));
      const heat = [];
      for (const t of wall) {
        for (let k = 1; k <= 2; k += 1) {
          const h = { tx: t.tx + dx * k, ty: t.ty + dy * k };
          const key = `${h.tx},${h.ty}`;
          if (wallKeys.has(key) || heat.some((o) => o.tx === h.tx && o.ty === h.ty)) continue;
          if (combatTerrain(h.tx, h.ty).blocked) continue;
          heat.push(h);
        }
      }
      const scorch = async (ent) => {
        if (!ctx.alive(ent)) return;
        spellFxImpact(ent, ctx.fx);
        const dealt = await ctx.hurt(ent, rollDicePlain(n, 8), "fire");
        ctx.log(`Wall of Fire scorches ${ctx.nameOf(ent)} for ${dealt}.`);
      };
      ctx.zone({ tiles: wall, blocksSight: true, style: "flames", onEnter: scorch, onStart: async () => {}, onEnd: scorch });
      ctx.zone({ tiles: heat, style: "fire", color: "#ff9a3c", name: "Wall of Fire (heat)", onEnd: scorch });
      if (ctx.targets.length) {
        const total = await ctx.roll([n, 8], { type: "fire" });
        for (const target of ctx.targets) {
          if (!ctx.alive(target)) continue;
          spellFxImpact(target, ctx.fx);
          const saved = ctx.save(target, "dex");
          await ctx.wait(0.2);
          const dealt = await ctx.hurt(target, saved ? Math.floor(total / 2) : total, "fire", { quiet: true });
          ctx.log(`Wall of Fire: ${ctx.nameOf(target)} ${saved ? "saves, takes" : "fails, takes"} ${dealt} fire.`);
        }
      }
      ctx.log("A roaring wall of flame splits the field.");
    },
  },
]);

// ---------------------------------------------------------------- Turn-by-turn behaviour

async function s4_confusedTurn(ctx, ent, zone, status) {
  if (!statusesOf(ent).includes(status)) {
    removeZone(zone);
    return;
  }
  const f = fighterOf(ent);
  if (!f || !ctx.alive(ent)) return;
  const roll = rollDicePlain(1, 10);
  const who = entName(ent);
  fxGlyph(ent.x, ent.y - 60, "?", ctx.fx, { size: 22 });
  const daze = () => ctx.addStatus(ent, "confusion_dazed", { rounds: 1 });
  if (roll === 1) {
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
    const [dx, dy] = dirs[Math.floor(Math.random() * dirs.length)];
    const here = entTile(ent);
    ctx.log(`Confusion (1): ${who} ${ent === player ? "wander" : "wanders"} off aimlessly.`);
    await pushCreature(ent, f.hero ? player.speed || 30 : f.speed || 30, { tx: here.tx - dx, ty: here.ty - dy });
    if (ctx.alive(ent)) daze();
  } else if (roll <= 6) {
    ctx.log(`Confusion (${roll}): ${who} ${ent === player ? "stand" : "stands"} dazed, doing nothing.`);
    daze();
  } else if (roll <= 8) {
    const others = (combatState?.fighters || []).filter((other) => other !== f && fighterAlive(other) && fighterGap(f, other) <= 1);
    if (others.length && !f.hero) {
      const victim = others[Math.floor(Math.random() * others.length)];
      ctx.log(`Confusion (${roll}): ${who} lashes out at ${victim.hero ? "you" : victim.ent.kind}.`);
      await foeAttack(f, { target: victim });
    } else ctx.log(`Confusion (${roll}): ${who} ${ent === player ? "flail" : "flails"} at empty air.`);
    if (ctx.alive(ent)) daze();
  } else {
    ctx.log(`Confusion (${roll}): ${who} ${ent === player ? "keep" : "keeps"} a clear head this turn.`);
  }
}

async function s4_vineLash(ctx, target) {
  const vine = ctx.shared.vine;
  if (!vine || !target || !ctx.alive(target)) return;
  const reach = tileGap(vine, entTile(target)) * GRID_FEET;
  if (reach > 30) {
    ctx.log(`${ctx.nameOf(target)} is beyond the vine's reach (${reach} ft).`);
    return;
  }
  fxBeam(vine.tx * TILE + TILE / 2, vine.ty * TILE + TILE / 2 - 10, target.x, target.y - 20, ctx.fx, { width: 4, wobble: 7, life: 0.6 });
  await ctx.wait(0.25);
  spellFxImpact(target, ctx.fx);
  const saved = ctx.save(target, "dex", { label: "Grasping Vine" });
  await ctx.wait(0.3);
  if (saved) {
    ctx.log(`${ctx.nameOf(target)} dodges the lashing vine.`);
    return;
  }
  const moved = await ctx.push(target, 20, { from: vine, pull: true });
  ctx.log(`The vine drags ${ctx.nameOf(target)} ${moved} ft toward it.`);
}
