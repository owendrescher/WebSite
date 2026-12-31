"use strict";
// 1st-level spells (2014 Player's Handbook). Descriptions are written fresh for this game.

// ---------------------------------------------------------------- Statuses

registerStatus("bane", { name: "Bane", icon: "✖", color: "#9a6ad8", text: "−1d4 to attack rolls and saving throws.", mods: { attackDice: [-1, 4], saveDice: [-1, 4] } });
registerStatus("bless", { name: "Blessed", icon: "✚", color: "#fff2b0", text: "+1d4 to attack rolls and saving throws.", mods: { attackDice: [1, 4], saveDice: [1, 4] } });
registerStatus("shield_spell", { name: "Shield", icon: "⛉", color: "#9ad8ff", text: "+5 AC until the start of your next turn.", mods: { acBonus: 5 }, tick: "start" });
registerStatus("shield_of_faith", { name: "Shield of Faith", icon: "⛨", color: "#ffe9a8", text: "+2 AC.", mods: { acBonus: 2 } });
registerStatus("hellish_rebuke", { name: "Hellfire", icon: "♨", color: "#ff5a2f", text: "Scorched by a Hellish Rebuke.", mods: {}, tick: "end" });
registerStatus("arms_of_hadar", { name: "Hadar's Grip", icon: "☍", color: "#6a3a9a", text: "Can't take reactions until its next turn.", mods: { noReactions: true }, tick: "start" });
registerStatus("dissonant_whispers", { name: "Fleeing Whispers", icon: "≀", color: "#c87ad8", text: "Spent its reaction fleeing.", mods: { noReactions: true }, tick: "start" });
registerStatus("command", { name: "Commanded", icon: "☝", color: "#ffd36b", text: "Obeys a one-word command this turn.", mods: { noActions: true, speedZero: true }, tick: "end" });
registerStatus("compelled_duel", { name: "Compelled Duel", icon: "⚔", color: "#ffb05c", text: "Drawn to fight the caster and no one else.", mods: {} });
registerStatus("divine_favor", { name: "Divine Favor", icon: "☀", color: "#ffe28a", text: "+1d4 radiant on weapon hits.", mods: { weaponHit: { dice: [1, 4], type: "radiant", kinds: ["weapon"] } } });
registerStatus("searing_smite", { name: "Searing Smite", icon: "🔥", color: "#ff8a3c", text: "Your next weapon hit sears with fire.", mods: {} });
registerStatus("searing_smite_burn", { name: "Seared", icon: "🔥", color: "#ff6a2a", text: "Burning: Constitution save at the start of each turn or 1d6 fire.", mods: {} });
registerStatus("thunderous_smite", { name: "Thunderous Smite", icon: "≋", color: "#a8c8ff", text: "Your next weapon hit rings with thunder.", mods: {} });
registerStatus("wrathful_smite", { name: "Wrathful Smite", icon: "☄", color: "#d86a9a", text: "Your next weapon hit carries divine wrath.", mods: {} });
registerStatus("ensnaring_strike", { name: "Ensnaring Strike", icon: "❦", color: "#6fa84a", text: "Your next weapon hit sprouts grasping vines.", mods: {} });
registerStatus("hail_of_thorns", { name: "Hail of Thorns", icon: "✳", color: "#8fbf5a", text: "Your next weapon hit bursts into thorns.", mods: {} });
registerStatus("faerie_fire", { name: "Faerie Fire", icon: "✧", color: "#c08cff", text: "Outlined in light: attacks against it have advantage; it can't be invisible.", mods: { attackedAdv: "outlined" } });
registerStatus("guiding_bolt", { name: "Guiding Light", icon: "✦", color: "#ffe98a", text: "Glowing: attacks against it have advantage.", mods: { attackedAdv: "Guiding Bolt" } });
registerStatus("hex", { name: "Hexed", icon: "◉", color: "#8a4ac8", text: "Takes 1d6 necrotic from the caster's hits; disadvantage on ability checks.", mods: { hitBonus: { dice: [1, 6], type: "necrotic", color: "#5d3592" }, checkDis: true } });
registerStatus("hunters_mark", { name: "Hunter's Mark", icon: "◎", color: "#6fae5a", text: "Takes 1d6 extra from the caster's weapon hits.", mods: { hitBonus: { dice: [1, 6], kinds: ["weapon"], color: "#3d6b2a" } } });
registerStatus("heroism", { name: "Heroism", icon: "♛", color: "#ffd36b", text: "Fearless, and gains temporary hit points at the start of each turn.", mods: {} });
registerStatus("sanctuary", { name: "Sanctuary", icon: "☮", color: "#e8f4ff", text: "Foes must make a Wisdom save to attack it.", mods: {} });
registerStatus("protection_from_evil_and_good", { name: "Protected", icon: "⛤", color: "#f0e6c0", text: "Warded against aberrations, celestials, elementals, fey, fiends and undead.", mods: {} });
registerStatus("protection_from_evil_and_good_warded", { name: "Warded Off", icon: "⊘", color: "#d8c890", text: "Its attacks have disadvantage against the protected creature.", mods: { attackDis: "warded" } });
registerStatus("tashas_hideous_laughter", { name: "Hideous Laughter", icon: "☺", color: "#ff9ad5", text: "Helpless with laughter: can't act or move.", mods: { noActions: true, noReactions: true, speedZero: true } });
registerStatus("longstrider", { name: "Longstrider", icon: "»", color: "#e0b457", text: "+10 ft speed.", mods: { speedBonus: 10 } });
registerStatus("jump", { name: "Jump", icon: "⤴", color: "#c8e070", text: "Great leaping strides: +10 ft speed.", mods: { speedBonus: 10 } });
registerStatus("expeditious_retreat", { name: "Expeditious Retreat", icon: "»", color: "#7cd8c8", text: "Can Dash as a bonus action.", mods: {} });
registerStatus("armor_of_agathys", { name: "Armor of Agathys", icon: "❄", color: "#9fd4ff", text: "Frost strikes back at whoever hits you in melee while the temporary hit points last.", mods: {} });
registerStatus("witch_bolt", { name: "Witch Bolt", icon: "ϟ", color: "#a98cff", text: "Held by a crackling arc of lightning.", mods: {} });

// ---------------------------------------------------------------- Helpers (file-local, s1_ prefix)

const S1_CHARMS = new Map();
const S1_CLEAR = "rgba(0,0,0,0)";

function s1_note(ctx, text) {
  ctx.log(text);
  ctx.note(text);
}

function s1_flavor(ctx, text, count = 10) {
  s1_note(ctx, text);
  fxParticles(player.x, player.y - 24, ctx.fx, count, 16, 40);
}

function s1_intMod(ent) {
  return ent === player ? abilityMod("int") : abilityModOf(ent, "int");
}

// A turn hook tied to one creature: an invisible one-square zone that follows it and
// runs `start`/`end` on its turns. Removed with the cast (or by the hook itself).
function s1_hook(castId, anchor, hooks = {}, look = {}) {
  if (!combatState || !anchor) return null;
  let zone = null;
  zone = addZone({
    castId, name: look.name || "Spell hook", anchor, radius: 0, includeCenter: true,
    style: look.style || "s1_hook", color: look.color || S1_CLEAR, glow: look.glow || S1_CLEAR,
    onStart: hooks.start ? async (ent) => {
      if (ent === anchor) await hooks.start(ent, zone);
    } : null,
    onEnd: async (ent) => {
      if (ent === anchor && hooks.end) await hooks.end(ent, zone);
    },
    onRemove: () => hooks.removed?.(),
  });
  return zone;
}

// A status that lasts until the end of the caster's next turn.
function s1_untilEndOfNextTurn(ctx, target, id, options = {}) {
  const status = ctx.addStatus(target, id, { rounds: null, ...options });
  if (!status || !combatState) return status;
  let left = combatState.turn === "player" ? 2 : 1;
  s1_hook(ctx.castId, player, {
    end: (ent, zone) => {
      left -= 1;
      if (left > 0) return;
      removeStatus(target, status);
      removeZone(zone);
    },
  });
  return status;
}

// A status on the hero that outlives fights while its lasting timer runs.
function s1_persistOnHero(ctx, id, options = {}) {
  removeStatus(player, id, { quiet: true });
  const status = ctx.addStatus(player, id, { rounds: null, ...options });
  if (status) status.lasting = true;
  return status;
}

function s1_foeHpSum() {
  return aliveFoeFighters().reduce((sum, f) => sum + Math.max(0, f.ent.hp), 0);
}

// World or dungeon hostiles within `feet` of the hero, outside a fight.
function s1_hostilesNear(feet) {
  const reach = (feet / GRID_FEET) * TILE;
  const list = [];
  if (gameMode === "dungeon" && dungeonState) list.push(...(dungeonState.hostiles || []));
  else for (const chunk of chunks.values()) list.push(...(chunk.hostiles || []));
  return list.filter((h) => !h.defeated && Math.hypot(h.x - player.x, h.y - player.y) <= reach);
}

function s1_magicItems() {
  return (player.inventory || []).filter((item) => itemRarity(item) !== "common");
}

// The damage type a target takes worst (Chromatic Orb picks it for you).
function s1_bestType(target, types) {
  let best = types[0];
  let bestAmount = -1;
  for (const type of types) {
    const amount = adjustDamage(target, 10, type).amount;
    if (amount > bestAmount) {
      best = type;
      bestAmount = amount;
    }
  }
  return best;
}

const S1_ORB_LOOKS = {
  acid: { color: "#9fe04a", glow: "#e8ffb0", impact: "acid", particle: "drop" },
  cold: { color: "#9fd4ff", glow: "#ffffff", impact: "frost", particle: "snow" },
  fire: { color: "#ff7a2f", glow: "#ffd08a", impact: "flame", particle: "ember" },
  lightning: { color: "#9ad8ff", glow: "#ffffff", impact: "lightning", particle: "spark" },
  poison: { color: "#7ab04a", glow: "#d8ff9a", impact: "poison", particle: "bubble" },
  thunder: { color: "#c8d8ff", glow: "#ffffff", impact: "thunder", particle: "spark" },
};

// Smites and strikes: a status on the hero whose next weapon hit carries the spell.
function s1_readyWeapon(ctx, id, weaponHit) {
  const status = ctx.addStatus(player, id, { mods: { weaponHit }, data: { spellId: ctx.spell.id, dc: ctx.dc, upcast: ctx.upcast, level: ctx.level } });
  fxGlyph(player.x, player.y - 60, statusDef(id)?.icon || "✦", ctx.fx, { size: 22, life: 1.1 });
  ctx.log(`${ctx.spell.name}: your next weapon hit carries the spell.`);
  return status;
}

function s1_saveOf(ent, ability, dc, label, options = {}) {
  if (ent === player) return heroSavingThrow(ability, dc, label, options).success;
  return foeSavingThrow(ent, ability, dc, label, options).saved;
}

