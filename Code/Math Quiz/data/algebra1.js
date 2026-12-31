/* Algebra I */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* ---------- helpers ---------- */
  const F = (n, d) => R`\frac{${n}}{${d}}`;
  const par = f.par, sg = f.sg, gcd = f.gcd, poly = f.poly, pA = f.polyA;
  const NAMES = ["Ana", "Ben", "Cleo", "Dev", "Ella", "Finn", "Gia", "Hugo", "Ivy", "Jack", "Kira", "Leo"];
  const root = (g, lo, hi) => { let a = g(lo); for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2, b = g(m); if (b === 0) return m; if (b > 0 === a > 0) { lo = m; a = b; } else hi = m; } return (lo + hi) / 2; }; // bisection
  const lin = (g) => { const a = g(0), b = g(1); return -a / (b - a); }; // zero of a linear function
  const undo = (b) => (b > 0 ? R`Subtract $${b}$ from` : R`Add $${-b}$ to`);
  const X2 = (a, b) => f.lc([a, b], ["x", "y"]);
  const grid = (o, L = 6) => fig.plot({ x: [-L, L], y: [-L, L], w: 280, h: 256, step: L > 7 ? [2, 2] : [1, 1], ...o });
  const FLIP = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" }, OP = { "<": "<", ">": ">", "<=": R`\le `, ">=": R`\ge ` };
  const ivOf = (op, n) => (op[0] === "<" ? `(-inf,${n}${op.length > 1 ? "]" : ")"}` : `${op.length > 1 ? "[" : "("}${n},inf)`);
  const test = (op, a, b) => (op === "<" ? a < b - 1e-12 : op === ">" ? a > b + 1e-12 : op === "<=" ? a <= b + 1e-12 : a >= b - 1e-12);
  const inIv = (iv, x) => MQ.parseIv(iv).some(([lo, lc, hi, hc]) => (x > lo + 1e-12 || (lc && Math.abs(x - lo) < 1e-12)) && (x < hi - 1e-12 || (hc && Math.abs(x - hi) < 1e-12)));
  const ivOk = (iv, cond) => { for (let k = -480; k <= 480; k++) if (inIv(iv, k / 12) !== cond(k / 12)) return false; return true; }; // try many values
  const nl = (op, n) => fig.numline(Math.floor(n) - 5, Math.ceil(n) + 5, [op[0] === "<" ? [-Infinity, n, false, op.length > 1] : [n, Infinity, op.length > 1, false]]);
  /* (n + s*k*sqrt(m))/d, reduced, as a typed answer */
  const surd = (n, k, m, d, s) => { const g = gcd(gcd(n, k), d); n /= g; k /= g; d /= g; const t = `${n === 0 ? (s < 0 ? "-" : "") : n + (s < 0 ? "-" : "+")}${k === 1 ? "" : k + "*"}sqrt(${m})`; return d === 1 ? t : `(${t})/${d}`; };
  const facA = (...fs) => fs.map((c) => (c[1] === 0 ? pA(c) : `(${pA(c)})`)).join("");
  const facT = (...fs) => fs.map((c) => (c.length === 2 && c[1] === 0 ? poly(c) : `(${poly(c)})`)).join("");
  /* area model: top terms, side terms, cells */
  const area = (top, side, cell, showCells = true) => { const it = [], W = [130, 76], H = [56, 40]; let y = 26; side.forEach((q, i) => { let x = 48; it.push(P.text(26, y + H[i] / 2, q, {})); top.forEach((p, j) => { it.push(P.rect(x, y, W[j], H[i], { c: 1 + ((i + j) % 2), fill: true, w: 1.5 })); if (showCells) it.push(P.text(x + W[j] / 2, y + H[i] / 2, cell[i][j], {})); if (!i) it.push(P.text(x + W[j] / 2, 13, p, {})); x += W[j]; }); y += H[i]; }); return fig.draw(280, y + 6, it, "Area model for multiplying"); };

  /* a question function may return null for an awkward draw; draw again */
  const add = (T) => { for (const t of Object.values(T)) t.qs = t.qs.map((g) => (r) => { let q; do q = g(r); while (!q); return q; }); MQ.add("algebra1", T); };

  add({
    /* ------------------------------------------------------------------ */
    linear: {
      guide: {
        ideas: [
          R`A **linear equation** has the variable only to the first power, like $5x-3=2x+9$.`,
          R`You may add, subtract, multiply or divide both sides by the same thing (but never multiply or divide by $0$).`,
          R`If the variable disappears and what is left is **false** ($0=5$), there is no solution. If it is **true** ($4=4$), every number is a solution.`,
          R`A **formula** can be solved for any of its letters. Treat the other letters as if they were numbers.`,
        ],
        approach: [
          R`Clear parentheses by distributing. Clear fractions by multiplying **every** term by the common denominator.`,
          R`Join like terms on each side.`,
          R`Move the variable terms to one side and the numbers to the other.`,
          R`Divide by the number in front of the variable, then check in the original equation.`,
          R`Word problems: say what $x$ stands for, write everything else using $x$, then turn the key sentence into an equation.`,
        ],
        ex: [
          { q: R`Solve $4(x-2)=x+13$.`, s: [R`Distribute: $4x-8=x+13$.`, R`Subtract $x$ and add $8$: $3x=21$.`, R`Divide by $3$: $x=7$. Check: $4(5)=20$ and $7+13=20$.`], a: R`$x=7$` },
          { q: R`Solve $\frac x2+\frac x3=10$.`, s: [R`Multiply every term by $6$: $3x+2x=60$.`, R`$5x=60$, so $x=12$.`], a: R`$x=12$` },
        ],
        traps: [
          R`In $5-2(x-3)$ the $-2$ multiplies both terms: $5-2x+6$.`,
          R`When clearing fractions, multiply the whole-number terms too.`,
          R`$x=0$ is a perfectly good solution. It is not the same as "no solution".`,
        ],
        fig: grid({ fns: [{ f: (x) => 2 * x - 3 }, { f: (x) => -x + 3 }], labels: [[2.6, -4, "y = 2x − 3", { c: 1 }], [-3.5, 3.5, "y = −x + 3", { c: 2 }]], pts: [[2, 1, "x = 2", { c: 0, dx: 26, dy: 2 }]] }),
        figcap: R`Solving $2x-3=-x+3$ finds the $x$ where the two sides are equal.`,
      },
      qs: [
        (r) => {
          let a, c, x, b; do { a = r.int(3, 9); c = r.nz(-5, 8); x = r.nz(-8, 9); b = r.nz(-15, 15); } while (a - c < 2 || Math.abs(c) === 1); const d = a * x + b - c * x;
          return {
            q: R`Solve $${poly([a, b])}=${d === 0 ? poly([c, 0]) : poly([c, d])}$.`, a: x, v: lin((t) => a * t + b - c * t - d), hint: R`Get the $x$ terms onto one side.`,
            why: [R`${c > 0 ? `Subtract $${c}x$ from` : `Add $${-c}x$ to`} both sides: $${poly([a - c, b])}=${d}$.`, R`${undo(b)} both sides: $${a - c}x=${d - b}$.`, R`Divide by $${a - c}$: $x=${x}$.`],
          };
        },
        (r) => {
          let a, b, c, x; do { a = r.int(2, 6); b = r.nz(-7, 7); c = r.nz(-6, 6); x = r.nz(-7, 8); } while (a - c === 0 || Math.abs(a - c) === 1 || Math.abs(c) === 1); const e = a * b, d = a * (x + b) - c * x;
          return {
            q: R`Solve $${a}(${poly([1, b])})=${poly([c, d])}$.`, a: x, v: lin((t) => a * (t + b) - c * t - d), hint: R`Distribute the $${a}$ first.`,
            why: [R`Distribute: $${poly([a, e])}=${poly([c, d])}$.`, R`Collect the $x$ terms on the left and the numbers on the right: $${a - c}x=${d - e}$.`, R`Divide by $${a - c}$: $x=${x}$.`],
          };
        },
        (r) => {
          const a = r.pick([0, 1, 2]), p = r.int(2, 6), q = r.int(2, 9), s = p * q + r.nz(-8, 8), k = a, m = p + r.nz(-1, 3), M = m === p ? p + 1 : m;
          const L = `${p}(x+${q})`, rhs = k === 0 ? poly([p, p * q]) : k === 1 ? poly([p, s]) : poly([M, p * q]), O = [R`No solution`, R`Exactly one solution`, R`Every number is a solution`], ans = k === 0 ? 2 : k === 1 ? 0 : 1;
          const G = (t) => p * (t + q) - (k === 0 ? p * t + p * q : k === 1 ? p * t + s : M * t + p * q), g0 = G(0), g1 = G(1);
          return {
            lv: 2, q: R`How many solutions does $${L}=${rhs}$ have?`, mc: O, keep: true, ans, v: (g0 === g1 ? (g0 === 0 ? 2 : 0) : 1) === ans, hint: R`Distribute, then compare the two sides.`,
            why: [R`Distribute: the left side is $${poly([p, p * q])}$.`, k === 0 ? R`That is exactly the right side, so subtracting gives $0=0$, which is always true.` : k === 1 ? R`Subtract $${p}x$ from both sides: $${p * q}=${s}$, which is false.` : R`Subtract $${p * q}$ from both sides: $${p}x=${M === 1 ? "" : M}x$. The numbers in front of $x$ differ, so only $x=0$ works.`, k === 0 ? R`Every number is a solution.` : k === 1 ? R`No value of $x$ works.` : R`There is exactly one solution, $x=0$.`],
          };
        },
        (r) => {
          const [a, b] = r.pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [6, 4], [5, 4], [3, 6], [6, 8]]), L = f.lcm(a, b), k = r.nz(-3, 4), m = r.bool() ? 1 : -1, u = L / a, w = (m * L) / b, S = u + w;
          if (S === 0) return null;
          const c = k * S, e = r.bool();
          return {
            lv: 2, q: R`Solve $\dfrac{x}{${a}}${m > 0 ? "+" : "-"}\dfrac{x}{${b}}=${c}$.`, a: L * k, v: lin((t) => t / a + (m * t) / b - c), hint: R`Multiply every term by $${L}$.`,
            why: [R`$${a}$ and $${b}$ both go into $${L}$. Multiply every term by $${L}$: $${X2(u, 0)}${m > 0 ? "+" : "-"}${f.co(Math.abs(w))}x=${c * L}$.`, R`Join the $x$ terms: $${f.co(S)}x=${c * L}$.`, ...(S === 1 ? [] : [R`Divide by $${S}$: $x=${L * k}$.`])],
          };
        },
        (r) => {
          let a, b, c, d, x; do { a = r.int(2, 15); b = r.int(2, 6); c = r.nz(-8, 8); d = r.nz(-5, 6); x = r.nz(-7, 8); } while (b + d === 0 || Math.abs(b + d) === 1 || Math.abs(d) === 1); const e = a - b * (x + c) - d * x;
          return {
            lv: 2, q: R`Solve $${a}-${b}(${poly([1, c])})=${e === 0 ? poly([d, 0]) : poly([d, e])}$.`, a: x, v: lin((t) => a - b * (t + c) - d * t - e), hint: R`The $-${b}$ multiplies both terms in the parentheses.`,
            why: [R`Distribute $-${b}$: $${a}-${b}x${sg(-b * c)}=${poly([d, e])}$.`, R`Join the numbers: $${poly([-b, a - b * c])}=${poly([d, e])}$.`, R`Collect terms: $${-b - d}x=${e - a + b * c}$, so $x=${x}$.`],
          };
        },
        (r) => {
          const p = r.int(2, 9), q = r.int(2, 9), c = r.int(10, 40), C = [
            [R`P=2L+2W`, "W", "(P-2L)/2", "2L+2((P-2L)/2)", "P", [R`Subtract $2L$ from both sides: $P-2L=2W$.`, R`Divide by $2$: $W=\frac{P-2L}{2}$.`]],
            [R`A=\frac12bh`, "h", "2A/b", "b*(2A/b)/2", "A", [R`Multiply both sides by $2$: $2A=bh$.`, R`Divide by $b$: $h=\frac{2A}{b}$.`]],
            [R`y=mx+b`, "x", "(y-b)/m", "m*((y-b)/m)+b", "y", [R`Subtract $b$ from both sides: $y-b=mx$.`, R`Divide by $m$: $x=\frac{y-b}{m}$.`]],
            [R`F=\frac95C+32`, "C", "5(F-32)/9", "9/5*(5(F-32)/9)+32", "F", [R`Subtract $32$: $F-32=\frac95C$.`, R`Multiply by $\frac59$: $C=\frac59(F-32)$.`]],
            [R`A=P+Prt`, "t", "(A-P)/(P*r)", "P+P*r*((A-P)/(P*r))", "A", [R`Subtract $P$ from both sides: $A-P=Prt$.`, R`Divide by $Pr$: $t=\frac{A-P}{Pr}$.`]],
            [R`${p}x+${q}y=${c}`, "y", `(${c}-${p}x)/${q}`, `${p}x+${q}((${c}-${p}x)/${q})`, String(c), [R`Subtract $${p}x$ from both sides: $${q}y=${c}-${p}x$.`, R`Divide everything by $${q}$: $y=\frac{${c}-${p}x}{${q}}$.`]],
            [R`V=\frac{${p}a+b}{${q}}`, "b", `${q}V-${p}a`, `(${p}a+(${q}V-${p}a))/${q}`, "V", [R`Multiply both sides by $${q}$: $${q}V=${p}a+b$.`, R`Subtract $${p}a$: $b=${q}V-${p}a$.`]],
          ], k = r.pick(C);
          return { lv: 2, q: R`Solve $${k[0]}$ for $${k[1]}$.`, a: k[2], v: MQ.same(k[4], k[3]) || (/^\d+$/.test(k[4]) && [1, 2.5, 7].every((x) => Math.abs(MQ.val(k[3], { x }) - k[4]) < 1e-9)), dom: "pos", hint: R`Treat every letter except $${k[1]}$ as a number. Undo what is done to $${k[1]}$.`, why: k[5] };
        },
        (r) => {
          const n = r.int(8, 40), k = r.int(3, 4), even = r.bool(), st = even ? 2 : 1, s0 = even ? 2 * n : n, S = k * s0 + (st * k * (k - 1)) / 2, big = r.bool(), off = (st * k * (k - 1)) / 2;
          return {
            lv: 3, q: R`${k === 3 ? "Three" : "Four"} consecutive ${even ? "even numbers" : "whole numbers"} add to $${S}$. What is the ${big ? "largest" : "smallest"} one?`, a: big ? s0 + st * (k - 1) : s0, v: (() => { for (let t = even ? 2 : 1; ; t += st) if (num.sum((i) => t + st * i, 0, k - 1) === S) return big ? t + st * (k - 1) : t; })(), hint: R`Call the smallest $n$. How do you write the next one?`,
            why: [R`If the smallest is $n$, the numbers are $${Array.from({ length: k }, (_, i) => (i ? `n+${st * i}` : "n")).join(",\\ ")}$.`, R`They add to $${k}n+${off}=${S}$, so $${k}n=${S - off}$ and $n=${s0}$.`, big ? R`The largest is $${s0}+${st * (k - 1)}=${s0 + st * (k - 1)}$.` : R`The smallest is $${s0}$.`],
          };
        },
        (r) => {
          const t = r.int(0, 2), x = r.int(4, 15);
          if (t === 0) { const a = r.int(2, 6), b = a + r.int(2, 5), q = r.int(2, 9), p = q + (b - a) * x; return { lv: 3, q: R`Gym A charges ${p} dollars to join and ${a} dollars a visit. Gym B charges ${q} dollars to join and ${b} dollars a visit. After how many visits have they cost the same?`, a: x, v: lin((n) => p + a * n - q - b * n), hint: R`Write the cost of each gym after $n$ visits.`, why: [R`After $n$ visits A costs $${p}+${a}n$ and B costs $${q}+${b}n$.`, R`Set them equal: $${p}+${a}n=${q}+${b}n$, so $${p - q}=${b - a}n$.`, R`$n=${p - q}\div ${b - a}=${x}$ visits.`] }; }
          if (t === 1) { const s = r.int(8, 12) * 5, d = r.pick([5, 10, 15, 20]), h = r.int(1, 3), F2 = s + d, T = (s * h) / d; if (!Number.isInteger(T * 2)) return { lv: 3, q: R`A bus leaves town at $40$ miles per hour. $${h}$ ${h === 1 ? "hour" : "hours"} later a car follows at $60$ miles per hour. How many hours does the car take to catch the bus?`, a: 2 * h, v: lin((u) => 60 * u - 40 * (u + h)), hint: R`When the car catches up, both have gone the same distance.`, why: [R`If the car drives $t$ hours, the bus has driven $t+${h}$ hours.`, R`Equal distances: $60t=40(t+${h})$, so $20t=${40 * h}$.`, R`$t=${2 * h}$ hours.`] }; return { lv: 3, q: R`A bus leaves town at $${s}$ miles per hour. $${h}$ ${h === 1 ? "hour" : "hours"} later a car follows on the same road at $${F2}$ miles per hour. How many hours does the car take to catch the bus?`, a: f.num(T), v: lin((u) => F2 * u - s * (u + h)), hint: R`When the car catches up, both have gone the same distance.`, why: [R`If the car drives $t$ hours, the bus has driven $t+${h}$ hours.`, R`Equal distances: $${F2}t=${s}(t+${h})$, so $${d}t=${s * h}$.`, R`$t=${s * h}\div ${d}=${f.num(T)}$ hours.`] }; }
          const p = r.pick(NAMES); let k, n, kid, par1; do { k = r.int(2, 4); n = r.int(2, 8); kid = r.int(4, 14); par1 = k * (kid + n) - n; } while (par1 < kid + 14 || par1 > 60);
          return { lv: 3, q: R`${p} is ${kid} years old and ${p}'s aunt is ${par1}. In how many years will the aunt be ${k} times as old as ${p}?`, a: n, v: lin((u) => par1 + u - k * (kid + u)), hint: R`In $n$ years both people are $n$ years older.`, why: [R`In $n$ years ${p} is $${kid}+n$ and the aunt is $${par1}+n$.`, R`$${par1}+n=${k}(${kid}+n)=${k * kid}+${k}n$.`, R`So $${par1 - k * kid}=${k - 1 === 1 ? "" : k - 1}n$ and $n=${n}$. Check: $${par1 + n}=${k}\times ${kid + n}$.`] };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    inequalities: {
      guide: {
        ideas: [
          R`$x<3$ means every number below $3$. Solutions usually form a whole stretch of the number line.`,
          R`Solve an inequality like an equation, with one extra rule: **multiplying or dividing by a negative flips the sign**.`,
          R`**Interval notation:** $x\ge2$ is $[2,\infty)$ and $-1<x\le4$ is $(-1,4]$. A square bracket includes the end. A round one does not.`,
          R`"And" means both must be true (the overlap). "Or" means at least one is true (everything in either).`,
        ],
        approach: [
          R`Clear parentheses, join like terms, and get the variable alone on one side.`,
          R`Each time you multiply or divide by a negative, flip the sign.`,
          R`For $a<bx+c<d$, do the same thing to all **three** parts.`,
          R`Test one number from your answer in the original. Type answers like x < 3, or as intervals like (-inf, 3).`,
        ],
        ex: [
          { q: R`Solve $7-3x\le19$.`, s: [R`Subtract $7$: $-3x\le12$.`, R`Divide by $-3$ and flip: $x\ge-4$.`, R`Test $x=0$: $7\le19$ is true, and $0\ge-4$.`], a: R`$x\ge-4$, or $[-4,\infty)$` },
          { q: R`Solve $-1<2x+3\le9$.`, s: [R`Subtract $3$ from all three parts: $-4<2x\le6$.`, R`Divide by $2$: $-2<x\le3$.`], a: R`$(-2,3]$` },
        ],
        traps: [
          R`Adding or subtracting never flips the sign. Only multiplying or dividing by a negative does.`,
          R`$3>x$ says the same as $x<3$. Read it starting from the $x$.`,
          R`"At least $5$" is $\ge5$, and "at most $5$" is $\le5$.`,
        ],
        fig: fig.numline(-6, 4, [[-4, Infinity, true, false]]),
        figcap: R`$x\ge-4$. A filled dot includes the end. An open dot leaves it out.`,
      },
      qs: [
        (r) => {
          const a = r.int(2, 8), b = r.nz(-12, 12), x = r.nz(-8, 9), op = r.pick(["<", ">", "<=", ">="]), c = a * x + b, iv = ivOf(op, x);
          return {
            q: R`Solve $${poly([a, b])}${OP[op]}${c}$.`, iv, v: ivOk(iv, (t) => test(op, a * t + b, c)), hint: R`Solve it like an equation. Are you dividing by a positive or a negative number?`,
            why: [R`${undo(b)} both sides: $${a}x${OP[op]}${c - b}$.`, R`Divide by $${a}$. It is positive, so the sign stays: $x${OP[op]}${x}$.`], whyfig: nl(op, x),
          };
        },
        (r) => {
          const a = r.int(2, 8), b = r.nz(-12, 15), x = r.nz(-8, 9), op = r.pick(["<", ">", "<=", ">="]), c = b - a * x, iv = ivOf(FLIP[op], x);
          return {
            q: R`Solve $${b}-${a}x${OP[op]}${c}$.`, iv, v: ivOk(iv, (t) => test(op, b - a * t, c)), hint: R`You will divide by a negative number. What happens to the sign?`,
            why: [R`${undo(b)} both sides: $-${a}x${OP[op]}${c - b}$.`, R`Divide by $-${a}$ and **flip** the sign: $x${OP[FLIP[op]]}${x}$.`], whyfig: nl(FLIP[op], x),
          };
        },
        (r) => {
          const n = r.int(-5, 5), k = r.int(0, 2), m = n + r.int(2, 5), c1 = r.bool(), c2 = r.bool(), op = r.pick(["<", ">", "<=", ">="]);
          const iv = k === 0 ? ivOf(op, n) : k === 1 ? `${c1 ? "[" : "("}${n},${m}${c2 ? "]" : ")"}` : `(-inf,${n}${c1 ? "]" : ")"}U${c2 ? "[" : "("}${m},inf)`;
          const L = k === 0 ? [op[0] === "<" ? [-Infinity, n, false, op.length > 1] : [n, Infinity, op.length > 1, false]] : k === 1 ? [[n, m, c1, c2]] : [[-Infinity, n, false, c1], [m, Infinity, c2, false]];
          const tx = k === 0 ? R`x${OP[op]}${n}` : k === 1 ? R`${n}${c1 ? R`\le ` : "<"}x${c2 ? R`\le ` : "<"}${m}` : "";
          return {
            q: R`Which numbers are shown on the number line? Type an inequality (like x < 2, or x < 1 or x > 4) or intervals.`, iv, fig: fig.numline(Math.min(-6, n - 2), Math.max(6, m + 1), L), v: ivOk(iv, (t) => (k === 0 ? test(op, t, n) : k === 1 ? test(c1 ? ">=" : ">", t, n) && test(c2 ? "<=" : "<", t, m) : test(c1 ? "<=" : "<", t, n) || test(c2 ? ">=" : ">", t, m))), hint: R`A filled dot includes the end. An open dot does not.`,
            why: k === 0 ? [R`The line starts at $${n}$ and goes on forever to the ${op[0] === "<" ? "left (smaller numbers)" : "right (bigger numbers)"}.`, R`The dot is ${op.length > 1 ? R`filled, so $${n}$ is included` : R`open, so $${n}$ is left out`}: $${tx}$.`] : k === 1 ? [R`The line covers everything between $${n}$ and $${m}$.`, R`$${n}$ is ${c1 ? "filled (included)" : "open (left out)"} and $${m}$ is ${c2 ? "filled (included)" : "open (left out)"}: $${tx}$.`] : [R`There are two separate pieces, so use "or".`, R`Left piece: $x${c1 ? R`\le ` : "<"}${n}$. Right piece: $x${c2 ? R`\ge ` : ">"}${m}$.`, R`Filled dots include the end and open dots do not.`],
          };
        },
        (r) => {
          let a, b, c, x; do { a = r.int(2, 6); b = r.nz(-6, 6); c = r.nz(-5, 9); x = r.nz(-7, 8); } while (Math.abs(a - c) < 2 || Math.abs(c) === 1); const op = r.pick(["<", ">", "<=", ">="]), e = a * b, d = a * (x + b) - c * x, k = a - c, O = k < 0 ? FLIP[op] : op, iv = ivOf(O, x);
          return {
            lv: 2, q: R`Solve $${a}(${poly([1, b])})${OP[op]}${poly([c, d])}$.`, iv, v: ivOk(iv, (t) => test(op, a * (t + b), c * t + d)), hint: R`Distribute, then collect the $x$ terms on the left.`,
            why: [R`Distribute: $${poly([a, e])}${OP[op]}${poly([c, d])}$.`, R`Collect terms: $${k}x${OP[op]}${d - e}$.`, k < 0 ? R`Divide by $${k}$, which is negative, so flip: $x${OP[O]}${x}$.` : R`Divide by $${k}$, which is positive: $x${OP[O]}${x}$.`],
          };
        },
        (r) => {
          const neg = r.bool(0.35), a = r.int(2, 5), b = r.nz(-9, 9), p = r.int(-6, 2), q = p + r.int(2, 7), o1 = r.bool(), o2 = r.bool(), A = neg ? -a : a, lo = neg ? A * q + b : A * p + b, hi = neg ? A * p + b : A * q + b, s1 = o1 ? R`\le ` : "<", s2 = o2 ? R`\le ` : "<";
          const iv = neg ? `${o2 ? "[" : "("}${p},${q}${o1 ? "]" : ")"}` : `${o1 ? "[" : "("}${p},${q}${o2 ? "]" : ")"}`;
          return {
            lv: 2, q: R`Solve $${lo}${s1}${neg ? `${b}-${a}x` : poly([a, b])}${s2}${hi}$.`, iv, v: ivOk(iv, (t) => test(o1 ? ">=" : ">", A * t + b, lo) && test(o2 ? "<=" : "<", A * t + b, hi)), hint: R`Do the same thing to all three parts.`,
            why: [R`${undo(b)} all three parts: $${lo - b}${s1}${A}x${s2}${hi - b}$.`, neg ? R`Divide all parts by $${A}$ and flip both signs: $${q}${o1 ? R`\ge ` : ">"}x${o2 ? R`\ge ` : ">"}${p}$.` : R`Divide all parts by $${a}$: $${p}${s1}x${s2}${q}$.`, neg ? R`Written from small to large: $${p}${s2}x${s1}${q}$.` : R`So $x$ is between $${p}$ and $${q}$.`],
            whyfig: fig.numline(p - 3, q + 3, [[p, q, neg ? o2 : o1, neg ? o1 : o2]]),
          };
        },
        (r) => {
          const a = r.int(2, 5), b = r.nz(-8, 8), p = r.int(-6, 1), c = r.int(2, 5), d = r.nz(-8, 8), q = p + r.int(2, 7), and = r.bool(0.35);
          const o1 = and ? ">" : "<=", o2 = and ? "<=" : ">", iv = and ? `(${p},${q}]` : `(-inf,${p}]U(${q},inf)`, w = and ? "and" : "or";
          return {
            lv: 2, q: R`Solve: $${poly([a, b])}${OP[o1]}${a * p + b}$ **${w}** $${poly([c, d])}${OP[o2]}${c * q + d}$.`, iv, v: ivOk(iv, (t) => { const u = test(o1, a * t + b, a * p + b), z = test(o2, c * t + d, c * q + d); return and ? u && z : u || z; }), hint: R`Solve each one separately, then ${and ? "find where both are true" : "join the two pieces"}.`,
            why: [R`First: $${a}x${OP[o1]}${a * p}$, so $x${OP[o1]}${p}$.`, R`Second: $${c}x${OP[o2]}${c * q}$, so $x${OP[o2]}${q}$.`, and ? R`Both must hold, so $${p}<x\le ${q}$.` : R`Either may hold, so keep both pieces: $x\le ${p}$ or $x>${q}$.`],
            whyfig: fig.numline(p - 3, q + 3, and ? [[p, q, false, true]] : [[-Infinity, p, false, true], [q, Infinity, false, false]]),
          };
        },
        (r) => {
          const a = r.int(2, 6), b = r.int(1, 8), all = r.bool(), gt = r.bool(), c = a * b + (all === gt ? -r.int(1, 9) : r.int(1, 9)), iv = all ? "all reals" : "none", op = gt ? ">" : "<";
          return {
            lv: 3, q: R`Solve $${a}(x+${b})${op}${poly([a, c])}$. If every number works, type *all reals*. If none do, type *none*.`, iv, show: all ? R`All real numbers` : R`No solution`, v: [-50, -3, 0, 2.5, 80].every((t) => test(op, a * (t + b), a * t + c) === all), hint: R`Distribute and look at the $x$ terms.`,
            why: [R`Distribute: $${poly([a, a * b])}${op}${poly([a, c])}$.`, R`Subtract $${a}x$ from both sides: $${a * b}${op}${c}$.`, all ? R`That is true whatever $x$ is, so every number is a solution.` : R`That is false whatever $x$ is, so there is no solution.`],
          };
        },
        (r) => {
          const t = r.bool(), c = r.int(3, 12), f0 = r.int(10, 40), n = r.int(7, 25), B = f0 + c * n + r.int(1, c - 1), nm = r.pick(NAMES);
          if (t) return {
            lv: 3, q: R`A party room costs ${f0} dollars plus ${c} dollars for each guest. You can spend at most ${B} dollars. What is the largest number of guests you can have?`, a: n, v: (() => { let k = 0; while (f0 + c * (k + 1) <= B) k++; return k; })(), hint: R`Write an inequality for the cost of $g$ guests.`,
            why: [R`With $g$ guests: $${f0}+${c}g\le ${B}$.`, R`$${c}g\le ${B - f0}$, so $g\le ${f.num((B - f0) / c, 2)}$${Number.isInteger(((B - f0) / c) * 100) ? "" : " (rounded)"}.`, R`Guests come in whole numbers, so round **down**: $${n}$.`],
          };
          const s = Array.from({ length: 3 }, () => r.int(70, 92)), T = s.reduce((a, b) => a + b, 0), g = Math.floor(T / 3) + r.int(1, 3), need = 4 * g - T; if (need > 100) return null;
          return {
            lv: 3, q: R`${nm} scored ${s.join(", ")} on three tests. What is the lowest score on the fourth test that gives an average of **at least** ${g}?`, a: need, v: (() => { let k = 0; while ((T + k) / 4 < g) k++; return k; })(), hint: R`The average is the total divided by $4$.`,
            why: [R`The first three add to $${T}$, so we need $\frac{${T}+x}{4}\ge ${g}$.`, R`Multiply by $4$: $${T}+x\ge ${4 * g}$.`, R`$x\ge ${need}$, so the lowest score is $${need}$.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    slope: {
      guide: {
        ideas: [
          R`**Slope** is how steep a line is: $m=\dfrac{\text{rise}}{\text{run}}=\dfrac{y_2-y_1}{x_2-x_1}$. It is the change in $y$ when $x$ goes up by $1$.`,
          R`**Slope-intercept form:** $y=mx+b$, where $b$ is the $y$-intercept, the height at $x=0$.`,
          R`**Point-slope form:** $y-y_1=m(x-x_1)$ for a line through $(x_1,y_1)$.`,
          R`Level lines have slope $0$ and look like $y=c$. Upright lines have **undefined** slope and look like $x=c$.`,
          R`Parallel lines have equal slopes. Perpendicular lines have slopes that multiply to $-1$, such as $\frac23$ and $-\frac32$.`,
        ],
        approach: [
          R`From two points, find the slope first. Subtract in the same order on top and bottom.`,
          R`Put the slope and one point into $y=mx+b$ and solve for $b$.`,
          R`From an equation like $2x+3y=12$, solve for $y$ to read off the slope and intercept.`,
          R`For intercepts, put $x=0$ to find where it meets the $y$-axis, and $y=0$ for the $x$-axis.`,
        ],
        ex: {
          q: R`Find the line through $(2,1)$ and $(6,-5)$.`,
          s: [R`Slope: $\frac{-5-1}{6-2}=\frac{-6}{4}=-\frac32$.`, R`Use $(2,1)$: $1=-\frac32(2)+b$, so $1=-3+b$ and $b=4$.`, R`Check with $(6,-5)$: $-\frac32(6)+4=-5$.`],
          a: R`$y=-\frac32x+4$`,
        },
        traps: [
          R`The slope is change in $y$ **over** change in $x$, not the other way up.`,
          R`In $2x+3y=12$ the slope is not $2$. Solve for $y$ first: $m=-\frac23$.`,
          R`For a perpendicular line, flip the fraction **and** change the sign.`,
        ],
        fig: grid({ fns: [{ f: (x) => 0.5 * x + 1 }], segs: [[0, 1, 4, 1, { c: 2, dash: true }], [4, 1, 4, 3, { c: 2, dash: true }]], pts: [[0, 1, ""], [4, 3, ""]], labels: [[2, 0.5, "run 4", { c: 2 }], [5, 2, "rise 2", { c: 2 }]] }),
        figcap: R`Slope $\frac24=\frac12$ and $y$-intercept $1$: the line $y=\frac12x+1$.`,
      },
      qs: [
        (r) => {
          const vert = r.bool(0.12), x1 = r.int(-7, 6), y1 = r.int(-7, 7), dx = vert ? 0 : r.nz(-7, 7), dy = vert ? r.nz(-7, 7) : r.int(-8, 8), x2 = x1 + dx, y2 = y1 + dy;
          return {
            q: R`Find the slope of the line through $(${x1},${y1})$ and $(${x2},${y2})$. (Type DNE if it is undefined.)`, a: vert ? "DNE" : f.fr(dy, dx), ...(vert ? { show: "Undefined" } : { v: Math.tan(Math.atan(dy / dx)) }), hint: R`Subtract the $y$'s, subtract the $x$'s in the same order, then divide.`,
            why: [R`Change in $y$: $${y2}-${par(y1)}=${dy}$. Change in $x$: $${x2}-${par(x1)}=${dx}$.`, vert ? R`The run is $0$, and you can't divide by $0$. The line is upright and its slope is undefined.` : R`Slope $=${dy}\div ${par(dx)}=${f.frac(dy, dx)}$.`],
          };
        },
        (r) => {
          const [n, d] = r.pick([[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 3], [2, 3], [-1, 1], [-2, 1], [-3, 1], [-1, 2], [-3, 2], [-1, 3], [-2, 3], [-3, 4], [3, 4]]), b = r.nz(-3, 3), g = (x) => (n / d) * x + b, L = Math.abs(g(d)) <= 5.5 ? d : -d, ff = `${f.fr(n, d)}`;
          return {
            q: R`Write the equation of this line. What goes after $y=$?`, a: `(${ff})x+${b}`.replace("+-", "-"), show: R`$y=${n === d ? "" : n === -d ? "-" : f.frac(n, d)}x${sg(b)}$`, v: (x) => b + ((g(L) - g(0)) / L) * x, fig: grid({ fns: [{ f: g }], pts: [[0, b, ""], [L, g(L), ""]] }), hint: R`Read where it crosses the $y$-axis. Then count up (or down) and across to the other dot.`,
            why: [R`The line crosses the $y$-axis at $${b}$, so $b=${b}$.`, R`From $(0,${b})$ to $(${L},${g(L)})$ the rise is $${g(L) - b}$ and the run is $${L}$, so $m=${f.frac(n, d)}$.`, R`$y=${n === d ? "" : n === -d ? "-" : f.frac(n, d)}x${sg(b)}$.`],
          };
        },
        (r) => {
          let a, b, c; do { a = r.nz(-8, 8); b = r.nz(-7, 7); c = b * r.nz(-6, 6); } while (Math.abs(b) === 1 || Math.abs(a) === 1);
          return {
            q: R`Find the slope $m$ and $y$-intercept $b$ of the line $${X2(a, b)}=${c}$.`, a: [f.fr(-a, b), c / b], labels: ["m", "b"], v: (() => { const y = (x) => lin((t) => a * x + b * t - c); return [y(1) - y(0), y(0)]; })(), hint: R`Solve the equation for $y$.`,
            why: [R`${a > 0 ? `Subtract $${a}x$ from` : `Add $${-a}x$ to`} both sides: $${b}y=${poly([-a, c])}$.`, R`Divide everything by $${b}$: $y=${-a === b ? "" : a === b ? "-" : f.frac(-a, b)}x${sg(c / b)}$.`, R`So $m=${f.frac(-a, b)}$ and $b=${c / b}$.`],
          };
        },
        (r) => {
          const m = r.nz(-5, 5), M = Math.abs(m) === 1 ? 2 * m : m, x = r.nz(-6, 6), b = r.nz(-9, 9), y = M * x + b;
          return {
            lv: 2, q: R`A line has slope $${M}$ and passes through $(${x},${y})$. Write it as $y=mx+b$.`, a: pA([M, b]), show: R`$y=${poly([M, b])}$`, v: (t) => y + M * (t - x), hint: R`Put the slope and the point into $y=mx+b$ to find $b$.`,
            why: [R`Put $m=${M}$, $x=${x}$, $y=${y}$ into $y=mx+b$: $${y}=${M}\times ${par(x)}+b$.`, R`$${y}=${M * x}+b$, so $b=${b}$.`, R`$y=${poly([M, b])}$.`],
          };
        },
        (r) => {
          let x1, x2, m, b; do { x1 = r.int(-6, 5); x2 = r.int(-5, 7); m = r.nz(-4, 4); b = r.nz(-8, 8); } while (x1 >= x2 || x1 === 0 || x2 === 0 || Math.abs(m) === 1); const y1 = m * x1 + b, y2 = m * x2 + b;
          return {
            lv: 2, q: R`Write the line through $(${x1},${y1})$ and $(${x2},${y2})$ as $y=mx+b$.`, a: pA([m, b]), show: R`$y=${poly([m, b])}$`, v: (t) => (y1 * (t - x2)) / (x1 - x2) + (y2 * (t - x1)) / (x2 - x1), hint: R`Find the slope first.`,
            why: [R`Slope: $\frac{${y2}-${par(y1)}}{${x2}-${par(x1)}}=\frac{${y2 - y1}}{${x2 - x1}}=${m}$.`, R`Use $(${x1},${y1})$: $${y1}=${m}\times ${par(x1)}+b$, so $b=${b}$.`, R`$y=${poly([m, b])}$. Check the other point: $${m}\times ${par(x2)}${sg(b)}=${y2}$.`],
          };
        },
        (r) => {
          const p = r.nz(-9, 9), a = r.nz(-6, 6), q = r.nz(-6, 6), A = Math.abs(a) === 1 ? 3 * a : a, B = Math.abs(q) === 1 ? 2 * q : q, k = A * B * r.pick([1, 1, 2]), xi = k / A, yi = k / B;
          return {
            q: R`Where does the line $${X2(A, B)}=${k}$ cross the axes?`, a: [xi, yi], labels: [R`x\text{-intercept}`, R`y\text{-intercept}`], v: [lin((t) => A * t - k), lin((t) => B * t - k)], hint: R`On the $x$-axis, $y=0$. On the $y$-axis, $x=0$.`,
            why: [R`Put $y=0$: $${A}x=${k}$, so $x=${xi}$.`, R`Put $x=0$: $${B}y=${k}$, so $y=${yi}$.`, R`It crosses at $(${xi},0)$ and $(0,${yi})$.`],
            whyfig: Math.max(Math.abs(xi), Math.abs(yi)) <= 12 ? grid({ fns: [{ f: (x) => (k - A * x) / B }], pts: [[xi, 0, ""], [0, yi, ""]] }, Math.max(Math.abs(xi), Math.abs(yi)) <= 6 ? 7 : 13) : undefined,
          };
        },
        (r) => {
          let n, d; do { n = r.nz(-5, 5); d = r.int(1, 5); } while (gcd(n, d) > 1 || Math.abs(n) === d); const per = r.bool(0.7), mn = per ? -d * Math.sign(n) : n, md = per ? Math.abs(n) : d, k = r.nz(-2, 2), x = md * k, b = r.nz(-7, 7), y = mn * k + b, c0 = r.nz(-8, 8);
          const T = md === 1 ? (Math.abs(mn) === 1 ? (mn < 0 ? "-" : "") : mn) : f.frac(mn, md);
          return {
            lv: 3, q: R`Write the line through $(${x},${y})$ that is **${per ? "perpendicular" : "parallel"}** to $y=${f.frac(n, d)}x${sg(c0)}$, as $y=mx+b$.`, a: `(${f.fr(mn, md)})x+${b}`.replace("+-", "-"), show: R`$y=${T}x${sg(b)}$`, v: (t) => (per ? y - (t - x) / (n / d) : y + (t - x) * (n / d)), hint: per ? R`Perpendicular slopes multiply to $-1$.` : R`Parallel lines have the same slope.`,
            why: [per ? R`Flip $${f.frac(n, d)}$ and change its sign: the new slope is $${f.frac(mn, md)}$.` : R`Parallel lines have equal slopes, so $m=${f.frac(n, d)}$.`, R`Use the point: $${y}=${f.frac(mn, md)}\times ${par(x)}+b=${mn * k}+b$, so $b=${b}$.`, R`$y=${T}x${sg(b)}$.`],
          };
        },
        (r) => {
          const t = r.bool(), m = r.int(3, 12), b = r.int(20, 80), n = r.int(3, 9), c = r.pick([["A candle", "cm tall", "burns down", "cm every hour", "hours", "height", "cm"], ["A tank", "liters full", "drains", "liters every minute", "minutes", "amount", "liters"]]), B = m * r.int(6, 12), t1 = r.int(1, 4), t2 = t1 + r.int(2, 5), U = b + m * t1, V = b + m * t2;
          if (t) return {
            lv: 3, q: R`${c[0]} is ${B} ${c[1]} and ${c[2]} ${m} ${c[3]}. Write its ${c[5]} $y$ (in ${c[6]}) after $x$ ${c[4]} as $y=mx+b$.`, a: pA([-m, B]), show: R`$y=${poly([-m, B])}$`, v: (x) => B - m * x, at: [0, 1, 3], hint: R`Is the ${c[5]} going up or down? What is it at $x=0$?`,
            why: [R`At the start, $x=0$ and $y=${B}$, so $b=${B}$.`, R`It goes **down** $${m}$ for each step of $x$, so the slope is $-${m}$.`, R`$y=${poly([-m, B])}$.`],
          };
          return {
            lv: 3, q: R`A taxi company charges a fixed fee plus a price per mile. A ${t1}-mile ride costs ${U} dollars and a ${t2}-mile ride costs ${V} dollars. What are the price per mile and the fixed fee, in dollars?`, a: [m, b], labels: [R`\text{per mile}`, R`\text{fee}`], v: [(V - U) / (t2 - t1), U - ((V - U) / (t2 - t1)) * t1], hint: R`Treat the rides as two points, (miles, cost). What does the slope mean?`,
            why: [R`The points are $(${t1},${U})$ and $(${t2},${V})$.`, R`Slope: $\frac{${V}-${U}}{${t2}-${t1}}=\frac{${V - U}}{${t2 - t1}}=${m}$ dollars per mile.`, R`Fee: $${U}-${t1 === 1 ? "" : t1 + R`\times `}${m}=${b}$ dollars.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    systems: {
      guide: {
        ideas: [
          R`A **system** is two equations that must both be true. A solution is a pair $(x,y)$ that works in both.`,
          R`On a graph, the solution is the point where the two lines cross.`,
          R`Lines that cross give **one** solution. Parallel lines give **none**. The same line written twice gives **infinitely many**.`,
          R`If both variables vanish while you solve, a false statement means no solution and a true one means infinitely many.`,
        ],
        approach: [
          R`**Substitution:** if one equation says $y=\ldots$ (or $x=\ldots$), put that into the other.`,
          R`**Elimination:** multiply the equations so that one variable has opposite numbers in front, then add them.`,
          R`Once you have one value, put it back to find the other.`,
          R`Check the pair in **both** equations.`,
          R`Word problems: use two letters, and write one equation for the count and one for the value.`,
        ],
        ex: [
          { q: R`Solve $y=2x-1$ and $3x+y=14$.`, s: [R`Put $2x-1$ in place of $y$: $3x+2x-1=14$.`, R`$5x=15$, so $x=3$.`, R`$y=2(3)-1=5$. Check: $9+5=14$.`], a: R`$(3,5)$` },
          { q: R`Solve $2x+3y=13$ and $5x-3y=1$.`, s: [R`The $y$ terms are opposites, so add: $7x=14$ and $x=2$.`, R`$2(2)+3y=13$, so $y=3$.`], a: R`$(2,3)$` },
        ],
        traps: [
          R`Finding $x$ is only half of the answer.`,
          R`When you multiply an equation, multiply every term, including the right side.`,
          R`When you subtract equations, change **every** sign in the second one.`,
        ],
        fig: grid({ fns: [{ f: (x) => x - 1 }, { f: (x) => 5 - x }], labels: [[-4.1, -1.7, "x − y = 1", { c: 1 }], [-2.8, 4.3, "x + y = 5", { c: 2 }]], pts: [[3, 2, "(3, 2)", { c: 0, dx: 28, dy: 2 }]] }),
        figcap: R`The only point on both lines is $(3,2)$.`,
      },
      qs: [
        (r) => {
          const x = r.nz(-6, 6), y = r.nz(-6, 6), m = r.nz(-4, 4), M = Math.abs(m) === 1 ? 2 * m : m, b = y - M * x, a = r.int(2, 5), s = r.bool() ? 1 : -1, B = M * s === -a ? s * 2 : s, c = a * x + B * y;
          if (a + B * M === 0) return null;
          return {
            q: R`Solve the system: $\begin{cases}y=${poly([M, b])}\\ ${X2(a, B)}=${c}\end{cases}$`, a: [x, y], labels: ["x", "y"], v: (() => { const t = lin((u) => a * u + B * (M * u + b) - c); return [t, M * t + b]; })(), hint: R`The first equation says what $y$ is. Put that into the second.`,
            why: [R`Replace $y$: $${a}x${B < 0 ? "-" : "+"}${Math.abs(B) === 1 ? "" : Math.abs(B)}(${poly([M, b])})=${c}$.`, R`Simplify: $${poly([a + B * M, B * b])}=${c}$, so $x=${x}$.`, R`Then $y=${M}\times ${par(x)}${b ? sg(b) : ""}=${y}$.`],
          };
        },
        (r) => {
          const x = r.nz(-6, 7), y = r.nz(-6, 7), a = r.int(2, 7), b = r.int(2, 6); let c; do { c = r.int(2, 7); } while (c === -a); const p = a * x + b * y, q = c * x - b * y;
          return {
            q: R`Solve the system: $\begin{cases}${X2(a, b)}=${p}\\ ${X2(c, -b)}=${q}\end{cases}$`, a: [x, y], labels: ["x", "y"], v: [(p * -b - b * q) / (a * -b - b * c), (a * q - c * p) / (a * -b - b * c)], hint: R`What happens to $y$ if you add the two equations?`,
            why: [R`The $y$ terms are opposites, so add the equations: $${a + c}x=${p + q}$.`, R`$x=${x}$.`, R`Put it into the first: $${a * x}+${b}y=${p}$, so $${b}y=${p - a * x}$ and $y=${y}$.`],
          };
        },
        (r) => {
          const m1 = r.pick([1, 2, -1, -2, 3, -3]); let m2; do { m2 = r.pick([1, 2, -1, -2, 0.5, -0.5]); } while (m2 === m1); const x = r.pick([-4, -2, 2, 4]), y = r.int(-4, 4), g = (t) => y + m1 * (t - x), h = (t) => y + m2 * (t - x);
          return {
            q: R`Use the graph to find the solution of the system formed by these two lines.`, a: [x, y], labels: ["x", "y"], v: (() => { const t = lin((u) => g(u) - h(u)); return [t, g(t)]; })(), fig: grid({ fns: [{ f: g }, { f: h }] }), hint: R`A solution has to be on **both** lines.`,
            why: [R`The solution is the point that lies on both lines, where they cross.`, R`They cross ${Math.abs(x)} ${x > 0 ? "right" : "left"} of the $y$-axis at height $${y}$.`, R`So $x=${x}$ and $y=${y}$.`],
          };
        },
        (r) => {
          let a, b, c, d, x, y; do { a = r.int(2, 7); b = r.nz(-7, 7); c = r.int(2, 7); d = r.nz(-7, 7); x = r.nz(-5, 6); y = r.nz(-5, 6); } while (a * d - b * c === 0 || Math.abs(b) === 1 || Math.abs(d) === 1 || Math.abs(b) === Math.abs(d) || a === c); const p = a * x + b * y, q = c * x + d * y, L = f.lcm(b, d), u = L / Math.abs(b), w = (L / Math.abs(d)) * (b * d > 0 ? -1 : 1), E = a * u + c * w;
          return {
            lv: 2, q: R`Solve the system: $\begin{cases}${X2(a, b)}=${p}\\ ${X2(c, d)}=${q}\end{cases}$`, a: [x, y], labels: ["x", "y"], v: [(p * d - b * q) / (a * d - b * c), (a * q - c * p) / (a * d - b * c)], hint: R`Multiply each equation so that the $y$ terms become $${L}y$ and $-${L}y$.`,
            why: [R`${u === 1 ? "Keep the first equation" : R`Multiply the first by $${u}$`}: $${X2(a * u, b * u)}=${p * u}$. ${R`Multiply the second by $${w}$`}: $${X2(c * w, d * w)}=${q * w}$.`, R`Add them. The $y$ terms cancel: $${f.co(E)}x=${p * u + q * w}$, so $x=${x}$.`, R`Put it back into the first: $${a * x}${sg(b)}y=${p}$, so $y=${y}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 5), b = r.nz(-5, 5), c = r.nz(-9, 9), k = r.int(2, 4), t = r.int(0, 2), e = t === 0 ? r.nz(-8, 8) : 0, A = k * a, B = t === 2 ? -k * b : k * b, C = k * c + e, O = [R`No solution`, R`Exactly one solution`, R`Infinitely many solutions`], ans = [0, 2, 1][t];
          const det = a * B - b * A, dx = c * B - b * C;
          return {
            lv: 2, q: R`How many solutions does this system have? $\begin{cases}${X2(a, b)}=${c}\\ ${X2(A, B)}=${C}\end{cases}$`, mc: O, keep: true, ans, v: (det !== 0 ? 1 : dx !== 0 ? 0 : 2) === ans, hint: R`Multiply the first equation by $${k}$ and compare it with the second.`,
            why: [R`The first equation times $${k}$ is $${X2(k * a, k * b)}=${k * c}$.`, t === 0 ? R`The second has the same left side but equals $${C}$, not $${k * c}$. They can't both be true.` : t === 1 ? R`That is exactly the second equation, so both describe the same line.` : R`The second has the opposite sign in front of $y$, so the lines have different slopes and cross once.`, R`${O[ans]}.`],
          };
        },
        (r) => {
          const x = r.int(12, 70), y = r.int(12, 70), p = r.int(6, 14), q = r.int(2, p - 2), c = r.pick([["adult tickets", "child tickets", "A show sold", "tickets", "Adult tickets cost", "child tickets cost"], ["large candles", "small candles", "A stall sold", "candles", "Large ones cost", "small ones cost"]]), T = x + y, M = p * x + q * y;
          return {
            lv: 3, q: R`${c[2]} ${T} ${c[3]} and took ${M} dollars. ${c[4]} ${p} dollars and ${c[5]} ${q} dollars. How many of each were sold?`, a: [x, y], labels: [R`\text{${c[0]}}`, R`\text{${c[1]}}`], v: (() => { for (let t = 0; t <= T; t++) if (p * t + q * (T - t) === M) return [t, T - t]; })(), hint: R`Write one equation for the number of ${c[3]} and one for the money.`,
            why: [R`Let $x$ be the ${c[0]} and $y$ the ${c[1]}: $x+y=${T}$ and $${p}x+${q}y=${M}$.`, R`Multiply the first by $${q}$ and subtract it from the second: $${p - q}x=${M - q * T}$.`, R`$x=${x}$, and $y=${T}-${x}=${y}$.`],
          };
        },
        (r) => {
          const t = r.bool();
          if (t) { const b = r.int(8, 20), c = r.int(2, 5), h = r.int(2, 4), k = r.int(2, 5), D1 = (b + c) * h, D2 = (b - c) * k; return { lv: 3, q: R`A boat goes ${D1} miles with the current in ${h} hours, and ${D2} miles against it in ${k} hours. Find the boat's speed in still water and the speed of the current, in miles per hour.`, a: [b, c], labels: [R`\text{boat}`, R`\text{current}`], v: [(D1 / h + D2 / k) / 2, (D1 / h - D2 / k) / 2], hint: R`With the current, the speeds add. Against it, they subtract.`, why: [R`With the current: $b+c=${D1}\div ${h}=${b + c}$. Against it: $b-c=${D2}\div ${k}=${b - c}$.`, R`Add: $2b=${2 * b}$, so $b=${b}$.`, R`Then $c=${b + c}-${b}=${c}$.`] }; }
          let x, y, p, q, m; do { x = r.int(1, 12) * 2; y = r.int(1, 12) * 2; p = r.pick([10, 20, 30]); q = r.pick([40, 50, 60, 80]); m = (p * x + q * y) / (x + y); } while (!Number.isInteger(m) || m % 5 || x === y);
          const T = x + y;
          return { lv: 3, q: R`How many liters of a $${p}\%$ acid mix and how many of a $${q}\%$ acid mix make $${T}$ liters that are $${m}\%$ acid?`, a: [x, y], labels: [R`${p}\%`, R`${q}\%`], v: [(T * (q - m)) / (q - p), (T * (m - p)) / (q - p)], hint: R`One equation for the liters, and one for the amount of pure acid.`, why: [R`Liters: $x+y=${T}$. Acid: $${f.num(p / 100)}x+${f.num(q / 100)}y=${f.num(m / 100)}\times ${T}=${f.num((m * T) / 100)}$.`, R`Put $x=${T}-y$ in: $${f.num((p * T) / 100)}+${f.num((q - p) / 100)}y=${f.num((m * T) / 100)}$, so $y=${y}$.`, R`$x=${T}-${y}=${x}$.`] };
        },
        (r) => {
          let a, b, c, m, d; do { a = r.int(2, 6); b = r.nz(-5, 5); m = r.int(2, 4); c = r.nz(-9, 9); d = r.nz(-15, 15); } while (Math.abs(b) < 2 || d === m * c);
          return {
            lv: 3, q: R`For which $k$ does this system have **no** solution? $\begin{cases}${X2(a, b)}=${c}\\ ${a * m}x+ky=${d}\end{cases}$`, a: b * m, v: lin((k) => a * k - b * a * m), hint: R`The lines must be parallel, so they need the same slope.`,
            why: [R`Multiply the first equation by $${m}$ so the $x$ terms match: $${X2(a * m, b * m)}=${m * c}$.`, R`If $k=${b * m}$, the left sides are the same but the right sides are $${m * c}$ and $${d}$. That is impossible.`, R`For any other $k$ the slopes differ and the lines cross. So $k=${b * m}$.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    expolaws: {
      guide: {
        ideas: [
          R`**Multiply, same base:** add exponents. $x^a\cdot x^b=x^{a+b}$.`,
          R`**Divide, same base:** subtract exponents. $\dfrac{x^a}{x^b}=x^{a-b}$.`,
          R`**Power of a power:** multiply exponents. $(x^a)^b=x^{ab}$. A power goes to every factor: $(xy)^n=x^ny^n$.`,
          R`**Zero and negative exponents:** $x^0=1$ and $x^{-n}=\dfrac1{x^n}$ (for $x\ne0$). A negative exponent means "one over", not a negative number.`,
          R`**Scientific notation** is $a\times10^n$ with $1\le a<10$.`,
        ],
        approach: [
          R`Deal with powers outside parentheses first. Raise the number in front to the power too.`,
          R`Then handle the numbers, and each letter, separately.`,
          R`Add exponents for multiplying and subtract (top minus bottom) for dividing.`,
          R`If you forget a rule, write it out: $x^2\cdot x^3=(xx)(xxx)=x^5$.`,
        ],
        ex: [
          { q: R`Simplify $\dfrac{(2x^3)^2\cdot x}{8x^9}$.`, s: [R`$(2x^3)^2=4x^6$, and times $x$ is $4x^7$.`, R`$\frac48=\frac12$ and $x^{7-9}=x^{-2}$.`], a: R`$\frac12x^{-2}=\dfrac{1}{2x^2}$` },
          { q: R`Work out $(3\times10^5)(4\times10^{-2})$.`, s: [R`$3\times4=12$ and $10^{5-2}=10^3$.`, R`$12\times10^3=1.2\times10^4$.`], a: R`$1.2\times10^4$` },
        ],
        traps: [
          R`$x^2+x^3$ can't be simplified. The rules are for multiplying and dividing.`,
          R`$(3x)^2$ is $9x^2$, not $3x^2$.`,
          R`$2^3\cdot2^4=2^7$, not $4^7$. The base stays.`,
        ],
        fig: grid({ x: [-4, 4], y: [0, 9], step: [1, 1], fns: [{ f: (x) => 2 ** x, label: "", at: 2 }], pts: [[-2, 0.25, "¼"], [-1, 0.5, "½"], [0, 1, "1", { dx: -10 }], [1, 2, "2", { dx: -10 }], [2, 4, "4", { dx: -10 }], [3, 8, "8", { dx: -10 }]] }),
        figcap: R`Powers of $2$. Each step left halves the value, so $2^0=1$ and $2^{-1}=\frac12$.`,
      },
      qs: [
        (r) => {
          const k = r.int(0, 2), a = r.int(2, 9), b = r.int(2, 9), c = r.int(1, 5), top = Math.max(a, b) + r.int(2, 6), low = Math.min(a, b);
          const D = [[R`x^{${a}}\cdot x^{${b}}\cdot ${c === 1 ? "x" : `x^{${c}}`}`, a + b + c, R`Multiplying the same base: add the exponents.`, R`$${a}+${b}+${c}=${a + b + c}$${c === 1 ? " (a plain $x$ is $x^1$)" : ""}.`, (x) => x ** a * x ** b * x ** c], [R`\dfrac{x^{${top}}}{x^{${low}}}`, top - low, R`Dividing the same base: subtract the exponents, top minus bottom.`, R`$${top}-${low}=${top - low}$.`, (x) => x ** top / x ** low], [R`\left(x^{${a}}\right)^{${b}}`, a * b, R`A power of a power: multiply the exponents.`, R`$${a}\times ${b}=${a * b}$.`, (x) => (x ** a) ** b]][k];
          return { q: R`Find $n$: $${D[0]}=x^n$.`, a: D[1], v: Math.log(D[4](1.3)) / Math.log(1.3), hint: R`Write out what each power means, with smaller numbers if that helps.`, why: [D[2], D[3]] };
        },
        (r) => {
          const a = r.int(2, 5), p = r.int(2, 6), b = r.int(2, 7), q = r.int(2, 6), n = a <= 3 ? r.int(2, 3) : 2, k = r.bool();
          return k ? {
            q: R`Simplify $(${a}x^{${p}})(${b}x^{${q}})$.`, a: [a * b, p + q], labels: [R`\text{number in front}`, R`\text{exponent of }x`], show: R`$${a * b}x^{${p + q}}$`, v: [a * b, Math.round(Math.log((a * 2 ** p * b * 2 ** q) / (a * b)) / Math.log(2))], hint: R`Multiply the numbers. What happens to the exponents?`,
            why: [R`Multiply the numbers: $${a}\times ${b}=${a * b}$.`, R`Add the exponents: $${p}+${q}=${p + q}$, giving $${a * b}x^{${p + q}}$.`],
          } : {
            q: R`Simplify $(${a}x^{${p}})^{${n}}$.`, a: [a ** n, p * n], labels: [R`\text{number in front}`, R`\text{exponent of }x`], show: R`$${a ** n}x^{${p * n}}$`, v: (() => { const g = (x) => (a * x ** p) ** n; return [g(1), Math.round(Math.log2(g(2) / g(1)))]; })(), hint: R`The power applies to the $${a}$ as well as the $x^{${p}}$.`,
            why: [R`The outside power goes to every factor: $${a}^{${n}}\cdot(x^{${p}})^{${n}}$.`, R`$${a}^{${n}}=${a ** n}$ and $${p}\times ${n}=${p * n}$, giving $${a ** n}x^{${p * n}}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 6), n = a <= 3 ? r.int(2, 4) : r.int(2, 3), k = r.int(0, 2); let p, q; do { p = r.int(2, 5); q = r.int(2, 7); } while (gcd(p, q) > 1); const m = r.int(1, 2) + (p < 4 && q < 4 ? 1 : 0), c = r.int(2, 9);
          if (k === 0) return { q: R`Work out $${a}^{-${n}}$ as a fraction.`, a: f.fr(1, a ** n), v: Math.exp(-n * Math.log(a)), hint: R`A negative exponent means "one over".`, why: [R`A negative exponent means one over the positive power: $\frac{1}{${a}^{${n}}}$.`, R`$${a}^{${n}}=${a ** n}$, so the answer is $\frac1{${a ** n}}$.`] };
          if (k === 1) return { q: R`Work out $\left(${F(p, q)}\right)^{-${m}}$ as a fraction.`, a: f.fr(q ** m, p ** m), v: Math.exp(-m * Math.log(p / q)), hint: R`A negative exponent flips the fraction.`, why: [R`A negative exponent flips the fraction${m === 1 ? "" : " and the power becomes positive"}: $${m === 1 ? F(q, p) : R`\left(${F(q, p)}\right)^{${m}}`}$.`, m === 1 ? R`The power left over is $1$, so the answer is $${f.frac(q, p)}$.` : R`$\frac{${q}^{${m}}}{${p}^{${m}}}=${f.frac(q ** m, p ** m)}$.`] };
          return { q: R`Work out $${c}\cdot ${a}^{-${n}}+${c}^0$ as a fraction.`, a: f.fr(c + a ** n, a ** n), v: c / a ** n + 1, hint: R`Do the powers first. $${c}^0$ is not $0$.`, why: [R`$${a}^{-${n}}=\frac1{${a ** n}}$ and $${c}^0=1$.`, R`$\frac{${c}}{${a ** n}}+1=\frac{${c}+${a ** n}}{${a ** n}}=${f.frac(c + a ** n, a ** n)}$.`] };
        },
        (r) => {
          const c = r.int(2, 7), b = r.int(2, 6), p = r.int(1, 8), q = r.int(2, 8), s = r.int(2, 8), t = r.int(2, 8), A = p - s, B = q - t; if (A === 0 && B === 0) return null;
          const pw = (v, e) => (e === 0 ? "" : e === 1 ? v : `${v}^{${e}}`);
          return {
            lv: 2, q: R`Simplify $\dfrac{${b * c}${pw("x", p)}y^{${q}}}{${b}x^{${s}}y^{${t}}}$ to the form $c\,x^m y^n$. (Exponents may be zero or negative.)`, a: [c, A, B], labels: ["c", "m", "n"], show: R`$${c}${pw("x", A)}${pw("y", B)}$`, v: (() => { const g = (x, y) => (b * c * x ** p * y ** q) / (b * x ** s * y ** t); return [g(1, 1), Math.log2(g(2, 1) / g(1, 1)), Math.log2(g(1, 2) / g(1, 1))]; })(), hint: R`Handle the numbers, the $x$'s and the $y$'s separately.`,
            why: [R`Numbers: $${b * c}\div ${b}=${c}$.`, R`$x$: $${p}-${s}=${A}$. $y$: $${q}-${t}=${B}$.`, R`The result is $${c}${pw("x", A)}${pw("y", B)}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 3), p = r.int(1, 4), q = r.int(2, 4), n = r.int(2, 3), b = r.int(2, 5), s = r.int(1, 5), neg = r.int(2, 5), E = p * n + s - neg;
          const pw = (v, e) => (e === 1 ? v : `${v}^{${e}}`);
          return {
            lv: 3, q: R`Simplify $(${a}${pw("x", p)}y^{${q}})^{${n}}\cdot ${b}${pw("x", s)}\cdot x^{-${neg}}$ to the form $c\,x^m y^n$.`, a: [a ** n * b, E, q * n], labels: ["c", "m", "n"], show: R`$${a ** n * b}${E === 0 ? "" : pw("x", E)}${pw("y", q * n)}$`, v: (() => { const g = (x, y) => (a * x ** p * y ** q) ** n * b * x ** s * x ** -neg; return [g(1, 1), Math.log2(g(2, 1) / g(1, 1)), Math.log2(g(1, 2) / g(1, 1))]; })(), hint: R`Deal with the outside power first.`,
            why: [R`Outside power: $${a ** n}${pw("x", p * n)}${pw("y", q * n)}$.`, R`Numbers: $${a ** n}\times ${b}=${a ** n * b}$. Exponents of $x$: $${p * n}+${s}-${neg}=${E}$.`, R`$y$ keeps its exponent $${q * n}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), b = r.int(2, 9), p = r.int(2, 9), q = r.nz(-8, 7), m = r.bool(); let c = a * b, e = p + q; const big = c >= 10;
          if (m) { const C = f.num(big ? c / 10 : c, 2), Ee = e + (big ? 1 : 0); return { lv: 2, q: R`Multiply $(${a}\times10^{${p}})(${b}\times10^{${q}})$. Give the answer as $a\times10^n$ with $1\le a<10$.`, a: [C, Ee], labels: ["a", "n"], show: R`$${C}\times10^{${Ee}}$`, v: (() => { const L = Math.log10(a) + p + Math.log10(b) + q, n = Math.floor(L + 1e-9); return [10 ** (L - n), n]; })(), hint: R`Multiply the front numbers and the powers of $10$ separately.`, why: [R`$${a}\times ${b}=${c}$ and $10^{${p}}\cdot10^{${q}}=10^{${e}}$, so the product is $${c}\times10^{${e}}$.`, big ? R`$${c}$ is too big. Write it as $${C}\times10$, which adds $1$ to the exponent: $${C}\times10^{${Ee}}$.` : R`$${c}$ is between $1$ and $10$, so this is already right: $${C}\times10^{${Ee}}$.`] }; }
          const d = r.pick([2, 4, 5, 8]), k = r.int(1, 9), u = k / d, sm = u < 1, C = f.num(sm ? u * 10 : u, 4), Ee = p - q - (sm ? 1 : 0);
          return { lv: 2, q: R`Divide $\dfrac{${k}\times10^{${p}}}{${d}\times10^{${q}}}$. Give the answer as $a\times10^n$ with $1\le a<10$.`, a: [C, Ee], labels: ["a", "n"], show: R`$${C}\times10^{${Ee}}$`, v: (() => { const L = Math.log10(k) + p - Math.log10(d) - q, n = Math.floor(L + 1e-9); return [10 ** (L - n), n]; })(), hint: R`Divide the front numbers, and subtract the exponents.`, why: [R`$${k}\div ${d}=${f.num(u, 4)}$ and $${p}-${par(q)}=${p - q}$, so it is $${f.num(u, 4)}\times10^{${p - q}}$.`, sm ? R`$${f.num(u, 4)}$ is less than $1$. Write it as $${C}\times10^{-1}$, which takes $1$ off the exponent: $${C}\times10^{${Ee}}$.` : R`$${f.num(u, 4)}$ is between $1$ and $10$, so this is the final form.`] };
        },
        (r) => {
          const p = r.int(2, 6), q = r.int(2, 6), k = r.int(3, 5), all = [[R`x^{${p}}\cdot x^{${q}}=x^{${p + q}}`, true], [R`(x^{${p}})^{${q}}=x^{${p * q}}`, true], [R`x^{-${p}}=\dfrac{1}{x^{${p}}}`, true], [R`x^{${p}}+x^{${p}}=2x^{${p}}`, true], [R`x^{${p}}+x^{${p}}=x^{${2 * p}}`, false], [R`(${k}x)^2=${k}x^2`, false], [R`x^{-${p}}=-x^{${p}}`, false], [R`\dfrac{x^{${2 * q}}}{x^{${q}}}=x^2`, false], [R`(x+${k})^2=x^2+${k * k}`, false]];
          const T = r.sample(all.slice(0, 4), 2), W = r.sample(all.slice(4), 3), S = [...T, ...W];

          const X = 1.1, val = (s) => { const t = s.replace(/\\dfrac\{([^}]*(?:\{[^}]*\})?[^}]*)\}\{([^}]*(?:\{[^}]*\})?)\}/g, "(($1)/($2))").replace(/\\cdot/g, "*").replace(/\{/g, "(").replace(/\}/g, ")"); const [l, rr] = t.split("="); return Math.abs(MQ.val(l, { x: X }) - MQ.val(rr, { x: X })) < 1e-9; };
          const bad = { 4: R`$x^{${p}}+x^{${p}}$ is two of the same thing, $2x^{${p}}$`, 5: R`$(${k}x)^2=${k * k}x^2$`, 6: R`$x^{-${p}}$ is $\frac1{x^{${p}}}$`, 7: R`$\frac{x^{${2 * q}}}{x^{${q}}}=x^{${q}}$, because exponents are subtracted`, 8: R`$(x+${k})^2=x^2+${2 * k}x+${k * k}$` };
          if (q === 2 && W.includes(all[7])) return null;
          return {
            lv: 2, q: R`Select every equation that is true for **all** $x\ne0$.`, multi: S.map(([t, b]) => [`$${t}$`, b]), v: S.every(([t, b]) => val(t) === b), hint: R`Test doubtful ones with $x=2$.`,
            why: [R`True: ${T.map((t) => `$${t[0]}$`).join(" and ")}. These are the exponent rules, or simply counting.`, R`Corrections for the others: ${W.map((w) => bad[all.indexOf(w)]).join("; ")}.`],
          };
        },
        (r) => {
          const [b, B, j] = r.pick([[2, 4, 2], [2, 8, 3], [3, 9, 2], [3, 27, 3], [5, 25, 2], [2, 16, 4]]), x = r.int(1, 6), k = r.int(0, 1), a = r.int(1, 5);
          if (k === 0) { const e = x + a; if (b ** e > 5000) return { lv: 3, q: R`Solve $2^{x+${a}}=${2 ** (a + x)}$.`, a: x, v: Math.log2(2 ** (a + x)) - a, hint: R`Write the right side as a power of $2$.`, why: [R`$${2 ** (a + x)}=2^{${a + x}}$.`, R`The exponents must match: $x+${a}=${a + x}$, so $x=${x}$.`] }; return { lv: 3, q: R`Solve $${b}^{x+${a}}=${b ** e}$.`, a: x, v: root((t) => b ** (t + a) - b ** e, -10, 20), hint: R`Write the right side as a power of $${b}$.`, why: [R`$${b ** e}=${b}^{${e}}$.`, R`The bases are the same, so the exponents must match: $x+${a}=${e}$.`, R`$x=${x}$.`] }; }

          return { lv: 3, q: R`Solve $${B}^{x}=${b}^{x+${(j - 1) * x}}$.`, a: x, v: lin((t) => j * t - t - (j - 1) * x), hint: R`Write $${B}$ as a power of $${b}$.`, why: [R`$${B}=${b}^{${j}}$, so the left side is $(${b}^{${j}})^x=${b}^{${j}x}$.`, R`The exponents must match: $${j}x=x+${(j - 1) * x}$.`, R`$${j - 1 === 1 ? "" : j - 1}x=${(j - 1) * x}$, so $x=${x}$.`] };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    polynomials: {
      guide: {
        ideas: [
          R`A **polynomial** is a sum of terms such as $4x^3-2x+7$. Its **degree** is the highest power, and the **leading coefficient** is the number in front of that power.`,
          R`**Add or subtract** by joining like terms. Subtracting changes the sign of **every** term being taken away.`,
          R`**Multiply** by taking every term of one times every term of the other, then joining like terms.`,
          R`Patterns: $(a+b)^2=a^2+2ab+b^2$, $(a-b)^2=a^2-2ab+b^2$ and $(a+b)(a-b)=a^2-b^2$.`,
        ],
        approach: [
          R`To subtract, rewrite with all the signs changed, then add.`,
          R`For two binomials, use a $2\times2$ box or FOIL: First, Outer, Inner, Last.`,
          R`For longer ones, multiply by each term in turn and line up like powers.`,
          R`Check by putting in a number, such as $x=1$, before and after.`,
        ],
        ex: [
          { q: R`Multiply $(2x-3)(x+5)$.`, s: [R`First $2x^2$, outer $10x$, inner $-3x$, last $-15$.`, R`Join the middle terms: $10x-3x=7x$.`, R`Check at $x=1$: $(-1)(6)=-6$ and $2+7-15=-6$.`], a: R`$2x^2+7x-15$` },
          { q: R`Simplify $(3x^2-x)-(x^2-4x+2)$.`, s: [R`Change the signs: $3x^2-x-x^2+4x-2$.`, R`Join like terms.`], a: R`$2x^2+3x-2$` },
        ],
        traps: [
          R`$(x+3)^2$ is $x^2+6x+9$, not $x^2+9$. Don't lose the middle term.`,
          R`In $5-(x-2)$ the $-2$ becomes $+2$.`,
          R`$x^2$ and $x$ are not like terms.`,
        ],
        fig: area(["2x", "−3"], ["x", "5"], [["2x^2", "−3x"], ["10x", "−15"]]),
        figcap: R`A box for $(2x-3)(x+5)$: add the four parts.`,
      },
      qs: [
        (r) => {
          const A = [r.nz(-6, 7), r.nz(-8, 8), r.nz(-9, 9)], B = [r.nz(-6, 7), r.nz(-8, 8), r.nz(-9, 9)]; if (A[0] < 0) A[0] = -A[0]; if (B[0] < 0) B[0] = -B[0]; const sub = r.bool(), C = A.map((a, i) => (sub ? a - B[i] : a + B[i]));
          if (C[0] === 0) return null;
          return {
            q: R`Simplify $(${poly(A)})${sub ? "-" : "+"}(${poly(B)})$.`, a: pA(C), form: "simple", v: (x) => f.polyV(A, x) + (sub ? -1 : 1) * f.polyV(B, x), hint: sub ? R`The minus changes the sign of every term in the second group.` : R`Join the $x^2$ terms, the $x$ terms and the numbers.`,
            why: [sub ? R`Change every sign in the second group: $${poly(A)}${poly(B.map((b) => -b)).replace(/^(?!-)/, "+")}$.` : R`Drop the parentheses and group like terms.`, R`$x^2$: $${A[0]}${sg(sub ? -B[0] : B[0])}=${C[0]}$. $x$: $${A[1]}${sg(sub ? -B[1] : B[1])}=${C[1]}$. Numbers: $${A[2]}${sg(sub ? -B[2] : B[2])}=${C[2]}$.`, R`The result is $${poly(C)}$.`],
          };
        },
        (r) => {
          const k = r.nz(-5, 6), K = Math.abs(k) === 1 ? 3 * k : k, e = r.int(1, 2), B = [r.int(1, 6), r.nz(-7, 7), r.nz(-9, 9)], C = B.map((b) => K * b).concat(Array(e).fill(0));
          return {
            q: R`Multiply $${K}${e === 1 ? "x" : "x^2"}(${poly(B)})$.`, a: pA(C), form: "expanded", v: (x) => K * x ** e * f.polyV(B, x), hint: R`Multiply each of the three terms. Add exponents.`,
            why: [R`Multiply $${K}${e === 1 ? "x" : "x^2"}$ by each term. Numbers multiply, and the exponents of $x$ add.`, R`The terms are $${poly([C[0]].concat(Array(2 + e).fill(0)))}$, $${poly([C[1]].concat(Array(1 + e).fill(0)))}$ and $${poly([C[2]].concat(Array(e).fill(0)))}$.`, R`Together: $${poly(C)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), b = r.nz(-8, 8), c = r.int(1, 4), d = r.nz(-8, 8), C = f.polyMul([a, b], [c, d]); if (C[1] === 0) return null; const M = (n) => String(n).replace("-", "−"), T = (n) => (n === 1 ? "x" : n === -1 ? "−x" : M(n) + "x");
          return {
            q: R`Multiply $(${poly([a, b])})(${poly([c, d])})$.`, a: pA(C), form: "expanded", v: (x) => (a * x + b) * (c * x + d), hint: R`There are four products: first, outer, inner, last.`,
            why: [R`First $${poly([a * c, 0, 0])}$, outer $${poly([a * d, 0])}$, inner $${poly([b * c, 0])}$, last $${b * d}$.`, R`Join the middle terms: $${poly([a * d, 0])}${b * c > 0 ? "+" : ""}${poly([b * c, 0])}=${poly([C[1], 0])}$.`, R`The result is $${poly(C)}$.`],
            whyfig: area([T(a), M(b)], [T(c), M(d)], [[a * c === 1 ? "x^2" : a * c + "x^2", T(b * c)], [T(a * d), M(b * d)]]),
          };
        },
        (r) => {
          const a = r.int(1, 5), b = r.nz(-9, 9), C = [a * a, 2 * a * b, b * b];
          return {
            lv: 2, q: R`Expand $(${poly([a, b])})^2$.`, a: pA(C), form: "expanded", v: (x) => (a * x + b) ** 2, hint: R`Squaring means multiplying it by itself. There will be three terms.`,
            why: [R`Use $(p+q)^2=p^2+2pq+q^2$ with $p=${poly([a, 0])}$ and $q=${b}$.`, R`$p^2=${poly([a * a, 0, 0])}$, $2pq=${poly([2 * a * b, 0])}$, $q^2=${b * b}$.`, R`The result is $${poly(C)}$.`],
          };
        },
        (r) => {
          const t = r.bool(), a = r.int(1, 7), b = r.int(2, 9), n = r.pick([20, 30, 40, 50, 60, 100, 200]), d = r.int(1, 4);
          return t ? {
            lv: 2, q: R`Multiply $(${poly([a, b])})(${poly([a, -b])})$.`, a: pA([a * a, 0, -b * b]), form: "expanded", v: (x) => a * x * (a * x) - b * b, hint: R`What happens to the two middle terms?`,
            why: [R`This is $(p+q)(p-q)$, where the middle terms $-${a * b}x$ and $+${a * b}x$ cancel.`, R`What is left is $p^2-q^2=${poly([a * a, 0, 0])}-${b * b}$.`],
          } : {
            lv: 2, q: R`Use $(p+q)(p-q)=p^2-q^2$ to work out $${n + d}\times ${n - d}$.`, a: n * n - d * d, v: num.sum(() => n + d, 1, n - d), hint: R`Both numbers are $${d}$ away from $${n}$.`,
            why: [R`$${n + d}\times ${n - d}=(${n}+${d})(${n}-${d})$.`, R`$${n}^2-${d}^2=${n * n}-${d * d}=${n * n - d * d}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 3), b = r.nz(-5, 5), B = [r.int(1, 3), r.nz(-5, 5), r.nz(-6, 6)], C = f.polyMul([a, b], B);
          return {
            lv: 2, q: R`Multiply $(${poly([a, b])})(${poly(B)})$.`, a: pA(C), form: "expanded", v: (x) => (a * x + b) * f.polyV(B, x), hint: R`Multiply the second group by $${poly([a, 0])}$, then by $${b}$, then add.`,
            why: [R`Times $${poly([a, 0])}$: $${poly(B.map((t) => a * t).concat(0))}$.`, R`Times $${b}$: $${poly(B.map((t) => b * t))}$.`, R`Add like terms: $${poly(C)}$.`],
          };
        },
        (r) => {
          const p = r.int(3, 9), q = r.int(3, 9), s = r.int(1, 2), hx = r.bool();
          const lab = fig.draw(300, 150, [P.rect(60, 12, 170, 108, { c: 1, fill: true }), `<rect x="110" y="42" width="${hx ? 56 : 70}" height="${hx ? 56 : 44}" class="s hole k2" stroke-width="2"/>`, P.text(145, 134, hx ? `x + ${p}` : `2x + ${p}`, {}), P.text(240, 66, `x + ${q}`, { anchor: "start" }), P.text(hx ? 138 : 145, 108, "x", { size: 13 }), ...(hx ? [P.text(176, 70, "x", { size: 13 })] : [P.text(190, 64, `${q}`, { size: 13 })])], "Rectangle with a smaller piece removed");
          const G = hx ? (x) => (x + p) * (x + q) - x * x : (x) => (2 * x + p) * (x + q) - q * x, CC = hx ? [p + q, p * q] : [2, 2 * q + p - q, p * q];
          return {
            lv: 3, q: R`A small ${hx ? "square" : "rectangle"} is cut out of the big rectangle. Write the shaded area as a simplified polynomial.`, a: pA(CC), form: "expanded", v: G, fig: lab, hint: R`Big area minus small area. Expand the big one first.`,
            why: [hx ? R`Big: $(x+${p})(x+${q})=x^2+${p + q}x+${p * q}$.` : R`Big: $(2x+${p})(x+${q})=2x^2+${2 * q + p}x+${p * q}$.`, hx ? R`Small: $x^2$.` : R`Small: $x\times ${q}=${q}x$.`, R`Subtract: $${poly(CC)}$.`],
          };
        },
        (r) => {
          let a, b, k; do { a = r.nz(-7, 7); b = r.nz(-7, 7); } while (a + b === 0); const t = r.bool();
          return t ? {
            lv: 3, q: R`If $(x${sg(a)})(x+k)=${poly([1, a + b, a * b])}$ for all $x$, what is $k$?`, a: b, v: (() => { for (let z = -60; z <= 60; z++) if ([1, 2, 5].every((x) => (x + a) * (x + z) === x * x + (a + b) * x + a * b)) return z; })(), hint: R`Compare the plain numbers on both sides.`,
            why: [R`The plain number on the left is $${a}\times k$, and on the right it is $${a * b}$.`, R`So $k=${a * b}\div ${par(a)}=${b}$.`, R`Check the $x$ terms: $${a}${sg(b)}=${a + b}$.`],
          } : {
            lv: 3, q: R`Simplify $(x${sg(a)})^2-(x${sg(b)})(x${sg(-b)})$.`, a: pA([2 * a, a * a + b * b]), form: "expanded", v: (x) => (x + a) ** 2 - (x + b) * (x - b), hint: R`Expand each part, and keep the second one in parentheses.`,
            why: [R`First part: $${poly([1, 2 * a, a * a])}$.`, R`Second part: $x^2-${b * b}$.`, R`Subtract, changing both signs: $${poly([1, 2 * a, a * a])}-x^2+${b * b}=${poly([2 * a, a * a + b * b])}$.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    factoring: {
      guide: {
        ideas: [
          R`**Factoring** is multiplying in reverse: $x^2+5x+6=(x+2)(x+3)$.`,
          R`**Common factor:** take out the biggest thing that divides every term: $6x^2+9x=3x(2x+3)$.`,
          R`**Trinomial** $x^2+bx+c$: find two numbers that **multiply to $c$** and **add to $b$**.`,
          R`**Difference of squares:** $a^2-b^2=(a+b)(a-b)$. A sum such as $x^2+9$ does not factor with real numbers.`,
          R`**Perfect square:** $a^2+2ab+b^2=(a+b)^2$.`,
        ],
        approach: [
          R`Always take out a common factor first.`,
          R`Two terms: is it a difference of squares?`,
          R`Three terms: find the number pair. For $ax^2+bx+c$, find two numbers that multiply to $ac$ and add to $b$, split the middle term, and group.`,
          R`Four terms: group them in pairs.`,
          R`Check whether any factor can be factored again, then multiply back to check.`,
        ],
        ex: [
          { q: R`Factor $2x^2+7x-15$.`, s: [R`$ac=2\times(-15)=-30$. Two numbers that multiply to $-30$ and add to $7$: $10$ and $-3$.`, R`Split: $2x^2+10x-3x-15=2x(x+5)-3(x+5)$.`, R`Take out $(x+5)$.`], a: R`$(x+5)(2x-3)$` },
          { q: R`Factor $3x^3-12x$ completely.`, s: [R`Common factor: $3x(x^2-4)$.`, R`Difference of squares: $x^2-4=(x+2)(x-2)$.`], a: R`$3x(x+2)(x-2)$` },
        ],
        traps: [
          R`Signs: if $c$ is positive, both numbers have the sign of $b$. If $c$ is negative, their signs differ.`,
          R`$x^2+16$ is not $(x+4)^2$ or $(x+4)(x-4)$.`,
          R`Don't stop early. $2(x^2-9)$ still factors.`,
        ],
        fig: area(["x", "3"], ["x", "2"], [["x^2", "3x"], ["2x", "6"]]),
        figcap: R`$x^2+5x+6$ as a rectangle with sides $x+3$ and $x+2$.`,
      },
      qs: [
        (r) => {
          const g = r.int(2, 9), e = r.int(1, 2); let a, b; do { a = r.int(2, 7); b = r.nz(-9, 9); } while (gcd(a, b) > 1); const T = (k, n) => poly([k].concat(Array(n).fill(0)));
          return {
            q: R`Fill in the boxes, taking out the **greatest** common factor: $${poly([g * a, g * b].concat(Array(e).fill(0)))}=A\,(B)$.`, a: [pA([g].concat(Array(e).fill(0))), pA([a, b])], labels: ["A", "B"], show: R`$${T(g, e)}(${poly([a, b])})$`, v: MQ.same(`(${pA([g].concat(Array(e).fill(0)))})*(${pA([a, b])})`, pA([g * a, g * b].concat(Array(e).fill(0)))) && gcd(g * a, g * b) === g, hint: R`What is the biggest number dividing both $${g * a}$ and $${Math.abs(g * b)}$? Which power of $x$ is in both terms?`,
            why: [R`The numbers share $${g}$, and both terms contain $${e === 1 ? "x" : "x^2"}$. So the greatest common factor is $${T(g, e)}$.`, R`Divide each term by it: $${T(a, 1)}$ and $${b}$.`, R`The result is $${T(g, e)}(${poly([a, b])})$.`],
          };
        },
        (r) => {
          const p = r.int(1, 9), q = r.int(1, 9), s = r.bool() ? 1 : -1, a = s * p, b = s * q, C = [1, a + b, a * b];
          return {
            q: R`Factor $${poly(C)}$.`, a: a === b ? `(${pA([1, a])})^2` : `(${pA([1, a])})(${pA([1, b])})`, form: "factored", v: (x) => x * x + (a + b) * x + a * b, hint: R`Find two numbers that multiply to $${a * b}$ and add to $${a + b}$.`,
            why: [R`You need two numbers that multiply to $${a * b}$ and add to $${a + b}$.`, R`The product is positive, so they have the same sign, and the sum is ${s > 0 ? "positive" : "negative"}. They are $${a}$ and $${b}$.`, R`The factors are $(${poly([1, a])})(${poly([1, b])})$.`],
          };
        },
        (r) => {
          let a, b; do { a = r.int(1, 10); b = -r.int(1, 10); } while (a + b === 0); const C = [1, a + b, a * b];
          return {
            q: R`Factor $${poly(C)}$.`, a: `(${pA([1, a])})(${pA([1, b])})`, form: "factored", v: (x) => x * x + (a + b) * x + a * b, hint: R`The last number is negative, so the two numbers have different signs.`,
            why: [R`You need two numbers that multiply to $${a * b}$ and add to $${a + b}$. Their signs must differ.`, R`$${a}\times(${b})=${a * b}$ and $${a}+(${b})=${a + b}$.`, R`The factors are $(${poly([1, a])})(${poly([1, b])})$.`],
          };
        },
        (r) => {
          let a, b; do { a = r.int(1, 7); b = r.int(2, 11); } while (gcd(a, b) > 1); const sq = r.bool(0.35), s = r.bool() ? 1 : -1;
          return sq ? {
            lv: 2, q: R`Factor $${poly([a * a, 2 * a * b * s, b * b])}$.`, a: `(${pA([a, s * b])})^2`, form: "factored", v: (x) => a * a * x * x + 2 * a * b * s * x + b * b, hint: R`The first and last terms are perfect squares.`,
            why: [R`$${poly([a * a, 0, 0])}=(${poly([a, 0])})^2$ and $${b * b}=${b}^2$.`, R`The middle term is $2\times ${poly([a, 0])}\times ${b}=${poly([2 * a * b, 0])}$${s < 0 ? ", with a minus" : ""}, so this is a perfect square.`, R`It is $(${poly([a, s * b])})^2$.`],
          } : {
            lv: 2, q: R`Factor $${poly([a * a, 0, -b * b])}$.`, a: `(${pA([a, b])})(${pA([a, -b])})`, form: "factored", v: (x) => a * a * x * x - b * b, hint: R`Both terms are perfect squares, with a minus between them.`,
            why: [R`This is a difference of squares: $${poly([a * a, 0, 0])}=(${poly([a, 0])})^2$ and $${b * b}=${b}^2$.`, R`$p^2-q^2=(p+q)(p-q)$ gives $(${poly([a, b])})(${poly([a, -b])})$.`],
          };
        },
        (r) => {
          let a, b, c, d; do { a = r.int(2, 5); b = r.nz(-7, 7); c = r.int(1, 3); d = r.nz(-7, 7); } while (gcd(a, b) > 1 || gcd(c, d) > 1 || a * d + b * c === 0 || (a === c && b === d)); const C = f.polyMul([a, b], [c, d]), m = a * d, n = b * c;
          return {
            lv: 2, q: R`Factor $${poly(C)}$.`, a: `(${pA([a, b])})(${pA([c, d])})`, form: "factored", v: (x) => f.polyV(C, x), hint: R`Find two numbers that multiply to $${C[0]}\times ${par(C[2])}=${C[0] * C[2]}$ and add to $${C[1]}$.`,
            why: [R`$ac=${C[0] * C[2]}$. The numbers $${m}$ and $${n}$ multiply to that and add to $${C[1]}$.`, R`Split the middle term and group: $(${poly([a * c, m, 0])})+(${poly([n, b * d])})=${poly([a, 0])}(${poly([c, d])})${b === 1 ? "+" : b === -1 ? "-" : sg(b)}(${poly([c, d])})$.`, R`Take out $(${poly([c, d])})$: $(${poly([a, b])})(${poly([c, d])})$.`],
          };
        },
        (r) => {
          const g = r.int(2, 6), e = r.int(0, 1), sq = r.bool(); let a, b; do { a = r.nz(-7, 7); b = sq ? -a : r.nz(-7, 7); } while (!sq && a + b === 0); const C = [g, g * (a + b), g * a * b].concat(Array(e).fill(0)), G = pA([g].concat(Array(e).fill(0))), GT = poly([g].concat(Array(e).fill(0)));
          return {
            lv: 3, q: R`Factor completely: $${poly(C)}$. (Take out the greatest common factor first.)`, a: a === b ? `${G}(${pA([1, a])})^2` : `${G}(${pA([1, a])})(${pA([1, b])})`, form: "factored", v: (x) => f.polyV(C, x), hint: R`Every term is divisible by $${GT}$.`,
            why: [R`Common factor first: $${GT}(${poly([1, a + b, a * b])})$.`, sq ? R`What is left is a difference of squares: $x^2-${a * a}$.` : R`Now find two numbers that multiply to $${a * b}$ and add to $${a + b}$: $${a}$ and $${b}$.`, R`The result is $${GT}(${poly([1, a])})(${poly([1, b])})$.`],
          };
        },
        (r) => {
          let a, b, c; do { a = r.int(1, 4); b = r.nz(-7, 7); c = r.nz(-7, 7); } while (gcd(a, b) > 1 || (c < 0 && f.sq(-c)[1] === 1)); const C = [a, b, a * c, b * c];
          return {
            lv: 3, q: R`Factor $${poly(C)}$ by grouping.`, a: `(${pA([a, b])})(x^2${c < 0 ? c : "+" + c})`, form: "factored", v: (x) => f.polyV(C, x), hint: R`Take a common factor out of the first two terms, and out of the last two.`,
            why: [R`First two terms: $${poly([a, b, 0, 0])}=x^2(${poly([a, b])})$.`, R`Last two terms: $${poly([a * c, b * c])}=${c}(${poly([a, b])})$.`, R`Both contain $(${poly([a, b])})$, so the result is $(${poly([a, b])})(x^2${sg(c)})$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), b = r.int(2, 9), c = r.int(1, 3), t = r.bool();
          if (t) { const k = r.int(2, 11), s = r.bool() ? 1 : -1, p = r.int(1, 3); return { lv: 3, q: R`Which number $c$ makes $${poly([p * p, 2 * p * k * s, 0])}+c$ a perfect square?`, a: k * k, v: (() => { for (let z = 1; z < 400; z++) if ((2 * p * k) ** 2 === 4 * p * p * z) return z; })(), hint: R`A perfect square looks like $(${p === 1 ? "" : p}x${s > 0 ? "+" : "-"}q)^2$. What must $q$ be?`, why: [R`$(${p === 1 ? "" : p}x${s > 0 ? "+" : "-"}q)^2$ has middle term $${s > 0 ? "" : "-"}${2 * p}qx$.`, R`That must be $${2 * p * k * s}x$, so $q=${k}$.`, R`$c=q^2=${k * k}$.`] }; }
          const C = f.polyMul([c, a], [1, b]), W = fig.draw(300, 128, [P.rect(60, 10, 150, 84, { c: 1, fill: true }), P.text(135, 52, `area ${c === 1 ? "" : c}x^2 + ${C[1]}x + ${C[2]}`, { size: 12.5 }), P.text(218, 52, `x + ${b}`, { anchor: "start" }), P.text(135, 109, "?", {})], "Rectangle with its area and width given");
          return {
            lv: 3, q: R`A rectangle has area $${poly(C)}$ and width $x+${b}$. Write its length as an expression in $x$.`, a: pA([c, a]), form: "simple", v: (x) => f.polyV(C, x) / (x + b), fig: W, hint: R`Factor the area. One factor is already known.`,
            why: [R`Area is length times width, so $${poly(C)}=(x+${b})\times$ length.`, R`The length must start with $${poly([c, 0])}$ to give $${poly([c, 0, 0])}$, and end with $${C[2]}\div ${b}=${a}$.`, R`Length $=${poly([c, a])}$. Check the middle term: $${c * b}x+${a}x=${C[1]}x$.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    quadratics: {
      guide: {
        ideas: [
          R`A **quadratic equation** can be written $ax^2+bx+c=0$ with $a\ne0$. It has $2$, $1$ or $0$ real solutions.`,
          R`**Zero product rule:** if $A\times B=0$ then $A=0$ or $B=0$. This is why we factor.`,
          R`If $x^2=k$ with $k>0$, then $x=\sqrt k$ **or** $x=-\sqrt k$.`,
          R`**Quadratic formula:** $x=\dfrac{-b\pm\sqrt{b^2-4ac}}{2a}$. It always works.`,
          R`The **discriminant** $b^2-4ac$ counts real solutions: positive gives $2$, zero gives $1$, negative gives $0$.`,
        ],
        approach: [
          R`Move everything to one side so the other side is $0$.`,
          R`No $x$ term? Get the square alone and take both roots.`,
          R`Otherwise try factoring, and set each factor equal to $0$.`,
          R`If it won't factor, use the formula. Simplify the root.`,
          R`Type both answers with a comma between them, like 3, -2. In a word problem, throw out answers that make no sense.`,
        ],
        ex: [
          { q: R`Solve $x^2=2x+15$.`, s: [R`Make one side $0$: $x^2-2x-15=0$.`, R`Factor: $(x-5)(x+3)=0$.`, R`$x-5=0$ or $x+3=0$.`], a: R`$x=5$ or $x=-3$` },
          { q: R`Solve $x^2-4x+1=0$.`, s: [R`$b^2-4ac=16-4=12$, and $\sqrt{12}=2\sqrt3$.`, R`$x=\dfrac{4\pm2\sqrt3}{2}=2\pm\sqrt3$.`], a: R`$2+\sqrt3,\ 2-\sqrt3$` },
        ],
        traps: [
          R`Don't divide both sides by $x$. From $x^2=5x$ that loses the solution $x=0$.`,
          R`The factor $(x+3)$ gives $x=-3$. The sign changes.`,
          R`Factoring only helps when the other side is $0$. $(x-1)(x-2)=6$ does not mean $x-1=6$.`,
        ],
        fig: grid({ x: [-5, 7], y: [-17, 6], step: [1, 4], fns: [{ f: (x) => x * x - 2 * x - 15 }], pts: [[-3, 0, "−3", { dx: -14 }], [5, 0, "5", { dx: 12 }]] }),
        figcap: R`The solutions of $x^2-2x-15=0$ are where the graph meets the $x$-axis.`,
      },
      qs: [
        (r) => {
          const k = r.int(0, 2), n = r.int(2, 12), a = r.nz(-8, 8), c = r.int(2, 5); let m; do { m = r.int(2, 60); } while (f.sq(m)[1] === 1);
          if (k === 0) return { q: R`Solve $${c}x^2=${c * n * n}$. (Give all solutions, separated by a comma.)`, set: [n, -n], v: [Math.sqrt(n * n), -Math.sqrt(n * n)], hint: R`Get $x^2$ alone first.`, why: [R`Divide by $${c}$: $x^2=${n * n}$.`, R`Two numbers have this square: $x=${n}$ and $x=-${n}$.`] };
          if (k === 1) return { q: R`Solve $(${poly([1, a])})^2=${n * n}$. (Give all solutions, separated by a comma.)`, set: [n - a, -n - a], v: [root((x) => x + a - n, -50, 50), root((x) => x + a + n, -50, 50)], hint: R`Take the square root of both sides. There are two.`, why: [R`Take both square roots: $${poly([1, a])}=${n}$ or $${poly([1, a])}=-${n}$.`, R`${a > 0 ? "Subtract" : "Add"} $${Math.abs(a)}$: $x=${n - a}$ or $x=${-n - a}$.`] };
          return { q: R`Solve $x^2-${m}=0$. Give all solutions exactly, in simplest form (type sqrt for a root).`, set: [f.rootA(m), "-" + f.rootA(m)], exact: true, v: [Math.sqrt(m), -Math.sqrt(m)], hint: R`Get $x^2$ alone, then take both roots.`, why: [R`$x^2=${m}$, so $x=\pm\sqrt{${m}}$.`, f.sq(m)[0] > 1 ? R`$\sqrt{${m}}=\sqrt{${f.sq(m)[0] ** 2}\times ${f.sq(m)[1]}}=${f.root(m)}$, so $x=\pm ${f.root(m)}$.` : R`$${m}$ has no square factor, so this is the simplest form.`] };
        },
        (r) => {
          const a = r.int(2, 5); let b; do { b = r.nz(-9, 9); } while (gcd(a, b) > 1); const c = r.nz(-8, 8), z = r.bool(0.35);
          return {
            q: R`Solve $${z ? "x" : `(${poly([1, c])})`}(${poly([a, b])})=0$. (Give all solutions, separated by a comma.)`, set: [z ? 0 : -c, f.fr(-b, a)], v: [z ? 0 : lin((x) => x + c), lin((x) => a * x + b)], hint: R`A product is zero only when one of its factors is zero.`,
            why: [R`One of the factors must be $0$.`, z ? R`Either $x=0$, or $${poly([a, b])}=0$.` : R`Either $${poly([1, c])}=0$, so $x=${-c}$, or $${poly([a, b])}=0$.`, R`The second gives $${a}x=${-b}$, so $x=${f.frac(-b, a)}$.`],
          };
        },
        (r) => {
          let p, q; do { p = r.nz(-9, 9); q = r.nz(-9, 9); } while (p === q || p + q === 0); const b = -(p + q), c = p * q, mv = r.bool();
          return {
            q: mv ? R`Solve $x^2=${poly([-b, -c])}$. (Give all solutions, separated by a comma.)` : R`Solve $${poly([1, b, c])}=0$. (Give all solutions, separated by a comma.)`, set: [p, q], v: [(-b + Math.sqrt(b * b - 4 * c)) / 2, (-b - Math.sqrt(b * b - 4 * c)) / 2], hint: mv ? R`First make one side $0$.` : R`Find two numbers that multiply to $${c}$ and add to $${b}$.`,
            why: [...(mv ? [R`Move everything to the left: $${poly([1, b, c])}=0$.`] : []), R`Two numbers that multiply to $${c}$ and add to $${b}$ are $${-p}$ and $${-q}$, so $(${poly([1, -p])})(${poly([1, -q])})=0$.`, R`Set each factor to $0$: $x=${p}$ or $x=${q}$.`],
          };
        },
        (r) => {
          const p = r.int(-4, 1), q = p + r.int(1, 4) + (r.bool(0.2) ? 0 : 1), s = r.bool() ? 1 : -1, g = (x) => s * (x - p) * (x - q), C = [s, -s * (p + q), s * p * q], h = g((p + q) / 2);
          return {
            q: R`The graph shows $y=${poly(C)}$. Use it to solve $${poly(C)}=0$. (Give all solutions, separated by a comma.)`, set: [p, q], v: [(-C[1] + Math.sqrt(C[1] ** 2 - 4 * C[0] * C[2])) / (2 * C[0]), (-C[1] - Math.sqrt(C[1] ** 2 - 4 * C[0] * C[2])) / (2 * C[0])], fig: grid({ fns: [{ f: g }], y: s > 0 ? [Math.min(-3, Math.floor(h) - 1), 8] : [-8, Math.max(3, Math.ceil(h) + 1)] }), hint: R`The expression is $0$ where the height of the graph is $0$.`,
            why: [R`$y=0$ means the graph is on the $x$-axis.`, R`It meets the axis at $x=${p}$ and $x=${q}$.`, R`Check $x=${p}$: $${s < 0 ? "-" : ""}(${p})^2${C[1] ? `${C[1] < 0 ? "-" : "+"}${Math.abs(C[1]) === 1 ? "" : Math.abs(C[1])}(${p})` : ""}${C[2] ? sg(C[2]) : ""}=0$.`],
          };
        },
        (r) => {
          let a, b, d; do { a = r.int(2, 5); b = r.nz(-7, 7); d = r.nz(-6, 6); } while (gcd(a, b) > 1 || a * d + b === 0); const C = [a, a * d + b, b * d], rr = [-d, f.fr(-b, a)], D = C[1] ** 2 - 4 * C[0] * C[2], z = C[2];
          return {
            lv: 2, q: R`Solve $${poly([C[0], C[1], 0])}=${-z}$. (Give all solutions, separated by a comma.)`, set: rr, v: [(-C[1] + Math.sqrt(D)) / (2 * a), (-C[1] - Math.sqrt(D)) / (2 * a)], hint: R`Make one side $0$, then factor or use the formula.`,
            why: [R`Make one side $0$: $${poly(C)}=0$.`, R`Factor: $(${poly([1, d])})(${poly([a, b])})=0$.`, R`$x=${-d}$, or $${a}x=${-b}$ giving $x=${f.frac(-b, a)}$.`],
          };
        },
        (r) => {
          let a, b, c, D; do { a = r.int(1, 3); b = r.nz(-8, 8); c = r.nz(-6, 6); D = b * b - 4 * a * c; } while (D <= 0 || f.sq(D)[1] === 1 || gcd(gcd(a, b), c) > 1); const [k, m] = f.sq(D), S = [surd(-b, k, m, 2 * a, 1), surd(-b, k, m, 2 * a, -1)];
          return {
            lv: 2, q: R`Solve $${poly([a, b, c])}=0$ exactly. Give both solutions, separated by a comma (type sqrt for a root).`, set: S, exact: true, v: (() => { const g = (x) => a * x * x + b * x + c, m0 = -b / (2 * a); return [root(g, m0, m0 + 40), root(g, m0 - 40, m0)]; })(), hint: R`It doesn't factor with whole numbers. Use the quadratic formula.`,
            why: [R`$a=${a}$, $b=${b}$, $c=${c}$, so $b^2-4ac=${b * b}-4\times ${a}\times ${par(c)}=${D}$.`, R`$x=\dfrac{${-b}\pm\sqrt{${D}}}{${2 * a}}$` + (k > 1 ? R`, and $\sqrt{${D}}=${f.root(D)}$.` : "."), R`The solutions are $${MQ.tex(S[0])}$ and $${MQ.tex(S[1])}$, about $${((-b + Math.sqrt(D)) / (2 * a)).toFixed(2)}$ and $${((-b - Math.sqrt(D)) / (2 * a)).toFixed(2)}$.`],
          };
        },
        (r) => {
          const t = r.int(0, 2); let a, b, c, D; if (t === 1) { const p = r.int(1, 3), q = r.nz(-6, 6); a = p * p; b = 2 * p * q; c = q * q; D = 0; } else do { a = r.int(1, 4); b = r.nz(-8, 8); c = r.nz(-6, 8); D = b * b - 4 * a * c; } while (t === 0 ? D >= 0 : D <= 0);
          const g = (x) => a * x * x + b * x + c, vy = g(-b / (2 * a));
          return {
            lv: 2, q: R`How many real solutions does $${poly([a, b, c])}=0$ have?`, mc: [R`None`, R`Exactly one`, R`Two`], keep: true, ans: t, v: (Math.abs(vy) < 1e-9 ? 1 : vy > 0 ? 0 : 2) === t, hint: R`Work out $b^2-4ac$. Only its sign matters.`,
            why: [R`The discriminant is $b^2-4ac=(${b})^2-4\times ${a}\times ${par(c)}=${D}$.`, t === 0 ? R`It is negative, and a negative number has no real square root. There are no real solutions.` : t === 1 ? R`It is zero, so the $\pm$ part disappears. There is exactly one solution, $x=${f.frac(-b, 2 * a)}$.` : R`It is positive, so adding and subtracting the root give two different solutions.`],
          };
        },
        (r) => {
          const h = r.nz(-8, 8), k = r.nz(-15, 15), b = 2 * h, c = h * h + k;
          return {
            lv: 3, q: R`Complete the square: $${poly([1, b, c])}=(x+h)^2+k$. Find $h$ and $k$.`, a: [h, k], labels: ["h", "k"], v: (() => { const g = (x) => x * x + b * x + c, d = (g(1) - g(-1)) / 2; return [d / 2, g(-d / 2)]; })(), hint: R`Half of $${b}$ goes inside the square.`,
            why: [R`$(x+h)^2=x^2+2hx+h^2$, so $2h=${b}$ and $h=${h}$.`, R`$(${poly([1, h])})^2=${poly([1, b, h * h])}$, but we need $${c}$ at the end instead of $${h * h}$.`, R`So $k=${c}-${h * h}=${k}$.`],
          };
        },
        (r) => {
          const t = r.bool(), w = r.int(4, 14), k = r.int(2, 9), A = w * (w + k);
          if (t) return {
            lv: 3, q: R`A rectangle is ${k} m longer than it is wide. Its area is $${A}\text{ m}^2$. How many meters wide is it?`, a: w, v: (() => { for (let x = 1; ; x++) if (x * (x + k) === A) return x; })(), fig: fig.draw(290, 120, [P.rect(50, 10, 156, 80, { c: 1, fill: true }), P.text(128, 51, A + " m^2", {}), P.text(128, 105, `w + ${k}`, {}), P.text(216, 51, "w", { anchor: "start" })], "Rectangle with its area given"), hint: R`Width times length is the area. Write that with $w$.`,
            why: [R`$w(w+${k})=${A}$, so $w^2+${k}w-${A}=0$.`, R`Factor: $(w-${w})(w+${w + k})=0$, so $w=${w}$ or $w=-${w + k}$.`, R`A width can't be negative, so it is $${w}$ m.`],
          };
          const p = r.int(1, 3), q = p + r.int(1, 4), v0 = 5 * (p + q), H = 5 * p * q;
          return {
            lv: 3, q: R`A ball is thrown straight up. Its height after $t$ seconds is $${v0}t-5t^2$ meters. At which times is it $${H}$ m high? (Give all answers, separated by a comma.)`, set: [p, q], v: (() => { const o = []; for (let s = 0; s <= 100; s++) if (Math.abs(v0 * (s / 10) - 5 * (s / 10) ** 2 - H) < 1e-9) o.push(s / 10); return o; })(), hint: R`Set the height equal to $${H}$ and make one side $0$.`,
            why: [R`$${v0}t-5t^2=${H}$. Move everything to one side: $5t^2-${v0}t+${H}=0$.`, R`Divide by $5$: $t^2-${p + q}t+${p * q}=0$, which is $(${poly([1, -p], "t")})(${poly([1, -q], "t")})=0$.`, R`$t=${p}$ (on the way up) and $t=${q}$ (on the way down).`],
            whyfig: fig.plot({ x: [-0.5, p + q + 0.3], y: [0, (5 * (p + q) ** 2) / 4 + 6], w: 290, h: 190, step: [1, 10], fns: [{ f: (x) => v0 * x - 5 * x * x, from: 0, to: p + q }, { f: () => H, dash: true, c: 2, from: 0 }], pts: [[p, H, ""], [q, H, ""]] }),
          };
        },
      ],
    },
  });
})();
