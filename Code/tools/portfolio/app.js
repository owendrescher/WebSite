// Sets up the lattices (lattice.js), develops the pictures, and runs the temperature.
(() => {
  const { Lattice, heat, drawn, wake, all } = window.portfolio;
  const $ = (selector, from = document) => from.querySelector(selector);
  const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];
  const RED = "#e5301a", LILAC = "#d5c8f7";
  const cell = innerWidth < 700 ? 4 : 6;
  const hex = (colour) => "#" + colour.match(/\d+/g).slice(0, 3).map((n) => (+n).toString(16).padStart(2, "0")).join("");

  /* ---------- the name ---------- */
  const name = drawn((context, cols, rows) => {
    const lines = cols / rows < 1 ? ["OWEN", "DRES", "CHER"] : ["OWEN", "DRESCHER"];
    const edge = Math.max(2, Math.round(cols * .018)), gap = Math.max(2, Math.round(rows * .035));
    const tall = (rows - 2 * edge - gap * (lines.length - 1)) / lines.length;
    lines.forEach((line, n) => {
      // The width of type that needs the least squeezing.
      let best = null;
      // Narrow letters are drawn lighter, so the holes in them stay open.
      for (const [stretch, weight] of [["condensed", 700], ["normal", 780], ["expanded", 850], ["extra-expanded", 900]]) {
        const font = `${weight} 100px "Anybody", "Arial Black", sans-serif`;
        context.font = font;
        context.fontStretch = stretch;
        context.letterSpacing = "5px";
        const m = context.measureText(line), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        const x = (cols - 2 * edge) / w, y = tall / h, off = Math.abs(Math.log(x / y));
        if (!best || off < best.off) best = { off, stretch, font, x, y, left: m.actualBoundingBoxLeft, up: m.actualBoundingBoxAscent };
      }
      context.save();
      context.font = best.font;
      context.fontStretch = best.stretch;
      context.letterSpacing = "5px";
      context.translate(edge, edge + n * (tall + gap));
      context.scale(best.x, best.y);
      context.fillText(line, best.left, best.up);
      context.restore();
    });
  }, 2);

  /* ---------- the cello ---------- */
  const cello = drawn((context, cols, rows) => {
    const scale = Math.min(rows / 272, cols / 134);
    context.translate(cols / 2, rows / 2);
    context.rotate(.17);
    context.scale(scale, scale);
    context.translate(-50, -128);
    const side = (path, m) => {
      const x = (v) => 50 + m * (v - 50);
      path.bezierCurveTo(x(66), 88, x(83), 93, x(83), 111);
      path.bezierCurveTo(x(83), 121, x(79), 125, x(76), 128);
      path.bezierCurveTo(x(66), 133, x(66), 148, x(77), 154);
      path.bezierCurveTo(x(87), 160, x(94), 172, x(93), 189);
      path.bezierCurveTo(x(91), 214, x(68), 220, x(50), 220);
    };
    for (const m of [1, -1]) { const body = new Path2D(); body.moveTo(50, 92); side(body, m); body.closePath(); context.fill(body); }
    context.fillRect(48, 216, 4, 34);                 // endpin
    context.fillRect(45.5, 24, 9, 76);                // neck
    context.beginPath(); context.moveTo(44, 26); context.lineTo(56, 26); context.lineTo(54, 6); context.lineTo(46, 6); context.fill(); // pegbox
    context.beginPath(); context.arc(50, 6, 7.5, 0, 7); context.fill(); // scroll
    for (const [x, y] of [[36, 13], [56, 11], [36, 21], [56, 19]]) context.fillRect(x, y, 9, 2.6); // pegs
    context.globalCompositeOperation = "destination-out";
    context.lineCap = "round";
    context.beginPath(); context.arc(50, 6, 2.6, 0, 7); context.fill();
    context.lineWidth = 2.4;                          // either side of the fingerboard
    context.beginPath(); context.moveTo(43.6, 98); context.lineTo(42, 148); context.lineTo(58, 148); context.lineTo(56.4, 98); context.stroke();
    context.lineWidth = 1.8;                          // strings
    for (const x of [46.5, 53.5]) { context.beginPath(); context.moveTo(x, 150); context.lineTo(x, 186); context.stroke(); }
    context.fillRect(37, 163, 26, 4);               // bridge
    context.beginPath(); context.moveTo(44, 186); context.lineTo(56, 186); context.lineTo(53, 210); context.lineTo(47, 210); context.fill(); // tailpiece
    for (const m of [1, -1]) {                        // f-holes
      const x = (v) => 50 + m * (v - 50);
      context.lineWidth = 3.8;
      context.beginPath(); context.moveTo(x(66), 147); context.bezierCurveTo(x(60), 146, x(66), 160, x(68), 164); context.bezierCurveTo(x(71), 172, x(76), 180, x(69), 180); context.stroke();
    }
    context.globalCompositeOperation = "source-over"; // the bow
    const bow = (from, to, thick, mode) => {
      context.globalCompositeOperation = mode;
      context.lineWidth = thick;
      context.beginPath(); context.moveTo(-14, from); context.lineTo(118, to); context.stroke();
    };
    bow(178, 153, 10, "destination-out");
    bow(176, 151, 3.2, "source-over");
    bow(181, 156, 1.6, "source-over");
  }, 2.4);

  /* ---------- set up ---------- */
  const fonts = document.fonts ? Promise.race([
    Promise.all(['900 100px "Anybody"', '850 100px "Anybody"', '17px "Schibsted Grotesk"'].map((font) => document.fonts.load(font))),
    new Promise((done) => setTimeout(done, 2500)),
  ]) : Promise.resolve();
  fonts.catch(() => {}).then(() => {
    if ($("#name")) new Lattice($("#name"), { cell: innerWidth < 700 ? 3 : 7, up: RED, down: LILAC, field: name, warmth: 22, reach: 13, area: $(".hero") });
    if ($("#cello")) new Lattice($("#cello"), { cell: innerWidth < 700 ? 3 : 4, up: RED, down: LILAC, field: cello, warmth: 22, reach: 15, area: $(".hello") });
  });
  // Pictures develop out of the noise, then the lattice clears off and leaves them sharp.
  const solid = (cols, rows) => new Float32Array(cols * rows).fill(2.6);
  function develop(box, ground) {
    const canvas = $("canvas", box);
    const lattice = new Lattice(canvas, { cell: 5, up: null, down: hex(getComputedStyle(ground).backgroundColor), field: solid, threshold: .25, warmth: 0 });
    let timer;
    lattice.melt = function (extra) {
      clearTimeout(timer);
      canvas.classList.remove("set");
      all.add(this);
      Lattice.prototype.melt.call(this, extra);
      timer = setTimeout(() => { canvas.classList.add("set"); all.delete(this); }, heat.paused ? 0 : 1300);
    };
    return lattice;
  }
  for (const picture of $$(".pic")) {
    const image = $("img", picture);
    if (!image) continue;
    image.loading = "eager";
    const start = () => develop(picture, picture.closest("section"));
    image.complete ? start() : image.addEventListener("load", start, { once: true });
  }

  /* ---------- the atlas and the village: one slider, a stack of pictures ---------- */
  function stack(section, slider, pause, change) {
    if (!section) return;
    const pictures = $$(".stack img", section), box = $(".stack", section);
    let timer, touched = false, seen = false;
    const show = (n) => {
      slider.value = n;
      pictures.forEach((picture, i) => picture.classList.toggle("on", i === n));
      change(pictures[n], box);
    };
    // Steps through by itself until somebody takes the slider.
    const step = () => {
      clearTimeout(timer);
      if (touched || !seen || heat.paused || document.hidden) return;
      timer = setTimeout(() => { if (!box.matches(":hover")) show((+slider.value + 1) % pictures.length); step(); }, pause);
    };
    slider.addEventListener("input", () => { touched = true; clearTimeout(timer); show(+slider.value); });
    document.addEventListener("visibilitychange", step);
    new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) for (const picture of pictures) picture.loading = "eager";
      step();
    }, { rootMargin: "-15% 0px" }).observe(box);
  }
  stack($(".atlas"), $("#year"), 2600, (picture, box) => {
    $(".year").textContent = picture.dataset.year;
    $("#year-note").textContent = picture.dataset.note;
    box.href = "../../history-atlas/#y=" + picture.dataset.y;
  });
  stack($(".vale"), $("#hour"), 2200, (picture) => { $("#time").textContent = picture.dataset.time; });
  // Nobody wants a slider read aloud every two seconds.
  $("#year")?.addEventListener("input", () => $("#year-note").setAttribute("aria-live", "polite"));

  /* ---------- Bach ---------- */
  const notes = $$(".score svg g"), button = $("#play");
  if (button) {
    let audio, out, timers = [];
    const ready = () => {
      if (!audio) { audio = new AudioContext(); out = audio.createGain(); out.gain.value = .5; out.connect(audio.destination); }
      audio.resume();
    };
    // A bowed string, roughly: two sawtooths a hair apart, dulled by a filter.
    const sound = (note, at, long) => {
      const pitch = 440 * 2 ** ((note.dataset.m - 69) / 12), gain = audio.createGain(), dull = audio.createBiquadFilter();
      dull.type = "lowpass";
      dull.frequency.setValueAtTime(pitch * 7, at);
      dull.frequency.exponentialRampToValueAtTime(pitch * 3, at + long);
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(.32, at + .025);
      gain.gain.exponentialRampToValueAtTime(.001, at + long * 1.9);
      dull.connect(gain).connect(out);
      for (const off of [-4, 4]) {
        const string = audio.createOscillator();
        string.type = "sawtooth";
        string.frequency.value = pitch;
        string.detune.value = off;
        string.connect(dull);
        string.start(at);
        string.stop(at + long * 2);
      }
    };
    const stop = () => {
      timers.forEach(clearTimeout);
      timers = [];
      notes.forEach((note) => note.classList.remove("on"));
      button.textContent = "Play";
      if (out) { out.gain.setTargetAtTime(0, audio.currentTime, .03); out = audio.createGain(); out.gain.value = .5; out.connect(audio.destination); }
    };
    button.addEventListener("click", () => {
      if (timers.length) return stop();
      ready();
      button.textContent = "Stop";
      let at = .08;
      notes.forEach((note, n) => {
        const long = note.dataset.b * 60 / 76, light = at;
        sound(note, audio.currentTime + at, long);
        timers.push(setTimeout(() => { notes[n - 1]?.classList.remove("on"); note.classList.add("on"); }, light * 1000));
        at += long;
      });
      timers.push(setTimeout(stop, at * 1000 + 350));
    });
    for (const note of notes) note.addEventListener("click", () => {
      if (timers.length) stop();
      ready();
      sound(note, audio.currentTime + .01, .5);
      note.classList.add("on");
      setTimeout(() => note.classList.remove("on"), 420);
    });
  }

  /* ---------- course names ---------- */
  const named = $(".named");
  if (named) {
    const rest = named.textContent, say = (event) => { named.textContent = event.target.closest?.("a")?.dataset.name || rest; };
    const symbols = $(".symbols");
    for (const kind of ["pointerover", "focusin"]) symbols.addEventListener(kind, say);
    for (const kind of ["pointerleave", "focusout"]) symbols.addEventListener(kind, () => { named.textContent = rest; });
  }

  // Behind the contact details: no picture to lean on, held where order and disorder balance.
  for (const canvas of $$("canvas[data-critical]")) {
    const sea = new Lattice(canvas, { cell, up: RED, down: LILAC, field: (cols, rows) => new Float32Array(cols * rows), area: canvas.closest("li, section") });
    const sweep = sea.sweep;
    sea.sweep = function (T) { sweep.call(this, T + 1.05); };
    sea.settle = function () { this.scatter(); for (let i = 0; i < 90; i++) this.sweep(1.2); };
    if (sea.spins) { sea.settle(); sea.fresh = false; sea.draw(); }
  }

  /* ---------- temperature ---------- */
  const slider = $("#heat"), still = $("#still");
  if (slider) {
    slider.addEventListener("input", () => {
      heat.T = +slider.value;
      $("#reading").textContent = heat.T.toFixed(2);
      if (heat.paused) hold(false);
    });
    const hold = (on) => {
      heat.paused = on;
      still.setAttribute("aria-pressed", on);
      still.textContent = on ? "Let it move" : "Hold still";
      if (on) for (const one of all) { one.hot = 0; if (one.spins) { one.settle(); one.draw(); one.fresh = false; } }
      wake();
    };
    still.addEventListener("click", () => hold(!heat.paused));
    if (heat.paused) still.textContent = "Let it move";
  }
})();
