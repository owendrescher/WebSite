"""Write data/history/*.js: leaders, chapters and dated events for every polity.

Reads only what fetch_history.py has stored, so it can run while that is still
going and again when it is done.
"""
import shutil, urllib.parse
from collections import Counter, defaultdict
from fetch_history import *
from wikiparse import *

OUT = DATA / "history"
shutil.rmtree(OUT, ignore_errors=True)
OUT.mkdir()


def page(t):
    r = db.execute("select title, body from page where asked=?", (t,)).fetchone()
    return (r[0], zlib.decompress(r[1]).decode()) if r and r[1] else None


# ---------- Wikidata ----------
def wyear(v):
    m = re.match(r"([+-]?\d+)-", v or "")
    return int(m[1]) if m else None


facts_of = defaultdict(lambda: dict(k=[], g=[], cap=[], pop=[]))
isq = lambda s: bool(re.fullmatch(r"Q\d+", s or ""))
def person(c, k, office, r):
    if isq(r["vLabel"]) or not (r.get("s") or r.get("e")):
        return
    img = urllib.parse.unquote(last(r["img"])).replace("_", " ") if r.get("img") else ""
    facts_of[c]["k"].append([k, "" if isq(office) else office, r["vLabel"], wyear(r.get("s")), wyear(r.get("e")), img])


for r in rows("lead"):
    person(last(r["c"]), r["k"], "", r)
held = defaultdict(list)
for r in rows("holders"):
    held[last(r["o"])].append(r)
for r in rows("posts"):
    for h in held[last(r["o"])]:
        person(last(r["c"]), r["k"], r["oLabel"], h)
for n, k in (("capital", "cap"), ("government", "g")):
    for r in rows(n):
        if not isq(r["vLabel"]):
            facts_of[last(r["c"])][k].append([r["vLabel"], wyear(r.get("s")), wyear(r.get("e"))])
for r in rows("population"):
    y = wyear(r["t"])
    if y and float(r["v"]) > 0:
        facts_of[last(r["c"])]["pop"].append([y, int(float(r["v"]))])


def leaders(k):
    best = {}
    for x in k:
        key = (x[2], x[3] if x[3] is not None else x[4])
        o = best.get(key)
        # Prefer the record that names the office and has an end
        if not o or (bool(x[1]), x[4] is not None, bool(x[5])) > (bool(o[1]), o[4] is not None, bool(o[5])):
            best[key] = [*x[:5], x[5] or (o[5] if o else "")]
    out = sorted((x for x in best.values() if x[3] is not None or x[4] is not None), key=lambda x: x[3] if x[3] is not None else x[4])
    return [x for x in out if x[3] is None or x[4] is None or x[4] >= x[3]]


# ---------- How much an event matters ----------
BIG = re.compile(r"\b(independen|revolution|coup|constitution|civil war|treaty|annex|republic|abolish|abolition|founded|conquer|conquest|invade|invasion|crowned|emperor|king\b|queen\b|becomes? (?:the )?(?:president|prime|king|emperor|first)|dynasty|battle|siege|war\b|assassinat|massacre|genocide|famine|plague|earthquake|uprising|rebellion|revolt|unif(?:y|ied|ication)|partition|capital|surrender|armistice|occup|colony|colon|overthr|abdicat|referendum|union\b|empire|dissol|declar|elected|general election)", re.I)
SMALL = re.compile(r"\b(film|album|single|song|football|soccer|cricket|rugby|olympic|grand prix|championship|cup\b|league|stadium|tournament|medal|band\b|television|tv\b|radio station|episode|airline|flight \d|novel|actor|actress|singer|miss universe|pageant|eurovision|museum|theatre|opera|hotel|brand|company|magazine|newspaper|lottery|zoo|stamp|born\b|birth of)\b", re.I)
STOP = set("the a an of in on to and is are was were by for with from at as its his her their that this it be has have had after into over between during who which but not new first".split())
words = lambda s: {w for w in re.findall(r"[a-zà-ÿ]{3,}", s.lower()) if w not in STOP}


