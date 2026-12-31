"""Builds the bundled data files for Hanyu.

Usage:  python build_data.py <raw_dir>

<raw_dir> must contain:
  new1.json … new7.json  HSK 3.0 word lists (wordlists/exclusive/new/N.min.json from
                         github.com/drkameleon/complete-hsk-vocabulary, MIT licence)
  freq.tsv               Jun Da's modern Chinese character frequency list
                         (gist.github.com/enjalot/9244085)

Writes words.js, chars.js and syllables.js next to this script as classic scripts that
assign globals, so the app works from file:// as well as from a web server.
"""
import json, re, sys, os, unicodedata

RAW = sys.argv[1]
OUT = os.path.dirname(os.path.abspath(__file__))

MARKS = {"a": "āáǎà", "e": "ēéěè", "i": "īíǐì", "o": "ōóǒò", "u": "ūúǔù", "ü": "ǖǘǚǜ"}


def mark(syl):
    """ni3 -> nǐ, lv4 -> lǜ, de5 -> de"""
    m = re.fullmatch(r"([a-zü:v]+)([1-5])", syl.lower())
    if not m:
        return syl
    s, t = m.group(1).replace("u:", "ü").replace("v", "ü"), int(m.group(2))
    if t == 5:
        return s
    for target in ("a", "e"):
        if target in s:
            i = s.index(target)
            break
    else:
        if "ou" in s:
            i = s.index("o")
        else:
            i = max(j for j, c in enumerate(s) if c in "aeiouü")
    return s[:i] + MARKS[s[i]][t - 1] + s[i + 1:]


def strip_tone(s):
    d = unicodedata.normalize("NFD", s)
    d = "".join(c for c in d if unicodedata.category(c) != "Mn" or c == "̈")
    return unicodedata.normalize("NFC", d)


def short_meaning(ms):
    out = []
    for m in ms:
        m = re.sub(r"\s*\([^)]*\b(CL|variant|surname|old)\b[^)]*\)", "", m)
        m = re.sub(r"\s+", " ", m).strip(" ;")
        if not m or m.lower().startswith(("variant of", "see ", "old variant")):
            continue
        out.append(m.split(";")[0].strip())
        if len(" · ".join(out)) > 46:
            break
    text = " · ".join(dict.fromkeys(out))
    return text[:70] + ("…" if len(text) > 70 else "")


OVERRIDES = {
    "行": ("xíng", "OK · all right · capable · to go"),
    "长": ("cháng", "long · length"),
    "得": ("de", "particle linking a verb to its degree/result complement"),
    "着": ("zhe", "aspect particle: ongoing state"),
}


def join_pinyin(py):
    """'bà ba' -> 'bàba', 'xī ān' -> "xī'ān" (syllables of one word written together)."""
    parts = py.split()
    out = parts[0] if parts else py
    for p in parts[1:]:
        base = strip_tone(p).lower()
        out += ("'" if base[:1] in "aeo" else "") + p
    return out


def form_score(form):
    py, ms = form["i"]["y"], " ".join(form["m"]).lower()
    score = 0
    if py[:1].isupper():
        score -= 10
    if ms.startswith(("surname", "variant", "old variant")):
        score -= 10
    if "(loanword)" in ms or "(onom.)" in ms:
        score -= 3
    if "particle" in ms:
        score += 1
    return score


# ---- words -------------------------------------------------------------------
words, seen = [], set()
for level in range(1, 8):
    with open(os.path.join(RAW, f"new{level}.json"), encoding="utf-8") as f:
        for e in json.load(f):
            w = e["s"]
            if w in seen:
                continue
            seen.add(w)
            form = max(e["f"], key=form_score)
            py = form["i"]["y"]  # syllables space-separated; the app joins them for display
            meaning = short_meaning(form["m"])
            if w in OVERRIDES:
                py, meaning = OVERRIDES[w]
            if not meaning:
                continue
            cls = "".join(form.get("c") or [])[:3]
            pos = (e.get("p") or [""])[0]
            words.append([w, py, meaning, level, e.get("q") or 99999, pos, cls])

with open(os.path.join(OUT, "words.js"), "w", encoding="utf-8") as f:
    f.write("/* HSK 3.0 vocabulary (levels 1-6; level 7 covers bands 7-9). Source: complete-hsk-vocabulary (MIT). "
            "Fields: word, pinyin, meaning, level, frequency rank, part of speech, classifiers */\n")
    f.write("window.HY_WORDS=")
    json.dump(words, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

# ---- characters ----------------------------------------------------------------
chars = []
readings = {}  # toneless syllable -> [best char for tones 1..5]
with open(os.path.join(RAW, "freq.tsv"), encoding="utf-8") as f:
    next(f)
    for line in f:
        m = re.match(r"^(\d+)\t(\S)\t\d+\t([\d.]+)\t(\S+)\t(.*)$", line.rstrip("\n"))
        if not m:
            continue
        rank, ch, pct, pys, defs = int(m[1]), m[2], float(m[3]), m[4].split("/"), m[5]
        pys = [p if p[-1:].isdigit() else p + "5" for p in pys]
        marked = [mark(p) for p in pys if re.fullmatch(r"[a-z:v]+[1-5]", p.lower())]
        if not marked:
            continue
        if rank <= 3000:
            meaning = " · ".join(d.strip() for d in defs.split("/")[:3] if d.strip())[:64]
            chars.append([ch, marked[0], meaning, round(pct, 2)])
        if rank <= 4000:
            for p in pys[:1]:
                mm = re.fullmatch(r"([a-z:v]+)([1-5])", p.lower())
                if not mm:
                    continue
                syl = mm.group(1).replace("u:", "ü").replace("v", "ü")
                slot = readings.setdefault(syl, [""] * 5)
                t = int(mm.group(2)) - 1
                if not slot[t]:
                    slot[t] = ch

with open(os.path.join(OUT, "chars.js"), "w", encoding="utf-8") as f:
    f.write("/* Top 3,000 characters by frequency (Jun Da, Modern Chinese Character Frequency List). "
            "Fields: char, pinyin, meaning, cumulative % of running text */\n")
    f.write("window.HY_CHARS=")
    json.dump(chars, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

with open(os.path.join(OUT, "syllables.js"), "w", encoding="utf-8") as f:
    f.write("/* Toneless syllable -> most frequent character for tones 1,2,3,4,neutral (for audio). */\n")
    f.write("window.HY_SYLLABLES=")
    json.dump(dict(sorted(readings.items())), f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

print(len(words), "words;", len(chars), "chars;", len(readings), "syllables")
