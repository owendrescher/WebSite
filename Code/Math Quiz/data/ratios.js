/* Ratios and percents */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* ---------- helpers ---------- */
  const F = (n, d) => R`\frac{${n}}{${d}}`;
  const N = (x, k = 4) => f.num(x, k); // tidy decimal
  const m2 = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(2)); // money
  const gcd = f.gcd;
  const NAMES = ["Ana", "Ben", "Cleo", "Dev", "Ella", "Finn", "Gia", "Hugo", "Ivy", "Jack", "Kira", "Leo"];
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const opts = (right, wrongs, fmt) => { const seen = [right], o = [fmt(right)]; wrongs.forEach((w) => { if (!seen.some((s) => near(s, w)) && o.length < 4) { seen.push(w); o.push(fmt(w)); } }); return o; };
  /* equal boxes: rows of [name, count, label in each box, colour] */
  const boxes = (rows, w = 34) => {
    const it = [];
    rows.forEach(([nm, n, l, c], i) => { const y = 6 + i * 38; it.push(P.text(62, y + 15, nm, { anchor: "end", size: 13 })); for (let k = 0; k < n; k++) it.push(P.rect(70 + k * w, y, w, 28, { c: c || 1 + (i % 2), fill: true, w: 1.5 }), P.text(70 + k * w + w / 2, y + 15, l || "", { size: 12 })); });
    return fig.draw(Math.max(300, 80 + Math.max(...rows.map((r) => r[1])) * w), rows.length * 38 + 4, it, "Equal boxes: " + rows.map((r) => r[0] + " " + r[1]).join(", "));
  };
  /* percent bar: 0..max percent, marks [[percent, label above, label below]] */
  const pbar = (max, marks, fill) => {
    const X = (p) => 30 + (p / max) * 270, it = [P.rect(30, 26, 270, 26, { c: 0, w: 1.5 })];
    if (fill) it.push(P.rect(30, 26, X(fill) - 30, 26, { c: 1, fill: true, w: 1.5 }));
    marks.forEach(([p, a, b]) => it.push(P.line(X(p), 22, X(p), 56, { w: 1.5 }), P.text(X(p), 12, a, { c: 1, size: 13 }), P.text(X(p), 68, b, { size: 13 })));
    return fig.draw(330, 78, it, "Percent bar");
  };
  const grid100 = (p) => { const it = [], s = 14; for (let i = 0; i < 100; i++) it.push(P.rect(6 + Math.floor(i / 10) * s, 6 + (i % 10) * s, s, s, { c: 1, w: 1, fill: i < p })); return fig.draw(152, 152, it, "Hundred square with some squares shaded"); };
  const dotsTwo = (a, b) => { const it = [], n = a + b, per = Math.min(10, n); for (let i = 0; i < n; i++) { const x = 18 + (i % per) * 26, y = 18 + Math.floor(i / per) * 26; it.push(i < a ? P.circle(x, y, 9, { c: 1, fill: true, w: 2 }) : P.rect(x - 8, y - 8, 16, 16, { c: 2, fill: true, w: 2 })); } return fig.draw(Math.max(270, 36 + (per - 1) * 26), 36 + Math.floor((n - 1) / per) * 26, it, `${a} circles and ${b} squares`); };

  MQ.add("ratios", {
    /* ------------------------------------------------------------------ */
    ratio: {
      guide: {
        ideas: [
          R`A **ratio** compares amounts. If there are $6$ cats and $4$ dogs, the ratio of cats to dogs is $6:4$. Order matters.`,
          R`**Equivalent** ratios come from multiplying or dividing both sides by the same number: $6:4=3:2$.`,
          R`A ratio of $3:2$ means $3$ equal parts of one thing for every $2$ of the other. That is $5$ parts altogether.`,
          R`So the **fraction of the whole** comes from the total: with cats to dogs $3:2$, cats are $\frac35$ of the animals.`,
        ],
        approach: [
          R`Draw equal boxes: $3$ boxes for one thing, $2$ for the other.`,
          R`Work out what the number in the question stands for: all the boxes, one side, or the difference between the sides.`,
          R`Divide to find what **one box** is worth.`,
          R`Multiply by the number of boxes you want. Check that the parts add to the total.`,
        ],
        ex: {
          q: R`$40$ dollars are shared between Al and Bea in the ratio $3:5$. How much does each get?`,
          s: [R`There are $3+5=8$ equal boxes.`, R`One box is $40\div8=5$ dollars.`, R`Al gets $3\times5=15$ and Bea gets $5\times5=25$. Check: $15+25=40$.`],
          a: R`Al $15$ dollars, Bea $25$ dollars`,
        },
        traps: [
          R`$3:2$ and $2:3$ are different ratios. Follow the order of the words.`,
          R`In a $3:2$ ratio the first thing is $\frac35$ of the whole, **not** $\frac32$ or $\frac23$ of it.`,
          R`Adding the same number to both sides changes a ratio: $1:2$ is not $2:3$.`,
        ],
        fig: boxes([["Al", 3, "5"], ["Bea", 5, "5"]]),
        figcap: R`$40$ shared as $3:5$. Eight equal boxes of $5$.`,
      },
      qs: [
        (r) => {
          let a, b; do { const g = r.int(2, 4); a = g * r.int(1, 4); b = g * r.int(1, 4); } while (a === b || a + b > 24);
          const g = gcd(a, b);
          return {
            q: R`What is the ratio of circles to squares, in simplest form?`, a: [a / g, b / g], labels: [R`\text{circles}`, R`\text{squares}`], show: R`$${a / g}:${b / g}$`, fig: dotsTwo(a, b), v: (() => { for (let x = 1; ; x++) if (Number.isInteger((x * b) / a)) return [x, (x * b) / a]; })(),
            hint: R`Count each kind, then divide both numbers by the same thing.`,
            why: [R`There are $${a}$ circles and $${b}$ squares, so the ratio is $${a}:${b}$.`, R`Both numbers divide by $${g}$: $${a / g}:${b / g}$.`],
          };
        },
        (r) => {
          let a, b; do { a = r.int(2, 9); b = r.int(2, 9); } while (gcd(a, b) > 1); const k = r.int(3, 9), t = r.bool();
          return {
            q: R`Fill in the box: $${a}:${b}=${t ? R`${a * k}:\square` : R`\square:${b * k}`}$`, a: t ? b * k : a * k, v: t ? (a * k * b) / a : (b * k * a) / b,
            hint: R`What was $${t ? a : b}$ multiplied by to get $${t ? a * k : b * k}$?`,
            why: [R`$${t ? a : b}\times ${k}=${t ? a * k : b * k}$, so that side was multiplied by $${k}$.`, R`Multiply the other side by $${k}$ too: $${t ? b : a}\times ${k}=${t ? b * k : a * k}$.`],
          };
        },
        (r) => {
          let a, b; do { a = r.int(1, 7); b = r.int(1, 7); } while (gcd(a, b) > 1 || a === b);
          const c = r.pick([["cats to dogs", "pets in a show", "cats"], ["red to blue beads", "beads in a jar", "red"], ["wins to losses", "games a team played (no ties)", "wins"], ["adults to children", "people on a tour", "adults"]]);
          return {
            q: R`The ratio of ${c[0]} is $${a}:${b}$. What fraction of the ${c[1]} are ${c[2]}?`, a: f.fr(a, a + b), v: (a * 100) / (a * 100 + b * 100),
            hint: R`How many equal parts are there altogether?`,
            why: [R`$${a}:${b}$ means $${a}+${b}=${a + b}$ equal parts in all.`, R`$${a}$ of those parts are ${c[2]}, so the fraction is $${F(a, a + b)}$.`], whyfig: boxes([[c[2], a], ["other", b]]),
          };
        },
        (r) => {
          let a, b; do { a = r.int(1, 7); b = r.int(2, 8); } while (gcd(a, b) > 1 || a === b); const k = r.int(4, 15), T = (a + b) * k, [p, q] = r.sample(NAMES, 2);
          return {
            lv: 2, q: R`${T} dollars are shared between ${p} and ${q} in the ratio $${a}:${b}$. How many dollars does each get?`, a: [a * k, b * k], labels: [R`\text{${p}}`, R`\text{${q}}`], v: (() => { for (let x = 1; x < T; x++) if (x * b === (T - x) * a) return [x, T - x]; })(), fig: boxes([[p, a], [q, b]], 30),
            hint: R`How much is one box worth if all the boxes together make ${T}?`,
            why: [R`There are $${a}+${b}=${a + b}$ equal boxes.`, R`One box is $${T}\div ${a + b}=${k}$ dollars.`, R`${p}: $${a}\times ${k}=${a * k}$. ${q}: $${b}\times ${k}=${b * k}$.`],
          };
        },
        (r) => {
          let a, b; do { a = r.int(2, 7); b = r.int(2, 9); } while (gcd(a, b) > 1); const k = r.int(4, 14), all = r.bool();
          const c = r.pick([["flour to sugar", "grams of flour", "grams of sugar", "grams of the two together", 10], ["boys to girls", "boys", "girls", "children altogether", 1], ["fiction to non-fiction books", "fiction books", "non-fiction books", "books altogether", 1]]), u = c[4];
          return {
            lv: 2, q: R`The ratio of ${c[0]} is $${a}:${b}$. There are ${a * k * u} ${c[1]}. How many ${all ? c[3] : c[2]} are there?`, a: (all ? a + b : b) * k * u, v: (all ? 1 + b / a : b / a) * a * k * u,
            hint: R`The ${a * k * u} is only the first side of the ratio, not the total.`,
            why: [R`${a * k * u} is $${a}$ parts, so one part is $${a * k * u}\div ${a}=${k * u}$.`, all ? R`Altogether there are $${a}+${b}=${a + b}$ parts: $${a + b}\times ${k * u}=${(a + b) * k * u}$.` : R`The other side is $${b}$ parts: $${b}\times ${k * u}=${b * k * u}$.`],
          };
        },
        (r) => {
          let a, b; do { a = r.int(3, 9); b = r.int(1, 7); } while (gcd(a, b) > 1 || a <= b); const k = r.int(3, 12), d = (a - b) * k, [p, q] = r.sample(NAMES, 2);
          return {
            lv: 3, q: R`${p} and ${q} share some stickers in the ratio $${a}:${b}$. ${p} gets ${d} more than ${q}. How many stickers were shared altogether?`, a: (a + b) * k, v: (() => { for (let y = 1; ; y++) if ((y + d) * b === y * a) return 2 * y + d; })(),
            fig: boxes([[p, a], [q, b]], 26), hint: R`How many more boxes does ${p} have? Those boxes are worth ${d}.`,
            why: [R`${p} has $${a}-${b}=${a - b}$ more ${a - b === 1 ? "box" : "boxes"}, worth $${d}$ stickers.`, R`One box is $${d}\div ${a - b}=${k}$.`, R`There are $${a + b}$ boxes in all: $${a + b}\times ${k}=${(a + b) * k}$.`],
          };
        },
        (r) => {
          let a, b, c, d; do { a = r.int(2, 5); b = r.int(2, 6); c = r.int(2, 6); d = r.int(2, 7); } while (b === c || gcd(a, b) > 1 || gcd(c, d) > 1);
          const L = f.lcm(b, c), x = (a * L) / b, z = (d * L) / c, g = gcd(gcd(x, L), z);
          return {
            lv: 3, q: R`In a paint mix, red : blue is $${a}:${b}$ and blue : white is $${c}:${d}$. What is red : blue : white in the smallest whole numbers?`, a: [x / g, L / g, z / g], labels: [R`\text{red}`, R`\text{blue}`, R`\text{white}`], show: R`$${x / g}:${L / g}:${z / g}$`,
            v: (() => { for (let t = 1; ; t++) { const p = (a * t) / b, q = (d * t) / c; if (Number.isInteger(p) && Number.isInteger(q)) return [p, t, q]; } })(),
            hint: R`Blue is in both ratios. Make the blue number the same in each.`,
            why: [R`Blue is $${b}$ in one ratio and $${c}$ in the other. Both go into $${L}$.`, R`Red : blue $=${x}:${L}$ (times $${L / b}$), and blue : white $=${L}:${z}$ (times $${L / c}$).`, R`Join them: $${x}:${L}:${z}$.` + (g > 1 ? R` Divide by $${g}$.` : "")],
          };
        },
        (r) => {
          let a, b, c, d; do { a = r.int(2, 6); b = r.int(3, 9); c = r.int(2, 6); d = r.int(3, 9); } while (a * d === b * c || Math.abs(a / (a + b) - c / (c + d)) > 0.14 || a === c || b === d);
          const first = a * d > b * c, L = f.lcm(b, d);
          return {
            lv: 2, q: R`Jug A mixes $${a}$ cups of syrup with $${b}$ cups of water. Jug B mixes $${c}$ cups of syrup with $${d}$ cups of water. Which drink tastes stronger?`, mc: [R`Jug A`, R`Jug B`, R`They taste the same`], keep: true, ans: first ? 0 : 1, v: first === a / (a + b) > c / (c + d),
            hint: R`Make the amount of water the same in both, then compare the syrup.`,
            why: [R`Scale both to $${L}$ cups of water.`, R`A is $${a}:${b}=${(a * L) / b}:${L}$ and B is $${c}:${d}=${(c * L) / d}:${L}$.`, R`For the same water, jug ${first ? "A" : "B"} has more syrup, so it is stronger.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    rates: {
      guide: {
        ideas: [
          R`A **rate** compares two different units, such as miles and hours, or dollars and kilograms.`,
          R`A **unit rate** is the amount for **one**: $150$ miles in $3$ hours is $50$ miles per hour. "Per" means "for each one".`,
          R`Speed $=$ distance $\div$ time. So distance $=$ speed $\times$ time, and time $=$ distance $\div$ speed.`,
          R`**Average speed** is the total distance divided by the total time.`,
        ],
        approach: [
          R`Decide which thing you want "one" of. Divide by that number.`,
          R`Once you have the amount for one, multiply to get the amount for any number.`,
          R`To compare prices, find the cost of one unit for each choice.`,
          R`Make the units match first. $30$ minutes is $0.5$ hours, and $20$ minutes is $\frac13$ of an hour.`,
        ],
        ex: {
          q: R`A car goes $140$ miles in $2$ hours $20$ minutes. What is its average speed?`,
          s: [R`$2$ hours $20$ minutes is $2\frac13=\frac73$ hours.`, R`Speed $=140\div\frac73=140\times\frac37$.`, R`That is $60$ miles per hour.`],
          a: R`$60$ miles per hour`,
        },
        traps: [
          R`$2$ hours $30$ minutes is $2.5$ hours, not $2.3$.`,
          R`The average of two speeds is usually **not** the average speed for the trip. Use total distance and total time.`,
          R`Dollars per apple and apples per dollar are different. Check which one you worked out.`,
        ],
        fig: fig.plot({ x: [-0.5, 5], y: [0, 260], step: [1, 50], h: 200, fns: [{ f: (x) => 50 * x, from: 0 }], pts: [[1, 50, "1 h, 50 mi", { dx: 44, dy: 6 }], [3, 150, "3 h, 150 mi", { dx: 50, dy: 8 }]] }),
        figcap: R`A steady $50$ miles per hour. The height at $1$ hour is the unit rate.`,
      },
      qs: [
        (r) => {
          const c = r.pick([["A printer makes", "pages in", "minutes", "pages does it make per minute"], ["A tap fills", "liters in", "minutes", "liters flow per minute"], ["A machine packs", "boxes in", "hours", "boxes does it pack per hour"], ["A train goes", "miles in", "hours", "miles does it go per hour"]]), u = r.int(12, 65), t = r.int(3, 9);
          return {
            q: R`${c[0]} ${u * t} ${c[1]} ${t} ${c[2]}. How many ${c[3]}?`, a: u, v: (() => { let x = 0; while (x * t < u * t) x++; return x; })(),
            hint: R`You want the amount for **one**, so divide by the number of ${c[2]}.`,
            why: [R`"Per" means for one, so share the $${u * t}$ equally over the $${t}$ ${c[2]}.`, R`$${u * t}\div ${t}=${u}$.`],
          };
        },
        (r) => {
          const p = r.int(5, 28) * 25, a = r.pick([2, 4, 6, 8]), b = r.pick([3, 5, 7, 9, 11]), it = r.pick(["kg of rice", "tickets", "meters of cloth", "pounds of nuts"]);
          return {
            q: R`${a} ${it} cost ${m2((a * p) / 100)} dollars. At the same rate, how many dollars do ${b} ${it} cost?`, a: N((b * p) / 100, 2), v: ((a * p) / 100) * (b / a),
            hint: R`Find the cost of one first.`,
            why: [R`One costs $${m2((a * p) / 100)}\div ${a}=${m2(p / 100)}$ dollars.`, R`$${b}$ cost $${b}\times ${m2(p / 100)}=${m2((b * p) / 100)}$ dollars.`],
          };
        },
        (r) => {
          let a, b, p, q; do { a = r.int(3, 8); b = r.int(5, 15); p = r.int(30, 95); q = p + r.nz(-8, 8); } while (a >= b);
          const A = (a * p) / 100, B = (b * q) / 100, first = p < q, it = r.pick(["yogurts", "pens", "apples", "batteries"]);
          return {
            lv: 2, q: R`Pack A has ${a} ${it} for ${m2(A)} dollars. Pack B has ${b} ${it} for ${m2(B)} dollars. Which pack costs less per item?`, mc: ["Pack A", "Pack B", "They cost the same per item"], keep: true, ans: first ? 0 : 1, v: first === A * b < B * a,
            hint: R`Divide each price by the number of items in the pack.`,
            why: [R`Pack A: $${m2(A)}\div ${a}=${(p / 100).toFixed(2)}$ dollars each.`, R`Pack B: $${m2(B)}\div ${b}=${(q / 100).toFixed(2)}$ dollars each.`, R`Pack ${first ? "A" : "B"} is cheaper per item.`],
          };
        },
        (r) => {
          const u = r.pick([2, 3, 4, 5, 6, 8]), X = 6, c = r.pick([["hours worked", "dollars earned", "dollars per hour", 5], ["minutes", "liters in a tank", "liters per minute", 1], ["kilograms", "cost in dollars", "dollars per kilogram", 1]]), k = u * c[3], xs = r.sample([2, 3, 4, 5], 1)[0];
          return {
            q: R`The graph shows ${c[0]} (across) and ${c[1]} (up). What is the rate in ${c[2]}?`, a: k, v: ((k * xs) / xs),
            fig: fig.plot({ x: [-0.6, X], y: [0, k * X], step: [1, k * X <= 12 ? 2 : k * X <= 30 ? 5 : k * X <= 60 ? 10 : k * X <= 120 ? 20 : 50], h: 210, fns: [{ f: (x) => k * x, from: 0 }], pts: [[xs, k * xs, `(${xs}, ${k * xs})`, { dx: 34, dy: 8 }]] }),
            hint: R`Read the marked point. Then find the height for $1$ across.`,
            why: [R`At $${xs}$ across, the line is at height $${k * xs}$.`, R`For one, divide: $${k * xs}\div ${xs}=${k}$ ${c[2]}.`],
          };
        },
        (r) => {
          const s = r.pick([40, 45, 48, 50, 54, 60, 64, 72]), mins = r.pick([30, 15, 45, 20, 40, 10]), h = r.int(1, 3), T = h * 60 + mins, D = (s * T) / 60;
          if (!Number.isInteger(D)) return { q: R`A bus travels at a steady $${s}$ miles per hour for $${h}$ ${h === 1 ? "hour" : "hours"} and $30$ minutes. How many miles does it go?`, a: N(s * (h + 0.5)), v: (s * (h * 60 + 30)) / 60, lv: 2, hint: R`Write the time in hours only.`, why: [R`$30$ minutes is half an hour, so the time is $${h}.5$ hours.`, R`Distance $=$ speed $\times$ time $=${s}\times ${h}.5=${N(s * (h + 0.5))}$ miles.`] };
          const ask = r.bool();
          return ask ? {
            lv: 2, q: R`A bus travels at a steady $${s}$ miles per hour for $${h}$ ${h === 1 ? "hour" : "hours"} and $${mins}$ minutes. How many miles does it go?`, a: D, v: num.sum(() => s / 60, 1, T), hint: R`Write the time in hours only.`,
            why: [R`$${mins}$ minutes is $${f.frac(mins, 60)}$ of an hour, so the time is $${h}${f.frac(mins, 60)}=${f.frac(T, 60)}$ hours.`, R`Distance $=$ speed $\times$ time $=${s}\times ${f.frac(T, 60)}=${D}$ miles.`],
          } : {
            lv: 2, q: R`How many **minutes** does it take to drive $${D}$ miles at a steady $${s}$ miles per hour?`, a: T, v: (D / s) * 60, hint: R`Time = distance ÷ speed. That gives hours.`,
            why: [R`Time $=$ distance $\div$ speed $=${D}\div ${s}=${f.frac(D, s)}$ hours.`, R`In minutes: $${f.frac(D, s)}\times60=${T}$.`],
          };
        },
        (r) => {
          const t = r.int(0, 2), k = r.int(2, 9);
          if (t === 0) { const v = 18 * k; return { lv: 2, q: R`A car travels at $${v}$ km per hour. How many **meters per second** is that?`, a: 5 * k, v: (v * 1000) / 3600, hint: R`Change km to meters, and an hour to seconds.`, why: [R`$${v}$ km is $${v * 1000}$ meters, and $1$ hour is $60\times60=3600$ seconds.`, R`$${v * 1000}\div3600=${5 * k}$ meters per second.`] }; }
          if (t === 1) { const g = r.int(12, 48) * 5; return { lv: 2, q: R`A leaking tap drips $${g}$ mL every minute. How many **liters** does it waste in a day? ($1$ L $=1000$ mL)`, a: N((g * 1440) / 1000), v: num.sum(() => g / 1000, 1, 1440), hint: R`How many minutes are there in a day?`, why: [R`A day has $24\times60=1440$ minutes.`, R`$${g}\times1440=${g * 1440}$ mL.`, R`Divide by $1000$: $${N((g * 1440) / 1000)}$ liters.`] }; }
          const w = r.int(9, 20); return { lv: 2, q: R`A jogger covers $${w / 2}$ miles in $1$ hour at a steady pace. How many **minutes per mile** is that? Give an exact fraction or decimal.`, a: f.fr(120, w), v: 60 / (w / 2), hint: R`Minutes per mile means minutes ÷ miles.`, why: [R`$1$ hour is $60$ minutes, and we want the minutes for one mile.`, R`$60\div ${w / 2}=${f.frac(120, w)}$ minutes per mile.`] };
        },
        (r) => {
          let v1, v2, t1, t2, D, T; do { v1 = r.int(6, 14) * 5; v2 = r.int(6, 14) * 5; t1 = r.int(1, 4); t2 = r.int(1, 4); D = v1 * t1 + v2 * t2; T = t1 + t2; } while (v1 === v2 || t1 === t2 || (D * 10) % T);
          return {
            lv: 3, q: R`A truck drives $${t1}$ ${t1 === 1 ? "hour" : "hours"} at $${v1}$ miles per hour, then $${t2}$ ${t2 === 1 ? "hour" : "hours"} at $${v2}$ miles per hour. What is its average speed for the whole trip, in miles per hour?`, a: N(D / T), v: (num.sum(() => v1, 1, t1) + num.sum(() => v2, 1, t2)) / T,
            hint: R`It isn't the middle of the two speeds, because the times are different. Find the total distance.`,
            why: [R`Distances: $${v1}\times ${t1}=${v1 * t1}$ and $${v2}\times ${t2}=${v2 * t2}$, so $${D}$ miles in total.`, R`Total time: $${t1}+${t2}=${T}$ hours.`, R`Average speed: $${D}\div ${T}=${N(D / T)}$ miles per hour.`],
          };
        },
        (r) => {
          const [a, b] = r.pick([[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [6, 30], [20, 30], [12, 60], [20, 5], [8, 24], [30, 15]]), T = (a * b) / (a + b), V = f.lcm(a, b) * 10;
          return {
            lv: 3, q: R`Pump A fills a $${V}$-liter tank in $${a}$ minutes. Pump B fills the same tank in $${b}$ minutes. How many minutes do they take with both running?`, a: f.fr(a * b, a + b), v: V / (V / a + V / b),
            hint: R`How many liters does each pump add in one minute?`,
            why: [R`In one minute A adds $${V}\div ${a}=${V / a}$ liters and B adds $${V}\div ${b}=${V / b}$ liters.`, R`Together they add $${V / a + V / b}$ liters per minute.`, R`Time: $${V}\div ${V / a + V / b}=${f.frac(a * b, a + b)}$ minutes.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    proportion: {
      guide: {
        ideas: [
          R`A **proportion** says two ratios are equal: $\frac{3}{4}=\frac{x}{20}$.`,
          R`**Cross products** of equal fractions are equal: if $\frac ab=\frac cd$ then $a\times d=b\times c$.`,
          R`Two amounts are **proportional** when one is always the same number times the other. Double one and the other doubles. The graph is a straight line through $0$.`,
          R`Maps, scale drawings and shapes that are enlarged all use proportions.`,
          R`Some things go the other way: twice as many workers take **half** the time. Then workers $\times$ time stays the same.`,
        ],
        approach: [
          R`Ask first: if one amount doubles, does the other double? If so, use a proportion.`,
          R`Write two fractions with matching units on top and matching units on the bottom.`,
          R`If there is an easy multiplier, use it. If not, cross-multiply and divide.`,
          R`Put your answer back in and check both fractions are equal.`,
        ],
        ex: {
          q: R`Solve $\frac{6}{10}=\frac{9}{x}$.`,
          s: [R`Cross products are equal: $6\times x=10\times9=90$.`, R`Divide by $6$: $x=15$.`, R`Check: $\frac6{10}$ and $\frac9{15}$ are both $\frac35$.`],
          a: R`$x=15$`,
        },
        traps: [
          R`Keep the units in the same place. If the left side is $\frac{\text{cups}}{\text{people}}$, so is the right.`,
          R`Don't add the same amount to both. If $2$ cups serve $3$, then $4$ cups serve $6$, not $5$.`,
          R`A fixed starting fee breaks proportion: $5$ dollars plus $2$ per mile does not double when the miles double.`,
        ],
        fig: fig.shape({ w: 320, h: 170, pts: { A: [0, 0], B: [3, 0], C: [3, 2], D: [4.6, 0], E: [9.1, 0], F: [9.1, 3], G: [-0.4, 0], H: [9.8, 0] }, polys: ["ABC", "DEF"], sides: { AB: "6", DE: "9" }, hide: "ABCDEFGH", segs: [] }),
        figcap: R`Enlarging a shape multiplies every length by the same number, here $\frac96=1.5$.`,
      },
      qs: [
        (r) => {
          let a, b; do { a = r.int(2, 9); b = r.int(3, 12); } while (gcd(a, b) > 1); const k = r.int(3, 9), t = r.bool();
          return {
            q: R`Solve for $x$: $\dfrac{${a}}{${b}}=${t ? R`\dfrac{x}{${b * k}}` : R`\dfrac{${a * k}}{x}`}$`, a: t ? a * k : b * k, v: t ? (a / b) * (b * k) : (a * k) / (a / b),
            hint: R`What turns $${t ? b : a}$ into $${t ? b * k : a * k}$?`,
            why: [R`$${t ? b : a}$ was multiplied by $${k}$ to get $${t ? b * k : a * k}$.`, R`Do the same to the other number: $x=${t ? a : b}\times ${k}=${t ? a * k : b * k}$.`],
          };
        },
        (r) => {
          let a, b, c; do { a = r.int(4, 15); b = r.int(4, 15); c = r.int(4, 24); } while ((b * c) % a || c % a === 0 || b % a === 0 || a === b);
          return {
            q: R`Solve for $x$: $\dfrac{${a}}{${b}}=\dfrac{${c}}{x}$`, a: (b * c) / a, v: (() => { for (let x = 1; ; x++) if (a * x === b * c) return x; })(),
            hint: R`Multiply across the equals sign diagonally.`,
            why: [R`Cross products are equal: $${a}\times x=${b}\times ${c}=${b * c}$.`, R`Divide by $${a}$: $x=${b * c}\div ${a}=${(b * c) / a}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 7), xs = r.sample([1, 2, 3, 4, 5, 6, 7, 8], 3).sort((a, b) => a - b), c = r.int(1, 5), T = (g) => f.table(["x", "y"], xs.map((x) => [x, g(x)])).replace(/\$\$/g, "");
          const fs = [(x) => k * x, (x) => k * x + c, (x) => x * x + k - 1 + (xs.every((t) => t * t + k - 1 === k * t) ? 1 : 0), (x) => k * 9 - x], prop = (g) => xs.every((x) => near(g(x) / x, g(xs[0]) / xs[0]));
          return {
            lv: 2, q: R`In which table is $y$ proportional to $x$?`, mc: fs.map((g) => `$${T(g)}$`), v: prop(fs[0]) && !fs.slice(1).some(prop),
            hint: R`Work out $y\div x$ for every row. It must always be the same.`,
            why: [R`For each table, divide $y$ by $x$ in every row.`, R`Only one table gives the same answer every time: $${xs.map((x) => `${k * x}\\div ${x}=${k}`).join(",\\ ")}$.`, R`So $y=${k}x$ there. The others change from row to row.`],
          };
        },
        (r) => {
          const s = r.pick([5, 10, 15, 20, 25, 50]), c = r.int(1, 2), L = r.int(7, 38) / 2, back = r.bool(), D = (L * s) / c;
          return back ? {
            lv: 2, q: R`On a map, $${c}$ cm stands for $${s}$ km. Two towns are $${N(D)}$ km apart. How many cm apart are they on the map?`, a: N(L), v: D / (s / c), hint: R`How many groups of ${s} km are there?`,
            why: [R`Set up cm over km: $\frac{${c}}{${s}}=\frac{x}{${N(D)}}$.`, R`Cross-multiply: $${s}x=${N(c * D)}$.`, R`$x=${N(c * D)}\div ${s}=${N(L)}$ cm.`],
          } : {
            lv: 2, q: R`On a map, $${c}$ cm stands for $${s}$ km. Two towns are $${N(L)}$ cm apart on the map. How many km apart are they really?`, a: N(D), v: L * (s / c), hint: R`How many km does 1 cm stand for?`,
            why: [R`Set up cm over km: $\frac{${c}}{${s}}=\frac{${N(L)}}{x}$.`, R`Cross-multiply: $${c === 1 ? "" : c}x=${s}\times ${N(L)}=${N(s * L)}$.`, R`$x=${N(D)}$ km.`],
          };
        },
        (r) => {
          const a = r.int(3, 6), b = r.int(2, 5), [p, q] = r.pick([[2, 3], [3, 2], [4, 3], [5, 2], [3, 4], [5, 3]]), A = a * q, B = b * q, C = a * p, X = b * p, W = 4.2, ra = B / A, s2 = p / q;
          const w1 = s2 > 1 ? W / s2 : W, w2 = w1 * s2, g = 1.6;
          return {
            lv: 2, q: R`The two rectangles have the same shape but different sizes. Find $x$.`, a: X, v: B * (C / A),
            fig: fig.shape({ w: 340, h: 180, pts: { A: [0, 0], B: [w1, 0], C: [w1, w1 * ra], D: [0, w1 * ra], E: [w1 + g, 0], F: [w1 + g + w2, 0], G: [w1 + g + w2, w2 * ra], H: [w1 + g, w2 * ra], I: [-1, 0], J: [w1 + g + w2 + 1, 0] }, polys: ["ABCD", "EFGH"], sides: { AB: A, DA: B, EF: C, FG: "x" }, hide: "ABCDEFGHIJ" }),
            hint: R`What number multiplies $${A}$ to give $${C}$?`,
            why: [R`Matching sides are in the same ratio: $\frac{x}{${B}}=\frac{${C}}{${A}}$.`, R`$\frac{${C}}{${A}}=${f.frac(C, A)}$, so every length is multiplied by $${f.frac(C, A)}$.`, R`$x=${B}\times ${f.frac(C, A)}=${X}$.`],
          };
        },
        (r) => {
          let n, m, u; do { n = r.int(2, 8); m = r.int(5, 18); u = r.pick([50, 75, 100, 125, 150]); } while (n === m || m % n === 0); const it = r.pick(["flour", "rice", "pasta", "sugar"]), G = n * u, back = r.bool(0.4);
          return back ? {
            lv: 2, q: R`A recipe for $${n}$ people uses $${G}$ g of ${it}. How many people can you serve with $${m * u}$ g?`, a: m, v: (m * u * n) / G, hint: R`Put grams on top and people on the bottom of both fractions.`,
            why: [R`$\frac{${G}}{${n}}=\frac{${m * u}}{x}$, with grams over people.`, R`Cross-multiply: $${G}x=${n}\times ${m * u}=${n * m * u}$.`, R`$x=${n * m * u}\div ${G}=${m}$ people.`],
          } : {
            lv: 2, q: R`A recipe for $${n}$ people uses $${G}$ g of ${it}. How many grams are needed for $${m}$ people?`, a: m * u, v: (G * m) / n, hint: R`Put grams on top and people on the bottom of both fractions.`,
            why: [R`$\frac{${G}}{${n}}=\frac{x}{${m}}$, with grams over people.`, R`Cross-multiply: $${n}x=${G}\times ${m}=${G * m}$.`, R`$x=${G * m}\div ${n}=${m * u}$ g.`],
          };
        },
        (r) => {
          let a, b, c, d, x; do { b = r.int(3, 9); d = r.int(2, 9); c = r.int(2, 9); a = r.int(1, 9); x = (b * c) / d - a; } while (!Number.isInteger(x) || x < 1 || b === d || c % d === 0 || gcd(c, d) > 1);
          return {
            lv: 3, q: R`Solve for $x$: $\dfrac{x+${a}}{${b}}=\dfrac{${c}}{${d}}$`, a: x, v: (() => { for (let t = 0; ; t++) if (near((t + a) / b, c / d)) return t; })(),
            hint: R`Cross-multiply, keeping $x+${a}$ together in parentheses.`,
            why: [R`Cross-multiply: $${d}(x+${a})=${b}\times ${c}=${b * c}$.`, R`Divide by $${d}$: $x+${a}=${(b * c) / d}$.`, R`Subtract $${a}$: $x=${x}$.`],
          };
        },
        (r) => {
          let a, t, b; do { a = r.int(3, 10); t = r.int(4, 18); b = r.int(2, 12); } while ((a * t) % b || b === a); const ans = (a * t) / b, c = r.pick([["painters", "paint a school", "days", "painter-days"], ["pumps", "empty a pool", "hours", "pump-hours"], ["machines", "fill an order", "hours", "machine-hours"]]);
          return {
            lv: 3, q: R`${a} ${c[0]} ${c[1]} in ${t} ${c[2]}. Working at the same rate, how many ${c[2]} would ${b} ${c[0]} take?`, a: ans, v: 1 / ((b * 1) / (a * t)),
            hint: R`Will ${b > a ? "more" : "fewer"} ${c[0]} take more time or less?`,
            why: [R`${b > a ? "More" : "Fewer"} ${c[0]} take ${b > a ? "less" : "more"} time, so this is **not** an ordinary proportion.`, R`The whole job is $${a}\times ${t}=${a * t}$ ${c[3]} of work, and that total stays the same.`, R`Shared among $${b}$: $${a * t}\div ${b}=${ans}$ ${c[2]}.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    percent: {
      guide: {
        ideas: [
          R`**Percent** means "out of $100$": $35\%=\frac{35}{100}=0.35$.`,
          R`To go from percent to decimal, divide by $100$. To go back, multiply by $100$: $0.08=8\%$ and $1.5=150\%$.`,
          R`"$p\%$ **of** a number" means multiply: $20\%$ of $60$ is $0.20\times60=12$.`,
          R`Everything is one statement: **part = percent × whole**. The whole is the amount after the word "of".`,
        ],
        approach: [
          R`Find the whole (after "of"), the percent, and the part. One of them is missing.`,
          R`**Part missing:** change the percent to a decimal and multiply.`,
          R`**Percent missing:** work out part $\div$ whole, then multiply by $100$.`,
          R`**Whole missing:** divide the part by the percent written as a decimal.`,
          R`In your head, use $10\%$ (divide by $10$) and $1\%$ (divide by $100$) and build from those.`,
        ],
        ex: [
          { q: R`$18$ is what percent of $24$?`, s: [R`The whole is $24$ and the part is $18$.`, R`$18\div24=0.75$.`, R`$0.75\times100=75$.`], a: R`$75\%$` },
          { q: R`$21$ is $30\%$ of what number?`, s: [R`The whole is missing: $21=0.30\times\text{whole}$.`, R`Whole $=21\div0.30=70$.`], a: R`$70$` },
        ],
        traps: [
          R`$5\%$ is $0.05$, not $0.5$.`,
          R`Percents bigger than $100\%$ are fine. They just mean more than the whole.`,
          R`Percents of different wholes can't simply be added.`,
        ],
        fig: pbar(100, [[0, "0%", "0"], [30, "30%", "21"], [100, "100%", "70"]], 30),
        figcap: R`$30\%$ of $70$ is $21$. Percents above, amounts below.`,
      },
      qs: [
        (r) => {
          const t = r.int(0, 2);
          if (t === 0) { const p = r.int(11, 89); return { q: R`What percent of the large square is shaded?`, a: p, v: (p / 100) * 100, fig: grid100(p), hint: R`Each full column has $10$ small squares, and there are $100$ in all.`, why: [R`There ${p < 20 ? "is" : "are"} $${Math.floor(p / 10)}$ full ${p < 20 ? "column" : "columns"} of $10$${p % 10 ? R` and $${p % 10}$ more` : ""}: $${p}$ small squares.`, R`$${p}$ out of $100$ is $${p}\%$.`] }; }
          if (t === 1) { const [n, d] = r.pick([[3, 4], [2, 5], [7, 10], [9, 20], [3, 5], [11, 25], [13, 20], [7, 50], [1, 8], [3, 8], [6, 25], [5, 4], [7, 5]]), p = (n * 100) / d; return { q: R`Write $${F(n, d)}$ as a percent.`, a: N(p), show: R`$${N(p)}\%$`, v: n / d / 0.01, hint: R`What is $${F(n, d)}$ of $100$?`, why: [R`Percent means out of $100$, so work out $${F(n, d)}\times100$.`, R`$${n}\times100\div ${d}=${n * 100}\div ${d}=${N(p)}$, so it is $${N(p)}\%$.`] }; }
          const k = r.pick([r.int(1, 9), r.int(101, 250), r.int(11, 99) / 10]); return { q: R`Write $${N(k / 100)}$ as a percent.`, a: N(k), show: R`$${N(k)}\%$`, v: (k / 100) * 100, hint: R`Multiply by $100$.`, why: [R`To change a decimal to a percent, multiply by $100$. The point moves two places right.`, R`$${N(k / 100)}\times100=${N(k)}$, so it is $${N(k)}\%$.`] };
        },
        (r) => {
          const p = r.pick([5, 15, 20, 25, 30, 35, 40, 60, 65, 75, 80, 85]), w = r.int(3, 24) * 20, t = Math.floor(p / 10), h = p % 10;
          return {
            q: R`What is $${p}\%$ of $${w}$?`, a: (p * w) / 100, v: num.sum(() => w / 100, 1, p),
            hint: R`Start with $10\%$ of $${w}$, which is $${w / 10}$.`,
            why: [R`$${p}\%$ is $${N(p / 100)}$, and "of" means multiply.`, R`$${N(p / 100)}\times ${w}=${(p * w) / 100}$.`, t ? R`Check with $10\%=${w / 10}$: $${t}\times ${w / 10}${h ? `+${w / 20}` : ""}=${(p * w) / 100}$.` : R`Check: half of $10\%$ is half of $${w / 10}$, which is $${w / 20}$.`],
            whyfig: pbar(100, [[0, "0%", "0"], [p, p + "%", (p * w) / 100], [100, "100%", w]], p),
          };
        },
        (r) => {
          let w, p; do { w = r.pick([20, 25, 40, 50, 60, 75, 80, 120, 150, 160, 200, 250]); p = r.int(2, 19) * 5; } while ((w * p) % 100 || w === 100); const a = (w * p) / 100;
          const c = r.pick([[`${a} is what percent of ${w}?`, ""], [`You got ${a} out of ${w} on a test. What percent is that?`, ""], [`${a} of the ${w} seats on a train are taken. What percent of the seats are taken?`, ""]]);
          return {
            q: c[0], a: p, show: R`$${p}\%$`, v: (a * 100) / w,
            hint: R`Divide the part by the whole. Which number is the whole?`,
            why: [R`The whole is $${w}$ and the part is $${a}$.`, R`$${a}\div ${w}=${N(a / w)}$.`, R`Multiply by $100$: $${p}\%$.`],
          };
        },
        (r) => {
          let w, p; do { w = r.int(3, 40) * 10; p = r.pick([5, 15, 20, 25, 30, 35, 40, 45, 60, 70, 80, 90, 125, 150]); } while ((w * p) % 100); const a = (w * p) / 100;
          return {
            lv: 2, q: R`$${a}$ is $${p}\%$ of what number?`, a: w, v: (() => { for (let x = 1; ; x++) if (x * p === a * 100) return x; })(),
            hint: R`The number you want is the whole. It should be ${p > 100 ? "smaller" : "bigger"} than $${a}$.`,
            why: [R`$${a}=${N(p / 100)}\times\text{whole}$.`, R`So the whole is $${a}\div ${N(p / 100)}=${w}$.`, R`Check: $${N(p / 100)}\times ${w}=${a}$.`],
            whyfig: pbar(Math.max(100, p), [[0, "0%", "0"], [p, p + "%", a], [100, "100%", w]], p),
          };
        },
        (r) => {
          const p = r.pick([0.5, 1.5, 2.5, 3.5, 4.5, 7.5, 12.5, 110, 120, 135, 150, 175, 225, 250]), w = r.int(2, 18) * 40, a = (p * w) / 100;
          return {
            lv: 2, q: R`What is $${p}\%$ of $${w}$?`, a: N(a), v: (w / 1000) * (p * 10),
            hint: p > 100 ? R`It must be more than $${w}$, because $${p}\%$ is more than the whole.` : R`$1\%$ of $${w}$ is $${N(w / 100)}$.`,
            why: [R`Divide by $100$ to make a decimal: $${p}\%=${N(p / 100)}$.`, R`$${N(p / 100)}\times ${w}=${N(a)}$.`, p > 100 ? R`That is more than $${w}$, as it should be.` : R`Check: $1\%$ is $${N(w / 100)}$, and $${p}\times ${N(w / 100)}=${N(a)}$.`],
          };
        },
        (r) => {
          let T, p, q; do { T = r.int(6, 30) * 20; p = r.int(3, 11) * 5; q = r.int(2, 7) * 5; } while (p + q > 90 || (T * p) % 100 || (T * q) % 100);
          const c = r.pick([["students", "walk to school", "take the bus", "come by car"], ["books in a library", "are novels", "are biographies", "are about science"], ["trees in a park", "are oaks", "are pines", "are birches"]]), l = 100 - p - q;
          return {
            lv: 2, q: R`There are ${T} ${c[0]}. $${p}\%$ ${c[1]}, $${q}\%$ ${c[2]}, and the rest ${c[3]}. How many ${c[3]}?`, a: (T * l) / 100, v: T - (T * p) / 100 - (T * q) / 100,
            hint: R`What percent is "the rest"?`,
            why: [R`All the percents add to $100\%$, so the rest is $100-${p}-${q}=${l}\%$.`, R`$${l}\%$ of $${T}$ is $${N(l / 100)}\times ${T}=${(T * l) / 100}$.`],
          };
        },
        (r) => {
          const p = r.pick([20, 25, 40, 50, 60, 75, 80]), q = r.pick([10, 20, 30, 40, 50, 60, 70, 90].filter((x) => x !== p)), T = r.int(2, 9) * 200, a = (T * p) / 100, b = (a * q) / 100, pc = (p * q) / 100, ask = r.bool();
          return {
            lv: 3, q: R`A town has ${T} voters. $${p}\%$ of them voted, and $${q}\%$ **of those who voted** chose the new park. ${ask ? "How many voters chose the park?" : "What percent of **all** the voters chose the park?"}`, a: ask ? N(b) : N(pc), ...(ask ? {} : { show: R`$${N(pc)}\%$` }), v: ask ? (T / 10000) * p * q : (b / T) * 100,
            hint: R`The $${q}\%$ is of a smaller group. Find that group first.`,
            why: [R`Voted: $${N(p / 100)}\times ${T}=${a}$.`, R`Chose the park: $${N(q / 100)}\times ${a}=${N(b)}$.`, ask ? R`So $${N(b)}$ voters chose it.` : R`As a percent of everyone: $${N(b)}\div ${T}=${N(b / T)}$, which is $${N(pc)}\%$.`],
          };
        },
        (r) => {
          let T, p; do { T = r.int(8, 40) * 5; p = r.pick([15, 20, 30, 35, 40, 45, 60, 65]); } while ((T * p) % 100); const left = (T * (100 - p)) / 100, nm = r.pick(NAMES);
          return {
            lv: 3, q: R`${nm} has read $${p}\%$ of a book. There are ${left} pages left to read. How many pages does the book have?`, a: T, v: (() => { for (let x = 1; ; x++) if (near(x - (x * p) / 100, left)) return x; })(),
            hint: R`The ${left} pages are not $${p}\%$ of the book. What percent are they?`,
            why: [R`The unread part is $100-${p}=${100 - p}\%$ of the book.`, R`So $${left}=${N((100 - p) / 100)}\times\text{whole}$.`, R`Whole $=${left}\div ${N((100 - p) / 100)}=${T}$ pages.`],
            whyfig: pbar(100, [[0, "0%", "0"], [p, p + "%", ""], [100, "100%", "?"]], p),
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    change: {
      guide: {
        ideas: [
          R`**Percent change** $=\dfrac{\text{change}}{\text{original}}\times100$. The original is always the starting value.`,
          R`Going **up** $20\%$ leaves you with $120\%$, so multiply by $1.20$.`,
          R`Going **down** $20\%$ leaves you with $80\%$, so multiply by $0.80$.`,
          R`For several changes in a row, multiply the multipliers. For example $+10\%$ then $+10\%$ is $1.1\times1.1=1.21$, which is $+21\%$.`,
        ],
        approach: [
          R`Find the original value. Percents of change are always of that.`,
          R`**New value:** original $\times$ multiplier.`,
          R`**Percent change:** subtract to find the change, divide by the original, times $100$.`,
          R`**Original value:** new value $\div$ multiplier.`,
        ],
        ex: [
          { q: R`A price rises from $80$ to $92$ dollars. What is the percent increase?`, s: [R`The change is $92-80=12$.`, R`Divide by the original: $12\div80=0.15$.`], a: R`$15\%$ increase` },
          { q: R`After a $25\%$ discount a coat costs $60$ dollars. What did it cost before?`, s: [R`$25\%$ off leaves $75\%$, so original $\times0.75=60$.`, R`Original $=60\div0.75=80$.`], a: R`$80$ dollars` },
        ],
        traps: [
          R`Divide by the **original**, not the new value.`,
          R`Up $20\%$ then down $20\%$ does not bring you back: $1.2\times0.8=0.96$, which is a $4\%$ loss.`,
          R`To undo a $25\%$ discount, don't add $25\%$ of the sale price. Divide by $0.75$.`,
        ],
        fig: pbar(120, [[0, "0%", "0"], [100, "100%", "50"], [120, "120%", "60"]], 120),
        figcap: R`$50$ increased by $20\%$ is $120\%$ of $50$, which is $60$.`,
      },
      qs: [
        (r) => {
          let w, p; do { w = r.int(3, 40) * 10; p = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 60]); } while ((w * p) % 100); const up = r.bool(), d = (w * p) / 100, n = up ? w + d : w - d;
          return {
            q: R`${up ? "Increase" : "Decrease"} $${w}$ by $${p}\%$.`, a: n, v: w * (up ? 1 + p / 100 : 1 - p / 100),
            hint: R`Find $${p}\%$ of $${w}$, then ${up ? "add it on" : "take it off"}.`,
            why: [R`$${p}\%$ of $${w}$ is $${N(p / 100)}\times ${w}=${d}$.`, R`${up ? "Add" : "Subtract"}: $${w}${up ? "+" : "-"}${d}=${n}$.`, R`In one step: $${w}\times ${N(up ? 1 + p / 100 : 1 - p / 100)}=${n}$.`],
          };
        },
        (r) => {
          const p = r.pick([3, 4, 6, 7, 8, 12, 15, 18, 22, 35, 45, 2.5, 7.5]), up = r.bool(), a = up ? 1 + p / 100 : 1 - p / 100;
          return {
            q: R`Which single number do you multiply by to ${up ? "increase" : "decrease"} an amount by $${p}\%$?`, a: N(a), v: (up ? 100 + p : 100 - p) / 100,
            hint: R`What percent of the original do you end up with?`,
            why: [R`You end with $100\%${up ? "+" : "-"}${p}\%=${N(up ? 100 + p : 100 - p)}\%$ of the original.`, R`As a decimal that is $${N(a)}$.`],
          };
        },
        (r) => {
          let w, p; do { w = r.int(4, 40) * 5; p = r.pick([5, 10, 15, 20, 25, 30, 40, 60, 75]); } while ((w * p) % 100); const up = r.bool(), d = (w * p) / 100, n = up ? w + d : w - d;
          const c = r.pick([["The price of a bag", "dollars"], ["A club's membership", "people"], ["A plant's height", "cm", 1]]), U = c[2] ? true : up, M = U ? w + d : n;
          return {
            lv: 2, q: R`${c[0]} goes from ${w} to ${M} ${c[1]}. What is the percent ${U ? "increase" : "decrease"}?`, a: p, show: R`$${p}\%$`, v: Math.abs(M / w - 1) * 100, fig: fig.bars(["before", "after"], [w, M], { w: 230, h: 150 }),
            hint: R`Find the change, then compare it with the starting value.`,
            why: [R`The change is $${Math.max(w, M)}-${Math.min(w, M)}=${d}$.`, R`Divide by the starting value: $${d}\div ${w}=${N(d / w)}$.`, R`That is a $${p}\%$ ${U ? "increase" : "decrease"}.`],
          };
        },
        (r) => {
          let w, p; do { w = r.int(4, 48) * 5; p = r.pick([10, 15, 20, 25, 30, 35, 40, 60]); } while ((w * p) % 100); const up = r.bool(0.4), n = up ? w + (w * p) / 100 : w - (w * p) / 100, m = N(up ? 1 + p / 100 : 1 - p / 100), it = r.pick(["jacket", "lamp", "bike helmet", "rug"]);
          return {
            lv: 2, q: up ? R`Rent went up by $${p}\%$ and is now ${n * 10} dollars a month. What was it before, in dollars?` : R`A ${it} is $${p}\%$ off. The sale price is ${n} dollars. What was the original price, in dollars?`, a: up ? w * 10 : w, v: (() => { const t = up ? n * 10 : n; for (let x = 1; ; x++) if (near(x + ((up ? 1 : -1) * x * p) / 100, t)) return x; })(),
            hint: R`The given price is $${up ? 100 + p : 100 - p}\%$ of the one you want.`,
            why: [R`${up ? "After the rise" : "After the discount"} the price is $${up ? 100 + p : 100 - p}\%$ of the original, so original $\times ${m}=${up ? n * 10 : n}$.`, R`Original $=${up ? n * 10 : n}\div ${m}=${up ? w * 10 : w}$ dollars.`, R`Check: $${up ? w * 10 : w}\times ${m}=${up ? n * 10 : n}$.`],
          };
        },
        (r) => {
          const a = r.pick([10, 20, 25, 30, 40, 50]), b = r.pick([10, 20, 30, 40, 50]), s1 = r.bool() ? 1 : -1, s2 = r.bool() ? 1 : -1, m1 = 1 + (s1 * a) / 100, m2_ = 1 + (s2 * b) / 100, m = m1 * m2_, w = 200, net = Math.round((m - 1) * 1e6) / 1e4;
          if (Math.abs(net) < 1e-9) { const p = r.pick([10, 20, 30, 40, 50]), L = (p * p) / 100; return { lv: 3, q: R`A share price rises $${p}\%$ one week and falls $${p}\%$ the next. Compared with the start, by what percent is it **lower**?`, a: N(L), show: R`$${N(L)}\%$`, v: (1 - (1 + p / 100) * (1 - p / 100)) * 100, hint: R`Try it with a starting price of $100$.`, why: [R`Start at $100$. After the rise it is $${100 + p}$.`, R`The fall is $${p}\%$ of $${100 + p}$, which is $${N((p * (100 + p)) / 100)}$, leaving $${N(100 - L)}$.`, R`So it is $${N(L)}\%$ lower.`] }; }
          return {
            lv: 3, q: R`A price ${s1 > 0 ? "rises" : "falls"} by $${a}\%$, and then the new price ${s2 > 0 ? "rises" : "falls"} by $${b}\%$. What is the overall percent change? Use a minus sign for a fall.`, a: N(net), show: R`$${N(net)}\%$`, v: (((w * (100 + s1 * a)) / 100) * (100 + s2 * b) / 100 - w) / (w / 100),
            hint: R`The second percent is of the new price. Multiply the two multipliers.`,
            why: [R`The multipliers are $${N(m1)}$ and $${N(m2_)}$.`, R`Multiply them: $${N(m1)}\times ${N(m2_)}=${N(m)}$.`, R`$${N(m)}$ means $${N(m * 100)}\%$ of the start, a change of $${N(net)}\%$. (Just ${s1 === s2 ? "adding" : "combining"} $${s1 * a}$ and $${s2 * b}$ would be wrong.)`],
          };
        },
        (r) => {
          const p = r.pick([10, 20, 25, 30, 40, 50]), w = r.int(2, 9) * 100, after = w * (1 + p / 100) * (1 - p / 100), nm = r.pick(NAMES);
          return {
            lv: 2, q: R`A shop raises a ${w}-dollar price by $${p}\%$. Later it takes $${p}\%$ off the raised price. What is the final price?`, mc: opts(after, [w, w * (1 + p / 100), w * (1 - p / 100), w * (1 + (p * p) / 10000)], (x) => R`$${N(x)}$ dollars`), v: near(after, w - (w * p * p) / 10000),
            hint: R`The second $${p}\%$ is of a bigger number than the first.`,
            why: [R`After the rise: $${w}\times ${N(1 + p / 100)}=${N(w * (1 + p / 100))}$.`, R`$${p}\%$ of that is $${N((w * (1 + p / 100) * p) / 100)}$, which is more than was added.`, R`$${N(w * (1 + p / 100))}-${N((w * (1 + p / 100) * p) / 100)}=${N(after)}$ dollars, lower than at the start.`],
          };
        },
        (r) => {
          const n = r.int(2, 3), w = r.pick(n === 2 ? [200, 400, 500, 800, 1000, 2000] : [1000, 2000, 3000, 5000]), p = r.pick([10, 20, 50]), up = r.bool(), m = 1 + ((up ? 1 : -1) * p) / 100, c = up ? ["A colony of", "bacteria grows by", "How many bacteria are there"] : ["A lake holds", "fish. Each year the number falls by", "How many fish are there"]; let cur = w; const st = []; for (let i = 0; i < n; i++) { const nx = Math.round(cur * m * 1e6) / 1e6; st.push(R`After ${up ? "hour" : "year"} $${i + 1}$: $${N(cur)}\times ${N(m)}=${N(nx)}$.`); cur = nx; }
          return {
            lv: 3, q: R`${c[0]} ${w} ${c[1]} $${p}\%$${up ? " every hour" : ""}. ${c[2]} after $${n}$ ${up ? "hours" : "years"}?`, a: cur, v: num.sum((k) => f.binom(n, k) * w * (m - 1) ** k, 0, n),
            hint: R`Each change is worked out on the new amount, not on ${w}.`,
            why: [R`Each ${up ? "hour" : "year"} the number is multiplied by $${N(m)}$.`, ...st],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    interest: {
      guide: {
        ideas: [
          R`**Simple interest** is $I=P\times r\times t$: the starting amount (principal), times the yearly rate as a decimal, times the number of years.`,
          R`The total owed or saved is $P+I$.`,
          R`**Sales tax** and **tips** are percents added to a price. **Discounts** are taken off. **Commission** is a percent of sales paid to the seller.`,
          R`Adding $8\%$ tax is the same as multiplying by $1.08$.`,
        ],
        approach: [
          R`Change the percent to a decimal, and the time to years. $9$ months is $\frac9{12}$ of a year.`,
          R`Put what you know into $I=Prt$, or find the percent of the price.`,
          R`Check what is asked: just the interest or tax, or the total including it?`,
          R`Do discounts before tax unless you are told otherwise.`,
        ],
        ex: [
          { q: R`$600$ dollars earns $4\%$ simple interest a year. What is the total after $3$ years?`, s: [R`$I=600\times0.04\times3=72$.`, R`Total: $600+72=672$.`], a: R`$672$ dollars` },
          { q: R`A bill is $45$ dollars. You add a $20\%$ tip and split it between $3$ people. How much each?`, s: [R`Tip: $0.20\times45=9$. Total $54$.`, R`$54\div3=18$.`], a: R`$18$ dollars` },
        ],
        traps: [
          R`$5\%$ goes into the formula as $0.05$, not $5$.`,
          R`Time is in **years**. $6$ months is $0.5$, not $6$.`,
          R`If a price **includes** $10\%$ tax, divide by $1.10$ to find the price before tax. Don't take $10\%$ off.`,
        ],
        fig: fig.plot({ x: [-0.5, 5], y: [0, 800], step: [1, 200], h: 190, fns: [{ f: (x) => 600 + 24 * x, label: "total", at: 4, from: 0 }, { f: () => 600, dash: true, c: 0, from: 0 }], pts: [[3, 672, "672"]] }),
        figcap: R`$600$ dollars at $4\%$ simple interest grows by the same $24$ dollars every year.`,
      },
      qs: [
        (r) => {
          const P0 = r.int(2, 24) * 100, p = r.int(2, 9), t = r.int(2, 6), I = (P0 * p * t) / 100, tot = r.bool();
          return {
            q: R`You put ${P0} dollars in an account that pays $${p}\%$ simple interest a year. ${tot ? `How many dollars are in the account after ${t} years` : `How many dollars of interest do you earn in ${t} years`}?`, a: tot ? P0 + I : I, v: (tot ? P0 : 0) + num.sum(() => (P0 * p) / 100, 1, t),
            hint: R`How much interest is earned in one year?`,
            why: [R`One year's interest is $${p}\%$ of $${P0}$: $${N(p / 100)}\times ${P0}=${(P0 * p) / 100}$.`, R`For $${t}$ years: $${t}\times ${(P0 * p) / 100}=${I}$ dollars of interest.`, ...(tot ? [R`Add the starting amount: $${P0}+${I}=${P0 + I}$ dollars.`] : [])],
          };
        },
        (r) => {
          const w = r.int(8, 60) * 5, p = r.pick([4, 5, 6, 7, 8, 9, 10]), x = (w * p) / 100, it = r.pick(["desk", "phone", "coat", "guitar"]);
          return {
            q: R`A ${it} costs ${w} dollars before tax. Sales tax is $${p}\%$. What is the total price in dollars?`, a: N(w + x, 2), v: w * (1 + p / 100),
            hint: R`Find the tax first.`,
            why: [R`Tax: $${N(p / 100)}\times ${w}=${m2(x)}$ dollars.`, R`Total: $${w}+${m2(x)}=${m2(w + x)}$ dollars.`],
          };
        },
        (r) => {
          let b, p, n, T; do { b = r.int(6, 40) * 5; p = r.pick([10, 15, 18, 20, 25]); n = r.int(2, 6); T = b * (100 + p); } while (T % n);
          const tip = (b * p) / 100;
          return {
            lv: 2, q: R`A restaurant bill is ${b} dollars. ${n} friends add a $${p}\%$ tip and split the total equally. How many dollars does each pay?`, a: N(T / n / 100, 2), v: (b / n) * (1 + p / 100),
            hint: R`Work out the tip, add it on, then share.`,
            why: [R`Tip: $${N(p / 100)}\times ${b}=${m2(tip)}$ dollars.`, R`Total: $${b}+${m2(tip)}=${m2(b + tip)}$ dollars.`, R`Each pays $${m2(b + tip)}\div ${n}=${m2((b + tip) / n)}$ dollars.`],
          };
        },
        (r) => {
          const P0 = r.int(3, 20) * 100, p = r.int(2, 9), t = r.int(2, 8), I = (P0 * p * t) / 100, k = r.int(0, 2);
          const yr = (P0 * p) / 100;
          return [{
            lv: 2, q: R`${P0} dollars earns ${I} dollars of simple interest in ${t} years. What is the yearly interest rate, as a percent?`, a: p, show: R`$${p}\%$`, v: (() => { for (let x = 1; ; x++) if (P0 * x * t === I * 100) return x; })(), hint: R`How much interest is that in one year?`,
            why: [R`In one year: $${I}\div ${t}=${yr}$ dollars.`, R`As a percent of the starting amount: $${yr}\div ${P0}=${N(p / 100)}$, which is $${p}\%$.`],
          }, {
            lv: 2, q: R`How many years does it take ${P0} dollars to earn ${I} dollars at $${p}\%$ simple interest a year?`, a: t, v: (() => { let s = 0, c = 0; while (s < I - 1e-9) { s += yr; c++; } return c; })(), hint: R`How much interest is earned in one year?`,
            why: [R`One year earns $${N(p / 100)}\times ${P0}=${yr}$ dollars.`, R`$${I}\div ${yr}=${t}$ years.`],
          }, {
            lv: 2, q: R`An account pays $${p}\%$ simple interest a year. In ${t} years it earned ${I} dollars. How many dollars were put in at the start?`, a: P0, v: (I * 100) / (p * t), hint: R`Find one year's interest. What percent of the start is it?`,
            why: [R`One year's interest: $${I}\div ${t}=${yr}$ dollars.`, R`That is $${p}\%$ of the starting amount, so the start is $${yr}\div ${N(p / 100)}=${P0}$ dollars.`],
          }][k];
        },
        (r) => {
          const mo = r.pick([3, 4, 6, 8, 9, 15, 18]), P0 = r.int(2, 15) * 200, p = r.pick([3, 4, 5, 6, 8, 9, 12]), I = (P0 * p * mo) / 1200;
          const ok = Math.abs(I * 100 - Math.round(I * 100)) < 1e-9, M = ok ? mo : 6, J = (P0 * p * M) / 1200;
          return {
            lv: 2, q: R`A loan of ${P0} dollars charges $${p}\%$ simple interest **a year**. How many dollars of interest are owed after ${M} months?`, a: N(J, 2), v: num.sum(() => (P0 * p) / 100 / 12, 1, M),
            hint: R`Write ${M} months as a fraction of a year.`,
            why: [R`$${M}$ months is $${F(M, 12)}=${f.frac(M, 12)}$ of a year.`, R`A full year's interest is $${N(p / 100)}\times ${P0}=${(P0 * p) / 100}$ dollars.`, R`$${f.frac(M, 12)}\times ${(P0 * p) / 100}=${m2(J)}$ dollars.`],
          };
        },
        (r) => {
          const w = r.int(4, 30) * 10, d = r.pick([10, 20, 25, 30, 40, 50]), t = r.pick([5, 10, 8, 6]), s = (w * (100 - d)) / 100, T = (s * (100 + t)) / 100, c = Math.round(T * 1000) % 10 === 0;
          const tt = c ? t : 10, F2 = (s * (100 + tt)) / 100;
          return {
            lv: 3, q: R`Boots cost ${w} dollars. They are $${d}\%$ off, and then $${tt}\%$ sales tax is added to the sale price. What do you pay, in dollars?`, a: N(F2, 2), v: w * (1 - d / 100) * (1 + tt / 100),
            hint: R`The tax is worked out on the sale price, not on ${w}.`,
            why: [R`Sale price: $${w}\times ${N(1 - d / 100)}=${m2(s)}$ dollars.`, R`With tax: $${m2(s)}\times ${N(1 + tt / 100)}=${m2(F2)}$ dollars.`],
          };
        },
        (r) => {
          let b, p; do { b = r.int(4, 60) * 5; p = r.pick([4, 5, 8, 10, 20, 25]); } while ((b * p) % 100 && p !== 5 && p !== 10); const T = b + (b * p) / 100;
          return {
            lv: 3, q: R`A receipt shows a total of ${m2(T)} dollars, **including** $${p}\%$ tax. How many dollars was it before tax?`, a: b, v: (() => { for (let x = 1; ; x++) if (Math.abs(x * (1 + p / 100) - T) < 1e-6) return x; })(),
            hint: R`The total is $${100 + p}\%$ of the price before tax.`,
            why: [R`Price before tax $\times ${N(1 + p / 100)}=${m2(T)}$.`, R`So the price before tax is $${m2(T)}\div ${N(1 + p / 100)}=${b}$ dollars.`, R`Check: $${p}\%$ of $${b}$ is $${m2((b * p) / 100)}$, and $${b}+${m2((b * p) / 100)}=${m2(T)}$.`],
          };
        },
        (r) => {
          const base = r.int(8, 20) * 50, p = r.pick([2, 3, 4, 5, 6, 8]), S = r.int(5, 30) * 200, T = base + (S * p) / 100, nm = r.pick(NAMES), back = r.bool();
          return back ? {
            lv: 3, q: R`${nm} is paid ${base} dollars a month plus $${p}\%$ commission on sales. One month the pay was ${T} dollars. How many dollars of sales did ${nm} make?`, a: S, v: ((T - base) * 100) / p, hint: R`Take off the fixed pay. What is left is the commission.`,
            why: [R`Commission: $${T}-${base}=${(S * p) / 100}$ dollars.`, R`That is $${p}\%$ of the sales, so sales $=${(S * p) / 100}\div ${N(p / 100)}=${S}$ dollars.`],
          } : {
            lv: 3, q: R`${nm} is paid ${base} dollars a month plus $${p}\%$ commission on sales. How many dollars does ${nm} earn in a month with ${S} dollars of sales?`, a: T, v: base + (S / 100) * p, hint: R`Find the commission, then add the fixed pay.`,
            why: [R`Commission: $${N(p / 100)}\times ${S}=${(S * p) / 100}$ dollars.`, R`Total pay: $${base}+${(S * p) / 100}=${T}$ dollars.`],
          };
        },
      ],
    },
  });
})();
