/* Intro Statistics */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P, inf = Infinity;
  /* rounded decimal answers to d places, checked against independently computed values */
  const near = (x, w) => Math.abs(w - x) <= 1e-6 * Math.max(1, Math.abs(x));
  const ap = (x, d, w) => ({ a: x.toFixed(d), tol: 1.01 * 10 ** -d, ...(w === undefined ? {} : { v: near(x, w) }) });
  const apm = (xs, d, ws) => ({ a: xs.map((x) => x.toFixed(d)), tol: 1.01 * 10 ** -d, v: xs.every((x, i) => near(x, ws[i])) });
  const n3 = (x, d = 3) => f.num(+x.toFixed(d), d), sum = (a) => a.reduce((s, x) => s + x, 0), mean = (a) => sum(a) / a.length, up = (a) => [...a].sort((x, y) => x - y);
  const med = (a) => { const s = up(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  const ss = (a) => { const m = mean(a); return sum(a.map((x) => (x - m) ** 2)); };
  const L = (a) => a.join(R`,\ `), tx = (s) => R`\text{${s}}`;
  /* standard normal: integral, series, inverse */
  const pdf = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI), Phi = (z) => 0.5 + (z < 0 ? -1 : 1) * num.int(pdf, 0, Math.abs(z), 400);
  const Phi2 = (z) => { let t = z, s = z; for (let k = 1; k < 120; k++) { t *= (z * z) / (2 * k + 1); s += t; } return 0.5 + pdf(z) * s; };
  const inv = (p, F = Phi2) => { let a = -5, b = 5; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (F(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const bpdf = (n, p, k) => f.binom(n, k) * p ** k * (1 - p) ** (n - k);
  const ZS = [["90", 1.645], ["95", 1.96], ["99", 2.576]];
  /* box plots: rows of [label, [min, Q1, med, Q3, max]] on a common axis */
  const box = (rows, lo, hi, st) => {
    const W = 330, H = 34 + rows.length * 46, l = rows[0][0] ? 40 : 16, X = (x) => l + ((x - lo) / (hi - lo)) * (W - l - 16), s = [P.line(l - 6, H - 26, W - 8, H - 26)];
    for (let x = lo; x <= hi + 1e-9; x += st) s.push(P.line(X(x), H - 30, X(x), H - 22), P.text(X(x), H - 11, x, { size: 11.5 }));
    rows.forEach(([n, q], i) => { const y = 24 + i * 46, c = { c: 1 + i }; s.push(P.line(X(q[0]), y, X(q[1]), y, c), P.line(X(q[3]), y, X(q[4]), y, c), P.line(X(q[0]), y - 7, X(q[0]), y + 7, c), P.line(X(q[4]), y - 7, X(q[4]), y + 7, c), P.rect(X(q[1]), y - 14, X(q[3]) - X(q[1]), 28, { ...c, fill: true }), P.line(X(q[2]), y - 14, X(q[2]), y + 14, { ...c, w: 3 })); if (n) s.push(P.text(16, y, n, { c: 1 + i })); });
    return fig.draw(W, H, s, "Box plot: " + rows.map(([n, q]) => n + " " + q.join(", ")).join("; "));
  };
  const dots = (vals, cnt) => { const W = 320, M = Math.max(...cnt), H = M * 14 + 44, dx = (W - 40) / (vals.length - 1), s = [P.line(8, H - 28, W - 8, H - 28)]; vals.forEach((v, i) => { s.push(P.text(20 + i * dx, H - 13, v, { size: 12 })); for (let k = 0; k < cnt[i]; k++) s.push(P.dot(20 + i * dx, H - 38 - k * 14, "", { c: 1 })); }); return fig.draw(W, H, s, "Dot plot: " + vals.map((v, i) => `${v} appears ${cnt[i]} times`).join(", ")); };
  const way = (c, rows) => f.table(["", ...c.map(tx), tx("Total")], [...rows.map(([n, ...v]) => [tx(n), ...v, sum(v)]), [tx("Total"), ...c.map((_, j) => sum(rows.map((q) => q[j + 1]))), sum(rows.flatMap((q) => q.slice(1)))]]);
  const corr = (x, y) => { const a = mean(x), b = mean(y); return sum(x.map((u, i) => (u - a) * (y[i] - b))) / Math.sqrt(ss(x) * ss(y)); };
  const PCT = (p) => n3(100 * p, 2) + R`\%`;

  MQ.add("stats", {
    center: {
      guide: {
        ideas: [
          R`**Mean** $\bar x=\frac{\text{sum}}{n}$: the balance point. **Median:** the middle value in order (the average of the two middle values if $n$ is even). **Mode:** the most common value.`,
          R`**Standard deviation** measures typical distance from the mean: $s=\sqrt{\dfrac{\sum(x-\bar x)^2}{n-1}}$ for a sample. For a whole population, divide by $n$.`,
          R`**Quartiles** cut the ordered data into quarters. $\text{IQR}=Q_3-Q_1$ is the spread of the middle half. A common rule calls a value an **outlier** if it is below $Q_1-1.5\,\text{IQR}$ or above $Q_3+1.5\,\text{IQR}$.`,
          R`The mean, range and standard deviation react strongly to extreme values. The median and IQR barely move.`,
          R`If $y=ax+b$, measures of center become $a(\text{center})+b$. Measures of spread are multiplied by $|a|$, and adding $b$ doesn't change them.`,
        ],
        approach: [
          R`Put the data in order before finding a median or quartile.`,
          R`For questions about changing a mean, work with the **total**: total $=n\bar x$.`,
          R`For a standard deviation: mean, deviations, squares, add, divide by $n-1$, square root.`,
          R`For skewed data or data with outliers, describe it with the median and IQR. For roughly symmetric data, use the mean and standard deviation.`,
        ],
        ex: [
          {
            q: R`Find the mean, median and sample standard deviation of $2,4,4,10$.`,
            s: [R`Mean: $\frac{20}4=5$. Median: $\frac{4+4}2=4$.`, R`Deviations $-3,-1,-1,5$. Squares $9+1+1+25=36$.`, R`$s=\sqrt{\frac{36}3}\approx3.46$.`],
            a: R`$5$, $4$, about $3.46$`,
          },
        ],
        traps: [
          R`The median is the middle of the **ordered** list, not the middle of the list as given.`,
          R`You can't average two group means unless the groups are the same size. Use totals.`,
          R`Adding the same number to every value does not change the standard deviation.`,
        ],
        fig: fig.bars(["1", "2", "3", "4", "5", "6", "7", "8"], [4, 9, 7, 5, 3, 2, 1, 1], { hist: true }),
        figcap: R`Skewed right: the long tail pulls the mean (about $3.3$) above the median ($3$).`,
      },
      qs: [
        (r) => {
          const n = r.pick([5, 6, 7]), m = r.int(8, 30); let d; do { d = Array.from({ length: n - 1 }, () => m + r.int(-7, 7)); d.push(n * m - sum(d)); } while (d[n - 1] < 1 || Math.abs(d[n - 1] - m) > 15 || med(d) === m); const s = up(d);
          return { q: R`Find the mean and the median of $${L(d)}$.`, a: [m, n3(med(d), 1)], labels: [tx("mean"), tx("median")], v: [mean(d), n % 2 ? s.find((x) => s.filter((y) => y <= x).length > n / 2) : (s[2] + s[3]) / 2], hint: R`Order the numbers before you look for the median.`, why: [R`The sum is $${sum(d)}$, so the mean is $\frac{${sum(d)}}{${n}}=${m}$.`, R`In order: $${L(s)}$.`, n % 2 ? R`The middle value is $${med(d)}$.` : R`The two middle values are $${s[2]}$ and $${s[3]}$, so the median is $${n3(med(d), 1)}$.`] };
        },
        (r) => {
          const n = r.int(4, 6), d = Array.from({ length: n - 1 }, () => r.int(62, 96)), lo = Math.ceil((sum(d) + 55) / n), hi = Math.floor((sum(d) + 100) / n), m = r.int(lo, hi), x = n * m - sum(d);
          return { q: R`Your first $${n - 1}$ test scores are $${L(d)}$. What must you score on the next test for a mean of exactly $${m}$?`, a: x, v: (() => { for (let t = 0; t <= 200; t++) if (Math.abs(mean([...d, t]) - m) < 1e-9) return t; return NaN; })(), hint: R`What total do you need over $${n}$ tests?`, why: [R`Total needed: $${n}\cdot${m}=${n * m}$.`, R`Total so far: $${sum(d)}$.`, R`$${n * m}-${sum(d)}=${x}$.`] };
        },
        (r) => {
          const n = r.int(5, 20), m = r.int(20, 60), k = r.nz(-3, 3), add = r.bool(), x = add ? m + k * (n + 1) : m - k * (n - 1), N = add ? n + 1 : n - 1;
          return x < 0 ? { q: R`$4$ numbers have mean $10$. A fifth number, $20$, is added. What is the new mean?`, a: 12, v: 60 / 5, hint: R`Find the new total.`, why: [R`The old total is $40$, and the new one is $60$.`, R`$\frac{60}5=12$.`] }
            : { lv: 2, q: R`A list of $${n}$ numbers has mean $${m}$. The number $${x}$ is ${add ? "added to" : "removed from"} the list. What is the new mean?`, a: m + k, v: add ? m + (x - m) / N : m - (x - m) / N, hint: R`Work with the total, $n\bar x$.`, why: [R`Old total: $${n}\cdot${m}=${n * m}$.`, R`New total: $${n * m}${add ? "+" : "-"}${x}=${n * m + (add ? x : -x)}$, for $${N}$ numbers.`, R`New mean: $\frac{${n * m + (add ? x : -x)}}{${N}}=${m + k}$.`] };
        },
        (r) => {
          const w = r.pick([[20, 30, 50], [10, 40, 50], [25, 25, 50], [15, 35, 50], [20, 20, 60], [30, 30, 40]]), g = [r.int(60, 100), r.int(60, 100), r.int(60, 100)], a = r.int(10, 30), b = r.int(31, 50), p = r.int(60, 75), q = r.int(78, 95), M = sum(w.map((x, i) => (x * g[i]) / 100));
          return r.bool() ? { q: R`A course grade is $${w[0]}\%$ homework, $${w[1]}\%$ midterm and $${w[2]}\%$ final. You score $${g[0]}$, $${g[1]}$ and $${g[2]}$. What is your course grade?`, a: n3(M, 2), v: (w[0] * g[0] + w[1] * g[1] + w[2] * g[2]) / sum(w), hint: R`Multiply each score by its weight and add.`, why: [R`$${w[0] / 100}(${g[0]})+${w[1] / 100}(${g[1]})+${w[2] / 100}(${g[2]})$.`, R`$=${w.map((x, i) => n3((x * g[i]) / 100, 2)).join("+")}=${n3(M, 2)}$.`] }
            : { q: R`One class of $${a}$ students has a mean score of $${p}$. Another class of $${b}$ has a mean of $${q}$. Find the mean of all $${a + b}$ students, to one decimal place.`, ...ap((a * p + b * q) / (a + b), 1, p + ((q - p) * b) / (a + b)), hint: R`The classes have different sizes, so use totals.`, why: [R`Total points: $${a}\cdot${p}+${b}\cdot${q}=${a * p + b * q}$.`, R`$\frac{${a * p + b * q}}{${a + b}}\approx${((a * p + b * q) / (a + b)).toFixed(1)}$. It is closer to $${q}$, the mean of the larger class.`] };
        },
        (r) => {
          const n = r.pick([4, 5]), m = r.int(8, 30); let e; do { e = Array.from({ length: n - 1 }, () => r.int(-5, 5)); e.push(-sum(e)); } while (Math.abs(e[n - 1]) > 6 || e.every((x) => x === 0) || new Set(e).size < 3); const d = e.map((x) => x + m), S = sum(e.map((x) => x * x)), s = Math.sqrt(S / (n - 1));
          return { lv: 2, q: R`Find the **sample** standard deviation of $${L(d)}$, to two decimal places.`, ...ap(s, 2, Math.sqrt((sum(d.map((x) => x * x)) - sum(d) ** 2 / n) / (n - 1))), hint: R`$s=\sqrt{\frac{\sum(x-\bar x)^2}{n-1}}$.`, why: [R`The mean is $\frac{${sum(d)}}{${n}}=${m}$.`, R`Deviations: $${L(e)}$. Their squares add to $${S}$.`, R`$s=\sqrt{\frac{${S}}{${n - 1}}}\approx${s.toFixed(2)}$.`] };
        },
        (r) => {
          const s = up(Array.from({ length: 8 }, () => r.int(10, 50))), q1 = (s[1] + s[2]) / 2, q3 = (s[5] + s[6]) / 2;
          return { q: R`Find the quartiles $Q_1$ and $Q_3$ and the IQR of $${L(r.shuffle([...s]))}$.`, a: [q1, q3, q3 - q1].map((x) => n3(x, 1)), labels: ["Q_1", "Q_3", tx("IQR")], v: [med(s.slice(0, 4)), med(s.slice(4)), med(s.slice(4)) - med(s.slice(0, 4))], hint: R`Order the data. $Q_1$ is the median of the lower half, and $Q_3$ is the median of the upper half.`, why: [R`In order: $${L(s)}$.`, R`The lower half is $${L(s.slice(0, 4))}$, so $Q_1=\frac{${s[1]}+${s[2]}}2=${n3(q1, 1)}$.`, R`The upper half is $${L(s.slice(4))}$, so $Q_3=\frac{${s[5]}+${s[6]}}2=${n3(q3, 1)}$.`, R`$\text{IQR}=${n3(q3, 1)}-${n3(q1, 1)}=${n3(q3 - q1, 1)}$.`], whyfig: s[7] > s[0] ? box([["", [s[0], q1, med(s), q3, s[7]]]], 0, 60, 10) : undefined };
        },
        (r) => {
          const q1 = r.int(20, 40), I = 2 * r.int(3, 8), q3 = q1 + I, lo = q1 - 1.5 * I, hi = q3 + 1.5 * I, hiOut = r.bool(0.6), loOut = !hiOut || r.bool(0.3), c = up([lo - (loOut ? r.int(1, 4) : -r.int(1, 4)), lo + r.int(5, 6), hi - r.int(5, 7), hi + (hiOut ? r.int(1, 5) : -r.int(1, 4))]), out = c.filter((x) => x < lo || x > hi);
          return { lv: 2, q: R`A data set has $Q_1=${q1}$ and $Q_3=${q3}$. By the $1.5\cdot\text{IQR}$ rule, which of the values $${L(c)}$ are outliers?`, set: out, v: c.every((x) => out.includes(x) === (Math.abs(x - (q1 + q3) / 2) > 2 * I)), hint: R`Find the two fences, $Q_1-1.5\,\text{IQR}$ and $Q_3+1.5\,\text{IQR}$.`, why: [R`$\text{IQR}=${q3}-${q1}=${I}$ and $1.5\cdot${I}=${1.5 * I}$.`, R`The fences are $${q1}-${1.5 * I}=${lo}$ and $${q3}+${1.5 * I}=${hi}$.`, R`Outside the fences: $${L(out)}$.`] };
        },
        (r) => {
          const M = r.int(20, 60), s = r.int(3, 12), a = r.pick([-3, -2, 2, 3, 4]), b = r.nz(-9, 15), d = [M - s, M, M + s], e = d.map((x) => a * x + b);
          return { lv: 2, q: R`Data has mean $${M}$ and standard deviation $${s}$. Every value $x$ is replaced by $y=${a}x${f.sg(b)}$. Find the new mean and standard deviation.`, a: [a * M + b, Math.abs(a) * s], labels: [R`\bar y`, "s_y"], v: [mean(e), Math.sqrt(ss(e) / 2)], hint: R`Which of these does adding a constant affect?`, why: [R`The mean changes like the data: $${a}(${M})${f.sg(b)}=${a * M + b}$.`, R`Adding $${b}$ slides everything without changing the spread. Multiplying by $${a}$ scales distances by $${Math.abs(a)}$.`, R`$s_y=${Math.abs(a)}\cdot${s}=${Math.abs(a) * s}$.`] };
        },
        (r) => {
          const k = r.int(0, 2), base = [12, 10, 7, 5, 3, 2, 1].map((x) => x + r.int(0, 1)), sy = [2, 5, 9, 12, 9, 5, 2], h = r.int(0, 2), v = k === 0 ? [r.int(4, 7), ...base] : k === 1 ? [...base].reverse().concat(r.int(4, 7)) : [...sy.map((x) => x + h)], o = [R`The mean is greater than the median`, R`The mean is less than the median`, R`The mean and median are about equal`], all = v.flatMap((c, i) => Array(c).fill(i));
          return { q: R`What does the shape of this histogram suggest about the mean and the median?`, mc: o, keep: true, ans: k, v: undefined, fig: fig.bars(v.map((_, i) => 5 * i + "–" + (5 * i + 4)), v, { hist: true, noval: true, w: 340 }), hint: R`Which way does the long tail go? The mean is pulled toward it.`, why: [[R`The long tail is on the right, so the data is skewed right.`, R`The long tail is on the left, so the data is skewed left.`, R`The histogram is symmetric.`][k], [R`The few large values pull the mean up and hardly affect the median.`, R`The few small values pull the mean down and hardly affect the median.`, R`With no long tail, nothing pulls the mean away from the middle.`][k]] };
        },
      ],
    },

    displays: {
      guide: {
        ideas: [
          R`A **histogram** shows how many values fall in each interval. A **stem plot** does the same but keeps every value.`,
          R`A **box plot** shows the minimum, $Q_1$, median, $Q_3$ and maximum. Each of the four sections holds about a quarter of the data.`,
          R`Describe a distribution by its **shape** (symmetric, skewed left or right, number of peaks), **center**, **spread** and any **outliers**. Skew is named for the side with the long tail.`,
          R`A **two-way table** counts individuals by two categories. A **conditional** percentage uses one row or column total as the denominator.`,
          R`A **cumulative** graph shows the percentage of the data at or below each value. The $p$th percentile is the value where it reaches $p\%$.`,
        ],
        approach: [
          R`Read the axis labels first: counts or percentages, and how wide the intervals are.`,
          R`For a median from a histogram or dot plot, find the middle position and count up to it.`,
          R`For "of the A's, what percent are B?", divide by the total number of A's.`,
          R`To compare two groups, compare centers (medians) and spreads (IQRs), in context.`,
        ],
        ex: {
          q: R`In the box plot, what percent of the data lies between $30$ and $45$?`,
          fig: box([["", [10, 20, 30, 45, 70]]], 0, 80, 10),
          s: [R`$30$ is the median and $45$ is $Q_3$.`, R`One section of a box plot holds about a quarter of the data.`],
          a: R`About $25\%$`,
        },
        traps: [
          R`A longer section of a box plot means more **spread out** data, not more data.`,
          R`"Skewed right" means the tail goes to the right, so most of the data is on the left.`,
          R`"Percent of seniors who drive" and "percent of drivers who are seniors" have different denominators.`,
        ],
      },
      qs: [
        (r) => {
          const v = Array.from({ length: 6 }, () => r.int(2, 12)), n = sum(v), i = r.int(2, 4), T = sum(v.slice(i)), w = 10, lab = v.map((_, j) => `${j * w}–${j * w + 9}`), k = r.bool(), mi = v.findIndex((_, j) => sum(v.slice(0, j + 1)) > n / 2 - 1e-9 && sum(v.slice(0, j + 1)) >= Math.ceil((n + 1) / 2)), c = v.map((_, j) => sum(v.slice(0, j + 1)));
          const lo = v.findIndex((_, j) => c[j] >= Math.floor((n + 1) / 2));
          const F = fig.bars(lab, v, { hist: true, w: 340 });
          return k && lo === mi ? { lv: 2, q: R`The histogram shows the ages of people at a pool. In which interval is the median age?`, fig: F, mc: [lab[mi], ...r.sample(lab.filter((_, j) => j !== mi), 3)].map((x) => x), hint: R`How many people are there in all? Count up to the middle one.`, why: [R`There are $${v.join("+")}=${n}$ people, so the middle is ${n % 2 ? R`number $${(n + 1) / 2}$` : R`between numbers $${n / 2}$ and $${n / 2 + 1}$`}.`, R`Running totals: $${L(c)}$.`, R`The middle falls in the interval ${lab[mi]}.`] }
            : { q: R`The histogram shows the ages of people at a pool. How many people are there in all, and what percent are $${i * w}$ or older? (One decimal place.)`, fig: F, a: [n, ((100 * T) / n).toFixed(1)], labels: ["n", R`\%`], tol: 0.11, v: n - sum(v.slice(0, i)) === T, hint: R`Add the bar heights.`, why: [R`All bars: $${v.join("+")}=${n}$.`, R`From $${i * w}$ up: $${v.slice(i).join("+")}=${T}$.`, R`$\frac{${T}}{${n}}\approx${((100 * T) / n).toFixed(1)}\%$.`] };
        },
        (r) => {
          const q = [r.int(1, 4)]; for (let i = 0; i < 4; i++) q.push(q[i] + r.int(2, 5)); const Q = q.map((x) => 5 * x), n = 4 * r.int(10, 50), k = r.int(0, 2), hi = Math.ceil(Q[4] / 10) * 10, D = [["above", 3, 0.25], ["below", 1, 0.25], ["above", 1, 0.75]][k];
          return { q: R`The box plot shows the weights (kg) of $${n}$ dogs. Find the IQR, and estimate how many dogs weigh ${D[0]} $${Q[D[1]]}$ kg.`, fig: box([["", Q]], 0, hi, hi > 70 ? 10 : 5), a: [Q[3] - Q[1], D[2] * n], labels: [tx("IQR"), tx("dogs")], v: [5 * (q[3] - q[1]), k === 2 ? n - n / 4 : n / 4], hint: R`The box runs from $Q_1$ to $Q_3$, and each section holds a quarter of the dogs.`, why: [R`$Q_1=${Q[1]}$ and $Q_3=${Q[3]}$, so $\text{IQR}=${Q[3] - Q[1]}$.`, R`$${Q[D[1]]}$ is $Q_${D[1]}$, so about $${100 * D[2]}\%$ of the dogs are ${D[0]} it.`, R`$${D[2]}\cdot${n}=${D[2] * n}$.`] };
        },
        (r) => {
          const n = r.pick([11, 12, 13, 14]), s = up(Array.from({ length: n }, () => r.int(20, 69))), st = [2, 3, 4, 5, 6].filter((t) => t >= Math.floor(s[0] / 10) && t <= Math.floor(s[n - 1] / 10)), M = med(s);
          return { q: R`Find the median and range of the data in the stem plot, where $4\,|\,7$ means $47$.${f.table([tx("stem"), tx("leaves")], st.map((t) => [t, s.filter((x) => Math.floor(x / 10) === t).map((x) => x % 10).join(R`\ `)]))}`, a: [n3(M, 1), s[n - 1] - s[0]], labels: [tx("median"), tx("range")], v: [(s[Math.floor((n - 1) / 2)] + s[Math.ceil((n - 1) / 2)]) / 2, Math.max(...s) - Math.min(...s)], hint: R`The leaves are already in order. Count them, then find the middle.`, why: [R`There are $${n}$ values.`, n % 2 ? R`The middle one is number $${(n + 1) / 2}$, which is $${M}$.` : R`The middle ones are numbers $${n / 2}$ and $${n / 2 + 1}$: $${s[n / 2 - 1]}$ and $${s[n / 2]}$, with average $${n3(M, 1)}$.`, R`Range: $${s[n - 1]}-${s[0]}=${s[n - 1] - s[0]}$.`] };
        },
        (r) => {
          const k = r.int(0, 3), S = [[9, 14, 11, 8, 5, 3, 2, 1], [1, 2, 3, 5, 8, 11, 14, 9], [2, 5, 9, 13, 13, 9, 5, 2], [4, 11, 13, 5, 4, 12, 14, 5]][k].map((x) => x * 2 + (k === 2 ? 0 : r.int(0, 1))), o = ["Skewed right", "Skewed left", "Symmetric with one peak", "Two peaks (bimodal)"], x0 = r.int(1, 9) * 10;
          return { q: R`Describe the shape of this distribution.`, mc: o, keep: true, ans: k, fig: fig.bars(S.map((_, i) => x0 + 10 * i), S, { hist: true, noval: true }), hint: R`Skew is named for the side with the long tail.`, why: [[R`Most of the data is on the left, with a long tail to the right.`, R`Most of the data is on the right, with a long tail to the left.`, R`The two halves are mirror images around a single peak.`, R`There are two separate high regions with a dip between them.`][k], R`So it is ${["skewed right", "skewed left", "symmetric with one peak", "bimodal, which often means two different groups are mixed together"][k]}.`] };
        },
        (r) => {
          const a = r.int(10, 60), b = r.int(10, 60), c = r.int(10, 60), d = r.int(10, 60), k = r.int(0, 3), T = a + b + c + d, [q, n, m, why] = [[R`What percent of **juniors** drive to school?`, a, a + b, "juniors"], [R`What percent of the students who **drive** are juniors?`, a, a + c, "students who drive"], [R`What percent of **all** the students are seniors who drive?`, c, T, "students"], [R`What percent of **seniors** do not drive?`, d, c + d, "seniors"]][k];
          return { lv: 2, q: q + way(["Drive", "Don't drive"], [["Juniors", a, b], ["Seniors", c, d]]) + "Answer to one decimal place.", ...ap((100 * n) / m, 1, 100 * (1 - (m - n) / m)), hint: R`The group in bold tells you which total to divide by.`, why: [R`The denominator is the number of ${why}: $${m}$.`, R`$${n}$ of them count, and $\frac{${n}}{${m}}\approx${((100 * n) / m).toFixed(1)}\%$.`] };
        },
        (r) => {
          const st = r.pick([2, 5, 10]), c = [0]; const inc = r.shuffle([5, 10, 15, 20, 20, 30]); inc.forEach((x) => c.push(c[c.length - 1] + x)); const i = r.int(1, 4), j = r.int(i + 1, 5), k = r.bool(), g = (x) => { const t = Math.min(5.999999, x / st), u = Math.floor(t); return c[u] + (t - u) * (c[u + 1] - c[u]); };
          const F = fig.plot({ x: [0, 6 * st], y: [0, 100], step: [st, 10], segs: inc.map((_, t) => [t * st, c[t], (t + 1) * st, c[t + 1], { c: 1 }]), pts: c.map((y, t) => [t * st, y, "", { c: 1 }]) });
          return k ? { lv: 2, q: R`The graph shows the **cumulative** percentage of customers who waited at most $x$ minutes. What percent waited between $${i * st}$ and $${j * st}$ minutes?`, fig: F, a: c[j] - c[i], v: sum(inc.slice(i, j)), tol: 1, hint: R`Read the height at both times and subtract.`, why: [R`At $${j * st}$ minutes the graph is at $${c[j]}\%$, and at $${i * st}$ minutes it is at $${c[i]}\%$.`, R`$${c[j]}-${c[i]}=${c[j] - c[i]}\%$ waited between those times.`] }
            : { lv: 2, q: R`The graph shows the **cumulative** percentage of customers who waited at most $x$ minutes. What waiting time is the $${c[j]}$th percentile, in minutes?`, fig: F, a: j * st, v: Math.abs(g(j * st) - c[j]) < 1e-3, hint: R`Find $${c[j]}\%$ on the vertical axis and go across to the graph.`, why: [R`The $${c[j]}$th percentile is the time that $${c[j]}\%$ of customers waited at most.`, R`The graph is at height $${c[j]}\%$ when $x=${j * st}$.`] };
        },
        (r) => {
          const mk = () => { const q = [r.int(1, 5)]; for (let i = 0; i < 4; i++) q.push(q[i] + r.int(1, 5)); return q.map((x) => 4 * x); }; let a, b; do { a = mk(); b = mk(); } while (a[2] === b[2] || a[3] - a[1] === b[3] - b[1] || a[4] - a[0] === b[4] - b[0] || b[1] >= a[4] || a[1] >= b[4]);
          return { lv: 2, q: R`The box plots show two classes' quiz scores. Which statements must be true?`, fig: box([["A", a], ["B", b]], 0, 100, 10), multi: [[R`Class A has the higher median`, a[2] > b[2]], [R`Class A's scores have the larger IQR`, a[3] - a[1] > b[3] - b[1]], [R`Class A's scores have the larger range`, a[4] - a[0] > b[4] - b[0]], [R`About a quarter of class B scored above $${b[3]}$`, true], [R`Class B has more students than class A`, false]], hint: R`Read off $Q_1$, the median and $Q_3$ for each class. What can't a box plot tell you?`, why: [R`Medians: $${a[2]}$ (A) and $${b[2]}$ (B).`, R`IQRs: $${a[3]}-${a[1]}=${a[3] - a[1]}$ and $${b[3]}-${b[1]}=${b[3] - b[1]}$. Ranges: $${a[4] - a[0]}$ and $${b[4] - b[0]}$.`, R`$${b[3]}$ is class B's $Q_3$, so about a quarter are above it. A box plot doesn't show how many students there are.`] };
        },
        (r) => {
          const x0 = r.int(0, 3), v = [0, 1, 2, 3, 4].map((i) => x0 + i); let c; do { c = v.map(() => r.int(1, 6)); } while (sum(c) % 5 && sum(c) % 4 && sum(c) !== 8); const n = sum(c), S = sum(v.map((x, i) => x * c[i])), all = v.flatMap((x, i) => Array(c[i]).fill(x));
          return { lv: 2, q: R`The dot plot shows how many books each student read last month. Find the mean and the median number of books.`, fig: dots(v, c), a: [f.fr(S, n), n3(med(all), 1)], labels: [tx("mean"), tx("median")], v: [mean(all), (all[Math.floor((n - 1) / 2)] + all[Math.floor(n / 2)]) / 2], hint: R`Each dot is one student. Multiply each value by its number of dots.`, why: [R`There are $${n}$ students.`, R`Total books: $${v.map((x, i) => `${x}\\cdot${c[i]}`).join("+")}=${S}$, so the mean is $\frac{${S}}{${n}}${Math.abs(+(S / n).toFixed(3) - S / n) < 1e-9 ? "=" : R`\approx`}${n3(S / n, 3)}$.`, R`Counting dots from the left to the middle gives a median of $${n3(med(all), 1)}$.`] };
        },
      ],
    },

    regression: {
      guide: {
        ideas: [
          R`The **correlation** $r$ is between $-1$ and $1$. Its sign gives the direction, and its size says how closely the points follow a **line**. It has no units.`,
          R`The **least-squares line** $\hat y=a+bx$ makes the sum of squared residuals as small as possible. Its slope is $b=r\dfrac{s_y}{s_x}$, and it passes through $(\bar x,\bar y)$, so $a=\bar y-b\bar x$.`,
          R`**Residual** $=y-\hat y$ = actual minus predicted. Positive means the point is above the line.`,
          R`$r^2$ is the fraction of the variation in $y$ explained by the line.`,
          R`Correlation alone does not show that $x$ causes $y$. Some other variable may affect both.`,
        ],
        approach: [
          R`Look at the scatterplot first: direction, strength, curved or straight, outliers.`,
          R`To predict, substitute $x$ into $\hat y=a+bx$, and only for $x$ in the range of the data.`,
          R`Interpret the slope as: for each extra unit of $x$, the **predicted** $y$ changes by $b$ units.`,
          R`Check a residual plot. If the line is a good model, it shows no pattern.`,
        ],
        ex: {
          q: R`For $\hat y=12+3x$, find the residual of the point $(5,24)$.`,
          s: [R`Predicted: $\hat y=12+15=27$.`, R`Residual: $24-27=-3$.`],
          a: R`$-3$, so the point is $3$ below the line`,
          fig: fig.plot({ x: [0, 9], y: [0, 45], fns: [{ f: (x) => 12 + 3 * x }], pts: [[1, 17], [2, 16], [3, 24], [4, 22], [5, 24, "(5, 24)", { c: 3, dx: 26, dy: 8 }], [6, 33], [7, 31], [8, 37]], segs: [[5, 24, 5, 27, { c: 3 }]] }),
        },
        traps: [
          R`Residual is actual minus predicted, not the other way round.`,
          R`$r$ near $0$ means no **linear** relationship. There may still be a strong curved one.`,
          R`Predicting far outside the data (extrapolation) is unreliable.`,
        ],
      },
      qs: [
        (r) => {
          const b = r.pick([1.5, 2.5, 3, 4.2, 5.5]), a = r.int(20, 50), x = 2 * r.int(1, 5), y = a + b * x;
          return { q: R`For students who study $1$ to $10$ hours, the least-squares line for exam score is $\hat y=${a}+${b}x$, with $x$ in hours. Predict the score of a student who studies $${x}$ hours.`, a: n3(y, 1), v: (a * 10 + Math.round(b * 10) * x) / 10, hint: R`Substitute $x=${x}$.`, why: [R`$\hat y=${a}+${b}(${x})$.`, R`$=${a}+${n3(b * x, 1)}=${n3(y, 1)}$.`] };
        },
        (r) => {
          const b = r.pick([-4, -3, -2, 2, 3, 4]), a = r.int(50, 90), x = r.int(2, 9), e = r.nz(-9, 9), h = a + b * x, y = h + e;
          return { q: R`The least-squares line is $\hat y=${a}${f.sg(b)}x$. Find the residual of the data point $(${x},${y})$.`, a: e, v: y - b * x - a, fig: fig.plot({ x: [0, 11], y: [Math.min(a, a + 11 * b, y) - 10, Math.max(a, a + 11 * b, y) + 10], fns: [{ f: (t) => a + b * t }], pts: [[x, y]], segs: [[x, y, x, h, { c: 3 }]] }), hint: R`Residual $=$ actual $-$ predicted.`, why: [R`Predicted: $${a}${f.sg(b)}(${x})=${h}$.`, R`Residual: $${y}-${f.par(h)}=${e}$. The point is ${e > 0 ? "above" : "below"} the line.`] };
        },
        (r) => {
          const b = r.pick([0.8, 1.6, 2.3, 3.1]), a = r.int(5, 40), [X, Y, ux, uy] = r.pick([["rainfall", "grass growth", "inch of rain", "mm"], ["advertising", "sales", "thousand dollars of advertising", "thousand dollars"], ["a tree's age", "its height", "year of age", "feet"]]);
          return { q: R`A least-squares line for predicting ${Y} (${uy}) from ${X} is $\hat y=${a}+${b}x$. Which is the correct meaning of the slope?`, mc: [R`For each extra ${ux}, the predicted value of ${Y} goes up by $${b}$ ${uy}`, R`For each extra ${ux}, the predicted value of ${Y} goes up by $${a}$ ${uy}`, R`When $x=0$, the predicted value of ${Y} is $${b}$ ${uy}`, R`The line explains $${b}\%$ of the variation in ${Y}`], hint: R`Slope is change in $\hat y$ per one unit of $x$.`, why: [R`The slope is $${b}$, the number multiplying $x$.`, R`Raising $x$ by $1$ raises $\hat y$ by $${b}$. The $${a}$ is the predicted value at $x=0$.`] };
        },
        (r) => {
          const C = [-0.97, -0.6, 0, 0.6, 0.97], k = r.int(0, 4), t = C[k], n = 26, z = (a) => { const m = mean(a), s = Math.sqrt(ss(a) / n); return a.map((x) => (x - m) / s); }, x = z(Array.from({ length: n }, () => r.next() * 4 + r.next())), e0 = z(Array.from({ length: n }, () => r.next() + r.next() - 1)), c = corr(x, e0), e = z(e0.map((u, i) => u - c * x[i])), y = x.map((u, i) => t * u + Math.sqrt(1 - t * t) * e[i]), o = C.map((u) => R`$r\approx${u}$`);
          return { q: R`Which correlation best describes this scatterplot?`, mc: o, keep: true, ans: k, fig: fig.plot({ x: [-3.3, 3.3], y: [-3.3, 3.3], nonum: true, pts: x.map((u, i) => [u, y[i], "", { c: 1, r: 3.4 }]) }), hint: R`The sign is the direction. The size is how tightly the points follow a line.`, why: [k === 2 ? R`There is no overall upward or downward trend.` : R`As $x$ increases, $y$ tends to ${k > 2 ? "increase" : "decrease"}, so $r$ is ${k > 2 ? "positive" : "negative"}.`, k === 2 ? R`So $r$ is near $0$.` : k % 4 === 0 ? R`The points are very close to a line, so $|r|$ is near $1$.` : R`There is a clear trend but a lot of scatter, so $|r|$ is moderate.`] };
        },
        (r) => {
          const rr = r.pick([-0.9, -0.8, -0.6, -0.5, 0.5, 0.6, 0.8, 0.9]), sx = r.pick([2, 4, 5, 10]), sy = sx * r.pick([1, 2, 3, 5]), X = r.int(5, 20), Y = r.int(40, 99) + (rr < 0 ? 0 : 60), b = (rr * sy) / sx, a = Y - b * X;
          return { lv: 2, q: R`For a data set, $\bar x=${X}$, $s_x=${sx}$, $\bar y=${Y}$, $s_y=${sy}$ and $r=${rr}$. Find the least-squares line $\hat y=a+bx$.`, a: [n3(a, 2), n3(b, 2)], labels: ["a", "b"], v: [Y - (Math.round(rr * 10) * sy * X) / (10 * sx), (Math.round(rr * 10) * sy) / (10 * sx)], hint: R`Slope first: $b=r\frac{s_y}{s_x}$. Then use $(\bar x,\bar y)$.`, why: [R`$b=${rr}\cdot\frac{${sy}}{${sx}}=${n3(b, 2)}$.`, R`The line passes through $(${X},${Y})$: $a=${Y}-(${n3(b, 2)})(${X})=${n3(a, 2)}$.`] };
        },
        (r) => {
          const t = r.int(3, 9) / 10 + r.pick([0, 0.05]), s = r.pick([-1, 1]), q = t * t, k = r.bool();
          return { lv: 2, q: k ? R`The least-squares line has ${s > 0 ? "positive" : "negative"} slope, and it explains $${n3(100 * q, 2)}\%$ of the variation in $y$. Find the correlation $r$.` : R`A scatterplot has correlation $r=${n3(s * t, 2)}$. What percent of the variation in $y$ is explained by the least-squares line?`, a: k ? n3(s * t, 2) : n3(100 * q, 2), v: k ? s * Math.sqrt(+(100 * q).toFixed(2) / 100) : (10 * t) ** 2, hint: k ? R`$r^2$ is the fraction explained. The slope gives the sign of $r$.` : R`That is the meaning of $r^2$.`, why: k ? [R`$r^2=${n3(q, 4)}$, so $r=\pm${n3(t, 2)}$.`, R`$r$ has the same sign as the slope, so $r=${n3(s * t, 2)}$.`] : [R`$r^2=(${n3(s * t, 2)})^2=${n3(q, 4)}$.`, R`That is $${n3(100 * q, 2)}\%$.`] };
        },
        (r) => {
          const b0 = r.pick([-2, -1, 1, 2, 3]), a0 = r.int(8, 15); let y; do { y = [1, 2, 3, 4, 5].map((x) => a0 + b0 * x + r.int(-2, 2)); } while (new Set(y.map((u, i) => u - b0 * i)).size < 3 || sum(y.map((u, i) => (i - 2) * u)) === 0); const S = sum(y.map((u, i) => (i - 2) * u)), b = S / 10, m = mean(y), a = m - 3 * b, E = (A, B) => sum(y.map((u, i) => (u - A - B * (i + 1)) ** 2));
          return { lv: 3, q: R`Find the least-squares line $\hat y=a+bx$ for these points.${f.table(["x", 1, 2, 3, 4, 5], [["y", ...y]])}`, a: [n3(a, 2), n3(b, 2)], labels: ["a", "b"], v: [[0.05, 0], [-0.05, 0], [0, 0.02], [0, -0.02], [0.05, -0.015], [-0.05, 0.015]].every(([p, q]) => E(a + p, b + q) > E(a, b)), hint: R`$b=\frac{\sum(x-\bar x)(y-\bar y)}{\sum(x-\bar x)^2}$, and the line passes through $(\bar x,\bar y)$.`, why: [R`$\bar x=3$ and $\bar y=\frac{${sum(y)}}5=${n3(m, 2)}$.`, R`$\sum(x-\bar x)^2=4+1+0+1+4=10$ and $\sum(x-\bar x)(y-\bar y)=${S}$.`, R`$b=\frac{${S}}{10}=${n3(b, 2)}$ and $a=${n3(m, 2)}-3(${n3(b, 2)})=${n3(a, 2)}$.`], fig: fig.plot({ x: [0, 6], y: [Math.min(...y) - 3, Math.max(...y) + 3], pts: y.map((u, i) => [i + 1, u]) }), whyfig: fig.plot({ x: [0, 6], y: [Math.min(...y) - 3, Math.max(...y) + 3], fns: [{ f: (x) => a + b * x }], pts: y.map((u, i) => [i + 1, u]) }) };
        },
        (r) => {
          const [A, B, C] = r.pick([["ice cream sales", "sunburn cases", "Sunny weather raises both"], ["the number of firefighters at a fire", "the damage done", "Bigger fires bring more firefighters and do more damage"], ["children's shoe sizes", "their reading scores", "Older children have bigger feet and read better"], ["the number of hospitals in a city", "the number of deaths in it", "Bigger cities have more of both"], ["umbrella use", "traffic accidents", "Rain raises both"]]);
          return { q: R`There is a strong positive correlation between ${A} and ${B}. What is the most reasonable conclusion?`, mc: [R`${C}, so this does not show that one causes the other`, R`Increasing the first causes an increase in the second`, R`The correlation must be a calculation error`, R`The two are unrelated, so knowing one tells you nothing about the other`], hint: R`Is there a third variable that could affect both?`, why: [R`A correlation only says that the two tend to go together.`, R`${C}. That third variable is enough to explain the correlation.`] };
        },
        {
          lv: 3, q: R`Which statements about the correlation $r$ and least-squares lines are true?`, multi: [[R`$r$ does not change if $x$ is converted from inches to centimeters`, true], [R`One point far from the others can change $r$ a lot`, true], [R`$r=0$ means that $x$ and $y$ are not related in any way`, false], [R`A larger slope always means a larger $r$`, false], [R`The residuals of a least-squares line add to $0$`, true]],
          hint: R`Remember $b=r\frac{s_y}{s_x}$, and that $r$ only measures straight-line patterns.`, why: [R`$r$ is computed from standardized values, so units don't matter. It isn't resistant, so one extreme point can matter a lot.`, R`$r=0$ rules out only a linear trend. The points $(-1,1),(0,0),(1,1)$ lie on $y=x^2$ and have $r=0$.`, R`The slope also depends on $s_y$ and $s_x$, so its size doesn't determine $r$. The line passes through $(\bar x,\bar y)$, which makes the residuals add to $0$.`],
        },
      ],
    },

    basicprob: {
      guide: {
        ideas: [
          R`If all outcomes are equally likely, $P(A)=\dfrac{\text{outcomes in }A}{\text{all outcomes}}$. **Complement:** $P(\text{not }A)=1-P(A)$.`,
          R`**Or:** $P(A\cup B)=P(A)+P(B)-P(A\cap B)$. The last term is $0$ when $A$ and $B$ can't both happen (mutually exclusive).`,
          R`**Conditional probability:** $P(A\mid B)=\dfrac{P(A\cap B)}{P(B)}$, the probability of $A$ once you know that $B$ happened.`,
          R`**And:** $P(A\cap B)=P(A)\,P(B\mid A)$. If $A$ and $B$ are **independent**, this is $P(A)P(B)$.`,
          R`**Bayes:** to reverse a condition, find $P(A\cap B)$ along one branch of a tree and divide by the total probability of $B$ over all branches.`,
        ],
        approach: [
          R`Decide what is known. The phrase after "given" or "of those who" is the new denominator.`,
          R`For several steps, draw a tree. Multiply along branches, and add across different paths.`,
          R`For "at least one", use $1-P(\text{none})$.`,
          R`Without replacement, reduce the counts after each draw.`,
        ],
        ex: [
          {
            q: R`A bag has $3$ red and $2$ blue marbles. Two are drawn without replacement. Find $P(\text{one of each color})$.`,
            fig: fig.tree([["R", "3/5", [["R", "2/4"], ["B", "2/4"]]], ["B", "2/5", [["R", "3/4"], ["B", "1/4"]]]]),
            s: [R`Red then blue: $\frac35\cdot\frac24=\frac3{10}$.`, R`Blue then red: $\frac25\cdot\frac34=\frac3{10}$.`, R`Add the two paths: $\frac6{10}$.`],
            a: R`$\frac35$`,
          },
        ],
        traps: [
          R`$P(A\mid B)$ and $P(B\mid A)$ are usually different.`,
          R`Mutually exclusive is not the same as independent. If $A$ and $B$ can't both happen, knowing one happened tells you a lot about the other.`,
          R`When adding for "or", don't count the overlap twice.`,
        ],
      },
      qs: [
        (r) => {
          const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9), n = a + b + c, k = r.int(0, 2), [t, m] = [["red or blue", a + b], ["not blue", a + c], ["green", c]][k];
          return { q: R`A bag holds $${a}$ red, $${b}$ blue and $${c}$ green marbles. One is drawn at random. Find the probability that it is **${t}**.`, a: f.fr(m, n), v: 1 - (n - m) / n, hint: R`How many marbles count, and how many are there in all?`, why: [R`There are $${n}$ marbles, all equally likely.`, R`$${m}$ of them ${m === 1 ? "is" : "are"} ${t}: $\frac{${m}}{${n}}${f.gcd(m, n) > 1 ? "=" + f.frac(m, n) : ""}$.`] };
        },
        (r) => {
          const m = r.int(3, 12), l = r.int(5, 25), q = r.int(5, 25), o = r.int(3, 20), n = m + l + q + o, k = r.bool();
          return { q: R`Of $${n}$ students, $${l + m}$ play a sport, $${q + m}$ play an instrument, and $${m}$ do both. Find the probability that a random student does ${k ? "**at least one** of these" : "**neither**"}.`, a: f.fr(k ? l + m + q : o, n), v: k ? (l + m) / n + (q + m) / n - m / n : 1 - (l + q + m) / n, hint: R`Adding the two groups counts the overlap twice.`, why: [R`At least one: $${l + m}+${q + m}-${m}=${l + m + q}$ students.`, k ? R`Probability $\frac{${l + m + q}}{${n}}${f.gcd(l + m + q, n) > 1 ? "=" + f.frac(l + m + q, n) : ""}$.` : R`Neither: $${n}-${l + m + q}=${o}$, so the probability is $\frac{${o}}{${n}}${f.gcd(o, n) > 1 ? "=" + f.frac(o, n) : ""}$.`], whyfig: fig.venn("Sport", "Instrument", { n: { l, m, r: q, o }, shade: k ? ["l", "m", "r"] : ["o"] }) };
        },
        (r) => {
          const s = r.int(3, 11), ge = r.bool(), k = [...Array(36).keys()].filter((i) => { const t = Math.floor(i / 6) + (i % 6) + 2; return ge ? t >= s : t === s; }).length, w = (t) => 6 - Math.abs(7 - t);
          return { q: R`Two fair dice are rolled. Find the probability that the sum is ${ge ? "at least" : "exactly"} $${s}$.`, a: f.fr(k, 36), v: ge ? num.sum(w, s, 12) / 36 : w(s) / 36, hint: R`There are $36$ equally likely outcomes.`, why: ge ? [R`The numbers of ways to get sums $${s}$ up to $12$ are $${L([...Array(13 - s).keys()].map((i) => w(s + i)))}$, a total of $${k}$.`, R`$\frac{${k}}{36}=${f.frac(k, 36)}$.`] : [R`The first die can be anything from $${Math.max(1, s - 6)}$ to $${Math.min(6, s - 1)}$, and then the second is fixed: $${k}$ ways.`, R`$\frac{${k}}{36}${f.gcd(k, 36) > 1 ? "=" + f.frac(k, 36) : ""}$.`] };
        },
        (r) => {
          const a = r.int(8, 50), b = r.int(8, 50), c = r.int(8, 50), d = r.int(8, 50), k = r.bool(), m = k ? a + b : a + c;
          return { lv: 2, q: R`A survey asked adults and teens whether they prefer tea or coffee. Find $P(\text{${k ? "tea" : "adult"}}\mid\text{${k ? "adult" : "tea"}})$.${way(["Tea", "Coffee"], [["Adults", a, b], ["Teens", c, d]])}`, a: f.fr(a, m), v: a / (a + b + c + d) / (m / (a + b + c + d)), hint: R`"Given ${k ? "adult" : "tea"}" means look only at the ${k ? "adults' row" : "tea column"}.`, why: [R`Restrict to the ${k ? "adults" : "people who prefer tea"}: there are $${m}$.`, R`Of those, $${a}$ ${k ? "prefer tea" : "are adults"}: $\frac{${a}}{${m}}${f.gcd(a, m) > 1 ? "=" + f.frac(a, m) : ""}$.`] };
        },
        (r) => {
          const a = r.int(2, 8) / 10, b = r.pick([2, 3, 4, 5, 6, 7].filter((x) => x / 10 !== a)) / 10, p = a * b, ind = r.bool(), lo = Math.max(0.01, a + b - 1), hi = Math.min(a, b); let m = p; if (!ind) do { m = lo + (hi - lo) * r.int(1, 9) / 10; m = Math.round(m * 100) / 100; } while (Math.abs(m - p) < 0.015);
          return { lv: 2, q: R`$P(A)=${a}$, $P(B)=${b}$ and $P(A\cap B)=${n3(m, 2)}$. Are $A$ and $B$ independent?`, mc: [R`Yes, because $P(A)P(B)=P(A\cap B)$`, R`No, because $P(A)P(B)\ne P(A\cap B)$`, R`Yes, because $P(A\cap B)\ne0$`, R`No, because $P(A)\ne P(B)$`], keep: true, ans: ind ? 0 : 1, hint: R`Compute $P(A)P(B)$ and compare.`, why: [R`$P(A)P(B)=${a}\cdot${b}=${n3(p, 2)}$.`, ind ? R`This equals $P(A\cap B)$, so they are independent.` : R`This is not $P(A\cap B)=${n3(m, 2)}$, so they are not independent.`] };
        },
        (r) => {
          const a = r.int(3, 8), b = r.int(3, 8), n = a + b, k = r.bool(), N = k ? a * (a - 1) : 2 * a * b, D = n * (n - 1);
          return { lv: 2, q: R`A box holds $${a}$ good batteries and $${b}$ dead ones. Two are taken at random **without replacement**. Find the probability that ${k ? "both are good" : "exactly one is good"}.`, a: f.fr(N, D), v: k ? f.binom(a, 2) / f.binom(n, 2) : (a * b) / f.binom(n, 2), hint: k ? R`After one good battery is taken, how many good ones are left, and out of how many?` : R`There are two orders: good then dead, and dead then good.`, why: k ? [R`First good: $\frac{${a}}{${n}}$. Second good, given the first was: $\frac{${a - 1}}{${n - 1}}$.`, R`Multiply: $\frac{${N}}{${D}}=${f.frac(N, D)}$.`] : [R`Good then dead: $\frac{${a}}{${n}}\cdot\frac{${b}}{${n - 1}}=\frac{${a * b}}{${D}}$.`, R`Dead then good: $\frac{${b}}{${n}}\cdot\frac{${a}}{${n - 1}}=\frac{${a * b}}{${D}}$.`, R`Add: $\frac{${N}}{${D}}=${f.frac(N, D)}$.`], whyfig: fig.tree([["good", `${a}/${n}`, [["good", `${a - 1}/${n - 1}`], ["dead", `${b}/${n - 1}`]]], ["dead", `${b}/${n}`, [["good", `${a}/${n - 1}`], ["dead", `${b - 1}/${n - 1}`]]]]) };
        },
        (r) => {
          const p = r.pick([1, 2, 4, 5, 10]), s = r.pick([90, 95, 98]), g = r.pick([2, 5, 8, 10]), A = p * s, B = (100 - p) * g, x = A / (A + B);
          return { lv: 3, q: R`$${p}\%$ of people have a condition. A test is positive for $${s}\%$ of people who have it and for $${g}\%$ of people who don't. Someone tests positive. What is the probability that they have it? (Three decimal places.)`, ...ap(x, 3, 1 / (1 + ((1 - p / 100) * g) / ((p / 100) * s))), hint: R`Imagine $10{,}000$ people and count the positive tests.`, why: [R`Of $10{,}000$ people, $${100 * p}$ have it, and $${A}$ of those test positive.`, R`$${10000 - 100 * p}$ don't have it, and $${B}$ of those test positive anyway.`, R`$\frac{${A}}{${A}+${B}}\approx${x.toFixed(3)}$.`], whyfig: fig.tree([["has it", `${p}%`, [["+", `${s}%`], ["−", `${100 - s}%`]]], ["doesn't", `${100 - p}%`, [["+", `${g}%`], ["−", `${100 - g}%`]]]]) };
        },
        (r) => {
          const [n, d, w] = r.pick([[1, 6, "a fair die shows a six"], [1, 4, "a four-section spinner lands on red"], [1, 5, "a five-choice guess is right"], [1, 10, "a ticket wins"], [3, 10, "it rains on a given day"]]), k = r.int(2, 5), x = 1 - ((d - n) / d) ** k;
          return { lv: 2, q: R`The probability that ${w} is $\frac{${n}}{${d}}$. In $${k}$ independent tries, find the probability that this happens **at least once**. (Three decimal places.)`, ...ap(x, 3, num.sum((j) => bpdf(k, n / d, j), 1, k)), hint: R`Find the probability that it never happens.`, why: [R`It fails each time with probability $\frac{${d - n}}{${d}}$, so $P(\text{never})=\left(\frac{${d - n}}{${d}}\right)^{${k}}\approx${(1 - x).toFixed(4)}$.`, R`$P(\text{at least once})\approx1-${(1 - x).toFixed(4)}\approx${x.toFixed(3)}$.`] };
        },
      ],
    },

    counting: {
      guide: {
        ideas: [
          R`**Multiplication rule:** if a process has steps with $a$, $b$, $c$ choices, there are $abc$ outcomes.`,
          R`$n!=n(n-1)\cdots1$ is the number of ways to put $n$ different objects in order.`,
          R`**Permutations** (order matters): $_nP_k=\dfrac{n!}{(n-k)!}$. **Combinations** (order doesn't matter): $\dbinom nk=\dfrac{n!}{k!\,(n-k)!}$.`,
          R`If some objects are identical, divide by the factorial of each repeat count: BANANA has $\frac{6!}{3!\,2!}=60$ arrangements.`,
        ],
        approach: [
          R`Ask: can items repeat? Does order matter?`,
          R`If there are restrictions, fill the most restricted position first.`,
          R`For separate cases that can't both happen, add. For steps that all happen, multiply.`,
          R`For "at least one" or "not together", it is often easier to count everything and subtract.`,
        ],
        ex: [
          {
            q: R`From $5$ women and $4$ men, how many committees of $3$ have exactly $2$ women?`,
            s: [R`Choose the women: $\binom52=10$.`, R`Choose the man: $\binom41=4$.`, R`Both happen, so multiply.`],
            a: R`$40$`,
          },
          {
            q: R`How many ways can $5$ people stand in a line if two of them must be together?`,
            s: [R`Treat the pair as one block: $4$ objects, $4!=24$ orders.`, R`The pair can be in $2$ orders inside the block.`],
            a: R`$48$`,
          },
        ],
        traps: [
          R`A committee or a hand of cards has no order. A ranking, a code or a set of officers does.`,
          R`For a lead digit, remember that $0$ is usually not allowed.`,
          R`Choosing "one of each, and then anyone else" counts some groups more than once. Split into exact cases instead.`,
        ],
        fig: fig.tree([["A", "", [["1", ""], ["2", ""], ["3", ""]]], ["B", "", [["1", ""], ["2", ""], ["3", ""]]]]),
        figcap: R`Two letters, then three digits: $2\cdot3=6$ paths.`,
      },
      qs: [
        (r) => {
          const a = r.int(2, 4), b = r.int(2, 4), k = r.int(0, 2), s = r.int(3, 8), p = r.int(3, 7), d = r.int(2, 5), m = a + b, A = [26 ** 1 * 10 ** a, f.fact(10) / f.fact(10 - a), s * p * d][k];
          return [{ q: R`How many codes have one letter (A to Z) followed by $${a}$ digits, with repeats allowed?`, a: A, v: 26 * num.sum(() => 1, 1, 10 ** a), hint: R`How many choices are there for each position?`, why: [R`$26$ choices for the letter and $10$ for each digit.`, R`$26\cdot10^{${a}}=${A}$.`] }, { q: R`How many $${a}$-digit PINs (digits $0$ to $9$, leading zeros allowed) have **no repeated digit**?`, a: A, v: f.binom(10, a) * f.fact(a), hint: R`Each digit you use is one fewer choice for the next.`, why: [R`$10$ choices for the first, $9$ for the second, and so on.`, R`$${Array.from({ length: a }, (_, i) => 10 - i).join(R`\cdot`)}=${A}$.`] }, { q: R`A menu has $${s}$ starters, $${p}$ mains and $${d}$ desserts. How many three-course meals are possible?`, a: A, v: num.sum(() => p * d, 1, s), hint: R`Multiply the numbers of choices.`, why: [R`Each starter goes with each main and each dessert.`, R`$${s}\cdot${p}\cdot${d}=${A}$.`] }][k];
        },
        (r) => {
          const n = r.int(6, 12), k = r.pick([2, 3, 4]), A = f.fact(n) / f.fact(n - k), w = { 2: "a president and a secretary", 3: "a president, a secretary and a treasurer", 4: "a president, a vice president, a secretary and a treasurer" }[k];
          return { q: R`A club has $${n}$ members. In how many ways can it choose ${w}, all different people?`, a: A, v: f.binom(n, k) * f.fact(k), hint: R`The jobs are different, so order matters.`, why: [R`$${n}$ choices for the first job, $${n - 1}$ for the next, and so on.`, R`$${Array.from({ length: k }, (_, i) => n - i).join(R`\cdot`)}=${A}$.`] };
        },
        (r) => {
          const n = r.int(6, 12), k = r.int(2, 4), [a, b] = r.pick([["friends to invite from", "friends"], ["books to take from", "books"], ["toppings to choose from", "toppings"], ["players to pick from", "players"]]), A = f.binom(n, k);
          return { q: R`In how many ways can you choose $${k}$ of $${n}$ ${b}, if order doesn't matter?`, a: A, v: f.binom(n - 1, k - 1) + f.binom(n - 1, k), hint: R`$\binom{n}{k}=\frac{n!}{k!(n-k)!}$.`, why: [R`$\binom{${n}}{${k}}=\frac{${Array.from({ length: k }, (_, i) => n - i).join(R`\cdot`)}}{${k}!}$.`, R`$=\frac{${f.fact(n) / f.fact(n - k)}}{${f.fact(k)}}=${A}$.`] };
        },
        (r) => {
          const w = r.pick(["BANANA", "LEVEL", "PEPPER", "BALLOON", "COFFEE", "TOMORROW", "ALGEBRA", "SUCCESS", "CHEESE", "LETTER", "ALASKA", "BUBBLE"]), n = w.length, c = {}; [...w].forEach((x) => (c[x] = (c[x] || 0) + 1)); const rep = Object.entries(c).filter(([, x]) => x > 1), D = rep.reduce((p, [, x]) => p * f.fact(x), 1), A = f.fact(n) / D;
          let left = n, ch = 1; Object.values(c).forEach((x) => { ch *= f.binom(left, x); left -= x; });
          return { lv: 2, q: R`How many different arrangements are there of all the letters of **${w}**?`, a: A, v: ch, hint: R`Swapping two identical letters doesn't make a new arrangement.`, why: [R`There are $${n}$ letters. Repeated: ${rep.map(([l, x]) => `${l} ($${x}$ times)`).join(", ")}.`, R`$\frac{${n}!}{${rep.map(([, x]) => x + "!").join(R`\,`)}}=\frac{${f.fact(n)}}{${D}}=${A}$.`] };
        },
        (r) => {
          const a = r.int(4, 8), b = r.int(4, 7), n = r.pick([3, 4]), k = r.int(1, n - 1), least = r.bool(), A = least ? f.binom(a + b, n) - f.binom(b, n) : f.binom(a, k) * f.binom(b, n - k);
          return { lv: 2, q: R`A committee of $${n}$ is chosen from $${a}$ teachers and $${b}$ parents. How many possible committees have ${least ? "**at least one** teacher" : R`**exactly** $${k}$ teacher${k > 1 ? "s" : ""}`}?`, a: A, v: least ? num.sum((j) => f.binom(a, j) * f.binom(b, n - j), 1, n) : (() => { let c = 0; for (let m = 0; m < 1 << (a + b); m++) { let t = 0, p = 0; for (let i = 0; i < a + b; i++) if ((m >> i) & 1) i < a ? t++ : p++; if (t === k && p === n - k) c++; } return c; })(), hint: least ? R`Count all committees and subtract those with no teachers.` : R`Choose the teachers, then the parents.`, why: least ? [R`All committees: $\binom{${a + b}}{${n}}=${f.binom(a + b, n)}$.`, R`No teachers: $\binom{${b}}{${n}}=${f.binom(b, n)}$.`, R`$${f.binom(a + b, n)}-${f.binom(b, n)}=${A}$.`] : [R`Teachers: $\binom{${a}}{${k}}=${f.binom(a, k)}$. Parents: $\binom{${b}}{${n - k}}=${f.binom(b, n - k)}$.`, R`Multiply: $${A}$.`] };
        },
        (r) => {
          const a = r.int(3, 7), b = r.int(3, 7), n = 3, k = r.int(1, 3), N = f.binom(a, k) * f.binom(b, n - k), D = f.binom(a + b, n);
          let seq = 1; for (let i = 0; i < k; i++) seq *= (a - i) / (a + b - i); for (let i = 0; i < n - k; i++) seq *= (b - i) / (a + b - k - i);
          return { lv: 3, q: R`Three cards are dealt at random from $${a}$ red and $${b}$ black cards. Find the probability that exactly $${k}$ ${k > 1 ? "are" : "is"} red.`, a: f.fr(N, D), v: f.binom(n, k) * seq, hint: R`Count hands, ignoring order, for both the top and the bottom.`, why: [R`All hands: $\binom{${a + b}}3=${D}$.`, R`Hands with $${k}$ red: $\binom{${a}}{${k}}\binom{${b}}{${n - k}}=${f.binom(a, k)}\cdot${f.binom(b, n - k)}=${N}$.`, R`$\frac{${N}}{${D}}${f.gcd(N, D) > 1 ? "=" + f.frac(N, D) : ""}$.`] };
        },
        (r) => {
          const n = r.int(4, 8), m = r.pick(n > 5 ? [2, 3] : [2]), not = r.bool(), T = f.fact(n - m + 1) * f.fact(m), A = not ? f.fact(n) - T : T;
          const who = m === 2 ? "Ana and Ben" : "Ana, Ben and Cal", v = (() => { let c = 0; const go = (p, u) => { if (p.length === m) { c += (Math.max(...p) - Math.min(...p) === m - 1) !== not ? f.fact(n - m) : 0; return; } for (let i = 0; i < n; i++) if (!u.has(i)) go([...p, i], new Set([...u, i])); }; go([], new Set()); return c; })();
          return { lv: 3, q: R`$${n}$ people, including ${who}, line up in a row. In how many orders are ${who} ${not ? (m === 2 ? "**not** next to each other" : "**not** all together in one block") : m === 2 ? "next to each other" : "all together in one block"}?`, a: A, v, hint: R`Treat them as a single block first.`, why: [R`As a block, they leave $${n - m + 1}$ objects to order: $${n - m + 1}!=${f.fact(n - m + 1)}$ ways.`, R`Inside the block there are $${m}!=${f.fact(m)}$ orders, so together: $${T}$.`, ...(not ? [R`All orders: $${n}!=${f.fact(n)}$. Subtract: $${f.fact(n)}-${T}=${A}$.`] : [])] };
        },
        (r) => {
          const a = r.int(3, 6), b = r.int(2, 5), th = r.bool(), p = r.int(1, a - 1), q = r.int(1, b - 1), A = th ? f.binom(p + q, p) * f.binom(a + b - p - q, a - p) : f.binom(a + b, a);
          const g = Array.from({ length: a + 1 }, () => Array(b + 1).fill(0)); for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) g[i][j] = i + j === 0 ? 1 : (i ? g[i - 1][j] : 0) + (j ? g[i][j - 1] : 0); if (th) for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) if (!(i >= p && j >= q)) g[i][j] = i <= p && j <= q ? g[i][j] : 0; if (th) for (let i = p; i <= a; i++) for (let j = q; j <= b; j++) if (i > p || j > q) g[i][j] = (i > p ? g[i - 1][j] : 0) + (j > q ? g[i][j - 1] : 0);
          const u = 36, X = (i) => 24 + i * u, Y = (j) => 22 + (b - j) * u, s = []; for (let i = 0; i <= a; i++) s.push(P.line(X(i), Y(0), X(i), Y(b), { w: 1.3 })); for (let j = 0; j <= b; j++) s.push(P.line(X(0), Y(j), X(a), Y(j), { w: 1.3 })); s.push(P.dot(X(0), Y(0), "A", { c: 1, dx: -10, dy: 12 }), P.dot(X(a), Y(b), "B", { c: 2, dx: 11, dy: -10 })); if (th) s.push(P.dot(X(p), Y(q), "C", { c: 3 }));
          return { lv: 3, q: R`Moving only right and up along the grid lines, how many paths go from $A$ to $B$${th ? " **through** $C$" : ""}?`, fig: fig.draw(a * u + 48, b * u + 46, s, `${a} by ${b} grid, A at the bottom left, B at the top right${th ? `, C ${p} right and ${q} up from A` : ""}`), a: A, v: g[a][b], hint: R`Every path is a list of R's and U's. Choose which moves are R.`, why: th ? [R`$A$ to $C$: $${p}$ right and $${q}$ up, so $\binom{${p + q}}{${p}}=${f.binom(p + q, p)}$ paths.`, R`$C$ to $B$: $${a - p}$ right and $${b - q}$ up, so $\binom{${a + b - p - q}}{${a - p}}=${f.binom(a + b - p - q, a - p)}$ paths.`, R`Multiply: $${A}$.`] : [R`Every path has $${a}$ moves right and $${b}$ up, $${a + b}$ in all.`, R`Choose which $${a}$ are right: $\binom{${a + b}}{${a}}=${A}$.`] };
        },
      ],
    },

    binomial: {
      guide: {
        ideas: [
          R`A **random variable** $X$ assigns a number to each outcome. Its probabilities add to $1$.`,
          R`**Expected value:** $\mu=E(X)=\sum x\,P(x)$, the long-run average. **Variance:** $\sigma^2=\sum(x-\mu)^2P(x)$, and $\sigma$ is its square root.`,
          R`$X$ is **binomial** if it counts successes in a fixed number $n$ of independent trials, each with the same success probability $p$. Then $P(X=k)=\dbinom nkp^k(1-p)^{n-k}$.`,
          R`For a binomial, $\mu=np$ and $\sigma=\sqrt{np(1-p)}$.`,
          R`$E(aX+b)=aE(X)+b$ and $\sigma_{aX+b}=|a|\sigma_X$. For **independent** $X$ and $Y$, variances add: $\sigma_{X\pm Y}^2=\sigma_X^2+\sigma_Y^2$.`,
        ],
        approach: [
          R`For a table, check that the probabilities add to $1$, then multiply and add.`,
          R`For a binomial, name $n$, $p$ and $k$ before using the formula.`,
          R`Turn the words into a list of values: "at least $2$" is $2,3,\dots,n$. Use the complement if that is shorter.`,
          R`For a game, find the expected **net** gain, including the cost to play.`,
        ],
        ex: [
          {
            q: R`A fair die is rolled $4$ times. Find the probability of exactly two sixes.`,
            s: [R`$n=4$, $p=\frac16$, $k=2$.`, R`$\binom42\left(\frac16\right)^2\left(\frac56\right)^2=6\cdot\frac{25}{1296}$.`],
            a: R`$\frac{25}{216}\approx0.116$`,
          },
        ],
        traps: [
          R`Don't leave out $\binom nk$. It counts the different orders in which the successes can come.`,
          R`Add variances, not standard deviations. And they add even for $X-Y$.`,
          R`"More than $3$" doesn't include $3$. "At least $3$" does.`,
        ],
        fig: fig.bars([0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6].map((k) => +bpdf(6, 0.5, k).toFixed(2)), { hist: true }),
        figcap: R`The binomial distribution with $n=6$, $p=0.5$. Its mean is $np=3$.`,
      },
      qs: [
        (r) => {
          const x0 = r.int(0, 2), v = [0, 1, 2, 3].map((i) => x0 + i), p = r.pick([[1, 2, 3, 4], [4, 3, 2, 1], [2, 3, 4, 1], [1, 4, 3, 2], [3, 3, 2, 2], [2, 2, 5, 1], [5, 2, 2, 1], [1, 2, 2, 5]]), j = r.int(0, 3), E = sum(v.map((x, i) => x * p[i])) / 10;
          return { q: R`$X$ has this distribution. Find $c$ and the expected value $E(X)$.${f.table(["x", ...v], [["P(x)", ...p.map((q, i) => (i === j ? "c" : q / 10))]])}`, a: [n3(p[j] / 10, 1), n3(E, 2)], labels: ["c", "E(X)"], v: [1 - sum(p.filter((_, i) => i !== j)) / 10, x0 + sum(p.map((q, i) => i * q)) / 10], hint: R`The probabilities add to $1$.`, why: [R`$c=1-(${p.filter((_, i) => i !== j).map((q) => q / 10).join("+")})=${p[j] / 10}$.`, R`$E(X)=${v.map((x, i) => `${x}(${p[i] / 10})`).join("+")}=${n3(E, 2)}$.`] };
        },
        (r) => {
          const [a, b] = r.pick([[1, 1], [1, 2], [2, 2], [1, 3], [2, 1], [3, 1], [4, 4], [2, 4]]), c = 10 - a - b, m = r.int(2, 9), d = r.int(1, 4), v = [m - d, m, m + d], p = [a, c, b].map((x) => x / 10), E = sum(v.map((x, i) => x * p[i])), V = sum(v.map((x, i) => (x - E) ** 2 * p[i]));
          return { lv: 2, q: R`Find the mean and standard deviation of $X$, to two decimal places.${f.table(["x", ...v], [["P(x)", ...p]])}`, ...apm([E, Math.sqrt(V)], 2, [m + (d * (b - a)) / 10, Math.sqrt(sum(v.map((x, i) => x * x * p[i])) - E * E)]), labels: [R`\mu`, R`\sigma`], hint: R`$\sigma^2=\sum(x-\mu)^2P(x)$.`, why: [R`$\mu=${v.map((x, i) => `${x}(${p[i]})`).join("+")}=${n3(E, 2)}$.`, R`$\sigma^2=${v.map((x, i) => `(${n3(x - E, 2)})^2(${p[i]})`).join("+")}=${n3(V, 4)}$.`, R`$\sigma=\sqrt{${n3(V, 4)}}\approx${Math.sqrt(V).toFixed(2)}$.`], fig: fig.bars(v, p, {}) };
        },
        (r) => {
          const n = r.int(4, 10), p = r.pick([0.2, 0.25, 0.3, 0.4, 0.6, 0.7]), k = r.int(1, Math.min(n - 1, Math.ceil(n * p) + 1)), x = bpdf(n, p, k);
          let D = [1]; for (let i = 0; i < n; i++) D = Array.from({ length: i + 2 }, (_, j) => (D[j] || 0) * (1 - p) + (j ? D[j - 1] : 0) * p);
          return { q: R`A player makes each shot with probability $${p}$, independently. Find the probability of making exactly $${k}$ of $${n}$ shots, to three decimal places.`, ...ap(x, 3, D[k]), hint: R`$\binom nkp^k(1-p)^{n-k}$.`, why: [R`$n=${n}$, $p=${p}$, $k=${k}$.`, R`$\binom{${n}}{${k}}(${p})^{${k}}(${n3(1 - p, 2)})^{${n - k}}=${f.binom(n, k)}(${p})^{${k}}(${n3(1 - p, 2)})^{${n - k}}\approx${x.toFixed(3)}$.`], whyfig: n < 9 ? fig.bars(D.map((_, i) => i), D.map((q) => +q.toFixed(3)), { hist: true }) : undefined };
        },
        (r) => {
          const [n, p] = r.pick([[100, 0.5], [100, 0.2], [100, 0.1], [400, 0.5], [400, 0.2], [400, 0.1], [25, 0.2], [25, 0.8], [36, 0.5], [64, 0.5], [225, 0.2], [225, 0.8], [900, 0.1], [48, 0.25], [192, 0.25]]), s = Math.sqrt(n * p * (1 - p)), w = r.pick(["seeds that sprout", "emails that are spam", "voters who say yes", "customers who buy"]), q = num.sum((k) => k * Math.exp(num.sum((i) => Math.log(n - i + 1) - Math.log(i), 1, k) + k * Math.log(p) + (n - k) * Math.log(1 - p)), 1, n);
          const q2 = num.sum((k) => k * k * Math.exp(num.sum((i) => Math.log(n - i + 1) - Math.log(i), 1, k) + k * Math.log(p) + (n - k) * Math.log(1 - p)), 1, n);
          return { q: R`$X$ is the number of ${w} out of $${n}$, where each does so independently with probability $${p}$. Find the mean and standard deviation of $X$.`, a: [n3(n * p, 2), n3(s, 4)], labels: [R`\mu`, R`\sigma`], v: Math.abs(q - n * p) < 1e-5 && Math.abs(Math.sqrt(q2 - q * q) - s) < 1e-4, hint: R`$\mu=np$, $\sigma=\sqrt{np(1-p)}$.`, why: [R`$\mu=${n}(${p})=${n3(n * p, 2)}$.`, R`$\sigma=\sqrt{${n}(${p})(${n3(1 - p, 2)})}=\sqrt{${n3(n * p * (1 - p), 4)}}=${n3(s, 4)}$.`] };
        },
        (r) => {
          const n = r.int(5, 12), p = r.pick([0.1, 0.2, 0.25, 0.3]), k = r.int(0, 2), x = [1 - bpdf(n, p, 0) - bpdf(n, p, 1), bpdf(n, p, 0) + bpdf(n, p, 1), 1 - bpdf(n, p, 0)][k], w = ["at least two", "at most one", "at least one"][k], z = [bpdf(n, p, 0), bpdf(n, p, 1)];
          return { lv: 2, q: R`Each item from a machine is defective with probability $${p}$, independently. In a batch of $${n}$, find the probability that **${w}** ${k ? "is" : "are"} defective. (Three decimal places.)`, ...ap(x, 3, k === 1 ? 1 - num.sum((j) => bpdf(n, p, j), 2, n) : num.sum((j) => bpdf(n, p, j), k ? 1 : 2, n)), hint: [R`The complement is $0$ or $1$ defective.`, R`Add $P(X=0)$ and $P(X=1)$.`, R`The complement is no defective items.`][k], why: [R`$P(X=0)=(${n3(1 - p, 2)})^{${n}}\approx${z[0].toFixed(4)}$.`, ...(k === 2 ? [] : [R`$P(X=1)=${n}(${p})(${n3(1 - p, 2)})^{${n - 1}}\approx${z[1].toFixed(4)}$.`]), [R`$P(X\ge2)\approx1-${z[0].toFixed(4)}-${z[1].toFixed(4)}\approx${x.toFixed(3)}$.`, R`$P(X\le1)\approx${z[0].toFixed(4)}+${z[1].toFixed(4)}\approx${x.toFixed(3)}$.`, R`$P(X\ge1)\approx1-${z[0].toFixed(4)}\approx${x.toFixed(3)}$.`][k]] };
        },
        (r) => {
          const c = r.int(1, 5), A = c * r.int(2, 4), B = c + r.int(1, 3), N = A + 2 * B - 6 * c, g = [A, B, B, 0, 0, 0];
          return { lv: 2, q: R`You pay $${c}$ dollars to roll a fair die. A six pays you $${A}$ dollars, a four or five pays $${B}$ dollars, and anything else pays nothing. What is your expected **net** gain per game, in dollars?`, a: f.fr(N, 6), v: mean(g.map((x) => x - c)), hint: R`Find the expected payout, then subtract the cost.`, why: [R`Expected payout: $\frac16(${A})+\frac26(${B})+\frac36(0)=\frac{${A + 2 * B}}6$.`, R`Subtract the cost: $\frac{${A + 2 * B}}6-${c}=${N === 0 ? 0 : f.frac(N, 6)}$.`, N === 0 ? R`The game is fair.` : R`On average you ${N > 0 ? "win" : "lose"} about $${Math.abs(N / 6).toFixed(2)}$ dollars per game.`] };
        },
        (r) => {
          const n = r.int(5, 20), k = r.int(2, 5), G = [R`The number of sixes in $${n}$ rolls of a fair die`, R`The number of heads in $${n}$ tosses of a bent coin`, R`The number of correct answers when you guess randomly on $${n}$ four-choice questions`], B = [R`The number of aces in $${k}$ cards dealt from a deck without replacement`, R`The number of rolls of a die until the first six`, R`The total of the numbers showing on $${n}$ dice`, R`The number of rainy days in the next $${n}$ days, when a rainy day makes rain the next day more likely`], g = r.pick(G), b = r.sample(B, 3), wh = [R`Without replacement, the chance of an ace changes from card to card.`, R`"Until the first six" has no fixed number of trials.`, R`A total of dice is not a count of successes.`, R`If rain makes more rain likely, the days aren't independent.`];
          return { q: R`Which of these is a **binomial** random variable?`, mc: [g, ...b], hint: R`You need a fixed number of independent trials with the same success probability, and $X$ must count successes.`, why: [R`${g}: fixed $n$, independent trials, constant $p$, and it counts successes. It is binomial.`, ...b.map((x) => wh[B.indexOf(x)])] };
        },
        (r) => {
          const [a, b, c] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10], [12, 5, 13], [8, 15, 17]]), M = r.int(30, 60), N = r.int(10, 29), k = r.bool(), s = r.pick([1, -1]), m = r.int(2, 4), q = r.nz(-9, 9);
          return k ? { lv: 3, q: R`$X$ and $Y$ are independent, with $\mu_X=${M}$, $\sigma_X=${a}$, $\mu_Y=${N}$, $\sigma_Y=${b}$. Find the mean and standard deviation of $X${s > 0 ? "+" : "-"}Y$.`, a: [M + s * N, c], labels: [R`\mu`, R`\sigma`], v: (() => { const o = [M - a, M + a].flatMap((x) => [N - b, N + b].map((y) => x + s * y)); return [mean(o), Math.sqrt(ss(o) / 4)]; })(), hint: R`Variances add, even for a difference.`, why: [R`Mean: $${M}${s > 0 ? "+" : "-"}${N}=${M + s * N}$.`, R`Variance: $${a}^2+${b}^2=${c * c}$. It is a sum ${s > 0 ? "" : "even though we subtract, "}because uncertainty in either variable adds to the spread.`, R`$\sigma=\sqrt{${c * c}}=${c}$.`] }
            : { lv: 2, q: R`$X$ has mean $${N}$ and standard deviation $${a}$. Find the mean and standard deviation of $${-m}X${f.sg(q)}$.`, a: [-m * N + q, m * a], labels: [R`\mu`, R`\sigma`], v: (() => { const o = [N - a, N + a].map((x) => -m * x + q); return [mean(o), Math.sqrt(ss(o) / 2)]; })(), hint: R`A standard deviation can't be negative.`, why: [R`Mean: $${-m}(${N})${f.sg(q)}=${-m * N + q}$.`, R`Standard deviation: $|${-m}|\cdot${a}=${m * a}$. Adding $${q}$ has no effect on it.`] };
        },
      ],
    },

    normal: {
      guide: {
        ideas: [
          R`A **normal** distribution is the bell curve set by its mean $\mu$ and standard deviation $\sigma$. Probability is area under the curve.`,
          R`**68-95-99.7 rule:** about $68\%$, $95\%$ and $99.7\%$ of values lie within $1$, $2$ and $3$ standard deviations of the mean.`,
          R`The **z-score** $z=\dfrac{x-\mu}\sigma$ says how many standard deviations $x$ is above the mean. It turns any normal question into one about the standard normal.`,
          R`**Sampling distribution:** the mean $\bar x$ of $n$ independent values has mean $\mu$ and standard deviation $\dfrac{\sigma}{\sqrt n}$. By the **central limit theorem** it is close to normal when $n$ is large, whatever the shape of the population.`,
        ],
        approach: [
          R`Sketch the curve and shade the area you want.`,
          R`To go from a value to a probability: find $z$, then look up the area to the left (a table, or normalcdf).`,
          R`Right area $=1-$ left area. Between two values, subtract the left areas.`,
          R`To go from a probability to a value: find the $z$ with that left area (invNorm), then $x=\mu+z\sigma$.`,
        ],
        ex: [
          {
            q: R`Heights are normal with $\mu=170$ and $\sigma=8$ cm. What fraction are over $180$ cm?`,
            s: [R`$z=\frac{180-170}8=1.25$.`, R`The area to the left is $0.8944$, so the area to the right is $1-0.8944$.`],
            a: R`About $0.106$`,
            fig: fig.normal({ mu: 170, sd: 8, shade: [1.25, 4] }),
          },
        ],
        traps: [
          R`Tables and software give the area to the **left**. Subtract from $1$ for the right.`,
          R`For a sample mean, divide by $\frac\sigma{\sqrt n}$, not by $\sigma$.`,
          R`The central limit theorem is about the distribution of $\bar x$. A large sample does not make the data itself normal.`,
        ],
        fig: fig.normal({ shade: [-1, 1] }),
        figcap: R`About $68\%$ of the area is within one standard deviation of the mean.`,
      },
      qs: [
        (r) => {
          const mu = r.int(5, 50) * 10, sd = r.int(2, 9) * (mu > 200 ? 5 : 1), C = [[-1, 1, 68, R`within $1$ standard deviation`], [-2, 2, 95, R`within $2$ standard deviations`], [-3, 3, 99.7, R`within $3$ standard deviations`], [1, inf, 16, ""], [-inf, -2, 2.5, ""], [-inf, 1, 84, ""], [-2, 1, 81.5, ""], [-1, 2, 81.5, ""], [2, inf, 2.5, ""]], [a, b, p, t] = r.pick(C), A = mu + a * sd, B = mu + b * sd, ph = a === -inf ? R`below $${B}$` : b === inf ? R`above $${A}$` : R`between $${A}$ and $${B}$`;
          return { q: R`A normal distribution has $\mu=${mu}$ and $\sigma=${sd}$. Use the 68-95-99.7 rule to find the percentage of values ${ph}.`, a: p, tol: 0.4, v: Math.abs(100 * ((b === inf ? 1 : Phi(b)) - (a === -inf ? 0 : Phi(a))) - p) < 0.6, fig: fig.normal({ mu, sd }), hint: R`How many standard deviations from the mean is each endpoint?`, why: t ? [R`$${A}$ and $${B}$ are $${b}$ standard deviation${b > 1 ? "s" : ""} from $${mu}$.`, R`About $${p}\%$ of values are ${t} of the mean.`] : a === 1 ? [R`$${A}$ is $1$ standard deviation above the mean.`, R`$68\%$ are within $1$, which leaves $32\%$ outside, half on each side: $16\%$.`] : a === 2 ? [R`$${A}$ is $2$ standard deviations above the mean.`, R`$95\%$ are within $2$, which leaves $5\%$ outside, half on each side: $2.5\%$.`] : b === -2 ? [R`$${B}$ is $2$ standard deviations below the mean.`, R`$95\%$ are within $2$, which leaves $5\%$ outside, half on each side: $2.5\%$.`] : a === -inf ? [R`$${B}$ is $1$ standard deviation above the mean.`, R`$50\%$ are below the mean, and half of $68\%$ lie between the mean and $${B}$: $50+34=84\%$.`] : [R`The endpoints are $${a}$ and $${b}$ standard deviations from the mean.`, R`On the side that goes out $1$: $34\%$. On the side that goes out $2$: $47.5\%$.`, R`Total $81.5\%$.`], whyfig: fig.normal({ mu, sd, shade: [Math.max(a, -4), Math.min(b, 4)] }) };
        },
        (r) => {
          const mu = r.int(20, 200), sd = r.pick([2, 4, 5, 8, 10, 20]), z = r.nz(-10, 10) / 4, x = mu + z * sd, k = r.bool();
          return { q: k ? R`Find the z-score of $${n3(x, 2)}$ in a distribution with $\mu=${mu}$ and $\sigma=${sd}$.` : R`A distribution has $\mu=${mu}$ and $\sigma=${sd}$. Which value has z-score $${z}$?`, a: k ? z : n3(x, 2), v: k ? (x - mu) / sd : mu - -z * sd, hint: R`$z=\frac{x-\mu}\sigma$.`, why: k ? [R`$z=\frac{${n3(x, 2)}-${mu}}{${sd}}=\frac{${n3(x - mu, 2)}}{${sd}}=${z}$.`, R`The value is $${Math.abs(z)}$ standard deviations ${z > 0 ? "above" : "below"} the mean.`] : [R`$x=\mu+z\sigma=${mu}+(${z})(${sd})$.`, R`$=${n3(x, 2)}$.`] };
        },
        (r) => {
          const mu = r.int(50, 150), sd = r.pick([5, 8, 10, 12, 20]), k = r.int(0, 2), d = () => r.nz(-9, 9) * sd / 5, u = up([d(), d()]); if (u[0] === u[1]) u[1] += sd; const [z1, z2] = u.map((x) => x / sd), x = [Phi(z1), 1 - Phi(z1), Phi(z2) - Phi(z1)][k], w = [Phi2(z1), Phi2(-z1), Phi2(-z1) - Phi2(-z2)][k], A = n3(mu + u[0], 1), B = n3(mu + u[1], 1), c = (z) => Phi(z).toFixed(4);
          return { lv: 2, q: R`$X$ is normal with $\mu=${mu}$ and $\sigma=${sd}$. Find $P(${[`X<${A}`, `X>${A}`, `${A}<X<${B}`][k]})$ to three decimal places. (Use a table or calculator.)`, ...ap(x, 3, w), tol: 0.0015, fig: fig.normal({ mu, sd, shade: [[-4, z1], [z1, 4], [z1, z2]][k] }), hint: R`Convert to z-scores, then use areas to the left.`, why: [R`$z=\frac{${A}-${mu}}{${sd}}=${n3(z1, 2)}$${k === 2 ? R` and $z=\frac{${B}-${mu}}{${sd}}=${n3(z2, 2)}$` : ""}.`, R`Left area${k === 2 ? "s" : ""}: $${c(z1)}$${k === 2 ? R` and $${c(z2)}$` : ""}.`, [R`That is the answer: about $${x.toFixed(3)}$.`, R`We want the right side: $1-${c(z1)}\approx${x.toFixed(3)}$.`, R`Subtract: $${c(z2)}-${c(z1)}\approx${x.toFixed(3)}$.`][k]] };
        },
        (r) => {
          const mu = r.int(50, 150), sd = r.pick([5, 8, 10, 12, 15]), p = r.pick([5, 10, 15, 20, 25, 75, 80, 85, 90, 95]), top = p > 50 && r.bool(), z = inv(p / 100), x = mu + z * sd;
          return { lv: 2, q: R`Scores are normal with $\mu=${mu}$ and $\sigma=${sd}$. ${top ? R`What score do you need to be in the **top** $${100 - p}\%$?` : R`What score is the $${p}$th percentile?`} (One decimal place.)`, ...ap(x, 1, mu + sd * inv(p / 100, Phi)), fig: fig.normal({ mu, sd, shade: top ? [z, 4] : [-4, z] }), hint: R`Find the $z$ with area $${p / 100}$ to its left.`, why: [R`${top ? R`Top $${100 - p}\%$ means $${p}\%$ are below. ` : ""}The $z$ with left area $${p / 100}$ is about $${z.toFixed(3)}$.`, R`$x=\mu+z\sigma=${mu}+(${z.toFixed(3)})(${sd})\approx${x.toFixed(1)}$.`] };
        },
        (r) => {
          const mu = r.int(20, 90), q = r.pick([2, 3, 4, 5, 6, 10]), n = q * q, sd = q * r.pick([0.5, 1, 1.5, 2, 3]), k = r.pick([4, 9]);
          return r.bool(0.65) ? { q: R`A population has mean $${mu}$ and standard deviation $${sd}$. For random samples of size $${n}$, find the mean and standard deviation of the sample mean $\bar x$.`, a: [mu, n3(sd / q, 2)], labels: [R`\mu_{\bar x}`, R`\sigma_{\bar x}`], v: [(n * mu) / n, Math.sqrt(n * sd * sd) / n], hint: R`$\sigma_{\bar x}=\frac\sigma{\sqrt n}$.`, why: [R`The mean of $\bar x$ is the population mean, $${mu}$.`, R`$\sigma_{\bar x}=\frac{${sd}}{\sqrt{${n}}}=\frac{${sd}}{${q}}=${n3(sd / q, 2)}$.`] }
            : { q: R`The standard deviation of $\bar x$ for samples of size $${n}$ is too large. What sample size would make it $\frac1{${Math.sqrt(k)}}$ as large?`, a: n * k, v: n * Math.sqrt(k) ** 2, hint: R`$\sigma_{\bar x}=\frac\sigma{\sqrt n}$ depends on the square root of $n$.`, why: [R`To divide $\frac\sigma{\sqrt n}$ by $${Math.sqrt(k)}$, $\sqrt n$ must be multiplied by $${Math.sqrt(k)}$, so $n$ must be multiplied by $${k}$.`, R`$${k}\cdot${n}=${n * k}$.`] };
        },
        (r) => {
          const mu = r.int(50, 120), q = r.pick([4, 5, 6, 8, 10]), n = q * q, se = r.pick([1, 2, 2.5]), sd = q * se, d = se * r.pick([0.8, 1, 1.2, 1.6, 2]), gt = r.bool(), z = d / se, x = 1 - Phi(z), b = n3(gt ? mu + d : mu - d, 2);
          return { lv: 3, q: R`Small bags of rice have mean weight $${mu}$ g and standard deviation $${sd}$ g, and weights are normal. Find the probability that the **mean** of $${n}$ random bags is ${gt ? "more" : "less"} than $${b}$ g. (Three decimal places.)`, ...ap(x, 3, Phi2(-z)), tol: 0.0015, hint: R`Use the standard deviation of $\bar x$, not of one bag.`, why: [R`$\sigma_{\bar x}=\frac{${sd}}{\sqrt{${n}}}=${se}$.`, R`$z=\frac{${b}-${mu}}{${se}}=${n3(gt ? z : -z, 2)}$.`, gt ? R`Right area: $1-${Phi(z).toFixed(4)}\approx${x.toFixed(3)}$.` : R`Left area: about $${x.toFixed(3)}$.`], whyfig: fig.normal({ mu, sd: se, shade: gt ? [z, 4] : [-4, -z] }) };
        },
        (r) => {
          const a = r.int(60, 75), s = r.pick([4, 5, 8, 10]), b = r.int(400, 520), t = r.pick([50, 80, 100]), z = r.int(2, 9) / 5; let w; do { w = r.int(2, 9) / 5; } while (w === z); const x = a + z * s, y = b + w * t, o = ["The history test", "The science test", "They are equally good", "It can't be decided, because the scales are different"];
          return { lv: 2, q: R`On a history test ($\mu=${a}$, $\sigma=${s}$) you score $${n3(x, 1)}$. On a science test ($\mu=${b}$, $\sigma=${t}$) you score $${n3(y, 1)}$. On which did you do better compared with everyone else? (Both are normal.)`, mc: o, keep: true, ans: z > w ? 0 : 1, hint: R`Compare z-scores.`, why: [R`History: $z=\frac{${n3(x, 1)}-${a}}{${s}}=${n3(z, 2)}$.`, R`Science: $z=\frac{${n3(y, 1)}-${b}}{${t}}=${n3(w, 2)}$.`, R`The larger z-score is further above its group, so ${z > w ? "history" : "science"}.`] };
        },
        (r) => {
          const p = r.pick([5, 10, 20]), z = -inv(p / 100), mu = r.int(60, 120), d = r.int(5, 25), k = r.bool(), sd = r.int(4, 15), x = k ? d / z : mu - z * sd;
          return { lv: 3, q: k ? R`A normal distribution has mean $${mu}$, and $${p}\%$ of its values are above $${mu + d}$. Find $\sigma$ to one decimal place.` : R`A normal distribution has $\sigma=${sd}$, and $${p}\%$ of its values are above $${mu}$. Find $\mu$ to one decimal place.`, ...ap(x, 1, k ? d / inv(1 - p / 100, Phi) : mu - sd * inv(1 - p / 100, Phi)), fig: fig.normal({ shade: [z, 4] }), hint: R`What is the z-score of a value with $${p}\%$ above it?`, why: [R`$${p}\%$ above means left area $${1 - p / 100}$, so $z\approx${z.toFixed(3)}$.`, k ? R`$${z.toFixed(3)}=\frac{${mu + d}-${mu}}\sigma$, so $\sigma=\frac{${d}}{${z.toFixed(3)}}\approx${x.toFixed(1)}$.` : R`$${z.toFixed(3)}=\frac{${mu}-\mu}{${sd}}$, so $\mu=${mu}-${z.toFixed(3)}(${sd})\approx${x.toFixed(1)}$.`] };
        },
      ],
    },

    inference: {
      guide: {
        ideas: [
          R`A **confidence interval** is estimate $\pm$ margin of error, where the margin is a critical value times the standard error. For $90\%$, $95\%$, $99\%$, the critical values are $z^*=1.645$, $1.96$, $2.576$.`,
          R`**Mean:** $\bar x\pm z^*\dfrac\sigma{\sqrt n}$. If $\sigma$ is unknown, use $s$ and a $t^*$ with $n-1$ degrees of freedom. **Proportion:** $\hat p\pm z^*\sqrt{\dfrac{\hat p(1-\hat p)}n}$.`,
          R`"$95\%$ confident" describes the method: about $95\%$ of intervals made this way contain the true value.`,
          R`A **test** assumes the null hypothesis $H_0$ and measures how surprising the data is. The **p-value** is the probability, if $H_0$ is true, of a result at least as extreme as the one observed.`,
          R`Reject $H_0$ when the p-value is less than the significance level $\alpha$. Rejecting a true $H_0$ is a **Type I** error. Failing to reject a false one is a **Type II** error.`,
        ],
        approach: [
          R`Decide: mean or proportion? Interval or test?`,
          R`Check the conditions: a random sample, and a large enough sample (or a normal population).`,
          R`Interval: standard error, then critical value times standard error, then estimate $\pm$ margin.`,
          R`Test: write $H_0$ and $H_a$ about the **population**, find $z=\frac{\text{estimate}-\text{null value}}{\text{standard error}}$, find the p-value, compare with $\alpha$, and answer in context.`,
        ],
        ex: [
          {
            q: R`A random sample of $100$ bottles has mean $502$ mL. $\sigma=10$ mL. Test $H_0:\mu=500$ against $H_a:\mu\ne500$ at $\alpha=0.05$.`,
            s: [R`Standard error: $\frac{10}{\sqrt{100}}=1$. $z=\frac{502-500}1=2$.`, R`Two-sided p-value: $2(0.0228)=0.0456$.`, R`$0.0456<0.05$, so reject $H_0$.`],
            a: R`There is evidence that the mean is not $500$ mL`,
            fig: fig.normal({ shade: [[-4, -2], [2, 4]] }),
          },
        ],
        traps: [
          R`A p-value is not the probability that $H_0$ is true.`,
          R`Failing to reject $H_0$ does not prove it. The data just isn't strong enough evidence against it.`,
          R`Round a required sample size **up**, always.`,
        ],
      },
      qs: [
        (r) => {
          const [c, z] = r.pick(ZS), q = r.pick([5, 6, 7, 8, 10]), n = q * q, s = r.int(3, 20), x = r.int(50, 200), m = (z * s) / q;
          return { q: R`A random sample of $${n}$ has mean $${x}$. The population standard deviation is $${s}$. Find a $${c}\%$ confidence interval for $\mu$, using $z^*=${z}$. (Two decimal places.)`, ...apm([x - m, x + m], 2, [x - z * Math.sqrt((s * s) / n), x + z * Math.sqrt((s * s) / n)]), labels: [tx("lower"), tx("upper")], hint: R`$\bar x\pm z^*\frac\sigma{\sqrt n}$.`, why: [R`Standard error: $\frac{${s}}{\sqrt{${n}}}=${n3(s / q, 4)}$.`, R`Margin of error: $${z}\cdot${n3(s / q, 4)}\approx${m.toFixed(2)}$.`, R`$${x}\pm${m.toFixed(2)}$ is $(${(x - m).toFixed(2)},\,${(x + m).toFixed(2)})$.`] };
        },
        (r) => {
          const n = r.pick([200, 400, 500, 800, 1000]), p = r.int(20, 80) / 100, k = Math.round(n * p), [c, z] = r.pick(ZS), se = Math.sqrt((p * (1 - p)) / n), m = z * se;
          return { lv: 2, q: R`In a random sample of $${n}$ voters, $${k}$ support a plan. Find a $${c}\%$ confidence interval for the proportion of all voters who support it, using $z^*=${z}$. (Three decimal places.)`, ...apm([p - m, p + m], 3, [k / n - (z * Math.sqrt(k * (n - k))) / n ** 1.5, k / n + (z * Math.sqrt(k * (n - k))) / n ** 1.5]), labels: [tx("lower"), tx("upper")], hint: R`$\hat p\pm z^*\sqrt{\frac{\hat p(1-\hat p)}n}$.`, why: [R`$\hat p=\frac{${k}}{${n}}=${p}$.`, R`Standard error: $\sqrt{\frac{${p}(${n3(1 - p, 2)})}{${n}}}\approx${se.toFixed(5)}$.`, R`Margin: $${z}(${se.toFixed(5)})\approx${m.toFixed(4)}$.`, R`The interval is about $(${(p - m).toFixed(3)},\,${(p + m).toFixed(3)})$.`] };
        },
        (r) => {
          let c, z, s, E, x; do { [c, z] = r.pick(ZS); s = r.int(5, 30); E = r.pick([1, 1.5, 2, 2.5, 3]); x = ((z * s) / E) ** 2; } while (x < 15 || x % 1 < 0.1 || x % 1 > 0.9); const n = Math.ceil(x);
          return { lv: 2, q: R`You want to estimate a mean to within $${E}$ with $${c}\%$ confidence. The population standard deviation is $${s}$. What is the smallest sample size that works? (Use $z^*=${z}$.)`, a: n, v: (() => { let m = 1; while ((z * s) / Math.sqrt(m) > E) m++; return m; })(), hint: R`Set the margin of error $z^*\frac\sigma{\sqrt n}$ equal to $${E}$ and solve for $n$.`, why: [R`$${z}\cdot\frac{${s}}{\sqrt n}\le${E}$ gives $\sqrt n\ge\frac{${z}\cdot${s}}{${E}}\approx${Math.sqrt(x).toFixed(3)}$.`, R`$n\ge${x.toFixed(2)}$.`, R`Round up, since rounding down would miss the target: $n=${n}$.`] };
        },
        (r) => {
          const a = r.int(20, 60), b = a + r.int(3, 9), [c] = r.pick(ZS), w = r.pick([["commute time of workers in a city", "minutes", "workers"], ["weight of packages at a depot", "kg", "packages"], ["age of visitors to a museum", "years", "visitors"]]);
          return { q: R`A $${c}\%$ confidence interval for the mean ${w[0]} is $(${a},${b})$ ${w[1]}. Which interpretation is correct?`, mc: [R`The method used gives intervals that contain the true mean about $${c}\%$ of the time`, R`$${c}\%$ of all ${w[2]} are between $${a}$ and $${b}$ ${w[1]}`, R`$${c}\%$ of all sample means are between $${a}$ and $${b}$ ${w[1]}`, R`The sample mean has a $${c}\%$ chance of being between $${a}$ and $${b}$`], hint: R`What is the interval trying to capture, and what varies from sample to sample?`, why: [R`The interval is about the **population mean**, not about individual ${w[2]}.`, R`The population mean is fixed and the interval varies from sample to sample. In the long run about $${c}\%$ of such intervals contain the mean.`, R`The sample mean is certainly in the interval: it is the center, $${(a + b) / 2}$.`] };
        },
        (r) => {
          const m = r.int(5, 60) * 10, k = r.int(0, 2), C = [R`less than`, R`more than`, R`different from`][k], S = ["<", ">", R`\ne`], th = r.pick([["A battery is advertised to last", "hours on average", "customer group"], ["A factory says its ropes hold", "kg on average", "safety inspector"], ["A label says cans contain", "g on average", "consumer group"]]), H = (a, b) => R`$H_0:${a}$ and $H_a:${b}$`;
          return { q: R`${th[0]} $${m}$ ${th[1]}. A ${th[2]} suspects that the true mean is ${C} this. Which hypotheses should they test?`, mc: [H(R`\mu=${m}`, R`\mu${S[k]}${m}`), H(R`\mu${S[k]}${m}`, R`\mu=${m}`), H(R`\bar x=${m}`, R`\bar x${S[k]}${m}`), H(R`\mu=${m}`, R`\mu${S[(k + 1) % 3]}${m}`)], hint: R`$H_0$ is the "nothing unusual" claim, with an equals sign. What you suspect goes in $H_a$.`, why: [R`Hypotheses are about the population mean $\mu$. We already know the sample mean $\bar x$, so there is nothing to test about it.`, R`$H_0$ is the stated value, $\mu=${m}$. The suspicion is $H_a:\mu${S[k]}${m}$.`] };
        },
        (r) => {
          const q = r.pick([5, 6, 8, 10]), n = q * q, se = r.pick([0.5, 1, 2]), s = q * se, m = r.int(40, 120), t = r.int(0, 2), z0 = r.int(5, 14) / 5, sg = t === 0 ? -1 : t === 1 ? 1 : r.pick([1, -1]), z = sg * z0, x = m + z * se, p = (t === 2 ? 2 : 1) * (1 - Phi(z0)), S = ["<", ">", R`\ne`][t];
          return { lv: 3, q: R`A random sample of $${n}$ has $\bar x=${n3(x, 2)}$. Given $\sigma=${s}$, test $H_0:\mu=${m}$ against $H_a:\mu${S}${m}$. Find the test statistic $z$ and the p-value (three decimal places).`, a: [n3(z, 2), p.toFixed(3)], labels: ["z", "p"], tol: 0.0015, v: near(z, ((x - m) * q) / s) && near(p, (t === 2 ? 2 : 1) * Phi2(-z0)), hint: R`$z=\frac{\bar x-\mu_0}{\sigma/\sqrt n}$.${t === 2 ? " Count both tails." : ""}`, why: [R`Standard error: $\frac{${s}}{\sqrt{${n}}}=${se}$. $z=\frac{${n3(x, 2)}-${m}}{${se}}=${n3(z, 2)}$.`, R`The area beyond $${n3(z, 2)}$ is about $${(1 - Phi(z0)).toFixed(4)}$.`, t === 2 ? R`$H_a$ is two-sided, so double it: $p\approx${p.toFixed(3)}$.` : R`$H_a$ is one-sided in that direction, so $p\approx${p.toFixed(3)}$.`], whyfig: fig.normal({ shade: t === 2 ? [[-4, -z0], [z0, 4]] : t === 1 ? [z0, 4] : [-4, -z0] }) };
        },
        (r) => {
          const al = r.pick([0.01, 0.05, 0.1]), p = r.pick([0.002, 0.004, 0.008, 0.02, 0.03, 0.04, 0.06, 0.08, 0.15, 0.22, 0.34]), rej = p < al, o = [R`Reject $H_0$. There is convincing evidence for $H_a$`, R`Fail to reject $H_0$. There is not convincing evidence for $H_a$`, R`Accept $H_0$. The data proves it is true`, R`Reject $H_0$. The probability that $H_0$ is true is $${p}$`];
          return { q: R`A test gives a p-value of $${p}$. At significance level $\alpha=${al}$, what should you conclude?`, mc: o, keep: true, ans: rej ? 0 : 1, hint: R`Compare the p-value with $\alpha$.`, why: [R`$${p}${rej ? "<" : ">"}${al}$, so ${rej ? "such a result would be surprising if $H_0$ were true: reject $H_0$" : "the result isn't surprising enough to reject $H_0$"}.`, R`A test never proves $H_0$, and the p-value is computed **assuming** $H_0$ is true, so it is not the probability of $H_0$.`] };
        },
        (r) => {
          const C = r.pick([[R`$H_0$: the water is safe. $H_a$: the water is not safe.`, "Saying the water is unsafe when it is safe", "Saying nothing is wrong when the water is unsafe"], [R`$H_0$: the patient is healthy. $H_a$: the patient has the disease.`, "Diagnosing the disease in a healthy patient", "Missing the disease in a patient who has it"], [R`$H_0$: the defendant is innocent. $H_a$: the defendant is guilty.`, "Convicting an innocent person", "Failing to convict a guilty person"], [R`$H_0$: the new drug is no better. $H_a$: the new drug is better.`, "Concluding that a drug is better when it isn't", "Failing to detect that a drug is better"], [R`$H_0$: the machine works properly. $H_a$: the machine is faulty.`, "Stopping a machine that works properly", "Leaving a faulty machine running"]]), k = r.bool();
          return { lv: 2, q: R`${C[0]} Which describes a **Type ${k ? "I" : "II"}** error?`, mc: [k ? C[1] : C[2], k ? C[2] : C[1], R`Rejecting $H_0$ when $H_a$ is true`, R`Failing to reject $H_0$ when $H_0$ is true`], hint: R`Type I: reject a true $H_0$. Type II: fail to reject a false $H_0$.`, why: [k ? R`A Type I error is rejecting $H_0$ when it is true.` : R`A Type II error is failing to reject $H_0$ when it is false.`, R`Here that is: ${(k ? C[1] : C[2]).toLowerCase()}.`, R`Rejecting a false $H_0$, or not rejecting a true one, is a correct decision and not an error.`] };
        },
        (r) => {
          const [n, t] = r.pick([[9, 2.306], [16, 2.131], [25, 2.064], [36, 2.03]]), q = Math.sqrt(n), s = r.int(2, 15), x = r.int(30, 99), m = (t * s) / q;
          return { lv: 2, q: R`A random sample of $${n}$ from a normal population has $\bar x=${x}$ and $s=${s}$. Find a $95\%$ confidence interval for $\mu$. For $${n - 1}$ degrees of freedom, $t^*=${t}$. (Two decimal places.)`, ...apm([x - m, x + m], 2, [x - t * Math.sqrt((s * s) / n), x + t * Math.sqrt((s * s) / n)]), labels: [tx("lower"), tx("upper")], hint: R`$\bar x\pm t^*\frac s{\sqrt n}$.`, why: [R`$\sigma$ is unknown, so we use $s$ and $t^*$ instead of $z^*$.`, R`Margin: $${t}\cdot\frac{${s}}{${q}}\approx${m.toFixed(2)}$.`, R`$${x}\pm${m.toFixed(2)}$ is $(${(x - m).toFixed(2)},\,${(x + m).toFixed(2)})$.`] };
        },
        (r) => {
          const a = 2 * r.int(5, 40), m = r.int(2, 9), k = r.pick([4, 9, 16]), b = a + 2 * m;
          return r.bool() ? { lv: 2, q: R`A confidence interval for a mean is $(${a},${b})$. Find the sample mean and the margin of error.`, a: [a + m, m], labels: [R`\bar x`, tx("margin")], v: [(a + b) / 2, (b - a) / 2], hint: R`The interval is centered at $\bar x$.`, why: [R`$\bar x=\frac{${a}+${b}}2=${a + m}$.`, R`The margin is half the width: $\frac{${b}-${a}}2=${m}$.`] }
            : { lv: 2, q: R`A $95\%$ confidence interval for a mean (known $\sigma$) has margin of error $${m * Math.sqrt(k)}$. What would it be with a sample $${k}$ times as large?`, a: m, v: (m * Math.sqrt(k)) / Math.sqrt(k), hint: R`The margin is $z^*\frac{\sigma}{\sqrt n}$.`, why: [R`Multiplying $n$ by $${k}$ multiplies $\sqrt n$ by $${Math.sqrt(k)}$.`, R`The margin is divided by $${Math.sqrt(k)}$: $\frac{${m * Math.sqrt(k)}}{${Math.sqrt(k)}}=${m}$.`] };
        },
      ],
    },
  });
})();
