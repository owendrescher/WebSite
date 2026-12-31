"use strict";
// Spells of 6th to 9th level (2014 Player's Handbook). Descriptions are written fresh for this game.

// ---------------------------------------------------------------- Statuses

registerStatus("eyebite_sickened", { name: "Sickened", icon: "☣", color: "#a8c04a", text: "Disadvantage on attack rolls and ability checks.", mods: { attackDis: "sickened", checkDis: true } });
registerStatus("flesh_to_stone", { name: "Stiffening to Stone", icon: "▤", color: "#a8a094", text: "Restrained as its flesh hardens. Three failed saves and it is stone.", mods: { speedZero: true, attackDis: "stiffening", attackedAdv: "target stiffening", saveDis: ["dex"] } });
registerStatus("globe_of_invulnerability", { name: "Globe of Invulnerability", icon: "◯", color: "#c8e0ff", text: "Spells of 5th level or lower cast from outside the globe can't reach you." });
registerStatus("heroes_feast", { name: "Heroes' Feast", icon: "❦", color: "#e0b457", text: "Immune to poison and fear, advantage on Wisdom saves, extra hit points.", mods: { immune: ["poison"], saveAdv: ["wis"] } });
registerStatus("mass_suggestion", { name: "Suggestion", icon: "☊", color: "#ff9ad5", text: "Following your suggestion: it lowers its weapons. Harming it breaks the spell.", mods: { noActions: true, cantTarget: "source" } });
registerStatus("ottos_irresistible_dance", { name: "Dancing", icon: "♫", color: "#ff9ad5", text: "Can't stop dancing: no movement, disadvantage on attacks and Dexterity saves, attacks against it have advantage.", mods: { speedZero: true, saveDis: ["dex"], attackDis: "dancing", attackedAdv: "target dancing" } });
registerStatus("true_seeing", { name: "True Seeing", icon: "◉", color: "#c8e0ff", text: "Sees invisible things, through illusions and into the dark." });
registerStatus("forcecage", { name: "Caged", icon: "▦", color: "#c8b8ff", text: "Held in an invisible cage of force." , mods: { speedZero: true } });
registerStatus("prismatic_spray_indigo", { name: "Indigo Ray", icon: "▤", color: "#5a4ad8", text: "Restrained. Three failed Constitution saves and it turns to stone.", mods: { speedZero: true, attackDis: "restrained", attackedAdv: "target restrained", saveDis: ["dex"] } });
registerStatus("reverse_gravity", { name: "Falling Upward", icon: "⇡", color: "#e0b457", text: "Hanging in the air with nothing to push against.", mods: { speedZero: true, attackDis: "adrift" } });
registerStatus("regenerate", { name: "Regenerating", icon: "✚", color: "#9fe08a", text: "Regains 1 hit point at the start of each turn." });
registerStatus("animal_shapes", { name: "Beast Shape", icon: "❦", color: "#b08850", text: "Wearing a beast's body." });
registerStatus("shapechange", { name: "Shapechanged", icon: "✶", color: "#d8a040", text: "Wearing another creature's form." });
registerStatus("antimagic_field", { name: "Antimagic", icon: "⊘", color: "#9aa0b8", text: "Magic fails here: no magical healing.", mods: { noHeal: true }, tick: "end" });
registerStatus("antipathy_sympathy", { name: "Sympathy", icon: "♥", color: "#ff8ab8", text: "Drawn to the enchanted spot and unwilling to leave it.", mods: { speedZero: true, cantTarget: "source" } });
registerStatus("dominate_monster", { name: "Dominated", icon: "♛", color: "#ff7ab8", text: "Under your control. On its turn it attacks its own side.", mods: { noActions: true, noReactions: true } });
registerStatus("magic_jar", { name: "Soul in the Jar", icon: "⚱", color: "#7fd27a", text: "Your body stands empty while your soul rides another.", mods: { noActions: true, noReactions: true } });
registerStatus("feeblemind", { name: "Feebleminded", icon: "⊖", color: "#b08cff", text: "Its mind is shattered: no spells, no plans.", mods: { checkDis: true } });
registerStatus("holy_aura", { name: "Holy Aura", icon: "✠", color: "#fff2b0", text: "Advantage on saving throws; attacks against it have disadvantage.", mods: { saveAdv: ["all"], attackedDis: "holy aura" } });
registerStatus("maze", { name: "Lost in a Maze", icon: "⌘", color: "#b08cff", text: "Banished into a labyrinth of force. It must think its way out.", mods: { noActions: true, noReactions: true, speedZero: true, immune: ["all"] } });
registerStatus("mind_blank", { name: "Mind Blank", icon: "◌", color: "#c8d0ff", text: "Immune to psychic damage and to being charmed.", mods: { immune: ["psychic"] } });
registerStatus("foresight", { name: "Foresight", icon: "◈", color: "#fff2b0", text: "Can't be surprised; advantage on attacks, checks and saves; attacks against you have disadvantage.", mods: { attackAdv: "foresight", attackedDis: "foresight", saveAdv: ["all"] } });
registerStatus("time_stop", { name: "Frozen in Time", icon: "⧗", color: "#c8e0ff", text: "Time has stopped around it.", mods: { noActions: true, noReactions: true, speedZero: true } });
registerStatus("true_polymorph", { name: "Turned into a Toad", icon: "❧", color: "#8fc25a", text: "A harmless toad until the spell ends or it is hurt.", mods: { noActions: true, noReactions: true, speedZero: true } });
registerStatus("wish", { name: "Wished Resistance", icon: "✪", color: "#ffd36b", text: "Resistance to one damage type." });

// ---------------------------------------------------------------- Helpers (s69_)

// A choice box, in a fight or out of one. Resolves to the chosen value, or null.
function s69_menu(title, text, options) {
  if (!options.length) return Promise.resolve(null);
  if (typeof askReaction !== "function") return Promise.resolve(options[0].value);
  return askReaction({ title, text, options, free: true });
}

// Rolls a save for each target and deals damage, half on a success unless half is false.
async function s69_saveEach(ctx, targets, o) {
  let shared = null;
  const results = [];
  for (const target of targets) {
    if (!target || !ctx.alive(target)) continue;
    if (o.only && !o.only(target)) {
      ctx.log(`${ctx.spell.name} has no hold on ${ctx.nameOf(target)}.`);
      continue;
    }
    if (o.travel) await spellFxTravel(ctx, target, false, true);
    spellFxImpact(target, ctx.fx);
    const saved = ctx.save(target, o.ability, { tags: o.tags, dis: o.dis ? o.dis(target) : undefined, adv: o.adv ? o.adv(target) : undefined });
    await ctx.wait(0.25);
    let dealt = 0;
    if (o.dice) {
      if (!saved || o.half !== false) {
        let total;
        if (o.perTarget) total = await ctx.roll(o.dice, { type: o.type, flat: o.flat || 0 });
        else total = (shared ??= await ctx.roll(o.dice, { type: o.type, flat: o.flat || 0 }));
        const amount = saved ? Math.floor(total / 2) : total;
        dealt = await ctx.hurt(target, amount, o.type, { quiet: true });
        ctx.log(`${ctx.spell.name}: ${ctx.nameOf(target)} ${saved ? "saves, takes" : "fails, takes"} ${dealt} ${o.type}.`);
      } else ctx.log(`${ctx.nameOf(target)} avoids ${ctx.spell.name}.`);
    } else ctx.log(`${ctx.spell.name}: ${ctx.nameOf(target)} ${saved ? "resists" : "fails the save"}.`);
    if (!saved && ctx.alive(target) && o.onFail) await o.onFail(target, dealt);
    if (saved && ctx.alive(target) && o.onSave) await o.onSave(target, dealt);
    results.push({ target, saved, dealt });
  }
  if (ctx.inCombat) await settleDyingFoes();
  return results;
}

// One creature caught by a lingering area: a save and plain-rolled damage (no tray, it may be a foe's turn).
async function s69_zoneHit(ctx, ent, o) {
  if (!ent || !ctx.alive(ent) || !combatState || combatState.resolved) return true;
  if (o.only && !o.only(ent)) return true;
  const saved = o.ability ? ctx.save(ent, o.ability, { tags: o.tags, label: o.label }) : false;
  let amount = rollDicePlain(o.dice[0], o.dice[1]) + (o.flat || 0);
  if (saved) amount = o.half === false ? 0 : Math.floor(amount / 2);
  spellFxImpact(ent, { ...ctx.fx, impact: o.impact || ctx.fx.impact });
  if (amount > 0) {
    const dealt = await ctx.hurt(ent, amount, o.type);
    ctx.log(`${o.label || ctx.spell.name}: ${ctx.nameOf(ent)} ${saved ? "saves but takes" : "takes"} ${dealt} ${o.type}.`);
  } else ctx.log(`${o.label || ctx.spell.name}: ${ctx.nameOf(ent)} ${saved ? "avoids it" : "is unharmed"}.`);
  if (!saved && o.onFail && ctx.alive(ent)) await o.onFail(ent);
  return saved;
}

// A tiny zone pinned to one creature, used to run something at the start or end of its turns.
function s69_watch(ctx, target, handlers) {
  return ctx.zone({
    anchor: target, radius: 0, includeCenter: true, style: handlers.style || "glyph", name: handlers.name || ctx.spell.name,
    onStart: handlers.onStart ? async (ent, zone) => { if (ent === target) await handlers.onStart(zone); } : undefined,
    // removeZone also calls onEnd(zone) as a farewell; only a real turn end passes a second argument.
    onEnd: handlers.onEnd ? async (ent, zone) => { if (zone && ent === target) await handlers.onEnd(zone); } : undefined,
  });
}

// Something that happens at the start or end of each of your own turns while the spell lasts.
function s69_heroHook(ctx, handlers) {
  return s69_watch(ctx, player, { style: handlers.style || "silence", ...handlers });
}

// Takes a foe out of the fight for good (banished, imprisoned, turned to stone): it counts as beaten.
async function s69_removeFoe(ctx, target, text) {
  if (!target || target === player || !ctx.alive(target)) return;
  spellFxVanish(target);
  if (text) ctx.log(text);
  if (target.summon) {
    await dismissSummon(target, null);
    return;
  }
  target.hp = 0;
  await foeFalls(target);
}

// Drops a creature to 0 hit points outright.
async function s69_kill(ctx, target, text) {
  if (!target || !ctx.alive(target)) return;
  if (text) ctx.log(text);
  await ctx.hurt(target, target === player ? player.hp : target.hp, null);
}

// Walks a creature up beside another (or as close as it can get).
async function s69_stepToward(fighter, targetF, feet) {
  if (!fighter || !targetF || feet <= 0 || fighterGap(fighter, targetF) <= 1) return;
  const here = fighterTile(fighter);
  const goal = fighterTile(targetF);
  const reach = Math.floor(feet / GRID_FEET);
  const spot = freeTilesNear(goal, 8, 1).filter((t) => tileGap(t, goal) === 1 && tileGap(t, here) <= reach).sort((a, b) => tileGap(a, here) - tileGap(b, here))[0];
  if (spot) await placeEnt(fighter.ent, spot, { slide: true, time: 0.3 });
  else await pushCreature(fighter.ent, feet, goal, { pull: true });
}

// A dominated foe's own turn: it goes after the nearest of its former friends.
async function s69_thrallTurn(thrall) {
  const f = fighterOf(thrall);
  if (!f || !fighterAlive(f) || !combatState || combatState.resolved) return;
  if (!hasStatus(thrall, "dominate_monster") && !hasStatus(thrall, "magic_jar")) return;
  const others = aliveFoeFighters().filter((o) => o !== f && !hasStatus(o.ent, "dominate_monster") && !hasStatus(o.ent, "magic_jar"));
  if (!others.length) {
    appendCombatLog(`${thrall.kind} kneels, wholly yours, and yields the field.`);
    fxFloat("Yields", "#ff7ab8", thrall.x, thrall.y - 60, 15);
    thrall.hp = 0;
    await foeFalls(thrall);
    return;
  }
  const victim = others.sort((a, b) => fighterGap(f, a) - fighterGap(f, b))[0];
  const ranged = foeIsRanged(thrall);
  const inShot = ranged && fightersSee(f, victim) && fighterGap(f, victim) * GRID_FEET <= foeRange(thrall)[1];
  if (!inShot && fighterGap(f, victim) > 1) await s69_stepToward(f, victim, effectiveSpeed(thrall, f.speed || 30));
  if (!fighterAlive(f) || !fighterAlive(victim)) return;
  if (fighterGap(f, victim) <= 1 || (ranged && fighterGap(f, victim) * GRID_FEET <= foeRange(thrall)[1])) {
    appendCombatLog(`${thrall.kind} turns on ${victim.ent.kind}.`);
    await foeAttack(f, { target: victim });
    await settleDyingFoes();
  } else appendCombatLog(`${thrall.kind} can't reach its old allies.`);
}

// Puts a foe under your control (Dominate Monster, Magic Jar).
function s69_bindThrall(ctx, target, statusId, name) {
  ctx.addStatus(target, statusId, { name });
  s69_watch(ctx, target, { style: "pattern", onStart: () => s69_thrallTurn(target) });
}

// Three failed saves turn a creature to stone; three successes free it (Flesh to Stone, the indigo ray).
function s69_petrifyTrack(ctx, target, statusId) {
  const tally = { fail: 0, pass: 0 };
  const status = ctx.addStatus(target, statusId);
  if (!status) return;
  s69_watch(ctx, target, {
    style: "stone",
    onEnd: async (zone) => {
      if (!ctx.alive(target)) return;
      const saved = ctx.save(target, "con", { label: `${status.name}: resist` });
      if (saved) tally.pass += 1;
      else tally.fail += 1;
      fxFloat(`${tally.fail} ✕ / ${tally.pass} ✓`, "#d8d2c0", target.x, target.y - 70, 13);
      if (tally.fail >= 3) {
        removeZone(zone);
        spellFxImpact(target, { color: "#9a9a90", glow: "#ffffff", impact: "stone" });
        await s69_removeFoe(ctx, target, `${ctx.nameOf(target)} hardens into a lifeless statue.`);
      } else if (tally.pass >= 3) {
        removeZone(zone);
        removeStatus(target, status);
        ctx.log(`${ctx.nameOf(target)} shakes the stone from its limbs.`);
      }
    },
  });
}

// Settlements on the map, nearest first, for travel spells.
function s69_places(limit = 8, maxPixels = Infinity) {
  if (typeof getWorldNet !== "function") return [];
  return getWorldNet().list
    .map((s) => ({ s, d: Math.hypot(s.x - player.x, s.y - player.y) }))
    .filter((e) => e.d > (e.s.radius + 4) * TILE && e.d <= maxPixels)
    .sort((a, b) => a.d - b.d)
    .slice(0, limit);
}

function s69_miles(pixels) {
  return (pixels / TILE) * GRID_FEET / 5280;
}

function s69_placeLabel(e) {
  const dir = typeof compassBetween === "function" ? compassBetween(player.x, player.y, e.s.x, e.s.y).name : "";
  const rank = typeof RANK_LABELS !== "undefined" ? RANK_LABELS[e.s.rank] || e.s.rank : e.s.rank;
  return `${e.s.name} (${rank}, ${s69_miles(e.d).toFixed(1)} mi ${dir})`;
}

async function s69_pickPlace(title, text, list) {
  if (!list.length) return null;
  const value = await s69_menu(title, text, list.map((e, i) => ({ value: `p${i}`, label: s69_placeLabel(e) })));
  if (!value) return null;
  return list[Number(String(value).slice(1))] || null;
}

// Moves the hero across the world map (leaving a dungeon or inn first).
function s69_travel(x, y, label) {
  if (combatState && !combatState.resolved) return false;
  if (gameMode === "dungeon" && typeof leaveDungeon === "function") leaveDungeon();
  else if (gameMode === "tavern" && typeof leaveTavern === "function") leaveTavern();
  if (typeof fxIris === "function") fxIris();
  placePlayerAt(x, y);
  snapCamera();
  currentChunkId = "";
  preloadChunks();
  checkArea();
  updateHud();
  if (label) logEvent("Travel", label);
  if (typeof saveGame === "function") saveGame();
  return true;
}

function s69_travelToPlace(e, label) {
  const gate = e.s.gates?.south || { x: e.s.x, y: e.s.y };
  return s69_travel(gate.x, gate.y, label || `You arrive at ${e.s.name}.`);
}

// Leaves a fight the way a successful escape does, then runs `after` once the field is gone.
function s69_escapeFight(line, after) {
  const c = combatState;
  if (!c || c.resolved) {
    after?.();
    return;
  }
  c.resolved = true;
  c.busy = true;
  for (const foe of aliveFoes()) {
    foe.inCombat = false;
    foe.wander = gameMode === "world" && !foe.camp;
  }
  logEvent("Combat", line);
  showTitleCard("Escaped", line, "escape");
  combatSound("turn");
  c.endTurn?.();
  setTimeout(() => {
    hideTitleCard();
    finishCombat(c);
    after?.();
  }, 1300 * combatPace());
}

// A status on the hero that survives the end of a fight and lasts as long as its lasting entry.
function s69_lastingStatus(ctx, id, options = {}) {
  const status = addStatus(player, id, { source: player, castId: ctx.castId, color: ctx.fx.color, quiet: !ctx.inCombat, ...options });
  if (status) status.lasting = true;
  return status;
}

function s69_refreshMaxHp() {
  if (!player.record) return;
  player.maxHp = maxHitPointsFor(player.record, player.level, player.stats);
  player.hp = Math.min(player.hp, player.maxHp);
  updateHud();
}

function s69_say(ctx, text) {
  ctx.log(text);
  ctx.note(text);
  fxParticles(player.x, player.y - 24, ctx.fx, 12, 18, 40);
}

const S69_ILLS = ["blinded", "deafened", "poisoned", "charmed", "frightened", "paralyzed", "stunned", "petrified"];

function s69_cure(ent, ids) {
  for (const id of ids) if (hasStatus(ent, id)) removeStatus(ent, id);
}

