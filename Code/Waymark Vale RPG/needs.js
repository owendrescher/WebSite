"use strict";
// Food, water and sleep, and your companions' faces under your own.
// Needs run slowly: a meal and a full waterskin a day is plenty. Neglect costs you
// comfort first, and only after a long while a level of exhaustion.

// Shelved for now. Turn this back on and hunger, thirst, tiredness and exhaustion all return
// where they left off; while it's off, food still mends you and nothing wears you down.
const NEEDS_ON = false;
const CONTENT = Object.freeze({ food: 90, water: 90, rest: 90 });
if (!NEEDS_ON) Object.defineProperty(player, "exhaustion", { get: () => 0, set() {}, enumerable: true, configurable: true });

const NEEDS = {
  food: { label: "Food", lasts: 60 * 60, words: ["Starving", "Hungry", "Peckish", "Fed", "Well fed"], color: "#d59a4e", icon: "M7 2h2v7h1V2h2v8c0 2-1 3-2 3.300V22H8v-8.700C7 13 6 12 6 10V2zM16 2c3 1 4 5 3 11h-1v9h-2z" },
  water: { label: "Water", lasts: 48 * 60, words: ["Parched", "Thirsty", "Dry", "Watered", "Refreshed"], color: "#6fb0d8", icon: "M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z" },
  rest: { label: "Rest", lasts: 36 * 60, words: ["Spent", "Tired", "Flagging", "Rested", "Fresh"], color: "#a795d6", icon: "M14 2a10 10 0 1 0 8 14A9 9 0 0 1 14 2z" },
};
const needsWord = (key, value) => NEEDS[key].words[value <= 0 ? 0 : value < 20 ? 1 : value < 45 ? 2 : value < 85 ? 3 : 4];

// How far a mouthful goes, and what it does for a thirst.
const FEEDS = { rations: 60, country_loaf: 45, sweet_roll: 15, hardtack: 18, dried_meat: 18, smoked_fish: 25, wheel_cheese: 60, honey_jar: 25, apple_bundle: 22, wine_bottle: 5, rat_stick: 10, venison: 25, game_meat: 18, wolf_haunch: 15, boar_ribs: 28, bear_steak: 32 };
const QUENCHES = { wine_bottle: 30, apple_bundle: 12, rations: -4, hardtack: -5, dried_meat: -6, smoked_fish: -5 };

defineThing("consumable", "food", [
  ["country_loaf", "Country Loaf", "bread", 2, 1, "#c98f4b", "A thick crust and a soft middle.", { heal: [1, 4, 0] }],
  ["sweet_roll", "Sweet Roll", "bread", 1, 0.2, "#e0b26a", "Let nobody steal it.", { heal: [1, 2, 0] }],
]);

function heroNeeds() {
  if (!NEEDS_ON) return { ...CONTENT };
  const gear = gearOf();
  gear.needs ||= { food: 90, water: 90, rest: 90, food0: 0, water0: 0, rest0: 0 };
  return gear.needs;
}

let needsHudKey = "";
function needsChanged(minutes) {
  if (!NEEDS_ON) return;
  const needs = heroNeeds();
  for (const key of Object.keys(NEEDS)) {
    const before = needs[key];
    // On a long haul somebody hands round bread and water.
    const floor = minutes > 9 * 60 ? Math.min(before, 40) : 0;
    needs[key] = clamp(before - (minutes / NEEDS[key].lasts) * 100, floor, 100);
    if (needs[key] > 0) needs[`${key}0`] = 0;
    else {
      needs[`${key}0`] += minutes;
      // A first level at once, then one a day, and never enough on its own to kill you.
      if (before > 0 || needs[`${key}0`] >= 24 * 60) {
        needs[`${key}0`] = 0;
        if ((player.exhaustion || 0) < 3) {
          player.exhaustion = (player.exhaustion || 0) + 1;
          logEvent("Exhaustion", `${NEEDS[key].words[0]}. You're at exhaustion level ${player.exhaustion}. ${exhaustionText(player.exhaustion)}`);
        }
      }
    }
    if (before >= 20 && needs[key] < 20 && needs[key] > 0) logEvent("Needs", { food: "You're hungry. You heal less from a short rest until you eat.", water: "You're thirsty. You'll walk a little slower until you drink.", rest: "You're tired. You'll be slower off the mark in a fight until you sleep." }[key]);
  }
  drawNeeds();
}

function exhaustionText(level) {
  return ["", "Disadvantage on ability checks.", "Your speed is halved as well.", "Disadvantage on attacks and saving throws as well.", "Every step costs you.", "You can barely move."][Math.min(5, level)] || "";
}

