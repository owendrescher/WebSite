"use strict";
// 2nd-level spells (2014 Player's Handbook). Descriptions are written fresh for this game.

registerStatus("barkskin", { name: "Barkskin", icon: "❦", color: "#9a7a48", text: "Skin as rough as bark: AC can't be lower than 16.", mods: { acMin: 16 } });
registerStatus("blur", { name: "Blurred", icon: "≋", color: "#b8b0ff", text: "Its outline swims: attacks against it have disadvantage.", mods: { attackedDis: "blurred" } });
registerStatus("branding_smite", { name: "Branding Smite", icon: "☼", color: "#ffe9a8", text: "Your next weapon hit burns with radiance and marks the target.", mods: {} });
registerStatus("branding_smite_mark", { name: "Branded", icon: "☼", color: "#ffe9a8", text: "Sheds dim light and can't become invisible.", mods: {} });
registerStatus("calm_emotions", { name: "Calmed", icon: "☾", color: "#9fd0e8", text: "Indifferent to the fight. Ends if it is hurt.", mods: { noActions: true } });
registerStatus("crown_of_madness", { name: "Crown of Madness", icon: "♛", color: "#c46bff", text: "Charmed: won't attack you, and lashes out at a creature you choose.", mods: { cantTarget: "source" } });
registerStatus("crown_of_madness_spent", { name: "Crowned fury spent", icon: "♛", color: "#c46bff", text: "Its action went into the attack you forced.", mods: { noActions: true }, tick: "end" });
registerStatus("enhance_ability", { name: "Enhance Ability", icon: "✦", color: "#ffd36b", text: "Advantage on checks with one ability.", mods: {} });
registerStatus("enlarge_reduce_enlarged", { name: "Enlarged", icon: "⇑", color: "#e0b457", text: "Twice as big: advantage on Strength checks and saves, +1d4 weapon damage.", mods: { saveAdv: ["str"] } });
registerStatus("enlarge_reduce_reduced", { name: "Reduced", icon: "⇓", color: "#b08a57", text: "Half as big: disadvantage on Strength checks and saves, −1d4 weapon damage.", mods: { saveDis: ["str"] } });
registerStatus("heat_metal", { name: "Searing Metal", icon: "♨", color: "#ff7a2f", text: "Clinging to red-hot metal: disadvantage on attacks and checks until the caster's next turn.", mods: { attackDis: "searing metal", checkDis: true }, tick: "sourceStart" });
registerStatus("heat_metal_disarmed", { name: "Disarmed", icon: "✋", color: "#ff9a5c", text: "Dropped its burning weapon and fights bare-handed for now.", mods: {}, tick: "end" });
registerStatus("levitate", { name: "Levitating", icon: "⇡", color: "#c8e0ff", text: "Hangs in the air and can't walk anywhere.", mods: { speedZero: true } });
registerStatus("magic_weapon", { name: "Magic Weapon", icon: "⚔", color: "#9ad8ff", text: "Your weapon is magical: a bonus to attack and damage rolls.", mods: {} });
registerStatus("melfs_acid_arrow", { name: "Acid Burn", icon: "☣", color: "#9fe04a", text: "Acid keeps eating at it until the end of its next turn.", mods: {}, tick: "end" });
registerStatus("mirror_image", { name: "Mirror Image", icon: "◈", color: "#b08cff", text: "Illusory duplicates draw attacks away from you.", mods: {} });
registerStatus("phantasmal_force", { name: "Phantasm", icon: "◎", color: "#c79bff", text: "Believes in an illusion only it can see, and is hurt by it each turn.", mods: {} });
registerStatus("protection_from_poison", { name: "Protection from Poison", icon: "⛨", color: "#8fd06a", text: "Resists poison and has advantage on Constitution saves.", mods: { resist: ["poison"], saveAdv: ["con"] } });
registerStatus("ray_of_enfeeblement", { name: "Enfeebled", icon: "↓", color: "#6a8a5a", text: "Its strength-based weapon attacks deal half damage.", mods: {} });
registerStatus("see_invisible", { name: "See Invisibility", icon: "◉", color: "#d8e8ff", text: "You see invisible creatures and things.", mods: {} });
registerStatus("spider_climb", { name: "Spider Climb", icon: "✳", color: "#8a7a9a", text: "Climbs walls and ceilings with free hands.", mods: {} });
registerStatus("suggestion", { name: "Following a Suggestion", icon: "❝", color: "#ff9ad5", text: "Stands down as you suggested. Ends if you or your allies hurt it.", mods: { noActions: true } });
registerStatus("warding_bond", { name: "Warding Bond", icon: "⚭", color: "#fff2b0", text: "+1 AC and saves, resistance to all damage; the caster takes the same damage it does.", mods: { acBonus: 1, saveBonus: 1, resist: "all" } });
registerStatus("alter_self", { name: "Natural Weapons", icon: "⚚", color: "#c98a5a", text: "Claws or fangs: +1 to hit and damage, and they count as magical.", mods: {} });

// ---------------------------------------------------------------- Helpers for this file

const s2_state = { attacker: null };

function s2_say(ctx, text) {
  ctx.log(text);
  ctx.note(text);
  fxParticles(player.x, player.y - 24, ctx.fx, 10, 16, 40);
}

// A buff on the hero that lasts by the clock (and survives the end of a fight).
function s2_heroBuff(ctx, info = {}) {
  const entry = ctx.lasting({ mods: info.mods || {}, name: info.name || ctx.spell.name, minutes: info.minutes });
  if (info.status) {
    const status = addStatus(player, info.status, { source: player, castId: ctx.castId, color: ctx.fx.color, quiet: !ctx.inCombat, ...(info.statusOpts || {}) });
    if (status) status.lasting = true;
  }
  const record = ctx.record();
  if (record) record.keepAfterFight = true;
  return entry;
}

// The townsfolk you are talking to, or the nearest one.
function s2_npc() {
  const npc = (typeof activeNpc !== "undefined" && activeNpc) || (typeof nearestNpc !== "undefined" && nearestNpc) || null;
  if (npc && typeof prepareNpc === "function") prepareNpc(npc);
  return npc;
}

// A villager's saving throw against your spell. Their stubbornness (dc) stands in for the ability.
function s2_npcSave(ctx, npc, ability, label) {
  const roll = 1 + Math.floor(Math.random() * 20);
  const bonus = Math.floor(((npc.dc || 12) - 10) / 2);
  const total = roll + bonus;
  const saved = total >= ctx.dc;
  showDiceRoll({ roll, bonus, total, dc: ctx.dc, success: !saved, label }, { reason: `${npc.name}: ${ability.toUpperCase()} save`, breakdown: `${roll}${modText(bonus)} = ${total} vs DC ${ctx.dc}` });
  return saved;
}

function s2_bearing(x, y) {
  const dx = x - player.x;
  const dy = y - player.y;
  const feet = Math.round((Math.hypot(dx, dy) / TILE) * GRID_FEET);
  const dirs = ["east", "southeast", "south", "southwest", "west", "northwest", "north", "northeast"];
  const dir = dirs[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
  if (feet < 15) return "right beside you";
  return `${feet >= 5280 ? `${(feet / 5280).toFixed(1)} miles` : `about ${feet} ft`} to the ${dir}`;
}

// Hostile creatures roaming near you (world or dungeon), nearest first.
function s2_hostilesNear(radius) {
  const out = [];
  if (gameMode === "dungeon" && typeof dungeonState !== "undefined" && dungeonState) {
    for (const hostile of dungeonState.hostiles || []) if (!hostile.defeated) out.push(hostile);
  } else if (gameMode === "world") {
    for (const key of visibleChunkKeys) {
      for (const hostile of chunks.get(key)?.hostiles || []) if (!hostile.defeated) out.push(hostile);
    }
  }
  return out.filter((h) => Math.hypot(h.x - player.x, h.y - player.y) <= radius)
    .sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y));
}

function s2_sitesNear(radius, test = () => true) {
  if (typeof sitesInCurrentArea !== "function") return [];
  return sitesInCurrentArea().filter((site) => !site.done && Math.hypot(site.x - player.x, site.y - player.y) <= radius && test(site))
    .sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y));
}

// Slides a summoned thing up to `feet` toward a square, stopping at walls and bodies.
async function s2_moveToward(ent, dest, feet) {
  const here = entTile(ent);
  const self = fighterOf(ent);
  let best = here;
  let bestGap = tileGap(here, dest);
  for (const tile of sphereTiles(here, feet)) {
    if (!tileFree(tile, self)) continue;
    const gap = tileGap(tile, dest);
    if (gap < bestGap || (gap === bestGap && tileGap(here, tile) < tileGap(here, best))) {
      best = tile;
      bestGap = gap;
    }
  }
  if (best.tx !== here.tx || best.ty !== here.ty) await placeEnt(ent, best, { slide: true, time: 0.3 });
  return best;
}

// Changes a creature's weapon damage while a status lasts, and puts it back afterwards.
function s2_shiftDamage(ent, status, delta) {
  if (!status || !Array.isArray(ent.damage)) return;
  status.data = { ...(status.data || {}), damage: [...ent.damage] };
  status.onEnd = (who, s) => {
    if (s.data?.damage) who.damage = s.data.damage;
  };
  ent.damage = [ent.damage[0], ent.damage[1], (ent.damage[2] || 0) + delta];
}

// Mirror Image: before a foe's attack on you lands, a duplicate may take it instead.
async function s2_mirrorIntercept(f, targetF) {
  const status = statusesOf(player).find((s) => s.id === "mirror_image" && (s.data?.images || 0) > 0);
  if (!status || !combatState || !fighterAlive(f)) return false;
  const images = status.data.images;
  const need = images >= 3 ? 6 : images === 2 ? 8 : 11;
  const pick = 1 + Math.floor(Math.random() * 20);
  if (pick < need) {
    appendCombatLog(`${f.ent.kind} picks the real you out of the images (${pick}, needed ${need}+ to fool it).`);
    return false;
  }
  await lungeAt(f, targetF, 13);
  const ac = 10 + abilityMod("dex");
  const roll = 1 + Math.floor(Math.random() * 20);
  const bonus = f.ent.attackBonus || 0;
  const total = roll + bonus;
  const hit = roll !== 1 && (roll === 20 || total >= ac);
  showDiceRoll({ roll, bonus, total, dc: ac, success: hit, label: "Mirror Image" }, { reason: `${f.ent.kind} attacks a duplicate`, breakdown: `${roll}${modText(bonus)} = ${total} vs AC ${ac}` });
  await combatWait(0.4);
  if (hit) {
    status.data.images -= 1;
    fxBurst(player.x + 20, player.y - 22, ["#b08cff", "#ffffff"], 16, 90);
    appendCombatLog(`${f.ent.kind} strikes one of your duplicates, which bursts into motes. ${status.data.images} left.`);
    if (status.data.images <= 0) removeStatus(player, status);
    else status.name = `Mirror Image (${status.data.images})`;
    updateCombatPanel();
  } else {
    appendCombatLog(`${f.ent.kind} lunges at one of your duplicates and misses.`);
  }
  return true;
}

// Ray of Enfeeblement halves the damage of a weakened creature's strength-based (melee) attacks.
function s2_enfeebled(amount) {
  const attacker = s2_state.attacker;
  if (!attacker || !hasStatus(attacker, "ray_of_enfeeblement")) return amount;
  if (typeof foeIsRanged === "function" && foeIsRanged(attacker)) return amount;
  const halved = Math.floor(amount / 2);
  if (combatState) appendCombatLog(`${attacker.kind} is enfeebled: its blow lands for half (${halved}).`);
  return halved;
}

// Warding Bond: the caster takes the same damage as the warded creature.
async function s2_wardingShare(ent, dealt) {
  const bond = statusesOf(ent).find((s) => s.id === "warding_bond" && s.source === player);
  if (!bond || player.hp <= 0) return;
  if (entGapFeet(player, ent) > 60) {
    removeStatus(ent, bond);
    if (combatState) appendCombatLog("Warding Bond snaps: you are too far apart.");
    return;
  }
  if (combatState) appendCombatLog(`Warding Bond: you share ${dealt} of the harm done to ${ent.kind}.`);
  await heroTakesSpellDamage(dealt, null, "Warding Bond");
  if (player.hp <= 0) removeStatus(ent, bond, { quiet: true });
}

