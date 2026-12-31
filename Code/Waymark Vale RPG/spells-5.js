"use strict";
// 5th-level spells (2014 Player's Handbook). Descriptions are written fresh for this game.

registerStatus("banishing_smite", { name: "Banishing Smite", icon: "⊘", color: "#e8d0ff", text: "Your next weapon hit deals an extra 5d10 force, and may banish the target." });
registerStatus("banishing_smite_banished", {
  name: "Banished", icon: "⊘", color: "#e8d0ff", text: "Sent to a harmless demiplane: it can't act, move or be harmed until the spell ends.",
  mods: { noActions: true, noReactions: true, speedZero: true, immune: ["all"] },
  onEnd: (ent) => {
    if (typeof actorFx === "function" && ent.x !== undefined) actorFx(ent).alpha = 1;
    if (combatState) appendCombatLog(`${entName(ent)} reappears from its banishment.`);
  },
});
registerStatus("bigbys_hand_cover", { name: "Interposing Hand", icon: "✋", color: "#7cc8ff", text: "A great hand of force shields you: +2 AC (half cover).", mods: { acBonus: 2 } });
registerStatus("circle_of_power", { name: "Circle of Power", icon: "◎", color: "#ffe08a", text: "Divine power steadies the mind: advantage on Intelligence, Wisdom and Charisma saves.", mods: { saveAdv: ["int", "wis", "cha"] } });
registerStatus("contagion_flesh_rot", { name: "Flesh Rot", icon: "☣", color: "#7a9a3a", text: "Its flesh decays: vulnerable to all damage.", mods: { vulnerable: ["all"] } });
registerStatus("dispel_evil_and_good", { name: "Warded Away", icon: "✚", color: "#f8f0ff", text: "Holy power hinders it: disadvantage on its attack rolls.", mods: { attackDis: "Dispel Evil and Good" } });
registerStatus("dispel_evil_and_good_ward", { name: "Dispel Evil and Good", icon: "✚", color: "#f8f0ff", text: "Otherworldly creatures and undead struggle to strike you. You can break an enchantment or dismiss a creature." });
registerStatus("dominate_person", { name: "Dominated", icon: "♛", color: "#ff6ab0", text: "Its will is yours: it fights for you on its turn and won't attack you. Damage lets it try to break free.", mods: { cantTarget: "source", noActions: true } });
registerStatus("planar_binding", { name: "Bound", icon: "⛓", color: "#ff9a3c", text: "Bound to your service: it fights at your command.", mods: { cantTarget: "source", noActions: true } });
registerStatus("antilife_shell", { name: "Antilife Shell", icon: "◍", color: "#7fe0a0", text: "Living creatures other than undead and constructs can't pass the barrier around you." });
registerStatus("swift_quiver", { name: "Swift Quiver", icon: "➹", color: "#c8a060", text: "A bonus action fires two shots from your bottomless quiver." });
registerStatus("tree_stride", { name: "Tree Stride", icon: "♣", color: "#3f7a3a", text: "Step into one tree and out of another up to 500 ft away." });
registerStatus("telekinesis", { name: "Telekinesis", icon: "✥", color: "#9ad8ff", text: "Your mind can seize and hurl a creature each turn." });

// ---------------------------------------------------------------- Helpers for this file

// An invisible zone pinned to one creature, used as a start- or end-of-turn hook.
function s5_hookZone(ctx, anchor, hooks) {
  return ctx.zone({
    anchor, radius: 0, includeCenter: true, style: "s5_hook", color: "rgba(0,0,0,0)", glow: "rgba(0,0,0,0)", name: `${ctx.spell.name}`,
    onStart: hooks.start ? async (ent, zone) => { if (ent === anchor) await hooks.start(ent, zone); } : null,
    onEnd: hooks.end ? async (ent, zone) => { if (ent === anchor) await hooks.end(ent, zone); } : null,
  });
}

// An extra repeatable action that shares the cast (and ends with it).
function s5_addSustain(ctx, sustain) {
  if (!combatState) return;
  combatState.casts ||= [];
  combatState.casts.push({ castId: ctx.castId, spell: ctx.spell, level: ctx.level, rounds: null, conc: false, ctx, sustain, name: ctx.spell.name });
}

function s5_removeCastStatus(ent, id, castId) {
  for (const status of statusesOf(ent).filter((s) => s.id === id && s.castId === castId)) removeStatus(ent, status);
}

// A save against several damage types at once (Flame Strike, Destructive Wave).
async function s5_multiSave(ctx, targets, opts) {
  const victims = targets.filter((t) => ctx.alive(t));
  if (!victims.length) {
    ctx.log(`${ctx.spell.name} catches no one.`);
    return;
  }
  const rolls = [];
  for (const part of opts.parts) rolls.push(await ctx.roll(part.dice, { type: part.type }));
  for (const target of victims) {
    if (!ctx.alive(target)) continue;
    spellFxImpact(target, ctx.fx);
    const saved = ctx.save(target, opts.ability);
    await ctx.wait(0.25);
    let dealt = 0;
    for (let i = 0; i < rolls.length; i += 1) {
      if (!ctx.alive(target)) break;
      dealt += await ctx.hurt(target, saved ? Math.floor(rolls[i] / 2) : rolls[i], opts.parts[i].type, { quiet: true });
    }
    ctx.log(`${ctx.spell.name}: ${ctx.nameOf(target)} ${saved ? "saves, takes" : "fails, takes"} ${dealt} (${opts.parts.map((p) => p.type).join(" and ")}).`);
    if (!saved && ctx.alive(target) && opts.onFail) await opts.onFail(target);
  }
  await settleDyingFoes();
}

// Zone damage on entering or starting a turn inside (rolled quietly: it may be a foe's turn).
function s5_zoneHurt(ctx, ability, dice, type, tags) {
  return async (ent) => {
    if (!ctx.alive(ent)) return;
    spellFxImpact(ent, ctx.fx);
    const saved = ctx.save(ent, ability, { tags });
    await ctx.wait(0.3);
    const total = rollDicePlain(dice[0], dice[1]);
    const dealt = await ctx.hurt(ent, saved ? Math.floor(total / 2) : total, type);
    ctx.log(`${ctx.spell.name}: ${ctx.nameOf(ent)} ${saved ? "saves, takes" : "fails, takes"} ${dealt} ${type}.`);
    await settleDyingFoes();
  };
}

// A foe under your will moves on another foe and strikes it.
async function s5_puppetTurn(ent) {
  const c = combatState;
  const f = fighterOf(ent);
  if (!c || !f || !fighterAlive(f)) return;
  const others = aliveFoeFighters().filter((o) => o !== f && !hasStatus(o.ent, "banishing_smite_banished"));
  if (!others.length) {
    appendCombatLog(`${ent.kind} stands idle under your will: no one is left for it to fight.`);
    return;
  }
  const target = others.slice().sort((a, b) => fighterGap(f, a) - fighterGap(f, b))[0];
  const ranged = foeIsRanged(ent);
  const inReach = () => (ranged ? fightersSee(f, target) && fighterGap(f, target) * GRID_FEET <= foeRange(ent)[1] : fighterGap(f, target) <= 1);
  if (!inReach()) {
    const budget = effectiveSpeed(ent, f.speed || 30);
    if (budget > 0) {
      const field = pathField(f, budget);
      const spot = approachSquare(f, target, budget);
      const steps = spot ? pathTo(field, spot.tx, spot.ty) : closestApproach(field, target);
      if (steps.length) await walkPath(f, steps);
    }
  }
  if (!fightLive(c) || !fighterAlive(f) || !fighterAlive(target)) return;
  if (inReach()) {
    appendCombatLog(`At your command, ${ent.kind} turns on ${target.ent.kind}.`);
    await foeAttack(f, { target });
    await settleDyingFoes();
  } else appendCombatLog(`${ent.kind} moves at your command but can't reach another foe.`);
}

// Puts a creature under your control for the cast: it fights its allies on its own turn.
function s5_takeControl(ctx, target, statusId, options = {}) {
  const status = ctx.addStatus(target, statusId, {
    rounds: options.rounds ?? null,
    save: options.saveOnDamage ? { ability: "wis", dc: ctx.dc, when: "damage" } : null,
    data: options.saveOnDamage ? { saveOnDamage: true } : null,
    onEnd: (ent, gone) => {
      if (!combatState) return;
      const zone = (combatState.zones || []).find((z) => z.castId === gone.castId && z.anchor === ent);
      if (zone) removeZone(zone);
      if (ctx.spell.conc && player.concentration?.castId === gone.castId) endCast(gone.castId, `${entName(ent)} is free of your will.`);
      else appendCombatLog(`${entName(ent)} is free of your will.`);
    },
  });
  if (!status) return false;
  s5_hookZone(ctx, target, { start: async (ent) => { if (hasStatus(ent, statusId)) await s5_puppetTurn(ent); } });
  return true;
}

// An allied summon's turn with several attacks (the elemental's two slams).
function s5_multiAct(times) {
  return async (f) => {
    if (!canAct(f.ent)) return;
    await allyFightStep(f, effectiveSpeed(f.ent, f.speed));
    for (let i = 1; i < times; i += 1) {
      if (!fighterAlive(f) || !fightLive(combatState)) return;
      const near = aliveFoeFighters().filter((o) => fighterGap(f, o) <= (f.ent.reach || 1)).sort((a, b) => a.ent.hp - b.ent.hp)[0];
      if (!near) return;
      await allyAttack(f, near);
    }
  };
}

// A weapon attack that costs neither your action nor Extra Attack (Swift Quiver).
async function s5_freeWeaponAttack(target, style) {
  const eco = combatState.eco;
  const saved = eco.attacksLeft;
  eco.attacksLeft = 1;
  try {
    await heroWeaponAttack(target, style);
  } finally {
    eco.attacksLeft = saved;
  }
}

function s5_hasAmmoWeapon() {
  return getEquippedItem("ranged")?.style === "ranged";
}

function s5_nearestFoe() {
  return aliveFoeFighters().map((f) => f.ent).sort((a, b) => entGapFeet(player, a) - entGapFeet(player, b))[0] || null;
}

