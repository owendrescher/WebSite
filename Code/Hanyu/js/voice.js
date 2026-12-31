/* Voice — microphone capture, pitch tracking and tone judging, plus optional speech recognition.
   Tone judging works locally: we track the speaker's pitch (YIN), split the voiced audio into
   syllables, normalise against the speaker's own range, and classify each syllable's contour. */
(function () {
  const { h, icon } = HY;
  const V = (HY.mic = {});

  /* ---------- expected tones for a target ---------- */
  // Returns [{ch, py, tone, alt:[tones also accepted]}] for each Han character of `zh`.
  V.targets = (zh, py) => {
    const chars = [...zh].filter(HY.isHan);
    let sy = [];
    if (py) {
      const toks = py.match(/[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+/g) || [];
      sy = py.includes(" ") && !/[A-Z.,?!]/.test(py) && toks.length === chars.length ? toks : toks.flatMap(HY.splitSyllables);
    }
    if (sy.length !== chars.length) {
      sy = chars.map((c) => (HY.charMap.get(c) || {}).py || "");
    }
    const t = chars.map((c, i) => ({ ch: c, py: sy[i] || "", tone: sy[i] ? HY.toneOf(sy[i]) : 0 }));
    // spoken changes: 3 + 3 -> 2 + 3 (runs of 3rd tones: all but the last may rise); 不 before 4 -> 2;
    // 一 -> 2 before 4, 4 before others (only when the pinyin still shows citation yī)
    t.forEach((x, i) => {
      x.alt = [];
      const nx = t[i + 1];
      if (x.tone === 3 && nx && nx.tone === 3) x.alt.push(2);
      if (x.ch === "不" && x.tone === 4 && nx && nx.tone === 4) x.alt.push(2);
      if (x.ch === "一" && x.tone === 1 && nx) x.alt.push(nx.tone === 4 ? 2 : 4);
    });
    return t;
  };

  /* ---------- microphone & pitch ---------- */
  let ctx, stream, src, analyser, buf;
  V.supported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext));
  V.asrSupported = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  async function open() {
    if (stream && stream.active) { if (ctx.state === "suspended") await ctx.resume(); return; }
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") await ctx.resume();
    src = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    buf = new Float32Array(analyser.fftSize);
    src.connect(analyser);
  }
  V._yin = (d, sr) => yin(d, sr);
  V.close = () => {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
  };

  // YIN pitch estimate for one frame. Returns Hz or 0 if unvoiced.
  function yin(data, sr) {
    const minF = 65, maxF = 520;
    const maxLag = Math.floor(sr / minF), minLag = Math.floor(sr / maxF);
    const W = Math.min(data.length - maxLag, 1024);
    const d = new Float32Array(maxLag + 1);
    for (let lag = 1; lag <= maxLag; lag++) {
      let s = 0;
      for (let i = 0; i < W; i++) { const x = data[i] - data[i + lag]; s += x * x; }
      d[lag] = s;
    }
    let run = 0;
    const cm = new Float32Array(maxLag + 1);
    cm[0] = 1;
    for (let lag = 1; lag <= maxLag; lag++) { run += d[lag]; cm[lag] = run ? (d[lag] * lag) / run : 1; }
    let best = -1;
    for (let lag = minLag; lag <= maxLag; lag++) {
      if (cm[lag] < 0.16) { while (lag + 1 <= maxLag && cm[lag + 1] < cm[lag]) lag++; best = lag; break; }
    }
    if (best < 0) return 0;
    const a = cm[best - 1] || cm[best], b = cm[best], c = cm[best + 1] || cm[best];
    const shift = (a - c) / (2 * (a - 2 * b + c) || 1);
    return sr / (best + (isFinite(shift) ? shift : 0));
  }

  // Record until silence (or max). onFrame(rms, hz) for live UI. Returns {frames, blob, dt}.
  V.record = async ({ maxMs = 5000, silenceMs = 900, onFrame, signal } = {}) => {
    await open();
    const frames = [];
    const chunks = [];
    let rec = null;
    try {
      rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.start();
    } catch (e) { rec = null; }
    const sr = ctx.sampleRate;
    const t0 = performance.now();
    let voicedSeen = false, lastVoice = t0, noise = 0.004;
    await new Promise((resolve) => {
      const tick = () => {
        analyser.getFloatTimeDomainData(buf);
        let s = 0;
        for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
        const rms = Math.sqrt(s / buf.length);
        const now = performance.now();
        if (now - t0 < 250) noise = Math.max(noise * 0.9 + rms * 0.1, 0.003);
        const loud = rms > Math.max(0.012, noise * 2.6);
        const hz = loud ? yin(buf, sr) : 0;
        frames.push({ t: now - t0, rms, hz });
        if (hz) { voicedSeen = true; lastVoice = now; }
        onFrame && onFrame(rms, hz);
        const stop = (signal && signal.stopped) || now - t0 > maxMs || (voicedSeen && now - lastVoice > silenceMs);
        if (stop) return resolve();
        setTimeout(tick, 10);
      };
      tick();
    });
    let blob = null;
    if (rec) {
      blob = await new Promise((res) => { rec.onstop = () => res(new Blob(chunks, { type: rec.mimeType || "audio/webm" })); rec.stop(); });
    }
    return { frames, blob, voiced: voicedSeen };
  };

  /* ---------- speaker range (persisted) ---------- */
  const st = (hz) => 12 * Math.log2(hz / 55);
  function range() {
    const r = HY.state.voiceRange;
    return r && r.hi - r.lo >= 5 ? r : null;
  }
  function learnRange(values) {
    if (values.length < 12) return;
    const s = values.slice().sort((a, b) => a - b);
    const p = (q) => s[Math.floor(q * (s.length - 1))];
    const lo = p(0.08), hi = p(0.92);
    const r = HY.state.voiceRange || { lo, hi: Math.max(hi, lo + 7), n: 0 };
    const w = r.n < 5 ? 0.5 : 0.15;
    // only widen the range from utterances that actually move
    if (hi - lo > 4) { r.lo = r.lo * (1 - w) + lo * w; r.hi = r.hi * (1 - w) + hi * w; }
    else { const mid = (lo + hi) / 2, cmid = (r.lo + r.hi) / 2, sh = (mid - cmid) * 0.1; r.lo += sh; r.hi += sh; }
    if (r.hi - r.lo < 6) { const m = (r.hi + r.lo) / 2; r.lo = m - 3; r.hi = m + 3; }
    r.n++;
    HY.state.voiceRange = r;
    HY.save();
  }

  /* ---------- analysis ---------- */
  function median(a) { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; }
  // frames -> voiced runs of semitone values, cleaned
  function contour(frames) {
    let pts = frames.map((f) => ({ t: f.t, v: f.hz ? st(f.hz) : null, rms: f.rms }));
    // remove octave errors: compare with local median
    const vals = pts.filter((p) => p.v != null).map((p) => p.v);
    if (!vals.length) return { pts, runs: [] };
    const med = median(vals);
    pts.forEach((p) => {
      if (p.v == null) return;
      if (p.v - med > 9) p.v -= 12;
      else if (med - p.v > 9) p.v += 12;
      if (Math.abs(p.v - med) > 12) p.v = null;
    });
    // 5-point median smoothing on voiced values
    const sm = pts.map((p, i) => {
      if (p.v == null) return null;
      const w = pts.slice(Math.max(0, i - 2), i + 3).map((q) => q.v).filter((x) => x != null);
      return median(w);
    });
    pts.forEach((p, i) => (p.v = sm[i]));
    // voiced runs (bridge gaps of ≤ 3 frames)
    const runs = [];
    let cur = null, gap = 0;
    pts.forEach((p, i) => {
      if (p.v != null) {
        if (!cur) cur = { a: i, b: i };
        cur.b = i;
        gap = 0;
      } else if (cur) {
        gap++;
        if (gap > 3) { runs.push(cur); cur = null; gap = 0; }
      }
    });
    if (cur) runs.push(cur);
    const minLen = 4;
    return { pts, runs: runs.filter((r) => r.b - r.a + 1 >= minLen) };
  }

  // split voiced runs into n syllable segments
  function segment(pts, runs, n) {
    let segs = runs.map((r) => ({ a: r.a, b: r.b }));
    if (!segs.length) return [];
    // too many: merge across the smallest gaps
    while (segs.length > n) {
      let k = 0, best = Infinity;
      for (let i = 0; i < segs.length - 1; i++) { const g = segs[i + 1].a - segs[i].b; if (g < best) { best = g; k = i; } }
      segs.splice(k, 2, { a: segs[k].a, b: segs[k + 1].b });
    }
    if (segs.length >= n) return segs;
    // too few: give each run a share of the syllables by duration, then cut each run into
    // that many pieces — at a clear energy dip near the even split point if there is one
    const len = (s) => s.b - s.a + 1;
    const counts = segs.map(() => 1);
    for (let left = n - segs.length; left > 0; left--) {
      let k = 0;
      segs.forEach((s, i) => { if (len(s) / (counts[i] + 1) > len(segs[k]) / (counts[k] + 1)) k = i; });
      counts[k]++;
    }
    const out = [];
    segs.forEach((s, i) => {
      const m = counts[i];
      if (m === 1 || len(s) < m * 4) return out.push(s);
      const med = median(pts.slice(s.a, s.b + 1).map((p) => p.rms));
      let start = s.a;
      for (let j = 1; j < m; j++) {
        const even = s.a + Math.round((len(s) * j) / m);
        const w = Math.max(2, Math.round(len(s) / m / 4));
        let cut = even, min = Infinity;
        for (let x = even - w; x <= even + w; x++) if (pts[x] && pts[x].rms < min) { min = pts[x].rms; cut = x; }
        if (min > med * 0.7) cut = even; // no real dip: split evenly
        out.push({ a: start, b: cut - 1 });
        start = cut + 1;
      }
      out.push({ a: start, b: s.b });
    });
    return out;
  }

  function classify(vals, r) {
    const n = vals.length;
    if (n < 4) return { tone: 0 };
    const a = Math.floor(n * 0.1), b = Math.max(a + 3, Math.ceil(n * 0.9));
    const v = vals.slice(a, b);
    const k = Math.max(1, Math.round(v.length * 0.25));
    const start = v.slice(0, k).reduce((x, y) => x + y, 0) / k;
    const end = v.slice(-k).reduce((x, y) => x + y, 0) / k;
    let minv = Infinity, minI = 0;
    v.forEach((x, i) => { if (x < minv) { minv = x; minI = i; } });
    const minPos = minI / (v.length - 1 || 1);
    const mean = v.reduce((x, y) => x + y, 0) / v.length;
    const span = r.hi - r.lo;
    const level = (mean - r.lo) / span;
    const delta = end - start;
    const dip = Math.min(start, end) - minv;
    let tone;
    if (delta <= -3) tone = 4;
    else if (dip >= 1.8 && minPos > 0.2 && minPos < 0.85 && end - minv >= 1.8) tone = 3;
    else if (delta >= 2.2) tone = level < 0.25 && minPos > 0.15 ? 3 : 2;
    else if (delta <= -1.8 && level > 0.45) tone = 4;
    else tone = level >= 0.42 ? 1 : 3;
    return { tone, start: (start - r.lo) / span, end: (end - r.lo) / span, level, delta };
  }

  // Full analysis of one recording against targets
  V.analyse = (rec, targets) => {
    const { pts, runs } = contour(rec.frames);
    const all = pts.filter((p) => p.v != null).map((p) => p.v);
    let r = range();
    if (!r) {
      const m = all.length ? median(all) : 20;
      r = { lo: m - 4, hi: m + 4 };
    }
    const n = targets.length;
    const segs = n <= 6 ? segment(pts, runs, n) : [];
    const syl = targets.map((t, i) => {
      const s = segs[i];
      if (!s) return { ...t, heard: 0, ok: null };
      const vals = pts.slice(s.a, s.b + 1).map((p) => p.v).filter((x) => x != null);
      const c = classify(vals, r);
      const ok = t.tone === 5 || t.tone === 0 ? null : c.tone ? c.tone === t.tone || t.alt.includes(c.tone) : null;
      return { ...t, heard: c.tone, ok, seg: s, info: c };
    });
    learnRange(all);
    const judged = syl.filter((s) => s.ok !== null);
    const pass = runs.length > 0 && (judged.length ? judged.every((s) => s.ok) : true);
    return { pts, segs, syl, range: r, pass, voiced: all.length > 5 };
  };

  /* ---------- feedback ---------- */
  const TIPS = {
    1: { 2: "Keep it flat: don't let it rise.", 3: "Too low. Start at the top of your voice and hold it level.", 4: "Don't let it fall: hold it high and steady like a sung note." },
    2: { 1: "Make it rise: start mid-range and slide up, like a surprised “huh?”", 3: "Don't dip first: go straight up from the middle.", 4: "That fell. It should rise, the opposite direction." },
    3: { 1: "Too high. Drop low and relaxed, almost creaky.", 2: "Start lower: sink to the bottom of your voice before (if at all) rising.", 4: "Don't start high. Begin low and stay low." },
    4: { 1: "Make it fall: start high and drop sharply.", 2: "That rose. Start at the top and drop, like a firm “No!”", 3: "Start higher: a 4th tone begins at the top before it falls." },
  };
  V.tip = (exp, heard) => (TIPS[exp] && TIPS[exp][heard]) || "";
  V.toneName = (t) => ["?", "1st (high)", "2nd (rising)", "3rd (low)", "4th (falling)", "neutral"][t] || "?";

  /* ---------- drawing ---------- */
  const CHAO = { 1: [5, 5], 2: [3, 5], 3: [2, 1, 3], 4: [5, 1], 5: [3, 3] };
  V.chart = (an, { width = 640, height = 220 } = {}) => {
    const { pts, syl, range: r } = an;
    const voiced = pts.map((p, i) => (p.v != null ? i : -1)).filter((i) => i >= 0);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("class", "pitch-chart");
    if (!voiced.length) {
      svg.innerHTML = `<text x="${width / 2}" y="${height / 2}" text-anchor="middle" class="pc-empty">No voice detected: check your microphone and speak a little louder.</text>`;
      return svg;
    }
    const i0 = Math.max(0, voiced[0] - 3), i1 = Math.min(pts.length - 1, voiced[voiced.length - 1] + 3);
    const pad = 26, top = 14, bot = 30;
    const x = (i) => pad + ((i - i0) / (i1 - i0 || 1)) * (width - pad * 2);
    const span = r.hi - r.lo;
    const y = (v) => top + (1 - Math.max(-0.25, Math.min(1.25, (v - r.lo) / span))) * ((height - top - bot) / 1.5) + (height - top - bot) * 0.08;
    const yN = (n) => y(r.lo + n * span);
    let html = "";
    [0, 0.5, 1].forEach((n) => (html += `<line x1="${pad}" x2="${width - pad}" y1="${yN(n)}" y2="${yN(n)}" class="pc-grid"/>`));
    syl.forEach((s) => {
      if (!s.seg) return;
      const xa = x(s.seg.a), xb = x(s.seg.b);
      const ch = CHAO[s.ok === false && s.alt.length && s.alt.includes(s.heard) ? s.heard : s.tone] || CHAO[5];
      const tp = ch.map((c, k) => [xa + ((xb - xa) * k) / (ch.length - 1), yN((c - 1) / 4)]);
      const d = tp.length === 3 ? `M${tp[0]} Q${tp[1][0]},${tp[1][1] + 18} ${tp[2]}` : `M${tp[0]} L${tp[1]}`;
      html += `<rect x="${xa}" y="${top}" width="${Math.max(2, xb - xa)}" height="${height - top - bot + 4}" class="pc-seg ${s.ok === true ? "ok" : s.ok === false ? "no" : ""}" rx="6"/>`;
      if (s.tone >= 1 && s.tone <= 4) html += `<path d="${d}" class="pc-target t${s.tone}"/>`;
      html += `<text x="${(xa + xb) / 2}" y="${height - 10}" text-anchor="middle" class="pc-label ${s.ok === false ? "no" : ""}">${HY.esc(s.ch)} ${HY.esc(s.py)}</text>`;
    });
    // user's contour, broken at gaps
    let path = "", pen = false;
    for (let i = i0; i <= i1; i++) {
      const p = pts[i];
      if (p.v == null) { pen = false; continue; }
      path += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`;
      pen = true;
    }
    html += `<path d="${path}" class="pc-user"/>`;
    svg.innerHTML = html;
    return svg;
  };

  /* ---------- speech recognition (optional, browser service) ---------- */
  V.useAsr = () => V.asrSupported() && HY.state.settings.asr;
  V.listen = (maxMs = 8000) => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new R();
    rec.lang = "zh-CN";
    rec.interimResults = false;
    rec.maxAlternatives = 5;
    const p = new Promise((res) => {
      let done = false;
      const fin = (v) => { if (!done) { done = true; res(v); } };
      rec.onresult = (e) => fin([...e.results[0]].map((a) => a.transcript));
      rec.onerror = () => fin(null);
      rec.onend = () => fin([]);
      setTimeout(() => { try { rec.stop(); } catch (e) {} }, maxMs);
    });
    try { rec.start(); } catch (e) { return { promise: Promise.resolve(null), stop() {} }; }
    return { promise: p, stop: () => { try { rec.stop(); } catch (e) {} } };
  };
  // align heard text to target: per target character, matched if same char or same toneless reading
  const reading = (c) => HY.plain(((HY.charMap.get(c) || {}).py || c)).replace(/\d/g, "");
  V.align = (target, heard) => {
    const T = [...target].filter(HY.isHan), H = [...(heard || "")].filter(HY.isHan);
    const eq = (a, b) => a === b || reading(a) === reading(b);
    const L = Array.from({ length: T.length + 1 }, () => new Array(H.length + 1).fill(0));
    for (let i = T.length - 1; i >= 0; i--) for (let j = H.length - 1; j >= 0; j--) L[i][j] = eq(T[i], H[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const ok = new Array(T.length).fill(false);
    let i = 0, j = 0;
    while (i < T.length && j < H.length) {
      if (eq(T[i], H[j])) { ok[i] = true; i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) i++;
      else j++;
    }
    return ok;
  };
  V.bestHeard = (target, alts) => {
    if (!alts || !alts.length) return null;
    let best = null;
    alts.forEach((a) => {
      const ok = V.align(target, a);
      const score = ok.filter(Boolean).length;
      if (!best || score > best.score) best = { text: a, ok, score };
    });
    best.ratio = best.score / ([...target].filter(HY.isHan).length || 1);
    return best;
  };

  /* ---------- the reusable speak-and-check widget ---------- */
  // Renders into `host`. opts: { zh, py, en, maxMs, onResult(result) }
  V.widget = (host, opts) => {
    const targets = V.targets(opts.zh, opts.py);
    const chartBox = h("div", { class: "vc-chart" }, h("div", { class: "vc-idle" }, "Press ", h("kbd", {}, "R"), " or the mic, say it, then pause: recording stops by itself."));
    const verdict = h("div", { class: "vc-verdict", role: "status" });
    const meter = h("i", { class: "vc-level" });
    let busy = false, last = null, signal = null;
    const playBtn = h("button", { class: "btn ghost", type: "button", disabled: true, onclick: () => last && new Audio(URL.createObjectURL(last)).play() }, icon("play"), " My recording");
    const micBtn = h("button", { class: "mic-btn", type: "button", "aria-label": "Record", onclick: () => (busy ? signal && (signal.stopped = true) : go()) }, icon("mic"), meter);
    async function go() {
      if (busy) return;
      if (!V.supported()) { verdict.textContent = "This browser can't use the microphone."; return; }
      busy = true;
      if (window.speechSynthesis) speechSynthesis.cancel();
      micBtn.classList.add("on");
      verdict.replaceChildren(h("span", { class: "muted" }, "Listening…"));
      signal = { stopped: false };
      const asr = V.useAsr() ? V.listen(opts.maxMs || 6000) : null;
      let rec;
      try {
        rec = await V.record({ maxMs: opts.maxMs || 5000, silenceMs: targets.length > 6 ? 1300 : 900, signal, onFrame: (rms) => (meter.style.transform = `scale(${1 + Math.min(1.2, rms * 18)})`) });
      } catch (e) {
        busy = false;
        micBtn.classList.remove("on");
        verdict.replaceChildren(h("b", { class: "t1" }, "Microphone blocked."), h("span", {}, " Allow mic access for this page (the address bar icon), then try again."));
        return;
      }
      asr && asr.stop();
      micBtn.classList.remove("on");
      meter.style.transform = "";
      last = rec.blob;
      playBtn.disabled = !last;
      const an = V.analyse(rec, targets);
      const heard = asr ? V.bestHeard(opts.zh, await asr.promise) : null;
      chartBox.replaceChildren(V.chart(an));
      const res = report(an, heard);
      busy = false;
      opts.onResult && opts.onResult(res);
    }
    function report(an, heard) {
      const wrong = an.syl.filter((s) => s.ok === false);
      const long = targets.length > 6;
      let pass = an.voiced && (long ? true : an.pass);
      if (heard && heard.ratio < (long ? 0.8 : 1)) pass = false;
      const lines = [];
      if (!an.voiced) lines.push(h("b", { class: "t1" }, "I didn't hear a voice."), h("span", {}, " Move closer to the mic or speak up."));
      else if (pass) lines.push(h("b", { class: "t3" }, long ? "Recorded." : "很好！Tones sound right."), long ? h("span", {}, " Compare the shape of your pitch with the model, and listen back.") : null);
      else {
        if (wrong.length) {
          lines.push(h("b", { class: "t1" }, `Check the tone on ${wrong.map((s) => s.ch).join("、")}.`));
          wrong.slice(0, 2).forEach((s) => lines.push(h("span", {}, ` ${s.ch} ${s.py}: expected ${V.toneName(s.tone)}, heard ${V.toneName(s.heard)}. ${V.tip(s.tone, s.heard)}`)));
        }
        if (heard && heard.ratio < 1) {
          const miss = [...opts.zh].filter(HY.isHan).filter((_, i) => !heard.ok[i]);
          lines.push(h("span", {}, ` The recogniser heard “${heard.text}”${miss.length ? ` — check ${miss.slice(0, 6).join("、")}` : ""}.`));
        }
        if (!lines.length) lines.push(h("b", { class: "t2" }, "Couldn't separate the syllables clearly."), h("span", {}, " Say it once more, a little slower."));
      }
      if (heard && pass) lines.push(h("span", { class: "muted" }, ` Heard: “${heard.text}”`));
      verdict.replaceChildren(...lines.filter(Boolean));
      if (an.voiced && !(long && !heard)) HY.sfx(pass ? "ok" : "no");
      return { pass, an, heard };
    }
    host.replaceChildren(
      h("div", { class: "voice-check" },
        chartBox,
        h("div", { class: "vc-row" },
          h("button", { class: "btn ghost", type: "button", "data-say": opts.zh }, icon("sound"), " Model"),
          micBtn,
          playBtn),
        verdict));
    return { record: go, targets };
  };

  /* ---------- modal: practise any sentence ---------- */
  // showPy: pinyin under the characters (defaults to on whenever pinyin is given)
  HY.speakCheck = (zh, py, en, showPy = !!py) => {
    const box = h("div", {});
    HY.modal(h("div", { class: "speak-modal" },
      h("span", { class: "eyebrow" }, "开口 · say it"),
      showPy ? h("div", { class: "sm-zh with-py", "data-say": zh, html: HY.rubyHTML(zh, py) }) : h("div", { class: "sm-zh", "data-say": zh }, zh),
      en ? h("div", { class: "muted" }, en) : null,
      box), "speak");
    const w = V.widget(box, { zh, py, maxMs: Math.min(15000, 2500 + [...zh].length * 450) });
    HY.modalKeys = (e) => { if (e.key === "r" || e.key === "R") { w.record(); return true; } };
  };
})();
