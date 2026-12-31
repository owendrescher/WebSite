// A flag on a pole, moving in the wind. The picture is cut into thin upright strips,
// each one shifted along a wave that grows away from the pole, then shaded by its slope.
const pictures = new Map();
function picture(code) {
  if (!pictures.has(code)) pictures.set(code, (async () => {
    const f = byCode.get(code), ratio = f.ratio; if (f.cc) { let img; for (let n = 0; ; n++) { img = new Image(); img.referrerPolicy = "no-referrer"; img.src = srcOf(f); try { await img.decode(); break; } catch (e) { if (n > 1) throw e; await new Promise((r) => setTimeout(r, [2500, 9000][n])); } } const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext("2d").drawImage(img, 0, 0); return c; } let svg = await (await fetch(`flags/${code}.svg`)).text();
    svg = svg.replace(/<svg[^>]*>/, (tag) => { const box = /viewBox/.test(tag) ? "" : ` viewBox="0 0 ${parseFloat(/\swidth="([\d.]+)/.exec(tag)?.[1] || 900)} ${parseFloat(/\sheight="([\d.]+)/.exec(tag)?.[1] || 600)}"`; return tag.replace(/\s(width|height)="[^"]*"/g, "").replace(/\/?>$/, `${box} width="${Math.round(640 * ratio)}" height="640">`); });
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })), img = new Image(); img.src = url; await img.decode();
    const c = document.createElement("canvas"); c.width = Math.round(640 * ratio); c.height = 640; c.getContext("2d").drawImage(img, 0, 0, c.width, 640); URL.revokeObjectURL(url); return c;
  })().catch((e) => { pictures.delete(code); throw e; }));
  return pictures.get(code);
}
const calm = matchMedia("(prefers-reduced-motion: reduce)");
class Cloth {
  constructor(canvas) { this.el = canvas; this.g = canvas.getContext("2d"); this.now = null; this.rise = 1; this.wind = 1; this.t0 = performance.now(); this.draw = this.draw.bind(this); requestAnimationFrame(this.draw); }
  async show(code) { this.code = code; let img; try { img = await picture(code); } catch { if (this.code === code) this.el.parentElement?.classList.add("lost"); return; } if (this.code !== code) return; this.el.parentElement?.classList.remove("lost"); this.now = img; this.start = performance.now(); }
  cheer() { this.wind = 2.1; }
  draw(t) {
    if (!this.el.isConnected) return;
    requestAnimationFrame(this.draw); const { el, g } = this, dpr = Math.min(2, devicePixelRatio || 1), W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
    if (el.width !== Math.round(W * dpr) || el.height !== Math.round(H * dpr)) { el.width = Math.round(W * dpr); el.height = Math.round(H * dpr); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, el.width, el.height); if (!this.now) return; g.scale(dpr, dpr);
    const img = this.now, ratio = img.width / img.height, sway = Math.min(22, H * .05), h = Math.min(H - sway * 2.4, (W - 6) / ratio), w = h * ratio, top0 = sway * 1.1;
    this.wind += (1 - this.wind) * .02; const s = calm.matches ? 0 : (t - this.t0) / 1000, up = calm.matches ? 1 : Math.min(1, (t - this.start) / 420), drop = (1 - (1 - (1 - up) ** 3)) * H * .55; g.globalAlpha = Math.min(1, up * 1.6);
    const step = 2, k = 7.2 / Math.max(w, 260); let slope = [];
    for (let x = 0; x < w; x += step) {
      const far = x / w, reach = Math.min(1, far * 1.5) ** .8, a = k * x - s * 3.1, y = (Math.sin(a) * .7 + Math.sin(a * 1.9 + 1.3) * .22) * sway * reach * this.wind, tilt = (Math.cos(a) * .7 + Math.cos(a * 1.9 + 1.3) * .42) * reach * this.wind;
      const n = Math.min(step, w - x); g.drawImage(img, x / w * img.width, 0, Math.max(1, n / w * img.width), img.height, x, top0 + y + drop, n + .6, h); slope.push([x, tilt]);
    }
    g.globalCompositeOperation = "source-atop"; for (const [x, v] of slope) { g.fillStyle = v > 0 ? `rgba(255,255,255,${Math.min(.3, v * .2)})` : `rgba(8,20,34,${Math.min(.34, -v * .24)})`; g.fillRect(x, 0, step + .3, H); } g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  }
}
