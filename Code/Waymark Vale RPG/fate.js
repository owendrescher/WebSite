"use strict";
// Falling, and what happens next: death saving throws, companions who come running, and
// what it costs you if nobody gets there in time.

const FATE_PIPS = [0, 1, 2];
const deathPanel = document.createElement("section");
deathPanel.id = "deathPanel";
deathPanel.className = "hud death-panel hidden";
deathPanel.setAttribute("aria-label", "Death saving throws");
deathPanel.innerHTML = `<p class="eyebrow">You're dying</p><div class="death-rows"><div><span>Successes</span><i></i><i></i><i></i></div><div><span>Failures</span><i></i><i></i><i></i></div></div><p id="deathNote" aria-live="polite"></p><button type="button" id="deathRoll">Death saving throw <kbd>Space</kbd></button>`;
document.getElementById("combatPanel").before(deathPanel);

function showDeathPanel(note, canRoll = false) {
  const dying = combatState?.dying;
  deathPanel.classList.toggle("hidden", !dying);
  document.body.classList.toggle("hero-dying", !!dying);
  if (!dying) return;
  const rows = deathPanel.querySelectorAll(".death-rows > div");
  FATE_PIPS.forEach((i) => {
    rows[0].querySelectorAll("i")[i].className = i < dying.good ? "on" : "";
    rows[1].querySelectorAll("i")[i].className = i < dying.bad ? "on" : "";
  });
  deathPanel.querySelector(".eyebrow").textContent = dying.stable ? "Stable, and out cold" : "You're dying";
  if (note !== undefined) document.getElementById("deathNote").textContent = note;
  document.getElementById("deathRoll").disabled = !canRoll;
}

// ------------------------------------------------------------------ Going down

const isBrawl = (fight) => fight.foes.length > 0 && fight.foes.every((foe) => foe.npcRef);

function standingFriends(fight = combatState) {
  return (fight?.fighters || []).filter((f) => f.ally && fighterAlive(f));
}

async function heroGoesDown(fight) {
  fight.dying = { good: 0, bad: 0, stable: false };
  player.hp = 0;
  const mine = fight.turn === "player";
  fight.turn = "enemy";
  fight.busy = true;
  fight.mode = null;
  hideCombatTip();
  clearTray();
  endConcentration("You fall, and your spell unravels.");
  addStatus(player, "unconscious", { quiet: true });
  combatSound("defeat");
  fxFlash("#5b0d09", 0.45);
  fxShake(11);
  fight.slowmo = 0.8;
  const fx = actorFx(player);
  fight.status = "You're out cold. Hold on.";
  appendCombatLog("You go down at 0 HP. Death saving throws begin on your turn.");
  showDeathPanel(standingFriends(fight).length ? "Your friends have seen you fall." : "Nobody is left standing beside you.");
  updateHud();
  updateCombatPanel();
  renderInitiative(true);
  await combatTween(0.9, (p) => {
    fx.tilt = (Math.PI / 2.1) * Math.min(1, p * 1.3);
  });
  await combatWait(0.9);
  if (mine && combatState === fight) {
    const done = fight.endTurn;
    fight.endTurn = null;
    done?.();
  }
}

// Back on your feet, or at least awake.
function heroRises(hp, how) {
  const fight = combatState;
  if (!fight?.dying) return;
  fight.dying = null;
  player.hp = clamp(hp, 1, player.maxHp);
  for (const status of statusesOf(player).filter((entry) => entry.id === "unconscious")) removeStatus(player, status, { quiet: true });
  addStatus(player, "prone", { quiet: true });
  const fx = actorFx(player);
  const from = fx.tilt;
  combatTween(0.6, (p) => {
    fx.tilt = from * (1 - p);
  });
  fxPillar(player.x, player.y, { color: "#ffe9a8", glow: "#ffffff" }, { width: 24, height: 130, life: 0.7 });
  combatSound("heal");
  appendCombatLog(`${how} You're conscious again, with ${player.hp} HP.`);
  showDeathPanel();
  updateHud();
  updateCombatPanel();
  renderInitiative(true);
}

// ------------------------------------------------------------------ The saves themselves