function drawNeeds() {
  if (!NEEDS_ON) return;
  const needs = heroNeeds();
  const level = player.exhaustion || 0;
  const key = `${Object.keys(NEEDS).map((id) => Math.round(needs[id] / 2)).join()}|${level}`;
  if (key === needsHudKey) return;
  needsHudKey = key;
  document.getElementById("heroNeeds").innerHTML = Object.entries(NEEDS).map(([id, need]) => {
    const word = needsWord(id, needs[id]);
    return `<span class="${needs[id] < 20 ? "low" : ""}" title="${need.label}: ${word}" aria-label="${need.label}: ${word}" style="--need:${need.color};--full:${Math.round(needs[id])}%"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${need.icon}"/></svg><i></i></span>`;
  }).join("") + (level ? `<b class="exhausted" title="${exhaustionText(level)} A long rest, fed and watered, takes one level away.">Exhausted ${level}</b>` : "");
}

function feedHero({ food = 0, water = 0, rest = 0 }) {
  if (!NEEDS_ON) return;
  const needs = heroNeeds();
  needs.food = clamp(needs.food + food, 0, 100);
  needs.water = clamp(needs.water + water, 0, 100);
  needs.rest = clamp(needs.rest + rest, 0, 100);
  drawNeeds();
}

const isFood = (item) => item && itemCatalog[item.id]?.cat === "food";

function eatItem(item, quiet = false) {
  if (!NEEDS_ON) return eatToMend(item);
  const needs = heroNeeds();
  const food = FEEDS[item.id] ?? 15;
  const drinkable = (QUENCHES[item.id] || 0) > 5;
  if (needs.food > 95 && player.hp >= player.maxHp && !(drinkable && needs.water < 90)) {
    if (!quiet) kitSay("You couldn't manage another bite.");
    return false;
  }
  const healed = item.heal ? Math.min(player.maxHp - player.hp, rollDicePlain(item.heal[0], item.heal[1]) + (item.heal[2] || 0)) : 0;
  player.hp += Math.max(0, healed);
  removeInventoryItem(item.uid);
  feedHero({ food, water: QUENCHES[item.id] || 0 });
  if (!quiet) {
    logEvent("Food", `${item.name}. ${needsWord("food", needs.food)}${healed > 0 ? `, and ${healed} HP better` : ""}.`);
    fxFloat?.("Munch", NEEDS.food.color, player.x, player.y - 58, 13);
  }
  updateHud();
  return true;
}

// With hunger shelved, a bite to eat is simply a small way to heal.
function eatToMend(item) {
  if (player.hp >= player.maxHp) {
    kitSay("You're not hurt. Save it for when you are.");
    return false;
  }
  const bite = item.heal ? rollDicePlain(item.heal[0], item.heal[1]) + (item.heal[2] || 0) : 1 + Math.round((FEEDS[item.id] ?? 15) / 15);
  const healed = Math.min(player.maxHp - player.hp, Math.max(1, bite));
  player.hp += healed;
  removeInventoryItem(item.uid);
  logEvent("Food", `${item.name}, and ${healed} HP better.`);
  fxFloat?.("Munch", NEEDS.food.color, player.x, player.y - 58, 13);
  updateHud();
  return true;
}

const waterskins = () => player.inventory.filter((item) => item.id === "waterskin");
const skinSips = (item) => item.sips ?? 4;

function drinkFromSkin(quiet = false) {
  if (!NEEDS_ON) {
    if (!quiet) kitSay("You take a sip. You don't need to keep an eye on water for now.");
    return false;
  }
  const skin = waterskins().find((item) => skinSips(item) > 0);
  if (!skin) {
    if (!quiet) kitSay("Your waterskin is empty. Fill it at a well, a stream or an inn.");
    return false;
  }
  if (heroNeeds().water > 95) {
    if (!quiet) kitSay("You're not thirsty.");
    return false;
  }
  skin.sips = skinSips(skin) - 1;
  feedHero({ water: 30 });
  if (!quiet) logEvent("Water", `You drink. ${skin.sips ? `${skin.sips} good ${skin.sips === 1 ? "drink" : "drinks"} left` : "The waterskin is empty"}.`);
  return true;
}

// ------------------------------------------------------------------ Water to be had

