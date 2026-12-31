"use strict";
// Skill checks you can watch. Whenever you roll a skill outside a fight, your hero acts
// it out: straining at a weight, tumbling, crouching low, shading their eyes, kneeling to
// look closer, binding a wound. The result shows in the body too: arms up on a win, a
// stumble on a loss. Narrow brooks can be leapt (Acrobatics or Athletics) or fallen
// into. Some townsfolk carry a cut or a bruise you can tend with Medicine, and the
// bandage stays on them.

// ---------------------------------------------------------------- The hero's actions

let heroAnim = null;
let heroPoseOverride = null;
const HERO_REVEAL = 0.55; // when, in an action, the dice have spoken

function startHeroAnim(kind, options = {}) {
  heroAnim = { kind, start: performance.now(), dur: options.dur || 1800, success: options.success, ...options };
  heroAnim.revealed = false;
  if (activeNpc && options.faceNpc !== false) {
    const dx = activeNpc.x - player.x;
    const dy = activeNpc.y - player.y;
    player.facing = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down";
  }
}

function heroAnimProgress() {
  if (!heroAnim) return null;
  const p = (performance.now() - heroAnim.start) / heroAnim.dur;
  if (p >= 1) {
    if (heroAnim.onEnd) heroAnim.onEnd(heroAnim);
    heroAnim = null;
    return null;
  }
  return p;
}

const lerpPair = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const settle = (p, from = HERO_REVEAL, span = 0.15) => wlEase((p - from) / span);

