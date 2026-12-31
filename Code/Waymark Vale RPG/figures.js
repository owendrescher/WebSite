"use strict";
// People. Every race has its own skeleton here, measured in pixels with the feet
// at y = 0, and the hero and the villagers are all drawn by drawPerson.

const PERSON_PLANS = {
  human: { leg: 15, legW: 5, torso: 19, shoulder: 9.4, waist: 8.2, arm: 13, armW: 4.2, hand: 2.5, head: 9, headW: 1, jaw: 1, neck: 1, foot: 7 },
  dwarf: { leg: 8, legW: 6.6, torso: 17, shoulder: 13, waist: 12, barrel: 2.4, arm: 12, armW: 5.6, hand: 3.8, head: 9.6, headW: 1.08, jaw: 1.1, neck: 0, foot: 9, brow: 1.8, nose: 1.6, beard: 1.3 },
  elf: { leg: 19, legW: 3.8, torso: 20, shoulder: 7.6, waist: 6, arm: 16, armW: 3.2, hand: 2.1, head: 8, headW: 0.86, jaw: 0.9, neck: 3, foot: 6, ears: 7 },
  halfling: { leg: 9, legW: 4.6, torso: 12, shoulder: 7.4, waist: 7.6, arm: 9, armW: 3.6, hand: 2.3, head: 8.6, headW: 1, jaw: 0.96, neck: 0, foot: 8, bigFeet: true, cheeks: true },
  gnome: { leg: 7, legW: 4, torso: 11, shoulder: 6.4, waist: 6, arm: 8.5, armW: 3.2, hand: 2.2, head: 10.2, headW: 1.02, jaw: 0.92, neck: 0, foot: 6.5, nose: 2.2, ears: 4, earsRound: true },
  halfelf: { leg: 16.5, legW: 4.4, torso: 19.5, shoulder: 8.6, waist: 7.2, arm: 14, armW: 3.8, hand: 2.4, head: 8.6, headW: 0.93, jaw: 0.96, neck: 1.6, foot: 6.6, ears: 3.5 },
  halforc: { leg: 15.5, legW: 6, torso: 22, shoulder: 12.5, waist: 9.6, arm: 16, armW: 5.6, hand: 3.4, head: 9.2, headW: 1.03, jaw: 1.22, neck: 0, foot: 8, slope: 2.5, brow: 1.5, nose: 1.2 },
  tiefling: { leg: 16, legW: 4.4, torso: 19, shoulder: 8.6, waist: 7, arm: 14, armW: 3.8, hand: 2.4, head: 8.8, headW: 0.96, jaw: 0.94, neck: 1.6, foot: 6.6, tail: "thin", solidEyes: true },
  dragonborn: { leg: 16, legW: 6, torso: 23, shoulder: 11.5, waist: 8.6, arm: 15, armW: 5, hand: 3.2, head: 9, headW: 0.96, jaw: 1, neck: 2, foot: 8, tail: "thick", claws: true, snout: true, scales: true, solidEyes: true, noHair: true },
  goliath: { leg: 21, legW: 7.2, torso: 30, shoulder: 15, waist: 11, arm: 22, armW: 6.6, hand: 4.2, head: 8.6, headW: 1.02, jaw: 1.08, neck: 0, foot: 10, slope: 1.5, stone: true, brow: 1.4 },
};

const ANCESTRY_RACE = { Human: "human", Halfling: "halfling", Dwarf: "dwarf", Elf: "elf", Gnome: "gnome", Tiefling: "tiefling", "Half-Orc": "halforc", "Half-Elf": "halfelf", Dragonborn: "dragonborn", Goliath: "goliath" };

// The creator's option lists.
const LOOK_OPTIONS = {
  hairStyle: [["bald", "Bald"], ["buzz", "Buzz Cut"], ["close", "Close-cut"], ["receding", "Receding"], ["crop", "Cropped"], ["short", "Short"], ["spiky", "Spiky"], ["swept", "Swept"], ["part", "Parted"], ["pompadour", "Pompadour"], ["fringe", "Fringe"], ["shaggy", "Shaggy"], ["sidecut", "Side Shave"], ["curly", "Curly"], ["afro", "Afro"], ["cornrows", "Cornrows"], ["bob", "Bob"], ["shoulder", "Shoulder-length"], ["wavy", "Wavy"], ["long", "Long"], ["locs", "Locs"], ["mane", "Wild Mane"], ["ponytail", "Ponytail"], ["highpony", "High Ponytail"], ["pigtails", "Pigtails"], ["braid", "Braid"], ["twinbraids", "Twin Braids"], ["crownbraid", "Crown Braid"], ["bun", "Bun"], ["spacebuns", "Twin Buns"], ["topknot", "Topknot"], ["mohawk", "Mohawk"]],
  facial: [["none", "None"], ["stubble", "Stubble"], ["pencil", "Pencil Mustache"], ["mustache", "Mustache"], ["walrus", "Walrus"], ["handlebar", "Handlebar"], ["drooping", "Drooping"], ["soulpatch", "Soul Patch"], ["goatee", "Goatee"], ["vandyke", "Van Dyke"], ["chinstrap", "Chinstrap"], ["sideburns", "Sideburns"], ["muttonchops", "Muttonchops"], ["shortbeard", "Short Beard"], ["beard", "Full Beard"], ["wildbeard", "Wild Beard"], ["longbeard", "Long Beard"], ["braided", "Braided Beard"], ["beaded", "Beaded Beard"], ["forked", "Forked Beard"]],
  brows: [["normal", "Normal"], ["thick", "Thick"], ["thin", "Thin"], ["scarred", "Split"], ["arched", "Arched"], ["bushy", "Bushy"], ["stern", "Stern"], ["raised", "Raised"]],
  marks: [["none", "None"], ["scar", "Cheek Scar"], ["eyescar", "Eye Scar"], ["nosescar", "Nose Scar"], ["claw", "Claw Marks"], ["freckles", "Freckles"], ["mole", "Beauty Mark"], ["rosy", "Rosy Cheeks"], ["kohl", "Kohl Eyes"], ["warpaint", "War Paint"], ["tattoo", "Tattoos"], ["runes", "Glowing Runes"]],
  accessory: [["none", "None"], ["earring", "Earring"], ["nosering", "Nose Ring"], ["spectacles", "Spectacles"], ["eyepatch", "Eyepatch"], ["pendant", "Pendant"]],
  headwear: [["none", "None"], ["headband", "Headband"], ["circlet", "Circlet"], ["laurel", "Laurel"], ["flowercrown", "Flower Crown"], ["crown", "Crown"], ["bandana", "Bandana"], ["cap", "Cap"], ["feathercap", "Feathered Cap"], ["hood", "Hood"], ["widehat", "Wide Hat"], ["tricorn", "Tricorn"], ["pointedhat", "Pointed Hat"], ["helm", "Helm"], ["hornedhelm", "Horned Helm"], ["greathelm", "Great Helm"]],
  outfitStyle: [["tunic", "Tunic"], ["tabard", "Tabard"], ["vest", "Vest & Shirt"], ["waistcoat", "Waistcoat"], ["jerkin", "Jerkin"], ["doublet", "Doublet"], ["gambeson", "Gambeson"], ["coat", "Long Coat"], ["leathers", "Leathers"], ["furs", "Furs"], ["apron", "Work Apron"], ["robe", "Robe"], ["wrap", "Wrap Robe"], ["dress", "Dress"], ["gown", "Gown"], ["rags", "Rags"]],
  boots: [["boots", "Boots"], ["shoes", "Shoes"], ["tall", "Tall Boots"], ["cuffed", "Cuffed Boots"], ["furboots", "Fur Boots"], ["sandals", "Sandals"], ["wraps", "Foot Wraps"], ["bare", "Barefoot"]],
  gloves: [["none", "None"], ["leather", "Leather"], ["fingerless", "Fingerless"], ["cloth", "Hand Wraps"], ["bracers", "Bracers"], ["metal", "Gauntlets"]],
  cloak: [["none", "None"], ["scarf", "Scarf"], ["mantle", "Mantle"], ["furmantle", "Fur Mantle"], ["cape", "Half Cape"], ["short", "Short"], ["long", "Long"], ["tattered", "Tattered"]],
  headShape: [["oval", "Oval"], ["round", "Round"], ["long", "Long"], ["square", "Square"], ["heart", "Heart"], ["wide", "Wide"], ["narrow", "Narrow"], ["angular", "Angular"], ["pear", "Pear"], ["diamond", "Diamond"]],
  height: [["veryshort", "Very Short"], ["short", "Short"], ["belowaverage", "Below Average"], ["average", "Average"], ["tall", "Tall"], ["verytall", "Very Tall"]],
  build: [["lanky", "Lanky"], ["slim", "Slim"], ["average", "Average"], ["athletic", "Athletic"], ["broad", "Broad"], ["heavyset", "Heavyset"]],
};

// Head shapes: overall width and height, how square the outline is (2 = ellipse),
// how the width changes from crown (-1) to chin (+1), and whether it is cut in facets.
const HEAD_SHAPES = {
  oval: { w: 1, h: 1, n: 2 },
  round: { w: 1.1, h: 0.96, n: 2.2 },
  long: { w: 0.87, h: 1.17, n: 2 },
  square: { w: 1.04, h: 0.98, n: 4 },
  heart: { w: 1.08, h: 1.04, n: 2.2, k: (y) => (y > 0 ? 1 - 0.55 * y * y : 1.03) },
  wide: { w: 1.2, h: 0.92, n: 2.3 },
  narrow: { w: 0.82, h: 1.06, n: 2 },
  angular: { w: 1, h: 1.05, n: 2, facets: 8, k: (y) => (y > 0.1 ? 1 - 0.38 * (y - 0.1) : 1.02) },
  pear: { w: 1, h: 1, n: 2.4, k: (y) => (y < 0 ? 1 - 0.28 * y * y : 1.12) },
  diamond: { w: 1.08, h: 1.08, n: 1.8, k: (y) => 1 - 0.4 * Math.abs(y) ** 1.5 },
};

