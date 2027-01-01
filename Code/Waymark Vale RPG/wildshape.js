"use strict";
// Wild Shape: becoming something else. A form has its own hit points, strength, claws and shape;
// when it's beaten you're yourself again, with whatever damage was left over.

// [name, CR, HP, AC, speed, STR, DEX, CON, attacks, look, extras]
// An attack: [name, dice, sides, type, rider]
const biteProne = (dc) => ({ save: "str", dc, cond: "prone", rounds: null });
const grab = (dc) => ({ save: "str", dc, cond: "restrained", rounds: 2 });
const FORMS = {
  cat: ["Cat", 0, 2, 12, 40, 3, 15, 10, [["Claws", 1, 2, "slashing"]], { spec: "cat", scale: 0.62 }, { skills: ["stealth", "perception"] }],
  raven: ["Raven", 0, 1, 12, 50, 2, 14, 8, [["Beak", 1, 2, "piercing"]], { art: "bird", color: "#23262e", wing: "#3a3f4b", scale: 0.7 }, { flies: true, skills: ["perception"] }],
  wolf: ["Wolf", 0.25, 11, 13, 40, 12, 15, 12, [["Bite", 2, 4, "piercing", biteProne(11)]], { foe: "Wolf" }, { pack: true, skills: ["perception", "stealth"] }],
  panther: ["Panther", 0.25, 13, 12, 50, 14, 15, 10, [["Bite", 1, 6, "piercing"], ["Claws", 1, 4, "slashing", biteProne(12)]], { spec: { body: "#24222a", accent: "#15141a", headColor: "#2c2a33", ears: "point", earColor: "#15141a", tail: 1.2, tailColor: "#24222a", legs: 11, bodyHeight: 7, head: 5.6, snout: 0.5, eye: "#d8c040" }, scale: 1, long: 1.25 }, { skills: ["stealth", "perception"] }],
  elk: ["Elk", 0.25, 13, 10, 50, 16, 10, 12, [["Ram", 1, 6, "bludgeoning", biteProne(13)]], { spec: "deer", scale: 1.25 }, {}],
  boar: ["Boar", 0.25, 11, 11, 40, 13, 11, 12, [["Tusk", 1, 6, "slashing", biteProne(11)]], { foe: "Stoneback Boar", scale: 0.9 }, {}],
  blackbear: ["Black Bear", 0.5, 19, 11, 40, 15, 10, 14, [["Bite", 1, 6, "piercing"], ["Claws", 2, 4, "slashing"]], { bear: "#2e2824", scale: 1.15 }, { multi: 2, skills: ["perception"] }],
  ape: ["Ape", 0.5, 19, 12, 30, 16, 14, 14, [["Fist", 1, 6, "bludgeoning"], ["Fist", 1, 6, "bludgeoning"]], { art: "ape", color: "#3c342e", scale: 1 }, { multi: 2, skills: ["athletics", "perception"] }],
  crocodile: ["Crocodile", 0.5, 19, 12, 20, 15, 10, 13, [["Bite", 1, 10, "piercing", grab(12)]], { art: "croc", color: "#55663c", scale: 1 }, { skills: ["stealth"] }],
  warhorse: ["Warhorse", 0.5, 19, 11, 60, 18, 12, 13, [["Hooves", 2, 6, "bludgeoning", biteProne(14)]], { spec: "horse", scale: 1.2 }, {}],
  brownbear: ["Brown Bear", 1, 34, 11, 40, 19, 10, 16, [["Bite", 1, 8, "piercing"], ["Claws", 2, 6, "slashing"]], { foe: "Brown Bear" }, { multi: 2, skills: ["perception"] }],
  direwolf: ["Dire Wolf", 1, 37, 14, 50, 17, 15, 15, [["Bite", 2, 6, "piercing", biteProne(13)]], { foe: "Dire Wolf" }, { pack: true, skills: ["perception", "stealth"] }],
  lion: ["Lion", 1, 26, 12, 50, 17, 15, 13, [["Bite", 1, 8, "piercing"], ["Claws", 1, 6, "slashing", biteProne(13)]], { art: "lion", scale: 1.2 }, { pack: true, multi: 2, skills: ["stealth", "perception"] }],
  tiger: ["Tiger", 1, 37, 12, 40, 17, 15, 14, [["Bite", 1, 10, "piercing"], ["Claws", 1, 8, "slashing", biteProne(13)]], { art: "tiger", scale: 1.25 }, { multi: 2, skills: ["stealth", "perception"] }],
  spider: ["Giant Spider", 1, 26, 14, 30, 14, 16, 12, [["Bite", 1, 8, "piercing", { save: "con", dc: 11, dice: [2, 8], type: "poison", half: true, cond: "poisoned" }]], { foe: "Giant Spider" }, { skills: ["stealth"], web: true, darkvision: true }],
  eagle: ["Giant Eagle", 1, 26, 13, 80, 16, 17, 13, [["Beak", 1, 6, "piercing"], ["Talons", 2, 6, "slashing"]], { art: "bird", color: "#6a4a2a", wing: "#4a3220", head: "#efe6d0", scale: 1.7 }, { flies: true, multi: 2, skills: ["perception"] }],
  toad: ["Giant Toad", 1, 39, 11, 20, 15, 13, 13, [["Bite", 1, 10, "piercing", { ...grab(13), dice: [1, 10], type: "poison" }]], { art: "toad", color: "#6f7a3a", scale: 1.3 }, { skills: ["stealth"], darkvision: true }],
  polarbear: ["Polar Bear", 2, 42, 12, 40, 20, 10, 16, [["Bite", 1, 8, "piercing"], ["Claws", 2, 6, "slashing"]], { bear: "#e6e8e4", scale: 1.6 }, { multi: 2, skills: ["perception"] }],
  rhino: ["Rhinoceros", 2, 45, 11, 40, 21, 8, 15, [["Gore", 2, 8, "bludgeoning", biteProne(15)]], { art: "rhino", scale: 1.6 }, {}],
  sabertooth: ["Saber-Toothed Tiger", 2, 52, 12, 40, 18, 14, 15, [["Bite", 1, 10, "piercing"], ["Claws", 2, 6, "slashing", biteProne(14)]], { art: "saber", scale: 1.4 }, { multi: 2, skills: ["stealth", "perception"] }],
  constrictor: ["Giant Constrictor Snake", 2, 60, 12, 30, 19, 14, 12, [["Bite", 2, 6, "piercing"], ["Constrict", 2, 8, "bludgeoning", grab(16)]], { art: "snake", color: "#7a6a34", scale: 1.5 }, { skills: ["perception"] }],
  scorpion: ["Giant Scorpion", 3, 52, 15, 40, 15, 13, 15, [["Claw", 1, 8, "bludgeoning"], ["Claw", 1, 8, "bludgeoning", grab(12)], ["Sting", 1, 10, "piercing", { save: "con", dc: 12, dice: [4, 10], type: "poison", half: true }]], { foe: "Giant Scorpion" }, { multi: 3 }],
  ankylosaurus: ["Ankylosaurus", 3, 68, 17, 30, 19, 11, 15, [["Tail", 4, 6, "bludgeoning", biteProne(14)]], { art: "ankylosaur", scale: 1.6 }, {}],
  elephant: ["Elephant", 4, 76, 12, 40, 22, 9, 17, [["Gore", 3, 8, "piercing", biteProne(12)]], { art: "elephant", color: "#8a8886", scale: 1.75 }, {}],
  triceratops: ["Triceratops", 5, 95, 13, 50, 22, 9, 17, [["Gore", 4, 8, "piercing", biteProne(13)]], { art: "triceratops", scale: 1.75 }, {}],
  giantcroc: ["Giant Crocodile", 5, 85, 14, 30, 21, 9, 17, [["Bite", 3, 10, "piercing", grab(16)], ["Tail", 2, 8, "bludgeoning", biteProne(16)]], { art: "croc", color: "#46552f", scale: 1.7 }, { multi: 2, skills: ["stealth"] }],
  mammoth: ["Mammoth", 6, 126, 13, 40, 24, 9, 21, [["Gore", 4, 8, "piercing", biteProne(18)]], { art: "elephant", color: "#5a3f2a", woolly: true, scale: 2 }, {}],
  air: ["Air Elemental", 5, 90, 15, 90, 14, 20, 14, [["Slam", 2, 8, "bludgeoning"], ["Slam", 2, 8, "bludgeoning", { save: "str", dc: 13, push: 20, cond: "prone", rounds: null }]], { art: "elemental", kind: "air", scale: 1.5 }, { multi: 2, flies: true, elemental: true, resist: ["lightning", "thunder", "nonmagical"], immune: ["poison"] }],
  earth: ["Earth Elemental", 5, 126, 17, 30, 20, 8, 20, [["Slam", 2, 8, "bludgeoning"], ["Slam", 2, 8, "bludgeoning"]], { art: "elemental", kind: "earth", scale: 1.6 }, { multi: 2, elemental: true, resist: ["nonmagical"], immune: ["poison"] }],
  fire: ["Fire Elemental", 5, 102, 13, 50, 10, 17, 16, [["Touch", 2, 6, "fire"], ["Touch", 2, 6, "fire", { dice: [1, 10], type: "fire" }]], { art: "elemental", kind: "fire", scale: 1.5 }, { multi: 2, elemental: true, burns: true, resist: ["nonmagical"], immune: ["fire", "poison"] }],
  water: ["Water Elemental", 5, 114, 14, 30, 18, 14, 18, [["Slam", 2, 8, "bludgeoning"], ["Slam", 2, 8, "bludgeoning", grab(15)]], { art: "elemental", kind: "water", scale: 1.6 }, { multi: 2, elemental: true, resist: ["acid", "nonmagical"], immune: ["poison"] }],
  sheep: ["Sheep", 0, 5, 10, 20, 8, 10, 10, [["Butt", 1, 4, "bludgeoning"]], { spec: "sheep", scale: 0.95 }, { hidden: true }],
  // The greater shapes Shapechange and True Polymorph reach for.
  reddragon: ["Young Red Dragon", 10, 178, 18, 40, 23, 10, 21, [["Bite", 2, 10, "piercing", { dice: [1, 6], type: "fire" }], ["Claw", 2, 6, "slashing"], ["Claw", 2, 6, "slashing"]], { foe: "Young Red Dragon" }, { hidden: true, multi: 3, flies: true, immune: ["fire"] }],
  stonegiant: ["Stone Giant", 7, 126, 17, 40, 23, 15, 20, [["Greatclub", 3, 8, "bludgeoning"], ["Greatclub", 3, 8, "bludgeoning"]], { art: "elemental", kind: "earth", scale: 1.8 }, { hidden: true, multi: 2 }],
  treant: ["Treant", 9, 138, 16, 30, 23, 8, 21, [["Slam", 3, 6, "bludgeoning"], ["Slam", 3, 6, "bludgeoning"]], { art: "treant", scale: 1.8 }, { hidden: true, multi: 2, resist: ["bludgeoning", "piercing"] }],
};
for (const [id, [name, cr, hp, ac, speed, str, dex, con, attacks, look, extras]] of Object.entries(FORMS)) {
  FORMS[id] = { id, name, cr, hp, ac, speed, str, dex, con, attacks, look, ...extras };
}
const crText = (cr) => ({ 0.25: "1/4", 0.5: "1/2" }[cr] || String(cr));

