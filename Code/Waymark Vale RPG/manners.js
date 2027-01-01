"use strict";
// What kind of thing it is to say or do: friendly, hostile, sly, curious, or about money.
// Every window with choices in it asks here, so a color always means the same thing.

const MANNERS = { friendly: "Friendly", hostile: "Hostile", sly: "Sly", curious: "Curious", money: "Money" };

const MANNER_OF_SKILL = {
  intimidation: "hostile", deception: "sly", stealth: "sly", sleight: "sly",
  persuasion: "friendly", performance: "friendly", animal: "friendly", medicine: "friendly", religion: "friendly",
  insight: "curious", investigation: "curious", perception: "curious", arcana: "curious", history: "curious", nature: "curious", survival: "curious",
};

// The ways of talking, and the labels the talk window already puts on its own lines.
const MANNER_OF_KIND = {
  "tone-friendly": "friendly", "tone-charm": "friendly", "tone-joke": "friendly", warm: "friendly",
  "tone-mean": "hostile", "tone-threaten": "hostile",
  "tone-lie": "sly", "tone-pickpocket": "sly",
  "tone-read": "curious", curious: "curious", "ask-story": "curious",
  "tone-business": "money", "tone-haggle": "money", coin: "money",
};

// Choices whose words would give the wrong idea.
const MANNER_BY_NAME = new Map(Object.entries({
  "Let them have her": "hostile", "Burn it": "hostile", "Throw": "hostile", "Do as the glass says": "hostile", "Do something bad": "hostile",
  "Blow the flue under empty Redcinder": "hostile", "Evict the living, as contracted": "hostile", "Evict the dead": "hostile", "Fire Doris": "hostile",
  "Break every candle in the shop": "hostile", "Snap the oar": "hostile", "Take him by the collar": "hostile", "Tell him the bell will come for him": "hostile",
  "Tell him that you'll expose him": "hostile", "Refuse the court. Humans answer to nobody": "hostile", "Unmask the fox in the jury": "hostile",
  "Take the horn, and call his own guests down on him": "hostile", "Cut the bell down so it can't ring again": "hostile", "Leave him be": "friendly",
  "Lure them into an ambush": "hostile", "Sneak up for a surprise attack": "hostile", "Smoke them out": "hostile", "Lean in and tell him to run": "hostile",
  "Draw your weapon": "hostile", "Force the door": "hostile", "Rob the crypt": "sly", "Take the offerings": "sly", "Work at the lock": "sly", "Pick the lock": "sly",
  "Sell her out to the collectors": "sly", "Turn him in for the reward": "sly", "Smile, and steal his horn on the way out": "sly", "Say nothing to the others": "sly",
  "Swap the cups while she looks at the lamp": "sly", "Say nothing, and remember it": "sly", "Loot the camp": "sly",
  "Knock": "friendly", "Serve your time": "", "Talk your way out of it": "friendly", "Go and look into the Mirror for yourself": "curious",
  "Dagny Pike, for her son": "hostile", "Ivo Lund, whose saw it was": "hostile", "Doctor Vail, who signed it all away": "hostile",
  "Prudence Ashcombe, who sank her own ship": "hostile", "All of them. They all knew": "hostile", "Lady Ottoline did it, with the cocoa": "hostile",
  "Percival did it, for the money": "hostile", "Digby did it himself, and Mrs. Bunt burned the note": "hostile",
  "Drink the tea and thank her": "friendly", "Open the lake, and let it rest": "friendly", "Break the dam and give them back the sky": "friendly",
  "Get the children out while they hold": "friendly", "Read them their names, one by one": "friendly", "Offer to sit up with her and listen": "friendly",
  "Offer to empty the bucket": "friendly", "Offer them your water": "friendly", "Ask it nicely": "friendly", "She's right. Let her take back her days": "friendly", "Drink with him until he agrees": "friendly",
  "Cut the bell down so it can't ring again": "", "Watch what you've done": "", "Take the chest and run": "sly",
  "Fight the holmgang in his name": "hostile", "Buy it": "money", "Sell her a small memory": "money", "Take the fifty and tell him about the fund": "money",
}));

const MANNER_WORDS = [
  ["hostile", /^(fight|attack|kill|smash|strike|hunt|charge|threaten|demand|blame|burn|evict|drive (them|it|off|him|her)|put them out|go through them|finish it|stand in their way|break (her|him|it down)|rob|turn round and|be the knife|name (number|madam)|join the hunt|accuse)/i],
  ["sly", /^(steal|lie|trick|swap|sneak|slip (by|past)|creep|lure|claim|cheat|pick (her|his|the) (pocket|lock)|blame|bluff|set a trap)/i],
  ["curious", /^(ask|study|look|read|search|examine|inspect|listen|learn|note|go to (see|hear)|begin asking|remember|leaf|understand|find|follow|feel|watch|call for|smell|put your (ear|palm)|order in|recall|take his slate|take the note|take a (tracing|note|pinch)|copy|take (his|the) (method|list)|go straight to|take the (string|tile|trowel))/i],
  ["money", /^(pay|buy|bet|sell|hire|bargain|haggle|tip the)/i],
  ["friendly", /^(thank|give|offer|help|tell|let |forgive|free |share|bring|hand |comfort|say you're sorry|say good|say what|say aloud|say you'll|we are sorry|promise|sit |teach|join|accept|believe|marry|bury|spare|go with|sail with|row |agree|stay|sing|clear his|wake her|show her|talk|speak|fetch|feed|see to|make a fuss|come with|go in$|light|plant|swear|carry|have the|open (the doors|an)|draw up|walk|play|leave a stone|leave it unlit|call (the|after|her|in)|guard|hold the line|take her back|get (the children|her out)|load doris|train with|shout|wait for him|don't burn)/i],
];

function mannerOf(label, { skill, fight, pay, detail = "" } = {}) {
  const words = String(label).replace(/^["“(]+/, "");
  if (MANNER_BY_NAME.has(label)) return MANNER_BY_NAME.get(label);
  if (fight) return "hostile";
  if (pay || /^(Costs|Pay) \d/.test(detail)) return "money";
  const byWord = MANNER_WORDS.find(([, test]) => test.test(words))?.[0];
  // Somebody else may have written the skill into the small print.
  const leans = skill || Object.keys(SKILLS).find((id) => detail.startsWith(SKILLS[id].name));
  const bySkill = MANNER_OF_SKILL[leans];
  if (["hostile", "sly"].includes(bySkill)) return bySkill;
  if (["hostile", "sly"].includes(byWord)) return byWord;
  return bySkill || byWord || "";
}

// Marks a button. Whatever has no particular manner stays the color of the page.
function wearManner(button, manner) {
  if (!MANNERS[manner]) return;
  button.dataset.manner = manner;
  if (!button.title) button.title = MANNERS[manner];
}
