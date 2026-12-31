"use strict";
// Everything the player touches to use magic: the combat spell panel and targeting,
// reaction prompts, the Spellbook (casting, preparing, learning), and the creator's
// spell step.

// ---------------------------------------------------------------- Shared text

function spellRangeText(spell) {
  if (spell.range === "self") {
    const area = spell.area || {};
    if (spell.target === "cone") return `Self (${area.length}-ft cone)`;
    if (spell.target === "line") return `Self (${area.length}-ft line)`;
    if (spell.target === "cube") return `Self (${area.size}-ft cube)`;
    if (spell.target === "aura") return `Self (${area.radius}-ft radius)`;
    return "Self";
  }
  if (spell.range === "touch") return "Touch";
  const area = spell.area;
  const extra = area?.radius ? ` · ${area.radius}-ft radius` : area?.size ? ` · ${area.size}-ft cube` : area?.length && spell.target === "wall" ? ` · ${area.length}-ft wall` : "";
  return `${spell.range} ft${extra}`;
}

function spellCastText(spell) {
  return spell.cast === "bonus" ? "Bonus action" : spell.cast === "reaction" ? "Reaction" : "Action";
}

function spellDurationText(spell) {
  if (spell.durationText) return spell.durationText;
  if (spell.minutes) return spell.minutes >= 60 ? `${spell.minutes / 60} hour${spell.minutes > 60 ? "s" : ""}` : `${spell.minutes} minutes`;
  if (spell.duration) return spell.duration >= 10 ? `${spell.duration / 10} minute${spell.duration > 10 ? "s" : ""}` : `${spell.duration} round${spell.duration > 1 ? "s" : ""}`;
  return "Instant";
}

function spellTags(spell) {
  const tags = [];
  if (spell.conc) tags.push("Concentration");
  if (spell.ritual) tags.push("Ritual");
  return tags;
}

function spellCardHtml(spell, options = {}) {
  const school = SPELL_SCHOOLS[spell.school] || { name: spell.school, color: "#c9b38a" };
  return `<div class="spell-card" style="--school:${school.color}">
    <header><b>${escapeHtml(spell.name)}</b><small>${spell.level === 0 ? `${school.name} cantrip` : `${SPELL_LEVEL_NAMES[spell.level]}-level ${school.name.toLowerCase()}`}</small></header>
    <p class="spell-meta">${spellCastText(spell)} · ${spellRangeText(spell)} · ${spellDurationText(spell)}${spellTags(spell).length ? ` · <em>${spellTags(spell).join(", ")}</em>` : ""}</p>
    <p>${escapeHtml(spell.text || "")}</p>
    ${spell.higher ? `<p class="spell-higher"><b>Higher levels.</b> ${escapeHtml(spell.higher)}</p>` : ""}
    ${options.extra || ""}
  </div>`;
}

function statusChipsHtml(ent) {
  const list = statusesOf(ent);
  if (!list.length) return "";
  return `<div class="status-chips">${list.map((status) => `<span style="--c:${status.color}" title="${escapeHtml(status.text || status.name)}"><i>${escapeHtml(status.icon || "✦")}</i>${escapeHtml(status.name)}${status.rounds ? ` <small>${status.rounds}</small>` : ""}</span>`).join("")}</div>`;
}

function creatureLine(foe) {
  const stats = foeStats(foe);
  const parts = [`${stats.size || "Medium"} ${stats.type}`];
  if (stats.resist?.length) parts.push(`resists ${stats.resist.join(", ")}`);
  if (stats.immune?.length) parts.push(`immune to ${stats.immune.join(", ")}`);
  if (stats.vulnerable?.length) parts.push(`vulnerable to ${stats.vulnerable.join(", ")}`);
  return parts.join(" · ");
}

// ---------------------------------------------------------------- Reaction prompts

let reactionResolve = null;

function askReaction({ title, text, options, free }) {
  // Only one question at a time: an older one still open counts as "not now".
  if (reactionResolve) closeReaction(null);
  return new Promise((resolve) => {
    let box = document.getElementById("reactionPrompt");
    if (!box) {
      box = document.createElement("div");
      box.id = "reactionPrompt";
      box.className = "reaction-prompt hidden";
      document.body.append(box);
      box.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button) return;
        const value = button.dataset.value === "" ? null : Number(button.dataset.value) || button.dataset.value;
        closeReaction(value);
      });
    }
    box.innerHTML = `<div><p class="eyebrow">${free ? "Your choice" : "Reaction"}</p><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p>
      <div class="reaction-buttons">${options.map((option) => `<button type="button" class="primary" data-value="${option.value}">${escapeHtml(option.label)}</button>`).join("")}<button type="button" data-value="">Not now</button></div></div>`;
    box.classList.remove("hidden");
    reactionResolve = resolve;
    combatSound?.("alert");
    box.querySelector("button")?.focus({ preventScroll: true });
  });
}

function closeReaction(value) {
  const box = document.getElementById("reactionPrompt");
  box?.classList.add("hidden");
  const done = reactionResolve;
  reactionResolve = null;
  done?.(value ?? null);
}

// ---------------------------------------------------------------- Combat actions

function spellcastingActions() {
  const c = combatState;
  const list = [];
  const entries = castableSpells().filter((entry) => entry.spell.cast !== "reaction" || entry.spell.castOnTurn);
  if (entries.length) {
    const slotText = classOf().slotTable === "pact" ? `${player.res.pact} pact slot${player.res.pact === 1 ? "" : "s"} (${SPELL_LEVEL_NAMES[player.res.pactLevel]})` : totalSlotsLeft() ? `${totalSlotsLeft()} slots left` : "cantrips only";
    list.push({
      id: "spells", icon: "✦", label: "Spells", cost: "action", kind: "class spells-button",
      detail: `Cast a spell. ${slotText}.${player.concentration ? ` Concentrating on ${player.concentration.name}.` : ""}`,
      count: classOf().slotTable === "pact" ? player.res.pact : totalSlotsLeft() || null,
      blocked: !canAct(player) ? "You can't act." : "",
      run: toggleSpellPanel,
    });
  }
  for (const { record, sustain } of sustainActions()) {
    let blocked = !canPay(sustain.cost || "action") ? `No ${costLabel(sustain.cost || "action").toLowerCase()} left.` : "";
    if (!blocked && sustain.blocked) blocked = sustain.blocked(record.ctx) || "";
    list.push({
      id: `sustain-${record.castId}`, icon: sustain.icon || "✧", label: sustain.label, cost: sustain.cost || "action", kind: "class",
      detail: sustain.text || `${record.name}: use it again.`, blocked,
      run: () => beginSustain(record, sustain),
    });
  }
  if (hasCondition(player, "prone")) {
    const half = Math.ceil(player.speed / 2 / GRID_FEET) * GRID_FEET;
    list.push({
      id: "standup", icon: "⤒", label: "Stand Up", cost: "free", kind: "class",
      detail: `Get off the ground. Costs ${half} ft of movement.`,
      blocked: c.eco.move < half ? "Not enough movement left." : statusMods(player).speedZero ? "You can't move." : "",
      run: () => heroAct(async (fight) => {
        fight.eco.move -= half;
        removeStatus(player, "prone");
        fxFloat("Up!", "#d8d2c0", player.x, player.y - 56, 15);
        appendCombatLog("You climb back to your feet.");
      }),
    });
  }
  const hold = statusesOf(player).find((status) => (status.id === "grappled" || status.id === "restrained") && status.data?.escape);
  if (hold) {
    list.push({
      id: "breakfree", icon: "✋", label: "Break Free", cost: "action", kind: "class",
      detail: `Athletics or Acrobatics against DC ${hold.data.escape} to escape ${hold.name.toLowerCase()}.`,
      blocked: !canPay("action") ? "No action left." : "",
      run: () => heroAct(async (fight) => {
        pay("action");
        const skill = skillModifier("athletics") >= skillModifier("acrobatics") ? "athletics" : "acrobatics";
        const result = rollD20(SKILLS[skill].ability, hold.data.escape, "Break free", { skill });
        await combatWait(0.5);
        if (result.success) {
          removeStatus(player, hold);
          appendCombatLog("You wrench yourself free.");
        } else appendCombatLog("You strain, but stay held.");
      }),
    });
  }
  return list;
}

