/* Math Quiz diagrams. Every MQ.fig function returns an SVG string, themed by the k1-k4 classes in styles.css. */
(function () {
  const MQ = window.MQ;
  const n2 = (x) => (Number.isFinite(x) ? Math.round(x * 100) / 100 : 0);
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  /* labels: x_1, x_{ab}, S^1, S^{n-1} become sub/superscripts */
  function rich(s) {
    let out = "", i = 0;
    s = String(s);
    while (i < s.length) {
      const m = /^([_^])(\{([^}]*)\}|(.))/.exec(s.slice(i));
      if (m) {
        const up = m[1] === "^", t = m[3] !== undefined ? m[3] : m[4];
        out += `<tspan dy="${up ? -5 : 4}" font-size="75%">${esc(t)}</tspan><tspan dy="${up ? 5 : -4}">&#8203;</tspan>`;
        i += m[0].length;
      } else { out += esc(s[i]); i++; }
    }
    return out;
  }
  const cls = (o, d) => "k" + ((o && o.c) !== undefined ? o.c : d);
  const dash = (o) => (o && o.dash ? ' stroke-dasharray="5 4"' : "");
  const wid = (o, d = 2) => ` stroke-width="${(o && o.w) || d}"`;

  /* primitives in pixel coordinates (y points down) */
  const P = {
    text: (x, y, s, o = {}) => `<text x="${n2(x)}" y="${n2(y)}" class="t ${o.c !== undefined ? "f" + o.c : ""}" text-anchor="${o.anchor || "middle"}" dominant-baseline="middle" font-size="${o.size || 14}">${rich(s)}</text>`,
    line: (x1, y1, x2, y2, o = {}) => {
      let s = `<line x1="${n2(x1)}" y1="${n2(y1)}" x2="${n2(x2)}" y2="${n2(y2)}" class="s ${cls(o, 0)}"${wid(o)}${dash(o)}/>`;
      if (o.arrow) s += P.head(x1, y1, x2, y2, o);
      if (o.label) { const L = Math.hypot(x2 - x1, y2 - y1) || 1, k = o.off || 12; s += P.text((x1 + x2) / 2 + ((y2 - y1) / L) * k, (y1 + y2) / 2 - ((x2 - x1) / L) * k, o.label, { c: o.c, size: o.size }); }
      return s;
    },
    arrow: (x1, y1, x2, y2, o = {}) => P.line(x1, y1, x2, y2, { ...o, arrow: true }),
    head: (x1, y1, x2, y2, o) => {
      const a = Math.atan2(y2 - y1, x2 - x1), h = 8;
      return `<path d="M${n2(x2)} ${n2(y2)}L${n2(x2 - h * Math.cos(a - 0.42))} ${n2(y2 - h * Math.sin(a - 0.42))}L${n2(x2 - h * Math.cos(a + 0.42))} ${n2(y2 - h * Math.sin(a + 0.42))}Z" class="f${o.c !== undefined ? o.c : 0}"/>`;
    },
    circle: (x, y, r, o = {}) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" class="s ${cls(o, 0)}${o.fill ? " a" + (o.c || 1) : ""}"${wid(o)}${dash(o)}/>`,
    ellipse: (x, y, rx, ry, o = {}) => `<ellipse cx="${n2(x)}" cy="${n2(y)}" rx="${n2(rx)}" ry="${n2(ry)}" class="s ${cls(o, 0)}${o.fill ? " a" + (o.c || 1) : ""}"${wid(o)}${dash(o)}/>`,
    rect: (x, y, w, h, o = {}) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" class="s ${cls(o, 0)}${o.fill ? " a" + (o.c || 1) : ""}"${wid(o)}${dash(o)}/>`,
    poly: (pts, o = {}) => `<${o.open ? "polyline" : "polygon"} points="${pts.map((p) => n2(p[0]) + "," + n2(p[1])).join(" ")}" class="s ${cls(o, 0)}${o.fill ? " a" + (o.c || 1) : ""}"${wid(o)}${dash(o)}/>`,
    path: (d, o = {}) => `<path d="${d}" class="s ${cls(o, 0)}${o.fill ? " a" + (o.c || 1) : ""}"${wid(o)}${dash(o)}/>`,
    dot: (x, y, label, o = {}) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${o.r || 4}" class="${o.open ? "s hole k" : "f"}${o.c !== undefined ? o.c : 0}"/>` + (label ? P.text(x + (o.dx !== undefined ? o.dx : 10), y + (o.dy !== undefined ? o.dy : -11), label, { c: o.tc, anchor: o.anchor }) : ""),
    /* angles in degrees, counter-clockwise from the positive x-axis */
    arc: (x, y, r, a0, a1, o = {}) => {
      const q = (a) => [x + r * Math.cos((a * Math.PI) / 180), y - r * Math.sin((a * Math.PI) / 180)];
      const A = q(a0), B = q(a1), m = q((a0 + a1) / 2);
      let s = `<path d="M${n2(A[0])} ${n2(A[1])}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${n2(B[0])} ${n2(B[1])}" class="s ${cls(o, 0)}"${wid(o, 1.6)}${dash(o)}/>`;
      if (o.label) s += P.text(x + (m[0] - x) * (1 + 14 / r), y + (m[1] - y) * (1 + 14 / r), o.label, { c: o.c });
      return s;
    },
  };
  const svg = (w, h, body, alt) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt || "Diagram").replace(/"/g, "&quot;")}">${body}</svg>`;

  const F = (MQ.fig = {
    P,
    /* free drawing: draw(w, h, [P.line(...), ...], alt) */
    draw: (w, h, items, alt) => svg(w, h, items.join(""), alt),

    /* plot({x:[-3,3], y:[-2,5], fns:[{f, c, dash, label, at}], area:[{f,g,a,b,c}], pts:[[x,y,label,{c,open,dx,dy}]],
       segs:[[x1,y1,x2,y2,{c,dash,arrow,label}]], par:[{x:t=>,y:t=>,t:[a,b],c}], step:[sx,sy], noaxes, nonum, equal, w, h, alt}) */
    plot(o) {
      const W = o.w || 340, pad = 14, [x0, x1] = o.x, [y0, y1] = o.y;
      const H = o.h || (o.equal ? Math.round(((W - 2 * pad) * (y1 - y0)) / (x1 - x0)) + 2 * pad : 240);
      const X = (x) => pad + ((x - x0) / (x1 - x0)) * (W - 2 * pad), Y = (y) => H - pad - ((y - y0) / (y1 - y0)) * (H - 2 * pad);
      const nice = (r) => { const t = r / 6, p = 10 ** Math.floor(Math.log10(t)); return [1, 2, 5, 10].map((k) => k * p).find((k) => k >= t); };
      const sx = (o.step && o.step[0]) || nice(x1 - x0), sy = (o.step && o.step[1]) || nice(y1 - y0);
      const id = "c" + Math.random().toString(36).slice(2, 8);
      let s = `<defs><clipPath id="${id}"><rect x="${pad}" y="${pad}" width="${W - 2 * pad}" height="${H - 2 * pad}"/></clipPath></defs>`, top = "";
      const ax = Math.min(Math.max(0, x0), x1), ay = Math.min(Math.max(0, y0), y1);
      for (let g = Math.ceil(x0 / sx - 1e-9); g * sx <= x1 + 1e-9; g++) {
        const v = g * sx;
        s += `<line x1="${n2(X(v))}" y1="${pad}" x2="${n2(X(v))}" y2="${H - pad}" class="grid"/>`;
        if (!o.nonum && !o.noaxes && Math.abs(v) > 1e-9 && X(v) < W - pad - 4) top += `<text x="${n2(X(v))}" y="${n2(Math.min(Y(ay) + 11, H - 5))}" class="tick" text-anchor="middle">${+v.toFixed(4)}</text>`;
      }
      for (let g = Math.ceil(y0 / sy - 1e-9); g * sy <= y1 + 1e-9; g++) {
        const v = g * sy;
        s += `<line x1="${pad}" y1="${n2(Y(v))}" x2="${W - pad}" y2="${n2(Y(v))}" class="grid"/>`;
        if (!o.nonum && !o.noaxes && Math.abs(v) > 1e-9 && Y(v) > pad + 4) top += `<text x="${n2(X(ax) < 34 ? X(ax) + 4 : X(ax) - 5)}" y="${n2(Y(v) + (X(ax) < 34 ? -4 : 3))}" class="tick" text-anchor="${X(ax) < 34 ? "start" : "end"}">${+v.toFixed(4)}</text>`;
      }
      if (!o.noaxes) {
        s += `<line x1="${pad}" y1="${n2(Y(ay))}" x2="${W - pad + 4}" y2="${n2(Y(ay))}" class="axis"/><line x1="${n2(X(ax))}" y1="${H - pad}" x2="${n2(X(ax))}" y2="${pad - 4}" class="axis"/>`;
      }
      let b = "";
      (o.area || []).forEach((a) => {
        const g = a.g || (() => 0), N = 80, up = [], dn = [];
        for (let i = 0; i <= N; i++) { const x = a.a + ((a.b - a.a) * i) / N; up.push([X(x), Y(a.f(x))]); dn.unshift([X(x), Y(g(x))]); }
        b += `<polygon points="${up.concat(dn).map((p) => n2(p[0]) + "," + n2(p[1])).join(" ")}" class="a${a.c || 1}"/>`;
      });
      (o.fns || []).forEach((fn, k) => {
        const c = fn.c !== undefined ? fn.c : k + 1, N = 320, lo = fn.from !== undefined ? fn.from : x0, hi = fn.to !== undefined ? fn.to : x1;
        let d = "", prev = null;
        const span = y1 - y0;
        for (let i = 0; i <= N; i++) {
          const x = lo + ((hi - lo) * i) / N, y = fn.f(x);
          if (!Number.isFinite(y) || Math.abs(y) > Math.max(Math.abs(y0), Math.abs(y1)) + span * 20) { prev = null; continue; }
          const jump = prev !== null && Math.abs(y - prev) > span * 1.5 && Math.sign(y) !== Math.sign(prev);
          d += (prev === null || jump || (fn.jump && Math.abs(y - prev) > fn.jump) ? "M" : "L") + n2(X(x)) + " " + n2(Y(y));
          prev = y;
        }
        b += P.path(d, { c, dash: fn.dash, w: fn.w || 2.4 });
        if (fn.label) {
          const at = fn.at !== undefined ? fn.at : x0 + (x1 - x0) * 0.82;
          top += P.text(X(at), Math.min(Math.max(Y(fn.f(at)) - 13, 10), H - 10), fn.label, { c });
        }
      });
      (o.par || []).forEach((p, k) => {
        let d = "";
        for (let i = 0; i <= 240; i++) { const t = p.t[0] + ((p.t[1] - p.t[0]) * i) / 240; d += (i ? "L" : "M") + n2(X(p.x(t))) + " " + n2(Y(p.y(t))); }
        b += P.path(d + (p.close ? "Z" : ""), { c: p.c !== undefined ? p.c : k + 1, dash: p.dash, fill: p.fill, w: 2.4 });
      });
      (o.polys || []).forEach((p) => { b += P.poly(p.pts.map((q) => [X(q[0]), Y(q[1])]), { c: p.c || 1, fill: p.fill !== false, w: p.w }); });
      (o.segs || []).forEach((g) => { b += P.line(X(g[0]), Y(g[1]), X(g[2]), Y(g[3]), { c: 2, ...(g[4] || {}) }); });
      (o.pts || []).forEach((p) => { top += P.dot(X(p[0]), Y(p[1]), p[2], { c: 2, ...(p[3] || {}) }); });
      (o.labels || []).forEach((l) => { top += P.text(X(l[0]), Y(l[1]), l[2], l[3]); });
      return svg(W, H, s + `<g clip-path="url(#${id})">${b}</g>` + top, o.alt || "Graph");
    },

    /* slope or vector field: field({x,y, f:(x,y)=>slope} or {v:(x,y)=>[u,w]}, curves: plot-style fns, par) */
    field(o) {
      const N = o.n || 11, segs = [];
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x = o.x[0] + ((i + 0.5) * (o.x[1] - o.x[0])) / N, y = o.y[0] + ((j + 0.5) * (o.y[1] - o.y[0])) / N;
        const [u, w] = o.v ? o.v(x, y) : [1, o.f(x, y)];
        const hx = (o.x[1] - o.x[0]) / N, hy = (o.y[1] - o.y[0]) / N, L = Math.hypot(u / hx, w / hy);
        if (!Number.isFinite(L) || L < 1e-9) continue;
        const a = (0.36 * u) / L, b = (0.36 * w) / L;
        segs.push([x - a, y - b, x + a, y + b, { c: 0, w: 1.2, arrow: false }]);
        if (o.v) segs.push([x + a * 0.2, y + b * 0.2, x + a, y + b, { c: 0, w: 2.8 }]);
      }
      return F.plot({ ...o, fns: o.curves || [], segs: segs.concat(o.segs || []), alt: o.alt || (o.v ? "Vector field" : "Slope field") });
    },

    /* contour({x,y,f,levels:[...]}) level curves of f(x,y) */
    contour(o) {
      const N = 60, segs = [];
      const gx = (i) => o.x[0] + (i * (o.x[1] - o.x[0])) / N, gy = (j) => o.y[0] + (j * (o.y[1] - o.y[0])) / N;
      o.levels.forEach((L, k) => {
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const c = [[gx(i), gy(j)], [gx(i + 1), gy(j)], [gx(i + 1), gy(j + 1)], [gx(i), gy(j + 1)]], v = c.map((p) => o.f(p[0], p[1]) - L), hit = [];
          for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if (a < 0 !== b < 0) { const t = a / (a - b), A = c[e], B = c[(e + 1) % 4]; hit.push([A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]); } }
          for (let h = 0; h + 1 < hit.length; h += 2) segs.push([...hit[h], ...hit[h + 1], { c: o.hi === k ? 2 : 1, w: 1.6 }]);
        }
      });
      return F.plot({ ...o, segs: segs.concat(o.segs || []), alt: o.alt || "Level curves" });
    },

    /* geometry in maths coordinates (y up), auto-scaled:
       shape({pts:{A:[0,0],B:[4,0],C:[4,3]}, polys:['ABC'], segs:[['A','C',{dash,label}]], sides:{AB:'4',BC:'3'}, angles:{BAC:'θ'}, right:['ABC'], circles:[['A',2,{c}]], hide:['A']}) */
    shape(o) {
      const W = o.w || 300, H = o.h || 210, pad = 34, p = o.pts, ks = Object.keys(p);
      const xs = ks.map((k) => p[k][0]), ys = ks.map((k) => p[k][1]);
      (o.circles || []).forEach(([c, r]) => { xs.push(p[c][0] - r, p[c][0] + r); ys.push(p[c][1] - r, p[c][1] + r); });
      const mx = Math.min(...xs), Mx = Math.max(...xs), my = Math.min(...ys), My = Math.max(...ys);
      const k = Math.min((W - 2 * pad) / (Mx - mx || 1), (H - 2 * pad) / (My - my || 1));
      const X = (q) => [W / 2 + (q[0] - (mx + Mx) / 2) * k, H / 2 - (q[1] - (my + My) / 2) * k];
      const cen = X([xs.reduce((a, b) => a + b, 0) / xs.length, ys.reduce((a, b) => a + b, 0) / ys.length]);
      const split = (s) => (Array.isArray(s) ? s : s.split(","[0]).length > 1 ? s.split(",") : s.split(""));
      const away = (x, y, dist) => { const L = Math.hypot(x - cen[0], y - cen[1]) || 1; return [x + ((x - cen[0]) / L) * dist, y + ((y - cen[1]) / L) * dist]; };
      let s = "";
      (o.circles || []).forEach(([c, r, q]) => { const z = X(p[c]); s += P.circle(z[0], z[1], r * k, { c: 1, ...(q || {}) }); });
      (o.polys || []).forEach((t) => { s += P.poly(split(t).map((v) => X(p[v])), { c: 1, fill: true }); });
      (o.segs || []).forEach((g) => { const a = X(p[g[0]]), b = X(p[g[1]]); s += P.line(a[0], a[1], b[0], b[1], { c: 2, ...(g[2] || {}) }); });
      (o.right || []).forEach((t) => {
        const [a, b, c] = split(t).map((v) => X(p[v])), u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], l = Math.hypot(...u), m = Math.hypot(...v), d = 11;
        s += P.poly([[b[0] + (u[0] / l) * d, b[1] + (u[1] / l) * d], [b[0] + (u[0] / l) * d + (v[0] / m) * d, b[1] + (u[1] / l) * d + (v[1] / m) * d], [b[0] + (v[0] / m) * d, b[1] + (v[1] / m) * d]], { open: true, c: 0, w: 1.4 });
      });
      Object.entries(o.angles || {}).forEach(([t, lab]) => {
        const [a, b, c] = split(t).map((v) => X(p[v]));
        let A = (Math.atan2(b[1] - a[1], a[0] - b[0]) * 180) / Math.PI, B = (Math.atan2(b[1] - c[1], c[0] - b[0]) * 180) / Math.PI;
        while (B - A > 180) B -= 360;
        while (A - B > 180) B += 360;
        s += P.arc(b[0], b[1], 22, A, B, { c: 2, label: lab });
      });
      Object.entries(o.sides || {}).forEach(([t, lab]) => { const [a, b] = split(t).map((v) => X(p[v])), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L; if (nx * (m[0] - cen[0]) + ny * (m[1] - cen[1]) < 0) { nx = -nx; ny = -ny; } s += P.text(m[0] + nx * 15, m[1] + ny * 13, lab, {}); });
      ks.forEach((v) => { if (o.hide === true || (o.hide || []).includes(v)) return; const z = X(p[v]), q = away(z[0], z[1], 13); s += P.dot(z[0], z[1], "", { r: 2.6 }) + P.text(q[0], q[1], v, { size: 13 }); });
      return svg(W, H, s, o.alt || "Geometric figure");
    },

    /* graph({A:[0,0],B:[1,0]}, [['A','B','3',{c}]], {directed, w, h}) coordinates are 0..1, y down */
    graph(nodes, edges, o = {}) {
      const W = o.w || 300, H = o.h || 200, R = 15, X = (v) => [26 + nodes[v][0] * (W - 52), 26 + nodes[v][1] * (H - 52)];
      let s = "";
      edges.forEach(([a, b, lab, q]) => {
        const A = X(a), B = X(b);
        if (a === b) { s += P.circle(A[0], A[1] - 20, 11, { c: 1, ...(q || {}) }) + (lab ? P.text(A[0] + 18, A[1] - 28, lab, {}) : ""); return; }
        const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, two = o.directed && edges.some((e) => e[0] === b && e[1] === a) ? 5 : 0;
        s += P.line(A[0] + ux * R - uy * two, A[1] + uy * R + ux * two, B[0] - ux * (R + 1) - uy * two, B[1] - uy * (R + 1) + ux * two, { c: 1, arrow: o.directed, label: lab, off: two ? -12 : 12, ...(q || {}) });
      });
      Object.keys(nodes).forEach((v) => { const z = X(v); s += `<circle cx="${n2(z[0])}" cy="${n2(z[1])}" r="${R}" class="node"/>` + P.text(z[0], z[1] + 1, v.replace(/\..*$/, ""), { size: 13 }); });
      return svg(W, H, s, o.alt || "Graph diagram");
    },

    /* commutative diagram: cd([['A','B'],['C','D']], [[0,0,0,1,'f'],[0,0,1,0,'g',{dash:true}]]) */
    cd(rows, arrows, o = {}) {
      const nc = Math.max(...rows.map((r) => r.length)), cw = o.cw || 92, ch = o.ch || 74, W = nc * cw, H = rows.length * ch - (rows.length > 1 ? 14 : 24);
      const at = (r, c) => [c * cw + cw / 2, r * ch + 24];
      const len = (t) => t.replace(/[_^{}]/g, "").length * 4.3 + 9;
      let s = "";
      rows.forEach((r, i) => r.forEach((t, j) => { if (t) s += P.text(...at(i, j), t, { size: 15 }); }));
      arrows.forEach(([r, c, r2, c2, lab, q]) => {
        const a = at(r, c), b = at(r2, c2), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        const gap = (t) => Math.min(Math.abs(ux) > 0.01 ? len(t) / Math.abs(ux) : 99, Math.abs(uy) > 0.01 ? 14 / Math.abs(uy) : 99);
        s += P.arrow(a[0] + ux * gap(rows[r][c]), a[1] + uy * gap(rows[r][c]), b[0] - ux * gap(rows[r2][c2]), b[1] - uy * gap(rows[r2][c2]), { c: 1, w: 1.6, label: lab, size: 12, ...(q || {}) });
      });
      return svg(W, H, s, o.alt || "Commutative diagram");
    },

    /* bars(['A','B'], [3,5], {c}) */
    bars(labels, vals, o = {}) {
      const W = o.w || 300, H = o.h || 190, b = H - 26, M = Math.max(...vals) || 1, w = (W - 30) / vals.length;
      let s = `<line x1="14" y1="${b}" x2="${W - 10}" y2="${b}" class="axis"/>`;
      vals.forEach((v, i) => { const h = (v / M) * (b - 24), x = 18 + i * w; s += `<rect x="${n2(x + (o.hist ? 0 : w * 0.14))}" y="${n2(b - h)}" width="${n2(w * (o.hist ? 1 : 0.72))}" height="${n2(h)}" class="s k1 a1" stroke-width="1.4"/>` + P.text(x + w / 2, b + 13, labels[i], { size: 12 }) + (o.noval ? "" : P.text(x + w / 2, b - h - 9, v, { size: 12 })); });
      return svg(W, H, s, o.alt || "Bar chart");
    },

    /* bell curve with shaded region in standard units: normal({shade:[-1,1], mu:100, sd:15}) */
    normal(o = {}) {
      const g = (x) => Math.exp((-x * x) / 2), W = 320, H = 170, X = (x) => W / 2 + x * 43, Y = (y) => 138 - y * 112;
      const pts = (a, b) => Array.from({ length: 61 }, (_, i) => { const x = a + ((b - a) * i) / 60; return [X(x), Y(g(x))]; });
      let s = `<line x1="8" y1="138" x2="${W - 8}" y2="138" class="axis"/>`;
      [].concat(o.shade ? (Array.isArray(o.shade[0]) ? o.shade : [o.shade]) : []).forEach(([a, b]) => { a = Math.max(a, -3.5); b = Math.min(b, 3.5); s += P.poly([[X(a), Y(0)], ...pts(a, b), [X(b), Y(0)]], { c: 2, fill: true, w: 1 }); });
      s += P.poly(pts(-3.5, 3.5), { open: true, c: 1, w: 2.4 });
      for (let z = -3; z <= 3; z++) s += P.text(X(z), 152, o.mu !== undefined ? +(o.mu + z * o.sd).toFixed(2) : z, { size: 11.5 });
      return svg(W, H, s, o.alt || "Normal curve");
    },

    /* numline(-5, 5, [[-inf, 2, false, true]], [[1,'a']]) : intervals [lo, hi, loClosed, hiClosed] */
    numline(a, b, ivs = [], marks = [], o = {}) {
      const W = 340, H = 62, X = (x) => 22 + ((Math.min(Math.max(x, a - 0.4), b + 0.4) - a) / (b - a)) * (W - 44), st = o.step || Math.max(1, Math.ceil((b - a) / 12));
      let s = `<line x1="4" y1="28" x2="${W - 4}" y2="28" class="axis"/>`;
      for (let v = a; v <= b + 1e-9; v += st) s += `<line x1="${n2(X(v))}" y1="23" x2="${n2(X(v))}" y2="33" class="axis"/>` + P.text(X(v), 46, +v.toFixed(3), { size: 11.5 });
      ivs.forEach(([lo, hi, lc, hc]) => {
        s += P.line(X(lo), 28, X(hi), 28, { c: 1, w: 5 });
        if (Number.isFinite(lo)) s += P.dot(X(lo), 28, "", { c: 1, open: !lc, r: 5 }); else s += P.head(60, 28, 2, 28, { c: 1 });
        if (Number.isFinite(hi)) s += P.dot(X(hi), 28, "", { c: 1, open: !hc, r: 5 }); else s += P.head(200, 28, W - 2, 28, { c: 1 });
      });
      marks.forEach(([x, l, q]) => { s += P.dot(X(x), 28, l, { c: 2, dx: 0, dy: -15, ...(q || {}) }); });
      return svg(W, H, s, o.alt || "Number line");
    },

    /* venn('A','B',{shade:['l','m','r','o'], n:{l:3,m:2,r:5,o:1}}) left / middle / right / outside */
    venn(A, B, o = {}) {
      const id = "v" + Math.random().toString(36).slice(2, 8), sh = o.shade || [], n = o.n || {};
      const c1 = '<circle cx="118" cy="92" r="62"/>', c2 = '<circle cx="192" cy="92" r="62"/>', full = '<rect x="4" y="4" width="302" height="172"/>';
      let s = `<defs><clipPath id="${id}a">${c1}</clipPath><mask id="${id}b"><rect width="310" height="180" fill="#fff"/><g fill="#000">${c2}</g></mask><mask id="${id}c"><rect width="310" height="180" fill="#fff"/><g fill="#000">${c1}</g></mask><mask id="${id}d"><rect width="310" height="180" fill="#fff"/><g fill="#000">${c1}${c2}</g></mask></defs>`;
      if (sh.includes("l")) s += `<g class="a1" mask="url(#${id}b)">${c1}</g>`;
      if (sh.includes("r")) s += `<g class="a1" mask="url(#${id}c)">${c2}</g>`;
      if (sh.includes("m")) s += `<g class="a1" clip-path="url(#${id}a)">${c2}</g>`;
      if (sh.includes("o")) s += `<g class="a1" mask="url(#${id}d)">${full}</g>`;
      s += P.rect(4, 4, 302, 172, { w: 1.4 }) + P.circle(118, 92, 62, { c: 1 }) + P.circle(192, 92, 62, { c: 2 }) + P.text(68, 34, A, { c: 1, size: 15 }) + P.text(242, 34, B, { c: 2, size: 15 });
      [["l", 88, 92], ["m", 155, 92], ["r", 222, 92], ["o", 286, 160]].forEach(([k, x, y]) => { if (n[k] !== undefined) s += P.text(x, y, n[k], {}); });
      return svg(310, 180, s, o.alt || "Venn diagram");
    },

    /* fraction bars: fracbars([[3,4],[1,2]]) */
    fracbars(list) {
      const W = 300, h = 30, g = 14;
      let s = "";
      list.forEach(([n, d], k) => {
        const y = 6 + k * (h + g);
        for (let i = 0; i < d; i++) s += `<rect x="${n2(8 + (i * 230) / d)}" y="${y}" width="${n2(230 / d)}" height="${h}" class="s k1${i < n ? " a1 deep" : ""}" stroke-width="1.4"/>`;
        s += P.text(266, y + h / 2, n + "/" + d, { size: 15 });
      });
      return svg(W, list.length * (h + g) + 4, s, "Fraction bars: " + list.map((f) => f.join("/")).join(", "));
    },

    /* image of the unit square and basis vectors under a 2x2 matrix [[a,b],[c,d]] */
    lintrans(m, o = {}) {
      const [[a, b], [c, d]] = m, all = [0, a, b, a + b, 1], ally = [0, c, d, c + d, 1], L = Math.max(...all.map(Math.abs), ...ally.map(Math.abs)) + 0.6;
      return F.plot({ x: [Math.min(-0.6, ...all.map((v) => v - 0.6)), L], y: [Math.min(-0.6, ...ally.map((v) => v - 0.6)), L], step: [1, 1], h: 250, w: 270, polys: [{ pts: [[0, 0], [1, 0], [1, 1], [0, 1]], c: 3 }, { pts: [[0, 0], [a, c], [a + b, c + d], [b, d]], c: 1 }], segs: [[0, 0, a, c, { c: 1, arrow: true, w: 2.6 }], [0, 0, b, d, { c: 2, arrow: true, w: 2.6 }]], alt: "Unit square and its image under the matrix", ...o });
    },

    /* tree diagram: tree([['H','1/2',[['H','1/2'],['T','1/2']]],['T','1/2',[...]]]) */
    tree(br, o = {}) {
      const leaves = (b) => b.reduce((n, x) => n + (x[2] ? leaves(x[2]) : 1), 0), depth = (b) => 1 + Math.max(0, ...b.map((x) => (x[2] ? depth(x[2]) : 0)));
      const n = leaves(br), D = depth(br), W = o.w || 320, H = Math.max(120, n * 36), cw = (W - 34) / D, rh = H / n;
      let s = "", row = 0;
      const go = (b, x, y, lv) => {
        const ys = b.map((q) => { const k = q[2] ? leaves(q[2]) : 1, y0 = (row + k / 2) * rh; if (q[2]) go.q.push(0); const start = row; let cy = y0; if (q[2]) { cy = y0; go(q[2], x + cw, cy, lv + 1); } else row++; return [cy, start]; });
        b.forEach((q, i) => { const cy = ys[i][0]; s = P.line(x + (lv ? 12 : 0), y, x + cw - 13, cy, { c: 1, w: 1.6 }) + s + P.text(x + cw, cy, q[0], {}) + P.text((x + x + cw) / 2, (y + cy) / 2 - 9, q[1], { size: 12, c: 2 }); });
      };
      go.q = [];
      go(br, 12, H / 2, 0);
      return svg(W, H, s, o.alt || "Tree diagram");
    },
  });
})();
