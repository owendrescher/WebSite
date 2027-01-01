"use strict";
// Skill situations placed around the world. Each one is a small scene with a few
// approaches, so all 18 skills get used somewhere other than a menu.

const SITE_DEFS = [
  {
    id: "sluice_gate", kind: "gate", title: "The Rusted Sluice Gate", want: "water", distance: 16,
    text: "An iron sluice gate has rusted shut. Something bright glints in the dry channel behind it.",
    options: [
      { label: "Force it open", skill: "athletics", dc: 14, tags: ["heavy"], ok: "The gate shrieks and gives. A forgotten pouch lies in the silt.", fail: "Your grip slips and you wrench your shoulder.", reward: { gold: 12, xp: 40 }, penalty: { damage: [1, 4] } },
      { label: "Work out the mechanism", skill: "investigation", dc: 15, tags: ["craft"], ok: "A hidden counterweight does the work. You collect the pouch without a scratch.", fail: "The gears defeat you for now.", reward: { gold: 12, xp: 40 } },
    ],
  },
  {
    id: "fallen_log", kind: "log", title: "The Fallen Log", want: "water", distance: 24,
    text: "A mossy log spans the water to a little island, where someone has left a tied bundle.",
    options: [
      { label: "Balance across", skill: "acrobatics", dc: 12, ok: "You dance across the slick bark and claim the bundle.", fail: "Your feet go out from under you and the river takes its toll.", reward: { gold: 10, xp: 30, item: "healing_potion" }, penalty: { damage: [1, 4] } },
      { label: "Wade through the current", skill: "athletics", dc: 15, ok: "You shoulder through the current and back again.", fail: "The current slams you against the bank.", reward: { gold: 10, xp: 30 }, penalty: { damage: [1, 6] } },
    ],
  },
  {
    id: "strongbox", kind: "box", title: "The Abandoned Strongbox", distance: 20,
    text: "A padlocked strongbox sits under a tarp. The keyhole has a suspicious scratch around it.",
    options: [
      { label: "Pick the lock", skill: "sleight", dc: 13, ok: "A quiet click. You ease past the needle trap and open the lid.", fail: "A needle snaps out and pricks your thumb.", reward: { gold: 16, xp: 40 }, trap: { save: "con", dc: 12, tags: ["poison"], damage: [1, 6], type: "poison", text: "Poison" } },
      { label: "Smash it open", skill: "athletics", dc: 16, tags: ["heavy"], ok: "The hinges give. Half the coins are bent, but they still spend.", fail: "The box doesn't budge.", reward: { gold: 8, xp: 30 } },
    ],
  },
  {
    id: "bandit_camp", kind: "camp", title: "The Sleeping Bandit", distance: 30,
    text: "A bandit snores by a dying fire, a heavy purse beside one boot.",
    options: [
      { label: "Creep in and take it", skill: "stealth", dc: 13, ok: "You lift the purse and vanish without a sound.", fail: "A twig snaps. The bandit is up with a blade in hand!", reward: { gold: 18, xp: 50 }, fight: { kind: "Bandit", hp: 11, ac: 12, attack: 3, damage: [1, 6, 2], xp: 40 } },
      { label: "Wake them with a story", skill: "deception", dc: 15, ok: "You swear the watch is coming. They bolt, and leave the purse behind.", fail: "They don't buy it, and draw steel.", reward: { gold: 18, xp: 50 }, fight: { kind: "Bandit", hp: 11, ac: 12, attack: 3, damage: [1, 6, 2], xp: 40 } },
    ],
  },
  {
    id: "rune_well", kind: "well", title: "The Warded Well", distance: 13,
    text: "Runes circle the lip of an old well, faintly warm. Something below is humming.",
    options: [
      { label: "Decipher the ward", skill: "arcana", dc: 13, ok: "You speak the closing phrase. The hum dies, and a sealed vial floats up.", fail: "The runes flare and bite at your mind.", reward: { xp: 45, item: "healing_potion" }, trap: { save: "wis", dc: 12, tags: ["magic"], damage: [1, 6], type: "psychic", text: "Psychic backlash" } },
    ],
  },
  {
    id: "grave_marker", kind: "grave", title: "The Weathered Grave Marker", distance: 18,
    text: "A carved stone from an older age. The name has almost worn away.",
    options: [
      { label: "Place the old script", skill: "history", dc: 12, tags: ["stone"], ok: "It marks a founder of the vale, and the mason's sign points to coin buried at its foot.", fail: "The script means nothing to you yet.", reward: { gold: 9, xp: 35 } },
      { label: "Say the proper rites", skill: "religion", dc: 14, ok: "You honor the old rites. The earth settles, and you feel watched over.", fail: "The words feel wrong in your mouth.", reward: { xp: 35, heal: 4 } },
    ],
  },
  {
    id: "ransacked_cart", kind: "cart", title: "The Ransacked Cart", distance: 15,
    text: "A cart lies tipped on its side, its cargo scattered. Everyone assumes bandits.",
    options: [
      { label: "Piece together what happened", skill: "investigation", dc: 12, ok: "The tracks are staged. The driver hid the strongbox money in a false floor, and you find it.", fail: "You turn up nothing but splinters.", reward: { gold: 14, xp: 35 } },
      { label: "Scan the wreck for anything shiny", skill: "perception", dc: 15, ok: "A glint under the axle: a dropped coin purse.", fail: "Just dust and mud.", reward: { gold: 7, xp: 25 } },
    ],
  },
  {
    id: "herb_patch", kind: "herbs", title: "The Herb Patch", distance: 22,
    text: "Two plants grow tangled together. One is moonmint. The other looks nearly the same, and it stings.",
    options: [
      { label: "Pick out the moonmint", skill: "nature", dc: 12, ok: "You know the leaf by its underside, and gather a good handful for a draught.", fail: "Wrong leaf. Your hand blisters.", reward: { xp: 30, item: "healing_potion" }, trap: { save: "con", dc: 11, tags: ["poison"], damage: [1, 4], type: "poison", text: "Nettle poison" } },
      { label: "Judge it as a healer would", skill: "medicine", dc: 14, ok: "You find the medicinal one by smell and prepare it properly.", fail: "You can't tell them apart.", reward: { xp: 30, item: "healing_potion" } },
    ],
  },
  {
    id: "forgotten_shrine", kind: "shrine", title: "The Forgotten Shrine", distance: 26,
    text: "Moss covers a roadside shrine. The offering bowl is empty, and the god's symbol is half lost.",
    options: [
      { label: "Name the god and tend the shrine", skill: "religion", dc: 12, ok: "You name the old god and clear the moss. Warmth floods through you.", fail: "You can't place the symbol, and nothing stirs.", reward: { xp: 40, heal: 99 } },
    ],
  },
  {
    id: "bell_goat", kind: "goat", title: "The Runaway Bell Goat", distance: 19,
    text: "A goat with a brass bell is stamping and wild-eyed. Its owner has offered a reward.",
    options: [
      { label: "Calm it down", skill: "animal", dc: 12, tags: ["smallBeast"], ok: "You speak low and steady. It butts your hand and follows you home for the reward.", fail: "It kicks you in the shin and bolts.", reward: { gold: 10, xp: 30 }, penalty: { damage: [1, 4] } },
      { label: "Tackle it", skill: "athletics", dc: 15, ok: "You pin it, furious and bleating. The owner pays up.", fail: "You land in the mud. The goat looks pleased.", reward: { gold: 6, xp: 25 } },
    ],
  },
  {
    id: "peddler_game", kind: "peddler", title: "The Peddler's Dice Game", distance: 14,
    text: "A smiling peddler invites you to a friendly game of bones. Three gold to play.",
    options: [
      { label: "Watch their face", skill: "insight", dc: 13, ok: "You catch the tell and call it. Red-faced, they pay you to keep quiet.", fail: "They seem honest. You play, and lose your stake.", reward: { gold: 9, xp: 35 }, penalty: { gold: 3 } },
      { label: "Inspect the dice", skill: "investigation", dc: 15, ok: "One die is weighted. You show the crowd and collect the pot.", fail: "They look fine to you. You play, and lose your stake.", reward: { gold: 12, xp: 35 }, penalty: { gold: 3 } },
    ],
  },
  {
    id: "wounded_traveler", kind: "traveler", title: "The Wounded Traveler", distance: 12,
    text: "A traveler slumps against a marker stone, a badly wrapped gash on one leg.",
    options: [
      { label: "Dress the wound", skill: "medicine", dc: 11, ok: "You clean and bind it. They press their last coins on you, weeping with thanks.", fail: "The bleeding slows, but they'll need a real healer. They limp away.", reward: { gold: 8, xp: 35, reputation: 1 } },
      { label: "Give them a healing potion", free: true, needsItem: "healing_potion", ok: "They drink it and the color comes back. \"I won't forget this.\"", reward: { gold: 12, xp: 35, reputation: 1 } },
    ],
  },
  {
    id: "quiet_thicket", kind: "thicket", title: "The Quiet Thicket", distance: 21,
    text: "The birds have gone silent. The path through this thicket looks a little too inviting.",
    options: [
      { label: "Search the undergrowth", skill: "perception", dc: 13, passive: true, ok: "A snare wire, and beyond it the poacher's stash.", fail: "The wire snaps tight around your ankle!", reward: { gold: 9, xp: 35 }, trap: { save: "dex", dc: 12, damage: [1, 6], text: "Snare" } },
    ],
  },
  {
    id: "strange_tracks", kind: "tracks", title: "The Strange Tracks", distance: 28,
    text: "Fresh prints leave the road and double back. Someone did not want to be followed.",
    options: [
      { label: "Follow the trail", skill: "survival", dc: 12, tags: ["tracking"], ok: "You follow them to a buried cache under a split oak.", fail: "The trail goes cold on rocky ground.", reward: { gold: 15, xp: 40 } },
      { label: "Read what made them", skill: "nature", dc: 15, ok: "A horse, reshod backward! You work out where they must have been going, and find the cache.", fail: "Something on two legs? Or four? You give up.", reward: { gold: 15, xp: 40 } },
    ],
  },
  {
    id: "toll_keeper", kind: "toll", title: "The Crooked Toll Keeper", distance: 17,
    text: "A surly man has strung a rope across the path and demands five gold for \"the reeve's toll.\" The reeve has never heard of him.",
    options: [
      { label: "Claim you're the reeve's inspector", skill: "deception", dc: 13, ok: "He turns white, hands you the day's takings and runs.", fail: "\"Nice try.\" He laughs, and makes you pay the toll.", reward: { gold: 12, xp: 40 }, penalty: { gold: 5 } },
      { label: "Lean in and tell him to run", skill: "intimidation", dc: 14, size: true, ok: "He takes one look at your face, drops his cashbox and flees.", fail: "He reaches for a club.", reward: { gold: 12, xp: 40 }, fight: { kind: "Toll Keeper", hp: 10, ac: 11, attack: 3, damage: [1, 6, 1], xp: 30 } },
      { label: "Talk him into quitting", skill: "persuasion", dc: 15, ok: "You point out the gallows are worse than an honest trade. He gives the money back to the villagers, and you take a thank-you.", fail: "He shrugs. \"Five gold.\"", reward: { gold: 6, xp: 50, reputation: 1 } },
    ],
  },
  {
    id: "farmer_feud", kind: "farmers", title: "The Feud Over the Fence", distance: 23,
    text: "Two farmers are about to come to blows over a boundary fence, and neighbors are picking sides.",
    options: [
      { label: "Broker a peace", skill: "persuasion", dc: 13, ok: "You find a line they can both live with. They shake on it, and pay you for the trouble.", fail: "They both turn on you. It takes a while to get away.", reward: { gold: 10, xp: 45, reputation: 1 } },
      { label: "Work out who is lying", skill: "insight", dc: 14, ok: "You call out the one who moved the fence. The other pays you gladly.", fail: "They both seem to believe what they're saying.", reward: { gold: 8, xp: 40 } },
      { label: "Yell until they stop", skill: "intimidation", dc: 15, size: true, ok: "Stunned silence. They slink home, and someone pays you to keep it that way.", fail: "Now they're both shouting at you.", reward: { gold: 6, xp: 35, reputation: -1 } },
    ],
  },
  {
    id: "tight_crawl", kind: "crawl", title: "The Collapsed Crawlway", distance: 25, sizeSite: true,
    text: "A narrow gap in collapsed stonework leads to an old cellar. It's tight. How tight depends on you.",
  },
  {
    id: "tavern_stage", kind: "stage", title: "The Tavern Stage", mode: "tavern", tileX: 12.5, tileY: 9.5,
    text: "A little stage by the hearth, and a crowd with drink in hand. They will pay for a good show, and they will let you know about a bad one.",
    options: [
      { label: "Perform for the crowd", skill: "performance", dc: 12, repeat: true, ok: "The room stamps and roars. Coins rain onto the boards.", fail: "Someone throws a heel of bread. Tough crowd.", reward: { goldDice: [2, 6], xp: 15 } },
    ],
  },
  {
    id: "barrow_sentry", kind: "sneak", title: "Past the Sentry", mode: "dungeon", tileX: 9.5, tileY: 8.5,
    text: "Ahead, something stands guard in the next chamber. It hasn't noticed you yet.",
    options: [
      { label: "Sneak up for a surprise attack", skill: "stealth", dc: 13, ok: "You get close without a sound. It never sees you coming!", fail: "Your boot scuffs on stone. Its head snaps around.", ambush: true },
    ],
  },
  {
    id: "barrow_mortar", kind: "rubble", title: "The Loose Mortar", mode: "dungeon", tileX: 4.5, tileY: 4.5,
    text: "This wall doesn't match the others. Fresher mortar, and a draft from somewhere it shouldn't be.",
    options: [
      { label: "Find the hidden catch", skill: "investigation", dc: 13, tags: ["stone"], ok: "A stone turns under your hand, and a niche opens on a small hoard.", fail: "Solid wall, as far as you can tell.", reward: { gold: 20, xp: 50 } },
      { label: "Read the masonry", skill: "history", dc: 14, tags: ["stone"], ok: "Old barrow-builders always hid the tribute behind the third course. So it proves.", fail: "This style is unfamiliar.", reward: { gold: 20, xp: 50 } },
    ],
  },
];

