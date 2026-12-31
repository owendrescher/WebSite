/*
 * Local romanization, used only as a safety net when a line arrives without pronunciation
 * (e.g. a failed request). Covers Cyrillic, Greek, Korean (Hangul) and Japanese kana.
 * Chinese characters and kanji can't be done locally; for those the page asks Google.
 */
(function (global) {
  "use strict";

  const NEEDS = /[\u0370-\u03ff\u0400-\u04ff\u0590-\u05ff\u0600-\u06ff\u0e00-\u0e7f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
  const CYRILLIC = ["a", "b", "v", "g", "d", "e", "zh", "z", "i", "y", "k", "l", "m", "n", "o", "p", "r", "s", "t", "u", "f", "kh", "ts", "ch", "sh", "shch", "", "y", "", "e", "yu", "ya"];
  const CYRILLIC_EXTRA = { "\u0451": "yo", "\u0454": "ye", "\u0456": "i", "\u0457": "yi", "\u045e": "u", "\u0491": "g" };
  const GREEK = ["a", "v", "g", "d", "e", "z", "i", "th", "i", "k", "l", "m", "n", "x", "o", "p", "r", "s", "s", "t", "y", "f", "ch", "ps", "o"];
  const GREEK_ACCENTED = { "\u03ac": "a", "\u03ad": "e", "\u03ae": "i", "\u03af": "i", "\u03cc": "o", "\u03cd": "y", "\u03ce": "o", "\u03b0": "y", "\u0390": "i" };
  const KANA = {"\u3042": "a", "\u3044": "i", "\u3046": "u", "\u3048": "e", "\u304a": "o", "\u304b": "ka", "\u304d": "ki", "\u304f": "ku", "\u3051": "ke", "\u3053": "ko", "\u304c": "ga", "\u304e": "gi", "\u3050": "gu", "\u3052": "ge", "\u3054": "go", "\u3055": "sa", "\u3057": "shi", "\u3059": "su", "\u305b": "se", "\u305d": "so", "\u3056": "za", "\u3058": "ji", "\u305a": "zu", "\u305c": "ze", "\u305e": "zo", "\u305f": "ta", "\u3061": "chi", "\u3064": "tsu", "\u3066": "te", "\u3068": "to", "\u3060": "da", "\u3062": "ji", "\u3065": "zu", "\u3067": "de", "\u3069": "do", "\u306a": "na", "\u306b": "ni", "\u306c": "nu", "\u306d": "ne", "\u306e": "no", "\u306f": "ha", "\u3072": "hi", "\u3075": "fu", "\u3078": "he", "\u307b": "ho", "\u3070": "ba", "\u3073": "bi", "\u3076": "bu", "\u3079": "be", "\u307c": "bo", "\u3071": "pa", "\u3074": "pi", "\u3077": "pu", "\u307a": "pe", "\u307d": "po", "\u307e": "ma", "\u307f": "mi", "\u3080": "mu", "\u3081": "me", "\u3082": "mo", "\u3084": "ya", "\u3086": "yu", "\u3088": "yo", "\u3089": "ra", "\u308a": "ri", "\u308b": "ru", "\u308c": "re", "\u308d": "ro", "\u308f": "wa", "\u3092": "o", "\u3093": "n", "\u3094": "vu"};
  const SMALL_KANA = {"\u3041": "a", "\u3043": "i", "\u3045": "u", "\u3047": "e", "\u3049": "o", "\u3083": "ya", "\u3085": "yu", "\u3087": "yo", "\u308e": "wa"};
  const SOKUON = "\u3063";
  const LONG_MARK = "\u30fc";

  const HANGUL_INITIAL = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"];
  const HANGUL_VOWEL = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"];
  const HANGUL_FINAL = ["", "k", "k", "k", "n", "n", "n", "t", "l", "k", "m", "l", "l", "l", "p", "l", "m", "p", "p", "t", "t", "ng", "t", "t", "k", "t", "p", "t"];
  // How a final consonant sounds when the next syllable starts with a silent initial (liaison).
  const HANGUL_FINAL_LINKED = ["", "g", "kk", "gs", "n", "nj", "nh", "d", "r", "lg", "lm", "lb", "ls", "lt", "lp", "lh", "m", "b", "bs", "s", "ss", "ng", "j", "ch", "k", "t", "p", "h"];

  function matchCase(source, latin) {
    if (!latin) return latin;
    return source !== source.toLowerCase() ? latin.charAt(0).toUpperCase() + latin.slice(1) : latin;
  }

  function hangulParts(ch) {
    const code = ch ? ch.charCodeAt(0) - 0xac00 : -1;
    if (code < 0 || code > 11171) return null;
    return { initial: Math.floor(code / 588), vowel: Math.floor((code % 588) / 28), final: code % 28 };
  }

  function toHiragana(ch) {
    const code = ch.charCodeAt(0);
    return code >= 0x30a1 && code <= 0x30f6 ? String.fromCharCode(code - 0x60) : ch;
  }

  function romanize(text) {
    const chars = [...String(text || "")];
    let out = "";
    let pendingDouble = false;
    let lastVowel = "";

    for (let i = 0; i < chars.length; i += 1) {
      const ch = chars[i];
      const lower = ch.toLowerCase();
      const code = lower.charCodeAt(0);

      // Cyrillic
      if (code >= 0x430 && code <= 0x44f) { out += matchCase(ch, CYRILLIC[code - 0x430]); continue; }
      if (CYRILLIC_EXTRA[lower]) { out += matchCase(ch, CYRILLIC_EXTRA[lower]); continue; }
      // Greek
      if (code >= 0x3b1 && code <= 0x3c9) { out += matchCase(ch, GREEK[code - 0x3b1]); continue; }
      if (GREEK_ACCENTED[lower]) { out += matchCase(ch, GREEK_ACCENTED[lower]); continue; }

      // Hangul, with liaison into a following silent initial
      const parts = hangulParts(ch);
      if (parts) {
        const next = hangulParts(chars[i + 1]);
        const linked = parts.final && next && next.initial === 11 && parts.final !== 21;
        out += HANGUL_INITIAL[parts.initial] + HANGUL_VOWEL[parts.vowel] + (linked ? HANGUL_FINAL_LINKED[parts.final] : HANGUL_FINAL[parts.final]);
        continue;
      }

      // Japanese kana (katakana folded to hiragana)
      const kana = toHiragana(ch);
      if (kana === SOKUON) { pendingDouble = true; continue; }
      if (ch === LONG_MARK) { out += lastVowel; continue; }
      if (SMALL_KANA[kana]) {
        const small = SMALL_KANA[kana];
        if (small.startsWith("y") && /(sh|ch|j)i$/.test(out)) out = out.slice(0, -1) + small.slice(1);
        else if (small.startsWith("y") && /i$/.test(out)) out = out.slice(0, -1) + small;
        else if (small.length === 1 && /[aiueo]$/.test(out)) out = out.slice(0, -1) + small;
        else out += small;
        lastVowel = out.slice(-1);
        continue;
      }
      if (KANA[kana]) {
        let roman = KANA[kana];
        if (pendingDouble) {
          roman = (roman.startsWith("ch") ? "t" : roman.charAt(0)) + roman;
          pendingDouble = false;
        }
        out += roman;
        lastVowel = roman.slice(-1);
        continue;
      }

      out += ch;
    }

    return out;
  }

  function needsRomanization(text) {
    return NEEDS.test(String(text || ""));
  }

  // Local result, or "" if anything (e.g. Chinese characters) could not be romanized.
  function localRomanize(text) {
    if (!needsRomanization(text)) return "";
    const result = romanize(text);
    return needsRomanization(result) ? "" : result;
  }

  global.DualLyricsRomanize = { needsRomanization, localRomanize };
})(typeof window !== "undefined" ? window : globalThis);
