#!/usr/bin/env python3
"""Builds the data files behind the museum (everything in data/).

    python build_data.py            # 366 daily artists, plus everyone in movements.json
    python build_data.py --limit 8  # quick trial run

Artists and works are joined by Wikidata ID, never by name, so "David Stewart"
cannot turn into Rod Stewart. "Prominent" is measured by how many language
editions of Wikipedia have an article about the artist or the work.

The movements are written by hand in movements.json. Works, artists and links in
it are titles of English Wikipedia articles; anything that cannot be found is
listed in .cache/notes.txt after a build.

Only the standard library is required. Responses are cached in .cache/, so a
run that is interrupted picks up where it stopped. Delete .cache/ to refresh.
Pillow, if installed, is used to match each room's wall colour to the art.
"""
import argparse, colorsys, hashlib, html, io, json, random, re, time
import urllib.error, urllib.parse, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
CACHE = HERE / ".cache"
OUT = HERE / "data"
UA = "ArtistOfTheDayBuilder/1.0 (static site data build; python-urllib)"
MIN_WORKS, MAX_WORKS, FETCH_WORKS = 6, 12, 22

OCCUPATIONS = "Q1028181 Q1281618 Q11569986 Q1925963 Q644687 Q15296811 Q329439"
ARTIST_WORDS = re.compile(
    r"paint|sculpt|artist|printmak|engrav|illustrat|draughts|drafts|lithograph|"
    r"etcher|ukiyo|muralist|polymath|miniatur|graphic|calligraph", re.I)
# A work "after", "attributed to" or from the "workshop of" someone isn't theirs.
DOUBT_QUALIFIERS = {"P1773", "P1774", "P1775", "P1776", "P1777", "P1778",
                    "P1779", "P1780", "P5102", "P1480"}
PUBLIC_DOMAIN = re.compile(r"public domain|cc0|no restrictions|^pd", re.I)
# Artists who died after this may still be in copyright. For them Commons often
# only has snapshots of replicas (its "Guernica" is a tiled copy on a street),
# so every image must be public domain, and some big names drop out.
IN_COPYRIGHT_AFTER = 1955
SOLID = re.compile(r"sculpt|install|land art|monument|statue|relief|bust|fountain|readymade|building|object", re.I)
NOT_HANGABLE = re.compile(r"chapel|church|building|sundial|house|palace|bridge|cemetery|square", re.I)
# Sexually explicit works, left out because the page opens on them unannounced.
SKIP_TITLES = {"the dream of the fisherman's wife", "l'origine du monde", "the origin of the world"}
WALLS = {  # name: representative hue, or None for the neutral rooms
    "oxblood": 0.99, "umber": 0.07, "olive": 0.17, "green": 0.39,
    "teal": 0.50, "blue": 0.60, "plum": 0.85, "slate": None,
}


# ---------------------------------------------------------------- fetching
def fetch(url, data=None, binary=False, pause=0.25):
    key = hashlib.sha1((url + "|" + (data or "")).encode()).hexdigest()
    path = CACHE / key
    if path.exists():
        raw = path.read_bytes()
    else:
        for attempt in range(7):
            try:
                req = urllib.request.Request(
                    url, data=data.encode() if data else None,
                    headers={"User-Agent": UA, "Accept": "*/*" if binary else "application/json"})
                raw = urllib.request.urlopen(req, timeout=100).read()
                if not binary:
                    if "error" in json.loads(raw):
                        raise OSError(raw[:200])
                break
            except (OSError, ValueError) as e:
                if isinstance(e, urllib.error.HTTPError) and e.code in (400, 404, 422):
                    raise
                wait = 5 * 2 ** attempt
                if isinstance(e, urllib.error.HTTPError):
                    after = e.headers.get("Retry-After", "")
                    wait = max(wait, int(after) if after.isdigit() else 0)
                print(f"    retrying in {wait}s ({e})", flush=True)
                time.sleep(wait)
        else:
            raise SystemExit("Gave up on " + url[:200])
        path.write_bytes(raw)
        time.sleep(pause)
    return raw if binary else json.loads(raw)


def sparql(q):
    body = urllib.parse.urlencode({"query": q, "format": "json"})
    rows = fetch("https://query.wikidata.org/sparql", body, pause=1)["results"]["bindings"]
    return [{k: v["value"] for k, v in r.items()} for r in rows]


def api(host, **params):
    params.update(format="json", formatversion=2)
    return fetch(f"https://{host}/w/api.php?" + urllib.parse.urlencode(params))


def chunks(seq, n):
    seq = list(seq)
    return (seq[i:i + n] for i in range(0, len(seq), n))


def qid(uri):
    return uri.rsplit("/", 1)[-1]


def entities(ids, props="labels|descriptions|claims|sitelinks"):
    out = {}
    for batch in chunks(dict.fromkeys(ids), 50):
        out.update(api("www.wikidata.org", action="wbgetentities", ids="|".join(batch),
                       props=props, languages="en|mul", sitefilter="enwiki")["entities"])
    return out


def extracts(titles):
    """Plain-text lead section of each English Wikipedia article."""
    out = {}
    for batch in chunks(dict.fromkeys(titles), 20):
        q = api("en.wikipedia.org", action="query", prop="extracts", exintro=1,
                explaintext=1, exlimit=20, redirects=1, titles="|".join(batch))["query"]
        pages = {p["title"]: p.get("extract", "") for p in q.get("pages", [])}
        hop = {r["from"]: r["to"] for k in ("normalized", "redirects") for r in q.get(k, [])}
        for t in batch:
            end = hop.get(t, t)
            out[t] = pages.get(hop.get(end, end), "")
    return out


def image_info(files):
    out = {}
    for batch in chunks(dict.fromkeys(files), 40):
        q = api("commons.wikimedia.org", action="query", prop="imageinfo",
                titles="|".join("File:" + f for f in batch), iiprop="url|size|mime|extmetadata",
                iiextmetadatafilter="LicenseShortName|LicenseUrl|Artist", iiurlwidth=330)["query"]
        hop = {r["to"]: r["from"] for r in q.get("normalized", [])}
        for p in q.get("pages", []):
            if p.get("imageinfo"):
                name = hop.get(p["title"], p["title"])[5:]
                out[name] = p["imageinfo"][0]
    return out


TOO_BIG = 500 * 2 ** 20  # Wikimedia will not resize files over 512 MiB


def smaller_scan(work_id, big):
    """The largest resizable scan of the same work, for giants like The Starry Night."""
    q = api("commons.wikimedia.org", action="query", generator="search", gsrnamespace=6, gsrlimit=40,
            gsrsearch=f"haswbstatement:P6243={work_id}", prop="imageinfo", iiprop="size|mime").get("query", {})
    shape = big["width"] / big["height"]
    fits = []
    for p in q.get("pages", []):
        i = (p.get("imageinfo") or [{}])[0]
        if (i.get("mime") == "image/jpeg" and i["size"] < TOO_BIG and i["width"] >= 900
                and abs(i["width"] / i["height"] / shape - 1) < 0.03):
            fits.append((i["width"], p["title"][5:]))
    if not fits:
        return None
    name = max(fits)[1]
    return image_info([name]).get(name)


# ---------------------------------------------------------------- reading claims
def label(e):
    ls = (e or {}).get("labels", {})
    return (ls.get("en") or ls.get("mul") or {}).get("value", "")


def statements(e, prop):
    ss = [s for s in e.get("claims", {}).get(prop, [])
          if s["rank"] != "deprecated" and s["mainsnak"]["snaktype"] == "value"]
    best = [s for s in ss if s["rank"] == "preferred"]
    return best or ss


def values(e, prop):
    return [s["mainsnak"]["datavalue"]["value"] for s in statements(e, prop)]


def refs(e, prop):
    return [v["id"] for v in values(e, prop) if "id" in v]


def current(e, prop):
    """Like refs(), without places the work has since left."""
    return [s["mainsnak"]["datavalue"]["value"]["id"] for s in statements(e, prop)
            if "P582" not in s.get("qualifiers", {})]


def when(e, prop):
    ss = statements(e, prop)
    if not ss:
        return ""
    v = ss[0]["mainsnak"]["datavalue"]["value"]
    year, p = int(re.match(r"[+-]\d+", v["time"]).group()), v["precision"]
    era = " BC" if year < 0 else ""
    y = abs(year)
    quals = ss[0].get("qualifiers", {})
    if p < 9:
        ends = [re.match(r"[+-]\d+", q["datavalue"]["value"]["time"]).group()
                for k in ("P1319", "P1326") for q in quals.get(k, [])[:1] if "datavalue" in q]
        if len(ends) == 2 and int(ends[0]) > 0:
            lo, hi = map(int, ends)
            return str(lo) if lo == hi else f"{lo}–{hi}"
    if p >= 9:
        circa = any(q.get("datavalue", {}).get("value", {}).get("id") == "Q5727902"
                    for q in quals.get("P1480", []))
        return ("c. " if circa else "") + f"{y}{era}"
    if p == 8:
        return f"{y // 10 * 10}s{era}"
    if p == 7:
        c = (y + 99) // 100
        suffix = "th" if 10 < c % 100 < 14 else {1: "st", 2: "nd", 3: "rd"}.get(c % 10, "th")
        return f"{c}{suffix} century{era}"
    return ""