// Aims a spell without the targeting panel (Wish, Contingency): at the current foe, or at yourself.
function s69_autoChoice(spell) {
  if (!combatState || combatState.resolved) return { targets: [player] };
  const foes = aliveFoeFighters().map((f) => f.ent).sort((a, b) => entGapFeet(player, a) - entGapFeet(player, b));
  const enemy = combatState.enemy && combatState.enemy.hp > 0 && !combatState.enemy.defeated ? combatState.enemy : foes[0];
  const heroTile = entTile(player);
  switch (spell.target) {
    case "self":
      return { targets: [player] };
    case "none":
      return { targets: [] };
    case "creature":
      return { targets: [spell.affects === "ally" || spell.affects === "self" || spell.affects === "any" && !enemy ? player : enemy].filter(Boolean) };
    case "creatures": {
      const pool = spell.affects === "ally" ? [player, ...allyFighters().map((f) => f.ent)] : foes;
      return { targets: pool.slice(0, spell.count || 1) };
    }
    case "aura": {
      const tiles = spellAreaTiles(spell, heroTile);
      return { tiles, targets: areaTargets(spell, tiles) };
    }
    case "tile": {
      const spot = enemy ? freeTilesNear(entTile(enemy), 1)[0] : freeTilesNear(heroTile, 2)[1];
      return { tiles: [], point: spot || heroTile, targets: [] };
    }
    default: {
      const at = enemy ? entTile(enemy) : heroTile;
      const tiles = spellAreaTiles(spell, at);
      return { tiles, point: at, targets: areaTargets(spell, tiles) };
    }
  }
}

// Contingency: the stored spell fires when a blow leaves you at half your hit points or less.
async function s69_fireContingency() {
  if (!combatState || combatState.resolved || player.hp <= 0 || player.hp > player.maxHp / 2) return;
  const entry = (player.activeSpells || []).find((e) => e.id === "contingency");
  const stored = entry?.data && SPELLS[entry.data.spellId];
  if (!stored) return;
  endCast(entry.castId, null);
  appendCombatLog(`Contingency: ${stored.name} springs to life!`);
  fxGlyph(player.x, player.y - 70, "⟳", { color: "#ffd36b", glow: "#ffffff" }, { size: 28 });
  await performSpell({ spell: stored, ability: entry.data.ability || spellAbility() || "int" }, entry.data.level, {}, s69_autoChoice(stored));
}

if (typeof afterHeroDamaged === "function") {
  const s69_baseAfterHeroDamaged = afterHeroDamaged;
  afterHeroDamaged = async function (damage, sourceFighter, info = {}) {
    await s69_baseAfterHeroDamaged(damage, sourceFighter, info);
    try {
      await s69_fireContingency();
    } catch (error) {
      console.error("Contingency failed", error);
    }
  };
}

// Beast and monster forms for Animal Shapes, Shapechange and True Polymorph.
const S69_BEASTS = {
  bear: { name: "Brown Bear", hp: 34, ac: 11, hit: [1, 8], type: "slashing", speed: 10 },
  tiger: { name: "Saber-Toothed Tiger", hp: 52, ac: 12, hit: [1, 10], type: "slashing", speed: 10 },
  scorpion: { name: "Giant Scorpion", hp: 52, ac: 15, hit: [2, 6], type: "poison", speed: 10 },
};
const S69_MONSTERS = {
  dragon: { name: "Young Red Dragon", hp: 178, ac: 18, hit: [2, 10], type: "fire", speed: 10, resist: ["fire"] },
  giant: { name: "Stone Giant", hp: 126, ac: 17, hit: [3, 8], type: "bludgeoning", speed: 10 },
  elemental: { name: "Earth Elemental", hp: 126, ac: 17, hit: [2, 8], type: "bludgeoning", speed: 0, resist: ["bludgeoning", "piercing", "slashing"] },
  treant: { name: "Treant", hp: 138, ac: 16, hit: [3, 6], type: "bludgeoning", speed: 0, resist: ["bludgeoning", "piercing"] },
};

async function s69_takeForm(ctx, forms, statusId, minutes) {
  const keys = Object.keys(forms);
  const key = await s69_menu(ctx.spell.name, "Choose the form you take.", keys.map((k) => ({ value: k, label: `${forms[k].name} (${forms[k].hp} HP, AC ${forms[k].ac})` }))) || keys[0];
  const form = forms[key];
  ctx.lasting({ minutes, name: `${ctx.spell.name}: ${form.name}`, mods: { speedBonus: form.speed, darkvision: true, resist: form.resist || [] } });
  if (ctx.inCombat) {
    s69_lastingStatus(ctx, statusId, { name: form.name, text: `In the form of a ${form.name}: AC ${form.ac}, its natural weapons add ${form.hit[0]}d${form.hit[1]} ${form.type}.`, mods: { acMin: form.ac, speedBonus: form.speed, resist: form.resist || [], weaponHit: { dice: form.hit, type: form.type, kinds: ["weapon"] } } });
    ctx.tempHp(player, form.hp);
    const record = ctx.record();
    if (record) record.keepAfterFight = true;
  }
  fxPuffs(player.x, player.y - 16, ctx.fx.color, 10, 14, 18);
  s69_say(ctx, `You become a ${form.name}${ctx.inCombat ? `, with ${form.hp} hit points of its own to spend` : ""}.`);
}

// Delayed Blast Fireball goes off.
async function s69_dbfBoom(ctx, record) {
  if (!combatState || combatState.resolved || !ctx.point) return;
  const grown = Math.max(0, (combatState.round || 1) - (ctx.shared.round || combatState.round || 1));
  const dice = 12 + ctx.upcast + grown;
  const tiles = sphereTiles(ctx.point, 20).filter((t) => !combatTerrain(t.tx, t.ty).blocked);
  fxExplosion(ctx.point.tx * TILE + TILE / 2, ctx.point.ty * TILE + TILE / 2, TILE * 4.2, ctx.fx, { shake: 14 });
  fxTiles(tiles, ctx.fx, { style: "fireball" });
  fxFlash("#ffd08a", 0.35);
  appendCombatLog(`The bead bursts: ${dice}d6 fire!`);
  const total = rollDicePlain(dice, 6);
  for (const ent of creaturesOnTiles(tiles)) {
    if (!ctx.alive(ent)) continue;
    const saved = ctx.save(ent, "dex");
    const dealt = await ctx.hurt(ent, saved ? Math.floor(total / 2) : total, "fire", { quiet: true });
    appendCombatLog(`Delayed Blast Fireball: ${ctx.nameOf(ent)} ${saved ? "saves, takes" : "takes"} ${dealt} fire.`);
  }
  await settleDyingFoes();
  if (record) record.boomed = true;
}

// Reverse Gravity ends: everything up there comes down.
async function s69_fallDown(ctx) {
  if (!combatState || combatState.resolved) return;
  const dice = gameMode === "dungeon" ? 2 : 10;
  for (const ent of ctx.shared.floating || []) {
    if (!ctx.alive(ent)) continue;
    const amount = rollDicePlain(dice, 6);
    const dealt = await hurtCreature(ent, amount, "bludgeoning", { label: "Fall", quiet: true });
    if (ent !== player) addStatus(ent, "prone", { source: player });
    appendCombatLog(`${entName(ent)} crashes back down for ${dealt} bludgeoning.`);
  }
  await settleDyingFoes();
}

const S69_DAMAGE_TYPES = ["acid", "cold", "fire", "force", "lightning", "necrotic", "poison", "psychic", "radiant", "thunder"];

// ---------------------------------------------------------------- Spells

