"use strict";
// Talking to people. A conversation has a face, a running back-and-forth, and things you'd
// actually say. Dialogue.js still decides how people feel; this is how it looks and sounds.

const talk = { log: null, queue: [], typing: null, npc: null, menu: "main", face: null, mood: 2, speaking: 0, title: "", closedAt: -1e9, story: null };

const talkPick = (list, ...seed) => list[Math.abs(hashString(seed.join(":"))) % list.length];
const firstName = (name) => String(name || "").split(" ")[0];

// ------------------------------------------------------------------ From prose to speech

// "Fine," Bram says, grinning. "What now?" becomes what's said, and what they're doing as they say it.
function talkParts(text, name = "") {
  const parts = [];
  const names = [name, firstName(name)].filter(Boolean).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") || "They";
  const tag = new RegExp(`^(?:${names}|They|He|She)\\s+(?:says|asks|adds|replies|answers|tells you)\\b[,.]?\\s*`, "i");
  for (const piece of String(text).match(/"[^"]*"?|[^"]+/g) || []) {
    if (piece[0] === '"') {
      const words = piece.replace(/"/g, "").trim().replace(/,$/, ".");
      if (!words) continue;
      const last = parts[parts.length - 1];
      if (last?.kind === "speech") last.text += ` ${words}`;
      else parts.push({ kind: "speech", text: words });
      continue;
    }
    let act = piece.trim().replace(/^[,.\s]+/, "").replace(tag, "").replace(/[,\s]+$/, "").trim();
    if (!act || /^[.!?,;:—–-]+$/.test(act)) continue;
    act = act[0].toUpperCase() + act.slice(1);
    parts.push({ kind: "act", text: act });
  }
  return parts;
}

// ------------------------------------------------------------------ The running conversation

function talkClear(log) {
  talk.queue = [];
  if (talk.typing) cancelAnimationFrame(talk.typing.frame);
  talk.typing = null;
  talk.speaking = 0;
  talk.log = log;
  log.innerHTML = "";
}

function talkAdd(who, text, options = {}) {
  if (!talk.log || !text) return;
  talk.queue.push({ who, text, wait: options.wait ?? 0, kind: options.kind || "speech" });
  if (!talk.typing) talkNext();
}

// What someone says or does, split into speech and action.
function talkThem(text, name) {
  const wait = diceOverlay || diceQueue.length ? 0.75 : 0.18;
  talkParts(withoutDc(text), name).forEach((part, index) => talkAdd("them", part.text, { kind: part.kind, wait: index ? 0.12 : wait }));
}

function talkNext() {
  const line = talk.queue.shift();
  if (!line) {
    talk.typing = null;
    talk.speaking = 0;
    return;
  }
  const { log } = talk;
  const item = document.createElement("li");
  item.className = `${line.who} ${line.kind}`;
  // How a roll went waits for the die to stop.
  if (line.who === "note" && line.wait && (diceQueue.length || (diceOverlay && !diceOverlay.settled))) {
    talk.queue.unshift(line);
    talk.typing = { frame: requestAnimationFrame(talkNext), item: document.createElement("li"), line: { text: "" } };
    return;
  }
  const quick = prefersReducedMotion || line.who !== "them";
  item.textContent = quick ? line.text : "";
  if (!quick) {
    // The full line is there for a screen reader straight away; the eye gets it as it's spoken.
    item.setAttribute("aria-label", line.text);
    item.classList.add("thinking");
  }
  log.append(item);
  while (log.children.length > 60) log.firstChild.remove();
  log.scrollTop = log.scrollHeight;
  if (quick) {
    talk.typing = { frame: requestAnimationFrame(talkNext), item, line };
    return;
  }
  const start = performance.now() + line.wait * 1000;
  const job = talk.typing = { item, line, frame: 0 };
  const rate = line.kind === "speech" ? 62 : 110;
  const step = (now) => {
    if (talk.typing !== job) return;
    const shown = Math.floor(((now - start) / 1000) * rate);
    if (shown >= 0) {
      item.classList.remove("thinking");
      item.textContent = line.text.slice(0, shown);
      talk.speaking = line.kind === "speech" ? now + 120 : 0;
    }
    log.scrollTop = log.scrollHeight;
    if (shown >= line.text.length) {
      item.textContent = line.text;
      talkNext();
      return;
    }
    job.frame = requestAnimationFrame(step);
  };
  job.frame = requestAnimationFrame(step);
}

