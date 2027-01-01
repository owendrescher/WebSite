"use strict";
// Conversations: how you approach someone (friendly, business, mean...), the
// skill that approach rolls, and how their attitude toward you shifts.

const ATTITUDES = ["Hostile", "Unfriendly", "Indifferent", "Friendly", "Helpful"];

const TONES = {
  friendly: { label: "Friendly", skill: "persuasion", hint: "Warm, open and honest." },
  charm: { label: "Charming", skill: "persuasion", hint: "Flatter or flirt." },
  joke: { label: "Joke", skill: "performance", hint: "Win them over with a laugh." },
  business: { label: "Business", hint: "Straight to the point. No roll." },
  haggle: { label: "Haggle", skill: "persuasion", hint: "Talk their prices down." },
  mean: { label: "Mean", skill: "intimidation", hint: "Insult them and watch them flinch." },
  threaten: { label: "Threaten", skill: "intimidation", hint: "Demand coin. Always costs goodwill." },
  lie: { label: "Lie", skill: "deception", hint: "Pretend you have authority here." },
  read: { label: "Read Them", skill: "insight", hint: "Study what they really want." },
  pickpocket: { label: "Pickpocket", skill: "sleight", hint: "Lift their purse. Dangerous." },
};

const LINES = {
  greet: [
    "{n} looks up from the day's work. {aside}",
    "{n} gives you a {mood} nod. {aside}",
    "{n} sizes you up with a {mood} look. {aside}",
  ],
  friendly: {
    okE: ["\"Well met! It's good to meet someone with manners,\" {n} says, grinning. \"Folk here are all talking about {h}.\"", "{n} laughs and claps your arm. \"You're all right. Stay a while.\""],
    okI: ["{n} relaxes a little. \"That's kind of you. Not many stop to ask.\"", "A small smile from {n}. \"Thank you. It has been a long week, with {h}.\""],
    fail: ["{n} nods politely, but the conversation never quite catches.", "\"Mm. Right,\" {n} says, already looking back at the work."],
  },
  charm: {
    ok: ["{n} colours and laughs despite themself. \"You're trouble, I can tell.\"", "\"Flattery will get you...\" {n} trails off, smiling. \"Well, somewhere.\""],
    fail: ["{n} gives you a long, flat look. \"Does that usually work?\"", "\"Save it for someone who hasn't heard it before,\" {n} says."],
  },
  joke: {
    ok: ["{n} barks a laugh. \"Oh, that's terrible. Tell me another.\"", "{n} wheezes, wiping an eye. \"I needed that. Truly.\""],
    fail: ["The joke dies in the air. {n} blinks at you.", "\"Was that the funny part?\" {n} asks, entirely serious."],
  },
  business: {
    ok: ["\"Fine. No wasted words,\" {n} says. \"What matters right now is {h}.\"", "{n} nods, glad to skip the pleasantries. \"Here's where things stand: {h}.\""],
    cold: ["\"We have no business,\" {n} says, turning away."],
  },
  haggle: {
    ok: ["{n} sighs and rubs their brow. \"You drive a hard bargain. Fine, I'll do better.\"", "\"Robbery,\" {n} mutters, knocking the prices down anyway."],
    fail: ["\"The price is the price,\" {n} says, unmoved.", "{n} snorts. \"Try that in the market and they'll laugh you out.\""],
  },
  mean: {
    ok: ["{n} flinches and looks away. \"All right! Look, it's about {h}. Just leave me be.\"", "{n} goes quiet and shrinks back. \"Whatever you say. I don't want trouble.\""],
    fail: ["{n} squares up to you. \"Say that again. Go on.\"", "\"Big talk,\" {n} says coldly. \"Everyone here will hear about you.\""],
  },
  threaten: {
    ok: ["{n} goes pale and fumbles out a purse. \"Take it. Take it and go.\""],
    fail: ["{n} doesn't blink. \"You picked the wrong person.\"", "\"Do it, then,\" {n} says, setting their feet."],
  },
  lie: {
    ok: ["{n} swallows it whole. \"Oh! Forgive me. In that case, you should know: I {me}.\""],
    fail: ["{n} narrows their eyes. \"That's not how it works, and you know it. Liar.\"", "\"Funny,\" {n} says. \"I've met the reeve. You're not on any errand of theirs.\""],
  },
  read: {
    fail: ["You study {n}, but you can't get a clear read."],
  },
  pickpocket: {
    ok: ["Your fingers find the purse without {n} noticing a thing."],
    fail: ["{n}'s hand clamps on your wrist. \"THIEF!\""],
  },
  rumorCold: ["\"Why would I tell you anything?\" {n} says."],
  rumor: ["\"You didn't hear this from me,\" {n} says, \"but it's all about {h}.\"", "{n} lowers their voice. \"Keep an eye out. People are worried about {h}.\""],
  secret: ["{n} leans in close. \"I'll trust you with this: I {me}.\"", "\"I haven't told anyone,\" {n} whispers. \"I {me}.\""],
  apologyOk: ["{n} studies you for a long moment. \"Fine. Don't make me regret it.\""],
  apologyFail: ["\"Too late for that,\" {n} says, not looking at you."],
};

