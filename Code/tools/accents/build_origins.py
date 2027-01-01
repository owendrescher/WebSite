"""Builds origins.js (how speakers of each language tend to sound) and map.js, from origins.txt.

    python tools/accents/build_origins.py

Which sounds a language has comes from PHOIBLE (CC BY-SA 3.0), by majority of its inventories for that language.
Habits written in origins.txt are kept only if the language's Wikipedia article mentions that feature; the rest are printed.
"""
import collections, csv, io, json, math, re, sys, time, unicodedata, zipfile
from pathlib import Path
import requests
sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).parent; S = requests.Session(); S.headers["User-Agent"] = "static-data-build/1.0"
raw = S.get("https://raw.githubusercontent.com/phoible/dev/master/data/phoible.csv.zip", timeout=60); raw.raise_for_status()
inv, short = collections.defaultdict(lambda: collections.defaultdict(set)), {}
for x in csv.DictReader(io.TextIOWrapper(zipfile.ZipFile(io.BytesIO(raw.content)).open("phoible.csv"), encoding="utf8")):
    if x["Marginal"] != "TRUE": inv[x["ISO6393"]][x["InventoryID"]].add((unicodedata.normalize("NFD", x["Phoneme"]), x["SegmentClass"]))
bare = lambda p: re.sub(r"[\u0300-\u036fʰʱʷʲˤˠˀʼːˑ̪̺̻]", "", p)
WANT = {"T0": "θ", "D0": "ð", "w": "w", "v": "v ʋ", "f": "f", "h": "h ɦ", "x": "x χ", "N": "ŋ", "S": "ʃ ʂ ɕ", "tS": "tʃ t̠ʃ tɕ ʈʂ", "dZ": "dʒ d̠ʒ dʑ ɖʐ ɟʝ", "z": "z", "Z": "ʒ ʐ ʑ", "p": "p", "g": "ɡ g", "l": "l ɫ ɭ", "ny": "ɲ", "ly": "ʎ", "ts": "ts", "R": "ʁ ʀ", "y": "y ʏ", "oe": "ø œ", "ae": "æ", "uh": "ʌ ɐ", "schwa": "ə ɘ", "I": "ɪ", "U": "ʊ", "retro": "ʈ ɖ"}
def has(sets):
    out = []
    for k, v in WANT.items():
        ok = {unicodedata.normalize("NFD", bare(unicodedata.normalize("NFD", a))) for a in v.split()}
        if sum(any(bare(p) in ok for p, _ in s) for s in sets) * 2 >= len(sets): out.append(k)
    test = {"asp": "ʰ", "eject": "ʼ", "long": "ː", "nasal": "\u0303"}
    for k, ch in test.items():
        if sum(any(ch in p and (k not in ("long", "nasal") or c == "vowel") for p, c in s) for s in sets) * 2 >= len(sets): out.append(k)
    n = sorted(len({bare(p) for p, c in s if c == "vowel" and len(bare(p)) == 1}) for s in sets)
    return out, n[len(n) // 2]
KEY = {"r=tap": r"\btaps?\b|\bflap|ɾ|tapped", "r=trill": r"trill|\{\{IPA[^}]*\|r\b|/r/|\br\b", "r=uvular": r"uvular|ʁ", "r=retro": r"retroflex", "r=approx": r"approximant|ɹ|\bj\b", "time=syllable": "syllable-timed|syllable timed|isochron", "time=stress": "stress-timed|stress timed|vowel reduction|isochron|unstressed", "time=mora": r"\bmora", "stress=first": r"first syllable|initial syllable|initial stress|word-initial|stress.{0,60}(?:first|initial)", "stress=last": r"last syllable|final syllable|final stress|stress.{0,80}(?:last|final)|ultima", "stress=penult": r"penult|second-to-last|second-last|next-to-last", "join=e": r"epenthe|prothe|prosthe|cluster|insert|syllable structure|CV", "join=i": r"epenthe|prothe|prosthe|cluster|insert|syllable structure|CV|open syllable|consonants? are always|vowel", "join=u": r"epenthe|cluster|insert|syllable structure|CV|open syllable|loanword", "devoice": r"devoic|voiceless.{0,40}final|final.{0,60}(?:devoic|voiceless)|word-final", "plain": r"aspirat|tenuis", "tone": r"\btones?\b|tonal", "melody=sing": r"pitch accent|tonal|tone", "melody=flat": r"pitch|intonation|falling", "ends": r"unreleased|no audible release|final consonants?|glottal stop|coda", "lr": r"\bl\b.{0,200}\br\b|allophon|liquid|ɾ|lateral", "hx": r"\bx\b|velar fricative|χ|/x/", "noh": r"\bh\b", "vb": r"β|bilabial|/b/|\bv\b", "wv": r"\bv\b|ʋ", "vw": r"\bw\b|ʋ", "pb": r"\bp\b|/p/", "fp": r"\bf\b|/f/|ɸ", "long": r"geminat|long consonant|doubl|lengthen|length|consonant quantity", "schwa": r"reduc|schwa|elision|dropp|delet|omit|unstressed", "noart": None}
# Sounds the language does have, which PHOIBLE lists as an allophone, a sequence or under another symbol.
ALSO = {k: v.split() for k, v in {"deu": "tS", "nld": "tS", "fra": "N tS dZ", "spa": "w", "eus": "w", "pob": "tS", "ita": "N", "ell": "ts N", "rus": "dZ", "bul": "dZ", "hye": "dZ g", "aze": "g", "kaz": "tS dZ", "kir": "dZ", "tuk": "f", "arb": "x g", "apc": "g", "arz": "Z", "heb": "tS dZ N", "pbu": "l f", "pan": "tS v", "mar": "tS v z", "tam": "tS v S", "tel": "tS dZ v", "kan": "tS", "mal": "tS dZ", "sin": "tS v", "npi": "tS dZ", "tha": "tS", "khm": "tS", "vie": "tS", "jav": "tS dZ", "fil": "dZ", "cmn": "dZ g", "yue": "dZ g", "jpn": "S tS dZ ts", "kor": "S dZ g", "swh": "dZ", "yor": "p", "wol": "tS dZ h", "bam": "tS dZ", "twi": "tS", "ewe": "tS dZ", "lin": "S", "lug": "h tS dZ", "zul": "N g", "tsn": "dZ", "afr": "tS", "mlg": "tS dZ", "grn": "w g h S", "fij": "w v", "tir": "N", "amh": "N"}.items()}
langs, lands, part = [], {}, 0
for line in (HERE / "origins.txt").read_text("utf-8").splitlines():
    if line.startswith("== "): part = 1; continue
    if not line or line[0] == "#": continue
    if part: c, *l = line.split(); lands[c] = [x.split("=")[-1] for x in l if x != "-"]; continue
    i, n, codes, page, flags = line.split("|"); langs.append([i, n, [codes] if codes[0] == "@" else codes.split(","), page, flags.split()])
texts, hop = {}, {}; pages = sorted({x[3] for x in langs})
for i in range(0, len(pages), 10):
    for _ in range(5):
        r = S.get("https://en.wikipedia.org/w/api.php", params={"action": "query", "prop": "revisions", "rvprop": "content", "rvslots": "main", "redirects": 1, "titles": "|".join(pages[i:i + 10]), "format": "json", "formatversion": 2}, timeout=30)
        if r.ok: break
        print("waiting", r.status_code); time.sleep(min(20, int(r.headers.get("Retry-After") or 6)))
    q = r.json()["query"]; texts.update({p["title"]: p["revisions"][0]["slots"]["main"]["content"] for p in q["pages"] if p.get("revisions")}); hop.update({x["from"]: x["to"] for k in ("normalized", "redirects") for x in q.get(k, [])})
out, lost, codes = {}, 0, {x[0] for x in langs}
for i, n, isos, page, flags in langs:
    t = hop.get(hop.get(page, page), hop.get(page, page)); body = texts.get(t, ""); iso = next((c for c in isos if inv.get(c) or c[0] == "@"), None)
    if not iso or not body: print("SKIPPED", n, "no sounds" if not iso else "no article"); continue
    keep = []
    for f in flags:
        k = KEY.get(f, KEY.get(f.split("=")[0], None))
        if f.startswith("th=") or k is None or re.search(k, body, re.I | re.S): keep.append(f)
        else: lost += 1; print("NOT FOUND", n, f)
    h, vowels = (iso[1:].split()[:-1], int(iso.split()[-1])) if iso[0] == "@" else has(list(inv[iso].values()));  # @ lists sounds taken from the Wikipedia article: PHOIBLE lacks the language
    h += [x for x in ALSO.get(i, []) if x not in h]; out[i] = {"n": n, "p": t, "iso": "" if iso[0] == "@" else iso, "has": h, "v": vowels, "f": keep}
for c, l in lands.items():
    for x in l:
        if x not in codes: print("unknown language", c, x)
(HERE / "origins.js").write_text("// Made by build_origins.py from origins.txt, PHOIBLE and Wikipedia.\nconst SPEAKERS = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\nconst LANDS = " + json.dumps({c: [x for x in l if x in out] for c, l in lands.items()}, separators=(",", ":")) + ";\n", "utf-8")
# ---- the map: Natural Earth projection, already flattened to drawing commands ----
def flat(lon, lat):
    p, l = math.radians(lat), math.radians(lon); q = p * p; k = q * q
    return 500 + 180 * l * (.8707 - .131979 * q + k * (-.013791 + k * (.003971 * q - .001529 * k))) * .98, 250 - 180 * p * (1.007226 + q * (.015085 + k * (-.044475 + .028874 * q - .005916 * k))) * .98
geo = json.loads((HERE.parent / "cost-of-capital" / "countries.geo.json").read_text("utf-8")); shapes = {}
for f in geo["features"]:
    i = {"CS-KM": "XKX"}.get(f["id"], f["id"]); g = f["geometry"]
    if i in ("ATA", "ATF"): continue
    d = "".join("M" + "L".join("%.1f %.1f" % flat(*q[:2]) for q in ring) + "Z" for poly in (g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]) for ring in poly)
    shapes[i] = [f["properties"]["name"], d]
