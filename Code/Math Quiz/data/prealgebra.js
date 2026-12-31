/* Pre-algebra */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* ---------- helpers ---------- */
  const F = (n, d) => R`\frac{${n}}{${d}}`;
  const par = f.par, sg = f.sg, gcd = f.gcd, lcm = f.lcm;
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const NAMES = ["Ana", "Ben", "Cleo", "Dev", "Ella", "Finn", "Gia", "Hugo", "Ivy", "Jack", "Kira", "Leo"];
  const opts = (right, wrongs, fmt) => { const seen = [String(right)], o = [fmt(right)]; wrongs.forEach((w) => { if (!seen.includes(String(w)) && o.length < 4) { seen.push(String(w)); o.push(fmt(w)); } }); return o; };
  const solve = (g, lo = -400, hi = 400) => { for (let x = lo; x <= hi; x++) if (Math.abs(g(x)) < 1e-9) return x; return NaN; }; // search for a whole-number solution
  /* number line with a jump from a to a+b */
  const jump = (a, b) => {
    const c = a + b, lo = Math.min(a, c, 0) - 1, hi = Math.max(a, c, 0) + 1, W = 340, X = (x) => 20 + ((x - lo) / (hi - lo)) * 300, it = [P.line(6, 48, 334, 48, { w: 1.6 })], st = Math.ceil((hi - lo) / 13);
    for (let k = lo; k <= hi; k++) { it.push(P.line(X(k), k === 0 ? 41 : 44, X(k), k === 0 ? 55 : 52, { w: k === 0 ? 2.4 : 1.2 })); if (k % st === 0) it.push(P.text(X(k), 66, k, { size: 12 })); }
    it.push(P.path(`M${X(a)} 42Q${(X(a) + X(c)) / 2} 2 ${X(c)} 42`, { c: 2 }), P.head((X(a) + X(c)) / 2, 8, X(c), 43, { c: 2 }), P.dot(X(a), 48, "", { c: 1, r: 5 }), P.text((X(a) + X(c)) / 2, 10, (b > 0 ? "+" : "−") + Math.abs(b), { c: 2, size: 13 }));
    return fig.draw(W, 76, it, `Number line: start at ${a}, move ${b}`);
  };
  /* factor tree for n */
  const ftree = (n) => {
    const it = []; let m = n, x = 60, y = 16, w = 0;
    while (!f.isPrime(m)) { const p = f.factor(m)[0][0], q = m / p; it.push(P.line(x, y + 9, x - 26, y + 27, { w: 1.5 }), P.line(x, y + 9, x + 30, y + 27, { w: 1.5 }), P.text(x, y, m, {}), P.circle(x - 30, y + 37, 12, { c: 1, fill: true, w: 1.5 }), P.text(x - 30, y + 38, p, {})); x += 34; y += 37; m = q; w++; }
    it.push(P.circle(x, y, 12, { c: 1, fill: true, w: 1.5 }), P.text(x, y + 1, m, {}));
    return fig.draw(Math.max(220, x + 30), y + 18, it, "Factor tree of " + n);
  };
  const pfac = (n) => f.factor(n).map(([p, e]) => (e > 1 ? `${p}^{${e}}` : p)).join(R`\times `);
  const balance = (l, r) => fig.draw(300, 104, [P.poly([[150, 62], [136, 98], [164, 98]], { c: 0, fill: true }), P.line(40, 62, 260, 62, { w: 3 }), P.rect(50, 30, 80, 30, { c: 1, fill: true }), P.text(90, 46, l, {}), P.rect(170, 30, 80, 30, { c: 2, fill: true }), P.text(210, 46, r, {})], "Balance with " + l + " on the left and " + r + " on the right");
  const plane = (o, L = 6) => fig.plot({ x: [-L, L], y: [-L, L], w: 270, h: 250, step: [1, 1], nonum: false, ...o });
  const rectFig = (top, side) => fig.draw(280, 130, [P.rect(50, 12, 150, 86, { c: 1, fill: true }), P.text(125, 113, top, {}), P.text(208, 56, side, { anchor: "start" })], "Rectangle");

  MQ.add("prealgebra", {
    /* ------------------------------------------------------------------ */
    integers: {
      guide: {
        ideas: [
          R`The **integers** are $\ldots,-3,-2,-1,0,1,2,3,\ldots$ On a number line, smaller numbers are to the left, so $-8<-3$.`,
          R`**Absolute value** $|x|$ is the distance from $0$, so it is never negative: $|{-}5|=5$ and $|5|=5$.`,
          R`**Adding** a negative moves left: $3+(-5)=-2$. **Subtracting** a negative is the same as adding: $3-(-5)=3+5=8$.`,
          R`**Multiplying or dividing:** same signs give a positive, different signs give a negative. $(-4)\times(-3)=12$ and $12\div(-3)=-4$.`,
        ],
        approach: [
          R`Turn every subtraction into "add the opposite": $a-b=a+(-b)$.`,
          R`To add with the same sign, add the sizes and keep the sign. With different signs, subtract the sizes and take the sign of the bigger one.`,
          R`For $\times$ and $\div$, work out the number first, then decide the sign. An odd number of negatives gives a negative.`,
          R`Absolute value bars act like parentheses: finish the inside first.`,
        ],
        ex: [
          { q: R`Work out $-7-(-4)+2$.`, s: [R`Subtracting $-4$ is adding $4$: $-7+4+2$.`, R`$-7+4=-3$, then $-3+2=-1$.`], a: R`$-1$` },
          { q: R`Work out $|3-11|\times(-2)$.`, s: [R`Inside the bars: $3-11=-8$, and $|{-}8|=8$.`, R`$8\times(-2)=-16$.`], a: R`$-16$` },
        ],
        traps: [
          R`"Two negatives make a positive" is for $\times$, $\div$ and $-(-\;)$. It is not for adding: $-3+(-4)=-7$.`,
          R`$-10$ is less than $-2$, even though $10$ is more than $2$.`,
          R`$-|{-}6|$ is $-6$. The minus outside the bars stays.`,
        ],
        fig: jump(3, -5),
        figcap: R`$3+(-5)$: start at $3$ and move $5$ to the left. You land on $-2$.`,
      },
      qs: [
        (r) => {
          let a, b; do { a = r.nz(-9, 9); b = r.nz(-9, 9); } while (a > 0 && b > 0);
          const same = a < 0 && b < 0, B = Math.abs(a) >= Math.abs(b) ? a : b;
          return {
            q: R`Work out $${a}+${par(b)}$.`, a: a + b, v: (() => { let x = a; for (let i = 0; i < Math.abs(b); i++) x += Math.sign(b); return x; })(), hint: R`Start at $${a}$ on a number line. Do you move left or right?`,
            why: [R`Start at $${a}$ and move $${Math.abs(b)}$ to the ${b > 0 ? "right" : "left"}.`, same ? R`Both are negative, so add the sizes and keep the minus: $${Math.abs(a)}+${Math.abs(b)}=${Math.abs(a + b)}$, giving $${a + b}$.` : a + b === 0 ? R`They are opposites, so they cancel to $0$.` : R`The signs differ, so subtract the sizes: $${Math.max(Math.abs(a), Math.abs(b))}-${Math.min(Math.abs(a), Math.abs(b))}=${Math.abs(a + b)}$. The bigger size is ${B < 0 ? "negative" : "positive"}, so the answer is $${a + b}$.`],
            whyfig: jump(a, b),
          };
        },
        (r) => {
          const a = r.nz(-12, 12), b = r.bool(0.75) ? -r.int(2, 12) : Math.abs(a) + r.int(2, 9);
          return {
            q: R`Work out $${a}-${par(b)}$.`, a: a - b, v: solve((x) => x + b - a), hint: R`Change it to adding the opposite.`,
            why: [R`Subtracting a number is the same as adding its opposite. The opposite of $${b}$ is $${-b}$.`, R`$${a}-${par(b)}=${a}+${par(-b)}=${a - b}$.`],
            whyfig: jump(a, -b),
          };
        },
        (r) => {
          const a = r.int(2, 12), b = r.int(2, 12), s = r.pick([[-1, 1], [1, -1], [-1, -1], [-1, -1]]), m = r.bool(), x = s[0] * a, y = s[1] * b;
          return {
            q: m ? R`Work out $${par(x)}\times ${par(y)}$.` : R`Work out $${par(x * b)}\div ${par(y)}$.`, a: m ? x * y : (x * b) / y, v: m ? s[0] * s[1] * num.sum(() => a, 1, b) : solve((t) => t * y - x * b), hint: R`Work out the number first, then count the negative signs.`,
            why: [m ? R`Ignoring signs, $${a}\times ${b}=${a * b}$.` : R`Ignoring signs, $${a * b}\div ${b}=${a}$.`, s[0] === s[1] ? R`The signs are the same, so the answer is positive: $${m ? a * b : a}$.` : R`The signs are different, so the answer is negative: $-${m ? a * b : a}$.`],
          };
        },
        (r) => {
          let L; do { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 12), d = r.int(2, 12); L = [[-a, R`$-${a}$`], [b, R`$|{-}${b}|$`], [-c, R`$-|${c}|$`], [d, R`$-(-${d})$`], [0, R`$0$`]]; } while (new Set(L.map((x) => x[0])).size < 5);
          const S = L.slice().sort((p, q) => p[0] - q[0]);
          return {
            lv: 2, q: R`Put these in order, smallest first.`, order: S.map((x) => x[1]), v: S.every((x, i) => !i || x[0] > S[i - 1][0]), hint: R`First write each one as a plain number.`,
            why: [R`Simplify each: ${L.slice(1, 4).map((x) => x[1].slice(0, -1) + "=" + x[0] + "$").join(", ")}.`, R`On the number line, further left is smaller.`, R`In order: $${S.map((x) => x[0]).join("<")}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 9), b = a + r.int(2, 9), c = r.int(2, 9), d = r.nz(-9, 9);
          return {
            lv: 2, q: R`Work out $|${a}-${b}|-|{-}${c}|${sg(d)}$.`, a: b - a - c + d, v: MQ.val(`abs(${a}-${b})-abs(${-c})+(${d})`), hint: R`Work out what is inside each pair of bars first.`,
            why: [R`Inside first: $${a}-${b}=${a - b}$, and its distance from $0$ is $${b - a}$.`, R`$|{-}${c}|=${c}$.`, R`$${b - a}-${c}${sg(d)}=${b - a - c + d}$.`],
          };
        },
        (r) => {
          const a = r.nz(-9, 9), b = r.int(2, 6), c = -r.int(2, 6), e = r.int(2, 5), d = -e * r.int(2, 6);
          return {
            lv: 2, q: R`Work out $${a}-${b}\times(${c})+(${d})\div ${e}$.`, a: a - b * c + d / e, v: MQ.val(`${a}-${b}*(${c})+(${d})/${e}`), hint: R`Multiply and divide before adding and subtracting.`,
            why: [R`Multiply and divide first: $${b}\times(${c})=${b * c}$ and $(${d})\div ${e}=${d / e}$.`, R`That leaves $${a}-(${b * c})+(${d / e})$, which is $${a}+${-b * c}-${-d / e}$.`, R`Left to right, the answer is $${a - b * c + d / e}$.`],
          };
        },
        (r) => {
          const p = r.int(2, 9), q = r.int(2, 9), s = r.int(11, 19), all = [[R`$(-${p})\times(-${q})$`, p * q], [R`$-${p}+(-${q})$`, -p - q], [R`$${p}-${s}$`, p - s], [R`$-${p}-(-${s})$`, s - p], [R`$(-1)\times(-${p})\times(-${q})$`, -p * q], [R`$|{-}${s}|-${q}$`, s - q]], S = r.sample(all, 5);
          if (!S.some((x) => x[1] < 0)) S[0] = all[1];
          return {
            lv: 2, q: R`Select every expression that is **negative**.`, multi: S.map((x) => [x[0], x[1] < 0]), v: S.every(([t, x]) => Math.abs(MQ.val(t.replace(/\$/g, "").replace(/\\times/g, "*").replace(/\|\{-\}(\d+)\|/, "abs(-$1)")) - x) < 1e-9), hint: R`Work out each one. For products, count the negative signs.`,
            why: [R`Work out each one:`, R`${S.map((x) => R`${x[0].slice(0, -1)}=${x[1]}$`).join(", ")}.`, R`Pick the ones that came out below $0$.`],
          };
        },
        (r) => {
          const a = -r.int(3, 14), up = r.int(8, 20), dn = r.int(10, 26), t = r.bool(), L = r.int(12, 40) * 10, D = r.int(5, 18) * 10;
          return t ? {
            lv: 2, q: R`At dawn it is $${a}°$. By noon the temperature has risen $${up}°$. By midnight it has fallen $${dn}°$ from the noon temperature. What is the temperature at midnight, in degrees?`, a: a + up - dn, v: solve((x) => x + dn - up - a), hint: R`Rising is adding and falling is subtracting.`,
            why: [R`Noon: $${a}+${up}=${a + up}$.`, R`Midnight: $${a + up}-${dn}=${a + up - dn}$ degrees.`], whyfig: jump(a + up, -dn),
          } : {
            lv: 2, q: R`A bird flies $${L}$ ft **above** sea level, directly over a fish $${D}$ ft **below** sea level. How many feet apart are they?`, a: L + D, v: Math.abs(L - -D), hint: R`Call sea level $0$. What number is the fish at?`,
            why: [R`Sea level is $0$, so the bird is at $${L}$ and the fish is at $-${D}$.`, R`The distance is the difference: $${L}-(-${D})=${L}+${D}=${L + D}$ ft.`],
          };
        },
        (r) => {
          const n = r.int(4, 5); let v, s; do { v = Array.from({ length: n - 1 }, () => r.int(-12, 9)); s = r.int(-6, 3); } while (Math.abs(n * s - v.reduce((a, b) => a + b, 0)) > 15 || v.filter((x) => x < 0).length < 2);
          const t = v.reduce((a, b) => a + b, 0), x = n * s - t;
          return {
            lv: 3, q: R`The average of ${n} temperatures is $${s}°$. The first ${n - 1} are $${v.join("°,\\ ")}°$. What is the last one, in degrees?`, a: x, v: solve((y) => (t + y) / n - s), hint: R`The average times how many there are gives the total.`,
            why: [R`The total of all $${n}$ is $${n}\times ${par(s)}=${n * s}$.`, R`The known ones add to $${t}$.`, R`The last is $${n * s}-${par(t)}=${x}$.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    factors: {
      guide: {
        ideas: [
          R`A **factor** of $12$ divides it exactly: $1,2,3,4,6,12$. A **multiple** of $12$ is $12$ times a whole number: $12,24,36,\ldots$`,
          R`A **prime** has exactly two factors, $1$ and itself: $2,3,5,7,11,13,\ldots$ The number $1$ is **not** prime.`,
          R`Every whole number above $1$ is a product of primes in just one way: $60=2^2\times3\times5$.`,
          R`**GCF**: the greatest factor two numbers share. **LCM**: the least multiple they share (above $0$).`,
          R`Quick tests: divisible by $3$ (or $9$) when the digit sum is. Divisible by $4$ when the last two digits are. By $5$ when it ends in $0$ or $5$.`,
        ],
        approach: [
          R`**List factors** in pairs: $1\times12$, $2\times6$, $3\times4$. Stop when the pairs meet.`,
          R`**Prime factors:** keep dividing by the smallest prime that works ($2$, then $3$, then $5$, and so on).`,
          R`**GCF:** use the primes both numbers have, with the smaller power of each.`,
          R`**LCM:** use every prime that appears, with the bigger power of each.`,
          R`In stories: splitting into the biggest equal groups is GCF. Things happening together again is LCM.`,
        ],
        ex: {
          q: R`Find the GCF and LCM of $36$ and $60$.`,
          s: [R`$36=2^2\times3^2$ and $60=2^2\times3\times5$.`, R`GCF: shared primes, smaller powers: $2^2\times3=12$.`, R`LCM: all primes, bigger powers: $2^2\times3^2\times5=180$.`],
          a: R`GCF $12$, LCM $180$`,
        },
        traps: [
          R`Don't mix them up. The GCF is never bigger than the smaller number, and the LCM is never smaller than the bigger one.`,
          R`$1$ is not prime, and $2$ is the only even prime.`,
          R`Numbers like $51=3\times17$ and $91=7\times13$ look prime but aren't.`,
        ],
        fig: ftree(60),
        figcap: R`A factor tree for $60$. The circles are the primes: $60=2\times2\times3\times5$.`,
      },
      qs: [
        (r) => {
          const n = r.pick([12, 16, 18, 20, 24, 28, 30, 32, 40, 42, 45, 48, 50, 54, 56, 63, 66, 70, 75]), A = []; for (let i = 1; i <= n; i++) if (n % i === 0) A.push(i); const pr = A.filter((a) => a * a <= n).map((a) => R`$${a}\times ${n / a}$`);
          return {
            q: R`List all the factors of $${n}$, separated by commas.`, set: A, v: A.map((a, i) => n / A[A.length - 1 - i]), hint: R`Find pairs that multiply to $${n}$, starting with $1\times ${n}$.`,
            why: [R`Find every pair that multiplies to $${n}$: ${pr.join(", ")}.`, R`Both numbers in each pair are factors. That gives $${A.length}$ factors: $${A.join(", ")}$.`],
          };
        },
        (r) => {
          const p = r.sample([31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], 2), c = r.sample([39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93], 3), all = [...p, ...c];
          return {
            q: R`Select every prime number: $${r.shuffle(all).join(",\\ ")}$.`, multi: all.map((x) => [R`$${x}$`, p.includes(x)]), v: all.every((x) => { let k = 0; for (let i = 1; i <= x; i++) if (x % i === 0) k++; return (k === 2) === p.includes(x); }), hint: R`Try dividing each one by $2$, $3$, $5$ and $7$.`,
            why: [R`Numbers below $100$ only need to be tested with $2,3,5$ and $7$.`, R`${c.map((x) => R`$${x}=${f.factor(x)[0][0]}\times ${x / f.factor(x)[0][0]}$`).join(", ")}, so these are not prime.`, R`$${p[0]}$ and $${p[1]}$ are not divisible by any of them, so they are prime.`],
          };
        },
        (r) => {
          const a = r.int(1, 4), b = r.int(1, 3), c = r.int(0, 2), n = 2 ** a * 3 ** b * 5 ** c; if (n > 1500) return { q: R`Write $360$ as a product of primes: $360=2^a\times3^b\times5^c$.`, a: [3, 2, 1], labels: ["a", "b", "c"], v: [3, 2, 1], lv: 2, hint: R`Divide by $2$ as many times as you can.`, why: [R`$360\div2=180$, $\div2=90$, $\div2=45$: three $2$s.`, R`$45\div3=15$, $\div3=5$: two $3$s, and one $5$ is left.`, R`$360=2^3\times3^2\times5$.`] };
          const cnt = (p) => { let m = n, k = 0; while (m % p === 0) { m /= p; k++; } return k; }, o = n / 2 ** a;
          return {
            lv: 2, q: R`Write $${n}$ as a product of primes: $${n}=2^a\times3^b\times5^c$. (If a prime isn't needed, its power is $0$.)`, a: [a, b, c], labels: ["a", "b", "c"], v: [cnt(2), cnt(3), cnt(5)], hint: R`Divide by $2$ as many times as you can, then by $3$, then by $5$.`,
            why: [R`Divide by $2$ until it is odd: that works $${a}$ ${a === 1 ? "time" : "times"}, leaving $${o}$.`, R`Divide $${o}$ by $3$ until it no longer works: $${b}$ ${b === 1 ? "time" : "times"}, leaving $${5 ** c}$.`, c ? R`$${5 ** c}=${c === 1 ? "5^1" : R`5\times5=5^2`}$, so $c=${c}$.` : R`Nothing is left for $5$, so $c=0$.`], whyfig: a + b + c <= 6 ? ftree(n) : undefined,
          };
        },
        (r) => {
          let g, a, b; do { g = r.int(3, 15); a = g * r.int(2, 8); b = g * r.int(2, 9); } while (gcd(a, b) !== g || a === b || a % b === 0 || b % a === 0); const G = (() => { for (let i = Math.min(a, b); i; i--) if (a % i === 0 && b % i === 0) return i; })();
          return {
            lv: 2, q: R`Find the greatest common factor (GCF) of $${a}$ and $${b}$.`, a: g, v: G, hint: R`Write each number as a product of primes, or list the factors of the smaller one.`,
            why: [R`$${a}=${pfac(a)}$ and $${b}=${pfac(b)}$.`, R`Take the primes they share, with the smaller power of each.`, R`GCF $=${f.isPrime(g) ? "" : pfac(g) + "="}${g}$.`],
          };
        },
        (r) => {
          let a, b; do { a = r.int(4, 24); b = r.int(6, 30); } while (a >= b || b % a === 0 || gcd(a, b) === 1 || lcm(a, b) > 200); const L = (() => { for (let m = b; ; m += b) if (m % a === 0) return m; })(), ms = []; for (let m = b; m <= L; m += b) ms.push(m);
          return {
            lv: 2, q: R`Find the least common multiple (LCM) of $${a}$ and $${b}$.`, a: lcm(a, b), v: L, hint: R`List the multiples of $${b}$ until you reach one that $${a}$ divides.`,
            why: [R`$${a}=${pfac(a)}$ and $${b}=${pfac(b)}$. Take every prime with its bigger power.`, R`LCM $=${pfac(L)}=${L}$.`, R`Check by listing multiples of $${b}$: $${ms.length > 6 ? "\\ldots," + ms.slice(-3).join(",") : ms.join(",")}$. $${L}\div ${a}=${L / a}$ is the first that works.`],
          };
        },
        (r) => {
          let a, b, c, s, d; do { a = r.int(1, 9); b = r.int(0, 9); c = r.int(1, 9); s = a + b + c; d = (9 - (s % 9)) % 9; } while (s % 9 === 0);
          const W = [a, b, "\\square", c].join("\\,");
          return {
            lv: 2, q: R`Which digit in the box makes this four-digit number divisible by $9$? $$${W}$$`.replace("$$" + "$", "$$"), a: d, v: (() => { for (let x = 0; x < 10; x++) if ((a * 1000 + b * 100 + x * 10 + c) % 9 === 0) return x; })(), hint: R`Add up the digits you know.`,
            why: [R`A number is divisible by $9$ when its digits add to a multiple of $9$.`, R`The known digits add to $${a}+${b}+${c}=${s}$.`, R`The next multiple of $9$ is $${s + d}$, so the digit is $${s + d}-${s}=${d}$.`],
          };
        },
        (r) => {
          let g, x, y; do { g = r.int(6, 15); x = r.int(2, 7); y = r.int(3, 9); } while (gcd(x, y) > 1 || x === y); const c = r.pick([["pencils", "erasers", "gift bags"], ["roses", "tulips", "bunches"], ["apples", "oranges", "fruit baskets"]]);
          return {
            lv: 3, q: R`You have ${g * x} ${c[0]} and ${g * y} ${c[1]}. You want to make as many identical ${c[2]} as you can, using everything. How many ${c[2]} can you make?`, a: g, v: (() => { for (let i = g * x; i; i--) if ((g * x) % i === 0 && (g * y) % i === 0) return i; })(), hint: R`The number of ${c[2]} must divide both $${g * x}$ and $${g * y}$.`,
            why: [R`The number must divide both amounts, and you want the biggest, so find the GCF of $${g * x}$ and $${g * y}$.`, R`$${g * x}=${pfac(g * x)}$ and $${g * y}=${pfac(g * y)}$, so the GCF is $${g}$.`, R`That makes $${g}$ ${c[2]}, each with $${x}$ ${c[0]} and $${y}$ ${c[1]}.`],
          };
        },
        (r) => {
          let a, b; do { a = r.int(6, 20); b = r.int(8, 30); } while (a >= b || b % a === 0 || gcd(a, b) === 1 || lcm(a, b) > 180 || lcm(a, b) < 24); const L = lcm(a, b), c = r.pick([["Two buses leave the station together. One leaves again every", "minutes and the other every", "After how many minutes will they next leave together?"], ["Two lights flash together. Then one flashes every", "seconds and the other every", "After how many seconds will they next flash together?"], ["Two runners start a lap together. One takes", "seconds per... lap and the other takes", ""]].slice(0, 2));
          return {
            lv: 3, q: R`${c[0]} ${a} ${c[1]} ${b}. ${c[2]}`, a: L, v: (() => { let s = a, t = b; while (s !== t) { if (s < t) s += a; else t += b; } return s; })(), hint: R`The time must be a multiple of both numbers.`,
            why: [R`The time must be a multiple of $${a}$ and of $${b}$, and the first one, so find the LCM.`, R`$${a}=${pfac(a)}$ and $${b}=${pfac(b)}$.`, R`LCM $=${pfac(L)}=${L}$.`],
          };
        },
        (r) => {
          let g, x, y; do { g = r.int(2, 9); x = r.int(2, 7); y = r.int(2, 9); } while (gcd(x, y) > 1 || x === y); const A = g * x, B = g * y, L = g * x * y;
          return {
            lv: 3, q: R`Two numbers have GCF $${g}$ and LCM $${L}$. One of them is $${A}$. What is the other?`, a: B, v: (() => { const s = []; for (let t = 1; t <= L; t++) if (gcd(t, A) === g && lcm(t, A) === L) s.push(t); return s.length === 1 ? s[0] : NaN; })(), hint: R`GCF × LCM equals the product of the two numbers.`,
            why: [R`For any two numbers, GCF $\times$ LCM $=$ first $\times$ second.`, R`$${g}\times ${L}=${g * L}$.`, R`The other number is $${g * L}\div ${A}=${B}$.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    exponents: {
      guide: {
        ideas: [
          R`$5^3$ means $5\times5\times5=125$. The **base** $5$ is multiplied, and the **exponent** $3$ says how many times it is written.`,
          R`$a^1=a$, and $a^0=1$ for any $a$ that isn't $0$.`,
          R`$(-3)^2=(-3)\times(-3)=9$, but $-3^2=-(3\times3)=-9$. Without parentheses the minus is not squared.`,
          R`The **square root** $\sqrt{49}=7$ because $7\times7=49$. The symbol $\sqrt{\phantom{x}}$ means the root that isn't negative.`,
          R`Powers of $10$ count zeros: $10^4=10{,}000$, so $3.2\times10^4=32{,}000$.`,
        ],
        approach: [
          R`Write the power out as a multiplication if you are unsure.`,
          R`In a longer expression: parentheses, then powers and roots, then $\times\div$, then $+-$.`,
          R`For a root, look for the number that gives it when squared. Know the squares up to $15^2=225$.`,
          R`If a number isn't a perfect square, find the perfect squares on each side: $\sqrt{30}$ is between $\sqrt{25}=5$ and $\sqrt{36}=6$.`,
        ],
        ex: [
          { q: R`Work out $2\times3^2-\sqrt{16}$.`, s: [R`Power and root first: $3^2=9$ and $\sqrt{16}=4$.`, R`$2\times9=18$, then $18-4=14$.`], a: R`$14$` },
          { q: R`Work out $\left(\frac23\right)^3$.`, s: [R`$\frac23\times\frac23\times\frac23$.`, R`Tops: $2\times2\times2=8$. Bottoms: $3\times3\times3=27$.`], a: R`$\frac8{27}$` },
        ],
        traps: [
          R`$2^3$ is $8$, not $2\times3=6$.`,
          R`$\sqrt{9+16}=\sqrt{25}=5$, not $3+4$. A root bar acts like parentheses.`,
          R`$5^0$ is $1$, not $0$.`,
        ],
        fig: (() => { const it = [], g = (x, n, c) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) it.push(P.rect(x + i * 15, 92 - (j + 1) * 15, 15, 15, { c, fill: true, w: 1.1 })); it.push(P.text(x + (n * 15) / 2, 106, n + "^2 = " + n * n, { size: 13 })); }; g(20, 2, 1); g(80, 3, 2); g(156, 4, 1); g(246, 5, 2); return fig.draw(336, 116, it, "Squares of side 2, 3, 4 and 5"); })(),
        figcap: R`Square numbers. The side of a square with area $25$ is $\sqrt{25}=5$.`,
      },
      qs: [
        (r) => {
          const [a, n] = r.pick([[2, 4], [2, 5], [2, 6], [3, 3], [3, 4], [4, 3], [5, 3], [6, 3], [10, 5], [7, 2], [9, 2], [12, 2], [13, 2], [1, 9], [10, 3]]);
          return {
            q: R`Work out $${a}^{${n}}$.`, a: a ** n, v: MQ.val(Array(n).fill(a).join("*")), hint: R`Write $${a}$ down $${n}$ times and multiply.`,
            why: [R`$${a}^{${n}}$ means $${Array(n).fill(a).join("\\times ")}$.`, R`Multiplying step by step: $${Array.from({ length: n }, (_, i) => a ** (i + 1)).join(",\\ ")}$.`, R`So $${a}^{${n}}=${a ** n}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), n = a <= 3 ? r.int(2, 4) : a <= 5 ? r.int(2, 3) : 2, p = r.bool(), V = p ? (-a) ** n : -(a ** n);
          return {
            q: R`Work out $${p ? `(-${a})^{${n}}` : `-${a}^{${n}}`}$.`, a: V, v: MQ.val(p ? `(-${a})^${n}` : `0-${a}^${n}`), hint: R`Is the minus sign inside parentheses?`,
            why: p ? [R`The parentheses include the minus sign, so $-${a}$ is multiplied: $${Array(n).fill(`(-${a})`).join("\\times ")}$.`, R`${n % 2 ? "An odd" : "An even"} number of negatives gives a ${n % 2 ? "negative" : "positive"} answer: $${V}$.`] : [R`There are no parentheses, so only the $${a}$ is raised to the power. The minus is put on afterwards.`, R`$${a}^{${n}}=${a ** n}$, so the answer is $-${a ** n}$.`],
          };
        },
        (r) => {
          const a = r.int(4, 15), t = r.int(0, 2), b = r.int(2, 9); let p, q; do { p = r.int(2, 9); q = r.int(3, 12); } while (p >= q || gcd(p, q) > 1);
          if (t === 1) return { q: R`Work out $\sqrt{\dfrac{${p * p}}{${q * q}}}$.`, a: f.fr(p, q), v: Math.sqrt((p * p) / (q * q)), hint: R`Take the root of the top and of the bottom.`, why: [R`A root of a fraction is the root of the top over the root of the bottom.`, R`$\sqrt{${p * p}}=${p}$ and $\sqrt{${q * q}}=${q}$, so the answer is $${F(p, q)}$.`] };
          return {
            q: t ? R`Work out $${b}\sqrt{${a * a}}$.` : R`Work out $\sqrt{${a * a}}$.`, a: t ? b * a : a, v: (t ? b : 1) * solve((x) => x * x - a * a, 0, 50), hint: R`What number times itself is $${a * a}$?`,
            why: [R`Look for the number whose square is $${a * a}$.`, R`$${a}\times ${a}=${a * a}$, so $\sqrt{${a * a}}=${a}$.`, ...(t ? [R`$${b}\sqrt{${a * a}}$ means $${b}\times ${a}=${a * b}$.`] : [])],
          };
        },
        (r) => {
          const a = r.int(2, 12); let n; do { n = r.int(a * a + 1, (a + 1) ** 2 - 1); } while (n === a * a);
          return {
            q: R`$\sqrt{${n}}$ is between which two whole numbers that are next to each other?`, a: [a, a + 1], labels: [R`\text{smaller}`, R`\text{larger}`], v: [Math.floor(Math.sqrt(n)), Math.ceil(Math.sqrt(n))], hint: R`Which perfect squares are just below and just above $${n}$?`,
            why: [R`The perfect squares around $${n}$ are $${a * a}$ and $${(a + 1) ** 2}$.`, R`So $\sqrt{${n}}$ is between $\sqrt{${a * a}}=${a}$ and $\sqrt{${(a + 1) ** 2}}=${a + 1}$.`],
            whyfig: fig.numline(a - 1, a + 2, [], [[Math.sqrt(n), "√" + n]], { step: 1 }),
          };
        },
        (r) => {
          const [a, n] = r.pick([[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [3, 3], [3, 4], [3, 5], [5, 3], [5, 4], [4, 3], [4, 4], [10, 6], [6, 3], [7, 3]]), b = r.bool(0.4) && n <= 4;
          return b ? {
            lv: 2, q: R`Which positive number goes in the box? $$\square^{${n}}=${a ** n}$$`, a, v: solve((x) => x ** n - a ** n, 1, 60), hint: R`Try small numbers.`,
            why: [R`You need a number that gives $${a ** n}$ when $${n}$ copies are multiplied.`, R`$${Array(n).fill(a).join("\\times ")}=${a ** n}$, so it is $${a}$.`],
          } : {
            lv: 2, q: R`What is $n$ if $${a}^n=${a ** n}$?`, a: n, v: Math.round(Math.log(a ** n) / Math.log(a)), hint: R`Keep multiplying by $${a}$ and count.`,
            why: [R`Multiply by $${a}$ until you reach $${a ** n}$: $${Array.from({ length: n }, (_, i) => a ** (i + 1)).join(",\\ ")}$.`, R`That is $${n}$ numbers in the list, so $n=${n}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 5), b = r.int(2, 5), [p, q, s] = r.pick([[9, 16, 5], [36, 64, 10], [25, 144, 13], [64, 225, 17]]), c = r.int(2, 9), t = r.bool();
          return t ? {
            lv: 2, q: R`Work out $${a}\times ${b}^2-\sqrt{${p}+${q}}$.`, a: a * b * b - s, v: MQ.val(`${a}*${b}^2-sqrt(${p}+${q})`), hint: R`Add under the root before taking it.`,
            why: [R`The root bar groups like parentheses: $${p}+${q}=${s * s}$, and $\sqrt{${s * s}}=${s}$.`, R`Power next: $${b}^2=${b * b}$, then $${a}\times ${b * b}=${a * b * b}$.`, R`$${a * b * b}-${s}=${a * b * b - s}$.`],
          } : {
            lv: 2, q: R`Work out $(${a}-${a + b})^2+${c}^0\times ${c}$.`, a: b * b + c, v: MQ.val(`(${a}-${a + b})^2+${c}^0*${c}`), hint: R`What is any nonzero number to the power $0$?`,
            why: [R`Parentheses: $${a}-${a + b}=-${b}$, and $(-${b})^2=${b * b}$.`, R`$${c}^0=1$, so $${c}^0\times ${c}=${c}$.`, R`$${b * b}+${c}=${b * b + c}$.`],
          };
        },
        (r) => {
          let a, b; do { a = r.int(1, 5); b = r.int(2, 6); } while (gcd(a, b) > 1 || a >= b); const n = b <= 4 ? r.int(2, 4) : r.int(2, 3), s = r.bool(0.4) ? -1 : 1;
          return {
            lv: 2, q: R`Work out $\left(${s < 0 ? "-" : ""}${F(a, b)}\right)^{${n}}$ as a fraction.`, a: f.fr(s ** n * a ** n, b ** n), v: Array(n).fill((s * a) / b).reduce((x, y) => x * y, 1), hint: R`Multiply $${n}$ copies of the fraction.`,
            why: [R`The top and the bottom are both raised to the power $${n}$.`, R`$${a}^{${n}}=${a ** n}$ and $${b}^{${n}}=${b ** n}$.`, R`${s < 0 ? (n % 2 ? R`An odd number of negatives gives a minus: ` : R`An even number of negatives gives a plus: `) : "The answer is "}$${f.frac(s ** n * a ** n, b ** n)}$.`],
          };
        },
        (r) => {
          const m = r.int(11, 98), k = r.int(3, 7), V = (m * 10 ** k) / 10, back = r.bool(), th = String(V).replace(/\B(?=(\d{3})+(?!\d))/g, "{,}"), x = String(m / 10);
          if (m % 10 === 0) return { lv: 2, q: R`Write $4.7\times10^{${k}}$ as an ordinary number.`, a: 47 * 10 ** (k - 1), v: 4.7 * 10 ** k, hint: R`Move the point $${k}$ places to the right.`, why: [R`$10^{${k}}$ moves the decimal point $${k}$ places to the right.`, R`$4.7$ becomes $${String(47 * 10 ** (k - 1)).replace(/\B(?=(\d{3})+(?!\d))/g, "{,}")}$.`] };
          return back ? {
            lv: 2, q: R`Fill in the exponent: $${th}=${x}\times10^n$. What is $n$?`, a: k, v: Math.round(Math.log10(V / (m / 10))), hint: R`How many places does the point move to get from $${x}$ to $${th}$?`,
            why: [R`Start with $${x}$ and move the decimal point right until you get $${th}$.`, R`That takes $${k}$ moves, and each one is a multiplication by $10$. So $n=${k}$.`],
          } : {
            lv: 2, q: R`Write $${x}\times10^{${k}}$ as an ordinary number.`, a: V, v: (() => { let t = m / 10; for (let i = 0; i < k; i++) t *= 10; return t; })(), hint: R`$10^{${k}}$ is $1$ followed by $${k}$ zeros.`,
            why: [R`Multiplying by $10^{${k}}$ moves the decimal point $${k}$ places to the right.`, R`$${x}$ becomes $${th}$.`],
          };
        },
        (r) => {
          const a = r.int(6, 15), t = r.bool(), s = r.int(2, 6), n = r.int(4, 7);
          return t ? {
            lv: 3, q: R`A square garden has area $${a * a}\text{ m}^2$. How many meters of fence are needed to go all the way around it?`, a: 4 * a, v: 4 * Math.sqrt(a * a), fig: fig.draw(220, 130, [P.rect(60, 10, 104, 104, { c: 1, fill: true }), P.text(112, 62, a * a + " m^2", {})], "Square with its area marked"), hint: R`Find the length of one side first.`,
            why: [R`The side is the square root of the area: $\sqrt{${a * a}}=${a}$ m.`, R`The fence has four sides: $4\times ${a}=${4 * a}$ m.`],
          } : {
            lv: 3, q: R`A rumor starts with ${s} people. Every day, the number who know it doubles. How many people know it after ${n} days?`, a: s * 2 ** n, v: (() => { let x = s; for (let i = 0; i < n; i++) x += x; return x; })(), hint: R`Doubling ${n} times multiplies by $2^{${n}}$.`,
            why: [R`Each day multiplies by $2$, so $${n}$ days multiply by $2^{${n}}=${2 ** n}$.`, R`$${s}\times ${2 ** n}=${s * 2 ** n}$ people.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    expressions: {
      guide: {
        ideas: [
          R`A **variable** is a letter standing for a number. $3x$ means $3\times x$, and $\frac x4$ means $x\div4$.`,
          R`To **evaluate** an expression, put the number in place of the letter and work it out.`,
          R`**Like terms** have exactly the same letters and powers. Add their numbers: $5x+2x=7x$. But $5x+2$ can't be joined.`,
          R`**Distributive property:** $a(b+c)=ab+ac$. Multiply **every** term inside: $3(x+4)=3x+12$.`,
        ],
        approach: [
          R`When substituting, put the number in parentheses, especially a negative one.`,
          R`To simplify, first multiply out any parentheses.`,
          R`Then group like terms. Each term keeps the sign in front of it.`,
          R`To turn words into symbols, try it with a number first, then replace the number by a letter.`,
        ],
        ex: [
          { q: R`Simplify $4(2x-3)+5x$.`, s: [R`Multiply out: $8x-12+5x$.`, R`Join the $x$ terms: $8x+5x=13x$.`], a: R`$13x-12$` },
          { q: R`Evaluate $x^2-3y$ when $x=-4$ and $y=2$.`, s: [R`$(-4)^2-3(2)$.`, R`$16-6=10$.`], a: R`$10$` },
        ],
        traps: [
          R`$2(x+5)$ is $2x+10$, not $2x+5$.`,
          R`A minus in front of parentheses changes every sign inside: $-(x-3)=-x+3$.`,
          R`"$5$ less than $x$" is $x-5$, not $5-x$.`,
        ],
        fig: fig.draw(300, 112, [P.rect(50, 28, 120, 56, { c: 1, fill: true }), P.rect(170, 28, 80, 56, { c: 2, fill: true }), P.text(110, 15, "x", {}), P.text(210, 15, "4", {}), P.text(34, 57, "3", {}), P.text(110, 57, "3x", {}), P.text(210, 57, "12", {}), P.text(150, 100, "3(x + 4) = 3x + 12", { size: 13 })], "Area model for 3 times x plus 4"),
        figcap: R`The whole rectangle is $3(x+4)$. The two parts are $3x$ and $12$.`,
      },
      qs: [
        (r) => {
          const a = r.int(2, 9), b = r.nz(-12, 12), x = r.nz(-6, 9);
          return {
            q: R`Find the value of $${a}x${sg(b)}$ when $x=${x}$.`, a: a * x + b, v: MQ.val(`${a}x+(${b})`, { x }), hint: R`$${a}x$ means $${a}$ times $x$.`,
            why: [R`Put $${x}$ in place of $x$: $${a}\times ${par(x)}${sg(b)}$.`, R`Multiply first: $${a * x}${sg(b)}=${a * x + b}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 5), b = r.int(2, 5), x = -r.int(2, 6), y = r.nz(-5, 6);
          return {
            lv: 2, q: R`Find the value of $${a}x^2-${b}y$ when $x=${x}$ and $y=${y}$.`, a: a * x * x - b * y, v: MQ.val(`${a}x^2-${b}y`, { x, y }), hint: R`Square $${x}$ first. The result is positive.`,
            why: [R`Substitute with parentheses: $${a}(${x})^2-${b}(${y})$.`, R`$(${x})^2=${x * x}$, so this is $${a * x * x}-${par(b * y)}$.`, R`The value is $${a * x * x - b * y}$.`],
          };
        },
        (r) => {
          let a, b, c, d, e; do { a = r.int(2, 9); b = r.nz(-9, 9); c = r.nz(-9, 9); d = r.nz(-9, 9); e = r.nz(-9, 9); } while (Math.abs(c) === 1 || Math.abs(b) === 1 || Math.abs(e) < 2 || a + c + e === 0 || Math.abs(a + c + e) === 1 || b + d === 0); const X = a + c + e, K = b + d, A = f.polyA([X, K]), Q = `${a}x${sg(b)}${sg(c)}x${sg(d)}${sg(e)}x`;
          return {
            q: R`Simplify $${Q}$.`, a: A, form: "simple", v: (x) => a * x + b + c * x + d + e * x, hint: R`Join the $x$ terms together, and the plain numbers together.`,
            why: [R`The $x$ terms: $${a}${sg(c)}${sg(e)}=${X}$, giving $${X}x$.`, R`The numbers: $${b}${sg(d)}=${K}$.`, R`Together: $${f.poly([X, K])}$.`],
          };
        },
        (r) => {
          const a = r.nz(-9, 9), k = Math.abs(a) < 2 ? -3 : a, b = r.int(2, 7), c = r.nz(-9, 9);
          return {
            q: R`Multiply out $${k}(${b}x${sg(c)})$.`, a: f.polyA([k * b, k * c]), form: "expanded", v: (x) => k * (b * x + c), hint: R`Multiply $${k}$ by both terms inside.`,
            why: [R`$${k}$ multiplies both terms inside.`, R`$${k}\times ${b}x=${k * b}x$ and $${k}\times ${par(c)}=${k * c}$.`, R`The result is $${f.poly([k * b, k * c])}$.`],
          };
        },
        (r) => {
          let a, b, c, d, e; do { a = r.int(2, 6); b = r.int(2, 5); c = r.nz(-7, 7); d = r.int(2, 6); e = r.int(2, 9); } while (a * b - d === 0 || Math.abs(a * b - d) === 1 || a * c + d * e === 0); const X = a * b - d, K = a * c + d * e;
          return {
            lv: 2, q: R`Simplify $${a}(${b}x${sg(c)})-${d}(x-${e})$.`, a: f.polyA([X, K]), form: "simple", v: (x) => a * (b * x + c) - d * (x - e), hint: R`Multiply out both. Watch the signs in the second one.`,
            why: [R`First part: $${f.poly([a * b, a * c])}$.`, R`Second part: $-${d}\times x=-${d}x$ and $-${d}\times(-${e})=+${d * e}$.`, R`Join like terms: $${a * b}x-${d}x=${X}x$ and $${a * c}+${d * e}=${K}$. The result is $${f.poly([X, K])}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), b = r.int(2, 12); const C = [
            [`${b} less than ${a} times a number $n$`, `${a}n-${b}`, [`${b}-${a}n`, `${a}(n-${b})`, `${a}n+${b}`], `"${a} times a number" is $${a}n$.`, `"${b} less than" that means take ${b} away from it: $${a}n-${b}$.`],
            [`${a} times the sum of a number $n$ and ${b}`, `${a}(n+${b})`, [`${a}n+${b}`, `${a}+n+${b}`, `${a * b}n`], `The sum of $n$ and ${b} is $n+${b}$.`, `All of it is multiplied by ${a}, so it needs parentheses: $${a}(n+${b})$.`],
            [`a number $n$ divided by ${a}, then increased by ${b}`, `\\frac{n}{${a}}+${b}`, [`\\frac{n+${b}}{${a}}`, `\\frac{${a}}{n}+${b}`, `${a}n+${b}`], `"$n$ divided by ${a}" is $\\frac{n}{${a}}$.`, `Increase the result by ${b}: $\\frac{n}{${a}}+${b}$.`],
            [`${b} decreased by the product of ${a} and $n$`, `${b}-${a}n`, [`${a}n-${b}`, `(${b}-${a})n`, `${b}-(${a}+n)`], `The product of ${a} and $n$ is $${a}n$.`, `It is taken away from ${b}: $${b}-${a}n$.`],
          ], c = r.pick(C);
          return { lv: 2, q: `Which expression means "${c[0]}"?`, mc: [c[1], ...c[2]].map((x) => `$${x}$`), hint: R`Try it with a number, such as $n=10$. What would you do first?`, why: [c[3], c[4]] };
        },
        (r) => {
          const a = r.int(2, 6), b = r.int(1, 9), c = r.int(2, 6), d = r.int(1, 9), X = 2 * (a + c), K = 2 * (b + d), sub = r.bool();
          return {
            lv: 2, q: R`Write the perimeter of this rectangle as a simplified expression in $x$.`, a: f.polyA([X, K]), form: "simple", v: (x) => a * x + b + c * x + d + a * x + b + c * x + d, fig: rectFig(`${a}x + ${b}`, `${c}x + ${d}`), hint: R`Add one length and one width, then double.`,
            why: [R`One length and one width: $(${a}x+${b})+(${c}x+${d})=${a + c}x+${b + d}$.`, R`There are two of each, so double it: $2(${a + c}x+${b + d})$.`, R`The perimeter is $${f.poly([X, K])}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 6), b = r.int(2, 7), E = `${a}(x+${b})`, all = [[`${a}x+${a * b}`, true], [`${a * b}+${a}x`, true], [`${a}x+${b}`, false], [`x+${a * b}`, false], [`${a - 1 === 1 ? "" : a - 1}x+${a * b}+x`, true], [`${a}(x+${b - 1})+1`, false]];
          const T = (s) => s.replace(/\(/, "(");
          return {
            lv: 2, q: R`Select every expression that equals $${E}$ for **all** values of $x$.`, multi: all.map(([s, t]) => [`$${T(s)}$`, t]), v: all.every(([s, t]) => MQ.same(s, E) === t), hint: R`Multiply out $${E}$, then tidy up each choice.`,
            why: [R`Multiply out: $${E}=${a}x+${a * b}$.`, R`$${all[1][0]}$ is the same in a different order, and $${all[4][0]}$ has $${a}$ $x$'s in total.`, R`$${all[2][0]}$ forgets to multiply the $${b}$. $${all[3][0]}$ forgets to multiply the $x$. $${all[5][0]}$ comes to $${a}x+${a * (b - 1) + 1}$.`],
          };
        },
        (r) => {
          const p = r.int(6, 18), q = r.int(3, 12), nm = r.pick(NAMES), m = r.int(2, 5), t = r.int(0, 2);
          return [{
            lv: 3, q: R`Tickets cost ${p} dollars each, and there is one booking fee of ${q} dollars for the whole order. Write an expression for the cost of $n$ tickets, in dollars.`, a: `${p}n+${q}`, in: "n", v: (n) => q + p * n, at: [1, 2, 5], hint: R`What would $3$ tickets cost? Which part is paid only once?`,
            why: [R`$n$ tickets at $${p}$ dollars cost $${p}n$.`, R`The fee is added once: $${p}n+${q}$.`],
          }, {
            lv: 3, q: R`${nm} has $n$ coins. Another child has ${m} times as many, less ${q}. Write a simplified expression for the number of coins they have **together**.`, a: `${m + 1}n-${q}`, in: "n", form: "simple", v: (n) => n + (m * n - q), at: [5, 8, 20], hint: R`Write the other child's number first.`,
            why: [R`The other child has $${m}n-${q}$.`, R`Together: $n+${m}n-${q}=${m + 1}n-${q}$.`],
          }, {
            lv: 3, q: R`A ${p * q}-page book is read at $n$ pages a day. Write an expression for the number of pages **left** after ${m} days.`, a: `${p * q}-${m}n`, in: "n", v: (n) => { let t = p * q; for (let i = 0; i < m; i++) t -= n; return t; }, at: [1, 4, 10], hint: R`How many pages are read in ${m} days?`,
            why: [R`In $${m}$ days, $${m}n$ pages are read.`, R`Take them from the whole book: $${p * q}-${m}n$.`],
          }][t];
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    onestep: {
      guide: {
        ideas: [
          R`An **equation** says two things are equal. **Solving** it means finding the number that makes it true.`,
          R`Think of a balance. Whatever you do to one side, do to the other, and it stays level.`,
          R`Use the **opposite** operation to get the letter alone: $+$ and $-$ undo each other, and so do $\times$ and $\div$.`,
          R`To undo multiplying by a fraction, multiply by its reciprocal: if $\frac23x=8$ then $x=8\times\frac32=12$.`,
        ],
        approach: [
          R`Ask: what is being done to the letter?`,
          R`Do the opposite to **both** sides.`,
          R`Simplify. The letter should be alone.`,
          R`Check by putting your answer back into the original equation.`,
        ],
        ex: [
          { q: R`Solve $x-9=-4$.`, s: [R`$9$ is being subtracted, so add $9$ to both sides.`, R`$x=-4+9=5$.`, R`Check: $5-9=-4$.`], a: R`$x=5$` },
          { q: R`Solve $-6x=42$.`, s: [R`$x$ is multiplied by $-6$, so divide both sides by $-6$.`, R`$x=42\div(-6)=-7$.`], a: R`$x=-7$` },
        ],
        traps: [
          R`In $-3x=12$, divide by $-3$. Don't add $3$.`,
          R`In $\frac x5=10$, multiply by $5$ to get $50$. Dividing again gives $2$, which is wrong.`,
          R`Don't change only one side.`,
        ],
        fig: balance("x + 3", "8"),
        figcap: R`$x+3=8$. Take $3$ off both sides and it still balances: $x=5$.`,
      },
      qs: [
        (r) => {
          const x = r.int(2, 30), a = r.int(3, 25), p = r.bool();
          return {
            q: R`Solve $x${p ? "+" : "-"}${a}=${p ? x + a : x - a}$.`, a: x, v: solve((t) => (p ? t + a : t - a) - (p ? x + a : x - a)), hint: R`What is the opposite of ${p ? "adding" : "subtracting"} $${a}$?`, fig: balance(p ? `x + ${a}` : `x − ${a}`, p ? x + a : x - a),
            why: [R`${p ? "Subtract" : "Add"} $${a}$ ${p ? "from" : "to"} both sides.`, R`$x=${p ? x + a : x - a}${p ? "-" : "+"}${a}=${x}$.`],
          };
        },
        (r) => {
          const x = r.int(3, 15), a = r.int(3, 12), m = r.bool();
          return {
            q: m ? R`Solve $${a}x=${a * x}$.` : R`Solve $\dfrac{x}{${a}}=${x}$.`, a: m ? x : a * x, v: solve((t) => (m ? a * t - a * x : t / a - x)), hint: R`What is being done to $x$? Do the opposite.`,
            why: m ? [R`$x$ is multiplied by $${a}$, so divide both sides by $${a}$.`, R`$x=${a * x}\div ${a}=${x}$.`] : [R`$x$ is divided by $${a}$, so multiply both sides by $${a}$.`, R`$x=${x}\times ${a}=${a * x}$.`],
          };
        },
        (r) => {
          const x = r.nz(-12, 12), a = r.int(2, 12), k = r.int(0, 2), b = r.int(5, 20);
          if (k === 0) return { q: R`Solve $-${a}x=${-a * x}$.`, a: x, v: solve((t) => -a * t + a * x), hint: R`Divide both sides by $-${a}$, sign included.`, why: [R`$x$ is multiplied by $-${a}$, so divide both sides by $-${a}$.`, R`$x=${-a * x}\div(-${a})=${x}$.`] };
          if (k === 1) { const y = -r.int(2, 15); return { q: R`Solve $x+${b}=${y + b}$.`, a: y, v: solve((t) => t + b - (y + b)), hint: R`Subtract $${b}$ from both sides.`, why: [R`Subtract $${b}$ from both sides.`, R`$x=${y + b}-${b}=${y}$.`] }; }
          return { q: R`Solve $\dfrac{x}{-${a}}=${x}$.`, a: -a * x, v: solve((t) => t / -a - x), hint: R`Multiply both sides by $-${a}$.`, why: [R`$x$ is divided by $-${a}$, so multiply both sides by $-${a}$.`, R`$x=${par(x)}\times(-${a})=${-a * x}$.`] };
        },
        (r) => {
          let p, q; do { p = r.int(2, 7); q = r.int(3, 9); } while (gcd(p, q) > 1); const k = r.nz(-6, 8), s = r.bool(0.3) ? -1 : 1, b = s * p * k, x = q * k;
          return {
            lv: 2, q: R`Solve $${s < 0 ? "-" : ""}${F(p, q)}x=${b}$.`, a: x, v: solve((t) => (s * p * t) / q - b), hint: R`Multiply both sides by the flipped fraction.`,
            why: [R`Multiply both sides by the reciprocal, $${s < 0 ? "-" : ""}${F(q, p)}$.`, R`$x=${b}\times${s < 0 ? R`\left(-${F(q, p)}\right)` : F(q, p)}$.`, R`$x=${x}$. Check: $${s < 0 ? "-" : ""}${F(p, q)}\times ${par(x)}=${b}$.`],
          };
        },
        (r) => {
          const a = r.int(12, 95), x = r.int(11, 88), m = r.bool(), c = r.pick([2, 4, 5, 25]), X = r.int(3, 30);
          return m ? {
            lv: 2, q: R`Solve $${f.num(c / 10)}x=${f.num((c * X) / 10)}$.`, a: X, v: solve((t) => (c * t) / 10 - (c * X) / 10), hint: R`Divide both sides by $${f.num(c / 10)}$. Multiplying top and bottom by $10$ clears the decimal.`,
            why: [R`Divide both sides by $${f.num(c / 10)}$.`, R`$x=${f.num((c * X) / 10)}\div ${f.num(c / 10)}=${c * X}\div ${c}=${X}$.`],
          } : {
            lv: 2, q: R`Solve $x-${f.num(a / 10)}=${f.num(x / 10)}$.`, a: f.num((a + x) / 10), v: solve((t) => t - a - x) / 10, hint: R`Add $${f.num(a / 10)}$ to both sides.`,
            why: [R`$${f.num(a / 10)}$ is subtracted from $x$, so add it to both sides.`, R`$x=${f.num(x / 10)}+${f.num(a / 10)}=${f.num((a + x) / 10)}$.`],
          };
        },
        (r) => {
          const a = r.int(3, 20), x = r.nz(-9, 16);
          return {
            lv: 2, q: R`Solve $${a}-x=${a - x}$.`, a: x, v: solve((t) => a - t - (a - x)), hint: R`Add $x$ to both sides first.`,
            why: [R`Here $x$ is being taken away. Add $x$ to both sides: $${a}=${a - x}+x$.`, R`Subtract $${par(a - x)}$ from both sides: $x=${a}-${par(a - x)}=${x}$.`, R`Check: $${a}-${par(x)}=${a - x}$.`],
          };
        },
        (r) => {
          const t = r.bool(), w = r.int(4, 14), l = r.int(5, 18), ang = r.int(28, 150);
          return t ? {
            lv: 2, q: R`The rectangle has area $${w * l}\text{ cm}^2$. Find $x$.`, a: w, v: solve((x) => l * x - w * l), fig: rectFig(l + " cm", "x cm"), hint: R`Length times width equals the area. Write that as an equation.`,
            why: [R`Length times width is the area: $${l}x=${w * l}$.`, R`Divide both sides by $${l}$: $x=${w * l}\div ${l}=${w}$.`],
          } : {
            lv: 2, q: R`The bottom line is straight. Write an equation and find $x$, in degrees.`, a: 180 - ang, v: solve((x) => x + ang - 180), fig: fig.draw(280, 120, [P.line(30, 100, 250, 100, { c: 1 }), P.line(140, 100, 140 + 92 * Math.cos((ang * Math.PI) / 180), 100 - 92 * Math.sin((ang * Math.PI) / 180), { c: 1 }), P.arc(140, 100, 24, 0, ang, { c: 0 }), P.arc(140, 100, 31, ang, 180, { c: 2 }), P.text(140 + 54 * Math.cos((ang * Math.PI) / 360), 100 - 46 * Math.sin((ang * Math.PI) / 360), ang + "°", {}), P.text(140 + 54 * Math.cos(((ang + 180) * Math.PI) / 360), 100 - 46 * Math.sin(((ang + 180) * Math.PI) / 360), "x°", { c: 2 })], "Two angles on a straight line"), hint: R`Angles on a straight line add to $180°$.`,
            why: [R`The two angles make a straight line: $x+${ang}=180$.`, R`Subtract $${ang}$ from both sides: $x=180-${ang}=${180 - ang}$.`],
          };
        },
        (r) => {
          const n = r.int(3, 9), x = r.int(6, 28), b = r.int(8, 40), nm = r.pick(NAMES), C = [
            [`${nm} shares ${n * x} cards equally among ${n} friends. Each gets $x$ cards.`, `${n}x=${n * x}`, [`x+${n}=${n * x}`, `\\frac{x}{${n}}=${n * x}`, `x-${n}=${n * x}`], `$${n}$ friends with $x$ cards each have $${n}x$ cards, and that is all ${n * x}.`],
            [`${nm} spends ${b} dollars and has ${x} dollars left. ${nm} had $x$ dollars at the start.`, `x-${b}=${x}`, [`x+${b}=${x}`, `${b}x=${x}`, `${b}-x=${x}`], `Start with $x$, take away ${b}, and ${x} is left.`],
            [`A rope is cut into ${n} equal pieces, each ${x} cm long. The rope was $x$ cm long.`, `\\frac{x}{${n}}=${x}`, [`${n}x=${x}`, `x-${n}=${x}`, `x+${n}=${x}`], `Cutting $x$ into ${n} equal pieces gives $\\frac{x}{${n}}$ for each one, and that is ${x}.`],
          ], c = r.pick(C);
          return { lv: 2, q: `${c[0]} Which equation fits the story?`, mc: [c[1], ...c[2]].map((e) => `$${e}$`), hint: R`Say the story in order, using $x$ for the unknown.`, why: [c[3], `So the equation is $${c[1]}$.`] };
        },
        (r) => {
          const [p, q] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 8], [5, 8]]), k = r.int(5, 24), c = r.pick([["of a tank holds", "liters", "How many liters does the full tank hold"], ["of a class is", "students", "How many students are in the class"], ["of a trip is", "miles", "How many miles is the whole trip"]]);
          return {
            lv: 3, q: R`$${F(p, q)}$ ${c[0]} $${p * k}$ ${c[1]}. ${c[2]}? (Write an equation first.)`, a: q * k, v: solve((t) => (p * t) / q - p * k), hint: R`Call the whole amount $x$. What is $${F(p, q)}$ of it?`,
            why: [R`Let $x$ be the whole amount: $${F(p, q)}x=${p * k}$.`, R`Multiply both sides by $${F(q, p)}$: $x=${p * k}\times ${F(q, p)}$.`, R`$x=${q * k}$.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    twostep: {
      guide: {
        ideas: [
          R`In $3x+5=20$, two things happen to $x$: first times $3$, then plus $5$.`,
          R`Undo them in **reverse order**, like taking off shoes before socks: first subtract $5$, then divide by $3$.`,
          R`$a(x+b)=c$ can be solved by dividing by $a$ first, or by multiplying out first.`,
          R`Many stories fit "a fixed amount plus so much for each one", which is $ax+b=c$.`,
        ],
        approach: [
          R`If there are like terms on one side, join them.`,
          R`Undo the $+$ or $-$ first, doing the same to both sides.`,
          R`Then undo the $\times$ or $\div$.`,
          R`Check by substituting. In a word problem, check that the answer fits the story.`,
        ],
        ex: [
          { q: R`Solve $3x+5=20$.`, s: [R`Subtract $5$: $3x=15$.`, R`Divide by $3$: $x=5$.`, R`Check: $3\times5+5=20$.`], a: R`$x=5$` },
          { q: R`Solve $7-2x=13$.`, s: [R`Subtract $7$: $-2x=6$.`, R`Divide by $-2$: $x=-3$.`], a: R`$x=-3$` },
        ],
        traps: [
          R`If you divide first, divide **every** term. $3x+5=20$ becomes $x+\frac53=\frac{20}3$.`,
          R`In $7-2x$, the minus sign belongs to the $2x$.`,
          R`Don't forget the sign when you divide by a negative.`,
        ],
        fig: fig.draw(330, 96, [P.text(30, 26, "x", {}), P.arrow(44, 26, 112, 26, { c: 1, label: "× 3", off: 12 }), P.text(136, 26, "3x", {}), P.arrow(158, 26, 226, 26, { c: 1, label: "+ 5", off: 12 }), P.text(262, 26, "3x + 5", {}), P.text(30, 72, "5", {}), P.arrow(112, 72, 44, 72, { c: 2, label: "÷ 3", off: 12 }), P.text(136, 72, "15", {}), P.arrow(226, 72, 158, 72, { c: 2, label: "− 5", off: 12 }), P.text(262, 72, "20", {})], "Doing and undoing 3x + 5"),
        figcap: R`Top: how $3x+5$ is built. Bottom: undo it from right to left.`,
      },
      qs: [
        (r) => {
          const a = r.int(2, 9), x = r.nz(-6, 12), b = r.nz(-15, 15), c = a * x + b;
          return {
            q: R`Solve $${a}x${sg(b)}=${c}$.`, a: x, v: solve((t) => a * t + b - c), hint: R`Deal with the $${b > 0 ? "+" : ""}${b}$ first.`,
            why: [R`${b > 0 ? "Subtract" : "Add"} $${Math.abs(b)}$ ${b > 0 ? "from" : "to"} both sides: $${a}x=${c - b}$.`, R`Divide both sides by $${a}$: $x=${x}$.`, R`Check: $${a}\times ${par(x)}${sg(b)}=${c}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 8), q = r.nz(-6, 9), b = r.nz(-12, 12), c = q + b;
          return {
            q: R`Solve $\dfrac{x}{${a}}${sg(b)}=${c}$.`, a: a * q, v: solve((t) => t / a + b - c), hint: R`Undo the ${b > 0 ? "adding" : "subtracting"} first, then the dividing.`,
            why: [R`${b > 0 ? "Subtract" : "Add"} $${Math.abs(b)}$ ${b > 0 ? "from" : "to"} both sides: $\frac{x}{${a}}=${q}$.`, R`Multiply both sides by $${a}$: $x=${a * q}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), x = r.nz(-8, 9), b = r.int(2, 20), c = b - a * x;
          return {
            lv: 2, q: R`Solve $${b}-${a}x=${c}$.`, a: x, v: solve((t) => b - a * t - c), hint: R`Subtract $${b}$ from both sides. Keep the minus on the $${a}x$.`,
            why: [R`Subtract $${b}$ from both sides: $-${a}x=${c - b}$.`, R`Divide both sides by $-${a}$: $x=${x}$.`, R`Check: $${b}-${a}\times ${par(x)}=${c}$.`],
          };
        },
        (r) => {
          const a = r.nz(-6, 8), k = Math.abs(a) < 2 ? 4 : a, x = r.nz(-9, 10); let b; do { b = r.nz(-9, 9); } while (x + b === 0); const c = k * (x + b);
          return {
            lv: 2, q: R`Solve $${k}(x${sg(b)})=${c}$.`, a: x, v: solve((t) => k * (t + b) - c), hint: R`Divide both sides by $${k}$ first.`,
            why: [R`Divide both sides by $${k}$: $x${sg(b)}=${x + b}$.`, R`${b > 0 ? "Subtract" : "Add"} $${Math.abs(b)}$: $x=${x}$.`, R`Multiplying out first works too: $${f.poly([k, k * b])}=${c}$.`],
          };
        },
        (r) => {
          let a, b, c, x; do { a = r.int(2, 9); c = r.nz(-6, 9); b = r.nz(-12, 12); x = r.nz(-6, 9); } while (Math.abs(a + c) < 2 || Math.abs(c) < 2); const d = (a + c) * x + b;
          return {
            lv: 2, q: R`Solve $${a}x${sg(b)}${sg(c)}x=${d}$.`, a: x, v: solve((t) => a * t + b + c * t - d), hint: R`Join the two $x$ terms first.`,
            why: [R`Join the $x$ terms: $${a}x${sg(c)}x=${a + c}x$. The equation is $${a + c}x${sg(b)}=${d}$.`, R`${b > 0 ? "Subtract" : "Add"} $${Math.abs(b)}$: $${a + c}x=${d - b}$.`, R`Divide by $${a + c}$: $x=${x}$.`],
          };
        },
        (r) => {
          let a, n, b; do { a = r.int(2, 9); n = r.nz(-15, 15); b = r.nz(-9, 9); } while (n % a === 0);
          return {
            lv: 2, q: R`Solve $${a}x${sg(b)}=${n + b}$. Give a fraction in simplest form.`, a: f.fr(n, a), v: (() => { for (let d = 1; d < 10; d++) for (let t = -60; t <= 60; t++) if (a * t + b * d === (n + b) * d) return t / d; })(), hint: R`Solve it as usual. The last division won't be exact.`,
            why: [R`${b > 0 ? "Subtract" : "Add"} $${Math.abs(b)}$: $${a}x=${n}$.`, R`Divide by $${a}$: $x=${n < 0 ? "-" : ""}${F(Math.abs(n), a)}$.` + (gcd(n, a) > 1 ? R` Simplify: $${f.frac(n, a)}$.` : "")],
          };
        },
        (r) => {
          const a = r.int(2, 6), x = r.int(3, 9), b = r.int(2, 15), c = a * x + b, k = r.int(0, 2);
          const L = [[`$${a}x+${b}=${c}$`, `$${a}x=${k === 0 ? c + b : c - b}$`], null, null], A = k === 0 ? c + b : c - b, B = k === 1 ? A - a : A / a;
          const ok = k !== 2, steps = [R`Line 1: $${a}x=${A}$`, R`Line 2: $x=${Number.isInteger(B) ? B : f.frac(A, a)}$`, R`Neither line: the solution is right`];
          return {
            lv: 2, q: R`Someone solves $${a}x+${b}=${c}$ like this. Line 1: $${a}x=${A}$. Line 2: $x=${Number.isInteger(B) ? B : f.frac(A, a)}$. Where is the first mistake?`, mc: steps, keep: true, ans: k, v: (A === c - b) === (k !== 0) && (Math.abs(B * a - A) < 1e-9) === (k !== 1), hint: R`Solve it yourself and compare each line.`,
            why: [R`Subtracting $${b}$ from both sides should give $${a}x=${c}-${b}=${c - b}$.`, k === 0 ? R`Line 1 has $${c + b}$, because $${b}$ was **added** on the right. That is the mistake.` : R`So line 1 is right. Next, $${a}x=${A}$ should be **divided** by $${a}$: $x=${x}$.`, k === 0 ? R`The correct solution is $x=${x}$.` : k === 1 ? R`Line 2 subtracted $${a}$ instead, so that is the mistake.` : R`Line 2 agrees, so there is no mistake.`],
          };
        },
        (r) => {
          const x = r.int(8, 30), t = r.bool(), a = r.int(2, 4), b = r.int(2, 12), l = r.int(2, 4), w = r.int(3, 15), X = r.int(4, 14);
          const ang = a * x + b > 160 || a * x + b < 20 ? null : a * x + b;
          if (t && ang) return {
            lv: 3, q: R`The bottom line is straight. Find $x$.`, a: x, v: solve((y) => a * y + b + (180 - ang) - 180), fig: fig.draw(300, 122, [P.line(40, 102, 260, 102, { c: 1 }), P.line(150, 102, 150 + 94 * Math.cos((ang * Math.PI) / 180), 102 - 94 * Math.sin((ang * Math.PI) / 180), { c: 1 }), P.arc(150, 102, 22, 0, ang, { c: 2 }), P.arc(150, 102, 29, ang, 180, { c: 0 }), P.text(150 + 72 * Math.cos((ang * Math.PI) / 360), 102 - 48 * Math.sin((ang * Math.PI) / 360), `(${a}x + ${b})°`, { size: 13 }), P.text(150 + 60 * Math.cos(((ang + 180) * Math.PI) / 360), 102 - 46 * Math.sin(((ang + 180) * Math.PI) / 360), 180 - ang + "°", { size: 13 })], "Two angles on a straight line"), hint: R`The two angles add to $180$. Write that as an equation.`,
            why: [R`A straight line is $180°$: $${a}x+${b}+${180 - ang}=180$, so $${a}x+${b + 180 - ang}=180$.`, R`Subtract $${b + 180 - ang}$: $${a}x=${a * x}$.`, R`Divide by $${a}$: $x=${x}$.`],
          };
          const Pm = 2 * (l * X + w);
          return {
            lv: 3, q: R`The perimeter of this rectangle is $${Pm}$ cm. Find $x$.`, a: X, v: solve((y) => 2 * (l * y) + 2 * w - Pm), fig: rectFig(`${l}x`, `${w}`), hint: R`Go around all four sides and write an equation.`,
            why: [R`Two lengths and two widths: $2(${l}x)+2(${w})=${Pm}$, so $${2 * l}x+${2 * w}=${Pm}$.`, R`Subtract $${2 * w}$: $${2 * l}x=${2 * l * X}$.`, R`Divide by $${2 * l}$: $x=${X}$.`],
          };
        },
        (r) => {
          const a = r.int(3, 15), b = r.int(12, 60), x = r.int(4, 16), T = a * x + b, t = r.int(0, 2), nm = r.pick(NAMES), y = r.int(6, 20), k = r.int(2, 5);
          return [{
            lv: 3, q: R`A plumber charges ${b} dollars to visit, plus ${a * 5} dollars an hour. The bill is ${a * 5 * x + b} dollars. How many hours did the plumber work?`, a: x, v: solve((h) => b + a * 5 * h - (a * 5 * x + b)), hint: R`Let $h$ be the hours. What is the bill in terms of $h$?`,
            why: [R`With $h$ hours, $${a * 5}h+${b}=${a * 5 * x + b}$.`, R`Subtract the visit charge: $${a * 5}h=${a * 5 * x}$.`, R`Divide by $${a * 5}$: $h=${x}$.`],
          }, {
            lv: 3, q: R`${nm} thinks of a number, multiplies it by ${a}, then takes away ${b}. The answer is ${a * x - b}. What was the number?`, a: x, v: solve((n) => a * n - b - (a * x - b)), hint: R`Work backwards from the answer.`,
            why: [R`Call the number $n$: $${a}n-${b}=${a * x - b}$.`, R`Add $${b}$: $${a}n=${a * x}$.`, R`Divide by $${a}$: $n=${x}$.`],
          }, {
            lv: 3, q: R`${nm} has ${(k + 1) * y + b} dollars in two jars. The big jar holds ${b} dollars more than ${k} times what the small jar holds. How many dollars are in the small jar?`, a: y, v: solve((s) => s + k * s + b - ((k + 1) * y + b)), hint: R`Let the small jar hold $s$. Write the big jar using $s$, then add them.`,
            why: [R`Small jar: $s$. Big jar: $${k}s+${b}$. Together: $${k + 1}s+${b}=${(k + 1) * y + b}$.`, R`Subtract $${b}$: $${k + 1}s=${(k + 1) * y}$.`, R`Divide by $${k + 1}$: $s=${y}$.`],
          }][t];
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    coordplane: {
      guide: {
        ideas: [
          R`A point is named by two numbers $(x,y)$. $x$ says how far **right** (or left if negative) from the center. $y$ says how far **up** (or down).`,
          R`The center $(0,0)$ is the **origin**. The across line is the $x$-axis and the upright line is the $y$-axis.`,
          R`The axes make four **quadrants**, numbered counterclockwise. I: $(+,+)$, II: $(-,+)$, III: $(-,-)$, IV: $(+,-)$.`,
          R`Reflecting over the $x$-axis changes the sign of $y$. Reflecting over the $y$-axis changes the sign of $x$.`,
          R`A rule such as $y=2x+1$ gives a $y$ for each $x$. Its points make a picture, here a straight line.`,
        ],
        approach: [
          R`To read a point, start at the origin. Go across to get $x$, then up or down to get $y$.`,
          R`The distance between points level with each other is the difference of the $x$'s. For points one above the other, use the $y$'s.`,
          R`To check whether a point fits a rule, put its $x$ in and see if you get its $y$.`,
          R`For a missing corner of a rectangle, use the $x$ of one neighbor and the $y$ of the other.`,
        ],
        ex: [
          { q: R`How far apart are $(-3,4)$ and $(5,4)$?`, s: [R`Both have $y=4$, so they are level.`, R`Distance $=5-(-3)=8$.`], a: R`$8$` },
          { q: R`Is $(3,7)$ on $y=2x+1$?`, s: [R`Put $x=3$ in: $2\times3+1=7$.`, R`That matches the $y$ of the point.`], a: R`Yes` },
        ],
        traps: [
          R`Across comes first: $(2,5)$ and $(5,2)$ are different points.`,
          R`Points on an axis are in no quadrant.`,
          R`Reflecting over the $x$-axis changes $y$, not $x$.`,
        ],
        fig: plane({ pts: [[3, 4, "(3, 4)"], [-4, 2, "(−4, 2)"], [-2, -3, "(−2, −3)", { dy: 13 }], [4, -2, "(4, −2)", { dy: 13 }]], labels: [[5.2, 5.4, "I", { c: 1 }], [-5.4, 5.4, "II", { c: 1 }], [-5.4, -5.3, "III", { c: 1 }], [5.2, -5.3, "IV", { c: 1 }]] }),
        figcap: R`One point in each quadrant.`,
      },
      qs: [
        (r) => {
          const x = r.int(-5, 5); let y; do { y = r.int(-5, 5); } while (Math.abs(x) === Math.abs(y));
          return {
            q: R`What are the coordinates of point A?`, a: [x, y], labels: ["x", "y"], fig: plane({ pts: [[x, y, "A"]] }), v: [x, y], hint: R`Start at the center. Count across first, then up or down.`,
            why: [x === 0 ? R`It is straight above or below the origin, so $x=0$.` : R`From the origin go $${Math.abs(x)}$ to the ${x < 0 ? "left" : "right"}, so $x=${x}$.`, y === 0 ? R`It is level with the origin, so $y=0$.` : R`Then go $${Math.abs(y)}$ ${y < 0 ? "down" : "up"}, so $y=${y}$.`, R`A is $(${x},${y})$.`],
          };
        },
        (r) => {
          const t = r.bool(0.2), x = t ? 0 : r.nz(-12, 12), y = r.nz(-12, 12), k = t ? 4 : x > 0 ? (y > 0 ? 0 : 3) : y > 0 ? 1 : 2, D = ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV", "On an axis, so in no quadrant"];
          return {
            q: R`Where is the point $(${x},${y})$?`, mc: D, keep: true, ans: k, v: k === 4 ? x * y === 0 : Math.floor((((Math.atan2(y, x) * 180) / Math.PI + 360) % 360) / 90) === k, hint: R`Is it left or right of the center? Above or below?`,
            why: t ? [R`$x=0$, so there is no movement left or right.`, R`The point is on the $y$-axis, which is not in any quadrant.`] : [R`$x=${x}$ is ${x > 0 ? "positive (right)" : "negative (left)"} and $y=${y}$ is ${y > 0 ? "positive (up)" : "negative (down)"}.`, R`${["Upper right", "Upper left", "Lower left", "Lower right"][k]} is ${D[k]}.`],
          };
        },
        (r) => {
          const x = r.nz(-9, 9), y = r.nz(-9, 9), k = r.int(0, 2), n = ["the $x$-axis", "the $y$-axis", "the $x$-axis and then the $y$-axis"][k], X = k === 0 ? x : -x, Y = k === 1 ? y : -y;
          return {
            q: R`Reflect $(${x},${y})$ over ${n}. Where does it land?`, a: [X, Y], labels: ["x", "y"], v: [k === 0 ? x : 0 - x, k === 1 ? y : 0 - y], hint: R`An axis works like a mirror. Which direction gets flipped?`,
            why: [k === 1 ? R`The $y$-axis is an upright mirror, so left and right swap. Only $x$ changes sign.` : R`The $x$-axis is a level mirror, so up and down swap. Only $y$ changes sign${k === 2 ? R`: $(${x},${-y})$` : ""}.`, ...(k === 2 ? [R`Then the $y$-axis flips left and right, changing the sign of $x$.`] : []), R`The point lands at $(${X},${Y})$.`],
            whyfig: Math.max(Math.abs(x), Math.abs(y)) <= 5 ? plane({ pts: [[x, y, "start", { c: 1 }], [X, Y, "end"]] }) : undefined,
          };
        },
        (r) => {
          const x = r.nz(-7, 7), y = r.nz(-7, 7), a = r.nz(-8, 8), b = r.nz(-8, 8), back = r.bool(0.4), X = x + a, Y = y + b, mv = `${Math.abs(a)} ${a > 0 ? "right" : "left"} and ${Math.abs(b)} ${b > 0 ? "up" : "down"}`;
          return {
            lv: 2, q: back ? R`A point moves ${mv}, and lands on $(${X},${Y})$. Where did it start?` : R`The point $(${x},${y})$ moves ${mv}. Where does it land?`, a: back ? [x, y] : [X, Y], labels: ["x", "y"], v: back ? [X - a, Y - b] : [solve((t) => t - a - x), solve((t) => t - b - y)], hint: back ? R`Make the opposite moves from $(${X},${Y})$.` : R`Right and left change $x$. Up and down change $y$.`,
            why: back ? [R`Undo the moves: go ${Math.abs(a)} ${a > 0 ? "left" : "right"} and ${Math.abs(b)} ${b > 0 ? "down" : "up"}.`, R`$x=${X}${sg(-a)}=${x}$ and $y=${Y}${sg(-b)}=${y}$.`] : [R`Moving ${a > 0 ? "right adds to" : "left takes away from"} $x$: $${x}${sg(a)}=${X}$.`, R`Moving ${b > 0 ? "up adds to" : "down takes away from"} $y$: $${y}${sg(b)}=${Y}$.`, R`It lands on $(${X},${Y})$.`],
          };
        },
        (r) => {
          const h = r.bool(), c = r.nz(-9, 9), a = -r.int(1, 12), b = r.int(1, 12), neg = r.bool(0.4), A = neg ? a - b : a, B = neg ? a : b, p = h ? `(${A},${c})` : `(${c},${A})`, q = h ? `(${B},${c})` : `(${c},${B})`;
          return {
            lv: 2, q: R`How far apart are $${p}$ and $${q}$?`, a: B - A, v: Math.hypot(B - A, 0), hint: R`One coordinate is the same in both points. Compare the other.`,
            why: [R`Both have $${h ? "y" : "x"}=${c}$, so they are ${h ? "level with each other" : "one above the other"}.`, R`The distance is the difference of the ${h ? "$x$" : "$y$"} values: $${B}-(${A})=${B - A}$.`],
          };
        },
        (r) => {
          const x1 = -r.int(1, 5), x2 = r.int(1, 5), y1 = -r.int(1, 5), y2 = r.int(1, 5), C = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], k = r.int(0, 3), S = C.filter((_, i) => i !== k), M = C[k];
          return {
            lv: 2, q: R`A, B and C are three corners of a rectangle. Find the fourth corner.`, a: M, labels: ["x", "y"], v: [C[(k + 1) % 4][0] + C[(k + 3) % 4][0] - C[(k + 2) % 4][0], C[(k + 1) % 4][1] + C[(k + 3) % 4][1] - C[(k + 2) % 4][1]], fig: plane({ pts: S.map(([x, y], i) => [x, y, "ABC"[i], { dy: y < 0 ? 12 : -11 }]) }), hint: R`The sides go straight across and straight up and down.`,
            why: [R`The corners are ${S.map(([x, y], i) => R`$${"ABC"[i]}(${x},${y})$`).join(", ")}.`, R`The rectangle uses only two $x$ values, $${x1}$ and $${x2}$, and two $y$ values, $${y1}$ and $${y2}$. Each is used twice.`, R`The pair not used yet is $(${M[0]},${M[1]})$.`],
          };
        },
        (r) => {
          const x1 = -r.int(1, 5), x2 = r.int(1, 5), y1 = -r.int(1, 5), y2 = r.int(1, 5), w = x2 - x1, h = y2 - y1, t = r.int(0, 2), xs = r.int(x1, x2), P3 = t === 2 ? [[x1, y1], [x2, y1], [xs, y2]] : [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], A = t === 0 ? w * h : t === 1 ? 2 * (w + h) : (w * h) / 2;
          const sh = Math.abs(P3.reduce((s, a, i) => { const b = P3[(i + 1) % P3.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2, pr = P3.reduce((s, a, i) => { const b = P3[(i + 1) % P3.length]; return s + Math.hypot(a[0] - b[0], a[1] - b[1]); }, 0);
          return {
            lv: 3, q: R`Find the ${["area", "perimeter", "area"][t]} of the shape with corners $${P3.map((p) => `(${p[0]},${p[1]})`).join(",\\ ")}$.`, a: f.num(A, 1), v: t === 1 ? pr : sh, fig: plane({ polys: [{ pts: P3 }] }), hint: R`Use the coordinates to find the lengths of the level and upright sides.`,
            why: [R`The bottom side runs from $x=${x1}$ to $x=${x2}$: length $${x2}-(${x1})=${w}$.`, R`The height runs from $y=${y1}$ to $y=${y2}$: $${y2}-(${y1})=${h}$.`, t === 0 ? R`Area: $${w}\times ${h}=${A}$.` : t === 1 ? R`Perimeter: $2\times(${w}+${h})=${A}$.` : R`It is a triangle: $\frac12\times ${w}\times ${h}=${f.num(A, 1)}$.`],
          };
        },
        (r) => {
          const m = r.nz(-3, 4), k = Math.abs(m) === 1 ? 2 : m, b = r.nz(-5, 5), xs = r.sample([-3, -2, -1, 1, 2, 3, 4], 4), g = (x) => k * x + b, x0 = xs[0];
          const bad = [[xs[1], g(xs[1]) + r.pick([1, 2, -1])], [xs[2], k * xs[2] - b], [xs[3], g(xs[3]) + k]], bb = bad.filter(([x, y]) => y !== g(x));
          const sw = [g(x0), x0]; if (sw[1] !== g(sw[0])) bb.push(sw);
          return {
            lv: 2, q: R`Which point is on the line $y=${f.poly([k, b])}$?`, mc: [R`$(${x0},${g(x0)})$`, ...bb.slice(0, 3).map((p) => R`$(${p[0]},${p[1]})$`)], v: bb.every(([x, y]) => Math.abs(y - b - k * x) > 1e-9), hint: R`Put each $x$ into the rule. Do you get the matching $y$?`,
            why: [R`A point is on the line if its $x$ gives its $y$.`, R`For $x=${x0}$: $${k}\times ${par(x0)}${sg(b)}=${g(x0)}$, which matches $(${x0},${g(x0)})$.`, R`The others don't match. For example, $x=${bb[0][0]}$ gives $${g(bb[0][0])}$, not $${bb[0][1]}$.`],
            whyfig: Math.abs(g(x0)) <= 8 ? fig.plot({ x: [-8, 8], y: [-8, 8], w: 270, h: 250, step: [2, 2], fns: [{ f: g }], pts: [[x0, g(x0), ""]] }) : undefined,
          };
        },
        (r) => {
          const m = r.int(2, 4), b = r.nz(-4, 5), xs = [-2, 0, 3], g = (x) => m * x + b, X = r.int(5, 9);
          return {
            lv: 3, q: R`A line goes through the points in this table. Find the missing $y$. ${f.table(["x", ...xs, X], [["y", ...xs.map(g), "?"]])}`, a: g(X), v: g(0) + ((g(3) - g(0)) / 3) * X, hint: R`How much does $y$ change each time $x$ goes up by $1$?`,
            why: [R`From $x=0$ to $x=3$, $y$ goes from $${b}$ to $${g(3)}$. That is $${3 * m}$ in $3$ steps, or $${m}$ for each step.`, R`At $x=0$, $y=${b}$, so the rule is $y=${m}x${sg(b)}$.`, R`At $x=${X}$: $${m}\times ${X}${sg(b)}=${g(X)}$.`],
          };
        },
      ],
    },
  });
})();
