// Where everything in the sky is. Sun and Moon follow Meeus, "Astronomical Algorithms"; planets use JPL's approximate elements for 1800 to 2050.
const RAD = Math.PI / 180, DAY = 864e5, sin = (d) => Math.sin(d * RAD), cos = (d) => Math.cos(d * RAD), tan = (d) => Math.tan(d * RAD);
const turn = (d) => ((d % 360) + 360) % 360, half = (d) => turn(d + 180) - 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const Sky = { tilt: null }; // set a number to try another tilt of the Earth
const days = (ms) => ms / DAY - 10957.5; // days since noon UTC, 1 January 2000
const dynamic = (ms) => { const y = 1970 + ms / 31556952e3, u = (y - 1820) / 100, t = y - 2000; return days(ms) + (y > 1986 && y < 2050 ? 62.92 + .32217 * t + .005589 * t * t : y > 1700 && y <= 1986 ? Math.max(4, 45.5 + 1.03 * (y - 1975) * (y > 1900 ? 1 : .35)) : -20 + 32 * u * u) / 86400; }; // clock time to the even time the planets keep
const trueTilt = (T) => 23.4392911 - .0130042 * T, tiltAt = (T) => Sky.tilt ?? trueTilt(T);
function toEquator(l, b, e) { return { ra: turn(Math.atan2(sin(l) * cos(e) - tan(b) * sin(e), cos(l)) / RAD), dec: Math.asin(clamp(sin(b) * cos(e) + cos(b) * sin(e) * sin(l), -1, 1)) / RAD }; }
function toEcliptic(ra, dec, e) { return { l: turn(Math.atan2(sin(ra) * cos(e) + tan(dec) * sin(e), cos(ra)) / RAD), b: Math.asin(clamp(sin(dec) * cos(e) - cos(dec) * sin(e) * sin(ra), -1, 1)) / RAD }; }
function sunSpot(ms) {
  const T = dynamic(ms) / 36525, M = 357.52911 + 35999.05029 * T - .0001537 * T * T, e = .016708634 - .000042037 * T, C = (1.914602 - .004817 * T) * sin(M) + (.019993 - .000101 * T) * sin(2 * M) + .000289 * sin(3 * M);
  return { l: turn(280.46646 + 36000.76983 * T + .0003032 * T * T + C - .00569 - .00478 * sin(125.04 - 1934.136 * T)), b: 0, r: 1.000001018 * (1 - e * e) / (1 + e * cos(M + C)) };
}
// longitude and distance terms (D, M, M', F, longitude, distance), then latitude terms
const MOON_L = [0,0,1,0,6288774,-20905355, 2,0,-1,0,1274027,-3699111, 2,0,0,0,658314,-2955968, 0,0,2,0,213618,-569925, 0,1,0,0,-185116,48888, 0,0,0,2,-114332,-3149, 2,0,-2,0,58793,246158, 2,-1,-1,0,57066,-152138, 2,0,1,0,53322,-170733, 2,-1,0,0,45758,-204586, 0,1,-1,0,-40923,-129620, 1,0,0,0,-34720,108743, 0,1,1,0,-30383,104755, 2,0,0,-2,15327,10321, 0,0,1,2,-12528,0, 0,0,1,-2,10980,79661, 4,0,-1,0,10675,-34782, 0,0,3,0,10034,-23210, 4,0,-2,0,8548,-21636, 2,1,-1,0,-7888,24208, 2,1,0,0,-6766,30824, 1,0,-1,0,-5163,-8379, 1,1,0,0,4987,-16675, 2,-1,1,0,4036,-12831, 2,0,2,0,3994,-10445, 4,0,0,0,3861,-11650, 2,0,-3,0,3665,14403, 0,1,-2,0,-2689,-7003, 2,0,-1,2,-2602,0, 2,-1,-2,0,2390,10056, 1,0,1,0,-2348,6322, 2,-2,0,0,2236,-9884, 0,1,2,0,-2120,5751, 0,2,0,0,-2069,0, 2,-2,-1,0,2048,-4950, 2,0,1,-2,-1773,4130, 2,0,0,2,-1595,0, 4,-1,-1,0,1215,-3958, 0,0,2,2,-1110,0, 3,0,-1,0,-892,3258];
const MOON_B = [0,0,0,1,5128122, 0,0,1,1,280602, 0,0,1,-1,277693, 2,0,0,-1,173237, 2,0,-1,1,55413, 2,0,-1,-1,46271, 2,0,0,1,32573, 0,0,2,1,17198, 2,0,1,-1,9266, 0,0,2,-1,8822, 2,-1,0,-1,8216, 2,0,-2,-1,4324, 2,0,1,1,4200, 2,1,0,-1,-3359, 2,-1,-1,1,2463, 2,-1,0,1,2211, 2,-1,-1,-1,2065, 0,1,-1,-1,-1870, 4,0,-1,-1,1828, 0,1,0,1,-1794, 0,0,0,3,-1749, 0,1,-1,1,-1565, 1,0,0,1,-1491, 0,1,1,1,-1475, 0,1,1,-1,-1410, 0,1,0,-1,-1344, 1,0,0,-1,-1335, 0,0,3,1,1107, 4,0,0,-1,1021, 4,0,-1,1,833];
function moonSpot(ms) {
  const T = dynamic(ms) / 36525, L = 218.3164477 + 481267.88123421 * T - .0015786 * T * T, D = 297.8501921 + 445267.1114034 * T - .0018819 * T * T, M = 357.5291092 + 35999.0502909 * T, N = 134.9633964 + 477198.8675055 * T + .0087414 * T * T, F = 93.272095 + 483202.0175233 * T - .0036539 * T * T, E = 1 - .002516 * T;
  const A1 = 119.75 + 131.849 * T, A2 = 53.09 + 479264.29 * T, A3 = 313.45 + 481266.484 * T; let l = 3958 * sin(A1) + 1962 * sin(L - F) + 318 * sin(A2), r = 0, b = -2235 * sin(L) + 382 * sin(A3) + 175 * sin(A1 - F) + 175 * sin(A1 + F) + 127 * sin(L - N) - 115 * sin(L + N);
  for (let i = 0; i < MOON_L.length; i += 6) { const a = MOON_L[i] * D + MOON_L[i + 1] * M + MOON_L[i + 2] * N + MOON_L[i + 3] * F, k = E ** Math.abs(MOON_L[i + 1]); l += k * MOON_L[i + 4] * sin(a); r += k * MOON_L[i + 5] * cos(a); }
  for (let i = 0; i < MOON_B.length; i += 5) b += E ** Math.abs(MOON_B[i + 1]) * MOON_B[i + 4] * sin(MOON_B[i] * D + MOON_B[i + 1] * M + MOON_B[i + 2] * N + MOON_B[i + 3] * F);
  return { l: turn(L + l / 1e6 - .00478 * sin(125.04 - 1934.136 * T)), b: b / 1e6, km: 385000.56 + r / 1000 };
}
// semi-major axis, eccentricity, inclination, mean longitude, perihelion, node; each with its change per century
const ORBITS = { Mercury: [.38709927,.00000037,.20563593,.00001906,7.00497902,-.00594749,252.2503235,149472.67411175,77.45779628,.16047689,48.33076593,-.12534081], Venus: [.72333566,.0000039,.00677672,-.00004107,3.39467605,-.0007889,181.9790995,58517.81538729,131.60246718,.00268329,76.67984255,-.27769418], Earth: [1.00000261,.00000562,.01671123,-.00004392,-.00001531,-.01294668,100.46457166,35999.37244981,102.93768193,.32327364,0,0], Mars: [1.52371034,.00001847,.0933941,.00007882,1.84969142,-.00813131,-4.55343205,19140.30268499,-23.94362959,.44441088,49.55953891,-.29257343], Jupiter: [5.202887,-.00011607,.04838624,-.00013253,1.30439695,-.00183714,34.39644051,3034.74612775,14.72847983,.21252668,100.47390909,.20469106], Saturn: [9.53667594,-.0012506,.05386179,-.00050991,2.48599187,.00193609,49.95424423,1222.49362201,92.59887831,-.41897216,113.66242448,-.28867794], Uranus: [19.18916464,-.00196176,.04725744,-.00004397,.77263783,-.00242939,313.23810451,428.48202785,170.9542763,.40805281,74.01692503,.04240589], Neptune: [30.06992276,.00026291,.00859048,.00005105,1.77004347,.00035372,-55.12002969,218.45945325,44.96476227,-.32241464,131.78422574,-.00508664] };
const PLANETS = Object.keys(ORBITS).filter((name) => name !== "Earth");
function around(name, T) {
  const o = ORBITS[name], [a, e, I, L, w, n] = [0, 2, 4, 6, 8, 10].map((i) => o[i] + o[i + 1] * T), M = half(L - w); let E = M + e / RAD * sin(M); for (let i = 0; i < 8; i++) E -= (E - e / RAD * sin(E) - M) / (1 - e * cos(E));
  const x = a * (cos(E) - e), y = a * Math.sqrt(1 - e * e) * sin(E), p = w - n;
  return [(cos(p) * cos(n) - sin(p) * sin(n) * cos(I)) * x + (-sin(p) * cos(n) - cos(p) * sin(n) * cos(I)) * y, (cos(p) * sin(n) + sin(p) * cos(n) * cos(I)) * x + (-sin(p) * sin(n) + cos(p) * cos(n) * cos(I)) * y, sin(p) * sin(I) * x + cos(p) * sin(I) * y];
}
function planetSpot(name, ms) {
  const T = dynamic(ms) / 36525, earth = around("Earth", T); let far = 0, v, own; for (let i = 0; i < 2; i++) { own = around(name, T - far * .0057755 / 36525); v = own.map((x, k) => x - earth[k]); far = Math.hypot(...v); }
  const r = Math.hypot(...own), R = Math.hypot(...earth), i = Math.acos(clamp((r * r + far * far - R * R) / (2 * r * far), -1, 1)) / RAD, base = 5 * Math.log10(r * far);
  const L = Math.atan2(v[1], v[0]) / RAD, B = Math.atan2(v[2], Math.hypot(v[0], v[1])) / RAD, ring = Math.abs(sin(B) * cos(28.06) - cos(B) * sin(28.06) * sin(L - 169.5)); // how far Saturn's rings are open
  const mag = { Mercury: -.42 + .038 * i - .000273 * i * i + 2e-6 * i ** 3, Venus: -4.4 + .0009 * i + .000239 * i * i - 6.5e-7 * i ** 3, Mars: -1.52 + .016 * i, Jupiter: -9.4 + .005 * i, Saturn: -8.88 + .044 * i - 2.6 * ring + 1.25 * ring * ring, Uranus: -7.19, Neptune: -6.87 }[name] + base;
  return { l: turn(Math.atan2(v[1], v[0]) / RAD + 1.39697 * T), b: Math.atan2(v[2], Math.hypot(v[0], v[1])) / RAD, far, mag, lit: (1 + cos(i)) / 2 };
}
const starTime = (ms, lon) => { const d = days(ms), T = d / 36525; return turn(280.46061837 + 360.98564736629 * d + .000387933 * T * T + lon); };
function toSky(ra, dec, side, lat) { const h = side - ra, s = sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(h); return { alt: Math.asin(clamp(s, -1, 1)) / RAD, az: turn(Math.atan2(sin(h), cos(h) * sin(lat) - tan(dec) * cos(lat)) / RAD + 180) }; }
const lift = (alt) => alt > -2 ? 1.02 / tan(alt + 10.3 / (alt + 5.11)) / 60 : 0; // the air bends low light upward
// "name" is Sun, Moon or a planet. The answer is where to look from the place.
function look(name, ms, where) {
  const spot = name === "Sun" ? sunSpot(ms) : name === "Moon" ? moonSpot(ms) : planetSpot(name, ms), { ra, dec } = toEquator(spot.l, spot.b, tiltAt(days(ms) / 36525)), at = toSky(ra, dec, starTime(ms, where.lon), where.lat);
  if (name === "Moon") at.alt -= Math.asin(6378.14 / spot.km * cos(at.alt)) / RAD;
  at.true = at.alt; at.alt += lift(at.alt); return Object.assign(at, { ra, dec, spot });
}
const sunAlt = (ms, where) => look("Sun", ms, where).true;
const phase = (ms) => turn(moonSpot(ms).l - sunSpot(ms).l), lit = (p) => (1 - cos(p)) / 2;
const phaseName = (p) => ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"][p < 7 || p > 353 ? 0 : p < 83 ? 1 : p < 97 ? 2 : p < 173 ? 3 : p < 187 ? 4 : p < 263 ? 5 : p < 277 ? 6 : 7];
const between = (a, b) => Math.acos(clamp(sin(a.true) * sin(b.true) + cos(a.true) * cos(b.true) * cos(a.az - b.az), -1, 1)) / RAD;