def medium(parts):
    """["oil paint", "canvas"] -> "Oil on canvas"."""
    support = re.compile(r"canvas|panel|paper|copper|wood|board|parchment|vellum|silk|linen|plaster$", re.I)
    on = [p for p in parts if support.search(p)][:1]
    paint = [re.sub(r" paint$", "", p) for p in parts if not support.search(p)][:2]
    out = " and ".join(paint) + (" on " if on and paint else "") + "".join(on)
    return out[:1].upper() + out[1:]


def museum(name):
    """"Department of Paintings of the Louvre" -> "Louvre"."""
    return re.sub(r"^Department of .+ of the ", "", name)


def cm(e, prop):
    unit = {"Q174728": 1, "Q11573": 100, "Q174789": 0.1, "Q218593": 2.54, "Q3710": 30.48}
    for v in values(e, prop):
        f = unit.get(qid(v.get("unit", "")))
        if f and 0 < float(v["amount"]) * f < 20000:
            return round(float(v["amount"]) * f, 1)
    return None


# ---------------------------------------------------------------- prose
ABBR = re.compile(r"(?:\b(?:c|ca|St|Mr|Mrs|Dr|Jr|Sr|No|vs|fl|b|d|r|lit|approx|e\.g|i\.e|[A-Z])|\b[A-Z]\.[A-Z])\.$")


def drop_brackets(text, reach=160):
    """Removes the pronunciation-and-dates bracket that opens most articles."""
    while True:
        i = text.find(" (", 0, reach)
        if i < 0:
            return text
        depth = 0
        for j in range(i + 1, len(text)):
            depth += {"(": 1, ")": -1}.get(text[j], 0)
            if depth == 0:
                break
        else:
            return text
        text = text[:i] + text[j + 1:]


def trim(text, limit):
    """Whole sentences only, up to about `limit` characters."""
    text = re.sub(r"\s+", " ", drop_brackets(text or "")).replace(" ,", ",").replace(" .", ".").strip()
    sentences, start = [], 0
    for m in re.finditer(r"[.!?][\"”’']?(?= [A-Z0-9\"“‘'])", text):
        if not ABBR.search(text[start:m.end()]):
            sentences.append(text[start:m.end()].strip())
            start = m.end()
    sentences.append(text[start:].strip())
    out = ""
    for s in sentences:
        if out and len(out) + len(s) > limit:
            break
        out = (out + " " + s).strip()
    return out


def plain(markup):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", markup or ""))).strip()


def picture(info):
    """Everything the page needs to ask Wikimedia for any size of an image."""
    meta = info.get("extmetadata", {})
    url = lambda k: info[k].split("?")[0]
    out = {"w": info["width"], "h": info["height"], "full": url("url"), "page": info["descriptionurl"]}
    if "thumburl" in info and "/330px-" in info["thumburl"]:
        out["thumb"] = url("thumburl").replace("/330px-", "/{}px-")
    lic = plain(meta.get("LicenseShortName", {}).get("value"))
    out["license"] = lic
    if not PUBLIC_DOMAIN.search(lic):
        out["credit"] = plain(meta.get("Artist", {}).get("value"))[:80]
        out["licenseUrl"] = meta.get("LicenseUrl", {}).get("value", "")
    return out


# ---------------------------------------------------------------- wall colour
def wall_for(pic, seed):
    """Picks the room colour nearest the art's own dominant hue."""
    names = list(WALLS)
    fallback = names[int(hashlib.sha1(seed.encode()).hexdigest(), 16) % len(names)]
    try:
        from PIL import Image
        raw = fetch(pic["thumb"].format(120), binary=True, pause=0.5)
        px = list(Image.open(io.BytesIO(raw)).convert("RGB").resize((32, 32)).getdata())
    except (ImportError, OSError, KeyError):
        return fallback
    score, total = {n: 0.0 for n in names}, 0.0
    for r, g, b in px:
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        weight = s * v
        total += weight
        near = min((n for n in names if WALLS[n] is not None),
                   key=lambda n: min(abs(h - WALLS[n]), 1 - abs(h - WALLS[n])))
        # Aged varnish makes nearly every old painting brown; discount that.
        score[near] += weight * (0.22 if near == "umber" else 1)
    return "slate" if total / len(px) < 0.07 else max(score, key=score.get)


# ---------------------------------------------------------------- links inside the prose
# Text in the data files carries its links as [[pQ90|Paris]] (a place),
# [[aQ5582|Vincent van Gogh]] (an artist) or [[mcubism|Cubism]] (a movement).
WIKILINK = re.compile(r"\[\[([^\[\]|#:]+)(?:#[^\[\]|]*)?(?:\|([^\[\]|]+))?\]\]")
NOT_A_PLACE = re.compile(
    r"\b(battle|war|siege|revolution|massacre|treaty|painting|sculpture|statue|fresco|altarpiece|exhibition|"
    r"work of art|artwork|disaster|expedition|planet|ship|art movement|art group|artist collective|human)\b"
    r"(?! (settlement|museum|garden|park|gallery|collection))", re.I)
OLD_PICTURE = re.compile(
    r"\b1[4-8]\d\d\b|\b(map|flag|coat|seal of|logo|plan|engraving|gravure|merian|postcard|karte|locator)\b|\.svg|\.gif", re.I)
# Words that come before a place, so that "in Paris" counts and "Paris Bordone" does not.
BEFORE_PLACE = re.compile(
    r"(\b(in|to|from|at|near|around|between|left|visited|and|for|of|via|through|into|across|outside|over|"
    r"toward|towards|within|throughout|reached|modern|or|northern|southern|eastern|western|central|nearby|ancient|"
    r"present-day|medieval|Upper|Lower)( the)?|,|\(|–|\|[^\]]+\]\],) $")


def resolve(titles):
    """Wikipedia titles -> (Wikidata ID, has coordinates). Follows redirects."""
    # Every title looked up before counts, whichever batch it was in.
    if not seen_pages:
        for f in CACHE.iterdir():
            raw = f.read_bytes() if f.stat().st_size < 400_000 else b""
            if b'"wikibase_item"' in raw and b'"extract"' not in raw:
                learn(json.loads(raw).get("query", {}))

    def end_of(t):
        for _ in range(4):
            t = seen_hops.get(t, t)
        return t

    for batch in chunks(sorted(t for t in set(titles) if end_of(t) not in seen_pages), 50):
        learn(api("en.wikipedia.org", action="query", prop="pageprops|coordinates", colimit="max",
                  ppprop="wikibase_item|disambiguation", redirects=1, titles="|".join(batch))["query"])
    out = {}
    for t in titles:
        page = seen_pages.get(end_of(t), {})
        props = page.get("pageprops", {})
        if "wikibase_item" in props and "disambiguation" not in props:
            out[t] = (props["wikibase_item"], bool(page.get("coordinates")))
    return out


seen_pages, seen_hops = {}, {}


def learn(q):
    seen_pages.update({p["title"]: p for p in q.get("pages", [])})
    seen_hops.update({r["from"]: r["to"] for k in ("normalized", "redirects") for r in q.get(k, [])})


def lead_links(titles):
    """Label -> article for every link in the lead section of each article."""
    out = {}
    for batch in chunks(dict.fromkeys(titles), 50):
        q = api("en.wikipedia.org", action="query", prop="revisions", rvprop="content", rvslots="main",
                rvsection=0, redirects=1, titles="|".join(batch))["query"]
        hop = {r["to"]: r["from"] for k in ("normalized", "redirects") for r in q.get(k, [])}
        for p in q.get("pages", []):
            if p.get("revisions"):
                src = p["revisions"][0]["slots"]["main"].get("content", "")
                src = re.sub(r"<ref[^>]*/>|<ref.*?</ref>", "", src, flags=re.S)
                boxes[hop.get(p["title"], p["title"])] = src
                found = {}
                for target, text in WIKILINK.findall(src):
                    words = (text or target).replace("'''", "").replace("''", "").strip()
                    if len(words) > 2 and words[0].isupper():
                        found.setdefault(words, target.strip()[:1].upper() + target.strip()[1:])
                out[hop.get(p["title"], p["title"])] = found
    return out


boxes = {}  # article -> wikitext of its lead, infobox included


# ---------------------------------------------------------------- sizes and words from the picture's own page
NUM = r"(\d+(?:[.,]\d+)?)"
PAIR = re.compile(NUM + r"\s*(?:cm|mm|m)?\.?\s*(?:\([^)]*\)\s*)?[x×хX*]\s*" + NUM + r"(?:\s*[x×хX]\s*[\d.,]+)?\s*(cm|mm|m|centimet|millimet|met)", re.I)
TALL = re.compile(NUM + r"[\s-]*(cm|centimet\w+|m|met(?:re|er)s?)\b\.?(?: \([^)]*\))?[ -](?:tall|high|in height)", re.I)
UNIT = {"cm": 1, "mm": .1, "m": 100, "centimet": 1, "millimet": .1, "met": 100, "in": 2.54, "ft": 30.48}
SITE = re.compile(r"cave|building|church|cathedral|palace|temple|archaeological site|garden|pyramid|city|basilica|chapel|necropolis|mausoleum|house|castle|bridge|culture|grotto|nave|façade|dome|tomb$", re.I)
PAPER_KIND = re.compile(r"print|drawing|engraving|etching|woodcut|lithograph|poster|sketch|watercolou?r|manuscript|illustration|miniature|pastel", re.I)
number = lambda t: float(t.replace(",", "."))