// ---------------------------------------------------------------- Combat spell panel

const spellPanelState = { open: false, level: null, meta: {}, entryKey: null };

function toggleSpellPanel(force) {
  const open = force ?? !spellPanelState.open;
  spellPanelState.open = open;
  if (open) spellPanelState.meta = {};
  renderSpellPanel();
}

function entryKey(entry) {
  return `${entry.spell.id}:${entry.use}`;
}

function renderSpellPanel() {
  let panel = document.getElementById("spellPanel");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "spellPanel";
    panel.className = "spell-panel hidden";
    document.body.append(panel);
    panel.addEventListener("click", handleSpellPanelClick);
  }
  if (!spellPanelState.open || !combatState || combatState.resolved) {
    panel.classList.add("hidden");
    return;
  }
  const entries = castableSpells().filter((entry) => entry.spell.cast !== "reaction" || entry.spell.castOnTurn);
  const groups = new Map();
  for (const entry of entries) {
    const level = entry.spell.level;
    if (!groups.has(level)) groups.set(level, []);
    groups.get(level).push(entry);
  }
  const pact = classOf().slotTable === "pact";
  const pips = (level) => {
    if (level === 0) return "";
    if (pact) return level <= player.res.pactLevel ? `<span class="pips">${"●".repeat(player.res.pact)}${"○".repeat(Math.max(0, pactSlotCount() - player.res.pact))} <small>pact ${SPELL_LEVEL_NAMES[player.res.pactLevel]}</small></span>` : "";
    const max = maxSlots(level);
    return max ? `<span class="pips">${"●".repeat(slotsLeft(level))}${"○".repeat(Math.max(0, max - slotsLeft(level)))}</span>` : "";
  };
  const meta = spellPanelState.meta;
  const metaBar = player.classId === "sorcerer" && (player.magic?.metamagic || []).length
    ? `<div class="meta-bar"><span>Metamagic · ${player.res.sorcery} pts</span>${player.magic.metamagic.map((id) => `<button type="button" class="pill ${meta[id] ? "on" : ""}" data-meta="${id}" title="${escapeHtml(METAMAGIC[id].text)}">${escapeHtml(METAMAGIC[id].name.replace(" Spell", ""))} <small>${id === "twinned" ? "lvl" : METAMAGIC[id].cost}</small></button>`).join("")}</div>` : "";
  const rows = [...groups.entries()].sort((a, b) => a[0] - b[0]).map(([level, list]) => `
    <section><h4>${level === 0 ? "Cantrips" : `${SPELL_LEVEL_NAMES[level]} level`} ${pips(level)}</h4>
    <div class="spell-rows">${list.map((entry) => {
      const levels = castLevelsFor(entry);
      const chosen = levels.includes(spellPanelState.level) ? spellPanelState.level : levels[0];
      const reason = levels.length ? spellBlockedReason(entry, chosen, meta) : entry.use === "longRest" ? "Used until your next long rest." : "No slots left.";
      const spell = entry.spell;
      const school = SPELL_SCHOOLS[spell.school]?.color || "#c9b38a";
      const upcastChips = levels.length > 1 ? `<span class="upcast">${levels.map((lv) => `<button type="button" class="${lv === chosen ? "on" : ""}" data-cast="${entryKey(entry)}" data-level="${lv}">${SPELL_LEVEL_NAMES[lv]}</button>`).join("")}</span>` : "";
      return `<div class="spell-row ${reason ? "blocked" : ""}" style="--school:${school}" title="${escapeHtml(`${spell.name}\n${spellCastText(spell)} · ${spellRangeText(spell)} · ${spellDurationText(spell)}\n${spell.text || ""}${reason ? `\n— ${reason}` : ""}`)}">
        <button type="button" class="cast" data-cast="${entryKey(entry)}" data-level="${chosen}" ${reason ? "disabled" : ""}>
          <b>${escapeHtml(spell.name)}</b>
          <small>${spellCastText(spell)} · ${spellRangeText(spell)}${spell.conc ? " · ◎" : ""}${entry.use === "longRest" ? " · 1/long rest" : entry.use === "arcanum" ? " · Arcanum" : entry.source !== classOf().name && entry.source ? ` · ${escapeHtml(entry.source)}` : ""}</small>
          <em>${escapeHtml(reason || spell.short || spell.text || "")}</em>
        </button>${upcastChips}
      </div>`;
    }).join("")}</div></section>`).join("");
  panel.innerHTML = `<header><b>Spells</b><span>Save DC ${spellSaveDcFor()} · Attack ${modSign(spellAttackBonusFor())}${player.concentration ? ` · ◎ ${escapeHtml(player.concentration.name)} <button type="button" data-endconc="1">End</button>` : ""}</span><button type="button" class="close" data-close="1" aria-label="Close">×</button></header>${metaBar}<div class="spell-scroll">${rows || "<p>No spells ready.</p>"}</div>`;
  const hud = document.querySelector(".combat-hud");
  const hudTop = hud ? hud.getBoundingClientRect().top : window.innerHeight - 160;
  panel.style.bottom = `${Math.max(12, window.innerHeight - hudTop + 8)}px`;
  panel.style.maxHeight = `${Math.max(180, Math.min(520, hudTop - 70))}px`;
  panel.classList.remove("hidden");
}

function handleSpellPanelClick(event) {
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  const data = button.dataset;
  if (data.close) {
    toggleSpellPanel(false);
    return;
  }
  if (data.endconc) {
    endConcentration(`You end ${player.concentration?.name}.`);
    renderSpellPanel();
    return;
  }
  if (data.meta) {
    spellPanelState.meta[data.meta] = !spellPanelState.meta[data.meta];
    renderSpellPanel();
    return;
  }
  if (data.cast) {
    const entry = castableSpells().find((e) => entryKey(e) === data.cast);
    if (!entry) return;
    const level = Number(data.level);
    if (button.closest(".upcast")) {
      spellPanelState.level = level;
      renderSpellPanel();
      return;
    }
    const meta = Object.fromEntries(Object.entries(spellPanelState.meta).filter(([key, on]) => on && metamagicAllowed(key, entry.spell)));
    toggleSpellPanel(false);
    beginSpell(entry, level, meta);
  }
}