// Small hooks into the combat code, installed once when this file loads.
(function s2_installHooks() {
  // Invisibility ends when you attack or cast a spell; both paths call breakHiding().
  if (typeof breakHiding === "function") {
    const original = breakHiding;
    breakHiding = function s2_breakHiding(...args) {
      for (const status of [...statusesOf(player)]) {
        if (status.data?.breakOnAct) {
          const castId = status.castId;
          removeStatus(player, status);
          if (combatState) appendCombatLog(`Your ${status.name.toLowerCase()} ends as you act.`);
          if (castId && !allFighterEnts().some((ent) => statusesOf(ent).some((s) => s.castId === castId))) endCast(castId, null);
        }
      }
      return original.apply(this, args);
    };
  }
  // Mirror Image, and remembering who is attacking (for Ray of Enfeeblement).
  if (typeof foeAttack === "function") {
    const original = foeAttack;
    foeAttack = async function s2_foeAttack(f, options = {}) {
      const targetF = options.target || combatState?.heroF;
      if (targetF?.hero && (await s2_mirrorIntercept(f, targetF))) return undefined;
      const previous = s2_state.attacker;
      s2_state.attacker = f.ent;
      try {
        return await original.call(this, f, options);
      } finally {
        s2_state.attacker = previous;
      }
    };
  }
  if (typeof heroTakesHit === "function") {
    const original = heroTakesHit;
    heroTakesHit = function s2_heroTakesHit(rawDamage, type) {
      return original.call(this, s2_enfeebled(rawDamage), type);
    };
  }
  if (typeof hurtCreature === "function") {
    const original = hurtCreature;
    hurtCreature = async function s2_hurtCreature(ent, amount, type, options = {}) {
      let value = amount;
      if (ent !== player && s2_state.attacker && options.label === s2_state.attacker.kind) value = s2_enfeebled(value);
      const dealt = await original.call(this, ent, value, type, options);
      if (dealt > 0 && ent !== player && combatState) await s2_wardingShare(ent, dealt);
      return dealt;
    };
  }
})();

async function s2_daggers(ctx, ent) {
  if (!ctx.alive(ent)) return;
  fxSlash(ent.x, ent.y - 20, ctx.fx, { size: 26, angle: Math.random() * 3 });
  fxSlash(ent.x, ent.y - 16, ctx.fx, { size: 20, angle: -Math.random() * 3 });
  const amount = ctx.dice(4 + 2 * ctx.upcast, 4);
  const dealt = await ctx.hurt(ent, amount, "slashing");
  ctx.log(`Cloud of Daggers shreds ${ctx.nameOf(ent)} for ${dealt}.`);
}

async function s2_moonburn(ctx, ent) {
  if (!ctx.alive(ent)) return;
  fxPillar(ent.x, ent.y + 10, ctx.fx, { width: 30, height: 200, life: 0.6 });
  const saved = ctx.save(ent, "con");
  let amount = ctx.dice(2 + ctx.upcast, 10);
  if (saved) amount = Math.floor(amount / 2);
  const dealt = await ctx.hurt(ent, amount, "radiant");
  ctx.log(`Moonbeam sears ${ctx.nameOf(ent)}: ${saved ? "saves, takes" : "fails, takes"} ${dealt} radiant.`);
}

async function s2_sphereBurn(ctx, ent, how) {
  if (!ctx.alive(ent) || ent === ctx.shared.sphere) return;
  fxParticles(ent.x, ent.y - 10, { color: "#ff7a2f", glow: "#ffd08a", particle: "ember" }, 14, 14, 80);
  const saved = ctx.save(ent, "dex");
  let amount = ctx.dice(2 + ctx.upcast, 6);
  if (saved) amount = Math.floor(amount / 2);
  const dealt = await ctx.hurt(ent, amount, "fire");
  ctx.log(`Flaming Sphere ${how} ${ctx.nameOf(ent)}: ${saved ? "saves, takes" : "fails, takes"} ${dealt} fire.`);
}

async function s2_spiritStrike(ctx, target) {
  if (!target || !ctx.alive(target)) return;
  const weapon = ctx.shared.weapon;
  if (weapon) faceToward?.(weapon, target.x, target.y);
  const result = ctx.attackRoll(target, { melee: true, label: "Spiritual Weapon" });
  fxSlash(target.x, target.y - 22, ctx.fx, { size: 34, angle: -0.9 });
  await ctx.wait(0.35);
  if (!result.hit) {
    combatSound("miss");
    actorDodge(target);
    ctx.log(`The spiritual weapon swings at ${ctx.nameOf(target)} and misses.`);
    return;
  }
  spellFxImpact(target, ctx.fx);
  const total = await ctx.roll([1 + Math.floor(ctx.upcast / 2), 8], { type: "force", crit: result.crit, flat: ctx.mod });
  const dealt = await ctx.hurt(target, total, "force", { crit: result.crit });
  ctx.log(`${result.crit ? "Critical! " : ""}Spiritual Weapon strikes ${ctx.nameOf(target)} for ${dealt} force.`);
}

async function s2_heat(ctx, target) {
  if (!target || !ctx.alive(target)) return;
  spellFxImpact(target, ctx.fx);
  const total = await ctx.roll([2 + ctx.upcast, 8], { type: "fire" });
  const dealt = await ctx.hurt(target, total, "fire");
  ctx.log(`Heat Metal sears ${ctx.nameOf(target)} for ${dealt} fire.`);
  if (!ctx.alive(target)) return;
  const saved = ctx.save(target, "con", { label: "Heat Metal: let go?" });
  await ctx.wait(0.3);
  if (!saved && !hasStatus(target, "heat_metal_disarmed")) {
    const status = addStatus(target, "heat_metal_disarmed", { source: player, rounds: 2, castId: null });
    s2_shiftDamage(target, status, 0);
    if (status && Array.isArray(target.damage)) target.damage = [1, 4, Math.max(0, abilityModOf(target, "str"))];
    ctx.log(`${ctx.nameOf(target)} flings away the glowing weapon and fights bare-handed.`);
    ctx.endCast("Heat Metal ends: nothing hot is left in its grip.");
    return;
  }
  ctx.addStatus(target, "heat_metal", { rounds: 1, castId: null, tick: "sourceStart" });
  ctx.log(`${ctx.nameOf(target)} clings to the searing metal: disadvantage on attacks and checks until your next turn.`);
}

async function s2_webCatch(ctx, ent) {
  if (!ctx.alive(ent)) return;
  if (statusesOf(ent).some((s) => s.id === "restrained" && s.castId === ctx.castId)) return;
  const saved = ctx.save(ent, "dex");
  if (saved) {
    ctx.log(`${ctx.nameOf(ent)} picks a way through the webs.`);
    return;
  }
  ctx.addStatus(ent, "restrained", { name: "Webbed", data: { escape: ctx.dc, escapeAbility: "str" } });
  ctx.log(`${ctx.nameOf(ent)} ${ent === player ? "are" : "is"} stuck fast in the webs.`);
}

async function s2_gust(ctx, ent) {
  if (!ctx.alive(ent) || ent === player) return;
  const saved = ctx.save(ent, "str");
  if (saved) {
    ctx.log(`${ctx.nameOf(ent)} leans into the gale and holds its ground.`);
    return;
  }
  const moved = await ctx.push(ent, 15, { from: ctx.shared.origin || entTile(player) });
  ctx.log(`The wind hurls ${ctx.nameOf(ent)} back ${moved} ft.`);
}

// Gust of Wind scatters clouds, fog and gas it blows through.
function s2_disperse(ctx, tiles) {
  const keys = new Set(tiles.map((t) => `${t.tx},${t.ty}`));
  for (const zone of [...(combatState?.zones || [])]) {
    if (zone.castId === ctx.castId) continue;
    const style = zone.style || zone.ctx?.fx?.zone || "";
    if (!["fog", "cloud", "poison", "insects"].includes(style)) continue;
    if (zoneTilesList(zone).some((t) => keys.has(`${t.tx},${t.ty}`))) {
      removeZone(zone);
      ctx.log(`The gale tears ${zone.name || "the cloud"} apart.`);
    }
  }
}

const S2_ABILITY_BOONS = [
  { value: "con", label: "Bear's Endurance (CON)", name: "Bear's Endurance" },
  { value: "str", label: "Bull's Strength (STR)", name: "Bull's Strength" },
  { value: "dex", label: "Cat's Grace (DEX)", name: "Cat's Grace" },
  { value: "cha", label: "Eagle's Splendor (CHA)", name: "Eagle's Splendor" },
  { value: "int", label: "Fox's Cunning (INT)", name: "Fox's Cunning" },
  { value: "wis", label: "Owl's Wisdom (WIS)", name: "Owl's Wisdom" },
];

// ---------------------------------------------------------------- The spells

