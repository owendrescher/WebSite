/* Probability */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  const some = (r, pool, k = 4) => {
    let s;
    do { s = r.sample(pool, k); } while (s.every((x) => x[1]) || s.every((x) => !x[1]));
    return { multi: s.map((x) => [x[0], x[1]]), why: s.map((x) => x[2]) };
  };
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  const sum = (a) => a.reduce((x, y) => x + y, 0), prod = (a) => a.reduce((x, y) => x * y, 1);
  const C = f.binom, fr = f.fr, F = f.frac, d4 = (x) => +x.toFixed(4);
  /* tuples in {lo..hi}^n satisfying g, and the sum of g over them */
  const tot = (n, lo, hi, g) => { let s = 0; const t = []; const go = (i) => { if (i === n) { s += +g(t); return; } for (let x = lo; x <= hi; x++) { t[i] = x; go(i + 1); } }; go(0); return s; };
  const perms = (n, g) => { let c = 0; const p = [], u = []; const go = () => { if (p.length === n) { c += +g(p); return; } for (let i = 0; i < n; i++) if (!u[i]) { u[i] = 1; p.push(i); go(); p.pop(); u[i] = 0; } }; go(); return c; };
  const bell = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI), Phi = (z) => 0.5 + (z >= 0 ? 1 : -1) * num.int(bell, 0, Math.abs(z), 300);
  const dbl = (g, a, b, c, d, n = 60) => num.int((x) => num.int((y) => g(x, y), typeof c === "function" ? c(x) : c, typeof d === "function" ? d(x) : d, n), a, b, n);
  const pmfBin = (n, p, k) => C(n, k) * p ** k * (1 - p) ** (n - k), pmfPoi = (l, k) => (Math.exp(-l) * l ** k) / f.fact(k);
  const pT = (t) => (/\\frac/.test(t) ? R`\left(${t}\right)` : t);
  const square = (pts, o = {}) => fig.plot({ x: [-0.1, 1.15], y: [-0.1, 1.15], equal: true, w: 220, step: [1, 1], polys: [{ pts: [[0, 0], [1, 0], [1, 1], [0, 1]], c: 3, fill: false }, { pts, c: 1 }], ...o });

  MQ.add("probability", {
    /* ------------------------------------------------------------ */
    axioms: {
      guide: {
        ideas: [
          R`**Axioms**: $\P(A)\ge0$, $\P(\Omega)=1$, and $\P(A_1\cup A_2\cup\cdots)=\sum\P(A_i)$ for pairwise disjoint events.`,
          R`Consequences: $\P(A^c)=1-\P(A)$; $A\subseteq B$ gives $\P(A)\le\P(B)$; $\P(A\cup B)=\P(A)+\P(B)-\P(A\cap B)$; union bound $\P(\bigcup A_i)\le\sum\P(A_i)$.`,
          R`**Equally likely outcomes**: $\P(A)=\frac{|A|}{|\Omega|}$. Count both with the same model (both ordered, or both unordered).`,
          R`**Inclusion-exclusion** for three events: $\sum\P(A_i)-\sum\P(A_i\cap A_j)+\P(A_1\cap A_2\cap A_3)$, and so on with alternating signs.`,
          R`**Geometric probability**: a uniform point in a region lands in a subset with probability (area of subset)/(area of region).`,
        ],
        approach: [
          R`Say what one outcome looks like and check that your outcomes are equally likely.`,
          R`“At least one”: use the complement. “Neither”, “exactly one”: fill in a Venn diagram from the middle.`,
          R`For cards and urns drawn without replacement, use unordered hands: $\binom nk$ on the bottom.`,
          R`For two waiting or arrival times, draw the square, shade the event and compute an area.`,
        ],
        ex: {
          q: R`Six cards numbered $1$ to $6$ are shuffled into a row. What is the probability that cards $1$ and $2$ are next to each other?`,
          s: [R`Outcomes: all $6!=720$ orders, equally likely.`, R`Favourable: glue $1$ and $2$ into one block. There are $5!$ orders of the five objects and $2$ orders inside the block: $2\cdot120=240$.`, R`$\P=\frac{240}{720}=\frac13$.`],
          a: R`$\frac13$`,
        },
        traps: [
          R`The sums of two dice are not equally likely. Use the $36$ ordered pairs.`,
          R`$\P(A\cup B)=\P(A)+\P(B)$ needs $A\cap B=\varnothing$. $\P(A\cap B)=\P(A)\P(B)$ needs independence. They are different conditions.`,
          R`Picking “the pair of kings, then the pair of fives” and also “fives, then kings” counts each two-pair hand twice.`,
        ],
        fig: fig.venn("A", "B", { shade: ["l", "m", "r"], n: { l: "0.3", m: "0.2", r: "0.1", o: "0.4" } }),
        figcap: R`$\P(A)=0.5$, $\P(B)=0.3$, $\P(A\cap B)=0.2$. The union is $0.5+0.3-0.2=0.6$, since the middle would be counted twice.`,
      },
      qs: [
        (r) => {
          const m = r.int(5, 20), l = r.int(10, 35), q = r.int(8, 30), o = 100 - m - l - q, p = (x) => d4(x / 100);
          const [a, b] = r.pick([["owns a bicycle", "owns a car"], ["speaks French", "speaks Spanish"], ["plays chess", "plays tennis"], ["has a cat", "has a dog"]]);
          return {
            q: R`A random person ${a} with probability $${p(l + m)}$, ${b} with probability $${p(q + m)}$, and both with probability $${p(m)}$. Find the probability of (i) neither and (ii) exactly one of the two.`,
            a: [fr(o, 100), fr(l + q, 100)], labels: [R`\text{(i)}`, R`\text{(ii)}`], v: [1 - (l + m + q + m - m) / 100, (l + m + q + m - 2 * m) / 100],
            hint: R`Fill in a Venn diagram, starting with the middle.`, whyfig: fig.venn("A", "B", { shade: ["l", "r"], n: { l: p(l), m: p(m), r: p(q), o: p(o) } }),
            why: [R`Union: $${p(l + m)}+${p(q + m)}-${p(m)}=${p(l + m + q)}$. Neither is the complement: $${p(o)}$.`, R`Exactly one: the first only is $${p(l + m)}-${p(m)}=${p(l)}$, the second only is $${p(q + m)}-${p(m)}=${p(q)}$.`, R`Add: $${p(l + q)}$.`],
          };
        },
        (r) => {
          const k = r.int(0, 4), m = r.int(2, 5), s = r.int(4, 10), d = r.int(1, 4);
          const c = [
            [R`the sum is exactly $${s}$`, (t) => t[0] + t[1] === s, R`The pairs are $(x,${s}-x)$ with both entries from $1$ to $6$.`],
            [R`the larger of the two numbers (or the common value) is exactly $${m}$`, (t) => Math.max(...t) === m, R`Both at most $${m}$: $${m * m}$ pairs. Both at most $${m - 1}$: $${(m - 1) ** 2}$ pairs. Subtract.`],
            [R`the two numbers differ by exactly $${d}$`, (t) => Math.abs(t[0] - t[1]) === d, R`The smaller number can be $1,\dots,${6 - d}$, and each case has two orders.`],
            [R`at least one of the numbers is at most $${m}$`, (t) => Math.min(...t) <= m, R`Complement: both numbers exceed $${m}$, which is $${6 - m}^2=${(6 - m) ** 2}$ ${m === 5 ? "pair" : "pairs"} out of $36$.`],
            [R`the product is at most $${s}$`, (t) => t[0] * t[1] <= s, R`Count by the first number $x$: the second can be up to $\lfloor${s}/x\rfloor$, at most $6$. That gives $${range(1, 6).map((x) => Math.min(6, Math.floor(s / x))).join("+")}$.`],
          ][k], n = tot(2, 1, 6, c[1]);
          return { q: R`Two fair dice are rolled. What is the probability that ${c[0]}?`, a: fr(n, 36), v: [() => (6 - Math.abs(s - 7)) / 36, () => (2 * m - 1) / 36, () => (12 - 2 * d) / 36, () => 1 - (1 - m / 6) ** 2, () => sum(range(1, 6).map((x) => Math.min(6, Math.floor(s / x)))) / 36][k](), hint: R`Use the $36$ equally likely ordered pairs.`, why: [c[2], R`That is $${n}$ favourable pairs, so $\P=${n === 36 ? 1 : R`\frac{${n}}{36}`}${f.gcd(n, 36) > 1 && n < 36 ? "=" + F(n, 36) : ""}$.`] };
        },
        (r) => {
          const a = r.int(3, 6), b = r.int(3, 6), k = r.int(2, 4), all = r.bool(0.35), j = r.int(1, k - 1);
          let v = 0, T = 0;
          for (let s = 0; s < 1 << (a + b); s++) { let x = 0, y = 0; for (let i = 0; i < a + b; i++) if ((s >> i) & 1) i < a ? x++ : y++; if (x + y === k) { T++; if (all ? x === k || y === k : x === j) v++; } }
          const n = all ? C(a, k) + C(b, k) : C(a, j) * C(b, k - j), D = C(a + b, k);
          return {
            q: R`A bag has $${a}$ red and $${b}$ blue balls. $${k}$ are drawn at random without replacement. What is the probability that ${all ? "they all have the same colour" : R`exactly $${j}$ ${j > 1 ? "are" : "is"} red`}?`, a: fr(n, D), v: v / T,
            hint: R`Treat the balls as distinguishable. All $\binom{${a + b}}{${k}}$ unordered draws are equally likely.`,
            why: [R`Number of draws: $\binom{${a + b}}{${k}}=${D}$.`, all ? R`All red or all blue: $\binom{${a}}{${k}}+\binom{${b}}{${k}}=${C(a, k)}+${C(b, k)}=${n}$.` : R`Choose the red and the blue: $\binom{${a}}{${j}}\binom{${b}}{${k - j}}=${C(a, j)}\cdot${C(b, k - j)}=${n}$.`, R`$\P=\frac{${n}}{${D}}${f.gcd(n, D) > 1 ? "=" + F(n, D) : ""}$.`],
          };
        },
        (r) => {
          const c = r.pick([
            ["two pair (two ranks twice, a third rank once)", R`\binom{13}2\binom42^2\cdot44`, [R`13\cdot12\binom42^2\cdot44`, R`\binom{13}2\binom42^2\cdot48`, R`\binom{13}2\binom42\cdot44`], R`Choose the two paired ranks together (order between them doesn't matter): $\binom{13}2$. Choose suits for each pair: $\binom42^2$.`, R`The fifth card has one of the other $11$ ranks: $44$ cards. Using $13\cdot12$ would count each hand twice, and $48$ would allow full houses.`],
            ["a full house (three of one rank, two of another)", R`13\cdot12\binom43\binom42`, [R`\binom{13}2\binom43\binom42`, R`13\cdot13\binom43\binom42`, R`13\binom43\binom{48}2`], R`The triple and the pair play different roles, so choose the ranks in order: $13\cdot12$. Choosing $\binom{13}2$ would miss half of the hands.`, R`Choose suits: $\binom43$ for the triple and $\binom42$ for the pair.`],
            ["exactly one pair (one rank twice, three other different ranks)", R`13\binom42\binom{12}3\cdot4^3`, [R`13\binom42\cdot48\cdot44\cdot40`, R`13\binom42\binom{50}3`, R`13\binom42\binom{12}3\cdot4`], R`Choose the paired rank and its suits: $13\binom42$.`, R`The other three ranks are an unordered choice, $\binom{12}3$, with a free suit for each: $4^3$. Writing $48\cdot44\cdot40$ would order those three cards and count each hand $3!$ times.`],
            ["three of a kind (one rank three times, two other different ranks)", R`13\binom43\binom{12}2\cdot4^2`, [R`13\binom43\cdot48\cdot44`, R`13\binom43\binom{49}2`, R`13\binom43\binom{48}2`], R`Choose the rank and the suits of the triple: $13\binom43$.`, R`The other two ranks must differ from each other: $\binom{12}2$, with $4^2$ suits. $\binom{48}2$ would include full houses, and $48\cdot44$ would count each hand twice.`],
            ["a flush (all five cards in one suit, straights included)", R`4\binom{13}5`, [R`\binom{13}5`, R`4\cdot13\cdot12\cdot11\cdot10\cdot9`, R`13\binom{4}{1}^5`], R`Choose the suit: $4$ ways.`, R`Choose five of its $13$ cards, unordered: $\binom{13}5$. The product $13\cdot12\cdot11\cdot10\cdot9$ would count each hand $5!$ times.`],
          ]);
          return { lv: 2, q: R`A five-card hand is dealt from a $52$-card deck. The probability of ${c[0]} is a count divided by $\binom{52}5$. Which count?`, mc: [c[1], ...c[2]].map((x) => `$${x}$`), hint: R`Build the hand in stages and check that each hand is built exactly once.`, why: [c[3], c[4], R`The count is $${c[1]}$.`] };
        },
        (r) => {
          const n = r.int(3, 5), d = r.pick([6, 7, 8, 10, 12].filter((x) => x >= n)), g = prod(range(0, n - 1).map((i) => d - i)), T = d ** n;
          const w = { 6: "fair dice are rolled", 7: "people are asked on which day of the week they were born (all days equally likely)", 8: "people each pick one of 8 doors at random", 10: "people each think of a random digit", 12: "people are asked for their birth month (all 12 equally likely)" }[d];
          return { lv: 2, q: R`$${n}$ ${w}. What is the probability that at least two results agree?`, a: fr(T - g, T), v: tot(n, 1, d, (t) => new Set(t).size < n) / T, hint: R`Find the probability that all results are different.`, why: [R`All different: $\frac{${range(0, n - 1).map((i) => d - i).join(R`\cdot`)}}{${d}^{${n}}}=${F(g, T)}$.`, R`Complement: $1-${F(g, T)}=${F(T - g, T)}$.`] };
        },
        (r) => {
          let a, b;
          do { a = r.int(3, 9); b = r.int(3, 9); } while (a + b <= 10 || a === b);
          const lo = a + b - 10, hi = Math.min(a, b);
          return {
            lv: 2, q: R`$\P(A)=${a / 10}$ and $\P(B)=${b / 10}$, and nothing else is known. What are the smallest and largest possible values of $\P(A\cap B)$?`, a: [fr(lo, 10), fr(hi, 10)], labels: [R`\min`, R`\max`],
            v: (() => { let m = 99, M = -1; for (let s = 0; s < 1024; s++) { let c = 0, i1 = 0; for (let i = 0; i < 10; i++) if ((s >> i) & 1) { c++; if (i < a) i1++; } if (c === b) { m = Math.min(m, i1); M = Math.max(M, i1); } } return [m / 10, M / 10]; })(),
            hint: R`The union can't exceed $1$, and the intersection is inside both events.`,
            why: [R`$1\ge\P(A\cup B)=${a / 10}+${b / 10}-\P(A\cap B)$, so $\P(A\cap B)\ge${lo / 10}$. Equality holds when $A\cup B=\Omega$.`, R`$A\cap B$ lies in both events, so $\P(A\cap B)\le\min(${a / 10},${b / 10})=${hi / 10}$. Equality holds when the smaller event is inside the larger.`],
          };
        },
        (r) => ({
          lv: 2, q: R`$A$, $B$, $C$ are events. Which statements are always true?`, hint: R`Look for a counterexample with one coin flip or one die.`,
          ...some(r, [
            [R`$\P(A\setminus B)=\P(A)-\P(A\cap B)$`, true, R`$A$ is the disjoint union of $A\setminus B$ and $A\cap B$, so $\P(A\setminus B)=\P(A)-\P(A\cap B)$.`],
            [R`$\P(A\setminus B)=\P(A)-\P(B)$`, false, R`$\P(A\setminus B)=\P(A)-\P(B)$ needs $B\subseteq A$. With $A=\varnothing$ and $B=\Omega$ it would give $-1$.`],
            [R`If $\P(A)=0$ then $A=\varnothing$`, false, R`A uniform point of $[0,1]$ equals $\frac12$ with probability $0$, but the event isn't empty.`],
            [R`If $\P(A)=1$ and $\P(B)=1$ then $\P(A\cap B)=1$`, true, R`$\P(A^c\cup B^c)\le0+0$, so two events of probability $1$ also happen together with probability $1$.`],
            [R`If $\P(A)+\P(B)>1$ then $A$ and $B$ can happen together`, true, R`Disjoint events satisfy $\P(A)+\P(B)=\P(A\cup B)\le1$, so a total above $1$ forces $A\cap B\neq\varnothing$.`],
            [R`If $\P(A)+\P(B)=1$ then $B=A^c$`, false, R`For one fair coin take $A=B=\{\text{heads}\}$: the probabilities add to $1$, but $B\ne A^c$.`],
            [R`If $\P(A\cup B)=\P(A)+\P(B)$ then $\P(A\cap B)=0$`, true, R`Inclusion-exclusion gives $\P(A\cap B)=\P(A)+\P(B)-\P(A\cup B)=0$.`],
            [R`If $\P(A\cap B\cap C)=0$ then $\P(A\cup B\cup C)=\P(A)+\P(B)+\P(C)$`, false, R`The pairs may still overlap. With $A=B=\Omega$ and $C=\varnothing$ the triple intersection is empty, but the sum is $2$.`],
          ]),
        }),
        (r) => {
          const n = r.int(4, 6), k = r.int(0, 2), der = (m) => Math.round(f.fact(m) * sum(range(0, m).map((i) => (i % 2 ? -1 : 1) / f.fact(i))));
          const A = k === 2 ? f.fact(n) - der(n) : C(n, k) * der(n - k), fx = (p) => p.filter((x, i) => x === i).length;
          return {
            lv: 3, q: R`$${n}$ letters are put into $${n}$ addressed envelopes at random. What is the probability that ${["no letter is", "exactly one letter is", "at least one letter is"][k]} in its correct envelope?`, a: fr(A, f.fact(n)), v: perms(n, (p) => (k === 2 ? fx(p) > 0 : fx(p) === k)) / f.fact(n),
            hint: R`Let $A_i$ be “letter $i$ is correct”. Then $\P(A_{i_1}\cap\dots\cap A_{i_j})=\frac{(n-j)!}{n!}$.`,
            why: [R`In $\P(\bigcup A_i)$ the $j$-fold terms add up to $\binom nj\frac{(n-j)!}{n!}=\frac1{j!}$. So $\P(\text{none of }m\text{ correct})=1-\frac1{1!}+\frac1{2!}-\dots\pm\frac1{m!}$.`, k === 1 ? R`Choose the correct letter ($${n}$ ways). The other $${n - 1}$ must all be wrong: $${der(n - 1)}$ of the $${n - 1}!$ orders.` : R`For $m=${n}$ this is $${F(der(n), f.fact(n))}$.`, k === 1 ? R`$\P=\frac{${n}\cdot${der(n - 1)}}{${n}!}=${F(A, f.fact(n))}$.` : k === 2 ? R`Complement: $1-${F(der(n), f.fact(n))}=${F(A, f.fact(n))}$.` : R`So the answer is $${F(A, f.fact(n))}$.`],
          };
        },
        (r) => {
          const w = r.pick([10, 12, 15, 20, 24, 30, 40]), t = w / 60, g = f.gcd(w, 60), n = w / g, d = 60 / g;
          return {
            lv: 3, q: R`Two friends arrive independently at uniformly random times between noon and 1 pm. Each waits $${w}$ minutes and then leaves. What is the probability that they meet?`, a: fr(d * d - (d - n) ** 2, d * d), v: num.int((x) => Math.min(1, x + t) - Math.max(0, x - t), 0, t, 100) + num.int((x) => Math.min(1, x + t) - Math.max(0, x - t), t, Math.max(t, 1 - t), 100) * (t < 0.5 ? 1 : 0) + (t < 0.5 ? num.int((x) => Math.min(1, x + t) - Math.max(0, x - t), 1 - t, 1, 100) : num.int((x) => Math.min(1, x + t) - Math.max(0, x - t), t, 1, 100)),
            hint: R`Plot the arrival times $(x,y)$ in a square. They meet when $|x-y|\le${F(n, d)}$ hour.`, whyfig: square([[0, 0], [t, 0], [1, 1 - t], [1, 1], [1 - t, 1], [0, t]], { alt: "Unit square with the band around the diagonal shaded" }),
            why: [R`In hours, $(x,y)$ is uniform on the unit square, and they meet when $|x-y|\le${F(n, d)}$.`, R`The part where they miss each other is two triangles with legs $1-${F(n, d)}=${F(d - n, d)}$. Together their area is $${pT(F(d - n, d))}^2=${F((d - n) ** 2, d * d)}$.`, R`$\P=1-${F((d - n) ** 2, d * d)}=${F(d * d - (d - n) ** 2, d * d)}$.`],
          };
        },
        {
          lv: 2, q: R`Put this derivation of the union bound $\P(A\cup B)\le\P(A)+\P(B)$ from the axioms in order.`,
          order: [R`Write $A\cup B=A\cup(B\setminus A)$, where the two pieces are disjoint.`, R`By additivity, $\P(A\cup B)=\P(A)+\P(B\setminus A)$.`, R`To bound the last term, write $B$ as the disjoint union of $B\setminus A$ and $A\cap B$, so $\P(B)=\P(B\setminus A)+\P(A\cap B)$.`, R`Since $\P(A\cap B)\ge0$, this gives $\P(B\setminus A)\le\P(B)$.`, R`Substitute: $\P(A\cup B)\le\P(A)+\P(B)$.`],
          hint: R`Additivity only applies to disjoint pieces, so start by making the union disjoint.`, why: [R`The axioms only let you add over disjoint sets, so first split the union into $A$ and $B\setminus A$.`, R`Then compare $\P(B\setminus A)$ with $\P(B)$. The difference is $\P(A\cap B)\ge0$, which is exactly what the bound throws away.`],
        },
        {
          lv: 3, q: R`Prove that $\P(A_1\cap\dots\cap A_n)\ge\sum_{i=1}^n\P(A_i)-(n-1)$ for any events $A_1,\dots,A_n$.`,
          proof: {
            model: [R`By De Morgan, $(A_1\cap\dots\cap A_n)^c=A_1^c\cup\dots\cup A_n^c$.`, R`By the union bound, $\P(A_1^c\cup\dots\cup A_n^c)\le\sum_{i=1}^n\P(A_i^c)=\sum_{i=1}^n(1-\P(A_i))=n-\sum_{i=1}^n\P(A_i)$.`, R`Therefore $\P(A_1\cap\dots\cap A_n)=1-\P(A_1^c\cup\dots\cup A_n^c)\ge1-n+\sum_{i=1}^n\P(A_i)$, which is the claim.`],
            rubric: [R`Passes to the complement with De Morgan (or sets up a correct induction on $n$)`, R`Uses the union bound, or $\P(A\cup B)\le1$ in the inductive step`, R`Combines the inequalities in the right direction to get $-(n-1)$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    condit: {
      guide: {
        ideas: [
          R`**Conditional probability**: $\P(A\mid B)=\frac{\P(A\cap B)}{\P(B)}$ if $\P(B)>0$. Multiplication rule: $\P(A\cap B)=\P(B)\,\P(A\mid B)$.`,
          R`**Total probability**: if $B_1,\dots,B_n$ split the sample space, then $\P(A)=\sum_i\P(B_i)\P(A\mid B_i)$.`,
          R`**Bayes**: $\P(B_j\mid A)=\frac{\P(B_j)\P(A\mid B_j)}{\sum_i\P(B_i)\P(A\mid B_i)}$. One branch of the tree divided by all branches that end in $A$.`,
          R`**Independence**: $\P(A\cap B)=\P(A)\P(B)$. Mutual independence of several events needs the product rule for every subcollection, not only for pairs.`,
        ],
        approach: [
          R`Name the events and write each given number as $\P(\cdot)$ or $\P(\cdot\mid\cdot)$. “Of those who…” signals a condition.`,
          R`Draw a tree with the unknown cause first and the observation second. Multiply along branches, add over branches.`,
          R`Bayes with rates: imagine $10\,000$ people and count.`,
          R`For repeated games, condition on the first step and set up an equation.`,
        ],
        ex: {
          q: R`$5\%$ of emails are spam. A filter flags $90\%$ of spam and $10\%$ of other mail. An email is flagged. How likely is it to be spam?`,
          s: [R`Flagged and spam: $0.05\cdot0.9=0.045$.`, R`Flagged and not spam: $0.95\cdot0.1=0.095$.`, R`$\P(\text{spam}\mid\text{flag})=\frac{0.045}{0.045+0.095}=\frac{9}{28}\approx0.32$.`],
          a: R`$\frac9{28}$`, fig: fig.tree([["S", "0.05", [["flag", "0.9"], ["ok", "0.1"]]], ["N", "0.95", [["flag", "0.1"], ["ok", "0.9"]]]]),
        },
        traps: [
          R`$\P(A\mid B)$ and $\P(B\mid A)$ are different. A test that is right $99\%$ of the time can still be wrong for most positives if the condition is rare.`,
          R`Disjoint events with positive probability are never independent: if one happens, the other can't.`,
          R`Condition on exactly what you learned. “At least one is a six” and “the first is a six” are different events.`,
        ],
      },
      qs: [
        (r) => {
          const a = r.int(8, 40), b = r.int(8, 40), c = r.int(8, 40), d = r.int(8, 40), k = r.int(0, 3);
          const [num_, den, t, w] = [[a, a + b, R`passed, given that they took the course`, "course"], [a, a + c, R`took the course, given that they passed`, "passed"], [d, c + d, R`failed, given that they did not take the course`, "no course"], [b, b + d, R`took the course, given that they failed`, "failed"]][k];
          return { q: R`Exam results for $${a + b + c + d}$ students:${f.table(["", R`\text{passed}`, R`\text{failed}`], [[R`\text{course}`, a, b], [R`\text{no course}`, c, d]])}A student is chosen at random. Find the probability that they ${t}.`, a: fr(num_, den), v: num_ / (a + b + c + d) / (den / (a + b + c + d)), hint: R`Only the students who satisfy the condition count. That is one row or one column.`, why: [R`The condition leaves the “${w}” ${k === 0 || k === 2 ? "row" : "column"}, with $${k === 0 || k === 2 ? `${den - num_ === b ? a : c}+${den - num_ === b ? b : d}` : `${k === 1 ? a : b}+${k === 1 ? c : d}`}=${den}$ students.`, R`Of these, $${num_}$ fit, so the probability is $\frac{${num_}}{${den}}${f.gcd(num_, den) > 1 ? "=" + F(num_, den) : ""}$.`] };
        },
        (r) => {
          const p = r.pick([1, 2, 4, 5, 10]), s = r.pick([80, 90, 95, 98]), q = r.pick([90, 95, 96, 98]), A = p * s, B = (100 - p) * (100 - q);
          return {
            q: R`A disease affects $${p}\%$ of a population. A test is positive for $${s}\%$ of people with the disease and negative for $${q}\%$ of people without it. Someone tests positive. What is the probability that they have the disease?`, a: fr(A, A + B), v: (p / 100) * (s / 100) / ((p / 100) * (s / 100) + (1 - p / 100) * (1 - q / 100)),
            hint: R`Draw a tree: disease first, then the test result.`, whyfig: fig.tree([["D", p / 100, [["+", s / 100], ["-", d4(1 - s / 100)]]], ["H", d4(1 - p / 100), [["+", d4(1 - q / 100)], ["-", q / 100]]]]),
            why: [R`Imagine $10\,000$ people. Then $${p * 100}$ are ill and $${A}$ of them test positive.`, R`Of the $${10000 - p * 100}$ healthy people, $${100 - q}\%$ test positive: $${B}$.`, R`$\P(D\mid+)=\frac{${A}}{${A}+${B}}=${F(A, A + B)}\approx${d4(A / (A + B))}$.`],
          };
        },
        (r) => {
          const a = r.int(3, 8), b = r.int(2, 8), n = a + b, k = r.int(0, 2), T = n * (n - 1);
          let x = 0, y = 0;
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) { const ri = i < a, rj = j < a; if (k === 0 ? rj : k === 1 ? rj : ri !== rj) { y++; if (k === 0 ? ri : k === 1 ? !ri : ri) x++; } }
          const A = [[a - 1, n - 1], [b, n - 1], [1, 2]][k];
          return {
            lv: 2, q: R`Two balls are drawn one after the other, without replacement, from $${a}$ red and $${b}$ blue balls. Find the probability that the first is ${["red, given that the second is red", "blue, given that the second is red", "red, given that the two have different colours"][k]}.`, a: fr(...A), v: x / y, hint: R`Use the definition: $\P(A\cap B)/\P(B)$. The order of time doesn't matter.`,
            why: k === 2 ? [R`Red then blue: $\frac{${a}\cdot${b}}{${T}}$. Blue then red: $\frac{${b}\cdot${a}}{${T}}$, the same.`, R`Given different colours, both orders are equally likely: $\frac12$.`] : [R`Second red: $\frac{${a}}{${n}}\cdot\frac{${a - 1}}{${n - 1}}+\frac{${b}}{${n}}\cdot\frac{${a}}{${n - 1}}=\frac{${a}}{${n}}$, the same as for the first ball.`, R`${k ? "Blue" : "Red"} then red: $\frac{${k ? b : a}}{${n}}\cdot\frac{${k ? a : a - 1}}{${n - 1}}$.`, R`Divide: $\frac{${A[0]}}{${A[1]}}${f.gcd(...A) > 1 ? "=" + F(...A) : ""}$.`],
          };
        },
        (r) => {
          const [s1, s2, s3] = r.pick([[50, 30, 20], [40, 35, 25], [60, 30, 10], [45, 35, 20], [50, 25, 25]]), [e1, e2, e3] = r.sample([1, 2, 3, 4, 5, 6, 8], 3), t = s1 * e1 + s2 * e2 + s3 * e3, k = r.int(0, 2), S = [s1, s2, s3], E = [e1, e2, e3];
          return {
            lv: 2, q: R`Machines A, B, C make $${s1}\%$, $${s2}\%$, $${s3}\%$ of the parts, and $${e1}\%$, $${e2}\%$, $${e3}\%$ of their parts are defective. Find (i) the probability that a random part is defective and (ii) the probability that a defective part came from ${"ABC"[k]}.`,
            a: [fr(t, 10000), fr(S[k] * E[k], t)], labels: [R`\text{(i)}`, R`\text{(ii)}`], tol: 0.0005, v: (() => { let d = 0, h = 0; S.forEach((s, i) => { for (let j = 0; j < s * 100; j++) if (j % 100 < E[i]) { d++; if (i === k) h++; } }); return [d / 10000, h / d]; })(),
            hint: R`Multiply share by defect rate for each machine.`, why: [R`In $10\,000$ parts, the defective ones number $${s1 * e1}$ from A, $${s2 * e2}$ from B and $${s3 * e3}$ from C.`, R`(i) Total: $\frac{${t}}{10\,000}=${t / 10000}$.`, R`(ii) $\frac{${S[k] * E[k]}}{${t}}=${F(S[k] * E[k], t)}$.`],
          };
        },
        (r) => {
          const m = r.int(2, 5), pool = r.shuffle([
            [R`“the first is even” and “the sum is even”`, (t) => t[0] % 2 === 0, (t) => (t[0] + t[1]) % 2 === 0],
            [R`“the first is a $${m}$” and “the sum is $7$”`, (t) => t[0] === m, (t) => t[0] + t[1] === 7],
            [R`“the first is a $${m}$” and “the sum is $8$”`, (t) => t[0] === m, (t) => t[0] + t[1] === 8],
            [R`“the first is at least $${m}$” and “the numbers are equal”`, (t) => t[0] >= m, (t) => t[0] === t[1]],
            [R`“the sum is even” and “the product is even”`, (t) => (t[0] + t[1]) % 2 === 0, (t) => (t[0] * t[1]) % 2 === 0],
            [R`“the larger number is $6$” and “the first is even”`, (t) => Math.max(...t) === 6, (t) => t[0] % 2 === 0],
            [R`“the sum is divisible by $3$” and “the second is $${m}$”`, (t) => (t[0] + t[1]) % 3 === 0, (t) => t[1] === m],
            [R`“the sum is $7$” and “the numbers are equal”`, (t) => t[0] + t[1] === 7, (t) => t[0] === t[1]],
          ]).map(([s, A, B]) => { const a = tot(2, 1, 6, A), b = tot(2, 1, 6, B), c = tot(2, 1, 6, (t) => A(t) && B(t)); return [s, 36 * c === a * b, R`${s[0].toUpperCase() + s.slice(1)}: $\P(A)\P(B)=\frac{${a}}{36}\cdot\frac{${b}}{36}=${F(a * b, 1296)}$ and $\P(A\cap B)=${c ? F(c, 36) : 0}$, so ${36 * c === a * b ? "independent" : "dependent"}.`]; });
          return { lv: 2, q: R`Two fair dice are rolled. Which of these pairs of events are independent?`, hint: R`Compare $\P(A\cap B)$ with $\P(A)\P(B)$ by counting pairs.`, ...some(r, pool) };
        },
        (r) => {
          const n = r.int(2, 4), k = r.int(1, 3), v = (() => { let a = 0, b = 0; for (let s = 0; s < 1 << n; s++) { const c = range(0, n - 1).filter((i) => (s >> i) & 1).length; if (c >= 1) { b++; if (c === n) a++; } } return a / b; })(), s = r.int(6, 10), g = tot(2, 1, 6, (t) => t[0] + t[1] >= s), h = tot(2, 1, 6, (t) => t[0] + t[1] >= s && Math.max(...t) === 6);
          if (k === 1) return { lv: 2, q: R`A coin is flipped $${n}$ times, and you learn that at least one flip was heads. What is the probability that all $${n}$ were heads?`, a: fr(1, 2 ** n - 1), v, hint: R`List what the information rules out.`, why: [R`There are $2^{${n}}=${2 ** n}$ equally likely sequences. The information removes only the all-tails one, leaving $${2 ** n - 1}$.`, R`One of these is all heads: $\frac1{${2 ** n - 1}}$. (Knowing that a *particular* flip was heads would give $\frac1{${2 ** (n - 1)}}$ instead.)`] };
          if (k === 2) return { lv: 2, q: R`Two fair dice are rolled, and you learn that the sum is at least $${s}$. What is the probability that at least one die shows a $6$?`, a: fr(h, g), v: h / 36 / (g / 36), hint: R`Count pairs with sum at least $${s}$, then those that contain a $6$.`, why: [R`Pairs with sum at least $${s}$: $${g}$.`, R`Pairs containing a $6$ with sum at least $${s}$: $${h}$. (The partner of the $6$ must be at least $${Math.max(1, s - 6)}$, and $(6,6)$ counts once.)`, R`$\P=\frac{${h}}{${g}}${f.gcd(h, g) > 1 ? "=" + F(h, g) : ""}$.`] };
          const m = r.int(2, 6);
          return { lv: 2, q: R`Two fair dice are rolled, and you learn that at least one shows a $${m}$. What is the probability that the sum is even?`, a: "5/11", v: tot(2, 1, 6, (t) => t.includes(m) && (t[0] + t[1]) % 2 === 0) / tot(2, 1, 6, (t) => t.includes(m)), hint: R`How many ordered pairs contain a $${m}$?`, why: [R`Pairs containing a $${m}$: $6+6-1=11$.`, R`The sum is even when the other number has the same parity as $${m}$: $3$ choices in each position, with $(${m},${m})$ counted once, so $3+3-1=5$.`, R`$\P=\frac5{11}$.`] };
        },
        (r) => {
          const n = r.int(4, 7), k = r.int(1, n - 2);
          let w = 0;
          for (let c = 0; c < n; c++) if (c !== 0) w += 1 / n / (n - 1 - k);
          return { lv: 2, q: R`A prize is behind one of $${n}$ doors. You pick a door. The host, who knows where the prize is, opens $${k}$ of the other doors, all without the prize. You switch to a random remaining closed door. What is your chance of winning?`, a: fr(n - 1, n * (n - 1 - k)), v: w, hint: R`Split by whether your first pick was right.`, why: [R`With probability $\frac1{${n}}$ your first door was right, and switching loses.`, R`With probability $${F(n - 1, n)}$ the prize is behind one of the other $${n - 1}$ doors. After $${k}$ ${k > 1 ? "are" : "is"} opened it is behind one of the $${n - 1 - k}$ you can switch to.`, n - 1 - k > 1 ? R`So $\P(\text{win})=${F(n - 1, n)}\cdot\frac1{${n - 1 - k}}=${F(n - 1, n * (n - 1 - k))}$, better than the $\frac1{${n}}$ for staying.` : R`That is only one door, so $\P(\text{win})=${F(n - 1, n)}$, better than the $\frac1{${n}}$ for staying.`] };
        },
        (r) => {
          const p = r.sample([5, 6, 7, 8, 9], 3), ty = r.int(0, 2), [a, b, c] = p, q = 10;
          const ok = [(x) => (x[0] && x[1]) || x[2], (x) => (x[0] || x[1]) && x[2], (x) => x[0] || x[1] || x[2]][ty];
          let v = 0;
          for (let s = 0; s < 8; s++) { const x = [s & 1, s & 2, s & 4]; if (ok(x)) v += prod(x.map((y, i) => (y ? p[i] / 10 : 1 - p[i] / 10))); }
          const A = [1000 - (100 - a * b) * (q - c), (100 - (q - a) * (q - b)) * c, 1000 - (q - a) * (q - b) * (q - c)][ty], n = (x) => d4(x);
          const bx = (x, y, t) => P.rect(x, y, 44, 26, { c: 1, fill: true }) + P.text(x + 22, y + 13, t, {}), ln = (...z) => P.line(...z, { w: 1.6 });
          const F3 = [
            [ln(10, 60, 40, 60), ln(40, 30, 40, 90), ln(40, 30, 70, 30), bx(70, 17, "1"), ln(114, 30, 150, 30), bx(150, 17, "2"), ln(194, 30, 230, 30), ln(40, 90, 110, 90), bx(110, 77, "3"), ln(154, 90, 230, 90), ln(230, 30, 230, 90), ln(230, 60, 260, 60)],
            [ln(10, 60, 40, 60), ln(40, 30, 40, 90), ln(40, 30, 60, 30), bx(60, 17, "1"), ln(104, 30, 130, 30), ln(40, 90, 60, 90), bx(60, 77, "2"), ln(104, 90, 130, 90), ln(130, 30, 130, 90), ln(130, 60, 170, 60), bx(170, 47, "3"), ln(214, 60, 260, 60)],
            [ln(10, 60, 60, 60), ln(60, 18, 60, 102), ...[18, 60, 102].map((y, i) => ln(60, y, 110, y) + bx(110, y - 13, i + 1) + ln(154, y, 204, y)), ln(204, 18, 204, 102), ln(204, 60, 260, 60)],
          ][ty];
          return {
            lv: 2, q: R`Components $1,2,3$ work independently with probabilities $${a / 10}$, $${b / 10}$, $${c / 10}$. The system works if some left-to-right path has only working components. Find the probability that it works.`, a: fr(A, 1000), v, tol: 0.001, fig: fig.draw(270, 120, F3, "System of three components: " + ["1 and 2 in series, in parallel with 3", "1 and 2 in parallel, followed by 3", "three in parallel"][ty]),
            hint: R`Series: multiply working probabilities. Parallel: multiply failure probabilities.`,
            why: [
              [R`Top path works: $${a / 10}\cdot${b / 10}=${n((a * b) / 100)}$.`, R`The system fails if both paths fail: $(1-${n((a * b) / 100)})(1-${c / 10})=${n(((100 - a * b) * (q - c)) / 1000)}$.`, R`$\P=1-${n(((100 - a * b) * (q - c)) / 1000)}=${n(A / 1000)}$.`],
              [R`The parallel pair fails with probability $${n(1 - a / 10)}\cdot${n(1 - b / 10)}=${n(((q - a) * (q - b)) / 100)}$, so it works with probability $${n(1 - ((q - a) * (q - b)) / 100)}$.`, R`Component $3$ must also work: $${n(1 - ((q - a) * (q - b)) / 100)}\cdot${c / 10}=${n(A / 1000)}$.`],
              [R`The system fails only if all three fail: $${n(1 - a / 10)}\cdot${n(1 - b / 10)}\cdot${n(1 - c / 10)}=${n(((q - a) * (q - b) * (q - c)) / 1000)}$.`, R`$\P=1-${n(((q - a) * (q - b) * (q - c)) / 1000)}=${n(A / 1000)}$.`],
            ][ty],
          };
        },
        (r) => {
          const [a, b] = r.pick([[1, 3], [1, 4], [2, 3], [2, 5], [1, 2], [3, 4], [1, 5]]), [c, d] = r.pick([[1, 2], [1, 3], [1, 4], [3, 5], [2, 3]]), n1 = a * d, D = b * d - (b - a) * (d - c), p = a / b, q = c / d;
          return { lv: 3, q: R`Ann and Bob take turns shooting at a target, Ann first. Each shot is independent. Ann hits with probability $${F(a, b)}$ and Bob with probability $${F(c, d)}$. The first to hit wins. What is the probability that Ann wins?`, a: fr(n1, D), v: num.sum((k) => ((1 - p) * (1 - q)) ** k * p, 0, 300), hint: R`If both miss once, the game starts over.`, why: [R`Let $w$ be the answer. Ann wins at once with probability $${F(a, b)}$. If both miss, probability $${F(b - a, b)}\cdot${F(d - c, d)}=${F((b - a) * (d - c), b * d)}$, the game restarts.`, R`So $w=${F(a, b)}+${F((b - a) * (d - c), b * d)}w$.`, R`Solve: $w=\dfrac{${F(a, b)}}{1-${F((b - a) * (d - c), b * d)}}=${F(n1, D)}$.`] };
        },
        (r) => {
          const n = r.int(2, 5), m = r.int(2, 5), A = 2 ** n, D = m + A;
          return { lv: 3, q: R`A box holds $${m}$ fair coins and one coin with two heads. A random coin is picked and flipped $${n}$ times: all heads. What is the probability that the next flip of the same coin is also heads?`, a: fr(m + 2 * A, 2 * D), v: (m / (m + 1) / 2 ** (n + 1) + 1 / (m + 1)) / (m / (m + 1) / 2 ** n + 1 / (m + 1)), hint: R`First update the probability that the coin is two-headed.`, why: [R`Weights after $${n}$ heads: fair $${m}\cdot\frac1{${A}}$, two-headed $1$. So $\P(\text{two-headed}\mid\text{data})=\frac{1}{1+${F(m, A)}}=${F(A, D)}$.`, R`Next flip: $${F(A, D)}\cdot1+${F(m, D)}\cdot\frac12$.`, R`Total: $${F(m + 2 * A, 2 * D)}$.`] };
        },
        (r) => ({
          lv: 2, q: R`All conditions below have positive probability. Which statements are always true?`, hint: R`Test each with two coin flips or a die.`,
          ...some(r, [
            [R`$\P(A\mid B)+\P(A^c\mid B)=1$`, true, R`For fixed $B$, $\P(\cdot\mid B)$ is itself a probability, so $\P(A\mid B)+\P(A^c\mid B)=1$.`],
            [R`$\P(A\mid B)+\P(A\mid B^c)=1$`, false, R`$\P(A\mid B)+\P(A\mid B^c)$ changes the condition, not the event. For $A=\Omega$ it is $2$.`],
            [R`If $A$ and $B$ are independent, so are $A^c$ and $B^c$`, true, R`$\P(A^c\cap B^c)=1-\P(A)-\P(B)+\P(A)\P(B)=\P(A^c)\P(B^c)$, so complements stay independent.`],
            [R`If $A,B,C$ are pairwise independent, then $\P(A\cap B\cap C)=\P(A)\P(B)\P(C)$`, false, R`Two coin flips: “first is H”, “second is H”, “flips agree” are pairwise independent, but the triple intersection has probability $\frac14\ne\frac18$.`],
            [R`If $\P(A\mid B)>\P(A)$ then $\P(B\mid A)>\P(B)$`, true, R`$\P(A\mid B)>\P(A)$ and $\P(B\mid A)>\P(B)$ both say $\P(A\cap B)>\P(A)\P(B)$.`],
            [R`$\P(A\mid B)\ge\P(A)$`, false, R`Conditioning can lower a probability: if $A=B^c$ with $\P(A)>0$, then $\P(A\mid B)=0<\P(A)$.`],
            [R`If $A$ and $B$ are independent, they are independent given any event $C$`, false, R`For two coins, “first is H” and “second is H” are independent, but not given “exactly one head”.`],
            [R`If $\P(A)=0$, then $A$ is independent of every event`, true, R`If $\P(A)=0$ then $\P(A\cap B)=0=\P(A)\P(B)$ for every $B$.`],
          ]),
        }),
        {
          lv: 2, q: R`Prove: if $A$ and $B$ are independent, then $A$ and $B^c$ are independent.`,
          proof: { model: [R`$A$ is the disjoint union of $A\cap B$ and $A\cap B^c$, so $\P(A)=\P(A\cap B)+\P(A\cap B^c)$.`, R`By independence $\P(A\cap B)=\P(A)\P(B)$. Hence $\P(A\cap B^c)=\P(A)-\P(A)\P(B)=\P(A)(1-\P(B))$.`, R`Since $1-\P(B)=\P(B^c)$, this is $\P(A\cap B^c)=\P(A)\P(B^c)$, which is independence of $A$ and $B^c$.`], rubric: [R`Splits $A$ into the disjoint pieces $A\cap B$ and $A\cap B^c$`, R`Uses $\P(A\cap B)=\P(A)\P(B)$`, R`Reaches $\P(A\cap B^c)=\P(A)\P(B^c)$ without dividing by a probability that could be $0$`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    discreterv: {
      guide: {
        ideas: [
          R`A discrete random variable has a **pmf** $p(k)=\P(X=k)\ge0$ with $\sum_kp(k)=1$, and a **cdf** $F(x)=\P(X\le x)$, a right-continuous step function with jumps $p(k)$.`,
          R`**Binomial**$(n,p)$: successes in $n$ independent trials, $\binom nkp^kq^{n-k}$ with $q=1-p$. **Geometric**$(p)$: trials up to the first success, $q^{k-1}p$, $\P(X>k)=q^k$.`,
          R`**Negative binomial**: trial number of the $r$-th success, $\binom{n-1}{r-1}p^rq^{n-r}$. **Hypergeometric**: successes in $n$ draws without replacement, $\binom Kk\binom{N-K}{n-k}/\binom Nn$.`,
          R`**Poisson**$(\lambda)$: $e^{-\lambda}\frac{\lambda^k}{k!}$, counts of rare events. It is the limit of Binomial$(n,\lambda/n)$. Sums of independent Poissons are Poisson.`,
        ],
        approach: [
          R`Identify the story: fixed number of trials, waiting for a success, drawing without replacement, or counting events in time.`,
          R`“At least one” is $1-\P(X=0)$. For waiting times use the tail $\P(X>k)=q^k$.`,
          R`With a cdf: $\P(a<X\le b)=F(b)-F(a)$ and $\P(X=k)$ is the jump at $k$. Watch which endpoints are included.`,
          R`Large $n$, small $p$: use Poisson with $\lambda=np$.`,
        ],
        ex: {
          q: R`Calls arrive as a Poisson process at $2$ per hour. What is the probability of at least two calls in $90$ minutes?`,
          s: [R`The number of calls in $1.5$ hours is Poisson with $\lambda=2\cdot1.5=3$.`, R`$\P(X=0)=e^{-3}$ and $\P(X=1)=3e^{-3}$.`, R`$\P(X\ge2)=1-4e^{-3}\approx0.80$.`],
          a: R`$1-4e^{-3}$`,
        },
        traps: [
          R`$\P(X\ge k)=1-\P(X\le k-1)$, not $1-\P(X\le k)$.`,
          R`Some books let the geometric variable count failures *before* the first success. Here it counts trials, starting at $1$.`,
          R`Don't forget $\binom nk$: “$2$ heads in $5$ flips” is ten sequences, not one.`,
        ],
        fig: fig.bars(range(0, 8), range(0, 8).map((k) => d4(pmfBin(8, 0.3, k)).toFixed(2)), { w: 330 }), figcap: R`Binomial$(8,0.3)$. The peak is at $\lfloor(n+1)p\rfloor=\lfloor2.7\rfloor=2$.`,
      },
      qs: [
        (r) => {
          const n = r.int(3, 6), ty = r.int(0, 2), m = r.int(2, n), w = [(k) => k, (k) => k * k, (k) => n + 1 - k][ty], T = sum(range(1, n).map(w)), A = sum(range(m, n).map(w));
          return { q: R`$X$ takes the values $1,2,\dots,${n}$ with $\P(X=k)=c\,${["k", "k^2", `(${n + 1}-k)`][ty]}$. Find $c$ and $\P(X\ge${m})$.`, a: [fr(1, T), fr(A, T)], labels: ["c", R`\P(X\ge${m})`], v: [1 / [(n * (n + 1)) / 2, (n * (n + 1) * (2 * n + 1)) / 6, (n * (n + 1)) / 2][ty], 1 - sum(range(1, m - 1).map(w)) / T], hint: R`The probabilities must add to $1$.`, why: [R`$1=c(${range(1, n).map(w).join("+")})=${T}c$, so $c=\frac1{${T}}$.`, R`$\P(X\ge${m})=\frac{${range(m, n).map(w).join("+")}}{${T}}=${F(A, T)}$.`] };
        },
        (r) => {
          const D = { b: "Binomial", g: "Geometric", n: "Negative binomial", h: "Hypergeometric", p: "Poisson" };
          const [t, k, w] = r.pick([
            ["the number of defective bulbs in a sample of 10 taken without replacement from a crate of 50 that contains 6 defective ones", "h", "The draws are without replacement from a small finite population, so they are dependent."],
            ["the number of sixes in 20 rolls of a die", "b", "There is a fixed number of independent trials with the same success probability."],
            ["the number of rolls of a die up to and including the first six", "g", "The count is a waiting time for the first success in independent trials."],
            ["the number of customers it takes until the third one who buys something, if each buys independently with probability 0.2", "n", "The count is a waiting time for the third success in independent trials."],
            ["the number of meteors seen in an hour, if they appear independently at a constant average rate", "p", "Events occur at random in continuous time at a constant rate, with no upper limit on the count."],
            ["the number of hearts in a 13-card bridge hand", "h", "The 13 cards are drawn without replacement from 52 cards, of which 13 are hearts."],
            ["the number of typing errors on a page, if errors are rare and occur independently at a constant rate per line", "p", "Many opportunities with a tiny chance each, at a constant rate, give the law of rare events."],
            ["the number of correct answers when all 15 questions of a four-option test are guessed", "b", "Fifteen independent guesses, each right with probability 1/4."],
            ["the number of free throws a player takes until she has made five, if each is made independently with probability 0.7", "n", "The count is a waiting time for the fifth success."],
            ["the number of tickets bought until the first win, if each ticket wins independently with probability 0.01", "g", "The count is a waiting time for the first success."],
          ]);
          return { q: R`$X$ is ${t}. Which distribution does $X$ have?`, mc: [D[k], ...r.sample(Object.keys(D).filter((x) => x !== k && !(k === "g" && x === "n")), 3).map((x) => D[x])], hint: R`Is the number of trials fixed? Are the trials independent?`, why: [w, R`That is the ${D[k].toLowerCase().replace("poisson", "Poisson")} model.`] };
        },
        (r) => {
          const n = r.int(4, 8), [a, b] = r.pick([[1, 3], [1, 4], [1, 2], [2, 3], [1, 6], [1, 5]]), k = r.int(1, 3), g = r.bool(), D = b ** n, t = (j) => C(n, j) * a ** j * (b - a) ** (n - j), A = g ? D - sum(range(0, k - 1).map(t)) : t(k), p = a / b;
          let v = 0;
          for (let s = 0; s < 1 << n; s++) { const c = range(0, n - 1).filter((i) => (s >> i) & 1).length; if (g ? c >= k : c === k) v += p ** c * (1 - p) ** (n - c); }
          return { q: R`Each of $${n}$ independent trials succeeds with probability $${F(a, b)}$. Find the probability of ${g ? "at least" : "exactly"} $${k}$ ${k > 1 ? "successes" : "success"}.`, a: fr(A, D), v, hint: g ? R`Subtract the cases with fewer than $${k}$.` : R`Choose which trials succeed, then multiply.`, why: g ? [R`Fewer than $${k}$: $${range(0, k - 1).map((j) => R`\binom{${n}}{${j}}${j ? pT(F(a, b)) + (j > 1 ? `^{${j}}` : "") : ""}${pT(F(b - a, b))}^{${n - j}}`).join("+")}=${F(D - A, D)}$.`, R`$\P=1-${F(D - A, D)}=${F(A, D)}\approx${d4(A / D)}$.`] : [R`$\P(X=${k})=\binom{${n}}{${k}}${pT(F(a, b))}${k > 1 ? `^{${k}}` : ""}${pT(F(b - a, b))}^{${n - k}}$.`, R`This is $${C(n, k)}\cdot\frac{${a ** k * (b - a) ** (n - k)}}{${D}}=${F(A, D)}\approx${d4(A / D)}$.`] };
        },
        (r) => {
          let w; do { w = range(0, 4).map(() => r.int(1, 6)); } while (sum(w) !== 20);
          const xs = r.sample(range(-2, 7), 5).sort((a, b) => a - b), c = w.map((_, i) => sum(w.slice(0, i + 1))), i = r.int(0, 2), j = r.int(i + 1, 4), k = r.int(1, 4), p = (x) => d4(x / 20), ty = r.int(0, 2);
          const E = [[R`\P(${xs[i]}<X\le${xs[j]})`, (x) => x > xs[i] && x <= xs[j], c[j] - c[i], R`F(${xs[j]})-F(${xs[i]})=${p(c[j])}-${p(c[i])}`], [R`\P(${xs[i]}\le X\le${xs[j]})`, (x) => x >= xs[i] && x <= xs[j], c[j] - (i ? c[i - 1] : 0), R`F(${xs[j]})-F(${xs[i]}^-)=${p(c[j])}-${p(i ? c[i - 1] : 0)}`], [R`\P(X\ge${xs[j]})`, (x) => x >= xs[j], 20 - c[j - 1], R`1-F(${xs[j]}^-)=1-${p(c[j - 1])}`]][ty];
          return {
            lv: 2, q: R`The graph shows the cdf $F$ of $X$. It jumps at $${xs.join(", ")}$ to the heights $${c.map(p).join(", ")}$. Find $\P(X=${xs[k]})$ and $${E[0]}$.`, a: [fr(w[k], 20), fr(E[2], 20)], labels: [R`\P(X=${xs[k]})`, E[0]], v: [p(c[k]) - p(c[k - 1]), sum(xs.map((x, q) => (E[1](x) ? w[q] / 20 : 0)))],
            fig: fig.plot({ x: [xs[0] - 1.5, xs[4] + 1.5], y: [-0.12, 1.15], step: [1, 0.25], h: 190, segs: [[xs[0] - 1.5, 0, xs[0], 0, { c: 1, w: 2.4 }], ...xs.map((x, q) => [x, p(c[q]), q < 4 ? xs[q + 1] : xs[4] + 1.5, p(c[q]), { c: 1, w: 2.4 }])], pts: xs.map((x, q) => [x, p(c[q]), "", { c: 1 }]), alt: "Step function cdf" }),
            hint: R`$\P(X=k)$ is the size of the jump at $k$.`, why: [R`Jump at $${xs[k]}$: $${p(c[k])}-${p(c[k - 1])}=${p(w[k])}$.`, R`$${E[0]}=${E[3]}=${p(E[2])}$. ${ty ? R`The endpoint is included, so use the height just before the jump there.` : R`The left endpoint is excluded, so its jump is already inside $F(${xs[i]})$ and is subtracted.`}`],
          };
        },
        (r) => {
          const [a, b] = r.pick([[1, 2], [1, 3], [1, 4], [1, 6], [2, 5], [2, 3]]), m = r.int(2, 5), n = r.int(2, 4), q = (b - a) / b;
          return { lv: 2, q: R`Independent trials succeed with probability $${F(a, b)}$. Let $X$ be the number of the first successful trial. Find $\P(X>${n})$ and $\P(X>${m + n}\mid X>${m})$.`, a: [fr((b - a) ** n, b ** n), fr((b - a) ** n, b ** n)], labels: [R`\P(X>${n})`, R`\P(X>${m + n}\mid X>${m})`], v: [1 - num.sum((k) => q ** (k - 1) * (1 - q), 1, n), num.sum((k) => q ** (k - 1) * (1 - q), m + n + 1, 400) / num.sum((k) => q ** (k - 1) * (1 - q), m + 1, 400)], hint: R`$X>k$ means that the first $k$ trials all fail.`, why: [R`$\P(X>${n})=${pT(F(b - a, b))}^{${n}}=${F((b - a) ** n, b ** n)}$.`, R`$\P(X>${m + n}\mid X>${m})=\frac{q^{${m + n}}}{q^{${m}}}=q^{${n}}$, the same number.`, R`The geometric distribution is memoryless: after $${m}$ failures, the wait starts over.`] };
        },
        (r) => {
          const [l, t, u] = r.pick([[2, 1.5, "90 minutes"], [4, 0.5, "half an hour"], [6, 0.5, "half an hour"], [3, 2, "two hours"], [1, 3, "three hours"], [2, 2, "two hours"]]), L = l * t, ty = r.int(0, 1), k = r.int(1, 3), s = range(0, k).map((j) => [L ** j, f.fact(j)]), D = f.fact(k), N = sum(s.map(([x, y]) => (x * D) / y));
          const A = ty ? `1-(${fr(N, D)})*e^(-${L})` : `(${fr(L ** k, f.fact(k))})*e^(-${L})`, v = ty ? num.sum((j) => pmfPoi(L, j), k + 1, 60) : 1 - num.sum((j) => (j === k ? 0 : pmfPoi(L, j)), 0, 60);
          return { lv: 2, q: R`Buses pass as a Poisson process at an average rate of $${l}$ per hour. Find the exact probability of ${ty ? "more than" : "exactly"} $${k}$ ${k > 1 || ty ? "buses" : "bus"} in ${u}.`, a: A, v, form: "any", hint: R`First scale the rate to the given time.`, why: [R`In ${u} the count is Poisson with $\lambda=${l}\cdot${t}=${L}$.`, ty ? R`$\P(X\le${k})=e^{-${L}}\left(${s.map(([x, y]) => F(x, y)).join("+")}\right)=${F(N, D)}e^{-${L}}$.` : R`$\P(X=${k})=e^{-${L}}\frac{${L}^{${k}}}{${k}!}$.`, ty ? R`$\P(X>${k})=1-${F(N, D)}e^{-${L}}\approx${d4(v)}$.` : R`This is $${f.gcd(L ** k, D) === D && L ** k === D ? "" : F(L ** k, D)}e^{-${L}}\approx${d4(v)}$.`] };
        },
        (r) => {
          const [n, d] = r.pick([[200, 100], [300, 100], [500, 250], [1000, 500], [400, 200], [600, 200], [1000, 250]]), L = n / d, k = r.int(0, 2), p = 1 / d, v = num.sum((j) => pmfPoi(L, j), 0, k), ex = num.sum((j) => C(n, j) * p ** j * (1 - p) ** (n - j), 0, k), N = sum(range(0, k).map((j) => (L ** j * 2) / f.fact(j)));
          return { lv: 2, q: R`Each of $${n}$ chips is defective with probability $\frac1{${d}}$, independently. Use the Poisson approximation to estimate the probability of ${k ? R`at most $${k}$ defective ${k > 1 ? "chips" : "chip"}` : "no defective chips"}. (Give the expression or a decimal.)`, a: `(${fr(N, 2)})*e^(-${L})`, v, form: "any", hint: R`Use $\lambda=np$.`, why: [R`$\lambda=np=\frac{${n}}{${d}}=${L}$, with $n$ large and $p$ small.`, R`$\P(X\le${k})\approx e^{-${L}}${k ? R`\left(${range(0, k).map((j) => F(L ** j, f.fact(j))).join("+")}\right)=${F(N, 2)}e^{-${L}}` : ""}\approx${d4(v)}$. (The exact binomial value is $${d4(ex)}$.)`] };
        },
        (r) => {
          const [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 5]]), s = r.int(2, 3), n = r.int(s + 1, s + 4), A = C(n - 1, s - 1) * a ** s * (b - a) ** (n - s), D = b ** n, p = a / b;
          let v = 0;
          for (let m = 0; m < 1 << n; m++) { const c = range(0, n - 1).filter((i) => (m >> i) & 1).length; if (c === s && (m >> (n - 1)) & 1) v += p ** s * (1 - p) ** (n - s); }
          return { lv: 2, q: R`A player makes each shot independently with probability $${F(a, b)}$. What is the probability that her ${["", "", "second", "third"][s]} success comes on shot number $${n}$?`, a: fr(A, D), v, hint: R`The last shot must be a success. What must happen in the shots before it?`, why: [R`Shot $${n}$ succeeds, and exactly $${s - 1}$ of the first $${n - 1}$ shots ${s > 2 ? "succeed" : "succeeds"}: $\binom{${n - 1}}{${s - 1}}=${C(n - 1, s - 1)}$ positions.`, R`$\P=${C(n - 1, s - 1)}\cdot${pT(F(a, b))}^{${s}}${pT(F(b - a, b))}${n - s > 1 ? `^{${n - s}}` : ""}=${F(A, D)}$. (With $\binom{${n}}{${s}}$ you would also count sequences whose last shot misses.)`] };
        },
        (r) => {
          const lo = -r.int(1, 3), hi = r.int(3, 5), n = hi - lo + 1, c = r.int(0, 1), ys = range(lo, hi).map((x) => (x - c) ** 2), k = r.pick(ys.filter((y) => ys.filter((z) => z === y).length === 2)), m = r.int(2, 8), A = ys.filter((y) => y <= m).length, pre = range(lo, hi).filter((x) => (x - c) ** 2 === k);
          return { lv: 2, q: R`$X$ is uniform on the integers $${lo},\dots,${hi}$ and $Y=${c ? "(X-1)^2" : "X^2"}$. Find $\P(Y=${k})$ and $\P(Y\le${m})$.`, a: [fr(2, n), fr(A, n)], labels: [R`\P(Y=${k})`, R`\P(Y\le${m})`], v: [tot(1, lo, hi, (t) => (t[0] - c) ** 2 === k) / n, tot(1, lo, hi, (t) => (t[0] - c) ** 2 <= m) / n], hint: R`Find all values of $X$ that give each $Y$. Some values of $Y$ come from two values of $X$.`, why: [R`$X$ has $${n}$ equally likely values. $Y=${k}$ comes from $X=${pre[0]}$ and $X=${pre[1]}$: probability $\frac2{${n}}${n % 2 ? "" : "=" + F(2, n)}$.`, R`$Y\le${m}$ for $X\in\{${range(lo, hi).filter((x) => (x - c) ** 2 <= m).join(",")}\}$: $${F(A, n)}$.`] };
        },
        (r) => {
          let n, a, b; do { n = r.int(8, 40); [a, b] = r.pick([[1, 3], [1, 4], [2, 5], [3, 10], [2, 3], [1, 6], [3, 5]]); } while (((n + 1) * a) % b === 0);
          const p = a / b, A = Math.floor(((n + 1) * a) / b), ps = range(0, n).map((k) => pmfBin(n, p, k));
          return { lv: 3, q: R`$X\sim$ Binomial$(${n},${F(a, b)})$. Which value of $X$ is the most likely?`, a: A, v: ps.indexOf(Math.max(...ps)), hint: R`When is $\P(X=k)$ bigger than $\P(X=k-1)$? Look at their ratio.`, why: [R`$\frac{\P(X=k)}{\P(X=k-1)}=\frac{n-k+1}{k}\cdot\frac{p}{1-p}$. This is above $1$ exactly when $k<(n+1)p$.`, R`Here $(n+1)p=${n + 1}\cdot${F(a, b)}=${F((n + 1) * a, b)}\approx${((n + 1) * p).toFixed(2)}$.`, R`The probabilities rise up to $k=${A}$ and fall afterwards, so the mode is $${A}$.`] };
        },
        (r) => {
          const a = r.int(1, 4), b = r.int(1, 4), n = r.int(3, 5), k = r.int(1, n - 1), N = C(n, k) * a ** k * b ** (n - k), D = (a + b) ** n;
          return { lv: 3, q: R`$X$ and $Y$ are independent Poisson variables with means $${a}$ and $${b}$. Find $\P(X=${k}\mid X+Y=${n})$.`, a: fr(N, D), v: (pmfPoi(a, k) * pmfPoi(b, n - k)) / num.sum((j) => pmfPoi(a, j) * pmfPoi(b, n - j), 0, n), hint: R`$X+Y$ is Poisson with mean $${a + b}$. The exponentials cancel.`, why: [R`$\P(X=${k},Y=${n - k})=e^{-${a + b}}\frac{${a}^{${k}}\,${b}^{${n - k}}}{${k}!\,${n - k}!}$ and $\P(X+Y=${n})=e^{-${a + b}}\frac{${a + b}^{${n}}}{${n}!}$.`, R`Divide: $\binom{${n}}{${k}}${pT(F(a, a + b))}^{${k}}${pT(F(b, a + b))}^{${n - k}}$. Given the total, $X$ is Binomial$(${n},${F(a, a + b)})$.`, R`Value: $${F(N, D)}$.`] };
        },
        {
          lv: 3, q: R`$X$ and $Y$ are independent Poisson variables with means $\lambda$ and $\mu$. Prove, directly from the pmfs, that $X+Y$ is Poisson with mean $\lambda+\mu$.`,
          proof: { model: [R`For $n\ge0$, split by the value of $X$. Since $Y\ge0$, only $0\le k\le n$ contribute: $\P(X+Y=n)=\sum_{k=0}^n\P(X=k,\,Y=n-k)$.`, R`By independence this is $\sum_{k=0}^ne^{-\lambda}\frac{\lambda^k}{k!}\,e^{-\mu}\frac{\mu^{n-k}}{(n-k)!}=\frac{e^{-(\lambda+\mu)}}{n!}\sum_{k=0}^n\binom nk\lambda^k\mu^{n-k}$.`, R`By the binomial theorem the sum is $(\lambda+\mu)^n$, so $\P(X+Y=n)=e^{-(\lambda+\mu)}\frac{(\lambda+\mu)^n}{n!}$, the Poisson pmf with mean $\lambda+\mu$.`], rubric: [R`Writes $\P(X+Y=n)$ as a sum over the values $k=0,\dots,n$ of $X$`, R`Uses independence to factor the joint probabilities`, R`Inserts $n!$ and recognises the binomial theorem`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    contrv: {
      guide: {
        ideas: [
          R`**Density** $f\ge0$ with $\int_{-\infty}^\infty f=1$ and $\P(a\le X\le b)=\int_a^bf$. Single points have probability $0$. **Cdf**: $F(x)=\int_{-\infty}^xf$, and $f=F'$ where $f$ is continuous.`,
          R`**Uniform**$(a,b)$: $f=\frac1{b-a}$. **Exponential** with rate $\lambda$: $f=\lambda e^{-\lambda x}$, $\P(X>x)=e^{-\lambda x}$, mean $\frac1\lambda$, memoryless.`,
          R`**Normal**$(\mu,\sigma^2)$: $f=\frac1{\sigma\sqrt{2\pi}}e^{-(x-\mu)^2/2\sigma^2}$. Standardize: $\P(X\le x)=\Phi\left(\frac{x-\mu}\sigma\right)$ and $\Phi(-z)=1-\Phi(z)$.`,
          R`**Change of variables**: if $Y=g(X)$ with $g$ strictly monotone, $f_Y(y)=f_X(g^{-1}(y))\left|\frac{d}{dy}g^{-1}(y)\right|$. If several $x$ give the same $y$, add their contributions.`,
          R`**Inverse transform**: if $U$ is uniform on $(0,1)$ and $F$ is a continuous increasing cdf, then $F^{-1}(U)$ has cdf $F$.`,
        ],
        approach: [
          R`Unknown constant: set the total integral to $1$. Sketch the support first.`,
          R`Functions of $X$: write $F_Y(y)=\P(g(X)\le y)$, turn it into a statement about $X$, then differentiate.`,
          R`Normal questions: draw the bell, shade, standardize, then use symmetry to match the table.`,
          R`Exponential: work with tails $\P(X>x)=e^{-\lambda x}$. They multiply.`,
        ],
        ex: {
          q: R`$X$ has density $f(x)=2x$ on $(0,1)$. Find the density of $Y=X^2$.`,
          s: [R`For $0<y<1$: $F_Y(y)=\P(X^2\le y)=\P(X\le\sqrt y)$.`, R`$=\int_0^{\sqrt y}2x\,dx=y$.`, R`Differentiate: $f_Y(y)=1$, so $Y$ is uniform on $(0,1)$.`],
          a: R`$f_Y(y)=1$ on $(0,1)$`,
        },
        traps: [
          R`A density can be bigger than $1$. A cdf can't.`,
          R`In a change of variables the factor is the derivative of the **inverse** function, in absolute value.`,
          R`$\sigma$ and $\sigma^2$: $N(10,4)$ has standard deviation $2$.`,
        ],
        fig: fig.plot({ x: [-0.3, 4], y: [-0.1, 1.15], h: 190, fns: [{ f: (x) => (x < 0 ? NaN : Math.exp(-x)), label: "f", at: 0.5 }, { f: (x) => (x < 0 ? 0 : 1 - Math.exp(-x)), label: "F", at: 3 }], area: [{ f: (x) => Math.exp(-x), a: 0, b: 1 }], step: [1, 0.5] }),
        figcap: R`Exponential with rate $1$. The shaded area under the density up to $x=1$ is the height $F(1)=1-e^{-1}$ of the cdf.`,
      },
      qs: [
        (r) => {
          const k = r.int(1, 3), b = r.int(2, 4), m = r.int(1, b - 1), D = b ** (k + 1);
          return { q: R`$X$ has density $f(x)=c\,${k > 1 ? `x^${k}` : "x"}$ for $0\le x\le${b}$ and $0$ elsewhere. Find $c$ and $\P(X>${m})$.`, a: [fr(k + 1, D), fr(D - m ** (k + 1), D)], labels: ["c", R`\P(X>${m})`], v: [1 / num.int((x) => x ** k, 0, b), num.int((x) => x ** k, m, b) / num.int((x) => x ** k, 0, b)], hint: R`Set $\int_0^{${b}}f=1$.`, whyfig: fig.plot({ x: [-0.3, b + 0.5], y: [-0.1 * ((k + 1) / b), ((k + 1) / b) * 1.15], h: 180, fns: [{ f: (x) => (x >= 0 && x <= b ? ((k + 1) * x ** k) / D : NaN) }], area: [{ f: (x) => ((k + 1) * x ** k) / D, a: m, b }] }), why: [R`$1=c\int_0^{${b}}${k > 1 ? `x^${k}` : "x"}\,dx=c\cdot\frac{${b}^${k + 1}}{${k + 1}}=${pT(F(D, k + 1))}c$, so $c=${F(k + 1, D)}$.`, R`$\P(X\le${m})=${F(k + 1, D)}\cdot\frac{${m}^${k + 1}}{${k + 1}}=${F(m ** (k + 1), D)}$.`, R`$\P(X>${m})=1-${F(m ** (k + 1), D)}=${F(D - m ** (k + 1), D)}$.`] };
        },
        (r) => {
          const a = r.int(2, 5), ty = r.int(0, 3), T = [
            [R`1-e^{-${a}x}`, `${a}e^(-${a}x)`, (x) => 1 - Math.exp(-a * x), R`Differentiate $-e^{-${a}x}$ with the chain rule: $${a}e^{-${a}x}$.`],
            [R`1-e^{-x^{${a}}}`, `${a}x^${a - 1}*e^(-x^${a})`, (x) => 1 - Math.exp(-(x ** a)), R`Chain rule: the derivative of $-x^{${a}}$ is $-${a}x^{${a - 1}}$.`],
            [R`1-\frac1{(1+x)^{${a}}}`, `${a}/(1+x)^${a + 1}`, (x) => 1 - (1 + x) ** -a, R`Write it as $1-(1+x)^{-${a}}$ and use the power rule.`],
            [R`\frac{x}{x+${a}}`, `${a}/(x+${a})^2`, (x) => x / (x + a), R`Quotient rule: $\frac{(x+${a})-x}{(x+${a})^2}$.`],
          ][ty];
          return { q: R`$X$ has cdf $F(x)=${T[0]}$ for $x>0$, and $F(x)=0$ for $x\le0$. Find its density for $x>0$.`, a: T[1], v: (x) => num.d(T[2], x), dom: "pos", form: "any", hint: R`The density is the derivative of the cdf.`, why: [R`$f(x)=F'(x)$ for $x>0$.`, T[3]] };
        },
        (r) => {
          const mu = r.pick([50, 70, 100, 170, 500]), sd = r.pick([4, 5, 8, 10, 20]), z1 = r.pick([0.5, 1, 1.5, 2]), z2 = r.pick([0.8, 1, 1.2, 1.6, 2]), ty = r.int(0, 2), p1 = d4(Phi(z1)), p2 = d4(Phi(z2)), lo = mu - z1 * sd, hi = mu + z2 * sd;
          const A = [p1 + p2 - 1, 1 - p2, 1 - p1][ty], q = [R`\P(${d4(lo)}<X<${d4(hi)})`, R`\P(X>${d4(hi)})`, R`\P(X<${d4(lo)})`][ty], ds = (x) => Math.exp(-((x - mu) ** 2) / 2 / sd / sd) / sd / Math.sqrt(2 * Math.PI);
          return { q: R`$X$ is normal with mean $${mu}$ and variance $${sd * sd}$. Find $${q}$. Use ${ty !== 1 ? R`$\Phi(${z1})=${p1}$` : ""}${ty === 0 && z1 !== z2 ? " and " : ""}${ty === 1 || (ty === 0 && z1 !== z2) ? R`$\Phi(${z2})=${p2}$` : ""}.`, a: d4(A), tol: 0.002, v: Math.abs((ty === 0 ? num.int(ds, lo, hi) : ty === 1 ? num.int(ds, hi, hi + 9 * sd) : num.int(ds, lo - 9 * sd, lo)) - A) < 2e-4, hint: R`Subtract the mean and divide by the standard deviation $${sd}$ (not the variance).`, whyfig: fig.normal({ shade: [[-z1, z2], [z2, 4], [-4, -z1]][ty], mu, sd }), why: [R`$\sigma=\sqrt{${sd * sd}}=${sd}$. ${ty !== 1 ? R`$z=\frac{${d4(lo)}-${mu}}{${sd}}=-${z1}$.` : ""} ${ty !== 2 ? R`$z=\frac{${d4(hi)}-${mu}}{${sd}}=${z2}$.` : ""}`, [R`$\Phi(${z2})-\Phi(-${z1})=${p2}-(1-${p1})=${d4(A)}$.`, R`$1-\Phi(${z2})=1-${p2}=${d4(A)}$.`, R`$\Phi(-${z1})=1-\Phi(${z1})=1-${p1}=${d4(A)}$.`][ty]] };
        },
        (r) => {
          const m = r.int(2, 10), t = r.int(1, 12), s = r.int(1, 9), w = r.pick(["A battery lasts", "The wait for a taxi is", "A phone call lasts", "A lamp lasts"]), u = w === "A phone call lasts" || w[4] === "w" ? "minutes" : "months";
          return { q: R`${w} an exponentially distributed time with mean $${m}$ ${u}. ${w === "The wait for a taxi is" ? "You have already waited" : "It has already lasted"} $${s}$ ${u}. What is the probability that it takes more than $${t}$ further ${t > 1 ? u : u.slice(0, -1)}?`, a: `e^(-${fr(t, m)})`.replace(/-(\d+\/\d+)/, "-($1)"), v: num.int((x) => Math.exp(-x / m) / m, s + t, s + t + 40 * m, 4000) / num.int((x) => Math.exp(-x / m) / m, s, s + 40 * m, 4000), form: "any", hint: R`The exponential distribution is memoryless.`, why: [R`The rate is $\lambda=\frac1{${m}}$, so $\P(X>x)=e^{-x/${m}}$.`, R`$\P(X>${s + t}\mid X>${s})=\frac{e^{-${s + t}/${m}}}{e^{-${s}/${m}}}=e^{-${t}/${m}}$. The first $${s}$ ${s > 1 ? u : u.slice(0, -1)} made no difference.`, R`Value: $e^{-${F(t, m)}}\approx${d4(Math.exp(-t / m))}$.`] };
        },
        (r) => {
          const k = r.int(1, 4), q = r.pick([[1, 2], [1, 4], [3, 4], [1, 10], [9, 10]]), b = r.int(2, 5), ty = r.bool();
          const p = q[0] / q[1];
          if (ty) return { lv: 2, q: R`$X$ has density $\frac{${k + 1}x${k > 1 ? `^{${k}}` : ''}}{${b}^{${k + 1}}}$ on $(0,${b})$. Find the exact value $x$ with $\P(X\le x)=${F(...q)}$.`, a: `${b}*(${fr(...q)})^(1/${k + 1})`, v: (() => { let lo = 0, hi = b; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; num.int((x) => ((k + 1) * x ** k) / b ** (k + 1), 0, m, 50) < p ? (lo = m) : (hi = m); } return lo; })(), form: "any", hint: R`Find $F(x)$ and solve $F(x)=${F(...q)}$.`, why: [R`$F(x)=\int_0^x\frac{${k + 1}t${k > 1 ? `^{${k}}` : ''}}{${b}^{${k + 1}}}dt=\left(\frac{x}{${b}}\right)^{${k + 1}}$.`, R`Set this equal to $${F(...q)}$: $\frac x{${b}}=${pT(F(...q))}^{1/${k + 1}}$.`, R`$x=${b}\,${pT(F(...q))}^{1/${k + 1}}\approx${d4(b * p ** (1 / (k + 1)))}$.`] };
          return { lv: 2, q: R`$X$ is exponential with mean $${b}$. Find the exact value $x$ with $\P(X\le x)=${F(...q)}$.`, a: `-${b}*ln(1-${fr(...q)})`, v: (() => { let lo = 0, hi = 50; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; num.int((x) => Math.exp(-x / b) / b, 0, m, 100) < p ? (lo = m) : (hi = m); } return lo; })(), form: "any", show: R`$${b}\ln${pT(F(q[1], q[1] - q[0]))}\approx${d4(-b * Math.log(1 - p))}$`, hint: R`Solve $1-e^{-x/${b}}=${F(...q)}$.`, why: [R`$F(x)=1-e^{-x/${b}}=${F(...q)}$ gives $e^{-x/${b}}=${F(q[1] - q[0], q[1])}$.`, R`Take logs: $x=-${b}\ln${pT(F(q[1] - q[0], q[1]))}=${b}\ln${pT(F(q[1], q[1] - q[0]))}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Which functions (zero outside the given set) are valid probability densities?`, hint: R`Check two things: nonnegative everywhere, and total integral $1$.`,
          ...some(r, [
            [R`$2-2x$ on $(0,1)$`, true, R`$2-2x\ge0$ on $(0,1)$ and $\int_0^1(2-2x)\,dx=2-1=1$: valid. (It exceeds $1$ near $0$, which is fine.)`],
            [R`$2x-\tfrac13$ on $(0,1)$`, false, R`$2x-\frac13$ is negative for $x<\frac16$: not a density.`],
            [R`$\frac1{x^2}$ on $(1,\infty)$`, true, R`$\int_1^\infty x^{-2}dx=1$: valid, even though the mean is infinite.`],
            [R`$\frac1{2\sqrt x}$ on $(0,1)$`, true, R`$\int_0^1\frac{dx}{2\sqrt x}=\left[\sqrt x\right]_0^1=1$: valid, although it is unbounded near $0$.`],
            [R`$\frac1x$ on $(1,\infty)$`, false, R`$\int_1^\infty\frac{dx}x=\infty$: no constant could fix $\frac1x$.`],
            [R`$\sin x$ on $(0,\pi)$`, false, R`$\int_0^\pi\sin x\,dx=2$, so $\sin x$ on $(0,\pi)$ needs a factor $\frac12$.`],
            [R`$\sin x$ on $(0,\frac\pi2)$`, true, R`$\int_0^{\pi/2}\sin x\,dx=1$ and $\sin x\ge0$ there: valid.`],
            [R`$\frac12e^{-|x|}$ on $\R$`, true, R`$\int_{-\infty}^\infty\frac12e^{-|x|}dx=2\cdot\frac12=1$: valid (the Laplace density).`],
            [R`$\frac{3}{2}x^2$ on $(0,1)$`, false, R`$\int_0^1\frac32x^2dx=\frac12$, so this is not a density on $(0,1)$. (It is one on $(-1,1)$.)`],
            [R`$\cos x$ on $(0,\frac{5\pi}2)$`, false, R`The integral of $\cos x$ up to $\frac{5\pi}2$ is $1$, but $\cos x<0$ on $(\frac\pi2,\frac{3\pi}2)$: not a density.`],
          ]),
        }),
        (r) => {
          const a = r.int(2, 5), T = r.pick([
            [R`Y=X^{${a}}`, "0<y<1", `(1/${a})*y^(1/${a}-1)`, (y) => y ** (1 / a), R`x=y^{1/${a}}`, R`\frac1{${a}}y^{\frac1{${a}}-1}`],
            [R`Y=-\frac1{${a}}\ln X`, "y>0", `${a}*e^(-${a}y)`, (y) => 1 - Math.exp(-a * y), R`x=e^{-${a}y}`, R`${a}e^{-${a}y}`],
            [R`Y=\frac1{X}-1`, "y>0", `1/(1+y)^2`, (y) => 1 - 1 / (1 + y), R`x=\frac1{1+y}`, R`\frac1{(1+y)^2}`],
            [R`Y=\sqrt[${a}]X`, "0<y<1", `${a}y^${a - 1}`, (y) => y ** a, R`x=y^{${a}}`, R`${a}y${a > 2 ? `^{${a - 1}}` : ""}`],
            [R`Y=e^{${a}X}`, R`1<y<e^{${a}}`, `1/(${a}y)`, (y) => Math.log(y) / a, R`x=\frac1{${a}}\ln y`, R`\frac1{${a}y}`],
          ]);
          return { lv: 2, q: R`$X$ is uniform on $(0,1)$ and $${T[0]}$. Find the density of $Y$ for $${T[1]}$.`, a: T[2], in: "y", v: (y) => num.d(T[3], y), dom: "pos", form: "any", hint: R`Solve for $x$ in terms of $y$ and differentiate.`, why: [R`Solve for $x$: $${T[4]}$. The map is monotone.`, R`$f_X=1$ on $(0,1)$, so $f_Y(y)=1\cdot\left|\frac{dx}{dy}\right|$.`, R`$f_Y(y)=${T[5]}$ for $${T[1]}$.`] };
        },
        (r) => {
          const a = r.int(1, 3), b = r.int(a + 1, a + 4), L = a + b, G = (y) => (Math.min(b, Math.sqrt(y)) + Math.min(a, Math.sqrt(y))) / L;
          return { lv: 3, q: R`$X$ is uniform on $(-${a},${b})$ and $Y=X^2$. Find the density of $Y$ (i) for $0<y<${a * a}$ and (ii) for $${a * a}<y<${b * b}$.`, a: [`2/(2*${L}*sqrt(y))`, `1/(${2 * L}*sqrt(y))`], labels: [R`\text{(i)}`, R`\text{(ii)}`], dom: "pos", form: "any", show: R`(i) $\frac1{${L}\sqrt y}$, (ii) $\frac1{${2 * L}\sqrt y}$`, v: [0.5, 0.5].every((t) => Math.abs(num.d(G, t * a * a) - 1 / (L * Math.sqrt(t * a * a))) < 1e-6 && Math.abs(num.d(G, (a * a + b * b) / 2) - 1 / (2 * L * Math.sqrt((a * a + b * b) / 2))) < 1e-6), hint: R`How many $x$ in $(-${a},${b})$ satisfy $x^2=y$?`, why: [R`$f_X=\frac1{${L}}$, and each solution $x=\pm\sqrt y$ contributes $\frac1{${L}}\cdot\frac1{2\sqrt y}$.`, R`For $y<${a * a}$ both $\sqrt y$ and $-\sqrt y$ lie in the interval: $f_Y=\frac2{${2 * L}\sqrt y}=\frac1{${L}\sqrt y}$.`, R`For $y>${a * a}$ the point $-\sqrt y<-${a}$ is outside, so only one term is left: $\frac1{${2 * L}\sqrt y}$.`] };
        },
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 6), t = r.int(1, 3);
          return { lv: 2, q: R`$X$ and $Y$ are independent exponentials with rates $${a}$ and $${b}$. Find $\P(\min(X,Y)>${t})$ and $\P(X<Y)$.`, a: [`e^(-${(a + b) * t})`, fr(a, a + b)], labels: [R`\P(\min>${t})`, R`\P(X<Y)`], tol: 1e-7, v: [num.int((x) => a * Math.exp(-a * x), t, t + 20) * num.int((y) => b * Math.exp(-b * y), t, t + 20), num.int((x) => a * Math.exp(-a * x) * Math.exp(-b * x), 0, 30, 6000)], form: "any", show: R`$e^{-${(a + b) * t}}$ and $${F(a, a + b)}$`, hint: R`The minimum exceeds $${t}$ only if both do. For the second, condition on $X=x$.`, why: [R`$\P(\min>${t})=\P(X>${t})\P(Y>${t})=e^{-${a * t}}e^{-${b * t}}=e^{-${(a + b) * t}}$. So the minimum is exponential with rate $${a}+${b}=${a + b}$.`, R`$\P(X<Y)=\int_0^\infty ${f.co(a)}e^{-${f.co(a)}x}\,e^{-${f.co(b)}x}\,dx=\frac{${a}}{${a + b}}${f.gcd(a, a + b) > 1 ? "=" + F(a, a + b) : ""}$.`] };
        },
        (r) => {
          const m = r.int(2, 6), c = r.int(1, 8);
          return { lv: 3, q: R`A machine's lifetime $X$ is exponential with mean $${m}$ years, and it is replaced after $${c}$ ${c > 1 ? "years" : "year"} even if it still works. Let $Y=\min(X,${c})$ be its time in use. Find $\P(Y=${c})$ and $\E[Y]$.`, a: [`e^(-${c}/${m})`, `${m}*(1-e^(-${c}/${m}))`], labels: [R`\P(Y=${c})`, R`\E[Y]`], form: "any", v: [1 - num.int((x) => Math.exp(-x / m) / m, 0, c), num.int((x) => (x * Math.exp(-x / m)) / m, 0, c) + c * Math.exp(-c / m)], hint: R`$Y$ is neither discrete nor continuous. Use $\E[Y]=\int_0^\infty\P(Y>y)\,dy$.`, why: [R`$Y=${c}$ exactly when $X\ge${c}$: $\P=e^{-${c}/${m}}$. So $Y$ has an atom at $${c}$.`, R`$\P(Y>y)=e^{-y/${m}}$ for $y<${c}$ and $0$ for $y\ge${c}$.`, R`$\E[Y]=\int_0^{${c}}e^{-y/${m}}dy=${m}\left(1-e^{-${c}/${m}}\right)\approx${d4(m * (1 - Math.exp(-c / m)))}$.`] };
        },
        (r) => {
          const a = r.int(2, 4), T = r.pick([
            [R`F(x)=1-e^{-${a}x}\ (x>0)`, R`-\frac1{${a}}\ln(1-U)`, [R`1-e^{-${a}U}`, R`-${a}\ln(1-U)`, R`\frac1{${a}}e^{-${a}U}`], R`$u=1-e^{-${a}x}$ gives $e^{-${a}x}=1-u$, so $x=-\frac1{${a}}\ln(1-u)$.`],
            [R`F(x)=x^{${a}}\ (0<x<1)`, R`U^{1/${a}}`, [R`U^{${a}}`, R`${a}U^{${a - 1}}`.replace("^{1}", ""), R`1-U^{${a}}`], R`$u=x^{${a}}$ gives $x=u^{1/${a}}$.`],
            [R`F(x)=1-x^{-${a}}\ (x>1)`, R`(1-U)^{-1/${a}}`, [R`(1-U)^{-${a}}`, R`1-U^{-${a}}`, R`(1-U)^{1/${a}}`], R`$u=1-x^{-${a}}$ gives $x^{-${a}}=1-u$, so $x=(1-u)^{-1/${a}}$.`],
            [R`F(x)=\frac1{1+e^{-${a}x}}\ (x\in\R)`, R`\frac1{${a}}\ln\frac{U}{1-U}`, [R`\frac1{1+e^{-${a}U}}`, R`${a}\ln\frac{U}{1-U}`, R`\frac1{${a}}\ln\frac{1-U}{U}`], R`$u=\frac1{1+e^{-${a}x}}$ gives $e^{${a}x}=\frac u{1-u}$, so $x=\frac1{${a}}\ln\frac u{1-u}$.`],
          ]);
          return { lv: 2, q: R`$U$ is uniform on $(0,1)$. You want to simulate a random variable with cdf $${T[0]}$. Which formula is $F^{-1}(U)$?`, mc: [T[1], ...T[2]].map((x) => `$${x}$`), hint: R`Solve $u=F(x)$ for $x$.`, why: [T[3], R`Then $\P(F^{-1}(U)\le x)=\P(U\le F(x))=F(x)$, as wanted.`] };
        },
        {
          lv: 3, q: R`$X$ has a continuous cdf $F$ that is strictly increasing on $\R$. Prove that $U=F(X)$ is uniformly distributed on $(0,1)$.`,
          proof: { model: [R`$F$ is continuous and strictly increasing with limits $0$ at $-\infty$ and $1$ at $\infty$, so it never takes the values $0$ or $1$ and it is a bijection $\R\to(0,1)$ with an increasing inverse $F^{-1}$.`, R`Let $0<u<1$. Since $F$ is increasing, $F(X)\le u$ holds exactly when $X\le F^{-1}(u)$.`, R`Hence $\P(U\le u)=\P(X\le F^{-1}(u))=F(F^{-1}(u))=u$.`, R`This is the cdf of the uniform distribution on $(0,1)$, and $U$ always lies in $(0,1)$.`], rubric: [R`Notes that $F$ has an increasing inverse on $(0,1)$ (continuity for onto, strictness for one-to-one)`, R`Rewrites the event $\{F(X)\le u\}$ as $\{X\le F^{-1}(u)\}$`, R`Evaluates $\P(X\le F^{-1}(u))=u$ and identifies the uniform cdf`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    expect: {
      guide: {
        ideas: [
          R`$\E[X]=\sum_xx\,p(x)$ or $\int xf(x)\,dx$. For functions: $\E[g(X)]=\sum g(x)p(x)$ or $\int g(x)f(x)\,dx$, no need for the distribution of $g(X)$.`,
          R`**Linearity**: $\E[aX+bY+c]=a\E[X]+b\E[Y]+c$ always, even for dependent variables.`,
          R`$\Var(X)=\E[(X-\mu)^2]=\E[X^2]-\mu^2$ and $\Var(aX+b)=a^2\Var(X)$. If $X,Y$ are independent, $\Var(X+Y)=\Var(X)+\Var(Y)$.`,
          R`**Tail sum**: for $X\in\{0,1,2,\dots\}$, $\E[X]=\sum_{k\ge1}\P(X\ge k)$. For $X\ge0$ continuous, $\E[X]=\int_0^\infty\P(X>x)\,dx$.`,
          R`**Conditioning**: $\E[X]=\E[\E[X\mid N]]$ and $\Var(X)=\E[\Var(X\mid N)]+\Var(\E[X\mid N])$.`,
        ],
        approach: [
          R`Counting something? Write it as a sum of **indicators** and add their probabilities. Dependence doesn't matter for the mean.`,
          R`Waiting for something? Condition on the first step and solve for the unknown expectations.`,
          R`Maximum or minimum? Use tails.`,
          R`Know: Bin $np,\ npq$; Geo $\frac1p,\ \frac q{p^2}$; Poisson $\lambda,\lambda$; Uniform $\frac{a+b}2,\ \frac{(b-a)^2}{12}$; Exp $\frac1\lambda,\frac1{\lambda^2}$.`,
        ],
        ex: {
          q: R`$10$ people throw their hats in a pile, and each takes a random one. What is the expected number who get their own hat?`,
          s: [R`Let $I_i=1$ if person $i$ gets their own hat. Then $\E[I_i]=\P(I_i=1)=\frac1{10}$.`, R`The number of matches is $I_1+\dots+I_{10}$.`, R`By linearity the mean is $10\cdot\frac1{10}=1$. The $I_i$ are dependent, but that doesn't matter.`],
          a: R`$1$`,
        },
        traps: [
          R`$\E[g(X)]\ne g(\E[X])$ in general. For convex $g$, Jensen says $\E[g(X)]\ge g(\E[X])$.`,
          R`$\Var(X+X)=4\Var(X)$, not $2\Var(X)$. Variances add only for uncorrelated variables.`,
          R`$\Var(X-Y)=\Var(X)+\Var(Y)$ for independent variables: plus, not minus.`,
        ],
      },
      qs: [
        (r) => {
          let w; do { w = range(0, 3).map(() => r.int(1, 5)); } while (sum(w) !== 10);
          const xs = r.sample(range(-3, 6), 4).sort((a, b) => a - b), m = sum(xs.map((x, i) => x * w[i])), q = sum(xs.map((x, i) => x * x * w[i]));
          return { q: R`$X$ has the pmf${f.table(["x", ...xs], [["p(x)", ...w.map((x) => x / 10)]])}Find $\E[X]$ and $\Var(X)$.`, a: [fr(m, 10), fr(10 * q - m * m, 100)], labels: [R`\E[X]`, R`\Var(X)`], v: [m / 10, sum(xs.map((x, i) => (x - m / 10) ** 2 * w[i])) / 10], hint: R`Compute $\E[X]$ and $\E[X^2]$.`, why: [R`$\E[X]=${xs.map((x, i) => `${f.par(x)}(${w[i] / 10})`).join("+")}=${m / 10}$.`, R`$\E[X^2]=${xs.map((x, i) => `${x * x}(${w[i] / 10})`).join("+")}=${q / 10}$.`, R`$\Var(X)=${q / 10}-(${m / 10})^2=${d4((10 * q - m * m) / 100)}$.`] };
        },
        (r) => {
          const m = r.nz(-4, 5), s = r.int(1, 6), a = r.pick([-4, -3, -2, 2, 3, 4]), b = r.nz(-6, 6);
          return { q: R`$\E[X]=${m}$ and $\Var(X)=${s}$. Let $Y=${f.lc([a, b], ["X", ""]).replace(/\s+$/, "")}$. Find $\E[Y]$, $\Var(Y)$ and $\E[X^2]$.`, a: [a * m + b, a * a * s, s + m * m], labels: [R`\E[Y]`, R`\Var(Y)`, R`\E[X^2]`], v: (() => { const t = Math.sqrt(s), x = [m - t, m + t], y = x.map((z) => a * z + b), e = (u) => (u[0] + u[1]) / 2; return [e(y), e(y.map((z) => z * z)) - e(y) ** 2, e(x.map((z) => z * z))]; })(), hint: R`Adding a constant doesn't change the variance. A factor comes out squared.`, why: [R`$\E[Y]=${a}\cdot${f.par(m)}${f.sg(b)}=${a * m + b}$.`, R`$\Var(Y)=(${a})^2\cdot${s}=${a * a * s}$.`, R`$\E[X^2]=\Var(X)+\E[X]^2=${s}+${m * m}=${s + m * m}$.`] };
        },
        (r) => {
          const k = r.int(1, 4), b = r.int(1, 4), n = k + 1, A = [fr(n * b, n + 1), fr(n * b * b, (n + 1) ** 2 * (n + 2))], g = (x) => (n * x ** k) / b ** n;
          return { q: R`$X$ has density $f(x)=${F(n, b ** n) === "1" ? "" : F(n, b ** n)}x${k > 1 ? `^{${k}}` : ""}$ on $(0,${b})$. Find $\E[X]$ and $\Var(X)$.`, a: A, labels: [R`\E[X]`, R`\Var(X)`], v: [num.int((x) => x * g(x), 0, b), num.int((x) => (x - (n * b) / (n + 1)) ** 2 * g(x), 0, b)], hint: R`Integrate $xf(x)$ and $x^2f(x)$.`, why: [R`$\E[X]=${F(n, b ** n) === "1" ? "" : F(n, b ** n)}\int_0^{${b}}x^{${n}}dx=${F(n * b, n + 1)}$.`, R`$\E[X^2]=${F(n, b ** n) === "1" ? "" : F(n, b ** n)}\int_0^{${b}}x^{${n + 1}}dx=${F(n * b * b, n + 2)}$.`, R`$\Var(X)=${F(n * b * b, n + 2)}-${pT(F(n * b, n + 1))}^2=${F(n * b * b, (n + 1) ** 2 * (n + 2))}$.`] };
        },
        (r) => {
          const ty = r.int(0, 3), n = r.int(4, 7), d = r.int(3, 6), m = r.int(2, 4);
          const c = [
            [R`A fair coin is flipped $${n}$ times. What is the expected number of times that a head is followed directly by another head?`, fr(n - 1, 4), () => tot(n, 0, 1, (t) => t.filter((x, i) => i && x && t[i - 1]).length) / 2 ** n, [R`Let $I_i=1$ if flips $i$ and $i+1$ are both heads, for $i=1,\dots,${n - 1}$. Each has mean $\frac14$.`, R`Add: $${n - 1}\cdot\frac14=${F(n - 1, 4)}$. Neighbouring indicators are dependent, but linearity doesn't care.`]],
            [R`$${m + 1}$ balls are thrown independently into $${d}$ boxes. What is the expected number of empty boxes?`, fr((d - 1) ** (m + 1), d ** m), () => tot(m + 1, 1, d, (t) => d - new Set(t).size) / d ** (m + 1), [R`Box $i$ is empty with probability $${pT(F(d - 1, d))}^{${m + 1}}$.`, R`Add over $${d}$ boxes: $${d}\cdot\frac{${(d - 1) ** (m + 1)}}{${d ** (m + 1)}}=${F((d - 1) ** (m + 1), d ** m)}$.`]],
            [R`$${n}$ people stand in a row in random order. A person is called visible if they are taller than everyone in front of them. All heights are different. What is the expected number of visible people?`, (() => { const D = f.fact(n); return fr(sum(range(1, n).map((i) => D / i)), D); })(), () => perms(n, (p) => p.filter((x, i) => p.slice(0, i).every((y) => y < x)).length) / f.fact(n), [R`Person $i$ in the row is visible if they are the tallest of the first $i$. By symmetry this has probability $\frac1i$.`, R`Add: $${range(1, n).map((i) => (i > 1 ? R`\frac1${i}` : "1")).join("+")}$.`]],
            [R`$${m}$ married couples sit down in a row of $${2 * m}$ seats in random order. What is the expected number of couples who sit next to each other?`, "1", () => perms(2 * m, (p) => p.filter((x, i) => i && x >> 1 === p[i - 1] >> 1).length) / f.fact(2 * m), [R`A given couple takes $2$ random seats out of $\binom{${2 * m}}2=${C(2 * m, 2)}$ pairs of seats, and $${2 * m - 1}$ pairs are adjacent: probability $\frac1{${m}}$.`, R`Add over $${m}$ couples: $${m}\cdot\frac1{${m}}=1$, whatever the number of couples.`]],
          ][ty];
          return { lv: 2, q: c[0], a: c[1], v: c[2](), hint: R`Write the count as a sum of $0/1$ indicators.`, why: c[3] };
        },
        (r) => {
          const n = r.int(3, 8), k = r.bool() ? n : r.int(2, n - 1), D = prod(range(1, n)), A = sum(range(n - k + 1, n).map((i) => D / i)) * n;
          return { lv: 2, q: R`Each cereal box contains one of $${n}$ different toys, all equally likely. What is the expected number of boxes you must buy to own ${k === n ? `all $${n}$ toys` : `$${k}$ different toys`}?`, a: fr(A, D), v: (() => { let E = Array(k + 1).fill(0); for (let j = k - 1; j >= 0; j--) { let e = 0; for (let t = 0; t < 4000; t++) e = 1 + (j / n) * e + ((n - j) / n) * E[j + 1]; E[j] = e; } return E[0]; })(), hint: R`With $j$ different toys, a new one comes with probability $\frac{n-j}{n}$.`, why: [R`While you own $j$ toys, each box is new with probability $\frac{${n}-j}{${n}}$, so the wait is geometric with mean $\frac{${n}}{${n}-j}$.`, R`Add the stages $j=0,\dots,${k - 1}$: $${range(0, k - 1).map((j) => F(n, n - j)).join("+")}=${F(A, D)}$.`] };
        },
        (r) => {
          const n = r.int(2, 4), mx = r.bool(), S = sum(range(1, 6).map((k) => k ** n)), A = mx ? 7 * 6 ** n - S : S;
          return { lv: 2, q: R`$${n}$ fair dice are rolled. Find the expected value of the ${mx ? "largest" : "smallest"} number.`, a: fr(A, 6 ** n), v: tot(n, 1, 6, (t) => (mx ? Math.max(...t) : Math.min(...t))) / 6 ** n, hint: R`Use $\E[M]=\sum_{k=1}^6\P(M\ge k)$.`, why: mx ? [R`$\P(M\ge k)=1-\P(\text{all}\le k-1)=1-\left(\frac{k-1}6\right)^{${n}}$.`, R`$\E[M]=6-\frac{1^{${n}}+2^{${n}}+3^{${n}}+4^{${n}}+5^{${n}}}{6^{${n}}}=6-\frac{${S - 6 ** n}}{${6 ** n}}=${F(A, 6 ** n)}\approx${d4(A / 6 ** n)}$.`] : [R`$\P(m\ge k)=\left(\frac{7-k}6\right)^{${n}}$: all dice must be at least $k$.`, R`$\E[m]=\frac{6^{${n}}+5^{${n}}+4^{${n}}+3^{${n}}+2^{${n}}+1^{${n}}}{6^{${n}}}=\frac{${S}}{${6 ** n}}${f.gcd(S, 6 ** n) > 1 ? "=" + F(S, 6 ** n) : ""}\approx${d4(S / 6 ** n)}$.`] };
        },
        (r) => {
          const c = r.int(1, 5), b = r.int(2, 5), T = r.pick([
            [`e^{${c > 1 ? c : ""}X}`, `(e^(${c * b})-1)/(${c * b})`, (x) => Math.exp(c * x), R`\left[\frac{e^{${f.co(c)}x}}{${c}}\right]_0^{${b}}=\frac{e^{${c * b}}-1}{${c * b}}`],
            [R`\sqrt X`, `(2/3)*sqrt(${b})`, (x) => Math.sqrt(x), R`\left[\frac23x^{3/2}\right]_0^{${b}}=\frac23\sqrt{${b}}`],
            [R`\frac1{X+${c}}`, `ln(${fr(b + c, c)})/${b}`, (x) => 1 / (x + c), R`\left[\ln(x+${c})\right]_0^{${b}}=\frac1{${b}}\ln${pT(F(b + c, c))}`],
            [R`\left|X-1\right|`, fr(1 + (b - 1) ** 2, 2 * b), (x) => Math.abs(x - 1), R`\left(\tfrac12+\tfrac{${(b - 1) ** 2}}2\right)=${F(1 + (b - 1) ** 2, 2 * b)}`],
            [`X^{${c + 1}}`, fr(b ** (c + 1), c + 2), (x) => x ** (c + 1), R`\cdot\frac{${b}^{${c + 2}}}{${c + 2}}=${F(b ** (c + 1), c + 2)}`],
          ]);
          return { lv: 2, q: R`$X$ is uniform on $(0,${b})$. Find the exact value of $\E\left[${T[0]}\right]$.`, a: T[1], form: "any", v: num.int(T[2], 0, 1, 8000) / b + num.int(T[2], 1, b, 4000) / b, hint: R`Integrate the function against the density $\frac1{${b}}$.`, why: [R`$\E[g(X)]=\int_0^{${b}}g(x)\cdot\frac1{${b}}\,dx$. You don't need the distribution of $g(X)$.`, T[0][0] === R`\left`[0] && T[0].includes("|") ? R`Split at $x=1$. The two triangles have areas $\frac12$ and $\frac{${(b - 1) ** 2}}2$.` : R`Find an antiderivative and evaluate it from $0$ to $${b}$.`, R`$\frac1{${b}}${T[3]}$.`] };
        },
        (r) => {
          const N = r.int(8, 20), K = r.int(3, N - 3), n = r.int(2, 5), m = (n * K) / N, A = n * K * (N - K) * (N - n), D = N * N * (N - 1), p = (k) => (C(K, k) * C(N - K, n - k)) / C(N, n);
          return { lv: 3, q: R`$${n}$ balls are drawn without replacement from $${K}$ red and $${N - K}$ blue balls. Let $X$ be the number of red balls drawn. Find $\E[X]$ and $\Var(X)$.`, a: [fr(n * K, N), fr(A, D)], labels: [R`\E[X]`, R`\Var(X)`], v: [num.sum((k) => k * p(k), 0, n), num.sum((k) => (k - m) ** 2 * p(k), 0, n)], hint: R`Use indicators $I_i$ for “draw $i$ is red”. They are negatively correlated.`, why: [R`$X=I_1+\dots+I_{${n}}$ with $\P(I_i=1)=p=${F(K, N)}$, so $\E[X]=${F(n * K, N)}$.`, R`$\Var(X)=np(1-p)\cdot\frac{N-n}{N-1}$. The last factor comes from $\Cov(I_i,I_j)=-\frac{p(1-p)}{N-1}$.`, R`$=${n}\cdot${F(K, N)}\cdot${F(N - K, N)}\cdot\frac{${N - n}}{${N - 1}}=${F(A, D)}\approx${d4(A / D)}$.`] };
        },
        (r) => {
          const n = r.pick([4, 6, 8, 12]), [a, b] = r.pick([[1, 2], [1, 3], [1, 4], [2, 3]]), p = a / b, w = { 4: "four-sided", 6: "six-sided", 8: "eight-sided", 12: "twelve-sided" }[n];
          const m = [(n + 1) * a, 2 * b], Vn = [n * n - 1, 12], A = (n + 1) * a * (b - a) * 6 + (n * n - 1) * a * a, D = 12 * b * b;
          const px = range(0, n).map((k) => sum(range(Math.max(1, k), n).map((j) => pmfBin(j, p, k) / n))), e1 = sum(px.map((q, k) => k * q)), e2 = sum(px.map((q, k) => k * k * q));
          return { lv: 3, q: R`Roll a fair ${w} die to get $N$. Then run $N$ independent trials with success probability $${F(a, b)}$. Let $X$ be the number of successes. Find $\E[X]$ and $\Var(X)$.`, a: [fr(...m), fr(A, D)], labels: [R`\E[X]`, R`\Var(X)`], v: [e1, e2 - e1 * e1], hint: R`Given $N$, $X$ is binomial. Use the laws of total expectation and total variance.`, why: [R`Given $N$: mean $Np$, variance $Np(1-p)$. Also $\E[N]=${F(n + 1, 2)}$ and $\Var(N)=\frac{${n}^2-1}{12}=${F(...Vn)}$.`, R`$\E[X]=p\,\E[N]=${F(...m)}$.`, R`$\Var(X)=p(1-p)\E[N]+p^2\Var(N)=${F((n + 1) * a * (b - a), 2 * b * b)}+${F((n * n - 1) * a * a, 12 * b * b)}=${F(A, D)}$.`] };
        },
        (r) => {
          const [a, b] = r.pick([[1, 2], [1, 3], [1, 4], [2, 3], [2, 5], [1, 6]]), ty = r.int(0, 2), p = a / b, q = 1 - p;
          const pat = ["SS", "SF", "SSS"][ty], A = [fr(b * (a + b), a * a), fr(b * b, a * (b - a)), fr(b * (a * a + a * b + b * b), a ** 3)][ty];
          const it = () => { let e = [0, 0, 0]; for (let i = 0; i < 20000; i++) e = ty === 0 ? [1 + p * e[1] + q * e[0], 1 + q * e[0], 0] : ty === 1 ? [1 + p * e[1] + q * e[0], 1 + p * e[1], 0] : [1 + p * e[1] + q * e[0], 1 + p * e[2] + q * e[0], 1 + q * e[0]]; return e[0]; };
          return {
            lv: 3, q: R`Independent trials succeed (S) with probability $${F(a, b)}$ and fail (F) otherwise. What is the expected number of trials until the pattern ${pat} first appears in consecutive trials?`, a: A, v: it(), hint: R`Let $E_j$ be the expected number of further trials when the last trials match the first $j$ letters of the pattern.`,
            why: [
              [R`With $p=${F(a, b)}$, $q=${F(b - a, b)}$: $E_0=1+pE_1+qE_0$ and $E_1=1+qE_0$.`, R`The first gives $E_0=\frac1p+E_1$. Substitute: $E_0=\frac1p+1+qE_0$, so $E_0=\frac{1+p}{p^2}$.`],
              [R`With $p=${F(a, b)}$, $q=${F(b - a, b)}$: first wait for an S, which takes $\frac1p$ trials on average.`, R`From then on, every S keeps you in the same state, and the first F finishes: $\frac1q$ more trials. Total: $\frac1p+\frac1q=\frac1{pq}$.`],
              [R`Each failure sends you back to the start: $E_2=1+qE_0$, $E_1=1+pE_2+qE_0$, $E_0=1+pE_1+qE_0$.`, R`Solving gives $E_0=\frac1p+\frac1{p^2}+\frac1{p^3}$ with $p=${F(a, b)}$.`],
            ][ty].concat([R`Value: $${F(...A.split("/").concat("1").slice(0, 2).map(Number))}$.`]),
          };
        },
        {
          lv: 2, q: R`Someone argues that $\Var(2X)=2\Var(X)$ for every $X$ with finite variance. Which step fails?`,
          mc: [R`$2X=X+X$.`, R`$\Var(X+X)=\Var(X)+\Var(X)$, because the variance of a sum is the sum of the variances.`, R`$\Var(X)+\Var(X)=2\Var(X)$.`, R`Nothing fails; the claim is true.`], keep: true, ans: 1, hint: R`Which rule here has a condition attached?`,
          why: [R`In general $\Var(Y+Z)=\Var(Y)+\Var(Z)+2\Cov(Y,Z)$. The last term vanishes for independent $Y,Z$, but $X$ is not independent of itself.`, R`$\Cov(X,X)=\Var(X)$, so $\Var(X+X)=4\Var(X)$, in agreement with $\Var(aX)=a^2\Var(X)$.`],
        },
        (r) => ({
          lv: 2, q: R`$X$ and $Y$ are random variables with finite variance. Which statements are always true?`, hint: R`Try $X=\pm1$ with probability $\frac12$ each, and $Y=X$ or $Y=-X$.`,
          ...some(r, [
            [R`$\E[X^2]\ge(\E[X])^2$`, true, R`$\E[X^2]-(\E[X])^2=\Var(X)\ge0$.`],
            [R`$\E[XY]=\E[X]\,\E[Y]$`, false, R`$\E[XY]=\E[X]\E[Y]$ fails for $Y=X=\pm1$: the left side is $1$ and the right side is $0$.`],
            [R`$\E[X+Y]=\E[X]+\E[Y]$ even if $X,Y$ are dependent`, true, R`Linearity of expectation needs no independence.`],
            [R`If $X>0$, then $\E[1/X]=1/\E[X]$`, false, R`For $X=1$ or $3$ with equal chance, $\E[1/X]=\frac23$ but $1/\E[X]=\frac12$. Jensen gives $\E[1/X]\ge1/\E[X]$.`],
            [R`If $\Var(X)=0$, then $X$ is constant with probability $1$`, true, R`$\E[(X-\mu)^2]=0$ for a nonnegative variable forces $(X-\mu)^2=0$ with probability $1$.`],
            [R`$\Var(X-Y)=\Var(X)-\Var(Y)$ for independent $X,Y$`, false, R`$\Var(X-Y)=\Var(X)+(-1)^2\Var(Y)$ for independent variables. A minus could even give a negative variance.`],
            [R`If $\P(X\ge Y)=1$, then $\E[X]\ge\E[Y]$`, true, R`$X-Y\ge0$ with probability $1$, so $\E[X]-\E[Y]=\E[X-Y]\ge0$.`],
            [R`If $\E[X]>\E[Y]$, then $\P(X>Y)>\frac12$`, false, R`Let $Y=1$ always and $X=100$ with probability $\frac1{10}$, else $0$. Then $\E[X]=10>1$, but $\P(X>Y)=\frac1{10}$.`],
          ]),
        }),
        {
          lv: 3, q: R`$X$ has finite variance and mean $\mu$. Prove that $\E[(X-c)^2]=\Var(X)+(\mu-c)^2$ for every constant $c$, and deduce which $c$ minimizes $\E[(X-c)^2]$.`,
          proof: { model: [R`Write $X-c=(X-\mu)+(\mu-c)$ and square: $(X-c)^2=(X-\mu)^2+2(\mu-c)(X-\mu)+(\mu-c)^2$.`, R`Take expectations. $\mu-c$ is a constant and $\E[X-\mu]=0$, so the middle term vanishes: $\E[(X-c)^2]=\Var(X)+(\mu-c)^2$.`, R`The first term doesn't depend on $c$ and the second is $\ge0$, with equality only for $c=\mu$. So $c=\mu$ is the unique minimizer, with minimum value $\Var(X)$.`], rubric: [R`Adds and subtracts $\mu$ (or expands and completes the square)`, R`Explains why the cross term has expectation $0$`, R`Concludes that $c=\mu$ is the unique minimizer`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    joint: {
      guide: {
        ideas: [
          R`**Joint density**: $\P((X,Y)\in A)=\iint_Af(x,y)\,dx\,dy$. **Marginal**: $f_X(x)=\int f(x,y)\,dy$. **Conditional**: $f_{Y\mid X}(y\mid x)=\frac{f(x,y)}{f_X(x)}$. Discrete: replace integrals by sums.`,
          R`**Independent** means $f(x,y)=f_X(x)f_Y(y)$. This requires a product-shaped support (a rectangle) as well as a formula that factors.`,
          R`$\Cov(X,Y)=\E[XY]-\E[X]\E[Y]$, bilinear, $\Cov(X,X)=\Var(X)$. $\rho=\frac{\Cov(X,Y)}{\sigma_X\sigma_Y}\in[-1,1]$. $\Var(aX+bY)=a^2\sigma_X^2+b^2\sigma_Y^2+2ab\Cov(X,Y)$.`,
          R`**Sums** of independent variables: $f_{X+Y}(z)=\int f_X(x)f_Y(z-x)\,dx$. **Transformations**: multiply by $\left|\frac{\partial(x,y)}{\partial(u,v)}\right|$.`,
          R`**Bivariate normal**: $\E[Y\mid X=x]=\mu_Y+\rho\frac{\sigma_Y}{\sigma_X}(x-\mu_X)$ and $\Var(Y\mid X=x)=\sigma_Y^2(1-\rho^2)$.`,
        ],
        approach: [
          R`Sketch the support before you write any limits. The limits of the inner integral usually depend on the outer variable.`,
          R`Marginal of $X$: fix $x$, integrate $y$ along the vertical slice.`,
          R`Maximum: $\P(\max\le t)=\prod\P(X_i\le t)$. Minimum: multiply the tails.`,
          R`Covariance of combinations: expand like a product.`,
        ],
        ex: {
          q: R`$(X,Y)$ is uniform on the triangle $0<x<y<1$. Find $f_X$ and $\E[Y\mid X=x]$.`,
          s: [R`The area is $\frac12$, so $f=2$ on the triangle.`, R`Fix $x$. Then $y$ runs from $x$ to $1$: $f_X(x)=\int_x^12\,dy=2(1-x)$.`, R`Given $X=x$: $f_{Y\mid X}=\frac2{2(1-x)}=\frac1{1-x}$ on $(x,1)$. That is uniform, with mean $\frac{1+x}2$.`],
          a: R`$f_X(x)=2(1-x)$ on $(0,1)$, $\E[Y\mid X=x]=\frac{1+x}2$`, fig: square([[0, 0], [1, 1], [0, 1]], { segs: [[0.35, 0.35, 0.35, 1, { c: 2, w: 3 }]], alt: "Triangle above the diagonal of the unit square with a vertical slice" }),
        },
        traps: [
          R`$f(x,y)=8xy$ on $0<x<y<1$ looks like a product, but $X$ and $Y$ are dependent: the support is a triangle.`,
          R`Uncorrelated does not imply independent: take $X$ symmetric about $0$ and $Y=X^2$.`,
          R`Normal marginals don't make a pair bivariate normal.`,
        ],
      },
      qs: [
        (r) => {
          let w; do { w = range(0, 5).map(() => r.int(1, 6)); } while (sum(w) !== 20);
          const p = (i, j) => w[i * 3 + j], ex = sum([0, 1, 2].map((j) => p(1, j))), ey = sum([0, 1].flatMap((i) => [0, 1, 2].map((j) => j * p(i, j)))), xy = p(1, 1) + 2 * p(1, 2), A = 20 * xy - ex * ey;
          return { q: R`The joint pmf of $X\in\{0,1\}$ and $Y\in\{0,1,2\}$ is${f.table(["", "Y=0", "Y=1", "Y=2"], [0, 1].map((i) => [`X=${i}`, ...[0, 1, 2].map((j) => p(i, j) / 20)]))}Find $\P(Y>X)$ and $\Cov(X,Y)$.`, a: [fr(p(0, 1) + p(0, 2) + p(1, 2), 20), fr(A, 400)], labels: [R`\P(Y>X)`, R`\Cov(X,Y)`], tol: 0.0005, v: [1 - (p(0, 0) + p(1, 0) + p(1, 1)) / 20, sum([0, 1].flatMap((i) => [0, 1, 2].map((j) => ((i - ex / 20) * (j - ey / 20) * p(i, j)) / 20)))], hint: R`Add cells for the probability. For the covariance you need $\E[X]$, $\E[Y]$ and $\E[XY]$.`, why: [R`$Y>X$ in the cells $(0,1),(0,2),(1,2)$: $${p(0, 1) / 20}+${p(0, 2) / 20}+${p(1, 2) / 20}=${d4((p(0, 1) + p(0, 2) + p(1, 2)) / 20)}$.`, R`$\E[X]=${ex / 20}$, $\E[Y]=${ey / 20}$, $\E[XY]=1\cdot${p(1, 1) / 20}+2\cdot${p(1, 2) / 20}=${xy / 20}$.`, R`$\Cov=${xy / 20}-${ex / 20}\cdot${ey / 20}=${d4(A / 400)}$.`] };
        },
        (r) => {
          const a = r.int(1, 2), b = r.int(1, 3), ty = r.int(0, 1), g = ty ? (x, y) => x * y : (x, y) => x + y, T2 = ty ? a * a * b * b : 2 * a * b * (a + b);
          const D = ty ? 4 : 4, I = fr(T2, D), [n, d] = I.split("/").concat("1").map(Number), cA = fr(d, n);
          /* P(X<a/2) */
          const half = ty ? [1, 4] : [a + 2 * b, 4 * (a + b)];
          return { q: R`$(X,Y)$ has density $f(x,y)=c${ty ? "xy" : "(x+y)"}$ on $0<x<${a}$, $0<y<${b}$. Find $c$ and $\P\left(X<${F(a, 2)}\right)$.`, a: [cA, fr(...half)], labels: ["c", R`\P(X<${F(a, 2)})`], v: [1 / dbl(g, 0, a, 0, b), dbl(g, 0, a / 2, 0, b) / dbl(g, 0, a, 0, b)], hint: R`The double integral over the rectangle must be $1$.`, why: ty ? [R`$\int_0^{${a}}\int_0^{${b}}xy\,dy\,dx=\frac{${a * a}}2\cdot\frac{${b * b}}2=${F(T2, 4)}$, so $c=${F(...cA.split("/").concat("1").slice(0, 2).map(Number))}$.`, R`$X$ has density proportional to $x$, so $\P(X<${F(a, 2)})=\frac{(${F(a, 2)})^2}{${a}^2}=\frac14$.`] : [R`$\int_0^{${a}}\int_0^{${b}}(x+y)\,dy\,dx=\frac{${a}^2\cdot${b}}2+\frac{${a}\cdot${b}^2}2=${F(T2, 4)}$, so $c=${F(...cA.split("/").concat("1").slice(0, 2).map(Number))}$.`, R`Over $0<x<${F(a, 2)}$ the integral is $\int_0^{${F(a, 2)}}\left(${f.co(b)}x+${F(b * b, 2)}\right)dx=${F(a * a * b + 2 * a * b * b, 8)}$.`, R`Divide by $${F(T2, 4)}$: $${F(...half)}$.`] };
        },
        (r) => {
          const [g, s, fx, fy, GX, GY, wx, wy] = r.pick([
            [(x, y) => 8 * x * y, "8xy", "4x(1-x^2)", "4y^3", R`4x(1-x^2)`, "4y^3", R`\int_x^18xy\,dy=8x\cdot\frac{1-x^2}2`, R`\int_0^y8xy\,dx=8y\cdot\frac{y^2}2`],
            [(x) => 6 * x, "6x", "6x(1-x)", "3y^2", R`6x(1-x)`, "3y^2", R`\int_x^16x\,dy`, R`\int_0^y6x\,dx`],
            [(x, y) => 3 * y, "3y", "(3/2)(1-x^2)", "3y^2", R`\frac32(1-x^2)`, "3y^2", R`\int_x^13y\,dy`, R`\int_0^y3y\,dx`],
            [(x, y) => 2 * (x + y), "2(x+y)", "1+2x-3x^2", "3y^2", "1+2x-3x^2", "3y^2", R`\int_x^12(x+y)\,dy=2x(1-x)+(1-x^2)`, R`\int_0^y2(x+y)\,dx=y^2+2y^2`],
            [(x, y) => 6 * (y - x), "6(y-x)", "3(1-x)^2", "3y^2", "3(1-x)^2", "3y^2", R`\int_x^16(y-x)\,dy`, R`\int_0^y6(y-x)\,dx=6y^2-3y^2`],
            [(x, y) => 12 * x * x, "12x^2", "12x^2(1-x)", "4y^3", "12x^2(1-x)", "4y^3", R`\int_x^112x^2\,dy`, R`\int_0^y12x^2\,dx`],
          ]), ok = Math.abs(dbl(g, 0, 1, (x) => x, 1) - 1) < 1e-4 && [0.3, 0.7].every((t) => Math.abs(MQ.val(fx, { x: t }) - num.int((y) => g(t, y), t, 1, 50)) < 1e-6 && Math.abs(MQ.val(fy, { y: t }) - num.int((x) => g(x, t), 0, t, 50)) < 1e-6);
          return { lv: 2, q: R`$(X,Y)$ has density $f(x,y)=${s}$ on the triangle $0<x<y<1$. Find the marginal densities on $(0,1)$.`, a: [fx, fy], labels: ["f_X(x)", "f_Y(y)"], form: "any", v: ok, fig: square([[0, 0], [1, 1], [0, 1]], { alt: "Triangle above the diagonal in the unit square" }), hint: R`For fixed $x$, $y$ runs from $x$ to $1$. For fixed $y$, $x$ runs from $0$ to $y$.`, why: [R`$f_X(x)=${wx}${wx.includes(GX) ? "" : "=" + GX}$.`, R`$f_Y(y)=${wy}=${GY}$.`, R`The product $f_Xf_Y$ is not $f$, so $X$ and $Y$ are dependent.`] };
        },
        (r) => {
          const ty = r.int(0, 3), T = [
            [R`8xy\ \text{on}\ 0<x<y<1`, "(2/3)y", R`\E[X\mid Y=y]`, (y) => num.int((x) => x * 8 * x * y, 0, y, 100) / num.int((x) => 8 * x * y, 0, y, 100), R`f_Y(y)=4y^3`, R`f_{X\mid Y}(x\mid y)=\frac{8xy}{4y^3}=\frac{2x}{y^2}\ \text{on}\ (0,y)`, R`\int_0^yx\cdot\frac{2x}{y^2}dx=\frac23y`],
            [R`6(y-x)\ \text{on}\ 0<x<y<1`, "y/3", R`\E[X\mid Y=y]`, (y) => num.int((x) => x * (y - x), 0, y, 100) / num.int((x) => y - x, 0, y, 100), R`f_Y(y)=3y^2`, R`f_{X\mid Y}(x\mid y)=\frac{2(y-x)}{y^2}\ \text{on}\ (0,y)`, R`\int_0^yx\cdot\frac{2(y-x)}{y^2}dx=\frac2{y^2}\cdot\frac{y^3}6=\frac y3`],
            [R`e^{-x}\ \text{on}\ 0<y<x`, "y+1", R`\E[X\mid Y=y]`, (y) => num.int((x) => x * Math.exp(-x), y, y + 40, 4000) / num.int((x) => Math.exp(-x), y, y + 40, 4000), R`f_Y(y)=\int_y^\infty e^{-x}dx=e^{-y}`, R`f_{X\mid Y}(x\mid y)=e^{-(x-y)}\ \text{on}\ x>y`, R`y+1\text{, since }X-y\text{ is exponential with mean }1`],
            [R`x+y\ \text{on}\ 0<x<1,\ 0<y<1`, "(2+3y)/(3+6y)", R`\E[X\mid Y=y]`, (y) => num.int((x) => x * (x + y), 0, 1, 100) / num.int((x) => x + y, 0, 1, 100), R`f_Y(y)=\int_0^1(x+y)\,dx=\frac12+y`, R`f_{X\mid Y}(x\mid y)=\frac{x+y}{\frac12+y}\ \text{on}\ (0,1)`, R`\frac{\frac13+\frac y2}{\frac12+y}=\frac{2+3y}{3+6y}`],
            ][ty], sw = r.bool(0.5), sq = (s) => (sw ? s.replace(/\\text\{[^}]*\}|\\[a-z]+|[xyXY]/g, (m) => (m.length > 1 ? m : { x: "y", y: "x", X: "Y", Y: "X" }[m])) : s);
          const t = T.slice(), a = sw ? T[1].replace(/y/g, "x") : T[1];
          return { lv: 3, q: R`$(X,Y)$ has density $f(x,y)=${sq(t[0])}$. Find $${sq(t[2])}$ as a function of $${sw ? "x" : "y"}$.`, a, in: sw ? "x" : "y", at: [0.2, 0.5, 0.9], v: t[3], form: "any", dom: "pos", hint: R`First find the marginal density of the variable in the condition.`, why: [R`Marginal: $${sq(t[4])}$.`, R`Conditional density: $${sq(t[5])}$.`, R`Mean: $${sq(t[6])}$.`] };
        },
        (r) => ({
          lv: 2, q: R`$f(x,y)$ is the joint density of $X$ and $Y$, zero outside the given region ($c$ is the right constant). In which cases are $X$ and $Y$ independent?`, hint: R`The formula must factor *and* the region must be a product of two intervals.`,
          ...some(r, [
            [R`$c\,xy^2$ on $0<x<1,\ 0<y<2$`, true, R`$xy^2$ factors and the region is a rectangle: independent.`],
            [R`$c\,xy$ on $0<x<y<1$`, false, R`$c\,xy$ on the triangle $x<y$: if $X=0.9$ then $Y>0.9$, so the variables are dependent.`],
            [R`$x+y$ on $0<x<1,\ 0<y<1$`, false, R`$x+y$ is not a function of $x$ times a function of $y$: dependent.`],
            [R`$c\,e^{-2x-3y}$ on $x>0,\ y>0$`, true, R`$e^{-2x-3y}=e^{-2x}e^{-3y}$ on a quadrant: independent exponentials.`],
            [R`constant on the disc $x^2+y^2<1$`, false, R`Uniform on a disc: if $X=0.99$ then $Y$ must be close to $0$, so they are dependent.`],
            [R`$c\,e^{-(x^2+y^2)/2}$ on $\R^2$`, true, R`$e^{-(x^2+y^2)/2}$ factors on the whole plane: independent normals.`],
            [R`$c\,e^{-(x^2+xy+y^2)}$ on $\R^2$`, false, R`The cross term in $e^{-(x^2+xy+y^2)}$ can't be split up: a bivariate normal with $\rho\ne0$.`],
            [R`$c\,(1+x)(1+y)$ on $0<x<1,\ 0<y<1$`, true, R`$(1+x)(1+y)$ is a product on a square: independent.`],
            [R`$c\,(1+x+y+2xy)$ on $0<x<1,\ 0<y<1$`, false, R`$1+x+y+2xy$ does not factor ($1+x+y+xy$ would): dependent.`],
          ]),
        }),
        (r) => {
          const s1 = r.int(2, 5), s2 = r.int(2, 5), c = r.pick([[1, 2], [-1, 2], [1, 4], [-1, 4], [3, 4], [-3, 4]].filter((q) => (s1 * s2 * q[0]) % q[1] === 0).concat([[0.5 * 2, s1 * s2]])), cv = (s1 * s2 * c[0]) / c[1], a = r.int(1, 4), b = r.nz(-4, 4), A = a * a * s1 * s1 + b * b * s2 * s2 + 2 * a * b * cv;
          return { lv: 2, q: R`$X$ and $Y$ have standard deviations $${s1}$ and $${s2}$ and correlation $${F(...c)}$. Find $\Cov(X,Y)$ and $\Var(${f.lc([a, b], ["X", "Y"])})$.`, a: [cv, A], labels: [R`\Cov(X,Y)`, R`\Var`], v: (() => { const L = [[s1, 0], [(s2 * c[0]) / c[1], s2 * Math.sqrt(1 - (c[0] / c[1]) ** 2)]], u = a * L[0][0] + b * L[1][0], w = b * L[1][1]; return [L[0][0] * L[1][0], u * u + w * w]; })(), hint: R`$\Cov=\rho\,\sigma_X\sigma_Y$. Then expand the variance like a square.`, why: [R`$\Cov(X,Y)=${F(...c)}\cdot${s1}\cdot${s2}=${cv}$.`, R`$\Var(${f.lc([a, b], ["X", "Y"])})=${a * a}\cdot${s1 * s1}+${b * b}\cdot${s2 * s2}+2\cdot${a}\cdot${f.par(b)}\cdot${f.par(cv)}$.`, R`$=${a * a * s1 * s1}+${b * b * s2 * s2}${f.sg(2 * a * b * cv)}=${A}$.`] };
        },
        (r) => {
          const a = r.int(1, 3), b = r.int(2, 4), t = r.int(1, a + b - 1), A = t * t - (t > a ? (t - a) ** 2 : 0) - (t > b ? (t - b) ** 2 : 0), D = 2 * a * b;
          const pts = [[0, 0], [Math.min(t, a), 0], ...(t > a ? [[a, t - a]] : []), ...(t > b ? [[t - b, b]] : []), [0, Math.min(t, b)]];
          return { lv: 2, q: R`$X$ is uniform on $(0,${a})$ and $Y$ is uniform on $(0,${b})$, independent. Find $\P(X+Y\le${t})$.`, a: fr(A, D), v: (() => { const g = (x) => Math.min(b, Math.max(0, t - x)) / b / a, c = [0, t - b, t, a].filter((x) => x >= 0 && x <= a).sort((x, y) => x - y); return sum(c.slice(1).map((x, i) => num.int(g, c[i], x, 20))); })(), hint: R`The pair is uniform on a rectangle of area $${a * b}$, so find the area below the line $x+y=${t}$.`, whyfig: fig.plot({ x: [-0.4, Math.max(a, 2) + 0.6], y: [-0.4, b + 0.6], equal: true, w: 230, step: [1, 1], polys: [{ pts: [[0, 0], [a, 0], [a, b], [0, b]], c: 3, fill: false }, { pts, c: 1 }], segs: [[-0.4, t + 0.4, t + 0.4, -0.4, { c: 2, dash: true }]], alt: "Rectangle with the region below a diagonal line shaded" }), why: [R`Area below the line in the first quadrant: $\frac{${t}^2}2$.`, t > a || t > b ? R`Cut off the ${t > a && t > b ? "corners" : "corner"} outside the rectangle: $${[t > a ? R`\frac{(${t}-${a})^2}2` : "", t > b ? R`\frac{(${t}-${b})^2}2` : ""].filter(Boolean).join("+")}$. This leaves $${F(A, 2)}$.` : R`The whole triangle fits in the rectangle.`, R`Divide by $${a * b}$: $${F(A, D)}$.`] };
        },
        (r) => {
          let a, b; do { a = r.int(1, 6); b = r.int(1, 6); } while (a <= b);
          const g = f.gcd(a * b, a - b), k = a * b / (a - b);
          return { lv: 3, q: R`$X$ and $Y$ are independent exponentials with rates $${a}$ and $${b}$. Find the density of $Z=X+Y$ for $z>0$.`, a: `(${fr(a * b, a - b)})*(e^(-${b}z)-e^(-${a}z))`, in: "z", form: "any", v: (z) => num.int((x) => a * Math.exp(-a * x) * b * Math.exp(-b * (z - x)), 0, z), hint: R`Convolve: $f_Z(z)=\int_0^zf_X(x)f_Y(z-x)\,dx$.`, why: [R`$f_Z(z)=\int_0^z${f.co(a)}e^{-${f.co(a)}x}\cdot ${f.co(b)}e^{-${f.co(b)}(z-x)}dx$. The limits come from $x>0$ and $z-x>0$.`, R`$=${a * b}e^{-${f.co(b)}z}\int_0^ze^{-${f.co(a - b)}x}dx=${a * b}e^{-${f.co(b)}z}\cdot\frac{1-e^{-${f.co(a - b)}z}}{${a - b}}$.`, R`$=${k === 1 ? "" : F(a * b, a - b)}\left(e^{-${f.co(b)}z}-e^{-${f.co(a)}z}\right)$.`] };
        },
        (r) => {
          const n = r.int(3, 6), [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4]]), k = r.int(0, 2), D = b ** n, t = a / b;
          const A = [a ** n, D - (b - a) ** n, n * a ** (n - 1) * (b - a) + a ** n][k], nm = ["largest", "smallest", "second largest"][k];
          return { lv: 3, q: R`$${n}$ independent points are uniform on $(0,1)$. Find the probability that the ${nm} of them is at most $${F(a, b)}$.`, a: fr(A, D), v: num.int((x) => [n * x ** (n - 1), n * (1 - x) ** (n - 1), n * (n - 1) * x ** (n - 2) * (1 - x)][k], 0, t, 200), hint: [R`All points must be at most $${F(a, b)}$.`, R`Look at the complement: all points are larger.`, R`At least $${n - 1}$ of the points must be at most $${F(a, b)}$.`][k], why: [[R`The largest is at most $${F(a, b)}$ exactly when all $${n}$ are.`, R`By independence: $${pT(F(a, b))}^{${n}}=${F(a ** n, D)}$.`], [R`The smallest exceeds $${F(a, b)}$ exactly when all $${n}$ do: $${pT(F(b - a, b))}^{${n}}=${F((b - a) ** n, D)}$.`, R`Complement: $${F(A, D)}$.`], [R`The second largest is at most $${F(a, b)}$ when all $${n}$ points are, or all but one.`, R`$${pT(F(a, b))}^{${n}}+${n}\cdot${pT(F(a, b))}^{${n - 1}}\cdot${F(b - a, b)}=${F(A, D)}$.`]][k] };
        },
        (r) => {
          const mx = r.int(0, 5) * 10 + 50, my = r.int(50, 100), [sx, sy, p, q] = r.pick([[10, 5, 3, 5], [10, 10, 3, 5], [5, 10, 4, 5], [10, 20, 1, 2], [4, 10, 3, 5], [10, 5, -3, 5], [5, 10, -4, 5]]), d = r.pick([-2, -1, 1, 2]), x = mx + d * sx, A = my + d * (p / q) * sy;
          return { lv: 3, q: R`$(X,Y)$ is bivariate normal with $\mu_X=${mx}$, $\mu_Y=${my}$, $\sigma_X=${sx}$, $\sigma_Y=${sy}$ and $\rho=${p / q}$. Find $\E[Y\mid X=${x}]$ and $\Var(Y\mid X=${x})$.`, a: [d4(A), d4(sy * sy * (1 - (p * p) / (q * q)))], labels: [R`\E[Y\mid X=${x}]`, R`\Var(Y\mid X=${x})`], v: (() => { const rh = p / q, g = (y) => { const u = d, w = (y - my) / sy; return Math.exp(-(u * u - 2 * rh * u * w + w * w) / 2 / (1 - rh * rh)); }, a = my - 9 * sy, b = my + 9 * sy, T = num.int(g, a, b), m = num.int((y) => y * g(y), a, b) / T; return [m, num.int((y) => (y - m) ** 2 * g(y), a, b) / T]; })(), hint: R`How many standard deviations is $${x}$ from $\mu_X$? Multiply by $\rho$.`, why: [R`$x=${x}$ is $${d}$ standard ${Math.abs(d) > 1 ? "deviations" : "deviation"} from $\mu_X$.`, R`The conditional mean moves by $\rho$ times as many standard deviations of $Y$: $${my}+(${p / q})(${d})(${sy})=${d4(A)}$.`, R`Variance: $\sigma_Y^2(1-\rho^2)=${sy * sy}(1-${d4((p * p) / (q * q))})=${d4(sy * sy * (1 - (p * p) / (q * q)))}$, the same for every $x$.`] };
        },
        (r) => {
          const s = r.int(1, 4), k = r.int(1, 6), A = `e^(-${fr(k * k, 2 * s * s)})`.replace(/-(\d+\/\d+)/, "-($1)"), h = r.bool();
          return { lv: 3, q: R`A dart lands at $(X,Y)$, where $X$ and $Y$ are independent normals with mean $0$ and standard deviation $${s}$. Find the exact probability that it lands ${h ? "within" : "more than"} $${k}$ ${h ? "of" : "away from"} the origin.`, a: h ? "1-" + A : A, form: "any", tol: 1e-7, v: (() => { const g = num.int((q) => num.int((w) => w * Math.exp((-w * w) / 2) / (2 * Math.PI), 0, k / s, 200), 0, 2 * Math.PI, 4); return h ? g : 1 - g; })(), show: R`$${h ? "1-" : ""}e^{-${F(k * k, 2 * s * s)}}\approx${d4(h ? 1 - Math.exp((-k * k) / 2 / s / s) : Math.exp((-k * k) / 2 / s / s))}$`, hint: R`Integrate the joint density in polar coordinates.`, why: [R`The joint density is $\frac1{${2 * s * s}\pi}e^{-(x^2+y^2)/${2 * s * s}}$, which depends only on $r$.`, R`In polar coordinates $dx\,dy=r\,dr\,d\theta$: $\P(\text{distance}>${k})=\int_0^{2\pi}\int_{${k}}^\infty\frac{r}{${2 * s * s}\pi}e^{-r^2/${2 * s * s}}dr\,d\theta=e^{-${k * k}/${2 * s * s}}$.`, h ? R`The probability of being within $${k}$ is $1-e^{-${F(k * k, 2 * s * s)}}$.` : R`Simplified: $e^{-${F(k * k, 2 * s * s)}}$.`] };
        },
        (r) => {
          const V = r.pick([["X", "Y", "U", "V"], ["S", "T", "U", "V"]]), a = r.int(1, 4), b = r.nz(-3, 3), c = r.nz(-3, 3), d = r.int(1, 4), D = a * d - b * c;
          if (D === 0 || Math.abs(D) === 1) return { lv: 2, q: R`$X$ and $Y$ are independent exponentials with rate $1$. Let $U=X+Y$ and $V=\frac{X}{X+Y}$. Find their joint density for $u>0$, $0<v<1$.`, a: "u*e^(-u)", in: "u", v: (u) => u * Math.exp(-u), hint: R`Solve for $x=uv$, $y=u(1-v)$ and compute the Jacobian.`, why: [R`$x=uv$ and $y=u-uv$, so $\frac{\partial(x,y)}{\partial(u,v)}=\det\begin{pmatrix}v&u\\1-v&-u\end{pmatrix}=-u$.`, R`$f_{U,V}=e^{-x-y}\cdot|-u|=ue^{-u}$.`, R`No $v$ appears, so $V$ is uniform on $(0,1)$ and independent of $U$.`] };
          return { lv: 2, q: R`$X$ and $Y$ have joint density $f(x,y)$. Let $U=${f.lc([a, b], ["X", "Y"])}$ and $V=${f.lc([c, d], ["X", "Y"])}$. Then $f_{U,V}(u,v)=k\,f(x(u,v),y(u,v))$. Find $k$.`, a: fr(1, Math.abs(D)), v: (() => { const s = (x, y) => [(d * x - b * y) / D, (-c * x + a * y) / D], p = s(1, 0), q = s(0, 1); return Math.abs(p[0] * q[1] - p[1] * q[0]); })(), hint: R`$k$ is the absolute Jacobian of $(x,y)$ with respect to $(u,v)$, the inverse map.`, why: [R`$\frac{\partial(u,v)}{\partial(x,y)}=\det\begin{pmatrix}${a}&${b}\\${c}&${d}\end{pmatrix}=${D}$.`, R`The density needs the inverse Jacobian: $\left|\frac{\partial(x,y)}{\partial(u,v)}\right|=\frac1{${Math.abs(D)}}$. The map stretches areas by $${Math.abs(D)}$, so the density shrinks by the same factor.`] };
        },
        {
          lv: 3, q: R`$X$ and $Y$ have finite, nonzero variances. Prove that their correlation satisfies $|\rho|\le1$.`,
          proof: { model: [R`Let $U=\frac{X-\mu_X}{\sigma_X}$ and $V=\frac{Y-\mu_Y}{\sigma_Y}$. Then $\Var(U)=\Var(V)=1$ and $\Cov(U,V)=\frac{\Cov(X,Y)}{\sigma_X\sigma_Y}=\rho$.`, R`Variances are nonnegative, so $0\le\Var(U+V)=1+1+2\rho$, which gives $\rho\ge-1$.`, R`In the same way $0\le\Var(U-V)=1+1-2\rho$, which gives $\rho\le1$.`], rubric: [R`Standardizes, or considers $\Var(X-tY)\ge0$ as a quadratic in $t$`, R`Uses that a variance is nonnegative`, R`Gets both bounds, $\rho\ge-1$ and $\rho\le1$`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    mgf: {
      guide: {
        ideas: [
          R`**Moment generating function**: $M_X(t)=\E[e^{tX}]$. It is useful when finite on an interval around $0$. Always $M_X(0)=1$.`,
          R`**Moments**: $\E[X^n]=M^{(n)}(0)$, so $\E[X^n]$ is $n!$ times the coefficient of $t^n$. $(\ln M)'(0)=\E[X]$ and $(\ln M)''(0)=\Var(X)$.`,
          R`**Uniqueness**: if two mgfs agree near $0$, the distributions are equal. **Sums**: $M_{X+Y}=M_XM_Y$ for independent $X,Y$. $M_{aX+b}(t)=e^{bt}M_X(at)$.`,
          R`**Table**: Bin $(1-p+pe^t)^n$; Geo $\frac{pe^t}{1-qe^t}$; Poisson $e^{\lambda(e^t-1)}$; Exp $\frac\lambda{\lambda-t}$; Gamma $\left(\frac\lambda{\lambda-t}\right)^\alpha$; Normal $e^{\mu t+\sigma^2t^2/2}$.`,
          R`**Chernoff bound**: $\P(X\ge a)\le e^{-ta}M_X(t)$ for every $t>0$. Choose the best $t$.`,
        ],
        approach: [
          R`Given an mgf, first try to recognize it. A finite sum $\sum p_ke^{kt}$ shows the pmf directly.`,
          R`For mean and variance, differentiate $\ln M$. It is often much simpler than $M$.`,
          R`For the distribution of a sum: multiply mgfs, simplify, recognize, and quote uniqueness.`,
        ],
        ex: {
          q: R`$X$ and $Y$ are independent, with $X\sim N(1,4)$ and $Y\sim N(2,5)$. What is the distribution of $X+Y$?`,
          s: [R`$M_X(t)=e^{t+2t^2}$ and $M_Y(t)=e^{2t+\frac52t^2}$.`, R`By independence $M_{X+Y}(t)=e^{3t+\frac92t^2}$.`, R`This is the mgf of $N(3,9)$, and the mgf determines the distribution.`],
          a: R`$N(3,9)$`,
        },
        traps: [
          R`$M_{2X}(t)=M_X(2t)$, but for independent copies $M_{X_1+X_2}(t)=M_X(t)^2$. These are different.`,
          R`In $e^{\mu t+\sigma^2t^2/2}$ the coefficient of $t^2$ is **half** the variance.`,
          R`Not every distribution has an mgf near $0$ (log-normal, Cauchy, $t$). Characteristic functions $\E[e^{itX}]$ always exist.`,
        ],
      },
      qs: [
        (r) => {
          let w; do { w = range(0, 2).map(() => r.int(1, 8)); } while (sum(w) !== 10);
          const xs = r.sample([-2, -1, 1, 2, 3, 4, 5], 3).sort((a, b) => a - b), m = sum(xs.map((x, i) => x * w[i]));
          return { q: R`$X$ has mgf $M(t)=${xs.map((x, i) => `${w[i] / 10}e^{${x === 1 ? "" : x === -1 ? "-" : x}t}`).join("+")}$. Find $\P(X=${xs[2]})$ and $\E[X]$.`, a: [fr(w[2], 10), fr(m, 10)], labels: [R`\P(X=${xs[2]})`, R`\E[X]`], v: [1 - (w[0] + w[1]) / 10, num.d((t) => sum(xs.map((x, i) => (w[i] / 10) * Math.exp(x * t))), 0)], hint: R`$M(t)=\sum_x\P(X=x)e^{tx}$. Read off the values and probabilities.`, why: [R`The exponents are the values $${xs.join(", ")}$ and the coefficients are their probabilities, so $\P(X=${xs[2]})=${w[2] / 10}$.`, R`$\E[X]=M'(0)=${xs.map((x, i) => `${f.par(x)}(${w[i] / 10})`).join("+")}=${m / 10}$.`] };
        },
        (r) => {
          const a = r.int(2, 6), T = r.pick([
            [R`uniform on $(0,${a})$`, `(e^(${a}t)-1)/(${a}t)`, (t) => num.int((x) => Math.exp(t * x) / a, 0, a), R`$M(t)=\int_0^{${a}}\frac1{${a}}e^{tx}dx=\frac{e^{${a}t}-1}{${a}t}$.`, R`The density is $\frac1{${a}}$.`, R`$t\neq0$`],
            [R`uniform on $(-${a},${a})$`, `(e^(${a}t)-e^(-${a}t))/(${2 * a}t)`, (t) => num.int((x) => Math.exp(t * x) / 2 / a, -a, a), R`$M(t)=\int_{-${a}}^{${a}}\frac1{${2 * a}}e^{tx}dx=\frac{e^{${a}t}-e^{-${a}t}}{${2 * a}t}$.`, R`The density is $\frac1{${2 * a}}$.`, R`$t\neq0$`],
            [R`exponential with rate $${a}$`, `${a}/(${a}-t)`, (t) => num.int((x) => a * Math.exp((t - a) * x), 0, 160, 20000), R`$M(t)=\int_0^\infty ${a}e^{-(${a}-t)x}dx=\frac{${a}}{${a}-t}$.`, R`The density is $${a}e^{-${a}x}$ on $x>0$, and the integral converges for $t<${a}$.`, R`$t<${a}$`],
            [R`the number of successes in $${a}$ independent trials with success probability $\frac1${a}$`, `(${fr(a - 1, a)}+e^t/${a})^${a}`, (t) => num.sum((k) => pmfBin(a, 1 / a, k) * Math.exp(k * t), 0, a), R`One trial has mgf $${F(a - 1, a)}+\frac1{${a}}e^t$. The sum of $${a}$ independent ones has the $${a}$th power.`, R`Write $X$ as a sum of independent $0/1$ variables.`, R`all $t$`],
          ]);
          return { q: R`$X$ is ${T[0]}. Find its mgf $M(t)$ for ${T[5]}.`, a: T[1], in: "t", v: T[2], form: "any", at: [0.6, 1.1, 1.7], hint: R`Use the definition $M(t)=\E[e^{tX}]$.`, why: [T[4], T[3]] };
        },
        (r) => {
          const a = r.int(2, 5), b = r.int(2, 6), ty = r.int(0, 3), p = r.int(2, 8);
          const T = [
            [R`(1-${a}t)^{-${b}}`, (t) => (1 - a * t) ** -b, a * b, a * a * b, R`-${b}\ln(1-${a}t)`, R`\frac{${a * b}}{1-${a}t}`, R`\frac{${a * a * b}}{(1-${a}t)^2}`],
            [R`e^{${a}(e^{${b}t}-1)}`, (t) => Math.exp(a * (Math.exp(b * t) - 1)), a * b, a * b * b, R`${a}(e^{${b}t}-1)`, R`${a * b}e^{${b}t}`, R`${a * b * b}e^{${b}t}`],
            [R`e^{${a}t+${b}t^2}`, (t) => Math.exp(a * t + b * t * t), a, 2 * b, R`${a}t+${b}t^2`, R`${a}+${2 * b}t`, `${2 * b}`],
            [R`\left(${(10 - p) / 10}+${p / 10}e^t\right)^{${b * 10}}`, (t) => (1 - p / 10 + (p / 10) * Math.exp(t)) ** (b * 10), b * p, (b * p * (10 - p)) / 10, "", "", ""],
          ][ty];
          return { lv: 2, q: R`$X$ has mgf $M(t)=${T[0]}$ near $t=0$. Find $\E[X]$ and $\Var(X)$.`, a: [T[2], d4(T[3])], labels: [R`\E[X]`, R`\Var(X)`], v: [num.d(T[1], 0), (() => { const L = (t) => Math.log(T[1](t)), h = 1e-3; return (-L(2 * h) + 16 * L(h) - 30 * L(0) + 16 * L(-h) - L(-2 * h)) / 12 / h / h; })()], tol: 1e-4, hint: ty === 3 ? R`Recognize the binomial mgf.` : R`Differentiate $\ln M(t)$ twice and set $t=0$.`, why: ty === 3 ? [R`This is the mgf of Binomial$(${b * 10},${p / 10})$.`, R`$\E[X]=np=${b * p}$ and $\Var(X)=np(1-p)=${b * p}\cdot${(10 - p) / 10}=${d4(T[3])}$.`] : [R`$\ln M(t)=${T[4]}$.`, R`First derivative: $${T[5]}$, at $t=0$: $\E[X]=${T[2]}$.`, R`Second derivative: $${T[6]}$, at $t=0$: $\Var(X)=${T[3]}$.`] };
        },
        (r) => {
          const a = r.int(2, 5), b = r.int(2, 4), s = r.int(2, 4), D = [
            [R`e^{${a}t+${s * s}t^2/2}`, R`$N(${a},${s * s})$`, R`The exponent is $\mu t+\frac{\sigma^2}2t^2$ with $\mu=${a}$ and $\sigma^2=${s * s}$.`, [R`$N(${a},${s})$`, R`$N(${a === s * s ? 2 * a : s * s},${a})$`, R`Poisson$(${a})$`]],
            [R`e^{${a}(e^t-1)}`, R`Poisson$(${a})$`, R`This is $e^{\lambda(e^t-1)}$ with $\lambda=${a}$.`, [R`Exponential with mean $${a}$`, R`$N(${a},1)$`, R`Geometric$(\frac1${a})$`]],
            [R`\left(\tfrac{${b}}{${b}-t}\right)^{${a}}`, R`Sum of $${a}$ independent exponentials with rate $${b}$`, R`$\frac{${b}}{${b}-t}$ is the mgf of an exponential with rate $${b}$, and the power $${a}$ means $${a}$ independent copies added.`, [R`Sum of $${a}$ independent exponentials with mean $${b}$`, R`$${a}$ times an exponential with rate $${b}$`, R`Binomial$(${a},\frac1${b})$`]],
            [R`\left(\tfrac${b - 1}${b}+\tfrac1${b}e^t\right)^{${a + 3}}`, R`Binomial$(${a + 3},\frac1${b})$`, R`This is $(1-p+pe^t)^n$ with $p=\frac1${b}$ and $n=${a + 3}$.`, [b === 2 ? R`Binomial$(${a + 3},\frac13)$` : R`Binomial$(${a + 3},\frac${b - 1}${b})$`, R`Geometric$(\frac1${b})$`, R`Poisson$(${a + 3})$`]],
            [R`\tfrac1{${a}}(e^t+e^{2t}+\dots+e^{${a}t})`.replace(a === 2 ? R`e^t+e^{2t}+\dots+e^{2t}` : a === 3 ? R`+\dots` : "~", a === 2 ? "e^t+e^{2t}" : ""), R`Uniform on $\{1,\dots,${a}\}$`, R`Each exponent $k=1,\dots,${a}$ has coefficient $\frac1{${a}}$, the probability of the value $k$.`, [R`Uniform on the interval $(0,${a})$`, R`Geometric$(\frac1${a})$`, R`Binomial$(${a},\frac1${a})$`]],
          ], t = r.pick(D);
          return { q: R`Which distribution has the mgf $M(t)=${t[0]}$?`, mc: [t[1], ...t[3]], hint: R`Match the form with the standard mgfs.`, why: [t[2], R`By uniqueness the distribution is: ${t[1]}.`] };
        },
        (r) => {
          const m1 = r.int(1, 8), m2 = r.int(1, 8), [v1, v2, a, b] = r.pick([[4, 5, 1, 1], [9, 16, 1, 1], [9, 16, 1, -1], [4, 5, 1, -1], [4, 9, 2, 1], [1, 5, 2, -1], [3, 1, 1, -1]]), V = a * a * v1 + b * b * v2, ok = Number.isInteger(Math.sqrt(V)), s = Math.sqrt(V), M = a * m1 + b * m2, z = r.pick([0.5, 1, 1.5, 2]), c = M + z * s, p = d4(Phi(z));
          return { lv: 2, q: R`$X\sim N(${m1},${v1})$ and $Y\sim N(${m2},${v2})$ are independent. Find $\P(${f.lc([a, b], ["X", "Y"])}>${d4(c)})$. Use $\Phi(${z})=${p}$.`, a: d4(1 - p), tol: 0.002, v: ok, hint: R`The combination is normal. Find its mean and variance.`, why: [R`By mgfs, $W=${f.lc([a, b], ["X", "Y"])}$ is normal with mean $${M}$.`, R`$\Var(W)=${a * a}\cdot${v1}+${b * b}\cdot${v2}=${V}$. Variances add even for a difference. So $\sigma=${s}$.`, R`$\P(W>${d4(c)})=1-\Phi\left(\frac{${d4(c)}-${f.par(M)}}{${s}}\right)=1-\Phi(${z})=${d4(1 - p)}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Which of these functions can be the mgf of a random variable (finite for all $t$ near $0$)?`, hint: R`Check $M(0)=1$, then $M>0$ and the variance $M''(0)-M'(0)^2\ge0$.`,
          ...some(r, [
            [R`$\frac12+\frac12e^{3t}$`, true, R`$\frac12+\frac12e^{3t}$ is the mgf of $X\in\{0,3\}$ with probability $\frac12$ each.`],
            [R`$e^{t}-\frac12$`, false, R`$e^t-\frac12$ is $\frac12$ at $t=0$, but an mgf must satisfy $M(0)=1$.`],
            [R`$1+t-t^2$`, false, R`$1+t-t^2$ would give $\E[X^2]=M''(0)=-2<0$: impossible.`],
            [R`$e^{5t}$`, true, R`$e^{5t}$ is the mgf of the constant $X=5$.`],
            [R`$\cosh t$`, true, R`$\cosh t=\frac12e^t+\frac12e^{-t}$ is the mgf of a fair $\pm1$ coin.`],
            [R`$\frac32e^t-\frac12e^{2t}$`, false, R`$M(0)=1$, but $\frac32e^t-\frac12e^{2t}$ becomes negative for $t>\ln3$, and its $M''(0)-M'(0)^2=-\frac12-\frac14<0$: no random variable has it.`],
            [R`$e^{t-t^2}$`, false, R`$\ln M=t-t^2$ for $e^{t-t^2}$, so the variance would be $-2$: impossible.`],
            [R`$\frac{1}{1-t}$`, true, R`$\frac1{1-t}$ is the mgf of the exponential distribution with mean $1$ (finite for $t<1$).`],
            [R`$1$ for all $t$`, true, R`The constant $1$ is the mgf of $X=0$.`],
            [R`$1+t$`, false, R`$1+t$ would have $\E[X]=1$ but $\E[X^2]=0$, so the variance would be $-1$: impossible.`],
          ]),
        }),
        (r) => {
          const a = r.int(2, 7), b = r.int(2, 9), n = r.int(2, 4), ty = r.int(0, 3), t = [
            [R`$X$ has density $${a}e^{-${a}x}$ for $x>0$`, `(-inf,${a})`, R`$\E[e^{tX}]=\int_0^\infty ${a}e^{(t-${a})x}dx$ converges exactly when $t-${a}<0$.`],
            [R`$X$ has density $\frac{${a}}2e^{-${a}|x|}$ on $\R$`, `(-${a},${a})`, R`At $+\infty$ the integrand behaves like $e^{(t-${a})x}$, so $t<${a}$. At $-\infty$ it behaves like $e^{(t+${a})x}$, so $t>-${a}$.`],
            [R`$X$ has density $ce^{${a}x}$ for $x<${b}$`, `(-${a},inf)`, R`$\int_{-\infty}^{${b}}ce^{(t+${a})x}dx$ converges exactly when $t+${a}>0$.`],
            [R`$\P(X=k)=c\,k^{${n}}e^{-${a}k}$ for $k=1,2,\dots$`, `(-inf,${a})`, R`$\sum_kck^{${n}}e^{(t-${a})k}$ converges when $t<${a}$. At $t=${a}$ the terms $ck^{${n}}$ don't even go to $0$.`],
          ][ty];
          return { lv: 2, q: R`${t[0]}. For which $t$ is the mgf $\E[e^{tX}]$ finite? (Give an interval.)`, iv: t[1], hint: R`Look at the exponential rate of the integrand (or summand) far out.`, why: [t[2], R`So the mgf is finite for ${ty === 1 ? R`$-${a}<t<${a}$` : ty === 2 ? R`$t>-${a}$` : R`$t<${a}$`}.`] };
        },
        (r) => {
          const ty = r.int(0, 2), n = r.int(3, 5), l = r.int(2, 4), s = r.int(1, 3), k = r.pick([4, 6]), b = r.int(2, 4);
          const T = [
            [R`\frac{${l}}{${l}-t}`, n, fr(f.fact(n), l ** n), () => num.int((x) => x ** n * l * Math.exp(-l * x), 0, 60, 8000), R`$\frac{${l}}{${l}-t}=\frac1{1-t/${l}}=\sum_n\frac{t^n}{${l}^n}$.`, R`\frac1{${l ** n}}`],
            [`e^{${s * s === 1 ? "" : s * s}t^2/2}`, k, (k === 4 ? 3 : 15) * s ** k, () => num.int((x) => (x * s) ** k * bell(x), -14, 14, 4000), R`$e^{${s * s === 1 ? "" : s * s}t^2/2}=\sum_m\frac1{m!}\left(\frac{${s * s === 1 ? "" : s * s}t^2}{2}\right)^m$, and $t^{${k}}$ comes from $m=${k / 2}$.`, F(s ** k, 2 ** (k / 2) * f.fact(k / 2))],
            [R`\frac{e^{${b}t}-1}{${b}t}`, n, fr(b ** n, n + 1), () => num.int((x) => x ** n / b, 0, b), R`$\frac{e^{${b}t}-1}{${b}t}=\sum_{n\ge0}\frac{${b}^{n}t^{n}}{(n+1)!}$.`, R`\frac{${b ** n}}{${f.fact(n + 1)}}`],
          ][ty];
          return { lv: 3, q: R`$X$ has mgf $M(t)=${T[0]}$. Find $\E[X^{${T[1]}}]$.`, a: T[2], v: T[3](), hint: R`Expand $M(t)$ as a power series. The coefficient of $t^n$ is $\frac{\E[X^n]}{n!}$.`, why: [T[4], R`The coefficient of $t^{${T[1]}}$ is $${T[5]}$.`, R`Multiply by $${T[1]}!=${f.fact(T[1])}$: $\E[X^{${T[1]}}]=${F(...String(T[2]).split("/").concat("1").slice(0, 2).map(Number))}$.`] };
        },
        (r) => {
          const ty = r.bool(), s = r.int(1, 4), a = r.int(3, 10), l = r.int(1, 4), k = l * r.int(2, 4);
          if (ty) return { lv: 3, q: R`$X\sim N(0,${s * s})$. Minimize $e^{-${a}t}M_X(t)$ over $t>0$. Give the best $t$ and the resulting Chernoff bound for $\P(X\ge${a})$.`, a: [fr(a, s * s), `e^(-(${fr(a * a, 2 * s * s)}))`], labels: ["t", R`\text{bound}`], form: "any", v: (() => { let b = 9, T = 0; const g = (t) => -a * t + (s * s * t * t) / 2; let lo = 0, hi = 40; for (let i = 0; i < 200; i++) { const u = lo + (hi - lo) / 3, w = hi - (hi - lo) / 3; g(u) < g(w) ? (hi = w) : (lo = u); } T = (lo + hi) / 2; b = Math.exp(g(T)); return [T, b]; })(), tol: 1e-6, hint: R`Minimize the exponent $-${a}t+\frac{${s * s}}2t^2$.`, why: [R`$e^{-${a}t}M_X(t)=e^{-${a}t+${F(s * s, 2)}t^2}$.`, R`The exponent has derivative $-${a}+${f.co(s * s)}t=0$ at $t=${F(a, s * s)}$.`, R`Bound: $\P(X\ge${a})\le e^{-${F(a * a, 2 * s * s)}}$.`] };
          return { lv: 3, q: R`$X$ is Poisson with mean $${l}$. Minimize $e^{-${k}t}M_X(t)$ over $t>0$. Give the best $t$ and the resulting Chernoff bound for $\P(X\ge${k})$.`, a: [`ln(${k / l})`, `e^(${k - l})/${k / l}^${k}`], labels: ["t", R`\text{bound}`], form: "any", tol: 1e-6, v: (() => { const g = (t) => -k * t + l * (Math.exp(t) - 1); let lo = 0, hi = 5; for (let i = 0; i < 200; i++) { const u = lo + (hi - lo) / 3, w = hi - (hi - lo) / 3; g(u) < g(w) ? (hi = w) : (lo = u); } const T = (lo + hi) / 2; return [T, Math.exp(g(T))]; })(), hint: R`Minimize the exponent $-${k}t+${f.co(l)}(e^t-1)$.`, why: [R`$e^{-${k}t}M_X(t)=e^{-${k}t+${f.co(l)}(e^t-1)}$.`, R`Derivative of the exponent: $-${k}+${f.co(l)}e^t=0$, so $t=\ln${k / l}$.`, R`Bound: $\P(X\ge${k})\le${k / l}^{-${k}}e^{${k}-${l}}=\frac{e^{${k - l}}}{${k / l}^{${k}}}\approx${(Math.exp(k - l) / (k / l) ** k).toPrecision(3)}$.`] };
        },
        (r) => {
          const l = r.int(2, 6), a = r.int(2, 5), T = r.pick([
            [R`exponential with rate $${a}$`, R`\frac{${a}}{${a}-t}`, `${a}/(${a}-t)`, (t) => a / (a - t), [1, a], [2, a * a], R`\frac1{${a}}`, F(2, a * a)],
            [R`equal to $1$ or $${a}$ with probability $\frac12$ each`, R`\frac12(e^t+e^{${a}t})`, `(e^t+e^(${a}t))/2`, (t) => (Math.exp(t) + Math.exp(a * t)) / 2, [1 + a, 2], [1 + a * a, 2], F(1 + a, 2), F(1 + a * a, 2)],
          ]);
          return { lv: 3, q: R`A shop has a Poisson number $N$ of customers with mean $${l}$. Their purchases $X_i$ are independent of each other and of $N$, each ${T[0]}. Find the mgf of $S=X_1+\dots+X_N$, and $\Var(S)$.`, a: [`e^(${l}*(${T[2]}-1))`, fr(l * T[5][0], T[5][1])], labels: ["M_S(t)", R`\Var(S)`], form: "any", v: Math.abs(num.sum((n) => pmfPoi(l, n) * T[3](0.1) ** n, 0, 60) - MQ.val(`e^(${l}*(${T[2]}-1))`, { t: 0.1 })) < 1e-8 && Math.abs((() => { const L = (t) => l * (T[3](t) - 1), h = 1e-3; return (L(h) + L(-h)) / h / h; })() - (l * T[5][0]) / T[5][1]) < 1e-2, hint: R`Condition on $N$: $\E[e^{tS}\mid N=n]=M_X(t)^n$.`, why: [R`$M_S(t)=\sum_n\P(N=n)M_X(t)^n=e^{${l}(M_X(t)-1)}$ with $M_X(t)=${T[1]}$.`, R`$\ln M_S(t)=${l}(M_X(t)-1)$, so the second derivative at $0$ is $${l}\,M_X''(0)=${l}\,\E[X^2]$.`, R`$\E[X^2]=${T[7]}$, so $\Var(S)=${F(l * T[5][0], T[5][1])}$.`] };
        },
        {
          lv: 2, q: R`$X$ and $Y$ are independent Gamma variables with shapes $\alpha,\beta$ and the same rate $\lambda$. Order the proof that $X+Y$ is Gamma with shape $\alpha+\beta$ and rate $\lambda$.`,
          order: [R`For $t<\lambda$ both mgfs are finite: $M_X(t)=\left(\frac\lambda{\lambda-t}\right)^\alpha$ and $M_Y(t)=\left(\frac\lambda{\lambda-t}\right)^\beta$.`, R`For such $t$, independence gives $M_{X+Y}(t)=\E[e^{tX}e^{tY}]=M_X(t)M_Y(t)$.`, R`The bases agree because the rates are equal, so the product is $\left(\frac\lambda{\lambda-t}\right)^{\alpha+\beta}$.`, R`This is the mgf of a Gamma variable with shape $\alpha+\beta$ and rate $\lambda$, and the two agree on an interval around $0$.`, R`By the uniqueness theorem for mgfs, $X+Y$ has that distribution.`],
          hint: R`Compute, multiply, simplify, recognize, quote uniqueness.`, why: [R`The product rule needs independence, and combining the powers needs equal rates. With different rates the sum is not Gamma.`, R`The last step needs agreement on an interval around $0$, not just equal means and variances.`],
        },
        {
          lv: 3, q: R`$X_n$ is Binomial$(n,\frac\lambda n)$ with fixed $\lambda>0$. Use mgfs to prove that $X_n$ converges in distribution to a Poisson variable with mean $\lambda$. (You may quote the continuity theorem for mgfs.)`,
          proof: { model: [R`For $n>\lambda$ and any real $t$, $M_n(t)=\left(1-\frac\lambda n+\frac\lambda ne^t\right)^n=\left(1+\frac{\lambda(e^t-1)}n\right)^n$.`, R`For any real $c$, $\left(1+\frac cn\right)^n\to e^c$. With $c=\lambda(e^t-1)$ this gives $M_n(t)\to e^{\lambda(e^t-1)}$ for every $t$.`, R`The limit is the mgf of Poisson$(\lambda)$: $\sum_{k\ge0}e^{-\lambda}\frac{\lambda^k}{k!}e^{tk}=e^{-\lambda}e^{\lambda e^t}$.`, R`By the continuity theorem, pointwise convergence of mgfs near $0$ to the mgf of a random variable implies convergence in distribution.`], rubric: [R`Writes the binomial mgf with $p=\frac\lambda n$`, R`Takes the limit with $(1+\frac cn)^n\to e^c$, for fixed $t$`, R`Identifies the limit as the Poisson mgf and quotes the continuity theorem`] },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    limitth: {
      guide: {
        ideas: [
          R`**Markov**: $\P(X\ge a)\le\frac{\E[X]}a$ for $X\ge0$, $a>0$. **Chebyshev**: $\P(|X-\mu|\ge k)\le\frac{\sigma^2}{k^2}$.`,
          R`**Law of large numbers**: for i.i.d. $X_i$ with finite mean $\mu$, the average $\frac{S_n}n\to\mu$ in probability (weak law), and even with probability $1$ (strong law).`,
          R`**Central limit theorem**: if also $0<\sigma^2<\infty$, then $\frac{S_n-n\mu}{\sigma\sqrt n}\to N(0,1)$ in distribution. So $S_n\approx N(n\mu,n\sigma^2)$ for large $n$.`,
          R`**Modes**: almost surely $\Rightarrow$ in probability $\Rightarrow$ in distribution. Convergence in distribution to a *constant* implies convergence in probability.`,
          R`**Slutsky**: if $X_n\to X$ in distribution and $Y_n\to c$ in probability, then $X_nY_n\to cX$ and $X_n+Y_n\to X+c$ in distribution.`,
        ],
        approach: [
          R`Write the question in terms of the sum or the average, find its mean and **standard deviation** ($\sigma\sqrt n$ for sums, $\frac\sigma{\sqrt n}$ for averages), then standardize.`,
          R`For integer-valued sums use the continuity correction: $\P(S\le k)\approx\Phi\left(\frac{k+0.5-\mu}{\sigma}\right)$.`,
          R`Product or geometric mean? Take logs and apply the LLN.`,
          R`Limits of maxima and minima: compute the cdf exactly and use $(1-\frac xn)^n\to e^{-x}$.`,
        ],
        ex: {
          q: R`A fair coin is flipped $400$ times. Approximate the probability of more than $215$ heads. ($\Phi(1.55)=0.9394$)`,
          s: [R`Mean $400\cdot\frac12=200$, standard deviation $\sqrt{400\cdot\frac14}=10$.`, R`More than $215$ means at least $216$. With the continuity correction, cut at $215.5$.`, R`$z=\frac{215.5-200}{10}=1.55$, so $\P\approx1-0.9394=0.0606$.`],
          a: R`$\approx0.061$`, fig: fig.normal({ shade: [1.55, 4], mu: 200, sd: 10 }),
        },
        traps: [
          R`$S_n-n\mu$ does not go to $0$. It grows like $\sqrt n$. Only after dividing by $n$ does it vanish.`,
          R`The LLN doesn't make tails “due” after a run of heads. Old results are swamped by new ones, not compensated.`,
          R`Without a finite mean the averages may not settle: averages of Cauchy variables are again Cauchy.`,
        ],
      },
      qs: [
        (r) => {
          const m = r.int(10, 60), s = r.int(2, 6), k = s * r.pick([2, 3, 4, 5]), a = m * r.int(2, 5);
          return { q: R`A nonnegative random variable $X$ has mean $${m}$ and standard deviation $${s}$. Find (i) Markov's bound for $\P(X\ge${a})$ and (ii) Chebyshev's bound for $\P(|X-${m}|\ge${k})$.`, a: [fr(m, a), fr(s * s, k * k)], labels: [R`\text{(i)}`, R`\text{(ii)}`], v: [1 / (a / m), 1 / (k / s) ** 2], hint: R`Markov uses only the mean. Chebyshev uses the variance $${s * s}$.`, why: [R`Markov: $\frac{\E[X]}{${a}}=\frac{${m}}{${a}}=${F(m, a)}$.`, R`Chebyshev: $\frac{\sigma^2}{k^2}=\frac{${s * s}}{${k * k}}=${F(s * s, k * k)}$. That is $\frac1{j^2}$ for a deviation of $j=${k / s}$ standard deviations.`] };
        },
        (r) => {
          const s = r.int(2, 6), e = r.pick([0.5, 1, 2]), d = r.pick([10, 20, 25, 50, 100]), A = Math.ceil((s * s * d) / (e * e) - 1e-9);
          return { q: R`$X_1,X_2,\dots$ are i.i.d. with mean $\mu$ and variance $${s * s}$. According to Chebyshev's inequality, what is the smallest $n$ that guarantees $\P\left(\left|\frac{S_n}n-\mu\right|\ge${e}\right)\le${1 / d}$?`, a: A, v: (() => { let n = 1; while ((s * s) / n / e / e > 1 / d + 1e-12) n++; return n; })(), hint: R`$\Var\left(\frac{S_n}n\right)=\frac{\sigma^2}n$.`, why: [R`$\P\left(\left|\frac{S_n}n-\mu\right|\ge${e}\right)\le\frac{${s * s}/n}{${e * e}}=\frac{${d4((s * s) / e / e)}}{n}$.`, R`This is at most $${1 / d}$ when $n\ge${d4((s * s) / e / e)}\cdot${d}=${A}$. (The true number needed is usually much smaller.)`] };
        },
        (r) => {
          const c = r.pick([["weights of parcels", "kg", 5, 2], ["service times of customers", "minutes", 3, 2], ["daily sales of a kiosk", "units", 40, 10], ["claim sizes", "thousand dollars", 8, 6]]), n = r.pick([25, 36, 64, 100]), z = r.pick([0.5, 1, 1.5, 2, 2.5]), up = r.bool(), q = Math.sqrt(n), T = n * c[2] + (up ? 1 : -1) * z * c[3] * q, p = d4(Phi(z));
          return { q: R`The ${c[0]} are independent with mean $${c[2]}$ and standard deviation $${c[3]}$ ${c[1]}. Approximate the probability that the total of $${n}$ of them is ${up ? "more" : "less"} than $${T}$. Use $\Phi(${z})=${p}$.`, a: d4(1 - p), tol: 0.002, v: Math.abs(num.int(bell, z, 10) - (1 - p)) < 1e-4, hint: R`The sum has standard deviation $\sigma\sqrt n$, not $\sigma n$.`, why: [R`The sum has mean $${n}\cdot${c[2]}=${n * c[2]}$ and standard deviation $${c[3]}\sqrt{${n}}=${c[3] * q}$.`, R`$z=\frac{${T}-${n * c[2]}}{${c[3] * q}}=${up ? z : -z}$.`, R`$\P\approx${up ? R`1-\Phi(${z})` : R`\Phi(-${z})=1-\Phi(${z})`}=${d4(1 - p)}$.`], whyfig: fig.normal({ shade: up ? [z, 4] : [-4, -z], mu: n * c[2], sd: c[3] * q }) };
        },
        (r) => {
          const [n, a, b, s] = r.pick([[100, 1, 2, 5], [400, 1, 2, 10], [180, 1, 6, 5], [720, 1, 6, 10], [450, 1, 3, 10], [48, 1, 4, 3], [192, 1, 4, 6], [100, 1, 5, 4]]), m = (n * a) / b, j = r.int(1, 2 * s - 1), z = (j + 0.5) / s, le = r.bool(), p = d4(Phi(+z.toFixed(2)));
          const k = le ? m + j : m - j;
          return { lv: 2, q: R`$S$ is the number of successes in $${n}$ independent trials with success probability $${F(a, b)}$. Use the normal approximation **with continuity correction** to estimate $\P(S${le ? R`\le` : R`\ge`}${k})$. Use $\Phi(${z.toFixed(2)})=${p}$.`, a: p, tol: 0.002, v: Math.abs(num.int(bell, -10, (le ? k + 0.5 - m : m - k + 0.5) / s) - p) < 2e-3, hint: R`Cut halfway between integers: at $${le ? k + 0.5 : k - 0.5}$.`, why: [R`Mean $${m}$, standard deviation $\sqrt{${n}\cdot${F(a, b)}\cdot${F(b - a, b)}}=${s}$.`, R`$S${le ? R`\le` : R`\ge`}${k}$ becomes a cut at $${le ? k + 0.5 : k - 0.5}$: $z=\frac{${le ? k + 0.5 : k - 0.5}-${m}}{${s}}\approx${le ? "" : "-"}${z.toFixed(2)}$.`, le ? R`$\Phi(${z.toFixed(2)})=${p}$.` : R`$1-\Phi(-${z.toFixed(2)})=\Phi(${z.toFixed(2)})=${p}$.`] };
        },
        (r) => {
          const [z, c] = r.pick([[1.645, 90], [1.96, 95], [2.576, 99]]), s = r.int(3, 12), e = r.pick([0.5, 1, 2]), x = ((z * s) / e) ** 2, A = Math.ceil(x);
          return { lv: 2, q: R`Measurements are i.i.d. with standard deviation $${s}$. By the CLT, how many are needed so that their average is within $${e}$ of the true mean with probability at least $${c}\%$? Use $\Phi(${z})=${c / 100 + (1 - c / 100) / 2}$.`, a: A, v: (() => { let n = 1; while ((e * Math.sqrt(n)) / s < z - 1e-12) n++; return n; })(), hint: R`You need $\frac{${e}\sqrt n}{${s}}\ge${z}$.`, why: [R`$\P\left(\left|\frac{S_n}n-\mu\right|\le${e}\right)\approx2\Phi\left(\frac{${e}\sqrt n}{${s}}\right)-1\ge${c / 100}$ requires $\frac{${e}\sqrt n}{${s}}\ge${z}$.`, R`So $n\ge\left(\frac{${z}\cdot${s}}{${e}}\right)^2\approx${x.toFixed(2)}$. Round up: $${A}$.`] };
        },
        (r) => {
          const b = r.int(2, 5), l = r.int(2, 6), k = r.int(2, 4), T = r.pick([
            [R`$X_i$ are i.i.d. uniform on $(0,${b})$`, R`\left(X_1X_2\cdots X_n\right)^{1/n}`, `${b}/e`, () => Math.exp(num.int((x) => Math.log(x) / b, 0, 0.001, 4000) + num.int((x) => Math.log(x) / b, 0.001, b, 20000)), R`Take logs: $\frac1n\sum\ln X_i\to\E[\ln X]=\frac1{${b}}\int_0^{${b}}\ln x\,dx=\ln${b}-1$.`, R`Exponentiate: $e^{\ln${b}-1}=\frac{${b}}e$.`],
            [R`$X_i$ are i.i.d. uniform on $(0,${b})$`, R`\frac1n\sum_{i=1}^nX_i^{${k}}`, fr(b ** k, k + 1), () => num.int((x) => x ** k / b, 0, b), R`By the LLN for the variables $X_i^{${k}}$ the limit is $\E[X^{${k}}]$.`, R`$\E[X^{${k}}]=\frac1{${b}}\int_0^{${b}}x^{${k}}dx=\frac{${b}^{${k}}}{${k + 1}}=${F(b ** k, k + 1)}$.`],
            [R`$X_i$ are i.i.d. exponential with mean $${l}$`, R`\frac{X_1^2+\dots+X_n^2}{X_1+\dots+X_n}`, 2 * l, () => num.int((x) => (x * x * Math.exp(-x / l)) / l, 0, 50 * l, 8000) / num.int((x) => (x * Math.exp(-x / l)) / l, 0, 50 * l, 8000), R`Divide top and bottom by $n$. The top tends to $\E[X^2]=2\cdot${l}^2=${2 * l * l}$ and the bottom to $\E[X]=${l}$.`, R`The ratio tends to $\frac{${2 * l * l}}{${l}}=${2 * l}$.`],
            [R`$X_i$ are i.i.d. exponential with mean $${l}$`, R`\frac1n\,\#\{i\le n:X_i>${k}\}`, `e^(-${k}/${l})`, () => 1 - num.int((x) => Math.exp(-x / l) / l, 0, k), R`The proportion is the average of the indicators of $\{X_i>${k}\}$, so it tends to $\P(X>${k})$.`, R`$\P(X>${k})=e^{-${k}/${l}}$.`],
            [R`$X_i$ are i.i.d. with mean $${l}$ and variance $${b}$`, R`\frac1n\sum_{i=1}^nX_i^2`, b + l * l, () => ((l - Math.sqrt(b)) ** 2 + (l + Math.sqrt(b)) ** 2) / 2, R`By the LLN the limit is $\E[X^2]$.`, R`$\E[X^2]=\Var(X)+\E[X]^2=${b}+${l * l}=${b + l * l}$.`],
          ]);
          return { lv: 2, q: R`${T[0]}. To which number does $${T[1]}$ converge as $n\to\infty$ (with probability $1$)?`, a: T[2], form: "any", v: T[3](), hint: R`Rewrite it with averages and use the law of large numbers.`, why: [T[4], T[5]] };
        },
        (r) => {
          const b = r.int(2, 6), T = r.pick([
            [R`$U_i$ are i.i.d. uniform on $(0,${b})$ and $W_n=n\min(U_1,\dots,U_n)$`, `1-e^(-x/${b})`, (x, n) => 1 - (1 - x / n / b) ** n, R`$\P(W_n>x)=\P\left(\text{all }U_i>\frac xn\right)=\left(1-\frac{x}{${b}n}\right)^n$.`, R`This tends to $e^{-x/${b}}$, so the limit is exponential with mean $${b}$.`, R`1-e^{-x/${b}}`],
            [R`$U_i$ are i.i.d. uniform on $(0,${b})$ and $W_n=n\left(${b}-\max(U_1,\dots,U_n)\right)$`, `1-e^(-x/${b})`, (x, n) => 1 - ((b - x / n) / b) ** n, R`$\P(W_n>x)=\P\left(\text{all }U_i<${b}-\frac xn\right)=\left(1-\frac{x}{${b}n}\right)^n$.`, R`This tends to $e^{-x/${b}}$.`, R`1-e^{-x/${b}}`],
            [R`$W_n=\frac{T_n}n$, where $T_n$ is geometric with success probability $\frac{${b}}n$`, `1-e^(-${b}x)`, (x, n) => 1 - (1 - b / n) ** Math.floor(n * x), R`$\P(W_n>x)=\P(T_n>nx)=\left(1-\frac{${b}}n\right)^{\lfloor nx\rfloor}$.`, R`This tends to $e^{-${b}x}$. Rare successes turn the geometric into an exponential waiting time.`, R`1-e^{-${b}x}`],
            [R`$X_i$ are i.i.d. exponential with rate $1$ and $W_n=e^{\max(X_1,\dots,X_n)}/n$`, `e^(-1/x)`, (x, n) => (1 - 1 / (n * x)) ** n, R`$\P(W_n\le x)=\P(\max\le\ln(nx))=\left(1-\frac1{nx}\right)^n$.`, R`This tends to $e^{-1/x}$.`, R`e^{-1/x}`],
            [R`$U_i$ are i.i.d. uniform on $(0,1)$ and $W_n=\left(n\min(U_1,\dots,U_n)\right)^{${b}}$`, `1-e^(-x^(1/${b}))`, (x, n) => 1 - (1 - x ** (1 / b) / n) ** n, R`$\P(W_n>x)=\P\left(\min U_i>\frac{x^{1/${b}}}n\right)=\left(1-\frac{x^{1/${b}}}n\right)^n$.`, R`This tends to $e^{-x^{1/${b}}}$.`, R`1-e^{-x^{1/${b}}}`],
          ]);
          return { lv: 3, q: R`${T[0]}. Find $\lim_{n\to\infty}\P(W_n\le x)$ for $x>0$.`, a: T[1], dom: "pos", form: "any", v: [0.6, 1.1, 1.7].every((x) => Math.abs(T[2](x, 1e7) - MQ.val(T[1], { x })) < 1e-4), hint: R`Compute the probability exactly for finite $n$, then use $\left(1-\frac cn\right)^n\to e^{-c}$.`, why: [T[3], T[4], R`So $\P(W_n\le x)\to ${T[5]}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Which statements about convergence are true in general?`, hint: R`Strongest to weakest: almost surely, in probability, in distribution.`,
          ...some(r, [
            [R`Convergence in probability implies convergence in distribution`, true, R`Convergence in probability does imply convergence in distribution. The converse is false in general.`],
            [R`If $X_n\to X$ in distribution, then $X_n-X\to0$ in probability`, false, R`Let $X$ be a fair $\pm1$ coin and $X_n=-X$. All have the same distribution, but $X_n-X=-2X$ never gets small.`],
            [R`If $X_n\to0$ in probability, then $\E[X_n]\to0$`, false, R`Let $X_n=n$ with probability $\frac1n$ and $0$ otherwise. Then $X_n\to0$ in probability, but $\E[X_n]=1$.`],
            [R`If $\E[X_n]\to c$ and $\Var(X_n)\to0$, then $X_n\to c$ in probability`, true, R`$\E[(X_n-c)^2]=\Var(X_n)+(\E[X_n]-c)^2\to0$, and Markov's inequality gives convergence in probability.`],
            [R`If $X_n\to5$ in distribution, then $X_n\to5$ in probability`, true, R`For a constant limit the cdf tends to $0$ left of $5$ and to $1$ right of $5$, which is exactly convergence in probability.`],
            [R`If $X_n\to X$ in probability and $g$ is continuous, then $g(X_n)\to g(X)$ in probability`, true, R`This is the continuous mapping theorem.`],
            [R`If $X_n\to X$ in distribution, then $\P(X_n=x)\to\P(X=x)$ for every $x$`, false, R`$X_n=\frac1n$ converges to $0$ in distribution, but $\P(X_n=0)=0$ while $\P(X=0)=1$.`],
            [R`The CLT holds for every i.i.d. sequence with finite mean`, false, R`The classical CLT needs a finite variance. With infinite variance $\sqrt n$ is the wrong scale.`],
          ]),
        }),
        (r) => {
          const s = r.int(2, 5), m = r.int(2, 5), ty = r.int(0, 3), T = [
            [R`$\frac{\sqrt n\,(\bar X_n-${m})}{\bar X_n}$`, s * s, m * m, R`$\bar X_n\to${m}$ in probability, so by Slutsky the limit is that of $\sqrt n(\bar X_n-${m})$ divided by $${m}$.`],
            [R`$\sqrt n\,(\bar X_n-${m})\,\bar X_n$`, s * s * m * m, 1, R`$\bar X_n\to${m}$ in probability, so by Slutsky the limit is $${m}$ times that of $\sqrt n(\bar X_n-${m})$.`],
            [R`$\frac{S_n-${m}n}{\sqrt{${s}n}}$`, s, 1, R`It equals $\frac1{\sqrt{${s}}}$ times $\frac{S_n-${m}n}{\sqrt n}$, whose limit is $N(0,${s * s})$.`],
            [R`$\frac{S_{4n}-${4 * m}n}{\sqrt n}$`, 4 * s * s, 1, R`$S_{4n}$ has $4n$ terms, so $\frac{S_{4n}-${4 * m}n}{\sqrt{4n}}\to N(0,${s * s})$. The given expression is $2$ times this.`],
          ][ty];
          return { lv: 3, q: R`$X_i$ are i.i.d. with mean $${m}$ and variance $${s * s}$, $S_n=X_1+\dots+X_n$ and $\bar X_n=\frac{S_n}n$. Then ${T[0]} converges in distribution to $N(0,v)$. Find $v$.`, a: fr(T[1], T[2]), v: [(s / m) ** 2, (s * m) ** 2, (s * s) / Math.sqrt(s) ** 2, (2 * s) ** 2][ty], hint: R`The CLT says $\sqrt n(\bar X_n-${m})\to N(0,${s * s})$. Multiplying by $c$ multiplies the variance by $c^2$.`, why: [R`CLT: $\sqrt n(\bar X_n-${m})\to N(0,${s * s})$.`, T[3], R`So $v=${F(T[1], T[2])}$.`] };
        },
        {
          lv: 2, q: R`$X_1,X_2,\dots$ are i.i.d. Cauchy with density $\frac1{\pi(1+x^2)}$. What happens to the average $\frac{X_1+\dots+X_n}n$ as $n\to\infty$?`,
          mc: [R`It has the same Cauchy distribution for every $n$, so it does not settle down`, R`It converges to $0$, because the density is symmetric about $0$`, R`It converges to $0$ in probability, but not with probability $1$`, R`Multiplied by $\sqrt n$, it converges to a normal distribution`],
          hint: R`Does $\E|X|$ exist? The characteristic function of $X$ is $e^{-|t|}$.`, why: [R`$\E|X|=\frac2\pi\int_0^\infty\frac{x}{1+x^2}dx=\infty$, so neither the LLN nor the CLT applies.`, R`The characteristic function of the average is $\left(e^{-|t|/n}\right)^n=e^{-|t|}$, the same as for a single $X_i$.`, R`The average of a million observations is as spread out as one observation.`],
        },
        {
          lv: 2, q: R`$S_n$ is the number of heads in $n$ fair flips. “Claim: $\P(S_n=\frac n2)\to1$ for even $n$.” Which step fails?`,
          mc: [R`By the LLN, $\frac{S_n}n\to\frac12$ in probability.`, R`So for every $\varepsilon>0$, $\P\left(\left|\frac{S_n}n-\frac12\right|<\varepsilon\right)\to1$.`, R`Multiplying by $n$: $\P\left(\left|S_n-\frac n2\right|<\varepsilon\right)\to1$ for every $\varepsilon>0$.`, R`$S_n-\frac n2$ is an integer, so for $\varepsilon<1$ the last event is $\{S_n=\frac n2\}$.`], keep: true, ans: 2, hint: R`What happens to $\varepsilon$ when both sides are multiplied by $n$?`,
          why: [R`Multiplying $\left|\frac{S_n}n-\frac12\right|<\varepsilon$ by $n$ gives $\left|S_n-\frac n2\right|<n\varepsilon$, not $<\varepsilon$.`, R`In fact $S_n-\frac n2$ is typically of size $\frac{\sqrt n}2$, and $\P(S_n=\frac n2)\approx\sqrt{\frac2{\pi n}}\to0$.`],
        },
        {
          lv: 2, q: R`Order the proof of the weak law of large numbers for i.i.d. $X_i$ with mean $\mu$ and finite variance $\sigma^2$.`,
          order: [R`Let $\bar X_n=\frac1n(X_1+\dots+X_n)$ and fix $\varepsilon>0$.`, R`By linearity $\E[\bar X_n]=\mu$, and by independence $\Var(\bar X_n)=\frac1{n^2}\cdot n\sigma^2=\frac{\sigma^2}n$.`, R`With this mean and variance, Chebyshev's inequality gives $\P(|\bar X_n-\mu|\ge\varepsilon)\le\frac{\sigma^2}{n\varepsilon^2}$.`, R`For fixed $\varepsilon$ the right side tends to $0$ as $n\to\infty$.`, R`$\varepsilon>0$ was arbitrary, so $\bar X_n\to\mu$ in probability.`],
          hint: R`Moments first, then the inequality, then the limit.`, why: [R`Chebyshev needs the mean and the variance of $\bar X_n$, so those come before it. The definition of convergence in probability is checked last.`, R`Independence is used only to add the variances. Uncorrelated variables would be enough.`],
        },
        {
          lv: 3, q: R`Prove: if $X_n$ converges to $a$ in probability and $Y_n$ converges to $b$ in probability ($a,b$ constants), then $X_n+Y_n$ converges to $a+b$ in probability.`,
          proof: { model: [R`Fix $\varepsilon>0$. By the triangle inequality $|X_n+Y_n-(a+b)|\le|X_n-a|+|Y_n-b|$.`, R`So if $|X_n+Y_n-(a+b)|\ge\varepsilon$, then $|X_n-a|\ge\frac\varepsilon2$ or $|Y_n-b|\ge\frac\varepsilon2$.`, R`By the union bound, $\P(|X_n+Y_n-(a+b)|\ge\varepsilon)\le\P(|X_n-a|\ge\tfrac\varepsilon2)+\P(|Y_n-b|\ge\tfrac\varepsilon2)$.`, R`Both terms tend to $0$ by assumption, so the left side does too. No independence was needed.`], rubric: [R`Uses the triangle inequality to split $\varepsilon$ into two halves`, R`Turns this into an inclusion of events and applies the union bound`, R`Concludes with the limit for arbitrary $\varepsilon>0$`] },
        },
      ],
    },
  });
})();
