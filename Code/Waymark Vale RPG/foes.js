"use strict";
// Enemy groups: who travels with whom, the jobs they do in a fight, and the
// target choice that makes several enemies a puzzle instead of a longer fight.

Object.assign(FOE_LOOKS, {
  "Bandit Archer": FOE_LOOKS.Poacher,
  "Skeleton Archer": { ...FOE_LOOKS["Skeleton Sentry"], weapon: FOE_LOOKS.Poacher.weapon },
  "Goblin Slinger": { ...FOE_LOOKS["Goblin Delver"], cloth: "#6a5a34", weapon: FOE_LOOKS.Poacher.weapon },
  "Goblin Hexer": { ...FOE_LOOKS["Goblin Delver"], cloth: "#4e3a68", hood: "#33254a", weapon: "dagger" },
  "Goblin Boss": { ...FOE_LOOKS["Goblin Delver"], cloth: "#7a3026", helm: "#6e7078" },
  "Kobold Slinger": { ...FOE_LOOKS["Kobold Sapper"], cloth: "#5a4a30", weapon: FOE_LOOKS.Poacher.weapon },
});

const HUMAN_CREW = { back: "Bandit Archer", leader: "Bandit Captain" };

// pack: everyone is the same animal. back and healer stand behind the front line.
const FOE_CREWS = {
  Wolf: { pack: true, leader: "Dire Wolf" },
  "Dire Wolf": { pack: true },
  "Wild Dog": { pack: true },
  "Marsh Hound": { pack: true },
  "Stoneback Boar": { pack: true },
  "Crypt Ghoul": { pack: true },
  "Bog Corpse": { front: "Bog Corpse" },
  "Marsh Lurker": { pack: true, maxSize: 2 },
  Bandit: HUMAN_CREW,
  "Bandit Scout": { ...HUMAN_CREW, front: "Bandit" },
  "Barrow Bandit": { ...HUMAN_CREW, front: "Barrow Bandit" },
  Cutpurse: { ...HUMAN_CREW, front: "Bandit" },
  Raider: { ...HUMAN_CREW, front: "Raider" },
  "River Knife": { ...HUMAN_CREW, front: "River Knife" },
  Poacher: { back: "Poacher", maxSize: 3 },
  "Bandit Captain": { front: "Barrow Bandit", back: "Bandit Archer" },
  "Goblin Delver": { back: "Goblin Slinger", healer: "Goblin Hexer", leader: "Goblin Boss" },
  "Kobold Sapper": { back: "Kobold Slinger" },
  "Skeleton Sentry": { back: "Skeleton Archer", leader: "Barrow Wight" },
  "Barrow Wight": { front: "Skeleton Sentry", back: "Skeleton Archer" },
};

const FOE_ROLES = {
  pack: { label: "Pack", intent: "Bolder beside its pack: +1 to hit while a packmate stands." },
  archer: { label: "Back row", back: true, intent: "Hangs back and shoots. Reach it with ranged attacks or spells." },
  healer: { label: "Healer", back: true, intent: "Mends the wounded with muttered charms. Stays behind the others." },
  leader: { label: "Leader", intent: "Rallies the others: they get +1 to hit while this one stands." },
};

function baseFoeKind(kind) {
  return String(kind).replace(/^(Hardened|Dread) /, "");
}

function foePrefix(kind) {
  return String(kind).match(/^(Hardened|Dread) /)?.[0] || "";
}

function crewSize(tier, random, boost = 0) {
  const roll = random();
  let size = 1;
  if (tier <= 0) size = roll < 0.75 ? 1 : 2;
  else if (tier === 1) size = roll < 0.45 ? 1 : roll < 0.85 ? 2 : 3;
  else if (tier === 2) size = roll < 0.25 ? 1 : roll < 0.7 ? 2 : 3;
  else size = roll < 0.15 ? 1 : roll < 0.5 ? 2 : roll < 0.85 ? 3 : 4;
  return size + boost;
}