// Everything still to be said, said at once.
function talkFinish() {
  if (talk.typing) {
    cancelAnimationFrame(talk.typing.frame);
    talk.typing.item.classList.remove("thinking");
    talk.typing.item.textContent = talk.typing.line.text;
  }
  talk.typing = null;
  talk.speaking = 0;
  for (const line of talk.queue.splice(0)) {
    const item = document.createElement("li");
    item.className = `${line.who} ${line.kind}`;
    item.textContent = line.text;
    talk.log?.append(item);
  }
  if (talk.log) talk.log.scrollTop = talk.log.scrollHeight;
}

for (const id of ["npcLog", "encounterLog"]) document.getElementById(id).addEventListener("click", talkFinish);

// The rest of the game writes what someone says into a box of text. Here that box is their voice.
{
  let said = "";
  ui.npcText = {
    get textContent() {
      return said;
    },
    set textContent(value) {
      const text = String(value ?? "");
      const more = said && text.startsWith(said) && text.length > said.length ? text.slice(said.length) : text;
      said = text;
      const npc = activeNpc || talk.npc;
      if (!text) return;
      talkThem(more, npc?.name);
      const line = document.getElementById("tradeSay");
      if (line) line.textContent = talkParts(more, npc?.name).map((part) => (part.kind === "speech" ? `“${part.text}”` : part.text)).join(" ");
    },
  };
}

// ------------------------------------------------------------------ Faces

function drawTalkFace(canvas, draw) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return;
  const scale = pixelScale();
  const w = Math.round(rect.width * scale);
  const h = Math.round(rect.height * scale);
  if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
  const g = canvas.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, w, h);
  const now = performance.now();
  const speaking = talk.speaking > now;
  // Blinks come at odd moments, and the head moves a little with the words.
  const beat = (now / 1000) % 4.3;
  portraitFace = {
    open: speaking ? Math.abs(Math.sin(now / 78) * Math.sin(now / 131)) : 0,
    blink: beat < 0.13 || (beat > 2.1 && beat < 2.2),
    smile: [-1.3, -0.6, 0.35, 1.1, 1.6][talk.mood] ?? 0.4,
  };
  try {
    withContext(g, () => {
      ctx.translate(w / 2, h);
      ctx.scale(h / 38, h / 38);
      if (speaking && !prefersReducedMotion) ctx.rotate(Math.sin(now / 420) * 0.018);
      draw(now);
    });
  } catch (error) {
    talk.face = null;
    console.error("Could not draw a face", error);
  } finally {
    portraitFace = null;
  }
}

// Head and shoulders, whatever their height.
function bustOf(look) {
  return (now) => {
    const tall = personHeight(look);
    drawPerson(0, Math.max(0, tall - 34), "down", 0, look, { now, detail: 2, belt: null });
  };
}

function faceOf(who) {
  if (!who) return null;
  if (who.ctype === "person") return bustOf(companionPersonLook(who));
  if (who.ctype) return () => {
    drawCompanionFigure(who, 0, -8, 0.95);
  };
  if (!who.appearance) who.appearance = makeAppearance(mulberry32(hashString(who.id)), who.ancestry, who.gender, who.role);
  return bustOf(personLookForNpc(who));
}

let talkFaceAt = 0;
function talkFrame(now) {
  requestAnimationFrame(talkFrame);
  if (!talk.face || now - talkFaceAt < 42) return;
  const canvas = !ui.npcPanel.classList.contains("hidden") ? document.getElementById("npcFace") : talk.story ? document.getElementById("encounterFace") : null;
  if (!canvas || document.hidden) return;
  talkFaceAt = now;
  drawTalkFace(canvas, talk.face);
}
requestAnimationFrame(talkFrame);

// ------------------------------------------------------------------ Hello