const S69_SPELLS = [
  // ============================================================ 6th level
  {
    id: "arcane_gate", name: "Arcane Gate", level: 6, school: "conjuration", classes: ["sorcerer", "warlock", "wizard"],
    range: 500, target: "tile", conc: true, duration: 100, minutes: 10,
    text: "Two linked portals open, one at your feet and one at a spot you can see within 500 ft. Stepping into either brings you out of the other. Up to 10 minutes.",
    short: "Linked portals across the field.",
    fx: { color: "#7cc8ff", glow: "#e0f4ff", cast: "spiral", impact: "glyph", glyph: "◎", zone: "glyph", particle: "rune" },
    run: async (ctx) => {
      const here = ctx.tileOf(player);
      const there = ctx.point;
      if (!there) return;
      ctx.zone({ tiles: [here], style: "glyph", name: "Arcane Gate" });
      ctx.zone({ tiles: [there], style: "glyph", name: "Arcane Gate" });
      ctx.shared.gates = [here, there];
      fxCircle(here.tx * TILE + TILE / 2, here.ty * TILE + TILE / 2 + 8, 24, ctx.fx, { runes: 6, life: 1.2 });
      fxCircle(there.tx * TILE + TILE / 2, there.ty * TILE + TILE / 2 + 8, 24, ctx.fx, { runes: 6, life: 1.2 });
      ctx.log("Two rings of blue fire open, joined by a thread of light. Stand in one to step out of the other.");
    },
    outside: async (ctx) => s69_say(ctx, "Twin portals open and you step across the gap between them, sparing yourself the long way round."),
    sustain: {
      cost: "free", label: "Step through the gate", icon: "◎", text: "Standing in a portal, step out of the other one (5 ft of movement).",
      blocked: (ctx) => {
        const gates = ctx.shared.gates;
        if (!gates) return "No gates.";
        const t = entTile(player);
        if (!gates.some((g) => g.tx === t.tx && g.ty === t.ty)) return "Stand in one of the portals first.";
        return combatState.eco.move < 5 ? "No movement left." : "";
      },
      run: async (ctx) => {
        const gates = ctx.shared.gates || [];
        const t = entTile(player);
        const other = gates.find((g) => g.tx !== t.tx || g.ty !== t.ty);
        if (!other) return;
        const spot = tileFree(other) ? other : freeTilesNear(other, 1)[0];
        if (!spot) {
          ctx.log("Something blocks the far portal.");
          return;
        }
        combatState.eco.move = Math.max(0, combatState.eco.move - 5);
        await ctx.teleport(player, spot);
        ctx.log("You step through the Arcane Gate.");
      },
    },
  },
  {
    id: "blade_barrier", name: "Blade Barrier", level: 6, school: "evocation", classes: ["cleric"],
    range: 90, target: "wall", area: { length: 100 }, conc: true, duration: 100, minutes: 10, combatOnly: true,
    text: "A wall of whirling, razor-sharp blades up to 100 ft long rises from the ground. It is hard to cross, and a creature that enters it or starts its turn there makes a Dexterity save, taking 6d10 slashing or half on a success. Up to 10 minutes.",
    short: "Wall of blades: DEX save, 6d10 slashing.",
    fx: { color: "#d8d8e8", glow: "#ffffff", cast: "pray", area: "spikes", zone: "spikes", impact: "burst", particle: "spark" },
    run: async (ctx) => {
      ctx.zone({
        tiles: ctx.tiles, difficult: true, style: "spikes",
        onEnter: (ent) => s69_zoneHit(ctx, ent, { ability: "dex", dice: [6, 10], type: "slashing", label: "Blade Barrier" }),
      });
      ctx.log("A whirling wall of blades screams into being.");
    },
  },
  {
    id: "chain_lightning", name: "Chain Lightning", level: 6, school: "evocation", classes: ["sorcerer", "wizard"],
    range: 150, target: "creatures", count: 4, upcast: { targets: 1 },
    text: "A bolt strikes one creature and leaps to up to three others within 30 ft of it. Each makes a Dexterity save, taking 10d8 lightning or half on a success. One more leap for each slot level above 6th.",
    short: "4 targets: DEX save, 10d8 lightning.",
    fx: { color: "#9ad8ff", glow: "#ffffff", cast: "storm", travel: "lightning", impact: "lightning", particle: "spark" },
    run: async (ctx) => {
      const [first, ...rest] = ctx.targets.filter((t) => ctx.alive(t));
      if (!first) return;
      const struck = [first];
      for (const t of rest) {
        if (ctx.gap(first, t) <= 30) struck.push(t);
        else ctx.log(`${ctx.nameOf(t)} is too far from ${ctx.nameOf(first)} for the lightning to leap.`);
      }
      await spellFxTravel(ctx, first, false, true);
      for (const t of struck.slice(1)) fxLightning(first.x, first.y - 20, t.x, t.y - 20, ctx.fx, { forks: 2 });
      await s69_saveEach(ctx, struck, { ability: "dex", dice: [10, 8], type: "lightning" });
    },
  },
  {
    id: "circle_of_death", name: "Circle of Death", level: 6, school: "necromancy", classes: ["sorcerer", "warlock", "wizard"],
    range: 150, target: "point", area: { radius: 60 }, upcast: { dice: 2 },
    text: "A sphere of negative energy 60 ft across ripples out from a point. Each creature in it makes a Constitution save, taking 8d6 necrotic or half on a success. +2d6 per slot level above 6th.",
    short: "60-ft sphere: CON save, 8d6 necrotic.",
    fx: { color: "#5a8a4a", glow: "#c8ffb0", cast: "dark", area: "darkness", impact: "necrotic", particle: "skull" },
    save: { ability: "con", dice: [8, 6], type: "necrotic", half: true },
  },
  {
    id: "conjure_fey", name: "Conjure Fey", level: 6, school: "conjuration", classes: ["druid", "warlock"],
    range: 90, target: "tile", conc: true, duration: 600, minutes: 60, combatOnly: true,
    text: "You call a fey creature of challenge 6 or lower to fight at your side for up to an hour. A stronger one answers for each slot level above 6th.",
    short: "Summon a powerful fey ally.",
    fx: { color: "#b7f08a", glow: "#ffffff", cast: "nature", impact: "charm", particle: "leaf" },
    run: async (ctx) => {
      const up = ctx.upcast;
      await ctx.summon({ name: "Fey Champion", hp: 66 + up * 12, ac: 15, attackBonus: 7 + Math.floor(up / 2), damage: [2, 8, 4 + up], type: "slashing", speed: 40, look: "fey", creature: "fey", saves: { str: 2, dex: 4, con: 3, int: 1, wis: 3, cha: 4 }, condImmune: ["charmed"] }, ctx.point);
      ctx.log("A fey champion steps out of a ring of mushrooms, blade drawn for you.");
    },
  },
  {
    id: "contingency", name: "Contingency", level: 6, school: "evocation", classes: ["wizard"],
    range: "self", target: "self", minutes: 14400, noCombat: true,
    text: "You bind a spell of 5th level or lower that targets you to a trigger. Here: it bursts into effect the moment a blow leaves you at half your hit points or less. It lasts 10 days; the stored spell's slot is spent now.",
    short: "Store a self spell that fires when you're badly hurt.",
    fx: { color: "#ffd36b", glow: "#ffffff", cast: "rune", impact: "glyph", glyph: "⟳", particle: "rune" },
    outside: async (ctx) => {
      const options = castableSpells().filter((e) => e.spell.level >= 1 && e.spell.level <= 5 && e.spell.target === "self" && e.spell.cast !== "reaction" && e.spell.id !== "contingency" && castLevelsFor(e).length);
      if (!options.length) {
        s69_say(ctx, "You have no spell of 5th level or lower that targets you, with a slot to spare, to bind to the trigger.");
        return;
      }
      const pick = await s69_menu("Contingency", "Which spell waits for the moment you are badly hurt?", options.slice(0, 8).map((e, i) => ({ value: `c${i}`, label: `${e.spell.name} (${SPELL_LEVEL_NAMES[e.spell.level]})` })));
      const entry = pick ? options[Number(String(pick).slice(1))] : null;
      if (!entry) {
        s69_say(ctx, "You let the contingency fade unformed.");
        return;
      }
      const level = castLevelsFor(entry)[0];
      spendSpellResource(entry, level);
      ctx.lasting({ minutes: 14400, name: `Contingency: ${entry.spell.name}`, data: { spellId: entry.spell.id, level, ability: entry.ability } });
      s69_say(ctx, `${entry.spell.name} is bound to you, waiting for the blow that leaves you at half your hit points.`);
    },
  },
  {
    id: "create_undead", name: "Create Undead", level: 6, school: "necromancy", classes: ["cleric", "warlock", "wizard"],
    range: 10, target: "none", combatOnly: true,
    text: "You raise three ghouls under your command (four at 7th level, five at 8th, six at 9th). Their claws can paralyze. Here they serve until the fight ends.",
    short: "Raise ghouls to fight for you.",
    fx: { color: "#b8c4a0", glow: "#d8ff9a", cast: "dark", impact: "necrotic", particle: "skull" },
    run: async (ctx) => {
      const count = 3 + ctx.upcast;
      const spots = freeTilesNear(ctx.tileOf(player), count + 1).slice(1);
      const paralyze = async (target) => {
        if (creatureType(target) === "undead" || !target || target.hp <= 0) return;
        const saved = foeSavingThrow(target, "con", 10, "Ghoul claws").saved;
        if (!saved) addStatus(target, "paralyzed", { source: player, rounds: 10, save: { ability: "con", dc: 10, when: "end" } });
      };
      for (let i = 0; i < count && i < spots.length; i += 1) {
        await ctx.summon({ name: "Ghoul", hp: 22, ac: 12, attackBonus: 4, damage: [2, 6, 2], type: "slashing", speed: 30, look: "undead", creature: "undead", immune: ["poison"], condImmune: ["charmed", "poisoned"], onHit: paralyze }, spots[i]);
      }
      ctx.log(`${count} ghouls claw their way up, hungry and obedient.`);
    },
  },
  {
    id: "disintegrate", name: "Disintegrate", level: 6, school: "transmutation", classes: ["sorcerer", "wizard"],
    range: 60, target: "creature", upcast: { dice: 3 },
    text: "A thin green ray: the target makes a Dexterity save or takes 10d6+40 force. A creature brought to 0 hit points is reduced to fine grey dust. +3d6 per slot level above 6th.",
    short: "DEX save or 10d6+40 force.",
    fx: { color: "#7aff6a", glow: "#e8ffe0", cast: "rune", travel: "ray", impact: "force", particle: "spark" },
    run: async (ctx) => {
      await s69_saveEach(ctx, ctx.targets, {
        ability: "dex", dice: [10 + 3 * ctx.upcast, 6], flat: 40, type: "force", half: false, travel: true,
        onFail: async () => {},
      });
      for (const t of ctx.targets) if (t !== player && t.hp <= 0) {
        fxPuffs(t.x, t.y - 12, "#9a9a8a", 14, 14, 18);
        ctx.log(`${ctx.nameOf(t)} crumbles into grey dust.`);
      }
    },
  },
  {
    id: "drawmijs_instant_summons", name: "Drawmij's Instant Summons", level: 6, school: "conjuration", classes: ["wizard"],
    range: "touch", target: "none", ritual: true, noCombat: true,
    text: "You mark an object of up to 10 lb with an invisible sigil tied to a sapphire. Crushing the sapphire later calls the object to your hand from anywhere on the plane.",
    short: "Mark an item so you can call it back.",
    fx: { color: "#4a6ad8", glow: "#c8d8ff", cast: "rune", impact: "glyph", glyph: "◆", particle: "rune" },
    outside: async (ctx) => {
      const weapon = typeof getEquippedItem === "function" ? getEquippedItem("weapon") : null;
      s69_say(ctx, `A faint sigil sinks into ${weapon ? `your ${weapon.name || "weapon"}` : "your pack"}; the sapphire in your pocket now answers to it. Wherever it goes, you can call it home.`);
    },
  },
  {
    id: "eyebite", name: "Eyebite", level: 6, school: "necromancy", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 60, target: "creature", conc: true, duration: 10, combatOnly: true,
    text: "Your eyes become inky voids. Each turn for up to a minute you can fix them on one creature: Wisdom save or it falls asleep (until hurt), panics and flees from you, or sickens (disadvantage on attacks and checks, a save at the end of each of its turns).",
    short: "Gaze each turn: sleep, panic or sickness.",
    fx: { color: "#3a1a4a", glow: "#d68cff", cast: "dark", impact: "shadow", glyph: "◉", particle: "skull" },
    run: async (ctx) => s69_eyebite(ctx, ctx.targets[0]),
    sustain: { cost: "action", label: "Eyebite gaze", icon: "◉", target: "creature", range: 60, affects: "foe", text: "Fix your dark gaze on another creature.", run: async (ctx, choice) => s69_eyebite(ctx, choice.targets?.[0]) },
  },
  {
    id: "find_the_path", name: "Find the Path", level: 6, school: "divination", classes: ["bard", "cleric", "druid"],
    range: "self", target: "self", conc: true, minutes: 1440, noCombat: true,
    text: "Name a place you know on this plane and you sense the shortest, most direct way there for a day, along with an easy feel for the wilds along the route.",
    short: "Know the way to a place for a day.",
    fx: { color: "#e0c070", glow: "#fff7dc", cast: "pray", impact: "glyph", glyph: "➶", particle: "star" },
    outside: async (ctx) => {
      const place = await s69_pickPlace("Find the Path", "Where do you want to go?", s69_places(8));
      ctx.lasting({ minutes: 1440, mods: { skillAdv: ["survival"] } });
      if (!place) {
        s69_say(ctx, "The way to anywhere you name feels close and plain: advantage on Survival for a day.");
        return;
      }
      const dir = typeof compassBetween === "function" ? compassBetween(player.x, player.y, place.s.x, place.s.y) : { name: "", arrow: "" };
      s69_say(ctx, `${dir.arrow} ${place.s.name} lies ${s69_miles(place.d).toFixed(1)} miles ${dir.name}. You know every turn of the way (advantage on Survival for a day).`);
    },
  },
  {
    id: "flesh_to_stone", name: "Flesh to Stone", level: 6, school: "transmutation", classes: ["warlock", "wizard"],
    range: 60, target: "creature", conc: true, duration: 10, combatOnly: true,
    text: "A creature's flesh begins to harden: Constitution save or it is restrained. At the end of each of its turns it saves again: three failures and it turns to stone, three successes and it breaks free.",
    short: "CON save or restrained, then stone.",
    fx: { color: "#a8a094", glow: "#efe6cf", cast: "rune", travel: "ray", impact: "stone", particle: "spark" },
    run: async (ctx) => {
      await s69_saveEach(ctx, ctx.targets, {
        ability: "con", travel: true, only: (t) => ctx.type(t) !== "construct",
        onFail: async (t) => {
          s69_petrifyTrack(ctx, t, "flesh_to_stone");
          ctx.log(`${ctx.nameOf(t)}'s skin greys and stiffens.`);
        },
      });
    },
  },
  {
    id: "forbiddance", name: "Forbiddance", level: 6, school: "abjuration", classes: ["cleric"],
    range: "touch", target: "none", ritual: true, minutes: 1440,
    text: "You ward a wide area against magical travel and against one or more kinds of creature (celestials, elementals, fey, fiends or undead). Such a creature that enters the ward or starts its turn there takes 5d10 radiant or necrotic damage.",
    short: "Ward the area: 5d10 to a chosen kind.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", impact: "radiant", zone: "holy", particle: "star" },
    run: async (ctx) => {
      const kinds = ["undead", "fiend", "fey", "elemental", "celestial"];
      const present = [...new Set(ctx.foes().map((f) => ctx.type(f)))].filter((k) => kinds.includes(k));
      const order = [...present, ...kinds.filter((k) => !present.includes(k))];
      const kind = await s69_menu("Forbiddance", "Which kind of creature does the ward burn?", order.map((k) => ({ value: k, label: k[0].toUpperCase() + k.slice(1) }))) || order[0];
      const damage = await s69_menu("Forbiddance", "Radiant or necrotic?", [{ value: "radiant", label: "Radiant" }, { value: "necrotic", label: "Necrotic" }]) || "radiant";
      const b = combatState.bounds;
      const tiles = [];
      for (let ty = b.y0; ty <= b.y1; ty += 1) for (let tx = b.x0; tx <= b.x1; tx += 1) tiles.push({ tx, ty });
      ctx.zone({ tiles, style: "silence", name: "Forbiddance", onEnter: (ent) => s69_zoneHit(ctx, ent, { dice: [5, 10], type: damage, only: (e) => ctx.type(e) === kind, label: "Forbiddance" }) });
      ctx.log(`Holy wards sink into the ground: ${kind} here will burn.`);
    },
    outside: async (ctx) => {
      ctx.lasting({ minutes: 1440 });
      s69_say(ctx, "You consecrate the ground around you. For a day, no creature can teleport in, and things that should not be here burn.");
    },
  },
  {
    id: "globe_of_invulnerability", name: "Globe of Invulnerability", level: 6, school: "abjuration", classes: ["sorcerer", "wizard"],
    range: "self", target: "self", conc: true, duration: 10, combatOnly: true,
    text: "A shimmering barrier 10 ft around you stops any spell of 5th level or lower cast from outside it from affecting anything within. One more spell level is barred for each slot level above 6th.",
    short: "Barrier against spells of 5th level or lower.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "rune", impact: "shield", zone: "force", particle: "spark" },
    run: async (ctx) => {
      ctx.zone({ anchor: player, radius: 10, includeCenter: true, style: "radiant", name: "Globe of Invulnerability" });
      ctx.addStatus(player, "globe_of_invulnerability", { text: `Spells of ${SPELL_LEVEL_NAMES[5 + ctx.upcast]} level or lower from outside can't reach you.` });
      for (const ally of ctx.creaturesNear(player, 10, "allies")) ctx.addStatus(ally, "globe_of_invulnerability");
      spellFxImpact(player, ctx.fx);
      ctx.log("A faint globe of light closes around you.");
    },
  },
  {
    id: "guards_and_wards", name: "Guards and Wards", level: 6, school: "abjuration", classes: ["bard", "wizard"],
    range: "touch", target: "none", minutes: 1440, noCombat: true,
    text: "You fill a stronghold with wards for a day: fog in the halls, webbed stairs, arcane locks, doors hidden by illusion, and passages that turn intruders around.",
    short: "Ward a building for a day.",
    fx: { color: "#9ac0f0", glow: "#ffffff", cast: "rune", impact: "glyph", glyph: "⛨", particle: "rune" },
    outside: async (ctx) => {
      ctx.lasting({ minutes: 1440 });
      s69_say(ctx, gameMode === "tavern" ? "Fog curls in the corridors and the doors lock themselves: no one troubles your rest here tonight." : "You lay wards on the shelter around you: fog, locks and false doors to keep it safe for a day.");
    },
  },
  {
    id: "harm", name: "Harm", level: 6, school: "necromancy", classes: ["cleric"],
    range: 60, target: "creature",
    text: "A virulent disease floods a creature: Constitution save, taking 14d6 necrotic or half on a success. Its hit point maximum drops by the necrotic damage it takes. This can't drop it below 1 hit point.",
    short: "CON save, 14d6 necrotic; lowers max HP.",
    fx: { color: "#6a8a3a", glow: "#d8ff9a", cast: "pray", impact: "poison", glyph: "☣", particle: "bubble" },
    run: async (ctx) => {
      for (const target of ctx.targets) {
        if (!ctx.alive(target)) continue;
        spellFxImpact(target, ctx.fx);
        const saved = ctx.save(target, "con");
        await ctx.wait(0.3);
        const total = await ctx.roll([14, 6], { type: "necrotic" });
        const raw = saved ? Math.floor(total / 2) : total;
        const adjusted = adjustDamage(target, raw, "necrotic").amount;
        const hp = target === player ? player.hp : target.hp;
        const capped = Math.max(0, Math.min(adjusted, hp - 1));
        const dealt = capped > 0 ? await ctx.hurt(target, capped, null) : 0;
        if (target !== player) target.maxHp = Math.max(target.hp, target.maxHp - dealt);
        ctx.log(`Harm: ${ctx.nameOf(target)} ${saved ? "saves, but" : "fails, and"} takes ${dealt} necrotic; its maximum hit points wither to match.`);
      }
    },
  },
  {
    id: "heal", name: "Heal", level: 6, school: "evocation", classes: ["cleric", "druid"],
    range: 60, target: "creature", affects: "ally",
    text: "A surge of positive energy restores 70 hit points to a creature you can see and ends blindness, deafness and disease. No effect on constructs or undead. +10 hit points per slot level above 6th.",
    short: "Restore 70 HP, cure blindness and disease.",
    fx: { color: "#9fe08a", glow: "#ffffff", cast: "pray", impact: "heal", particle: "star" },
    heal: { flat: 70, perLevel: 10 },
    effect: async (ctx, target) => s69_cure(target || player, ["blinded", "deafened", "poisoned"]),
  },
  {
    id: "heroes_feast", name: "Heroes' Feast", level: 6, school: "conjuration", classes: ["cleric", "druid"],
    range: 30, target: "self", minutes: 1440, noCombat: true,
    text: "A magnificent feast appears. Eating it cures disease and poison, and for a day you are immune to poison and to being frightened, have advantage on Wisdom saves, and gain 2d10 to your hit point maximum and current hit points.",
    short: "A day of immunity to poison and fear, +2d10 max HP.",
    fx: { color: "#e0b457", glow: "#fff2c0", cast: "pray", impact: "heal", particle: "leaf" },
    outside: async (ctx) => {
      const gain = ctx.dice(2, 10);
      ctx.lasting({ minutes: 1440, mods: { maxHp: gain, saveAdv: ["wis"], condImmune: ["frightened", "poisoned"], resist: ["poison"] }, data: { gain } });
      s69_lastingStatus(ctx, "heroes_feast");
      s69_cure(player, ["poisoned"]);
      s69_refreshMaxHp();
      player.hp = Math.min(player.maxHp, player.hp + gain);
      updateHud();
      s69_say(ctx, `A long table groans with food. You rise from it braver and hardier: +${gain} maximum hit points, immune to poison and fear for a day.`);
    },
    onLastingEnd: () => s69_refreshMaxHp(),
  },
  {
    id: "magic_jar", name: "Magic Jar", level: 6, school: "necromancy", classes: ["wizard"],
    range: 100, target: "creature", combatOnly: true,
    only: (ent) => creatureType(ent) === "humanoid", onlyText: "Magic Jar can only possess a humanoid.",
    text: "Your soul leaves your body for a gem-jar and leaps into a humanoid within 100 ft: Charisma save or you take it over. Your body stands empty and helpless while you ride the host against its allies; if the host dies, you snap back.",
    short: "CHA save or possess a humanoid.",
    fx: { color: "#7fd27a", glow: "#e8ffd8", cast: "dark", travel: "skull", impact: "necrotic", particle: "skull" },
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      await spellFxTravel(ctx, target, false, true);
      spellFxImpact(target, ctx.fx);
      if (ctx.save(target, "cha", { tags: ["charm"] })) {
        ctx.log(`${ctx.nameOf(target)}'s will throws your soul back into the jar, and you return to your body.`);
        return;
      }
      s69_bindThrall(ctx, target, "magic_jar", "Possessed");
      ctx.addStatus(player, "magic_jar");
      s69_heroHook(ctx, {
        onStart: async () => {
          if (!ctx.alive(target) || !hasStatus(target, "magic_jar")) ctx.endCast("Your soul rushes back into your body.");
        },
      });
      ctx.log(`You pour yourself into ${ctx.nameOf(target)}. Your own body stands slack.`);
    },
  },
  {
    id: "mass_suggestion", name: "Mass Suggestion", level: 6, school: "enchantment", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 60, target: "creatures", count: 12,
    text: "You suggest a reasonable course of action to up to twelve creatures. Each makes a Wisdom save or follows it for up to 24 hours. In a fight, the ones that fail lower their weapons and stand aside, until you or your allies harm them.",
    short: "Up to 12: WIS save or stop fighting.",
    fx: { color: "#ff9ad5", glow: "#ffe0f0", cast: "song", impact: "charm", particle: "heart" },
    run: async (ctx) => {
      await s69_saveEach(ctx, ctx.targets, {
        ability: "wis", tags: ["charm"],
        onFail: async (t) => ctx.addStatus(t, "mass_suggestion", { castId: null, data: { endsOnDamage: true } }),
      });
    },
    outside: async (ctx) => {
      ctx.lasting({ minutes: 1440, mods: { skillAdv: ["persuasion"] } });
      s69_say(ctx, "Your reasonable words settle into the minds of everyone listening: advantage on Persuasion for a day.");
    },
  },
  {
    id: "move_earth", name: "Move Earth", level: 6, school: "transmutation", classes: ["druid", "sorcerer", "wizard"],
    range: 120, target: "none", conc: true, minutes: 120, noCombat: true,
    text: "For up to 2 hours you reshape dirt, sand or clay in a 40-ft square every 10 minutes: raise banks, dig trenches, level hills. Stone and buildings are beyond it.",
    short: "Slowly reshape the land.",
    fx: { color: "#a8743c", glow: "#efe6cf", cast: "nature", impact: "stone", particle: "leaf" },
    outside: async (ctx) => {
      fxShake(4);
      fxCracks(player.x, player.y + 20, 60, { color: "#3a2c1a", glow: "#c9b98c" }, { count: 7 });
      ctx.lasting({ minutes: 120 });
      s69_say(ctx, "The ground ripples at your gesture: banks rise, ditches open and the path ahead flattens.");
    },
  },
  {
    id: "otilukes_freezing_sphere", name: "Otiluke's Freezing Sphere", level: 6, school: "evocation", classes: ["wizard"],
    range: 300, target: "point", area: { radius: 60 }, upcast: { dice: 1 },
    text: "A frigid globe streaks to a point and bursts in a 60-ft sphere. Each creature there makes a Constitution save, taking 10d6 cold or half on a success. +1d6 per slot level above 6th.",
    short: "60-ft sphere: CON save, 10d6 cold.",
    fx: { color: "#bfe8ff", glow: "#ffffff", cast: "frost", area: "frost", impact: "frost", particle: "snow" },
    save: { ability: "con", dice: [10, 6], type: "cold", half: true },
  },
  {
    id: "ottos_irresistible_dance", name: "Otto's Irresistible Dance", level: 6, school: "enchantment", classes: ["bard", "wizard"],
    range: 30, target: "creature", conc: true, duration: 10, combatOnly: true,
    text: "A creature bursts into a comic dance, no save. It can't move, has disadvantage on attacks and Dexterity saves, and attacks against it have advantage. It can try a Wisdom save on each of its turns to stop. Creatures that can't be charmed are immune.",
    short: "No save: it dances helplessly.",
    fx: { color: "#ff9ad5", glow: "#fff2b0", cast: "song", travel: "note", impact: "charm", glyph: "♫", particle: "note" },
    run: async (ctx) => {
      for (const t of ctx.targets) {
        if (!ctx.alive(t)) continue;
        await spellFxTravel(ctx, t, false, true);
        spellFxImpact(t, ctx.fx);
        if (t !== player && (foeStats(t).condImmune || []).includes("charmed")) {
          ctx.log(`${ctx.nameOf(t)} can't be charmed and ignores the tune.`);
          continue;
        }
        ctx.addStatus(t, "ottos_irresistible_dance", { save: { ability: "wis", dc: ctx.dc, when: "start" } });
        ctx.log(`${ctx.nameOf(t)} breaks into a helpless, capering dance.`);
      }
    },
  },
  {
    id: "planar_ally", name: "Planar Ally", level: 6, school: "conjuration", classes: ["cleric"],
    range: 60, target: "tile", combatOnly: true,
    text: "You beseech your god for aid and a celestial servant appears. It expects payment for its service (here, 300 gp for a fight) or must be persuaded. If it agrees, it fights for you until the battle ends.",
    short: "A celestial fights for you, for a price.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", impact: "radiant", particle: "feather" },
    run: async (ctx) => {
      const options = [];
      if ((player.gold || 0) >= 300) options.push({ value: "pay", label: "Offer 300 gp" });
      options.push({ value: "plead", label: "Plead your cause (Persuasion, DC 15)" });
      const pick = await s69_menu("Planar Ally", "A shining figure appears and asks what you offer for its blade.", options) || options[0].value;
      let agreed = false;
      if (pick === "pay") {
        player.gold -= 300;
        updateHud();
        agreed = true;
        ctx.log("You pay 300 gp; the celestial bows.");
      } else agreed = rollD20("cha", 15, "Planar Ally: plead", { skill: "persuasion" }).success;
      if (!agreed) {
        ctx.log("The celestial is unmoved and returns whence it came.");
        return;
      }
      await ctx.summon({ name: "Celestial Servant", hp: 85, ac: 17, attackBonus: 8, damage: [2, 6, 4], type: "radiant", speed: 30, flies: true, look: "celestial", creature: "celestial", saves: { str: 4, dex: 4, con: 5, int: 3, wis: 6, cha: 6 }, resist: ["radiant"], condImmune: ["charmed", "frightened"] }, ctx.point);
      ctx.log("The celestial servant takes up its blade beside you.");
    },
  },
  {
    id: "programmed_illusion", name: "Programmed Illusion", level: 6, school: "illusion", classes: ["bard", "wizard"],
    range: 120, target: "none", noCombat: true,
    text: "You set an illusion of an object, creature or scene to play out, with sound, when a condition you name is met. It plays for up to 5 minutes and can be set off again later.",
    short: "An illusion that plays on a trigger.",
    fx: { color: "#b08cff", glow: "#ffffff", cast: "spiral", impact: "psychic", particle: "star" },
    outside: async (ctx) => s69_say(ctx, "You set an illusion to play when someone comes along: a roaring bear, a shouting guard, whatever fits. It waits patiently for its audience."),
  },
  {
    id: "sunbeam", name: "Sunbeam", level: 6, school: "evocation", classes: ["druid", "sorcerer", "wizard"],
    range: "self", target: "line", area: { length: 60 }, conc: true, duration: 10, minutes: 1,
    text: "A beam of brilliant light 60 ft long flashes from your hand. Each creature in it makes a Constitution save: 6d8 radiant and blinded until your next turn, or half and not blinded. Undead and oozes save with disadvantage. You can send a new beam with your action each turn for a minute.",
    short: "60-ft line: CON save, 6d8 radiant, blind.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "flare", area: "radiant", impact: "radiant", particle: "star" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ minutes: 1, mods: { light: 2.4 } });
        s69_say(ctx, "A glowing mote of sunlight floats above your hand.");
        return;
      }
      await s69_sunbeam(ctx, ctx.targets);
    },
    sustain: {
      cost: "action", label: "Another sunbeam", icon: "☀", target: "line", area: { length: 60 }, range: 60, text: "Loose a new 60-ft beam of sunlight.",
      run: async (ctx, choice) => {
        if (choice.tiles?.length) await spellFxArea(ctx, choice.tiles);
        await s69_sunbeam(ctx, choice.targets || []);
      },
    },
  },
  {
    id: "transport_via_plants", name: "Transport via Plants", level: 6, school: "conjuration", classes: ["druid"],
    range: 10, target: "none", noCombat: true,
    text: "You step into a large plant and out of another one anywhere on the same plane, as long as you've seen or touched it before. Here: any town or village you choose with trees about.",
    short: "Step through a tree to a distant place.",
    fx: { color: "#6fa84a", glow: "#e6ffb0", cast: "nature", impact: "vines", particle: "leaf" },
    outside: async (ctx) => {
      const place = await s69_pickPlace("Transport via Plants", "Which grove do you step out of?", s69_places(8));
      if (!place) {
        s69_say(ctx, "You lay your hand on the bark, then think better of it.");
        return;
      }
      fxVines(player.x, player.y + 20, ctx.fx, { count: 8 });
      s69_travelToPlace(place, `You step into an old oak and out of a tree near ${place.s.name}.`);
    },
  },
  {
    id: "true_seeing", name: "True Seeing", level: 6, school: "divination", classes: ["bard", "cleric", "sorcerer", "warlock", "wizard"],
    range: "touch", target: "creature", affects: "ally", minutes: 60,
    text: "For an hour a willing creature sees things as they are: invisible creatures and objects, through illusions and shapechanges, and into magical darkness, out to 120 ft.",
    short: "Truesight for an hour.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "mind", impact: "glyph", glyph: "◉", particle: "star" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ minutes: 60, mods: { darkvision: "superior", skillAdv: ["perception", "investigation", "insight"] } });
        s69_say(ctx, "The world sharpens: darkness thins and illusions look like painted gauze. Advantage on Perception, Investigation and Insight for an hour.");
        return;
      }
      for (const t of ctx.targets.length ? ctx.targets : [player]) {
        ctx.addStatus(t, "true_seeing", { castId: null });
        if (statusDef("see_invisible")) ctx.addStatus(t, "see_invisible", { castId: null, quiet: true });
        spellFxImpact(t, ctx.fx);
        ctx.log(`${t === player ? "Your" : `${ctx.nameOf(t)}'s`} eyes shine silver: nothing hides from ${t === player ? "you" : "it"} now.`);
      }
    },
  },
  {
    id: "wall_of_ice", name: "Wall of Ice", level: 6, school: "evocation", classes: ["wizard"],
    range: 120, target: "wall", area: { length: 100 }, conc: true, duration: 100, minutes: 10, combatOnly: true, upcast: { dice: 2 },
    text: "A wall of ice up to 100 ft long rises on solid ground. Creatures where it forms are pushed aside and make a Dexterity save, taking 10d6 cold or half on a success. Nothing passes it until it is hacked through. +2d6 per slot level above 6th.",
    short: "Ice wall: DEX save, 10d6 cold; blocks passage.",
    fx: { color: "#bfe8ff", glow: "#ffffff", cast: "frost", area: "frost", impact: "frost", zone: "ice", particle: "snow" },
    run: async (ctx) => {
      const caught = ctx.creaturesIn(ctx.tiles);
      await s69_saveEach(ctx, caught, { ability: "dex", dice: [10 + 2 * ctx.upcast, 6], type: "cold" });
      for (const ent of caught) if (ctx.alive(ent)) await ctx.push(ent, 5);
      ctx.zone({ tiles: ctx.tiles.filter((t) => !creaturesOnTiles([t]).length), blocks: true, style: "ice" });
      ctx.log("A glittering wall of ice seals the way.");
    },
  },
  {
    id: "wall_of_thorns", name: "Wall of Thorns", level: 6, school: "conjuration", classes: ["druid"],
    range: 120, target: "wall", area: { length: 60 }, conc: true, duration: 100, minutes: 10, combatOnly: true,
    text: "A 60-ft wall of tangled, needle-sharp brush blocks sight. Creatures where it grows make a Dexterity save (7d8 piercing, half on a success). Pushing through is slow, and a creature that enters it or ends its turn there makes a Dexterity save, taking 7d8 slashing or half. +1d8 to both per slot level above 6th.",
    short: "Thorn wall: blocks sight, 7d8 to cross.",
    fx: { color: "#4a7a2a", glow: "#c8ff8a", cast: "nature", area: "vines", impact: "vines", zone: "thorns", thorns: true, particle: "leaf" },
    run: async (ctx) => {
      const dice = [7 + ctx.upcast, 8];
      await s69_saveEach(ctx, ctx.creaturesIn(ctx.tiles), { ability: "dex", dice, type: "piercing" });
      const cut = (ent) => s69_zoneHit(ctx, ent, { ability: "dex", dice, type: "slashing", label: "Wall of Thorns" });
      ctx.zone({ tiles: ctx.tiles, difficult: true, blocksSight: true, style: "thorns", onEnter: cut, onEnd: async (ent, zone) => { if (zone) await cut(ent); } });
      ctx.log("A thicket of thorns erupts from the ground.");
    },
  },
  {
    id: "wind_walk", name: "Wind Walk", level: 6, school: "transmutation", classes: ["druid"],
    range: 30, target: "none", minutes: 480, noCombat: true,
    text: "You turn to cloud and fly at great speed for up to 8 hours, then take your shape again. Here: travel by wind to any settlement within 8 hours' flight (about 30 miles an hour).",
    short: "Fly as a cloud to a place within 8 hours.",
    fx: { color: "#d8e8f0", glow: "#ffffff", cast: "spiral", impact: "wind", particle: "spark" },
    outside: async (ctx) => {
      const mph = 30;
      const reach = (8 * mph * 5280 / GRID_FEET) * TILE;
      const place = await s69_pickPlace("Wind Walk", "Where does the wind carry you?", s69_places(8, reach));
      if (!place) {
        s69_say(ctx, "You drift up as mist, find nowhere you want to be, and settle again.");
        return;
      }
      const minutes = Math.max(10, Math.round((s69_miles(place.d) / mph) * 60) + 2);
      fxPuffs(player.x, player.y - 10, "#e8f0f8", 14, 16, 20);
      advanceWorldTime(minutes);
      s69_travelToPlace(place, `You ride the wind as a cloud and come down outside ${place.s.name} after ${Math.floor(minutes / 60)}h ${minutes % 60}m.`);
    },
  },
  {
    id: "word_of_recall", name: "Word of Recall", level: 6, school: "conjuration", classes: ["cleric"],
    range: 5, target: "none", cast: "action",
    text: "You and up to five willing companions vanish and reappear in your sanctuary, a place you have dedicated to your god: here, the green of your home village. It works even mid-fight, pulling you clear.",
    short: "Instantly return to your sanctuary.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", impact: "radiant", particle: "star" },
    run: async (ctx) => {
      fxPillar(player.x, player.y, ctx.fx, { width: 30, height: 220, life: 0.8 });
      const home = () => s69_travel(TILE / 2, TILE / 2, "A single word, and you stand on the green of your home village.");
      if (ctx.inCombat) s69_escapeFight("You speak the word and vanish in a column of light.", home);
      else home();
    },
    outside: true,
  },

  // ============================================================ 7th level
  {
    id: "conjure_celestial", name: "Conjure Celestial", level: 7, school: "conjuration", classes: ["cleric"],
    range: 90, target: "tile", conc: true, duration: 600, minutes: 60, combatOnly: true,
    text: "A celestial of challenge 4 or lower (challenge 5 with a 9th-level slot) answers your call and fights for you for up to an hour.",
    short: "Summon a celestial ally.",
    fx: { color: "#ffe9a8", glow: "#fffbe8", cast: "pray", impact: "glyph", glyph: "✵", particle: "feather" },
    run: async (ctx) => {
      const big = ctx.level >= 9;
      await ctx.summon({ name: big ? "Celestial Guardian" : "Couatl", hp: big ? 90 : 72, ac: big ? 17 : 19, attackBonus: big ? 8 : 7, damage: big ? [2, 8, 4] : [2, 6, 4], type: "radiant", speed: 30, flies: true, look: "celestial", creature: "celestial", saves: { str: 3, dex: 4, con: 4, int: 3, wis: 5, cha: 5 }, resist: ["radiant"], condImmune: ["charmed"] }, ctx.point);
      ctx.log("A radiant celestial descends to stand with you.");
    },
  },
  {
    id: "delayed_blast_fireball", name: "Delayed Blast Fireball", level: 7, school: "evocation", classes: ["sorcerer", "wizard"],
    range: 150, target: "point", area: { radius: 20 }, conc: true, duration: 10, combatOnly: true,
    text: "A glowing bead hangs at a point, gaining 1d6 for each of your turns it waits. When your concentration ends (by choice, by a broken focus, or after a minute) it bursts in a 20-ft sphere: Dexterity save, 12d6 fire plus the extra dice, half on a success. +1d6 per slot level above 7th.",
    short: "A bead that grows, then bursts: 12d6+ fire.",
    fx: { color: "#ff6a2a", glow: "#ffe0a0", cast: "flare", impact: "flame", zone: "fire", particle: "ember", glyph: "●" },
    run: async (ctx) => {
      if (!ctx.point) return;
      ctx.shared.round = combatState.round || 1;
      ctx.zone({ tiles: [ctx.point], style: "fire", name: "Fireball bead" });
      fxGlyph(ctx.point.tx * TILE + TILE / 2, ctx.point.ty * TILE, "●", ctx.fx, { size: 22, life: 1.4 });
      const record = ctx.record();
      if (record) record.onEnd = (rec) => { rec.boom = s69_dbfBoom(ctx, rec); };
      ctx.log("A glowing bead of fire hangs in the air, swelling.");
    },
    sustain: {
      cost: "free", label: "Detonate the bead", icon: "●", text: "Let the Delayed Blast Fireball burst now.",
      run: async (ctx) => {
        const record = ctx.record();
        ctx.endCast("You release the bead.");
        if (record?.boom) await record.boom;
      },
    },
  },
  {
    id: "divine_word", name: "Divine Word", level: 7, school: "evocation", classes: ["cleric"],
    range: "self", target: "aura", area: { radius: 30 }, cast: "bonus", selective: true, combatOnly: true,
    text: "You speak a word of creation. Each creature of your choice within 30 ft makes a Charisma save. On a failure, depending on its remaining hit points: 50 or fewer, deafened; 40 or fewer, also blinded; 30 or fewer, also stunned; 20 or fewer, it dies. Celestials, elementals, fey and fiends that fail are hurled back to their home planes.",
    short: "CHA save: deafen, blind, stun or slay.",
    fx: { color: "#fff7d0", glow: "#ffffff", cast: "pray", area: "holy", impact: "radiant", particle: "star" },
    run: async (ctx) => {
      fxFlash("#fff7d0", 0.4);
      for (const t of ctx.targets) {
        if (!ctx.alive(t)) continue;
        spellFxImpact(t, ctx.fx);
        if (ctx.save(t, "cha")) {
          ctx.log(`${ctx.nameOf(t)} withstands the word.`);
          continue;
        }
        await ctx.wait(0.25);
        if (["celestial", "elemental", "fey", "fiend"].includes(ctx.type(t))) {
          await s69_removeFoe(ctx, t, `${ctx.nameOf(t)} is hurled back to its home plane.`);
          continue;
        }
        const hp = t.hp;
        if (hp <= 20) await s69_kill(ctx, t, `${ctx.nameOf(t)} dies at the word.`);
        else if (hp <= 30) {
          for (const id of ["deafened", "blinded", "stunned"]) ctx.addStatus(t, id, { castId: null, rounds: 600 });
          ctx.log(`${ctx.nameOf(t)} is struck deaf, blind and senseless.`);
        } else if (hp <= 40) {
          for (const id of ["deafened", "blinded"]) ctx.addStatus(t, id, { castId: null, rounds: 100 });
          ctx.log(`${ctx.nameOf(t)} is struck deaf and blind.`);
        } else if (hp <= 50) {
          ctx.addStatus(t, "deafened", { castId: null, rounds: 10 });
          ctx.log(`${ctx.nameOf(t)} is struck deaf.`);
        } else ctx.log(`${ctx.nameOf(t)} is too hale to be harmed by the word.`);
      }
      await settleDyingFoes();
    },
  },
  {
    id: "etherealness", name: "Etherealness", level: 7, school: "transmutation", classes: ["bard", "cleric", "sorcerer", "warlock", "wizard"],
    range: "self", target: "self", minutes: 480,
    text: "You step into the border of the Ethereal Plane for up to 8 hours, unseen and untouchable by the world you left, able to drift through walls. In a fight you simply slip away.",
    short: "Step into the Ethereal: escape, or go unseen.",
    fx: { color: "#c8d8f0", glow: "#ffffff", cast: "spiral", impact: "wind", particle: "spark" },
    run: async (ctx) => {
      fxPuffs(player.x, player.y - 10, "#c8d8f0", 12, 14, 16);
      if (ctx.inCombat) {
        s69_escapeFight("You fade into the grey of the Border Ethereal and walk away.");
        return;
      }
      ctx.lasting({ minutes: 480, mods: { skillAdv: ["stealth"] } });
      s69_say(ctx, "The world turns grey and soundless around you. For 8 hours you drift unseen (advantage on Stealth).");
    },
  },
  {
    id: "finger_of_death", name: "Finger of Death", level: 7, school: "necromancy", classes: ["sorcerer", "warlock", "wizard"],
    range: 60, target: "creature",
    text: "Negative energy tears through a creature: Constitution save, 7d8+30 necrotic or half on a success. A humanoid it kills rises at the start of your next turn as a zombie under your command.",
    short: "CON save, 7d8+30 necrotic; the slain rise.",
    fx: { color: "#3a5a2a", glow: "#a8ff7a", cast: "dark", travel: "skull", impact: "necrotic", particle: "skull" },
    run: async (ctx) => {
      const results = await s69_saveEach(ctx, ctx.targets, { ability: "con", dice: [7, 8], flat: 30, type: "necrotic", travel: true });
      for (const { target } of results) {
        if (target === player || target.summon || target.hp > 0 || ctx.type(target) !== "humanoid") continue;
        const spot = freeTilesNear(ctx.tileOf(target), 1)[0];
        if (!spot) continue;
        await ctx.summon({ name: "Zombie", hp: 22, ac: 8, attackBonus: 3, damage: [1, 6, 1], type: "bludgeoning", speed: 20, look: "undead", creature: "undead", immune: ["poison"], condImmune: ["poisoned"] }, spot);
        ctx.log(`${target.kind}'s corpse lurches up as your zombie.`);
      }
    },
  },
  {
    id: "fire_storm", name: "Fire Storm", level: 7, school: "evocation", classes: ["cleric", "druid", "sorcerer"],
    range: 150, target: "point", area: { radius: 20 }, selective: true,
    text: "Sheets of roaring flame fill ten linked 10-ft cubes you shape as you like (here: a 20-ft radius, shaped around your allies). Each creature inside makes a Dexterity save, taking 7d10 fire or half on a success.",
    short: "Shaped firestorm: DEX save, 7d10 fire.",
    fx: { color: "#ff4a1a", glow: "#ffb060", cast: "storm", area: "flames", impact: "flame", particle: "ember" },
    save: { ability: "dex", dice: [7, 10], type: "fire", half: true },
  },
  {
    id: "forcecage", name: "Forcecage", level: 7, school: "evocation", classes: ["bard", "warlock", "wizard"],
    range: 100, target: "point", area: { size: 20 }, duration: 600, combatOnly: true,
    text: "An invisible cage of force, a 20-ft cube with bars a half inch apart, traps everything inside for an hour. It is not concentration, and only magical travel offers a way out (Charisma save).",
    short: "Trap a 20-ft cube for an hour.",
    fx: { color: "#c8b8ff", glow: "#ffffff", cast: "rune", impact: "chains", zone: "force", particle: "rune" },
    run: async (ctx) => {
      ctx.zone({ tiles: ctx.tiles, style: "force", name: "Forcecage" });
      for (const t of ctx.targets) {
        if (!ctx.alive(t)) continue;
        spellFxImpact(t, ctx.fx);
        ctx.addStatus(t, "forcecage");
        ctx.log(`${ctx.nameOf(t)} ${t === player ? "are" : "is"} caged.`);
      }
    },
  },
  {
    id: "mirage_arcane", name: "Mirage Arcane", level: 7, school: "illusion", classes: ["bard", "druid", "wizard"],
    range: "self", target: "none", minutes: 14400, noCombat: true,
    text: "You make the land for a mile around look, sound, smell and even feel like other terrain for 10 days: a road becomes a swamp, a hill a sheer cliff, a camp an empty meadow.",
    short: "Disguise the land for 10 days.",
    fx: { color: "#b08cff", glow: "#ffe0ff", cast: "spiral", impact: "psychic", particle: "star" },
    outside: async (ctx) => {
      ctx.lasting({ minutes: 14400 });
      s69_say(ctx, "The land around you shivers and becomes something else entirely. Anyone passing sees only what you chose.");
    },
  },
  {
    id: "mordenkainens_magnificent_mansion", name: "Mordenkainen's Magnificent Mansion", level: 7, school: "conjuration", classes: ["bard", "wizard"],
    range: 300, target: "none", minutes: 1440, noCombat: true,
    text: "A shimmering door opens onto an extradimensional mansion with a staff of servants and a feast for a hundred. Here: you spend the night in perfect safety, anywhere, even deep in a dungeon, and wake from a long rest.",
    short: "A safe mansion: a long rest anywhere.",
    fx: { color: "#e0b457", glow: "#fff7dc", cast: "rune", impact: "glyph", glyph: "⌂", particle: "star" },
    outside: async (ctx) => {
      fxGlyph(player.x + 30, player.y - 40, "⌂", ctx.fx, { size: 34, life: 1.6 });
      s69_say(ctx, "A shimmering door opens in the air. Inside: marble halls, warm beds and a banquet served by silent servants.");
      longRest();
      showPrompt("You dine and sleep in the mansion, and step out rested.");
    },
  },
  {
    id: "mordenkainens_sword", name: "Mordenkainen's Sword", level: 7, school: "evocation", classes: ["bard", "wizard"],
    range: 60, target: "tile", conc: true, duration: 10, combatOnly: true,
    text: "A shimmering sword of force hovers where you choose and strikes a creature beside it: a melee spell attack for 3d10 force. With a bonus action on later turns it flies up to 20 ft and strikes again. Up to a minute.",
    short: "A force blade: 3d10 force, bonus action.",
    fx: { color: "#c8d8ff", glow: "#ffffff", cast: "rune", impact: "force", particle: "spark", glyph: "†" },
    run: async (ctx) => {
      const fighter = await ctx.summon({ name: "Mordenkainen's Sword", hp: 999, ac: 20, noAttack: true, commanded: true, speed: 0, look: "weapon", creature: "construct", lookOptions: { color: "#c8d8ff", glow: "#ffffff" } }, ctx.point);
      if (!fighter) return;
      fighter.ent.untargetable = true;
      ctx.shared.sword = fighter.ent;
      const near = ctx.foes().filter((f) => ctx.gap(fighter.ent, f) <= 5).sort((a, b) => a.hp - b.hp)[0];
      if (near) await s69_swordStrike(ctx, near);
      else ctx.log("The sword hangs in the air, waiting for your command.");
    },
    sustain: {
      cost: "bonus", label: "Sword strikes", icon: "†", target: "creature", range: 60, affects: "foe", text: "The sword flies to a creature and strikes (3d10 force).",
      run: async (ctx, choice) => s69_swordStrike(ctx, choice.targets?.[0]),
    },
  },
  {
    id: "plane_shift", name: "Plane Shift", level: 7, school: "conjuration", classes: ["cleric", "druid", "sorcerer", "warlock", "wizard"],
    range: "touch", target: "creature", combatOnly: true,
    text: "You touch a creature with a melee spell attack. On a hit it makes a Charisma save or is sent to a random place on another plane of existence, gone from the fight. (Shifting yourself to other planes is beyond this tale.)",
    short: "Touch: CHA save or banished to another plane.",
    fx: { color: "#d68cff", glow: "#ffe0ff", cast: "spiral", impact: "psychic", glyph: "♆", particle: "rune" },
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      const hit = ctx.attackRoll(target, { melee: true });
      await ctx.wait(0.35);
      if (!hit.hit) {
        ctx.log(`Plane Shift misses ${ctx.nameOf(target)}.`);
        return;
      }
      spellFxImpact(target, ctx.fx);
      if (ctx.save(target, "cha")) {
        ctx.log(`${ctx.nameOf(target)} clings to this world.`);
        return;
      }
      await s69_removeFoe(ctx, target, `${ctx.nameOf(target)} folds out of the world, flung onto another plane.`);
    },
  },
  {
    id: "prismatic_spray", name: "Prismatic Spray", level: 7, school: "evocation", classes: ["sorcerer", "wizard"],
    range: "self", target: "cone", area: { length: 60 },
    text: "Seven rays of light flash in a 60-ft cone. Each creature makes a Dexterity save, and a d8 picks its ray: red fire, orange acid, yellow lightning, green poison or blue cold (10d6, half on a save); indigo restrains and may turn it to stone; violet blinds and may send it to another plane; on an 8 it is struck by two rays.",
    short: "60-ft cone of random rays.",
    fx: { color: "#ff6ad8", glow: "#ffffff", cast: "flare", area: "pattern", impact: "burst", particle: "star" },
    run: async (ctx) => {
      for (const t of ctx.targets) {
        if (!ctx.alive(t)) continue;
        const saved = ctx.save(t, "dex");
        await ctx.wait(0.2);
        let rolls = [ctx.dice(1, 8)];
        if (rolls[0] === 8) rolls = [ctx.dice(1, 7), ctx.dice(1, 7)];
        for (const ray of rolls) {
          if (!ctx.alive(t)) break;
          await s69_prismaticRay(ctx, t, ray, saved);
        }
      }
      await settleDyingFoes();
    },
  },
  {
    id: "project_image", name: "Project Image", level: 7, school: "illusion", classes: ["bard", "wizard"],
    range: 500, target: "tile", conc: true, duration: 600, minutes: 1440,
    text: "An illusory copy of you appears where you choose and acts as you will, for up to a day. In a fight it draws foes that take it for you; a blow passes through it and ends the illusion.",
    short: "An illusory double of you.",
    fx: { color: "#a890e8", glow: "#f0e8ff", cast: "mind", impact: "shadow", particle: "feather" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ minutes: 1440 });
        s69_say(ctx, "Your double strolls off ahead of you, seeing and hearing for you while you stay safe.");
        return;
      }
      await ctx.summon({ name: "Your Image", hp: 1, ac: heroEffectiveAc(), noAttack: true, commanded: true, speed: 0, look: "spirit", creature: "humanoid", lookOptions: { color: "#c8b8ff", glow: "#ffffff" } }, ctx.point);
      ctx.log("An image of you appears, perfect in every detail.");
    },
  },
  {
    id: "regenerate", name: "Regenerate", level: 7, school: "transmutation", classes: ["bard", "cleric", "druid"],
    range: "touch", target: "creature", affects: "ally", duration: 600, minutes: 60,
    text: "A creature regains 4d8+15 hit points at once, then 1 hit point at the start of each of its turns for an hour (10 a minute); severed limbs regrow.",
    short: "4d8+15 HP, then 1 HP every turn.",
    fx: { color: "#7ae08a", glow: "#e6ffd8", cast: "nature", impact: "heal", particle: "leaf" },
    run: async (ctx) => {
      for (const t of ctx.targets.length ? ctx.targets : [player]) {
        if (t === player ? player.hp <= 0 : !ctx.alive(t)) continue;
        if (["undead", "construct"].includes(ctx.type(t))) {
          ctx.log(`Regenerate has no effect on ${ctx.nameOf(t)}.`);
          continue;
        }
        spellFxImpact(t, ctx.fx);
        const amount = await ctx.roll([4, 8], { heal: true, flat: 15, flatLabel: "Flat" });
        const healed = await ctx.heal(t, amount);
        ctx.log(`Regenerate restores ${healed} HP${t === player ? "" : ` to ${ctx.nameOf(t)}`}.`);
        if (!ctx.inCombat) {
          if (t === player) {
            player.hp = player.maxHp;
            updateHud();
          }
          s69_say(ctx, "Over the next hour your body knits itself whole.");
          continue;
        }
        ctx.addStatus(t, "regenerate");
        s69_watch(ctx, t, { style: "glyph", onStart: async () => { if (ctx.alive(t)) await ctx.heal(t, 1); } });
      }
    },
  },
  {
    id: "resurrection", name: "Resurrection", level: 7, school: "necromancy", classes: ["bard", "cleric"],
    range: "touch", target: "none", noCombat: true,
    text: "You touch a creature dead no longer than a century and bring it back with all its hit points, its wounds closed and poisons neutralised.",
    short: "Raise someone long dead.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", impact: "heal", particle: "feather" },
    blocked: () => "No fallen companion lies here to raise.",
    outside: async (ctx) => s69_say(ctx, "No one here needs calling back."),
  },
  {
    id: "reverse_gravity", name: "Reverse Gravity", level: 7, school: "transmutation", classes: ["druid", "sorcerer", "wizard"],
    range: 100, target: "point", area: { radius: 50 }, conc: true, duration: 10, combatOnly: true,
    text: "Gravity flips in a 50-ft-radius cylinder. Creatures there fall upward (a Dexterity save lets one grab something and hang on) and hang helpless at the top. When the spell ends they fall back down hard: 10d6 under the open sky, less beneath a low ceiling.",
    short: "DEX save or fall up; crash down at the end.",
    fx: { color: "#e0b457", glow: "#fff7dc", cast: "spiral", area: "wind", impact: "wind", particle: "spark" },
    run: async (ctx) => {
      const indoors = gameMode === "dungeon";
      ctx.shared.floating = [];
      await s69_saveEach(ctx, ctx.targets, {
        ability: "dex",
        onFail: async (t) => {
          ctx.shared.floating.push(t);
          ctx.addStatus(t, "reverse_gravity");
          if (indoors) {
            const dealt = await ctx.hurt(t, rollDicePlain(2, 6), "bludgeoning");
            ctx.log(`${ctx.nameOf(t)} slams into the ceiling for ${dealt}.`);
          } else ctx.log(`${ctx.nameOf(t)} tumbles helplessly into the sky.`);
        },
        onSave: async (t) => ctx.log(`${ctx.nameOf(t)} grabs hold and stays down.`),
      });
      const record = ctx.record();
      if (record) record.onEnd = () => { s69_fallDown(ctx); };
    },
  },
  {
    id: "sequester", name: "Sequester", level: 7, school: "transmutation", classes: ["wizard"],
    range: "touch", target: "none", noCombat: true,
    text: "You hide an object or willing creature from divination and sight; a creature falls into suspended animation. The spell lasts until dispelled or until a condition you set comes to pass.",
    short: "Hide something away from all eyes.",
    fx: { color: "#6a6a9a", glow: "#c8c8ff", cast: "rune", impact: "shadow", particle: "rune" },
    outside: async (ctx) => s69_say(ctx, "You wrap a treasure in silence and invisibility; no scrying will find it until you choose."),
  },
  {
    id: "simulacrum", name: "Simulacrum", level: 7, school: "illusion", classes: ["wizard"],
    range: "touch", target: "none", combatOnly: true,
    text: "You shape a duplicate of yourself from ice and snow. It has half your hit points, your skill with magic and your loyalty, and fights at your side. Here it melts when the fight ends.",
    short: "An icy duplicate of you fights with you.",
    fx: { color: "#e0f4ff", glow: "#ffffff", cast: "frost", impact: "frost", particle: "snow" },
    run: async (ctx) => {
      const spot = freeTilesNear(ctx.tileOf(player), 2)[1];
      await ctx.summon({ name: "Simulacrum", hp: Math.max(1, Math.floor(player.maxHp / 2)), ac: heroEffectiveAc(), attackBonus: ctx.attackBonus, damage: [2, 10, Math.max(0, ctx.mod)], type: "force", speed: player.speed || 30, look: "spirit", creature: "humanoid", ranged: 60, lookOptions: { color: "#e0f4ff", glow: "#ffffff" } }, spot);
      ctx.log("Snow swirls into your shape, and your double opens its eyes.");
    },
  },
  {
    id: "symbol", name: "Symbol", level: 7, school: "abjuration", classes: ["bard", "cleric", "wizard"],
    range: "touch", target: "tile", combatOnly: true,
    text: "You inscribe a deadly glyph. The first time a foe comes within 10 ft of it, it flares and every foe within 60 ft suffers its effect: death (10d10 necrotic, Constitution save for half), discord, fear, hopelessness, insanity, pain, sleep or stunning, each with its own save.",
    short: "A trap glyph with a deadly effect.",
    fx: { color: "#d8a040", glow: "#fff2c0", cast: "rune", impact: "glyph", glyph: "⌬", zone: "glyph", particle: "rune" },
    run: async (ctx) => {
      if (!ctx.point) return;
      const effects = Object.keys(S69_SYMBOLS);
      const kind = await s69_menu("Symbol", "Which glyph do you inscribe?", effects.map((k) => ({ value: k, label: S69_SYMBOLS[k].label }))) || effects[0];
      const tiles = sphereTiles(ctx.point, 10);
      ctx.shared.symbol = kind;
      ctx.zone({
        tiles, style: "glyph", affects: "foes", name: `Symbol of ${S69_SYMBOLS[kind].label}`,
        onEnter: async (ent, zone) => {
          if (zone.fired || !ctx.isFoe(ent)) return;
          zone.fired = true;
          removeZone(zone);
          await s69_triggerSymbol(ctx, kind);
        },
      });
      ctx.log(`You trace a glyph of ${S69_SYMBOLS[kind].label.toLowerCase()} into the ground.`);
    },
  },
  {
    id: "teleport", name: "Teleport", level: 7, school: "conjuration", classes: ["bard", "sorcerer", "wizard"],
    range: 10, target: "none",
    text: "You and up to eight companions vanish and appear at a destination you name on this plane. Your home village is very familiar and nearly always safe to reach; other places you know only casually, and the magic can go astray or even wound you. In a fight, it carries you clean away.",
    short: "Instant travel, with some risk of mishap.",
    fx: { color: "#b08cff", glow: "#ffffff", cast: "spiral", impact: "psychic", particle: "rune" },
    run: async (ctx) => {
      const vale = typeof getWorldNet === "function" ? getWorldNet().list.find((s) => s.vale) : null;
      const list = s69_places(7);
      if (vale && !list.some((e) => e.s === vale)) list.unshift({ s: vale, d: Math.hypot(vale.x - player.x, vale.y - player.y) });
      const place = await s69_pickPlace("Teleport", "Where do you go?", list);
      if (!place) {
        ctx.log("You let the spell go.");
        return;
      }
      const go = () => s69_teleportTo(ctx, place, place.s === vale);
      if (ctx.inCombat) s69_escapeFight("You vanish from the fight in a fold of light.", go);
      else await go();
    },
    outside: true,
  },

  // ============================================================ 8th level
  {
    id: "animal_shapes", name: "Animal Shapes", level: 8, school: "transmutation", classes: ["druid"],
    range: 30, target: "self", conc: true, minutes: 1440,
    text: "Willing creatures take the shapes of Large or smaller beasts of challenge 4 or lower for up to a day, gaining their hit points, armor and natural weapons. Here: you choose a bear, a saber-toothed tiger or a giant scorpion.",
    short: "Become a powerful beast.",
    fx: { color: "#b08850", glow: "#ffe0a0", cast: "nature", impact: "wind", particle: "leaf" },
    run: async (ctx) => s69_takeForm(ctx, S69_BEASTS, "animal_shapes", 1440),
    outside: true,
  },
  {
    id: "antimagic_field", name: "Antimagic Field", level: 8, school: "abjuration", classes: ["cleric", "wizard"],
    range: "self", target: "self", conc: true, duration: 600, minutes: 60, combatOnly: true,
    text: "A 10-ft sphere of antimagic surrounds you for up to an hour. Spell effects on other creatures inside are snuffed out, and no magical healing works there.",
    short: "10-ft sphere where magic fails.",
    fx: { color: "#9aa0b8", glow: "#e0e4f0", cast: "rune", impact: "shield", zone: "silence", particle: "rune" },
    run: async (ctx) => {
      const smother = async (ent) => {
        if (!ent || ent === player || !ctx.alive(ent)) return;
        for (const status of [...statusesOf(ent)]) {
          if (status.id === "antimagic_field") continue;
          if (SPELL_STATUSES[status.id] || status.castId) removeStatus(ent, status);
        }
        ctx.addStatus(ent, "antimagic_field", { rounds: 1, castId: null, quiet: true });
      };
      ctx.zone({ anchor: player, radius: 10, style: "silence", name: "Antimagic Field", onEnter: smother });
      for (const ent of ctx.creaturesNear(player, 10)) await smother(ent);
      spellFxImpact(player, ctx.fx);
      ctx.log("Magic dies in a hush around you.");
    },
  },
  {
    id: "antipathy_sympathy", name: "Antipathy/Sympathy", level: 8, school: "enchantment", classes: ["druid", "wizard"],
    range: 60, target: "point", area: { radius: 60 },
    text: "You enchant a spot to repel or attract one kind of creature for 10 days. Creatures of that kind within 60 ft make a Wisdom save. Antipathy: on a failure it is frightened and flees. Sympathy: on a failure it is drawn to the spot and won't leave or fight you.",
    short: "One kind of creature flees from, or is drawn to, a spot.",
    fx: { color: "#ff8ab8", glow: "#ffe0f0", cast: "mind", area: "pattern", impact: "charm", particle: "heart" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ minutes: 14400 });
        s69_say(ctx, "You enchant this place: for ten days the creatures you named will shun it, or be drawn to it.");
        return;
      }
      const kinds = [...new Set(ctx.targets.filter((t) => ctx.isFoe(t)).map((t) => ctx.type(t)))];
      if (!kinds.length) {
        ctx.log("No creature here answers to the enchantment.");
        return;
      }
      const kind = await s69_menu("Antipathy/Sympathy", "Which kind of creature?", kinds.map((k) => ({ value: k, label: k[0].toUpperCase() + k.slice(1) }))) || kinds[0];
      const mode = await s69_menu("Antipathy/Sympathy", "Repel or attract them?", [{ value: "antipathy", label: "Antipathy (repel)" }, { value: "sympathy", label: "Sympathy (attract)" }]) || "antipathy";
      await s69_saveEach(ctx, ctx.targets.filter((t) => ctx.type(t) === kind && !ctx.isHero(t)), {
        ability: "wis",
        onFail: async (t) => {
          if (mode === "antipathy") ctx.addStatus(t, "frightened", { castId: null, name: "Antipathy" });
          else ctx.addStatus(t, "antipathy_sympathy", { castId: null });
        },
      });
    },
    outside: true,
  },
  {
    id: "clone", name: "Clone", level: 8, school: "necromancy", classes: ["wizard"],
    range: "touch", target: "none", noCombat: true,
    text: "You grow an inert duplicate of a living creature in a sealed vessel. Once mature (120 days), if the original dies its soul passes into the clone.",
    short: "Grow a body to cheat death.",
    fx: { color: "#7fd27a", glow: "#e8ffd8", cast: "rune", impact: "heal", particle: "bubble" },
    outside: async (ctx) => s69_say(ctx, "You seal a sliver of flesh in a vessel of brine. In four months, a second you will wait there, should the first one fall."),
  },
  {
    id: "control_weather", name: "Control Weather", level: 8, school: "transmutation", classes: ["cleric", "druid", "wizard"],
    range: "self", target: "none", conc: true, minutes: 480, noCombat: true,
    text: "For up to 8 hours you command the weather for 5 miles around: clouds, rain, wind and temperature shift gradually to your will.",
    short: "Command the weather for 8 hours.",
    fx: { color: "#8ab0d8", glow: "#ffffff", cast: "storm", impact: "wind", particle: "drop" },
    outside: async (ctx) => {
      const pick = await s69_menu("Control Weather", "What do you call down?", [{ value: "clear", label: "Clear skies" }, { value: "rain", label: "Rain" }, { value: "fog", label: "Fog" }, { value: "storm", label: "A storm" }]) || "clear";
      ctx.lasting({ minutes: 480 });
      const lines = { clear: "The clouds part and the sky clears.", rain: "Clouds gather and a steady rain begins.", fog: "Thick fog rolls in over the land.", storm: "Thunder rolls as a storm builds overhead." };
      if (pick === "storm") fxShake(4);
      s69_say(ctx, lines[pick] || lines.clear);
    },
  },
  {
    id: "demiplane", name: "Demiplane", level: 8, school: "conjuration", classes: ["warlock", "wizard"],
    range: 60, target: "none", minutes: 60, noCombat: true,
    text: "A shadowy door opens onto an empty 30-ft stone room in a pocket of its own for an hour. Here: a safe place to catch your breath anywhere, even in a dungeon (a short rest).",
    short: "A private room: a short rest anywhere.",
    fx: { color: "#4a3a6a", glow: "#c8b8ff", cast: "dark", impact: "shadow", particle: "rune" },
    outside: async (ctx) => {
      s69_say(ctx, "A shadowy door opens in the wall. Beyond it, a quiet stone room where nothing can follow.");
      shortRest();
    },
  },
  {
    id: "dominate_monster", name: "Dominate Monster", level: 8, school: "enchantment", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 60, target: "creature", conc: true, duration: 600, minutes: 60, combatOnly: true,
    text: "A creature makes a Wisdom save (with advantage if you're fighting it) or falls under your control for up to an hour. On its turns it fights its former allies; each time it takes damage it may save again. When no one is left for it to fight, it yields.",
    short: "WIS save or it fights for you.",
    fx: { color: "#ff7ab8", glow: "#ffe0f0", cast: "mind", travel: "wave", impact: "charm", glyph: "♛", particle: "heart" },
    run: async (ctx) => {
      await s69_saveEach(ctx, ctx.targets, {
        ability: "wis", tags: ["charm"], adv: () => true, travel: true,
        onFail: async (t) => {
          s69_bindThrall(ctx, t, "dominate_monster", "Dominated");
          const status = statusesOf(t).find((s) => s.id === "dominate_monster" && s.castId === ctx.castId);
          if (status) {
            status.save = { ability: "wis", dc: ctx.dc, when: "never" };
            status.data = { saveOnDamage: true };
          }
          ctx.log(`${ctx.nameOf(t)}'s will is yours.`);
        },
      });
    },
  },
  {
    id: "earthquake", name: "Earthquake", level: 8, school: "evocation", classes: ["cleric", "druid", "sorcerer"],
    range: 500, target: "point", area: { radius: 100 }, conc: true, duration: 10, combatOnly: true,
    text: "The ground heaves in a 100-ft radius for up to a minute. It becomes difficult terrain; fissures open and swallow creatures that fail a Dexterity save; and when you cast it and at the end of each of your turns, every creature on the ground makes a Dexterity save or is knocked prone.",
    short: "Quake: prone, fissures, difficult ground.",
    fx: { color: "#a8743c", glow: "#efe6cf", cast: "nature", area: "quake", impact: "stone", particle: "spark" },
    run: async (ctx) => {
      const tiles = ctx.tiles;
      ctx.shared.tiles = tiles;
      ctx.zone({ tiles, difficult: true, style: "quake", name: "Earthquake" });
      const fissures = [];
      const count = ctx.dice(1, 6);
      for (let i = 0; i < count; i += 1) fissures.push(tiles[Math.floor(Math.random() * tiles.length)]);
      ctx.zone({ tiles: fissures, style: "darkness", name: "Fissure" });
      for (const ent of ctx.creaturesIn(fissures)) {
        const depth = ctx.dice(1, 10);
        await s69_zoneHit(ctx, ent, { ability: "dex", dice: [depth, 6], type: "bludgeoning", half: false, label: "A fissure opens", impact: "stone", onFail: async (e) => ctx.addStatus(e, "prone", { castId: null }) });
      }
      await s69_quake(ctx);
      s69_heroHook(ctx, { onEnd: () => s69_quake(ctx) });
    },
  },
  {
    id: "feeblemind", name: "Feeblemind", level: 8, school: "enchantment", classes: ["bard", "druid", "warlock", "wizard"],
    range: 150, target: "creature",
    text: "You blast a creature's mind for 4d6 psychic damage, and it makes an Intelligence save. On a failure its Intelligence and Charisma become 1: it can't cast spells, use magic items, plan or communicate. It may try again every 30 days.",
    short: "4d6 psychic; INT save or mind shattered.",
    fx: { color: "#b08cff", glow: "#f0e0ff", cast: "mind", travel: "wave", impact: "psychic", glyph: "⊖", particle: "star" },
    run: async (ctx) => {
      for (const t of ctx.targets) {
        if (!ctx.alive(t)) continue;
        await spellFxTravel(ctx, t, false, true);
        spellFxImpact(t, ctx.fx);
        const total = await ctx.roll([4, 6], { type: "psychic" });
        const dealt = await ctx.hurt(t, total, "psychic");
        ctx.log(`Feeblemind tears at ${ctx.nameOf(t)} for ${dealt} psychic.`);
        if (!ctx.alive(t)) continue;
        if (ctx.save(t, "int")) {
          ctx.log(`${ctx.nameOf(t)}'s mind holds together.`);
          continue;
        }
        ctx.addStatus(t, "feeblemind", { castId: null });
        if (t !== player) {
          t.heals = 0;
          t.caster = false;
        }
        ctx.log(`${ctx.nameOf(t)}'s mind shatters; it can no longer cast or reason.`);
      }
    },
  },
  {
    id: "glibness", name: "Glibness", level: 8, school: "transmutation", classes: ["bard", "warlock"],
    range: "self", target: "self", minutes: 60, noCombat: true,
    text: "For an hour your words flow like honey: your Charisma checks can't go badly (here, advantage on every Charisma check), and magic that detects lies finds you truthful.",
    short: "An hour of silver-tongued Charisma.",
    fx: { color: "#ffd36b", glow: "#fff7dc", cast: "song", impact: "charm", particle: "note" },
    outside: async (ctx) => {
      ctx.lasting({ minutes: 60, mods: { skillAdv: ["cha"], checkAdv: ["cha"] } });
      s69_say(ctx, "Every word you speak sounds sincere and right: advantage on Charisma checks for an hour.");
    },
  },
  {
    id: "holy_aura", name: "Holy Aura", level: 8, school: "abjuration", classes: ["cleric"],
    range: "self", target: "aura", area: { radius: 30 }, affects: "ally", includeSelf: true, conc: true, duration: 10, combatOnly: true,
    text: "Divine light shines from you for up to a minute. You and allies within 30 ft have advantage on all saving throws, and attacks against you all have disadvantage.",
    short: "Allies: advantage on saves, foes attack at disadvantage.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", area: "holy", impact: "radiant", particle: "feather" },
    run: async (ctx) => {
      const allies = new Set([player, ...ctx.targets.filter((t) => ctx.isAlly(t))]);
      for (const t of allies) {
        ctx.addStatus(t, "holy_aura");
        spellFxImpact(t, ctx.fx);
      }
      ctx.log("Holy light streams from you and your companions.");
    },
  },
  {
    id: "incendiary_cloud", name: "Incendiary Cloud", level: 8, school: "conjuration", classes: ["sorcerer", "wizard"],
    range: 150, target: "point", area: { radius: 20 }, conc: true, duration: 10, combatOnly: true,
    text: "A 20-ft cloud of smoke and white-hot embers blocks sight for up to a minute. A creature in it when it appears, entering it, or ending its turn there makes a Dexterity save, taking 10d8 fire or half on a success. At the start of each of your turns the cloud rolls 10 ft away from you.",
    short: "Burning cloud: DEX save, 10d8 fire; drifts.",
    fx: { color: "#ff7a3c", glow: "#ffd479", cast: "flare", area: "fireball", impact: "flame", zone: "cloud", particle: "ember" },
    run: async (ctx) => {
      const burn = (ent) => s69_zoneHit(ctx, ent, { ability: "dex", dice: [10, 8], type: "fire", label: "Incendiary Cloud" });
      await s69_saveEach(ctx, ctx.targets, { ability: "dex", dice: [10, 8], type: "fire" });
      const cloud = ctx.zone({ tiles: ctx.tiles, blocksSight: true, style: "cloud", name: "Incendiary Cloud", onEnter: burn, onEnd: async (ent, zone) => { if (zone) await burn(ent); } });
      s69_heroHook(ctx, {
        onStart: async () => {
          const list = zoneTilesList(cloud);
          if (!list.length) return;
          const cx = list.reduce((s, t) => s + t.tx, 0) / list.length;
          const cy = list.reduce((s, t) => s + t.ty, 0) / list.length;
          const here = entTile(player);
          let dx = Math.sign(Math.round(cx - here.tx));
          const dy = Math.sign(Math.round(cy - here.ty));
          if (!dx && !dy) dx = 1;
          moveZone(cloud, list.map((t) => ({ tx: t.tx + dx * 2, ty: t.ty + dy * 2 })));
          combatState.terrainEpoch = (combatState.terrainEpoch || 0) + 1;
          appendCombatLog("The incendiary cloud rolls onward.");
        },
      });
    },
  },
  {
    id: "maze", name: "Maze", level: 8, school: "conjuration", classes: ["wizard"],
    range: 60, target: "creature", conc: true, duration: 100, combatOnly: true,
    text: "You banish a creature into a labyrinthine demiplane for up to 10 minutes, no save. On each of its turns it can try a DC 20 Intelligence check to find the way out; otherwise it returns when the spell ends.",
    short: "No save: lost in a maze until it escapes.",
    fx: { color: "#b08cff", glow: "#ffffff", cast: "rune", impact: "psychic", glyph: "⌘", particle: "rune" },
    run: async (ctx) => {
      for (const t of ctx.targets) {
        if (!ctx.alive(t) || t === player) continue;
        spellFxImpact(t, ctx.fx);
        spellFxVanish(t);
        ctx.addStatus(t, "maze", { onEnd: (ent) => { actorFx(ent).alpha = 1; } });
        actorFx(t).alpha = 0.18;
        s69_watch(ctx, t, {
          style: "pattern",
          onStart: async (zone) => {
            if (!hasStatus(t, "maze")) return;
            if (creatureCheck(t, "int", 20, "Find the way out of the maze")) {
              removeStatus(t, "maze");
              removeZone(zone);
              spellFxSummon(t);
              ctx.log(`${ctx.nameOf(t)} finds its way out of the maze.`);
            }
          },
        });
        ctx.log(`${ctx.nameOf(t)} vanishes into a shifting labyrinth.`);
      }
    },
  },
  {
    id: "mind_blank", name: "Mind Blank", level: 8, school: "abjuration", classes: ["bard", "wizard"],
    range: "touch", target: "self", minutes: 1440,
    text: "For a day you are immune to psychic damage, to being charmed, and to anything that would read your thoughts or find you by divination.",
    short: "A day of immunity to psychic harm and charms.",
    fx: { color: "#c8d0ff", glow: "#ffffff", cast: "mind", impact: "shield", particle: "rune" },
    run: async (ctx) => {
      ctx.lasting({ minutes: 1440, mods: { condImmune: ["charmed"], resist: ["psychic"] } });
      s69_lastingStatus(ctx, "mind_blank");
      s69_cure(player, ["charmed"]);
      s69_say(ctx, "Your thoughts go still and private: immune to psychic damage and charms for a day.");
    },
    outside: true,
  },
  {
    id: "power_word_stun", name: "Power Word Stun", level: 8, school: "enchantment", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 60, target: "creature",
    text: "A word of power stuns a creature with 150 hit points or fewer. It makes a Constitution save at the end of each of its turns to shake it off. A creature with more hit points is unaffected.",
    short: "Stun a creature of 150 HP or fewer.",
    fx: { color: "#f2d06b", glow: "#ffffff", cast: "mind", impact: "psychic", glyph: "✺", particle: "star" },
    run: async (ctx) => {
      for (const t of ctx.targets) {
        if (!ctx.alive(t)) continue;
        spellFxImpact(t, ctx.fx);
        const hp = t === player ? player.hp : t.hp;
        if (hp > 150) {
          ctx.log(`${ctx.nameOf(t)} is too mighty for the word.`);
          continue;
        }
        ctx.addStatus(t, "stunned", { castId: null, save: { ability: "con", dc: ctx.dc, when: "end" } });
        ctx.log(`${ctx.nameOf(t)} reels, stunned by the word.`);
      }
    },
  },
  {
    id: "sunburst", name: "Sunburst", level: 8, school: "evocation", classes: ["druid", "sorcerer", "wizard"],
    range: 150, target: "point", area: { radius: 60 },
    text: "Brilliant sunlight blazes in a 60-ft radius. Each creature makes a Constitution save: 12d6 radiant and blinded for a minute, or half and not blinded. A blinded creature saves again at the end of each of its turns. Undead and oozes save with disadvantage.",
    short: "60-ft sphere: CON save, 12d6 radiant, blind.",
    fx: { color: "#ffe9a8", glow: "#ffffff", cast: "flare", area: "radiant", impact: "radiant", particle: "star" },
    run: async (ctx) => {
      fxFlash("#fff7d0", 0.45);
      await s69_saveEach(ctx, ctx.targets, {
        ability: "con", dice: [12, 6], type: "radiant", dis: (t) => ["undead", "ooze"].includes(ctx.type(t)),
        onFail: async (t) => ctx.addStatus(t, "blinded", { castId: null, rounds: 10, save: { ability: "con", dc: ctx.dc, when: "end" } }),
      });
    },
  },
  {
    id: "telepathy", name: "Telepathy", level: 8, school: "evocation", classes: ["wizard"],
    range: "self", target: "none", minutes: 1440, noCombat: true,
    text: "You link minds with a creature you know, anywhere on the plane, for a day. You can share words, images and feelings.",
    short: "A mind link across any distance.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "mind", impact: "psychic", particle: "star" },
    outside: async (ctx) => {
      ctx.lasting({ minutes: 1440 });
      s69_say(ctx, "A familiar mind brushes yours from far away. For a day you can speak to it as if it stood beside you.");
    },
  },
  {
    id: "tsunami", name: "Tsunami", level: 8, school: "conjuration", classes: ["druid"],
    range: 300, target: "wall", area: { length: 300 }, conc: true, duration: 6, combatOnly: true,
    text: "A wall of water up to 300 ft long and 50 ft thick crashes down. Creatures in it make a Strength save, taking 6d10 bludgeoning or half on a success. At the start of each of your turns it rolls 50 ft away from you, sweeping up anyone in its path (Strength save, 5d10, one die fewer each round) until it runs out or 6 rounds pass.",
    short: "A rolling wall of water: STR save, 6d10.",
    fx: { color: "#3a7ad8", glow: "#c8e8ff", cast: "storm", area: "water", impact: "water", zone: "water", particle: "drop" },
    run: async (ctx) => {
      const origin = ctx.tileOf(player);
      const center = ctx.point || origin;
      const dx = Math.sign(center.tx - origin.tx);
      const dy = Math.sign(center.ty - origin.ty) || (dx ? 0 : 1);
      ctx.shared.dir = { dx, dy };
      const band = (base, depth) => {
        const out = [];
        for (const t of base) for (let k = 0; k < depth; k += 1) out.push({ tx: t.tx + dx * k, ty: t.ty + dy * k });
        return out;
      };
      const tiles = band(ctx.tiles, 10);
      const wave = ctx.zone({ tiles, style: "water", name: "Tsunami" });
      ctx.shared.dice = 5;
      await s69_saveEach(ctx, ctx.creaturesIn(tiles), { ability: "str", dice: [6, 10], type: "bludgeoning" });
      s69_heroHook(ctx, {
        onStart: async () => {
          const dice = ctx.shared.dice;
          if (dice <= 0) {
            ctx.endCast("The tsunami spends itself.");
            return;
          }
          const moved = zoneTilesList(wave).map((t) => ({ tx: t.tx + dx * 10, ty: t.ty + dy * 10 }));
          moveZone(wave, moved);
          fxTiles(moved, ctx.fx, { style: "water" });
          appendCombatLog("The tsunami rolls onward.");
          for (const ent of ctx.creaturesIn(moved)) {
            await s69_zoneHit(ctx, ent, { ability: "str", dice: [dice, 10], type: "bludgeoning", label: "Tsunami", impact: "water", onFail: async (e) => { await ctx.push(e, 50, { from: origin }); } });
          }
          ctx.shared.dice -= 1;
        },
      });
    },
  },

  // ============================================================ 9th level
  {
    id: "astral_projection", name: "Astral Projection", level: 9, school: "necromancy", classes: ["cleric", "warlock", "wizard"],
    range: 10, target: "none", noCombat: true,
    text: "You and up to eight companions project your astral selves onto the Astral Plane, leaving your bodies in suspended animation, tethered by silver cords.",
    short: "Travel the Astral Plane.",
    fx: { color: "#c8b8ff", glow: "#ffffff", cast: "spiral", impact: "psychic", particle: "star" },
    blocked: () => "The Astral Plane lies beyond the reach of this tale.",
    outside: async (ctx) => s69_say(ctx, "Your silver cord tugs; the Astral Plane is closed to you here."),
  },
  {
    id: "foresight", name: "Foresight", level: 9, school: "divination", classes: ["bard", "druid", "warlock", "wizard"],
    range: "touch", target: "self", minutes: 480,
    text: "For 8 hours you see a moment into the future: you can't be surprised, you have advantage on attacks, ability checks and saving throws, and attacks against you have disadvantage.",
    short: "8 hours: advantage on everything.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "mind", impact: "glyph", glyph: "◈", particle: "star" },
    run: async (ctx) => {
      const all = ["str", "dex", "con", "int", "wis", "cha"];
      ctx.lasting({ minutes: 480, mods: { checkAdv: all, saveAdv: all, skillAdv: all } });
      s69_lastingStatus(ctx, "foresight");
      s69_say(ctx, "You see each moment a heartbeat before it comes. For 8 hours nothing takes you by surprise.");
    },
    outside: true,
  },
  {
    id: "gate", name: "Gate", level: 9, school: "conjuration", classes: ["cleric", "sorcerer", "wizard"],
    range: 60, target: "tile", conc: true, duration: 10, combatOnly: true,
    text: "A shimmering circular portal opens onto another plane for up to a minute. Here: you call a mighty extraplanar champion through it to fight beside you.",
    short: "Open a portal and call a champion.",
    fx: { color: "#ffd36b", glow: "#ffffff", cast: "rune", impact: "explode", zone: "glyph", particle: "rune" },
    run: async (ctx) => {
      if (!ctx.point) return;
      ctx.zone({ tiles: [ctx.point], style: "glyph", name: "Gate" });
      fxCircle(ctx.point.tx * TILE + TILE / 2, ctx.point.ty * TILE + TILE / 2, 36, ctx.fx, { runes: 12, life: 1.4 });
      const spot = freeTilesNear(ctx.point, 2)[0] || ctx.point;
      await ctx.summon({ name: "Planar Champion", hp: 120, ac: 18, attackBonus: 10, damage: [3, 8, 6], type: "radiant", speed: 40, flies: true, look: "celestial", creature: "celestial", saves: { str: 6, dex: 5, con: 6, int: 4, wis: 6, cha: 6 }, resist: ["radiant", "fire"], condImmune: ["charmed", "frightened"], lookOptions: { color: "#ffd36b", glow: "#ffffff" } }, spot);
      ctx.log("Through the gate strides a towering champion of another plane.");
    },
  },
  {
    id: "imprisonment", name: "Imprisonment", level: 9, school: "abjuration", classes: ["warlock", "wizard"],
    range: 30, target: "creature",
    text: "You bind a creature in a magical prison of your choosing: buried deep, chained, sealed in a gem, or in endless slumber. It makes a Wisdom save; on a failure it is gone from the fight until the spell is broken.",
    short: "WIS save or imprisoned forever.",
    fx: { color: "#8a7ab0", glow: "#e0d8ff", cast: "rune", impact: "chains", glyph: "⛓", particle: "rune" },
    run: async (ctx) => {
      await s69_saveEach(ctx, ctx.targets.filter((t) => t !== player), {
        ability: "wis",
        onFail: async (t) => {
          fxChains(t.x, t.y - 10, ctx.fx);
          await s69_removeFoe(ctx, t, `Chains of light drag ${ctx.nameOf(t)} away into its prison.`);
        },
      });
    },
  },
  {
    id: "mass_heal", name: "Mass Heal", level: 9, school: "evocation", classes: ["cleric"],
    range: 60, target: "none",
    text: "A flood of healing energy restores up to 700 hit points, divided as you like among you and your allies, and cures blindness, deafness and disease. No effect on undead or constructs.",
    short: "700 HP of healing shared among allies.",
    fx: { color: "#b8f0a0", glow: "#fffbe0", cast: "pray", area: "holy", impact: "heal", particle: "feather" },
    run: async (ctx) => {
      let pool = 700;
      const allies = [player, ...(ctx.inCombat ? allyFighters().map((f) => f.ent) : [])].filter((e) => !["undead", "construct"].includes(creatureType(e)));
      allies.sort((a, b) => (b.maxHp - b.hp) - (a.maxHp - a.hp));
      for (const ent of allies) {
        if (pool <= 0) break;
        if (ent === player && player.hp <= 0) continue;
        const want = Math.min(pool, ent.maxHp - ent.hp);
        spellFxImpact(ent, ctx.fx);
        s69_cure(ent, ["blinded", "deafened", "poisoned"]);
        if (want <= 0) continue;
        const healed = await ctx.heal(ent, want);
        pool -= healed;
        ctx.log(`Mass Heal restores ${healed} HP${ent === player ? "" : ` to ${ctx.nameOf(ent)}`}.`);
      }
      if (!ctx.inCombat) ctx.note("Warmth floods through you: every wound closes.");
    },
    outside: true,
  },
  {
    id: "meteor_swarm", name: "Meteor Swarm", level: 9, school: "evocation", classes: ["sorcerer", "wizard"],
    range: 1000, target: "point", area: { radius: 40 },
    text: "Four blazing orbs plunge down and burst in 40-ft spheres (you aim the first; the others fall on the foes it missed). Each creature caught makes a Dexterity save, taking 20d6 fire and 20d6 bludgeoning, or half on a success. No one is struck twice.",
    short: "Four 40-ft blasts: 20d6 fire + 20d6 bludgeoning.",
    fx: { color: "#ff5a1a", glow: "#ffd08a", cast: "storm", area: "meteor", impact: "explode", particle: "ember" },
    run: async (ctx) => {
      const struck = new Set(ctx.targets);
      for (let i = 0; i < 3; i += 1) {
        const next = ctx.foes().filter((f) => !struck.has(f))[0];
        if (!next) break;
        const tiles = sphereTiles(ctx.tileOf(next), 40).filter((t) => !combatTerrain(t.tx, t.ty).blocked);
        fxMeteor(next.x, next.y, ctx.fx);
        await ctx.wait(0.3);
        fxExplosion(next.x, next.y, TILE * 5, ctx.fx, { shake: 14 });
        for (const ent of creaturesOnTiles(tiles)) struck.add(ent);
      }
      const fire = await ctx.roll([20, 6], { type: "fire" });
      const crush = await ctx.roll([20, 6], { type: "bludgeoning" });
      for (const t of struck) {
        if (!ctx.alive(t)) continue;
        spellFxImpact(t, ctx.fx);
        const saved = ctx.save(t, "dex");
        const half = (n) => (saved ? Math.floor(n / 2) : n);
        const a = await ctx.hurt(t, half(fire), "fire", { quiet: true });
        const b = ctx.alive(t) ? await ctx.hurt(t, half(crush), "bludgeoning", { quiet: true }) : 0;
        ctx.log(`Meteor Swarm: ${ctx.nameOf(t)} ${saved ? "saves, takes" : "takes"} ${a} fire and ${b} bludgeoning.`);
      }
      await settleDyingFoes();
    },
  },
  {
    id: "power_word_heal", name: "Power Word Heal", level: 9, school: "evocation", classes: ["bard"],
    range: "touch", target: "creature", affects: "ally",
    text: "A word of healing restores all of a creature's hit points and ends charm, fear, paralysis and stun. A prone creature can stand at once.",
    short: "Full HP; ends charm, fear, paralysis, stun.",
    fx: { color: "#7ae0c8", glow: "#ffffff", cast: "song", impact: "heal", particle: "note" },
    run: async (ctx) => {
      for (const t of ctx.targets.length ? ctx.targets : [player]) {
        if (t === player ? player.hp <= 0 : !ctx.alive(t)) continue;
        if (["undead", "construct"].includes(ctx.type(t))) {
          ctx.log(`Power Word Heal has no effect on ${ctx.nameOf(t)}.`);
          continue;
        }
        spellFxImpact(t, ctx.fx);
        const healed = await ctx.heal(t, t.maxHp);
        s69_cure(t, ["charmed", "frightened", "paralyzed", "stunned", "prone"]);
        ctx.log(`Power Word Heal restores ${healed} HP${t === player ? "" : ` to ${ctx.nameOf(t)}`}.`);
      }
    },
    outside: true,
  },
  {
    id: "power_word_kill", name: "Power Word Kill", level: 9, school: "enchantment", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 60, target: "creature",
    text: "You speak a word that slays a creature with 100 hit points or fewer outright. A creature with more is unaffected.",
    short: "Slay a creature of 100 HP or fewer.",
    fx: { color: "#2a0a1a", glow: "#ff3a5a", cast: "dark", impact: "necrotic", glyph: "✝", particle: "skull" },
    run: async (ctx) => {
      for (const t of ctx.targets) {
        if (!ctx.alive(t)) continue;
        spellFxImpact(t, ctx.fx);
        const hp = t === player ? player.hp : t.hp;
        if (hp > 100) {
          ctx.log(`${ctx.nameOf(t)} has too much life left for the word to take.`);
          continue;
        }
        fxFlash("#3a0010", 0.35);
        await s69_kill(ctx, t, `${ctx.nameOf(t)} hears the word and dies.`);
      }
      await settleDyingFoes();
    },
  },
  {
    id: "prismatic_wall", name: "Prismatic Wall", level: 9, school: "abjuration", classes: ["wizard"],
    range: 60, target: "wall", area: { length: 90 }, duration: 100, minutes: 10, combatOnly: true,
    text: "A shimmering wall of seven colored layers, up to 90 ft long, stands for 10 minutes. Nothing can pass through it. Creatures within 20 ft of it when it appears make a Constitution save or are blinded for a minute.",
    short: "An impassable wall of light; blinds nearby.",
    fx: { color: "#ff9ad5", glow: "#ffffff", cast: "rune", area: "pattern", impact: "burst", zone: "pattern", particle: "star" },
    run: async (ctx) => {
      const open = ctx.tiles.filter((t) => !creaturesOnTiles([t]).length);
      ctx.zone({ tiles: open, blocks: true, style: "pattern", name: "Prismatic Wall" });
      const near = new Set();
      for (const t of ctx.tiles) for (const ent of creaturesOnTiles(sphereTiles(t, 20))) if (ent !== player) near.add(ent);
      await s69_saveEach(ctx, [...near], {
        ability: "con",
        onFail: async (t) => ctx.addStatus(t, "blinded", { castId: null, rounds: 10 }),
      });
      ctx.log("A dazzling wall of seven colors bars the way.");
    },
  },
  {
    id: "shapechange", name: "Shapechange", level: 9, school: "transmutation", classes: ["druid", "wizard"],
    range: "self", target: "self", conc: true, duration: 600, minutes: 60,
    text: "For up to an hour you take the form of a creature of a challenge no higher than your level, gaining its hit points, armor, natural weapons and resistances while keeping your mind. Here: a young red dragon, a stone giant, an earth elemental or a treant.",
    short: "Become a dragon, giant, elemental or treant.",
    fx: { color: "#d8a040", glow: "#fff2c0", cast: "rune", impact: "explode", particle: "spark" },
    run: async (ctx) => s69_takeForm(ctx, S69_MONSTERS, "shapechange", 60),
    outside: true,
  },
  {
    id: "storm_of_vengeance", name: "Storm of Vengeance", level: 9, school: "conjuration", classes: ["druid"],
    range: "self", target: "none", conc: true, duration: 10, combatOnly: true,
    text: "A churning storm cloud covers the battlefield for up to a minute, raging against your foes (you stand in its eye). Thunder (2d6 and deafened, Constitution save); then acid rain (1d6); then six lightning bolts (10d6, Dexterity save for half); then hail (2d6); then freezing wind and rain (1d6 cold) that make the ground hard going.",
    short: "A minute-long storm battering every foe.",
    fx: { color: "#5a6a9a", glow: "#e0f0ff", cast: "storm", area: "storm", impact: "lightning", zone: "storm", particle: "drop" },
    run: async (ctx) => {
      ctx.shared.round = 1;
      fxFlash("#e0f0ff", 0.3);
      fxShake(10);
      await s69_saveEach(ctx, ctx.foes(), {
        ability: "con", dice: [2, 6], type: "thunder",
        onFail: async (t) => ctx.addStatus(t, "deafened", { castId: null, rounds: 50 }),
      });
      s69_heroHook(ctx, { style: "storm", onStart: () => s69_stormRound(ctx) });
    },
  },
  {
    id: "time_stop", name: "Time Stop", level: 9, school: "transmutation", classes: ["sorcerer", "wizard"],
    range: "self", target: "self", combatOnly: true,
    text: "Time stops for everyone but you. You take 1d4+1 turns in a row. The spell ends at once if anything you do harms another creature.",
    short: "1d4+1 turns in a row.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "spiral", impact: "glyph", glyph: "⧗", particle: "rune" },
    run: async (ctx) => {
      const turns = ctx.dice(1, 4) + 1;
      fxFlash("#c8e0ff", 0.4);
      const others = allFighterEnts().filter((e) => e !== player);
      for (const ent of others) {
        ctx.addStatus(ent, "time_stop", {
          rounds: turns - 1, tick: "end", data: { endsOnDamage: true },
          onEnd: (who, status) => {
            if ((status.rounds || 0) > 0) removeStatusesByCast(ctx.castId);
          },
        });
      }
      ctx.log(`Time stops. You have ${turns} turns in a row (this one included).`);
    },
  },
  {
    id: "true_polymorph", name: "True Polymorph", level: 9, school: "transmutation", classes: ["bard", "warlock", "wizard"],
    range: 30, target: "creature", affects: "any", conc: true, duration: 600, minutes: 60,
    text: "You reshape a creature for up to an hour. An unwilling one makes a Wisdom save or becomes a harmless toad until the spell ends or it is hurt. Used on yourself, you take a mighty form (a dragon, giant, elemental or treant) with its hit points and weapons.",
    short: "Foe: WIS save or a toad. You: a mighty form.",
    fx: { color: "#8fc25a", glow: "#f0ffd0", cast: "rune", travel: "orb", impact: "charm", particle: "leaf" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      if (target === player) {
        await s69_takeForm(ctx, S69_MONSTERS, "shapechange", 60);
        return;
      }
      if (target.summon) {
        ctx.log(`${ctx.nameOf(target)} is bound to its own shape; the magic slides off.`);
        return;
      }
      await s69_saveEach(ctx, [target], {
        ability: "wis", travel: true,
        onFail: async (t) => {
          ctx.addStatus(t, "true_polymorph", { data: { endsOnDamage: true }, onEnd: (ent) => { delete ent.polymorphed; } });
          t.polymorphed = { type: "beast" };
          fxPuffs(t.x, t.y - 10, "#8fc25a", 10, 12, 14);
          ctx.log(`${ctx.nameOf(t)} shrinks into a bewildered toad.`);
        },
      });
    },
    outside: true,
  },
  {
    id: "true_resurrection", name: "True Resurrection", level: 9, school: "necromancy", classes: ["cleric", "druid"],
    range: "touch", target: "none", noCombat: true,
    text: "You bring back a creature dead up to 200 years, whole and hale, even with nothing left of its body.",
    short: "Restore someone long dead, whole.",
    fx: { color: "#fff7d0", glow: "#ffffff", cast: "pray", impact: "heal", glyph: "☥", particle: "star" },
    blocked: () => "No fallen companion lies here to raise.",
    outside: async (ctx) => s69_say(ctx, "No one here needs calling back."),
  },
  {
    id: "weird", name: "Weird", level: 9, school: "illusion", classes: ["wizard"],
    range: 120, target: "point", area: { radius: 30 }, selective: true, conc: true, duration: 10, combatOnly: true,
    text: "You fill the minds of foes in a 30-ft radius with their deepest fears. Each makes a Wisdom save or is frightened for up to a minute; at the end of each of its turns it saves again, taking 4d10 psychic on a failure and shaking the terror off on a success.",
    short: "WIS save or frightened, 4d10 psychic each turn.",
    fx: { color: "#6a2a8a", glow: "#e0a0ff", cast: "mind", area: "darkness", impact: "psychic", glyph: "☾", particle: "skull" },
    run: async (ctx) => {
      await s69_saveEach(ctx, ctx.targets, {
        ability: "wis",
        onFail: async (t) => {
          const fear = ctx.addStatus(t, "frightened", { name: "Phantasmal Terror" });
          if (!fear) return;
          s69_watch(ctx, t, {
            style: "darkness",
            onEnd: async (zone) => {
              if (!ctx.alive(t)) return;
              if (ctx.save(t, "wis", { label: "Weird: shake off the terror" })) {
                removeStatus(t, fear);
                removeZone(zone);
                ctx.log(`${ctx.nameOf(t)} shakes off its terror.`);
                return;
              }
              const dealt = await ctx.hurt(t, rollDicePlain(4, 10), "psychic");
              ctx.log(`Weird: ${ctx.nameOf(t)}'s nightmare tears at it for ${dealt} psychic.`);
            },
          });
        },
      });
    },
  },
  {
    id: "wish", name: "Wish", level: 9, school: "conjuration", classes: ["sorcerer", "wizard"],
    range: "self", target: "none",
    text: "The mightiest spell. Safest use: duplicate any spell of 8th level or lower, no slot needed. Or wish for one of the great effects: heal you and your allies completely and cure their ills, or grant resistance to a damage type for 8 hours. The great effects strain you: a 1 in 3 chance you can never cast Wish again.",
    short: "Copy a spell of 8th level or lower, or reshape reality.",
    fx: { color: "#ffd36b", glow: "#ffffff", cast: "rune", impact: "explode", glyph: "✪", particle: "star" },
    blocked: () => (player.magic?.wishLost || player.wishLost ?"The strain of a past Wish has cost you this spell forever." : ""),
    run: async (ctx) => {
      fxGlyph(player.x, player.y - 70, "✪", ctx.fx, { size: 34, life: 1.4 });
      const pick = await s69_menu("Wish", "What do you wish for?", [
        { value: "spell", label: "Duplicate a spell (8th level or lower)" },
        { value: "heal", label: "Heal everyone and cure all ills" },
        { value: "resist", label: "Resistance to a damage type (8 hours)" },
      ]);
      if (!pick) {
        ctx.log("You hold the wish unspoken, and the power ebbs away.");
        return;
      }
      if (pick === "spell") {
        await s69_wishSpell(ctx);
        return;
      }
      if (pick === "heal") {
        const everyone = [player, ...(ctx.inCombat ? allyFighters().map((f) => f.ent) : [])];
        for (const ent of everyone) {
          if (ent === player && player.hp <= 0) continue;
          spellFxImpact(ent, { color: "#9fe08a", glow: "#ffffff", impact: "heal" });
          await ctx.heal(ent, ent.maxHp);
          s69_cure(ent, S69_ILLS);
        }
        player.exhaustion = 0;
        updateHud();
        ctx.log("Reality bends: every wound closes and every ill lifts.");
      } else {
        const type = await s69_menu("Wish", "Resistance to which damage?", S69_DAMAGE_TYPES.map((t) => ({ value: t, label: t[0].toUpperCase() + t.slice(1) }))) || "fire";
        ctx.lasting({ minutes: 480, name: `Wish: ${type} resistance`, mods: { resist: [type] } });
        s69_lastingStatus(ctx, "wish", { name: `Resist ${type}`, mods: { resist: [type] } });
        if (ctx.inCombat) for (const f of allyFighters()) ctx.addStatus(f.ent, "wish", { castId: null, name: `Resist ${type}`, mods: { resist: [type] } });
        ctx.log(`Reality bends: for 8 hours ${type} can only half-harm you and your companions.`);
      }
      if (ctx.dice(1, 100) <= 33) {
        if (player.magic && typeof player.magic === "object") player.magic.wishLost = true;
        else player.wishLost = true;
        ctx.log("The strain is terrible. You feel the power of Wish slip away from you forever.");
        ctx.note("Wish is lost to you forever.");
      } else ctx.log("The strain leaves you shaking, but the power is still yours.");
    },
    outside: true,
  },
];