// ---------------------------------------------------------------- Aiming

function spellTargetCount(spell, level, meta) {
  if (meta.twinned) return 2;
  let count = spell.count || 1;
  if (spell.upcast?.targets) count += spell.upcast.targets * Math.max(0, level - spell.level);
  if (spell.attack && spell.target === "creatures") {
    let rays = (spell.attack.rays || 1) + (spell.upcast?.rays || 0) * Math.max(0, level - spell.level);
    if (spell.attack.beams && spell.level === 0) rays += cantripTier();
    return rays;
  }
  if (typeof spell.countFor === "function") return spell.countFor(level);
  return count;
}

function beginSpell(entry, level, meta = {}) {
  const c = combatState;
  const spell = entry.spell;
  const reason = spellBlockedReason(entry, level, meta);
  if (reason) {
    c.status = reason;
    updateCombatPanel();
    return;
  }
  const target = spell.target;
  if (target === "self" || target === "none") {
    commitSpell(entry, level, meta, { targets: target === "self" ? [player] : [] });
    return;
  }
  if (target === "aura") {
    const tiles = spellAreaTiles(spell, fighterTile(c.heroF), meta);
    commitSpell(entry, level, meta, { tiles, targets: areaTargets(spell, tiles) });
    return;
  }
  c.mode = { kind: "spell", entry, level, meta, picks: [], count: spellTargetCount(spell, level, meta) };
  c.status = spellModeStatus(c.mode);
  updateCombatPanel();
}

function beginSustain(record, sustain) {
  const c = combatState;
  if (!sustain.target || sustain.target === "none") {
    runSustain(record, sustain, {});
    return;
  }
  c.mode = { kind: "sustain", record, sustain, picks: [], count: sustain.count || 1 };
  c.status = spellModeStatus(c.mode);
  updateCombatPanel();
}

function modeSpell(mode) {
  if (mode.kind === "spell") return mode.entry.spell;
  const s = mode.sustain;
  return { name: s.label, target: s.target, rangeFeet: s.range ?? 60, range: s.range ?? 60, affects: s.affects || "foe", area: s.area, selective: s.selective };
}

function spellModeStatus(mode) {
  const spell = modeSpell(mode);
  const range = mode.kind === "spell" ? spellRangeFeet(spell, mode.meta) : spell.rangeFeet;
  switch (spell.target) {
    case "creature":
    case "creatures": {
      const who = spell.affects === "ally" ? "an ally (or yourself)" : spell.affects === "any" ? "a creature" : spell.affects === "self" ? "yourself" : "a foe";
      const left = mode.count - mode.picks.length;
      return `${spell.name}: choose ${mode.count > 1 ? `${left} more target${left === 1 ? "" : "s"}` : who}${range ? ` within ${range} ft` : ""}.${mode.count > 1 && mode.picks.length ? " Press Enter to cast now." : ""}`;
    }
    case "point":
    case "wall":
      return `${spell.name}: pick a point within ${range} ft.`;
    case "tile":
      return `${spell.name}: pick an open square within ${range} ft.`;
    default:
      return `${spell.name}: point where it goes, then click.`;
  }
}

function fighterAtTile(tx, ty) {
  return (combatState?.fighters || []).find((fighter) => fighterAlive(fighter) && fighterTile(fighter).tx === tx && fighterTile(fighter).ty === ty) || null;
}

function fighterAtPoint(at) {
  const foe = foeAtWorld(at.wx, at.wy);
  if (foe) return foe;
  let best = null;
  let bestGap = TILE * 0.7;
  for (const fighter of combatState.fighters) {
    if (!fighterAlive(fighter)) continue;
    const gap = Math.hypot(fighter.ent.x - at.wx, fighter.ent.y - 14 - at.wy);
    if (gap < bestGap) {
      best = fighter;
      bestGap = gap;
    }
  }
  return best || fighterAtTile(at.tx, at.ty);
}

function areaTargets(spell, tiles) {
  let list = creaturesOnTiles(tiles);
  if (spell.selective) list = list.filter((ent) => entSide(ent) === "foe");
  if (spell.target === "aura" && !spell.includeSelf) list = list.filter((ent) => ent !== player);
  if (spell.affects === "ally") list = list.filter((ent) => entSide(ent) === "hero");
  return list;
}

function targetAllowed(spell, fighter) {
  if (!fighter) return false;
  const side = sideOf(fighter);
  if (spell.affects === "self") return fighter.hero;
  if (spell.affects === "foe") return side === "foe";
  if (spell.affects === "ally") return side === "hero";
  if (spell.range === "self" && !fighter.hero) return false;
  return true;
}

function targetProblem(mode, fighter) {
  const c = combatState;
  const spell = modeSpell(mode);
  if (!targetAllowed(spell, fighter)) return spell.affects === "foe" ? "Choose a foe." : spell.affects === "ally" ? "Choose yourself or an ally." : "Not a valid target.";
  const range = mode.kind === "spell" ? spellRangeFeet(spell, mode.meta) : spell.rangeFeet;
  const gap = fighterGap(c.heroF, fighter) * GRID_FEET;
  if (!fighter.hero && gap > Math.max(range, 5)) return `Out of range (${gap} ft; it reaches ${range} ft).`;
  if (!fighter.hero && !fightersSee(c.heroF, fighter)) return "No line of sight.";
  if (mode.kind === "spell" && spell.only && !spell.only(fighter.ent)) return spell.onlyText || "That target can't be affected.";
  const repeats = spell.attack?.rays && spell.target === "creatures";
  if (!repeats && mode.picks.includes(fighter.ent)) return "Already chosen.";
  return "";
}

function pointProblem(mode, at) {
  const c = combatState;
  const spell = modeSpell(mode);
  const range = mode.kind === "spell" ? spellRangeFeet(spell, mode.meta) : spell.rangeFeet;
  const origin = fighterTile(c.heroF);
  const gap = tileGap(origin, at) * GRID_FEET;
  if (gap > range) return `Out of range (${gap} ft; it reaches ${range} ft).`;
  const cell = combatTerrain(at.tx, at.ty);
  if (cell.outside) return "Outside the field.";
  if (!lineOfSight(origin, at)) return "You can't see that spot.";
  if (spell.target === "tile" && !tileFree(at) && !spell.occupiedOk) return "That square is taken.";
  return "";
}

function spellModeCanTarget(fighter) {
  const mode = combatState.mode;
  const target = modeSpell(mode).target;
  if (target !== "creature" && target !== "creatures") {
    const tiles = mode.hoverTiles || [];
    return tiles.some((tile) => tile.tx === fighterTile(fighter).tx && tile.ty === fighterTile(fighter).ty);
  }
  return !targetProblem(mode, fighter);
}

