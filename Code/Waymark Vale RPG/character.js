"use strict";
// The character creator, the full character sheet, and turning a set of choices
// into a playable hero. Choices are saved in the browser between visits.

const CHARACTER_STORAGE_KEY = "waymark-vale.character.v1";
const POINT_BUY_COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
const POINT_BUY_TOTAL = 27;
const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];
const CREATOR_STEPS = [
  ["race", "Race"], ["class", "Class"], ["abilities", "Abilities"], ["background", "Background"], ["skills", "Skills"], ["spells", "Spells"], ["identity", "Appearance"], ["review", "Review"],
];
const NAME_POOL = ["Mira Thorn", "Bram Ashwell", "Sorrel Vane", "Tobin Reed", "Ysolde Marr", "Kest Hollow", "Dara Quill", "Orsik Flint", "Nim Tumblewick", "Aurek Stone"];

let characterUiOpen = false;
let creator = null;
let creatorRequired = false;

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function defaultLook(raceId, subraceId) {
  const race = RACES[raceId];
  const sub = race.subraces?.[subraceId];
  return normalizeLook({ skin: sub?.skin || race.skin, hair: sub?.hair || race.hair }, raceId);
}

function defaultRecord() {
  return {
    name: "Mira Thorn",
    gender: "Woman",
    pronouns: "she/her",
    raceId: "human",
    subraceId: "standard",
    draconic: "red",
    classId: "fighter",
    backgroundId: "folkhero",
    alignment: "Neutral Good",
    method: "standard",
    baseStats: { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 },
    rolled: null,
    bonusChoices: [],
    classSkills: ["athletics", "perception"],
    raceSkills: [],
    expertise: [],
    look: defaultLook("human", "standard"),
  };
}

function saveCharacterRecord(record) {
  try {
    localStorage.setItem(CHARACTER_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Private windows can refuse storage; the game still runs for this visit.
  }
}

function loadCharacterRecord() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CHARACTER_STORAGE_KEY));
    if (parsed && RACES[parsed.raceId] && CLASSES[parsed.classId]) {
      parsed.look = normalizeLook(parsed.look, parsed.raceId);
      return parsed;
    }
  } catch {
    // Unreadable save: start over with the creator.
  }
  return null;
}

// Turns a record into the live player. `keepProgress` holds level, XP and gold
// when an existing hero is edited; gear is kept unless the class changed.
function applyCharacter(record, { keepProgress = false } = {}) {
  const classChanged = player.classId !== record.classId;
  player.record = record;
  player.name = record.name;
  player.gender = record.gender;
  player.pronouns = record.pronouns;
  player.raceId = record.raceId;
  player.subraceId = record.subraceId;
  player.draconic = record.draconic;
  player.classId = record.classId;
  player.className = CLASSES[record.classId].name;
  player.backgroundId = record.backgroundId;
  player.alignment = record.alignment;
  player.look = { ...record.look };
  player.stats = finalAbilityScores(record);
  player.skills = allSkillProficiencies(record);
  player.expertise = [...(record.expertise || [])];
  if (!keepProgress) {
    player.level = 1;
    player.xp = 0;
    player.gold = 18;
    player.pendingAsi = 0;
    player.reputation = 0;
  }
  player.asiGains = keepProgress ? player.asiGains || {} : {};
  for (const [key, amount] of Object.entries(player.asiGains)) player.stats[key] += amount;
  player.maxHp = maxHitPointsFor(record, player.level, player.stats);
  player.hp = player.maxHp;
  player.hitDiceLeft = player.level;
  if (!keepProgress || classChanged || !player.magic) {
    player.magic = record.magic ? JSON.parse(JSON.stringify(record.magic)) : null;
    player.activeSpells = [];
    player.concentration = null;
  }
  ensureMagic();
  player.res = freshResources(record, player.level);
  player.restEpoch = player.restEpoch || 0;
  if (!keepProgress || classChanged || player.inventory.length === 0) grantClassKit();
  syncPlayerDerived();
}

function grantClassKit() {
  player.inventory = [];
  player.equipment = { weapon: null, ranged: null, armor: null, shield: null, trinket: null };
  const kit = classOf().kit;
  for (const slot of ["weapon", "ranged", "armor", "shield", "trinket"]) {
    if (!kit[slot]) continue;
    const item = addItemToInventory(kit[slot], { slot });
    if (item) player.equipment[slot] = item.uid;
  }
  for (const id of kit.extra || []) addItemToInventory(id);
}

// ---------------------------------------------------------------- Creator

function openCreator({ required = false, edit = false } = {}) {
  const base = edit && player.record ? JSON.parse(JSON.stringify(player.record)) : defaultRecord();
  creator = { step: "race", draft: base, edit };
  creatorRequired = required;
  characterUiOpen = true;
  closeSheet();
  closeNpc();
  document.getElementById("creatorOverlay").classList.remove("hidden");
  renderCreator();
}

function closeCreator() {
  creator = null;
  characterUiOpen = sheetIsOpen();
  document.getElementById("creatorOverlay").classList.add("hidden");
}

function creatorProblems(draft) {
  const problems = [];
  if (!draft.name.trim()) problems.push("Give your character a name.");
  const race = RACES[draft.raceId];
  if (race.subraces && !race.subraces[draft.subraceId]) problems.push("Choose a subrace.");
  const choiceCount = racialChoiceCount(draft);
  if ((draft.bonusChoices || []).length < choiceCount) problems.push(`Choose ${choiceCount} racial ability increases.`);
  const cls = CLASSES[draft.classId];
  if (draft.classSkills.length < cls.skillCount) problems.push(`Choose ${cls.skillCount} class skills.`);
  const raceSkillCount = racialSkillChoiceCount(draft);
  if (draft.raceSkills.length < raceSkillCount) problems.push(`Choose ${raceSkillCount} racial skills.`);
  if ((cls.expertiseAt1 || 0) > draft.expertise.length) problems.push(`Choose ${cls.expertiseAt1} Expertise skills.`);
  if (draft.method === "pointbuy" && pointsSpent(draft.baseStats) > POINT_BUY_TOTAL) problems.push("You've spent too many ability points.");
  return problems;
}

function pointsSpent(stats) {
  return ABILITIES.reduce((sum, { key }) => sum + (POINT_BUY_COST[stats[key]] ?? 0), 0);
}

function modLabel(score) {
  return modSign(numericMod(score));
}

