const $ = (id) => document.getElementById(id), KEY = "ot2.flag.v2";
const COLORS = ["#c8102e", "#e8590c", "#f7c325", "#1f7a3d", "#0a9b8e", "#5bb0e3", "#0b3d91", "#141b4d", "#6a1b78", "#ffffff", "#f1e3c3", "#111111"];
/* ---------- patterns: colour slots a, b, c on a W by H field ---------- */
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`, poly = (points, c) => `<polygon points="${points.map((p) => p.join(",")).join(" ")}" fill="${c}"/>`;
const stripes = (n, W, H, colors, across) => Array.from({ length: n }, (_, i) => across ? rect(0, i * H / n, W, H / n + .5, colors[i % colors.length]) : rect(i * W / n, 0, W / n + .5, H, colors[i % colors.length])).join("");
const PATTERNS = {
  plain: [1, (W, H, a) => rect(0, 0, W, H, a)],
  halves: [2, (W, H, a, b) => stripes(2, W, H, [a, b], 1)],
  sides: [2, (W, H, a, b) => stripes(2, W, H, [a, b])],
  bands: [3, (W, H, a, b, c) => stripes(3, W, H, [a, b, c], 1)],
  pales: [3, (W, H, a, b, c) => stripes(3, W, H, [a, b, c])],
  middle: [2, (W, H, a, b) => rect(0, 0, W, H, a) + rect(0, H / 4, W, H / 2, b)],
  pale: [2, (W, H, a, b) => rect(0, 0, W, H, a) + rect(W / 4, 0, W / 2, H, b)],
  edged: [3, (W, H, a, b, c) => rect(0, 0, W, H, a) + rect(0, H * .3, W, H * .4, b) + rect(0, H * .36, W, H * .28, c)],
  many: [2, (W, H, a, b) => stripes(9, W, H, [a, b], 1)],
  canton: [3, (W, H, a, b, c) => stripes(13, W, H, [a, b], 1) + rect(0, 0, W * .42, H * 7 / 13, c)],
  corner: [2, (W, H, a, b) => rect(0, 0, W, H, a) + rect(0, 0, W / 2, H / 2, b)],
  nordic: [3, (W, H, a, b, c) => rect(0, 0, W, H, a) + rect(W * .28, 0, H * .25, H, b) + rect(0, H * .375, W, H * .25, b) + rect(W * .28 + H * .0625, 0, H * .125, H, c) + rect(0, H * .4375, W, H * .125, c)],
  cross: [2, (W, H, a, b) => rect(0, 0, W, H, a) + rect(W / 2 - H * .1, 0, H * .2, H, b) + rect(0, H * .4, W, H * .2, b)],
  saltire: [2, (W, H, a, b) => rect(0, 0, W, H, a) + `<path d="M0 0L${W} ${H}M${W} 0L0 ${H}" stroke="${b}" stroke-width="${H * .2}"/>`],
  union: [3, (W, H, a, b, c) => rect(0, 0, W, H, a) + `<path d="M0 0L${W} ${H}M${W} 0L0 ${H}" stroke="${b}" stroke-width="${H * .2}"/><path d="M0 0L${W} ${H}M${W} 0L0 ${H}" stroke="${c}" stroke-width="${H * .07}"/><path d="M${W / 2} 0V${H}M0 ${H / 2}H${W}" stroke="${b}" stroke-width="${H * .333}"/><path d="M${W / 2} 0V${H}M0 ${H / 2}H${W}" stroke="${c}" stroke-width="${H * .2}"/>`],
  hoist: [3, (W, H, a, b, c) => stripes(2, W, H, [a, b], 1) + poly([[0, 0], [H * .8, H / 2], [0, H]], c)],
  hoist3: [4, (W, H, a, b, c, d) => stripes(3, W, H, [a, b, c], 1) + poly([[0, 0], [H * .8, H / 2], [0, H]], d)],
  pall: [4, (W, H, a, b, c, d) => stripes(2, W, H, [a, b], 1) + `<path d="M0 0L${W * .4} ${H / 2}L0 ${H}M${W * .4} ${H / 2}H${W}" fill="none" stroke="${c}" stroke-width="${H * .24}"/>` + poly([[0, H * .17], [W * .27, H / 2], [0, H * .83]], d)],
  bend: [2, (W, H, a, b) => rect(0, 0, W, H, a) + poly([[W, 0], [W, H], [0, H]], b)],
  sash: [3, (W, H, a, b, c) => rect(0, 0, W, H, a) + poly([[W, 0], [W, H], [0, H]], b) + `<path d="M${-H * .2} ${H * 1.13}L${W + H * .2} ${-H * .13}" stroke="${c}" stroke-width="${H * .24}"/>`],
  chevrons: [3, (W, H, a, b, c) => rect(0, 0, W, H, a) + poly([[0, 0], [W * .28, 0], [W * .62, H / 2], [W * .28, H], [0, H]], b) + poly([[0, 0], [W * .05, 0], [W * .39, H / 2], [W * .05, H], [0, H]], c)],
  quarters: [4, (W, H, a, b, c, d) => rect(0, 0, W / 2, H / 2, a) + rect(W / 2, 0, W / 2, H / 2, b) + rect(0, H / 2, W / 2, H / 2, c) + rect(W / 2, H / 2, W / 2, H / 2, d)],
  rays: [2, (W, H, a, b) => rect(0, 0, W, H, a) + Array.from({ length: 12 }, (_, i) => { const at = (t) => [W / 2 + Math.cos(t) * W * 1.2, H / 2 + Math.sin(t) * W * 1.2]; return poly([[W / 2, H / 2], at((i * 2 - .5) * Math.PI / 12), at((i * 2 + .5) * Math.PI / 12)], b); }).join("")],
  diamond: [2, (W, H, a, b) => rect(0, 0, W, H, a) + poly([[W * .08, H / 2], [W / 2, H * .1], [W * .92, H / 2], [W / 2, H * .9]], b)],
};
/* ---------- emblems, drawn in a 100 by 100 box round 0,0 ---------- */
const star = (points, inner, turn = -90) => "M" + Array.from({ length: points * 2 }, (_, i) => { const r = i % 2 ? inner : 48, t = (turn + i * 180 / points) * Math.PI / 180; return `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`; }).join("L") + "Z";
const ring = (r, x = 0, y = 0) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const EMBLEMS = {
  star: star(5, 18.3), star6: star(6, 27.7), star7: star(7, 24), star4: star(4, 14), disc: ring(46),
  crescent: "M18 -43A46 46 0 1 0 18 43A36 36 0 1 1 18 -43Z", moonstar: "M4 -43A44 44 0 1 0 4 43A35 35 0 1 1 4 -43Z" + "M30 -15L33.900 -5.300L44.300 -4.600L36.300 2L38.800 12.100L30 6.600L21.200 12.100L23.700 2L15.700 -4.600L26.100 -5.300Z",
  sun: star(16, 30) + ring(0), rings: ring(46) + "M-34 0a34 34 0 1 1 68 0a34 34 0 1 1 -68 0Z" + ring(20),
  cross: "M-15 -46H15V-15H46V15H15V46H-15V15H-46V-15H-15Z", tree: "M0 -48L22 -16H12L30 10H17L38 36H7V48H-7V36H-38L-17 10H-30L-12 -16H-22Z", mountain: "M-49 36L-16 -28L2 4L14 -14L49 36Z",
  wave: "M-49 -8C-32 -34 -17 -34 0 -8S32 18 49 -8V12C32 38 17 38 0 12S-32 -14 -49 12Z", leaf: "M0 -48C34 -22 32 18 4 32V48H-4V32C-32 18 -34 -22 0 -48Z",
  wheel: ring(47) + "M-39 0a39 39 0 1 1 78 0a39 39 0 1 1 -78 0Z" + Array.from({ length: 12 }, (_, i) => { const t = i * Math.PI / 6, c = Math.cos(t), s = Math.sin(t); return `M${(-s * 1.5).toFixed(1)} ${(c * 1.5).toFixed(1)}L${(c * 40 - s * 1.5).toFixed(1)} ${(s * 40 + c * 1.5).toFixed(1)}L${(c * 40 + s * 1.5).toFixed(1)} ${(s * 40 - c * 1.5).toFixed(1)}L${(s * 1.5).toFixed(1)} ${(-c * 1.5).toFixed(1)}Z`; }).join(""),
  bird: "M-49 -20C-26 -30 -12 -22 -4 -8C6 -30 26 -40 49 -36C38 -26 32 -14 24 -2C18 10 8 18 -2 22L8 38L-8 34L-14 22C-26 18 -30 4 -20 -4C-26 -14 -38 -18 -49 -20Z",
};
const PRESETS = [
  { pattern: "pales", colors: ["#0b3d91", "#ffffff", "#c8102e"] }, { pattern: "nordic", colors: ["#0b3d91", "#f7c325", "#f7c325"] }, { pattern: "nordic", colors: ["#c8102e", "#ffffff", "#141b4d"] }, { pattern: "plain", colors: ["#ffffff"], layers: [["disc", "#c8102e", 60]] },
  { pattern: "bands", colors: ["#111111", "#c8102e", "#f7c325"] }, { pattern: "saltire", colors: ["#0b3d91", "#ffffff"] }, { pattern: "hoist", colors: ["#ffffff", "#c8102e", "#0b3d91"] }, { pattern: "bands", colors: ["#1f7a3d", "#ffffff", "#e8590c"] },
  { pattern: "plain", colors: ["#c8102e"], layers: [["moonstar", "#ffffff", 58, 45, 50]] }, { pattern: "union", colors: ["#141b4d", "#ffffff", "#c8102e"] }, { pattern: "diamond", colors: ["#1f7a3d", "#f7c325"], layers: [["disc", "#0b3d91", 38]] }, { pattern: "canton", colors: ["#c8102e", "#ffffff", "#141b4d"], layers: [["star", "#ffffff", 34, 13, 18]] },
];
const RATIOS = ["3:2", "2:1", "5:3", "4:3", "1:1"];

const blank = { ratio: "3:2", pattern: "nordic", colors: ["#1f7a3d", "#f1e3c3", "#c8102e", "#141b4d"], layers: [] };
let flag = blank; try { const old = JSON.parse(localStorage.getItem(KEY)); if (PATTERNS[old?.pattern] && old.colors?.length === 4) flag = old; } catch { /* start fresh */ }
let past = [], slot = 0, view = "fly", waving;
const clone = (value) => JSON.parse(JSON.stringify(value));
const remember = () => { past.push(clone(flag)); if (past.length > 60) past.shift(); };
const size = () => { const [w, h] = flag.ratio.split(":").map(Number); return [600 * w / h, 600]; };
function emblem(layer, W, H) {
  const s = H * layer.size / 100, x = W * layer.x / 100, y = H * layer.y / 100, t = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${layer.turn || 0})`;
  return layer.image ? `<image href="${layer.image}" x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" transform="${t}"/>` : `<path d="${EMBLEMS[layer.shape]}" fill="${layer.color}" fill-rule="evenodd" transform="${t} scale(${(s / 100).toFixed(4)})"/>`;
}
const drawing = (f = flag, W = size()[0], H = size()[1], attrs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" ${attrs}>${PATTERNS[f.pattern][1](W, H, ...f.colors)}${(f.layers || []).map((layer) => emblem(layer, W, H)).join("")}</svg>`;

/* ---------- the cloth: thin columns of the flat flag, each lifted and shaded by a travelling wave ---------- */
const cloth = $("cloth"), g = cloth.getContext("2d"), sheet = document.createElement("canvas"); let seq = 0;
function asImage(W, H) { return new Promise((done, fail) => { const image = new Image(); image.onload = () => done(image); image.onerror = fail; image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(drawing(flag, ...size(), `width="${W}" height="${H}"`)); }); }
async function weave() {
  const mine = ++seq, [W, H] = size(), room = $("mast").getBoundingClientRect(), scale = Math.min((room.width * .84) / W, (room.height * .66) / (H * 1.16)), dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(W * scale * dpr), h = Math.round(H * scale * dpr);
  if (w < 20) return;
  const image = await asImage(w, h); if (mine !== seq) return;
  sheet.width = w; sheet.height = h; sheet.getContext("2d").drawImage(image, 0, 0, w, h);
  cloth.width = w; cloth.height = Math.round(h * 1.16); cloth.style.width = `${w / dpr}px`; cloth.style.height = `${cloth.height / dpr}px`; if (matchMedia("(prefers-reduced-motion: reduce)").matches || !waving) wave(900);
}
function wave(now) {
  waving = view === "fly" && requestAnimationFrame(wave); if (!sheet.width || view !== "fly") return;
  const { width: w, height: h } = sheet, step = Math.max(2, Math.round(w / 300)), t = now / 620; g.clearRect(0, 0, cloth.width, cloth.height);
  const lift = (u) => (Math.sin(u * 7.2 - t) * .045 + Math.sin(u * 13 - t * 1.6 + 1) * .013) * Math.min(1, u * 2.4) + u * .02;
  for (let x = 0; x < w; x += step) {
    const u = x / w, y = h * .055 + lift(u) * h, slope = (lift(u + .012) - lift(u)) / .012;
    g.drawImage(sheet, x, 0, step, h, x, y, step + .6, h);
    const shade = slope * .62; g.fillStyle = shade > 0 ? `rgba(8,22,40,${Math.min(.34, shade)})` : `rgba(255,255,255,${Math.min(.26, -shade * .7)})`; g.fillRect(x, y, step + (shade > 0 ? 0 : 0), h);
  }
}

/* ---------- panel ---------- */
const button = (inner, label, click, pressed) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = inner; b.title = label; b.setAttribute("aria-label", label); if (pressed !== undefined) b.setAttribute("aria-pressed", pressed); b.onclick = click; return b; };
const change = (edit) => { remember(); edit(); draw(); };
function draw(panel = true) {
  try { localStorage.setItem(KEY, JSON.stringify(flag)); } catch { /* a large image will not fit */ }
  if (view === "fly") weave(); else $("flat").innerHTML = drawing(flag, ...size(), `width="${size()[0]}"`);
  $("undo").disabled = !past.length; if (!panel) return;
  $("patterns").replaceChildren(...Object.keys(PATTERNS).map((name) => button(drawing({ pattern: name, colors: flag.colors }, 90, 60), name, () => change(() => { flag.pattern = name; slot = Math.min(slot, PATTERNS[name][0] - 1); }), flag.pattern === name)));
  const used = PATTERNS[flag.pattern][0];
  $("colors").replaceChildren(...flag.colors.slice(0, used).map((color, i) => { const label = document.createElement("label"), input = document.createElement("input"); label.className = i === slot ? "is-on" : ""; input.type = "color"; input.value = color; input.setAttribute("aria-label", `Color ${i + 1}`); input.onpointerdown = () => { slot = i; document.querySelectorAll(".colors label").forEach((other, n) => other.classList.toggle("is-on", n === i)); }; input.onclick = remember; input.oninput = () => { flag.colors[i] = input.value; draw(false); }; input.onchange = () => draw(); label.append(input); return label; }));
  $("palette").replaceChildren(...COLORS.map((color) => { const b = button("", `Use ${color}`, () => change(() => { flag.colors[slot] = color; slot = (slot + 1) % used; })); b.style.background = color; if (color === "#ffffff") b.style.boxShadow = "inset 0 0 0 1px #b9c4cb"; return b; }));
  $("emblems").replaceChildren(...Object.entries(EMBLEMS).map(([name, path]) => button(`<svg viewBox="-50 -50 100 100"><path d="${path}" fill="currentColor" fill-rule="evenodd"/></svg>`, `Add ${name}`, () => change(() => flag.layers.push({ shape: name, color: contrast(), size: 50, x: 50, y: 50, turn: 0 })))));
  $("layers").replaceChildren(...flag.layers.map((layer, i) => {
    const row = document.createElement("div"); row.className = "layer";
    row.innerHTML = `${layer.image ? `<img src="${layer.image}" alt="">` : `<svg viewBox="-50 -50 100 100"><path d="${EMBLEMS[layer.shape]}" fill="currentColor" fill-rule="evenodd"/></svg>`}<span>${layer.image ? "Your image" : ""}</span>${layer.image ? "<i></i>" : `<input type="color" value="${layer.color}" aria-label="Emblem color">`}<button type="button" aria-label="Remove emblem">×</button><div class="slides">${[["Size", "size", 5, 140], ["Turn", "turn", -180, 180], ["Across", "x", 0, 100], ["Down", "y", 0, 100]].map(([name, key, min, max]) => `<label for="l${i}${key}">${name}</label><input id="l${i}${key}" data-key="${key}" type="range" min="${min}" max="${max}" value="${layer[key] || 0}">`).join("")}</div>`;
    row.querySelector("button").onclick = () => change(() => flag.layers.splice(i, 1));
    const tint = row.querySelector("input[type=color]"); if (tint) { tint.onclick = remember; tint.oninput = () => { layer.color = tint.value; draw(false); }; }
    row.querySelectorAll("[data-key]").forEach((slide) => { slide.onpointerdown = remember; slide.oninput = () => { layer[slide.dataset.key] = +slide.value; draw(false); }; }); return row;
  }));
  if (flag.layers.length) { const note = document.createElement("p"); note.className = "note"; note.textContent = "In the flat view you can drag emblems."; $("layers").append(note); }
  $("ratios").replaceChildren(...RATIOS.map((ratio) => { const b = button(ratio, `Shape ${ratio}`, () => change(() => flag.ratio = ratio), flag.ratio === ratio); return b; }));
}
const light = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };
const contrast = () => light(flag.colors[0]) > .55 ? "#141b4d" : "#ffffff";
const fromPreset = ({ pattern, colors, layers = [] }) => ({ ratio: flag.ratio, pattern, colors: [...colors, ...blank.colors].slice(0, 4), layers: layers.map(([shape, color, size, x = 50, y = 50]) => ({ shape, color, size, x, y, turn: 0 })) });
$("presets").replaceChildren(...PRESETS.map((preset) => button(drawing(fromPreset(preset), 90, 60), "Start from this", () => change(() => flag = fromPreset(preset)))));
function surprise() {
  const pick = (list) => list[Math.floor(Math.random() * list.length)], metal = COLORS.filter((c) => light(c) > .62), deep = COLORS.filter((c) => light(c) <= .62), names = Object.keys(PATTERNS), colors = [];
  let dark = Math.random() < .6; while (colors.length < 4) { const color = pick(dark ? deep : metal); if (!colors.includes(color)) { colors.push(color); dark = !dark; } }
  flag = { ratio: flag.ratio, pattern: pick(names), colors, layers: [] };
  if (Math.random() < .55 && !["union", "canton", "many"].includes(flag.pattern)) { const [, center] = [0, ["hoist", "hoist3", "nordic", "corner"].includes(flag.pattern) ? [flag.pattern === "corner" ? 25 : 18, flag.pattern === "corner" ? 25 : 50, 26] : [50, 50, pick([34, 42, 50])]], color = pick(["#ffffff", "#f7c325", "#111111", "#c8102e", "#141b4d"].filter((c) => !colors.slice(0, PATTERNS[flag.pattern][0]).includes(c))); flag.layers = [{ shape: pick(Object.keys(EMBLEMS)), color, size: center[2], x: center[0], y: center[1], turn: 0 }]; }
}
$("surprise").onclick = () => change(surprise);
$("undo").onclick = () => { if (past.length) { flag = past.pop(); draw(); } };
addEventListener("keydown", (event) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") { event.preventDefault(); $("undo").click(); } });
$("view").onclick = (event) => { const next = event.target.dataset.view; if (!next || next === view) return; view = next; for (const b of $("view").children) b.setAttribute("aria-pressed", b.dataset.view === view); $("mast").classList.toggle("is-flat", view === "flat"); $("flat").hidden = view !== "flat"; cloth.hidden = view === "flat"; if (view === "fly") waving = requestAnimationFrame(wave); draw(); };
$("flat").onpointerdown = (event) => {
  const svg = $("flat").querySelector("svg"), box = svg.getBoundingClientRect(), at = (e) => [(e.clientX - box.left) / box.width * 100, (e.clientY - box.top) / box.height * 100], [x, y] = at(event), aspect = box.width / box.height;
  const layer = [...flag.layers].reverse().find((l) => Math.hypot((l.x - x) * aspect, l.y - y) < l.size / 2 + 2); if (!layer) return; event.preventDefault(); remember(); const dx = layer.x - x, dy = layer.y - y;
  const move = (e) => { const [nx, ny] = at(e); for (const [key, value] of [["x", nx + dx], ["y", ny + dy]]) layer[key] = Math.abs(value - 50) < 1.2 ? 50 : Math.max(0, Math.min(100, value)); draw(false); }, up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); draw(); }; addEventListener("pointermove", move); addEventListener("pointerup", up);
};
$("upload").onchange = async (event) => { const file = event.target.files[0]; event.target.value = ""; if (!file) return; const image = new Image(); image.src = URL.createObjectURL(file); try { await image.decode(); } catch { return; } const c = document.createElement("canvas"), k = Math.min(1, 700 / Math.max(image.width, image.height)), s = Math.round(Math.max(image.width, image.height) * k); c.width = c.height = s; c.getContext("2d").drawImage(image, (s - image.width * k) / 2, (s - image.height * k) / 2, image.width * k, image.height * k); change(() => flag.layers.push({ image: c.toDataURL("image/png"), size: 55, x: 50, y: 50, turn: 0 })); };
const save = (href, name) => { const link = document.createElement("a"); link.href = href; link.download = name; link.click(); };
$("svg").onclick = () => save(URL.createObjectURL(new Blob([drawing()], { type: "image/svg+xml" })), "flag.svg");
$("png").onclick = async () => { const [W, H] = size(), c = document.createElement("canvas"); c.width = W * 2; c.height = H * 2; c.getContext("2d").drawImage(await asImage(c.width, c.height), 0, 0, c.width, c.height); save(c.toDataURL("image/png"), "flag.png"); };
new ResizeObserver(() => view === "fly" && weave()).observe($("mast"));
draw(); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) waving = requestAnimationFrame(wave);