defineSpells([
  {
    id: "aid", name: "Aid", level: 2, school: "abjuration", classes: ["cleric", "paladin"],
    range: 30, target: "creatures", affects: "ally", count: 3, minutes: 480,
    text: "Up to three creatures are bolstered for 8 hours: each one's hit point maximum and current hit points rise by 5. Each slot level above 2nd adds another 5.",
    short: "Up to 3 allies: +5 max and current HP, 8 hours.",
    fx: { color: "#ffe08a", glow: "#fffbe0", cast: "pray", impact: "heal", particle: "star", glyph: "✚" },
    onLastingEnd: (entry) => {
      player.maxHp = Math.max(1, player.maxHp - (entry.mods?.maxHp || 0));
      player.hp = Math.min(player.hp, player.maxHp);
      updateHud();
    },
    run: async (ctx) => {
      const bonus = 5 + 5 * ctx.upcast;
      const targets = ctx.targets.length ? ctx.targets : [player];
      for (const target of targets) {
        if (!ctx.alive(target)) continue;
        spellFxImpact(target, ctx.fx);
        if (target === player) {
          const old = (player.activeSpells || []).find((entry) => entry.id === "aid");
          if (old) player.maxHp -= old.mods?.maxHp || 0;
          ctx.lasting({ mods: { maxHp: bonus }, name: `Aid (+${bonus} HP)` });
          player.maxHp += bonus;
          player.hp = Math.min(player.maxHp, player.hp + bonus);
          updateHud();
        } else {
          target.maxHp += bonus;
          target.hp += bonus;
          fxFloat(`+${bonus} max HP`, "#ffe08a", target.x, target.y - 56, 15);
        }
        ctx.log(`Aid: ${ctx.nameOf(target)} ${target === player ? "gain" : "gains"} ${bonus} hit points and maximum hit points.`);
      }
      if (ctx.inCombat) updateCombatPanel();
    },
  },
  {
    id: "alter_self", name: "Alter Self", level: 2, school: "transmutation", classes: ["sorcerer", "wizard"],
    range: "self", target: "self", conc: true, minutes: 60,
    text: "For up to an hour you reshape your body in one of three ways: gills and webbed hands for swimming, a new face and voice, or claws and fangs that strike as magical weapons with +1 to hit and damage. You can switch forms during the spell.",
    short: "Swim form, a new look, or magic natural weapons.",
    fx: { color: "#c98a5a", glow: "#ffe0c0", cast: "spiral", impact: "glyph", glyph: "⚚", particle: "spark" },
    run: async (ctx) => {
      const pick = await askReaction({
        title: "Alter Self", free: true,
        text: "How do you reshape yourself?",
        options: [{ value: "weapons", label: "Natural Weapons" }, { value: "appearance", label: "Change Appearance" }, { value: "aquatic", label: "Aquatic Adaptation" }],
      }) || (ctx.inCombat ? "weapons" : "appearance");
      spellFxImpact(player, ctx.fx);
      if (pick === "weapons") {
        s2_heroBuff(ctx, { name: "Alter Self (natural weapons)", status: "alter_self", statusOpts: { mods: { weaponHit: { attackBonus: 1, dice: [1, 1], color: "#c98a5a", kinds: ["weapon"] } } } });
        s2_say(ctx, "Claws and fangs sprout: your strikes gain +1 to hit and damage and count as magical.");
      } else if (pick === "appearance") {
        s2_heroBuff(ctx, { name: "Alter Self (new face)", mods: { skillAdv: ["deception"] } });
        s2_say(ctx, "Your face, voice and build shift into someone else's: advantage on Deception while it lasts.");
      } else {
        s2_heroBuff(ctx, { name: "Alter Self (gills)", mods: { skillAdv: ["athletics"] } });
        s2_say(ctx, "Gills open at your neck and your fingers web: you breathe water and swim with ease (advantage on Athletics).");
      }
    },
  },
  {
    id: "animal_messenger", name: "Animal Messenger", level: 2, school: "enchantment", classes: ["bard", "druid", "ranger"],
    range: 30, target: "none", ritual: true, noCombat: true, minutes: 1440,
    text: "A Tiny beast carries a message of up to 25 words to a place you describe, covering about 50 miles a day. It lasts 24 hours, plus 48 more for each slot level above 2nd.",
    short: "A small animal carries your message.",
    fx: { color: "#c8a070", glow: "#fff0d0", cast: "nature", particle: "feather" },
    outside: async (ctx) => {
      fxGlyph(player.x + 24, player.y - 50, "❦", ctx.fx, { life: 1.6, size: 22 });
      const hours = 24 + 48 * ctx.upcast;
      s2_say(ctx, `A sparrow lands on your finger, listens to your message, and wings away. It will search for ${hours} hours.`);
    },
  },
  {
    id: "arcane_lock", name: "Arcane Lock", level: 2, school: "abjuration", classes: ["wizard"],
    range: "touch", target: "none", noCombat: true,
    text: "A door, window, gate or chest you touch is magically locked until dispelled. You and those you name can open it; anyone else needs to beat it by 10 more than usual to break or pick it.",
    short: "Magically seal a door or chest.",
    fx: { color: "#7cc8ff", glow: "#e0f4ff", cast: "rune", particle: "rune" },
    outside: async (ctx) => {
      const where = gameMode === "tavern" ? "the door of your rented room" : gameMode === "dungeon" ? "the chamber door behind you" : "your pack's clasp";
      s2_say(ctx, `Golden runes flow across ${where} and set like wax: it opens only for you.`);
    },
  },
  {
    id: "augury", name: "Augury", level: 2, school: "divination", classes: ["cleric"],
    range: "self", target: "none", ritual: true, noCombat: true,
    text: "You ask whether a course of action in the next half hour will go well, and receive an omen: weal, woe, weal and woe, or nothing.",
    short: "Omen: weal, woe, both, or nothing.",
    fx: { color: "#f0d080", glow: "#ffffff", cast: "pray", particle: "rune" },
    outside: async (ctx) => {
      const near = TILE * 120;
      let danger = false;
      let reward = false;
      if (gameMode === "dungeon" && typeof dungeonState !== "undefined" && dungeonState) {
        danger = dungeonState.hostiles.some((h) => !h.defeated);
        reward = !!dungeonState.chest && !dungeonState.chest.opened;
      } else {
        danger = s2_hostilesNear(near).length > 0;
        reward = s2_sitesNear(near).length > 0 || activeQuests.some((q) => !q.completed && Math.hypot(q.x - player.x, q.y - player.y) <= near);
      }
      const omen = danger && reward ? "Weal and woe" : danger ? "Woe" : reward ? "Weal" : "Nothing";
      const sign = { "Weal and woe": "The bones fall half bright, half black.", Woe: "The sticks scatter and one snaps.", Weal: "The stones settle in a smiling arc.", Nothing: "The omens are still; nothing hinges on the next half hour." }[omen];
      s2_say(ctx, `${sign} Omen: ${omen.toLowerCase()}.`);
    },
  },
  {
    id: "barkskin", name: "Barkskin", level: 2, school: "transmutation", classes: ["druid", "ranger"],
    range: "touch", target: "creature", affects: "ally", conc: true, minutes: 60,
    text: "A willing creature's skin turns rough and bark-like for up to an hour: its AC can't be lower than 16, whatever armor it wears.",
    short: "AC can't drop below 16 (1 hour).",
    fx: { color: "#9a7a48", glow: "#d8c090", cast: "nature", impact: "vines", particle: "leaf" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      spellFxImpact(target, ctx.fx);
      if (target === player) s2_heroBuff(ctx, { mods: { acMin: 16 } });
      else ctx.addStatus(target, "barkskin");
      ctx.log(`Barkskin: ${ctx.nameOf(target)} ${target === player ? "have" : "has"} AC of at least 16.`);
      if (!ctx.inCombat) ctx.note("Bark creeps over your skin: your AC is at least 16 for the next hour.");
      updateHud();
    },
  },
  {
    id: "beast_sense", name: "Beast Sense", level: 2, school: "divination", classes: ["druid", "ranger"],
    range: "touch", target: "none", ritual: true, conc: true, minutes: 60, noCombat: true,
    text: "You touch a willing beast and borrow its senses for up to an hour, seeing and hearing what it does.",
    short: "See through a beast's eyes; scout the land.",
    fx: { color: "#b08a5a", glow: "#fff0c0", cast: "nature", particle: "feather" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { skillAdv: ["perception"] } });
      let found = 0;
      if (gameMode === "world" && typeof revealMapAround === "function") found = revealMapAround(player.x, player.y, 2);
      const threats = s2_hostilesNear(TILE * 60);
      const seen = threats.length ? ` It spots ${threats.length === 1 ? threats[0].kind : `${threats.length} hostile creatures`} ${s2_bearing(threats[0].x, threats[0].y)}.` : " It sees nothing hunting nearby.";
      s2_say(ctx, `A hawk lends you its eyes.${found ? ` ${found} new place${found === 1 ? "" : "s"} marked on your map.` : ""}${seen} (Advantage on Perception while it lasts.)`);
    },
  },
  {
    id: "blindness_deafness", name: "Blindness/Deafness", level: 2, school: "necromancy", classes: ["bard", "cleric", "sorcerer", "wizard"],
    range: 30, target: "creatures", count: 1, duration: 10,
    text: "A foe must make a Constitution save or be struck blind (the spell can deafen instead, which matters little in a fight) for 1 minute. It repeats the save at the end of each of its turns. One more target per slot level above 2nd.",
    short: "CON save or blinded for 1 minute.",
    fx: { color: "#4a4a5a", glow: "#a8a8c0", cast: "dark", travel: "wave", impact: "shadow", particle: "skull", glyph: "◌" },
    save: { ability: "con", condition: { id: "blinded", rounds: 10, repeat: "end" } },
    upcast: { targets: 1 },
  },
  {
    id: "blur", name: "Blur", level: 2, school: "illusion", classes: ["sorcerer", "wizard"],
    range: "self", target: "self", conc: true, duration: 10, combatOnly: true,
    text: "Your body wavers and smears for up to a minute: attacks against you have disadvantage, unless the attacker doesn't rely on sight.",
    short: "Attacks against you have disadvantage.",
    fx: { color: "#b8b0ff", glow: "#ffffff", cast: "spiral", impact: "wind", particle: "star" },
    status: { id: "blur" },
  },
  {
    id: "branding_smite", name: "Branding Smite", level: 2, school: "evocation", classes: ["paladin"],
    range: "self", target: "self", cast: "bonus", conc: true, duration: 10, combatOnly: true,
    text: "The next time you hit with a weapon attack, it deals an extra 2d6 radiant, and the target glows: it can't become invisible while the spell lasts. +1d6 per slot level above 2nd.",
    short: "Next weapon hit: +2d6 radiant, target can't hide.",
    fx: { color: "#ffd97a", glow: "#ffffff", cast: "pray", impact: "radiant", glyph: "☼" },
    quietStatus: true,
    status: (ctx) => ({
      id: "branding_smite",
      data: { spellId: "branding_smite" },
      mods: {
        weaponHit: {
          dice: [2 + ctx.upcast, 6], type: "radiant", once: true, color: "#c8a040", kinds: ["weapon"],
          onHit: async (c2, target, status) => {
            if (!target || target.hp <= 0) return;
            if (hasCondition(target, "invisible")) removeStatus(target, "invisible");
            addStatus(target, "branding_smite_mark", { source: player, castId: status.castId, color: "#ffe9a8" });
            fxPillar(target.x, target.y, { color: "#ffd97a", glow: "#ffffff" }, { width: 20, height: 140, life: 0.6 });
            appendCombatLog(`${target.kind} is branded with light and can't turn invisible.`);
          },
        },
      },
    }),
    effect: async (ctx) => ctx.log("Your weapon glows with a brand of holy light, waiting for the next hit."),
  },
  {
    id: "calm_emotions", name: "Calm Emotions", level: 2, school: "enchantment", classes: ["bard", "cleric"],
    range: 60, target: "point", affects: "any", area: { radius: 20 }, conc: true, duration: 10, minutes: 1,
    text: "Humanoids in a 20-ft sphere make a Charisma save. Allies may let it wash over them, ending any charm or fear. A foe that fails stops caring about the fight; the calm breaks if it is hurt.",
    short: "CHA save: humanoids stand down; ends charm and fear.",
    fx: { color: "#9fd0e8", glow: "#ffffff", cast: "mind", area: "water", impact: "charm", particle: "bubble" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        const npc = s2_npc();
        if (!npc) {
          s2_say(ctx, "A hush settles over you. Your nerves quiet down.");
          return;
        }
        if (npc.attitude >= 2) {
          s2_say(ctx, `${npc.name} already seems at ease; the calm changes little.`);
          return;
        }
        if (s2_npcSave(ctx, npc, "cha", "Calm Emotions")) {
          s2_say(ctx, `${npc.name} bristles and shakes off the calm.`);
          return;
        }
        npc.attitude = 2;
        logEvent("Attitude", `${npc.name} is now ${ATTITUDES[npc.attitude]} toward you.`);
        s2_say(ctx, `${npc.name}'s anger drains away; they're willing to hear you out.`);
        return;
      }
      for (const target of ctx.targets) {
        if (!ctx.alive(target)) continue;
        if (ctx.isAlly(target)) {
          const eased = ["charmed", "frightened"].filter((id) => hasStatus(target, id));
          for (const id of eased) removeStatus(target, id);
          if (eased.length) ctx.log(`Calm Emotions eases ${ctx.nameOf(target)}: no longer ${eased.join(" or ")}.`);
          continue;
        }
        if (ctx.type(target) !== "humanoid") {
          ctx.log(`Calm Emotions has no hold on ${ctx.nameOf(target)}.`);
          continue;
        }
        spellFxImpact(target, ctx.fx);
        const saved = ctx.save(target, "cha", { tags: ["charm"] });
        await ctx.wait(0.25);
        if (saved) {
          ctx.log(`${ctx.nameOf(target)} keeps its fury.`);
          continue;
        }
        ctx.addStatus(target, "calm_emotions", { data: { endsOnDamage: true } });
        ctx.log(`${ctx.nameOf(target)} lowers its weapon, suddenly indifferent to the fight.`);
      }
    },
  },
  {
    id: "cloud_of_daggers", name: "Cloud of Daggers", level: 2, school: "conjuration", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 60, target: "point", affects: "any", area: { size: 5 }, conc: true, duration: 10, combatOnly: true,
    text: "Spinning daggers fill a 5-ft cube for up to a minute. A creature takes 4d4 slashing when it enters the cube for the first time on a turn or starts its turn there. +2d4 per slot level above 2nd.",
    short: "5-ft cube: 4d4 slashing on entering or starting there.",
    fx: { color: "#d8dce8", glow: "#ffffff", cast: "rune", area: "spikes", zone: "spikes", particle: "spark" },
    run: async (ctx) => {
      ctx.zone({ tiles: ctx.tiles, style: "spikes", onEnter: (ent) => s2_daggers(ctx, ent) });
      ctx.log("A whirl of conjured daggers hangs in the air.");
    },
  },
  {
    id: "continual_flame", name: "Continual Flame", level: 2, school: "evocation", classes: ["cleric", "wizard"],
    range: "touch", target: "none", noCombat: true, minutes: 525600,
    text: "A heatless flame as bright as a torch springs from an object you touch. It burns until dispelled and can be covered but not smothered.",
    short: "A torch-bright flame that never goes out.",
    fx: { color: "#ffb347", glow: "#fff2c0", cast: "flare", particle: "ember" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { light: 2.1 }, minutes: 525600 });
      s2_say(ctx, "A cold, steady flame blooms on your gear. It will not go out.");
    },
  },
  {
    id: "cordon_of_arrows", name: "Cordon of Arrows", level: 2, school: "transmutation", classes: ["ranger"],
    range: 5, target: "tile", lasts: true, combatOnly: true,
    text: "You plant four arrows in the ground. When a foe comes within 30 ft of them for the first time on a turn, or ends its turn there, an arrow flies at it: Dexterity save or 1d6 piercing. Two more arrows per slot level above 2nd.",
    short: "Arrows guard a 30-ft area: DEX save or 1d6.",
    fx: { color: "#b8946a", glow: "#fff0c0", cast: "nature", zone: "arcane", particle: "spark", glyph: "↟" },
    run: async (ctx) => {
      ctx.shared.ammo = 4 + 2 * ctx.upcast;
      const center = ctx.point || entTile(player);
      const tiles = ctx.sphere(center, 30).filter((t) => !combatTerrain(t.tx, t.ty).blocked);
      const cx = center.tx * TILE + TILE / 2;
      const cy = center.ty * TILE + TILE / 2;
      fxGlyph(cx, cy - 10, "↟", ctx.fx, { life: 1.4, size: 24 });
      const shoot = async (ent, zone) => {
        if (ctx.shared.ammo <= 0 || !ctx.alive(ent)) return;
        ctx.shared.ammo -= 1;
        fxBeam(cx, cy - 10, ent.x, ent.y - 20, ctx.fx, { width: 2, life: 0.3 });
        await ctx.wait(0.15);
        const saved = ctx.save(ent, "dex");
        if (saved) ctx.log(`An arrow from the cordon whistles past ${ctx.nameOf(ent)}.`);
        else {
          const dealt = await ctx.hurt(ent, ctx.dice(1, 6), "piercing");
          ctx.log(`An arrow from the cordon hits ${ctx.nameOf(ent)} for ${dealt}.`);
        }
        if (ctx.shared.ammo <= 0) {
          ctx.log("The last arrow of the cordon is spent.");
          removeZone(zone);
        }
      };
      ctx.zone({ tiles, affects: "foes", style: "arcane", color: "#5a4a30", onStart: async () => {}, onEnter: shoot, onEnd: shoot });
      ctx.log(`${ctx.shared.ammo} enchanted arrows stand ready in the ground.`);
    },
  },
  {
    id: "crown_of_madness", name: "Crown of Madness", level: 2, school: "enchantment", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 120, target: "creature", conc: true, duration: 10, combatOnly: true,
    text: "A humanoid makes a Wisdom save or is charmed, a twisted crown on its brow. Before it moves each turn, it must attack a creature you choose within its reach. It repeats the save at the end of each of its turns. You must spend your action each turn to keep control, or the spell ends.",
    short: "WIS save: a humanoid turns on its own side.",
    fx: { color: "#c46bff", glow: "#f0d8ff", cast: "mind", travel: "wave", impact: "charm", glyph: "♛", zone: "glyph" },
    only: (ent) => creatureType(ent) === "humanoid",
    onlyText: "Only a humanoid can wear the crown.",
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      if (ctx.type(target) !== "humanoid") {
        ctx.log(`Crown of Madness has no hold on ${ctx.nameOf(target)}.`);
        return;
      }
      await spellFxTravel(ctx, target, false, true);
      spellFxImpact(target, ctx.fx);
      const saved = ctx.save(target, "wis", { tags: ["charm"] });
      await ctx.wait(0.4);
      if (saved) {
        ctx.log(`${ctx.nameOf(target)} tears the crown from its mind.`);
        return;
      }
      ctx.shared.maintained = true;
      ctx.addStatus(target, "crown_of_madness", {
        save: { ability: "wis", dc: ctx.dc, when: "end" },
        onEnd: () => {
          if (ctx.shared.ended) return;
          ctx.shared.ended = true;
          ctx.endCast("The crown of madness shatters.");
        },
      });
      ctx.zone({
        anchor: target, radius: 0, includeCenter: true, style: "glyph",
        onStart: async (ent) => {
          if (ent !== target || !ctx.alive(target)) return;
          if (!ctx.shared.maintained) {
            ctx.shared.ended = true;
            ctx.endCast("You let control slip, and the crown of madness fades.");
            return;
          }
          ctx.shared.maintained = false;
          const self = fighterOf(target);
          const victims = aliveFoeFighters().filter((f) => f !== self && fighterGap(f, self) <= 1).sort((a, b) => a.ent.hp - b.ent.hp);
          if (!victims.length) {
            appendCombatLog(`${target.kind} snarls under the crown, but no one of its own is within reach.`);
            return;
          }
          appendCombatLog(`The crown drives ${target.kind} to attack ${victims[0].ent.kind}!`);
          await foeAttack(self, { target: victims[0] });
          if (ctx.alive(target)) addStatus(target, "crown_of_madness_spent", { source: player, rounds: 1, castId: null, quiet: true });
        },
      });
      ctx.log(`A jagged crown flickers onto ${ctx.nameOf(target)}'s head.`);
    },
    sustain: {
      cost: "action", label: "Maintain Crown of Madness", icon: "♛",
      text: "Spend your action to keep the crowned creature under control.",
      blocked: (ctx) => (ctx.shared.maintained ? "Already in your grip this round." : ""),
      run: async (ctx) => {
        ctx.shared.maintained = true;
        ctx.log("You tighten your grip on the crowned mind.");
      },
    },
  },
  {
    id: "darkness", name: "Darkness", level: 2, school: "evocation", classes: ["sorcerer", "warlock", "wizard"],
    range: 60, target: "point", affects: "any", area: { radius: 15 }, conc: true, duration: 100, combatOnly: true,
    text: "Magical darkness fills a 15-ft-radius sphere for up to 10 minutes. Darkvision can't see through it, and ordinary light can't light it. Nothing sees into or across it.",
    short: "15-ft sphere of magical darkness that blocks sight.",
    fx: { color: "#20102c", glow: "#6a4a9a", cast: "dark", area: "darkness", zone: "darkness", particle: "skull" },
    run: async (ctx) => {
      ctx.zone({ tiles: ctx.tiles, blocksSight: true, style: "darkness" });
      ctx.log("Inky darkness swallows the area. No sight passes through it.");
    },
  },
  {
    id: "darkvision", name: "Darkvision", level: 2, school: "transmutation", classes: ["druid", "ranger", "sorcerer", "wizard"],
    range: "touch", target: "self", minutes: 480,
    text: "For 8 hours a willing creature can see in the dark out to 60 ft.",
    short: "See in the dark for 8 hours.",
    fx: { color: "#7a9a6a", glow: "#d8ffc8", cast: "rune", impact: "glyph", glyph: "◉" },
    run: async (ctx) => {
      s2_heroBuff(ctx, { mods: { darkvision: true } });
      spellFxImpact(player, ctx.fx);
      s2_say(ctx, "Shadows thin and grey out: you see in the dark for the next 8 hours.");
    },
  },
  {
    id: "detect_thoughts", name: "Detect Thoughts", level: 2, school: "divination", classes: ["bard", "sorcerer", "wizard"],
    range: "self", target: "none", conc: true, duration: 10, minutes: 1, noCombat: true,
    text: "For up to a minute you can read the surface thoughts of a creature you can see within 30 ft, then try to probe deeper: it makes a Wisdom save, and on a failure you learn what it truly feels and hides.",
    short: "Read surface thoughts; probe for secrets.",
    fx: { color: "#c8a0ff", glow: "#ffffff", cast: "mind", particle: "rune" },
    outside: async (ctx) => {
      const npc = s2_npc();
      if (!npc) {
        const minds = s2_hostilesNear(TILE * 6);
        s2_say(ctx, minds.length ? `You brush ${minds.length} hostile mind${minds.length === 1 ? "" : "s"} close by: hunger and menace.` : "You reach out, but there are no minds close enough to read.");
        return;
      }
      ctx.log(`Surface thoughts of ${npc.name}: ${String(npc.mood || "wary").toLowerCase()}, and preoccupied with ${npc.hook || "the day's work"}.`);
      if (s2_npcSave(ctx, npc, "wis", "Detect Thoughts: probe")) {
        s2_say(ctx, `${npc.name} feels you pressing in and closes their mind. They look at you sharply.`);
        if (typeof shiftAttitude === "function") shiftAttitude(npc, -1);
        return;
      }
      npc.readAdv = true;
      s2_say(ctx, `Deeper down, ${npc.name} ${npc.secret || "hides nothing of note"}. You know exactly how to talk to them now.`);
    },
  },
  {
    id: "enhance_ability", name: "Enhance Ability", level: 2, school: "transmutation", classes: ["bard", "cleric", "druid", "sorcerer"],
    range: "touch", target: "creatures", affects: "ally", count: 1, conc: true, minutes: 60,
    text: "A creature you touch gains advantage on checks with one ability for up to an hour. Bear's Endurance (Constitution) also grants 2d6 temporary hit points. One more creature per slot level above 2nd.",
    short: "Advantage on one ability's checks; Bear: +2d6 temp HP.",
    fx: { color: "#ffd36b", glow: "#fff7dc", cast: "spiral", impact: "glyph", glyph: "✦", particle: "star" },
    upcast: { targets: 1 },
    run: async (ctx) => {
      const pick = await askReaction({ title: "Enhance Ability", free: true, text: "Which gift?", options: S2_ABILITY_BOONS.map((b) => ({ value: b.value, label: b.label })) }) || "con";
      const boon = S2_ABILITY_BOONS.find((b) => b.value === pick) || S2_ABILITY_BOONS[0];
      const targets = ctx.targets.length ? ctx.targets : [player];
      for (const target of targets) {
        if (!ctx.alive(target)) continue;
        spellFxImpact(target, ctx.fx);
        if (target === player) s2_heroBuff(ctx, { name: boon.name, mods: { checkAdv: [boon.value] } });
        else ctx.addStatus(target, "enhance_ability", { name: boon.name });
        if (boon.value === "con") {
          const temp = ctx.dice(2, 6);
          ctx.tempHp(target, temp);
          ctx.log(`${boon.name}: ${ctx.nameOf(target)} ${target === player ? "gain" : "gains"} ${temp} temporary hit points.`);
        }
        ctx.log(`${boon.name}: advantage on ${boon.value.toUpperCase()} checks for ${ctx.nameOf(target)}.`);
      }
      if (!ctx.inCombat) ctx.note(`${boon.name}: advantage on ${boon.value.toUpperCase()} checks for the next hour.`);
      updateHud();
    },
  },
  {
    id: "enlarge_reduce", name: "Enlarge/Reduce", level: 2, school: "transmutation", classes: ["sorcerer", "wizard"],
    range: 30, target: "creature", affects: "any", conc: true, duration: 10, minutes: 1,
    text: "For up to a minute a creature doubles in size (advantage on Strength checks and saves, +1d4 weapon damage) or shrinks to half (disadvantage on Strength checks and saves, −1d4 weapon damage). An unwilling target makes a Constitution save.",
    short: "Grow: +1d4 damage, STR advantage. Shrink a foe: the reverse.",
    fx: { color: "#e0b457", glow: "#fff2c0", cast: "rune", travel: "ray", impact: "force", glyph: "⇕" },
    run: async (ctx) => {
      const target = ctx.inCombat ? ctx.targets[0] : player;
      if (!target || !ctx.alive(target)) return;
      const defaultPick = ctx.isAlly(target) ? "enlarge" : "reduce";
      const pick = await askReaction({ title: "Enlarge/Reduce", free: true, text: `Grow or shrink ${ctx.nameOf(target)}?`, options: defaultPick === "enlarge" ? [{ value: "enlarge", label: "Enlarge" }, { value: "reduce", label: "Reduce" }] : [{ value: "reduce", label: "Reduce" }, { value: "enlarge", label: "Enlarge" }] }) || defaultPick;
      if (!ctx.inCombat) {
        if (pick === "enlarge") s2_heroBuff(ctx, { name: "Enlarged", mods: { checkAdv: ["str"], saveAdv: ["str"] } });
        else s2_heroBuff(ctx, { name: "Reduced", mods: { skillAdv: ["stealth"] } });
        s2_say(ctx, pick === "enlarge" ? "You swell to twice your height: advantage on Strength checks and saves for a minute." : "You shrink to half your size, small enough to slip unnoticed (advantage on Stealth).");
        return;
      }
      await spellFxTravel(ctx, target, false, true);
      spellFxImpact(target, ctx.fx);
      if (!ctx.isAlly(target)) {
        const saved = ctx.save(target, "con");
        await ctx.wait(0.35);
        if (saved) {
          ctx.log(`${ctx.nameOf(target)} resists the change.`);
          return;
        }
      }
      if (pick === "enlarge") {
        if (target === player) ctx.addStatus(player, "enlarge_reduce_enlarged", { mods: { saveAdv: ["str"], weaponHit: { dice: [1, 4], color: "#e0b457", kinds: ["weapon"] } } });
        else s2_shiftDamage(target, ctx.addStatus(target, "enlarge_reduce_enlarged"), 2);
        ctx.log(`${ctx.nameOf(target)} ${target === player ? "swell" : "swells"} to twice normal size.`);
      } else {
        const status = ctx.addStatus(target, "enlarge_reduce_reduced");
        if (target !== player) s2_shiftDamage(target, status, -2);
        ctx.log(`${ctx.nameOf(target)} ${target === player ? "shrink" : "shrinks"} to half size.`);
      }
    },
  },
  {
    id: "enthrall", name: "Enthrall", level: 2, school: "enchantment", classes: ["bard", "warlock"],
    range: 60, target: "none", minutes: 1, noCombat: true,
    text: "You weave a captivating speech. Listeners within range make a Wisdom save; those who fail have trouble noticing anyone but you for a minute. Creatures you are fighting save with advantage.",
    short: "Rivet a listener's attention on you.",
    fx: { color: "#ff9ad5", glow: "#fff0f8", cast: "song", particle: "note" },
    outside: async (ctx) => {
      const npc = s2_npc();
      if (!npc) {
        s2_say(ctx, "You give a stirring speech to no one in particular.");
        return;
      }
      if (s2_npcSave(ctx, npc, "wis", "Enthrall")) {
        s2_say(ctx, `${npc.name} listens politely but keeps their wits about them.`);
        return;
      }
      ctx.lasting({ mods: { skillAdv: ["sleight", "stealth"] } });
      s2_say(ctx, `${npc.name} hangs on your every word and notices nothing else: advantage on Sleight of Hand and Stealth for the next minute.`);
    },
  },
  {
    id: "find_steed", name: "Find Steed", level: 2, school: "conjuration", classes: ["paladin"],
    range: 30, target: "none", minutes: 10080,
    text: "You summon a loyal spirit in the form of a warhorse. It fights beside you and carries you on the road, and it stays until it drops to 0 hit points or you dismiss it.",
    short: "Summon a warhorse spirit to ride and fight.",
    fx: { color: "#e8e0c8", glow: "#fff7dc", cast: "pray", particle: "star" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { speedBonus: 20 }, minutes: 10080, name: "Find Steed (mounted)" });
        s2_say(ctx, "A shining warhorse trots out of the air and kneels for you. You ride on (+20 ft speed).");
        return;
      }
      const fighter = await ctx.summon({ name: "Steed", hp: 19, ac: 11, attackBonus: 6, damage: [2, 6, 4], type: "bludgeoning", speed: 60, look: "steed", creature: "fey", saves: { str: 4, dex: 1, con: 1, int: -2, wis: 1, cha: -2 } });
      ctx.log(fighter ? "Your steed answers the call and charges in." : "There is no room for your steed to appear.");
    },
  },
  {
    id: "find_traps", name: "Find Traps", level: 2, school: "divination", classes: ["cleric", "druid", "ranger"],
    range: 120, target: "none", noCombat: true,
    text: "You sense any trap within 120 ft that you can see, and learn the general nature of its danger, though not exactly where it is.",
    short: "Sense traps within 120 ft.",
    fx: { color: "#e0c070", glow: "#ffffff", cast: "pray", particle: "rune" },
    outside: async (ctx) => {
      const traps = s2_sitesNear(TILE * 24, (site) => (typeof siteOptions === "function" ? siteOptions(site) : site.options || []).some((o) => o.trap));
      if (!traps.length) {
        s2_say(ctx, "You feel no hidden menace within 120 ft.");
        return;
      }
      const kinds = [...new Set(traps.flatMap((site) => siteOptions(site).filter((o) => o.trap).map((o) => `${o.trap.text.toLowerCase()}${o.trap.type ? ` (${o.trap.type})` : ""}`)))];
      s2_say(ctx, `A prickle of warning: ${traps.length} trap${traps.length === 1 ? "" : "s"} nearby. Danger of ${kinds.join(", ")}.`);
    },
  },
  {
    id: "flame_blade", name: "Flame Blade", level: 2, school: "evocation", classes: ["druid"],
    range: "self", target: "self", cast: "bonus", conc: true, duration: 100, minutes: 10,
    text: "A fiery scimitar forms in your hand for up to 10 minutes and lights the area. Use your action to slash with it: a melee spell attack for 3d6 fire. +1d6 for every two slot levels above 2nd.",
    short: "Fiery blade: melee spell attack, 3d6 fire.",
    fx: { color: "#ff6a1a", glow: "#ffd08a", cast: "flare", impact: "flame", particle: "ember", glyph: "⚔" },
    run: async (ctx) => {
      fxGlyph(player.x + 16, player.y - 40, "⚔", ctx.fx, { life: 1.2, size: 28 });
      if (!ctx.inCombat) {
        ctx.lasting({ mods: { light: 1.8 } });
        s2_say(ctx, "A blade of fire leaps into your hand, lighting the way.");
        return;
      }
      ctx.log("A scimitar of fire flares in your hand. Use your action to strike with it.");
    },
    sustain: {
      cost: "action", label: "Flame Blade: slash", icon: "⚔", target: "creature", range: 5, affects: "foe",
      text: "Melee spell attack with the fiery scimitar: 3d6 fire.",
      run: async (ctx, choice) => {
        const target = choice.targets?.[0];
        if (!target || !ctx.alive(target)) return;
        const result = ctx.attackRoll(target, { melee: true, label: "Flame Blade" });
        fxSlash(target.x, target.y - 20, ctx.fx, { size: 30, angle: -0.6 });
        await ctx.wait(0.35);
        if (!result.hit) {
          combatSound("miss");
          actorDodge(target);
          ctx.log(`The flame blade sweeps past ${ctx.nameOf(target)}.`);
          return;
        }
        spellFxImpact(target, ctx.fx);
        const total = await ctx.roll([3 + Math.floor(ctx.upcast / 2), 6], { type: "fire", crit: result.crit });
        const dealt = await ctx.hurt(target, total, "fire", { crit: result.crit });
        ctx.log(`${result.crit ? "Critical! " : ""}Flame Blade cuts ${ctx.nameOf(target)} for ${dealt} fire.`);
      },
    },
  },
  {
    id: "flaming_sphere", name: "Flaming Sphere", level: 2, school: "conjuration", classes: ["druid", "wizard"],
    range: 60, target: "tile", conc: true, duration: 10, combatOnly: true,
    text: "A 5-ft ball of fire appears for up to a minute. Any creature that ends its turn within 5 ft of it makes a Dexterity save: 2d6 fire, half on a save. As a bonus action you can roll it up to 30 ft; if it rams a creature, that creature makes the save too. +1d6 per slot level above 2nd.",
    short: "Rolling fire ball: DEX save, 2d6 fire nearby.",
    fx: { color: "#ff7a2f", glow: "#ffd08a", cast: "flare", zone: "flames", particle: "ember" },
    run: async (ctx) => {
      const fighter = await ctx.summon({
        name: "Flaming Sphere", hp: 999, ac: 99, look: "sphere", noAttack: true, commanded: true, act: async () => {},
        creature: "construct", immune: ["all"], condImmune: Object.keys(CONDITIONS), speed: 0,
      }, ctx.point);
      if (!fighter) {
        ctx.log("There is no room for the sphere.");
        return;
      }
      fighter.ent.untargetable = true;
      ctx.shared.sphere = fighter.ent;
      ctx.zone({ anchor: fighter.ent, radius: 5, style: "flames", onEnd: (ent) => s2_sphereBurn(ctx, ent, "scorches") });
      ctx.log("A roaring sphere of flame rolls into being.");
    },
    sustain: {
      cost: "bonus", label: "Roll the Flaming Sphere", icon: "●", target: "point", area: { size: 5 }, range: 120, affects: "any",
      text: "Roll the sphere up to 30 ft. Pick a creature to ram it.",
      blocked: (ctx) => (ctx.shared.sphere && ctx.alive(ctx.shared.sphere) ? "" : "The sphere is gone."),
      run: async (ctx, choice) => {
        const sphere = ctx.shared.sphere;
        if (!sphere || !ctx.alive(sphere) || !choice.point) return;
        const victim = (choice.targets || []).find((ent) => ent !== sphere);
        const tile = await s2_moveToward(sphere, choice.point, 30);
        if (victim && tileGap(tile, entTile(victim)) <= 1) {
          fxExplosion(victim.x, victim.y - 16, 30, ctx.fx, { shake: 4 });
          await s2_sphereBurn(ctx, victim, "rams");
        } else ctx.log("The flaming sphere rolls across the ground.");
      },
    },
  },
  {
    id: "gentle_repose", name: "Gentle Repose", level: 2, school: "necromancy", classes: ["cleric", "wizard"],
    range: "touch", target: "none", ritual: true, noCombat: true, minutes: 14400,
    text: "You protect a corpse from decay for 10 days and keep it from rising as undead. Days under this spell don't count toward time limits on raising the dead.",
    short: "Preserve a body for 10 days.",
    fx: { color: "#b8c8d0", glow: "#ffffff", cast: "pray", particle: "rune" },
    outside: async (ctx) => s2_say(ctx, "A pale frost of stillness settles over the remains. They will neither rot nor rise for ten days."),
  },
  {
    id: "gust_of_wind", name: "Gust of Wind", level: 2, school: "evocation", classes: ["druid", "sorcerer", "wizard"],
    range: "self", target: "line", affects: "any", area: { length: 60, width: 10 }, conc: true, duration: 10, combatOnly: true,
    text: "A 60-ft by 10-ft line of strong wind blasts from you for up to a minute. A creature that starts its turn in it must make a Strength save or be pushed 15 ft along the line; moving through it is slow going. It scatters gas and fog. As a bonus action you can turn it.",
    short: "Line of wind: STR save or pushed 15 ft.",
    fx: { color: "#d8e8f0", glow: "#ffffff", cast: "storm", area: "wind", zone: "wind", impact: "wind" },
    run: async (ctx) => {
      ctx.shared.origin = entTile(player);
      ctx.shared.zone = ctx.zone({ tiles: ctx.tiles, style: "wind", difficult: true, onStart: (ent) => s2_gust(ctx, ent) });
      s2_disperse(ctx, ctx.tiles);
      ctx.log("A howling gale tears out from you.");
    },
    sustain: {
      cost: "bonus", label: "Turn the gust", icon: "≋", target: "line", area: { length: 60, width: 10 }, range: 60, affects: "any",
      text: "Point the wind in a new direction.",
      run: async (ctx, choice) => {
        if (!ctx.shared.zone || !choice.tiles?.length) return;
        ctx.shared.origin = entTile(player);
        moveZone(ctx.shared.zone, choice.tiles);
        fxTiles(choice.tiles, ctx.fx, { style: "wind", origin: { x: player.x, y: player.y } });
        s2_disperse(ctx, choice.tiles);
        ctx.log("You turn the gale.");
      },
    },
  },
  {
    id: "heat_metal", name: "Heat Metal", level: 2, school: "transmutation", classes: ["bard", "druid"],
    range: 60, target: "creature", conc: true, duration: 10, combatOnly: true,
    text: "Metal a creature holds or wears glows red-hot for up to a minute: 2d8 fire now, and again as a bonus action on each later turn. It makes a Constitution save or drops its weapon; if it keeps hold, it has disadvantage on attacks and checks until your next turn. +1d8 per slot level above 2nd.",
    short: "2d8 fire each turn; drop it or suffer disadvantage.",
    fx: { color: "#ff4a1a", glow: "#ffb070", cast: "rune", impact: "flame", particle: "ember", glyph: "♨" },
    only: (ent) => creatureType(ent) === "humanoid" || /Skeleton|Wight|Bandit/.test(ent.kind || ""),
    onlyText: "It carries no metal to heat.",
    run: async (ctx) => {
      const target = ctx.targets[0];
      ctx.shared.target = target;
      ctx.shared.castSerial = combatState?.turnSerial;
      await s2_heat(ctx, target);
    },
    sustain: {
      cost: "bonus", label: "Heat Metal: sear again", icon: "♨",
      text: "The metal flares again: 2d8 fire.",
      blocked: (ctx) => (!ctx.shared.target || !ctx.alive(ctx.shared.target) ? "Nothing left to heat." : combatState?.turnSerial === ctx.shared.castSerial ? "From your next turn." : ""),
      run: async (ctx) => s2_heat(ctx, ctx.shared.target),
    },
  },
  {
    id: "hold_person", name: "Hold Person", level: 2, school: "enchantment", classes: ["bard", "cleric", "druid", "sorcerer", "warlock", "wizard"],
    range: 60, target: "creatures", count: 1, conc: true, duration: 10,
    text: "A humanoid makes a Wisdom save or is paralyzed for up to a minute. It repeats the save at the end of each of its turns. One more humanoid per slot level above 2nd.",
    short: "WIS save or a humanoid is paralyzed.",
    fx: { color: "#e0d06a", glow: "#fff8c0", cast: "mind", travel: "chain", impact: "chains", glyph: "⚡" },
    only: (ent) => creatureType(ent) === "humanoid",
    onlyText: "Only a humanoid can be held.",
    save: { ability: "wis", only: (ctx, target) => ctx.type(target) === "humanoid", condition: { id: "paralyzed", rounds: 10, repeat: "end" } },
    upcast: { targets: 1 },
  },
  {
    id: "invisibility", name: "Invisibility", level: 2, school: "illusion", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: "touch", target: "creatures", affects: "ally", count: 1, conc: true, minutes: 60,
    text: "A creature you touch turns invisible for up to an hour, with everything it carries. The spell ends for it when it attacks or casts a spell. One more creature per slot level above 2nd.",
    short: "Invisible until you attack or cast.",
    fx: { color: "#9ac0f0", glow: "#ffffff", cast: "spiral", impact: "shadow", particle: "star" },
    upcast: { targets: 1 },
    run: async (ctx) => {
      const targets = ctx.targets.length ? ctx.targets : [player];
      for (const target of targets) {
        if (!ctx.alive(target)) continue;
        fxSwirl(target.x, target.y - 16, ctx.fx, { radius: 26, inward: true, life: 0.6 });
        if (target === player) s2_heroBuff(ctx, { mods: { skillAdv: ["stealth", "sleight"] }, status: "invisible", statusOpts: { data: { breakOnAct: true } } });
        else ctx.addStatus(target, "invisible", { data: { breakOnAct: true } });
        ctx.log(`${ctx.nameOf(target)} ${target === player ? "fade" : "fades"} from sight.`);
      }
      if (!ctx.inCombat) ctx.note("You fade from sight. Attacking or casting a spell will reveal you.");
    },
  },
  {
    id: "knock", name: "Knock", level: 2, school: "transmutation", classes: ["bard", "sorcerer", "wizard"],
    range: 60, target: "none", noCombat: true,
    text: "With a loud knock heard 300 ft away, a stuck or locked door, chest, gate or shackle you can see springs open.",
    short: "A loud knock opens a lock or stuck thing.",
    fx: { color: "#e0b457", glow: "#fff2c0", cast: "rune", particle: "spark" },
    outside: async (ctx) => {
      fxShake(4);
      const site = typeof nearestSkillSite === "function" ? nearestSkillSite() : null;
      const options = site ? siteOptions(site) : [];
      const option = options.find((o) => /lock/i.test(o.label || "")) || options.find((o) => /force|smash|pry/i.test(o.label || ""));
      if (!site || !option) {
        s2_say(ctx, "KNOCK. The sound echoes, but nothing nearby is locked or stuck.");
        return;
      }
      ctx.log(`KNOCK. ${site.title} springs open.`);
      openSkillSite(site);
      attemptSiteOption(site, { ...option, free: true, needsItem: undefined, passive: false });
    },
  },
  {
    id: "lesser_restoration", name: "Lesser Restoration", level: 2, school: "abjuration", classes: ["bard", "cleric", "druid", "paladin", "ranger"],
    range: "touch", target: "creature", affects: "ally",
    text: "You touch a creature and end one disease or one condition on it: blinded, deafened, paralyzed or poisoned.",
    short: "End blinded, deafened, paralyzed or poisoned.",
    fx: { color: "#9fe08a", glow: "#ffffff", cast: "pray", impact: "heal", particle: "bubble" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      spellFxImpact(target, ctx.fx);
      const status = statusesOf(target).find((s) => ["paralyzed", "poisoned", "blinded", "deafened"].includes(s.id));
      if (!status) {
        s2_say(ctx, `${target === player ? "You feel" : `${ctx.nameOf(target)} feels`} clean and whole; there was nothing to cure.`);
        return;
      }
      removeStatus(target, status);
      ctx.log(`Lesser Restoration: ${ctx.nameOf(target)} ${target === player ? "are" : "is"} no longer ${status.name.toLowerCase()}.`);
      if (!ctx.inCombat) ctx.note(`You are no longer ${status.name.toLowerCase()}.`);
    },
  },
  {
    id: "levitate", name: "Levitate", level: 2, school: "transmutation", classes: ["sorcerer", "wizard"],
    range: 60, target: "creature", affects: "any", conc: true, duration: 100, minutes: 10,
    text: "A creature rises up to 20 ft and hangs there for up to 10 minutes; it can only move by pushing off walls or ceilings. An unwilling target makes a Constitution save. A foe adrift in the air can't reach anyone on the ground.",
    short: "Lift a creature 20 ft; CON save if unwilling.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "spiral", travel: "wave", impact: "wind", glyph: "⇡" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        ctx.lasting({ name: "Levitating" });
        s2_say(ctx, "You drift up off the ground and hang in the air, reaching ledges and rooftops at will.");
        return;
      }
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      await spellFxTravel(ctx, target, false, true);
      spellFxImpact(target, ctx.fx);
      if (!ctx.isAlly(target)) {
        const saved = ctx.save(target, "con");
        await ctx.wait(0.35);
        if (saved) {
          ctx.log(`${ctx.nameOf(target)} stays planted on the ground.`);
          return;
        }
        const ranged = typeof foeIsRanged === "function" && foeIsRanged(target);
        ctx.addStatus(target, "levitate", ranged ? {} : { name: "Levitating (out of reach)", mods: { speedZero: true, noActions: true } });
        ctx.log(`${ctx.nameOf(target)} floats helplessly into the air${ranged ? "" : ", its weapon swinging at nothing"}.`);
        return;
      }
      ctx.addStatus(target, "levitate");
      ctx.log(`${ctx.nameOf(target)} ${target === player ? "rise" : "rises"} into the air.`);
    },
  },
  {
    id: "locate_animals_or_plants", name: "Locate Animals or Plants", level: 2, school: "divination", classes: ["bard", "druid", "ranger"],
    range: "self", target: "none", ritual: true, noCombat: true,
    text: "Name a kind of beast or plant. You learn the direction and distance to the nearest one within 5 miles.",
    short: "Find the nearest beast or useful plant.",
    fx: { color: "#8fc25a", glow: "#e6ffb0", cast: "nature", particle: "leaf" },
    outside: async (ctx) => {
      const radius = TILE * ((5 * 5280) / GRID_FEET);
      const plants = s2_sitesNear(radius, (site) => (siteOptions(site) || []).some((o) => o.skill === "nature" || /herb|leaf|moonmint|mushroom/i.test(`${o.label} ${o.ok || ""}`)));
      const beasts = s2_hostilesNear(radius).filter((h) => (typeof FOE_LOOKS !== "undefined" && FOE_LOOKS[baseFoeKind(h.kind)]?.kind === "beast") || /Wolf|Bear|Boar|Dog|Hound/.test(h.kind));
      const parts = [];
      if (plants.length) parts.push(`useful plants at ${plants[0].title.replace(/^(A|An|The) /, "the ")}, ${s2_bearing(plants[0].x, plants[0].y)}`);
      if (beasts.length) parts.push(`${beasts[0].kind.toLowerCase()} ${s2_bearing(beasts[0].x, beasts[0].y)}`);
      s2_say(ctx, parts.length ? `The land answers: ${parts.join("; ")}.` : "Nothing of note grows or roams within five miles that you can sense.");
    },
  },
  {
    id: "locate_object", name: "Locate Object", level: 2, school: "divination", classes: ["bard", "cleric", "druid", "paladin", "ranger", "wizard"],
    range: "self", target: "none", conc: true, minutes: 10, noCombat: true,
    text: "For up to 10 minutes you sense the direction of an object you're familiar with, or the nearest of a kind of object, within 1,000 ft. Lead blocks the spell.",
    short: "Sense the way to a cache, a goal, or a chest.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "mind", particle: "rune" },
    outside: async (ctx) => {
      ctx.lasting({});
      const radius = TILE * 200;
      const hidden = typeof hiddenSitesNear === "function" ? hiddenSitesNear(radius) : [];
      if (hidden.length) {
        const site = hidden.sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0];
        revealSite(site, "Locate Object");
        s2_say(ctx, `A tug pulls your attention ${s2_bearing(site.x, site.y)}: ${site.title.toLowerCase()}.`);
        return;
      }
      const cache = s2_sitesNear(radius, (site) => (siteOptions(site) || []).some((o) => o.reward && (o.reward.item || o.reward.loot || o.reward.gold)));
      if (cache.length) {
        s2_say(ctx, `You sense something worth finding ${s2_bearing(cache[0].x, cache[0].y)}: ${cache[0].title.toLowerCase()}.`);
        return;
      }
      if (gameMode === "dungeon" && typeof dungeonState !== "undefined" && dungeonState?.chest && !dungeonState.chest.opened) {
        s2_say(ctx, `The chamber's chest lies ${s2_bearing(dungeonState.chest.x, dungeonState.chest.y)}.`);
        return;
      }
      const goal = activeQuests.filter((q) => !q.completed && Math.hypot(q.x - player.x, q.y - player.y) <= radius)[0];
      s2_say(ctx, goal ? `What you seek lies ${s2_bearing(goal.x, goal.y)}.` : "You sense nothing you're looking for within 1,000 ft.");
    },
  },
  {
    id: "magic_mouth", name: "Magic Mouth", level: 2, school: "illusion", classes: ["bard", "wizard"],
    range: 30, target: "none", ritual: true, noCombat: true,
    text: "You plant a message of up to 25 words in an object. When a trigger you set occurs, a magical mouth appears and speaks it.",
    short: "Leave a spoken message with a trigger.",
    fx: { color: "#b08cff", glow: "#ffffff", cast: "spiral", particle: "note" },
    outside: async (ctx) => s2_say(ctx, "You whisper your message into a stone. When the moment comes, a mouth will open in it and speak your words."),
  },
  {
    id: "magic_weapon", name: "Magic Weapon", level: 2, school: "transmutation", classes: ["paladin", "wizard"],
    range: "touch", target: "self", cast: "bonus", conc: true, minutes: 60,
    text: "A weapon you touch becomes magical for up to an hour, with +1 to attack and damage rolls (+2 with a 4th-level slot, +3 with a 6th-level slot or higher).",
    short: "Your weapon: +1 to hit and damage (1 hour).",
    fx: { color: "#9ad8ff", glow: "#ffffff", cast: "rune", impact: "lightning", glyph: "⚔" },
    blocked: () => (getEquippedItem("weapon") || getEquippedItem("ranged") ? "" : "You need a weapon to enchant."),
    run: async (ctx) => {
      const bonus = ctx.level >= 6 ? 3 : ctx.level >= 4 ? 2 : 1;
      s2_heroBuff(ctx, { name: `Magic Weapon +${bonus}`, status: "magic_weapon", statusOpts: { name: `Magic Weapon +${bonus}`, mods: { weaponHit: { attackBonus: bonus, dice: [bonus, 1], color: "#5a8ab0", kinds: ["weapon"] } } } });
      fxGlyph(player.x + 14, player.y - 44, "⚔", ctx.fx, { life: 1.2, size: 26 });
      s2_say(ctx, `Your weapon hums with power: +${bonus} to attack and damage rolls.`);
    },
  },
  {
    id: "melfs_acid_arrow", name: "Melf's Acid Arrow", level: 2, school: "evocation", classes: ["wizard"],
    range: 90, target: "creature",
    text: "A green arrow streaks at a target: a ranged spell attack for 4d4 acid now and 2d4 more at the end of its next turn. On a miss it still splashes for half the first damage. +1d4 to both per slot level above 2nd.",
    short: "Spell attack: 4d4 acid, then 2d4 more.",
    fx: { color: "#7ad04a", glow: "#e8ffb0", travel: "arrow", impact: "acid", particle: "drop" },
    upcast: { dice: 1 },
    attack: {
      ranged: true, dice: [4, 4], type: "acid",
      onHit: async (ctx, target) => {
        ctx.addStatus(target, "melfs_acid_arrow", { rounds: 1, castId: null, tick: "end", endDamage: { dice: [2 + ctx.upcast, 4], type: "acid" } });
      },
      onMiss: async (ctx, target) => {
        const total = await ctx.roll([4 + ctx.upcast, 4], { type: "acid", title: "Acid splash (half)" });
        const dealt = await ctx.hurt(target, Math.floor(total / 2), "acid");
        fxParticles(target.x, target.y - 10, ctx.fx, 8, 14, 10);
        ctx.log(`The arrow bursts beside ${ctx.nameOf(target)}, splashing it for ${dealt} acid.`);
      },
    },
  },
  {
    id: "mirror_image", name: "Mirror Image", level: 2, school: "illusion", classes: ["sorcerer", "warlock", "wizard"],
    range: "self", target: "self", duration: 10, combatOnly: true,
    text: "Three illusory copies of you appear for a minute. When a creature attacks you, roll a d20: with three copies a 6 or higher means it targets a copy (8 with two, 11 with one). A copy has AC 10 + your Dexterity modifier and vanishes when hit.",
    short: "Three duplicates soak up attacks.",
    fx: { color: "#b08cff", glow: "#f0e0ff", cast: "spiral", impact: "shield", particle: "star", glyph: "◈" },
    status: () => ({ id: "mirror_image", name: "Mirror Image (3)", data: { images: 3 } }),
    effect: async (ctx) => {
      for (let i = 0; i < 3; i += 1) fxGlyph(player.x + (i - 1) * 26, player.y - 30, "◈", ctx.fx, { life: 1.4, size: 20 });
    },
  },
  {
    id: "misty_step", name: "Misty Step", level: 2, school: "conjuration", classes: ["sorcerer", "warlock", "wizard"],
    range: 30, target: "tile", cast: "bonus", combatOnly: true,
    text: "Wrapped in silvery mist, you teleport up to 30 ft to an unoccupied space you can see.",
    short: "Teleport 30 ft.",
    fx: { color: "#d0d8e8", glow: "#ffffff", cast: "frost", impact: "wind", particle: "spark" },
    run: async (ctx) => {
      fxPuffs(player.x, player.y - 10, "#d0d8e8", 10, 14, 18);
      const ok = await ctx.teleport(player, ctx.point);
      if (ok) {
        fxPuffs(player.x, player.y - 10, "#d0d8e8", 10, 14, 18);
        ctx.log("You vanish in silver mist and reappear nearby.");
      } else ctx.log("The mist finds nowhere to carry you.");
    },
  },
  {
    id: "moonbeam", name: "Moonbeam", level: 2, school: "evocation", classes: ["druid"],
    range: 120, target: "point", affects: "any", area: { radius: 5 }, conc: true, duration: 10, combatOnly: true,
    text: "A silver cylinder of moonlight, 5 ft in radius, shines down for up to a minute. A creature that enters it for the first time on a turn or starts its turn there makes a Constitution save: 2d10 radiant, half on a save. Use your action to move it up to 60 ft. +1d10 per slot level above 2nd.",
    short: "Beam: CON save, 2d10 radiant; move it with your action.",
    fx: { color: "#d8e8ff", glow: "#ffffff", cast: "pray", area: "radiant", zone: "radiant", impact: "radiant", particle: "star" },
    run: async (ctx) => {
      ctx.shared.center = ctx.point;
      ctx.shared.zone = ctx.zone({ tiles: ctx.tiles, style: "radiant", onEnter: (ent) => s2_moonburn(ctx, ent) });
      ctx.log("A pale beam of moonlight lances down.");
    },
    sustain: {
      cost: "action", label: "Move the Moonbeam", icon: "☾", target: "point", area: { radius: 5 }, range: 120, affects: "any",
      text: "Shift the beam up to 60 ft.",
      run: async (ctx, choice) => {
        if (!ctx.shared.zone || !choice.point) return;
        let at = choice.point;
        const from = ctx.shared.center || at;
        const steps = tileGap(from, at);
        if (steps * GRID_FEET > 60) {
          const k = 12 / steps;
          at = { tx: Math.round(from.tx + (at.tx - from.tx) * k), ty: Math.round(from.ty + (at.ty - from.ty) * k) };
          ctx.log("The beam can only slide 60 ft.");
        }
        ctx.shared.center = at;
        const tiles = ctx.sphere(at, 5).filter((t) => !combatTerrain(t.tx, t.ty).blocked);
        moveZone(ctx.shared.zone, tiles);
        fxPillar(at.tx * TILE + TILE / 2, at.ty * TILE + TILE / 2, ctx.fx, { width: 60, height: 240, life: 0.6 });
        ctx.log("The moonbeam glides to a new spot.");
      },
    },
  },
  {
    id: "nystuls_magic_aura", name: "Nystul's Magic Aura", level: 2, school: "illusion", classes: ["wizard"],
    range: "touch", target: "none", noCombat: true, minutes: 1440,
    text: "For 24 hours you disguise how a creature or object reads to divination: a magic item can seem mundane, a mundane one magical, or a creature can seem to be of another type.",
    short: "Disguise an aura from divination.",
    fx: { color: "#a890e0", glow: "#ffffff", cast: "rune", particle: "rune" },
    outside: async (ctx) => {
      ctx.lasting({ minutes: 1440 });
      s2_say(ctx, "You drape a false aura over your belongings. Any probing magic will read what you want it to.");
    },
  },
  {
    id: "pass_without_trace", name: "Pass without Trace", level: 2, school: "abjuration", classes: ["druid", "ranger"],
    range: "self", target: "self", conc: true, minutes: 60,
    text: "A veil of shadow and silence clings to you and your companions for up to an hour: big bonus to Stealth (here, advantage), and you can't be tracked except by magic.",
    short: "Stealth advantage; leave no tracks.",
    fx: { color: "#6a7a5a", glow: "#c8d8b0", cast: "nature", impact: "shadow", particle: "leaf" },
    run: async (ctx) => {
      s2_heroBuff(ctx, { mods: { skillAdv: ["stealth"] } });
      s2_say(ctx, "Shadow and hush gather around you. You leave no trail, and Stealth comes easily.");
    },
  },
  {
    id: "phantasmal_force", name: "Phantasmal Force", level: 2, school: "illusion", classes: ["bard", "sorcerer", "wizard"],
    range: 60, target: "creature", conc: true, duration: 10,
    text: "You plant an illusion in a creature's mind: an Intelligence save or it sees a phantasm only it perceives, for up to a minute. It takes 1d6 psychic each turn it stays near the phantasm.",
    short: "INT save or 1d6 psychic each turn.",
    fx: { color: "#c79bff", glow: "#ffffff", cast: "mind", travel: "note", impact: "psychic", glyph: "◎", particle: "rune" },
    save: {
      ability: "int",
      onFail: async (ctx, target) => {
        ctx.addStatus(target, "phantasmal_force", { startDamage: { dice: [1, 6], type: "psychic" } });
        ctx.log(`${ctx.nameOf(target)} recoils from something no one else can see.`);
      },
    },
  },
  {
    id: "prayer_of_healing", name: "Prayer of Healing", level: 2, school: "evocation", classes: ["cleric"],
    range: 30, target: "creatures", affects: "ally", count: 6,
    text: "Up to six creatures you choose regain 2d8 + your spellcasting modifier hit points. Undead and constructs are unaffected. +1d8 per slot level above 2nd.",
    short: "Up to 6 allies regain 2d8 + mod.",
    fx: { color: "#ffe9a8", glow: "#ffffff", cast: "pray", impact: "heal", particle: "star", glyph: "✟" },
    heal: { dice: [2, 8], mod: true },
    upcast: { heal: 1 },
  },
  {
    id: "protection_from_poison", name: "Protection from Poison", level: 2, school: "abjuration", classes: ["cleric", "druid", "paladin", "ranger"],
    range: "touch", target: "creature", affects: "ally", minutes: 60,
    text: "You neutralize one poison affecting a creature. For an hour it has advantage on saves against being poisoned and resistance to poison damage.",
    short: "Cure poison; resist poison for 1 hour.",
    fx: { color: "#8fd06a", glow: "#e8ffd8", cast: "nature", impact: "shield", particle: "bubble" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      spellFxImpact(target, ctx.fx);
      if (hasStatus(target, "poisoned")) {
        removeStatus(target, "poisoned");
        ctx.log(`The poison in ${ctx.nameOf(target)} is neutralized.`);
      }
      if (target === player) s2_heroBuff(ctx, { mods: { saveAdv: ["con"], resist: ["poison"] }, status: "protection_from_poison" });
      else ctx.addStatus(target, "protection_from_poison");
      s2_say(ctx, `${target === player ? "You resist" : `${ctx.nameOf(target)} resists`} poison for the next hour.`);
    },
  },
  {
    id: "ray_of_enfeeblement", name: "Ray of Enfeeblement", level: 2, school: "necromancy", classes: ["warlock", "wizard"],
    range: 60, target: "creature", conc: true, duration: 10,
    text: "A black beam of draining energy: on a ranged spell attack hit, the target deals only half damage with weapon attacks that use Strength for up to a minute. It makes a Constitution save at the end of each of its turns to end it.",
    short: "Spell attack: its strength attacks deal half damage.",
    fx: { color: "#2a3a2a", glow: "#8ab07a", cast: "dark", travel: "beam", impact: "necrotic", glyph: "↓" },
    attack: {
      ranged: true,
      onHit: async (ctx, target) => {
        ctx.addStatus(target, "ray_of_enfeeblement", { save: { ability: "con", dc: ctx.dc, when: "end" } });
        ctx.log(`${ctx.nameOf(target)} sags as strength drains out of its limbs.`);
      },
    },
  },
  {
    id: "rope_trick", name: "Rope Trick", level: 2, school: "transmutation", classes: ["wizard"],
    range: "touch", target: "none", noCombat: true, minutes: 60,
    text: "A rope rises into the air, and at its top opens a hidden space for up to eight creatures for an hour. Nothing outside can see or reach in.",
    short: "A hidden pocket to rest in for an hour.",
    fx: { color: "#c8a070", glow: "#fff0d0", cast: "spiral", particle: "star" },
    outside: async (ctx) => {
      s2_say(ctx, "You climb the rope into a hidden room in the air and pull it up after you. An hour passes in safety.");
      if (typeof shortRest === "function") shortRest();
    },
  },
  {
    id: "scorching_ray", name: "Scorching Ray", level: 2, school: "evocation", classes: ["sorcerer", "wizard"],
    range: 120, target: "creatures",
    text: "Three rays of fire leap from you, at one target or several: each is a ranged spell attack for 2d6 fire. One more ray per slot level above 2nd.",
    short: "3 rays, spell attack, 2d6 fire each.",
    fx: { color: "#ff5a1a", glow: "#ffc070", cast: "flare", travel: "ray", impact: "flame", particle: "ember" },
    attack: { ranged: true, dice: [2, 6], type: "fire", rays: 3 },
    upcast: { rays: 1 },
  },
  {
    id: "see_invisibility", name: "See Invisibility", level: 2, school: "divination", classes: ["bard", "sorcerer", "wizard"],
    range: "self", target: "self", minutes: 60,
    text: "For an hour you see invisible creatures and objects as if they were visible, and can see into the Ethereal Plane.",
    short: "See the invisible for an hour.",
    fx: { color: "#d8e8ff", glow: "#ffffff", cast: "mind", impact: "glyph", glyph: "◉" },
    run: async (ctx) => {
      s2_heroBuff(ctx, { status: "see_invisible" });
      spellFxImpact(player, ctx.fx);
      s2_say(ctx, "Your eyes sting, then clear: nothing invisible can hide from you for the next hour.");
    },
  },
  {
    id: "shatter", name: "Shatter", level: 2, school: "evocation", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 60, target: "point", affects: "any", area: { radius: 10 },
    text: "A painful ringing bursts in a 10-ft-radius sphere: Constitution save or 3d10 thunder, half on a save. Creatures of stone, metal or crystal save with disadvantage. +1d10 per slot level above 2nd.",
    short: "10-ft burst: CON save, 3d10 thunder.",
    fx: { color: "#c0d0ff", glow: "#ffffff", cast: "storm", area: "sound", impact: "thunder" },
    save: { ability: "con", dice: [3, 10], type: "thunder", half: true, dis: (ctx, target) => ctx.type(target) === "construct" },
    upcast: { dice: 1 },
  },
  {
    id: "silence", name: "Silence", level: 2, school: "illusion", classes: ["bard", "cleric", "ranger"],
    range: 120, target: "point", affects: "any", area: { radius: 20 }, conc: true, ritual: true, duration: 100, minutes: 10,
    text: "For up to 10 minutes no sound can be made or pass through a 20-ft-radius sphere. Creatures inside are deafened and immune to thunder, and no one inside can cast a spell with a spoken component.",
    short: "20-ft sphere of silence: no spoken spells.",
    fx: { color: "#b4bedc", glow: "#ffffff", cast: "mind", area: "arcane", zone: "silence" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        s2_heroBuff(ctx, { mods: { skillAdv: ["stealth"] } });
        s2_say(ctx, "Sound dies around you. Every footstep falls without a whisper (advantage on Stealth).");
        return;
      }
      ctx.zone({ tiles: ctx.tiles, silence: true, style: "silence" });
      ctx.log("A bubble of perfect silence falls over the area. No spell can be spoken inside it.");
    },
  },
  {
    id: "spider_climb", name: "Spider Climb", level: 2, school: "transmutation", classes: ["sorcerer", "warlock", "wizard"],
    range: "touch", target: "creature", affects: "ally", conc: true, minutes: 60,
    text: "For up to an hour a willing creature can climb walls and ceilings as easily as it walks, with its hands free.",
    short: "Climb walls and ceilings (1 hour).",
    fx: { color: "#8a7a9a", glow: "#e0d8f0", cast: "spiral", impact: "web", glyph: "✳" },
    run: async (ctx) => {
      const target = ctx.targets[0] || player;
      fxGlyph(target.x, target.y - 40, "✳", ctx.fx, { life: 1.1, size: 22 });
      if (target === player) s2_heroBuff(ctx, { mods: { skillAdv: ["athletics"] }, status: "spider_climb" });
      else ctx.addStatus(target, "spider_climb");
      s2_say(ctx, `${target === player ? "Your" : `${ctx.nameOf(target)}'s`} palms and soles cling to any surface. Climbing is no longer a challenge.`);
    },
  },
  {
    id: "spike_growth", name: "Spike Growth", level: 2, school: "transmutation", classes: ["druid", "ranger"],
    range: 150, target: "point", affects: "any", area: { radius: 20 }, conc: true, duration: 100, combatOnly: true,
    text: "The ground in a 20-ft radius sprouts hidden thorns for up to 10 minutes. It is difficult terrain, and a creature takes 2d4 piercing for every 5 ft it moves through it.",
    short: "20-ft thorns: difficult terrain, 2d4 per 5 ft moved.",
    fx: { color: "#7a8a3a", glow: "#e0f0a0", cast: "nature", area: "spikes", zone: "thorns", particle: "leaf" },
    run: async (ctx) => {
      ctx.zone({
        tiles: ctx.tiles, difficult: true, style: "thorns",
        onMove: async (ent) => {
          if (!ctx.alive(ent) || ent.untargetable) return;
          const dealt = await ctx.hurt(ent, ctx.dice(2, 4), "piercing");
          if (dealt) ctx.log(`Thorns tear at ${ctx.nameOf(ent)} for ${dealt}.`);
        },
      });
      ctx.log("The ground bristles with hidden thorns.");
    },
  },
  {
    id: "spiritual_weapon", name: "Spiritual Weapon", level: 2, school: "evocation", classes: ["cleric"],
    range: 60, target: "creature", cast: "bonus", duration: 10, combatOnly: true,
    text: "A floating spectral weapon appears for a minute and strikes a creature within 5 ft of it: a melee spell attack for 1d8 + your spellcasting modifier force. As a bonus action on later turns it moves 20 ft and strikes again. +1d8 for every two slot levels above 2nd.",
    short: "Floating weapon: 1d8 + mod force, bonus action each turn.",
    fx: { color: "#ffe9a8", glow: "#ffffff", cast: "pray", impact: "force", glyph: "⚒" },
    run: async (ctx) => {
      const target = ctx.targets[0];
      if (!target) return;
      const spot = freeTilesNear(entTile(target), 1)[0];
      const fighter = await ctx.summon({
        name: "Spiritual Weapon", hp: 999, ac: 99, look: "weapon", noAttack: true, commanded: true, act: async () => {},
        creature: "construct", immune: ["all"], condImmune: Object.keys(CONDITIONS), speed: 0,
      }, spot);
      if (fighter) {
        fighter.ent.untargetable = true;
        ctx.shared.weapon = fighter.ent;
      }
      await s2_spiritStrike(ctx, target);
    },
    sustain: {
      cost: "bonus", label: "Spiritual Weapon: strike", icon: "⚒", target: "creature", range: 60, affects: "foe",
      text: "The weapon moves up to 20 ft and attacks.",
      blocked: (ctx) => (ctx.shared.weapon && ctx.alive(ctx.shared.weapon) ? "" : "The weapon is gone."),
      run: async (ctx, choice) => {
        const target = choice.targets?.[0];
        const weapon = ctx.shared.weapon;
        if (!target || !weapon) return;
        const tile = await s2_moveToward(weapon, entTile(target), 20);
        if (tileGap(tile, entTile(target)) > 1) {
          ctx.log(`The spiritual weapon drifts toward ${ctx.nameOf(target)} but can't reach it yet.`);
          return;
        }
        await s2_spiritStrike(ctx, target);
      },
    },
  },
  {
    id: "suggestion", name: "Suggestion", level: 2, school: "enchantment", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 30, target: "creature", conc: true, minutes: 480,
    text: "You suggest a reasonable course of action to a creature that can understand you: a Wisdom save, or it follows the suggestion for up to 8 hours. In a fight, it stands down; the spell ends if you or your companions hurt it.",
    short: "WIS save: it follows a reasonable suggestion.",
    fx: { color: "#ff9ad5", glow: "#fff0f8", cast: "mind", travel: "note", impact: "charm", particle: "heart", glyph: "❝" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        const npc = s2_npc();
        if (!npc) {
          s2_say(ctx, "There's no one close enough to hear your suggestion.");
          return;
        }
        if (s2_npcSave(ctx, npc, "wis", "Suggestion")) {
          s2_say(ctx, `${npc.name} frowns, half-convinced, then shakes it off.`);
          return;
        }
        npc.attitude = Math.max(npc.attitude, 3);
        npc.readAdv = true;
        logEvent("Attitude", `${npc.name} is now ${ATTITUDES[npc.attitude]} toward you.`);
        s2_say(ctx, `${npc.name} nods slowly. Your suggestion sounds like the most sensible thing in the world to them.`);
        return;
      }
      const target = ctx.targets[0];
      if (!target || !ctx.alive(target)) return;
      if (ctx.type(target) === "beast") {
        ctx.log(`${ctx.nameOf(target)} can't understand your words.`);
        return;
      }
      await spellFxTravel(ctx, target, false, true);
      spellFxImpact(target, ctx.fx);
      const saved = ctx.save(target, "wis", { tags: ["charm"] });
      await ctx.wait(0.4);
      if (saved) {
        ctx.log(`${ctx.nameOf(target)} ignores your suggestion.`);
        return;
      }
      ctx.addStatus(target, "suggestion", { data: { endsOnDamage: true } });
      ctx.log(`"Put it down. This isn't your fight." ${ctx.nameOf(target)} lowers its weapon and stands aside.`);
    },
  },
  {
    id: "warding_bond", name: "Warding Bond", level: 2, school: "abjuration", classes: ["cleric"],
    range: "touch", target: "creature", affects: "ally", minutes: 60, combatOnly: true,
    text: "You bind yourself to a willing creature for an hour. While it is within 60 ft of you, it has +1 AC and saves and resistance to all damage, and you take the same amount of damage it does.",
    short: "Ally: +1 AC and saves, resists all; you share its wounds.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", travel: "chain", impact: "shield", glyph: "⚭" },
    only: (ent) => ent !== player,
    onlyText: "Bind another creature, not yourself.",
    run: async (ctx) => {
      const target = ctx.targets.find((ent) => ent !== player);
      if (!target) {
        ctx.log("Warding Bond needs a companion to bind to.");
        return;
      }
      fxBeam(player.x, player.y - 20, target.x, target.y - 20, ctx.fx, { width: 3, wobble: 3, life: 0.8 });
      spellFxImpact(target, ctx.fx);
      ctx.addStatus(target, "warding_bond", { castId: null });
      ctx.log(`A silver bond links you to ${ctx.nameOf(target)}: it is warded, and you will share its wounds.`);
    },
  },
  {
    id: "web", name: "Web", level: 2, school: "conjuration", classes: ["sorcerer", "wizard"],
    range: 60, target: "point", affects: "any", area: { size: 20 }, conc: true, minutes: 60, combatOnly: true,
    text: "Thick, sticky webs fill a 20-ft cube for up to an hour. They are difficult terrain. A creature that starts its turn in them or enters them makes a Dexterity save or is restrained; it can use its action to make a Strength check to tear free.",
    short: "20-ft cube: DEX save or restrained.",
    fx: { color: "#e8e8e0", glow: "#ffffff", cast: "spiral", area: "web", zone: "web", particle: "spark" },
    run: async (ctx) => {
      ctx.zone({ tiles: ctx.tiles, difficult: true, style: "web", onEnter: (ent) => s2_webCatch(ctx, ent) });
      ctx.log("Sticky webs fill the area.");
    },
    sustain: (ctx) => (statusesOf(player).some((s) => s.id === "restrained" && s.castId === ctx.castId) ? {
      cost: "action", label: "Tear free of the web", icon: "✋",
      text: "Strength check against your own spell save DC.",
      run: async (c2) => {
        const freed = creatureCheck(player, "str", c2.dc, "Tear free of the web", "athletics");
        await c2.wait(0.4);
        if (freed) {
          for (const status of statusesOf(player).filter((s) => s.id === "restrained" && s.castId === c2.castId)) removeStatus(player, status);
          c2.log("You rip yourself free of the webs.");
        } else c2.log("The webs hold you fast.");
      },
    } : null),
  },
  {
    id: "zone_of_truth", name: "Zone of Truth", level: 2, school: "enchantment", classes: ["bard", "cleric", "paladin"],
    range: 60, target: "none", minutes: 10, noCombat: true,
    text: "For 10 minutes, creatures in a 15-ft-radius sphere must make a Charisma save or be unable to speak a deliberate lie. You know who failed. They can still evade questions.",
    short: "CHA save or they can't lie.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", particle: "rune" },
    outside: async (ctx) => {
      const npc = s2_npc();
      if (!npc) {
        s2_say(ctx, "A circle of quiet honesty surrounds you, but no one is here to question.");
        return;
      }
      if (s2_npcSave(ctx, npc, "cha", "Zone of Truth")) {
        s2_say(ctx, `${npc.name} resists the zone and chooses every word with care.`);
        return;
      }
      npc.readAdv = true;
      npc.caughtLying = false;
      s2_say(ctx, `${npc.name} can't lie to you here. Pressed, they admit they ${npc.secret || "have nothing to hide"}.`);
    },
  },
]);
