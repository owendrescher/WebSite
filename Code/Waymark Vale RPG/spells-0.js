"use strict";
// Cantrips (2014 Player's Handbook). Descriptions are written fresh for this game.

registerStatus("blade_ward", { name: "Blade Ward", icon: "⛨", color: "#9ac0f0", text: "Resistance to bludgeoning, piercing and slashing from weapon attacks.", mods: { resist: ["bludgeoning", "piercing", "slashing"] }, tick: "end" });
registerStatus("chilled_life", { name: "Chill Touch", icon: "☠", color: "#7fd27a", text: "Can't regain hit points.", mods: { noHeal: true }, tick: "sourceStart" });
registerStatus("chill_dread", { name: "Grave Chill", icon: "☠", color: "#7fd27a", text: "Disadvantage on attacks against the caster.", mods: { attackDis: "grave chill" }, tick: "end" });
registerStatus("frostbitten", { name: "Slowed by Frost", icon: "❄", color: "#9fd4ff", text: "Speed reduced by 10 ft.", mods: { speedBonus: -10 }, tick: "sourceStart" });
registerStatus("shocked", { name: "Shocked", icon: "ϟ", color: "#9ad8ff", text: "Can't take reactions.", mods: { noReactions: true }, tick: "start" });
registerStatus("mocked", { name: "Mocked", icon: "♪", color: "#d68cff", text: "Disadvantage on its next attack roll.", mods: { attackDis: "mocked" }, tick: "end" });
registerStatus("guided", { name: "Guidance", icon: "✧", color: "#fff2b0", text: "+1d4 to one ability check.", mods: { checkDice: [1, 4] } });
registerStatus("resisting", { name: "Resistance", icon: "⛨", color: "#fff2b0", text: "+1d4 to one saving throw.", mods: { saveDice: [1, 4] }, data: { once: true } });
registerStatus("shillelagh", { name: "Shillelagh", icon: "♣", color: "#8fc25a", text: "Your club or quarterstaff strikes with your spellcasting ability and a d8.", mods: { shillelagh: true } });

function cantripFlavor(ctx, text) {
  ctx.log(text);
  ctx.note(text);
  fxParticles(player.x, player.y - 24, ctx.fx, 10, 16, 40);
}

