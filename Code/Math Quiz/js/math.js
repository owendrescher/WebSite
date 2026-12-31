/* Math Quiz core: random numbers, expression parser, answer checking, formatting. No DOM access. */
(function () {
  const MQ = (window.MQ = window.MQ || {});
  MQ.data = {};
  MQ.add = (id, topics) => { MQ.data[id] = topics; };

  /* ---------- seeded random ---------- */
  MQ.rng = function (seed) {
    let s = seed >>> 0;
    const next = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const r = {
      next,
      int: (a, b) => a + Math.floor(next() * (b - a + 1)),
      nz: (a, b) => { let v; do { v = r.int(a, b); } while (v === 0); return v; },
      pick: (arr) => arr[Math.floor(next() * arr.length)],
      bool: (p = 0.5) => next() < p,
      shuffle: (arr) => {
        const o = arr.slice();
        for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
        return o;
      },
      sample: (arr, k) => r.shuffle(arr).slice(0, k),
    };
    return r;
  };

  /* ---------- complex numbers as [re, im] ---------- */
  const C = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
    mul: (a, b) => (a[1] === 0 && b[1] === 0 ? [a[0] * b[0], 0] : [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]),
    div: (a, b) => {
      if (a[1] === 0 && b[1] === 0) return b[0] === 0 ? [NaN, 0] : [a[0] / b[0], 0];
      const d = b[0] * b[0] + b[1] * b[1];
      return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
    },
    abs: (a) => Math.hypot(a[0], a[1]),
    exp: (a) => (a[1] === 0 ? [Math.exp(a[0]), 0] : [Math.exp(a[0]) * Math.cos(a[1]), Math.exp(a[0]) * Math.sin(a[1])]),
    ln: (a) => (a[0] === 0 && a[1] === 0 ? [NaN, 0] : [Math.log(C.abs(a)), Math.atan2(a[1], a[0])]),
    pow: (a, b) => {
      if (a[1] === 0 && b[1] === 0 && (a[0] >= 0 || Number.isInteger(b[0]))) return [Math.pow(a[0], b[0]), 0];
      if (b[1] === 0 && Number.isInteger(b[0]) && Math.abs(b[0]) <= 64) {
        let o = [1, 0];
        for (let i = 0; i < Math.abs(b[0]); i++) o = C.mul(o, a);
        return b[0] < 0 ? C.div([1, 0], o) : o;
      }
      if (a[0] === 0 && a[1] === 0) return [0, 0];
      return C.exp(C.mul(b, C.ln(a)));
    },
    sqrt: (a) => {
      if (a[1] === 0) return a[0] >= 0 ? [Math.sqrt(a[0]), 0] : [0, Math.sqrt(-a[0])];
      const m = C.abs(a), re = Math.sqrt((m + a[0]) / 2);
      return [re, (a[1] < 0 ? -1 : 1) * Math.sqrt((m - a[0]) / 2)];
    },
    sin: (a) => (a[1] === 0 ? [Math.sin(a[0]), 0] : [Math.sin(a[0]) * Math.cosh(a[1]), Math.cos(a[0]) * Math.sinh(a[1])]),
    cos: (a) => (a[1] === 0 ? [Math.cos(a[0]), 0] : [Math.cos(a[0]) * Math.cosh(a[1]), -Math.sin(a[0]) * Math.sinh(a[1])]),
  };
  const real = (f) => (a) => (Math.abs(a[1]) < 1e-12 ? [f(a[0]), 0] : [NaN, 0]);
  const one = [1, 0];
  const gammaFn = (x) => {
    if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gammaFn(1 - x));
    x -= 1;
    const g = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    let a = g[0];
    const t = x + 7.5;
    for (let i = 1; i < 9; i++) a += g[i] / (x + i);
    return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
  };
  const FN = {
    sin: C.sin, cos: C.cos, tan: (a) => C.div(C.sin(a), C.cos(a)),
    sec: (a) => C.div(one, C.cos(a)), csc: (a) => C.div(one, C.sin(a)), cot: (a) => C.div(C.cos(a), C.sin(a)),
    arcsin: real(Math.asin), arccos: real(Math.acos), arctan: real(Math.atan),
    arcsec: real((x) => Math.acos(1 / x)), arccot: real((x) => Math.PI / 2 - Math.atan(x)), arccsc: real((x) => Math.asin(1 / x)),
    sinh: (a) => C.mul([0.5, 0], C.sub(C.exp(a), C.exp([-a[0], -a[1]]))),
    cosh: (a) => C.mul([0.5, 0], C.add(C.exp(a), C.exp([-a[0], -a[1]]))),
    tanh: (a) => C.div(FN.sinh(a), FN.cosh(a)),
    sqrt: C.sqrt, cbrt: real(Math.cbrt), exp: C.exp, ln: C.ln,
    abs: (a) => [C.abs(a), 0], conj: (a) => [a[0], -a[1]], re: (a) => [a[0], 0], im: (a) => [a[1], 0],
    floor: real(Math.floor), gamma: real(gammaFn), erf: real((x) => {
      let s = x, t = x;
      if (Math.abs(x) > 5) return Math.sign(x);
      for (let n = 1; n < 120; n++) { t *= (-x * x) / n; s += t / (2 * n + 1); }
      return (2 / Math.sqrt(Math.PI)) * s;
    }),
  };
  const ALIAS = { asin: "arcsin", acos: "arccos", atan: "arctan", infinity: "inf" };
  const NEEDS_PAREN = new Set(["re", "im", "gamma", "conj"]);
  const GREEK = ["alpha", "beta", "delta", "epsilon", "lambda", "theta", "sigma", "omega", "zeta", "phi", "psi", "rho", "tau", "mu", "nu"];
  const WORDS = [...Object.keys(FN), ...Object.keys(ALIAS), "log", "binom", "pi", "inf", ...GREEK].sort((a, b) => b.length - a.length);

  function normalize(s) {
    const sup = { "⁰": 0, "¹": 1, "²": 2, "³": 3, "⁴": 4, "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9 };
    return String(s)
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "^" + [...m].map((c) => sup[c]).join(""))
      .replace(/[−–—]/g, "-").replace(/[×·∙⋅]/g, "*").replace(/÷/g, "/").replace(/√/g, "sqrt")
      .replace(/π/g, "pi").replace(/∞/g, "inf").replace(/θ/g, "theta").replace(/λ/g, "lambda").replace(/≤/g, "<=").replace(/≥/g, ">=")
      /* mixed numbers: 2 3/4 means 11/4 */
      .replace(/(^|[^\w.^/)\s]\s*)(\d+)\s+(\d+)\s*\/\s*(\d+)(?![\d.])/g, (m, p, w, n, d) => p + "(" + (w * d + +n) + "/" + d + ")")
      .replace(/\*\*/g, "^").replace(/[{]/g, "(").replace(/[}]/g, ")");
  }

  function tokenize(src) {
    const s = normalize(src), out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (num) { out.push({ k: "num", s: num[0] }); i += num[0].length; continue; }
      if (/[a-z]/i.test(c)) {
        const rest = s.slice(i).toLowerCase();
        const w = WORDS.find((x) => rest.startsWith(x) && (!NEEDS_PAREN.has(x) || /^\s*\(/.test(rest.slice(x.length))));
        if (w) { out.push({ k: "name", s: ALIAS[w] || w }); i += w.length; continue; }
        out.push({ k: "name", s: c }); i++; continue;
      }
      if ("+-*/^()|!_,[]".includes(c)) { out.push({ k: c, s: c }); i++; continue; }
      throw new Error("I can't read “" + c + "”");
    }
    return out;
  }

  const isFn = (n) => n in FN || n === "log" || n === "binom";

  MQ.parse = function (src) {
    const tk = tokenize(src);
    let p = 0, absOpen = 0;
    const peek = () => (tk[p] ? tk[p].k : null);
    const eat = (k) => { if (peek() !== k) throw new Error(k === ")" ? "Missing closing bracket" : "Expected " + k); return tk[p++]; };
    function expr() {
      let l = term();
      while (peek() === "+" || peek() === "-") { const o = tk[p++].k; l = { t: o === "+" ? "add" : "sub", l, r: term() }; }
      return l;
    }
    const startsAtom = () => { const k = peek(); return k === "num" || k === "name" || k === "(" || k === "[" || (k === "|" && !absOpen); };
    function term() {
      let l = unary();
      for (;;) {
        const k = peek();
        if (k === "*" || k === "/") { p++; l = { t: k === "*" ? "mul" : "div", l, r: unary() }; }
        else if (startsAtom()) l = { t: "mul", l, r: power(), imp: 1 };
        else return l;
      }
    }
    function unary() {
      if (peek() === "-") { p++; return { t: "neg", a: unary() }; }
      if (peek() === "+") { p++; return unary(); }
      return power();
    }
    function power() {
      const b = postfix();
      if (peek() === "^") { p++; return { t: "pow", l: b, r: unary() }; }
      return b;
    }
    function postfix() { let a = atom(); while (peek() === "!") { p++; a = { t: "fact", a }; } return a; }
    function group() { const o = tk[p++].k, saved = absOpen; absOpen = 0; const e = expr(); eat(o === "(" ? ")" : "]"); absOpen = saved; return e; }
    function fnArg() {
      if (peek() === "(" || peek() === "[") return group();
      if (peek() === "-") { p++; return { t: "neg", a: fnArg() }; }
      if (!startsAtom()) throw new Error("A function needs an input, like sin(x)");
      let l = power();
      while (startsAtom() && !(peek() === "name" && isFn(tk[p].s)) && peek() !== "(") l = { t: "mul", l, r: power(), imp: 1 };
      return l;
    }
    const signedAtom = () => { if (peek() === "-") { p++; return { t: "neg", a: atom() }; } return atom(); };
    function atom() {
      const k = peek();
      if (k === null) throw new Error("The expression isn't finished");
      if (k === "num") { const s = tk[p++].s; return { t: "num", v: parseFloat(s), s }; }
      if (k === "(" || k === "[") return group();
      if (k === "|") { p++; absOpen++; const e = expr(); eat("|"); absOpen--; return { t: "fn", n: "abs", a: e }; }
      if (k === "name") {
        const n = tk[p++].s;
        if (n === "binom") { eat("("); const a = expr(); eat(","); const b = expr(); eat(")"); return { t: "binom", a, b }; }
        if (isFn(n)) {
          let base = null, pw = null;
          if (n === "log" && peek() === "_") { p++; base = atom(); }
          if (peek() === "^") { p++; pw = signedAtom(); }
          const a = fnArg();
          if (pw && pw.t === "neg" && pw.a.v === 1 && FN["arc" + n]) return { t: "fn", n: "arc" + n, a };
          const f = { t: "fn", n, a, base };
          return pw ? { t: "pow", l: f, r: pw } : f;
        }
        let name = n;
        if (peek() === "_") { p++; const sub = tk[p++]; if (!sub) throw new Error("Missing subscript"); name = n + "_" + sub.s; }
        return { t: "var", n: name };
      }
      throw new Error("Unexpected “" + tk[p].s + "”");
    }
    if (!tk.length) throw new Error("Empty");
    const e = expr();
    if (p < tk.length) throw new Error("Unexpected “" + tk[p].s + "”");
    return e;
  };

  const CONST = ["pi", "e", "i", "inf"];
  MQ.evalAst = function ev(n, env, opt) {
    env = env || {};
    switch (n.t) {
      case "num": return [n.v, 0];
      case "var": {
        if (n.n in env) { const v = env[n.n]; return Array.isArray(v) ? v : [v, 0]; }
        if (n.n === "pi") return [Math.PI, 0];
        if (n.n === "e") return [Math.E, 0];
        if (n.n === "i") return [0, 1];
        if (n.n === "inf") return [Infinity, 0];
        return [NaN, 0];
      }
      case "neg": { const a = ev(n.a, env, opt); return [-a[0], a[1] === 0 ? 0 : -a[1]]; }
      case "add": return C.add(ev(n.l, env, opt), ev(n.r, env, opt));
      case "sub": return C.sub(ev(n.l, env, opt), ev(n.r, env, opt));
      case "mul": return C.mul(ev(n.l, env, opt), ev(n.r, env, opt));
      case "div": return C.div(ev(n.l, env, opt), ev(n.r, env, opt));
      case "pow": return C.pow(ev(n.l, env, opt), ev(n.r, env, opt));
      case "fact": { const a = ev(n.a, env, opt)[0]; return [Number.isInteger(a) && a >= 0 ? MQ.f.fact(a) : gammaFn(a + 1), 0]; }
      case "binom": return [MQ.f.binom(ev(n.a, env, opt)[0], ev(n.b, env, opt)[0]), 0];
      case "fn": {
        const a = ev(n.a, env, opt);
        if (n.n === "log") {
          if (n.base) return C.div(C.ln(a), C.ln(ev(n.base, env, opt)));
          return opt && opt.logE ? C.ln(a) : C.div(C.ln(a), [Math.LN10, 0]);
        }
        return FN[n.n](a);
      }
    }
    return [NaN, 0];
  };
  /* real value of an expression string; handy in question files */
  MQ.val = (s, env, opt) => MQ.evalAst(MQ.parse(String(s)), env, opt)[0];

  const kids = (n) => [n.l, n.r, n.a, n.b, n.base].filter((x) => x && typeof x === "object");
  const size = (n) => 1 + kids(n).reduce((s, k) => s + size(k), 0);
  const vars = (n, set = new Set()) => { if (n.t === "var" && !CONST.includes(n.n)) set.add(n.n); kids(n).forEach((k) => vars(k, set)); return set; };
  const fns = (n, set = new Set()) => { if (n.t === "fn") set.add(n.n); kids(n).forEach((k) => fns(k, set)); return set; };

  /* ---------- AST to LaTeX ---------- */
  const PREC = { add: 1, sub: 1, neg: 2, mul: 3, div: 5, pow: 4, num: 6, var: 6, fn: 5, fact: 5, binom: 6 };
  const FNTEX = { arcsec: "\\operatorname{arcsec}", arccsc: "\\operatorname{arccsc}", arccot: "\\operatorname{arccot}", erf: "\\operatorname{erf}", re: "\\operatorname{Re}", im: "\\operatorname{Im}", gamma: "\\Gamma" };
  const isNum = (x, v) => x.t === "num" && x.v === v;
  const isZero = (x) => isNum(x, 0) || (x.t === "mul" && (isZero(x.l) || isZero(x.r)));
  const leadNeg = (x) => x.t === "neg" || ((x.t === "mul" || x.t === "div") && leadNeg(x.l));
  const stripNeg = (x) => (x.t === "neg" ? x.a : { ...x, l: stripNeg(x.l) });
  /* drop ^1, 1*, *1, /1, +0 so brackets are decided by what is actually shown */
  const peel = (n) => {
    if ((n.t === "pow" || n.t === "div") && isNum(n.r, 1)) return peel(n.l);
    if (n.t === "mul" && isNum(n.l, 1)) return peel(n.r);
    if (n.t === "mul" && isNum(n.r, 1)) return peel(n.l);
    if ((n.t === "add" || n.t === "sub") && isZero(n.r)) return peel(n.l);
    if (n.t === "add" && isZero(n.l)) return peel(n.r);
    return n;
  };
  MQ.tex = function tex(n) {
    if (typeof n === "string" || typeof n === "number") n = MQ.parse(String(n));
    n = peel(n);
    const wrap = (c, min) => ((c = peel(c)), PREC[c.t] < min ? "\\left(" + tex(c) + "\\right)" : tex(c));
    const fnTex = (f, pw) => {
      const a = tex(f.a);
      if (f.n === "sqrt") return "\\sqrt{" + a + "}";
      if (f.n === "cbrt") return "\\sqrt[3]{" + a + "}";
      if (f.n === "abs") return "\\left|" + a + "\\right|";
      if (f.n === "exp") return "e^{" + a + "}";
      if (f.n === "conj") return "\\overline{" + a + "}";
      if (f.n === "floor") return "\\lfloor " + a + "\\rfloor ";
      const name = f.n === "log" ? "\\log" + (f.base ? "_{" + tex(f.base) + "}" : "") : FNTEX[f.n] || "\\" + f.n;
      return name + pw + "\\left(" + a + "\\right)";
    };
    switch (n.t) {
      case "num": return n.s;
      case "var": {
        if (n.n === "pi") return "\\pi ";
        if (n.n === "inf") return "\\infty ";
        const [b, s] = n.n.split("_");
        const h = b.length > 1 ? "\\" + b + " " : b;
        return s ? h + "_{" + s + "}" : h;
      }
      case "neg": return isZero(n.a) ? "0" : n.a.t === "neg" ? tex(n.a.a) : "-" + wrap(n.a, 3);
      case "add": case "sub": {
        let r = n.r, sub = n.t === "sub";
        if (leadNeg(r)) { r = stripNeg(r); sub = !sub; }
        if (isZero(r)) return tex(n.l);
        if (isZero(n.l)) return sub ? "-" + wrap(r, 3) : tex(r);
        return tex(n.l) + (sub ? " - " : " + ") + wrap(r, sub ? 2 : 1);
      }
      case "mul": {
        if (isNum(n.l, 1)) return tex(n.r);
        if (n.l.t === "neg" && isNum(n.l.a, 1)) return "-" + wrap(n.r, 3);
        if (isNum(n.r, 1)) return tex(n.l);
        const l = wrap(n.l, n.l.t === "neg" ? 2 : 3);
        const r = leadNeg(n.r) ? "\\left(" + tex(n.r) + "\\right)" : wrap(n.r, 3);
        const dot = /^[\d.]/.test(r) || (/^\\frac/.test(r) && /\d$/.test(l));
        return l + (dot ? " \\cdot " : n.r.t === "fn" || n.l.t === "fn" ? "\\, " : " ") + r;
      }
      case "div":
        if (isNum(n.r, 1)) return tex(n.l);
        return leadNeg(n.l) ? "-\\frac{" + tex(stripNeg(n.l)) + "}{" + tex(n.r) + "}" : "\\frac{" + tex(n.l) + "}{" + tex(n.r) + "}";
      case "pow":
        if (isNum(n.r, 1)) return tex(n.l);
        if (n.l.t === "fn" && !["abs", "sqrt", "exp", "cbrt", "conj", "floor"].includes(n.l.n) && n.r.t === "num") return fnTex(n.l, "^{" + tex(n.r) + "}");
        return (PREC[n.l.t] < 6 && !(n.l.t === "fn" && n.l.n === "abs") ? "\\left(" + tex(n.l) + "\\right)" : tex(n.l)) + "^{" + tex(n.r) + "}";
      case "fact": return wrap(n.a, 6) + "!";
      case "binom": return "\\binom{" + tex(n.a) + "}{" + tex(n.b) + "}";
      case "fn": return fnTex(n, "");
    }
    return "";
  };

  /* ---------- comparison ---------- */
  const fin = (z) => Number.isFinite(z[0]) && Number.isFinite(z[1]);
  const near = (a, b, tol) => {
    if (!fin(a) || !fin(b)) return Math.abs(a[0]) === Infinity && a[0] === b[0];
    const d = C.abs(C.sub(a, b));
    return tol !== undefined ? d <= tol + 1e-12 : d <= 1e-8 * Math.max(1e-3, C.abs(a), C.abs(b));
  };
  const POS = [0.371, 0.834, 1.293, 1.718, 2.437, 3.119];
  const NEG = [-0.417, -0.893, -1.377, -1.921, -2.611, -3.203];
  function samples(names, dom) {
    const envs = [], list = [...names];
    if (dom === "unit") return POS.map((_, k) => Object.fromEntries(list.map((n, j) => [n, 0.11 + 0.131 * ((k * 2 + j * 3) % 6)])));
    (dom === "pos" ? [POS] : [POS, NEG]).forEach((L, li) => L.forEach((_, k) => envs.push(Object.assign(Object.fromEntries(list.map((n, j) => [n, (li && j % 2 ? POS : L)[(k + j * 2) % 6] + j * 0.0137])), { __g: li }))));
    return envs;
  }
  function sameExpr(u, ref, q, opt) {
    const names = new Set([...vars(ref), ...vars(u)]);
    for (const v of vars(u)) if (!vars(ref).has(v)) return false;
    if (!names.size && !q.plusC) return near(MQ.evalAst(u, {}, opt), MQ.evalAst(ref, {}, opt), q.tol);
    let used = 0;
    const base = {};
    for (const env of samples(names, q.dom)) {
      const b = MQ.evalAst(ref, env, opt);
      if (!fin(b)) continue;
      const a = MQ.evalAst(u, env, opt);
      if (q.plusC) {
        if (Math.abs(b[1]) > 1e-9) continue;
        if (!fin(a)) return false;
        const d = C.sub(a, b), g = env.__g || 0;
        if (!(g in base)) base[g] = d;
        else if (C.abs(C.sub(d, base[g])) > 1e-7 * Math.max(1, C.abs(a), C.abs(b))) return false;
      } else if (!near(a, b, q.tol)) return false;
      used++;
    }
    return used >= 3;
  }
  MQ.same = (a, b, q = {}) => sameExpr(MQ.parse(String(a)), MQ.parse(String(b)), q, q);

  const plainNumber = (n) => (n.t === "neg" ? plainNumber(n.a) : n.t === "num" || (n.t === "div" && (n.l.t === "num" || (n.l.t === "neg" && n.l.a.t === "num")) && n.r.t === "num"));
  const reduced = (n) => {
    if (n.t === "neg") return reduced(n.a);
    if (n.t !== "div") return true;
    const a = n.l.t === "neg" ? n.l.a.v : n.l.v;
    return Number.isInteger(a) && Number.isInteger(n.r.v) && n.r.v > 1 && MQ.f.gcd(a, n.r.v) === 1;
  };
  const hasAdd = (n) => n.t === "add" || n.t === "sub" || (n.t === "neg" && hasAdd(n.a));
  const expandable = (n) => (n.t === "mul" && vars(n).size > 0 && (hasAdd(n.l) || hasAdd(n.r))) || (n.t === "pow" && hasAdd(n.l) && vars(n.l).size > 0 && n.r.t === "num") || kids(n).some(expandable);
  function factors(n) {
    if (n.t === "neg") return factors(n.a);
    if (n.t === "mul") return factors(n.l) + factors(n.r);
    if (n.t === "div") return factors(n.l);
    if (!vars(n).size) return 0;
    if (n.t === "pow" && n.r.t === "num") return n.r.v * factors(n.l);
    return 1;
  }
  const lead = (n) => (n.t === "neg" ? lead(n.a) : n.t === "mul" ? lead(n.l) * lead(n.r) : n.t === "num" ? n.v : 1);
  const nestedPow = (n) => (n.t === "pow" && n.l.t === "pow") || kids(n).some(nestedPow);
  const DNE = /^(dne|does not exist|undefined)$/i;

  /* Returns {ok, nudge?}: a nudge means "right value, wrong form" or "can't read that": no attempt is used. */
  function checkOne(input, refStr, q, opt) {
    let u;
    const raw = String(input).trim().replace(/^[a-z](\([a-z]\))?\s*=\s*/i, "").replace(/%$/, "").replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
    if (!raw) return { ok: false, nudge: "Type an answer first." };
    if (DNE.test(raw) || DNE.test(String(refStr))) return { ok: DNE.test(raw) && DNE.test(String(refStr)) };
    const bare = q.plusC ? raw.replace(/\+\s*[cC]\s*$/, "") : raw;
    try { u = MQ.parse(bare); } catch (e) { return { ok: false, nudge: e.message + ". Check how it's typed." }; }
    const ref = MQ.parse(String(refStr));
    if (!vars(ref).size && !vars(u).size && !q.plusC) {
      const a = MQ.evalAst(u, {}, opt), b = MQ.evalAst(ref, {}, opt);
      if (!near(a, b, q.tol)) {
        const m = /^-?\d*\.(\d+)$/.exec(bare);
        if (m && m[1].length >= 2 && Math.abs(b[1]) < 1e-12 && Math.abs(a[0] - b[0]) <= 0.5000001 * 10 ** -m[1].length && Math.abs(a[0] - b[0]) <= 0.005 * Math.abs(b[0])) {
          return q.exact ? { ok: false, nudge: "Close in decimals. This one wants an exact value." } : { ok: true };
        }
        return { ok: false };
      }
      if (q.form === "any" || q.tol !== undefined) return { ok: true };
      if (plainNumber(ref)) {
        if (!plainNumber(u)) return { ok: false, nudge: "Right value. Now write it as a single number or fraction." };
        if (!reduced(u)) return { ok: false, nudge: "Right value. Now reduce the fraction." };
      } else {
        const rf = fns(ref);
        for (const g of fns(u)) if (!rf.has(g) && !["sqrt", "cbrt", "exp", "abs"].includes(g) && !(g === "ln" && rf.has("log")) && !(g === "log" && rf.has("ln"))) return { ok: false, nudge: "Right value. Now evaluate the " + g + "." };
      }
      return { ok: true };
    }
    if (!sameExpr(u, ref, q, opt)) return { ok: false };
    if (q.form === "expanded" && expandable(u)) return { ok: false, nudge: "Equivalent. Now expand it fully." };
    if (q.form === "factored" && (factors(u) < factors(ref) || (lead(ref) !== 1 && Math.abs(lead(u)) !== Math.abs(lead(ref))))) return { ok: false, nudge: "Equivalent. Now factor it completely." };
    if (q.form === "simple" && (size(u) > size(ref) * 1.35 + 2 || (nestedPow(u) && !nestedPow(ref)))) return { ok: false, nudge: "Equivalent. Now simplify it." };
    return { ok: true };
  }

  /* ---------- intervals: "x < 3", "-1 < x <= 4", "x<1 or x>3", "(-inf,3) U [5,inf)" ---------- */
  function parseIv(str) {
    const s = normalize(str).trim();
    if (/^(all reals?|all real numbers|r|ℝ)$/i.test(s)) return [[-Infinity, false, Infinity, false]];
    if (/^(none|empty|no solutions?|∅)$/i.test(s)) return [];
    const parts = s.split(/\bor\b|∪|\bu\b/i).map((x) => x.trim()).filter(Boolean);
    const isVar = (t) => /^[a-z]$/i.test(t);
    const help = "Use a form like x < 3 or (-inf, 3)";
    const out = [];
    for (const p of parts) {
      const m = /^([([])(.+),(.+)([)\]])$/.exec(p);
      if (m) { out.push([MQ.val(m[2]), m[1] === "[", MQ.val(m[3]), m[4] === "]"]); continue; }
      let lo = -Infinity, lc = false, hi = Infinity, hc = false;
      const cut = (op, v, varLeft) => {
        const less = op[0] === "<" ? varLeft : !varLeft, eq = op.length > 1;
        if (less) { if (v < hi) { hi = v; hc = eq; } } else if (v > lo) { lo = v; lc = eq; }
      };
      for (const c of p.split(/\band\b/i)) {
        const b = c.split(/(<=|>=|<|>)/).map((x) => x.trim());
        if (b.length === 3 && isVar(b[0]) !== isVar(b[2])) cut(b[1], MQ.val(isVar(b[0]) ? b[2] : b[0]), isVar(b[0]));
        else if (b.length === 5 && isVar(b[2])) { cut(b[1], MQ.val(b[0]), false); cut(b[3], MQ.val(b[4]), true); }
        else throw new Error(help);
      }
      out.push([lo, lc, hi, hc]);
    }
    if (!out.length || out.some((v) => Number.isNaN(v[0]) || Number.isNaN(v[2]))) throw new Error(help);
    out.sort((a, b) => a[0] - b[0]);
    return out.reduce((acc, v) => {
      const l = acc[acc.length - 1];
      if (l && (l[2] > v[0] || (l[2] === v[0] && (l[3] || v[1])))) {
        if (v[2] > l[2]) { l[2] = v[2]; l[3] = v[3]; } else if (v[2] === l[2]) l[3] = l[3] || v[3];
      } else acc.push(v.slice());
      return acc;
    }, []);
  }
  MQ.parseIv = parseIv;
  MQ.ivTex = function (s) {
    if (/^all/i.test(s)) return "(-\\infty, \\infty)";
    if (/^(none|empty)$/i.test(s)) return "\\varnothing";
    return s.split(/U|∪/).map((p) => {
      const m = /^\s*([([])(.+),(.+)([)\]])\s*$/.exec(p);
      return m ? "\\left" + m[1] + MQ.tex(m[2]) + ", " + MQ.tex(m[3]) + "\\right" + m[4] : p;
    }).join(" \\cup ");
  };

  /* split on commas outside brackets */
  MQ.splitTop = function (s) {
    const out = [];
    let d = 0, cur = "";
    for (const c of String(s)) {
      if ("([{".includes(c)) d++;
      if (")]}".includes(c)) d--;
      if (c === "," && d === 0) { out.push(cur); cur = ""; } else cur += c;
    }
    out.push(cur);
    return out.map((x) => x.trim()).filter(Boolean);
  };

  MQ.kind = (q) => (q.mc ? "mc" : q.multi ? "multi" : q.order ? "order" : q.proof ? "proof" : q.mat ? "mat" : q.set ? "set" : q.iv !== undefined ? "iv" : Array.isArray(q.a) ? "fields" : "expr");

  /* resp: string | string[] | string[][] | index | index[] depending on the kind */
  MQ.check = function (q, resp, opt = {}) {
    const many = (pairs) => {
      const rs = pairs.map(([u, a]) => checkOne(u, a, q, opt));
      const blank = rs.find((r) => /^Type/.test(r.nudge || ""));
      if (blank) return { ok: false, nudge: "Fill in every box first." };
      if (rs.some((r) => !r.ok && !r.nudge)) return { ok: false };
      return rs.find((r) => r.nudge) || { ok: true };
    };
    switch (MQ.kind(q)) {
      case "expr": return checkOne(resp, q.a, q, opt);
      case "fields": return many(q.a.map((a, i) => [resp[i] || "", a]));
      case "mat": return many(q.mat.flatMap((row, i) => row.map((a, j) => [(resp[i] || [])[j] || "", a])));
      case "set": {
        const raw = normalize(String(resp).replace(/^\s*\{(.*)\}\s*$/, "$1")).trim();
        if (!raw) return { ok: false, nudge: "Type an answer first." };
        if (/^(none|empty|no solutions?)$/i.test(raw)) return { ok: q.set.length === 0 };
        const parts = [];
        MQ.splitTop(raw.replace(/\b(and|or)\b/gi, ",")).forEach((p) => (/±|\+\/?-/.test(p) ? ["+", "-"].forEach((s) => parts.push(p.replace(/±|\+\/?-/, s))) : parts.push(p)));
        const left = q.set.map(String);
        for (const p of parts) {
          let hit = -1, nudge = null;
          for (let i = 0; i < left.length; i++) { const r = checkOne(p, left[i], q, opt); if (r.ok) { hit = i; break; } if (r.nudge) nudge = r; }
          if (hit < 0) return nudge || { ok: false };
          left.splice(hit, 1);
        }
        return { ok: left.length === 0 };
      }
      case "iv": {
        if (!String(resp).trim()) return { ok: false, nudge: "Type an answer first." };
        let u;
        try { u = parseIv(resp); } catch (e) { return { ok: false, nudge: e.message + "." }; }
        const r = parseIv(q.iv);
        const end = (x, xc, y, yc) => (Math.abs(y) === Infinity ? x === y : near([x, 0], [y, 0]) && xc === yc);
        return { ok: u.length === r.length && u.every((v, i) => end(v[0], v[1], r[i][0], r[i][1]) && end(v[2], v[3], r[i][2], r[i][3])) };
      }
      case "mc": return resp === null || resp === undefined ? { ok: false, nudge: "Pick an option first." } : { ok: resp === q.ans };
      case "multi": return { ok: q.multi.every((m, i) => !!m[1] === resp.includes(i)) };
      case "order": return { ok: resp.every((v, i) => v === i || q.order[v] === q.order[i]) };
      case "proof": return { ok: !!resp };
    }
    return { ok: false };
  };

  /* text (with $math$) of the correct answer */
  MQ.answerText = function (q) {
    if (q.show) return q.show;
    switch (MQ.kind(q)) {
      case "expr": return DNE.test(String(q.a)) ? "Does not exist" : "$" + MQ.tex(q.a) + (q.plusC ? " + C" : "") + "$";
      case "fields": return q.a.map((a, i) => "$" + (q.labels && q.labels[i] ? q.labels[i] + " = " : "") + (DNE.test(String(a)) ? "\\text{does not exist}" : MQ.tex(a)) + "$").join(", ");
      case "mat": return "$" + MQ.f.mat(q.mat.map((r) => r.map((x) => MQ.tex(x)))) + "$";
      case "set": return q.set.length ? q.set.map((a) => "$" + MQ.tex(a) + "$").join(", ") : "No solutions";
      case "iv": return "$" + MQ.ivTex(q.iv) + "$";
      case "mc": return q.mc[q.ans];
      case "multi": return q.multi.filter((m) => m[1]).map((m) => m[0]).join("; ") || "None of them";
      default: return "";
    }
  };

  /* Turn a question definition (object or r => object) into a ready-to-show question */
  MQ.make = function (def, seed) {
    const r = MQ.rng(seed);
    for (let i = 0; i < 5; i++) r.next();
    const q = Object.assign({}, typeof def === "function" ? def(r) : def);
    if (q.mc) {
      if (q.keep) q.ans = q.ans || 0;
      else {
        const right = String(q.mc[0]);
        q.mc = r.shuffle([...new Set(q.mc.map(String))]);
        q.ans = q.mc.indexOf(right);
      }
    }
    /* keep the written order when an explanation points at options by position ("the second one") */
    const byPlace = /\bthe (first|second|third|fourth|fifth|sixth|last|previous|other) /i;
    if (q.multi && ![q.hint || "", ...(q.why || []), ...q.multi.map((m) => m[0])].some((t) => byPlace.test(t.replace(/[,:;.]/g, " ")))) q.multi = r.shuffle(q.multi);
    if (q.order) { do { q.start = r.shuffle(q.order.map((_, i) => i)); } while (q.order.length > 1 && q.start.every((v, i) => v === i)); }
    q.seed = seed;
    q.lv = q.lv || 1;
    return q;
  };

  /* ---------- helpers for question files ---------- */
  const f = (MQ.f = {
    gcd: (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; },
    lcm: (a, b) => Math.abs(a * b) / f.gcd(a, b),
    fact: (n) => { let o = 1; for (let i = 2; i <= n; i++) o *= i; return o; },
    binom: (n, k) => { if (k < 0 || k > n) return 0; let o = 1; for (let i = 1; i <= k; i++) o = (o * (n - k + i)) / i; return Math.round(o); },
    mod: (a, n) => ((a % n) + n) % n,
    isPrime: (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; },
    factor: (n) => { const o = []; for (let p = 2; p * p <= n; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) o.push([p, e]); } if (n > 1) o.push([n, 1]); return o; },
    /* reduced fraction: fr = typed answer "n/d", frac = LaTeX */
    fr: (n, d = 1) => { const g = f.gcd(n, d), s = d < 0 ? -1 : 1; n = (s * n) / g; d = (s * d) / g; return d === 1 ? String(n + 0) : n + "/" + d; },
    frac: (n, d = 1) => { const [a, b] = f.fr(n, d).split("/"); return b ? (a[0] === "-" ? "-" : "") + "\\frac{" + a.replace("-", "") + "}{" + b + "}" : a; },
    sg: (n) => (n < 0 ? " - " + -n : " + " + n),
    par: (n) => (n < 0 ? "(" + n + ")" : String(n)),
    co: (n) => (n === 1 ? "" : n === -1 ? "-" : String(n)),
    /* linear combination: lc([2,-1],['x','y']) = 2x - y */
    lc: (cs, names) => {
      let o = "";
      cs.forEach((c, i) => {
        if (c === 0) return;
        const nm = names[i] || "", a = Math.abs(c), b = nm ? (a === 1 ? "" : a) + nm : String(a);
        o += o ? (c < 0 ? " - " : " + ") + b : (c < 0 ? "-" : "") + b;
      });
      return o || "0";
    },
    /* polynomial from descending coefficients: poly = LaTeX, polyA = typed answer, polyV = value */
    poly: (cs, v = "x") => f.lc(cs, cs.map((_, i) => { const p = cs.length - 1 - i; return p === 0 ? "" : p === 1 ? v : v + "^{" + p + "}"; })),
    polyA: (cs, v = "x") => f.poly(cs, v).replace(/\{/g, "(").replace(/\}/g, ")"),
    polyV: (cs, x) => cs.reduce((s, c) => s * x + c, 0),
    polyMul: (a, b) => { const o = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return o; },
    mat: (m) => "\\begin{pmatrix}" + m.map((r) => r.join(" & ")).join(" \\\\ ") + "\\end{pmatrix}",
    vec: (v) => "\\begin{pmatrix}" + v.join(" \\\\ ") + "\\end{pmatrix}",
    /* simplified sqrt(n): root = LaTeX, rootA = typed answer, sq = [outside, inside] */
    sq: (n) => { let a = 1; for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; a *= i; } return [a, n]; },
    root: (n) => { const [a, b] = f.sq(n); return b === 1 ? String(a) : f.co(a) + "\\sqrt{" + b + "}"; },
    rootA: (n) => { const [a, b] = f.sq(n); return b === 1 ? String(a) : (a === 1 ? "" : a + "*") + "sqrt(" + b + ")"; },
    num: (x, d = 4) => String(Number(x.toFixed(d))),
    det: (m) => (m.length === 1 ? m[0][0] : m[0].reduce((s, x, j) => s + (j % 2 ? -1 : 1) * x * f.det(m.slice(1).map((r) => r.filter((_, k) => k !== j))), 0)),
    mmul: (a, b) => a.map((r) => b[0].map((_, j) => r.reduce((s, x, k) => s + x * b[k][j], 0))),
    /* display table, cells are LaTeX */
    table: (head, rows) => "$$\\begin{array}{" + "c".repeat(head.length) + "}" + head.join(" & ") + " \\\\ \\hline " + rows.map((r) => r.join(" & ")).join(" \\\\ ") + "\\end{array}$$",
  });

  /* independent numeric checks, used in v: fields by the test page */
  MQ.num = {
    d: (g, x, h = 1e-3) => (-g(x + 2 * h) + 8 * g(x + h) - 8 * g(x - h) + g(x - 2 * h)) / (12 * h),
    int: (g, a, b, n = 2000) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * h, k = (h / 2) * Math.sqrt(0.6); s += ((5 * g(c - k) + 8 * g(c) + 5 * g(c + k)) / 18) * h; } return s; },
    sum: (g, a, b) => { let s = 0; for (let i = a; i <= b; i++) s += g(i); return s; },
  };
})();