let skillSites = [];
let activeSite = null;
let currentSite = null;

function buildSkillSites() {
  const random = mulberry32(hashString(`${worldSeed}:skill-sites`));
  const placed = [];
  starterSites = [];
  SITE_DEFS.forEach((def, index) => {
    if (def.mode) return;
    const site = { ...def, done: false, failEpoch: null };
    const angle = index * 2.39996 + random() * 0.5;
    const point = findSiteLocation(angle, def.distance, def.want, placed);
    site.x = point.x;
    site.y = point.y;
    site.mode = "world";
    placed.push(point);
    starterSites.push(site);
  });
  refreshSkillSites();
}

function siteTerrainAt(x, y) {
  return baseTerrain(x, y, 0.5, "village");
}

function findSiteLocation(angle, distance, want, placed) {
  const targetX = Math.cos(angle) * distance * TILE;
  const targetY = Math.sin(angle) * distance * TILE;
  let fallback = null;
  // Spiral outward from the target until a clear, sensible spot turns up.
  for (let ring = 0; ring < 48; ring += 1) {
    const samples = Math.max(1, ring * 6);
    for (let step = 0; step < samples; step += 1) {
      const a = (step / samples) * Math.PI * 2;
      const x = snapToTileCenter(targetX + Math.cos(a) * ring * TILE);
      const y = snapToTileCenter(targetY + Math.sin(a) * ring * TILE);
      if (!siteSpotIsClear(x, y, placed)) continue;
      fallback = fallback || { x, y };
      if (want !== "water" || siteHasWaterNearby(x, y)) return { x, y };
    }
  }
  return fallback || { x: targetX, y: targetY };
}

