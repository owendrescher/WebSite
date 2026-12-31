/* Stochastic Processes */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* exact rationals [n, d] */
  const q = (n, d = 1) => { const g = n === 0 ? Math.abs(d) : f.gcd(n, d), s = d < 0 ? -1 : 1; return [(s * n) / g + 0, (s * d) / g]; };
  const qa = (a, b) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), qs = (a, b) => qa(a, [-b[0], b[1]]), qm = (a, b) => q(a[0] * b[0], a[1] * b[1]), qd = (a, b) => q(a[0] * b[1], a[1] * b[0]);
  const T = (x) => f.frac(x[0], x[1]), A = (x) => f.fr(x[0], x[1]), V = (x) => x[0] / x[1];
  const solve = (M, b) => {
    const n = M.length, a = M.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      const p = a.findIndex((r, i) => i >= c && r[c][0] !== 0); if (p < 0) return null;
      [a[c], a[p]] = [a[p], a[c]]; const k = a[c][c]; a[c] = a[c].map((x) => qd(x, k));
      for (let i = 0; i < n; i++) if (i !== c && a[i][c][0]) { const m = a[i][c]; a[i] = a[i].map((x, j) => qs(x, qm(m, a[c][j]))); }
    }
    return a.map((r) => r[n]);
  };
  /* stationary vector of a rate or (P - I) matrix given as integer rows N summing to 0 */
  const stat = (N) => { const n = N.length, M = N.map((_, j) => N.map((_, i) => (j === n - 1 ? q(1) : q(N[i][j])))); return solve(M, N.map((_, j) => q(j === n - 1 ? 1 : 0))); };
  const pmat = (N, d) => R`\begin{pmatrix}` + N.map((r) => r.map((x) => f.frac(x, d)).join("&")).join(R`\\`) + R`\end{pmatrix}`;
  const mv = (v, M) => M[0].map((_, j) => v.reduce((s, x, i) => s + x * M[i][j], 0));
  const cl = (a, b, e = 1e-5) => Math.abs(a - b) < e * Math.max(1, Math.abs(a), Math.abs(b));
  const row = (r, d) => { const a = r.int(0, d), b = r.int(0, d - a); return [a, b, d - a - b]; };
  const irr = (N) => { const n = N.length, reach = (s) => { const S = new Set([s]), Q = [s]; while (Q.length) { const x = Q.pop(); N[x].forEach((v, j) => { if (v > 0 && !S.has(j)) { S.add(j); Q.push(j); } }); } return S.size === n; }; return N.every((_, i) => reach(i)); };
  const gauss = (g, s = 1) => num.int((z) => (g(s * z) * Math.exp((-z * z) / 2)) / Math.sqrt(2 * Math.PI), -10, 10, 800);
  const RK = (F, y, t, n = 800) => { const h = t / n; for (let i = 0; i < n; i++) { const a = F(y), b = F(y.map((v, j) => v + (h / 2) * a[j])), c = F(y.map((v, j) => v + (h / 2) * b[j])), d = F(y.map((v, j) => v + h * c[j])); y = y.map((v, j) => v + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); } return y; };

  /* Brownian path for pictures, fixed seed */
  const bm = (seed, n = 160) => { const r = MQ.rng(seed), o = [0]; for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < 12; k++) s += r.next(); o.push(o[i] + (s - 6) / Math.sqrt(n)); } return o; };
  const path = (pts, X, Y, o) => P.poly(pts.map((y, i) => [X(i), Y(y)]), { open: true, w: 1.6, ...o });

  MQ.add("stochastic", {
    markov: {
      guide: {
        ideas: [
          R`$(X_n)$ is a **Markov chain** with transition matrix $P$ if $\P(X_{n+1}=j\mid X_0,\dots,X_n)=P_{X_nj}$. Then $\P_i(X_n=j)=(P^n)_{ij}$ and a row distribution evolves by $\mu\mapsto\mu P$.`,
          R`**Strong Markov property:** if $\tau$ is a stopping time, then on $\{\tau<\infty\}$, $(X_{\tau+n})_n$ is a chain started from $X_\tau$, independent of the past given $X_\tau$.`,
          R`$i,j$ **communicate** if each can reach the other. Recurrence and period are the same for all states of a class. Every closed finite class is recurrent, every non-closed class is transient.`,
          R`$i$ is recurrent iff $\P_i(\text{return})=1$ iff $\sum_n(P^n)_{ii}=\infty$. If transient, the number of visits is geometric.`,
          R`The period of $i$ is $\gcd\{n\ge1:(P^n)_{ii}>0\}$.`,
        ],
        approach: [
          R`Draw the arrows with positive probability. Read off classes, closed or not, and cycle lengths.`,
          R`For a few steps, multiply matrices or sum over paths. For $P^n$ in general, diagonalize.`,
          R`To prove recurrence or transience, estimate $\sum_n(P^n)_{ii}$, or compute a return probability by first-step analysis.`,
          R`To check if a process is Markov: does the future depend on the past only through the present value?`,
        ],
        ex: {
          q: R`Show that simple random walk on $\Z$ is recurrent.`,
          s: [R`$(P^{2n})_{00}=\binom{2n}n2^{-2n}\sim\frac1{\sqrt{\pi n}}$ by Stirling, and odd powers give $0$.`, R`$\sum_n\frac1{\sqrt{\pi n}}=\infty$.`],
          a: R`Recurrent. In $\Z^3$ the terms are of order $n^{-3/2}$, which is summable: transient.`,
        },
        traps: [
          R`A function $g(X_n)$ of a Markov chain is usually **not** Markov.`,
          R`Recurrence is about returning with probability $1$, not about returning quickly. The expected return time can be infinite.`,
          R`A closed class in an **infinite** chain may be transient: biased walk on $\Z$.`,
        ],
        fig: fig.graph({ 1: [0, 0.5], 2: [0.33, 0.5], 3: [0.72, 0.3], 4: [1, 0.85], 5: [0.6, 1] }, [["1", "2"], ["2", "1"], ["2", "3"], ["3", "4"], ["4", "5"], ["5", "3"]], { directed: true, w: 300, h: 180 }),
        figcap: R`$\{1,2\}$ is not closed, so it is transient (period $2$). $\{3,4,5\}$ is closed and recurrent with period $3$.`,
      },
      qs: [
        (r) => {
          const d = r.int(3, 5); let N; do N = [row(r, d), row(r, d), row(r, d)]; while (!irr(N) || N.some((w) => w.includes(d)));
          const i = r.int(0, 2), j = r.int(0, 2), s = [0, 1, 2].map((k) => N[i][k] * N[k][j]), n = s[0] + s[1] + s[2]; let x = [0, 0, 0]; x[i] = 1; const D = N.map((w) => w.map((t) => t / d)); x = mv(mv(x, D), D);
          return {
            q: R`A chain on $\{1,2,3\}$ has $P=${pmat(N, d)}$. Find $\P(X_2=${j + 1}\mid X_0=${i + 1})$.`, a: f.fr(n, d * d), v: x[j],
            why: [R`Sum over the intermediate state: $(P^2)_{${i + 1}${j + 1}}=\sum_kP_{${i + 1}k}P_{k${j + 1}}$.`, R`$=\frac{${s.join("+")}}{${d * d}}=${f.frac(n, d * d)}$.`],
          };
        },
        (r) => {
          const d = r.int(4, 10); let a, b; do { a = r.int(1, d - 2); b = r.int(1, d - 2); } while (a + b >= d);
          const s = a + b, an = `${b / f.gcd(b, s)}/${s / f.gcd(b, s)}+${a / f.gcd(a, s)}/${s / f.gcd(a, s)}*(${f.fr(d - s, d)})^n`;
          return {
            lv: 2, q: R`A two-state chain moves $1\to2$ with probability $${f.frac(a, d)}$ and $2\to1$ with probability $${f.frac(b, d)}$, else stays. Find $\P(X_n=1\mid X_0=1)$ as a function of $n$.`, a: an, in: "n", at: [1, 2, 5], v: (n) => { let x = [1, 0]; for (let i = 0; i < n; i++) x = mv(x, [[1 - a / d, a / d], [b / d, 1 - b / d]]); return x[0]; },
            hint: R`The eigenvalues of $P$ are $1$ and $1-${f.frac(a, d)}-${f.frac(b, d)}$.`,
            why: [R`The second eigenvalue is $1-${f.frac(a, d)}-${f.frac(b, d)}=${f.frac(d - s, d)}$, so the answer has the form $c_0+c_1\left(${f.frac(d - s, d)}\right)^n$.`, R`As $n\to\infty$ it tends to $\pi_1=\frac{${f.frac(b, d)}}{${f.frac(s, d)}}=${f.frac(b, s)}$, so $c_0=${f.frac(b, s)}$.`, R`At $n=0$ it is $1$, so $c_1=${f.frac(a, s)}$.`],
          };
        },
        (r) => {
          const m = r.int(2, 12); let n; do n = r.int(2, 14); while (n === m); const g = f.gcd(m, n), S = new Set([0]); for (let k = 1; k <= 60; k++) if ((k >= m && S.has(k - m)) || (k >= n && S.has(k - n))) S.add(k);
          const v = [...S].filter((x) => x).reduce((p, x) => f.gcd(p, x));
          return {
            q: R`From state $0$ a chain picks one of two directed cycles, each with probability $\frac12$, and follows it back to $0$ deterministically. The cycles have lengths $${m}$ and $${n}$. What is the period of the chain?`, a: g, v,
            why: [R`Return times to $0$ are exactly the sums of copies of $${m}$ and $${n}$.`, R`The gcd of all of them is $\gcd(${m},${n})=${g}$.`, g === 1 ? R`So the chain is aperiodic, although $(P^n)_{00}$ is $0$ for some small $n$.` : R`So $(P^n)_{00}=0$ unless $${g}$ divides $n$. All states share this period because the chain is irreducible.`],
          };
        },
        {
          lv: 2, fig: fig.graph({ 1: [0, 0.15], 2: [0, 1], 3: [0.42, 0.5], 4: [0.8, 0.15], 5: [1, 1], 6: [0.65, 1] }, [["1", "2"], ["2", "1"], ["3", "1"], ["3", "4"], ["4", "5"], ["5", "6"], ["6", "4"], ["6", "5"]], { directed: true, w: 290, h: 190 }),
          q: R`The arrows are the transitions with positive probability. Which statements are true?`,
          multi: [[R`State $3$ is transient`, true], [R`The class $\{4,5,6\}$ is recurrent`, true], [R`The class $\{4,5,6\}$ has period $3$`, false], [R`State $1$ has period $2$`, true], [R`The chain has exactly one stationary distribution`, false]],
          why: [R`From $3$ you leave and never come back. $\{1,2\}$ and $\{4,5,6\}$ are closed and finite, so both are recurrent.`, R`$\{4,5,6\}$ contains the cycles $4\to5\to6\to4$ of length $3$ and $5\to6\to5$ of length $2$, so its period is $1$. $1\to2\to1$ is the only cycle in the first class.`, R`Each closed class carries its own stationary distribution, so there are infinitely many mixtures.`],
        },
        {
          lv: 2, q: R`$S_n$ is simple random walk on $\Z$ from $0$, and $(X_n)$ is a Markov chain with state space $E$. Which processes are always Markov chains?`,
          multi: [[R`$|S_n|$`, true], [R`$M_n=\max_{k\le n}S_k$`, false], [R`$(X_n,X_{n+1})$`, true], [R`$X_{2n}$`, true], [R`$g(X_n)$ for an arbitrary function $g$ on $E$`, false]],
          hint: R`For each one, ask whether knowing more of the past would change the prediction of the next value.`,
          why: [R`$|S_n|$: by symmetry, from $k>0$ it moves to $k\pm1$ with probability $\frac12$ whatever the sign of $S_n$.`, R`$M_n$: if it has just increased, $S_n=M_n$ and it increases next with probability $\frac12$. If it has been constant for a step, that probability is smaller.`, R`Pairs and every-second-step samples of a chain are chains. Merging states by $g$ usually destroys the property.`],
        },
        {
          lv: 2, q: R`Which chains are recurrent?`,
          multi: [[R`Simple random walk on $\Z^2$`, true], [R`Simple random walk on $\Z^3$`, false], [R`The walk on $\Z$ stepping $+1$ with probability $0.51$ and $-1$ with probability $0.49$`, false], [R`An irreducible chain on a finite set`, true], [R`Simple random walk on the infinite binary tree (every vertex of degree $3$)`, false]],
          why: [R`On $\Z^2$, $(P^{2n})_{00}\sim\frac1{\pi n}$, not summable. On $\Z^3$ it is of order $n^{-3/2}$, summable.`, R`The biased walk has $S_n/n\to0.02$, so it drifts to $+\infty$.`, R`In a finite irreducible chain some state is visited infinitely often, hence all are. On the tree the distance from the root increases with probability $\frac23$.`],
        },
        {
          lv: 2, q: R`Order the proof that recurrence is a class property: $i$ recurrent and $i\leftrightarrow j$ imply $j$ recurrent.`,
          order: [R`Choose $k,l$ with $(P^k)_{ij}>0$ and $(P^l)_{ji}>0$`, R`For every $n$: $(P^{l+n+k})_{jj}\ge(P^l)_{ji}(P^n)_{ii}(P^k)_{ij}$`, R`Sum over $n$: $\sum_m(P^m)_{jj}\ge(P^l)_{ji}(P^k)_{ij}\sum_n(P^n)_{ii}$`, R`The right side is $\infty$, because $i$ is recurrent`, R`So $\sum_m(P^m)_{jj}=\infty$ and $j$ is recurrent`],
          why: [R`Communication supplies the two positive constants. The inequality counts only those loops at $j$ that pass through $i$ at given times.`],
        },
        {
          lv: 3, q: R`Prove that state $i$ is recurrent if and only if $\sum_{n\ge1}(P^n)_{ii}=\infty$.`,
          proof: {
            model: [R`Let $N=\sum_{n\ge1}\mathbf 1\{X_n=i\}$ be the number of returns. By monotone convergence $\E_iN=\sum_{n\ge1}\P_i(X_n=i)=\sum_{n\ge1}(P^n)_{ii}$.`, R`Let $\tau_k$ be the time of the $k$-th return and $\rho=\P_i(\tau_1<\infty)$. Each $\tau_k$ is a stopping time with $X_{\tau_k}=i$ on $\{\tau_k<\infty\}$.`, R`By the strong Markov property $\P_i(\tau_{k+1}<\infty)=\P_i(\tau_k<\infty)\,\rho$. By induction $\P_i(N\ge k)=\P_i(\tau_k<\infty)=\rho^k$.`, R`So $\E_iN=\sum_{k\ge1}\P_i(N\ge k)=\sum_{k\ge1}\rho^k$.`, R`This is infinite if $\rho=1$ and equals $\frac\rho{1-\rho}<\infty$ if $\rho<1$. Since recurrence means $\rho=1$, the claim follows.`],
            rubric: [R`Identifies the series with the expected number of returns`, R`Uses the **strong** Markov property at return times to get $\P_i(N\ge k)=\rho^k$`, R`Computes the geometric series in both cases`],
          },
        },
      ],
    },

    station: {
      guide: {
        ideas: [
          R`$\pi$ is **stationary** if $\pi P=\pi$ and $\sum\pi_i=1$. An irreducible chain has one iff it is **positive recurrent**. It is then unique, with $\pi_i=1/\E_i[\text{return time to }i]$.`,
          R`**Convergence:** if $P$ is irreducible, aperiodic and has stationary distribution $\pi$, then $\sum_j|(P^n)_{ij}-\pi_j|\to0$ for every $i$.`,
          R`**Ergodic theorem:** if $P$ is irreducible with stationary $\pi$ and $\sum\pi_i|g(i)|<\infty$, then $\frac1n\sum_{k<n}g(X_k)\to\sum_i\pi_ig(i)$ a.s. No aperiodicity needed.`,
          R`**Detailed balance** $\pi_iP_{ij}=\pi_jP_{ji}$ implies stationarity. Random walk on a finite graph has $\pi_i=\frac{\deg i}{2|E|}$.`,
          R`If $P$ is doubly stochastic on $N$ states, the uniform distribution is stationary.`,
        ],
        approach: [
          R`Try detailed balance first. It always works for birth-death chains and walks on graphs.`,
          R`Otherwise solve $\pi P=\pi$: one balance equation is redundant, so replace it by $\sum\pi_i=1$.`,
          R`For a mean return time, compute $\pi_i$ and invert.`,
          R`For limits, check irreducible and aperiodic. If periodic, only averages converge.`,
        ],
        ex: {
          q: R`A chain has $P=\begin{pmatrix}0&1\\\frac13&\frac23\end{pmatrix}$. Find $\pi$ and $\lim(P^n)_{11}$.`,
          s: [R`Balance across the cut: $\pi_1\cdot1=\pi_2\cdot\frac13$.`, R`With $\pi_1+\pi_2=1$: $\pi=\left(\frac14,\frac34\right)$.`, R`Irreducible, and state $2$ has a loop, so aperiodic: $(P^n)_{11}\to\frac14$.`],
          a: R`$\pi=(\frac14,\frac34)$, limit $\frac14$`,
        },
        traps: [
          R`$\pi$ is a **left** eigenvector. $Px=x$ has the constant vectors as solutions.`,
          R`Without aperiodicity $P^n$ may oscillate even though $\pi$ exists.`,
          R`A recurrent infinite chain may have no stationary distribution: simple random walk on $\Z$ has only the constant measure, of infinite mass.`,
        ],
      },
      qs: [
        (r) => {
          const d = r.int(3, 6); let N, p; do { N = [row(r, d), row(r, d), row(r, d)]; p = irr(N) ? stat(N.map((w, i) => w.map((x, j) => x - (i === j ? d : 0)))) : null; } while (!p || p.some((x) => x[1] > 60));
          let x = [1, 0, 0]; const L = N.map((w, i) => w.map((t, j) => t / d / 2 + (i === j ? 0.5 : 0))); for (let i = 0; i < 4000; i++) x = mv(x, L);
          return {
            q: R`Find the stationary distribution of $P=${pmat(N, d)}$.`, a: p.map(A), labels: [R`\pi_1`, R`\pi_2`, R`\pi_3`], v: x,
            hint: R`Solve $\pi P=\pi$ using two of the three equations together with $\pi_1+\pi_2+\pi_3=1$.`,
            why: [R`$\pi P=\pi$ reads $\pi_j=\sum_i\pi_iP_{ij}$. Multiplying by $${d}$: $${d}\pi_1=${f.lc(N.map((w) => w[0]), [R`\pi_1`, R`\pi_2`, R`\pi_3`])}$ and $${d}\pi_2=${f.lc(N.map((w) => w[1]), [R`\pi_1`, R`\pi_2`, R`\pi_3`])}$.`, R`Together with $\pi_1+\pi_2+\pi_3=1$ the solution is $\pi=\left(${p.map(T).join(",")}\right)$.`],
          };
        },
        (r) => {
          const nm = ["A", "B", "C", "D", "E"], pos = { A: [0, 0.2], B: [0.5, 0], C: [1, 0.3], D: [0.8, 1], E: [0.15, 1] };
          let E, dg; do { E = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (r.bool(0.55)) E.push([i, j]); dg = nm.map((_, i) => E.filter((e) => e.includes(i)).length); } while (!irr(nm.map((_, i) => nm.map((_, j) => (E.some((e) => e.includes(i) && e.includes(j) && i !== j) ? 1 : 0)))));
          const s = r.int(0, 4), W = nm.map((_, i) => nm.map((_, j) => (i !== j && E.some((e) => e.includes(i) && e.includes(j)) ? 1 / dg[i] : 0)));
          /* expected return by solving hitting times numerically */
          let h = nm.map(() => 0); for (let it = 0; it < 20000; it++) h = h.map((_, i) => (i === s ? 0 : 1 + W[i].reduce((t, w, j) => t + w * h[j], 0)));
          return {
            q: R`A particle on this graph moves each second to a uniformly chosen neighbor. Started at ${nm[s]}, what is the expected time until it first returns to ${nm[s]}?`, fig: fig.graph(pos, E.map(([i, j]) => [nm[i], nm[j]]), { w: 270, h: 180 }), a: f.fr(2 * E.length, dg[s]), v: 1 + W[s].reduce((t, w, j) => t + w * h[j], 0),
            hint: R`Find $\pi$ by detailed balance.`,
            why: [R`$\pi_i\propto\deg(i)$, since then $\pi_iP_{ij}$ is the same constant in both directions along each edge.`, R`The degrees sum to $2|E|=${2 * E.length}$ and $\deg(${nm[s]})=${dg[s]}$, so $\pi_{${nm[s]}}=${f.frac(dg[s], 2 * E.length)}$.`, R`The expected return time is $\frac1{\pi}=${f.frac(2 * E.length, dg[s])}$.`],
          };
        },
        (r) => {
          const N = r.int(4, 10), k = r.int(0, N), b = f.binom(N, k); let w = 1, tot = 1, wk = 1; for (let i = 0; i < N; i++) { w *= (N - i) / N / ((i + 1) / N); tot += w; if (i + 1 === k) wk = w; }
          return {
            lv: 2, q: R`Two boxes hold $${N}$ balls in total. Each step, a uniformly chosen ball is moved to the other box. Box A now has $${k}$ ball${k === 1 ? "" : "s"}. What is the expected time until it next has $${k}$ again?`, a: f.fr(2 ** N, b), v: tot / wk,
            hint: R`Look for a stationary distribution by thinking of each ball separately.`,
            why: [R`In equilibrium each ball is equally likely to be in either box: $\pi_i=\binom{${N}}i2^{-${N}}$. It satisfies detailed balance: $\pi_i\frac{${N}-i}{${N}}=\pi_{i+1}\frac{i+1}{${N}}$.`, R`$\pi_{${k}}=\frac{${b}}{${2 ** N}}$, so the expected return time is $${f.frac(2 ** N, b)}$.`],
          };
        },
        (r) => {
          const d = r.int(4, 9), a = r.int(1, d - 1), b = r.int(1, d - 1), u = r.int(-9, 9), w = u + r.nz(-9, 9), n = b * u + a * w, s = a + b;
          let x = [1, 0]; const L = [[1 - a / d / 2, a / d / 2], [b / d / 2, 1 - b / d / 2]]; for (let i = 0; i < 2000; i++) x = mv(x, L);
          return {
            q: R`A machine is up or down each day. It goes up $\to$ down with probability $${f.frac(a, d)}$ and down $\to$ up with probability $${f.frac(b, d)}$. It earns $${u}$ on an up day and $${w}$ on a down day. What is the long-run average per day?`, a: f.fr(n, s), v: x[0] * u + x[1] * w,
            why: [R`Balance: $\pi_{up}\cdot${f.frac(a, d)}=\pi_{down}\cdot${f.frac(b, d)}$, so $\pi_{up}=${f.frac(b, s)}$ and $\pi_{down}=${f.frac(a, s)}$.`, R`By the ergodic theorem the average converges a.s. to $${f.frac(b, s)}\cdot${f.par(u)}+${f.frac(a, s)}\cdot${f.par(w)}=${f.frac(n, s)}$.`],
          };
        },
        {
          lv: 2, q: R`$P$ is irreducible on a countable state space. Which statements are true?`,
          multi: [[R`If the state space is finite, a stationary distribution exists`, true], [R`If a stationary distribution exists, it is unique and all $\pi_i>0$`, true], [R`If $P$ is recurrent, a stationary distribution exists`, false], [R`If a stationary distribution exists, then $(P^n)_{ij}\to\pi_j$`, false], [R`If $P$ is transient, then $(P^n)_{ij}\to0$`, true]],
          why: [R`The third needs **positive** recurrence. Simple random walk on $\Z$ is recurrent without a stationary distribution.`, R`The fourth needs aperiodicity. The two-state flip chain has $\pi=(\frac12,\frac12)$ but $P^n$ alternates.`, R`For transient chains $\sum_n(P^n)_{ij}<\infty$, so the terms tend to $0$.`],
        },
        {
          lv: 2, q: R`A shuffled deck: each step, the top card is inserted at a uniformly random position. What is the stationary distribution on the $52!$ orders, and why?`,
          mc: [R`Uniform, because the columns of $P$ also sum to $1$`, R`Uniform, because $P$ is symmetric`, R`Not uniform, because the top card moves more often than the others`, R`There is none, because the chain is periodic`],
          hint: R`Count the arrows coming **into** a given order.`,
          why: [R`Each order has $52$ possible predecessors (take any one of the $52$ cards and put it back on top), each leading to it with probability $\frac1{52}$. So columns sum to $1$ and uniform is stationary.`, R`$P$ is not symmetric: undoing an insertion in the middle takes more than one step in general.`, R`The card may be put back on top, so there are loops and the chain is aperiodic.`],
        },
        {
          lv: 3, q: R`$P$ is irreducible and aperiodic with stationary distribution $\pi$. Order the coupling proof that $(P^n)_{ij}\to\pi_j$.`,
          order: [R`Run independent chains $X$ from $i$ and $Y$ from $\pi$. The pair has transition $P_{ab}P_{cd}$`, R`Aperiodicity makes the pair chain irreducible, and $\pi\times\pi$ is stationary for it, so it is recurrent`, R`So $\tau=\min\{n:X_n=Y_n\}$ is finite with probability $1$`, R`After $\tau$, $X$ and $Y$ have the same law, by the strong Markov property. So $|\P(X_n=j)-\P(Y_n=j)|\le\P(\tau>n)$`, R`$\P(Y_n=j)=\pi_j$ for all $n$ and $\P(\tau>n)\to0$, which gives the limit`],
          why: [R`Aperiodicity is needed exactly for irreducibility of the pair. With period $2$ the chains could stay out of step forever.`, R`Recurrence of the pair gives a meeting time, and the meeting time bounds the difference.`],
        },
        {
          lv: 3, q: R`Prove that an irreducible chain on a **finite** set has exactly one stationary distribution, and that it is strictly positive.`,
          proof: {
            model: [R`**Existence.** Let $\mu$ be any distribution and $\mu_n=\frac1n\sum_{k=0}^{n-1}\mu P^k$. The set of distributions is compact, so some subsequence $\mu_{n_l}\to\pi$. Since $\mu_nP-\mu_n=\frac1n(\mu P^n-\mu)\to0$, we get $\pi P=\pi$.`, R`**Positivity.** Some $\pi_i>0$. For any $j$ pick $n$ with $(P^n)_{ij}>0$. Then $\pi_j=(\pi P^n)_j\ge\pi_i(P^n)_{ij}>0$.`, R`**Harmonic vectors are constant.** Let $Px=x$ and let $x_i$ be the maximum. Then $x_i=\sum_jP_{ij}x_j$ is an average of values $\le x_i$, so $x_j=x_i$ whenever $P_{ij}>0$. By irreducibility $x$ is constant.`, R`**Uniqueness.** So $\ker(P-I)$ has dimension $1$. The transpose has the same rank, so $\{\mu:\mu P=\mu\}$ also has dimension $1$.`, R`Two stationary distributions are then proportional, and both sum to $1$, so they are equal.`],
            rubric: [R`Proves existence (averages and compactness, or another valid argument)`, R`Uses irreducibility to get $\pi_j>0$`, R`Proves harmonic functions are constant by the maximum principle`, R`Transfers to left eigenvectors through the rank`],
          },
        },
      ],
    },

    hitting: {
      guide: {
        ideas: [
          R`$h(i)=\P_i(\text{hit }A)$ is the **minimal nonnegative** solution of $h=1$ on $A$, $h(i)=\sum_jP_{ij}h(j)$ off $A$.`,
          R`$k(i)=\E_i[\text{time to hit }A]$ is the minimal nonnegative solution of $k=0$ on $A$, $k(i)=1+\sum_jP_{ij}k(j)$ off $A$.`,
          R`**Gambler's ruin** on $\{0,\dots,N\}$: if $p=\frac12$, $\P_i(N\text{ before }0)=\frac iN$ and the expected duration is $i(N-i)$. If $p\ne\frac12$ and $\rho=\frac{1-p}p$, the probability is $\frac{1-\rho^i}{1-\rho^N}$.`,
          R`**Optional stopping:** $\E M_\tau=\E M_0$ if $\tau$ is bounded, or $M$ is bounded up to time $\tau<\infty$ a.s., or $\E\tau<\infty$ and the increments of $M$ are bounded.`,
          R`**Reflection** for simple random walk: $\P(\max_{k\le n}S_k\ge a)=\P(S_n\ge a)+\P(S_n>a)$ for integers $a\ge1$.`,
        ],
        approach: [
          R`Name the unknowns: one per starting state. Condition on the first step.`,
          R`Use symmetry to merge states before solving.`,
          R`For random walks, try a martingale: $S_n$, $S_n^2-n$, or $\rho^{S_n}$. Check the hypotheses of optional stopping.`,
          R`On infinite state spaces, take the **minimal** solution, or pass to the limit from finite intervals.`,
        ],
        ex: {
          q: R`A fair coin is tossed until HH appears. Find the expected number of tosses.`,
          s: [R`Let $e_0$ be the expected remaining time with no progress and $e_1$ the same after an H.`, R`$e_0=1+\frac12e_1+\frac12e_0$ and $e_1=1+\frac12\cdot0+\frac12e_0$.`, R`So $e_0=2+e_1$ and $e_1=1+\frac12e_0$, giving $e_0=6$.`],
          a: R`$6$ (for HT it is only $4$)`,
        },
        traps: [
          R`$\tau$ finite a.s. is not enough for optional stopping. For $\tau$ the first time $S_n=1$, $\E S_\tau=1\ne0$.`,
          R`The equations for $h$ can have many solutions on an infinite space. The constant $1$ is always one.`,
          R`For patterns, the expected wait depends on self-overlap, not only on length.`,
        ],
        fig: fig.draw(320, 160, (() => { const r = MQ.rng(5), o = [0]; while (o.length < 41) o.push(o[o.length - 1] + (r.next() < 0.5 ? 1 : -1)); const X = (i) => 20 + i * 7, Y = (y) => 84 - y * 11; return [P.line(14, 84, 306, 84, { w: 1 }), P.line(14, Y(4), 306, Y(4), { c: 2, dash: true }), P.line(14, Y(-5), 306, Y(-5), { c: 2, dash: true }), path(o.slice(0, 1 + (o.findIndex((y) => y === 4 || y === -5) + 1 || 41) - 1), X, Y, { c: 1, w: 2 }), P.text(300, Y(4) - 10, "b", { c: 2 }), P.text(300, Y(-5) + 11, "−a", { c: 2 })]; })(), "Random walk stopped on leaving an interval"),
        figcap: R`Stopped on leaving $(-a,b)$: hits $b$ first with probability $\frac a{a+b}$, after $ab$ steps on average.`,
      },
      qs: [
        (r) => {
          const [p, d] = r.pick([[1, 2], [1, 3], [2, 3], [2, 5], [3, 5], [1, 4], [3, 4]]), N = r.int(3, 6), i = r.int(1, N - 1), k = d - p, rho = k / p;
          const a = p === k ? q(i, N) : qd(qs(q(1), q(k ** i, p ** i)), qs(q(1), q(k ** N, p ** N)));
          let h = Array(N + 1).fill(0); h[N] = 1; for (let t = 0; t < 6000; t++) for (let j = 1; j < N; j++) h[j] = (p / d) * h[j + 1] + (1 - p / d) * h[j - 1];
          return {
            q: R`A walk on $\Z$ steps $+1$ with probability $${f.frac(p, d)}$ and $-1$ with probability $${f.frac(k, d)}$. Starting at $${i}$, what is the probability of reaching $${N}$ before $0$?`, a: A(a), v: h[i],
            why: p === k ? [R`The walk is a martingale, bounded up to the exit time.`, R`$${i}=${N}\cdot\P(\text{hit }${N}\text{ first})$, so the probability is $${T(a)}$.`] : [R`$\rho^{S_n}$ with $\rho=\frac{${k}}{${p}}$ is a martingale, since $${f.frac(p, d)}\rho+${f.frac(k, d)}\rho^{-1}=1$. It is bounded up to the exit time.`, R`If $h$ is the probability, $\rho^{${i}}=h\rho^{${N}}+(1-h)$.`, R`So $h=\frac{1-\rho^{${i}}}{1-\rho^{${N}}}=${T(a)}$.`],
          };
        },
        (r) => {
          const nm = ["A", "B", "C", "D", "E"], pos = { A: [0, 0.5], B: [1, 0.5], C: [0.3, 0], D: [0.7, 0], E: [0.5, 1] }; let E, adj, sol;
          do {
            E = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (!(i === 0 && j === 1) && r.bool(0.62)) E.push([i, j]);
            adj = nm.map((_, i) => nm.map((_, j) => (i !== j && E.some((e) => e.includes(i) && e.includes(j)) ? 1 : 0)));
            sol = irr(adj) && [2, 3, 4].every((i) => irr(adj) && adj[i].reduce((a, b) => a + b, 0) > 0) ? solve([2, 3, 4].map((i) => [2, 3, 4].map((j) => q((i === j ? adj[i].reduce((a, b) => a + b, 0) : 0) - adj[i][j]))), [2, 3, 4].map((i) => q(adj[i][0]))) : null;
          } while (!sol || sol.every((x) => x[0] === 0 || x[0] === x[1]));
          const s = r.pick([0, 1, 2].filter((k) => sol[k][0] && sol[k][0] !== sol[k][1])), st = s + 2; let h = [1, 0, 0.5, 0.5, 0.5]; for (let t = 0; t < 8000; t++) for (let i = 2; i < 5; i++) h[i] = adj[i].reduce((a, x, j) => a + x * h[j], 0) / adj[i].reduce((a, b) => a + b, 0);
          const eq = (i) => `${adj[i].reduce((a, b) => a + b, 0)}h_${nm[i]}=${adj[i].map((x, j) => (x ? (j === 0 ? "1" : j === 1 ? "0" : "h_" + nm[j]) : "")).filter(Boolean).join("+")}`;
          return {
            lv: 2, fig: fig.graph(pos, E.map(([i, j]) => [nm[i], nm[j]]), { w: 280, h: 180 }), q: R`A random walk moves to a uniform random neighbor. Starting at ${nm[st]}, what is the probability that it reaches A before B?`, a: A(sol[s]), v: h[st],
            hint: R`$h$ is harmonic at C, D and E, with $h(A)=1$ and $h(B)=0$.`,
            why: [R`Each unknown is the average over neighbors. Multiplying by degrees: $${eq(2)}$, $\ ${eq(3)}$, $\ ${eq(4)}$.`, R`Solving: $h_C=${T(sol[0])}$, $h_D=${T(sol[1])}$, $h_E=${T(sol[2])}$.`, R`So from ${nm[st]} the probability is $${T(sol[s])}$.`],
          };
        },
        (r) => {
          const w = Array.from({ length: r.int(3, 4) }, () => r.pick(["H", "T"])), n = w.length, ov = []; for (let k = 1; k <= n; k++) if (w.slice(0, k).join("") === w.slice(n - k).join("")) ov.push(k);
          const a = ov.reduce((s, k) => s + 2 ** k, 0);
          const nx = (k, c) => { const s = [...w.slice(0, k), c]; for (let m = Math.min(n, s.length); m >= 0; m--) if (w.slice(0, m).join("") === s.slice(s.length - m).join("")) return m; return 0; };
          let e = Array(n + 1).fill(0); for (let t = 0; t < 6000; t++) for (let k = n - 1; k >= 0; k--) e[k] = 1 + (e[nx(k, "H")] + e[nx(k, "T")]) / 2;
          return {
            lv: 2, q: R`A fair coin is tossed until the pattern ${w.join("")} appears in consecutive tosses. What is the expected number of tosses?`, a, v: e[0],
            hint: R`Find every $k$ for which the first $k$ letters of the pattern equal its last $k$ letters.`,
            why: [R`Let a new gambler start before each toss, betting 1 unit on the pattern letter by letter at fair odds. Their total winnings minus the number of tosses is a martingale.`, R`At the end, the gamblers still in play are those matching the last $k$ tosses with the first $k$ letters: $k=${ov.join(",\\ ")}$. Each of them holds $2^k$.`, R`So the expected time is $${ov.map((k) => `2^{${k}}`).join("+")}=${a}$.`],
          };
        },
        (r) => {
          const [p, d] = r.pick([[2, 3], [3, 5], [3, 4], [4, 7], [5, 8], [5, 9]]), k = r.int(2, 9), dr = 2 * p - d, lose = r.bool();
          if (lose) return {
            lv: 2, q: R`A walk on $\Z$ steps $+1$ with probability $${f.frac(p, d)}$ and $-1$ otherwise. Starting at $${Math.min(k, 4)}$, what is the probability that it **ever** hits $0$?`, a: f.fr((d - p) ** Math.min(k, 4), p ** Math.min(k, 4)), v: (() => { let h = Array(400).fill(0); h[0] = 1; for (let t = 0; t < 3000; t++) for (let j = 1; j < 399; j++) h[j] = (p / d) * h[j + 1] + (1 - p / d) * h[j - 1]; return h[Math.min(k, 4)]; })(),
            hint: R`Let $N\to\infty$ in the gambler's ruin formula.`,
            why: [R`With $\rho=\frac{${d - p}}{${p}}<1$, the probability of hitting $0$ before $N$ is $1-\frac{1-\rho^i}{1-\rho^N}$.`, R`As $N\to\infty$ this tends to $\rho^i$ with $i=${Math.min(k, 4)}$.`, R`So the answer is $\left(\frac{${d - p}}{${p}}\right)^{${Math.min(k, 4)}}=${f.frac((d - p) ** Math.min(k, 4), p ** Math.min(k, 4))}$. The equations also have the solution $h\equiv1$, which is not minimal.`],
          };
          return {
            lv: 2, q: R`A walk on $\Z$ steps $+1$ with probability $${f.frac(p, d)}$ and $-1$ otherwise. What is the expected time to first reach $+${k}$ from $0$?`, a: f.fr(k * d, dr), v: (() => { const e1 = 1 / (p / d - (1 - p / d)); let s = 0; for (let i = 0; i < k; i++) s += e1; return s; })(),
            hint: R`$S_n-n\mu$ is a martingale, where $\mu$ is the mean step.`,
            why: [R`The mean step is $\mu=${f.frac(p, d)}-${f.frac(d - p, d)}=${f.frac(dr, d)}$.`, R`Wald's identity (valid since $\E\tau<\infty$ for upward drift): $\E S_\tau=\mu\,\E\tau$, and $S_\tau=${k}$.`, R`$\E\tau=${k}\cdot${f.frac(d, dr)}=${f.frac(k * d, dr)}$.`],
          };
        },
        {
          lv: 2, q: R`$S_n$ is simple symmetric random walk from $0$ and $\tau=\min\{n:S_n=1\}$. **Claim:** $0=1$. Which step fails?`,
          mc: [R`$S_n$ is a martingale, so $\E S_{\tau\wedge n}=0$ for every $n$`, R`The walk is recurrent, so $\tau<\infty$ and $S_{\tau\wedge n}\to S_\tau$ almost surely`, R`Therefore $\E S_\tau=\lim_n\E S_{\tau\wedge n}=0$`, R`But $S_\tau=1$, so $\E S_\tau=1$`], keep: true, ans: 2,
          why: [R`Steps 1, 2 and 4 are correct.`, R`Passing the limit inside the expectation needs domination or uniform integrability. $S_{\tau\wedge n}$ is bounded above by $1$ but not below.`, R`This proves that $(S_{\tau\wedge n})$ is not uniformly integrable, and also that $\E\tau=\infty$.`],
        },
        {
          lv: 3, q: R`Let $h(i)=\P_i(\text{hit }A)$, and let $x\ge0$ satisfy $x=1$ on $A$ and $x_i=\sum_jP_{ij}x_j$ off $A$. Order the proof that $h\le x$.`,
          order: [R`For $i\notin A$ split the equation: $x_i=\sum_{j\in A}P_{ij}+\sum_{j\notin A}P_{ij}x_j$`, R`Substitute the equation for $x_j$ into the last sum, and repeat $n$ times`, R`This gives $x_i=\P_i(\text{hit }A\text{ by time }n)+\sum_{j_1,\dots,j_n\notin A}P_{ij_1}\cdots P_{j_{n-1}j_n}x_{j_n}$`, R`The remainder is $\ge0$ because $x\ge0$, so $x_i\ge\P_i(\text{hit }A\text{ by time }n)$`, R`Let $n\to\infty$: $x_i\ge h(i)$`],
          why: [R`Nonnegativity is used only to drop the remainder term, after the iteration.`, R`The events increase to the event of hitting $A$, so continuity of probability finishes.`],
        },
        {
          lv: 2, q: R`$\tau$ is a stopping time and $(M_n)$ a martingale. Which conditions guarantee $\E M_\tau=\E M_0$?`,
          multi: [[R`$\tau\le100$`, true], [R`$\tau<\infty$ a.s.`, false], [R`$\tau<\infty$ a.s. and $|M_{n\wedge\tau}|\le5$ for all $n$`, true], [R`$\E\tau<\infty$ and $|M_{n+1}-M_n|\le3$ for all $n$`, true], [R`$\E\tau<\infty$`, false]],
          why: [R`Bounded time: finite sums. Bounded stopped process: bounded convergence. Finite mean with bounded steps: $|M_{n\wedge\tau}|\le|M_0|+3\tau$, dominated convergence.`, R`The first visit of simple random walk to $1$ breaks the second.`, R`For the last: double the stake until you win. $\E\tau=2$, but the gain at $\tau$ is always $1$.`],
        },
        {
          lv: 3, q: R`$S_n$ is simple symmetric random walk from $0$, $a,b\ge1$ integers, $\tau$ the first time $S_n\in\{-a,b\}$. Prove $\P(S_\tau=b)=\frac a{a+b}$ and $\E\tau=ab$.`,
          proof: {
            model: [R`**$\E\tau<\infty$.** From any point of the interval, $a+b$ steps of $+1$ in a row lead out, with probability $\epsilon=2^{-(a+b)}$. So $\P(\tau>k(a+b))\le(1-\epsilon)^k$, and $\E\tau<\infty$. In particular $\tau<\infty$ a.s.`, R`**First identity.** $S_n$ is a martingale with $|S_{n\wedge\tau}|\le\max(a,b)$. By bounded convergence $0=\E S_{n\wedge\tau}\to\E S_\tau$. With $p=\P(S_\tau=b)$: $0=bp-a(1-p)$, so $p=\frac a{a+b}$.`, R`**Second martingale.** $\E[S_{n+1}^2\mid\mathcal F_n]=S_n^2+1$, so $S_n^2-n$ is a martingale and $\E[S_{n\wedge\tau}^2]=\E[n\wedge\tau]$.`, R`Let $n\to\infty$: the left side converges to $\E S_\tau^2$ by bounded convergence, the right side to $\E\tau$ by monotone convergence.`, R`$\E\tau=b^2\cdot\frac a{a+b}+a^2\cdot\frac b{a+b}=\frac{ab(a+b)}{a+b}=ab$.`],
            rubric: [R`Proves $\tau<\infty$ almost surely`, R`Justifies the limit for $S_{n\wedge\tau}$ by boundedness`, R`Uses $S_n^2-n$ and justifies both limits (bounded and monotone convergence)`, R`Computes both answers`],
          },
        },
      ],
    },

    poisson: {
      guide: {
        ideas: [
          R`A **Poisson process** of rate $\lambda$: $N(0)=0$, independent increments, $N(t)-N(s)\sim\text{Poisson}(\lambda(t-s))$. Equivalently, the gaps between arrivals are i.i.d. $\text{Exp}(\lambda)$.`,
          R`**Thinning:** mark each point independently as type $i$ with probability $p_i$. The type processes are **independent** Poisson processes of rates $\lambda p_i$. Conversely, independent processes superpose to rate $\sum\lambda_i$.`,
          R`**Conditioning:** given $N(t)=n$, the arrival times are distributed as $n$ i.i.d. uniform points on $[0,t]$, sorted.`,
          R`**Compound:** $S(t)=\sum_{k\le N(t)}X_k$ has mean $\lambda t\,\E X$ and variance $\lambda t\,\E[X^2]$.`,
          R`The $n$-th arrival time has the $\Gamma(n,\lambda)$ density $\frac{\lambda^nt^{n-1}e^{-\lambda t}}{(n-1)!}$, and $\{T_n\le t\}=\{N(t)\ge n\}$.`,
        ],
        approach: [
          R`Counting over time intervals: use independent Poisson increments.`,
          R`Types or competing streams: merge them, then treat each arrival as an independent coin flip.`,
          R`Given the total count: switch to uniform points and binomials.`,
          R`Functions of arrival times plus marks: view the pairs as a Poisson process in the plane and count points in a region.`,
        ],
        ex: {
          q: R`Buses arrive at rate $6$ per hour and a third of them, at random, are yours. Find the probability that none of yours come in $30$ minutes but at least one other bus does.`,
          s: [R`By thinning, your buses have rate $2$ and the others rate $4$, independently.`, R`$\P(\text{none of yours})=e^{-1}$ and $\P(\text{some other})=1-e^{-2}$.`],
          a: R`$e^{-1}(1-e^{-2})$`,
        },
        traps: [
          R`The gap that contains a fixed time is longer than a typical gap: mean about $\frac2\lambda$, not $\frac1\lambda$.`,
          R`Independent thinning is needed. Taking every second arrival does not give a Poisson process.`,
          R`For a compound sum the variance is $\lambda t\,\E[X^2]$, not $\lambda t\,\Var X$.`,
        ],
        fig: fig.draw(330, 110, (() => { const t = [30, 52, 95, 110, 170, 196, 240, 262, 300], a = [0, 2, 3, 6, 8]; return [P.line(14, 30, 322, 30, { w: 1.2 }), P.line(14, 66, 322, 66, { w: 1.2 }), P.line(14, 98, 322, 98, { w: 1.2 }), ...t.map((x, i) => P.dot(x, 30, "", { c: a.includes(i) ? 1 : 2 })), ...t.map((x, i) => P.dot(x, a.includes(i) ? 66 : 98, "", { c: a.includes(i) ? 1 : 2 })), P.text(24, 12, "λ"), P.text(26, 51, "pλ", { c: 1 }), P.text(38, 84, "(1−p)λ", { c: 2 })]; })(), "Thinning a Poisson process into two independent ones"),
        figcap: R`Coloring points by independent coin flips gives two independent Poisson processes.`,
      },
      qs: [
        (r) => {
          const l = r.int(1, 4), s = r.int(1, 2), t = s + r.int(1, 3), j = r.int(0, 3), k = r.int(0, 4), a = l * s, b = l * (t - s), po = (m, i) => { let p = Math.exp(-m); for (let x = 1; x <= i; x++) p *= m / x; return p; }, g = f.fr(a ** j * b ** k, f.fact(j) * f.fact(k));
          return {
            q: R`$N$ is a Poisson process of rate $${l}$. Find $\P\big(N(${s})=${j},\ N(${t})=${j + k}\big)$.`, a: `(${g})*e^(-${a + b})`, v: po(a, j) * po(b, k), show: R`$${g === "1" ? "" : f.frac(a ** j * b ** k, f.fact(j) * f.fact(k))}e^{-${a + b}}$`,
            hint: R`Rewrite the event with increments over disjoint intervals.`,
            why: [R`The event says $N(${s})=${j}$ and $N(${t})-N(${s})=${k}$, which are independent with means $${a}$ and $${b}$.`, R`$e^{-${a}}\frac{${a}^{${j}}}{${j}!}\cdot e^{-${b}}\frac{${b}^{${k}}}{${k}!}=${f.frac(a ** j * b ** k, f.fact(j) * f.fact(k))}\,e^{-${a + b}}$.`],
          };
        },
        (r) => {
          const t = r.int(3, 8), s = r.int(1, t - 1), n = r.int(3, 6), k = r.int(1, n - 1), l = r.int(1, 5), N2 = f.binom(n, k) * s ** k * (t - s) ** (n - k), po = (m, i) => (Math.exp(-m) * m ** i) / f.fact(i);
          return {
            q: R`$N$ is a Poisson process of rate $${l}$. Given $N(${t})=${n}$, what is the probability that $N(${s})=${k}$?`, a: f.fr(N2, t ** n), v: (po(l * s, k) * po(l * (t - s), n - k)) / po(l * t, n),
            hint: R`Given the count, the arrival times are independent uniform points on $[0,${t}]$.`,
            why: [R`Each of the $${n}$ arrivals falls in $[0,${s}]$ with probability $${f.frac(s, t)}$, independently.`, R`$\binom{${n}}{${k}}\left(${f.frac(s, t)}\right)^{${k}}\left(${f.frac(t - s, t)}\right)^{${n - k}}=${f.frac(N2, t ** n)}$. The rate $${l}$ cancels.`],
          };
        },
        (r) => {
          const a = r.int(1, 5), b = r.int(1, 5), m = r.int(1, 3), n = r.int(2, 3), s = a + b, N0 = m + n - 1; let top = 0; for (let k = m; k <= N0; k++) top += f.binom(N0, k) * a ** k * b ** (N0 - k);
          const g = (i, j) => (i === 0 ? 1 : j === 0 ? 0 : (a * g(i - 1, j) + b * g(i, j - 1)) / s);
          return {
            lv: 2, q: R`Independent Poisson streams of type A (rate $${a}$) and type B (rate $${b}$) arrive. What is the probability that ${m === 1 ? "an A arrives" : `$${m}$ A's arrive`} before $${n}$ B's?`, a: f.fr(top, s ** N0), v: g(m, n),
            hint: R`In the merged stream each arrival is an A with probability $${f.frac(a, s)}$, independently.`,
            why: [R`The event happens iff at least $${m}$ of the first $${m}+${n}-1=${N0}$ arrivals are A's.`, R`$\sum_{k=${m}}^{${N0}}\binom{${N0}}k\left(${f.frac(a, s)}\right)^k\left(${f.frac(b, s)}\right)^{${N0}-k}=${f.frac(top, s ** N0)}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 7), k = r.int(1, n), t = r.int(2, 12);
          return {
            lv: 2, q: R`Given that exactly $${n}$ points of a Poisson process fall in $[0,${t}]$, what is the expected position of the $${k === 1 ? "1" : k}${["", "st", "nd", "rd"][k] || "th"}$ one?`.replace(/\$(\d)(st|nd|rd|th)\$/, "$$$1$$$2"), a: f.fr(k * t, n + 1), v: num.int((x) => (x * f.fact(n) * (x / t) ** (k - 1) * (1 - x / t) ** (n - k)) / (f.fact(k - 1) * f.fact(n - k) * t), 0, t),
            why: [R`Given the count, the points are $${n}$ i.i.d. uniforms on $[0,${t}]$, sorted.`, R`By symmetry they cut $[0,${t}]$ into $${n + 1}$ gaps with equal means $${f.frac(t, n + 1)}$.`, R`The expected position is $${k}\cdot${f.frac(t, n + 1)}=${f.frac(k * t, n + 1)}$.`],
          };
        },
        (r) => {
          const l = r.int(1, 9), t = r.int(2, 6), vs = r.sample([1, 2, 3, 4, 5, 6], 2).sort(), p = r.int(1, 3), m1 = q(p * vs[0] + (4 - p) * vs[1], 4), m2 = q(p * vs[0] ** 2 + (4 - p) * vs[1] ** 2, 4), M = qm(q(l * t), m1), S = qm(q(l * t), m2);
          /* check through independent thinned streams */
          const l1 = (l * t * p) / 4, l2 = (l * t * (4 - p)) / 4;
          return {
            lv: 2, q: R`Claims arrive at rate $${l}$. Each is of size $${vs[0]}$ with probability $${f.frac(p, 4)}$ and $${vs[1]}$ with probability $${f.frac(4 - p, 4)}$, independently. Find the mean and variance of the total by time $${t}$.`, a: [A(M), A(S)], labels: [R`\text{mean}`, R`\text{variance}`], v: [vs[0] * l1 + vs[1] * l2, vs[0] ** 2 * l1 + vs[1] ** 2 * l2],
            why: [R`$\E X=${T(m1)}$ and $\E X^2=${T(m2)}$.`, R`Mean: $\lambda t\,\E X=${l * t}\cdot${T(m1)}=${T(M)}$.`, R`Variance: $\lambda t\,\E X^2=${l * t}\cdot${T(m2)}=${T(S)}$.`],
          };
        },
        (r) => {
          const l = r.int(1, 8), c = r.int(1, 6), t = c + r.int(1, 5), ty = r.bool();
          return {
            lv: 3, q: ty ? R`Calls arrive at rate $${l}$ and each lasts an independent uniform time on $[0,${c}]$, with no limit on lines. What is the mean number of calls in progress at time $${t}$?` : R`Calls arrive at rate $${l}$ from time $0$, each lasting exactly $${c}$ with no limit on lines. What is the variance of the number in progress at time $${t}$?`,
            a: ty ? f.fr(l * c, 2) : l * c, v: ty ? num.int((s) => l * Math.max(0, 1 - (t - s) / c), 0, t) : num.int((s) => (t - s < c ? l : 0), 0, t, 4000 * t),
            hint: R`A call arriving at time $s$ is still active at $${t}$ with probability $\P(L>${t}-s)$. This is thinning with a time-dependent probability.`,
            why: [R`The number in progress is Poisson with mean $\int_0^{${t}}${l}\,\P(L>${t}-s)\,ds=${l}\int_0^{${t}}\P(L>u)\,du$.`, R`Since calls never last longer than $${c}<${t}$, this is $${l}\,\E L=${l}\cdot${ty ? f.frac(c, 2) : c}=${ty ? f.frac(l * c, 2) : l * c}$.`, ty ? R`The distribution is Poisson, so this is also the variance.` : R`A Poisson variable has variance equal to its mean.`],
          };
        },
        {
          lv: 2, q: R`$N$ is a Poisson process of rate $\lambda$ and $0<s<t$. Which are true?`,
          multi: [[R`$\Cov(N(s),N(t))=\lambda s$`, true], [R`$N(t)-\lambda t$ and $(N(t)-\lambda t)^2-\lambda t$ are martingales`, true], [R`Keeping every second arrival gives a Poisson process of rate $\frac\lambda2$`, false], [R`If each arrival is marked A or B by an independent fair coin, the counts of A and B by time $t$ are independent`, true], [R`The mean length of the gap containing time $t$ is $\frac1\lambda$`, false]],
          why: [R`$N(t)=N(s)+\text{independent}$, so the covariance is $\Var N(s)=\lambda s$. Both processes are the standard martingales.`, R`Every second arrival has gaps of type $\Gamma(2,\lambda)$, not exponential.`, R`The gap around $t$ has an $\text{Exp}(\lambda)$ part after $t$ and a similar part (cut off at $0$) before it: mean $\frac{2-e^{-\lambda t}}\lambda$.`],
        },
        {
          lv: 3, q: R`Let $N\sim\text{Poisson}(\mu)$, and given $N$ let each of $N$ items be of type A with probability $p$, independently, else type B. Prove that the numbers $X,Y$ of type A and B items are independent Poisson variables with means $p\mu$ and $(1-p)\mu$. Then deduce the thinning property of Poisson processes.`,
          proof: {
            model: [R`For $j,k\ge0$: $\P(X=j,Y=k)=\P(N=j+k)\binom{j+k}jp^j(1-p)^k=e^{-\mu}\frac{\mu^{j+k}}{(j+k)!}\cdot\frac{(j+k)!}{j!\,k!}p^j(1-p)^k$.`, R`This factors as $\left(e^{-p\mu}\frac{(p\mu)^j}{j!}\right)\left(e^{-(1-p)\mu}\frac{((1-p)\mu)^k}{k!}\right)$, using $e^{-\mu}=e^{-p\mu}e^{-(1-p)\mu}$. So $X,Y$ are independent with the stated laws.`, R`For the process, let $N_A,N_B$ count marked points. Over disjoint intervals the pairs of increments of $(N_A,N_B)$ depend on disjoint sets of increments of $N$ and marks, so they are independent.`, R`On an interval of length $h$, the first part with $\mu=\lambda h$ shows the increments of $N_A$ and $N_B$ are independent Poisson with means $p\lambda h$ and $(1-p)\lambda h$.`, R`So for any partition all increments of $N_A$ and $N_B$ are jointly independent with the right laws. Thus $N_A,N_B$ are independent Poisson processes of rates $p\lambda$ and $(1-p)\lambda$.`],
            rubric: [R`Writes the joint probability by conditioning on $N=j+k$`, R`Factors it into two Poisson probabilities`, R`Extends to the process using independent increments, including independence **between** the two processes`],
          },
        },
      ],
    },

    ctmc: {
      guide: {
        ideas: [
          R`The **generator** $Q$ has $q_{ij}\ge0$ for $i\ne j$ and rows summing to $0$. From $i$ the chain waits an $\text{Exp}(q_i)$ time, $q_i=-q_{ii}$, then jumps to $j$ with probability $q_{ij}/q_i$.`,
          R`$P(t)=e^{tQ}$ on a finite space. It satisfies $P'=QP$ (backward) and $P'=PQ$ (forward).`,
          R`$\pi$ is stationary iff $\pi Q=0$ (non-explosive chain). Detailed balance: $\pi_iq_{ij}=\pi_jq_{ji}$. If $\psi$ is stationary for the jump chain, $\pi_i\propto\psi_i/q_i$.`,
          R`A pure birth chain with rates $\lambda_n$ explodes in finite time with probability $1$ if $\sum\frac1{\lambda_n}<\infty$, and with probability $0$ otherwise.`,
          R`**M/M/1** with $\rho=\frac\lambda\mu<1$: $\pi_n=(1-\rho)\rho^n$, $L=\frac\rho{1-\rho}$, $W=\frac1{\mu-\lambda}$. **Little's law:** $L=\lambda W$.`,
        ],
        approach: [
          R`Draw the states with rates on the arrows. Rates out of $i$ add up to $q_i$.`,
          R`For birth-death chains, balance the flow across each cut: $\pi_n\lambda_n=\pi_{n+1}\mu_{n+1}$.`,
          R`Normalize. If the sum diverges there is no stationary distribution.`,
          R`For expected times, condition on the first jump: $\frac1{q_i}$ plus the average over the next states.`,
        ],
        ex: {
          q: R`Find the stationary distribution of the M/M/$\infty$ queue: arrivals at rate $\lambda$, each customer leaves at rate $\mu$.`,
          s: [R`Birth rate $\lambda$, death rate $n\mu$ from state $n$.`, R`Cuts: $\pi_n\lambda=\pi_{n+1}(n+1)\mu$, so $\pi_n=\pi_0\frac{(\lambda/\mu)^n}{n!}$.`, R`Normalizing gives $\pi_0=e^{-\lambda/\mu}$.`],
          a: R`$\text{Poisson}(\lambda/\mu)$`,
        },
        traps: [
          R`The jump chain's stationary distribution counts **visits**, and $\pi$ measures **time**. They differ when holding rates differ.`,
          R`$\lambda=\mu$ in M/M/1 is recurrent but has no stationary distribution.`,
          R`$W$ includes service time. The mean wait before service is $W-\frac1\mu$.`,
        ],
        fig: fig.draw(330, 100, [0, 1, 2].flatMap((i) => [P.arrow(42 + i * 92, 43, 102 + i * 92, 43, { c: 1 }), P.arrow(102 + i * 92, 57, 42 + i * 92, 57, { c: 2 }), P.text(72 + i * 92, 30, "λ", { c: 1 }), P.text(72 + i * 92, 73, "μ", { c: 2 })]).concat([0, 1, 2, 3].flatMap((i) => [P.circle(26 + i * 92, 50, 15, { c: 0 }), P.text(26 + i * 92, 51, i === 3 ? "…" : String(i), {})])), "States 0, 1, 2 and so on with rate lambda to the right and mu to the left"),
        figcap: R`M/M/1 queue: in equilibrium the flow right equals the flow left across every cut.`,
      },
      qs: [
        (r) => {
          let N, p; do { N = [0, 1, 2].map((i) => { const w = [r.int(0, 5), r.int(0, 5), r.int(0, 5)]; w[i] = 0; w[i] = -(w[0] + w[1] + w[2]); return w; }); p = irr(N.map((w, i) => w.map((x, j) => (i === j ? 0 : x)))) ? stat(N) : null; } while (!p || p.some((x) => x[1] > 80));
          const S = Math.max(...N.map((w, i) => -w[i])) * 1.3, L = N.map((w, i) => w.map((x, j) => x / S + (i === j ? 1 : 0))); let x = [1, 0, 0]; for (let i = 0; i < 4000; i++) x = mv(x, L);
          return {
            q: R`Find the stationary distribution of the chain with generator $Q=${f.mat(N)}$.`, a: p.map(A), labels: [R`\pi_1`, R`\pi_2`, R`\pi_3`], v: x,
            why: [R`$\pi Q=0$, column by column: $${f.lc(N.map((w) => w[0]), [R`\pi_1`, R`\pi_2`, R`\pi_3`])}=0$ and $${f.lc(N.map((w) => w[1]), [R`\pi_1`, R`\pi_2`, R`\pi_3`])}=0$.`, R`With $\pi_1+\pi_2+\pi_3=1$: $\pi=\left(${p.map(T).join(",")}\right)$.`],
          };
        },
        (r) => {
          const l = r.int(1, 9), m = l + r.int(1, 6), rho = l / m;
          return {
            q: R`An M/M/1 queue has arrival rate $${l}$ and service rate $${m}$ per hour. In equilibrium, find the mean number in the system $L$ and the mean time in the queue **before** service $W_q$.`, a: [f.fr(l, m - l), f.fr(l, m * (m - l))], labels: ["L", "W_q"], v: [num.sum((n) => n * (1 - rho) * rho ** n, 0, 600), num.sum((n) => ((1 - rho) * rho ** n * n) / m, 0, 600)],
            why: [R`$\rho=${f.frac(l, m)}$, so $L=\frac\rho{1-\rho}=${f.frac(l, m - l)}$.`, R`Little: $W=\frac L\lambda=\frac1{${m}-${l}}=${f.frac(1, m - l)}$.`, R`$W_q=W-\frac1\mu=${f.frac(1, m - l)}-${f.frac(1, m)}=${f.frac(l, m * (m - l))}$.`],
          };
        },
        (r) => {
          const m = r.int(1, 6); let l; do l = r.int(1, 2 * m - 1); while (2 * m - l < 1); let w = 1, t = 1; for (let n = 1; n < 2000; n++) { w *= l / (Math.min(n, 2) * m); t += w; }
          return {
            lv: 2, q: R`A queue has two servers, each working at rate $${m}$, and arrivals at rate $${l}$. What fraction of time is the system empty in equilibrium?`, a: f.fr(2 * m - l, 2 * m + l), v: 1 / t,
            hint: R`Death rate $${m}$ from state $1$ and $${2 * m}$ from states $n\ge2$.`,
            why: [R`Cut equations: $\pi_1=${f.frac(l, m)}\pi_0$, and $\pi_{n+1}=${f.frac(l, 2 * m)}\pi_n$ for $n\ge1$.`, R`Sum: $\pi_0\left(1+\frac{${f.frac(l, m)}}{1-${f.frac(l, 2 * m)}}\right)=\pi_0\left(1+${f.frac(2 * l, 2 * m - l)}\right)=1$.`, R`So $\pi_0=${f.frac(2 * m - l, 2 * m + l)}$.`],
          };
        },
        (r) => {
          const l = r.int(1, 6), m = r.int(1, 6), s = l + m, an = `${m}/${s}+${l}/${s}*e^(-${s}t)`;
          return {
            lv: 2, q: R`A two-state chain leaves state $1$ at rate $${l}$ and state $2$ at rate $${m}$. Find $\P(X_t=1\mid X_0=1)$.`, a: an, in: "t", v: (t) => RK(([x]) => [-l * x + m * (1 - x)], [1], t)[0], at: [0.2, 0.6, 1.1], show: R`$${f.frac(m, s)}+${f.frac(l, s)}e^{-${s}t}$`,
            hint: R`Write one differential equation for $x(t)=\P(X_t=1)$.`,
            why: [R`Forward equation: $x'=-${f.co(l)}x+${f.co(m)}(1-x)=${m}-${s}x$, with $x(0)=1$.`, R`The equilibrium is $${f.frac(m, s)}$, and the difference decays at rate $${s}$.`, R`$x(t)=${f.frac(m, s)}+${f.frac(l, s)}e^{-${s}t}$.`],
          };
        },
        (r) => {
          const w = [r.int(1, 5), r.int(1, 5), r.int(1, 5)], qq = [r.int(1, 6), r.int(1, 6), r.int(1, 6)], S = w[0] + w[1] + w[2], u = w.map((x, i) => q(x, qq[i])), tot = u.reduce(qa), p = u.map((x) => qd(x, tot));
          return {
            lv: 2, q: R`The jump chain of a continuous-time chain on $\{1,2,3\}$ has stationary distribution $\psi=\left(${w.map((x) => f.frac(x, S)).join(",")}\right)$. The holding rates are $q_1=${qq[0]}$, $q_2=${qq[1]}$, $q_3=${qq[2]}$. What long-run fraction of **time** is spent in state $1$?`, a: A(p[0]), v: w[0] / qq[0] / (w[0] / qq[0] + w[1] / qq[1] + w[2] / qq[2]),
            why: [R`Each visit to $i$ lasts $\frac1{q_i}$ on average, so time is shared in proportion to $\psi_i/q_i$.`, R`Up to the factor $\frac1{${S}}$ these are $${u.map(T).join(",\\ ")}$, with sum $${T(tot)}$.`, R`$\pi_1=\frac{${T(u[0])}}{${T(tot)}}=${T(p[0])}$.`],
          };
        },
        {
          lv: 2, q: R`A pure birth process jumps from $n$ to $n+1$ at rate $\lambda_n$, $n\ge1$. For which rates does it reach infinity in finite time?`,
          multi: [[R`$\lambda_n=n$`, false], [R`$\lambda_n=n^2$`, true], [R`$\lambda_n=2^n$`, true], [R`$\lambda_n=n\ln(n+1)$`, false], [R`$\lambda_n=n(\ln(n+1))^2$`, true]],
          hint: R`Compare with $\sum\frac1{\lambda_n}$, the expected total time.`,
          why: [R`The explosion time is $\sum E_n$ with independent $E_n\sim\text{Exp}(\lambda_n)$ and mean $\sum\frac1{\lambda_n}$. It is finite a.s. iff this sum is finite.`, R`$\sum\frac1n$ and $\sum\frac1{n\ln(n+1)}$ diverge. $\sum\frac1{n^2}$, $\sum2^{-n}$ and $\sum\frac1{n(\ln(n+1))^2}$ converge.`],
        },
        {
          lv: 2, q: R`$Q$ is a generator on a finite set and $P(t)=e^{tQ}$. Order the proof that $P(t)$ is a stochastic matrix for $t\ge0$.`,
          order: [R`Choose $c\ge\max_iq_i$, $c>0$. Then $K=I+\frac1cQ$ has nonnegative entries, and its rows sum to $1$ because those of $Q$ sum to $0$`, R`$Q=c(K-I)$ and $I$ commutes with $K$, so $e^{tQ}=e^{-ct}e^{ctK}=\sum_ne^{-ct}\frac{(ct)^n}{n!}K^n$`, R`In this sum every $K^n$ is stochastic, and the weights $e^{-ct}\frac{(ct)^n}{n!}$ are nonnegative with sum $1$`, R`A convex combination of stochastic matrices is stochastic`],
          why: [R`This is uniformization: the chain jumps by $K$ at the times of a Poisson process of rate $c$.`, R`The choice of $c$ is what makes the diagonal of $K$ nonnegative.`],
        },
        {
          lv: 3, q: R`Prove that the M/M/1 queue (arrival rate $\lambda$, service rate $\mu$) has a stationary distribution if and only if $\lambda<\mu$, and find it.`,
          proof: {
            model: [R`The total jump rate is at most $\lambda+\mu$, so the chain does not explode, and $\pi$ is stationary iff $\pi Q=0$ with $\sum\pi_n=1$, $\pi_n\ge0$.`, R`$\pi Q=0$ reads $\lambda\pi_0=\mu\pi_1$ and $(\lambda+\mu)\pi_n=\lambda\pi_{n-1}+\mu\pi_{n+1}$ for $n\ge1$.`, R`Put $d_n=\mu\pi_{n+1}-\lambda\pi_n$. The second equation says $d_n=d_{n-1}$ and the first says $d_0=0$. So $d_n=0$ for all $n$, that is $\pi_{n+1}=\rho\pi_n$ with $\rho=\frac\lambda\mu$.`, R`Hence every solution is $\pi_n=\pi_0\rho^n$. It can be normalized iff $\sum\rho^n<\infty$, that is iff $\rho<1$.`, R`In that case $\pi_0=1-\rho$ and $\pi_n=(1-\rho)\rho^n$, a geometric distribution. If $\lambda\ge\mu$ the only summable solution is $0$, so there is no stationary distribution.`],
            rubric: [R`Writes the balance equations, including the boundary one at $0$`, R`Reduces them to $\mu\pi_{n+1}=\lambda\pi_n$ rather than only guessing the solution`, R`Treats normalization in both directions`],
          },
        },
      ],
    },

    brownian: {
      guide: {
        ideas: [
          R`**Brownian motion:** $B_0=0$, independent increments, $B_t-B_s\sim N(0,t-s)$, continuous paths. Equivalently a continuous centered Gaussian process with $\Cov(B_s,B_t)=\min(s,t)$.`,
          R`**Symmetries:** $-B_t$, $c^{-1/2}B_{ct}$, $B_{t+s}-B_s$ and $tB_{1/t}$ (with value $0$ at $0$) are Brownian motions.`,
          R`Paths are a.s. nowhere differentiable, of infinite variation, with quadratic variation $\sum(B_{t_{i+1}}-B_{t_i})^2\to t$ in $L^2$ as the mesh tends to $0$.`,
          R`**Reflection principle:** $\P(\max_{s\le t}B_s\ge a)=2\P(B_t\ge a)$ for $a>0$.`,
          R`**Martingales:** $B_t$, $B_t^2-t$, $e^{\theta B_t-\theta^2t/2}$. From these: exit of $(-a,b)$ is at $b$ with probability $\frac a{a+b}$ and takes mean time $ab$.`,
        ],
        approach: [
          R`For joint laws, split into independent increments, or compute covariances and use that everything is Gaussian.`,
          R`For conditional laws, find the combination $B_s-\frac stB_t$ that is independent of $B_t$.`,
          R`For maxima and hitting times, use reflection. For exit problems, use martingales with optional stopping.`,
          R`To recognize a Brownian motion, check Gaussian, covariance $\min(s,t)$ and continuity.`,
        ],
        ex: {
          q: R`Find the law of $B_s$ given $B_t=x$, $0<s<t$.`,
          s: [R`$Z=B_s-\frac stB_t$ has $\Cov(Z,B_t)=s-\frac st\,t=0$, so $Z$ is independent of $B_t$ (jointly Gaussian).`, R`$\Var Z=s-2\frac st s+\frac{s^2}{t^2}t=\frac{s(t-s)}t$.`, R`Given $B_t=x$, $B_s=\frac stx+Z$.`],
          a: R`$N\left(\frac stx,\ \frac{s(t-s)}t\right)$`,
        },
        traps: [
          R`Uncorrelated implies independent only for **jointly** Gaussian variables.`,
          R`The hitting time $T_a$ is finite a.s. but $\E T_a=\infty$.`,
          R`$B_t^3$ and $e^{B_t}$ are not martingales. They need correction terms.`,
        ],
        fig: fig.draw(330, 170, (() => { const b = bm(17), X = (i) => 20 + i * 1.85, hi = 0.62, Y = (y) => 100 - y * 60, k = b.findIndex((y) => y >= hi); const t = k < 0 ? [] : b.slice(k); return [P.line(16, 100, 322, 100, { w: 1 }), P.line(16, Y(hi), 322, Y(hi), { c: 3, dash: true }), path(b, X, Y, { c: 1 }), k < 0 ? "" : path(t.map((y) => 2 * hi - y), (i) => X(i + k), Y, { c: 2 }), P.text(312, Y(hi) - 10, "a", { c: 3 })]; })(), "Brownian path and its reflection after hitting level a"),
        figcap: R`After first hitting $a$, the reflected path is equally likely. This gives the law of the maximum.`,
      },
      qs: [
        (r) => {
          const a = r.nz(-4, 4), b = r.nz(-4, 4), s = r.int(1, 5), t = s + r.int(1, 5), v = a * a * s + b * b * t + 2 * a * b * s;
          return {
            q: R`Find the variance of $${f.lc([a, b], [`B_{${s}}`, `B_{${t}}`])}$.`, a: v, v: (a + b) ** 2 * s + b * b * (t - s),
            why: [R`$\Cov(B_{${s}},B_{${t}})=\min(${s},${t})=${s}$.`, R`$\Var=${f.par(a)}^2\cdot${s}+${f.par(b)}^2\cdot${t}+2\cdot${f.par(a)}\cdot${f.par(b)}\cdot${s}=${v}$.`, R`Check with increments: $(${a + b})^2\cdot${s}+${f.par(b)}^2\cdot${t - s}=${v}$.`],
          };
        },
        (r) => {
          const s = r.int(1, 5), t = s + r.int(1, 5), x = r.nz(-9, 9);
          const pdf = (y) => Math.exp((-y * y) / (2 * s) - (x - y) ** 2 / (2 * (t - s))), Z = num.int(pdf, -40, 40, 3000), m = num.int((y) => y * pdf(y), -40, 40, 3000) / Z;
          return {
            q: R`Given $B_{${t}}=${x}$, find the conditional mean and variance of $B_{${s}}$.`, a: [f.fr(s * x, t), f.fr(s * (t - s), t)], labels: [R`\text{mean}`, R`\text{variance}`], v: [m, num.int((y) => (y - m) ** 2 * pdf(y), -40, 40, 3000) / Z],
            why: [R`$B_{${s}}-${f.frac(s, t)}B_{${t}}$ is uncorrelated with $B_{${t}}$, hence independent of it.`, R`The mean is $${f.frac(s, t)}\cdot${f.par(x)}=${f.frac(s * x, t)}$.`, R`The variance is $\frac{${s}\cdot${t - s}}{${t}}=${f.frac(s * (t - s), t)}$, whatever the value $${x}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 4), t = k * k, a = r.int(1, 6), z = f.frac(a, k);
          return {
            lv: 2, q: R`$\Phi$ is the standard normal distribution function. What is $\P\left(\max_{0\le s\le${t}}B_s\ge${a}\right)$?`, mc: [R`$2\left(1-\Phi\left(${z}\right)\right)$`, R`$1-\Phi\left(${z}\right)$`, t === 1 ? R`$2\Phi\left(${z}\right)$` : R`$2\left(1-\Phi\left(${f.frac(a, t)}\right)\right)$`, R`$\left(1-\Phi\left(${z}\right)\right)^2$`],
            hint: R`At the first time the path reaches $${a}$, it is equally likely to end above or below $${a}$.`,
            why: [R`By the reflection principle, $\P(\max\ge${a},B_{${t}}<${a})=\P(\max\ge${a},B_{${t}}>${a})=\P(B_{${t}}>${a})$.`, R`So the probability is $2\P(B_{${t}}\ge${a})$, with $B_{${t}}\sim N(0,${t})$.`, R`$\frac{${a}}{\sqrt{${t}}}=${z}$ gives $2\left(1-\Phi\left(${z}\right)\right)$.`],
          };
        },
        (r) => {
          const a = r.int(1, 9), b = r.int(1, 9), x = r.int(-4, 4);
          return {
            q: R`Brownian motion starts at $${x}$ and is stopped on leaving $(${x - a},${x + b})$. Find the probability that it exits at $${x + b}$, and the expected exit time.`, a: [f.fr(a, a + b), a * b], labels: ["p", R`\E\tau`], v: ((p) => [p, b * b * p + a * a * (1 - p)])(a / (a + b)),
            why: [R`Let $W=B-B_0$. $W$ is a bounded martingale up to $\tau$: $0=${b}p-${a}(1-p)$, so $p=${f.frac(a, a + b)}$.`, R`$W_t^2-t$ gives $\E\tau=\E W_\tau^2=${b * b}\cdot${f.frac(a, a + b)}+${a * a}\cdot${f.frac(b, a + b)}=${a * b}$.`],
          };
        },
        (r) => {
          const m = r.int(1, 4), s = r.int(1, 3), b = r.int(1, 6), e = q(-2 * m * b, s * s);
          return {
            lv: 3, q: R`$X_t=${f.co(s)}B_t-${f.co(m)}t$. What is the probability that $X$ **ever** reaches $${b}$?`, a: `e^(${A(e)})`, v: (() => { const L = 60, g = (x) => Math.exp((2 * m * x) / (s * s)); return (1 - g(-L)) / (g(b) - g(-L)); })(),
            hint: R`Find $\theta>0$ for which $e^{\theta X_t}$ is a martingale.`,
            why: [R`$e^{\theta X_t}=e^{${f.co(s)}\theta B_t-${f.co(m)}\theta t}$ is a martingale when $\frac{${f.co(s * s)}\theta^2}2=${f.co(m)}\theta$, so $\theta=${f.frac(2 * m, s * s)}$.`, R`Stop at the hitting time $\tau$ of $${b}$. The martingale stays between $0$ and $e^{${b}\theta}$, and tends to $0$ if $\tau=\infty$, since $X_t\to-\infty$.`, R`Bounded convergence: $1=e^{${b}\theta}\,\P(\tau<\infty)$, so the probability is $e^{${T(e)}}$.`],
          };
        },
        {
          lv: 2, q: R`Which processes are martingales?`,
          multi: [[R`$B_t^3-3tB_t$`, true], [R`$B_t^3$`, false], [R`$e^{2B_t-2t}$`, true], [R`$e^{B_t}$`, false], [R`$tB_t-\int_0^tB_s\,ds$`, true]],
          hint: R`Use Itô: $g(t,B_t)$ needs $\partial_tg+\frac12\partial_{xx}g=0$.`,
          why: [R`$g=x^3-3tx$: $-3x+\frac12\cdot6x=0$. But $x^3$ alone leaves the drift $3B_t\,dt$.`, R`$g=e^{2x-2t}$: $-2g+\frac12\cdot4g=0$. But $e^x$ has drift $\frac12e^{B_t}$.`, R`$d(tB_t)=B_t\,dt+t\,dB_t$, so the last one equals $\int_0^ts\,dB_s$. All integrands are square integrable.`],
        },
        {
          lv: 2, q: R`Which statements hold almost surely or in law for Brownian motion?`,
          multi: [[R`$(2B_{t/4})_{t\ge0}$ is a Brownian motion`, true], [R`$(B_{2t}-B_t)_{t\ge0}$ is a Brownian motion`, false], [R`The zero set $\{t:B_t=0\}$ has Lebesgue measure $0$ and no isolated points`, true], [R`$B$ is differentiable at almost every $t$`, false], [R`$B$ takes both signs in every interval $(0,\varepsilon)$`, true]],
          why: [R`Scaling with $c=\frac14$ gives the first.`, R`$B_{2t}-B_t$ has variance $t$, but its covariance for $s<t<2s$ is $2s-\min(2s,t)-\min(s,2t)+s=2s-t$, not $s$.`, R`$\E|\{t\le T:B_t=0\}|=\int_0^T\P(B_t=0)\,dt=0$. The sign changes near $0$ come from the zero-one law, and with the strong Markov property they exclude isolated zeros. The path is nowhere differentiable.`],
        },
        {
          lv: 2, q: R`Let $t_i=\frac{it}n$ and $\Delta_i=B_{t_{i+1}}-B_{t_i}$. Order the proof that $V_n=\sum_{i<n}\Delta_i^2\to t$ in $L^2$ and that $B$ has infinite variation on $[0,t]$ a.s.`,
          order: [R`$\E\Delta_i^2=\frac tn$, so $\E V_n=t$`, R`Subtracting the squared mean from $\E\Delta_i^4=3\left(\frac tn\right)^2$ gives $\Var\Delta_i^2=2\left(\frac tn\right)^2$`, R`By independence $\E(V_n-t)^2=\Var V_n=\frac{2t^2}n\to0$, and $V_{n_k}\to t$ a.s. along a subsequence`, R`Now compare with the variation: $V_n\le\max_i|\Delta_i|\cdot\sum_i|\Delta_i|$`, R`By uniform continuity $\max_i|\Delta_i|\to0$. If $\sum_i|\Delta_i|$ stayed bounded, $V_{n_k}\to0\ne t$`],
          why: [R`The mean identifies the limit, then the variance gives $L^2$ convergence.`, R`Infinite variation is deduced from the positive quadratic variation, so it comes last.`],
        },
        {
          lv: 3, q: R`Let $T_a=\inf\{t:B_t=a\}$, $a>0$. Prove that $T_a<\infty$ a.s. and $\E T_a=\infty$. (You may use that the exit time $\tau$ of $(-b,a)$ is a.s. finite.)`,
          proof: {
            model: [R`For $b>0$ let $\tau_b=T_a\wedge T_{-b}$. It is finite a.s., and $|B_{t\wedge\tau_b}|\le\max(a,b)$.`, R`Optional stopping at $t\wedge\tau_b$ and bounded convergence give $\E B_{\tau_b}=0$. So $a\,\P(T_a<T_{-b})-b\,\P(T_{-b}<T_a)=0$ and $\P(T_a<T_{-b})=\frac b{a+b}$.`, R`Hence $\P(T_a<\infty)\ge\frac b{a+b}$ for all $b$. Let $b\to\infty$: $\P(T_a<\infty)=1$.`, R`$B_t^2-t$ is a martingale, so $\E[t\wedge\tau_b]=\E[B_{t\wedge\tau_b}^2]$. Let $t\to\infty$, with monotone convergence on the left and bounded convergence on the right: $\E\tau_b=\frac{a^2b+b^2a}{a+b}=ab$.`, R`$T_a\ge\tau_b$, so $\E T_a\ge ab$ for every $b$. Hence $\E T_a=\infty$.`],
            rubric: [R`Computes the exit probability with a justified optional stopping`, R`Lets $b\to\infty$ to get $T_a<\infty$`, R`Finds $\E\tau_b=ab$ with the second martingale and justified limits`, R`Concludes by comparison $T_a\ge\tau_b$`],
          },
        },
      ],
    },

    ito: {
      guide: {
        ideas: [
          R`For adapted $H$ with $\E\int_0^TH_s^2ds<\infty$, $\int_0^tH_s\,dB_s$ is a continuous martingale with **Itô isometry** $\E\left(\int_0^TH\,dB\right)^2=\E\int_0^TH_s^2\,ds$.`,
          R`If only $\int_0^TH_s^2ds<\infty$ a.s., the integral is a **local** martingale and may fail to have constant mean.`,
          R`**Itô's formula:** for $dX=\mu\,dt+\sigma\,dB$ and $g\in C^{1,2}$, $dg(t,X)=\left(g_t+\mu g_x+\frac12\sigma^2g_{xx}\right)dt+\sigma g_x\,dB$.`,
          R`**Product rule:** $d(XY)=X\,dY+Y\,dX+d\langle X,Y\rangle$, with $dB\cdot dB=dt$ and $dB\cdot dt=dt\cdot dt=0$. For independent $B,W$: $dB\cdot dW=0$.`,
          R`**Lévy:** a continuous local martingale with $M_0=0$ and $\langle M\rangle_t=t$ is a Brownian motion.`,
        ],
        approach: [
          R`Identify $g$, compute $g_t,g_x,g_{xx}$ and collect $dt$ and $dB$ terms.`,
          R`For a martingale, set the $dt$ coefficient to $0$, then check integrability.`,
          R`To evaluate $\int H\,dB$, guess $g$ with $g_x=H$ and correct with the $dt$ terms.`,
          R`For moments, take expectations in Itô's formula: the $dB$ part vanishes and an ODE remains.`,
        ],
        ex: {
          q: R`Evaluate $\int_0^tB_s\,dB_s$ and find its variance.`,
          s: [R`Itô for $g(x)=x^2$: $d(B^2)=2B\,dB+dt$.`, R`So $\int_0^tB\,dB=\frac12(B_t^2-t)$.`, R`By the isometry the variance is $\int_0^t\E B_s^2\,ds=\int_0^ts\,ds$.`],
          a: R`$\frac{B_t^2-t}2$, with variance $\frac{t^2}2$`,
        },
        traps: [
          R`Forgetting $\frac12g_{xx}$. The ordinary chain rule is wrong here.`,
          R`In the Itô integral the integrand is evaluated at the **left** endpoint. Midpoints give the Stratonovich integral, with a different answer.`,
          R`Zero drift gives a local martingale. Being a true martingale needs a further argument.`,
        ],
      },
      qs: [
        (r) => {
          const n = r.int(2, 5), a = r.nz(-5, 5), k = r.int(0, 2), b = r.nz(-5, 5), m = r.int(1, 3);
          /* g = a t^k x^n + b t^m */
          const tp = (p) => (p ? (p === 1 ? "t" : `t^${p}`) : ""), jn = (c, ...p) => [String(c), ...p.filter(Boolean)].join("*"), dr = [k ? jn(a * k, tp(k - 1), `x^${n}`) : "", jn((a * n * (n - 1)) / 2, tp(k), n > 2 ? (n === 3 ? "x" : `x^${n - 2}`) : ""), jn(b * m, tp(m - 1))].filter(Boolean).join("+"), di = jn(a * n, tp(k), n === 2 ? "x" : `x^${n - 1}`);
          const g = (t, x) => a * t ** k * x ** n + b * t ** m, gx = (t, x) => num.d((y) => g(t, y), x), ok = [[0.7, 1.2], [1.3, -0.8]].every(([t, x]) => cl(MQ.val(dr, { t, x }), num.d((s) => g(s, x), t) + 0.5 * num.d((y) => gx(t, y), x, 5e-3), 1e-4) && cl(MQ.val(di, { t, x }), gx(t, x)));
          const gt = f.lc([a, b], [(k ? (k === 1 ? "t" : `t^{${k}}`) : "") + `x^{${n}}`, m === 1 ? "t" : `t^{${m}}`]);
          return {
            q: R`Let $Y_t=g(t,B_t)$ with $g(t,x)=${gt}$. Write $dY_t=\alpha(t,B_t)\,dt+\beta(t,B_t)\,dB_t$. Give $\alpha$ and $\beta$ as functions of $t,x$.`, a: [dr, di], labels: [R`\alpha`, R`\beta`], v: ok,
            why: [R`$\beta=g_x=${MQ.tex(di)}$.`, R`$g_t=${MQ.tex([k ? jn(a * k, tp(k - 1), `x^${n}`) : "", jn(b * m, tp(m - 1))].filter(Boolean).join("+"))}$ and $\frac12g_{xx}=${MQ.tex(jn((a * n * (n - 1)) / 2, tp(k), n > 2 ? (n === 3 ? "x" : `x^${n - 2}`) : ""))}$.`, R`$\alpha=g_t+\frac12g_{xx}=${MQ.tex(dr)}$.`],
          };
        },
        (r) => {
          const mu = r.nz(-4, 5), s = r.int(1, 4), k = r.pick([-2, -1, 2, 3, 4]), c = k * mu + (k * (k - 1) * s * s) / 2;
          return {
            q: R`$dX=${f.co(mu)}X\,dt+${f.co(s)}X\,dB$ with $X_0=1$. Then $Y=X^{${k}}$ satisfies $dY=aY\,dt+bY\,dB$. Find $a$ and $b$.`, a: [c, k * s], labels: ["a", "b"], v: [Math.log(gauss((z) => Math.exp(k * ((mu - (s * s) / 2) * 0.1 + s * z)), Math.sqrt(0.1))) / 0.1, num.d((z) => Math.exp(k * s * z), 0)],
            hint: R`Apply Itô to $g(x)=x^{${k}}$.`,
            why: [R`$g_x=${f.lc([k], [k === 2 ? "x" : `x^{${k - 1}}`])}$ and $\frac12g_{xx}=${f.lc([(k * (k - 1)) / 2], [k === 2 ? "" : k === 3 ? "x" : `x^{${k - 2}}`])}$. After inserting $dX$, all terms are multiples of $X^{${k}}$.`, R`The $dt$ coefficient is $${k}\cdot${f.par(mu)}+${(k * (k - 1)) / 2}\cdot${s}^2=${c}$.`, R`The $dB$ coefficient is $${k}\cdot${s}=${k * s}$.`],
          };
        },
        (r) => {
          const ty = r.pick([0, 1, 2]), a = r.int(1, 5), n = r.int(1, 3), S = r.int(1, 4);
          const c = [
            [R`${f.co(a)}t${n > 1 ? `^{${n}}` : ""}`, f.fr(a * a * S ** (2 * n + 1), 2 * n + 1), num.int((t) => (a * t ** n) ** 2, 0, S), R`\int_0^{${S}}${a * a === 1 ? "" : a * a}t^{${2 * n}}\,dt`, f.frac(a * a * S ** (2 * n + 1), 2 * n + 1)],
            [R`${f.co(a)}B_t`, f.fr(a * a * S * S, 2), num.int((t) => a * a * gauss((x) => x * x, Math.sqrt(t)), 0, S, 40), R`\int_0^{${S}}${a * a === 1 ? "" : a * a}\,\E B_t^2\,dt=\int_0^{${S}}${a * a === 1 ? "" : a * a}t\,dt`, f.frac(a * a * S * S, 2)],
            [R`${f.co(a)}B_t^2`, a * a * S ** 3, num.int((t) => a * a * gauss((x) => x ** 4, Math.sqrt(t)), 0, S, 40), R`\int_0^{${S}}${a * a === 1 ? "" : a * a}\,\E B_t^4\,dt=\int_0^{${S}}${3 * a * a}t^2\,dt`, String(a * a * S ** 3)],
          ][ty];
          return { q: R`Find the variance of $\displaystyle\int_0^{${S}}${c[0]}\,dB_t$.`, a: c[1], v: c[2], hint: R`Use the Itô isometry.`, why: [R`The mean is $0$, so the variance is $\E\int_0^{${S}}H_t^2\,dt$ with $H_t=${c[0]}$.`, R`$${c[3]}=${c[4]}$.`] };
        },
        (r) => {
          const a = r.int(1, 6), c = r.pick([
            [`e^{${f.co(a)}B_t+ct}`, f.fr(-a * a, 2), (k) => [(t, x) => Math.exp(a * x + k * t)], R`c+\frac{${a * a}}2`],
            [R`e^{ct}\cos(${f.co(a)}B_t)`, f.fr(a * a, 2), (k) => [(t, x) => Math.exp(k * t) * Math.cos(a * x)], R`c-\frac{${a * a}}2`],
            [R`e^{ct}\sinh(${f.co(a)}B_t)`, f.fr(-a * a, 2), (k) => [(t, x) => Math.exp(k * t) * Math.sinh(a * x)], R`c+\frac{${a * a}}2`],
            [R`${f.co(a)}B_t^3+ctB_t`, -3 * a, (k) => [(t, x) => a * x ** 3 + k * t * x], null],
            [R`${f.co(a)}B_t^2+ct`, -a, (k) => [(t, x) => a * x * x + k * t], null],
          ]), g = c[2](MQ.val(String(c[1])))[0];
          /* E g(t,B_t) given B_s = x must equal g(s,x) */
          const ok = cl(gauss((z) => g(0.9, 0.4 + z), Math.sqrt(0.6)), g(0.3, 0.4), 1e-4);
          return {
            lv: 2, q: R`For which $c$ is $${c[0]}$ a martingale?`, a: c[1], v: ok,
            hint: R`Set the $dt$ coefficient in Itô's formula to $0$.`,
            why: [R`The drift of $g(t,B_t)$ is $g_t+\frac12g_{xx}$.`, c[3] ? R`Here both terms are multiples of $g$: the drift is $\left(${c[3]}\right)g$.` : c[0].includes("^3") ? R`Here $g_t=cx$ and $\frac12g_{xx}=${3 * a}x$.` : R`Here $g_t=c$ and $\frac12g_{xx}=${a}$.`, R`It vanishes for $c=${String(c[1]).includes("/") ? f.frac(...String(c[1]).split("/").map(Number)) : c[1]}$. The integrand $g_x$ is square integrable on $[0,T]$, so this is a true martingale.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), b = r.nz(-4, 4), c = r.nz(-4, 4), e = r.nz(-4, 4), x = r.nz(-5, 5), y = r.nz(-5, 5), ind = r.bool(0.3), d = x * c + y * a + (ind ? 0 : b * e), h = 1e-3;
          return {
            lv: 2, q: R`$dX=${f.lc([a, b], [R`\,dt`, R`\,dB`])}$ and $dY=${f.lc([c, e], [R`\,dt`, ind ? R`\,dW` : R`\,dB`])}$${ind ? R`, with $B,W$ independent Brownian motions` : ""}. At a moment when $X=${x}$ and $Y=${y}$, what is the $dt$ coefficient of $d(XY)$?`, a: d, v: num.d((t) => (x + a * t) * (y + c * t) + (ind ? 0 : b * e * t), 0),
            why: [R`$d(XY)=X\,dY+Y\,dX+dX\cdot dY$.`, R`$X\,dY+Y\,dX$ contributes $${x}\cdot${f.par(c)}+${f.par(y)}\cdot${f.par(a)}=${x * c + y * a}$.`, ind ? R`$dX\cdot dY=${f.co(b * e)}\,dB\,dW=0$ by independence, so the total is $${d}$.` : R`$dX\cdot dY=${f.par(b)}\cdot${f.par(e)}\,dt$ adds $${b * e}$, so the total is $${d}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 8), F = (c, p) => (p === 0 ? R`t` : R`\int_0^tB_s${p > 1 ? `^{${p}}` : ""}\,ds`);
          return {
            lv: 2, q: R`Which formula for $\displaystyle\int_0^tB_s^{${n}}\,dB_s$ is correct?`, mc: [R`$\dfrac{B_t^{${n + 1}}}{${n + 1}}-${f.frac(n, 2)}\displaystyle${F(0, n - 1)}$`.replace("-1\\displaystyle", "-\\displaystyle"), R`$\dfrac{B_t^{${n + 1}}}{${n + 1}}$`, R`$\dfrac{B_t^{${n + 1}}}{${n + 1}}+${f.frac(n, 2)}\displaystyle${F(0, n - 1)}$`.replace("+1\\displaystyle", "+\\displaystyle"), R`$\dfrac{B_t^{${n + 1}}}{${n + 1}}-\dfrac12\displaystyle${F(0, n)}$`],
            hint: R`Apply Itô's formula to $x^{${n + 1}}/${n + 1}$.`,
            why: [R`For $g=\frac{x^{${n + 1}}}{${n + 1}}$: $g'=x^{${n}}$ and $g''=${n}x^{${n - 1}}$.`, R`$\frac{B_t^{${n + 1}}}{${n + 1}}=\int_0^tB_s^{${n}}dB_s+\frac{${n}}2\int_0^tB_s^{${n - 1}}ds$.`, R`Solve for the stochastic integral. Leaving out the correction term gives the ordinary calculus answer.`],
          };
        },
        {
          lv: 3, q: R`$M$ is a continuous local martingale with $M_0=0$. Which statements are true?`,
          multi: [[R`If $\E\langle M\rangle_t<\infty$ for all $t$, then $M$ is a martingale`, true], [R`If $M\ge-1$, then $M$ is a supermartingale`, true], [R`If $\langle M\rangle_t=t$, then $M$ is a Brownian motion`, true], [R`$M$ is always a martingale`, false], [R`If $M$ has paths of finite variation, then $M\equiv0$`, true]],
          why: [R`Finite $\E\langle M\rangle_t$ makes $M$ an $L^2$ martingale. For the second, apply Fatou to the stopped processes of $M+1\ge0$.`, R`The third is Lévy's theorem. The fifth holds because finite variation and continuity force $\langle M\rangle=0$.`, R`$1/|W_t|$ for a $3$-dimensional Brownian motion started away from $0$, minus its starting value, is a local martingale with decreasing mean.`],
        },
        {
          lv: 3, q: R`Order the proof of Itô's formula for $g\in C^2$ with bounded derivatives up to order 2.`,
          order: [R`Partition $[0,t]$ and write $g(B_t)-g(B_0)=\sum_i\big(g(B_{t_{i+1}})-g(B_{t_i})\big)$`, R`Taylor: each term is $g'(B_{t_i})\Delta_i+\frac12g''(\xi_i)\Delta_i^2$ with $\xi_i$ between $B_{t_i}$ and $B_{t_{i+1}}$`, R`As the mesh tends to $0$, $\sum g'(B_{t_i})\Delta_i\to\int_0^tg'(B_s)\,dB_s$ in $L^2$`, R`In the other sum, replace $g''(\xi_i)$ by $g''(B_{t_i})$ (continuity), then $\Delta_i^2$ by $t_{i+1}-t_i$ (quadratic variation)`, R`That sum becomes a Riemann sum for $\frac12\int_0^tg''(B_s)\,ds$, which gives the formula`],
          why: [R`The second-order term survives because $\sum\Delta_i^2\to t$ rather than $0$. The replacement of $\Delta_i^2$ works in $L^2$ by orthogonality of the errors.`],
        },
        {
          lv: 3, q: R`Use Itô's formula to prove $\E[B_t^{2n}]=(2n-1)!!\,t^n=\frac{(2n)!}{2^nn!}t^n$.`,
          proof: {
            model: [R`Let $m_k(t)=\E B_t^{2k}$, finite because $B_t$ is Gaussian, and $m_0=1$. By scaling $m_k(t)=t^km_k(1)$, so $m_k$ is bounded on $[0,T]$.`, R`Itô with $g(x)=x^{2k}$, $k\ge1$: $B_t^{2k}=2k\int_0^tB_s^{2k-1}dB_s+k(2k-1)\int_0^tB_s^{2k-2}ds$.`, R`The integrand satisfies $\E\int_0^tB_s^{4k-2}ds=\int_0^tm_{2k-1}(s)\,ds<\infty$, so the stochastic integral is a martingale with mean $0$.`, R`Take expectations (Fubini, nonnegative integrand): $m_k(t)=k(2k-1)\int_0^tm_{k-1}(s)\,ds$.`, R`Induction: if $m_{k-1}(s)=(2k-3)!!\,s^{k-1}$, then $m_k(t)=k(2k-1)(2k-3)!!\frac{t^k}k=(2k-1)!!\,t^k$. The case $k=0$ is $m_0=1$.`],
            rubric: [R`Applies Itô correctly to $x^{2k}$`, R`Checks square integrability before dropping the stochastic integral`, R`Obtains the recursion and solves it by induction`],
          },
        },
      ],
    },

    sde: {
      guide: {
        ideas: [
          R`**Existence and uniqueness:** if $\mu,\sigma$ are globally Lipschitz in $x$ with linear growth, $dX=\mu(t,X)dt+\sigma(t,X)dB$, $X_0=x$ has a unique strong solution for all time.`,
          R`**Geometric Brownian motion** $dX=\mu X\,dt+\sigma X\,dB$: $X_t=X_0e^{(\mu-\sigma^2/2)t+\sigma B_t}$. **Ornstein-Uhlenbeck** $dX=-\theta X\,dt+\sigma\,dB$: $X_t=e^{-\theta t}X_0+\sigma\int_0^te^{-\theta(t-s)}dB_s$.`,
          R`**Generator:** $Lg=\mu g'+\frac12\sigma^2g''$. Under growth conditions $g(X_t)-\int_0^tLg(X_s)ds$ is a martingale.`,
          R`**Feynman-Kac:** $u(t,x)=\E_x[g(X_t)]$ solves $u_t=Lu$, $u(0,x)=g(x)$ (for nice $g$ and coefficients).`,
          R`**Girsanov:** if $Z_t=\exp\left(\int_0^t\theta\,dB-\frac12\int_0^t\theta^2ds\right)$ is a martingale on $[0,T]$ (Novikov: $\E e^{\frac12\int_0^T\theta^2ds}<\infty$), then under $d\mathbf Q=Z_Td\P$, $B_t-\int_0^t\theta_s\,ds$ is a Brownian motion.`,
        ],
        approach: [
          R`Linear drift: multiply by an integrating factor. Multiplicative noise: take logarithms.`,
          R`For moments, take expectations and solve the ODE.`,
          R`For hitting probabilities, solve $Lh=0$ with boundary values. For expected exit times, solve $Lv=-1$.`,
          R`To remove or add a drift, change measure with Girsanov.`,
        ],
        ex: {
          q: R`Solve $dX=-\theta X\,dt+\sigma\,dB$ and find the limiting distribution, $\theta>0$.`,
          s: [R`$d(e^{\theta t}X_t)=\sigma e^{\theta t}dB_t$.`, R`So $X_t=e^{-\theta t}X_0+\sigma\int_0^te^{-\theta(t-s)}dB_s$, and the integral is Gaussian.`, R`Its variance is $\sigma^2\int_0^te^{-2\theta u}du=\frac{\sigma^2}{2\theta}(1-e^{-2\theta t})$.`],
          a: R`$N\left(0,\frac{\sigma^2}{2\theta}\right)$`,
        },
        traps: [
          R`For geometric Brownian motion the mean grows at rate $\mu$ but typical paths grow at rate $\mu-\frac{\sigma^2}2$. One can be positive and the other negative.`,
          R`Local Lipschitz alone does not prevent explosion: $dX=X^2dt$.`,
          R`Girsanov changes the drift but never $\sigma$: quadratic variation is the same under equivalent measures.`,
        ],
        fig: fig.draw(330, 160, (() => { const h = 1 / 160, mk = (s, x0) => { const b = bm(s); let x = x0; const o = [x]; for (let i = 0; i < 160; i++) { x += -5 * x * h + 0.55 * (b[i + 1] - b[i]); o.push(x); } return o; }, X = (i) => 20 + i * 1.85, Y = (y) => 96 - y * 72; return [P.line(16, 96, 322, 96, { w: 1 }), path(mk(3, 1.05), X, Y, { c: 1 }), path(mk(8, -0.75), X, Y, { c: 2 }), P.poly(Array.from({ length: 161 }, (_, i) => [X(i), Y(1.05 * Math.exp(-5 * i * h))]), { open: true, c: 1, dash: true, w: 1.2 })]; })(), "Two Ornstein-Uhlenbeck paths returning to zero"),
        figcap: R`Ornstein-Uhlenbeck paths are pulled to $0$ while the noise keeps them fluctuating.`,
      },
      qs: [
        (r) => {
          const th = r.int(1, 5), s = r.int(1, 6), x = r.nz(-6, 6), m = `${x}*e^(-${th}t)`, w = f.fr(s * s, 2 * th), va = `(${w})*(1-e^(-${2 * th}t))`;
          return {
            q: R`$dX=-${f.co(th)}X\,dt+${f.co(s)}\,dB$ with $X_0=${x}$. Find $\E X_t$ and $\Var X_t$.`, a: [m, va], labels: [R`\E X_t`, R`\Var X_t`], v: [0.4, 1.1].every((t) => { const y = RK(([a, b]) => [-th * a, -2 * th * b + s * s], [x, 0], t); return cl(y[0], MQ.val(m, { t })) && cl(y[1], MQ.val(va, { t })); }), show: R`$${f.co(x)}e^{-${f.co(th)}t}$ and $${f.frac(s * s, 2 * th) === "1" ? "" : f.frac(s * s, 2 * th)}\left(1-e^{-${2 * th}t}\right)$`,
            why: [R`$d(e^{${f.co(th)}t}X_t)=${f.co(s)}e^{${f.co(th)}t}dB_t$, so $X_t=${f.co(x)}e^{-${f.co(th)}t}+${f.co(s)}\int_0^te^{-${f.co(th)}(t-u)}dB_u$.`, R`The integral has mean $0$, so $\E X_t=${f.co(x)}e^{-${f.co(th)}t}$.`, R`By the isometry $\Var X_t=${f.co(s * s)}\int_0^te^{-${2 * th}v}dv=${f.frac(s * s, 2 * th)}\left(1-e^{-${2 * th}t}\right)$.`],
          };
        },
        (r) => {
          const mu = r.int(-3, 8), s = r.int(1, 5);
          return {
            q: R`$dX=${mu === 0 ? "" : f.co(mu) + R`X\,dt+`}${f.co(s)}X\,dB$ with $X_0=1$. Find $\lim\frac1t\ln\E X_t$ and the almost sure limit of $\frac1t\ln X_t$.`, a: [mu, f.fr(2 * mu - s * s, 2)], labels: [R`\text{mean}`, R`\text{path}`], v: [Math.log(gauss((z) => Math.exp((mu - (s * s) / 2) * 0.1 + s * z), Math.sqrt(0.1))) / 0.1, mu - num.d((u) => num.d((y) => Math.log(1 / y), u), 1, 5e-3) * 0.5 * s * s],
            hint: R`Solve for $\ln X_t$ with Itô's formula.`,
            why: [R`$d\ln X=\left(${mu}-\frac{${s * s}}2\right)dt+${f.co(s)}\,dB$, so $\frac1t\ln X_t=${f.frac(2 * mu - s * s, 2)}+${f.co(s)}\frac{B_t}t$.`, R`$\frac{B_t}t\to0$ a.s., so typical paths grow at rate $${f.frac(2 * mu - s * s, 2)}$.`, R`$\frac{d}{dt}\E X=${f.lc([mu], [R`\,\E X`])}$, so the mean grows at rate $${mu}$.${mu > 0 && 2 * mu < s * s ? " The mean explodes while almost every path tends to $0$." : ""}`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), b = r.nz(-4, 4), s = r.int(1, 3), n = r.int(2, 4), gm = r.bool(), g = (x) => x ** n;
          /* mu = a + b x ; sigma = s or s x */
          const c1 = n * a, c2 = n * b, c3 = (n * (n - 1) * s * s) / 2, an = gm ? `${c1}*x^${n - 1}+${c2 + c3}*x^${n}` : `${c2}*x^${n}+${c1}*x^${n - 1}+${c3}${n > 2 ? `*x^${n - 2}` : ""}`;
          const V2 = (x) => (a + b * x) * num.d(g, x) + 0.5 * (gm ? s * x : s) ** 2 * num.d((y) => num.d(g, y), x, 5e-3);
          if (gm && c2 + c3 === 0) return { q: R`Find the generator applied to $g(x)=x^2$ for $dX=${f.co(a)}X\,dt+${f.co(s)}\,dB$.`, a: `${2 * a}x^2+${s * s}`, v: (x) => a * x * num.d((y) => y * y, x) + 0.5 * s * s * 2, why: [R`$Lg=${f.co(a)}x\,g'+\frac{${s * s}}2g''$.`, R`With $g'=2x$, $g''=2$: $Lg=${2 * a}x^2+${s * s}$.`] };
          return {
            lv: 2, q: R`Find $Lg(x)$ for $g(x)=x^{${n}}$, where $L$ is the generator of $dX=(${f.lc([a, b], ["", "X"])})\,dt+${f.co(s)}${gm ? "X" : ""}\,dB$.`, a: an, v: V2,
            why: [R`$Lg=(${f.lc([a, b], ["", "x"])})g'+\frac12\cdot${gm ? `${s * s}x^2` : s * s}\,g''$, with $g'=${f.poly([n, ...Array(n - 1).fill(0)])}$ and $g''=${f.poly([n * (n - 1), ...Array(n - 2).fill(0)])}$.`, R`Drift part: $${f.lc([c2, c1], [`x^{${n}}`, `x^{${n - 1}}`].map((z) => z.replace("^{1}", "")))}$. Diffusion part: $${f.lc([c3], [gm ? `x^{${n}}` : n === 2 ? "" : `x^{${n - 2}}`.replace("^{1}", "")])}$.`, R`$Lg=${MQ.tex(an)}$.`],
          };
        },
        (r) => {
          const n = r.pick([2, 3, 4]), s = r.int(1, 3), s2 = s * s, an = { 2: `x^2+${s2}t`, 3: `x^3+${3 * s2}x*t`, 4: `x^4+${6 * s2}x^2*t+${3 * s2 * s2}t^2` }[n], k = r.nz(-5, 5), full = `${an}+${k}x`;
          return {
            lv: 2, q: R`Solve $u_t=${s2 === 1 ? R`\frac12` : f.frac(s2, 2)}\,u_{xx}$ on $\R$ with $u(0,x)=x^{${n}}${k < 0 ? "-" : "+"}${Math.abs(k) === 1 ? "" : Math.abs(k)}x$ (solution of polynomial growth).`, a: full, v: [[0.5, 0.8], [1.2, -0.6]].every(([t, x]) => cl(MQ.val(full, { t, x }), gauss((z) => (x + z) ** n + k * (x + z), s * Math.sqrt(t)))),
            hint: R`$u(t,x)=\E\left[g(x+${f.co(s)}B_t)\right]$.`,
            why: [R`The generator of $${f.co(s)}B$ is $\frac{${s2}}2\partial_{xx}$, so $u(t,x)=\E[g(x+${f.co(s)}B_t)]$.`, R`Expand with $\E B_t=\E B_t^3=0$, $\E B_t^2=t$, $\E B_t^4=3t^2$. The linear term of $g$ is unchanged.`, R`$u=${MQ.tex(full)}$. Substituting back confirms the equation.`],
          };
        },
        (r) => {
          const th = r.nz(-4, 4), S = r.int(1, 5), k = r.pick([1, 2]), sd = Math.sqrt(S), a = k === 1 ? th * S : th * th * S * S + S;
          return {
            lv: 2, q: R`Compute $\E\left[${k === 1 ? `B_{${S}}` : `B_{${S}}^2`}\,e^{${f.co(th)}B_{${S}}-${f.frac(th * th * S, 2)}}\right]$.`, a, v: num.int((x) => (x ** k * Math.exp(th * x - (th * th * S) / 2 - (x * x) / (2 * S))) / Math.sqrt(2 * Math.PI * S), th * S - 10 * sd, th * S + 10 * sd, 1600),
            hint: R`The exponential is a Girsanov density. What is $B$ under the new measure?`,
            why: [R`$Z=e^{${f.co(th)}B_{${S}}-\frac12\cdot${th * th}\cdot${S}}$ is the density making $W_t=${f.lc([1, -th], ["B_t", "t"])}$ a Brownian motion under $\mathbf Q$.`, R`Under $\mathbf Q$, $B_{${S}}=W_{${S}}${f.sg(th * S)}\sim N(${th * S},${S})$.`, k === 1 ? R`So the answer is the mean, $${a}$.` : R`So the answer is $\text{mean}^2+\text{variance}=${th * th * S * S}+${S}=${a}$.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), b = r.nz(-3, 3), s = r.int(1, 4), x = r.int(-3, 6), an = `${x}*e^(${b}t)+(${f.fr(a, b)})*(e^(${b}t)-1)`, et = `e^{${f.co(b)}t}`, K = x * b + a, C = f.frac(-a, b);
          const sol = C + (K === 0 ? "" : (K / b > 0 ? "+" : "-") + (Math.abs(K) === Math.abs(b) ? "" : f.frac(Math.abs(K), Math.abs(b))) + et);
          return {
            lv: 2, q: R`$dX=(${f.lc([a, b], ["", "X"])})\,dt+${f.co(s)}X\,dB$ with $X_0=${x}$. Find $\E X_t$.`, a: an, in: "t", v: (t) => RK(([m]) => [a + b * m], [x], t)[0], at: [0.3, 0.7, 1.1], show: R`$${sol}$`,
            hint: R`Integrate the equation, take expectations, and differentiate.`,
            why: [R`The $dB$ term has mean $0$, so $m(t)=\E X_t$ satisfies $m'=${f.lc([a, b], ["", "m"])}$, $m(0)=${x}$.`, R`The constant solution is $${f.frac(-a, b)}$, and the difference $m-${C[0] === "-" ? `\\left(${C}\\right)` : C}$ is $${f.frac(K, b)}$ at $t=0$ and proportional to $${et}$.`, R`So $m(t)=${sol}$. The noise coefficient $${s}$ does not matter.`],
          };
        },
        {
          lv: 3, q: R`Which statements are true (one dimension, $X_0=x_0$ fixed)?`,
          multi: [[R`$dX=X^2\,dt$ with $x_0>0$ explodes in finite time`, true], [R`$dX=3X^{1/3}dt+3X^{2/3}dB$, $x_0=0$, has more than one solution`, true], [R`If $\mu$ is Lipschitz and $\sigma(x)=\sqrt{|x|}$, pathwise uniqueness holds`, true], [R`$dX=\operatorname{sgn}(X)\,dB$, $x_0=0$, with $\operatorname{sgn}(0)=1$, has a weak solution but no strong solution`, true], [R`Continuity of $\mu$ and $\sigma$ implies a unique strong solution`, false]],
          hint: R`Check $X=B^3$ with Itô's formula.`,
          why: [R`The ODE gives $X=\frac{x_0}{1-x_0t}$. For the second, $B^3$ and $0$ are both solutions: $d(B^3)=3B^2dB+3B\,dt$.`, R`Yamada-Watanabe: in dimension $1$, $\sigma$ may be Hölder of order $\frac12$.`, R`The fourth is Tanaka's equation: every solution is a Brownian motion, but it is not a function of $B$. The second example refutes the last statement.`],
        },
        {
          lv: 3, q: R`$\mu,\sigma$ are Lipschitz with constant $K$, and $X,Y$ are square-integrable solutions of $dX=\mu(X)dt+\sigma(X)dB$ with $X_0=Y_0$. Prove $X=Y$ on $[0,T]$ almost surely.`,
          proof: {
            model: [R`Let $D_t=X_t-Y_t=\int_0^t(\mu(X_s)-\mu(Y_s))ds+\int_0^t(\sigma(X_s)-\sigma(Y_s))dB_s$ and $\phi(t)=\E D_t^2$. Assume $\sup_{t\le T}\E(X_t^2+Y_t^2)<\infty$, so $\phi$ is bounded.`, R`By $(a+b)^2\le2a^2+2b^2$, Cauchy-Schwarz on the first integral and the Itô isometry on the second: $\phi(t)\le2t\int_0^t\E(\mu(X_s)-\mu(Y_s))^2ds+2\int_0^t\E(\sigma(X_s)-\sigma(Y_s))^2ds$.`, R`The isometry applies because $|\sigma(X_s)-\sigma(Y_s)|\le K|D_s|$ is square integrable. The Lipschitz bounds give $\phi(t)\le2K^2(T+1)\int_0^t\phi(s)\,ds$ for $t\le T$.`, R`Gronwall: a bounded nonnegative $\phi$ with $\phi(t)\le C\int_0^t\phi$ satisfies, by iteration, $\phi(t)\le\|\phi\|_\infty\frac{(Ct)^n}{n!}$ for all $n$. So $\phi\equiv0$.`, R`Thus $X_t=Y_t$ a.s. for each $t$, hence simultaneously for all rational $t\le T$, and by continuity of paths for all $t\le T$.`],
            rubric: [R`Estimates the drift part by Cauchy-Schwarz and the noise part by the isometry`, R`Uses the Lipschitz condition to close the inequality`, R`Applies Gronwall`, R`Upgrades from fixed $t$ to all $t$ by continuity`],
          },
        },
        {
          lv: 2, q: R`Order the computation of the stationary density of $dX=-U'(X)\,dt+\sigma\,dB$, assuming $\int e^{-2U/\sigma^2}<\infty$ and $U$ smooth.`,
          order: [R`A stationary density $\rho$ must satisfy $\int(Lg)\rho\,dx=0$ for all test functions $g$, where $Lg=-U'g'+\frac{\sigma^2}2g''$`, R`Integrate by parts to move all derivatives to $\rho$: $\left(U'\rho+\frac{\sigma^2}2\rho'\right)'=0$`, R`So the flux $U'\rho+\frac{\sigma^2}2\rho'$ is constant. Look for a solution with zero flux`, R`$\frac{\rho'}\rho=-\frac{2U'}{\sigma^2}$, so $\rho=Ce^{-2U/\sigma^2}$`, R`Choose $C$ so that $\int\rho=1$, which is possible by assumption`],
          why: [R`The weak equation comes first because $\rho$ is tested against $L$, not the other way round.`, R`For $U=\frac\theta2x^2$ this gives the Gaussian with variance $\frac{\sigma^2}{2\theta}$, as for Ornstein-Uhlenbeck.`],
        },
      ],
    },
  });
})();
