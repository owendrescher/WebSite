"use strict";
// Places of interest scattered over the wilds, hidden caches, enemy camps and
// the stashes in dungeon rooms. They are skill sites underneath, so they use
// the same panel, checks and save memory as every other scene in the game.

const POI_LABELS = {
  well: "Old Well", statue: "Statue", shrine: "Wayside Shrine", stones: "Standing Stones", graveyard: "Graveyard", tower: "Ruined Tower",
  wreck: "Wagon Wreck", hut: "Hermit's Hut", farm: "Abandoned Farm", watchtower: "Watchtower", camp: "Enemy Camp", fairy: "Fairy Ring",
  bones: "Giant Bones", cairn: "Cairn", hive: "Hive Tree", blind: "Hunter's Blind",
};

const POI_WEIGHTS = {
  meadow: { well: 7, statue: 5, shrine: 3, wreck: 3, farm: 4, watchtower: 2, camp: 3, graveyard: 2, stones: 1, hive: 2 },
  orchard: { well: 5, statue: 3, shrine: 2, farm: 6, wreck: 1, hive: 4, camp: 2 },
  heath: { well: 2, stones: 5, cairn: 3, statue: 3, graveyard: 2, camp: 3, tower: 2, bones: 2, shrine: 1 },
  broadwood: { well: 2, statue: 2, fairy: 4, hut: 3, hive: 3, blind: 3, shrine: 2, camp: 4, tower: 1, stones: 1 },
  pinewood: { well: 2, blind: 4, hut: 3, camp: 4, cairn: 2, tower: 2, fairy: 2, watchtower: 2 },
  fen: { well: 1, statue: 1, hut: 3, graveyard: 3, fairy: 2, wreck: 1, shrine: 2, camp: 3, bones: 3 },
  highland: { well: 2, cairn: 4, watchtower: 4, tower: 3, camp: 3, stones: 2, bones: 3, statue: 3 },
  crags: { cairn: 4, tower: 3, camp: 4, bones: 3, watchtower: 2, statue: 1 },
  peaks: { cairn: 5, bones: 3, statue: 1 },
  autumnwood: { well: 2, statue: 2, fairy: 4, hut: 3, hive: 3, blind: 3, shrine: 3, camp: 3, stones: 1 },
  taiga: { blind: 4, hut: 3, camp: 4, cairn: 3, tower: 1, bones: 2 },
  tundra: { cairn: 5, bones: 4, stones: 3, camp: 2, tower: 1 },
  icefield: { cairn: 4, bones: 5, wreck: 1, stones: 1 },
  steppe: { well: 4, stones: 3, camp: 5, cairn: 3, bones: 3, watchtower: 2, farm: 1 },
  savanna: { well: 4, statue: 2, camp: 4, stones: 2, bones: 3, shrine: 2, hut: 2 },
  scrub: { well: 5, bones: 4, camp: 4, statue: 2, wreck: 2, cairn: 2 },
  badlands: { cairn: 3, bones: 4, camp: 5, tower: 3, statue: 2 },
  desert: { well: 3, statue: 4, bones: 5, wreck: 3, tower: 2, camp: 2 },
  jungle: { statue: 4, shrine: 3, fairy: 2, hut: 3, camp: 3, stones: 2, hive: 2 },
  bayou: { hut: 4, graveyard: 3, bones: 3, fairy: 2, wreck: 2, camp: 2 },
  ashland: { bones: 5, cairn: 3, tower: 3, camp: 2, statue: 1 },
};

const STATUE_SUBJECTS = ["Queen Ysolde", "the Lantern Saint", "a nameless knight", "King Oswin the Lame", "a weeping mother", "the First Warden", "a hooded scholar", "Saint Harrow of the Plough"];
const SHRINE_GODS = ["the Lantern Saint", "the Harvest Mother", "the Quiet Road", "the Old Oak", "the Keeper of Fords"];

const CAMP_CREWS = {
  fields: [
    { stash: "camp_bandit", label: "Bandit Camp", profile: { kind: "Bandit", hp: 11, ac: 12, attack: 3, damage: [1, 6, 2], xp: 40, intent: "Rush with a rough blade." } },
    { stash: "camp_bandit", label: "Poachers' Camp", profile: { kind: "Poacher", hp: 10, ac: 12, attack: 3, damage: [1, 8, 1], xp: 40, intent: "Loose an arrow then run." } },
  ],
  woods: [
    { stash: "camp_goblin", label: "Goblin Camp", profile: { kind: "Goblin Delver", hp: 12, ac: 13, attack: 3, damage: [1, 6, 1], xp: 50, intent: "Slides in and cuts at the gaps." } },
    { stash: "camp_bandit", label: "Bandit Camp", profile: { kind: "Bandit Scout", hp: 12, ac: 12, attack: 3, damage: [1, 8, 1], xp: 45, intent: "Look for an opening." } },
  ],
  mountains: [
    { stash: "camp_raider", label: "Raider Camp", profile: { kind: "Raider", hp: 14, ac: 13, attack: 4, damage: [1, 8, 2], xp: 55, intent: "Crash downhill hard." } },
    { stash: "camp_goblin", label: "Kobold Warren", profile: { kind: "Kobold Sapper", hp: 9, ac: 13, attack: 3, damage: [1, 4, 2], xp: 40, intent: "Darts in with a sharpened spike." } },
  ],
  river: [
    { stash: "camp_river", label: "River Knives' Camp", profile: { kind: "River Knife", hp: 10, ac: 13, attack: 4, damage: [1, 6, 2], xp: 42, intent: "Strike from wet cover." } },
  ],
};

function weightedKey(random, weights) {
  const entries = Object.entries(weights);
  let pick = random() * entries.reduce((sum, entry) => sum + entry[1], 0);
  for (const [key, weight] of entries) {
    pick -= weight;
    if (pick <= 0) return key;
  }
  return entries[0][0];
}

function poiDc(base, tier) {
  return base + Math.floor(tier * 0.7);
}

function poiXp(base, tier) {
  return Math.round(base * (1 + tier * 0.5));
}