// ---------------------------------------------------------------- Spell-specific helpers

async function s69_eyebite(ctx, target) {
  if (!target || !ctx.alive(target) || target === player) return;
  const pick = await s69_menu("Eyebite", `What does your gaze do to ${ctx.nameOf(target)}?`, [
    { value: "asleep", label: "Asleep" },
    { value: "panicked", label: "Panicked" },
    { value: "sickened", label: "Sickened" },
  ]) || "asleep";
  spellFxImpact(target, ctx.fx);
  if (ctx.save(target, "wis")) {
    ctx.log(`${ctx.nameOf(target)} meets your gaze and shrugs it off.`);
    return;
  }
  if (pick === "asleep") {
    ctx.addStatus(target, "unconscious", { name: "Asleep", data: { endsOnDamage: true } });
    ctx.log(`${ctx.nameOf(target)} drops into a dead sleep.`);
  } else if (pick === "panicked") {
    ctx.addStatus(target, "frightened", { name: "Panicked" });
    ctx.log(`${ctx.nameOf(target)} panics and tries to flee from you.`);
  } else {
    ctx.addStatus(target, "eyebite_sickened", { save: { ability: "wis", dc: ctx.dc, when: "end" } });
    ctx.log(`${ctx.nameOf(target)} doubles over, sick to its core.`);
  }
}