function currentForm() {
  const held = player.res?.form;
  return held ? FORMS[held.id] || null : null;
}

function wildShapeLimit() {
  if (H.has("moon")) return H.lv >= 6 ? Math.floor(H.lv / 3) : 1;
  return H.lv >= 8 ? 1 : H.lv >= 4 ? 0.5 : 0.25;
}

function formsOpen({ cr } = {}) {
  const limit = cr ?? wildShapeLimit();
  return Object.values(FORMS).filter((form) => {
    if (form.hidden) return false;
    if (form.elemental) return cr === undefined && H.has("moon") && H.lv >= 10;
    if (form.flies && cr === undefined && H.lv < 8) return false;
    return form.cr <= limit;
  }).sort((a, b) => b.cr - a.cr || b.hp - a.hp);
}

// ------------------------------------------------------------------ Changing, and changing back

function takeForm(id, minutes) {
  const form = FORMS[id];
  if (!form || !player.record) return;
  if (player.res.form) dropForm({ quiet: true });
  const { str, dex, con } = player.stats;
  player.res.form = { id, hp: form.hp, max: form.hp, own: { str, dex, con }, until: worldMinutes() + (minutes ?? Math.max(1, Math.floor(H.lv / 2)) * 60), at: 0 };
  if (form.flies && combatState) player.flies = true;
  formPuff();
  syncPlayerDerived();
  updateHud();
  if (combatState) updateCombatPanel();
  saveGame();
}

