/*
 * Word links: hover a word in a lyric line to underline what it maps to in the translation
 * (and the other way round). Phrases that were translated loosely or idiomatically get a
 * dotted underline and a popup with both the in-context meaning and a word-for-word gloss.
 *
 * How it works, per line (one request, made directly from the page):
 *   1. Split the original line into words (Intl.Segmenter handles Chinese/Japanese too).
 *      Chinese-style idioms (3+ Han characters in one word) are also split into characters.
 *   2. Send every word as its own row to Google's web translator, which returns a literal
 *      gloss, alternative glosses and romanization for each row.
 *   3. Match glosses against the words of the line's translation, then pair up the leftovers
 *      between matched anchors as phrases.
 *   4. A phrase (or idiom-length word) whose word-for-word gloss barely overlaps its in-context
 *      translation is flagged as idiomatic.
 */
(function (global) {
  "use strict";

  const ENDPOINT = "https://translate.googleapis.com/translate_a/single";
  const MAX_CONCURRENT = 2;

  const STOP_WORDS = new Set((
    "a an the of to in on at by for with and or but nor is are was were be been being am " +
    "it its it's this that these those i me my mine you your yours he him his she her hers " +
    "we us our they them their not no do does did so as if than then there here what who " +
    "whom which when where why how all just very can will would should could shall may might " +
    "must has have had from up out into over about off too also only own same such more most " +
    "some any each other s t re ll ve d m oh yeah"
  ).split(" "));

  // ---------- text helpers ----------

  function normalizeWords(text) {
    return String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter(Boolean);
  }

  function stem(word) {
    if (word.length > 5 && word.endsWith("ing")) return word.slice(0, -3);
    if (word.length > 4 && word.endsWith("ied")) return word.slice(0, -3) + "y";
    if (word.length > 4 && word.endsWith("ed")) return word.slice(0, -2);
    if (word.length > 4 && word.endsWith("es")) return word.slice(0, -2);
    if (word.length > 4 && word.endsWith("ly")) return word.slice(0, -2);
    if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
    return word;
  }

  function wordsMatch(a, b) {
    if (a === b) return true;
    if (stem(a) === stem(b)) return true;
    const shorter = a.length <= b.length ? a : b;
    const longer = a.length <= b.length ? b : a;
    return shorter.length >= 4 && longer.includes(shorter) && (shorter.length / longer.length) >= 0.5;
  }

  function isContent(word) {
    return !STOP_WORDS.has(word);
  }

  function isIdiomLengthHan(text) {
    return /^\p{Script=Han}{3,}$/u.test(text);
  }

  function isLatin(text) {
    return /^[\p{Script=Latin}\p{N}'\u2019-]+$/u.test(text);
  }

  function segmentText(text, lang) {
    const value = String(text || "");
    let segmenter = null;
    try {
      segmenter = new Intl.Segmenter(lang || undefined, { granularity: "word" });
    } catch {
      segmenter = null;
    }

    const segments = [];
    if (segmenter) {
      for (const part of segmenter.segment(value)) {
        segments.push({ text: part.segment, start: part.index, isWord: Boolean(part.isWordLike) });
      }
    } else {
      const re = /[\p{L}\p{N}'\u2019]+|[^\p{L}\p{N}'\u2019]+/gu;
      let match;
      while ((match = re.exec(value))) {
        segments.push({ text: match[0], start: match.index, isWord: /[\p{L}\p{N}]/u.test(match[0]) });
      }
    }
    return segments;
  }

  function bigramText(text, first, second) {
    return String(text).slice(first.start, second.start + second.text.length);
  }

  function googleLanguage(code) {
    const value = String(code || "").trim().toLowerCase();
    if (!value || value === "mixed" || value === "auto") return "auto";
    if (value === "zh" || value === "zh-cn" || value === "zh-hans") return "zh-CN";
    if (value === "zh-tw" || value === "zh-hant") return "zh-TW";
    return value;
  }

  // ---------- gloss lookup ----------

  function parseGlossResponse(data, rowCount) {
    const segments = Array.isArray(data?.[0]) ? data[0] : [];
    const tops = segments
      .filter((segment) => Array.isArray(segment) && typeof segment[0] === "string")
      .map((segment) => segment[0])
      .join("")
      .split("\n")
      .map((text) => text.trim());

    const romanSegment = segments.find((segment) => Array.isArray(segment) && segment[0] == null && typeof segment[3] === "string");
    const romans = romanSegment ? romanSegment[3].split("\n").map((text) => text.trim()) : [];

    const altRows = (Array.isArray(data?.[5]) ? data[5] : [])
      .filter((entry) => Array.isArray(entry) && Array.isArray(entry[2]))
      .map((entry) => entry[2].map((alt) => String(alt?.[0] || "").trim()).filter(Boolean));

    const rows = [];
    for (let i = 0; i < rowCount; i += 1) {
      const candidates = [];
      if (tops.length === rowCount && tops[i]) candidates.push(tops[i]);
      if (altRows.length === rowCount) candidates.push(...altRows[i]);
      rows.push({
        candidates: [...new Set(candidates)],
        roman: romans.length === rowCount ? romans[i] : ""
      });
    }
    return rows;
  }

  // Google sometimes returns a capitalised name ("Tim" for \u6dfb). Prefer a lowercase alternative.
  function pickDisplayGloss(candidates, sourceText) {
    if (!candidates.length) return "";
    const sourceCased = /^\p{Lu}/u.test(sourceText);
    const looksLikeName = (value) => /^\p{Lu}\p{Ll}+$/u.test(value);
    let chosen = candidates[0];
    if (!sourceCased && looksLikeName(chosen)) {
      chosen = candidates.find((value) => !looksLikeName(value)) || chosen;
    }
    if (!sourceCased && /^\p{Lu}\p{Ll}/u.test(chosen)) {
      chosen = chosen.charAt(0).toLowerCase() + chosen.slice(1);
    }
    return chosen;
  }

  async function fetchGlossRows(rows, sourceLanguage, targetLanguage) {
    const url = `${ENDPOINT}?client=gtx&sl=${encodeURIComponent(googleLanguage(sourceLanguage))}` +
      `&tl=${encodeURIComponent(googleLanguage(targetLanguage))}&dt=t&dt=at&dt=rm&q=${encodeURIComponent(rows.join("\n"))}`;
    const response = await fetch(url, { cache: "force-cache" });
    if (!response.ok) throw new Error(`Gloss lookup failed (${response.status})`);
    return parseGlossResponse(await response.json(), rows.length);
  }

  // ---------- alignment ----------

  function computeAlignment(sourceText, translationText, sourceLanguage, targetLanguage, glossRows, rowIndexByText) {
    const srcSegments = segmentText(sourceText, sourceLanguage === "auto" ? "" : sourceLanguage);
    const tgtSegments = segmentText(translationText, targetLanguage);

    const srcWords = [];
    srcSegments.forEach((segment, segIndex) => {
      if (!segment.isWord) return;
      const row = glossRows[rowIndexByText.get(segment.text)] || { candidates: [], roman: "" };
      const candidateWords = new Set();
      row.candidates.forEach((candidate) => normalizeWords(candidate).forEach((word) => candidateWords.add(word)));
      let charRows = null;
      if (isIdiomLengthHan(segment.text)) {
        charRows = [...segment.text].map((char) => glossRows[rowIndexByText.get(char)] || { candidates: [], roman: "" });
      }
      srcWords.push({
        segIndex,
        text: segment.text,
        candidates: row.candidates,
        candidateWords: [...candidateWords],
        gloss: pickDisplayGloss(row.candidates, segment.text),
        roman: row.roman,
        charRows
      });
    });

    const tgtWords = [];
    tgtSegments.forEach((segment, segIndex) => {
      if (!segment.isWord) return;
      tgtWords.push({ segIndex, text: segment.text, words: normalizeWords(segment.text) });
    });

    if (!srcWords.length || !tgtWords.length) return null;

    const relPos = (index, count) => (count <= 1 ? 0.5 : index / (count - 1));
    const targetOwner = new Array(tgtWords.length).fill(-1);
    const targetScore = new Array(tgtWords.length).fill(-1);

    // Pass 1: content words.
    srcWords.forEach((src, s) => {
      const content = src.candidateWords.filter(isContent);
      if (!content.length) return;
      tgtWords.forEach((tgt, t) => {
        const tgtContent = tgt.words.filter(isContent);
        let hits = 0;
        tgtContent.forEach((word) => {
          if (content.some((candidate) => wordsMatch(candidate, word))) hits += 1;
        });
        if (!hits) return;
        const closeness = 1 - Math.abs(relPos(s, srcWords.length) - relPos(t, tgtWords.length));
        const score = hits + (closeness * 0.5);
        if (score > targetScore[t]) {
          targetScore[t] = score;
          targetOwner[t] = s;
        }
      });
    });

    // Pass 2: small words ("you", "with") for sources still unmatched, nearest position only.
    const linkedSources = new Set(targetOwner.filter((owner) => owner >= 0));
    srcWords.forEach((src, s) => {
      if (linkedSources.has(s)) return;
      const smallWords = src.candidateWords.filter((word) => !isContent(word));
      if (!smallWords.length) return;
      let best = -1;
      let bestDistance = 0.4;
      tgtWords.forEach((tgt, t) => {
        if (targetOwner[t] >= 0) return;
        if (!tgt.words.some((word) => smallWords.includes(word))) return;
        const distance = Math.abs(relPos(s, srcWords.length) - relPos(t, tgtWords.length));
        if (distance <= bestDistance) {
          best = t;
          bestDistance = distance;
        }
      });
      if (best >= 0) {
        targetOwner[best] = s;
        linkedSources.add(s);
      }
    });

    // Pass 3: adjacent word pairs. Link a pair to a target word its own gloss matches when the
    // single words could not ("otra vez" -> "again"), or pull an unlinked neighbour into an
    // existing match ("esta" joins "noche" -> "tonight").
    const extraLinks = [];
    for (let i = 0; i + 1 < srcWords.length; i += 1) {
      const first = srcSegments[srcWords[i].segIndex];
      const second = srcSegments[srcWords[i + 1].segIndex];
      const rowIndex = rowIndexByText.get(bigramText(sourceText, first, second));
      const row = rowIndex == null ? null : glossRows[rowIndex];
      if (!row) continue;
      const content = [...new Set(row.candidates.flatMap(normalizeWords))].filter(isContent);
      if (!content.length) continue;
      tgtWords.forEach((tgt, t) => {
        if (!tgt.words.filter(isContent).some((word) => content.some((candidate) => wordsMatch(candidate, word)))) return;
        const owner = targetOwner[t];
        if (owner < 0 && !linkedSources.has(i) && !linkedSources.has(i + 1)) {
          targetOwner[t] = i;
          extraLinks.push([i + 1, t]);
          linkedSources.add(i);
          linkedSources.add(i + 1);
        } else if (owner === i && !linkedSources.has(i + 1)) {
          extraLinks.push([i + 1, t]);
          linkedSources.add(i + 1);
        } else if (owner === i + 1 && !linkedSources.has(i)) {
          extraLinks.push([i, t]);
          linkedSources.add(i);
        }
      });
    }

    // Union-find over "s<i>" / "t<j>" nodes.
    const parent = new Map();
    const find = (node) => {
      if (!parent.has(node)) parent.set(node, node);
      let root = node;
      while (parent.get(root) !== root) root = parent.get(root);
      parent.set(node, root);
      return root;
    };
    const union = (a, b) => parent.set(find(a), find(b));

    const targetsBySource = srcWords.map(() => []);
    targetOwner.forEach((owner, t) => {
      if (owner >= 0) {
        targetsBySource[owner].push(t);
        union(`s${owner}`, `t${t}`);
      }
    });
    extraLinks.forEach(([source, t]) => {
      targetsBySource[source].push(t);
      union(`s${source}`, `t${t}`);
    });

    // Pair up runs of unmatched source words with unmatched target words between the anchors.
    const phraseRoots = new Set();
    let s = 0;
    while (s < srcWords.length) {
      if (targetsBySource[s].length) {
        s += 1;
        continue;
      }
      const runStart = s;
      while (s < srcWords.length && !targetsBySource[s].length) s += 1;
      const runEnd = s - 1;

      let prevMax = -1;
      for (let p = runStart - 1; p >= 0; p -= 1) {
        if (targetsBySource[p].length) {
          prevMax = Math.max(...targetsBySource[p]);
          break;
        }
      }
      let nextMin = tgtWords.length;
      for (let n = runEnd + 1; n < srcWords.length; n += 1) {
        if (targetsBySource[n].length) {
          nextMin = Math.min(...targetsBySource[n]);
          break;
        }
      }

      const region = [];
      for (let t = prevMax + 1; t < nextMin; t += 1) {
        if (targetOwner[t] < 0) region.push(t);
      }
      if (!region.length) continue;

      for (let r = runStart; r <= runEnd; r += 1) union(`s${r}`, `s${runStart}`);
      region.forEach((t) => {
        union(`t${t}`, `s${runStart}`);
        targetOwner[t] = runStart;
      });
      phraseRoots.add(find(`s${runStart}`));
    }

    // Build groups.
    const groups = new Map();
    const groupFor = (node) => {
      const root = find(node);
      if (!groups.has(root)) groups.set(root, { id: groups.size, src: [], tgt: [] });
      return groups.get(root);
    };
    srcWords.forEach((src, i) => {
      if (parent.has(`s${i}`)) groupFor(`s${i}`).src.push(i);
    });
    tgtWords.forEach((tgt, j) => {
      if (parent.has(`t${j}`)) groupFor(`t${j}`).tgt.push(j);
    });

    const spanText = (text, segments, first, last) => text.slice(
      segments[first].start,
      segments[last].start + segments[last].text.length
    );

    const result = {
      source: srcSegments.map((segment) => ({ text: segment.text, group: null })),
      target: tgtSegments.map((segment) => ({ text: segment.text, group: null })),
      groups: [],
      words: {}
    };

    groups.forEach((group) => {
      if (!group.src.length || !group.tgt.length) return;
      group.src.sort((a, b) => a - b);
      group.tgt.sort((a, b) => a - b);
      const srcFirst = srcWords[group.src[0]].segIndex;
      const srcLast = srcWords[group.src[group.src.length - 1]].segIndex;
      const tgtFirst = tgtWords[group.tgt[0]].segIndex;
      const tgtLast = tgtWords[group.tgt[group.tgt.length - 1]].segIndex;

      const literalParts = [];
      const romanParts = [];
      group.src.forEach((i) => {
        const word = srcWords[i];
        // Use the next word's pair gloss to pick the right sense ("el pelo" -> "the hair" => "the", not "he").
        let pairGloss = "";
        if (i + 1 < srcWords.length) {
          const pairRow = glossRows[rowIndexByText.get(bigramText(sourceText, srcSegments[word.segIndex], srcSegments[srcWords[i + 1].segIndex]))];
          pairGloss = normalizeWords(pairRow?.candidates?.[0] || "")[0] || "";
        }
        const pairSense = pairGloss ? word.candidates.find((candidate) => normalizeWords(candidate)[0] === pairGloss) : "";
        if (pairSense && !word.charRows) {
          literalParts.push(pickDisplayGloss([pairSense], word.text));
          if (word.roman) romanParts.push(word.roman);
        } else if (word.charRows) {
          [...word.text].forEach((char, c) => {
            literalParts.push(pickDisplayGloss(word.charRows[c].candidates, char) || char);
            if (word.charRows[c].roman) romanParts.push(word.charRows[c].roman);
          });
        } else {
          literalParts.push(word.gloss || word.text);
          if (word.roman) romanParts.push(word.roman);
        }
      });

      const contextText = spanText(translationText, tgtSegments, tgtFirst, tgtLast);
      const literalWords = normalizeWords(literalParts.join(" ")).filter(isContent);
      const contextWords = normalizeWords(contextText).filter(isContent);
      const shared = contextWords.filter((word) => literalWords.some((literal) => wordsMatch(literal, word))).length;
      const overlap = contextWords.length ? shared / contextWords.length : 1;
      const multiWord = group.src.length >= 2 || group.src.some((i) => srcWords[i].charRows);
      const idiom = multiWord && contextWords.length > 0 && overlap < 0.34;

      const id = result.groups.length;
      const sourceSnippet = spanText(sourceText, srcSegments, srcFirst, srcLast);
      result.groups.push({
        id,
        idiom,
        phrase: phraseRoots.has(find(`s${group.src[0]}`)),
        sourceText: sourceSnippet,
        contextText,
        literal: literalParts.join(" \u00b7 "),
        roman: romanParts.join(" ").toLowerCase()
      });
      group.src.forEach((i) => {
        result.source[srcWords[i].segIndex].group = id;
      });
      group.tgt.forEach((j) => {
        result.target[tgtWords[j].segIndex].group = id;
      });
    });

    // Per-word info for the small romanization tooltip on non-Latin words.
    srcWords.forEach((word) => {
      result.words[word.segIndex] = { gloss: word.gloss, roman: (word.roman || "").toLowerCase(), latin: isLatin(word.text) };
    });

    return result;
  }

  // ---------- public API ----------

  function createWordLinks() {
    const results = new Map();
    const pending = new Map();
    const queue = [];
    let active = 0;

    const keyFor = (line, sourceLanguage, targetLanguage) =>
      `${googleLanguage(sourceLanguage)}|${googleLanguage(targetLanguage)}|${line.text}|${line.translation}`;

    async function compute(line, sourceLanguage, targetLanguage) {
      const segments = segmentText(line.text, googleLanguage(sourceLanguage) === "auto" ? "" : sourceLanguage);
      const rows = [];
      const rowIndexByText = new Map();
      const addRow = (text) => {
        if (!rowIndexByText.has(text)) {
          rowIndexByText.set(text, rows.length);
          rows.push(text);
        }
      };
      const wordSegments = segments.filter((segment) => segment.isWord);
      wordSegments.forEach((segment) => {
        addRow(segment.text);
        if (isIdiomLengthHan(segment.text)) [...segment.text].forEach(addRow);
      });
      // Adjacent pairs catch two-word expressions ("otra vez" -> "again", "esta noche" -> "tonight").
      if (wordSegments.length <= 16) {
        for (let i = 0; i + 1 < wordSegments.length; i += 1) {
          addRow(bigramText(line.text, wordSegments[i], wordSegments[i + 1]));
        }
      }
      if (!rows.length) return null;

      const glossRows = await fetchGlossRows(rows, sourceLanguage, targetLanguage);
      return computeAlignment(line.text, line.translation, googleLanguage(sourceLanguage), targetLanguage, glossRows, rowIndexByText);
    }

    function pump() {
      while (active < MAX_CONCURRENT && queue.length) {
        const job = queue.shift();
        active += 1;
        compute(job.line, job.sourceLanguage, job.targetLanguage)
          .then((value) => {
            results.set(job.key, value);
            job.resolve(value);
          })
          .catch(() => {
            results.set(job.key, null);
            job.resolve(null);
          })
          .finally(() => {
            pending.delete(job.key);
            active -= 1;
            pump();
          });
      }
    }

    function request(line, sourceLanguage, targetLanguage, options = {}) {
      if (!line?.text || !line?.translation) return Promise.resolve(null);
      const key = keyFor(line, sourceLanguage, targetLanguage);
      if (results.has(key)) return Promise.resolve(results.get(key));
      if (pending.has(key)) {
        if (options.urgent) {
          const index = queue.findIndex((job) => job.key === key);
          if (index > 0) queue.unshift(...queue.splice(index, 1));
        }
        return pending.get(key);
      }
      let resolve;
      const promise = new Promise((done) => { resolve = done; });
      const job = { key, line, sourceLanguage, targetLanguage, resolve };
      if (options.urgent) queue.unshift(job);
      else queue.push(job);
      pending.set(key, promise);
      pump();
      return promise;
    }

    function peek(line, sourceLanguage, targetLanguage) {
      if (!line?.text || !line?.translation) return null;
      return results.get(keyFor(line, sourceLanguage, targetLanguage)) || null;
    }

    return { request, peek };
  }

  global.DualLyricsWordLinks = {
    createWordLinks,
    // Exposed for testing.
    _internal: { computeAlignment, parseGlossResponse, segmentText, pickDisplayGloss, wordsMatch }
  };
})(typeof window !== "undefined" ? window : globalThis);