function modeTiles(mode, at) {
  if (mode.kind === "spell") return spellAreaTiles(mode.entry.spell, at, mode.meta);
  const s = modeSpell(mode);
  if (s.target === "tile") return [at];
  return spellAreaTiles(s, at, {});
}

function spellPointerDown(at) {
  const c = combatState;
  const mode = c.mode;
  const spell = modeSpell(mode);
  if (spell.target === "creature" || spell.target === "creatures") {
    const fighter = fighterAtPoint(at);
    if (!fighter) return;
    const problem = targetProblem(mode, fighter);
    if (problem) {
      c.status = problem;
      updateCombatPanel();
      return;
    }
    mode.picks.push(fighter.ent);
    fxRing(fighter.ent.x, fighter.ent.y, "#f4d78a");
    if (!fighter.hero && entSide(fighter.ent) === "foe") c.enemy = fighter.ent;
    if (mode.picks.length >= mode.count || (mode.count > 1 && mode.picks.length >= eligibleCount(mode) && !spell.attack?.rays)) finishSpellAim();
    else {
      c.status = spellModeStatus(mode);
      updateCombatPanel();
    }
    return;
  }
  const problem = pointProblem(mode, at);
  if (problem && (spell.target === "point" || spell.target === "tile" || spell.target === "wall")) {
    c.status = problem;
    updateCombatPanel();
    return;
  }
  const tiles = modeTiles(mode, at);
  if (!tiles.length && spell.target !== "tile") return;
  const point = { tx: at.tx, ty: at.ty };
  const choice = { tiles, point, targets: spell.target === "tile" ? [] : areaTargets(spell, tiles) };
  c.mode = null;
  if (mode.kind === "spell") commitSpell(mode.entry, mode.level, mode.meta, choice);
  else runSustain(mode.record, mode.sustain, choice);
}

function eligibleCount(mode) {
  return combatState.fighters.filter((fighter) => fighterAlive(fighter) && !targetProblem({ ...mode, picks: [] }, fighter)).length;
}

function finishSpellAim() {
  const c = combatState;
  const mode = c.mode;
  if (!mode || !mode.picks.length) return;
  c.mode = null;
  const unique = [...new Set(mode.picks)];
  const choice = { targets: unique, rayTargets: mode.picks };
  if (mode.kind === "spell") commitSpell(mode.entry, mode.level, mode.meta, choice);
  else runSustain(mode.record, mode.sustain, choice);
}

function spellTipText(at) {
  const c = combatState;
  const mode = c.mode;
  const spell = modeSpell(mode);
  if (spell.target === "creature" || spell.target === "creatures") {
    const fighter = fighterAtPoint(at);
    if (!fighter) return mode.picks.length ? `<b>${escapeHtml(spell.name)}</b><br>${mode.picks.length}/${mode.count} chosen · Enter to cast` : "";
    const problem = targetProblem(mode, fighter);
    const name = fighter.hero ? "yourself" : fighter.ent.kind;
    let odds = "";
    if (!problem && mode.kind === "spell" && spell.attack && !fighter.hero) {
      const cover = spell.attack.ranged === false ? 0 : coverBonus(c.heroF, fighter);
      const ac = foeEffectiveAc(fighter.ent) + cover;
      const p = hitChance(spellAttackBonusFor(mode.entry.ability), ac, 0, 0);
      odds = `<br>+${spellAttackBonusFor(mode.entry.ability)} vs AC ${ac} · <b>${Math.round(p * 100)}%</b>${coverText(cover)}`;
    } else if (!problem && mode.kind === "spell" && spell.save && !fighter.hero && entSide(fighter.ent) === "foe") {
      const bonus = abilityModOf(fighter.ent, spell.save.ability);
      const fail = clamp((spellSaveDcFor(mode.entry.ability) - bonus - 1) / 20, 0.05, 0.95);
      odds = `<br>${spell.save.ability.toUpperCase()} save ${modSign(bonus)} vs DC ${spellSaveDcFor(mode.entry.ability)} · <b>${Math.round(fail * 100)}%</b> to fail`;
    }
    return `<b>${escapeHtml(spell.name)}</b> → ${escapeHtml(name)}<br>${problem ? `<span class="warn">${escapeHtml(problem)}</span>` : "Click to choose"}${odds}`;
  }
  const tiles = modeTiles(mode, at);
  mode.hoverTiles = tiles;
  const problem = (spell.target === "point" || spell.target === "tile" || spell.target === "wall") ? pointProblem(mode, at) : "";
  const caught = spell.target === "tile" ? [] : areaTargets(spell, tiles);
  const friends = caught.filter((ent) => entSide(ent) === "hero");
  return `<b>${escapeHtml(spell.name)}</b><br>${problem ? `<span class="warn">${escapeHtml(problem)}</span>` : spell.target === "tile" ? "Click to place" : caught.length ? `Catches ${caught.map((ent) => escapeHtml(ent === player ? "YOU" : ent.kind)).join(", ")}` : "Catches no one"}${friends.length ? `<br><span class="warn">Careful: ${friends.includes(player) ? "you are" : "an ally is"} inside it.</span>` : ""}`;
}

function drawSpellTargeting(cam, now) {
  const c = combatState;
  const mode = c.mode;
  const spell = modeSpell(mode);
  const origin = fighterTile(c.heroF);
  const range = mode.kind === "spell" ? spellRangeFeet(spell, mode.meta) : spell.rangeFeet;
  const b = squaresInView(cam);
  if (range > 0 && ["creature", "creatures", "point", "tile", "wall"].includes(spell.target)) {
    const squares = Math.max(1, range / GRID_FEET);
    ctx.fillStyle = "rgba(160,140,255,0.09)";
    for (let ty = b.y0; ty <= b.y1; ty += 1) for (let tx = b.x0; tx <= b.x1; tx += 1) {
      const gap = tileGap(origin, { tx, ty });
      if (gap === 0 || gap > squares || combatTerrain(tx, ty).blocked) continue;
      const [x, y] = tileRect(tx, ty, cam);
      ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
    }
  }
  if (c.hover && !["creature", "creatures"].includes(spell.target)) {
    const tiles = modeTiles(mode, c.hover);
    mode.hoverTiles = tiles;
    const bad = (spell.target === "point" || spell.target === "tile" || spell.target === "wall") && pointProblem(mode, c.hover);
    const color = mode.kind === "spell" ? mode.entry.spell.fx?.color || "#b08cff" : "#b08cff";
    for (const tile of tiles) {
      const [x, y] = tileRect(tile.tx, tile.ty, cam);
      ctx.fillStyle = bad ? "rgba(200,60,50,0.22)" : colorWithAlpha(color, 0.3 + Math.sin(now / 160) * 0.06);
      ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
    }
  }
  for (const ent of mode.picks) {
    const x = ent.x - cam.x;
    const y = ent.y - cam.y + 14;
    const count = mode.picks.filter((e) => e === ent).length;
    ctx.strokeStyle = "#f4d78a";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(x, y, 21, 9, 0, 0, TAU);
    ctx.stroke();
    if (count > 1) {
      ctx.fillStyle = "#f4d78a";
      ctx.font = `700 12px ${SERIF}`;
      ctx.textAlign = "center";
      ctx.fillText(`×${count}`, x + 22, y - 4);
    }
  }
}