const HELLO_TIMES = {
  morning: ["Morning.", "Good morning to you.", "You're up early."],
  day: ["Good day.", "Afternoon.", "Hello there."],
  evening: ["Evening.", "Good evening.", "Long day, wasn't it?"],
  night: ["Bit late to be about.", "Who's there? Oh. Hello.", "Can't sleep either?"],
};
const HELLO_MOODS = {
  Warm: ["Come in, come in, as they say. What can I do for you?", "Now there's a face I don't know. I like that. What brings you here?"],
  Busy: ["You'll have to talk while I work.", "Be quick, if you can. I'm behind as it is."],
  Curious: ["You've come a long way, by the look of your boots. Where from?", "I've been wondering who you were."],
  Tired: ["Forgive me if I yawn. It isn't you.", "Say it slowly. I've been on my feet since before dawn."],
  Worried: ["You haven't heard anything, have you? No. Sorry. What did you want?", "I thought you were somebody else for a moment."],
  Shrewd: ["Buying, selling, or asking? They cost different amounts.", "You want something. That's all right. Most people do."],
  Guarded: ["Do I know you?", "That's close enough, if it's all the same to you."],
};
const HELLO_ROLES = {
  Smith: ["Mind the sparks.", "Careful, that's still hot."], Baker: ["Smell that? Ten minutes more.", "Don't lean on the trays."], Farmer: ["Ground's hard this week.", "If it's about the weather, I've already complained to it."],
  Guard: ["Keep the peace and we'll get on.", "Nothing to see, unless you've seen something."], "Watch Captain": ["I like to know who's in my town.", "Say your piece."], Priest: ["Peace on you, whatever you carry.", "The door's never shut here."],
  Herbalist: ["Don't touch the blue ones.", "Tell me where it hurts."], "Hedge Healer": ["Sit, if you're bleeding."], Merchant: ["Have a look. Looking's free.", "Everything's for sale but the stool."], Peddler: ["Best prices between here and the next town.", "Ask me what's in the bottom of the cart."],
  Tavernkeep: ["Find a seat, if you can.", "What are you having?"], Innkeeper: ["Bed, board, or both?"], Brewer: ["Try this. No? Your loss."], Hunter: ["You walk loud, you know that?", "Quiet. There. No, it's gone."], Scout: ["I saw you from the hill an hour ago."],
  Stablehand: ["Watch your feet. Really, watch them."], Miller: ["Speak up. The wheel's made me half deaf."], Carpenter: ["Hold this a moment, would you? Thanks."], Fletcher: ["Straight shafts, that's all it is. Straight shafts and patience."],
  Tanner: ["You get used to the smell. So they tell me."], Shepherd: ["If you see a ewe with one black ear, she's mine."], Goatherd: ["Don't let that one near your pockets."], Minstrel: ["I nearly had a rhyme for you then."], Scribe: ["One moment. Let me finish the line."],
  Woodcutter: ["Stand on that side. That side."], Laborer: ["I'm allowed to stop for a minute."], Cooper: ["Tight as a drum, this one."], Teamster: ["Roads are a disgrace this year."], Traveler: ["Someone else who can't stay put."],
};

function dayPart() {
  const hour = worldClock / 60;
  return hour < 5 || hour >= 21 ? "night" : hour < 12 ? "morning" : hour < 17 ? "day" : "evening";
}

function helloFrom(npc, first) {
  const day = Math.floor(worldMinutes() / 1440);
  const me = firstName(player.name);
  if (npc.knockedOut) return `"Leave me alone."`;
  if (npc.attitude === 0) return `"You've got some nerve coming back here."`;
  const shown = shownMood(npc);
  if (shown === 1) return `"${talkPick(["What is it now?", "Oh. You.", "Make it quick."], npc.id, day)}"`;
  if (!first) {
    if (npc.helped && shown >= 3) return `"${me}! I still tell people what you did for me. What do you need?"`;
    if (shown >= 3) return `"${talkPick([`${me}. Good to see you in one piece.`, `There you are, ${me}. Sit a minute.`, `I was just talking about you, ${me}. Nothing bad.`], npc.id, day)}"`;
    return `"${talkPick(["Back again?", "Hello again. Did you forget something?", "You're becoming a regular."], npc.id, day)}"`;
  }
  const look = RACE_ASIDES[player.raceId] && Math.abs(hashString(`${npc.id}:aside`)) % 3 === 0 ? `${RACE_ASIDES[player.raceId]} ` : "";
  const role = HELLO_ROLES[npc.role];
  const lines = [talkPick(HELLO_TIMES[dayPart()], npc.id, "t")];
  lines.push(role && Math.abs(hashString(`${npc.id}:r`)) % 5 < 3 ? talkPick(role, npc.id, "r") : talkPick(HELLO_MOODS[npc.mood] || HELLO_MOODS.Guarded, npc.id, "m"));
  return `${look}"${lines.join(" ")}"`;
}