function dropForm({ quiet, why } = {}) {
  const held = player.res?.form;
  if (!held) return;
  const form = FORMS[held.id];
  player.res.form = null;
  if (held.cast) endCast(held.cast, null);
  Object.assign(player.stats, held.own);
  if (form?.flies) player.flies = false;
  if (!quiet) formPuff();
  syncPlayerDerived();
  updateHud();
  if (combatState) updateCombatPanel();
  if (quiet) return;
  H.say(why || `You let the ${form?.name.toLowerCase() || "shape"} go, and stand up as yourself.`);
  saveGame();
}

function formPuff() {
  fxPuffs(player.x, player.y - 16, "#b7d08a", 16, 16, 30);
  fxPuffs(player.x, player.y - 10, "#f0e8c8", 8, 12, 22);
  fxRing(player.x, player.y, "#b7f08a");
}

function healForm(amount) {
  const held = player.res.form;
  if (!held) return;
  const before = held.hp;
  held.hp = Math.min(held.max, held.hp + amount);
  fxFloat(`+${held.hp - before}`, "#9be08a", player.x, player.y - 60, 20);
  H.say(`Your form mends ${held.hp - before} HP.`);
  updateHud();
  if (combatState) updateCombatPanel();
}

// Folded into the derived numbers each time they're worked out.
function applyFormStats() {
  const form = currentForm();
  if (!form) return;
  Object.assign(player.stats, { str: form.str, dex: form.dex, con: form.con });
  player.ac = form.ac + (player.tempAc || 0);
  player.speed = form.speed;
}

// What the form lends you, as one more feature on the list.
function formFeature() {
  const form = currentForm();
  if (!form) return null;
  return form.fx ||= {
    _name: form.name, _text: "", skills: form.skills || [], resist: form.resist || [], immune: form.immune || [], darkvision: form.darkvision || null,
    edges: (e) => { if (form.pack && e.style === "melee" && H.allies().some((a) => entGapFeet(a, e.target) <= 5)) e.adv.push("Pack Tactics"); },
    extraAttacks: () => (combatState ? (form.multi || 1) - 1 : 0),
    hurt: async (d, f, info) => { if (form.burns && f && info.melee && f.ent.hp > 0) await H.hurt(f.ent, H.roll(1, 10), "fire", "Burning body"); },
    acts: form.web ? [{ label: "Web", icon: "✳", target: "creature", range: 60, ability: "dex", text: "A line of web: Dexterity save or restrained.", run: async (ctx, { targets }) => { ctx.dc = 12; await H.blast(ctx, targets, { save: "dex", cond: "restrained", rounds: 5, repeat: "end" }); } }] : null,
  };
}

function formWeapon() {
  const form = currentForm();
  if (!form || !combatState) return null;
  const at = (player.res.form.at || 0) % form.attacks.length;
  const [name, n, sides, dmg, rider] = form.attacks[at];
  return { type: "weapon", slot: "weapon", category: "natural", natural: true, form: true, uid: `form:${form.id}:${at}`, id: `form_${form.id}`, name, damage: [n, sides, 0], dmg, ability: form.dex > form.str ? "dex" : "str", bonus: 0, weight: 0, value: 0, rarity: "common", style: "melee", finesse: form.dex > form.str, rider, reach: form.cr >= 4 };
}