// How each skill looks while it's tried, then how success and failure look.
const SKILL_POSES = {
  athletics(p, ok) {
    if (p < HERO_REVEAL) {
      const shake = Math.sin(p * 90) * 0.03;
      return { near: [1.0 + shake, 0.22], far: [0.9 - shake, 0.3], lean: 0.26, squat: 0.12 * wlEase(p / 0.2) };
    }
    const t = settle(p);
    return ok ? { near: lerpPair([1.0, 0.22], [0.3, -1.05], t), far: lerpPair([0.9, 0.3], [0.15, -0.98], t), lean: 0.26 * (1 - t) }
      : { near: lerpPair([1.0, 0.22], [0.45, 0.85], t), far: [0.35, 0.9], lean: 0.26 - t * 0.4, squat: 0.12 + t * 0.12 };
  },
  acrobatics(p, ok) {
    if (p < 0.4) return { near: [-0.35, 0.55], far: [-0.45, 0.6], squat: 0.22 * wlEase(p / 0.4), lean: 0.15 };
    if (ok) {
      const t = wlEase((p - 0.4) / 0.4);
      return { near: [0.6, -0.4], far: [0.5, -0.5], squat: 0.18 * (1 - t), flip: Math.min(1, t) * Math.PI * 2, lift: Math.sin(Math.min(1, t) * Math.PI) * 22 };
    }
    const t = (p - 0.4) / 0.6;
    const wobble = Math.sin(t * 22) * 0.25 * (1 - t);
    return { near: [0.9, -0.6], far: [-0.6, -0.5], tilt: wobble, squat: t > 0.55 ? 0.35 : 0.05 };
  },
  stealth(p, ok) {
    const t = wlEase(p / 0.3);
    return { near: [0.7, 0.5], far: [0.5, 0.6], squat: 0.28 * t, lean: 0.22 * t, alpha: p > HERO_REVEAL && ok ? 0.55 : 1 };
  },
  perception(p) {
    const look = Math.sin(p * Math.PI * 3) * 0.12;
    return { near: [0.45, -0.78], far: [0.15, 0.55], lean: 0.05, tilt: look * 0.3 };
  },
  investigation(p) {
    const tap = Math.abs(Math.sin(p * Math.PI * 6)) * 0.12;
    return { near: [0.85, 0.95 - tap], far: [0.6, 0.75], squat: 0.32 * wlEase(p / 0.2), lean: 0.3 * wlEase(p / 0.2) };
  },
  insight() {
    return { near: [0.32, -0.42], far: [0.25, 0.25], lean: 0.04 };
  },
  medicine(p) {
    const a = p * Math.PI * 8;
    const k = wlEase(p / 0.2);
    return {
      near: [0.85 + Math.cos(a) * 0.13, 0.6 + Math.sin(a) * 0.12], far: [0.8 - Math.cos(a) * 0.1, 0.65 - Math.sin(a) * 0.1],
      squat: 0.32 * k, lean: 0.25 * k,
      tool(h, f) {
        if (!f) return;
        strokeLine(h.x, h.y, f.x, f.y, "#f2efe6", 2.2);
        fillCircle(f.x, f.y, 2, "#f2efe6");
      },
    };
  },
  nature(p) {
    const reach = Math.sin(p * Math.PI * 2) * 0.5 + 0.5;
    return { near: lerpPair([0.4, 0.5], [0.9, 1.0], reach), far: [0.3, 0.7], squat: 0.28, lean: 0.25 };
  },
  survival(p) {
    return p < 0.5 ? SKILL_POSES.nature(p) : SKILL_POSES.perception(p);
  },
  animal(p) {
    const k = wlEase(p / 0.3);
    return { near: [1.0, 0.45 - Math.sin(p * 9) * 0.04], far: [0.2, 0.7], squat: 0.2 * k, lean: 0.12 * k };
  },
  arcana(p) {
    return { near: [0.85, 0.05 + Math.sin(p * 12) * 0.05], far: [0.75, 0.15 - Math.sin(p * 12) * 0.05], lean: 0.06 };
  },
  religion() {
    return { near: [0.55, 0.18], far: [0.5, 0.2], squat: 0.2, lean: 0.12 };
  },
  history() {
    return { near: [0.22, -0.65], far: [0.3, 0.3] };
  },
  persuasion(p) {
    const a = Math.sin(p * Math.PI * 4);
    return { near: [0.75, 0.15 + a * 0.15], far: [0.55, 0.25 - a * 0.12], lean: 0.08 };
  },
  deception(p) {
    return { near: [0.65, 0.2 + Math.sin(p * 10) * 0.08], far: [-0.4, 0.6], lean: -0.05 };
  },
  intimidation(p) {
    const k = wlEase(p / 0.25);
    return { near: lerpPair([0.3, 0.8], [0.85, -0.7], k), far: lerpPair([0.2, 0.8], [-0.6, -0.6], k), lean: 0.2 * k };
  },
  performance(p, ok) {
    if (p < HERO_REVEAL) {
      const a = Math.sin(p * Math.PI * 6);
      return { near: [0.6 + a * 0.2, -0.3 + a * 0.2], far: [0.5, 0.1] };
    }
    const t = settle(p);
    return ok ? { near: lerpPair([0.6, -0.3], [-0.5, 0.6], t), far: [0.2, 0.75], lean: 0.5 * t } : { near: [0.4, 0.8], far: [0.3, 0.85], lean: -0.05 };
  },
  sleight(p) {
    const f = Math.sin(p * 40) * 0.05;
    return { near: [0.8 + f, 0.4], far: [0.7 - f, 0.45], lean: 0.05 };
  },
};
SKILL_POSES.str = SKILL_POSES.athletics;
SKILL_POSES.dex = SKILL_POSES.sleight;
SKILL_POSES.con = SKILL_POSES.athletics;
SKILL_POSES.int = SKILL_POSES.history;
SKILL_POSES.wis = SKILL_POSES.insight;
SKILL_POSES.cha = SKILL_POSES.persuasion;

// After the dice: a mark above the head, sparkles or a puff of dust.
function heroReveal(anim) {
  if (anim.revealed || anim.success === undefined) return;
  anim.revealed = true;
  const x = player.x;
  const y = player.y - 52;
  if (["perception", "investigation", "insight", "nature", "survival", "history", "arcana"].includes(anim.kind)) {
    fxFloat(anim.success ? "!" : "?", anim.success ? "#ffe08a" : "#d8d0c0", x, y, 22);
  }
  if (anim.success) {
    if (typeof fxBurst === "function") fxBurst(x, player.y - 20, anim.kind === "religion" ? ["#f4e2a0", "#fff4c8"] : anim.kind === "arcana" ? ["#9ad0ff", "#d8c8ff"] : ["#ffe08a", "#fff4c8"], 8, 45);
  } else {
    for (let i = 0; i < 3; i += 1) wlPuff(x + (Math.random() - 0.5) * 16, player.y + 10, "#c8b48c", 8, 0.35, -8);
  }
}