// ------------------------------------------------------------------ What you'd say

const MY_LINES = {
  friendly: ["Good to meet you. How's the day treating you?", "You look like you could do with a friendly word.", "I'm {me}. I thought I'd say hello properly."],
  charm: ["I'd heard this place was worth the walk. Nobody mentioned you.", "You've a wonderful smile. I'd like to see it twice.", "Tell me your secret. Nobody works that hard and looks that well."],
  joke: ["Did you hear about the ogre who opened an inn? Terrible service, but you daren't complain.", "I'd tell you about my last fight, but I ran before the good part.", "A goblin, a priest and a goat walk into a bar. The goat pays."],
  business: ["I'll be plain with you. What matters around here just now?", "No small talk. What should I know?"],
  haggle: ["Between the two of us, what's the real price?", "I'll be back this way often. Look after me and I'll look after you."],
  mean: ["You're wasting my time, and you're not even good at it.", "Is this really the best you could do with yourself?"],
  threaten: ["Hand over your purse, and we'll both forget this happened."],
  lie: ["I'm here on the reeve's business. You'll want to answer me honestly.", "The council sent me. They said you'd cooperate."],
  read: ["(Watch their face. How do they feel about you?)"],
  pickpocket: ["(Let your hand drift towards their purse.)"],
  apology: ["I was wrong, and I'm sorry. Let me put it right."],
  fight: ["(Reach for your weapon.)"],
  rumor: ["What's the talk around here?", "Heard anything I ought to know?", "What's everyone whispering about?"],
  help: ["You look like you've got your hands full. Can I help?", "Is there something I could do for you?"],
  trade: ["Show me what you've got.", "I'm buying, if the price is right."],
  train: ["Would you teach me what you know? I can pay 8 gold."],
  work: ["I'm looking for work. Anything going?"],
  bye: ["I'll leave you to it.", "Safe roads.", "Until next time."],
  ask: ["I'd like to ask you something."],
  words: ["Let me put it another way…"],
  back: ["Never mind. Where were we?"],
  trouble: ["There's something wrong here, isn't there? What is it?"],
};

function myLine(kind, npc) {
  return talkPick(MY_LINES[kind], npc.id, kind, npc.lineIndex || 0).replace("{me}", firstName(player.name));
}

// How a skill is named beside a choice: what's tested and how good you are at it, never how hard it is.
function skillTag(skill) {
  return `${SKILLS[skill].name} ${modSign(skillModifier(skill))}`;
}

// ------------------------------------------------------------------ Things to ask about