// The list of companions travelling with a lead foe (the lead is not in it).
function composeCrew(lead, size) {
  const base = baseFoeKind(lead.kind);
  const crew = FOE_CREWS[base];
  if (!crew || size < 2) return [];
  const total = Math.min(size, crew.maxSize || 6);
  const members = [];
  const prefix = foePrefix(lead.kind);
  if (crew.leader && total >= 3) members.push({ kind: `${prefix}${crew.leader}`, role: "leader" });
  const pattern = crew.pack
    ? [{ kind: base, role: "pack" }]
    : [
      crew.back ? { kind: crew.back, role: "archer" } : { kind: crew.front || base, role: null },
      { kind: crew.front || base, role: null },
      crew.healer ? { kind: crew.healer, role: "healer" } : { kind: crew.front || base, role: null },
    ];
  for (let i = 0; members.length < total - 1; i += 1) {
    const slot = pattern[i % pattern.length];
    members.push({ kind: `${prefix}${slot.kind}`, role: slot.role });
  }
  return members;
}

// Companions are a little weaker than a foe met alone, so a group is a harder
// fight but not simply two full fights at once.
function shapeMember(member, lead, spec) {
  const role = spec.role;
  const damage = [lead.damage[0], lead.damage[1], Math.max(0, (lead.damage[2] || 0) - 1)];
  let hp = lead.maxHp * 0.75;
  let ac = lead.ac;
  let attack = lead.attackBonus;
  let xp = lead.xpReward * 0.7;
  if (role === "archer") {
    hp = lead.maxHp * 0.65;
    ac -= 1;
    attack += 1;
  } else if (role === "healer") {
    hp = lead.maxHp * 0.6;
    ac -= 1;
    damage[1] = 4;
    damage[2] = 0;
    xp = lead.xpReward * 0.9;
    member.heals = 2;
  } else if (role === "leader") {
    hp = lead.maxHp * 1.35;
    ac += 1;
    damage[2] += 2;
    xp = lead.xpReward * 1.5;
  }
  member.kind = spec.kind;
  member.name = spec.kind;
  member.role = role;
  member.back = !!FOE_ROLES[role]?.back;
  member.hp = Math.max(3, Math.round(hp));
  member.maxHp = member.hp;
  member.ac = ac;
  member.attackBonus = attack;
  member.damage = damage;
  member.xpReward = Math.round(xp);
  // Near the start, a group is a lesson rather than a death sentence.
  if (lead.softGroup) {
    member.softGroup = true;
    member.hp = Math.max(3, Math.round(member.hp * 0.8));
    member.maxHp = member.hp;
    member.attackBonus -= 1;
    member.damage = [damage[0], damage[1], Math.max(0, damage[2] - 1)];
  }
  if (role && FOE_ROLES[role]) member.intent = FOE_ROLES[role].intent;
  return member;
}

function markGroupLead(lead, specs, groupId, tier = 1) {
  lead.groupId = groupId;
  if (tier <= 0) {
    lead.softGroup = true;
    lead.attackBonus -= 1;
  }
  if (specs.some((spec) => spec.role === "pack")) {
    lead.role = "pack";
    lead.intent = FOE_ROLES.pack.intent;
  }
  lead.hp = Math.max(3, Math.round(lead.maxHp * (tier <= 0 ? 0.7 : 0.85)));
  lead.maxHp = lead.hp;
}

// Extra bodies around a foe wandering the open world.
function expandWorldHostile(lead, draft) {
  const random = worldRandom("crew", lead.id);
  const tier = dangerTierAt(lead.x, lead.y);
  const specs = composeCrew(lead, crewSize(tier, random));
  if (!specs.length) return [lead];
  markGroupLead(lead, specs, lead.id, tier);
  const group = [lead];
  const taken = [[lead.x, lead.y]];
  const offsets = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]];
  specs.forEach((spec, index) => {
    const spot = offsets
      .map(([dx, dy]) => [lead.x + dx * TILE, lead.y + dy * TILE])
      .find(([x, y]) => worldToChunk(x) === draft.cx && worldToChunk(y) === draft.cy
        && pointIsClearInChunk(x, y, draft, { waterBuffer: 1, structureMargin: TILE })
        && !taken.some(([tx, ty]) => tx === x && ty === y));
    if (!spot) return;
    taken.push(spot);
    const member = shapeMember({
      ...lead,
      id: `${lead.id}:m${index}`,
      x: spot[0], y: spot[1], fromX: spot[0], fromY: spot[1], targetX: spot[0], targetY: spot[1], anchorX: spot[0], anchorY: spot[1],
      wait: 0.8 + random() * 3.6,
      role: null,
      back: false,
      groupId: lead.id,
    }, lead, spec);
    group.push(member);
  });
  return group;
}