// What a place offers. Options read like the rest of the game's skill scenes.
const POI_BUILDERS = {
  well(ctx) {
    return {
      title: "The Old Well", solid: 22,
      text: "A mossy stone well with a rotted bucket rope. The water far below is black and very still, and something down there catches the light.",
      options: [
        { label: "Draw a drink", free: true, repeat: true, onceARest: true, ok: "Cold, clean and tasting faintly of iron. You feel steadier.", reward: { heal: 4 + player.level * 2 } },
        { label: "Climb down after the glint", skill: "athletics", dc: poiDc(12, ctx.tier), ok: "Hand over hand down the slick stones. Coins and keepsakes lie on a ledge, a century of wishes.", fail: "The stones give way and you land hard in freezing water.", reward: { loot: "well", xp: poiXp(20, ctx.tier) }, penalty: { damage: [1, 4] } },
      ],
    };
  },
  statue(ctx, random) {
    const subject = randomChoice(random, STATUE_SUBJECTS);
    return {
      title: `Statue of ${subject.replace(/^a /, "a ")}`, solid: 22,
      text: `A weathered statue of ${subject} stands alone here, one hand worn smooth by passing travellers. The plinth has a seam you could miss.`,
      options: [
        { label: "Recall who this was", skill: "history", dc: poiDc(11, ctx.tier), ok: "You remember the tale, and the old road it was set here to guard.", fail: "The name means nothing to you.", reward: { xp: poiXp(35, ctx.tier) } },
        { label: "Examine the plinth", skill: "investigation", dc: poiDc(13, ctx.tier), ok: "A stone slides aside. Someone trusted this hiding place with their savings.", fail: "You find the seam, but nothing you try will shift it.", reward: { loot: "statue" } },
        { label: "Touch the worn hand for luck", free: true, repeat: true, onceARest: true, ok: "It's a small ritual, and you walk on a little lighter for it.", reward: { heal: 3 } },
      ],
    };
  },
  shrine(ctx, random) {
    const god = randomChoice(random, SHRINE_GODS);
    return {
      title: `Shrine of ${god.replace(/^the /, "")}`, solid: 20,
      text: `A small wayside shrine to ${god}, draped in faded ribbons. A clay bowl holds a few offerings, and the candle stubs are not very old.`,
      options: [
        { label: "Kneel and pray", skill: "religion", dc: poiDc(10, ctx.tier), repeat: true, onceARest: true, onceOnFail: true, ok: "Warmth settles across your shoulders and the old aches ease.", fail: "The words feel thin today. Nothing answers.", reward: { heal: 6 + player.level * 2, xp: poiXp(10, ctx.tier) } },
        { label: "Take the offerings", skill: "sleight", dc: poiDc(9, ctx.tier), ok: "You pocket the offerings. Nobody is watching, as far as you can tell.", fail: "The bowl cracks loudly and you leave feeling looked at.", reward: { loot: "coffer", reputation: -1 } },
      ],
    };
  },
  stones(ctx) {
    return {
      title: "The Standing Stones", solid: 0,
      text: "A ring of tall grey stones leans inward. The air between them hums, and the grass inside grows in slow spirals. Something is tucked beneath the altar stone.",
      options: [
        { label: "Read the ogham", skill: "arcana", dc: poiDc(13, ctx.tier), ok: "The marks are a warding, long spent. Its keeper's offerings are yours for the taking.", fail: "The hum climbs up your teeth and you stagger back.", reward: { loot: "stones", xp: poiXp(40, ctx.tier) }, penalty: { damage: [1, 6] } },
        { label: "Place the age of the stones", skill: "history", dc: poiDc(12, ctx.tier), ok: "Older than the kingdoms. You'll know the style again, and that is worth knowing.", fail: "They are old. That's all you can say.", reward: { xp: poiXp(35, ctx.tier) } },
      ],
    };
  },
  graveyard(ctx) {
    const fightHp = 12 + ctx.tier * 3;
    return {
      title: "The Forgotten Graveyard", solid: 0,
      text: "Tilted headstones behind a sagging iron fence. The newest mound is old, and one of the crypt doors stands slightly ajar.",
      options: [
        { label: "Say the proper rites", skill: "religion", dc: poiDc(11, ctx.tier), ok: "You see the dead properly settled. A grateful stillness falls, and an offering comes to light.", fail: "Your words do nothing but disturb the crows.", reward: { loot: "grave", xp: poiXp(30, ctx.tier), reputation: 1 } },
        { label: "Rob the crypt", skill: "investigation", dc: poiDc(13, ctx.tier), ok: "You find the false floor before it finds you, and the good things beneath it.", fail: "A hand closes around your ankle.", reward: { loot: "grave" }, fight: { kind: dangerFoeName("Skeleton Sentry", ctx.tier), hp: fightHp, ac: 13, attack: 4 + Math.floor(ctx.tier / 2), damage: [1, 6, 2], xp: poiXp(70, ctx.tier) } },
      ],
    };
  },
  tower(ctx) {
    return {
      title: "The Ruined Tower", solid: 30,
      text: "A broken stump of a tower, its stair long gone. Up where the second floor used to be, a door still hangs in its frame. From the top you could see for miles.",
      options: [
        { label: "Climb the broken wall", skill: "athletics", dc: poiDc(13, ctx.tier), ok: "You haul yourself up. An old strongroom sits untouched, and the view shows you the country for miles.", fail: "A handhold crumbles and you drop back into the rubble.", reward: { loot: "tower", reveal: 12, xp: poiXp(25, ctx.tier) }, penalty: { damage: [1, 6] } },
        { label: "Search the rubble", skill: "perception", dc: poiDc(12, ctx.tier), ok: "Under the fallen beams you spot the corner of an iron-bound box.", fail: "Stone, mortar and a very surprised rat.", reward: { loot: "coffer" } },
      ],
    };
  },
  wreck(ctx) {
    return {
      title: "The Wagon Wreck", solid: 22,
      text: "A trade wagon lies on its side with one wheel gone. The crates have been pulled about, but whoever did it was in a hurry.",
      options: [
        { label: "Go through the cargo", skill: "investigation", dc: poiDc(10, ctx.tier), ok: "Under the false bottom of the wagon bed, the real goods are still packed in straw.", fail: "Splinters and spoiled grain. If there was anything good, you can't find it.", reward: { loot: "wagon" } },
        { label: "Read what happened", skill: "survival", dc: poiDc(11, ctx.tier), ok: "Hoofprints, a hard turn, then a broken axle. You learn the way this road goes wrong.", fail: "Too much rain since. The ground has forgotten.", reward: { xp: poiXp(30, ctx.tier) } },
      ],
    };
  },
  hut(ctx) {
    return {
      title: "The Hermit's Hut", solid: 30,
      text: "Smoke curls from a turf-roofed hut hung with drying herbs. A wary old hermit watches you from the doorway, one hand on a stick.",
      options: [
        { label: "Win them over", skill: "persuasion", dc: poiDc(11, ctx.tier), ok: "After a long silence, the hermit grunts and hands you a wrapped bundle and sketches the country on the dirt with their stick.", fail: "The door closes, politely but firmly.", reward: { loot: "hermit", reveal: 8 } },
        { label: "Tend the hermit's bad leg", skill: "medicine", dc: poiDc(11, ctx.tier), ok: "You clean and bind it properly. They insist you eat, and they tell you what they know about the land.", fail: "You make it no better. The hermit waves you off.", reward: { heal: 8, xp: poiXp(35, ctx.tier), reputation: 1 } },
      ],
    };
  },
  farm(ctx) {
    return {
      title: "The Abandoned Farm", solid: 34,
      text: "The roof has fallen in and the fields have gone to seed. Whoever lived here left fast, and the cellar door is still barred from outside.",
      options: [
        { label: "Force the cellar door", skill: "athletics", dc: poiDc(10, ctx.tier), ok: "The bar snaps. The shelves are still stocked, and it all smells surprisingly fine.", fail: "Your shoulder gives up before the door does.", reward: { loot: "farm" }, penalty: { damage: [1, 3] } },
        { label: "Work out why they left", skill: "investigation", dc: poiDc(12, ctx.tier), ok: "A hidden letter, a buried purse and a sad story. You take the purse.", fail: "Whatever drove them off, it left no note.", reward: { loot: "farm", xp: poiXp(20, ctx.tier) } },
      ],
    };
  },
  watchtower(ctx) {
    return {
      title: "The Old Watchtower", solid: 26,
      text: "A timber watchtower stands over the land on four tall legs. The ladder is still sound. A crate has been lashed to the platform up top.",
      options: [
        { label: "Climb up and look out", free: true, ok: "The country opens up below you, and you mark every landmark you can pick out onto your map.", reward: { reveal: 16, xp: poiXp(15, ctx.tier) } },
        { label: "Cut down the old crate", skill: "acrobatics", dc: poiDc(12, ctx.tier), ok: "You lean out over the drop, cut the lashings and catch it. Your map gets a little fuller too.", fail: "The crate falls, and so do you, a little.", reward: { loot: "crate", reveal: 10 }, penalty: { damage: [1, 4] } },
      ],
    };
  },
  fairy(ctx) {
    return {
      title: "The Fairy Ring", solid: 0,
      text: "A perfect ring of pale mushrooms stands in the grass, and the air inside it smells of rain. Everyone knows you shouldn't step in. Faint music seems to come from nowhere.",
      options: [
        { label: "Gather from the ring", skill: "nature", dc: poiDc(12, ctx.tier), ok: "You cut only what you should, and leave a pinch of salt. The harvest is rich.", fail: "You pick the wrong cap. Your hands burn and swell.", reward: { loot: "ring" }, penalty: { damage: [1, 4] } },
        { label: "Dance to the music", skill: "performance", dc: poiDc(13, ctx.tier), ok: "Laughter from nowhere. When you stop, something glitters at your feet.", fail: "The music stops very suddenly. You feel foolish, and a little afraid.", reward: { loot: "ring", xp: poiXp(25, ctx.tier) } },
      ],
    };
  },
  bones(ctx) {
    return {
      title: "The Giant's Bones", solid: 0,
      text: "Ribs as tall as a house curve out of the earth, bleached white and furred with lichen. Whatever this was, it lay down here a long, long time ago.",
      options: [
        { label: "Work out what it was", skill: "nature", dc: poiDc(11, ctx.tier), ok: "Hill giant, by the shoulder. You sketch it for anyone who cares.", fail: "Big. Dead. That's as far as you get.", reward: { xp: poiXp(35, ctx.tier) } },
        { label: "Pry a piece loose", skill: "athletics", dc: poiDc(12, ctx.tier), ok: "It comes away with a crack, and hollow marrow spills out with it. Alchemists will pay for this.", fail: "You'd need a team of oxen.", reward: { loot: "bones" } },
      ],
    };
  },
  cairn(ctx) {
    return {
      title: "The Old Cairn", solid: 22,
      text: "A heap of fitted stones marks somebody's last rest, or somebody's buried goods. The top stones have been disturbed, and recently.",
      options: [
        { label: "Unpick the stones with care", skill: "investigation", dc: poiDc(11, ctx.tier), ok: "You find the trip-stone and leave it be. The burial goods beneath are yours.", fail: "A heavy stone rolls and catches your hand.", reward: { loot: "cairn" }, penalty: { damage: [1, 4] } },
        { label: "Leave a stone of your own", free: true, ok: "An old custom. It costs nothing, and you remember the place better for it.", reward: { xp: poiXp(15, ctx.tier) } },
      ],
    };
  },
  hive(ctx) {
    return {
      title: "The Hive Tree", solid: 26,
      text: "A great hollow oak thrums from root to crown. Wild honey has run down the bark in amber ropes, and the bees are in no mood for visitors.",
      options: [
        { label: "Calm the bees", skill: "animal", dc: poiDc(11, ctx.tier), ok: "You move slowly and hum low. They let you take your share and more.", fail: "They do not care for your humming.", reward: { loot: "hive" }, penalty: { damage: [1, 4] } },
        { label: "Smoke them out", skill: "nature", dc: poiDc(12, ctx.tier), ok: "Damp moss in a smoking bundle. They drift away drowsy, and you help yourself.", fail: "The smoke goes everywhere but the hive.", reward: { loot: "hive" }, penalty: { damage: [1, 3] } },
      ],
    };
  },
  blind(ctx) {
    return {
      title: "The Hunter's Blind", solid: 20,
      text: "A woven hide stands among the trees, roofed with old branches. It hasn't been used for weeks, and a hunter's pack still hangs from the post.",
      options: [
        { label: "Look through the pack", skill: "sleight", dc: poiDc(9, ctx.tier), ok: "You unpick the snare on the strap and open it up.", fail: "A hidden snare whips closed on your wrist.", reward: { loot: "blind" }, penalty: { damage: [1, 3] } },
        { label: "Follow the old game trails", skill: "survival", dc: poiDc(11, ctx.tier), ok: "You learn these woods the way the hunter did, and find what they cached.", fail: "The trails loop back on themselves.", reward: { loot: "blind", xp: poiXp(25, ctx.tier) } },
      ],
    };
  },
};

