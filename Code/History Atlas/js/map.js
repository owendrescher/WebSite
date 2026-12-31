/* Map renderer.

   Same projection, colours and feel as World Information Map, drawn on canvas.
   Every shape is projected once into a reusable path. While the camera moves,
   the finished picture is stretched rather than drawn again, and a sharp one
   takes over when it settles. Spinning the globe has to project again, so it
   uses a lighter copy of each shape until it stops. */

const AtlasMap = (() => {
  const wrap = document.getElementById("map-wrap");
  const canvas = document.getElementById("world-map");
  const screenCtx = canvas.getContext("2d");
  // A shot is a finished picture of the map, without names or highlights, taken
  // from one camera position. `scene` is the one on screen, `ahead` shows where
  // a flight will end, and `far` is the whole world, seen at the edges while panning.
  const layer = () => { const c = document.createElement("canvas"); return { c, g: c.getContext("2d"), key: "" }; };
  const shot = () => ({ ...layer(), T: null, v: -1, sea: layer(), veil: layer() });
  let scene = shot(), ahead = shot();
  const far = shot();
  let ctx = screenCtx, version = 0, V = d3.zoomIdentity;
  const hitCtx = document.createElement("canvas").getContext("2d");
  const buffer = document.createElement("canvas");

  const MAX_ZOOM = 48;
  const ROTATE_MAX_ZOOM = 2.6;
  const C = {
    ocean: "#dce8ea", edge: "#b9ccd0", land: "#ece7da", graticule: "rgba(255,255,255,0.55)",
    border: "rgba(255,255,255,0.95)", coast: "rgba(70,98,106,0.42)", ink: "#1a2326", river: "rgba(150,186,196,0.6)"
  };

  let W = 0, H = 0, dpr = 1;
  // What the panels leave free: everything is centred and fitted inside this
  let free = { l: 0, t: 0, r: 0, b: 0, w: 0, h: 0, x: 0, y: 0 };
  const lying = { r: ["panel", "story"], b: ["timeline"] };
  function measureFree() {
    const o = wrap.getBoundingClientRect(), over = matchMedia("(min-width: 901px)").matches;
    const box = (id) => { const e = document.getElementById(id); if (!over || !e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(); return r.left < o.right && r.right > o.left && r.top < o.bottom && r.bottom > o.top ? r : null; };
    const r = Math.max(0, ...lying.r.map((id) => (box(id) ? o.right - box(id).left : 0))), b = Math.max(0, ...lying.b.map((id) => (box(id) ? o.bottom - box(id).top : 0)));
    const t = over ? 46 : 0;
    return { l: 0, t, r, b, w: W - r, h: H - t - b, x: (W - r) / 2, y: t + (H - t - b) / 2 };
  }
  let rotation = -11;
  let transform = d3.zoomIdentity;
  let projection, motionProjection;
  let month = null, frame = null, family = null;
  let hovered = null, selected = null, highlight = null;
  let showPeoples = true, people = null;
  let place = null;           // a piece of ground to look at on its own, see regions.js
  let showUS = true, showLabels = true, showControl = true, markers = [];
  let motion = false, fade = null, queued = false;
  const listeners = { pick: () => {}, hover: () => {} };

  let caches, shapes = 0, warming = null;
  const resetCaches = () => { caches = { fill: new Map(), border: new Map(), fringe: new Map(), base: {} }; shapes++; version++; far.T = null; warming = null; };
  resetCaches();

  // ---------- Projected paths ----------

  // Seen from afar, most points of an outline fall on the same pixel. Paths are
  // made in two versions: "lo" leaves those points out, "hi" keeps everything.
  const CLOSE = 2.5, COARSE = 0.42;
  const isClose = () => V.k >= CLOSE;

  // Remembers the extent of what it draws, so shapes out of view can be skipped
  class Sink {
    constructor(gap) { this.p = new Path2D(); this.p.box = this.b = [1e9, 1e9, -1e9, -1e9]; this.gap = gap * gap; this.skip = null; }
    see(x, y) { const b = this.b; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; }
    // A line always keeps its last point, or borders would stop short
    end() { if (this.skip) { this.p.lineTo(...this.skip); this.skip = null; } }
    moveTo(x, y) { this.end(); this.see(x, y); this.p.moveTo(this.x = x, this.y = y); }
    lineTo(x, y) {
      this.see(x, y);
      if (this.gap && (x - this.x) ** 2 + (y - this.y) ** 2 < this.gap) { this.skip = [x, y]; return; }
      this.skip = null;
      this.p.lineTo(this.x = x, this.y = y);
    }
    arc(x, y, r, a, b) { this.see(x, y); this.p.arc(x, y, r, a, b); }
    closePath() { this.skip = null; this.p.closePath(); }
  }
  function toPath(geo, proj = projection, gap = 0) {
    const sink = new Sink(gap);
    d3.geoPath(proj, sink)(geo);
    sink.end();
    return sink.p;
  }
  // Is any of it in the part of the picture being painted?
  let pane = null;
  const inShot = (p, pad = 0) => {
    const b = p.box, k = V.k, [x0, y0, x1, y1] = pane || [0, 0, W, H];
    return b[2] * k + V.x > x0 - pad && b[0] * k + V.x < x1 + pad && b[3] * k + V.y > y0 - pad && b[1] * k + V.y < y1 + pad;
  };

  function cached(map, s, close, make) {
    const key = `${s.t.era}${s.s}${close ? "+" : ""}`;
    let p = map.get(key);
    if (!p) {
      if (map.size > 5000) map.clear();
      map.set(key, (p = make(close ? 0 : COARSE)));
    }
    return p;
  }

  const fillPath = (s, close = isClose()) => cached(caches.fill, s, close, (gap) => toPath(s.t.geometry(s.s), projection, gap));
  const borderPath = (s) => cached(caches.border, s, isClose(), (gap) => toPath(s.t.line(s.s, false), projection, gap));
  const fringePath = (s) => cached(caches.fringe, s, isClose(), (gap) => toPath(s.t.line(s.s, true), projection, gap));
  const seen = (s, pad) => inShot(fillPath(s, false), pad);

  function basePaths(proj, light) {
    const gap = isClose() ? 0 : light ? 0.7 : COARSE;
    return {
      sphere: toPath({ type: "Sphere" }, proj),
      graticule: toPath(d3.geoGraticule10(), proj),
      land: toPath(Data.topo.land.geometry(0, light), proj, gap),
      lakes: toPath(Data.topo.lakes.geometry(0, light), proj, gap),
      rivers: light ? null : toPath({ type: "MultiLineString", coordinates: Data.rivers }, proj, gap)
    };
  }

  // ---------- Drawing ----------

  let hatchCache = new Map();
  function hatch(color, k) {
    let tile = hatchCache.get(color);
    if (!tile) {
      tile = document.createElement("canvas");
      tile.width = tile.height = 16;
      const t = tile.getContext("2d");
      t.strokeStyle = color;
      t.lineWidth = 4.2;
      for (const o of [-16, 0, 16]) { t.beginPath(); t.moveTo(o - 2, 18); t.lineTo(o + 18, -2); t.stroke(); }
      hatchCache.set(color, tile);
    }
    const p = ctx.createPattern(tile, "repeat");
    p.setTransform(new DOMMatrix().scale(0.5 / k));
    return p;
  }

  const darker = (hex, t = 0.45) => Data.mix(hex, "#1a2326", t);

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; draw(); });
  }

  const samePlace = (a, b) => a && b && a.k === b.k && a.x === b.x && a.y === b.y;
  const fitLayer = (l) => { if (l.c.width !== canvas.width || l.c.height !== canvas.height) { l.c.width = canvas.width; l.c.height = canvas.height; l.key = ""; } };
  const camera = (g) => g.setTransform(dpr * V.k, 0, 0, dpr * V.k, dpr * V.x, dpr * V.y);

  /* Looking at one place: everything else steps back behind a veil. */
  function paintVeil(l) {
    fitLayer(l);
    const key = `${V}|${shapes}|${place.id}`;
    if (l.key !== key) {
      l.key = key;
      const v = l.g, g = Regions.ground(place);
      v.setTransform(1, 0, 0, 1, 0, 0);
      v.globalCompositeOperation = "copy";
      v.fillStyle = "rgba(232,238,237,0.8)";
      v.fillRect(0, 0, l.c.width, l.c.height);
      v.globalCompositeOperation = "destination-out";
      camera(v);
      v.lineJoin = "round";
      v.lineWidth = (projection.scale() * Math.PI / 180) * 0.28;
      for (const s of g.whole) { v.fill(fillPath(s)); v.stroke(fringePath(s)); }
      if (g.polys.length) {
        caches.part ||= new Map();
        if (!caches.part.has(place)) caches.part.set(place, toPath({ type: "MultiPolygon", coordinates: g.polys }));
        v.fill(caches.part.get(place));
      }
    }
    ctx.drawImage(l.c, 0, 0);
  }

  /* Sea, lakes and coast are laid over the countries. That hides the rough edges
     of the historical outlines, and while time passes it need not be redrawn. */
  function paintSea(l, base) {
    const g = l.g, k = V.k;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, l.c.width, l.c.height);
    camera(g);
    g.lineJoin = "round";
    g.fillStyle = C.ocean;
    g.fill(base.sphere);
    g.strokeStyle = C.graticule;
    g.lineWidth = 0.7 / k;
    g.stroke(base.graticule);
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = "#000";
    g.fill(base.land);
    g.globalCompositeOperation = "source-over";
    if (base.rivers && k > 1.8) {
      g.strokeStyle = C.river;
      g.lineWidth = Math.min(1.1, 0.35 * Math.sqrt(k)) / k;
      g.stroke(base.rivers);
    }
    g.fillStyle = C.ocean;
    g.fill(base.lakes);
    g.strokeStyle = C.coast;
    g.lineWidth = 0.5 / k;
    g.stroke(base.lakes);
    g.lineWidth = 0.6 / k;
    g.stroke(base.land);
    g.strokeStyle = C.edge;
    g.lineWidth = 1 / k;
    g.stroke(base.sphere);
  }

  const fullBase = () => (caches.base[isClose()] ||= basePaths(projection, false));

  /* Everything in the picture, with how it looks and where it is. From one year
     to the next most of it stays the same, so only the patches that differ are
     painted again. */
  const softness = () => { const y = Math.floor(month / 12); return y < 1000 ? 1 : y < 1650 ? 0.6 : 0; };
  function inventory() {
    const k = V.k, deg = projection.scale() * Math.PI / 180, all = new Map([["soft", [String(softness())]]]);
    const add = (kind, s, looks, pad) => {
      const b = fillPath(s, false).box;
      all.set(`${kind}${s.t.era}${s.s}`, [looks, b[0] * k + V.x - pad, b[1] * k + V.y - pad, b[2] * k + V.x + pad, b[3] * k + V.y + pad]);
    };
    for (const s of frame.spans) add("s", s, Data.colorOf(s, frame) + s.status, deg * k * (s.t.era === "old" ? 0.4 : 0.15) + 4);
    if (showControl) for (const o of frame.overlays) add("o", o, ((o.owner && frame.rulers.get(o.owner)?.p) || o.p).color, 3);
    for (const r of usActive()) add("u", r, r.type, 3);
    if (showPeoples) {
      for (const l of Peoples.landAt(month)) add("l", l, l.p.color, 3);
      if (k > 2) for (const r of Peoples.resAt(month)) add("r", r, "", 3);
      for (const l of Peoples.areasAt(month)) add("h", l, l.color, 4);
    }
    return all;
  }

  // The patches where two inventories differ, or null when nearly all of it does
  function patches(was, now) {
    const out = [];
    const add = (b) => {
      if (b.length < 5) return false;
      let r = [Math.max(0, b[1]), Math.max(0, b[2]), Math.min(W, b[3]), Math.min(H, b[4])];
      if (r[0] >= r[2] || r[1] >= r[3]) return true;
      for (let i = 0; i < out.length; i++) {
        const o = out[i];
        if (o[0] < r[2] && o[2] > r[0] && o[1] < r[3] && o[3] > r[1]) { r = [Math.min(o[0], r[0]), Math.min(o[1], r[1]), Math.max(o[2], r[2]), Math.max(o[3], r[3])]; out.splice(i, 1); i = -1; }
      }
      out.push(r);
      return true;
    };
    for (const [id, b] of now) { const a = was.get(id); if ((!a || a[0] !== b[0]) && !add(b)) return null; }
    for (const [id, a] of was) if (!now.has(id) && !add(a)) return null;
    return out.length > 12 || d3.sum(out, (r) => (r[2] - r[0]) * (r[3] - r[1])) > W * H * 0.7 ? null : out;
  }

  // Take a picture of the map from camera position T
  let takenAt = 0;
  function render(s, T) {
    const before = ctx;
    V = T;
    if (s.c.width !== canvas.width || s.c.height !== canvas.height) s.T = null;
    fitLayer(s);
    const all = inventory(), same = samePlace(s.T, T) && s.shapes === shapes && s.place === place;
    const todo = (same && patches(s.all, all)) || [null];
    for (const r of todo) {
      // Whole pixels, so that a patch leaves no seam
      pane = r && [Math.floor(r[0] * dpr) / dpr, Math.floor(r[1] * dpr) / dpr, Math.ceil(r[2] * dpr) / dpr, Math.ceil(r[3] * dpr) / dpr];
      ctx = s.g;
      ctx.save();
      if (pane) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.beginPath();
        ctx.rect(...[pane[0], pane[1], pane[2] - pane[0], pane[3] - pane[1]].map((v) => Math.round(v * dpr)));
        ctx.clip();
      }
      paintWorld(s, fullBase(), fillPath, borderPath, fringePath, false);
      if (place) { ctx.setTransform(1, 0, 0, 1, 0, 0); paintVeil(s.veil); }
      ctx.restore();
    }
    pane = null;
    ctx = before;
    Object.assign(s, { T, v: version, all, shapes, place });
    takenAt = performance.now();
  }

  function stretch(s, alpha = 1) {
    if (!s.T || alpha <= 0) return;
    const r = transform.k / s.T.k;
    ctx.setTransform(r, 0, 0, r, dpr * (transform.x - r * s.T.x), dpr * (transform.y - r * s.T.y));
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(s.c, 0, 0);
    ctx.globalAlpha = 1;
  }

  // Does the stretched picture leave part of the frame empty?
  const exposed = () => {
    const T = scene.T, r = transform.k / T.k, x = transform.x - r * T.x, y = transform.y - r * T.y;
    return x > 0.5 || y > 0.5 || x + r * W < W - 0.5 || y + r * H < H - 0.5;
  };

  let moving = false, moveTimer = null;
  function keepMoving() {
    moving = true;
    clearTimeout(moveTimer);
    moveTimer = setTimeout(() => {
      if (dragging?.mode === "pan") return keepMoving();
      moving = false;
      soften(140);
      draw();
      refreshHover();
    }, 130);
  }
  const stopMoving = () => { moving = false; clearTimeout(moveTimer); };

  // Blend from what is on screen now into the next picture
  function soften(ms) {
    if (!W || motion) return;
    const b = buffer.getContext("2d");
    b.globalCompositeOperation = "copy";
    b.drawImage(canvas, 0, 0);
    fade = { start: performance.now(), ms };
  }

  /* While nothing happens, get ready for what may come next: the detailed shapes
     for flying in, the light ones for spinning, the whole world for zooming out. */
  let idleTimer = null, idleRun = 0, preparedFor = "";
  const busy = () => moving || motion || flight || warming || dragging || fade || Timeline.playing;
  function readyNext() {
    clearTimeout(idleTimer);
    const run = ++idleRun;
    idleTimer = setTimeout(() => {
      if (busy()) return readyNext();
      const home = homeView(), rows = [...frame.spans, ...usActive(), ...(showPeoples ? Peoples.landAt(month) : [])];
      const line = (map, s, coast) => cached(map, s, true, () => toPath(s.t.line(s.s, coast)));
      const base = caches.base[true] || {}, made = Boolean(caches.base[true]);
      const jobs = [
        ...(made ? [] : [
          () => { base.sphere = toPath({ type: "Sphere" }); base.graticule = toPath(d3.geoGraticule10()); },
          () => { base.land = toPath(Data.topo.land.geometry(0)); },
          () => { base.lakes = toPath(Data.topo.lakes.geometry(0)); },
          () => { base.rivers = toPath({ type: "MultiLineString", coordinates: Data.rivers }); caches.base[true] = base; }]),
        ...rows.map((s) => () => fillPath(s, true)),
        ...frame.spans.map((s) => () => { line(caches.border, s, false); line(caches.fringe, s, true); s.t.geometry(s.s, true); }),
        () => { if (transform.k > home.k * 1.05 && !(far.T && far.v === version)) render(far, home); }];
      const own = caches;
      let i = 0;
      const slice = (left) => {
        if (run !== idleRun || own !== caches) return;
        if (busy()) return readyNext();
        const t = performance.now(), room = Math.min(10, Math.max(4, left.timeRemaining() - 3));
        while (i < jobs.length && performance.now() - t < room) jobs[i++]();
        if (i < jobs.length) whenIdle(slice);
      };
      whenIdle(slice);
    }, 350);
  }
  const whenIdle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 500 }) : setTimeout(() => fn({ timeRemaining: () => 8 }), 30));

  function draw() {
    if (!frame || !W || motion || warming) return;
    const glide = flight && !flight.spin;
    if (glide && (ahead.v !== version || !samePlace(ahead.T, flight.target))) render(ahead, flight.target);
    if (scene.v !== version || !scene.T) render(scene, transform);
    else if (!samePlace(scene.T, transform)) {
      const r = transform.k / scene.T.k;
      if (!glide && (!moving || r > 2.4 || r < 0.5 || (exposed() && performance.now() - takenAt > 120))) render(scene, transform);
    }
    ctx = screenCtx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (samePlace(scene.T, transform)) ctx.drawImage(scene.c, 0, 0);
    else {
      const t = glide ? d3.easeCubicInOut(Math.min(1, (performance.now() - flight.start) / flight.ms)) : 0;
      if (exposed()) stretch(far);
      if (!glide) stretch(scene);
      else if (flight.target.k >= scene.T.k) { stretch(scene); stretch(ahead, (t - 0.2) * 2); }
      else { stretch(ahead); stretch(scene, 1 - (t - 0.3) * 2); }
    }
    if (fade) {
      const t = (performance.now() - fade.start) / fade.ms;
      if (t < 1) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1 - d3.easeQuadOut(t);
        ctx.drawImage(buffer, 0, 0);
        ctx.globalAlpha = 1;
        schedule();
      } else fade = null;
    }
    paintOverlays(glide);
    const next = `${version}|${transform.k > homeView().k * 1.05}`;
    if (!glide && !moving && preparedFor !== next) { preparedFor = next; readyNext(); }
  }

  function paintWorld(shot, base, fill, border, fringe, light) {
    const k = V.k;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    // Bare land and the homelands on it
    ctx.fillStyle = C.land;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    camera(ctx);
    if (showPeoples) paintHomelands(fill, light);
    ctx.lineJoin = "round";

    // Land the United States claimed, under whatever the map shows on top
    if (showUS && !light) {
      ctx.fillStyle = "rgba(164,198,220,0.32)";
      for (const r of usActive()) if (seen(r)) ctx.fill(fillPath(r));
    }

    // The border datasets draw coasts more roughly than the base map. Each
    // polity is first stretched to the real shoreline, then filled properly.
    const deg = projection.scale() * Math.PI / 180;
    const spans = frame.spans.filter((s) => light || seen(s, deg * k));
    if (!light) for (const s of spans) {
      ctx.strokeStyle = Data.colorOf(s, frame);
      ctx.lineWidth = deg * (s.t.era === "old" ? 0.75 : 0.28);
      ctx.stroke(fringe(s));
    }
    for (const s of spans) {
      const path = fill(s), color = Data.colorOf(s, frame);
      ctx.fillStyle = color;
      ctx.fill(path);
      if (s.status === "o" && !light) {
        ctx.fillStyle = hatch(darker(color, 0.18), k);
        ctx.fill(path);
      }
    }
    if (showControl && !light) {
      for (const o of frame.overlays) {
        if (!seen(o)) continue;
        const ruler = o.owner && frame.rulers.get(o.owner)?.p;
        ctx.fillStyle = hatch(darker((ruler || o.p).color, 0.34), k);
        ctx.fill(fillPath(o));
        ctx.setLineDash([4 / k, 3 / k]);
        ctx.strokeStyle = darker((ruler || o.p).color, 0.5);
        ctx.lineWidth = 0.9 / k;
        ctx.stroke(fillPath(o));
        ctx.setLineDash([]);
      }
    }

    // Before modern surveying borders were zones rather than lines, so they
    // are drawn softer the further back you go.
    const soft = softness();
    if (soft && !light) {
      ctx.strokeStyle = `rgba(255,255,255,${0.3 * soft})`;
      ctx.lineWidth = (2.6 + 1.6 * soft) / k;
      for (const s of spans) ctx.stroke(border(s));
    }
    ctx.strokeStyle = soft ? `rgba(255,255,255,${0.95 - 0.25 * soft})` : C.border;
    ctx.lineWidth = 0.9 / k;
    for (const s of spans) ctx.stroke(border(s));
    if (!light) {
      ctx.strokeStyle = `rgba(60,80,88,${soft ? 0.2 : 0.3})`;
      ctx.lineWidth = 0.35 / k;
      for (const s of spans) ctx.stroke(border(s));
    }
    if (showUS && !light) paintUS(k);
    if (showPeoples && !light) paintNativeLand(k);

    // Cut away what lies outside the globe, then lay the sea on top
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = "#000";
    ctx.fill(base.sphere);
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();
    const key = `${V}|${shapes}`;
    fitLayer(shot.sea);
    if (light || shot.sea.key !== key) { paintSea(shot.sea, base); shot.sea.key = light ? "" : key; }
    ctx.drawImage(shot.sea.c, 0, 0);
  }

  // Where no state ruled, the land takes the colour of the languages spoken on
  // it. One calm tone for each family, with a pale seam between neighbours.
  const pale = new Map();
  const paler = (c) => { if (!pale.has(c)) pale.set(c, Data.mix(c, C.land, 0.42)); return pale.get(c); };
  function paintHomelands(fill, light) {
    const k = V.k, list = Peoples.areasAt(month).filter((a) => light || seen(a, 4));
    for (const a of list) { ctx.fillStyle = paler(a.color); ctx.fill(fill(a)); }
    if (light) return;
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(250,246,236,0.9)";
    ctx.lineWidth = (k < 1.7 ? 0.9 : 1.6) / k;
    for (const a of list) ctx.stroke(fill(a));
  }

  // Land Native nations held until a treaty or order took it, and reservations
  function paintNativeLand(k) {
    for (const l of Peoples.landAt(month)) {
      if (!seen(l)) continue;
      const path = fillPath(l);
      ctx.fillStyle = paler(l.p.color);
      ctx.fill(path);
      ctx.strokeStyle = `rgba(255,250,238,${k < 4 ? 0.4 : 0.8})`;
      ctx.lineWidth = (k < 4 ? 0.5 : 0.8) / k;
      ctx.stroke(path);
    }
    if (k > 2) for (const r of Peoples.resAt(month)) {
      if (!seen(r)) continue;
      const path = fillPath(r);
      ctx.fillStyle = r.p?.color || "#b9785c";
      ctx.fill(path);
      ctx.strokeStyle = "rgba(90,58,34,0.75)";
      ctx.lineWidth = 0.7 / k;
      ctx.stroke(path);
    }
  }

  const usActive = () => (showUS ? Data.activeAt(Data.usRows, month) : []);

  function paintUS(k) {
    const rows = usActive();
    if (!rows.length) return;
    // From far away fifty states are only clutter
    ctx.globalAlpha = k < 2 ? 0.4 : k < 3 ? 0.7 : 1;
    ctx.lineWidth = Math.min(0.9, 0.5 + 0.1 * k) / k;
    for (const r of rows) {
      if (!seen(r)) continue;
      const state = r.type === "State" || r.type === "District of Columbia";
      ctx.setLineDash(state ? [] : [3 / k, 2.4 / k]);
      ctx.strokeStyle = state ? "rgba(52,84,102,0.42)" : "rgba(52,84,102,0.7)";
      ctx.stroke(fillPath(r));
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  function paintOverlays(glide) {
    V = glide ? flight.target : transform;
    const k = transform.k;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.translate(transform.x, transform.y);
    ctx.scale(k, k);
    ctx.lineJoin = "round";
    if (highlight) {
      for (const id of highlight.areas) {
        const s = { t: Data.topo.new, s: Data.areas[id] };
        if (s.s == null) continue;
        ctx.fillStyle = highlight.strong ? "rgba(190,84,58,0.30)" : "rgba(190,84,58,0.12)";
        ctx.fill(fillPath(s));
        ctx.setLineDash([5 / k, 3 / k]);
        ctx.strokeStyle = "#a8452c";
        ctx.lineWidth = 1.5 / k;
        ctx.stroke(fillPath(s));
        ctx.setLineDash([]);
      }
    }
    if (selected) {
      const e = frame.byPolity.get(selected);
      if (e) for (const s of e.spans) {
        ctx.strokeStyle = "rgba(255,255,255,0.75)";
        ctx.lineWidth = 4 / k;
        ctx.stroke(fillPath(s));
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1.5 / k;
        ctx.stroke(fillPath(s));
      }
    }
    const spoken = family && showPeoples && Peoples.areaOf(family, month);
    if (spoken) {
      ctx.fillStyle = `${family.color}66`;
      ctx.fill(fillPath(spoken));
      ctx.strokeStyle = "#5a3318";
      ctx.lineWidth = 1.8 / k;
      ctx.stroke(fillPath(spoken));
    }
    if (people) {
      const on = [...people.land, ...(people.shared || []), ...people.res].filter((x) => x.a <= month && month <= x.b);
      for (const x of on) {
        ctx.strokeStyle = "#5a3318";
        ctx.lineWidth = 2 / k;
        ctx.stroke(fillPath(x));
      }
      const s = people.seg.find((x) => x.a <= month && month <= x.b), at = s && !on.length && projection(s.at);
      if (at) {
        ctx.beginPath();
        ctx.arc(at[0], at[1], (people.r * projection.scale()) / 6371, 0, 7);
        ctx.setLineDash([5 / k, 4 / k]);
        ctx.strokeStyle = "#5a3318";
        ctx.lineWidth = 1.8 / k;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    if (hovered && hovered.spans && !hovered.people) {
      for (const s of hovered.spans) {
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fill(fillPath(s));
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1.2 / k;
        ctx.stroke(fillPath(s));
      }
    }
    ctx.restore();
    // Names are placed when the camera rests. While it moves they travel along.
    const key = `${version}|${transform}|${selected?.id}|${people?.name}|${family?.i}|${fontsReady}`;
    if (!moving && !glide && laidOut.key !== key) {
      const still = laidOut.T && samePlace(laidOut.T, transform) && laidOut.room === `${free.x},${free.y},${free.w}` && laidOut.place === place;
      const before = still ? texts : [];
      kept = still ? new Map(texts.map((t) => [t.id, t])) : new Map();
      if (!still) leaving = [];
      laidOut = { key, T: transform, room: `${free.x},${free.y},${free.w}`, place };
      texts = [];
      rem = textSize();
      taken = covers();
      findPins();
      findMarkers();
      peopleHits = [];
      paintPeoples(true);
      if (showLabels) paintLabels();
      if (showLabels && showPeoples) paintFamilies();
      paintPeoples(false);
      if (still) blend(before);
    }
    if (!laidOut.T) return;
    const r = k / laidOut.T.k, X = transform.x - r * laidOut.T.x, Y = transform.y - r * laidOut.T.y;
    const t = glide ? (performance.now() - flight.start) / flight.ms : 0;
    if (t > 0.35) return;
    ctx.globalAlpha = 1 - t / 0.35;
    paintMarkers(r, X, Y);
    drawTexts(r, X, Y);
    paintDisputePins(r, X, Y);
    ctx.globalAlpha = 1;
  }
  let laidOut = { key: "", T: null }, texts = [], rem = 18, fontsReady = 0;
  /* While the years run the camera rests, so a name that was readable a moment
     ago stays where it was as long as its land is still there. The others fade. */
  const FADE = 420;
  let kept = new Map(), leaving = [];
  const alikeText = (a, b) => a.lines.join("|") === b.lines.join("|") && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2 && a.font === b.font;
  function blend(before) {
    const now = performance.now(), here = new Map(texts.map((t) => [t.id, t]));
    for (const t of texts) {
      const was = kept.get(t.id);
      if (was && alikeText(was, t)) t.born = was.born;
      else {
        // Back again before it had quite gone
        const back = leaving.find((x) => x.id === t.id && alikeText(x, t));
        t.born = now - (back ? Math.max(0, FADE - (now - back.gone)) : 0);
        if (back) leaving.splice(leaving.indexOf(back), 1);
      }
    }
    for (const t of before) { const n = here.get(t.id); if (!n || !alikeText(n, t)) leaving.push({ ...t, gone: now }); }
    leaving = leaving.filter((t) => now - t.gone < FADE && !texts.some((x) => x.id === t.id && alikeText(x, t))).slice(-60);
  }

  function drawTexts(r, X, Y) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    const now = performance.now(), base = ctx.globalAlpha;
    leaving = leaving.filter((t) => now - t.gone < FADE);
    let busy = leaving.length > 0;
    for (const t of [...leaving, ...texts]) {
      const seenFor = t.gone ? 1 - (now - t.gone) / FADE : t.born ? Math.min(1, (now - t.born) / FADE) : 1;
      if (seenFor < 1) busy = true;
      ctx.globalAlpha = base * Math.max(0, seenFor);
      const x = t.x * r + X, y = t.y * r + Y;
      if (x < -200 || x > W + 200 || y < -40 || y > H + 40) continue;
      const at = (i) => y + (i - (t.lines.length - 1) / 2) * t.gap;
      ctx.font = t.font;
      ctx.letterSpacing = t.space || "0px";
      ctx.strokeStyle = t.halo;
      ctx.lineWidth = t.edge;
      t.lines.forEach((line, i) => ctx.strokeText(line, x, at(i)));
      ctx.fillStyle = t.ink;
      t.lines.forEach((line, i) => ctx.fillText(line, x, at(i)));
    }
    ctx.globalAlpha = base;
    if (busy) schedule();
    ctx.letterSpacing = "0px";
  }

  // ---------- Small territories, pins and names ----------

  function screen(lonlat) {
    const p = projection(lonlat);
    return p ? transform.apply(p) : null;
  }

  function findMarkers() {
    markers = [];
    const pxPerKm = (projection.scale() * transform.k) / 6371;
    for (const [p, e] of frame.byPolity) {
      const px = e.area * pxPerKm * pxPerKm;
      if (px > 12) continue;
      const a = anchor(e.main);
      const at = a && screen(a.at);
      if (!at || at[0] < -5 || at[0] > W + 5 || at[1] < -5 || at[1] > H + 5 || (place && !Regions.has(place, a.at))) continue;
      const small = transform.k < 2.2 && p !== selected;
      // On the whole-world view a crowd of dots says nothing: keep a few
      if (small && markers.some((m) => (m.x - at[0]) ** 2 + (m.y - at[1]) ** 2 < 90)) continue;
      markers.push({ x: at[0], y: at[1], p, e, small, color: Data.colorOf(e.main, frame) });
    }
  }
  function paintMarkers(r, X, Y) {
    for (const m of markers) {
      const on = m.p === selected || hovered?.p === m.p, small = m.small && !on;
      ctx.beginPath();
      ctx.arc(m.x * r + X, m.y * r + Y, small ? 2.6 : 4.2, 0, 7);
      ctx.fillStyle = m.color;
      ctx.fill();
      ctx.lineWidth = on ? 1.8 : 1.1;
      ctx.strokeStyle = on ? C.ink : darker(m.color, small ? 0.35 : 0.6);
      ctx.stroke();
    }
  }

  // Pins find their places before any name does, so no name runs under one
  let pins = [];
  function findPins() {
    pins = [];
    const y = Math.floor(month / 12);
    for (const d of Data.disputes) {
      if (y < d.from || (d.to && y > d.to) || (place && !Regions.has(place, d.point))) continue;
      const at = screen(d.point);
      if (!at || at[0] < 0 || at[0] > W || at[1] < 0 || at[1] > H) continue;
      const r = rem * (transform.k < 1.8 ? 0.42 : 0.54);
      pins.push({ x: at[0], y: at[1], r, d });
      taken.push([at[0] - r - 2, at[1] - r - 2, at[0] + r + 2, at[1] + r + 2]);
    }
  }

  function paintDisputePins(scale, X, Y) {
    for (const p of pins) {
      const on = highlight?.id === p.d.id || hovered?.dispute === p.d, r = on ? rem * 0.6 : p.r;
      const x = p.x * scale + X, y = p.y * scale + Y;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fillStyle = on ? "#a8452c" : "#fffdf8";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#a8452c";
      ctx.stroke();
      ctx.fillStyle = on ? "#fff" : "#a8452c";
      ctx.font = `800 ${Math.round(r * 1.35)}px Manrope, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("≠", x, y + 0.5);
    }
  }

  // Where a name fits best: the longest horizontal stretch inside the
  // largest part of the shape, away from its top and bottom edges.
  const anchors = new Map();
  function anchor(s) {
    const key = `${s.t.era}${s.s}`;
    if (anchors.has(key)) return anchors.get(key);
    let best = null, size = -1;
    for (const poly of s.t.geometry(s.s).coordinates) {
      const r = poly[0];
      let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
      for (const [x, y] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const v = (x1 - x0) * (y1 - y0);
      if (v > size) { size = v; best = { poly, y0, y1, x0, x1 }; }
    }
    let out = null;
    if (best) {
      let score = -1;
      const n = 15;
      for (let i = 1; i < n; i++) {
        const y = best.y0 + ((best.y1 - best.y0) * i) / n + 1e-7;
        const xs = [];
        for (const r of best.poly) for (let j = 1; j < r.length; j++) {
          const a = r[j - 1], b = r[j];
          if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
        xs.sort((a, b) => a - b);
        for (let j = 1; j < xs.length; j += 2) {
          const w = (xs[j] - xs[j - 1]) * Math.cos((y * Math.PI) / 180);
          const room = Math.min(y - best.y0, best.y1 - y);
          const v = Math.min(w, room * 5);
          if (v > score) { score = v; out = { at: [(xs[j] + xs[j - 1]) / 2, y], w, h: room * 2 }; }
        }
      }
    }
    if (anchors.size > 8000) anchors.clear();
    anchors.set(key, out);
    return out;
  }

  // Big names are set in the display serif, small ones in a bolder sans that
  // stays readable. `taken` keeps every later label clear of earlier ones.
  const textSize = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
  let taken = [];
  const fontOf = (size) => (size >= 21 ? `${size}px "Instrument Serif", Georgia, serif` : `700 ${size * 0.9}px Manrope, "Segoe UI", sans-serif`);

  function claim(...b) {
    if (taken.some((t) => t[0] < b[2] && t[2] > b[0] && t[1] < b[3] && t[3] > b[1])) return false;
    taken.push(b);
    return true;
  }

  // The year and the buttons lie on top of the map: keep names out from under
  const covers = () => [...wrap.querySelectorAll(".year-badge, .map-controls, .layers summary, .place-bar"), ...(free.r || free.b ? document.querySelectorAll(".topbar > *, #panel, #story, #timeline, #panel-toggle") : [])].filter((el) => el.offsetWidth).map((el) => {
    const r = el.getBoundingClientRect(), o = wrap.getBoundingClientRect();
    return Object.assign([r.left - o.left - 6, r.top - o.top - 2, r.right - o.left + 2, r.bottom - o.top], { fixed: true });
  });

  function twoLines(name) {
    const words = name.split(" ");
    if (words.length < 2) return null;
    let cut = 1, diff = Infinity;
    for (let i = 1; i < words.length; i++) {
      const d = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
      if (d < diff) { diff = d; cut = i; }
    }
    return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
  }

  // Horizontal strips inside the larger parts of a shape: where a name could go
  const stripCache = new Map();
  function strips(s) {
    const key = `${s.t.era}${s.s}`;
    if (stripCache.has(key)) return stripCache.get(key);
    const parts = s.t.geometry(s.s).coordinates.map((poly) => {
      let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
      for (const [x, y] of poly[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      return { poly, y0, y1, size: (x1 - x0) * (y1 - y0) };
    }).sort((a, b) => b.size - a.size);
    const out = [];
    for (const { poly, y0, y1 } of parts.slice(0, 3).filter((p, i) => !i || p.size > parts[0].size * 0.3)) {
      const n = y1 - y0 > 4 ? 14 : 9, rows = [];
      for (let i = 1; i < n; i++) {
        const y = y0 + ((y1 - y0) * i) / n + 1e-7, xs = [];
        for (const r of poly) for (let j = 1; j < r.length; j++) {
          const a = r[j - 1], b = r[j];
          if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
        xs.sort((a, b) => a - b);
        const row = [];
        for (let j = 1; j < xs.length; j += 2) if (xs[j] - xs[j - 1] > 0.05) row.push([xs[j - 1], xs[j]]);
        rows.push({ y, row });
      }
      // How far up and down the land goes on, measured from the middle of a strip
      const step = (y1 - y0) / n;
      rows.forEach(({ y, row }, i) => {
        for (const [a, b] of row) {
          const mid = (a + b) / 2, open = (k) => rows[k]?.row.some(([p, q]) => p < mid && q > mid);
          let up = 0, down = 0;
          while (open(i + up + 1)) up++;
          while (open(i - down - 1)) down++;
          out.push({ y, a, b, h: step * (2 * Math.min(up, down) + 1) });
        }
      });
    }
    if (stripCache.size > 8000) stripCache.clear();
    stripCache.set(key, out);
    return out;
  }

  /* The best strip that can be seen now. A country half outside the frame is
     still named, in the half that shows. */
  function spot(s, degPx, free = null) {
    let best = null;
    for (const c of strips(s)) {
      const p = screen([c.a + 1e-6, c.y]), q = screen([c.b - 1e-6, c.y]);
      if (!p || !q || q[0] <= p[0] || p[1] < 12 || p[1] > H - 12) continue;
      let x0 = Math.max(p[0], 6), x1 = Math.min(q[0], W - 6);
      for (const t of taken) if (t.fixed && p[1] > t[1] - 8 && p[1] < t[3] + 8 && t[0] < x1 && t[2] > x0) {
        if (t[0] - x0 > x1 - t[2]) x1 = t[0]; else x0 = t[2];
      }
      if (x1 - x0 < 20) continue;
      const h = c.h * degPx, v = Math.min(x1 - x0, h * 4.5);
      if (best && v <= best.v) continue;
      if (free && ![0.25, 0.5, 0.75].every((t) => free(x0 + (x1 - x0) * t, p[1]))) continue;
      if (place && !Regions.has(place, projection.invert(transform.invert([(x0 + x1) / 2, p[1]])))) continue;
      best = { v, x: (x0 + x1) / 2, y: p[1], w: x1 - x0, h };
    }
    return best;
  }

  // A shorter name that everyone knows, for when the full one does not fit
  const SHORT = {
    "People's Republic of China": "China", "United States": "USA", "United Kingdom": "UK", "United Arab Emirates": "UAE", "Soviet Union": "USSR", "Bosnia and Herzegovina": "Bosnia", "Dominican Republic": "Dominican Rep.",
    "Czech Republic": "Czechia", "Central African Republic": "C. African Rep.", "Republic of the Congo": "Congo", "Papua New Guinea": "Papua N. G.", "Equatorial Guinea": "Eq. Guinea", "Afghanistan (Taliban)": "Afghanistan",
    "Taiwan (Republic of China)": "Taiwan", "North Macedonia": "N. Macedonia", "Holy Roman Empire Minor States": "German states", "Principality of Andorra": "Andorra", "British Colonial Empire": "British colonies", "Federated States of Micronesia": "Micronesia"
  };
  const shortName = (n) => SHORT[n] || (/^(?:(?:First|Second|Third|Fourth|Democratic|People's|Socialist|Federal|Islamic|Grand) )*(?:Kingdom|Republic|Empire|Principality|Duchy|Sultanate|Emirate|Khanate|Electorate|County|Protectorate|Colony|State|Union) of (?:the )?(.+)$/.exec(n)?.[1] ?? null);

  function write(lines, x, y, size, ink = "#141d1f", halo = "rgba(255,255,255,0.86)", more = {}) {
    texts.push({ id: lines.join(" "), ...more, size, lines, x, y, ink, halo, font: fontOf(size), gap: size * 0.95, edge: size >= 21 ? 4 : 3.4 });
  }
  const widths = new Map();
  const widthOf = (lines, size) => Math.max(...lines.map((l) => {
    const serif = size >= 21, key = `${serif}${l}`;
    if (!widths.has(key)) { ctx.font = fontOf(serif ? 100 : 20); widths.set(key, ctx.measureText(l).width / (serif ? 100 : 20)); }
    return widths.get(key) * size;
  }));

  function paintLabels() {
    const degPx = (projection.scale() * transform.k * Math.PI) / 180;
    const list = [...frame.byPolity.values()].sort((a, b) => (b.p === selected) - (a.p === selected) || b.area - a.area);
    const least = rem * 0.94, most = rem * (transform.k > 2 ? 2.1 : 1.8);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    let count = 0;
    // First the names that can stay exactly where they are
    const done0 = new Set();
    if (kept.size) for (const e of list) {
      const was = kept.get(`s${e.p.id}`);
      if (!was || was.size > most || (e.area > was.area * 2.2 || e.area < was.area * 0.45) && was.area) continue;
      const w = widthOf(was.lines, was.size), h = was.lines.length * was.size;
      if (was.shape !== e.main.s) {
        const inside = (dx) => { const p = projection.invert(transform.invert([was.x + dx, was.y])); return p && e.spans.some((s) => s.t.contains(s.s, p)); };
        if (!inside(0) || !(inside(-w * 0.3) || inside(w * 0.3))) continue;
      }
      if (!claim(was.x - w / 2 - 5, was.y - h / 2 - 2, was.x + w / 2 + 5, was.y + h / 2 + 2)) continue;
      write(was.lines, was.x, was.y, was.size, undefined, undefined, { id: was.id, area: was.area, shape: e.main.s });
      done0.add(e.p);
      count++;
    }
    for (const e of list) {
      if (count > 90) break;
      if (done0.has(e.p)) continue;
      const b = e.main.t.bbox(e.main.s);
      if ((b[2] - b[0]) * degPx < 16) continue;
      const at = spot(e.main, degPx);
      if (!at) continue;
      const full = e.p.name, short = shortName(full);
      let done = false;
      for (const name of short ? [full, short] : [full]) {
        let pick = null;
        for (const lines of [[name], twoLines(name)]) {
          if (!lines) continue;
          const unit = widthOf(lines, 20) / 20;
          let size = Math.min(most, (at.w * 0.94) / unit, (at.h * 0.9) / lines.length);
          // A name may run a little past its borders rather than be too small
          if (size < least && size > least * (name === short || !short ? 0.5 : 0.8)) size = least;
          if (size >= least && (!pick || size > pick.size * 1.12)) pick = { lines, size };
        }
        if (!pick) continue;
        // In the way of something else: move a little, then shrink
        for (const f of [1, 0.82, 0.66]) {
          const size = Math.max(least, pick.size * f), h = pick.lines.length * size, w = widthOf(pick.lines, size);
          const sx = Math.max(0, at.w - w) / 2, sy = Math.max(size * 0.5, (at.h - h) / 2);
          for (const [dx, dy] of [[0, 0], [0, 0.6], [0, -0.6], [0.7, 0], [-0.7, 0], [0, 1], [0, -1], [0, 1.7], [0, -1.7]]) {
            const x = Math.max(w / 2 + 5, Math.min(W - w / 2 - 5, at.x + dx * sx)), y = at.y + dy * sy;
            if (!claim(x - w / 2 - 5, y - h / 2 - 2, x + w / 2 + 5, y + h / 2 + 2)) continue;
            write(pick.lines, x, y, size, undefined, undefined, { id: `s${e.p.id}`, area: e.area, shape: e.main.s });
            done = true;
            break;
          }
          if (done || size === least) break;
        }
        if (done) break;
      }
      if (done) count++;
    }
    // Small places: the name beside the dot once there is room for it
    if (transform.k > 2.4 || place) for (const m of [...markers].sort((a, b) => b.e.area - a.e.area)) {
      const name = [shortName(m.p.name) || m.p.name], size = rem * 0.92, w = widthOf(name, size);
      for (const [x, y] of [[m.x + 8 + w / 2, m.y], [m.x - 8 - w / 2, m.y], [m.x, m.y - size], [m.x, m.y + size]]) {
        if (x - w / 2 < 4 || x + w / 2 > W - 4 || !claim(x - w / 2 - 3, y - size / 2, x + w / 2 + 3, y + size / 2)) continue;
        write(name, x, y, size, undefined, undefined, { id: `m${m.p.id}` });
        break;
      }
    }
    // States and territories of the US, once close enough to tell them apart
    if (transform.k > 3) for (const r of usActive()) {
      const b = r.t.bbox(r.s), name = [r.name];
      if ((b[2] - b[0]) * degPx < rem * 2.4) continue;
      const at = spot(r, degPx), size = rem * 0.84, w = widthOf(name, size);
      if (at && w < at.w * 1.1 && at.h > size * 0.7 && claim(at.x - w / 2 - 4, at.y - size / 2, at.x + w / 2 + 4, at.y + size / 2)) write(name, at.x, at.y, size, "#3d5a68", "rgba(255,255,255,0.7)");
    }
  }

  let peopleHits = [];
  let stateless = () => true;
  const stencil = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  /* Language families, in wide capitals like mountain ranges on an old map. Only
     where no state rules: elsewhere the state has the name. */
  function paintFamilies() {
    const degPx = (projection.scale() * transform.k * Math.PI) / 180, k = transform.k;
    V = transform;
    // A small stencil of all states answers "is this spot free?" at once
    const S = 6, w0 = Math.ceil(W / S), h0 = Math.ceil(H / S);
    stencil.canvas.width = w0;
    stencil.canvas.height = h0;
    stencil.setTransform(k / S, 0, 0, k / S, transform.x / S, transform.y / S);
    stencil.beginPath();
    for (const s of frame.spans) if (seen(s)) stencil.fill(fillPath(s, false));
    const px0 = stencil.getImageData(0, 0, w0, h0).data;
    const free = stateless = (x, y) => px0[((y / S) | 0) * w0 * 4 + ((x / S) | 0) * 4 + 3] < 90;
    const list = Peoples.areasAt(month).filter((a) => seen(a)).map((a) => ({ a, size: (fillPath(a, false).box[2] - fillPath(a, false).box[0]) * (fillPath(a, false).box[3] - fillPath(a, false).box[1]) * k * k })).sort((x, y) => (y.a.of === family) - (x.a.of === family) || y.size - x.size);
    let n = 0;
    for (const { a, size } of list) {
      if (n > 34 || size < 900) break;
      const at = spot(a, degPx, free);
      if (!at) continue;
      const id = `f${a.of.name}`, was = kept.get(id);
      if (was?.box && [0.2, 0.5, 0.8].every((t) => free(was.box[0] + (was.box[2] - was.box[0]) * t, was.y)) && claim(...was.box)) {
        const p = projection.invert(transform.invert([was.x, was.y]));
        if (p && a.t.contains(a.s, p)) { texts.push({ ...was }); peopleHits.push(a.of.kind === "people" ? { box: was.box, p: a.of } : { box: was.box, family: a.of }); n++; continue; }
        taken.pop();
      }
      const early = a.of.kind === "people", name = early ? a.of.name.trim() : a.of.name.replace(/^Languages of (the )?/, "").replace(/^Other (.*?) languages$/, "$1").replace(/^Other languages of /, ""), up = name.toUpperCase();
      for (const f of [1.06, 0.9, 0.74]) {
        const px = Math.round(rem * f), space = early ? 0.02 : 0.14;
        ctx.font = `${early ? "italic 700" : "800"} ${px}px Manrope, "Segoe UI", sans-serif`;
        let lines = [early ? name : up];
        const wide = (t) => ctx.measureText(t).width + t.length * px * space;
        if (wide(lines[0]) > at.w * 1.15) lines = twoLines(lines[0]) || lines;
        const w = Math.max(...lines.map(wide)), h = lines.length * px * 1.1;
        if (w > at.w * (f < 0.8 ? 1.5 : 1.15) || h > at.h * 1.8) continue;
        const x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, at.x)), box = [x - w / 2 - 8, at.y - h / 2 - 4, x + w / 2 + 8, at.y + h / 2 + 4];
        if (!claim(...box)) continue;
        texts.push({ id, box, lines, x, y: at.y, ink: Data.mix(a.color, "#33210f", 0.66), halo: "rgba(252,247,236,0.75)", font: ctx.font, gap: px * 1.1, edge: 3, space: `${(px * space).toFixed(1)}px` });
        peopleHits.push(early ? { box, p: a.of } : { box, family: a.of });
        n++;
        break;
      }
    }
  }

  // The chosen people is named first, before any state can take the space
  function paintPeoples(chosen) {
    if (!showLabels || !showPeoples || (chosen && !people)) return;
    const k = transform.k, held = Peoples.landAt(month), shown = new Set(peopleHits.map((h) => h.p).filter(Boolean));
    const put = (name, p, x, y, size, extra) => {
      ctx.font = `italic 700 ${size * 0.86}px Manrope, "Segoe UI", sans-serif`;
      for (const lines of [[name], twoLines(name)]) {
        if (!lines) continue;
        const w = Math.max(...lines.map((l) => ctx.measureText(l).width)), h = lines.length * size;
        // Names need room around them, or a crowded region turns into a block of text
        const box = [x - w / 2 - rem * 0.7, y - h / 2 - rem * 0.3, x + w / 2 + rem * 0.7, y + h / 2 + rem * 0.3];
        if (box[0] < 0 || box[2] > W || box[1] < 0 || box[3] > H || !claim(...box)) continue;
        texts.push({ id: `p${p.name}|${name}`, lines, x, y, ink: people === p ? "#2d1608" : "#6b3f1f", halo: "rgba(250,243,228,0.9)", font: ctx.font, gap: size, edge: 3.2 });
        peopleHits.push({ box, p, ...extra });
        return true;
      }
      return false;
    };
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    const inView = (at) => at && at[0] > 10 && at[0] < W - 10 && at[1] > 8 && at[1] < H - 8;
    // The chosen people, then nations on treaty land, then everyone else
    if (chosen) {
      const own = Peoples.active(month).find((x) => x.p === people), at = own && screen(own.s.at);
      if (inView(at)) put(people.name, people, at[0], at[1], rem * 1.1, { seg: own.s });
      return;
    }
    const biggest = new Map();
    for (const l of held) if (!biggest.has(l.p) || l.t.area(l.s) > biggest.get(l.p).t.area(biggest.get(l.p).s)) biggest.set(l.p, l);
    const degPx = (projection.scale() * k * Math.PI) / 180;
    for (const [p, l] of [...biggest].sort((a, b) => (b[0] === people) - (a[0] === people) || b[1].t.area(b[1].s) - a[1].t.area(a[1].s))) {
      if (shown.has(p)) continue;
      const a = anchor(l), at = a && screen(a.at);
      if (!inView(at) || a.w * degPx < rem * 2.2 || (place && !Regions.has(place, a.at))) continue;
      if (put(p.nation || p.name, p, at[0], at[1], rem * 0.96, { row: l })) shown.add(p);
    }
    let n = 0;
    // On today's whole-world view only a few far islands would qualify: wait for a closer look
    const closer = month < 1960 * 12 || place || k > 2.4;
    // From afar the families are named. The peoples follow as you come closer
    const most = k < 1.7 && !place ? 14 : k < 2.6 ? 34 : 80;
    const folk = Peoples.active(month), stayed = (x) => (kept.has(`p${x.p.name}|${x.p.name}`) ? 0 : 1);
    for (const { p, s } of kept.size ? [...folk].sort((a, b) => stayed(a) - stayed(b)) : folk) {
      if (n > most) break;
      if (!closer && p !== people) continue;
      if (shown.has(p)) continue;
      const at = screen(s.at);
      if (!inView(at) || (place && p !== people && !Regions.has(place, s.at))) continue;
      // Where a state rules, its own peoples appear once there is room
      if (p !== people && k < (place ? 2 : 3.2) && !stateless(...at)) continue;
      if (put(p.name, p, at[0], at[1], rem * 0.94, { seg: s })) { n++; shown.add(p); }
    }
    if (k > 5) for (const r of Peoples.resAt(month)) {
      const a = anchor(r), at = a && screen(a.at);
      if (inView(at) && a.w * degPx > rem * 2) put(r.name.replace(/ (Indian )?Reservation$/, ""), r.p, at[0], at[1], rem * 0.8, { row: r });
    }
  }

  // ---------- What is under the pointer ----------

  function hit(x, y) {
    if (warming || moving || flight) return null;
    V = transform;
    const base = fullBase();
    for (const p of pins) if ((p.x - x) ** 2 + (p.y - y) ** 2 < 90) return { dispute: p.d };
    for (const m of markers) if ((m.x - x) ** 2 + (m.y - y) ** 2 < 60) return describe(m.p, m.e, projection.invert(transform.invert([x, y])));
    const named = peopleHits.find(({ box: b }) => x > b[0] && x < b[2] && y > b[1] && y < b[3]);
    if (named?.family) return { family: named.family, named: true, lonlat: projection.invert(transform.invert([x, y])), empty: true };
    if (named?.p) return { people: named.p, row: named.row, lonlat: projection.invert(transform.invert([x, y])) };
    const [px, py] = transform.invert([x, y]);
    const under = (path) => px >= path.box[0] && px <= path.box[2] && py >= path.box[1] && py <= path.box[3] && hitCtx.isPointInPath(path, px, py);
    const lonlat = projection.invert([px, py]);
    if (!lonlat || Number.isNaN(lonlat[0]) || !hitCtx.isPointInPath(base.sphere, px, py)) return null;
    if (!hitCtx.isPointInPath(base.land, px, py) || hitCtx.isPointInPath(base.lakes, px, py)) return null;
    let best = null;
    for (const s of frame.spans) {
      if (under(fillPath(s)) && (!best || s.t.area(s.s) < best.t.area(best.s))) best = s;
    }
    if (!best) {
      // On the true coastline but outside the rougher historical outline
      hitCtx.lineWidth = ((projection.scale() * Math.PI) / 180) * 0.75;
      best = frame.spans.find((s) => hitCtx.isPointInStroke(fringePath(s), px, py)) || null;
    }
    const us = usActive().find((r) => under(fillPath(r)));
    const held = showControl ? frame.overlays.find((o) => under(fillPath(o))) : null;
    const over = (r) => under(fillPath(r));
    const native = showPeoples ? Peoples.resAt(month).find(over) || Peoples.landAt(month).filter(over).sort((a, b) => a.t.area(a.s) - b.t.area(b.s))[0] : null;
    if (native?.p) return { people: native.p, row: native, lonlat, over: best?.p };
    if (!best) {
      const area = showPeoples && Peoples.areasAt(month).find(over);
      return { empty: true, lonlat, us, family: area?.of.kind === "family" ? area.of : null, culture: area?.of.kind === "people" ? area.of : null };
    }
    return { ...describe(best.p, frame.byPolity.get(best.p), inland(best, lonlat)), span: best, us, held };
  }

  const describe = (p, e, lonlat) => ({ p, spans: e.spans, span: e.main, lonlat });

  // Historical outlines often miss the real shore, so a click on a port city
  // moves to the nearest point they do cover before asking who held it.
  function inland(s, at) {
    if (s.t.contains(s.s, at)) return at;
    for (let r = 0.1; r < 1.2; r += 0.1) for (let i = 0; i < 16; i++) {
      const p = [at[0] + r * Math.cos((i * Math.PI) / 8), at[1] + r * Math.sin((i * Math.PI) / 8)];
      if (s.t.contains(s.s, p)) return [at[0] + (p[0] - at[0]) * 1.25, at[1] + (p[1] - at[1]) * 1.25];
    }
    return at;
  }

  let lastPointer = null;
  function refreshHover() {
    const h = lastPointer && !motion && !dragging ? hit(...lastPointer) : null;
    const same = (h?.people || h?.p || h?.dispute || h?.us || h?.family) === (hovered?.people || hovered?.p || hovered?.dispute || hovered?.us || hovered?.family) && h?.row === hovered?.row && !h?.empty && h?.us === hovered?.us && h?.held === hovered?.held;
    hovered = h;
    canvas.style.cursor = dragging ? "grabbing" : h && !h.empty ? "pointer" : "grab";
    listeners.hover(h, lastPointer, same);
    if (!same) schedule();
  }

  // ---------- Spin, pan, zoom ----------

  let dragging = null, inertia = null, animation = null, flight = null;
  const normalize = (lon) => ((((lon + 180) % 360) + 360) % 360) - 180;

  function drawMotion(rot) {
    motionProjection.rotate([rot, 0]);
    projection.rotate([rot, 0]);
    rotation = rot;
    V = transform;
    const base = basePaths(motionProjection, true);
    const path = (s) => toPath(s.t.geometry(s.s, true), motionProjection, transform.k < CLOSE ? 0.7 : 0);
    const memo = new Map();
    const fill = (s) => { if (!memo.has(s)) memo.set(s, path(s)); return memo.get(s); };
    ctx = screenCtx;
    paintWorld(ahead, base, fill, fill, null, true);
    ahead.v = -1;
  }

  function startMotion() {
    motion = true;
    stopMoving();
    warming = null;
    fade = null;
    lastPointer = null;
    listeners.hover(null);
  }

  function settle(rot) {
    rotation = normalize(rot);
    projection.rotate([rotation, 0]);
    motion = false;
    resetCaches();
    laidOut = { key: "", T: null };
    warmUp();
  }

  /* After a spin every shape has to be projected again. It happens in short
     slices, with the last picture left on screen, so the page never stalls. */
  function warmUp() {
    V = transform;
    const base = {}, gap = isClose() ? 0 : COARSE, jobs = [
      () => { base.sphere = toPath({ type: "Sphere" }); base.graticule = toPath(d3.geoGraticule10()); },
      () => { base.land = toPath(Data.topo.land.geometry(0), projection, gap); },
      () => { base.lakes = toPath(Data.topo.lakes.geometry(0), projection, gap); },
      () => { base.rivers = toPath({ type: "MultiLineString", coordinates: Data.rivers }, projection, gap); caches.base[isClose()] = base; },
      ...[...frame.spans, ...usActive(), ...(showPeoples ? [...Peoples.areasAt(month), ...Peoples.landAt(month)] : [])].map((s) => () => { if (seen(s, 60)) fillPath(s); }),
      ...frame.spans.map((s) => () => { if (seen(s, 60)) { borderPath(s); fringePath(s); } })];
    const mine = warming = {};
    let i = 0;
    const slice = () => {
      if (warming !== mine) return;
      const t = performance.now();
      while (i < jobs.length && performance.now() - t < 9) jobs[i++]();
      if (i < jobs.length) return requestAnimationFrame(slice);
      warming = null;
      soften(220);
      draw();
      refreshHover();
    };
    requestAnimationFrame(slice);
  }
  // Something cannot wait for the slices: what is missing is made on demand
  const hurry = () => { if (warming) { warming = null; schedule(); } };

  const zoom = d3.zoom()
    .scaleExtent([1, MAX_ZOOM])
    .filter((event) => !animation && (event.type === "wheel" || (event.type === "touchstart" && event.touches.length > 1)))
    .on("zoom", (event) => {
      if (samePlace(transform, event.transform)) return;
      transform = event.transform;
      atHome = false;
      if (motion) return;
      hurry();
      fade = null;
      if (!flight) { keepMoving(); listeners.hover(null); }
      schedule();
    });

  const sel = d3.select(canvas);

  function stopInertia() {
    if (!inertia) return;
    inertia.stop();
    inertia = null;
    settle(rotation);
  }

  function setupInput() {
    sel.call(zoom).on("dblclick.zoom", null);
    sel.call(d3.drag()
      .container(() => wrap)
      .filter((event) => !animation && !event.button && !(event.touches && event.touches.length > 1))
      .clickDistance(4)
      .on("start", () => { stopInertia(); dragging = { mode: null, samples: [], rot: rotation }; })
      .on("drag", (event) => {
        if (!dragging || event.sourceEvent?.touches?.length > 1) return;
        const k = transform.k;
        if (!dragging.mode) {
          dragging.mode = k < ROTATE_MAX_ZOOM ? "spin" : "pan";
          canvas.style.cursor = "grabbing";
          if (dragging.mode === "spin") startMotion(); else listeners.hover(null);
        }
        if (dragging.mode === "spin") {
          dragging.rot += event.dx * (180 / Math.PI / (k * projection.scale() * 0.8707));
          dragging.samples.push([performance.now(), dragging.rot]);
          if (dragging.samples.length > 8) dragging.samples.shift();
          if (k > 1.001 && event.dy) sel.call(zoom.translateBy, 0, event.dy / k);
          if (!dragging.raf) dragging.raf = requestAnimationFrame(() => { if (dragging) { dragging.raf = 0; drawMotion(dragging.rot); } });
        } else sel.call(zoom.translateBy, event.dx / k, event.dy / k);
      })
      .on("end", () => {
        const d = dragging;
        dragging = null;
        if (!d?.mode) return;
        cancelAnimationFrame(d.raf);
        if (d.mode === "pan") return keepMoving();
        const last = d.samples.at(-1), first = d.samples.find((s) => last[0] - s[0] < 90) || last;
        let v = last && last[0] > first[0] && performance.now() - last[0] < 60 ? (last[1] - first[1]) / (last[0] - first[0]) : 0;
        if (Math.abs(v) < 0.01 || matchMedia("(prefers-reduced-motion: reduce)").matches) return settle(d.rot);
        v = Math.max(-0.6, Math.min(0.6, v));
        let rot = d.rot, prev = 0;
        inertia = d3.timer((t) => {
          const dt = t - prev;
          prev = t;
          v *= Math.exp(-dt / 320);
          rot += v * dt;
          drawMotion(rot);
          if (Math.abs(v) < 0.004) { inertia.stop(); inertia = null; settle(rot); }
        });
      }));

    sel.on("pointermove.hover", (event) => {
      if (event.pointerType === "touch" || motion || dragging?.mode) return;
      lastPointer = d3.pointer(event, wrap);
      refreshHover();
    }).on("pointerleave.hover", () => { lastPointer = null; refreshHover(); });
    sel.on("click.pick", (event) => {
      if (event.defaultPrevented || motion || flight) return;
      hurry();
      stopMoving();
      draw();
      const h = hit(...d3.pointer(event, wrap));
      listeners.pick(h);
    });

    const watch = new ResizeObserver(() => {
      const f = measureFree();
      // Only when something really moved: projecting the world again takes a moment
      if (wrap.clientWidth !== W || wrap.clientHeight !== H || Math.abs(f.r - free.r) > 2 || Math.abs(f.b - free.b) > 2) resize();
    });
    for (const el of [wrap, ...["panel", "story", "timeline"].map((id) => document.getElementById(id))]) if (el) watch.observe(el);
  }

  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    // Finish any flight, then keep the same place in the middle afterwards.
    const f = flight;
    stopMoving();
    if (f) {
      animation?.stop();
      animation = null;
      sel.interrupt();
      rotation = normalize(f.rot);
      transform = f.target;
      flight = null;
      motion = false;
    }
    const home = f ? f.home : atHome;
    const mid = W && transform.k > 1 && projection
      ? [(free.x - transform.x) / transform.k, (free.y - transform.y) / transform.k].map((v, i) => (v - projection.translate()[i]) / projection.scale()) : null;
    W = w; H = h;
    free = measureFree();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = buffer.width = Math.round(W * dpr);
    canvas.height = buffer.height = Math.round(H * dpr);
    fade = null;
    laidOut = { key: "", T: null };
    const fit = (p) => p.fitExtent([[12, free.t + 8], [W - free.r - 12, H - free.b - 8]], { type: "Sphere" }).rotate([rotation, 0]);
    projection = fit(d3.geoNaturalEarth1().rotate([0, 0]));
    motionProjection = fit(d3.geoNaturalEarth1().rotate([0, 0])).precision(1.5);
    zoom.extent([[0, 0], [W, H]]).translateExtent([[-free.r * 0.2, -40], [W + free.r, H + free.b]]);
    resetCaches();
    const [cx, cy] = mid ? mid.map((v, i) => v * projection.scale() + projection.translate()[i]) : [free.x, free.y];
    const t = home === true ? homeView() : d3.zoomIdentity.translate(free.x, free.y).scale(transform.k).translate(-cx, -cy);
    sel.call(zoom.transform, zoom.constrain()(t, [[0, 0], [W, H]], zoom.translateExtent()));
    atHome = home;
    stopMoving();
    draw();
  }

  // ---------- Camera ----------

  // The inhabited world, filling the frame: no Antarctica, less empty ocean.
  // A tall, narrow frame shows part of the globe at a readable size instead.
  let atHome = true;
  function homeView() {
    const y0 = projection([-rotation, 80])[1], y1 = projection([-rotation, -56])[1];
    const k = Math.max(1, Math.min(free.h / (y1 - y0), free.w < 700 && W < 900 ? 1.9 : 1.3));
    return d3.zoomIdentity.translate(free.x, free.y).scale(k).translate(-free.x, -(y0 + y1) / 2);
  }

  function flyTo(rot, target, home = false) {
    stopInertia();
    animation?.stop();
    animation = null;
    sel.interrupt();
    if (motion) settle(rotation);
    hurry();
    stopMoving();
    const constrained = zoom.constrain()(target, [[0, 0], [W, H]], zoom.translateExtent());
    const view = (t) => [(W / 2 - t.x) / t.k, (H / 2 - t.y) / t.k, W / t.k];
    const from = transform, fromRot = rotation, delta = normalize(rot - rotation);
    const spin = Math.abs(delta) > 0.01;
    if (!spin && samePlace(constrained, transform)) { flight = null; atHome = home; return schedule(); }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The same camera as World Information Map: 800 ms, longer when it has to turn
    const trip = flight = { rot, target: constrained, home, spin, start: performance.now(), ms: still ? 1 : 800 };
    if (!spin) {
      listeners.hover(null);
      const land = () => {
        if (flight !== trip) return;
        flight = null;
        if (samePlace(transform, constrained)) {
          atHome = home;
          // The picture taken in advance is the one to show from now on
          if (ahead.v === version && samePlace(ahead.T, transform)) [scene, ahead] = [ahead, scene];
          soften(200);
          draw();
          refreshHover();
        } else schedule();
      };
      return sel.transition().on("end.flight interrupt.flight", land).duration(trip.ms).ease(d3.easeCubicInOut).call(zoom.transform, constrained);
    }
    const path = d3.interpolateZoom(view(from), view(constrained));
    const ms = still ? 1 : Math.max(1200, Math.min(2000, path.duration * 0.9));
    startMotion();
    const mine = animation = d3.timer((elapsed) => {
      const e = d3.easeCubicInOut(Math.min(1, elapsed / ms));
      const [cx, cy, w] = path(e);
      const k = W / w;
      transform = d3.zoomIdentity.translate(W / 2 - cx * k, H / 2 - cy * k).scale(k);
      drawMotion(fromRot + delta * e);
      if (elapsed >= ms) {
        mine.stop();
        if (animation !== mine) return;
        animation = null;
        flight = null;
        sel.call(zoom.transform, constrained);
        settle(fromRot + delta);
        atHome = home;
      }
    });
  }

  function fitGeometry(geo, fill = 0.72, maxK = 16) {
    // Turn the globe only when the target would otherwise sit at the edge.
    const c = d3.geoCentroid(geo);
    const rot = Math.abs(normalize(c[0] + rotation)) > 100 ? -c[0] : rotation;
    const proj = d3.geoNaturalEarth1().scale(projection.scale()).translate(projection.translate()).rotate([rot, 0]);
    const [[x0, y0], [x1, y1]] = d3.geoPath(proj).bounds(geo);
    const k = Math.max(1, Math.min(maxK, fill / Math.max((x1 - x0) / free.w, (y1 - y0) / free.h)));
    flyTo(rot, d3.zoomIdentity.translate(free.x, free.y).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2));
  }

  // Turn to a place and fill the frame with it
  function setPlace(r, fly = true) {
    place = r;
    version++;
    schedule();
    if (!fly) return;
    if (!r) return flyTo(W < 700 ? -20 : -11, homeView(), true);
    let geo;
    if (r.box) {
      const [w, s, e, n] = r.box, pts = [];
      for (let i = 0; i <= 12; i++) for (const y of [s, n]) pts.push([w + ((e - w) * i) / 12, y]);
      for (let i = 1; i < 6; i++) for (const x of [w, (w + e) / 2, e]) pts.push([x, s + ((n - s) * i) / 6]);
      geo = { type: "MultiPoint", coordinates: pts };
      return frameOn(geo, -(w + e) / 2, 0.97, MAX_ZOOM, "place");
    }
    geo = mainParts(Regions.ground(r).boxes.map(([, poly]) => poly));
    frameOn(geo, -d3.geoCentroid(geo)[0], 0.8, 30, "place");
  }

  function frameOn(geo, rot, fill, maxK, home = false) {
    const proj = d3.geoNaturalEarth1().scale(projection.scale()).translate(projection.translate()).rotate([rot, 0]);
    const [[x0, y0], [x1, y1]] = d3.geoPath(proj).bounds(geo);
    const k = Math.max(1, Math.min(maxK, fill / Math.max((x1 - x0) / free.w, (y1 - y0) / free.h)));
    flyTo(rot, d3.zoomIdentity.translate(free.x, free.y).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2), home);
  }

  // Frame a set of spans and leave the camera there
  function focusSpans(spans, fill = 0.6) {
    const coordinates = spans.flatMap((s) => s.t.geometry(s.s).coordinates);
    if (coordinates.length) fitGeometry(mainParts(coordinates), fill);
  }

  // Distant islands would push a country into a corner: frame its main parts,
  // and the part that was clicked
  function mainParts(coordinates, at) {
    const parts = coordinates.map((poly) => {
      const b = [999, 999, -999, -999];
      for (const [x, y] of poly[0]) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
      return { poly, b, size: (b[2] - b[0]) * (b[3] - b[1]) * Math.cos(((b[1] + b[3]) * Math.PI) / 360) };
    }).sort((a, b) => b.size - a.size);
    const here = at && parts.find((p) => at[0] >= p.b[0] && at[0] <= p.b[2] && at[1] >= p.b[1] && at[1] <= p.b[3]);
    const lead = here && here.size > parts[0].size * 0.08 ? here : parts[0], mid = ({ b }) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    const reach = Math.max(14, 1.6 * Math.hypot(lead.b[2] - lead.b[0], lead.b[3] - lead.b[1]));
    return { type: "MultiPolygon", coordinates: parts.filter((p) => p === lead || p === here || (p.size > lead.size * 0.06 && d3.geoDistance(mid(lead), mid(p)) * 57.3 < reach)).map((p) => p.poly) };
  }

  function focus(p, at) {
    // Not on the map that year: show where it stood at its largest
    const e = frame.byPolity.get(p), clicked = at && e?.spans.find((x) => x.t.contains(x.s, at));
    const s = clicked || e?.main || (p.spans.length && p.spans.reduce((a, b) => (b.t.area(b.s) > a.t.area(a.s) ? b : a)));
    if (s) fitGeometry(mainParts(s.t.geometry(s.s).coordinates, at));
  }

  // A people has no outline: frame the ground around it
  function focusPeople(p, m = month) {
    const place = Peoples.placeAt(p, m) || Peoples.placeAt(p, Peoples.span(p)[0]);
    if (!place) return;
    if (place.row) return fitGeometry(place.row.t.geometry(place.row.s), 0.32, 9);
    fitGeometry(d3.geoCircle().center(place.at).radius((Math.max(place.r, 250) / 6371) * (180 / Math.PI))(), 0.3, 9);
  }

  // A spot on land that no state held
  const focusPoint = (at) => fitGeometry(d3.geoCircle().center(at).radius(5.5)(), 0.5, 9);

  function focusAreas(ids) {
    const coordinates = ids.flatMap((id) => (Data.areas[id] == null ? [] : Data.topo.new.geometry(Data.areas[id]).coordinates));
    if (coordinates.length) fitGeometry({ type: "MultiPolygon", coordinates }, 0.5, 24);
  }

  // ---------- Public ----------

  function setMonth(m, smooth) {
    const next = Data.frame(m);
    const looks = (x) => `${[0, 1000, 1650].findLastIndex((y) => x >= y * 12)}|${Data.activeAt(Data.usRows, x).map((r) => r.s)}|${Peoples.mark(x)}`;
    const same = frame && looks(m) === looks(month) && next.spans.length === frame.spans.length && next.spans.every((s, i) => s === frame.spans[i]) &&
      next.overlays.length === frame.overlays.length && next.overlays.every((s, i) => s === frame.overlays[i]);
    if (frame && !same && smooth && !motion && !warming && !flight && !moving) soften(smooth);
    month = m;
    frame = next;
    if (!same) version++;
    if (lastPointer && !motion) { hovered = null; requestAnimationFrame(refreshHover); }
    schedule();
  }

  function init() {
    setupInput();
    resize();
    document.fonts?.ready.then(() => { fontsReady++; widths.clear(); schedule(); });
  }

  return {
    init, setMonth, setPlace, focus, focusPeople, focusSpans, focusAreas, focusPoint, anchorOf: anchor, redraw: schedule,
    on: (name, fn) => { listeners[name] = fn; },
    select: (p) => { selected = p; schedule(); },
    selectPeople: (p) => { people = p; schedule(); },
    selectFamily: (f) => { family = f; schedule(); },
    focusFamily: (f, at) => { const a = Peoples.areaOf(f, month); if (a) fitGeometry(mainParts(a.t.geometry(a.s).coordinates, at), 0.7, 8); },
    setHighlight: (h) => { highlight = h; schedule(); },
    setLayer: (name, on) => {
      if (name === "us") showUS = on;
      if (name === "peoples") showPeoples = on;
      if (name === "labels") showLabels = on;
      if (name === "control") showControl = on;
      version++;
      schedule();
    },
    zoomBy: (f) => {
      const t = flight ? flight.target : transform, k = Math.max(1, Math.min(MAX_ZOOM, t.k * f)), r = k / t.k;
      flyTo(flight ? flight.rot : rotation, d3.zoomIdentity.translate(free.x - r * (free.x - t.x), free.y - r * (free.y - t.y)).scale(k));
    },
    reset: () => { if (place) return setPlace(place); flyTo(W < 700 ? -20 : -11, homeView(), true); },
    get atHome() { return flight ? flight.home : atHome; },
    get frame() { return frame; },
    get place() { return place; },
    get selected() { return selected; },
    stats: () => { const t = performance.now(); draw(); return performance.now() - t; }
  };
})();
