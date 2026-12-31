/* Timeline: an uneven scale that gives recent, better-recorded centuries more
   room, a silhouette of how many polities the map knows about, and playback. */

const Timeline = (() => {
  const track = document.getElementById("track");
  const canvas = document.getElementById("track-canvas");
  const ctx = canvas.getContext("2d");
  const head = document.getElementById("playhead");
  const tip = document.getElementById("track-tip");
  const FULL_RUN_SECONDS = 150;    // the whole of history at normal speed

  const scale = d3.scaleLinear()
    .domain([-3400, -1000, 1, 1000, 1500, 1800, 1900, Data.LAST_YEAR + 1])
    .range([0, 0.09, 0.22, 0.37, 0.5, 0.67, 0.81, 1])
    .clamp(true);
  const ticks = [-3000, -2000, -1000, -500, 1, 500, 1000, 1250, 1500, 1600, 1700, 1800, 1850, 1900, 1925, 1950, 1975, 2000];

  let W = 0, H = 0, onSeek = () => {}, density = null;
  const frac = (month) => scale(month / 12);

  function measure() {
    W = track.clientWidth;
    H = track.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  }

  function paint() {
    if (!W) return;
    if (!density) {
      density = d3.range(0, 1.0001, 1 / 260).map((f) => {
        const m = Math.min(Data.END, Math.floor(scale.invert(f)) * 12 + 11);
        return new Set(Data.activeAt(Data.spans, m).map((s) => s.p)).size;
      });
    }
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const base = H - rem * 1.4, top = d3.max(density);
    ctx.clearRect(0, 0, W, H);
    ctx.beginPath();
    ctx.moveTo(0, base);
    density.forEach((d, i) => ctx.lineTo((i / (density.length - 1)) * W, base - 3 - (d / top) * (base - 12)));
    ctx.lineTo(W, base);
    ctx.closePath();
    ctx.fillStyle = "rgba(47,125,140,0.2)";
    ctx.fill();
    ctx.fillStyle = "rgba(26,35,38,0.2)";
    ctx.fillRect(0, base, W, 1);

    // Landmark events
    ctx.fillStyle = "rgba(29,85,96,0.75)";
    for (const e of Data.events) {
      const x = frac(e.y * 12 + (e.m || 12) - 1) * W;
      ctx.fillRect(Math.round(x), base - 6, 1.5, 6);
    }

    ctx.font = `600 ${Math.round(rem * 0.82)}px Manrope, sans-serif`;
    ctx.fillStyle = "#4d5a5e";
    ctx.textBaseline = "bottom";
    let last = -60;
    for (const y of ticks) {
      const x = scale(y) * W;
      const label = y < 0 ? `${-y} BCE` : y === 1 ? "1 CE" : `${y}`;
      const w = ctx.measureText(label).width;
      const left = Math.max(0, Math.min(W - w, x - w / 2));
      if (left < last + rem) continue;
      ctx.textAlign = "left";
      ctx.fillText(label, left, H);
      last = left + w;
    }
  }

  function monthAt(clientX) {
    const r = track.getBoundingClientRect();
    const v = scale.invert((clientX - r.left) / r.width);
    let y = Math.min(Data.LAST_YEAR, Math.floor(v));
    if (y === 0) y = 1;
    return y * 12 + 11;
  }

  function nearEvent(clientX) {
    const r = track.getBoundingClientRect();
    const x = clientX - r.left;
    let best = null, d = 5;
    for (const e of Data.events) {
      const dx = Math.abs(frac(e.y * 12 + (e.m || 12) - 1) * r.width - x);
      if (dx < d) { d = dx; best = e; }
    }
    return best;
  }

  let dragging = false;
  track.addEventListener("pointerdown", (e) => {
    dragging = true;
    track.setPointerCapture(e.pointerId);
    stop();
    onSeek(monthAt(e.clientX), true);
  });
  track.addEventListener("pointermove", (e) => {
    const m = monthAt(e.clientX);
    const ev = !dragging && nearEvent(e.clientX);
    tip.hidden = false;
    tip.textContent = ev ? `${Data.yearLabel(ev.y)}: ${ev.t}` : Data.yearLabel(Math.floor(m / 12));
    const r = track.getBoundingClientRect();
    const half = tip.offsetWidth / 2;
    tip.style.left = `${Math.max(half, Math.min(r.width - half, e.clientX - r.left))}px`;
    if (dragging) onSeek(m, true);
  });
  const letGo = () => { if (dragging) { dragging = false; onSeek(current); } };
  track.addEventListener("pointerup", letGo);
  track.addEventListener("pointercancel", letGo);
  track.addEventListener("pointerleave", () => { tip.hidden = true; });

  // ---------- Playback ----------

  const playBtn = document.getElementById("play");
  const speedInput = document.getElementById("speed");
  let playing = null, current = Data.END;

  function play() {
    if (playing) return;
    let f = current >= Data.END - 12 ? 0 : frac(current);
    let last = performance.now();
    playBtn.classList.add("is-playing");
    playBtn.setAttribute("aria-label", "Pause");
    const tick = (now) => {
      if (!playing) return;
      // A slow frame should not make history jump
      f += (Math.min(100, now - last) / 1000 / FULL_RUN_SECONDS) * Number(speedInput.value);
      last = now;
      const v = scale.invert(Math.min(1, f));
      const y = Math.floor(v);
      // From 1886 borders are dated exactly, so playback moves by the month
      let m = v >= 1886 ? Math.floor(v * 12) : (y === 0 ? 1 : y) * 12 + 11;
      m = Math.min(Data.END, m);
      if (m !== current) onSeek(m, true);
      if (f >= 1) return stop();
      playing = requestAnimationFrame(tick);
    };
    playing = requestAnimationFrame(tick);
  }

  function stop() {
    if (!playing) return;
    cancelAnimationFrame(playing);
    playing = null;
    playBtn.classList.remove("is-playing");
    playBtn.setAttribute("aria-label", "Play");
    onSeek(current);
  }

  playBtn.addEventListener("click", () => (playing ? stop() : play()));
  new ResizeObserver(measure).observe(track);
  document.fonts?.ready.then(paint);

  return {
    set(month) {
      current = month;
      head.style.left = `${frac(month) * 100}%`;
      const y = Math.floor(month / 12);
      track.setAttribute("aria-valuenow", y);
      track.setAttribute("aria-valuetext", Data.yearLabel(y));
    },
    onSeek: (fn) => { onSeek = fn; },
    toggle: () => (playing ? stop() : play()),
    stop,
    get playing() { return Boolean(playing); }
  };
})();