// Every skill roll out of combat gets acted out.
{
  const baseRoll = rollD20;
  rollD20 = function rollD20Acted(abilityKey, dc, label = "Check", options = {}) {
    const result = baseRoll(abilityKey, dc, label, options);
    if (!combatState && !options.silent && !options.attack && !options.noAnim && (gameMode === "world" || gameMode === "tavern" || gameMode === "dungeon")) {
      const kind = options.skill && SKILL_POSES[options.skill] ? options.skill : SKILL_POSES[abilityKey] ? abilityKey : null;
      if (kind) startHeroAnim(kind, { success: result.success, dur: 1900 });
    }
    return result;
  };
}

// ---------------------------------------------------------------- Leaping a brook

let leapPromptAt = 0;

function terrainAtWorld(x, y) {
  const chunk = chunks.get(chunkKey(worldToChunk(x), worldToChunk(y)));
  if (!chunk) return null;
  const tx = Math.floor((x - chunk.cx * CHUNK_SIZE) / TILE);
  const ty = Math.floor((y - chunk.cy * CHUNK_SIZE) / TILE);
  return chunk.tiles[ty]?.[tx] ?? null;
}

// Water one or two tiles wide with firm ground beyond.
function leapAcross(direction) {
  const v = directionVectors[direction];
  if (!v) return null;
  const sx = snapToTileCenter(player.x);
  const sy = snapToTileCenter(player.y);
  let n = 0;
  for (let i = 1; i <= 3; i += 1) {
    const x = sx + v.x * TILE * i;
    const y = sy + v.y * TILE * i;
    const terrain = terrainAtWorld(x, y);
    if (terrain === "water") {
      n += 1;
      if (n > 2) return null;
      continue;
    }
    if (!n || !terrain || !terrainIsWalkable(terrain) || isBlocked(x, y)) return null;
    return { n, from: { x: sx, y: sy }, to: { x, y }, water: { x: sx + v.x * TILE, y: sy + v.y * TILE }, direction };
  }
  return null;
}

function offerLeap(leap) {
  leapPromptAt = performance.now();
  const dc = leap.n === 1 ? 10 : 14;
  const wide = leap.n === 1 ? "a narrow brook" : "a brook a good stride and a half across";
  const resolve = (site, option, success) => {
    closeSkillSite();
    startLeap(leap, success, option.skill);
    return null;
  };
  openSkillSite({
    id: "leap", title: "Across the Brook", eyebrow: "Skill Challenge", kind: "leap", done: false, failEpoch: null, mode: "world",
    text: `Fast, cold water runs through ${wide}, too deep to wade. You could take a run at it.`,
    options: [
      { label: "Take a light, running leap", skill: "acrobatics", dc, onResolve: resolve, repeat: true },
      { label: "Bound across on strong legs", skill: "athletics", dc, onResolve: resolve, repeat: true },
    ],
  });
}

function startLeap(leap, success, skill) {
  const dist = leap.n + 1;
  const onEnd = (anim) => {
    if (!anim.finished) {
      anim.finished = true;
      finishLeap(anim);
    }
  };
  if (success) {
    startHeroAnim("leap", { success: true, leap, dur: 650 + dist * 160, lock: true, skill, faceNpc: false, onEnd });
  } else {
    startHeroAnim("splash", { success: false, leap, dur: 2100, lock: true, skill, faceNpc: false, onEnd });
  }
  player.facing = leap.direction;
  player.moving = false;
}