const RACE_ASIDES = {
  goliath: "They have to crane their neck to meet your eye, and you see them take in the sheer size of you.",
  halfling: "They glance down, then remember their manners.",
  gnome: "They glance down, and bend a little to hear you.",
  dragonborn: "Their eyes linger on your scales before they catch themselves.",
  tiefling: "Their gaze flicks to your horns and tail, then politely away.",
  halforc: "They notice your tusks and keep their tone careful.",
  dwarf: "You get a respectful look at your solid build.",
};

function npcSeedValue(npc) {
  return hashString(`${worldSeed}:${npc.id || npc.name}`);
}

// Tavern folk and passers-by weren't built with every field; fill them on first talk.
function prepareNpc(npc) {
  if (npc.attitude !== undefined) return;
  const seed = npcSeedValue(npc);
  npc.personality = npc.personality || "ISFJ";
  npc.mood = npc.mood || "Guarded";
  npc.dc = npc.dc || 10 + (seed % 6);
  npc.hook = npc.hook || hooks[seed % hooks.length];
  npc.secret = npc.secret || secrets[(seed >> 3) % secrets.length];
  let attitude = { Warm: 3, Busy: 3, Curious: 2, Tired: 2, Worried: 2, Shrewd: 2, Guarded: seed % 5 === 0 ? 1 : 2 }[npc.mood] ?? 2;
  if (player.reputation <= -3) attitude -= 1;
  npc.attitude = clamp(attitude, 1, 4);
  npc.spent = {};
  npc.spentEpoch = player.restEpoch || 0;
}

function temperamentOf(npc) {
  const type = npc.personality || "ISFJ";
  return { outgoing: type[0] === "E", intuitive: type[1] === "N", thinking: type[2] === "T", planner: type[3] === "J" };
}

function toneDc(npc, toneId) {
  const nature = temperamentOf(npc);
  let dc = npc.dc + [5, 2, 0, -2, -4][npc.attitude];
  const toughRole = /Guard|Captain|Scout/.test(npc.role || "");
  switch (toneId) {
    case "friendly": dc += nature.thinking ? 1 : -2; break;
    case "charm": dc += (nature.thinking ? 2 : 0) + (nature.outgoing ? -1 : 0); break;
    case "joke": dc += nature.planner ? 2 : -2; break;
    case "haggle": dc += (nature.thinking ? -1 : 1) + (/Merchant|Peddler/.test(npc.role || "") ? 2 : 0); break;
    case "mean": dc += (nature.outgoing ? 1 : -2) + (toughRole ? 3 : 0) - [5, 2, 0, -2, -4][npc.attitude]; break;
    case "threaten": dc += 3 + (nature.outgoing ? 1 : -2) + (toughRole ? 3 : 0) - [5, 2, 0, -2, -4][npc.attitude]; break;
    case "lie": dc += (nature.intuitive ? 2 : -1) + (toughRole ? 1 : 0); break;
    case "read": dc += (nature.outgoing ? -2 : 2) - [5, 2, 0, -2, -4][npc.attitude]; break;
    case "pickpocket": dc += 1 - [5, 2, 0, -2, -4][npc.attitude]; break;
    default: break;
  }
  return clamp(dc, 5, 25);
}

function socialEdges(npc, toneId) {
  const edges = { adv: undefined, dis: undefined };
  if (npc.readAdv && toneId !== "read" && toneId !== "pickpocket") edges.adv = "you read them well";
  if (npc.caughtLying && (toneId === "lie" || toneId === "friendly" || toneId === "charm")) edges.dis = "they know you lied";
  if (toneId === "mean" || toneId === "threaten") {
    const theirs = (ancestryVisuals[npc.ancestry] || ancestryVisuals.Human).height;
    const difference = raceOf().build.h - theirs;
    if (difference > 0.25) edges.adv = "you tower over them";
    else if (difference < -0.25) edges.dis = "they look down at you";
  }
  return edges;
}