function dangerFoeName(kind, tier) {
  return scaleFoe({ kind, hp: 1, ac: 1, attack: 1, damage: [1, 1, 0], xp: 1 }, tier).kind;
}

// Options for a camp depend on whether anyone is still guarding it.
function campOptions(site) {
  const guards = campGuards(site);
  if (!guards.length) {
    return [{ label: "Loot the camp", free: true, ok: `The fire is dying and nobody is left to mind ${site.title}. You turn the place over.`, reward: { loot: site.stash, xp: poiXp(40, site.tier) } }];
  }
  const dc = poiDc(13, site.tier);
  return [
    { label: `Attack the camp (${guards.length} enemies)`, free: true, repeat: true, onResolve: (where) => beginCampFight(where, {}) },
    { label: "Lure them into an ambush", skill: "deception", dc, repeat: true, onResolve: (where, option, success) => beginCampFight(where, success ? { surprise: true } : { alerted: true }, success ? "They come out in a noisy line, right past you. You get the first blow." : "Nobody buys it. They come at you, spreading out.") },
    { label: "Creep in and steal the stash", skill: "stealth", dc: dc + 1, ok: "You slip between the bedrolls and out again with the strongbox under your arm. Nobody stirs.", reward: { loot: site.stash, xp: poiXp(40, site.tier) }, onFail: (where) => beginCampFight(where, { alerted: true }, "A sentry turns around at exactly the wrong moment.") },
  ];
}

function campGuards(site) {
  const chunk = chunks.get(chunkKey(site.cx, site.cy));
  return (chunk?.hostiles || []).filter((foe) => foe.groupId === site.groupId && !foe.defeated);
}

function beginCampFight(site, options, line) {
  closeSkillSite();
  const guards = campGuards(site);
  if (line) {
    showPrompt(line);
    logEvent("Camp", line);
  }
  site.failEpoch = null;
  const lead = guards.find((foe) => !foe.back) || guards[0];
  if (lead) startCombat(lead, options);
}