function renderCreator() {
  if (!creator) return;
  const { draft, step } = creator;
  const root = document.getElementById("creatorOverlay");
  // Picking an option redraws the step, so keep the reader's place in it.
  const scroller = document.getElementById("creatorBody");
  const keepScroll = scroller && creator.lastStep === step ? scroller.scrollTop : 0;
  creator.lastStep = step;
  const body = { race: creatorRaceStep, class: creatorClassStep, abilities: creatorAbilityStep, background: creatorBackgroundStep, skills: creatorSkillStep, spells: creatorSpellStep, gear: creatorGearStep, identity: creatorIdentityStep, review: creatorReviewStep }[step](draft);
  const stepIndex = CREATOR_STEPS.findIndex(([id]) => id === step);
  root.innerHTML = `
    <div class="creator">
      <header class="creator-head">
        <div><p class="eyebrow">${creator.edit ? "Edit Character" : "Create Your Character"}</p><h2>${escapeHtml(draft.name) || "New Adventurer"}</h2></div>
        <div class="creator-head-actions">
          <button type="button" data-act="randomize">Randomize</button>
          ${creatorRequired ? `<button type="button" data-act="quickstart">Quick Start</button>` : `<button type="button" data-act="cancel">Cancel</button>`}
        </div>
      </header>
      <nav class="creator-steps">${CREATOR_STEPS.map(([id, label], index) => `<button type="button" data-step="${id}" class="${id === step ? "on" : ""}"><i>${index + 1}</i>${label}</button>`).join("")}</nav>
      <div class="creator-main">
        <div class="creator-body" id="creatorBody">${body}</div>
        <aside class="creator-preview">
          <canvas id="creatorCanvas" width="360" height="400"></canvas>
          <div class="pill-row facing-row">${[["down", "Front"], ["left", "Left"], ["up", "Back"], ["right", "Right"]].map(([id, label]) => `<button type="button" class="pill ${(creator.facing || "down") === id ? "on" : ""}" data-facing="${id}">${label}</button>`).join("")}</div>
          ${step === "identity" ? `<div class="pill-row facing-row"><button type="button" class="pill ${creator.closeUp ? "on" : ""}" data-act="closeup">Close-up</button><button type="button" class="pill ${creator.hideGear ? "" : "on"}" data-act="gear">Gear</button>${creator.draft.look.headwear === "none" ? "" : `<button type="button" class="pill ${creator.hideHat ? "" : "on"}" data-act="hat">Headwear</button>`}</div>` : ""}
          <div id="creatorSummary">${creatorSummary(draft)}</div>
        </aside>
      </div>
      <footer class="creator-foot">
        <button type="button" data-act="back" ${stepIndex === 0 ? "disabled" : ""}>Back</button>
        ${step === "review" ? `<button type="button" class="primary" data-act="begin" ${creatorProblems(draft).length ? "disabled" : ""}>${creator.edit ? "Save Character" : "Begin Adventure"}</button>` : `<button type="button" class="primary" data-act="next">Next</button>`}
      </footer>
    </div>`;
  document.getElementById("creatorBody").scrollTop = creator.resetScroll ? 0 : keepScroll;
  creator.resetScroll = false;
  drawCreatorPreview();
  if (step === "identity") drawLookThumbs();
}

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function creatorSummary(draft) {
  const scores = finalAbilityScores(draft);
  const cls = CLASSES[draft.classId];
  const hp = maxHitPointsFor(draft, 1, scores);
  return `
    <h3>${escapeHtml(raceDisplayName(draft))} ${cls.name}</h3>
    <p>${RACES[draft.raceId].size} · ${subraceOf(draft)?.speed || RACES[draft.raceId].speed} ft · ${hp} HP · d${cls.hitDie} hit die</p>
    <div class="mini-abilities">${ABILITIES.map(({ key }) => `<span><small>${key.toUpperCase()}</small><b>${scores[key]}</b><em>${modLabel(scores[key])}</em></span>`).join("")}</div>`;
}