function siteSpotIsClear(x, y, placed) {
  if (Math.hypot(x, y) < TILE * 6) return false;
  for (const other of placed) {
    if (Math.hypot(other.x - x, other.y - y) < TILE * 7) return false;
  }
  for (let oy = -1; oy <= 1; oy += 1) {
    for (let ox = -1; ox <= 1; ox += 1) {
      const terrain = siteTerrainAt(x + ox * TILE, y + oy * TILE);
      if (!terrainIsWalkable(terrain)) return false;
      if (ox === 0 && oy === 0 && ["path", "plaza", "yard", "bridgeH", "bridgeV"].includes(terrain)) return false;
    }
  }
  for (const building of worldModel?.buildings || []) {
    if (x > building.x - TILE * 1.5 && x < building.x + building.w + TILE * 1.5 && y > building.y - TILE * 1.5 && y < building.y + building.h + TILE * 1.5) return false;
  }
  return true;
}

function siteHasWaterNearby(x, y) {
  for (let oy = -3; oy <= 3; oy += 1) {
    for (let ox = -3; ox <= 3; ox += 1) {
      const terrain = siteTerrainAt(x + ox * TILE, y + oy * TILE);
      if (terrain === "water" || terrain === "shallow") return true;
    }
  }
  return false;
}

function sitesInCurrentArea() {
  return room ? [] : skillSites.filter((site) => site.mode === gameMode);
}