function finishLeap(anim) {
  const leap = anim.leap;
  const end = anim.kind === "leap" ? leap.to : leap.from;
  player.x = player.fromX = player.targetX = end.x;
  player.y = player.fromY = player.targetY = end.y;
  player.moving = false;
  if (anim.kind === "leap") {
    for (let i = 0; i < 3; i += 1) wlPuff(end.x + (Math.random() - 0.5) * 14, end.y + 12, "#c8b48c", 8, 0.35, -6);
    logEvent("Leap", "You clear the brook and land on the far bank.");
  } else {
    player.hp = Math.max(1, player.hp - 1);
    player.soakedUntil = performance.now() + 25000;
    logEvent("Splash", "You come up short and go into the water. You drag yourself out, soaked (-1 HP).");
    updateHud();
  }
}

// Where the hero is during a leap or a fall, and how high off the ground.
function leapFrame(anim, p) {
  const { from, to, water } = anim.leap;
  if (anim.kind === "leap") {
    const run = 0.18;
    if (p < run) return { x: from.x, y: from.y, lift: 0, pose: { near: [-0.35, 0.55], far: [-0.45, 0.6], squat: 0.25 * wlEase(p / run), lean: 0.2 } };
    const t = (p - run) / (1 - run - 0.12);
    if (t < 1) {
      const e = wlEase(t);
      const arc = Math.sin(Math.min(1, t) * Math.PI) * (18 + anim.leap.n * 10);
      return { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, lift: arc, pose: { near: [0.85, -0.55], far: [0.7, -0.45], lean: 0.18, stride: Math.sin(t * Math.PI) } };
    }
    const land = (p - (1 - 0.12)) / 0.12;
    return { x: to.x, y: to.y, lift: 0, pose: { near: [0.7, 0.3], far: [0.5, 0.4], squat: 0.22 * (1 - land), lean: 0.15 * (1 - land) } };
  }
  // Coming up short: into the water, then a wet scramble back.
  if (p < 0.25) {
    const t = p / 0.25;
    return { x: from.x + (water.x - from.x) * wlEase(t), y: from.y + (water.y - from.y) * wlEase(t), lift: Math.sin(t * Math.PI) * 14, pose: { near: [0.85, -0.55], far: [0.7, -0.45], lean: 0.18 } };
  }
  if (p < 0.6) {
    const t = (p - 0.25) / 0.35;
    if (!anim.splashed) {
      anim.splashed = true;
      fxSplash(water.x, water.y + 8);
    }
    const flail = Math.sin(t * 30);
    return { x: water.x, y: water.y, lift: 0, sink: 10 * Math.min(1, t * 3), pose: { near: [0.6, -0.9 + flail * 0.2], far: [-0.4, -0.85 - flail * 0.2] } };
  }
  const t = (p - 0.6) / 0.4;
  return { x: water.x + (from.x - water.x) * wlEase(t), y: water.y + (from.y - water.y) * wlEase(t), lift: 0, sink: 10 * (1 - t), pose: { near: [0.9, 0.7], far: [0.75, 0.8], squat: 0.2, lean: 0.3, stride: Math.sin(t * 12) } };
}

function fxSplash(x, y) {
  if (prefersReducedMotion) return;
  addParticle({ type: "ring", color: "#d8eef8", x, y, vx: 0, vy: 0, life: 0.9, size: 26 });
  addParticle({ type: "ring", color: "#a8d4ea", x, y, vx: 0, vy: 0, life: 1.3, size: 38 });
  for (let i = 0; i < 16; i += 1) addParticle({ type: "ember", color: i % 2 ? "#d8eef8" : "#8cc4e0", x, y: y - 4, vx: (Math.random() - 0.5) * 140, vy: -80 - Math.random() * 120, gravity: 420, life: 0.7, size: 1.8 });
  renderState.shake = Math.max(renderState.shake || 0, 2);
}