def source_pages(files):
    """Description and wikitext of each image's page on Wikimedia Commons."""
    out = {}
    for batch in chunks(sorted(set(files)), 50):
        q = api("commons.wikimedia.org", action="query", prop="revisions|imageinfo", rvprop="content", rvslots="main",
                iiprop="extmetadata", iiextmetadatafilter="ImageDescription", iiextmetadatalanguage="en", titles="|".join(batch))["query"]
        for p in q.get("pages", []):
            meta = (p.get("imageinfo") or [{}])[0].get("extmetadata") or {}
            out[p["title"]] = ((meta.get("ImageDescription") or {}).get("value", "") if isinstance(meta, dict) else "",
                               p["revisions"][0]["slots"]["main"].get("content", "") if p.get("revisions") else "")
    return out


def field(wikitext, names_):
    m = re.search(r"(?im)^\s*\|\s*(?:" + names_ + r")\s*=[ \t]*(.*)$", wikitext)
    return m[1].strip() if m else ""


def sizes_in(t):
    """Every height and width, in cm, that a piece of text or a template gives."""
    out = []
    t = re.split(r"(?i)\bframe|\bmount|\bwith base", t)[0]
    for m in re.finditer(r"(?i)\{\{\s*size\s*\|([^}]*)\}\}", t):
        parts = [x.strip() for x in m[1].split("|")]
        named_ = dict(x.replace(" ", "").split("=", 1) for x in parts if "=" in x)
        bare = [x for x in parts if "=" not in x]
        unit = UNIT.get(named_.get("unit", named_.get("units", next((x for x in bare if x in UNIT), "cm"))), 0)
        nums = [number(x) for x in bare if re.fullmatch(NUM, x)]
        if named_.get("height") and named_.get("width") and re.fullmatch(NUM, named_["height"]) and re.fullmatch(NUM, named_["width"]):
            nums = [number(named_["height"]), number(named_["width"])]
        if len(nums) >= 2:
            out.append((nums[0] * unit, nums[1] * unit))
    for a, b, u in PAIR.findall(t):
        out.append((number(a) * UNIT[u.lower()], number(b) * UNIT[u.lower()]))
    pair = re.search(r"H\.?:?[^;()]*\(?" + NUM + r" ?cm\)?.{0,12}W\.?:?[^;()]*\(?" + NUM + r" ?cm", t)
    if pair:
        out.append((number(pair[1]), number(pair[2])))
    return [(round(h, 1), round(w, 1)) for h, w in out if .8 <= h <= 12000 and .8 <= w <= 12000]


def box_size(box):
    h, w = field(box, "height_metric|height"), field(box, "width_metric|width")
    unit = UNIT.get(field(box, "metric_unit|dimensions_unit").strip() or "cm", 0)
    n = lambda t: re.match(NUM + r"\s*(cm|m)?\s*(?:$|<|\{|\()", t)
    if n(h) and n(w) and unit:
        return [(round(number(n(h)[1]) * UNIT.get(n(h)[2], unit), 1), round(number(n(w)[1]) * UNIT.get(n(w)[2], unit), 1))]
    conv = re.findall(r"(?i)\{\{\s*(?:convert|cvt)\s*\|" + NUM + r"\s*\|\s*(?:x|by|×)\s*\|" + NUM + r"\s*\|\s*(cm|mm|m|in|ft)", box[:6000])
    return [(round(number(a) * UNIT[u], 1), round(number(b) * UNIT[u], 1)) for a, b, u in conv[:1]] + sizes_in(field(box, "dimensions|size"))


def settle_size(w, others, prose):
    """Puts the most trustworthy height and width on a work: they have to agree with its picture."""
    ar, solid = w["img"]["w"] / w["img"]["h"], SOLID.search(w.get("kind", ""))
    h, wd = w.pop("hcm", None), w.pop("wcm", None)
    if h and not wd and h > 2500 and w.get("kind") == "sculpture":
        h = None  # millimetres entered as centimetres
    pairs = ([(h, wd)] if h and wd else []) + others
    fit = lambda p: (p[1] / p[0]) / ar
    if solid and pairs and .3 < fit(pairs[0]) < 3:
        w["hcm"], w["wcm"] = pairs[0]
        return
    for a, b in pairs:
        for p in ((a, b), (b, a)):
            if .8 < fit(p) < 1.25:
                w["hcm"], w["wcm"] = p
                return
    tall = TALL.search(prose)
    if h or wd:
        # One measurement is enough for a picture: its shape gives the other.
        if h and wd and .4 < fit((h, wd)) < 2.5:
            w["hcm"], w["wcm"] = h, wd
        elif h:
            w["hcm"] = h
        elif not solid:
            w["wcm"] = wd
    elif tall and (solid or w.get("kind") in ("figurine", "archaeological find", "work of art", "artifact")):
        w["hcm"] = round(number(tall[1]) * (1 if tall[2][0] == "c" else 100), 1)


ENGLISH = {"the", "of", "and", "in", "with", "a", "is", "was", "by", "from", "on", "to", "his", "her", "for", "an", "as", "at", "this", "which", "who"}
DULL = set("""painting paintings picture oil canvas panel paper print prints drawing sculpture statue photograph photo image file museum gallery art arts
 collection national cm mm inch inches the of and in with a is was by from on to an at this which artist artwork work his her made century private now
 title signed dated left right bottom top lower upper japan china french italian dutch german english depicting titled entitled view detail""".split())


def story(markup, title, artist):
    """The description on an image's page, when it is in English and says more than the label does."""
    t = re.sub(r"(?is)<(style|script)[^>]*>.*?</\1>|<a [^>]*class=\"[^\"]*mw-file[^>]*>.*?</a>", " ", markup or "")
    t = plain(re.sub(r"(?i)<br ?/?>|</p>|</li>|</div>", ". ", t))
    t = re.sub(r"^(English|Description|Title)\s*:\s*", "", t)
    t = re.split(r"See source website|This set of images|Text taken from", t)[0]
    t = re.sub(r"\(see references\)\s*|\s*Pendant of File:.*|\s*\(Source:.*|^Description of the painting at [^:]*:\s*|«|»|^Caption from the museum's website\s*|\b[a-z]{2}:(?=[A-Z])|https?://\S+|\[\d+\]", "", t)
    t = re.sub(r"\s+([.,;])", r"\1", re.sub(r"([.!?:;,])(\s*\.)+", r"\1", t)).strip(" .;,-") + "."
    words = re.findall(r"[^\W\d_]+", t.lower())
    if len(words) < 6 or re.search(r"(?i)uploaded|photographer|this file|wiki|copyright|licen[cs]e|accession|inv\. ?n|scan(ned)? |own work|camera|flickr|servizio|catalogue? of|provenance|lot \d|courtesy of|^exhibit in|user:|iconographic collections|dimensions:|medium:|this image|hdr photo|dsc_?\d|on display (in|at) the|art exhibition\.|digital id|inscribed|\bdipinto|reproduction from", t):
        return ""
    if t.count(";") >= 2 and len(t) < 220 or re.search(r"\d ?(cm)? ?[x×] ?\d", t) and len(t) < 180:  # a list of catalogue fields
        return ""
    if sum(x in ENGLISH for x in words) < max(2, len(words) * .16) or re.search(r"[^\x00-\u024f\u2010-\u2030\u1e00-\u1eff]{3}", t):
        return ""
    label_ = set(re.findall(r"[^\W\d_]+", (title + " " + artist).lower()))
    if len({x for x in words if x not in label_ and x not in DULL and len(x) > 2}) < 5:
        return ""
    t = trim(t, 420)
    return t[0].upper() + t[1:] if len(t) < 700 else ""


def whole_articles(titles):
    """Readable text of complete articles; what stood in italics is kept between ‹ and ›."""
    out = {}
    for batch in chunks(sorted(set(titles)), 10):
        q = api("en.wikipedia.org", action="query", prop="revisions", rvprop="content", rvslots="main", redirects=1, titles="|".join(batch))["query"]
        hop = {r["to"]: r["from"] for k in ("normalized", "redirects") for r in q.get(k, [])}
        for p in q.get("pages", []):
            if not p.get("revisions"):
                continue
            t = p["revisions"][0]["slots"]["main"].get("content", "")
            t = re.sub(r"(?s)<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>|<gallery.*?</gallery>|<math.*?</math>", "", t)
            t = re.sub(r"(?i)\{\{\s*(?:circa|c\.|ca\.)\s*\|([^{}|]*)[^{}]*\}\}", r"c. \1", t)
            t = re.sub(r"(?i)\{\{\s*(?:lang|langx)\s*\|[^{}|]*\|([^{}|]*)[^{}]*\}\}", r"\1", t)
            t = re.sub(r"(?i)\{\{\s*(?:convert|cvt)\s*\|([^{}|]*)\|([^{}|]*)[^{}]*\}\}", r"\1 \2", t)
            for _ in range(8):
                t = re.sub(r"\{\{[^{}]*\}\}", "", t)
            t = re.sub(r"(?s)\{\|.*?\n\|\}", "", t)
            for _ in range(3):  # captions hold links of their own
                t = re.sub(r"(?i)\[\[(?:file|image|category):(?:[^\[\]]|\[\[[^\[\]]*\]\])*\]\]", "", t)
            t = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", t)
            t = re.sub(r"\[https?://\S+ ?([^\]]*)\]", r"\1", t).replace("'''", "")
            t = re.sub(r"''(.+?)''", r"‹\1›", t)
            keep = [x.strip() for x in t.split("\n") if x.strip() and x.strip()[0] not in "*#|:;={}!<"]
            out[hop.get(p["title"], p["title"])] = [html.unescape(re.sub(r"<[^>]+>|\(\s*[;,]?\s*\)", "", x)) for x in keep]
    return out