/* ---------- finding moments ---------- */
// All times in [from, to] when f crosses zero, as [ms, rising].
function crossings(f, from, to, step) { const out = []; let a = from, fa = f(a); while (a < to) { const b = Math.min(to, a + step), fb = f(b); if ((fa < 0) !== (fb < 0)) { let lo = a, hi = b; for (let i = 0; i < 26 && hi - lo > 500; i++) { const mid = (lo + hi) / 2; ((f(mid) < 0) === (fa < 0)) ? lo = mid : hi = mid; } out.push([hi, fa < 0]); } a = b; fa = fb; } return out; }
// Rise, set and highest point of a body between two moments. "name" may also be a function that gives an altitude.
function riseSet(name, from, to, where) {
  const edge = name === "Moon" || name === "Sun" ? .833 : .567, f = typeof name === "function" ? (ms) => name(ms) + edge : (ms) => look(name, ms, where).true + edge, out = { rise: null, set: null, noon: from, top: -99 };
  for (const [ms, up] of crossings(f, from, to, 9e5)) out[up ? "rise" : "set"] ??= ms;
  for (let ms = from; ms <= to; ms += 12e5) { const v = f(ms); if (v > out.top) { out.top = v; out.noon = ms; } }
  let lo = out.noon - 12e5, hi = out.noon + 12e5; while (hi - lo > 2e3) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; f(a) < f(b) ? lo = a : hi = b; } out.noon = (lo + hi) / 2; out.top = f(out.noon) - edge; return out;
}
const hitLongitude = (goal, from, to) => crossings((ms) => half(sunSpot(ms).l - goal), from, to, DAY).filter(([ms, up]) => up && Math.abs(half(sunSpot(ms).l - goal)) < 1).map(([ms]) => ms);
const hitPhase = (goal, from, to) => crossings((ms) => half(phase(ms) - goal), from, to, DAY).filter(([ms, up]) => up && Math.abs(half(phase(ms) - goal)) < 2).map(([ms]) => ms);
const best = (f, from, to, step) => { let top = -Infinity, at = from; for (let ms = from; ms <= to; ms += step) { const v = f(ms); if (v > top) { top = v; at = ms; } } let lo = at - step, hi = at + step; while (hi - lo > 1e3) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; f(a) > f(b) ? hi = b : lo = a; } return (lo + hi) / 2; };
// How much of the Sun's width and area the Moon hides, seen from a place.
function cover(ms, where) {
  const s = look("Sun", ms, where), m = look("Moon", ms, where), rs = .26656 / s.spot.r, top = m.spot.km - 6378.14 * sin(m.true), rm = Math.asin(1737.4 / top) / RAD, d = between(s, m);
  let area = 0; if (d < rs + rm) { if (d <= Math.abs(rs - rm)) area = rm >= rs ? 1 : rm * rm / rs / rs; else { const a = Math.acos((d * d + rs * rs - rm * rm) / (2 * d * rs)), b = Math.acos((d * d + rm * rm - rs * rs) / (2 * d * rm)); area = (rs * rs * (a - Math.sin(2 * a) / 2) + rm * rm * (b - Math.sin(2 * b) / 2)) / (Math.PI * rs * rs); } }
  return { d, area, rs, rm, alt: s.true, near: rs + rm - d };
}
function solarEclipse(newMoon, where) {
  const b = Math.abs(moonSpot(newMoon).b); if (b > 1.58) return null;
  const peak = best((ms) => cover(ms, where).near, newMoon - 3 * 36e5, newMoon + 3 * 36e5, 6e5), here = cover(peak, where);
  let best_ = here.alt > -.8 && here.area > 0 ? { ms: peak, area: here.area } : null;
  if (!best_ && here.area > 0) for (let ms = peak - 72e5; ms <= peak + 72e5; ms += 12e4) { const c = cover(ms, where); if (c.alt > -.8 && c.area > (best_?.area || 0)) best_ = { ms, area: c.area }; }
  const s = sunSpot(newMoon), m = moonSpot(newMoon), gamma = Math.abs(sin(m.b) * m.km / 6378.14), size = Math.asin(1737.4 / (m.km - 6378 * Math.sqrt(Math.max(0, 1 - gamma * gamma)))) / RAD / (.26656 / s.r);
  if (gamma > 1.55) return null; return { at: newMoon, kind: gamma > 1.0 ? "Partial" : size > 1 ? "Total" : "Annular", here: best_ };
}
function lunarEclipse(full) {
  const f = (ms) => { const s = sunSpot(ms), m = moonSpot(ms); return -Math.hypot(half(m.l - s.l - 180) * cos(m.b), m.b); }, peak = best(f, full - 4 * 36e5, full + 4 * 36e5, 6e5), d = -f(peak), m = moonSpot(peak), s = sunSpot(peak), par = Math.asin(6378.14 / m.km) / RAD, sun = .26656 / s.r, umbra = 1.02 * (par + .00244 - sun), pen = 1.02 * (par + .00244 + sun), r = Math.asin(1737.4 / m.km) / RAD, deep = (umbra + r - d) / (2 * r);
  if (d > pen + r) return null; return { at: peak, kind: deep >= 1 ? "Total" : deep > 0 ? "Partial" : "Faint", deep, pen: (pen + r - d) / (2 * r) };
}
// How far the Moon is inside the Earth's shadow now: 0 outside, 1 fully in.
function shadow(ms) { const p = phase(ms); if (Math.abs(p - 180) > 3) return 0; const s = sunSpot(ms), m = moonSpot(ms), d = Math.hypot(half(m.l - s.l - 180), m.b), par = Math.asin(6378.14 / m.km) / RAD, umbra = 1.02 * (par - .26656 / s.r), r = Math.asin(1737.4 / m.km) / RAD; return clamp((umbra + r - d) / (2 * r), 0, 1); }