function nearestSkillSite() {
  let closest = null;
  let distance = TILE * 1.4;
  for (const site of sitesInCurrentArea()) {
    if (site.done || (site.hiddenDc && !site.revealed)) continue;
    const next = Math.hypot(site.x - player.x, site.y - player.y);
    if (next < distance) {
      distance = next;
      closest = site;
    }
  }
  return closest;
}

// Who can fit through the crawlway is decided by creature size.
function siteOptions(site) {
  if (site.camp) return campOptions(site);
  if (!site.sizeSite) return site.options;
  const reward = { gold: 14, xp: 40, item: "healing_potion" };
  const ok = "You work through the gap and find an old cellar with a stash inside.";
  const fail = "You wedge fast and scrape yourself raw backing out.";
  const penalty = { damage: [1, 4] };
  if (raceOf().size === "Small") {
    return [{ label: "Slip right through (Small)", free: true, ok: "You barely have to duck. A larger adventurer would never fit. You find an old cellar with a stash inside.", reward }];
  }
  if (hasTrait("powerfulBuild")) {
    return [
      { label: "Squeeze your huge frame in", skill: "acrobatics", dc: 18, ok, fail, reward, penalty },
      { label: "Lift the fallen lintel instead", skill: "athletics", dc: 13, tags: ["heavy"], ok: "You get your shoulders under the lintel and heave. Stone grinds aside, and the cellar is open.", fail: "It settles back with a thud, just missing your fingers.", reward, penalty },
    ];
  }
  return [
    { label: "Squeeze through", skill: "acrobatics", dc: 13, ok, fail, reward, penalty },
    { label: "Shift the fallen lintel", skill: "athletics", dc: 17, tags: ["heavy"], ok: "With a groan you move it just enough.", fail: "It won't budge for you.", reward, penalty },
  ];
}