// Secrets are stored as "owes coin..."; said aloud they become "I owe coin...".
function secretInFirstPerson(secret) {
  const [verb, ...rest] = String(secret).split(" ");
  const spoken = { is: "am", keeps: "keep", owes: "owe", believes: "believe" }[verb] || verb;
  return [spoken, ...rest].join(" ");
}

function fillLine(line, npc) {
  return line
    .replaceAll("{n2}", "I")
    .replaceAll("{n}", npc.name)
    .replaceAll("{h}", npc.hook)
    .replaceAll("{s}", npc.secret)
    .replaceAll("{me}", secretInFirstPerson(npc.secret))
    .replaceAll("{mood}", (npc.mood || "wary").toLowerCase())
    .replaceAll("{aside}", RACE_ASIDES[player.raceId] || "")
    .trim();
}

function pickLine(list, npc) {
  npc.lineIndex = (npc.lineIndex || 0) + 1;
  return fillLine(list[(npcSeedValue(npc) + npc.lineIndex) % list.length], npc);
}

function say(npc, line) {
  ui.npcText.textContent = line;
  const spoken = line.match(/"([^"]+)"/);
  if (spoken) {
    npc.speech = spoken[1];
    npc.speechTimer = 3.4;
  }
}

function shiftAttitude(npc, amount) {
  const before = npc.attitude ?? 2;
  npc.attitude = clamp(before + amount, 0, 4);
  if (npc.attitude !== before) {
    showChange(npc, before);
  }
}

function openNpc(npc) {
  if (!npc) return;
  prepareNpc(npc);
  if (npc.spentEpoch !== (player.restEpoch || 0)) {
    npc.spent = {};
    npc.spentEpoch = player.restEpoch || 0;
  }
  closeQuestPanel();
  activeNpc = npc;
  npc.talked = true;
  npc.interacted = true;
  ui.npcRole.textContent = npc.role || "Villager";
  ui.npcName.textContent = npc.name;
  ui.npcAncestry.textContent = npc.ancestry;
  ui.npcGender.textContent = npc.gender;
  ui.npcHome.textContent = npc.homeName || "Waymark Vale";
  ui.npcWork.textContent = npc.workName || npc.role;
  ui.npcMood.textContent = npc.mood;
  ui.npcServicePanel.innerHTML = "";
  if (npc.knockedOut) {
    ui.npcText.textContent = `${npc.name} nurses a split lip and refuses to look at you.`;
  } else if (npc.attitude === 0) {
    ui.npcText.textContent = `${npc.name} glares at you. "You've got some nerve coming back here."`;
  } else {
    const first = !npc.met;
    npc.met = true;
    ui.npcText.textContent = first ? pickLine(LINES.greet, npc) : `${npc.name} looks up as you approach again.`;
  }
  renderConversation();
  ui.npcPanel.classList.remove("hidden");
}

function closeNpc() {
  activeNpc = null;
  ui.npcServicePanel.innerHTML = "";
  ui.npcPanel.classList.add("hidden");
}

function renderConversation() {
  const npc = activeNpc;
  if (!npc) return;
  const meter = document.getElementById("npcAttitude");
  meter.innerHTML = `${ATTITUDES.map((name, index) => `<i class="${index === npc.attitude ? "on" : ""}" title="${name}"></i>`).join("")}<b>${ATTITUDES[npc.attitude]}</b>`;
  meter.dataset.level = npc.attitude;
  const tones = document.getElementById("npcTones");
  const asks = document.getElementById("npcAsks");
  tones.innerHTML = "";
  asks.innerHTML = "";
  if (npc.knockedOut) return;

  const usable = npc.attitude === 0 ? ["read"] : Object.keys(TONES);
  for (const toneId of usable) {
    const tone = TONES[toneId];
    const button = document.createElement("button");
    button.type = "button";
    button.className = `tone tone-${toneId}`;
    const detail = tone.skill ? `${SKILLS[tone.skill].name} ${modSign(skillModifier(tone.skill))}` : "No roll";
    button.innerHTML = `<strong>${tone.label}</strong><small>${detail}</small>`;
    button.title = tone.hint;
    if (npc.spent[toneId]) {
      button.disabled = true;
      button.title = "You've already tried that. Try again after a rest.";
    }
    button.addEventListener("click", () => useTone(toneId));
    tones.append(button);
  }

  const ask = (label, handler, title = "") => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.title = title;
    button.addEventListener("click", handler);
    asks.append(button);
  };
  if (npc.attitude === 0) {
    ask("Apologize", apologize, "Persuasion");
    ask("Draw Steel", startBrawl, "Attack them");
  } else {
    if (npc === tavernkeeper) ask("Ask About Work", openQuestPanel);
    ask("Rumors", askRumor);
    if (!npc.helped) ask("Offer Help", offerHelp, `${SKILLS[helpSkillFor(npc)].name} check`);
    if (npcTrades(npc)) ask("Trade", showWares);
    if ((npc.serviceTags || []).includes("Training")) ask("Train", trainWith, "8 gold for +20 XP");
    if (typeof companionAskButtons === "function") companionAskButtons(npc, ask);
  }
  ask("Goodbye", closeNpc);
}