async function s69_sunbeam(ctx, targets) {
  await s69_saveEach(ctx, targets, {
    ability: "con", dice: [6, 8], type: "radiant", dis: (t) => ["undead", "ooze"].includes(ctx.type(t)),
    onFail: async (t) => ctx.addStatus(t, "blinded", { rounds: 1, tick: "sourceStart" }),
  });
}

async function s69_swordStrike(ctx, target) {
  const sword = ctx.shared.sword;
  if (!target || !ctx.alive(target) || !sword || sword.hp <= 0) return;
  if (ctx.gap(sword, target) > 5) {
    const spot = freeTilesNear(ctx.tileOf(target), 8, 1).filter((t) => tileGap(t, ctx.tileOf(target)) === 1).sort((a, b) => tileGap(a, ctx.tileOf(sword)) - tileGap(b, ctx.tileOf(sword)))[0];
    if (spot) await placeEnt(sword, spot, { slide: true, time: 0.25 });
  }
  fxSlash(target.x, target.y - 20, ctx.fx, { size: 34 });
  const result = ctx.attackRoll(target, { melee: true, label: "Mordenkainen's Sword" });
  await ctx.wait(0.3);
  if (!result.hit) {
    ctx.log(`The sword misses ${ctx.nameOf(target)}.`);
    return;
  }
  spellFxImpact(target, ctx.fx);
  const total = await ctx.roll([3, 10], { type: "force", crit: result.crit });
  const dealt = await ctx.hurt(target, total, "force", { crit: result.crit });
  ctx.log(`${result.crit ? "Critical! " : ""}The sword cuts ${ctx.nameOf(target)} for ${dealt} force.`);
}

