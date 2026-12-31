/* Introduction to Proofs */
(function () {
  const { f, fig } = MQ, R = String.raw, P = fig.P;

  /* pick k statements from a pool of [text, truth, reason], never all true or all false */
  const some = (r, pool, k = 4) => {
    let s;
    do { s = r.sample(pool, k); } while (s.every((x) => x[1]) || s.every((x) => !x[1]));
    return { multi: s.map((x) => [x[0], x[1]]), why: s.map((x) => x[2]) };
  };
  const fac = (n) => f.factor(n).map(([p, e]) => p + (e > 1 ? "^{" + e + "}" : "")).join(R`\cdot`);
  const set = (a) => (a.length ? R`\{${a.join(",")}\}` : R`\varnothing`);
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  /* propositional formulas: "P", ["not",x], ["and"|"or"|"imp"|"iff",x,y] */
  const OP = { and: R`\land`, or: R`\lor`, imp: R`\Rightarrow`, iff: R`\Leftrightarrow` };
  const ft = (n, top = true) => (typeof n === "string" ? n : n[0] === "not" ? R`\lnot ` + ft(n[1], false) : (top ? "" : "(") + ft(n[1], false) + OP[n[0]] + " " + ft(n[2], false) + (top ? "" : ")"));
  const ev = (n, e) => {
    if (typeof n === "string") return e[n];
    const a = ev(n[1], e);
    if (n[0] === "not") return !a;
    const b = ev(n[2], e);
    return n[0] === "and" ? a && b : n[0] === "or" ? a || b : n[0] === "imp" ? !a || b : a === b;
  };
  const tf = (b) => (b ? "true" : "false");
  const RULE = { and: "“and” needs both sides true", or: "“or” needs at least one side true", imp: "an implication fails only for true ⇒ false", iff: "“iff” needs both sides equal" };
  const lit = (r, v) => (r.bool(0.35) ? ["not", v] : v);
  const form3 = (r) => {
    const [a, b, c] = r.shuffle(["P", "Q", "R"]), o1 = r.pick(["and", "or", "imp", "iff"]), o2 = r.pick(["and", "or", "imp"]), inner = [o2, lit(r, b), lit(r, c)];
    return r.bool() ? [o1, lit(r, a), inner] : [o1, inner, lit(r, a)];
  };
  const explain = (n, e) => (n[0] === "not" ? R`$${ft(n)}$ is ${tf(ev(n, e))}.` : R`$${ft(n)}$: the left side is ${tf(ev(n[1], e))} and the right side is ${tf(ev(n[2], e))}. Since ${RULE[n[0]]}, it is **${tf(ev(n, e))}**.`);

  /* arrows between two finite sets; g[i] = index in the codomain */
  const mapfig = (A, B, g) => {
    const y = (n, i) => 100 + (i - (n - 1) / 2) * 34;
    return fig.draw(300, 200, [
      P.ellipse(70, 100, 42, 92, { c: 1 }), P.ellipse(230, 100, 42, 92, { c: 2 }),
      ...A.map((_, i) => P.arrow(80, y(A.length, i), 216, y(B.length, g[i]), { c: 0, w: 1.5 })),
      ...A.map((a, i) => P.dot(74, y(A.length, i), String(a), { c: 1, dx: -16, dy: 0 })),
      ...B.map((b, i) => P.dot(222, y(B.length, i), String(b), { c: 2, dx: 17, dy: 0 })),
    ], "Arrow diagram of a function");
  };

  MQ.add("proofs", {
    /* ------------------------------------------------------------ */
    logic: {
      guide: {
        ideas: [
          R`A **statement** is true or false. Build new ones with $\lnot P$ (not), $P\land Q$ (and), $P\lor Q$ (or, possibly both), $P\Rightarrow Q$ and $P\Leftrightarrow Q$.`,
          R`$P\Rightarrow Q$ is false in exactly one case: $P$ true and $Q$ false. If $P$ is false the implication holds automatically. So $P\Rightarrow Q\equiv\lnot P\lor Q$.`,
          R`De Morgan: $\lnot(P\land Q)\equiv\lnot P\lor\lnot Q$ and $\lnot(P\lor Q)\equiv\lnot P\land\lnot Q$. Negated implication: $\lnot(P\Rightarrow Q)\equiv P\land\lnot Q$.`,
          R`$P\Rightarrow Q$ has the same meaning as its **contrapositive** $\lnot Q\Rightarrow\lnot P$, but not as its **converse** $Q\Rightarrow P$ or its inverse $\lnot P\Rightarrow\lnot Q$.`,
        ],
        approach: [
          R`To find a truth value, work from the innermost brackets outward.`,
          R`To test equivalence, compare full truth tables ($2^n$ rows for $n$ letters), or rewrite with $P\Rightarrow Q\equiv\lnot P\lor Q$ and De Morgan.`,
          R`To show something is not a tautology, hunt for one bad row. For $A\Rightarrow B$, try to make $A$ true and $B$ false.`,
          R`In words: “$P$ only if $Q$” and “$Q$ is necessary for $P$” both say $P\Rightarrow Q$. “$P$ if $Q$” and “$Q$ is sufficient for $P$” say $Q\Rightarrow P$.`,
        ],
        ex: {
          q: R`Show that $(P\land Q)\Rightarrow R$ is equivalent to $P\Rightarrow(Q\Rightarrow R)$.`,
          s: [R`Replace each $\Rightarrow$: the first is $\lnot(P\land Q)\lor R\equiv\lnot P\lor\lnot Q\lor R$ by De Morgan.`, R`The second is $\lnot P\lor(Q\Rightarrow R)\equiv\lnot P\lor\lnot Q\lor R$.`, R`Both are false in just one row: $P,Q$ true and $R$ false.`],
          a: R`Both equal $\lnot P\lor\lnot Q\lor R$.`,
        },
        traps: [
          R`The negation of “if $P$ then $Q$” is not another “if”. It is “$P$ and not $Q$”.`,
          R`A false hypothesis makes an implication true: “if $1=2$ then pigs fly” is a true statement.`,
          R`“$P$ only if $Q$” is $P\Rightarrow Q$, not $Q\Rightarrow P$.`,
        ],
        fig: fig.venn("P", "Q", { shade: ["m", "r", "o"] }),
        figcap: R`Shaded: where $P\Rightarrow Q$ is true. It fails only where $P$ holds and $Q$ doesn't.`,
      },
      qs: [
        (r) => {
          const e = { P: r.bool(), Q: r.bool(), R: r.bool() };
          let s, g = 0;
          do { s = [form3(r), form3(r), form3(r), form3(r)]; g++; } while (g < 300 && (new Set(s.map((x) => ft(x))).size < 4 || s.every((x) => ev(x, e)) || s.every((x) => !ev(x, e))));
          return {
            q: R`Suppose $P$ is ${tf(e.P)}, $Q$ is ${tf(e.Q)} and $R$ is ${tf(e.R)}. Which of these are true?`,
            multi: s.map((x) => [R`$${ft(x)}$`, ev(x, e)]),
            hint: R`Work out the bracket first, then the outer connective.`,
            why: s.map((x) => explain(x, e)),
          };
        },
        (r) => {
          let n, v, g = 0;
          const rows = [[true, true], [true, false], [false, true], [false, false]];
          do {
            n = [r.pick(["and", "or", "imp", "iff"]), lit(r, "P"), [r.pick(["and", "or", "imp"]), lit(r, "P"), lit(r, "Q")]];
            if (r.bool()) n = [n[0], n[2], lit(r, "Q")];
            v = rows.map(([p, q]) => ev(n, { P: p, Q: q }));
          } while (++g < 300 && (v.every((x) => x) || v.every((x) => !x)));
          const T = (b) => (b ? "T" : "F");
          return {
            q: R`Fill in the truth table of $${ft(n)}$. Each label gives the values of $(P,Q)$. Enter $1$ for true and $0$ for false.`,
            a: v.map((x) => (x ? 1 : 0)), labels: rows.map(([p, q]) => R`(${T(p)},${T(q)})`),
            hint: R`Make a column for each side of the outer connective first.`,
            why: [R`Work out both sides of the outer connective in each row, and use: ${RULE[n[0]]}.`, f.table(["P", "Q", ft(n[1]), ft(n[2]), R`\text{whole}`], rows.map(([p, q], i) => [T(p), T(q), T(ev(n[1], { P: p, Q: q })), T(ev(n[2], { P: p, Q: q })), R`\mathbf{${T(v[i])}}`]))],
          };
        },
        (r) => {
          const c = r.pick([
            ["If it rains, the match is cancelled.", "It rains and the match is not cancelled.", "If it rains, the match is not cancelled.", "If it doesn't rain, the match is not cancelled.", "If the match is not cancelled, it doesn't rain.", "it rains", "the match is cancelled"],
            [R`If $n$ is prime, then $n$ is odd.`, R`$n$ is prime and $n$ is even.`, R`If $n$ is prime, then $n$ is even.`, R`If $n$ is not prime, then $n$ is even.`, R`If $n$ is even, then $n$ is not prime.`, R`$n$ is prime`, R`$n$ is odd`],
            [R`If $x>2$, then $x^2>4$.`, R`$x>2$ and $x^2\le4$.`, R`If $x>2$, then $x^2\le4$.`, R`If $x\le2$, then $x^2\le4$.`, R`$x\le2$ and $x^2\le4$.`, R`$x>2$`, R`$x^2>4$`],
            [R`If $f$ is continuous, then $f$ is bounded.`, R`$f$ is continuous and unbounded.`, R`If $f$ is continuous, then $f$ is unbounded.`, R`If $f$ is unbounded, then $f$ is not continuous.`, R`$f$ is neither continuous nor bounded.`, R`$f$ is continuous`, R`$f$ is bounded`],
            [R`If $a\mid bc$, then $a\mid b$ or $a\mid c$.`, R`$a\mid bc$, but $a\nmid b$ and $a\nmid c$.`, R`$a\mid bc$, but $a\nmid b$ or $a\nmid c$.`, R`If $a\mid bc$, then $a\nmid b$ and $a\nmid c$.`, R`If $a\nmid bc$, then $a\nmid b$ and $a\nmid c$.`, R`$a\mid bc$`, R`$a\mid b$ or $a\mid c$`],
            [R`If Ana studies, then she passes both exams.`, R`Ana studies and fails at least one exam.`, R`Ana studies and fails both exams.`, R`If Ana studies, she fails at least one exam.`, R`If Ana doesn't study, she fails both exams.`, R`Ana studies`, R`she passes both exams`],
          ]);
          return { q: R`What is the negation of “${c[0]}”?`, mc: c.slice(1, 5), hint: R`When is an “if ... then ...” statement false?`, why: [R`An implication $P\Rightarrow Q$ is false exactly when $P$ holds and $Q$ doesn't, so $\lnot(P\Rightarrow Q)\equiv P\land\lnot Q$.`, R`Here $P$ is “${c[5]}” and $Q$ is “${c[6]}”. Keep $P$ and negate $Q$: “${c[1]}”`] };
        },
        (r) => {
          const c = r.pick([[R`$n$ is divisible by $6$`, R`$n$ is divisible by $3$`, R`$n$ is not divisible by $6$`, R`$n$ is not divisible by $3$`], [R`$f$ is differentiable`, R`$f$ is continuous`, R`$f$ is not differentiable`, R`$f$ is not continuous`], [R`the shape is a square`, R`the shape is a rectangle`, R`the shape is not a square`, R`the shape is not a rectangle`], [R`$x>5$`, R`$x^2>25$`, R`$x\le5$`, R`$x^2\le25$`]]);
          const w = r.pick([
            ["is a sufficient condition for", 0], ["is a necessary condition for", 1], ["only if", 0], ["if", 1],
          ]);
          const s = w[1] === 0 ? R`${c[0]} ${w[0]} ${c[1]}` : R`${c[1]} ${w[0]} ${c[0]}`;
          return {
            lv: 2, q: R`Which sentence is logically equivalent to “${s}”?`,
            mc: [R`If ${c[3]}, then ${c[2]}`, R`If ${c[1]}, then ${c[0]}`, R`If ${c[2]}, then ${c[3]}`, R`${c[0]}, and ${c[3]}`.replace(/^t/, "T")],
            hint: R`First rewrite the sentence as “if ... then ...”.`,
            why: [w[0] === "only if" ? R`“$P$ only if $Q$” means $P\Rightarrow Q$: $P$ can't happen without $Q$.` : w[0] === "if" ? R`“$Q$ if $P$” means $P\Rightarrow Q$: whenever $P$ holds, so does $Q$.` : w[1] ? R`“$Q$ is necessary for $P$” means $P$ can't hold without $Q$, so $P\Rightarrow Q$.` : R`“$P$ is sufficient for $Q$” means $P$ guarantees $Q$, so $P\Rightarrow Q$.`, R`So the sentence says: if ${c[0]}, then ${c[1]}.`, R`An implication is equivalent to its contrapositive: if ${c[3]}, then ${c[2]}. The converse and the inverse say something different.`],
          };
        },
        (r) => {
          let n, T;
          const all = [];
          for (const p of [true, false]) for (const q of [true, false]) for (const s of [true, false]) all.push({ P: p, Q: q, R: s });
          const row = (e) => ["P", "Q", "R"].map((k) => (e[k] ? "T" : "F")).join("");
          do { n = form3(r); T = all.filter((e) => ev(n, e)); } while (T.length < 1 || T.length > 7);
          const few = T.length <= 4 ? T : all.filter((e) => !ev(n, e));
          return {
            lv: 2, q: R`In how many of the $8$ rows of its truth table is $${ft(n)}$ true?`, a: T.length,
            hint: R`Count the rows that are easiest to pin down, true or false, and subtract from $8$ if needed.`,
            why: [R`Outer connective: ${RULE[n[0]]}.`, R`Writing rows as values of $PQR$, it is ${T.length <= 4 ? "true" : "false"} exactly in ${few.map(row).join(", ")}.`, T.length <= 4 ? R`That is $${T.length}$ row${T.length === 1 ? "" : "s"}.` : R`That leaves $8-${few.length}=${T.length}$ true rows.`],
          };
        },
        (r) => ({
          lv: 2, q: R`Select every tautology (true in every row).`,
          hint: R`For $A\Rightarrow B$, try to make $A$ true and $B$ false.`,
          ...some(r, [
            [R`$(P\land(P\Rightarrow Q))\Rightarrow Q$`, true, R`$(P\land(P\Rightarrow Q))\Rightarrow Q$ is modus ponens: if $P$ and $P\Rightarrow Q$ are true then $Q$ must be. Always true.`],
            [R`$(Q\land(P\Rightarrow Q))\Rightarrow P$`, false, R`$(Q\land(P\Rightarrow Q))\Rightarrow P$ fails at $P$ false, $Q$ true. Arguing this way is “affirming the consequent”.`],
            [R`$(\lnot Q\land(P\Rightarrow Q))\Rightarrow\lnot P$`, true, R`$(\lnot Q\land(P\Rightarrow Q))\Rightarrow\lnot P$ is modus tollens, the contrapositive at work. Always true.`],
            [R`$(\lnot P\land(P\Rightarrow Q))\Rightarrow\lnot Q$`, false, R`$(\lnot P\land(P\Rightarrow Q))\Rightarrow\lnot Q$ fails at $P$ false, $Q$ true.`],
            [R`$(P\Rightarrow Q)\lor(Q\Rightarrow P)$`, true, R`$(P\Rightarrow Q)\lor(Q\Rightarrow P)$: the first part fails only at $P$ true, $Q$ false, and there $Q\Rightarrow P$ is true.`],
            [R`$(P\lor Q)\Rightarrow(P\land Q)$`, false, R`$(P\lor Q)\Rightarrow(P\land Q)$ fails whenever exactly one of $P,Q$ is true.`],
            [R`$P\Rightarrow(Q\Rightarrow P)$`, true, R`$P\Rightarrow(Q\Rightarrow P)$: to fail it needs $P$ true and $Q\Rightarrow P$ false, but the latter needs $P$ false.`],
            [R`$(P\Rightarrow Q)\Rightarrow P$`, false, R`$(P\Rightarrow Q)\Rightarrow P$ fails when $P$ is false: then $P\Rightarrow Q$ is true but $P$ is not.`],
            [R`$((P\Rightarrow Q)\Rightarrow P)\Rightarrow P$`, true, R`$((P\Rightarrow Q)\Rightarrow P)\Rightarrow P$: if $P$ is false, then $P\Rightarrow Q$ is true, so $(P\Rightarrow Q)\Rightarrow P$ is false and the whole holds. If $P$ is true it holds too.`],
          ]),
        }),
        (r) => {
          const st = (o, me) => [[`${o} is a knave.`, (m, t) => !t], [`${o} and I are the same type.`, (m, t) => m === t], [`At least one of us is a knave.`, (m, t) => !m || !t], [`We are both knaves.`, (m, t) => !m && !t], [`Exactly one of us is a knight.`, (m, t) => m !== t], [`${o} is a knight.`, (m, t) => t], [`If I am a knight, then so is ${o}.`, (m, t) => !m || t], [`Either I am a knave or ${o} is a knave, or both.`, (m, t) => !m || !t]];
          const W = [[true, true], [true, false], [false, true], [false, false]];
          let A, B, ok;
          do { A = r.pick(st("B")); B = r.pick(st("A")); ok = W.map(([a, b], i) => (A[1](a, b) === a && B[1](b, a) === b ? i : -1)).filter((i) => i >= 0); } while (ok.length !== 1);
          const k = (b) => (b ? "knight" : "knave");
          return {
            lv: 2, q: R`Knights always tell the truth and knaves always lie. A says: “${A[0]}” B says: “${B[0]}” What are they?`,
            mc: W.map(([a, b]) => `A is a ${k(a)}, B is a ${k(b)}`), keep: true, ans: ok[0],
            hint: R`Check the four cases. A knight's sentence must be true and a knave's must be false.`,
            why: W.map(([a, b], i) => {
              const h = `A ${k(a)}, B ${k(b)}: `;
              if (i === ok[0]) return h + `A's sentence is ${tf(A[1](a, b))} and B's is ${tf(B[1](b, a))}, exactly as their types require. **This is the only consistent case.**`;
              return h + (A[1](a, b) !== a ? `A's sentence would be ${tf(A[1](a, b))}, impossible for a ${k(a)}.` : `B's sentence would be ${tf(B[1](b, a))}, impossible for a ${k(b)}.`);
            }).sort((x, y) => x.includes("**") - y.includes("**")),
          };
        },
        {
          lv: 3, q: R`Write a proof: $(P\Rightarrow R)\land(Q\Rightarrow R)$ is logically equivalent to $(P\lor Q)\Rightarrow R$. (This is why proof by cases works.)`,
          hint: R`Replace each implication $X\Rightarrow R$ by $\lnot X\lor R$ and use a distributive law, or compare exactly when each side is false.`,
          proof: {
            model: [R`$(P\Rightarrow R)\land(Q\Rightarrow R)\equiv(\lnot P\lor R)\land(\lnot Q\lor R)$, since $X\Rightarrow R\equiv\lnot X\lor R$.`, R`By the distributive law this is $(\lnot P\land\lnot Q)\lor R$.`, R`By De Morgan, $\lnot P\land\lnot Q\equiv\lnot(P\lor Q)$, so we have $\lnot(P\lor Q)\lor R$.`, R`That is $(P\lor Q)\Rightarrow R$. (Alternatively: both sides are false exactly when $R$ is false and at least one of $P,Q$ is true.)`],
            rubric: [R`Uses $X\Rightarrow Y\equiv\lnot X\lor Y$, a full 8-row table, or an argument about when each side is false`, R`Each rewriting step is a named or obviously valid law`, R`De Morgan is applied correctly: “or” turns into “and”`, R`Ends with the equivalence, not just one direction`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    quantifiers: {
      guide: {
        ideas: [
          R`$\forall x\in S,\ P(x)$ says every $x$ in $S$ has the property. One counterexample kills it.`,
          R`$\exists x\in S,\ P(x)$ says at least one $x$ works. One witness proves it. $\exists!$ means exactly one.`,
          R`Negation flips each quantifier and negates the inside: $\lnot(\forall x\,\exists y\,P)\equiv\exists x\,\forall y\,\lnot P$.`,
          R`Order matters. In $\forall x\,\exists y$ the $y$ may depend on $x$. In $\exists y\,\forall x$ a single $y$ must work for every $x$, which is stronger.`,
        ],
        approach: [
          R`Read left to right as a game: an opponent picks each $\forall$ variable, you pick each $\exists$ variable, knowing the earlier picks only.`,
          R`To prove $\forall x$: “let $x$ be arbitrary”. To prove $\exists y$: write down a specific $y$, in terms of the earlier variables, then check it.`,
          R`To negate, move $\lnot$ in from the left one quantifier at a time, then negate the inside. The sets ($x\in\R$, $\varepsilon>0$) never change.`,
          R`Check the domain. $\forall x\,\exists y\,(y<x)$ is true in $\Z$ and false in $\N$.`,
        ],
        ex: {
          q: R`True or false over $\R$: (i) $\forall x\,\exists y\,(x+y=0)$, (ii) $\exists y\,\forall x\,(x+y=0)$?`,
          s: [R`(i) Given $x$, choose $y=-x$. This is allowed because $y$ comes after $x$. True.`, R`(ii) One fixed $y$ would need $x=-y$ for every $x$, yet $x=1$ and $x=2$ can't both equal $-y$. False.`, R`Negation of (ii), which is true: $\forall y\,\exists x\,(x+y\neq0)$. Take $x=1-y$.`],
          a: R`(i) true, (ii) false`,
        },
        traps: [
          R`“Not all” is not “none”: $\lnot\forall x\,P(x)$ only gives you one $x$ that fails.`,
          R`Negating $\forall\varepsilon>0$ gives $\exists\varepsilon>0$, not $\exists\varepsilon\le0$.`,
          R`A statement $\forall x\in\varnothing$ is always true, and $\exists x\in\varnothing$ is always false.`,
        ],
        fig: fig.draw(320, 190, [
          P.text(80, 14, "∀x ∃y"), P.text(240, 14, "∃y ∀x"),
          ...[0, 1, 2].flatMap((i) => [P.dot(40, 50 + 50 * i, "x_" + (i + 1), { c: 1, dx: -20, dy: 0 }), P.dot(120, 50 + 50 * i, "", { c: 2 }), P.arrow(48, 50 + 50 * i, 112, 50 + 50 * ((i + 1) % 3), { c: 0, w: 1.6 })]),
          ...[0, 1, 2].flatMap((i) => [P.dot(200, 50 + 50 * i, "x_" + (i + 1), { c: 1, dx: -20, dy: 0 }), P.dot(280, 50 + 50 * i, i === 1 ? "y" : "", { c: 2, dx: 16, dy: 0 }), P.arrow(208, 50 + 50 * i, 272, 100, { c: 0, w: 1.6 })]),
        ], "Left: each x has its own y. Right: one y serves every x"),
        figcap: R`Left: each $x$ gets its own $y$. Right: one $y$ serves every $x$.`,
      },
      qs: [
        (r) => ({
          q: R`Select the true statements.`, hint: R`For $\forall$ look for a counterexample. For $\exists$ look for a witness. Check the domain.`,
          ...some(r, [
            [R`$\forall x\in\R,\ x^2\ge x$`, false, R`$x^2\ge x$ fails at $x=\frac12$, since $\frac14<\frac12$.`],
            [R`$\forall n\in\Z,\ n^2\ge n$`, true, R`$n^2-n=n(n-1)$ is a product of consecutive integers, so it is never negative: $n^2\ge n$ on $\Z$.`],
            [R`$\exists x\in\Q,\ x^2=2$`, false, R`$x^2=2$ has no rational solution, because $\sqrt2$ is irrational.`],
            [R`$\forall x\in\R\ \exists y\in\R,\ y^3=x$`, true, R`Every real $x$ has a real cube root, so $y=\sqrt[3]x$ works.`],
            [R`$\forall x\in\R\ \exists y\in\R,\ xy=1$`, false, R`$xy=1$ has no solution $y$ when $x=0$.`],
            [R`$\exists m\in\N\ \forall n\in\N,\ m\le n$`, true, R`$\N$ has a least element, so one $m$ is at most every $n$.`],
            [R`$\exists m\in\Z\ \forall n\in\Z,\ m\le n$`, false, R`No integer $m$ is at most every integer: $n=m-1$ beats it.`],
            [R`$\forall x\in\R\ \exists n\in\N,\ n>x$`, true, R`For every real $x$ some natural number exceeds it: the Archimedean property.`],
            [R`$\exists n\in\N\ \forall x\in\R,\ n>x$`, false, R`No single $n$ exceeds every real: take $x=n+1$.`],
            [R`$\exists y\in\R\ \forall x\in\R,\ xy=y$`, true, R`$xy=y$ for every $x$ holds with the single choice $y=0$.`],
            [R`$\exists!\,x\in\R,\ x^2=9$`, false, R`$x^2=9$ has two solutions, $\pm3$, so uniqueness fails.`],
          ]),
        }),
        (r) => {
          const c = r.pick([
            [R`\forall x\in\R\ \exists y\in\R,\ y>x^2`, R`\exists x\in\R\ \forall y\in\R,\ y\le x^2`, R`\forall x\in\R\ \exists y\in\R,\ y\le x^2`, R`\exists x\in\R\ \forall y\in\R,\ y>x^2`, R`\exists y\in\R\ \forall x\in\R,\ y\le x^2`],
            [R`\exists M\ \forall n\in\N,\ |a_n|\le M`, R`\forall M\ \exists n\in\N,\ |a_n|>M`, R`\forall M\ \forall n\in\N,\ |a_n|>M`, R`\exists M\ \exists n\in\N,\ |a_n|>M`, R`\exists n\in\N\ \forall M,\ |a_n|>M`],
            [R`\forall a,b\in G,\ ab=ba`, R`\exists a,b\in G,\ ab\ne ba`, R`\forall a,b\in G,\ ab\neq ba`, R`\exists a\in G\ \forall b\in G,\ ab\ne ba`, R`\exists a,b\notin G,\ ab\neq ba`],
            [R`\forall x\in A,\ (x>0\Rightarrow x\in B)`, R`\exists x\in A,\ (x>0\text{ and }x\notin B)`, R`\exists x\in A,\ (x>0\Rightarrow x\notin B)`, R`\forall x\in A,\ (x>0\Rightarrow x\notin B)`, R`\exists x\in A,\ (x\le0\text{ and }x\notin B)`],
            [R`\exists x\ \forall y,\ (P(x)\lor Q(y))`, R`\forall x\ \exists y,\ (\lnot P(x)\land\lnot Q(y))`, R`\forall x\ \exists y,\ (\lnot P(x)\lor\lnot Q(y))`, R`\exists x\ \forall y,\ (\lnot P(x)\land\lnot Q(y))`, R`\forall x\ \forall y,\ (\lnot P(x)\land\lnot Q(y))`],
            [R`\forall n\in\Z\ \exists k\in\Z,\ (n=2k\lor n=2k+1)`, R`\exists n\in\Z\ \forall k\in\Z,\ (n\ne2k\land n\neq2k+1)`, R`\exists n\in\Z\ \forall k\in\Z,\ (n\ne2k\lor n\neq2k+1)`, R`\exists n\in\Z\ \exists k\in\Z,\ (n\ne2k\land n\neq2k+1)`, R`\forall n\in\Z\ \forall k\in\Z,\ (n\ne2k\land n\neq2k+1)`],
          ]);
          return { q: R`Which is the negation of $${c[0]}$?`, mc: c.slice(1).map((x) => "$" + x + "$"), hint: R`Flip every quantifier in place, then negate what's inside.`, why: [R`Moving $\lnot$ inward turns each $\forall$ into $\exists$ and each $\exists$ into $\forall$, in the same order, over the same sets.`, R`Then negate the inside${/Rightarrow/.test(c[0]) ? R`: $\lnot(P\Rightarrow Q)$ is $P\land\lnot Q$` : /lor/.test(c[0]) ? R`: by De Morgan, “or” becomes “and”` : ""}.`, R`Result: $${c[1]}$.`] };
        },
        (r) => {
          let M, t;
          const N = [0, 1, 2], all = (g) => N.every(g), any = (g) => N.some(g);
          do {
            M = N.map(() => N.map(() => (r.bool(0.52) ? 1 : 0)));
            t = [all((x) => any((y) => M[x][y])), any((y) => all((x) => M[x][y])), all((y) => any((x) => M[x][y])), any((x) => all((y) => M[x][y]))];
          } while (t.every((x) => x) || t.every((x) => !x));
          const er = N.filter((x) => !N.some((y) => M[x][y])).map((x) => x + 1), ec = N.filter((y) => !N.some((x) => M[x][y])).map((y) => y + 1), fr = N.filter((x) => N.every((y) => M[x][y])).map((x) => x + 1), fc = N.filter((y) => N.every((x) => M[x][y])).map((y) => y + 1);
          return {
            q: R`$x$ and $y$ range over $\{1,2,3\}$. The table shows where $P(x,y)$ is true ($1$) or false ($0$). Which statements hold? ${f.table([R`x\backslash y`, 1, 2, 3], M.map((w, i) => [i + 1, ...w]))}`,
            multi: [[R`$\forall x\,\exists y\,P(x,y)$`, t[0]], [R`$\exists y\,\forall x\,P(x,y)$`, t[1]], [R`$\forall y\,\exists x\,P(x,y)$`, t[2]], [R`$\exists x\,\forall y\,P(x,y)$`, t[3]]],
            hint: R`Translate each into rows and columns: “every row contains a 1”, “some column is all 1s”, and so on.`,
            why: [R`$\forall x\,\exists y$: every row has a $1$. ${er.length ? `Row ${er[0]} has none: false.` : "True."}`, R`$\exists y\,\forall x$: some column is all $1$s. ${fc.length ? `Column ${fc[0]} is: true.` : "None is: false."}`, R`$\forall y\,\exists x$: every column has a $1$. ${ec.length ? `Column ${ec[0]} has none: false.` : "True."}`, R`$\exists x\,\forall y$: some row is all $1$s. ${fr.length ? `Row ${fr[0]} is: true.` : "None is: false."}`],
          };
        },
        (r) => {
          const c = r.pick([
            [R`There are arbitrarily large primes`, R`\forall N\in\N\ \exists p>N,\ p\text{ is prime}`, R`\exists p\ \forall N\in\N,\ p>N\text{ and }p\text{ is prime}`, R`\forall p\text{ prime}\ \exists N\in\N,\ p>N`, R`\exists N\in\N\ \forall p>N,\ p\text{ is prime}`, R`However large the bound $N$, a prime $p$ beyond it exists, so $N$ is chosen first and $p$ may depend on it.`],
            [R`$A\subseteq\R$ is bounded above`, R`\exists M\in\R\ \forall a\in A,\ a\le M`, R`\forall a\in A\ \exists M\in\R,\ a\le M`, R`\exists M\in A\ \forall a\in A,\ a\le M`, R`\exists a\in A\ \forall M\in\R,\ a\le M`, R`One number $M$ must bound all of $A$, so $\exists M$ comes first. $M$ need not lie in $A$. Putting $\forall a$ first is true for every set.`],
            [R`$f:\R\to\R$ is not the zero function`, R`\exists x\in\R,\ f(x)\ne0`, R`\forall x\in\R,\ f(x)\ne0`, R`\lnot\exists x\in\R,\ f(x)=0`, R`\exists x\in\R,\ f(x)=0`, R`“$f$ is the zero function” is $\forall x\,f(x)=0$. Its negation needs just one $x$ where $f(x)\neq0$.`],
            [R`Every polynomial of odd degree has a real root`, R`\forall p\in O\ \exists x\in\R,\ p(x)=0`, R`\exists x\in\R\ \forall p\in O,\ p(x)=0`, R`\forall p\in O\ \forall x\in\R,\ p(x)=0`, R`\exists p\in O\ \exists x\in\R,\ p(x)=0`, R`Writing $O$ for the odd-degree polynomials, the root depends on the polynomial, so $\forall p$ comes before $\exists x$.`],
            [R`$n$ is composite (for an integer $n>1$)`, R`\exists a,b\in\N,\ a>1,\ b>1,\ ab=n`, R`\exists a,b\in\N,\ ab=n`, R`\forall a,b\in\N,\ ab=n`, R`\exists a>1\ \forall b>1,\ ab=n`, R`Composite means some factorization with both factors bigger than $1$. Without that condition $1\cdot n$ always works.`],
            [R`Between any two different reals there is a rational`, R`\forall x<y\text{ in }\R\ \exists q\in\Q,\ x<q<y`, R`\exists q\in\Q\ \forall x<y\text{ in }\R,\ x<q<y`, R`\forall q\in\Q\ \exists x<y\text{ in }\R,\ x<q<y`, R`\forall x<y\text{ in }\R\ \forall q\in\Q,\ x<q<y`, R`The rational $q$ may depend on the pair $x<y$, so $x,y$ are quantified first.`],
          ]);
          return { lv: 2, q: R`Which formula says: “${c[0]}”?${/O\\/.test(c[1]) || /in O/.test(c[1]) ? R` ($O$ is the set of odd-degree real polynomials.)` : ""}`, mc: c.slice(1, 5).map((x) => "$" + x + "$"), hint: R`Who is chosen first, and who may depend on whom?`, why: [c[5], R`So the formula is $${c[1]}$.`] };
        },
        (r) => {
          const a = r.int(2, 9), b = r.int(1, 30);
          const g = (n) => n * n > a * n + b;
          let N = 1;
          while (!(g(N) && g(N + 1) && g(N + 2))) N++;
          let last = 0;
          for (let n = 1; n < 500; n++) if (!g(n)) last = n;
          return {
            lv: 2, q: R`The statement $\exists N\in\N\ \forall n\ge N,\ n^2>${a}n+${b}$ is true. Find the smallest witness $N$ (a positive integer).`, a: N, v: last + 1,
            hint: R`Write it as $n(n-${a})>${b}$. The left side increases once $n\ge${a}$.`,
            why: [R`$n^2>${a}n+${b}$ means $n(n-${a})>${b}$. For $n\le${a}$ the left side is at most $0$, and from there on it increases.`, R`At $n=${N - 1}$: $${N - 1}\cdot${f.par(N - 1 - a)}=${(N - 1) * (N - 1 - a)}\le${b}$. Fails.`, R`At $n=${N}$: $${N}\cdot${N - a}=${N * (N - a)}>${b}$, and it stays true for larger $n$. So $N=${N}$.`],
          };
        },
        {
          lv: 2, q: R`“$f$ is continuous at $a$” means $\forall\varepsilon>0\ \exists\delta>0\ \forall x,\ |x-a|<\delta\Rightarrow|f(x)-f(a)|<\varepsilon$. Which statement says $f$ is **not** continuous at $a$?`,
          mc: [R`$\exists\varepsilon>0\ \forall\delta>0\ \exists x,\ |x-a|<\delta$ and $|f(x)-f(a)|\ge\varepsilon$`, R`$\exists\varepsilon>0\ \forall\delta>0\ \forall x,\ |x-a|<\delta\Rightarrow|f(x)-f(a)|\ge\varepsilon$`, R`$\exists\varepsilon\le0\ \forall\delta\le0\ \exists x,\ |x-a|<\delta$ and $|f(x)-f(a)|\ge\varepsilon$`, R`$\forall\varepsilon>0\ \exists\delta>0\ \exists x,\ |x-a|<\delta$ and $|f(x)-f(a)|\ge\varepsilon$`],
          hint: R`There are three quantifiers to flip and one implication to negate.`,
          why: [R`Flip all three quantifiers: $\exists\varepsilon>0\ \forall\delta>0\ \exists x$. The ranges “$>0$” stay as they are.`, R`Negate the implication: $|x-a|<\delta$ **and** $|f(x)-f(a)|\ge\varepsilon$.`, R`In words: there is a tolerance $\varepsilon$ that is violated at points as close to $a$ as you like.`],
        },
        {
          lv: 2, q: R`Put this proof of “$\forall\varepsilon>0\ \exists N\in\N\ \forall n\ge N,\ \frac1n<\varepsilon$” in order.`,
          order: [R`Let $\varepsilon>0$ be arbitrary.`, R`By the Archimedean property, choose $N\in\N$ with $N>\frac1\varepsilon$.`, R`Let $n\ge N$ be arbitrary.`, R`Then $n\ge N>\frac1\varepsilon>0$.`, R`Taking reciprocals of positive numbers reverses the inequality: $\frac1n<\varepsilon$.`],
          why: [R`The proof follows the quantifiers left to right: let $\varepsilon$, choose $N$ (using $\varepsilon$), let $n$.`, R`$N$ can't be chosen before $\varepsilon$ is fixed, and $n$ can't be introduced before $N$.`, R`Only then comes the calculation $n\ge N>\frac1\varepsilon\Rightarrow\frac1n<\varepsilon$.`],
        },
        {
          lv: 3, q: R`Claim: some real $y$ satisfies $y>x$ for every real $x$. Which step of this “proof” is the first to fail?`,
          mc: [R`1. For every $x\in\R$, the number $x+1$ is greater than $x$.`, R`2. So for every $x$ there is a $y$ with $y>x$.`, R`3. Fix such a $y$. Then $y>x$ for every $x$.`, R`4. Hence $\exists y\,\forall x,\ y>x$.`], keep: true, ans: 2,
          hint: R`In step 2, what does $y$ depend on?`,
          why: [R`Steps 1 and 2 are right: given $x$, take $y=x+1$. That $y$ depends on $x$.`, R`Step 3 treats $y$ as one fixed number that works for all $x$ at once, swapping $\forall x\,\exists y$ into $\exists y\,\forall x$.`, R`The fixed $y$ fails at $x=y$. So step 3 is the error, and step 4 just restates it.`],
        },
        {
          lv: 3, q: R`Write a proof: $\exists y\,\forall x\,P(x,y)$ implies $\forall x\,\exists y\,P(x,y)$. Then give a $P$ (with a domain) for which the converse fails.`,
          proof: {
            model: [R`Assume $\exists y\,\forall x\,P(x,y)$, and let $y_0$ be such a $y$, so $P(x,y_0)$ holds for all $x$.`, R`Let $x$ be arbitrary. Then $P(x,y_0)$ is true, so there is a $y$ (namely $y_0$) with $P(x,y)$.`, R`Since $x$ was arbitrary, $\forall x\,\exists y\,P(x,y)$.`, R`The converse fails for $P(x,y)$: “$y=x$” on $\{1,2\}$. Each $x$ has a $y$ equal to it, but no single $y$ equals both $1$ and $2$.`],
            rubric: [R`Names a fixed $y_0$ from the hypothesis before introducing $x$`, R`Starts the conclusion with an arbitrary $x$`, R`Uses the same $y_0$ as the witness`, R`The counterexample states its domain and checks both that $\forall\exists$ holds and that $\exists\forall$ fails`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    direct: {
      guide: {
        ideas: [
          R`A **direct proof** of $P\Rightarrow Q$ assumes $P$, unpacks the definitions, and reasons forward to $Q$.`,
          R`Definitions are your raw material. $n$ even: $n=2k$. $n$ odd: $n=2k+1$. $a\mid b$: $b=ak$. $x$ rational: $x=\frac pq$ with $q\ne0$. All letters are integers.`,
          R`**Proof by cases**: split into cases that cover everything, and prove the claim in each. Overlaps are fine, gaps are not.`,
          R`One **counterexample** disproves a “for all” claim. It must satisfy the hypothesis and break the conclusion.`,
        ],
        approach: [
          R`Write the first line (“Assume ...”) and the last line (“... so $Q$”), then fill the gap.`,
          R`Replace each word by its definition, using a new letter for each new unknown: $m=2j+1$, $n=2k+1$.`,
          R`If the claim is about integers and you get stuck, split by remainder: $n=3k$, $3k+1$ or $3k+2$.`,
          R`For inequalities, start from something known such as $(a-b)^2\ge0$. Scratch work may run backward, but the written proof must run forward.`,
        ],
        ex: {
          q: R`Prove: if $n$ is odd, then $n^2-1$ is divisible by $8$.`,
          s: [R`Assume $n=2k+1$. Then $n^2-1=4k^2+4k=4k(k+1)$.`, R`Case $k$ even: $k=2j$, so $n^2-1=8j(k+1)$. Case $k$ odd: $k+1=2j$, so $n^2-1=8jk$.`, R`In both cases $n^2-1$ is $8$ times an integer.`],
          a: R`$8\mid n^2-1$ for every odd $n$.`,
        },
        traps: [
          R`Starting from the conclusion and reaching something true proves nothing: $-1=1$ squares to $1=1$.`,
          R`Using the same $k$ for two numbers ($m=2k+1$, $n=2k+1$) secretly assumes $m=n$.`,
          R`Examples don't prove a “for all” claim, however many you check.`,
        ],
      },
      qs: [
        {
          q: R`Put in order this proof that if $a\mid b$ and $a\mid c$, then $a\mid 3b-2c$.`,
          order: [R`Assume $a\mid b$ and $a\mid c$.`, R`By definition there are integers $j,k$ with $b=aj$ and $c=ak$.`, R`Then $3b-2c=3aj-2ak$.`, R`Factor: this equals $a(3j-2k)$.`, R`$3j-2k$ is an integer, so $a\mid3b-2c$ by definition.`],
          why: [R`Start with the hypothesis, then unpack it with the definition of “divides”. That is where $j$ and $k$ come from, so they can't be used earlier.`, R`Then compute $3b-2c=3aj-2ak=a(3j-2k)$.`, R`The last line repacks the definition: $3b-2c$ is $a$ times an integer.`],
        },
        (r) => {
          const a = r.nz(-9, 9), b = r.int(-9, 9) * 2 + (a % 2 === 0 ? 1 : 0), c = (1 + a + b) / 2, A = [2, 2 + a, c];
          return {
            q: R`To prove that $${f.poly([1, a, b], "n")}$ is even whenever $n$ is odd, write $n=2k+1$. Then $${f.poly([1, a, b], "n")}=2\cdot(\ ?\ )$. What goes in the bracket, in terms of $k$?`,
            a: f.polyA(A, "k"), in: "k", v: (k) => ((2 * k + 1) ** 2 + a * (2 * k + 1) + b) / 2,
            hint: R`Substitute $n=2k+1$, expand, then take out a factor of $2$.`,
            why: [R`$(2k+1)^2=4k^2+4k+1$ and $${f.co(a)}(2k+1)=${f.poly([2 * a, a], "k")}$.`, R`Adding, with the constant $${b}$: $${f.poly([4, 4 + 2 * a, 1 + a + b], "k")}$.`, R`Halve it: $${f.poly(A, "k")}$. This is an integer, so the number is even.`],
          };
        },
        (r) => {
          const m = r.pick([3, 4, 5, 7, 8]), b = r.int(0, 3), c = r.int(0, m - 1), vals = range(0, m - 1).map((n) => (n * n + b * n + c) % m), S = [...new Set(vals)].sort((x, y) => x - y), big = new Set(range(0, 199).map((n) => (n * n + b * n + c) % m));
          return {
            q: R`Split into cases by $n$ mod $${m}$. What remainders can $${f.poly([1, b, c], "n")}$ leave on division by $${m}$, for integer $n$? List each once.`,
            set: S, v: [...big].sort((x, y) => x - y),
            hint: R`The remainder of the result depends only on the remainder of $n$, so there are $${m}$ cases.`,
            why: [R`If $n=${m}k+j$, the expression has the same remainder as its value at $n=j$, so check $j=0,\dots,${m - 1}$.`, f.table(["j", ...range(0, m - 1)], [[R`\text{remainder}`, ...vals]]), R`The remainders that occur are $${S.join(",\\ ")}$. The others never do, which is how you prove such an expression can't take certain values.`],
          };
        },
        (r) => {
          const c = r.pick([
            [R`If $n$ is prime, then $2^n-1$ is prime.`, R`$n=11$`, R`$n=4$`, R`$n=5$`, R`$n=7$`, R`$11$ is prime but $2^{11}-1=2047=23\cdot89$. $n=5$ and $7$ give primes $31$ and $127$, and $4$ isn't prime, so it can't test the claim.`],
            [R`If $a\mid bc$, then $a\mid b$ or $a\mid c$.`, R`$a=6,\ b=4,\ c=9$`, R`$a=5,\ b=10,\ c=3$`, R`$a=4,\ b=3,\ c=7$`, R`$a=6,\ b=12,\ c=5$`, R`$6\mid36$ but $6\nmid4$ and $6\nmid9$. In the others, either $a\nmid bc$ (hypothesis fails) or $a$ does divide a factor.`],
            [R`If $x<y$, then $x^2<y^2$.`, R`$x=-3,\ y=1$`, R`$x=1,\ y=3$`, R`$x=3,\ y=-1$`, R`$x=-1,\ y=2$`, R`$-3<1$ but $9>1$. The pair $3,-1$ doesn't satisfy $x<y$, and for the other two $x^2<y^2$ holds.`],
            [R`If $a+b$ is even, then $a$ and $b$ are even.`, R`$a=3,\ b=5$`, R`$a=2,\ b=6$`, R`$a=2,\ b=5$`, R`$a=4,\ b=7$`, R`$3+5=8$ is even, yet both are odd. The odd sums $2+5$ and $4+7$ don't meet the hypothesis.`],
            [R`If $a^2\mid b^3$, then $a\mid b$.`, R`$a=8,\ b=4$`, R`$a=2,\ b=4$`, R`$a=4,\ b=2$`, R`$a=9,\ b=3$`, R`$8^2=64$ divides $4^3=64$, but $8\nmid4$. For $a=4,b=2$: $16\nmid8$. For $a=9,b=3$: $81\nmid27$. So those miss the hypothesis, and $a=2,b=4$ fits the claim.`],
            [R`If $n^2$ is divisible by $12$, then $n$ is divisible by $12$.`, R`$n=6$`, R`$n=4$`, R`$n=12$`, R`$n=3$`, R`$6^2=36=12\cdot3$ but $12\nmid6$. $16$ and $9$ aren't divisible by $12$, and $n=12$ fits the claim.`],
          ]);
          return { q: R`Which is a counterexample to: “${c[0]}”`, mc: c.slice(1, 5), hint: R`It must satisfy the hypothesis and break the conclusion.`, why: [R`A counterexample makes the “if” part true and the “then” part false.`, c[5]] };
        },
        (r) => {
          const c = r.pick([3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]), g = (n) => n * n + n + c;
          let n = 1;
          while (f.isPrime(g(n))) n++;
          const comp = (x) => { for (let i = 2; i < x; i++) if (x % i === 0) return true; return false; };
          let m = 1;
          while (!comp(g(m))) m++;
          return {
            lv: 2, q: R`A student conjectures that $n^2+n+${c}$ is prime for every integer $n\ge1$. Find the smallest counterexample $n$.`, a: n, v: m,
            hint: R`Test $n=1,2,3,\dots$ At the latest, $n=${c}$ fails because every term is divisible by $${c}$.`,
            why: [n === 1 ? R`Test $n=1$: the value is $${g(1)}$.` : R`Test in turn: $n=1${n > 2 ? ",2" : ""}${n > 3 ? ",3" : ""}${n > 4 ? R`,\dots` : ""}$ ${n > 2 ? "give" : "gives"} $${range(1, Math.min(n - 1, 3)).map(g).join(",")}${n > 4 ? R`,\dots` : ""}$, all prime up to $n=${n - 1}$.`, R`At $n=${n}$: $${n * n}+${n}+${c}=${g(n)}=${fac(g(n))}$, not prime.`, n === c - 1 ? R`This had to fail: with $n=${c}-1$, $n^2+n+${c}=n(n+1)+${c}=${c}\cdot${n}+${c}=${c}^2$.` : R`So $n=${n}$ is the smallest counterexample. A run of primes never proves the pattern.`],
          };
        },
        (r) => ({
          lv: 2, q: R`You want to prove a claim for every integer $n$ by cases. Which of these case lists cover every integer?`, hint: R`Overlaps are allowed. Look for an integer that's missed, such as $0$, $1$ or a negative number.`,
          ...some(r, [
            [R`$n$ even; $n$ odd`, true, R`“Even; odd” covers everything.`],
            [R`$n=3k$; $n=3k+1$; $n=3k-1$`, true, R`$3k,\,3k+1,\,3k-1$ covers everything, since $3k-1=3(k-1)+2$ has remainder $2$.`],
            [R`$n=4k$; $n=4k+1$; $n=4k+2$`, false, R`$4k,\,4k+1,\,4k+2$ misses $n=3$.`],
            [R`$n>0$; $n<0$`, false, R`“$n>0$; $n<0$” misses $n=0$.`],
            [R`$n$ prime; $n$ composite`, false, R`“Prime; composite” misses $0$, $1$ and all negatives.`],
            [R`$n=2k$; $n=3k$; $n=6k\pm1$`, true, R`$2k;\ 3k;\ 6k\pm1$: remainders $0,2,4$ mod $6$ are even, $3$ is a multiple of $3$, and $1,5$ are $6k\pm1$. All covered (with overlap).`],
            [R`$n=2k$; $n=3k$; $n=5k$`, false, R`$2k;\ 3k;\ 5k$ misses $n=1$ and $n=7$.`],
            [R`$n\le5$; $n\ge4$`, true, R`“$n\le5$; $n\ge4$” covers everything. The overlap at $4,5$ is harmless.`],
            [R`$n^2\equiv0$ or $1\pmod 4$`, true, R`“$n^2\equiv0$ or $1$ mod $4$”: evens square to $0$ and odds to $1$ mod $4$, so nothing is missed.`],
          ]),
        }),
        (r) => {
          const c = r.pick([
            { q: R`Claim: if $x^2=y^2$ for reals $x,y$, then $x=y$.`, s: [R`1. From $x^2=y^2$ we get $x^2-y^2=0$.`, R`2. So $(x-y)(x+y)=0$.`, R`3. Divide by $x+y$ to get $x-y=0$.`, R`4. Hence $x=y$.`], k: 2, w: [R`Steps 1 and 2 are correct algebra.`, R`Step 3 divides by $x+y$, which may be $0$. From $(x-y)(x+y)=0$ you only get $x=y$ **or** $x=-y$.`, R`Indeed $x=1,\ y=-1$ is a counterexample.`] },
            { q: R`Claim: $x+\frac1x\ge2$ for every real $x\ne0$.`, s: [R`1. $(x-1)^2\ge0$ for every real $x$.`, R`2. So $x^2+1\ge2x$.`, R`3. Divide by $x$: $x+\frac1x\ge2$.`, R`4. Since $x\neq0$ was arbitrary, the claim holds.`], k: 2, w: [R`Steps 1 and 2 hold for all real $x$.`, R`Step 3 divides an inequality by $x$. If $x<0$ the inequality must flip.`, R`At $x=-1$ the left side is $-2$, so the claim needs $x>0$.`] },
            { q: R`Claim: the sum of two odd numbers is a multiple of $4$ plus $2$.`, s: [R`1. Let $m$ and $n$ be odd.`, R`2. Write $m=2k+1$ and $n=2k+1$.`, R`3. Then $m+n=4k+2$.`, R`4. So $m+n$ is a multiple of $4$ plus $2$.`], k: 1, w: [R`Step 1 is a fine start.`, R`Step 2 uses the same $k$ for both, which assumes $m=n$. It should be $m=2j+1$, $n=2k+1$.`, R`Then $m+n=2(j+k+1)$ is even, but $1+3=4$ shows the claim is false.`] },
            { q: R`Claim: $\sqrt{ab}\ge\frac{a+b}2$ for all $a,b>0$.`, s: [R`1. Suppose $\sqrt{ab}\ge\frac{a+b}2$. Both sides are positive, so squaring gives $4ab\ge(a+b)^2$.`, R`2. So $0\ge(a-b)^2$.`, R`3. This is true when $a=b$.`, R`4. Hence the claim holds for all $a,b>0$.`], k: 3, w: [R`Steps 1 to 3 are correct consequences of assuming the claim.`, R`Step 4 concludes that the claim is true because it led to something that is sometimes true. That is backward: it starts from what it wants, and only $a=b$ survives.`, R`With $a=1,b=4$: $\sqrt{ab}=2<2.5$. The true inequality goes the other way.`] },
            { q: R`Claim: if $a\mid n^2$, then $a\mid n$.`, s: [R`1. Assume $a\mid n^2$, so $n^2=ak$ for some integer $k$.`, R`2. So $n\cdot n=ak$.`, R`3. Since $a$ divides the product $n\cdot n$, it divides one of the factors.`, R`4. Both factors are $n$, so $a\mid n$.`], k: 2, w: [R`Steps 1 and 2 only unpack the definition.`, R`Step 3 uses a fact about **primes**: $p\mid xy$ implies $p\mid x$ or $p\mid y$. It fails for composite $a$.`, R`For example $4\mid2^2$ but $4\nmid2$.`] },
          ]);
          return { lv: 2, q: R`${c.q} Which step is the first to fail?`, mc: c.s, keep: true, ans: c.k, hint: R`Test each step with specific numbers, including negative and equal ones.`, why: c.w };
        },
        {
          lv: 3, q: R`Write a proof: the sum of two squares of integers never has the form $4c+3$.`,
          hint: R`What remainders can a square leave on division by $4$?`,
          proof: {
            model: [R`Let $n$ be an integer. If $n=2k$, then $n^2=4k^2$ leaves remainder $0$ on division by $4$.`, R`If $n=2k+1$, then $n^2=4(k^2+k)+1$ leaves remainder $1$. So every square is $4j$ or $4j+1$.`, R`Let $a,b$ be integers. By the above, $a^2+b^2$ leaves remainder $0+0$, $0+1$, $1+0$ or $1+1$, that is $0$, $1$ or $2$.`, R`A number of the form $4c+3$ leaves remainder $3$, so $a^2+b^2\ne4c+3$ for all integers $a,b,c$.`],
            rubric: [R`Splits into exhaustive cases (even/odd or mod $4$)`, R`Computes the remainder of a square correctly in each case`, R`Covers all combinations for $a^2+b^2$`, R`States why remainder $3$ is impossible`],
          },
        },
        {
          lv: 3, q: R`Write a proof: for all real $a,b\ge0$, $\frac{a+b}2\ge\sqrt{ab}$. When does equality hold?`,
          hint: R`Start from a square that is obviously nonnegative.`,
          proof: {
            model: [R`Let $a,b\ge0$. Then $\sqrt a,\sqrt b$ are real numbers, so $(\sqrt a-\sqrt b)^2\ge0$.`, R`Expanding, $a-2\sqrt{ab}+b\ge0$.`, R`Adding $2\sqrt{ab}$ and halving gives $\frac{a+b}2\ge\sqrt{ab}$.`, R`Every step is reversible, so equality holds exactly when $(\sqrt a-\sqrt b)^2=0$, that is when $a=b$.`],
            rubric: [R`Starts from a known true fact, not from the inequality to be proved (or notes every step is reversible)`, R`Uses $a,b\ge0$ where square roots are taken`, R`Algebra is correct`, R`Finds equality exactly when $a=b$, with both directions clear`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    contra: {
      guide: {
        ideas: [
          R`**Contrapositive**: to prove $P\Rightarrow Q$, prove $\lnot Q\Rightarrow\lnot P$ directly. It is the same statement.`,
          R`**Contradiction**: assume the claim is false and derive something impossible. For $P\Rightarrow Q$ that means assuming $P$ **and** $\lnot Q$.`,
          R`Contradiction suits claims that something does not exist or is not rational, because the negation hands you an object to work with.`,
          R`Key lemma for prime $p$: $p\mid n^2\Rightarrow p\mid n$. It powers the proofs that $\sqrt2,\sqrt3,\sqrt5,\dots$ are irrational.`,
        ],
        approach: [
          R`Write down $\lnot Q$ carefully first. The negation of “$a$ or $b$” is “not $a$ and not $b$”.`,
          R`If $\lnot Q$ is easier to compute with than $P$ (“$n$ is odd” against “$n^2$ is even”), use the contrapositive.`,
          R`For irrationality: suppose $x=\frac pq$ in lowest terms, clear denominators, and show that $p$ and $q$ share a factor.`,
          R`End a contradiction proof by naming the two facts that clash.`,
        ],
        ex: {
          q: R`Prove: if $n^2$ is even, then $n$ is even.`,
          s: [R`Contrapositive: if $n$ is odd, then $n^2$ is odd.`, R`Let $n=2k+1$. Then $n^2=2(2k^2+2k)+1$, which is odd.`, R`The contrapositive is proved, so the original statement is too.`],
          a: R`Proved by contrapositive.`,
        },
        traps: [
          R`Proving the converse $Q\Rightarrow P$ or the inverse $\lnot P\Rightarrow\lnot Q$ does not prove $P\Rightarrow Q$.`,
          R`In a contradiction proof, a contradiction caused by an algebra slip “proves” anything. Check each step.`,
          R`$p\mid n^2\Rightarrow p\mid n$ needs $p$ prime (or squarefree): $4\mid2^2$ but $4\nmid2$.`,
        ],
      },
      qs: [
        (r) => {
          const c = r.pick([
            [R`If $3\mid n^2$, then $3\mid n$.`, R`$3\mid n^2$`, R`$3\nmid n^2$`, R`$3\mid n$`, R`$3\nmid n$`],
            [R`If $a+b$ is irrational, then $a$ or $b$ is irrational.`, R`$a+b$ is irrational`, R`$a+b$ is rational`, R`$a$ or $b$ is irrational`, R`$a$ and $b$ are both rational`],
            [R`For positive $x,y$: if $xy>100$, then $x>10$ or $y>10$.`, R`$xy>100$`, R`$xy\le100$`, R`$x>10$ or $y>10$`, R`$x\le10$ and $y\le10$`],
            [R`For real $x$: if $x^3+x>2$, then $x>1$.`, R`$x^3+x>2$`, R`$x^3+x\le2$`, R`$x>1$`, R`$x\le1$`],
            [R`For $n\ge2$: if $2^n-1$ is prime, then $n$ is prime.`, R`$2^n-1$ is prime`, R`$2^n-1$ is not prime`, R`$n$ is prime`, R`$n$ is not prime`],
            [R`If $mn$ is even, then $m$ is even or $n$ is even.`, R`$mn$ is even`, R`$mn$ is odd`, R`$m$ is even or $n$ is even`, R`$m$ and $n$ are both odd`],
          ]), by = r.bool();
          const [s, p, np, q, nq] = c;
          return by
            ? { q: R`“${s}” How does a proof by **contrapositive** go?`, mc: [R`Assume ${nq}. Show ${np}.`, R`Assume ${np}. Show ${nq}.`, R`Assume ${q}. Show ${p}.`, R`Assume ${p} and ${nq}. Show ${q} for one example.`], hint: R`The contrapositive of $P\Rightarrow Q$ is $\lnot Q\Rightarrow\lnot P$.`, why: [R`Here $P$ is “${p}” and $Q$ is “${q}”.`, R`$\lnot Q$ is “${nq}” and $\lnot P$ is “${np}”.`, R`The contrapositive $\lnot Q\Rightarrow\lnot P$ starts by assuming ${nq} and must reach ${np}.`] }
            : { q: R`“${s}” How does a proof by **contradiction** start?`, mc: [R`Assume ${p} and ${nq}.`, R`Assume ${np} and ${nq}.`, R`Assume ${np} and ${q}.`, R`Assume ${p} and ${q}.`], hint: R`You assume the whole statement is false. When is $P\Rightarrow Q$ false?`, why: [R`$P\Rightarrow Q$ is false exactly when $P$ is true and $Q$ is false.`, R`With $P$: “${p}” and $\lnot Q$: “${nq}”, the proof assumes both and looks for something impossible.`] };
        },
        (r) => {
          const p = r.pick([2, 3, 5, 7, 11, 13]);
          return {
            q: R`Order this proof that $\sqrt{${p}}$ is irrational.`,
            order: [R`Suppose $\sqrt{${p}}=\frac ab$ with integers $a,b$ having no common factor above $1$.`, R`Squaring, $a^2=${p}b^2$, so $${p}\mid a^2$ and therefore $${p}\mid a$.`, R`Write $a=${p}c$. Substituting, $${p * p}c^2=${p}b^2$.`, R`Cancel: $b^2=${p}c^2$, so $${p}\mid b^2$ and therefore $${p}\mid b$.`, R`Now $${p}$ divides both $a$ and $b$, contradicting the choice of $\frac ab$.`],
            why: [R`The contradiction hypothesis comes first: it creates $a$ and $b$, with no common factor.`, R`Divisibility of $a$ comes from $a^2=${p}b^2$ (using that $${p}$ is prime). Only then can you write $a=${p}c$ and learn about $b$.`, R`The clash is “no common factor” against “both divisible by $${p}$”.`],
          };
        },
        (r) => {
          const m = r.int(2, 7), n = m * m;
          return {
            lv: 2, q: R`This argument “proves” that $\sqrt{${n}}$ is irrational. Which step is the first to fail?`,
            mc: [R`1. Suppose $\sqrt{${n}}=\frac ab$ in lowest terms, so $a^2=${n}b^2$.`, R`2. Then $${n}\mid a^2$.`, R`3. So $${n}\mid a$, and we may write $a=${n}c$.`, R`4. Then $b^2=${n}c^2$, so $${n}\mid b$ too, contradicting lowest terms.`], keep: true, ans: 2,
            hint: R`Try the actual fraction $\sqrt{${n}}=\frac{${m}}1$.`,
            why: [R`Steps 1 and 2 are fine: $a^2=${n}b^2$ is a multiple of $${n}$.`, R`Step 3 needs “$${n}\mid a^2\Rightarrow${n}\mid a$”, which is guaranteed only when the divisor is prime (or squarefree).`, R`With $a=${m}$: $${n}\mid ${m}^2$ but $${n}\nmid${m}$. That is exactly the true value $\sqrt{${n}}=${m}$.`],
          };
        },
        (r) => ({
          lv: 2, q: R`Which statements about real numbers are true?`, hint: R`For the suspicious ones, try $\sqrt2$, $-\sqrt2$ and $0$.`,
          ...some(r, [
            [R`Rational + irrational is always irrational`, true, R`If $r$ and $r+x$ were both rational, $x=(r+x)-r$ would be rational. So rational + irrational is irrational.`],
            [R`Irrational + irrational is always irrational`, false, R`$\sqrt2+(-\sqrt2)=0$, so irrational + irrational can be rational.`],
            [R`Irrational × irrational is always irrational`, false, R`$\sqrt2\cdot\sqrt2=2$, so a product of irrationals can be rational.`],
            [R`If $x$ is irrational, so is $\frac1x$`, true, R`If $\frac1x=\frac pq$ (nonzero), then $x=\frac qp$ is rational. So $\frac1x$ is irrational when $x$ is.`],
            [R`If $x^2$ is irrational, so is $x$`, true, R`If $x$ is rational, so is $x^2$. The contrapositive says: $x^2$ irrational forces $x$ irrational.`],
            [R`If $x$ is irrational, so is $x^2$`, false, R`$x=\sqrt2$ is irrational and $x^2=2$ is not.`],
            [R`Rational × irrational is always irrational`, false, R`$0\cdot\sqrt2=0$ is rational. The rational × irrational claim needs a **nonzero** rational.`],
            [R`If $x+y$ and $x-y$ are rational, so are $x$ and $y$`, true, R`$x=\frac{(x+y)+(x-y)}2$ and $y=\frac{(x+y)-(x-y)}2$, so $x,y$ are rational if $x\pm y$ are.`],
          ]),
        }),
        (r) => {
          const k = r.pick([7, 12, 5, 6, 9, 24, 30, 11]), t = r.int(3, 8), m = k * (t - 1) + r.int(1, k);
          const w = { 7: ["people each name a favourite day of the week", "day"], 12: ["people each say which month they were born in", "month"], 24: ["messages arrive during one day. Sort them by clock hour", "hour"], 30: ["tasks are each assigned to a day in June", "day"] }[k] || [`balls are each put into one of ${k} boxes`, "box"];
          let brute = 1;
          while (k * brute < m) brute++;
          return {
            lv: 2, q: R`$${m}$ ${w[0]}. Arguing by contradiction you can show that some ${w[1]} gets at least $t$ of them. What is the largest $t$ for which this is certain?`, a: t, v: brute,
            hint: R`If each of the $${k}$ ${w[1]}${w[1] === "box" ? "es" : "s"} had at most $t-1$, how many could there be in total?`,
            why: [R`Suppose each of the $${k}$ ${w[1]}${w[1] === "box" ? "es" : "s"} gets at most $t-1$. Then the total is at most $${k}(t-1)$.`, R`With $t=${t}$ that is $${k}\cdot${t - 1}=${k * (t - 1)}<${m}$, a contradiction. So some ${w[1]} gets at least $${t}$.`, R`$t=${t + 1}$ isn't forced: $${k}\cdot${t}=${k * t}\ge${m}$, so they can be spread with at most $${t}$ in each.`],
          };
        },
        (r) => {
          let E, g = 0;
          const mk = () => { const d = r.pick([1, 2, 3, 4, 5, 6]), a = d * r.int(1, 6), b = d * r.int(1, 6), G = f.gcd(a, b), c = r.int(1, 40); return { a, b, c, G, ok: c % G === 0 }; };
          do { E = [mk(), mk(), mk(), mk()]; g++; } while (g < 500 && (E.some((e) => e.G === 1 || e.a === e.b) || E.every((e) => e.ok) || E.every((e) => !e.ok) || new Set(E.map((e) => e.a + "," + e.b)).size < 4));
          const br = (e) => { for (let x = -60; x <= 60; x++) if ((e.c - e.a * x) % e.b === 0) return true; return false; };
          return {
            lv: 2, q: R`Select the equations that have **no** integer solutions $(x,y)$.`,
            multi: E.map((e) => [R`$${e.a}x+${e.b}y=${e.c}$`, !e.ok]), v: E.every((e) => br(e) === e.ok),
            hint: R`If a number $d$ divides both coefficients, then $d$ divides the left side for all integers $x,y$.`,
            why: E.map((e) => (e.ok ? R`$${e.a}x+${e.b}y=${e.c}$: $\gcd(${e.a},${e.b})=${e.G}$ divides $${e.c}$, so it has solutions (Bezout).` : R`$${e.a}x+${e.b}y=${e.c}$: suppose a solution exists. Then $${e.G}$ divides the left side, but $${e.G}\nmid${e.c}$. Contradiction, so there are none.`)),
          };
        },
        {
          lv: 3, q: R`Order this proof that there is no smallest positive rational number.`,
          order: [R`Suppose there is a smallest positive rational number, and call it $s$.`, R`Let $t=\frac s2$.`, R`$t$ is rational, as a rational divided by $2$, and $0<t<s$ because $s>0$.`, R`So $t$ is a positive rational smaller than $s$, contradicting the choice of $s$.`],
          why: [R`Assuming the opposite provides the object $s$.`, R`Then build something that breaks its defining property: $t=\frac s2$ has to be defined before it can be shown rational, positive and smaller.`, R`The clash is “$s$ is smallest” against “$t<s$”.`],
        },
        {
          lv: 3, q: R`Write a proof: $\log_2 3$ is irrational.`,
          hint: R`Suppose $\log_23=\frac ab$ with positive integers $a,b$, and remove the logarithm.`,
          proof: {
            model: [R`Suppose $\log_23$ is rational. Since $3>1$, $\log_23>0$, so $\log_23=\frac ab$ with positive integers $a,b$.`, R`Then $2^{a/b}=3$. Raising both sides to the power $b$ gives $2^a=3^b$.`, R`Since $a\ge1$, $2^a$ is even. But $3^b$ is a product of odd numbers, so it is odd.`, R`A number can't be both even and odd. This contradiction shows $\log_23$ is irrational.`],
            rubric: [R`Assumes rationality and introduces integers $a,b$ with $b\ne0$`, R`Justifies that $a$ and $b$ can be taken positive (otherwise $2^0=3^0$ is no contradiction)`, R`Derives $2^a=3^b$ correctly`, R`Names the contradiction: parity or unique factorization`],
          },
        },
        {
          lv: 3, q: R`Write a proof: if $a,b,c$ are integers with $a^2+b^2=c^2$, then at least one of $a,b$ is even.`,
          hint: R`Suppose both are odd and look at remainders mod $4$.`,
          proof: {
            model: [R`Suppose for contradiction that $a^2+b^2=c^2$ with $a$ and $b$ both odd.`, R`Write $a=2j+1$, $b=2k+1$. Then $a^2+b^2=4(j^2+j+k^2+k)+2$, which leaves remainder $2$ on division by $4$.`, R`So $c^2$ is even, hence $c$ is even, $c=2m$, and $c^2=4m^2$ leaves remainder $0$ on division by $4$.`, R`Then $c^2$ has remainders $2$ and $0$ at once, a contradiction. So at least one of $a,b$ is even.`],
            rubric: [R`Negates the conclusion correctly: both $a$ and $b$ are odd`, R`Uses different letters for $a=2j+1$ and $b=2k+1$`, R`Shows that $a^2+b^2$ is $2$ mod $4$`, R`Shows that no square is $2$ mod $4$, and states the contradiction`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    induction: {
      guide: {
        ideas: [
          R`**Induction**: if $P(1)$ is true, and $P(k)\Rightarrow P(k+1)$ for every $k\ge1$, then $P(n)$ is true for all $n\ge1$. The base may be any starting integer.`,
          R`**Strong induction**: in the step you may assume $P(j)$ for **all** $j\le k$. Use it when $n$ breaks into smaller pieces that aren't just $n-1$.`,
          R`The number of base cases must match how far back the step reaches. A step using $P(k)$ and $P(k-1)$ needs two.`,
          R`Induction is equivalent to **well-ordering**: every nonempty set of natural numbers has a least element (“take the smallest counterexample”).`,
        ],
        approach: [
          R`Write $P(n)$ as a full sentence or equation, and check the base case by calculation.`,
          R`Write “Assume $P(k)$ for some $k\ge1$”, then write what $P(k+1)$ says. That is your target.`,
          R`Find $P(k)$ inside $P(k+1)$: split off the last term of a sum, or write $a^{k+1}=a\cdot a^k$.`,
          R`Substitute the hypothesis, simplify to the target, and say where you used it.`,
        ],
        ex: {
          q: R`Prove $1+3+5+\dots+(2n-1)=n^2$ for $n\ge1$.`,
          s: [R`Base: for $n=1$, $1=1^2$.`, R`Step: assume $1+3+\dots+(2k-1)=k^2$. Add the next odd number: the sum becomes $k^2+(2k+1)$.`, R`That is $(k+1)^2$, which is the claim for $k+1$.`],
          a: R`True for all $n\ge1$.`,
        },
        traps: [
          R`Without a base case a step proves nothing: “$n=n+1$” passes the step perfectly.`,
          R`Don't start the step by writing $P(k+1)$ as an equation and working until both sides match. Start from one side.`,
          R`Check that the step works from the very first base case onward (the “all horses are the same colour” error).`,
        ],
        fig: fig.draw(330, 120, [
          P.line(10, 105, 320, 105, { w: 1.6 }),
          ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const x = 40 + i * 35, t = [48, 36, 22, 8, 0, 0, 0, 0][i] * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return P.poly([[x, 105], [x + 8 * c, 105], [x + 8 * c + 70 * s, 105 - 70 * c + 8 * s], [x + 70 * s, 105 - 70 * c]], { c: i < 4 ? 2 : 1, fill: true, w: 1.6 }); }),
        ], "A row of dominoes, the first ones falling"),
        figcap: R`Base case: the first domino falls. Step: each one knocks over the next.`,
      },
      qs: [
        {
          q: R`Order this induction proof that $1+2+4+\dots+2^n=2^{n+1}-1$ for all $n\ge0$.`,
          order: [R`For $n=0$ the sum is $1$ and $2^1-1=1$, so there is a $k\ge0$ for which the formula holds.`, R`Take any such $k$: $1+2+\dots+2^k=2^{k+1}-1$.`, R`Then $1+2+\dots+2^k+2^{k+1}=(2^{k+1}-1)+2^{k+1}$.`, R`This equals $2\cdot2^{k+1}-1=2^{k+2}-1$.`, R`So the formula passes from $k$ to $k+1$, and by induction it holds for every $n\ge0$.`],
          why: [R`The base case is checked first, and the hypothesis is stated before it is used.`, R`The hypothesis replaces $1+\dots+2^k$ by $2^{k+1}-1$ in the longer sum.`, R`Simplifying gives the formula with $k+1$ in place of $n$, which is what the conclusion needs.`],
        },
        (r) => {
          let a, b, c;
          do { a = r.int(0, 3); b = r.int(-3, 5); c = r.int(-4, 6); } while ((a === 0 && b < 1) || (a === 0 && b === 0 && c === 0));
          /* F(n) = a n^3 + b n^2 + c n, term = F(n) - F(n-1) */
          const F = (n) => a * n ** 3 + b * n * n + c * n, T = [3 * a, -3 * a + 2 * b, a - b + c];
          return {
            lv: 2, q: R`Induction shows $a_1+a_2+\dots+a_n=${f.poly([a, b, c, 0], "n")}$ for every $n\ge1$. Find a formula for $a_n$.`, a: f.polyA(T, "n"), in: "n", at: [1, 2, 5], v: (n) => F(n) - F(n - 1),
            hint: R`Write $S(n)$ for the right side. In the inductive step the new term must be exactly $S(n)-S(n-1)$.`,
            why: [R`With $S(n)=${f.poly([a, b, c, 0], "n")}$, the step from $n-1$ to $n$ works exactly when $a_n=S(n)-S(n-1)$.`, R`$S(n-1)=${f.poly([a, b - 3 * a, 3 * a - 2 * b + c, -a + b - c], "n")}$.`, R`Subtract: $a_n=${f.poly(T, "n")}$. The base also fits: $S(0)=0$, so $a_1=S(1)=${F(1)}$.`],
          };
        },
        (r) => {
          const a = r.int(3, 12), b = r.int(1, a - 2), d = a - b;
          let g = 0;
          for (let n = 1; n <= 8; n++) g = g ? f.gcd(g, a ** n - b ** n) : a - b;
          return {
            lv: 2, q: R`You are proving by induction that $${a}^n${b === 1 ? "-1" : `-${b}^n`}$ is divisible by $${d}$. The step uses $${a}^{k+1}${b === 1 ? "-1" : `-${b}^{k+1}`}=${a}\,(${a}^k${b === 1 ? "-1" : `-${b}^k`})+M${b === 1 ? "" : R`\cdot${b}^k`}$. What is the constant $M$?`, a: d, v: g,
            hint: R`Expand the right side and compare.`,
            why: [R`Expanding, $${a}(${a}^k${b === 1 ? "-1" : `-${b}^k`})=${a}^{k+1}-${a}${b === 1 ? "" : R`\cdot${b}^k`}$.`, R`To reach $${a}^{k+1}${b === 1 ? "-1" : R`-${b}\cdot${b}^k`}$ add $(${a}-${b})${b === 1 ? "" : R`\cdot${b}^k`}$, so $M=${d}$.`, R`The first part is divisible by $${d}$ by hypothesis and the second obviously is, so the sum is too.`],
          };
        },
        (r) => {
          let b, k, c, N;
          const ok = (n) => b ** n > c * n ** k;
          do {
            b = r.pick([2, 2, 3]); k = r.int(1, 3); c = r.int(1, 12); N = 1;
            for (let n = 1; n <= 45; n++) if (!ok(n)) N = n + 1;
          } while (N < 3 || (1 + 1 / N) ** k > b);
          let M = 45;
          while (M > 1 && ok(M - 1)) M--;
          const p = k === 1 ? "n" : `n^${k}`, cp = f.co(c) + p;
          return {
            lv: 2, q: R`Induction can prove $${b}^n>${cp}$ for all $n\ge n_0$. Find the smallest positive integer $n_0$ for which this is true.`, a: N, v: M,
            hint: R`It can hold for a small $n$, fail for a while, then hold forever. Tabulate both sides.`,
            why: [R`At $n=${N - 1}$: $${b}^{${N - 1}}=${b ** (N - 1)}$ against $${c * (N - 1) ** k}$. Fails, so $n_0\ge${N}$.`, R`At $n=${N}$: $${b}^{${N}}=${b ** N}>${c * N ** k}$. This is the base case.`, R`Step: for $k\ge${N}$ the left side is multiplied by $${b}$, and the right by $(1+\frac1k)${k > 1 ? `^${k}` : ""}\le(1+\frac1{${N}})${k > 1 ? `^${k}` : ""}\approx${((1 + 1 / N) ** k).toFixed(2)}\le${b}$. So it stays true.`],
          };
        },
        (r) => {
          let a, b;
          do { a = r.int(3, 8); b = r.int(a + 1, 11); } while (f.gcd(a, b) > 1);
          const can = (n) => { for (let y = 0; y * b <= n; y++) if ((n - y * b) % a === 0) return [(n - y * b) / a, y]; return null; };
          let last = 0;
          for (let n = 1; n < 200; n++) if (!can(n)) last = n;
          const G = a * b - a - b, show = range(G + 1, G + a).slice(0, 3).map((n) => { const [x, y] = can(n); return R`${n}=${[x ? R`${x}\cdot${a}` : "", y ? R`${y}\cdot${b}` : ""].filter(Boolean).join("+")}`; });
          return {
            lv: 2, q: R`Stamps cost $${a}$ and $${b}$ cents. Let $m$ be the largest amount you can't make. A strong induction proves every amount above $m$ works, using the step “add one $${a}$-cent stamp to $n-${a}$”. Find $m$ and the number $c$ of base cases that step needs.`,
            a: [G, a], labels: ["m", "c"], v: [last, a],
            hint: R`For coprime $a,b$ the largest impossible amount is $ab-a-b$. The step reaches back $${a}$ places.`,
            why: [R`For coprime $${a},${b}$ the largest amount that can't be made is $${a}\cdot${b}-${a}-${b}=${G}$.`, R`Going from $n-${a}$ to $n$ reaches back $${a}$ places, so $${a}$ consecutive base cases are needed: $${G + 1}$ to $${G + a}$.`, R`They are checked by hand: $${show.join(R`,\ `)}${a > 3 ? R`,\ \dots` : ""}$`],
          };
        },
        {
          lv: 2, q: R`Order this strong induction proof that every integer $n\ge2$ is a product of primes (one prime counts as a product).`,
          order: [R`Let $n\ge2$ and assume every integer $j$ with $2\le j<n$ is a product of primes.`, R`If $n$ is prime, we are done. Otherwise $n=ab$ with $1<a,b<n$.`, R`Since $2\le a,b<n$, the hypothesis applies: $a$ and $b$ are products of primes.`, R`Multiplying the two products shows $n=ab$ is a product of primes.`, R`By strong induction the claim holds for every $n\ge2$.`],
          why: [R`The hypothesis covers **all** smaller integers because $a$ and $b$ could be anything below $n$, not just $n-1$.`, R`You must have the factors $a,b$ before applying the hypothesis to them.`, R`No separate base case is needed: $n=2$ falls under “$n$ is prime”.`],
        },
        (r) => {
          const c = r.pick([
            { q: R`Claim: any $n$ horses have the same colour.`, s: [R`1. One horse has the same colour as itself, so $P(1)$ holds.`, R`2. Assume $P(k)$, and take $k+1$ horses. The first $k$ share a colour, by $P(k)$.`, R`3. The last $k$ also share a colour, by $P(k)$.`, R`4. The two groups overlap, so all $k+1$ horses share a colour.`], k: 3, w: [R`Step 1 is true, and steps 2 and 3 apply the hypothesis correctly to groups of $k$.`, R`Step 4 needs a horse in both groups. With $k=1$ the groups are $\{1\}$ and $\{2\}$, which don't overlap.`, R`So $P(1)\not\Rightarrow P(2)$ and the chain breaks at the first link.`] },
            { q: R`Claim: $n^2+n$ is odd for all $n\ge1$.`, s: [R`1. Assume $k^2+k$ is odd for some $k\ge1$.`, R`2. Then $(k+1)^2+(k+1)=(k^2+k)+2(k+1)$.`, R`3. Odd plus even is odd, so the claim holds for $k+1$.`, R`4. By induction the claim holds for all $n\ge1$.`], k: 3, w: [R`Steps 1 to 3 are valid: **if** $k^2+k$ is odd, then the next one is odd.`, R`Step 4 invokes induction, but no base case was ever checked.`, R`The base is false: $1^2+1=2$ is even. In fact $n(n+1)$ is always even.`] },
            { q: R`Claim: $a^n=1$ for all $n\ge0$ and $a\neq0$.`, s: [R`1. $a^0=1$, so the base case holds.`, R`2. Assume $a^j=1$ for all $0\le j\le k$.`, R`3. Then $a^{k+1}=\dfrac{a^k\cdot a^k}{a^{k-1}}=\dfrac{1\cdot1}1=1$.`, R`4. By strong induction $a^n=1$ for all $n\ge0$.`], k: 2, w: [R`Steps 1 and 2 are a legitimate base and strong hypothesis.`, R`Step 3 uses $a^{k-1}=1$. When $k=0$ that is $a^{-1}$, which the hypothesis doesn't cover.`, R`So $P(1)$ never follows. The step reaches back two places but there is only one base case.`] },
            { q: R`Claim: every Fibonacci number $F_n$ is even, where $F_1=F_2=1$ and $F_n=F_{n-1}+F_{n-2}$.`, s: [R`1. Suppose the claim fails, and let $n$ be the smallest index with $F_n$ odd.`, R`2. Then $F_{n-1}$ and $F_{n-2}$ are even, since $n$ is smallest.`, R`3. So $F_n=F_{n-1}+F_{n-2}$ is even, a contradiction.`], k: 1, w: [R`Step 1 is a legitimate smallest-counterexample setup.`, R`Step 2 assumes that $F_{n-1}$ and $F_{n-2}$ exist. If $n=1$ or $n=2$ they don't.`, R`And the smallest counterexample really is $n=1$, where $F_1=1$.`] },
            { q: R`Claim: $1+2+\dots+n=\frac{n(n+1)}2+1$ for $n\ge1$.`, s: [R`1. Assume $1+\dots+k=\frac{k(k+1)}2+1$.`, R`2. Adding $k+1$: $1+\dots+(k+1)=\frac{k(k+1)}2+1+(k+1)$.`, R`3. This equals $\frac{(k+1)(k+2)}2+1$, the claim for $k+1$.`, R`4. Hence the claim holds for all $n\ge1$.`], k: 3, w: [R`Steps 1 to 3 are correct algebra: the step goes through for this wrong formula.`, R`Step 4 needs a base case, and none was checked.`, R`At $n=1$ the claim says $1=2$. Adding a constant never disturbs the step, only the base.`] },
          ]);
          return { lv: 2, q: R`${c.q} Which step is the first to fail?`, mc: c.s, keep: true, ans: c.k, hint: R`Run the argument by hand for the smallest values. Where does the chain break?`, why: c.w };
        },
        (r) => ({
          lv: 2, q: R`$P(n)$ is a statement about $n\in\{1,2,3,\dots\}$. Which of these facts are enough to conclude $P(n)$ for **all** $n\ge1$?`, hint: R`Start from the known cases and see which $n$ you can reach.`,
          ...some(r, [
            [R`$P(1)$, and $P(k)\Rightarrow P(k+1)$ for all $k\ge1$`, true, R`$P(1)$ with $P(k)\Rightarrow P(k+1)$ is ordinary induction. Enough.`],
            [R`$P(1)$, and $P(k)\Rightarrow P(k+2)$ for all $k\ge1$`, false, R`$P(1)$ with $P(k)\Rightarrow P(k+2)$ reaches only odd $n$.`],
            [R`$P(1),P(2)$, and $P(k)\Rightarrow P(k+2)$ for all $k\ge1$`, true, R`$P(1),P(2)$ with steps of $2$ reach every odd and every even $n$. Enough.`],
            [R`$P(k)\Rightarrow P(k+1)$ for all $k\ge1$`, false, R`The step $P(k)\Rightarrow P(k+1)$ alone has no base case. Every $P(n)$ might be false.`],
            [R`$P(1)$, $P(2)$, and for all $k\ge2$ both $P(k)\Rightarrow P(2k)$ and $P(k)\Rightarrow P(k-1)$`, true, R`From $P(2)$, doubling reaches all powers of $2$, and stepping down fills everything below each. Enough (Cauchy induction).`],
            [R`$P(2)$, and $P(k)\Rightarrow P(k+1)$ for all $k\ge2$`, false, R`Starting at $P(2)$ gives every $n\ge2$, but nothing about $P(1)$.`],
            [R`If $P(n)$ is false, then $P(m)$ is false for some positive integer $m<n$`, true, R`If every failure leads to a smaller failure, there is no smallest failure, so by well-ordering there is none. Enough.`],
            [R`$P(n)$ is true for infinitely many $n$`, false, R`True for infinitely many $n$ could mean only the even ones.`],
          ]),
        }),
        {
          lv: 3, q: R`Write a proof by induction: $F_1+F_2+\dots+F_n=F_{n+2}-1$ for $n\ge1$, where $F_1=F_2=1$ and $F_{m+2}=F_{m+1}+F_m$.`,
          proof: {
            model: [R`Base $n=1$: the left side is $F_1=1$, and $F_3-1=2-1=1$.`, R`Assume $F_1+\dots+F_k=F_{k+2}-1$ for some $k\ge1$.`, R`Then $F_1+\dots+F_k+F_{k+1}=(F_{k+2}-1)+F_{k+1}$ by the hypothesis.`, R`By the recurrence $F_{k+2}+F_{k+1}=F_{k+3}$, so the sum is $F_{k+3}-1$, which is the claim for $k+1$. By induction it holds for all $n\ge1$.`],
            rubric: [R`Checks the base case with actual numbers`, R`States the hypothesis for one particular $k$, not “for all $k$”`, R`Splits off the last term and substitutes the hypothesis`, R`Uses the Fibonacci recurrence to reach $F_{k+3}-1$`],
          },
        },
        {
          lv: 3, q: R`Write a proof: every integer $n\ge1$ is a sum of **distinct** powers of $2$ (powers include $2^0=1$).`,
          hint: R`Strong induction: subtract the largest power of $2$ that is at most $n$.`,
          proof: {
            model: [R`Strong induction on $n$. Let $n\ge1$ and assume every $m$ with $1\le m<n$ is a sum of distinct powers of $2$.`, R`Let $2^k$ be the largest power of $2$ with $2^k\le n$, so $2^k\le n<2^{k+1}$. If $n=2^k$ we are done (this includes $n=1$).`, R`Otherwise let $m=n-2^k$. Then $1\le m<n$, so $m$ is a sum of distinct powers of $2$.`, R`Also $m<2^{k+1}-2^k=2^k$, so $2^k$ isn't among the powers used for $m$. Hence $n=2^k+m$ is a sum of distinct powers of $2$.`],
            rubric: [R`Uses strong induction (or a smallest counterexample) and states the hypothesis`, R`Subtracts the largest power of $2$ and checks $m\ge1$ or treats $m=0$ separately`, R`Shows $m<2^k$`, R`Uses that to prove the powers are distinct`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    sets: {
      guide: {
        ideas: [
          R`$A\subseteq B$ means every element of $A$ is in $B$. $A=B$ means $A\subseteq B$ and $B\subseteq A$.`,
          R`$A\cup B$: in at least one. $A\cap B$: in both. $A\setminus B$: in $A$, not in $B$. $A^c$: not in $A$, inside a fixed universe $U$.`,
          R`Set laws mirror logic: $(A\cup B)^c=A^c\cap B^c$, $\ A\cap(B\cup C)=(A\cap B)\cup(A\cap C)$, $\ A\setminus B=A\cap B^c$.`,
          R`The power set $\mathcal P(A)$ is the set of all subsets, with $2^{|A|}$ elements. $A\times B$ is the set of ordered pairs, with $|A|\cdot|B|$ elements.`,
          R`$x\in\bigcup_n A_n$ means $x$ is in at least one $A_n$. $x\in\bigcap_n A_n$ means $x$ is in every $A_n$.`,
        ],
        approach: [
          R`**Element chase**: to prove $A\subseteq B$, write “let $x\in A$”, unpack the definitions, and reach $x\in B$.`,
          R`To prove $A=B$, do both inclusions, or a chain of “if and only if”.`,
          R`Guess identities with a Venn diagram. Disprove false ones with small explicit sets such as $\{1\},\{1,2\},\varnothing$.`,
          R`Keep $\in$ and $\subseteq$ apart: $x\in A$ is about an element, $\{x\}\subseteq A$ is about a subset.`,
        ],
        ex: {
          q: R`Prove $A\setminus(B\cup C)=(A\setminus B)\cap(A\setminus C)$.`,
          s: [R`$x\in A\setminus(B\cup C)$ iff $x\in A$ and not ($x\in B$ or $x\in C$).`, R`By De Morgan: iff $x\in A$ and $x\notin B$ and $x\notin C$.`, R`Iff ($x\in A$ and $x\notin B$) and ($x\in A$ and $x\notin C$), that is $x\in(A\setminus B)\cap(A\setminus C)$.`],
          a: R`The two sets have the same elements.`,
        },
        traps: [
          R`$\varnothing\subseteq A$ always holds, but $\varnothing\in A$ only if $\varnothing$ is listed as an element.`,
          R`You can't cancel: $A\cup B=A\cup C$ does not give $B=C$, and neither does $A\cap B=A\cap C$.`,
          R`A Venn diagram suggests an identity. The proof is the element argument.`,
        ],
        fig: fig.venn("A", "B", { shade: ["l", "r"] }),
        figcap: R`The symmetric difference $(A\setminus B)\cup(B\setminus A)$: in exactly one of the sets.`,
      },
      qs: [
        (r) => {
          const U = range(1, 10), sub = () => U.filter(() => r.bool(0.5));
          const ex = r.pick([
            [R`(A\cup B)\setminus C`, (a, b, c) => (a || b) && !c, R`A\cup B`, (a, b) => a || b, "remove the elements of $C$"],
            [R`A\setminus(B\cap C)`, (a, b, c) => a && !(b && c), R`B\cap C`, (a, b, c) => b && c, "remove those from $A$"],
            [R`(A\cap B)\cup C`, (a, b, c) => (a && b) || c, R`A\cap B`, (a, b) => a && b, "add in the elements of $C$"],
            [R`A\cap(B\cup C)`, (a, b, c) => a && (b || c), R`B\cup C`, (a, b, c) => b || c, "keep the ones that are in $A$"],
            [R`(A\setminus B)\cup(B\setminus C)`, (a, b, c) => (a && !b) || (b && !c), R`A\setminus B`, (a, b) => a && !b, R`add in $B\setminus C$`],
          ]);
          let A, B, C, S;
          do { A = sub(); B = sub(); C = sub(); S = U.filter((x) => ex[1](A.includes(x), B.includes(x), C.includes(x))); } while (S.length < 2 || S.length > 7 || [A, B, C].some((z) => z.length < 3 || z.length > 7));
          const M = U.filter((x) => ex[3](A.includes(x), B.includes(x), C.includes(x)));
          return {
            q: R`$A=${set(A)}$, $B=${set(B)}$, $C=${set(C)}$. List the elements of $${ex[0]}$.`, set: S, hint: R`Find $${ex[2]}$ first.`,
            why: [R`$${ex[2]}=${set(M)}$.`, R`Then ${ex[4]}: the result is $${set(S)}$.`],
          };
        },
        (r) => {
          const E = { l: R`A\setminus B`, r: R`B\setminus A`, m: R`A\cap B`, lr: R`(A\cup B)\setminus(A\cap B)`, o: R`(A\cup B)^c`, lmr: R`A\cup B`, mro: R`A^c\cup B`, lo: R`B^c`, ro: R`A^c`, lro: R`(A\cap B)^c`, mo: R`(A\cap B)\cup(A\cup B)^c`, lmo: R`A\cup B^c` };
          const W = { l: R`in $A$ only`, r: R`in $B$ only`, m: R`in both sets`, o: R`in neither set` };
          const ks = Object.keys(E), k = r.pick(ks), bad = r.sample(ks.filter((x) => x !== k), 3);
          return {
            q: R`Which expression describes the shaded region?`, fig: fig.venn("A", "B", { shade: k.split("") }), mc: [k, ...bad].map((x) => "$" + E[x] + "$"),
            hint: R`There are four basic regions: only $A$, only $B$, both, neither. Say which are shaded.`,
            why: [R`The shaded points are those ${k.split("").map((x) => W[x]).join(", or ")}.`, R`Check $${E[k]}$ on each of the four regions: it contains exactly those.`, R`For comparison, $${E[bad[0]]}$ would shade the points ${bad[0].split("").map((x) => W[x]).join(", or ")}.`],
          };
        },
        (r) => {
          const c = r.int(1, 3), a = c + r.int(1, 3), b = c + r.int(1, 3);
          let n1 = 0, n2 = 0;
          const tot = a + b - c, inA = (1 << a) - 1, inB = ((1 << b) - 1) << (a - c);
          for (let m = 0; m < 1 << tot; m++) { if ((m & ~inA) === 0 && (m & ~inB) === 0) n1++; if ((m & ~inA) === 0 || (m & ~inB) === 0) n2++; }
          return {
            lv: 2, q: R`$|A|=${a}$, $|B|=${b}$, $|A\cap B|=${c}$. Find $|\mathcal P(A)\cap\mathcal P(B)|$ and $|\mathcal P(A)\cup\mathcal P(B)|$.`, a: [2 ** c, 2 ** a + 2 ** b - 2 ** c], labels: [R`|\mathcal P(A)\cap\mathcal P(B)|`, R`|\mathcal P(A)\cup\mathcal P(B)|`], v: [n1, n2],
            hint: R`A set is in both power sets exactly when it is a subset of $A$ and of $B$.`,
            why: [R`$S\in\mathcal P(A)\cap\mathcal P(B)$ iff $S\subseteq A$ and $S\subseteq B$ iff $S\subseteq A\cap B$. So there are $2^{${c}}=${2 ** c}$.`, R`By inclusion-exclusion $|\mathcal P(A)\cup\mathcal P(B)|=2^{${a}}+2^{${b}}-2^{${c}}=${2 ** a + 2 ** b - 2 ** c}$.`, R`That is fewer than $|\mathcal P(A\cup B)|=2^{${tot}}=${2 ** tot}$, because a subset of $A\cup B$ can mix elements from outside each.`],
          };
        },
        (r) => ({
          lv: 2, q: R`Let $A=\{1,\{1\},\{2,3\},\varnothing\}$. Select the true statements.`, hint: R`$x\in A$ needs $x$ to be one of the four listed items. $S\subseteq A$ needs each element of $S$ to be listed.`,
          ...some(r, [
            [R`$\{1\}\in A$`, true, R`$\{1\}$ is the second item listed, so $\{1\}\in A$.`],
            [R`$\{1\}\subseteq A$`, true, R`$\{1\}\subseteq A$ because its only element, $1$, is listed.`],
            [R`$2\in A$`, false, R`$2$ is inside the item $\{2,3\}$, but is not itself an item of $A$.`],
            [R`$\{2,3\}\subseteq A$`, false, R`$\{2,3\}\subseteq A$ would need $2\in A$ and $3\in A$, which fail.`],
            [R`$\{\{2,3\}\}\subseteq A$`, true, R`$\{\{2,3\}\}\subseteq A$ because its only element, $\{2,3\}$, is listed.`],
            [R`$\{\varnothing\}\in A$`, false, R`$\{\varnothing\}$ is not one of the four items, although $\varnothing$ is.`],
            [R`$\{\varnothing,1\}\subseteq A$`, true, R`$\{\varnothing,1\}\subseteq A$: both $\varnothing$ and $1$ are listed.`],
            [R`$|A|=5$`, false, R`$|A|=4$: the item $\{2,3\}$ counts once.`],
            [R`$\{\{1\}\}\in\mathcal P(A)$`, true, R`$\{\{1\}\}\in\mathcal P(A)$ means $\{\{1\}\}\subseteq A$, which holds because $\{1\}\in A$.`],
          ]),
        }),
        (r) => {
          /* each statement: identity tested on all 8 membership patterns */
          const pool = [
            [R`$A\setminus(B\setminus C)=(A\setminus B)\cup(A\cap C)$`, (a, b, c) => [a && !(b && !c), (a && !b) || (a && c)], R`$A\setminus(B\setminus C)=A\cap(B\cap C^c)^c=A\cap(B^c\cup C)=(A\setminus B)\cup(A\cap C)$. True.`],
            [R`$(A\setminus B)\setminus C=A\setminus(B\setminus C)$`, (a, b, c) => [a && !b && !c, a && !(b && !c)], R`$(A\setminus B)\setminus C$ and $A\setminus(B\setminus C)$ differ: with $A=C=\{1\}$, $B=\varnothing$ the first is $\varnothing$ and the second $\{1\}$.`],
            [R`$(A\cup B)\setminus C=(A\setminus C)\cup(B\setminus C)$`, (a, b, c) => [(a || b) && !c, (a && !c) || (b && !c)], R`$(A\cup B)\cap C^c$ distributes to $(A\cap C^c)\cup(B\cap C^c)$. True.`],
            [R`$A\cup(B\setminus C)=(A\cup B)\setminus(A\cup C)$`, (a, b, c) => [a || (b && !c), (a || b) && !(a || c)], R`$A\cup(B\setminus C)$ contains all of $A$, while $(A\cup B)\setminus(A\cup C)$ contains none of $A$. False.`],
            [R`$A\cap(B\setminus C)=(A\cap B)\setminus(A\cap C)$`, (a, b, c) => [a && b && !c, a && b && !(a && c)], R`$A\cap(B\setminus C)=(A\cap B)\setminus(A\cap C)$: both mean “in $A$, in $B$, not in $C$”. True.`],
            [R`$(A\cup B)\cap C=A\cup(B\cap C)$`, (a, b, c) => [(a || b) && c, a || (b && c)], R`$(A\cup B)\cap C=A\cup(B\cap C)$ fails for $A=\{1\}$, $C=\varnothing$: the left is $\varnothing$, the right contains $1$.`],
            [R`$(A\setminus B)\cup B=A$`, (a, b) => [(a && !b) || b, a], R`$(A\setminus B)\cup B=A\cup B$, which is $A$ only when $B\subseteq A$. False.`],
            [R`$A\setminus(A\setminus B)=A\cap B$`, (a, b) => [a && !(a && !b), a && b], R`$A\setminus(A\setminus B)$ removes from $A$ what is outside $B$, leaving $A\cap B$. True.`],
          ];
          const truth = (g) => { for (let i = 0; i < 8; i++) { const [x, y] = g(!!(i & 1), !!(i & 2), !!(i & 4)); if (x !== y) return false; } return true; };
          return { lv: 2, q: R`Which identities hold for **all** sets $A,B,C$?`, hint: R`Translate each side into “in $A$ and not in ...” or test small sets.`, ...some(r, pool.map((p) => [p[0], truth(p[1]), p[2]])) };
        },
        (r) => {
          const a = r.int(-5, 2), b = a + r.int(2, 7), k = r.int(1, 4);
          const c = r.pick([
            [R`\bigcap_{n=1}^\infty\left(${a}-\tfrac{${k}}n,\ ${b}+\tfrac{${k}}n\right)`, `[${a},${b}]`, R`Every $x\in[${a},${b}]$ lies strictly inside each interval.`, R`If $x>${b}$, then $x\ge${b}+\frac{${k}}n$ once $n$ is large, so $x$ is thrown out. The same happens below $${a}$.`],
            [R`\bigcap_{n=1}^\infty\left[${a},\ ${b}+\tfrac{${k}}n\right)`, `[${a},${b}]`, R`Every $x$ with $${a}\le x\le${b}$ lies in each interval. In particular $${b}<${b}+\frac{${k}}n$ always.`, R`Any $x>${b}$ is excluded once $\frac{${k}}n\le x-${f.par(b)}$.`],
            [R`\bigcap_{n=1}^\infty\left(${a},\ ${b}+\tfrac{${k}}n\right]`, `(${a},${b}]`, R`$${a}$ is in none of the intervals, while $${b}$ is in all of them.`, R`Any $x>${b}$ is excluded once $\frac{${k}}n<x-${f.par(b)}$.`],
            [R`\bigcup_{n=${k}}^\infty\left[${a}+\tfrac1{n},\ ${b}\right]`, `(${a},${b}]`, R`If $${a}<x\le${b}$, then $${a}+\frac1n\le x$ for large $n$, so $x$ is in the union.`, R`$${a}$ itself is in no interval, since $${a}+\frac1n>${a}$ for every $n$.`],
            [R`\bigcup_{n=2}^\infty\left[${a}+\tfrac1n,\ ${b}-\tfrac1n\right]`, `(${a},${b})`, R`If $${a}<x<${b}$, both $${a}+\frac1n\le x$ and $x\le${b}-\frac1n$ hold for large $n$, so $x$ is in the union.`, R`The endpoints $${a}$ and $${b}$ are in no interval.`],
          ]);
          return { lv: 2, q: R`Write $\displaystyle ${c[0]}$ as a single interval.`, iv: c[1], hint: R`Union: in at least one. Intersection: in all of them. Test the endpoints separately.`, why: [c[2], c[3], R`So the set is $${c[1].replace(",", ",\\,")}$.`] };
        },
        {
          lv: 2, q: R`Order this proof that $A\cup B=B$ implies $A\subseteq B$.`,
          order: [R`Assume $A\cup B=B$, and let $x\in A$ be arbitrary.`, R`Then $x\in A\cup B$ by the definition of union.`, R`Since $A\cup B=B$, it follows that $x\in B$.`, R`As $x\in A$ was arbitrary, $A\subseteq B$.`],
          why: [R`First the hypothesis of the implication, then the element that starts the proof of $A\subseteq B$.`, R`From $x\in A$ you can only say $x\in A\cup B$. The hypothesis then converts that into $x\in B$.`, R`The last line closes the “for every $x\in A$”.`],
        },
        {
          lv: 2, q: R`Claim: if $A\cup B=A\cup C$, then $B=C$. Which step is the first to fail?`,
          mc: [R`1. Let $x\in B$. Then $x\in A\cup B$.`, R`2. So $x\in A\cup C$, which means $x\in A$ or $x\in C$.`, R`3. Since $x\in B$, the case $x\in A$ is impossible, so $x\in C$.`, R`4. Hence $B\subseteq C$, and by symmetry $C\subseteq B$, so $B=C$.`], keep: true, ans: 2,
          hint: R`Can an element be in both $A$ and $B$?`,
          why: [R`Steps 1 and 2 follow from the definition of union and the hypothesis.`, R`Step 3 assumes nothing in $B$ is in $A$. Nothing says $A$ and $B$ are disjoint.`, R`Counterexample: $A=\{1\}$, $B=\{1\}$, $C=\varnothing$. Both unions are $\{1\}$ but $B\neq C$.`],
        },
        {
          lv: 3, q: R`Write a proof: $A\times(B\cap C)=(A\times B)\cap(A\times C)$.`,
          proof: {
            model: [R`($\subseteq$) Let $(x,y)\in A\times(B\cap C)$. Then $x\in A$ and $y\in B\cap C$, so $y\in B$ and $y\in C$.`, R`Hence $(x,y)\in A\times B$ and $(x,y)\in A\times C$, so $(x,y)$ is in the intersection.`, R`($\supseteq$) Let $(x,y)\in(A\times B)\cap(A\times C)$. Then $x\in A$ and $y\in B$, and also $x\in A$ and $y\in C$.`, R`So $x\in A$ and $y\in B\cap C$, that is $(x,y)\in A\times(B\cap C)$. Both inclusions hold, so the sets are equal.`],
            rubric: [R`Takes a general element of the product as an ordered pair $(x,y)$`, R`Proves both inclusions, or writes a genuine chain of “iff”`, R`Each step uses a definition ($\times$ or $\cap$), not a picture`, R`Concludes equality from the two inclusions`],
          },
        },
        {
          lv: 3, q: R`Write a proof: $A\subseteq B$ if and only if $\mathcal P(A)\subseteq\mathcal P(B)$.`,
          proof: {
            model: [R`($\Rightarrow$) Assume $A\subseteq B$ and let $S\in\mathcal P(A)$, so $S\subseteq A$.`, R`If $x\in S$ then $x\in A$, hence $x\in B$. So $S\subseteq B$, that is $S\in\mathcal P(B)$.`, R`($\Leftarrow$) Assume $\mathcal P(A)\subseteq\mathcal P(B)$. Since $A\subseteq A$, we have $A\in\mathcal P(A)$.`, R`Hence $A\in\mathcal P(B)$, which says $A\subseteq B$.`],
            rubric: [R`Proves both directions and labels them`, R`Takes an arbitrary $S\in\mathcal P(A)$ in the forward direction and translates it to $S\subseteq A$`, R`Uses $A\in\mathcal P(A)$ (or singletons $\{x\}$) for the backward direction`, R`Doesn't confuse $\in$ with $\subseteq$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    relations: {
      guide: {
        ideas: [
          R`A relation on $A$ is a subset $R\subseteq A\times A$. Write $aRb$ for $(a,b)\in R$.`,
          R`**Reflexive**: $aRa$ for all $a$. **Symmetric**: $aRb\Rightarrow bRa$. **Transitive**: $aRb$ and $bRc\Rightarrow aRc$. **Antisymmetric**: $aRb$ and $bRa\Rightarrow a=b$.`,
          R`An **equivalence relation** is reflexive, symmetric and transitive. A **partial order** is reflexive, antisymmetric and transitive.`,
          R`The classes $[a]=\{x:xRa\}$ of an equivalence relation **partition** $A$: they cover $A$, and two classes are equal or disjoint. Every partition arises this way.`,
          R`A function on classes is **well defined** if its value doesn't depend on the representative: $[a]=[a']$ must give $f([a])=f([a'])$.`,
        ],
        approach: [
          R`Check each property on its own. One failing pair or triple disproves it.`,
          R`In a diagram: reflexive = a loop at every vertex, symmetric = every arrow has a return arrow, transitive = every two-step path has a shortcut.`,
          R`For transitivity, remember $c=a$ is allowed: $aRb$ and $bRa$ force $aRa$.`,
          R`To describe $[a]$, solve $xRa$ for $x$.`,
        ],
        ex: {
          q: R`On $\Z$ let $aRb$ mean $4\mid a-b$. Show $R$ is an equivalence relation and find $[3]$.`,
          s: [R`Reflexive: $4\mid0$. Symmetric: if $a-b=4k$ then $b-a=4(-k)$.`, R`Transitive: if $a-b=4k$ and $b-c=4m$, adding gives $a-c=4(k+m)$.`, R`$xR3$ iff $x=3+4k$.`],
          a: R`$[3]=\{\dots,-5,-1,3,7,11,\dots\}$`,
        },
        traps: [
          R`Antisymmetric is not “not symmetric”. Equality is both, and a relation can be neither.`,
          R`Symmetric and transitive don't give reflexive: an element related to nothing satisfies both.`,
          R`A property can hold because nothing tests it: with no pairs $aRb$, $bRc$ at all, $R$ is transitive.`,
        ],
        fig: fig.draw(320, 170, [
          P.ellipse(160, 85, 150, 76, { c: 0 }), P.line(112, 13, 92, 152, { c: 1, w: 1.6 }), P.line(214, 14, 232, 152, { c: 1, w: 1.6 }),
          P.dot(52, 62, "0"), P.dot(74, 98, "3"), P.dot(50, 112, "6"), P.dot(142, 52, "1"), P.dot(172, 88, "4"), P.dot(142, 126, "7"), P.dot(250, 52, "2"), P.dot(274, 88, "5"), P.dot(250, 122, "8"),
        ], "Nine numbers split into three classes mod 3"),
        figcap: R`Congruence mod $3$ splits $\{0,\dots,8\}$ into three classes.`,
      },
      qs: [
        (r) => {
          const N = [0, 1, 2, 3];
          let M, t, g = 0;
          const kind = r.int(0, 4);
          do {
            M = N.map(() => N.map(() => r.bool(0.25)));
            if (kind === 0) { const c = N.map(() => r.int(0, 1)); M = N.map((i) => N.map((j) => c[i] === c[j])); }
            if (kind === 1 || kind === 3) N.forEach((i) => { M[i][i] = true; });
            if (kind === 2) N.forEach((i) => N.forEach((j) => { if (j < i) M[i][j] = M[j][i]; }));
            if (kind === 3 || kind === 4) { N.forEach((i) => N.forEach((j) => { if (j < i) M[i][j] = false; })); for (const k of N) for (const i of N) for (const j of N) if (M[i][k] && M[k][j]) M[i][j] = true; }
            const bad = { tr: null };
            for (const a of N) for (const b of N) for (const c of N) if (!bad.tr && M[a][b] && M[b][c] && !M[a][c]) bad.tr = [a, b, c];
            t = { re: N.find((a) => !M[a][a]), sy: N.flatMap((a) => N.map((b) => [a, b])).find(([a, b]) => M[a][b] && !M[b][a]), an: N.flatMap((a) => N.map((b) => [a, b])).find(([a, b]) => a !== b && M[a][b] && M[b][a]), tr: bad.tr };
          } while (++g < 400 && ((t.re !== undefined && t.sy && t.an && t.tr) || M.flat().filter(Boolean).length < 4 || M.flat().filter(Boolean).length > 12));
          const nodes = { a: [0.12, 0.22], b: [0.88, 0.22], c: [0.12, 0.95], d: [0.88, 0.95] }, nm = "abcd", E = [];
          N.forEach((i) => N.forEach((j) => { if (M[i][j]) E.push([nm[i], nm[j]]); }));
          return {
            q: R`An arrow from $x$ to $y$ means $xRy$. Which properties does this relation on $\{a,b,c,d\}$ have?`, fig: fig.graph(nodes, E, { directed: true, alt: "Relation: " + E.map((e) => e.join("→")).join(", ") }),
            multi: [["Reflexive", t.re === undefined], ["Symmetric", !t.sy], ["Antisymmetric", !t.an], ["Transitive", !t.tr]],
            hint: R`Loops, return arrows, two-way pairs, shortcuts: check them one at a time.`,
            why: [t.re === undefined ? R`Reflexive: every vertex has a loop.` : R`Not reflexive: there is no loop at $${nm[t.re]}$.`, t.sy ? R`Not symmetric: $${nm[t.sy[0]]}\to ${nm[t.sy[1]]}$ has no return arrow.` : R`Symmetric: every arrow has a return arrow.`, t.an ? R`Not antisymmetric: $${nm[t.an[0]]}$ and $${nm[t.an[1]]}$ point at each other but are different.` : R`Antisymmetric: no two different vertices point at each other.`, t.tr ? R`Not transitive: $${nm[t.tr[0]]}\to ${nm[t.tr[1]]}\to ${nm[t.tr[2]]}$ but there is no arrow $${nm[t.tr[0]]}\to ${nm[t.tr[2]]}$.` : R`Transitive: every two-step path has its shortcut.`],
          };
        },
        (r) => {
          const n = r.int(3, 9), a = r.int(-20, 40), lo = r.int(-10, 0), hi = lo + n * 3 + r.int(0, 3), S = range(lo, hi).filter((x) => (x - a) % n === 0);
          const m = f.mod(a, n), T = [];
          for (let x = m - 10 * n; x <= hi; x += n) if (x >= lo) T.push(x);
          return { q: R`For congruence mod $${n}$ on $\Z$, list all elements $x$ of the class $[${a}]$ with $${lo}\le x\le${hi}$.`, set: S, v: T, hint: R`$x\in[${a}]$ means $x-${f.par(a)}$ is a multiple of $${n}$.`, why: [R`$[${a}]=\{${a}+${n}k:k\in\Z\}$. Reduced, $${a}\equiv${m}\pmod{${n}}$.`, R`Step by $${n}$ from $${m}$ in both directions and keep what lies in $[${lo},${hi}]$: $${S.join(",\\,")}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Which of these are equivalence relations?`, hint: R`Look for the property most likely to fail, usually transitivity.`,
          ...some(r, [
            [R`On $\R$: $x\sim y$ iff $|x-y|\le1$`, false, R`$|x-y|\le1$ is not transitive: $0\sim1$ and $1\sim2$ but $0\not\sim2$.`],
            [R`On $\R$: $x\sim y$ iff $x-y\in\Z$`, true, R`$x-y\in\Z$: $0$ is an integer, negatives and sums of integers are integers. Equivalence.`],
            [R`On $\Z$: $a\sim b$ iff $ab\ge0$`, false, R`$ab\ge0$ is not transitive: $-1\sim0$ and $0\sim1$ but $-1\not\sim1$.`],
            [R`On $\Z\setminus\{0\}$: $a\sim b$ iff $ab>0$`, true, R`$ab>0$ on nonzero integers means “same sign”, which is an equivalence with two classes.`],
            [R`On $\N$: $a\sim b$ iff $a\mid b$`, false, R`$a\mid b$ is not symmetric: $1\mid2$ but $2\nmid1$. It is a partial order.`],
            [R`On $\R^2$: $p\sim q$ iff $p,q$ are the same distance from the origin`, true, R`“Same distance from the origin” is an equivalence. The classes are circles centred at the origin, and the origin itself.`],
            [R`On $\Z$: $a\sim b$ iff $a^2\equiv b^2\pmod 5$`, true, R`$a^2\equiv b^2$ mod $5$ says a function ($a\mapsto a^2$ mod $5$) has equal values at $a$ and $b$. Such relations are always equivalences.`],
            [R`On $\Z$: $a\sim b$ iff $a+b$ is odd`, false, R`“$a+b$ odd” is not reflexive: $a+a=2a$ is even.`],
            [R`On $\Z$: $a\sim b$ iff $a+b$ is even`, true, R`“$a+b$ even” means $a,b$ have the same parity, an equivalence with two classes.`],
          ]),
        }),
        (r) => {
          const n = r.int(2, 4), c = r.pick([
            ["reflexive", n * (n - 1), 0, R`The $${n}$ loops are forced. Each of the other $${n}^2-${n}=${n * n - n}$ pairs is in or out: $2^{${n * n - n}}$.`, (M) => M.every((w, i) => w[i])],
            ["symmetric", (n * (n + 1)) / 2, 0, R`The $${n}$ loops are free. For each of the $\binom{${n}}2=${(n * (n - 1)) / 2}$ unordered pairs, both arrows are in or both out. That is $2^{${(n * (n + 1)) / 2}}$.`, (M) => M.every((w, i) => w.every((x, j) => x === M[j][i]))],
            ["both reflexive and symmetric", (n * (n - 1)) / 2, 0, R`The loops are forced, and each of the $\binom{${n}}2=${(n * (n - 1)) / 2}$ unordered pairs is in (both ways) or out: $2^{${(n * (n - 1)) / 2}}$.`, (M) => M.every((w, i) => w[i] && w.every((x, j) => x === M[j][i]))],
            ["antisymmetric", n, (n * (n - 1)) / 2, R`The $${n}$ loops are free: $2^{${n}}$. Each of the $\binom{${n}}2=${(n * (n - 1)) / 2}$ unordered pairs has three choices (neither, or one direction): $3^{${(n * (n - 1)) / 2}}$.`, (M) => M.every((w, i) => w.every((x, j) => i === j || !(x && M[j][i])))],
          ]), A = 2 ** c[1] * 3 ** c[2];
          let cnt;
          if (n < 4) { cnt = 0; for (let m = 0; m < 1 << (n * n); m++) { const M = range(0, n - 1).map((i) => range(0, n - 1).map((j) => !!((m >> (i * n + j)) & 1))); if (c[4](M)) cnt++; } }
          return { lv: 2, q: R`How many relations on a set with $${n}$ elements are ${c[0]}?`, a: A, v: cnt, form: "any", hint: R`A relation is a choice, for each of the $${n * n}$ ordered pairs, of in or out. Which choices are tied or forced?`, why: [R`There are $${n * n}$ ordered pairs: $${n}$ of the form $(a,a)$ and $${n * n - n}$ others.`, c[3], R`Total: $${A}$.`] };
        },
        (r) => {
          let a, b;
          do { a = r.int(4, 24); b = r.int(4, 24); } while (f.gcd(a, b) === 1 || a % b === 0);
          const g = f.gcd(a, b), K = b / g;
          let v = 1;
          const good = (k) => { for (let x = 0; x < a; x++) if ((k * (x + a) - k * x) % b) return false; return true; };
          while (!good(v)) v++;
          return {
            lv: 2, q: R`Find the smallest positive integer $k$ for which the rule $\varphi([x]_{${a}})=[kx]_{${b}}$ is a well-defined function $\Z/${a}\to\Z/${b}$.`, a: K, v,
            hint: R`$x$ and $x+${a}$ name the same class, so they must get the same value.`,
            why: [R`$[x]=[x+${a}]$ in $\Z/${a}$, so we need $k(x+${a})\equiv kx\pmod{${b}}$, that is $${b}\mid${a}k$.`, R`Since $\gcd(${a},${b})=${g}$, this says $${K}\mid${a / g}k$ with $${K}$ and $${a / g}$ coprime, so $${K}\mid k$.`, R`The smallest is $k=${K}$. Check: $${a}\cdot${K}=${a * K}=${b}\cdot${(a * K) / b}$.`],
          };
        },
        (r) => {
          const p = range(1, r.int(2, 4)).map(() => r.int(1, 5)), n = p.reduce((x, y) => x + y, 0), lab = p.flatMap((s, i) => Array(s).fill(i));
          let cnt = 0;
          lab.forEach((x) => lab.forEach((y) => { if (x === y) cnt++; }));
          const A = p.reduce((s, x) => s + x * x, 0);
          return { lv: 2, q: R`An equivalence relation $R$ on a set of $${n}$ elements has classes of sizes $${p.join(",\\ ")}$. How many ordered pairs are in $R$?`, a: A, v: cnt, hint: R`$(x,y)\in R$ exactly when $x$ and $y$ are in the same class.`, why: [R`A class of size $s$ contributes every ordered pair of its elements: $s^2$ pairs.`, R`Add: $${p.map((x) => x + "^2").join("+")}=${A}$.`] };
        },
        {
          lv: 2, q: R`Order this proof: for an equivalence relation $\sim$, if $[a]\cap[b]\neq\varnothing$, then $[a]\subseteq[b]$. (Swapping roles then gives $[a]=[b]$.)`,
          order: [R`Choose $c\in[a]\cap[b]$, so $c\sim a$ and $c\sim b$.`, R`By symmetry $c\sim a$ gives $a\sim c$.`, R`From $a\sim c$ and $c\sim b$, transitivity gives $a\sim b$.`, R`Now let $x\in[a]$. Then $x\sim a$ and $a\sim b$, so $x\sim b$, that is $x\in[b]$.`, R`Since $x$ was an arbitrary element of $[a]$, $[a]\subseteq[b]$.`],
          why: [R`The common element $c$ is the only information you start with, and it links $a$ to $b$.`, R`Once $a\sim b$ is known, any $x\sim a$ can be carried over to $b$.`, R`Note where symmetry and transitivity are used. Without them classes could overlap partly.`],
        },
        {
          lv: 2, q: R`Claim: a symmetric and transitive relation $R$ on $A$ is reflexive. Which step is the first to fail?`,
          mc: [R`1. Let $a\in A$. Take some $b\in A$ with $aRb$.`, R`2. By symmetry, $bRa$.`, R`3. From $aRb$ and $bRa$, transitivity gives $aRa$.`, R`4. Since $a$ was arbitrary, $R$ is reflexive.`], keep: true, ans: 0,
          hint: R`Try the empty relation.`,
          why: [R`Step 1 assumes every $a$ is related to something. Nothing guarantees that such a $b$ exists.`, R`Steps 2 to 4 are fine once such a $b$ exists.`, R`Counterexample: on $\{1,2\}$ take $R=\{(1,1)\}$. It is symmetric and transitive, but $2$ is related to nothing, so $(2,2)\notin R$.`],
        },
        (r) => {
          const bell = (n) => { const B = [1]; for (let i = 0; i < n; i++) B.push(range(0, i).reduce((s, k) => s + f.binom(i, k) * B[k], 0)); return B; };
          const n = r.int(3, 6), k = r.int(2, n - 1), S = (a, b) => (a === 0 && b === 0 ? 1 : a === 0 || b === 0 ? 0 : b * S(a - 1, b) + S(a - 1, b - 1));
          const cnt = (want) => { let c = 0; const go = (i, m) => { if (i === n) { if (!want || m === want) c++; return; } for (let j = 0; j <= m; j++) go(i + 1, Math.max(m, j + 1)); }; go(0, 0); return c; };
          const all = r.bool(0.4), B = bell(n);
          return all
            ? { lv: 3, q: R`How many different equivalence relations are there on a set with $${n}$ elements?`, a: B[n], v: cnt(0), hint: R`Count partitions. Condition on how many elements are **not** in the block of the last element.`, why: [R`Equivalence relations correspond to partitions. Let $B_n$ be the number of partitions of $n$ elements.`, R`If $j$ elements are outside the last element's block, choose them in $\binom{n-1}j$ ways and partition them in $B_j$ ways: $B_n=\sum_j\binom{n-1}jB_j$.`, R`From $B_0=1$: $B_1,\dots,B_{${n}}=${B.slice(1).join(",\\,")}$. The answer is $${B[n]}$.`] }
            : { lv: 3, q: R`How many equivalence relations on a set with $${n}$ elements have exactly $${k}$ classes?`, a: S(n, k), v: cnt(k), hint: R`Count partitions into $${k}$ blocks. Where can the last element go?`, why: [R`Count partitions of $${n}$ elements into $${k}$ blocks, $S(${n},${k})$. The last element is alone, or joins one of $${k}$ blocks: $S(n,k)=S(n-1,k-1)+k\,S(n-1,k)$.`, R`Here $S(${n - 1},${k - 1})=${S(n - 1, k - 1)}$ and $S(${n - 1},${k})=${S(n - 1, k)}$.`, R`So $S(${n},${k})=${S(n - 1, k - 1)}+${k}\cdot${S(n - 1, k)}=${S(n, k)}$.`] };
        },
        {
          lv: 3, q: R`On $\Z\times(\Z\setminus\{0\})$ define $(a,b)\sim(c,d)$ iff $ad=bc$. Write a proof that $\sim$ is an equivalence relation.`,
          hint: R`For transitivity, multiply the two equations suitably and cancel something you know is nonzero.`,
          proof: {
            model: [R`Reflexive: $ab=ba$, so $(a,b)\sim(a,b)$. Symmetric: if $ad=bc$ then $cb=da$, so $(c,d)\sim(a,b)$.`, R`Transitive: let $(a,b)\sim(c,d)$ and $(c,d)\sim(e,f)$, so $ad=bc$ and $cf=de$.`, R`Then $adf=bcf=b(cf)=bde$, so $d(af-be)=0$.`, R`Since $d\ne0$, $af=be$, that is $(a,b)\sim(e,f)$. (The classes are the fractions $\frac ab$.)`],
            rubric: [R`Checks all three properties`, R`Writes both hypotheses and the goal $af=be$ for transitivity`, R`Cancels $d$ and says this is allowed because $d\ne0$`, R`Never divides by $c$, which may be $0$, or uses fractions as if they were already defined`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    functionsp: {
      guide: {
        ideas: [
          R`$f:A\to B$ is **injective** if $f(x)=f(y)\Rightarrow x=y$, **surjective** if every $b\in B$ is $f(a)$ for some $a\in A$, and **bijective** if both. Bijections are the functions with an inverse.`,
          R`Image $f(S)=\{f(x):x\in S\}$. Preimage $f^{-1}(T)=\{x:f(x)\in T\}$, defined even when $f$ has no inverse. Preimages respect $\cup,\cap$ and complements. Images respect only $\cup$.`,
          R`$|A|=|B|$ means there is a bijection $A\to B$. A set is **countable** if it is finite or can be listed $a_1,a_2,\dots$`,
          R`Countable: $\Z$, $\Q$, $\N\times\N$, countable unions of countable sets. Uncountable: $\R$, $(0,1)$, $\mathcal P(\N)$, infinite $0$-$1$ sequences.`,
          R`**Cantor**: no function $A\to\mathcal P(A)$ is onto. **Schroder-Bernstein**: injections both ways give a bijection.`,
        ],
        approach: [
          R`Injective: assume $f(x)=f(y)$ and solve to $x=y$. To disprove, find two inputs with one output.`,
          R`Surjective: take an arbitrary $b$, solve $f(a)=b$, and check $a\in A$. To disprove, find a $b$ that is missed.`,
          R`The domain and codomain are part of the function. $x^2$ is injective on $[0,\infty)$ and not on $\R$.`,
          R`For countability, look for a listing, or an injection into a known countable set. For uncountability, use a diagonal argument or a bijection with a known uncountable set.`,
        ],
        ex: {
          q: R`Show $f:\R\setminus\{1\}\to\R\setminus\{2\}$, $f(x)=\frac{2x}{x-1}$, is a bijection.`,
          s: [R`Solve $y=\frac{2x}{x-1}$: $yx-y=2x$, so $x(y-2)=y$ and $x=\frac y{y-2}$ for $y\ne2$.`, R`Exactly one $x$ for each $y\neq2$. It is never $1$, since $\frac y{y-2}=1$ would need $0=-2$.`, R`So every $y\ne2$ is hit exactly once.`],
          a: R`Bijective, with $f^{-1}(y)=\frac y{y-2}$`,
        },
        traps: [
          R`$f^{-1}(T)$ doesn't require an inverse function.`,
          R`$f(S\cap T)$ can be smaller than $f(S)\cap f(T)$ when $f$ is not injective.`,
          R`An infinite set can have the same size as a proper subset: $n\mapsto2n$ pairs $\N$ with the even numbers.`,
        ],
        fig: fig.draw(320, 180, [
          ...[0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].filter((j) => i + j < 4).map((j) => P.dot(60 + 60 * i, 24 + 42 * j, "(" + (i + 1) + "," + (j + 1) + ")", { c: 1, dx: 20, dy: -9 }))),
          ...[1, 2, 3].map((s) => P.arrow(60, 24 + 42 * s, 60 + 60 * s, 24, { c: 2, w: 1.4, dash: true })),
        ], "Diagonals listing pairs of natural numbers"),
        figcap: R`Walking the diagonals lists $\N\times\N$, so it is countable.`,
      },
      qs: [
        (r) => {
          const k = r.int(0, 3), A = k === 0 ? r.int(3, 4) : k === 1 ? r.int(2, 3) : k === 2 ? r.int(4, 5) : r.int(3, 4);
          const B = k === 0 ? A : k === 1 ? A + r.int(1, 2) : k === 2 ? A - 1 : A + r.int(-1, 1);
          let g, inj, sur, n = 0;
          do { g = range(1, A).map(() => r.int(0, B - 1)); inj = new Set(g).size === A; sur = new Set(g).size === B; } while (++n < 2000 && !(inj === (k === 0 || k === 1) && sur === (k === 0 || k === 2)));
          const nm = "pqrst".split(""), dup = g.findIndex((x, i) => g.indexOf(x) < i), miss = range(0, B - 1).find((j) => !g.includes(j));
          return {
            q: R`The diagram shows a function $f$ from the left set to the right set. Which describes it?`, fig: mapfig(range(1, A), nm.slice(0, B), g), mc: ["Injective and surjective", "Injective, not surjective", "Surjective, not injective", "Neither"], keep: true, ans: inj && sur ? 0 : inj ? 1 : sur ? 2 : 3,
            hint: R`Injective: no two arrows end at the same point. Surjective: every right-hand point is hit.`,
            why: [inj ? R`No two arrows end at the same point, so $f$ is injective.` : R`$f(${g.indexOf(g[dup]) + 1})=f(${dup + 1})=${nm[g[dup]]}$, so $f$ is not injective.`, sur ? R`Every point on the right is hit, so $f$ is surjective.` : R`Nothing maps to $${nm[miss]}$, so $f$ is not surjective.`],
          };
        },
        (r) => {
          let a, b, d;
          do { a = r.nz(-5, 6); b = r.nz(-7, 7); d = r.nz(-6, 6); } while (a * d - b === 0);
          const A = `(${f.polyA([-d, b])})/(x-(${a}))`, F = (x) => (a * x + b) / (x + d);
          return {
            lv: 2, q: R`$f(x)=\dfrac{${f.poly([a, b])}}{${f.poly([1, d])}}$ is a bijection from $\R\setminus\{${-d}\}$ to $\R\setminus\{${a}\}$. Find $f^{-1}(x)$.`, a: A, show: R`$\dfrac{${f.poly([-d, b])}}{${f.poly([1, -a])}}$`, v: [0.37, 1.31, 7.7].every((x) => Math.abs(F(MQ.val(A, { x })) - x) < 1e-8),
            hint: R`Set $y=f(x)$ and solve for $x$.`,
            why: [R`$y(${f.poly([1, d])})=${f.poly([a, b])}$, so $${f.lc([1, d], ['xy', 'y'])}=${f.poly([a, b])}$.`, R`Collect $x$: $x(y${f.sg(-a)})=${f.lc([-d, b], ["y", ""])}$.`, R`Divide, allowed as $y\neq${a}$, and rename: $f^{-1}(x)=\dfrac{${f.poly([-d, b])}}{${f.poly([1, -a])}}$.`],
          };
        },
        (r) => {
          const m = r.int(2, 5), n = r.int(2, 5), k = r.pick(["injective", "surjective"]);
          const M = k === "injective" ? Math.min(m, n) : Math.max(m, n), N = k === "injective" ? Math.max(m, n) : Math.min(m, n);
          let cnt = 0;
          for (let i = 0; i < N ** M; i++) { let x = i; const s = new Set(); for (let j = 0; j < M; j++) { s.add(x % N); x = Math.floor(x / N); } if (s.size === (k === "injective" ? M : N)) cnt++; }
          const inj = range(0, M - 1).reduce((p, i) => p * (N - i), 1), sur = range(0, N).reduce((s, j) => s + (j % 2 ? -1 : 1) * f.binom(N, j) * (N - j) ** M, 0);
          return {
            lv: 2, q: R`How many ${k} functions are there from a set with $${M}$ elements to a set with $${N}$ elements?`, a: k === "injective" ? inj : sur, v: cnt, form: "any",
            hint: k === "injective" ? R`Choose the values one input at a time, never repeating one.` : R`Start from all $${N}^{${M}}$ functions and use inclusion-exclusion on the missed outputs.`,
            why: k === "injective" ? [R`The first input has $${N}$ choices, the next $${N - 1}$, and so on, because values can't repeat.`, R`$${range(0, M - 1).map((i) => N - i).join(R`\cdot`)}=${inj}$.`] : [R`All functions: $${N}^{${M}}=${N ** M}$. Remove those missing at least one output, by inclusion-exclusion.`, R`$\sum_{j=0}^{${N}}(-1)^j\binom{${N}}j(${N}-j)^{${M}}=${range(0, N - 1).map((j) => (j ? (j % 2 ? "-" : "+") : "") + f.binom(N, j) * (N - j) ** M).join("")}$.`, R`That is $${sur}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 5), b = r.int(1, 5), c = r.int(1, 4), d = c + r.int(1, 5), k = r.int(-3, 3), pre = r.bool(0.5);
          return pre
            ? { lv: 2, q: R`Let $f:\R\to\R$, $f(x)=x^2${k ? f.sg(k) : ""}$. Find the preimage $f^{-1}\big(\left[${k - c},\,${k + d * d}\right)\big)$.`, iv: `(${-d},${d})`, hint: R`Solve $${k - c}\le x^2${k ? f.sg(k) : ""}<${k + d * d}$.`, why: [R`$x$ is in the preimage iff $${k - c}\le x^2${k ? f.sg(k) : ""}<${k + d * d}$, that is $-${c}\le x^2<${d * d}$.`, R`The left inequality always holds. The right one says $|x|<${d}$.`, R`So the preimage is $(${-d},${d})$. No inverse function was needed.`] }
            : { lv: 2, q: R`Let $f:\R\to\R$, $f(x)=x^2${k ? f.sg(k) : ""}$. Find the image $f\big((${-a},\,${b}]\big)$.`, iv: a > b ? `[${k},${k + a * a})` : `[${k},${k + b * b}]`, hint: R`$0$ is inside the interval, so don't just plug in the endpoints.`, why: [R`On $(${-a},${b}]$ the smallest value of $x^2$ is $0$, at $x=0$.`, a > b ? R`$x^2$ gets close to $${a * a}$ as $x\to${-a}$, but $${-a}$ is excluded, and $${b}^2=${b * b}<${a * a}$. So $x^2$ fills $[0,${a * a})$.` : R`The largest value is $${b}^2=${b * b}$, reached at $x=${b}$, and values near $${-a}$ stay below it. So $x^2$ fills $[0,${b * b}]$.`, k ? R`Shift by $${k}$: $${a > b ? `[${k},${k + a * a})` : `[${k},${k + b * b}]`}$.` : R`So the image is $${a > b ? `[0,${a * a})` : `[0,${b * b}]`}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Let $f:A\to B$ and $g:B\to C$. Select the statements that are always true.`, hint: R`Try $A=\{1\}$, $B=\{1,2\}$, $C=\{1\}$.`,
          ...some(r, [
            [R`If $g\circ f$ is injective, then $f$ is injective`, true, R`If $f(x)=f(y)$, then $g(f(x))=g(f(y))$, so $x=y$ when $g\circ f$ is injective. So $f$ is injective.`],
            [R`If $g\circ f$ is injective, then $g$ is injective`, false, R`$g\circ f$ injective doesn't make $g$ injective: with $A=\{1\}$, $B=\{1,2\}$, $C=\{1\}$, $g$ sends both points to $1$.`],
            [R`If $g\circ f$ is surjective, then $g$ is surjective`, true, R`Each $c=g(f(a))$ is $g$ of something in $B$, so $g$ is surjective when $g\circ f$ is.`],
            [R`If $g\circ f$ is surjective, then $f$ is surjective`, false, R`$g\circ f$ surjective doesn't make $f$ surjective: with $A=\{1\}$, $B=\{1,2\}$, $C=\{1\}$, $f$ misses a point of $B$.`],
            [R`$f(S\cap T)=f(S)\cap f(T)$ for all $S,T\subseteq A$`, false, R`$f(S\cap T)=f(S)\cap f(T)$ fails for $f(x)=x^2$, $S=\{1\}$, $T=\{-1\}$: the left is $\varnothing$, the right is $\{1\}$.`],
            [R`$f(S\cup T)=f(S)\cup f(T)$ for all $S,T\subseteq A$`, true, R`$y\in f(S\cup T)$ iff $y=f(x)$ with $x\in S$ or $x\in T$ iff $y\in f(S)\cup f(T)$.`],
            [R`$f^{-1}(U\cap V)=f^{-1}(U)\cap f^{-1}(V)$ for all $U,V\subseteq B$`, true, R`$f(x)\in U\cap V$ iff $f(x)\in U$ and $f(x)\in V$, so preimages respect intersections.`],
            [R`$f^{-1}(f(S))=S$ for all $S\subseteq A$`, false, R`$f^{-1}(f(S))\supseteq S$ can be larger: for $x^2$ and $S=\{1\}$ it is $\{1,-1\}$.`],
          ]),
        }),
        (r) => {
          const a = r.int(2, 12), b = r.int(2, 12), s = a + b;
          let pos = 0, done = false;
          for (let t = 2; !done; t++) for (let x = 1; x < t; x++) { pos++; if (x === a && t - x === b) { done = true; break; } }
          return {
            lv: 2, q: R`List $\N\times\N$ by diagonals of constant sum, with the first coordinate increasing: $(1,1),\,(1,2),(2,1),\,(1,3),(2,2),(3,1),\,\dots$ In what position does $(${a},${b})$ appear?`, a: ((s - 2) * (s - 1)) / 2 + a, v: pos,
            hint: R`The diagonal $x+y=s$ has $s-1$ pairs. Count all the earlier diagonals first.`,
            why: [R`$(${a},${b})$ lies on the diagonal with sum $${s}$. The earlier diagonals have $1,2,\dots,${s - 2}$ pairs.`, R`Together that is $\frac{${s - 2}\cdot${s - 1}}2=${((s - 2) * (s - 1)) / 2}$ pairs.`, R`On its own diagonal it is number $${a}$, so its position is $${((s - 2) * (s - 1)) / 2}+${a}=${((s - 2) * (s - 1)) / 2 + a}$. Every pair gets a finite position, so $\N\times\N$ is countable.`],
          };
        },
        (r) => ({
          lv: 2, q: R`Select the countable sets.`, hint: R`Can its elements be described by finitely many integers or symbols?`,
          ...some(r, [
            [R`$\Q$`, true, R`$\Q$ is countable: each rational is a pair of integers.`],
            [R`The irrational numbers`, false, R`If the irrationals were countable, $\R$ would be a union of two countable sets. So they are uncountable.`],
            [R`All finite subsets of $\N$`, true, R`The finite subsets of $\N$ are countable: subsets of $\{1,\dots,n\}$ are finite in number, so it is a countable union of finite sets.`],
            [R`All subsets of $\N$`, false, R`$\mathcal P(\N)$ is uncountable by Cantor's theorem.`],
            [R`All polynomials with integer coefficients`, true, R`Integer polynomials are countable: for each degree they match tuples of integers, and there are countably many degrees.`],
            [R`All functions $\N\to\{0,1\}$`, false, R`Functions $\N\to\{0,1\}$ are infinite $0$-$1$ sequences, uncountable by the diagonal argument.`],
            [R`All functions $\{0,1\}\to\N$`, true, R`A function $\{0,1\}\to\N$ is a pair of natural numbers, so there are countably many.`],
            [R`The interval $(0,\,0.001)$`, false, R`$(0,\,0.001)$ is in bijection with $(0,1)$ by scaling, so it is uncountable.`],
            [R`Any set of disjoint open intervals in $\R$`, true, R`Disjoint open intervals: pick a rational in each. Different intervals get different rationals, so there are countably many.`],
          ]),
        }),
        {
          lv: 3, q: R`Order this proof of Cantor's theorem: no function $f:A\to\mathcal P(A)$ is surjective.`,
          order: [R`Suppose $f:A\to\mathcal P(A)$ is surjective.`, R`Define $D=\{x\in A:x\notin f(x)\}$, a subset of $A$.`, R`Since $f$ is onto, there is $d\in A$ with $f(d)=D$.`, R`By the definition of $D$: $d\in D$ if and only if $d\notin f(d)$.`, R`But $f(d)=D$, so $d\in D$ if and only if $d\notin D$, which is impossible.`],
          why: [R`$D$ can be defined as soon as $f$ is given. Surjectivity is then applied to this particular set, producing $d$.`, R`Asking whether $d\in D$ gives an answer that contradicts itself.`, R`With $A=\N$ this is the diagonal argument: $D$ disagrees with the $n$th listed set about the number $n$.`],
        },
        {
          lv: 3, q: R`Claim: $(0,1)\cap\Q$ is uncountable, by Cantor's diagonal argument. Which step is the first to fail?`,
          mc: [R`1. Suppose the rationals in $(0,1)$ are listed $q_1,q_2,\dots$, and write out their decimals.`, R`2. Build $x\in(0,1)$ whose $n$th digit is $5$ if the $n$th digit of $q_n$ isn't $5$, and $6$ if it is.`, R`3. Then $x$ differs from each $q_n$ in the $n$th digit, so $x$ is not on the list.`, R`4. So a rational number in $(0,1)$ is missing from the list, a contradiction.`], keep: true, ans: 3,
          hint: R`What do we know about the number $x$ that was built?`,
          why: [R`Steps 1 to 3 are right: $x$ is a real number not on the list (digits $5$ and $6$ avoid the $0.4999\ldots$ problem).`, R`Step 4 says the missing number is **rational**. Nothing makes the digits of $x$ repeat. Being off the list of all rationals, $x$ must be irrational.`, R`A missing irrational contradicts nothing. The argument works only for sets, like $(0,1)$, that contain every number the diagonal can build.`],
        },
        {
          lv: 3, q: R`Let $f:A\to B$ and $g:B\to A$ satisfy $g(f(a))=a$ for all $a\in A$. Write a proof that $f$ is injective and $g$ is surjective, and give an example where $f$ is not surjective.`,
          proof: {
            model: [R`Injective: suppose $f(x)=f(y)$ with $x,y\in A$. Applying $g$, $x=g(f(x))=g(f(y))=y$.`, R`Surjective: let $a\in A$. Then $b=f(a)\in B$ satisfies $g(b)=g(f(a))=a$, so $a$ is in the image of $g$.`, R`Example: $A=\{1\}$, $B=\{1,2\}$, $f(1)=1$, $g(1)=g(2)=1$.`, R`Then $g(f(1))=1$ holds, but $2$ is not in the image of $f$.`],
            rubric: [R`Starts injectivity from $f(x)=f(y)$ and applies $g$`, R`Starts surjectivity from an arbitrary $a\in A$ and exhibits the preimage $f(a)$`, R`Does not assume that $f$ or $g$ is invertible`, R`The example is explicit and the condition $g\circ f=\mathrm{id}$ is checked`],
          },
        },
      ],
    },
  });
})();