def weigh(e, base):
    s = base + min(2, 0.5 * len(e["l"])) + 1.1 * min(3, len(BIG.findall(e["x"]))) - 2.2 * bool(SMALL.search(e["x"])) + (0.4 if e["m"] else 0)
    return s - (1 if len(e["x"]) < 40 else 0)


def merge(evs):
    """Same year, same story: keep the fuller telling."""
    by = defaultdict(list)
    for e in sorted(evs, key=lambda e: -e["w"]):
        ws = words(e["x"])
        for o, ow in by[e["y"]]:
            if ws and len(ws & ow) / min(len(ws), len(ow) or 1) > 0.6 or (e["l"] and o["l"] and e["l"][0] == o["l"][0] and len(ws & ow) >= 3):
                o["m"], o["d"] = (o["m"], o["d"]) if o["m"] else (e["m"], e["d"])
                break
        else:
            by[e["y"]].append((e, ws))
    return [e for v in by.values() for e, _ in v]


plan = json.loads((CACHE / "history-plan.json").read_text("utf8")) if (CACHE / "history-plan.json").exists() else {}
parsed = {}


def parse_events(t):
    if t not in parsed:
        p = page(t)
        ym = re.match(r"(\d{4}) in ", t)
        parsed[t] = (p[0], events(p[1], int(ym[1]) if ym else None)) if p else None
    return parsed[t]


PRON = re.compile(r"^(?:\S+ ){0,9}?(he|she|they|his|her|him|it|its|their|this|these|both)\b")
done, stats = {}, Counter()
index = {}
for i, p in enumerate(P):
    if i not in life and not any(p[0] == r[4] for m in FIX["micro"] for r in m["rows"]):
        continue
    key = p[4] or re.sub(r"\W+", "-", p[0])
    lo, hi = life.get(i, (1400 * 12, FOREVER))
    lo, hi = lo // 12, hi // 12
    today = i in TODAY
    rec = done.setdefault(key, dict(src=[], c=[], e=[], i=set()))
    if i in rec["i"]:
        continue
    rec["i"].add(i)

    def source(t):
        if t not in rec["src"]:
            rec["src"].append(t)
        return rec["src"].index(t)
    L, R = (-3400, 2026) if today else (lo - 15, hi + 5)
    ev = []
    own = page(p[3]) if p[3] else None
    todo = [(p[3], own, True)] if own else []
    for t in plan.get(str(i), []):
        pg = page(t)
        if not pg or pg[0] in [x[1][0] for x in todo if x[1]]:
            continue
        if pg[0].startswith("Timeline"):
            got = parse_events(t)
            s = source(pg[0])
            ev += [dict(e, s=s, w=weigh(e, 2.2)) for e in got[1] if L <= e["y"] <= R]
        else:
            todo.append((t, pg, False))
    for t, pg, article in todo:
        ch, paras = chapters(pg[1], article, L, R, 1500 if today else 1100)
        if article and today and any(not a for _, _, a in todo):
            ch = []                    # the longer "History of" article covers it
        s = source(pg[0])
        rec["c"] += [dict(c, s=s) for c in ch if c["b"] - c["a"] < 3000]
        ev += [dict(e, s=s, w=weigh(e, 1.6)) for e in prose_events(paras, L, R) if not PRON.search(re.sub(r"^[^,]{0,40}, ", "", e["x"]))]
    if today or any(page(f"{y} in {n}") for n in article_names(i) for y in range(1805, 2026, 40)):
        for n in article_names(i):
            for y in range(1500 if today else max(1500, lo), min(2026, hi) + 1):
                got = parse_events(f"{y} in {n}")
                if got:
                    s = source("%d in " + n)
                    es = sorted((dict(e, s=s, w=weigh(e, 0.6)) for e in got[1] if len(e["x"]) < 900), key=lambda e: -e["w"])
                    ev += es[:9]
    rec["e"] += ev