COMMON_TITLE = re.compile(r"(?i)^(self.?portrait|madonna|virgin|portrait of (a|an|the) |still.?life|landscape|crucifixion|annunciation|holy family|adoration|nude|bather|the kiss$|spring$|summer$"
                          r"|autumn$|winter$|composition|untitled|nativity|resurrection|last supper|pieta|study|head of|flowers|portrait$)")
bare = lambda t: re.sub(r"^(the|a|an|la|le|les|der|die|das|il|portrait of) ", "", re.sub(r"[^\w ]", "", re.sub(r"\(.*?\)", "", t)).lower().strip())


def told_of(title, paragraphs):
    """What the article on the artist says about one work."""
    want = bare(title)
    if len(want) < 6 or COMMON_TITLE.search(title):
        return ""
    for para in paragraphs:
        if want.split()[0] not in para.lower():
            continue
        sentences, start = [], 0
        for m in re.finditer(r"[.!?][\"”’›]*(?= [A-Z0-9\"“‘'‹])", para):
            if not ABBR.search(para[start:m.end()]):
                sentences.append(para[start:m.end()].strip())
                start = m.end()
        sentences.append(para[start:].strip())
        for i, t in enumerate(sentences):
            marked = re.findall(r"‹(.+?)›", t)
            if not any(bare(x) == want for x in marked) or len(marked) > 3 or not 55 < len(t) < 420 or t[-1] not in ".!?”\"":
                continue
            more_ = sentences[i + 1] if i + 1 < len(sentences) else ""
            if re.match(r"(It|In it|The (painting|work|picture|sculpture|portrait|canvas|composition|figure)|This (painting|work|picture|portrait))\b", more_) and len(t) + len(more_) < 430:
                t += " " + more_
            # It has to be about art, and make sense on its own.
            if (re.match(r"(But|And|Among (them|these)|In that|At (this|that)|It was at|Another|This|These|Such|Both|Through a) ?\b", t)
                    or not re.search(r"(?i)paint|work|exhibit|sculpt|fresco|canvas|series|depict|portrait|print|shows|altar|picture|salon|composition|model|statue|bronze|engrav|illuminat", t)):
                continue
            rest = [x for x in re.findall(r"[^\W\d_]+", t.lower()) if x not in DULL and x not in want]
            if len(rest) >= 5 and re.search(r"\b(is|was|were|are|had|has|\w+ed|shows?|made|won|became|began|sold|led|drew|took|gave)\b", t):
                t = re.sub(r"^(However|Also|Thus|Meanwhile|Moreover|Furthermore|In addition|Therefore|Nevertheless|For example|For instance), (\w)", lambda m: m[2].upper(), t)
                return re.sub(r"\s+", " ", t.replace("‹", "").replace("›", ""))
    return ""


MATERIAL = re.compile(r"\b(oil|tempera|fresco|bronze|marble|watercolou?r|gouache|pastel|ink|etching|engraving|woodcut|woodblock|lithograph|chalk|charcoal"
                      r"|pencil|graphite|acrylic|plaster|terracotta|limestone|wood|mosaic|gold|silver|silk|paper|canvas|panel|aquatint|drypoint|clay|stone|enamel|ivory)\b", re.I)


def material(t):
    t = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", t)
    m = re.match(r"(?i)\{\{\s*(?:technique|medium)\s*\|([^{}]*)\}\}\s*$", t)
    if m:
        parts = [re.sub(r"^(1|2|3|on|support|and|medium)\s*=\s*", "", x).strip() for x in m[1].split("|") if not re.match(r"\s*(adj|color|lang)", x)]
        t = medium([x for x in parts if x]) if len(parts) < 4 else ""
    else:
        t = re.sub(r"^\{\{\s*([^{}|]*)\s*\}\}$", r"\1", t)
    t = plain(t).strip(" .")
    return t[0].upper() + t[1:] if t and len(t) < 60 and MATERIAL.search(t) and not re.search(r"[{}|=]", t) else ""


def place_facts(ids):
    """Coordinates, country and a photograph for everything that is somewhere."""
    out = {}
    for batch in chunks(sorted(set(ids)), 50):
        for r in sparql("""SELECT ?x (SAMPLE(?l) AS ?name) (SAMPLE(?c) AS ?at) (SAMPLE(?i) AS ?img)
              (SAMPLE(?b) AS ?banner) (SAMPLE(?nl) AS ?country) (SAMPLE(?ki) AS ?capimg) (SAMPLE(?kl) AS ?capital)
              (GROUP_CONCAT(DISTINCT ?tl; separator="|") AS ?types) (MAX(?s) AS ?links) WHERE {
              VALUES ?x { %s } ?x wikibase:sitelinks ?s; rdfs:label ?l. FILTER(LANG(?l) = "en")
              OPTIONAL { ?x wdt:P625 ?c0 } OPTIONAL { ?x wdt:P276/wdt:P625 ?c1 } OPTIONAL { ?x wdt:P159/wdt:P625 ?c2 }
              BIND(COALESCE(?c0, ?c1, ?c2) AS ?c) FILTER(BOUND(?c))
              OPTIONAL { ?x wdt:P18 ?i } OPTIONAL { ?x wdt:P948 ?b }
              OPTIONAL { ?x wdt:P17 ?n. ?n rdfs:label ?nl. FILTER(LANG(?nl) = "en") }
              OPTIONAL { ?x wdt:P36 ?k. ?k wdt:P18 ?ki; rdfs:label ?kl. FILTER(LANG(?kl) = "en") }
              OPTIONAL { ?x wdt:P31 ?t. ?t rdfs:label ?tl. FILTER(LANG(?tl) = "en") }
              } GROUP BY ?x""" % " ".join("wd:" + i for i in batch)):
            m = re.match(r"Point\((\S+) (\S+)\)", r.get("at", ""))
            if m and not NOT_A_PLACE.search(r.get("types", "")):
                name = lambda k: urllib.parse.unquote(qid(r[k])).replace("_", " ") if r.get(k) else ""
                nation = bool(re.search(r"\bcountry\b|sovereign state", r.get("types", "")))
                photo = next((f for f in (name("img"), name("banner")) if f and not OLD_PICTURE.search(f)), "")
                of = ""
                if (nation or not photo) and name("capimg") and not OLD_PICTURE.search(name("capimg")):
                    photo, of = name("capimg"), r.get("capital", "")
                out[qid(r["x"])] = {
                    "n": r["name"], "x": round(float(m[1]), 3), "y": round(float(m[2]), 3),
                    "c": "" if nation or r.get("country") == r["name"] else r.get("country", ""),
                    "nation": int(nation), "file": photo, "of": of, "links": int(r["links"])}
    return out


def mark(text, pairs, gazetteer=()):
    """Links names in a text: each artist once, each place wherever it appears."""
    spots, used = [], set()
    taken = lambda a, b: any(a < y and x < b for x, y, _ in spots)
    for strict, (words, code) in ([(False, p) for p in sorted(pairs, key=lambda p: -len(p[0]))]
                                  + [(True, p) for p in gazetteer if p[0] in text]):
        if words not in text or code[0] == "a" and code in used:
            continue
        for m in re.finditer(r"(?<![\w-])" + re.escape(words) + r"(?![\w-])", text):
            before, after = text[:m.start()], text[m.end():]
            if strict and (not (BEFORE_PLACE.search(before) or re.search(r"(^|[.!?:;] )$", before)) or re.match(r" (?!Salon|Academy)[A-Z]", after)
                           or re.search(r"Judge?ment of $", before)):
                continue
            if not taken(m.start(), m.end()):
                spots.append((m.start(), m.end(), code))
                used.add(code)
                if code[0] == "a":
                    break
    for a, b, code in sorted(spots, reverse=True):
        text = f"{text[:a]}[[{code}|{text[a:b]}]]{text[b:]}"
    return text


