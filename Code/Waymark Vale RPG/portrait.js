"use strict";
// Your face on the name card, in a frame that grows with you, and the small things
// worth knowing at a glance: gold, armour, arrows, the hour, and what's waiting for you.
// Every level adds a stud to the frame. Every few levels the frame itself changes.

const FRAMES = [
  { from: 1, name: "Oak", dark: "#3d2917", mid: "#7a5531", light: "#a97c4b" },
  { from: 3, name: "Iron", dark: "#33373b", mid: "#70787f", light: "#a9b2b8" },
  { from: 5, name: "Bronze", dark: "#5a3014", mid: "#b06a30", light: "#eaa868" },
  { from: 8, name: "Silver", dark: "#525a66", mid: "#aeb9c6", light: "#f4f8fc", laurel: "#8fa79a" },
  { from: 11, name: "Gold", dark: "#6b4712", mid: "#d6a13a", light: "#ffe9a6", laurel: "#c79a3a", rays: 12 },
  { from: 14, name: "Jewelled", dark: "#6b4712", mid: "#dca63d", light: "#fff0b8", laurel: "#d9ad4c", rays: 16, gems: 3 },
  { from: 17, name: "Winged", dark: "#73501a", mid: "#e6b54b", light: "#fff6d0", rays: 20, gems: 5, wings: true },
  { from: 20, name: "Crowned", dark: "#73501a", mid: "#f0c25a", light: "#fffbe6", rays: 24, gems: 7, wings: true, crown: true },
];
const frameAt = (level) => FRAMES.filter((frame) => frame.from <= level).pop() || FRAMES[0];
const frameAfter = (level) => FRAMES.find((frame) => frame.from > level);
const CLASS_LIGHT = { barbarian: "#a33d2c", bard: "#a8478c", cleric: "#c2a04a", druid: "#4f8a47", fighter: "#8a5a3a", monk: "#3f8f94", paladin: "#4b76b8", ranger: "#47784f", rogue: "#565f6e", sorcerer: "#b0443f", warlock: "#6f4aa3", wizard: "#3f5fae", artificer: "#a8752f" };
const grandly = (amount) => Math.round(amount).toLocaleString("en-US");

const heroPortrait = document.createElement("button");
heroPortrait.type = "button";
heroPortrait.id = "heroPortrait";
heroPortrait.innerHTML = `<canvas aria-hidden="true"></canvas>`;
const heroPurse = document.createElement("div");
heroPurse.id = "heroPurse";
heroPurse.innerHTML = `<span class="purse-gold" title="Gold"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.500"/><circle cx="8" cy="8" r="3.800"/></svg><b></b><span class="sr-gold"> gold</span><i></i></span>
  <span class="purse-ac" title="Armor Class"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1l6 2v5c0 4-3 6-6 7-3-1-6-3-6-7V3z"/></svg><b></b></span>`;
{
  const header = document.querySelector(".character-panel header");
  heroPortrait.append(header.querySelector(".level-badge"));
  header.prepend(heroPortrait);
  header.append(heroPurse);
  heroPortrait.addEventListener("click", (event) => {
    event.stopPropagation();
    heroPortrait.blur();
    if (!combatState && !characterUiOpen) openSheet();
  });
}

// ------------------------------------------------------------------ The picture