{
  // A form brings only its own claws: shield, bow and most spells are part of the fur for now.
  const base = getEquippedItem;
  getEquippedItem = function getEquippedItemInForm(slot) {
    if (combatState && player.res?.form && (slot === "ranged" || slot === "shield")) return null;
    return base(slot);
  };

  const baseList = castableSpells;
  castableSpells = function castableInForm() {
    if (player.res?.form && !(player.classId === "druid" && player.level >= 18)) return [];
    return baseList();
  };

  const baseExtra = extraAttackCount;
  extraAttackCount = function extraAttackCountInForm() {
    const form = currentForm();
    if (!form) return baseExtra();
    // Your own training and the beast's: whichever is better, not both.
    return Math.max((form.multi || 1) - 1, baseExtra() - ((form.multi || 1) - 1));
  };

  const baseHp = maxHitPointsFor;
  maxHitPointsFor = function maxHitPointsInForm(record, level, scores) {
    return baseHp(record, level, scores === player.stats && player.res?.form ? { ...scores, ...player.res.form.own } : scores);
  };

  const baseAbsorb = absorbTempHp;
  absorbTempHp = function absorbTempHpInForm(ent, damage) {
    const left = baseAbsorb(ent, damage);
    const held = ent === player ? player.res?.form : null;
    if (!held || left <= 0) return left;
    const used = Math.min(held.hp, left);
    held.hp -= used;
    const form = FORMS[held.id];
    fxFloat(`-${used}`, "#ffb08a", player.x, player.y - 58, 20);
    if (held.hp <= 0) dropForm({ why: `The ${form.name.toLowerCase()} is beaten, and you're yourself again${left > used ? ` with ${left - used} damage to spare` : ""}.` });
    return left - used;
  };

  const baseAttack = heroWeaponAttack;
  heroWeaponAttack = async function heroWeaponAttackInForm(...args) {
    await baseAttack(...args);
    if (player.res?.form) player.res.form.at = (player.res.form.at || 0) + 1;
  };

  const baseAfter = featAfterHit;
  featAfterHit = async function featAfterHitInForm(blow, dealt) {
    await baseAfter(blow, dealt);
    const rider = blow.weapon?.form && blow.weapon.rider;
    if (!rider || !combatState || blow.target.hp <= 0) return;
    if (rider.cond === "prone" && H.big(blow.target)) return;
    const ctx = H.ctx(blow.weapon.name, "wis", "#c98a5a");
    ctx.dc = rider.dc || ctx.dc;
    await H.blast(ctx, [blow.target], { half: false, rounds: 1, ...rider });
  };

  // Clothes and creator show the person underneath; so does talking to anyone.
  const baseCreator = openCreator;
  openCreator = function openCreatorAsYourself(options) {
    dropForm({ quiet: true });
    baseCreator(options);
  };
  const baseTalk = openNpc;
  openNpc = function openNpcAsYourself(npc) {
    if (player.res?.form) dropForm({ why: "You change back before saying hello. People prefer it." });
    return baseTalk(npc);
  };
  const baseFinish = finishCombat;
  finishCombat = function finishCombatInForm(fight) {
    baseFinish(fight);
    player.flies = false;
    if (player.res?.form) syncPlayerDerived();
  };
  const baseBegin = beginCombat;
  beginCombat = function beginCombatInForm(...args) {
    if (currentForm()?.flies) player.flies = true;
    return baseBegin(...args);
  };
  const baseLoss = resolveCombatLoss;
  resolveCombatLoss = function resolveCombatLossInForm(fight) {
    dropForm({ quiet: true });
    baseLoss(fight);
  };
}

// ------------------------------------------------------------------ The druid's own features

CLASS_EXTRAS.druid = [
  [2, "Wild Shape", "Twice per short rest, become a beast (CR 1/4 at 2nd level, 1/2 at 4th, 1 at 8th with wings) for half your level in hours. It has its own hit points and attacks; beaten, you're yourself again. Press V, or use it in a fight. No spells while changed.", {
    pools: { wild: [() => (H.lv >= 20 ? 99 : 2), "short"] },
    acts: () => [
      { id: "feat:wildshape", label: "Wild Shape", icon: "❧", cost: H.has("moon") ? "bonus" : "action", pool: "wild", color: "#b7f08a", text: "Become a beast, with its own hit points and attacks.", if: () => (player.res.form ? "You're already changed." : ""), run: async () => { H.give("wild"); await chooseForm(); } },
      { id: "feat:changeback", label: "Change Back", icon: "☺", cost: "bonus", show: () => !!player.res?.form, text: "Be yourself again.", run: async () => dropForm() },
    ],
  }],
  [18, "Beast Spells", "Cast your spells in any shape."],
  [18, "Timeless Body", "You age a year for every ten."],
  [20, "Archdruid", "Wild Shape as often as you like."],
];
CLASSES.druid.features.push(...CLASS_EXTRAS.druid.map(([level, name, text]) => [level, name, text]));

let formResolve = null;

function formAttackText(form) {
  const rows = form.attacks.map(([name, n, s, type]) => `${name} ${n}d${s} ${type}`);
  return [...new Set(rows)].map((row) => `${row}${rows.filter((other) => other === row).length > 1 ? " ×2" : ""}`).join(" · ");
}

// Lays out every shape open to you and waits for one to be picked.
function chooseForm(options = {}) {
  const forms = formsOpen(options);
  const box = pathOverlay();
  box.innerHTML = `<div class="sheet" role="dialog" aria-label="Choose a form">
    <header class="sheet-head"><div><p class="eyebrow">${options.free ? "Shapechanger" : `Wild Shape · ${H.lv >= 20 ? "as often as you like" : `${featLeft("wild")} left until you rest`}`}</p><h2>What will you become?</h2></div><button type="button" class="x-close" data-path="close" aria-label="Close">&times;</button></header>
    <div class="form-grid">${forms.map((form) => `<button type="button" data-form="${form.id}" ${form.elemental && featLeft("wild") < 2 ? "disabled" : ""}><canvas width="240" height="168"></canvas><strong>${form.name}</strong><span>${form.elemental ? "Two uses" : `CR ${crText(form.cr)}`} · ${form.hp} HP · AC ${form.ac} · ${form.speed} ft${form.flies ? ", flies" : ""}</span><span>${formAttackText(form)}</span></button>`).join("")}</div></div>`;
  box.classList.remove("hidden");
  for (const button of box.querySelectorAll("[data-form]")) {
    const form = FORMS[button.dataset.form];
    withContext(button.querySelector("canvas").getContext("2d"), () => {
      const fit = Math.min(3, 3.4 / (form.look.scale || 1.3));
      ctx.translate(120, 146);
      ctx.scale(fit, fit);
      drawForm(form, 0, 0, 1, 0);
    });
  }
  return new Promise((resolve) => {
    formResolve = (id) => {
      formResolve = null;
      box.classList.add("hidden");
      if (id && !player.res.form) {
        if (!options.free) featSpend("wild", FORMS[id].elemental ? 2 : 1);
        takeForm(id, options.free ? 60 : undefined);
        H.say(`You become a ${FORMS[id].name.toLowerCase()}: ${FORMS[id].hp} HP of its own, AC ${FORMS[id].ac}.`);
      }
      resolve(id);
    };
  });
}