// Enter finishes a multi-target pick; Escape backs out.
window.addEventListener("keydown", (event) => {
  if (reactionResolve) {
    if (event.key === "Escape") closeReaction(null);
    return;
  }
  const mode = combatState?.mode;
  if (!mode || (mode.kind !== "spell" && mode.kind !== "sustain")) return;
  if (event.key === "Enter" && mode.picks?.length) {
    event.preventDefault();
    event.stopImmediatePropagation();
    finishSpellAim();
  }
}, true);

// ---------------------------------------------------------------- The Spellbook

const spellbookState = { tab: "cast", choose: null, detail: null };

function openSpellbook(tab) {
  if (combatState && !combatState.resolved) return;
  ensureMagic();
  if (tab) spellbookState.tab = tab;
  else if (magicChoicesPending()) spellbookState.tab = "learn";
  let root = document.getElementById("spellbookOverlay");
  if (!root) {
    root = document.createElement("div");
    root.id = "spellbookOverlay";
    root.className = "overlay spellbook-overlay hidden";
    document.body.append(root);
    root.addEventListener("click", handleSpellbookClick);
  }
  root.classList.remove("hidden");
  characterUiOpen = true;
  renderSpellbook();
}

function closeSpellbook() {
  document.getElementById("spellbookOverlay")?.classList.add("hidden");
  characterUiOpen = !!creator || sheetIsOpen();
  if (sheetIsOpen()) renderSheet();
}

function spellbookIsOpen() {
  const el = document.getElementById("spellbookOverlay");
  return !!el && !el.classList.contains("hidden");
}

function slotPipsHtml() {
  if (classOf().slotTable === "pact") {
    return `<div class="slot-row"><span>Pact slots (${SPELL_LEVEL_NAMES[player.res.pactLevel] || "–"})</span><b>${"●".repeat(player.res.pact)}${"○".repeat(Math.max(0, pactSlotCount() - player.res.pact))}</b></div>${Object.entries(player.res.arcanum || {}).map(([lv, left]) => `<div class="slot-row"><span>Arcanum ${SPELL_LEVEL_NAMES[lv]}</span><b>${left ? "●" : "○"}</b></div>`).join("")}`;
  }
  const rows = [];
  for (let level = 1; level <= 9; level += 1) {
    const max = maxSlots(level);
    if (!max) continue;
    rows.push(`<div class="slot-row"><span>${SPELL_LEVEL_NAMES[level]}</span><b>${"●".repeat(slotsLeft(level))}${"○".repeat(Math.max(0, max - slotsLeft(level)))}</b>${player.classId === "sorcerer" && level <= 5 ? `<button type="button" data-font="toPoints" data-level="${level}" ${slotsLeft(level) ? "" : "disabled"} title="Turn this slot into ${level} sorcery points">→ ${level} pts</button><button type="button" data-font="toSlot" data-level="${level}" ${player.res.sorcery >= SORCERY_POINT_COST[level] && player.level >= 2 ? "" : "disabled"} title="Spend ${SORCERY_POINT_COST[level]} points for a slot">+ slot (${SORCERY_POINT_COST[level]})</button>` : ""}</div>`);
  }
  return rows.join("");
}

function minutesText(minutes) {
  if (minutes >= 60) return `${Math.floor(minutes / 60)}h ${Math.round(minutes % 60)}m`;
  return `${Math.max(0, Math.round(minutes))}m`;
}

function renderSpellbook() {
  const root = document.getElementById("spellbookOverlay");
  if (!root) return;
  const magic = ensureMagic();
  const ability = spellAbility();
  const owed = magicChoicesOwed();
  const pending = magicChoicesPending() + (owed.swap ? 1 : 0);
  const tabs = [["cast", "Cast"], ["learn", `Learn${pending ? ` (${pending})` : ""}`]];
  if (PREPARED_CASTERS.has(player.classId)) tabs.push(["prepare", "Prepare"]);
  tabs.push(["browse", "Browse"]);
  const head = `<header class="spellbook-head">
      <div><p class="eyebrow">Spellbook</p><h2>${escapeHtml(player.name)}</h2>
      <p>${ability ? `${ABILITIES.find((entry) => entry.key === ability)?.name} · Save DC ${spellSaveDcFor()} · Attack ${modSign(spellAttackBonusFor())}` : "No class spellcasting"}${player.classId === "sorcerer" ? ` · Sorcery points ${player.res.sorcery}/${sorceryPointsFor()}` : ""}</p></div>
      <div class="slot-table">${slotPipsHtml()}</div>
      <button type="button" class="close" data-book="close" aria-label="Close">×</button>
    </header>
    ${player.concentration || (player.activeSpells || []).length ? `<div class="active-spells">${player.concentration ? `<span class="conc">◎ Concentrating: <b>${escapeHtml(player.concentration.name)}</b> <button type="button" data-book="endconc">End</button></span>` : ""}${(player.activeSpells || []).map((entry) => `<span>${escapeHtml(entry.name)} <small>${minutesText(entry.endsAt - worldMinutes())}</small></span>`).join("")}</div>` : ""}
    <nav class="spellbook-tabs">${tabs.map(([id, label]) => `<button type="button" class="${spellbookState.tab === id ? "on" : ""}" data-booktab="${id}">${label}</button>`).join("")}</nav>`;
  let body = "";
  if (spellbookState.tab === "cast") body = spellbookCastTab();
  else if (spellbookState.tab === "learn") body = spellbookLearnTab(owed);
  else if (spellbookState.tab === "prepare") body = spellbookPrepareTab();
  else body = spellbookBrowseTab();
  root.innerHTML = `<div class="spellbook">${head}<div class="spellbook-body">${body}</div></div>`;
}

function spellbookCastTab() {
  const entries = castableSpells();
  const rituals = ritualSpells();
  if (!entries.length && !rituals.length) return `<p class="empty">You have no spells ready${classOf().caster ? "" : ": your class doesn't cast spells"}.</p>`;
  const byLevel = new Map();
  for (const entry of entries) {
    const level = entry.spell.level;
    if (!byLevel.has(level)) byLevel.set(level, []);
    byLevel.get(level).push(entry);
  }
  const html = [...byLevel.entries()].sort((a, b) => a[0] - b[0]).map(([level, list]) => `<section><h3>${level === 0 ? "Cantrips" : `${SPELL_LEVEL_NAMES[level]} level`}</h3><div class="book-grid">${list.map((entry) => {
    const spell = entry.spell;
    const levels = castLevelsFor(entry);
    const outside = spellUsableOutside(spell);
    const reason = !outside ? "For use in a fight." : levels.length ? spellBlockedReason(entry, levels[0], {}) : entry.use === "longRest" ? "Used until your next long rest." : "No slots left.";
    const ritual = rituals.includes(spell) ? `<button type="button" data-ritual="${spell.id}">Ritual (10 min, no slot)</button>` : "";
    const buttons = outside ? levels.map((lv) => `<button type="button" data-bookcast="${entryKey(entry)}" data-level="${lv}" ${spellBlockedReason(entry, lv, {}) ? "disabled" : ""}>Cast${levels.length > 1 || lv > spell.level ? ` (${SPELL_LEVEL_NAMES[lv] || "cantrip"})` : ""}</button>`).join("") : "";
    return spellCardHtml(spell, { extra: `<div class="card-actions">${buttons}${ritual}${reason && !ritual ? `<small>${escapeHtml(reason)}</small>` : ""}</div>${entry.source && entry.source !== classOf().name ? `<p class="source">From ${escapeHtml(entry.source)}</p>` : ""}` });
  }).join("")}</div></section>`).join("");
  const extraRituals = rituals.filter((spell) => !entries.some((entry) => entry.spell === spell));
  return html + (extraRituals.length ? `<section><h3>Rituals in your book</h3><div class="book-grid">${extraRituals.map((spell) => spellCardHtml(spell, { extra: `<div class="card-actions"><button type="button" data-ritual="${spell.id}">Ritual (10 min, no slot)</button></div>` })).join("")}</div></section>` : "");
}

