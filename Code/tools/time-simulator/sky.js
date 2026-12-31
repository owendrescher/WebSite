// Draws the sky: colour, stars, constellations, planets, Moon, Sun and the ground.
const TONES = [[-90, "#040816", "#0a1129"], [-18, "#060c22", "#101a3e"], [-12, "#0d1740", "#263364"], [-6, "#22356f", "#8a5f7f"], [-2, "#3e5c9c", "#e98f5f"], [2, "#6794c8", "#fbc588"], [9, "#559ad6", "#d9e6ea"], [35, "#2c7ccb", "#a5d1ee"], [90, "#1f6fc2", "#94c8ec"]].map(([at, ...pair]) => [at, ...pair.map((color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)))]);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = (c, a = 1) => `rgb(${c.map(Math.round).join(" ")} / ${a})`;
function tone(alt) { const i = Math.max(1, TONES.findIndex(([at]) => alt <= at)), [a, b] = [TONES[i - 1], TONES[i]], t = clamp((alt - a[0]) / (b[0] - a[0]), 0, 1); return [mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
function fit(c) { const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); return [g, c.clientWidth, c.clientHeight]; }
const TINT = { b: "#c3d5ff", w: "#ffffff", y: "#fff2cf", o: "#ffd9a6", r: "#ffbc92" }, PLANET_TINT = { Mercury: "#e6dccb", Venus: "#fffbe6", Mars: "#ff9a6b", Jupiter: "#ffeccb", Saturn: "#f7dfa0", Uranus: "#bdeaf0", Neptune: "#9ab8ff" };

/* ---------- stars, kept as directions so one matrix turns them all ---------- */
const arrow = (a, b) => [cos(b) * cos(a), cos(b) * sin(a), sin(b)];
const starList = STARS.trim().split("\n").map((row) => { const [key, name, ra, dec, mag, tint] = row.split(","); return { key, name, ra: +ra, dec: +dec, mag: +mag, tint: TINT[tint], group: key.split(" ")[0] }; });
for (let i = 0; i < FAINT.length; i += 3) starList.push({ key: "", name: "", ra: FAINT[i] / 10, dec: FAINT[i + 1] / 10, mag: FAINT[i + 2] / 10, tint: "#fff" });
for (const star of starList) { const { l, b } = toEcliptic(star.ra, star.dec, 23.4392911); star.v = arrow(l, b); }
const byKey = new Map(starList.filter((star) => star.key).map((star) => [star.key, star]));
const figures = FIGURES.trim().split("\n").map((row) => { const [key, name, ...lines] = row.split(","), paths = lines.map((line) => line.split(" ").map((id) => byKey.get(id.includes("_") ? id.replace("_", " ") : `${key} ${id}`))), own = [...new Set(paths.flat())], v = own.reduce((sum, star) => sum.map((x, i) => x + star.v[i]), [0, 0, 0]), size = Math.hypot(...v); return { key, name, paths, v: v.map((x) => x / size), stars: own }; });
const figureName = new Map(figures.map((figure) => [figure.key, figure.name]));
// The Milky Way: soft patches along the plane of the galaxy, brightest toward its centre in Sagittarius.
const glow = []; { let seed = 11; const next = () => (seed = seed * 16807 % 2147483647) / 2147483647; const pole = arrow(...Object.values(toEcliptic(192.859, 27.128, 23.4392911))), centre = arrow(...Object.values(toEcliptic(266.405, -28.936, 23.4392911))), side = [pole[1] * centre[2] - pole[2] * centre[1], pole[2] * centre[0] - pole[0] * centre[2], pole[0] * centre[1] - pole[1] * centre[0]];
  for (let l = 0; l < 360; l += 2) for (let n = 0; n < 2; n++) { const near = (1 + cos(l)) / 2, b = (next() - .5) * (9 + 12 * near), a = l + next() * 3; glow.push({ v: [0, 1, 2].map((i) => cos(b) * (cos(a) * centre[i] + sin(a) * side[i]) + sin(b) * pole[i]), size: 5 + next() * 6 + near * 3, light: (.35 + .65 * near) * (.45 + .55 * next()) }); } }

// From directions fixed to the stars (year 2000) to east, north and up at the place.
function turnSky(ms, where) {
  const T = days(ms) / 36525, p = 1.39697 * T, e = tiltAt(T), s = starTime(ms, where.lon), row = (v) => v, spin = [[cos(p), -sin(p), 0], [sin(p), cos(p), 0], [0, 0, 1]], tip = [[1, 0, 0], [0, cos(e), -sin(e)], [0, sin(e), cos(e)]], L = where.lat;
  const stand = [[-sin(s), cos(s), 0], [-sin(L) * cos(s), -sin(L) * sin(s), cos(L)], [cos(L) * cos(s), cos(L) * sin(s), sin(L)]], times = (a, b) => a.map((r) => [0, 1, 2].map((k) => r[0] * b[0][k] + r[1] * b[1][k] + r[2] * b[2][k])); return times(stand, times(tip, spin)).map(row);
}
const apply = (m, v) => [m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2], m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2], m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2]];
const toward = (alt, az) => [cos(alt) * sin(az), cos(alt) * cos(az), sin(alt)], altAz = (v) => ({ alt: Math.asin(clamp(v[2], -1, 1)) / RAD, az: turn(Math.atan2(v[0], v[1]) / RAD) });
const starSpot = (v, ms, where) => altAz(apply(turnSky(ms, where), v));

