"use strict";
// How people really feel about you. Liking is only one part of it: they may trust you or not,
// think well of you or not, be afraid of you, and have a reason that's nothing to do with you.
// None of it is written on their face. You see the manner they put on; the rest takes Insight.

// What was there before you opened your mouth: [what you'd learn, when it can apply, what it does].
const SLANTS = {
  burned: ["Someone with a sword and a good story cheated them once. It's the kind of person you are they don't trust, more than you.", null, { trust: -2 }],
  lost: ["You remind them of somebody they lost. They keep nearly saying so.", null, { trust: 1 }],
  envy: ["They envy you. The road, the freedom of it. It comes out as sharpness.", null, { respect: 1, liking: -1 }],
  lonely: ["They're lonely, and would rather you didn't notice.", null, { trust: 1, liking: 1 }],
  hiding: ["They're hiding something. It's every question that frightens them, not just yours.", null, { trust: -1 }],
  steel: ["It's your weapon they keep looking at. They've seen what those do.", () => !!(getEquippedItem("weapon") || getEquippedItem("ranged")), { fear: 1 }],
  proud: ["They've decided you think you're better than them.", null, { respect: -1, liking: -1 }],
  need: ["They want to ask you for something, and can't find the way to start.", (npc) => !npc.helped, { trust: 1 }],
  worn: ["They're worn out. Most of what you're seeing isn't about you at all.", null, {}],
  famous: ["They know who you are. They've been telling people they'd met you, and now it's true.", () => player.level >= 4 && player.reputation >= 2, { respect: 2 }],
  feared: ["They've heard what you've done, and not the good parts.", () => player.reputation <= -2, { fear: 1, trust: -1 }],
  none: ["There's nothing behind it. What they feel is what you've given them.", null, {}],
};

const FRONTS = { open: "open", polite: "polite", gruff: "gruff", blank: "blank" };

function frontOf(npc) {
  const nature = temperamentOf(npc);
  const die = (npcSeedValue(npc) >>> 7) % 10;
  if (/Merchant|Peddler|Tavernkeep|Innkeep|Priest|Scribe|Minstrel/.test(npc.role || "")) return die < 6 ? FRONTS.polite : die < 8 ? FRONTS.open : FRONTS.blank;
  if (/Guard|Captain|Smith|Hunter|Woodcutter|Tanner/.test(npc.role || "")) return die < 4 ? FRONTS.gruff : die < 7 ? FRONTS.blank : FRONTS.open;
  if (nature.outgoing && !nature.thinking) return die < 7 ? FRONTS.open : FRONTS.polite;
  return [FRONTS.open, FRONTS.open, FRONTS.open, FRONTS.open, FRONTS.polite, FRONTS.polite, FRONTS.gruff, FRONTS.gruff, FRONTS.blank, FRONTS.blank][die];
}

// Someone you knew before they had feelings gets theirs the first time they're needed.
function feelingsOf(npc) {
  if (npc.feel) return npc.feel;
  const seed = npcSeedValue(npc) >>> 3;
  const fits = Object.keys(SLANTS).filter((id) => !SLANTS[id][1] || SLANTS[id][1](npc));
  const slant = fits[seed % fits.length];
  const push = SLANTS[slant][2];
  const mood = { Warm: 1, Curious: 1, Shrewd: -1, Guarded: -1 }[npc.mood] || 0;
  npc.feel = {
    slant,
    front: frontOf(npc),
    trust: clamp(mood + (push.trust || 0) + (npc.helped ? 2 : 0) - (npc.caughtLying ? 3 : 0), -3, 3),
    respect: clamp(push.respect || 0, -3, 3),
    fear: clamp((push.fear || 0) + (npc.bullied ? 2 : 0), 0, 3),
  };
  if (push.liking && !npc.met && npc.attitude > 0) npc.attitude = clamp(npc.attitude + push.liking, 1, 4);
  return npc.feel;
}

function feelChange(npc, { trust = 0, respect = 0, fear = 0 }) {
  const feel = feelingsOf(npc);
  feel.trust = clamp(feel.trust + trust, -3, 3);
  feel.respect = clamp(feel.respect + respect, -3, 3);
  feel.fear = clamp(feel.fear + fear, 0, 3);
}

const feelSign = (npc) => `${npc.attitude}|${feelingsOf(npc).trust}|${feelingsOf(npc).respect}|${feelingsOf(npc).fear}`;