function spellUsableOutside(spell) {
  if (spell.combatOnly) return false;
  if (spell.outside || spell.heal || spell.tempHp) return true;
  if (spell.target === "self" || spell.affects === "ally" || spell.affects === "self" || spell.affects === "any") return true;
  return !!(spell.minutes && !spell.attack && !spell.save);
}

const LEARN_LISTS = [
  ["racialCantrip", "Racial cantrip", "A wizard cantrip from your elven blood."],
  ["cantrips", "Cantrips", "Spells you cast at will, as often as you like."],
  ["known", "Spells known", "Your repertoire. You can swap one each time you gain a level."],
  ["spellbook", "Spellbook", "Two new spells for your book each level."],
  ["secrets", "Magical Secrets", "Spells from any class's list."],
  ["tome", "Book of Shadows", "Three cantrips from any class."],
];

function spellbookLearnTab(owed) {
  const magic = ensureMagic();
  const parts = [];
  const choose = spellbookState.choose;
  const counts = { cantrips: owed.cantrips, known: owed.known, spellbook: owed.spellbook, secrets: owed.secrets, tome: owed.tome, racialCantrip: owed.racialCantrip ? 1 : 0 };
  for (const [key, label, text] of LEARN_LISTS) {
    const have = key === "racialCantrip" ? (magic.racialCantrip ? [magic.racialCantrip] : []) : magic[key] || [];
    const relevant = counts[key] > 0 || have.length;
    if (!relevant) continue;
    parts.push(`<section class="learn-section"><h3>${label} <small>${text}</small></h3>
      <div class="chips">${have.map((id) => `<span class="chip">${escapeHtml(SPELLS[id]?.name || id)}${owed.swap && key === "known" ? ` <button type="button" data-swap="${id}" title="Swap this spell for another">⇄</button>` : ""}</span>`).join("")}</div>
      ${counts[key] > 0 ? `<button type="button" class="primary" data-choose="${key}">Choose ${counts[key]} more</button>` : ""}
    </section>`);
  }
  for (const level of owed.arcanum) {
    parts.push(`<section class="learn-section"><h3>Mystic Arcanum (${SPELL_LEVEL_NAMES[level]}) <small>One spell of this level, once per long rest.</small></h3><button type="button" class="primary" data-choose="arcanum${level}">Choose</button></section>`);
  }
  for (const [lv, id] of Object.entries(magic.arcanum || {})) if (id) parts.push(`<p class="sheet-line">Mystic Arcanum ${SPELL_LEVEL_NAMES[lv]}: <b>${escapeHtml(SPELLS[id]?.name || id)}</b></p>`);
  if (player.classId === "warlock") {
    parts.push(`<section class="learn-section"><h3>Pact Boon <small>${player.level >= 3 ? "Chosen at 3rd level." : "At 3rd level."}</small></h3><div class="option-grid">${Object.entries(PACT_BOONS).map(([id, boon]) => `<button type="button" class="option ${magic.pactBoon === id ? "on" : ""}" data-boon="${id}" ${player.level < 3 || (magic.pactBoon && magic.pactBoon !== id) ? "disabled" : ""}><b>${boon.name}</b><small>${boon.text}</small></button>`).join("")}</div></section>`);
    parts.push(`<section class="learn-section"><h3>Eldritch Invocations <small>${magic.invocations.length}/${invocationsKnownFor()} chosen</small></h3><div class="option-grid">${Object.entries(INVOCATIONS).map(([id, inv]) => {
      const on = magic.invocations.includes(id);
      const allowed = invocationAllowed(id);
      const full = !on && magic.invocations.length >= invocationsKnownFor();
      return `<button type="button" class="option ${on ? "on" : ""}" data-invocation="${id}" ${(!allowed && !on) || full ? "disabled" : ""}><b>${inv.name}</b><small>${inv.text}${inv.level ? ` (level ${inv.level})` : ""}${inv.pact ? ` (${PACT_BOONS[inv.pact].name})` : ""}</small></button>`;
    }).join("")}</div></section>`);
    if (magic.pactBoon === "tome" && magic.invocations.includes("book_of_ancient_secrets")) {
      const rituals = magic.rituals || [];
      parts.push(`<section class="learn-section"><h3>Rituals in your Book of Shadows</h3><div class="chips">${rituals.map((id) => `<span class="chip">${escapeHtml(SPELLS[id]?.name || id)}</span>`).join("")}</div>${rituals.length < 2 ? `<button type="button" class="primary" data-choose="rituals">Choose ${2 - rituals.length}</button>` : ""}</section>`);
    }
  }
  if (player.classId === "sorcerer") {
    parts.push(`<section class="learn-section"><h3>Metamagic <small>${magic.metamagic.length}/${metamagicKnownFor()} chosen</small></h3><div class="option-grid">${Object.entries(METAMAGIC).map(([id, m]) => {
      const on = magic.metamagic.includes(id);
      const full = !on && magic.metamagic.length >= metamagicKnownFor();
      return `<button type="button" class="option ${on ? "on" : ""}" data-metamagic="${id}" ${full ? "disabled" : ""}><b>${m.name}</b><small>${m.text} (${id === "twinned" ? "spell level" : m.cost} pt)</small></button>`;
    }).join("")}</div></section>`);
  }
  if (!parts.length) parts.push(`<p class="empty">Nothing to learn right now.${classOf().caster ? "" : " Your class doesn't cast spells."}</p>`);
  if (choose) parts.unshift(spellChooserHtml(choose));
  return parts.join("");
}

function chooserPool(listKey) {
  if (listKey === "rituals") return anyClassSpellList(1, 1).filter((spell) => spell.ritual);
  if (listKey === "swap") return learnableSpells("known");
  return learnableSpells(listKey);
}