const ABOUT_ROLES = {
  Smith: "I beat iron until it does as it's told. Nails, mostly. People picture swords, but it's nails.", Baker: "Up at three, bread by five, asleep by eight. I've not seen a sunset since I was twenty.",
  Farmer: "I put things in the ground and argue with the sky about them. Some years I win.", Guard: "I stand here. Then I stand over there. When it's exciting, I wish I were standing here again.",
  "Watch Captain": "I keep the peace. Mostly that means knowing who's drunk, who's sorry, and who isn't.", Priest: "I listen. It's nine parts of the work. The tenth is bells.",
  Herbalist: "I pick it, dry it, grind it and tell people not to eat the leaves. They eat the leaves.", "Hedge Healer": "I set bones and catch babies. Don't mix them up.",
  Merchant: "I buy it where it's cheap and carry it to where it isn't. There's no more to it than that, except the bandits.", Peddler: "I walk. Pots, pins, ribbon, news. News weighs least and sells best.",
  Tavernkeep: "I pour, I listen, I mop. If I ever write it all down, half this town will have to leave.", Innkeeper: "Clean sheets and no questions. It's an honest living.",
  Brewer: "Barley, water, patience. I've plenty of two of those.", Hunter: "I bring down what we need, and leave the rest be. The woods keep count, you know.", Scout: "I go and look, and come back and say. You'd be surprised how few can do the second part.",
  Stablehand: "Horses are easy. It's the owners that kick.", Miller: "The river does the work. I just stop the stones from eating my fingers.", Carpenter: "Doors, coffins, cradles. All the same wood.",
  Fletcher: "Goose feather, ash shaft, steel tip. Get one of the three wrong and somebody goes hungry.", Tanner: "Hides come in stinking and go out as boots. I do the part in between.",
  Shepherd: "I count them. Then I count them again.", Goatherd: "They think they work for nobody. So do I. We understand each other.", Minstrel: "I sing for supper. On a good night, for breakfast too.",
  Scribe: "I write down what people agreed, so they can disagree about it properly later.", Woodcutter: "I turn big wood into small wood.", Cooper: "Barrels. You never think about barrels until one leaks.",
  Teamster: "I drive the wagon. I've seen every ditch between here and the coast.", Laborer: "Whatever wants lifting, I lift it.", Traveler: "I was going somewhere, once. Now I mostly just go.",
};

const HOOK_TALK = {
  "missing sheep near the west copse": "Sheep. Six of them gone by the west copse, and not a scrap of wool on the thorns. Wolves leave wool.",
  "strange tracks around the millrace": "There are tracks by the millrace. Barefoot, and too long in the toe. The miller says otters. The miller's never seen an otter.",
  "a locked cellar beneath the market store": "There's a cellar under the market store that nobody will admit to having the key for. At night you can hear it settling. That's the word they use.",
  "a fever spreading from the river huts": "There's a fever down at the river huts. Three down already. We leave food at the gate and nobody looks anybody in the eye.",
  "smoke rising from the quarry road": "Smoke, on the quarry road. That quarry's been shut nine years. Somebody's keeping warm up there.",
  "a courier overdue from Thornbridge": "The Thornbridge courier's four days late. She's never been late. I've known her walk it on a sprained ankle.",
};

const FLAVOR_TALK = {
  river: "It's the river that made us and the river that floods us.", mining: "Everything here has a bit of dust on it, including the soup.", forest: "The trees were here first, and they don't let you forget it.",
  farming: "Good soil, bad roads, decent people.", trade: "Everyone passes through sooner or later. Some of them even pay.", coast: "You'll smell of fish by Thursday. You stop noticing by Friday.",
};

function aboutPlace(npc) {
  const name = worldModel?.name || npc.homeName || "this place";
  const rank = worldModel?.settlement?.rank;
  const size = rank === "hamlet" ? "There's hardly enough of us to have an argument." : rank === "city" ? "You could live here all your life and not meet half of it." : "Big enough to get lost in once.";
  const law = (worldModel?.residents || []).some((res) => /Guard|Captain/.test(res.role)) ? "The watch are fair, if you don't give them a reason not to be." : "There's no watch to speak of. We look after our own.";
  return `"${name}? ${FLAVOR_TALK[worldModel?.settlement?.flavor] || "It's quiet, mostly, and I'll thank you to leave it that way."} ${size} ${law}"`;
}

const FIND_PEOPLE = {
  Smith: "you want metal mended", Herbalist: "you need a cure for something", Priest: "your conscience is troubling you", Merchant: "you need supplies", Fletcher: "you want arrows that fly straight", Tanner: "you've hides to sell or leather to buy",
  Baker: "you're hungry", Hunter: "you want to know the woods", "Watch Captain": "you're in trouble, or want to stay out of it", Peddler: "you like a bargain", Carpenter: "it's made of wood", Stablehand: "you've a horse to look after", Tavernkeep: "you want work, or a drink",
  Scribe: "it needs writing down", Brewer: "you like it strong", Miller: "you need flour",
};