// Traces the outline of a head in the given shape around (0, cy).
function traceHeadShape(shapeId, cy, rx, ry) {
  const shape = HEAD_SHAPES[shapeId] || HEAD_SHAPES.oval;
  const steps = shape.facets || 36;
  const e = 2 / shape.n;
  ctx.beginPath();
  for (let i = 0; i < steps; i += 1) {
    const t = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const c = Math.cos(t);
    const sn = Math.sin(t);
    const yy = Math.sign(sn) * Math.abs(sn) ** e;
    const k = shape.k ? shape.k(yy) : 1;
    const px = Math.sign(c) * Math.abs(c) ** e * rx * k;
    const py = cy + yy * ry;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// The head shape being drawn, so hair and headwear can hug the same outline.
let currentHeadShape = "oval";

// Adds the head outline between two ellipse angles to the current path, like ctx.ellipse.
function headArc(cx, cy, rx, ry, a0, a1, shapeId = currentHeadShape) {
  const shape = HEAD_SHAPES[shapeId] || HEAD_SHAPES.oval;
  if (shapeId === "oval" || !HEAD_SHAPES[shapeId]) {
    ctx.ellipse(cx, cy, rx, ry, 0, a0, a1);
    return;
  }
  const e = 2 / shape.n;
  const steps = Math.max(6, Math.round(((a1 - a0) / TAU) * (shape.facets || 40)));
  for (let i = 0; i <= steps; i += 1) {
    const t = a0 + ((a1 - a0) * i) / steps;
    const c = Math.cos(t);
    const sn = Math.sin(t);
    const yy = Math.sign(sn) * Math.abs(sn) ** e;
    const k = shape.k ? shape.k(yy) : 1;
    ctx.lineTo(cx + Math.sign(c) * Math.abs(c) ** e * rx * k, cy + yy * ry);
  }
}

function fillHeadShape(cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  headArc(cx, cy, rx, ry, 0, TAU);
  ctx.closePath();
  ctx.fill();
}

// How height and build change the figure: shoulders and waist widen separately.
const HEIGHT_SCALE = { veryshort: 0.87, short: 0.93, belowaverage: 0.965, average: 1, tall: 1.07, verytall: 1.12 };
const BUILD_SHAPES = {
  lanky: { sh: 0.82, wa: 0.78, arm: 0.84 },
  slim: { sh: 0.88, wa: 0.88, arm: 0.88 },
  average: { sh: 1, wa: 1, arm: 1 },
  athletic: { sh: 1.1, wa: 0.92, arm: 1.08 },
  broad: { sh: 1.12, wa: 1.12, arm: 1.12 },
  heavyset: { sh: 1.1, wa: 1.26, arm: 1.14 },
};

const RACIAL_OPTIONS = {
  tiefling: ["Horns", [["curved", "Curved"], ["ram", "Ram"], ["straight", "Straight"], ["small", "Small"], ["spiral", "Spiral"], ["swept", "Swept Back"], ["broken", "Broken"], ["crown", "Crown of Horns"]]],
  dragonborn: ["Crest", [["horns", "Horns"], ["longhorns", "Long Horns"], ["spines", "Spines"], ["frill", "Frill"], ["plates", "Plates"], ["barbels", "Barbels"]]],
  goliath: ["Markings", [["linear", "Linear"], ["spiral", "Spiral"], ["dotted", "Dotted"], ["jagged", "Jagged"], ["bands", "Bands"], ["none", "None"]]],
  halforc: ["Tusks", [["small", "Small"], ["large", "Large"], ["curved", "Curved"], ["chipped", "Chipped"]]],
  elf: ["Ears", [["long", "Long"], ["swept", "Swept Back"], ["short", "Short"], ["drooping", "Drooping"]]],
};

const LOOK_RACE_DEFAULTS = {
  human: { outfitStyle: "tunic", hairStyle: "short", facial: "none" },
  dwarf: { outfitStyle: "leathers", hairStyle: "braid", facial: "longbeard", brows: "thick", outfitMain: "#6d5a44" },
  elf: { outfitStyle: "doublet", hairStyle: "long", facial: "none", brows: "thin", outfitMain: "#4d7f71", racial: "long" },
  halfling: { outfitStyle: "vest", hairStyle: "curly", facial: "none", boots: "bare", outfitMain: "#8f7046" },
  gnome: { outfitStyle: "vest", hairStyle: "spiky", facial: "none", outfitMain: "#526da1" },
  halfelf: { outfitStyle: "doublet", hairStyle: "swept", facial: "none", outfitMain: "#5f6f7a" },
  halforc: { outfitStyle: "vest", hairStyle: "topknot", facial: "none", brows: "thick", racial: "small", outfitMain: "#7a5d3d" },
  tiefling: { outfitStyle: "coat", hairStyle: "long", facial: "none", racial: "curved", eyes: "#e2b13c", outfitMain: "#553a76" },
  dragonborn: { outfitStyle: "tunic", hairStyle: "bald", facial: "none", racial: "horns", eyes: "#e8b13c", outfitMain: "#6b3d3a" },
  goliath: { outfitStyle: "rags", hairStyle: "bald", facial: "none", racial: "linear", boots: "sandals", cloak: "none", outfitMain: "#5a5f52" },
};

// Things worn or marked on one side stay on that side whichever way the figure turns. "left"
// and "right" are the figure's own. Gives where to draw it: -1 or 1 across the body from the
// front or back; in profile, 1 if that side faces us and 0 if it's hidden.
function lookSide(side, facing) {
  if (facing === "left" || facing === "right") return side === facing ? 1 : 0;
  return (side === "right") === (facing === "up") ? 1 : -1;
}

const SIDED_MARKS = ["scar", "eyescar", "nosescar", "claw", "mole"];
const SIDED_ACCESSORIES = ["earring", "nosering", "eyepatch"];
const SIDED_HAIR = ["swept", "part", "sidecut", "braid"];

// Headwear that covers the hair: where its lower edge sits, in head heights from the middle.
const HAT_LINES = { bandana: -0.44, cap: -0.38, feathercap: -0.44, widehat: -0.46, pointedhat: -0.46, tricorn: -0.55, helm: -0.05, hornedhelm: -0.05, greathelm: 0.7, hood: 0 };

// Hair under a hat stays under it.
function clipHairToHat(look, h) {
  const line = HAT_LINES[look.headwear];
  if (line === undefined) return;
  ctx.beginPath();
  if (look.headwear === "hood") ctx.ellipse(0, h.headY, h.rx + 1.2, h.ry + 1.2, 0, 0, TAU);
  else ctx.rect(-80, h.headY + h.ry * line, 160, 160);
  ctx.clip();
}

// How light a skin tone is, 0 to 1, so marks can be drawn to show up on it.
function skinLightness(color) {
  const value = parseInt(String(color).slice(1, 7), 16);
  return Number.isNaN(value) ? 0.6 : (((value >> 16) & 255) * 0.3 + ((value >> 8) & 255) * 0.59 + (value & 255) * 0.11) / 255;
}

// Fills in anything an older saved hero doesn't have yet.
function normalizeLook(look = {}, raceId = "human") {
  const race = RACES[raceId] || RACES.human;
  const racial = RACIAL_OPTIONS[raceId];
  const merged = {
    skin: race.skin,
    hair: race.hair,
    eyes: "#2a2018",
    cape: "#8f2f2c",
    outfitStyle: "tunic",
    outfitMain: "#6f8d6a",
    outfitTrim: "#d8c395",
    pants: "#3b363c",
    boots: "boots",
    gloves: "none",
    hairStyle: "short",
    facial: "none",
    brows: "normal",
    marks: "none",
    accessory: "none",
    headwear: "none",
    cloak: "long",
    height: "average",
    build: "average",
    headShape: "oval",
    markSide: "left",
    accessorySide: "left",
    hairSide: "left",
    capeSide: "right",
    hand: "right",
    racial: racial ? racial[1][0][0] : "",
    ...LOOK_RACE_DEFAULTS[raceId],
    ...look,
  };
  if (PERSON_PLANS[raceId]?.noHair) {
    merged.hairStyle = "bald";
    merged.facial = "none";
  }
  return merged;
}

const LOOK_COLORS = {
  outfit: ["#6f8d6a", "#4d7f71", "#526da1", "#553a76", "#7a3f3f", "#8f7046", "#5a5f52", "#2f3a4a", "#a0603c", "#d6c7a1", "#34302c", "#8a2f4f", "#3f6b4a", "#2e5f7a", "#6c4a8f", "#9c3b2e", "#b08a3e", "#4a4f6e", "#7d8a5a", "#c9b38a", "#5e3b2a", "#1f2a30", "#a35a7a", "#e3dccb"],
  trim: ["#d8c395", "#e0b457", "#b0b6bd", "#7fa9c9", "#c9574a", "#5e8a58", "#efe6d0", "#c98f4a", "#8f6bc0", "#3c3c44", "#d98aa0", "#6fc3b2", "#a8743c", "#f2d06b"],
  pants: ["#3b363c", "#4a3b2e", "#2f3a4a", "#55503f", "#2a2628", "#5c4a3a", "#3e4a3a", "#6b5e4a", "#41354d", "#7a6a55"],
  hair: ["#1f1a18", "#3a2a24", "#5b3928", "#7a4d30", "#b5543d", "#c9a35b", "#e8dfbd", "#8a8a8a", "#efefef", "#4b6a8f", "#2b2230", "#6a3a2a", "#94603c", "#d07a3a", "#e3c07a", "#5a2a3a", "#7a3f8a", "#2f6a5a", "#c45a7a", "#a8b0b8"],
  eyes: ["#2a2018", "#3f6d9c", "#3f7d4f", "#7a5a2a", "#6a6a72", "#8a3fa0", "#5a3a20", "#6fa8c8", "#8fb05a", "#b08a3a", "#c0453a", "#e2b13c"],
  skin: ["#f6d7c3", "#f1c9a5", "#eac0a0", "#e0ac85", "#d9b08c", "#d4a07a", "#c68a5c", "#b07650", "#9a6440", "#7f4f33", "#6a3f28", "#53301f"],
};

// Extra tones offered only to the races that can have them.
const RACE_SKIN_TONES = {
  tiefling: ["#b8434a", "#8f3442", "#c76a5a", "#7a4f8f", "#5a3f6e", "#9a5a8a", "#4a5a8f", "#d08a7a"],
  goliath: ["#8f8f8a", "#a7a59c", "#6f7470", "#b9b1a1", "#7d8590", "#9a9184"],
  halforc: ["#8fa36b", "#7a8f5a", "#9aa57e", "#6d7f55", "#a0a88a", "#7f8a6a"],
  gnome: ["#e8c0a0", "#c99a7a"],
  elf: ["#efe0d0", "#c9b8d8", "#8a7a9a", "#5a4a6a"],
};

function skinSwatchesFor(raceId, subraceId) {
  const race = RACES[raceId] || RACES.human;
  const list = [];
  const add = (color) => {
    if (color && !list.includes(color.toLowerCase())) list.push(color.toLowerCase());
  };
  add(RACES[raceId]?.subraces?.[subraceId]?.skin);
  add(race.skin);
  if (raceId === "dragonborn") Object.values(DRACONIC_ANCESTRIES).forEach((entry) => add(entry.color));
  else LOOK_COLORS.skin.forEach(add);
  (RACE_SKIN_TONES[raceId] || []).forEach(add);
  return list;
}

const BEARD_STYLES = ["shortbeard", "beard", "wildbeard", "longbeard", "braided", "beaded", "forked"];

function randomLookFor(raceId, subraceId) {
  const race = RACES[raceId];
  const sub = race.subraces?.[subraceId];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const option = (key) => pick(LOOK_OPTIONS[key])[0];
  const defaults = LOOK_RACE_DEFAULTS[raceId] || {};
  const racial = RACIAL_OPTIONS[raceId];
  const mustBeard = raceId === "dwarf" && Math.random() < 0.7;
  const tones = RACE_SKIN_TONES[raceId];
  const skin = tones && raceId !== "elf" && raceId !== "gnome" && Math.random() < 0.5 ? pick(tones) : sub?.skin || race.skin;
  const look = normalizeLook({
    skin,
    hair: PERSON_PLANS[raceId].noHair ? race.hair : pick(LOOK_COLORS.hair),
    eyes: defaults.eyes && Math.random() < 0.6 ? defaults.eyes : pick(LOOK_COLORS.eyes),
    cape: pick(LOOK_COLORS.outfit),
    outfitStyle: option("outfitStyle"),
    outfitMain: pick(LOOK_COLORS.outfit),
    outfitTrim: pick(LOOK_COLORS.trim),
    pants: pick(LOOK_COLORS.pants),
    boots: raceId === "halfling" ? "bare" : option("boots"),
    gloves: option("gloves"),
    hairStyle: option("hairStyle"),
    facial: mustBeard ? pick(BEARD_STYLES) : raceId === "elf" || Math.random() < 0.55 ? "none" : option("facial"),
    brows: option("brows"),
    marks: Math.random() < 0.6 ? "none" : option("marks"),
    accessory: Math.random() < 0.7 ? "none" : option("accessory"),
    headwear: Math.random() < 0.55 ? "none" : option("headwear"),
    cloak: option("cloak"),
    height: option("height"),
    build: option("build"),
    headShape: option("headShape"),
    markSide: pick(["left", "right"]),
    accessorySide: pick(["left", "right"]),
    hairSide: pick(["left", "right"]),
    capeSide: pick(["left", "right"]),
    hand: Math.random() < 0.15 ? "left" : "right",
    racial: racial ? pick(racial[1])[0] : "",
  }, raceId);
  return look;
}

// ----------------------------------------------------------------- Weapons

function drawPersonShield(sx, sy, held = null) {
  if (held?.art) {
    drawGearShield(held.art, sx, sy);
    return;
  }
  ctx.fillStyle = "#3d2a1a";
  ctx.beginPath();
  ctx.moveTo(sx - 7, sy - 7);
  ctx.lineTo(sx + 7, sy - 7);
  ctx.lineTo(sx + 7, sy + 2);
  ctx.quadraticCurveTo(sx + 6, sy + 8, sx, sy + 11);
  ctx.quadraticCurveTo(sx - 6, sy + 8, sx - 7, sy + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8c5a2e";
  ctx.beginPath();
  ctx.moveTo(sx - 5.4, sy - 5.6);
  ctx.lineTo(sx + 5.4, sy - 5.6);
  ctx.lineTo(sx + 5.4, sy + 1.6);
  ctx.quadraticCurveTo(sx + 4.6, sy + 6.6, sx, sy + 9);
  ctx.quadraticCurveTo(sx - 4.6, sy + 6.6, sx - 5.4, sy + 1.6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c79a4e";
  ctx.fillRect(sx - 1, sy - 5.6, 2, 13.6);
  ctx.fillRect(sx - 5.4, sy - 1.6, 10.8, 2);
}

function drawPersonWeapon(hx, hy, angle, kind) {
  if (!kind || kind === "none") return;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle);
  if (kind.shape) {
    drawGearWeapon(kind);
    ctx.restore();
    return;
  }
  if (kind === "staff") {
    strokeLine(0, 8, 0, -28, "#6b4a2a", 2.8);
    fillCircle(0, -29, 2.6, "#9fd4dd");
  } else if (kind === "axe") {
    strokeLine(0, 5, 0, -22, "#5a3b20", 2.6);
    ctx.fillStyle = "#c3c9cf";
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.quadraticCurveTo(10, -24, 10, -15);
    ctx.quadraticCurveTo(5, -16, 0, -13);
    ctx.closePath();
    ctx.fill();
  } else if (kind === "mace") {
    strokeLine(0, 5, 0, -16, "#5a3b20", 2.6);
    fillCircle(0, -18, 4.2, "#9aa3ab");
  } else {
    if (kind === "dagger") ctx.scale(0.8, 0.55);
    ctx.fillStyle = "#e4e9ee";
    ctx.beginPath();
    ctx.moveTo(-1.8, -3);
    ctx.lineTo(1.8, -3);
    ctx.lineTo(1.5, -19);
    ctx.lineTo(0, -23);
    ctx.lineTo(-1.5, -19);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#a9b2ba";
    ctx.fillRect(0, -19, 1.5, 16);
    ctx.fillStyle = "#c79a4e";
    ctx.fillRect(-4.6, -3.6, 9.2, 2.4);
    ctx.fillStyle = "#4b301c";
    ctx.fillRect(-1.2, -1.4, 2.4, 5);
    fillCircle(0, 4, 1.7, "#c79a4e");
  }
  ctx.restore();
}

// ----------------------------------------------------------------- Body parts

function drawPersonTail(plan, look, facing, profile, stride, now, still) {
  if (!plan.tail) return;
  const sway = still ? 0 : Math.sin(now / 460) * 1.6;
  const base = -plan.leg + 1;
  const dir = profile ? -1 : 1;
  ctx.lineCap = "round";
  if (plan.tail === "thick") {
    const color = shade(look.skin, -0.14);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(dir * 2, base - 3);
    ctx.quadraticCurveTo(dir * (13 + sway), base + 2, dir * (19 + sway), -2);
    ctx.quadraticCurveTo(dir * (10 + sway), -1, dir * 1, base + 4);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = shade(look.skin, -0.12);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(dir * 2, base);
    ctx.quadraticCurveTo(dir * (12 + sway), base + 7, dir * (11 + sway * 1.5), base - 4);
    ctx.stroke();
    const tx = dir * (11 + sway * 1.5);
    const ty = base - 4;
    fillPolygon(shade(look.skin, -0.2), tx, ty - 3.4, tx + 2.6, ty + 0.6, tx, ty + 1.6, tx - 2.6, ty + 0.6);
  }
}

function bootColor(look) {
  if (look.gear?.feet) return look.gear.feet.c1;
  return { shoes: "#4a3020", furboots: "#5a3f2a", wraps: "#cbbf9f", cuffed: "#2b211a" }[look.boots] || "#1f1714";
}

function drawPersonFoot(plan, look, fx, fy, profile, outward) {
  const w = plan.foot;
  const kind = look.gear?.feet ? "boots" : look.boots;
  const boot = kind === "bare" || kind === "sandals" ? look.skin : bootColor(look);
  const fw = plan.bigFeet ? w * 1.25 : w;
  const left = profile ? fx - fw * 0.36 : fx - fw / 2 + outward;
  if (plan.bigFeet && kind === "bare") {
    // Broad, hairy halfling feet.
    fillEllipse(left + fw / 2, fy - 1.5, fw / 2 + 0.4, 2.4, look.skin);
    ctx.fillStyle = shade(look.hair, -0.05);
    ctx.fillRect(left + fw * 0.24, fy - 3.8, fw * 0.5, 1.2);
    return;
  }
  ctx.fillStyle = boot;
  if (kind === "shoes") {
    ctx.fillRect(left, fy - 2.6, fw, 2.6);
    ctx.fillStyle = "#c79a4e";
    ctx.fillRect(left + fw * 0.4, fy - 2.6, fw * 0.22, 0.9);
  } else {
    ctx.fillRect(left, fy - 3.4, fw, 3.4);
  }
  if (kind === "sandals") {
    ctx.fillStyle = "#5b3f28";
    ctx.fillRect(left, fy - 2.6, fw, 1);
    ctx.fillRect(left, fy - 0.8, fw, 0.8);
  } else if (kind === "wraps") {
    ctx.fillStyle = "rgba(90,70,40,0.45)";
    ctx.fillRect(left, fy - 2.4, fw, 0.6);
    ctx.fillRect(left, fy - 1.1, fw, 0.6);
  } else if (kind === "furboots") {
    fillEllipse(left + fw / 2, fy - 3.4, fw / 2 + 0.6, 1.3, "#d8c8a8");
  }
  if (look.gear?.feet) drawGearBoot(look.gear.feet, left, fy, fw, profile, outward);
  if (plan.claws) {
    ctx.fillStyle = "#e7dfc6";
    for (let i = 0; i < 3; i += 1) ctx.fillRect(left + fw * 0.08 + i * fw * 0.33, fy - 1.1, 1.4, 1.2);
  }
}

function drawPersonLegs(plan, look, profile, stride, metal) {
  const swing = stride * plan.leg * 0.26;
  const top = -plan.leg + 1;
  const pants = typeof metal === "string" ? metal : metal ? "#7c8791" : look.pants;
  const far = shade(pants, -0.16);
  const kind = look.boots;
  ctx.lineCap = "butt";
  const along = (x1, x2, footY, at) => [x1 + (x2 - x1) * at, top + (footY - 2 - top) * at];
  const leg = (x1, x2, footY, color) => {
    strokeLine(x1, top, x2, footY - 2, color, plan.legW);
    if (kind === "tall" || kind === "cuffed" || kind === "furboots" || metal) {
      const [midX, midY] = along(x1, x2, footY, kind === "furboots" ? 0.55 : 0.45);
      strokeLine(midX, midY, x2, footY - 2, metal ? "#aab3bb" : bootColor(look), plan.legW + 0.4);
      if (!metal && kind === "cuffed") strokeLine(midX, midY, midX + (x2 - midX) * 0.22, midY + (footY - 2 - midY) * 0.22, shade(bootColor(look), 0.3), plan.legW + 1.2);
      if (!metal && kind === "furboots") fillEllipse(midX, midY, plan.legW / 2 + 1.2, 1.6, "#d8c8a8");
    } else if (kind === "bare" || kind === "sandals") {
      const [midX, midY] = along(x1, x2, footY, 0.7);
      strokeLine(midX, midY, x2, footY - 2, look.skin, plan.legW - 0.4);
    } else if (kind === "wraps") {
      const [midX, midY] = along(x1, x2, footY, 0.62);
      strokeLine(midX, midY, x2, footY - 2, "#cbbf9f", plan.legW + 0.2);
      for (const at of [0.72, 0.84]) {
        const [bx, by] = along(x1, x2, footY, at);
        strokeLine(bx - plan.legW / 2, by, bx + plan.legW / 2, by + 0.8, "rgba(90,70,40,0.5)", 0.6);
      }
    }
  };
  if (profile) {
    leg(0, -swing, 0, far);
    drawPersonFoot(plan, look, -swing, -Math.max(0, -stride) * 1.2, true, 0);
    leg(0, swing, 0, pants);
    drawPersonFoot(plan, look, swing, -Math.max(0, stride) * 1.2, true, 0);
  } else {
    const gap = Math.max(plan.legW * 0.62, plan.waist * 0.46);
    const liftA = Math.max(0, stride) * 2.6;
    const liftB = Math.max(0, -stride) * 2.6;
    leg(-gap, -gap, -liftA, pants);
    leg(gap, gap, -liftB, shade(pants, -0.06));
    drawPersonFoot(plan, look, -gap, -liftA, false, -0.8);
    drawPersonFoot(plan, look, gap, -liftB, false, 0.8);
  }
}

// Knees bent: each leg is a thigh and a shin, folded so the foot stays where it's put.
function drawCrouchedLegs(plan, look, profile, stride, metal, k) {
  const swing = stride * plan.leg * 0.3;
  const hipY = -plan.leg + 1 + plan.leg * 0.46 * k;
  const pants = typeof metal === "string" ? metal : metal ? "#7c8791" : look.pants;
  const booted = metal || ["tall", "cuffed", "furboots"].includes(look.boots);
  const bare = look.boots === "bare" || look.boots === "sandals";
  const limb = plan.leg * 0.54;
  const leg = (hipX, footX, footY, bend, color) => {
    const dx = footX - hipX;
    const dy = footY - 2 - hipY;
    const d = Math.min(limb * 1.98, Math.hypot(dx, dy) || 1);
    const out = Math.sqrt(Math.max(0, limb * limb - (d / 2) ** 2));
    const kneeX = (hipX + footX) / 2 + (dy / d) * out * bend;
    const kneeY = (hipY + footY - 2) / 2 - (dx / d) * out * bend;
    ctx.lineCap = "round";
    strokeLine(kneeX, kneeY, footX, footY - 2, booted ? (metal ? "#aab3bb" : bootColor(look)) : bare ? look.skin : shade(color, -0.06), plan.legW + (booted ? 0.4 : -0.2));
    strokeLine(hipX, hipY, kneeX, kneeY, color, plan.legW + 0.3);
    ctx.lineCap = "butt";
  };
  if (profile) {
    const hip = -plan.leg * 0.2 * k;
    const lift = (s) => -Math.max(0, s) * 1.4;
    leg(hip, -swing - 3 * k, lift(-stride), 1, shade(pants, -0.16));
    drawPersonFoot(plan, look, -swing - 3 * k, lift(-stride), true, 0);
    leg(hip + 1, swing + 3.4 * k, lift(stride), 1, pants);
    drawPersonFoot(plan, look, swing + 3.4 * k, lift(stride), true, 0);
  } else {
    const gap = Math.max(plan.legW * 0.62, plan.waist * 0.46);
    const wide = gap + 2.6 * k;
    const liftA = Math.max(0, stride) * 2;
    const liftB = Math.max(0, -stride) * 2;
    leg(-gap, -wide, -liftA, 0.62, pants);
    leg(gap, wide, -liftB, -0.62, shade(pants, -0.06));
    drawPersonFoot(plan, look, -wide, -liftA, false, -0.8);
    drawPersonFoot(plan, look, wide, -liftB, false, 0.8);
  }
}

function torsoPath(g) {
  const { sh, wa, top, bottom, slope, barrel } = g;
  ctx.beginPath();
  ctx.moveTo(-sh * 0.4, top - 0.5);
  ctx.quadraticCurveTo(-sh * 0.8, top + 1 + slope * 0.4, -sh, top + 4 + slope);
  ctx.quadraticCurveTo(-sh - barrel, (top + bottom) / 2, -wa, bottom);
  ctx.lineTo(wa, bottom);
  ctx.quadraticCurveTo(sh + barrel, (top + bottom) / 2, sh, top + 4 + slope);
  ctx.quadraticCurveTo(sh * 0.8, top + 1 + slope * 0.4, sh * 0.4, top - 0.5);
  ctx.closePath();
}

function hemPath(g, reach, flare) {
  ctx.beginPath();
  ctx.moveTo(-g.wa, g.bottom - 1);
  ctx.lineTo(g.wa, g.bottom - 1);
  ctx.lineTo(g.wa * flare, reach);
  ctx.quadraticCurveTo(0, reach + 1.5, -g.wa * flare, reach);
  ctx.closePath();
}

// Long clothes hang over the legs, so they are drawn straight after them.
function drawPersonSkirt(plan, look, g, facing, stride) {
  const style = look.outfitStyle;
  const main = look.outfitMain;
  const dark = shade(main, -0.14);
  if (style === "robe") {
    ctx.fillStyle = dark;
    hemPath(g, -1.5, 1.34);
    ctx.fill();
    if (facing === "down") {
      ctx.fillStyle = look.outfitTrim;
      ctx.fillRect(-1, g.bottom, 2, -1.5 - g.bottom);
    }
  } else if (style === "dress") {
    ctx.fillStyle = main;
    hemPath(g, -3 - Math.abs(stride), 1.62);
    ctx.fill();
    ctx.fillStyle = "rgba(10,10,20,0.14)";
    for (const at of [-0.5, 0.05, 0.6]) ctx.fillRect(g.wa * at * 1.4 - 0.7, g.bottom + 1, 1.4, -g.bottom - 5);
    ctx.fillStyle = look.outfitTrim;
    ctx.fillRect(-g.wa * 1.6, -4.5 - Math.abs(stride), g.wa * 3.2, 1.5);
  } else if (style === "coat") {
    const reach = -plan.leg * 0.3;
    ctx.fillStyle = dark;
    hemPath(g, reach, 1.24);
    ctx.fill();
    if (facing === "down") {
      ctx.fillStyle = look.pants;
      fillPolygon(look.pants, -1, g.bottom, 1, g.bottom, 2.5, reach + 1, -2.5, reach + 1);
    }
  } else if (style === "tunic") {
    ctx.fillStyle = dark;
    hemPath(g, -plan.leg * 0.62, 1.1);
    ctx.fill();
  } else if (style === "gown") {
    ctx.fillStyle = main;
    hemPath(g, -0.8, 1.9);
    ctx.fill();
    ctx.fillStyle = "rgba(10,10,20,0.16)";
    for (const at of [-0.9, -0.3, 0.3, 0.9]) ctx.fillRect(g.wa * at * 1.5 - 0.6, g.bottom + 1, 1.2, -g.bottom - 3);
    ctx.fillStyle = look.outfitTrim;
    ctx.fillRect(-g.wa * 1.9, -2.4, g.wa * 3.8, 1.6);
  } else if (style === "wrap") {
    ctx.fillStyle = dark;
    hemPath(g, -2, 1.28);
    ctx.fill();
    if (facing === "down") fillPolygon(shade(main, 0.08), -g.wa, g.bottom - 1, g.wa * 0.2, g.bottom - 1, -g.wa * 0.2, -2, -g.wa * 1.28, -2);
  } else if (style === "tabard" || style === "gambeson") {
    ctx.fillStyle = dark;
    hemPath(g, -plan.leg * (style === "tabard" ? 0.55 : 0.66), 1.12);
    ctx.fill();
    if (style === "tabard" && facing !== "right" && facing !== "left") {
      ctx.fillStyle = look.outfitTrim;
      ctx.fillRect(-g.wa * 0.42, g.bottom - 1, g.wa * 0.84, -plan.leg * 0.32 - g.bottom);
    }
    if (style === "gambeson") strokeLine(-g.wa * 1.1, g.bottom - 1 + (-plan.leg * 0.66 - g.bottom) * 0.5, g.wa * 1.1, g.bottom - 1 + (-plan.leg * 0.66 - g.bottom) * 0.5, "rgba(10,10,20,0.2)", 0.7);
  } else if (style === "jerkin") {
    const reach = -plan.leg * 0.72;
    ctx.fillStyle = dark;
    hemPath(g, reach, 1.18);
    ctx.fill();
    if (facing === "down") fillPolygon(look.pants, -0.8, g.bottom, 0.8, g.bottom, 1.6, reach, -1.6, reach);
  } else if (style === "apron") {
    ctx.fillStyle = dark;
    hemPath(g, -plan.leg * 0.72, 1.06);
    ctx.fill();
    if (facing === "down") {
      ctx.fillStyle = shade(look.outfitTrim, 0.1);
      ctx.beginPath();
      ctx.moveTo(-g.wa * 0.8, g.bottom - 2);
      ctx.lineTo(g.wa * 0.8, g.bottom - 2);
      ctx.lineTo(g.wa * 0.9, -plan.leg * 0.34);
      ctx.lineTo(-g.wa * 0.9, -plan.leg * 0.34);
      ctx.closePath();
      ctx.fill();
    }
  } else if (style === "furs") {
    const reach = -plan.leg * 0.56;
    const w = g.wa * 1.2;
    fillPolygon(dark, -g.wa, g.bottom - 1, g.wa, g.bottom - 1, w, reach + 1, -w, reach + 1);
    for (let i = 0; i <= 5; i += 1) fillCircle(-w + (i * w * 2) / 5, reach + 1, 1.7, shade(look.outfitTrim, -0.05));
  } else if (style === "rags") {
    const reach = -plan.leg * 0.5;
    const w = g.wa * 1.14;
    fillPolygon(dark, -g.wa, g.bottom - 1, g.wa, g.bottom - 1, w, reach, w * 0.6, reach - 3, w * 0.25, reach + 1, -w * 0.15, reach - 3, -w * 0.55, reach + 1, -w, reach - 2);
  }
}

function drawPersonOutfit(plan, look, g, facing, profile, fine, beltColor) {
  const style = look.outfitStyle;
  const main = look.outfitMain;
  const trim = look.outfitTrim;
  const { top, bottom, sh } = g;
  const front = facing === "down";
  const overShirt = style === "vest" || style === "waistcoat" || style === "jerkin";
  ctx.fillStyle = overShirt ? shade(trim, 0.08) : main;
  torsoPath(g);
  ctx.fill();
  // The side turned from the light.
  ctx.save();
  torsoPath(g);
  ctx.clip();
  ctx.fillStyle = "rgba(10,14,20,0.2)";
  ctx.fillRect(profile ? -sh - 3 : sh * 0.3, top - 1, sh * 2, bottom - top + 2);
  if (style === "vest") {
    ctx.fillStyle = main;
    if (front) {
      ctx.fillRect(-sh - 3, top + 2, sh + 1.6, bottom - top);
      ctx.fillRect(1.4, top + 2, sh + 2, bottom - top);
      ctx.fillStyle = "rgba(10,14,20,0.18)";
      ctx.fillRect(1.4, top + 2, sh + 2, bottom - top);
    } else {
      ctx.fillRect(-sh - 3, top, sh * 2 + 6, bottom - top);
    }
  } else if (style === "waistcoat" || style === "jerkin") {
    ctx.fillStyle = main;
    const from = style === "waistcoat" ? top + 3.5 : top + 2;
    if (front) {
      const gap = style === "waistcoat" ? 1.2 : 0.2;
      ctx.fillRect(-sh - 3, from, sh + 3 - gap, bottom - from);
      ctx.fillRect(gap, from, sh + 3, bottom - from);
      ctx.fillStyle = "rgba(10,14,20,0.18)";
      ctx.fillRect(gap, from, sh + 3, bottom - from);
      if (style === "waistcoat") fillPolygon(trim, -gap, from, -sh * 0.5, from, -gap, from + 5);
    } else {
      ctx.fillRect(-sh - 3, from, sh * 2 + 6, bottom - from);
    }
  } else if (style === "gambeson") {
    ctx.strokeStyle = "rgba(10,14,20,0.24)";
    ctx.lineWidth = 0.6;
    for (let row = top + 4; row < bottom; row += 2.8) {
      ctx.beginPath();
      ctx.moveTo(-sh - 3, row);
      ctx.lineTo(sh + 3, row);
      ctx.stroke();
    }
    if (front) for (let col = -sh; col <= sh; col += 3) strokeLine(col, top + 3, col, bottom, "rgba(10,14,20,0.14)", 0.5);
  } else if (style === "tabard" && !profile) {
    ctx.fillStyle = trim;
    ctx.fillRect(-sh * 0.42, top + 1, sh * 0.84, bottom - top);
  } else if (style === "apron" && front) {
    ctx.fillStyle = shade(trim, 0.1);
    ctx.fillRect(-sh * 0.5, top + (bottom - top) * 0.3, sh, bottom - top);
  }
  ctx.restore();
  if (fine && front) {
    if (style === "tunic") {
      ctx.strokeStyle = colorWithAlpha(trim, 0.8);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-sh * 0.5, top + 2);
      ctx.lineTo(0, top + 7);
      ctx.lineTo(sh * 0.5, top + 2);
      ctx.stroke();
    } else if (style === "doublet") {
      ctx.fillStyle = trim;
      for (let i = 0; i < 4; i += 1) fillCircle(0, top + 5 + i * ((bottom - top - 7) / 3), 0.8, trim);
      fillEllipse(-sh, top + 5, 2.6, 2.4, trim);
      fillEllipse(sh, top + 5, 2.6, 2.4, shade(trim, -0.12));
    } else if (style === "coat") {
      ctx.fillStyle = trim;
      ctx.fillRect(-sh * 0.42, top + 1, 1.3, bottom - top - 1);
      ctx.fillRect(sh * 0.42 - 1.3, top + 1, 1.3, bottom - top - 1);
      fillPolygon(shade(main, 0.14), -sh * 0.55, top + 1, 0, top + 7, -sh * 0.2, top + 9);
      fillPolygon(shade(main, 0.06), sh * 0.55, top + 1, 0, top + 7, sh * 0.2, top + 9);
    } else if (style === "leathers") {
      strokeLine(-sh * 0.8, top + 4, sh * 0.7, bottom - 3, shade(main, -0.32), 1.6);
      ctx.fillStyle = trim;
      for (const [ax, ay] of [[-0.5, 0.22], [0.5, 0.22], [-0.5, 0.56], [0.5, 0.56]]) fillCircle(sh * ax, top + (bottom - top) * ay, 0.7, trim);
    } else if (style === "robe") {
      ctx.fillStyle = trim;
      ctx.fillRect(-1, top + 1, 2, bottom - top);
    } else if (style === "dress") {
      fillPolygon(trim, -sh * 0.5, top + 1.5, 0, top + 6.5, sh * 0.5, top + 1.5, sh * 0.36, top + 1.5, 0, top + 4.5, -sh * 0.36, top + 1.5);
    } else if (style === "tabard") {
      fillPolygon(main, -sh * 0.22, top + (bottom - top) * 0.3, sh * 0.22, top + (bottom - top) * 0.3, sh * 0.22, top + (bottom - top) * 0.55, 0, top + (bottom - top) * 0.68, -sh * 0.22, top + (bottom - top) * 0.55);
    } else if (style === "waistcoat") {
      for (let i = 0; i < 3; i += 1) fillCircle(-2.2, top + 7 + i * ((bottom - top - 10) / 3), 0.7, "#e0b457");
      strokeLine(sh * 0.3, top + (bottom - top) * 0.4, sh * 0.62, top + (bottom - top) * 0.46, "#e0b457", 0.5);
    } else if (style === "jerkin") {
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      for (let y = top + 4; y < bottom - 4; y += 2.6) {
        ctx.moveTo(-1.4, y);
        ctx.lineTo(1.4, y + 1.3);
        ctx.moveTo(1.4, y);
        ctx.lineTo(-1.4, y + 1.3);
      }
      ctx.stroke();
    } else if (style === "furs") {
      for (const ax of [-1, -0.55, 0, 0.55, 1]) fillCircle(sh * ax, top + 2.5 + Math.abs(ax) * 2, 2.2, shade(trim, -0.05));
      strokeLine(-sh * 0.6, top + 6, sh * 0.6, bottom - 4, "#5b3f28", 1.2);
    } else if (style === "apron") {
      strokeLine(-sh * 0.5, top + (bottom - top) * 0.3, -sh * 0.6, top + 1, shade(trim, -0.1), 0.8);
      strokeLine(sh * 0.5, top + (bottom - top) * 0.3, sh * 0.6, top + 1, shade(trim, -0.1), 0.8);
      ctx.fillStyle = "rgba(10,14,20,0.2)";
      ctx.fillRect(-sh * 0.24, top + (bottom - top) * 0.62, sh * 0.48, 2.4);
    } else if (style === "wrap") {
      strokeLine(-sh * 0.62, top + 1, sh * 0.24, bottom - 4, trim, 1.4);
      strokeLine(sh * 0.62, top + 1, -sh * 0.1, top + (bottom - top) * 0.5, shade(trim, -0.12), 1.4);
    } else if (style === "gown") {
      fillPolygon(trim, -sh * 0.6, top + 1.5, 0, top + 7, sh * 0.6, top + 1.5, sh * 0.42, top + 1.5, 0, top + 5, -sh * 0.42, top + 1.5);
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      for (let y = top + 8; y < bottom - 4; y += 2.2) {
        ctx.moveTo(-1.2, y);
        ctx.lineTo(1.2, y + 1.1);
      }
      ctx.stroke();
    } else if (style === "rags") {
      ctx.fillStyle = shade(main, 0.18);
      ctx.fillRect(-sh * 0.5, top + (bottom - top) * 0.5, 3.4, 3);
      ctx.fillStyle = shade(main, -0.22);
      ctx.fillRect(sh * 0.2, top + (bottom - top) * 0.24, 2.6, 3);
    }
  }
  // Belt
  const beltY = bottom - Math.min(5, (bottom - top) * 0.2);
  const beltW = (g.wa + (sh - g.wa) * 0.2) + (g.barrel || 0) * 0.5;
  if (style === "rags" || style === "furs") {
    strokeLine(-beltW, beltY + 1, beltW, beltY + 1, style === "furs" ? "#5b3f28" : "#8a7a55", 1.4);
  } else if (style === "wrap") {
    ctx.fillStyle = beltColor || trim;
    ctx.fillRect(-beltW, beltY - 1.5, beltW * 2, 4.4);
    if (front) fillPolygon(beltColor || shade(trim, -0.12), beltW * 0.2, beltY + 2, beltW * 0.6, beltY + 2, beltW * 0.7, beltY + 8, beltW * 0.36, beltY + 7);
  } else if (style === "gown") {
    ctx.fillStyle = beltColor || trim;
    ctx.fillRect(-beltW, beltY + 0.4, beltW * 2, 1.6);
  } else {
    const soft = style === "robe" || style === "dress";
    ctx.fillStyle = beltColor || (soft ? trim : "#4b301c");
    ctx.fillRect(-beltW, beltY, beltW * 2, style === "robe" ? 2.4 : 3);
    if (front && style !== "robe") fillCircle(0, beltY + 1.5, 1.6, "#e0b457");
  }
}

function drawPersonArmor(plan, look, g, facing, profile) {
  const type = look.armorType;
  if (!type) return;
  if (look.gear?.armor) {
    drawGearArmor(plan, look, g, facing, profile);
    return;
  }
  const { top, bottom, sh } = g;
  ctx.save();
  torsoPath(g);
  ctx.clip();
  if (type === "light") {
    ctx.fillStyle = "#6a4a2c";
    ctx.fillRect(-sh - 3, top + 2, sh * 2 + 6, (bottom - top) * 0.72);
    ctx.strokeStyle = "rgba(240,220,170,0.4)";
    ctx.lineWidth = 0.7;
    ctx.strokeRect(-sh * 0.62, top + 4, sh * 1.24, (bottom - top) * 0.56);
  } else if (type === "medium") {
    ctx.fillStyle = "#6f7c88";
    ctx.fillRect(-sh - 3, top + 1, sh * 2 + 6, bottom - top);
    ctx.strokeStyle = "rgba(30,40,50,0.4)";
    ctx.lineWidth = 0.7;
    for (let row = top + 4; row < bottom; row += 2.6) {
      ctx.beginPath();
      ctx.moveTo(-sh - 3, row);
      ctx.lineTo(sh + 3, row);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = "#9aa4ad";
    ctx.fillRect(-sh - 3, top + 1, sh * 2 + 6, bottom - top);
    ctx.fillStyle = "#c2cad1";
    ctx.fillRect(-sh * 0.5, top + 3, sh * 0.8, (bottom - top) * 0.6);
    ctx.fillStyle = "rgba(30,40,50,0.3)";
    if (facing === "down") ctx.fillRect(-0.4, top + 2, 0.8, bottom - top);
    ctx.fillRect(-sh - 3, top + (bottom - top) * 0.72, sh * 2 + 6, 1);
  }
  ctx.restore();
  if (type !== "light") {
    const shoulder = type === "heavy" ? "#c2cad1" : "#a9b2ba";
    const rx = sh * 0.46 + (type === "heavy" ? 1.2 : 0);
    if (profile) {
      fillEllipse(0.5, top + 5 + g.slope, rx + 0.6, rx * 0.8, shoulder);
    } else {
      fillEllipse(-sh, top + 5 + g.slope, rx, rx * 0.76, shoulder);
      fillEllipse(sh, top + 5 + g.slope, rx, rx * 0.76, shade(shoulder, -0.16));
    }
  }
}

function drawPersonArm(plan, look, startX, startY, handX, handY, sleeve, glove) {
  ctx.lineCap = "round";
  strokeLine(startX, startY, handX, handY, sleeve, plan.armW);
  const bareForearm = look.outfitStyle === "rags" || look.outfitStyle === "vest" || look.outfitStyle === "furs" ? 0.5 : look.outfitStyle === "apron" ? 0.62 : 0;
  if (bareForearm) {
    strokeLine(startX + (handX - startX) * bareForearm, startY + (handY - startY) * bareForearm, handX, handY, look.skin, plan.armW - 0.6);
  }
  if (plan.stone) {
    // Stone-like growths across the forearm.
    fillEllipse(startX + (handX - startX) * 0.7, startY + (handY - startY) * 0.7, plan.armW * 0.34, plan.armW * 0.5, shade(look.skin, -0.22));
    if (look.racial !== "none") {
      strokeLine(startX + (handX - startX) * 0.3 - 1.2, startY + (handY - startY) * 0.3, startX + (handX - startX) * 0.3 + 1.2, startY + (handY - startY) * 0.42, "rgba(38,50,74,0.75)", 0.9);
    }
  }
  if (plan.scales) {
    fillCircle(startX + (handX - startX) * 0.4, startY + (handY - startY) * 0.4, 0.8, shade(look.skin, -0.3));
    fillCircle(startX + (handX - startX) * 0.7, startY + (handY - startY) * 0.72, 0.8, shade(look.skin, -0.3));
  }
  if (look.gloves === "bracers" && !glove) {
    const bx = startX + (handX - startX) * 0.72;
    const by = startY + (handY - startY) * 0.72;
    strokeLine(bx, by, startX + (handX - startX) * 0.92, startY + (handY - startY) * 0.92, "#5a3b22", plan.armW + 0.8);
    strokeLine(bx, by, startX + (handX - startX) * 0.92, startY + (handY - startY) * 0.92, "rgba(224,180,87,0.5)", 0.6);
  }
  if (look.gear?.hands) drawGearCuff(look.gear.hands, plan, startX, startY, handX, handY);
  fillCircle(handX, handY, plan.hand, look.gear?.hands?.bare ? look.skin : glove || look.skin);
  if (look.gear?.ring) fillCircle(handX + plan.hand * 0.3, handY + plan.hand * 0.5, 0.75, look.gear.ring.c1);
  if (look.gloves === "fingerless" && glove) fillEllipse(handX, handY + plan.hand * 0.55, plan.hand * 0.8, plan.hand * 0.5, look.skin);
  if (look.gloves === "cloth" && glove) strokeLine(handX - plan.hand, handY - 0.4, handX + plan.hand, handY + 0.4, "rgba(90,70,40,0.45)", 0.5);
  if (plan.claws && (!glove || look.gloves === "fingerless" || look.gloves === "bracers")) {
    ctx.fillStyle = "#e7dfc6";
    ctx.fillRect(handX - plan.hand + 0.4, handY + plan.hand - 0.6, 1, 1.8);
    ctx.fillRect(handX - 0.5, handY + plan.hand - 0.4, 1, 2);
    ctx.fillRect(handX + plan.hand - 1.4, handY + plan.hand - 0.6, 1, 1.8);
  }
}

// ----------------------------------------------------------------- Heads

function hairCap(cx, cy, rx, ry, hairline, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  headArc(cx, cy, rx + 0.6, ry + 0.6, Math.PI, TAU);
  ctx.quadraticCurveTo(cx + rx * 0.5, cy - ry * hairline, cx, cy - ry * hairline);
  ctx.quadraticCurveTo(cx - rx * 0.5, cy - ry * hairline, cx - rx - 0.6, cy);
  ctx.closePath();
  ctx.fill();
}

function drawBraidSegments(x, y, length, width, color) {
  const step = Math.max(2.2, width * 0.7);
  for (let at = 0; at < length; at += step) {
    fillEllipse(x, y + at, width / 2, step * 0.62, at % (step * 2) < step ? color : shade(color, -0.14));
  }
}

// Long hair styles: how far out and how far down they fall behind the shoulders.
function longHairShape(style, ry, shoulderDrop) {
  return {
    long: [1.06, shoulderDrop + ry],
    mane: [1.34, ry * 1.8],
    shoulder: [1.04, ry * 1.4],
    wavy: [1.16, shoulderDrop + ry * 0.6],
    bob: [1.12, ry * 1.02],
    locs: [1.1, shoulderDrop + ry * 0.9],
  }[style];
}

function drawHairBack(look, h, facing, profile, stride, shoulderDrop) {
  const color = look.hair;
  const style = look.hairStyle;
  const { headY, rx, ry } = h;
  const shape = longHairShape(style, ry, shoulderDrop);
  if (shape) {
    const [wide, len] = shape;
    if (profile) {
      fillEllipse(-rx * 0.6, headY + len * 0.34, rx * 0.86 * wide, len * 0.66, color);
      if (style === "locs") for (let i = 0; i < 3; i += 1) strokeLine(-rx * (0.2 + i * 0.4), headY, -rx * (0.5 + i * 0.4), headY + len, shade(color, -0.12), 1.3);
    } else {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-rx * wide, headY - 1);
      ctx.quadraticCurveTo(-rx * wide - 1.4, headY + len * 0.7, -rx * wide * 0.8, headY + len);
      ctx.lineTo(rx * wide * 0.8, headY + len);
      ctx.quadraticCurveTo(rx * wide + 1.4, headY + len * 0.7, rx * wide, headY - 1);
      ctx.closePath();
      ctx.fill();
      if (style === "wavy") for (const side of [-1, 1]) for (let i = 0; i < 3; i += 1) fillCircle(side * rx * wide * 0.96, headY + len * (0.25 + i * 0.25), 1.8, color);
    }
  } else if (style === "afro") {
    fillCircle(profile ? -rx * 0.3 : 0, headY - ry * 0.25, rx * 1.5, color);
  } else if (style === "ponytail" || style === "highpony") {
    const sway = -Math.abs(stride) * 2;
    const from = style === "highpony" ? headY - ry * 0.8 : headY - 2;
    if (profile) {
      strokeLine(-rx, from, -rx - 4 + sway, headY + ry + (style === "highpony" ? 2 : 4), color, 3.4);
    } else if (facing === "up") {
      strokeLine(0, from, 0, headY + ry + 8, color, 3.8);
    } else {
      strokeLine(rx * 0.6, from + 1, rx + 2.5, headY + ry + 4, color, 3);
    }
  } else if (style === "pigtails") {
    for (const side of profile ? [-1] : [-1, 1]) {
      strokeLine(side * rx * 0.9, headY - ry * 0.3, side * (rx + 3.4), headY + ry * 0.4, color, 3.2);
      strokeLine(side * (rx + 3.4), headY + ry * 0.4, side * (rx + 2.6), headY + ry + 3, color, 2.6);
    }
  } else if (style === "bun" && facing !== "down" && !profile) {
    fillCircle(0, headY - ry * 0.4, 4.2, color);
  }
}

function drawHairFront(look, h, facing, profile, detailFine) {
  const color = look.hair;
  const style = look.hairStyle;
  const { cx, headY, rx, ry } = h;
  const back = facing === "up";
  if (style === "mohawk" && look.headwear in HAT_LINES) return;
  // Which way it falls.
  const fall = lookSide(look.hairSide || "left", facing);
  if (style === "bald") return;
  if (back) {
    if (style === "topknot") {
      fillCircle(0, headY - ry - 1.5, 3, color);
      return;
    }
    if (style === "mohawk") {
      ctx.fillStyle = color;
      ctx.fillRect(-1.8, headY - ry - 3, 3.6, ry * 1.7);
      return;
    }
    if (style === "afro") {
      fillCircle(0, headY - ry * 0.25, rx * 1.5, color);
      return;
    }
    const thin = style === "buzz" || style === "receding" || style === "sidecut";
    fillHeadShape(0, headY - 0.5, rx + 0.6, ry + 0.6, thin ? colorWithAlpha(color, 0.72) : color);
    const backLength = { long: [0.94, 2.4], mane: [1.2, 2.4], shoulder: [0.94, 1.7], wavy: [1.02, 2.2], bob: [1.04, 1.25], locs: [1, 2.3] }[style];
    if (backLength) {
      const wide = rx * backLength[0];
      const len = ry * backLength[1];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-wide, headY);
      ctx.lineTo(wide, headY);
      ctx.quadraticCurveTo(wide + 1, headY + len * 0.62, wide * 0.7, headY + len);
      ctx.quadraticCurveTo(0, headY + len * 1.12, -wide * 0.7, headY + len);
      ctx.quadraticCurveTo(-wide - 1, headY + len * 0.62, -wide, headY);
      ctx.closePath();
      ctx.fill();
      if (style === "locs") for (let i = -2; i <= 2; i += 1) strokeLine(i * rx * 0.34, headY - ry * 0.6, i * rx * 0.3, headY + len, shade(color, -0.14), 1.1);
    }
    if (style === "cornrows") for (let i = -2; i <= 2; i += 1) strokeLine(i * rx * 0.36, headY - ry, i * rx * 0.3, headY + ry * 0.7, shade(color, 0.2), 0.6);
    if (style === "crownbraid") for (let t = 0; t <= 10; t += 1) {
      const angle = Math.PI * (t / 10);
      fillEllipse(Math.cos(angle) * (rx + 0.2), headY + 0.5 - Math.sin(angle) * ry * 0.2, 1.7, 1.5, t % 2 ? color : shade(color, -0.14));
    }
    if (style === "spacebuns") for (const side of [-1, 1]) fillCircle(side * rx * 0.6, headY - ry * 0.9, 3.2, shade(color, -0.08));
    if (style === "pigtails") for (const side of [-1, 1]) strokeLine(side * rx * 0.9, headY - ry * 0.3, side * (rx + 3), headY + ry + 3, color, 3);
    if (style === "highpony") {
      fillCircle(0, headY - ry * 0.8, 2.6, shade(color, -0.08));
      strokeLine(0, headY - ry * 0.8, 0, headY + ry + 6, color, 3.6);
    }
    if (style === "ponytail") strokeLine(0, headY + 1, 0, headY + ry + 9, color, 3.8);
    if (style === "braid") {
      // From the nape, then forward over the shoulder.
      for (let i = 0; i < 6; i += 1) fillEllipse(fall * rx * 0.17 * i, headY + ry * 0.6 + i * 1.5, 2.1, 1.7, i % 2 ? shade(color, -0.14) : color);
    }
    if (style === "sidecut") {
      ctx.save();
      ctx.beginPath();
      ctx.rect(fall > 0 ? -rx * 0.2 : -rx - 4, headY - ry - 6, rx * 1.2 + 4, ry * 3);
      ctx.clip();
      fillHeadShape(0, headY - 0.5, rx + 0.8, ry + 0.8, color);
      ctx.restore();
    }
    if (style === "twinbraids") {
      drawBraidSegments(-rx * 0.55, headY + ry - 2, 12, 3.4, color);
      drawBraidSegments(rx * 0.55, headY + ry - 2, 12, 3.4, color);
    }
    if (style === "bun") fillCircle(0, headY - ry * 0.3, 4.4, shade(color, -0.1));
    if (style === "curly") for (const [ax, ay] of [[-0.7, -0.5], [0.7, -0.5], [0, -1], [-0.8, 0.3], [0.8, 0.3]]) fillCircle(rx * ax, headY + ry * ay, 2.8, color);
    return;
  }
  if (profile) {
    ctx.fillStyle = color;
    if (style === "mohawk") {
      fillPolygon(color, -rx, headY - ry * 0.4, -rx * 0.6, headY - ry - 3, rx * 0.5, headY - ry - 4, rx * 0.5, headY - ry + 1);
      return;
    }
    if (style === "topknot") {
      hairCap(0, headY, rx, ry, 0.84, shade(color, 0.04));
      fillCircle(-1, headY - ry - 2, 2.8, color);
      return;
    }
    const shaved = style === "sidecut" && !fall;
    if (style === "buzz" || style === "receding" || shaved) {
      ctx.fillStyle = colorWithAlpha(color, shaved ? 0.5 : style === "buzz" ? 0.78 : 0.9);
      ctx.beginPath();
      headArc(-0.8, headY - 0.5, rx + 0.5, ry + 0.5, Math.PI * 0.7, Math.PI * (style === "receding" ? 1.4 : 1.7));
      ctx.lineTo(-rx * 0.3, headY);
      ctx.closePath();
      ctx.fill();
      if (shaved) fillPolygon(color, -rx * 0.9, headY - ry * 0.66, -rx * 0.3, headY - ry - 1.4, rx * 0.6, headY - ry - 1.2, rx * 0.9, headY - ry * 0.6, 0, headY - ry * 0.76);
      return;
    }
    if (style === "afro") {
      fillCircle(-rx * 0.3, headY - ry * 0.25, rx * 1.4, color);
      return;
    }
    ctx.beginPath();
    headArc(-0.8, headY - 0.5, rx + 0.6, ry + 0.6, Math.PI * 0.62, Math.PI * 1.82);
    ctx.quadraticCurveTo(rx * 0.1, headY - ry * 0.4, -rx * 0.34, headY + ry * 0.1);
    ctx.lineTo(-rx * 0.8, headY + ry * 0.5);
    ctx.closePath();
    ctx.fill();
    if (style === "pompadour") fillEllipse(rx * 0.3, headY - ry * 0.76, rx * 0.86, ry * 0.46, color);
    if (style === "fringe" || style === "shaggy") fillPolygon(color, rx * 0.1, headY - ry, rx + 0.8, headY - ry * 0.6, rx * 0.8, headY - ry * 0.2, rx * 0.3, headY - ry * 0.3);
    if (style === "bob") fillEllipse(-rx * 0.3, headY + ry * 0.3, rx * 0.66, ry * 0.72, color);
    if (style === "shoulder" || style === "wavy") ctx.fillRect(-rx * 0.9, headY, rx * 0.9, ry + 3);
    if (style === "spacebuns") fillCircle(-rx * 0.2, headY - ry - 1, 3.2, color);
    if (style === "highpony") fillCircle(-rx * 0.4, headY - ry * 0.86, 2.6, shade(color, -0.08));
    if (style === "cornrows") for (let i = 0; i < 3; i += 1) strokeLine(rx * 0.3 - i * rx * 0.45, headY - ry * 0.9, -rx * 0.5 - i * rx * 0.3, headY + ry * 0.2, shade(color, 0.2), 0.6);
    if (style === "crownbraid") for (let t = 0; t < 8; t += 1) fillEllipse(-rx + t * rx * 0.28, headY - ry * 0.74 - Math.sin((t / 7) * Math.PI) * 1.4, 1.6, 1.4, t % 2 ? color : shade(color, -0.14));
    if (style === "sidecut") {
      fillPolygon(color, -rx, headY - ry * 0.6, rx * 0.6, headY - ry - 1.6, rx * 0.9, headY - ry * 0.5);
      fillEllipse(-rx * 0.52, headY + ry * 0.06, rx * 0.44, ry * 0.52, color);
    }
    if (style === "spiky") for (let i = 0; i < 3; i += 1) fillPolygon(color, -rx * 0.7 + i * rx * 0.6, headY - ry + 1, -rx * 0.4 + i * rx * 0.6, headY - ry - 4, -rx * 0.1 + i * rx * 0.6, headY - ry + 1);
    if (style === "bun") fillCircle(-rx * 0.5, headY - ry - 1, 3.8, color);
    if (style === "twinbraids") drawBraidSegments(-rx * 0.8, headY + 2, 13, 3.6, color);
    // One braid lies over one shoulder; from the other side only its root shows.
    if (style === "braid") {
      if (fall) drawBraidSegments(-rx * 0.3, headY + ry * 0.4, 14, 3.8, color);
      else fillEllipse(-rx * 0.8, headY + ry * 0.5, 2.2, 2.6, color);
    }
    if (style === "curly") for (const [ax, ay] of [[-0.8, -0.6], [-0.2, -1], [0.4, -0.9], [-0.9, 0.1]]) fillCircle(rx * ax, headY + ry * ay, 2.6, color);
    return;
  }
  if (fall < 0 && SIDED_HAIR.includes(style)) ctx.scale(-1, 1);
  switch (style) {
    case "close":
      hairCap(0, headY, rx, ry, 0.72, shade(color, 0.08));
      break;
    case "crop":
      hairCap(0, headY, rx, ry, 0.56, color);
      break;
    case "short":
      hairCap(0, headY, rx, ry, 0.5, color);
      fillEllipse(-rx * 0.92, headY - 0.5, 1.8, 3, color);
      fillEllipse(rx * 0.92, headY - 0.5, 1.8, 3, color);
      break;
    case "spiky":
      hairCap(0, headY, rx, ry, 0.5, color);
      for (let i = -2; i <= 2; i += 1) {
        const at = i * rx * 0.36;
        fillPolygon(color, at - 2.4, headY - ry * 0.78, at + i * 0.8, headY - ry - 4.8 + Math.abs(i), at + 2.4, headY - ry * 0.78);
      }
      break;
    case "swept":
      hairCap(0, headY, rx, ry, 0.56, color);
      fillPolygon(color, -rx - 0.6, headY - 0.5, -rx * 0.2, headY - ry * 0.9, rx + 1, headY - ry * 0.56, rx * 0.2, headY - ry * 0.4);
      break;
    case "part":
      hairCap(0, headY, rx, ry, 0.42, color);
      strokeLine(-rx * 0.1, headY - ry, -rx * 0.1, headY - ry * 0.42, shade(color, 0.22), 0.9);
      fillPolygon(color, -rx - 0.6, headY - 1, -rx * 0.74, headY - ry * 0.7, -rx * 0.46, headY - ry * 0.5, -rx * 0.8, headY + ry * 0.24);
      fillPolygon(color, rx + 0.6, headY - 1, rx * 0.74, headY - ry * 0.7, rx * 0.46, headY - ry * 0.5, rx * 0.8, headY + ry * 0.24);
      break;
    case "curly":
      hairCap(0, headY, rx, ry, 0.5, color);
      for (const [ax, ay] of [[-0.9, -0.2], [-0.72, -0.72], [-0.3, -1], [0.2, -1.02], [0.68, -0.76], [0.92, -0.2]]) fillCircle(rx * ax, headY + ry * ay, 2.6, color);
      break;
    case "long":
    case "mane":
      hairCap(0, headY, rx, ry, 0.56, color);
      ctx.fillStyle = color;
      ctx.fillRect(-rx - 0.8, headY - 2, 2.6, ry + 5);
      ctx.fillRect(rx - 1.8, headY - 2, 2.6, ry + 5);
      if (style === "mane") for (const [ax, ay] of [[-1.14, -0.4], [1.14, -0.4], [-0.6, -1.04], [0.6, -1.04]]) fillCircle(rx * ax, headY + ry * ay, 3.2, color);
      break;
    case "buzz":
      hairCap(0, headY, rx, ry, 0.66, colorWithAlpha(color, 0.72));
      break;
    case "receding":
      hairCap(0, headY, rx, ry, 0.94, colorWithAlpha(color, 0.55));
      fillEllipse(-rx * 0.88, headY - ry * 0.3, 1.9, ry * 0.42, color);
      fillEllipse(rx * 0.88, headY - ry * 0.3, 1.9, ry * 0.42, color);
      break;
    case "pompadour":
      hairCap(0, headY, rx, ry, 0.6, color);
      fillEllipse(0, headY - ry * 0.78, rx * 0.92, ry * 0.5, color);
      fillEllipse(-rx * 0.2, headY - ry * 1.02, rx * 0.42, 1.1, shade(color, 0.2));
      break;
    case "fringe":
      hairCap(0, headY, rx, ry, 0.5, color);
      ctx.fillStyle = color;
      ctx.fillRect(-rx * 0.86, headY - ry * 0.7, rx * 1.72, ry * 0.34);
      for (let i = 0; i < 5; i += 1) fillPolygon(color, -rx * 0.86 + i * rx * 0.344, headY - ry * 0.37, -rx * 0.86 + (i + 1) * rx * 0.344, headY - ry * 0.37, -rx * 0.86 + (i + 0.5) * rx * 0.344, headY - ry * 0.22);
      break;
    case "shaggy":
      hairCap(0, headY, rx, ry, 0.42, color);
      fillPolygon(color, -rx - 0.6, headY - ry * 0.5, -rx * 0.5, headY - ry * 0.2, -rx * 0.2, headY - ry * 0.46, rx * 0.2, headY - ry * 0.16, rx * 0.5, headY - ry * 0.44, rx + 0.6, headY - ry * 0.2, rx + 0.6, headY - ry * 0.7, -rx - 0.6, headY - ry * 0.8);
      fillPolygon(color, -rx - 0.8, headY - 2, -rx - 2.4, headY + ry * 0.5, -rx + 0.6, headY + ry * 0.2);
      fillPolygon(color, rx + 0.8, headY - 2, rx + 2.4, headY + ry * 0.5, rx - 0.6, headY + ry * 0.2);
      break;
    case "sidecut":
      hairCap(0, headY, rx, ry, 0.74, colorWithAlpha(color, 0.5));
      fillPolygon(color, -rx * 0.3, headY - ry - 1.2, rx * 0.5, headY - ry - 0.8, rx + 1.2, headY - ry * 0.5, rx + 1.4, headY + ry * 0.3, rx * 0.6, headY - ry * 0.3, -rx * 0.1, headY - ry * 0.56, -rx * 0.5, headY - ry * 0.74);
      break;
    case "afro":
      hairCap(0, headY, rx, ry, 0.46, color);
      for (const [ax, ay] of [[-1.2, -0.2], [-1, -0.8], [-0.5, -1.18], [0, -1.28], [0.5, -1.18], [1, -0.8], [1.2, -0.2]]) fillCircle(rx * ax, headY + ry * ay, 3, color);
      break;
    case "cornrows":
      hairCap(0, headY, rx, ry, 0.56, color);
      for (let i = -2; i <= 2; i += 1) strokeLine(i * rx * 0.3, headY - ry * 0.6, i * rx * 0.36, headY - ry - 0.2, shade(color, 0.22), 0.6);
      break;
    case "bob":
      hairCap(0, headY, rx, ry, 0.42, color);
      fillEllipse(-rx * 0.9, headY + ry * 0.16, 2.4, ry * 0.86, color);
      fillEllipse(rx * 0.9, headY + ry * 0.16, 2.4, ry * 0.86, color);
      break;
    case "shoulder":
    case "wavy":
      hairCap(0, headY, rx, ry, 0.54, color);
      ctx.fillStyle = color;
      ctx.fillRect(-rx - 0.8, headY - 2, 2.6, ry + 2);
      ctx.fillRect(rx - 1.8, headY - 2, 2.6, ry + 2);
      if (style === "wavy") for (const side of [-1, 1]) for (let i = 0; i < 3; i += 1) fillCircle(side * (rx + 0.2), headY + i * ry * 0.4, 1.5, color);
      break;
    case "locs":
      hairCap(0, headY, rx, ry, 0.54, color);
      for (const side of [-1, 1]) for (const off of [0.78, 0.98, 1.12]) strokeLine(side * rx * off, headY - ry * 0.4, side * rx * (off + 0.06), headY + ry + 4, off === 0.98 ? shade(color, -0.12) : color, 1.7);
      break;
    case "ponytail":
      hairCap(0, headY, rx, ry, 0.56, color);
      break;
    case "highpony":
      hairCap(0, headY, rx, ry, 0.6, color);
      fillCircle(0, headY - ry - 0.6, 2.4, shade(color, -0.08));
      break;
    case "pigtails":
      hairCap(0, headY, rx, ry, 0.5, color);
      fillCircle(-rx - 0.4, headY - ry * 0.25, 1.3, look.outfitTrim);
      fillCircle(rx + 0.4, headY - ry * 0.25, 1.3, look.outfitTrim);
      break;
    case "crownbraid":
      hairCap(0, headY, rx, ry, 0.52, color);
      for (let t = 0; t <= 10; t += 1) {
        const angle = Math.PI + Math.PI * (t / 10);
        fillEllipse(Math.cos(angle) * (rx + 0.2), headY - ry * 0.3 + Math.sin(angle) * ry * 0.72, 1.7, 1.5, t % 2 ? color : shade(color, -0.14));
      }
      break;
    case "spacebuns":
      hairCap(0, headY, rx, ry, 0.52, color);
      fillCircle(-rx * 0.62, headY - ry - 0.4, 3.2, color);
      fillCircle(rx * 0.62, headY - ry - 0.4, 3.2, shade(color, -0.06));
      break;
    case "braid":
      hairCap(0, headY, rx, ry, 0.52, color);
      drawBraidSegments(rx * 0.86, headY + 1, 14, 3.8, color);
      break;
    case "twinbraids":
      hairCap(0, headY, rx, ry, 0.48, color);
      drawBraidSegments(-rx * 0.86, headY + 1, 14, 3.6, color);
      drawBraidSegments(rx * 0.86, headY + 1, 14, 3.6, color);
      break;
    case "bun":
      hairCap(0, headY, rx, ry, 0.52, color);
      fillCircle(0, headY - ry - 1.6, 3.8, color);
      break;
    case "topknot":
      hairCap(0, headY, rx * 0.5, ry, 0.74, color);
      fillCircle(0, headY - ry - 2, 3, color);
      ctx.fillStyle = color;
      ctx.fillRect(-1.2, headY - ry - 0.6, 2.4, 1.8);
      break;
    case "mohawk":
      fillPolygon(color, -2, headY - ry * 0.56, -2.6, headY - ry - 3, 0, headY - ry - 6, 2.6, headY - ry - 3, 2, headY - ry * 0.56);
      break;
    default:
      hairCap(0, headY, rx, ry, 0.5, color);
  }
}

function drawFacialHair(look, plan, h, profile) {
  const style = look.facial;
  if (!style || style === "none") return;
  const color = look.hair;
  const f = plan.beard || 1;
  const fx = profile ? rxShift(h) : 0;
  const { headY, rx, ry } = h;
  const chin = headY + ry * (plan.jaw > 1 ? 1.06 : 1);
  const mouth = headY + ry * 0.5;
  const wide = rx * (profile ? 0.72 : 1) * Math.min(1.08, plan.jaw);
  if (style === "stubble") {
    ctx.fillStyle = colorWithAlpha(color, 0.3);
    ctx.beginPath();
    ctx.ellipse(fx, headY + ry * 0.54, wide * 0.86, ry * 0.5, 0, 0, Math.PI);
    ctx.fill();
    return;
  }
  const mustache = () => {
    ctx.fillStyle = color;
    ctx.fillRect(fx - wide * 0.5, mouth - 1.4, wide, 1.8);
  };
  if (style === "mustache") return mustache();
  if (style === "pencil") {
    ctx.fillStyle = color;
    ctx.fillRect(fx - wide * 0.42, mouth - 1.1, wide * 0.84, 0.8);
    return;
  }
  if (style === "walrus") {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(fx - wide * 0.66, mouth + 1.4);
    ctx.quadraticCurveTo(fx - wide * 0.6, mouth - 2.6, fx, mouth - 2);
    ctx.quadraticCurveTo(fx + wide * 0.6, mouth - 2.6, fx + wide * 0.66, mouth + 1.4);
    ctx.quadraticCurveTo(fx, mouth + 0.6, fx - wide * 0.66, mouth + 1.4);
    ctx.fill();
    return;
  }
  if (style === "drooping") {
    mustache();
    ctx.fillStyle = color;
    ctx.fillRect(fx - wide * 0.5, mouth - 1, 1.3, chin - mouth + 0.6);
    ctx.fillRect(fx + wide * 0.5 - 1.3, mouth - 1, 1.3, chin - mouth + 0.6);
    return;
  }
  if (style === "soulpatch") {
    fillPolygon(color, fx - 1.2, mouth + 2, fx + 1.2, mouth + 2, fx, mouth + 4.2);
    return;
  }
  if (style === "vandyke") {
    mustache();
    fillPolygon(color, fx - 2.4, mouth + 1.8, fx + 2.4, mouth + 1.8, fx, chin + 5 * f);
    return;
  }
  if (style === "sideburns" || style === "chinstrap") {
    ctx.fillStyle = color;
    // In profile only the near cheek shows, just ahead of the ear.
    const sides = profile ? [-rx * 0.2] : [fx - wide - 0.2, fx + wide - 1.8];
    for (const at of sides) ctx.fillRect(at, headY - 2, 2, mouth - headY + 2);
    if (style === "chinstrap") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (profile) {
        ctx.moveTo(-rx * 0.2 + 1, mouth);
        ctx.quadraticCurveTo(rx * 0.3, chin + 2, rx * 0.8, chin - 0.6);
      } else {
        ctx.moveTo(fx - wide + 0.8, mouth);
        ctx.quadraticCurveTo(fx, chin + 2.4, fx + wide - 0.8, mouth);
      }
      ctx.stroke();
    }
    return;
  }
  if (style === "handlebar") {
    mustache();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(fx - wide * 0.5, mouth - 0.6);
    ctx.quadraticCurveTo(fx - wide * 0.92, mouth, fx - wide * 0.92, mouth - 3);
    ctx.moveTo(fx + wide * 0.5, mouth - 0.6);
    ctx.quadraticCurveTo(fx + wide * 0.92, mouth, fx + wide * 0.92, mouth - 3);
    ctx.stroke();
    return;
  }
  if (style === "goatee") {
    fillPolygon(color, fx - 2.8, mouth + 1.6, fx + 2.8, mouth + 1.6, fx, chin + 4 * f);
    return;
  }
  if (style === "muttonchops") {
    fillPolygon(color, fx - wide, headY, fx - wide * 0.5, mouth, fx - wide * 0.72, chin - 0.5, fx - wide * 0.98, mouth);
    fillPolygon(color, fx + wide, headY, fx + wide * 0.5, mouth, fx + wide * 0.72, chin - 0.5, fx + wide * 0.98, mouth);
    return;
  }
  // Full beards start along the jaw and differ in how they end.
  const drop = ({ shortbeard: 1.8, beard: 5, wildbeard: 8, longbeard: 13, braided: 12, beaded: 12, forked: 11 }[style] ?? 5) * f;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(fx - wide, headY + 1);
  ctx.quadraticCurveTo(fx - wide * 0.6, mouth - 1, fx, mouth - 1);
  ctx.quadraticCurveTo(fx + wide * 0.6, mouth - 1, fx + wide, headY + 1);
  if (style === "forked") {
    ctx.quadraticCurveTo(fx + wide * 0.96, chin + drop * 0.5, fx + wide * 0.4, chin + drop);
    ctx.lineTo(fx, chin + drop * 0.42);
    ctx.lineTo(fx - wide * 0.4, chin + drop);
    ctx.quadraticCurveTo(fx - wide * 0.96, chin + drop * 0.5, fx - wide, headY + 1);
  } else if (style === "beard" || style === "shortbeard") {
    ctx.quadraticCurveTo(fx + wide, chin + drop, fx, chin + drop);
    ctx.quadraticCurveTo(fx - wide, chin + drop, fx - wide, headY + 1);
  } else if (style === "wildbeard") {
    const w = wide * 1.16;
    ctx.lineTo(fx + w, headY + 3);
    for (let i = 0; i <= 6; i += 1) {
      const at = 1 - i / 3;
      ctx.lineTo(fx + w * at * 0.9, chin + drop * (1 - Math.abs(at) * 0.4) + (i % 2 ? -2.4 : 0));
    }
    ctx.lineTo(fx - w, headY + 3);
  } else {
    ctx.quadraticCurveTo(fx + wide * 0.96, chin + drop * 0.42, fx + wide * 0.3, chin + drop);
    ctx.lineTo(fx, chin + drop + 1.5);
    ctx.lineTo(fx - wide * 0.3, chin + drop);
    ctx.quadraticCurveTo(fx - wide * 0.96, chin + drop * 0.42, fx - wide, headY + 1);
  }
  ctx.closePath();
  ctx.fill();
  // The mouth still shows through.
  ctx.strokeStyle = "rgba(60,30,24,0.65)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(fx - 2.2, mouth + 1);
  ctx.lineTo(fx + 2.2, mouth + 1);
  ctx.stroke();
  if (style === "shortbeard") {
    ctx.fillStyle = colorWithAlpha(shade(color, 0.2), 0.3);
    ctx.fillRect(fx - wide * 0.6, chin - 1, wide * 1.2, 1);
  } else if (style === "beaded") {
    for (const [at, bead] of [[-0.4, "#e0b457"], [0, "#7fd0e6"], [0.4, "#e0b457"]]) {
      fillCircle(fx + wide * at * 0.7, chin + drop * 0.55, 1.1, bead);
      fillCircle(fx + wide * at * 0.6, chin + drop * 0.8, 1, bead);
    }
  } else if (style === "braided") {
    ctx.fillStyle = shade(color, 0.12);
    for (const at of [-1.8, 1.8]) {
      for (let y = chin + 2; y < chin + drop; y += 3) ctx.fillRect(fx + at - 1, y, 2, 1);
    }
    ctx.fillStyle = "#c79a4e";
    ctx.fillRect(fx - 3, chin + drop - 1.8, 2.2, 1.6);
    ctx.fillRect(fx + 0.8, chin + drop - 1.8, 2.2, 1.6);
  } else if (style === "longbeard") {
    ctx.strokeStyle = colorWithAlpha(shade(color, 0.22), 0.7);
    ctx.lineWidth = 0.7;
    for (const at of [-0.4, 0, 0.4]) {
      ctx.beginPath();
      ctx.moveTo(fx + wide * at, chin);
      ctx.lineTo(fx + wide * at * 0.6, chin + drop * 0.76);
      ctx.stroke();
    }
  }
}

