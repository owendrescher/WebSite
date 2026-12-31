/*
 * Fast lyric pipeline, run in the page.
 *
 *   findLyrics(track)        Searches LRCLIB with several requests in parallel (exact match,
 *                            with/without album, title+artist search, title-only search) and
 *                            picks the best result by title, artist (compared after transliterating
 *                            Cyrillic/Greek) and track length. Prefers synced lyrics. Returns as
 *                            soon as an exact synced match arrives.
 *   translateLines(texts)    Translates and romanizes a whole song in a few parallel Google
 *                            requests (lines sent together, one per row), retrying failures and
 *                            falling back to line-by-line for any batch that comes back misaligned.
 *   findArtwork(track)       Album art from Apple's search when Spotify gives none.
 *
 * The local server stays as a backup source (it also tries lyrics.ovh, Shazam and Genius).
 */
(function (global) {
  "use strict";

  const LRCLIB = "https://lrclib.net/api";
  const GOOGLE = "https://translate.googleapis.com/translate_a/single";
  const REQUEST_TIMEOUT_MS = 8000;
  const BATCH_MAX_LINES = 25;
  const BATCH_MAX_ENCODED = 3800;
  const MAX_SNIPPETS = 40; // lines sent again on their own, per song
  const MAX_PARALLEL = 4;

  // ---------- small helpers ----------

  function fetchWithTimeout(url, timeoutMs = REQUEST_TIMEOUT_MS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return fetch(url, { signal: controller.signal, cache: "no-store" }).finally(() => clearTimeout(timer));
  }

  async function fetchJson(url, timeoutMs) {
    const response = await fetchWithTimeout(url, timeoutMs);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  async function withRetry(task, attempts = 2, delayMs = 400) {
    let lastError;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        return await task();
      } catch (error) {
        lastError = error;
        if (attempt + 1 < attempts) await new Promise((done) => setTimeout(done, delayMs * (attempt + 1)));
      }
    }
    throw lastError;
  }

  async function mapLimited(items, limit, worker) {
    const results = new Array(items.length);
    let next = 0;
    const runners = new Array(Math.min(limit, items.length)).fill(0).map(async () => {
      while (next < items.length) {
        const index = next;
        next += 1;
        results[index] = await worker(items[index], index);
      }
    });
    await Promise.all(runners);
    return results;
  }

  // ---------- name matching (mirrors the server's loose matching) ----------

  const CYRILLIC = ["a", "b", "v", "g", "d", "e", "zh", "z", "i", "y", "k", "l", "m", "n", "o", "p", "r", "s", "t", "u", "f", "kh", "ts", "ch", "sh", "shch", "", "y", "", "e", "yu", "ya"];
  const GREEK = ["a", "v", "g", "d", "e", "z", "i", "th", "i", "k", "l", "m", "n", "x", "o", "p", "r", "s", "s", "t", "y", "f", "ch", "ps", "o"];
  const TITLE_NOISE = [
    /\s*-\s*(single version|album version|radio edit|edit|remaster(ed)?(\s+\d{4})?|mono|stereo|live|acoustic|demo|version)\s*$/i,
    /\s*[([](single version|album version|radio edit|edit|remaster(ed)?(\s+\d{4})?|mono|stereo|live|acoustic|demo|version)[)\]]\s*$/i,
    /\s+(feat|ft)\.?\s.*$/i
  ];

  function looseKey(text) {
    const value = String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    let out = "";
    for (const ch of value) {
      const code = ch.charCodeAt(0);
      if (code >= 0x430 && code <= 0x44f) out += CYRILLIC[code - 0x430];
      else if (code === 0x451) out += "e";
      else if (code === 0x454) out += "ye";
      else if (code === 0x456) out += "i";
      else if (code === 0x457) out += "yi";
      else if (code === 0x45e) out += "u";
      else if (code === 0x491) out += "g";
      else if (code >= 0x3b1 && code <= 0x3c9) out += GREEK[code - 0x3b1];
      else if (/[\p{L}\p{N}]/u.test(ch)) out += ch;
      else out += " ";
    }
    return out.replace(/\s+/g, " ").trim();
  }

  function similarity(left, right) {
    const a = String(left).replace(/\s/g, "");
    const b = String(right).replace(/\s/g, "");
    if (!a || !b) return 0;
    if (a === b) return 1;
    let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i += 1) {
      const current = [i];
      for (let j = 1; j <= b.length; j += 1) {
        current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      previous = current;
    }
    return 1 - (previous[b.length] / Math.max(a.length, b.length));
  }

  function artistScore(wanted, candidate) {
    const w = looseKey(wanted);
    const c = looseKey(candidate);
    if (!w || !c) return 0;
    let best = similarity(w, c);
    const wantedTokens = w.split(" ").filter((t) => t.length > 1);
    const candidateTokens = c.split(" ").filter((t) => t.length > 1);
    if (wantedTokens.length && candidateTokens.length) {
      const hits = wantedTokens.filter((t) => candidateTokens.some((o) => similarity(t, o) >= 0.8)).length;
      best = Math.max(best, hits / wantedTokens.length);
    }
    return best;
  }

  function titleVariants(title) {
    const base = String(title || "").trim();
    let cleaned = base;
    TITLE_NOISE.forEach((pattern) => { cleaned = cleaned.replace(pattern, "").trim(); });
    const parenStripped = cleaned.replace(/\s*[([].*?[)\]]/g, "").trim();
    return [...new Set([base, cleaned, parenStripped].filter(Boolean))];
  }

  function titleScore(variants, candidate) {
    const c = looseKey(candidate);
    if (!c) return 0;
    let best = 0;
    for (const variant of variants) {
      const k = looseKey(variant);
      if (!k) continue;
      if (k === c) return 1;
      let score = 0;
      if (Math.min(k.length, c.length) >= 3 && (c.includes(k) || k.includes(c))) score = 0.7;
      const sim = similarity(k, c);
      if (sim >= 0.85) score = Math.max(score, sim * 0.9);
      best = Math.max(best, score);
    }
    return best;
  }

  // ---------- LRC parsing ----------

  const TIME_TAG = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

  function parseLrc(text) {
    const entries = [];
    String(text || "").split(/\r?\n/).forEach((raw) => {
      const tags = [...raw.matchAll(TIME_TAG)];
      if (!tags.length) return;
      const lineText = raw.replace(TIME_TAG, "").trim();
      if (!lineText) return;
      tags.forEach((tag) => {
        const fraction = tag[3] || "";
        const ms = fraction.length === 1 ? Number(fraction) * 100 : fraction.length === 2 ? Number(fraction) * 10 : Number(fraction.slice(0, 3) || 0);
        entries.push({ timestampMs: (Number(tag[1]) * 60000) + (Number(tag[2]) * 1000) + ms, text: lineText });
      });
    });
    return entries.sort((a, b) => a.timestampMs - b.timestampMs);
  }

  function parsePlain(text) {
    return String(text || "").split(/\r?\n/).map((line) => line.replace(TIME_TAG, "").trim()).filter(Boolean);
  }

  // ---------- lyrics search ----------

  /** Some uploads carry their own translation: a second line at the same time as each first one. */
  function isDoubled(lrc) {
    const times = String(lrc || "").match(/^\[\d+:[^\]]+\](?=\s*\S)/gm) || [];
    return times.length > 8 && new Set(times).size < times.length * 0.75;
  }

  function scoreCandidate(item, variants, artist, durationSec) {
    if (!item || typeof item !== "object" || item.instrumental) return null;
    let synced = String(item.syncedLyrics || "");
    const plain = String(item.plainLyrics || "");
    if (!synced.trim() && !plain.trim()) return null;

    const t = titleScore(variants, item.trackName);
    if (t < 0.7) return null;
    const a = artistScore(artist, item.artistName);
    let d = 0;
    if (durationSec > 0 && Number(item.duration) > 0) {
      const delta = Math.abs(Number(item.duration) - durationSec);
      d = delta <= 2 ? 1 : delta <= 5 ? 0.7 : delta <= 10 ? 0.3 : delta > 20 ? -1 : 0;
    }
    if (a < 0.8 && d < 0.7) return null;

    // A very different length is a different cut: its timing would be wrong, so use the words only.
    if (d < 0 && synced.trim()) synced = "";
    const hasSynced = Boolean(synced.trim());
    const score = (t * 40) + (a * 30) + (d * 30) + (hasSynced ? 10 : 0) - (d < 0 ? 10 : 0) - (isDoubled(synced) ? 25 : 0);
    return { score, hasSynced, item: { ...item, syncedLyrics: synced } };
  }

  async function findLyrics(track) {
    const title = String(track?.title || "").trim();
    const artist = String(track?.artist || "").trim();
    const album = String(track?.album || "").trim();
    const durationSec = Math.round(Number(track?.endTimeMs || 0) / 1000);
    if (!title) return null;

    const variants = titleVariants(title);
    const mainTitle = variants[variants.length - 1];
    const qs = (params) => Object.entries(params)
      .filter(([, value]) => value !== "" && value != null && value !== 0)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join("&");

    const exactRequests = [];
    if (artist) {
      exactRequests.push(`${LRCLIB}/get?${qs({ track_name: title, artist_name: artist, album_name: album, duration: durationSec })}`);
      exactRequests.push(`${LRCLIB}/get?${qs({ track_name: title, artist_name: artist, duration: durationSec })}`);
      if (mainTitle !== title) exactRequests.push(`${LRCLIB}/get?${qs({ track_name: mainTitle, artist_name: artist, duration: durationSec })}`);
    }
    const searchRequests = [
      artist ? `${LRCLIB}/search?${qs({ track_name: mainTitle, artist_name: artist })}` : "",
      artist ? `${LRCLIB}/search?${qs({ q: `${mainTitle} ${artist}` })}` : "",
      `${LRCLIB}/search?${qs({ q: mainTitle })}`
    ].filter(Boolean);

    let best = null;
    const consider = (items) => {
      (Array.isArray(items) ? items : items ? [items] : []).forEach((item) => {
        const scored = scoreCandidate(item, variants, artist, durationSec);
        if (scored && (!best || scored.score > best.score)) best = scored;
      });
    };
    const run = (url) => withRetry(() => fetchJson(url)).then(consider).catch(() => {});

    // Exact lookups first (they are usually enough); searches start at the same time.
    const exactDone = Promise.all(exactRequests.map(run));
    const searchDone = Promise.all(searchRequests.map(run));
    await exactDone;
    if (!(best && best.hasSynced && best.score >= 90)) await searchDone;
    if (!best) return null;

    const synced = parseLrc(best.item.syncedLyrics);
    const plain = parsePlain(best.item.plainLyrics || best.item.syncedLyrics);
    if (!synced.length && !plain.length) return null;
    return {
      mode: synced.length ? "synced" : "plain",
      synced,
      plain: synced.length ? [] : plain,
      provider: "lrclib",
      match: { title: best.item.trackName, artist: best.item.artistName, duration: best.item.duration }
    };
  }

  // ---------- translation + romanization ----------

  function scriptLanguage(text) {
    const value = String(text || "");
    if (/[\u3040-\u30ff]/.test(value)) return "ja";
    if (/[\uac00-\ud7af\u1100-\u11ff]/.test(value)) return "ko";
    if (/[\u3400-\u9fff]/.test(value)) return "zh";
    if (/[\u0400-\u04ff]/.test(value)) return "ru";
    if (/[\u0370-\u03ff]/.test(value)) return "el";
    if (/[\u0600-\u06ff]/.test(value)) return "ar";
    if (/[\u0590-\u05ff]/.test(value)) return "he";
    if (/[\u0e00-\u0e7f]/.test(value)) return "th";
    return "";
  }

  function normalizeForCompare(text) {
    return String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  }

  function parseGoogle(data, rowCount) {
    const segments = Array.isArray(data?.[0]) ? data[0] : [];
    const tops = segments.filter((s) => Array.isArray(s) && typeof s[0] === "string").map((s) => s[0]).join("");
    const romans = segments.filter((s) => Array.isArray(s) && s[0] == null && typeof s[3] === "string").map((s) => s[3]).join("");
    const topRows = tops.split("\n").map((row) => row.trim());
    const romanRows = romans ? romans.split("\n").map((row) => row.trim()) : [];
    if (rowCount === 1) {
      return { ok: true, language: String(data?.[2] || ""), confidence: Number(data?.[6]) || 0, rows: [tops.trim()], romans: [romans.replace(/\s+/g, " ").trim()] };
    }
    return {
      ok: topRows.length === rowCount,
      language: String(data?.[2] || ""),
      rows: topRows,
      romans: romanRows.length === rowCount ? romanRows : []
    };
  }

  // Google guesses one language for a whole request, so in a mostly English song it hands back a
  // Japanese or Spanish line untouched. These find such lines, to be sent again on their own.
  const LATIN_HINTS = {
    es: "que el los las una por para con pero mi tu te yo es esta estoy eres quiero amor corazon vida noche mas como cuando donde porque siempre nunca todo nada muy mucho bien asi aqui dame dime vamos ven baila mami papi gracias hola adios soy tengo tiene quien si ya sin sobre mañana nena loco loca besos hermana hermano",
    fr: "je tu il elle nous vous les des une du est suis sont pas ne que qui mon ma mes ton ta tes avec pour dans sur mais ou amour coeur vie nuit jour toujours jamais rien tout bien c'est j'ai t'es t'aime m'appelle voulez veux moi toi oui merci bonjour monsieur mademoiselle cherie sais aime encore",
    de: "ich du er sie wir ihr das der die ein eine ist bin bist sind nicht kein und mit fur auf aber mein dein liebe herz leben nacht immer nie alles nichts dich mich dir mir was wenn wie ja nein heute danke",
    it: "che il lo gli una per con ma mi ti io sono sei e non piu come quando dove perche sempre mai tutto niente molto bene amore cuore vita notte mio tuo mia tua ciao grazie voglio della nel bella bello volare andiamo",
    pt: "que o os as uma por para com mas meu minha voce eu nao e esta estou quero amor coracao vida noite mais como quando onde porque sempre nunca tudo nada muito bem aqui obrigado saudade menina gente sou tem",
    en: "the and you i i'm you're it's don't can't my your me we is are was of to in on for with that this what when love like know just but not all be have do so if out up down"
  };
  const HINT_SETS = Object.entries(LATIN_HINTS).map(([code, words]) => [code, new Set(words.split(" "))]);
  const VOCABLE = /^(?:l+a+h*|n+a+h*|o+h*|a+h*|u+h*|h+m*|m+|y+e+a*h*|h+e+y+|w+h*o+a*h*|d+a+|d+o+|b+a+|sh+a+|ay+|eh+|ooh+|woo+|ha+)$/;
  const wordsOf = (text) => String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'").match(/[\p{L}']+/gu) || [];

  // { language, sure } for a line in the Latin alphabet. "sure" means worth asking for by name.
  function latinHint(text, targetBase) {
    const words = wordsOf(text).filter((word) => !VOCABLE.test(word));
    if (new Set(words).size < 2) return null; // "la la la", a name, a single word
    const counts = HINT_SETS.map(([code, set]) => [code, words.filter((word) => set.has(word)).length]);
    const own = counts.find(([code]) => code === targetBase)?.[1] ?? 0;
    const [language, hits] = counts.filter(([code]) => code !== targetBase).sort((a, b) => b[1] - a[1])[0];
    const accents = /[àâçéèêëîïôûùüñáíóúöäßãõ¿¡]/i.test(text);
    if (hits >= 2 && (hits > own || accents)) return { language, sure: true };
    // Nothing recognisable from the listener's language: let Google say what it is.
    if (!own && (hits || accents || words.length >= 3)) return { language: "auto", sure: false };
    return null;
  }

  async function googleTranslate(lines, targetLanguage, sourceLanguage = "auto") {
    const url = `${GOOGLE}?client=gtx&sl=${encodeURIComponent(sourceLanguage)}&tl=${encodeURIComponent(targetLanguage)}&dt=t&dt=rm&q=${encodeURIComponent(lines.join("\n"))}`;
    const data = await withRetry(async () => {
      const response = await fetchWithTimeout(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }, 3, 500);
    return parseGoogle(data, lines.length);
  }

  function makeBatches(texts) {
    const batches = [];
    let current = [];
    let size = 0;
    texts.forEach((text, index) => {
      const encoded = encodeURIComponent(text).length + 3;
      if (current.length && (current.length >= BATCH_MAX_LINES || size + encoded > BATCH_MAX_ENCODED)) {
        batches.push(current);
        current = [];
        size = 0;
      }
      current.push(index);
      size += encoded;
    });
    if (current.length) batches.push(current);
    return batches;
  }

  /**
   * Returns one entry per input line: { translation, phonetic, sourceLanguage }.
   * needsRomanization(text) decides which lines keep a romanization.
   */
  async function translateLines(texts, targetLanguage, needsRomanization) {
    const target = String(targetLanguage || "en");
    const targetBase = target.toLowerCase().split("-")[0];
    const results = texts.map(() => ({ translation: "", phonetic: "", sourceLanguage: "" }));

    // Duplicate lines (choruses) are translated once.
    const unique = [...new Set(texts)];
    const byText = new Map();

    const store = (text, translation, roman, language) => {
      const detected = String(language || "").toLowerCase().split("-")[0];
      const same = !translation || normalizeForCompare(translation) === normalizeForCompare(text);
      // Google's language guess is unreliable for multi-line requests (it called Chinese lyrics
      // "English"), so the writing system wins. Unknown stays "" and the page then shows the
      // translation whenever it differs from the original.
      const script = scriptLanguage(text);
      let sourceLanguage = "";
      if (same) sourceLanguage = targetBase;
      else if (script) sourceLanguage = script;
      else if (detected && detected !== targetBase) sourceLanguage = detected;
      byText.set(text, {
        translation: translation || "",
        phonetic: needsRomanization(text) ? (roman || "") : "",
        sourceLanguage
      });
    };

    const batches = makeBatches(unique);
    await mapLimited(batches, MAX_PARALLEL, async (batch) => {
      const lines = batch.map((index) => unique[index]);
      try {
        const result = await googleTranslate(lines, target);
        if (result.ok) {
          lines.forEach((text, i) => store(text, result.rows[i], result.romans[i], result.language));
          return;
        }
      } catch {
        // fall through to line-by-line
      }
      await mapLimited(lines, MAX_PARALLEL, async (text) => {
        try {
          const single = await googleTranslate([text], target);
          store(text, single.rows[0], single.romans[0], single.language);
        } catch {
          // leave this line untranslated
        }
      });
    });

    // Lines that came back unchanged but are in another language: once more, one at a time.
    const kana = unique.some((text) => scriptLanguage(text) === "ja");
    const snippets = unique.map((text) => {
      const got = byText.get(text);
      const plain = normalizeForCompare(text);
      const answer = normalizeForCompare(got?.translation);
      if (!plain || (answer && answer !== plain && answer !== normalizeForCompare(got.phonetic))) return null;
      const script = scriptLanguage(text);
      if (script) {
        const language = script === "zh" && kana ? "ja" : script;
        return language === targetBase ? null : { text, language, sure: true };
      }
      const hint = latinHint(text, targetBase);
      return hint && { text, ...hint };
    }).filter(Boolean).sort((a, b) => b.sure - a.sure).slice(0, MAX_SNIPPETS);

    await mapLimited(snippets, MAX_PARALLEL, async ({ text, language, sure }) => {
      try {
        const single = await googleTranslate([text], target, language);
        const found = String(single.language || "").toLowerCase().split("-")[0];
        if (!sure && (found === targetBase || single.confidence < 0.6)) return;
        const answer = normalizeForCompare(single.rows[0]);
        if (!answer || answer === normalizeForCompare(text)) return;
        store(text, single.rows[0], single.romans[0] || byText.get(text)?.phonetic, sure ? language : found);
      } catch {
        // leave this line untranslated
      }
    });

    texts.forEach((text, index) => {
      if (byText.has(text)) results[index] = byText.get(text);
    });
    return results;
  }

  // ---------- artwork ----------

  async function findArtwork(track) {
    const term = `${track?.artist || ""} ${track?.title || ""}`.trim();
    if (!term) return "";
    try {
      const data = await fetchJson(`https://itunes.apple.com/search?entity=song&limit=5&term=${encodeURIComponent(term)}`, 5000);
      const items = Array.isArray(data?.results) ? data.results : [];
      const variants = titleVariants(track.title);
      // Only use a result that is really this song: a wrong cover is worse than none.
      const match = items.find((item) => titleScore(variants, item.trackName) >= 0.7 &&
        (!track.artist || artistScore(track.artist, item.artistName) >= 0.6));
      return match?.artworkUrl100 ? String(match.artworkUrl100).replace(/\/100x100bb\./, "/600x600bb.") : "";
    } catch {
      return "";
    }
  }

  global.DualLyricsPipeline = {
    findLyrics,
    translateLines,
    findArtwork,
    _internal: { isDoubled, parseLrc, scoreCandidate, titleVariants, looseKey, artistScore, titleScore, parseGoogle, makeBatches, latinHint }
  };
})(typeof window !== "undefined" ? window : globalThis);