function optionEdges(option) {
  const edges = {};
  if (option.size) {
    const height = raceOf().build.h;
    if (height > 1.2) edges.adv = "your sheer size";
    if (height < 0.8) edges.dis = "your small stature";
  }
  return edges;
}

function openSkillSite(site) {
  if (!site || site.done) return;
  activeSite = site;
  closeNpc();
  document.getElementById("encounterKind").textContent = site.eyebrow || "Skill Challenge";
  document.getElementById("encounterTitle").textContent = site.title;
  document.getElementById("encounterText").textContent = site.text;
  renderSiteOptions(site);
  document.getElementById("encounterPanel").classList.remove("hidden");
}

function closeSkillSite() {
  activeSite = null;
  document.getElementById("encounterPanel").classList.add("hidden");
}

function renderSiteOptions(site) {
  const holder = document.getElementById("encounterOptions");
  holder.innerHTML = "";
  const onCooldown = site.failEpoch !== null && site.failEpoch === (player.restEpoch || 0);
  if (onCooldown) {
    document.getElementById("encounterText").textContent += " You'll need to rest before you can try this again.";
  } else {
    for (const option of siteOptions(site)) {
      if (option.needsItem && countInventoryItems(option.needsItem) < 1) continue;
      if (option.onceARest && site.usedAt?.[option.label] === (player.restEpoch || 0)) continue;
      const button = document.createElement("button");
      button.type = "button";
      const passiveNote = option.passive && passivePerception() >= option.dc ? ` · Passive ${passivePerception()} spots it` : "";
      const edges = optionEdges(option);
      const edgeNote = edges.adv ? " · Advantage" : edges.dis ? " · Disadvantage" : "";
      const detail = option.free ? "No roll needed" : `${SKILLS[option.skill].name} ${modSign(skillModifier(option.skill))}${passiveNote}${edgeNote}`;
      button.innerHTML = `<strong>${option.label}</strong><small>${detail}</small>`;
      wearManner(button, mannerOf(option.label, { skill: option.skill, fight: option.fight && !option.skill }));
      button.addEventListener("click", () => attemptSiteOption(site, option));
      holder.append(button);
    }
  }
  const leave = document.createElement("button");
  leave.type = "button";
  leave.className = "leave";
  leave.textContent = "Leave it";
  leave.addEventListener("click", closeSkillSite);
  holder.append(leave);
}