# ---------------------------------------------------------------- the map
def write_atlas():
    """Country outlines from Natural Earth (public domain), as small integer steps."""
    raw = json.loads(fetch("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/"
                           "geojson/ne_50m_admin_0_countries.geojson", binary=True))
    out = []
    for f in raw["features"]:
        p, g = f["properties"], f["geometry"]
        if p["NAME"] == "Antarctica":
            continue
        rings = []
        for poly in (g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]):
            for ring in poly:
                flat, last = [], None
                for x, y in ring:
                    q = (round(x * 50), round(y * 50))
                    if last is None:
                        flat += q
                    elif q != last:
                        flat += (q[0] - last[0], q[1] - last[1])
                    last = q
                if len(flat) >= 8:
                    rings.append(flat)
        out.append({"n": p["NAME_EN"] or p["NAME"], "x": round(p["LABEL_X"], 1), "y": round(p["LABEL_Y"], 1),
                    "r": p["LABELRANK"], "p": rings})
    (OUT / "atlas.js").write_text("window.ATLAS=" + dump(out) + ";\n", encoding="utf-8")


# ---------------------------------------------------------------- build
def dump(o):
    return json.dumps(o, ensure_ascii=False, separators=(",", ":"))


def full_date(e, prop):
    ss = statements(e, prop)
    v = ss[0]["mainsnak"]["datavalue"]["value"] if ss else None
    if v and v["precision"] == 11:
        y, m, d = re.match(r"\+(\d+)-(\d\d)-(\d\d)", v["time"] if v["time"][0] == "+" else "+0-01-01").groups()
        month = "January February March April May June July August September October November December".split()
        return f"{int(d)} {month[int(m) - 1]} {int(y)}" if int(y) else when(e, prop)
    return when(e, prop)


def in_copyright(e):
    died, born = (re.search(r"\d{4}", when(e, p)) for p in ("P570", "P569"))
    if died:
        return int(died.group()) > IN_COPYRIGHT_AFTER
    return bool(born and int(born.group()) > 1850)


def opens(info):
    """Can Wikimedia actually resize this file? Only worth asking about giants."""
    if info["size"] > TOO_BIG:
        return False
    if info["width"] * info["height"] < 1e8 or "/330px-" not in info.get("thumburl", ""):
        return True
    try:
        fetch(info["thumburl"].split("?")[0], binary=True, pause=0.5)
        return True
    except urllib.error.HTTPError:
        return False


# "Flemish painter" -> Belgium. The catalogue's own nationality is often a state
# that no longer exists, such as the Duchy of Brabant.
NATIONS = {
    "Italy": "Italian Bolognese Florentine Venetian Umbrian Sienese Roman Tuscan Genoese Milanese Neapolitan Lombard",
    "France": "French Lorrain Breton", "Germany": "German Prussian Bavarian Saxon", "Netherlands": "Dutch",
    "Belgium": "Flemish Belgian Netherlandish", "Russia": "Russian Soviet", "United States": "American African-American",
    "United Kingdom": "British English Welsh Scottish", "Japan": "Japanese Japan", "Switzerland": "Swiss Genevan",
    "Spain": "Spanish Catalan Basque", "Denmark": "Danish", "Poland": "Polish", "Norway": "Norwegian",
    "China": "Chinese", "Sweden": "Swedish", "Ukraine": "Ukrainian", "Greece": "Greek Athenian Cretan",
    "Austria": "Austrian", "Portugal": "Portuguese", "Czech Republic": "Czech Bohemian Moravian", "India": "Indian Mughal",
    "Belarus": "Belarusian", "Finland": "Finnish Finland", "Mexico": "Mexican", "Hungary": "Hungarian",
    "Armenia": "Armenian", "Slovenia": "Slovenian Slovene", "Canada": "Canadian", "Lithuania": "Lithuanian",
    "Iran": "Persian Iranian Safavid", "Brazil": "Brazilian", "Slovakia": "Slovak", "Ireland": "Irish",
    "Turkey": "Ottoman Turkish", "Croatia": "Croatian", "Serbia": "Serbian", "Romania": "Romanian",
    "Bulgaria": "Bulgarian", "Latvia": "Latvian", "Estonia": "Estonian", "Georgia": "Georgian", "Chile": "Chilean",
    "Argentina": "Argentine Argentinian", "Peru": "Peruvian", "Australia": "Australian", "Korea": "Korean",
    "Luxembourg": "Luxembourgish", "Iceland": "Icelandic", "Philippines": "Filipino", "Uruguay": "Uruguayan",
}
NATION_OF = {word: nation for nation, words in NATIONS.items() for word in words.split()}


def year_of(text):
    """A single year for sorting: "c. 1395/1400" -> 1397, "15th century" -> 1450."""
    years = [int(y) for y in re.findall(r"\d{3,4}", text)]
    century = re.match(r"(\d+)\w\w century", text)
    n = sum(years) // len(years) if years else int(century[1]) * 100 - 50 if century else None
    return -n if n and "BC" in text else n


def listing(words):
    return ", ".join(words[:-1]) + (" and " if len(words) > 1 else "") + words[-1]


wiki = lambda e: e.get("sitelinks", {}).get("enwiki", {}).get("title")
link = lambda t: "https://en.wikipedia.org/wiki/" + urllib.parse.quote(t.replace(" ", "_"))
LOUVRE = re.compile(r"of the Louvre$")