function rxShift(h) {
  return h.rx * 0.36;
}

// While someone's talking to you: how open their mouth is, whether they're blinking, and how pleased they are.
let portraitFace = null;

function drawFace(plan, look, h, facing, profile, fine) {
  const alive = portraitFace;
  const { headY, rx, ry } = h;
  const eyeY = headY - ry * 0.1;
  const spread = rx * 0.46;
  const faceX = profile ? rx * 0.38 : 0;
  const eyeXs = profile ? [faceX + rx * 0.12] : [-spread, spread];
  const markAt = lookSide(look.markSide || "left", facing);
  const wornAt = lookSide(look.accessorySide || "left", facing);

  if (!plan.snout) {
    // Nose
    const nose = plan.nose || 1;
    if (profile) {
      fillPolygon(shade(look.skin, -0.04), rx * 0.86, headY - ry * 0.14, rx + nose * 1.9, headY + ry * 0.2, rx * 0.8, headY + ry * 0.3);
    } else if (nose > 1.1) {
      fillEllipse(0, headY + ry * 0.2, nose * 1.5, nose * 1.3, shade(look.skin, -0.06));
      fillEllipse(-nose * 0.4, headY + ry * 0.12, nose * 0.5, nose * 0.4, shade(look.skin, 0.12));
    } else if (fine) {
      strokeLine(-0.4, headY + ry * 0.04, 0.6, headY + ry * 0.26, "rgba(90,60,40,0.45)", 1);
    }
    // Mouth
    ctx.strokeStyle = "rgba(80,40,32,0.72)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (profile) {
      ctx.moveTo(rx * 0.4, headY + ry * 0.54);
      ctx.lineTo(rx * 0.88, headY + ry * 0.5);
    } else {
      const curl = alive ? alive.smile * 0.07 : 0.12;
      ctx.moveTo(-2.4, headY + ry * (0.6 - curl / 2));
      ctx.quadraticCurveTo(0, headY + ry * (0.6 + curl), 2.4, headY + ry * (0.6 - curl / 2));
    }
    ctx.stroke();
    if (alive?.open > 0.12 && !profile) {
      fillEllipse(0, headY + ry * 0.6, 2, 0.4 + alive.open * 1.5, "#4a1c18");
      fillEllipse(0, headY + ry * 0.6 + alive.open * 0.8, 1.2, 0.3 + alive.open * 0.5, "#a8534a");
    }
    if (plan.cheeks && fine && !profile) {
      fillCircle(-rx * 0.6, headY + ry * 0.3, 1.8, "rgba(220,110,90,0.32)");
      fillCircle(rx * 0.6, headY + ry * 0.3, 1.8, "rgba(220,110,90,0.32)");
    }
  }

  // Eyes
  for (const ex of eyeXs) {
    if (alive?.blink) {
      strokeLine(ex - 1.8, eyeY + 0.3, ex + 1.8, eyeY + 0.3, shade(look.skin, -0.42), 0.8);
      continue;
    }
    if (plan.solidEyes) {
      fillEllipse(ex, eyeY, profile ? 1.5 : 1.9, 1.5, look.eyes);
      if (plan.snout) {
        ctx.fillStyle = "#16100a";
        ctx.fillRect(ex - 0.35, eyeY - 1.3, 0.7, 2.6);
      }
    } else if (fine) {
      fillEllipse(ex, eyeY, 1.8, 1.5, "#f3efe4");
      fillCircle(ex + (profile ? 0.6 : 0), eyeY, 1.1, look.eyes);
      fillCircle(ex + (profile ? 0.8 : 0.2), eyeY - 0.2, 0.45, "#0e0a08");
    } else {
      ctx.fillStyle = "#1d1410";
      ctx.fillRect(ex - 1.1, eyeY - 1.2, 2.2, 2.6);
    }
  }

  // Brows
  const browY = eyeY - 2.6 - (plan.snout ? 0.4 : 0) - (look.brows === "raised" ? 0.9 : 0);
  const heavy = plan.brow || 1;
  const browWidth = { normal: 1, thick: 1.7, thin: 0.6, scarred: 1, arched: 0.9, bushy: 2.2, stern: 1.3, raised: 1 }[look.brows] || 1;
  const browColor = plan.snout || look.hairStyle === "bald" && !look.hair ? shade(look.skin, -0.32) : plan.snout ? shade(look.skin, -0.3) : shade(look.hair, -0.05);
  for (const ex of eyeXs) {
    const halfLen = 2.1 + (heavy - 1) + (look.brows === "bushy" ? 0.4 : 0);
    const width = browWidth * Math.max(1, heavy * 0.8);
    const tilt = profile ? 0 : 1;
    if (look.brows === "arched") {
      ctx.strokeStyle = browColor;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(ex - halfLen, browY + 0.5);
      ctx.quadraticCurveTo(ex, browY - 1.4, ex + halfLen, browY + 0.5);
      ctx.stroke();
    } else if (look.brows === "stern") {
      // Angled down toward the nose.
      const inner = ex < 0 ? ex + halfLen : ex - halfLen;
      const outer = ex < 0 ? ex - halfLen : ex + halfLen;
      strokeLine(outer, browY - 0.6, inner, browY + 0.9 * tilt + (profile ? 0.6 : 0), browColor, width);
    } else {
      strokeLine(ex - halfLen, browY + (ex < 0 ? 0.3 : -0.2) * tilt, ex + halfLen, browY + (ex < 0 ? -0.2 : 0.3) * tilt, browColor, width);
      if (look.brows === "bushy") for (const at of [-0.6, 0, 0.6]) strokeLine(ex + halfLen * at, browY - 1, ex + halfLen * at + 0.6, browY + 0.2, browColor, 0.7);
    }
    if (look.brows === "scarred" && (profile ? markAt : ex * markAt > 0)) {
      ctx.fillStyle = look.skin;
      ctx.fillRect(ex - 0.5, browY - 1.2, 1, 2.4);
    }
  }
  if (heavy > 1.3 && !plan.snout) {
    // A ridge above the eyes.
    ctx.fillStyle = "rgba(60,36,24,0.16)";
    ctx.fillRect(faceX - rx * 0.76, browY - 0.6, rx * 1.52, 1.8);
  }

  // Marks: these are who somebody is, so they show at every zoom.
  {
    const mark = SIDED_MARKS.includes(look.marks) && look.marks !== "nosescar" && !markAt ? "none" : look.marks;
    const m = markAt || 1;
    const light = skinLightness(look.skin);
    const scarColor = light > 0.68 ? "rgba(178,92,82,0.85)" : "rgba(240,210,190,0.85)";
    if (mark === "scar") {
      strokeLine(profile ? rx * 0.26 : m * rx * 0.2, headY + ry * 0.08, profile ? rx * 0.68 : m * rx * 0.66, headY + ry * 0.54, scarColor, 0.9);
    } else if (mark === "eyescar") {
      const ex = profile ? eyeXs[0] : m * spread;
      strokeLine(ex - m * 0.8, browY - 2, ex + m * 1.1, eyeY + 3.6, scarColor, 0.9);
    } else if (mark === "freckles") {
      ctx.fillStyle = light < 0.42 ? shade(look.skin, -0.45) : "rgba(120,70,50,0.6)";
      for (const [ax, ay] of [[-0.56, 0.2], [-0.34, 0.28], [-0.48, 0.38], [0.34, 0.28], [0.56, 0.2], [0.48, 0.38]]) if (!profile || ax < 0) ctx.fillRect(rx * (profile ? ax + 1 : ax), headY + ry * ay, 0.8, 0.8);
    } else if (mark === "warpaint") {
      ctx.fillStyle = "rgba(170,40,36,0.7)";
      ctx.fillRect(faceX - rx * 0.86, eyeY - 1.6, rx * 1.72, 3.2);
    } else if (mark === "nosescar") {
      // Runs across the nose, higher on its own side.
      const from = profile ? rx * 0.58 : m * rx * 0.3;
      const to = profile ? rx * 1.1 : -m * rx * 0.3;
      strokeLine(from, headY + ry * (markAt ? -0.02 : 0.2), to, headY + ry * (markAt ? 0.2 : -0.02), scarColor, 0.9);
    } else if (mark === "claw") {
      for (let i = 0; i < 3; i += 1) strokeLine(profile ? faceX - rx * 0.7 + i * 1.6 : m * (rx * 0.7 - i * 1.6), headY - ry * 0.3, profile ? faceX - rx * 0.4 + i * 1.6 : m * (rx * 0.4 - i * 1.6), headY + ry * 0.5, "rgba(170,80,70,0.8)", 0.7);
    } else if (mark === "mole") {
      fillCircle(faceX + m * rx * 0.34, headY + ry * 0.42, 0.6, "rgba(50,28,20,0.85)");
    } else if (mark === "rosy") {
      for (const ex of eyeXs) fillCircle(ex + (profile ? 0 : ex < 0 ? -0.6 : 0.6), headY + ry * 0.32, 2, "rgba(220,100,90,0.34)");
    } else if (mark === "kohl") {
      for (const ex of eyeXs) {
        strokeLine(ex - 2, eyeY + 1.4, ex + 2.2, eyeY + 1.2, "rgba(20,14,12,0.85)", 0.7);
        strokeLine(ex + (ex < 0 && !profile ? -2 : 2), eyeY - 0.6, ex + (ex < 0 && !profile ? -3.2 : 3.2), eyeY - 1.4, "rgba(20,14,12,0.85)", 0.7);
      }
    } else if (mark === "runes") {
      const glow = "rgba(120,220,255,0.9)";
      strokeLine(faceX - 1, headY - ry * 0.66, faceX + 1, headY - ry * 0.46, glow, 0.7);
      strokeLine(faceX + 1, headY - ry * 0.66, faceX - 1, headY - ry * 0.46, glow, 0.7);
      for (const ex of eyeXs) {
        strokeLine(ex, eyeY + 2.2, ex, eyeY + 4.2, glow, 0.7);
        fillCircle(ex, eyeY + 4.8, 0.5, glow);
      }
    } else if (mark === "tattoo") {
      strokeLine(faceX - rx * 0.6, headY - ry * 0.56, faceX - rx * 0.76, headY + ry * 0.44, "rgba(40,70,110,0.75)", 0.9);
      strokeLine(faceX + rx * 0.6, headY - ry * 0.56, faceX + rx * 0.76, headY + ry * 0.44, "rgba(40,70,110,0.75)", 0.9);
      fillCircle(faceX, headY - ry * 0.52, 0.9, "rgba(40,70,110,0.75)");
    }
    if (plan.stone) {
      // The two sides of the face are marked differently, and each profile shows its own.
      const leftSide = facing === "left";
      if (look.racial === "linear") {
        if (leftSide) strokeLine(faceX - rx * 0.44, headY - ry * 0.46, faceX - rx * 0.58, headY + ry * 0.2, "rgba(38,50,74,0.75)", 0.9);
        else strokeLine(faceX - rx * 0.56, headY - ry * 0.4, faceX - rx * 0.3, headY + ry * 0.36, "rgba(38,50,74,0.75)", 0.9);
        if (!profile) strokeLine(faceX + rx * 0.44, headY - ry * 0.46, faceX + rx * 0.58, headY + ry * 0.2, "rgba(38,50,74,0.75)", 0.9);
      } else if (look.racial === "spiral" && !leftSide) {
        ctx.strokeStyle = "rgba(38,50,74,0.75)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(faceX - rx * 0.44, headY + ry * 0.2, 1.8, 0, Math.PI * 1.6);
        ctx.stroke();
      } else if (look.racial === "dotted") {
        for (const [ax, ay] of [[-0.6, -0.3], [-0.5, 0], [-0.4, 0.3], [0.5, -0.3], [0.6, 0]]) if (!profile || ax > 0 === leftSide) fillCircle(faceX + rx * (profile ? -Math.abs(ax) : ax), headY + ry * ay, 0.6, "rgba(38,50,74,0.8)");
      } else if (look.racial === "jagged" && !leftSide) {
        ctx.strokeStyle = "rgba(38,50,74,0.75)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(faceX - rx * 0.7, headY - ry * 0.3);
        ctx.lineTo(faceX - rx * 0.4, headY - ry * 0.05);
        ctx.lineTo(faceX - rx * 0.62, headY + ry * 0.12);
        ctx.lineTo(faceX - rx * 0.3, headY + ry * 0.42);
        ctx.stroke();
      } else if (look.racial === "bands") {
        ctx.fillStyle = "rgba(38,50,74,0.5)";
        ctx.fillRect(faceX - rx * 0.86, headY + ry * 0.12, rx * (profile ? 1.1 : 1.72), 1.2);
      }
      if (!profile || leftSide) fillEllipse(faceX + rx * (profile ? 0.2 : 0.5), headY - ry * 0.56, 1.8, 1.2, shade(look.skin, -0.22));
    }
    if (look.accessory === "spectacles") {
      ctx.strokeStyle = "#c79a4e";
      ctx.lineWidth = 0.6;
      for (const ex of eyeXs) {
        ctx.beginPath();
        ctx.arc(ex, eyeY, 2.3, 0, TAU);
        ctx.stroke();
      }
      if (profile) strokeLine(eyeXs[0] - 2.3, eyeY, -rx * 0.2, eyeY - 0.6, "#c79a4e", 0.6);
      else strokeLine(eyeXs[0] + 2.3, eyeY, eyeXs[1] - 2.3, eyeY, "#c79a4e", 0.6);
    }
    if (look.accessory === "nosering" && !plan.snout && wornAt) {
      ctx.strokeStyle = "#e0b457";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.arc(profile ? rx * 0.94 : wornAt * 0.9, headY + ry * 0.34, 0.9, 0, TAU);
      ctx.stroke();
    }
    if (look.accessory === "eyepatch") {
      const strap = "#17120e";
      if (!profile) {
        const ex = wornAt * spread;
        fillEllipse(ex, eyeY, 2.6, 2.4, strap);
        strokeLine(ex + wornAt * 2, eyeY - 1.4, wornAt * rx, eyeY - 2.4, strap, 0.9);
        strokeLine(ex - wornAt * 2.2, eyeY - 1.4, -wornAt * rx * 0.86, eyeY - ry * 0.5, strap, 0.9);
      } else {
        // The patch on its own side; from the other, only the strap running round.
        if (wornAt) fillEllipse(eyeXs[0], eyeY, 2.6, 2.4, strap);
        strokeLine(wornAt ? eyeXs[0] - 2 : rx * 0.84, wornAt ? eyeY - 1 : eyeY - ry * 0.5, -rx * 0.96, eyeY - (wornAt ? 2.4 : ry * 0.4), strap, 0.9);
      }
    }
  }
}