// A plain d20 for something that isn't you (Bigby's Hand's Strength 26).
function s5_d20(bonus, adv, label) {
  const a = 1 + Math.floor(Math.random() * 20);
  const b = 1 + Math.floor(Math.random() * 20);
  const roll = adv ? Math.max(a, b) : a;
  const total = roll + bonus;
  showDiceRoll({ roll, bonus, total, label }, { reason: label, breakdown: `${adv ? `Advantage ${a}/${b}: ` : ""}${roll}${modText(bonus)} = ${total}` });
  return total;
}

// ---- The wider world (divinations, travel)

function s5_where(x, y) {
  const dist = Math.hypot(x - player.x, y - player.y);
  const compass = compassBetween(player.x, player.y, x, y);
  return `${travelDistanceText(dist)} ${compass.name} ${compass.arrow}`;
}

function s5_feetTo(x, y) {
  return (Math.hypot(x - player.x, y - player.y) / TILE) * GRID_FEET;
}

// What lies around you: the nearest town, a delve, hostiles, hidden places, your task.
function s5_survey(maxFeet = Infinity) {
  const report = { settlement: null, dungeon: null, hostiles: [], hidden: [], quest: null };
  if (gameMode !== "world") return report;
  report.settlement = nearestSettlement(player.x, player.y);
  let best = Infinity;
  for (const chunk of chunks.values()) {
    const d = chunk.dungeon;
    if (d && s5_feetTo(d.x, d.y) <= maxFeet && s5_feetTo(d.x, d.y) < best) {
      best = s5_feetTo(d.x, d.y);
      report.dungeon = d;
    }
    for (const h of chunk.hostiles || []) if (!h.defeated && s5_feetTo(h.x, h.y) <= maxFeet) report.hostiles.push(h);
    for (const s of chunk.sites || []) if (s.hiddenDc && !s.revealed && !s.done && s5_feetTo(s.x, s.y) <= maxFeet) report.hidden.push(s);
  }
  report.hostiles.sort((a, b) => s5_feetTo(a.x, a.y) - s5_feetTo(b.x, b.y));
  report.quest = (activeQuests || []).filter((q) => !q.completed && s5_feetTo(q.x, q.y) <= maxFeet).sort((a, b) => s5_feetTo(a.x, a.y) - s5_feetTo(b.x, b.y))[0] || null;
  return report;
}

function s5_surveyLines(report, options = {}) {
  const lines = [];
  const town = report.settlement;
  if (town) lines.push(`${town.name} (${town.rank}) lies ${s5_where(town.x, town.y)}.`);
  if (report.dungeon) lines.push(`${report.dungeon.name}, a ${report.dungeon.kind}, waits ${s5_where(report.dungeon.x, report.dungeon.y)}.`);
  else lines.push("No delve lies within reach.");
  if (report.hostiles.length) {
    const h = report.hostiles[0];
    lines.push(`${report.hostiles.length} hostile creature${report.hostiles.length === 1 ? "" : "s"} roam nearby; the closest, ${h.kind}, is ${s5_where(h.x, h.y)}.`);
  } else lines.push("Nothing hostile stirs nearby.");
  if (report.quest) lines.push(`Your task (${report.quest.template?.objective || "the objective"}) lies ${s5_where(report.quest.x, report.quest.y)}.`);
  if (options.reveal) {
    for (const site of report.hidden) {
      site.revealed = true;
      lines.push(`Hidden: ${site.title} ${s5_where(site.x, site.y)}.`);
    }
    if (report.hidden.length) skillSitesDirty = true;
  }
  return lines;
}

function s5_logLines(ctx, heading, lines) {
  for (const line of lines) logEvent(heading, line);
  ctx.note(lines[0] || `${ctx.spell.name}: nothing answers.`);
  fxParticles(player.x, player.y - 24, ctx.fx, 14, 18, 50);
}

// The person you're talking to, or the nearest one.
function s5_npcTarget() {
  const npc = activeNpc || nearestNpc || null;
  if (npc) prepareNpc(npc);
  return npc;
}

function s5_npcSave(ctx, npc, label) {
  const roll = 1 + Math.floor(Math.random() * 20);
  const bonus = Math.max(0, Math.floor(((npc.dc || 12) - 10) / 2));
  const total = roll + bonus;
  const saved = total >= ctx.dc;
  showDiceRoll({ roll, bonus, total, dc: ctx.dc, success: !saved, label }, { reason: `${npc.name}: ${label}`, breakdown: `${roll}${modText(bonus)} = ${total} vs DC ${ctx.dc}` });
  return saved;
}

function s5_npcRefresh(npc) {
  rememberNpc(npc);
  if (activeNpc === npc) renderConversation();
}

// Moves the hero across the world map and reloads the land around them.
function s5_relocate(x, y) {
  fxIris();
  placePlayerAt(x, y);
  snapCamera();
  currentChunkId = "";
  preloadChunks();
  checkArea();
  refreshNearbyDungeon();
  skillSitesDirty = true;
  markQuestTrackerDirty();
  updateHud();
}

function s5_treeBeside(x, y) {
  if (gameMode !== "world") return false;
  for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
    const terrain = worldTerrainAt(x + dx * TILE, y + dy * TILE);
    if (terrain === "tree" || terrain === "pine") return true;
  }
  return false;
}

// ---------------------------------------------------------------- The spells