function spellChooserHtml(choose) {
  const pool = chooserPool(choose.list);
  const byLevel = new Map();
  for (const spell of pool) {
    if (!byLevel.has(spell.level)) byLevel.set(spell.level, []);
    byLevel.get(spell.level).push(spell);
  }
  return `<section class="chooser"><header><h3>${choose.swapOut ? `Swap ${escapeHtml(SPELLS[choose.swapOut]?.name)} for…` : "Choose a spell"}</h3><button type="button" data-book="cancelchoose">Cancel</button></header>
    ${[...byLevel.entries()].sort((a, b) => a[0] - b[0]).map(([level, list]) => `<h4>${level === 0 ? "Cantrips" : `${SPELL_LEVEL_NAMES[level]} level`}</h4><div class="book-grid">${list.map((spell) => spellCardHtml(spell, { extra: `<div class="card-actions"><button type="button" class="primary" data-learn="${spell.id}">Learn</button></div>` })).join("")}</div>`).join("") || "<p>No spells available.</p>"}</section>`;
}

function spellbookPrepareTab() {
  const magic = ensureMagic();
  const max = preparedCountFor(player.record || player);
  const pool = learnableSpells("prepared");
  const locked = magic.prepLocked;
  const byLevel = new Map();
  for (const spell of pool) {
    if (!byLevel.has(spell.level)) byLevel.set(spell.level, []);
    byLevel.get(spell.level).push(spell);
  }
  return `<p class="prep-note">${locked ? "You prepared your spells for the day. Finish a long rest to change them." : `Choose up to ${max} spells to have ready. When you finish, they stay until your next long rest.`} <b>${magic.prepared.length}/${max}</b> ${!locked ? `<button type="button" class="primary" data-book="lockprep">Finish preparing</button>` : ""}</p>
    ${[...byLevel.entries()].sort((a, b) => a[0] - b[0]).map(([level, list]) => `<h3>${SPELL_LEVEL_NAMES[level]} level</h3><div class="prep-grid">${list.map((spell) => {
      const on = magic.prepared.includes(spell.id);
      return `<button type="button" class="prep ${on ? "on" : ""}" data-prep="${spell.id}" ${locked || (!on && magic.prepared.length >= max) ? "disabled" : ""} title="${escapeHtml(spell.text || "")}"><b>${escapeHtml(spell.name)}</b><small>${spellCastText(spell)} · ${spellRangeText(spell)}${spell.conc ? " · ◎" : ""}${spell.ritual ? " · ritual" : ""}</small></button>`;
    }).join("")}</div>`).join("") || "<p class='empty'>No spells to prepare yet.</p>"}`;
}

function spellbookBrowseTab() {
  const cls = player.classId;
  const list = classSpellList(cls, 9, 0);
  const pool = list.length ? list : anyClassSpellList(9, 0);
  const level = spellbookState.browseLevel ?? 0;
  const levels = [...new Set(pool.map((spell) => spell.level))];
  return `<nav class="pill-row">${levels.map((lv) => `<button type="button" class="pill ${lv === level ? "on" : ""}" data-browse="${lv}">${lv === 0 ? "Cantrips" : SPELL_LEVEL_NAMES[lv]}</button>`).join("")}</nav>
    <div class="book-grid">${pool.filter((spell) => spell.level === level).map((spell) => spellCardHtml(spell)).join("")}</div>`;
}

async function handleSpellbookClick(event) {
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  const data = button.dataset;
  const magic = ensureMagic();
  if (data.book === "close") return closeSpellbook();
  if (data.book === "endconc") endConcentration(`You end ${player.concentration?.name}.`);
  if (data.book === "cancelchoose") spellbookState.choose = null;
  if (data.book === "lockprep") {
    magic.prepLocked = true;
    saveGame();
  }
  if (data.booktab) {
    spellbookState.tab = data.booktab;
    spellbookState.choose = null;
  }
  if (data.browse) spellbookState.browseLevel = Number(data.browse);
  if (data.choose) spellbookState.choose = { list: data.choose };
  if (data.swap) spellbookState.choose = { list: "swap", swapOut: data.swap };
  if (data.learn) {
    const choose = spellbookState.choose;
    if (choose?.list === "swap") {
      magic.known = magic.known.map((id) => (id === choose.swapOut ? data.learn : id));
      magic.swapAt = player.level;
      logEvent("Magic", `You trade ${SPELLS[choose.swapOut]?.name} for ${SPELLS[data.learn]?.name}.`);
    } else if (choose?.list === "racialCantrip") {
      magic.racialCantrip = data.learn;
    } else if (choose?.list?.startsWith("arcanum")) {
      magic.arcanum[Number(choose.list.slice(7))] = data.learn;
    } else if (choose?.list === "rituals") {
      magic.rituals = [...(magic.rituals || []), data.learn];
    } else if (choose) {
      magic[choose.list] = [...(magic[choose.list] || []), data.learn];
      if (choose.list === "spellbook" && magic.prepared.length < preparedCountFor(player.record || player) && !magic.prepLocked) magic.prepared.push(data.learn);
    }
    const owed = magicChoicesOwed();
    const left = choose?.list === "swap" || choose?.list === "racialCantrip" || choose?.list?.startsWith("arcanum") ? 0 : choose?.list === "rituals" ? 2 - (magic.rituals || []).length : owed[choose?.list] || 0;
    if (left <= 0) spellbookState.choose = null;
    player.res = { ...freshResources(player.record, player.level), ...player.res, racial: { ...freshResources(player.record, player.level).racial, ...player.res.racial } };
    saveGame();
  }
  if (data.boon && !magic.pactBoon) {
    magic.pactBoon = data.boon;
    if (data.boon === "chain" && !magic.known.includes("find_familiar") && SPELLS.find_familiar) magic.tome = magic.tome || [];
    saveGame();
  }
  if (data.invocation) {
    const list = magic.invocations;
    magic.invocations = list.includes(data.invocation) ? list.filter((id) => id !== data.invocation) : [...list, data.invocation].slice(0, invocationsKnownFor());
    player.res.invocation = { ...freshSpellResources(player.record, player.level).invocation, ...player.res.invocation };
    syncInvocationPassives();
    saveGame();
  }
  if (data.metamagic) {
    const list = magic.metamagic;
    magic.metamagic = list.includes(data.metamagic) ? list.filter((id) => id !== data.metamagic) : [...list, data.metamagic].slice(0, metamagicKnownFor());
    saveGame();
  }
  if (data.prep && !magic.prepLocked) {
    magic.prepared = magic.prepared.includes(data.prep) ? magic.prepared.filter((id) => id !== data.prep) : [...magic.prepared, data.prep];
    saveGame();
  }
  if (data.font) {
    const level = Number(data.level);
    if (data.font === "toPoints") convertSlotToPoints(level);
    else convertPointsToSlot(level);
    saveGame();
  }
  if (data.bookcast || data.ritual) {
    const entry = data.ritual ? { spell: SPELLS[data.ritual], ability: spellAbility(), use: "ritual", ritual: true } : castableSpells().find((e) => entryKey(e) === data.bookcast);
    if (entry) {
      const level = data.ritual ? entry.spell.level : Number(data.level);
      await castOutsideCombat(entry, level, {}, {});
    }
  }
  renderSpellbook();
}

// Invocations that grant skills apply on choosing.
function syncInvocationPassives() {
  if (hasInvocation("beguiling_influence")) player.skills = [...new Set([...(player.skills || []), "deception", "persuasion"])];
}