function buildCampSite(ctx, chunk, random) {
  const category = biomeAtWorld(ctx.x, ctx.y).category;
  const crew = randomChoice(random, CAMP_CREWS[category] || CAMP_CREWS.fields);
  const profile = scaleFoe(crew.profile, ctx.tier);
  const size = 2 + (ctx.tier >= 1 ? 1 : 0) + (ctx.tier >= 3 ? 1 : 0) + (ctx.tier >= 6 ? 1 : 0);
  const groupId = `${chunk.cx},${chunk.cy}:camp`;
  const centerTx = Math.floor(ctx.x / TILE);
  const centerTy = Math.floor(ctx.y / TILE);
  const lead = makeRoomHostile({}, profile, `${groupId}:0`, centerTx + 1, centerTy + 1, random);
  lead.groupId = groupId;
  lead.camp = true;
  const specs = composeCrew(lead, size);
  markGroupLead(lead, specs, groupId, ctx.tier);
  const spots = [[-1, 1], [1, -1], [-2, 0], [2, 0], [0, 2]];
  const group = [lead];
  specs.forEach((spec, index) => {
    const [dx, dy] = spots[index % spots.length];
    const member = makeRoomHostile({}, profile, `${groupId}:${index + 1}`, centerTx + dx, centerTy + dy, random);
    member.groupId = groupId;
    member.camp = true;
    shapeMember(member, lead, spec);
    group.push(member);
  });
  for (const foe of group) {
    if (!foe.defeated) chunk.hostiles.push(foe);
  }
  return {
    title: `The ${crew.label}`,
    text: `Rough tents ring a smoky fire. Weapons lean within easy reach and a strongbox sits by the largest bedroll.`,
    stash: crew.stash,
    groupId,
    camp: true,
    cx: chunk.cx,
    cy: chunk.cy,
    options: [],
  };
}

const CACHE_KINDS = {
  hollow: {
    title: "A Hollow Tree", stash: "hollow", hiddenDc: 12,
    text: "An old tree with a dark hollow at shoulder height. Someone has stuffed the opening with moss, which moss does not usually do by itself.",
    make: (tier) => [{ label: "Reach inside", skill: "sleight", dc: poiDc(9, tier), ok: "Your fingers close on oiled leather. Somebody's emergency stash.", fail: "Something inside bites, hard, and scuttles away. You've had enough.", reward: { loot: "hollow" }, penalty: { damage: [1, 3] } }],
  },
  buried: {
    title: "A Buried Stash", stash: "buried", hiddenDc: 13,
    text: "The ground here has been dug over and patted down, and flat stones arranged to look natural. A careful person hid something here.",
    make: (tier) => [{ label: "Dig it up", skill: "athletics", dc: poiDc(9, tier), ok: "A foot down, your hands find a wrapped bundle.", fail: "The hole keeps collapsing, and you've torn your hands up.", reward: { loot: "buried" }, penalty: { damage: [1, 2] } }],
  },
  lockbox: {
    title: "A Dropped Lockbox", stash: "lockbox", hiddenDc: 0,
    text: "An iron lockbox lies half in the weeds with a long scratch across the lid. It fell off something in a hurry, and it's still locked.",
    make: (tier) => [
      { label: "Pick the lock", skill: "sleight", dc: poiDc(12, tier), ok: "A soft click and the lid lifts.", fail: "A little needle jumps out and gets you in the thumb.", reward: { loot: "lockbox" }, penalty: { damage: [1, 4] } },
      { label: "Smash it open", skill: "athletics", dc: poiDc(14, tier), ok: "It takes a rock and some language, but the lid gives.", fail: "You've dented the box and bruised your palm.", reward: { loot: "lockbox" }, penalty: { damage: [1, 2] } },
    ],
  },
  cairn_cache: {
    title: "A Marker Stone", stash: "cairn", hiddenDc: 14,
    text: "A flat stone with a tally scratched into it. Those marks are a smuggler's sign, and they mean 'dig here'.",
    make: (tier) => [{ label: "Follow the smuggler's sign", skill: "investigation", dc: poiDc(9, tier), ok: "Three paces toward the hill, one stone lifted and there's the stash.", fail: "You dig in every wrong place you can think of.", reward: { loot: "cairn" } }],
  },
};

function clearPoiSpot(random, chunk) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const point = findClearPointInChunk(random, chunk, null, { waterBuffer: 1, structureMargin: TILE * 2.4, avoidPens: true });
    if (!pointIsClearInChunk(point.x, point.y, chunk, { waterBuffer: 1, structureMargin: TILE * 2 })) continue;
    if (nearestRoadInfo(point.x, point.y).distance < TILE * 2.5) continue;
    if (chunk.dungeon && Math.hypot(chunk.dungeon.x - point.x, chunk.dungeon.y - point.y) < TILE * 5) continue;
    if ((chunk.sites || []).some((site) => Math.hypot(site.x - point.x, site.y - point.y) < TILE * 5)) continue;
    if ((chunk.signs || []).some((sign) => Math.hypot(sign.x - point.x, sign.y - point.y) < TILE * 2)) continue;
    return point;
  }
  return null;
}

// The dice for a chunk are drawn from its own stream, so the map screen can ask
// what is out there without generating the land itself.
function poiKindForChunk(cx, cy) {
  const random = worldRandom("poi", cx, cy);
  if (random() > 0.17) return null;
  if (landHeightAt(cx * CHUNK_SIZE + CHUNK_SIZE / 2, cy * CHUNK_SIZE + CHUNK_SIZE / 2) < 0.01) return null;
  if (chunkContainsVillage(cx, cy)) return null;
  const typeId = biomeTypeAt(cx * CHUNK_SIZE + CHUNK_SIZE / 2, cy * CHUNK_SIZE + CHUNK_SIZE / 2);
  return { kind: weightedKey(random, POI_WEIGHTS[typeId] || POI_WEIGHTS.meadow), random };
}

function poiForChunk(chunk) {
  const found = poiKindForChunk(chunk.cx, chunk.cy);
  if (!found) return null;
  const { kind, random } = found;
  const point = clearPoiSpot(random, chunk);
  if (!point) return null;
  const tier = dangerTierAt(point.x, point.y);
  const ctx = { tier, x: point.x, y: point.y };
  const spec = kind === "camp" ? buildCampSite(ctx, chunk, random) : POI_BUILDERS[kind](ctx, random);
  const id = `poi:${kind}@${chunk.cx},${chunk.cy}`;
  return {
    eyebrow: POI_LABELS[kind], ...spec, id, baseId: id, kind: `poi_${kind}`, poi: kind, tier,
    x: point.x, y: point.y, mode: "world", done: !!worldMemory.sites[id], failEpoch: null,
  };
}

function cacheForChunk(chunk) {
  const random = worldRandom("cache", chunk.cx, chunk.cy);
  if (random() > 0.07) return null;
  if (chunkContainsVillage(chunk.cx, chunk.cy)) return null;
  const typeId = randomChoice(random, Object.keys(CACHE_KINDS));
  const def = CACHE_KINDS[typeId];
  const point = clearPoiSpot(random, chunk);
  if (!point) return null;
  const tier = dangerTierAt(point.x, point.y);
  const id = `cache:${typeId}@${chunk.cx},${chunk.cy}`;
  return {
    eyebrow: "Cache", title: def.title, text: def.text, options: def.make(tier), id, baseId: id, kind: `cache_${typeId}`, cache: typeId, tier,
    hiddenDc: def.hiddenDc ? def.hiddenDc + Math.floor(tier * 0.5) : 0, revealed: !def.hiddenDc,
    x: point.x, y: point.y, mode: "world", done: !!worldMemory.sites[id], failEpoch: null,
  };
}