const S69_PRISM = [
  null,
  { name: "red", color: "#ff3a2a", type: "fire" },
  { name: "orange", color: "#ff9a2a", type: "acid" },
  { name: "yellow", color: "#ffe04a", type: "lightning" },
  { name: "green", color: "#4ad86a", type: "poison" },
  { name: "blue", color: "#4a8aff", type: "cold" },
  { name: "indigo", color: "#5a4ad8" },
  { name: "violet", color: "#b04ad8" },
];

async function s69_prismaticRay(ctx, target, ray, saved) {
  const info = S69_PRISM[ray];
  fxBeam(player.x, player.y - 22, target.x, target.y - 20, { color: info.color, glow: "#ffffff" }, { width: 5, life: 0.4 });
  if (info.type) {
    let amount = rollDicePlain(10, 6);
    if (saved) amount = Math.floor(amount / 2);
    const dealt = await ctx.hurt(target, amount, info.type, { quiet: true });
    ctx.log(`The ${info.name} ray ${saved ? "grazes" : "strikes"} ${ctx.nameOf(target)}: ${dealt} ${info.type}.`);
    return;
  }
  if (saved) {
    ctx.log(`${ctx.nameOf(target)} dodges the ${info.name} ray.`);
    return;
  }
  if (ray === 6) {
    s69_petrifyTrack(ctx, target, "prismatic_spray_indigo");
    ctx.log(`The indigo ray locks ${ctx.nameOf(target)} in place.`);
    return;
  }
  const blind = ctx.addStatus(target, "blinded", { name: "Violet Ray" });
  ctx.log(`The violet ray blinds ${ctx.nameOf(target)}.`);
  const hook = s69_heroHook(ctx, {
    style: "pattern",
    onStart: async (zone) => {
      removeZone(zone);
      if (!ctx.alive(target)) return;
      if (ctx.save(target, "wis", { label: "Violet ray" })) {
        if (blind) removeStatus(target, blind);
        ctx.log(`${ctx.nameOf(target)} blinks the violet light away.`);
      } else await s69_removeFoe(ctx, target, `The violet light swallows ${ctx.nameOf(target)}, carrying it to another plane.`);
    },
  });
  return hook;
}

