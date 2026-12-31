/* Fractions and decimals */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* ---------- helpers ---------- */
  const F = (n, d) => R`\frac{${n}}{${d}}`; // not reduced
  const lcm = f.lcm, gcd = f.gcd;
  const mix = (n, d) => { const w = Math.floor(n / d), m = n % d; return m ? (w ? w : "") + f.frac(m, d) : String(w); };
  const mixRaw = (w, n, d) => `${w}${F(n, d)}`;
  const dec = (n, k) => { const neg = n < 0, s = String(Math.abs(n)).padStart(k + 1, "0"), o = k ? s.slice(0, -k) + "." + s.slice(-k) : s; return (neg ? "-" : "") + o; }; // fixed places
  const trim = (s) => (s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s);
  const D = (n, k) => trim(dec(n, k));
  const simp = (n, d) => (gcd(n, d) > 1 ? R` Simplify: $${F(n, d)}=${f.frac(n, d)}$.` : "");
  const NAMES = ["Ana", "Ben", "Cleo", "Dev", "Ella", "Finn", "Gia", "Hugo", "Ivy", "Jack", "Kira", "Leo"];
  const ND = [R`\text{numerator}`, R`\text{denominator}`], WF = [R`\text{whole number}`, R`\text{fraction}`];
  /* unlabelled shaded bars; each item [n, d] may be more than one whole */
  const bars = (list, labels) => {
    const it = [];
    list.forEach(([n, d], i) => {
      const wh = Math.max(1, Math.ceil(n / d)), W = Math.min(250, (290 - (wh - 1) * 8) / wh), y = 6 + i * 42;
      for (let w = 0; w < wh; w++) for (let k = 0; k < d; k++) it.push(P.rect(6 + w * (W + 8) + (k * W) / d, y, W / d, 30, { c: 1 + (i % 2), w: 1.4, fill: w * d + k < n }));
      if (labels) it.push(P.text(wh > 1 ? 312 : 274, y + 16, labels[i], { size: 14 }));
    });
    return fig.draw(330, list.length * 42 + 2, it, "Fraction bars");
  };
  /* number line 0..max with each unit cut into d parts */
  const fline = (max, d, marks, small) => {
    const W = 340, X = (x) => 20 + (x / max) * 300, it = [P.line(8, 34, 332, 34, { w: 1.6 })];
    for (let k = 0; k <= max * d; k++) { const u = k % d === 0; it.push(P.line(X(k / d), u ? 25 : 29, X(k / d), u ? 43 : 39, { w: u ? 2 : 1.2 })); if (u) it.push(P.text(X(k / d), 54, k / d, { size: 13 })); else if (small) it.push(P.text(X(k / d), 52, k + "/" + d, { size: 10.5 })); }
    marks.forEach(([x, l]) => it.push(P.dot(X(x), 34, l, { c: 2, dx: 0, dy: -17, r: 5 })));
    return fig.draw(W, 64, it, "Number line from 0 to " + max);
  };
  /* unit square cut into d columns and q rows, a x p shaded twice */
  const square = (a, b, c, d) => {
    const S = 132, it = [];
    it.push(P.rect(10, 8, (S * a) / b, S, { c: 1, fill: true, w: 1 }), P.rect(10, 8, S, (S * c) / d, { c: 2, fill: true, w: 1 }));
    for (let i = 0; i <= b; i++) it.push(P.line(10 + (S * i) / b, 8, 10 + (S * i) / b, 8 + S, { w: 1.2 }));
    for (let j = 0; j <= d; j++) it.push(P.line(10, 8 + (S * j) / d, 10 + S, 8 + (S * j) / d, { w: 1.2 }));
    it.push(P.text(10 + (S * a) / b / 2, 8 + S + 14, a + "/" + b, { c: 1 }), P.text(10 + S + 22, 8 + (S * c) / d / 2, c + "/" + d, { c: 2 }));
    return fig.draw(190, S + 34, it, `${a}/${b} of ${c}/${d} as an overlap in a square`);
  };
  const proper = (r, dens) => { let n, d; do { d = r.pick(dens); n = r.int(1, d - 1); } while (gcd(n, d) > 1); return [n, d]; };

  MQ.add("fractions", {
    /* ------------------------------------------------------------------ */
    equiv: {
      guide: {
        ideas: [
          R`$\frac34$ means: cut a whole into $4$ equal parts and take $3$. The bottom (**denominator**) says how many parts make a whole. The top (**numerator**) says how many you have.`,
          R`**Equivalent** fractions are the same amount cut differently: $\frac12=\frac24=\frac36$.`,
          R`Multiplying or dividing the top **and** bottom by the same number (not $0$) doesn't change a fraction.`,
          R`A fraction is in **simplest form** (lowest terms) when no whole number bigger than $1$ divides both top and bottom.`,
          R`A fraction is also a division: $\frac{12}{4}=12\div4=3$.`,
        ],
        approach: [
          R`To fill in a missing number, find what the known top or bottom was multiplied (or divided) by. Do the same to the other.`,
          R`To simplify, divide top and bottom by a number that goes into both. Keep going until nothing does.`,
          R`Quick tests: both even, try $2$. Both end in $0$ or $5$, try $5$. Both digit sums divide by $3$, try $3$.`,
          R`To compare two fractions for equality, simplify both. They are equal if they end up the same.`,
        ],
        ex: [
          { q: R`Simplify $\frac{18}{24}$.`, s: [R`Both are even: $\frac{18\div2}{24\div2}=\frac{9}{12}$.`, R`Both divide by $3$: $\frac{9\div3}{12\div3}=\frac34$.`, R`Nothing bigger than $1$ goes into both $3$ and $4$, so stop.`], a: R`$\frac34$` },
          { q: R`Fill in the box: $\frac25=\frac{\square}{20}$.`, s: [R`$5\times4=20$, so the bottom was multiplied by $4$.`, R`Multiply the top by $4$ too: $2\times4=8$.`], a: R`$8$` },
        ],
        traps: [
          R`Adding the same number to top and bottom **does** change a fraction: $\frac12$ is not $\frac{1+1}{2+1}=\frac23$.`,
          R`Parts must be equal in size. One of three unequal pieces is not $\frac13$.`,
          R`A bigger denominator means smaller pieces.`,
        ],
        fig: bars([[1, 2], [3, 6]], ["1/2", "3/6"]),
        figcap: R`$\frac12$ and $\frac36$ shade the same length. (Type fractions with a slash, like 3/4.)`,
      },
      qs: [
        (r) => {
          const d = r.int(5, 12), n = r.int(2, d - 1);
          return {
            q: R`What fraction of the bar is shaded? Give it in simplest form.`, a: f.fr(n, d), v: n * (1 / d), fig: bars([[n, d]]),
            hint: R`Count all the equal parts, then count the shaded ones.`,
            why: [R`There are $${d}$ equal parts and $${n}$ of them are shaded.`, R`That is $${F(n, d)}$.` + (simp(n, d) || R` Nothing divides both $${n}$ and $${d}$, so it is already in simplest form.`)],
          };
        },
        (r) => {
          const [n, d] = proper(r, [3, 4, 5, 6, 7, 8, 9]), k = r.int(3, 9), t = r.bool();
          return {
            q: t ? R`Fill in the box: $${F(n, d)}=\frac{\square}{${d * k}}$` : R`Fill in the box: $${F(n, d)}=\frac{${n * k}}{\square}$`, a: t ? n * k : d * k, v: t ? (d * k * n) / d : (n * k * d) / n,
            hint: t ? R`What was $${d}$ multiplied by to get $${d * k}$?` : R`What was $${n}$ multiplied by to get $${n * k}$?`,
            why: [t ? R`$${d}\times ${k}=${d * k}$, so the bottom was multiplied by $${k}$.` : R`$${n}\times ${k}=${n * k}$, so the top was multiplied by $${k}$.`, t ? R`Do the same to the top: $${n}\times ${k}=${n * k}$.` : R`Do the same to the bottom: $${d}\times ${k}=${d * k}$.`],
          };
        },
        (r) => {
          const [n, d] = proper(r, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), g = r.pick([4, 6, 8, 9, 10, 12, 14, 15]);
          const ps = f.factor(g).flatMap(([p, e]) => Array(e).fill(p)); let N = n * g, M = d * g;
          const steps = ps.map((p) => { const s = R`Divide both by $${p}$: $${F(N, M)}=${F(N / p, M / p)}$.`; N /= p; M /= p; return s; });
          return {
            q: R`Write $${F(n * g, d * g)}$ in simplest form.`, a: f.fr(n, d), v: (n * g) / (d * g),
            hint: R`Find any number that divides both $${n * g}$ and $${d * g}$. Try $${ps[0]}$.`,
            why: [...steps, R`Nothing bigger than $1$ divides both $${n}$ and $${d}$, so $${F(n, d)}$ is in simplest form.`],
          };
        },
        (r) => {
          const d = r.pick([3, 4, 5, 6, 8]); let k; do { k = r.int(1, 2 * d - 1); } while (k % d === 0);
          return {
            q: R`What fraction is marked A? Give it in simplest form. (It may be bigger than $1$.)`, a: f.fr(k, d), v: k / d, fig: fline(2, d, [[k / d, "A"]]),
            hint: R`Count how many small steps there are from $0$ to $1$.`,
            why: [R`From $0$ to $1$ there are $${d}$ equal steps, so each step is $${F(1, d)}$.`, R`A is $${k}$ ${k === 1 ? "step" : "steps"} from $0$, which is $${F(k, d)}$.` + simp(k, d)],
          };
        },
        (r) => {
          const [n, d] = proper(r, [3, 4, 5, 7]), [a, b, c] = r.sample([2, 3, 4, 5, 6, 10], 3);
          const bad = r.shuffle([[n + 1, d + 1], [n + d, 2 * d], [n * a, d * (a + 1)], [n * b, d * b + 1], [n * c + 1, d * c]].filter(([x, y]) => x * d !== y * n)).slice(0, 3), good = [[n * a, d * a], [n * b, d * b]];
          const all = good.concat(bad.filter(([x, y], i) => bad.findIndex((z) => z[0] === x && z[1] === y) === i));
          return {
            lv: 2, q: R`Select every fraction that equals $${F(n, d)}$.`, multi: all.map(([x, y]) => [R`$${F(x, y)}$`, x * d === y * n]), v: all.filter(([x, y]) => Math.abs(x / y - n / d) < 1e-9).length === 2,
            hint: R`Simplify each one, or check whether top and bottom were multiplied by the same number.`,
            why: [R`$${F(n * a, d * a)}$ has top and bottom both multiplied by $${a}$, and $${F(n * b, d * b)}$ has both multiplied by $${b}$. Those are equal to $${F(n, d)}$.`, R`In simplest form the others are ${all.slice(2).map((x) => R`$${f.frac(...x)}$`).join(", ")}, so none of them equals $${F(n, d)}$.`],
          };
        },
        (r) => {
          const [n, d] = proper(r, [3, 4, 5, 7]); let a, b; do { a = r.int(2, 9); b = r.int(2, 9); } while (a === b || a % b === 0 || b % a === 0);
          return {
            lv: 2, q: R`Fill in the box: $${F(n * a, d * a)}=\frac{\square}{${d * b}}$`, a: n * b, v: ((n * a) / (d * a)) * (d * b),
            hint: R`$${d * a}$ doesn't go neatly into $${d * b}$. Simplify the first fraction.`,
            why: [R`Simplify first: divide top and bottom by $${a}$ to get $${F(n, d)}$.`, R`Now $${d}\times ${b}=${d * b}$, so multiply the top by $${b}$ as well.`, R`$${n}\times ${b}=${n * b}$.`],
          };
        },
        (r) => {
          const c = r.pick([["class", "girls", "boys", "children"], ["car park", "red cars", "blue cars", "cars"], ["bag", "green sweets", "orange sweets", "sweets"]]); let a, b; do { const g = r.int(2, 7); a = g * r.int(1, 6); b = g * r.int(1, 6); } while (gcd(a, a + b) < 2 || a === b || a < 4 || b < 4);
          return {
            lv: 2, q: R`A ${c[0]} has ${a} ${c[1]} and ${b} ${c[2]}. What fraction of the ${c[3]} are ${c[1]}? Give it in simplest form.`, a: f.fr(a, a + b), v: a / (a + b),
            hint: R`The denominator is the **total** number.`,
            why: [R`The total is $${a}+${b}=${a + b}$.`, R`The fraction is $${F(a, a + b)}$.`, R`Divide top and bottom by $${gcd(a, a + b)}$: $${f.frac(a, a + b)}$.`],
          };
        },
        (r) => {
          const [n, d] = proper(r, [3, 4, 5, 7, 8]), k = r.int(3, 9), s = k * (n + d), [x, y] = [n * k, d * k];
          return {
            lv: 3, q: R`A fraction equals $${F(n, d)}$. Its numerator and denominator add up to $${s}$. What is the fraction (before simplifying)?`, a: [x, y], labels: ND, v: (() => { for (let t = 1; t < s; t++) if (t * d === (s - t) * n) return [t, s - t]; })(),
            hint: R`What do the top and bottom of $${F(n, d)}$ add up to? How many times bigger is $${s}$?`,
            why: [R`In $${F(n, d)}$ the top and bottom add to $${n}+${d}=${n + d}$.`, R`$${s}\div ${n + d}=${k}$, so both were multiplied by $${k}$.`, R`The fraction is $${F(x, y)}$.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    compare: {
      guide: {
        ideas: [
          R`**Same denominator:** the pieces are the same size, so the bigger top wins: $\frac57>\frac37$.`,
          R`**Same numerator:** the same number of pieces, so the fraction with the smaller bottom (bigger pieces) wins: $\frac34>\frac35$.`,
          R`**Otherwise** rewrite both with a common denominator, then compare the tops.`,
          R`Handy landmarks are $0$, $\frac12$ and $1$. A fraction is more than $\frac12$ when its top is more than half its bottom.`,
        ],
        approach: [
          R`Check for a quick reason first: same top, same bottom, or one on each side of $\frac12$.`,
          R`If not, find a number both denominators go into. The least common multiple (LCM) keeps the numbers small.`,
          R`Rewrite each fraction with that denominator and compare the tops.`,
          R`For two fractions there is a shortcut: for $\frac ab$ and $\frac cd$ compare $a\times d$ with $c\times b$.`,
        ],
        ex: {
          q: R`Which is bigger, $\frac58$ or $\frac7{12}$?`,
          s: [R`$8$ and $12$ both go into $24$.`, R`$\frac58=\frac{15}{24}$ and $\frac7{12}=\frac{14}{24}$.`, R`$15>14$, so $\frac58$ is bigger.`],
          a: R`$\frac58$`,
        },
        traps: [
          R`$\frac18$ is **smaller** than $\frac15$. Cutting into more pieces makes each one smaller.`,
          R`Don't compare the gaps between top and bottom. $\frac12$ and $\frac{9}{10}$ both have a gap of $1$.`,
          R`The symbol opens toward the bigger number: $\frac12<\frac34$.`,
        ],
        fig: bars([[3, 4], [2, 3]], ["3/4", "2/3"]),
        figcap: R`$\frac34=\frac9{12}$ is a little more than $\frac23=\frac8{12}$.`,
      },
      qs: [
        (r) => {
          const same = r.bool(); let A, B;
          if (same) { const d = r.int(5, 13), [a, b] = r.sample([...Array(d - 1).keys()].map((x) => x + 1), 2); A = [a, d]; B = [b, d]; } else { const n = r.int(1, 5), [a, b] = r.sample([6, 7, 8, 9, 10, 11, 12, 13], 2); A = [n, a]; B = [n, b]; }
          const first = A[0] * B[1] > B[0] * A[1], W = first ? A : B, L = first ? B : A;
          return {
            q: R`Which is bigger?`, mc: [R`$${F(...A)}$`, R`$${F(...B)}$`, R`They are equal`], keep: true, ans: first ? 0 : 1, v: first === A[0] / A[1] > B[0] / B[1],
            hint: same ? R`The pieces are the same size.` : R`You have the same number of pieces. Which pieces are bigger?`,
            why: [same ? R`Both are cut into pieces of size $${F(1, A[1])}$, so just compare how many pieces.` : R`Both have $${A[0]}$ ${A[0] === 1 ? "piece" : "pieces"}. Cutting a whole into fewer parts makes bigger pieces.`, same ? R`$${W[0]}>${L[0]}$, so $${F(...W)}$ is bigger.` : R`$${F(1, W[1])}$ is bigger than $${F(1, L[1])}$, so $${F(...W)}$ is bigger.`],
            whyfig: bars([A, B], [A.join("/"), B.join("/")]),
          };
        },
        (r) => {
          let A, B; do { A = proper(r, [3, 4, 5, 6, 8, 9, 10]); B = proper(r, [3, 4, 5, 6, 7, 8, 9, 12]); } while (A[1] === B[1] || A[0] === B[0] || Math.abs(A[0] / A[1] - B[0] / B[1]) > 0.2 || A[0] * B[1] === B[0] * A[1]);
          const L = lcm(A[1], B[1]), x = (A[0] * L) / A[1], y = (B[0] * L) / B[1], first = x > y;
          return {
            q: R`Which is bigger?`, mc: [R`$${F(...A)}$`, R`$${F(...B)}$`, R`They are equal`], keep: true, ans: first ? 0 : 1, v: first === A[0] / A[1] > B[0] / B[1],
            hint: R`Rewrite both with denominator $${L}$.`,
            why: [R`$${A[1]}$ and $${B[1]}$ both go into $${L}$, so use that denominator.`, R`$${F(...A)}=${F(x, L)}$ and $${F(...B)}=${F(y, L)}$.`, R`$${Math.max(x, y)}>${Math.min(x, y)}$, so $${F(...(first ? A : B))}$ is bigger.`],
          };
        },
        (r) => {
          const pool = []; for (let d = 3; d <= 15; d++) for (let n = 1; n < d; n++) if (gcd(n, d) === 1) pool.push([n, d]);
          const hi = r.sample(pool.filter(([n, d]) => 2 * n > d && n / d < 0.8), 2), lo = r.sample(pool.filter(([n, d]) => 2 * n < d && n / d > 0.25), 2), all = [...hi, ...lo];
          return {
            q: R`Select every fraction that is more than $\frac12$.`, multi: all.map((x) => [R`$${F(...x)}$`, x[0] / x[1] > 0.5]), v: all.filter((x) => x[0] - x[1] / 2 > 0).length === 2,
            hint: R`Compare the top with half of the bottom.`,
            why: [R`A fraction is more than $\frac12$ when its top is more than half of its bottom.`, ...hi.map(([n, d]) => R`$${F(n, d)}$: half of $${d}$ is $${d / 2}$, and $${n}$ is more. Yes.`), R`${lo.map(([n, d]) => R`$${F(n, d)}$ has top less than $${d / 2}$`).join(", and ")}, so ${lo.length > 1 ? "those are" : "it is"} less than $\frac12$.`],
          };
        },
        (r) => {
          const L = r.pick([12, 24, 30, 36]), ds = []; for (let d = 2; d <= 12; d++) if (L % d === 0) ds.push(d);
          let S; do { S = r.sample(ds, Math.min(4, ds.length)).map((d) => { let n; do { n = r.int(1, d - 1); } while (gcd(n, d) > 1); return [n, d]; }); } while (new Set(S.map(([n, d]) => n / d)).size < S.length);
          S.sort((a, b) => a[0] / a[1] - b[0] / b[1]);
          return {
            lv: 2, q: R`Put these fractions in order, smallest first.`, order: S.map((x) => R`$${F(...x)}$`), v: S.every((x, i) => !i || x[0] * S[i - 1][1] > S[i - 1][0] * x[1]),
            hint: R`All the denominators go into $${L}$.`,
            why: [R`Every denominator goes into $${L}$, so rewrite them all with denominator $${L}$.`, R`$${S.map(([n, d]) => `${F(n, d)}=${F((n * L) / d, L)}`).join(",\\ ")}$.`, R`In order of the tops: $${S.map((x) => F(...x)).join("<")}$.`],
          };
        },
        (r) => {
          const [a, b] = proper(r, [3, 4, 5, 7, 8, 9]), d = r.pick([10, 12, 16, 20, 24].filter((x) => (x * a) % b)), up = r.bool(), x = (a * d) / b, ans = up ? Math.floor(x) + 1 : Math.floor(x);
          let t = up ? 0 : d; if (up) while (t / d <= a / b) t++; else while (t / d >= a / b) t--;
          return {
            lv: 2, q: R`What is the ${up ? "smallest" : "largest"} whole number $n$ that makes $\frac{n}{${d}}${up ? ">" : "<"}${F(a, b)}$ true?`, a: ans, v: t,
            hint: R`Work out $${F(a, b)}$ of $${d}$.`,
            why: [R`$\frac n{${d}}$ would equal $${F(a, b)}$ if $n$ were $${F(a, b)}\times ${d}=${F(a * d, b)}$.`, R`$${F(a * d, b)}$ is between $${Math.floor(x)}$ and $${Math.floor(x) + 1}$.`, R`We need the ${up ? "first whole number above it" : "last whole number below it"}: $n=${ans}$.`],
          };
        },
        (r) => {
          let A, B, ok, no; const pool = []; for (let d = 3; d <= 12; d++) for (let n = 1; n < d; n++) if (gcd(n, d) === 1) pool.push([n, d]);
          do { A = r.pick([[1, 3], [1, 4], [2, 5], [1, 2], [3, 5]]); B = r.pick([[1, 2], [2, 3], [3, 4], [4, 5], [3, 5]]); } while (B[0] / B[1] - A[0] / A[1] < 0.09 || B[0] / B[1] - A[0] / A[1] > 0.35);
          const a = A[0] / A[1], b = B[0] / B[1]; ok = r.pick(pool.filter(([n, d]) => n / d > a + 1e-9 && n / d < b - 1e-9));
          const near = pool.filter(([n, d]) => (n / d < a - 1e-9 && n / d > a - 0.2) || (n / d > b + 1e-9 && n / d < b + 0.2)); no = r.sample(near, 3);
          const L = [A, B, ok].reduce((s, x) => lcm(s, x[1]), 1);
          return {
            lv: 2, q: R`Which fraction is between $${F(...A)}$ and $${F(...B)}$?`, mc: [ok, ...no].map((x) => R`$${F(...x)}$`), v: no.every(([n, d]) => n * A[1] < A[0] * d || n * B[1] > B[0] * d) && ok[0] * A[1] > A[0] * ok[1],
            hint: R`As decimals, the two ends are about $${a.toFixed(2)}$ and $${b.toFixed(2)}$.`,
            why: [R`Use a common denominator of $${L}$: the ends are $${F((A[0] * L) / A[1], L)}$ and $${F((B[0] * L) / B[1], L)}$.`, R`$${F(...ok)}=${F((ok[0] * L) / ok[1], L)}$, which is between them.`, R`The others are ${no.map(([n, d]) => R`$${F(n, d)}\approx ${(n / d).toFixed(2)}$`).join(", ")}, all outside.`],
            whyfig: fline(1, 12, [[a, A.join("/")], [b, B.join("/")]]),
          };
        },
        (r) => {
          let S; do { S = [proper(r, [4, 8]), proper(r, [3, 6, 12]), proper(r, [5, 10])]; } while (new Set(S.map(([n, d]) => n / d)).size < 3 || Math.max(...S.map(([n, d]) => n / d)) - Math.min(...S.map(([n, d]) => n / d)) > 0.3);
          const nm = r.sample(NAMES, 3), most = r.bool(), val = S.map(([n, d]) => n / d), k = val.indexOf(most ? Math.max(...val) : Math.min(...val)), L = S.reduce((s, x) => lcm(s, x[1]), 1), it = r.pick(["the same book", "equal-sized pizzas", "identical walls to paint"]);
          const verb = it.includes("book") ? "has read" : it.includes("pizza") ? "has eaten" : "has painted";
          return {
            lv: 3, q: R`${nm[0]}, ${nm[1]} and ${nm[2]} have ${it}. ${nm.map((x, i) => `${x} ${verb} $${F(...S[i])}$`).join(", ")}. Who ${verb} the ${most ? "most" : "least"}?`, mc: [nm[k], ...nm.filter((_, i) => i !== k), "It is a tie"],
            v: S.every(([n, d], i) => i === k || (most ? S[k][0] * d > n * S[k][1] : S[k][0] * d < n * S[k][1])),
            hint: R`Find a number that all three denominators go into.`,
            why: [R`$${S.map((x) => x[1]).join(", ")}$ all go into $${L}$.`, R`${S.map(([n, d], i) => R`${nm[i]}: $${F((n * L) / d, L)}$`).join(", ")}.`, R`The ${most ? "biggest" : "smallest"} top is $${(S[k][0] * L) / S[k][1]}$, so it is ${nm[k]}.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    addfrac: {
      guide: {
        ideas: [
          R`You can only add or subtract pieces of the **same size**. With equal denominators, add the tops and keep the bottom: $\frac27+\frac37=\frac57$.`,
          R`With different denominators, first rewrite both fractions with a **common denominator**.`,
          R`The least common multiple (LCM) of the denominators is the smallest one that works.`,
          R`A whole can be written with any denominator: $1=\frac44=\frac99$.`,
        ],
        approach: [
          R`Find a number both denominators go into.`,
          R`Rewrite each fraction with that denominator, multiplying top and bottom by the same number.`,
          R`Add or subtract the tops only. The denominator stays.`,
          R`Simplify. Leave an answer bigger than $1$ as a fraction like $\frac75$ unless you are asked for a mixed number.`,
        ],
        ex: {
          q: R`Work out $\frac56-\frac14$.`,
          s: [R`$6$ and $4$ both go into $12$.`, R`$\frac56=\frac{10}{12}$ and $\frac14=\frac3{12}$.`, R`$\frac{10}{12}-\frac{3}{12}=\frac{7}{12}$. It is already in simplest form.`],
          a: R`$\frac7{12}$`,
        },
        traps: [
          R`Never add the bottoms. $\frac12+\frac12$ is $1$, not $\frac24$.`,
          R`When you change a denominator, change the top by the same factor.`,
          R`"How much is left" starts from the whole, which is $1$.`,
        ],
        fig: bars([[6, 12], [4, 12], [10, 12]], ["1/2", "1/3", "5/6"]),
        figcap: R`In twelfths: $\frac12+\frac13=\frac6{12}+\frac4{12}=\frac{10}{12}=\frac56$.`,
      },
      qs: [
        (r) => {
          const d = r.int(5, 12), m = r.bool(); let a, b; do { a = r.int(1, d - 1); b = r.int(1, d - 1); } while (m ? a + b === d : a <= b);
          const n = m ? a + b : a - b;
          return {
            q: R`Work out $${F(a, d)}${m ? "+" : "-"}${F(b, d)}$. Give your answer in simplest form.`, a: f.fr(n, d), v: m ? a / d + b / d : a / d - b / d,
            hint: R`The pieces are the same size, so only the tops change.`,
            why: [R`Both are in pieces of size $${F(1, d)}$, so ${m ? "add" : "subtract"} the tops and keep the bottom.`, R`$${F(a, d)}${m ? "+" : "-"}${F(b, d)}=${F(n, d)}$.` + simp(n, d)],
          };
        },
        (r) => {
          const b = r.pick([2, 3, 4, 5, 6]), k = r.int(2, 4), d = b * k; let a, c; do { a = r.int(1, b - 1); c = r.int(1, d - 1); } while (gcd(a, b) > 1 || gcd(c, d) > 1);
          const n = a * k + c;
          return {
            q: R`Work out $${F(a, b)}+${F(c, d)}$. Give your answer in simplest form.`, a: f.fr(n, d), v: a / b + c / d,
            hint: R`$${b}$ goes into $${d}$, so only one fraction has to change.`,
            why: [R`$${b}\times ${k}=${d}$, so use denominator $${d}$.`, R`$${F(a, b)}=${F(a * k, d)}$.`, R`$${F(a * k, d)}+${F(c, d)}=${F(n, d)}$.` + simp(n, d)],
            whyfig: bars([[a * k, d], [c, d]], [a + "/" + b, c + "/" + d]),
          };
        },
        (r) => {
          let A, B; do { A = proper(r, [3, 4, 5, 6, 7, 8, 9, 10]); B = proper(r, [3, 4, 5, 6, 7, 8, 9, 10, 12]); } while (A[1] % B[1] === 0 || B[1] % A[1] === 0 || lcm(A[1], B[1]) > 72 || A[0] * B[1] === B[0] * A[1]);
          const m = r.bool(); if (!m && A[0] / A[1] < B[0] / B[1]) [A, B] = [B, A];
          const L = lcm(A[1], B[1]), x = (A[0] * L) / A[1], y = (B[0] * L) / B[1], n = m ? x + y : x - y, s = m ? "+" : "-";
          return {
            lv: 2, q: R`Work out $${F(...A)}${s}${F(...B)}$. Give your answer in simplest form.`, a: f.fr(n, L), v: m ? A[0] / A[1] + B[0] / B[1] : A[0] / A[1] - B[0] / B[1],
            hint: R`The smallest number both $${A[1]}$ and $${B[1]}$ go into is $${L}$.`,
            why: [R`$${A[1]}$ and $${B[1]}$ both go into $${L}$.`, R`$${F(...A)}=${F(x, L)}$ and $${F(...B)}=${F(y, L)}$.`, R`$${F(x, L)}${s}${F(y, L)}=${F(n, L)}$.` + simp(n, L)],
          };
        },
        (r) => {
          let A, B, L, x, y; do { A = proper(r, [2, 3, 4, 5, 6]); B = proper(r, [3, 4, 5, 6, 8, 10, 12]); L = lcm(A[1], B[1]); x = (A[0] * L) / A[1]; y = (B[0] * L) / B[1]; } while (A[1] === B[1] || y <= x);
          const left = r.bool();
          return {
            lv: 2, q: R`What fraction goes in the box? $$${left ? R`\square+${F(...A)}=${F(...B)}` : R`${F(...B)}-\square=${F(...A)}`}$$`.replace("$$$", "$$ "), a: f.fr(y - x, L), v: B[0] / B[1] - A[0] / A[1],
            hint: R`The box is the gap between the two fractions.`,
            why: [R`The box is the difference: $${F(...B)}-${F(...A)}$.`, R`With denominator $${L}$ that is $${F(y, L)}-${F(x, L)}=${F(y - x, L)}$.` + simp(y - x, L), R`Check: $${f.frac(y - x, L)}+${F(...A)}=${F(...B)}$.`],
          };
        },
        (r) => {
          let S, L, t; do { S = [proper(r, [2, 3]), proper(r, [4, 5, 6]), proper(r, [8, 9, 10, 12])]; L = S.reduce((s, x) => lcm(s, x[1]), 1); t = S.map(([n, d]) => (n * L) / d); } while (L > 60 || t[0] + t[1] - t[2] <= 0);
          const n = t[0] + t[1] - t[2];
          return {
            lv: 2, q: R`Work out $${F(...S[0])}+${F(...S[1])}-${F(...S[2])}$. Give your answer in simplest form.`, a: f.fr(n, L), v: S[0][0] / S[0][1] + S[1][0] / S[1][1] - S[2][0] / S[2][1],
            hint: R`All three denominators go into $${L}$.`,
            why: [R`Use denominator $${L}$ for all three.`, R`$${F(t[0], L)}+${F(t[1], L)}-${F(t[2], L)}$.`, R`Left to right, the tops give $${t[0]}+${t[1]}-${t[2]}=${n}$, so the answer is $${F(n, L)}$.` + simp(n, L)],
          };
        },
        (r) => {
          let A, B, L, x, y; do { A = proper(r, [3, 4, 5, 6, 7, 8]); B = proper(r, [3, 4, 5, 6, 8, 10]); L = lcm(A[1], B[1]); x = (A[0] * L) / A[1]; y = (B[0] * L) / B[1]; } while (A[1] === B[1] || x + y >= L || x === y);
          const c = r.pick([["A farmer plants $A$ of a field with wheat and $B$ with corn. The rest is grass.", "What fraction of the field is grass?"], ["On a trip, $A$ of the distance is by train and $B$ is by bus. The rest is on foot.", "What fraction of the distance is on foot?"], ["In a survey, $A$ of people chose tea and $B$ chose coffee. The rest chose water.", "What fraction chose water?"]]), n = L - x - y;
          return {
            lv: 3, q: c[0].replace("$A$", R`$${F(...A)}$`.replace(/\$/g, "$$$$")).replace("$B$", R`$${F(...B)}$`.replace(/\$/g, "$$$$")) + " " + c[1], a: f.fr(n, L), v: 1 - A[0] / A[1] - B[0] / B[1],
            hint: R`All the parts together make $1$ whole.`,
            why: [R`Add the two known parts with denominator $${L}$: $${F(x, L)}+${F(y, L)}=${F(x + y, L)}$.`, R`The whole is $1=${F(L, L)}$.`, R`$${F(L, L)}-${F(x + y, L)}=${F(n, L)}$.` + simp(n, L)],
            whyfig: L <= 40 ? bars([[x + y, L]]) : undefined,
          };
        },
        (r) => {
          let w, h, L; do { w = proper(r, [3, 4, 5, 6, 8]); h = proper(r, [2, 3, 4, 5]); L = lcm(w[1], h[1]); } while (w[1] === h[1] || w[0] / w[1] <= h[0] / h[1] + 0.1);
          const x = (w[0] * L) / w[1], y = (h[0] * L) / h[1], n = 2 * (x + y), W = 3.6, H = Math.max(1.2, (3.6 * (h[0] / h[1])) / (w[0] / w[1]));
          return {
            lv: 3, q: R`A rectangular card is $${F(...w)}$ m long and $${F(...h)}$ m wide. How many meters of ribbon go once around its edge? Give a fraction in simplest form.`, a: f.fr(n, L), v: 2 * (w[0] / w[1]) + 2 * (h[0] / h[1]),
            fig: fig.shape({ h: 170, pts: { A: [0, 0], B: [W, 0], C: [W, H], D: [0, H], E: [-0.6, 0], F: [W + 0.6, H] }, polys: ["ABCD"], sides: { AB: w.join("/") + " m", BC: h.join("/") + " m" }, hide: "ABCDEF" }),
            hint: R`There are two long sides and two short sides.`,
            why: [R`One long and one short side: $${F(...w)}+${F(...h)}=${F(x, L)}+${F(y, L)}=${F(x + y, L)}$.`, R`Going all the way around needs two of each: $${F(x + y, L)}+${F(x + y, L)}=${F(n, L)}$.` + simp(n, L)],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    mulfrac: {
      guide: {
        ideas: [
          R`**Multiply** straight across: $\frac ab\times\frac cd=\frac{a\times c}{b\times d}$. No common denominator is needed.`,
          R`"Of" means multiply: $\frac23$ of $12$ is $\frac23\times12=8$.`,
          R`The **reciprocal** of a fraction swaps top and bottom. The reciprocal of $\frac25$ is $\frac52$, and the reciprocal of $4$ is $\frac14$.`,
          R`To **divide** by a fraction, multiply by its reciprocal: $\frac34\div\frac25=\frac34\times\frac52$.`,
          R`$3\div\frac14$ asks how many quarters are in $3$. There are $4$ in each whole, so $12$.`,
        ],
        approach: [
          R`Write any whole number over $1$: $6=\frac61$.`,
          R`If it is a division, keep the first fraction, change $\div$ to $\times$, and flip the **second** one.`,
          R`Cancel: divide any top and any bottom by a number that goes into both. This keeps the numbers small.`,
          R`Multiply the tops, multiply the bottoms, and simplify if you can.`,
        ],
        ex: [
          { q: R`Work out $\frac49\times\frac38$.`, s: [R`Cancel: $4$ and $8$ share $4$, leaving $1$ and $2$. $3$ and $9$ share $3$, leaving $1$ and $3$.`, R`Now $\frac13\times\frac12=\frac16$.`], a: R`$\frac16$` },
          { q: R`Work out $\frac56\div\frac23$.`, s: [R`Flip the second fraction and multiply: $\frac56\times\frac32$.`, R`$\frac{15}{12}=\frac54$.`], a: R`$\frac54$` },
        ],
        traps: [
          R`Only flip the fraction you are dividing **by**, never the first one.`,
          R`Multiplying by a fraction smaller than $1$ makes a number smaller. Dividing by one makes it bigger.`,
          R`$5\times\frac23$ is $\frac{10}3$, not $\frac{10}{15}$. The $5$ is $\frac51$.`,
        ],
        fig: square(2, 3, 3, 4),
        figcap: R`$\frac23\times\frac34$: the overlap is $6$ of $12$ small boxes, so $\frac6{12}=\frac12$.`,
      },
      qs: [
        (r) => {
          const [n, d] = proper(r, [3, 4, 5, 6, 7, 8]), k = r.int(3, 9);
          return {
            q: R`What is $${F(n, d)}$ of $${d * k}$?`, a: n * k, v: (n / d) * (d * k),
            hint: R`First find $${F(1, d)}$ of $${d * k}$.`,
            why: [R`$${F(1, d)}$ of $${d * k}$ is $${d * k}\div ${d}=${k}$.`, n === 1 ? R`That is the answer: $${k}$.` : R`$${F(n, d)}$ is $${n}$ times as much: $${n}\times ${k}=${n * k}$.`],
          };
        },
        (r) => {
          const A = proper(r, [2, 3, 4, 5, 6]), B = proper(r, [3, 4, 5, 7]), n = A[0] * B[0], d = A[1] * B[1];
          return {
            q: R`Work out $${F(...A)}\times ${F(...B)}$. Give your answer in simplest form.`, a: f.fr(n, d), v: (A[0] / A[1]) * (B[0] / B[1]),
            hint: R`Multiply the tops together and the bottoms together.`,
            why: [R`Go straight across: $${F(`${A[0]}\\times ${B[0]}`, `${A[1]}\\times ${B[1]}`)}$.`, R`That is $${F(n, d)}$.` + simp(n, d)], whyfig: square(A[0], A[1], B[0], B[1]),
          };
        },
        (r) => {
          const d = r.int(3, 9), k = r.int(2, 8);
          return {
            q: R`Work out $${k}\div ${F(1, d)}$.`, a: k * d, v: (() => { let c = 0, t = k * d; while (t > 0) { t--; c++; } return c; })(),
            hint: R`How many pieces of size $${F(1, d)}$ are there in $1$ whole?`,
            why: [R`One whole contains $${d}$ pieces of size $${F(1, d)}$.`, R`$${k}$ wholes contain $${k}\times ${d}=${k * d}$ of them.`], whyfig: k <= 4 && d <= 8 ? bars([[k * d, d]]) : undefined,
          };
        },
        (r) => {
          let A, B; do { A = proper(r, [3, 4, 5, 6, 7, 8, 9, 10]); B = proper(r, [3, 4, 5, 6, 8, 9]); } while (A[0] * B[1] === A[1] * B[0]);
          const n = A[0] * B[1], d = A[1] * B[0];
          return {
            lv: 2, q: R`Work out $${F(...A)}\div ${F(...B)}$. Give a fraction in simplest form (it may be bigger than $1$).`, a: f.fr(n, d), v: A[0] / A[1] / (B[0] / B[1]),
            hint: R`Keep the first fraction and flip the second.`,
            why: [R`Dividing by $${F(...B)}$ is the same as multiplying by $${F(B[1], B[0])}$.`, R`$${F(...A)}\times ${F(B[1], B[0])}=${F(n, d)}$.` + simp(n, d)],
          };
        },
        (r) => {
          let a, b, c, d; do { const p = r.int(2, 6), q = r.int(2, 6); a = p * r.int(1, 3); d = p * r.int(2, 5); c = q * r.int(1, 3); b = q * r.int(2, 5); } while (a >= b || c >= d || gcd(a, b) > 1 || gcd(c, d) > 1 || gcd(a, d) < 2 || gcd(b, c) < 2);
          const g = gcd(a, d), h = gcd(b, c);
          return {
            lv: 2, q: R`Work out $${F(a, b)}\times ${F(c, d)}$. Give your answer in simplest form.`, a: f.fr(a * c, b * d), v: (a / b) * (c / d),
            hint: R`Cancel before multiplying: what goes into both $${a}$ and $${d}$?`,
            why: [R`$${a}$ and $${d}$ both divide by $${g}$, leaving $${a / g}$ and $${d / g}$.`, R`$${c}$ and $${b}$ both divide by $${h}$, leaving $${c / h}$ and $${b / h}$.`, R`Now $${F(a / g, b / h)}\times ${F(c / h, d / g)}=${f.frac(a * c, b * d)}$.`],
          };
        },
        (r) => {
          const A = proper(r, [2, 3, 4, 5]), B = proper(r, [3, 4, 5, 7]), C = proper(r, [2, 3, 5, 6]), n = A[0] * B[0] * C[1], d = A[1] * B[1] * C[0];
          return {
            lv: 2, q: R`Work out $${F(...A)}\times ${F(...B)}\div ${F(...C)}$. Give your answer in simplest form.`, a: f.fr(n, d), v: ((A[0] / A[1]) * (B[0] / B[1]) * C[1]) / C[0],
            hint: R`Only the fraction right after the $\div$ gets flipped.`,
            why: [R`Flip only the one being divided by: $${F(...A)}\times ${F(...B)}\times ${F(C[1], C[0])}$.`, R`Tops: $${A[0]}\times ${B[0]}\times ${C[1]}=${n}$. Bottoms: $${A[1]}\times ${B[1]}\times ${C[0]}=${d}$.`, R`The answer is $${F(n, d)}$.` + simp(n, d)],
          };
        },
        (r) => {
          const b = r.pick([3, 4, 5]), a = r.int(1, b - 2 || 1), d = r.pick([2, 3, 4, 5]), c = r.int(1, d - 1), k = r.int(1, 4), g = gcd(c, d), dd = d / g, cc = c / g, T = b * dd * k * (b * dd * k < 20 ? 5 : 2), left = (T * (b - a)) / b, sp2 = (left * cc) / dd, nm = r.pick(NAMES);
          return {
            lv: 3, q: R`${nm} has ${T} dollars. ${nm} spends $${F(a, b)}$ of it on food, then $${F(cc, dd)}$ of **what is left** on a game. How many dollars remain?`, a: left - sp2, v: T * (1 - a / b) * (1 - cc / dd),
            hint: R`The second fraction is of the money left after the food, not of $${T}$.`,
            why: [R`Food: $${F(a, b)}$ of $${T}$ is $${T - left}$, leaving $${T}-${T - left}=${left}$.`, R`Game: $${F(cc, dd)}$ of $${left}$ is $${sp2}$.`, R`Remaining: $${left}-${sp2}=${left - sp2}$ dollars.`],
          };
        },
        (r) => {
          const C = proper(r, [2, 3, 4, 5, 8]), k = r.int(5, 14), n = C[0] * k, tot = n / C[1], c = r.pick([["A recipe for one loaf uses $S$ cup of milk. You have $T$ cups of milk. How many loaves can you make?", "loaves"], ["Each curtain tie needs $S$ m of cord. You have $T$ m of cord. How many ties can you cut?", "ties"], ["A lap of a trail is $S$ mile. You want to run $T$ miles. How many laps is that?", "laps"]]);
          return {
            lv: 3, q: c[0].replace("$S$", () => R`$${F(...C)}$`).replace("$T$", () => R`$${f.frac(n, C[1])}$`), a: k, v: tot / (C[0] / C[1]),
            hint: R`You are asking how many times $${F(...C)}$ fits into $${f.frac(n, C[1])}$.`,
            why: [R`"How many fit" means divide: $${f.frac(n, C[1])}\div ${F(...C)}$.`, R`Flip and multiply: $${f.frac(n, C[1])}\times ${F(C[1], C[0])}$.`, R`That equals $${k}$ ${c[1]}.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    mixed: {
      guide: {
        ideas: [
          R`A **mixed number** is a whole number plus a fraction: $2\frac34$ means $2+\frac34$.`,
          R`An **improper fraction** has a top at least as big as its bottom, like $\frac{11}4$. The two forms can name the same amount.`,
          R`Mixed to improper: whole × bottom + top, over the same bottom. $2\frac34=\frac{2\times4+3}4=\frac{11}4$.`,
          R`Improper to mixed: divide. $11\div4=2$ remainder $3$, so $\frac{11}4=2\frac34$.`,
        ],
        approach: [
          R`**Add:** add the wholes and add the fractions. If the fractions make $1$ or more, carry $1$ into the wholes.`,
          R`**Subtract:** if the second fraction is bigger, borrow $1$ from the whole number: $5\frac14=4\frac54$.`,
          R`**Multiply or divide:** always change to improper fractions first.`,
          R`Change back to a mixed number at the end if asked, and simplify the fraction part.`,
        ],
        ex: [
          { q: R`Work out $4\frac13-1\frac56$.`, s: [R`Common denominator: $4\frac26-1\frac56$.`, R`$\frac26$ is too small, so borrow: $4\frac26=3\frac86$.`, R`$3\frac86-1\frac56=2\frac36=2\frac12$.`], a: R`$2\frac12$` },
          { q: R`Work out $2\frac12\times1\frac35$.`, s: [R`Improper fractions: $\frac52\times\frac85$.`, R`$\frac{40}{10}=4$.`], a: R`$4$` },
        ],
        traps: [
          R`$2\frac12\times3\frac12$ is **not** $6\frac14$. Multiplying the wholes and the fractions separately misses pieces.`,
          R`$2\frac34$ means $2$ **plus** $\frac34$, not $2$ times $\frac34$. Don't type it as 2 3/4 here: use the two boxes, or 11/4.`,
          R`When you borrow $1$ it becomes a full set of pieces. For fifths, that adds $\frac55$.`,
        ],
        fig: bars([[11, 4]]),
        figcap: R`$\frac{11}4$ is $2$ full bars and $\frac34$ more: $2\frac34$.`,
      },
      qs: [
        (r) => {
          const [n, d] = proper(r, [2, 3, 4, 5, 6, 7, 8, 9]), w = r.int(2, 9);
          return {
            q: R`Write $${mixRaw(w, n, d)}$ as an improper fraction.`, a: f.fr(w * d + n, d), v: w + n / d,
            hint: R`How many pieces of size $${F(1, d)}$ are in $${w}$ wholes?`,
            why: [R`$${w}$ wholes are $${w}\times ${d}=${w * d}$ pieces of size $${F(1, d)}$.`, R`Add the extra $${n}$: $${w * d}+${n}=${w * d + n}$ pieces.`, R`So it is $${F(w * d + n, d)}$.`],
          };
        },
        (r) => {
          const [n, d] = proper(r, [3, 4, 5, 6, 7, 8, 9]), w = r.int(2, 8), N = w * d + n;
          return {
            q: R`Write $${F(N, d)}$ as a mixed number.`, a: [w, f.fr(n, d)], labels: WF, v: (() => { let t = N, c = 0; while (t >= d) { t -= d; c++; } return [c, t / d]; })(),
            hint: R`How many times does $${d}$ go into $${N}$, and what is left?`,
            why: [R`$${N}\div ${d}=${w}$ remainder $${n}$.`, R`So there are $${w}$ wholes and $${n}$ more ${n === 1 ? "piece" : "pieces"} of size $${F(1, d)}$: $${mixRaw(w, n, d)}$.`], whyfig: N / d <= 5 && d <= 8 ? bars([[N, d]]) : undefined,
          };
        },
        (r) => {
          let A, B, L, x, y; do { A = proper(r, [2, 3, 4, 5, 6, 8]); B = proper(r, [3, 4, 5, 6, 8, 10]); L = lcm(A[1], B[1]); x = (A[0] * L) / A[1]; y = (B[0] * L) / B[1]; } while (A[1] === B[1] || x + y <= L || L > 40);
          const p = r.int(1, 5), q = r.int(1, 5), s = x + y - L;
          return {
            lv: 2, q: R`Work out $${mixRaw(p, ...A)}+${mixRaw(q, ...B)}$ as a mixed number.`, a: [p + q + 1, f.fr(s, L)], labels: WF, v: (() => { const t = Math.round((p + q + A[0] / A[1] + B[0] / B[1]) * L); return [Math.floor(t / L), (t % L) / L]; })(),
            hint: R`Add the whole numbers, then add the fractions with denominator $${L}$.`,
            why: [R`Wholes: $${p}+${q}=${p + q}$.`, R`Fractions: $${F(x, L)}+${F(y, L)}=${F(x + y, L)}=1${F(s, L)}$.`, R`Together: $${p + q}+1${F(s, L)}=${mixRaw(p + q + 1, s, L)}$.` + (gcd(s, L) > 1 ? R` Simplify the fraction: $${f.frac(s, L)}$.` : "")],
          };
        },
        (r) => {
          let A, B, L, x, y; do { A = proper(r, [2, 3, 4, 5, 6, 8]); B = proper(r, [2, 3, 4, 5, 6, 8]); L = lcm(A[1], B[1]); x = (A[0] * L) / A[1]; y = (B[0] * L) / B[1]; } while (x >= y || L > 40);
          const q = r.int(1, 4), p = q + r.int(2, 5), s = L + x - y;
          return {
            lv: 2, q: R`Work out $${mixRaw(p, ...A)}-${mixRaw(q, ...B)}$ as a mixed number.`, a: [p - q - 1, f.fr(s, L)], labels: WF, v: (() => { const t = Math.round((p - q + A[0] / A[1] - B[0] / B[1]) * L); return [Math.floor(t / L), (t % L) / L]; })(),
            hint: R`The first fraction is smaller than the second, so borrow $1$ from the $${p}$.`,
            why: [R`With denominator $${L}$: $${mixRaw(p, x, L)}-${mixRaw(q, y, L)}$.`, R`$${F(x, L)}$ is too small, so borrow: $${mixRaw(p, x, L)}=${mixRaw(p - 1, x + L, L)}$.`, R`Subtract: $${mixRaw(p - 1, x + L, L)}-${mixRaw(q, y, L)}=${mixRaw(p - q - 1, s, L)}$.` + (gcd(s, L) > 1 ? R` Simplify the fraction: $${f.frac(s, L)}$.` : "")],
          };
        },
        (r) => {
          const A = proper(r, [2, 3, 4, 5]), B = proper(r, [2, 3, 4, 5]), p = r.int(1, 4), q = r.int(1, 3), a = p * A[1] + A[0], b = q * B[1] + B[0], n = a * b, d = A[1] * B[1];
          return {
            lv: 2, q: R`Work out $${mixRaw(p, ...A)}\times ${mixRaw(q, ...B)}$. Give an improper fraction in simplest form, or a whole number.`, a: f.fr(n, d), v: (p + A[0] / A[1]) * (q + B[0] / B[1]),
            hint: R`Change both to improper fractions first.`,
            why: [R`$${mixRaw(p, ...A)}=${F(a, A[1])}$ and $${mixRaw(q, ...B)}=${F(b, B[1])}$.`, R`Multiply across: $${F(a, A[1])}\times ${F(b, B[1])}=${F(n, d)}$.` + simp(n, d), R`As a check, it should be near $${Math.round(p + A[0] / A[1])}\times ${Math.round(q + B[0] / B[1])}$.`],
          };
        },
        (r) => {
          let A, B, p, q, a, b; do { A = proper(r, [2, 3, 4, 5, 8]); B = proper(r, [2, 3, 4, 5]); p = r.int(2, 6); q = r.int(1, 2); a = p * A[1] + A[0]; b = q * B[1] + B[0]; } while (gcd(a, b) < 2 || a * B[1] === b * A[1]);
          const n = a * B[1], d = A[1] * b;
          return {
            lv: 2, q: R`Work out $${mixRaw(p, ...A)}\div ${mixRaw(q, ...B)}$. Give an improper fraction in simplest form, or a whole number.`, a: f.fr(n, d), v: (p + A[0] / A[1]) / (q + B[0] / B[1]),
            hint: R`Make both improper, then flip the second one and multiply.`,
            why: [R`$${mixRaw(p, ...A)}=${F(a, A[1])}$ and $${mixRaw(q, ...B)}=${F(b, B[1])}$.`, R`Flip the second and multiply: $${F(a, A[1])}\times ${F(B[1], b)}=${F(n, d)}$.` + simp(n, d)],
          };
        },
        (r) => {
          const A = proper(r, [2, 4]), B = proper(r, [3, 8]), L = lcm(A[1], B[1]), p = r.int(2, 6), q = r.int(1, p), T = p + q + r.int(3, 6), x = (p * L + (A[0] * L) / A[1]) + (q * L + (B[0] * L) / B[1]), y = T * L - x, c = r.pick([["plank", "pieces of", "ft"], ["roll of wire", "lengths of", "m"], ["rope", "pieces of", "yd"]]);
          return {
            lv: 3, q: R`A ${c[0]} is $${T}$ ${c[2]} long. Two ${c[1]} $${mixRaw(p, ...A)}$ ${c[2]} and $${mixRaw(q, ...B)}$ ${c[2]} are cut off. How long is the part that is left, as a mixed number?`, a: [Math.floor(y / L), f.fr(y % L, L)], labels: WF, v: (() => { const t = Math.round((T - p - q - A[0] / A[1] - B[0] / B[1]) * L); return [Math.floor(t / L), (t % L) / L]; })(),
            hint: R`Add the two cut pieces, then take the total from $${T}$.`,
            why: [R`Cut off: $${mixRaw(p, ...A)}+${mixRaw(q, ...B)}=${mix(x, L)}$.`, R`Left: $${T}-${mix(x, L)}$. Borrow $1$ from $${T}$ and write it as $${F(L, L)}$: $${mixRaw(T - 1, L, L)}-${mix(x, L)}$.`, R`That gives $${mix(y, L)}$ ${c[2]}.`],
          };
        },
        (r) => {
          const B = proper(r, [2, 3, 4]), q = r.int(1, 3), b = q * B[1] + B[0], k = r.int(3, 9), n = b * k, sp = r.bool();
          return sp ? {
            lv: 3, q: R`A hiker covers $${mix(n, B[1])}$ miles in $${mixRaw(q, ...B)}$ hours, at a steady speed. How many miles does she cover in one hour?`, a: k, v: n / B[1] / (q + B[0] / B[1]),
            hint: R`Miles in one hour = miles ÷ hours.`,
            why: [R`Divide: $${mix(n, B[1])}\div ${mixRaw(q, ...B)}=${f.frac(n, B[1])}\div ${F(b, B[1])}$.`, R`Flip and multiply: $${f.frac(n, B[1])}\times ${F(B[1], b)}=${k}$ miles.`],
          } : {
            lv: 3, q: R`One batch of paint needs $${mixRaw(q, ...B)}$ liters of white. How many liters of white do $${k}$ batches need? Give an improper fraction in simplest form, or a whole number.`, a: f.fr(n, B[1]), v: num.sum(() => q + B[0] / B[1], 1, k),
            hint: R`Change $${mixRaw(q, ...B)}$ to an improper fraction first.`,
            why: [R`$${mixRaw(q, ...B)}=${F(b, B[1])}$.`, R`$${k}\times ${F(b, B[1])}=${F(n, B[1])}$.` + simp(n, B[1])],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    decimals: {
      guide: {
        ideas: [
          R`Places after the point are tenths, hundredths, thousandths: $0.37=\frac3{10}+\frac7{100}=\frac{37}{100}$.`,
          R`Zeros on the far right change nothing: $0.5=0.50=0.500$.`,
          R`Multiplying by $10$ moves every digit one place left, so the point looks as if it moves right: $3.46\times10=34.6$. Dividing by $10$ does the opposite.`,
          R`Each number is worth $10$ times less for each step to the right of the point, just as for whole numbers.`,
        ],
        approach: [
          R`**Add or subtract:** line up the decimal points and fill gaps with zeros.`,
          R`**Multiply:** ignore the points and multiply. Then count the decimal places in both numbers together, and put that many in the answer.`,
          R`**Divide by a decimal:** multiply both numbers by $10$ (or $100$) until the one you divide by is whole, then divide.`,
          R`**Compare:** give both numbers the same number of decimal places, then compare from the left.`,
        ],
        ex: [
          { q: R`Work out $0.4\times1.27$.`, s: [R`Without the points: $4\times127=508$.`, R`$0.4$ has $1$ decimal place and $1.27$ has $2$. Together that is $3$.`, R`$508$ with $3$ decimal places is $0.508$.`], a: R`$0.508$` },
          { q: R`Work out $7.2\div0.09$.`, s: [R`Multiply both by $100$: $720\div9$.`, R`$720\div9=80$.`], a: R`$80$` },
        ],
        traps: [
          R`$0.35$ is **less** than $0.4$, even though $35$ is more than $4$. Compare $0.35$ with $0.40$.`,
          R`For adding, line up the **points**, not the right-hand edges.`,
          R`$0.3\times0.2=0.06$, not $0.6$.`,
        ],
        fig: fig.numline(0.3, 0.5, [], [[0.35, "0.35", { c: 1 }], [0.4, "0.4"]], { step: 0.05 }),
        figcap: R`$0.35$ lies to the left of $0.4$, so it is smaller.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 8), L = [[a * 100 + r.int(1, 9) * 10, 3], [a * 100 + r.int(1, 9), 3], [(a + 1) * 100, 3], [a * 100 + 90 + r.int(1, 9), 3], [a * 10 + 100 - a * 10 < 0 ? 5 : r.int(10, 99), 3]], S = [...new Set(L.map((x) => x[0]))].sort((x, y) => x - y);
          return {
            q: R`Put these decimals in order, smallest first.`, order: S.map((x) => R`$${D(x, 3)}$`), v: S.every((x, i) => !i || Number(D(x, 3)) > Number(D(S[i - 1], 3))),
            hint: R`Write them all with three decimal places by adding zeros.`,
            why: [R`Give every number three decimal places: $${S.slice().reverse().map((x) => dec(x, 3)).join(",\\ ")}$.`, R`Now you are comparing thousandths: $${S.join("<")}$.`, R`In order: $${S.map((x) => D(x, 3)).join("<")}$.`],
          };
        },
        (r) => {
          const m = r.bool(); let x, y; do { x = r.int(104, 389); y = r.int(1005, 2989); } while (x % 10 === 0 || y % 10 === 0);
          const A = m ? D(x, 1) : D(x, 1), B = D(y, 3), big = x * 100, n = m ? big + y : big - y;
          return {
            q: R`Work out $${A}${m ? "+" : "-"}${B}$.`, a: D(n, 3), v: m ? Number(A) + Number(B) : Number(A) - Number(B),
            hint: R`Line up the decimal points. Write $${A}$ as $${dec(big, 3)}$.`,
            why: [R`Fill the gaps with zeros so both have three decimal places: $${dec(big, 3)}${m ? "+" : "-"}${dec(y, 3)}$.`, R`${m ? "Add" : "Subtract"} as if they were whole numbers: $${big}${m ? "+" : "-"}${y}=${n}$ thousandths.`, R`Put the point back: $${D(n, 3)}$.`],
          };
        },
        (r) => {
          const n = r.int(104, 9870), k = r.int(1, 3), p = r.int(1, 3), up = r.bool(), S = D(n, k), e = 10 ** p, nn = trim(up ? (k >= p ? dec(n, k - p) : String(n * 10 ** (p - k))) : dec(n, k + p));
          return {
            q: R`Work out $${S}${up ? R`\times` : R`\div`} ${e}$.`, a: nn, v: up ? (n * e) / 10 ** k : n / 10 ** (k + p),
            hint: R`$${e}$ has $${p}$ ${p === 1 ? "zero" : "zeros"}. Which way does the number get moved?`,
            why: [R`${up ? "Multiplying makes the number bigger, so the point moves right" : "Dividing makes the number smaller, so the point moves left"}.`, R`$${e}$ has $${p}$ ${p === 1 ? "zero, so it moves 1 place" : `zeros, so it moves ${p} places`}. Fill any gap with zeros.`, R`The answer is $${nn}$.`],
          };
        },
        (r) => {
          let a, b; do { a = r.int(3, 98); b = r.int(12, 98); } while (a % 10 === 0 || b % 10 === 0);
          const i = r.int(1, 2), j = r.int(1, 2), n = a * b;
          return {
            lv: 2, q: R`Work out $${D(a, i)}\times ${D(b, j)}$.`, a: D(n, i + j), v: Number(D(a, i)) * Number(D(b, j)),
            hint: R`First work out $${a}\times ${b}$.`,
            why: [R`Ignore the points: $${a}\times ${b}=${n}$.`, R`Count decimal places: $${i}+${j}=${i + j}$.`, R`$${n}$ with $${i + j}$ decimal places is $${dec(n, i + j)}$` + (dec(n, i + j) !== D(n, i + j) ? R`, which is $${D(n, i + j)}$.` : ".")],
          };
        },
        (r) => {
          let d, q; do { d = r.pick([r.int(2, 9), r.int(11, 25)]); q = r.int(12, 98); } while (d % 10 === 0 || q % 10 === 0);
          const j = r.int(1, 2), k = r.int(0, 1), n = d * q, A = D(n, j + k), B = D(d, j), C = trim(dec(n, k));
          return {
            lv: 2, q: R`Work out $${A}\div ${B}$.`, a: D(q, k), v: Number(A) / Number(B),
            hint: R`Multiply both numbers by $${10 ** j}$ so that you divide by a whole number.`,
            why: [R`Multiply both by $${10 ** j}$. The answer doesn't change: $${C}\div ${d}$.`, R`$${C}\div ${d}=${D(q, k)}$.`, R`Check: $${D(q, k)}\times ${B}=${A}$.`],
          };
        },
        (r) => {
          const k = r.int(0, 2), nm = ["whole number", "tenth", "hundredth"][k]; let n; do { n = r.int(1050, 98765); } while (n % 10 === 0 || Math.floor(n / 10 ** (3 - k)) % 10 === 9);
          const u = 10 ** (3 - k), lo = Math.floor(n / u), next = Math.floor((n % u) / (u / 10)), ans = lo + (next >= 5 ? 1 : 0);
          return {
            lv: 2, q: R`Round $${dec(n, 3)}$ to the nearest ${nm}.`, a: D(ans, k), v: Math.round(n / u) / 10 ** k,
            hint: R`Look only at the digit just after the place you are rounding to.`,
            why: [R`$${dec(n, 3)}$ is between $${dec(lo, k)}$ and $${dec(lo + 1, k)}$.`, R`The next digit is $${next}$, so round ${next >= 5 ? "up" : "down"}.`, R`The answer is $${dec(ans, k)}$.`],
          };
        },
        (r) => {
          const a = r.int(105, 480), n = r.int(3, 6), b = r.int(45, 195), m = r.int(2, 4), T = Math.floor((a * n + b * m) / 500) * 5 + 5, c = a * n + b * m, nm = r.pick(NAMES);
          return {
            lv: 3, q: R`${nm} buys ${n} sandwiches at ${dec(a, 2)} dollars each and ${m} drinks at ${dec(b, 2)} dollars each, and pays with ${T} dollars. How much change is there, in dollars?`, a: D(T * 100 - c, 2), v: T - n * Number(dec(a, 2)) - m * Number(dec(b, 2)),
            hint: R`Find the cost of the sandwiches and of the drinks, then the total.`,
            why: [R`Sandwiches: $${n}\times ${dec(a, 2)}=${dec(a * n, 2)}$. Drinks: $${m}\times ${dec(b, 2)}=${dec(b * m, 2)}$.`, R`Total: $${dec(a * n, 2)}+${dec(b * m, 2)}=${dec(c, 2)}$ dollars.`, R`Change: $${T}.00-${dec(c, 2)}=${dec(T * 100 - c, 2)}$ dollars.`],
          };
        },
        (r) => {
          let d, q; do { d = r.int(12, 48); q = r.int(6, 24); } while (d % 10 === 0);
          const rem = r.int(1, d - 1), n = d * q + rem;
          return {
            lv: 3, q: R`Ribbon comes in a roll of ${dec(n, 2)} m. Each bow uses ${dec(d, 2)} m. How many whole bows can be made, and how many meters are left over?`, a: [q, D(rem, 2)], labels: [R`\text{bows}`, R`\text{meters left}`], v: (() => { let t = n, c = 0; while (t >= d) { t -= d; c++; } return [c, t / 100]; })(),
            hint: R`Change both lengths to centimeters by multiplying by $100$.`,
            why: [R`In centimeters: the roll is $${n}$ and a bow is $${d}$.`, R`$${n}\div ${d}=${q}$ remainder $${rem}$, so $${q}$ bows.`, R`The remainder is $${rem}$ cm, which is $${dec(rem, 2)}$ m.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    convert: {
      guide: {
        ideas: [
          R`**Fraction to decimal:** divide top by bottom, or make the bottom $10$, $100$ or $1{,}000$. $\frac34=\frac{75}{100}=0.75$.`,
          R`**Decimal to fraction:** read the place value. $0.36$ is $36$ hundredths, so $\frac{36}{100}=\frac9{25}$.`,
          R`A fraction in lowest terms gives a decimal that **stops** when its bottom is built only from $2$s and $5$s. Otherwise the decimal **repeats** forever.`,
          R`A bar marks the part that repeats: $\frac13=0.\overline3=0.333\ldots$ and $\frac3{11}=0.\overline{27}=0.2727\ldots$`,
          R`Worth knowing: $\frac12=0.5$, $\frac14=0.25$, $\frac15=0.2$, $\frac18=0.125$, $\frac13\approx0.333$.`,
        ],
        approach: [
          R`If the bottom goes into $10$, $100$ or $1{,}000$, scale up. If not, do the division, adding zeros after the point.`,
          R`In the division, when a remainder comes back, the digits start repeating from there.`,
          R`For decimal to fraction, count the decimal places: $1$ means tenths, $2$ means hundredths, $3$ means thousandths. Then simplify.`,
          R`To compare a mixture of fractions and decimals, turn everything into decimals.`,
        ],
        ex: [
          { q: R`Write $\frac58$ as a decimal.`, s: [R`$8\times125=1000$, so multiply top and bottom by $125$.`, R`$\frac58=\frac{625}{1000}=0.625$.`], a: R`$0.625$` },
          { q: R`Write $0.\overline{45}$ as a fraction.`, s: [R`Let $x=0.4545\ldots$ Two digits repeat, so $100x=45.4545\ldots$`, R`Subtract: $100x-x=45$, so $99x=45$.`, R`$x=\frac{45}{99}=\frac5{11}$.`], a: R`$\frac5{11}$` },
        ],
        traps: [
          R`$\frac14$ is $0.25$, not $0.14$ or $1.4$. The digits don't just move across.`,
          R`$0.05$ is $\frac5{100}$, not $\frac5{10}$. Count the places, including zeros.`,
          R`$0.3$ is not $\frac13$. It is $\frac3{10}$, which is a bit less.`,
        ],
        fig: fig.draw(340, 70, [P.line(8, 34, 332, 34, { w: 1.6 })].concat([[0, "0", "0"], [0.25, "0.25", "1/4"], [0.5, "0.5", "1/2"], [0.75, "0.75", "3/4"], [1, "1", "1"], [0.125, "0.125", "1/8"], [0.2 + 0.4333, "", ""]].filter((x) => x[1]).flatMap(([x, a, b]) => [P.dot(22 + x * 296, 34, "", { c: 1 }), P.text(22 + x * 296, 15, b, { c: 1 }), P.text(22 + x * 296, 54, a, { size: 13 })])), "Number line with fractions above and decimals below"),
        figcap: R`The same points named as fractions (top) and decimals (bottom).`,
      },
      qs: [
        (r) => {
          const k = r.int(1, 3); let n; do { n = k === 1 ? r.pick([2, 4, 5, 6, 8]) : k === 2 ? r.int(2, 98) : r.int(2, 248) * 4 + r.pick([0, 1]); } while (n % 10 === 0 || (k === 3 && n >= 1000) || gcd(n, 10 ** k) === 1);
          const g = gcd(n, 10 ** k);
          return {
            q: R`Write $${dec(n, k)}$ as a fraction in lowest terms.`, a: [n / g, 10 ** k / g], labels: ND, v: (() => { for (let b = 1; b <= 10 ** k; b++) { const a = (n * b) / 10 ** k; if (Number.isInteger(a)) return [a, b]; } })(),
            hint: R`The last digit is in the ${["tenths", "hundredths", "thousandths"][k - 1]} place.`,
            why: [R`There ${k === 1 ? "is 1 decimal place" : `are ${k} decimal places`}, so it is $${n}$ ${["tenths", "hundredths", "thousandths"][k - 1]}: $${F(n, 10 ** k)}$.`, R`Divide top and bottom by $${g}$: $${f.frac(n, 10 ** k)}$.`],
          };
        },
        (r) => {
          let d, n; do { d = r.pick([8, 8, 16 / 2, 40, 125, 200]); n = r.int(1, d - 1); } while (gcd(n, d) > 1);
          const m = 1000 / d, t = n * m, s = String(t).padStart(3, "0");
          return {
            q: R`Write $${F(n, d)}$ as a decimal. What are its three digits after the point?`, a: s.split("").map(Number), labels: [R`\text{tenths}`, R`\text{hundredths}`, R`\text{thousandths}`], show: R`$0.${s}$`, v: [Math.floor((n * 10) / d), Math.floor((n * 100) / d) % 10, Math.floor((n * 1000) / d) % 10],
            hint: R`$${d}$ goes into $1000$ exactly $${m}$ times.`,
            why: [R`$${d}\times ${m}=1000$, so multiply the top and bottom by $${m}$.`, R`$${F(n, d)}=${F(t, 1000)}$.`, R`$${t}$ thousandths is $0.${s}$.`],
          };
        },
        (r) => {
          const t = r.int(0, 2); let n, d, ok, bad, w;
          if (t === 0) { n = r.int(1, 10); d = 11; const s = String(9 * n).padStart(2, "0"), q = s[1] + s[0]; ok = R`0.\overline{${s}}`; bad = [R`0.${s}`, R`0.\overline{${q}}`, R`0.${s[0]}\overline{${s[1]}}`]; w = R`The remainders go $${n}$, $${(10 * n) % 11}$, then $${n}$ again, so the two digits $${s}$ repeat.`; if (s === "09") bad = [R`0.09`, R`0.\overline{90}`, R`0.\overline{9}`]; if (s === "90") bad = [R`0.90`, R`0.\overline{09}`, R`0.\overline{9}`]; } else if (t === 1) { do { n = r.int(1, 8); } while (n % 3 === 0); d = 9; ok = R`0.\overline{${n}}`; bad = [R`0.${n}`, R`0.0\overline{${n}}`, R`0.\overline{${n}0}`]; w = R`The remainder is $${n}$ every time, so the digit $${n}$ repeats forever.`; } else { [n, d, ok, bad] = r.pick([[1, 6, R`0.1\overline{6}`, [R`0.\overline{16}`, R`0.16`, R`0.\overline{6}`]], [5, 6, R`0.8\overline{3}`, [R`0.\overline{83}`, R`0.83`, R`0.\overline{3}`]], [1, 12, R`0.08\overline{3}`, [R`0.\overline{083}`, R`0.083`, R`0.8\overline{3}`]], [5, 12, R`0.41\overline{6}`, [R`0.\overline{416}`, R`0.416`, R`0.4\overline{16}`]], [7, 12, R`0.58\overline{3}`, [R`0.\overline{583}`, R`0.583`, R`0.5\overline{83}`]]]); w = R`After the first ${d === 6 ? "digit" : "two digits"} the same remainder keeps coming back, so only the last digit repeats.`; }
          return {
            lv: 2, q: R`Which decimal is exactly equal to $${F(n, d)}$?`, mc: [ok, ...bad].map((x) => R`$${x}$`), v: (() => { const V = (s) => { const m = /^0\.(\d*)(?:\\overline\{(\d+)\})?$/.exec(s); return Number("0." + m[1] + (m[2] ? m[2].repeat(12).slice(0, 12) : "")); }; return Math.abs(V(ok) - n / d) < 1e-9 && bad.every((b) => Math.abs(V(b) - n / d) > 1e-6); })(),
            hint: R`Divide $${n}.0000$ by $${d}$ and watch for a remainder that comes back.`,
            why: [R`Work out $${n}.0000\div ${d}$ digit by digit: $${(n / d).toFixed(8).slice(0, 8)}\ldots$`, w, R`So $${F(n, d)}=${ok}$. A decimal without the bar stops, so it is only close.`],
          };
        },
        (r) => {
          let n, d; do { d = r.pick([3, 6, 7, 9, 11, 12, 13, 14, 15]); n = r.int(1, 2 * d - 1); } while (gcd(n, d) > 1);
          const t = Math.floor((n * 1000) / d), h = Math.round((n * 100) / d);
          return {
            lv: 2, q: R`Write $${F(n, d)}$ as a decimal rounded to the nearest hundredth.`, a: D(h, 2), show: R`$${dec(h, 2)}$`, v: Number((n / d).toFixed(2)), tol: 0.000001,
            hint: R`Divide $${n}$ by $${d}$ until you have three digits after the point.`,
            why: [R`Divide to three decimal places: $${n}\div ${d}=${dec(t, 3)}\ldots$`, R`The third digit is $${t % 10}$, so round ${t % 10 >= 5 ? "up" : "down"}.`, R`The answer is $${dec(h, 2)}$.`],
          };
        },
        (r) => {
          const good = r.sample([[3, 8], [7, 20], [9, 25], [11, 40], [3, 16], [13, 50], [6, 15], [9, 12], [21, 35]], 2), bad = r.sample([[2, 3], [5, 6], [4, 7], [2, 9], [5, 12], [7, 15], [5, 18], [8, 30], [5, 22]], 3), all = [...good, ...bad];
          const F2 = ([n, d]) => { const e = d / gcd(n, d); return f.factor(e).map(([p, k]) => Array(k).fill(p).join(R`\times `)).join(R`\times `); };
          return {
            lv: 2, q: R`Select every fraction whose decimal **stops** (does not repeat forever).`, multi: all.map((x) => [R`$${F(...x)}$`, good.includes(x)]), v: all.every((x) => (Number.isInteger((x[0] * 1e6) / x[1])) === good.includes(x)),
            hint: R`Put each in lowest terms. Is the bottom made only of $2$s and $5$s?`,
            why: [R`In lowest terms, a decimal stops only if the bottom is built from $2$s and $5$s.`, ...good.map((x) => R`$${F(...x)}$${gcd(...x) > 1 ? R` is $${f.frac(...x)}$, and its` : R`: the`} bottom is $${F2(x)}$, so it stops.`), R`The others have a $3$, $7$ or $11$ left in the bottom (${bad.map((x) => R`$${x[1] / gcd(...x)}=${F2(x)}$`.replace(/^\$(\d+)=\1\$$/, (_, p) => "$" + p + "$")).join(", ")}), so they repeat.`],
          };
        },
        (r) => {
          let S; do { const [a, b] = r.sample([[3, 8], [2, 5], [3, 5], [5, 8], [7, 20], [1, 3], [2, 3], [4, 9], [5, 12], [4, 7]], 2); S = [[a, R`$${F(...a)}$`], [b, R`$${F(...b)}$`]].map(([x, t]) => [x[0] / x[1], t, 1]); S.push(...[0, 1].map(() => { const p = Math.round(r.pick(S)[0] * 100) + r.nz(-6, 6); return [p / 100, R`$${D(p, 2)}$`, 0]; })); S.sort((x, y) => x[0] - y[0]); } while (S.some((x, i) => i && x[0] - S[i - 1][0] < 0.004));
          return {
            lv: 2, q: R`Put these in order, smallest first.`, order: S.map((x) => x[1]), v: S.every((x, i) => !i || x[0] > S[i - 1][0]),
            hint: R`Turn the fractions into decimals by dividing.`,
            why: [R`Change the fractions to decimals: ${S.filter((x) => x[2]).map((x) => R`${x[1]}${Math.abs(x[0] * 1000 - Math.round(x[0] * 1000)) < 1e-9 ? "$=" : R`$\approx`}${x[0].toFixed(3)}$`.replace("$$", "")).join(" and ")}.`, R`Write everything with three decimal places and compare: $${S.map((x) => x[0].toFixed(3)).join("<")}$.`],
          };
        },
        (r) => {
          const two = r.bool(0.65); let n, m, s; do { n = two ? r.int(2, 97) : r.pick([1, 2, 3, 4, 5, 6, 7, 8]); m = two ? 99 : 9; s = two ? String(n).padStart(2, "0") : String(n); } while (two && (n % 11 === 0));
          const g = gcd(n, m), T = two ? 100 : 10;
          return {
            lv: 3, q: R`Write $0.\overline{${s}}$ as a fraction in lowest terms.`, a: [n / g, m / g], labels: ND, v: (() => { const x = Number("0." + s.repeat(two ? 7 : 14)); for (let b = 1; b < 100; b++) if (Math.abs(x * b - Math.round(x * b)) < 1e-9) return [Math.round(x * b), b]; })(),
            hint: R`Call it $x$. What is $${T}x$? Subtract $x$ from it.`,
            why: [R`Let $x=0.${s.repeat(two ? 3 : 4)}\ldots$ ${two ? "Two digits repeat" : "One digit repeats"}, so $${T}x=${n}.${s.repeat(two ? 2 : 3)}\ldots$`, R`Subtract: $${T}x-x=${n}$, so $${m}x=${n}$.`, R`$x=${F(n, m)}$.` + simp(n, m)],
          };
        },
        (r) => {
          const c = r.pick([[[1, 8], 125], [[3, 8], 375], [[5, 8], 625], [[7, 8], 875], [[1, 4], 250], [[3, 4], 750], [[3, 5], 600], [[2, 5], 400]]), w = r.int(1, 5), b = r.int(1, 4) * 1000 + r.int(105, 895), t = w * 1000 + c[1], s = t + b, nm = r.pick(NAMES);
          return {
            lv: 3, q: R`${nm} mixes $${mixRaw(w, ...c[0])}$ kg of cement with ${D(b, 3)} kg of sand. What is the total weight in kg, as a decimal?`, a: D(s, 3), v: w + c[0][0] / c[0][1] + b / 1000,
            hint: R`Change $${F(...c[0])}$ to a decimal first.`,
            why: [R`$${F(...c[0])}=${c[0][0]}\div ${c[0][1]}=${D(c[1], 3)}$, so the cement is $${D(t, 3)}$ kg.`, R`Line up the points: $${dec(t, 3)}+${dec(b, 3)}=${dec(s, 3)}$.`, R`The total is $${D(s, 3)}$ kg.`],
          };
        },
      ],
    },
  });
})();
