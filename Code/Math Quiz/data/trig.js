/* Trigonometry */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P, PI = Math.PI;
  const rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI, sind = (d) => Math.sin(rad(d)), cosd = (d) => Math.cos(rad(d)), tand = (d) => Math.tan(rad(d));
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const ang = (a, b, c) => deg(Math.acos(((a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1])) / (dist(a, b) * dist(c, b))));
  /* rounded decimal answer to d places, checked against an independently computed value */
  const ap = (x, d, w) => ({ a: x.toFixed(d), tol: 1.01 * 10 ** -d, ...(w === undefined ? {} : { v: Math.abs(w - x) <= 1e-6 * Math.max(1, Math.abs(x)) }) });
  const piA = (n, d = 1) => { const t = f.fr(n, d); return t === "0" ? "0" : t === "1" ? "pi" : t + "*pi"; };
  const piT = (n, d = 1) => { const [a, b] = f.fr(Math.abs(n), d).split("/"), s = n < 0 ? "-" : ""; return a === "0" ? "0" : s + (b ? R`\frac{${a === "1" ? "" : a}\pi}{${b}}` : (a === "1" ? "" : a) + R`\pi`); };
  const A = (d) => piA(d, 180), T = (d) => piT(d, 180);
  /* exact values at special angles, typed form */
  const BASE = { sin: { 0: "0", 30: "1/2", 45: "sqrt(2)/2", 60: "sqrt(3)/2", 90: "1" }, tan: { 0: "0", 30: "sqrt(3)/3", 45: "1", 60: "sqrt(3)", 90: "DNE" }, sec: { 0: "1", 30: "2*sqrt(3)/3", 45: "sqrt(2)", 60: "2", 90: "DNE" } };
  const ref = (d) => { d = f.mod(d, 360); return d <= 90 ? d : d <= 180 ? 180 - d : d <= 270 ? d - 180 : 360 - d; };
  const ex = (fn, d) => {
    const t = ref(d), v = fn === "sin" ? sind(d) : fn === "cos" ? cosd(d) : fn === "tan" ? tand(d) : fn === "csc" ? 1 / sind(d) : fn === "sec" ? 1 / cosd(d) : 1 / tand(d);
    const b = { sin: BASE.sin[t], cos: BASE.sin[90 - t], tan: BASE.tan[t], cot: BASE.tan[90 - t], sec: BASE.sec[t], csc: BASE.sec[90 - t] }[fn];
    return b === "0" || b === "DNE" || v > 0 ? b : "-" + b;
  };
  const tx = (s) => (s === "DNE" ? R`\text{undefined}` : MQ.tex(s));
  const SP = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330], Q4 = SP.filter((d) => d % 90);
  const quad = (d) => Math.floor(f.mod(d, 360) / 90) + 1, RN = ["", "I", "II", "III", "IV"];
  const TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
  const circ = { x: (t) => Math.cos(t), y: (t) => Math.sin(t), t: [0, 2 * PI], c: 1 };
  /* unit circle with terminal sides at the given degree angles */
  const uc = (ds, o = {}) => fig.plot({ x: [-1.45, 1.45], y: [-1.45, 1.45], equal: true, w: 240, nonum: true, step: [1, 1], par: [circ].concat(o.arc === undefined ? [] : [{ x: (t) => 0.3 * Math.cos(t), y: (t) => 0.3 * Math.sin(t), t: [0, rad(o.arc)], c: 2 }]), segs: ds.flatMap(([d]) => [[0, 0, cosd(d), sind(d), { c: 2 }], ...(o.drop ? [[cosd(d), 0, cosd(d), sind(d), { c: 3, dash: true }]] : [])]), pts: ds.map(([d, l]) => [cosd(d), sind(d), l, { dx: cosd(d) * 24, dy: -sind(d) * 14 }]), alt: "Unit circle" });
  /* right triangle, angle theta at the left, right angle at bottom right */
  const rt = (adj, opp, L = {}, th = "θ") => fig.shape({ pts: { A: [0, 0], C: [adj, 0], B: [adj, opp] }, polys: ["ACB"], right: ["ACB"], angles: { CAB: th }, sides: { ...(L.adj ? { AC: L.adj } : {}), ...(L.opp ? { CB: L.opp } : {}), ...(L.hyp ? { AB: L.hyp } : {}) }, hide: ["A", "B", "C"] });
  /* general triangle from angle A, sides b and c */
  const tri = (Ad, b, c) => ({ A: [0, 0], B: [c, 0], C: [b * cosd(Ad), b * sind(Ad)] });
  const triF = (p, o) => fig.shape({ pts: p, polys: ["ABC"], ...o });
  const sols = (g) => { const S = []; for (let k = 0; k < 360; k++) if (Math.abs(g(rad(k))) < 1e-9) S.push(k); return S; };
  const sameSet = (g, L) => { const S = sols(g), M = [...L].sort((a, b) => a - b); return S.length === M.length && S.every((x, i) => x === M[i]); };
  const list = (L) => L.map((d) => "$" + T(d) + "$").join(", ");

  MQ.add("trig", {
    righttri: {
      guide: {
        ideas: [
          R`In a right triangle with acute angle $\theta$: $\sin\theta=\frac{\text{opp}}{\text{hyp}}$, $\cos\theta=\frac{\text{adj}}{\text{hyp}}$, $\tan\theta=\frac{\text{opp}}{\text{adj}}$.`,
          R`Reciprocals: $\csc\theta=\frac1{\sin\theta}$, $\sec\theta=\frac1{\cos\theta}$, $\cot\theta=\frac1{\tan\theta}$.`,
          R`**Cofunctions:** $\sin\theta=\cos(90^\circ-\theta)$, because the other acute angle swaps opposite and adjacent.`,
          R`Know by heart: $\sin30^\circ=\frac12$, $\sin45^\circ=\frac{\sqrt2}2$, $\sin60^\circ=\frac{\sqrt3}2$, and cosines in the reverse order. $\tan30^\circ=\frac{\sqrt3}3$, $\tan45^\circ=1$, $\tan60^\circ=\sqrt3$.`,
        ],
        approach: [
          R`Mark the angle, then label the sides opposite, adjacent and hypotenuse **from that angle**.`,
          R`Choose the ratio that uses the side you know and the side you want.`,
          R`Missing side: solve the ratio for it. Missing angle: use $\sin^{-1}$, $\cos^{-1}$ or $\tan^{-1}$.`,
          R`In word problems draw the triangle. Angles of elevation and depression are measured from the horizontal.`,
        ],
        ex: [
          {
            q: R`From $50$ m away, the top of a tree is at an elevation of $32^\circ$. How tall is the tree?`,
            s: [R`The height is opposite the angle and $50$ is adjacent, so use tangent: $\tan32^\circ=\frac h{50}$.`, R`$h=50\tan32^\circ\approx31.2$ m.`],
            a: R`About $31.2$ m`,
            fig: rt(50, 31.2, { adj: "50", opp: "h" }, "32°"),
          },
          {
            q: R`$\sin\theta=\frac5{13}$ with $\theta$ acute. Find $\tan\theta$.`,
            s: [R`Take opp $=5$ and hyp $=13$. Then adj $=\sqrt{169-25}=12$.`, R`$\tan\theta=\frac5{12}$.`],
            a: R`$\frac5{12}$`,
          },
        ],
        traps: [
          R`Check that your calculator is in degree mode when angles are in degrees.`,
          R`"Opposite" and "adjacent" depend on which angle you use. The hypotenuse doesn't.`,
          R`$\sin^{-1}x$ is the inverse function (an angle), not $\frac1{\sin x}$.`,
        ],
        fig: rt(8, 5, { adj: "adjacent", opp: "opp", hyp: "hyp" }),
      },
      qs: [
        (r) => {
          const t = r.pick(TRIP), [a, o] = r.shuffle([t[0], t[1]]), h = t[2], k = r.int(1, 3), fn = r.pick(["sin", "cos", "tan", "sec", "csc", "cot"]), M = { sin: [o, h, "opp", "hyp"], cos: [a, h, "adj", "hyp"], tan: [o, a, "opp", "adj"], csc: [h, o, "hyp", "opp"], sec: [h, a, "hyp", "adj"], cot: [a, o, "adj", "opp"] }[fn], th = Math.atan2(o, a), V = { sin: Math.sin(th), cos: Math.cos(th), tan: Math.tan(th), csc: 1 / Math.sin(th), sec: 1 / Math.cos(th), cot: 1 / Math.tan(th) };
          return {
            q: R`Find $${"\\" + fn}\theta$ as a fraction.`, a: f.fr(M[0], M[1]), v: V[fn], fig: rt(a, o, { adj: a * k, opp: o * k, hyp: h * k }), hint: R`Label the sides opposite, adjacent and hypotenuse from $\theta$.`,
            why: [R`From $\theta$: opposite $=${o * k}$, adjacent $=${a * k}$, hypotenuse $=${h * k}$.`, R`$${"\\" + fn}\theta=\frac{\text{${M[2]}}}{\text{${M[3]}}}=\frac{${M[0] * k}}{${M[1] * k}}${k > 1 ? "=" + f.frac(M[0], M[1]) : ""}$.`],
          };
        },
        (r) => {
          const k = r.int(0, 2), a = r.int(1, 5), c = a + r.int(1, 5), g = f.gcd(a, c), p = a / g, q = c / g, N = q * q - p * p, H = p * p + q * q;
          const D = [
            [R`\sin\theta=\frac{${p}}{${q}}`, R`\cos\theta`, `${f.rootA(N)}/${q}`, Math.cos(Math.asin(p / q)), [R`Let opp $=${p}$ and hyp $=${q}$. Then adj $=\sqrt{${q}^2-${p}^2}=${f.root(N)}$.`, R`$\cos\theta=\frac{\text{adj}}{\text{hyp}}=\frac{${f.root(N)}}{${q}}$.`]],
            [R`\cos\theta=\frac{${p}}{${q}}`, R`\tan\theta`, p === 1 ? f.rootA(N) : `${f.rootA(N)}/${p}`, Math.tan(Math.acos(p / q)), [R`Let adj $=${p}$ and hyp $=${q}$. Then opp $=\sqrt{${q}^2-${p}^2}=${f.root(N)}$.`, R`$\tan\theta=\frac{\text{opp}}{\text{adj}}=${p === 1 ? f.root(N) : R`\frac{${f.root(N)}}{${p}}`}$.`]],
            [R`\tan\theta=\frac{${p}}{${q}}`, R`\sin\theta`, `${p}/${f.rootA(H)}`.replace(/\/(\d+\*sqrt.*)$/, "/($1)"), Math.sin(Math.atan(p / q)), [R`Let opp $=${p}$ and adj $=${q}$. Then hyp $=\sqrt{${p}^2+${q}^2}=${f.root(H)}$.`, R`$\sin\theta=\frac{\text{opp}}{\text{hyp}}=\frac{${p}}{${f.root(H)}}$.`]],
          ][k];
          return { q: R`$\theta$ is acute and $${D[0]}$. Find $${D[1]}$ exactly.`, a: D[2], exact: true, v: D[3], why: D[4], hint: R`Draw a right triangle with these two sides and find the third by Pythagoras.`, whyfig: k === 0 ? rt(Math.sqrt(N), p, { opp: p, hyp: q }) : k === 1 ? rt(p, Math.sqrt(N), { adj: p, hyp: q }) : rt(q, p, { adj: q, opp: p }) };
        },
        (r) => {
          const th = r.int(20, 70), s = r.int(5, 40), [k, w] = r.sample(["opp", "adj", "hyp"], 2), U = { opp: sind(th), adj: cosd(th), hyp: 1 }, x = (s * U[w]) / U[k], pair = [k, w].sort().join(), fn = pair === "hyp,opp" ? "sin" : pair === "adj,hyp" ? "cos" : "tan", top = fn === "cos" ? "adj" : "opp", mul = w === top;
          const scale = s / U[k];
          const pts = [[0, 0], [scale * cosd(th), 0], [scale * cosd(th), scale * sind(th)]], L = { opp: dist(pts[1], pts[2]), adj: dist(pts[0], pts[1]), hyp: dist(pts[0], pts[2]) };
          return {
            q: R`Find $x$ to one decimal place.`, ...ap(x, 1, L[w]), fig: rt(U.adj, U.opp, { [k]: s, [w]: "x" }, th + "°"), hint: R`You know the ${{ opp: "opposite", adj: "adjacent", hyp: "hypotenuse" }[k]} and want the ${{ opp: "opposite", adj: "adjacent", hyp: "hypotenuse" }[w]}. Which ratio uses both?`,
            why: [R`The ratio linking these two sides is $${"\\" + fn}$: $${"\\" + fn}${th}^\circ=\frac{${mul ? "x" : s}}{${mul ? s : "x"}}$.`, mul ? R`$x=${s}${"\\" + fn}${th}^\circ\approx${x.toFixed(1)}$.` : R`$x=\frac{${s}}{${"\\" + fn}${th}^\circ}\approx${x.toFixed(1)}$.`],
          };
        },
        (r) => {
          const k = r.pick(["sin", "cos", "tan"]), a = r.int(3, 15), b = k === "tan" ? r.int(3, 15) : a + r.int(2, 10), th = deg({ sin: Math.asin(a / b), cos: Math.acos(a / b), tan: Math.atan(a / b) }[k]), L = { sin: { opp: a, hyp: b }, cos: { adj: a, hyp: b }, tan: { opp: a, adj: b } }[k];
          const w = k === "tan" ? ang([b, 0], [0, 0], [b, a]) : k === "sin" ? ang([1, 0], [0, 0], [Math.sqrt(b * b - a * a), a]) : ang([1, 0], [0, 0], [a, Math.sqrt(b * b - a * a)]);
          return { q: R`Find $\theta$ in degrees, to one decimal place.`, ...ap(th, 1, w), fig: rt(cosd(th), sind(th), L), hint: R`Set up the ratio, then use its inverse.`, why: [R`The given sides are ${k === "sin" ? "opposite and hypotenuse" : k === "cos" ? "adjacent and hypotenuse" : "opposite and adjacent"}: $${"\\" + k}\theta=\frac{${a}}{${b}}$.`, R`$\theta=${"\\" + k}^{-1}\left(\frac{${a}}{${b}}\right)\approx${th.toFixed(1)}^\circ$.`] };
        },
        (r) => {
          const [x, y, z] = [r.pick([30, 45, 60]), r.pick([30, 60]), r.int(2, 6)], K = { 30: [1, 4, 3], 45: [2, 4, 2], 60: [3, 4, 1] }, t2 = { 30: [1, 3], 45: [1, 1], 60: [3, 1] }, k = r.int(0, 2);
          const s2 = K[x], D = k === 0 ? [R`${z}\sin^2${x}^\circ+\tan^2${y}^\circ`, [z * s2[0] * t2[y][1] + 4 * t2[y][0], 4 * t2[y][1]], z * sind(x) ** 2 + tand(y) ** 2, [R`$\sin${x}^\circ=${tx(ex("sin", x))}$, so $\sin^2${x}^\circ=${f.frac(s2[0], 4)}$. $\tan${y}^\circ=${tx(ex("tan", y))}$, so $\tan^2${y}^\circ=${f.frac(...t2[y])}$.`, R`$${z}\cdot${f.frac(s2[0], 4)}+${f.frac(...t2[y])}`]] : k === 1 ? [R`${z}\sin${y}^\circ\cos${90 - y}^\circ`, [z * K[y][0], 4], z * sind(y) * cosd(90 - y), [R`$\sin${y}^\circ=${tx(ex("sin", y))}$ and $\cos${90 - y}^\circ=${tx(ex("cos", 90 - y))}$.`, R`$${z}\cdot${f.frac(K[y][0], 4)}`]] : [R`${z}\tan^2${y}^\circ-\cos^2${x}^\circ`, [4 * z * t2[y][0] - s2[2] * t2[y][1], 4 * t2[y][1]], z * tand(y) ** 2 - cosd(x) ** 2, [R`$\tan${y}^\circ=${tx(ex("tan", y))}$, so $\tan^2${y}^\circ=${f.frac(...t2[y])}$. $\cos${x}^\circ=${tx(ex("cos", x))}$, so $\cos^2${x}^\circ=${f.frac(s2[2], 4)}$.`, R`$${z}\cdot${f.frac(...t2[y])}-${f.frac(s2[2], 4)}`]];
          return { q: R`Without a calculator, evaluate $${D[0]}$.`, a: f.fr(...D[1]), v: D[2], hint: R`Use the 30-60-90 and 45-45-90 triangles.`, why: [D[3][0], D[3][1] + `=${f.frac(...D[1])}$.`] };
        },
        (r) => {
          const dep = r.bool(), th = r.int(12, 68), h = r.int(15, 120), d = r.int(20, 150), x = dep ? h / tand(th) : d * tand(th), w = r.pick(["lighthouse", "cliff", "tower"]);
          return {
            lv: 2, q: dep ? R`From the top of a ${w} $${h}$ m high, the angle of depression to a boat is $${th}^\circ$. How far is the boat from the base, in meters? (One decimal place.)` : R`From a point on level ground $${d}$ m from a ${w === "cliff" ? "mast" : w}, the angle of elevation of its top is $${th}^\circ$. How tall is it, in meters? (One decimal place.)`,
            ...ap(x, 1, dep ? (h * sind(90 - th)) / sind(th) : (d * sind(th)) / sind(90 - th)), fig: rt(cosd(th), sind(th), dep ? { opp: h, adj: "x" } : { adj: d, opp: "h" }, th + "°"), hint: dep ? R`The angle of depression equals the angle of elevation from the boat.` : R`The height is opposite the angle, and the distance is adjacent.`,
            why: dep ? [R`By alternate interior angles, the elevation from the boat is also $${th}^\circ$.`, R`$\tan${th}^\circ=\frac{${h}}{x}$, so $x=\frac{${h}}{\tan${th}^\circ}\approx${x.toFixed(1)}$ m.`] : [R`$\tan${th}^\circ=\frac{h}{${d}}$.`, R`$h=${d}\tan${th}^\circ\approx${x.toFixed(1)}$ m.`],
          };
        },
        (r) => {
          const x = r.int(5, 25), a = r.int(1, 3), c = r.int(1, 3), t = a * x + r.int(2, 10), b = t - a * x, d = 90 - t - c * x, [F, G] = r.pick([["sin", "cos"], ["tan", "cot"], ["sec", "csc"]]);
          return { lv: 2, q: R`$${"\\" + F}(${f.poly([a, b])})^\circ=${"\\" + G}(${f.poly([c, d])})^\circ$, with both angles acute. Find $x$.`, a: x, v: (90 - b - d) / (a + c), hint: R`Cofunctions are equal when the angles add to $90^\circ$.`, why: [R`$${"\\" + F}$ and $${"\\" + G}$ are cofunctions, so the angles are complementary: $(${f.poly([a, b])})+(${f.poly([c, d])})=90$.`, R`$${a + c}x=${90 - b - d}$, so $x=${x}$.`] };
        },
        (r) => {
          const a = r.int(20, 40), b = a + r.int(10, 30), d = r.int(20, 100), h = d / (1 / tand(a) - 1 / tand(b)), y = h / tand(b);
          return {
            lv: 3, q: R`The angle of elevation of a hilltop is $${a}^\circ$. After walking $${d}$ m straight toward it on level ground, the angle is $${b}^\circ$. How high is the hilltop, in meters? (One decimal place.)`, ...ap(h, 1, ((d * sind(a)) / sind(b - a)) * sind(b)),
            fig: fig.shape({ pts: { A: [0, 0], B: [d, 0], C: [d + y, 0], T: [d + y, h] }, segs: [["A", "C", { c: 1 }], ["C", "T", { c: 1 }], ["A", "T"], ["B", "T"]], right: ["ACT"], angles: { BAT: a + "°", CBT: b + "°" }, sides: { AB: d, CT: "h" }, w: 330 }), hint: R`Write $\cot$ or $\tan$ for each right triangle, using the same $h$.`,
            why: [R`Let $y$ be the distance left after walking. $y=\frac{h}{\tan${b}^\circ}$ and $y+${d}=\frac{h}{\tan${a}^\circ}$.`, R`Subtract: $${d}=h\left(\frac1{\tan${a}^\circ}-\frac1{\tan${b}^\circ}\right)\approx h(${(1 / tand(a) - 1 / tand(b)).toFixed(4)})$.`, R`$h\approx${h.toFixed(1)}$ m.`],
          };
        },
      ],
    },

    radians: {
      guide: {
        ideas: [
          R`One **radian** is the angle that cuts off an arc as long as the radius. A full turn is $2\pi$ radians, so $180^\circ=\pi$.`,
          R`Arc length: $s=r\theta$. Sector area: $A=\frac12r^2\theta$. Both need $\theta$ in radians.`,
          R`**Coterminal** angles differ by multiples of $2\pi$ and end in the same place.`,
          R`A point turning at angular speed $\omega$ (radians per unit time) at radius $r$ has linear speed $v=r\omega$.`,
        ],
        approach: [
          R`Degrees to radians: multiply by $\frac{\pi}{180}$ and reduce. Radians to degrees: multiply by $\frac{180}\pi$.`,
          R`For arcs and sectors, convert the angle to radians first, then use $s=r\theta$ or $A=\frac12r^2\theta$.`,
          R`To find a coterminal angle in $[0,2\pi)$, add or subtract $2\pi$ (written with the same denominator) until you land there.`,
          R`For rotation problems, turn revolutions into radians: one revolution is $2\pi$.`,
        ],
        ex: [
          {
            q: R`A sector of radius $6$ has angle $150^\circ$. Find its arc length and area.`,
            s: [R`$150^\circ=150\cdot\frac\pi{180}=\frac{5\pi}6$.`, R`$s=6\cdot\frac{5\pi}6=5\pi$.`, R`$A=\frac12\cdot36\cdot\frac{5\pi}6=15\pi$.`],
            a: R`$s=5\pi$, $A=15\pi$`,
          },
        ],
        traps: [
          R`$s=r\theta$ with $\theta$ in degrees gives nonsense. Convert first.`,
          R`An angle written without a degree sign is in radians. $\sin 2$ is not $\sin2^\circ$.`,
          R`A wheel's diameter must be halved before using $v=r\omega$.`,
        ],
        fig: fig.plot({ x: [-1.3, 1.6], y: [-1.2, 1.3], equal: true, w: 260, nonum: true, noaxes: true, par: [circ, { x: (t) => Math.cos(t), y: (t) => Math.sin(t), t: [0, 1], c: 2 }], segs: [[0, 0, 1, 0, { c: 2, label: "r", off: -12 }], [0, 0, Math.cos(1), Math.sin(1), { c: 2, label: "r", off: 10 }]], labels: [[1.08, 0.55, "arc = r", { c: 2 }], [0.4, 0.2, "1"]] }),
        figcap: R`An angle of $1$ radian, about $57.3^\circ$.`,
      },
      qs: [
        (r) => {
          const d = 15 * r.nz(-20, 30), x = d % 180 === 0 ? d + 15 : d;
          return { q: R`Convert $${x}^\circ$ to radians.`, a: A(x), v: (x / 360) * 2 * PI, hint: R`$180^\circ=\pi$ radians.`, why: [R`Multiply by $\frac{\pi}{180}$: $${x}\cdot\frac{\pi}{180}$.`, R`Divide top and bottom by $${f.gcd(x, 180)}$: $${T(x)}$.`] };
        },
        (r) => {
          const q = r.pick([3, 4, 5, 6, 8, 9, 10, 12]); let p; do { p = r.int(1, 2 * q + 5); } while (f.gcd(p, q) > 1);
          const s = r.pick([1, 1, -1]), x = (s * p * 180) / q;
          return { q: R`Convert $${piT(s * p, q)}$ radians to degrees.`, a: x, v: (((s * p) / q) * PI * 360) / (2 * PI), hint: R`Replace $\pi$ by $180^\circ$.`, why: [R`$${piT(s * p, q)}=\frac{${s * p}\cdot180^\circ}{${q}}$.`, R`$\frac{180}{${q}}=${180 / q}$, so the angle is $${x}^\circ$.`] };
        },
        (r) => {
          const d = r.pick([30, 40, 45, 60, 75, 80, 100, 120, 135, 150, 210, 225, 240, 270, 300]), R0 = r.int(2, 12), ar = r.bool(), [n, m] = ar ? [R0 * R0 * d, 360] : [R0 * d, 180];
          return {
            q: R`A circle has radius $${R0}$. Find the exact ${ar ? "area of the sector" : "length of the arc"} for a central angle of $${d}^\circ$.`, a: piA(n, m), v: ar ? num.int(() => (R0 * R0) / 2, 0, rad(d)) : num.int((t) => Math.hypot(R0 * Math.sin(t), R0 * Math.cos(t)), 0, rad(d)), fig: uc([[0, ""], [d, ""]], { arc: d }), hint: R`Convert to radians, then use ${ar ? R`$A=\frac12r^2\theta$` : R`$s=r\theta$`}.`,
            why: [R`$${d}^\circ=${T(d)}$ radians.`, ar ? R`$A=\frac12(${R0})^2\cdot${T(d)}=${piT(n, m)}$.` : R`$s=r\theta=${R0}\cdot${T(d)}=${piT(n, m)}$.`],
          };
        },
        (r) => {
          const q = r.pick([3, 4, 5, 6]); let b; do { b = r.int(1, 2 * q - 1); } while (f.gcd(b, q) > 1); const k = r.pick([-3, -2, -1, 1, 2, 3, 4]), p = b + 2 * q * k;
          return { q: R`Find the angle in $[0,2\pi)$ coterminal with $${piT(p, q)}$.`, a: piA(b, q), v: (() => { let x = (p * PI) / q; while (x < 0) x += 2 * PI; while (x >= 2 * PI) x -= 2 * PI; return x; })(), hint: R`A full turn is $2\pi=\frac{${2 * q}\pi}{${q}}$.`, why: [R`One turn is $2\pi=\frac{${2 * q}\pi}{${q}}$.`, R`${k > 0 ? "Subtract" : "Add"} it $${Math.abs(k)}$ time${Math.abs(k) > 1 ? "s" : ""}: $${piT(p, q)}${k > 0 ? "-" : "+"}\frac{${Math.abs(2 * q * k)}\pi}{${q}}=${piT(b, q)}$.`] };
        },
        (r) => {
          const R0 = r.int(3, 12), n = r.int(1, 9), m = r.pick([2, 4, 5]), k = r.int(0, 2), th = n / m, s = (R0 * n) / m, ar = (R0 * R0 * n) / (2 * m);
          const D = [[R`A central angle cuts off an arc of length $${f.num(s)}$ on a circle of radius $${R0}$. Find the angle in radians.`, f.fr(n, m), s / R0, [R`$s=r\theta$, so $\theta=\frac{s}{r}$.`, R`$\theta=\frac{${f.num(s)}}{${R0}}=${f.frac(n, m)}$ radians.`]], [R`A central angle of $${f.num(th)}$ radians cuts off an arc of length $${f.num(s)}$. Find the radius.`, R0, s / th, [R`$s=r\theta$, so $r=\frac{s}{\theta}$.`, R`$r=\frac{${f.num(s)}}{${f.num(th)}}=${R0}$.`]], [R`A sector has radius $${R0}$ and area $${f.num(ar)}$. Find its arc length.`, f.fr(R0 * n, m), (2 * ar) / R0, [R`$A=\frac12r^2\theta$ and $s=r\theta$, so $A=\frac12rs$.`, R`$s=\frac{2A}{r}=\frac{${f.num(2 * ar)}}{${R0}}=${f.num(s)}$.`]]][k];
          return { lv: k === 2 ? 3 : 2, q: D[0], a: D[1], v: D[2], why: D[3], hint: k === 2 ? R`Combine $A=\frac12r^2\theta$ with $s=r\theta$.` : R`Rearrange $s=r\theta$.` };
        },
        (r) => {
          const k = r.int(1, 4), t = ((k - 1) * PI) / 2 + 0.25 + r.next() * 1.05, w = r.int(0, 1), x = +(t + w * 2 * PI).toFixed(1), o = [1, 2, 3, 4].map((i) => "Quadrant " + RN[i]), qd = Math.floor((x % (2 * PI)) / (PI / 2)) + 1, lo = Math.floor(x / (PI / 2));
          return { lv: 2, q: R`In which quadrant does an angle of $${x}$ radians end?`, mc: o, keep: true, ans: qd - 1, hint: R`Compare with $\frac\pi2\approx1.57$, $\pi\approx3.14$, $\frac{3\pi}2\approx4.71$ and $2\pi\approx6.28$.`, why: [x >= 2 * PI ? R`Subtract a full turn: $${x}-6.28\approx${(x - 2 * PI).toFixed(2)}$.` : R`$${x}$ is less than a full turn, $2\pi\approx6.28$.`, R`That lies between $${(((qd - 1) * PI) / 2).toFixed(2)}$ and $${((qd * PI) / 2).toFixed(2)}$, so it ends in Quadrant ${RN[qd]}.`], whyfig: uc([[deg(x), ""]]) };
        },
        (r) => {
          const D = 2 * r.int(5, 18), rpm = 10 * r.int(6, 30), wh = r.bool(), n = wh ? D * rpm : rpm * 2;
          return {
            lv: 2, q: wh ? R`A wheel of diameter $${D}$ in spins at $${rpm}$ revolutions per minute. Find the exact speed of a point on its rim, in inches per minute.` : R`A wheel spins at $${rpm}$ revolutions per minute. Find its exact angular speed in radians per **second**.`, a: wh ? piA(n) : piA(rpm, 30), v: wh ? rpm * PI * D : (rpm * 2 * PI) / 60, hint: R`One revolution is $2\pi$ radians.`,
            why: wh ? [R`$\omega=${rpm}\cdot2\pi=${2 * rpm}\pi$ radians per minute.`, R`The radius is $${D / 2}$ in, so $v=r\omega=${D / 2}\cdot${2 * rpm}\pi=${n}\pi$ in/min.`] : [R`$${rpm}$ revolutions is $${rpm}\cdot2\pi=${2 * rpm}\pi$ radians, each minute.`, R`Divide by $60$ seconds: $\frac{${2 * rpm}\pi}{60}=${piT(rpm, 30)}$ radians per second.`],
          };
        },
        (r) => {
          const a = r.int(2, 6), b = a + r.int(1, 5), d = r.pick([60, 90, 120, 135, 150, 240]), n = (b * b - a * a) * d;
          return {
            lv: 3, q: R`A windshield wiper turns through $${d}^\circ$. Its blade reaches from $${a}$ to $${b}$ units from the pivot. Find the exact area it wipes.`, a: piA(n, 360), v: num.int((x) => x * rad(d), a, b), hint: R`Subtract a small sector from a large one.`,
            fig: fig.plot({ x: [-b * 1.1, b * 1.1], y: [d > 180 ? -b * 0.75 : -b * 0.1, b * 1.1], equal: true, w: 260, nonum: true, noaxes: true, par: [a, b].map((R0) => ({ x: (t) => R0 * Math.cos(t), y: (t) => R0 * Math.sin(t), t: [rad(90 - d / 2), rad(90 + d / 2)], c: 1 })), segs: [-1, 1].map((s) => [0, 0, b * cosd(90 + (s * d) / 2), b * sind(90 + (s * d) / 2), { c: 2 }]) }),
            why: [R`$${d}^\circ=${T(d)}$ radians.`, R`Area $=\frac12\theta(R^2-r^2)=\frac12\cdot${T(d)}\,(${b * b}-${a * a})$.`, R`$=\frac12\cdot${T(d)}\cdot${b * b - a * a}=${piT(n, 360)}$.`],
          };
        },
      ],
    },

    unitcircle: {
      guide: {
        ideas: [
          R`The angle $\theta$, measured counterclockwise from the positive $x$-axis, meets the unit circle at $(\cos\theta,\sin\theta)$. Then $\tan\theta=\frac{\sin\theta}{\cos\theta}$.`,
          R`The **reference angle** is the acute angle between the terminal side and the $x$-axis. It gives the size of the value, and the quadrant gives the sign.`,
          R`Positive functions by quadrant: I all, II sine, III tangent, IV cosine.`,
          R`For a point $(x,y)$ at distance $r$ from the origin: $\cos\theta=\frac xr$, $\sin\theta=\frac yr$, $\tan\theta=\frac yx$.`,
          R`Cosine is even and sine is odd: $\cos(-\theta)=\cos\theta$, $\sin(-\theta)=-\sin\theta$.`,
        ],
        approach: [
          R`Bring the angle into $[0,2\pi)$ and find its quadrant.`,
          R`Find the reference angle: $\theta$, $\pi-\theta$, $\theta-\pi$ or $2\pi-\theta$ in quadrants I to IV.`,
          R`Take the special-angle value and attach the sign for that quadrant.`,
          R`Given one value and a quadrant, use $\sin^2\theta+\cos^2\theta=1$ for the other, then choose its sign.`,
        ],
        ex: [
          {
            q: R`Find $\cos\frac{7\pi}6$ and $\tan\frac{7\pi}6$.`,
            s: [R`$\frac{7\pi}6$ is in quadrant III, with reference angle $\frac{7\pi}6-\pi=\frac\pi6$.`, R`There cosine is negative and tangent positive.`],
            a: R`$-\frac{\sqrt3}2$ and $\frac{\sqrt3}3$`,
          },
          {
            q: R`$\sin\theta=\frac35$ and $\theta$ is in quadrant II. Find $\cos\theta$.`,
            s: [R`$\cos^2\theta=1-\frac9{25}=\frac{16}{25}$.`, R`Cosine is negative in quadrant II.`],
            a: R`$-\frac45$`,
          },
        ],
        traps: [
          R`The point is $(\cos,\sin)$: cosine first.`,
          R`Reference angles are measured to the $x$-axis, never the $y$-axis.`,
          R`$\arcsin$ only returns angles in $[-\frac\pi2,\frac\pi2]$, so $\arcsin(\sin\theta)$ need not be $\theta$.`,
        ],
        fig: uc([[30, "30°"], [150, "150°"], [210, "210°"], [330, "330°"]], { drop: true }),
        figcap: R`Four angles with reference angle $30^\circ$. Their points are $\left(\pm\frac{\sqrt3}2,\pm\frac12\right)$: same sizes, different signs.`,
      },
      qs: [
        (r) => {
          const d = r.pick(SP), fn = r.pick(["sin", "cos"]), v = fn === "sin" ? sind(d) : cosd(d), t = ref(d), ax = d % 90 === 0;
          return {
            q: R`Find the exact value of $${"\\" + fn}${d ? T(d) : "0"}$.`.replace(/(sin|cos)0/, "$1 0"), a: ex(fn, d), exact: true, v, hint: R`Find the point on the unit circle. Is the ${fn === "sin" ? "$y$" : "$x$"}-coordinate positive or negative there?`,
            why: ax ? [R`The terminal side lies on an axis, at the point $(${Math.round(cosd(d))},${Math.round(sind(d))})$.`, R`$${"\\" + fn}$ is the ${fn === "sin" ? "$y$" : "$x$"}-coordinate: $${tx(ex(fn, d))}$.`] : [R`$${T(d)}$ is in quadrant ${RN[quad(d)]}, with reference angle $${T(t)}$.`, R`$${"\\" + fn}${T(t)}=${tx(ex(fn, t))}$, and $${"\\" + fn}$ is ${v > 0 ? "positive" : "negative"} in quadrant ${RN[quad(d)]}: $${tx(ex(fn, d))}$.`], whyfig: uc([[d, ""]], { drop: true }),
          };
        },
        (r) => {
          const d = r.pick(SP) + r.pick([-360, 0, 0, 360]), fn = r.pick(["tan", "tan", "sec", "csc", "cot"]), a = ex(fn, d), m = f.mod(d, 360), vals = { tan: [sind(d), cosd(d)], cot: [cosd(d), sind(d)], sec: [1, cosd(d)], csc: [1, sind(d)] }[fn], def = { tan: R`\frac{\sin\theta}{\cos\theta}`, cot: R`\frac{\cos\theta}{\sin\theta}`, sec: R`\frac1{\cos\theta}`, csc: R`\frac1{\sin\theta}` }[fn];
          const S = tx(ex("sin", d)), C = tx(ex("cos", d));
          return {
            lv: 2, q: R`Find the exact value of $${"\\" + fn}${d ? (d < 0 ? R`\left(${T(d)}\right)` : T(d)) : "(0)"}$. (Enter DNE if it is undefined.)`, a, exact: true, v: a === "DNE" ? Math.abs(vals[1]) < 1e-9 : vals[0] / vals[1], hint: R`$${"\\" + fn}\theta=${def}$.`,
            why: [R`${d !== m ? R`$${T(d)}$ is coterminal with $${T(m)}$. ` : ""}There $\cos\theta=${C}$ and $\sin\theta=${S}$.`, a === "DNE" ? R`$${"\\" + fn}\theta=${def}$ has a zero denominator, so it is undefined.` : R`$${"\\" + fn}\theta=${def}=${tx(a)}$.`],
          };
        },
        (r) => {
          const q = r.pick([5, 7, 8, 9, 10, 12]); let p; do { p = r.int(Math.ceil(q / 2) + 1, 2 * q - 1); } while (f.gcd(p, q) > 1 || 2 * p === q || 2 * p === 3 * q);
          const w = p < q ? 2 : 2 * p < 3 * q ? 3 : 4, n = w === 2 ? q - p : w === 3 ? p - q : 2 * q - p;
          return { q: R`Find the reference angle of $${piT(p, q)}$, in radians.`, a: piA(n, q), v: Math.asin(Math.abs(Math.sin((p * PI) / q))), hint: R`Which quadrant? Then measure to the nearest part of the $x$-axis.`, fig: uc([[(p * 180) / q, ""]], { arc: (p * 180) / q }), why: [R`$${piT(p, q)}$ lies in quadrant ${RN[w]}.`, R`The reference angle is $${w === 2 ? R`\pi-${piT(p, q)}` : w === 3 ? R`${piT(p, q)}-\pi` : R`2\pi-${piT(p, q)}`}=${piT(n, q)}$.`] };
        },
        (r) => {
          const t = r.pick(TRIP), [a, o] = r.shuffle([t[0], t[1]]), h = t[2], qd = r.int(1, 4), sx = qd === 1 || qd === 4 ? 1 : -1, sy = qd < 3 ? 1 : -1, th = Math.atan2(sy * o, sx * a), g = r.pick(["sin", "cos"]), w = r.pick([g === "sin" ? "cos" : "sin", "tan"]), G = g === "sin" ? [sy * o, h] : [sx * a, h], W = w === "tan" ? [sx * sy * o, a] : w === "cos" ? [sx * a, h] : [sy * o, h], oth = g === "sin" ? ["cos", sx * a] : ["sin", sy * o];
          return {
            lv: 2, q: R`$${"\\" + g}\theta=${f.frac(...G)}$ and $\theta$ is in quadrant ${RN[qd]}. Find $${"\\" + w}\theta$.`, a: f.fr(...W), v: Math[w](th), hint: R`Use $\sin^2\theta+\cos^2\theta=1$, then choose the sign from the quadrant.`,
            why: [R`$${"\\" + oth[0]}^2\theta=1-\left(${f.frac(Math.abs(G[0]), h)}\right)^2=\frac{${oth[1] ** 2}}{${h * h}}$.`, R`In quadrant ${RN[qd]}, $${"\\" + oth[0]}$ is ${oth[1] > 0 ? "positive" : "negative"}: $${"\\" + oth[0]}\theta=${f.frac(oth[1], h)}$.`, ...(w === "tan" ? [R`$\tan\theta=\frac{\sin\theta}{\cos\theta}=${f.frac(...W)}$.`] : [])], whyfig: uc([[deg(th), ""]], { drop: true }),
          };
        },
        (r) => {
          const x = r.nz(-6, 6), y = r.nz(-6, 6), N = x * x + y * y, fn = r.pick(["sin", "cos", "sec", "csc"]), [n, o] = f.sq(N), z = fn === "sin" || fn === "csc" ? y : x, rec = fn === "sec" || fn === "csc", rA = f.rootA(N), th = Math.atan2(y, x), val = { sin: Math.sin(th), cos: Math.cos(th), sec: 1 / Math.cos(th), csc: 1 / Math.sin(th) }[fn];
          const a = rec ? (z < 0 ? "-" : "") + (Math.abs(z) === 1 ? rA : `${rA}/${Math.abs(z)}`) : `${z}/(${rA})`, simple = o === 1 ? (rec ? f.fr(n, z) : f.fr(z, n)) : a, L = { sin: R`\frac yr`, cos: R`\frac xr`, sec: R`\frac rx`, csc: R`\frac ry` }[fn];
          return { lv: 2, q: R`The terminal side of $\theta$ passes through $(${x},${y})$. Find $${"\\" + fn}\theta$ exactly.`, a: simple, exact: true, v: val, fig: fig.plot({ x: [-7, 7], y: [-7, 7], equal: true, w: 240, segs: [[0, 0, x, y, { c: 1 }]], pts: [[x, y, `(${x}, ${y})`, { dx: 0, dy: y > 0 ? -13 : 13 }]] }), hint: R`Find the distance $r$ from the origin first.`, why: [R`$r=\sqrt{${f.par(x)}^2+${f.par(y)}^2}=${f.root(N)}$.`, R`$${"\\" + fn}\theta=${L}=${o === 1 ? (rec ? f.frac(n, z) : f.frac(z, n)) : rec ? (z < 0 ? "-" : "") + (Math.abs(z) === 1 ? f.root(N) : R`\frac{${f.root(N)}}{${Math.abs(z)}}`) : (z < 0 ? "-" : "") + R`\frac{${Math.abs(z)}}{${f.root(N)}}`}$.`] };
        },
        (r) => {
          const F = { sin: [1, 1, -1, -1], cos: [1, -1, -1, 1], tan: [1, -1, 1, -1] }, qd = r.int(1, 4); const [a, b] = r.sample(["sin", "cos", "tan"], 2);
          const s = (g) => (F[g][qd - 1] > 0 ? ">0" : "<0"), o = [1, 2, 3, 4].map((i) => "Quadrant " + RN[i]), where = (g) => [1, 2, 3, 4].filter((i) => F[g][i - 1] === F[g][qd - 1]).map((i) => RN[i]).join(" and ");
          return { q: R`$${"\\" + a}\theta${s(a)}$ and $${"\\" + b}\theta${s(b)}$. In which quadrant is $\theta$?`, mc: o, keep: true, ans: qd - 1, hint: R`List the quadrants where each condition holds.`, why: [R`$${"\\" + a}\theta${s(a)}$ in quadrants ${where(a)}.`, R`$${"\\" + b}\theta${s(b)}$ in quadrants ${where(b)}.`, R`The only one in both lists is quadrant ${RN[qd]}.`] };
        },
        (r) => {
          const n = r.int(1, 9), k = n / 10, t0 = Math.asin(k), u0 = Math.acos(k), L = [["sin", R`\sin(\pi-\theta)`, 1, Math.sin(PI - t0), R`$\pi-\theta$ is the mirror image of $\theta$ in the $y$-axis, so it has the same height.`], ["sin", R`\sin(\theta+\pi)`, -1, Math.sin(t0 + PI), R`Adding $\pi$ moves to the opposite point, which changes the sign of both coordinates.`], ["sin", R`\sin(-\theta)`, -1, Math.sin(-t0), R`$-\theta$ is the mirror image of $\theta$ in the $x$-axis, so the height changes sign.`], ["cos", R`\cos(-\theta)`, 1, Math.cos(-u0), R`$-\theta$ is the mirror image of $\theta$ in the $x$-axis, so the $x$-coordinate is the same.`], ["cos", R`\cos(\pi-\theta)`, -1, Math.cos(PI - u0), R`$\pi-\theta$ is the mirror image of $\theta$ in the $y$-axis, so the $x$-coordinate changes sign.`], ["sin", R`\cos\left(\tfrac\pi2-\theta\right)`, 1, Math.cos(PI / 2 - t0), R`Sine and cosine are cofunctions: $\cos(\frac\pi2-\theta)=\sin\theta$.`], ["cos", R`\cos(\theta+2\pi)`, 1, Math.cos(u0 + 2 * PI), R`$2\pi$ is a full turn, so the point is the same.`]], [g, e, s, v, w] = r.pick(L);
          return { lv: 2, q: R`$${"\\" + g}\theta=${k}$. Find $${e}$.`, a: s * k, v, hint: R`Sketch both angles on the unit circle and compare the points.`, why: [w, R`So $${e}=${s < 0 ? "-" : ""}${"\\" + g}\theta=${s * k}$.`], fig: uc([[35, "θ"]]) };
        },
        (r) => {
          const k = r.int(0, 2), d = k === 0 ? r.pick([120, 135, 150, 210, 225, 240, 300, 315, 330]) : k === 1 ? r.pick([210, 225, 240, 300, 315, 330, -30, -45, -60]) : r.pick([120, 135, 150, 210, 225, 240, 300, 315, 330]), fn = ["sin", "cos", "tan"][k], v = [Math.asin(sind(d)), Math.acos(cosd(d)), Math.atan(tand(d))][k], a = Math.round(deg(v)), rg = [R`\left[-\frac\pi2,\frac\pi2\right]`, R`[0,\pi]`, R`\left(-\frac\pi2,\frac\pi2\right)`][k];
          return { lv: 3, q: R`Find $\arc${fn}\left(${"\\" + fn}${d < 0 ? R`\left(${T(d)}\right)` : T(d)}\right)$ exactly, in radians.`, a: A(a), v, hint: R`$\arc${fn}$ only returns angles in $${rg}$.`, why: [R`$${"\\" + fn}\left(${T(d)}\right)=${tx(ex(fn, d))}$.`, R`We need the angle in $${rg}$ with that $${"\\" + fn}$. $${T(d)}$ is outside this interval.`, R`It is $${T(a)}$.`] };
        },
      ],
    },

    graphs: {
      guide: {
        ideas: [
          R`$y=\sin x$ and $y=\cos x$ have period $2\pi$ and range $[-1,1]$. Sine starts at $0$ going up. Cosine starts at its maximum.`,
          R`For $y=A\sin(B(x-C))+D$ with $B>0$: amplitude $|A|$, period $\frac{2\pi}B$, phase shift $C$ (right if positive), midline $y=D$.`,
          R`Maximum $D+|A|$, minimum $D-|A|$.`,
          R`$y=\tan x$ has period $\pi$ and vertical asymptotes at $x=\frac\pi2+n\pi$.`,
        ],
        approach: [
          R`From an equation: read off $A$ and $D$, compute the period, and factor out $B$ to see the shift.`,
          R`From a graph: midline $=\frac{\max+\min}2$, amplitude $=\frac{\max-\min}2$, then measure one full cycle for the period and use $B=\frac{2\pi}{\text{period}}$.`,
          R`Choose sine if the graph is on the midline at $x=0$, cosine if it is at a maximum or minimum there.`,
          R`Split one period into quarters to plot the five key points.`,
        ],
        ex: {
          q: R`Find the amplitude, period, phase shift and range of $y=-3\cos(2x-\pi)+1$.`,
          s: [R`Factor: $2x-\pi=2\left(x-\frac\pi2\right)$.`, R`Amplitude $|-3|=3$, period $\frac{2\pi}2=\pi$, shift $\frac\pi2$ to the right, midline $y=1$.`, R`Range: from $1-3$ to $1+3$.`],
          a: R`$3$, $\pi$, $\frac\pi2$ right, $[-2,4]$`,
          fig: fig.plot({ x: [0, 6.6], y: [-3, 5], fns: [{ f: (x) => -3 * Math.cos(2 * x - PI) + 1 }, { f: () => 1, c: 0, dash: true }] }),
        },
        traps: [
          R`The phase shift of $\sin(2x-\pi)$ is $\frac\pi2$, not $\pi$. Factor out the $2$ first.`,
          R`A larger $B$ makes the period shorter.`,
          R`Amplitude is never negative. A negative $A$ flips the graph.`,
        ],
      },
      qs: [
        (r) => {
          const a = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), b = r.int(2, 6), d = r.nz(-5, 5), fr = r.bool(0.35), fn = r.pick(["sin", "cos"]), p = fr ? [2 * b, 1] : [2, b];
          return { q: R`Find the amplitude and the exact period of $y=${a}${"\\" + fn}\left(${fr ? R`\frac{x}{${b}}` : b + "x"}\right)${f.sg(d)}$.`, a: [Math.abs(a), piA(...p)], labels: [R`\text{amplitude}`, R`\text{period}`], v: [(() => { let m = -99, n = 99; for (let i = 0; i < 4800; i++) { const y = a * Math[fn]((i * PI) / 1200) + d; m = Math.max(m, y); n = Math.min(n, y); } return (m - n) / 2; })(), (2 * PI) / (fr ? 1 / b : b)], hint: R`The period is $\frac{2\pi}{B}$, where $B$ multiplies $x$.`, why: [R`Amplitude $=|${a}|=${Math.abs(a)}$. The $${d}$ only moves the midline.`, R`$B=${fr ? R`\frac1{${b}}` : b}$, so the period is $\frac{2\pi}{${fr ? `1/${b}` : b}}=${piT(...p)}$.`] };
        },
        (r) => {
          const a = r.int(1, 4), d = r.int(-2, 3), b = r.pick([1, 2, 3, 4]), fn = r.pick(["sin", "cos"]), s = r.pick([1, -1]), F = (x) => s * a * Math[fn](b * x) + d, p = piT(2, b);
          return {
            lv: 2, q: R`The graph has equation $y=A${"\\" + fn}(Bx)+D$ with $B>0$. One full cycle takes $${p}$. Find $A$, $B$ and $D$.`, a: [s * a, b, d], labels: ["A", "B", "D"], v: [fn === "cos" ? F(0) - d : F(PI / (2 * b)) - d, (2 * PI) / ((2 * PI) / b), (d + a + (d - a)) / 2], fig: fig.plot({ x: [0, (2 * PI) / b + 0.6], y: [d - a - 1, d + a + 1], step: [1, 1], fns: [{ f: F }, { f: () => d, c: 0, dash: true }] }), hint: R`Get $D$ and $|A|$ from the highest and lowest points. The start of the graph gives the sign of $A$.`,
            why: [R`Max $${d + a}$ and min $${d - a}$: $D=\frac{${d + a}${f.sg(d - a)}}{2}=${d}$ and $|A|=${a}$.`, fn === "sin" ? R`From the midline at $x=0$ the graph goes ${s > 0 ? "up" : "down"}, so $A=${s * a}$.` : R`At $x=0$ the graph is at its ${s > 0 ? "maximum" : "minimum"}, so $A=${s * a}$.`, R`$B=2\pi\div${p}=${b}$.`],
          };
        },
        (r) => {
          const b = r.int(2, 4), [n, m] = r.pick([[1, 3], [1, 4], [1, 5], [1, 6], [3, 4]]), s = r.pick([1, -1]), a = r.int(2, 5), fn = r.pick(["sin", "cos"]), right = s > 0;
          const O = (t, w) => R`$${t}$ to the ${w ? "right" : "left"}`, ph = piT(n, m * b), raw = piT(n, m);
          return { lv: 2, q: R`Compared with $y=${a}${"\\" + fn}(${b}x)$, how is the graph of $y=${a}${"\\" + fn}\left(${b}x${right ? "-" : "+"}${raw}\right)$ shifted?`, mc: [O(ph, right), O(raw, right), O(ph, !right), O(raw, !right)], hint: R`Factor $${b}$ out of the bracket.`, why: [R`$${b}x${right ? "-" : "+"}${raw}=${b}\left(x${right ? "-" : "+"}${ph}\right)$.`, R`Replacing $x$ by $x${right ? "-" : "+"}${ph}$ shifts the graph $${ph}$ to the ${right ? "right" : "left"}.`] };
        },
        (r) => {
          const a = r.int(2, 6) * r.pick([1, -1]), d = r.nz(-6, 6), fn = r.pick(["sin", "cos"]), b = r.int(1, 4);
          return { q: R`What is the range of $y=${d}${a < 0 ? "-" : "+"}${Math.abs(a)}${"\\" + fn}(${f.co(b)}x)$?`, iv: `[${d - Math.abs(a)},${d + Math.abs(a)}]`, hint: R`$${"\\" + fn}$ takes every value from $-1$ to $1$.`, why: [R`$${Math.abs(a)}${"\\" + fn}(${f.co(b)}x)$ runs from $-${Math.abs(a)}$ to $${Math.abs(a)}$.`, R`Around the midline $y=${d}$ that gives $${d}-${Math.abs(a)}=${d - Math.abs(a)}$ up to $${d}+${Math.abs(a)}=${d + Math.abs(a)}$.`], whyfig: fig.plot({ x: [0, 7], y: [d - Math.abs(a) - 2, d + Math.abs(a) + 2], fns: [{ f: (x) => d + a * Math[fn](b * x) }, { f: () => d, c: 0, dash: true }] }) };
        },
        (r) => {
          const a = r.int(1, 3), b = r.pick([1, 2]), d = r.int(-1, 2), k = r.int(0, 3), F = [(x) => a * Math.sin(b * x) + d, (x) => -a * Math.sin(b * x) + d, (x) => a * Math.cos(b * x) + d, (x) => -a * Math.cos(b * x) + d][k], B = f.co(b) + "x", D = d ? f.sg(d) : "", E = [R`$y=${f.co(a)}\sin ${B}${D}$`, R`$y=${f.co(-a)}\sin ${B}${D}$`, R`$y=${f.co(a)}\cos ${B}${D}$`, R`$y=${f.co(-a)}\cos ${B}${D}$`];
          return { q: R`Which equation matches the graph${a > 1 ? "" : " shown"}?`, mc: [E[k], ...E.filter((_, i) => i !== k)], fig: fig.plot({ x: [-1, 7], y: [d - a - 1, d + a + 1], step: [1, 1], fns: [{ f: F }, { f: () => d, c: 0, dash: true }] }), hint: R`Look at $x=0$: is the graph at the midline, a maximum or a minimum?`, why: [k < 2 ? R`At $x=0$ the graph is on its midline $y=${d}$, so it is a sine.` : R`At $x=0$ the graph is at ${k === 2 ? "a maximum" : "a minimum"}, so it is a cosine.`, k < 2 ? R`It ${k === 0 ? "rises" : "falls"} from there, so the coefficient is ${k === 0 ? "positive" : "negative"}: ${E[k]}.` : R`Starting at ${k === 2 ? "the top means a positive" : "the bottom means a negative"} coefficient: ${E[k]}.`] };
        },
        (r) => {
          const b = r.int(1, 5), sh = r.bool(), k = r.int(0, 1), fn = k ? "cot" : "tan";
          const per = piA(1, b), first = k ? piA(1, b) : piA(1, 2 * b);
          return { lv: 2, q: R`For $y=${"\\" + fn}(${f.co(b)}x)$, find the exact period and the smallest **positive** $x$ where there is a vertical asymptote.`, a: [per, first], labels: [R`\text{period}`, "x"], v: [PI / b, (() => { for (let i = 1; i < 1300; i++) { const x = (i * PI) / (120 * b); if (Math.abs(k ? Math.sin(b * x) : Math.cos(b * x)) < 1e-9) return x; } return NaN; })()], hint: k ? R`$\cot u=\frac{\cos u}{\sin u}$ is undefined where $\sin u=0$.` : R`$\tan u=\frac{\sin u}{\cos u}$ is undefined where $\cos u=0$.`, why: [R`$${"\\" + fn}$ has basic period $\pi$, so the period is ${b === 1 ? R`$\pi$` : R`$\frac{\pi}{${b}}$`}.`, k ? R`$\sin(${f.co(b)}x)=0$ first happens for positive $x$ when $${f.co(b)}x=\pi$, so $x=${piT(1, b)}$.` : R`$\cos(${f.co(b)}x)=0$ first when $${f.co(b)}x=\frac\pi2$, so $x=${piT(1, 2 * b)}$.`], fig: fig.plot({ x: [-0.3, PI + 0.3], y: [-5, 5], fns: [{ f: (x) => (k ? 1 / Math.tan(b * x) : Math.tan(b * x)), jump: 4 }], nonum: true }) };
        },
        (r) => {
          const a = r.int(2, 6), d = a + r.int(2, 8), [fq, v] = r.pick([[1 / 6, 0.5], [1 / 3, -0.5], [1 / 2, -1], [1 / 4, 0], [2 / 3, -0.5], [3 / 4, 0]]), P0 = r.pick([12, 24]), t = fq * P0, y = d + a * v;
          return { lv: 3, q: R`The depth of water in a harbor varies like a cosine wave with period $${P0}$ hours. It is at its maximum of $${d + a}$ m at $t=0$, and its minimum is $${d - a}$ m. Find the depth at $t=${t}$ hours.`, a: f.num(y), v: d + a * Math.sin((2 * PI * t) / P0 + PI / 2), hint: R`Build $y=A\cos(Bt)+D$ from the maximum, minimum and period.`, fig: fig.plot({ x: [0, P0 * 1.1], y: [0, d + a + 2], fns: [{ f: (x) => d + a * Math.cos((2 * PI * x) / P0) }, { f: () => d, c: 0, dash: true }] }), why: [R`$D=\frac{${d + a}+${d - a}}2=${d}$, $A=\frac{${d + a}-${d - a}}2=${a}$, $B=\frac{2\pi}{${P0}}=${piT(1, P0 / 2)}$.`, R`At $t=${t}$: $y=${a}\cos\left(${piT(2 * t, P0)}\right)+${d}$.`, R`$\cos\left(${piT(2 * t, P0)}\right)=${v === 0.5 ? R`\frac12` : v === -0.5 ? R`-\frac12` : v}$, so $y=${f.num(y)}$ m.`] };
        },
        (r) => {
          const b = r.int(1, 5), a = r.int(2, 5), k = r.int(-a, a), fn = r.pick(["sin", "cos"]), top = Math.abs(k) === a, n = top ? b : 2 * b;
          return { lv: 3, q: R`How many solutions does $${a}${"\\" + fn}(${f.co(b)}x)=${k}$ have with $0\le x<2\pi$?`, a: n, v: (() => { let c = 0, g = (x) => a * Math[fn](b * x) - k, N = 7200, o = 0.00012345; for (let i = 0; i < N; i++) { const x = o + (i * 2 * PI) / N, y = o + ((i + 1) * 2 * PI) / N; if (top) { const u = Math.abs(g(x)), w = Math.abs(g(y)), z = Math.abs(g(o + ((i - 1) * 2 * PI) / N)); if (u < w && u <= z && u < 0.01) c++; } else if (g(x) * g(y) < 0) c++; } return c; })(), hint: R`How many full cycles fit in $[0,2\pi)$, and how often is the height $${k}$ reached in each?`, why: [R`The period is ${b === 1 ? R`$2\pi$, so exactly one cycle fits` : R`$${piT(2, b)}$, so $${b}$ full cycles fit`} in $[0,2\pi)$.`, top ? R`$${k}$ is the ${k > 0 ? "maximum" : "minimum"}, reached once per cycle.` : R`$${k}$ is strictly between $-${a}$ and $${a}$, so each cycle reaches it twice.`, R`Total: $${b}\cdot${top ? 1 : 2}=${n}$.`], fig: fig.plot({ x: [0, 2 * PI], y: [-a - 1, a + 1], fns: [{ f: (x) => a * Math[fn](b * x) }] }) };
        },
      ],
    },

    identities: {
      guide: {
        ideas: [
          R`**Pythagorean:** $\sin^2x+\cos^2x=1$, $\ 1+\tan^2x=\sec^2x$, $\ 1+\cot^2x=\csc^2x$.`,
          R`**Sum and difference:** $\sin(a\pm b)=\sin a\cos b\pm\cos a\sin b$, and $\cos(a\pm b)=\cos a\cos b\mp\sin a\sin b$.`,
          R`**Double angle:** $\sin2x=2\sin x\cos x$, and $\cos2x=\cos^2x-\sin^2x=2\cos^2x-1=1-2\sin^2x$.`,
          R`**Half angle:** $\cos^2x=\frac{1+\cos2x}2$ and $\sin^2x=\frac{1-\cos2x}2$.`,
        ],
        approach: [
          R`To simplify, write everything in sines and cosines, then combine or cancel.`,
          R`See $1-\sin^2x$ or $\sec^2x-1$? Replace it using a Pythagorean identity.`,
          R`To prove an identity, work on one side only (the messier one) until it becomes the other.`,
          R`For values at angles like $75^\circ$, split into special angles. When a quadrant is given, find the missing sine or cosine first.`,
        ],
        ex: [
          {
            q: R`Simplify $\frac{\sin^2x}{1-\cos x}$.`,
            s: [R`$\sin^2x=1-\cos^2x=(1-\cos x)(1+\cos x)$.`, R`Cancel $1-\cos x$.`],
            a: R`$1+\cos x$`,
          },
          {
            q: R`Find $\cos75^\circ$ exactly.`,
            s: [R`$\cos(45^\circ+30^\circ)=\cos45^\circ\cos30^\circ-\sin45^\circ\sin30^\circ$.`, R`$=\frac{\sqrt6}4-\frac{\sqrt2}4$.`],
            a: R`$\frac{\sqrt6-\sqrt2}4$`,
          },
        ],
        traps: [
          R`$\sin(a+b)\ne\sin a+\sin b$, and $\sin2x\ne2\sin x$.`,
          R`In $\cos(a+b)$ the middle sign flips to minus.`,
          R`One example where both sides agree doesn't prove an identity. One where they differ does disprove it.`,
        ],
      },
      qs: [
        (r) => {
          const c = r.pick([
            [R`\sin x\cot x`, R`\cos x`, [R`\sin x`, R`\tan x`, R`\sec x`], [R`$\cot x=\frac{\cos x}{\sin x}$.`, R`$\sin x\cdot\frac{\cos x}{\sin x}=\cos x$.`]],
            [R`\sec x-\sin x\tan x`, R`\cos x`, [R`\sin x`, R`\cot x`, R`1`], [R`In sines and cosines: $\frac1{\cos x}-\frac{\sin^2x}{\cos x}=\frac{1-\sin^2x}{\cos x}$.`, R`$\frac{\cos^2x}{\cos x}=\cos x$.`]],
            [R`\dfrac{1-\cos^2x}{\sin x\cos x}`, R`\tan x`, [R`\cot x`, R`\sin x`, R`\sec x`], [R`$1-\cos^2x=\sin^2x$.`, R`$\frac{\sin^2x}{\sin x\cos x}=\frac{\sin x}{\cos x}=\tan x$.`]],
            [R`\tan x+\cot x`, R`\sec x\csc x`, [R`1`, R`\sin x\cos x`, R`\sec x+\csc x`], [R`$\frac{\sin x}{\cos x}+\frac{\cos x}{\sin x}=\frac{\sin^2x+\cos^2x}{\sin x\cos x}$.`, R`$=\frac1{\sin x\cos x}=\sec x\csc x$.`]],
            [R`(\sec^2x-1)\cos^2x`, R`\sin^2x`, [R`\tan^2x`, R`\cos^2x`, R`1`], [R`$\sec^2x-1=\tan^2x$.`, R`$\frac{\sin^2x}{\cos^2x}\cdot\cos^2x=\sin^2x$.`]],
            [R`\dfrac{\sec x}{\csc x}`, R`\tan x`, [R`\cot x`, R`1`, R`\sin x\cos x`], [R`$\frac{\sec x}{\csc x}=\frac1{\cos x}\div\frac1{\sin x}$.`, R`$=\frac{\sin x}{\cos x}=\tan x$.`]],
            [R`\dfrac{\cos^2x}{1-\sin x}`, R`1+\sin x`, [R`1-\sin x`, R`\cos x`, R`\sin x-1`], [R`$\cos^2x=1-\sin^2x=(1-\sin x)(1+\sin x)$.`, R`Cancelling $1-\sin x$ leaves $1+\sin x$.`]],
            [R`\csc x-\cos x\cot x`, R`\sin x`, [R`\cos x`, R`\sec x`, R`\tan x`], [R`$\frac1{\sin x}-\frac{\cos^2x}{\sin x}=\frac{1-\cos^2x}{\sin x}$.`, R`$\frac{\sin^2x}{\sin x}=\sin x$.`]],
          ]);
          return { q: R`Simplify $${c[0]}$.`, mc: [c[1], ...c[2]].map((t) => `$${t}$`), hint: R`Write everything in terms of $\sin x$ and $\cos x$.`, why: c[3] };
        },
        (r) => {
          const [a, b, s] = r.pick([[45, 30, 1], [45, 30, -1], [60, 45, 1], [120, 45, 1], [135, 60, 1], [135, 30, 1], [45, 60, 1], [150, 45, 1], [225, 30, 1]]), d = a + s * b, fn = r.pick(["sin", "cos"]), v = fn === "sin" ? sind(d) : cosd(d);
          const big = Math.abs(v) > 0.5, sg = v < 0 ? "-" : "", ans = `${sg}(sqrt(6)${big ? "+" : "-"}sqrt(2))/4`, op = fn === "sin" ? (s > 0 ? "+" : "-") : s > 0 ? "-" : "+", D = (x) => x + R`^\circ`;
          return { lv: 2, q: R`Find $${"\\" + fn}${d}^\circ$ exactly.`, a: ans, exact: true, v, hint: R`$${d}^\circ=${a}^\circ${s > 0 ? "+" : "-"}${b}^\circ$.`, why: [R`$${d}^\circ=${a}^\circ${s > 0 ? "+" : "-"}${b}^\circ$.`, fn === "sin" ? R`$\sin${D(a)}\cos${D(b)}${op}\cos${D(a)}\sin${D(b)}$` : R`$\cos${D(a)}\cos${D(b)}${op}\sin${D(a)}\sin${D(b)}$`, R`$=\left(${tx(ex(fn, a))}\right)\left(${tx(ex("cos", b))}\right)${op}\left(${tx(ex(fn === "sin" ? "cos" : "sin", a))}\right)\left(${tx(ex("sin", b))}\right)=${tx(ans)}$.`] };
        },
        (r) => {
          const t = r.pick(TRIP), [a, o] = r.shuffle([t[0], t[1]]), h = t[2], qd = r.int(1, 4), x = (qd === 1 || qd === 4 ? 1 : -1) * a, y = (qd < 3 ? 1 : -1) * o, th = Math.atan2(y, x), g = r.pick(["sin", "cos"]), w = r.pick(["sin", "cos", "tan"]), S = 2 * x * y, C = x * x - y * y, W = w === "sin" ? [S, h * h] : w === "cos" ? [C, h * h] : [S, C];
          return { lv: 2, q: R`$${"\\" + g}\theta=${f.frac(g === "sin" ? y : x, h)}$ with $\theta$ in quadrant ${RN[qd]}. Find $${"\\" + w}2\theta$.`, a: f.fr(...W), v: Math[w](2 * th), hint: R`Find the other of $\sin\theta$, $\cos\theta$ first, with its sign.`, why: [R`In quadrant ${RN[qd]}, $${"\\" + (g === "sin" ? "cos" : "sin")}\theta=${f.frac(g === "sin" ? x : y, h)}$.`, ...(w !== "cos" ? [R`$\sin2\theta=2\sin\theta\cos\theta=2\left(${f.frac(y, h)}\right)\left(${f.frac(x, h)}\right)=${f.frac(S, h * h)}$.`] : []), ...(w !== "sin" ? [R`$\cos2\theta=\cos^2\theta-\sin^2\theta=\frac{${x * x}-${y * y}}{${h * h}}=${f.frac(C, h * h)}$.`] : []), ...(w === "tan" ? [R`$\tan2\theta=\frac{\sin2\theta}{\cos2\theta}=${f.frac(S, C)}$.`] : [])] };
        },
        (r) => {
          const [t, u] = r.sample(TRIP.slice(0, 4), 2), [a, o] = r.shuffle([t[0], t[1]]), [c, p] = r.shuffle([u[0], u[1]]), q2 = r.bool(), x = q2 ? -a : a, H = t[2] * u[2], s = r.pick([1, -1]), fn = r.pick(["sin", "cos"]), A1 = Math.atan2(o, x), B1 = Math.atan2(p, c), N = fn === "sin" ? o * c + s * x * p : x * c - s * o * p, sg = s > 0 ? "+" : "-", op = fn === "sin" ? sg : s > 0 ? "-" : "+";
          return { lv: 3, q: R`$\sin A=${f.frac(o, t[2])}$ with $A$ in quadrant ${q2 ? "II" : "I"}, and $\cos B=${f.frac(c, u[2])}$ with $B$ in quadrant I. Find $${"\\" + fn}(A${sg}B)$.`, a: f.fr(N, H), v: Math[fn](A1 + s * B1), hint: R`Find $\cos A$ and $\sin B$, then expand.`, why: [R`$\cos A=${f.frac(x, t[2])}$ and $\sin B=${f.frac(p, u[2])}$.`, fn === "sin" ? R`$\sin A\cos B${op}\cos A\sin B=\frac{${o * c}}{${H}}${op}\frac{${x * p}}{${H}}$.`.replace(/([+-])\\frac\{-(\d+)\}/, (m, z, n) => (z === "+" ? "-" : "+") + R`\frac{${n}}`) : R`$\cos A\cos B${op}\sin A\sin B=${f.frac(x * c, 1).startsWith("-") ? "-" : ""}\frac{${Math.abs(x * c)}}{${H}}${op}\frac{${o * p}}{${H}}$.`, R`$=${f.frac(N, H)}$.`] };
        },
        (r) => {
          const c = r.pick([
            [R`1-2\sin^2`, (k) => [R`\cos${2 * k}^\circ`, cosd(2 * k)], R`$1-2\sin^2x=\cos2x$`, (k) => 1 - 2 * sind(k) ** 2, "cos"],
            [R`2\cos^2`, (k) => [R`\cos${2 * k}^\circ`, cosd(2 * k)], R`$2\cos^2x-1=\cos2x$`, (k) => 2 * cosd(k) ** 2 - 1, "cos"],
            [R`2\sin`, (k) => [R`\sin${2 * k}^\circ`, sind(2 * k)], R`$2\sin x\cos x=\sin2x$`, (k) => 2 * sind(k) * cosd(k), "sin"],
          ]), k = r.pick([15, 22.5, 75, 67.5, 105]), E = c[0] === R`1-2\sin^2` ? R`1-2\sin^2${k}^\circ` : c[0] === R`2\cos^2` ? R`2\cos^2${k}^\circ-1` : R`2\sin${k}^\circ\cos${k}^\circ`, a = ex(c[4], 2 * k);
          return { lv: 2, q: R`Find the exact value of $${E}$.`, a, exact: true, v: c[3](k), hint: R`It matches a double-angle formula read from right to left.`, why: [R`${c[2]}, here with $x=${k}^\circ$.`, R`So the value is $${c[1](k)[0]}=${tx(a)}$.`] };
        },
        (r) => {
          const t = r.pick([...TRIP, [1, 1, 0], [1, 2, 0], [2, 3, 0], [1, 3, 0], [2, 4, 0]]), [a, b] = r.shuffle([t[0], t[1]]), s = r.pick([1, -1]), N = a * a + b * b;
          return { lv: 3, q: R`Find the exact maximum value of $${f.co(a)}\sin x${s > 0 ? "+" : "-"}${f.co(b)}\cos x$.`, a: f.rootA(N), exact: true, v: (() => { let m = 0, z = 0; for (let i = 0; i < 360000; i++) { const y = a * Math.sin(i / 57000) + s * b * Math.cos(i / 57000); if (y > m) m = y; } return m; })(), hint: R`Write it as $R\sin(x+\varphi)$.`, why: [R`$R\sin(x+\varphi)=R\cos\varphi\sin x+R\sin\varphi\cos x$, so $R\cos\varphi=${a}$ and $R\sin\varphi=${s * b}$.`, R`Square and add: $R^2=${a * a}+${b * b}=${N}$.`, R`Sine is at most $1$, so the maximum is $R=${f.root(N)}$.`], fig: fig.plot({ x: [0, 2 * PI], y: [-Math.sqrt(N) * 1.2, Math.sqrt(N) * 1.2], fns: [{ f: (x) => a * Math.sin(x) + s * b * Math.cos(x) }] }) };
        },
        (r) => {
          const L = [[R`$\sin^2x=\frac{1-\cos2x}{2}$`, true], [R`$(\sin x+\cos x)^2=1+\sin2x$`, true], [R`$\cos^4x-\sin^4x=\cos2x$`, true], [R`$\sin\left(x+\frac\pi2\right)=\cos x$`, true], [R`$\sin2x=2\sin x$`, false, R`x=\frac\pi2`], [R`$\cos(x+y)=\cos x+\cos y$`, false, R`x=y=0`], [R`$\sin x+\cos x=1$`, false, R`x=\pi`], [R`$\tan^2x-\sec^2x=1$`, false, R`x=0`]], T0 = r.sample(L.filter((x) => x[1]), 2), F0 = r.sample(L.filter((x) => !x[1]), 2);
          return { lv: 2, q: R`Which equations are identities (true wherever both sides are defined)?`, multi: [...T0, ...F0].map((x) => [x[0], x[1]]), hint: R`Try a simple value such as $0$ or $\frac\pi2$. One failure rules an equation out.`, why: [R`Not identities: ${F0.map((x) => R`${x[0]} fails at $${x[2]}$`).join(", and ")}.`, R`${T0.map((x) => x[0]).join(" and ")} follow from the Pythagorean, sum and double-angle formulas.`] };
        },
        {
          lv: 3, q: R`Order the steps that prove $\dfrac{1-\cos x}{\sin x}=\dfrac{\sin x}{1+\cos x}$, starting from the left side.`,
          order: [R`$\dfrac{1-\cos x}{\sin x}$`, R`$\dfrac{(1-\cos x)(1+\cos x)}{\sin x\,(1+\cos x)}$`, R`$\dfrac{1-\cos^2x}{\sin x\,(1+\cos x)}$`, R`$\dfrac{\sin^2x}{\sin x\,(1+\cos x)}$`, R`$\dfrac{\sin x}{1+\cos x}$`],
          hint: R`The target has $1+\cos x$ underneath. How could you bring it in?`, why: [R`Multiply the top and bottom by $1+\cos x$, which is $1$ in disguise.`, R`The top is a difference of squares, $1-\cos^2x=\sin^2x$, and one factor of $\sin x$ cancels.`],
        },
        {
          lv: 3, q: R`Prove that $\dfrac{\sin2x}{1+\cos2x}=\tan x$ wherever both sides are defined.`,
          proof: {
            model: [R`Start with the left side and use $\sin2x=2\sin x\cos x$ on top.`, R`For the bottom choose $\cos2x=2\cos^2x-1$, so that $1+\cos2x=2\cos^2x$.`, R`Then $\dfrac{\sin2x}{1+\cos2x}=\dfrac{2\sin x\cos x}{2\cos^2x}$.`, R`Cancel $2\cos x$, which is nonzero because $\tan x$ is defined: $\dfrac{\sin x}{\cos x}=\tan x$.`],
            rubric: [R`Works from one side only, not by assuming the result`, R`Uses the double-angle formula for sine`, R`Picks the form of $\cos2x$ that removes the $1$, or simplifies an equivalent form correctly`, R`Cancels correctly and reaches $\tan x$`],
          },
        },
      ],
    },

    equations: {
      guide: {
        ideas: [
          R`If $-1<k<1$, $\sin x=k$ has two solutions per turn: $\alpha$ and $\pi-\alpha$. $\cos x=k$ has $\alpha$ and $-\alpha$ (that is, $2\pi-\alpha$).`,
          R`$\tan x=k$ has solutions $\alpha+n\pi$, one every half turn.`,
          R`For **all** solutions, add $2\pi n$ (or $\pi n$ for tangent), with $n$ any integer.`,
          R`If the angle is $bx$, let $u=bx$. As $x$ runs over $[0,2\pi)$, $u$ runs over $[0,2\pi b)$, so there are more solutions.`,
        ],
        approach: [
          R`Get the equation in terms of one trig function of one angle. Use identities if there is a mix.`,
          R`Solve for the trig function as if it were a variable: isolate it, factor, or use the quadratic formula.`,
          R`Find the reference angle, then place it in the quadrants with the right sign.`,
          R`Discard values outside $[-1,1]$ for sine and cosine, and check that nothing in the original is undefined.`,
        ],
        ex: [
          {
            q: R`Solve $2\sin^2x-\sin x-1=0$ on $[0,2\pi)$.`,
            s: [R`Factor: $(2\sin x+1)(\sin x-1)=0$.`, R`$\sin x=1$ gives $x=\frac\pi2$.`, R`$\sin x=-\frac12$ gives quadrants III and IV: $\frac{7\pi}6,\frac{11\pi}6$.`],
            a: R`$\frac\pi2,\ \frac{7\pi}6,\ \frac{11\pi}6$`,
          },
          {
            q: R`Solve $\cos2x=\frac12$ on $[0,2\pi)$.`,
            s: [R`With $u=2x$ in $[0,4\pi)$: $u=\frac\pi3,\frac{5\pi}3,\frac{7\pi}3,\frac{11\pi}3$.`, R`Halve each one.`],
            a: R`$\frac\pi6,\frac{5\pi}6,\frac{7\pi}6,\frac{11\pi}6$`,
          },
        ],
        traps: [
          R`Don't divide both sides by $\sin x$ or $\cos x$. You lose the solutions where it is $0$. Factor instead.`,
          R`A calculator's $\sin^{-1}$ gives only one solution.`,
          R`For $\sin2x=k$, list solutions for $2x$ over two turns **before** dividing by $2$.`,
        ],
        fig: fig.plot({ x: [0, 2 * PI], y: [-1.4, 1.4], fns: [{ f: Math.sin, label: "y = sin x", at: 2.4 }, { f: () => -0.5, dash: true }], pts: [[(7 * PI) / 6, -0.5, "7π/6", { dx: -20, dy: 13 }], [(11 * PI) / 6, -0.5, "11π/6", { dx: 12, dy: 13 }]] }),
        figcap: R`$\sin x=-\frac12$ has two solutions in one turn.`,
      },
      qs: [
        (r) => {
          const fn = r.pick(["sin", "cos", "tan"]), d = r.pick(Q4), v = ex(fn, d), tv = Math.tan(rad(d)), S = SP.filter((x) => Math.abs((fn === "tan" ? tand(x) : fn === "sin" ? sind(x) : cosd(x)) - (fn === "tan" ? tv : fn === "sin" ? sind(d) : cosd(d))) < 1e-9 && (fn !== "tan" || x % 180 !== 90)), val = Math[fn](rad(d));
          return { q: R`Solve $${"\\" + fn} x=${tx(v)}$ for $0\le x<2\pi$.`, set: S.map(A), v: sameSet((x) => Math[fn](x) - val, S), hint: R`Find the reference angle, then the two quadrants where $${"\\" + fn}$ has this sign.`, why: [R`The reference angle is $${T(ref(d))}$.`, R`$${"\\" + fn}$ is ${val > 0 ? "positive" : "negative"} in quadrants ${S.map((x) => RN[quad(x)]).join(" and ")}.`, R`So $x=${S.map(T).join(",\\ ")}$.`], whyfig: uc(S.map((x) => [x, ""])) };
        },
        (r) => {
          const fn = r.pick(["sin", "cos"]), k = r.int(1, 3), s = r.pick([1, -1]), c = r.nz(-6, 6), V = [0, 1, 2, 3][k], val = (-s * Math.sqrt(V)) / 2, S = SP.filter((x) => Math.abs((fn === "sin" ? sind(x) : cosd(x)) - val) < 1e-9), K = V === 1 ? "1" : R`\sqrt{${V}}`;
          const e = r.int(1, 4), vt = tx(ex(fn, S[0]));
          return { q: R`Solve $${2 + e}${"\\" + fn} x${s > 0 ? "+" : "-"}${K}=${f.co(e)}${"\\" + fn} x$ for $0\le x<2\pi$.`, set: S.map(A), v: sameSet((x) => (2 + e) * Math[fn](x) + s * Math.sqrt(V) - e * Math[fn](x), S), hint: R`Collect the $${"\\" + fn} x$ terms first.`, why: [R`$2${"\\" + fn} x=${s > 0 ? "-" : ""}${K}$, so $${"\\" + fn} x=${vt}$.`, R`The reference angle is $${T(ref(S[0]))}$, in quadrants ${S.map((x) => RN[quad(x)]).join(" and ")}.`, R`$x=${S.map(T).join(",\\ ")}$.`] };
        },
        (r) => {
          const c = r.pick([[R`4\sin^2x-1=0`, (x) => 4 * Math.sin(x) ** 2 - 1, R`$\sin^2x=\frac14$, so $\sin x=\pm\frac12$`], [R`4\cos^2x-3=0`, (x) => 4 * Math.cos(x) ** 2 - 3, R`$\cos^2x=\frac34$, so $\cos x=\pm\frac{\sqrt3}2$`], [R`2\sin^2x-1=0`, (x) => 2 * Math.sin(x) ** 2 - 1, R`$\sin^2x=\frac12$, so $\sin x=\pm\frac{\sqrt2}2$`], [R`\tan^2x-3=0`, (x) => Math.tan(x) ** 2 - 3, R`$\tan x=\pm\sqrt3$`], [R`3\tan^2x-1=0`, (x) => 3 * Math.tan(x) ** 2 - 1, R`$\tan^2x=\frac13$, so $\tan x=\pm\frac{\sqrt3}3$`], [R`4\sin^2x-3=0`, (x) => 4 * Math.sin(x) ** 2 - 3, R`$\sin^2x=\frac34$, so $\sin x=\pm\frac{\sqrt3}2$`]]), S = SP.filter((d) => Math.abs(c[1](rad(d))) < 1e-9);
          return { lv: 2, q: R`Solve $${c[0]}$ for $0\le x<2\pi$.`, set: S.map(A), v: sameSet(c[1], S), hint: R`Isolate the square, then take both square roots.`, why: [c[2] + ".", R`The reference angle is $${T(ref(S[0]))}$. Both signs are allowed, so there is a solution in every quadrant.`, R`$x=${S.map(T).join(",\\ ")}$.`], whyfig: uc(S.map((x) => [x, ""])) };
        },
        (r) => {
          const fn = r.pick(["sin", "cos"]), h = r.pick([1, -1]), m = r.pick([1, -1, 2, -2, 3]), P0 = f.polyMul([2, -h], [1, -m]), F = (x) => f.polyV(P0, Math[fn](x)), S = SP.filter((d) => Math.abs(F(rad(d))) < 1e-9), g = R`${"\\" + fn} x`, dead = Math.abs(m) > 1;
          const s1 = SP.filter((d) => Math.abs(Math[fn](rad(d)) - h / 2) < 1e-9), s2 = SP.filter((d) => Math.abs(Math[fn](rad(d)) - m) < 1e-9);
          return { lv: 2, q: R`Solve $${f.lc(P0, [R`${"\\" + fn}^2x`, g, ""])}=0$ for $0\le x<2\pi$.`, set: S.map(A), v: sameSet(F, S), hint: R`It is a quadratic in $${g}$. Let $u=${g}$ and factor.`, why: [R`Factor: $(2${g}${f.sg(-h)})(${g}${f.sg(-m)})=0$.`, R`$${g}=${f.frac(h, 2)}$ gives $x=${s1.map(T).join(",\\ ")}$.`, dead ? R`$${g}=${m}$ is impossible, since $|${g}|\le1$.` : R`$${g}=${m}$ gives $x=${s2.map(T).join(",\\ ")}$.`] };
        },
        (r) => {
          const b = r.pick([2, 3]), fn = r.pick(["sin", "cos", "tan"]), val = r.pick(fn === "tan" ? [["1", 1], ["-1", -1], ["sqrt(3)", Math.sqrt(3)]] : [["1/2", 0.5], ["-1/2", -0.5], ["sqrt(3)/2", Math.sqrt(3) / 2], ["1", 1], ["0", 0], ["-sqrt(2)/2", -Math.SQRT1_2]]), F = (x) => Math[fn](b * x) - val[1], S = []; for (let d = 0; d < 360; d += 2.5) if (Math.abs(F(rad(d))) < 1e-9) S.push(d);
          const A2 = (d) => piA(2 * d, 360), T2 = (d) => piT(2 * d, 360);
          if (S.length > 6 || fn === "tan" && b === 3) return { lv: 2, q: R`Solve $\cos\left(\frac x2\right)=${tx(ex("cos", 60))}$ for $0\le x<4\pi$.`, set: [A(120), A(600)], v: Math.abs(cosd(60) - 0.5) < 1e-9 && Math.abs(cosd(300) - 0.5) < 1e-9, hint: R`Let $u=\frac x2$. What range does $u$ cover?`, why: [R`$u=\frac x2$ covers $[0,2\pi)$, and $\cos u=\frac12$ at $u=\frac\pi3,\frac{5\pi}3$.`, R`Double each: $x=\frac{2\pi}3,\frac{10\pi}3$.`] };
          return { lv: 2, q: R`Solve $${"\\" + fn}(${b}x)=${tx(val[0])}$ for $0\le x<2\pi$.`, set: S.map(A2), v: (() => { let c = 0; for (let i = 0; i < 1440; i++) if (Math.abs(F(rad(i / 4))) < 1e-9) c++; return c === S.length && c > 0; })(), hint: R`Let $u=${b}x$ and find every $u$ in $[0,${2 * b}\pi)$.`, why: [R`Let $u=${b}x$, which covers $[0,${2 * b}\pi)$.`, R`$${"\\" + fn} u=${tx(val[0])}$ at $u=${S.map((d) => T2(d * b)).join(",\\ ")}$.`, R`Divide by $${b}$: $x=${S.map(T2).join(",\\ ")}$.`] };
        },
        (r) => {
          const c = r.pick([
            [R`\sin2x=\cos x`, (x) => Math.sin(2 * x) - Math.cos(x), [R`$2\sin x\cos x-\cos x=0$, so $\cos x(2\sin x-1)=0$.`, R`$\cos x=0$: $\frac\pi2,\frac{3\pi}2$. $\sin x=\frac12$: $\frac\pi6,\frac{5\pi}6$.`]],
            [R`\sin2x=\sin x`, (x) => Math.sin(2 * x) - Math.sin(x), [R`$2\sin x\cos x-\sin x=0$, so $\sin x(2\cos x-1)=0$.`, R`$\sin x=0$: $0,\pi$. $\cos x=\frac12$: $\frac\pi3,\frac{5\pi}3$.`]],
            [R`\cos2x=\sin x`, (x) => Math.cos(2 * x) - Math.sin(x), [R`$1-2\sin^2x=\sin x$, so $(2\sin x-1)(\sin x+1)=0$.`, R`$\sin x=\frac12$: $\frac\pi6,\frac{5\pi}6$. $\sin x=-1$: $\frac{3\pi}2$.`]],
            [R`\cos2x=\cos x`, (x) => Math.cos(2 * x) - Math.cos(x), [R`$2\cos^2x-1=\cos x$, so $(2\cos x+1)(\cos x-1)=0$.`, R`$\cos x=-\frac12$: $\frac{2\pi}3,\frac{4\pi}3$. $\cos x=1$: $0$.`]],
            [R`2\cos^2x+3\sin x=3`, (x) => 2 * Math.cos(x) ** 2 + 3 * Math.sin(x) - 3, [R`$2(1-\sin^2x)+3\sin x-3=0$, so $(2\sin x-1)(\sin x-1)=0$.`, R`$\sin x=\frac12$: $\frac\pi6,\frac{5\pi}6$. $\sin x=1$: $\frac\pi2$.`]],
            [R`2\sin^2x=1+\cos x`, (x) => 2 * Math.sin(x) ** 2 - 1 - Math.cos(x), [R`$2(1-\cos^2x)=1+\cos x$, so $(2\cos x-1)(\cos x+1)=0$.`, R`$\cos x=\frac12$: $\frac\pi3,\frac{5\pi}3$. $\cos x=-1$: $\pi$.`]],
            [R`\sin2x+\sqrt3\sin x=0`, (x) => Math.sin(2 * x) + Math.sqrt(3) * Math.sin(x), [R`$\sin x(2\cos x+\sqrt3)=0$.`, R`$\sin x=0$: $0,\pi$. $\cos x=-\frac{\sqrt3}2$: $\frac{5\pi}6,\frac{7\pi}6$.`]],
          ]), S = SP.filter((d) => Math.abs(c[1](rad(d))) < 1e-9);
          return { lv: 3, q: R`Solve $${c[0]}$ for $0\le x<2\pi$.`, set: S.map(A), v: sameSet(c[1], S), hint: R`Use an identity so that only one trig function of $x$ remains, or so that you can factor.`, why: c[2] };
        },
        (r) => {
          const fn = r.pick(["sin", "cos", "tan"]), k = r.pick([0.2, 0.3, 0.35, 0.4, 0.6, 0.7, 0.8, 0.9]), s = r.pick([1, -1]), a = deg({ sin: Math.asin(k), cos: Math.acos(k), tan: Math.atan(k) }[fn]), S = { sin: s > 0 ? [a, 180 - a] : [180 + a, 360 - a], cos: s > 0 ? [a, 360 - a] : [180 - a, 180 + a], tan: s > 0 ? [a, 180 + a] : [180 - a, 360 - a] }[fn];
          return { lv: 2, q: R`Find both solutions of $${"\\" + fn} x=${s * k}$ with $0^\circ\le x<360^\circ$, to one decimal place.`, set: S.map((x) => x.toFixed(1)), tol: 0.101, v: S.every((x) => Math.abs(Math[fn](rad(x)) - s * k) < 1e-9), hint: R`Get a reference angle from $${"\\" + fn}^{-1}(${k})$.`, why: [R`Reference angle: $${"\\" + fn}^{-1}(${k})\approx${a.toFixed(1)}^\circ$.`, R`$${"\\" + fn}$ is ${s > 0 ? "positive" : "negative"} in quadrants ${S.map((x) => RN[quad(x)]).join(" and ")}.`, R`$x\approx${S[0].toFixed(1)}^\circ$ and $${S[1].toFixed(1)}^\circ$.`], whyfig: uc(S.map((x) => [x, ""])) };
        },
        (r) => {
          const d = r.pick([30, 45, 60]), fn = r.pick(["sin", "cos", "tan"]), v = tx(ex(fn, d)), O = { sin: R`$x=${T(d)}+2\pi n$ or $x=${T(180 - d)}+2\pi n$`, cos: R`$x=${T(d)}+2\pi n$ or $x=${T(360 - d)}+2\pi n$`, tan: R`$x=${T(d)}+\pi n$` }, only = R`$x=${T(d)}+2\pi n$ only`;
          return { lv: 2, q: R`Which gives **all** real solutions of $${"\\" + fn} x=${v}$, with $n$ any integer?`, mc: [O[fn], ...Object.keys(O).filter((k) => k !== fn).map((k) => O[k]), only], hint: R`Find the solutions in one turn, then the period.`, why: [R`$${T(d)}$ is one solution.`, { sin: R`Sine is also positive in quadrant II, at $\pi-${T(d)}=${T(180 - d)}$.`, cos: R`Cosine is also positive in quadrant IV, at $2\pi-${T(d)}=${T(360 - d)}$.`, tan: R`Tangent repeats every $\pi$, so adding $\pi n$ covers everything.` }[fn], R`All solutions: ${O[fn]}.`] };
        },
      ],
    },

    laws: {
      guide: {
        ideas: [
          R`In any triangle, side $a$ is opposite angle $A$, and so on.`,
          R`**Law of sines:** $\dfrac a{\sin A}=\dfrac b{\sin B}=\dfrac c{\sin C}$.`,
          R`**Law of cosines:** $c^2=a^2+b^2-2ab\cos C$. With $C=90^\circ$ it is Pythagoras.`,
          R`**Area:** $\frac12ab\sin C$, where $C$ is the angle between sides $a$ and $b$.`,
          R`**Ambiguous case (SSA):** given $A$ (acute), $a$ and $b$, let $h=b\sin A$. There is no triangle if $a<h$, one if $a=h$ or $a\ge b$, and two if $h<a<b$.`,
        ],
        approach: [
          R`Sketch and label. Do you know an angle **and** the side opposite it? If so, use the law of sines.`,
          R`Otherwise, with SAS or SSS, use the law of cosines.`,
          R`For an angle from three sides: $\cos C=\frac{a^2+b^2-c^2}{2ab}$.`,
          R`When the law of sines gives an angle $B$, check whether $180^\circ-B$ also fits with the given angle.`,
        ],
        ex: [
          {
            q: R`$a=7$, $b=5$, $C=60^\circ$. Find $c$.`,
            s: [R`This is SAS: $c^2=49+25-2(7)(5)\cos60^\circ=74-35=39$.`, R`$c=\sqrt{39}$.`],
            a: R`$\sqrt{39}\approx6.2$`,
          },
          {
            q: R`$A=40^\circ$, $B=75^\circ$, $a=10$. Find $b$.`,
            s: [R`$\frac b{\sin75^\circ}=\frac{10}{\sin40^\circ}$.`, R`$b=\frac{10\sin75^\circ}{\sin40^\circ}\approx15.0$.`],
            a: R`About $15.0$`,
          },
        ],
        traps: [
          R`$\sin^{-1}$ never returns an obtuse angle. In SSA problems look for the second one.`,
          R`In the law of cosines, do the multiplication before the subtraction: $74-70\cos C$ is not $4\cos C$.`,
          R`The angle in $c^2=a^2+b^2-2ab\cos C$ is the one opposite $c$.`,
        ],
        fig: fig.shape({ pts: tri(50, 6, 8), polys: ["ABC"], sides: { BC: "a", AC: "b", AB: "c" }, angles: { BAC: "A", ABC: "B", ACB: "C" }, hide: ["A", "B", "C"] }),
        figcap: R`Each side is named after the angle across from it.`,
      },
      qs: [
        (r) => {
          const A0 = r.int(35, 80), B0 = r.int(35, 75), a = r.int(5, 25), b = (a * sind(B0)) / sind(A0), p = tri(A0, b, (a * sind(A0 + B0)) / sind(A0));
          return { q: R`$A=${A0}^\circ$, $B=${B0}^\circ$ and $a=${a}$. Find $b$ to one decimal place.`, ...ap(b, 1, Math.abs(dist(p.B, p.C) - a) < 1e-9 && Math.abs(ang(p.A, p.B, p.C) - B0) < 1e-6 ? dist(p.A, p.C) : NaN), fig: triF(p, { angles: { BAC: A0 + "°", ABC: B0 + "°" }, sides: { BC: a, AC: "b" } }), hint: R`You know an angle and its opposite side, so use the law of sines.`, why: [R`$\frac{b}{\sin${B0}^\circ}=\frac{${a}}{\sin${A0}^\circ}$.`, R`$b=\frac{${a}\sin${B0}^\circ}{\sin${A0}^\circ}\approx${b.toFixed(1)}$.`] };
        },
        (r) => {
          const C0 = r.pick([60, 120]), a = r.int(3, 12); let b; do { b = r.int(3, 12); } while (a === b); const s = C0 === 60 ? 1 : -1, N = a * a + b * b - s * a * b, p = { C: [0, 0], A: [b, 0], B: [a * cosd(C0), a * sind(C0)] };
          return { q: R`$a=${a}$, $b=${b}$ and $C=${C0}^\circ$. Find $c$ exactly.`, a: f.rootA(N), exact: true, v: dist(p.A, p.B), fig: triF(p, { angles: { ACB: C0 + "°" }, sides: { BC: a, AC: b, AB: "c" } }), hint: R`Two sides and the angle between them: law of cosines.`, why: [R`$c^2=${a}^2+${b}^2-2(${a})(${b})\cos${C0}^\circ$, and $\cos${C0}^\circ=${C0 === 60 ? R`\frac12` : R`-\frac12`}$.`, R`$c^2=${a * a}+${b * b}${s > 0 ? "-" : "+"}${a * b}=${N}$.`, R`$c=${f.root(N)}$.`] };
        },
        (r) => {
          let a, b, c; do { a = r.int(4, 14); b = r.int(4, 14); c = r.int(5, 16); } while (a + b <= c + 1 || a + c <= b + 1 || b + c <= a + 1 || a * a + b * b === c * c);
          const K = a * a + b * b - c * c, C0 = deg(Math.acos(K / (2 * a * b))), p = { C: [0, 0], A: [b, 0], B: [a * cosd(C0), a * sind(C0)] }, hs = (a + b + c) / 2;
          return { lv: 2, q: R`A triangle has sides $a=${a}$, $b=${b}$, $c=${c}$. Find angle $C$ in degrees, to one decimal place.`, ...ap(C0, 1, deg(2 * Math.atan(Math.sqrt(((hs - a) * (hs - b)) / (hs * (hs - c)))))), fig: triF(p, { angles: { ACB: "?" }, sides: { BC: a, AC: b, AB: c } }), hint: R`Solve the law of cosines for $\cos C$.`, why: [R`$\cos C=\frac{a^2+b^2-c^2}{2ab}=\frac{${a * a}+${b * b}-${c * c}}{2(${a})(${b})}=\frac{${K}}{${2 * a * b}}$.`, R`$C=\cos^{-1}(${(K / (2 * a * b)).toFixed(4)})\approx${C0.toFixed(1)}^\circ$.`] };
        },
        (r) => {
          const k = r.bool(), a = 2 * r.int(2, 8), b = r.int(3, 14), C0 = k ? r.pick([30, 45, 60, 120, 135, 150]) : r.int(25, 140), t = { 30: ["", 1, 4], 150: ["", 1, 4], 45: [2, 1, 4], 135: [2, 1, 4], 60: [3, 1, 4], 120: [3, 1, 4] }[C0], p = { C: [0, 0], A: [b, 0], B: [a * cosd(C0), a * sind(C0)] }, S = Math.abs(p.A[0] * p.B[1]) / 2, n = f.fr(a * b, 4);
          const base = { fig: triF(p, { angles: { ACB: C0 + "°" }, sides: { BC: a, AC: b } }), hint: R`Area $=\frac12ab\sin C$.` };
          return k ? { ...base, q: R`Find the exact area of the triangle.`, a: t[0] ? `${n}*sqrt(${t[0]})` : n, exact: true, v: S, why: [R`The $${C0}^\circ$ angle is between the two given sides: area $=\frac12(${a})(${b})\sin${C0}^\circ$.`, R`$\sin${C0}^\circ=${tx(ex("sin", C0))}$, so the area is $${f.frac(a * b, 4) === "1" && t[0] ? "" : f.frac(a * b, 4)}${t[0] ? R`\sqrt{${t[0]}}` : ""}$.`] }
            : { ...base, q: R`Find the area of the triangle to one decimal place.`, ...ap(0.5 * a * b * sind(C0), 1, S), why: [R`The $${C0}^\circ$ angle is between the two given sides: area $=\frac12(${a})(${b})\sin${C0}^\circ$.`, R`$=${(a * b) / 2}\sin${C0}^\circ\approx${S.toFixed(1)}$.`] };
        },
        (r) => {
          const k = r.int(0, 3), b = 2 * r.int(4, 10), h = b / 2, a = k === 0 ? r.int(2, h - 1) : k === 1 ? h : k === 2 ? r.int(h + 1, b - 1) : r.int(b, b + 6), n = [0, 1, 2, 1][k];
          const cnt = (() => { const C = [b * cosd(30), b / 2], D = a * a - C[1] * C[1]; if (D < -1e-9) return 0; const rt0 = Math.sqrt(Math.max(0, D)), xs = rt0 < 1e-6 ? [C[0]] : [C[0] - rt0, C[0] + rt0]; return xs.filter((x) => x > 1e-9).length; })();
          return { lv: 3, q: R`How many different triangles have $A=30^\circ$, $b=${b}$ and $a=${a}$?`, a: n, v: cnt, hint: R`Compare $a$ with the height $h=b\sin A$ and with $b$.`, fig: fig.shape({ pts: { A: [0, 0], C: [b * cosd(30), h], X: [b * 1.6, 0] }, segs: [["A", "X", { c: 1 }], ["A", "C"]], angles: { XAC: "30°" }, sides: { AC: b }, hide: ["X"] }), why: [R`$h=b\sin A=${b}\cdot\frac12=${h}$ is the shortest distance from $C$ to the opposite side.`, [R`$a=${a}<${h}$: side $a$ is too short to reach, so there is no triangle.`, R`$a=${h}=h$: side $a$ just reaches, giving one right triangle.`, R`$${h}<${a}<${b}$: side $a$ can swing to two positions, giving two triangles.`, R`$a=${a}\ge b=${b}$: only one position lies on the correct side of $A$, giving one triangle.`][k]] };
        },
        (r) => {
          const c = r.pick([[R`$a$, $b$ and $C$`, 1, "SAS", "the angle is between the two sides, so no angle is paired with its opposite side"], [R`$a$, $b$ and $c$`, 1, "SSS", "no angle is known at all"], [R`$A$, $B$ and $a$`, 0, "AAS", "$a$ is opposite the known angle $A$"], [R`$A$, $B$ and $c$`, 0, "ASA", R`$C=180^\circ-A-B$, and then $c$ is opposite a known angle`], [R`$a$, $b$ and $A$`, 0, "SSA", "$a$ is opposite the known angle $A$"], [R`$b$, $c$ and $A$`, 1, "SAS", "the angle is between the two sides, so no angle is paired with its opposite side"], [R`$b$, $c$ and $B$`, 0, "SSA", "$b$ is opposite the known angle $B$"]]), o = ["Law of sines", "Law of cosines"];
          return { q: R`In a triangle with no right angle you know ${c[0]}. Which law lets you start?`, mc: o, keep: true, ans: c[1], hint: R`Do you have, or can you quickly get, an angle together with the side opposite it?`, why: [R`This is the ${c[2]} case: ${c[3]}.`, R`So start with the ${o[c[1]].toLowerCase()}.`] };
        },
        (r) => {
          const A0 = r.int(28, 60), h0 = r.int(8, 20); let a = r.int(h0 + 1, h0 + 10); const b = h0, B0 = deg(Math.asin((b * sind(A0)) / a)), C0 = 180 - A0 - B0, c = (a * sind(C0)) / sind(A0), p = tri(A0, b, c);
          return { lv: 2, q: R`$A=${A0}^\circ$, $a=${a}$ and $b=${b}$. Find angle $B$ in degrees, to one decimal place.`, ...ap(B0, 1, Math.abs(dist(p.B, p.C) - a) < 1e-6 ? ang(p.A, p.B, p.C) : NaN), fig: triF(p, { angles: { BAC: A0 + "°", ABC: "?" }, sides: { BC: a, AC: b } }), hint: R`Use the law of sines, then decide whether an obtuse $B$ is possible.`, why: [R`$\sin B=\frac{b\sin A}{a}=\frac{${b}\sin${A0}^\circ}{${a}}\approx${((b * sind(A0)) / a).toFixed(4)}$.`, R`$B\approx${B0.toFixed(1)}^\circ$ or $${(180 - B0).toFixed(1)}^\circ$.`, R`Since $b<a$, $B$ must be smaller than $A$, so $B\approx${B0.toFixed(1)}^\circ$.`] };
        },
        (r) => {
          const d1 = r.int(10, 40), d2 = r.int(10, 40), t = r.int(25, 110), C0 = 180 - t, D2 = d1 * d1 + d2 * d2 - 2 * d1 * d2 * cosd(C0), D = Math.sqrt(D2), p = { P: [0, 0], Q: [d1, 0], S: [d1 + d2 * cosd(t), d2 * sind(t)] };
          return { lv: 3, q: R`A ship sails $${d1}$ km in a straight line, turns left through $${t}^\circ$, then sails $${d2}$ km. How far is it from where it started, in km? (One decimal place.)`, ...ap(D, 1, dist(p.P, p.S)), fig: fig.shape({ pts: { ...p, X: [d1 * 1.6, 0] }, segs: [["P", "Q", { c: 1 }], ["Q", "S", { c: 1 }], ["P", "S", { dash: true }], ["Q", "X", { c: 0, dash: true, w: 1.2 }]], sides: { PQ: d1, QS: d2 }, angles: { XQS: t + "°" }, hide: ["X"] }), hint: R`What is the angle **inside** the triangle at the turning point?`, why: [R`Turning through $${t}^\circ$ leaves an interior angle of $180-${t}=${C0}^\circ$ at $Q$.`, R`$PS^2=${d1}^2+${d2}^2-2(${d1})(${d2})\cos${C0}^\circ\approx${D2.toFixed(1)}$.`, R`$PS\approx${D.toFixed(1)}$ km.`] };
        },
        (r) => {
          const [a, b, c, S] = r.pick([[13, 14, 15, 84], [5, 5, 6, 12], [5, 5, 8, 12], [4, 13, 15, 24], [7, 15, 20, 42], [9, 10, 17, 36], [10, 13, 13, 60], [8, 29, 35, 84], [11, 13, 20, 66], [12, 17, 25, 90], [13, 20, 21, 126], [10, 17, 21, 84]]), s = (a + b + c) / 2, x = (b * b + c * c - a * a) / (2 * c), h = Math.sqrt(b * b - x * x);
          return { lv: 3, q: R`Find the area of a triangle with sides $${a}$, $${b}$ and $${c}$.`, a: S, v: (c * h) / 2, fig: triF({ A: [0, 0], B: [c, 0], C: [x, h] }, { sides: { BC: a, AC: b, AB: c } }), hint: R`Heron's formula: $\sqrt{s(s-a)(s-b)(s-c)}$ with $s=\frac{a+b+c}2$. Or find an angle first.`, why: [R`Half the perimeter: $s=\frac{${a}+${b}+${c}}2=${s}$.`, R`Area $=\sqrt{${s}\cdot${s - a}\cdot${s - b}\cdot${s - c}}=\sqrt{${s * (s - a) * (s - b) * (s - c)}}=${S}$.`] };
        },
      ],
    },
  });
})();