{
  const baseStartTileMove = startTileMove;
  startTileMove = function startTileMoveWithLeaps(direction) {
    if (gameMode === "world" && !heroAnim && !combatState && performance.now() - leapPromptAt > 1500) {
      const v = directionVectors[direction];
      if (v && terrainAtWorld(snapToTileCenter(player.x) + v.x * TILE, snapToTileCenter(player.y) + v.y * TILE) === "water") {
        const leap = leapAcross(direction);
        if (leap) {
          player.facing = direction;
          offerLeap(leap);
          return;
        }
      }
    }
    baseStartTileMove(direction);
  };

  const baseMovePlayer = movePlayer;
  movePlayer = function movePlayerWithActions(delta) {
    if (heroAnim?.lock) {
      const p = heroAnimProgress();
      if (p === null) return;
      const frame = leapFrame(heroAnim, p);
      player.x = frame.x;
      player.y = frame.y;
      if (p > 0.97 && !heroAnim.finished) {
        heroAnim.finished = true;
        finishLeap(heroAnim);
      }
      return;
    }
    // Wet through: drip as you go.
    if (player.soakedUntil && performance.now() < player.soakedUntil && !prefersReducedMotion && Math.random() < delta * 6) {
      addParticle({ type: "ember", color: "#9ccbe8", x: player.x + (Math.random() - 0.5) * 14, y: player.y - 10 - Math.random() * 20, vx: 0, vy: 20, gravity: 300, life: 0.4, size: 1.2 });
    }
    baseMovePlayer(delta);
  };

  const baseDrawPlayer = drawPlayer;
  drawPlayer = function drawPlayerActing(cam) {
    if (heroAnim && !heroAnim.lock && player.moving) heroAnim = null;
    const p = heroAnimProgress();
    if (p === null || combatState) {
      if (player.sneaking && !combatState && !player.moving) {
        // Crouched and still: hands low and ready.
        heroPoseOverride = { near: [0.75, 0.45], far: [0.55, 0.55], lean: 0.12 };
      }
      baseDrawPlayer(cam);
      heroPoseOverride = null;
      return;
    }
    const anim = heroAnim;
    let x = player.x - cam.x;
    let footY = player.y - cam.y + 15;
    let pose;
    let lift = 0;
    let sink = 0;
    let stride = 0;
    let alpha = 1;
    if (anim.kind === "leap" || anim.kind === "splash") {
      const frame = leapFrame(anim, p);
      pose = frame.pose;
      lift = frame.lift || 0;
      sink = frame.sink || 0;
      stride = frame.pose.stride || 0;
    } else {
      pose = (SKILL_POSES[anim.kind] || SKILL_POSES.insight)(p, anim.success);
      lift = pose.lift || 0;
      alpha = pose.alpha ?? 1;
      if (p >= HERO_REVEAL) heroReveal(anim);
    }
    groundShadow(x, footY, (PERSON_PLANS[player.raceId]?.shoulder || 9.4) * 1.4 * (1 - Math.min(0.5, lift / 60)), 5);
    ctx.save();
    if (alpha < 1) ctx.globalAlpha = alpha;
    if (sink) {
      // Waist-deep in the brook: only the top half shows above the water.
      ctx.beginPath();
      ctx.rect(x - 40, footY - 120, 80, 120 - sink - 4);
      ctx.clip();
    }
    if (pose.flip) {
      const cy = footY - lift - 22;
      ctx.translate(x, cy);
      ctx.rotate(pose.flip * (player.facing === "left" ? -1 : 1));
      ctx.translate(-x, -cy);
    }
    drawHeroFigure(x, footY - lift + sink, player.facing, stride, { pose });
    ctx.restore();
    if (sink) {
      ctx.strokeStyle = "rgba(220,240,250,0.8)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(x, footY - sink - 4, 14, 4, 0, 0, TAU);
      ctx.stroke();
    }
  };

  const baseHero = drawHeroFigure;
  drawHeroFigure = function drawHeroFigurePosed(x, y, facing, stride, options = {}) {
    if (heroPoseOverride && !options.look && !options.pose) options = { ...options, pose: heroPoseOverride };
    baseHero(x, y, facing, stride, options);
  };
}

// ---------------------------------------------------------------- Wounds and bandages

function npcHurt(npc) {
  if (!npc || npc.knockedOut || npc.hostile) return null;
  if (npc.testHurt) return npc.testHurt;
  if (!npc.life && !npc.adventurer) return null;
  const day = Math.floor(worldMinutes() / 1440);
  const h = hashString(`${npc.id}:hurt:${day}`);
  if (h % 100 >= (npc.adventurer ? 30 : 7)) return null;
  return ["arm", "head", "leg"][(h >>> 8) % 3];
}