function wildShapeKey() {
  if (combatState || player.classId !== "druid" || player.level < 2) return false;
  if (formResolve) formResolve(null);
  else if (player.res.form) dropForm();
  else if (!featLeft("wild")) showPrompt("You've no Wild Shape left. A short rest brings it back.");
  else void chooseForm();
  return true;
}

window.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() !== "v" || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "") || worldMapOpen || lootState || characterUiOpen || inventoryVisible || stories.open) return;
  if (wildShapeKey()) event.preventDefault();
});

// ------------------------------------------------------------------ A chip that says what you are

{
  const base = updateHud;
  updateHud = function updateHudWithForm() {
    base();
    const held = player.res?.form;
    let chip = document.getElementById("formChip");
    if (!held) {
      chip?.classList.add("hidden");
      return;
    }
    if (!combatState && worldMinutes() >= held.until) {
      dropForm({ why: "Your time in that shape runs out, and you're yourself again." });
      return;
    }
    if (!chip) {
      chip = document.createElement("div");
      chip.id = "formChip";
      document.body.append(chip);
      chip.addEventListener("click", (event) => {
        if (event.target.closest("button") && !combatState) dropForm();
      });
    }
    const form = FORMS[held.id];
    chip.classList.remove("hidden");
    chip.innerHTML = `<span>${form.name} <b>${held.hp}/${held.max}</b></span><i><b style="width:${(held.hp / held.max) * 100}%"></b></i>${combatState ? "" : `<button type="button">Change back <kbd>V</kbd></button>`}`;
  };
}

// ------------------------------------------------------------------ Drawing

let formSide = 1;
{
  const plain = drawHeroFigure;
  // Some surges leave you blue.
  const base = (x, y, facing, stride, options) => {
    if (!player.surgeTint || options.look) return plain(x, y, facing, stride, options);
    const { look } = player;
    player.look = { ...look, skin: player.surgeTint };
    plain(x, y, facing, stride, options);
    player.look = look;
    return undefined;
  };
  drawHeroFigure = function drawHeroFigureInForm(x, y, facing, stride, options = {}) {
    const form = !options.look && !options.still ? currentForm() : null;
    if (!form) {
      const size = !options.look && !options.still ? heroBigness() : 1;
      if (size === 1) base(x, y, facing, stride, options);
      else {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size, size);
        base(0, 0, facing, stride, options);
        ctx.restore();
      }
      return;
    }
    if (facing === "left") formSide = -1;
    else if (facing === "right") formSide = 1;
    drawForm(form, x, y, formSide, stride);
  };
}

// Giants, rune knights and the enlarged really are bigger.
function heroBigness() {
  let size = player.surgeSize || 1;
  if (!combatState) return size;
  if (combatState.raging && H.has("giant")) size *= player.level >= 14 ? 1.6 : 1.35;
  if (H.on(player, "might")) size *= player.level >= 18 ? 1.65 : 1.4;
  return size;
}

function drawForm(form, x, y, side, stride, now = performance.now()) {
  const { look } = form;
  const scale = look.scale || 1;
  if (look.foe) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    drawFoe(look.foe, 0, 0, side, stride, 2, now);
    ctx.restore();
    return;
  }
  const quad = (spec, s, long = 1) => drawQuadruped(x, y - (spec.legs || 10) * s - (spec.bodyHeight || 7) * s * 0.55, side, s, { ...spec, long }, stride, 2);
  if (look.spec) {
    quad(typeof look.spec === "string" ? ANIMAL_SPECS[look.spec] : look.spec, scale, look.long);
    return;
  }
  if (look.bear) {
    const c = look.bear;
    quad({ body: c, accent: shade(c, -0.3), headColor: shade(c, 0.06), ears: "point", earColor: shade(c, -0.15), tail: 0.1, tailColor: c, legs: 9, bodyHeight: 11, head: 7.2, snout: 0.75, snoutColor: shade(c, 0.12), legColor: shade(c, -0.18) }, scale, 1.12);
    return;
  }
  FORM_ART[look.art]?.({ x, y, side, stride, now, scale, look, quad });
}

// Each draws from the feet up, facing right; the helper flips and scales.
const inPlace = (paint) => (o) => {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(o.side * o.scale, o.scale);
  paint(o);
  ctx.restore();
};
const CAT = { body: "#c08a4a", accent: "#6a4424", headColor: "#c8965a", ears: "point", earColor: "#8a5a30", tail: 1.1, tailColor: "#b07c40", legs: 10, bodyHeight: 7.6, head: 6.4, snout: 0.55, snoutColor: "#efe0c0", legColor: "#a8743a", eye: "#e0b030" };