function aboutPeople(npc) {
  const others = (worldModel?.residents || []).filter((res) => res.id !== npc.id && FIND_PEOPLE[res.role] && !worldMemory.recruited?.[res.id]);
  if (!others.length) return `"There's only us. You've met most of us by now."`;
  const at = Math.abs(hashString(`${npc.id}:${npc.askedPeople = (npc.askedPeople || 0) + 1}`)) % others.length;
  const pick = [others[at], others[(at + 1 + Math.floor(others.length / 2)) % others.length]].filter((res, i, all) => all.indexOf(res) === i);
  const where = (res) => {
    const spot = townLive.get(res.id)?.npc || res;
    const way = compassBetween(player.x, player.y, spot.x, spot.y);
    return gameMode === "world" && Number.isFinite(spot.x) ? `, ${way.name} of here` : "";
  };
  return `"${pick.map((res) => `If ${FIND_PEOPLE[res.role]}, find ${res.name}${where(res)}.`).join(" ")}"`;
}

function aboutSelf(npc) {
  const job = ABOUT_ROLES[npc.role] || "I do what needs doing. There's always something.";
  const tail = temperamentOf(npc).outgoing ? "But I could talk about it all day, so stop me." : "There. That's more than I've said all week.";
  return `"${job}${shownMood(npc) >= 3 ? ` ${tail}` : ""}"`;
}

const aboutWorry = (npc) => `"${HOOK_TALK[npc.hook] || `It's ${npc.hook}. I don't like it.`}"`;

// ------------------------------------------------------------------ The choices on show

// Buttons that came with a label get said out loud instead.
const SPOKEN_LABELS = [
  [/^Join Me \(25 gold\)$/, () => "Come with me. There's 25 gold in it for you now, and more on the road."],
  [/^Join Me$/, () => "I could use someone like you on the road. Come with me?"],
  [/^Hire \((\d+) gold\)$/, (m) => `${m[1]} gold, and you fight beside me. Agreed?`],
  [/^Tend Wounds$/, () => "You're hurt. Hold still and let me see to that."],
];