let waterSpot = null;
function nearbyWater() {
  if (!NEEDS_ON || gameMode !== "world" || combatState || activeNpc || activeSite || player.moving) return null;
  if (heroNeeds().water > 85 && !waterskins().some((item) => skinSips(item) < 4)) return null;
  for (const key of visibleChunkKeys) for (const prop of chunks.get(key)?.lifeProps || []) if ((prop.kind === "well" || prop.kind === "fountain") && Math.hypot(prop.x - player.x, prop.y - player.y) < TILE * 1.8) return prop.kind;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (terrainAtWorld(player.x + dx * TILE, player.y + dy * TILE) === "water") return "stream";
  return null;
}

function drinkAtSpot() {
  feedHero({ water: 100 });
  for (const skin of waterskins()) skin.sips = 4;
  logEvent("Water", `You drink your fill at the ${waterSpot}${waterskins().length ? ", and top up your waterskin" : ""}.`);
  fxBurst(player.x, player.y - 14, ["#8fd0f0", "#d9f2ff"], 12, 46);
  showPrompt("That's better.");
  waterSpot = null;
  updateHud();
}

{
  const baseNear = updateNearestNpc;
  updateNearestNpc = function updateNearestAndWater() {
    baseNear();
    waterSpot = null;
    if (!ui.prompt.classList.contains("hidden") && !/drink/.test(ui.prompt.textContent)) return;
    waterSpot = nearbyWater();
    if (waterSpot) showPrompt(`Space: drink from the ${waterSpot}`);
  };
  const baseInteract = interactWithNearestOrActive;
  interactWithNearestOrActive = function interactOrDrink() {
    if (waterSpot && !currentSite && !nearestNpc && !minigame && !lootState && !worldMapOpen) return drinkAtSpot();
    return baseInteract();
  };

  const baseUse = useInventoryItem;
  useInventoryItem = function useOrEat(uid, options = {}) {
    const item = inventoryItemByUid(uid);
    if (item && !combatState) {
      if (item.id === "waterskin") return void drinkFromSkin();
      if (isFood(item)) return void eatItem(item);
    }
    return baseUse(uid, options);
  };
  const baseMeta = itemMetaText;
  itemMetaText = function itemMetaWithNeeds(item) {
    const base = baseMeta(item);
    if (NEEDS_ON && item.id === "waterskin") return `${base ? `${base} | ` : ""}${skinSips(item)} of 4 drinks`;
    if (NEEDS_ON && itemCatalog[item.id]?.cat === "food") return `${base ? `${base} | ` : ""}${(FEEDS[item.id] ?? 15) >= 40 ? "A good meal" : "A snack"}`;
    return base;
  };

  const baseTime = advanceWorldTime;
  advanceWorldTime = function advanceWorldTimeAndNeeds(minutes) {
    baseTime(minutes);
    if (player.record || player.inventory.length) needsChanged(minutes);
  };

  // Sleep only does its work on a full stomach.
  const baseLong = restoreOnLongRest;
  restoreOnLongRest = function restoreOnLongRestFed() {
    const needs = heroNeeds();
    const before = player.exhaustion || 0;
    baseLong();
    if (before && (needs.food <= 0 || needs.water <= 0)) {
      player.exhaustion = before;
      logEvent("Rest", "You sleep, but empty as you are it doesn't shift the exhaustion.");
    }
  };
  const baseLongRest = longRest;
  longRest = function longRestWithSupper(options = {}) {
    if (!NEEDS_ON) return baseLongRest();
    const ate = options.fed ? [] : supper();
    baseLongRest();
    const bed = options.fed || countInventoryItems("bedroll") > 0;
    heroNeeds().rest = bed ? 100 : 80;
    drawNeeds();
    if (ate.length) logEvent("Camp", `Before sleep: ${ate.join(", ")}.`);
    if (!bed) logEvent("Camp", "The ground is hard. A bedroll would help.");
  };
  const baseShort = shortRest;
  shortRest = function shortRestWithNeeds() {
    const hungry = heroNeeds().food < 20;
    const before = player.hp;
    baseShort();
    if (hungry && player.hp > before + 1) {
      player.hp = before + Math.ceil((player.hp - before) / 2);
      logEvent("Rest", "You're too hungry to mend properly, and heal half as much.");
      updateHud();
    }
    feedHero({ rest: 10 });
  };

  const baseDerive = syncPlayerDerived;
  syncPlayerDerived = function syncPlayerDerivedWithNeeds() {
    baseDerive();
    if (NEEDS_ON && player.gear?.needs && player.gear.needs.water < 20) player.speed = Math.max(5, player.speed - 5);
  };
}