defineSpells([
  {
    id: "animate_objects", name: "Animate Objects", level: 5, school: "transmutation", classes: ["bard", "sorcerer", "wizard"],
    range: 120, target: "tile", conc: true, duration: 10, combatOnly: true,
    text: "Nearby objects lurch to life and fight for you for a minute. Here: five Medium objects (each counts as two of the ten), AC 13, 40 HP, +5 to hit for 2d6+1. One more object per slot level above 5th.",
    short: "Five animated objects fight for you.",
    fx: { color: "#c9a36b", glow: "#fff0c8", cast: "spiral", particle: "spark", impact: "stone" },
    run: async (ctx) => {
      const names = ["Animated Cart", "Animated Door", "Animated Barrel", "Animated Bench", "Animated Statue", "Animated Chest", "Animated Anvil", "Animated Cauldron", "Animated Ladder"];
      const count = 5 + ctx.upcast;
      const spots = ctx.freeTilesNear(ctx.point || entTile(player), count);
      let made = 0;
      for (let i = 0; i < count && i < spots.length; i += 1) {
        const fighter = await ctx.summon({
          name: names[i % names.length], hp: 40, ac: 13, attackBonus: 5, damage: [2, 6, 1], type: "bludgeoning", speed: 30,
          look: "construct", lookOptions: { color: i % 2 ? "#a8875a" : "#8f877a" }, creature: "construct",
          saves: { str: 0, dex: 1, con: 0, int: -4, wis: -4, cha: -5 }, immune: ["poison", "psychic"], condImmune: ["blinded", "charmed", "deafened", "frightened", "paralyzed", "petrified", "poisoned"],
        }, spots[i]);
        if (fighter) made += 1;
      }
      ctx.log(`${made} objects shudder to life and lumber into the fight.`);
    },
  },
  {
    id: "antilife_shell", name: "Antilife Shell", level: 5, school: "abjuration", classes: ["druid"],
    range: "self", target: "self", conc: true, duration: 600, combatOnly: true,
    text: "A 10-ft barrier surrounds you for up to an hour, moving with you. Creatures other than undead and constructs can't pass through it, though they can still attack with reach or at range.",
    short: "Living foes can't cross into 10 ft of you.",
    fx: { color: "#7fe0a0", glow: "#f0fff0", cast: "nature", impact: "shield", zone: "holy" },
    run: async (ctx) => {
      const zone = ctx.zone({ anchor: player, radius: 10, style: "holy", name: "Antilife Shell" });
      if (zone) {
        Object.defineProperty(zone, "blocks", {
          configurable: true,
          get() {
            const actor = combatState?.actor;
            return !!actor && actor !== player && !["undead", "construct"].includes(creatureType(actor));
          },
        });
      }
      ctx.addStatus(player, "antilife_shell");
      spellFxImpact(player, ctx.fx);
      ctx.log("A shimmering shell rises around you: the living can't press through it.");
    },
  },
  {
    id: "awaken", name: "Awaken", level: 5, school: "transmutation", classes: ["bard", "druid"],
    range: "touch", target: "none", noCombat: true,
    text: "You touch a beast or plant of little mind and give it the wits of a person. It stays friendly to you for 30 days. Here: the awakened creature tells you what it knows of the land around.",
    short: "Wake a beast or tree; it tells you of the land.",
    fx: { color: "#b7f08a", glow: "#ffffff", cast: "nature", particle: "leaf", impact: "vines" },
    outside: async (ctx) => {
      if (gameMode !== "world") {
        ctx.log("There is no beast or tree here to awaken.");
        ctx.note("Awaken needs a beast or a plant out in the open.");
        return;
      }
      const who = s5_treeBeside(player.x, player.y) ? "An old tree beside you" : "A wary animal nearby";
      const lines = s5_surveyLines(s5_survey(5280), { reveal: true });
      s5_logLines(ctx, "Awaken", [`${who} wakes, blinks, and speaks.`, ...lines]);
    },
  },
  {
    id: "banishing_smite", name: "Banishing Smite", level: 5, school: "abjuration", classes: ["paladin"],
    range: "self", target: "self", cast: "bonus", conc: true, duration: 10, combatOnly: true,
    text: "Your next weapon hit before the spell ends crackles with force for an extra 5d10. If that leaves the target with 50 hit points or fewer, it is banished to a harmless demiplane until the spell ends.",
    short: "Next hit +5d10 force; banish if ≤50 HP.",
    fx: { color: "#e8d0ff", glow: "#ffffff", cast: "pray", impact: "force", glyph: "⊘" },
    run: async (ctx) => {
      ctx.addStatus(player, "banishing_smite", {
        data: { spellId: "banishing_smite" },
        mods: {
          weaponHit: {
            dice: [5, 10], type: "force", color: "#8a5ad8", once: true,
            onHit: async (rider, target, status) => {
              if (!target || target.hp <= 0 || target.hp > 50) return;
              const banished = addStatus(target, "banishing_smite_banished", { source: player, castId: status.castId, color: "#e8d0ff" });
              if (!banished) return;
              fxGlyph(target.x, target.y - 50, "⊘", { color: "#e8d0ff", glow: "#ffffff" }, { size: 28 });
              actorFx(target).alpha = 0.1;
              appendCombatLog(`${target.kind} is hurled out of the world until your smite fades.`);
            },
          },
        },
      });
      ctx.log("Your weapon hums with banishing force.");
    },
  },
  {
    id: "bigbys_hand", name: "Bigby's Hand", level: 5, school: "evocation", classes: ["wizard"],
    range: 120, target: "tile", conc: true, duration: 10, combatOnly: true,
    text: "A Large hand of force (AC 20, hit points equal to your maximum) appears for a minute. As a bonus action each turn it moves and acts: a Clenched Fist (4d8 force), a Forceful Hand (shove), a Grasping Hand (grapple, then crush for 2d6 + your modifier), or an Interposing Hand (half cover). Fist and crush gain 2d8/2d6 per slot level above 5th.",
    short: "A giant force hand: punch, shove, grab or shield.",
    fx: { color: "#7cc8ff", glow: "#e0f4ff", cast: "rune", impact: "force", particle: "rune" },
    upcast: { dice: 2 },
    run: async (ctx) => {
      const hand = await ctx.summon({
        name: "Bigby's Hand", hp: player.maxHp, ac: 20, look: "hand", lookOptions: { color: "#7cc8ff", glow: "#e0f4ff" },
        noAttack: true, commanded: true, flies: true, speed: 60, creature: "construct",
        saves: { str: 8, dex: 0, con: 2, int: 0, wis: 0, cha: 0 }, immune: ["poison", "psychic"],
      }, ctx.point);
      if (!hand) {
        ctx.log("There is no room for the hand.");
        return;
      }
      ctx.shared.hand = hand;
      const handReady = () => {
        const f = ctx.shared.hand;
        return f && fighterAlive(f) && combatState?.fighters.includes(f) ? "" : "The hand is gone.";
      };
      const release = () => {
        for (const ent of allFighterEnts()) s5_removeCastStatus(ent, "grappled", ctx.castId);
        s5_removeCastStatus(player, "bigbys_hand_cover", ctx.castId);
      };
      const moveTo = async (target) => {
        const f = ctx.shared.hand;
        const tf = fighterOf(target);
        if (!f || !tf || fighterGap(f, tf) <= 1) return;
        const spot = freeTilesNear(entTile(target), 1)[0];
        if (spot) await placeEnt(f.ent, spot, { slide: true, time: 0.25 });
      };
      s5_addSustain(ctx, {
        cost: "bonus", label: "Bigby's Hand: Clenched Fist", icon: "✊", target: "creature", affects: "foe", range: 120,
        text: `The hand strikes: melee spell attack, ${4 + 2 * ctx.upcast}d8 force.`, blocked: handReady,
        run: async (c, choice) => {
          const target = choice.targets?.[0];
          if (!target) return;
          release();
          await moveTo(target);
          const result = c.attackRoll(target, { melee: true, label: "Clenched Fist" });
          await c.wait(0.35);
          if (!result.hit) {
            actorDodge(target);
            c.log(`The fist misses ${c.nameOf(target)}.`);
            return;
          }
          spellFxImpact(target, { color: "#7cc8ff", glow: "#ffffff", impact: "force" });
          const total = await c.roll([4 + 2 * c.upcast, 8], { type: "force", crit: result.crit });
          const dealt = await c.hurt(target, total, "force", { crit: result.crit });
          c.log(`${result.crit ? "Critical! " : ""}The clenched fist slams ${c.nameOf(target)} for ${dealt} force.`);
        },
      });
      s5_addSustain(ctx, {
        cost: "bonus", label: "Bigby's Hand: Forceful Hand", icon: "✋", target: "creature", affects: "foe", range: 120,
        text: `The hand shoves a creature up to ${5 + 5 * Math.max(0, ctx.mod)} ft (Strength contest; advantage against Medium or smaller).`, blocked: handReady,
        run: async (c, choice) => {
          const target = choice.targets?.[0];
          if (!target) return;
          release();
          await moveTo(target);
          const small = !["Large", "Huge", "Gargantuan"].includes(c.size(target));
          const push = s5_d20(8, small, "Forceful Hand (Strength 26)");
          await c.wait(0.3);
          if (creatureCheck(target, "str", push, "Resist the Forceful Hand", "athletics")) {
            c.log(`${c.nameOf(target)} braces against the hand and holds its ground.`);
            return;
          }
          spellFxImpact(target, { color: "#7cc8ff", glow: "#ffffff", impact: "wind" });
          const moved = await c.push(target, 5 + 5 * Math.max(0, c.mod));
          c.log(`The hand shoves ${c.nameOf(target)} back ${moved} ft.`);
        },
      });
      s5_addSustain(ctx, {
        cost: "bonus", label: "Bigby's Hand: Grasping Hand", icon: "✊", target: "creature", affects: "foe", range: 120,
        text: "The hand tries to grapple a Huge or smaller creature (its Strength 26 against the target's Strength or Dexterity).", blocked: handReady,
        run: async (c, choice) => {
          const target = choice.targets?.[0];
          if (!target) return;
          if (c.size(target) === "Gargantuan") {
            c.log(`${c.nameOf(target)} is too big to grasp.`);
            return;
          }
          release();
          await moveTo(target);
          const grip = s5_d20(8, false, "Grasping Hand (Strength 26)");
          await c.wait(0.3);
          const ability = abilityModOf(target, "dex") > abilityModOf(target, "str") ? "dex" : "str";
          if (creatureCheck(target, ability, grip, "Slip the Grasping Hand", ability === "dex" ? "acrobatics" : "athletics")) {
            c.log(`${c.nameOf(target)} wriggles out of the hand's reach.`);
            return;
          }
          spellFxImpact(target, { color: "#7cc8ff", glow: "#ffffff", impact: "chains" });
          c.addStatus(target, "grappled", { name: "Grasped by the Hand", data: { escape: c.dc, escapeAbility: ability } });
          c.log(`The hand closes around ${c.nameOf(target)}.`);
        },
      });
      s5_addSustain(ctx, {
        cost: "bonus", label: "Bigby's Hand: Crush", icon: "✊", target: "none",
        text: `Squeeze the grasped creature: ${2 + 2 * ctx.upcast}d6 + your modifier bludgeoning.`,
        blocked: (c) => handReady() || (allFighterEnts().some((ent) => statusesOf(ent).some((s) => s.id === "grappled" && s.castId === c.castId)) ? "" : "The hand holds no one."),
        run: async (c) => {
          const target = allFighterEnts().find((ent) => statusesOf(ent).some((s) => s.id === "grappled" && s.castId === c.castId));
          if (!target) return;
          spellFxImpact(target, { color: "#7cc8ff", glow: "#ffffff", impact: "stone" });
          const total = await c.roll([2 + 2 * c.upcast, 6], { type: "bludgeoning", flat: c.mod });
          const dealt = await c.hurt(target, total, "bludgeoning");
          c.log(`The hand crushes ${c.nameOf(target)} for ${dealt}.`);
        },
      });
      s5_addSustain(ctx, {
        cost: "bonus", label: "Bigby's Hand: Interposing Hand", icon: "✋", target: "none",
        text: "The hand places itself between you and your enemies: half cover (+2 AC).", blocked: handReady,
        run: async (c) => {
          release();
          c.addStatus(player, "bigbys_hand_cover");
          spellFxImpact(player, { color: "#7cc8ff", glow: "#ffffff", impact: "shield" });
          c.log("The hand rises between you and your foes.");
        },
      });
      ctx.log("A huge hand of shimmering force takes shape. (Command it with a bonus action.)");
    },
  },
  {
    id: "circle_of_power", name: "Circle of Power", level: 5, school: "abjuration", classes: ["paladin"],
    range: "self", target: "self", conc: true, duration: 100, minutes: 10,
    text: "Divine energy radiates 30 ft from you for up to 10 minutes. You and friendly creatures within it have advantage on saves against spells and magical effects, and take no damage on a successful save that would halve it. Here: advantage on Intelligence, Wisdom and Charisma saves for you and allies within 30 ft.",
    short: "You and allies: advantage on saves against magic.",
    fx: { color: "#ffe08a", glow: "#ffffff", cast: "pray", impact: "shield", particle: "star" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { saveAdv: ["int", "wis", "cha"] }, name: "Circle of Power" });
        ctx.log("A circle of holy power settles around you: advantage on Intelligence, Wisdom and Charisma saves for 10 minutes.");
        ctx.note("Circle of Power: advantage on mental saves.");
        return;
      }
      const allies = [player, ...allyFighters().map((f) => f.ent).filter((ent) => ctx.gap(player, ent) <= 30)];
      for (const ent of allies) {
        ctx.addStatus(ent, "circle_of_power");
        spellFxImpact(ent, ctx.fx);
      }
      ctx.log(`A circle of power shields ${allies.length > 1 ? "you and your allies" : "you"}.`);
    },
  },
  {
    id: "cloudkill", name: "Cloudkill", level: 5, school: "conjuration", classes: ["sorcerer", "wizard"],
    range: 120, target: "point", area: { radius: 20 }, conc: true, duration: 100, combatOnly: true,
    text: "A 20-ft sphere of yellow-green poison fog that hides everything in it. A creature that enters it or starts its turn there makes a Constitution save: 5d8 poison, half on a success. The cloud rolls 10 ft away from you at the start of each of your turns. +1d8 per slot level above 5th.",
    short: "Drifting poison fog: CON save, 5d8 poison.",
    fx: { color: "#b8d84a", glow: "#f0ffb0", cast: "dark", area: "cloud", zone: "poison", impact: "poison", particle: "bubble" },
    upcast: { dice: 1 },
    run: async (ctx) => {
      const dice = [5 + ctx.upcast, 8];
      const hurt = s5_zoneHurt(ctx, "con", dice, "poison", ["poison"]);
      const zone = ctx.zone({ tiles: ctx.tiles, blocksSight: true, style: "poison", onEnter: hurt, name: "Cloudkill" });
      zone.center = { ...ctx.point };
      for (const target of ctx.targets) await hurt(target, zone);
      s5_hookZone(ctx, player, {
        start: async () => {
          if (!combatState?.zones?.includes(zone)) return;
          const me = entTile(player);
          let dx = Math.sign(zone.center.tx - me.tx);
          let dy = Math.sign(zone.center.ty - me.ty);
          if (!dx && !dy) dx = 1;
          zone.center = { tx: zone.center.tx + dx * 2, ty: zone.center.ty + dy * 2 };
          moveZone(zone, sphereTiles(zone.center, 20).filter((t) => !combatTerrain(t.tx, t.ty).outside));
          combatState.terrainEpoch = (combatState.terrainEpoch || 0) + 1;
          appendCombatLog("The poison cloud rolls 10 ft farther away from you.");
        },
      });
      ctx.log("A choking yellow-green cloud boils up.");
    },
  },
  {
    id: "commune", name: "Commune", level: 5, school: "divination", classes: ["cleric"],
    range: "self", target: "none", ritual: true, noCombat: true,
    text: "You reach out to your deity and ask up to three questions that can be answered yes or no. Here: you ask whether danger, a delve and your current task lie within a mile.",
    short: "Three yes-or-no answers from your god.",
    fx: { color: "#fff7d0", glow: "#ffffff", cast: "pray", particle: "star", glyph: "☼" },
    outside: async (ctx) => {
      const r = s5_survey(5280);
      const lines = [
        `"Does danger walk within a mile?" ${r.hostiles.length ? `Yes. (The answer leans ${compassBetween(player.x, player.y, r.hostiles[0].x, r.hostiles[0].y).name}.)` : "No."}`,
        `"Is there a delve within a mile?" ${r.dungeon ? `Yes. (You feel a pull ${compassBetween(player.x, player.y, r.dungeon.x, r.dungeon.y).name}.)` : "No."}`,
        `"Does my task lie within a mile?" ${r.quest ? `Yes. (${compassBetween(player.x, player.y, r.quest.x, r.quest.y).name})` : "No."}`,
      ];
      s5_logLines(ctx, "Commune", lines);
    },
  },
  {
    id: "commune_with_nature", name: "Commune with Nature", level: 5, school: "divination", classes: ["druid", "ranger"],
    range: "self", target: "none", ritual: true, noCombat: true,
    text: "You become one with the land and learn of it for 3 miles around: settlements, delves, powerful creatures and hidden places. Underground the range is only 300 ft.",
    short: "Learn the land for 3 miles; reveal hidden spots.",
    fx: { color: "#6fbf5a", glow: "#e6ffb0", cast: "nature", particle: "leaf", glyph: "❦" },
    outside: async (ctx) => {
      if (gameMode !== "world") {
        s5_logLines(ctx, "Commune", ["The stone around you is close and quiet; you learn only that the way out is the way you came."]);
        return;
      }
      const lines = s5_surveyLines(s5_survey(15840), { reveal: true });
      const river = nearestRiverInfo(player.x, player.y);
      if (river?.segment && (river.distance / TILE) * GRID_FEET <= 15840) lines.push(`Water: ${river.segment.name} runs ${travelDistanceText(river.distance)} away.`);
      s5_logLines(ctx, "Commune", lines);
    },
  },
  {
    id: "cone_of_cold", name: "Cone of Cold", level: 5, school: "evocation", classes: ["sorcerer", "wizard"],
    range: "self", target: "cone", area: { length: 60 }, combatOnly: true,
    text: "A blast of bitter cold in a 60-ft cone: Constitution save, 8d8 cold, half on a success. A creature it kills becomes a frozen statue. +1d8 per slot level above 5th.",
    short: "60-ft cone: CON save, 8d8 cold.",
    fx: { color: "#bfe8ff", glow: "#ffffff", cast: "frost", area: "frost", impact: "frost", particle: "snow" },
    save: { ability: "con", dice: [8, 8], type: "cold", half: true },
    upcast: { dice: 1 },
  },
  {
    id: "conjure_elemental", name: "Conjure Elemental", level: 5, school: "conjuration", classes: ["druid", "wizard"],
    range: 90, target: "tile", conc: true, duration: 600, combatOnly: true,
    text: "You call an elemental of challenge 5 from the air, earth or water around you (or a fire). It fights at your side for up to an hour. Here the land chooses: earth in hills and caves, water by rivers, fire near flames, air elsewhere. Higher slots call a stronger elemental.",
    short: "Summon an air, earth, fire or water elemental.",
    fx: { color: "#ff8a3c", glow: "#ffd479", cast: "rune", particle: "ember", impact: "explode" },
    run: async (ctx) => {
      const area = gameMode === "world" ? getAreaProfile(worldToChunk(player.x), worldToChunk(player.y)).id : "dungeon";
      const fire = (combatState.zones || []).some((z) => ["flames", "fire"].includes(z.style));
      const kind = fire ? "fire" : area === "river" ? "water" : area === "mountains" || area === "dungeon" ? "earth" : "air";
      const extra = ctx.upcast * 15;
      const defs = {
        air: { name: "Air Elemental", hp: 90, ac: 15, attackBonus: 8, damage: [2, 8, 5], type: "bludgeoning", speed: 90, flies: true, lookOptions: { color: "#d8e8f0", glow: "#ffffff" }, resist: ["lightning", "thunder", "nonmagical"], immune: ["poison"], saves: { str: 2, dex: 5, con: 2, int: -2, wis: 0, cha: -2 } },
        earth: { name: "Earth Elemental", hp: 126, ac: 17, attackBonus: 8, damage: [2, 8, 5], type: "bludgeoning", speed: 30, lookOptions: { color: "#8f7a5a", glow: "#e0c890" }, resist: ["nonmagical"], immune: ["poison"], saves: { str: 5, dex: -1, con: 5, int: -3, wis: 0, cha: -3 } },
        fire: { name: "Fire Elemental", hp: 102, ac: 13, attackBonus: 6, damage: [2, 6, 3], type: "fire", speed: 50, lookOptions: { color: "#ff8a3c", glow: "#ffd479" }, resist: ["nonmagical"], immune: ["fire", "poison"], saves: { str: 0, dex: 3, con: 3, int: -2, wis: 0, cha: -2 } },
        water: { name: "Water Elemental", hp: 114, ac: 14, attackBonus: 7, damage: [2, 8, 4], type: "bludgeoning", speed: 30, lookOptions: { color: "#6ab0e8", glow: "#d8f0ff" }, resist: ["acid", "nonmagical"], immune: ["poison"], saves: { str: 4, dex: 2, con: 4, int: -3, wis: 0, cha: -1 } },
      };
      const def = { ...defs[kind], look: "elemental", creature: "elemental", condImmune: ["exhaustion", "grappled", "paralyzed", "petrified", "poisoned", "prone", "restrained", "unconscious"], act: s5_multiAct(2) };
      def.hp += extra;
      const fighter = await ctx.summon(def, ctx.point);
      if (fighter) ctx.log(`${kind === "air" || kind === "earth" ? "An" : "A"} ${def.name.toLowerCase()} rises to serve you.`);
      else ctx.log("There is no room for the elemental.");
    },
  },
  {
    id: "conjure_volley", name: "Conjure Volley", level: 5, school: "conjuration", classes: ["ranger"],
    range: 150, target: "point", area: { radius: 40 }, combatOnly: true,
    text: "You fire a single piece of ammunition or throw a weapon into the air, and it rains down as hundreds of copies over a 40-ft radius: Dexterity save, 8d8 damage of the weapon's type, half on a success.",
    short: "40-ft rain of arrows: DEX save, 8d8.",
    fx: { color: "#d8c08a", glow: "#fff3d0", cast: "flare", area: "spikes", impact: "burst", particle: "spark", glyph: "➶" },
    blocked: () => (getEquippedItem("ranged") ? "" : "Needs a ranged or thrown weapon."),
    save: { ability: "dex", dice: [8, 8], type: "piercing", half: true },
  },
  {
    id: "contact_other_plane", name: "Contact Other Plane", level: 5, school: "divination", classes: ["warlock", "wizard"],
    range: "self", target: "none", ritual: true, noCombat: true,
    text: "You open your mind to a being of another plane. Make a DC 15 Intelligence save: on a failure you take 6d6 psychic damage and your mind is shattered until you finish a long rest. On a success you may ask five questions and get short, true answers.",
    short: "Five answers from beyond, if your mind holds.",
    fx: { color: "#a86bff", glow: "#e2cbff", cast: "mind", particle: "rune", glyph: "◉" },
    outside: async (ctx) => {
      const result = heroSavingThrow("int", 15, "Contact Other Plane");
      if (!result.success) {
        const damage = rollDicePlain(6, 6);
        const note = hurtPlayer(damage, "psychic");
        updateHud();
        ctx.lasting({ minutes: 480, name: "Shattered Mind", mods: { checkDis: true, skillDis: [...SKILL_KEYS] }, text: "Your mind reels from contact with the alien: disadvantage on ability checks until a long rest." });
        s5_logLines(ctx, "Contact", [`The vastness of the other plane floods in (${note}). Your thoughts scatter: disadvantage on ability checks until you finish a long rest.`]);
        return;
      }
      const lines = s5_surveyLines(s5_survey(), { reveal: true }).slice(0, 5);
      s5_logLines(ctx, "Contact", ["Something immense answers, in words like cold stars:", ...lines]);
    },
  },
  {
    id: "contagion", name: "Contagion", level: 5, school: "necromancy", classes: ["cleric", "druid"],
    range: "touch", target: "creature", combatOnly: true,
    text: "Your touch carries disease: a melee spell attack, and on a hit the target is poisoned. It makes a Constitution save at the end of each of its turns. Three failures and the disease (Flesh Rot: vulnerability to all damage) takes hold; three successes and it recovers.",
    short: "Melee spell attack: poisoned, then Flesh Rot.",
    fx: { color: "#7a9a3a", glow: "#d8ff9a", cast: "dark", travel: "none", impact: "poison", particle: "bubble", glyph: "☣" },
    attack: {
      ranged: false,
      onHit: async (ctx, target) => {
        const poisoned = ctx.addStatus(target, "poisoned", { name: "Diseased (poisoned)" });
        if (!poisoned) {
          ctx.log(`${ctx.nameOf(target)} can't catch the disease.`);
          return;
        }
        ctx.log(`Sickness takes root in ${ctx.nameOf(target)}.`);
        ctx.shared.ok = 0;
        ctx.shared.bad = 0;
        const hook = s5_hookZone(ctx, target, {
          end: async (ent) => {
            const saved = ctx.save(ent, "con", { label: "Contagion: fight off the disease" });
            await ctx.wait(0.3);
            if (saved) ctx.shared.ok += 1;
            else ctx.shared.bad += 1;
            if (ctx.shared.bad >= 3) {
              s5_removeCastStatus(ent, "poisoned", ctx.castId);
              ctx.addStatus(ent, "contagion_flesh_rot");
              removeZone(hook);
              ctx.log(`Flesh Rot takes hold of ${ctx.nameOf(ent)}: it is vulnerable to all damage.`);
            } else if (ctx.shared.ok >= 3) {
              s5_removeCastStatus(ent, "poisoned", ctx.castId);
              removeZone(hook);
              ctx.log(`${ctx.nameOf(ent)} fights off the disease.`);
            } else ctx.log(`Contagion: ${ctx.nameOf(ent)} ${saved ? "resists" : "weakens"} (${ctx.shared.ok} saved, ${ctx.shared.bad} failed).`);
          },
        });
      },
    },
  },
  {
    id: "creation", name: "Creation", level: 5, school: "illusion", classes: ["sorcerer", "wizard"],
    range: 30, target: "tile",
    text: "You pull wisps of shadow stuff into a solid object of plant matter or stone, up to a 5-ft cube (5 ft larger per slot level above 5th). In a fight: a block of stone that blocks movement and sight. Outside one: a wooden shield that lasts a day before it fades.",
    short: "Make an object: a stone block, or a shield.",
    fx: { color: "#e0b457", glow: "#fff2c8", cast: "rune", impact: "stone", zone: "stone", particle: "rune" },
    onLastingEnd: (entry) => {
      const uid = entry.data?.uid;
      if (!uid) return;
      for (const [slot, held] of Object.entries(player.equipment || {})) if (held === uid) player.equipment[slot] = null;
      const gone = removeInventoryItem(uid);
      syncPlayerDerived();
      updateHud();
      if (gone) logEvent("Magic", `Your ${gone.name} dissolves back into shadow.`);
    },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        const item = addItemToInventory("wooden_shield", { name: "Shadow-Wrought Shield", value: 0, summary: "Conjured from shadow stuff; it will fade in a day." });
        if (!item) return;
        ctx.lasting({ minutes: 1440, name: "Creation", data: { uid: item.uid }, text: "A conjured shield that fades after a day." });
        ctx.log("Shadow stuff hardens into a sturdy wooden shield. It will last a day.");
        ctx.note("Creation: a Shadow-Wrought Shield is in your pack.");
        return;
      }
      const tiles = cubeTiles(entTile(player), ctx.point, 5 * (1 + ctx.upcast), false).filter((t) => tileFree(t));
      if (!tiles.length) {
        ctx.log("There is no room for the block.");
        return;
      }
      ctx.zone({ tiles, blocks: true, blocksSight: true, style: "stone", name: "Created block" });
      fxCracks(ctx.point.tx * TILE + TILE / 2, ctx.point.ty * TILE + TILE / 2, 24, { color: "#3a2c1a", glow: ctx.fx.color }, { count: 4 });
      ctx.log("A block of shadow-wrought stone thuds into place.");
    },
  },
  {
    id: "destructive_wave", name: "Destructive Wave", level: 5, school: "evocation", classes: ["paladin"],
    range: "self", target: "aura", area: { radius: 30 }, selective: true, combatOnly: true,
    text: "You strike the ground and divine energy rolls out 30 ft. Each creature you choose makes a Constitution save: 5d6 thunder plus 5d6 radiant and knocked prone on a failure, half damage and no fall on a success.",
    short: "30 ft, foes: CON save, 5d6 thunder + 5d6 radiant, prone.",
    fx: { color: "#ffd36b", glow: "#ffffff", cast: "storm", area: "thunder", impact: "thunder", particle: "star" },
    run: async (ctx) => {
      fxShake(10);
      await s5_multiSave(ctx, ctx.targets, {
        ability: "con",
        parts: [{ dice: [5, 6], type: "thunder" }, { dice: [5, 6], type: "radiant" }],
        onFail: async (target) => ctx.addStatus(target, "prone", { castId: null }),
      });
    },
  },
  {
    id: "dispel_evil_and_good", name: "Dispel Evil and Good", level: 5, school: "abjuration", classes: ["cleric", "paladin"],
    range: "self", target: "self", conc: true, duration: 10, combatOnly: true,
    text: "Shimmering energy wards you for a minute: celestials, elementals, fey, fiends and undead have disadvantage on attacks against you. You can end the spell early to break an enchantment on an ally (charm, fright, possession), or to dismiss an otherworldly creature with a melee spell attack and a failed Charisma save.",
    short: "Undead and outsiders have disadvantage on you.",
    fx: { color: "#f8f0ff", glow: "#ffe9a8", cast: "pray", impact: "radiant", glyph: "✚" },
    run: async (ctx) => {
      const kinds = ["celestial", "elemental", "fey", "fiend", "undead"];
      ctx.addStatus(player, "dispel_evil_and_good_ward");
      let warded = 0;
      for (const foe of ctx.foes()) {
        if (!kinds.includes(ctx.type(foe))) continue;
        ctx.addStatus(foe, "dispel_evil_and_good");
        spellFxImpact(foe, { color: ctx.fx.color, glow: ctx.fx.glow, impact: "glyph", glyph: "✚" });
        warded += 1;
      }
      ctx.log(warded ? `Holy light wards you: ${warded} foe${warded === 1 ? "" : "s"} will struggle to strike you.` : "Holy light wards you, though nothing here is undead or otherworldly.");
      s5_addSustain(ctx, {
        cost: "action", label: "Break Enchantment", icon: "✚", target: "creature", affects: "ally", range: 5,
        text: "Touch yourself or an ally to end charm and fear on it. The spell ends.",
        run: async (c, choice) => {
          const ally = choice.targets?.[0] || player;
          const freed = statusesOf(ally).filter((s) => ["charmed", "frightened"].includes(s.id));
          for (const s of freed) removeStatus(ally, s);
          spellFxImpact(ally, { color: "#f8f0ff", glow: "#ffffff", impact: "radiant" });
          c.log(freed.length ? `The enchantment on ${c.nameOf(ally)} shatters.` : `There is no enchantment on ${c.nameOf(ally)} to break.`);
          endCast(c.castId, "Dispel Evil and Good is spent.");
        },
      });
      s5_addSustain(ctx, {
        cost: "action", label: "Dismissal", icon: "⊘", target: "creature", affects: "any", range: 5,
        text: "Melee spell attack against a celestial, elemental, fey or fiend; on a failed Charisma save it is sent home. The spell ends.",
        run: async (c, choice) => {
          const target = choice.targets?.[0];
          if (!target) return;
          if (!["celestial", "elemental", "fey", "fiend"].includes(c.type(target))) {
            c.log(`${c.nameOf(target)} is already on its home plane; there is nowhere to send it.`);
            return;
          }
          const result = c.attackRoll(target, { melee: true, label: "Dismissal" });
          await c.wait(0.3);
          if (result.hit && !c.save(target, "cha")) {
            spellFxImpact(target, { color: "#f8f0ff", glow: "#ffffff", impact: "radiant" });
            c.log(`${c.nameOf(target)} is hurled back to its home plane.`);
            if (target.summon) await dismissSummon(target, null);
            else {
              target.hp = 0;
              await settleDyingFoes();
            }
          } else c.log(`${c.nameOf(target)} resists the dismissal.`);
          endCast(c.castId, "Dispel Evil and Good is spent.");
        },
      });
    },
  },
  {
    id: "dominate_person", name: "Dominate Person", level: 5, school: "enchantment", classes: ["bard", "sorcerer", "wizard"],
    range: 60, target: "creature", conc: true, duration: 10, combatOnly: true,
    only: (ent) => creatureType(ent) === "humanoid", onlyText: "Only a humanoid can be dominated.",
    text: "A humanoid makes a Wisdom save (with advantage, since you're fighting it) or falls under your control for a minute. On its turns it fights for you, turning on its allies, and it won't attack you. Each time it takes damage it repeats the save.",
    short: "WIS save or a humanoid fights for you.",
    fx: { color: "#ff6ab0", glow: "#ffd0e8", cast: "mind", travel: "wave", impact: "charm", glyph: "♛" },
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      await spellFxTravel(ctx, target, false, true);
      spellFxImpact(target, ctx.fx);
      if (ctx.type(target) !== "humanoid") {
        ctx.log(`${ctx.nameOf(target)} is no humanoid; the spell finds no hold.`);
        return;
      }
      const saved = ctx.save(target, "wis", { tags: ["charm"], adv: true });
      await ctx.wait(0.4);
      if (saved) {
        ctx.log(`${ctx.nameOf(target)} throws off your will.`);
        return;
      }
      if (s5_takeControl(ctx, target, "dominate_person", { saveOnDamage: true })) ctx.log(`${ctx.nameOf(target)}'s eyes glaze: it is yours to command.`);
    },
  },
  {
    id: "dream", name: "Dream", level: 5, school: "illusion", classes: ["bard", "warlock", "wizard"],
    range: "self", target: "none", noCombat: true,
    text: "You enter the dreams of someone you know and speak with them, or shape the dream into a nightmare. Here: you visit the dreams of the person you are speaking with (or the nearest), and your words leave them warmer toward you.",
    short: "Speak to someone in their dreams.",
    fx: { color: "#8a9aff", glow: "#e0e4ff", cast: "mind", particle: "zz", glyph: "☾" },
    outside: async (ctx) => {
      const npc = s5_npcTarget();
      if (!npc) {
        s5_logLines(ctx, "Dream", ["You drift through the dreamscape, but no one you know well is near enough to find."]);
        return;
      }
      if (npc.attitude <= 0) {
        s5_logLines(ctx, "Dream", [`${npc.name} wakes from your dream more troubled than moved.`]);
        return;
      }
      shiftAttitude(npc, 1);
      s5_npcRefresh(npc);
      s5_logLines(ctx, "Dream", [`You speak to ${npc.name} in a dream. They wake remembering your words kindly.`]);
    },
  },
  {
    id: "flame_strike", name: "Flame Strike", level: 5, school: "evocation", classes: ["cleric"],
    range: 60, target: "point", area: { radius: 10 }, combatOnly: true,
    text: "A column of holy fire, 10 ft in radius, roars down from above: Dexterity save, 4d6 fire and 4d6 radiant, half on a success. +1d6 fire per slot level above 5th.",
    short: "10-ft column: DEX save, 4d6 fire + 4d6 radiant.",
    fx: { color: "#ffb03a", glow: "#fff2b0", cast: "pray", area: "radiant", impact: "flame", particle: "ember" },
    upcast: { dice: 1 },
    run: async (ctx) => {
      await s5_multiSave(ctx, ctx.targets, {
        ability: "dex",
        parts: [{ dice: [4 + ctx.upcast, 6], type: "fire" }, { dice: [4, 6], type: "radiant" }],
      });
    },
  },
  {
    id: "geas", name: "Geas", level: 5, school: "enchantment", classes: ["bard", "cleric", "druid", "paladin", "wizard"],
    range: 60, target: "creature",
    text: "You lay a magical command on a creature that can understand you: Wisdom save or it is charmed and bound to obey for 30 days, taking 5d10 psychic damage (once a day) if it defies you. In a fight you command it to stand down against you. Outside one, the person before you becomes bound to help you.",
    short: "WIS save or bound to your command.",
    fx: { color: "#ffcc66", glow: "#fff7dc", cast: "song", travel: "none", impact: "glyph", glyph: "⚖" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        const npc = s5_npcTarget();
        if (!npc) {
          s5_logLines(ctx, "Geas", ["There is no one here to bind with your command."]);
          return;
        }
        if (s5_npcSave(ctx, npc, "Geas")) {
          s5_logLines(ctx, "Geas", [`${npc.name} shrugs off the compulsion.`]);
          return;
        }
        npc.attitude = 4;
        npc.discount = Math.min(npc.discount || 1, 0.8);
        s5_npcRefresh(npc);
        s5_logLines(ctx, "Geas", [`${npc.name} is bound to your service: they will help you and trade at your price.`]);
        return;
      }
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      spellFxImpact(target, ctx.fx);
      const saved = ctx.save(target, "wis", { tags: ["charm"] });
      await ctx.wait(0.4);
      if (saved) {
        ctx.log(`${ctx.nameOf(target)} resists the geas.`);
        return;
      }
      if (ctx.addStatus(target, "charmed", { name: "Geas", text: "Bound by your command: it won't attack you." })) ctx.log(`${ctx.nameOf(target)} is bound by your geas and will not raise a hand against you.`);
    },
  },
  {
    id: "greater_restoration", name: "Greater Restoration", level: 5, school: "abjuration", classes: ["bard", "cleric", "druid"],
    range: "touch", target: "creature", affects: "ally",
    text: "Your touch undoes one lasting harm: a charm or petrification, a curse, a lowering of ability scores or hit point maximum, or one level of exhaustion.",
    short: "End charm, petrification, a curse, or 1 exhaustion.",
    fx: { color: "#9fe0c8", glow: "#ffffff", cast: "pray", impact: "heal", particle: "star" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      spellFxImpact(target, ctx.fx);
      const statuses = statusesOf(target);
      const pick = statuses.find((s) => s.id === "petrified") || statuses.find((s) => s.id === "charmed" || s.id === "dominate_person")
        || statuses.find((s) => /curse|hex/.test(s.id)) || statuses.find((s) => s.mods?.noHeal || s.mods?.maxHp < 0);
      if (pick) {
        removeStatus(target, pick);
        ctx.log(`Greater Restoration lifts ${pick.name} from ${ctx.nameOf(target)}.`);
        return;
      }
      if (target === player && (player.exhaustion || 0) > 0) {
        player.exhaustion -= 1;
        updateHud();
        ctx.log(`Your weariness lifts: exhaustion falls to ${player.exhaustion}.`);
        ctx.note(`Exhaustion reduced to ${player.exhaustion}.`);
        return;
      }
      ctx.log(`${ctx.nameOf(target) === "you" ? "You are" : `${ctx.nameOf(target)} is`} already whole; the magic finds nothing to mend.`);
      ctx.note("Greater Restoration: nothing to mend.");
    },
  },
  {
    id: "hallow", name: "Hallow", level: 5, school: "evocation", classes: ["cleric"],
    range: "touch", target: "none", noCombat: true,
    text: "You consecrate the ground in a 60-ft radius. Celestials, elementals, fey, fiends and undead can't enter it, and you bind one extra effect to it. Here: you choose Courage, so you can't be frightened while you rest and travel under its blessing for a day.",
    short: "Hallowed ground: no fear for a day.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", particle: "feather", glyph: "☩" },
    outside: async (ctx) => {
      ctx.lasting({ minutes: 1440, name: "Hallowed Ground", mods: { condImmune: ["frightened"] }, text: "Consecrated ground and a blessing of courage: you can't be frightened." });
      s5_logLines(ctx, "Hallow", ["You consecrate the ground. The dead and the otherworldly will shun this place, and a blessing of courage stays with you: you can't be frightened for a day."]);
    },
  },
  {
    id: "hold_monster", name: "Hold Monster", level: 5, school: "enchantment", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 90, target: "creatures", conc: true, duration: 10, combatOnly: true,
    only: (ent) => creatureType(ent) !== "undead", onlyText: "Undead can't be held.",
    text: "A creature you can see makes a Wisdom save or is paralyzed for up to a minute, repeating the save at the end of each of its turns. Undead are unaffected. One more creature per slot level above 5th.",
    short: "WIS save or paralyzed (not undead).",
    fx: { color: "#e0d06a", glow: "#fffbe0", cast: "mind", travel: "ray", impact: "chains", particle: "spark" },
    upcast: { targets: 1 },
    save: { ability: "wis", only: (ctx, target) => creatureType(target) !== "undead", condition: { id: "paralyzed", rounds: 10, repeat: "end" } },
  },
  {
    id: "insect_plague", name: "Insect Plague", level: 5, school: "conjuration", classes: ["cleric", "druid", "sorcerer"],
    range: 300, target: "point", area: { radius: 20 }, conc: true, duration: 100, combatOnly: true,
    text: "A 20-ft sphere of biting locusts. The swarm hinders sight and movement. A creature in it when it appears, or that enters it or starts its turn there, makes a Constitution save: 4d10 piercing, half on a success. +1d10 per slot level above 5th.",
    short: "Locust swarm: CON save, 4d10 piercing.",
    fx: { color: "#5a4a2a", glow: "#c9b38a", cast: "nature", area: "insects", zone: "insects", impact: "burst", particle: "spark" },
    upcast: { dice: 1 },
    run: async (ctx) => {
      const hurt = s5_zoneHurt(ctx, "con", [4 + ctx.upcast, 10], "piercing");
      ctx.zone({ tiles: ctx.tiles, difficult: true, style: "insects", onEnter: hurt, name: "Insect Plague" });
      for (const target of ctx.targets) await hurt(target);
      ctx.log("A droning cloud of locusts descends.");
    },
  },
  {
    id: "legend_lore", name: "Legend Lore", level: 5, school: "divination", classes: ["bard", "cleric", "wizard"],
    range: "self", target: "none", noCombat: true,
    text: "You name a person, place or thing and learn the legends told of it. Here: the person you're speaking with (or the nearest) gives up their secret to your mind; with no one near, you learn the tale of the nearest delve or settlement.",
    short: "Learn the lore of a person or place.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "rune", particle: "rune", glyph: "❧" },
    outside: async (ctx) => {
      const npc = s5_npcTarget();
      if (npc && npc.secret) {
        npc.revealed = true;
        s5_npcRefresh(npc);
        s5_logLines(ctx, "Lore", [`Legends whisper of ${npc.name}: ${npc.name} ${npc.secret}.`]);
        return;
      }
      const r = s5_survey();
      if (r.dungeon) {
        s5_logLines(ctx, "Lore", [`The tale of ${r.dungeon.name} comes to you: an old ${r.dungeon.kind} ${s5_where(r.dungeon.x, r.dungeon.y)}, and the danger around it is ${DANGER_LABELS[dangerTierAt(r.dungeon.x, r.dungeon.y)].toLowerCase()}.`]);
        return;
      }
      const town = r.settlement;
      s5_logLines(ctx, "Lore", [town ? `Legends of ${town.name} rise in your mind: a ${town.flavor || "quiet"} ${town.rank}, ${s5_where(town.x, town.y)}.` : "The legends here are too faint to hear."]);
    },
  },
  {
    id: "mass_cure_wounds", name: "Mass Cure Wounds", level: 5, school: "conjuration", classes: ["bard", "cleric", "druid"],
    range: 60, target: "point", area: { radius: 30 }, affects: "ally",
    text: "A wave of healing washes out from a point: up to six creatures in a 30-ft sphere each regain 3d8 + your spellcasting modifier hit points. No effect on undead or constructs. +1d8 per slot level above 5th.",
    short: "Up to 6 allies in 30 ft: heal 3d8 + mod.",
    fx: { color: "#9fe08a", glow: "#ffffff", cast: "pray", area: "holy", impact: "heal", particle: "star" },
    heal: { dice: [3, 8], mod: true },
    upcast: { heal: 1 },
  },
  {
    id: "mislead", name: "Mislead", level: 5, school: "illusion", classes: ["bard", "wizard"],
    range: "self", target: "self", conc: true, duration: 600, minutes: 60,
    text: "You turn invisible as an illusory double of you steps out beside you, for up to an hour. The double draws attacks that pass harmlessly through it. Your invisibility ends once you attack or cast a spell.",
    short: "Turn invisible and leave a decoy double.",
    fx: { color: "#b08cff", glow: "#ffffff", cast: "spiral", impact: "shadow", particle: "star" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { skillAdv: ["stealth"] }, name: "Mislead" });
        ctx.log("You fade from sight while your double walks on ahead: advantage on Stealth for the next hour.");
        ctx.note("Mislead: advantage on Stealth.");
        return;
      }
      ctx.addStatus(player, "invisible", { name: "Invisible (Mislead)" });
      const spot = ctx.freeTilesNear(entTile(player), 2)[1];
      await ctx.summon({
        name: "Illusory Double", hp: 1, ac: heroEffectiveAc(), noAttack: true, commanded: true, look: "spirit",
        lookOptions: { color: "#c8b8ff", glow: "#ffffff" }, creature: "humanoid", immune: ["all"],
      }, spot);
      ctx.shared.castRound = combatState.round;
      s5_hookZone(ctx, player, {
        end: async () => {
          const eco = combatState?.eco;
          if (!eco || combatState.round === ctx.shared.castRound) return;
          if (eco.attackedThisTurn || eco.actionSpell || eco.bonusSpell || eco.leveledSpell) {
            if (statusesOf(player).some((s) => s.id === "invisible" && s.castId === ctx.castId)) {
              s5_removeCastStatus(player, "invisible", ctx.castId);
              appendCombatLog("Your attack gives you away: you are visible again, though the double lingers.");
            }
          }
        },
      });
      ctx.log("You vanish, and an illusory double of you stands in your place.");
    },
  },
  {
    id: "modify_memory", name: "Modify Memory", level: 5, school: "enchantment", classes: ["bard", "wizard"],
    range: 30, target: "creature", conc: true, duration: 10,
    text: "A creature makes a Wisdom save (with advantage if you're fighting it) or is charmed, dazed and unaware for up to a minute while you reshape its memories of the last day. Outside a fight: the person you're speaking with forgets your past quarrels, lies and blows.",
    short: "WIS save or dazed; rewrite a person's grudges.",
    fx: { color: "#d68cff", glow: "#f6e0ff", cast: "mind", travel: "beam", impact: "psychic", glyph: "?" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        const npc = s5_npcTarget();
        if (!npc) {
          s5_logLines(ctx, "Memory", ["There is no one here whose memories you could reach."]);
          return;
        }
        if (s5_npcSave(ctx, npc, "Modify Memory")) {
          s5_logLines(ctx, "Memory", [`${npc.name} blinks and holds on to what happened.`]);
          return;
        }
        npc.caughtLying = false;
        npc.bullied = false;
        npc.knockedOut = false;
        if (npc.attitude < 2) npc.attitude = 2;
        s5_npcRefresh(npc);
        s5_logLines(ctx, "Memory", [`${npc.name}'s memories soften: any lie, threat or blow between you is gone.`]);
        return;
      }
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      await spellFxTravel(ctx, target, false, true);
      spellFxImpact(target, ctx.fx);
      const saved = ctx.save(target, "wis", { tags: ["charm"], adv: true });
      await ctx.wait(0.4);
      if (saved) {
        ctx.log(`${ctx.nameOf(target)} keeps hold of its thoughts.`);
        return;
      }
      if (ctx.addStatus(target, "charmed", { name: "Memories Unravelling" })) {
        ctx.addStatus(target, "incapacitated", { name: "Dazed" });
        ctx.log(`${ctx.nameOf(target)} stands dazed as you sift through its memories.`);
      }
    },
  },
  {
    id: "passwall", name: "Passwall", level: 5, school: "transmutation", classes: ["wizard"],
    range: 30, target: "point", area: { size: 5 }, duration: 600, minutes: 60,
    text: "A passage 5 ft wide and up to 20 ft deep opens through a wall of wood, plaster or stone you can see, lasting an hour. In a fight: pick a blocked square and a corridor opens through it, away from you.",
    short: "Open a 20-ft tunnel through a wall.",
    fx: { color: "#c9b98c", glow: "#fff3d0", cast: "rune", impact: "stone", zone: "glyph", particle: "spark" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        s5_logLines(ctx, "Passwall", [gameMode === "dungeon" ? "A doorway of empty air opens in the stone, though every way you need here is already open." : "A passage opens through the nearest wall and seals behind you an hour later; nothing here was barred to you."]);
        return;
      }
      const origin = entTile(player);
      const p = ctx.point;
      let dx = Math.sign(p.tx - origin.tx);
      let dy = Math.sign(p.ty - origin.ty);
      if (!dx && !dy) dx = 1;
      const opened = [];
      for (let i = 0; i < 4; i += 1) {
        const t = { tx: p.tx + dx * i, ty: p.ty + dy * i };
        const base = baseCombatTerrain(t.tx, t.ty);
        if (base.outside) break;
        if (!base.blocked) continue;
        const key = `${t.tx},${t.ty}`;
        opened.push({ key, cell: base, tile: t });
        combatState.terrain.set(key, { blocked: false, difficult: false });
      }
      if (!opened.length) {
        ctx.log("There is no wall there to open.");
        return;
      }
      const fight = combatState;
      ctx.zone({
        tiles: opened.map((o) => o.tile), style: "glyph", name: "Passwall",
        onRemove: () => {
          for (const o of opened) fight.terrain?.set(o.key, o.cell);
          fight.terrainEpoch = (fight.terrainEpoch || 0) + 1;
        },
      });
      combatState.terrainEpoch = (combatState.terrainEpoch || 0) + 1;
      ctx.log(`The wall softens and parts: a ${opened.length * 5}-ft passage opens.`);
    },
  },
  {
    id: "planar_binding", name: "Planar Binding", level: 5, school: "abjuration", classes: ["bard", "cleric", "druid", "wizard"],
    range: 60, target: "creature", combatOnly: true,
    only: (ent) => ["celestial", "elemental", "fey", "fiend"].includes(creatureType(ent)), onlyText: "Only a celestial, elemental, fey or fiend can be bound.",
    text: "You bind a celestial, elemental, fey or fiend: Charisma save or it must serve you for 24 hours (longer with higher slots). Here a bound creature fights for you for the rest of the fight.",
    short: "CHA save or an otherworldly creature serves you.",
    fx: { color: "#ff9a3c", glow: "#ffe0a0", cast: "rune", travel: "chain", impact: "chains", glyph: "⛓" },
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      await spellFxTravel(ctx, target, false, true);
      spellFxImpact(target, ctx.fx);
      if (!["celestial", "elemental", "fey", "fiend"].includes(ctx.type(target))) {
        ctx.log(`${ctx.nameOf(target)} is no otherworldly being; the binding has nothing to hold.`);
        return;
      }
      const saved = ctx.save(target, "cha");
      await ctx.wait(0.4);
      if (saved) {
        ctx.log(`${ctx.nameOf(target)} tears through the binding.`);
        return;
      }
      if (s5_takeControl(ctx, target, "planar_binding")) ctx.log(`${ctx.nameOf(target)} is bound to your service.`);
    },
  },
  {
    id: "raise_dead", name: "Raise Dead", level: 5, school: "necromancy", classes: ["bard", "cleric", "paladin"],
    range: "touch", target: "none", noCombat: true,
    text: "You return a creature dead no longer than 10 days to life with 1 hit point, provided its soul is willing and its body whole. It suffers −4 to attacks, saves and checks, easing with each long rest.",
    short: "Return the recently dead to life.",
    fx: { color: "#fff7d0", glow: "#ffffff", cast: "pray", particle: "feather", glyph: "✦" },
    outside: async (ctx) => {
      s5_logLines(ctx, "Raise Dead", ["You kneel and call a soul back, but no fallen companion lies here to answer. The magic waits, unspent in purpose."]);
    },
  },
  {
    id: "rarys_telepathic_bond", name: "Rary's Telepathic Bond", level: 5, school: "divination", classes: ["wizard"],
    range: 30, target: "none", ritual: true, noCombat: true, minutes: 60,
    text: "You link up to eight willing creatures in a telepathic web for an hour, letting them speak mind to mind across any distance on the same plane.",
    short: "Link minds with up to eight allies.",
    fx: { color: "#c8b8ff", glow: "#ffffff", cast: "mind", particle: "rune", glyph: "∞" },
    outside: async (ctx) => {
      ctx.lasting({ minutes: 60, name: "Telepathic Bond", mods: {} });
      s5_logLines(ctx, "Telepathic Bond", ["A silver web of thought spins out from you. You travel alone, so only your own mind hums on the line for the next hour."]);
    },
  },
  {
    id: "reincarnate", name: "Reincarnate", level: 5, school: "transmutation", classes: ["druid"],
    range: "touch", target: "none", noCombat: true,
    text: "You shape a new adult body for a creature dead no longer than 10 days, and its soul returns into it, possibly as a different race.",
    short: "Return the dead in a new body.",
    fx: { color: "#8fc25a", glow: "#e6ffb0", cast: "nature", particle: "leaf", glyph: "❀" },
    outside: async (ctx) => {
      s5_logLines(ctx, "Reincarnate", ["Green life gathers in your hands, but there is no one dead here to give a new body to."]);
    },
  },
  {
    id: "scrying", name: "Scrying", level: 5, school: "divination", classes: ["bard", "cleric", "druid", "warlock", "wizard"],
    range: "self", target: "none", conc: true, noCombat: true, minutes: 10,
    text: "You spy on a creature or place through an invisible sensor for up to 10 minutes (a creature may resist with a Wisdom save). Here: you look in on the nearest hostile band, the nearest delve and your current task.",
    short: "Spy on the nearest foes, delve and task.",
    fx: { color: "#7cc8ff", glow: "#e0f4ff", cast: "spiral", particle: "bubble", glyph: "⊙" },
    outside: async (ctx) => {
      if (gameMode !== "world") {
        s5_logLines(ctx, "Scrying", ["Your sensor shows only these walls and the dark beyond them."]);
        return;
      }
      const r = s5_survey();
      const lines = [];
      if (r.hostiles.length) {
        const h = r.hostiles[0];
        lines.push(`In the glass: ${h.kind}${h.intent ? ` (${h.intent.toLowerCase()})` : ""}, ${s5_where(h.x, h.y)}.`);
      } else lines.push("The glass shows no enemies close by.");
      if (r.dungeon) lines.push(`${r.dungeon.name} lies ${s5_where(r.dungeon.x, r.dungeon.y)}.`);
      if (r.quest) lines.push(`Your task waits ${s5_where(r.quest.x, r.quest.y)}.`);
      s5_logLines(ctx, "Scrying", lines);
    },
  },
  {
    id: "seeming", name: "Seeming", level: 5, school: "illusion", classes: ["bard", "sorcerer", "wizard"],
    range: 30, target: "none", noCombat: true, minutes: 480,
    text: "You give any number of creatures within 30 ft a new appearance for 8 hours: different faces, clothes, even height. Here: advantage on Deception while the disguise lasts.",
    short: "Disguise: advantage on Deception for 8 hours.",
    fx: { color: "#ff9ad5", glow: "#ffffff", cast: "spiral", particle: "star", glyph: "☺" },
    outside: async (ctx) => {
      ctx.lasting({ minutes: 480, name: "Seeming", mods: { skillAdv: ["deception"] } });
      s5_logLines(ctx, "Seeming", ["Your face, clothes and bearing shift into someone else's: advantage on Deception for 8 hours."]);
    },
  },
  {
    id: "swift_quiver", name: "Swift Quiver", level: 5, school: "transmutation", classes: ["ranger"],
    range: "touch", target: "self", cast: "bonus", conc: true, duration: 10, combatOnly: true,
    text: "Your quiver never runs dry for a minute, and on each of your turns you can use a bonus action to make two attacks with a bow or crossbow.",
    short: "Bonus action each turn: two shots.",
    fx: { color: "#c8a060", glow: "#fff3d0", cast: "flare", particle: "feather", glyph: "➹" },
    blocked: () => (s5_hasAmmoWeapon() ? "" : "Needs a bow or crossbow."),
    sustain: (ctx) => ({
      cost: "bonus", label: "Swift Quiver: two shots", icon: "➹", target: "creature", affects: "foe",
      range: (weaponRange(getEquippedItem("ranged")) || [80, 320])[1],
      text: "Make two ranged weapon attacks.",
      blocked: () => (s5_hasAmmoWeapon() ? "" : "Needs a bow or crossbow."),
      run: async (c, choice) => {
        let target = choice.targets?.[0] || null;
        for (let i = 0; i < 2; i += 1) {
          if (!target || !c.alive(target)) target = s5_nearestFoe();
          if (!target) return;
          await s5_freeWeaponAttack(target, "ranged");
          await settleDyingFoes();
        }
      },
    }),
    run: async (ctx) => {
      ctx.addStatus(player, "swift_quiver");
      ctx.log("Your quiver fills itself again and again. (Bonus action on later turns: two shots.)");
    },
  },
  {
    id: "telekinesis", name: "Telekinesis", level: 5, school: "transmutation", classes: ["sorcerer", "wizard"],
    range: 60, target: "creature", conc: true, duration: 100, combatOnly: true,
    text: "For up to 10 minutes you can move things with your mind. Each turn (and when you cast it), choose a Huge or smaller creature: your spellcasting ability check against its Strength. If you win, you hurl it up to 30 ft and hold it restrained until the end of your next turn.",
    short: "Contest: hurl a creature 30 ft, restrained.",
    fx: { color: "#9ad8ff", glow: "#ffffff", cast: "spiral", travel: "beam", impact: "wind", particle: "spark" },
    sustain: {
      cost: "action", label: "Telekinesis: seize a creature", icon: "✥", target: "creature", affects: "foe", range: 60,
      text: "Contest your will against its Strength; hurl it 30 ft and hold it.",
      run: async (c, choice) => {
        const target = choice.targets?.[0];
        if (target) await s5_telekineticGrip(c, target);
      },
    },
    run: async (ctx) => {
      ctx.addStatus(player, "telekinesis");
      if (ctx.targets[0]) await s5_telekineticGrip(ctx, ctx.targets[0]);
    },
  },
  {
    id: "teleportation_circle", name: "Teleportation Circle", level: 5, school: "conjuration", classes: ["bard", "sorcerer", "wizard"],
    range: 10, target: "none", noCombat: true,
    text: "You draw a circle that links to a permanent teleportation circle whose sigils you know, and step through. Here: cities keep permanent circles, and you travel to the nearest city other than the one you're in (or home to Waymark Vale).",
    short: "Teleport to the nearest city's circle.",
    fx: { color: "#7cc8ff", glow: "#e0f4ff", cast: "rune", particle: "rune", glyph: "⟐" },
    outside: async (ctx) => {
      if (gameMode !== "world") {
        s5_logLines(ctx, "Teleport", ["The circle won't take shape here; you need open ground under the sky."]);
        return;
      }
      const list = getWorldNet().list;
      const here = nearestSettlement(player.x, player.y);
      const inside = here && Math.hypot(here.x - player.x, here.y - player.y) <= (here.radius + 10) * TILE;
      const dest = list.filter((s) => s.rank === "city" && !(inside && s === here))
        .sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0]
        || list.find((s) => s.vale && !(inside && s === here));
      if (!dest) {
        s5_logLines(ctx, "Teleport", ["You know no circle to reach from here."]);
        return;
      }
      s5_relocate(dest.x, dest.y);
      fxParticles(player.x, player.y - 24, ctx.fx, 18, 22, 60);
      logEvent("Teleport", `You step out of a ring of blue light in ${dest.name}.`);
      showPrompt(`Teleportation Circle: you arrive in ${dest.name}.`);
      saveGame();
    },
  },
  {
    id: "tree_stride", name: "Tree Stride", level: 5, school: "conjuration", classes: ["druid", "ranger"],
    range: "self", target: "self", conc: true, duration: 10, minutes: 1,
    text: "For a minute, you can step into a living tree and out of another within 500 ft, once a turn, for 5 ft of movement. Outside a fight: you stride from a tree beside you through the woods up to 500 ft toward your task (or the nearest settlement).",
    short: "Step from tree to tree, up to 500 ft.",
    fx: { color: "#3f7a3a", glow: "#c8f0a0", cast: "nature", particle: "leaf", impact: "none", glyph: "♣" },
    sustain: {
      cost: "free", label: "Tree Stride: step through a tree", icon: "♣", target: "tile", range: 500,
      text: "From beside a tree, step out beside another tree up to 500 ft away (5 ft of movement, once a turn).",
      blocked: (c) => {
        if (c.shared.lastRound === combatState.round) return "Once per turn.";
        if (combatState.eco.move < GRID_FEET) return "No movement left.";
        return s5_treeBeside(player.x, player.y) ? "" : "You must stand beside a tree.";
      },
      run: async (c, choice) => {
        const tile = choice.point;
        if (!tile) return;
        if (!s5_treeBeside(tile.tx * TILE + TILE / 2, tile.ty * TILE + TILE / 2)) {
          c.log("There is no tree beside that spot to step out of.");
          return;
        }
        if (await c.teleport(player, tile)) {
          c.shared.lastRound = combatState.round;
          combatState.eco.move = Math.max(0, combatState.eco.move - GRID_FEET);
          c.log("You melt into one tree and step out of another.");
        }
      },
    },
    run: async (ctx) => {
      if (ctx.inCombat) {
        ctx.addStatus(player, "tree_stride");
        ctx.log("The trees open to you. (Step through one tree to another on your turn.)");
        return;
      }
      if (gameMode !== "world" || !s5_treeBeside(player.x, player.y)) {
        s5_logLines(ctx, "Tree Stride", ["You need to stand beside a living tree."]);
        return;
      }
      const quest = (activeQuests || []).filter((q) => !q.completed).sort((a, b) => s5_feetTo(a.x, a.y) - s5_feetTo(b.x, b.y))[0];
      const town = nearestSettlement(player.x, player.y);
      const goal = quest || town;
      if (!goal) return;
      const dist = Math.hypot(goal.x - player.x, goal.y - player.y);
      const ux = (goal.x - player.x) / (dist || 1);
      const uy = (goal.y - player.y) / (dist || 1);
      const maxTiles = Math.min(100, Math.floor(dist / TILE));
      for (let d = maxTiles; d >= 6; d -= 1) {
        const x = snapToTileCenter(player.x + ux * d * TILE);
        const y = snapToTileCenter(player.y + uy * d * TILE);
        if (!s5_treeBeside(x, y) || isBlocked(x, y, { ignoreAnimals: true })) continue;
        s5_relocate(x, y);
        s5_logLines(ctx, "Tree Stride", [`You step into an old tree and out of another ${d * GRID_FEET} ft away, toward ${quest ? "your task" : town.name}.`]);
        return;
      }
      s5_logLines(ctx, "Tree Stride", ["No tree stands along your way within 500 ft."]);
    },
  },
  {
    id: "wall_of_force", name: "Wall of Force", level: 5, school: "evocation", classes: ["wizard"],
    range: 120, target: "wall", area: { length: 100 }, conc: true, duration: 100, combatOnly: true,
    text: "An invisible, unbreakable wall of force up to 100 ft long appears for up to 10 minutes. Nothing can pass through it. A creature caught where it appears is pushed to one side.",
    short: "Invisible, impassable 100-ft wall.",
    fx: { color: "#a8d8ff", glow: "#e8f6ff", cast: "rune", area: "arcane", zone: "force", particle: "spark" },
    run: async (ctx) => {
      const caught = ctx.creaturesIn(ctx.tiles);
      ctx.zone({ tiles: ctx.tiles, blocks: true, style: "force", name: "Wall of Force" });
      for (const ent of caught) {
        if (!(await pushCreature(ent, 5, entTile(player)))) await pushCreature(ent, 5, entTile(player), { pull: true });
      }
      ctx.log("The air hardens into an invisible wall.");
    },
  },
  {
    id: "wall_of_stone", name: "Wall of Stone", level: 5, school: "evocation", classes: ["druid", "sorcerer", "wizard"],
    range: 120, target: "wall", area: { length: 100 }, conc: true, duration: 100, combatOnly: true,
    text: "A wall of solid stone up to 100 ft long rises from the ground for up to 10 minutes (permanent if you hold it the whole time). It blocks movement and sight. A creature caught where it rises is pushed to one side.",
    short: "100-ft stone wall: blocks movement and sight.",
    fx: { color: "#9a8f80", glow: "#e0d4c0", cast: "rune", area: "quake", zone: "stone", impact: "stone" },
    run: async (ctx) => {
      const caught = ctx.creaturesIn(ctx.tiles);
      ctx.zone({ tiles: ctx.tiles, blocks: true, blocksSight: true, style: "stone", name: "Wall of Stone" });
      for (const ent of caught) {
        if (!(await pushCreature(ent, 5, entTile(player)))) await pushCreature(ent, 5, entTile(player), { pull: true });
      }
      fxShake(8);
      ctx.log("A wall of stone grinds up out of the earth.");
    },
  },
]);

// Telekinesis: a contest of your will against the creature's Strength.
async function s5_telekineticGrip(ctx, target) {
  if (!target || !ctx.alive(target)) return;
  if (ctx.size(target) === "Gargantuan") {
    ctx.log(`${ctx.nameOf(target)} is too massive to lift.`);
    return;
  }
  await spellFxTravel(ctx, target, false, true);
  const mine = rollD20(ctx.ability, null, "Telekinesis: your will");
  await ctx.wait(0.3);
  if (creatureCheck(target, "str", mine.total, "Resist Telekinesis", "athletics")) {
    ctx.log(`${ctx.nameOf(target)} fights free of your grip.`);
    return;
  }
  spellFxImpact(target, ctx.fx);
  const moved = await ctx.push(target, 30);
  ctx.addStatus(target, "restrained", { name: "Held Aloft", rounds: 2, tick: "sourceStart" });
  ctx.log(`You hurl ${ctx.nameOf(target)} ${moved} ft and hold it fast.`);
}