{
  renderConversation = function renderConversationSpoken() {
    const npc = activeNpc;
    if (!npc) return;
    drawFeelings(npc);
    const asks = document.getElementById("npcAsks");
    document.getElementById("npcTones").innerHTML = "";
    asks.innerHTML = "";
    const add = (line, run, { tag = "", kind = "", disabled = false, note = "", silent = false } = {}) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `reply ${kind}`;
      const act = /^\(.*\)$/.test(line);
      button.innerHTML = `<span>${escapeHtml(act ? line.slice(1, -1) : line)}</span>${tag ? `<small>${escapeHtml(withoutDc(tag))}</small>` : ""}`;
      if (act) button.classList.add("deed");
      if (note) button.title = withoutDc(note);
      wearManner(button, kind.split(" ").map((word) => MANNER_OF_KIND[word]).find(Boolean));
      button.disabled = disabled;
      button.addEventListener("click", () => {
        talkFinish();
        if (!silent) talkAdd("me", act ? `You ${line[1].toLowerCase()}${line.slice(2, -1)}`.replace(/\byour\b/g, "your") : line, { kind: act ? "act" : "speech" });
        run();
      });
      asks.append(button);
      return button;
    };
    const tone = (id) => {
      const info = TONES[id];
      const spent = id === "read" ? !canRead(npc) : !!npc.spent[id];
      add(myLine(id, npc), () => useTone(id), { tag: spent ? (id === "read" ? "Nothing new to see" : "Already tried. Rest first") : info.skill ? `${info.label} · ${skillTag(info.skill)}` : info.label, kind: `tone-${id}`, disabled: spent, note: info.hint });
    };
    const menu = (id, line, tag = "") => add(line, () => {
      talk.menu = id;
      renderConversation();
    }, { silent: true, kind: id === "ask" ? "curious" : "more", tag });
    // Anything the rest of the game wants to offer comes in with a label.
    const ask = (label, run, title = "") => {
      const spoken = SPOKEN_LABELS.map(([test, say]) => label.match(test) && say(label.match(test))).find(Boolean);
      add(spoken || label, run, { kind: /gold/i.test(label) ? "coin" : /^(Join|Tend)/.test(label) ? "warm" : "", tag: title.length < 74 ? title : title.split("·")[0], note: title });
    };

    if (npc.knockedOut) {
      add(myLine("bye", npc), closeNpc, { kind: "leave" });
      return;
    }
    if (npc.attitude === 0) {
      add(myLine("apology", npc), apologize, { kind: "warm", tag: skillTag("persuasion"), disabled: !!npc.spent.apology });
      tone("read");
      add(myLine("fight", npc), startBrawl, { tag: "Attack them", kind: "tone-mean" });
    } else if (talk.menu === "ask") {
      const quiz = (line, answer) => add(line, () => {
        npc.lineIndex = (npc.lineIndex || 0) + 1;
        say(npc, answer(npc));
        renderConversation();
      }, { kind: "curious" });
      quiz("What is it you do?", aboutSelf);
      quiz(`What's ${worldModel?.name && gameMode !== "dungeon" ? worldModel.name : "it"} like?`, aboutPlace);
      quiz("Who should I know here?", aboutPeople);
      quiz("Something's bothering you.", aboutWorry);
      menu("main", myLine("back", npc));
    } else if (talk.menu === "words") {
      for (const id of ["charm", "joke", "business", ...(npcTrades(npc) ? ["haggle"] : []), "lie", "mean", "threaten", "pickpocket"]) tone(id);
      menu("main", myLine("back", npc));
    } else {
      if (npc === tavernkeeper) add(myLine("work", npc), openQuestPanel, { kind: "coin", tag: "Quests" });
      tone("friendly");
      tone("read");
      add(myLine("rumor", npc), askRumor, { kind: "curious" });
      menu("ask", myLine("ask", npc));
      if (npcTrades(npc)) add(myLine("trade", npc), showWares, { kind: "coin", tag: "Trade" });
      if (!npc.helped) add(myLine("help", npc), offerHelp, { kind: "warm", tag: skillTag(helpSkillFor(npc)) });
      if ((npc.serviceTags || []).includes("Training")) add(myLine("train", npc), trainWith, { kind: "coin", tag: "8 gold, +20 XP" });
      if (typeof companionAskButtons === "function") companionAskButtons(npc, ask);
      const land = storyLandHere();
      if (land && (npc === tavernkeeper || /Tavernkeep|Innkeep|Minstrel|Watch Captain|Peddler/.test(npc.role || "")) && talesOf(land).some((tale) => !taleState(tale).heard && !taleState(tale).e)) {
        add(myLine("trouble", npc), () => {
          const rumor = storyRumor(land);
          if (rumor) tellRumor(npc, rumor);
          renderConversation();
        }, { kind: "ask-story" });
      }
      menu("words", myLine("words", npc));
      add(myLine("bye", npc), closeNpc, { kind: "leave" });
    }
    asks.scrollTop = 0;
  };

  const baseOpen = openNpc;
  openNpc = function openNpcTalking(npc) {
    if (!npc) return;
    talk.menu = "main";
    talk.npc = npc;
    talk.story = null;
    talkClear(document.getElementById("npcLog"));
    const first = !npc.met;
    ui.npcText.textContent = "";
    talk.greeting = true;
    baseOpen(npc);
    talk.greeting = false;
    if (activeNpc !== npc) return;
    talkClear(document.getElementById("npcLog"));
    talk.face = faceOf(npc);
    ui.npcText.textContent = helloFrom(npc, first);
  };

  const baseClose = closeNpc;
  closeNpc = function closeNpcTalking() {
    if (activeNpc) talkClear(document.getElementById("npcLog"));
    talk.npc = null;
    baseClose();
    document.getElementById("tradeSay").textContent = "";
  };

  // A skill you leaned on gets a word on how it went.
  const baseTone = useTone;
  useTone = function useToneWithVerdict(id) {
    const npc = activeNpc;
    const skill = TONES[id]?.skill;
    const before = lastRoll.at;
    if (npc) npc.lineIndex = (npc.lineIndex || 0) + 1;
    talk.verdict = skill ? { skill, before } : null;
    baseTone(id);
    talk.verdict = null;
  };

  const baseSay = say;
  say = function sayWithVerdict(npc, line) {
    if (talk.verdict && lastRoll.at !== talk.verdict.before) {
      talkAdd("note", `${SKILLS[talk.verdict.skill].name}: ${lastRoll.success ? "success" : "failure"}`, { kind: lastRoll.success ? "good" : "bad", wait: 1 });
      talk.verdict = null;
    }
    baseSay(npc, line);
    // It's on the page in front of you; no need for it over their head as well.
    if (npc === activeNpc) npc.speechTimer = 0;
  };
}