function attemptSiteOption(site, option) {
  let success = !!option.free;
  if (option.needsItem) {
    const item = player.inventory.find((entry) => entry.id === option.needsItem);
    if (!item) return;
    removeInventoryItem(item.uid);
  }
  if (!option.free) {
    if (option.passive && passivePerception() >= option.dc) {
      success = true;
      logEvent("Passive", `Your passive Perception of ${passivePerception()} notices the danger.`);
    } else {
      const edges = optionEdges(option);
      const result = rollD20(SKILLS[option.skill].ability, option.dc, option.label, { skill: option.skill, tags: option.tags, adv: edges.adv, dis: edges.dis });
      success = result.success;
    }
  }
  logEvent(SKILLS[option.skill]?.name || "Choice", `${site.title}: ${success ? "success" : "failure"}.`);
  if (option.onResolve) return option.onResolve(site, option, success);
  if (!success && option.onFail) return option.onFail(site, option);
  const notes = [];
  if (success) {
    if (!option.repeat) site.done = true;
    if (option.onceARest) {
      site.usedAt = site.usedAt || {};
      site.usedAt[option.label] = player.restEpoch || 0;
    }
    notes.push(...applySiteReward(option.reward));
    if (option.reward?.loot) {
      closeSkillSite();
      if (site.done) rememberSites([site]);
      fxChestOpen(site);
      openLootWindow(rollStashLoot(option.reward.loot, site.tier || 0), {
        title: site.title.replace(/^(A|An|The) /, ""),
        subtitle: [option.ok, notes.join(" · ")].filter(Boolean).join(" "),
      });
      return null;
    }
    if (option.ambush) return finishSiteAmbush(site, option, true);
  } else {
    site.failEpoch = player.restEpoch || 0;
    notes.push(...applySitePenalty(option));
    if (option.ambush) return finishSiteAmbush(site, option, false);
    if (option.fight) return finishSiteFight(site, option);
  }
  showSiteResult(site, success ? option.ok : option.fail, notes);
  return null;
}

function showSiteResult(site, text, notes) {
  document.getElementById("encounterText").textContent = text;
  const holder = document.getElementById("encounterOptions");
  holder.innerHTML = "";
  if (notes.length) {
    const summary = document.createElement("p");
    summary.className = "encounter-rewards";
    summary.textContent = notes.join(" · ");
    holder.append(summary);
  }
  const done = document.createElement("button");
  done.type = "button";
  done.className = "leave";
  done.textContent = "Continue";
  done.addEventListener("click", closeSkillSite);
  holder.append(done);
  updateHud();
}