const FORM_ART = {
  lion(o) {
    // The mane goes behind the head, so it's drawn between body and face.
    const s = o.scale;
    o.quad({ ...CAT, tuft: true }, s, 1.15);
    const hx = o.x + o.side * 14.7 * s;
    const hy = o.y - (10 + 7.6 * 0.55 + 7.6 * 0.72) * s;
    for (let i = 0; i < 9; i += 1) fillCircle(hx - o.side * 2 * s + Math.cos((i / 9) * TAU) * 6 * s, hy + Math.sin((i / 9) * TAU) * 6 * s, 3.4 * s, i % 2 ? "#7a4a20" : "#8e5828");
    fillCircle(hx, hy, 5.2 * s, CAT.headColor);
    fillEllipse(hx + o.side * 4 * s, hy + 1.8 * s, 3.4 * s, 2.6 * s, CAT.snoutColor);
    fillCircle(hx + o.side * 1.8 * s, hy - 1.4 * s, 1.1 * s, "#1a120a");
    fillCircle(hx + o.side * 6.8 * s, hy + 1 * s, 1.1 * s, "#2a1810");
  },
  tiger(o) {
    o.quad({ ...CAT, body: "#d4822e", headColor: "#dc8c38", legColor: "#c07428", tailColor: "#c07428" }, o.scale, 1.25);
    formStripes(o, "#241812");
  },
  saber(o) {
    o.quad({ ...CAT, body: "#b8905c", headColor: "#c09a68", tail: 0.4, bodyHeight: 9 }, o.scale, 1.15);
    formStripes(o, "#7a5a38");
    const s = o.scale;
    const hx = o.x + o.side * 21 * s;
    const hy = o.y - 19 * s;
    for (const dx of [0, 2.2]) fillPolygon("#f4ecd4", hx + o.side * dx * s, hy, hx + o.side * (dx + 1.6) * s, hy, hx + o.side * (dx + 0.4) * s, hy + 7 * s);
  },
  bird: inPlace(({ look, stride, now }) => {
    const beat = Math.sin(now / (stride ? 90 : 210));
    ctx.translate(0, -16 + beat * 1.6);
    const wing = (dir, tint) => fillPolygon(shade(look.wing, tint), -2, -2, -10 * dir - 4, -10 - beat * 9, -20 * dir - 2, -4 - beat * 13, -9 * dir - 2, 3);
    wing(1, -0.2);
    fillPolygon(look.wing, -8, 0, -17, 3, -15, -3);
    fillEllipse(0, 0, 9, 5, look.color);
    fillCircle(8, -4, 3.8, look.head || look.color);
    fillPolygon("#d8a83a", 11, -5, 16, -3, 11, -2);
    fillCircle(9.2, -5, 0.8, "#f0c040");
    wing(-0.35, 0);
    strokeLine(-1, 4, -2, 9, "#c78f3a", 1.3);
    strokeLine(2, 4, 2, 9, "#c78f3a", 1.3);
  }),
  ape: inPlace(({ look, stride, now }) => {
    const c = look.color;
    const sway = stride * 3;
    const breathe = Math.sin(now / 500) * 0.5;
    strokeLine(-6, -12, -7 - sway, 0, shade(c, -0.25), 6);
    strokeLine(3, -12, 3 + sway, 0, c, 6);
    fillEllipse(0, -21 + breathe, 12, 11, c, -0.3);
    fillEllipse(3, -20 + breathe, 6, 7, shade(c, 0.18));
    strokeLine(-7, -26, -11 + sway, -4, shade(c, -0.18), 6);
    strokeLine(9, -26, 13 - sway, -3, shade(c, 0.05), 6.5);
    fillCircle(9, -33 + breathe, 6.4, c);
    fillEllipse(12, -31 + breathe, 4, 3.8, "#8a7464");
    fillCircle(11, -34 + breathe, 0.9, "#120c08");
  }),
  croc: inPlace(({ look, stride, now }) => {
    const c = look.color;
    const wag = Math.sin(now / 260) * (stride ? 4 : 1.5);
    fillPolygon(shade(c, -0.12), -10, -8, -34, -3 + wag * 0.3, -10, -2);
    for (const lx of [-10, 9]) strokeLine(lx, -5, lx + 4 + stride * 3, 0, shade(c, -0.3), 4);
    fillEllipse(0, -6.5, 15, 5.4, c);
    fillEllipse(2, -3.6, 13, 2.4, "#c8c08a");
    fillPolygon(c, 12, -11, 32, -6.5, 32, -4, 12, -3);
    fillPolygon(shade(c, -0.2), 13, -4, 31, -3.8, 13, -1.4);
    for (let i = 0; i < 6; i += 1) fillPolygon("#f4ecd4", 17 + i * 2.6, -4.6, 18.6 + i * 2.6, -4.6, 17.8 + i * 2.6, -2.2);
    for (let i = -4; i < 4; i += 1) fillPolygon(shade(c, -0.3), i * 3.6 - 2, -10.6, i * 3.6, -14, i * 3.6 + 2, -10.6);
    fillCircle(14, -11, 2, c);
    fillCircle(14.6, -11.4, 0.9, "#e8c83a");
  }),
  toad: inPlace(({ look, stride, now }) => {
    const c = look.color;
    const puff = 1 + Math.sin(now / 380) * 0.06;
    ctx.translate(0, -Math.abs(stride) * 5);
    fillEllipse(-9, -4, 6, 4, shade(c, -0.2), -0.4);
    fillEllipse(0, -9, 14 * puff, 9 * puff, c);
    fillEllipse(4, -5, 9, 4.6, "#d8d09a");
    for (const [wx, wy] of [[-7, -13], [-2, -16], [-10, -9], [2, -13]]) fillCircle(wx, wy, 1.6, shade(c, -0.18));
    fillEllipse(9, -2, 4, 2, shade(c, -0.15));
    strokeLine(8, -9, 15, -10, shade(c, -0.4), 1.2);
    fillCircle(8, -16, 3, c);
    fillCircle(8.6, -16.4, 1.7, "#e0b030");
    fillEllipse(8.8, -16.4, 0.6, 1.2, "#120c08");
  }),
  snake: inPlace(({ look, now }) => {
    const c = look.color;
    const sway = Math.sin(now / 420) * 1.6;
    ctx.lineCap = "round";
    for (const [w, tint] of [[7, -0.15], [4.6, 0.08]]) {
      ctx.strokeStyle = shade(c, tint);
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(-20, -2);
      ctx.bezierCurveTo(-12, -9, -4, 3, 3, -4);
      ctx.bezierCurveTo(10, -10, -6, -14, 0, -19);
      ctx.quadraticCurveTo(5, -24, 11 + sway, -23);
      ctx.stroke();
    }
    ctx.lineCap = "butt";
    for (let i = 0; i < 5; i += 1) fillEllipse(-16 + i * 4.6, -4 + (i % 2), 1.6, 1.1, "#3a3018");
    fillEllipse(13 + sway, -23, 5, 3.4, c);
    fillCircle(14.6 + sway, -24.2, 0.9, "#e8c83a");
    strokeLine(18 + sway, -22.6, 22 + sway, -22 + sway * 0.3, "#c8302a", 0.9);
  }),
  rhino(o) {
    const s = o.scale;
    o.quad({ body: "#83807c", accent: "#5e5b58", headColor: "#8a8783", ears: "point", earColor: "#6a6764", tail: 0.2, tailColor: "#5e5b58", legs: 7, bodyHeight: 11, head: 6.6, neck: 0.15, snout: 1.15, snoutColor: "#8a8783", legColor: "#6a6764" }, s, 1.25);
    const hx = o.x + o.side * 25 * s;
    const hy = o.y - 13 * s;
    fillPolygon("#e4dcc4", hx, hy, hx + o.side * 4 * s, hy + 1 * s, hx + o.side * 5 * s, hy - 9 * s);
    fillPolygon("#d8ceb0", hx - o.side * 4 * s, hy - 1 * s, hx - o.side * 1.4 * s, hy - 1 * s, hx - o.side * 1.6 * s, hy - 6 * s);
  },
  ankylosaur: inPlace(({ stride }) => {
    const c = "#7a6a4a";
    strokeLine(-14, -9, -28, -8, shade(c, -0.1), 4.5);
    fillEllipse(-30, -8, 5, 4.4, shade(c, -0.25));
    for (const [lx, d] of [[-9, 1], [-3, -1], [6, -1], [11, 1]]) strokeLine(lx, -6, lx + stride * 3 * d, 0, shade(c, -0.3), 4.6);
    fillEllipse(0, -10, 17, 8.4, c);
    for (let row = 0; row < 2; row += 1) for (let i = -3; i <= 3; i += 1) fillPolygon(shade(c, row ? -0.12 : -0.28), i * 4.6 - 2 + row * 2, -13 - row * 3 + Math.abs(i) * 0.9, i * 4.6 + row * 2, -19 - row * 2 + Math.abs(i) * 1.4, i * 4.6 + 2 + row * 2, -13 - row * 3 + Math.abs(i) * 0.9);
    fillEllipse(18, -8, 6, 4.6, shade(c, 0.06));
    fillPolygon(shade(c, -0.2), 13, -11, 12, -15, 16, -12);
    fillCircle(19, -9, 0.9, "#120c08");
  }),
  elephant: inPlace(({ look, stride, now }) => {
    const c = look.color;
    const sway = Math.sin(now / 520) * 2;
    for (const [lx, d, far] of [[-10, -1, 1], [8, 1, 1], [-7, 1, 0], [11, -1, 0]]) strokeLine(lx, -14, lx + stride * 3 * d, 0, shade(c, far ? -0.28 : -0.12), 6);
    strokeLine(-16, -22, -19, -12 + sway * 0.4, shade(c, -0.2), 1.6);
    fillEllipse(0, -20, 17, 11, c);
    if (look.woolly) for (let i = -4; i <= 4; i += 1) strokeLine(i * 3.6, -14, i * 3.6 - 1, -7, shade(c, i % 2 ? -0.15 : 0.05), 3);
    fillCircle(17, -26, 8, shade(c, 0.05));
    if (look.woolly) fillEllipse(16, -33, 6, 3.4, shade(c, -0.12));
    ctx.strokeStyle = shade(c, 0.02);
    ctx.lineWidth = 4.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(23, -24);
    ctx.quadraticCurveTo(29, -14, 25 + sway, -4);
    ctx.stroke();
    ctx.strokeStyle = "#f0e8d0";
    ctx.lineWidth = look.woolly ? 2.6 : 2;
    ctx.beginPath();
    ctx.moveTo(21, -21);
    ctx.quadraticCurveTo(28, -15, look.woolly ? 34 : 31, look.woolly ? -24 : -20);
    ctx.stroke();
    ctx.lineCap = "butt";
    fillEllipse(11, -25, 5, 7.6, shade(c, -0.14), 0.15 + sway * 0.02);
    fillCircle(20, -28, 1, "#120c08");
  }),
  triceratops: inPlace(({ stride, now }) => {
    const c = "#6e7a56";
    const nod = Math.sin(now / 600) * 0.6;
    fillPolygon(shade(c, -0.1), -12, -19, -32, -8, -12, -9);
    for (const [lx, d] of [[-9, 1], [-3, -1], [7, -1], [12, 1]]) strokeLine(lx, -10, lx + stride * 3 * d, 0, shade(c, -0.3), 5.4);
    fillEllipse(0, -16, 17, 9.6, c);
    fillEllipse(2, -11, 13, 4, "#b8b48a");
    ctx.translate(0, nod);
    fillEllipse(14, -24, 6, 10, "#9a5a3a", -0.35);
    fillEllipse(14.6, -24, 4, 7.6, "#c07a4a", -0.35);
    fillEllipse(20, -17, 8, 5.4, shade(c, 0.08), 0.25);
    fillPolygon("#4a4636", 26, -17, 31, -13, 25, -12);
    fillPolygon("#f0e8d0", 17, -22, 20, -21, 31, -31);
    fillPolygon("#e4dabc", 14, -23, 17, -23, 25, -34);
    fillPolygon("#f0e8d0", 25, -18, 28, -16, 29, -23);
    fillCircle(20, -18.6, 1, "#120c08");
  }),
  elemental: inPlace(({ look, stride, now }) => {
    const t = now / 260;
    if (look.kind === "earth") {
      const rocks = [[0, -16, 12, "#7a6a54"], [-9, -22, 6, "#6a5a46"], [9, -22, 6.4, "#85745c"], [0, -31, 6.6, "#8a7a62"], [-6, -5, 5.6, "#5e503e"], [6, -5, 5.6, "#66583f"], [-15, -12, 5, "#6a5a46"], [15, -12, 5.4, "#7a6a54"]];
      rocks.forEach(([rx, ry, r, c], i) => fillPolygon(c, ...Array.from({ length: 7 }, (_, k) => { const a = (k / 7) * TAU + i; const q = r * (0.85 + ((k * 7 + i * 3) % 5) * 0.06); return [rx + Math.cos(a) * q + (i > 3 ? stride * 2 * (i % 2 ? 1 : -1) : 0), ry + Math.sin(a) * q + Math.sin(t * 0.4 + i) * 0.4]; }).flat()));
      fillCircle(1.4, -32, 1.4, "#ffc85a");
      fillCircle(5, -32, 1.4, "#ffc85a");
      strokeLine(-6, -20, 2, -12, "#ffb04a", 1.2);
      return;
    }
    const [dark, mid, light, eye] = { air: ["#8a9ab0", "#c4d2e0", "#ffffff", "#5a8ad0"], fire: ["#c8341a", "#ff8a2a", "#ffe07a", "#ffffff"], water: ["#1f5a8a", "#3f8fc8", "#a8dcf4", "#ffffff"] }[look.kind];
    ctx.globalAlpha *= look.kind === "air" ? 0.72 : 0.92;
    for (const [color, wide] of [[dark, 1], [mid, 0.72], [light, 0.4]]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-5 * wide, 0);
      for (let i = 1; i <= 8; i += 1) ctx.lineTo(-(6 + Math.sin(i * 0.42) * 10) * wide + Math.sin(t + i * 0.9) * 2, -i * 4.6);
      ctx.lineTo(Math.sin(t * 1.3) * 3, -38 - (look.kind === "fire" ? 8 + Math.sin(t * 2.1) * 4 : 2) * wide);
      for (let i = 8; i >= 1; i -= 1) ctx.lineTo((6 + Math.sin(i * 0.42) * 10) * wide + Math.sin(t + i * 0.9 + 1) * 2, -i * 4.6);
      ctx.lineTo(5 * wide, 0);
      ctx.fill();
    }
    ctx.lineCap = "round";
    strokeLine(10, -24, 20 + Math.sin(t) * 2, -17, mid, 5);
    strokeLine(-10, -24, -18 + Math.sin(t + 1) * 2, -15, dark, 5);
    ctx.lineCap = "butt";
    fillCircle(1, -31, 1.7, eye);
    fillCircle(6.4, -31, 1.7, eye);
    if (look.kind === "air") for (let i = 0; i < 3; i += 1) { ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, -7 - i * 10, 10 + i * 3, 3, 0, t + i, t + i + 4); ctx.stroke(); }
  }),
  treant: inPlace(({ stride, now }) => {
    const sway = Math.sin(now / 700);
    strokeLine(-5, -12, -8 - stride * 3, 0, "#4e3822", 6);
    strokeLine(5, -12, 8 + stride * 3, 0, "#5a4228", 6);
    fillPolygon("#5e462a", -9, -10, -7, -32, 8, -32, 10, -10);
    strokeLine(-7, -27, -18, -14 + sway, "#4e3822", 4.4);
    strokeLine(8, -27, 19, -13 - sway, "#5e462a", 4.4);
    for (const [lx, ly, r] of [[-9, -37, 8], [0, -42, 9], [10, -37, 8], [3, -35, 7]]) fillCircle(lx + sway, ly, r, lx % 2 ? "#4f7a34" : "#5e8c3e");
    fillCircle(0, -25, 1.4, "#e8e070");
    fillCircle(5, -25, 1.4, "#e8e070");
    strokeLine(-1, -19, 6, -19, "#2e2012", 1.4);
  }),
};