function modSign(value) {
  return value >= 0 ? `+${value}` : `${value}`;
}

function useTone(toneId) {
  const npc = activeNpc;
  if (!npc || npc.spent[toneId]) return;
  if (toneId === "business") {
    toneBusiness(npc);
    renderConversation();
    return;
  }
  const tone = TONES[toneId];
  const dc = toneDc(npc, toneId);
  const edges = socialEdges(npc, toneId);
  const ability = SKILLS[tone.skill].ability;
  const result = rollD20(ability, dc, `${tone.label}: ${npc.name}`, { skill: tone.skill, adv: edges.adv, dis: edges.dis });
  if (toneId !== "read") npc.readAdv = false;
  npc.spent[toneId] = true;
  const nature = temperamentOf(npc);
  const buckets = LINES[toneId] || {};
  const okLines = buckets[`ok${nature.outgoing ? "E" : "I"}`] || buckets.ok;
  const line = result.success ? okLines && pickLine(okLines, npc) : pickLine(buckets.fail, npc);
  if (line) say(npc, line);
  logEvent(tone.label, `${SKILLS[tone.skill].name}: ${result.success ? "success" : "failure"}.`);
  const outcome = TONE_OUTCOMES[toneId];
  outcome?.(npc, result.success, nature);
  updateHud();
  renderConversation();
}

const TONE_OUTCOMES = {
  friendly(npc, ok) {
    if (!ok) return;
    shiftAttitude(npc, 1);
    firstTimeXp(npc, "friend", 5, `${npc.name}'s goodwill`);
  },
  charm(npc, ok, nature) {
    if (ok) {
      shiftAttitude(npc, 1);
      firstTimeXp(npc, "charm", 5, `Charming ${npc.name}`);
      if (npc.attitude >= 3) npc.discount = Math.min(npc.discount || 1, 0.9);
    } else if (nature.thinking || nature.planner) {
      shiftAttitude(npc, -1);
    }
  },
  joke(npc, ok, nature) {
    if (ok) {
      shiftAttitude(npc, 1);
      firstTimeXp(npc, "joke", 5, `Making ${npc.name} laugh`);
    } else if (nature.planner && npc.attitude <= 2) {
      shiftAttitude(npc, -1);
    }
  },
  haggle(npc, ok) {
    if (ok) {
      npc.discount = 0.8;
      ui.npcText.textContent += " Their prices drop by a fifth.";
      if (npcTrades(npc)) showWares();
    }
  },
  mean(npc, ok) {
    if (ok) {
      // They back down: resentful, but this doesn't turn into a fight.
      const before = npc.attitude;
      npc.attitude = Math.max(1, npc.attitude - 1);
      npc.bullied = true;
      showChange(npc, before);
      return;
    }
    shiftAttitude(npc, -1);
    checkBreakingPoint(npc);
  },
  threaten(npc, ok) {
    if (ok) {
      const coin = 2 + Math.floor(Math.random() * 6);
      commitCrime("threat", npc);
      player.gold += coin;
      ui.npcText.textContent += ` You take ${coin} gold.`;
      player.reputation -= 1;
      // A cowed victim hands it over; they hate you, but they won't swing.
      const before = npc.attitude;
      npc.attitude = Math.max(1, npc.attitude - 2);
      showChange(npc, before);
      return;
    }
    commitCrime("threat", npc);
    shiftAttitude(npc, -2);
    checkBreakingPoint(npc);
  },
  lie(npc, ok) {
    if (ok) {
      npc.revealed = true;
      firstTimeXp(npc, "lie", 8, `Deceiving ${npc.name}`);
    } else {
      npc.caughtLying = true;
      shiftAttitude(npc, -1);
      checkBreakingPoint(npc);
    }
  },
  read(npc, ok, nature) {
    if (!ok) return;
    npc.readAdv = true;
    const wants = nature.thinking ? "They respect plain dealing more than warmth." : "A kind word will go a long way with them.";
    const humor = nature.planner ? "Jokes won't land." : "They'd enjoy a joke.";
    const nerve = nature.outgoing ? "They won't back down easily." : "They would rather avoid a confrontation.";
    ui.npcText.textContent = `You read ${npc.name}. ${wants} ${humor} ${nerve} You have advantage on your next approach.`;
    firstTimeXp(npc, "read", 5, `Reading ${npc.name}`);
  },
  pickpocket(npc, ok) {
    if (ok) {
      const coin = 3 + Math.floor(Math.random() * 7);
      player.gold += coin;
      ui.npcText.textContent += ` You palm ${coin} gold.`;
      commitCrime("pickpocket", npc, { unaware: true });
      firstTimeXp(npc, "lift", 8, `Picking ${npc.name}'s pocket`);
    } else {
      commitCrime("pickpocket", npc);
      player.reputation -= 1;
      npc.attitude = 0;
      checkBreakingPoint(npc, true);
    }
  },
};