IMGCAP = re.compile(r"^(left|right|upright|center|centre|thumb|thumbnail|frameless|\d+px|alt=.*|upright=.*)$", re.I)
def write(folder, key, r):
    """One place's file. Returns its name, or None when there is nothing to tell."""
    f = facts_of.get(key, dict(k=[], g=[], cap=[], pop=[]))
    evs = merge(r["e"])
    evs.sort(key=lambda e: (e["y"], e["m"] or 13, e["d"] or 32))
    ranked = sorted((e["w"] for e in evs), reverse=True)
    top = ranked[min(len(ranked) - 1, 39)] if ranked else 9
    full = max(2.9, ranked[min(len(ranked) - 1, 219)]) if ranked else 9     # a story, not a database
    E = []
    for e in evs:
        x = e["x"] if len(e["x"]) < 700 else e["x"][:680].rsplit(". ", 1)[0] + "."
        lv = 3 if e["w"] >= max(top, 3.2) else 2 if e["w"] >= full else 1
        E.append([e["y"], e["b"] - e["y"], e["m"] or 0, e["d"] or 0, x, e["l"][:4], e["s"], lv])
    seen_h, C = set(), []
    for c in sorted(r["c"], key=lambda c: (c["a"], c["b"])):
        if (c["h"], c["a"]) in seen_h or any(c["x"][:80] == o[3][:80] for o in C):
            continue
        seen_h.add((c["h"], c["a"]))
        C.append([c["h"], c["a"], c["b"], c["x"], [[a, "" if IMGCAP.match(b) or "}}" in b else b] for a, b in c["i"]], c["l"][:5], c["s"]])
    k = leaders(f["k"])
    pop = sorted({y: v for y, v in f["pop"]}.items())
    if not (E or C or k or pop or f["g"]):
        return None
    body = dict(s=r["src"], c=C, e=E, k=k, g=f["g"], cap=f["cap"], pop=pop)
    name = re.sub(r"[^\w-]", "", key)
    (folder / f"{name}.js").write_text(f"(window.ATLAS_H||={{}})[{json.dumps(name)}]=" + json.dumps(body, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf8", newline="\n")
    stats["files"] += 1
    stats["events"] += len(E)
    stats["chapters"] += len(C)
    stats["leaders"] += len(k)
    stats["pictures in chapters"] += sum(len(c[4]) for c in C)
    return name


for key, r in done.items():
    n = write(OUT, key, r)
    if n:
        index[n] = 1
write_js("history-index.js", "historyIndex", sorted(index))
print(dict(stats), round(sum(f.stat().st_size for f in OUT.iterdir()) / 1e6, 1), "MB")

# ---------- Peoples without a state of their own on the map ----------
# build_peoples.py looks for these files, so run it after this script
FOLK = DATA / "peoples"
shutil.rmtree(FOLK, ignore_errors=True)
FOLK.mkdir()
stats.clear()
for t in people_titles():
    rec = dict(src=[], c=[], e=[])
    for asked, article in ((t, True), (f"History of the {re.sub(r' people$', '', t)}", False)):
        pg = page(asked)
        if not pg or pg[0] in rec["src"] or (not article and not re.match("History|Timeline", pg[0])):
            continue
        s = len(rec["src"])
        rec["src"].append(pg[0])
        ch, paras = chapters(pg[1], article, -3400, 2026, 1100)
        rec["c"] += [dict(c, s=s) for c in ch if c["b"] - c["a"] < 3000]
        rec["e"] += [dict(e, s=s, w=weigh(e, 1.6)) for e in prose_events(paras, -3400, 2026) if not PRON.search(re.sub(r"^[^,]{0,40}, ", "", e["x"]))]
    write(FOLK, people_key(t), rec)
print("peoples:", dict(stats), round(sum(f.stat().st_size for f in FOLK.iterdir()) / 1e6, 1), "MB")

# How well is every present-day country covered, year by year?
if "--report" in sys.argv:
    for i in sorted(TODAY, key=lambda i: P[i][0]):
        r = done.get(P[i][4])
        if r:
            ys = {e["y"] for e in r["e"]}
            span = range(1900, 2026)
            print(f"{P[i][0]:34} events {len(r['e']):5} chapters {len(r['c']):3} years with an event since 1900: {100 * len(ys & set(span)) // len(span)}%")