// Eats and drinks what you need from the pack before turning in: the plainest food first.
function supper() {
  const had = [];
  const needs = heroNeeds();
  for (let i = 0; i < 4 && needs.food < 60; i += 1) {
    const meal = player.inventory.filter((item) => isFood(item) && item.id !== "wine_bottle").sort((a, b) => Math.abs((FEEDS[a.id] ?? 15) - (100 - needs.food)) - Math.abs((FEEDS[b.id] ?? 15) - (100 - needs.food)) || a.value - b.value)[0];
    if (!meal || !eatItem(meal, true)) break;
    had.push(meal.name.toLowerCase());
  }
  for (let i = 0; i < 4 && needs.water < 60 && drinkFromSkin(true); i += 1) if (!had.includes("water")) had.push("water");
  return had;
}

function serveHero(npc, entry) {
  if (entry.serve === "meal") {
    feedHero({ food: 75, water: 35 });
    player.hp = Math.min(player.maxHp, player.hp + 2);
    player.tempHp = Math.max(player.tempHp || 0, 2 + Math.floor(player.level / 2));
    ui.npcText.textContent = `${npc.name} sets a hot plate in front of you. "Get that down you." You feel steadier for it: ${player.tempHp} temporary HP.`;
  } else if (entry.serve === "ale") {
    feedHero({ water: 30 });
    ui.npcText.textContent = `${npc.name} slides a mug across. "Mind the foam."`;
  } else {
    feedHero({ food: 60, water: 100 });
    for (const skin of waterskins()) skin.sips = 4;
    longRest({ fed: true });
    saveGame();
    ui.npcText.textContent = `You sleep like a stone, and wake to bread and eggs. ${NEEDS_ON ? `${npc.name} has filled your waterskin. ` : ""}"${worldTimeLabel() === "Night" ? "You've slept the day round" : "Slept well"}, I hope."`;
  }
}

// ------------------------------------------------------------------ Companions under your own panel

const partyHud = document.getElementById("partyHud");
let partyHudKey = "";
let partyHudAt = 0;

function drawPartyHud(force = false) {
  const now = performance.now();
  if (!force && now - partyHudAt < 200) return;
  partyHudAt = now;
  const list = party();
  const key = list.map((comp) => `${comp.id}:${comp.name}`).join("|");
  if (key !== partyHudKey) {
    partyHudKey = key;
    partyHud.replaceChildren(...list.map((comp) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "party-row";
      row.innerHTML = `<canvas aria-hidden="true"></canvas><span class="party-name"></span><span class="party-hp"></span><span class="party-bar"><i></i></span>`;
      row.querySelector(".party-name").textContent = comp.name;
      row.title = `Talk to ${comp.name}`;
      row.addEventListener("click", () => {
        const now = party().find((other) => other.id === comp.id);
        if (now && !combatState && !activeNpc && !activeSite) openCompanion(now);
        row.blur();
      });
      return row;
    }));
    requestAnimationFrame(paintPartyFaces);
  }
  list.forEach((comp, i) => {
    const row = partyHud.children[i];
    if (!row) return;
    const text = comp.hp > 0 ? `${Math.ceil(comp.hp)}/${comp.maxHp}` : "Down";
    const hp = row.querySelector(".party-hp");
    if (hp.textContent !== text) {
      hp.textContent = text;
      row.querySelector("i").style.width = `${clamp(comp.hp / comp.maxHp, 0, 1) * 100}%`;
      row.classList.toggle("low", comp.hp / comp.maxHp <= 0.34);
      row.classList.toggle("hurt", comp.hp / comp.maxHp <= 0.66);
      row.classList.toggle("down", comp.hp <= 0);
    }
  });
}

function paintPartyFaces() {
  party().forEach((comp, i) => {
    const face = partyHud.children[i]?.querySelector("canvas");
    if (face) paintFace(face, faceOf(comp));
  });
}

function paintFace(canvasEl, draw) {
  if (!draw) return;
  const scale = pixelScale();
  Object.assign(canvasEl, { width: 34 * scale, height: 34 * scale });
  const g = canvasEl.getContext("2d");
  try {
    withContext(g, () => {
      ctx.scale(scale, scale);
      ctx.translate(17, 34);
      ctx.scale(0.88, 0.88);
      draw(0);
    });
  } catch (error) {
    console.error("Could not draw a face", error);
  }
}

{
  const baseHud = updateHud;
  updateHud = function updateHudWithParty(...args) {
    baseHud(...args);
    drawNeeds();
    drawPartyHud(true);
  };
  const baseTick = tickWorldClock;
  tickWorldClock = function tickClockAndParty(delta) {
    baseTick(delta);
    drawPartyHud();
  };
}