let deathRollReady = null;
function awaitDeathRoll() {
  return new Promise((resolve) => {
    const timer = setTimeout(() => deathRollReady?.(), 7000);
    deathRollReady = () => {
      clearTimeout(timer);
      deathRollReady = null;
      resolve();
    };
  });
}
document.getElementById("deathRoll").addEventListener("click", () => deathRollReady?.());
window.addEventListener("keydown", (event) => {
  if (!deathRollReady || ![" ", "Enter"].includes(event.key)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  deathRollReady();
}, true);

async function deathSaveTurn(fight, quick = false) {
  const { dying } = fight;
  fight.active = fight.heroF;
  fight.actor = player;
  focusOn(fight.heroF);
  updateCombatPanel();
  if (!quick) await turnBanner("Death Saving Throw", `Round ${fight.round}`, "hero");
  if (!fightLive(fight) || !fight.dying) return;
  showDeathPanel("10 or more holds on. A 20 opens your eyes. A 1 counts twice.", true);
  if (!quick) await awaitDeathRoll();
  if (combatState !== fight || !fight.dying) return;
  let roll = 1 + Math.floor(Math.random() * 20);
  if (roll === 1 && hasTrait("lucky")) roll = 1 + Math.floor(Math.random() * 20);
  const aid = rollStatusDice(statusMods(player).saveDice);
  const bonus = aid.total + (gearFx().saves || 0);
  const total = roll + bonus;
  const good = roll === 20 || (roll !== 1 && total >= 10);
  showDiceRoll({ roll, bonus, total, dc: 10, success: good, label: "Death save" }, { reason: "Death Saving Throw", breakdown: roll === 20 ? "A natural 20!" : roll === 1 ? "A natural 1: two failures" : `${roll}${bonus ? modText(bonus) : ""} = ${total}` });
  showDeathPanel("…");
  await combatWait(1.7);
  if (combatState !== fight || !fight.dying) return;
  if (roll === 20) {
    heroRises(1, "A natural 20! Something in you refuses.");
    await combatWait(0.8);
    return;
  }
  if (good) dying.good += 1;
  else dying.bad += roll === 1 ? 2 : 1;
  combatSound(good ? "turn" : "miss");
  appendCombatLog(`Death save: ${good ? "success" : roll === 1 ? "a natural 1, two failures" : "failure"} (${dying.good} to ${Math.min(3, dying.bad)}).`);
  if (dying.good >= 3) {
    dying.stable = true;
    appendCombatLog("Your breathing steadies. You're stable.");
  }
  showDeathPanel(dying.stable ? "You're out of danger, but not awake." : good ? "You hold on." : "It's getting darker.");
  await combatWait(1);
  if (dying.bad >= 3) await heroDies(fight);
}

// Hit while you're down: a failed save, or two if they're close enough to make sure.
async function strikeTheFallen(fight) {
  const { dying } = fight;
  const weight = fight.blow || 1;
  fight.blow = 0;
  dying.bad += weight;
  dying.stable = false;
  dying.good = dying.good >= 3 ? 0 : dying.good;
  appendCombatLog(`Struck while you're down: ${weight === 2 ? "two failed death saves" : "a failed death save"}.`);
  showDeathPanel("The blow lands on you where you lie.");
  await combatWait(0.9);
  if (dying.bad >= 3) await heroDies(fight);
}

// Three failures. Anyone still beside you gets one desperate try.
async function heroDies(fight) {
  if (fight.resolved || !fight.dying) return;
  for (const f of standingFriends(fight).filter((other) => other.ent.companion && other.ent.ctype === "person" && canAct(other.ent))) {
    const comp = f.ent;
    focusOn(f);
    showDeathPanel(`${comp.name} won't let you go.`);
    await combatWait(0.8);
    if (["cleric", "druid", "bard", "paladin"].includes(comp.classId) && comp.level >= 5 && comp.revivedAt !== (player.restEpoch || 0)) {
      comp.revivedAt = player.restEpoch || 0;
      fxPillar(player.x, player.y, { color: "#fff3c0", glow: "#ffffff" }, { width: 34, height: 190, life: 1.1 });
      await combatWait(0.9);
      heroRises(1, `${comp.name} presses a diamond to your chest and casts Revivify.`);
      gainBond(comp, 2);
      return;
    }
    const skill = companionSkills(comp).includes("medicine");
    const bonus = 1 + (skill ? proficiencyForLevel(comp.level) + 1 : 0);
    const roll = 1 + Math.floor(Math.random() * 20);
    const ok = roll + bonus >= 15;
    showDiceRoll({ roll, bonus, total: roll + bonus, dc: 15, success: ok, label: "Revive" }, { reason: `${comp.name} tries to bring you back`, breakdown: `Medicine ${roll}${modText(bonus)} = ${roll + bonus}` });
    await combatWait(2);
    if (ok) {
      heroRises(1, `${comp.name} beats the breath back into you.`);
      gainBond(comp, 2);
      return;
    }
    appendCombatLog(`${comp.name} works on you, and works on you. Nothing.`);
  }
  await heroDefeated(fight, "dead");
}

// ------------------------------------------------------------------ Friends who come running

// Gets beside you, if their legs allow it.
async function reachTheFallen(f) {
  const { heroF } = combatState;
  if (fighterGap(f, heroF) <= 1) return true;
  const budget = effectiveSpeed(f.ent, f.speed);
  if (budget < GRID_FEET) return false;
  const field = pathField(f, budget);
  const spot = approachSquare(f, heroF, budget);
  const steps = spot ? pathTo(field, spot.tx, spot.ty) : closestApproach(field, heroF);
  if (steps.length) await walkPath(f, steps);
  return fighterAlive(f) && fighterGap(f, heroF) <= 1;
}

// True if seeing to you took up their turn.
async function tendTheFallen(f) {
  const fight = combatState;
  const comp = f.ent;
  const { dying, heroF } = fight;
  if (!dying || comp.ctype !== "person" || !canAct(comp)) return false;
  if (comp.heals > 0 && fighterGap(f, heroF) * GRID_FEET <= 60) {
    comp.heals -= 1;
    const amount = rollDicePlain(1 + Math.floor((comp.level - 1) / 4), 4) + 3;
    await lungeAt(f, heroF, 4);
    fxRing?.(player.x, player.y, "#9fe08a");
    fxFloat(`+${amount}`, "#9fe08a", player.x, player.y - 50, 20);
    heroRises(amount, `${comp.name} calls out a Healing Word.`);
    await combatWait(0.8);
    return false;
  }
  const mine = player.inventory.find((item) => item.heal && item.potion);
  const potion = comp.potions > 0 || mine;
  if (dying.stable && !potion) return false;
  // The reckless would sooner win the fight first, until it's nearly too late.
  if (comp.temper === "reckless" && dying.bad < 2 && Math.random() < 0.5) return false;
  if (!(await reachTheFallen(f))) {
    if (fightLive(fight) && fighterAlive(f)) appendCombatLog(`${comp.name} fights to get to you.`);
    return fightLive(fight) && fighterAlive(f);
  }
  faceToward(comp, player.x, player.y);
  await lungeAt(f, heroF, 4);
  if (potion) {
    const dice = comp.potions > 0 ? [2, 4, 2] : mine.heal;
    if (comp.potions > 0) comp.potions -= 1;
    else removeInventoryItem(mine.uid);
    const amount = rollDicePlain(dice[0], dice[1]) + dice[2];
    fxFloat(`+${amount}`, "#9fe08a", player.x, player.y - 50, 20);
    heroRises(amount, `${comp.name} tips ${mine && !(comp.potions > 0) ? "a potion from your pack" : "a potion"} between your teeth.`);
  } else {
    const bonus = 1 + (companionSkills(comp).includes("medicine") ? proficiencyForLevel(comp.level) + 1 : 0);
    const roll = 1 + Math.floor(Math.random() * 20);
    const ok = roll + bonus >= 10;
    showDiceRoll({ roll, bonus, total: roll + bonus, dc: 10, success: ok, label: "Stabilize" }, { reason: `${comp.name} tends your wounds`, breakdown: `Medicine ${roll}${modText(bonus)} = ${roll + bonus}` });
    await combatWait(1.6);
    if (fight.dying && ok) fight.dying.stable = true;
    appendCombatLog(ok ? `${comp.name} stops the bleeding. You're stable.` : `${comp.name} can't stop the bleeding.`);
    showDeathPanel(ok ? "Out of danger, but not awake." : `${comp.name} is doing what they can.`);
  }
  await combatWait(0.7);
  return true;
}

{
  // Eyes shut.
  const baseDraw = drawPlayer;
  drawPlayer = function drawPlayerDown(cam) {
    const kept = portraitFace;
    if (combatState?.dying || combatState?.fate) portraitFace = { blink: true, open: 0, smile: -0.4 };
    try {
      baseDraw(cam);
    } finally {
      portraitFace = kept;
    }
  };

  const baseAct = companionAct;
  companionAct = async function companionActForTheFallen(f) {
    if (combatState?.dying && (await tendTheFallen(f))) return;
    if (combatState && fighterAlive(f)) await baseAct(f);
  };

  // The savage and the dead don't stop when you fall. Most people do.
  const baseChoose = foeChooseTarget;
  foeChooseTarget = function foeChooseTargetOrFallen(f) {
    const pick = baseChoose(f);
    if (pick || !combatState?.dying) return pick;
    const savage = ["undead", "beast", "monstrosity", "fiend", "aberration", "ooze", "plant"].includes(creatureType(f.ent)) || hashString(String(f.ent.id)) % 4 === 0;
    return savage ? combatState.heroF : null;
  };

  const baseHit = heroTakesHit;
  heroTakesHit = function heroTakesHitWhileDown(...args) {
    const fight = combatState;
    if (fight?.dying) fight.blow = fight.active && fighterGap(fight.active, fight.heroF) <= 1 ? 2 : 1;
    return baseHit(...args);
  };

  const baseHeal = healCreature;
  healCreature = async function healCreatureOrFallen(ent, amount, label) {
    if (ent !== player || !combatState?.dying || amount <= 0) return baseHeal(ent, amount, label);
    heroRises(amount, `${label || "Healing"} reaches you.`);
    return player.hp;
  };

  // The fight's won, but you may not have been awake to see it.
  const baseWin = resolveCombatWin;
  resolveCombatWin = async function resolveCombatWinWithFallen(...args) {
    const fight = combatState;
    if (fight?.dying) {
      const friend = standingFriends(fight).find((f) => f.ent.companion && f.ent.ctype === "person");
      if (friend) {
        focusOn(fight.heroF);
        await combatWait(0.5);
        heroRises(1, `The last of them falls, and ${friend.ent.name} is at your side at once.`);
      } else {
        while (combatState === fight && !fight.resolved && fight.dying && !fight.dying.stable) await deathSaveTurn(fight);
        if (combatState !== fight || fight.resolved) return undefined;
        if (fight.dying) {
          heroRises(1, "It's quiet when you open your eyes. Hours have gone by.");
          fight.lostHours = 1 + Math.floor(Math.random() * 4);
        }
      }
      if (combatState !== fight || fight.resolved) return undefined;
    }
    const out = await baseWin(...args);
    if (fight?.lostHours) advanceWorldTime(fight.lostHours * 60);
    return out;
  };

  const baseFinish = finishCombat;
  finishCombat = function finishCombatAndPanel(fight) {
    fight.dying = null;
    baseFinish(fight);
    showDeathPanel();
    deathRollReady?.();
  };
}

// ------------------------------------------------------------------ What it costs

// Loose things in the pack, dearest likeliest to be missed. Tools, stories and what you're wearing stay.
function lootLost(share) {
  const stacks = inventoryStacks((item) => !itemIsEquipped(item) && item.type !== "tool" && item.cat !== "supply" && item.type !== "pack" && !item.ammoFor && !["epic", "legendary"].includes(item.rarity) && !item.story);
  const count = Math.min(5, Math.ceil(stacks.length * share));
  const lost = [];
  for (let i = 0; i < count && stacks.length; i += 1) {
    const pick = weightedChoice(Math.random, stacks.map((stack) => [stack, 2 + Math.sqrt(stack.item.value || 1)]));
    stacks.splice(stacks.indexOf(pick), 1);
    const gone = pick.items.slice(0, Math.ceil(pick.items.length / 2));
    for (const item of gone) removeInventoryItem(item.uid);
    lost.push(`${pick.item.name}${gone.length > 1 ? ` ×${gone.length}` : ""}`);
  }
  return lost;
}

function takeDeathToll(kind) {
  const share = { dead: 0.3, robbed: 0.15 }[kind] || 0;
  const gold = kind === "brawl" ? Math.min(player.gold, 4) : Math.min(player.gold, Math.max(5, Math.round(player.gold * share)));
  player.gold -= gold;
  const lost = kind === "brawl" ? [] : lootLost(kind === "dead" ? 0.3 : 0.12);
  player.hp = kind === "robbed" ? 1 : Math.max(1, Math.floor(player.maxHp * 0.35));
  if (kind === "dead") player.exhaustion = Math.max(player.exhaustion || 0, Math.min(3, (player.exhaustion || 0) + 1));
  return { kind, gold, lost };
}

function wakeAfter({ kind, gold, lost }) {
  const inn = tavernkeeper.homeName;
  const text = {
    dead: `You were dead. Then you weren't: a cold floor, a priest's hand, and the back room of ${inn}. "Somebody paid for that," ${firstName(tavernkeeper.name)} says. "Somebody being you."`,
    robbed: `You come round in the back room of ${inn}. A carter found you by the road, breathing, with your pack turned out beside you.`,
    brawl: `You come round in the back room of ${inn} with a wet cloth on your face. Everybody's too polite to mention it.`,
  }[kind];
  const notes = [];
  if (gold) notes.push(`- ${gold} gold gone`);
  if (lost.length) notes.push(`- Missing: ${lost.join(", ")}`);
  if (kind === "dead" && NEEDS_ON) notes.push("- One level of exhaustion. A long rest helps");
  advanceWorldTime({ dead: 600, robbed: 240, brawl: 60 }[kind]);
  logEvent("Fate", `${{ dead: "You died, and were brought back", robbed: "You were left for dead", brawl: "You were knocked out" }[kind]}. ${gold ? `${gold} gold gone. ` : ""}${lost.length ? `Lost: ${lost.join(", ")}.` : ""}`);
  showStoryPanel({ eyebrow: worldTimeLabel(), title: { dead: "Brought Back", robbed: "Left for Dead", brawl: "Knocked Out" }[kind], text, notes, options: [{ label: "Get up", leave: true, run: closeSkillSite }] });
  updateHud();
  saveGame();
}