DOTS = {"SGP": ("Singapore", 103.8, 1.3), "BHR": ("Bahrain", 50.5, 26), "MUS": ("Mauritius", 57.5, -20.2), "TON": ("Tonga", -175.2, -21.1), "WSM": ("Samoa", -172, -13.8), "HKG": ("Hong Kong", 114.1, 22.3), "MLT": ("Malta", 14.4, 35.9), "BRB": ("Barbados", -59.5, 13.2), "CPV": ("Cape Verde", -23.6, 15.1), "TTO": ("Trinidad and Tobago", -61.2, 10.4), "MDV": ("Maldives", 73.5, 4.2), "AND": ("Andorra", 1.5, 42.5), "MCO": ("Monaco", 7.4, 43.7), "LIE": ("Liechtenstein", 9.5, 47.2), "SMR": ("San Marino", 12.5, 43.9), "VAT": ("Vatican City", 12.4, 41.9), "ATG": ("Antigua and Barbuda", -61.8, 17.1), "DMA": ("Dominica", -61.4, 15.4), "GRD": ("Grenada", -61.7, 12.1), "KNA": ("Saint Kitts and Nevis", -62.7, 17.3), "LCA": ("Saint Lucia", -61, 13.9), "VCT": ("Saint Vincent and the Grenadines", -61.2, 13.2), "CYM": ("Cayman Islands", -81.2, 19.3), "TCA": ("Turks and Caicos Islands", -71.8, 21.7), "VIR": ("US Virgin Islands", -64.8, 18), "GIB": ("Gibraltar", -5.35, 36.1), "COM": ("Comoros", 43.4, -11.7), "SYC": ("Seychelles", 55.5, -4.7), "STP": ("São Tomé and Príncipe", 6.7, 0.3), "REU": ("Réunion", 55.5, -21.1), "MYT": ("Mayotte", 45.1, -12.8), "GLP": ("Guadeloupe", -61.5, 16.2), "MTQ": ("Martinique", -61, 14.6), "ABW": ("Aruba", -70, 12.5), "CUW": ("Curaçao", -68.9, 12.2), "MAC": ("Macau", 113.5, 22.15), "GUM": ("Guam", 144.8, 13.4), "MNP": ("Northern Mariana Islands", 145.7, 15.2), "PYF": ("French Polynesia", -149.4, -17.6), "COK": ("Cook Islands", -159.8, -21.2), "FRO": ("Faroe Islands", -6.9, 62), "FSM": ("Micronesia", 158.2, 6.9), "MHL": ("Marshall Islands", 171.2, 7.1), "KIR": ("Kiribati", 173, 1.4), "PLW": ("Palau", 134.5, 7.4), "TUV": ("Tuvalu", 179.2, -8.5), "NRU": ("Nauru", 166.9, -0.5), "ASM": ("American Samoa", -170.7, -14.3)}
dots = {k: [n, *[round(v, 1) for v in flat(a, b)]] for k, (n, a, b) in DOTS.items() if k not in shapes}
(HERE / "map.js").write_text("const SHAPES = " + json.dumps(shapes, ensure_ascii=False, separators=(",", ":")) + ";\nconst DOTS = " + json.dumps(dots, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf-8")
print(len(out), "languages,", lost, "habits left out,", len(shapes), "countries,", len(dots), "dots")
