// The material this portfolio is made of: a 2D Ising model, run with the Metropolis rule.
// Every square is a small magnet, up or down. It copies its neighbours, leans toward a picture
// (the "field": letters, a cello), and is knocked about by heat.
// Cold squares settle into the picture. Hot ones forget it. The pointer is warm.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = new Set();
  const heat = { T: 1.2, paused: still };

  class Lattice {
    // options: cell (px), up/down ("#rrggbb" or null for clear), field(cols, rows) -> Float32Array
    constructor(canvas, options) {
      Object.assign(this, { canvas, rate: 1, warmth: 5.5, reach: 11 }, options);
      this.context = canvas.getContext("2d");
      this.up = Lattice.ink(this.up);
      this.down = Lattice.ink(this.down);
      this.pointer = null;
      this.seen = false;
      this.fresh = true;
      new ResizeObserver(() => this.size()).observe(canvas.parentElement);
      new IntersectionObserver(([entry]) => {
        this.seen = entry.isIntersecting;
        if (this.seen && this.fresh) this.melt();
        wake();
      }, { threshold: this.threshold ?? 0 }).observe(canvas.parentElement);
      const area = this.area ?? canvas.parentElement;
      area.addEventListener("pointermove", (event) => {
        const box = canvas.getBoundingClientRect();
        this.pointer = [(event.clientX - box.left) / this.cell, (event.clientY - box.top) / this.cell];
      }, { passive: true });
      for (const kind of ["pointerleave", "pointercancel"]) area.addEventListener(kind, () => { this.pointer = null; });
      all.add(this);
      this.size();
    }

    static ink(colour) { // little-endian RGBA
      if (!colour) return 0;
      const n = parseInt(colour.slice(1), 16);
      return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }

    size() {
      const box = this.canvas.parentElement;
      const cols = Math.ceil(box.clientWidth / this.cell), rows = Math.ceil(box.clientHeight / this.cell);
      if (!cols || !rows || (cols === this.cols && rows === this.rows)) return;
      Object.assign(this, { cols, rows });
      this.canvas.width = cols;
      this.canvas.height = rows;
      this.canvas.style.width = `${cols * this.cell}px`;
      this.canvas.style.height = `${rows * this.cell}px`;
      this.image = this.context.createImageData(cols, rows);
      this.pixels = new Uint32Array(this.image.data.buffer);
      this.spins = new Int8Array(cols * rows);
      this.bias = this.field(cols, rows);
      if (this.fresh) this.scatter(); else this.settle();
      this.draw();
    }
    reshape() { this.bias = this.field(this.cols, this.rows); }
    scatter() { for (let i = 0; i < this.spins.length; i++) this.spins[i] = Math.random() < .5 ? 1 : -1; }
    settle() { // straight to the cold state, with a little life at the edges
      for (let i = 0; i < this.spins.length; i++) this.spins[i] = this.bias[i] > 0 ? 1 : -1;
      for (let i = 0; i < 6; i++) this.sweep(heat.T);
    }
    // Start hot and cool down into the picture.
    melt(extra = 7) {
      this.fresh = false;
      if (heat.paused) { this.settle(); this.draw(); return; }
      this.hot = extra;
      this.since = performance.now();
    }

    sweep(T) {
      const { cols, rows, spins, bias, pointer } = this, count = cols * rows;
      const R = this.reach * this.reach;
      for (let n = count * this.rate; n > 0; n--) {
        const i = (Math.random() * count) | 0, x = i % cols, y = (i / cols) | 0, s = spins[i];
        const around = (x ? spins[i - 1] : 0) + (x < cols - 1 ? spins[i + 1] : 0) + (y ? spins[i - cols] : 0) + (y < rows - 1 ? spins[i + cols] : 0);
        const cost = 2 * s * (around + bias[i]);
        if (cost <= 0) { spins[i] = -s; continue; }
        let t = T;
        if (pointer) {
          const dx = x - pointer[0], dy = y - pointer[1], d = (dx * dx + dy * dy) / R;
          if (d < 4) t += this.warmth * Math.exp(-d * 1.6);
        }
        if (Math.random() < Math.exp(-cost / t)) spins[i] = -s;
      }
    }
    draw() {
      const { pixels, spins, up, down } = this;
      for (let i = 0; i < spins.length; i++) pixels[i] = spins[i] > 0 ? up : down;
      this.context.putImageData(this.image, 0, 0);
    }
    step(now) {
      let T = heat.T;
      if (this.hot) {
        const left = this.hot * Math.exp(-(now - this.since) / 520);
        if (left < .03) this.hot = 0;
        T += left;
      }
      this.sweep(T);
      this.draw();
    }
  }

  // Thirty steps a second is plenty, and only for what is on screen.
  let running = 0, last = 0;
  function frame(now) {
    running = 0;
    if (heat.paused || document.hidden) return;
    if (now - last > 30) {
      last = now;
      for (const one of all) if (one.seen && one.spins) one.step(now);
    }
    wake();
  }
  function wake() {
    if (!running && !heat.paused && [...all].some((one) => one.seen)) running = requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", wake);

  /* ---------- fields ---------- */
  // Draw anything on a canvas; what is painted pulls up, the rest pulls down.
  const drawn = (paint, strength = 1.15) => (cols, rows) => {
    const canvas = document.createElement("canvas");
    canvas.width = cols;
    canvas.height = rows;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    paint(context, cols, rows);
    const data = context.getImageData(0, 0, cols, rows).data;
    return Float32Array.from({ length: cols * rows }, (_, i) => (data[i * 4 + 3] / 127.5 - 1) * strength);
  };
  window.portfolio = { Lattice, heat, drawn, wake, all };
})();