function firstTimeXp(npc, key, amount, label) {
  npc.xpGiven = npc.xpGiven || {};
  if (npc.xpGiven[key]) return;
  npc.xpGiven[key] = true;
  gainXp(amount, label);
}

function toneBusiness(npc) {
  if (npc.attitude < 1) {
    say(npc, pickLine(LINES.business.cold, npc));
    return;
  }
  npc.spent.business = true;
  say(npc, pickLine(LINES.business.ok, npc));
  if (temperamentOf(npc).thinking && !npc.businessLiked) {
    npc.businessLiked = true;
    shiftAttitude(npc, 1);
  }
  if (npcTrades(npc)) showWares();
}

// Pushed to Hostile: the bold swing, the shy shut down, and taverns throw you out.
function checkBreakingPoint(npc, caught = false) {
  if (npc.attitude > 0) return;
  player.reputation -= 1;
  if (gameMode === "tavern" && !room) {
    const keeper = tavernkeeper.name;
    closeNpc();
    leaveTavern();
    showPrompt(`${keeper} has you thrown out of ${tavernkeeper.homeName}.`);
    logEvent("Tavern", `${keeper} throws you out for causing trouble.`);
    return;
  }
  // Someone frightened enough of you won't swing first.
  const fights = caught || (npc.feel?.fear || 0) < 2 && temperamentOf(npc).outgoing || /Guard|Captain|Scout|Hunter|Smith/.test(npc.role || "");
  if (fights) {
    startBrawl();
  } else {
    ui.npcText.textContent += ` ${npc.name} refuses to say another word to you.`;
  }
}

function startBrawl() {
  const npc = activeNpc;
  if (!npc) return;
  closeNpc();
  if (gameMode === "tavern" && !room) {
    leaveTavern();
    showPrompt("No blades in the tavern. You are shown the door.");
    return;
  }
  const tough = /Guard|Captain|Smith|Hunter|Scout/.test(npc.role || "");
  const foe = {
    id: `brawl:${npc.id || npc.name}`,
    kind: npc.name,
    name: npc.name,
    x: npc.x,
    y: npc.y,
    hp: tough ? 14 : 8,
    maxHp: tough ? 14 : 8,
    ac: tough ? 13 : 11,
    attackBonus: tough ? 4 : 2,
    damage: tough ? [1, 6, 2] : [1, 4, 0],
    xpReward: tough ? 25 : 10,
    intent: "Throws wild, angry punches.",
    npcRef: npc,
    wander: false,
    inCombat: false,
  };
  logEvent("Fight", `${npc.name} comes at you!`);
  startCombat(foe);
}

// Called by combat when a brawl with a townsperson ends.
function settleBrawl(enemy, won) {
  const npc = enemy.npcRef;
  if (!npc) return;
  if (won) {
    npc.knockedOut = true;
    player.reputation -= 1;
    logEvent("Fight", `${npc.name} is beaten and word gets around.`);
  } else {
    npc.attitude = 1;
  }
}