function drawEars(plan, look, h, profile, facing) {
  const { headY, rx } = h;
  // Under a hood or a great helm they don't show.
  if (look.headwear === "greathelm" || look.headwear === "hood") return;
  const ringAt = lookSide(look.accessorySide || "left", facing);
  const sides = profile ? [-0.2] : [-1, 1];
  if (plan.snout) return;
  for (const side of sides) {
    const at = profile ? -rx * 0.18 : side * rx;
    const dir = profile ? -1 : side;
    if (plan.ears && !plan.earsRound) {
      const elfEars = look.raceId === "elf";
      const sweep = elfEars ? { swept: 1.2, short: 0.5, drooping: -0.25 }[look.racial] ?? 0.6 : look.racial === "swept" ? 1.2 : 0.6;
      const length = plan.ears * (elfEars && look.racial === "short" ? 0.55 : 1);
      fillPolygon(look.skin, at, headY - 1.5, at + dir * length, headY - length * sweep, at, headY + 2.5);
      fillPolygon(shade(look.skin, -0.12), at, headY - 0.4, at + dir * length * 0.6, headY - length * sweep * 0.6, at, headY + 1.4);
    } else {
      const size = plan.ears || 1.6;
      fillEllipse(at + dir * size * 0.3, headY, size * 0.7, size * 0.95, look.skin);
      fillEllipse(at + dir * size * 0.26, headY, size * 0.38, size * 0.55, shade(look.skin, -0.12));
    }
    if (look.accessory === "earring" && (profile ? ringAt : side === ringAt)) {
      fillCircle(at + dir * (plan.ears && !plan.earsRound ? 0.8 : 1), headY + (plan.ears ? 3 : 2.4), 1, "#e0b457");
    }
  }
}

