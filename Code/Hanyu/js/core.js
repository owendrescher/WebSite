/* Hanyu — core: namespace, storage, pinyin, audio, SRS, routing, small DOM helpers. */
(function () {
  const HY = (window.HY = window.HY || {});
  HY.stages = [];
  HY.views = {};

  /* ---------- curriculum registration (called by content/*.js) ---------- */
  HY.stage = function (stage) {
    stage.lessons = stage.lessons || [];
    stage.lessons.forEach((l) => {
      l.stage = stage.id;
      (l.vocab || []).forEach((v) => {
        if (Array.isArray(v) && !HY.wordMap.has(v[0])) HY.extraWords.set(v[0], { w: v[0], py: v[1], en: v[2], lvl: 0 });
      });
    });
    HY.stages.push(stage);
  };
  HY.sortedStages = () =>
    HY.stages.slice().sort((a, b) => (a.n === "C") - (b.n === "C") || a.n - b.n);
  HY.lesson = (id) => {
    for (const s of HY.stages) for (const l of s.lessons) if (l.id === id) return l;
    return null;
  };
  HY.stageOf = (id) => HY.stages.find((s) => s.id === id);

  /* ---------- DOM helpers ---------- */
  // Let views pass `cond ? node : null` straight to append/replaceChildren without printing "null".
  [Element.prototype, DocumentFragment.prototype].forEach((P) =>
    ["append", "prepend", "replaceChildren", "before", "after", "replaceWith"].forEach((m) => {
      const orig = P[m];
      if (orig) P[m] = function (...a) { return orig.apply(this, a.filter((x) => x != null && x !== false)); };
    }));
  HY.$ = (sel, root = document) => root.querySelector(sel);
  HY.$$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  HY.h = function (tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "style" && typeof v === "object") Object.entries(v).forEach(([p, x]) => (p.startsWith("--") ? el.style.setProperty(p, x) : (el.style[p] = x)));
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid instanceof Node ? kid : document.createTextNode(kid));
    }
    return el;
  };
  HY.esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  HY.shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  HY.pick = (a) => a[Math.floor(Math.random() * a.length)];
  const CJK = /[㐀-鿿豈-﫿]/;
  HY.isHan = (s) => CJK.test(s);

  /* ---------- storage ---------- */
  const KEY = "hanyu.v1";
  const defaults = {
    settings: { pinyin: "show", toneColors: true, rate: 0.85, voice: "", newPerDay: 12, level: 0, asr: false, setSize: 10 },
    sets: {}, // class sets: id -> { studied, drilled, testDue, tests: [{at, score}] }
    typing: { chars: 0, ms: 0, errors: 0 },
    onboarded: false,
    done: {}, // lessonId -> { score, at }
    cards: {}, // word -> { due, ivl, ease, reps, lapses, added }
    knownChars: {}, // char -> 1
    log: {}, // yyyy-mm-dd -> { reviews, newCards, lessons }
    hanziRank: 1,
    tones: { right: 0, total: 0 },
  };
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (raw) return { ...defaults, ...raw, settings: { ...defaults.settings, ...raw.settings } };
    } catch (e) {}
    return JSON.parse(JSON.stringify(defaults));
  }
  HY.state = load();
  let saveTimer;
  HY.save = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => localStorage.setItem(KEY, JSON.stringify(HY.state)), 60);
  };
  HY.reset = () => {
    localStorage.removeItem(KEY);
    location.reload();
  };
  HY.today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  HY.logToday = (field, n = 1) => {
    const t = (HY.state.log[HY.today()] = HY.state.log[HY.today()] || { reviews: 0, newCards: 0, lessons: 0 });
    t[field] = (t[field] || 0) + n;
    HY.save();
  };
  HY.streak = () => {
    let n = 0;
    const d = new Date();
    for (;;) {
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const e = HY.state.log[k];
      if (e && (e.reviews || e.lessons)) n++;
      else if (n || k !== HY.today()) break;
      d.setDate(d.getDate() - 1);
    }
    return n;
  };

  /* ---------- word data ---------- */
  const W = window.HY_WORDS || [];
  HY.words = W.map(([w, py, en, lvl, freq, pos, cls]) => ({ w, py, en, lvl, freq, pos, cls }));
  HY.wordMap = new Map(HY.words.map((x) => [x.w, x]));
  HY.extraWords = new Map(); // words supplied inline by lessons
  // a few everyday words the HSK 3.0 lists don't carry as separate entries
  [["你好", "nǐ hǎo", "hello"], ["一下", "yí xià", "(after a verb) briefly · a bit"], ["打篮球", "dǎ lán qiú", "to play basketball"],
   ["休", "xiū", "to rest"], ["森林", "sēn lín", "forest"], ["拼音", "pīn yīn", "pinyin · phonetic spelling"],
   ["一个", "yí ge", "one; a (number + measure word)"], ["两个", "liǎng ge", "two (of something)"], ["几个", "jǐ ge", "a few; how many"],
   ["每个", "měi ge", "every; each"], ["那个", "nà ge", "that (one)"], ["这个", "zhè ge", "this (one)"], ["哪个", "nǎ ge", "which (one)"],
   ["一些", "yì xiē", "some; a few"], ["一点", "yì diǎn", "a little"], ["一次", "yí cì", "once"], ["一天", "yì tiān", "one day"]]
    .forEach(([w, py, en]) => HY.wordMap.has(w) || HY.extraWords.set(w, { w, py, en, lvl: 0 }));
  Object.entries(HY.state.cards).forEach(([w, c]) => c.extra && HY.extraWords.set(w, c.extra));
  HY.word = (w) => HY.wordMap.get(w) || HY.extraWords.get(w) || null;
  HY.chars = (window.HY_CHARS || []).map(([c, py, en, cum], i) => ({ c, py, en, cum, rank: i + 1 }));
  HY.charMap = new Map(HY.chars.map((x) => [x.c, x]));
  HY.levelName = (l) => (l === 7 ? "HSK 7–9" : `HSK ${l}`);
  HY.levelCounts = [0, 500, 1272, 2245, 3245, 4316, 5456, 11092]; // HSK 3.0 cumulative targets
  HY.wordsContaining = (c, limit = 8) =>
    HY.words
      .filter((x) => x.w.length > 1 && x.w.includes(c))
      .sort((a, b) => a.lvl - b.lvl || a.freq - b.freq)
      .slice(0, limit);

  /* ---------- pinyin ---------- */
  const TONE_OF = {};
  "āēīōūǖ".split("").forEach((c) => (TONE_OF[c] = 1));
  "áéíóúǘ".split("").forEach((c) => (TONE_OF[c] = 2));
  "ǎěǐǒǔǚ".split("").forEach((c) => (TONE_OF[c] = 3));
  "àèìòùǜ".split("").forEach((c) => (TONE_OF[c] = 4));
  HY.toneOf = (syl) => {
    for (const ch of syl) if (TONE_OF[ch]) return TONE_OF[ch];
    return 5;
  };
  HY.plain = (s) =>
    s
      .normalize("NFD")
      .replace(/[̀-̄̌]/g, "")
      .normalize("NFC")
      .replace(/ü/g, "v")
      .toLowerCase();
  // Split joined pinyin ("Zhōngguó") into syllables using the set of valid syllables.
  const SYL = new Set(Object.keys(window.HY_SYLLABLES || {}).concat(["r", "n", "ng", "m", "hm", "yo", "lo", "ei", "o", "me"]));
  HY.splitSyllables = (word) => {
    const p = HY.plain(word).replace(/v/g, "ü");
    if (p.length !== word.length) return [word];
    const memo = {};
    const go = (i) => {
      if (i === p.length) return [];
      if (i in memo) return memo[i];
      for (let L = Math.min(6, p.length - i); L >= 1; L--) {
        if (SYL.has(p.slice(i, i + L))) {
          const rest = go(i + L);
          if (rest) return (memo[i] = [L].concat(rest));
        }
      }
      return (memo[i] = null);
    };
    const lens = go(0);
    if (!lens) return [word];
    let i = 0;
    return lens.map((L) => word.slice(i, (i += L)));
  };
  // spaced syllables (data format) -> joined word with apostrophes
  HY.joinPy = (py) =>
    py
      .split(/\s+/)
      .reduce((out, s, i) => out + (i && /^[aeoāáǎàēéěèōóǒò]/i.test(s) ? "'" : "") + s, "");
  HY.sylls = (py) => py.split(/\s+/).filter(Boolean);
  // One syllable per Han character of `zh`: from the sentence's own pinyin when it lines up
  // ("Wǒ jiào Wáng Míng" → wǒ jiào wáng míng), otherwise word by word from the dictionary.
  HY.charPinyin = (zh, py) => {
    const han = [...zh].filter((c) => HY.isHan(c));
    if (py) {
      const syl = py
        .replace(/[^A-Za-zÀ-ɏ̀-ͯ'’ ]+/g, " ")
        .split(/[\s'’]+/)
        .filter(Boolean)
        .flatMap((t) => HY.splitSyllables(t.toLowerCase()));
      if (syl.length === han.length) return syl;
    }
    const out = [];
    const chars = [...zh];
    for (let i = 0; i < chars.length;) {
      if (!HY.isHan(chars[i])) { i++; continue; }
      let L = Math.min(6, chars.length - i);
      for (; L > 1; L--) { const x = HY.word(chars.slice(i, i + L).join("")); if (x && HY.sylls(x.py).length === L) break; }
      const w = chars.slice(i, i + L).join("");
      const x = HY.word(w);
      const s = x && HY.sylls(x.py).length === L ? HY.sylls(x.py) : [...w].map((c) => ((HY.charMap.get(c) || {}).py || "").split(/[\s,/]+/)[0] || "");
      out.push(...s);
      i += L;
    }
    return out;
  };
  // Characters with pinyin set under (or over) each one, tone-coloured. `mark(i)` may add a class per Han character.
  HY.rubyHTML = (zh, py, mark) => {
    const syl = HY.charPinyin(zh, py);
    let k = 0;
    return [...zh].map((c) => {
      if (!HY.isHan(c)) return HY.esc(c);
      const s = syl[k], cls = mark ? mark(k) : "";
      k++;
      const tc = HY.state.settings.toneColors && s ? ` class="t${HY.toneOf(s)}"` : "";
      return `<ruby${cls ? ` class="${cls}"` : ""}>${HY.esc(c)}<rt${tc}>${HY.esc(s || "")}</rt></ruby>`;
    }).join("");
  };
  // HTML for a pinyin string with per-syllable tone colours
  HY.pyHTML = (py, joined = true) => {
    const sy = HY.sylls(py);
    if (!HY.state.settings.toneColors) return HY.esc(joined ? HY.joinPy(py) : py);
    return sy
      .map((s, i) => {
        const ap = joined && i && /^[aeoāáǎàēéěèōóǒò]/i.test(s) ? "'" : "";
        return `${ap}<span class="t${HY.toneOf(s)}">${HY.esc(s)}</span>`;
      })
      .join(joined ? "" : " ");
  };
  // Hanzi with tone colours (one syllable per character when counts match)
  HY.hanHTML = (w, py) => {
    const sy = py ? HY.sylls(py) : [];
    const chars = [...w];
    if (!HY.state.settings.toneColors || sy.length !== chars.length) return HY.esc(w);
    return chars.map((c, i) => `<span class="t${HY.toneOf(sy[i])}">${HY.esc(c)}</span>`).join("");
  };

  /* ---------- audio (browser speech synthesis) ---------- */
  const synth = window.speechSynthesis;
  HY.voices = () => (synth ? synth.getVoices().filter((v) => /^zh[-_](CN|Hans)|^cmn|^zh$/i.test(v.lang) || /Chinese.*Mainland|Xiaoxiao|Huihui|Yunxi|Kangkang|Yaoyao|Tingting/i.test(v.name)) : []);
  HY.voice = () => {
    const vs = HY.voices();
    return vs.find((v) => v.name === HY.state.settings.voice) || vs.find((v) => /Xiaoxiao|Natural/i.test(v.name)) || vs[0] || null;
  };
  HY.say = (text, { rate, voice, pitch } = {}) => {
    if (!synth || !text) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN";
    const v = voice || HY.voice();
    if (v) u.voice = v;
    u.rate = rate || HY.state.settings.rate;
    if (pitch) u.pitch = pitch;
    synth.speak(u);
    return u;
  };
  // resolves when the utterance ends (or after a length-based fallback, since some engines never fire onend)
  HY.sayAsync = (text, opts = {}) =>
    new Promise((res) => {
      const u = HY.say(text, opts);
      if (!u) return res();
      let done = false;
      const fin = () => { if (!done) { done = true; res(); } };
      u.onend = u.onerror = fin;
      setTimeout(fin, 2500 + ([...text].length * 420) / (opts.rate || HY.state.settings.rate || 1));
    });
  HY.hasAudio = () => !!synth;
  if (synth) synth.onvoiceschanged = () => document.dispatchEvent(new Event("hy:voices"));
  // Character to pronounce a toneless syllable in a given tone (1–4)
  HY.sylChar = (syl, tone) => {
    const r = (window.HY_SYLLABLES || {})[syl];
    return r ? r[tone - 1] || "" : "";
  };

  // Turn every run of Chinese in an element's text into a clickable "say" span
  HY.speakify = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (CJK.test(n.nodeValue) && !n.parentElement.closest(".say,[data-say],button")) nodes.push(n);
    }
    nodes.forEach((n) => {
      const frag = document.createDocumentFragment();
      n.nodeValue.split(/([㐀-鿿豈-﫿，。？！、：；“”…—（）]+)/).forEach((part) => {
        if (!part) return;
        if (CJK.test(part)) frag.append(HY.h("span", { class: "say", "data-say": part.replace(/[（）]/g, "") }, part));
        else frag.append(part);
      });
      n.replaceWith(frag);
    });
    return root;
  };
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-say]");
    if (t) {
      e.stopPropagation();
      HY.say(t.dataset.say);
      t.classList.add("speaking");
      setTimeout(() => t.classList.remove("speaking"), 600);
    }
  });
  HY.speaker = (text, cls = "") =>
    HY.h("button", { class: `speaker ${cls}`, type: "button", "data-say": text, title: "Play audio", "aria-label": `Play ${text}` }, HY.icon("sound"));

  /* ---------- sound effects (synthesised, no files) ---------- */
  let sfxCtx = null;
  HY.sfx = (kind) => {
    if (HY.state.settings.sfx === false) return;
    try {
      sfxCtx = sfxCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (sfxCtx.state === "suspended") sfxCtx.resume();
    } catch (e) { return; }
    const c = sfxCtx, t0 = c.currentTime + 0.01, vol = 0.18 * (HY.state.settings.sfxVol ?? 1);
    const master = c.createGain();
    master.gain.value = vol;
    master.connect(c.destination);
    // a soft bell: sine + quiet octave, quick attack, exponential decay
    const bell = (freq, at, dur = 0.5, type = "sine", level = 1) => {
      [[1, 1], [2, 0.18], [3, 0.06]].forEach(([mult, amp]) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = type;
        o.frequency.value = freq * mult;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(level * amp, at + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(g).connect(master);
        o.start(at);
        o.stop(at + dur + 0.05);
      });
    };
    const buzz = (freq, at, dur) => {
      const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
      o.type = "triangle";
      o.frequency.setValueAtTime(freq, at);
      o.frequency.exponentialRampToValueAtTime(freq * 0.8, at + dur);
      f.type = "lowpass";
      f.frequency.value = 900;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.9, at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(f).connect(g).connect(master);
      o.start(at);
      o.stop(at + dur + 0.05);
    };
    if (kind === "ok") { bell(880, t0, 0.35); bell(1318.5, t0 + 0.09, 0.6); }
    else if (kind === "no") { buzz(220, t0, 0.18); buzz(185, t0 + 0.13, 0.3); }
    else if (kind === "done") { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(f, t0 + i * 0.09, 0.9, "sine", 0.8)); }
    else if (kind === "tick") { bell(1760, t0, 0.08, "sine", 0.35); }
    else if (kind === "miss") { buzz(196, t0, 0.12); }
  };

  /* ---------- spaced repetition (SM-2 family with short learning steps) ---------- */
  const MIN = 60e3, DAY = 864e5;
  HY.card = (w) => HY.state.cards[w];
  HY.addCard = (w, entry) => {
    if (entry) HY.extraWords.set(w, entry);
    if (HY.state.cards[w]) return false;
    HY.state.cards[w] = { due: Date.now(), ivl: 0, ease: 2.5, reps: 0, lapses: 0, added: Date.now(), extra: entry || undefined };
    HY.save();
    return true;
  };
  HY.dueCards = () => {
    const now = Date.now();
    return Object.entries(HY.state.cards)
      .filter(([, c]) => c.due <= now)
      .sort((a, b) => a[1].due - b[1].due)
      .map(([w]) => w);
  };
  HY.preview = (c, g) => schedule({ ...c }, g, true);
  function schedule(c, g, dry) {
    // g: 1 again, 2 hard, 3 good, 4 easy
    const now = Date.now();
    let wait;
    if (g === 1) {
      c.lapses += c.reps ? 1 : 0;
      c.reps = 0;
      c.ivl = 0;
      c.ease = Math.max(1.3, c.ease - 0.2);
      wait = MIN;
    } else if (c.reps === 0 && c.ivl === 0) {
      wait = g === 2 ? 6 * MIN : g === 3 ? 10 * MIN : 3 * DAY;
      c.ivl = g === 4 ? 3 : 0.01;
      c.reps = 1;
    } else if (c.ivl < 1) {
      c.ivl = g === 2 ? 1 : g === 3 ? 1 : 4;
      wait = c.ivl * DAY;
      c.reps++;
    } else {
      if (g === 2) c.ease = Math.max(1.3, c.ease - 0.15);
      if (g === 4) c.ease += 0.15;
      c.ivl = Math.max(c.ivl + 1, c.ivl * (g === 2 ? 1.2 : g === 3 ? c.ease : c.ease * 1.3));
      c.ivl = Math.round(c.ivl * (0.95 + Math.random() * 0.1) * 10) / 10;
      wait = c.ivl * DAY;
      c.reps++;
    }
    c.due = now + wait;
    return dry ? wait : c;
  }
  HY.grade = (w, g) => {
    const c = HY.state.cards[w];
    if (!c) return;
    const wasNew = c.reps === 0 && c.ivl === 0;
    schedule(c, g);
    HY.logToday("reviews");
    if (wasNew) HY.logToday("newCards");
    if (c.ivl >= 1) [...w].forEach((ch) => HY.isHan(ch) && (HY.state.knownChars[ch] = 1));
    HY.save();
  };
  HY.fmtWait = (ms) =>
    ms < 3600e3 ? `${Math.max(1, Math.round(ms / MIN))}m` : ms < DAY ? `${Math.round(ms / 3600e3)}h` : ms < 30 * DAY ? `${Math.round(ms / DAY)}d` : `${Math.round(ms / (30 * DAY))}mo`;
  HY.learnedCount = () => Object.values(HY.state.cards).filter((c) => c.ivl >= 1).length;
  // share of running text covered by characters the learner knows
  HY.coverage = () => {
    const known = HY.state.knownChars;
    let pct = 0, prev = 0;
    HY.chars.forEach((x) => {
      const share = x.cum - prev;
      prev = x.cum;
      if (known[x.c]) pct += share;
    });
    return Math.min(100, pct);
  };
  HY.nextNewWords = (n) => {
    const lvl = Math.max(1, HY.state.settings.level || 1);
    const pool = HY.words.filter((x) => !HY.state.cards[x.w]);
    const ranked = pool.sort((a, b) => (a.lvl < lvl) - (b.lvl < lvl) || Math.abs(a.lvl - lvl) - Math.abs(b.lvl - lvl) || a.freq - b.freq);
    // prefer the learner's level, then the levels below it they skipped
    const atLevel = HY.words.filter((x) => !HY.state.cards[x.w] && x.lvl <= lvl).sort((a, b) => a.lvl - b.lvl || a.freq - b.freq);
    return (atLevel.length ? atLevel : ranked).slice(0, n);
  };
  HY.newToday = () => (HY.state.log[HY.today()] || {}).newCards || 0;

  /* ---------- lesson progress ---------- */
  HY.isDone = (id) => !!HY.state.done[id];
  HY.stageProgress = (s) => {
    const d = s.lessons.filter((l) => HY.isDone(l.id)).length;
    return { done: d, total: s.lessons.length, pct: s.lessons.length ? d / s.lessons.length : 0 };
  };
  HY.nextLesson = () => {
    const start = HY.state.settings.level >= 3 ? 3 : HY.state.settings.level >= 1 ? 1 : 0;
    const ordered = HY.sortedStages().filter((s) => s.n !== "C");
    for (const s of ordered.filter((s) => s.n >= start).concat(ordered.filter((s) => s.n < start)))
      for (const l of s.lessons) if (!HY.isDone(l.id)) return l;
    return null;
  };

  /* ---------- icons (inline SVG, stroke style) ---------- */
  const ICONS = {
    sound: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    left: '<path d="M15 18l-6-6 6-6"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    play: '<path d="M7 5l12 7-12 7z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    shuffle: '<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3-1.5 4-3.5M14 9.5c1-1.5 2-2.5 3-2.5h3M18 4l3 3-3 3M18 14l3 3-3 3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    brush: '<path d="M14 4l6 6-9 9H5v-6z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    flame: '<path d="M12 22c4 0 7-2.8 7-7 0-4.5-4-7-5-11-2 2-3 4-3 6-1-1-2-2-2-4-2 2-4 5-4 9 0 4.2 3 7 7 7z"/>',
  };
  HY.icon = (name) => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("class", "icon");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = ICONS[name] || "";
    return s;
  };

  /* ---------- toast ---------- */
  HY.toast = (msg) => {
    const t = HY.h("div", { class: "toast" }, msg);
    document.body.append(t);
    requestAnimationFrame(() => t.classList.add("in"));
    setTimeout(() => {
      t.classList.remove("in");
      setTimeout(() => t.remove(), 300);
    }, 2200);
  };

  /* ---------- routing ---------- */
  HY.go = (route) => {
    if (location.hash !== "#" + route) location.hash = route;
    else HY.render();
  };
  let current = null;
  HY.render = () => {
    const [name, ...args] = (location.hash.slice(1) || "path").split("/").map(decodeURIComponent);
    const view = HY.views[name] || HY.views.path;
    const main = HY.$("#view");
    if (current && current.leave) current.leave();
    if (window.speechSynthesis) speechSynthesis.cancel();
    main.replaceChildren();
    main.className = `view view-${name}`;
    current = view;
    HY.$$(".rail [data-route]").forEach((a) => a.classList.toggle("active", a.dataset.route === (view.nav || name)));
    view.render(main, ...args);
    main.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" });
    HY.updateBadges();
  };
  HY.updateBadges = () => {
    const due = HY.dueCards().length;
    const b = HY.$("#due-badge");
    if (b) {
      b.textContent = due > 99 ? "99+" : due;
      b.hidden = !due;
    }
    const tb = HY.$("#test-badge");
    if (tb && HY.testsDue) {
      const n = HY.testsDue().length;
      tb.textContent = n;
      tb.hidden = !n;
    }
  };
  window.addEventListener("hashchange", HY.render);
  // keyboard: views register HY.keys = fn(e) -> true if handled
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input,textarea,select") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (HY.$(".modal")) {
      if (e.key === "Escape") HY.closeModal();
      else if (HY.modalKeys && HY.modalKeys(e)) e.preventDefault();
      return;
    }
    if (current && current.keys && current.keys(e)) e.preventDefault();
  });

  /* ---------- modal ---------- */
  HY.modal = (content, cls = "") => {
    HY.closeModal();
    const m = HY.h("div", { class: "modal-back", onclick: (e) => e.target === m && HY.closeModal() },
      HY.h("div", { class: `modal ${cls}`, role: "dialog", "aria-modal": "true" },
        HY.h("button", { class: "icon-btn modal-close", type: "button", "aria-label": "Close", onclick: HY.closeModal }, HY.icon("close")),
        content));
    document.body.append(m);
    requestAnimationFrame(() => m.classList.add("in"));
    return m;
  };
  HY.closeModal = () => {
    HY.modalKeys = null;
    HY.$$(".modal-back").forEach((m) => m.remove());
  };

  /* ---------- word detail (shared) ---------- */
  HY.showWord = (w) => {
    const x = HY.word(w);
    if (!x) return;
    const card = HY.card(w);
    const chars = [...w].filter(HY.isHan);
    const body = HY.h("div", { class: "word-detail" },
      HY.h("div", { class: "wd-head" },
        HY.h("div", { class: "wd-han", html: HY.hanHTML(w, x.py), "data-say": w }),
        HY.h("div", {},
          HY.h("div", { class: "wd-py", html: HY.pyHTML(x.py) }),
          HY.h("div", { class: "wd-en" }, x.en),
          HY.h("div", { class: "wd-meta" },
            x.lvl ? HY.h("span", { class: "pill" }, HY.levelName(x.lvl)) : null,
            x.cls ? HY.h("span", { class: "pill ghost" }, `measure: ${[...x.cls].join(" ")}`) : null,
            x.freq && x.freq < 99999 ? HY.h("span", { class: "pill ghost" }, `freq #${x.freq.toLocaleString()}`) : null))),
      HY.h("div", { class: "wd-chars" },
        chars.map((c) => {
          const cx = HY.charMap.get(c);
          return HY.h("button", { class: "wd-char", type: "button", onclick: () => { HY.closeModal(); HY.go(`hanzi/${encodeURIComponent(c)}`); } },
            HY.h("b", {}, c), HY.h("span", {}, cx ? `${cx.py} · ${cx.en.split(" · ")[0]}` : "open in Hanzi"));
        })),
      HY.h("div", { class: "wd-actions" },
        HY.h("button", { class: "btn", type: "button", "data-say": w }, HY.icon("sound"), " Listen"),
        HY.h("button", { class: "btn", type: "button", onclick: () => HY.speakCheck(w, x.py, x.en) }, HY.icon("mic"), " Say it"),
        card
          ? HY.h("span", { class: "muted" }, card.ivl >= 1 ? `In review · next in ${HY.fmtWait(card.due - Date.now())}` : "In review · learning")
          : HY.h("button", { class: "btn primary", type: "button", onclick: (e) => { HY.addCard(w); e.target.replaceWith(HY.h("span", { class: "muted" }, "Added to review")); HY.updateBadges(); } }, HY.icon("plus"), " Add to review")));
    HY.modal(body, "word-modal");
    HY.say(w);
  };
})();