function s1_mark(ctx, target, id) {
  spellFxImpact(target, ctx.fx);
  ctx.addStatus(target, id, {});
  ctx.shared.markTarget = target;
  ctx.log(`${ctx.spell.name} settles on ${ctx.nameOf(target)}.`);
}

// Hex and Hunter's Mark: when the marked creature drops, move the mark as a bonus action.
function s1_markSustain(id, label) {
  return (ctx) => {
    const marked = ctx.shared.markTarget;
    if (!marked || ctx.alive(marked)) return null;
    return {
      cost: "bonus", label, icon: statusDef(id)?.icon || "◎", target: "creature", range: 90, affects: "foe",
      text: `${ctx.spell.name}: its target has fallen. Move the mark to another creature.`,
      run: async (c, choice) => {
        const next = choice.targets?.[0];
        if (!next || !c.alive(next)) return;
        s1_mark(c, next, id);
      },
    };
  };
}

function s1_greaseSlip(ctx, ent) {
  if (!ctx.alive(ent) || hasCondition(ent, "prone")) return;
  const saved = s1_saveOf(ent, "dex", ctx.dc, "Grease");
  if (saved) return;
  addStatus(ent, "prone", { source: player });
  appendCombatLog(`${entName(ent)} ${ent === player ? "slip" : "slips"} on the grease and ${ent === player ? "fall" : "falls"} prone.`);
}

// Sleep and Color Spray: roll a pool of hit points and work up from the weakest.
async function s1_hpPool(ctx, dice, skip, apply) {
  const pool = await ctx.roll(dice, { title: `${ctx.spell.name}: hit points affected` });
  let left = pool;
  const hpOf = (ent) => (ent === player ? player.hp : ent.hp);
  const list = ctx.targets.filter((t) => ctx.alive(t) && !skip(t)).sort((a, b) => hpOf(a) - hpOf(b));
  let caught = 0;
  for (const target of list) {
    if (hpOf(target) > left) break;
    left -= hpOf(target);
    spellFxImpact(target, ctx.fx);
    apply(target);
    caught += 1;
    await ctx.wait(0.2);
  }
  ctx.log(caught ? `${ctx.spell.name} (${pool} HP) overcomes ${caught} creature${caught === 1 ? "" : "s"}.` : `${ctx.spell.name} (${pool} HP) isn't enough to overcome anyone.`);
}

const S1_COMMANDS = {
  approach: "Approach",
  drop: "Drop",
  flee: "Flee",
  grovel: "Grovel",
  halt: "Halt",
};

// ---------------------------------------------------------------- Spells