function drawRacialHead(plan, look, h, facing, profile, fine) {
  const { headY, rx, ry } = h;
  const raceId = look.raceId;
  const back = facing === "up";
  if (raceId === "tiefling") {
    const color = "#3a2b2a";
    const kind = look.racial || "curved";
    for (const horn of profile ? [-1] : [-1, 1]) {
      // It's always the left one that's broken.
      const snapped = kind === "broken" && (profile ? facing === "left" : horn === (back ? -1 : 1));
      const baseX = (profile ? rx * 0.2 : horn * rx * 0.54);
      const baseY = headY - ry * 0.78;
      if (kind === "crown") {
        if (horn === (profile ? -1 : 1)) for (let i = -2; i <= 2; i += 1) {
          const at = profile ? -rx * 0.6 + (i + 2) * rx * 0.36 : i * rx * 0.36;
          fillPolygon(color, at - 1.1, headY - ry * 0.82 + Math.abs(i) * 0.6, at + 1.1, headY - ry * 0.82 + Math.abs(i) * 0.6, at, headY - ry - 4.4 + Math.abs(i) * 1.3);
        }
      } else if (kind === "spiral") {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(baseX, baseY + 1);
        ctx.bezierCurveTo(baseX + horn * 5, baseY - 9, baseX + horn * 9, baseY - 3, baseX + horn * 6.5, baseY - 1);
        ctx.bezierCurveTo(baseX + horn * 4.5, baseY + 0.6, baseX + horn * 4, baseY - 4, baseX + horn * 6, baseY - 4.4);
        ctx.stroke();
      } else if (kind === "swept") {
        const dirX = profile ? -1 : horn;
        fillPolygon(color, baseX - 1.4, baseY + 1.5, baseX + 1.4, baseY + 0.5, baseX + dirX * 9, baseY - 3.4);
      } else if (snapped) {
        fillPolygon(color, baseX - 1.6, baseY + 1, baseX + 1.6, baseY + 1, baseX + horn * 2.6, baseY - 6.6, baseX + horn * 0.8, baseY - 4.6, baseX - horn * 0.4, baseY - 6);
      } else if (kind === "straight") {
        fillPolygon(color, baseX - 1.6, baseY + 1, baseX + 1.6, baseY + 1, baseX + horn * 2.5, baseY - 11);
      } else if (kind === "small") {
        fillPolygon(color, baseX - 1.4, baseY + 1, baseX + 1.4, baseY + 1, baseX + horn * 1, baseY - 4.6);
      } else if (kind === "ram") {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(baseX, baseY + 1);
        ctx.bezierCurveTo(baseX + horn * 8, baseY - 5, baseX + horn * 10, baseY + 6, baseX + horn * 4.5, baseY + 6);
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(baseX - horn * 2.4, baseY + 1.5);
        ctx.quadraticCurveTo(baseX + horn * 8, baseY - 1, baseX + horn * 6.4, baseY - 10);
        ctx.quadraticCurveTo(baseX + horn * 3.2, baseY - 5, baseX + horn * 2.4, baseY + 1.5);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  if (raceId === "dragonborn") {
    const crest = look.racial || "horns";
    const dark = shade(look.skin, -0.3);
    if (crest === "horns" || crest === "longhorns") {
      const long = crest === "longhorns";
      for (const horn of profile ? [-1] : [-1, 1]) {
        const baseX = profile ? -rx * 0.3 : horn * rx * 0.46;
        if (long) fillPolygon(dark, baseX - 1.8, headY - ry * 0.7, baseX + 1.8, headY - ry * 0.7, baseX + (profile ? -14 : horn * 9), headY - ry - 5);
        else fillPolygon(dark, baseX - 1.6, headY - ry * 0.74, baseX + 1.6, headY - ry * 0.74, baseX + (profile ? -8 : horn * 3.4), headY - ry - 8);
      }
    } else if (crest === "spines") {
      for (let i = 0; i < 4; i += 1) {
        const at = profile ? -rx * 0.9 + i * rx * 0.42 : -rx * 0.54 + i * rx * 0.36;
        fillPolygon(dark, at - 1.4, headY - ry * 0.8, at + 1.4, headY - ry * 0.8, at + (profile ? -2 : 0), headY - ry - 5 + (i === 1 || i === 2 ? -1 : 1));
      }
    } else if (crest === "plates") {
      for (let i = 0; i < 4; i += 1) {
        const at = profile ? -rx * 0.8 + i * rx * 0.44 : -rx * 0.66 + i * rx * 0.44;
        fillEllipse(at, headY - ry * 0.84 + (i === 1 || i === 2 ? -0.6 : 0.4), 2.4, 1.6, i % 2 ? dark : shade(dark, 0.12));
      }
    } else if (crest === "barbels") {
      // Whisker-like barbels hang from the snout; drawn with the snout below.
    } else {
      for (const side of profile ? [-1] : [-1, 1]) {
        fillPolygon(dark, side * rx * 0.8, headY - ry * 0.5, side * (rx + 6), headY - ry * 0.6, side * (rx + 5), headY + ry * 0.1, side * (rx + 7), headY + ry * 0.5, side * rx * 0.8, headY + ry * 0.5);
      }
    }
    if (!back) {
      // The snout pushes forward from the face.
      const belly = shade(look.skin, 0.18);
      if (profile) {
        ctx.fillStyle = look.skin;
        ctx.beginPath();
        ctx.moveTo(rx * 0.2, headY - ry * 0.3);
        ctx.quadraticCurveTo(rx + 6, headY - ry * 0.1, rx + 7, headY + ry * 0.26);
        ctx.quadraticCurveTo(rx + 4, headY + ry * 0.74, rx * 0.1, headY + ry * 0.86);
        ctx.closePath();
        ctx.fill();
        strokeLine(rx * 0.4, headY + ry * 0.5, rx + 5.4, headY + ry * 0.32, "#2a1610", 0.9);
        fillCircle(rx + 4.4, headY + ry * 0.02, 0.7, "#1a100c");
      } else {
        fillEllipse(0, headY + ry * 0.46, rx * 0.72, ry * 0.5, look.skin);
        fillEllipse(0, headY + ry * 0.58, rx * 0.52, ry * 0.34, belly);
        fillCircle(-rx * 0.2, headY + ry * 0.28, 0.75, "#1a100c");
        fillCircle(rx * 0.2, headY + ry * 0.28, 0.75, "#1a100c");
        strokeLine(-rx * 0.4, headY + ry * 0.72, rx * 0.4, headY + ry * 0.72, "#2a1610", 0.8);
      }
      if (crest === "barbels") {
        ctx.strokeStyle = shade(look.skin, -0.34);
        ctx.lineWidth = 0.9;
        ctx.lineCap = "round";
        ctx.beginPath();
        for (const side of profile ? [1] : [-1, 1]) {
          const sx = profile ? rx + 3 : side * rx * 0.5;
          const sy = headY + ry * 0.6;
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(sx + (profile ? 1 : side * 2.5), sy + 3, sx + (profile ? -1 : side * 1.5), sy + 6);
        }
        ctx.stroke();
      }
    }
    if (fine) {
      ctx.fillStyle = shade(look.skin, -0.2);
      for (const [ax, ay] of [[-0.6, -0.5], [-0.2, -0.76], [0.3, -0.7], [0.66, -0.36], [-0.76, -0.1], [0.78, 0.02]]) fillCircle(rx * ax, headY + ry * ay, 0.75, ctx.fillStyle);
    }
  }
  if (raceId === "halforc" && !back) {
    const kind = look.racial || "small";
    const toothH = kind === "large" || kind === "curved" ? 5 : 3;
    const fx = profile ? rx * 0.48 : 0;
    const spread = profile ? 0 : rx * 0.42;
    for (const side of profile ? [1] : [-1, 1]) {
      const tx = fx + side * spread;
      const baseY = headY + ry * 0.62;
      if (kind === "curved") {
        ctx.fillStyle = "#f3edd7";
        ctx.beginPath();
        ctx.moveTo(tx - 1.2, baseY);
        ctx.lineTo(tx + 1.2, baseY);
        ctx.quadraticCurveTo(tx + side * 1.6, baseY - toothH * 0.6, tx + side * 2.6, baseY - toothH);
        ctx.quadraticCurveTo(tx + side * 0.2, baseY - toothH * 0.5, tx - 1.2, baseY);
        ctx.fill();
      } else {
        const height = kind === "chipped" && (profile ? facing === "left" : side === 1) ? toothH * 0.45 : toothH;
        fillPolygon("#f3edd7", tx - 1.2, baseY, tx + 1.2, baseY, tx + side * 0.3, baseY - height);
      }
    }
  }
}

function drawHeadwear(look, plan, h, facing, profile) {
  const kind = look.headwear;
  if (look.gear?.head) {
    drawGearHead(look.gear.head, h, facing, profile);
    return;
  }
  if (!kind || kind === "none") return;
  const { headY, rx, ry } = h;
  const back = facing === "up";
  const trim = look.outfitTrim;
  const main = look.outfitMain;
  if (kind === "circlet") {
    if (back) return;
    ctx.strokeStyle = "#d9c47a";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, headY - ry * 0.5, rx + 0.4, 1.6, 0, 0, Math.PI);
    ctx.stroke();
    if (!profile) fillPolygon("#7fd0e6", -1.2, headY - ry * 0.46, 1.2, headY - ry * 0.46, 0, headY - ry * 0.8);
  } else if (kind === "bandana") {
    ctx.fillStyle = main;
    ctx.beginPath();
    headArc(0, headY - 0.5, rx + 0.8, ry + 0.8, Math.PI, TAU);
    ctx.lineTo(rx + 0.8, headY - ry * 0.42);
    ctx.lineTo(-rx - 0.8, headY - ry * 0.42);
    ctx.closePath();
    ctx.fill();
    if (back || profile) fillPolygon(shade(main, -0.2), -rx * 0.8, headY - ry * 0.5, -rx - 5, headY + 2, -rx - 1, headY + 2);
  } else if (kind === "cap") {
    ctx.fillStyle = main;
    ctx.beginPath();
    ctx.ellipse(0, headY - ry * 0.3, rx + 1, ry * 0.86, 0, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = trim;
    ctx.fillRect(-rx - 1.2, headY - ry * 0.34, rx * 2 + 2.4, 2);
  } else if (kind === "hood") {
    const color = shade(look.cape, -0.1);
    ctx.fillStyle = color;
    if (back) {
      fillHeadShape(0, headY, rx + 1.6, ry + 1.6, color);
    } else if (profile) {
      ctx.beginPath();
      headArc(-1.6, headY, rx + 1.6, ry + 1.6, Math.PI * 0.4, Math.PI * 1.74);
      ctx.quadraticCurveTo(rx * 0.1, headY - ry * 0.2, rx * 0.1, headY + ry * 0.9);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      headArc(0, headY, rx + 1.8, ry + 1.8, Math.PI, TAU);
      ctx.lineTo(rx + 1.8, headY + ry * 0.8);
      ctx.lineTo(rx * 0.78, headY + ry * 0.7);
      ctx.quadraticCurveTo(rx * 0.86, headY - ry * 0.72, 0, headY - ry * 0.78);
      ctx.quadraticCurveTo(-rx * 0.86, headY - ry * 0.72, -rx * 0.78, headY + ry * 0.7);
      ctx.lineTo(-rx - 1.8, headY + ry * 0.8);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === "widehat") {
    fillEllipse(0, headY - ry * 0.46, rx * 1.9, 3, shade(main, -0.14));
    ctx.fillStyle = main;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.84, headY - ry * 0.5);
    ctx.quadraticCurveTo(-rx * 0.7, headY - ry - 5, 0, headY - ry - 5);
    ctx.quadraticCurveTo(rx * 0.7, headY - ry - 5, rx * 0.84, headY - ry * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = trim;
    ctx.fillRect(-rx * 0.84, headY - ry * 0.74, rx * 1.68, 1.7);
  } else if (kind === "pointedhat") {
    fillEllipse(0, headY - ry * 0.46, rx * 1.36, 2.2, shade(main, -0.14));
    const flop = back ? -1 : 1;
    fillPolygon(main, -rx * 0.9, headY - ry * 0.5, rx * 0.9, headY - ry * 0.5, flop * rx * 0.2, headY - ry - 9, -flop * rx * 0.46, headY - ry - 13);
    ctx.fillStyle = trim;
    ctx.fillRect(-rx * 0.86, headY - ry * 0.72, rx * 1.72, 1.6);
  } else if (kind === "headband") {
    ctx.strokeStyle = trim;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, headY - ry * 0.46, rx + 0.5, 1.8, 0, back ? Math.PI : 0, back ? TAU : Math.PI);
    ctx.stroke();
    if (back || profile) {
      const knotX = profile ? -rx - 0.4 : 0;
      fillPolygon(trim, knotX, headY - ry * 0.46, knotX - 2.6, headY + 2.6, knotX - 0.8, headY + 3);
    }
  } else if (kind === "laurel" || kind === "flowercrown") {
    const count = profile ? 5 : 9;
    for (let i = 0; i < count; i += 1) {
      const t = profile ? 0.5 + (i / (count - 1)) * 0.5 : i / (count - 1);
      const angle = Math.PI + Math.PI * t;
      const x = Math.cos(angle) * (rx + 0.4) * (profile ? 0.9 : 1) - (profile ? 0.8 : 0);
      const y = headY - ry * 0.4 + Math.sin(angle) * ry * 0.34;
      if (kind === "laurel") fillEllipse(x, y, 1.5, 0.9, i % 2 ? "#d9b85a" : "#b8963a");
      else fillCircle(x, y, 1.3, ["#e8829a", "#f2d06b", "#f3efe4", "#9ac0f0"][i % 4]);
    }
    if (kind === "flowercrown") for (let i = 0; i < count - 1; i += 2) fillCircle(Math.cos(Math.PI + Math.PI * ((i + 0.5) / (count - 1))) * (rx + 0.4), headY - ry * 0.46, 0.7, "#5e8a58");
  } else if (kind === "crown") {
    ctx.fillStyle = "#e0b457";
    ctx.fillRect(-rx * 0.86, headY - ry * 0.74, rx * 1.72, 2.6);
    for (let i = -2; i <= 2; i += 1) fillPolygon("#e0b457", i * rx * 0.36 - 1.2, headY - ry * 0.72, i * rx * 0.36 + 1.2, headY - ry * 0.72, i * rx * 0.36, headY - ry - 2.6 - (i === 0 ? 1 : 0));
    if (!back) fillCircle(0, headY - ry * 0.62, 0.9, "#c9574a");
  } else if (kind === "feathercap") {
    // The feather is tucked in on the left; from the right, only its tip shows past the cap.
    const plume = () => {
      ctx.strokeStyle = "#c9574a";
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      const out = profile || back ? -1 : 1;
      const fx = out * rx * 0.5;
      ctx.moveTo(fx, headY - ry * 0.6);
      ctx.quadraticCurveTo(fx + (profile ? -9 : out * 5), headY - ry - 4, fx + (profile ? -12 : out * 9), headY - ry - 1);
      ctx.stroke();
    };
    if (facing === "right") plume();
    ctx.fillStyle = main;
    ctx.beginPath();
    ctx.ellipse(0, headY - ry * 0.36, rx + 1.2, ry * 0.8, -0.12, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = trim;
    ctx.fillRect(-rx - 1.2, headY - ry * 0.4, rx * 2 + 2.4, 1.4);
    if (facing !== "right") plume();
  } else if (kind === "tricorn") {
    ctx.fillStyle = main;
    if (profile) {
      fillPolygon(shade(main, -0.12), -rx - 3, headY - ry * 0.54, rx + 3, headY - ry * 0.5, rx + 1, headY - ry - 2, -rx - 1, headY - ry - 3);
    } else {
      fillPolygon(shade(main, -0.12), -rx * 1.5, headY - ry * 0.7, 0, headY - ry * 0.3, rx * 1.5, headY - ry * 0.7, rx * 0.9, headY - ry - 3, 0, headY - ry - 1.4, -rx * 0.9, headY - ry - 3);
      ctx.fillStyle = trim;
      ctx.fillRect(-rx * 0.6, headY - ry * 0.72, rx * 1.2, 1);
    }
  } else if (kind === "helm" || kind === "hornedhelm") {
    if (kind === "hornedhelm") {
      for (const side of profile ? [-1] : [-1, 1]) {
        ctx.fillStyle = "#ece3cc";
        ctx.beginPath();
        const sx = profile ? -rx * 0.2 : side * rx * 0.9;
        ctx.moveTo(sx, headY - ry * 0.4);
        ctx.quadraticCurveTo(sx + side * 6, headY - ry * 0.6, sx + side * 6.4, headY - ry - 6);
        ctx.quadraticCurveTo(sx + side * 3, headY - ry * 0.9, sx - side * 0.4, headY - ry * 0.9);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.fillStyle = "#9aa4ad";
    ctx.beginPath();
    headArc(0, headY - ry * 0.1, rx + 1.2, ry + 0.6, Math.PI, TAU);
    ctx.lineTo(rx + 1.2, headY + ry * 0.16);
    ctx.lineTo(-rx - 1.2, headY + ry * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#c2cad1";
    ctx.fillRect(-1, headY - ry - 0.8, 2, ry * 1.2);
    if (!back) {
      ctx.fillStyle = "#5a636b";
      ctx.fillRect(-rx - 1.2, headY - ry * 0.22, rx * 2 + 2.4, 1.2);
    }
  } else if (kind === "greathelm") {
    // Covers the whole head; only a dark slit for the eyes shows.
    ctx.fillStyle = "#9aa4ad";
    ctx.beginPath();
    ctx.moveTo(-rx - 1.4, headY + ry + 0.6);
    ctx.lineTo(-rx - 1.4, headY - ry * 0.4);
    ctx.quadraticCurveTo(-rx - 1, headY - ry - 1.4, 0, headY - ry - 1.6);
    ctx.quadraticCurveTo(rx + 1, headY - ry - 1.4, rx + 1.4, headY - ry * 0.4);
    ctx.lineTo(rx + 1.4, headY + ry + 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#c2cad1";
    ctx.fillRect(-rx - 1.4, headY - ry * 0.4, 1.6, ry * 1.4);
    if (!back) {
      ctx.fillStyle = "#1a1d22";
      if (profile) ctx.fillRect(rx * 0.1, headY - ry * 0.18, rx * 1.3, 1.4);
      else {
        ctx.fillRect(-rx * 0.8, headY - ry * 0.18, rx * 1.6, 1.4);
        ctx.fillRect(-0.5, headY - ry * 0.18, 1, ry * 0.9);
        for (let i = 0; i < 3; i += 1) fillCircle(rx * 0.4, headY + ry * 0.3 + i * 1.6, 0.4, "#1a1d22");
      }
    }
  }
}

function personGeometry(plan, look) {
  const bw = (BUILD_SHAPES[look.build] || BUILD_SHAPES.average).arm;
  const top = -plan.leg - plan.torso;
  const headR = plan.head;
  const headY = top - plan.neck - headR + 2;
  return { bw, top, bottom: -plan.leg + 1, headR, headY, total: -(headY - headR) };
}

function personHeight(look) {
  const plan = PERSON_PLANS[look.raceId] || PERSON_PLANS.human;
  const scale = HEIGHT_SCALE[look.height] || 1;
  return personGeometry(plan, look).total * scale;
}

// ----------------------------------------------------------------- The whole figure

function drawPerson(x, y, facing, stride, look, options = {}) {
  const plan = PERSON_PLANS[look.raceId] || PERSON_PLANS.human;
  const now = options.now ?? performance.now();
  const still = !!options.still;
  const detail = options.detail ?? 2;
  const fine = detail > 1;
  const side = facing === "left" ? -1 : 1;
  const profile = facing === "left" || facing === "right";
  const back = facing === "up";
  const scale = HEIGHT_SCALE[look.height] || 1;
  const geo = personGeometry(plan, look);
  const breathe = still ? 0 : Math.sin(now / 520 + (options.phase || 0)) * 0.5;
  const { bw, bottom } = geo;
  const shape = BUILD_SHAPES[look.build] || BUILD_SHAPES.average;
  const metalLegs = look.gear?.armor ? look.gear.armor.legs || false : look.armorType === "heavy";
  const g = {
    sh: plan.shoulder * shape.sh * (profile ? 0.72 : 1),
    wa: plan.waist * shape.wa * (profile ? 0.8 : 1),
    top: geo.top + breathe,
    bottom,
    slope: plan.slope || 0,
    barrel: (plan.barrel || 0) * (profile ? 0.6 : 1),
  };
  const headShape = HEAD_SHAPES[look.headShape] || HEAD_SHAPES.oval;
  currentHeadShape = HEAD_SHAPES[look.headShape] ? look.headShape : "oval";
  const head = {
    headY: geo.headY + breathe,
    ry: plan.head * headShape.h,
    rx: plan.head * plan.headW * headShape.w * (profile ? 0.94 : 1),
  };
  const top = g.top;
  const swing = stride * Math.max(2.6, plan.arm * 0.26);
  const sleeve = look.gear?.armor?.sleeve ? look.gear.armor.sleeve : look.armorType === "medium" || look.armorType === "heavy" ? "#7c8791" : shade(["vest", "waistcoat", "jerkin"].includes(look.outfitStyle) ? look.outfitTrim : look.outfitMain, -0.14);
  const glove = look.gear?.hands ? look.gear.hands.c1 : look.gear?.armor?.glove ? look.gear.armor.glove : look.armorType === "heavy" || look.gloves === "metal" ? "#a9b2ba" : { leather: "#4f3722", fingerless: "#4f3722", cloth: "#d8cfb4" }[look.gloves] || null;
  const shoulderDrop = -(head.headY - top) + 2;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale((profile ? side : 1) * scale, scale);
  // A working pose: the body sinks, squats or leans, and the hands go where the work is.
  const pose = options.pose || null;
  if (pose) {
    if (pose.bob) ctx.translate(0, pose.bob);
    if (pose.squat) ctx.scale(1, 1 - pose.squat);
    if (pose.lean) ctx.rotate(profile ? pose.lean : pose.lean * 0.25);
    if (pose.tilt) ctx.rotate(pose.tilt);
  }

  const armPlan = bw === 1 ? plan : { ...plan, armW: plan.armW * bw };
  const shoulderY = top + 5 + g.slope;
  const handOut = Math.max(2, plan.armW * 0.56);
  // The weapon stays in one hand and the shield in the other.
  const armed = lookSide(look.hand || "right", facing);
  const reach = Math.max(0, options.attack || 0);
  // Down low: knees bent, back over, hands up and ready.
  const crouch = clamp(options.crouch || 0, 0, 1);
  // Meeting a blow: the shield comes up and across, or the blade is turned to catch it.
  const block = clamp(options.block || 0, 0, 1);
  const parry = clamp(options.parry || 0, 0, 1);
  const guard = options.guard ? 1 : crouch * 0.9;
  const standing = crouch ? ctx.getTransform() : null;
  if (crouch) {
    ctx.beginPath();
    ctx.rect(-70, -150, 140, 151);
    ctx.clip();
    ctx.translate(profile ? -plan.leg * 0.2 * crouch : 0, plan.leg * 0.46 * crouch);
    ctx.translate(0, geo.bottom);
    if (profile) ctx.rotate(0.46 * crouch);
    else ctx.scale(1 + 0.05 * crouch, 1 - 0.13 * crouch);
    ctx.translate(0, -geo.bottom);
  }
  const holdWeapon = (hx, hy, angle, flip) => {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(flip, 1);
    drawPersonWeapon(0, 0, angle, look.weapon);
    ctx.restore();
  };

  // Behind everything: tail, cloak and any long hair.
  if (!back) drawPersonTail(plan, look, facing, profile, stride, now, still);
  if (!back && look.gear) drawGearOnBack(plan, look, g, profile ? "side" : "down");
  const cloakKind = look.cloak || "none";
  const hasCloak = cloakKind !== "none" && cloakKind !== "scarf";
  const capeAt = lookSide(look.capeSide || "right", facing);
  const cloakReach = { long: -plan.leg * 0.28, tattered: -plan.leg * 0.22, short: bottom - 1, cape: bottom - 1, mantle: top + plan.torso * 0.42, furmantle: top + plan.torso * 0.46 }[cloakKind] ?? bottom - 1;
  // A ragged hem for the tattered cloak, from right to left.
  const raggedHem = (left, right, reach) => {
    const teeth = 6;
    for (let i = teeth; i >= 0; i -= 1) ctx.lineTo(left + ((right - left) * i) / teeth, reach - (i % 2 ? 3.2 : 0));
  };
  if (hasCloak && !back) {
    const flutter = (still ? 0 : Math.sin(now / 300)) * 1.2 - Math.abs(stride) * 2.4;
    const reach = cloakReach;
    ctx.fillStyle = shade(look.cape, -0.24);
    ctx.beginPath();
    if (profile && cloakKind === "cape") {
      // Only its edge shows behind; the cape itself hangs over the near shoulder or the far one.
      ctx.moveTo(-1, top + 4);
      ctx.lineTo(-g.sh - 1, top + 6);
      ctx.lineTo(-g.sh - 2.5 + flutter * 2, reach);
      ctx.lineTo(-1, reach - 1);
      ctx.closePath();
    } else if (profile) {
      ctx.moveTo(-2, top + 3);
      ctx.quadraticCurveTo(-g.sh - 6 + flutter, (top + reach) / 2, -g.sh - 6 + flutter * 2, reach);
      if (cloakKind === "tattered") {
        ctx.lineTo(-g.sh - 3 + flutter * 2, reach - 3);
        ctx.lineTo(-g.sh + flutter, reach);
        ctx.lineTo(-3, reach - 3);
      }
      ctx.lineTo(0, reach - 2);
      ctx.closePath();
    } else if (cloakKind === "cape") {
      ctx.moveTo(capeAt * (g.sh + 1), top + 3);
      ctx.lineTo(0, top + 3);
      ctx.lineTo(capeAt, reach);
      ctx.lineTo(capeAt * (g.sh + 7), reach);
      ctx.lineTo(capeAt * (g.sh + 4), top + 7);
      ctx.closePath();
    } else {
      ctx.moveTo(-g.sh, top + 3);
      ctx.lineTo(g.sh, top + 3);
      ctx.lineTo(g.sh + 2, reach);
      if (cloakKind === "tattered") raggedHem(-g.sh - 2, g.sh + 2, reach);
      ctx.lineTo(-g.sh - 2, reach);
      ctx.closePath();
    }
    ctx.fill();
  }
  if (!back) {
    ctx.save();
    clipHairToHat(look, head);
    drawHairBack(look, head, facing, profile, stride, shoulderDrop);
    ctx.restore();
  }

  if (crouch) {
    ctx.save();
    ctx.setTransform(standing);
    drawCrouchedLegs(plan, look, profile, stride, metalLegs, crouch);
    ctx.restore();
  } else drawPersonLegs(plan, look, profile, stride, metalLegs);

  // Where posed hands go: in profile, forward is +x; face-on, hands spread out to the sides.
  const A = plan.arm;
  const poseHand = (which) => {
    const v = pose[which];
    if (!v) return null;
    if (profile) return { x: (which === "near" ? 0 : -1) + v[0] * A, y: shoulderY + v[1] * A };
    const out = which === "near" ? 1 : -1;
    return { x: out * (g.sh + handOut * 0.6) + out * v[0] * A * 0.28 + (v[2] || 0) * A, y: shoulderY + v[1] * A };
  };
  const poseNear = pose ? poseHand("near") : null;
  const poseFar = pose ? poseHand("far") : null;
  const poseInfo = pose ? { A, profile, back, facing, shoulderY, sh: g.sh, now, look } : null;

  // Far arm and shield
  if (profile && poseFar) {
    drawPersonArm(armPlan, look, -1, shoulderY, poseFar.x, poseFar.y, shade(sleeve, -0.16), glove);
    if (pose.farTool) pose.farTool(poseFar, poseNear, poseInfo);
  } else if (profile && !armed && !pose) {
    const handX = 2 + plan.arm * 0.36 + reach * 8 - swing * 0.4;
    const handY = shoulderY + plan.arm * 0.8 - reach * 8 - guard * 4 - parry * 9;
    drawPersonWeapon(handX, handY, 0.62 + reach * 1.05 - guard * 0.3 - parry * 1.15, look.weapon);
    drawPersonArm(armPlan, look, -1, shoulderY, handX, handY, shade(sleeve, -0.16), glove);
  } else if (profile) {
    drawPersonArm(armPlan, look, -1, shoulderY, -2 - swing * 0.5, shoulderY + plan.arm - 1, shade(sleeve, -0.16), glove);
    if (look.shield && block < 0.1) drawPersonShield(-5, shoulderY + plan.arm * 0.6 - swing * 0.2, look.shield);
    if (look.offhand) drawPersonWeapon(-2 - swing * 0.5, shoulderY + plan.arm - 1, 0.5, look.offhand);
  } else if (back && pose) {
    const nearHand = poseNear || { x: g.sh + handOut, y: shoulderY + plan.arm };
    const farHand = poseFar || { x: -g.sh - handOut, y: shoulderY + plan.arm };
    drawPersonArm(armPlan, look, g.sh - 0.5, shoulderY, nearHand.x, nearHand.y, sleeve, glove);
    drawPersonArm(armPlan, look, -g.sh + 0.5, shoulderY, farHand.x, farHand.y, sleeve, glove);
  } else {
    const weaponSideFirst = back;
    if (weaponSideFirst) {
      drawPersonArm(armPlan, look, g.sh - 0.5, shoulderY, g.sh + handOut, shoulderY + plan.arm + swing * 0.5, sleeve, glove);
      holdWeapon(armed * (g.sh + handOut), shoulderY + plan.arm + armed * swing * 0.5, 0.25 + swing * 0.02, armed);
      drawPersonArm(armPlan, look, -g.sh + 0.5, shoulderY, -g.sh - handOut, shoulderY + plan.arm - swing * 0.5, sleeve, glove);
    }
  }

  drawPersonSkirt(plan, look, g, facing, stride);
  drawPersonOutfit(plan, look, g, facing, profile, fine, options.belt);
  drawPersonArmor(plan, look, g, facing, profile);
  if (look.gear) drawGearBody(plan, look, g, facing, profile);
  if (look.accessory === "pendant" && !back) {
    const cx = profile ? g.sh * 0.4 : 0;
    ctx.strokeStyle = "#e0b457";
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(cx - (profile ? 0.6 : g.sh * 0.36), top + 1);
    ctx.lineTo(cx, top + 6.4);
    ctx.lineTo(cx + (profile ? 0.6 : g.sh * 0.36), top + 1);
    ctx.stroke();
    fillPolygon("#7fd0e6", cx - 1.2, top + 6.6, cx, top + 5.2, cx + 1.2, top + 6.6, cx, top + 8.4);
  }
  if (plan.stone && fine && !back) {
    // Stony growths across the shoulders.
    fillEllipse(g.sh * 0.62, top + 3.5 + g.slope, 2.6, 1.6, shade(look.skin, -0.22));
    if (!profile) fillEllipse(-g.sh * 0.62, top + 3.5 + g.slope, 2.2, 1.4, shade(look.skin, -0.2));
  }

  if (back) {
    if (hasCloak) {
      const reach = cloakReach;
      const spread = Math.abs(stride) * 0.6;
      ctx.fillStyle = look.cape;
      ctx.beginPath();
      if (cloakKind === "cape") {
        ctx.moveTo(0, top + 2);
        ctx.lineTo(capeAt * (g.sh - 0.4), top + 2);
        ctx.lineTo(capeAt * (g.sh + 1 + spread), reach);
        ctx.lineTo(capeAt * 0.5, reach + 1);
      } else {
        ctx.moveTo(-g.sh + 0.4, top + 2);
        ctx.lineTo(g.sh - 0.4, top + 2);
        ctx.lineTo(g.sh + 1 + spread, reach);
        if (cloakKind === "tattered") raggedHem(-g.sh - 1 - spread, g.sh + 1 + spread, reach + 1);
        else ctx.quadraticCurveTo(0, reach + 3, -g.sh - 1 - spread, reach);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = shade(look.cape, -0.24);
      ctx.fillRect(cloakKind === "cape" && capeAt < 0 ? -g.sh * 0.82 : g.sh * 0.32, top + 3, g.sh * 0.5, reach - top - 3);
      if (look.gear?.cloak) drawGearCloakBack(look.gear.cloak, g, top, reach, spread);
      if (cloakKind === "furmantle") for (const ax of [-1, -0.5, 0, 0.5, 1]) fillCircle(g.sh * ax * 0.9, top + 2, 2, "#d8c8a8");
    } else if (cloakKind === "scarf") {
      strokeLine(-g.sh * 0.6, top + 1, g.sh * 0.6, top + 1, look.cape, 3.2);
      strokeLine(-g.sh * 0.3, top + 1, -g.sh * 0.5 - Math.abs(stride), top + 9, shade(look.cape, -0.1), 2.6);
    }
    drawPersonTail(plan, look, facing, profile, stride, now, still);
    if (look.shield) drawPersonShield(-armed * (g.sh + handOut), shoulderY + plan.arm * 0.8, look.shield);
    if (look.offhand) drawOffhand(-armed * (g.sh + handOut), shoulderY + plan.arm, -armed, look);
    if (look.gear) drawGearOnBack(plan, look, g, "up");
  }

  // Neck, then the head and all that goes with it.
  if (plan.neck > 0) {
    ctx.fillStyle = shade(look.skin, -0.1);
    ctx.fillRect(-head.rx * 0.42, top - plan.neck - 1, head.rx * 0.84, plan.neck + 3);
  }
  drawEars(plan, look, head, profile, facing);
  if (!look.headShape || look.headShape === "oval") fillEllipse(0, head.headY, head.rx, head.ry, look.skin);
  else {
    ctx.fillStyle = look.skin;
    traceHeadShape(look.headShape, head.headY, head.rx, head.ry);
    ctx.fill();
  }
  if (plan.jaw !== 1) {
    const jawWide = head.rx * plan.jaw * 0.92;
    if (plan.jaw > 1) {
      fillEllipse(profile ? head.rx * 0.08 : 0, head.headY + head.ry * 0.34, jawWide, head.ry * 0.66, look.skin);
    }
  }
  if (fine) fillEllipse(head.rx * 0.38, head.headY + 1.5, head.rx * 0.6, head.ry * 0.78, "rgba(120,70,42,0.14)");
  if (!back) {
    drawFace(plan, look, head, facing, profile, fine);
    drawFacialHair(look, plan, head, profile);
  }
  if (back && look.accessory === "eyepatch") strokeLine(-head.rx, head.headY - head.ry * 0.3, head.rx, head.headY - head.ry * 0.3, "#17120e", 0.9);
  ctx.save();
  clipHairToHat(look, head);
  drawHairFront(look, head, facing, profile, fine);
  ctx.restore();
  drawRacialHead(plan, look, head, facing, profile, fine);
  drawHeadwear(look, plan, head, facing, profile);

  // A mantle sits over the shoulders in front of the chest.
  if ((cloakKind === "mantle" || cloakKind === "furmantle") && !back) {
    ctx.fillStyle = look.cape;
    ctx.beginPath();
    ctx.moveTo(-g.sh - 1, top + 3 + g.slope);
    ctx.quadraticCurveTo(0, top - 2, g.sh + 1, top + 3 + g.slope);
    ctx.lineTo(g.sh * 0.8, top + 8);
    ctx.quadraticCurveTo(0, top + 5, -g.sh * 0.8, top + 8);
    ctx.closePath();
    ctx.fill();
    if (cloakKind === "furmantle") {
      const fur = "#d8c8a8";
      if (profile) for (const ax of [-0.6, 0, 0.6]) fillCircle(g.sh * ax, top + 1.5, 2.2, fur);
      else for (const ax of [-1, -0.6, -0.2, 0.2, 0.6, 1]) fillCircle(g.sh * ax, top + 1.6 + Math.abs(ax) * 1.6, 2.2, ax < 0 ? fur : shade(fur, -0.08));
    }
  } else if (cloakKind === "scarf" && !back) {
    const scarf = look.cape;
    ctx.fillStyle = scarf;
    ctx.beginPath();
    ctx.ellipse(0, top + 0.6, (profile ? g.sh * 0.8 : g.sh * 0.66) + 0.6, 2.4, 0, 0, TAU);
    ctx.fill();
    const tailX = profile ? g.sh * 0.3 : g.sh * 0.32;
    // The loose end hangs on the left.
    if (facing !== "right") {
      strokeLine(tailX, top + 1.5, tailX + (profile ? -1 : 0.6), top + 10, shade(scarf, -0.12), 2.6);
      ctx.fillStyle = shade(scarf, 0.14);
      ctx.fillRect(tailX - 1.3 + (profile ? -1 : 0.6), top + 8.6, 2.6, 0.8);
    }
  } else if (cloakKind === "cape" && !back) {
    if (profile && capeAt) {
      const drift = -Math.abs(stride) * 2.4;
      ctx.fillStyle = look.cape;
      ctx.beginPath();
      ctx.moveTo(g.sh * 0.7, top + 3);
      ctx.quadraticCurveTo(-g.sh * 0.2, top, -g.sh - 0.6, top + 4);
      ctx.lineTo(-g.sh - 3 + drift, cloakReach);
      ctx.lineTo(g.sh * 0.1 + drift * 0.5, cloakReach + 1);
      ctx.closePath();
      ctx.fill();
    }
    if (fine && capeAt) fillCircle(profile ? g.sh * 0.5 : capeAt * g.sh * 0.4, top + 2.8, 1.1, "#e0b457");
  } else if (hasCloak && !back && fine) {
    // A clasp shows where the cloak is tied.
    fillCircle(0, top + 2.4, 1.1, look.gear?.cloak?.c2 || "#e0b457");
    if (look.gear?.cloak) drawGearCloakFront(look.gear.cloak, g, top, cloakReach, profile);
  }

  // Near arm with weapon and shield
  if (pose && profile) {
    const hand = poseNear || { x: 3 + plan.arm * 0.3, y: shoulderY + plan.arm * 0.84 };
    if (pose.tool) pose.tool(hand, poseFar, poseInfo);
    drawPersonArm(armPlan, look, 0, shoulderY, hand.x, hand.y, sleeve, glove);
    if (pose.overTool) pose.overTool(hand, poseFar, poseInfo);
  } else if (pose && !back) {
    const nearHand = poseNear || { x: g.sh + handOut, y: shoulderY + plan.arm };
    const farHand = poseFar || { x: -g.sh - handOut, y: shoulderY + plan.arm };
    drawPersonArm(armPlan, look, -g.sh + 0.5, shoulderY, farHand.x, farHand.y, sleeve, glove);
    if (pose.farTool) pose.farTool(farHand, nearHand, poseInfo);
    if (pose.tool) pose.tool(nearHand, farHand, poseInfo);
    drawPersonArm(armPlan, look, g.sh - 0.5, shoulderY, nearHand.x, nearHand.y, sleeve, glove);
    if (pose.overTool) pose.overTool(nearHand, farHand, poseInfo);
  } else if (pose && back) {
    // Seen from behind, the work in their hands still shows past them.
    if (pose.tool) pose.tool(poseNear || { x: g.sh + handOut, y: shoulderY + plan.arm }, poseFar, poseInfo);
  } else if (profile && !armed) {
    const handX = 1 + swing * 0.5 + (look.shield ? 2 + block * 9 : 0);
    const handY = shoulderY + plan.arm - 1 - (look.shield ? plan.arm * 0.2 + guard * 4 + block * 9 : 0);
    drawPersonArm(armPlan, look, 0, shoulderY, handX, handY, sleeve, glove);
    if (look.shield) drawPersonShield(handX, handY - 1, look.shield);
    if (look.offhand) drawPersonWeapon(handX, handY, 0.62, look.offhand);
  } else if (profile) {
    const handX = 3 + plan.arm * 0.3 + reach * 8 + swing * 0.4 + parry * 3;
    const handY = shoulderY + plan.arm * 0.84 - reach * 8 - guard * 4 - parry * 9;
    drawPersonWeapon(handX, handY, 0.62 + reach * 1.05 - guard * 0.3 - parry * 1.15, look.weapon);
    drawPersonArm(armPlan, look, 0, shoulderY, handX, handY, sleeve, glove);
    if (look.shield && block >= 0.1) drawPersonShield(4 + block * 9, shoulderY + plan.arm * 0.6 - block * 9, look.shield);
  } else if (!back) {
    const leftY = shoulderY + plan.arm - swing * 0.5;
    const rightY = shoulderY + plan.arm + swing * 0.5;
    drawPersonArm(armPlan, look, -g.sh + 0.5, shoulderY, -g.sh - handOut, leftY, sleeve, glove);
    if (armed > 0) holdWeapon((g.sh + handOut + 0.4) * (1 - parry * 0.4), rightY - 1 - parry * 9, 0.22 - parry * 0.9, 1);
    drawPersonArm(armPlan, look, g.sh - 0.5, shoulderY, g.sh + handOut, rightY, sleeve, glove);
    if (armed < 0) {
      holdWeapon(-g.sh - handOut - 0.4, leftY - 1, 0.22, -1);
      fillCircle(-g.sh - handOut, leftY, plan.hand, glove || look.skin);
    }
    if (look.shield) drawPersonShield(-armed * (g.sh + handOut) * (1 - block * 0.8), (armed > 0 ? leftY : rightY) + 1 - block * 9, look.shield);
    if (look.offhand) drawOffhand(-armed * (g.sh + handOut), (armed > 0 ? leftY : rightY) - 1, -armed, look);
  }
  ctx.lineCap = "butt";
  ctx.restore();
}

function drawHeroFigure(x, y, facing, stride, options = {}) {
  drawPerson(x, y, facing, stride, options.look || lookFromPlayer(), options);
}

// ----------------------------------------------------------------- Villagers

const ROLE_OUTFITS = {
  Priest: "robe", Herbalist: "robe", Merchant: "doublet", Peddler: "coat", Smith: "vest", Miller: "vest", Baker: "vest",
  Tavernkeep: "vest", Brewer: "vest", Farmer: "tunic", Goatherd: "rags", Shepherd: "tunic", Laborer: "rags", Stablehand: "vest",
  Teamster: "leathers", Carpenter: "vest", Hunter: "leathers", Scout: "leathers", Guard: "tunic", "Watch Captain": "doublet",
  Traveler: "coat", Minstrel: "doublet", Drover: "coat", Patron: "tunic", "Card Player": "doublet",
};
const PANTS_BY_HASH = ["#3b363c", "#4a3b2e", "#2f3a4a", "#55503f"];

function personLookForNpc(npc) {
  if (npc.personLook) return npc.personLook;
  const a = npc.appearance;
  const hash = npc.hashCache ?? (npc.hashCache = hashString(npc.id));
  const raceId = ANCESTRY_RACE[npc.ancestry] || "human";
  const plan = PERSON_PLANS[raceId];
  const woman = npc.gender === "Woman";
  let outfitStyle = ROLE_OUTFITS[npc.role] || (hash % 3 === 0 ? "vest" : "tunic");
  if (woman && (outfitStyle === "tunic" || outfitStyle === "vest") && hash % 5 < 2) outfitStyle = "dress";
  let facial = { beard: "beard", mustache: "mustache", goatee: "goatee", none: "none" }[a.facialHair] || "none";
  if (raceId === "dwarf" && !woman) facial = ["beard", "longbeard", "braided", "forked"][hash % 4];
  if (raceId === "elf") facial = "none";
  let hairStyle = a.hairStyle || "crop";
  if (raceId === "goliath") hairStyle = hash % 3 === 0 ? "topknot" : "bald";
  if (raceId === "halfling") hairStyle = hash % 2 === 0 ? "curly" : hairStyle;
  if (raceId === "halforc" && hash % 2 === 0) hairStyle = "topknot";
  let headwear = a.headwear || "none";
  if (raceId === "gnome" && hash % 2 === 0) headwear = "pointedhat";
  if (npc.role === "Guard" || npc.role === "Watch Captain") headwear = "helm";
  const racialList = RACIAL_OPTIONS[raceId]?.[1];
  const look = normalizeLook({
    raceId,
    skin: a.skin,
    hair: a.hair,
    eyes: plan.solidEyes ? ["#e2b13c", "#d9503c", "#e8e0c0"][hash % 3] : a.eyes && /^#/.test(a.eyes) && a.eyes !== "#1d1d1d" ? a.eyes : "#2a2018",
    cape: shade(a.coat, -0.2),
    cloak: a.cloak ? "short" : "none",
    outfitStyle,
    outfitMain: a.coat,
    outfitTrim: a.trim,
    pants: PANTS_BY_HASH[hash % PANTS_BY_HASH.length],
    boots: raceId === "halfling" ? "bare" : outfitStyle === "rags" ? "sandals" : "boots",
    hairStyle,
    facial,
    brows: hash % 7 === 0 ? "thick" : "normal",
    marks: a.freckles ? "freckles" : a.weathered && hash % 4 === 0 ? "scar" : "none",
    markSide: hash % 2 ? "left" : "right",
    hairSide: hash % 3 ? "left" : "right",
    hand: hash % 9 ? "right" : "left",
    headwear,
    build: a.shoulder > 1.06 ? "broad" : a.shoulder < 0.94 ? "slim" : "average",
    height: hash % 5 === 0 ? "short" : hash % 5 === 1 ? "tall" : "average",
    racial: racialList ? racialList[hash % racialList.length][0] : "",
    armorType: npc.role === "Guard" ? "medium" : npc.role === "Watch Captain" ? "heavy" : null,
    weapon: npc.role === "Guard" || npc.role === "Watch Captain" ? "sword" : "none",
    shield: null,
  }, raceId);
  look.raceId = raceId;
  npc.personLook = look;
  return look;
}

function drawNpc(npc, cam, now = performance.now(), detail = actorDetailLevel()) {
  const x = atX(npc, cam);
  const hash = npc.hashCache ?? (npc.hashCache = hashString(npc.id));
  const stride = actorStride(npc);
  const hop = npc.moving ? Math.abs(Math.sin((npc.moveProgress || 0) * TAU)) * 2 : 0;
  const footY = atY(npc, cam) + 14;
  if (!npc.appearance) npc.appearance = makeAppearance(mulberry32(hash), npc.ancestry, npc.gender, npc.role);
  const look = personLookForNpc(npc);
  const plan = PERSON_PLANS[look.raceId];
  const total = personHeight(look);
  groundShadow(x, footY, plan.shoulder * 1.15);
  if (detail === 0) {
    const bodyTop = footY - plan.leg - plan.torso;
    fillEllipse(x, (bodyTop + footY) / 2, plan.shoulder * 0.8, (footY - bodyTop) / 2, look.outfitMain);
    fillCircle(x, bodyTop - plan.head * 0.6, plan.head * 0.72, look.skin);
    return;
  }
  const pose = typeof npcPoseFor === "function" ? npcPoseFor(npc, now) : null;
  drawPerson(x, footY - hop, npc.facing || "down", stride, look, { now, detail, phase: hash * 0.0001, belt: npc.helped ? "#76bf9a" : npc.appearance.badge, pose });
  if (!pose || pose.keepProp) drawNpcProp(npc.appearance.prop, x, footY - plan.leg - plan.torso * 0.36, npc.appearance.trim);
  const topY = footY - hop - total;
  const buyer = npcBuyer(npc);
  if (buyer) drawShopMarker(x, topY - 12 - (npc === nearestNpc ? 16 : 0), now);
  if (npc === nearestNpc) drawInteractMarker(x, topY - 10, now);
  if (npc.speechTimer > 0 && npc.speech) {
    renderState.overlays.push({ type: "speech", text: npc.speech, x, y: topY - 8, age: 3.2 - npc.speechTimer, left: npc.speechTimer });
  }
}
