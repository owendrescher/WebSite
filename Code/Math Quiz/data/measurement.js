/* Shapes and measurement */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* ---------- helpers ---------- */
  const F = (n, d) => R`\frac{${n}}{${d}}`;
  const N = (x, k = 6) => f.num(x, k);
  const th = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "{,}");
  const th2 = (x) => { const [a, b] = N(x).split("."); return th(a) + (b ? "." + b : ""); };
  const SQ = (u) => R`\text{ ${u}}^2`, CU = (u) => R`\text{ ${u}}^3`;
  const NAMES = ["Ana", "Ben", "Cleo", "Dev", "Ella", "Finn", "Gia", "Hugo", "Ivy", "Jack", "Kira", "Leo"];
  /* fig.shape with no vertex names and some room at the sides for labels */
  const sh = (o, pad = 0.16) => {
    const ks = Object.keys(o.pts), xs = ks.map((k) => o.pts[k][0]), ys = ks.map((k) => o.pts[k][1]), a = Math.min(...xs), b = Math.max(...xs), y = Math.min(...ys), p = (b - a) * pad;
    return fig.shape({ w: 330, h: 190, ...o, pts: { ...o.pts, "#": [a - p, y], "%": [b + p, y] }, hide: ks.concat("#", "%") });
  };
  const rect = (w, h, lw, lh, o = {}) => sh({ pts: { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] }, polys: ["ABCD"], sides: { AB: lw, BC: "    " + lh }, right: o.right === false ? [] : ["ABC"], ...o });
  const ell = (W, H, w, h, s) => sh({ pts: { A: [0, 0], B: [W, 0], C: [W, H - h], D: [W - w, H - h], E: [W - w, H], F: [0, H] }, polys: ["ABCDEF"], sides: s });
  /* shoelace area and perimeter of a polygon, used as independent checks */
  const shoe = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
  const around = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + Math.hypot(a[0] - b[0], a[1] - b[1]); }, 0);
  const ring = (r, n = 40000) => [2 * n * r * Math.sin(Math.PI / n), 0.5 * n * r * r * Math.sin((2 * Math.PI) / n)]; // many-sided polygon: circumference, area
  const piA = (n, d = 1) => { const [a, b] = f.fr(n, d).split("/"); return (a === "1" ? "" : a + "*") + "pi" + (b ? "/" + b : ""); };
  const piT = (n, d = 1) => { const [a, b] = f.fr(n, d).split("/"); return b ? F((a === "1" ? "" : a) + R`\pi`, b) : (a === "1" ? "" : a) + R`\pi`; };
  const circ = (lab, o = {}) => { const it = [P.circle(110, 92, 74, { c: 1, fill: true }), P.dot(110, 92, "", { r: 3 })]; if (o.d) it.push(P.line(36, 92, 184, 92, { c: 2 }), P.text(110, 79, lab, {})); else if (lab) it.push(P.line(110, 92, 184, 92, { c: 2 }), P.text(147, 79, lab, {})); return fig.draw(220, 184, it, "Circle"); };
  /* box drawn at a slant: front width w, height h, depth d, with labels */
  const box = (w, h, d, lw, lh, ld, o = {}) => {
    const k = Math.min(190 / (w + d * 0.5), 118 / (h + d * 0.4)), W = w * k, H = h * k, dx = d * k * 0.5, dy = d * k * 0.4, x = 46, y = 18 + dy, L = { c: 1, w: 1.8 };
    const it = [P.poly([[x, y], [x + W, y], [x + W, y + H], [x, y + H]], { c: 1, fill: true }), P.poly([[x, y], [x + dx, y - dy], [x + W + dx, y - dy], [x + W, y]], L), P.poly([[x + W, y], [x + W + dx, y - dy], [x + W + dx, y + H - dy], [x + W, y + H]], L)];
    if (o.water) { const q = y + H * (1 - o.water); it.push(P.line(x, q, x + W, q, { c: 3, w: 2 }), P.line(x + W, q, x + W + dx, q - dy, { c: 3, w: 2 })); }
    if (o.cubes) { for (let i = 1; i < w; i++) it.push(P.line(x + i * k, y, x + i * k, y + H, { c: 1, w: 1 }), P.line(x + i * k, y, x + i * k + dx, y - dy, { c: 1, w: 1 })); for (let j = 1; j < h; j++) it.push(P.line(x, y + j * k, x + W, y + j * k, { c: 1, w: 1 }), P.line(x + W, y + j * k, x + W + dx, y + j * k - dy, { c: 1, w: 1 })); for (let m = 1; m < d; m++) { const a = (dx * m) / d, b = (dy * m) / d; it.push(P.line(x + a, y - b, x + W + a, y - b, { c: 1, w: 1 }), P.line(x + W + a, y - b, x + W + a, y + H - b, { c: 1, w: 1 })); } }
    if (lw) it.push(P.text(x + W / 2, y + H + 14, lw, {}));
    if (lh) it.push(P.text(x - 22, y + H / 2, lh, {}));
    if (ld) it.push(P.text(x + W + dx / 2 + 10, y + H - dy / 2 + 11, ld, { anchor: "start" }));
    return fig.draw(Math.max(300, x + W + dx + 66), y + H + 26, it, "Rectangular box");
  };
  const cyl = (r, h, lr, lh) => { const k = Math.min(60 / r, 110 / h), a = Math.max(r * k, 20), H = Math.max(h * k, 34), b = a * 0.32, x = 120, y = 12 + b; return fig.draw(260, y + H + b + 10, [P.ellipse(x, y, a, b, { c: 1, fill: true }), P.path(`M${x - a} ${y}V${y + H}A${a} ${b} 0 0 0 ${x + a} ${y + H}V${y}`, { c: 1 }), P.line(x, y, x + a, y, { c: 2 }), P.dot(x, y, "", { r: 2.5 }), P.text(x + a + 8, y - 4, lr, { anchor: "start", size: 13 }), P.text(x + a + 8, y + H / 2 + 8, lh, { anchor: "start", size: 13 })], "Cylinder"); };
  /* rays from a point: angles in degrees, arcs [from, to, label, colour] */
  const rays = (as, arcs, o = {}) => { const x = 150, y = o.y || 100, L = 92, t = (d) => (d * Math.PI) / 180; return fig.draw(300, o.h || 200, as.map((d) => P.line(x, y, x + L * Math.cos(t(d)), y - L * Math.sin(t(d)), { c: 1 })).concat(arcs.map(([a, b, l, c], i) => P.arc(x, y, 24 + (i % 2) * 7, a, b, { c: c === undefined ? 2 : c, label: "" }) + P.text(x + 52 * Math.cos(t((a + b) / 2)), y - 46 * Math.sin(t((a + b) / 2)), l, {})), [P.dot(x, y, "", { r: 3 })]), "Angles at a point"); };
  const tri = (A, B) => { const C = 180 - A - B, t = (d) => (d * Math.PI) / 180, b = Math.sin(t(B)) / Math.sin(t(C)); return { A: [0, 0], B: [1, 0], C: [b * Math.cos(t(A)), b * Math.sin(t(A))] }; };
  const angleAt = (p, q, s) => { const a = Math.atan2(p[1] - q[1], p[0] - q[0]), b = Math.atan2(s[1] - q[1], s[0] - q[0]); let d = Math.abs(((a - b) * 180) / Math.PI); return d > 180 ? 360 - d : d; };
  const deg = (x) => x + "°";

  MQ.add("measurement", {
    /* ------------------------------------------------------------------ */
    units: {
      guide: {
        ideas: [
          R`**Metric prefixes:** kilo means $1000$, centi means $\frac1{100}$, milli means $\frac1{1000}$. So $1\text{ km}=1000\text{ m}$, $1\text{ m}=100\text{ cm}$, $1\text{ cm}=10\text{ mm}$.`,
          R`Mass and volume work the same way: $1\text{ kg}=1000\text{ g}$ and $1\text{ L}=1000\text{ mL}$.`,
          R`**US units:** $1\text{ ft}=12\text{ in}$, $1\text{ yd}=3\text{ ft}$, $1\text{ mile}=5280\text{ ft}$, $1\text{ lb}=16\text{ oz}$, $1\text{ gallon}=4\text{ quarts}=16\text{ cups}$.`,
          R`**Time:** $60$ seconds in a minute, $60$ minutes in an hour, $24$ hours in a day.`,
          R`**Area units** change by the square: $1\text{ m}^2=100\times100=10{,}000\text{ cm}^2$.`,
        ],
        approach: [
          R`Write down the fact that links the two units.`,
          R`Going to a **smaller** unit, you need more of them, so multiply.`,
          R`Going to a **bigger** unit, you need fewer of them, so divide.`,
          R`If there is no direct fact, go through a unit in between. Check that the size of the answer makes sense.`,
        ],
        ex: [
          { q: R`Change $3.4$ kg to grams.`, s: [R`$1$ kg is $1000$ g, and grams are smaller, so multiply.`, R`$3.4\times1000=3400$.`], a: R`$3400$ g` },
          { q: R`How long is it from 9:40 a.m. to 1:15 p.m.?`, s: [R`From 9:40 to 10:00 is $20$ minutes.`, R`From 10:00 to 1:00 is $3$ hours, then $15$ minutes more.`, R`$3$ hours and $20+15=35$ minutes.`], a: R`$3$ h $35$ min` },
        ],
        traps: [
          R`Time is not decimal: $1.5$ hours is $1$ hour $30$ minutes, not $1$ hour $50$ minutes.`,
          R`$5$ ft $3$ in is not $5.3$ ft. It is $5\frac3{12}=5.25$ ft.`,
          R`There are $10{,}000$, not $100$, square centimeters in a square meter.`,
        ],
        fig: fig.draw(330, 74, [["km", 34], ["m", 122], ["cm", 210], ["mm", 298]].map(([t, x]) => P.rect(x - 24, 24, 48, 28, { c: 1, fill: true, w: 1.5 }) + P.text(x, 39, t, {})).concat([[58, 98, "×1000"], [146, 186, "×100"], [234, 274, "×10"]].map(([a, b, t]) => P.arrow(a + 2, 38, b - 2, 38, { c: 2, w: 1.6 }) + P.text((a + b) / 2, 14, t, { size: 12, c: 2 })), [P.text(166, 66, "go left: divide instead", { size: 12 })]), "Metric length units and the factors between them"),
        figcap: R`Moving right, to smaller units, multiply.`,
      },
      qs: [
        (r) => {
          const [a, b, k] = r.pick([["km", "m", 1000], ["m", "cm", 100], ["cm", "mm", 10], ["m", "mm", 1000], ["kg", "g", 1000], ["L", "mL", 1000]]), x = r.int(12, 98) / 10;
          return {
            q: R`Change $${N(x)}$ ${a} to ${b}.`, a: N(x * k), v: (x * 10 * k) / 10,
            hint: R`How many ${b} are in one ${a}?`,
            why: [R`$1$ ${a} is $${th(k)}$ ${b}. The new unit (${b}) is smaller, so you need more of them: multiply.`, R`$${N(x)}\times ${th(k)}=${th2(x * k)}$ ${b}.`],
          };
        },
        (r) => {
          const [a, b, k] = r.pick([["m", "km", 1000], ["cm", "m", 100], ["mm", "cm", 10], ["mm", "m", 1000], ["g", "kg", 1000], ["mL", "L", 1000]]), x = r.int(3, 98) * (k >= 100 ? 25 : 1);
          return {
            q: R`Change $${th(x)}$ ${a} to ${b}.`, a: N(x / k), v: x * (1 / k),
            hint: R`The new unit is bigger. Will you need more of them or fewer?`,
            why: [R`$${th(k)}$ ${a} make $1$ ${b}. The new unit (${b}) is bigger, so you need fewer of them: divide.`, R`$${th(x)}\div ${th(k)}=${N(x / k)}$ ${b}.`],
          };
        },
        (r) => {
          const [a, b, k] = r.pick([["feet", "inches", 12], ["yards", "feet", 3], ["pounds", "ounces", 16], ["gallons", "quarts", 4], ["gallons", "cups", 16], ["miles", "feet", 5280], ["hours", "minutes", 60], ["days", "hours", 24]]), x = r.int(3, 15), dn = r.bool(0.6);
          return {
            q: dn ? R`How many ${b} are in $${x}$ ${a}?` : R`How many ${a} are in $${th(x * k)}$ ${b}?`, a: dn ? x * k : x, v: dn ? num.sum(() => k, 1, x) : (x * k) / k,
            hint: R`How many ${b} are in one ${a === "feet" ? "foot" : a.slice(0, -1)}?`,
            why: [R`One ${a === "feet" ? "foot" : a.slice(0, -1)} is $${th(k)}$ ${b}.`, dn ? R`${b[0].toUpperCase() + b.slice(1)} are smaller, so multiply: $${x}\times ${th(k)}=${th(x * k)}$.` : R`${a[0].toUpperCase() + a.slice(1)} are bigger, so divide: $${th(x * k)}\div ${th(k)}=${x}$.`],
          };
        },
        (r) => {
          const [A, B, k] = r.pick([["ft", "in", 12], ["lb", "oz", 16], ["min", "s", 60]]), p = r.int(2, 5), q = r.int(2, 5), a = r.int(Math.ceil(k / 2), k - 1), b = r.int(Math.ceil(k / 2) + 1, k - 1), T = (p + q) * k + a + b;
          return {
            lv: 2, q: R`Add $${p}$ ${A} $${a}$ ${B} and $${q}$ ${A} $${b}$ ${B}. Give the ${B} as a number less than $${k}$.`, a: [Math.floor(T / k), T % k], labels: [R`\text{${A}}`, R`\text{${B}}`], v: (() => { let t = T, c = 0; while (t >= k) { t -= k; c++; } return [c, t]; })(),
            hint: R`Add the ${B} first. $${k}$ ${B} make $1$ ${A}.`,
            why: [R`Add the ${B}: $${a}+${b}=${a + b}$, which is $1$ ${A} and $${a + b - k}$ ${B}.`, R`Add the ${A}, with the extra $1$: $${p}+${q}+1=${p + q + 1}$.`, R`The total is $${p + q + 1}$ ${A} $${a + b - k}$ ${B}.`],
          };
        },
        (r) => {
          const c = r.pick(["A film", "A train trip", "A flight", "A hike"]), h1 = r.int(8, 11), m1 = r.int(5, 11) * 5 - 0, d = r.int(26, 70) * 5, s = h1 * 60 + m1, e = s + d, H = Math.floor(e / 60), M = e % 60, show = (h, m) => `${h > 12 ? h - 12 : h}:${String(m).padStart(2, "0")} ${h >= 12 ? "p.m." : "a.m."}`;
          const back = r.bool(0.35);
          if (H >= 24) return null;
          const g = 60 - m1, hrs = Math.floor((d - g) / 60), rest = (d - g) % 60;
          return back ? {
            lv: 2, q: R`${c} starts at ${show(h1, m1)} and lasts $${Math.floor(d / 60)}$ h $${d % 60}$ min. At what time does it end?`, a: [H > 12 ? H - 12 : H, M], labels: [R`\text{hour (1 to 12)}`, R`\text{minutes}`], show: show(H, M), v: (() => { let h = h1, m = m1; for (let i = 0; i < d; i++) { m++; if (m === 60) { m = 0; h = h === 12 ? 1 : h + 1; } } return [h, m]; })(),
            hint: R`Add the hours first, then the minutes.`,
            why: [R`Add the hours: ${show(h1, m1)} plus $${Math.floor(d / 60)}$ hours is ${show(h1 + Math.floor(d / 60), m1)}.`, R`Add the $${d % 60}$ minutes: $${m1}+${d % 60}=${m1 + (d % 60)}$` + (m1 + (d % 60) >= 60 ? R`, which is $1$ hour $${m1 + (d % 60) - 60}$ minutes.` : R` minutes past.`), R`It ends at ${show(H, M)}.`],
          } : {
            lv: 2, q: R`${c} starts at ${show(h1, m1)} and ends at ${show(H, M)} How long does it last?`, a: [Math.floor(d / 60), d % 60], labels: [R`\text{hours}`, R`\text{minutes}`], v: (() => { let h = h1, m = m1, n = 0; while (h * 60 + m < H * 60 + M) { m++; n++; if (m === 60) { m = 0; h++; } } return [(n - (n % 60)) / 60, n % 60]; })(),
            hint: R`Count up to the next full hour, then count full hours, then the extra minutes.`,
            why: [R`From ${show(h1, m1)} to ${show(h1 + 1, 0)} is $${g}$ minutes.`, R`From ${show(h1 + 1, 0)} to ${show(H, M)} is $${hrs}$ h $${rest}$ min.`, R`Altogether: $${hrs}$ h and $${g}+${rest}=${g + rest}$ min` + (g + rest >= 60 ? R`, which is $${Math.floor(d / 60)}$ h $${d % 60}$ min.` : ".")],
          };
        },
        (r) => {
          const [a, b, k] = r.pick([["inches", "cm", 2.54], ["miles", "km", 1.6], ["kg", "pounds", 2.2], ["gallons", "liters", 3.8]]), x = r.int(2, 19) * 5, back = r.bool();
          return {
            lv: 2, q: R`Use $1$ ${a === "inches" ? "inch" : a === "kg" ? "kg" : a.slice(0, -1)} $\approx ${k}$ ${b}. Change $${back ? N(x * k) : x}$ ${back ? b : a} to ${back ? a : b}.`, a: back ? x : N(x * k), v: back ? Math.round(((x * k) / k) * 1e6) / 1e6 : num.sum(() => k, 1, x),
            hint: R`Will the number of ${back ? a : b} be bigger or smaller than $${back ? N(x * k) : x}$?`,
            why: [back ? R`We want to know how many lots of $${k}$ ${b} there are in $${N(x * k)}$ ${b}, so divide.` : R`There are $${x}$ lots of $${k}$ ${b}, so multiply.`, back ? R`$${N(x * k)}\div ${k}=${x}$ ${a}.` : R`$${x}\times ${k}=${N(x * k)}$ ${b}.`],
          };
        },
        (r) => {
          const [a, b, k] = r.pick([["m", "cm", 100], ["cm", "mm", 10], ["ft", "in", 12], ["yd", "ft", 3]]), x = r.int(2, 15), back = r.bool(0.4);
          return {
            lv: 3, q: back ? R`Change $${th(x * k * k)}\text{ ${b}}^2$ to $\text{${a}}^2$.` : R`Change $${x}\text{ ${a}}^2$ to $\text{${b}}^2$.`, a: back ? x : x * k * k, v: back ? shoe([[0, 0], [x, 0], [x, 1], [0, 1]]) : shoe([[0, 0], [x * k, 0], [x * k, k], [0, k]]),
            hint: R`Picture a square $1$ ${a} by $1$ ${a}. How many ${b} long is each side?`,
            why: [R`A $1$ ${a} by $1$ ${a} square is $${k}$ ${b} by $${k}$ ${b}.`, R`So $1\text{ ${a}}^2=${k}\times ${k}=${th(k * k)}\text{ ${b}}^2$.`, back ? R`$${th(x * k * k)}\div ${th(k * k)}=${x}\text{ ${a}}^2$.` : R`$${x}\times ${th(k * k)}=${th(x * k * k)}\text{ ${b}}^2$.`],
            whyfig: k <= 12 ? (() => { const it = [], S = 120 / k; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) it.push(P.rect(40 + i * S, 8 + j * S, S, S, { c: 1, w: 1 })); it.push(P.text(100, 142, `1 ${a} = ${k} ${b}`, { size: 13 })); return fig.draw(200, 152, it, "A unit square cut into smaller squares"); })() : undefined,
          };
        },
        (r) => {
          const g = r.pick([150, 200, 250, 300, 125]), n = r.int(9, 26), left = r.int(1, g / 25 - 1) * 25, T = g * n + left;
          const c = r.pick([["A jug holds", "L", "juice", "mL", "glasses", "fill"], ["A sack holds", "kg", "rice", "g", "portions", "make"], ["A roll has", "km", "cable", "m", "lengths", "cut"]]);
          return {
            lv: 3, q: R`${c[0]} $${N(T / 1000)}$ ${c[1]} of ${c[2]}. How many full ${c[4]} of $${g}$ ${c[3]} can you ${c[5]}, and how many ${c[3]} are left over?`, a: [n, left], labels: [R`\text{${c[4]}}`, R`\text{${c[3]} left}`], v: (() => { let t = T, k = 0; while (t >= g) { t -= g; k++; } return [k, t]; })(),
            hint: R`Change the ${c[1]} to ${c[3]} so both amounts use the same unit.`,
            why: [R`$${N(T / 1000)}$ ${c[1]} is $${th(T)}$ ${c[3]}.`, R`$${th(T)}\div ${g}=${n}$ remainder $${left}$.`, R`So $${n}$ ${c[4]}, with $${left}$ ${c[3]} left.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    perimeter: {
      guide: {
        ideas: [
          R`The **perimeter** is the distance all the way around a flat shape. Add the lengths of every side.`,
          R`Rectangle: two lengths and two widths, so $P=2\times l+2\times w=2(l+w)$.`,
          R`A **regular** shape has all sides equal. With $n$ sides of length $s$, $P=n\times s$. A square has $P=4s$.`,
          R`Perimeter is a length, so its units are cm, m, ft and so on, not square units.`,
        ],
        approach: [
          R`Sketch the shape and mark every side, including the ones with no label.`,
          R`Work out missing sides from the sides opposite them.`,
          R`Add them all, going around once so that none is missed or counted twice.`,
          R`If you are given the perimeter, take away (or divide out) what you know to find the side you want.`,
        ],
        ex: {
          q: R`A rectangle has perimeter $34$ cm and length $10$ cm. Find its width.`,
          s: [R`One length and one width make half the perimeter: $34\div2=17$.`, R`Width $=17-10=7$.`, R`Check: $10+7+10+7=34$.`],
          a: R`$7$ cm`,
        },
        traps: [
          R`The picture may label only two sides of a rectangle. There are still four.`,
          R`Make the units match before adding: $1.2$ m and $40$ cm is $120+40$ cm.`,
          R`Inner corners don't make an L-shape's perimeter smaller than that of the rectangle around it.`,
        ],
        fig: ell(8, 6, 3, 2, { AB: "8", FA: "6", EF: "5", BC: "4", CD: "3", DE: "2" }),
        figcap: R`$8+4+3+2+5+6=28$. The unlabeled sides come from $8-5=3$ and $6-4=2$.`,
      },
      qs: [
        (r) => {
          const w = r.int(6, 18), h = r.int(3, w - 1), u = r.pick(["cm", "m", "ft", "in"]);
          return {
            q: R`What is the perimeter of this rectangle, in ${u}?`, a: 2 * (w + h), v: around([[0, 0], [w, 0], [w, h], [0, h]]), fig: rect(w, h, w + " " + u, h + " " + u),
            hint: R`How long are the two sides with no label?`,
            why: [R`Opposite sides are equal, so there are two sides of $${w}$ and two of $${h}$.`, R`$${w}+${h}+${w}+${h}=${2 * (w + h)}$ ${u}.`],
          };
        },
        (r) => {
          const [nm, n] = r.pick([["square", 4], ["equilateral triangle", 3], ["regular pentagon", 5], ["regular hexagon", 6], ["regular octagon", 8]]), s = r.int(4, 19), back = r.bool(), pts = {}, ks = "ABCDEFGH".slice(0, n);
          [...ks].forEach((k, i) => { const t = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n; pts[k] = [Math.cos(t), Math.sin(t)]; });
          return {
            q: back ? R`${/^[aeio]/.test(nm) ? "An" : "A"} ${nm} has perimeter $${n * s}$ cm. How many cm long is each side?` : R`What is the perimeter of this ${nm}, in cm?`, a: back ? s : n * s, v: back ? (n * s) / n : num.sum(() => s, 1, n),
            fig: sh({ pts, polys: [ks], sides: { AB: back ? "?" : s + " cm" }, h: 170 }, 0.1),
            hint: R`How many sides does it have? They are all equal.`,
            why: [R`It has $${n}$ equal sides.`, back ? R`Share the perimeter equally: $${n * s}\div ${n}=${s}$ cm.` : R`$${n}\times ${s}=${n * s}$ cm.`],
          };
        },
        (r) => {
          const w = r.int(7, 24), h = r.int(3, w - 2), q = 2 * (w + h), L = r.bool();
          return {
            q: R`A rectangle has perimeter $${q}$ m and its ${L ? "length" : "width"} is $${L ? w : h}$ m. How many meters is its ${L ? "width" : "length"}?`, a: L ? h : w, v: (q - 2 * (L ? w : h)) / 2,
            hint: R`One length plus one width is half of the perimeter.`,
            why: [R`Half the perimeter is $${q}\div2=${w + h}$. That is one length and one width.`, R`$${w + h}-${L ? w : h}=${L ? h : w}$ m.`], whyfig: rect(w, h, w + " m", h + " m"),
          };
        },
        (r) => {
          const W = r.int(9, 18), H = r.int(7, 12), w = r.int(2, W - 4), h = r.int(2, H - 3), p = [[0, 0], [W, 0], [W, H - h], [W - w, H - h], [W - w, H], [0, H]];
          return {
            lv: 2, q: R`Find the perimeter of this shape, in cm. All corners are square.`, a: 2 * (W + H), v: around(p), fig: ell(W, H, w, h, { AB: W, FA: H, EF: W - w, BC: H - h }),
            hint: R`Two sides have no label. Find them by subtracting.`,
            why: [R`The unlabeled flat side is $${W}-${W - w}=${w}$. The unlabeled upright side is $${H}-${H - h}=${h}$.`, R`Go around: $${W}+${H - h}+${w}+${h}+${W - w}+${H}=${2 * (W + H)}$ cm.`],
          };
        },
        (r) => {
          const s = r.int(15, 48), w = s + r.int(6, 30), g = r.int(2, 5), c = r.int(6, 18), q = 2 * (w + s), T = (q - g) * c;
          return {
            lv: 2, q: R`A rectangular field is ${w} m by ${s} m. A fence goes all the way around except for a gate ${g} m wide. Fencing costs ${c} dollars a meter. How many dollars does the fence cost?`, a: T, v: around([[0, 0], [w, 0], [w, s], [0, s]]) * c - g * c,
            hint: R`Find the whole perimeter, then leave out the gate.`,
            why: [R`Perimeter: $2\times(${w}+${s})=${q}$ m.`, R`Without the gate: $${q}-${g}=${q - g}$ m of fence.`, R`Cost: $${q - g}\times ${c}=${th(T)}$ dollars.`],
          };
        },
        (r) => {
          const a = r.int(5, 14), b = a + r.int(2, 8), q = a + 2 * b, leg = r.bool();
          const ht = Math.sqrt(b * b - (a * a) / 4);
          return {
            lv: 2, q: R`The two slanted sides of this triangle are equal. The perimeter is $${q}$ cm. Find the length marked $x$.`, a: leg ? b : a, v: leg ? (q - a) / 2 : q - b - b,
            fig: sh({ pts: { A: [0, 0], B: [a, 0], C: [a / 2, ht] }, polys: ["ABC"], sides: { AB: leg ? a + " cm" : "x", BC: leg ? "x" : "   " + b + " cm", CA: leg ? "x" : b + " cm   " } }, 0.4),
            hint: leg ? R`Take away the side you know. What is left is two equal sides.` : R`Take both equal sides away from the perimeter.`,
            why: leg ? [R`The two equal sides together are $${q}-${a}=${2 * b}$.`, R`Each is $${2 * b}\div2=${b}$ cm.`] : [R`The two equal sides together are $2\times ${b}=${2 * b}$.`, R`The third side is $${q}-${2 * b}=${a}$ cm.`],
          };
        },
        (r) => {
          const w = r.int(4, 16), k = r.int(3, 12), q = 2 * (2 * w + k), t = r.bool(), m = r.int(2, 4), q2 = 2 * (w + m * w);
          return t ? {
            lv: 3, q: R`A rectangle is ${k} cm longer than it is wide. Its perimeter is ${q} cm. How long is it, in cm?`, a: w + k, v: (() => { for (let x = 1; ; x++) if (around([[0, 0], [x + k, 0], [x + k, x], [0, x]]) === q) return x + k; })(),
            hint: R`Half the perimeter is one width plus one length, and the length is a width plus ${k}.`,
            why: [R`Half the perimeter: $${q}\div2=${2 * w + k}$. That is two widths and an extra $${k}$.`, R`Two widths are $${2 * w + k}-${k}=${2 * w}$, so the width is $${w}$.`, R`The length is $${w}+${k}=${w + k}$ cm.`],
          } : {
            lv: 3, q: R`A rectangle is ${m} times as long as it is wide. Its perimeter is ${q2} cm. How long is it, in cm?`, a: m * w, v: (() => { for (let x = 1; ; x++) if (around([[0, 0], [m * x, 0], [m * x, x], [0, x]]) === q2) return m * x; })(),
            hint: R`Think of the width as $1$ part. How many parts go all the way around?`,
            why: [R`If the width is $1$ part, the length is $${m}$ parts, and all the way around is $2\times(1+${m})=${2 * (1 + m)}$ parts.`, R`One part is $${q2}\div ${2 * (1 + m)}=${w}$ cm.`, R`The length is $${m}\times ${w}=${m * w}$ cm.`],
          };
        },
        (r) => {
          const n = r.int(3, 7), s = r.int(3, 12), q = (2 * n + 2) * s;
          const pts = {}, polys = []; for (let i = 0; i <= n; i++) { pts["a" + i] = [i, 0]; pts["b" + i] = [i, 1]; } for (let i = 0; i < n; i++) polys.push([`a${i}`, `a${i + 1}`, `b${i + 1}`, `b${i}`]);
          return {
            lv: 3, q: R`$${n}$ square tiles with sides of $${s}$ cm are placed in a row, edge to edge. What is the perimeter of the long rectangle they make, in cm?`, a: q, v: around([[0, 0], [n * s, 0], [n * s, s], [0, s]]), fig: sh({ pts, polys, h: 130 }, 0.05),
            hint: R`The edges inside, where tiles touch, don't count.`,
            why: [R`The rectangle is $${n}\times ${s}=${n * s}$ cm long and $${s}$ cm wide.`, R`Perimeter: $2\times(${n * s}+${s})=${q}$ cm.`, R`(Adding up separate tiles gives $${4 * n * s}$, which counts the inside edges too.)`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    area: {
      guide: {
        ideas: [
          R`**Area** is how many unit squares fill a shape. Its units are squares, such as $\text{cm}^2$.`,
          R`**Rectangle:** $A=l\times w$. **Parallelogram:** $A=b\times h$.`,
          R`**Triangle:** $A=\frac12\times b\times h$, because two copies make a parallelogram.`,
          R`**Trapezoid:** $A=\frac12\times(a+b)\times h$, where $a$ and $b$ are the two parallel sides.`,
          R`The height $h$ is always measured **straight across**, at a right angle to the base. It is not a slanted side.`,
        ],
        approach: [
          R`Name the shape. If it isn't a basic one, cut it into basic pieces, or see it as a big shape with a piece missing.`,
          R`Pick a base and find the height that meets it at a right angle.`,
          R`Put the numbers into the formula. Ignore lengths you don't need.`,
          R`Add the pieces, or subtract the hole. Write square units.`,
        ],
        ex: [
          { q: R`Find the area of a trapezoid with parallel sides $6$ cm and $10$ cm and height $5$ cm.`, s: [R`Add the parallel sides: $6+10=16$.`, R`Half of that: $8$. Then times the height: $8\times5=40$.`], a: R`$40\text{ cm}^2$` },
          { q: R`A triangle has area $30\text{ cm}^2$ and base $12$ cm. Find its height.`, s: [R`$30=\frac12\times12\times h=6\times h$.`, R`$h=30\div6=5$.`], a: R`$5$ cm` },
        ],
        traps: [
          R`Don't forget the $\frac12$ for triangles and trapezoids.`,
          R`Don't use a slanted side as the height.`,
          R`Doubling all the sides makes the area $4$ times as big, not $2$.`,
        ],
        fig: sh({ pts: { A: [0, 0], B: [6, 0], C: [2, 3.4], D: [2, 0], E: [8, 3.4] }, polys: ["ABC"], segs: [["C", "D", { dash: true }], ["C", "E", { dash: true, c: 0 }], ["B", "E", { dash: true, c: 0 }]], right: ["BDC"], sides: { AB: "base" } }),
        figcap: R`A triangle is half of a parallelogram. The dashed upright line is the height.`,
      },
      qs: [
        (r) => {
          const w = r.int(5, 16), h = r.int(3, 12), sq = w === h, u = r.pick(["cm", "m", "ft"]);
          return {
            q: R`What is the area of this ${sq ? "square" : "rectangle"}, in square ${u}?`, a: w * h, v: shoe([[0, 0], [w, 0], [w, h], [0, h]]), fig: rect(w, h, w + " " + u, h + " " + u),
            hint: R`How many unit squares fit in one row, and how many rows are there?`,
            why: [R`Each row holds $${w}$ unit squares, and there are $${h}$ rows.`, R`$${w}\times ${h}=${w * h}\text{ ${u}}^2$.`],
          };
        },
        (r) => {
          const b = r.int(5, 14), h = r.int(4, 11), x = r.int(1, b - 1), e = b * h % 2 ? 1 : 0, B = b + e, pts = { A: [0, 0], B: [B, 0], C: [x, h], D: [x, 0] };
          return {
            q: R`What is the area of this triangle, in square cm?`, a: (B * h) / 2, v: shoe([pts.A, pts.B, pts.C]), fig: sh({ pts, polys: ["ABC"], segs: [["C", "D", { dash: true, label: h + " cm", off: x < B / 2 ? -24 : 24 }]], right: ["BDC"], sides: { AB: B + " cm" } }),
            hint: R`The dashed line is the height, $${h}$ cm. It meets the base at a right angle.`,
            why: [R`A triangle is half of base times height.`, R`$${B}\times ${h}=${B * h}$.`, R`Half of that is $${(B * h) / 2}\text{ cm}^2$.`],
          };
        },
        (r) => {
          const k = r.int(1, 3), [o, h, s] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]]), b = o + r.int(2, 9), pts = { A: [0, 0], B: [b, 0], C: [b + o, h], D: [o, h], E: [o, 0] };
          return {
            lv: 2, q: R`What is the area of this parallelogram, in square cm?`, a: b * h, v: shoe([pts.A, pts.B, pts.C, pts.D]), fig: sh({ pts, polys: ["ABCD"], segs: [["D", "E", { dash: true, label: String(h), off: -10 }]], right: ["BED"], sides: { AB: b + " cm", DA: s + " cm" } }, 0.2),
            hint: R`One of the three numbers isn't needed. Which length is at a right angle to the base?`,
            why: [R`The area is base times **straight** height, so the slanted $${s}$ cm is not used.`, R`$${b}\times ${h}=${b * h}\text{ cm}^2$.`],
          };
        },
        (r) => {
          let a, b, h; do { a = r.int(3, 9); b = a + r.int(2, 9); h = r.int(3, 10); } while (((a + b) * h) % 2); const x = r.int(1, b - a), pts = { A: [0, 0], B: [b, 0], C: [x + a, h], D: [x, h], E: [x, 0] };
          return {
            lv: 2, q: R`What is the area of this trapezoid, in square m?`, a: ((a + b) * h) / 2, v: shoe([pts.A, pts.B, pts.C, pts.D]), fig: sh({ pts, polys: ["ABCD"], segs: [["D", "E", { dash: true, label: String(h), off: -10 }]], right: ["BED"], sides: { AB: b + " m", CD: a + " m" } }),
            hint: R`Average the two parallel sides, then multiply by the height.`,
            why: [R`The parallel sides are $${a}$ and $${b}$: $${a}+${b}=${a + b}$.`, R`Half of $${a + b}$, times the height $${h}$: $\frac12\times ${a + b}\times ${h}=${((a + b) * h) / 2}\text{ m}^2$.`],
          };
        },
        (r) => {
          const W = r.int(9, 18), H = r.int(7, 12), w = r.int(2, W - 4), h = r.int(2, H - 3), p = [[0, 0], [W, 0], [W, H - h], [W - w, H - h], [W - w, H], [0, H]];
          return {
            lv: 2, q: R`Find the area of this shape, in square m. All corners are square.`, a: W * H - w * h, v: shoe(p), fig: ell(W, H, w, h, { AB: W, FA: H, EF: W - w, BC: H - h }),
            hint: R`Cut it into two rectangles, or take a corner away from a big rectangle.`,
            why: [R`Cut straight across at the inner corner. The bottom rectangle is $${W}$ by $${H - h}$: area $${W * (H - h)}$.`, R`The top one is $${W - w}$ wide and $${H}-${H - h}=${h}$ high: area $${(W - w) * h}$.`, R`Total: $${W * (H - h)}+${(W - w) * h}=${W * H - w * h}\text{ m}^2$.`],
          };
        },
        (r) => {
          const t = r.int(0, 2), b = 2 * r.int(2, 8), h = r.int(3, 14), a = t === 2 ? b - 2 * r.int(0, b / 2 - 1) || 2 : 0, A = t === 0 ? b * h : t === 1 ? (b * h) / 2 : ((a + b) * h) / 2;
          if (t === 2 && a === b) return { lv: 2, q: R`A triangle has area $${(b * h) / 2}\text{ cm}^2$ and base $${b}$ cm. What is its height in cm?`, a: h, v: (() => { for (let x = 1; ; x++) if (shoe([[0, 0], [b, 0], [1, x]]) === (b * h) / 2) return x; })(), hint: R`Put what you know into $\frac12\times b\times h$.`, why: [R`$${(b * h) / 2}=\frac12\times ${b}\times h=${b / 2}\times h$.`, R`$h=${(b * h) / 2}\div ${b / 2}=${h}$ cm.`] };
          return [() => ({
            lv: 2, q: R`A rectangle has area $${A}\text{ cm}^2$ and length $${b}$ cm. What is its **perimeter** in cm?`, a: 2 * (b + h), v: (() => { for (let x = 1; ; x++) if (b * x === A) return around([[0, 0], [b, 0], [b, x], [0, x]]); })(), hint: R`Find the width first.`,
            why: [R`Width $=${A}\div ${b}=${h}$ cm.`, R`Perimeter $=2\times(${b}+${h})=${2 * (b + h)}$ cm.`],
          }), () => ({
            lv: 2, q: R`A triangle has area $${A}\text{ cm}^2$ and base $${b}$ cm. What is its height in cm?`, a: h, v: (() => { for (let x = 1; ; x++) if (shoe([[0, 0], [b, 0], [1, x]]) === A) return x; })(), hint: R`Put what you know into $\frac12\times b\times h$.`,
            why: [R`$${A}=\frac12\times ${b}\times h=${b / 2}\times h$.`, R`$h=${A}\div ${b / 2}=${h}$ cm.`],
          }), () => ({
            lv: 3, q: R`A trapezoid has area $${A}\text{ cm}^2$ and parallel sides $${a}$ cm and $${b}$ cm. What is its height in cm?`, a: h, v: (() => { for (let x = 1; ; x++) if (shoe([[0, 0], [b, 0], [a, x], [0, x]]) === A) return x; })(), hint: R`Half the sum of the parallel sides, times the height, gives the area.`,
            why: [R`Half of $${a}+${b}$ is $${(a + b) / 2}$, so $${A}=${(a + b) / 2}\times h$.`, R`$h=${A}\div ${(a + b) / 2}=${h}$ cm.`],
          })][t]();
        },
        (r) => {
          const w = r.int(6, 14), h = r.int(4, w - 1), b = r.int(1, 3), O = (w + 2 * b) * (h + 2 * b), I = w * h, c = r.pick([["A garden", "path", "m"], ["A photo", "frame", "in"], ["A pool", "deck", "m"]]);
          return {
            lv: 3, q: R`${c[0]} is $${w}$ ${c[2]} by $${h}$ ${c[2]}. A ${c[1]} $${b}$ ${c[2]} wide goes all the way around it (shaded). What is the area of the ${c[1]}, in square ${c[2]}?`, a: O - I, v: 2 * b * (w + 2 * b) + 2 * b * h,
            fig: (() => { const k = Math.min(230 / (w + 2 * b), 130 / (h + 2 * b)), x = 40, y = 8; return fig.draw(310, (h + 2 * b) * k + 16, [P.rect(x, y, (w + 2 * b) * k, (h + 2 * b) * k, { c: 2, fill: true }), `<rect x="${x + b * k}" y="${y + b * k}" width="${w * k}" height="${h * k}" class="s hole k1" stroke-width="2"/>`, P.text(x + (b + w / 2) * k, y + (b + h) * k - 11, w, {}), P.text(x + (b + w) * k - 14, y + (b + h / 2) * k, h, {})], "Rectangle with a border"); })(),
            hint: R`The outside rectangle is bigger by $${b}$ ${c[2]} on **both** sides.`,
            why: [R`The outer rectangle is $${w}+${2 * b}=${w + 2 * b}$ by $${h}+${2 * b}=${h + 2 * b}$, with area $${O}$.`, R`The inside has area $${w}\times ${h}=${I}$.`, R`The ${c[1]} is the difference: $${O}-${I}=${O - I}\text{ ${c[2]}}^2$.`],
          };
        },
        (r) => {
          const t = r.pick([20, 25, 30, 40, 50]), a = r.int(6, 15), b = r.int(5, 12), W = (a * t) / 100, H = (b * t) / 100, pk = r.pick([10, 12, 15, 20]), n = a * b, k = Math.ceil(n / pk);
          return {
            lv: 3, q: R`A wall is $${N(W)}$ m by $${N(H)}$ m. It is covered with square tiles with sides of $${t}$ cm. Tiles come in boxes of ${pk}. How many boxes are needed?`, a: k, v: Math.ceil((Math.round(W * 100) * Math.round(H * 100)) / (t * t) / pk - 1e-9),
            hint: R`Change the wall to cm. How many tiles fit along each side?`,
            why: [R`In cm the wall is $${N(W * 100)}$ by $${N(H * 100)}$, so $${a}$ tiles fit along one side and $${b}$ along the other.`, R`Tiles: $${a}\times ${b}=${n}$.`, n % pk ? R`$${n}\div ${pk}=${Math.floor(n / pk)}$ remainder $${n % pk}$, so $${k}$ boxes are needed.` : R`$${n}\div ${pk}=${k}$ boxes exactly.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    circles: {
      guide: {
        ideas: [
          R`The **radius** $r$ goes from the center to the edge. The **diameter** $d$ goes right across through the center, so $d=2r$.`,
          R`The **circumference** is the distance around: $C=\pi d=2\pi r$.`,
          R`The **area** is $A=\pi r^2$. This means $\pi\times r\times r$.`,
          R`$\pi$ is about $3.14$. An answer like $10\pi$ is **exact**. Type it as 10pi.`,
          R`A half circle has half the area. Its edge is half the circumference **plus** the diameter.`,
        ],
        approach: [
          R`Check whether you are given the radius or the diameter, and find the radius.`,
          R`Going around (fence, edge, wheel) means circumference. Covering (grass, paint) means area.`,
          R`Keep $\pi$ in the answer until the end. Use $3.14$ only if a decimal is asked for.`,
          R`Going backwards: from $C$, divide by $\pi$ to get $d$. From $A$, divide by $\pi$ and take the square root to get $r$.`,
        ],
        ex: [
          { q: R`A circle has diameter $12$ cm. Find its exact area and circumference.`, s: [R`The radius is $12\div2=6$.`, R`$A=\pi\times6\times6=36\pi$.`, R`$C=\pi\times12=12\pi$.`], a: R`$36\pi\text{ cm}^2$ and $12\pi$ cm` },
        ],
        traps: [
          R`Don't put the diameter into $\pi r^2$. Halve it first.`,
          R`$r^2$ is $r\times r$, not $2\times r$.`,
          R`Square only the radius, not $\pi$.`,
        ],
        fig: (() => fig.draw(250, 186, [P.circle(120, 92, 78, { c: 1, fill: true }), P.line(42, 92, 198, 92, { c: 2 }), P.text(86, 106, "diameter", { c: 2, size: 13 }), P.line(120, 92, 120 + 78 * Math.cos(1), 92 - 78 * Math.sin(1), { c: 3 }), P.text(120, 50, "radius", { c: 3, size: 13 }), P.dot(120, 92, "", { r: 3 })], "Circle with radius and diameter"))(),
        figcap: R`The diameter is two radii.`,
      },
      qs: [
        (r) => {
          const x = r.int(3, 24), d = r.bool();
          return {
            q: d ? R`Find the exact circumference of this circle, in cm. Give your answer in terms of $\pi$ (type pi).` : R`Find the exact circumference of a circle with radius $${x}$ cm. Give your answer in terms of $\pi$ (type pi).`, a: piA(d ? x : 2 * x), v: ring(d ? x / 2 : x)[0], fig: circ(x + " cm", { d }),
            hint: R`The circumference is $\pi$ times the diameter.`,
            why: [R`Circumference is $\pi\times$ diameter.`, d ? R`The line goes right across, so $${x}$ is the diameter: $C=${x}\pi$ cm.` : R`The diameter is $2\times ${x}=${2 * x}$, so $C=${2 * x}\pi$ cm.`],
          };
        },
        (r) => {
          const x = r.int(2, 12), d = r.bool();
          return {
            q: R`Find the exact area of this circle, in square cm. Give your answer in terms of $\pi$ (type pi).`, a: piA(x * x), v: ring(x)[1], fig: circ((d ? 2 * x : x) + " cm", { d }),
            hint: R`You need the **radius**. Is that what is marked?`,
            why: [d ? R`$${2 * x}$ is the diameter, so the radius is $${2 * x}\div2=${x}$.` : R`The marked line goes from the center to the edge, so the radius is $${x}$.`, R`$A=\pi r^2=\pi\times ${x}\times ${x}=${piT(x * x)}\text{ cm}^2$.`],
          };
        },
        (r) => {
          const x = r.int(2, 15), ar = r.bool(), V = ar ? 3.14 * x * x : 6.28 * x;
          return {
            q: ar ? R`A round rug has radius $${x}$ ft. Using $\pi\approx3.14$, about how many square feet does it cover?` : R`A round pond has radius $${x}$ m. Using $\pi\approx3.14$, about how many meters is it to walk around the edge?`, a: N(V), v: Math.round(ar ? (x * x * 314) : (2 * x * 314)) / 100, tol: ar ? 0.002 * x * x : 0.005 * x,
            hint: ar ? R`Covering means area.` : R`Going around means circumference.`,
            why: ar ? [R`Covering means area: $\pi r^2$.`, R`$3.14\times ${x}\times ${x}=3.14\times ${x * x}=${N(V)}$ square feet.`] : [R`Going around means circumference: $2\pi r$.`, R`$2\times3.14\times ${x}=${N(V)}$ m.`],
          };
        },
        (r) => {
          const x = r.int(3, 14), ar = r.bool();
          return {
            lv: 2, q: ar ? R`A circle has area $${x * x}\pi\text{ cm}^2$. What is its **circumference** in cm? Give an exact answer (type pi).` : R`A circle has circumference $${2 * x}\pi$ cm. What is its **area** in square cm? Give an exact answer (type pi).`, a: ar ? piA(2 * x) : piA(x * x), v: ar ? 2 * Math.sqrt(Math.PI * x * x * Math.PI) : (2 * x * Math.PI) ** 2 / (4 * Math.PI),
            hint: R`Find the radius first.`,
            why: ar ? [R`$\pi r^2=${x * x}\pi$, so $r\times r=${x * x}$.`, R`$${x}\times ${x}=${x * x}$, so $r=${x}$.`, R`$C=2\pi r=${2 * x}\pi$ cm.`] : [R`$\pi d=${2 * x}\pi$, so $d=${2 * x}$ and $r=${x}$.`, R`$A=\pi r^2=\pi\times ${x}\times ${x}=${x * x}\pi\text{ cm}^2$.`],
          };
        },
        (r) => {
          const x = r.int(2, 10), per = r.bool(), F2 = (() => { const it = [P.path("M30 110A90 90 0 0 1 210 110Z", { c: 1, fill: true }), P.text(120, 125, 2 * x + " cm", {})]; return fig.draw(240, 136, it, "Half circle"); })();
          return {
            lv: 2, q: per ? R`Find the exact distance around this half circle, including the straight edge, in cm. Use pi in your answer.` : R`Find the exact area of this half circle, in square cm. Use pi in your answer.`, a: per ? `${piA(x)}+${2 * x}` : piA(x * x, 2), fig: F2, v: per ? ring(x)[0] / 2 + 2 * x : num.int((t) => Math.sqrt(Math.max(0, x * x - t * t)), -x, x, 60000),
            hint: R`The straight edge is the diameter, so the radius is $${x}$.`,
            why: per ? [R`The radius is $${2 * x}\div2=${x}$. A whole circumference would be $${2 * x}\pi$.`, R`The curved part is half of it: $${piT(x)}$.`, R`Add the straight edge: $${piT(x)}+${2 * x}$ cm.`] : [R`The radius is $${2 * x}\div2=${x}$. A whole circle would have area $${x * x}\pi$.`, R`Half of it is $${piT(x * x, 2)}\text{ cm}^2$.`],
          };
        },
        (r) => {
          const a = r.int(2, 7), b = a + r.int(1, 6), k = 76 / b;
          return {
            lv: 3, q: R`The big circle has radius $${b}$ cm and the small one has radius $${a}$ cm. Find the exact area of the shaded ring, in square cm. Use pi in your answer.`, a: piA(b * b - a * a), v: 2 * Math.PI * num.int((t) => t, a, b),
            fig: fig.draw(200, 170, [P.circle(100, 85, 76, { c: 1, fill: true }), `<circle cx="100" cy="85" r="${a * k}" class="s hole k1" stroke-width="2"/>`, P.dot(100, 85, "", { r: 2.5 })], "Ring between two circles"),
            hint: R`Take the small circle away from the big one.`,
            why: [R`Big circle: $\pi\times ${b}\times ${b}=${b * b}\pi$.`, R`Small circle: $\pi\times ${a}\times ${a}=${piT(a * a)}$.`, R`Ring: $${b * b}\pi-${piT(a * a)}=${piT(b * b - a * a)}\text{ cm}^2$.`],
          };
        },
        (r) => {
          const d = r.pick([50, 60, 70, 80, 40]), n = r.int(3, 20) * 50, L = (3.14 * d * n) / 100;
          return {
            lv: 3, q: R`A bicycle wheel has diameter $${d}$ cm. Using $\pi\approx3.14$, how many **meters** does the bike travel when the wheel turns $${n}$ times?`, a: N(L), v: (314 * d * n) / 10000, tol: 0.001 * L,
            hint: R`In one turn the bike moves forward by one circumference.`,
            why: [R`One turn moves the bike one circumference: $3.14\times ${d}=${N(3.14 * d)}$ cm.`, R`$${n}$ turns: $${N(3.14 * d)}\times ${n}=${th2(3.14 * d * n)}$ cm.`, R`Divide by $100$: $${th2(L)}$ m.`],
          };
        },
        (r) => {
          const x = r.int(2, 9), s = 2 * x;
          return {
            lv: 3, q: R`A circle fits exactly inside a square with sides of $${s}$ cm. Find the exact area of the shaded corners, in square cm. Use pi in your answer.`, a: `${s * s}-${piA(x * x)}`, v: s * s - ring(x)[1],
            fig: fig.draw(220, 172, [P.rect(35, 6, 146, 146, { c: 2, fill: true }), `<circle cx="108" cy="79" r="73" class="s hole k1" stroke-width="2"/>`, P.text(108, 163, s + " cm", {})], "Circle inside a square"),
            hint: R`The circle's diameter is the same as the side of the square.`,
            why: [R`Square: $${s}\times ${s}=${s * s}$.`, R`The circle is $${s}$ cm across, so its radius is $${x}$ and its area is $${x * x}\pi$.`, R`Corners: $${s * s}-${x * x}\pi\text{ cm}^2$, which is about $${(s * s - Math.PI * x * x).toFixed(1)}$.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    volume: {
      guide: {
        ideas: [
          R`**Volume** is how many unit cubes fill a solid. Its units are cubes, such as $\text{cm}^3$.`,
          R`**Box** (rectangular prism): $V=l\times w\times h$. A cube with side $s$ has $V=s^3$.`,
          R`**Any prism or cylinder:** $V=$ area of the end $\times$ length. For a cylinder that is $V=\pi r^2h$.`,
          R`**Surface area** is the total area of all the outside faces. Its units are squares.`,
          R`$1\text{ cm}^3$ holds $1$ mL, so $1000\text{ cm}^3$ is $1$ liter.`,
        ],
        approach: [
          R`Decide: filling or holding means volume. Wrapping or painting means surface area.`,
          R`For volume, find the area of the end (or base), then multiply by the length (or height).`,
          R`For a box's surface area, list three different faces: top, front, side. Add them and double.`,
          R`If the volume is given, divide by the parts you know to get the missing length.`,
        ],
        ex: {
          q: R`A box is $5$ cm long, $4$ cm wide and $3$ cm high. Find its volume and surface area.`,
          s: [R`Volume: $5\times4\times3=60$.`, R`Faces: top $5\times4=20$, front $5\times3=15$, side $4\times3=12$. They add to $47$.`, R`Each face has a twin opposite, so $2\times47=94$.`],
          a: R`$60\text{ cm}^3$ and $94\text{ cm}^2$`,
        },
        traps: [
          R`A triangular prism's end is a triangle, so it needs the $\frac12$.`,
          R`A box has $6$ faces. An **open** box has only $5$.`,
          R`Doubling every edge makes the volume $2\times2\times2=8$ times as big.`,
        ],
        fig: box(5, 3, 4, "5", "3", "4", { cubes: true }),
        figcap: R`$5\times4=20$ cubes in each layer, and $3$ layers: $60$ cubes.`,
      },
      qs: [
        (r) => {
          const a = r.int(3, 6), b = r.int(2, 4), c = r.int(2, 4);
          return {
            q: R`This solid block is built from $1$ cm cubes. What is its volume in cubic cm?`, a: a * b * c, v: num.sum(() => num.sum(() => c, 1, b), 1, a), fig: box(a, b, c, "", "", "", { cubes: true }),
            hint: R`Count the cubes in the top layer, then count the layers.`,
            why: [R`The top layer is $${a}$ by $${c}$: $${a}\times ${c}=${a * c}$ cubes.`, R`There are $${b}$ layers: $${a * c}\times ${b}=${a * b * c}\text{ cm}^3$.`],
          };
        },
        (r) => {
          const a = r.int(5, 14), b = r.int(3, 10), c = r.int(3, 9), u = r.pick(["cm", "in", "ft"]);
          return {
            q: R`What is the volume of this box, in cubic ${u}?`, a: a * b * c, v: num.sum(() => a * c, 1, b), fig: box(a, b, c, a + " " + u, b + " " + u, c + " " + u),
            hint: R`Find the area of the bottom, then multiply by the height.`,
            why: [R`The bottom has area $${a}\times ${c}=${a * c}$.`, R`Multiply by the height: $${a * c}\times ${b}=${a * b * c}\text{ ${u}}^3$.`],
          };
        },
        (r) => {
          const a = r.int(4, 12), b = r.int(2, 9), c = r.int(2, 8), open = r.bool(0.3), T = 2 * (a * b + a * c + b * c) - (open ? a * c : 0);
          return {
            lv: 2, q: open ? R`This box has **no lid**. What is the total area of its outside faces, in square cm?` : R`What is the surface area of this closed box, in square cm?`, a: T, v: (2 * a + 2 * c) * b + (open ? 1 : 2) * a * c, fig: box(a, b, c, a + " cm", b + " cm", c + " cm"),
            hint: R`There are three different kinds of face. Find the area of each.`,
            why: [R`Top $${a}\times ${c}=${a * c}$, front $${a}\times ${b}=${a * b}$, side $${c}\times ${b}=${b * c}$.`, R`All six faces: $2\times(${a * c}+${a * b}+${b * c})=${2 * (a * b + a * c + b * c)}$.`, open ? R`Take away the missing lid: $${2 * (a * b + a * c + b * c)}-${a * c}=${T}\text{ cm}^2$.` : R`So the surface area is $${T}\text{ cm}^2$.`],
          };
        },
        (r) => {
          const a = r.int(5, 15), c = r.int(3, 9), b = r.int(4, 14), V = a * b * c, cu = r.bool(0.3), s = r.int(3, 10);
          return cu ? {
            lv: 2, q: R`A cube has volume $${s ** 3}\text{ cm}^3$. What is its surface area in square cm?`, a: 6 * s * s, v: 6 * Math.cbrt(s ** 3) ** 2,
            hint: R`What number times itself, times itself again, gives $${s ** 3}$?`,
            why: [R`$${s}\times ${s}\times ${s}=${s ** 3}$, so each edge is $${s}$ cm.`, R`Each face has area $${s}\times ${s}=${s * s}$, and there are $6$ faces.`, R`$6\times ${s * s}=${6 * s * s}\text{ cm}^2$.`],
          } : {
            lv: 2, q: R`A box is $${a}$ cm long and $${c}$ cm wide. Its volume is $${V}\text{ cm}^3$. How high is it, in cm?`, a: b, v: (() => { for (let x = 1; ; x++) if (num.sum(() => a * c, 1, x) === V) return x; })(),
            hint: R`Find the area of the bottom first.`,
            why: [R`The bottom has area $${a}\times ${c}=${a * c}$.`, R`Height $=$ volume $\div$ bottom area $=${V}\div ${a * c}=${b}$ cm.`],
          };
        },
        (r) => {
          const a = r.int(2, 8), h = r.int(3, 14), d = r.bool();
          return {
            lv: 2, q: R`Find the exact volume of this cylinder, in cubic cm. ${d ? "The top is marked with its radius. " : ""}Use pi in your answer.`, a: piA(a * a * h), v: ring(a)[1] * h, fig: cyl(a, h, a + " cm", h + " cm"),
            hint: R`Find the area of the circle on top, then multiply by the height.`,
            why: [R`The end is a circle of radius $${a}$: area $\pi\times ${a}\times ${a}=${piT(a * a)}$.`, R`Multiply by the height: $${piT(a * a)}\times ${h}=${piT(a * a * h)}\text{ cm}^3$.`],
          };
        },
        (r) => {
          const b = 2 * r.int(2, 5), h = r.int(3, 8), L = r.int(6, 15), k = Math.min(90 / b, 78 / h), B = b * k, H = h * k, x = 30, y = 36 + H, dx = 96, dy = -26;
          return {
            lv: 2, q: R`A tent is a prism with triangular ends. The triangle has base $${b}$ ft and height $${h}$ ft, and the tent is $${L}$ ft long. What is its volume in cubic ft?`, a: (b * h * L) / 2, v: shoe([[0, 0], [b, 0], [b / 2, h]]) * L,
            fig: fig.draw(270, y + 22, [P.poly([[x, y], [x + B, y], [x + B / 2, y - H]], { c: 1, fill: true }), P.poly([[x + B, y], [x + B + dx, y + dy], [x + B / 2 + dx, y - H + dy], [x + B / 2, y - H]], { c: 1 }), P.line(x + B / 2, y, x + B / 2, y - H, { c: 2, dash: true }), P.text(x + B / 2, y + 13, b + " ft", { size: 13 }), P.text(x + B / 2 + 8, y - H * 0.28, h, { size: 13 }), P.text(x + B + dx / 2 + 10, y + dy / 2 + 14, L + " ft", { size: 13, anchor: "start" })], "Triangular prism"),
            hint: R`Find the area of the triangular end first.`,
            why: [R`Triangle: $\frac12\times ${b}\times ${h}=${(b * h) / 2}$ square ft.`, R`Multiply by the length: $${(b * h) / 2}\times ${L}=${(b * h * L) / 2}\text{ ft}^3$.`],
          };
        },
        (r) => {
          const k = r.int(2, 4), t = r.pick(["volume", "surface area", "total length of the edges"]), e = { volume: 3, "surface area": 2, "total length of the edges": 1 }[t];
          const b = r.int(2, 5), V = [12 * b, 6 * b * b, b ** 3][e - 1];
          return {
            lv: 3, q: R`Every edge of a box is made ${k} times as long. The old ${t} was $${V}$ ${["cm", "square cm", "cubic cm"][e - 1]}. What is the new one?`, a: V * k ** e, v: [12 * b * k, 6 * (b * k) ** 2, (b * k) ** 3][e - 1],
            hint: R`How many directions get stretched when you measure ${t}?`,
            why: [R`${e === 3 ? "Volume is length × width × height, so it is stretched three times" : e === 2 ? "Each face is a length × a width, so its area is stretched twice" : "Lengths are stretched once"}.`, R`It is multiplied by $${Array(e).fill(k).join(R`\times `)}${e > 1 ? "=" + k ** e : ""}$.`, R`$${V}\times ${k ** e}=${V * k ** e}$.`],
          };
        },
        (r) => {
          const a = r.int(4, 10) * 5, c = r.int(3, 6) * 5, up = r.int(2, 6), V = a * c * up, lit = r.bool();
          const H = 30, w0 = 12;
          return lit ? {
            lv: 3, q: R`A fish tank is $${a}$ cm long and $${c}$ cm wide. You pour in $${N((a * c * up * 2) / 1000)}$ liters of water. How many cm deep is it? ($1$ L $=1000\text{ cm}^3$)`, a: 2 * up, v: (a * c * up * 2) / 1000 / ((a / 100) * (c / 100)) / 10, fig: box(a, H, c, a + " cm", "", c + " cm", { water: 0.4 }),
            hint: R`Change the liters to cubic cm. Then it is a box with a missing height.`,
            why: [R`$${N((a * c * up * 2) / 1000)}$ L is $${th(a * c * up * 2)}\text{ cm}^3$.`, R`The bottom of the tank has area $${a}\times ${c}=${th(a * c)}\text{ cm}^2$.`, R`Depth: $${th(a * c * up * 2)}\div ${th(a * c)}=${2 * up}$ cm.`],
          } : {
            lv: 3, q: R`A tank is $${a}$ cm long and $${c}$ cm wide, with water $${w0}$ cm deep. A stone is dropped in and sinks. The water is now $${w0 + up}$ cm deep. What is the volume of the stone in cubic cm?`, a: V, v: a * c * (w0 + up) - a * c * w0, fig: box(a, H, c, a + " cm", "", c + " cm", { water: 0.45 }),
            hint: R`The stone pushes the water up. What shape is the extra layer?`,
            why: [R`The water rises $${w0 + up}-${w0}=${up}$ cm.`, R`The extra layer is a box $${a}$ by $${c}$ by $${up}$, and its volume equals the stone's.`, R`$${a}\times ${c}\times ${up}=${th(V)}\text{ cm}^3$.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    angles: {
      guide: {
        ideas: [
          R`Angles are measured in degrees. **Acute:** less than $90°$. **Right:** exactly $90°$. **Obtuse:** between $90°$ and $180°$. **Reflex:** between $180°$ and $360°$.`,
          R`Angles that make a straight line add to $180°$. Angles all the way around a point add to $360°$.`,
          R`When two lines cross, opposite angles (**vertical angles**) are equal.`,
          R`The angles of a triangle add to $180°$, and those of a four-sided shape add to $360°$. With $n$ sides the total is $(n-2)\times180°$.`,
          R`In an **isosceles** triangle, the angles opposite the two equal sides are equal.`,
        ],
        approach: [
          R`Mark everything you know on the picture, including right angles and equal angles.`,
          R`Pick the fact that fits: straight line, around a point, crossing lines, or a triangle.`,
          R`Add up the angles you know and subtract from $180°$ or $360°$.`,
          R`If you can't get the angle in one step, find a nearby angle first.`,
        ],
        ex: {
          q: R`An isosceles triangle has an angle of $40°$ between its two equal sides. Find the other angles.`,
          s: [R`The other two angles are equal, and together they make $180°-40°=140°$.`, R`Each is $140°\div2=70°$.`],
          a: R`$70°$ and $70°$`,
        },
        traps: [
          R`Pictures may not be to scale, so work from the numbers.`,
          R`Check which angle of an isosceles triangle is given: the one between the equal sides, or one at the base.`,
          R`Longer lines don't make a bigger angle. Only the opening matters.`,
        ],
        fig: sh({ pts: tri(50, 60), polys: ["ABC"], angles: { BAC: "50°", ABC: "60°", ACB: "70°" }, h: 200 }, 0.2),
        figcap: R`$50°+60°+70°=180°$, as in every triangle.`,
      },
      qs: [
        (r) => {
          const k = r.int(0, 3), d = [r.int(12, 84), 90, r.int(97, 172), r.int(190, 345)][k], T = ["acute", "right", "obtuse", "reflex"], s = r.pick([0, 20, 40, 110, 200]);
          return {
            q: k === 1 ? R`Two walls meet in a square corner. What kind of angle do they make?` : R`What kind of angle is $${d}°$?`, mc: T.map((x) => x[0].toUpperCase() + x.slice(1)), keep: true, ans: k, v: [d < 90, d === 90, d > 90 && d < 180, d > 180 && d < 360][k], fig: k === 1 ? undefined : rays([s, s + d], [[s, s + d, "", 2]], { h: 200 }),
            hint: R`Compare it with $90°$ and $180°$.`,
            why: k === 1 ? [R`A square corner is a quarter turn, which is $90°$.`, R`An angle of exactly $90°$ is a right angle.`] : [R`Compare with the landmarks $90°$ (a square corner) and $180°$ (a straight line).`, R`$${d}°$ is ${k === 0 ? R`less than $90°$` : k === 2 ? R`between $90°$ and $180°$` : R`more than $180°$`}, so it is ${T[k]}.`],
          };
        },
        (r) => {
          const a = r.int(25, 150), two = r.bool(0.5) && a < 110, b = two ? r.int(20, 150 - a) : 0, x = 180 - a - b;
          return {
            q: R`The bottom line is straight. Find $x$, in degrees.`, a: x, v: (() => { let t = a + b, c = 0; while (t < 180) { t++; c++; } return c; })(),
            fig: two ? rays([0, a, a + b, 180], [[0, a, deg(a), 0], [a, a + b, deg(b), 0], [a + b, 180, "x"]], { y: 112, h: 130 }) : rays([0, a, 180], [[0, a, deg(a), 0], [a, 180, "x"]], { y: 112, h: 130 }),
            hint: R`Angles along a straight line add to $180°$.`,
            why: [R`The angles make a straight line, so they add to $180°$.`, two ? R`$${a}+${b}=${a + b}$, so $x=180-${a + b}=${x}$.` : R`$x=180-${a}=${x}$.`],
          };
        },
        (r) => {
          let a, b, c, x; do { a = r.int(50, 130); b = r.int(50, 130); c = r.int(50, 110); x = 360 - a - b - c; } while (x < 40 || x > 130);
          return {
            q: R`Find $x$, in degrees.`, a: x, v: (() => { let t = a + b + c, n = 0; while (t < 360) { t++; n++; } return n; })(), fig: rays([0, a, a + b, a + b + c], [[0, a, deg(a), 0], [a, a + b, deg(b), 0], [a + b, a + b + c, deg(c), 0], [a + b + c, 360, "x"]]),
            hint: R`The angles go all the way around the point.`,
            why: [R`A full turn is $360°$.`, R`The known angles add to $${a}+${b}+${c}=${a + b + c}$.`, R`$x=360-${a + b + c}=${x}$.`],
          };
        },
        (r) => {
          let a; do { a = r.int(32, 148); } while (Math.abs(a - 90) < 8);
          return {
            lv: 2, q: R`Two straight lines cross. Find $x$ and $y$, in degrees.`, a: [a, 180 - a], labels: ["x", "y"], v: [angleAt([-1, 0], [0, 0], [-Math.cos((a * Math.PI) / 180), -Math.sin((a * Math.PI) / 180)]), angleAt([-1, 0], [0, 0], [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)])],
            fig: rays([0, a, 180, 180 + a], [[0, a, deg(a), 0], [a, 180, "y"], [180, 180 + a, "x"]]),
            hint: R`$x$ is directly opposite the given angle. $y$ is next to it on a straight line.`,
            why: [R`$x$ is opposite the $${a}°$ angle, and opposite angles are equal: $x=${a}$.`, R`$y$ and $${a}°$ make a straight line: $y=180-${a}=${180 - a}$.`],
          };
        },
        (r) => {
          let a, b; do { a = r.int(28, 100); b = r.int(28, 100); } while (180 - a - b < 28); const p = tri(a, b), x = 180 - a - b, rt = r.bool(0.25), q = rt ? tri(90, b > 75 ? 40 : b) : p, B = rt ? (b > 75 ? 40 : b) : b, X = rt ? 90 - B : x;
          return {
            q: R`Find $x$, in degrees.`, a: X, v: angleAt(q.A, q.C, q.B), fig: sh({ pts: q, polys: ["ABC"], angles: rt ? { ABC: deg(B), ACB: "x" } : { BAC: deg(a), ABC: deg(b), ACB: "x" }, right: rt ? ["BAC"] : [], h: 200 }, 0.25),
            hint: rt ? R`The small square marks a right angle, $90°$.` : R`The three angles of a triangle add to $180°$.`,
            why: [R`The angles of a triangle add to $180°$.`, rt ? R`The known ones are $90+${B}=${90 + B}$.` : R`The known ones are $${a}+${b}=${a + b}$.`, R`$x=180-${rt ? 90 + B : a + b}=${X}$.`],
          };
        },
        (r) => {
          const b = r.int(28, 76), top = 180 - 2 * b, gt = r.bool(), p = tri(b, b);
          const tick = (u, v) => { const m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], L = Math.hypot(v[0] - u[0], v[1] - u[1]), s = 0.035 * Math.max(1, p.C[1]), n = [(-(v[1] - u[1]) / L) * s, ((v[0] - u[0]) / L) * s]; return [[m[0] + n[0], m[1] + n[1]], [m[0] - n[0], m[1] - n[1]]]; };
          const [t1, t2] = tick(p.A, p.C), [t3, t4] = tick(p.B, p.C);
          return {
            lv: 2, q: R`The two sides with a small mark are equal. Find $x$, in degrees.`, a: gt ? b : top, v: gt ? angleAt(p.B, p.A, p.C) : angleAt(p.A, p.C, p.B),
            fig: sh({ pts: { ...p, D: t1, E: t2, F: t3, G: t4 }, polys: ["ABC"], segs: [["D", "E"], ["F", "G"]], angles: gt ? { ACB: deg(top), ABC: "x" } : { BAC: deg(b), ACB: "x" }, h: 200 }, 0.25),
            hint: R`The two angles at the bottom, opposite the equal sides, are the same size.`,
            why: gt ? [R`The two bottom angles are equal. Together they make $180-${top}=${2 * b}$.`, R`$x=${2 * b}\div2=${b}$.`] : [R`The two bottom angles are equal, so both are $${b}°$. Together that is $${2 * b}°$.`, R`$x=180-${2 * b}=${top}$.`],
          };
        },
        (r) => {
          const q = r.bool(), n = r.int(5, 10), nm = { 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon" }[n]; let a, b, c, x; do { a = r.int(60, 130); b = r.int(60, 130); c = r.int(60, 130); x = 360 - a - b - c; } while (x < 50 || x > 140);
          const S = (n - 2) * 180, each = S % n === 0 && r.bool();
          return q ? {
            lv: 2, q: R`Three angles of a four-sided shape are $${a}°$, $${b}°$ and $${c}°$. What is the fourth, in degrees?`, a: x, v: 180 + 180 - (a + b + c), hint: R`A diagonal cuts it into two triangles.`,
            why: [R`A diagonal makes two triangles, so the angles add to $2\times180=360$.`, R`$${a}+${b}+${c}=${a + b + c}$.`, R`The fourth is $360-${a + b + c}=${x}$.`],
          } : {
            lv: 3, q: each ? R`What is the size of each inside angle of a **regular** ${nm} ($${n}$ equal sides and angles), in degrees?` : R`What do the inside angles of a ${nm} ($${n}$ sides) add up to, in degrees?`, a: each ? S / n : S, v: each ? 180 - 360 / n : num.sum(() => 180, 1, n - 2), hint: R`From one corner, draw lines to all the others. How many triangles do you get?`,
            why: [R`Lines from one corner cut it into $${n}-2=${n - 2}$ triangles.`, R`The total is $${n - 2}\times180=${S}$.`, ...(each ? [R`All $${n}$ angles are equal: $${S}\div ${n}=${S / n}$.`] : [])],
          };
        },
        (r) => {
          let a, b; do { a = r.int(30, 85); b = r.int(30, 85); } while (a + b > 140 || a + b < 70); const p = tri(a, b), ex = 180 - b;
          return {
            lv: 3, q: R`The bottom line is straight. Find $x$, in degrees.`, a: 180 - a - b, v: angleAt(p.A, p.C, p.B), fig: sh({ pts: { ...p, D: [1.55, 0] }, polys: ["ABC"], segs: [["B", "D", { c: 1 }]], angles: { BAC: deg(a), CBD: deg(ex), ACB: "x" }, h: 200 }, 0.14),
            hint: R`First find the angle inside the triangle next to $${ex}°$.`,
            why: [R`Next to $${ex}°$ on the straight line, the triangle's inside angle is $180-${ex}=${b}$.`, R`The triangle's angles add to $180$: $x=180-${a}-${b}$.`, R`$x=${180 - a - b}$.`],
          };
        },
        (r) => {
          const h = r.int(1, 11), half = r.bool(), m = half ? 30 : 0, H = h * 30 + m / 2, M = m * 6; let d = Math.abs(H - M); if (d > 180) d = 360 - d;
          const pt = (t, l) => [100 + l * Math.sin((t * Math.PI) / 180), 92 - l * Math.cos((t * Math.PI) / 180)], it = [P.circle(100, 92, 84, { w: 2 })]; for (let i = 1; i <= 12; i++) { const q = pt(i * 30, 70); it.push(P.text(q[0], q[1], i, { size: 13 })); } const A = pt(H, 38), B = pt(M, 56); it.push(P.line(100, 92, A[0], A[1], { c: 2, w: 4 }), P.line(100, 92, B[0], B[1], { c: 1, w: 2.4 }), P.dot(100, 92, "", { r: 4 }));
          return {
            lv: 3, q: R`What is the smaller angle between the hands of a clock at ${h}:${half ? "30" : "00"}, in degrees?`, a: d, v: (() => { let a = 0, b = 0; for (let i = 0; i < (h * 60 + m); i++) { a += 0.5; b = (b + 6) % 360; } const t = Math.abs(a - b); return t > 180 ? 360 - t : t; })(), fig: fig.draw(200, 184, it, "Clock face"),
            hint: half ? R`At half past, the hour hand is halfway to the next number.` : R`How many degrees are there between one number and the next?`,
            why: [R`The $12$ numbers split $360°$ evenly, so from one number to the next is $30°$.`, half ? R`From $12$, the minute hand is at $180°$. The hour hand is halfway past $${h}$: $${h}\times30+15=${H}°$.` : R`The minute hand points to $12$ and the hour hand to $${h}$, which is $${h}\times30=${H}°$ around.`, half ? R`The difference is $${Math.abs(H - 180)}°$.` : H > 180 ? R`The smaller way around is $360-${H}=${d}°$.` : R`So the angle is $${d}°$.`],
          };
        },
      ],
    },
  });
})();