function npcTended(npc) {
  const mem = lifeMemory();
  mem.tended ||= {};
  const day = Math.floor(worldMinutes() / 1440);
  const when = mem.tended[npc.id];
  if (when !== undefined && day - when > 1) delete mem.tended[npc.id];
  return when !== undefined && day - when <= 1;
}

function tendDc(npc) {
  return 10 + (hashString(`${npc.id}:wound`) % 4) + (npc.adventurer ? 2 : 0);
}

const WOUND_WORDS = { arm: "a gashed forearm", head: "a split brow", leg: "a twisted, scraped knee" };

function tendWounds(npc) {
  if (!npc || npc.tendTried) return;
  const part = npcHurt(npc);
  if (!part) return;
  const dc = tendDc(npc);
  const result = rollD20(SKILLS.medicine.ability, dc, `Tend ${npc.name}`, { skill: "medicine" });
  if (result.success) {
    lifeMemory().tended ||= {};
    lifeMemory().tended[npc.id] = Math.floor(worldMinutes() / 1440);
    npc.bandageAt = performance.now() + 1050;
    npc.react = { kind: "relief", start: performance.now() + 1050 };
    shiftAttitude(npc, 1);
    gainXp(10, `Tending ${npc.name}`);
    say(npc, `You clean ${WOUND_WORDS[part]}, pad it and bind it tight. "That's — oh, that's much better," ${npc.name} says.`);
  } else {
    npc.tendTried = true;
    npc.react = { kind: "wince", start: performance.now() + 1050 };
    say(npc, `The dressing slips and ${npc.name} winces. "Leave it, leave it. I'll manage."`);
  }
  updateHud();
  renderConversation();
}

{
  const baseAsk = companionAskButtons;
  companionAskButtons = function companionAskButtonsWithWounds(npc, ask) {
    const part = npcHurt(npc);
    if (part && !npcTended(npc) && !npc.tendTried) {
      ask("Tend Wounds", () => tendWounds(npc), `${WOUND_WORDS[part]}. Medicine ${modSign(skillModifier("medicine"))} · DC ${tendDc(npc)}`);
    }
    baseAsk(npc, ask);
  };

  // Helping out plays out on the other person too.
  const baseHelp = offerHelp;
  offerHelp = function offerHelpWithReaction() {
    const npc = activeNpc;
    const before = npc?.helped;
    baseHelp();
    if (npc && !before) npc.react = { kind: npc.helped ? "cheer" : "shrug", start: performance.now() + 1050 };
  };

  const basePose = npcPoseFor;
  npcPoseFor = function npcPoseWithReactions(npc, now) {
    const react = npc.react;
    if (react) {
      const t = (performance.now() - react.start) / 1000;
      if (t > 1.8) npc.react = null;
      else if (t >= 0) return reactionPose(react.kind, t);
    }
    if (npc.inCombat || npc.knockedOut) return null;
    const part = npcHurt(npc);
    if (part && !npcTended(npc) && !npc.moving && (!npc.act || npc === activeNpc) && part === "arm") {
      return { near: [0.25, 0.85], far: [0.55, 0.45] };
    }
    return basePose(npc, now);
  };
}

function reactionPose(kind, t) {
  const k = wlEase(t / 0.3);
  switch (kind) {
    case "cheer": {
      const pump = Math.abs(Math.sin(t * 7)) * 0.2;
      return { near: lerpPair([0.3, 0.8], [0.3, -1.05 + pump], k), far: lerpPair([0.2, 0.8], [0.15, -1.0 + pump], k), bob: -Math.abs(Math.sin(t * 7)) * 2 };
    }
    case "relief":
      return { near: lerpPair([0.3, 0.8], [0.45, 0.25], k), far: [0.4, 0.3], lean: -0.05 };
    case "wince":
      return { near: [0.5, 0.35], far: [0.45, 0.4], lean: -0.12 * k, squat: 0.06 };
    case "shrug":
    default:
      return { near: lerpPair([0.3, 0.8], [0.6, 0.15], k), far: lerpPair([0.2, 0.8], [0.5, 0.15], k), bob: -Math.sin(Math.min(1, t / 0.5) * Math.PI) * 1.5 };
  }
}