defineSpells([
  {
    id: "alarm", name: "Alarm", level: 1, school: "abjuration", classes: ["ranger", "wizard"],
    range: 30, target: "none", ritual: true, minutes: 480, noCombat: true,
    text: "You ward a door, window or patch of ground for 8 hours. When a creature crosses it without the password, a mental ping or a ringing bell alerts you. While you camp behind the ward you have advantage on Perception.",
    short: "An 8-hour ward that alerts you to intruders.",
    fx: { color: "#7cc8ff", glow: "#ffffff", cast: "rune", particle: "rune" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { skillAdv: ["perception"] } });
      fxCircle(player.x, player.y + 10, 60, ctx.fx, { runes: 8, life: 1.4 });
      s1_flavor(ctx, "An invisible tripwire of magic settles around you: you'll know if anything comes close (advantage on Perception for 8 hours).");
    },
  },
  {
    id: "animal_friendship", name: "Animal Friendship", level: 1, school: "enchantment", classes: ["bard", "druid", "ranger"],
    range: 30, target: "creatures", count: 1, minutes: 1440, durationText: "24 hours",
    text: "You convince a beast you mean it no harm. A beast with Intelligence 3 or lower that fails a Wisdom save is charmed by you for 24 hours, or until you or your companions hurt it.",
    short: "A beast: WIS save or charmed.",
    higher: "One more beast for each slot level above 1st.",
    fx: { color: "#c8a060", glow: "#fff0c8", cast: "nature", travel: "none", impact: "charm", particle: "leaf" },
    only: (ent) => creatureType(ent) === "beast" && s1_intMod(ent) <= -4,
    onlyText: "Only a beast of animal cunning.",
    upcast: { targets: 1 },
    save: {
      ability: "wis", tags: ["charm"],
      only: (ctx, target) => creatureType(target) === "beast" && s1_intMod(target) <= -4,
      condition: { id: "charmed", options: { castId: null, data: { endsOnDamage: true }, name: "Befriended" } },
    },
  },
  {
    id: "armor_of_agathys", name: "Armor of Agathys", level: 1, school: "abjuration", classes: ["warlock"],
    range: "self", target: "self", minutes: 60,
    text: "Spectral frost cloaks you: 5 temporary hit points for an hour. While they last, any creature that hits you in melee takes 5 cold damage.",
    short: "5 temp HP; melee attackers take 5 cold.",
    higher: "+5 temporary hit points and +5 cold damage for each slot level above 1st.",
    fx: { color: "#9fd4ff", glow: "#ffffff", cast: "frost", impact: "shield", particle: "snow" },
    run: async (ctx) => {
      const amount = 5 * ctx.level;
      spellFxImpact(player, ctx.fx);
      ctx.tempHp(player, amount);
      player.tempHpLasting = amount;
      s1_persistOnHero(ctx, "armor_of_agathys", { mods: { retaliate: { flat: amount, type: "cold", whileTemp: true } } });
      ctx.lasting({ minutes: 60, name: "Armor of Agathys" });
      ctx.log(`Armor of Agathys: ${amount} temporary hit points, and ${amount} cold to anyone who strikes you in melee.`);
    },
    onLastingEnd: () => {
      removeStatus(player, "armor_of_agathys", { quiet: true });
      if (!hasLastingSpell("false_life")) {
        player.tempHpLasting = 0;
        if (!combatState) player.tempHp = 0;
      }
    },
  },
  {
    id: "arms_of_hadar", name: "Arms of Hadar", level: 1, school: "conjuration", classes: ["warlock"],
    range: "self", target: "aura", area: { radius: 10 },
    text: "Dark tentacles erupt around you. Each creature within 10 ft makes a Strength save: 2d6 necrotic on a failure (and it can't take reactions until its next turn), half on a success.",
    short: "10-ft burst: STR save, 2d6 necrotic.",
    higher: "+1d6 for each slot level above 1st.",
    fx: { color: "#6a3a9a", glow: "#c8a0ff", cast: "dark", impact: "shadow", area: "darkness", particle: "skull" },
    upcast: { dice: 1 },
    save: {
      ability: "str", dice: [2, 6], type: "necrotic", half: true,
      onFail: async (ctx, target) => ctx.addStatus(target, "arms_of_hadar", { rounds: 1, castId: null }),
    },
  },
  {
    id: "bane", name: "Bane", level: 1, school: "enchantment", classes: ["bard", "cleric"],
    range: 30, target: "creatures", count: 3, conc: true, duration: 10,
    text: "Up to three creatures make Charisma saves. Each that fails subtracts 1d4 from its attack rolls and saving throws for up to a minute.",
    short: "3 foes: CHA save or −1d4 to attacks and saves.",
    higher: "One more creature for each slot level above 1st.",
    fx: { color: "#9a6ad8", glow: "#e0c8ff", cast: "dark", impact: "glyph", glyph: "✖", particle: "skull" },
    upcast: { targets: 1 },
    save: { ability: "cha", condition: { id: "bane" } },
  },
  {
    id: "bless", name: "Bless", level: 1, school: "enchantment", classes: ["cleric", "paladin"],
    range: 30, target: "creatures", affects: "ally", count: 3, conc: true, duration: 10, minutes: 1, durationText: "1 minute",
    text: "Up to three creatures are blessed for up to a minute: each adds 1d4 to its attack rolls and saving throws.",
    short: "3 allies: +1d4 to attacks and saves.",
    higher: "One more creature for each slot level above 1st.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", impact: "glyph", glyph: "✚", particle: "star" },
    upcast: { targets: 1 },
    status: { id: "bless" },
  },
  {
    id: "burning_hands", name: "Burning Hands", level: 1, school: "evocation", classes: ["sorcerer", "wizard"],
    range: "self", target: "cone", area: { length: 15 },
    text: "A thin sheet of flame shoots from your fingertips. Each creature in a 15-ft cone makes a Dexterity save: 3d6 fire, half on a success.",
    short: "15-ft cone: DEX save, 3d6 fire.",
    higher: "+1d6 for each slot level above 1st.",
    fx: { color: "#ff7a2f", glow: "#ffd08a", cast: "flare", impact: "flame", area: "flames", particle: "ember" },
    upcast: { dice: 1 },
    save: { ability: "dex", dice: [3, 6], type: "fire", half: true },
  },
  {
    id: "charm_person", name: "Charm Person", level: 1, school: "enchantment", classes: ["bard", "druid", "sorcerer", "warlock", "wizard"],
    range: 30, target: "creatures", count: 1, minutes: 60,
    text: "A humanoid makes a Wisdom save (with advantage if you're fighting it) or is charmed by you for an hour, treating you as a friendly acquaintance. Harming it ends the charm, and it knows afterward that it was charmed. Out of a fight, it warms toward you in conversation.",
    short: "Humanoid: WIS save or charmed; NPCs warm to you.",
    higher: "One more creature for each slot level above 1st.",
    fx: { color: "#ff9ad5", glow: "#ffe6f4", cast: "mind", travel: "none", impact: "charm", particle: "heart" },
    only: (ent) => creatureType(ent) === "humanoid",
    onlyText: "Only a humanoid.",
    upcast: { targets: 1 },
    save: {
      ability: "wis", tags: ["charm"], adv: () => true,
      only: (ctx, target) => creatureType(target) === "humanoid",
      condition: { id: "charmed", options: { castId: null, data: { endsOnDamage: true } } },
    },
    outside: async (ctx) => {
      const npc = activeNpc || nearestNpc;
      if (!npc) {
        s1_note(ctx, "There's no one close enough to charm. The magic fades unused.");
        return;
      }
      prepareNpc(npc);
      const bonus = Math.floor(((npc.dc || 10) - 10) / 2);
      const roll = 1 + Math.floor(Math.random() * 20);
      const total = roll + bonus;
      const saved = total >= ctx.dc;
      showDiceRoll({ roll, bonus, total, dc: ctx.dc, success: !saved, label: "Charm Person" }, { reason: `${npc.name}: Wisdom save`, breakdown: `${roll}${modText(bonus)} = ${total} vs DC ${ctx.dc}` });
      spellFxImpact(npc, ctx.fx);
      if (saved) {
        s1_note(ctx, `${npc.name} blinks and shakes off your charm.`);
        return;
      }
      const before = npc.attitude;
      shiftAttitude(npc, 2);
      S1_CHARMS.set(ctx.castId, { npc, gained: npc.attitude - before });
      ctx.lasting({ minutes: 60, name: `Charm Person (${npc.name})` });
      if (activeNpc === npc) renderConversation();
      s1_note(ctx, `${npc.name} suddenly finds you very good company. It will last an hour, and they'll know what you did.`);
    },
    onLastingEnd: (entry) => {
      const charm = S1_CHARMS.get(entry.castId);
      if (!charm) return;
      S1_CHARMS.delete(entry.castId);
      shiftAttitude(charm.npc, -(charm.gained + 1));
      logEvent("Magic", `${charm.npc.name} realizes you charmed them, and resents it.`);
    },
  },
  {
    id: "chromatic_orb", name: "Chromatic Orb", level: 1, school: "evocation", classes: ["sorcerer", "wizard"],
    range: 90, target: "creature",
    text: "You hurl a 4-inch sphere of raw energy: a ranged spell attack for 3d8 acid, cold, fire, lightning, poison or thunder damage. The orb takes whichever of those the target resists least.",
    short: "Spell attack, 3d8 of the best element.",
    higher: "+1d8 for each slot level above 1st.",
    dealsDamage: true,
    fx: { color: "#e08cff", glow: "#ffffff", cast: "spiral", travel: "orb", impact: "explode", particle: "star" },
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      const type = s1_bestType(target, ["fire", "lightning", "cold", "acid", "thunder", "poison"]);
      const look = { ...ctx, fx: { ...ctx.fx, ...S1_ORB_LOOKS[type] } };
      await spellFxTravel(look, target, true);
      const result = ctx.attackRoll(target);
      await spellFxTravel(look, target, false, result.hit);
      await ctx.wait(0.3);
      if (!result.hit) {
        combatSound("miss");
        if (target !== player) actorDodge(target);
        ctx.log(`The ${type} orb misses ${ctx.nameOf(target)}.`);
        return;
      }
      spellFxImpact(target, look.fx);
      const extras = heroHitExtras(target, "spell", result.crit);
      const total = await ctx.roll([3 + ctx.upcast, 8], { type, crit: result.crit, extra: extras.groups });
      const dealt = await ctx.hurt(target, total, type, { crit: result.crit });
      ctx.log(`${result.crit ? "Critical! " : ""}A ${type} orb bursts on ${ctx.nameOf(target)} for ${dealt}.`);
      for (const after of extras.after) await after.run(ctx, target, after.status);
    },
  },
  {
    id: "color_spray", name: "Color Spray", level: 1, school: "illusion", classes: ["sorcerer", "wizard"],
    range: "self", target: "cone", area: { length: 15 },
    text: "A dazzling spray of colored light. Roll 6d10: starting with the creature in the 15-ft cone with the fewest hit points, each whose hit points fit in the total is blinded until the end of your next turn. Unconscious and sightless creatures are unaffected.",
    short: "15-ft cone: blind 6d10 HP of creatures.",
    higher: "+2d10 for each slot level above 1st.",
    fx: { color: "#ff6ad5", glow: "#fff6a0", cast: "flare", impact: "sparkle", area: "pattern", particle: "star" },
    combatOnly: true,
    run: async (ctx) => {
      if (!ctx.inCombat) return;
      await s1_hpPool(ctx, [6 + 2 * ctx.upcast, 10],
        (t) => hasCondition(t, "unconscious") || hasCondition(t, "blinded"),
        (t) => s1_untilEndOfNextTurn(ctx, t, "blinded", { name: "Dazzled" }));
    },
  },
  {
    id: "command", name: "Command", level: 1, school: "enchantment", classes: ["cleric", "paladin"],
    range: 60, target: "creatures", count: 1, duration: 1,
    text: "You speak a one-word command: Approach, Drop, Flee, Grovel or Halt. A creature that fails a Wisdom save obeys on its next turn, and that is all it does. Undead ignore it.",
    short: "WIS save or it obeys one word on its turn.",
    higher: "One more creature for each slot level above 1st.",
    fx: { color: "#ffd36b", glow: "#ffffff", cast: "pray", travel: "none", impact: "glyph", glyph: "☝" },
    only: (ent) => creatureType(ent) !== "undead",
    onlyText: "Undead don't heed commands.",
    upcast: { targets: 1 },
    save: {
      ability: "wis",
      only: (ctx, target) => creatureType(target) !== "undead",
      onFail: async (ctx, target) => {
        const word = ctx.shared.word || "halt";
        ctx.log(`${ctx.nameOf(target)} must ${S1_COMMANDS[word].toLowerCase()}!`);
        s1_hook(ctx.castId, target, {
          start: async (ent, zone) => {
            addStatus(ent, "command", { source: player, castId: ctx.castId, rounds: 1, name: `Commanded: ${S1_COMMANDS[word]}` });
            if (word === "approach") await pushCreature(ent, 30, entTile(player), { pull: true });
            else if (word === "flee") await pushCreature(ent, 30, entTile(player));
            else if (word === "grovel") addStatus(ent, "prone", { source: player });
            else if (word === "drop") fxBurst(ent.x, ent.y, ["#c9b98c", "#ffffff"], 8, 50);
            appendCombatLog(`${entName(ent)} obeys: ${S1_COMMANDS[word]}.`);
            removeZone(zone);
          },
        });
      },
    },
    run: async (ctx) => {
      const word = await askReaction({
        title: "Command",
        text: "Which word do you speak?",
        options: Object.entries(S1_COMMANDS).map(([value, label]) => ({ value, label })),
        free: true,
      });
      ctx.shared.word = S1_COMMANDS[word] ? word : "halt";
      fxGlyph(player.x, player.y - 64, `${S1_COMMANDS[ctx.shared.word]}!`, ctx.fx, { size: 20, life: 1.2 });
      await standardSpell(ctx);
    },
  },
  {
    id: "compelled_duel", name: "Compelled Duel", level: 1, school: "enchantment", classes: ["paladin"],
    cast: "bonus", range: 30, target: "creature", conc: true, duration: 10,
    text: "You challenge a creature to single combat. On a failed Wisdom save it is drawn to you for up to a minute, ignoring your companions to come at you.",
    short: "WIS save or it fights only you.",
    fx: { color: "#ffb05c", glow: "#fff0d0", cast: "pray", travel: "chain", impact: "chains", glyph: "⚔" },
    save: {
      ability: "wis",
      onFail: async (ctx, target) => {
        ctx.addStatus(target, "compelled_duel", {});
        let held = [];
        const release = () => {
          for (const ent of held) ent.untargetable = false;
          held = [];
        };
        s1_hook(ctx.castId, target, {
          start: () => {
            release();
            held = allyFighters().map((f) => f.ent).filter((ent) => !ent.untargetable);
            for (const ent of held) ent.untargetable = true;
          },
          end: release,
          removed: release,
        });
        s1_hook(ctx.castId, player, { start: release });
      },
    },
  },
  {
    id: "comprehend_languages", name: "Comprehend Languages", level: 1, school: "divination", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: "self", target: "self", ritual: true, minutes: 60, noCombat: true,
    text: "For an hour you understand the literal meaning of any spoken language you hear and any writing you touch. You have advantage on History and Investigation checks that hinge on old or foreign writing.",
    short: "Understand any language for an hour.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "mind", particle: "rune" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { skillAdv: ["history", "investigation"] } });
      s1_flavor(ctx, "Strange letters swim into sense: for the next hour every tongue and script is plain to you.");
    },
  },
  {
    id: "create_or_destroy_water", name: "Create or Destroy Water", level: 1, school: "transmutation", classes: ["cleric", "druid"],
    range: 30, target: "none", noCombat: true,
    text: "You fill a container with up to 10 gallons of clean water, call a light rain over a small area, or make the same amount of water vanish, clearing fog as well.",
    short: "Make or remove 10 gallons of water.",
    higher: "10 more gallons for each slot level above 1st.",
    fx: { color: "#6ab0e8", glow: "#e0f4ff", cast: "nature", particle: "drop" },
    outside: async (ctx) => {
      fxParticles(player.x, player.y - 60, { color: "#6ab0e8", glow: "#e0f4ff", particle: "drop" }, 24, 30, 10);
      s1_flavor(ctx, `${10 * ctx.level} gallons of cool, clean water pour from the air: waterskins full, dust washed away.`);
    },
  },
  {
    id: "cure_wounds", name: "Cure Wounds", level: 1, school: "evocation", classes: ["bard", "cleric", "druid", "paladin", "ranger"],
    range: "touch", target: "creature", affects: "ally",
    text: "A creature you touch regains 1d8 + your spellcasting modifier hit points. Undead and constructs are unaffected.",
    short: "Touch: heal 1d8 + modifier.",
    higher: "+1d8 for each slot level above 1st.",
    fx: { color: "#9fe08a", glow: "#ffffff", cast: "pray", impact: "heal", particle: "star" },
    upcast: { dice: 1 },
    heal: { dice: [1, 8], mod: true },
  },
  {
    id: "detect_evil_and_good", name: "Detect Evil and Good", level: 1, school: "divination", classes: ["cleric", "paladin"],
    range: "self", target: "self", conc: true, minutes: 10, noCombat: true,
    text: "For up to 10 minutes you sense any aberration, celestial, elemental, fey, fiend or undead within 30 ft, and where it is.",
    short: "Sense otherworldly and undead creatures nearby.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", particle: "star" },
    outside: async (ctx) => {
      ctx.lasting({});
      const kinds = ["aberration", "celestial", "elemental", "fey", "fiend", "undead"];
      const found = s1_hostilesNear(30).filter((h) => kinds.includes(creatureType(h)));
      for (const h of found) fxGlyph(h.x, h.y - 50, "⚠", ctx.fx, { size: 24, life: 2 });
      s1_flavor(ctx, found.length ? `You feel ${found.length === 1 ? "a presence" : `${found.length} presences`} close by: ${[...new Set(found.map((h) => `${h.kind} (${creatureType(h)})`))].join(", ")}.` : "Nothing unnatural stirs within 30 ft. You'll keep sensing for the next 10 minutes.");
    },
  },
  {
    id: "detect_magic", name: "Detect Magic", level: 1, school: "divination", classes: ["bard", "cleric", "druid", "paladin", "ranger", "sorcerer", "wizard"],
    range: "self", target: "self", conc: true, ritual: true, minutes: 10, noCombat: true,
    text: "For up to 10 minutes you sense magic within 30 ft, seeing a faint aura around anything that bears it. Nearby hidden caches show their glimmer, your pack's enchanted items light up, and you have advantage on Arcana checks.",
    short: "See auras of magic within 30 ft.",
    fx: { color: "#b08cff", glow: "#f0e8ff", cast: "spiral", particle: "rune" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { skillAdv: ["arcana"] } });
      const sites = hiddenSitesNear(TILE * 6);
      for (const site of sites) revealSite(site, "Detect Magic shows a glimmer");
      const items = s1_magicItems();
      const parts = [];
      if (sites.length) parts.push(`${sites.length} hidden thing${sites.length === 1 ? "" : "s"} nearby glimmer${sites.length === 1 ? "s" : ""}`);
      if (items.length) parts.push(`in your pack, ${items.slice(0, 4).map((i) => i.name).join(", ")}${items.length > 4 ? "…" : ""} ${items.length === 1 ? "glows" : "glow"}`);
      s1_flavor(ctx, parts.length ? `Auras bloom around you: ${parts.join("; ")}.` : "No aura stirs within 30 ft. You keep watching for 10 minutes.");
    },
  },
  {
    id: "detect_poison_and_disease", name: "Detect Poison and Disease", level: 1, school: "divination", classes: ["cleric", "druid", "paladin", "ranger"],
    range: "self", target: "self", conc: true, ritual: true, minutes: 10, noCombat: true,
    text: "For up to 10 minutes you sense poisons, poisonous creatures and diseases within 30 ft and know their kind. You have advantage on Medicine checks while it lasts.",
    short: "Sense poison and disease nearby.",
    fx: { color: "#7ab04a", glow: "#e0ffb0", cast: "nature", particle: "bubble" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { skillAdv: ["medicine"] } });
      const tainted = s1_hostilesNear(30).filter((h) => /Corpse|Ghoul|Lurker/.test(h.kind || ""));
      s1_flavor(ctx, tainted.length ? `A sour taint hangs nearby: ${[...new Set(tainted.map((h) => h.kind))].join(", ")} carries rot and poison.` : "Your food, your water and the air around you all feel clean.");
    },
  },
  {
    id: "disguise_self", name: "Disguise Self", level: 1, school: "illusion", classes: ["bard", "sorcerer", "wizard"],
    range: "self", target: "self", minutes: 60, noCombat: true,
    text: "For an hour you look like someone else: taller or shorter, heavier or thinner, dressed however you like. A close inspection can see through it. You have advantage on Deception while disguised.",
    short: "Look like someone else for an hour.",
    fx: { color: "#b08cff", glow: "#ffffff", cast: "spiral", impact: "sparkle", particle: "star" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { skillAdv: ["deception"] } });
      fxSwirl(player.x, player.y - 20, ctx.fx, { radius: 30, inward: false, life: 0.9 });
      s1_flavor(ctx, "Your face and clothes ripple into a stranger's. For an hour you have advantage on Deception.");
    },
  },
  {
    id: "dissonant_whispers", name: "Dissonant Whispers", level: 1, school: "enchantment", classes: ["bard"],
    range: 60, target: "creature",
    text: "A discordant melody only one creature can hear. It makes a Wisdom save: 3d6 psychic and it must use its reaction to flee as far as it can from you on a failure; half damage on a success.",
    short: "WIS save, 3d6 psychic, it flees.",
    higher: "+1d6 for each slot level above 1st.",
    fx: { color: "#c87ad8", glow: "#f6e0ff", cast: "song", travel: "note", impact: "psychic", particle: "note", glyph: "≀" },
    upcast: { dice: 1 },
    save: {
      ability: "wis", dice: [3, 6], type: "psychic", half: true,
      onFail: async (ctx, target) => {
        if (target === player || !canReact(target) || !combatState) return;
        const speed = effectiveSpeed(target, ctx.fighter(target)?.speed ?? 30);
        const moved = await ctx.push(target, speed);
        ctx.addStatus(target, "dissonant_whispers", { rounds: 1, castId: null });
        ctx.log(`${ctx.nameOf(target)} reels away${moved ? ` ${moved} ft` : ""}, clutching its head.`);
      },
    },
  },
  {
    id: "divine_favor", name: "Divine Favor", level: 1, school: "evocation", classes: ["paladin"],
    cast: "bonus", range: "self", target: "self", conc: true, duration: 10, combatOnly: true,
    text: "Your prayer fills your weapon with radiance: for up to a minute your weapon hits deal an extra 1d4 radiant.",
    short: "+1d4 radiant on weapon hits.",
    fx: { color: "#ffe28a", glow: "#ffffff", cast: "pray", impact: "radiant", particle: "star" },
    status: { id: "divine_favor" },
  },
  {
    id: "ensnaring_strike", name: "Ensnaring Strike", level: 1, school: "conjuration", classes: ["ranger"],
    cast: "bonus", range: "self", target: "self", conc: true, duration: 10, combatOnly: true,
    text: "The next time you hit with a weapon attack, thorny vines lash the target: Strength save (advantage if Large or bigger) or restrained, taking 1d6 piercing at the start of each of its turns. It can use its action on a Strength check to tear free.",
    short: "Next hit: STR save or restrained, 1d6 per turn.",
    higher: "+1d6 piercing per turn for each slot level above 1st.",
    fx: { color: "#6fa84a", glow: "#e6ffb0", cast: "nature", impact: "vines", thorns: true, particle: "leaf" },
    run: async (ctx) => {
      s1_readyWeapon(ctx, "ensnaring_strike", {
        kinds: ["weapon"], once: true,
        onHit: async (c, target, status) => {
          if (!c.alive(target)) return;
          const { dc, upcast } = status.data;
          fxVines(target.x, target.y + 4, { color: "#6fa84a", glow: "#e6ffb0" }, { thorns: true });
          const big = ["Large", "Huge", "Gargantuan"].includes(creatureSize(target));
          if (s1_saveOf(target, "str", dc, "Ensnaring Strike", { adv: big })) {
            appendCombatLog(`${entName(target)} tears through the vines.`);
            endCast(status.castId, null);
            return;
          }
          addStatus(target, "restrained", {
            source: player, castId: status.castId, name: "Ensnared", color: "#6fa84a",
            data: { escape: dc, escapeAbility: "str" },
            startDamage: { dice: [1 + upcast, 6], type: "piercing" },
          });
          appendCombatLog(`Vines bind ${entName(target)} fast.`);
        },
      });
    },
  },
  {
    id: "entangle", name: "Entangle", level: 1, school: "conjuration", classes: ["druid"],
    range: 90, target: "point", area: { size: 20 }, conc: true, duration: 10,
    text: "Grasping weeds and vines sprout in a 20-ft square, which becomes difficult terrain. Each creature there makes a Strength save or is restrained for up to a minute; it can spend its action on a Strength check to break free.",
    short: "20-ft square: STR save or restrained.",
    fx: { color: "#5a9a3a", glow: "#d8ffb0", cast: "nature", impact: "vines", area: "vines", zone: "vines", particle: "leaf" },
    save: {
      ability: "str",
      condition: (ctx) => ({ id: "restrained", options: { name: "Entangled", data: { escape: ctx.dc, escapeAbility: "str" } } }),
    },
    run: async (ctx) => {
      if (!ctx.inCombat) return;
      ctx.zone({ tiles: ctx.tiles, difficult: true, style: "vines", name: "Entangle" });
      await standardSpell(ctx);
    },
  },
  {
    id: "expeditious_retreat", name: "Expeditious Retreat", level: 1, school: "transmutation", classes: ["sorcerer", "warlock", "wizard"],
    cast: "bonus", range: "self", target: "self", conc: true, minutes: 10,
    text: "You move with uncanny speed. When you cast it you Dash, and for up to 10 minutes you can Dash again as a bonus action on each of your turns.",
    short: "Dash now and as a bonus action each turn.",
    fx: { color: "#7cd8c8", glow: "#e8fff8", cast: "spiral", impact: "wind", particle: "feather" },
    sustain: {
      cost: "bonus", label: "Dash (Expeditious Retreat)", icon: "»",
      text: "Expeditious Retreat: Dash as a bonus action.",
      run: async (ctx) => {
        combatState.eco.move += player.speed;
        fxSwirl(player.x, player.y - 10, ctx.fx, { radius: 30, inward: false, life: 0.5 });
        appendCombatLog(`You streak forward: +${player.speed} ft of movement.`);
        combatState.status = `${combatState.eco.move} ft of movement left.`;
      },
    },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { speedBonus: 30 } });
        s1_flavor(ctx, "Your feet barely touch the ground: +30 ft speed for 10 minutes.");
        return;
      }
      ctx.addStatus(player, "expeditious_retreat", {});
      combatState.eco.move += player.speed;
      spellFxImpact(player, ctx.fx);
      ctx.log(`Expeditious Retreat: you Dash (+${player.speed} ft) and can Dash as a bonus action each turn.`);
    },
  },
  {
    id: "faerie_fire", name: "Faerie Fire", level: 1, school: "evocation", classes: ["bard", "druid"],
    range: 60, target: "point", area: { size: 20 }, conc: true, duration: 10,
    text: "Everything in a 20-ft cube is outlined in blue, green or violet light. Each creature there that fails a Dexterity save glows for up to a minute: attacks against it have advantage and it can't benefit from being invisible.",
    short: "20-ft cube: DEX save or attacks have advantage.",
    fx: { color: "#c08cff", glow: "#e8fff0", cast: "flare", impact: "glyph", glyph: "✧", area: "holy", particle: "star" },
    save: {
      ability: "dex",
      condition: { id: "faerie_fire" },
      onFail: async (ctx, target) => {
        if (hasCondition(target, "invisible")) removeStatus(target, "invisible");
      },
    },
  },
  {
    id: "false_life", name: "False Life", level: 1, school: "necromancy", classes: ["sorcerer", "wizard"],
    range: "self", target: "self", minutes: 60,
    text: "A necromantic semblance of life bolsters you: 1d4 + 4 temporary hit points for an hour.",
    short: "1d4 + 4 temporary HP.",
    higher: "+5 temporary hit points for each slot level above 1st.",
    fx: { color: "#7fd27a", glow: "#e8ffd8", cast: "dark", impact: "necrotic", particle: "skull" },
    run: async (ctx) => {
      const amount = await ctx.roll([1, 4], { flat: 4 + 5 * ctx.upcast, flatLabel: "Flat", title: "False Life" });
      spellFxImpact(player, ctx.fx);
      ctx.tempHp(player, amount);
      player.tempHpLasting = Math.max(player.tempHpLasting || 0, amount);
      ctx.lasting({ minutes: 60 });
      ctx.log(`False Life: ${amount} temporary hit points for the next hour.`);
    },
    onLastingEnd: () => {
      if (hasLastingSpell("armor_of_agathys")) return;
      player.tempHpLasting = 0;
      if (!combatState) player.tempHp = 0;
    },
  },
  {
    id: "feather_fall", name: "Feather Fall", level: 1, school: "transmutation", classes: ["bard", "sorcerer", "wizard"],
    cast: "reaction", range: 60, target: "none",
    text: "When you or up to five creatures you can see fall, you slow the descent to 60 ft per round for a minute. A creature that lands takes no falling damage.",
    short: "Reaction: falling creatures drift down safely.",
    fx: { color: "#e8f0ff", glow: "#ffffff", cast: "spiral", particle: "feather" },
    run: async (ctx) => s1_flavor(ctx, "You drift down as lightly as a feather.", 14),
  },
  {
    id: "find_familiar", name: "Find Familiar", level: 1, school: "conjuration", classes: ["wizard"],
    range: 10, target: "none", ritual: true,
    text: "You gain the service of a spirit familiar in the form of a small animal. It can't attack, but in a fight it flits beside a foe and takes the Help action, giving your next attack against that foe advantage. Outside a fight its keen senses give you advantage on Perception.",
    short: "A familiar that Helps you; Perception advantage.",
    fx: { color: "#c8b8ff", glow: "#ffffff", cast: "rune", particle: "feather" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { skillAdv: ["perception"] }, minutes: 7 * 24 * 60, name: "Familiar" });
      fxParticles(player.x + 24, player.y - 40, { color: "#c8b8ff", glow: "#ffffff", particle: "feather" }, 14, 14, 50);
      s1_note(ctx, "An owl of soft grey smoke settles on your shoulder. It keeps watch: advantage on Perception while it stays with you.");
    },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        await ctx.spell.outside(ctx);
        return;
      }
      const tile = ctx.freeTilesNear(entTile(player), 2)[1] || ctx.freeTilesNear(entTile(player), 1)[0];
      await ctx.summon({
        name: "Owl Familiar", hp: 1, ac: 11, look: "familiar", noAttack: true, flies: true, speed: 60, creature: "fey",
        saves: { str: -3, dex: 1, con: -1, int: -4, wis: 1, cha: -2 },
        act: async (f) => {
          const c = combatState;
          const foes = aliveFoeFighters();
          if (!foes.length) return;
          const target = foes.slice().sort((a, b) => fighterGap(c.heroF, a) - fighterGap(c.heroF, b))[0];
          if (fighterGap(f, target) > 1) {
            const spot = freeTilesNear(fighterTile(target), 1, 1)[0];
            if (spot && tileGap(fighterTile(f), spot) * GRID_FEET <= 60) await placeEnt(f.ent, spot, { slide: true, time: 0.3 });
          }
          if (fighterAlive(f) && fighterGap(f, target) <= 1) {
            c.edge = "Familiar's Help";
            c.edgeTarget = target.ent;
            fxParticles(target.ent.x, target.ent.y - 30, { color: "#c8b8ff", glow: "#ffffff", particle: "feather" }, 8, 12, 30);
            appendCombatLog(`Your familiar harries ${target.ent.kind}: your next attack against it has advantage.`);
          }
        },
      }, tile);
      ctx.log("Your familiar answers the call.");
    },
  },
  {
    id: "fog_cloud", name: "Fog Cloud", level: 1, school: "conjuration", classes: ["druid", "ranger", "sorcerer", "wizard"],
    range: 120, target: "point", area: { radius: 20 }, conc: true, minutes: 60,
    text: "A 20-ft-radius sphere of thick fog fills the area for up to an hour, blocking sight through it. Outside a fight, the mist hides your movements (advantage on Stealth).",
    short: "20-ft fog that blocks sight.",
    higher: "The radius grows by 20 ft for each slot level above 1st.",
    fx: { color: "#c8d0d8", glow: "#ffffff", cast: "nature", area: "cloud", zone: "fog", particle: "bubble" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { skillAdv: ["stealth"] } });
        fxPuffs(player.x, player.y - 10, "#c8d0d8", 18, 20, 50);
        s1_flavor(ctx, "Grey fog rolls out around you, swallowing the path. Advantage on Stealth while it lasts.");
        return;
      }
      const tiles = ctx.upcast ? ctx.sphere(ctx.point, 20 + 20 * ctx.upcast) : ctx.tiles;
      ctx.zone({ tiles, blocksSight: true, style: "fog", name: "Fog Cloud" });
      ctx.log("A bank of fog billows up, blocking sight.");
    },
  },
  {
    id: "goodberry", name: "Goodberry", level: 1, school: "transmutation", classes: ["druid", "ranger"],
    range: "touch", target: "none",
    text: "Up to ten magic berries appear in your hand. Eating one takes an action, restores 1 hit point and is a day's nourishment. Out of a fight you eat your fill.",
    short: "Ten berries, 1 HP each.",
    fx: { color: "#d8404a", glow: "#ffd0d8", cast: "nature", impact: "heal", particle: "leaf" },
    sustain: (ctx) => {
      const left = ctx.shared.berries || 0;
      if (left <= 0) return null;
      return {
        cost: "action", label: `Eat a Goodberry (${left})`, icon: "●",
        text: "Eat a berry: regain 1 hit point.",
        blocked: () => (player.hp >= player.maxHp ? "You're unhurt." : ""),
        run: async (c) => {
          c.shared.berries -= 1;
          spellFxImpact(player, c.fx);
          const healed = await c.heal(player, 1);
          appendCombatLog(`You eat a goodberry and regain ${healed} HP. ${c.shared.berries} left.`);
        },
      };
    },
    outside: async (ctx) => {
      const healed = await ctx.heal(player, 10);
      fxParticles(player.x, player.y - 30, { color: "#d8404a", glow: "#ffd0d8", particle: "bubble" }, 10, 14, 30);
      s1_note(ctx, healed ? `Ten bright berries: you eat them one by one and regain ${healed} HP. You won't need a meal today.` : "Ten bright berries: a day's nourishment, though you're already hale.");
    },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        await ctx.spell.outside(ctx);
        return;
      }
      ctx.shared.berries = 10;
      fxParticles(player.x, player.y - 30, { color: "#d8404a", glow: "#ffd0d8", particle: "bubble" }, 10, 14, 30);
      ctx.log("Ten goodberries ripen in your palm. Eat one as an action to regain 1 HP.");
    },
  },
  {
    id: "grease", name: "Grease", level: 1, school: "conjuration", classes: ["wizard"],
    range: 60, target: "point", area: { size: 10 }, duration: 10,
    text: "Slick grease coats a 10-ft square for a minute, making it difficult terrain. Each creature there makes a Dexterity save or falls prone, and so does any creature that enters the grease or ends its turn there.",
    short: "10-ft square: DEX save or prone; slippery ground.",
    fx: { color: "#6a4a1a", glow: "#e0c890", cast: "rune", impact: "water", area: "acid", zone: "grease", particle: "drop" },
    save: { ability: "dex", condition: { id: "prone", options: { castId: null } } },
    run: async (ctx) => {
      if (!ctx.inCombat) return;
      ctx.zone({
        tiles: ctx.tiles, difficult: true, style: "grease", name: "Grease",
        onStart: async () => {},
        onEnter: async (ent) => s1_greaseSlip(ctx, ent),
        onEnd: async (ent) => {
          // removeZone also calls onEnd, with the zone itself: ignore that.
          if (!ent || ent.tiles) return;
          s1_greaseSlip(ctx, ent);
        },
      });
      await standardSpell(ctx);
    },
  },
  {
    id: "guiding_bolt", name: "Guiding Bolt", level: 1, school: "evocation", classes: ["cleric"],
    range: 120, target: "creature",
    text: "A flash of light streaks toward a creature: a ranged spell attack for 4d6 radiant. On a hit, the target glows with mystic light until the end of your next turn, and attacks against it have advantage.",
    short: "Spell attack, 4d6 radiant; attacks on it gain advantage.",
    higher: "+1d6 for each slot level above 1st.",
    fx: { color: "#ffe98a", glow: "#fffbe0", cast: "pray", travel: "spear", impact: "radiant", particle: "star" },
    upcast: { dice: 1 },
    attack: {
      ranged: true, dice: [4, 6], type: "radiant",
      onHit: async (ctx, target) => {
        s1_untilEndOfNextTurn(ctx, target, "guiding_bolt");
      },
    },
  },
  {
    id: "hail_of_thorns", name: "Hail of Thorns", level: 1, school: "conjuration", classes: ["ranger"],
    cast: "bonus", range: "self", target: "self", conc: true, duration: 10, combatOnly: true,
    text: "The next time you hit with a ranged weapon attack, your missile bursts into a rain of thorns. The target and each creature within 5 ft of it make a Dexterity save: 1d10 piercing, half on a success.",
    short: "Next hit: 1d10 thorn burst around the target.",
    higher: "+1d10 for each slot level above 1st (up to 6d10).",
    fx: { color: "#8fbf5a", glow: "#f0ffd0", cast: "nature", impact: "vines", thorns: true, particle: "leaf" },
    run: async (ctx) => {
      s1_readyWeapon(ctx, "hail_of_thorns", {
        kinds: ["weapon"], once: true,
        onHit: async (c, target, status) => {
          const { dc, upcast } = status.data;
          const victims = [target, ...c.creaturesNear(target, 5)].filter((ent) => c.alive(ent));
          fxParticles(target.x, target.y - 30, { color: "#8fbf5a", glow: "#f0ffd0", particle: "leaf" }, 20, 30, 30);
          fxVines(target.x, target.y + 4, { color: "#8fbf5a", glow: "#f0ffd0" }, { thorns: true, count: 8 });
          const total = rollDicePlain(Math.min(6, 1 + upcast), 10);
          for (const ent of victims) {
            const saved = s1_saveOf(ent, "dex", dc, "Hail of Thorns");
            const amount = saved ? Math.floor(total / 2) : total;
            const dealt = await hurtCreature(ent, amount, "piercing", { label: "Hail of Thorns" });
            appendCombatLog(`Hail of Thorns: ${entName(ent)} ${saved ? "dodges some, taking" : "takes"} ${dealt} piercing.`);
          }
          endCast(status.castId, null);
        },
      });
    },
  },
  {
    id: "healing_word", name: "Healing Word", level: 1, school: "evocation", classes: ["bard", "cleric", "druid"],
    cast: "bonus", range: 60, target: "creature", affects: "ally",
    text: "A creature you can see within range regains 1d4 + your spellcasting modifier hit points. Undead and constructs are unaffected.",
    short: "Bonus action, 60 ft: heal 1d4 + modifier.",
    higher: "+1d4 for each slot level above 1st.",
    fx: { color: "#b8f0a0", glow: "#ffffff", cast: "song", impact: "heal", particle: "note" },
    upcast: { dice: 1 },
    heal: { dice: [1, 4], mod: true },
  },
  {
    id: "hellish_rebuke", name: "Hellish Rebuke", level: 1, school: "evocation", classes: ["warlock"],
    cast: "reaction", range: 60, target: "creature",
    text: "When a creature you can see within 60 ft damages you, you point and it is engulfed in hellish flame: Dexterity save, 2d10 fire, half on a success.",
    short: "Reaction when hurt: DEX save, 2d10 fire.",
    higher: "+1d10 for each slot level above 1st.",
    fx: { color: "#ff5a2f", glow: "#ffb08a", cast: "dark", travel: "none", impact: "flame", particle: "ember", glyph: "♨" },
    upcast: { dice: 1 },
    save: {
      ability: "dex", dice: [2, 10], type: "fire", half: true,
      onFail: async (ctx, target) => ctx.addStatus(target, "hellish_rebuke", { rounds: 1, castId: null }),
    },
  },
  {
    id: "heroism", name: "Heroism", level: 1, school: "enchantment", classes: ["bard", "paladin"],
    range: "touch", target: "creatures", affects: "ally", count: 1, conc: true, duration: 10, minutes: 1, durationText: "1 minute",
    text: "A willing creature you touch is filled with bravery for up to a minute: it can't be frightened, and at the start of each of its turns it gains temporary hit points equal to your spellcasting modifier.",
    short: "Fearless; temp HP each turn.",
    higher: "One more creature for each slot level above 1st.",
    fx: { color: "#ffd36b", glow: "#fff6d0", cast: "song", impact: "shield", particle: "star", glyph: "♛" },
    upcast: { targets: 1 },
    run: async (ctx) => {
      const bonus = Math.max(0, ctx.mod);
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { condImmune: ["frightened"] } });
        if (bonus) ctx.tempHp(player, bonus);
        s1_flavor(ctx, `Courage floods you: you can't be frightened${bonus ? `, and you gain ${bonus} temporary hit points` : ""}.`);
        return;
      }
      for (const target of ctx.targets.filter((t) => ctx.alive(t))) {
        spellFxImpact(target, ctx.fx);
        if (hasCondition(target, "frightened")) removeStatus(target, "frightened");
        ctx.addStatus(target, "heroism", {});
        s1_hook(ctx.castId, target, {
          start: (ent) => {
            if (hasCondition(ent, "frightened")) removeStatus(ent, "frightened");
            if (bonus) grantTempHp(ent, bonus);
          },
        }, { style: "holy", color: "#ffd36b", glow: "#fff6d0", name: "Heroism" });
        ctx.log(`Heroism: ${ctx.nameOf(target)} ${target === player ? "stand" : "stands"} fearless.`);
      }
    },
  },
  {
    id: "hex", name: "Hex", level: 1, school: "enchantment", classes: ["warlock"],
    cast: "bonus", range: 90, target: "creature", conc: true, minutes: 60,
    text: "You curse a creature for up to an hour. Your attacks that hit it deal an extra 1d6 necrotic, and it has disadvantage on ability checks. If it drops to 0 hit points, you can move the curse to a new creature as a bonus action.",
    short: "+1d6 necrotic on your hits; move it when it dies.",
    higher: "Lasts 8 hours with a 3rd- or 4th-level slot, 24 hours with 5th or higher.",
    fx: { color: "#8a4ac8", glow: "#e2cbff", cast: "dark", travel: "skull", impact: "shadow", particle: "skull", glyph: "◉" },
    sustain: s1_markSustain("hex", "Move Hex"),
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      await spellFxTravel(ctx, target, false, true);
      s1_mark(ctx, target, "hex");
    },
  },
  {
    id: "hunters_mark", name: "Hunter's Mark", level: 1, school: "divination", classes: ["ranger"],
    cast: "bonus", range: 90, target: "creature", conc: true, minutes: 60,
    text: "You mark a creature as your quarry for up to an hour. Your weapon hits against it deal an extra 1d6, and you track it with ease. If it drops to 0 hit points, you can move the mark to a new creature as a bonus action.",
    short: "+1d6 on your weapon hits; move it when it dies.",
    higher: "Lasts 8 hours with a 3rd- or 4th-level slot, 24 hours with 5th or higher.",
    fx: { color: "#6fae5a", glow: "#e6ffd0", cast: "nature", travel: "arrow", impact: "glyph", glyph: "◎", particle: "leaf" },
    sustain: s1_markSustain("hunters_mark", "Move Hunter's Mark"),
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      s1_mark(ctx, target, "hunters_mark");
    },
  },
  {
    id: "identify", name: "Identify", level: 1, school: "divination", classes: ["bard", "wizard"],
    range: "touch", target: "none", ritual: true, noCombat: true,
    text: "You learn the properties of a magic item you touch and how to use it. You study every enchanted item in your pack at once.",
    short: "Learn what your magic items do.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "rune", particle: "rune" },
    outside: async (ctx) => {
      const items = s1_magicItems();
      if (!items.length) {
        s1_flavor(ctx, "Nothing in your pack holds more than ordinary craft.");
        return;
      }
      for (const item of items) logEvent("Identify", `${item.name} (${RARITY[itemRarity(item)].label}): ${item.summary || "its magic is subtle but real."}`);
      s1_flavor(ctx, `You read the enchantments woven into ${items.length} item${items.length === 1 ? "" : "s"}. Their secrets are in your journal.`);
    },
  },
  {
    id: "illusory_script", name: "Illusory Script", level: 1, school: "illusion", classes: ["bard", "warlock", "wizard"],
    range: "touch", target: "none", ritual: true, minutes: 14400, durationText: "10 days", noCombat: true,
    text: "You write a message that only the creatures you choose can read. To anyone else it looks like gibberish or an unrelated text.",
    short: "A secret message for chosen readers.",
    fx: { color: "#5a6ad8", glow: "#d8e0ff", cast: "rune", impact: "glyph", glyph: "✎", particle: "star" },
    outside: async (ctx) => s1_flavor(ctx, "Your ink shimmers and settles into a harmless shopping list. Only the readers you chose will see the truth."),
  },
  {
    id: "inflict_wounds", name: "Inflict Wounds", level: 1, school: "necromancy", classes: ["cleric"],
    range: "touch", target: "creature",
    text: "You touch a creature with necrotic power: a melee spell attack for 3d10 necrotic.",
    short: "Melee spell attack, 3d10 necrotic.",
    higher: "+1d10 for each slot level above 1st.",
    fx: { color: "#4a7a3a", glow: "#b8ff9a", cast: "dark", travel: "none", impact: "necrotic", particle: "skull" },
    upcast: { dice: 1 },
    attack: { ranged: false, dice: [3, 10], type: "necrotic" },
  },
  {
    id: "jump", name: "Jump", level: 1, school: "transmutation", classes: ["druid", "ranger", "sorcerer", "wizard"],
    range: "touch", target: "creature", affects: "ally", duration: 10, minutes: 1, durationText: "1 minute",
    text: "A creature you touch can leap three times as far for a minute. On the field its bounding strides add 10 ft of speed; outside a fight it has advantage on Athletics for jumps and climbs.",
    short: "Triple jumps: +10 ft speed.",
    fx: { color: "#c8e070", glow: "#ffffff", cast: "nature", impact: "wind", particle: "feather" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      spellFxImpact(target, ctx.fx);
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { skillAdv: ["athletics"], speedBonus: 10 } });
        s1_flavor(ctx, "Your legs feel like springs: advantage on Athletics for jumping.");
        return;
      }
      ctx.addStatus(target, "jump", { rounds: 10 });
      if (target === player && playersTurn()) combatState.eco.move += 10;
      ctx.log(`Jump: ${ctx.nameOf(target)} can bound great distances (+10 ft speed).`);
    },
  },
  {
    id: "longstrider", name: "Longstrider", level: 1, school: "transmutation", classes: ["bard", "druid", "ranger", "wizard"],
    range: "touch", target: "creatures", affects: "ally", count: 1, minutes: 60,
    text: "A creature you touch gains 10 ft of speed for an hour.",
    short: "+10 ft speed for an hour.",
    higher: "One more creature for each slot level above 1st.",
    fx: { color: "#e0b457", glow: "#fff2c0", cast: "nature", impact: "wind", particle: "leaf" },
    upcast: { targets: 1 },
    run: async (ctx) => {
      for (const target of (ctx.targets.length ? ctx.targets : [player]).filter((t) => ctx.alive(t))) {
        spellFxImpact(target, ctx.fx);
        if (target === player) {
          ctx.lasting({ mods: { speedBonus: 10 } });
          if (ctx.inCombat && playersTurn()) combatState.eco.move += 10;
        } else ctx.addStatus(target, "longstrider", {});
        ctx.log(`Longstrider: ${ctx.nameOf(target)} ${target === player ? "move" : "moves"} 10 ft faster for an hour.`);
      }
      if (!ctx.inCombat) ctx.note("Your stride lengthens: +10 ft speed for an hour.");
    },
  },
  {
    id: "mage_armor", name: "Mage Armor", level: 1, school: "abjuration", classes: ["sorcerer", "wizard"],
    range: "touch", target: "self", minutes: 480,
    text: "A protective magical force surrounds you for 8 hours while you wear no armor: your base AC becomes 13 + your Dexterity modifier.",
    short: "No armor: AC 13 + DEX for 8 hours.",
    fx: { color: "#7cc8ff", glow: "#e0f4ff", cast: "rune", impact: "shield", particle: "rune" },
    blocked: () => (getEquippedItem("armor") ? "You're wearing armor." : ""),
    run: async (ctx) => {
      spellFxImpact(player, ctx.fx);
      ctx.lasting({ mods: { acBase: 13 }, minutes: 480 });
      ctx.log(`Mage Armor: a shimmer of force settles over you (AC ${player.ac}).`);
      if (!ctx.inCombat) ctx.note(`Mage Armor: your AC is ${player.ac} for the next 8 hours.`);
    },
  },
  {
    id: "magic_missile", name: "Magic Missile", level: 1, school: "evocation", classes: ["sorcerer", "wizard"],
    range: 120, target: "creatures", count: 3,
    text: "Three glowing darts of force strike unerringly. Each deals 1d4 + 1 force; aim them at one creature or spread them among several.",
    short: "3 darts, 1d4 + 1 force each, never miss.",
    higher: "One more dart for each slot level above 1st.",
    dealsDamage: true,
    fx: { color: "#7cc8ff", glow: "#e0f4ff", cast: "rune", travel: "darts", impact: "force", particle: "spark" },
    upcast: { targets: 1 },
    run: async (ctx) => {
      const picks = (ctx.choice.rayTargets?.length ? ctx.choice.rayTargets : ctx.targets).filter(Boolean);
      if (!picks.length) return;
      const darts = 3 + ctx.upcast;
      const order = [];
      for (let i = 0; i < darts; i += 1) order.push(picks[i % picks.length]);
      const each = await ctx.roll([1, 4], { flat: 1, flatLabel: "Dart", type: "force", title: `Magic Missile (${darts} darts, force)` });
      for (const target of order) {
        if (!ctx.alive(target)) continue;
        await spellFxTravel(ctx, target, false, true);
        spellFxImpact(target, ctx.fx);
        const dealt = await ctx.hurt(target, each, "force");
        ctx.log(`A dart strikes ${ctx.nameOf(target)} for ${dealt}.`);
        await ctx.wait(0.12);
      }
    },
  },
  {
    id: "protection_from_evil_and_good", name: "Protection from Evil and Good", level: 1, school: "abjuration", classes: ["cleric", "paladin", "warlock", "wizard"],
    range: "touch", target: "creature", affects: "ally", conc: true, minutes: 10,
    text: "For up to 10 minutes a willing creature you touch is guarded against aberrations, celestials, elementals, fey, fiends and undead: they have disadvantage attacking it, and they can't charm or frighten it.",
    short: "Otherworldly foes and undead attack it at disadvantage.",
    fx: { color: "#f0e6c0", glow: "#ffffff", cast: "pray", impact: "shield", particle: "rune", glyph: "⛤" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      const kinds = ["aberration", "celestial", "elemental", "fey", "fiend", "undead"];
      spellFxImpact(target, ctx.fx);
      if (target === player) ctx.lasting({ mods: { condImmune: ["charmed", "frightened"] }, minutes: 10 });
      if (!ctx.inCombat) {
        s1_flavor(ctx, "A pale ward circles you. For 10 minutes, nothing unnatural can charm or frighten you.");
        return;
      }
      ctx.addStatus(target, "protection_from_evil_and_good", {});
      for (const status of [...statusesOf(target)]) {
        if (["charmed", "frightened"].includes(status.id) && status.source && kinds.includes(creatureType(status.source))) removeStatus(target, status);
      }
      const warded = ctx.foes().filter((foe) => kinds.includes(creatureType(foe)));
      for (const foe of warded) ctx.addStatus(foe, "protection_from_evil_and_good_warded", {});
      ctx.log(`Protection from Evil and Good guards ${ctx.nameOf(target)}${warded.length ? `: ${warded.map((f) => f.kind).join(", ")} recoil${warded.length === 1 ? "s" : ""}` : ""}.`);
    },
  },
  {
    id: "purify_food_and_drink", name: "Purify Food and Drink", level: 1, school: "transmutation", classes: ["cleric", "druid", "paladin"],
    range: 10, target: "none", ritual: true, noCombat: true,
    text: "All nonmagical food and drink within a 5-ft sphere is purified, rid of poison and disease.",
    short: "Make food and drink safe.",
    fx: { color: "#e8f4d0", glow: "#ffffff", cast: "pray", particle: "bubble" },
    outside: async (ctx) => s1_flavor(ctx, "A clean, bright scent rises from your rations and waterskin. Whatever was wrong with them is gone."),
  },
  {
    id: "ray_of_sickness", name: "Ray of Sickness", level: 1, school: "necromancy", classes: ["sorcerer", "wizard"],
    range: 60, target: "creature",
    text: "A ray of sickening greenish energy: a ranged spell attack for 2d8 poison. On a hit the target makes a Constitution save or is poisoned until the end of your next turn.",
    short: "Spell attack, 2d8 poison; CON save or poisoned.",
    higher: "+1d8 for each slot level above 1st.",
    fx: { color: "#8ac040", glow: "#e8ff9a", cast: "dark", travel: "ray", impact: "poison", particle: "bubble" },
    upcast: { dice: 1 },
    attack: {
      ranged: true, dice: [2, 8], type: "poison",
      onHit: async (ctx, target) => {
        if (ctx.save(target, "con", { tags: ["poison"] })) {
          ctx.log(`${ctx.nameOf(target)} keeps its stomach.`);
          return;
        }
        s1_untilEndOfNextTurn(ctx, target, "poisoned");
      },
    },
  },
  {
    id: "sanctuary", name: "Sanctuary", level: 1, school: "abjuration", classes: ["cleric"],
    cast: "bonus", range: 30, target: "creature", affects: "ally", duration: 10, combatOnly: true,
    text: "You ward a creature for a minute. A foe that would attack it must first make a Wisdom save or choose another target. If the warded creature attacks or harms a foe, the ward ends.",
    short: "Foes must pass a WIS save to attack it.",
    fx: { color: "#e8f4ff", glow: "#ffffff", cast: "pray", impact: "shield", particle: "feather", glyph: "☮" },
    run: async (ctx) => {
      const warded = ctx.targets[0] || player;
      if (!ctx.inCombat || !ctx.alive(warded)) return;
      spellFxImpact(warded, ctx.fx);
      ctx.addStatus(warded, "sanctuary", {});
      const clear = () => {
        warded.untargetable = false;
      };
      for (const foe of ctx.foes()) {
        s1_hook(ctx.castId, foe, {
          start: (ent) => {
            const saved = foeSavingThrow(ent, "wis", ctx.dc, "Sanctuary").saved;
            warded.untargetable = !saved;
            if (!saved) appendCombatLog(`${ent.kind} can't bring itself to attack ${warded === player ? "you" : entName(warded)}.`);
          },
          end: clear,
          removed: clear,
        });
      }
      let before = s1_foeHpSum();
      s1_hook(ctx.castId, warded, {
        start: () => {
          clear();
          before = s1_foeHpSum();
        },
        end: () => {
          if (warded === player && s1_foeHpSum() < before) ctx.endCast("You struck at a foe, and your Sanctuary fades.");
        },
        removed: clear,
      });
      ctx.log(`Sanctuary wards ${ctx.nameOf(warded)}.`);
    },
  },
  {
    id: "searing_smite", name: "Searing Smite", level: 1, school: "evocation", classes: ["paladin"],
    cast: "bonus", range: "self", target: "self", conc: true, duration: 10, combatOnly: true,
    text: "The next time you hit with a melee weapon attack, your weapon flares white-hot: an extra 1d6 fire, and the target ignites. At the start of each of its turns it makes a Constitution save, taking 1d6 fire on a failure; a success puts the fire out.",
    short: "Next hit: +1d6 fire and the target burns.",
    higher: "+1d6 to the initial hit for each slot level above 1st.",
    fx: { color: "#ff8a3c", glow: "#fff0c0", cast: "pray", impact: "flame", particle: "ember" },
    run: async (ctx) => {
      s1_readyWeapon(ctx, "searing_smite", {
        kinds: ["weapon"], once: true, dice: [1 + ctx.upcast, 6], type: "fire", color: "#b8502a",
        onHit: async (c, target, status) => {
          spellFxSmite(target, "#ff8a3c");
          if (!c.alive(target)) return;
          const dc = status.data.dc;
          addStatus(target, "searing_smite_burn", { source: player, castId: status.castId });
          s1_hook(status.castId, target, {
            start: async (ent, zone) => {
              if (s1_saveOf(ent, "con", dc, "Searing Smite: douse the flames")) {
                removeStatus(ent, "searing_smite_burn");
                removeZone(zone);
                appendCombatLog(`${entName(ent)} beats out the flames.`);
                return;
              }
              const amount = rollDicePlain(1, 6);
              fxParticles(ent.x, ent.y - 20, { color: "#ff6a2a", glow: "#ffd08a", particle: "ember" }, 14, 14, 70);
              const dealt = await hurtCreature(ent, amount, "fire", { label: "Searing Smite" });
              appendCombatLog(`Searing Smite: ${entName(ent)} burns for ${dealt} fire.`);
            },
          }, { style: "flames", color: "#ff6a2a", glow: "#ffd08a", name: "Searing Smite" });
        },
      });
    },
  },
  {
    id: "shield", name: "Shield", level: 1, school: "abjuration", classes: ["sorcerer", "wizard"],
    cast: "reaction", range: "self", target: "self",
    text: "When an attack would hit you, an invisible barrier of force springs up: +5 AC until the start of your next turn, including against the triggering attack.",
    short: "Reaction: +5 AC until your next turn.",
    fx: { color: "#9ad8ff", glow: "#ffffff", cast: "rune", impact: "shield", particle: "spark", glyph: "⛉" },
    run: async (ctx) => {
      spellFxImpact(player, ctx.fx);
      ctx.addStatus(player, "shield_spell", { rounds: 1 });
      ctx.log("Shield: a pane of force snaps into place (+5 AC).");
    },
  },
  {
    id: "shield_of_faith", name: "Shield of Faith", level: 1, school: "abjuration", classes: ["cleric", "paladin"],
    cast: "bonus", range: 60, target: "creature", affects: "ally", conc: true, minutes: 10,
    text: "A shimmering field of faith surrounds a creature of your choice, granting +2 AC for up to 10 minutes.",
    short: "+2 AC.",
    fx: { color: "#ffe9a8", glow: "#ffffff", cast: "pray", impact: "shield", particle: "star", glyph: "⛨" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      spellFxImpact(target, ctx.fx);
      if (!ctx.inCombat) {
        s1_persistOnHero(ctx, "shield_of_faith");
        ctx.lasting({ minutes: 10 });
        s1_flavor(ctx, "A shimmering field of faith surrounds you: +2 AC for the next 10 minutes.");
        return;
      }
      ctx.addStatus(target, "shield_of_faith", {});
      ctx.log(`Shield of Faith: ${ctx.nameOf(target)} ${target === player ? "gain" : "gains"} +2 AC.`);
    },
  },
  {
    id: "silent_image", name: "Silent Image", level: 1, school: "illusion", classes: ["bard", "sorcerer", "wizard"],
    range: 60, target: "point", area: { size: 15 }, conc: true, minutes: 10,
    text: "You create the image of an object, creature or other visible thing no larger than a 15-ft cube. It makes no sound, but it blocks sight until seen through, and you can move it with your action. Outside a fight it covers your movements (advantage on Stealth).",
    short: "A 15-ft illusion that blocks sight; move it.",
    fx: { color: "#b08cff", glow: "#ffffff", cast: "spiral", area: "arcane", zone: "force", particle: "star" },
    sustain: {
      cost: "action", label: "Move Silent Image", icon: "◈", target: "point", range: 60, area: { size: 15 },
      text: "Silent Image: move the illusion somewhere within 60 ft.",
      run: async (ctx, choice) => {
        const zone = ctx.shared.image;
        if (!zone || !choice.tiles?.length) return;
        moveZone(zone, choice.tiles);
        combatState.terrainEpoch = (combatState.terrainEpoch || 0) + 1;
        fxTiles(choice.tiles, { ...ctx.fx, area: "arcane" }, { life: 0.6 });
        appendCombatLog("The illusion glides to a new spot.");
      },
    },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { skillAdv: ["stealth"] } });
        s1_flavor(ctx, "A convincing illusion of a hedge rises between you and prying eyes. Advantage on Stealth while it lasts.");
        return;
      }
      ctx.shared.image = ctx.zone({ tiles: ctx.tiles, blocksSight: true, style: "force", color: "#9a7ad8", glow: "#f0e8ff", name: "Silent Image" });
      ctx.log("A silent illusion shimmers into being, blocking line of sight.");
    },
  },
  {
    id: "sleep", name: "Sleep", level: 1, school: "enchantment", classes: ["bard", "sorcerer", "wizard"],
    range: 90, target: "point", area: { radius: 20 },
    text: "Roll 5d8: starting with the creature with the fewest hit points in a 20-ft radius, each whose hit points fit in the total falls unconscious for a minute, or until it takes damage. Undead and creatures that can't be charmed are unaffected.",
    short: "20-ft radius: 5d8 HP of creatures fall asleep.",
    higher: "+2d8 for each slot level above 1st.",
    fx: { color: "#b8c4ff", glow: "#ffffff", cast: "mind", impact: "sleep", area: "cloud", particle: "zz" },
    combatOnly: true,
    run: async (ctx) => {
      if (!ctx.inCombat) return;
      await s1_hpPool(ctx, [5 + 2 * ctx.upcast, 8],
        (t) => hasCondition(t, "unconscious") || creatureType(t) === "undead" || (t === player ? hasTrait("feyAncestry") : (foeStats(t).condImmune || []).includes("charmed")),
        (t) => ctx.addStatus(t, "unconscious", { rounds: 10, castId: null, name: "Asleep", data: { endsOnDamage: true } }));
    },
  },
  {
    id: "speak_with_animals", name: "Speak with Animals", level: 1, school: "divination", classes: ["bard", "druid", "ranger"],
    range: "self", target: "self", ritual: true, minutes: 10, noCombat: true,
    text: "For 10 minutes you can understand and talk with beasts. Their knowledge is limited, but they can tell you about nearby places and creatures. You have advantage on Animal Handling.",
    short: "Talk with beasts for 10 minutes.",
    fx: { color: "#c8a060", glow: "#fff0c8", cast: "nature", particle: "leaf" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { skillAdv: ["animal"] } });
      const beasts = s1_hostilesNear(120).filter((h) => creatureType(h) === "beast");
      s1_flavor(ctx, beasts.length ? `A crow on a branch mutters about the ${[...new Set(beasts.map((h) => h.kind))].join(" and ")} prowling nearby.` : "Birdsong turns into gossip: nothing dangerous has passed this way lately.");
    },
  },
  {
    id: "tashas_hideous_laughter", name: "Tasha's Hideous Laughter", level: 1, school: "enchantment", classes: ["bard", "wizard"],
    range: 30, target: "creature", conc: true, duration: 10,
    text: "A creature finds everything hilarious: on a failed Wisdom save it falls prone in fits of laughter, incapacitated and unable to stand, for up to a minute. It repeats the save at the end of each of its turns and whenever it takes damage. Creatures of Intelligence 3 or lower are unaffected.",
    short: "WIS save or prone and incapacitated.",
    fx: { color: "#ff9ad5", glow: "#fff0f8", cast: "song", travel: "note", impact: "psychic", particle: "note", glyph: "☺" },
    only: (ent) => s1_intMod(ent) > -4,
    onlyText: "It isn't clever enough to get the joke.",
    save: {
      ability: "wis",
      only: (ctx, target) => s1_intMod(target) > -4,
      onFail: async (ctx, target) => {
        addStatus(target, "prone", { source: player });
        ctx.addStatus(target, "tashas_hideous_laughter", { save: { ability: "wis", dc: ctx.dc, when: "end" }, data: { saveOnDamage: true } });
      },
    },
  },
  {
    id: "tensers_floating_disk", name: "Tenser's Floating Disk", level: 1, school: "conjuration", classes: ["wizard"],
    range: 30, target: "none", ritual: true, minutes: 60, noCombat: true,
    text: "A flat, circular plane of force 3 ft across floats waist-high and follows you for an hour, carrying up to 500 pounds.",
    short: "A floating disk that carries 500 lb.",
    fx: { color: "#7cc8ff", glow: "#e0f4ff", cast: "rune", particle: "spark" },
    outside: async (ctx) => {
      ctx.lasting({});
      fxCircle(player.x + 30, player.y + 4, 18, ctx.fx, { runes: 3, life: 1.6 });
      s1_flavor(ctx, "A disk of shimmering force floats up beside you, ready to carry your heaviest finds for the next hour.");
    },
  },
  {
    id: "thunderous_smite", name: "Thunderous Smite", level: 1, school: "evocation", classes: ["paladin"],
    cast: "bonus", range: "self", target: "self", conc: true, duration: 10, combatOnly: true,
    text: "The next time you hit with a melee weapon attack, your weapon rings with thunder audible for 300 ft: an extra 2d6 thunder, and the target makes a Strength save or is pushed 10 ft away and knocked prone.",
    short: "Next hit: +2d6 thunder, push and prone.",
    fx: { color: "#a8c8ff", glow: "#ffffff", cast: "storm", impact: "thunder", particle: "spark" },
    run: async (ctx) => {
      s1_readyWeapon(ctx, "thunderous_smite", {
        kinds: ["weapon"], once: true, dice: [2, 6], type: "thunder", color: "#4a5a8a",
        onHit: async (c, target, status) => {
          fxWave(target.x, target.y + 10, { color: "#a8c8ff", glow: "#ffffff" }, { radius: 90, life: 0.5 });
          fxShake(8);
          if (c.alive(target) && !s1_saveOf(target, "str", status.data.dc, "Thunderous Smite")) {
            await pushCreature(target, 10, entTile(player));
            addStatus(target, "prone", { source: player });
            appendCombatLog(`The thunderclap hurls ${entName(target)} back and off its feet.`);
          }
          endCast(status.castId, null);
        },
      });
    },
  },
  {
    id: "thunderwave", name: "Thunderwave", level: 1, school: "evocation", classes: ["bard", "druid", "sorcerer", "wizard"],
    range: "self", target: "cube", area: { size: 15 },
    text: "A wave of thunderous force sweeps out from you. Each creature in a 15-ft cube makes a Constitution save: 2d8 thunder and pushed 10 ft away on a failure, half damage and no push on a success. The boom carries 300 ft.",
    short: "15-ft cube: CON save, 2d8 thunder, push 10 ft.",
    higher: "+1d8 for each slot level above 1st.",
    fx: { color: "#9fd4ff", glow: "#ffffff", cast: "storm", impact: "thunder", area: "thunder", particle: "spark" },
    upcast: { dice: 1 },
    save: {
      ability: "con", dice: [2, 8], type: "thunder", half: true,
      onFail: async (ctx, target) => {
        if (target !== player) await ctx.push(target, 10);
      },
    },
  },
  {
    id: "unseen_servant", name: "Unseen Servant", level: 1, school: "conjuration", classes: ["bard", "warlock", "wizard"],
    range: 60, target: "none", ritual: true, minutes: 60, noCombat: true,
    text: "An invisible, mindless force performs simple chores for an hour: fetching, cleaning, mending, folding, lighting fires and serving food.",
    short: "An invisible helper for chores.",
    fx: { color: "#d8e0f0", glow: "#ffffff", cast: "spiral", particle: "star" },
    outside: async (ctx) => {
      ctx.lasting({});
      s1_flavor(ctx, "Your boots are brushed, your pack repacked and a small fire lit, all by unseen hands. The servant will follow your orders for an hour.");
    },
  },
  {
    id: "witch_bolt", name: "Witch Bolt", level: 1, school: "evocation", classes: ["sorcerer", "warlock", "wizard"],
    range: 30, target: "creature", conc: true, duration: 10,
    text: "A beam of crackling blue energy: a ranged spell attack for 1d12 lightning. On a hit the arc holds, and on each of your turns for up to a minute you can use your action to deal 1d12 lightning to the target automatically. It ends if the target moves more than 30 ft away.",
    short: "Spell attack, 1d12 lightning; repeat each turn.",
    higher: "+1d12 to the first hit for each slot level above 1st.",
    fx: { color: "#a98cff", glow: "#f0e8ff", cast: "dark", travel: "lightning", impact: "lightning", particle: "spark" },
    dealsDamage: true,
    sustain: (ctx) => {
      const target = ctx.shared.boltTarget;
      if (!target || !ctx.alive(target)) return null;
      return {
        cost: "action", label: "Witch Bolt: arc again", icon: "ϟ",
        text: "Witch Bolt: 1d12 lightning to the bound target, no roll needed.",
        blocked: (c) => (c.gap(player, target) > 30 ? "Out of range: the arc would snap." : ""),
        run: async (c) => {
          if (!c.alive(target)) return;
          if (c.gap(player, target) > 30) {
            c.endCast("The arc snaps: too far away.");
            return;
          }
          fxLightning(player.x, player.y - 22, target.x, target.y - 20, c.fx, { forks: 2 });
          spellFxImpact(target, c.fx);
          const total = await c.roll([1, 12], { type: "lightning" });
          const dealt = await c.hurt(target, total, "lightning");
          c.log(`Witch Bolt crackles through ${c.nameOf(target)} for ${dealt}.`);
        },
      };
    },
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      await spellFxTravel(ctx, target, true);
      const result = ctx.attackRoll(target);
      await spellFxTravel(ctx, target, false, result.hit);
      await ctx.wait(0.3);
      if (!result.hit) {
        combatSound("miss");
        if (target !== player) actorDodge(target);
        ctx.log(`Witch Bolt misses ${ctx.nameOf(target)}, and the arc fizzles.`);
        ctx.endCast(null);
        return;
      }
      spellFxImpact(target, ctx.fx);
      const extras = heroHitExtras(target, "spell", result.crit);
      const total = await ctx.roll([1 + ctx.upcast, 12], { type: "lightning", crit: result.crit, extra: extras.groups });
      const dealt = await ctx.hurt(target, total, "lightning", { crit: result.crit });
      ctx.log(`${result.crit ? "Critical! " : ""}Witch Bolt hits ${ctx.nameOf(target)} for ${dealt} lightning.`);
      for (const after of extras.after) await after.run(ctx, target, after.status);
      if (!ctx.alive(target)) {
        ctx.endCast(null);
        return;
      }
      ctx.addStatus(target, "witch_bolt", {});
      ctx.shared.boltTarget = target;
    },
  },
  {
    id: "wrathful_smite", name: "Wrathful Smite", level: 1, school: "evocation", classes: ["paladin"],
    cast: "bonus", range: "self", target: "self", conc: true, duration: 10, combatOnly: true,
    text: "The next time you hit with a melee weapon attack, it deals an extra 1d6 psychic, and the target makes a Wisdom save or is frightened of you for as long as the spell lasts. It can try again to shake off the dread at the end of each of its turns.",
    short: "Next hit: +1d6 psychic; WIS save or frightened.",
    fx: { color: "#d86a9a", glow: "#ffe0f0", cast: "pray", impact: "psychic", particle: "skull", glyph: "☄" },
    run: async (ctx) => {
      s1_readyWeapon(ctx, "wrathful_smite", {
        kinds: ["weapon"], once: true, dice: [1, 6], type: "psychic", color: "#7a2a5a",
        onHit: async (c, target, status) => {
          spellFxSmite(target, "#d86a9a");
          if (!c.alive(target)) return;
          const dc = status.data.dc;
          if (s1_saveOf(target, "wis", dc, "Wrathful Smite", { tags: ["fear"] })) {
            appendCombatLog(`${entName(target)} steels itself against your wrath.`);
            endCast(status.castId, null);
            return;
          }
          addStatus(target, "frightened", { source: player, castId: status.castId, save: { ability: "wis", dc, when: "end" } });
          appendCombatLog(`${entName(target)} quails before your wrath.`);
        },
      });
    },
  },
]);