/* ---------- the camera: a stereographic view, so shapes stay true even near the edge ---------- */
const camera = { az: 180, alt: 30, fov: 120 };
let lens;
function aimLens(w, h, cx, cy) {
  const f = toward(camera.alt, camera.az), r = [cos(camera.az), -sin(camera.az), 0], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], k = Math.max(w, h * .8) / 2 / (2 * tan(camera.fov / 4));
  lens = { f, r, u, k, cx, cy, w, h };
}
function project(v) { const { f, r, u, k, cx, cy } = lens, z = v[0] * f[0] + v[1] * f[1] + v[2] * f[2], s = 2 * k / Math.max(.004, 1 + z); return [cx + (v[0] * r[0] + v[1] * r[1]) * s, cy - (v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) * s, z]; }
function unproject(x, y) { const { f, r, u, k, cx, cy } = lens, a = (x - cx) / (2 * k), b = (cy - y) / (2 * k), q = a * a + b * b, s = 2 / (1 + q), z = (1 - q) / (1 + q); return [0, 1, 2].map((i) => a * s * r[i] + b * s * u[i] + z * f[i]); }
const inside = ([x, y, z], pad = 20) => z > -.5 && x > -pad && x < lens.w + pad && y > -pad && y < lens.h + pad;

/* ---------- painting ---------- */
const small = document.createElement("canvas"), dot = document.createElement("canvas"); small.width = 72; small.height = 48; dot.width = dot.height = 64;
{ const g = dot.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgb(205 215 255 / .5)"); r.addColorStop(.5, "rgb(190 205 255 / .2)"); r.addColorStop(1, "rgb(180 195 255 / 0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
function paintAir(g, sunAltitude, sunV, w, h) {
  const [top, low] = tone(sunAltitude), sg = small.getContext("2d"), image = sg.createImageData(72, 48), dusk = clamp(1 - Math.abs(sunAltitude + 2) / 14, 0, 1), away = mix(top, [126, 118, 150], .3), warm = clamp(1 - sunAltitude / 22, 0, 1), halo = mix([255, 250, 228], [255, 170, 92], warm), power = clamp((sunAltitude + 9) / 9, 0, 1);
  for (let j = 0, n = 0; j < 48; j++) for (let i = 0; i < 72; i++, n += 4) {
    const v = unproject((i + .5) / 72 * w, (j + .5) / 48 * h), up = Math.max(0, Math.asin(clamp(v[2], -1, 1)) / RAD), near = v[0] * sunV[0] + v[1] * sunV[1] + v[2] * sunV[2], flat = Math.hypot(v[0], v[1]) * Math.hypot(sunV[0], sunV[1]) || 1, facing = (1 + (v[0] * sunV[0] + v[1] * sunV[1]) / flat) / 2, t = Math.pow(1 - Math.min(1, up / 62), 2.2), pull = dusk * (1 - facing ** 1.4) * .8, ang = Math.acos(clamp(near, -1, 1)) / RAD, shine = power * (.55 * Math.exp(-ang / 7) + .22 * Math.exp(-ang / 26));
    for (let c = 0; c < 3; c++) { const base = top[c] + (low[c] + (away[c] - low[c]) * pull - top[c]) * t; image.data[n + c] = base + (halo[c] - base) * shine; } image.data[n + 3] = 255;
  }
  sg.putImageData(image, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(small, .5, .5, 71, 47, 0, 0, w, h); return [top, low];
}
// The Moon's face: x to its east, y to its north, in radii.
const SEAS = [[-.24, .52, .33, .27], [.27, .45, .2, .18], [.45, .14, .25, .19], [.78, .28, .09, .14], [-.68, .2, .22, .42], [-.18, -.34, .24, .2], [-.6, -.4, .13, .12], [.7, -.1, .14, .2], [.5, -.27, .12, .12], [0, .84, .4, .05]];
function paintMoon(g, x, y, r, p, sunAngle, northAngle, dim, sky, red) {
  const k = cos(p); g.save(); g.translate(x, y); g.globalAlpha = dim;
  g.fillStyle = css(mix(sky, [150, 160, 190], .16)); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.save(); g.rotate(sunAngle); // the lit side faces +x
  g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0); g.fillStyle = css(mix([248, 244, 228], [178, 74, 44], red)); g.fill(); g.clip(); g.restore();
  if (r > 10) { g.save(); g.rotate(sunAngle); g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0); g.clip(); g.rotate(northAngle - sunAngle); g.fillStyle = "rgb(96 98 112 / .3)"; for (const [a, b, c, d] of SEAS) { g.beginPath(); g.ellipse(a * -r, -b * r, c * r, d * r, 0, 0, 7); g.fill(); } g.restore(); }
  g.restore();
}
let labels = [], targets = [];
function label(g, words, x, y, force) { const wide = g.measureText(words).width, box = [x, y - 12, x + wide, y + 4]; if (!force && labels.some((b) => box[0] < b[2] + 6 && box[2] > b[0] - 6 && box[1] < b[3] + 3 && box[3] > b[1] - 3)) return false; labels.push(box); g.fillText(words, x, y); return true; }
let landKey = "", land = [];
function shapeLand(where) { // hills all the way round, different for every place
  const key = `${where.lat},${where.lon}`; if (key === landKey) return; landKey = key; const seed = Math.abs(Math.sin(where.lat * 12.9898 + where.lon * 78.233) * 43758.5453) % 1, rough = .55 + seed * 1.1, wave = (n) => (seed * 997 * n) % 6.283;
  land = [[4.6, 3, 7, 17], [2.6, 5, 11, 29], [.9, 8, 19, 41]].map(([high, a, b, c], i) => Array.from({ length: 361 }, (_, az) => { const t = az * RAD; return high * rough * (.5 + .34 * Math.sin(a * t + wave(i + 1)) + .22 * Math.sin(b * t + wave(i + 4)) + .1 * Math.sin(c * t + wave(i + 7))) - i * 1.1; }));
}
/* everything at once; returns what the caller needs for its text */
function paint({ canvas, ms, where, options, sunPath, clockAt, chosen, bottom, right, keep }) {
  const [g, w, h] = fit(canvas), cx = (w - right) / 2, cy = (h - bottom) * .54; aimLens(w, h, cx, cy); lens.h = h - bottom; labels = [...keep]; targets = [];
  const sun = look("Sun", ms, where), moon = look("Moon", ms, where), sunV = toward(sun.alt, sun.az), moonV = toward(moon.alt, moon.az), hide = between(sun, moon) < 1 && sun.true > -1 ? cover(ms, where) : null, gone = hide ? clamp((hide.area - .82) / .18, 0, 1) ** 3 : 0, sunHigh = sun.alt + (Math.min(sun.alt, -8) - sun.alt) * gone;
  const [top, low] = paintAir(g, sunHigh, sunV, w, h), dark = clamp((-sunHigh - 5) / 9, 0, 1), bright = clamp((sunHigh + 9) / 26, 0, 1), m = turnSky(ms, where), zoom = 120 / camera.fov;
  if (dark > .02) {
    const washed = 1 - .55 * clamp(moon.alt / 25, 0, 1) * lit(phase(ms));
    if (options.milky) { g.globalCompositeOperation = "lighter"; for (const patch of glow) { const v = apply(m, patch.v); if (v[2] < -.05) continue; const at = project(v), r = patch.size * RAD * lens.k; if (!inside(at, r)) continue; g.globalAlpha = dark * patch.light * .34 * washed * clamp(v[2] * 5, 0, 1); g.drawImage(dot, at[0] - r, at[1] - r, r * 2, r * 2); } g.globalCompositeOperation = "source-over"; }
    if (options.lines) { g.lineWidth = 1; g.strokeStyle = "#9db4f0"; for (const figure of figures) { const on = chosen?.figure === figure.key; g.globalAlpha = dark * (on ? .95 : .3); g.beginPath(); for (const path of figure.paths) { let last = null; for (const star of path) { const at = project(apply(m, star.v)); if (last && at[2] > -.4 && last[2] > -.4) { const dx = at[0] - last[0], dy = at[1] - last[1], d = Math.hypot(dx, dy); if (d > 14 && d < 2600) { g.moveTo(last[0] + dx / d * 6, last[1] + dy / d * 6); g.lineTo(at[0] - dx / d * 6, at[1] - dy / d * 6); } } last = at; } } g.stroke(); } }
    const limit = 4.4 + Math.log2(zoom) * .9 + (washed - 1), names = [], nameLimit = options.names ? (camera.fov > 95 ? 1.15 : camera.fov > 60 ? 2.1 : 5) : -9;
    for (const star of starList) { const v = apply(m, star.v); if (v[2] < 0) continue; const at = project(v); if (!inside(at, 4)) continue; const shine = dark * clamp((limit + 1.6 - star.mag) / 3, .06, 1) * clamp(v[2] * 9, .15, 1), r = Math.max(.55, (2.75 - star.mag * .46) * Math.min(1.7, .75 + .25 * zoom)); g.globalAlpha = shine; g.fillStyle = star.tint; g.beginPath(); g.arc(at[0], at[1], r, 0, 7); g.fill(); if (star.key && star.mag < 4.6) targets.push({ x: at[0], y: at[1], r, star }); if (star.name && star.mag < nameLimit) names.push([star, at, r]); }
    g.font = "13px Outfit, sans-serif"; g.fillStyle = "#e9eeff"; for (const [star, at, r] of names.sort((a, b) => a[0].mag - b[0].mag)) { g.globalAlpha = dark * .72; label(g, star.name, at[0] + r + 5, at[1] + 4); }
    if (options.figures) { g.font = "15px Marcellus, serif"; g.textAlign = "center"; g.fillStyle = "#a9bcf2"; for (const figure of figures) { const v = apply(m, figure.v); if (v[2] < .06) continue; const at = project(v); if (!inside(at, 0)) continue; g.globalAlpha = dark * (chosen?.figure === figure.key ? 1 : .62); label(g, figure.name, at[0], at[1]); targets.push({ x: at[0], y: at[1], r: 4, figure }); } g.textAlign = "left"; }
    g.globalAlpha = 1;
  }
  if (options.grid) { g.strokeStyle = "rgb(255 255 255 / .17)"; g.lineWidth = 1; const trace = (points) => { g.beginPath(); let pen = false; for (const v of points) { const at = project(v); if (at[2] < -.3) { pen = false; continue; } pen ? g.lineTo(at[0], at[1]) : g.moveTo(at[0], at[1]); pen = true; } g.stroke(); }; for (let alt = 15; alt < 90; alt += 15) trace(Array.from({ length: 121 }, (_, i) => toward(alt, i * 3))); for (let az = 0; az < 360; az += 30) trace(Array.from({ length: 31 }, (_, i) => toward(i * 3, az))); }
  if (options.path && sunPath && dark < .9) { g.globalAlpha = 1 - dark;
    g.strokeStyle = g.fillStyle = "rgb(255 255 255 / .55)"; g.lineWidth = 1.2; g.setLineDash([2, 6]); g.beginPath(); let pen = false; for (const p of sunPath) { const at = project(p.v); if (p.v[2] < -.02 || at[2] < -.3) { pen = false; continue; } pen ? g.lineTo(at[0], at[1]) : g.moveTo(at[0], at[1]); pen = true; } g.stroke(); g.setLineDash([]); g.font = "12px Outfit, sans-serif"; g.textAlign = "center";
    sunPath.forEach((p, i) => { if (i % 6 || i === 144 || p.v[2] < .02) return; const at = project(p.v); if (!inside(at, 0)) return; g.beginPath(); g.arc(at[0], at[1], 2, 0, 7); g.fill(); if (i % 18 === 0) label(g, clockAt(p.ms), at[0], at[1] - 10); }); g.globalAlpha = 1; g.textAlign = "left";
  }
  g.font = "13px Outfit, sans-serif";
  for (const name of PLANETS) { const spot = look(name, ms, where); if (spot.alt < -.5) continue; const at = project(toward(spot.alt, spot.az)); if (!inside(at)) continue; const seen = name === "Venus" ? Math.max(dark, clamp((-sunHigh + 3) / 6, 0, 1)) : dark, faint = name === "Uranus" || name === "Neptune"; if (faint && camera.fov > 45) continue; const r = clamp(3.4 - spot.spot.mag * .55, 1.3, 5) * Math.min(1.6, .8 + .2 * zoom); if (seen < .05) continue; g.globalAlpha = seen; g.fillStyle = PLANET_TINT[name]; g.beginPath(); g.arc(at[0], at[1], r, 0, 7); g.fill(); g.globalAlpha = seen * .9; g.fillStyle = "#fff"; label(g, name, at[0] + r + 5, at[1] + 4, chosen?.body === name); targets.push({ x: at[0], y: at[1], r, body: name }); }
  g.globalAlpha = 1;
  const size = (angle, least) => Math.max(least, angle * RAD * lens.k), sunAt = project(sunV), sunR = size(.2666 / sun.spot.r, 19), moonTrue = Math.asin(1737.4 / moon.spot.km) / RAD, moonR = hide ? sunR * hide.rm / hide.rs : size(moonTrue, 17); let moonAt = project(moonV);
  if (hide && sunAt[2] > 0) { const stretch = sunR / (hide.rs * RAD * lens.k); moonAt = [sunAt[0] + (moonAt[0] - sunAt[0]) * stretch, sunAt[1] + (moonAt[1] - sunAt[1]) * stretch, moonAt[2]]; }
  if (sun.alt > -3 && inside(sunAt, 60)) {
    const warm = clamp(1 - sun.alt / 20, 0, 1), color = mix([255, 254, 240], [255, 205, 130], warm);
    if (hide?.area > .999) { const halo = g.createRadialGradient(sunAt[0], sunAt[1], sunR * .9, sunAt[0], sunAt[1], sunR * 3.4); halo.addColorStop(0, "rgb(255 255 255 / .95)"); halo.addColorStop(.25, "rgb(225 235 255 / .35)"); halo.addColorStop(1, "rgb(200 215 255 / 0)"); g.fillStyle = halo; g.beginPath(); g.arc(sunAt[0], sunAt[1], sunR * 3.4, 0, 7); g.fill(); }
    g.fillStyle = css(color); g.beginPath(); g.arc(sunAt[0], sunAt[1], sunR, 0, 7); g.fill(); targets.push({ x: sunAt[0], y: sunAt[1], r: sunR, body: "Sun" });
  }
  if (moon.alt > -4 && inside(moonAt, 40)) {
    if (hide) { g.fillStyle = css(mix(mix(top, low, .45), [6, 9, 20], gone)); g.beginPath(); g.save(); g.arc(sunAt[0], sunAt[1], sunR + .7, 0, 7); g.clip(); g.beginPath(); g.arc(moonAt[0], moonAt[1], moonR, 0, 7); g.fill(); g.restore(); }
    else {
      const step = (to) => { const d = moonV[0] * to[0] + moonV[1] * to[1] + moonV[2] * to[2], t = to.map((x, i) => x - d * moonV[i]), n = Math.hypot(...t) || 1, q = project(moonV.map((x, i) => x + t[i] / n * .01)); return Math.atan2(q[1] - moonAt[1], q[0] - moonAt[0]); }, pole = [0, cos(where.lat), sin(where.lat)];
      paintMoon(g, moonAt[0], moonAt[1], moonR, phase(ms), step(sunV), step(pole) + Math.PI / 2, .4 + .6 * Math.min(1, dark + .3), top, shadow(ms)); g.globalAlpha = 1;
    }
    targets.push({ x: moonAt[0], y: moonAt[1], r: moonR, body: "Moon" });
  }
  if (options.ground) {
    shapeLand(where); const winter = clamp((Math.abs(where.lat) - 34) / 14, 0, 1) * clamp(-sun.dec * Math.sign(where.lat) / 16 + (Math.abs(where.lat) > 66 ? .7 : 0), 0, 1), dry = Math.abs(where.lat) > 14 && Math.abs(where.lat) < 33 ? .5 : 0;
    [[118, 142, 176], [70, 104, 110], [40, 72, 58]].forEach((color, i) => { let c = mix(color, [168, 136, 98], dry * (.4 + i * .25)); c = mix(c, [214, 224, 236], winter * (.75 - i * .1)); g.fillStyle = css(mix(mix(c, [7, 11, 24], .9 - i * .02), mix(c, low, .34 - i * .14), bright)); g.beginPath(); g.rect(-5, -5, w + 10, h + 10); for (let az = 0; az <= 360; az++) { const at = project(toward(land[i][az % 360], az)); az ? g.lineTo(at[0], at[1]) : g.moveTo(at[0], at[1]); } g.closePath(); g.fill("evenodd"); });
  } else { g.strokeStyle = "rgb(255 255 255 / .4)"; g.beginPath(); for (let az = 0; az <= 360; az += 2) { const at = project(toward(0, az)); az ? g.lineTo(at[0], at[1]) : g.moveTo(at[0], at[1]); } g.stroke(); }
  g.fillStyle = "rgb(255 255 255 / .82)"; g.font = "14px Outfit, sans-serif"; g.textAlign = "center"; ["N", "NE", "E", "SE", "S", "SW", "W", "NW"].forEach((name, i) => { const at = project(toward(-3.2, i * 45)); if (inside(at, -12)) { g.globalAlpha = i % 2 ? .6 : 1; g.fillText(name, at[0], at[1]); } }); g.globalAlpha = 1;
  if (chosen) { const v = chosen.v ? apply(m, chosen.v) : (() => { const s = look(chosen.body, ms, where); return toward(s.alt, s.az); })(), at = chosen.body === "Moon" ? moonAt : project(v), r = chosen.body === "Sun" ? sunR + 9 : chosen.body === "Moon" ? moonR + 9 : chosen.figure ? 0 : 13; if (r && inside(at)) { g.strokeStyle = "#ffd98a"; g.lineWidth = 1.6; g.beginPath(); g.arc(at[0], at[1], r, 0, 7); g.stroke(); } }
  g.textAlign = "left"; return { sun, moon, hide };
}