def find_works(people):
    """The most widely written-about works of each artist, best first."""
    rows = sparql("SELECT ?a ?w ?s (SAMPLE(?i) AS ?img) WHERE { VALUES ?a { %s } "
                  "?w wdt:P170 ?a; wdt:P18 ?i; wikibase:sitelinks ?s. } GROUP BY ?a ?w ?s"
                  % " ".join("wd:" + a for a in people))
    found = {}
    for r in rows:
        found.setdefault(qid(r["a"]), []).append((-int(r["s"]), int(qid(r["w"])[1:])))
    return {a: sorted(ws)[:FETCH_WORKS] for a, ws in found.items()}


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--limit", type=int, default=366, help="number of artists who get a day")
    limit = ap.parse_args().limit
    CACHE.mkdir(exist_ok=True)
    (OUT / "rooms").mkdir(parents=True, exist_ok=True)
    movements = json.loads((HERE / "movements.json").read_text(encoding="utf-8"))
    notes = []

    print("Finding artists", flush=True)
    occ = " ".join("wd:" + o for o in OCCUPATIONS.split())
    rows = sparql(f"""SELECT DISTINCT ?a ?s WHERE {{ VALUES ?o {{ {occ} }}
        ?a wdt:P106 ?o; wikibase:sitelinks ?s; wdt:P31 wd:Q5. FILTER(?s >= 30) }}""")
    rank = {qid(r["a"]): int(r["s"]) for r in rows}
    order = sorted(rank, key=lambda a: (-rank[a], a))

    # First the most famous, then a reserve of artists safely out of copyright, so
    # that there is one for every day of a leap year after the checks below.
    chosen, reserve, works_of = {}, {}, {}
    for batch in chunks(order, 15):
        full = len(chosen) >= limit * 1.25
        if full and len(reserve) >= limit * 0.4:
            break
        people = entities(batch)
        batch = [a for a in batch
                 if ARTIST_WORDS.search(people[a].get("descriptions", {}).get("en", {}).get("value", ""))
                 and "enwiki" in people[a].get("sitelinks", {})
                 and not (full and in_copyright(people[a]))]
        if not batch:
            continue
        for a, top in find_works(batch).items():
            works_of[a] = top
        for a in batch:
            top = works_of.get(a, [])
            # At least two works must be famous in their own right.
            if len(top) >= MIN_WORKS and top[1][0] <= -1:
                works_of[a] = [f"Q{n}" for _, n in top]
                (reserve if full else chosen)[a] = people[a]
            else:
                works_of.pop(a, None)
    print(f"  {len(chosen)} artists and {len(reserve)} in reserve", flush=True)

    print("Reading works", flush=True)
    works = entities(w for a in chosen for w in works_of[a])
    link_ids = set()
    for e in works.values():
        for p in ("P186", "P195", "P276", "P31"):
            link_ids.update(refs(e, p))
    for e in chosen.values():
        for p in ("P19", "P20", "P135", "P27", "P1066"):
            link_ids.update(refs(e, p))
    names = {k: label(v) for k, v in entities(sorted(link_ids), "labels").items()}

    print("Reading Wikipedia", flush=True)
    text = extracts([wiki(e) for e in chosen.values()] + [wiki(e) for e in works.values() if wiki(e)])

    print("Checking images", flush=True)
    info = image_info([v for e in list(works.values()) + list(chosen.values()) for v in values(e, "P18")[:1]])

    print("Reading movements", flush=True)
    asked = {t for m in movements for t in m["works"] + m["artists"] + m["where"] + [m["wiki"]]}
    asked |= {t for m in movements for t, _ in WIKILINK.findall(m["text"])}
    found = resolve(asked)
    for m in movements:
        for t in m["works"] + m["artists"] + [m["wiki"]] + [t for t, _ in WIKILINK.findall(m["text"])]:
            if t not in found:
                notes.append(f"{m['id']}: no Wikipedia article called {t!r}")
    qids = lambda ts: [found[t][0] for t in ts if t in found]
    listed = [a for a in dict.fromkeys(a for m in movements for a in qids(m["artists"]))
              if a not in chosen and a not in reserve]
    extra = list(reserve) + listed
    people = {**chosen, **reserve, **entities(listed)}
    for batch in chunks(listed, 15):
        for a, top in find_works(batch).items():
            works_of[a] = [f"Q{n}" for _, n in top]
    more = entities([w for a in extra for w in works_of.get(a, []) if w not in works]
                    + [w for m in movements for w in qids(m["works"]) if w not in works])
    works.update(more)
    makers = entities(c for m in movements for w in qids(m["works"]) for c in refs(works[w], "P170") if c not in people)
    link_ids2 = set()
    for e in list(more.values()) + [people[a] for a in extra]:
        for p in ("P186", "P195", "P276", "P31", "P19", "P20", "P135", "P1066"):
            link_ids2.update(refs(e, p))
    names.update({k: label(v) for k, v in entities(sorted(link_ids2 - link_ids), "labels").items()})
    name_list = lambda ids: [names[i] for i in dict.fromkeys(ids) if names.get(i)]
    text.update(extracts([wiki(people[a]) for a in extra if wiki(people[a])]
                         + [wiki(e) for e in more.values() if wiki(e)]))

    print("Reading what is pictured", flush=True)
    shown_ids = {q for e in works.values() if not wiki(e)
                 for q in refs(e, "P180")[:6] + refs(e, "P921")[:3] + refs(e, "P136")[:1] + refs(e, "P1071")[:1] + refs(e, "P179")[:1]}
    names.update({k: label(v) for k, v in entities(sorted(shown_ids - set(names)), "labels").items()})

    show_ids = {q for e in works.values() if not wiki(e) for q in refs(e, "P608")[:1]}
    names.update({k: label(v) for k, v in entities(sorted(show_ids - set(names)), "labels").items()})

    print("Finding self-portraits", flush=True)
    selfies = {}
    for batch in chunks(people, 60):
        for r in sparql("SELECT ?a ?w ?s (SAMPLE(?i) AS ?img) (SAMPLE(YEAR(?d)) AS ?y) WHERE { VALUES ?a { %s } "
                        "?w wdt:P170 ?a; wdt:P136 wd:Q192110; wdt:P18 ?i; wikibase:sitelinks ?s. "
                        "OPTIONAL { ?w wdt:P571 ?d } } GROUP BY ?a ?w ?s" % " ".join("wd:" + a for a in batch)):
            best = (-int(r["s"]), qid(r["w"]), urllib.parse.unquote(qid(r["img"])).replace("_", " "), r.get("y", ""))
            a = qid(r["a"])
            if a not in selfies or best < selfies[a]:
                selfies[a] = best
    info.update(image_info([s[2] for s in selfies.values() if s[2] not in info]
                           + [v for e in list(more.values()) + [people[a] for a in extra]
                              for v in values(e, "P18")[:1] if v not in info]))

    # ---- links in the prose
    print("Linking names and places", flush=True)
    used = [people[a] for a in people] + [works[w] for a in people for w in works_of.get(a, [])] \
        + [works[w] for m in movements for w in qids(m["works"])]
    titles = list(dict.fromkeys(wiki(e) for e in used if wiki(e)))
    leads = lead_links(titles)
    said = {}  # what Wikipedia's editors mean by a word: "Holland", "New York", "Constantinople"
    for found_ in leads.values():
        for w, to in found_.items():
            said.setdefault(w, {}).setdefault(to, 0)
            said[w][to] += 1
    for t in titles:
        short = trim(text.get(t), 800)
        leads[t] = {w: to for w, to in leads.get(t, {}).items() if w in short}
    target = resolve({to for found_ in leads.values() for to in found_.values()})
    target.update(found)
    somewhere = {q for q, has in target.values() if has and q not in works}
    for e in used:
        for p in ("P19", "P20", "P195", "P276", "P1071"):
            somewhere.update(refs(e, p))
    somewhere.add("Q19675")
    somewhere |= {qid(r["x"]) for r in sparql("SELECT DISTINCT ?x WHERE { ?x wdt:P31 wd:Q3624078; wikibase:sitelinks ?s. FILTER(?s > 100) }")}
    places = place_facts(somewhere - set(people))
    known = {}
    for q, p in sorted(places.items(), key=lambda kv: kv[1]["links"]):
        if p["n"][0].isupper() and (p["links"] >= 25 or " " in p["n"]):
            known[p["n"]] = "p" + q  # the best-known place of that name wins
    for w, tos in said.items():
        to = max(tos, key=tos.get)
        q = target.get(to, ("",))[0]
        if q in places and w[0].isupper() and (tos[to] >= 2 or " " in w) and tos[to] >= 0.7 * sum(tos.values()):
            known[w] = "p" + q
    gazetteer = sorted(known.items(), key=lambda p: -len(p[0]))
    movement_of = {found[m["wiki"]][0]: m for m in reversed(movements) if m["wiki"] in found}

    def code_for(q):
        return "a" + q if q in people else "p" + q if q in places else None

    artist_names = {}
    for q, e in people.items():
        n = (wiki(e) or label(e)).split(" (")[0]
        if " " in n or rank.get(q, 0) > 90:
            artist_names[n] = "a" + q

    def rich(raw, title, limit_, own=None):
        short = trim(raw, limit_)
        pairs = {w: code_for(target[to][0]) for w, to in leads.get(title, {}).items() if to in target}
        for n, c in artist_names.items():
            if n in short and (" " in n or not re.search(rf"[A-Z]\w+ {re.escape(n)}\b|\b{re.escape(n)} [A-Z]", short)):
                pairs.setdefault(n, c)
        return mark(short, [(w, c) for w, c in pairs.items() if c and c != own], gazetteer)

    def named(q, words=None):
        words = words or names.get(q) or places.get(q, {}).get("n", "")
        c = code_for(q)
        return f"[[{c}|{words}]]" if c and words else words

    def usable(w, file):
        """A picture of the work that will really open."""
        pic = info.get(file)
        if pic and not opens(pic):
            swap = smaller_scan(w, pic)
            notes.append(f"{label(works[w])}: {file!r} is too large; "
                         + (f"using a {swap['width']} px scan" if swap else "no other scan, left out"))
            return swap
        return pic if pic and pic["mime"] in ("image/jpeg", "image/png") else None

    def caption(we, artist):
        """A few plain facts for a work that has no encyclopedia article."""
        year, born, died = when(we, "P571"), year_of(when(artist, "P569")) if artist else None, \
            year_of(when(artist, "P570")) if artist else None
        genre = next((names[q] for q in refs(we, "P136")[:1] if names.get(q)), "")
        genre = re.sub(r"^(genre) (art|painting)$", "scene of everyday life", re.sub(r" (painting|art)$", "", genre))
        genre = {"landscape": "landscape", "religious": "religious work", "history": "history painting", "figure": "figure study",
                 "genre": "scene of everyday life", "mythological": "mythological scene", "marine": "seascape",
                 "animal": "picture of animals", "floral": "flower piece", "ukiyo-e": "woodblock print", "village scape": "village scene", "public": "public artwork", "abstract": "abstract work",
                 "ink and color": "painting in ink and colour", "ink wash": "painting in ink wash", "architectural": "view of buildings",
                 "military": "military scene", "battle": "battle scene", "panoramic": "panorama", "erotic": "erotic scene", "pastoral": "pastoral scene",
                 "nishiki-e": "colour woodblock print", "inverted still-life": "still life", "religious sculpture as genre": "religious sculpture",
                 "heroic nudity": "nude", "atelier scene": "studio scene", "black-figure pottery": "black-figure pot",
                 **dict.fromkeys(("realism", "social realism", "figurative", "academic", "profile", "art of sculpture", "art of drawing",
                                  "art gallery", "geometric abstraction", "nikuhitsu-ga"), ""), "cityscape": "city view", "still life": "still life", "nude": "nude"}.get(genre, genre)
        if re.search(r"self.?portrait", label(we), re.I):
            genre = "self-portrait"
        elif genre and genre in label(we).lower():  # "Landscape with Cows": A landscape.
            genre = ""
        if len(genre) > 30 or genre[:1].isupper():
            genre = ""
        made = refs(we, "P1071")[:1]
        age = int(year[-4:]) - born if born and re.fullmatch(r"(c\. )?\d{4}", year) else None
        # The age only says something when the artist is the one in the picture.
        old = f"when the artist was about {age}" if "self-portrait" in genre and age and 12 <= age <= 99 and (not died or int(year[-4:]) <= died) else ""
        the = "the " if made and re.search("Chapel|Palace|Basilica|Abbey|United|Netherlands|Republic|Empire|Kingdom", named(made[0])) else ""
        place = f"in {the}{named(made[0])}" if made and named(made[0]).startswith("[[p") else ""
        made_ = " ".join(filter(None, ("made" if place or old else "", place, old)))
        first = ", ".join(filter(None, (f"{'An' if genre[0] in 'aeiou' else 'A'} {genre}" if genre else "", made_)))
        out = [first[0].upper() + first[1:] + "."] if first else []
        things = []
        for q in refs(we, "P180")[:8] + refs(we, "P921")[:3]:
            n = names.get(q, "")
            if n and q not in refs(we, "P170") and n.lower() not in (genre, label(we).lower()) and n not in (names.get(t) for t in things) \
                    and not re.search(r"^(human|person|nudity|female|male|adult|portrait|painting|.* (nudity|painting|portrait)|.*(gaze|facing|position|posture|view|looking|hair|breast|buttock|dimple|reclining|topless|nipple).*"
                                  r"|calf|back|leg|arm|hand|foot|navel|chignon|contrapposto|contre-jour|sitting|standing|seat|darkness|entertainment)$", n, re.I):
                things.append(q)
        # "Cupid, Psyche and Cupid and Psyche"
        things = [q for q in things if " and " not in names[q]][:5] or things[:1]
        if things:
            out.append(f"Pictured: {listing([named(q) for q in things])}.")
        series = next((names[q] for q in refs(we, "P179") if names.get(q)), "")
        if series:
            out.append(f"Part of the series {series}.")
        # Only the Salons, where a work was first seen; not modern loan shows.
        salon = next((names[q] for q in refs(we, "P608") if re.fullmatch(r"(Paris )?Salon (of )?\d{4}", names.get(q, ""))), "")
        if salon:
            out.append(f"Shown at the {salon}.")
        return " ".join(out)

    def describe(w, own=None):
        we = works[w]
        at = [p for p in current(we, "P195") if names.get(p)] or [p for p in current(we, "P276") if names.get(p)]
        place = ""
        if at:
            words = museum(names[at[0]])
            place = f"[[pQ19675|{words}]]" if LOUVRE.search(names[at[0]]) and "Q19675" in places else named(at[0], words)
        out = {"title": label(we), "year": when(we, "P571"), "medium": medium(name_list(refs(we, "P186"))),
               "kind": (name_list(refs(we, "P31")) or [""])[0], "place": place,
               "hcm": cm(we, "P2048"), "wcm": cm(we, "P2049")}
        if wiki(we):
            out["text"] = rich(text.get(wiki(we)), wiki(we), 420, own)
            out["wiki"] = link(wiki(we))
        if not out.get("text"):
            maker_ = next((people[c] for c in refs(we, "P170") if c in people), None)
            out["text"] = caption(we, maker_)
        return out

    def artist_room(a, least):
        e, hung, seen = people[a], [], set()
        recent = in_copyright(e)
        for w in works_of.get(a, []):
            we = works[w]
            mine = [s for s in statements(we, "P170") if s["mainsnak"]["datavalue"]["value"].get("id") == a]
            file, title = (values(we, "P18") or [""])[0], label(we)
            if (not mine or DOUBT_QUALIFIERS & set(mine[0].get("qualifiers", {})) or not title
                    or file in seen or title.lower() in seen
                    or title.lower().replace("’", "'") in SKIP_TITLES
                    or NOT_HANGABLE.search((name_list(refs(we, "P31")) or [""])[0])):
                continue
            pic = usable(w, file)
            if not pic or pic["width"] < 500:
                continue
            img = picture(pic)
            # A public-domain photo of a sculpture says nothing about the sculpture.
            if recent and (not PUBLIC_DOMAIN.search(img["license"])
                           or SOLID.search((name_list(refs(we, "P31")) or [""])[0])):
                continue
            seen |= {file, title.lower()}
            hung.append({k: v for k, v in {**describe(w, "a" + a), "img": img}.items() if v})
            if len(hung) == MAX_WORKS:
                break
        if len(hung) < least or not wiki(e):
            return None
        styles = [m for m in movements if a in qids(m["artists"])]
        styles += [movement_of[q] for q in refs(e, "P135") if q in movement_of and movement_of[q] not in styles]
        shown = [f"[[m{m['id']}|{m['name']}]]" for m in styles]
        for n in name_list(refs(e, "P135")):
            if not any(n.lower().rstrip("s") in s.lower() for s in shown) and len(shown) < 3:
                shown.append(n[0].upper() + n[1:])
        face = info.get((values(e, "P18") or [""])[0])
        room = {"id": a, "name": wiki(e).split(" (")[0], "born": when(e, "P569").replace("–", "/"), "died": when(e, "P570").replace("–", "/"),
                "bornIn": next((named(q) for q in refs(e, "P19") if names.get(q)), ""),
                "diedIn": next((named(q) for q in refs(e, "P20") if names.get(q)), ""),
                "movement": shown[:3], "teacher": [named(q) for q in refs(e, "P1066") if names.get(q)][:2],
                "what": e.get("descriptions", {}).get("en", {}).get("value", ""),
                "text": rich(text.get(wiki(e)), wiki(e), 780, "a" + a), "wiki": link(wiki(e)),
                "portrait": picture(face) if face and opens(face) else None, "works": hung}
        return {k: v for k, v in room.items() if v}

    rooms, daily = {}, []
    for a in list(chosen) + extra:
        r = artist_room(a, 3 if a in listed else MIN_WORKS)
        if r:
            rooms[a] = r
            if len(daily) < limit and len(r["works"]) >= MIN_WORKS:
                daily.append(r)
    if len(daily) < limit:
        notes.append(f"ONLY {len(daily)} DAILY ARTISTS, wanted {limit}")

    # ---- movement rooms
    halls = []
    for m in movements:
        hung = []
        for w in dict.fromkeys(qids(m["works"])):
            we = works[w]
            by = [c for c in refs(we, "P170") if c in people or c in makers]
            maker = people.get(by[0]) or makers.get(by[0]) if by else None
            year = re.search(r"\d{4}", when(we, "P571"))
            recent = in_copyright(maker) if maker else bool(year and int(year.group()) > 1930 and "BC" not in when(we, "P571"))
            out = describe(w)
            if maker:
                out["by"] = named(by[0], (wiki(maker) or label(maker)).split(" (")[0])
            pic = usable(w, (values(we, "P18") or [""])[0])
            if recent and (not pic or SOLID.search(out["kind"]) or not PUBLIC_DOMAIN.search(picture(pic)["license"])):
                notes.append(f"{m['id']}: {out['title']!r} is not free to show")
                continue
            if not pic or pic["width"] < 400:
                notes.append(f"{m['id']}: no picture for {out['title']!r}")
                continue
            hung.append({k: v for k, v in {**out, "img": picture(pic)}.items() if v})
        # Fill the room from the galleries of the movement's own artists, in turn.
        free = [rooms[a] for a in qids(m["artists"]) if a in rooms]
        have = {w["img"]["page"] for w in hung}
        for turn in range(MAX_WORKS):
            for r in free:
                w = r["works"][turn] if turn < len(r["works"]) else None
                year = re.search(r"\d{4}", w.get("year", "")) if w else None
                if (w and len(hung) < 8 and w["img"]["page"] not in have
                        and (not year or m["from"] - 15 <= int(year.group()) <= m["to"] + 15)):
                    have.add(w["img"]["page"])
                    hung.append({**w, "by": f"[[a{r['id']}|{r['name']}]]"})
        if len(hung) < 3:
            notes.append(f"ROOM DROPPED: {m['name']}, only {len(hung)} works free to show")
            continue
        pairs = [(x[2] or x[1], code_for(found[x[1]][0])) for x in WIKILINK.finditer(m["text"]) if x[1] in found]
        unfree = [t for t in m["artists"] if t not in found or found[t][0] not in rooms]
        for t in unfree:
            last = t.split(" (")[0]
            if last in m["text"]:
                notes.append(f"TEXT of {m['id']} still names {last}, who has no gallery")
        body = mark(WIKILINK.sub(lambda x: x[2] or x[1], m["text"]), [p for p in pairs if p[1]], gazetteer)
        halls.append({"id": m["id"], "kind": "movement", "wing": m["wing"], "name": m["name"], "dates": m["dates"],
                      "from": m["from"], "to": m["to"], "wall": m["wall"], "text": body, "wiki": link(m["wiki"]),
                      "where": [named(found[t][0], t) if t in found else t for t in m["where"]],
                      "artists": [named(found[t][0], t.split(" (")[0]) for t in m["artists"] if t not in unfree],
                      "works": hung})

    print("Reading the pages the pictures came from", flush=True)
    hung_ = [(w, r["name"], r) for r in rooms.values() for w in r["works"]] + [(w, w.get("by", ""), None) for h in halls for w in h["works"]]
    page_of = lambda w: urllib.parse.unquote(w["img"]["page"].split("/wiki/")[-1]).replace("_", " ")
    article = lambda w: urllib.parse.unquote(w["wiki"].split("/wiki/")[-1]).replace("_", " ") if w.get("wiki") else ""
    right = lambda w, pairs: any(.8 < (b / a) / (w["img"]["w"] / w["img"]["h"]) < 1.25 for a, b in pairs)
    own_size = lambda w: [(w["hcm"], w["wcm"])] if w.get("hcm") and w.get("wcm") else []
    pages = source_pages(page_of(w) for w, _, _ in hung_ if not w.get("wiki") or not right(w, own_size(w) + box_size(boxes.get(article(w), ""))))
    articles = whole_articles(article(r) for r in rooms.values())
    by_name = {r["name"]: r for r in rooms.values()}
    for w, who, r in hung_:
        desc, src = pages.get(page_of(w), ("", ""))
        box, prose = boxes.get(article(w), ""), text.get(article(w)) or ""
        stated = field(src, "dimensions|size")
        if re.search(r"(?i)provin|negativ|fototip|photo", stated):
            stated = ""
        settle_size(w, box_size(box) + sizes_in(stated) + sizes_in(prose) + sizes_in(plain(desc)), prose)
        if not w.get("medium"):
            w["medium"] = material(field(box, "medium|material")) or material(field(src, "medium|technique"))
        if not w.get("wiki"):
            told, whence = story(desc, w["title"], re.sub(r"\[\[\w+\|", "", who)), w["img"]["page"]
            home_ = r or by_name.get(re.sub(r"\[\[\w+\||\]\]", "", who))
            if home_ and len(told) < 160:
                said_ = told_of(w["title"], articles.get(article(home_), []))
                if said_:
                    told, whence = said_, home_["wiki"]
            if told:
                w["text"] = mark(told, [(n, c) for n, c in artist_names.items() if n in told and not (r and c == "a" + r["id"])], gazetteer)
                w["from"] = whence

    # Where no size is recorded anywhere, the artist's usual one, and it is shown as a guess.
    family = lambda w: "solid" if SOLID.search(w.get("kind", "")) else "paper" if PAPER_KIND.search(w.get("kind", "") + w.get("medium", "")) else "flat"
    area = lambda w: (w["hcm"] * w["wcm"]) ** .5
    known_, everyone = {}, {}
    for w, who, r in hung_:
        if w.get("hcm") and w.get("wcm"):
            maker_ = r["id"] if r else (re.match(r"\[\[a(Q\d+)", who) or [0, ""])[1]
            known_.setdefault((maker_, family(w)), []).append(area(w))
            everyone.setdefault((family(w), w.get("kind", "")), []).append(area(w))
    middle = lambda v: sorted(v)[len(v) // 2]
    for w, who, r in hung_:
        if w.get("hcm") or w.get("wcm"):
            continue
        maker_ = r["id"] if r else (re.match(r"\[\[a(Q\d+)", who) or [0, ""])[1]
        kind_, fam = w.get("kind", ""), family(w)
        sort_ = next((x for x in ("fountain", "tomb|sepulchral|funer", "memorial|monument|column", "group") if re.search(x, kind_)), "")
        mine = known_.get((maker_, fam), []) if maker_ and not sort_ else []
        alike = [x for (f_, k_), v in everyone.items() for x in v if (re.search(sort_, k_) if sort_ else f_ == fam and (k_ == kind_ or fam != "solid"))]
        if not sort_ and fam != "solid" and len(everyone.get((fam, kind_), [])) >= 5:
            alike = everyone[fam, kind_]
        if SITE.search(kind_):
            notes.append(f"no size: {w['title']} ({kind_})")
        elif len(mine) >= 3:
            w["usual"] = [round(middle(mine), 1), 1]
        elif len(alike) >= 3:
            w["usual"] = [round(middle(alike), 1), 0]
        else:
            notes.append(f"no size: {w['title']} ({kind_})")
    for w, _, _ in hung_:
        for k in [k for k, v in w.items() if not v]:
            del w[k]

    print("Choosing wall colours", flush=True)
    for r in rooms.values():
        r["wall"] = wall_for(r["works"][0]["img"], r["id"])

    # One fixed shuffle: every artist gets a day before anyone repeats.
    daily.sort(key=lambda r: int(r["id"][1:]))
    random.Random(1874).shuffle(daily)
    # Neighbouring days should not share a wall colour.
    for i in range(1, len(daily)):
        if daily[i]["wall"] == daily[i - 1]["wall"]:
            for j in range(i + 1, len(daily)):
                if daily[j]["wall"] != daily[i - 1]["wall"]:
                    daily.insert(i, daily.pop(j))
                    break

    # Nobody and nothing without a room of their own keeps a link.
    open_ids = {"a" + a for a in rooms} | {"m" + h["id"] for h in halls}

    def tidy(o):
        if isinstance(o, str):
            return re.sub(r"\[\[([am][^|\]]+)\|([^\]]+)\]\]", lambda x: x[0] if x[1] in open_ids else x[2], o)
        if isinstance(o, list):
            return [tidy(x) for x in o]
        return {k: tidy(v) for k, v in o.items()} if isinstance(o, dict) else o

    rooms, halls = tidy(rooms), tidy(halls)

    unranked = [a for a in rooms if a not in rank]
    for batch in chunks(unranked, 100):
        for row in sparql("SELECT ?a ?s WHERE { VALUES ?a { %s } ?a wikibase:sitelinks ?s }" % " ".join("wd:" + a for a in batch)):
            rank[qid(row["a"])] = int(row["s"])

    print("Photographing places", flush=True)
    everything = dump([list(rooms.values()), halls])
    cards = {}
    for a in rooms:
        e = people[a]
        card = {"n": (wiki(e) or label(e)).split(" (")[0], "b": full_date(e, "P569"), "d": full_date(e, "P570"),
                "bi": next((places[q]["n"] if q in places else names[q] for q in refs(e, "P19") if names.get(q)), ""),
                "di": next((places[q]["n"] if q in places else names[q] for q in refs(e, "P20") if names.get(q)), ""),
                "y": "–".join(filter(None, (when(e, p).replace("–", "/") for p in ("P569", "P570"))))}
        card["b"], card["d"] = (card[k].replace("–", "/") for k in "bd")
        # For sorting: fame, year of birth, country
        died = year_of(when(e, "P570"))
        card["r"] = rank.get(a, 0)
        card["v"] = year_of(when(e, "P569")) or (died - 60 if died else None) \
            or next((year_of(w["year"]) - 35 for w in rooms[a]["works"] if year_of(w.get("year", ""))), None)
        nation = next((NATION_OF[w] for w in re.findall(r"\w+", rooms[a].get("what", "")) if w in NATION_OF), "")
        home = next((places[q].get("c") or places[q]["n"] for q in refs(e, "P19") if q in places), "")
        home = {"Kingdom of the Netherlands": "Netherlands", "People's Republic of China": "China", "Czechia": "Czech Republic"}.get(home, home)
        # "Early Netherlandish" covers two modern countries; the birthplace decides.
        # Bosch's birthplace is not recorded, but he worked in 's-Hertogenbosch.
        home = home or {"Q130531": "Netherlands"}.get(a, "")
        card["k"] = home if home and ("Netherlandish" in rooms[a].get("what", "") or not nation) else nation
        own = (values(e, "P18") or [""])[0]
        mine = selfies.get(a)
        for file, is_self in (((mine[2], True),) if mine else ()) + ((own, bool(mine and own == mine[2])),):
            pic = info.get(file)
            if pic and opens(pic) and not (in_copyright(e) and is_self and not PUBLIC_DOMAIN.search(picture(pic)["license"])):
                img = picture(pic)
                card["f"] = img.get("thumb", "").format(330) or img["full"]
                card["fp"] = img["page"]
                if is_self:
                    card["s"] = mine[3] or 1
                break
        lead = rooms[a]["works"][0]["img"]
        card.update(w=rooms[a]["wall"], t=lead.get("thumb", "").format(330) or lead["full"])
        cards[a] = {k: v for k, v in card.items() if v}
    shown = {q: p for q, p in places.items() if f"[[p{q}|" in everything}
    photos = image_info(p["file"] for p in shown.values() if p["file"])
    spots = {}
    for q, p in shown.items():
        s = {k: p[k] for k in ("n", "x", "y", "c", "nation", "of") if p[k] or k in "xy"}
        pic = photos.get(p["file"])
        if pic and opens(pic):
            img = picture(pic)
            s.update(i=img.get("thumb", "").format(500) if img["w"] > 500 and "thumb" in img else img["full"],
                     p=img["page"], l=", ".join(filter(None, (img.get("credit"), img["license"]))))
        spots[q] = s

    for old in (OUT / "rooms").glob("*.js"):
        old.unlink()
    for r in list(rooms.values()) + halls:
        (OUT / "rooms" / f"{r['id']}.js").write_text(f"openRoom({dump(r)});\n", encoding="utf-8")
    lines = lambda d: "{\n" + ",\n".join(f"{json.dumps(k)}:{dump(v)}" for k, v in d.items()) + "\n}"
    foyer = []
    for h in halls:
        lead = next((w for w in h["works"] if "img" in w), None)
        foyer.append({**{k: h[k] for k in ("id", "wing", "name", "dates", "from", "to", "wall", "where", "artists")},
                      "lead": {k: lead[k] for k in ("title", "img", "by", "kind", "medium", "year") if k in lead} if lead else None,
                      "text": " ".join(re.split(r"(?<=[.!?])(?<![A-Z]\.) (?=[A-Z\[])", h["text"])[:2]), "count": len(h["works"])})
    (OUT / "index.js").write_text(
        f"window.DAILY={dump([r['id'] for r in daily])};\nwindow.PEOPLE={lines(cards)};\n"
        "window.MOVEMENTS=[\n" + ",\n".join(map(dump, foyer)) + "\n];\n", encoding="utf-8")
    (OUT / "places.js").write_text(f"window.PLACES={lines(spots)};\n", encoding="utf-8")
    write_atlas()
    for q in extra:
        if q not in rooms:
            notes.append(f"{label(people[q])}: no gallery, too few free images")
    (CACHE / "notes.txt").write_text("\n".join(dict.fromkeys(notes)), encoding="utf-8")
    print(f"Done: {len(daily)} daily artists, {len(rooms)} galleries, {len(halls)} movements, "
          f"{sum(len(r['works']) for r in rooms.values())} works, {len(spots)} places. See .cache/notes.txt")


if __name__ == "__main__":
    main()
