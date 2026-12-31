/* Geometry */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;
  const rad = (d) => (d * Math.PI) / 180, cos = (d) => Math.cos(rad(d)), sin = (d) => Math.sin(rad(d));
  const shape = (o) => fig.shape(o.hide === true ? { ...o, hide: Object.keys(o.pts) } : o);
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  /* angle PQR in degrees, measured from coordinates */
  const ang = (p, q, r) => (Math.acos(((p[0] - q[0]) * (r[0] - q[0]) + (p[1] - q[1]) * (r[1] - q[1])) / (dist(p, q) * dist(r, q))) * 180) / Math.PI;
  const shoe = (ps) => Math.abs(ps.reduce((s, p, i) => { const q = ps[(i + 1) % ps.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  /* triangle with base AB = c and the given angles at A and B; or from its three sides */
  const triA = (A, B, c = 10) => { const b = (c * sin(B)) / sin(A + B); return { A: [0, 0], B: [c, 0], C: [b * cos(A), b * sin(A)] }; };
  const triS = (a, b, c) => { const x = (b * b + c * c - a * a) / (2 * c); return { A: [0, 0], B: [c, 0], C: [x, Math.sqrt(b * b - x * x)] }; };
  const on = (t, R0 = 5) => [R0 * cos(t), R0 * sin(t)];
  const duo = (a, b, w = 175, h = 165) => fig.draw(2 * w, h, [a, b].map((s, i) => s.replace('<svg class="fig"', `<svg x="${i * w}" y="0" width="${w}" height="${h}"`)), "Two triangles");
  const small = { w: 175, h: 165 };
  const rename = (p, n) => ({ [n[0]]: p.A, [n[1]]: p.B, [n[2]]: p.C });
  const piA = (n, d = 1) => f.fr(n, d) + "*pi";
  const piT = (n, d = 1) => { const [a, b] = f.fr(n, d).split("/"); return b ? R`\frac{${a === "1" ? "" : a}\pi}{${b}}` : (a === "1" ? "" : a) + R`\pi`; };
  const TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [6, 8, 10], [9, 12, 15], [12, 16, 20], [10, 24, 26]];

  /* text in the four sectors where a transversal at angle th crosses a horizontal line */
  const sect = (cx, cy, th, L) => Object.entries(L).map(([k, t]) => {
    const up = k[0] === "u", c = (up ? 1 : -1) / Math.tan(rad(th)), w = String(t).length * 7.4;
    const x = k[1] === "r" ? Math.max(5 * c, 23 * c) + 5 + w / 2 : Math.min(5 * c, 23 * c) - 5 - w / 2;
    return P.text(cx + x, cy + (up ? -14 : 14), t, { size: 13 });
  }).join("");
  /* two parallel lines l, m and a transversal */
  const parl = (th, A, B) => {
    const c = 1 / Math.tan(rad(th)), X = (y) => 165 + (100 - y) * c;
    return fig.draw(330, 200, [P.line(20, 62, 305, 62, { c: 1 }), P.line(20, 138, 305, 138, { c: 1 }), P.line(X(12), 12, X(188), 188, { c: 2 }), P.text(315, 62, "l", { c: 1 }), P.text(316, 138, "m", { c: 1 }), P.text(X(12) + 12, 14, "t", { c: 2 }), sect(X(62), 62, th, A), sect(X(138), 138, th, B)], "Two parallel lines cut by a transversal");
  };
  const eight = (th) => parl(th, { ul: "1", ur: "2", dl: "3", dr: "4" }, { ul: "5", ur: "6", dl: "7", dr: "8" });
  const sector = (th, k) => (k === "ur" || k === "dl" ? th : 180 - th);
  const REL = [["ur", "ur", "corresponding"], ["ul", "ul", "corresponding"], ["dl", "dl", "corresponding"], ["dr", "dr", "corresponding"], ["dl", "ur", "alternate interior"], ["dr", "ul", "alternate interior"], ["ul", "dr", "alternate exterior"], ["ur", "dl", "alternate exterior"], ["dl", "ul", "same-side interior"], ["dr", "ur", "same-side interior"]];
  const slant = (r) => (r.bool() ? r.int(48, 78) : r.int(102, 132));

  /* solids, drawn in pixels */
  const cyl = (r, h) => fig.draw(240, 190, [P.ellipse(120, 36, 62, 15, { c: 1, fill: true }), P.line(58, 36, 58, 150, { c: 1 }), P.line(182, 36, 182, 150, { c: 1 }), P.path("M58 150A62 15 0 0 0 182 150", { c: 1 }), P.path("M58 150A62 15 0 0 1 182 150", { c: 1, dash: true }), P.line(120, 36, 182, 36, { c: 2 }), P.text(150, 26, r, {}), P.text(204, 93, h, {})], "Cylinder");
  const cone = (r, h, l) => fig.draw(250, 190, [P.ellipse(120, 155, 66, 16, { c: 1, fill: true }), P.line(54, 155, 120, 22, { c: 1 }), P.line(186, 155, 120, 22, { c: 1 }), P.line(120, 155, 186, 155, { c: 2 }), P.line(120, 22, 120, 155, { c: 2, dash: true }), P.text(152, 145, r, {}), h ? P.text(102, 105, h, {}) : "", l ? P.text(176, 85, l, {}) : ""], "Cone");
  const ball = (r) => fig.draw(200, 170, [P.circle(100, 85, 66, { c: 1, fill: true }), P.path("M34 85A66 17 0 0 0 166 85", { c: 1 }), P.path("M34 85A66 17 0 0 1 166 85", { c: 1, dash: true }), P.line(100, 85, 166, 85, { c: 2 }), P.dot(100, 85, ""), P.text(132, 75, r, {})], "Sphere");
  const box = (a, b, c, d) => fig.draw(260, 185, [P.poly([[40, 70], [170, 70], [170, 155], [40, 155]], { c: 1, fill: true }), P.poly([[40, 70], [85, 32], [215, 32], [170, 70]], { c: 1 }), P.poly([[170, 155], [215, 117], [215, 32], [170, 70]], { c: 1 }), d ? P.line(40, 155, 85, 117, { c: 0, dash: true, w: 1.2 }) + P.line(85, 117, 215, 117, { c: 0, dash: true, w: 1.2 }) + P.line(85, 117, 85, 32, { c: 0, dash: true, w: 1.2 }) + P.line(40, 155, 215, 32, { c: 2 }) + P.text(122, 84, d, { c: 2 }) : "", P.text(105, 170, a, {}), P.text(206, 143, b, {}), P.text(24, 113, c, {})], "Rectangular box");
  const pyr = (s, h, l) => fig.draw(260, 190, [P.poly([[40, 160], [160, 160], [215, 118], [95, 118]], { c: 1, fill: true }), P.line(40, 160, 127, 22, { c: 1 }), P.line(160, 160, 127, 22, { c: 1 }), P.line(215, 118, 127, 22, { c: 1 }), P.line(95, 118, 127, 22, { c: 1, dash: true, w: 1.3 }), h ? P.line(127, 22, 127, 139, { c: 2, dash: true }) + P.text(139, 98, h, { c: 2 }) : "", l ? P.line(127, 22, 187, 139, { c: 2 }) + P.text(196, 72, l, { c: 2 }) : "", P.text(100, 174, s, {}), P.text(202, 146, s, {})], "Square pyramid");

  MQ.add("geometry", {
    anglesl: {
      guide: {
        ideas: [
          R`**Complementary** angles add to $90^\circ$, **supplementary** angles add to $180^\circ$. Two angles that make a straight line (a linear pair) are supplementary.`,
          R`**Vertical angles**, opposite each other where two lines cross, are equal.`,
          R`When a transversal crosses **parallel** lines: corresponding angles are equal, alternate interior and alternate exterior angles are equal, and same-side interior angles add to $180^\circ$.`,
          R`The converses hold too. If any one of those relations is true, the lines are parallel. That is how you *prove* lines parallel.`,
        ],
        approach: [
          R`Name the relation between the angle you know and the angle you want. If there is none, find a stepping-stone angle related to both.`,
          R`Decide: equal, or adding to $180^\circ$? With parallel lines every angle is one of just two sizes, so a glance tells you acute from obtuse.`,
          R`With algebra, write that relation as an equation in $x$, solve, then reread whether the question wants $x$ or the angle.`,
          R`If the figure bends between parallels, draw an extra parallel line through the bend.`,
        ],
        ex: [
          {
            q: R`Lines $l$ and $m$ are parallel. Same-side interior angles measure $(3x+10)^\circ$ and $(2x+20)^\circ$. Find both.`,
            s: [R`Same-side interior angles add to $180^\circ$: $(3x+10)+(2x+20)=180$.`, R`$5x+30=180$, so $x=30$.`, R`The angles are $3(30)+10=100^\circ$ and $2(30)+20=80^\circ$, which do add to $180^\circ$.`],
            a: R`$100^\circ$ and $80^\circ$`,
          },
          {
            q: R`An angle is $30^\circ$ more than its complement. Find it.`,
            s: [R`Call the angle $x$. Its complement is $90-x$.`, R`$x=(90-x)+30$, so $2x=120$.`],
            a: R`$60^\circ$`,
          },
        ],
        traps: [
          R`The equal-angle rules need parallel lines. Vertical angles and linear pairs work with no parallels at all.`,
          R`Same-side interior angles are supplementary, not equal.`,
          R`Solving for $x$ is often not the final answer: substitute back to get the angle.`,
        ],
        fig: eight(62),
        figcap: R`With $l\parallel m$: $\angle2=\angle6$ (corresponding), $\angle3=\angle6$ (alternate interior), $\angle4+\angle6=180^\circ$ (same-side interior).`,
      },
      qs: [
        (r) => {
          const th = slant(r), [u, w, name] = r.pick(REL), g = sector(th, u), x = sector(th, w), eq = name !== "same-side interior";
          return {
            q: R`Lines $l$ and $m$ are parallel. One marked angle is $${g}^\circ$. Find $x$.`, fig: parl(th, { [u]: g + "°" }, { [w]: "x" }),
            a: x, v: eq ? g : 180 - g, hint: R`What is the name for this pair of angles?`,
            why: [R`The two marked angles are **${name}** angles.`, eq ? R`For parallel lines these are equal, so $x=${g}$.` : R`For parallel lines these add to $180^\circ$, so $x=180-${g}=${x}$.`],
          };
        },
        (r) => {
          const th = slant(r), N = { ul: [1, 5], ur: [2, 6], dl: [3, 7], dr: [4, 8] }, [u, w, name] = r.pick(REL), a = N[u][0], b = N[w][1];
          const where = { corresponding: R`They sit in the same position at each crossing.`, "alternate interior": R`Both are between $l$ and $m$, on opposite sides of $t$.`, "alternate exterior": R`Both are outside $l$ and $m$, on opposite sides of $t$.`, "same-side interior": R`Both are between $l$ and $m$, on the same side of $t$.` };
          return {
            q: R`What kind of pair are $\angle${a}$ and $\angle${b}$?`, fig: eight(th),
            mc: [name, ...Object.keys(where).filter((k) => k !== name)].map((s) => s[0].toUpperCase() + s.slice(1)),
            hint: R`Ask two things: are they between the lines or outside, and on the same side of $t$ or not?`,
            why: [where[name], R`So $\angle${a}$ and $\angle${b}$ are ${name} angles.`],
          };
        },
        (r) => {
          const x = r.int(5, 20), V = r.int(20, 65) * 2, [a, c] = r.sample([2, 3, 4, 5, 6, 7], 2), b = V - a * x, d = V - c * x, t = V / 2;
          const L = `(${f.poly([a, b])})°`, M = `(${f.poly([c, d])})°`, k = 8 / Math.tan(rad(t)) + 10, dx = Math.min(145, 88 / Math.tan(rad(t)));
          return {
            q: R`Two lines cross as shown. Find $x$.`, a: x, v: (d - b) / (a - c),
            fig: fig.draw(340, 200, [P.line(170 - dx, 100 - dx * Math.tan(rad(t)), 170 + dx, 100 + dx * Math.tan(rad(t)), { c: 1 }), P.line(170 - dx, 100 + dx * Math.tan(rad(t)), 170 + dx, 100 - dx * Math.tan(rad(t)), { c: 1 }), P.text(170 + k, 100, M, { anchor: "start", size: 13 }), P.text(170 - k, 100, L, { anchor: "end", size: 13 })], "Two crossing lines with vertical angles marked"),
            hint: R`The marked angles are vertical angles.`,
            why: [R`Vertical angles are equal: $${f.poly([a, b])}=${f.poly([c, d])}$.`, R`Collect terms: $${f.co(a - c)}x=${d - b}$, so $x=${x}$.`, R`Check: both angles are $${V}^\circ$.`],
          };
        },
        (r) => {
          const comp = r.bool(), T = comp ? 90 : 180, m = r.int(2, 5), x0 = r.int(comp ? 12 : 22, comp ? 30 : 50), ang0 = T - x0, k = ang0 - m * x0;
          const w = comp ? "complement" : "supplement", rel = k === 0 ? R`exactly $${m}$ times` : R`$${Math.abs(k)}^\circ$ ${k > 0 ? "more" : "less"} than $${m}$ times`;
          return {
            lv: 2, q: R`An angle measures ${rel} its ${w}. Find the angle, in degrees.`, a: ang0, v: ang0 - (m * (T - ang0) + k) === 0,
            hint: R`If the ${w} is $c$, then the angle is $${T}-c$.`,
            why: [R`Let the ${w} be $c$. The angle is $${T}-c$, and it is also $${f.poly([m, k], "c")}$.`, R`$${T}-c=${f.poly([m, k], "c")}$ gives $${m + 1}c=${T - k}$, so $c=${x0}$.`, R`The angle is $${T}-${x0}=${ang0}^\circ$.`],
          };
        },
        (r) => {
          const V = slant(r), x = r.int(8, 22), a = r.int(2, 5), c = r.int(2, 5), b = V - a * x, d = 180 - V - c * x, right = r.bool();
          const big = Math.max(V, 180 - V), A = f.poly([a, b]), C = f.poly([c, d]);
          return {
            lv: 2, q: R`Lines $l$ and $m$ are parallel. How many degrees is the **larger** of the two marked angles?`, fig: parl(right ? 180 - V : V, { [right ? "dr" : "dl"]: `(${A})°` }, { [right ? "ur" : "ul"]: `(${C})°` }),
            a: big, v: (() => { const s = (180 - b - d) / (a + c); return Math.max(a * s + b, c * s + d); })(),
            hint: R`Same-side interior angles add to $180^\circ$.`,
            why: [R`These are same-side interior angles, so $(${A})+(${C})=180$.`, R`$${f.poly([a + c, b + d])}=180$, so $x=${x}$.`, R`The angles are $${V}^\circ$ and $${180 - V}^\circ$. The larger is $${big}^\circ$.`],
          };
        },
        (r) => {
          const a = r.int(25, 68), b = r.int(25, 68), ca = 1 / Math.tan(rad(a)), cb = 1 / Math.tan(rad(b)), pts = { A: [0, 1], P: [ca, 0], B: [ca - cb, -1] };
          const lo = Math.min(0, ca - cb) - 0.7, hi = Math.max(ca, 0, ca - cb) + 0.9;
          return {
            lv: 3, q: R`The two horizontal lines are parallel. Find $\angle APB$ in degrees.`, a: a + b, v: ang(pts.A, pts.P, pts.B),
            fig: shape({ pts: { ...pts, K: [lo, 1], L: [hi, 1], M: [lo, -1], N: [hi, -1] }, hide: ["K", "L", "M", "N"], segs: [["K", "L", { c: 1 }], ["M", "N", { c: 1 }], ["A", "P"], ["B", "P"]], angles: { "L,A,P": a + "°", "N,B,P": b + "°", "A,P,B": "?" }, w: 330 }),
            hint: R`Draw a line through $P$ parallel to the other two. It splits $\angle APB$ into two parts.`,
            why: [R`Draw a line through $P$ parallel to the given lines. It cuts $\angle APB$ into an upper and a lower part.`, R`By alternate interior angles the upper part is $${a}^\circ$ and the lower part is $${b}^\circ$.`, R`$\angle APB=${a}+${b}=${a + b}^\circ$.`],
          };
        },
        (r) => {
          const th = slant(r), T = r.sample([[R`$\angle1=\angle5$`, true], [R`$\angle3=\angle6$`, true], [R`$\angle2=\angle7$`, true], [R`$\angle4+\angle6=180^\circ$`, true], [R`$\angle3+\angle5=180^\circ$`, true]], 2), F = r.sample([[R`$\angle1=\angle4$`, false], [R`$\angle5+\angle6=180^\circ$`, false], [R`$\angle6=\angle7$`, false], [R`$\angle1+\angle3=180^\circ$`, false]], 2);
          return {
            lv: 2, q: R`Suppose you do **not** know whether $l$ and $m$ are parallel. Which facts, on their own, prove that they are?`, fig: eight(th), multi: [...T, ...F],
            hint: R`A fact about only one crossing can't say anything about the other line.`,
            why: [R`A useful fact must link an angle at $l$ with an angle at $m$: ${T.map((t) => t[0]).join(" and ")} each match the converse of a parallel-line theorem.`, R`${F.map((t) => t[0]).join(" and ")} involve a single crossing. They are vertical angles or linear pairs, true for any lines.`],
          };
        },
        {
          lv: 2, q: R`Put the proof that the angles of $\triangle ABC$ add to $180^\circ$ in order.`,
          fig: shape({ pts: { A: [0, 0], B: [6, 0], C: [2.2, 3.4], D: [-0.8, 3.4], E: [6, 3.4] }, polys: ["ABC"], segs: [["D", "E", { dash: true }]] }),
          order: [R`Draw line $DE$ through $C$ parallel to $AB$.`, R`The three angles at $C$ along line $DE$ form a straight angle: $\angle DCA+\angle ACB+\angle BCE=180^\circ$.`, R`In that sum, $\angle DCA=\angle A$ and $\angle BCE=\angle B$, by alternate interior angles ($DE\parallel AB$).`, R`Substituting gives $\angle A+\angle ACB+\angle B=180^\circ$.`],
          hint: R`Nothing can be said about $D$ and $E$ until the line is drawn.`,
          why: [R`The auxiliary line comes first, since every later step mentions it.`, R`Then write the straight-angle sum, replace two of its angles using alternate interior angles, and read off the result.`],
        },
      ],
    },

    triangles: {
      guide: {
        ideas: [
          R`The angles of a triangle add to $180^\circ$. An **exterior angle** equals the sum of the two remote interior angles.`,
          R`**Isosceles triangle theorem:** two sides are equal exactly when the angles opposite them are equal.`,
          R`**Congruence criteria:** SSS, SAS (angle between the sides), ASA, AAS, and HL for right triangles. SSA and AAA do not guarantee congruence.`,
          R`Once triangles are congruent, all their corresponding parts are equal (CPCTC). The order of letters in $\triangle ABC\cong\triangle DEF$ says what matches what.`,
          R`**Triangle inequality:** any two sides add to more than the third. The longest side is opposite the largest angle.`,
        ],
        approach: [
          R`Fill in every angle you can: angle sum, linear pairs, vertical angles, isosceles base angles.`,
          R`To prove triangles congruent, list the equal parts: given facts, shared sides, vertical angles, angles from parallels. Then match a criterion.`,
          R`To prove two segments or angles equal, find congruent triangles that contain them and finish with CPCTC.`,
          R`For possible side lengths, the third side lies strictly between the difference and the sum of the other two.`,
        ],
        ex: {
          q: R`In $\triangle ABC$, $AB=AC$ and $\angle A=40^\circ$. Side $BC$ is extended past $C$ to $D$. Find $\angle ACD$.`,
          s: [R`Equal sides $AB=AC$ make the opposite angles equal: $\angle B=\angle C$.`, R`They share $180-40=140^\circ$, so each is $70^\circ$.`, R`$\angle ACD$ is exterior at $C$: $\angle A+\angle B=40+70=110^\circ$.`],
          a: R`$110^\circ$`,
        },
        traps: [
          R`SAS needs the angle **between** the two sides. If it is not between them you have SSA, which can give two different triangles.`,
          R`The base angles of an isosceles triangle are opposite the equal sides, not next to just any side.`,
          R`Lengths $3,4,7$ make a flat segment, not a triangle. The inequality is strict.`,
        ],
        fig: shape({ pts: { B: [0, 0], C: [5, 0], A: [2.5, 4.2], D: [8, 0] }, polys: ["ABC"], segs: [["C", "D", { c: 0 }]], angles: { ABC: "70°", BAC: "40°", ACD: "110°" } }),
        figcap: R`The exterior angle $110^\circ$ equals $40^\circ+70^\circ$.`,
      },
      qs: [
        (r) => {
          const A = r.int(35, 75), B = r.int(35, 75), p = triA(A, B), ext = r.bool();
          const pts = ext ? { ...p, D: [p.B[0] + 4, 0] } : p;
          return {
            q: ext ? R`Side $AB$ is extended to $D$. Given $\angle A=${A}^\circ$ and $\angle ABC=${B}^\circ$, find the angle marked $?$ at $C$, in degrees.` : R`In $\triangle ABC$, $\angle A=${A}^\circ$ and $\angle B=${B}^\circ$. Find $\angle C$ in degrees.`,
            fig: shape({ pts, polys: ["ABC"], segs: ext ? [["B", "D", { c: 0 }]] : [], angles: { BAC: A + "°", [ext ? "CBD" : "ABC"]: ext ? 180 - B + "°" : B + "°", ACB: "?" } }), a: 180 - A - B, v: ang(p.A, p.C, p.B),
            hint: R`The three interior angles add to $180^\circ$.`,
            why: [ext ? R`The exterior angle at $B$ is $180-${B}=${180 - B}^\circ$, and it equals $\angle A+\angle C$.` : R`The angles of a triangle add to $180^\circ$.`, ext ? R`So $\angle C=${180 - B}-${A}=${180 - A - B}^\circ$.` : R`$\angle C=180-${A}-${B}=${180 - A - B}^\circ$.`],
          };
        },
        (r) => {
          const b = r.int(28, 76), top = 180 - 2 * b, giveTop = r.bool(), p = triA(b, b);
          return {
            q: R`$AC=BC$ and ${giveTop ? R`$\angle C=${top}^\circ$. Find $\angle A$` : R`$\angle A=${b}^\circ$. Find $\angle C$`}, in degrees.`,
            fig: shape({ pts: p, polys: ["ABC"], sides: { AC: "s", BC: "s" }, angles: giveTop ? { ACB: top + "°", BAC: "?" } : { BAC: b + "°", ACB: "?" } }), a: giveTop ? b : top, v: giveTop ? ang(p.B, p.A, p.C) : ang(p.A, p.C, p.B),
            hint: R`Equal sides sit opposite equal angles. Which two angles are equal here?`,
            why: [R`$AC=BC$, so the angles opposite them are equal: $\angle B=\angle A$.`, giveTop ? R`Together they make $180-${top}=${2 * b}^\circ$, so $\angle A=${2 * b}\div2=${b}^\circ$.` : R`So $\angle B=${b}^\circ$ too, and $\angle C=180-2(${b})=${top}^\circ$.`],
          };
        },
        (r) => {
          const x = r.int(8, 18), A = r.int(40, 70), B = r.int(40, 70), C = 180 - A - B, k = [r.int(2, 4), r.int(1, 4), r.int(2, 3)], c = [A - k[0] * x, B - k[1] * x, C - k[2] * x];
          const L = k.map((m, i) => f.poly([m, c[i]])), S = k[0] + k[1] + k[2], s = c[0] + c[1] + c[2];
          return {
            lv: 2, q: R`In $\triangle ABC$, $\angle A=(${L[0]})^\circ$, $\angle B=(${L[1]})^\circ$ and $\angle C=(${L[2]})^\circ$. Find $x$ and $\angle A$.`,
            a: [x, A], labels: ["x", R`\angle A`], v: [(180 - s) / S, 180 - (k[1] * x + c[1]) - (k[2] * x + c[2])],
            fig: shape({ pts: triA(A, B), polys: ["ABC"], angles: { BAC: "", ABC: "", ACB: "" } }),
            hint: R`Add the three expressions and set the total to $180$.`,
            why: [R`The sum is $180$: $${f.poly([S, s])}=180$.`, R`$${S}x=${180 - s}$, so $x=${x}$.`, R`$\angle A=${k[0]}(${x})${c[0] ? f.sg(c[0]) : ""}=${A}^\circ$.`],
          };
        },
        (r) => {
          const a = r.int(4, 8), p = triA(r.int(40, 52), r.int(60, 72), a), n = { AB: a, BC: f.num(dist(p.B, p.C), 1), AC: f.num(dist(p.A, p.C), 1) }, A = Math.round(ang(p.B, p.A, p.C)), B = Math.round(ang(p.A, p.B, p.C)), C = 180 - A - B;
          const D = (o) => ({ ...small, polys: [["A", "B", "C"]], ...o });
          const cases = [
            ["SSS", { sides: { AB: n.AB, BC: n.BC, AC: n.AC } }, R`All three pairs of sides match, so the criterion is SSS.`],
            ["SAS", { sides: { AB: n.AB, AC: n.AC }, angles: { BAC: A + "°" } }, R`Two sides match, and the $${A}^\circ$ angle lies **between** them, so it is SAS.`],
            ["ASA", { sides: { AB: n.AB }, angles: { BAC: A + "°", ABC: B + "°" } }, R`Two angles match and the side **between** them matches, so it is ASA.`],
            ["AAS", { sides: { AB: n.AB }, angles: { ABC: B + "°", ACB: C + "°" } }, R`Two angles match, and the matching side of length $${n.AB}$ is not between them, so it is AAS.`],
            ["Not enough information", { sides: { AB: n.AB, BC: n.BC }, angles: { BAC: A + "°" } }, R`Two sides match, but the $${A}^\circ$ angle is not between them. That is SSA, which can fit two different triangles.`],
            ["Not enough information", { angles: { BAC: A + "°", ABC: B + "°", ACB: C + "°" } }, R`Three equal angles give the same shape but not the same size. AAA proves similarity only.`],
          ];
          const [ans, marks, reason] = r.pick(cases), nm = { A: "D", B: "E", C: "F" }, tr = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k.replace(/[ABC]/g, (c) => nm[c]), v]));
          const q = { D: [p.A[0], p.A[1]], E: [-p.B[0], p.B[1]], F: [-p.C[0], p.C[1]] };
          const opts = ["SSS", "SAS", "ASA", "AAS", "Not enough information"];
          return {
            lv: 2, q: R`Using only the measurements marked, what proves the two triangles congruent?`,
            fig: duo(shape(D({ pts: p, ...marks })), shape({ ...small, pts: q, polys: ["DEF"], sides: tr(marks.sides), angles: tr(marks.angles) })),
            mc: opts, keep: true, ans: opts.indexOf(ans), hint: R`Count the matching sides and angles, then check where the angle sits relative to the sides.`,
            why: [R`Count the matching parts. Sides: ${Object.keys(marks.sides || {}).length}. Angles: ${Object.keys(marks.angles || {}).length}.`, reason],
          };
        },
        (r) => {
          const a = r.int(4, 14), b = r.int(a + 1, 20), lo = b - a, hi = a + b, count = r.bool();
          return {
            lv: 2, q: count ? R`Two sides of a triangle are $${a}$ and $${b}$. The third side is a whole number. How many lengths are possible?` : R`Two sides of a triangle are $${a}$ and $${b}$. What are all possible lengths $x$ of the third side?`,
            fig: shape({ pts: triS(b, a, (lo + hi) * 0.55), polys: ["ABC"], sides: { AC: a, BC: b, AB: "x" }, hide: true }),
            ...(count ? { a: 2 * a - 1, v: num.sum((x) => (x + a > b && x + b > a && a + b > x ? 1 : 0), 1, 60) } : { iv: `(${lo},${hi})` }),
            hint: R`The third side must be more than the difference of the other two and less than their sum.`,
            why: [R`Triangle inequality: $x<${a}+${b}=${hi}$, and $x+${a}>${b}$ gives $x>${lo}$.`, count ? R`Whole numbers from $${lo + 1}$ to $${hi - 1}$: that is $${hi - 1}-${lo + 1}+1=${2 * a - 1}$ lengths.` : R`So $${lo}<x<${hi}$, with both ends excluded.`],
          };
        },
        (r) => {
          const x = r.int(3, 9), a = r.int(2, 5), b = r.nz(-4, 7), AB = a * x + b, c = r.int(a + 1, a + 4), d = AB - c * x, A = r.int(45, 65), B = r.int(50, 75);
          const p = triA(A, B, 10), y = r.int(2, 8), m = r.int(3, 6), e = 180 - A - B - m * y;
          return {
            lv: 2, q: R`$\triangle ABC\cong\triangle DEF$. $AB=${f.poly([a, b])}$, $DE=${f.poly([c, d])}$, $\angle A=${A}^\circ$, $\angle B=${B}^\circ$ and $\angle F=(${f.poly([m, e], "y")})^\circ$. Find $x$ and $y$.`,
            fig: duo(shape({ ...small, pts: p, polys: ["ABC"], angles: { BAC: A + "°", ABC: B + "°" } }), shape({ ...small, pts: rename(p, "DEF"), polys: ["DEF"] })),
            a: [x, y], labels: ["x", "y"], v: [(b - d) / (c - a), (180 - A - B - e) / m], hint: R`Match letters by position: $AB\leftrightarrow DE$ and $\angle C\leftrightarrow\angle F$.`,
            why: [R`$AB=DE$: $${f.poly([a, b])}=${f.poly([c, d])}$, so $${f.co(c - a)}x=${b - d}$ and $x=${x}$.`, R`$\angle C=180-${A}-${B}=${180 - A - B}^\circ$, and $\angle F=\angle C$.`, R`$${f.poly([m, e], "y")}=${180 - A - B}$ gives $y=${y}$.`],
          };
        },
        (r) => {
          let A, B, C;
          do { A = r.int(30, 95); B = r.int(30, 95); C = 180 - A - B; } while (C < 25 || Math.min(Math.abs(A - B), Math.abs(B - C), Math.abs(A - C)) < 6);
          const side = [["BC", A], ["AC", B], ["AB", C]].sort((x, y) => y[1] - x[1]), N = (i) => "$" + side[i][0] + "$", name = { BC: "A", AC: "B", AB: "C" };
          const ord = (a, b, c) => R`$${side[a][0]}>${side[b][0]}>${side[c][0]}$`, q = { A, B, C };
          return {
            lv: 2, q: R`In $\triangle ABC$, $\angle A=${A}^\circ$ and $\angle B=${B}^\circ$. Which lists the sides from longest to shortest?`, fig: shape({ pts: triA(A, B), polys: ["ABC"], angles: { BAC: A + "°", ABC: B + "°" } }),
            mc: [ord(0, 1, 2), ord(2, 1, 0), ord(0, 2, 1), ord(1, 0, 2)], hint: R`Find $\angle C$, then match each side with the angle opposite it.`,
            why: [R`$\angle C=180-${A}-${B}=${C}^\circ$.`, R`A longer side is opposite a larger angle. Largest to smallest: ${side.map((s) => R`$\angle ${name[s[0]]}=${s[1]}^\circ$`).join(", ")}.`, R`The opposite sides in that order are ${N(0)}, ${N(1)}, ${N(2)}.`],
          };
        },
        {
          lv: 2, q: R`Given $AB=AC$, put this proof that $\angle B=\angle C$ in order.`,
          fig: shape({ pts: { B: [0, 0], C: [5, 0], A: [2.5, 4], D: [2.5, 0] }, polys: ["ABC"], segs: [["A", "D", { dash: true }]], sides: { AB: "s", AC: "s" } }),
          order: [R`Draw the bisector of $\angle A$, meeting $BC$ at $D$.`, R`By this construction, $\angle BAD=\angle CAD$.`, R`That equal angle lies between $AB=AC$ (given) and the shared side $AD$, so $\triangle BAD\cong\triangle CAD$ by SAS.`, R`Corresponding parts of these congruent triangles are equal, so $\angle B=\angle C$.`],
          hint: R`Congruence needs two triangles. Where do they come from?`,
          why: [R`The bisector creates the two triangles, so it comes first. Its definition gives the equal angles.`, R`With those angles between two pairs of equal sides, SAS applies, and CPCTC finishes.`],
        },
        {
          lv: 3, q: R`$AB$ and $CD$ cross at $M$, which is the midpoint of both. Prove that $AC\parallel BD$.`,
          fig: shape({ pts: { A: [0, 0], B: [6, 3], C: [1, 3.2], D: [5, -0.2], M: [3, 1.5] }, segs: [["A", "B", { c: 1 }], ["C", "D", { c: 1 }], ["A", "C"], ["B", "D"]] }),
          proof: {
            model: [R`$AM=MB$ and $CM=MD$, because $M$ is the midpoint of both segments.`, R`$\angle AMC=\angle BMD$, since they are vertical angles.`, R`These angles lie between the equal sides, so $\triangle AMC\cong\triangle BMD$ by SAS.`, R`Therefore $\angle CAM=\angle DBM$ (corresponding parts).`, R`These are alternate interior angles for lines $AC$ and $BD$ with transversal $AB$. They are equal, so $AC\parallel BD$.`],
            rubric: [R`Uses both midpoint facts to get two pairs of equal sides`, R`Uses vertical angles at $M$`, R`Names SAS and matches vertices correctly`, R`Finishes with equal alternate interior angles, not just "they look parallel"`],
          },
        },
      ],
    },

    similarity: {
      guide: {
        ideas: [
          R`Similar figures have equal corresponding angles and proportional sides. The common ratio is the **scale factor** $k$.`,
          R`Triangles are similar by **AA** (two equal angles), **SAS** (two sides in proportion, equal angle between) or **SSS** (all sides in proportion).`,
          R`A line parallel to one side of a triangle cuts off a smaller similar triangle and divides the other two sides in the same ratio.`,
          R`If lengths scale by $k$, areas scale by $k^2$ and volumes by $k^3$.`,
          R`The altitude to the hypotenuse $h$, splitting it into $p$ and $q$, gives $h^2=pq$.`,
        ],
        approach: [
          R`Show the triangles are similar, usually by AA: look for shared angles, right angles, or parallel lines.`,
          R`Write the similarity with letters in matching order, and read the proportion from it.`,
          R`Keep each ratio consistent, such as small over large on both sides. Cross-multiply.`,
          R`For areas or volumes, find the length ratio first, then square or cube it.`,
        ],
        ex: {
          q: R`In $\triangle ABC$, $D$ is on $AB$ and $E$ is on $AC$ with $DE\parallel BC$. $AD=4$, $DB=6$, $DE=5$. Find $BC$.`,
          s: [R`$DE\parallel BC$ makes corresponding angles equal, and $\angle A$ is shared. So $\triangle ADE\sim\triangle ABC$ by AA.`, R`The scale uses the **whole** side: $AB=4+6=10$.`, R`$\frac{DE}{BC}=\frac{AD}{AB}$ gives $\frac{5}{BC}=\frac{4}{10}$, so $BC=12.5$.`],
          a: R`$12.5$`,
          fig: shape({ pts: { B: [0, 0], C: [6, 0], A: [2, 5], D: [1.2, 3], E: [3.6, 3] }, polys: ["ABC"], segs: [["D", "E"]], sides: { AD: "4", DB: "6" } }),
        },
        traps: [
          R`$\frac{AD}{DB}$ is not the scale factor between the small and large triangles. Use $\frac{AD}{AB}$.`,
          R`Adding the same amount to every side does not give a similar triangle. Similarity multiplies.`,
          R`Doubling all lengths multiplies area by $4$, not $2$.`,
        ],
      },
      qs: [
        (r) => {
          const [a, b, c] = r.pick([[4, 5, 6], [6, 7, 8], [5, 7, 8], [4, 6, 7], [6, 8, 9], [8, 9, 12]]), [n, d] = r.pick([[2, 1], [3, 2], [5, 2], [3, 1], [5, 4]]), p = triS(a, b, c), x = (a * n) / d;
          return {
            q: R`$\triangle ABC\sim\triangle DEF$. Find $x=EF$.`, a: f.fr(a * n, d), v: (dist(p.B, p.C) * ((b * n) / d)) / dist(p.A, p.C),
            fig: duo(shape({ ...small, pts: p, polys: ["ABC"], sides: { AC: b, BC: a } }), shape({ ...small, pts: rename(p, "DEF"), polys: ["DEF"], sides: { DF: f.num((b * n) / d), EF: "x" } })),
            hint: R`$EF$ matches $BC$ and $DF$ matches $AC$.`,
            why: [R`Matching letters by position, $\frac{EF}{BC}=\frac{DF}{AC}$.`, R`The scale factor is $\frac{${f.num((b * n) / d)}}{${b}}=${f.frac(n, d)}$.`, R`$x=${f.frac(n, d)}\cdot${a}=${f.num(x)}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 5), m = r.int(Math.ceil(k / 2), 5), s = r.int(2, 5), ad = k * s, db = m * s, t = r.int(2, 6), ae = k * t, ec = m * t, wh = r.bool(), bc = (k + m) * r.int(2, 4), fr = k / (k + m);
          const p = { B: [0, 0], C: [6.5, 0], A: [2.2, 5] }, at = (Q) => [p.A[0] + fr * (Q[0] - p.A[0]), p.A[1] + fr * (Q[1] - p.A[1])];
          return {
            q: wh ? R`$DE\parallel BC$, $AD=${ad}$, $DB=${db}$ and $BC=${bc}$. Find $DE$.` : R`$DE\parallel BC$, $AD=${ad}$, $DB=${db}$ and $AE=${ae}$. Find $EC$.`,
            fig: shape({ pts: { ...p, D: at(p.B), E: at(p.C) }, polys: ["ABC"], segs: [["D", "E"]], sides: wh ? { AD: ad, DB: db, BC: bc } : { AD: ad, DB: db, AE: ae, EC: "?" } }),
            a: wh ? (bc * k) / (k + m) : ec, v: wh ? (dist(at(p.B), at(p.C)) / dist(p.B, p.C)) * bc : (dist(at(p.C), p.C) / dist(p.A, at(p.C))) * ae,
            hint: wh ? R`$\triangle ADE\sim\triangle ABC$. Compare $AD$ with the whole side $AB$.` : R`A parallel line divides both sides in the same ratio.`,
            why: wh ? [R`$\triangle ADE\sim\triangle ABC$ by AA, since $DE\parallel BC$ and $\angle A$ is shared.`, R`$AB=${ad}+${db}=${ad + db}$, so the scale factor is $\frac{${ad}}{${ad + db}}=${f.frac(k, k + m)}$.`, R`$DE=${f.frac(k, k + m)}\cdot${bc}=${(bc * k) / (k + m)}$.`] : [R`Since $DE\parallel BC$, $\frac{AD}{DB}=\frac{AE}{EC}$.`, R`$\frac{${ad}}{${db}}=\frac{${ae}}{EC}$, so $EC=\frac{${db}\cdot${ae}}{${ad}}=${ec}$.`],
          };
        },
        (r) => {
          const h = r.int(4, 6), s = r.int(3, 9), k = r.int(3, 9), H = h * k, S = s * k, obj = r.pick(["tree", "flagpole", "building", "lighthouse"]);
          return {
            q: R`A person $${h}$ ft tall casts a shadow $${s}$ ft long. At the same moment a ${obj} casts a shadow $${S}$ ft long. How tall is the ${obj}, in feet?`, a: H, v: S * Math.tan(Math.atan2(h, s)),
            fig: fig.draw(320, 170, [P.line(10, 150, 310, 150, { c: 0 }), P.poly([[40, 150], [180, 150], [180, 30]], { c: 1, fill: true }), P.poly([[220, 150], [290, 150], [290, 90]], { c: 2, fill: true }), P.text(110, 161, S, {}), P.text(192, 92, "?", {}), P.text(255, 161, s, {}), P.text(302, 122, h, {})], "Two similar right triangles formed by shadows"),
            hint: R`The sun's rays hit both at the same angle, so the right triangles are similar.`,
            why: [R`Both triangles have a right angle and the same sun angle, so they are similar by AA.`, R`$\frac{\text{height}}{\text{shadow}}$ is the same for both: $\frac{H}{${S}}=\frac{${h}}{${s}}$.`, R`$H=${S}\cdot\frac{${h}}{${s}}=${H}$ ft.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick([[4, 5, 7], [6, 8, 11], [4, 6, 9], [6, 9, 10], [8, 10, 14]]), [n, d] = r.pick([[3, 2], [5, 2], [2, 1], [3, 1]]), S = (x) => (x * n) / d, e = S(a) - a;
          const T = (x, y, z) => R`$${f.num(x)},\ ${f.num(y)},\ ${f.num(z)}$`;
          return {
            lv: 2, q: R`Which side lengths make a triangle similar to one with sides $${a}$, $${b}$, $${c}$?`, fig: shape({ pts: triS(b, a, c), polys: ["ABC"], sides: { AC: a, BC: b, AB: c }, hide: true, h: 170 }),
            mc: [T(S(a), S(b), S(c)), T(a + e, b + e, c + e), T(S(a), S(b), S(b) + c - b), T(a * a, b * b, c * c)].slice(0, 3).concat(T(S(a), S(b) + 1, S(c))),
            hint: R`Divide corresponding sides. All three ratios must be equal.`,
            why: [R`For $${f.num(S(a))},${f.num(S(b))},${f.num(S(c))}$ the ratios are $\frac{${f.num(S(a))}}{${a}}=\frac{${f.num(S(b))}}{${b}}=\frac{${f.num(S(c))}}{${c}}=${f.frac(n, d)}$, so SSS similarity holds.`, R`Adding $${f.num(e)}$ to every side, or scaling only some of the sides, makes the ratios unequal.`],
          };
        },
        (r) => {
          const [n, d] = r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [1, 3], [2, 5]]), q = r.int(2, 6), A = n * n * q, B = d * d * q, back = r.bool();
          const P2 = r.int(3, 8);
          return {
            lv: 2, q: back ? R`Two similar triangles have areas $${A}$ and $${B}$. The smaller has perimeter $${n * P2}$. Find the perimeter of the larger.` : R`Two similar triangles have corresponding sides $${n * P2}$ and $${d * P2}$. The smaller has area $${A}$. Find the area of the larger.`,
            fig: duo(shape({ ...small, pts: { A: [0, 0], B: [6 * n, 0], C: [2 * n, 4 * n], Z: [6 * d, 4 * d] }, polys: ["ABC"], hide: true }), shape({ ...small, pts: { A: [0, 0], B: [6, 0], C: [2, 4] }, polys: ["ABC"], hide: true })),
            a: back ? d * P2 : B, v: back ? n * P2 * Math.sqrt(B / A) : A * Math.pow((d * P2) / (n * P2), 2), hint: R`Area scales by the square of the length ratio.`,
            why: back ? [R`Area ratio: $\frac{${B}}{${A}}=${f.frac(d * d, n * n)}$.`, R`The length ratio is its square root, $${f.frac(d, n)}$. Perimeter is a length.`, R`$${n * P2}\cdot${f.frac(d, n)}=${d * P2}$.`] : [R`Length ratio: $\frac{${d * P2}}{${n * P2}}=${f.frac(d, n)}$.`, R`Areas scale by its square, $${f.frac(d * d, n * n)}$.`, R`$${A}\cdot${f.frac(d * d, n * n)}=${B}$.`],
          };
        },
        (r) => {
          const p = r.int(2, 9); let q; do { q = r.int(2, 16); } while (q === p);
          const leg = r.bool(), h = Math.sqrt(p * q), pts = { A: [0, 0], B: [p + q, 0], C: [p, h], D: [p, 0] }, N = leg ? p * (p + q) : p * q;
          return {
            lv: 3, q: R`$\angle ACB=90^\circ$ and $CD\perp AB$. With $AD=${p}$ and $DB=${q}$, find ${leg ? "$AC$" : "$CD$"} exactly.`, a: f.rootA(N), v: leg ? dist(pts.A, pts.C) : dist(pts.C, pts.D), exact: true,
            fig: shape({ pts, polys: ["ABC"], segs: [["C", "D"]], right: ["ACB", "CDB"], sides: { AD: p, DB: q } }),
            hint: leg ? R`$\triangle ACD\sim\triangle ABC$. Compare the hypotenuse with the leg next to $A$ in each.` : R`$\triangle ACD\sim\triangle CBD$. Compare the two legs in each.`,
            why: leg ? [R`$\triangle ACD$ and $\triangle ABC$ share $\angle A$ and each has a right angle, so they are similar.`, R`$\frac{AD}{AC}=\frac{AC}{AB}$, so $AC^2=AD\cdot AB=${p}\cdot${p + q}=${N}$.`, R`$AC=\sqrt{${N}}${f.root(N) === R`\sqrt{${N}}` ? "" : "=" + f.root(N)}$.`] : [R`The altitude splits the triangle into two triangles similar to each other.`, R`$\frac{AD}{CD}=\frac{CD}{DB}$, so $CD^2=${p}\cdot${q}=${N}$.`, R`$CD=\sqrt{${N}}${f.root(N) === R`\sqrt{${N}}` ? "" : "=" + f.root(N)}$.`],
          };
        },
        (r) => {
          const u = r.int(2, 5); let w; do { w = r.int(2, 7); } while (w === u || f.gcd(u, w) > 1);
          const k = r.int(2, 3), m = r.int(2, 3), AB = u * k * 2, AC = w * k * 2, hi = AB + AC, lo = Math.abs(AB - AC);
          let s = m; while (s * (u + w) <= lo + 1) s++;
          if (s * (u + w) >= hi) s = (lo + hi) / 2 / (u + w);
          const BC = s * (u + w), t = triS(BC, AC, AB), pts = { A: t.A, B: t.B, C: t.C, D: [t.B[0] + ((t.C[0] - t.B[0]) * u) / (u + w), t.B[1] + ((t.C[1] - t.B[1]) * u) / (u + w)] };
          const ok = Math.abs(ang(pts.B, pts.A, pts.D) - ang(pts.D, pts.A, pts.C)) < 1e-6;
          return {
            lv: 3, q: R`$AD$ bisects $\angle A$, with $AB=${AB}$, $AC=${AC}$ and $BD=${f.num(s * u)}$. Find $DC$.`, a: f.num(s * w), v: ok ? dist(pts.D, pts.C) : false,
            fig: shape({ pts, polys: ["ABC"], segs: [["A", "D"]], sides: { AB, AC, BD: f.num(s * u), DC: "?" } }), hint: R`Angle bisector theorem: $\frac{BD}{DC}=\frac{AB}{AC}$.`,
            why: [R`An angle bisector divides the opposite side in the ratio of the other two sides: $\frac{BD}{DC}=\frac{AB}{AC}=\frac{${AB}}{${AC}}=${f.frac(u, w)}$.`, R`$DC=${f.num(s * u)}\cdot${f.frac(w, u)}=${f.num(s * w)}$.`],
          };
        },
        {
          lv: 2, q: R`Segments $AC$ and $BD$ cross at $P$, with $AB\parallel DC$. Order the proof that $PA\cdot PD=PB\cdot PC$.`,
          fig: shape({ pts: { A: [0, 4], B: [3, 4], D: [-1, 0], C: [5, 0], P: [1.6667, 2.6667] }, segs: [["A", "B", { c: 1 }], ["D", "C", { c: 1 }], ["A", "C"], ["B", "D"]] }),
          order: [R`Because $AB\parallel DC$, alternate interior angles are equal: $\angle PAB=\angle PCD$ and $\angle PBA=\angle PDC$.`, R`Those two pairs of equal angles give $\triangle PAB\sim\triangle PCD$ by AA.`, R`Corresponding sides of these similar triangles are proportional: $\frac{PA}{PC}=\frac{PB}{PD}$.`, R`Cross-multiplying, $PA\cdot PD=PB\cdot PC$.`],
          hint: R`A product of lengths usually comes from a proportion, and a proportion from similar triangles.`,
          why: [R`Work backwards: the product comes from a proportion, the proportion from similarity, and similarity from equal angles.`, R`The equal angles come from the parallel lines, so that step is first.`],
        },
      ],
    },

    pythag: {
      guide: {
        ideas: [
          R`**Pythagorean theorem:** in a right triangle with hypotenuse $c$, $a^2+b^2=c^2$.`,
          R`**Converse:** with longest side $c$, the triangle is right if $a^2+b^2=c^2$, acute if $a^2+b^2>c^2$, obtuse if $a^2+b^2<c^2$.`,
          R`**45-45-90:** sides $s,\ s,\ s\sqrt2$.`,
          R`**30-60-90:** sides $s,\ s\sqrt3,\ 2s$, opposite $30^\circ,60^\circ,90^\circ$.`,
          R`Common triples: $3,4,5$; $5,12,13$; $8,15,17$; $7,24,25$, and their multiples.`,
        ],
        approach: [
          R`Find the right angle. The side across from it is the hypotenuse, the longest side.`,
          R`Angles of $45^\circ$, $30^\circ$ or $60^\circ$? Use the side ratios. Find the short leg $s$ first.`,
          R`Otherwise write $a^2+b^2=c^2$ with the unknown in its proper place, and simplify the root.`,
          R`No right triangle in sight? Draw an altitude, a diagonal or a radius to make one.`,
        ],
        ex: [
          {
            q: R`An isosceles triangle has sides $13,13,10$. Find its area.`,
            s: [R`The altitude to the base splits it in half, making right triangles with leg $5$ and hypotenuse $13$.`, R`$h=\sqrt{13^2-5^2}=\sqrt{144}=12$.`, R`Area $=\frac12\cdot10\cdot12=60$.`],
            a: R`$60$`,
          },
          {
            q: R`In a 30-60-90 triangle the side opposite $60^\circ$ is $9$. Find the hypotenuse.`,
            s: [R`$s\sqrt3=9$, so $s=\frac9{\sqrt3}=3\sqrt3$.`, R`Hypotenuse $=2s=6\sqrt3$.`],
            a: R`$6\sqrt3$`,
          },
        ],
        traps: [
          R`$\sqrt{a^2+b^2}\ne a+b$. Legs $3$ and $4$ give $5$, not $7$.`,
          R`When a leg is missing, subtract: $a^2=c^2-b^2$.`,
          R`In a 30-60-90 triangle, $\sqrt3$ goes with the longer leg and $2$ with the hypotenuse. Mixing them up is the usual mistake.`,
        ],
        fig: duo(shape({ ...small, pts: { A: [0, 0], B: [4, 0], C: [0, 4] }, polys: ["ABC"], right: ["BAC"], sides: { AB: "s", AC: "s", BC: "s√2" }, angles: { ABC: "45°" }, hide: true }), shape({ ...small, pts: { A: [0, 0], B: [5.196, 0], C: [0, 3] }, polys: ["ABC"], right: ["BAC"], sides: { AB: "s√3", AC: "s", BC: "2s" }, angles: { ABC: "30°" }, hide: true })),
        figcap: R`The two special right triangles.`,
      },
      qs: [
        (r) => {
          const hyp = r.bool(); let a = r.int(2, 12), b = r.int(2, 12), c = r.int(8, 17);
          if (!hyp) a = r.int(3, c - 2);
          const N = hyp ? a * a + b * b : c * c - a * a, simp = f.root(N) === R`\sqrt{${N}}` ? "" : "=" + f.root(N), L = Math.sqrt(N), w = hyp ? b : L;
          return {
            q: hyp ? R`The legs of a right triangle are $${a}$ and $${b}$. Find the hypotenuse exactly.` : R`A right triangle has hypotenuse $${c}$ and one leg $${a}$. Find the other leg exactly.`, a: f.rootA(N), exact: true, v: hyp ? dist([0, b], [a, 0]) : c * Math.sin(Math.acos(a / c)),
            fig: shape({ pts: { A: [0, 0], B: [w, 0], C: [0, a] }, polys: ["ABC"], right: ["BAC"], sides: hyp ? { AC: a, AB: b, BC: "x" } : { AC: a, AB: "x", BC: c }, hide: true }),
            hint: R`$a^2+b^2=c^2$, where $c$ is the side across from the right angle.`,
            why: hyp ? [R`$x^2=${a}^2+${b}^2=${a * a}+${b * b}=${N}$.`, R`$x=\sqrt{${N}}${simp}$.`] : [R`The hypotenuse is $${c}$, so $x^2+${a}^2=${c}^2$.`, R`$x^2=${c * c}-${a * a}=${N}$.`, R`$x=\sqrt{${N}}${simp}$.`],
          };
        },
        (r) => {
          const s = r.int(2, 12), give = r.bool();
          return {
            q: give ? R`A 45-45-90 triangle has hypotenuse $${s}$. Find the length of each leg, exactly.` : R`A square has side $${s}$. Find its diagonal exactly.`, exact: true, a: give ? `${f.fr(s, 2)}*sqrt(2)` : `${s}*sqrt(2)`, v: give ? s * cos(45) : dist([0, 0], [s, s]),
            fig: give ? shape({ pts: { A: [0, 0], B: [4, 0], C: [0, 4] }, polys: ["ABC"], right: ["BAC"], sides: { BC: s, AB: "x", AC: "x" }, angles: { ABC: "45°" }, hide: true }) : shape({ pts: { A: [0, 0], B: [4, 0], C: [4, 4], D: [0, 4] }, polys: ["ABCD"], segs: [["A", "C"]], right: ["ABC"], sides: { AB: s, BC: s } }),
            hint: R`In a 45-45-90 triangle the hypotenuse is $\sqrt2$ times a leg.`,
            why: give ? [R`Hypotenuse $=$ leg $\cdot\sqrt2$, so the leg is $\frac{${s}}{\sqrt2}$.`, R`Multiply top and bottom by $\sqrt2$: $\frac{${s}\sqrt2}{2}${s % 2 ? "" : "=" + f.co(s / 2) + R`\sqrt2`}$.`] : [R`The diagonal cuts the square into two 45-45-90 triangles with legs $${s}$.`, R`So the diagonal is $${s}\sqrt2$.`],
          };
        },
        (r) => {
          const s = r.int(2, 11), k = r.int(0, 2), T = [["short leg", s, [`${s}*sqrt(3)`, 2 * s], R`The short leg is $s=${s}$.`], ["hypotenuse", 2 * s, [s, `${s}*sqrt(3)`], R`$2s=${2 * s}$, so the short leg is $s=${s}$.`], ["long leg", null, [s, 2 * s], R`$s\sqrt3=${s}\sqrt3$, so the short leg is $s=${s}$.`]][k];
          const given = k === 2 ? R`${s}\sqrt3` : T[1], gl = k === 2 ? s + "√3" : T[1], sides = k === 0 ? { AC: gl, AB: "x", BC: "y" } : k === 1 ? { BC: gl, AC: "x", AB: "y" } : { AB: gl, AC: "x", BC: "y" };
          const p = { A: [0, 0], B: [s * Math.sqrt(3), 0], C: [0, s] }, D = { AB: dist(p.A, p.B), AC: dist(p.A, p.C), BC: dist(p.B, p.C) }, at = (l) => D[Object.keys(sides).find((q) => sides[q] === l)];
          return {
            lv: 2, q: R`The marked angle is $30^\circ$ and the ${T[0]} is $${given}$. Find $x$ and $y$ exactly.`, a: T[2], labels: ["x", "y"], exact: true, v: [at("x"), at("y")],
            fig: shape({ pts: p, polys: ["ABC"], right: ["BAC"], angles: { ABC: "30°" }, sides, hide: true }), hint: R`The sides are $s,\ s\sqrt3,\ 2s$, with $s$ opposite the $30^\circ$ angle. Find $s$ first.`,
            why: [R`Sides of a 30-60-90 triangle: $s$ (opposite $30^\circ$), $s\sqrt3$ (opposite $60^\circ$), $2s$ (hypotenuse).`, T[3], [R`So $x=${s}\sqrt3$ and $y=2(${s})=${2 * s}$.`, R`So $x=${s}$ and $y=${s}\sqrt3$.`, R`So $x=${s}$ and $y=2(${s})=${2 * s}$.`][k]],
          };
        },
        (r) => {
          const kind = r.int(0, 3); let a, b, c;
          if (kind === 0) [a, b, c] = r.pick(TRIP);
          else if (kind === 3) { a = r.int(3, 8); b = r.int(4, 10); c = a + b + r.int(0, 3); if (a > b) [a, b] = [b, a]; }
          else do { a = r.int(4, 12); b = r.int(a, 14); c = r.int(b, a + b - 1); } while (kind === 1 ? a * a + b * b <= c * c : a * a + b * b >= c * c);
          const o = ["Right", "Acute", "Obtuse", "Not a triangle"], S = a * a + b * b;
          return {
            lv: 2, q: R`A triangle is to have sides $${a}$, $${b}$ and $${c}$. What kind is it, by its angles?`, mc: o, keep: true, ans: kind, hint: R`First check the triangle inequality. Then compare $a^2+b^2$ with $c^2$.`,
            why: kind === 3 ? [R`Check the triangle inequality first: $${a}+${b}=${a + b}$, which is not greater than $${c}$.`, R`The two shorter sides can't reach, so no such triangle exists.`] : [R`The longest side is $${c}$, and $${a}+${b}>${c}$, so the triangle exists.`, R`$${a}^2+${b}^2=${S}$ and $${c}^2=${c * c}$.`, kind === 0 ? R`They are equal, so the triangle is right.` : kind === 1 ? R`$${S}>${c * c}$, so the largest angle is less than $90^\circ$: acute.` : R`$${S}<${c * c}$, so the largest angle is more than $90^\circ$: obtuse.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick(TRIP), eq = r.bool(0.35), s = 2 * r.int(2, 8);
          return eq ? {
            lv: 2, q: R`An equilateral triangle has side $${s}$. Find its area exactly.`, a: `${(s * s) / 4}*sqrt(3)`, exact: true, v: shoe(Object.values(triS(s, s, s))), fig: shape({ pts: { ...triS(s, s, s), D: [s / 2, 0] }, polys: ["ABC"], segs: [["C", "D", { dash: true, label: "h" }]], right: ["CDB"], sides: { AC: s, BC: s } }),
            hint: R`Drop an altitude. It makes two 30-60-90 triangles.`,
            why: [R`The altitude halves the base, leaving a 30-60-90 triangle with short leg $${s / 2}$.`, R`So $h=${s / 2}\sqrt3$.`, R`Area $=\frac12\cdot${s}\cdot${s / 2}\sqrt3=${(s * s) / 4}\sqrt3$.`],
          } : {
            lv: 2, q: R`An isosceles triangle has two sides of $${c}$ and base $${2 * a}$. Find its area.`, a: a * b, v: shoe(Object.values(triS(c, c, 2 * a))), fig: shape({ pts: { ...triS(c, c, 2 * a), D: [a, 0] }, polys: ["ABC"], segs: [["C", "D", { dash: true }]], right: ["CDB"], sides: { AC: c, BC: c } }),
            hint: R`Drop the altitude to the base. It bisects the base.`,
            why: [R`The altitude splits the base into halves of $${a}$.`, R`$h=\sqrt{${c}^2-${a}^2}=\sqrt{${b * b}}=${b}$.`, R`Area $=\frac12\cdot${2 * a}\cdot${b}=${a * b}$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick(TRIP), dn = r.bool(), k = r.pick(["ladder", "ramp", "walk"]), dir = k === "walk" && !dn ? -1 : 1;
          const w = k === "ladder" ? [R`A $${c}$ ft ladder leans against a wall with its foot $${a}$ ft from the wall. How many feet up does it reach?`, b, R`The wall, ground and ladder make a right triangle. The ladder, $${c}$, is the hypotenuse.`, R`$h=\sqrt{${c}^2-${a}^2}=\sqrt{${c * c - a * a}}=${b}$ ft.`] : k === "ramp" ? [R`A straight ramp rises $${a}$ ft over a horizontal run of $${b}$ ft. How long is the ramp, in feet?`, c, R`Rise and run are perpendicular legs, and the ramp is the hypotenuse.`, R`$\sqrt{${a}^2+${b}^2}=\sqrt{${c * c}}=${c}$ ft.`] : [R`You walk $${b}$ km ${dn ? "east" : "west"}, then $${a}$ km ${dn ? "north" : "south"}. How much shorter, in km, is the straight line back to the start than the way you came?`, a + b - c, R`The two legs meet at a right angle, so the direct distance is $\sqrt{${b}^2+${a}^2}=${c}$ km.`, R`The walk was $${a}+${b}=${a + b}$ km, so you save $${a + b}-${c}=${a + b - c}$ km.`];
          return {
            lv: 2, q: w[0], a: w[1], v: k === "ladder" ? Math.sqrt((c - a) * (c + a)) : k === "ramp" ? dist([0, 0], [b, a]) : a + b - dist([0, 0], [a, b]),
            fig: k === "ladder" ? shape({ pts: { A: [0, 0], B: [a, 0], C: [0, b] }, polys: ["ABC"], right: ["BAC"], sides: { AB: a, BC: c, AC: "?" }, hide: true }) : shape({ pts: { A: [0, 0], B: [b * dir, 0], C: [b * dir, a * dir] }, polys: ["ABC"], right: ["ABC"], sides: { AB: b, BC: a, AC: k === "walk" ? "" : "?" }, hide: true }),
            hint: R`Sketch the right triangle. Is the unknown a leg or the hypotenuse?`, why: [w[2], w[3]],
          };
        },
        (r) => {
          const [a, b, c] = r.pick([[2, 3, 6], [1, 4, 8], [2, 6, 9], [4, 4, 7], [6, 6, 7], [3, 4, 12], [2, 5, 14], [2, 4, 5], [3, 5, 6], [4, 6, 8], [2, 3, 4]]), N = a * a + b * b + c * c, rt = f.root(N);
          return {
            lv: 3, q: R`A box measures $${c}$ by $${b}$ by $${a}$. Find the exact length of its space diagonal $d$ (corner to opposite corner).`, a: f.rootA(N), exact: true, v: Math.hypot(a, b, c), fig: box(c, b, a, "d"),
            hint: R`Use Pythagoras twice: first across the base, then up the height.`,
            why: [R`Base diagonal squared: $${c}^2+${b}^2=${c * c + b * b}$.`, R`That diagonal and the height $${a}$ are legs of a right triangle: $d^2=${c * c + b * b}+${a * a}=${N}$.`, R`$d=\sqrt{${N}}${rt === R`\sqrt{${N}}` ? "" : "=" + rt}$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick(TRIP.filter((t) => t[0] > 2)), p = b - a, q = c - a;
          return {
            lv: 3, q: R`A right triangle has legs $x$ and $x+${p}$ and hypotenuse $x+${q}$. Find $x$.`, a, v: (() => { for (let x = 1; x < 99; x++) if (x * x + (x + p) ** 2 === (x + q) ** 2) return x; return false; })(),
            fig: shape({ pts: { A: [0, 0], B: [b, 0], C: [0, a] }, polys: ["ABC"], right: ["BAC"], sides: { AC: "x", AB: "x + " + p, BC: "x + " + q }, hide: true }), hint: R`Substitute into $a^2+b^2=c^2$ and expand. You get a quadratic.`,
            why: [R`$x^2+(x+${p})^2=(x+${q})^2$.`, R`Expand and collect: $${f.poly([1, 2 * p - 2 * q, p * p - q * q])}=0$.`, R`Factor: $(x-${a})(x${f.sg((q * q - p * p) / a)})=0$. A length is positive, so $x=${a}$.`],
          };
        },
      ],
    },

    quads: {
      guide: {
        ideas: [
          R`The interior angles of an $n$-gon add to $(n-2)\cdot180^\circ$. The exterior angles, one per vertex, always add to $360^\circ$.`,
          R`**Parallelogram:** both pairs of opposite sides parallel. Then opposite sides and angles are equal, consecutive angles are supplementary, and the diagonals bisect each other.`,
          R`**Rectangle:** adds right angles and equal diagonals. **Rhombus:** adds equal sides and perpendicular diagonals that bisect the angles. **Square:** all of these.`,
          R`**Trapezoid:** one pair of parallel sides. The midsegment is the average of the bases, $\frac{b_1+b_2}2$.`,
        ],
        approach: [
          R`For regular polygons, start with the exterior angle $\frac{360^\circ}n$. The interior angle is $180^\circ$ minus that.`,
          R`For a special quadrilateral, list what its name guarantees and choose the property that links the given parts.`,
          R`Diagonals of a rhombus make four right triangles with half-diagonals as legs.`,
          R`To name a quadrilateral from given facts, claim only what the facts force.`,
        ],
        ex: [
          {
            q: R`Each interior angle of a regular polygon is $150^\circ$. How many sides does it have?`,
            s: [R`Each exterior angle is $180-150=30^\circ$.`, R`The exterior angles add to $360^\circ$, so $n=\frac{360}{30}=12$.`],
            a: R`$12$`,
          },
          {
            q: R`A rhombus has diagonals $10$ and $24$. Find its side.`,
            s: [R`The diagonals bisect each other at right angles, so the legs are $5$ and $12$.`, R`Side $=\sqrt{25+144}=13$.`],
            a: R`$13$`,
          },
        ],
        traps: [
          R`Diagonals of a general parallelogram bisect each other, but they are not equal or perpendicular.`,
          R`Every square is a rectangle and a rhombus. The reverse is false.`,
          R`In a rhombus, use **half** of each diagonal in the right triangle.`,
        ],
        fig: duo(shape({ ...small, pts: { A: [0, 0], B: [5, 0], C: [6.5, 3], D: [1.5, 3], M: [3.25, 1.5] }, polys: ["ABCD"], segs: [["A", "C"], ["B", "D"]] }), shape({ ...small, pts: { A: [-4, 0], B: [0, -2.6], C: [4, 0], D: [0, 2.6], M: [0, 0] }, polys: ["ABCD"], segs: [["A", "C"], ["B", "D"]], right: ["CMD"] })),
        figcap: R`Left: a parallelogram's diagonals bisect each other. Right: a rhombus's are also perpendicular.`,
      },
      qs: [
        (r) => {
          const n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]), sum = r.bool(), m = r.int(5, 14), N = sum ? m : n;
          const reg = (k) => Object.fromEntries(Array.from({ length: k }, (_, i) => ["P" + i, on(90 + (i * 360) / k)]));
          const pts = reg(N), ks = Object.keys(pts);
          return {
            q: sum ? R`Find the sum of the interior angles of a polygon with $${m}$ sides, in degrees.` : R`Find each interior angle of a regular polygon with $${n}$ sides, in degrees.`, a: sum ? (m - 2) * 180 : 180 - 360 / n, v: (sum ? N : 1) * ang(pts.P0, pts.P1, pts.P2),
            fig: shape({ pts, polys: [ks], hide: true, h: 170 }), hint: sum ? R`Diagonals from one vertex cut the polygon into triangles. How many?` : R`The exterior angles add to $360^\circ$.`,
            why: sum ? [R`Diagonals from one vertex make $${m}-2=${m - 2}$ triangles, each worth $180^\circ$.`, R`$${m - 2}\cdot180=${(m - 2) * 180}^\circ$.`] : [R`Each exterior angle is $\frac{360}{${n}}=${360 / n}^\circ$.`, R`Each interior angle is $180-${360 / n}=${180 - 360 / n}^\circ$.`],
          };
        },
        (r) => {
          const n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]), i = 180 - 360 / n;
          return {
            q: R`Each interior angle of a regular polygon is $${i}^\circ$. How many sides does it have?`, a: n, v: (() => { for (let k = 3; k < 200; k++) if (Math.abs(((k - 2) * 180) / k - i) < 1e-9) return k; return false; })(),
            hint: R`What is each exterior angle?`, why: [R`Each exterior angle is $180-${i}=${360 / n}^\circ$.`, R`Exterior angles total $360^\circ$, so $n=\frac{360}{${360 / n}}=${n}$.`],
          };
        },
        (r) => {
          const x = r.int(6, 20), V = r.int(50, 78), opp = r.bool(), a = r.int(2, 5), c = opp ? a + r.int(1, 3) : r.int(2, 5), b = V - a * x, d = (opp ? V : 180 - V) - c * x, A = f.poly([a, b]), C = f.poly([c, d]), w = 3 / Math.tan(rad(V));
          const pts = { A: [0, 0], B: [6, 0], C: [6 + w, 3], D: [w, 3] };
          return {
            lv: 2, q: R`$ABCD$ is a parallelogram with $\angle A=(${A})^\circ$ and $\angle ${opp ? "C" : "B"}=(${C})^\circ$. Find $x$ and $\angle D$.`, a: [x, 180 - V], labels: ["x", R`\angle D`], v: [opp ? (d - b) / (a - c) : (180 - b - d) / (a + c), ang(pts.A, pts.D, pts.C)],
            fig: shape({ pts, polys: ["ABCD"], angles: { DAB: "", [opp ? "BCD" : "ABC"]: "" } }), hint: opp ? R`$A$ and $C$ are opposite corners.` : R`$A$ and $B$ are next to each other.`,
            why: [opp ? R`Opposite angles are equal: $${A}=${C}$, so $x=${x}$.` : R`Consecutive angles are supplementary: $(${A})+(${C})=180$, so $${a + c}x=${180 - b - d}$ and $x=${x}$.`, R`$\angle A=${a}(${x})${b ? f.sg(b) : ""}=${V}^\circ$.`, R`$D$ is next to $A$, so $\angle D=180-${V}=${180 - V}^\circ$.`],
          };
        },
        (r) => {
          const m = r.int(8, 20), k = r.int(2, 5), b1 = m + k, b2 = m - k, back = r.bool();
          return {
            q: back ? R`A trapezoid has midsegment $${m}$ and one base $${b2}$. Find the other base.` : R`A trapezoid has bases $${b2}$ and $${b1}$. Find the length of its midsegment.`, a: back ? b1 : m, v: back ? 2 * m - b2 : (b1 + b2) / 2,
            fig: shape({ pts: { A: [0, 0], B: [b1, 0], C: [k + b2, 7], D: [k * 0.6, 7], M: [k * 0.3, 3.5], N: [(b1 + k + b2) / 2, 3.5] }, polys: ["ABCD"], segs: [["M", "N"]], sides: { CD: b2, AB: back ? "?" : b1 } }),
            hint: R`The midsegment is the average of the two bases.`, why: back ? [R`$\frac{${b2}+b}{2}=${m}$.`, R`$${b2}+b=${2 * m}$, so $b=${b1}$.`] : [R`The midsegment is the average of the bases.`, R`$\frac{${b2}+${b1}}2=\frac{${b1 + b2}}2=${m}$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick(TRIP), ar = 2 * a * b, pts = { A: [-b, 0], B: [0, -a], C: [b, 0], D: [0, a], M: [0, 0] };
          return {
            lv: 2, q: R`A rhombus has diagonals $AC=${2 * b}$ and $BD=${2 * a}$. Find its side length and its area.`, a: [c, ar], labels: [R`\text{side}`, R`\text{area}`], v: [dist(pts.A, pts.B), shoe([pts.A, pts.B, pts.C, pts.D])], fig: shape({ pts, polys: ["ABCD"], segs: [["A", "C"], ["B", "D"]], right: ["CMD"] }),
            hint: R`The diagonals are perpendicular and bisect each other.`,
            why: [R`Half-diagonals are $${b}$ and $${a}$, the legs of a right triangle whose hypotenuse is a side.`, R`Side $=\sqrt{${b}^2+${a}^2}=\sqrt{${c * c}}=${c}$.`, R`Area: four such triangles, $4\cdot\frac12\cdot${b}\cdot${a}=${ar}$ (the same as $\frac12d_1d_2$).`],
          };
        },
        (r) => {
          const pr = [[R`Opposite sides are equal`, "PRHS"], [R`The diagonals bisect each other`, "PRHS"], [R`The diagonals are equal in length`, "RS"], [R`The diagonals are perpendicular`, "HS"], [R`All four angles are equal`, "RS"], [R`Each diagonal bisects a pair of opposite angles`, "HS"], [R`Consecutive angles are supplementary`, "PRHS"]];
          const [k, nm] = r.pick([["P", "parallelogram"], ["R", "rectangle"], ["H", "rhombus"]]), L = r.sample(pr.filter((p) => p[1].includes(k)), 2).concat(r.sample(pr.filter((p) => !p[1].includes(k)), 2)).map((p) => [p[0], p[1].includes(k)]);
          const no = L.filter((x) => !x[1]).map((x) => x[0].toLowerCase()), yes = L.filter((x) => x[1]).map((x) => x[0].toLowerCase());
          return {
            lv: 2, q: R`Which statements are true for **every** ${nm}?`, multi: L, hint: R`Picture an extreme example: a long thin ${k === "H" ? "diamond" : k === "R" ? "rectangle" : "slanted parallelogram"}.`,
            why: [R`Guaranteed for every ${nm}: ${yes.join("; ")}.`, R`Not guaranteed: ${no.join("; ")}. ${{ P: "A slanted parallelogram with sides 2 and 9 breaks these.", R: "A 2 by 9 rectangle breaks these.", H: "A thin diamond with angles of 20 and 160 degrees breaks these." }[k]}`],
          };
        },
        (r) => {
          const c = r.pick([
            [R`its diagonals bisect each other and are equal in length`, 1, R`Diagonals that bisect each other make it a parallelogram. Equal diagonals make a parallelogram a rectangle.`],
            [R`its diagonals bisect each other and are perpendicular`, 2, R`Diagonals that bisect each other make it a parallelogram. Perpendicular diagonals make a parallelogram a rhombus.`],
            [R`its diagonals bisect each other, are equal, and are perpendicular`, 3, R`Bisecting gives a parallelogram, equal gives a rectangle, perpendicular gives a rhombus. Both together mean a square.`],
            [R`one pair of opposite sides is both parallel and equal in length`, 0, R`That condition makes it a parallelogram, and nothing in it forces right angles or equal neighboring sides.`],
            [R`all four of its sides are equal`, 2, R`Four equal sides is the definition of a rhombus. The angles need not be right angles.`],
            [R`all four of its angles are equal`, 1, R`The angles share $360^\circ$ equally, so each is $90^\circ$: a rectangle. The sides need not be equal.`],
          ]), o = ["Parallelogram", "Rectangle", "Rhombus", "Square"];
          return { lv: 2, q: R`You know only this about a quadrilateral: ${c[0]}. What is the **most specific** name that must be correct?`, mc: o, keep: true, ans: c[1], hint: R`Which names are forced by the facts? Try to draw a counterexample to the fancier ones.`, why: [c[2], R`So the most specific name you can be sure of is ${o[c[1]].toLowerCase()}.`] };
        },
        (r) => {
          const n = r.int(5, 7), S = (n - 2) * 180, av = S / n, A = Array.from({ length: n - 2 }, () => Math.round(av + r.int(-16, 16))), rest = S - A.reduce((a, b) => a + b, 0), up = r.int(2, 8) * 2, odd = rest % 2 ? 1 : 0;
          if (odd) A[0] += 1;
          const R0 = rest - odd, x = (R0 - up) / 2;
          return {
            lv: 3, q: R`A polygon with $${n}$ sides has interior angles ${A.map((a) => R`$${a}^\circ$`).join(", ")}, $x^\circ$ and $(x+${up})^\circ$. Find $x$.`, a: x, v: (n - 2) * 180 - A.reduce((a, b) => a + b, 0) - (x + up),
            hint: R`What do all $${n}$ interior angles add up to?`,
            why: [R`The total is $(${n}-2)\cdot180=${S}^\circ$.`, R`The known angles add to $${S - R0}$, leaving $${S}-${S - R0}=${R0}$ for $x+(x+${up})$.`, R`$2x+${up}=${R0}$, so $x=${x}$.`],
          };
        },
        {
          lv: 3, q: R`$ABCD$ is a parallelogram. Order the proof that its opposite sides are equal.`, fig: shape({ pts: { A: [0, 0], B: [5, 0], C: [6.6, 3.2], D: [1.6, 3.2] }, polys: ["ABCD"], segs: [["A", "C", { dash: true }]] }),
          order: [R`Draw diagonal $AC$.`, R`$AC$ is a transversal of $AB\parallel DC$ and of $AD\parallel BC$, so $\angle BAC=\angle DCA$ and $\angle BCA=\angle DAC$.`, R`These two pairs of angles have the shared side $AC$ between them, so $\triangle ABC\cong\triangle CDA$ by ASA.`, R`Corresponding parts are equal: $AB=CD$ and $BC=DA$.`],
          hint: R`Equal lengths usually come from congruent triangles, so you need triangles first.`,
          why: [R`The diagonal creates the triangles. The parallel sides then give two pairs of alternate interior angles.`, R`ASA uses those angles with the shared side, and CPCTC gives the equal sides.`],
        },
      ],
    },

    circleg: {
      guide: {
        ideas: [
          R`A **central angle** equals its arc. An **inscribed angle** (vertex on the circle) is half its arc.`,
          R`So an angle inscribed in a semicircle is $90^\circ$, and opposite angles of a quadrilateral inscribed in a circle add to $180^\circ$.`,
          R`A **tangent** is perpendicular to the radius at the point of contact. Two tangents from the same point are equal.`,
          R`Chords crossing at $P$ inside: $PA\cdot PB=PC\cdot PD$. Tangent $PT$ and secant from outside: $PT^2=PA\cdot PB$.`,
          R`Arc of $\theta^\circ$: length $\frac{\theta}{360}\cdot2\pi r$, sector area $\frac{\theta}{360}\cdot\pi r^2$.`,
        ],
        approach: [
          R`For angles, find where the vertex is: at the center (arc), on the circle (half the arc), or inside (half the sum of two arcs).`,
          R`For lengths, draw a radius. A radius to a tangent point, or perpendicular to a chord, makes a right triangle.`,
          R`The perpendicular from the center to a chord bisects the chord.`,
          R`When lines cross through a circle, write the product rule, measuring every length from the crossing point.`,
        ],
        ex: [
          {
            q: R`$PT$ is tangent to a circle of radius $5$ at $T$, and $P$ is $13$ from the center. Find $PT$.`,
            s: [R`Radius $OT\perp PT$, so $\triangle OTP$ has its right angle at $T$ and hypotenuse $OP=13$.`, R`$PT=\sqrt{13^2-5^2}=12$.`],
            a: R`$12$`,
          },
          {
            q: R`A chord of length $16$ is $6$ from the center. Find the radius.`,
            s: [R`The perpendicular from the center halves the chord, giving legs $8$ and $6$.`, R`$r=\sqrt{64+36}=10$.`],
            a: R`$10$`,
          },
        ],
        traps: [
          R`An inscribed angle is half the central angle on the same arc, not equal to it.`,
          R`In the secant rule use the **whole** secant from the outside point: $PA\cdot PB$, not $PA\cdot AB$.`,
          R`Don't mix up arc length (uses $2\pi r$) and sector area (uses $\pi r^2$).`,
        ],
        fig: shape({ pts: { O: [0, 0], A: on(205), B: on(335), C: on(80) }, circles: [["O", 5]], segs: [["O", "A"], ["O", "B"], ["C", "A", { c: 3 }], ["C", "B", { c: 3 }]], angles: { AOB: "130°", ACB: "65°" }, h: 230 }),
        figcap: R`Both angles cut off arc $AB$. The inscribed angle is half the central angle.`,
      },
      qs: [
        (r) => {
          const arc = r.int(30, 75) * 2, t = 270, p = { O: [0, 0], A: on(t - arc / 2), B: on(t + arc / 2), C: on(r.int(65, 115)) }, up = r.bool();
          return {
            q: up ? R`$O$ is the center and $\angle AOB=${arc}^\circ$. Find $\angle ACB$ in degrees.` : R`$O$ is the center and $\angle ACB=${arc / 2}^\circ$. Find $\angle AOB$ in degrees.`, a: up ? arc / 2 : arc, v: up ? ang(p.A, p.C, p.B) : ang(p.A, p.O, p.B),
            fig: shape({ pts: p, circles: [["O", 5]], segs: [["O", "A"], ["O", "B"], ["C", "A", { c: 3 }], ["C", "B", { c: 3 }]], angles: up ? { AOB: arc + "°", ACB: "?" } : { ACB: arc / 2 + "°", AOB: "?" }, h: 230 }), hint: R`Both angles cut off the same arc $AB$. One is central, the other inscribed.`,
            why: [R`$\angle AOB$ is central and $\angle ACB$ is inscribed on the same arc, so the inscribed angle is half the central one.`, up ? R`$\angle ACB=\frac{${arc}}2=${arc / 2}^\circ$.` : R`$\angle AOB=2\cdot${arc / 2}=${arc}^\circ$.`],
          };
        },
        (r) => {
          const A = r.int(22, 68), p = { O: [0, 0], A: on(180), B: on(0), C: on(2 * A) };
          return {
            q: R`$AB$ is a diameter and $\angle A=${A}^\circ$. Find $\angle B$ in degrees.`, a: 90 - A, v: ang(p.A, p.B, p.C), fig: shape({ pts: p, circles: [["O", 5]], segs: [["A", "B"], ["A", "C", { c: 3 }], ["B", "C", { c: 3 }]], angles: { BAC: A + "°", ABC: "?" }, h: 220 }),
            hint: R`What is the angle at $C$?`, why: [R`$\angle C$ is inscribed in a semicircle, so it is half of $180^\circ$: $90^\circ$.`, R`$\angle B=180-90-${A}=${90 - A}^\circ$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick(TRIP), back = r.bool(), p = { O: [0, 0], P: [c, 0], T: [(a * a) / c, (a * b) / c] };
          return {
            lv: 2, q: back ? R`$PT$ is tangent at $T$, $PT=${b}$ and $OP=${c}$. Find the radius of the circle.` : R`$PT$ is tangent at $T$. The radius is $${a}$ and $OP=${c}$. Find $PT$.`, a: back ? a : b, v: back ? dist(p.O, p.T) : dist(p.P, p.T),
            fig: shape({ pts: p, circles: [["O", a]], segs: [["O", "P", { dash: true }], ["O", "T"], ["P", "T", { c: 3 }]], right: ["OTP"], w: 330 }), hint: R`A tangent is perpendicular to the radius at the point of contact.`,
            why: [R`$OT\perp PT$, so $\triangle OTP$ is right-angled at $T$ with hypotenuse $OP=${c}$.`, back ? R`$r=\sqrt{${c}^2-${b}^2}=\sqrt{${a * a}}=${a}$.` : R`$PT=\sqrt{${c}^2-${a}^2}=\sqrt{${b * b}}=${b}$.`],
          };
        },
        (r) => {
          const u = r.int(1, 3), w = r.int(2, 4), k = r.int(1, 3), m = r.int(2, 4), a = u * k * 2, b = w * m, c = u * m, d = w * k * 2;
          const S = r.int(60, 110), x1 = -a, x2 = b, yc = [c * cos(S), c * sin(S)], yd = [-d * cos(S), -d * sin(S)];
          const cx = (b - a) / 2, t = (d - c) / 2, cy = (-t - cx * cos(S)) / sin(S), rr = Math.hypot(b - cx, cy), p = { P: [0, 0], A: [x1, 0], B: [x2, 0], C: yc, D: yd, O: [cx, cy] };
          return {
            lv: 2, q: R`Chords $AB$ and $CD$ meet at $P$. $PA=${a}$, $PB=${b}$ and $PC=${c}$. Find $PD$.`, a: d, v: Math.abs(dist(p.O, p.C) - rr) < 1e-9 && Math.abs(dist(p.O, p.D) - rr) < 1e-9 ? dist(p.P, p.D) : false,
            fig: shape({ pts: p, hide: ["O"], circles: [["O", rr]], segs: [["A", "B"], ["C", "D", { c: 3 }]], h: 230 }), hint: R`The two pieces of each chord have the same product.`,
            why: [R`Crossing chords satisfy $PA\cdot PB=PC\cdot PD$.`, R`$${a}\cdot${b}=${c}\cdot PD$, so $PD=\frac{${a * b}}{${c}}=${d}$.`],
          };
        },
        (r) => {
          const R0 = r.int(3, 12), th = r.pick([30, 40, 45, 60, 72, 80, 90, 120, 135, 150]), area = r.bool(), [n, d] = area ? [th * R0 * R0, 360] : [th * 2 * R0, 360], p = { O: [0, 0], A: on(0), B: on(th) };
          return {
            lv: 2, q: R`A circle has radius $${R0}$. Find the exact ${area ? "area of the sector" : "length of the arc"} cut off by a central angle of $${th}^\circ$.`, a: piA(n, d), v: area ? num.int((x) => (R0 * R0) / 2, 0, rad(th)) : num.int(() => R0, 0, rad(th)),
            fig: shape({ pts: p, circles: [["O", 5]], segs: [["O", "A"], ["O", "B"]], angles: { AOB: th + "°" }, h: 220 }), hint: R`What fraction of the full circle is $${th}^\circ$?`,
            why: [R`The fraction of the circle is $\frac{${th}}{360}=${f.frac(th, 360)}$.`, area ? R`The whole area is $\pi(${R0})^2=${R0 * R0}\pi$.` : R`The whole circumference is $2\pi(${R0})=${2 * R0}\pi$.`, R`$${f.frac(th, 360)}\cdot${area ? R0 * R0 : 2 * R0}\pi=${piT(n, d)}$.`],
          };
        },
        (r) => {
          const V = r.int(65, 115), x = r.int(8, 20), a = r.int(2, 4), c = r.int(2, 4), b = V - a * x, d = 180 - V - c * x, A = f.poly([a, b]), C = f.poly([c, d]), b1 = r.int(60, 120);
          /* arc BAD = 2*angle C, arc BCD = 2V: place B, D so arc BCD (through C) is 2V */
          const D0 = 100, B0 = D0 - 2 * V, q = { O: [0, 0], D: on(D0), B: on(B0), C: on(D0 - V * (0.8 + b1 / 600)), A: on(D0 + (360 - 2 * V) * 0.45) };
          return {
            lv: 2, q: R`$ABCD$ is inscribed in a circle, with $\angle A=(${A})^\circ$ and $\angle C=(${C})^\circ$. Find $\angle A$ in degrees.`, a: V, v: ang(q.D, q.A, q.B), fig: shape({ pts: q, hide: ["O"], circles: [["O", 5]], polys: ["ABCD"], h: 220 }),
            hint: R`Opposite angles of an inscribed quadrilateral are supplementary.`, why: [R`$\angle A$ and $\angle C$ cut off arcs that make up the whole circle, so $\angle A+\angle C=180^\circ$.`, R`$(${A})+(${C})=180$ gives $${a + c}x=${180 - b - d}$, so $x=${x}$.`, R`$\angle A=${a}(${x})${b ? f.sg(b) : ""}=${V}^\circ$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick(TRIP), p = { O: [0, 0], A: [-b, a], B: [b, a], M: [0, a] };
          return {
            lv: 2, q: R`A chord of a circle of radius $${c}$ lies $${a}$ from the center. How long is the chord?`, a: 2 * b, v: dist(p.A, p.B), fig: shape({ pts: p, circles: [["O", c]], segs: [["A", "B", { c: 3 }], ["O", "M", { dash: true }], ["O", "B"]], right: ["OMB"], h: 220 }),
            hint: R`Draw the perpendicular from the center to the chord, and a radius to one end.`, why: [R`The perpendicular from $O$ bisects the chord and forms a right triangle with hypotenuse $${c}$.`, R`Half-chord $=\sqrt{${c}^2-${a}^2}=\sqrt{${b * b}}=${b}$.`, R`The chord is $2\cdot${b}=${2 * b}$.`],
          };
        },
        (r) => {
          const [pa, t] = r.pick([[4, 6], [4, 8], [2, 6], [3, 6], [9, 12], [8, 12], [4, 10], [5, 10], [6, 12], [9, 15]]), pb = (t * t) / pa, back = r.bool();
          const h = r.int(3, 6) / 10, half = (pb - pa) / 2, dd = half * h, rr = Math.hypot(half, dd), O = [(pa + pb) / 2, -dd], L = Math.hypot(...O), base = Math.atan2(O[1], O[0]), al = Math.asin(rr / L), T = [t * Math.cos(base - al), t * Math.sin(base - al)];
          const p = { P: [0, 0], A: [pa, 0], B: [pb, 0], T, O };
          return {
            lv: 3, q: back ? R`$PT$ is tangent at $T$ and $PB$ is a secant. $PT=${t}$ and $PA=${pa}$. Find $AB$.` : R`$PT$ is tangent at $T$ and $PB$ is a secant. $PA=${pa}$ and $AB=${pb - pa}$. Find $PT$.`, a: back ? pb - pa : t, v: Math.abs(dist(O, T) - rr) < 1e-9 ? (back ? dist(p.A, p.B) : dist(p.P, T)) : false,
            fig: shape({ pts: p, hide: ["O"], circles: [["O", rr]], segs: [["P", "B"], ["P", "T", { c: 3 }]], w: 330 }), hint: R`$PT^2=PA\cdot PB$, where $PB$ is the whole secant.`,
            why: back ? [R`$PT^2=PA\cdot PB$: $${t * t}=${pa}\cdot PB$, so $PB=${pb}$.`, R`$AB=PB-PA=${pb}-${pa}=${pb - pa}$.`] : [R`The whole secant is $PB=${pa}+${pb - pa}=${pb}$.`, R`$PT^2=PA\cdot PB=${pa}\cdot${pb}=${t * t}$, so $PT=${t}$.`],
          };
        },
        (r) => {
          const m = r.int(30, 60), n = m + 2 * r.int(5, 25), g1 = r.int(70, 110), A = 250, C = A + m, B = C + g1, D = B + n, p = { O: [0, 0], A: on(A), C: on(C), B: on(B), D: on(D) };
          const den = (p.A[0] - p.B[0]) * (p.C[1] - p.D[1]) - (p.A[1] - p.B[1]) * (p.C[0] - p.D[0]), k1 = p.A[0] * p.B[1] - p.A[1] * p.B[0], k2 = p.C[0] * p.D[1] - p.C[1] * p.D[0];
          const X = [(k1 * (p.C[0] - p.D[0]) - (p.A[0] - p.B[0]) * k2) / den, (k1 * (p.C[1] - p.D[1]) - (p.A[1] - p.B[1]) * k2) / den];
          return {
            lv: 3, q: R`Chords $AB$ and $CD$ cross at $P$ inside the circle. Arc $AC=${m}^\circ$ and arc $BD=${n}^\circ$. Find $\angle APC$ in degrees.`, a: (m + n) / 2, v: ang(p.A, X, p.C), fig: shape({ pts: { ...p, P: X }, hide: ["O"], circles: [["O", 5]], segs: [["A", "B"], ["C", "D", { c: 3 }]], angles: { APC: "?" }, h: 230 }),
            hint: R`The vertex is inside the circle but not at the center: average the two arcs.`, why: [R`An angle formed by two crossing chords is half the sum of the arc it cuts off and the opposite arc.`, R`$\angle APC=\frac{${m}+${n}}2=${(m + n) / 2}^\circ$.`],
          };
        },
        {
          lv: 3, q: R`$AB$ is a diameter of a circle with center $O$, and $C$ is on the circle. Order the proof that $\angle ACB=90^\circ$.`, fig: shape({ pts: { O: [0, 0], A: on(180), B: on(0), C: on(62) }, circles: [["O", 5]], segs: [["A", "B"], ["A", "C", { c: 3 }], ["B", "C", { c: 3 }], ["O", "C", { dash: true }]], h: 220 }),
          order: [R`Draw radius $OC$, so that $OA=OB=OC$.`, R`Those equal radii make $\triangle OAC$ and $\triangle OBC$ isosceles, so $\angle OCA=\angle A$ and $\angle OCB=\angle B$.`, R`Adding these two equations, $\angle ACB=\angle A+\angle B$.`, R`The angles of $\triangle ABC$ total $180^\circ$, so replacing $\angle A+\angle B$ by $\angle ACB$ gives $2\angle ACB=180^\circ$.`, R`Dividing by $2$, $\angle ACB=90^\circ$.`],
          hint: R`Equal radii create isosceles triangles.`, why: [R`The extra radius comes first, because the isosceles triangles depend on it.`, R`The base-angle equations add up to $\angle ACB=\angle A+\angle B$, and the angle sum then forces $90^\circ$.`],
        },
      ],
    },

    solids: {
      guide: {
        ideas: [
          R`Areas: triangle $\frac12bh$, parallelogram $bh$, trapezoid $\frac12(b_1+b_2)h$, circle $\pi r^2$. The height is always perpendicular to the base.`,
          R`Prism or cylinder: $V=Bh$, where $B$ is the base area. Pyramid or cone: $V=\frac13Bh$.`,
          R`Sphere: $V=\frac43\pi r^3$, surface area $4\pi r^2$.`,
          R`Surface area of a cylinder: $2\pi r^2+2\pi rh$. Of a cone with slant height $l$: $\pi r^2+\pi rl$.`,
          R`Similar solids with length ratio $k$ have area ratio $k^2$ and volume ratio $k^3$.`,
        ],
        approach: [
          R`Identify the solid and write its formula before putting in numbers.`,
          R`Check what you were given: radius or diameter? height or slant height? Use $r^2+h^2=l^2$ to convert.`,
          R`For compound shapes, add or subtract simple pieces. For surface area, count only the faces you can touch.`,
          R`Working backwards from a volume, substitute and solve for the missing length.`,
        ],
        ex: {
          q: R`A cone has radius $6$ and slant height $10$. Find its volume.`,
          s: [R`The volume needs the vertical height: $h=\sqrt{10^2-6^2}=8$.`, R`$V=\frac13\pi r^2h=\frac13\pi(36)(8)=96\pi$.`],
          a: R`$96\pi$`,
          fig: cone("6", "h", "10"),
        },
        traps: [
          R`Volume uses the perpendicular height. Surface area of a cone or pyramid uses the slant height.`,
          R`Halve a diameter before squaring.`,
          R`Pyramids and cones have the factor $\frac13$. Prisms and cylinders don't.`,
        ],
      },
      qs: [
        (r) => {
          const k = r.int(0, 2), h = 2 * r.int(2, 7), b = r.int(h > 8 ? 8 : 5, 15), c = r.int(3, b - 1), s = r.int(1, 3);
          const pts = k === 0 ? { A: [0, 0], B: [b, 0], C: [b * 0.3, h], H: [b * 0.3, 0] } : k === 1 ? { A: [0, 0], B: [b, 0], C: [b + s, h], D: [s, h], H: [s, 0] } : { A: [0, 0], B: [b, 0], C: [(b - c) * 0.6 + c, h], D: [(b - c) * 0.6, h], H: [(b - c) * 0.6, 0] };
          const poly = k ? ["A", "B", "C", "D"] : ["A", "B", "C"], top = k ? "D" : "C", A = k === 0 ? (b * h) / 2 : k === 1 ? b * h : ((b + c) * h) / 2;
          return {
            q: R`Find the area of this ${["triangle", "parallelogram", "trapezoid"][k]}. Its height is $${h}$.`, a: f.num(A), v: shoe(poly.map((v) => pts[v])), fig: shape({ pts, polys: [poly], segs: [[top, "H", { dash: true, label: h }]], right: [[top, "H", "B"]], sides: k === 2 ? { AB: b, CD: c } : { AB: b }, hide: true }),
            hint: [R`Area $=\frac12\times$ base $\times$ height.`, R`Area $=$ base $\times$ height, with the height perpendicular to the base.`, R`Area $=\frac12(b_1+b_2)h$.`][k],
            why: [[R`Area $=\frac12bh$ with base $${b}$ and height $${h}$.`, R`Area $=bh$. The height is the dashed perpendicular, not the slanted side.`, R`Average the parallel sides, then multiply by the height: $\frac{${b}+${c}}2\cdot${h}$.`][k], [R`$\frac12\cdot${b}\cdot${h}=${A}$.`, R`$${b}\cdot${h}=${A}$.`, R`$\frac{${b + c}}2\cdot${h}=${A}$.`][k]],
          };
        },
        (r) => {
          const R0 = r.int(3, 14), k = r.bool(), r2 = r.int(1, R0 - 1);
          return k ? {
            q: R`A circle has circumference $${2 * R0}\pi$. Find its area exactly.`, a: R0 * R0 + "*pi", v: num.int((x) => 2 * Math.PI * x, 0, (2 * R0 * Math.PI) / (2 * Math.PI)), hint: R`Find the radius from $C=2\pi r$.`, fig: shape({ pts: { O: [0, 0], A: [5, 0] }, circles: [["O", 5]], segs: [["O", "A"]], sides: { OA: "r" }, h: 170, hide: true }),
            why: [R`$2\pi r=${2 * R0}\pi$, so $r=${R0}$.`, R`Area $=\pi r^2=${R0 * R0}\pi$.`],
          } : {
            q: R`Two circles share a center and have radii $${r2}$ and $${R0}$. Find the exact area of the ring between them.`, a: piA(R0 * R0 - r2 * r2), v: num.int((x) => 2 * Math.PI * x, r2, R0), hint: R`Subtract the inner circle from the outer one.`, fig: shape({ pts: { O: [0, 0], A: [R0, 0], B: [-r2 * 0.7071, r2 * 0.7071] }, circles: [["O", R0, { fill: true }], ["O", r2, { c: 2 }]], segs: [["O", "A", { c: 1, label: "" }], ["O", "B"]], h: 200, hide: ["A", "B"] }),
            why: [R`Outer area $\pi(${R0})^2=${R0 * R0}\pi$, inner area $\pi(${r2})^2=${r2 * r2}\pi$.`, R`Ring: $${R0 * R0}\pi-${r2 * r2}\pi=${piT(R0 * R0 - r2 * r2)}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), h = r.int(3, 14), co = r.bool(), dia = r.bool(), n = a * a * h;
          return {
            q: R`Find the exact volume of a ${co ? "cone" : "cylinder"} with ${dia ? R`diameter $${2 * a}$` : R`radius $${a}$`} and height $${h}$.`, a: piA(n, co ? 3 : 1), v: num.int((y) => Math.PI * (co ? (a * y) / h : a) ** 2, 0, h), fig: co ? cone(dia ? "r" : a, h) : cyl(dia ? "r" : a, h),
            hint: co ? R`$V=\frac13\pi r^2h$.` : R`$V=\pi r^2h$.`, why: [R`${dia ? R`The radius is $${2 * a}\div2=${a}$. ` : ""}The base area is $\pi(${a})^2=${a * a}\pi$.`, co ? R`A cone has a third of the volume of its cylinder: $\frac13\cdot${a * a}\pi\cdot${h}=${piT(n, 3)}$.` : R`$V=${a * a}\pi\cdot${h}=${n}\pi$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick(TRIP.slice(0, 8)), [R0, h] = r.bool() ? [a, b] : [b, a], vol = r.bool(), n = R0 * R0 * h, s = R0 * (R0 + c);
          return {
            lv: 2, q: vol ? R`A cone has radius $${R0}$ and slant height $${c}$. Find its exact volume.` : R`A cone has radius $${R0}$ and height $${h}$. Find its exact total surface area, base included.`, a: vol ? piA(n, 3) : s + "*pi", fig: vol ? cone(R0, "", c) : cone(R0, h, ""),
            v: vol ? num.int((y) => Math.PI * ((R0 * y) / Math.sqrt(c * c - R0 * R0)) ** 2, 0, Math.sqrt(c * c - R0 * R0)) : num.int((y) => ((2 * Math.PI * R0 * y) / h) * Math.hypot(1, R0 / h), 0, h) + Math.PI * R0 * R0,
            hint: R`Radius, height and slant height form a right triangle: $r^2+h^2=l^2$.`, why: vol ? [R`Volume needs the vertical height: $h=\sqrt{${c}^2-${R0}^2}=${h}$.`, R`$V=\frac13\pi(${R0})^2(${h})=${piT(n, 3)}$.`] : [R`The curved surface needs the slant height: $l=\sqrt{${R0}^2+${h}^2}=${c}$.`, R`Curved part: $\pi rl=${R0 * c}\pi$. Base: $\pi r^2=${R0 * R0}\pi$.`, R`Total $${R0 * c}\pi+${R0 * R0}\pi=${s}\pi$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), k = r.int(0, 2), n = 4 * a ** 3;
          const D = [[R`Find the exact volume of a sphere of radius $${a}$.`, piA(n, 3), num.int((y) => Math.PI * (a * a - y * y), -a, a), [R`$V=\frac43\pi r^3$ with $r=${a}$, and $${a}^3=${a ** 3}$.`, R`$\frac43\cdot${a ** 3}\pi=${piT(n, 3)}$.`]], [R`Find the exact surface area of a sphere of diameter $${2 * a}$.`, 4 * a * a + "*pi", num.int((t) => 2 * Math.PI * a * Math.cos(t) * a, -Math.PI / 2, Math.PI / 2), [R`The radius is $${a}$.`, R`$4\pi r^2=4\pi(${a * a})=${4 * a * a}\pi$.`]], [R`A sphere has surface area $${4 * a * a}\pi$. Find its exact volume.`, piA(n, 3), num.int((y) => Math.PI * (a * a - y * y), -a, a), [R`$4\pi r^2=${4 * a * a}\pi$, so $r^2=${a * a}$ and $r=${a}$.`, R`$V=\frac43\pi(${a})^3=${piT(n, 3)}$.`]]][k];
          return { lv: k === 2 ? 2 : 1, q: D[0], a: D[1], v: D[2], why: D[3], fig: ball("r"), hint: [R`$V=\frac43\pi r^3$.`, R`Surface area is $4\pi r^2$. First get the radius.`, R`Use the surface area to find $r$ first.`][k] };
        },
        (r) => {
          const R0 = r.int(2, 8), L = r.int(2 * R0 + 1, 20), per = r.bool(), x = 40, w = 130, rr = 48, y = 92;
          return {
            lv: 2, q: R`The shape is a rectangle $${L}$ long and $${2 * R0}$ high with a semicircle attached at one end. Find its exact ${per ? "perimeter (outer edge)" : "area"}.`, a: per ? `${2 * L + 2 * R0}+${R0}*pi` : `${2 * R0 * L}+${f.fr(R0 * R0, 2)}*pi`,
            v: per ? 2 * L + 2 * R0 + num.int(() => R0, 0, Math.PI) : num.int((t) => 2 * R0, 0, L) + num.int((t) => (R0 * R0) / 2, 0, Math.PI), fig: fig.draw(260, 180, [P.path(`M${x} ${y - rr}H${x + w}A${rr} ${rr} 0 0 1 ${x + w} ${y + rr}H${x}Z`, { c: 1, fill: true }), P.line(x + w, y - rr, x + w, y + rr, { c: 2, dash: true }), P.text(x + w / 2, y + rr + 13, L, {}), P.text(x - 14, y, 2 * R0, {})], "Rectangle with a semicircle on one end"),
            hint: per ? R`The dashed side is inside the shape, so it isn't part of the perimeter.` : R`Add a rectangle and half a circle.`,
            why: per ? [R`The outer edge is two long sides, one short side and half a circumference of radius $${R0}$.`, R`$2(${L})+${2 * R0}+\pi(${R0})=${2 * L + 2 * R0}+${R0}\pi$.`] : [R`Rectangle: $${L}\cdot${2 * R0}=${2 * R0 * L}$.`, R`The semicircle has radius $${R0}$: $\frac12\pi(${R0})^2=${piT(R0 * R0, 2)}$.`, R`Total: $${2 * R0 * L}+${piT(R0 * R0, 2)}$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.pick(TRIP.slice(0, 8)), s = 2 * a, vol = r.bool(), V = (s * s * b) / 3, good = (s * s * b) % 3 === 0;
          return {
            lv: 2, q: vol ? R`A square pyramid has base side $${s}$ and slant height $${c}$. Find its volume.` : R`A square pyramid has base side $${s}$ and vertical height $${b}$. Find its total surface area, base included.`, a: vol ? f.fr(s * s * b, 3) : s * s + 2 * s * c, fig: vol ? pyr(s, "", c) : pyr(s, b, ""),
            v: vol ? num.int((y) => (s * (1 - y / Math.sqrt(c * c - a * a))) ** 2, 0, Math.sqrt(c * c - a * a)) : s * s + 4 * 0.5 * s * Math.hypot(b, s / 2), hint: R`Half the base side, the height and the slant height form a right triangle.`,
            why: vol ? [R`Half the base is $${a}$, so $h=\sqrt{${c}^2-${a}^2}=${b}$.`, R`$V=\frac13Bh=\frac13\cdot${s * s}\cdot${b}=${good ? V : f.frac(s * s * b, 3)}$.`] : [R`Slant height: $l=\sqrt{${b}^2+${a}^2}=${c}$.`, R`Each triangular face has area $\frac12\cdot${s}\cdot${c}=${a * c}$. Four of them make $${4 * a * c}$.`, R`Add the base $${s * s}$: total $${s * s + 4 * a * c}$.`],
          };
        },
        (r) => {
          const [m, n] = r.pick([[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5]]), k = r.int(2, 6), q = r.int(1, 4), V1 = m ** 3 * q * 2, V2 = n ** 3 * q * 2;
          return {
            lv: 3, q: R`Two similar solids have surface areas $${m * m * k}$ and $${n * n * k}$. The smaller has volume $${V1}$. Find the volume of the larger.`, a: V2, v: V1 * Math.pow((n * n * k) / (m * m * k), 1.5), hint: R`Go from the area ratio to the length ratio, then to the volume ratio.`,
            fig: fig.draw(260, 130, [P.poly([[20, 110], [20 + 30, 110], [50, 80], [20, 80]], { c: 1, fill: true }), P.poly([[20, 80], [32, 70], [62, 70], [50, 80]], { c: 1 }), P.poly([[50, 110], [62, 100], [62, 70], [50, 80]], { c: 1 }), P.poly([[120, 110], [190, 110], [190, 45], [120, 45]], { c: 2, fill: true }), P.poly([[120, 45], [148, 22], [218, 22], [190, 45]], { c: 2 }), P.poly([[190, 110], [218, 87], [218, 22], [190, 45]], { c: 2 })], "Two similar boxes"),
            why: [R`Area ratio: $\frac{${n * n * k}}{${m * m * k}}=${f.frac(n * n, m * m)}$, so the length ratio is $${f.frac(n, m)}$.`, R`Volume ratio: $\left(${f.frac(n, m)}\right)^3=${f.frac(n ** 3, m ** 3)}$.`, R`$${V1}\cdot${f.frac(n ** 3, m ** 3)}=${V2}$.`],
          };
        },
        (r) => {
          const k = r.pick([2, 3, 4]), rad0 = r.int(2, 5), n = r.pick([1, 2, 3]), cr = rad0 * k;
          return {
            lv: 3, q: R`A cylinder of radius $${cr}$ cm holds water. ${n === 1 ? "A solid metal ball" : n + " solid metal balls, each"} of radius $${rad0}$ cm ${n === 1 ? "is" : "are"} dropped in and fully covered, with no spill. By how many cm does the water rise?`, a: f.fr(4 * rad0 * n, 3 * k * k), v: (n * num.int((y) => rad0 * rad0 - y * y, -rad0, rad0)) / (cr * cr), hint: R`The balls push up a cylinder of water with the same volume as the balls.`, fig: cyl(cr, "water"),
            why: [R`Volume pushed aside: $${n === 1 ? "" : n + R`\cdot`}\frac43\pi(${rad0})^3=${piT(4 * rad0 ** 3 * n, 3)}$.`, R`The raised water is a cylinder: $\pi(${cr})^2h=${cr * cr}\pi h$.`, R`Set them equal: $h=${f.frac(4 * rad0 ** 3 * n, 3)}\div${cr * cr}=${f.frac(4 * rad0 * n, 3 * k * k)}$ cm.`],
          };
        },
      ],
    },

    coord: {
      guide: {
        ideas: [
          R`Distance: $\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$. Midpoint: $\left(\frac{x_1+x_2}2,\frac{y_1+y_2}2\right)$.`,
          R`Parallel lines have equal slopes. Perpendicular slopes multiply to $-1$, so the perpendicular slope is the negative reciprocal.`,
          R`Circle with center $(h,k)$ and radius $r$: $(x-h)^2+(y-k)^2=r^2$.`,
          R`Reflection in the $x$-axis sends $(x,y)$ to $(x,-y)$, in the $y$-axis to $(-x,y)$, in $y=x$ to $(y,x)$. Rotation by $90^\circ$ counterclockwise about the origin sends it to $(-y,x)$.`,
        ],
        approach: [
          R`Plot the points first. A sketch tells you what to expect.`,
          R`To name a figure, compute the side slopes (parallel, perpendicular) and lengths (equal).`,
          R`For a circle in expanded form, complete the square in $x$ and in $y$.`,
          R`For a perpendicular bisector, find the midpoint and the negative reciprocal slope, then use point-slope form.`,
        ],
        ex: [
          {
            q: R`Find the center and radius of $x^2+y^2-6x+4y-12=0$.`,
            s: [R`Group: $(x^2-6x)+(y^2+4y)=12$.`, R`Complete the squares, adding $9$ and $4$ to both sides: $(x-3)^2+(y+2)^2=25$.`],
            a: R`Center $(3,-2)$, radius $5$`,
          },
          {
            q: R`Find the perpendicular bisector of the segment from $(1,2)$ to $(5,10)$.`,
            s: [R`Midpoint $(3,6)$. Slope of the segment: $\frac{8}{4}=2$.`, R`The perpendicular slope is $-\frac12$: $y-6=-\frac12(x-3)$.`],
            a: R`$y=-\frac12x+\frac{15}2$`,
          },
        ],
        traps: [
          R`$(x+2)^2$ means the center has $x$-coordinate $-2$, not $2$.`,
          R`The number on the right of a circle equation is $r^2$, not $r$.`,
          R`The midpoint averages the coordinates. Subtracting them gives slope and distance instead.`,
        ],
        fig: fig.plot({ x: [-3, 9], y: [-8, 4], equal: true, w: 260, par: [{ x: (t) => 3 + 5 * Math.cos(t), y: (t) => -2 + 5 * Math.sin(t), t: [0, 6.2832] }], pts: [[3, -2, "(3, −2)"]], segs: [[3, -2, 6, 2, { label: "5" }]] }),
        figcap: R`$(x-3)^2+(y+2)^2=25$`,
      },
      qs: [
        (r) => {
          const x1 = r.int(-6, 2), y1 = r.int(-5, 3), dx = r.int(1, 8), dy = r.nz(-6, 6), N = dx * dx + dy * dy, rt = f.root(N), x2 = x1 + dx, y2 = y1 + dy;
          return {
            q: R`Find the exact distance between $A(${x1},${y1})$ and $B(${x2},${y2})$.`, a: f.rootA(N), exact: true, v: dx / Math.cos(Math.atan2(Math.abs(dy), dx)),
            fig: fig.plot({ x: [-8, 12], y: [-12, 10], pts: [[x1, y1, "A"], [x2, y2, "B"]], segs: [[x1, y1, x2, y2]] }), hint: R`Find the horizontal and vertical changes, then use Pythagoras.`,
            why: [R`Changes: $${x2}-${f.par(x1)}=${dx}$ and $${y2}-${f.par(y1)}=${dy}$.`, R`$\sqrt{${dx}^2+${f.par(dy)}^2}=\sqrt{${N}}${rt === R`\sqrt{${N}}` ? "" : "=" + rt}$.`],
          };
        },
        (r) => {
          const x1 = r.int(-7, 7), y1 = r.int(-7, 7), mx = r.int(-5, 5), my = r.int(-5, 5), back = r.bool(); let x2 = 2 * mx - x1, y2 = 2 * my - y1;
          if (x2 === x1 && y2 === y1) x2 += 2;
          const M = [(x1 + x2) / 2, (y1 + y2) / 2];
          return {
            q: back ? R`$M(${M[0]},${M[1]})$ is the midpoint of $AB$, and $A$ is $(${x1},${y1})$. Find $B$.` : R`Find the midpoint of $A(${x1},${y1})$ and $B(${x2},${y2})$.`, a: back ? [x2, y2] : M, labels: ["x", "y"], v: back ? [M[0] + (M[0] - x1), M[1] + (M[1] - y1)] : [x1 + (x2 - x1) * 0.5, y1 + (y2 - y1) * 0.5], hint: back ? R`Go from $A$ to $M$, then take the same step again.` : R`Average the $x$-coordinates and average the $y$-coordinates.`,
            why: back ? [R`From $A$ to $M$: $x$ changes by $${M[0] - x1}$ and $y$ by $${M[1] - y1}$.`, R`Take the same step from $M$: $(${M[0]}${f.sg(M[0] - x1)},\ ${M[1]}${f.sg(M[1] - y1)})=(${x2},${y2})$.`] : [R`$x$: $\frac{${x1}+${f.par(x2)}}2=${M[0]}$.`, R`$y$: $\frac{${y1}+${f.par(y2)}}2=${M[1]}$.`],
          };
        },
        (r) => {
          const p = r.nz(-4, 4), q = r.int(1, 4), g = f.gcd(p, q), n = p / g, d = q / g, b = r.int(-5, 5), per = r.bool(0.7), x0 = r.nz(-2, 2) * (per ? n : d), y0 = r.int(-6, 6), mn = per ? -d * Math.sign(n) : n, md = per ? Math.abs(n) : d, c = y0 - (mn * x0) / md;
          const tx = (a1, b1) => (b1 === 1 ? f.co(a1) : f.frac(a1, b1)) + "x";
          return {
            lv: 2, q: R`Find the equation of the line through $(${x0},${y0})$ ${per ? "perpendicular" : "parallel"} to $y=${tx(n, d)}${b ? f.sg(b) : ""}$. Enter the right-hand side of $y=\ldots$`, a: `${f.fr(mn, md)}*x${c ? f.sg(c) : ""}`, v: (x) => y0 + (per ? -1 / (n / d) : n / d) * (x - x0),
            fig: fig.plot({ x: [-10, 10], y: [-10, 10], fns: [{ f: (x) => (n / d) * x + b }], pts: [[x0, y0, `(${x0}, ${y0})`]] }), hint: per ? R`The perpendicular slope is the negative reciprocal of $${f.frac(n, d)}$.` : R`Parallel lines have the same slope.`,
            why: [R`The given slope is $${f.frac(n, d)}$, so the new slope is $${f.frac(mn, md)}$.`, R`Through $(${x0},${y0})$: $y=${f.frac(mn, md) === "1" ? "" : f.frac(mn, md) === "-1" ? "-" : f.frac(mn, md)}(x${f.sg(-x0)})${y0 ? f.sg(y0) : ""}$.`, R`The intercept is $${y0}-${f.par(mn).startsWith("(") ? R`\left(${f.frac(mn, md)}\right)` : f.frac(mn, md)}${f.par(x0).startsWith("(") ? f.par(x0) : "(" + x0 + ")"}=${c}$, so $y=${tx(mn, md)}${c ? f.sg(c) : ""}$.`],
          };
        },
        (r) => {
          const h = r.nz(-6, 6), k = r.nz(-6, 6), R0 = r.int(2, 8), e = h * h + k * k - R0 * R0;
          return {
            lv: 2, q: R`Find the center $(h,k)$ and radius $r$ of $x^2+y^2${f.sg(-2 * h)}x${f.sg(-2 * k)}y${e ? f.sg(e) : ""}=0$.`, a: [h, k, R0], labels: ["h", "k", "r"], v: [num.sum((i) => h + R0 * Math.cos((i * Math.PI) / 2), 0, 3) / 4, k, (() => { const F = (x, y) => x * x + y * y - 2 * h * x - 2 * k * y + e; return Math.sqrt(-F(h, k)); })()],
            hint: R`Move the constant across and complete the square in $x$ and in $y$.`, whyfig: fig.plot({ x: [h - R0 - 2, h + R0 + 2], y: [k - R0 - 2, k + R0 + 2], equal: true, w: 240, par: [{ x: (t) => h + R0 * Math.cos(t), y: (t) => k + R0 * Math.sin(t), t: [0, 6.2832] }], pts: [[h, k, `(${h}, ${k})`]] }),
            why: [R`$(x^2${f.sg(-2 * h)}x)+(y^2${f.sg(-2 * k)}y)=${-e}$.`, R`Add $${h * h}$ and $${k * k}$ to both sides: $(x${f.sg(-h)})^2+(y${f.sg(-k)})^2=${R0 * R0}$.`, R`Center $(${h},${k})$, and $r=\sqrt{${R0 * R0}}=${R0}$.`],
          };
        },
        (r) => {
          let a, b, c, A;
          do { a = [r.int(-5, 0), r.int(-5, 0)]; b = [r.int(1, 6), r.int(-5, 3)]; c = [r.int(-4, 4), r.int(2, 6)]; A = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2; } while (A < 4);
          const u = [b[0] - a[0], b[1] - a[1]], w = [c[0] - a[0], c[1] - a[1]];
          return {
            lv: 2, q: R`Find the area of the triangle with vertices $A(${a})$, $B(${b})$, $C(${c})$.`, a: f.num(A), v: shoe([a, b, c]), fig: fig.plot({ x: [-7, 8], y: [-7, 8], polys: [{ pts: [a, b, c] }], pts: [[...a, "A", { dx: -10, dy: 12 }], [...b, "B"], [...c, "C"]] }),
            hint: R`Surround it with a rectangle and subtract, or use $\frac12|u_1w_2-u_2w_1|$ with $u=\overrightarrow{AB}$, $w=\overrightarrow{AC}$.`,
            why: [R`From $A$: $\overrightarrow{AB}=(${u})$ and $\overrightarrow{AC}=(${w})$.`, R`$\frac12\left|${f.par(u[0])}${f.par(w[1]).startsWith("(") ? f.par(w[1]) : "(" + w[1] + ")"}-${f.par(u[1])}${"(" + w[0] + ")"}\right|=\frac12\left|${u[0] * w[1] - u[1] * w[0]}\right|=${f.num(A)}$.`],
          };
        },
        (r) => {
          const p = r.int(1, 3), q = r.int(1, 4), k = r.int(0, 3), x0 = r.int(-4, 0), y0 = r.int(-4, 0);
          const u = [p + (p === q ? 1 : 0), q], U = [u[0] * 2, u[1] * 2];
          const w = k === 0 ? [-u[1], u[0]] : k === 1 ? [-u[1], u[0]] : k === 2 ? [-u[0] * 2, u[1] * 2] : [-1, u[1] + 3];
          const s = k === 0 ? u : U, pts = [[x0, y0], [x0 + s[0], y0 + s[1]], [x0 + s[0] + w[0], y0 + s[1] + w[1]], [x0 + w[0], y0 + w[1]]];
          const same = s[0] ** 2 + s[1] ** 2 === w[0] ** 2 + w[1] ** 2, perp = s[0] * w[0] + s[1] * w[1] === 0, nm = ["Parallelogram", "Rectangle", "Rhombus", "Square"], ans = (perp ? 1 : 0) + (same ? 2 : 0), sl = (v) => f.frac(v[1], v[0]);
          const X = pts.map((z) => z[0]), Y = pts.map((z) => z[1]), mid = [(Math.max(...X) + Math.min(...X)) / 2, (Math.max(...Y) + Math.min(...Y)) / 2], hf = Math.max(Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)) / 2 + 2;
          return {
            lv: 3, q: R`What is the most specific name for the quadrilateral $A(${pts[0]})$, $B(${pts[1]})$, $C(${pts[2]})$, $D(${pts[3]})$?`, mc: nm, keep: true, ans, hint: R`Compare the slopes and the lengths of $AB$ and $BC$.`,
            fig: fig.plot({ x: [mid[0] - hf, mid[0] + hf], y: [mid[1] - hf, mid[1] + hf], equal: true, w: 240, polys: [{ pts }], pts: pts.map((z, i) => [...z, "ABCD"[i], { dx: z[0] < mid[0] ? -10 : 10, dy: z[1] < mid[1] ? 11 : -11 }]) }),
            why: [R`Slopes: $AB$ and $CD$ have slope $${sl(s)}$, while $BC$ and $DA$ have slope $${sl(w)}$. Opposite sides are parallel, so it is a parallelogram.`, perp ? R`The slopes multiply to $-1$, so the corners are right angles.` : R`The slopes don't multiply to $-1$, so there are no right angles.`, R`$AB^2=${s[0] ** 2 + s[1] ** 2}$ and $BC^2=${w[0] ** 2 + w[1] ** 2}$, so neighboring sides are ${same ? "equal" : "not equal"}. It is a ${nm[ans].toLowerCase()}.`],
          };
        },
        (r) => {
          const m = r.int(1, 4); let n; do { n = r.int(1, 4); } while (n === m || f.gcd(m, n) > 1);
          const t = m + n, x1 = r.int(-6, 2), y1 = r.int(-6, 6), sx = r.nz(-2, 2), sy = r.nz(-2, 2), x2 = x1 + t * sx, y2 = y1 + t * sy, p = [x1 + m * sx, y1 + m * sy];
          return {
            lv: 2, q: R`$A$ is $(${x1},${y1})$ and $B$ is $(${x2},${y2})$. Point $P$ is on segment $AB$ with $AP:PB=${m}:${n}$. Find $P$.`, a: p, labels: ["x", "y"], v: [(n * x1 + m * x2) / t, (n * y1 + m * y2) / t],
            fig: fig.plot({ x: [Math.min(x1, x2) - 3, Math.max(x1, x2) + 3], y: [Math.min(y1, y2) - 3, Math.max(y1, y2) + 3], segs: [[x1, y1, x2, y2, { c: 1 }]], pts: [[x1, y1, "A"], [x2, y2, "B"], [...p, "P", { c: 3 }]], nonum: true }), hint: R`$P$ is $\frac{${m}}{${t}}$ of the way from $A$ to $B$.`,
            why: [R`$AP:PB=${m}:${n}$ means $P$ is $\frac{${m}}{${t}}$ of the way from $A$ to $B$.`, R`The full change is $(${x2 - x1},${y2 - y1})$, and $\frac{${m}}{${t}}$ of it is $(${m * sx},${m * sy})$.`, R`$P=(${x1}${f.sg(m * sx)},\ ${y1}${f.sg(m * sy)})=(${p})$.`],
          };
        },
        (r) => {
          let x = r.nz(-6, 6), y; do { y = r.nz(-6, 6); } while (Math.abs(y) === Math.abs(x));
          const T = r.pick([["is reflected in the $x$-axis", [x, -y], R`(x,y)\to(x,-y)`], ["is reflected in the $y$-axis", [-x, y], R`(x,y)\to(-x,y)`], ["is reflected in the line $y=x$", [y, x], R`(x,y)\to(y,x)`], [R`is rotated $90^\circ$ counterclockwise about the origin`, [-y, x], R`(x,y)\to(-y,x)`], [R`is rotated $90^\circ$ clockwise about the origin`, [y, -x], R`(x,y)\to(y,-x)`], [R`is rotated $180^\circ$ about the origin`, [-x, -y], R`(x,y)\to(-x,-y)`]]), a = r.nz(-4, 4), b = r.nz(-4, 4), q = [T[1][0] + a, T[1][1] + b];
          return {
            lv: 2, q: R`The point $P(${x},${y})$ ${T[0]}, and then translated $${Math.abs(a)}$ ${a > 0 ? "right" : "left"} and $${Math.abs(b)}$ ${b > 0 ? "up" : "down"}. Find the image.`, a: q, labels: ["x", "y"], fig: fig.plot({ x: [-11, 11], y: [-11, 11], pts: [[x, y, "P"]], equal: true, w: 240 }), hint: R`Do the first move on its own. The rule is $${T[2]}$.`,
            why: [R`The first move follows $${T[2]}$, giving $(${T[1]})$.`, R`Then add $(${a},${b})$: $(${q})$.`],
          };
        },
        (r) => {
          const m = r.pick([[1, 2], [2, 1], [1, 1], [1, 3], [3, 1], [-1, 2], [-2, 1], [-1, 1], [-3, 1]]), k = r.int(1, 2), mx = m[0] * r.int(-2, 2), my = r.int(-3, 4), dx = m[1] * k, dy = m[0] * k, A = [mx - dx, my - dy], B = [mx + dx, my + dy], s = Math.sign(m[0]), nn = -m[1] * s, nd = Math.abs(m[0]), c = my - (nn * mx) / nd;
          const t = nd === 1 ? f.co(nn) : f.frac(nn, nd);
          return {
            lv: 3, q: R`Find the perpendicular bisector of the segment from $A(${A})$ to $B(${B})$. Enter the right-hand side of $y=\ldots$`, a: `${f.fr(nn, nd)}*x${c ? f.sg(c) : ""}`, v: (x) => { let lo = -1e3, hi = 1e3; const g = (y) => dist([x, y], A) ** 2 - dist([x, y], B) ** 2, sg = Math.sign(g(hi)); for (let i = 0; i < 80; i++) { const z = (lo + hi) / 2; if (Math.sign(g(z)) === sg) hi = z; else lo = z; } return (lo + hi) / 2; },
            fig: fig.plot({ x: [mx - 8, mx + 8], y: [my - 8, my + 8], equal: true, w: 240, segs: [[...A, ...B, { c: 1 }]], pts: [[...A, "A"], [...B, "B"]] }), hint: R`You need the midpoint of $AB$ and the negative reciprocal of its slope.`,
            why: [R`Midpoint: $(${mx},${my})$. Slope of $AB$: $\frac{${2 * dy}}{${2 * dx}}=${f.frac(m[0], m[1])}$.`, R`Perpendicular slope: $${f.frac(nn, nd)}$.`, R`The line through $(${mx},${my})$ with that slope is $y=${t}x${c ? f.sg(c) : ""}$.`],
          };
        },
      ],
    },
  });
})();