// The last roll made, for anything that wants to say how it went.
const lastRoll = { at: 0, success: false, total: 0, dc: 0 };
{
  const base = rollD20;
  rollD20 = function rollD20Noted(...args) {
    const result = base(...args);
    lastRoll.at += 1;
    lastRoll.success = !!result.success;
    lastRoll.total = result.total;
    lastRoll.dc = args[1] ?? 0;
    return result;
  };
}

// ------------------------------------------------------------------ Trading, in the same window

document.getElementById("tradeBack").addEventListener("click", () => {
  ui.npcServicePanel.innerHTML = "";
  document.getElementById("tradeSay").textContent = "";
  if (activeNpc) renderConversation();
});

// ------------------------------------------------------------------ Story scenes and your companions

// Whoever a scene is with, if it's with anybody.
function sceneFolk(title) {
  const comp = party().find((entry) => entry.name === title);
  if (comp) return comp;
  return stories.near.find((site) => site.person?.name === title)?.person || null;
}

{
  const panel = document.getElementById("encounterPanel");
  const log = document.getElementById("encounterLog");
  const holder = document.getElementById("encounterOptions");
  const words = document.getElementById("encounterText");

  showStoryPanel = function showStoryPanelSpoken({ eyebrow, title, text, notes = [], options }) {
    closeNpc();
    // The next beat of the same talk carries on underneath the last one.
    const same = talk.story?.title === title && (!panel.classList.contains("hidden") || performance.now() - talk.closedAt < 60);
    const folk = same ? talk.story.folk : sceneFolk(title);
    activeSite = { kind: "storyPanel", title, done: false };
    document.getElementById("encounterKind").textContent = eyebrow;
    document.getElementById("encounterTitle").textContent = title;
    words.textContent = "";
    panel.classList.add("talking");
    panel.classList.toggle("faceless", !folk);
    panel.classList.remove("hidden");
    if (!same) {
      talkClear(log);
      talk.face = folk ? faceOf(folk) : null;
      talk.mood = 3;
    }
    talk.story = { title, folk };
    if (folk) talkThem(text, title);
    else talkAdd("them", withoutDc(text), { kind: "scene", wait: 0 });
    for (const note of notes) talkAdd("note", withoutDc(note).replace(/^- /, ""), { kind: /^-|fail/i.test(note) ? "bad" : "good" });
    holder.innerHTML = "";
    for (const option of options) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `reply${option.leave ? " leave" : ""}`;
      button.innerHTML = `<span>${escapeHtml(option.label)}</span>${option.detail ? `<small>${escapeHtml(withoutDc(option.detail))}</small>` : ""}`;
      button.disabled = !!option.disabled;
      if (!option.leave) wearManner(button, option.manner ?? mannerOf(option.label, { detail: option.detail }));
      button.addEventListener("click", () => {
        talkFinish();
        if (!option.leave) talkAdd("me", folk && !/^(Give|See to|Make a fuss|Part ways|Wait here)/.test(option.label) ? option.label : `You ${option.label[0].toLowerCase()}${option.label.slice(1)}`, { kind: "act" });
        option.run();
      });
      holder.append(button);
    }
    holder.scrollTop = 0;
  };

  const baseClose = closeSkillSite;
  closeSkillSite = function closeSkillSiteTalking() {
    if (!panel.classList.contains("hidden")) talk.closedAt = performance.now();
    baseClose();
    if (talk.story) {
      if (talk.typing) talkFinish();
      if (!activeNpc) talk.face = null;
    }
  };
  document.getElementById("closeEncounter").addEventListener("click", () => {
    if (activeSite) closeSkillSite();
  });

  // Everything else that uses this window: a scene in front of you and what you might try.
  const baseSite = openSkillSite;
  openSkillSite = function openSkillSitePlain(site) {
    if (site && !site.done && !["story", "clue", "body"].includes(site.kind)) {
      panel.classList.remove("talking");
      panel.classList.add("faceless");
      talk.story = null;
      talkClear(log);
    }
    baseSite(site);
  };
}