// The wound or the bandage, and a red cross over anyone who could use some help.
function drawNpcWound(npc, cam, now) {
  const part = npcHurt(npc);
  if (!part) return;
  const tended = npcTended(npc) && (!npc.bandageAt || now >= npc.bandageAt);
  const look = personLookForNpc(npc);
  const plan = PERSON_PLANS[look.raceId] || PERSON_PLANS.human;
  const scale = HEIGHT_SCALE[look.height] || 1;
  const side = npc.facing === "left" ? -1 : 1;
  const profile = npc.facing === "left" || npc.facing === "right";
  const x = npc.x - cam.x;
  const foot = npc.y - cam.y + 14 - (npc.moving ? Math.abs(Math.sin((npc.moveProgress || 0) * TAU)) * 2 : 0);
  const total = personHeight(look);
  const bandage = "#f2efe6";
  if (part === "head") {
    const y = foot - total + plan.head * 0.75 * scale;
    const rx = plan.head * plan.headW * scale;
    if (tended) {
      ctx.fillStyle = bandage;
      ctx.fillRect(x - rx, y - 1.6, rx * 2, 3.2);
      strokeLine(x - rx, y + 0.6, x + rx, y + 0.6, "rgba(160,150,130,0.5)", 0.6);
      if (profile) strokeLine(x - side * rx, y, x - side * (rx + 3), y + 4, bandage, 1.4);
    } else if (npc.facing !== "up") {
      fillEllipse(x + (profile ? side * rx * 0.3 : rx * 0.35), y - 1, 2, 1.3, "#b8342c");
      strokeLine(x + (profile ? side * rx * 0.3 : rx * 0.35), y, x + (profile ? side * rx * 0.3 : rx * 0.35), y + 3, "#b8342c", 0.8);
    }
  } else if (part === "arm") {
    const ax = x + (profile ? side * 4 : plan.shoulder * 1.1) * scale;
    const ay = foot - (plan.leg + plan.torso * 0.45) * scale;
    if (tended) {
      ctx.fillStyle = bandage;
      ctx.fillRect(ax - 2.6, ay - 2.5, 5.2, 5);
      strokeLine(ax - 2.6, ay, ax + 2.6, ay - 1, "rgba(160,150,130,0.55)", 0.6);
    } else {
      strokeLine(ax - 1.5, ay - 1, ax + 1.5, ay + 1.5, "#b8342c", 1.4);
    }
  } else {
    const kx = x + (profile ? side * 2 : -2.5) * scale;
    const ky = foot - plan.leg * 0.5 * scale;
    if (tended) {
      ctx.fillStyle = bandage;
      ctx.fillRect(kx - 3, ky - 2.2, 6, 4.4);
    } else {
      fillEllipse(kx, ky, 2, 1.6, "#b8342c");
    }
  }
  // The cross: only for someone close enough to notice, not yet seen to.
  if (!tended && gameMode !== "dungeon" && Math.hypot(npc.x - player.x, npc.y - player.y) < TILE * 6 && npc !== nearestNpc) {
    const my = foot - total - 14 + Math.sin(now / 400) * 1.5;
    fillCircle(x, my, 6, "rgba(250,246,236,0.92)");
    ctx.fillStyle = "#c0392b";
    ctx.fillRect(x - 1.2, my - 4, 2.4, 8);
    ctx.fillRect(x - 4, my - 1.2, 8, 2.4);
  }
}

{
  const baseDrawNpc = drawNpc;
  drawNpc = function drawNpcWithWounds(npc, cam, now = performance.now(), detail = actorDetailLevel()) {
    baseDrawNpc(npc, cam, now, detail);
    if (detail > 0) drawNpcWound(npc, cam, now);
  };
}