function apologize() {
  const npc = activeNpc;
  if (!npc) return;
  if (npc.spent.apology) {
    ui.npcText.textContent = `${npc.name} has heard enough apologies for now.`;
    return;
  }
  npc.spent.apology = true;
  const result = rollD20("cha", npc.dc + 3, `Apologize: ${npc.name}`, { skill: "persuasion" });
  if (result.success) {
    say(npc, pickLine(LINES.apologyOk, npc));
    feelChange(npc, { trust: 1, fear: -1 });
    shiftAttitude(npc, 1);
  } else {
    say(npc, pickLine(LINES.apologyFail, npc));
  }
  renderConversation();
}

function askRumor() {
  const npc = activeNpc;
  if (!npc) return;
  if (npc.attitude < 2) {
    say(npc, pickLine(LINES.rumorCold, npc));
  } else if (npc.revealed || npc.feel.trust >= 2 || npc.feel.fear >= 3 || (npc.attitude >= 3 && npc.feel.trust >= 0)) {
    npc.revealed = true;
    const line = pickLine(LINES.secret, npc);
    say(npc, line);
    logEvent("Rumor", `${npc.name} ${npc.secret}.`);
    firstTimeXp(npc, "secret", 10, `${npc.name}'s secret`);
  } else {
    say(npc, pickLine(LINES.rumor, npc));
    logEvent("Rumor", `${npc.name} mentions ${npc.hook}.`);
  }
}

function helpSkillFor(npc) {
  const role = npc.role || "";
  if (/Smith|Carpenter|Miller|Teamster|Cooper|Stablehand/.test(role) && !/Stablehand/.test(role)) return "athletics";
  if (/Herbalist/.test(role)) return "nature";
  if (/Priest/.test(role)) return "religion";
  if (/Scribe/.test(role)) return "history";
  if (/Goatherd|Shepherd|Stablehand|Farmer/.test(role)) return "animal";
  if (/Hunter|Scout/.test(role)) return "survival";
  if (/Guard|Captain/.test(role)) return "perception";
  if (/Merchant|Peddler|Innkeeper|Tavernkeep/.test(role)) return "persuasion";
  if (/Minstrel/.test(role)) return "performance";
  if (/Baker|Brewer|Potter/.test(role)) return "sleight";
  return "investigation";
}

function offerHelp() {
  const npc = activeNpc;
  if (!npc || npc.helped) return;
  if (npc.attitude < 2) {
    say(npc, `"I don't need help from you," ${npc.name} says.`);
    return;
  }
  if (npc.feel.trust <= -2) {
    say(npc, `"We'll manage," ${npc.name} says, a little too fast.`);
    return;
  }
  const skill = helpSkillFor(npc);
  const result = rollD20(SKILLS[skill].ability, npc.dc, `Help ${npc.name}`, { skill });
  if (result.success) {
    npc.helped = true;
    const reward = 6 + Math.floor(Math.random() * 7);
    player.gold += reward;
    gainXp(12, `${npc.name}'s job`);
    feelChange(npc, { trust: 1, respect: 1, fear: -1 });
    shiftAttitude(npc, 1);
    say(npc, `Your ${SKILLS[skill].name} settles the problem around ${npc.hook}. "That's a weight off," ${npc.name} says, and hands you ${reward} gold.`);
  } else {
    player.hp = Math.max(1, player.hp - 1);
    say(npc, `Your ${SKILLS[skill].name} isn't up to it, and it costs you a bruise. "Thanks for trying," ${npc.name} says.`);
  }
  updateHud();
  renderConversation();
}

function priceFor(npc, item) {
  const multiplier = [1.5, 1.25, 1, 0.9, 0.8][npc.attitude ?? 2] * (npc.discount || 1);
  return Math.max(1, Math.round(item.price * multiplier));
}

function showWares() {
  const npc = activeNpc;
  if (!npc) return;
  if (npc.attitude < 1) {
    ui.npcText.textContent = `${npc.name} won't sell to you.`;
    return;
  }
  renderNpcServicePanel(npc);
}

function trainWith() {
  const npc = activeNpc;
  if (!npc) return;
  if (npc.attitude < 2) {
    say(npc, `"Find someone else to teach you," ${npc.name} says.`);
    return;
  }
  if (player.gold < 8) {
    ui.npcText.textContent = `${npc.name} names a price of 8 gold for an afternoon of drills.`;
    return;
  }
  player.gold -= 8;
  gainXp(20, `${npc.name}'s drills`);
  ui.npcText.textContent = `${npc.name} runs you through the basics until your footing improves.`;
  updateHud();
}