// The manner they show you, on the same scale as how much they like you. Only open hatred can't be hidden.
function shownMood(npc) {
  const liking = npc.attitude ?? 2;
  if (liking === 0) return 0;
  const { front, fear } = feelingsOf(npc);
  if (front === "polite") return 3;
  if (front === "gruff") return liking >= 3 ? 2 : 1;
  if (front === "blank") return 2;
  return fear >= 2 ? Math.min(liking, 2) : liking;
}

// ------------------------------------------------------------------ What Insight tells you

const LIKING = [["Hates you", "They can't stand you"], ["Dislikes you", "They don't like you"], ["Undecided", "They haven't made up their mind about you"], ["Likes you", "They like you"], ["Fond of you", "They're truly fond of you"]];

// Everything besides liking, strongest first: [how strong, good or bad for you, in short, in full].
function otherFeelings(npc) {
  const { trust, respect, fear } = feelingsOf(npc);
  const out = [];
  if (trust) out.push([Math.abs(trust), trust > 0, trust >= 2 ? "Trusts you" : trust > 0 ? "Takes your word" : trust <= -2 ? "Doesn't trust you" : "Wary of you", trust >= 2 ? "they trust you" : trust > 0 ? "they'd take your word for most things" : trust <= -2 ? "they don't trust a word you say" : "they're wary of you"]);
  if (respect) out.push([Math.abs(respect), respect > 0, respect >= 2 ? "Looks up to you" : respect > 0 ? "Respects you" : "Thinks little of you", respect >= 2 ? "they look up to you" : respect > 0 ? "they think you know your business" : "they don't think much of you"]);
  if (fear) out.push([fear + 0.5, false, fear >= 2 ? "Afraid of you" : "Nervous", fear >= 2 ? "they're afraid of you" : "you make them nervous"]);
  return out.sort((a, b) => b[0] - a[0]);
}