function formStripes(o, color) {
  const s = o.scale;
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(o.side * s, s);
  for (let i = -4; i <= 3; i += 1) strokeLine(i * 3.6, -20.4 + Math.abs(i) * 0.7, i * 3.6 - 1.2, -14.5, color, 1.5);
  ctx.restore();
}

// ------------------------------------------------------------------ Shapechanging spells

// Animal Shapes, Shapechange, True Polymorph and Polymorph on yourself turn you into the thing itself.
{
  const SAME = { bear: "brownbear", tiger: "sabertooth", scorpion: "scorpion", dragon: "reddragon", giant: "stonegiant", elemental: "earth", treant: "treant" };
  // When the spell goes, so does the shape.
  const baseEnd = endCast;
  endCast = function endCastAndForm(castId, ...rest) {
    const held = player.res?.form;
    if (castId && held?.cast === castId) {
      held.cast = null;
      dropForm({ why: "The spell ends, and you're yourself again." });
    }
    return baseEnd(castId, ...rest);
  };
  s69_takeForm = async function takeFormBySpell(ctx, forms, statusId, minutes) {
    const keys = Object.keys(forms).filter((key) => SAME[key]);
    const key = await s69_menu(ctx.spell.name, "Choose the form you take.", keys.map((k) => ({ value: k, label: `${FORMS[SAME[k]].name} (${FORMS[SAME[k]].hp} HP, AC ${FORMS[SAME[k]].ac})` }))) || keys[0];
    const id = SAME[key];
    ctx.lasting({ minutes, name: `${ctx.spell.name}: ${FORMS[id].name}` });
    const record = ctx.record();
    if (record) record.keepAfterFight = true;
    takeForm(id, minutes);
    player.res.form.cast = ctx.castId;
    s69_say(ctx, `You become a ${FORMS[id].name}, with ${FORMS[id].hp} hit points of its own to spend.`);
  };
}