function decoratePlaces(chunk) {
  const poi = chunk.sites.length || chunk.dungeon ? null : poiForChunk(chunk);
  if (poi) chunk.sites.push(poi);
  const cache = cacheForChunk(chunk);
  if (cache) chunk.sites.push(cache);
  if (poi || cache) skillSitesDirty = true;
}

// ------------------------------------------------------------------ Stashes in dungeon rooms

const DUNGEON_STASHES = {
  coffer: {
    title: "A Locked Coffer", stash: "coffer", kind: "stash_coffer", text: "A small iron-bound coffer with a heavy lock, shoved into the corner of the room.",
    make: (tier) => [
      { label: "Pick the lock", skill: "sleight", dc: poiDc(13, tier), ok: "The tumblers fall one by one.", fail: "A needle snaps out of the lock plate.", reward: { loot: "coffer" }, penalty: { damage: [1, 6] } },
      { label: "Break it open", skill: "athletics", dc: poiDc(15, tier), ok: "The hasp shears off with a bang.", fail: "It is better made than you are.", reward: { loot: "coffer" }, penalty: { damage: [1, 3] } },
    ],
  },
  crate: {
    title: "Stacked Crates", stash: "crate", kind: "stash_crate", text: "Supply crates and a few barrels, stacked up against the damp. Some of them may still be good.",
    make: () => [{ label: "Pry them open", free: true, ok: "Most of it has rotted, but a few things are worth carrying.", reward: { loot: "crate" } }],
  },
  sarcophagus: {
    title: "A Stone Sarcophagus", stash: "sarcophagus", kind: "stash_tomb", text: "A carved stone lid rests on a long box. The carved face looks almost peaceful.",
    make: (tier) => [
      { label: "Heave the lid aside", skill: "athletics", dc: poiDc(13, tier), tags: ["heavy"], ok: "Stone grinds on stone. The grave goods beneath are thick with dust and gleam all the same.", fail: "The lid shifts, then drops on your fingers.", reward: { loot: "sarcophagus" }, penalty: { damage: [1, 6] } },
      { label: "Say a rite before you open it", skill: "religion", dc: poiDc(12, tier), ok: "Your words settle whatever lingered. The lid moves almost willingly.", fail: "Nothing listens. A chill goes straight through you.", reward: { loot: "sarcophagus" }, penalty: { damage: [1, 4] } },
    ],
  },
  loose_stone: {
    title: "A Loose Stone", stash: "loose_stone", kind: "stash_stone", hiddenDc: 13, text: "One of the wall stones sits a finger's width proud of its neighbours, and the mortar around it is new.",
    make: (tier) => [{ label: "Work the stone free", skill: "investigation", dc: poiDc(10, tier), ok: "Behind it sits a little cavity and somebody's hidden wealth.", fail: "It won't shift, and you can't see why.", reward: { loot: "loose_stone" } }],
  },
};

const STASHES_BY_DUNGEON = {
  barrow: ["sarcophagus", "loose_stone", "coffer"],
  crypt: ["sarcophagus", "loose_stone", "coffer"],
  mine: ["crate", "coffer", "loose_stone"],
  cave: ["crate", "loose_stone"],
  hideout: ["coffer", "crate", "loose_stone"],
  sunken: ["coffer", "sarcophagus", "loose_stone"],
};

function dungeonStashes(site, rooms, tier) {
  const random = worldRandom("stash", site.id);
  const kinds = STASHES_BY_DUNGEON[site.kind] || STASHES_BY_DUNGEON.crypt;
  const sideRooms = rooms.slice(1);
  const count = Math.min(sideRooms.length, 1 + Math.floor(random() * 2) + Math.floor(tier / 3));
  const stashes = [];
  for (let i = 0; i < count; i += 1) {
    const room = sideRooms[(i * 2 + 1) % sideRooms.length];
    const def = DUNGEON_STASHES[randomChoice(random, kinds)];
    const id = `stash${i}@${site.id}`;
    stashes.push({
      eyebrow: "Stash", title: def.title, text: def.text, options: def.make(tier), id, baseId: id, kind: def.kind, tier,
      hiddenDc: def.hiddenDc ? def.hiddenDc + Math.floor(tier * 0.5) : 0, revealed: !def.hiddenDc,
      x: (room.x + (i % 2 ? 0 : room.w - 1) + 0.5) * TILE, y: (room.y + 0.5) * TILE, mode: "dungeon", done: !!worldMemory.sites[id], failEpoch: null,
    });
  }
  return stashes;
}

// ------------------------------------------------------------------ Noticing hidden things

function hiddenSitesNear(radius) {
  return sitesInCurrentArea().filter((site) => site.hiddenDc && !site.revealed && !site.done
    && Math.hypot(site.x - player.x, site.y - player.y) < radius);
}

function revealSite(site, how) {
  site.revealed = true;
  fxBurst(site.x, site.y - 10, ["#f4d78a", "#ffffff"], 12, 60);
  lootTone(880, 0.2, 0.035);
  lootTone(1175, 0.24, 0.03, "triangle", 0.08);
  showPrompt(`${how}: ${site.title.toLowerCase()}.`);
  logEvent("Notice", `${how}: ${site.title.toLowerCase()}.`);
}

function noticeHiddenByPassive() {
  for (const site of hiddenSitesNear(TILE * 4)) {
    if (passivePerception() >= site.hiddenDc) revealSite(site, "You notice something");
  }
}

// Observe and Search both give an active look at anything hidden close by.
function searchForHidden() {
  const near = hiddenSitesNear(TILE * 7).filter((site) => site.lookedEpoch !== (player.restEpoch || 0));
  if (!near.length) return false;
  const site = near[0];
  site.lookedEpoch = player.restEpoch || 0;
  const result = rollD20("wis", site.hiddenDc, "Perception", { skill: "perception" });
  if (result.success) revealSite(site, "You find something");
  return result.success;
}

// ------------------------------------------------------------------ Remembering the map

let discoveryClock = 0;

function markSeen(id, x, y, kind, name) {
  if (worldMemory.seen[id] && worldMemory.seen[id].n) return;
  worldMemory.seen[id] = { x: Math.round(x), y: Math.round(y), k: kind, n: name };
}

function tickDiscoveries(delta) {
  discoveryClock += delta;
  if (discoveryClock < 0.5) return;
  discoveryClock = 0;
  noticeHiddenByPassive();
  if (gameMode !== "world") return;
  const reach = TILE * 14;
  for (const key of visibleChunkKeys) {
    const chunk = chunks.get(key);
    if (!chunk) continue;
    if (chunk.dungeon && Math.hypot(chunk.dungeon.x - player.x, chunk.dungeon.y - player.y) < reach) {
      markSeen(chunk.dungeon.id, chunk.dungeon.x, chunk.dungeon.y, "dungeon", chunk.dungeon.name);
    }
    for (const site of chunk.sites || []) {
      if (site.poi && Math.hypot(site.x - player.x, site.y - player.y) < reach) markSeen(site.id, site.x, site.y, site.poi, site.title);
    }
  }
}