// Everything is laid out on a 72 by 72 card with the face in a circle at its middle.
function paintHeroPortrait() {
  const canvasEl = heroPortrait.querySelector("canvas");
  const scale = Math.max(2, Math.ceil(window.devicePixelRatio || 1)) * 1.25;
  canvasEl.width = canvasEl.height = 72 * scale;
  const g = canvasEl.getContext("2d");
  const level = player.level;
  const frame = frameAt(level);
  const health = player.maxHp ? player.hp / player.maxHp : 1;
  const [x, y, r] = [36, 37, 21.5];
  const tint = CLASS_LIGHT[player.classId] || "#8a5a3a";
  const metal = (x0, y0, x1, y1) => {
    const shine = g.createLinearGradient(x0, y0, x1, y1);
    shine.addColorStop(0, frame.light);
    shine.addColorStop(0.45, frame.mid);
    shine.addColorStop(1, frame.dark);
    return shine;
  };
  g.scale(scale, scale);
  g.lineCap = g.lineJoin = "round";

  if (frame.crown) {
    const halo = g.createRadialGradient(x, y, r, x, y, 36);
    halo.addColorStop(0, "rgba(255, 226, 140, 0.75)");
    halo.addColorStop(1, "rgba(255, 226, 140, 0)");
    g.fillStyle = halo;
    g.fillRect(0, 0, 72, 72);
  }
  if (frame.wings) for (const side of [-1, 1]) {
    g.save();
    g.translate(x, y);
    g.scale(side, 1);
    for (let i = 0; i < 4; i += 1) {
      g.beginPath();
      g.moveTo(21, 9 - i * 5);
      g.quadraticCurveTo(33 - i, 6 - i * 7, 34 - i * 1.5, -6 - i * 7);
      g.quadraticCurveTo(27, -3 - i * 6, 20, 3 - i * 5);
      g.closePath();
      g.fillStyle = metal(20, -20, 34, 10);
      g.fill();
      g.strokeStyle = "rgba(50, 30, 5, 0.55)";
      g.lineWidth = 0.6;
      g.stroke();
    }
    g.restore();
  }
  if (frame.laurel) for (const side of [-1, 1]) for (let i = 0; i < 6; i += 1) {
    const turn = Math.PI / 2 - side * (0.55 + i * 0.36);
    g.save();
    g.translate(x + Math.cos(turn) * (r + 6.5), y + Math.sin(turn) * (r + 6.5));
    g.rotate(turn - side * 1.1);
    g.beginPath();
    g.ellipse(0, 0, 4.4, 1.8, 0, 0, Math.PI * 2);
    g.fillStyle = frame.laurel;
    g.fill();
    g.strokeStyle = "rgba(20, 12, 4, 0.5)";
    g.lineWidth = 0.5;
    g.stroke();
    g.restore();
  }

  // Behind the head: plain dusk at first, then your class's colour, then light.
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.clip();
  const back = g.createRadialGradient(x, y - 6, 2, x, y, r);
  back.addColorStop(0, level >= 5 ? tint : "#5d4c36");
  back.addColorStop(1, "#1d150e");
  g.fillStyle = back;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  for (let i = 0; i < (frame.rays || 0); i += 1) {
    const turn = (i / frame.rays) * Math.PI * 2;
    g.beginPath();
    g.moveTo(x, y - 3);
    g.lineTo(x + Math.cos(turn) * 30, y - 3 + Math.sin(turn) * 30);
    g.lineTo(x + Math.cos(turn + 0.11) * 30, y - 3 + Math.sin(turn + 0.11) * 30);
    g.fillStyle = "rgba(255, 232, 160, 0.34)";
    g.fill();
  }
  const look = lookFromPlayer();
  const plan = PERSON_PLANS[look.raceId] || PERSON_PLANS.human;
  const tall = HEIGHT_SCALE[look.height] || 1;
  const head = personGeometry(plan, look);
  const close = 11.5 / (head.headR * tall);
  try {
    withContext(g, () => {
      ctx.translate(x, y - 1 - head.headY * tall * close);
      ctx.scale(close, close);
      drawHeroFigure(0, 0, "down", 0, { still: true, look: { ...look, weapon: "none", shield: null, offhand: null, gear: { ...look.gear, pack: null, ranged: null, quiver: null } } });
    });
  } catch (error) {
    console.error("Could not draw the portrait", error);
  }
  // You look how you feel.
  if (health <= 0.66) {
    const marks = health <= 0.34 ? [[-9, 1, -3, 6], [-7, -1, -1, 4], [4, -6, 9, 0], [5, 5, 10, 3]] : [[-8, 1, -3, 5], [5, -4, 9, 0]];
    for (const [x0, y0, x1, y1] of marks) {
      g.beginPath();
      g.moveTo(x + x0, y + y0);
      g.lineTo(x + x1, y + y1);
      g.strokeStyle = "rgba(150, 24, 18, 0.85)";
      g.lineWidth = 1;
      g.stroke();
    }
    const edge = g.createRadialGradient(x, y, r * 0.5, x, y, r);
    edge.addColorStop(0, "rgba(160, 20, 14, 0)");
    edge.addColorStop(1, `rgba(160, 20, 14, ${health <= 0.34 ? 0.85 : 0.45})`);
    g.fillStyle = edge;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.restore();

  // The frame, and round it how far you've come towards the next level.
  const ring = (radius, width, style, from = 0, to = Math.PI * 2) => {
    g.beginPath();
    g.arc(x, y, radius, from, to);
    g.lineWidth = width;
    g.strokeStyle = style;
    g.stroke();
  };
  ring(r + 1.5, 6, "#140d07");
  ring(r + 1.5, 4.6, metal(x - r, y - r, x + r, y + r));
  if (level >= 5) ring(r - 0.4, 0.8, frame.light);
  const floor = xpThresholds[level - 1] || 0;
  const share = level < xpThresholds.length - 1 ? clamp((player.xp - floor) / Math.max(1, nextLevelXp(level) - floor), 0, 1) : 1;
  ring(r + 5.2, 2, "rgba(12, 8, 4, 0.8)");
  if (share > 0) ring(r + 5.2, 1.7, share >= 0.9 ? "#d8f0ff" : "#7fbfe8", -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share);

  for (let i = 0; i < level; i += 1) {
    const turn = -Math.PI / 2 + (i - (level - 1) / 2) * Math.min(0.42, 4.5 / level);
    const at = [x + Math.cos(turn) * (r + 1.5), y + Math.sin(turn) * (r + 1.5)];
    g.beginPath();
    g.arc(...at, 1.35, 0, Math.PI * 2);
    g.fillStyle = frame.light;
    g.fill();
    g.strokeStyle = frame.dark;
    g.lineWidth = 0.6;
    g.stroke();
  }
  for (let i = 0; i < (frame.gems || 0); i += 1) {
    const turn = -Math.PI / 2 + (i - (frame.gems - 1) / 2) * 0.62;
    g.save();
    g.translate(x + Math.cos(turn) * (r + 2), y + Math.sin(turn) * (r + 2));
    g.rotate(turn + Math.PI / 4);
    g.fillStyle = tint;
    g.fillRect(-2.3, -2.3, 4.6, 4.6);
    g.fillStyle = "rgba(255, 255, 255, 0.55)";
    g.fillRect(-2.3, -2.3, 2.3, 2.3);
    g.strokeStyle = frame.light;
    g.lineWidth = 0.8;
    g.strokeRect(-2.3, -2.3, 4.6, 4.6);
    g.restore();
  }
  if (frame.crown) {
    g.beginPath();
    g.moveTo(x - 11, 13);
    g.lineTo(x - 12, 3);
    g.lineTo(x - 5.5, 7.5);
    g.lineTo(x, 0.8);
    g.lineTo(x + 5.5, 7.5);
    g.lineTo(x + 12, 3);
    g.lineTo(x + 11, 13);
    g.quadraticCurveTo(x, 10, x - 11, 13);
    g.fillStyle = metal(x - 10, 1, x + 10, 14);
    g.fill();
    g.strokeStyle = "#4a3008";
    g.lineWidth = 0.9;
    g.stroke();
    for (const [gx, gy] of [[-7, 9.4], [0, 8], [7, 9.4]]) {
      g.beginPath();
      g.arc(x + gx, gy, 1.3, 0, Math.PI * 2);
      g.fillStyle = tint;
      g.fill();
    }
  }
}

// ------------------------------------------------------------------ Keeping it true

const SKY = [
  ["Before Dawn", "moon"], ["Early Morning", "rise"], ["Late Morning", "sun"], ["Afternoon", "sun"], ["Evening", "rise"], ["Night", "moon"],
];
const SKY_ART = {
  moon: `<path d="M15 3a9 9 0 1 0 6 14A8 8 0 0 1 15 3z"/>`,
  sun: `<circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2"/>`,
  rise: `<path d="M6 17a6 6 0 0 1 12 0z"/><path d="M1 20.500h22M12 5v3M3.500 9l2 2M20.500 9l-2 2"/>`,
};
const skyIcon = document.createElement("span");
skyIcon.id = "skyIcon";
skyIcon.setAttribute("role", "img");
document.querySelector(".world-panel header > div").after(skyIcon);

const arrowCount = document.createElement("i");
arrowCount.className = "arrow-count";
document.getElementById("worldAttackButton").append(arrowCount);
const kitPurse = document.createElement("span");
kitPurse.id = "kitPurse";
document.querySelector("#kitPanel header").insertBefore(kitPurse, document.querySelector("#kitPanel header > button"));
const tempHealth = document.createElement("i");
tempHealth.id = "healthTemp";
ui.healthFill.after(tempHealth);
const tempText = document.createElement("span");
tempText.className = "temp-hp";
ui.hpMax.after(tempText);

const glance = { key: "", gold: null, frame: null, sky: "" };

function tellSky() {
  const label = worldTimeLabel();
  if (glance.sky === label) return;
  glance.sky = label;
  const kind = SKY.find(([name]) => name === label)?.[1] || "sun";
  skyIcon.className = kind;
  skyIcon.title = label;
  skyIcon.setAttribute("aria-label", label);
  skyIcon.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${SKY_ART[kind]}</svg>`;
}

// Something you've earned and haven't picked yet.
const choiceWaiting = () => !!player.record && !!(improvementOwed() || magicChoicesPending() || subclassOwed() || choicesOpen());

function refreshGlance() {
  const health = player.maxHp ? player.hp / player.maxHp : 1;
  const band = health <= 0.34 ? "low" : health <= 0.66 ? "hurt" : "well";
  ui.healthFill.parentElement.dataset.band = band;
  const temp = player.tempHp || 0;
  tempHealth.style.width = `${clamp(temp / Math.max(1, player.maxHp), 0, 1) * 100}%`;
  tempText.textContent = temp ? ` +${temp}` : "";

  if (player.gold !== glance.gold) {
    const change = player.gold - glance.gold;
    const first = glance.gold === null;
    glance.gold = player.gold;
    heroPurse.querySelector(".purse-gold b").textContent = grandly(player.gold);
    kitPurse.innerHTML = `<b>${grandly(player.gold)}</b> gold`;
    if (!first && change) {
      const note = heroPurse.querySelector(".purse-gold i");
      note.textContent = `${change > 0 ? "+" : "−"}${grandly(Math.abs(change))}`;
      note.className = "";
      void note.offsetWidth;
      note.className = change > 0 ? "gain" : "loss";
    }
  }
  heroPurse.querySelector(".purse-ac b").textContent = player.ac;
  const ranged = getEquippedItem("ranged");
  const left = ranged ? ammoLeftFor(ranged) : null;
  arrowCount.textContent = left ?? "";
  arrowCount.title = left === null ? "" : `${left} shots left for your ${ranged.name}`;
  arrowCount.classList.toggle("low", left !== null && left <= 5);
  document.body.classList.toggle("choice-waiting", choiceWaiting());

  const frame = frameAt(player.level);
  const key = `${player.level}|${player.xp}|${band}|${player.classId}|${JSON.stringify(lookFromPlayer())}`;
  if (key === glance.key) return;
  glance.key = key;
  paintHeroPortrait();
  const next = frameAfter(player.level);
  heroPortrait.title = `${frame.name} frame, level ${player.level}.${next ? ` ${next.name} at level ${next.from}.` : ""} Opens your character sheet`;
  heroPortrait.setAttribute("aria-label", `${player.name}, level ${player.level}. Open your character sheet`);
  if (glance.frame && glance.hero === player.record && player.level >= frame.from && FRAMES.indexOf(frame) > FRAMES.indexOf(glance.frame)) {
    logEvent("Portrait", `Your portrait has a new frame: ${frame.name}.`);
    heroPortrait.classList.remove("raised");
    void heroPortrait.offsetWidth;
    heroPortrait.classList.add("raised");
  }
  glance.frame = frame;
  glance.hero = player.record;
}

{
  const baseHud = updateHud;
  updateHud = function updateHudAtAGlance(...args) {
    baseHud(...args);
    refreshGlance();
    tellSky();
  };
  const baseTick = tickWorldClock;
  tickWorldClock = function tickClockAndSky(delta) {
    baseTick(delta);
    tellSky();
  };
  const baseSheet = renderSheet;
  renderSheet = function renderSheetWithFrame(...args) {
    baseSheet(...args);
    const frame = frameAt(player.level);
    const next = frameAfter(player.level);
    const line = document.createElement("p");
    line.className = "sheet-sub sheet-frame";
    line.textContent = `${frame.name} portrait frame${next ? `. ${next.name} at level ${next.from}` : ", the last and finest"}`;
    document.querySelector(".sheet-title")?.append(line);
  };
}