function drawCreatorPreview() {
  const canvasEl = document.getElementById("creatorCanvas");
  if (!canvasEl || !creator) return;
  const g = canvasEl.getContext("2d");
  g.clearRect(0, 0, canvasEl.width, canvasEl.height);
  const glow = g.createRadialGradient(180, 300, 10, 180, 300, 190);
  glow.addColorStop(0, "rgba(216,173,90,0.28)");
  glow.addColorStop(1, "rgba(216,173,90,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, canvasEl.width, canvasEl.height);
  const look = lookFromRecord(creator.draft);
  if (creator.hideGear && creator.step === "identity") {
    look.armorType = null;
    look.shield = null;
    look.weapon = "none";
  }
  if (creator.hideHat && creator.step === "identity") look.headwear = "none";
  const facing = creator.facing || "down";
  if (creator.closeUp && creator.step === "identity") {
    // Head and shoulders, filling the frame.
    const height = personHeight(look);
    const scale = 72 / (PERSON_PLANS[look.raceId]?.head || 9);
    withContext(g, () => {
      g.translate(180, 170 + height * 0.86 * scale);
      g.scale(scale, scale);
      drawHeroFigure(0, 0, facing, 0, { look, still: true });
    });
    return;
  }
  g.fillStyle = "rgba(0,0,0,0.35)";
  g.beginPath();
  g.ellipse(180, 340, 60, 14, 0, 0, Math.PI * 2);
  g.fill();
  // A reference human shows at a glance how tall this character stands.
  g.strokeStyle = "rgba(216,173,90,0.35)";
  g.setLineDash([5, 5]);
  g.beginPath();
  const humanHeight = personHeight({ raceId: "human", height: "average" }) * 4.6;
  g.moveTo(40, 340 - humanHeight);
  g.lineTo(320, 340 - humanHeight);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = "rgba(216,173,90,0.7)";
  g.font = "12px Georgia";
  g.fillText("Human height", 40, 340 - humanHeight - 5);
  withContext(g, () => {
    g.translate(180, 340);
    g.scale(4.6, 4.6);
    drawHeroFigure(0, 0, facing, 0, { look, still: true });
  });
}

function choiceCard(attrs, title, text, active, extra = "") {
  return `<button type="button" class="choice-card ${active ? "on" : ""}" ${attrs}><strong>${escapeHtml(title)}</strong>${extra}<span>${escapeHtml(text)}</span></button>`;
}

function bonusText(bonus) {
  return Object.entries(bonus || {}).map(([key, amount]) => `${key.toUpperCase()} +${amount}`).join(", ");
}

function traitListHtml(ids) {
  return ids.map((id) => TRAITS[id]).filter(Boolean).map(([name, text]) => `<li><b>${name}.</b> ${text}</li>`).join("");
}

function creatorRaceStep(draft) {
  const race = RACES[draft.raceId];
  let details = "";
  if (race.subraces) {
    details += `<h3>Subrace</h3><div class="choice-grid small">${Object.entries(race.subraces).map(([id, sub]) => choiceCard(`data-subrace="${id}"`, sub.name, bonusText(sub.bonus) || "Choose your increases", draft.subraceId === id)).join("")}</div>`;
  }
  if (draft.raceId === "dragonborn") {
    details += `<h3>Draconic Ancestry</h3><div class="choice-grid small">${Object.entries(DRACONIC_ANCESTRIES).map(([id, entry]) => choiceCard(`data-draconic="${id}"`, entry.name, `${entry.damage}, ${entry.save.toUpperCase()} save`, draft.draconic === id)).join("")}</div>`;
  }
  const choiceCount = racialChoiceCount(draft);
  if (choiceCount) {
    details += `<h3>Choose ${choiceCount} Ability Increases (+1 each)</h3><div class="pill-row">${ABILITIES.filter(({ key }) => !(key === "cha" && draft.raceId === "halfelf")).map(({ key, name }) => `<button type="button" class="pill ${draft.bonusChoices.includes(key) ? "on" : ""}" data-bonus="${key}">${name}</button>`).join("")}</div>`;
  }
  return `
    <div class="choice-grid">${Object.entries(RACES).map(([id, entry]) => choiceCard(`data-race="${id}"`, entry.name, entry.blurb, draft.raceId === id, `<em>${entry.size} · ${entry.speed} ft${bonusText(entry.bonus) ? ` · ${bonusText(entry.bonus)}` : ""}</em>`)).join("")}</div>
    ${details}
    <h3>${escapeHtml(raceDisplayName(draft))} Traits</h3>
    <ul class="trait-list">${traitListHtml(raceTraitIds(draft)) || "<li>Versatile: ability bonuses across the board.</li>"}</ul>`;
}

function creatorClassStep(draft) {
  const cls = CLASSES[draft.classId];
  const abilities = [...cls.abilities].map((id) => COMBAT_ABILITIES[id]);
  return `
    <div class="choice-grid">${Object.entries(CLASSES).map(([id, entry]) => choiceCard(`data-class="${id}"`, entry.name, entry.blurb, draft.classId === id, `<em>d${entry.hitDie} · ${entry.primary.toUpperCase()}</em>`)).join("")}</div>
    <h3>${cls.name} Features</h3>
    <ul class="trait-list">${cls.features.map(([level, name, text]) => `<li><b>Level ${level}: ${name}.</b> ${text}</li>`).join("")}</ul>
    ${abilities.length ? `<h3>In Combat</h3><ul class="trait-list">${abilities.map((ability) => `<li><b>${ability.name}${ability.level > 1 ? ` (level ${ability.level})` : ""}.</b> ${ability.text}</li>`).join("")}</ul>` : ""}
    <p class="note">Saving throws: ${cls.saves.map((key) => key.toUpperCase()).join(", ")}. Armor: ${cls.armor.join(", ") || "none"}. Weapons: ${cls.weapons.join(", ").replaceAll("_", " ")}.</p>`;
}

function creatorAbilityStep(draft) {
  const bonus = racialBonuses(draft);
  const methods = [["standard", "Standard Array"], ["pointbuy", "Point Buy"], ["roll", "Roll 4d6"]];
  let controls = "";
  if (draft.method === "pointbuy") {
    const spent = pointsSpent(draft.baseStats);
    controls = `<p class="note">Points left: <b>${POINT_BUY_TOTAL - spent}</b> of ${POINT_BUY_TOTAL}. Scores run from 8 to 15.</p>`;
  } else if (draft.method === "roll") {
    controls = `<p class="note">Rolled: ${(draft.rolled || []).join(", ") || "not yet"}. Swap them with the menus below.</p><button type="button" class="pill" data-act="reroll">Roll Again</button>`;
  } else {
    controls = `<p class="note">Assign 15, 14, 13, 12, 10 and 8. Choosing a taken number swaps the two.</p>`;
  }
  const pool = draft.method === "roll" ? draft.rolled || STANDARD_ARRAY : STANDARD_ARRAY;
  const rows = ABILITIES.map(({ key, name }) => {
    const base = draft.baseStats[key];
    const finalScore = base + (bonus[key] || 0);
    const control = draft.method === "pointbuy"
      ? `<div class="stepper"><button type="button" data-stat-down="${key}" ${base <= 8 ? "disabled" : ""}>−</button><b>${base}</b><button type="button" data-stat-up="${key}" ${base >= 15 ? "disabled" : ""}>+</button></div>`
      : `<select data-stat-select="${key}">${pool.map((value, index) => `<option value="${index}" ${value === base ? "selected" : ""}>${value}</option>`).join("")}</select>`;
    const primary = CLASSES[draft.classId].primary === key || CLASSES[draft.classId].caster === key;
    return `<div class="ability-row ${primary ? "primary" : ""}"><span>${name}${primary ? " ★" : ""}</span>${control}<small>${bonus[key] ? `+${bonus[key]} race` : ""}</small><b class="final">${finalScore}</b><em>${modLabel(finalScore)}</em></div>`;
  }).join("");
  return `
    <div class="pill-row">${methods.map(([id, label]) => `<button type="button" class="pill ${draft.method === id ? "on" : ""}" data-method="${id}">${label}</button>`).join("")}</div>
    ${controls}
    <div class="ability-table">${rows}</div>
    <p class="note">★ marks what your class relies on most.</p>`;
}

function creatorBackgroundStep(draft) {
  return `<div class="choice-grid">${Object.entries(BACKGROUNDS).map(([id, bg]) => choiceCard(`data-background="${id}"`, bg.name, bg.text, draft.backgroundId === id, `<em>${bg.skills.map((key) => SKILLS[key].name).join(", ")}</em>`)).join("")}</div>
    <p class="note">Background feature: ${BACKGROUNDS[draft.backgroundId].feature}.</p>`;
}

function creatorSkillStep(draft) {
  const cls = CLASSES[draft.classId];
  const granted = grantedSkills(draft);
  const chips = (keys, attr, selected, count) => `<div class="pill-row">${keys.map((key) => {
    const fixed = granted.includes(key);
    const on = selected.includes(key);
    return `<button type="button" class="pill ${on || fixed ? "on" : ""}" ${attr}="${key}" ${fixed || (!on && selected.length >= count) ? "disabled" : ""}>${SKILLS[key].name}<small>${SKILLS[key].ability.toUpperCase()}</small></button>`;
  }).join("")}</div>`;
  let html = `<p class="note">Already granted by race and background: ${granted.map((key) => SKILLS[key].name).join(", ") || "none"}.</p>
    <h3>${cls.name} Skills: choose ${cls.skillCount} (${draft.classSkills.length} chosen)</h3>${chips(cls.skills, "data-class-skill", draft.classSkills, cls.skillCount)}`;
  const raceCount = racialSkillChoiceCount(draft);
  if (raceCount) {
    const offered = SKILL_KEYS.filter((key) => !draft.classSkills.includes(key));
    html += `<h3>${escapeHtml(raceDisplayName(draft))} Skills: choose ${raceCount} (${draft.raceSkills.length} chosen)</h3>${chips(offered, "data-race-skill", draft.raceSkills, raceCount)}`;
  }
  if (cls.expertiseAt1) {
    const proficient = allSkillProficiencies(draft);
    html += `<h3>Expertise: choose ${cls.expertiseAt1} (${draft.expertise.length} chosen)</h3><div class="pill-row">${proficient.map((key) => `<button type="button" class="pill ${draft.expertise.includes(key) ? "on" : ""}" data-expertise="${key}" ${!draft.expertise.includes(key) && draft.expertise.length >= cls.expertiseAt1 ? "disabled" : ""}>${SKILLS[key].name}</button>`).join("") || "<span>Choose class skills first.</span>"}</div>`;
  }
  return html;
}

// The appearance editor: tabs of sections, each a palette of swatches or a grid
// of picture tiles that show your own hero wearing that option.
const LOOK_TABS = [["body", "Body"], ["face", "Face"], ["hair", "Hair"], ["outfit", "Outfit"], ["gear", "Gear"]];
const CLOSE_UP_TABS = ["face", "hair"];

function lookSections(draft, tab) {
  const plan = PERSON_PLANS[draft.raceId];
  const racial = RACIAL_OPTIONS[draft.raceId];
  const colors = (key, label, swatches) => ({ type: "colors", key, label, swatches });
  const options = (key, label, list, mode = "bust", facing = "down") => ({ type: "options", key, label, list, mode, facing });
  // Offered only while there's something on one side to choose for.
  const side = (key, label) => ({ type: "side", key, label });
  const { look } = draft;
  const sections = {
    body: [
      colors("skin", plan.scales ? "Scales" : "Skin", skinSwatchesFor(draft.raceId, draft.subraceId)),
      racial && options("racial", racial[0], racial[1], "bust", draft.raceId === "elf" || draft.raceId === "dragonborn" ? "right" : "down"),
      options("height", "Height", LOOK_OPTIONS.height, "body"),
      options("build", "Build", LOOK_OPTIONS.build, "body"),
    ],
    face: [
      options("headShape", "Head Shape", LOOK_OPTIONS.headShape, "bust"),
      colors("eyes", "Eye Color", LOOK_COLORS.eyes),
      options("brows", "Eyebrows", LOOK_OPTIONS.brows, "face"),
      options("marks", "Markings", LOOK_OPTIONS.marks, "face"),
      (SIDED_MARKS.includes(look.marks) || look.brows === "scarred") && side("markSide", SIDED_MARKS.includes(look.marks) ? "Marking Side" : "Split Brow Side"),
      options("accessory", "Accessory", LOOK_OPTIONS.accessory, "bust"),
      SIDED_ACCESSORIES.includes(look.accessory) && side("accessorySide", `${LOOK_OPTIONS.accessory.find(([id]) => id === look.accessory)[1]} Side`),
      !plan.noHair && options("facial", "Facial Hair", LOOK_OPTIONS.facial, "bust"),
    ],
    hair: [
      !plan.noHair && colors("hair", "Hair Color", LOOK_COLORS.hair),
      !plan.noHair && options("hairStyle", "Hair Style", LOOK_OPTIONS.hairStyle, "bust"),
      !plan.noHair && SIDED_HAIR.includes(look.hairStyle) && side("hairSide", "Hair Falls To"),
      options("headwear", "Headwear", LOOK_OPTIONS.headwear, "bust"),
    ],
    outfit: [
      options("outfitStyle", "Outfit", LOOK_OPTIONS.outfitStyle, "body"),
      colors("outfitMain", "Main Color", LOOK_COLORS.outfit),
      colors("outfitTrim", "Trim Color", LOOK_COLORS.trim),
      colors("pants", "Trousers", LOOK_COLORS.pants),
    ],
    gear: [
      options("cloak", "Cloak", LOOK_OPTIONS.cloak, "body", "right"),
      look.cloak === "cape" && side("capeSide", "Cape Side"),
      colors("cape", "Cloak Color", LOOK_COLORS.outfit),
      options("boots", "Footwear", LOOK_OPTIONS.boots, "feet"),
      options("gloves", "Gloves", LOOK_OPTIONS.gloves, "hands"),
      side("hand", "Weapon Hand"),
    ],
  };
  return sections[tab].filter(Boolean);
}

function lookSectionHtml(look, section) {
  const current = look[section.key];
  if (section.type === "colors") {
    const value = String(current || "#000000").toLowerCase();
    const known = section.swatches.includes(value);
    return `<section class="look-section">
      <header><h3>${section.label}</h3><span class="look-current"><i style="--c:${value}"></i>${value}</span></header>
      <div class="swatch-row">${section.swatches.map((color) => `<button type="button" class="swatch ${color === value ? "on" : ""}" style="--c:${color}" data-look-key="${section.key}" data-look-value="${color}" title="${color}" aria-label="${section.label} ${color}"></button>`).join("")}
        <label class="swatch custom ${known ? "" : "on"}" style="--c:${value}" title="Pick any color"><input type="color" data-look="${section.key}" value="${value}" aria-label="Custom ${section.label}"></label>
      </div>
    </section>`;
  }
  if (section.type === "side") {
    return `<section class="look-section">
      <header><h3>${section.label}</h3><span class="look-current">the hero's own left or right</span></header>
      <div class="pill-row">${[["left", "Left"], ["right", "Right"]].map(([id, label]) => `<button type="button" class="pill ${current === id ? "on" : ""}" aria-pressed="${current === id}" data-look-key="${section.key}" data-look-value="${id}">${label}</button>`).join("")}</div>
    </section>`;
  }
  const index = section.list.findIndex(([id]) => id === current);
  const label = section.list[index]?.[1] || section.list[0][1];
  return `<section class="look-section">
    <header>
      <h3>${section.label}</h3>
      <span class="look-current">${label} <small>${index + 1}/${section.list.length}</small></span>
      <span class="look-cycle"><button type="button" data-look-cycle="${section.key}" data-dir="-1" aria-label="Previous ${section.label}">‹</button><button type="button" data-look-cycle="${section.key}" data-dir="1" aria-label="Next ${section.label}">›</button></span>
    </header>
    <div class="look-grid">${section.list.map(([id, name]) => `<button type="button" class="look-tile ${current === id ? "on" : ""}" data-look-key="${section.key}" data-look-value="${id}" title="${name}"><canvas width="112" height="112" data-thumb-key="${section.key}" data-thumb-value="${id}" data-thumb-mode="${section.mode}" data-thumb-facing="${section.facing}"></canvas><span>${name}</span></button>`).join("")}</div>
  </section>`;
}

function creatorIdentityStep(draft) {
  const look = draft.look;
  const tab = creator.lookTab || "body";
  return `
    <div class="form-grid">
      <label>Name<input type="text" data-field="name" maxlength="30" value="${escapeHtml(draft.name)}"></label>
      <label>Gender<input type="text" data-field="gender" maxlength="24" value="${escapeHtml(draft.gender)}"></label>
      <label>Pronouns<input type="text" data-field="pronouns" maxlength="24" value="${escapeHtml(draft.pronouns)}"></label>
      <label>Alignment<select data-field-select="alignment">${ALIGNMENTS.map((entry) => `<option ${draft.alignment === entry ? "selected" : ""}>${entry}</option>`).join("")}</select></label>
    </div>
    <div class="look-editor">
      <div class="look-tabs" role="tablist">
        ${LOOK_TABS.map(([id, label]) => `<button type="button" role="tab" aria-selected="${id === tab}" class="${id === tab ? "on" : ""}" data-look-tab="${id}">${label}</button>`).join("")}
        <button type="button" class="look-shuffle" data-look-shuffle="${tab}" title="Shuffle only this tab">⟳ Shuffle ${LOOK_TABS.find(([id]) => id === tab)[1]}</button>
      </div>
      ${lookSections(draft, tab).map((section) => lookSectionHtml(look, section)).join("")}
      ${tab === "outfit" ? `<p class="note">Armor you wear is drawn over the outfit. Turn off "Gear" under the preview to see the outfit alone.</p>` : ""}
    </div>`;
}

// A small picture of the hero with one option swapped in.
function thumbLook(key, value) {
  const look = lookFromRecord({ ...creator.draft, look: { ...creator.draft.look, [key]: value } });
  look.armorType = null;
  look.shield = null;
  look.weapon = "none";
  // Nothing on their head to hide what's being chosen.
  if (["hairStyle", "racial", "headShape", "brows", "marks", "accessory", "facial"].includes(key)) look.headwear = "none";
  return look;
}

// How each kind of tile frames the figure: how big, and which part sits in the middle.
const THUMB_FRAMES = {
  body: { fill: 0.94, focus: 0.5 },
  bust: { fill: 2, focus: 0.8 },
  face: { fill: 3.4, focus: 0.86 },
  feet: { fill: 2.6, focus: 0.08 },
  hands: { fill: 2, focus: 0.42 },
};

function drawLookThumb(canvasEl) {
  const { thumbKey, thumbValue, thumbMode, thumbFacing } = canvasEl.dataset;
  const look = thumbLook(thumbKey, thumbValue);
  const g = canvasEl.getContext("2d");
  const size = canvasEl.width;
  g.clearRect(0, 0, size, size);
  const frame = THUMB_FRAMES[thumbMode] || THUMB_FRAMES.body;
  // Size every tile against an average human, so heights and builds compare truly.
  const reference = thumbMode === "body" ? personHeight({ raceId: "human", height: "verytall" }) + 2 : personHeight(look);
  const scale = (size * frame.fill) / reference;
  const height = personHeight(look);
  const focusY = thumbMode === "body" ? reference * 0.5 : height * frame.focus;
  withContext(g, () => {
    g.translate(size / 2, thumbMode === "body" ? size * 0.96 : size / 2 + focusY * scale);
    g.scale(scale, scale);
    drawHeroFigure(0, 0, thumbFacing || "down", 0, { look, still: true });
  });
}

function drawLookThumbs() {
  document.querySelectorAll("#creatorBody canvas[data-thumb-key]").forEach(drawLookThumb);
}

function cycleLook(key, dir) {
  const draft = creator.draft;
  const section = LOOK_TABS.flatMap(([id]) => lookSections(draft, id)).find((entry) => entry.key === key && entry.type === "options");
  if (!section) return;
  const list = section.list;
  const index = list.findIndex(([id]) => id === draft.look[key]);
  draft.look[key] = list[(index + dir + list.length) % list.length][0];
}

// Turns the preview round if what was just picked is on the side that's hidden.
function turnToShow(look, key) {
  const facing = creator.facing || "down";
  if (facing === "down") return;
  const face = ["eyes", "brows", "marks", "markSide", "accessory", "accessorySide", "facial"].includes(key);
  const side = { marks: SIDED_MARKS.includes(look.marks) && look.markSide, markSide: look.markSide, accessory: SIDED_ACCESSORIES.includes(look.accessory) && look.accessorySide, accessorySide: look.accessorySide, hairSide: look.hairSide, capeSide: look.capeSide }[key];
  if (facing === "up" ? face : side && side !== facing) creator.facing = "down";
}

function shuffleLookTab(tab) {
  const draft = creator.draft;
  const fresh = randomLookFor(draft.raceId, draft.subraceId);
  for (const section of lookSections(draft, tab)) {
    if (section.type === "colors" && section.key === "skin") draft.look.skin = randomFrom(section.swatches);
    else draft.look[section.key] = fresh[section.key];
  }
}

function creatorReviewStep(draft) {
  const problems = creatorProblems(draft);
  const scores = finalAbilityScores(draft);
  const skills = allSkillProficiencies(draft);
  return `
    ${problems.length ? `<div class="problem-box"><b>Before you begin:</b><ul>${problems.map((problem) => `<li>${problem}</li>`).join("")}</ul></div>` : ""}
    ${creator.edit ? `<p class="note">Your level, XP and gold are kept. Changing class replaces your gear with that class's starting kit.</p>` : ""}
    <h3>${escapeHtml(draft.name)}</h3>
    <p class="note">${escapeHtml(raceDisplayName(draft))} ${CLASSES[draft.classId].name}, ${BACKGROUNDS[draft.backgroundId].name}, ${draft.alignment}.</p>
    <div class="ability-table review">${ABILITIES.map(({ key, name }) => `<div class="ability-row"><span>${name}</span><b class="final">${scores[key]}</b><em>${modLabel(scores[key])}</em></div>`).join("")}</div>
    <h3>Skill Proficiencies</h3><p class="note">${skills.map((key) => `${SKILLS[key].name}${draft.expertise.includes(key) ? " (Expertise)" : ""}`).join(", ") || "None"}</p>`;
}

// How this race, subrace and ancestry look before anyone changes anything.
function usualLook(draft) {
  const look = defaultLook(draft.raceId, draft.subraceId);
  if (draft.raceId === "dragonborn" && draft.look.skin !== look.skin) look.skin = look.hair = DRACONIC_ANCESTRIES[draft.draconic]?.color || look.skin;
  return look;
}

function setRace(draft, raceId) {
  if (raceId === draft.raceId) return;
  const race = RACES[raceId];
  const before = { look: draft.look, usual: usualLook(draft), noHair: PERSON_PLANS[draft.raceId].noHair };
  draft.raceId = raceId;
  draft.subraceId = race.subraces ? Object.keys(race.subraces)[0] : null;
  draft.bonusChoices = [];
  draft.raceSkills = [];
  const fresh = defaultLook(raceId, draft.subraceId);
  const old = draft.look;
  draft.look = { ...fresh, cape: old.cape, headwear: old.headwear, build: old.build, height: old.height, gloves: old.gloves, cloak: old.cloak, outfitTrim: old.outfitTrim, pants: old.pants };
  // Whatever you'd changed from the old race's usual look comes with you. Hair waits for you
  // while you try a race that has none.
  const hair = ["hairStyle", "facial", "hair"];
  const noHair = PERSON_PLANS[raceId].noHair;
  if (noHair && !before.noHair && creator) creator.keptHair = Object.fromEntries(hair.filter((key) => old[key] !== before.usual[key]).map((key) => [key, old[key]]));
  for (const key of Object.keys(fresh)) {
    if (key === "racial" || old[key] === before.usual[key] || (hair.includes(key) && (noHair || before.noHair))) continue;
    if (key === "skin" && !skinSwatchesFor(raceId, draft.subraceId).includes(String(old.skin).toLowerCase())) continue;
    draft.look[key] = old[key];
  }
  if (!noHair && before.noHair && creator?.keptHair) Object.assign(draft.look, creator.keptHair);
  pruneSkills(draft);
}

function pruneSkills(draft) {
  const granted = grantedSkills(draft);
  draft.classSkills = draft.classSkills.filter((key) => CLASSES[draft.classId].skills.includes(key) && !granted.includes(key));
  draft.raceSkills = draft.raceSkills.filter((key) => !granted.includes(key) && !draft.classSkills.includes(key));
  const proficient = allSkillProficiencies(draft);
  const expertiseCount = CLASSES[draft.classId].expertiseAt1 || 0;
  draft.expertise = expertiseCount ? draft.expertise.filter((key) => proficient.includes(key)) : [];
}

function toggleInList(list, value, limit) {
  const index = list.indexOf(value);
  if (index >= 0) list.splice(index, 1);
  else if (list.length < limit) list.push(value);
}

function roll4d6Set() {
  return Array.from({ length: 6 }, () => {
    const dice = [0, 0, 0, 0].map(() => 1 + Math.floor(Math.random() * 6)).sort((a, b) => a - b);
    return dice[1] + dice[2] + dice[3];
  }).sort((a, b) => b - a);
}

// Fills the array so the class's main abilities get the highest numbers.
function assignForClass(draft, values) {
  const cls = CLASSES[draft.classId];
  const order = [...new Set([cls.primary, cls.caster, "con", "dex", "wis", "str", "int", "cha"].filter(Boolean))];
  const sorted = [...values].sort((a, b) => b - a);
  order.forEach((key, index) => {
    draft.baseStats[key] = sorted[index];
  });
}

function randomizeDraft() {
  const draft = creator.draft;
  setRace(draft, randomFrom(Object.keys(RACES)));
  draft.bonusChoices = [];
  draft.raceSkills = [];
  if (RACES[draft.raceId].subraces) draft.subraceId = randomFrom(Object.keys(RACES[draft.raceId].subraces));
  draft.look = randomLookFor(draft.raceId, draft.subraceId);
  draft.draconic = randomFrom(Object.keys(DRACONIC_ANCESTRIES));
  draft.classId = randomFrom(Object.keys(CLASSES));
  draft.backgroundId = randomFrom(Object.keys(BACKGROUNDS));
  draft.alignment = randomFrom(ALIGNMENTS);
  draft.name = randomFrom(NAME_POOL);
  draft.method = "standard";
  assignForClass(draft, STANDARD_ARRAY);
  autoFillChoices(draft);
}

// Fills any choices still open, so Quick Start and Randomize always give a legal hero.
function autoFillChoices(draft) {
  pruneSkills(draft);
  const cls = CLASSES[draft.classId];
  const granted = grantedSkills(draft);
  const shuffled = (list) => [...list].sort(() => Math.random() - 0.5);
  while (draft.bonusChoices.length < racialChoiceCount(draft)) {
    const key = randomFrom(ABILITIES.map((entry) => entry.key).filter((entry) => !draft.bonusChoices.includes(entry) && !(entry === "cha" && draft.raceId === "halfelf")));
    draft.bonusChoices.push(key);
  }
  for (const key of shuffled(cls.skills)) {
    if (draft.classSkills.length >= cls.skillCount) break;
    if (!granted.includes(key) && !draft.classSkills.includes(key)) draft.classSkills.push(key);
  }
  for (const key of shuffled(SKILL_KEYS)) {
    if (draft.raceSkills.length >= racialSkillChoiceCount(draft)) break;
    if (!granted.includes(key) && !draft.classSkills.includes(key) && !draft.raceSkills.includes(key)) draft.raceSkills.push(key);
  }
  const proficient = allSkillProficiencies(draft);
  for (const key of shuffled(proficient)) {
    if (draft.expertise.length >= (cls.expertiseAt1 || 0)) break;
    if (!draft.expertise.includes(key)) draft.expertise.push(key);
  }
}

function setAbilityFromPool(draft, key, value) {
  const other = ABILITIES.find((entry) => entry.key !== key && draft.baseStats[entry.key] === value);
  if (other) draft.baseStats[other.key] = draft.baseStats[key];
  draft.baseStats[key] = value;
}

function handleCreatorClick(event) {
  if (!creator) return;
  const target = event.target.closest("button");
  if (!target || target.disabled) return;
  const draft = creator.draft;
  const data = target.dataset;
  const stepIndex = CREATOR_STEPS.findIndex(([id]) => id === creator.step);
  if (handleCreatorSpellClick(data, draft)) {
    renderCreator();
    return undefined;
  }
  if (data.step) creator.step = data.step;
  else if (data.race) setRace(draft, data.race);
  else if (data.subrace) {
    const usual = usualLook(draft);
    draft.subraceId = data.subrace;
    draft.bonusChoices = [];
    draft.raceSkills = [];
    // Colors you picked yourself stay.
    const fresh = defaultLook(draft.raceId, data.subrace);
    for (const key of ["skin", "hair"]) if (draft.look[key] === usual[key]) draft.look[key] = fresh[key];
    pruneSkills(draft);
  } else if (data.draconic) {
    const own = draft.look.skin !== usualLook(draft).skin;
    draft.draconic = data.draconic;
    if (!own) draft.look.skin = DRACONIC_ANCESTRIES[data.draconic].color;
    draft.look.hair = DRACONIC_ANCESTRIES[data.draconic].color;
  } else if (data.bonus) toggleInList(draft.bonusChoices, data.bonus, racialChoiceCount(draft));
  else if (data.class) {
    draft.classId = data.class;
    pruneSkills(draft);
    if (draft.method === "standard") assignForClass(draft, STANDARD_ARRAY);
  } else if (data.method) {
    draft.method = data.method;
    if (data.method === "standard") assignForClass(draft, STANDARD_ARRAY);
    if (data.method === "pointbuy") ABILITIES.forEach(({ key }) => { draft.baseStats[key] = 10; });
    if (data.method === "roll") {
      draft.rolled = roll4d6Set();
      assignForClass(draft, draft.rolled);
    }
  } else if (data.statUp) {
    const next = draft.baseStats[data.statUp] + 1;
    const nextStats = { ...draft.baseStats, [data.statUp]: next };
    if (pointsSpent(nextStats) <= POINT_BUY_TOTAL) draft.baseStats[data.statUp] = next;
  } else if (data.statDown) draft.baseStats[data.statDown] -= 1;
  else if (data.background) {
    draft.backgroundId = data.background;
    pruneSkills(draft);
  } else if (data.classSkill) toggleInList(draft.classSkills, data.classSkill, CLASSES[draft.classId].skillCount);
  else if (data.raceSkill) toggleInList(draft.raceSkills, data.raceSkill, racialSkillChoiceCount(draft));
  else if (data.expertise) toggleInList(draft.expertise, data.expertise, CLASSES[draft.classId].expertiseAt1 || 0);
  else if (data.lookKey) {
    draft.look[data.lookKey] = data.lookValue;
    if (data.lookKey === "headwear") creator.hideHat = false;
    turnToShow(draft.look, data.lookKey);
  }
  else if (data.lookTab) {
    creator.lookTab = data.lookTab;
    creator.closeUp = CLOSE_UP_TABS.includes(data.lookTab);
    creator.resetScroll = true;
  } else if (data.lookCycle) cycleLook(data.lookCycle, Number(data.dir) || 1);
  else if (data.lookShuffle) shuffleLookTab(data.lookShuffle);
  else if (data.facing) creator.facing = data.facing;
  else if (data.act === "closeup") creator.closeUp = !creator.closeUp;
  else if (data.act === "gear") creator.hideGear = !creator.hideGear;
  else if (data.act === "hat") creator.hideHat = !creator.hideHat;
  else if (data.act === "next") creator.step = CREATOR_STEPS[Math.min(stepIndex + 1, CREATOR_STEPS.length - 1)][0];
  else if (data.act === "back") creator.step = CREATOR_STEPS[Math.max(stepIndex - 1, 0)][0];
  else if (data.act === "reroll") {
    draft.rolled = roll4d6Set();
    assignForClass(draft, draft.rolled);
  } else if (data.act === "randomize") randomizeDraft();
  else if (data.act === "cancel") return closeCreator();
  else if (data.act === "quickstart") {
    autoFillChoices(draft);
    return finishCreator();
  } else if (data.act === "begin") return finishCreator();
  if (data.classSkill || data.raceSkill || data.background) pruneSkills(draft);
  renderCreator();
  return undefined;
}

function handleCreatorInput(event) {
  if (!creator) return;
  const target = event.target;
  const draft = creator.draft;
  if (target.dataset.field) {
    draft[target.dataset.field] = target.value;
    return;
  }
  if (target.dataset.look) {
    draft.look[target.dataset.look] = target.value;
    const swatch = target.closest(".swatch");
    if (swatch) swatch.style.setProperty("--c", target.value);
    drawCreatorPreview();
    drawLookThumbs();
  }
}

function handleCreatorChange(event) {
  if (!creator) return;
  const target = event.target;
  const draft = creator.draft;
  if (target.dataset.fieldSelect) {
    draft[target.dataset.fieldSelect] = target.value;
  } else if (target.dataset.look) {
    renderCreator();
  } else if (target.dataset.statSelect) {
    const pool = draft.method === "roll" ? draft.rolled : STANDARD_ARRAY;
    const value = pool[Number(target.value)];
    setAbilityFromPool(draft, target.dataset.statSelect, value);
    renderCreator();
  }
}

function finishCreator() {
  const draft = creator.draft;
  if (creatorProblems(draft).length) {
    creator.step = "review";
    renderCreator();
    return;
  }
  const edit = creator.edit;
  const replacing = !edit && !creatorRequired;
  completeDraftMagic(draft);
  saveCharacterRecord(draft);
  applyCharacter(draft, { keepProgress: edit });
  renderState.lastHp = null;
  closeCreator();
  // A brand-new hero starts in a brand-new world, with its own save.
  if (replacing) resetMap();
  updateHud();
  saveGame();
  logEvent("Hero", `${draft.name}, ${raceDisplayName(draft)} ${CLASSES[draft.classId].name}, sets out.`);
}

// ---------------------------------------------------------------- Character sheet

function sheetIsOpen() {
  return !document.getElementById("sheetOverlay")?.classList.contains("hidden");
}

function openSheet() {
  if (combatState && !combatState.resolved) return;
  characterUiOpen = true;
  closeNpc();
  closeQuestPanel();
  document.getElementById("sheetOverlay").classList.remove("hidden");
  renderSheet();
}

function closeSheet() {
  document.getElementById("sheetOverlay")?.classList.add("hidden");
  characterUiOpen = !!creator;
}

function toggleSheet() {
  if (sheetIsOpen()) closeSheet();
  else openSheet();
}

function renderSheet() {
  const root = document.getElementById("sheetOverlay");
  const cls = classOf();
  const race = raceOf();
  const background = BACKGROUNDS[player.backgroundId];
  const features = cls.features.filter(([level]) => level <= player.level);
  const upcoming = cls.features.filter(([level]) => level > player.level);
  const abilities = availableCombatAbilities();
  const slotsMax = maxSpellSlots();
  const skillRows = SKILL_KEYS.map((key) => {
    const rank = skillProficiencyRank(key);
    const sites = skillSituationsFor(key);
    const openSite = sites.find((site) => !site.done) || sites[0];
    const talk = CONVERSATION_SKILLS[key];
    const whereParts = [];
    if (openSite) whereParts.push(`${openSite.title}${openSite.done ? " (done; more on your travels)" : ` · ${siteDirectionText(openSite)}`}`);
    if (talk) whereParts.push(talk);
    return `<button type="button" class="skill-row rank-${rank}" data-skill="${key}" title="Roll ${SKILLS[key].name}">
      <i></i><b>${modSign(skillModifier(key))}</b><span>${SKILLS[key].name} <small>${SKILLS[key].ability.toUpperCase()}</small></span><em>${whereParts.join("; ")}</em>
    </button>`;
  }).join("");
  const load = loadState();
  root.innerHTML = `
    <div class="sheet">
      <header class="sheet-head">
        <canvas id="sheetPortrait" width="160" height="190"></canvas>
        <div class="sheet-title">
          <p class="eyebrow">Character Sheet</p>
          <h2>${escapeHtml(player.name)}</h2>
          <p>Level ${player.level} ${escapeHtml(raceDisplayName())} ${cls.name}</p>
          <p class="sheet-sub">${background?.name || ""} · ${escapeHtml(player.alignment || "")} · ${escapeHtml(player.gender || "")} (${escapeHtml(player.pronouns || "")})</p>
        </div>
        <div class="sheet-actions">
          ${spellAbility() || racialSpells().length ? `<button type="button" data-sheet="spellbook" class="${magicChoicesPending() ? "glow" : ""}">Spellbook${magicChoicesPending() ? ` (${magicChoicesPending()})` : ""}</button>` : ""}
          <button type="button" data-sheet="edit">Edit Character</button>
          <button type="button" data-sheet="new">New Character</button>
          <button type="button" data-sheet="close" aria-label="Close">&times;</button>
        </div>
      </header>
      ${player.pendingAsi > 0 ? `<div class="asi-box"><b>Ability Score Improvement!</b> Choose ${player.pendingAsi} point${player.pendingAsi > 1 ? "s" : ""}: ${ABILITIES.map(({ key, name }) => `<button type="button" data-asi="${key}" ${player.stats[key] >= 20 ? "disabled" : ""}>${name} +1</button>`).join("")}</div>` : ""}
      <div class="sheet-vitals">
        ${[["HP", `${player.hp}/${player.maxHp}`], ["AC", player.ac], ["Speed", `${player.speed} ft`], ["Initiative", modSign(abilityMod("dex"))], ["Proficiency", `+${player.proficiencyBonus}`], ["Passive Perception", passivePerception()], ["Hit Dice", `${player.hitDiceLeft}/${player.level} d${cls.hitDie}`], ["Size", race.size], ["Gold", player.gold], ["XP", `${player.xp}/${player.level < xpThresholds.length - 1 ? nextLevelXp(player.level) : "Max"}`]].map(([label, value]) => `<div><small>${label}</small><b>${value}</b></div>`).join("")}
      </div>
      <div class="sheet-columns">
        <section>
          <h3>Abilities</h3>
          <div class="sheet-abilities">${ABILITIES.map(({ key, name }) => `<button type="button" data-ability="${key}" title="Roll ${name} check"><small>${name}</small><b>${player.stats[key]}</b><em>${mod(player.stats[key])}</em></button>`).join("")}</div>
          <h3>Saving Throws</h3>
          <div class="sheet-saves">${ABILITIES.map(({ key, name }) => `<button type="button" class="${cls.saves.includes(key) ? "prof" : ""}" data-save="${key}"><i></i><b>${modSign(saveModifier(key))}</b> ${name}</button>`).join("")}</div>
          ${spellAbility() ? `<h3>Spellcasting</h3><p class="sheet-line">${ABILITIES.find((entry) => entry.key === spellAbility()).name} · Save DC ${spellSaveDc()} · Attack ${modSign(spellAttackBonus())}${slotsMax ? ` · Slots ${classOf().slotTable === "pact" ? player.res.pact : totalSlotsLeft()}/${slotsMax}` : ""}${player.concentration ? ` · ◎ ${escapeHtml(player.concentration.name)}` : ""}</p><button type="button" class="sheet-spellbook" data-sheet="spellbook">Open Spellbook (B)${magicChoicesPending() ? ` · ${magicChoicesPending()} to choose` : ""}</button>` : ""}
          ${(player.activeSpells || []).length ? `<h3>Active Magic</h3><ul class="trait-list">${player.activeSpells.map((entry) => `<li><b>${escapeHtml(entry.name)}</b> · ${minutesText(entry.endsAt - worldMinutes())} left</li>`).join("")}</ul>` : ""}
          <h3>Carrying</h3>
          <p class="sheet-line ${load.level ? "warn" : ""}">${load.weight.toFixed(1)} / ${load.cap} lb · ${load.name}. ${load.text}</p>
          <p class="sheet-line">Encumbered past ${Math.round(load.at[0])} lb, heavily past ${Math.round(load.at[1])} lb. ${stowedStacks().length} of ${packSlots()} slots used.</p>
          <h3>Languages</h3>
          <p class="sheet-line">${race.languages.join(", ")}</p>
        </section>
        <section>
          <h3>Skills <small>click to roll · ● proficient · ◆ expertise</small></h3>
          <div class="skill-list">${skillRows}</div>
        </section>
        <section>
          <h3>Class Features</h3>
          <ul class="trait-list">${features.map(([level, name, text]) => `<li><b>${name}.</b> ${text}</li>`).join("")}${upcoming.map(([level, name]) => `<li class="locked"><b>${name}</b> at level ${level}.</li>`).join("")}</ul>
          ${abilities.length ? `<h3>Combat Abilities</h3><ul class="trait-list">${abilities.map((ability) => `<li><b>${ability.name}${ability.res ? ` (${abilityRemaining(ability)} left)` : ""}.</b> ${ability.text}</li>`).join("")}</ul>` : ""}
          ${typeof partySheetHtml === "function" ? partySheetHtml() : ""}
          <h3>Racial Traits</h3>
          <ul class="trait-list">${traitListHtml(raceTraitIds()) || "<li>Versatile.</li>"}</ul>
          <h3>Background: ${background?.name || ""}</h3>
          <p class="sheet-line">${background?.feature || ""}. ${background?.text || ""}</p>
        </section>
      </div>
    </div>`;
  const portrait = document.getElementById("sheetPortrait");
  const g = portrait.getContext("2d");
  withContext(g, () => {
    const fit = Math.min(3, 160 / (personHeight(lookFromPlayer()) + 12));
    g.translate(80, 176);
    g.scale(fit, fit);
    drawHeroFigure(0, 0, "down", 0, { still: true });
  });
}

function siteDirectionText(site) {
  if (site.mode !== gameMode) return site.mode === "tavern" ? "in any tavern" : site.mode === "dungeon" ? "in any dungeon" : "outside";
  return directionToQuest(site);
}

function handleSheetClick(event) {
  const target = event.target.closest("button");
  if (!target || target.disabled) return;
  const data = target.dataset;
  if (data.sheet === "close") closeSheet();
  else if (data.sheet === "edit") openCreator({ edit: true });
  else if (data.sheet === "spellbook") openSpellbook();
  else if (data.sheet === "new") openCreator({ required: false });
  else if (data.skill) {
    const result = rollD20(SKILLS[data.skill].ability, undefined, SKILLS[data.skill].name, { skill: data.skill });
    logEvent("Roll", `${SKILLS[data.skill].name}: ${result.total}.`);
  } else if (data.ability) {
    const result = rollD20(data.ability, undefined, `${data.ability.toUpperCase()} check`);
    logEvent("Roll", `${data.ability.toUpperCase()} check: ${result.total}.`);
  } else if (data.save) {
    const result = rollD20(data.save, undefined, `${data.save.toUpperCase()} save`, { save: true, bonus: saveModifier(data.save) - abilityMod(data.save) });
    logEvent("Roll", `${data.save.toUpperCase()} save: ${result.total}.`);
  } else if (data.asi) {
    if (player.pendingAsi > 0) {
      player.pendingAsi -= 1;
      player.asiGains = player.asiGains || {};
      player.asiGains[data.asi] = (player.asiGains[data.asi] || 0) + 1;
      player.stats[data.asi] += 1;
      player.maxHp = maxHitPointsFor(player.record, player.level, player.stats);
      updateHud();
      renderSheet();
    }
  }
}

// Called during boot: a returning player keeps their hero, a new one meets the creator.
function initCharacter() {
  document.getElementById("creatorOverlay").addEventListener("click", handleCreatorClick);
  document.getElementById("creatorOverlay").addEventListener("input", handleCreatorInput);
  document.getElementById("creatorOverlay").addEventListener("change", handleCreatorChange);
  document.getElementById("sheetOverlay").addEventListener("click", handleSheetClick);
  const saved = loadCharacterRecord();
  if (saved) {
    applyCharacter(saved);
    return;
  }
  applyCharacter(defaultRecord());
  openCreator({ required: true });
}