defineSpells([
  {
    id: "acid_splash", name: "Acid Splash", level: 0, school: "conjuration", classes: ["sorcerer", "wizard"],
    range: 60, target: "creatures", count: 2, scale: true,
    text: "A bubble of acid bursts over one creature, or two standing within 5 ft of each other. Dexterity save or 1d6 acid.",
    short: "1–2 foes: DEX save or 1d6 acid.",
    fx: { color: "#9fe04a", glow: "#e8ffb0", travel: "orb", impact: "acid", particle: "drop" },
    countFor: () => 2,
    run: async (ctx) => {
      const [first, second] = ctx.targets;
      const victims = [first];
      if (second && ctx.gap(first, second) <= 5) victims.push(second);
      else if (second) ctx.log(`${second.kind} is too far from ${first.kind} to be splashed.`);
      const dice = [1 + ctx.tier, 6];
      let total = null;
      for (const target of victims) {
        await spellFxTravel(ctx, target, false, true);
        spellFxImpact(target, ctx.fx);
        const saved = ctx.save(target, "dex");
        await ctx.wait(0.3);
        if (saved) {
          ctx.log(`${ctx.nameOf(target)} dodges the acid.`);
          continue;
        }
        total ??= await ctx.roll(dice, { type: "acid" });
        const dealt = await ctx.hurt(target, total, "acid");
        ctx.log(`Acid Splash burns ${ctx.nameOf(target)} for ${dealt}.`);
      }
    },
  },
  {
    id: "blade_ward", name: "Blade Ward", level: 0, school: "abjuration", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: "self", target: "self", duration: 2, combatOnly: true,
    text: "Until the end of your next turn, you resist bludgeoning, piercing and slashing damage from weapon attacks.",
    short: "Resist weapon damage until your next turn ends.",
    fx: { color: "#9ac0f0", glow: "#ffffff", cast: "rune", impact: "shield" },
    status: { id: "blade_ward", rounds: 2 },
  },
  {
    id: "chill_touch", name: "Chill Touch", level: 0, school: "necromancy", classes: ["sorcerer", "warlock", "wizard"],
    range: 120, target: "creature", scale: true,
    text: "A ghostly hand grips a creature: 1d8 necrotic on a hit, and it can't regain hit points until your next turn. An undead struck also has disadvantage attacking you until the end of your next turn.",
    short: "Spell attack, 1d8 necrotic, no healing.",
    fx: { color: "#7fd27a", glow: "#e8ffd8", travel: "skull", impact: "necrotic", particle: "skull" },
    attack: {
      ranged: true, dice: [1, 8], type: "necrotic",
      onHit: async (ctx, target) => {
        ctx.addStatus(target, "chilled_life", { rounds: 1, castId: null });
        if (ctx.type(target) === "undead") ctx.addStatus(target, "chill_dread", { rounds: 2, castId: null });
        fxHand(target.x, target.y - 30, ctx.fx);
      },
    },
  },
  {
    id: "dancing_lights", name: "Dancing Lights", level: 0, school: "evocation", classes: ["bard", "sorcerer", "wizard"],
    range: 120, target: "self", conc: true, duration: 10, minutes: 1,
    text: "Up to four floating lights shed dim light around you, drifting where you direct them.",
    short: "Floating lights.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "spiral", particle: "star" },
    run: async (ctx) => {
      for (let i = 0; i < 4; i += 1) fxGlyph(player.x + (i - 1.5) * 18, player.y - 60 - (i % 2) * 10, "✦", ctx.fx, { life: 2.2, size: 18 });
      if (ctx.inCombat) {
        ctx.log("Four motes of light bob over the field.");
        ctx.record().keep = true;
      } else ctx.lasting({ mods: { light: 1.7 } });
    },
  },
  {
    id: "druidcraft", name: "Druidcraft", level: 0, school: "transmutation", classes: ["druid"],
    range: 30, target: "none", noCombat: true,
    text: "Small nature magic: a flower blooms, a breeze stirs, a tiny sensory effect forecasts the next day's weather.",
    short: "Little nature tricks; read the weather.",
    fx: { color: "#8fc25a", glow: "#e6ffb0", cast: "nature", particle: "leaf" },
    outside: async (ctx) => {
      const hour = Math.floor(worldClock / 60) % 24;
      cantripFlavor(ctx, `Leaves turn and a breeze tells you the night will be ${hour >= 18 || hour < 6 ? "cool and still" : "fair"} and tomorrow ${Math.random() < 0.5 ? "clear" : "grey and damp"}.`);
    },
  },
  {
    id: "eldritch_blast", name: "Eldritch Blast", level: 0, school: "evocation", classes: ["warlock"],
    range: 120, target: "creatures",
    text: "A beam of crackling force: a spell attack for 1d10 force. You fire an extra beam at 5th, 11th and 17th level, at the same or different targets.",
    short: "Spell attack, 1d10 force per beam.",
    fx: { color: "#a86bff", glow: "#e2cbff", cast: "dark", travel: "beam", impact: "force" },
    attack: { ranged: true, dice: [1, 10], type: "force", beams: true, rays: 1 },
  },
  {
    id: "fire_bolt", name: "Fire Bolt", level: 0, school: "evocation", classes: ["sorcerer", "wizard"],
    range: 120, target: "creature", scale: true,
    text: "A mote of fire streaks at a creature: a spell attack for 1d10 fire.",
    short: "Spell attack, 1d10 fire.",
    fx: { color: "#ff7a2f", glow: "#ffd08a", travel: "bolt", impact: "flame", particle: "ember" },
    attack: { ranged: true, dice: [1, 10], type: "fire" },
  },
  {
    id: "friends", name: "Friends", level: 0, school: "enchantment", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: "self", target: "self", conc: true, minutes: 1, noCombat: true,
    text: "For a minute you have advantage on Charisma checks against one creature that isn't hostile. It realizes afterward and may resent you.",
    short: "Advantage on Charisma checks for a minute.",
    fx: { color: "#ff9ad5", glow: "#ffffff", cast: "mind", particle: "heart" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { skillAdv: ["cha"] } });
      cantripFlavor(ctx, "Your words come easily: advantage on Charisma checks for the next minute.");
    },
  },
  {
    id: "guidance", name: "Guidance", level: 0, school: "divination", classes: ["cleric", "druid"],
    range: "touch", target: "creature", affects: "ally", conc: true, duration: 10, minutes: 1,
    text: "Touch a willing creature: once in the next minute, it adds 1d4 to an ability check.",
    short: "+1d4 to one ability check.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", impact: "glyph", glyph: "✧" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { checkDice: [1, 4], once: true } });
      cantripFlavor(ctx, "A quiet certainty settles on you: +1d4 to your next ability check.");
    },
    status: { id: "guided" },
  },
  {
    id: "light", name: "Light", level: 0, school: "evocation", classes: ["bard", "cleric", "sorcerer", "wizard"],
    range: "touch", target: "self", minutes: 60, noCombat: true,
    text: "An object you touch sheds bright light in a 20-ft radius for an hour.",
    short: "Bright light for an hour.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "flare", particle: "star" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { light: 2.1 } });
      cantripFlavor(ctx, "Your gear glows with a steady light.");
    },
  },
  {
    id: "mage_hand", name: "Mage Hand", level: 0, school: "conjuration", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 30, target: "none", noCombat: true,
    text: "A spectral hand appears and can handle light objects up to 30 ft away for a minute.",
    short: "A floating spectral hand.",
    fx: { color: "#7cc8ff", glow: "#e0f4ff", cast: "spiral" },
    outside: async (ctx) => {
      fxHand(player.x + 30, player.y - 30, ctx.fx, { life: 1.6 });
      cantripFlavor(ctx, "A spectral hand drifts into being, ready to fetch and carry.");
    },
  },
  {
    id: "mending", name: "Mending", level: 0, school: "transmutation", classes: ["bard", "cleric", "druid", "sorcerer", "wizard"],
    range: "touch", target: "none", noCombat: true,
    text: "You knit a single break or tear in an object back together.",
    short: "Repair a small break.",
    fx: { color: "#e0b457", glow: "#fff2c0", cast: "rune", particle: "spark" },
    outside: async (ctx) => cantripFlavor(ctx, "Torn straps and chipped edges knit themselves whole."),
  },
  {
    id: "message", name: "Message", level: 0, school: "transmutation", classes: ["bard", "sorcerer", "wizard"],
    range: 120, target: "none", noCombat: true,
    text: "You whisper to a creature within range, and only it hears you and can whisper back.",
    short: "Whisper across a distance.",
    fx: { color: "#c8e0ff", glow: "#ffffff", cast: "mind" },
    outside: async (ctx) => cantripFlavor(ctx, "Your whisper threads through the air to its listener."),
  },
  {
    id: "minor_illusion", name: "Minor Illusion", level: 0, school: "illusion", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 30, target: "tile", duration: 10,
    text: "You make a sound or an image of an object up to 5 ft across. On the field: an illusory crate or wall that blocks sight until it is seen through.",
    short: "An illusory object that blocks sight.",
    fx: { color: "#b08cff", glow: "#ffffff", cast: "spiral", particle: "star" },
    run: async (ctx) => {
      if (!ctx.inCombat) {
        cantripFlavor(ctx, "A convincing little illusion shimmers into place.");
        return;
      }
      ctx.zone({ tiles: [ctx.point], blocksSight: true, style: "wall", color: "#8a6a4a", glow: "#b08cff", name: "Illusory crate" });
      ctx.log("An illusory crate appears, blocking line of sight.");
    },
  },
  {
    id: "poison_spray", name: "Poison Spray", level: 0, school: "conjuration", classes: ["druid", "sorcerer", "warlock", "wizard"],
    range: 10, target: "creature", scale: true,
    text: "A puff of noxious gas at a creature within 10 ft: Constitution save or 1d12 poison.",
    short: "CON save or 1d12 poison, 10 ft.",
    fx: { color: "#7ab04a", glow: "#d8ff9a", travel: "wave", impact: "poison", particle: "bubble" },
    save: { ability: "con", dice: [1, 12], type: "poison", tags: ["poison"] },
  },
  {
    id: "prestidigitation", name: "Prestidigitation", level: 0, school: "transmutation", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 10, target: "none", noCombat: true,
    text: "A minor trick: a spark, a puff of scent, a cleaned cloak, chilled food, a fleeting mark or symbol.",
    short: "Harmless magical tricks.",
    fx: { color: "#e0b457", glow: "#ffffff", cast: "flare", particle: "star" },
    outside: async (ctx) => cantripFlavor(ctx, "With a flick of your fingers your clothes are clean and a small flame dances on your palm."),
  },
  {
    id: "produce_flame", name: "Produce Flame", level: 0, school: "conjuration", classes: ["druid"],
    range: 30, target: "creature", scale: true, minutes: 10,
    text: "A flame flickers in your hand, lighting the way. You can hurl it: a spell attack for 1d8 fire.",
    short: "Spell attack, 1d8 fire (30 ft); or light.",
    fx: { color: "#ffa23a", glow: "#ffe0a0", travel: "bolt", impact: "flame", particle: "ember" },
    attack: { ranged: true, dice: [1, 8], type: "fire" },
    outside: async (ctx) => {
      ctx.lasting({ mods: { light: 1.8 } });
      cantripFlavor(ctx, "A flame dances in your open palm, lighting the way.");
    },
  },
  {
    id: "ray_of_frost", name: "Ray of Frost", level: 0, school: "evocation", classes: ["sorcerer", "wizard"],
    range: 60, target: "creature", scale: true,
    text: "A frigid beam: a spell attack for 1d8 cold, and the target's speed drops by 10 ft until your next turn.",
    short: "Spell attack, 1d8 cold, −10 ft speed.",
    fx: { color: "#9fd4ff", glow: "#ffffff", travel: "ray", impact: "frost", particle: "snow" },
    attack: { ranged: true, dice: [1, 8], type: "cold", onHit: async (ctx, target) => ctx.addStatus(target, "frostbitten", { rounds: 1, castId: null }) },
  },
  {
    id: "resistance", name: "Resistance", level: 0, school: "abjuration", classes: ["cleric", "druid"],
    range: "touch", target: "creature", affects: "ally", conc: true, duration: 10, minutes: 1,
    text: "Touch a willing creature: once in the next minute, it adds 1d4 to a saving throw.",
    short: "+1d4 to one saving throw.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "pray", impact: "shield" },
    status: { id: "resisting", data: { once: true } },
    outside: async (ctx) => {
      ctx.lasting({ mods: { saveDice: [1, 4], once: true } });
      cantripFlavor(ctx, "A faint ward hums around you: +1d4 to your next saving throw.");
    },
  },
  {
    id: "sacred_flame", name: "Sacred Flame", level: 0, school: "evocation", classes: ["cleric"],
    range: 60, target: "creature", scale: true,
    text: "Radiant fire falls on a creature you can see: Dexterity save or 1d8 radiant. Cover doesn't help it.",
    short: "DEX save or 1d8 radiant.",
    fx: { color: "#ffe9a8", glow: "#ffffff", cast: "pray", impact: "radiant", particle: "star" },
    save: { ability: "dex", dice: [1, 8], type: "radiant" },
  },
  {
    id: "shillelagh", name: "Shillelagh", level: 0, school: "transmutation", classes: ["druid"],
    range: "touch", target: "self", cast: "bonus", duration: 10, minutes: 1,
    text: "Your club or quarterstaff grows thorny with power for a minute: it attacks with your Wisdom, deals a d8, and counts as magical.",
    short: "Staff or club: WIS to hit, d8 damage.",
    fx: { color: "#8fc25a", glow: "#e6ffb0", cast: "nature", impact: "vines" },
    blocked: () => (/quarterstaff|club/.test(getEquippedItem("weapon")?.baseId || getEquippedItem("weapon")?.id || "") ? "" : "Needs a club or quarterstaff in hand."),
    status: { id: "shillelagh" },
  },
  {
    id: "shocking_grasp", name: "Shocking Grasp", level: 0, school: "evocation", classes: ["sorcerer", "wizard"],
    range: "touch", target: "creature", scale: true,
    text: "Lightning leaps from your hand: a melee spell attack for 1d8 lightning, and the target can't take reactions until its next turn.",
    short: "Melee spell attack, 1d8 lightning, no reactions.",
    fx: { color: "#9ad8ff", glow: "#ffffff", travel: "lightning", impact: "lightning" },
    attack: { ranged: false, dice: [1, 8], type: "lightning", onHit: async (ctx, target) => ctx.addStatus(target, "shocked", { rounds: 1, castId: null }) },
  },
  {
    id: "spare_the_dying", name: "Spare the Dying", level: 0, school: "necromancy", classes: ["cleric"],
    range: "touch", target: "none", noCombat: true,
    text: "You touch a living creature at 0 hit points, and it becomes stable.",
    short: "Stabilize the dying.",
    fx: { color: "#9fe08a", glow: "#ffffff", cast: "pray", particle: "star" },
    outside: async (ctx) => cantripFlavor(ctx, "Your hands glow softly; no one here is dying, and the warmth fades."),
  },
  {
    id: "thaumaturgy", name: "Thaumaturgy", level: 0, school: "transmutation", classes: ["cleric"],
    range: 30, target: "none", minutes: 1, noCombat: true,
    text: "A minor wonder: your voice booms, flames flicker, the ground trembles. Useful for impressing or cowing people.",
    short: "Booming voice, tremors: advantage to Intimidation for a minute.",
    fx: { color: "#ffe9a8", glow: "#ffffff", cast: "pray", particle: "star" },
    outside: async (ctx) => {
      fxShake(5);
      ctx.lasting({ mods: { skillAdv: ["intimidation"] } });
      cantripFlavor(ctx, "Your voice booms and the ground trembles: advantage on Intimidation for the next minute.");
    },
  },
  {
    id: "thorn_whip", name: "Thorn Whip", level: 0, school: "transmutation", classes: ["druid"],
    range: 30, target: "creature", scale: true,
    text: "A thorny vine lashes out: a melee spell attack at up to 30 ft for 1d6 piercing, and a creature of Large size or smaller is pulled 10 ft toward you.",
    short: "Melee spell attack, 1d6, pull 10 ft.",
    fx: { color: "#6fa84a", glow: "#e6ffb0", travel: "chain", impact: "vines", thorns: true },
    attack: {
      ranged: false, dice: [1, 6], type: "piercing",
      onHit: async (ctx, target) => {
        if (["Huge", "Gargantuan"].includes(ctx.size(target))) return;
        await ctx.push(target, 10, { pull: true });
      },
    },
  },
  {
    id: "true_strike", name: "True Strike", level: 0, school: "divination", classes: ["bard", "sorcerer", "warlock", "wizard"],
    range: 30, target: "creature", conc: true, duration: 1,
    text: "You glimpse a creature's defenses: your first attack against it on your next turn has advantage.",
    short: "Advantage on your next attack against it.",
    fx: { color: "#fff2b0", glow: "#ffffff", cast: "mind", impact: "glyph", glyph: "◎" },
    effect: async (ctx, target) => {
      combatState.edge = "True Strike";
      combatState.edgeTarget = target;
      ctx.log(`You read ${ctx.nameOf(target)}'s guard: advantage on your next attack against it.`);
    },
  },
  {
    id: "vicious_mockery", name: "Vicious Mockery", level: 0, school: "enchantment", classes: ["bard"],
    range: 60, target: "creature", scale: true,
    text: "A string of insults laced with magic: Wisdom save or 1d4 psychic and disadvantage on its next attack before the end of its next turn.",
    short: "WIS save or 1d4 psychic and disadvantage.",
    fx: { color: "#d68cff", glow: "#f6e0ff", cast: "song", travel: "note", impact: "psychic", particle: "note", glyph: "♪" },
    save: { ability: "wis", dice: [1, 4], type: "psychic", onFail: async (ctx, target) => ctx.addStatus(target, "mocked", { rounds: 1, castId: null, data: { consumeOnAttack: true } }) },
  },
]);