// ---------------------------------------------------------------- Character creator: spells

function draftCasterCounts(draft) {
  const scores = finalAbilityScores(draft);
  return {
    cantrips: cantripsKnownFor(draft, 1),
    known: spellsKnownFor(draft, 1),
    prepared: preparedCountFor(draft, 1, scores),
    spellbook: draft.classId === "wizard" ? spellbookSizeFor(1) : 0,
    racial: hasTrait("elfCantrip", draft) ? 1 : 0,
  };
}

function draftMagic(draft) {
  if (!draft.magic || draft.magic.classId !== draft.classId) draft.magic = { ...blankMagic(), classId: draft.classId };
  return draft.magic;
}

function creatorSpellStep(draft) {
  const magic = draftMagic(draft);
  const counts = draftCasterCounts(draft);
  const cls = CLASSES[draft.classId];
  const sections = [];
  const pick = (key, label, pool, max, text) => {
    const chosen = magic[key] || [];
    sections.push(`<section class="creator-section"><h3>${label} <small>${chosen.length}/${max} · ${text}</small></h3>
      <div class="spell-pick-grid">${pool.map((spell) => {
        const on = chosen.includes(spell.id);
        const school = SPELL_SCHOOLS[spell.school]?.color || "#c9b38a";
        return `<button type="button" class="spell-pick ${on ? "on" : ""}" style="--school:${school}" data-spell-pick="${key}" data-spell="${spell.id}" ${!on && chosen.length >= max ? "disabled" : ""} title="${escapeHtml(`${spell.name}: ${spell.text || ""}`)}"><b>${escapeHtml(spell.name)}</b><small>${spellCastText(spell)} · ${spellRangeText(spell)}${spell.conc ? " · ◎" : ""}${spell.ritual ? " · ritual" : ""}</small><em>${escapeHtml(spell.short || spell.text || "")}</em></button>`;
      }).join("")}</div></section>`);
  };
  if (counts.cantrips) pick("cantrips", "Cantrips", classSpellList(draft.classId, 0), counts.cantrips, "cast at will");
  if (counts.known) pick("known", "1st-level spells", classSpellList(draft.classId, 1, 1), counts.known, "spells you know");
  if (counts.spellbook) pick("spellbook", "Spellbook", classSpellList("wizard", 1, 1), counts.spellbook, "six spells in your book");
  if (counts.prepared && draft.classId !== "wizard" && draft.classId !== "paladin") pick("prepared", "Prepared spells", classSpellList(draft.classId, 1, 1), counts.prepared, `${CLASSES[draft.classId].caster.toUpperCase()} modifier + level; you can change them after any long rest`);
  if (counts.prepared && draft.classId === "wizard") pick("prepared", "Prepared from your book", classSpellList("wizard", 1, 1).filter((spell) => (magic.spellbook || []).includes(spell.id)), counts.prepared, "INT modifier + level");
  if (counts.racial) {
    const chosen = magic.racialCantrip ? [magic.racialCantrip] : [];
    sections.push(`<section class="creator-section"><h3>High Elf cantrip <small>${chosen.length}/1 · a wizard cantrip, cast with Intelligence</small></h3><div class="spell-pick-grid">${classSpellList("wizard", 0).map((spell) => `<button type="button" class="spell-pick ${chosen.includes(spell.id) ? "on" : ""}" data-spell-racial="${spell.id}" title="${escapeHtml(spell.text || "")}"><b>${escapeHtml(spell.name)}</b><small>${spellRangeText(spell)}</small><em>${escapeHtml(spell.short || spell.text || "")}</em></button>`).join("")}</div></section>`);
  }
  const racial = racialSpells(draft, 20).filter((entry) => !(hasTrait("elfCantrip", draft)));
  if (racial.length) sections.push(`<section class="creator-section"><h3>Racial magic</h3><ul class="trait-list">${racialSpells(draft, 20).map((entry) => `<li><b>${escapeHtml(SPELLS[entry.id].name)}</b> ${entry.use === "atWill" ? "at will" : "once per long rest"}${entry.id === "hellish_rebuke" ? " from 3rd level" : entry.id === "darkness" ? " from 5th level" : entry.id === "faerie_fire" ? " from 3rd level" : ""}.</li>`).join("")}</ul></section>`);
  const intro = cls.caster
    ? `<p class="step-intro">${cls.name}s ${cls.slotTable === "pact" ? "cast with Pact Magic: few slots, all at your highest level, back after a short rest" : PREPARED_CASTERS.has(draft.classId) ? "prepare spells each day from their list" : "know a fixed set of spells, swapping one as they level"}. ${draft.classId === "paladin" || draft.classId === "ranger" ? "Your spellcasting begins at 2nd level; you'll choose then." : "Pick your starting spells below, or leave it to Quick Start."}</p>`
    : `<p class="step-intro">${cls.name}s don't cast spells.${racial.length || counts.racial ? " Your ancestry gives you a little magic all the same." : ""}</p>`;
  return `<div class="creator-step spells-step">${intro}${sections.join("")}</div>`;
}

function handleCreatorSpellClick(data, draft) {
  const magic = draftMagic(draft);
  if (data.spellPick) {
    const key = data.spellPick;
    const counts = draftCasterCounts(draft);
    const max = { cantrips: counts.cantrips, known: counts.known, spellbook: counts.spellbook, prepared: counts.prepared }[key] || 0;
    const list = magic[key] || [];
    magic[key] = list.includes(data.spell) ? list.filter((id) => id !== data.spell) : [...list, data.spell].slice(0, max);
    if (key === "spellbook") magic.prepared = (magic.prepared || []).filter((id) => magic.spellbook.includes(id));
    return true;
  }
  if (data.spellRacial) {
    magic.racialCantrip = data.spellRacial;
    return true;
  }
  return false;
}

// Fills whatever the player left blank with sensible picks before the hero is made.
function completeDraftMagic(draft) {
  const magic = draftMagic(draft);
  const suggestion = suggestedMagic(draft, 1, finalAbilityScores(draft));
  const counts = draftCasterCounts(draft);
  const top = (key, max) => {
    const have = magic[key] || [];
    for (const id of suggestion[key] || []) if (have.length < max && !have.includes(id)) have.push(id);
    magic[key] = have;
  };
  top("cantrips", counts.cantrips);
  if (counts.known) top("known", counts.known);
  if (counts.spellbook) top("spellbook", counts.spellbook);
  if (counts.prepared) {
    if (draft.classId === "wizard") magic.prepared = (magic.prepared || []).filter((id) => magic.spellbook.includes(id));
    const pool = draft.classId === "wizard" ? magic.spellbook : classSpellList(draft.classId, 1, 1).map((spell) => spell.id);
    for (const id of [...(suggestion.prepared || []), ...pool]) if (magic.prepared.length < counts.prepared && pool.includes(id) && !magic.prepared.includes(id)) magic.prepared.push(id);
  }
  if (counts.racial && !magic.racialCantrip) magic.racialCantrip = "fire_bolt";
  magic.swapAt = 1;
  return magic;
}
