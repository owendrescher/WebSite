/* Number Theory */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  const some = (r, pool, k = 4) => {
    let s;
    do { s = r.sample(pool, k); } while (s.every((x) => x[1]) || s.every((x) => !x[1]));
    return { multi: s.map((x) => [x[0], x[1]]), why: s.map((x) => x[2]) };
  };
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  const sum = (a) => a.reduce((x, y) => x + y, 0), prod = (a) => a.reduce((x, y) => x * y, 1), mod = f.mod, gcd = f.gcd, lcm = f.lcm;
  const fac = (n) => (n === 1 ? "1" : f.factor(n).map(([p, e]) => p + (e > 1 ? "^{" + e + "}" : "")).join(R`\cdot`));
  const pw = (a, k, m) => { let o = 1 % m, b = mod(a, m); while (k) { if (k & 1) o = (o * b) % m; b = (b * b) % m; k = Math.floor(k / 2); } return o; };
  const slow = (a, k, m) => { let o = 1 % m; for (let i = 0; i < k; i++) o = mod(o * a, m); return o; };
  const inv = (a, m) => { for (let x = 0; x < m; x++) if (mod(a * x, m) === 1 % m) return x; return NaN; };
  const divs = (n) => range(1, n).filter((d) => n % d === 0);
  const phi = (n) => f.factor(n).reduce((o, [p]) => (o / p) * (p - 1), n), mu = (n) => (f.factor(n).some((x) => x[1] > 1) ? 0 : f.factor(n).length % 2 ? -1 : 1);
  const ord = (a, m) => { let k = 1, x = mod(a, m); while (x !== 1 % m) { x = (x * mod(a, m)) % m; k++; } return k; };
  const primes = (a, b) => range(a, b).filter(f.isPrime), leg = (a, p) => { const x = pw(a, (p - 1) / 2, p); return x === p - 1 ? -1 : x; };
  const primroot = (p) => range(2, p - 1).find((g) => ord(g, p) === p - 1) || 1;
  const bin = (n) => range(0, 20).filter((i) => Math.floor(n / 2 ** i) % 2).map((i) => 2 ** i).reverse();
  const L = (a, p) => R`\left(\frac{${a}}{${p}}\right)`;
  const eu = (a, b) => { const s = []; while (b) { s.push([a, Math.floor(a / b), b, a % b]); [a, b] = [b, a % b]; } return s; };
  const euT = (a, b) => eu(a, b).map(([x, q, y, z]) => R`${x}=${q}\cdot${y}+${z}`);

  MQ.add("numtheory", {
    /* ------------------------------------------------------------ */
    divis: {
      guide: {
        ideas: [
          R`$a\mid b$ means $b=ak$ for an integer $k$. If $a$ divides $b$ and $c$, it divides every combination $bx+cy$.`,
          R`**Division algorithm**: for $b>0$ there are unique $q,r$ with $a=qb+r$ and $0\le r<b$.`,
          R`**Euclid**: $\gcd(a,b)=\gcd(b,\,a\bmod b)$. Repeat until the remainder is $0$.`,
          R`**Bezout**: $\gcd(a,b)$ is the smallest positive value of $ax+by$. So $ax+by=c$ has integer solutions iff $\gcd(a,b)\mid c$.`,
          R`**Euclid's lemma**: if $a\mid bc$ and $\gcd(a,b)=1$, then $a\mid c$. Also $\gcd(a,b)\cdot\lcm(a,b)=ab$.`,
        ],
        approach: [
          R`For a gcd, run the Euclidean algorithm. The answer is the last nonzero remainder.`,
          R`To write $\gcd(a,b)=ax+by$, solve each line for its remainder and substitute from the bottom up.`,
          R`To solve $ax+by=c$: divide by $g=\gcd(a,b)$, find one solution $(x_0,y_0)$, then all are $x=x_0+\frac bgt$, $y=y_0-\frac agt$.`,
          R`For the gcd of expressions in $n$, combine them to eliminate $n$. The gcd divides what is left.`,
        ],
        ex: {
          q: R`Find $\gcd(84,30)$ and write it as $84x+30y$.`,
          s: [R`$84=2\cdot30+24$, $\ 30=1\cdot24+6$, $\ 24=4\cdot6+0$. So the gcd is $6$.`, R`Back-substitute: $6=30-24=30-(84-2\cdot30)$.`, R`So $6=-1\cdot84+3\cdot30$.`],
          a: R`$\gcd=6$, with $x=-1$, $y=3$`,
        },
        traps: [
          R`$a\mid bc$ does not give $a\mid b$ or $a\mid c$ unless $a$ is prime or coprime to one of them: $6\mid4\cdot9$.`,
          R`Remainders are never negative: $-17=-4\cdot5+3$, so the remainder is $3$, not $-2$.`,
          R`$\gcd\cdot\lcm=$ product works for two numbers, not for three.`,
        ],
        fig: fig.draw(330, 140, [P.rect(5, 10, 120, 120, { c: 1, fill: true }), P.rect(125, 10, 120, 120, { c: 1, fill: true }), P.rect(245, 10, 80, 80, { c: 2, fill: true }), P.rect(245, 90, 40, 40, { c: 3, fill: true }), P.rect(285, 90, 40, 40, { c: 3, fill: true }), P.text(65, 70, "6×6"), P.text(185, 70, "6×6"), P.text(285, 50, "4×4"), P.text(265, 110, "2×2", { size: 12 }), P.text(305, 110, "2×2", { size: 12 })], "A 16 by 6 rectangle cut into squares of side 6, 4 and 2"),
        figcap: R`Euclid on $16,6$: cut off the largest squares. $16=2\cdot6+4$, $6=1\cdot4+2$, $4=2\cdot2$. The last square has side $\gcd=2$.`,
      },
      qs: [
        (r) => {
          const b = r.int(6, 25), q = r.int(3, 20), rem = r.int(1, b - 1), neg = r.bool(0.7), a = neg ? -(q * b + rem) : q * b + rem, Q = Math.floor(a / b), Z = a - Q * b;
          let v = 0, w = a;
          while (w < 0) { w += b; v--; }
          while (w >= b) { w -= b; v++; }
          return { q: R`Write $${a}=q\cdot${b}+r$ with $0\le r<${b}$. Find $q$ and $r$.`, a: [Q, Z], labels: ["q", "r"], v: [v, w], hint: R`$q\cdot${b}$ must be the largest multiple of $${b}$ that is at most $${a}$.`, why: [R`The multiples of $${b}$ around $${a}$ are $${Q * b}$ and $${(Q + 1) * b}$.`, R`Take the lower one, so that the remainder is not negative: $q=${Q}$.`, R`$r=${a}-(${Q * b})=${Z}$.`] };
        },
        (r) => {
          let g, x, y, a, b;
          do { g = r.int(2, 20); x = r.int(5, 40); y = r.int(4, x - 1); a = g * x; b = g * y; } while (gcd(x, y) > 1 || eu(a, b).length < 3 || eu(a, b).length > 6);
          let v = b;
          while (a % v || b % v) v--;
          let l = a;
          while (l % b) l += a;
          return { q: R`Find $\gcd(${a},${b})$ and $\lcm(${a},${b})$.`, a: [g, (a * b) / g], labels: [R`\gcd`, R`\lcm`], v: [v, l], hint: R`Divide $${a}$ by $${b}$, then $${b}$ by the remainder, and so on.`, why: [R`Euclid: $${euT(a, b).join(R`,\ `)}$.`, R`The last nonzero remainder is $${g}$.`, R`$\lcm=\frac{${a}\cdot${b}}{${g}}=${(a * b) / g}$.`] };
        },
        (r) => {
          let g, a, b, x;
          do { g = r.int(1, 6); a = g * r.int(5, 40); b = g * r.int(5, 40); } while (gcd(a, b) !== g || a <= b || eu(a, b).length < 3 || eu(a, b).length > 5 || a % b === 0);
          const B = b / g;
          x = inv(a / g, B);
          const y = (g - a * x) / b;
          let v;
          for (let i = 0; i < B; i++) if ((g - a * i) % b === 0) v = i;
          return { lv: 2, q: R`Find $d=\gcd(${a},${b})$ and integers $x,y$ with $${a}x+${b}y=d$, where $0\le x<${B}$.`, a: [g, x, y], labels: ["d", "x", "y"], v: [g, v, (g - a * v) / b], hint: R`Run Euclid, substitute back, then shift $x$ by multiples of $${B}$ into the range.`, why: [R`Euclid: $${euT(a, b).join(R`,\ `)}$. So $d=${g}$.`, R`Substituting back gives one solution. Adding $${B}$ to $x$ and subtracting $${a / g}$ from $y$ gives another, so exactly one has $0\le x<${B}$.`, R`It is $x=${x}$, $y=${y}$. Check: $${a}\cdot${x}+${b}\cdot(${y})=${a * x}${f.sg(b * y)}=${g}$.`] };
        },
        (r) => {
          let a, b, c, S;
          do { a = r.int(3, 15); b = r.int(3, 15); c = r.int(60, 250); S = range(0, c).filter((x) => a * x <= c && (c - a * x) % b === 0).map((x) => [x, (c - a * x) / b]); } while (a === b || (S.length < 2 && !(S.length === 0 && c % gcd(a, b) && c % 4 === 0)) || S.length > 9);
          const g = gcd(a, b);
          let v = 0;
          for (let x = 0; x <= c; x++) for (let y = 0; y <= c; y++) if (a * x + b * y === c) v++;
          return { lv: 2, q: R`Pens cost $${a}$ dollars and books cost $${b}$ dollars. In how many ways can you spend exactly $${c}$ dollars on pens and books (zero of either is allowed)?`, a: S.length, v, hint: R`Solve $${a}x+${b}y=${c}$ in integers $x,y\ge0$.`, why: S.length ? [R`$${a}x+${b}y=${c}$ with $\gcd(${a},${b})=${g}$, which divides $${c}$.`, R`The smallest $x\ge0$ that works is $x=${S[0][0]}$, $y=${S[0][1]}$. The others come from adding $${b / g}$ to $x$ and subtracting $${a / g}$ from $y$${g > 1 ? R` (the coefficients divided by $${g}$)` : ''}.`, R`Staying nonnegative: $(x,y)=${S.map((s) => `(${s})`).join(",")}$. That is $${S.length}$.`] : [R`$\gcd(${a},${b})=${g}$ divides the left side of $${a}x+${b}y=${c}$.`, R`But $${g}\nmid${c}$, so there are no solutions: $0$ ways.`] };
        },
        (r) => {
          let a, b, c, d, D;
          do { a = r.int(1, 5); c = r.int(1, 7); b = r.nz(-6, 7); d = r.nz(-6, 7); D = Math.abs(a * d - b * c); } while (D < 2 || D > 30 || gcd(a, b) > 1 || gcd(c, d) > 1 || a === c || divs(D).length < 2);
          const S = [...new Set(range(0, D - 1).map((n) => gcd(a * n + b, c * n + d)))].sort((x, y) => x - y), V = [...new Set(range(-200, 200).map((n) => { const p = Math.abs(a * n + b), q = Math.abs(c * n + d); let g = Math.max(p, q); if (p && q) { g = Math.min(p, q); while (p % g || q % g) g--; } return g; }))].sort((x, y) => x - y);
          const g = gcd(a, c), u = c / g, w = a / g;
          return { lv: 2, q: R`As $n$ runs over all integers, which values does $\gcd(${f.poly([a, b], "n")},\ ${f.poly([c, d], "n")})$ take? List each once.`, set: S, v: V, hint: R`Combine the two expressions so that $n$ cancels.`, why: [R`A common divisor $g$ also divides $${f.co(u)}(${f.poly([a, b], "n")})-${f.co(w)}(${f.poly([c, d], "n")})=${u * b - w * d}$.`, R`So $g\in\{${divs(Math.abs(u * b - w * d)).join(",")}\}$. Now test which of these really occur.`, R`$${S.map((s) => { const n = range(0, D).find((k) => gcd(a * k + b, c * k + d) === s); return R`n=${n}\text{ gives }${s}`; }).join(R`,\ `)}$.${divs(Math.abs(u * b - w * d)).length > S.length ? " The remaining divisors never occur, as checking all remainders of $n$ shows." : ""}`] };
        },
        (r) => ({
          lv: 2, q: R`$a,b,c$ are positive integers. Which statements are always true?`, hint: R`Try small values such as $a=4$ or $a=6$.`,
          ...some(r, [
            [R`If $a\mid b+c$, then $a\mid b$ and $a\mid c$`, false, R`$2\mid1+1$ but $2\nmid1$, so $a\mid b+c$ doesn't give $a\mid b$.`],
            [R`If $a\mid b$ and $a\mid b+c$, then $a\mid c$`, true, R`$c=(b+c)-b$ is a combination of multiples of $a$, so $a\mid c$.`],
            [R`If $a\mid bc$ and $\gcd(a,b)=1$, then $a\mid c$`, true, R`If $ax+by=1$, then $c=acx+bcy$, and $a$ divides both terms. So $a\mid c$.`],
            [R`If $a\mid b^2$, then $a\mid b$`, false, R`$4\mid2^2$ but $4\nmid2$, so $a\mid b^2$ isn't enough.`],
            [R`If $a^2\mid b^2$, then $a\mid b$`, true, R`$a^2\mid b^2$ means each prime has $2\alpha\le2\beta$, so $\alpha\le\beta$, and $a\mid b$.`],
            [R`If $\gcd(a,b)=\gcd(a,c)=1$, then $\gcd(a,bc)=1$`, true, R`A prime dividing $a$ and $bc$ would divide $b$ or $c$, contradicting $\gcd(a,b)=\gcd(a,c)=1$.`],
            [R`$\gcd(a+b,a-b)=\gcd(a,b)$ when $a>b$`, false, R`$a=3,b=1$: $\gcd(4,2)=2$ but $\gcd(3,1)=1$.`],
            [R`$\gcd(a^2,b^2)=\gcd(a,b)^2$`, true, R`For each prime, $\min(2\alpha,2\beta)=2\min(\alpha,\beta)$. So $\gcd(a^2,b^2)=\gcd(a,b)^2$.`],
            [R`$\gcd(a,b,c)\cdot\lcm(a,b,c)=abc$`, false, R`$a=b=c=2$: $\gcd\cdot\lcm=2\cdot2=4$, but $abc=8$.`],
          ]),
        }),
        (r) => {
          let a, b;
          do { a = r.int(3, 12); b = r.int(3, 14); } while (gcd(a, b) > 1 || a === b);
          const ok = (n) => range(0, n).some((x) => a * x <= n && (n - a * x) % b === 0), A = ((a - 1) * (b - 1)) / 2;
          return { lv: 3, q: R`How many positive integers can **not** be written as $${a}x+${b}y$ with integers $x,y\ge0$?`, a: A, v: range(1, a * b).filter((n) => !ok(n)).length, hint: R`For coprime $a,b$, exactly one of $n$ and $ab-a-b-n$ is representable.`, why: [R`$\gcd(${a},${b})=1$, and the largest number that can't be written this way is $${a}\cdot${b}-${a}-${b}=${a * b - a - b}$.`, R`For $0\le n\le${a * b - a - b}$ exactly one of $n$ and $${a * b - a - b}-n$ is representable, so half of these $${a * b - a - b + 1}$ numbers are not.`, R`$\frac{(${a}-1)(${b}-1)}2=${A}$.`] };
        },
        {
          lv: 2, q: R`Order this proof: if a prime $p$ divides $ab$, then $p\mid a$ or $p\mid b$.`,
          order: [R`Suppose $p\mid ab$ and $p\nmid a$. We show $p\mid b$.`, R`The only positive divisors of $p$ are $1$ and $p$, and $p\nmid a$, so $\gcd(p,a)=1$.`, R`By Bezout there are integers $x,y$ with $px+ay=1$.`, R`Multiply by $b$: $pbx+aby=b$.`, R`$p$ divides $pbx$ and, since $p\mid ab$, also $aby$. So $p\mid b$.`],
          why: [R`To prove “$A$ or $B$”, assume $A$ fails and prove $B$.`, R`Primality is used once, to get $\gcd(p,a)=1$. Bezout then turns that into an equation.`, R`Multiplying by $b$ brings in $ab$, which is where the hypothesis applies.`],
        },
        {
          lv: 3, q: R`Write a proof: if $\gcd(a,b)=1$, $a\mid c$ and $b\mid c$, then $ab\mid c$. Give an example showing that $\gcd(a,b)=1$ is needed.`,
          proof: {
            model: [R`Write $c=aj=bk$ with integers $j,k$. By Bezout there are integers $x,y$ with $ax+by=1$.`, R`Multiply by $c$: $c=acx+bcy$.`, R`In the first term put $c=bk$, in the second $c=aj$: $c=ab(kx)+ab(jy)=ab(kx+jy)$.`, R`So $ab\mid c$. Without coprimality it can fail: $4\mid12$ and $6\mid12$, but $24\nmid12$.`],
            rubric: [R`Uses Bezout (or Euclid's lemma, or unique factorization) to exploit $\gcd(a,b)=1$`, R`Substitutes $c=bk$ and $c=aj$ in the right places`, R`Ends with $c=ab\cdot(\text{integer})$`, R`Gives a concrete counterexample with $\gcd(a,b)>1$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    primes: {
      guide: {
        ideas: [
          R`**Fundamental theorem**: every integer $n>1$ is a product of primes in exactly one way, up to order.`,
          R`Write $v_p(n)$ for the exponent of $p$ in $n$. Then $a\mid b$ iff $v_p(a)\le v_p(b)$ for every $p$. The gcd takes minimums and the lcm maximums.`,
          R`If $n>1$ has no prime factor $p\le\sqrt n$, then $n$ is prime.`,
          R`**Legendre**: $v_p(n!)=\left\lfloor\frac np\right\rfloor+\left\lfloor\frac n{p^2}\right\rfloor+\left\lfloor\frac n{p^3}\right\rfloor+\cdots$`,
          R`There are infinitely many primes, with about $\frac n{\ln n}$ of them up to $n$. There are also arbitrarily long gaps: $n!+2,\dots,n!+n$ are all composite.`,
        ],
        approach: [
          R`Turn questions about divisors, squares and lcms into questions about exponents, one prime at a time.`,
          R`Perfect square: all exponents even. Perfect $k$th power: all exponents divisible by $k$.`,
          R`Trailing zeros of $n!$ in base $b$: factor $b=\prod p^e$ and take the smallest of $\lfloor v_p(n!)/e\rfloor$.`,
          R`To prove there are infinitely many primes of some kind, build a number that a finite list can't factor.`,
        ],
        ex: {
          q: R`How many zeros are at the end of $100!$ ?`,
          s: [R`A zero needs a factor $10=2\cdot5$, and there are more $2$s than $5$s.`, R`$v_5(100!)=\lfloor\frac{100}5\rfloor+\lfloor\frac{100}{25}\rfloor=20+4=24$.`],
          a: R`$24$`,
        },
        traps: [
          R`$p_1p_2\cdots p_n+1$ need not be prime: $2\cdot3\cdot5\cdot7\cdot11\cdot13+1=59\cdot509$.`,
          R`Multiples of $25$ contribute a second factor $5$ in Legendre's formula. Don't stop at $\lfloor n/5\rfloor$.`,
          R`$1$ is not prime. Otherwise factorization would not be unique.`,
        ],
        fig: fig.draw(320, 150, range(1, 50).flatMap((n) => { const x = 18 + ((n - 1) % 10) * 31, y = 18 + Math.floor((n - 1) / 10) * 28; return [...(f.isPrime(n) ? [P.circle(x, y, 12, { c: 2, w: 1.6 })] : []), P.text(x, y, n, { size: 13, c: f.isPrime(n) ? 2 : undefined })]; }), "Numbers 1 to 50 with the primes circled"),
        figcap: R`To find the primes up to $50$, cross out multiples of $2,3,5,7$. No more are needed, as $\sqrt{50}<11$.`,
      },
      qs: [
        (r) => {
          let n;
          do { n = r.int(150, 3000); } while (n % 2 === 0 || n % 5 === 0);
          const s = Math.floor(Math.sqrt(n)), p = primes(2, s), A = p[p.length - 1];
          return { q: R`To decide whether $${n}$ is prime by trial division, you need to test prime divisors only up to which prime?`, a: A, v: (() => { let b = 2; for (let i = 2; i * i <= n; i++) if (range(2, i - 1).every((j) => i % j)) b = i; return b; })(), hint: R`If $n=ab$, then one factor is at most $\sqrt n$.`, why: [R`If $${n}=ab$ with $a\le b$, then $a\le\sqrt{${n}}\approx${Math.sqrt(n).toFixed(1)}$.`, R`The largest prime up to $${s}$ is $${A}$.`, f.isPrime(n) ? R`(Testing them shows that $${n}$ is prime.)` : R`(Testing them shows $${n}=${fac(n)}$.)`] };
        },
        (r) => {
          const ps = r.sample([2, 3, 5, 7, 11], 3).sort((a, b) => a - b), A = ps.map(() => r.int(0, 4)), B = ps.map(() => r.int(0, 4));
          if (!sum(A)) A[0] = 2;
          if (!sum(B)) B[1] = 3;
          const T = (e) => ps.map((p, i) => [p, e[i]]).filter((x) => x[1]).map(([p, e2]) => p + (e2 > 1 ? `^{${e2}}` : "")).join(R`\cdot`), g = prod(ps.map((p, i) => p ** Math.min(A[i], B[i]))), l = A.map((a, i) => Math.max(a, B[i]));
          const bg = (a, b) => { while (b) [a, b] = [b, a % b]; return a; }, a = prod(ps.map((p, i) => p ** A[i])), b = prod(ps.map((p, i) => p ** B[i]));
          return { q: R`Let $a=${T(A)}$ and $b=${T(B)}$. Find $\gcd(a,b)$, and the number of positive divisors of $\lcm(a,b)$.`, a: [g, prod(l.map((x) => x + 1))], labels: [R`\gcd(a,b)`, R`\tau(\lcm(a,b))`], v: [bg(a, b), prod(f.factor((a / bg(a, b)) * b).map((x) => x[1] + 1))], hint: R`Take the minimum exponent of each prime for the gcd, and the maximum for the lcm.`, why: [R`Minimum exponents: $\gcd=${ps.map((p, i) => `${p}^{${Math.min(A[i], B[i])}}`).join(R`\cdot`)}=${g}$.`, R`Maximum exponents: $\lcm=${T(l)}$.`, R`A divisor of the lcm picks each exponent from $0$ up to the maximum: $${l.map((x) => `(${x}+1)`).join("")}=${prod(l.map((x) => x + 1))}$.`] };
        },
        (r) => {
          const p = r.pick([2, 3, 5, 7]), n = r.int(40, 400), t = [];
          for (let q = p; q <= n; q *= p) t.push([q, Math.floor(n / q)]);
          let v = 0;
          for (let i = 1; i <= n; i++) { let m = i; while (m % p === 0) { m /= p; v++; } }
          return { q: R`What is the largest $k$ such that $${p}^k$ divides $${n}!$ ?`, a: sum(t.map((x) => x[1])), v, hint: R`Count the multiples of $${p}$, then of $${p * p}$, and so on.`, why: [R`Each multiple of $${p}$ gives one factor $${p}$, each multiple of $${p * p}$ one more, and so on.`, R`$${t.map(([q]) => R`\left\lfloor\tfrac{${n}}{${q}}\right\rfloor`).join("+")}=${t.map((x) => x[1]).join("+")}=${sum(t.map((x) => x[1]))}$.`] };
        },
        (r) => {
          const b = r.pick([6, 8, 9, 10, 12, 15, 18, 20, 24, 40, 45]), n = r.int(30, 250), V = (p) => { let s = 0, m = n; while (m) { m = Math.floor(m / p); s += m; } return s; }, F = f.factor(b), z = F.map(([p, e]) => Math.floor(V(p) / e)), A = Math.min(...z);
          let x = 1n, v = 0;
          for (let i = 2; i <= n; i++) x *= BigInt(i);
          while (x % BigInt(b) === 0n) { x /= BigInt(b); v++; }
          return { lv: 2, q: R`With how many zeros does $${n}!$ end when it is written in base $${b}$?`, a: A, v, hint: R`Find the largest power of $${b}$ that divides $${n}!$.`, why: [R`We need the largest $k$ with $${b}^k\mid${n}!$, where $${b}=${fac(b)}$.`, R`Legendre: $${F.map(([p]) => `v_{${p}}(${n}!)=${V(p)}`).join(R`,\ `)}$.`, R`${F.some((y) => y[1] > 1) || F.length > 1 ? R`So $k$ is at most $${F.map(([p, e], i) => (e > 1 ? R`\lfloor${V(p)}/${e}\rfloor=` : "") + z[i]).join(R`$ and $`)}$. ` : ""}The smallest bound gives $k=${A}$.`] };
        },
        (r) => {
          const ps = r.sample([2, 3, 5, 7], 3).sort((a, b) => a - b), k = r.pick([2, 2, 3]), e = ps.map(() => r.int(1, 4));
          if (e.every((x) => x % k === 0)) e[0] = 1;
          const need = e.map((x) => mod(-x, k)), m = prod(ps.map((p, i) => p ** need[i])), n = prod(ps.map((p, i) => p ** e[i]));
          let v = 1;
          while (Math.round(Math.pow(n * v, 1 / k)) ** k !== n * v) v++;
          return { lv: 2, q: R`Find the smallest positive integer $m$ for which $${n}\cdot m$ is a perfect ${k === 2 ? "square" : "cube"}.`, a: m, v: m < 5000 ? v : undefined, hint: R`Factor $${n}$ and look at the exponents.`, why: [R`$${n}=${fac(n)}$.`, R`A perfect ${k === 2 ? "square" : "cube"} has all exponents divisible by $${k}$. The exponents $${e.join(",")}$ need $${need.join(",")}$ more.`, R`$m=${ps.map((p, i) => [p, need[i]]).filter((x) => x[1]).map(([p, q]) => p + (q > 1 ? `^${q}` : "")).join(R`\cdot`)}${need.filter(Boolean).length === 1 && Math.max(...need) === 1 ? "" : "=" + m}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Select the true statements.`, hint: R`Think in terms of exponents, and test small primes.`,
          ...some(r, [
            [R`If $n>1$ and no prime $p\le\sqrt n$ divides $n$, then $n$ is prime`, true, R`A composite $n=ab$ has a factor at most $\sqrt n$, hence a prime factor at most $\sqrt n$.`],
            [R`If $p_1,\dots,p_k$ are the first $k$ primes, then $p_1\cdots p_k+1$ is prime`, false, R`$2\cdot3\cdot5\cdot7\cdot11\cdot13+1=30031=59\cdot509$, so $p_1\cdots p_k+1$ need not be prime.`],
            [R`There are $1000$ consecutive composite integers`, true, R`$1001!+2,\dots,1001!+1001$ are $1000$ consecutive composites: $k$ divides $1001!+k$.`],
            [R`If $ab$ is a perfect square and $\gcd(a,b)=1$, then $a$ and $b$ are squares ($a,b>0$)`, true, R`Each prime lies in only one of $a,b$, with the even exponent it has in $ab$. So $a$ and $b$ are squares.`],
            [R`If $ab$ is a perfect square, then $a$ and $b$ are squares ($a,b>0$)`, false, R`$2\cdot8=16$ is a square, but $2$ and $8$ are not.`],
            [R`$n^2+n+41$ is prime for every integer $n\ge0$`, false, R`At $n=40$, $n^2+n+41=40\cdot41+41=41^2$.`],
            [R`If $p$ is prime and $p\mid a^k$, then $p^k\mid a^k$`, true, R`$p\mid a^k$ gives $p\mid a$ (Euclid's lemma), so $p^k\mid a^k$.`],
            [R`Every prime greater than $3$ is $1$ or $5$ mod $6$`, true, R`Remainders $0,2,3,4$ mod $6$ force a factor $2$ or $3$, so a prime above $3$ is $1$ or $5$ mod $6$.`],
            [R`If $2^n-1$ is prime, then $n$ is prime; and conversely`, false, R`$n$ must be prime for $2^n-1$ to be, but $2^{11}-1=23\cdot89$ shows the converse fails.`],
          ]),
        }),
        {
          lv: 2, q: R`Order this proof that there are infinitely many primes.`,
          order: [R`Suppose $p_1,\dots,p_k$ are all the primes.`, R`Let $N=p_1p_2\cdots p_k+1$.`, R`$N>1$, so some prime $q$ divides $N$.`, R`By assumption $q$ is one of the $p_i$, so $q$ divides $p_1p_2\cdots p_k$.`, R`Then $q$ divides $N-p_1\cdots p_k=1$, which is impossible.`],
          why: [R`The finite list comes first, because $N$ is built from it.`, R`The argument uses a prime factor $q$ of $N$. It does not claim that $N$ itself is prime.`, R`$q$ divides two consecutive integers, hence their difference $1$: the contradiction.`],
        },
        {
          lv: 3, q: R`Claim: there are infinitely many primes of the form $4k+1$. Which step of this argument is the first to fail?`,
          mc: [R`1. Suppose $p_1,\dots,p_m$ are all the primes of the form $4k+1$, and let $N=4p_1\cdots p_m+1$.`, R`2. $N$ is odd and bigger than $1$, so it has an odd prime factor $q$.`, R`3. $N$ has the form $4k+1$, so it has a prime factor of the form $4k+1$.`, R`4. That prime factor is none of the $p_i$, a contradiction.`], keep: true, ans: 2,
          hint: R`Factor $21$.`,
          why: [R`Steps 1 and 2 are fine.`, R`Step 3 fails: $21=3\cdot7$ has the form $4k+1$ although both prime factors have the form $4k+3$.`, R`The same idea works for $4k+3$, because a product of $4k+1$ primes is again $4k+1$. For $4k+1$, use $N=(2p_1\cdots p_m)^2+1$ instead.`],
        },
        {
          lv: 3, q: R`Write a proof: there are infinitely many primes of the form $4k+3$.`,
          hint: R`Given $p_1,\dots,p_m$ of this form, consider $N=4p_1\cdots p_m-1$.`,
          proof: {
            model: [R`Suppose $p_1,\dots,p_m$ are all the primes of the form $4k+3$ (there is at least one, $3$). Let $N=4p_1\cdots p_m-1$. Then $N>1$ and $N\equiv3\pmod4$.`, R`$N$ is odd, so its prime factors are $1$ or $3$ mod $4$. If all were $1$ mod $4$, their product $N$ would be $1$ mod $4$. So some prime $q\equiv3\pmod4$ divides $N$.`, R`By assumption $q=p_i$ for some $i$, so $q$ divides $4p_1\cdots p_m$.`, R`Then $q$ divides $4p_1\cdots p_m-N=1$, a contradiction. So there are infinitely many.`],
            rubric: [R`Builds $N\equiv3\pmod4$ from a supposedly complete list`, R`Shows that $N$ has a prime factor $\equiv3\pmod4$, because products of numbers $\equiv1$ are $\equiv1$`, R`Shows that this factor is not on the list`, R`States the contradiction`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    congr: {
      guide: {
        ideas: [
          R`$a\equiv b\pmod m$ means $m\mid a-b$, or equivalently that $a$ and $b$ leave the same remainder on division by $m$.`,
          R`Congruences can be added, subtracted, multiplied and raised to powers. So you may replace any number by a smaller equivalent one at any time.`,
          R`**Cancelling**: $ac\equiv bc\pmod m$ gives $a\equiv b\pmod{m/\gcd(c,m)}$. You may cancel $c$ with the same modulus only if $\gcd(c,m)=1$.`,
          R`Since $10\equiv1\pmod9$ and $10\equiv-1\pmod{11}$, a number is congruent to its digit sum mod $9$, and to its alternating digit sum (from the right) mod $11$.`,
        ],
        approach: [
          R`Reduce early and use negatives: $13\equiv-1\pmod{14}$ makes powers easy.`,
          R`For $a^k$, square repeatedly, or find a small power that is $\pm1$.`,
          R`To solve a polynomial congruence with a small modulus, test every residue.`,
          R`To show an equation has no integer solutions, look at it mod a small number ($3,4,5,7,8,9$) and list the possible residues.`,
        ],
        ex: {
          q: R`Find the last two digits of $7^{202}$.`,
          s: [R`Work mod $100$: $7^2=49$ and $7^4=49^2=2401\equiv1$.`, R`$202=4\cdot50+2$, so $7^{202}\equiv(7^4)^{50}\cdot7^2\equiv49$.`],
          a: R`$49$`,
        },
        traps: [
          R`Exponents do not reduce mod $m$: $5\equiv0\pmod5$, but $2^5=32\equiv2$ while $2^0=1$.`,
          R`$ab\equiv0\pmod m$ does not force $a\equiv0$ or $b\equiv0$ unless $m$ is prime: $2\cdot3\equiv0\pmod6$.`,
          R`$6x\equiv6y\pmod{15}$ gives $x\equiv y\pmod5$ only, not mod $15$.`,
        ],
        fig: fig.draw(200, 200, [P.circle(100, 100, 82, { c: 0, w: 1.6 }), ...range(0, 11).map((i) => P.text(100 + 66 * Math.sin((i * Math.PI) / 6), 100 - 66 * Math.cos((i * Math.PI) / 6), i, { size: 14, c: [9, 2].includes(i) ? 2 : undefined })), P.arrow(100, 100, 100 + 44 * Math.sin((9 * Math.PI) / 6), 100 - 44 * Math.cos((9 * Math.PI) / 6), { c: 1 }), P.arrow(100, 100, 100 + 44 * Math.sin((2 * Math.PI) / 6), 100 - 44 * Math.cos((2 * Math.PI) / 6), { c: 2 })], "Clock with twelve hours"),
        figcap: R`Arithmetic mod $12$: $9+5\equiv2$.`,
      },
      qs: [
        (r) => {
          const m = r.int(7, 19), a = r.int(20, 150), b = r.int(20, 150), c = r.int(20, 150), A = mod(a * b - c, m);
          return { q: R`Find the remainder of $${a}\cdot${b}-${c}$ on division by $${m}$.`, a: A, v: mod((a % m) * (b % m) - (c % m), m), hint: R`Reduce $${a}$, $${b}$ and $${c}$ mod $${m}$ first.`, why: [R`$${a}\equiv${a % m}$, $\ ${b}\equiv${b % m}$, $\ ${c}\equiv${c % m}\pmod{${m}}$.`, R`$${a % m}\cdot${b % m}-${c % m}=${(a % m) * (b % m) - (c % m)}\equiv${A}\pmod{${m}}$.`] };
        },
        (r) => {
          const m = r.pick([10, 10, 100, 13, 17, 11, 7, 9]), a = r.int(2, 9), k = r.int(30, 400);
          if (m === 100 && gcd(a, 10) > 1) return { q: R`Find the last digit of $${a}^{${k}}$.`, a: pw(a, k, 10), v: slow(a, k, 10), hint: R`Write down the last digits of $${a}^1,${a}^2,${a}^3,\dots$ until they repeat.`, why: (() => { const c = [a]; while (!c.includes((c[c.length - 1] * a) % 10)) c.push((c[c.length - 1] * a) % 10); return [R`The last digits of the powers of $${a}$ repeat: $${c.join(",")},\dots$, with period $${c.length}$.`, R`$${k}=${c.length}\cdot${Math.floor((k - 1) / c.length)}+${((k - 1) % c.length) + 1}$, so $${a}^{${k}}$ ends like the term number $${((k - 1) % c.length) + 1}$: $${pw(a, k, 10)}$.`]; })() };
          const A = pw(a, k, m), B = bin(k), sq = [];
          for (let e = 1; e <= B[0]; e *= 2) sq.push([e, pw(a, e, m)]);
          return { lv: 2, q: m === 10 ? R`Find the last digit of $${a}^{${k}}$.` : m === 100 ? R`Find the remainder of $${a}^{${k}}$ on division by $100$.` : R`Find the remainder of $${a}^{${k}}$ on division by $${m}$.`, a: A, v: slow(a, k, m), hint: R`Square repeatedly mod $${m}$, or look for a power that is $\pm1$.`, why: [R`Squaring repeatedly mod $${m}$: $${sq.map(([e, x]) => R`${a}^{${e}}\equiv${x}`).join(R`,\ `)}$.`, R`$${k}=${B.join("+")}$.`, R`So $${a}^{${k}}\equiv${B.map((e) => pw(a, e, m)).join(R`\cdot`)}\equiv${A}\pmod{${m}}$.`] };
        },
        (r) => {
          const nine = r.bool(), L2 = r.int(5, 6);
          let d, i, S;
          do { d = range(1, L2).map((x) => r.int(x === 1 ? 1 : 0, 9)); i = r.int(1, L2 - 1); S = range(0, 9).filter((x) => { const e = d.slice(); e[i] = x; return Number(e.join("")) % (nine ? 9 : 11) === 0; }); } while (S.length !== 1);
          const p = L2 - 1 - i, rest = sum(d.map((x, j) => (j === i ? 0 : nine ? x : ((L2 - 1 - j) % 2 ? -1 : 1) * x)));
          return { q: R`Which digit $d$ makes $${d.map((x, j) => (j === i ? "d" : x)).join(R`\,`)}$ (written in decimal digits) divisible by $${nine ? 9 : 11}$?`, a: S[0], v: range(0, 9).find((x) => mod(rest + (nine || p % 2 === 0 ? x : -x), nine ? 9 : 11) === 0), hint: nine ? R`A number is congruent to its digit sum mod $9$.` : R`Mod $11$, use the alternating digit sum, starting with $+$ at the units digit.`, why: nine ? [R`The other digits add up to $${rest}$.`, R`We need $${rest}+d\equiv0\pmod9$. Among $0,\dots,9$ only $d=${S[0]}$ works: $${rest + S[0]}=9\cdot${(rest + S[0]) / 9}$.`] : [R`$10\equiv-1\pmod{11}$, so add the digits with alternating signs, starting with $+$ on the right. The known digits give $${rest}$ and $d$ has sign $${p % 2 ? "-" : "+"}$.`, R`We need $${rest}${p % 2 ? "-" : "+"}d\equiv0\pmod{11}$, so $d=${S[0]}$.`] };
        },
        (r) => {
          let m, b, c, S;
          do { m = r.int(5, 13); b = r.int(0, 5); c = r.int(-6, 6); S = range(0, m - 1).filter((x) => mod(x * x + b * x + c, m) === 0); } while (S.length < 2 || (b === 0 && c === 0));
          return { lv: 2, q: R`Find all solutions of $${f.poly([1, b, c])}\equiv0\pmod{${m}}$ with $0\le x<${m}$.`, set: S, v: range(m * 7, m * 8 - 1).filter((x) => (x * x + b * x + c) % m === 0).map((x) => x - 7 * m), hint: R`There are only $${m}$ residues to test.`, why: [R`Evaluate mod $${m}$ at each residue:`, f.table(["x", ...range(0, m - 1)], [[R`\text{value}`, ...range(0, m - 1).map((x) => mod(x * x + b * x + c, m))]]), R`The zeros are at $x=${S.join(",\\,")}$.${S.length > 2 ? R` A quadratic can have more than two roots here because $${m}$ is not prime.` : ""}`] };
        },
        (r) => {
          const g = r.int(2, 8), c = g * r.int(1, 6), M = r.int(2, 9), m = g * M, G = gcd(c, m);
          const ok = (n) => { for (let x = 0; x < m; x++) if ((c * x) % m === 0 && x % n) return false; return true; };
          let v = m;
          while (!(m % v === 0 && ok(v) && (c * v) % m === 0)) v--;
          return { lv: 2, q: R`$${c}x\equiv${c}y\pmod{${m}}$ holds exactly when $x\equiv y\pmod n$. Find $n$.`, a: m / G, v, hint: R`Write it as $${m}\mid${c}(x-y)$ and divide by the gcd.`, why: [R`It says $${m}\mid${c}(x-y)$, and $\gcd(${c},${m})=${G}$.`, R`Dividing by $${G}$: $${m / G}\mid${c / G}(x-y)$, and $${c / G}$ is coprime to $${m / G}$.`, R`So it is equivalent to $${m / G}\mid x-y$, that is $n=${m / G}$.`] };
        },
        (r) => {
          const k = r.int(0, 5), t = r.int(1, 20);
          const E = [
            ["x^2+y^2", 2, (v) => v[0] ** 2 + v[1] ** 2, 4 * t + 3, 4, R`Squares are $0,1$ mod $4$, so $x^2+y^2$ is $0,1$ or $2$ mod $4$.`],
            ["x^2-5y^2", 2, (v) => v[0] ** 2 - 5 * v[1] ** 2, 5 * t + r.pick([2, 3]), 5, R`Mod $5$ the left side is $x^2$, which is $0,1$ or $4$.`],
            ["x^2-3y^2", 2, (v) => v[0] ** 2 - 3 * v[1] ** 2, 3 * t + 2, 3, R`Mod $3$ the left side is $x^2$, which is $0$ or $1$.`],
            ["x^3+y^3+z^3", 3, (v) => v[0] ** 3 + v[1] ** 3 + v[2] ** 3, 9 * t + r.pick([4, 5]), 9, R`Cubes are $0,1,8$ mod $9$, that is $0,\pm1$. Three of them add up to between $-3$ and $3$.`],
            ["x^2+y^2+z^2", 3, (v) => v[0] ** 2 + v[1] ** 2 + v[2] ** 2, 8 * t + 7, 8, R`Squares are $0,1,4$ mod $8$. Three of them never add up to $7$.`],
            ["x^2-7y^3", 2, (v) => v[0] ** 2 - 7 * v[1] ** 3, 7 * t + r.pick([3, 5, 6]), 7, R`Mod $7$ the left side is $x^2$, which is $0,1,2$ or $4$.`],
          ][k];
          const hit = (m) => { for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) for (let z = 0; z < (E[1] === 3 ? m : 1); z++) if (mod(E[2]([x, y, z]) - E[3], m) === 0) return true; return false; };
          const bad = r.shuffle([2, 3, 4, 5, 6, 7, 9, 10, 11, 13].filter((m) => m !== E[4] && hit(m))).slice(0, 3);
          return { lv: 2, q: R`$${E[0]}=${E[3]}$ has no integer solutions. Which modulus proves it?`, mc: [E[4], ...bad].map((m) => `$${m}$`), v: !hit(E[4]), hint: R`For each modulus, list the residues the left side can take.`, why: [E[5], R`But $${E[3]}\equiv${E[3] % E[4]}\pmod{${E[4]}}$, so there are no solutions.`, R`Modulo $${bad[0]}$, for example, the congruence does have solutions, so it proves nothing.`] };
        },
        (r) => ({
          lv: 2, q: R`Select the statements true for all integers $a,b,c$ and all $m\ge2$.`, hint: R`Test with $m=4$ or $m=6$.`,
          ...some(r, [
            [R`If $a\equiv b\pmod m$, then $a^2\equiv b^2\pmod m$`, true, R`$a^2-b^2=(a-b)(a+b)$ is a multiple of $m$ when $a-b$ is.`],
            [R`If $a^2\equiv b^2\pmod m$, then $a\equiv\pm b\pmod m$`, false, R`Mod $8$: $1^2\equiv3^2$, but $1\not\equiv\pm3$. It is true for prime $m$.`],
            [R`If $ab\equiv0\pmod m$, then $a\equiv0$ or $b\equiv0\pmod m$`, false, R`$2\cdot3\equiv0\pmod6$, so zero products don't force a zero factor.`],
            [R`If $a\equiv b\pmod m$, then $2^a\equiv2^b\pmod m$ for $a,b\ge0$`, false, R`$0\equiv3\pmod3$, but $2^0=1$ and $2^3=8\equiv2\pmod3$. Exponents don't reduce mod $m$.`],
            [R`If $a\equiv b\pmod{2m}$, then $a\equiv b\pmod m$`, true, R`If $2m$ divides $a-b$, so does $m$.`],
            [R`If $a\equiv b\pmod m$, then $a\equiv b\pmod{2m}$`, false, R`$0\equiv2\pmod2$ but $0\not\equiv2\pmod4$.`],
            [R`If $a\equiv b\pmod m$, then $\gcd(a,m)=\gcd(b,m)$`, true, R`If $b=a+km$, then $a$ and $b$ have the same common divisors with $m$. So $\gcd(a,m)=\gcd(b,m)$.`],
            [R`If $ac\equiv bc\pmod m$ and $\gcd(c,m)=1$, then $a\equiv b\pmod m$`, true, R`$m\mid c(a-b)$ with $\gcd(c,m)=1$ gives $m\mid a-b$ by Euclid's lemma.`],
          ]),
        }),
        {
          lv: 2, q: R`Order this proof that a positive integer $n$ is divisible by $9$ iff its digit sum $s$ is.`,
          order: [R`Write $n=d_k10^k+\dots+d_110+d_0$ with digits $d_i$.`, R`Each power of $10$ in this sum satisfies $10^i\equiv1^i=1\pmod9$, because $10\equiv1\pmod9$.`, R`Substituting in the expansion, $n\equiv d_k+\dots+d_1+d_0=s\pmod9$.`, R`So $n\equiv0\pmod9$ iff $s\equiv0\pmod9$.`],
          why: [R`The expansion of $n$ shows which powers of $10$ matter.`, R`Powers respect congruences, so each $10^i$ can be replaced by $1$ in that expansion.`, R`The equivalence is a special case of the stronger fact $n\equiv s\pmod9$.`],
        },
        {
          lv: 3, q: R`Write a proof: for every integer $n$, $\ n^5-n$ is divisible by $30$.`,
          hint: R`$30=2\cdot3\cdot5$. Treat each prime separately.`,
          proof: {
            model: [R`Factor $n^5-n=n(n-1)(n+1)(n^2+1)$. Of $n-1,n$ one is even, and of $n-1,n,n+1$ one is a multiple of $3$. So $2$ and $3$ divide $n^5-n$.`, R`Mod $5$: if $n\equiv0,1,4$, then one of $n,\,n-1,\,n+1$ is $0$.`, R`If $n\equiv2$ or $3$, then $n^2+1\equiv5$ or $10$, which is $\equiv0$. So $5\mid n^5-n$ in every case.`, R`$2,3,5$ are pairwise coprime and each divides $n^5-n$, so their product $30$ does.`],
            rubric: [R`Shows divisibility by $2$ and by $3$`, R`Shows divisibility by $5$ for all five residues (or by Fermat's little theorem)`, R`Combines them using that $2,3,5$ are pairwise coprime`, R`Covers every integer $n$, including negative ones`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    crt: {
      guide: {
        ideas: [
          R`$a$ has an **inverse** mod $m$ (a $b$ with $ab\equiv1$) iff $\gcd(a,m)=1$. Find it with the Euclidean algorithm.`,
          R`$ax\equiv b\pmod m$ is solvable iff $g=\gcd(a,m)$ divides $b$. Then there are exactly $g$ solutions mod $m$, spaced $\frac mg$ apart.`,
          R`**Chinese Remainder Theorem**: if $\gcd(m,n)=1$, then $x\equiv a\pmod m$, $x\equiv b\pmod n$ has exactly one solution mod $mn$.`,
          R`If $g=\gcd(m,n)>1$, the system is solvable iff $a\equiv b\pmod g$, and then the solution is unique mod $\lcm(m,n)$.`,
          R`So a congruence mod $N=p_1^{e_1}\cdots p_k^{e_k}$ splits into congruences mod each $p_i^{e_i}$, and the numbers of solutions multiply.`,
        ],
        approach: [
          R`For $ax\equiv b\pmod m$, divide everything (modulus too) by $\gcd(a,m)$, then multiply by the inverse.`,
          R`For two congruences: write $x=a+mt$, put it into the second, and solve for $t$.`,
          R`For three or more, combine two at a time, starting with the largest moduli.`,
          R`Always plug the result into the original congruences.`,
        ],
        ex: {
          q: R`Solve $x\equiv2\pmod5$, $x\equiv3\pmod7$.`,
          s: [R`$x=2+5t$ from the first.`, R`Second: $2+5t\equiv3\pmod7$, so $5t\equiv1\pmod7$. As $5\cdot3=15\equiv1$, $t\equiv3$.`, R`$x=2+15=17$. Check: $17=3\cdot5+2=2\cdot7+3$.`],
          a: R`$x\equiv17\pmod{35}$`,
        },
        traps: [
          R`$6x\equiv4\pmod{15}$ has no solution: $\gcd(6,15)=3$ does not divide $4$.`,
          R`When you divide $ax\equiv b$ by $g$, divide the modulus too. The original then has $g$ solutions mod $m$, not one.`,
          R`The theorem needs the moduli pairwise coprime. With $\gcd>1$, check compatibility first.`,
        ],
        fig: fig.draw(300, 170, [...range(0, 3).map((i) => P.line(40, 30 + i * 40, 260, 30 + i * 40, { w: 1 })), ...range(0, 5).map((j) => P.line(40 + j * 44, 30, 40 + j * 44, 150, { w: 1 })), ...range(0, 14).map((x) => P.text(62 + (x % 5) * 44, 50 + (x % 3) * 40, x, { size: 14, c: x === 8 ? 2 : undefined })), ...range(0, 4).map((j) => P.text(62 + j * 44, 18, j, { size: 12, c: 1 })), ...range(0, 2).map((i) => P.text(24, 50 + i * 40, i, { size: 12, c: 1 }))], "Numbers 0 to 14 placed by remainder mod 3 and mod 5"),
        figcap: R`Rows: remainder mod $3$. Columns: mod $5$. Each cell holds exactly one of $0,\dots,14$, for example $8$ at $(2,3)$.`,
      },
      qs: [
        (r) => {
          let m, a;
          do { m = r.int(11, 60); a = r.int(3, m - 2); } while (gcd(a, m) > 1 || inv(a, m) < 3);
          const x = inv(a, m), e = eu(m, a);
          return { q: R`Find the inverse of $${a}$ mod $${m}$, as a number between $1$ and $${m - 1}$.`, a: x, v: (() => { let y = 1; while ((y * m + 1) % a) y++; return (y * m + 1) / a; })(), hint: R`Find $x$ with $${a}x=1+${m}y$, using the Euclidean algorithm.`, why: [R`Euclid: $${e.map(([p, q, s, t]) => R`${p}=${q}\cdot${s}+${t}`).join(R`,\ `)}$. The gcd is $1$, so an inverse exists.`, R`Substituting back writes $1$ as $${a}\cdot(${x})+${m}\cdot(${(1 - a * x) / m})$.`, R`So $${a}\cdot${x}=${a * x}\equiv1\pmod{${m}}$, and the inverse is $${x}$.`] };
        },
        (r) => {
          let a, m, b, g;
          do { m = r.int(8, 40); a = r.int(2, m - 1); b = r.int(1, m - 1); g = gcd(a, m); } while (g > 5 || (b % g === 0 ? false : r.bool(0.75)) || (g === 1 && r.bool(0.7)));
          const S = range(0, m - 1).filter((x) => (a * x - b) % m === 0), M = m / g;
          return { lv: 2, q: R`Find all solutions of $${a}x\equiv${b}\pmod{${m}}$ with $0\le x<${m}$. Type “none” if there are none.`, set: S, v: range(0, m - 1).filter((x) => (a * (x + 5 * m)) % m === b), hint: R`Compare $\gcd(${a},${m})$ with $${b}$.`, why: S.length ? [R`$g=\gcd(${a},${m})=${g}$ divides $${b}$, so there ${g === 1 ? "is exactly $1$ solution" : `are exactly $${g}$ solutions`} mod $${m}$.`, g === 1 ? R`Multiply by the inverse of $${a}$, which is $${inv(a, m)}$: $x\equiv${inv(a, m)}\cdot${b}\equiv${S[0]}$.` : R`Divide by $${g}$: $${f.co(a / g)}x\equiv${b / g}\pmod{${M}}$, which gives $x\equiv${S[0]}\pmod{${M}}$.`, g === 1 ? R`Check: $${a}\cdot${S[0]}=${a * S[0]}\equiv${b}\pmod{${m}}$.` : R`Below $${m}$ that means $x=${S.join(",\\,")}$.`] : [R`$g=\gcd(${a},${m})=${g}$ divides $${a}x$ and $${m}$, so it would have to divide $${b}$.`, R`$${g}\nmid${b}$, so there are no solutions.`] };
        },
        (r) => {
          let m, n;
          do { m = r.int(5, 15); n = r.int(5, 17); } while (gcd(m, n) > 1 || m === n);
          const a = r.int(1, m - 1), b = r.int(1, n - 1), x = range(0, m * n - 1).find((y) => y % m === a && y % n === b), t = (x - a) / m, mi = inv(m, n);
          return { lv: 2, q: R`Find the smallest $x\ge0$ with $x\equiv${a}\pmod{${m}}$ and $x\equiv${b}\pmod{${n}}$.`, a: x, v: mod(a * n * inv(n, m) + b * m * inv(m, n), m * n), hint: R`Write $x=${a}+${m}t$ and put it into the second congruence.`, why: [R`$x=${a}+${m}t$. The second congruence becomes $${m}t\equiv${mod(b - a, n)}\pmod{${n}}$.`, R`The inverse of $${m}$ mod $${n}$ is $${mi}$, so $t\equiv${mi}\cdot${mod(b - a, n)}\equiv${t}\pmod{${n}}$.`, R`$x=${a}+${m}\cdot${t}=${x}$, unique mod $${m * n}$.`] };
        },
        (r) => {
          let M;
          do { M = r.sample([3, 4, 5, 7, 8, 9, 11, 13], 3).sort((x, y) => x - y); } while (gcd(M[0], M[1]) > 1 || gcd(M[0], M[2]) > 1 || gcd(M[1], M[2]) > 1 || prod(M) > 900);
          const x = r.int(20, prod(M) - 1), R3 = M.map((m) => x % m), y = x % (M[1] * M[2]);
          const N = prod(M), v = mod(sum(M.map((m, i) => R3[i] * (N / m) * inv(N / m, m))), N);
          const nm = r.pick(["soldiers line up", "eggs are packed", "coins are stacked", "books are shelved"]);
          return { lv: 2, q: R`When some ${nm} in groups of $${M[0]}$, $${M[1]}$ and $${M[2]}$, the numbers left over are $${R3.join(",\\,")}$ respectively. What is the smallest possible total?`, a: x, v, hint: R`Solve $x\equiv${R3[0]}\,(${M[0]})$, $x\equiv${R3[1]}\,(${M[1]})$, $x\equiv${R3[2]}\,(${M[2]})$, two at a time.`, why: [R`Combine the two larger moduli: $x\equiv${R3[1]}\pmod{${M[1]}}$ and $x\equiv${R3[2]}\pmod{${M[2]}}$ give $x\equiv${y}\pmod{${M[1] * M[2]}}$.`, R`Run through $${range(0, Math.min(2, M[0] - 1)).map((i) => y + i * M[1] * M[2]).join(",\\,")},\dots$ until the remainder mod $${M[0]}$ is $${R3[0]}$.`, R`That happens at $${x}$. It is the only one below $${M.join(R`\cdot`)}=${N}$.`] };
        },
        (r) => {
          let S, g = 0;
          const mk = () => { const d = r.int(2, 6), m = d * r.int(2, 5), n = d * r.int(2, 6), a = r.int(0, m - 1), b = r.bool() ? mod(a + d * r.int(1, 9), n) : r.int(0, n - 1); return { m, n, a, b, d: gcd(m, n), ok: (a - b) % gcd(m, n) === 0 }; };
          do { S = range(1, 4).map(mk); } while (++g < 500 && (S.every((s) => s.ok) || S.every((s) => !s.ok) || S.some((s) => s.m === s.n)));
          const br = (s) => range(0, s.m * s.n).some((x) => x % s.m === s.a && x % s.n === s.b);
          return { lv: 2, q: R`Which systems have a solution?`, multi: S.map((s) => [R`$x\equiv${s.a}\pmod{${s.m}},\quad x\equiv${s.b}\pmod{${s.n}}$`, s.ok]), v: S.every((s) => br(s) === s.ok), hint: R`The two moduli share a factor. Look at both congruences modulo their gcd.`, why: S.map((s) => R`$(${s.m},${s.n})$: modulo the gcd $${s.d}$ they require $x\equiv${s.a % s.d}$ and $x\equiv${s.b % s.d}$. ${s.ok ? R`These agree, so there is a unique solution mod $${lcm(s.m, s.n)}$.` : "These disagree, so there is no solution."}`) };
        },
        (r) => {
          const n = r.pick([24, 15, 21, 35, 40, 60, 72, 105, 120, 45, 56, 63, 84, 165, 168, 210, 280, 100, 144]), F = f.factor(n), c = F.map(([p, e]) => (p > 2 ? 2 : e === 1 ? 1 : e === 2 ? 2 : 4));
          return { lv: 3, q: R`How many solutions does $x^2\equiv1\pmod{${n}}$ have with $0\le x<${n}$?`, a: prod(c), v: range(0, n - 1).filter((x) => (x * x) % n === 1).length, hint: R`Count the solutions modulo each prime power of $${n}$ and multiply.`, why: [R`$${n}=${fac(n)}$. By the Chinese Remainder Theorem, choose a solution modulo each prime power independently.`, R`Modulo an odd prime power there are $2$ solutions, $\pm1$.${n % 2 ? "" : R` Modulo $${2 ** F[0][1]}$ there ${c[0] === 1 ? "is $1$" : `are $${c[0]}$`}.`}`, R`$${c.join(R`\cdot`)}=${prod(c)}$.`] };
        },
        {
          lv: 2, q: R`Order this proof that $x\equiv a\pmod m$, $x\equiv b\pmod n$ has a solution when $\gcd(m,n)=1$.`,
          order: [R`Since $\gcd(m,n)=1$, there are integers $u,v$ with $mu+nv=1$.`, R`From this equation, $nv\equiv1\pmod m$ and $mu\equiv1\pmod n$.`, R`Define $x=a\,nv+b\,mu$.`, R`Mod $m$ the term $b\,mu$ vanishes and $nv\equiv1$, so $x\equiv a$. Mod $n$, in the same way, $x\equiv b$.`],
          why: [R`Coprimality gives the Bezout equation, the only tool needed.`, R`Reading it mod $m$ and mod $n$ shows that $nv$ acts as $(1,0)$ and $mu$ as $(0,1)$, which suggests the combination $x$.`, R`The check comes last, once $x$ is defined.`],
        },
        (r) => ({
          lv: 2, q: R`Select the true statements ($m,n\ge2$).`, hint: R`Check the role of the gcd in each.`,
          ...some(r, [
            [R`If $ax\equiv1\pmod m$ is solvable, then $\gcd(a,m)=1$`, true, R`$ax-my=1$ forces every common divisor of $a$ and $m$ to divide $1$. So $\gcd(a,m)=1$.`],
            [R`$ax\equiv b\pmod m$ is solvable only if $\gcd(a,m)=1$`, false, R`$2x\equiv4\pmod6$ is solvable although $\gcd(2,6)=2$. What's needed is $\gcd(a,m)\mid b$.`],
            [R`If $x\equiv a\pmod m$ and $x\equiv a\pmod n$, then $x\equiv a\pmod{\lcm(m,n)}$`, true, R`$x-a$ is a common multiple of $m$ and $n$, hence a multiple of $\lcm(m,n)$.`],
            [R`If $x\equiv a\pmod m$ and $x\equiv a\pmod n$, then $x\equiv a\pmod{mn}$`, false, R`$12\equiv0$ mod $4$ and mod $6$, but not mod $24$. For $mn$ you need coprime moduli.`],
            [R`A number is determined mod $30$ by its remainders mod $2$, $3$ and $5$`, true, R`$2,3,5$ are pairwise coprime with product $30$, so the remainders determine $x$ mod $30$.`],
            [R`A number is determined mod $24$ by its remainders mod $4$ and $6$`, false, R`$0$ and $12$ have the same remainders mod $4$ and mod $6$, so $x$ mod $24$ is not determined.`],
            [R`If $p$ is prime and $p\nmid a$, then $ax\equiv b\pmod p$ has exactly one solution mod $p$`, true, R`$\gcd(a,p)=1$, so $a$ has an inverse and $x\equiv a^{-1}b$ is the only solution.`],
          ]),
        }),
        {
          lv: 3, q: R`Write a proof: $ax\equiv b\pmod m$ has an integer solution if and only if $\gcd(a,m)\mid b$.`,
          proof: {
            model: [R`Let $g=\gcd(a,m)$. ($\Rightarrow$) If $ax\equiv b\pmod m$, then $ax-b=my$ for some integer $y$, so $b=ax-my$.`, R`$g$ divides $a$ and $m$, so it divides $ax-my=b$.`, R`($\Leftarrow$) Suppose $b=gk$. By Bezout there are integers $s,t$ with $as+mt=g$.`, R`Multiply by $k$: $a(sk)+m(tk)=gk=b$, so $a(sk)\equiv b\pmod m$ and $x=sk$ is a solution.`],
            rubric: [R`Proves both directions`, R`Translates the congruence into an equation $ax-my=b$`, R`Uses Bezout for the “if” direction`, R`Exhibits the solution $x$ explicitly`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    fermat: {
      guide: {
        ideas: [
          R`**Fermat**: if $p$ is prime and $p\nmid a$, then $a^{p-1}\equiv1\pmod p$. For every $a$, $a^p\equiv a\pmod p$.`,
          R`**Euler**: if $\gcd(a,n)=1$, then $a^{\varphi(n)}\equiv1\pmod n$, where $\varphi(n)=n\prod_{p\mid n}\left(1-\frac1p\right)$ counts the units mod $n$.`,
          R`So **exponents** reduce mod $\varphi(n)$ when the base is coprime to $n$.`,
          R`**Wilson**: for $p>1$, $(p-1)!\equiv-1\pmod p$ exactly when $p$ is prime.`,
          R`**RSA**: public $n=pq$ and $e$. Encrypt $c\equiv m^e$, decrypt $m\equiv c^d\pmod n$, where $ed\equiv1\pmod{\varphi(n)}$ and $\varphi(n)=(p-1)(q-1)$.`,
        ],
        approach: [
          R`To find $a^k$ mod $p$: reduce $a$ mod $p$, reduce $k$ mod $p-1$, then compute what is left.`,
          R`For a composite modulus, use $\varphi(n)$ if $\gcd(a,n)=1$. Otherwise split into prime powers and recombine.`,
          R`For towers $a^{b^c}$ mod $p$, first find $b^c$ mod $p-1$.`,
          R`For the RSA private key, factor $n$, compute $\varphi(n)$, and find the inverse of $e$ mod $\varphi(n)$.`,
        ],
        ex: {
          q: R`Find $3^{100}$ mod $7$.`,
          s: [R`Fermat: $3^6\equiv1\pmod7$.`, R`$100=6\cdot16+4$, so $3^{100}\equiv3^4=81$.`, R`$81=7\cdot11+4$.`],
          a: R`$4$`,
        },
        traps: [
          R`Exponents reduce mod $p-1$, not mod $p$.`,
          R`Euler's theorem needs $\gcd(a,n)=1$: $2^{\varphi(4)}=4\not\equiv1\pmod4$.`,
          R`$a^{n-1}\equiv1\pmod n$ does not prove $n$ is prime. $561=3\cdot11\cdot17$ passes for every coprime $a$ (a Carmichael number).`,
        ],
        fig: fig.draw(330, 100, [P.rect(10, 30, 60, 40, { c: 1, fill: true }), P.text(40, 50, "m"), P.arrow(72, 50, 130, 50, { label: "m^e mod n", off: -12, size: 11 }), P.rect(132, 30, 60, 40, { c: 2, fill: true }), P.text(162, 50, "c"), P.arrow(194, 50, 256, 50, { label: "c^d mod n", off: -12, size: 11 }), P.rect(258, 30, 60, 40, { c: 1, fill: true }), P.text(288, 50, "m"), P.text(101, 84, "public e", { size: 12 }), P.text(225, 84, "private d", { size: 12 })], "RSA: message m to ciphertext c and back"),
        figcap: R`RSA works because $m^{ed}\equiv m\pmod n$ when $ed\equiv1\pmod{\varphi(n)}$.`,
      },
      qs: [
        (r) => {
          const p = r.pick([7, 11, 13, 17, 19, 23]), a = r.int(2, p - 2), k = (p - 1) * r.int(5, 90) + r.int(2, 5), e = k % (p - 1), A = pw(a, e, p);
          return { q: R`Find the remainder of $${a}^{${k}}$ on division by $${p}$.`, a: A, v: slow(a, k, p), hint: R`$${a}^{${p - 1}}\equiv1\pmod{${p}}$.`, why: [R`$${p}$ is prime and doesn't divide $${a}$, so $${a}^{${p - 1}}\equiv1\pmod{${p}}$.`, R`$${k}=${p - 1}\cdot${(k - e) / (p - 1)}+${e}$, so $${a}^{${k}}\equiv${a}^{${e}}$.`, R`$${a}^{${e}}=${a ** e}\equiv${A}\pmod{${p}}$.`] };
        },
        (r) => {
          let n, a;
          do { n = r.pick([9, 14, 15, 16, 18, 20, 21, 22, 24, 25, 26, 27, 28, 33, 35, 36]); a = r.int(2, n - 2); } while (gcd(a, n) > 1);
          const F = phi(n), e = r.int(2, 3), k = F * r.int(6, 70) + e, A = pw(a, e, n);
          return { lv: 2, q: R`Find $${a}^{${k}}$ mod $${n}$.`, a: A, v: slow(a, k, n), hint: R`Compute $\varphi(${n})$ and reduce the exponent.`, why: [R`$\gcd(${a},${n})=1$, and $\varphi(${n})=${n}${f.factor(n).map(([p]) => R`\left(1-\tfrac1{${p}}\right)`).join("")}=${F}$. So $${a}^{${F}}\equiv1$.`, R`$${k}=${F}\cdot${(k - e) / F}+${e}$, so $${a}^{${k}}\equiv${a}^{${e}}=${a ** e}$.`, R`$${a ** e}\equiv${A}\pmod{${n}}$.`] };
        },
        (r) => {
          const p = r.pick([7, 11, 13, 17, 19, 23, 29]), j = r.int(2, 4), A = j === 2 ? 1 : mod(j === 3 ? (p - 1) / 2 : -inv(6, p), p);
          /* (p-2)! = 1, (p-3)! = -1 * inv(-2*-1...) */
          let v = 1;
          for (let i = 2; i <= p - j; i++) v = (v * i) % p;
          const W = { 2: [R`$(${p}-1)!=${p - 1}\cdot${p - 2}!$ and $${p - 1}\equiv-1$.`, R`So $-${p - 2}!\equiv-1$, that is $${p - 2}!\equiv1\pmod{${p}}$.`], 3: [R`$(${p}-1)!=(${p}-1)(${p}-2)\cdot${p - 3}!\equiv(-1)(-2)\cdot${p - 3}!=2\cdot${p - 3}!$.`, R`So $2\cdot${p - 3}!\equiv-1\equiv${p - 1}$, and $${p - 3}!\equiv${(p - 1) / 2}\pmod{${p}}$.`], 4: [R`$(${p}-1)!\equiv(-1)(-2)(-3)\cdot${p - 4}!=-6\cdot${p - 4}!$.`, R`So $6\cdot${p - 4}!\equiv1$, and $${p - 4}!$ is the inverse of $6$ mod $${p}$: $6\cdot${v}=${6 * v}\equiv1$.`] }[j];
          return { lv: 2, q: R`Find the remainder of $${p - j}!$ on division by the prime $${p}$.`, a: j === 4 ? inv(6, p) : A, v, hint: R`Start from Wilson's theorem and peel off the last factors of $${p - 1}!$.`, why: [R`Wilson: $${p - 1}!\equiv-1\pmod{${p}}$.`, ...W] };
        },
        (r) => {
          let p, q, F, e;
          do { [p, q] = r.sample([5, 7, 11, 13, 17, 19, 23], 2); F = (p - 1) * (q - 1); e = r.pick([3, 5, 7, 11, 13, 17]); } while (gcd(e, F) > 1 || inv(e, F) === e);
          const n = p * q, d = inv(e, F);
          return { lv: 2, q: R`An RSA key has $n=${n}$ and $e=${e}$. Find $\varphi(n)$ and the private exponent $d$ with $0<d<\varphi(n)$ and $ed\equiv1\pmod{\varphi(n)}$.`, a: [F, d], labels: [R`\varphi(n)`, "d"], v: [range(1, n).filter((x) => gcd(x, n) === 1).length, (() => { let y = 1; while ((y * F + 1) % e) y++; return (y * F + 1) / e; })()], hint: R`Factor $${n}$.`, why: [R`$${n}=${Math.min(p, q)}\cdot${Math.max(p, q)}$, so $\varphi(n)=${Math.min(p, q) - 1}\cdot${Math.max(p, q) - 1}=${F}$.`, R`Solve $${e}d\equiv1\pmod{${F}}$: the Euclidean algorithm gives $${e}\cdot${d}=${e * d}=${(e * d - 1) / F}\cdot${F}+1$.`, R`So $d=${d}$. Whoever can factor $n$ can read the messages.`] };
        },
        (r) => {
          let p, q, F, e, m, d, c;
          do { [p, q] = r.sample([3, 5, 7, 11, 13], 2); F = (p - 1) * (q - 1); e = r.pick([3, 5, 7, 11]); d = gcd(e, F) > 1 ? 99 : inv(e, F); m = r.int(2, p * q - 2); c = pw(m, e, p * q); } while (gcd(e, F) > 1 || p * q < 30 || d < 3 || d > 30 || d === e || c === m || c < 2);
          const n = p * q, B = bin(d), sq = [];
          for (let k = 1; k <= B[0]; k *= 2) sq.push([k, pw(c, k, n)]);
          return { lv: 3, q: R`With RSA modulus $n=${n}$ and public exponent $e=${e}$, you intercept $c=${c}$. Find the message $m$, $0\le m<${n}$.`, a: m, v: range(0, n - 1).find((x) => slow(x, e, n) === c), hint: R`Factor $${n}$, find $d$, then compute $c^d$ mod $${n}$.`, why: [R`$${n}=${Math.min(p, q)}\cdot${Math.max(p, q)}$, $\varphi(n)=${F}$, and $${e}\cdot${d}=${e * d}\equiv1\pmod{${F}}$, so $d=${d}$.`, R`Squaring mod $${n}$: $${sq.map(([k, x]) => R`${c}^{${k}}\equiv${x}`).join(R`,\ `)}$, and $${d}=${B.join("+")}$.`, R`$m\equiv${B.map((k) => pw(c, k, n)).join(R`\cdot`)}\equiv${m}\pmod{${n}}$.`] };
        },
        (r) => {
          let p, a, b, c, E, A;
          do { p = r.pick([7, 11, 13, 17, 19]); a = r.int(2, p - 2); b = r.int(2, 9); c = r.int(20, 99); E = pw(b, c, p - 1); A = pw(a, E, p); } while (E < 2 || a ** E > 1e12);
          let v = a % p;
          for (let i = 0; i < c; i++) v = slow(v, b, p);
          return { lv: 3, q: R`Find $${a}^{\left(${b}^{${c}}\right)}$ mod $${p}$.`, a: A, v, hint: R`Exponents matter only mod $${p - 1}$.`, why: [R`By Fermat $${a}^{${p - 1}}\equiv1\pmod{${p}}$, so only $${b}^{${c}}$ mod $${p - 1}$ matters.`, R`Computing powers of $${b}$ mod $${p - 1}$ (they eventually repeat) gives $${b}^{${c}}\equiv${E}\pmod{${p - 1}}$.`, R`So the answer is $${a}^{${E}}\equiv${A}\pmod{${p}}$.`] };
        },
        (r) => ({
          lv: 2, q: R`Select the true statements.`, hint: R`Watch for “for some $a$” against “for all $a$”, and for missing coprimality conditions.`,
          ...some(r, [
            [R`If $p$ is prime, then $a^p\equiv a\pmod p$ for every integer $a$`, true, R`If $p\nmid a$, multiply $a^{p-1}\equiv1$ by $a$. If $p\mid a$, both sides are $0$. So $a^p\equiv a$ always.`],
            [R`If $a^{n-1}\equiv1\pmod n$ for some $a>1$, then $n$ is prime`, false, R`$2^{340}\equiv1\pmod{341}$, but $341=11\cdot31$. One passed test proves nothing.`],
            [R`If $\gcd(a,n)=1$ and $a^{n-1}\not\equiv1\pmod n$, then $n$ is composite`, true, R`If $n$ were prime, Fermat would give $a^{n-1}\equiv1$. So a failed test proves $n$ composite, without a factor.`],
            [R`Some composite $n$ has $a^{n-1}\equiv1\pmod n$ for all $a$ coprime to $n$`, true, R`Such $n$ are the Carmichael numbers, for example $561=3\cdot11\cdot17$.`],
            [R`$a^{\varphi(n)}\equiv1\pmod n$ for every integer $a$`, false, R`Euler's theorem needs $\gcd(a,n)=1$. For $a=2$, $n=4$: $2^2\equiv0$.`],
            [R`If $n>1$ and $(n-1)!\equiv-1\pmod n$, then $n$ is prime`, true, R`A proper divisor $d>1$ of $n$ divides $(n-1)!$, so it would divide $-1$. Hence Wilson's congruence holds only for primes.`],
            [R`If $a^k\equiv1\pmod p$ with $p$ prime, then $(p-1)\mid k$`, false, R`$2^3\equiv1\pmod7$ but $6\nmid3$. The order of $a$ may be a proper divisor of $p-1$.`],
            [R`If $p\nmid a$, then $a^{p-2}$ is the inverse of $a$ mod the prime $p$`, true, R`$a\cdot a^{p-2}=a^{p-1}\equiv1\pmod p$, so $a^{p-2}$ is the inverse.`],
          ]),
        }),
        {
          lv: 2, q: R`Order this proof of Fermat's theorem: $a^{p-1}\equiv1\pmod p$ for $p$ prime, $p\nmid a$.`,
          order: [R`Consider the $p-1$ numbers $a,2a,3a,\dots,(p-1)a$.`, R`None is $0$ mod $p$, and they are pairwise different mod $p$, because $ia\equiv ja$ would give $i\equiv j$ (cancel $a$).`, R`So mod $p$ they are $1,2,\dots,p-1$ in some order.`, R`Multiplying them all, $a^{p-1}(p-1)!\equiv(p-1)!\pmod p$.`, R`$(p-1)!$ is coprime to $p$, so it can be cancelled: $a^{p-1}\equiv1\pmod p$.`],
          why: [R`The list has to be introduced before its properties are proved.`, R`$p-1$ different nonzero residues must be all the nonzero residues. That is what makes the two products equal.`, R`Both cancellations use that $p$ is prime.`],
        },
        {
          lv: 3, q: R`Write a proof: if $p\ne q$ are primes, then $p^{q-1}+q^{p-1}\equiv1\pmod{pq}$.`,
          proof: {
            model: [R`Work mod $p$: $q\geq2$, so $p^{q-1}\equiv0\pmod p$.`, R`Since $p\nmid q$, Fermat gives $q^{p-1}\equiv1\pmod p$. So the sum is $\equiv1\pmod p$.`, R`By symmetry the sum is also $\equiv1\pmod q$.`, R`So $p$ and $q$ both divide $p^{q-1}+q^{p-1}-1$. They are coprime, so $pq$ divides it.`],
            rubric: [R`Treats the sum mod $p$ and mod $q$ separately`, R`Uses Fermat with the condition $p\nmid q$ checked`, R`Notes that the other term vanishes because its exponent is at least $1$`, R`Combines the two using $\gcd(p,q)=1$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    arithfun: {
      guide: {
        ideas: [
          R`$\tau(n)$ = number of divisors, $\sigma(n)$ = sum of divisors, $\varphi(n)$ = number of $1\le k\le n$ coprime to $n$.`,
          R`A function is **multiplicative** if $f(mn)=f(m)f(n)$ whenever $\gcd(m,n)=1$. Then it is determined by its values on prime powers.`,
          R`On prime powers: $\tau(p^k)=k+1$, $\ \sigma(p^k)=\frac{p^{k+1}-1}{p-1}$, $\ \varphi(p^k)=p^k-p^{k-1}$.`,
          R`**Moebius**: $\mu(n)=(-1)^k$ if $n$ is a product of $k$ different primes ($\mu(1)=1$), and $0$ if a square $>1$ divides $n$. $\sum_{d\mid n}\mu(d)=0$ for $n>1$.`,
          R`**Moebius inversion**: $F(n)=\displaystyle\sum_{d\mid n}f(d)$ for all $n$ iff $f(n)=\displaystyle\sum_{d\mid n}\mu(d)F\!\left(\tfrac nd\right)$. Also $\sum_{d\mid n}\varphi(d)=n$.`,
        ],
        approach: [
          R`Factor $n$, evaluate on each prime power, and multiply.`,
          R`If $f$ is multiplicative, so is $\sum_{d\mid n}f(d)$. So evaluate such sums on prime powers too.`,
          R`To solve $\varphi(n)=k$: every prime $p\mid n$ has $(p-1)\mid k$. That leaves a short list.`,
          R`In Moebius inversion only squarefree $d$ contribute.`,
        ],
        ex: {
          q: R`Find $\tau$, $\sigma$ and $\varphi$ of $360$.`,
          s: [R`$360=2^3\cdot3^2\cdot5$.`, R`$\tau=4\cdot3\cdot2=24$. $\ \sigma=15\cdot13\cdot6=1170$.`, R`$\varphi=4\cdot6\cdot4=96$.`],
          a: R`$\tau=24$, $\sigma=1170$, $\varphi=96$`,
        },
        traps: [
          R`Multiplicative needs coprime factors: $\varphi(4)=2$, not $\varphi(2)^2=1$.`,
          R`$\varphi(p^k)=p^{k-1}(p-1)$, not $p^k-1$.`,
          R`$\mu(n)=0$ as soon as any square $p^2$ divides $n$, whatever the other primes are.`,
        ],
        fig: fig.graph({ 1: [0.1, 0.95], "2": [0.1, 0.5], "4": [0.1, 0.05], "3": [0.5, 0.95], "6": [0.5, 0.5], "12": [0.5, 0.05] }, [["1", "2"], ["2", "4"], ["3", "6"], ["6", "12"], ["1", "3"], ["2", "6"], ["4", "12"]], { w: 260, h: 190, alt: "Divisors of 12" }),
        figcap: R`The divisors of $12=2^2\cdot3$: three powers of $2$ times two powers of $3$, so $\tau(12)=3\cdot2$.`,
      },
      qs: [
        (r) => {
          let n;
          do { n = r.int(24, 600); } while (f.factor(n).length < 2 || f.factor(n).length > 3 || !f.factor(n).some((x) => x[1] > 1));
          const F = f.factor(n), t = prod(F.map((x) => x[1] + 1)), s = prod(F.map(([p, e]) => (p ** (e + 1) - 1) / (p - 1)));
          return { q: R`Find the number $\tau$ and the sum $\sigma$ of the positive divisors of $${n}$.`, a: [t, s], labels: [R`\tau(${n})`, R`\sigma(${n})`], v: [divs(n).length, sum(divs(n))], hint: R`Factor $${n}$ into prime powers.`, why: [R`$${n}=${fac(n)}$.`, R`$\tau=${F.map((x) => `(${x[1]}+1)`).join("")}=${t}$.`, R`$\sigma=${F.map(([p, e]) => "(" + range(0, e).map((i) => p ** i).join("+") + ")").join("")}=${F.map(([p, e]) => (p ** (e + 1) - 1) / (p - 1)).join(R`\cdot`)}=${s}$.`] };
        },
        (r) => {
          let n;
          do { n = r.int(30, 1500); } while (f.factor(n).length < 2 || f.factor(n).some((x) => x[0] > 23));
          const F = f.factor(n);
          return { q: R`How many integers from $1$ to $${n}$ are coprime to $${n}$?`, a: phi(n), v: range(1, n).filter((x) => { let a = x, b = n; while (b) [a, b] = [b, a % b]; return a === 1; }).length, hint: R`This is $\varphi(${n})$.`, why: [R`It is $\varphi(${n})$, and $${n}=${fac(n)}$.`, R`$\varphi=${F.map(([p, e]) => (e > 1 ? `(${p ** e}-${p ** (e - 1)})` : `(${p}-1)`)).join("")}=${F.map(([p, e]) => p ** e - p ** (e - 1)).join(R`\cdot`)}=${phi(n)}$.`] };
        },
        (r) => {
          const ns = r.sample([1, 6, 10, 12, 15, 18, 21, 30, 42, 45, 66, 70, 77, 105, 110, 210, 13, 29, 50, 63, 154, 165, 198], 3);
          return { q: R`Find $\mu(${ns[0]})$, $\mu(${ns[1]})$ and $\mu(${ns[2]})$.`, a: ns.map(mu), labels: ns.map((n) => R`\mu(${n})`), v: ns.map((n) => { if (n === 1) return 1; let s = 0; for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) s += Math.cos((2 * Math.PI * k) / n); return Math.round(s); }), hint: R`Factor each. A repeated prime gives $0$.`, why: ns.map((n) => (n === 1 ? R`$1$ is the empty product, so $\mu(1)=1$.` : mu(n) === 0 ? R`$${n}=${fac(n)}$ has a repeated prime, so $\mu=0$.` : R`$${n}=${fac(n)}$ has $${f.factor(n).length}$ different prime${f.factor(n).length > 1 ? "s" : ""}, so $\mu=(-1)^{${f.factor(n).length}}=${mu(n)}$.`)) };
        },
        (r) => {
          let n;
          do { n = r.int(20, 400); } while (f.factor(n).length < 2 || !f.factor(n).some((x) => x[1] > 1) || f.factor(n).some((x) => x[0] > 13));
          const F = f.factor(n), t = divs(n).length, c = r.pick([
            [R`\sum_{d\mid ${n}}\varphi(d)`, phi, n, [R`$\sum_{d\mid n}\varphi(d)=n$ for every $n$: sort the fractions $\frac1n,\dots,\frac nn$ by their reduced denominators.`, R`So the sum is $${n}$.`]],
            [R`\sum_{d\mid ${n}}\mu(d)^2`, (d) => mu(d) ** 2, 2 ** F.length, [R`$\mu(d)^2=1$ exactly when $d$ is squarefree, so the sum counts the squarefree divisors.`, R`$${n}=${fac(n)}$ has $${F.length}$ different primes, and each is in or out: $2^{${F.length}}=${2 ** F.length}$.`]],
            [R`\sum_{d\mid ${n}}\frac{\mu(d)}d`, (d) => mu(d) / d, f.fr(phi(n), n), [R`The sum is multiplicative. On a prime power only $d=1$ and $d=p$ count: $1-\frac1p$.`, R`So it equals $${F.map(([p]) => R`\left(1-\tfrac1{${p}}\right)`).join("")}=\frac{\varphi(${n})}{${n}}=${f.frac(phi(n), n)}$.`]],
            [R`\sum_{d\mid ${n}}\mu(d)\tau(d)`, (d) => mu(d) * divs(d).length, (-1) ** F.length, [R`The sum is multiplicative. On $p^k$ only $1$ and $p$ count: $1-\tau(p)=1-2=-1$.`, R`$${n}=${fac(n)}$ has $${F.length}$ different primes, so the sum is $(-1)^{${F.length}}=${(-1) ** F.length}$.`]],
            [R`\sum_{d\mid ${n}}\tau(d)`, (d) => divs(d).length, prod(F.map(([, e]) => ((e + 1) * (e + 2)) / 2)), [R`The sum is multiplicative. On $p^k$ it is $1+2+\dots+(k+1)=\frac{(k+1)(k+2)}2$.`, R`$${n}=${fac(n)}$ gives $${F.map(([, e]) => ((e + 1) * (e + 2)) / 2).join(R`\cdot`)}=${prod(F.map(([, e]) => ((e + 1) * (e + 2)) / 2))}$.`]],
          ]);
          return { lv: 2, q: R`Evaluate $\displaystyle ${c[0]}$.`, a: c[2], v: sum(divs(n).map(c[1])), hint: R`The sum over divisors of a multiplicative function is multiplicative. Work out one prime power. ($${n}$ has $${t}$ divisors.)`, why: c[3] };
        },
        (r) => {
          const k = r.pick([2, 4, 6, 8, 10, 12, 16, 18, 20, 22]), S = range(1, 200).filter((n) => phi(n) === k), ps = divs(k).map((d) => d + 1).filter(f.isPrime);
          return { lv: 3, q: R`Find all positive integers $n$ with $\varphi(n)=${k}$.`, set: S, v: range(1, 6 * k + 20).filter((n) => range(1, n).filter((x) => gcd(x, n) === 1).length === k), hint: R`If $p\mid n$, then $(p-1)\mid\varphi(n)$. Which primes are possible?`, why: [R`If $p\mid n$, then $p-1$ divides $${k}$. The divisors $${divs(k).join(",")}$ allow only $p\in\{${ps.join(",")}\}$.`, R`Also $p^{e-1}\mid${k}$ when $p^e\mid n$, which limits the exponents. Run through the combinations:`, R`$${S.map((n) => (f.isPrime(n) ? String(n) : n + "=" + fac(n))).join(R`,\ `)}$.`] };
        },
        (r) => {
          const n = r.pick([12, 18, 20, 28, 30, 45, 42, 50]), D = divs(n), F = {};
          D.forEach((d) => { F[d] = r.int(1, 20); });
          const T = D.filter((d) => mu(d)), A = sum(T.map((d) => mu(d) * F[n / d])), g = {};
          D.forEach((d) => { g[d] = F[d] - sum(D.filter((e) => e < d && d % e === 0).map((e) => g[e])); });
          return { lv: 2, q: R`$F(n)=\sum_{d\mid n}f(d)$ has these values. Find $f(${n})$. ${f.table(["n", ...D], [["F(n)", ...D.map((d) => F[d])]])}`, a: A, v: g[n], hint: R`Moebius inversion: $f(n)=\sum_{d\mid n}\mu(d)F(n/d)$.`, why: [R`Only squarefree divisors of $${n}=${fac(n)}$ count: $${T.map((d) => R`\mu(${d})=${mu(d)}`).join(R`,\ `)}$.`, R`$f(${n})=${T.map((d, i) => (mu(d) < 0 ? "-" : i ? "+" : "") + `F(${n / d})`).join("")}$.`, R`$=${T.map((d, i) => (mu(d) < 0 ? "-" : i ? "+" : "") + F[n / d]).join("")}=${A}$.`] };
        },
        (r) => {
          const k = r.pick([4, 5, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24]);
          let n = 1;
          const t = (m) => { let c = 0; for (let d = 1; d * d <= m; d++) if (m % d === 0) c += d * d === m ? 1 : 2; return c; };
          while (t(n) !== k) n++;
          return { lv: 2, q: R`What is the smallest positive integer with exactly $${k}$ positive divisors?`, a: n, v: (() => { let m = 1; while (prod(f.factor(m).map((x) => x[1] + 1)) !== k) m++; return m; })(), hint: R`Write $${k}$ as a product of factors $e_i+1$, and give the largest exponents to the smallest primes.`, why: [R`If $n=p_1^{e_1}p_2^{e_2}\cdots$, then $(e_1+1)(e_2+1)\cdots=${k}$.`, R`For each way to factor $${k}$, put the largest exponents on $2,3,5,\dots$ and compare the results.`, R`The smallest is $${fac(n)}=${n}$, with $${f.factor(n).map((x) => x[1] + 1).join(R`\cdot`)}=${k}$ divisors.`] };
        },
        (r) => ({
          lv: 2, q: R`Select the true statements (for all positive integers).`, hint: R`Test $m=n=2$, and small prime powers.`,
          ...some(r, [
            [R`$\tau(n)$ is odd iff $n$ is a perfect square`, true, R`Divisors pair up as $d\leftrightarrow\frac nd$. One is left over exactly when $d^2=n$. So $\tau(n)$ is odd iff $n$ is a square.`],
            [R`$\varphi(mn)=\varphi(m)\varphi(n)$ for all $m,n$`, false, R`$\varphi(4)=2$ but $\varphi(2)\varphi(2)=1$. Multiplicativity needs $\gcd(m,n)=1$.`],
            [R`$\varphi(n)$ is even for every $n\ge3$`, true, R`$k$ and $n-k$ are both coprime to $n$ or both not, and $k=\frac n2$ isn't coprime for $n\ge3$. So $\varphi(n)$ is even.`],
            [R`If $d\mid n$, then $\varphi(d)\mid\varphi(n)$`, true, R`On each prime power $\varphi(p^a)\mid\varphi(p^b)$ for $a\le b$. Multiplying gives $\varphi(d)\mid\varphi(n)$.`],
            [R`If $\varphi(m)=\varphi(n)$, then $m=n$`, false, R`$\varphi(3)=\varphi(4)=\varphi(6)=2$.`],
            [R`$\sigma(n)=n+1$ iff $n$ is prime`, true, R`$n>1$ always has the divisors $1$ and $n$. The sum is $n+1$ iff there are no others, that is iff $n$ is prime. ($\sigma(1)=1\neq2$.)`],
            [R`$\sum_{d\mid n}\mu(d)=1$ for every $n$`, false, R`$\sum_{d\mid n}\mu(d)$ is $1$ only for $n=1$. For $n>1$ it is $0$: for $n=2$, $\mu(1)+\mu(2)=0$.`],
            [R`$\varphi(n)=n-1$ iff $n$ is prime (for $n\ge2$)`, true, R`$\varphi(n)=n-1$ says that all of $1,\dots,n-1$ are coprime to $n$, so $n$ has no proper divisor above $1$.`],
          ]),
        }),
        {
          lv: 3, q: R`Write a proof: $\displaystyle\sum_{d\mid n}\varphi(d)=n$.`,
          hint: R`Sort the numbers $1,\dots,n$ by their gcd with $n$.`,
          proof: {
            model: [R`For each divisor $d$ of $n$ let $A_d=\{k:1\le k\le n,\ \gcd(k,n)=\frac nd\}$. Every $k\in\{1,\dots,n\}$ lies in exactly one $A_d$, so $\sum_{d\mid n}|A_d|=n$.`, R`If $k\in A_d$, then $k=\frac nd\,j$ with $1\le j\le d$, and $\gcd(k,n)=\frac nd\gcd(j,d)$.`, R`So $k\in A_d$ iff $\gcd(j,d)=1$. The number of such $j$ is $\varphi(d)$, hence $|A_d|=\varphi(d)$.`, R`Therefore $\sum_{d\mid n}\varphi(d)=\sum_{d\mid n}|A_d|=n$.`],
            rubric: [R`Partitions $\{1,\dots,n\}$ by the gcd with $n$ (or sorts the fractions $\frac kn$ by reduced denominator)`, R`Explains that every $k$ is in exactly one class`, R`Shows that each class has $\varphi(d)$ elements, using $\gcd(\frac ndj,n)=\frac nd\gcd(j,d)$`, R`Adds up`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    primroots: {
      guide: {
        ideas: [
          R`The **order** $\ord_m(a)$, for $\gcd(a,m)=1$, is the least $k\ge1$ with $a^k\equiv1\pmod m$.`,
          R`$a^n\equiv1$ iff $\ord(a)\mid n$. So the order divides $\varphi(m)$, and $a^i\equiv a^j$ iff $i\equiv j\pmod{\ord(a)}$.`,
          R`$\ord(a^k)=\dfrac{\ord(a)}{\gcd(k,\ord(a))}$.`,
          R`A **primitive root** $g$ mod $m$ has order $\varphi(m)$, so its powers give every unit. They exist exactly for $m=1,2,4,p^k,2p^k$ with $p$ an odd prime. Then there are $\varphi(\varphi(m))$ of them.`,
          R`**Index** (discrete log): if $x\equiv g^i$ and $a\equiv g^j\pmod p$, then $x^k\equiv a$ becomes the linear congruence $ki\equiv j\pmod{p-1}$.`,
        ],
        approach: [
          R`To find an order, test only the divisors of $\varphi(m)$, from small to large.`,
          R`To check that $g$ is a primitive root mod $p$, check that $g^{(p-1)/q}\not\equiv1$ for each prime $q\mid p-1$.`,
          R`To solve $x^k\equiv a$, take indices, solve the linear congruence, and translate back.`,
          R`Number of solutions of $x^k\equiv1\pmod p$: $\gcd(k,p-1)$.`,
        ],
        ex: {
          q: R`Find the order of $2$ mod $17$. Is $2$ a primitive root?`,
          s: [R`The order divides $16$: try $1,2,4,8,16$.`, R`$2^2=4$, $\ 2^4=16\equiv-1$, $\ 2^8\equiv1$.`, R`The order is $8$, not $16$.`],
          a: R`$8$. Not a primitive root.`,
        },
        traps: [
          R`$a^k\equiv1$ shows only that the order **divides** $k$.`,
          R`There are no primitive roots mod $8$, $12$ or $15$. Every unit mod $8$ squares to $1$.`,
          R`Indices live mod $p-1$, not mod $p$.`,
        ],
        fig: fig.graph({ 1: [0.5, 0], 3: [0.93, 0.25], 2: [0.93, 0.75], 6: [0.5, 1], 4: [0.07, 0.75], 5: [0.07, 0.25] }, [["1", "3"], ["3", "2"], ["2", "6"], ["6", "4"], ["4", "5"], ["5", "1"]], { directed: true, w: 260, h: 210, alt: "Multiplying by 3 mod 7 cycles through 1, 3, 2, 6, 4, 5" }),
        figcap: R`Multiplying by $3$ mod $7$ visits every nonzero residue, so $3$ is a primitive root.`,
      },
      qs: [
        (r) => {
          let m, a;
          do { m = r.int(7, 31); a = r.int(2, m - 2); } while (gcd(a, m) > 1 || ord(a, m) < 3);
          const F = phi(m), o = ord(a, m), D = divs(F).filter((d) => d <= o);
          let v = 1, x = a;
          while (x % m !== 1) { x = (x * a) % m; v++; }
          return { q: R`Find the order of $${a}$ mod $${m}$.`, a: o, v, hint: R`The order divides $\varphi(${m})=${F}$.`, why: [R`$\varphi(${m})=${F}$, so the order is one of $${divs(F).join(",")}$.`, R`$${D.map((d) => R`${a}^{${d}}\equiv${pw(a, d, m)}`).join(R`,\ `)}\pmod{${m}}$.`, R`The first that gives $1$ is $${o}$${o === F ? R`, so $${a}$ is a primitive root` : ""}.`] };
        },
        (r) => {
          const p = r.pick([7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]), A = phi(p - 1);
          return { q: R`How many primitive roots are there mod $${p}$?`, a: A, v: range(1, p - 1).filter((g) => ord(g, p) === p - 1).length, hint: R`If $g$ is one, which powers $g^k$ are others?`, why: [R`If $g$ is a primitive root, then $g^k$ has order $\frac{${p - 1}}{\gcd(k,${p - 1})}$.`, R`So $g^k$ is a primitive root iff $\gcd(k,${p - 1})=1$, which gives $\varphi(${p - 1})$ of them.`, R`$${p - 1}=${fac(p - 1)}$, so $\varphi(${p - 1})=${A}$.`] };
        },
        (r) => {
          const o = r.pick([12, 18, 20, 24, 30, 36, 40, 10, 15, 28]), k = r.int(2, 2 * o);
          if (k % o === 0) return { q: R`$a$ has order $${o}$ mod $m$. What is the order of $a^{${k}}$?`, a: 1, v: 1, hint: R`Is $a^{${k}}$ a familiar number?`, why: [R`$${k}$ is a multiple of $${o}$, so $a^{${k}}\equiv1$.`, R`The order of $1$ is $1$.`] };
          return { q: R`$a$ has order $${o}$ mod $m$. What is the order of $a^{${k}}$?`, a: o / gcd(o, k), v: (() => { let j = 1; while ((k * j) % o) j++; return j; })(), hint: R`Find the least $j\ge1$ with $${o}\mid${k}j$.`, why: [R`$(a^{${k}})^j\equiv1$ iff $${o}\mid${k}j$.`, R`$\gcd(${o},${k})=${gcd(o, k)}$, so this means $${o / gcd(o, k)}\mid j$.`, R`The least such $j$ is $${o / gcd(o, k)}$.`] };
        },
        (r) => {
          const has = [9, 14, 22, 25, 27, 18, 26, 49, 50, 54, 10, 34, 121], no = [8, 12, 15, 16, 20, 21, 24, 28, 30, 33, 36, 45, 60, 75], k = r.int(1, 3), S = r.shuffle([...r.sample(has, k), ...r.sample(no, r.int(4, 6) - k)]);
          const T = (n) => { const u = range(1, n).filter((x) => gcd(x, n) === 1); return u.some((g) => ord(g, n) === u.length); };
          return { lv: 2, q: R`For which moduli does a primitive root exist?`, multi: S.map((n) => [R`$${n}$`, has.includes(n)]), v: S.every((n) => T(n) === has.includes(n)), hint: R`The possible moduli are $1,2,4,p^k$ and $2p^k$ with $p$ an odd prime.`, why: S.map((n) => (has.includes(n) ? R`$${n}=${fac(n)}$ has the form ${n % 2 ? "$p^k$" : "$2p^k$"} with $p$ odd. Yes.` : n % 4 === 0 ? R`$${n}=${fac(n)}$ is ${f.factor(n).length === 1 ? R`$2^k$ with $k\ge3$` : "divisible by $4$ and by an odd prime"}. No.` : R`$${n}=${fac(n)}$ has two different odd primes. No: every order divides the lcm of the orders for the parts, which is less than $\varphi(${n})$.`)) };
        },
        (r) => {
          let p, a;
          do { p = r.pick([13, 19, 31, 37, 43, 61, 71, 73, 79, 23, 47, 41]); a = r.int(2, p - 2); } while (false);
          const Q = f.factor(p - 1).map((x) => (p - 1) / x[0]).sort((x, y) => x - y);
          return { lv: 2, q: R`To check that $${a}$ is a primitive root mod $${p}$ it is enough to check $${a}^k\not\equiv1$ for a few exponents $k$. Give the shortest list that always works: one $k$ for each prime factor of $${p - 1}$.`, set: Q, v: Q.map((x) => x) && range(1, p - 2).filter((d) => (p - 1) % d === 0 && f.isPrime((p - 1) / d)), hint: R`If the order is a proper divisor of $${p - 1}$, it divides some $\frac{${p - 1}}q$ with $q$ prime.`, why: [R`$${p - 1}=${fac(p - 1)}$. The order of $${a}$ divides $${p - 1}$.`, R`If it is smaller than $${p - 1}$, then it divides $\frac{${p - 1}}q$ for some prime $q\mid${p - 1}$, and then $${a}^{${p - 1}/q}\equiv1$.`, R`So test $k=${f.factor(p - 1).map((x) => R`\frac{${p - 1}}{${x[0]}}`).join(",")}$, that is $${Q.join(",\\,")}$. (Here the test ${ord(a, p) === p - 1 ? "succeeds" : "fails"} for $${a}$: its order is $${ord(a, p)}$.)`] };
        },
        (r) => {
          const p = r.pick([11, 13, 17, 19]), g = primroot(p), tab = range(0, p - 2).map((i) => pw(g, i, p));
          let k, j, S;
          do { k = r.int(2, 7); j = r.int(1, p - 2); S = range(1, p - 1).filter((x) => pw(x, k, p) === tab[j]); } while (gcd(k, p - 1) === 1 && r.bool(0.6) || S.length > 4 || (S.length === 0 && r.bool(0.7)));
          const d = gcd(k, p - 1), I = range(0, p - 2).filter((i) => (k * i - j) % (p - 1) === 0);
          return { lv: 3, q: R`Powers of the primitive root $${g}$ mod $${p}$: ${f.table(["i", ...range(0, p - 2)], [[`${g}^i`, ...tab]])} Find all solutions of $x^{${k}}\equiv${tab[j]}\pmod{${p}}$ with $0<x<${p}$, or type “none”.`, set: S, v: range(1, p - 1).filter((x) => slow(x, k, p) === tab[j]), hint: R`Write $x=${g}^i$ and compare exponents mod $${p - 1}$.`, why: [R`$${tab[j]}=${g}^{${j}}$. With $x=${g}^i$ the congruence becomes $${k}i\equiv${j}\pmod{${p - 1}}$.`, S.length ? R`$\gcd(${k},${p - 1})=${d}$ divides $${j}$, and the solutions are $i=${I.join(",\\,")}$.` : R`$\gcd(${k},${p - 1})=${d}$ does not divide $${j}$, so there is no solution.`, ...(S.length ? [R`From the table, $x=${I.map((i) => tab[i]).join(",\\,")}$.`] : [])] };
        },
        (r) => {
          const p = r.pick([7, 11, 13, 17, 19, 21, 23, 27, 29, 33, 37, 39, 41, 77, 101]), o = ord(10, p);
          let x = 1, v = 0;
          do { x = (x * 10) % p; v++; } while (x !== 1);
          return { lv: 2, q: R`How long is the repeating block in the decimal expansion of $\frac1{${p}}$?`, a: o, v, hint: R`Long division multiplies the remainder by $10$ each time, mod $${p}$.`, why: [R`In the long division the remainders are $1,10,10^2,\dots$ mod $${p}$. The digits repeat when the remainder $1$ comes back.`, R`So the length is the order of $10$ mod $${p}$, which divides $\varphi(${p})=${phi(p)}$.`, R`Testing the divisors of $${phi(p)}$ gives $10^{${o}}\equiv1$ first, so the length is $${o}$.`] };
        },
        {
          lv: 2, q: R`Let $k=\ord_m(a)$. Order this proof that $a^n\equiv1\pmod m$ implies $k\mid n$ (for $n\geq0$).`,
          order: [R`Suppose $a^n\equiv1\pmod m$, and divide: $n=qk+r$ with $0\le r<k$.`, R`Then $1\equiv a^n=(a^k)^q\,a^r\pmod m$.`, R`Since $a^k\equiv1$, this gives $a^r\equiv1\pmod m$.`, R`As $r<k$ and $k$ is the least **positive** exponent giving $1$, $r$ can't be positive, so $r=0$.`, R`Hence $n=qk$, that is $k\mid n$.`],
          why: [R`The division algorithm is the standard start when you want to show “divides”.`, R`The power laws reduce $a^n$ to $a^r$.`, R`Minimality of $k$ is used at the end to exclude $0<r<k$.`],
        },
        {
          lv: 3, q: R`Write a proof: if an odd prime $p$ divides $a^2+1$ for some integer $a$, then $p\equiv1\pmod4$.`,
          hint: R`What is the order of $a$ mod $p$?`,
          proof: {
            model: [R`$p\mid a^2+1$ gives $a^2\equiv-1\pmod p$. So $p\nmid a$, and $a^4\equiv1\pmod p$.`, R`Hence the order of $a$ mod $p$ divides $4$. It doesn't divide $2$: $a^2\equiv-1\not\equiv1\pmod p$, because $p$ is odd.`, R`So the order is exactly $4$.`, R`By Fermat $a^{p-1}\equiv1\pmod p$, so the order $4$ divides $p-1$. That is $p\equiv1\pmod4$.`],
            rubric: [R`Derives $a^2\equiv-1$ and $a^4\equiv1$`, R`Shows the order is exactly $4$, using $p\ne2$ to exclude $1\equiv-1$`, R`Uses Fermat (with $p\nmid a$) to get $4\mid p-1$`, R`Doesn't use the result on $-1$ as a quadratic residue without proving it`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------ */
    quadrec: {
      guide: {
        ideas: [
          R`For an odd prime $p$ and $p\nmid a$, the **Legendre symbol** $\left(\frac ap\right)$ is $1$ if $x^2\equiv a\pmod p$ is solvable and $-1$ if not. Exactly $\frac{p-1}2$ nonzero residues are squares.`,
          R`**Euler's criterion**: $\left(\frac ap\right)\equiv a^{(p-1)/2}\pmod p$. So the symbol is multiplicative: $\left(\frac{ab}p\right)=\left(\frac ap\right)\left(\frac bp\right)$.`,
          R`$\left(\frac{-1}p\right)=1$ iff $p\equiv1\pmod4$. $\quad\left(\frac2p\right)=1$ iff $p\equiv\pm1\pmod8$.`,
          R`**Quadratic reciprocity**: for different odd primes, $\left(\frac pq\right)=\left(\frac qp\right)$, except that the sign flips when $p\equiv q\equiv3\pmod4$.`,
          R`$x^2+bx+c\equiv0\pmod p$ has $1+\left(\frac{b^2-4c}p\right)$ solutions ($p$ odd, with the symbol taken as $0$ if $p$ divides $b^2-4c$).`,
        ],
        approach: [
          R`To compute $\left(\frac ap\right)$: reduce $a$ mod $p$, factor it, drop square factors, handle $2$ and $-1$ by their rules, and flip each odd prime by reciprocity. Repeat.`,
          R`“For which $p$ is $a$ a residue?”: flip so that $p$ is on top, and read off the answer mod $4|a|$.`,
          R`If $p\equiv3\pmod4$ and $a$ is a residue, its square roots are $\pm a^{(p+1)/4}$.`,
          R`For a composite modulus, test each odd prime factor separately.`,
        ],
        ex: {
          q: R`Is $30$ a square mod $71$?`,
          s: [R`$\left(\frac{30}{71}\right)=\left(\frac2{71}\right)\left(\frac3{71}\right)\left(\frac5{71}\right)$. As $71\equiv7\pmod8$, $\left(\frac2{71}\right)=1$.`, R`$71\equiv3\equiv3\pmod4$: $\left(\frac3{71}\right)=-\left(\frac{71}3\right)=-\left(\frac23\right)=1$.`, R`$\left(\frac5{71}\right)=\left(\frac{71}5\right)=\left(\frac15\right)=1$.`],
          a: R`Yes, the symbol is $1$.`,
        },
        traps: [
          R`Reciprocity applies to two **odd primes**. Factor the top number first.`,
          R`For composite $n$ a Jacobi symbol $\left(\frac an\right)=1$ does not mean that $a$ is a square mod $n$.`,
          R`The sign flips only when **both** primes are $3$ mod $4$.`,
        ],
        fig: fig.draw(330, 78, [...range(1, 12).map((a) => P.rect(10 + (a - 1) * 26, 18, 24, 30, { c: leg(a, 13) === 1 ? 2 : 0, fill: leg(a, 13) === 1, w: 1.3 })), ...range(1, 12).map((a) => P.text(22 + (a - 1) * 26, 34, a, { size: 13 }))], "Residues 1 to 12 mod 13 with 1, 3, 4, 9, 10, 12 shaded"),
        figcap: R`The squares mod $13$ (shaded) are half of the nonzero residues. They are symmetric because $13\equiv1\pmod4$.`,
      },
      qs: [
        (r) => {
          const p = r.pick([7, 11, 13, 17, 19]), S = [...new Set(range(1, p - 1).map((x) => (x * x) % p))].sort((a, b) => a - b);
          return { q: R`List the nonzero quadratic residues mod $${p}$ (between $1$ and $${p - 1}$).`, set: S, v: range(1, p - 1).filter((a) => slow(a, (p - 1) / 2, p) === 1), hint: R`Square $1,2,\dots,${(p - 1) / 2}$. The rest repeat, because $(-x)^2=x^2$.`, why: [R`$x$ and $${p}-x$ have the same square, so square only $1,\dots,${(p - 1) / 2}$.`, R`$${range(1, (p - 1) / 2).map((x) => R`${x}^2\equiv${(x * x) % p}`).join(R`,\ `)}$.`, R`These $${S.length}$ values, sorted: $${S.join(",\\,")}$.`] };
        },
        (r) => {
          const p = r.pick([11, 13, 17, 19, 23, 29, 31]), a = r.int(2, p - 1), e = (p - 1) / 2, B = bin(e), v = leg(a, p);
          return { q: R`Use Euler's criterion to find $${L(a, p)}$.`, a: v, v: range(1, p - 1).some((x) => (x * x) % p === a) ? 1 : -1, hint: R`Compute $${a}^{${e}}$ mod $${p}$.`, why: [R`$${L(a, p)}\equiv${a}^{${e}}\pmod{${p}}$, and $${e}=${B.join("+")}$.`, R`Squaring repeatedly: $${range(0, Math.log2(B[0])).map((i) => R`${a}^{${2 ** i}}\equiv${pw(a, 2 ** i, p)}`).join(R`,\ `)}$.`, R`The product is $\equiv${v === 1 ? "1" : `${p - 1}\\equiv-1`}$, so the symbol is $${v}$.`] };
        },
        (r) => {
          let a, p, st, val;
          const go = (x, q) => {
            const y = mod(x, q);
            if (y !== x) st.push(R`$${L(x, q)}=${L(y, q)}$, since $${x}\equiv${y}\pmod{${q}}$.`);
            if (y === 1) return 1;
            const F = f.factor(y), odd = F.filter((z) => z[1] % 2).map((z) => z[0]);
            if (!odd.length) { st.push(R`$${y}$ is a perfect square, so $${L(y, q)}=1$.`); return 1; }
            if (odd.length > 1 || F.length > odd.length || F[0][1] > 1) st.push(R`$${y}=${fac(y)}$, so $${L(y, q)}=${odd.map((z) => L(z, q)).join("")}$.`);
            let s = 1;
            odd.forEach((z) => {
              if (z === 2) { const t = [1, 7].includes(q % 8) ? 1 : -1; st.push(R`$${q}\equiv${q % 8}\pmod8$, so $${L(2, q)}=${t}$.`); s *= t; return; }
              const fl = z % 4 === 3 && q % 4 === 3;
              st.push(R`$${L(z, q)}=${fl ? "-" : ""}${L(q, z)}$ by reciprocity${fl ? R` (both are $3$ mod $4$)` : ""}.`);
              s *= (fl ? -1 : 1) * go(q, z);
            });
            return s;
          };
          do { p = r.pick(primes(60, 400)); a = r.int(10, p - 1); st = []; val = go(a, p); } while (st.length < 3 || st.length > 6 || f.factor(a).some((z) => z[0] > 100) || (f.isPrime(a) && a < 12));
          return { lv: 2, q: R`Find $${L(a, p)}$, where $${p}$ is prime.`, a: val, v: range(1, p - 1).some((x) => (x * x) % p === a) ? 1 : -1, hint: R`Factor $${a}$, then use the rule for $2$ and reciprocity.`, why: [...st, R`Putting the signs together, $${L(a, p)}=${val}$.`] };
        },
        (r) => {
          const p = r.pick([7, 11, 13, 17, 19, 23]), b = r.int(1, 9), c = r.int(-9, 9), D = b * b - 4 * c, d = mod(D, p), A = 1 + (d === 0 ? 0 : leg(d, p));
          return { lv: 2, q: R`How many solutions mod $${p}$ does $${f.poly([1, b, c])}\equiv0\pmod{${p}}$ have?`, a: A, v: range(0, p - 1).filter((x) => mod(x * x + b * x + c, p) === 0).length, hint: R`Is the discriminant a square mod $${p}$?`, why: [R`Completing the square, the congruence is equivalent to $(2x+${b})^2\equiv b^2-4c=${D}\equiv${d}\pmod{${p}}$.`, d === 0 ? R`The right side is $0$, so there is exactly one solution.` : A === 2 ? R`$${d}\equiv${range(1, p).find((x) => (x * x) % p === d)}^2$ is a square mod $${p}$, so there are two solutions.` : R`$${d}$ is not a square mod $${p}$ (the squares are $${[...new Set(range(1, p - 1).map((x) => (x * x) % p))].sort((x, y) => x - y).join(",")}$), so there are none.`] };
        },
        (r) => {
          const c = r.pick([
            [-1, R`$p\equiv1\pmod4$`, R`$p\equiv3\pmod4$`, R`$p\equiv\pm1\pmod8$`, R`$p\equiv1\pmod3$`, R`By Euler's criterion $\left(\frac{-1}p\right)=(-1)^{(p-1)/2}$, which is $1$ iff $\frac{p-1}2$ is even.`, (p) => p % 4 === 1],
            [2, R`$p\equiv\pm1\pmod8$`, R`$p\equiv1,3\pmod8$`, R`$p\equiv1\pmod4$`, R`$p\equiv\pm3\pmod8$`, R`This is the supplementary law for $2$. Check: $3^2\equiv2\pmod7$, while $2$ is not a square mod $3$ or $5$.`, (p) => [1, 7].includes(p % 8)],
            [-2, R`$p\equiv1,3\pmod8$`, R`$p\equiv\pm1\pmod8$`, R`$p\equiv5,7\pmod8$`, R`$p\equiv1\pmod4$`, R`$\left(\frac{-2}p\right)=\left(\frac{-1}p\right)\left(\frac2p\right)$. For $p\equiv1,3,5,7\pmod8$ the products are $1\cdot1,\ (-1)(-1),\ 1\cdot(-1),\ (-1)\cdot1$.`, (p) => [1, 3].includes(p % 8)],
            [-3, R`$p\equiv1\pmod3$`, R`$p\equiv2\pmod3$`, R`$p\equiv1\pmod4$`, R`$p\equiv\pm1\pmod{12}$`, R`By reciprocity $\left(\frac3p\right)=(-1)^{(p-1)/2}\left(\frac p3\right)$. Multiplying by $\left(\frac{-1}p\right)=(-1)^{(p-1)/2}$ leaves $\left(\frac{-3}p\right)=\left(\frac p3\right)$.`, (p) => p % 3 === 1],
            [3, R`$p\equiv\pm1\pmod{12}$`, R`$p\equiv1\pmod3$`, R`$p\equiv\pm5\pmod{12}$`, R`$p\equiv1\pmod{4}$`, R`$\left(\frac3p\right)=(-1)^{(p-1)/2}\left(\frac p3\right)$ is $1$ when $p\equiv1$ both mod $4$ and mod $3$, or $p\equiv-1$ for both.`, (p) => [1, 11].includes(p % 12)],
            [5, R`$p\equiv\pm1\pmod5$`, R`$p\equiv\pm2\pmod5$`, R`$p\equiv1\pmod4$`, R`$p\equiv1\pmod5$ only`, R`$5\equiv1\pmod4$, so $\left(\frac5p\right)=\left(\frac p5\right)$, and the squares mod $5$ are $1$ and $4$.`, (p) => [1, 4].includes(p % 5)],
          ]);
          return { lv: 2, q: R`For which primes $p>5$ is $${c[0]}$ a quadratic residue mod $p$?`, mc: c.slice(1, 5), v: primes(7, 200).every((p) => c[6](p) === (leg(c[0], p) === 1)), hint: R`Use the rules for $-1$ and $2$, and reciprocity to put $p$ on top.`, why: [c[5], R`So the condition is ${c[1]}.`] };
        },
        (r) => {
          const p = r.pick([19, 23, 31, 43, 47, 59, 67, 71]), x = r.int(3, p - 3), a = (x * x) % p, e = (p + 1) / 4, y = pw(a, e, p), B = bin(e);
          if (x * x < p) return { lv: 2, q: R`Find both solutions of $x^2\equiv${a}\pmod{${p}}$ with $0<x<${p}$.`, set: [Math.min(x, p - x), Math.max(x, p - x)], v: range(1, p - 1).filter((z) => (z * z) % p === a), why: [R`$${a}=${x}^2$ is an ordinary square, so $x=${x}$ is one solution.`, R`The other is $-${x}\equiv${p - x}\pmod{${p}}$.`] };
          return { lv: 3, q: R`$${a}$ is a quadratic residue mod $${p}$. Find both solutions of $x^2\equiv${a}\pmod{${p}}$ with $0<x<${p}$.`, set: [Math.min(y, p - y), Math.max(y, p - y)], v: range(1, p - 1).filter((z) => (z * z) % p === a), hint: R`$${p}\equiv3\pmod4$, so try $x\equiv${a}^{(${p}+1)/4}$.`, why: [R`For $p\equiv3\pmod4$, $x=a^{(p+1)/4}$ has $x^2=a\cdot a^{(p-1)/2}\equiv a$ by Euler's criterion.`, R`Here $\frac{${p}+1}4=${e}${B.length > 1 ? "=" + B.join("+") : ""}$, and repeated squaring gives $${a}^{${e}}\equiv${y}\pmod{${p}}$.`, R`The solutions are $${y}$ and $${p}-${y}=${p - y}$. Check: $${y}^2=${y * y}=${Math.floor((y * y) / p)}\cdot${p}+${a}$.`] };
        },
        (r) => {
          const [p, q] = r.sample([3, 5, 7, 11, 13], 2).sort((a, b) => a - b), n = p * q;
          let a;
          do { a = r.int(2, n - 1); } while (gcd(a, n) > 1);
          const u = leg(a, p), w = leg(a, q), A = (1 + u) * (1 + w);
          return { lv: 3, q: R`How many solutions does $x^2\equiv${a}\pmod{${n}}$ have mod $${n}$?`, a: A, v: range(0, n - 1).filter((x) => (x * x) % n === a).length, hint: R`$${n}=${p}\cdot${q}$. Solve modulo each prime and combine.`, why: [R`By the Chinese Remainder Theorem, multiply the numbers of solutions mod $${p}$ and mod $${q}$.`, R`Mod $${p}$: $${a}\equiv${a % p}$ is ${u === 1 ? "a square: $2$ solutions" : "not a square: $0$ solutions"}. Mod $${q}$: $${a}\equiv${a % q}$ is ${w === 1 ? "a square: $2$ solutions" : "not a square: $0$ solutions"}.`, R`Total $${1 + u}\cdot${1 + w}=${A}$.${u === -1 && w === -1 ? R` (The Jacobi symbol is $(-1)(-1)=1$, yet there is no solution.)` : ""}`] };
        },
        (r) => ({
          lv: 2, q: R`$p$ is an odd prime, and all residues are nonzero mod $p$. Select the true statements.`, hint: R`The symbol is multiplicative with values $\pm1$.`,
          ...some(r, [
            [R`The product of two nonresidues is a residue`, true, R`$(-1)(-1)=1$, so a product of two nonresidues is a residue.`],
            [R`The sum of two residues is a residue`, false, R`Mod $5$ the residues are $1,4$, and $1+1=2$ is not one. Sums don't behave well.`],
            [R`$a$ and $a^{-1}$ are both residues or both nonresidues`, true, R`$\left(\frac ap\right)\left(\frac{a^{-1}}p\right)=\left(\frac1p\right)=1$, so the symbols of $a$ and $a^{-1}$ are equal.`],
            [R`A primitive root mod $p$ is never a residue`, true, R`If $g=x^2$, then $g^{(p-1)/2}=x^{p-1}\equiv1$, so $g$ has order at most $\frac{p-1}2$. A primitive root is never a residue.`],
            [R`$\sum_{a=1}^{p-1}\left(\frac ap\right)=0$`, true, R`There are $\frac{p-1}2$ residues and equally many nonresidues, so the symbols add up to $0$.`],
            [R`If $a$ is a residue, so is $-a$`, false, R`Mod $7$, $1$ is a residue and $-1\equiv6$ is not. It holds only if $p\equiv1\pmod4$.`],
            [R`Every nonresidue is a primitive root`, false, R`Mod $7$ the nonresidues are $3,5,6$, but $6\equiv-1$ has order $2$. A nonresidue need not be a primitive root.`],
            [R`If $p\equiv q\equiv3\pmod4$ are different primes, exactly one of $x^2\equiv p\ (q)$ and $x^2\equiv q\ (p)$ is solvable`, true, R`For $p\equiv q\equiv3\pmod4$ reciprocity gives $\left(\frac pq\right)=-\left(\frac qp\right)$, so exactly one is $1$.`],
          ]),
        }),
        {
          lv: 3, q: R`Claim: $x^2\equiv2\pmod{15}$ is solvable. Which step is the first to fail?`,
          mc: [R`1. The Jacobi symbol is $\left(\frac2{15}\right)=\left(\frac23\right)\left(\frac25\right)$.`, R`2. $\left(\frac23\right)=-1$ and $\left(\frac25\right)=-1$.`, R`3. So $\left(\frac2{15}\right)=1$.`, R`4. Therefore $2$ is a square mod $15$.`], keep: true, ans: 3,
          hint: R`What would a solution mod $15$ say mod $3$?`,
          why: [R`Steps 1 to 3 are correct, by the definition of the Jacobi symbol.`, R`Step 4 reads the Jacobi symbol like a Legendre symbol. A solution mod $15$ would also be one mod $3$, but $\left(\frac23\right)=-1$.`, R`For composite $n$, a symbol of $-1$ proves “not a square”, while $1$ proves nothing.`],
        },
        {
          lv: 3, q: R`Write a proof: there are infinitely many primes $p\equiv1\pmod4$. (You may use that $-1$ is a square mod an odd prime $p$ only if $p\equiv1\pmod4$.)`,
          hint: R`Consider $N=(2p_1\cdots p_m)^2+1$.`,
          proof: {
            model: [R`Suppose $p_1,\dots,p_m$ are all such primes ($5$ is one). Let $N=(2p_1\cdots p_m)^2+1>1$, and let $q$ be a prime factor of $N$.`, R`$N$ is odd, so $q$ is odd. With $x=2p_1\cdots p_m$ we have $x^2\equiv-1\pmod q$.`, R`So $-1$ is a square mod $q$, and $q\equiv1\pmod4$. By assumption $q=p_i$ for some $i$.`, R`Then $q\mid x^2$ and $q\mid N=x^2+1$, so $q\mid1$, a contradiction.`],
            rubric: [R`Constructs $N$ as an even square plus $1$ from the supposed complete list`, R`Takes a prime factor $q$ and checks that it is odd`, R`Uses the criterion for $-1$ to get $q\equiv1\pmod4$`, R`Derives the contradiction $q\mid1$`],
          },
        },
      ],
    },
  });
})();