const S69_SYMBOLS = {
  death: { label: "Death", ability: "con" },
  discord: { label: "Discord", ability: "con" },
  fear: { label: "Fear", ability: "wis" },
  hopelessness: { label: "Hopelessness", ability: "cha" },
  insanity: { label: "Insanity", ability: "int" },
  pain: { label: "Pain", ability: "con" },
  sleep: { label: "Sleep", ability: "wis" },
  stunning: { label: "Stunning", ability: "wis" },
};

async function s69_triggerSymbol(ctx, kind) {
  const info = S69_SYMBOLS[kind];
  const point = ctx.point;
  fxGlyph(point.tx * TILE + TILE / 2, point.ty * TILE, "⌬", ctx.fx, { size: 40, life: 1.4 });
  fxFlash(ctx.fx.glow, 0.3);
  appendCombatLog(`The Symbol of ${info.label} blazes!`);
  const victims = ctx.foes().filter((f) => entGapFeet(f, { x: point.tx * TILE + TILE / 2, y: point.ty * TILE + TILE / 2 }) <= 60);
  for (const t of victims) {
    if (!ctx.alive(t)) continue;
    if (kind === "death") {
      await s69_zoneHit(ctx, t, { ability: "con", dice: [10, 10], type: "necrotic", label: "Symbol of Death" });
      continue;
    }
    spellFxImpact(t, ctx.fx);
    if (ctx.save(t, info.ability, { label: `Symbol of ${info.label}` })) continue;
    const opts = { castId: null, rounds: 10 };
    if (kind === "discord") ctx.addStatus(t, "eyebite_sickened", { ...opts, name: "Discord", text: "Bickering: disadvantage on attacks and checks." });
    else if (kind === "fear") ctx.addStatus(t, "frightened", opts);
    else if (kind === "hopelessness") ctx.addStatus(t, "mass_suggestion", { ...opts, name: "Hopeless", text: "Overwhelmed by despair: it won't attack." });
    else if (kind === "insanity") ctx.addStatus(t, "incapacitated", { ...opts, name: "Insane" });
    else if (kind === "pain") ctx.addStatus(t, "incapacitated", { ...opts, name: "Wracked with Pain" });
    else if (kind === "sleep") ctx.addStatus(t, "unconscious", { ...opts, rounds: 100, name: "Magical Sleep", data: { endsOnDamage: true } });
    else if (kind === "stunning") ctx.addStatus(t, "stunned", opts);
    ctx.log(`${ctx.nameOf(t)} falls to the Symbol of ${info.label}.`);
  }
  await settleDyingFoes();
}