// Watchtowers and hermits fill in the land around you, without the fine detail.
function revealMapAround(x, y, radius) {
  const ccx = worldToChunk(x);
  const ccy = worldToChunk(y);
  let found = 0;
  const seenBlocks = new Set();
  for (let cy = ccy - radius; cy <= ccy + radius; cy += 1) {
    for (let cx = ccx - radius; cx <= ccx + radius; cx += 1) {
      if (Math.hypot(cx - ccx, cy - ccy) > radius) continue;
      const found2 = poiKindForChunk(cx, cy);
      const id = found2 ? `poi:${found2.kind}@${cx},${cy}` : null;
      if (id && !worldMemory.seen[id]) {
        worldMemory.seen[id] = { x: (cx + 0.5) * CHUNK_SIZE, y: (cy + 0.5) * CHUNK_SIZE, k: found2.kind, n: POI_LABELS[found2.kind] };
        found += 1;
      }
      const blockX = Math.floor(cx / 5);
      const blockY = Math.floor(cy / 5);
      const blockKey = `${blockX},${blockY}`;
      if (seenBlocks.has(blockKey)) continue;
      seenBlocks.add(blockKey);
      const random = worldRandom("dungeon", blockX, blockY);
      const nearStart = Math.abs(blockX) <= 1 && Math.abs(blockY) <= 1;
      if (!nearStart && random() > 0.55) continue;
      if (nearStart) random();
      const dx = blockX * 5 + Math.floor(random() * 5);
      const dy = blockY * 5 + Math.floor(random() * 5);
      const dungeonId = `dg${blockX}_${blockY}`;
      if (Math.hypot(dx - ccx, dy - ccy) <= radius && !worldMemory.seen[dungeonId] && !chunkContainsVillage(dx, dy)) {
        worldMemory.seen[dungeonId] = { x: (dx + 0.5) * CHUNK_SIZE, y: (dy + 0.5) * CHUNK_SIZE, k: "dungeon", n: "" };
        found += 1;
      }
    }
  }
  return found;
}

// ------------------------------------------------------------------ Painting the places

function paintStoneBlock(x, y, w, h, base = "#7d7a72", top = "#94918a") {
  ctx.fillStyle = base;
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = top;
  ctx.fillRect(x - w / 2, y - h, w, Math.min(4, h * 0.3));
}

function paintTent(x, y, w, h, cloth, shade) {
  fillEllipse(x, y + 2, w * 0.62, 5, "rgba(0,0,0,0.28)");
  fillPolygon(cloth, x - w / 2, y, x, y - h, x + w / 2, y);
  fillPolygon(shade, x - w * 0.14, y, x, y - h * 0.6, x + w * 0.14, y);
  strokeLine(x, y - h, x, y - h - 4, "#4a3722", 1.6);
}

function paintChest(x, y, wood = "#7d5730", band = "#8d8f90", done = false) {
  fillEllipse(x, y + 10, 15, 4, "rgba(0,0,0,0.35)");
  ctx.fillStyle = wood;
  ctx.fillRect(x - 13, y - 3, 26, 13);
  ctx.fillStyle = "#3a2615";
  ctx.fillRect(x - 13, y + 7, 26, 3);
  ctx.fillStyle = done ? "#2a1a0e" : wood;
  ctx.fillRect(x - 13, y - 10, 26, 8);
  ctx.fillStyle = band;
  ctx.fillRect(x - 13, y - 10, 3, 20);
  ctx.fillRect(x + 10, y - 10, 3, 20);
  ctx.fillStyle = "#e7bf54";
  ctx.fillRect(x - 2, y - 5, 4, 5);
}

function paintFire(x, y, now) {
  const flick = prefersReducedMotion ? 0 : Math.sin(now / 90 + x) * 1.6;
  for (const offset of [-5, 5]) strokeLine(x + offset, y + 3, x - offset, y - 1, "#4a3020", 3);
  fillPolygon("#e8602c", x - 7, y, x + flick, y - 15, x + 7, y);
  fillPolygon("#f4b23c", x - 4, y, x - flick * 0.6, y - 10, x + 4, y);
  ctx.globalAlpha *= 0.25;
  fillCircle(x, y - 6, 22, "#ffb060");
  ctx.globalAlpha /= 0.25;
}