function applySiteReward(reward) {
  const notes = [];
  if (!reward) return notes;
  let gold = reward.gold || 0;
  if (reward.goldDice) gold += rollDicePlain(reward.goldDice[0], reward.goldDice[1]);
  if (gold) {
    player.gold += gold;
    notes.push(`+${gold} gold`);
  }
  if (reward.item) {
    const item = addItemToInventory(reward.item);
    if (item) notes.push(item.name);
  }
  if (reward.heal) {
    const before = player.hp;
    player.hp = clamp(player.hp + reward.heal, 1, player.maxHp);
    if (player.hp > before) notes.push(`+${player.hp - before} HP`);
  }
  if (reward.reputation) {
    player.reputation += reward.reputation;
    notes.push(`Reputation ${reward.reputation > 0 ? "+" : ""}${reward.reputation}`);
  }
  if (reward.reveal) {
    const here = gameMode === "world" ? player : worldReturnPosition;
    const found = revealMapAround(here.x, here.y, reward.reveal);
    notes.push(found ? `${found} new place${found === 1 ? "" : "s"} on your map` : "Your map is already up to date");
  }
  if (reward.xp) {
    gainXp(reward.xp, "Skill challenge");
    notes.push(`+${reward.xp} XP`);
  }
  return notes;
}

function applySitePenalty(option) {
  const notes = [];
  const penalty = option.penalty || {};
  if (penalty.gold) {
    const lost = Math.min(player.gold, penalty.gold);
    player.gold -= lost;
    if (lost) notes.push(`-${lost} gold`);
  }
  if (penalty.damage) notes.push(hurtPlayer(rollDicePlain(penalty.damage[0], penalty.damage[1]), null));
  const trap = option.trap;
  if (trap) {
    const save = rollD20(trap.save, trap.dc, `${trap.text} save`, { save: true, tags: trap.tags, bonus: saveModifier(trap.save) - abilityMod(trap.save) });
    let amount = rollDicePlain(trap.damage[0], trap.damage[1]);
    if (save.success) amount = Math.floor(amount / 2);
    if (amount > 0) notes.push(hurtPlayer(amount, trap.type));
    notes.push(`${ABILITIES.find((entry) => entry.key === trap.save).name} save ${save.success ? "succeeded" : "failed"}`);
  }
  return notes;
}

// Skill scenes can bruise you, but never finish you off.
function hurtPlayer(amount, type) {
  let final = amount;
  if (halvesDamageOfType(type)) final = Math.max(1, Math.floor(final / 2));
  player.hp = Math.max(1, player.hp - final);
  return `-${final} HP${type ? ` ${type}` : ""}`;
}

function finishSiteFight(site, option) {
  const spec = option.fight;
  closeSkillSite();
  site.done = true;
  showPrompt(option.fail);
  logEvent("Fight", option.fail);
  startCombat({
    id: `site:${site.id}`, kind: spec.kind, name: spec.kind, x: site.x, y: site.y,
    hp: spec.hp, maxHp: spec.hp, ac: spec.ac, attackBonus: spec.attack, damage: spec.damage,
    xpReward: spec.xp, intent: "Comes at you, furious.", wander: false, inCombat: false,
  });
}

function finishSiteAmbush(site, option, surprised) {
  closeSkillSite();
  site.done = true;
  const foe = dungeonState?.hostiles.find((hostile) => !hostile.defeated);
  showPrompt(surprised ? option.ok : option.fail);
  logEvent("Stealth", surprised ? option.ok : option.fail);
  if (foe) startCombat(foe, surprised ? { surprise: true } : { alerted: true });
}

// The skill ledger on the character sheet: where each skill can be put to use.
function skillSituationsFor(skill) {
  const results = [];
  const ledger = [...starterSites, ...SITE_DEFS.filter((def) => def.mode).map((def) => skillSites.find((site) => site.baseId === def.id) || { ...def, done: false })];
  for (const site of ledger) {
    const options = site.sizeSite ? [{ skill: "acrobatics" }, { skill: "athletics" }] : site.options;
    if (options.some((option) => option.skill === skill)) results.push(site);
  }
  return results;
}

const CONVERSATION_SKILLS = {
  persuasion: "Friendly, Charming or Haggle in conversation",
  deception: "Lie in conversation",
  intimidation: "Mean or Threaten in conversation",
  insight: "Read Them in conversation",
  performance: "Joke in conversation",
  sleight: "Pickpocket in conversation",
};
