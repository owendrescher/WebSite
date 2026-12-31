// "owen" in the title opens the portfolio. Pointing at it plays one of these acts, picked at random, and another
// for as long as the pointer stays. The last few are never picked again, even on another page. Most acts also
// vary each time: which letter starts, which way they turn, how far they go.
(() => {
  const link = document.querySelector(".owen");
  const letters = [...link.querySelectorAll("span")];
  const [o, w, e, n] = letters;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const RECENT = 8, KEY = "owentools-owen";

  const x = (letter) => letter.offsetLeft + letter.offsetWidth / 2;
  const OUT = "cubic-bezier(.2, .7, .3, 1)", IN = "cubic-bezier(.6, 0, .9, .4)";
  const between = (low, high) => low + Math.random() * (high - low);
  const either = (...options) => options[Math.floor(Math.random() * options.length)];
  const shuffled = (list) => {
    const left = [...list];
    return list.map(() => left.splice(Math.floor(Math.random() * left.length), 1)[0]);
  };
  // Who goes when: from the left, from the right, from the middle, or in any order.
  const order = () => either([0, 1, 2, 3], [3, 2, 1, 0], [1, 0, 0, 1], shuffled([0, 1, 2, 3]));
  let running = [];
  const move = (letter, frames, duration, options = {}) =>
    running.push(letter.animate(frames, { duration, easing: "ease-in-out", fill: "backwards", ...options }));
  // The same act for all four, one after another.
  const all = (gap, duration, frames, turns = order()) => letters.forEach((letter, i) => move(letter, frames(i, letter), duration, { delay: turns[i] * gap }));
  const from = (origin, frames) => frames.map((frame) => ({ ...frame, transformOrigin: origin }));

  const acts = {
    // A hop down the line, squashing on landing.
    hop() {
      const high = between(0.32, 0.55);
      all(85, 560, () => from("50% 100%", [
        { transform: "none", easing: OUT },
        { transform: `translateY(-${high}em) scale(.95, 1.08)`, offset: 0.4, easing: IN },
        { transform: "scale(1.16, .76)", offset: 0.75 },
        { transform: "none" },
      ]));
    },

    // One letter winks, then another does, twice.
    wink() {
      const [first, second] = shuffled([o, e, either(w, n)]);
      [first, second].forEach((letter, i) => move(letter, [
        { transform: "none" }, { transform: "scaleY(.08)", offset: 0.3 }, { transform: "none", offset: 0.6 }, { transform: "none" },
      ], 340, { delay: i * 420, iterations: 1 + i }));
    },

    // Dominoes: each knocks over the next, then they stand up again.
    dominoes() {
      const right = either(true, false), end = right ? 3 : 0, way = right ? 1 : -1;
      all(95, 1150, (i) => from(right ? "95% 88%" : "5% 88%", [
        { transform: "none", easing: IN },
        { transform: `rotate(${way * (i === end && right ? 74 : 34)}deg)`, offset: 0.25 },
        { transform: `rotate(${way * (i === end && right ? 70 : 31)}deg)`, offset: 0.6, easing: OUT },
        { transform: "none" },
      ]), right ? [0, 1, 2, 3] : [3, 2, 1, 0]);
    },

    // Hung from hooks and set swinging.
    swing() {
      const way = either(1, -1), push = between(0.8, 1.4);
      all(70, 1500, () => from("50% 5%", [0, 17, -13, 9, -5, 2, 0].map((turn) => ({ transform: `rotate(${turn * way * push}deg)` }))));
    },

    // The w throws the o up and catches it.
    toss() {
      const over = x(w) - x(o), way = either(1, -1);
      move(o, [
        { transform: "none", easing: OUT },
        { transform: `translate(${over / 2}px, -.85em) rotate(${300 * way}deg)`, offset: 0.3, easing: IN },
        { transform: `translate(${over}px, -.42em) rotate(${540 * way}deg)`, offset: 0.5, easing: OUT },
        { transform: `translate(${over / 2}px, -.95em) rotate(${300 * way}deg)`, offset: 0.75, easing: IN },
        { transform: "none" },
      ], 1300);
      move(w, [
        { transform: "none" }, { transform: "none", offset: 0.46 }, { transform: "translateY(.13em) scaleY(.86)", offset: 0.53 },
        { transform: "translateY(-.05em)", offset: 0.62 }, { transform: "none", offset: 0.72 }, { transform: "none" },
      ], 1300);
    },

    // Split-flap board.
    flap() {
      const way = either(1, -1), times = either(1, 1, 2);
      all(110, 620 * times, () => [{ transform: "rotateX(0)", easing: "cubic-bezier(.4, 0, .2, 1.25)" }, { transform: `rotateX(${way * 360 * times}deg)` }]);
    },

    // The o bounces along the tops of the others and back.
    bounce() {
      const stops = [w, e, n, e, w].map((letter) => x(letter) - x(o));
      const frames = [{ transform: "none", easing: OUT }];
      let last = 0;
      for (const to of stops) {
        frames.push({ transform: `translate(${(last + to) / 2}px, -1.05em)`, easing: IN }, { transform: `translate(${to}px, -.6em) scale(1.08, .88)`, easing: OUT });
        last = to;
      }
      frames.push({ transform: `translate(${last / 2}px, -.9em)`, easing: IN }, { transform: "none" });
      const total = 1900, step = total / (frames.length - 1);
      move(o, frames, total);
      [w, e, n].forEach((letter, i) => move(letter, from("50% 100%", [{ transform: "none" }, { transform: "scaleY(.84)" }, { transform: "none" }]), 220, { delay: step * 2 * (i + 1) - 40 }));
    },

    // Pulled up tall and let go.
    stretch() {
      const pull = between(0.35, 0.6);
      all(60, 950, () => from("50% 88%", [0, 1, -0.5, 0.28, -0.1, 0].map((by) => {
        const tall = 1 + by * pull;
        return { transform: `scale(${(1 / Math.sqrt(tall)).toFixed(3)}, ${tall.toFixed(3)})` };
      })));
    },

    // Changing places: "owen", "newo", "owen".
    swap() {
      const first = o.offsetLeft, last = n.offsetLeft + n.offsetWidth, up = either(0, 1);
      letters.forEach((letter, i) => {
        const across = first + last - 2 * x(letter); // to the mirrored place
        const lift = (i < 2) === Boolean(up) ? "-.4em" : ".34em";
        move(letter, [
          { transform: "none" }, { transform: `translate(${across / 2}px, ${lift})`, offset: 0.2 },
          { transform: `translate(${across}px, 0)`, offset: 0.4 }, { transform: `translate(${across}px, 0)`, offset: 0.6 },
          { transform: `translate(${across / 2}px, ${lift})`, offset: 0.8 }, { transform: "none" },
        ], 1500);
      });
    },

    // The colours of the five pages pass through.
    colours() {
      const row = shuffled(["#7cc4ff", "#ffa157", "#ff9db0", "#6fe3b4", "#f3d568"]);
      all(90, 1300, () => row.map((color, k) => ({ color, transform: `translateY(${k % 2 ? "-.09em" : "0"})` })));
    },

    // Shaken loose, then dropped back into line.
    drop() {
      all(60, 1150, () => [
        { transform: "none", opacity: 1, easing: IN },
        { transform: `translateY(.75em) rotate(${between(-30, 30)}deg)`, opacity: 0, offset: 0.35 },
        { transform: "translateY(-.8em)", opacity: 0, offset: 0.36, easing: IN },
        { transform: "none", opacity: 1, offset: 0.7, easing: OUT },
        { transform: "translateY(-.1em)", opacity: 1, offset: 0.84, easing: IN },
        { transform: "none", opacity: 1 },
      ]);
    },

    // Slot reels: each letter runs round its window and stops.
    reel() {
      const way = either(1, -1);
      all(170, 260, () => [
        { transform: "none", clipPath: "inset(0)", easing: "linear" },
        { transform: `translateY(${way}em)`, clipPath: way > 0 ? "inset(0 0 100% 0)" : "inset(100% 0 0 0)", offset: 0.5, easing: "steps(1)" },
        { transform: `translateY(${-way}em)`, clipPath: way > 0 ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)", offset: 0.501, easing: "linear" },
        { transform: "none", clipPath: "inset(0)" },
      ], [0, 1, 2, 3]);
      running.forEach((one, i) => one.effect.updateTiming({ iterations: 3 + i }));
    },

    // Rubbed out, then typed again, each key landing.
    type() {
      const total = 1700;
      letters.forEach((letter, i) => {
        const gone = 0.05 + (3 - i) * 0.06, back = 0.42 + i * 0.13 + between(-0.025, 0.025);
        move(letter, [
          { opacity: 1, transform: "none", easing: "steps(1)" }, { opacity: 0, transform: "none", offset: gone, easing: "steps(1)" },
          { opacity: 1, transform: "translateY(.09em) scale(1.12)", offset: back, easing: OUT }, { opacity: 1, transform: "none", offset: back + 0.09 },
          { opacity: 1, transform: "none" },
        ], total);
      });
    },

    // Set in jelly.
    jelly() {
      const way = either(1, -1);
      all(35, 1100, () => from("50% 90%", [0, 34, -29, 23, -16, 9, 0].map((lean, k) => ({
        transform: `skewX(${lean * way}deg) scaleY(${k % 2 ? 0.84 : 1.1})`,
      })).map((frame, k) => (k % 6 ? frame : { transform: "none" }))));
    },

    // A tide runs under them.
    tide() {
      const way = either(1, -1), high = between(0.14, 0.26);
      letters.forEach((letter, i) => move(letter, Array.from({ length: 25 }, (_, k) => {
        const t = k / 24, swell = Math.sin(Math.PI * t), at = t * 6 * Math.PI - way * i * 1.1;
        return { transform: `translateY(${(Math.sin(at) * high * swell).toFixed(3)}em) rotate(${(Math.cos(at) * 9 * swell).toFixed(1)}deg)` };
      }), 2100, { easing: "linear" }));
    },

    // Each one vanishes and pops back, a little too big at first.
    pop() {
      all(130, 700, () => [
        { transform: "none", easing: IN }, { transform: `scale(0) rotate(${either(-1, 1) * between(20, 90)}deg)`, offset: 0.3 },
        { transform: "scale(0)", offset: 0.45, easing: OUT }, { transform: "scale(1.32)", offset: 0.7 }, { transform: "scale(.93)", offset: 0.86 }, { transform: "none" },
      ], shuffled([0, 1, 2, 3]));
    },

    // They march on the spot, left foot, right foot.
    march() {
      const way = either(1, -1);
      letters.forEach((letter, i) => move(letter, from("50% 100%", Array.from({ length: 13 }, (_, k) => {
        if (k % 12 === 0) return { transform: "none" };
        const side = (k + i) % 2 ? 1 : -1;
        return { transform: `translate(${(Math.sin((k / 12) * 2 * Math.PI) * 0.12 * way).toFixed(3)}em, ${k % 2 ? "-.1em" : "0"}) rotate(${side * 10}deg)` };
      })), 1700));
    },

    // Drawn together into a heap, then let go.
    huddle() {
      const middle = (o.offsetLeft + n.offsetLeft + n.offsetWidth) / 2;
      letters.forEach((letter) => {
        const pull = (middle - x(letter)) * 0.72, turn = between(-24, 24), rise = between(-0.16, 0.12);
        move(letter, [
          { transform: "none", easing: IN }, { transform: `translate(${pull}px, ${rise}em) rotate(${turn}deg) scale(.8)`, offset: 0.35 },
          { transform: `translate(${pull * 1.04}px, ${rise}em) rotate(${-turn / 2}deg) scale(.76)`, offset: 0.58, easing: OUT },
          { transform: `translate(${-pull * 0.13}px, 0) scale(1.06)`, offset: 0.8 }, { transform: "none" },
        ], 1300);
      });
    },

    // One end circles the rest, passing in front and then behind.
    orbit() {
      const moon = either(o, n), across = x(moon === o ? n : o) - x(moon);
      const lap = Array.from({ length: 25 }, (_, k) => {
        const angle = (k / 24) * 2 * Math.PI, near = Math.sin(angle);
        return {
          transform: `translate(${((across / 2) * (1 - Math.cos(angle))).toFixed(1)}px, ${(near * 0.5).toFixed(3)}em) scale(${(1 + near * 0.3).toFixed(3)})`,
          zIndex: near >= 0 ? 2 : -1, opacity: near < -0.3 ? 0.55 : 1,
        };
      });
      move(moon, lap, 1900);
    },

    // Spun on edge like coins.
    coin() {
      const way = either(1, -1);
      all(95, 1250, () => [
        { transform: "rotateY(0)", easing: "cubic-bezier(.15, .6, .2, 1)" }, { transform: `rotateY(${way * either(720, 1080)}deg)` },
      ]);
    },

    // Too warm: they run, then pull themselves together.
    melt() {
      all(70, 1700, () => {
        const sag = between(1.35, 1.8), lean = between(-7, 7);
        return from("50% 12%", [
          { transform: "none", filter: "blur(0)", borderRadius: 0 }, { transform: `scale(1.04, ${sag}) skewX(${lean}deg)`, filter: "blur(.6px)", offset: 0.5 },
          { transform: `scale(1.06, ${sag * 1.04}) skewX(${lean}deg)`, filter: "blur(.8px)", offset: 0.62, easing: OUT },
          { transform: "scale(1.03, .86)", filter: "blur(0)", offset: 0.82 }, { transform: "none", filter: "blur(0)" },
        ]);
      });
    },

    // The word splits into the page colours, like a bad print, and lines up again.
    echo() {
      const [first, second, third] = shuffled(["#7cc4ff", "#ffa157", "#ff9db0", "#6fe3b4", "#f3d568"]), angle = between(0, 2 * Math.PI);
      const at = (far, turn) => `${(Math.cos(angle + turn) * far).toFixed(3)}em ${(Math.sin(angle + turn) * far).toFixed(3)}em 0`;
      const shadows = (far, twist = 0) => ({ textShadow: `${at(far, twist)} ${first}, ${at(far, twist + 2.1)} ${second}, ${at(far, twist + 4.2)} ${third}` });
      all(40, 1500, () => [shadows(0), { ...shadows(0.13), offset: 0.3 }, { ...shadows(0.13, 2), offset: 0.65 }, shadows(0, 3)]);
    },
  };

  // The acts played lately, remembered between pages.
  let recent = [];
  try { recent = (JSON.parse(sessionStorage.getItem(KEY)) || []).filter((name) => name in acts); } catch { /* storage blocked */ }
  function pick() {
    const name = either(...Object.keys(acts).filter((one) => !recent.includes(one)));
    recent = [name, ...recent].slice(0, RECENT);
    try { sessionStorage.setItem(KEY, JSON.stringify(recent)); } catch { /* storage blocked */ }
    return name;
  }

  let on = false, wait = 0;
  function play(name = pick()) {
    clearTimeout(wait);
    running.forEach((one) => one.cancel());
    running = [];
    acts[name]();
    link.dataset.act = name;
    const mine = running;
    Promise.allSettled(mine.map((one) => one.finished)).then(() => {
      if (on && mine === running) wait = setTimeout(play, 450);
    });
  }
  // Pointing at it again starts a new act, even if the last is still going.
  const start = () => { on = true; if (!still.matches) play(); };
  const stop = () => { on = false; clearTimeout(wait); }; // the act under way finishes
  link.addEventListener("pointerenter", (event) => { if (event.pointerType !== "touch") start(); });
  link.addEventListener("pointerleave", stop);
  link.addEventListener("focus", () => { if (link.matches(":focus-visible")) start(); });
  link.addEventListener("blur", stop);
  link.acts = { names: Object.keys(acts), play, running: () => running };
})();