// Extra bodies around a foe holding a dungeon room.
function expandRoomHostile(lead, site, room, tier, boost = 0) {
  const random = worldRandom("crew", lead.id);
  const specs = composeCrew(lead, crewSize(tier, random, boost));
  if (!specs.length) return [lead];
  markGroupLead(lead, specs, lead.id, tier);
  const group = [lead];
  const taken = new Set([`${Math.floor(lead.x / TILE)},${Math.floor(lead.y / TILE)}`]);
  specs.forEach((spec, index) => {
    for (let attempt = 0; attempt < 16; attempt += 1) {
      const tx = room.x + Math.floor(random() * room.w);
      const ty = room.y + Math.floor(random() * room.h);
      if (taken.has(`${tx},${ty}`)) continue;
      taken.add(`${tx},${ty}`);
      const member = makeRoomHostile(site, { ...lead, kind: spec.kind, hp: lead.maxHp, attack: lead.attackBonus, xp: lead.xpReward }, `${lead.id}:m${index}`, tx, ty, random);
      member.groupId = lead.id;
      shapeMember(member, lead, spec);
      group.push(member);
      break;
    }
  });
  return group;
}

function gatherCombatGroup(threat) {
  if (!threat.groupId) return [threat];
  const pool = [];
  if (gameMode === "dungeon" && dungeonState) pool.push(...dungeonState.hostiles);
  else {
    for (const chunk of chunks.values()) pool.push(...(chunk.hostiles || []));
  }
  const group = pool.filter((foe) => foe.groupId === threat.groupId && !foe.defeated && foe.hp > 0);
  if (!group.includes(threat)) group.unshift(threat);
  return group.sort((a, b) => Number(!!a.back) - Number(!!b.back));
}

function aliveFoes() {
  return (combatState?.foes || []).filter((foe) => foe.hp > 0 && !foe.fled);
}

function chooseNextTarget() {
  const alive = aliveFoes();
  if (!alive.length) return null;
  if (!combatState?.heroF) return alive[0];
  return alive.slice().sort((a, b) => fighterGap(combatState.heroF, foeFighter(a)) - fighterGap(combatState.heroF, foeFighter(b)))[0];
}

function setCombatTarget(foe) {
  if (!combatState || combatState.resolved || !foe || foe.hp <= 0) return;
  combatState.enemy = foe;
  updateCombatPanel();
}

function cycleCombatTarget() {
  const alive = aliveFoes();
  if (alive.length < 2) return;
  setCombatTarget(alive[(alive.indexOf(combatState.enemy) + 1) % alive.length]);
}

// Moves anyone at 0 HP out of the fight, once. Their loot waits for the end.
function settleFallenFoes() {
  for (const foe of combatState.foes) {
    if (foe.hp > 0 || foe.defeated) continue;
    foe.defeated = true;
    foe.inCombat = false;
    foe.wander = false;
    settleBrawl(foe, true);
    rememberDefeat(foe);
    gainXp(foe.xpReward, foe.kind);
    const tier = combatState.tier;
    const loot = rollFoeLoot(foe, tier);
    combatState.spoils.gold += loot.gold;
    combatState.spoils.items.push(...loot.items);
    appendCombatLog(`${foe.kind} falls.`);
  }
  if (combatState.enemy.hp <= 0) {
    const next = chooseNextTarget();
    if (next) combatState.enemy = next;
  }
}

// Leaders rally the others; pack hunters strike hard when a packmate is beside you.
function foeAttackEdge(foe) {
  const others = aliveFoes().filter((other) => other !== foe);
  let bonus = 0;
  const notes = [];
  if (others.some((other) => other.role === "leader")) {
    bonus += 1;
    notes.push("rallied");
  }
  const hero = combatState?.heroF;
  const pack = foe.role === "pack" && !foe.softGroup && !!hero
    && others.some((other) => fighterGap(foeFighter(other), hero) <= 1);
  return { bonus, note: notes.join(", "), pack };
}
