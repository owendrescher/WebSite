/* Discrete Mathematics */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  const some = (r, pool, k = 4) => {
    let s;
    do { s = r.sample(pool, k); } while (s.every((x) => x[1]) || s.every((x) => !x[1]));
    return { multi: s.map((x) => [x[0], x[1]]), why: s.map((x) => x[2]) };
  };
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  const sum = (a) => a.reduce((x, y) => x + y, 0), prod = (a) => a.reduce((x, y) => x * y, 1);
  const C = f.binom, set = (a) => (a.length ? R`\{${a.join(",")}\}` : R`\varnothing`);
  const perms = (n, g) => { let c = 0; const p = [], u = []; const go = () => { if (p.length === n) { if (g(p)) c++; return; } for (let i = 0; i < n; i++) if (!u[i]) { u[i] = 1; p.push(i); go(); p.pop(); u[i] = 0; } }; go(); return c; };
  /* number of tuples in prod [0, m_i] satisfying g */
  const tuples = (ms, g) => { let c = 0; const t = []; const go = (i) => { if (i === ms.length) { if (g(t)) c++; return; } for (let x = 0; x <= ms[i]; x++) { t[i] = x; go(i + 1); } }; go(0); return c; };
  const ser = (a, b, N) => { const o = Array(N + 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { if (i + j <= N) o[i + j] += x * y; })); return o; };

  /* graphs: n vertices named A, B, ... with an edge list of index pairs */
  const L = "ABCDEFGHIJ", circ = (n) => Object.fromEntries(range(0, n - 1).map((i) => [L[i], [0.5 + 0.5 * Math.sin((2 * Math.PI * i) / n), 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)]]));
  const draw = (n, E, pos, o) => fig.graph(pos || circ(n), E.map(([a, b, w]) => [L[a], L[b], w === undefined ? undefined : String(w)]), { w: 300, h: 220, alt: "Graph with edges " + E.map(([a, b, w]) => L[a] + L[b] + (w === undefined ? "" : " (" + w + ")")).join(", "), ...o });
  const deg = (n, E) => range(0, n - 1).map((v) => E.filter((e) => e[0] === v || e[1] === v).length);
  const comps = (n, E) => { const p = range(0, n - 1), fd = (x) => (p[x] === x ? x : (p[x] = fd(p[x]))); E.forEach(([a, b]) => { p[fd(a)] = fd(b); }); return new Set(p.map((_, i) => fd(i))).size; };
  const rgraph = (r, n, pr) => { const E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r.bool(pr)) E.push([i, j]); return E; };
  const colourings = (n, E, k) => { let c = 0; const t = []; const go = (i) => { if (i === n) { c++; return; } for (let x = 0; x < k; x++) if (!E.some(([a, b]) => (b === i && a < i && t[a] === x) || (a === i && b < i && t[b] === x))) { t[i] = x; go(i + 1); } }; go(0); return c; };
  const en = (E) => E.map(([a, b]) => L[a] + L[b]).join(", ");
  const GRID = { A: [0, 0.02], B: [0.5, 0.02], C: [1, 0.02], D: [0, 0.98], E: [0.5, 0.98], F: [1, 0.98] }, GE = [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5], [0, 4], [1, 5]];

  MQ.add("discrete", {
    /* ------------------------------------------------------------ */
    counting: {
      guide: {
        ideas: [
          R`**Product rule**: independent successive choices multiply. **Sum rule**: disjoint cases add. **Complement**: count everything and subtract the bad.`,
          R`Ordered selections of $k$ from $n$: $n^k$ with repetition, $\frac{n!}{(n-k)!}$ without. Unordered without repetition: $\binom nk=\frac{n!}{k!(n-k)!}$.`,
          R`Unordered **with** repetition (stars and bars): $x_1+\dots+x_n=k$ has $\binom{n+k-1}{k}$ solutions in integers $x_i\ge0$.`,
          R`Arrangements of a word with repeated letters: $\frac{n!}{n_1!\,n_2!\cdots}$. Round tables: $(n-1)!$ seatings up to rotation.`,
        ],
        approach: [
          R`Ask two questions: does order matter, and may items repeat?`,
          R`“At least one”: use the complement. “Together”: glue items into a block. “Apart”: place the others first, then use the gaps, or subtract.`,
          R`For stars and bars with lower bounds $x_i\ge m_i$, hand out the minimums first and distribute the rest.`,
          R`Test your method on a tiny case you can list by hand.`,
        ],
        ex: {
          q: R`How many arrangements of the letters of LEVEL are there, and how many keep the two E's apart?`,
          s: [R`Five letters with L twice and E twice: $\frac{5!}{2!\,2!}=30$.`, R`E's together: treat EE as one letter. Then there are $4$ symbols with L twice: $\frac{4!}{2!}=12$.`, R`Apart: $30-12=18$.`],
          a: R`$30$ in total, $18$ with the E's apart`,
        },
        traps: [
          R`Picking “one woman, then anyone else” counts a committee once for every woman in it.`,
          R`Two equal-sized **unlabelled** groups: divide by $2!$. Labelled teams: don't.`,
          R`Stars and bars counts identical objects. Distinct objects into $n$ boxes is $n^k$.`,
        ],
        fig: fig.draw(320, 70, [...[0, 1, 3, 4, 5, 8].map((i) => P.text(30 + i * 32, 30, "★", { size: 20, c: 1 })), ...[2, 6, 7].map((i) => P.line(30 + i * 32, 12, 30 + i * 32, 48, { c: 2, w: 3 }))], "Two stars, bar, three stars, bar, bar, one star"),
        figcap: R`Stars and bars: $2+3+0+1=6$. Six stars and three bars, $\binom93=84$ patterns.`,
      },
      qs: [
        (r) => {
          const l = r.int(1, 3), d = r.int(2, 4), rep = r.bool(), A = rep ? 26 ** l * 10 ** d : prod(range(0, l - 1).map((i) => 26 - i)) * prod(range(0, d - 1).map((i) => 10 - i));
          const lf = rep ? `26^{${l}}`.replace("^{1}", "") : range(0, l - 1).map((i) => 26 - i).join(R`\cdot`), df = rep ? `10^{${d}}` : range(0, d - 1).map((i) => 10 - i).join(R`\cdot`);
          let v = 1;
          for (let i = 0; i < l; i++) v *= rep ? 26 : 26 - i;
          let cnt = 0;
          for (let i = 0; i < 10 ** d; i++) if (rep || new Set(String(i).padStart(d, "0")).size === d) cnt++;
          return { q: R`A code is $${l}$ capital letter${l > 1 ? "s" : ""} (A to Z) followed by $${d}$ digits, ${rep ? "repeats allowed" : "with no letter and no digit used twice"}. How many codes are there?`, a: A, v: v * cnt, form: "any", hint: R`Fill the places one at a time and multiply.`, why: [R`Letters: $${lf}$ ways. ${rep ? "Each place is free." : "Each new place has one option fewer."}`, R`Digits: $${df}$.`, R`Multiply: $${lf}\cdot${df}=${A}$.`] };
        },
        (r) => {
          const m = r.int(4, 7), w = r.int(3, 6), k = r.int(3, 5), ty = r.int(0, 2), j = r.int(1, Math.min(w - 1, k - 1));
          const ok = ty === 0 ? (x) => x === j : ty === 1 ? (x) => x >= 1 : (x) => x >= 1 && x < k;
          let v = 0;
          for (let s = 0; s < 1 << (m + w); s++) { let a = 0, b = 0; for (let i = 0; i < m + w; i++) if ((s >> i) & 1) i < w ? a++ : b++; if (a + b === k && ok(a)) v++; }
          const A = ty === 0 ? C(w, j) * C(m, k - j) : ty === 1 ? C(m + w, k) - C(m, k) : C(m + w, k) - C(m, k) - C(w, k);
          return {
            q: R`A committee of $${k}$ is chosen from $${m}$ teachers and $${w}$ students. How many committees have ${ty === 0 ? `exactly $${j}$ student${j > 1 ? "s" : ""}` : ty === 1 ? "at least one student" : "at least one teacher and at least one student"}?`, a: A, v, form: "any",
            hint: ty === 0 ? R`Choose the students, then the teachers.` : R`Count all committees and subtract the ones you don't want.`,
            why: ty === 0 ? [R`Choose the students: $\binom{${w}}{${j}}=${C(w, j)}$. Choose the other $${k - j}$ from the teachers: $\binom{${m}}{${k - j}}=${C(m, k - j)}$.`, R`Multiply: $${C(w, j)}\cdot${C(m, k - j)}=${A}$.`] : [R`All committees: $\binom{${m + w}}{${k}}=${C(m + w, k)}$.`, R`Without a student: $\binom{${m}}{${k}}=${C(m, k)}$.${ty === 2 ? R` Without a teacher: $\binom{${w}}{${k}}=${C(w, k)}$.` : ""}`, R`Subtract: $${A}$. (Picking one student first and then anyone would count a committee once per student in it.)`],
          };
        },
        (r) => {
          const w = r.pick(["BANANA", "SUCCESS", "PEPPER", "COFFEE", "BALLOON", "TATTOO", "LETTER", "CABBAGE", "BUBBLE", "ALGEBRA", "COMMITTEE", "SEVENTEEN"]), m = {};
          [...w].forEach((c) => { m[c] = (m[c] || 0) + 1; });
          const n = w.length, rp = Object.entries(m).filter((x) => x[1] > 1), A = f.fact(n) / prod(rp.map((x) => f.fact(x[1]))), memo = {};
          const go = (c) => { const k = c.join(); if (memo[k] !== undefined) return memo[k]; if (c.every((x) => !x)) return 1; let s = 0; c.forEach((x, i) => { if (x) { const d = c.slice(); d[i]--; s += go(d); } }); return (memo[k] = s); };
          return { q: R`How many different arrangements do the letters of ${w} have?`, a: A, v: go(Object.values(m)), form: "any", hint: R`Start from $${n}!$ and divide by the rearrangements of identical letters.`, why: [R`There are $${n}$ letters, with ${rp.map((x) => `${x[0]} used $${x[1]}$ times`).join(" and ")}.`, R`Swapping identical letters changes nothing, so divide: $\frac{${n}!}{${rp.map((x) => x[1] + "!").join(R`\,`)}}=${A}$.`] };
        },
        (r) => {
          const n = r.int(5, 7), k = r.int(0, 4), g = [
            [R`stand in a row with two particular people next to each other`, (p) => Math.abs(p.indexOf(0) - p.indexOf(1)) === 1, 2 * f.fact(n - 1), [R`Glue the two into a block: $${n - 1}$ objects, $${n - 1}!=${f.fact(n - 1)}$ orders.`, R`The block has $2$ internal orders: $2\cdot${f.fact(n - 1)}=${2 * f.fact(n - 1)}$.`]],
            [R`stand in a row with two particular people not next to each other`, (p) => Math.abs(p.indexOf(0) - p.indexOf(1)) !== 1, f.fact(n) - 2 * f.fact(n - 1), [R`All orders: $${n}!=${f.fact(n)}$. Together (glued block): $2\cdot${n - 1}!=${2 * f.fact(n - 1)}$.`, R`Apart: $${f.fact(n)}-${2 * f.fact(n - 1)}=${f.fact(n) - 2 * f.fact(n - 1)}$.`]],
            [R`sit at a round table, where seatings that differ by a rotation count as the same`, (p) => p[0] === 0, f.fact(n - 1), [R`Fix one person's seat to remove the rotations.`, R`The other $${n - 1}$ people can sit in $${n - 1}!=${f.fact(n - 1)}$ ways.`]],
            [R`stand in a row with three particular people in three consecutive places`, (p) => { const q = [0, 1, 2].map((x) => p.indexOf(x)); return Math.max(...q) - Math.min(...q) === 2; }, 6 * f.fact(n - 2), [R`Glue the three into a block: $${n - 2}$ objects, $${n - 2}!=${f.fact(n - 2)}$ orders.`, R`The block has $3!=6$ internal orders: $6\cdot${f.fact(n - 2)}=${6 * f.fact(n - 2)}$.`]],
            [R`stand in a row with Ann somewhere to the left of Bob (not necessarily next to him)`, (p) => p.indexOf(0) < p.indexOf(1), f.fact(n) / 2, [R`Swapping Ann and Bob pairs each order where Ann is left of Bob with one where she isn't.`, R`So exactly half of the $${n}!=${f.fact(n)}$ orders work: $${f.fact(n) / 2}$.`]],
          ][k];
          return { lv: 2, q: R`In how many ways can $${n}$ people ${g[0]}?`, a: g[2], v: perms(n, g[1]), form: "any", why: g[3], hint: [R`Treat the two as a single block.`, R`Count all orders and remove those where they are together.`, R`Fix one person's seat.`, R`Treat the three as one block.`, R`Use symmetry between Ann and Bob.`][k] };
        },
        (r) => {
          const n = r.int(3, 4), lo = range(1, n).map(() => r.int(0, 2)), k = sum(lo) + r.int(3, 8), left = k - sum(lo), A = C(left + n - 1, n - 1);
          return {
            lv: 2, q: R`How many integer solutions does $${range(1, n).map((i) => "x_" + i).join("+")}=${k}$ have with $${lo.map((m, i) => `x_${i + 1}\\ge${m}`).join(R`,\ `)}$?`, a: A, v: tuples(range(1, n).map(() => k), (t) => sum(t) === k && t.every((x, i) => x >= lo[i])), form: "any",
            hint: R`Give each variable its minimum first. What is left to distribute?`,
            why: [sum(lo) ? R`Put $x_i=m_i+y_i$ with $y_i\ge0$. The minimums use up $${sum(lo)}$, so $${range(1, n).map((i) => "y_" + i).join("+")}=${left}$.` : R`All variables are only required to be $\ge0$.`, R`Stars and bars: $${left}$ stars and $${n - 1}$ bars, $\binom{${left + n - 1}}{${n - 1}}=${A}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 4), k = r.int(n, 6);
          return {
            lv: 2, q: R`$${k}$ balls go into $${n}$ boxes labelled $1$ to $${n}$. Count the outcomes when the balls are (i) all different, (ii) identical, (iii) identical with no box left empty.`,
            a: [n ** k, C(n + k - 1, k), C(k - 1, n - 1)], labels: [R`\text{(i)}`, R`\text{(ii)}`, R`\text{(iii)}`], form: "any",
            v: [tuples(range(1, k).map(() => n - 1), () => true), tuples(range(1, n).map(() => k), (t) => sum(t) === k), tuples(range(1, n).map(() => k), (t) => sum(t) === k && t.every((x) => x))],
            hint: R`For different balls, choose a box for each ball. For identical balls, only the numbers in the boxes matter.`,
            why: [R`(i) Each ball picks one of $${n}$ boxes: $${n}^{${k}}=${n ** k}$.`, R`(ii) Only the counts matter: stars and bars gives $\binom{${n + k - 1}}{${n - 1}}=${C(n + k - 1, k)}$.`, R`(iii) Put one ball in each box, then distribute $${k - n}$ freely: $\binom{${k - 1}}{${n - 1}}=${C(k - 1, n - 1)}$.`],
          };
        },
        (r) => {
          const a = r.int(4, 7), b = r.int(3, 5), p = r.int(1, a - 1), q = r.int(1, b - 1), T = C(a + b, a), thru = C(p + q, p) * C(a + b - p - q, a - p);
          const D = range(0, a).map(() => []);
          for (let x = 0; x <= a; x++) for (let y = 0; y <= b; y++) D[x][y] = x === p && y === q ? 0 : x + y === 0 ? 1 : (x ? D[x - 1][y] : 0) + (y ? D[x][y - 1] : 0);
          return {
            lv: 2, q: R`Paths go from $(0,0)$ to $(${a},${b})$ with unit steps right or up. How many avoid the point $(${p},${q})$?`, a: T - thru, v: D[a][b], form: "any",
            fig: fig.draw(40 + a * 34, 40 + b * 34, [...range(0, a).map((x) => P.line(20 + 34 * x, 20, 20 + 34 * x, 20 + 34 * b, { w: 1 })), ...range(0, b).map((y) => P.line(20, 20 + 34 * y, 20 + 34 * a, 20 + 34 * y, { w: 1 })), P.dot(20, 20 + 34 * b, "", { c: 1, r: 5 }), P.dot(20 + 34 * a, 20, "", { c: 1, r: 5 }), P.dot(20 + 34 * p, 20 + 34 * (b - q), "", { c: 2, r: 6 })], "Grid with a blocked point"),
            hint: R`Count all paths and subtract the ones through the point.`,
            why: [R`A path is a choice of which $${a}$ of the $${a + b}$ steps go right: $\binom{${a + b}}{${a}}=${T}$.`, R`Through $(${p},${q})$: $\binom{${p + q}}{${p}}\cdot\binom{${a + b - p - q}}{${a - p}}=${C(p + q, p)}\cdot${C(a + b - p - q, a - p)}=${thru}$.`, R`Avoiding it: $${T}-${thru}=${T - thru}$.`],
          };
        },
        (r) => {
          const s = r.int(2, 3), g = r.int(2, s === 3 ? 3 : 4), n = s * g, lab = f.fact(n) / f.fact(s) ** g, A = lab / f.fact(g);
          const go = (m) => (m === 0 ? 1 : C(m - 1, s - 1) * go(m - s));
          return { lv: 3, q: R`In how many ways can $${n}$ people be split into $${g}$ unnamed groups of $${s}$?`, a: A, v: go(n), form: "any", hint: R`First pretend the groups have names, then remove the names.`, why: [R`With named groups: $\frac{${n}!}{(${s}!)^{${g}}}=${lab}$.`, R`Each unnamed split was counted once per naming of its $${g}$ groups, $${g}!=${f.fact(g)}$ times.`, R`$\frac{${lab}}{${f.fact(g)}}=${A}$.`] };
        },
        {
          lv: 3, q: R`Write a proof by bijection: a nonempty finite set $S$ has as many subsets of even size as of odd size.`,
          hint: R`Fix an element $s\in S$ and add it or remove it.`,
          proof: {
            model: [R`Fix $s\in S$. For $A\subseteq S$ let $\varphi(A)=A\setminus\{s\}$ if $s\in A$, and $\varphi(A)=A\cup\{s\}$ if $s\notin A$.`, R`The sizes of $A$ and $\varphi(A)$ differ by exactly $1$, so $\varphi$ sends even-size subsets to odd-size ones and vice versa.`, R`Applying $\varphi$ twice returns $A$, so $\varphi$ is its own inverse.`, R`Hence $\varphi$ restricts to a bijection between the even-size and the odd-size subsets, and the two families have the same number of members.`],
            rubric: [R`Uses that $S$ is nonempty to fix an element`, R`Defines the map on every subset`, R`Shows that it changes parity`, R`Shows that it is invertible, for example by $\varphi\circ\varphi=\mathrm{id}$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    binom: {
      guide: {
        ideas: [
          R`**Binomial theorem**: $(x+y)^n=\displaystyle\sum_{k=0}^n\binom nk x^{n-k}y^k$.`,
          R`**Pascal**: $\binom nk=\binom{n-1}{k-1}+\binom{n-1}k$. **Symmetry**: $\binom nk=\binom n{n-k}$. **Absorption**: $k\binom nk=n\binom{n-1}{k-1}$.`,
          R`Sums: $\sum_k\binom nk=2^n$, $\ \sum_k(-1)^k\binom nk=0$ for $n\ge1$, $\ \sum_{i=r}^n\binom ir=\binom{n+1}{r+1}$ (hockey stick), $\ \sum_k\binom mk\binom n{r-k}=\binom{m+n}r$ (Vandermonde).`,
          R`**Multinomial**: the coefficient of $x^ay^bz^c$ in $(x+y+z)^n$ is $\frac{n!}{a!\,b!\,c!}$, where $a+b+c=n$.`,
        ],
        approach: [
          R`For one coefficient, write the general term $\binom nk(\text{first})^{n-k}(\text{second})^k$, find the $k$ that gives the right power, then evaluate.`,
          R`Keep coefficients and signs inside the brackets: $(-3y)^2=9y^2$.`,
          R`To evaluate a sum, look for the binomial theorem at special values: $\sum\binom nk a^k=(1+a)^n$. A factor $k$ suggests absorption or differentiating.`,
          R`To prove an identity combinatorially, find one set that each side counts.`,
        ],
        ex: {
          q: R`Find the coefficient of $x^3$ in $(2x-5)^5$.`,
          s: [R`General term: $\binom5k(2x)^{5-k}(-5)^k$.`, R`$x^3$ needs $k=2$.`, R`$\binom52\cdot2^3\cdot(-5)^2=10\cdot8\cdot25=2000$.`],
          a: R`$2000$`,
        },
        traps: [
          R`The coefficient of $x^3$ in $(2x-5)^5$ is not $\binom53$ alone. The $2$ and the $-5$ are raised to powers too.`,
          R`$\binom nk$ with $k$ counting the second term or the first: either works, but stay consistent.`,
          R`“Coefficient” is the number, “term” includes the variables.`,
        ],
        fig: fig.draw(320, 178, range(0, 5).flatMap((n) => range(0, n).map((k) => P.text(160 + (k - n / 2) * 46, 18 + n * 28, C(n, k), { size: 15, c: (n === 4 && (k === 1 || k === 2)) || (n === 5 && k === 2) ? 2 : undefined }))), "Pascal's triangle, rows 0 to 5"),
        figcap: R`Each entry is the sum of the two above it: $4+6=10$ is $\binom41+\binom42=\binom52$.`,
      },
      qs: [
        (r) => {
          const n = r.int(4, 7), a = r.int(1, 4), b = r.nz(-5, 5), k = r.int(1, n - 1), A = C(n, k) * a ** (n - k) * b ** k;
          let p = [1];
          for (let i = 0; i < n; i++) p = f.polyMul(p, [a, b]);
          return { q: R`Find the coefficient of $${k === n - 1 ? "x" : `x^{${n - k}}`}$ in $(${f.poly([a, b])})^{${n}}$.`, a: A, v: p[k], hint: R`Write the term that contains $\binom{${n}}k(${f.co(a)}x)^{${n}-k}(${b})^k$ and choose $k$.`, why: [R`The general term is $\binom{${n}}k(${f.co(a)}x)^{${n}-k}(${b})^k$.`, R`The power $x^{${n - k}}$ needs $k=${k}$.`, R`$\binom{${n}}{${k}}\cdot${a}^{${n - k}}\cdot(${b})^{${k}}=${C(n, k)}\cdot${a ** (n - k)}\cdot${f.par(b ** k)}=${A}$.`] };
        },
        (r) => {
          let p, q, n, c, k;
          do { p = r.int(1, 3); q = r.int(1, 3); n = r.int(4, 9); c = r.nz(-3, 3); k = (p * n) / (p + q); } while (!Number.isInteger(k) || k === 0 || k === n || (p === q && n < 6));
          const A = C(n, k) * c ** k, N = p * n, pl = {};
          let cur = { 0: 1 };
          for (let i = 0; i < n; i++) { const nx = {}; Object.entries(cur).forEach(([e, v]) => { nx[+e + p] = (nx[+e + p] || 0) + v; nx[+e - q] = (nx[+e - q] || 0) + v * c; }); cur = nx; }
          const x = (e) => (e === 1 ? "x" : `x^{${e}}`);
          return { lv: 2, q: R`Find the constant term in the expansion of $\left(${x(p)}${c < 0 ? "-" : "+"}\dfrac{${Math.abs(c)}}{${x(q)}}\right)^{${n}}$.`, a: A, v: cur[0], hint: R`In the general term, set the total power of $x$ to $0$.`, why: [R`The general term is $\binom{${n}}k(${x(p)})^{${n}-k}\left(${c}\,x^{-${q}}\right)^k$, with power $${p === 1 ? "" : p}(${n}-k)-${q === 1 ? "" : q}k=${N}-${p + q}k$.`, R`It is $0$ when $k=${k}$.`, R`$\binom{${n}}{${k}}(${c})^{${k}}=${C(n, k)}\cdot${f.par(c ** k)}=${A}$.`] };
        },
        (r) => {
          const n = r.int(5, 9), a = r.pick([2, 3, 4, -2, -3, -4]), ty = r.int(0, 1);
          return ty
            ? { lv: 2, q: R`Evaluate $\displaystyle\sum_{k=0}^{${n}}\binom{${n}}k(${a})^k$.`, a: (1 + a) ** n, v: num.sum((k) => C(n, k) * a ** k, 0, n), form: "any", hint: R`It is $(x+y)^{${n}}$ for which $x$ and $y$?`, why: [R`By the binomial theorem with $x=1$, $y=${a}$, the sum is $(1${f.sg(a)})^{${n}}$.`, R`$(${1 + a})^{${n}}=${(1 + a) ** n}$.`] }
            : { lv: 2, q: R`Evaluate $\displaystyle\sum_{k=0}^{${n}}k\binom{${n}}k$.`, a: n * 2 ** (n - 1), v: num.sum((k) => k * C(n, k), 0, n), form: "any", hint: R`Use $k\binom nk=n\binom{n-1}{k-1}$, or differentiate $(1+x)^n$ and put $x=1$.`, why: [R`Absorption: $k\binom{${n}}k=${n}\binom{${n - 1}}{k-1}$.`, R`So the sum is $${n}\sum_j\binom{${n - 1}}j=${n}\cdot2^{${n - 1}}=${n * 2 ** (n - 1)}$.`, R`It counts the teams with a captain chosen from $${n}$ people.`] };
        },
        (r) => {
          const c = r.pick([
            [R`\sum_k\binom mk\binom n{r-k}`, R`Choosing $r$ people from $m$ women and $n$ men`, R`Choosing $r$ women and $r$ men`, R`Choosing $r$ people from $m$ women or $r$ from $n$ men`, R`Pairing $r$ women with $r$ men`, R`Sort the choices by $k$, the number of women: $\binom mk$ ways for the women and $\binom n{r-k}$ for the men. Total: $\binom{m+n}r$.`],
            [R`\sum_{k=1}^n k\binom nk`, R`Choosing a nonempty team from $n$ people, and a captain on the team`, R`Choosing a team from $n$ people, and a captain who may be anyone`, R`Arranging a team from $n$ people in a row`, R`Choosing two disjoint teams from $n$ people`, R`For a team of size $k$ there are $\binom nk$ teams and $k$ possible captains. Choosing the captain first gives $n2^{n-1}$.`],
            [R`\binom nk\binom kj`, R`Choosing $k$ people from $n$ and then $j$ leaders among them`, R`Choosing $k$ people and $j$ others from $n$`, R`Choosing $k+j$ people from $n$`, R`Choosing $k$ people from $n$, then $j$ leaders from all $n$`, R`$\binom nk$ chooses the team and $\binom kj$ chooses the leaders inside it. Choosing leaders first gives $\binom nj\binom{n-j}{k-j}$.`],
            [R`\sum_{k=0}^n\binom nk2^k`, R`Ternary strings (digits $0,1,2$) of length $n$`, R`Binary strings of length $2n$`, R`Subsets of a $2n$-element set`, R`Ternary strings of length $n$ with exactly two zeros`, R`Choose the $k$ places that are not $0$, then fill each with $1$ or $2$: $\binom nk2^k$. In total $3^n$.`],
            [R`\sum_{k=0}^n\binom nk^2`, R`Choosing $n$ people from $n$ women and $n$ men`, R`Choosing two disjoint teams from $n$ people`, R`Choosing any team from $2n$ people`, R`Choosing a man and a woman from each of $n$ couples`, R`$\binom nk^2=\binom nk\binom n{n-k}$: $k$ women and $n-k$ men, so $n$ people out of $2n$. Total $\binom{2n}n$.`],
            [R`\sum_{i=r}^n\binom ir`, R`Choosing $r+1$ numbers from $\{1,\dots,n+1\}$`, R`Choosing $r$ numbers from $\{1,\dots,n\}$`, R`Choosing at least $r$ numbers from $\{1,\dots,n\}$`, R`Choosing $r$ numbers from $\{1,\dots,n\}$ with repetition`, R`If the largest chosen number is $i+1$, the other $r$ come from the $i$ smaller numbers: $\binom ir$. Total $\binom{n+1}{r+1}$.`],
          ]);
          return { lv: 2, q: R`What does $\displaystyle ${c[0]}$ count?`, mc: c.slice(1, 5), hint: R`Read the sum as “split into cases by the index” and each product as successive choices.`, why: [c[5], R`The other options can be ruled out by trying small values such as $n=2$.`] };
        },
        (r) => {
          const k = r.int(2, 4), n = k + r.int(4, 8), A = C(n + 1, k + 1);
          return { lv: 2, q: R`Evaluate $\binom{${k}}{${k}}+\binom{${k + 1}}{${k}}+\binom{${k + 2}}{${k}}+\dots+\binom{${n}}{${k}}$.`, a: A, v: num.sum((i) => C(i, k), k, n), form: "any", hint: R`Write $\binom{${k}}{${k}}$ as $\binom{${k + 1}}{${k + 1}}$ and combine with Pascal's rule repeatedly.`, why: [R`$\binom{${k}}{${k}}=\binom{${k + 1}}{${k + 1}}$, and $\binom{${k + 1}}{${k + 1}}+\binom{${k + 1}}{${k}}=\binom{${k + 2}}{${k + 1}}$ by Pascal's rule.`, R`The sum keeps collapsing this way, ending at $\binom{${n}}{${k + 1}}+\binom{${n}}{${k}}=\binom{${n + 1}}{${k + 1}}$.`, R`$\binom{${n + 1}}{${k + 1}}=${A}$.`] };
        },
        (r) => {
          const e = [r.int(1, 3), r.int(1, 3), r.int(1, 2)], n = sum(e), c = [r.pick([1, 2]), r.pick([-1, 1, -2, 3]), r.pick([1, -1, 2])];
          const M = f.fact(n) / prod(e.map(f.fact)), A = M * prod(e.map((x, i) => c[i] ** x));
          let v = 0;
          tuples(range(1, n).map(() => 2), (t) => { if (e.every((x, i) => t.filter((y) => y === i).length === x)) v += prod(t.map((y) => c[y])); return false; });
          const pw = (b, x) => b + (x > 1 ? `^${x}` : "");
          return { lv: 2, q: R`Find the coefficient of $${pw("x", e[0])}${pw("y", e[1])}${pw("z", e[2])}$ in $(${f.lc(c, ["x", "y", "z"])})^{${n}}$.`, a: A, v, hint: R`Decide which of the $${n}$ brackets supply $x$, which $y$ and which $z$.`, why: [R`The number of ways to choose the brackets is $\frac{${n}!}{${e.map((x) => x + "!").join(R`\,`)}}=${M}$.`, R`Each choice contributes $${c.map((x, i) => `(${x})^{${e[i]}}`).join("")}=${prod(e.map((x, i) => c[i] ** x))}$.`, R`Coefficient: $${A}$.`] };
        },
        {
          lv: 2, q: R`Order this counting proof of $\binom nk=\binom{n-1}{k-1}+\binom{n-1}k$ for $1\le k<n$.`,
          order: [R`Let $S$ be a set with $n$ elements. It has $\binom nk$ subsets of size $k$.`, R`Fix one element $s\in S$, and split these subsets by whether they contain $s$.`, R`Those that contain $s$ have $k-1$ more elements from the other $n-1$, so there are $\binom{n-1}{k-1}$. Those that don't number $\binom{n-1}k$.`, R`The two kinds are disjoint and cover everything, so adding them counts every $k$-subset exactly once.`, R`Both counts are of the same family, so $\binom nk=\binom{n-1}{k-1}+\binom{n-1}k$.`],
          why: [R`First say what is being counted. Then introduce $s$, since the split is defined by it.`, R`The two counts need the split. Adding them needs the observation that the cases are disjoint and exhaustive.`, R`The identity is the final comparison of the two counts.`],
        },
        (r) => {
          const pool = [
            [R`$\binom{2n}2=2\binom n2+n^2$`, (n) => [C(2 * n, 2), 2 * C(n, 2) + n * n], R`$\binom{2n}2=2\binom n2+n^2$: a pair from two groups of $n$ is inside one group or has one from each. True.`],
            [R`$\sum_{k}\binom n{2k}=2^{n-1}$`, (n) => [num.sum((k) => C(n, 2 * k), 0, n), 2 ** (n - 1)], R`$\sum_k\binom n{2k}=2^{n-1}$: half of all subsets have even size. True.`],
            [R`$\binom nk=\frac nk\binom{n-1}k$`, (n) => [C(n, 2), (n / 2) * C(n - 1, 2)], R`$\binom nk=\frac nk\binom{n-1}k$ is wrong: the correct version is $\frac nk\binom{n-1}{k-1}$. Test $n=3$, $k=2$: $3\ne\frac32$.`],
            [R`$\sum_k\binom nk2^k=4^n$`, (n) => [num.sum((k) => C(n, k) * 2 ** k, 0, n), 4 ** n], R`$\sum_k\binom nk2^k=(1+2)^n=3^n$, not $4^n$.`],
            [R`$\sum_k(-1)^k\binom nk2^k=(-1)^n$`, (n) => [num.sum((k) => (-1) ** k * C(n, k) * 2 ** k, 0, n), (-1) ** n], R`$\sum_k(-1)^k\binom nk2^k=(1-2)^n=(-1)^n$. True.`],
            [R`$\binom{2n}n=2\binom{2n-1}n$`, (n) => [C(2 * n, n), 2 * C(2 * n - 1, n)], R`$\binom{2n}n=\binom{2n-1}{n-1}+\binom{2n-1}n$, and these two are equal by symmetry. True.`],
            [R`$\sum_k\binom nk^2=\binom{2n}2$`, (n) => [num.sum((k) => C(n, k) ** 2, 0, n), C(2 * n, 2)], R`$\sum_k\binom nk^2=\binom{2n}n$ by Vandermonde, not $\binom{2n}2$. They differ already at $n=3$: $20$ and $15$.`],
            [R`$\sum_{k}k^2\binom nk=n^22^{n-1}$`, (n) => [num.sum((k) => k * k * C(n, k), 0, n), n * n * 2 ** (n - 1)], R`$\sum_kk^2\binom nk=n(n+1)2^{n-2}$. At $n=3$ the sum is $3+12+9=24$, not $36$. False.`],
          ];
          const T = (g) => [3, 4, 5, 6].every((n) => { const [a, b] = g(n); return Math.abs(a - b) < 1e-9; });
          return { lv: 2, q: R`Which identities hold for all $n\ge3$ (and all $1\le k\le n$ if $k$ is free)?`, hint: R`Test $n=3$, then justify the survivors by a theorem or a counting argument.`, ...some(r, pool.map((p) => [p[0], T(p[1]), p[2]])) };
        },
        {
          lv: 3, q: R`Write a counting proof of $\displaystyle\sum_{k=1}^n k\binom nk=n\,2^{n-1}$.`,
          hint: R`Count pairs (team, captain) with the captain on the team, in two ways.`,
          proof: {
            model: [R`Count the pairs $(T,c)$ where $T$ is a subset of a set of $n$ people and $c\in T$.`, R`By size of $T$: there are $\binom nk$ teams of size $k$, each with $k$ choices of $c$. The total is $\sum_{k=1}^nk\binom nk$.`, R`By captain: there are $n$ choices of $c$. The rest of $T$ is any subset of the other $n-1$ people, $2^{n-1}$ choices. The total is $n2^{n-1}$.`, R`Both expressions count the same set of pairs, so they are equal.`],
            rubric: [R`States exactly what set is being counted`, R`Derives the left side by sorting by team size`, R`Derives the right side by choosing the captain first`, R`Concludes equality because both count the same set`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    pie: {
      guide: {
        ideas: [
          R`**Inclusion-exclusion**: $|A\cup B|=|A|+|B|-|A\cap B|$. For three sets, add singles, subtract pairs, add the triple. In general the signs alternate.`,
          R`Elements in none of $A_1,\dots,A_m$: $|U|-\sum|A_i|+\sum|A_i\cap A_j|-\cdots$. Let $A_i$ be the $i$th **bad** property.`,
          R`**Derangements** (no fixed points): $D_n=n!\displaystyle\sum_{k=0}^n\frac{(-1)^k}{k!}$, the nearest integer to $n!/e$. $D_2,D_3,D_4,D_5=1,2,9,44$.`,
          R`**Pigeonhole**: if $m$ objects go into $k$ boxes, some box gets at least $\lceil m/k\rceil$.`,
        ],
        approach: [
          R`Name the bad properties $A_i$, and compute $|A_i|$, $|A_i\cap A_j|$, and so on. Often they depend only on how many sets are intersected.`,
          R`Multiples: $\left\lfloor\frac Nd\right\rfloor$ numbers up to $N$ are divisible by $d$, and divisible by $a$ and $b$ means divisible by $\lcm(a,b)$.`,
          R`Pigeonhole proofs: decide what the objects are, and design fewer boxes so that two objects in one box give what you want.`,
          R`“How many guarantee ...”: find the largest collection that avoids it, then add $1$.`,
        ],
        ex: {
          q: R`How many integers from $1$ to $100$ are divisible by neither $4$ nor $6$?`,
          s: [R`Divisible by $4$: $25$. By $6$: $16$. By both, meaning by $\lcm(4,6)=12$: $8$.`, R`By at least one: $25+16-8=33$.`, R`By neither: $100-33=67$.`],
          a: R`$67$`,
        },
        traps: [
          R`Divisible by $4$ and $6$ is divisible by $12$, not by $24$.`,
          R`“At least two of the three” is not $|A\cap B|+|A\cap C|+|B\cap C|$: that counts the triple overlap three times.`,
          R`The pigeonhole principle says some box is crowded. It doesn't say which, or that others are not.`,
        ],
        fig: fig.draw(320, 200, [P.circle(125, 75, 58, { c: 1 }), P.circle(195, 75, 58, { c: 2 }), P.circle(160, 132, 58, { c: 3 }), P.text(58, 34, "A", { c: 1 }), P.text(262, 34, "B", { c: 2 }), P.text(230, 180, "C", { c: 3 }), P.text(98, 62, "1"), P.text(222, 62, "1"), P.text(160, 166, "1"), P.text(160, 52, "2"), P.text(117, 112, "2"), P.text(203, 112, "2"), P.text(160, 94, "3")], "Three overlapping sets, regions labelled by how often |A|+|B|+|C| counts them"),
        figcap: R`How often $|A|+|B|+|C|$ counts each region. The corrections bring every count to $1$.`,
      },
      qs: [
        (r) => {
          const reg = range(0, 7).map(() => r.int(2, 15)), S = (m) => sum(reg.filter((_, i) => m(i))), a = S((i) => i & 1), b = S((i) => i & 2), c = S((i) => i & 4), ab = S((i) => (i & 3) === 3), ac = S((i) => (i & 5) === 5), bc = S((i) => (i & 6) === 6), t = reg[7], U = sum(reg), ty = r.int(0, 2);
          const bits = (i) => (i & 1) + ((i >> 1) & 1) + ((i >> 2) & 1), un = a + b + c - ab - ac - bc + t;
          const A = [U - un, ab + ac + bc - 2 * t, a + b + c - 2 * (ab + ac + bc) + 3 * t][ty], v = S((i) => bits(i) === (ty === 0 ? 0 : ty === 2 ? 1 : 9) || (ty === 1 && bits(i) >= 2));
          return {
            q: R`Of $${U}$ students, $${a}$ take Art, $${b}$ Biology, $${c}$ Chemistry; $${ab}$ take A and B, $${ac}$ A and C, $${bc}$ B and C; $${t}$ take all three. How many take ${["none of them", "at least two of them", "exactly one of them"][ty]}?`, a: A, v,
            hint: R`Fill in a Venn diagram from the middle outward, or use inclusion-exclusion.`,
            why: ty === 0 ? [R`At least one: $${a}+${b}+${c}-${ab}-${ac}-${bc}+${t}=${un}$.`, R`None: $${U}-${un}=${A}$.`] : ty === 1 ? [R`Adding the pair counts, $${ab}+${ac}+${bc}=${ab + ac + bc}$, counts the $${t}$ in all three $3$ times instead of once.`, R`Remove two copies: $${ab + ac + bc}-2\cdot${t}=${A}$.`] : [R`Exactly two: $(${ab}+${ac}+${bc})-3\cdot${t}=${ab + ac + bc - 3 * t}$. Exactly three: $${t}$.`, R`$${a}+${b}+${c}=${a + b + c}$ counts those once for one subject, twice for two, three times for three.`, R`Exactly one: $${a + b + c}-2\cdot${ab + ac + bc - 3 * t}-3\cdot${t}=${A}$.`],
          };
        },
        (r) => {
          let a, b, c;
          do { [a, b, c] = r.sample([2, 3, 4, 5, 6, 7, 9, 10], 3).sort((x, y) => x - y); } while (b % a === 0 || c % a === 0 || c % b === 0);
          const N = r.int(8, 40) * 10, q = (d) => Math.floor(N / d), l = f.lcm, ab = l(a, b), ac = l(a, c), bc = l(b, c), abc = l(ab, c), none = r.bool(), un = q(a) + q(b) + q(c) - q(ab) - q(ac) - q(bc) + q(abc);
          let v = 0;
          for (let i = 1; i <= N; i++) if ((i % a === 0 || i % b === 0 || i % c === 0) !== none) v++;
          return { lv: 2, q: R`How many integers from $1$ to $${N}$ are divisible by ${none ? "none" : "at least one"} of $${a}$, $${b}$, $${c}$?`, a: none ? N - un : un, v, hint: R`Intersections use least common multiples.`, why: [R`Singles: $${q(a)}+${q(b)}+${q(c)}=${q(a) + q(b) + q(c)}$.`, R`Pairs use $\lcm$: $${ab},${ac},${bc}$, giving $${q(ab)}+${q(ac)}+${q(bc)}=${q(ab) + q(ac) + q(bc)}$. All three: $\lcm=${abc}$, giving $${q(abc)}$.`, R`At least one: $${q(a) + q(b) + q(c)}-${q(ab) + q(ac) + q(bc)}+${q(abc)}=${un}$.${none ? R` None: $${N}-${un}=${N - un}$.` : ""}`] };
        },
        (r) => {
          const n = r.int(4, 7), k = r.int(0, n - 2), D = (m) => Math.round(sum(range(0, m).map((j) => ((j % 2 ? -1 : 1) * f.fact(m)) / f.fact(j))));
          return { lv: 2, q: R`$${n}$ people put their names in a hat and each draws one name. In how many ways can it happen that ${k === 0 ? "nobody draws their own name" : k === 1 ? "exactly one person draws their own name" : `exactly $${k}$ people draw their own names`}?`, a: C(n, k) * D(n - k), v: perms(n, (p) => p.filter((x, i) => x === i).length === k), form: "any", hint: k ? R`Choose who gets their own name, then derange the rest.` : R`This is the derangement number $D_{${n}}$.`, why: [...(k ? [R`Choose the $${k}$ who draw themselves: $\binom{${n}}{${k}}=${C(n, k)}$. The other $${n - k}$ must all miss.`] : []), R`Inclusion-exclusion on fixed points: $D_{${n - k}}=${n - k}!\left(${range(0, n - k).map((j) => (j === 0 ? "1" : (j % 2 ? "-" : "+") + (j === 1 ? "1" : R`\frac1{${f.fact(j)}}`))).join("")}\right)=${D(n - k)}$.`, ...(k ? [R`Multiply: $${C(n, k)}\cdot${D(n - k)}=${C(n, k) * D(n - k)}$.`] : [])] };
        },
        (r) => {
          let m, n, k;
          do { m = r.int(3, 6); k = 3; n = r.int(m + 2, 3 * m - 2); } while (n > 2 * m + 1);
          const T = C(n + 2, 2), b1 = C(n - m - 1 + 2, 2), two = n - 2 * (m + 1) >= 0 ? C(n - 2 * (m + 1) + 2, 2) : 0, A = T - 3 * b1 + 3 * two;
          return { lv: 2, q: R`How many integer solutions does $x+y+z=${n}$ have with $0\le x,y,z\le${m}$?`, a: A, v: tuples([m, m, m], (t) => sum(t) === n), hint: R`Ignore the upper bound first. Then let $A_1$ be “$x\ge${m + 1}$”, and similarly for $y,z$.`, why: [R`Without the upper bound: $\binom{${n + 2}}2=${T}$.`, R`If $x\ge${m + 1}$, replace $x$ by $x-${m + 1}$: the sum becomes $${n - m - 1}$, so $\binom{${n - m + 1}}2=${b1}$. There are three such sets.`, R`Two variables $\ge${m + 1}$ leaves $${n - 2 * m - 2}$, ${two ? R`so $\binom{${n - 2 * m}}2=${two}$ for each of $3$ pairs` : "which is negative, so there are none"}. Total: $${T}-3\cdot${b1}${two ? R`+3\cdot${two}` : ""}=${A}$.`] };
        },
        (r) => {
          const k = r.int(3, 5), c = range(1, k).map(() => r.int(2, 12)), t = r.int(3, 5);
          if (c.every((x) => x < t)) c[0] = t + 3;
          const A = sum(c.map((x) => Math.min(x, t - 1))) + 1, nm = ["red", "blue", "green", "white", "black"];
          let best = 0;
          tuples(c, (x) => { if (x.every((y) => y < t) && sum(x) > best) best = sum(x); return false; });
          return { lv: 2, q: R`A drawer holds ${c.map((x, i) => `$${x}$ ${nm[i]}`).join(", ")} socks. In the dark, how many must you take to be sure of $${t}$ of the same colour?`, a: A, v: best + 1, hint: R`What is the most you could take without having $${t}$ of one colour?`, why: [R`Worst case: take at most $${t - 1}$ of each colour, limited by the supply: $${c.map((x) => Math.min(x, t - 1)).join("+")}=${A - 1}$ socks with no $${t}$ alike.`, R`One more sock forces $${t}$ of some colour, so the answer is $${A}$.`] };
        },
        (r) => {
          const n = r.int(6, 30), c = r.pick([
            [R`two of them are consecutive integers`, R`$\{1,2\},\{3,4\},\dots,\{${2 * n - 1},${2 * n}\}$`, R`$\{1,${2 * n}\},\{2,${2 * n - 1}\},\dots,\{${n},${n + 1}\}$`, R`$\{1,\dots,${n}\}$ and $\{${n + 1},\dots,${2 * n}\}$`, R`One box for each possible difference $1,\dots,${2 * n - 1}$`, R`Two numbers in the same box $\{2i-1,2i\}$ are consecutive.`],
            [R`two of them add up to $${2 * n + 1}$`, R`$\{1,${2 * n}\},\{2,${2 * n - 1}\},\dots,\{${n},${n + 1}\}$`, R`$\{1,2\},\{3,4\},\dots,\{${2 * n - 1},${2 * n}\}$`, R`The even numbers and the odd numbers`, R`One box for each possible sum $3,\dots,${4 * n - 1}$`, R`Two numbers in the same box $\{i,${2 * n + 1}-i\}$ add up to $${2 * n + 1}$.`],
            [R`one of them divides another`, R`One box for each odd $m<${2 * n}$, holding $m,2m,4m,8m,\dots$`, R`$\{1,2\},\{3,4\},\dots,\{${2 * n - 1},${2 * n}\}$`, R`One box for each remainder mod $${n}$`, R`One box for each prime below $${2 * n}$`, R`Each number is $2^a m$ with $m$ odd. Two numbers with the same $m$ are $2^am$ and $2^bm$, and the smaller divides the larger.`],
          ]);
          return { lv: 2, q: R`You choose $${n + 1}$ different numbers from $\{1,2,\dots,${2 * n}\}$. Which boxes prove, by pigeonhole, that ${c[0]}?`, mc: c.slice(1, 5), hint: R`You need at most $${n}$ boxes that cover all the numbers, such that two numbers in one box do what you want.`, why: [R`These are exactly $${n}$ boxes covering $1,\dots,${2 * n}$, so $${n + 1}$ numbers put two in one box.`, c[5], R`The other choices either have too many boxes or don't give the required property.`] };
        },
        {
          lv: 2, q: R`At a party of $n\ge2$ people, friendship is mutual. Order this proof that two people have the same number of friends there.`,
          order: [R`Suppose for contradiction that all $n$ people have different numbers of friends.`, R`These are $n$ different numbers from $0$ to $n-1$, so each of the values $0,1,\dots,n-1$ occurs exactly once.`, R`So some person $P$ has $0$ friends and some person $Q\ne P$ has $n-1$ friends.`, R`$Q$ is a friend of everyone, including $P$, contradicting that $P$ has none.`],
          why: [R`The range $0$ to $n-1$ has $n$ values for $n$ people, so plain pigeonhole just fails. That is why the argument goes by contradiction.`, R`All different forces every value to be used, in particular both extremes.`, R`$0$ and $n-1$ can't both occur, which is the contradiction.`],
        },
        (r) => {
          const n = r.int(4, 7), k = r.int(2, 4), A = sum(range(0, k).map((j) => (j % 2 ? -1 : 1) * C(k, j) * (k - j) ** n));
          const ctx = r.pick([[`different tasks are given to $${k}$ workers`, "every worker gets at least one"], [`different toys are given to $${k}$ children`, "no child goes without"], [`people get off a lift at $${k}$ floors`, "someone gets off at every floor"]]);
          return { lv: 3, q: R`$${n}$ ${ctx[0]}. In how many ways can this happen so that ${ctx[1]}?`, a: A, v: tuples(range(1, n).map(() => k - 1), (t) => new Set(t).size === k), form: "any", hint: R`Let $A_i$ be the assignments that miss target $i$, and use inclusion-exclusion.`, why: [R`Without restriction: $${k}^{${n}}=${k ** n}$. If $j$ particular targets are missed, $(${k}-j)^{${n}}$ remain.`, R`Inclusion-exclusion: $${range(0, k - 1).map((j) => (j === 0 ? "" : j % 2 ? "-" : "+") + R`\binom{${k}}{${j}}${k - j}^{${n}}`).join("")}$.`, R`$=${range(0, k - 1).map((j) => (j === 0 ? "" : j % 2 ? "-" : "+") + C(k, j) * (k - j) ** n).join("")}=${A}$.`] };
        },
        {
          lv: 3, q: R`Write a proof: among any $5$ points in a square of side $1$ (boundary included), two are at distance at most $\frac{\sqrt2}2$.`,
          hint: R`Split the square into $4$ equal pieces.`,
          proof: {
            model: [R`Cut the unit square into four closed squares of side $\frac12$. Together they cover the whole square.`, R`There are $5$ points and $4$ small squares, so by the pigeonhole principle some small square contains at least two of the points. (A point on a shared edge is assigned to one of them.)`, R`Two points in a square of side $\frac12$ differ by at most $\frac12$ in each coordinate.`, R`So their distance is at most $\sqrt{\frac14+\frac14}=\frac{\sqrt2}2$.`],
            rubric: [R`Describes four boxes that cover the square`, R`Applies pigeonhole with $5>4$`, R`Bounds the distance inside a box by its diagonal, with a reason`, R`Deals with points on shared edges, or uses closed squares`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    recur: {
      guide: {
        ideas: [
          R`A recurrence gives $a_n$ from earlier terms. With enough initial values it determines the whole sequence.`,
          R`**Linear homogeneous**, $a_n=pa_{n-1}+qa_{n-2}$: try $a_n=x^n$ to get the **characteristic equation** $x^2=px+q$.`,
          R`Distinct roots $r,s$: $a_n=Ar^n+Bs^n$. Double root $r$: $a_n=(A+Bn)r^n$. Find $A,B$ from the initial values.`,
          R`**Non-homogeneous**, with an extra $g(n)$: general solution = homogeneous solution + one particular solution of the same shape as $g$. If that shape already solves the homogeneous equation, multiply it by $n$ (or $n^2$ for a double root).`,
          R`First order $a_n=ra_{n-1}+c$ with $r\ne1$: subtract the fixed point $L=\frac c{1-r}$ to get $a_n=(a_0-L)r^n+L$.`,
        ],
        approach: [
          R`To model a counting problem, sort the objects by how they start or end, and count each case with smaller $n$.`,
          R`To solve, write the characteristic equation, find the roots, write the general solution, then fit the initial values.`,
          R`Fit initial values **after** adding the particular solution.`,
          R`Check the formula against one more term computed from the recurrence.`,
        ],
        ex: {
          q: R`Solve $a_n=a_{n-1}+6a_{n-2}$ with $a_0=3$, $a_1=4$.`,
          s: [R`$x^2=x+6$ gives $(x-3)(x+2)=0$, so $a_n=A3^n+B(-2)^n$.`, R`$a_0$: $A+B=3$. $a_1$: $3A-2B=4$. So $A=2$, $B=1$.`, R`Check: $a_2=4+18=22$ and $2\cdot9+4=22$.`],
          a: R`$a_n=2\cdot3^n+(-2)^n$`,
        },
        traps: [
          R`With a double root, $Ar^n+Br^n$ is only one constant in disguise. You need the factor $n$.`,
          R`The signs: $a_n=5a_{n-1}-6a_{n-2}$ has characteristic equation $x^2-5x+6=0$.`,
          R`A second-order recurrence needs two initial values, also when setting up a counting model.`,
        ],
        fig: fig.draw(330, 110, [P.rect(10, 20, 150, 50, { w: 1.4 }), P.rect(10, 20, 25, 50, { c: 1, fill: true }), P.text(98, 45, "n − 1 left"), P.rect(170, 20, 150, 50, { w: 1.4 }), P.rect(170, 20, 50, 25, { c: 2, fill: true }), P.rect(170, 45, 50, 25, { c: 2, fill: true }), P.text(270, 45, "n − 2 left"), P.text(85, 90, "one upright domino"), P.text(245, 90, "two flat dominoes")], "Two ways to start a domino tiling of a 2 by n board"),
        figcap: R`A $2\times n$ board starts in one of two ways, so its domino tilings satisfy $a_n=a_{n-1}+a_{n-2}$.`,
      },
      qs: [
        (r) => {
          const p = r.nz(-3, 4), q = r.nz(-3, 4), a0 = r.int(-2, 4), a1 = r.nz(-3, 5), N = r.int(4, 6), a = [a0, a1];
          for (let n = 2; n <= N; n++) a[n] = p * a[n - 1] + q * a[n - 2];
          let v = 0;
          const M = [[p, q], [1, 0]];
          let X = [[1, 0], [0, 1]];
          for (let i = 1; i < N; i++) X = f.mmul(X, M);
          v = X[0][0] * a1 + X[0][1] * a0;
          return { q: R`$a_0=${a0}$, $a_1=${a1}$ and $a_n=${f.lc([p, q], ["a_{n-1}", "a_{n-2}"])}$ for $n\ge2$. Find $a_{${N}}$.`, a: a[N], v, hint: R`Compute $a_2$, $a_3$, and so on in order.`, why: [R`$a_2=${f.co(p)}${p === 1 ? "" : p === -1 ? "" : R`\cdot`}${f.par(a1)}${q < 0 ? "-" : "+"}${Math.abs(q) === 1 ? "" : Math.abs(q) + R`\cdot`}${f.par(a0)}=${a[2]}$.`, R`Continuing: $${range(3, N).map((n) => `a_{${n}}=${a[n]}`).join(R`,\ `)}$.`] };
        },
        (r) => {
          const c = r.pick([
            [R`binary strings of length $n$ with no two $1$s in a row`, R`a_n=a_{n-1}+a_{n-2}`, R`a_n=2a_{n-1}-a_{n-2}`, R`a_n=2a_{n-1}`, R`a_n=a_{n-1}+2a_{n-2}`, R`The string starts with $0$ (then any valid string of length $n-1$) or with $10$ (then any valid string of length $n-2$).`],
            [R`ways to climb $n$ stairs taking $1$, $2$ or $3$ at a time (order matters)`, R`a_n=a_{n-1}+a_{n-2}+a_{n-3}`, R`a_n=3a_{n-1}`, R`a_n=a_{n-1}+2a_{n-2}+3a_{n-3}`, R`a_n=a_{n-1}+a_{n-3}`, R`The first step is $1$, $2$ or $3$, leaving $n-1$, $n-2$ or $n-3$ stairs.`],
            [R`ternary strings (digits $0,1,2$) of length $n$ with no two $0$s in a row`, R`a_n=2a_{n-1}+2a_{n-2}`, R`a_n=a_{n-1}+a_{n-2}`, R`a_n=3a_{n-1}-a_{n-2}`, R`a_n=2a_{n-1}+a_{n-2}`, R`It starts with $1$ or $2$ (then $a_{n-1}$ ways each), or with $0$ followed by $1$ or $2$ (then $a_{n-2}$ ways each).`],
            [R`tilings of a $1\times n$ strip with red $1\times1$, blue $1\times1$ and green $1\times2$ tiles`, R`a_n=2a_{n-1}+a_{n-2}`, R`a_n=a_{n-1}+2a_{n-2}`, R`a_n=3a_{n-1}`, R`a_n=2a_{n-1}+2a_{n-2}`, R`The first tile is red or blue (then $a_{n-1}$ ways each) or green (then $a_{n-2}$ ways).`],
            [R`moves needed to transfer a tower of $n$ discs in the Towers of Hanoi (fewest possible)`, R`a_n=2a_{n-1}+1`, R`a_n=2a_{n-1}`, R`a_n=a_{n-1}+2`, R`a_n=a_{n-1}+2a_{n-2}+1`, R`Move $n-1$ discs aside ($a_{n-1}$ moves), move the largest ($1$), then move the $n-1$ discs back on top ($a_{n-1}$).`],
            [R`regions into which $n$ lines divide the plane (no two parallel, no three through a point)`, R`a_n=a_{n-1}+n`, R`a_n=2a_{n-1}`, R`a_n=a_{n-1}+n-1`, R`a_n=a_{n-1}+2n`, R`The $n$th line crosses the other $n-1$ lines, so it passes through $n$ old regions and cuts each in two.`],
            [R`binary strings of length $n$ with an even number of $1$s`, R`a_n=a_{n-1}+(2^{n-1}-a_{n-1})`, R`a_n=2a_{n-1}+1`, R`a_n=a_{n-1}+a_{n-2}`, R`a_n=a_{n-1}+1`, R`If it starts with $0$, the rest has an even number of $1$s: $a_{n-1}$. If it starts with $1$, the rest has an odd number: $2^{n-1}-a_{n-1}$. So $a_n=2^{n-1}$.`],
          ]);
          return { lv: 2, q: R`Let $a_n$ be the number of ${c[0]}. Which recurrence holds for all large enough $n$?`, mc: c.slice(1, 5).map((x) => "$" + x + "$"), hint: R`Sort by what happens at the start, or at the last step.`, why: [c[5], R`So $${c[1]}$.`] };
        },
        (r) => {
          let a, b, A, B;
          do { a = r.nz(-4, 5); b = r.nz(-4, 5); A = r.nz(-4, 5); B = r.nz(-4, 5); } while (a === b || Math.abs(a) === 1 && a === 1 || b === 1 || a === -b);
          if (a < b) [a, b] = [b, a];
          const p = a + b, q = -a * b, s0 = A + B, s1 = A * a + B * b, F = (n) => { let x = s0, y = s1; for (let i = 0; i < n; i++) [x, y] = [y, p * y + q * x]; return x; };
          const ans = `${A}*(${a})^n+(${B})*(${b})^n`;
          return { lv: 2, q: R`Solve $a_n=${f.lc([p, q], ["a_{n-1}", "a_{n-2}"])}$ with $a_0=${s0}$, $a_1=${s1}$. Give $a_n$ as a formula in $n$.`, a: ans, in: "n", at: [0, 1, 2, 3, 5], v: F, hint: R`Solve the characteristic equation $x^2=${f.poly([p, q])}$.`, why: [R`$${f.poly([1, -p, -q])}=(${f.poly([1, -a])})(${f.poly([1, -b])})=0$, so the roots are $${a}$ and $${b}$, and $a_n=A(${a})^n+B(${b})^n$.`, R`$a_0$: $A+B=${s0}$. $a_1$: $${f.lc([a, b], ["A", "B"])}=${s1}$.`, R`Solving, $A=${A}$ and $B=${B}$. Check: the recurrence gives $a_2=${F(2)}$, and so does the formula.`] };
        },
        (r) => {
          const s = r.pick([2, 3, 4, 5, -2, -3]), A = r.nz(-4, 5), B = r.nz(-3, 4), p = 2 * s, q = -s * s, s1 = (A + B) * s, F = (n) => { let x = A, y = s1; for (let i = 0; i < n; i++) [x, y] = [y, p * y + q * x]; return x; };
          return { lv: 2, q: R`Solve $a_n=${f.lc([p, q], ["a_{n-1}", "a_{n-2}"])}$ with $a_0=${A}$, $a_1=${s1}$.`, a: `(${f.polyA([B, A], "n")})*(${s})^n`, in: "n", at: [0, 1, 2, 3, 5], v: F, hint: R`The characteristic equation has a double root.`, why: [R`$${f.poly([1, -p, -q])}=(${f.poly([1, -s])})^2$, a double root $${s}$. So $a_n=(A+Bn)(${s})^n$.`, R`$a_0=A=${A}$. Then $a_1=${f.par(s)}(${A}+B)=${s1}$ gives $B=${B}$.`, R`$a_n=(${f.poly([B, A], "n")})(${s})^n$. Check: $a_2=${F(2)}$ both ways.`] };
        },
        (r) => {
          const k = r.pick([2, 3, 4, 5, -2, -3]), Lq = r.nz(-6, 6), c = Lq * (1 - k), a0 = Lq + r.nz(-5, 5), F = (n) => { let x = a0; for (let i = 0; i < n; i++) x = k * x + c; return x; };
          return { lv: 2, q: R`Solve $a_n=${f.co(k)}a_{n-1}${f.sg(c)}$ with $a_0=${a0}$.`, a: `${a0 - Lq}*(${k})^n+(${Lq})`, in: "n", at: [0, 1, 2, 4], v: F, hint: R`Find the constant $L$ with $L=${f.co(k)}L${f.sg(c)}$, then look at $a_n-L$.`, why: [R`Fixed point: $L=${f.co(k)}L${f.sg(c)}$ gives $L=${Lq}$.`, R`Subtracting, $a_n-L=${f.par(k)}(a_{n-1}-L)$, so $a_n-L=(a_0-L)(${k})^n$.`, R`$a_0-L=${a0 - Lq}$, so $a_n=${MQ.tex(`${a0 - Lq}*(${k})^n+(${Lq})`)}$. Check: $a_1=${F(1)}$.`] };
        },
        (r) => {
          const h = R`5a_{n-1}-6a_{n-2}`, c = r.pick([
            [h + "+4^n", "C\\,4^n", "Cn\\,4^n", "C\\,2^n+D\\,3^n", "(Cn+D)4^n", R`roots $2$ and $3$`, R`$4$ is not a root, so a plain multiple of $4^n$ works.`],
            [h + "+2^n", "Cn\\,2^n", "C\\,2^n", "Cn^2\\,2^n", "C\\,2^n+D", R`roots $2$ and $3$`, R`$2$ is a root, so $C2^n$ solves the homogeneous equation and gives $0$. Multiply by $n$.`],
            [h + "+n", "Cn+D", "Cn", "Cn^2+Dn", "Cn\\,2^n", R`roots $2$ and $3$`, R`$n$ is a polynomial times $1^n$ and $1$ is not a root. Use a full polynomial of degree $1$, including its constant.`],
            [h + R`+n\,3^n`, "(Cn^2+Dn)3^n", "(Cn+D)3^n", "Cn\\,3^n", "Cn^2+D\\,3^n", R`roots $2$ and $3$`, R`The usual guess is $(Cn+D)3^n$, but $3$ is a root, so multiply it by $n$.`],
            [R`4a_{n-1}-4a_{n-2}+2^n`, "Cn^2\\,2^n", "Cn\\,2^n", "C\\,2^n", "(Cn+D)2^n", R`the double root $2$`, R`$2^n$ and $n2^n$ both solve the homogeneous equation, so multiply by $n^2$.`],
            [R`a_{n-1}+2a_{n-2}+5`, "C", "Cn", "Cn+D", "C\\,5^n", R`roots $2$ and $-1$`, R`A constant is $5\cdot1^n$ and $1$ is not a root, so a constant works.`],
            [R`3a_{n-1}-2a_{n-2}+7`, "Cn", "C", "Cn^2", "C\\,7^n", R`roots $1$ and $2$`, R`$1$ is a root, so constants solve the homogeneous equation. Multiply by $n$.`],
          ]);
          return { lv: 3, q: R`Which is the simplest form that works for a particular solution of $a_n=${c[0]}$?`, mc: c.slice(1, 5).map((x) => "$" + x + "$"), hint: R`Find the characteristic roots and see whether the extra term overlaps with them.`, why: [R`The homogeneous part has ${c[5]}.`, c[6], R`So try $${c[1]}$.`] };
        },
        (r) => {
          const b = r.pick([2, 2, 3]), k = r.int(2, 3), n = r.int(5, 8), N = b ** n;
          let v = 0;
          for (let i = 0; i < N; i++) if (!i.toString(b).padStart(n, "0").includes("0".repeat(k))) v++;
          const a = range(0, k - 1).map((i) => b ** i);
          for (let i = k; i <= n; i++) a[i] = (b - 1) * sum(range(1, k).map((j) => a[i - j]));
          return { lv: 3, q: R`How many strings of length $${n}$ over the digits $\{${range(0, b - 1).join(",")}\}$ contain no block of $${k}$ consecutive $0$s?`, a: a[n], v, hint: R`Sort by how many $0$s come before the first nonzero digit.`, why: [R`A valid string of length $m\ge${k}$ starts with $j$ zeros, $0\le j\le${k - 1}$, then a nonzero digit ($${b - 1}$ choice${b > 2 ? "s" : ""}), then any valid string.`, R`So $a_m=${b > 2 ? (b - 1) + "(" : ""}${range(1, k).map((j) => `a_{m-${j}}`).join("+")}${b > 2 ? ")" : ""}$, with $${range(0, k - 1).map((i) => `a_{${i}}=${a[i]}`).join(R`,\ `)}$.`, R`This gives $${range(k, n).map((i) => a[i]).join(R`,\ `)}$, so $a_{${n}}=${a[n]}$.`] };
        },
        {
          lv: 3, q: R`Let $r\neq s$ be the roots of $x^2=px+q$. Write a proof that every sequence with $a_n=pa_{n-1}+qa_{n-2}$ for $n\ge2$ has the form $a_n=Ar^n+Bs^n$.`,
          hint: R`Choose $A,B$ to match $a_0$ and $a_1$, then use strong induction.`,
          proof: {
            model: [R`First find $A,B$ with $A+B=a_0$ and $Ar+Bs=a_1$. The determinant is $s-r\neq0$, so there is a (unique) solution.`, R`Let $b_n=Ar^n+Bs^n$. Since $r^2=pr+q$, multiplying by $r^{n-2}$ gives $r^n=pr^{n-1}+qr^{n-2}$ for $n\ge2$, and the same holds for $s$.`, R`Adding $A$ times the first and $B$ times the second, $b_n=pb_{n-1}+qb_{n-2}$ for $n\ge2$.`, R`Now $a_0=b_0$ and $a_1=b_1$. If $a_{n-1}=b_{n-1}$ and $a_{n-2}=b_{n-2}$, then $a_n=pa_{n-1}+qa_{n-2}=pb_{n-1}+qb_{n-2}=b_n$. By strong induction $a_n=b_n$ for all $n$.`],
            rubric: [R`Shows $A,B$ exist, using $r\ne s$`, R`Checks that $r^n$ and $s^n$ satisfy the recurrence`, R`Uses linearity to combine them`, R`Finishes by induction with two base cases`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    genfun: {
      guide: {
        ideas: [
          R`The (ordinary) **generating function** of $a_0,a_1,\dots$ is $A(x)=\displaystyle\sum_{n\ge0}a_nx^n$. The sequence is stored in the coefficients.`,
          R`Know: $\frac1{1-rx}=\sum r^nx^n$, $\ \frac1{(1-x)^k}=\sum\binom{n+k-1}{k-1}x^n$, $\ (1+x)^m=\sum\binom mnx^n$.`,
          R`Multiplying adds sizes: the coefficient of $x^n$ in $A(x)B(x)$ is $\sum_ka_kb_{n-k}$. So one factor per independent choice, with exponents as the amounts.`,
          R`Operations: $xA(x)$ shifts right, $xA'(x)$ multiplies $a_n$ by $n$, $\frac{A(x)}{1-x}$ takes partial sums.`,
          R`**Exponential** generating functions $\sum a_n\frac{x^n}{n!}$ count labelled or ordered things. $e^{rx}$ belongs to $r^n$, and $\cosh x$ to “an even number of”.`,
        ],
        approach: [
          R`Counting selections: write for each type the sum of $x^{\text{allowed amounts}}$, multiply, and read off the coefficient of $x^n$.`,
          R`Recurrence: multiply by $x^n$, sum over the valid $n$, express everything through $A(x)$, and solve.`,
          R`To get $a_n$ back, split into partial fractions with terms $\frac c{1-rx}$.`,
          R`Always check the first two or three coefficients.`,
        ],
        ex: {
          q: R`Solve $a_n=2a_{n-1}+1$, $a_0=0$ with a generating function.`,
          s: [R`Multiply by $x^n$ and sum over $n\ge1$: $A(x)=2xA(x)+\frac x{1-x}$.`, R`So $A(x)=\frac x{(1-x)(1-2x)}=\frac1{1-2x}-\frac1{1-x}$.`, R`Read off the coefficients: $a_n=2^n-1$.`],
          a: R`$a_n=2^n-1$`,
        },
        traps: [
          R`The recurrence usually starts at $n=1$ or $2$. The missing first terms must be added separately.`,
          R`$\frac1{(1-x)^2}$ has coefficients $n+1$, not $n$.`,
          R`Ordinary generating functions treat objects as identical. For arrangements in order use exponential ones.`,
        ],
      },
      qs: [
        (r) => {
          const a = r.nz(-5, 6), k = r.pick([2, 3, 4, 5, -1, -2, -3]), b = r.nz(-4, 5), ty = r.int(0, 2);
          const t = [[`${a}/(1-(${k})*x)+(${b})/(1-x)`, (n) => a * k ** n + b, R`${MQ.tex(`${a}*(${k})^n+(${b})`)}`, R`The constant $${b}$ contributes $\frac{${b}}{1-x}$.`, R`\frac{${b}}{1-x}`], [`${a}/(1-(${k})*x)+(${b})*x/(1-x)^2`, (n) => a * k ** n + b * n, R`${MQ.tex(`${a}*(${k})^n+(${b})*n`)}`, R`$\sum nx^n=\frac x{(1-x)^2}$, so $${f.co(b)}n$ contributes $\frac{${f.co(b)}x}{(1-x)^2}$.`], [`${a}/(1-(${k})*x)+(${b})/(1-x)^2`, (n) => a * k ** n + b * (n + 1), R`${MQ.tex(`${a}*(${k})^n+(${b})*(n+1)`)}`, R`$\sum(n+1)x^n=\frac1{(1-x)^2}$, so $${f.co(b)}(n+1)$ contributes $\frac{${b}}{(1-x)^2}$.`]][ty];
          return { q: R`Find the generating function $\displaystyle A(x)=\sum_{n\ge0}a_nx^n$ of $a_n=${t[2]}$ in closed form.`, a: t[0], at: [0.03, 0.07, 0.11], v: (x) => num.sum((n) => t[1](n) * x ** n, 0, 150), hint: R`Handle the two terms separately with the geometric series.`, why: [R`$\sum(${k})^nx^n=\frac1{1${k < 0 ? "+" : "-"}${f.co(Math.abs(k))}x}$, so the first term contributes $\frac{${a}}{1${k < 0 ? "+" : "-"}${f.co(Math.abs(k))}x}$.`, t[3], R`Add the two contributions. Check at $x=0$: $a_0=${t[1](0)}$.`] };
        },
        (r) => {
          const k = r.int(2, 5), c = r.pick([1, 2, 3, -1, -2]), n = r.int(3, 7), s = r.int(0, 2), m = n - s, A = C(m + k - 1, k - 1) * c ** m;
          let p = [1];
          const g = range(0, n).map((i) => c ** i);
          for (let i = 0; i < k; i++) p = ser(p, g, n);
          return { q: R`Find the coefficient of $x^{${n}}$ in $\dfrac{${s ? (s === 1 ? "x" : "x^" + s) : 1}}{(1${c < 0 ? "+" : "-"}${f.co(Math.abs(c))}x)^{${k}}}$.`, a: A, v: p[m], hint: R`$\frac1{(1-u)^k}=\sum\binom{n+k-1}{k-1}u^n$ with $u=${f.co(c)}x$.`, why: [s ? R`The factor $x${s > 1 ? "^" + s : ""}$ shifts, so you need the coefficient of $x^{${m}}$ in $\frac1{(1-u)^{${k}}}$ with $u=${f.co(c)}x$.` : R`Put $u=${f.co(c)}x$ in $\frac1{(1-u)^{${k}}}=\sum_n\binom{n+${k - 1}}{${k - 1}}u^n$.`, R`It is $\binom{${m + k - 1}}{${k - 1}}(${c})^{${m}}=${C(m + k - 1, k - 1)}\cdot${f.par(c ** m)}=${A}$.`] };
        },
        (r) => {
          const c = r.pick([
            [R`picking $n$ fruits from apples (at most $3$), pears (an even number) and plums (any number)`, R`(1+x+x^2+x^3)\cdot\frac1{1-x^2}\cdot\frac1{1-x}`, R`(1+x+x^2+x^3)\cdot\frac1{1-2x}\cdot\frac1{1-x}`, R`x^3\cdot\frac1{1-x^2}\cdot\frac1{1-x}`, R`(1+x+x^2+x^3)+\frac1{1-x^2}+\frac1{1-x}`, R`Apples: $1+x+x^2+x^3$. Pears: $1+x^2+x^4+\dots=\frac1{1-x^2}$. Plums: $\frac1{1-x}$. Independent choices multiply.`],
            [R`making $n$ cents from unlimited $1$, $5$ and $10$ cent coins (order ignored)`, R`\frac1{(1-x)(1-x^5)(1-x^{10})}`, R`\frac1{1-x-x^5-x^{10}}`, R`(1+x)(1+x^5)(1+x^{10})`, R`\frac1{(1-x)(1-5x)(1-10x)}`, R`A coin of value $v$ used any number of times gives $1+x^v+x^{2v}+\dots=\frac1{1-x^v}$. The version $\frac1{1-x-x^5-x^{10}}$ counts **ordered** sequences of coins.`],
            [R`partitions of $n$ into distinct parts`, R`\prod_{k\ge1}(1+x^k)`, R`\prod_{k\ge1}\frac1{1-x^k}`, R`\prod_{k\ge1}\frac1{1-x^{2k-1}}\cdot\frac1{1-x}`, R`\prod_{k\ge1}(1+kx)`, R`Each part size $k$ is used $0$ or $1$ times: a factor $1+x^k$. Allowing repeats would give $\frac1{1-x^k}$.`],
            [R`solutions of $a+b+c=n$ with $a\ge0$, $b\ge1$, $c\ge2$`, R`\frac{x^3}{(1-x)^3}`, R`\frac1{(1-x)^3}`, R`\frac{1+x+x^2}{(1-x)^3}`, R`\frac{x^3}{1-3x}`, R`$a$ gives $\frac1{1-x}$, $b$ gives $x+x^2+\dots=\frac x{1-x}$, $c$ gives $\frac{x^2}{1-x}$. Multiply them.`],
            [R`rolling a total of $n$ with three ordinary dice (ordered rolls)`, R`(x+x^2+x^3+x^4+x^5+x^6)^3`, R`(x+x^2+x^3)^6`, R`(1+x+x^2+x^3+x^4+x^5+x^6)^3`, R`3(x+x^2+x^3+x^4+x^5+x^6)`, R`Each die contributes $x+\dots+x^6$ (no $0$), and the three independent dice multiply.`],
            [R`sequences of $1$s and $2$s (any length) adding up to $n$`, R`\frac1{1-x-x^2}`, R`\frac1{(1-x)(1-x^2)}`, R`(1+x)(1+x^2)`, R`\frac1{1-2x}`, R`A sequence of length $k$ gives $(x+x^2)^k$. Summing over $k\ge0$ gives $\frac1{1-(x+x^2)}$. Ignoring order would give $\frac1{(1-x)(1-x^2)}$.`],
          ]);
          return { lv: 2, q: R`The coefficient of $x^n$ should count ${c[0]}. Which generating function is right?`, mc: c.slice(1, 5).map((x) => R`$\displaystyle ${x}$`), hint: R`Write one factor for each independent choice.`, why: [c[5], R`So the generating function is $${c[1]}$.`] };
        },
        (r) => {
          const m = range(1, 3).map(() => r.int(1, 4)), st = [1, r.pick([1, 2]), r.pick([1, 1, 2])], n = r.int(3, Math.max(4, Math.floor(sum(m.map((x, i) => x * st[i])) * 0.7)));
          const pol = m.map((x, i) => range(0, x * st[i]).map((e) => (e % st[i] === 0 ? 1 : 0)));
          const A = ser(ser(pol[0], pol[1], n), pol[2], n)[n] || 0, two = ser(pol[0], pol[1], n);
          const tx = (p) => p.map((c, e) => [c, e]).filter((x) => x[0]).map(([c, e]) => (e === 0 ? c : f.co(c) + (e === 1 ? "x" : `x^{${e}}`))).join("+");
          return { lv: 2, q: R`Find the coefficient of $x^{${n}}$ in $(${tx(pol[0])})(${tx(pol[1])})(${tx(pol[2])})$.`, a: A, v: tuples(m, (t) => sum(t.map((x, i) => x * st[i])) === n), hint: R`Count the ways to pick one exponent from each bracket with total $${n}$.`, why: [R`Multiply the first two brackets: $${tx(two)}${sum(m.slice(0, 2).map((x, i) => x * st[i])) > n ? R`+\cdots` : ""}$.`, R`The third bracket can supply the exponents $${range(0, m[2]).map((i) => i * st[2]).join(",")}$, so add the coefficients of $${range(0, m[2]).map((i) => n - i * st[2]).filter((e) => e >= 0).map((e) => (e === 0 ? "1" : e === 1 ? "x" : `x^{${e}}`)).join(R`,\ `)}$ in that product.`, R`$${range(0, m[2]).map((i) => n - i * st[2]).filter((e) => e >= 0).map((e) => two[e] || 0).join("+")}=${A}$.`] };
        },
        (r) => {
          let a, b, p, q;
          do { a = r.nz(-4, 5); b = r.nz(-4, 5); p = r.nz(-4, 4); q = r.nz(-4, 4); } while (a <= b || a === -b || a === 1 || b === 1);
          const u = p + q, w = -(p * b + q * a), D = (k) => (k < 0 ? R`1+${f.co(-k)}x` : R`1-${f.co(k)}x`), s = [u, w + (a + b) * u];
          for (let i = 2; i < 8; i++) s[i] = (a + b) * s[i - 1] - a * b * s[i - 2];
          return { lv: 2, q: R`Find a formula for the coefficient $a_n$ of $x^n$ in $\displaystyle\frac{${f.lc([u, w], ["", "x"])}}{(${D(a)})(${D(b)})}$.`, a: `${p}*(${a})^n+(${q})*(${b})^n`, in: "n", at: [0, 1, 2, 5], v: (n) => s[n], hint: R`Use partial fractions $\frac P{${D(a)}}+\frac Q{${D(b)}}$.`, why: [R`Write it as $\frac P{${D(a)}}+\frac Q{${D(b)}}$, so $${f.lc([u, w], ["", "x"])}=P(${D(b)})+Q(${D(a)})$.`, R`At $x=${f.frac(1, a)}$ only $P$ survives and $P=${p}$. At $x=${f.frac(1, b)}$, $Q=${q}$.`, R`Since $\frac1{1-rx}=\sum r^nx^n$, $a_n=${MQ.tex(`${p}*(${a})^n+(${q})*(${b})^n`)}$. Check: $a_0=${p}${f.sg(q)}=${u}$.`] };
        },
        (r) => {
          let p, q, a0, a1;
          do { p = r.nz(-3, 4); q = r.nz(-3, 4); a0 = r.int(0, 4); a1 = r.int(-3, 5); } while (a0 === 0 && a1 === 0);
          const c = a1 - p * a0, F = (x) => { let s = a0 + a1 * x, u = a0, v = a1; for (let n = 2; n < 120; n++) { [u, v] = [v, p * v + q * u]; s += v * x ** n; } return s; };
          return { lv: 2, q: R`$a_0=${a0}$, $a_1=${a1}$, and $a_n=${f.lc([p, q], ["a_{n-1}", "a_{n-2}"])}$ for $n\ge2$. Find $A(x)=\sum_{n\ge0}a_nx^n$ in closed form.`, a: `(${a0}+(${c})*x)/(1-(${p})*x-(${q})*x^2)`, show: R`$\dfrac{${f.lc([a0, c], ["", "x"])}}{${f.lc([1, -p, -q], ["", "x", "x^2"])}}$`, at: [0.02, 0.05, 0.08], v: F, hint: R`Multiply $A(x)$ by $${f.lc([1, -p, -q], ["", "x", "x^2"])}$. Most terms cancel.`, why: [R`In $(${f.lc([1, -p, -q], ["", "x", "x^2"])})A(x)$ the coefficient of $x^n$ is $a_n-(${f.lc([p, q], ["a_{n-1}", "a_{n-2}"])})=0$ for $n\ge2$.`, R`What's left: the constant $a_0=${a0}$ and the $x$-coefficient $a_1-${f.par(p)}a_0=${c}$.`, R`So $A(x)=\dfrac{${f.lc([a0, c], ["", "x"])}}{${f.lc([1, -p, -q], ["", "x", "x^2"])}}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Let $A(x)=\sum_{n\ge0}a_nx^n$. Select the correct statements.`, hint: R`Write out the first few terms.`,
          ...some(r, [
            [R`$\frac{A(x)}{1-x}$ has coefficients $a_0+a_1+\dots+a_n$`, true, R`$\frac{A(x)}{1-x}=A(x)(1+x+x^2+\dots)$, and the coefficient of $x^n$ is $a_0+\dots+a_n$.`],
            [R`$xA'(x)$ has coefficients $na_n$`, true, R`$A'(x)=\sum na_nx^{n-1}$, so $xA'(x)=\sum na_nx^n$.`],
            [R`$A(x)^2$ has coefficients $a_n^2$`, false, R`$A(x)^2$ has coefficients $\sum_ka_ka_{n-k}$, not $a_n^2$.`],
            [R`$(1-x)A(x)$ has coefficients $a_n-a_{n-1}$ for $n\ge1$`, true, R`$(1-x)A(x)=A(x)-xA(x)$, whose coefficient is $a_n-a_{n-1}$ for $n\ge1$.`],
            [R`$A(2x)$ has coefficients $2a_n$`, false, R`$A(2x)=\sum a_n2^nx^n$, so the coefficients are $2^na_n$. The sequence $2a_n$ belongs to $2A(x)$.`],
            [R`$\frac{A(x)+A(-x)}2$ keeps only the terms with even $n$`, true, R`In $A(x)+A(-x)$ the odd powers cancel and the even ones double. Halving keeps exactly the even terms.`],
            [R`$\frac{A(x)-a_0}x$ has coefficients $a_{n+1}$`, true, R`Removing $a_0$ and dividing by $x$ shifts left: $a_1+a_2x+\dots$, with coefficients $a_{n+1}$.`],
            [R`$x^2A(x)$ has coefficients $a_{n+2}$`, false, R`$x^2A(x)=a_0x^2+a_1x^3+\dots$ has coefficient $a_{n-2}$, a shift to the right.`],
          ]),
        }),
        (r) => {
          const m = r.int(2, 4), n = r.int(4, 7), odd = r.bool(), A = (m ** n + (odd ? -1 : 1) * (m - 2) ** n) / 2;
          const al = "abcd".slice(0, m);
          return { lv: 3, q: R`How many strings of length $${n}$ over the letters $\{${[...al].join(",")}\}$ use the letter $a$ an ${odd ? "odd" : "even"} number of times?`, a: A, v: tuples(range(1, n).map(() => m - 1), (t) => t.filter((x) => x === 0).length % 2 === (odd ? 1 : 0)), form: "any", hint: R`Exponential generating functions: $a$ gives $\frac{e^x${odd ? "-" : "+"}e^{-x}}2$ and each other letter $e^x$.`, why: [R`Order matters, so use exponential generating functions. The letter $a$ gives $\frac{e^x${odd ? "-" : "+"}e^{-x}}2$, and the other $${m - 1}$ letter${m > 2 ? "s give" : " gives"} $e^{${f.co(m - 1)}x}$.`, R`The product is $\frac12\left(e^{${m}x}${odd ? "-" : "+"}${m === 2 ? "1" : `e^{${f.co(m - 2)}x}`}\right)$.`, R`The coefficient of $\frac{x^{${n}}}{${n}!}$ is $\frac12\left(${m}^{${n}}${odd ? "-" : "+"}${m === 2 ? "0" : `${m - 2}^{${n}}`}\right)=${A}$.`] };
        },
        {
          lv: 3, q: R`Write a proof using generating functions: the number of partitions of $n$ into distinct parts equals the number of partitions of $n$ into odd parts.`,
          hint: R`$1+x^k=\frac{1-x^{2k}}{1-x^k}$.`,
          proof: {
            model: [R`Distinct parts: each $k$ is used $0$ or $1$ times, so the generating function is $D(x)=\prod_{k\ge1}(1+x^k)$.`, R`Odd parts: each odd $k$ is used any number of times, so it is $O(x)=\prod_{k\text{ odd}}\frac1{1-x^k}$.`, R`Since $1+x^k=\frac{1-x^{2k}}{1-x^k}$, $D(x)=\dfrac{\prod_{k\ge1}(1-x^{2k})}{\prod_{k\ge1}(1-x^k)}$.`, R`The numerator cancels exactly the even-index factors of the denominator, leaving $\prod_{k\text{ odd}}\frac1{1-x^k}=O(x)$. (Each coefficient involves only finitely many factors, so this is legitimate.) Equal series have equal coefficients.`],
            rubric: [R`Correct product for distinct parts, with a reason`, R`Correct product for odd parts, with a reason`, R`Uses $1+x^k=\frac{1-x^{2k}}{1-x^k}$ and cancels the even factors`, R`Concludes by comparing coefficients of $x^n$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    graphs: {
      guide: {
        ideas: [
          R`**Handshake lemma**: $\sum_v\deg(v)=2|E|$. So the number of vertices of odd degree is even.`,
          R`A **tree** is a connected graph with no cycles. For $n$ vertices, any two of these imply the third: connected, acyclic, $n-1$ edges. Between two vertices of a tree there is exactly one path.`,
          R`A forest with $n$ vertices and $c$ components has $n-c$ edges. A **bridge** is an edge whose removal disconnects its component: exactly the edges that lie on no cycle.`,
          R`**Euler**: a connected graph has a closed walk using each edge once iff all degrees are even, and an open one iff exactly two degrees are odd.`,
          R`The $(i,j)$ entry of $A^k$ ($A$ the adjacency matrix) is the number of walks of length $k$ from $i$ to $j$.`,
        ],
        approach: [
          R`Questions about degrees: write the handshake equation first.`,
          R`Questions about trees: combine $\sum\deg=2(n-1)$ with a count of the vertices by degree.`,
          R`Minimum spanning tree (Kruskal): go through the edges from cheapest to dearest, and keep an edge unless it closes a cycle.`,
          R`Is a degree sequence possible? Check parity, then apply Havel-Hakimi: delete the largest $d$, subtract $1$ from the next $d$ numbers, repeat.`,
        ],
        ex: {
          q: R`A tree has three vertices of degree $4$, two of degree $3$, and the rest are leaves. How many leaves are there?`,
          s: [R`Let there be $\ell$ leaves, so $n=5+\ell$ vertices and $4+\ell$ edges.`, R`Handshake: $3\cdot4+2\cdot3+\ell=2(4+\ell)$.`, R`$18+\ell=8+2\ell$, so $\ell=10$.`],
          a: R`$10$ leaves`,
        },
        traps: [
          R`Having $n-1$ edges doesn't make a graph a tree: a triangle plus an isolated vertex has $4$ vertices and $3$ edges.`,
          R`An even degree sum is necessary, not sufficient: $3,3,1,1$ is not the degree sequence of a simple graph.`,
          R`Euler walks use every **edge** once. Hamilton cycles visit every **vertex** once, and have no such easy test.`,
        ],
        fig: draw(7, [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]], { A: [0.5, 0], B: [0.22, 0.5], C: [0.78, 0.5], D: [0.06, 1], E: [0.38, 1], F: [0.62, 1], G: [0.94, 1] }),
        figcap: R`A tree: $7$ vertices, $6$ edges, $4$ leaves, one path between any two vertices.`,
      },
      qs: [
        (r) => {
          const n = r.int(5, 8), E = [];
          let d, g = 0;
          do { E.length = 0; E.push(...rgraph(r, n, 0.45)); d = deg(n, E); } while (++g < 100 && d.some((x) => !x));
          const miss = r.int(0, n - 1), known = d.filter((_, i) => i !== miss).sort((a, b) => b - a), m = E.length;
          return { q: R`A graph has $${n}$ vertices and $${m}$ edges. All but one of its vertices have degrees $${known.join(",\\,")}$. What is the degree of the last one?`, a: d[miss], v: 2 * m - sum(known), hint: R`The degrees add up to twice the number of edges.`, why: [R`Handshake lemma: the degrees add up to $2\cdot${m}=${2 * m}$.`, R`The known ones add up to $${sum(known)}$, so the last is $${2 * m}-${sum(known)}=${d[miss]}$.`] };
        },
        (r) => {
          const HH = (s) => { s = s.slice().sort((a, b) => b - a); const st = []; for (;;) { if (s.every((x) => x === 0)) return [true, st]; const d = s[0], t = s.slice(1); if (d > t.length) return [false, st, R`$${d}$ is more than the $${t.length}$ other vertices left`]; for (let i = 0; i < d; i++) t[i]--; if (t.some((x) => x < 0)) return [false, st.concat([t]), "a negative number appears"]; s = t.sort((a, b) => b - a); st.push(s); } };
          let Q, g = 0;
          do { Q = range(1, 4).map(() => { const n = r.int(4, 6), s = r.bool(0.4) ? deg(n, rgraph(r, n, 0.55)) : range(1, n).map(() => r.int(1, n - 1)); return s.sort((a, b) => b - a); }); g++; } while (g < 1000 && (Q.some((s) => s.some((x) => !x)) || Q.filter((s) => sum(s) % 2).length > 1 || Q.every((s) => HH(s)[0]) || Q.every((s) => !HH(s)[0]) || new Set(Q.map(String)).size < 4));
          const real = (s) => { const n = s.length, pr = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pr.push([i, j]); const go = (k, d) => { if (k === pr.length) return d.every((x) => !x); const [a, b] = pr[k]; if (b === a + 1 && a > 0 && d.slice(0, a).some((x) => x)) return false; if (d[a] && d[b]) { const e = d.slice(); e[a]--; e[b]--; if (go(k + 1, e)) return true; } return go(k + 1, d); }; return go(0, s); };
          return {
            lv: 2, q: R`Which of these are degree sequences of a simple graph (no loops, no repeated edges)?`, multi: Q.map((s) => [R`$${s.join(",\\,")}$`, HH(s)[0]]), v: Q.every((s) => real(s) === HH(s)[0]),
            hint: R`Check the parity of the sum, then use Havel-Hakimi.`,
            why: Q.map((s) => { if (sum(s) % 2) return R`$${s.join(",")}$: the sum $${sum(s)}$ is odd. Impossible.`; const [ok, st, w] = HH(s); return R`$${[s, ...st].map((t) => "(" + t.join(",") + ")").join(R`\to `)}$: ${ok ? "reaches all zeros, so it is possible." : w + ", so it is impossible."}`; }),
          };
        },
        (r) => {
          const c = [3, 4, 5].map(() => r.int(0, 3)), t = r.int(0, 4);
          if (!sum(c)) c[0] = 2;
          const lv = 2 + sum(c.map((x, i) => x * (i + 1))), n = lv + t + sum(c), parts = [[t, 2], [c[0], 3], [c[1], 4], [c[2], 5]].filter((x) => x[0]);
          return { lv: 2, q: R`A tree has ${parts.map(([x, d]) => `$${x}$ vert${x === 1 ? "ex" : "ices"} of degree $${d}$`).join(", ")}, and all its other vertices are leaves. How many leaves does it have?`, a: lv, v: (() => { for (let l = 0; l < 80; l++) if (sum(parts.map(([x, d]) => x * d)) + l === 2 * (sum(parts.map((x) => x[0])) + l - 1)) return l; })(), hint: R`Let $\ell$ be the number of leaves. Use $\sum\deg=2(n-1)$.`, why: [R`With $\ell$ leaves there are $n=${n - lv}+\ell$ vertices and $${n - lv - 1}+\ell$ edges.`, R`Degrees: $${parts.map(([x, d]) => R`${x}\cdot${d}`).join("+")}+\ell=2(${n - lv - 1}+\ell)$, so $${sum(parts.map(([x, d]) => x * d))}+\ell=${2 * (n - lv - 1)}+2\ell$.`, R`$\ell=${lv}$.`] };
        },
        (r) => {
          let n, E, o, want = r.int(0, 2);
          do { n = r.int(5, 6); E = rgraph(r, n, 0.55); o = deg(n, E).filter((x) => x % 2).length; } while (comps(n, E) > 1 || E.length > 11 || (want === 0 ? o !== 0 : want === 1 ? o !== 2 : o < 4));
          const d = deg(n, E), od = range(0, n - 1).filter((i) => d[i] % 2).map((i) => L[i]);
          return { q: R`Can you draw this graph without lifting the pen and without retracing an edge?`, fig: draw(n, E), mc: ["Yes, and you can end where you started", "Yes, but you must end at a different vertex", "No"], keep: true, ans: o === 0 ? 0 : o === 2 ? 1 : 2, hint: R`Count the vertices of odd degree.`, why: [R`Degrees: $${d.map((x, i) => `${L[i]}:${x}`).join(R`,\ `)}$. The graph is connected.`, o === 0 ? R`All degrees are even, so there is an Euler circuit.` : o === 2 ? R`Exactly two are odd, ${od.join(" and ")}. So there is an Euler trail, and it must start at one of them and end at the other.` : R`$${o}$ vertices (${od.join(", ")}) have odd degree. Each odd vertex must be an endpoint of the drawing, and there are only two endpoints.`] };
        },
        (r) => {
          const mx = r.bool(0.3), w = r.sample(range(1, 15), 9), E = GE.map((e, i) => [...e, w[i]]), S = E.slice().sort((a, b) => (mx ? b[2] - a[2] : a[2] - b[2])), T = [], log = [];
          for (const e of S) { if (T.length === 5) break; if (comps(6, T.concat([e])) < comps(6, T)) { T.push(e); log.push(R`${L[e[0]]}${L[e[1]]} ($${e[2]}$)`); } else log.push(R`skip ${L[e[0]]}${L[e[1]]} ($${e[2]}$, closes a cycle)`); }
          const A = sum(T.map((e) => e[2]));
          let best = mx ? 0 : 1e9;
          for (let m = 0; m < 512; m++) { const s = E.filter((_, i) => (m >> i) & 1); if (s.length === 5 && comps(6, s) === 1) best = Math[mx ? "max" : "min"](best, sum(s.map((e) => e[2]))); }
          return { lv: 2, q: R`Find the total weight of a ${mx ? "**maximum**" : "minimum"} spanning tree.`, fig: draw(6, E, GRID), a: A, v: best, hint: R`Kruskal: take edges from ${mx ? "heaviest to lightest" : "lightest to heaviest"}, skipping any that close a cycle.`, why: [R`In ${mx ? "decreasing" : "increasing"} order of weight: ${log.join(", ")}.`, R`With $5$ edges all $6$ vertices are connected, so stop.`, R`Total: $${T.map((e) => e[2]).join("+")}=${A}$.`] };
        },
        (r) => {
          let n, E, B;
          do { n = 7; E = []; for (let i = 1; i < n; i++) E.push([r.int(Math.max(0, i - 2), i - 1), i]); const k = r.int(1, 2); for (let t = 0; t < k; t++) { const a = r.int(0, n - 3), b = a + 2; if (!E.some((e) => e[0] === a && e[1] === b)) E.push([a, b]); } B = E.filter((e) => comps(n, E.filter((x) => x !== e)) > 1); } while (B.length === 0 || B.length === E.length);
          const cyc = E.filter((e) => !B.includes(e));
          return { lv: 2, q: R`How many bridges does this connected graph have? (A bridge is an edge whose removal disconnects the graph.)`, fig: draw(n, E), a: B.length, v: sum(E.map((e) => { const s = new Set([e[0]]); let ch = true; while (ch) { ch = false; E.forEach((x) => { if (x === e) return; if (s.has(x[0]) !== s.has(x[1])) { s.add(x[0]); s.add(x[1]); ch = true; } }); } return s.has(e[1]) ? 0 : 1; })), hint: R`An edge is a bridge exactly when it lies on no cycle.`, why: [R`The edges that lie on a cycle are ${en(cyc)}. Removing one of those leaves another way round.`, R`The others, ${en(B)}, lie on no cycle, so each is a bridge.`, R`That makes $${B.length}$.`] };
        },
        (r) => {
          let n, E, k, A, M, Mk, s, t;
          do { n = 4; E = rgraph(r, n, 0.65); k = r.int(2, 4); M = range(0, 3).map((i) => range(0, 3).map((j) => (E.some((e) => (e[0] === i && e[1] === j) || (e[0] === j && e[1] === i)) ? 1 : 0))); Mk = M; for (let i = 1; i < k; i++) Mk = f.mmul(Mk, M); s = 0; t = r.int(0, 3); A = Mk[s][t]; } while (comps(n, E) > 1 || A < 2 || E.length < 4);
          let v = 0;
          const go = (x, l) => { if (!l) { if (x === t) v++; return; } for (let y = 0; y < 4; y++) if (M[x][y]) go(y, l - 1); };
          go(s, k);
          let row = [1, 0, 0, 0];
          const rows = [];
          for (let i = 1; i <= k; i++) { row = range(0, 3).map((j) => sum(row.map((x, u) => x * M[u][j]))); rows.push([i, ...row]); }
          return { lv: 2, q: R`How many walks of length $${k}$ go from ${L[s]} to ${t === s ? "itself" : L[t]}? (Vertices and edges may repeat.)`, fig: draw(n, E, { A: [0.1, 0.05], B: [0.9, 0.05], C: [0.9, 0.95], D: [0.1, 0.95] }, { h: 170 }), a: A, v, hint: R`Count walks of length $1$, then $2$, and so on to every vertex. It is an entry of the adjacency matrix to the power $${k}$.`, why: [R`The number of walks of length $j$ from ${L[s]} to a vertex is the sum of the counts of length $j-1$ over its neighbours.`, f.table([R`\text{length}`, "A", "B", "C", "D"], rows), R`The entry for ${L[t]} at length $${k}$ is $${A}$, which is the $(${L[s]},${L[t]})$ entry of $M^{${k}}$ for the adjacency matrix $M$.`] };
        },
        (r) => ({
          lv: 2, q: R`Select the true statements about simple graphs with $n\ge3$ vertices.`, hint: R`For each, try to build a small counterexample with two components.`,
          ...some(r, [
            [R`A connected graph with $n-1$ edges is a tree`, true, R`Connected with $n-1$ edges: a cycle would let you delete an edge and stay connected with $n-2$ edges, which is too few. So it is a tree.`],
            [R`Every graph with $n-1$ edges is a tree`, false, R`A triangle plus an isolated vertex has $n=4$ and $3$ edges, but isn't a tree. “$n-1$ edges” alone is not enough.`],
            [R`Every graph with at least $n$ edges contains a cycle`, true, R`An acyclic graph is a forest with at most $n-1$ edges, so $n$ edges force a cycle.`],
            [R`Every graph with at least $n$ edges is connected`, false, R`$K_4$ plus an isolated vertex has $n=5$ and $6\ge5$ edges but is disconnected.`],
            [R`Every tree has at least two leaves`, true, R`The ends of a longest path in a tree must be leaves, so there are at least two.`],
            [R`The number of vertices of even degree is even`, false, R`It is the number of **odd**-degree vertices that must be even. A triangle has three vertices of even degree.`],
            [R`If every degree is at least $2$, there is a cycle`, true, R`If every degree is at least $2$, keep walking without turning back. Some vertex must repeat, which closes a cycle.`],
            [R`If every degree is at least $2$, the graph is connected`, false, R`Two disjoint triangles have all degrees $2$ but are not connected.`],
          ]),
        }),
        {
          lv: 2, q: R`Order the inductive step of the proof that a tree with $n$ vertices has $n-1$ edges. (The case $n=1$ is clear.)`,
          order: [R`Let $T$ be a tree with $n\ge2$ vertices. It has a leaf $v$, for example the end of a longest path.`, R`Remove $v$ and its single edge to get $T'$.`, R`$T'$ is connected, since no path between other vertices uses $v$, and it has no cycle. So $T'$ is a tree.`, R`$T'$ has $n-1$ vertices, so by the induction hypothesis it has $n-2$ edges.`, R`Putting the removed edge back, $T$ has $n-1$ edges.`],
          why: [R`Start with the larger tree and shrink it. Building up from a smaller tree would have to argue that every tree arises that way.`, R`The hypothesis applies only to trees, so $T'$ must be checked first.`, R`Finally count the edges: $(n-2)+1=n-1$.`],
        },
        {
          lv: 3, q: R`Write a proof: a simple graph with $n$ vertices in which every vertex has degree at least $\frac{n-1}2$ is connected.`,
          hint: R`Take two non-adjacent vertices and count their neighbours.`,
          proof: {
            model: [R`Let $u\ne v$ be two vertices. If they are adjacent, they are joined by a path, so suppose they are not.`, R`Then all neighbours of $u$ and of $v$ lie among the other $n-2$ vertices.`, R`Together they have at least $\frac{n-1}2+\frac{n-1}2=n-1$ neighbours, counted with repetition. Since $n-1>n-2$, the two neighbourhoods overlap (pigeonhole).`, R`A common neighbour $w$ gives the path $u,w,v$. So any two vertices are joined by a path, and the graph is connected.`],
            rubric: [R`Starts with two arbitrary vertices and treats the adjacent case`, R`Says that the neighbours lie among $n-2$ vertices`, R`Counts $n-1>n-2$ and concludes that a common neighbour exists`, R`Concludes connectedness from the path $u,w,v$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    planar: {
      guide: {
        ideas: [
          R`**Euler's formula**: a connected planar drawing has $V-E+F=2$, counting the outer face. With $c$ components, $V-E+F=1+c$.`,
          R`A simple planar graph with $V\ge3$ has $E\le3V-6$. If it has no triangles, $E\le2V-4$. So $K_5$ and $K_{3,3}$ are not planar, and (Kuratowski) they are the only obstructions up to subdivision.`,
          R`The **chromatic number** $\chi(G)$ is the fewest colours giving adjacent vertices different colours. $\chi\le2$ iff $G$ is bipartite iff it has no odd cycle. $\omega(G)\le\chi(G)\le\Delta(G)+1$, with $\omega$ the largest clique.`,
          R`The **chromatic polynomial** $P_G(k)$ counts colourings with $k$ colours. Tree: $k(k-1)^{n-1}$. Cycle: $(k-1)^n+(-1)^n(k-1)$.`,
          R`**Hall**: a bipartite graph has a matching covering $X$ iff $|N(S)|\ge|S|$ for every $S\subseteq X$.`,
        ],
        approach: [
          R`Face counts: each edge borders two faces, so $\sum(\text{face lengths})=2E$. Combine this with Euler's formula.`,
          R`Non-planar: show $E>3V-6$, or $E>2V-4$ when there are no triangles. Planar: draw it.`,
          R`$\chi=k$ needs two parts: a colouring with $k$ colours, and a reason why $k-1$ fail (a clique or an odd cycle).`,
          R`No perfect matching: find a set $S$ with too few neighbours.`,
        ],
        ex: {
          q: R`A connected planar graph has $12$ vertices, all of degree $3$. How many faces does it have?`,
          s: [R`$2E=12\cdot3=36$, so $E=18$.`, R`Euler: $F=2-V+E=2-12+18=8$.`],
          a: R`$8$ faces, including the outer one`,
        },
        traps: [
          R`$E\le3V-6$ is necessary, not sufficient: $K_{3,3}$ has $E=9\le12$ and is not planar.`,
          R`A large chromatic number does not need a large clique: $C_5$ has no triangle and $\chi=3$.`,
          R`Don't forget the outer face in $F$.`,
        ],
        fig: draw(5, [[0, 1], [1, 2], [2, 3], [3, 0], [4, 0], [4, 1], [4, 2], [4, 3]], { A: [0.05, 0], B: [0.95, 0], C: [0.95, 1], D: [0.05, 1], E: [0.5, 0.5] }),
        figcap: R`$V=5$, $E=8$, $F=5$ (four triangles and the outside): $5-8+5=2$.`,
      },
      qs: [
        (r) => {
          const V = r.int(6, 20), c = r.pick([1, 1, 1, 2, 3]), F = r.int(3, V - 4), E = V + F - 1 - c, ty = r.int(0, 1);
          return ty
            ? { q: R`A planar graph with $${c}$ connected component${c > 1 ? "s" : ""} is drawn without crossings. It has $${V}$ vertices and $${E}$ edges. How many faces are there, counting the outer one?`, a: F, v: 1 + c - V + E, hint: R`$V-E+F=1+c$, where $c$ is the number of components.`, why: [R`Euler's formula with $c=${c}$: $V-E+F=1+c=${1 + c}$.`, R`$F=${1 + c}-${V}+${E}=${F}$.`] }
            : { q: R`A planar graph with $${c}$ connected component${c > 1 ? "s" : ""} is drawn without crossings. It has $${V}$ vertices and $${F}$ faces, counting the outer one. How many edges does it have?`, a: E, v: (() => { let e = V - c, g = 1; while (g < F) { e++; g++; } return e; })(), hint: R`$V-E+F=1+c$, where $c$ is the number of components.`, why: [R`Euler's formula with $c=${c}$: $${V}-E+${F}=${1 + c}$.`, R`$E=${V}+${F}-${1 + c}=${E}$.`] };
        },
        (r) => {
          const k = r.int(5, 9), nm = { 3: "triangles", 4: "quadrilaterals", 5: "pentagons", 6: "hexagons", 8: "octagons", 10: "decagons" }, nn = (p, n) => (n === 1 ? nm[p].slice(0, -1) : nm[p]), g = { 7: "heptagons", 9: "nonagons" };
          Object.assign(nm, g);
          const c = r.pick([[[3, 8], [4, 6]], [[5, 12], [6, 20]], [[3, 8], [8, 6]], [[4, 6], [6, 8]], [[3, 20], [5, 12]], [[3, 4], [6, 4]], [[3, 8], [4, 18]], [[4, k], [k, 2]], [[3, k], [k, 1]], [[3, 2 * k], [k, 2]]]);
          const F = sum(c.map((x) => x[1])), E = sum(c.map((x) => x[0] * x[1])) / 2, V = 2 + E - F;
          return { lv: 2, q: R`A convex polyhedron has $${c[0][1]}$ ${nn(...c[0])} and $${c[1][1]}$ ${nn(...c[1])} as faces, and no others. Find its numbers of edges and vertices.`, a: [E, V], labels: ["E", "V"], v: [(c[0][0] * c[0][1] + c[1][0] * c[1][1]) / 2, 2 - c[0][1] - c[1][1] + (c[0][0] * c[0][1] + c[1][0] * c[1][1]) / 2], hint: R`Each edge is shared by two faces. Then use Euler's formula.`, why: [R`Adding the sides of all faces counts each edge twice: $2E=${c[0][1]}\cdot${c[0][0]}+${c[1][1]}\cdot${c[1][0]}=${2 * E}$, so $E=${E}$.`, R`$F=${c[0][1]}+${c[1][1]}=${F}$.`, R`$V=2+E-F=2+${E}-${F}=${V}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Which of these graphs are planar?`, hint: R`Test $E\le3V-6$, or $E\le2V-4$ when there are no triangles. If it passes, try to draw it.`,
          ...some(r, [
            [R`$K_4$`, true, R`$K_4$ is planar: draw a triangle with the fourth vertex inside.`],
            [R`$K_5$`, false, R`$K_5$ has $V=5$, $E=10>3\cdot5-6=9$. Not planar.`],
            [R`$K_{3,3}$`, false, R`$K_{3,3}$ has no triangles, and $E=9>2\cdot6-4=8$. Not planar.`],
            [R`$K_{2,7}$`, true, R`$K_{2,7}$ is planar: put the two vertices at top and bottom and the other seven in a row between them.`],
            [R`$K_5$ with one edge removed`, true, R`$K_5$ minus an edge is planar: its $9$ edges meet the bound $3V-6=9$, and you can draw two non-adjacent vertices inside and outside a triangle.`],
            [R`The graph of a cube`, true, R`The cube graph is planar: draw a small square inside a large one and join corners.`],
            [R`The graph of the $4$-dimensional cube ($16$ vertices, $32$ edges)`, false, R`The $4$-cube graph is bipartite, so it has no triangles, and $32>2\cdot16-4=28$. Not planar.`],
            [R`The Petersen graph ($10$ vertices, $15$ edges, shortest cycle $5$)`, false, R`In the Petersen graph every face would have at least $5$ sides: $5F\le2E=30$ gives $F\le6$, but Euler needs $F=2-10+15=7$. Not planar.`],
            [R`Any tree`, true, R`Every tree is planar: with no cycles, branches can always be spread apart.`],
          ]),
        }),
        (r) => {
          let n, E, chi, cl, col, odd;
          const adj = (a, b) => E.some((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
          const clique = (k) => { let res = null; const go = (s, i) => { if (res) return; if (s.length === k) { res = s; return; } for (let j = i; j < n; j++) if (s.every((x) => adj(x, j))) go(s.concat([j]), j + 1); }; go([], 0); return res; };
          const oddCycle = () => { for (const k of [3, 5]) { let res = null; const go = (s) => { if (res) return; if (s.length === k) { if (adj(s[0], s[k - 1])) res = s; return; } for (let j = 0; j < n; j++) if (!s.includes(j) && adj(s[s.length - 1], j)) go(s.concat([j])); }; for (let i = 0; i < n && !res; i++) go([i]); if (res) return res; } return null; };
          const want = r.int(2, 4);
          do { n = r.int(5, 6); E = rgraph(r, n, want === 2 ? 0.4 : want === 3 ? 0.5 : 0.7); chi = 1; while (colourings(n, E, chi) === 0) chi++; cl = clique(chi); odd = oddCycle(); } while (chi !== want || comps(n, E) > 1 || E.length > 12 || (chi === 4 && !cl));
          (() => { const t = []; const go = (i) => { if (col) return; if (i === n) { col = t.slice(); return; } for (let x = 0; x < chi; x++) if (!range(0, i - 1).some((j) => adj(i, j) && t[j] === x)) { t[i] = x; go(i + 1); } }; go(0); })();
          const cls = range(0, chi - 1).map((c) => "{" + range(0, n - 1).filter((i) => col[i] === c).map((i) => L[i]).join(", ") + "}");
          return { lv: 2, q: R`Find the chromatic number of this graph.`, fig: draw(n, E), a: chi, v: (() => { for (let k = 1; ; k++) if (tuples(range(1, n).map(() => k - 1), (t) => E.every(([a, b]) => t[a] !== t[b]))) return k; })(), hint: R`Look for triangles, other cliques and odd cycles, then try to colour.`, why: [chi === 2 ? R`It has an edge, so at least $2$ colours are needed.` : chi === 3 ? R`The cycle ${odd.map((x) => L[x]).join(", ")} has odd length $${odd.length}$, so $2$ colours are not enough.` : R`${cl.map((x) => L[x]).join(", ")} are all joined to each other, so at least $4$ colours are needed.`, R`$${chi}$ colours are enough: use the colour classes ${cls.join(", ")}. No edge joins two vertices of the same class.`, R`So $\chi=${chi}$.`] };
        },
        (r) => {
          const n = r.int(4, 6), cyc = range(0, n - 1).map((i) => [i, (i + 1) % n].sort()), s = (-1) ** n;
          const t = r.pick([
            [n, range(1, n - 1).map((i) => [r.int(0, i - 1), i]), `k*(k-1)^${n - 1}`, [R`This is a tree. Colour one vertex in $k$ ways.`, R`Each further vertex, taken along the tree, must avoid only the colour of its one coloured neighbour: $k-1$ ways.`, R`$P(k)=k(k-1)^{${n - 1}}$.`]],
            [n, cyc, `(k-1)^${n}${s > 0 ? "+" : "-"}(k-1)`, [R`This is the cycle $C_{${n}}$. Deleting an edge leaves a path, and contracting it leaves $C_{${n - 1}}$: $P(C_n)=k(k-1)^{n-1}-P(C_{n-1})$.`, R`Starting from $P(C_3)=k(k-1)(k-2)$ this gives $P(C_n)=(k-1)^n+(-1)^n(k-1)$.`, R`For $n=${n}$: $(k-1)^{${n}}${s > 0 ? "+" : "-"}(k-1)$.`]],
            [4, [[0, 1], [1, 2], [2, 3], [0, 3], [0, 2]], "k*(k-1)*(k-2)^2", [R`Colour A and C, which are joined: $k(k-1)$.`, R`B and D are each joined to both A and C, and not to each other: $k-2$ ways each.`, R`$P(k)=k(k-1)(k-2)^2$.`]],
            [4, [[0, 1], [1, 2], [0, 2], [2, 3]], "k*(k-1)^2*(k-2)", [R`Triangle A, B, C: $k(k-1)(k-2)$.`, R`D is joined only to C: $k-1$ ways.`, R`$P(k)=k(k-1)^2(k-2)$.`]],
            [5, [[0, 1], [1, 2], [0, 2], [2, 3], [3, 4], [2, 4]], "k*(k-1)^2*(k-2)^2", [R`Colour C first: $k$ ways.`, R`Each of the two triangles at C then has $(k-1)(k-2)$ ways for its other two vertices.`, R`$P(k)=k(k-1)^2(k-2)^2$.`]],
            [4, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], "k*(k-1)*(k-2)*(k-3)", [R`All four vertices are joined to each other, so all colours differ.`, R`Colour them in turn: $k(k-1)(k-2)(k-3)$.`]],
          ]);
          return { lv: 3, q: R`Find the chromatic polynomial $P(k)$: the number of ways to colour the vertices with $k$ colours so that adjacent vertices differ.`, fig: draw(t[0], t[1]), a: t[2], in: "k", at: [2, 3, 4, 5], v: (k) => colourings(t[0], t[1], k), hint: R`Colour the vertices one at a time and count the free colours. For a cycle, use deletion and contraction.`, why: t[3] };
        },
        (r) => {
          let M, mm, S, best;
          const N = [0, 1, 2, 3], nb = (s) => N.filter((j) => s.some((i) => M[i][j]));
          const subs = range(1, 15).map((m) => N.filter((i) => (m >> i) & 1));
          const want = r.bool(0.35);
          do {
            M = N.map(() => N.map(() => r.bool(0.42)));
            best = null; mm = 0;
            perms(4, (p) => { const s = N.filter((i) => M[i][p[i]]); if (!best || s.length > best[0].length) best = [s, p.slice()]; return false; });
            mm = best[0].length;
            S = subs.slice().sort((a, b) => b.length - nb(b).length - (a.length - nb(a).length) || a.length - b.length)[0];
          } while (M.some((x) => !x.some(Boolean)) || N.some((j) => !M.some((x) => x[j])) || (mm === 4) !== want || M.flat().filter(Boolean).length < 6);
          const pos = {}, E = [];
          N.forEach((i) => { pos[L[i]] = [0.15, i / 3]; });
          N.forEach((i) => { pos[i + 1] = [0.85, i / 3]; });
          N.forEach((i) => N.forEach((j) => { if (M[i][j]) E.push([L[i], String(j + 1)]); }));
          return { lv: 2, q: R`Workers A to D can do the jobs they are joined to. Each worker does at most one job and each job needs one worker. What is the largest number of jobs that can be filled?`, fig: fig.graph(pos, E, { w: 280, h: 220, alt: "Bipartite graph " + E.map((e) => e.join("")).join(", ") }), a: mm, v: 4 - Math.max(0, ...subs.map((s) => s.length - nb(s).length)), hint: R`Look for a group of workers whose jobs are too few (Hall's condition).`, why: [R`The assignment ${best[0].map((i) => `${L[i]}→${best[1][i] + 1}`).join(", ")} fills $${mm}$.`, mm === 4 ? R`All workers are used, so $4$ is the maximum. Hall's condition holds.` : R`The workers ${S.map((i) => L[i]).join(", ")} can together do only job${nb(S).length > 1 ? "s" : ""} ${nb(S).map((x) => x + 1).join(", ")}. So at least $${S.length - nb(S).length}$ of them stay${S.length - nb(S).length === 1 ? "s" : ""} idle, and more than $${mm}$ is impossible.`] };
        },
        {
          lv: 2, q: R`Order this proof that $K_{3,3}$ is not planar.`,
          order: [R`Suppose $K_{3,3}$ is drawn without crossings. It is connected with $V=6$, $E=9$.`, R`By Euler's formula the drawing has $F=2-6+9=5$ faces.`, R`$K_{3,3}$ is bipartite, so it has no odd cycles, and every one of these faces has at least $4$ sides.`, R`Each edge borders at most two face sides, so $4\cdot5\le2E=18$.`, R`But $20\le18$ is false, so no such drawing exists.`],
          why: [R`Euler's formula needs an actual drawing, so the assumption comes first, then the value of $F$.`, R`The bound on face sizes is then applied to those $5$ faces.`, R`Counting (face, edge) pairs in two ways gives the contradiction $20\le18$.`],
        },
        {
          lv: 2, q: R`Claim: a graph with no triangles can be coloured with $2$ colours. Which step is the first to fail?`,
          mc: [R`1. Choose a vertex $v$ in each component and colour it red.`, R`2. Colour a vertex blue if its distance from $v$ is odd, and red if it is even.`, R`3. An edge joins vertices whose distances from $v$ differ by at most $1$.`, R`4. Two neighbours at the same distance from $v$ would form a triangle, so this never happens.`, R`5. Hence adjacent vertices get different colours.`], keep: true, ans: 3,
          hint: R`Try the argument on a pentagon.`,
          why: [R`Steps 1 to 3 are correct and are the usual start of a proof about bipartite graphs.`, R`Step 4: two adjacent vertices at the same distance $d$ from $v$ create an **odd cycle**, of length up to $2d+1$, not necessarily a triangle.`, R`In $C_5$ the two vertices at distance $2$ from $v$ are adjacent, with no triangle, and $\chi(C_5)=3$. The correct hypothesis is “no odd cycles”.`],
        },
        {
          lv: 3, q: R`Write a proof: every simple planar graph has a vertex of degree at most $5$. (You may use $E\le3V-6$ for $V\ge3$.)`,
          proof: {
            model: [R`If $V\le6$, every degree is at most $V-1\le5$, so any vertex works.`, R`Let $V\geq7$ and suppose for contradiction that every vertex has degree at least $6$.`, R`By the handshake lemma $2E=\sum\deg(v)\ge6V$, so $E\ge3V$.`, R`But $E\le3V-6<3V$, a contradiction. So some vertex has degree at most $5$.`],
            rubric: [R`Handles small $V$, where the bound may not apply`, R`Negates the claim correctly: all degrees at least $6$`, R`Uses the handshake lemma to get $E\ge3V$`, R`States the contradiction with $E\le3V-6$`],
          },
        },
        {
          lv: 3, q: R`Write a proof: a $k$-regular bipartite graph ($k\ge1$) with parts $X,Y$ has a perfect matching.`,
          hint: R`Count the edges leaving a set $S\subseteq X$, and use Hall's theorem.`,
          proof: {
            model: [R`Counting edges from each side, $k|X|=|E|=k|Y|$, so $|X|=|Y|$.`, R`Let $S\subseteq X$. Exactly $k|S|$ edges leave $S$, and all of them end in $N(S)$.`, R`Each vertex of $N(S)$ is the end of only $k$ edges in total, so $k|S|\le k|N(S)|$, that is $|S|\le|N(S)|$.`, R`Hall's condition holds, so there is a matching covering $X$. As $|X|=|Y|$, it covers $Y$ too and is perfect.`],
            rubric: [R`Shows $|X|=|Y|$`, R`Counts the edges between $S$ and $N(S)$ from both ends`, R`Deduces Hall's condition for every $S$`, R`Concludes that the matching is perfect, not just that it covers $X$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    algorithms: {
      guide: {
        ideas: [
          R`$f=O(g)$: there are $c,n_0$ with $f(n)\le c\,g(n)$ for all $n\ge n_0$. $f=\Omega(g)$ means $g=O(f)$. $f=\Theta(g)$ means both. $f=o(g)$: $\frac{f(n)}{g(n)}\to0$.`,
          R`Growth ladder: $1\prec\log n\prec n^{\varepsilon}\prec n\prec n\log n\prec n^2\prec n^3\prec2^n\prec3^n\prec n!\prec n^n$ (with $0<\varepsilon<1$).`,
          R`**Master theorem** for $T(n)=aT(n/b)+\Theta(n^c)$: compare $c$ with $\log_ba$. Smaller: $\Theta(n^{\log_ba})$. Equal: $\Theta(n^c\log n)$. Larger: $\Theta(n^c)$.`,
          R`Binary search: $\lfloor\log_2n\rfloor+1$ probes at worst. Merge sort: $\Theta(n\log n)$. Any comparison sort needs at least $\lceil\log_2n!\rceil$ comparisons in the worst case.`,
          R`**Dijkstra** finds shortest paths when no edge length is negative: always finalize the unfinished vertex with the smallest tentative distance.`,
        ],
        approach: [
          R`For loops, write the running time as a sum and simplify it. Loops that double or halve contribute $\log n$.`,
          R`To compare two functions, take the limit of the ratio, or take logarithms of both.`,
          R`To prove $f=O(g)$, exhibit $c$ and $n_0$. To disprove it, show that $f/g$ is unbounded.`,
          R`For divide and conquer, find $a$ (subproblems), $b$ (shrink factor) and $c$ (the power of the extra work).`,
        ],
        ex: {
          q: R`Find the growth of $T(n)=3T(n/2)+n$.`,
          s: [R`Here $a=3$, $b=2$, $c=1$, and $\log_23\approx1.585$.`, R`$c<\log_ba$, so the subproblems dominate.`],
          a: R`$T(n)=\Theta(n^{\log_23})$`,
        },
        traps: [
          R`$O$ is only an upper bound: $n=O(n^3)$ is true. Use $\Theta$ for the exact growth.`,
          R`$2^{2n}=4^n$ is not $O(2^n)$, although $2^{n+5}$ is.`,
          R`Bases of logarithms don't matter outside an exponent, but $2^{\log_2n}=n$ and $4^{\log_2n}=n^2$.`,
        ],
        fig: fig.plot({ x: [0, 12], y: [0, 60], fns: [{ f: (x) => (x >= 1 ? Math.log2(x) : NaN), label: "log n", at: 11 }, { f: (x) => x, label: "n", at: 11 }, { f: (x) => (x >= 1 ? x * Math.log2(x) : NaN), label: "n log n", at: 11, c: 3 }, { f: (x) => x * x, label: "n²", at: 6.2, c: 4 }, { f: (x) => 2 ** x, label: "2ⁿ", at: 4.9, c: 2, dash: true }] }),
        figcap: R`Common growth rates. $2^n$ overtakes $n^2$ for good after $n=4$.`,
      },
      qs: [
        (r) => {
          const lad = [[R`\log n`], [R`(\log n)^2`], [R`\sqrt n`], ["n", R`5n+\log n`, R`2^{\log_2n}`], [R`n\log n`, R`\log(n!)`], [R`n\sqrt n`], ["n^2", R`4^{\log_2n}`, R`3n^2+n\log n`], [R`n^2\log n`], ["n^3"], ["2^n", "2^{n+7}"], [R`n\,2^n`], ["3^n"], ["n!"], ["n^n"]];
          const up = r.bool(0.7), k = r.sample(range(0, lad.length - 1), r.int(4, 6)).sort((a, b) => a - b), s = k.map((i) => r.pick(lad[i])), note = { [R`2^{\log_2n}`]: R`$2^{\log_2n}=n$`, [R`4^{\log_2n}`]: R`$4^{\log_2n}=n^2$`, [R`\log(n!)`]: R`$\log(n!)=\Theta(n\log n)$`, "2^{n+7}": R`$2^{n+7}=128\cdot2^n$`, [R`5n+\log n`]: R`$5n+\log n=\Theta(n)$`, [R`3n^2+n\log n`]: R`$3n^2+n\log n=\Theta(n^2)$` };
          const nt = s.filter((x) => note[x]).map((x) => note[x]);
          return { q: R`Order these $${s.length}$ functions from ${up ? "slowest to fastest" : "fastest to slowest"} growing.`, order: (up ? s : s.slice().reverse()).map((x) => "$" + x + "$"), hint: R`Simplify each to its place on the ladder: logs, powers, exponentials, factorials.`, why: [nt.length ? R`Simplify first: ${nt.join(", ")}.` : R`Any power of $\log n$ is below any positive power of $n$, which is below any exponential.`, R`From slow to fast, the ratio of each to the next tends to $0$: $${s.join(R`\ \prec\ `)}$.`] };
        },
        (r) => {
          const a = r.int(2, 5), b = r.int(1, 9), d = r.int(1, 20), c = a + r.int(1, 2);
          let N = 1;
          const ok = (n) => a * n * n + b * n + d <= c * n * n;
          while (!ok(N)) N++;
          let v = 0;
          for (let n = 1; n < 200; n++) if (!ok(n)) v = n;
          return { q: R`To show $${f.poly([a, b, d], "n")}=O(n^2)$ you choose $c=${c}$. What is the smallest positive integer $n_0$ with $${f.poly([a, b, d], "n")}\le${c}n^2$ for all $n\ge n_0$?`, a: N, v: v + 1, hint: R`The condition is $${f.lc([b, d], ["n", ""])}\le ${f.co(c - a)}n^2$.`, why: [R`The condition simplifies to $${f.lc([b, d], ["n", ""])}\le ${f.co(c - a)}n^2$. Dividing by $n^2$, the left side decreases, so once true it stays true.`, N > 1 ? R`At $n=${N - 1}$: $${b * (N - 1) + d}>${(c - a) * (N - 1) ** 2}$, fails.` : R`Check the first value.`, R`At $n=${N}$: $${b * N + d}\le${(c - a) * N * N}$, holds. So $n_0=${N}$.`] };
        },
        (r) => {
          const T = (x) => R`\texttt{${x}}`, code = (ls) => R`$$\begin{array}{l}${ls.map(([d, s]) => R`\hspace{${d * 1.3}em}` + T(s)).join(R`\\ `)}\end{array}$$`;
          const c = r.pick([
            [[[0, "for i = 1 to n:"], [1, "for j = 1 to i:"], [2, "work"]], R`n^2`, [R`The inner loop runs $i$ times, so the total is $1+2+\dots+n=\frac{n(n+1)}2$.`, R`That is $\Theta(n^2)$.`]],
            [[[0, "i = n"], [0, "while i > 1:"], [1, "work"], [1, "i = i / 2"]], R`\log n`, [R`$i$ is halved each time, so it takes about $\log_2n$ rounds to reach $1$.`, R`That is $\Theta(\log n)$.`]],
            [[[0, "for i = 1 to n:"], [1, "j = 1"], [1, "while j < n:"], [2, "work"], [2, "j = 2 * j"]], R`n\log n`, [R`The inner loop doubles $j$ up to $n$: about $\log_2n$ rounds, whatever $i$ is.`, R`$n$ outer rounds give $\Theta(n\log n)$.`]],
            [[[0, "for i = 1 to n:"], [1, "for j = i to n step i:"], [2, "work"]], R`n\log n`, [R`The inner loop visits the multiples of $i$ up to $n$: $\lfloor n/i\rfloor$ rounds.`, R`The total is about $n\left(1+\frac12+\dots+\frac1n\right)=\Theta(n\log n)$.`]],
            [[[0, "i = 1"], [0, "while i * i <= n:"], [1, "work"], [1, "i = i + 1"]], R`\sqrt n`, [R`The loop stops when $i^2>n$, that is after $\lfloor\sqrt n\rfloor$ rounds.`, R`That is $\Theta(\sqrt n)$.`]],
            [[[0, "i = n"], [0, "while i >= 1:"], [1, "for j = 1 to i:"], [2, "work"], [1, "i = i / 2"]], R`n`, [R`The inner loop costs $n$, then $\frac n2$, then $\frac n4$, and so on.`, R`The geometric sum is below $2n$ and at least $n$, so $\Theta(n)$, not $n\log n$.`]],
            [[[0, "for i = 1 to n:"], [1, "for j = i to n:"], [2, "for k = i to j:"], [3, "work"]], R`n^3`, [R`The count is the number of triples $1\le i\le k\le j\le n$, which is $\binom{n+2}3$.`, R`That is about $\frac{n^3}6$, so $\Theta(n^3)$.`]],
          ]);
          const wrong = { [R`n^2`]: ["n", R`n\log n`, "n^3"], [R`\log n`]: ["n", R`\sqrt n`, R`n\log n`], [R`n\log n`]: ["n", "n^2", R`\log n`], [R`\sqrt n`]: ["n", R`\log n`, "n^2"], n: [R`n\log n`, "n^2", R`\log n`], "n^3": ["n^2", R`n^2\log n`, R`n\log n`] }[c[1]];
          return { lv: 2, q: R`How often is “work” done, as a function of $n$?${code(c[0])}`, mc: [c[1], ...wrong].map((x) => R`$\Theta(${x})$`), hint: R`Write the number of inner rounds for a given value of the outer variable, then add up.`, why: c[2] };
        },
        (r) => {
          let a, b, c, Lg;
          do { b = r.int(2, 4); a = r.int(1, 9); c = r.int(0, 3); Lg = Math.log(a) / Math.log(b); } while (Math.abs(Lg - c) > 1.7 || (a === 1 && c === 0 && b === 4));
          const I = Math.abs(Lg - Math.round(Lg)) < 1e-9, li = Math.round(Lg), eq = I && li === c, pw = (e) => (e === 0 ? "1" : e === 1 ? "n" : `n^{${e}}`), pl = I ? pw(li) : R`n^{\log_{${b}}${a}}`, lg = (s) => (s === "1" ? R`\log n` : s + R`\log n`);
          const ans = eq ? lg(pw(c)) : Lg > c ? pl : pw(c), W = [pl, pw(c), lg(pw(c)), pw(c + 1), lg(pl)].filter((x) => x !== ans);
          return { lv: 2, q: R`Find the growth of $T(n)=${a === 1 ? "" : a}T(n/${b})+${pw(c)}$.`, mc: [ans, ...[...new Set(W)].slice(0, 3)].map((x) => R`$\Theta(${x})$`), hint: R`Compare $\log_{${b}}${a}$ with the power of the extra work.`, why: [R`$a=${a}$, $b=${b}$, $c=${c}$, and $\log_{${b}}${a}${I ? "=" + li : R`\approx` + Lg.toFixed(3)}$.`, eq ? R`They are equal, so every level of the recursion costs the same, and there are $\Theta(\log n)$ levels.` : Lg > c ? R`$c$ is smaller, so the cost is dominated by the leaves of the recursion tree.` : R`$c$ is larger, so the top level dominates.`, R`$T(n)=\Theta(${ans})$.`] };
        },
        (r) => {
          const n = r.pick([100, 500, 1000, 2000, 5000, 10000, 1000000, 64, 128, 300, 750, 4095, 4096]), w = (m) => (m === 0 ? 0 : 1 + w(Math.floor(m / 2))), k = Math.floor(Math.log2(n)) + 1;
          return { q: R`A sorted list has $${n}$ entries. At most how many entries does binary search look at before it finds its target or knows that it's missing?`, a: k, v: w(n), hint: R`Each probe leaves at most half of the remaining entries (rounded down).`, why: [R`After one probe at most $\lfloor n/2\rfloor$ entries are left, so the worst case is $\lfloor\log_2n\rfloor+1$.`, R`$2^{${k - 1}}=${2 ** (k - 1)}\le${n}<2^{${k}}=${2 ** k}$, so $\lfloor\log_2${n}\rfloor=${k - 1}$.`, R`That gives $${k}$ probes.`] };
        },
        (r) => {
          const n = r.int(5, 7), a = r.sample(range(1, 9), n), inv = [];
          a.forEach((x, i) => a.slice(i + 1).forEach((y) => { if (x > y) inv.push([x, y]); }));
          const b = a.slice();
          let sw = 0;
          for (let i = 1; i < n; i++) for (let j = i; j > 0 && b[j - 1] > b[j]; j--) { [b[j - 1], b[j]] = [b[j], b[j - 1]]; sw++; }
          const per = a.map((x, i) => a.slice(0, i).filter((y) => y > x).length);
          return { lv: 2, q: R`Insertion sort puts $${a.join(",\\,")}$ in increasing order by swapping neighbours that are out of order. How many swaps does it make?`, a: inv.length, v: sw, hint: R`Each swap fixes exactly one pair that is out of order. How many such pairs are there?`, why: [R`A swap of neighbours that are out of order removes exactly one inversion (a larger number somewhere before a smaller one), so the number of swaps is the number of inversions.`, R`For each entry count the larger ones before it: $${per.join(",\\,")}$.`, R`Total: $${inv.length}$. The worst case for $${n}$ entries would be $\binom{${n}}2=${C(n, 2)}$.`] };
        },
        (r) => {
          const w = range(1, 9).map(() => r.int(1, 12)), E = GE.map((e, i) => [...e, w[i]]), D = Array(6).fill(Infinity), done = [], prev = [];
          D[0] = 0;
          while (done.length < 6) { const u = range(0, 5).filter((i) => !done.includes(i)).sort((x, y) => D[x] - D[y])[0]; done.push(u); E.forEach(([a, b, c]) => { [[a, b], [b, a]].forEach(([p, q]) => { if (p === u && D[u] + c < D[q]) { D[q] = D[u] + c; prev[q] = u; } }); }); }
          let best = Infinity;
          const go = (u, seen, l) => { if (u === 5) { best = Math.min(best, l); return; } E.forEach(([a, b, c]) => { const v = a === u ? b : b === u ? a : -1; if (v >= 0 && !seen.includes(v)) go(v, seen.concat([v]), l + c); }); };
          go(0, [0], 0);
          const path = [5];
          while (path[0] !== 0) path.unshift(prev[path[0]]);
          return { lv: 2, q: R`Find the length of a shortest path from A to F.`, fig: draw(6, E, GRID), a: D[5], v: best, hint: R`Dijkstra: repeatedly finalize the vertex with the smallest tentative distance from A, then update its neighbours.`, why: [R`Vertices are finalized in the order ${done.slice(0, done.indexOf(5) + 1).map((v) => `${L[v]} ($${D[v]}$)`).join(", ")}, with their distances from A.`, R`Tracing back, a shortest path is ${path.map((x) => L[x]).join("-")}.`, R`Its length is $${path.slice(1).map((v, i) => E.find((e) => (e[0] === path[i] && e[1] === v) || (e[1] === path[i] && e[0] === v))[2]).join("+")}=${D[5]}$.`] };
        },
        (r) => {
          const n = r.int(4, 10), F = f.fact(n), k = Math.ceil(Math.log2(F));
          let v = 0;
          while (2 ** v < F) v++;
          return { lv: 3, q: R`By the decision-tree argument, at least how many comparisons must every comparison sort of $${n}$ distinct items make in its worst case?`, a: k, v, hint: R`A binary tree of depth $k$ has at most $2^k$ leaves. How many different outcomes must there be?`, why: [R`The $${n}!=${F}$ possible orders must lead to different leaves of a binary decision tree.`, R`Depth $k$ gives at most $2^k$ leaves, so $2^k\ge${F}$.`, R`$2^{${k - 1}}=${2 ** (k - 1)}<${F}\le2^{${k}}=${2 ** k}$, so at least $${k}$ comparisons.`] };
        },
        (r) => ({
          lv: 2, q: R`Select the true statements (as $n\to\infty$, all functions positive).`, hint: R`Look at the ratio of the two sides.`,
          ...some(r, [
            [R`$2^{n+5}=O(2^n)$`, true, R`$2^{n+5}=32\cdot2^n$, so $c=32$ works.`],
            [R`$2^{2n}=O(2^n)$`, false, R`$\frac{2^{2n}}{2^n}=2^n$ is unbounded, so $2^{2n}\ne O(2^n)$.`],
            [R`$\log(n^5)=\Theta(\log n)$`, true, R`$\log(n^5)=5\log n$, a constant multiple of $\log n$.`],
            [R`$n\log n=\Theta(n^2)$`, false, R`$\frac{n\log n}{n^2}=\frac{\log n}n\to0$, so $n\log n$ is $O(n^2)$ but not $\Theta(n^2)$.`],
            [R`If $f=O(g)$, then $2^{f}=O(2^{g})$`, false, R`$f=2n$, $g=n$ has $f=O(g)$ but $4^n\neq O(2^n)$. So $2^f=O(2^g)$ can fail.`],
            [R`If $f=O(g)$ and $g=O(h)$, then $f=O(h)$`, true, R`$f\le c_1g\le c_1c_2h$ for large $n$, so $O$ is transitive.`],
            [R`For all $f,g$: $f=O(g)$ or $g=O(f)$`, false, R`Two functions may be incomparable: let $f$ be $n$ for even $n$ and $1$ for odd $n$, and $g$ the other way round.`],
            [R`$f+g=\Theta(\max(f,g))$`, true, R`$\max(f,g)\le f+g\le2\max(f,g)$ for positive functions.`],
            [R`$(\log n)^{10}=O(n^{0.1})$`, true, R`Every power of $\log n$ grows more slowly than every positive power of $n$, so $(\log n)^{10}=O(n^{0.1})$.`],
          ]),
        }),
        {
          lv: 3, q: R`Write a proof: $\log(n!)=\Theta(n\log n)$.`,
          hint: R`For the lower bound, keep only the larger half of the factors.`,
          proof: {
            model: [R`Upper bound: $\log(n!)=\sum_{k=1}^n\log k\le n\log n$, since each of the $n$ terms is at most $\log n$. So $\log(n!)=O(n\log n)$.`, R`Lower bound: at least $\frac n2$ of the terms have $k\ge\frac n2$, and the other terms are $\ge0$. So $\log(n!)\ge\frac n2\log\frac n2$.`, R`For $n\ge4$ we have $\frac n2\ge\sqrt n$, so $\log\frac n2\ge\frac12\log n$.`, R`Hence $\log(n!)\ge\frac14n\log n$ for $n\ge4$, and $\log(n!)=\Omega(n\log n)$. Together this gives $\Theta(n\log n)$.`],
            rubric: [R`Writes $\log(n!)$ as a sum of logarithms`, R`Upper bound: each term is at most $\log n$`, R`Lower bound: uses about half of the terms, each at least $\log(n/2)$`, R`Handles $\log(n/2)$ against $\log n$ with explicit constants (or uses Stirling correctly)`],
          },
        },
      ],
    },
  });
})();