function readInto(npc, margin) {
  const nature = temperamentOf(npc);
  const feel = feelingsOf(npc);
  const deep = margin >= 5;
  const rest = otherFeelings(npc).slice(0, deep ? 3 : 1);
  const likes = npc.attitude >= 3;
  const [, full] = LIKING[npc.attitude];
  // Feelings that pull the same way are joined; ones that don't are set against each other.
  const and = (list) => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`);
  const side = npc.attitude === 2 ? rest[0]?.[1] : likes;
  const same = rest.filter((row) => row[1] === side).map((row) => row[3]);
  const other = rest.filter((row) => row[1] !== side).map((row) => row[3]);
  let text = full;
  if (same.length) text += `${npc.attitude === 2 ? ", but" : ", and"} ${and(same)}`;
  if (other.length) text += `${same.length && npc.attitude === 2 ? ". Still, " : ", but "}${and(other)}`;
  text += ".";
  const shown = shownMood(npc);
  if (shown >= 3 && npc.attitude <= 2) text += " The smile is for customers.";
  else if (shown <= 2 && likes && shown > 0) text += " They'd sooner you didn't know it.";
  if (deep) {
    text += ` ${SLANTS[feel.slant][0]}`;
    text += ` ${nature.thinking ? "Plain dealing will get you further than warmth." : "A kind word would go a long way."} ${nature.planner ? "Jokes won't land." : "They'd enjoy a joke."}`;
  }
  npc.read = { sign: feelSign(npc), deep, short: [LIKING[npc.attitude][0], ...rest.map((row) => row[2])] };
  return text;
}

// You can look again once something has changed, or after a rest.
const canRead = (npc) => !npc.spent?.read || npc.readAt !== feelSign(npc);

const SURFACE = [["Makes no secret of hating you"], ["Short with you", "Gives you the edge of a shoulder"], ["Civil", "Gives nothing away"], ["Pleasant enough", "All smiles"], ["Glad to see you", "Lights up when you come near"]];

const noticing = (npc) => 10 + skillModifier("insight") + (hasFeat("observant") ? 5 : 0) >= npc.dc + 1;

// What the corner of your eye picks up without trying: that the face and the feeling don't match.
function glimpse(npc) {
  if (!noticing(npc)) return "";
  const gap = (npc.attitude ?? 2) - shownMood(npc);
  return gap <= -1 ? "It doesn't reach the eyes" : gap >= 1 ? "You're not sure they mean it" : "";
}

function drawFeelings(npc) {
  const box = document.getElementById("npcAttitude");
  const shown = shownMood(npc);
  const known = npc.read;
  const stale = known && known.sign !== feelSign(npc);
  box.className = `vibe${known ? " known" : ""}${stale ? " stale" : ""}`;
  const face = talkPick(SURFACE[shown], npc.id, "face");
  const hint = known ? "" : glimpse(npc);
  box.innerHTML = known
    ? `${known.short.map((word) => `<b>${escapeHtml(word)}</b>`).join("")}${stale ? "<small>when you last looked</small>" : ""}`
    : `<span>${escapeHtml(face)}${hint ? `. ${hint}` : ""}</span>`;
  box.title = known ? (stale ? "Something has changed since. Watch their face again." : "What you've read in them.") : "Only how they seem. Watch their face to learn more.";
  talk.mood = shown;
  ui.npcMood.parentElement.hidden = !known?.deep;
}

// ------------------------------------------------------------------ What changes them

const FEEL_OUTCOMES = {
  friendly: [{}, { trust: 1 }],
  charm: [{ trust: -1 }, {}],
  joke: [{}, { fear: -1 }],
  haggle: [{ respect: -1 }, { respect: 1 }],
  mean: [{ respect: -1, trust: -1 }, { fear: 1, trust: -1 }],
  threaten: [{ respect: -1, trust: -2 }, { fear: 2, trust: -2 }],
  lie: [{ trust: -3, respect: -1 }, { trust: 1 }],
  pickpocket: [{ trust: -3 }, {}],
};
for (const [id, [bad, good]] of Object.entries(FEEL_OUTCOMES)) {
  const base = TONE_OUTCOMES[id];
  TONE_OUTCOMES[id] = (npc, ok, nature) => {
    feelChange(npc, ok ? good : bad);
    base(npc, ok, nature);
  };
}
TONE_OUTCOMES.read = (npc, ok) => {
  npc.readAt = feelSign(npc);
  if (!ok) {
    ui.npcText.textContent = talkPick(["You watch their face, and it watches you back. Nothing.", "Whatever's going on in there, it stays in there.", "You can't tell what's manner and what's meant."], npc.id, npc.lineIndex || 0);
    return;
  }
  npc.readAdv = true;
  ui.npcText.textContent = readInto(npc, lastRoll.total - lastRoll.dc);
  firstTimeXp(npc, "read", 5, `Reading ${npc.name}`);
};

const TELLS = {
  up: ["Their shoulders come down a little.", "Something in their face eases.", "They turn to face you properly."],
  down: ["Their jaw sets.", "They take half a step back.", "The answer comes a beat later than it should."],
};

// A change of heart shows, if they're the sort to let it, or you're the sort to notice.
function showChange(npc, before) {
  if (npc.attitude === before || npc !== activeNpc || npc.attitude === 0) return;
  if (feelingsOf(npc).front !== "open" && !noticing(npc)) return;
  talkAdd("them", talkPick(TELLS[npc.attitude > before ? "up" : "down"], npc.id, npc.lineIndex || 0), { kind: "act" });
}

{
  const basePrepare = prepareNpc;
  prepareNpc = function prepareNpcWithFeelings(npc) {
    basePrepare(npc);
    npc.dc ||= 10 + (npcSeedValue(npc) % 6);
    npc.spent ||= {};
    feelingsOf(npc);
  };

  const baseOpen = openNpc;
  openNpc = function openNpcCalmer(npc) {
    // Fright fades with a night between.
    if (npc?.feel?.fear && npc.spentEpoch !== (player.restEpoch || 0)) npc.feel.fear -= 1;
    baseOpen(npc);
  };

  const baseDc = toneDc;
  toneDc = function toneDcWithFeelings(npc, id) {
    const { trust, respect, fear, front } = feelingsOf(npc);
    const shift = {
      friendly: -trust, charm: -Math.sign(trust), joke: fear, haggle: -respect, lie: -trust,
      mean: respect - fear, threaten: respect - fear * 2, read: front === "open" ? -2 : 2,
    }[id] || 0;
    return clamp(baseDc(npc, id) + shift, 5, 25);
  };

  const baseTone = useTone;
  useTone = function useToneAgain(id) {
    if (id === "read" && activeNpc?.spent && canRead(activeNpc)) delete activeNpc.spent.read;
    baseTone(id);
  };

  const baseBusiness = toneBusiness;
  toneBusiness = function toneBusinessNoted(npc) {
    if (npc.attitude > 0) feelChange(npc, { respect: 1 });
    baseBusiness(npc);
  };

  const basePrice = priceFor;
  priceFor = function priceForFeelings(npc, item) {
    const price = basePrice(npc, item);
    return npc?.feel?.fear >= 2 ? Math.max(1, Math.round(price * 0.95)) : price;
  };
}

NPC_MEMORY_FIELDS.push("feel", "read", "readAt");