Object.assign(SITE_PAINTERS, {
  poi_well(x, y) {
    fillEllipse(x, y + 8, 22, 7, "rgba(0,0,0,0.3)");
    fillEllipse(x, y + 3, 17, 8, "#5d5a54");
    fillEllipse(x, y, 16, 7.5, "#807c74");
    fillEllipse(x, y, 11, 5, "#14222c");
    strokeLine(x - 14, y + 1, x - 14, y - 26, "#5a4028", 3);
    strokeLine(x + 14, y + 1, x + 14, y - 26, "#5a4028", 3);
    fillPolygon("#6d4a2c", x - 19, y - 24, x, y - 36, x + 19, y - 24);
    strokeLine(x, y - 26, x, y - 6, "#b9a67c", 1);
    ctx.fillStyle = "#6a4726";
    ctx.fillRect(x - 3, y - 8, 6, 5);
  },
  poi_statue(x, y) {
    fillEllipse(x, y + 10, 18, 6, "rgba(0,0,0,0.32)");
    paintStoneBlock(x, y + 10, 26, 11, "#6d6a62", "#88857c");
    ctx.fillStyle = "#938f85";
    ctx.fillRect(x - 6, y - 24, 12, 25);
    fillPolygon("#938f85", x - 9, y, x - 6, y - 22, x + 6, y - 22, x + 9, y);
    fillCircle(x, y - 30, 6, "#a09c92");
    strokeLine(x + 6, y - 20, x + 14, y - 34, "#938f85", 3.4);
    strokeLine(x + 16, y - 26, x + 12, y - 44, "#7d7a72", 2);
    fillPolygon("#5f7d4a", x - 13, y + 9, x - 8, y + 2, x - 4, y + 9);
  },
  poi_shrine(x, y, now) {
    fillEllipse(x, y + 8, 14, 5, "rgba(0,0,0,0.3)");
    paintStoneBlock(x, y + 8, 18, 20, "#736f66", "#8d897f");
    fillPolygon("#5f4630", x - 13, y - 12, x, y - 24, x + 13, y - 12);
    ctx.fillStyle = "#2a2118";
    ctx.fillRect(x - 5, y - 10, 10, 11);
    const glow = prefersReducedMotion ? 0.8 : 0.65 + Math.sin(now / 280) * 0.2;
    fillCircle(x, y - 4, 2.4, `rgba(255,205,120,${glow})`);
    strokeLine(x - 12, y - 12, x - 15, y, "#c24d4d", 1.5);
    strokeLine(x + 12, y - 12, x + 15, y - 2, "#d8c04d", 1.5);
  },
  poi_stones(x, y) {
    const stones = [[-30, 2, 13, 30], [-14, -12, 11, 34], [12, -14, 12, 38], [30, 0, 13, 28], [-20, 16, 12, 24], [20, 16, 12, 26]];
    fillEllipse(x, y + 4, 42, 20, "rgba(60,80,50,0.28)");
    for (const [dx, dy, w, h] of stones.sort((a, b) => a[1] - b[1])) {
      fillEllipse(x + dx, y + dy + 1, w * 0.7, 3, "rgba(0,0,0,0.28)");
      paintStoneBlock(x + dx, y + dy, w, h, "#6c6d70", "#8b8c90");
    }
    paintStoneBlock(x, y + 6, 20, 7, "#5c5d60", "#74767a");
  },
  poi_graveyard(x, y) {
    fillEllipse(x, y + 4, 48, 22, "rgba(40,50,30,0.28)");
    for (const [dx, dy, lean] of [[-28, -10, 0.1], [-8, -14, -0.1], [14, -10, 0.15], [32, -6, -0.05], [-22, 10, -0.1], [2, 8, 0.05], [24, 14, 0.12]]) {
      ctx.save();
      ctx.translate(x + dx, y + dy);
      ctx.rotate(lean);
      fillEllipse(0, 1, 7, 2.5, "rgba(0,0,0,0.3)");
      ctx.fillStyle = "#74736e";
      ctx.fillRect(-5, -14, 10, 15);
      fillCircle(0, -14, 5, "#83827c");
      ctx.restore();
    }
    for (let i = -48; i <= 48; i += 8) strokeLine(x + i, y + 26, x + i, y + 18, "#2e2a28", 1.4);
    strokeLine(x - 48, y + 21, x + 48, y + 21, "#2e2a28", 1.4);
  },
  poi_tower(x, y) {
    fillEllipse(x, y + 12, 36, 11, "rgba(0,0,0,0.32)");
    ctx.fillStyle = "#6e6a62";
    ctx.beginPath();
    ctx.moveTo(x - 27, y + 12);
    ctx.lineTo(x - 26, y - 48);
    ctx.lineTo(x - 12, y - 62);
    ctx.lineTo(x - 2, y - 44);
    ctx.lineTo(x + 8, y - 54);
    ctx.lineTo(x + 26, y - 30);
    ctx.lineTo(x + 27, y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#837e74";
    for (let row = 0; row < 7; row += 1) {
      for (let col = 0; col < 4; col += 1) ctx.fillRect(x - 24 + col * 13 + (row % 2) * 5, y + 4 - row * 8, 9, 3);
    }
    ctx.fillStyle = "#231c16";
    ctx.fillRect(x - 7, y - 10, 14, 22);
    ctx.fillStyle = "#2c241c";
    ctx.fillRect(x + 8, y - 28, 7, 11);
    for (const [dx, dy, r] of [[-34, 12, 6], [33, 10, 7], [40, 14, 4]]) fillCircle(x + dx, y + dy, r, "#6e6a62");
  },
  poi_wreck(x, y) {
    fillEllipse(x, y + 12, 34, 9, "rgba(0,0,0,0.3)");
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.22);
    ctx.fillStyle = "#6d4c2c";
    ctx.fillRect(-28, -10, 54, 18);
    ctx.fillStyle = "#4f3620";
    for (let i = 0; i < 5; i += 1) ctx.fillRect(-26 + i * 11, -10, 1.6, 18);
    ctx.restore();
    ctx.strokeStyle = "#3b2a18";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x - 18, y + 8, 8, 0, TAU);
    ctx.stroke();
    strokeLine(x - 18, y, x - 18, y + 16, "#3b2a18", 1.6);
    strokeLine(x - 26, y + 8, x - 10, y + 8, "#3b2a18", 1.6);
    ctx.fillStyle = "#7f6336";
    ctx.fillRect(x + 22, y + 2, 13, 10);
    ctx.fillStyle = "#c0a878";
    ctx.fillRect(x + 8, y + 9, 10, 6);
  },
  poi_hut(x, y, now) {
    fillEllipse(x, y + 14, 34, 9, "rgba(0,0,0,0.3)");
    ctx.fillStyle = "#6f573a";
    ctx.fillRect(x - 25, y - 14, 50, 28);
    fillPolygon("#566d3c", x - 32, y - 12, x, y - 38, x + 32, y - 12);
    ctx.fillStyle = "#2b2017";
    ctx.fillRect(x - 6, y - 4, 13, 18);
    ctx.fillStyle = "#e8bf68";
    ctx.fillRect(x + 12, y - 7, 8, 7);
    for (const dx of [-20, -14]) strokeLine(x + dx, y - 12, x + dx, y - 3, "#6a8a4a", 2.2);
    if (!prefersReducedMotion) {
      const puff = (now / 900 + x * 0.1) % 1;
      ctx.globalAlpha *= 0.5 * (1 - puff);
      fillCircle(x + 12, y - 36 - puff * 22, 3 + puff * 5, "#c9c4ba");
      ctx.globalAlpha = 1;
    }
  },
  poi_farm(x, y) {
    fillEllipse(x, y + 14, 42, 10, "rgba(0,0,0,0.3)");
    ctx.fillStyle = "#7d6a4e";
    ctx.fillRect(x - 32, y - 16, 64, 30);
    fillPolygon("#4a3a28", x - 37, y - 14, x - 22, y - 36, x + 6, y - 34, x - 2, y - 14);
    ctx.fillStyle = "#231c16";
    ctx.fillRect(x + 4, y - 14, 26, 8);
    ctx.fillRect(x - 24, y - 4, 13, 18);
    strokeLine(x + 12, y - 14, x + 20, y - 26, "#4a3a28", 2.4);
    strokeLine(x + 28, y - 14, x + 18, y - 25, "#4a3a28", 2.4);
    ctx.fillStyle = "#5a4630";
    ctx.fillRect(x + 8, y + 8, 22, 5);
    strokeLine(x + 8, y + 8, x + 30, y + 13, "#3a2c1c", 2);
  },
  poi_watchtower(x, y) {
    fillEllipse(x, y + 10, 24, 7, "rgba(0,0,0,0.3)");
    for (const [a, b] of [[-16, -12], [16, 12], [-7, -9], [7, 9]]) strokeLine(x + a, y + 10, x + b, y - 44, "#5a4028", 3.2);
    strokeLine(x - 14, y - 16, x + 14, y - 28, "#4a3420", 2);
    strokeLine(x + 14, y - 16, x - 14, y - 28, "#4a3420", 2);
    ctx.fillStyle = "#6d4c2c";
    ctx.fillRect(x - 19, y - 50, 38, 7);
    for (let i = 0; i < 5; i += 1) ctx.fillRect(x - 18 + i * 8.6, y - 62, 2.6, 12);
    ctx.fillRect(x - 19, y - 64, 38, 3);
    fillPolygon("#54402a", x - 23, y - 64, x, y - 80, x + 23, y - 64);
    for (let i = 0; i < 6; i += 1) strokeLine(x + 3, y + 8 - i * 8, x + 9, y + 8 - i * 8, "#7a5a38", 1.6);
  },
  poi_camp(x, y, now) {
    paintTent(x - 34, y - 8, 36, 30, "#6e5338", "#3a2a1a");
    paintTent(x + 34, y - 12, 32, 26, "#5e6340", "#31351f");
    paintTent(x + 6, y - 26, 30, 24, "#74503c", "#3c291e");
    paintChest(x - 8, y + 22, "#6a4726");
    paintFire(x, y + 2, now);
    strokeLine(x + 24, y + 16, x + 30, y + 2, "#8d8f90", 2);
    strokeLine(x + 30, y + 16, x + 24, y + 2, "#5a4028", 2);
  },
  poi_fairy(x, y, now) {
    for (let i = 0; i < 14; i += 1) {
      const angle = (i / 14) * TAU;
      const mx = x + Math.cos(angle) * 30;
      const my = y + Math.sin(angle) * 15;
      ctx.fillStyle = "#e4dcc2";
      ctx.fillRect(mx - 1.2, my - 3, 2.4, 4);
      fillEllipse(mx, my - 3.5, 3.6, 2.4, i % 3 ? "#d6c3a6" : "#c98a6a");
    }
    if (!prefersReducedMotion) {
      for (let i = 0; i < 4; i += 1) {
        const t = now / 1100 + i * 1.7;
        fillCircle(x + Math.cos(t) * 20, y + Math.sin(t * 1.3) * 9 - 8, 1.5, `rgba(220,255,190,${0.4 + Math.sin(t * 3) * 0.3})`);
      }
    }
  },
  poi_bones(x, y) {
    fillEllipse(x, y + 8, 56, 14, "rgba(60,60,40,0.28)");
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i += 1) {
      const rx = x - 38 + i * 15;
      const tall = 32 - Math.abs(i - 2.5) * 4;
      ctx.strokeStyle = "#dcd6c1";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(rx, y + 8);
      ctx.quadraticCurveTo(rx + 5, y - tall, rx + 14, y - tall * 0.8);
      ctx.stroke();
    }
    strokeLine(x - 42, y + 9, x + 42, y + 9, "#c9c3ad", 5);
    fillEllipse(x + 50, y + 3, 13, 10, "#dcd6c1");
    fillCircle(x + 54, y + 1, 2.8, "#2c2820");
    ctx.lineCap = "butt";
  },
  poi_cairn(x, y) {
    fillEllipse(x, y + 10, 21, 7, "rgba(0,0,0,0.3)");
    for (const [dx, dy, r] of [[-11, 6, 7], [0, 7, 8], [11, 6, 7], [-6, -2, 6.5], [6, -3, 6.5], [0, -10, 5.5], [0, -17, 3.6]]) {
      fillEllipse(x + dx, y + dy, r, r * 0.8, "#757570");
      fillEllipse(x + dx - 1, y + dy - 1.6, r * 0.6, r * 0.35, "#8f8f89");
    }
  },
  poi_hive(x, y, now) {
    fillEllipse(x, y + 12, 26, 8, "rgba(0,0,0,0.3)");
    ctx.fillStyle = "#5b432b";
    ctx.fillRect(x - 11, y - 30, 22, 42);
    fillCircle(x, y - 46, 26, "#4d6d38");
    fillCircle(x - 14, y - 38, 16, "#567a3e");
    fillCircle(x + 14, y - 40, 17, "#456432");
    fillEllipse(x, y - 10, 6, 9, "#241a10");
    strokeLine(x + 3, y - 4, x + 2, y + 10, "#d8a53c", 2.2);
    fillEllipse(x + 8, y - 24, 6, 8, "#c79a3a");
    if (!prefersReducedMotion) {
      for (let i = 0; i < 6; i += 1) {
        const t = now / 340 + i * 1.3;
        fillCircle(x + Math.sin(t) * 22, y - 18 + Math.cos(t * 1.4) * 14, 1.1, "#2a2110");
      }
    }
  },
  poi_blind(x, y) {
    fillEllipse(x, y + 10, 25, 7, "rgba(0,0,0,0.3)");
    fillPolygon("#54623a", x - 24, y + 10, x - 18, y - 22, x + 18, y - 22, x + 24, y + 10);
    ctx.fillStyle = "#1f1c12";
    ctx.fillRect(x - 12, y - 12, 24, 7);
    for (let i = -3; i <= 3; i += 1) strokeLine(x + i * 7, y - 22, x + i * 8, y - 30, "#4a5a30", 2);
    strokeLine(x + 25, y + 10, x + 25, y - 18, "#5a4028", 2.4);
    ctx.fillStyle = "#6a5234";
    ctx.fillRect(x + 21, y - 12, 9, 12);
  },
  cache_hollow(x, y) {
    fillEllipse(x, y + 12, 18, 6, "rgba(0,0,0,0.3)");
    ctx.fillStyle = "#54402a";
    ctx.fillRect(x - 11, y - 24, 22, 36);
    fillPolygon("#54402a", x - 11, y - 24, x - 4, y - 36, x + 3, y - 26, x + 11, y - 32, x + 11, y - 22);
    fillEllipse(x, y - 8, 6.4, 9, "#16100a");
    fillEllipse(x, y - 13, 5, 3.4, "#5f7d3c");
  },
  cache_buried(x, y) {
    fillEllipse(x, y + 2, 17, 8, "rgba(70,48,24,0.8)");
    for (const [dx, dy] of [[-9, 1], [2, -3], [9, 2], [-2, 5]]) fillEllipse(x + dx, y + dy, 4, 2.6, "#7d7a70");
  },
  cache_lockbox(x, y) {
    paintChest(x, y, "#55524c", "#34322e");
  },
  cache_cairn_cache(x, y) {
    fillEllipse(x, y + 5, 15, 5, "rgba(0,0,0,0.3)");
    fillEllipse(x, y + 1, 13, 7, "#7d7a70");
    for (let i = -2; i <= 2; i += 1) strokeLine(x + i * 3.4, y - 2, x + i * 3.4, y + 3, "#3a3834", 1);
  },
  stash_coffer(x, y) {
    paintChest(x, y, "#5e4326");
  },
  stash_crate(x, y) {
    fillEllipse(x, y + 12, 22, 6, "rgba(0,0,0,0.35)");
    ctx.fillStyle = "#74552f";
    ctx.fillRect(x - 20, y - 8, 22, 20);
    ctx.fillRect(x + 1, y - 2, 18, 14);
    ctx.fillStyle = "#54391c";
    for (const [cx, cy, s] of [[-9, 2, 11], [10, 5, 9]]) {
      strokeLine(x + cx - s, y + cy - s + 1, x + cx + s, y + cy + s - 1, "#54391c", 1.6);
      strokeLine(x + cx + s, y + cy - s + 1, x + cx - s, y + cy + s - 1, "#54391c", 1.6);
    }
  },
  stash_tomb(x, y) {
    fillEllipse(x, y + 13, 24, 6, "rgba(0,0,0,0.35)");
    ctx.fillStyle = "#5d5b56";
    ctx.fillRect(x - 22, y - 6, 44, 19);
    ctx.fillStyle = "#7d7b74";
    ctx.fillRect(x - 24, y - 12, 48, 8);
    fillEllipse(x - 12, y - 9, 5, 3, "#94928a");
    ctx.fillStyle = "#88867e";
    ctx.fillRect(x - 6, y - 11, 20, 5);
  },
  stash_stone(x, y) {
    ctx.fillStyle = "#6e6a62";
    ctx.fillRect(x - 10, y - 8, 20, 14);
    ctx.strokeStyle = "#d8c89a";
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 10, y - 8, 20, 14);
    fillEllipse(x, y + 8, 12, 3, "rgba(0,0,0,0.3)");
  },
});