async function s69_teleportTo(ctx, place, familiar) {
  const [mishap, similar, off] = familiar ? [5, 13, 24] : [33, 43, 53];
  for (let tries = 0; tries < 6; tries += 1) {
    const roll = rollDicePlain(1, 100);
    if (roll <= mishap) {
      const dmg = Math.min(rollDicePlain(3, 10), Math.max(0, player.hp - 1));
      player.hp -= dmg;
      fxFloat(`-${dmg}`, "#ff7a62", player.x, player.y - 50, 20);
      updateHud();
      logEvent("Magic", `Teleport mishap (${roll}): the spell tears at you for ${dmg} force, and you try again.`);
      continue;
    }
    if (roll <= similar) {
      const other = getWorldNet().list.filter((s) => s !== place.s).sort((a, b) => Math.hypot(a.x - place.s.x, a.y - place.s.y) - Math.hypot(b.x - place.s.x, b.y - place.s.y))[0];
      if (other) {
        s69_travelToPlace({ s: other }, `Teleport (${roll}) lands you somewhere that looks like it: ${other.name}, not ${place.s.name}.`);
        return;
      }
    }
    if (roll <= off) {
      const miss = place.d * (rollDicePlain(1, 10) * rollDicePlain(1, 10)) / 100;
      const angle = Math.random() * Math.PI * 2;
      s69_travel(place.s.x + Math.cos(angle) * miss, place.s.y + Math.sin(angle) * miss, `Teleport (${roll}) drops you off target, ${s69_miles(miss).toFixed(1)} miles from ${place.s.name}.`);
      return;
    }
    s69_travelToPlace(place, `Teleport: you arrive at ${place.s.name}.`);
    return;
  }
  s69_travelToPlace(place, `Teleport: at last you arrive at ${place.s.name}.`);
}

async function s69_quake(ctx) {
  if (!combatState || combatState.resolved) return;
  fxShake(12);
  fxCracks(player.x, player.y + 20, 80, { color: "#3a2c1a", glow: ctx.fx.color }, { count: 8 });
  appendCombatLog("The ground heaves.");
  for (const ent of ctx.creaturesIn(ctx.shared.tiles || [])) {
    if (!ctx.alive(ent) || ent.flies || hasCondition(ent, "prone")) continue;
    if (!ctx.save(ent, "dex", { label: "Earthquake: keep your feet" })) {
      ctx.addStatus(ent, "prone", { castId: null });
      appendCombatLog(`${entName(ent)} ${ent === player ? "are" : "is"} thrown down.`);
    }
  }
}

async function s69_stormRound(ctx) {
  if (!combatState || combatState.resolved) return;
  ctx.shared.round += 1;
  const round = ctx.shared.round;
  const foes = ctx.foes();
  fxFlash("#c8d8f0", 0.2);
  if (round === 2) {
    appendCombatLog("Acid rain falls from the storm.");
    for (const f of foes) await s69_zoneHit(ctx, f, { dice: [1, 6], type: "acid", label: "Acid rain", impact: "acid" });
  } else if (round === 3) {
    appendCombatLog("Six bolts of lightning lance down.");
    const picks = foes.slice().sort(() => Math.random() - 0.5).slice(0, 6);
    for (const f of picks) {
      fxLightning(f.x + (Math.random() - 0.5) * 30, f.y - 200, f.x, f.y, ctx.fx, { forks: 3 });
      await s69_zoneHit(ctx, f, { ability: "dex", dice: [10, 6], type: "lightning", label: "Storm lightning", impact: "lightning" });
    }
  } else if (round === 4) {
    appendCombatLog("Hailstones hammer down.");
    for (const f of foes) await s69_zoneHit(ctx, f, { dice: [2, 6], type: "bludgeoning", label: "Hail", impact: "stone" });
  } else if (round <= 10) {
    if (!ctx.shared.gale) {
      ctx.shared.gale = true;
      const b = combatState.bounds;
      const tiles = [];
      for (let ty = b.y0; ty <= b.y1; ty += 1) for (let tx = b.x0; tx <= b.x1; tx += 1) tiles.push({ tx, ty });
      ctx.zone({ tiles, difficult: true, style: "storm", name: "Freezing gale" });
    }
    appendCombatLog("Freezing rain and gale-force wind lash the field.");
    for (const f of foes) await s69_zoneHit(ctx, f, { dice: [1, 6], type: "cold", label: "Freezing rain", impact: "frost" });
  }
  await settleDyingFoes();
}

// Wish: cast another spell of 8th level or lower without a slot.
async function s69_wishSpell(ctx) {
  const fight = ["power_word_stun", "sunburst", "incendiary_cloud", "dominate_monster", "finger_of_death", "chain_lightning", "heal", "holy_aura", "forcecage", "fireball"];
  const peace = ["teleport", "mordenkainens_magnificent_mansion", "heroes_feast", "mind_blank", "greater_restoration", "true_seeing", "find_the_path", "demiplane", "heal"];
  const ids = (ctx.inCombat ? fight : peace).filter((id) => {
    const spell = SPELLS[id];
    if (!spell || spell.level < 1 || spell.level > 8 || spell.cast === "reaction") return false;
    if (spell.blocked && spell.blocked({ spell }, spell.level)) return false;
    return ctx.inCombat ? !spell.noCombat : !spell.combatOnly;
  });
  if (!ids.length) {
    ctx.log("No spell answers the wish.");
    return;
  }
  const id = await s69_menu("Wish", "Which spell do you duplicate?", ids.slice(0, 9).map((spellId) => ({ value: spellId, label: `${SPELLS[spellId].name} (${SPELL_LEVEL_NAMES[SPELLS[spellId].level]})` })));
  const spell = id && SPELLS[id];
  if (!spell) {
    ctx.log("You let the wish go.");
    return;
  }
  ctx.log(`Your wish takes the shape of ${spell.name}.`);
  await performSpell({ ...ctx.entry, spell, ritual: false }, spell.level, {}, s69_autoChoice(spell));
}

// Spells that act both in and out of a fight keep their out-of-fight part in `outside`,
// but `run` is what the engine calls; route it.
for (const def of S69_SPELLS) {
  if (def.run && typeof def.outside === "function") {
    const inFight = def.run;
    const outside = def.outside;
    def.run = async (ctx) => (ctx.inCombat ? inFight(ctx) : outside(ctx));
  }
}

defineSpells(S69_SPELLS);
