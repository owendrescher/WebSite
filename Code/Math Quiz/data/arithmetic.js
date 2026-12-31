/* Arithmetic */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* ---------- helpers ---------- */
  const th = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "{,}"); // inside maths
  const tx = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); // in plain text
  const PLACES = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands"];
  const digs = (n) => String(n).split("").reverse().map(Number); // ones first
  const NAMES = ["Ana", "Ben", "Cleo", "Dev", "Ella", "Finn", "Gia", "Hugo", "Ivy", "Jack", "Kira", "Leo"];
  const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  const words = (n) => {
    const p = (m) => { const h = Math.floor(m / 100), t = m % 100, o = []; if (h) o.push(ONES[h] + " hundred"); if (t) o.push(t < 20 ? ONES[t] : TENS[Math.floor(t / 10)] + (t % 10 ? "-" + ONES[t % 10] : "")); return o.join(" "); };
    const k = Math.floor(n / 1000), m = n % 1000;
    return (k ? p(k) + " thousand" + (m ? ", " : "") : "") + p(m);
  };
  const column = (a, op, b) => R`$$\begin{array}{r}${th(a)}\\ ${op}\;\;${th(b)}\\ \hline\end{array}$$`;
  const placeFig = (n) => {
    const d = digs(n).reverse(), w = 56, hd = ["ones", "tens", "hundreds", "thous.", "10 thous.", "100 thous."], it = [];
    d.forEach((x, i) => { it.push(P.rect(6 + i * w, 6, w, 24, { w: 1.2 }), P.rect(6 + i * w, 30, w, 34, { c: 1, w: 1.4 }), P.text(6 + i * w + w / 2, 19, hd[d.length - 1 - i], { size: 11 }), P.text(6 + i * w + w / 2, 48, x, { size: 18 })); });
    return fig.draw(12 + d.length * w, 70, it, "Place value chart for " + n);
  };
  const addSteps = (a, b) => {
    const A = digs(a), B = digs(b), o = [];
    let c = 0;
    for (let i = 0; i < Math.max(A.length, B.length); i++) {
      const x = A[i] || 0, y = B[i] || 0, s = x + y + c;
      o.push(R`**${PLACES[i][0].toUpperCase() + PLACES[i].slice(1)}:** $${x}+${y}${c ? "+1" : ""}=${s}$.` + (s > 9 && i < Math.max(A.length, B.length) - 1 ? R` Write $${s % 10}$, carry $1$.` : ""));
      c = s > 9 ? 1 : 0;
    }
    return o;
  };
  const subSteps = (a, b) => {
    const A = digs(a), B = digs(b), o = [];
    let c = 0;
    for (let i = 0; i < A.length; i++) {
      const e = A[i] - c, y = B[i] || 0, nm = PLACES[i][0].toUpperCase() + PLACES[i].slice(1);
      if (e < y) { o.push(R`**${nm}:** ${c ? R`after lending $1$ we need` : R`$${e}$ is less than $${y}$, so`} borrow $1$ from the next column: $${e + 10}-${y}=${e + 10 - y}$.`); c = 1; }
      else { if (e || y || i < A.length - 1) o.push(R`**${nm}:** ${c ? R`$${A[i]}$ lent $1$, so ` : ""}$${e}-${y}=${e - y}$.`); c = 0; }
    }
    return o;
  };
  const divSteps = (n, d) => {
    const D = String(n).split("").map(Number), o = [];
    let cur = 0, on = false, res = "";
    D.forEach((x, i) => {
      cur = cur * 10 + x;
      const q = Math.floor(cur / d);
      if (!q && !on && i < D.length - 1) return;
      on = true;
      o.push(R`$${d}$ into $${cur}$ goes $${q}$ ${q === 1 ? "time" : "times"}` + (q ? R` ($${q}\times ${d}=${q * d}$), leaving $${cur - q * d}$.` : R`. Write a $0$ in the answer and carry on.`));
      res += q;
      cur -= q * d;
    });
    return o;
  };
  const dots = (rows, cols) => { const it = [], s = 17; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) it.push(P.dot(14 + j * s, 14 + i * s, "", { c: 1, r: 5 })); return fig.draw(28 + (cols - 1) * s, 28 + (rows - 1) * s, it, rows + " rows of " + cols + " dots"); };
  /* area model: widths a[] along the top, heights b[] down the side, labels[i][j] */
  const areaFig = (a, b, lab) => {
    const it = [], W = a.length === 2 ? [150, 80] : [180], H = b.length === 2 ? [60, 40] : [56];
    let y = 28;
    b.forEach((q, i) => {
      let x = 46;
      it.push(P.text(24, y + H[i] / 2, q, {}));
      a.forEach((p, j) => { it.push(P.rect(x, y, W[j], H[i], { c: 1 + ((i + j) % 2), fill: true, w: 1.5 }), P.text(x + W[j] / 2, y + H[i] / 2, lab[i][j], {})); if (!i) it.push(P.text(x + W[j] / 2, 15, p, {})); x += W[j]; });
      y += H[i];
    });
    return fig.draw(60 + W.reduce((s, x) => s + x, 0), y + 6, it, "Area model for multiplication");
  };
  /* bar model: rows of [name, [[width, label, colour]...]] */
  const barFig = (rows, unit) => {
    const it = [], k = unit || 1;
    rows.forEach(([nm, parts], i) => { let x = 62; const y = 8 + i * 40; it.push(P.text(54, y + 14, nm, { anchor: "end", size: 13 })); parts.forEach(([w, l, c]) => { it.push(P.rect(x, y, w * k, 28, { c: c || 1, fill: true, w: 1.5 }), P.text(x + (w * k) / 2, y + 15, l, { size: 13 })); x += w * k; }); });
    return fig.draw(300, rows.length * 40 + 6, it, "Bar model");
  };
  const opts = (right, wrongs, fmt = (x) => R`$${th(x)}$`) => { const seen = [right], o = [fmt(right)]; wrongs.forEach((w) => { if (!seen.includes(w) && o.length < 4) { seen.push(w); o.push(fmt(w)); } }); return o; };

  MQ.add("arithmetic", {
    /* ------------------------------------------------------------------ */
    place: {
      guide: {
        ideas: [
          R`What a digit is worth depends on its **place**. In $352$ the $5$ means $5$ tens, which is $50$.`,
          R`Each place is worth $10$ times the place to its right: ones, tens, hundreds, thousands, ten thousands, and so on.`,
          R`**Expanded form** adds up the value of each digit: $4{,}306=4{,}000+300+6$. The $0$ holds the empty tens place.`,
          R`**Rounding** swaps a number for the nearest ten, hundred, thousand and so on. Exactly halfway rounds up.`,
        ],
        approach: [
          R`To read a number, split it at the comma: first the thousands, then the rest.`,
          R`To round, find the digit in the place you are rounding to, then look only at the digit **just to its right**.`,
          R`If that digit is $0$ to $4$, keep your digit. If it is $5$ to $9$, add $1$ to your digit. Everything to the right becomes $0$.`,
          R`To compare two numbers with the same number of digits, start at the left and stop at the first place where they differ.`,
        ],
        ex: [
          { q: R`Round $47{,}682$ to the nearest thousand.`, s: [R`The thousands digit is $7$. The digit to its right is $6$.`, R`$6$ is $5$ or more, so the $7$ goes up to $8$.`, R`The digits after it become zeros.`], a: R`$48{,}000$` },
          { q: R`Write six thousand, forty-two in digits.`, s: [R`There are $6$ thousands and no hundreds.`, R`Forty-two is $4$ tens and $2$ ones, so a $0$ holds the hundreds place.`], a: R`$6{,}042$` },
        ],
        traps: [
          R`Don't round in stages. $4{,}449$ to the nearest thousand is $4{,}000$. Going through $4{,}450$ and $4{,}500$ wrongly gives $5{,}000$.`,
          R`Don't drop zeros that hold a place: $5{,}007$ and $507$ are very different.`,
          R`If the digit going up is a $9$, it becomes $0$ and the place to its left goes up: $397\to400$ to the nearest ten.`,
        ],
        fig: placeFig(47682),
        figcap: R`The $7$ is in the thousands place, so it is worth $7{,}000$.`,
      },
      qs: [
        (r) => {
          const d = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 5), n = Number(d.join("")), i = r.int(0, 3), k = 4 - i, dg = d[i];
          return {
            q: R`What is the value of the digit $${dg}$ in $${th(n)}$?`, a: dg * 10 ** k, v: n - Number(String(n).replace(String(dg), "0")),
            hint: R`Count places from the right: ones, tens, hundreds, thousands, ten thousands.`,
            why: [R`Counting from the right, the $${dg}$ is in the ${PLACES[k]} place.`, R`So it is worth $${dg}\times ${th(10 ** k)}=${th(dg * 10 ** k)}$.`], whyfig: placeFig(n),
          };
        },
        (r) => {
          const k = r.pick([r.int(3, 9), r.int(12, 98), r.int(105, 890)]), m = r.pick([r.int(2, 9), r.int(11, 99), r.int(1, 9) * 100 + r.int(1, 9), r.int(1, 9) * 10]);
          const s = String(m).padStart(3, "0");
          return {
            q: R`Write this number in digits: **${words(k * 1000 + m)}**.`, a: String(k) + s, show: R`$${th(k * 1000 + m)}$`, v: k * 1000 + m,
            hint: R`The word "thousand" is where the comma goes. Three digits must follow it.`,
            why: [R`The part before "thousand" is $${k}$, so write $${k}$ and then a comma.`, R`After the comma there must be exactly three digits. "${words(m)}" is $${m}$, written as $${s}$.`, R`Together: $${th(k * 1000 + m)}$.`],
          };
        },
        (r) => {
          const ks = r.sample([0, 1, 2, 3, 4], 3), parts = ks.map((k) => [r.int(1, 9), k]), n = parts.reduce((s, [d, k]) => s + d * 10 ** k, 0);
          let str = "00000"; parts.forEach(([d, k]) => { str = str.slice(0, 4 - k) + d + str.slice(5 - k); });
          return {
            q: R`Which number is ${parts.map(([d, k]) => `${d} ${d === 1 ? PLACES[k].slice(0, -1) : PLACES[k]}`).join(" + ")}?`, a: n, v: Number(str),
            hint: R`Put the parts in order from biggest place to smallest. Empty places need a $0$.`,
            why: [R`Write each part as a number: $${parts.map(([d, k]) => th(d * 10 ** k)).join(",\\ ")}$.`, R`Add them, with a $0$ in any place that has no digit: $${parts.map(([d, k]) => th(d * 10 ** k)).join("+")}=${th(n)}$.`], whyfig: placeFig(n),
          };
        },
        (r) => {
          const k = r.pick([1, 2, 3]), u = 10 ** k; let n;
          do { n = r.int(1200, 9800); } while (n % u === 0 || (k < 3 && Math.floor(n / u) % 10 === 9));
          const lo = Math.floor(n / u) * u, up = n - lo >= u / 2, next = Math.floor((n % u) / (u / 10)), ans = up ? lo + u : lo;
          let best = 0; for (let m = 0; m <= 11000; m += u) if (Math.abs(m - n) < Math.abs(best - n) || (Math.abs(m - n) === Math.abs(best - n) && m > best)) best = m;
          return {
            q: R`Round $${th(n)}$ to the nearest ${PLACES[k].slice(0, -1)}.`, a: ans, v: best,
            hint: R`Look at the digit just to the right of the ${PLACES[k]} place.`,
            why: [R`$${th(n)}$ lies between $${th(lo)}$ and $${th(lo + u)}$.`, R`The digit to the right of the ${PLACES[k]} place is $${next}$, which is ${up ? "5 or more, so round up" : "less than 5, so round down"}.`, R`The answer is $${th(ans)}$.`],
            whyfig: fig.numline(lo, lo + u, [], [[n, tx(n)]], { step: u / 2 }),
          };
        },
        (r) => {
          const a = r.int(1, 8), k = r.pick([2, 3]), u = 10 ** k, n = k === 2 ? a * 10000 + 9900 + r.int(50, 98) : a * 10000 + 9000 + r.int(500, 989), ans = (a + 1) * 10000;
          return {
            lv: 2, q: R`Round $${th(n)}$ to the nearest ${PLACES[k].slice(0, -1)}.`, a: ans, v: Math.round(n / u) * u,
            hint: R`The digit that goes up is a $9$, so the next place to the left changes too.`,
            why: [R`The ${PLACES[k]} digit is $9$. The digit to its right is $${Math.floor((n % u) / (u / 10))}$, so round up.`, R`$9+1=10$: write $0$ and carry $1$ to the left.`, k === 2 ? R`The thousands digit is also $9$, so it becomes $0$ and carries too. That gives $${th(ans)}$.` : R`The ten thousands digit goes from $${a}$ to $${a + 1}$, giving $${th(ans)}$.`],
          };
        },
        (r) => {
          let d, L;
          do { d = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4); const [a, b, c, e] = d; L = [[a, b, c, e], [a, c, b, e], [b, a, c, e], [a, b, e, c]].map((x) => Number(x.join(""))); L.push(Number([b, c, a].join(""))); } while (new Set(L).size < 5);
          const s = L.slice().sort((x, y) => x - y);
          return {
            lv: 2, q: R`Put these numbers in order, smallest first.`, order: s.map((x) => R`$${th(x)}$`), v: s.every((x, i) => !i || x > s[i - 1]),
            hint: R`First compare how many digits each has. Then compare digits from the left.`,
            why: [R`$${s[0]}$ has only three digits, so it is the smallest.`, R`For the four-digit numbers compare the thousands first, then hundreds, then tens, then ones.`, R`In order: $${s.map(th).join("<")}$.`],
          };
        },
        (r) => {
          const i = r.int(2, 4), j = r.int(0, i - 1), d = r.int(2, 9), o = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d), 5), g = o.map((x, k) => (k === i || k === j ? d : x)), n = Number(g.slice().reverse().join(""));
          return {
            lv: 2, q: R`In $${th(n)}$ there are two ${d}s. The value of the left $${d}$ is how many times the value of the right $${d}$?`, a: 10 ** (i - j), v: (d * 10 ** i) / (d * 10 ** j), fig: placeFig(n),
            hint: R`Each step to the left makes a digit worth $10$ times as much.`,
            why: [R`The left $${d}$ is worth $${th(d * 10 ** i)}$ and the right one is worth $${th(d * 10 ** j)}$.`, R`They are $${i - j}$ ${i - j === 1 ? "place" : "places"} apart, and each place multiplies by $10$.`, R`So the left one is $${i - j === 1 ? "10" : Array(i - j).fill(10).join("\\times ") + "=" + th(10 ** (i - j))}$ times as much.`],
          };
        },
        (r) => {
          const k = r.pick([1, 2, 3]), u = 10 ** k, m = r.int(12, 89) * u, big = r.bool(), ans = big ? m + u / 2 - 1 : m - u / 2;
          const all = []; for (let x = m - u; x <= m + u; x++) if (Math.floor((x + u / 2) / u) * u === m) all.push(x);
          return {
            lv: 3, q: R`A crowd was rounded to the nearest ${PLACES[k].slice(0, -1)} and reported as $${th(m)}$ people. What is the ${big ? "largest" : "smallest"} number of people there could have been?`, a: ans, v: big ? all[all.length - 1] : all[0],
            hint: R`How far ${big ? "above" : "below"} $${th(m)}$ can a whole number be and still round to it?`,
            why: [R`Half of $${th(u)}$ is $${th(u / 2)}$, so the numbers that round to $${th(m)}$ start at $${th(m - u / 2)}$.`, big ? R`$${th(m + u / 2)}$ is halfway to the next one, so it would round up to $${th(m + u)}$.` : R`$${th(m - u / 2)}$ is exactly halfway, and halfway rounds up, so it counts.`, big ? R`The largest is one less than that: $${th(ans)}$.` : R`One less would round down, so the smallest is $${th(ans)}$.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    addsub: {
      guide: {
        ideas: [
          R`**Adding** joins amounts. The answer is the **sum**. Order does not matter: $8+5=5+8$.`,
          R`**Subtracting** takes away, or finds how far apart two numbers are. The answer is the **difference**. Order matters here.`,
          R`Adding and subtracting undo each other. If $x+30=75$ then $x=75-30$.`,
          R`**Carrying** trades $10$ ones for $1$ ten. **Borrowing** does the opposite: it trades $1$ ten for $10$ ones.`,
        ],
        approach: [
          R`Line the numbers up so ones are under ones and tens under tens.`,
          R`Work from right to left. When adding, if a column reaches $10$ or more, carry $1$ to the next column.`,
          R`When subtracting, if the top digit is too small, borrow $1$ from the column to the left.`,
          R`Check a subtraction by adding back. Check any answer against a rounded estimate.`,
        ],
        ex: [
          { q: R`Work out $478+256$.`, s: [R`Ones: $8+6=14$. Write $4$, carry $1$.`, R`Tens: $7+5+1=13$. Write $3$, carry $1$.`, R`Hundreds: $4+2+1=7$.`], a: R`$734$` },
          { q: R`Work out $503-167$.`, s: [R`Ones: $3$ is less than $7$. The tens digit is $0$, so borrow from the hundreds: $503$ is $4$ hundreds, $9$ tens and $13$ ones.`, R`$13-7=6$, then $9-6=3$, then $4-1=3$.`, R`Check: $336+167=503$.`], a: R`$336$` },
        ],
        traps: [
          R`In each column take the **bottom** digit from the **top** one. For $52-37$, the ones are not $7-2$.`,
          R`Remember to add the $1$ you carried, and to reduce the digit you borrowed from.`,
          R`Line up the ones, not the left edges, when the numbers have different lengths.`,
        ],
        fig: fig.draw(320, 84, [P.line(10, 50, 310, 50, { w: 2 }), P.dot(30, 50, "", { c: 1 }), P.text(30, 69, "167", {}), P.dot(70, 50, "", { c: 1 }), P.text(70, 69, "200", {}), P.dot(290, 50, "", { c: 2 }), P.text(290, 69, "503", {}), P.path("M30 44Q50 14 70 44", { c: 1 }), P.path("M70 44Q180 -6 290 44", { c: 2 }), P.text(50, 14, "+33", { c: 1 }), P.text(180, 10, "+303", { c: 2 })], "Counting up from 167 to 503"),
        figcap: R`Subtracting by counting up: from $167$ to $503$ is $33+303=336$.`,
      },
      qs: [
        (r) => {
          let a, b; do { a = r.int(125, 689); b = r.int(115, 289); } while ((a % 10) + (b % 10) < 10);
          return {
            q: R`Add: ${column(a, "+", b)}`, a: a + b, v: num.sum((k) => ((digs(a)[k] || 0) + (digs(b)[k] || 0)) * 10 ** k, 0, 3),
            hint: R`Start with the ones column and carry $1$ if the total is $10$ or more.`,
            why: [...addSteps(a, b), R`The sum is $${a + b}$.`],
          };
        },
        (r) => {
          let a, b; do { a = r.int(310, 989); b = r.int(112, 689); } while (b > a - 60 || a % 10 >= b % 10 || a % 10 === 0 || Math.floor(a / 10) % 10 === 0);
          return {
            q: R`Subtract: ${column(a, "-", b)}`, a: a - b, v: (() => { let c = 0; while (b + c < a) c++; return c; })(),
            hint: R`The top ones digit is too small, so borrow $1$ ten.`,
            why: [...subSteps(a, b), R`The difference is $${a - b}$. Check: $${a - b}+${b}=${a}$.`],
          };
        },
        (r) => {
          const x = r.int(13, 47), y = 100 - x, z = r.int(24, 89), w = r.shuffle([x, z, y]);
          return {
            q: R`Work out $${w.join("+")}$ in your head. (Look for two that go together nicely.)`, a: x + y + z, v: w.reduce((s, t) => s + t, 0),
            hint: R`Two of the numbers add up to $100$.`,
            why: [R`You can add in any order, so pair the two that make $100$: $${x}+${y}=100$.`, R`Then $100+${z}=${100 + z}$.`],
          };
        },
        (r) => {
          const T = r.int(3, 9) * 1000, b = r.int(1112, 2889);
          return {
            lv: 2, q: R`Subtract: ${column(T, "-", b)}`, a: T - b, v: (() => { const u = Math.ceil(b / 1000) * 1000; return u - b + (T - u); })(),
            hint: R`With this many zeros, try counting up, or take $1$ off both numbers first.`,
            why: [R`Taking $1$ from both numbers keeps the difference the same: $${th(T)}-${th(b)}=${th(T - 1)}-${th(b - 1)}$.`, R`Now nothing needs borrowing, because the top is full of nines.`, R`$${th(T - 1)}-${th(b - 1)}=${th(T - b)}$.`],
          };
        },
        (r) => {
          const p = r.bool(), b = r.int(126, 389), x = r.int(134, 478), c = p ? x + b : x;
          return p ? {
            lv: 2, q: R`Which number goes in the box? $$\square+${b}=${c}$$`, a: x, v: (() => { let t = 0; while (t + b !== c) t++; return t; })(),
            hint: R`Adding $${b}$ was the last thing done. Undo it.`,
            why: [R`Subtraction undoes addition, so the box is $${c}-${b}$.`, R`$${c}-${b}=${x}$. Check: $${x}+${b}=${c}$.`],
          } : {
            lv: 2, q: R`Which number goes in the box? $$\square-${b}=${c}$$`, a: x + b, v: (() => { let t = b; while (t - b !== c) t++; return t; })(),
            hint: R`Undo the subtraction. Should the box be bigger or smaller than $${c}$?`,
            why: [R`Addition undoes subtraction, so the box is $${c}+${b}$.`, R`$${c}+${b}=${x + b}$. Check: $${x + b}-${b}=${c}$.`],
          };
        },
        (r) => {
          const nm = r.sample(NAMES, 1)[0]; let a, b; do { a = r.int(412, 931); b = r.int(125, 389); } while (a % 10 >= b % 10 || Math.floor(a / 10) % 10 >= Math.floor(b / 10) % 10 || a - b < 100);
          const A = digs(a), B = digs(b), bad = num.sum((k) => Math.abs(A[k] - B[k]) * 10 ** k, 0, 2);
          return {
            lv: 2, q: R`${nm} wrote $${a}-${b}=${bad}$. What went wrong?`,
            mc: [R`In some columns the top digit was taken from the bottom digit instead of borrowing`, R`The numbers were added instead of subtracted`, R`The borrowing was right, but the ones and tens digits were swapped`, R`Nothing: the answer is right`],
            v: bad !== a - b && bad !== a + b,
            hint: R`Look at the ones column: what is $${A[0]}$ take away $${B[0]}$?`,
            why: [R`In the ones column you need $${A[0]}-${B[0]}$. That needs a borrow: $${A[0] + 10}-${B[0]}=${A[0] + 10 - B[0]}$.`, R`${nm} did $${B[0]}-${A[0]}=${B[0] - A[0]}$ instead, and did the same in the tens: $${B[1]}-${A[1]}=${B[1] - A[1]}$.`, R`The correct answer is $${a - b}$.`],
          };
        },
        (r) => {
          const s = r.int(11200, 48700), d1 = r.int(186, 478), d2 = r.int(127, 389);
          return {
            lv: 2, q: R`A car's odometer shows ${tx(s)} miles. It is driven ${d1} miles on Saturday. After Sunday's drive it shows ${tx(s + d1 + d2)} miles. How far was it driven on Sunday?`, a: d2, v: (() => { let t = s + d1, c = 0; while (t < s + d1 + d2) { t++; c++; } return c; })(),
            hint: R`First find what the odometer showed on Saturday night.`,
            why: [R`After Saturday it shows $${th(s)}+${d1}=${th(s + d1)}$.`, R`Sunday's drive is the difference between the two readings.`, R`$${th(s + d1 + d2)}-${th(s + d1)}=${d2}$ miles.`],
          };
        },
        (r) => {
          const b = r.int(135, 280), d = 2 * r.int(12, 45) + 1, g = r.int(36, 88), [p, q, s] = r.sample(NAMES, 3), c = b + d - g;
          return {
            lv: 3, q: R`${p} has ${b} stickers. ${q} has ${d} more than ${p}. ${s} has ${g} fewer than ${q}. How many stickers do the three have altogether?`, a: b + (b + d) + c, v: 3 * b + 2 * d - g,
            hint: R`Work out each person's number first. ${q} comes before ${s}.`,
            why: [R`${q} has $${b}+${d}=${b + d}$.`, R`${s} has $${b + d}-${g}=${c}$.`, R`Altogether: $${b}+${b + d}+${c}=${b + b + d + c}$.`],
            whyfig: barFig([[p, [[b, b]]], [q, [[b, b], [d, "+" + d, 2]]], [s, [[c, c, 3]]]], 210 / (b + d)),
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    multiply: {
      guide: {
        ideas: [
          R`$4\times6$ means $4$ groups of $6$: $6+6+6+6=24$. The answer is called the **product**.`,
          R`Order does not matter: $4\times6=6\times4$. Grouping does not matter either: $2\times(5\times7)=(2\times5)\times7$.`,
          R`You can **split** a number and multiply the parts: $7\times34=7\times30+7\times4$. All written methods use this.`,
          R`Multiplying a whole number by $10$, $100$ or $1{,}000$ puts $1$, $2$ or $3$ zeros on the end.`,
        ],
        approach: [
          R`Split each number into tens and ones.`,
          R`Multiply every part of one number by every part of the other. For two-digit numbers that is four small products.`,
          R`Add the products. Use zeros to keep the place values right.`,
          R`Estimate with round numbers to check: $38\times21$ should be near $40\times20=800$.`,
        ],
        ex: {
          q: R`Work out $38\times24$.`,
          s: [R`$38\times4=152$.`, R`$38\times20=760$. (Work out $38\times2=76$, then put a zero on the end.)`, R`Add: $152+760=912$.`],
          a: R`$912$`,
        },
        traps: [
          R`When multiplying by the tens digit, remember it stands for tens. $38\times20$ is $760$, not $76$.`,
          R`For $38\times24$ it is not enough to do $30\times20$ and $8\times4$. The two cross pieces are missing.`,
          R`$0\times$ anything is $0$, and $1\times$ anything leaves it unchanged.`,
        ],
        fig: areaFig([30, 8], [20, 4], [["600", "160"], ["120", "32"]]),
        figcap: R`$38\times24$ as four rectangles: $600+160+120+32=912$.`,
      },
      qs: [
        (r) => {
          const a = r.int(4, 9), b = r.int(6, 12);
          return {
            q: R`How many dots are there? Use multiplication, not counting one by one.`, a: a * b, v: num.sum(() => b, 1, a), fig: dots(a, b),
            hint: R`Count how many rows, and how many dots are in one row.`,
            why: [R`There are $${a}$ rows with $${b}$ dots in each row.`, R`$${a}\times ${b}=${a * b}$.`],
          };
        },
        (r) => {
          const a = r.int(3, 9), t = r.int(2, 9), u = r.int(2, 9), n = 10 * t + u;
          return {
            q: R`Work out $${n}\times ${a}$.`, a: n * a, v: num.sum(() => n, 1, a),
            hint: R`Split $${n}$ into $${10 * t}+${u}$ and multiply each part by $${a}$.`,
            why: [R`Split $${n}$ into $${10 * t}+${u}$.`, R`$${10 * t}\times ${a}=${10 * t * a}$ and $${u}\times ${a}=${u * a}$.`, R`Add: $${10 * t * a}+${u * a}=${n * a}$.`],
            whyfig: areaFig([10 * t, u], [a], [[10 * t * a, u * a]]),
          };
        },
        (r) => {
          const a = r.int(2, 9), b = r.int(3, 9), i = r.int(1, 2), j = r.int(1, 3), A = a * 10 ** i, B = b * 10 ** j;
          return {
            q: R`Work out $${A}\times ${th(B)}$.`, a: A * B, v: Number(String(a * b) + "0".repeat(i + j)),
            hint: R`Multiply the front digits, then deal with the zeros.`,
            why: [R`Multiply the front digits: $${a}\times ${b}=${a * b}$.`, R`The two numbers have $${i}+${j}=${i + j}$ zeros between them, so put $${i + j}$ zeros on the end.`, R`$${A}\times ${th(B)}=${th(A * B)}$.`],
          };
        },
        (r) => {
          const a = 10 * r.int(2, 9) + r.int(2, 9), t = r.int(1, 8), u = r.int(2, 9), b = 10 * t + u;
          const A = Math.floor(a / 10) * 10, B = a % 10;
          return {
            lv: 2, q: R`Work out $${a}\times ${b}$.`, a: a * b, v: num.sum(() => a, 1, b),
            hint: R`Do $${a}\times ${u}$ and $${a}\times ${10 * t}$, then add.`,
            why: [R`$${a}\times ${u}=${a * u}$.`, R`$${a}\times ${10 * t}=${th(a * 10 * t)}$.`, R`Add: $${a * u}+${th(a * 10 * t)}=${th(a * b)}$.`],
            whyfig: areaFig([A, B], [10 * t, u], [[A * 10 * t, B * 10 * t], [A * u, B * u]]),
          };
        },
        (r) => {
          const n = r.pick([98, 99, 97, 198, 199, 298, 299]), a = r.int(4, 9), top = Math.ceil(n / 100) * 100, g = top - n;
          return {
            lv: 2, q: R`Work out $${a}\times ${n}$. (There is a quick way.)`, a: a * n, v: num.sum(() => n, 1, a),
            hint: R`$${n}$ is close to $${top}$. How many too many would $${a}\times ${top}$ be?`,
            why: [R`$${n}=${top}-${g}$, so use $${a}$ groups of $${top}$ and take back what was extra.`, R`$${a}\times ${top}=${th(a * top)}$, and the extra is $${a}\times ${g}=${a * g}$.`, R`$${th(a * top)}-${a * g}=${th(a * n)}$.`],
          };
        },
        (r) => {
          const A = 10 * r.int(2, 8), B = r.int(3, 9), C = 10 * r.int(2, 8), D = r.int(3, 9), k = r.int(0, 3), p = [A * C, B * C, A * D, B * D], L = p.map((x, i) => (i === k ? "?" : x)), pr = [[A, C], [B, C], [A, D], [B, D]][k];
          return {
            lv: 2, q: R`The picture splits $${A + B}\times ${C + D}$ into four parts. What number is missing?`, a: p[k], v: (A + B) * (C + D) - p.reduce((s, x, i) => s + (i === k ? 0 : x), 0),
            fig: areaFig([A, B], [C, D], [[L[0], L[1]], [L[2], L[3]]]),
            hint: R`Each part is the number above it times the number beside it.`,
            why: [R`The missing rectangle is $${pr[0]}$ wide and $${pr[1]}$ high.`, R`$${pr[0]}\times ${pr[1]}=${th(p[k])}$.`, R`The whole product is $${p.map(th).join("+")}=${th((A + B) * (C + D))}$.`],
          };
        },
        (r) => {
          const a = r.int(124, 879), t = r.int(2, 8), u = r.int(3, 9), b = 10 * t + u;
          return {
            lv: 2, q: R`Work out $${a}\times ${b}$.`, a: a * b, v: num.sum(() => a, 1, b),
            hint: R`Multiply by the ones digit, then by the tens digit with a zero on the end, then add.`,
            why: [R`$${a}\times ${u}=${th(a * u)}$.`, R`$${a}\times ${t}=${th(a * t)}$, so $${a}\times ${10 * t}=${th(a * t * 10)}$.`, R`Add: $${th(a * u)}+${th(a * t * 10)}=${th(a * b)}$.`, R`Estimate check: $${Math.round(a / 100) * 100}\times ${Math.round(b / 10) * 10}=${th(Math.round(a / 100) * Math.round(b / 10) * 1000)}$, which is in the right area.`],
          };
        },
        (r) => {
          const rows = r.int(14, 28), seats = r.int(16, 36), pr = r.int(6, 12), em = r.int(13, 48), sold = rows * seats - em;
          return {
            lv: 3, q: R`A theater has ${rows} rows of ${seats} seats. Every seat is sold except ${em}. Tickets cost ${pr} dollars each. How many dollars were taken?`, a: sold * pr, v: num.sum(() => seats * pr, 1, rows) - em * pr,
            hint: R`Find the number of seats, then the number sold, then the money.`,
            why: [R`Seats: $${rows}\times ${seats}=${rows * seats}$.`, R`Sold: $${rows * seats}-${em}=${sold}$.`, R`Money: $${sold}\times ${pr}=${th(sold * pr)}$ dollars.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    divide: {
      guide: {
        ideas: [
          R`$24\div6$ asks: how many $6$s make $24$? Or: share $24$ into $6$ equal groups, how many in each? Both give $4$, the **quotient**.`,
          R`Division undoes multiplication: $24\div6=4$ because $4\times6=24$.`,
          R`What is left over is the **remainder**. It is always smaller than the number you divide by.`,
          R`Everything fits together as: **number = divisor × quotient + remainder**. For example $23=5\times4+3$.`,
          R`You can't divide by $0$. But $0$ divided by any other number is $0$.`,
        ],
        approach: [
          R`Long division: start from the left digit and ask how many times the divisor fits.`,
          R`Write that digit, multiply, subtract, then bring down the next digit. Repeat to the end.`,
          R`If the divisor doesn't fit, write a $0$ in the answer (once it has started) and bring down the next digit.`,
          R`In a word problem, decide what the remainder means: ignore it, round up, or is it the answer itself?`,
        ],
        ex: [
          { q: R`Divide $857$ by $6$.`, s: [R`$6$ into $8$ goes $1$, leaving $2$. Bring down $5$ to make $25$.`, R`$6$ into $25$ goes $4$, leaving $1$. Bring down $7$ to make $17$.`, R`$6$ into $17$ goes $2$, leaving $5$.`, R`Check: $6\times142+5=857$.`], a: R`$142$ remainder $5$` },
          { q: R`$50$ people travel in vans that hold $8$. How many vans?`, s: [R`$50\div8=6$ remainder $2$.`, R`Six vans leave $2$ people behind, so one more van is needed.`], a: R`$7$ vans` },
        ],
        traps: [
          R`A missing zero: $618\div6=103$, not $13$. Every digit after the first one gets a digit in the answer.`,
          R`If your remainder is as big as the divisor, the divisor fits at least once more.`,
          R`$12\div3$ and $3\div12$ are not the same.`,
        ],
        fig: fig.draw(300, 74, [0, 1, 2, 3].flatMap((g) => [P.rect(8 + g * 56, 10, 48, 50, { c: 1, w: 1.4 }), ...[0, 1, 2, 3, 4].map((k) => P.dot(20 + g * 56 + (k % 2) * 24, 21 + Math.floor(k / 2) * 14, "", { c: 1 }))]).concat([0, 1, 2].map((k) => P.dot(244 + k * 16, 35, "", { c: 2 })), [P.text(260, 54, "left over", { size: 12, c: 2 })]), "23 dots in 4 groups of 5 with 3 left over"),
        figcap: R`$23\div5=4$ remainder $3$: four full groups of $5$ and $3$ left over.`,
      },
      qs: [
        (r) => {
          const d = r.int(3, 9), q = r.int(4, 12);
          return {
            q: R`${d * q} cookies are shared equally among ${d} children. How many does each child get?`, a: q, v: (() => { let n = d * q, c = 0; while (n > 0) { n -= d; c++; } return c; })(),
            hint: R`What number times $${d}$ makes $${d * q}$?`,
            why: [R`Sharing equally means dividing: $${d * q}\div ${d}$.`, R`$${d}\times ${q}=${d * q}$, so each child gets $${q}$.`],
          };
        },
        (r) => {
          const d = r.int(4, 9), q = r.int(5, 11), m = r.int(1, d - 1), n = d * q + m;
          return {
            q: R`Divide $${n}$ by $${d}$. Give the quotient and the remainder.`, a: [q, m], labels: [R`\text{quotient}`, R`\text{remainder}`], v: (() => { let t = n, c = 0; while (t >= d) { t -= d; c++; } return [c, t]; })(),
            hint: R`Find the biggest multiple of $${d}$ that is not more than $${n}$.`,
            why: [R`The multiples of $${d}$ near $${n}$ are $${d * q}$ and $${d * (q + 1)}$. The second is too big.`, R`$${d * q}=${d}\times ${q}$, so the quotient is $${q}$.`, R`The remainder is $${n}-${d * q}=${m}$.`],
          };
        },
        (r) => {
          const d = r.int(3, 8); let q, m, n; do { q = r.int(112, 239); m = r.int(0, d - 1); n = d * q + m; } while (n > 999 || String(q).includes("0"));
          return {
            q: R`Use long division on $${n}\div ${d}$. Give the quotient and the remainder (write $0$ if nothing is left).`, a: [q, m], labels: [R`\text{quotient}`, R`\text{remainder}`], v: (() => { let t = n, c = 0; while (t >= d) { t -= d; c++; } return [c, t]; })(),
            hint: R`Start with the left digit: how many times does $${d}$ go into $${String(n)[0]}$?`,
            why: [...divSteps(n, d), R`So the quotient is $${q}$ and the remainder is $${m}$. Check: $${d}\times ${q}${m ? "+" + m : ""}=${n}$.`],
          };
        },
        (r) => {
          const d = r.int(3, 9), h = r.int(1, 9), u = r.int(1, 9), z = r.bool(), q = z ? h * 100 + u : h * 1000 + r.int(1, 9) * 100 + u, n = d * q;
          return {
            lv: 2, q: R`Work out $${th(n)}\div ${d}$.`, a: q, v: (() => { let c = 0; while (c * d < n) c++; return c; })(),
            hint: R`Watch for a step where $${d}$ doesn't fit. It still gets a digit in the answer.`,
            why: [...divSteps(n, d), R`Reading the digits in order, the answer is $${th(q)}$, with a zero in the tens place.`],
          };
        },
        (r) => {
          const d = r.int(12, 48), q = r.int(23, 98), m = r.int(1, d - 1), n = d * q + m, t = Math.floor(q / 10), u = q % 10, left = n - d * t * 10;
          return {
            lv: 2, q: R`Divide $${th(n)}$ by $${d}$. Give the quotient and the remainder.`, a: [q, m], labels: [R`\text{quotient}`, R`\text{remainder}`], v: (() => { let a = n, c = 0; while (a >= d) { a -= d; c++; } return [c, a]; })(),
            hint: R`How many tens of $${d}$ fit? Try $${d}\times 10=${d * 10}$, $${d}\times 20=${d * 20}$, and so on.`,
            why: [R`Take out tens first: $${d}\times ${t * 10}=${th(d * t * 10)}$ fits, and ten more would be too many. That leaves $${left}$.`, u ? R`Now $${d}\times ${u}=${d * u}$ fits in $${left}$, leaving $${left - d * u}$.` : R`$${d}$ doesn't fit into $${left}$, so the ones digit is $0$.`, R`Quotient $${t * 10}${u ? "+" + u + "=" + q : ""}$, remainder $${m}$.`],
          };
        },
        (r) => {
          const a = r.int(3, 15), b = r.int(3, 15);
          return {
            lv: 2, q: R`Select every calculation that has an answer (that is, the ones that are **not** undefined).`,
            multi: [[R`$0\div ${a}$`, true], [R`$${a}\div 0$`, false], [R`$${b}\div ${b}$`, true], [R`$0\times ${b}$`, true], [R`$(${a}-${a})\div ${b}$`, true], [R`$${b}\div (${a}-${a})$`, false]], v: 0 / a === 0 && !Number.isFinite(a / 0),
            hint: R`Only one thing is forbidden: dividing **by** zero.`,
            why: [R`$${a}\div0$ would need a number that times $0$ gives $${a}$. There isn't one, so it has no answer.`, R`$${b}\div(${a}-${a})$ is also division by $0$.`, R`The others are fine: $0\div ${a}=0$, $${b}\div ${b}=1$, $0\times ${b}=0$ and $0\div ${b}=0$.`],
          };
        },
        (r) => {
          const c = r.pick([["people", "minibus", "minibuses", "holds"], ["eggs", "box", "boxes", "holds"], ["books", "crate", "crates", "holds"]]), d = r.pick([6, 8, 12, 14, 15, 16]), q = r.int(7, 19), m = r.int(1, d - 1), n = d * q + m, up = r.bool(0.6);
          return {
            lv: 2, q: R`One ${c[1]} ${c[3]} ${d} ${c[0]}. There are ${n} ${c[0]}. ${up ? `How many ${c[2]} are needed to take them all?` : `How many ${c[2]} can be filled completely?`}`, a: up ? q + 1 : q, v: up ? Math.ceil(n / d) : Math.floor(n / d),
            hint: R`Divide, then think about what the remainder means here.`,
            why: [R`$${n}\div ${d}=${q}$ remainder $${m}$.`, up ? R`$${q}$ ${c[2]} leave $${m}$ of the ${c[0]} over, and they need a place too.` : R`The $${m}$ left over are not enough to fill another ${c[1]}.`, up ? R`So $${q}+1=${q + 1}$ are needed.` : R`So $${q}$ can be filled.`],
          };
        },
        (r) => {
          const d = r.int(6, 14), q = r.int(12, 38), m = r.int(1, d - 1);
          return {
            lv: 3, q: R`When a number is divided by $${d}$, the quotient is $${q}$ and the remainder is $${m}$. What is the number?`, a: d * q + m, v: (() => { for (let n = 1; ; n++) if (Math.floor(n / d) === q && n % d === m) return n; })(),
            hint: R`Number = divisor × quotient + remainder.`,
            why: [R`There are $${q}$ full groups of $${d}$, and $${m}$ extra.`, R`$${d}\times ${q}=${d * q}$, then $${d * q}+${m}=${d * q + m}$.`],
          };
        },
        (r) => {
          const cs = r.pick([["red", "blue", "green", "white", "gold"], ["red", "red", "blue", "gold", "green", "white", "black"], ["gold", "red", "blue", "green"]]).slice(), L = cs.length, n = r.int(50, 160), k = (n - 1) % L, m = n % L, q = Math.floor(n / L);
          const wr = [...new Set(cs)].filter((c) => c !== cs[k]).slice(0, 3);
          return {
            lv: 3, q: R`Beads are threaded in this repeating pattern: **${cs.join(", ")}**, then the same again, and so on. What color is bead number ${n}?`, mc: [cs[k], ...wr], v: (() => { let i = 0; for (let b = 1; b < n; b++) i = i + 1 === L ? 0 : i + 1; return cs[i] === cs[k]; })(),
            hint: R`How many whole patterns fit into ${n}, and how many beads are left over?`,
            why: [R`The pattern has $${L}$ beads. $${n}\div ${L}=${q}$ remainder $${m}$.`, m ? R`After $${q}$ full patterns you need $${m}$ more ${m === 1 ? "bead" : "beads"}.` : R`No remainder means bead $${n}$ is the last bead of a pattern.`, R`Bead number $${k + 1}$ in the pattern is ${cs[k]}.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    order: {
      guide: {
        ideas: [
          R`When a calculation has several operations, everyone uses the same order so that everyone gets the same answer.`,
          R`**1.** Parentheses. **2.** Exponents, like $3^2=3\times3$. **3.** Multiply and divide. **4.** Add and subtract.`,
          R`Multiplying and dividing have **equal** rank: do them left to right. So do adding and subtracting.`,
          R`A long fraction bar acts like parentheses: work out the top, work out the bottom, then divide.`,
        ],
        approach: [
          R`Do the innermost parentheses first. Inside them, use the same order.`,
          R`Next work out any powers.`,
          R`Then go left to right doing each $\times$ and $\div$ as you meet it.`,
          R`Finally go left to right doing each $+$ and $-$. Rewrite the whole line after every step.`,
        ],
        ex: [
          { q: R`Work out $20-2\times(5+1)\div3$.`, s: [R`Parentheses: $20-2\times6\div3$.`, R`Multiply and divide, left to right: $2\times6=12$, then $12\div3=4$.`, R`Subtract: $20-4=16$.`], a: R`$16$` },
          { q: R`Work out $5+2\times3^2$.`, s: [R`Power first: $3^2=9$.`, R`Multiply: $2\times9=18$.`, R`Add: $5+18=23$.`], a: R`$23$` },
        ],
        traps: [
          R`$3+4\times5$ is $23$, not $35$. Don't just go left to right.`,
          R`$10-4+3$ is $9$. Addition does **not** come before subtraction.`,
          R`$2\times3^2$ is $18$, not $36$. The power belongs only to the $3$.`,
        ],
        fig: fig.draw(300, 118, [["1", "( )", "parentheses", 2], ["2", "3^2", "exponents", 3], ["3", "× ÷", "left to right", 1], ["4", "+ −", "left to right", 1]].flatMap(([n, s, t, c], i) => [P.rect(20 + i * 14, 6 + i * 27, 260 - i * 28, 24, { c, fill: true, w: 1.4 }), P.text(44 + i * 14, 19 + i * 27, n, { size: 13 }), P.text(118, 20 + i * 27, s, {}), P.text(190, 19 + i * 27, t, { size: 13 })]), "Order: parentheses, exponents, multiply and divide, add and subtract"),
        figcap: R`Start at the top and work down.`,
      },
      qs: [
        (r) => {
          const a = r.int(3, 20), b = r.int(2, 9), c = r.int(3, 9), m = r.bool() && b * c > a ? 0 : 1, e = m ? `${a}+${b}*${c}` : `${a + b * c}-${b}*${c}`, A = m ? a : a + b * c, s = m ? "+" : "-";
          return {
            q: R`Work out $${A}${s}${b}\times ${c}$.`, a: m ? A + b * c : A - b * c, v: MQ.val(e),
            hint: R`Multiply before you ${m ? "add" : "subtract"}.`,
            why: [R`Multiplication comes first: $${b}\times ${c}=${b * c}$.`, R`Then $${A}${s}${b * c}=${m ? A + b * c : A - b * c}$.`],
          };
        },
        (r) => {
          const a = r.int(12, 30), b = r.int(3, 9), c = r.int(2, 9), d = r.int(2, 6), k = r.int(2, 8), e = r.int(2, 6), t = r.bool();
          return t ? {
            q: R`Work out $${a}-${b}+${c}$.`, a: a - b + c, v: MQ.val(`${a}-${b}+${c}`), hint: R`Adding and subtracting have equal rank.`,
            why: [R`Addition and subtraction have equal rank, so go left to right.`, R`$${a}-${b}=${a - b}$, then $${a - b}+${c}=${a - b + c}$.`],
          } : {
            q: R`Work out $${d * k}\div ${d}\times ${e}$.`, a: k * e, v: MQ.val(`${d * k}/${d}*${e}`), hint: R`Multiplying and dividing have equal rank.`,
            why: [R`Multiplication and division have equal rank, so go left to right.`, R`$${d * k}\div ${d}=${k}$, then $${k}\times ${e}=${k * e}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9), d = r.int(2, 12);
          return {
            q: R`Work out $(${a}+${b})\times ${c}-${d}$.`, a: (a + b) * c - d, v: MQ.val(`(${a}+${b})*${c}-${d}`),
            why: [R`Parentheses first, then multiply, then subtract.`, R`$${a}+${b}=${a + b}$, and $${a + b}\times ${c}=${(a + b) * c}$.`, R`$${(a + b) * c}-${d}=${(a + b) * c - d}$.`],
          };
        },
        (r) => {
          const a = r.int(20, 40), d = r.int(2, 5), k = r.int(2, 6), c = r.int(2, 9), o = [R`$${d * k}\div ${d}$`, R`$${a}-${d * k}$`, R`$${d}+${c}$`, R`$${a}+${c}$`];
          return {
            q: R`Which step do you do **first** in $${a}-${d * k}\div ${d}+${c}$?`, mc: o, v: MQ.val(`${a}-${d * k}/${d}+${c}`) === a - k + c,
            hint: R`There are no parentheses or powers. Which operations come next in rank?`,
            why: [R`Multiplying and dividing come before adding and subtracting.`, R`So do $${d * k}\div ${d}=${k}$ first. The line becomes $${a}-${k}+${c}$, which is $${a - k + c}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 5), b = r.int(2, 5), p = r.pick([2, 2, 3]), bb = p === 3 ? r.int(2, 4) : r.int(3, 9), c = r.int(2, 15), V = bb ** p;
          return {
            lv: 2, q: R`Work out $${c}+${a}\times ${bb}^{${p}}$.`, a: c + a * V, v: MQ.val(`${c}+${a}*${bb}^${p}`),
            hint: R`The exponent belongs only to the $${bb}$. Do it first.`,
            why: [R`Power first: $${bb}^{${p}}=${Array(p).fill(bb).join("\\times ")}=${V}$.`, R`Multiply: $${a}\times ${V}=${a * V}$.`, R`Add: $${c}+${a * V}=${c + a * V}$.`],
          };
        },
        (r) => {
          const k = r.int(3, 9), b = r.int(2, 6), c = r.int(3, 15), dd = r.int(2, 9), e = r.int(1, dd - 1 || 1), top = b * k; let x = r.int(1, top - 1), bot = b;
          const p = b + e;
          return {
            lv: 2, q: R`Work out $\dfrac{${x}+${top - x}}{${p}-${e}}+${c}$.`, a: k + c, v: MQ.val(`(${x}+${top - x})/(${p}-${e})+${c}`),
            hint: R`The fraction bar works like parentheses around the top and around the bottom.`,
            why: [R`Work out the top and the bottom separately: $${x}+${top - x}=${top}$ and $${p}-${e}=${bot}$.`, R`Divide: $${top}\div ${bot}=${k}$.`, R`Add: $${k}+${c}=${k + c}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 6), d = r.int(2, 6), c = d + r.int(2, 6), b = c - d + r.int(2, 9), e = r.int(2, 9), X = a * (b - (c - d)) + e;
          return {
            lv: 2, q: R`Work out $${a}\times[${b}-(${c}-${d})]+${e}$.`, a: X, v: MQ.val(`${a}*(${b}-(${c}-${d}))+${e}`),
            hint: R`Start with the innermost parentheses.`,
            why: [R`Innermost first: $${c}-${d}=${c - d}$.`, R`Then the square brackets: $${b}-${c - d}=${b - c + d}$.`, R`Multiply, then add: $${a}\times ${b - c + d}=${a * (b - c + d)}$ and $${a * (b - c + d)}+${e}=${X}$.`],
          };
        },
        (r) => {
          let a, b, c, d, V; do { a = r.int(2, 9); b = r.int(2, 9); c = r.int(4, 9); d = r.int(1, 3); V = [(a + b) * c - d, a + b * (c - d), (a + b) * (c - d), a + b * c - d]; } while (new Set(V).size < 4);
          const E = [R`$(${a}+${b})\times ${c}-${d}$`, R`$${a}+${b}\times(${c}-${d})$`, R`$(${a}+${b})\times(${c}-${d})$`, R`$${a}+(${b}\times ${c})-${d}$`], S = [`(${a}+${b})*${c}-${d}`, `${a}+${b}*(${c}-${d})`, `(${a}+${b})*(${c}-${d})`], k = r.int(0, 2);
          return {
            lv: 3, q: R`Where should parentheses go in $${a}+${b}\times ${c}-${d}$ to make the answer $${V[k]}$?`, mc: [E[k], ...E.filter((_, i) => i !== k)], v: MQ.val(S[k]) === V[k],
            hint: R`Work out each choice. Parentheses always go first.`,
            why: [R`Work out each one:`, ...E.map((e, i) => R`${e} gives $${V[i]}$.`).sort((x, y) => (x.includes(`$${V[k]}$`) ? 1 : 0) - (y.includes(`$${V[k]}$`) ? 1 : 0))],
          };
        },
        (r) => {
          const n = r.int(3, 6), p = r.int(2, 5), m = r.int(2, 5), q = p + r.int(1, 3), T = r.pick([50, 60, 100].filter((t) => t > n * p + m * q)), nm = r.pick(NAMES), ans = T - (n * p + m * q);
          return {
            lv: 3, q: R`${nm} buys ${n} notebooks at ${p} dollars each and ${m} pens at ${q} dollars each, and pays with ${T} dollars. Which calculation gives the change?`,
            mc: [R`$${T}-(${n}\times ${p}+${m}\times ${q})$`, R`$${T}-${n}\times ${p}+${m}\times ${q}$`, R`$(${T}-${n})\times ${p}+${m}\times ${q}$`, R`$${T}-(${n}+${m})\times(${p}+${q})$`],
            v: [MQ.val(`${T}-${n}*${p}+${m}*${q}`), MQ.val(`(${T}-${n})*${p}+${m}*${q}`), MQ.val(`${T}-(${n}+${m})*(${p}+${q})`)].every((x) => x !== ans),
            hint: R`The change is what's left after taking away the **whole** bill.`,
            why: [R`The bill is $${n}\times ${p}+${m}\times ${q}=${n * p}+${m * q}=${n * p + m * q}$ dollars.`, R`All of it is taken from $${T}$, so the bill needs parentheses.`, R`Without them, the cost of the pens would be **added** to the change. The right one gives $${ans}$ dollars.`],
          };
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    word: {
      guide: {
        ideas: [
          R`**Add** when amounts are joined or something grows. **Subtract** for what is left, or how many more or fewer.`,
          R`**Multiply** for equal groups: "$5$ boxes of $12$", "$3$ times as many", "$8$ dollars each".`,
          R`**Divide** to share equally, to find how many groups, or to find the amount in one group.`,
          R`Many problems take two or three steps. The answer to one step becomes a number in the next.`,
        ],
        approach: [
          R`Read it all, then say in your own words what is being asked.`,
          R`List what you know, with units. Cross out numbers you don't need.`,
          R`Draw a quick bar picture: equal boxes for equal parts, a longer bar for a bigger amount.`,
          R`Do one step at a time and write what each result means.`,
          R`Check that the answer is a sensible size and answers the question that was asked.`,
        ],
        ex: {
          q: R`Mia has $4$ times as many cards as Sam. Together they have $60$. How many does Mia have?`,
          s: [R`Draw Sam as $1$ box. Mia is then $4$ boxes. That is $5$ equal boxes altogether.`, R`One box is $60\div5=12$.`, R`Mia has $4$ boxes: $4\times12=48$. Check: $48+12=60$.`],
          a: R`$48$`,
          fig: barFig([["Sam", [[44, "12", 2]]], ["Mia", [[44, "12"], [44, "12"], [44, "12"], [44, "12"]]]]),
        },
        traps: [
          R`"More" doesn't always mean add. "Tom has $8$ more than Ann. Tom has $20$. How many has Ann?" needs $20-8$.`,
          R`Don't stop early. If the question asks for the change, the total cost is not the answer.`,
          R`Not every number in the story has to be used.`,
        ],
      },
      qs: [
        (r) => {
          const d = r.int(12, 38), t = d + r.int(24, 60), [p, q] = r.sample(NAMES, 2), it = r.pick(["marbles", "shells", "stamps", "badges"]);
          return {
            q: R`${p} has ${t} ${it}. That is ${d} more than ${q} has. How many ${it} does ${q} have?`, a: t - d, v: (() => { let x = 0; while (x + d !== t) x++; return x; })(),
            hint: R`Who has more? Should the answer be bigger or smaller than $${t}$?`,
            why: [R`${p} has more, so ${q}'s number is smaller than $${t}$.`, R`Take away the extra: $${t}-${d}=${t - d}$.`],
            whyfig: barFig([[p, [[t - d, "same as " + q], [d, d, 2]]], [q, [[t - d, "?"]]]], 220 / t),
          };
        },
        (r) => {
          const c = r.pick([["boxes", "pencils"], ["bags", "apples"], ["trays", "muffins"], ["packs", "cards"]]), n = r.int(6, 14), m = r.int(8, 24), g = r.int(15, 45);
          return {
            q: R`A shop has ${n} ${c[0]} with ${m} ${c[1]} in each. It sells ${g} ${c[1]}. How many ${c[1]} are left?`, a: n * m - g, v: num.sum(() => m, 1, n) - g,
            hint: R`First find how many there were at the start.`,
            why: [R`Equal groups means multiply: $${n}\times ${m}=${n * m}$ at the start.`, R`Selling takes away: $${n * m}-${g}=${n * m - g}$.`],
          };
        },
        (r) => {
          const a = r.int(6, 15), n = r.int(3, 8), b = r.int(3, 9), nm = r.pick(NAMES), ex = r.int(2, 5);
          const C = [
            [R`${nm} reads ${a} pages a day for ${n} days, then ${b} more pages. Which calculation gives the total number of pages?`, R`$${a}\times ${n}+${b}$`, [R`$${a}\times(${n}+${b})$`, R`$${a}+${n}+${b}$`, R`$${a}\times ${n}-${b}$`], R`$${n}$ days of $${a}$ pages is $${a}\times ${n}$.`, R`The $${b}$ extra pages are added once, so $${a}\times ${n}+${b}=${a * n + b}$.`],
            [R`${nm} has ${a * ex + b} stickers, gives ${b} away and shares the rest equally among ${ex} friends. Which calculation gives each friend's share?`, R`$(${a * ex + b}-${b})\div ${ex}$`, [R`$${a * ex + b}-${b}\div ${ex}$`, R`$${a * ex + b}\div ${ex}-${b}$`, R`$(${a * ex + b}+${b})\div ${ex}$`], R`After giving $${b}$ away there are $${a * ex + b}-${b}=${a * ex}$ left.`, R`All of that is shared among $${ex}$, so the subtraction goes in parentheses: $(${a * ex + b}-${b})\div ${ex}=${a}$.`],
            [R`Each of ${n} tables has ${a} adults and ${b} children. Which calculation gives the number of people?`, R`$${n}\times(${a}+${b})$`, [R`$${n}\times ${a}+${b}$`, R`$${n}+${a}+${b}$`, R`$${n}\times ${a}\times ${b}$`], R`One table has $${a}+${b}=${a + b}$ people.`, R`There are $${n}$ such tables, so $${n}\times(${a}+${b})=${n * (a + b)}$.`],
          ], k = r.pick(C);
          return { q: k[0], mc: [k[1], ...k[2]], hint: R`Say the story one step at a time. What happens first?`, why: [k[3], k[4]] };
        },
        (r) => {
          const p = r.int(6, 14), h = r.int(5, 9), w = r.int(3, 6), b = r.int(20, 80), age = r.int(17, 45), nm = r.pick(NAMES);
          return {
            lv: 2, q: R`${nm} is ${age} and works ${h} hours a day, ${w} days a week, for ${p} dollars an hour. This week there is also a bonus of ${b} dollars. How many dollars does ${nm} earn this week?`, a: p * h * w + b, v: num.sum(() => num.sum(() => p, 1, h), 1, w) + b,
            hint: R`One number in the story isn't needed. Start with the number of hours in the week.`,
            why: [R`The age doesn't matter. Hours this week: $${h}\times ${w}=${h * w}$.`, R`Pay for those hours: $${h * w}\times ${p}=${h * w * p}$ dollars.`, R`Add the bonus once: $${h * w * p}+${b}=${h * w * p + b}$ dollars.`],
          };
        },
        (r) => {
          const k = r.int(3, 6), x = r.int(8, 25), [p, q] = r.sample(NAMES, 2), T = (k + 1) * x, big = r.bool(), U = Math.floor(200 / k);
          return {
            lv: 2, q: R`${p} saved ${k} times as much money as ${q}. Together they saved ${T} dollars. How many dollars did ${big ? p : q} save?`, a: big ? k * x : x, v: (() => { let s = 1; while (s + k * s < T) s++; return big ? T - s : s; })(),
            fig: barFig([[q, [[U, "", 2]]], [p, Array(k).fill([U, ""])]]),
            hint: R`How many equal boxes are there altogether?`,
            why: [R`${q} is $1$ box and ${p} is $${k}$ boxes: $${k + 1}$ equal boxes make $${T}$.`, R`One box is $${T}\div ${k + 1}=${x}$.`, big ? R`${p} has $${k}$ boxes: $${k}\times ${x}=${k * x}$ dollars.` : R`${q} has one box, so ${q} saved $${x}$ dollars.`],
          };
        },
        (r) => {
          const n = r.int(4, 9), p = r.int(12, 29), dep = r.int(40, 120), m = n * p, price = m + dep;
          return {
            lv: 2, q: R`A bike costs ${price} dollars. You pay ${dep} dollars now and the rest in ${n} equal monthly payments. How many dollars is each payment?`, a: p, v: (price - dep) / n,
            hint: R`How much is still owed after the first ${dep} dollars?`,
            why: [R`Still to pay: $${price}-${dep}=${m}$ dollars.`, R`Split equally over $${n}$ months: $${m}\div ${n}=${p}$ dollars.`],
          };
        },
        (r) => {
          const s = r.int(24, 70), d = 2 * r.int(4, 17), [p, q] = r.sample(NAMES, 2), T = 2 * s + d;
          return {
            lv: 3, q: R`${p} and ${q} have ${T} cards altogether. ${p} has ${d} more than ${q}. How many cards does ${p} have?`, a: s + d, v: (() => { for (let x = 0; x <= T; x++) if (x - (T - x) === d) return x; })(),
            fig: barFig([[p, [[130, ""], [60, "+" + d, 2]]], [q, [[130, ""]]]]),
            hint: R`Take away the extra ${d} first. What is left is two equal bars.`,
            why: [R`Without the extra, the two bars are equal: $${T}-${d}=${T - d}$.`, R`Each equal bar is $${T - d}\div2=${s}$, so ${q} has $${s}$.`, R`${p} has $${s}+${d}=${s + d}$. Check: $${s + d}+${s}=${T}$.`],
          };
        },
        (r) => {
          const k = r.int(3, 6), x = r.int(8, 24), b = r.int(5, 20), c = r.int(4, 15), e = k * x + b - c;
          return {
            lv: 3, q: R`A bus leaves with some people on it. At the first stop the number of people becomes ${k} times as big. At the second, ${b} people get on. At the third, ${c} get off. Now there are ${e} people. How many were on the bus when it left?`, a: x, v: (() => { for (let t = 1; ; t++) if (t * k + b - c === e) return t; })(),
            hint: R`Work backwards from the end, undoing each stop.`,
            why: [R`Start at the end, with $${e}$. Undo "$${c}$ get off": $${e}+${c}=${e + c}$.`, R`Undo "$${b}$ get on": $${e + c}-${b}=${k * x}$.`, R`Undo "$${k}$ times as big": $${k * x}\div ${k}=${x}$.`],
          };
        },
        (r) => {
          const a = r.int(18, 40), b = a + r.int(6, 18), h = r.int(4, 9), m = r.int(2, 5), tot = a * h + b * m;
          return {
            lv: 3, q: R`An old machine makes ${a} toys an hour. A new one makes ${b} an hour. The old one runs alone for ${h} hours, then stops and the new one runs for ${m} hours. How many more toys would the new machine have made if it had run for all ${h + m} hours?`, a: (b - a) * h, v: b * (h + m) - tot,
            hint: R`Find what was really made, and what the new machine would have made alone.`,
            why: [R`Really made: $${a}\times ${h}+${b}\times ${m}=${a * h}+${b * m}=${tot}$.`, R`New machine for all $${h + m}$ hours: $${b}\times ${h + m}=${b * (h + m)}$.`, R`Difference: $${b * (h + m)}-${tot}=${(b - a) * h}$ toys.`],
          };
        },
      ],
    },
  });
})();
