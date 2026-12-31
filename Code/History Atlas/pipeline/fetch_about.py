"""Look up every polity on Wikipedia and Wikidata: summary, flags, succession.

Responses are cached in pipeline/cache/wiki.json, so reruns only ask for what
is new. Delete that file to refresh everything.
"""
import json, re, sys, time, urllib.error, urllib.parse, urllib.request
from common import *

sys.stdout.reconfigure(encoding="utf8")
UA = {"User-Agent": "history-atlas-builder/0.1 (non-commercial educational map)"}
STORE = CACHE / "wiki.json"
save = lambda: STORE.write_text(json.dumps(store, ensure_ascii=False), "utf8")
store = json.loads(STORE.read_text("utf8")) if STORE.exists() else dict(pages={}, items={}, labels={})


MICRO_COLORS = ["#e6b99a", "#9cc3b5", "#b9a7d6", "#d8c078"]


def api(host, **params):
    params.update(format="json", formatversion=2, maxlag=5)
    url = f"https://{host}/w/api.php?" + urllib.parse.urlencode(params)
    for attempt in range(8):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                d = json.load(r)
            if "error" not in d:
                time.sleep(1.5)       # be gentle: one request at a time, well spaced
                return d
            err = d["error"].get("code")
        except urllib.error.HTTPError as e:
            err = e
            wait = e.headers.get("Retry-After") or ""
            if e.code == 429:         # asked to slow down: wait as long as told to
                time.sleep(int(wait) + 2 if wait.isdigit() else 30 * (attempt + 1))
                continue
        except Exception as e:
            err = e
        time.sleep(5 * (attempt + 1))
    raise RuntimeError(f"{host}: {err}")


def chunks(seq, n):
    seq = list(seq)
    for i in range(0, len(seq), n):
        yield seq[i:i + n]


meta = json.loads((CACHE / "entities.json").read_text("utf8"))
ents = meta["entities"]
# States drawn as dots come from corrections.json and go after the rest.
for m in json.loads((CONTENT / "corrections.json").read_text("utf8"))["micro"]:
    for *_, name, wiki in m["rows"]:
        if not any(e["n"] == name and e["w"] == wiki for e in ents):
            ents.append(dict(n=name, w=wiki, q="", s=[], c=MICRO_COLORS[len(ents) % len(MICRO_COLORS)]))
WIKI_FIX = {"Swaziland (protectorate)": "Eswatini", "Saint Kitts": "Saint Kitts and Nevis"}      # article titles that do not exist
clean = lambda t: (lambda x: WIKI_FIX.get(x, x))(urllib.parse.unquote((t or "").split("#")[0].replace("_", " ")).strip())

titles = sorted({clean(e["w"]) for e in ents} - {""} - set(store["pages"]))
print(f"{len(titles)} articles to look up")
for c in chunks(titles, 20):
    d = api("en.wikipedia.org", action="query", redirects=1, titles="|".join(c), prop="extracts|pageprops|description",
            exintro=1, explaintext=1, exlimit=20, ppprop="wikibase_item|disambiguation")
    q = d["query"]
    hop = {r["from"]: r["to"] for k in ("normalized", "redirects") for r in q.get(k, [])}
    pages = {p["title"]: p for p in q["pages"]}
    for t in c:
        x, seen = t, set()
        while x in hop and x not in seen:
            seen.add(x)
            x = hop[x]
        p = pages.get(x, {})
        pp = p.get("pageprops", {})
        store["pages"][t] = None if p.get("missing") or not p else dict(
            t=x, q=pp.get("wikibase_item"), d=p.get("description"), x=p.get("extract") or "", dis="disambiguation" in pp)
    save()
STORE.write_text(json.dumps(store, ensure_ascii=False), "utf8")


def qid_of(e):
    p = store["pages"].get(clean(e["w"]))
    if e["w"].replace("_", " ") in WIKI_FIX:
        return (p or {}).get("q")
    return (e["q"] if re.fullmatch(r"Q\d+", e["q"] or "") else None) or (p or {}).get("q")


def wtime(v):
    m = re.match(r"([+-]\d+)-(\d\d)-", v["time"])
    return int(m[1]) if v["precision"] >= 9 else None


items = sorted({qid_of(e) for e in ents} - {None} - set(store["items"]))
print(f"{len(items)} Wikidata items to look up")
for c in chunks(items, 50):
    d = api("www.wikidata.org", action="wbgetentities", ids="|".join(c), props="claims")
    for q, it in d["entities"].items():
        cl = it.get("claims", {})
        out = {}
        for prop in ("P41", "P571", "P576", "P1365", "P1366"):
            rows = []
            for s in cl.get(prop, []):
                if s["rank"] == "deprecated" or s["mainsnak"]["snaktype"] != "value":
                    continue
                v = s["mainsnak"]["datavalue"]["value"]
                qual = s.get("qualifiers", {})

                def qt(p):
                    for x in qual.get(p, []):
                        if x["snaktype"] == "value":
                            return wtime(x["datavalue"]["value"])
                if prop == "P41":
                    rows.append([v, qt("P580"), qt("P582"), s["rank"] == "preferred"])
                elif prop in ("P571", "P576"):
                    y = wtime(v)
                    if y is not None:
                        rows.append(y)
                elif isinstance(v, dict) and v.get("id"):
                    rows.append(v["id"])
            if rows:
                out[prop] = rows
        store["items"][q] = out
    save()
STORE.write_text(json.dumps(store, ensure_ascii=False), "utf8")

need = {q for it in store["items"].values() for p in ("P1365", "P1366") for q in it.get(p, [])} - set(store["labels"])
for c in chunks(sorted(need), 50):
    d = api("www.wikidata.org", action="wbgetentities", ids="|".join(c), props="labels|sitelinks", languages="en|mul", sitefilter="enwiki")
    for q, it in d["entities"].items():
        lab = it.get("labels", {})
        store["labels"][q] = [(lab.get("en") or lab.get("mul") or {}).get("value"), it.get("sitelinks", {}).get("enwiki", {}).get("title")]
STORE.write_text(json.dumps(store, ensure_ascii=False), "utf8")


def brief(x, limit=620):
    x = re.sub(r"\s*\((?:[^()]|\([^()]*\))*\)", "", x.split("\n")[0], count=1)
    x = re.sub(r"\s+([,.;])", r"\1", re.sub(r"\s+", " ", x)).strip()
    if len(x) <= limit:
        return x
    cut = x[:limit]
    k = max(cut.rfind(". "), cut.rfind(".” "))
    return cut[:k + 1] if k > 150 else cut.rsplit(" ", 1)[0] + " …"


rows, bad = [], []
for e in ents:
    p = store["pages"].get(clean(e["w"]))
    q = qid_of(e)
    it = store["items"].get(q, {})
    if not p or p["dis"]:
        bad.append((e["n"], e["w"], "missing" if not p else "disambiguation"))
        p = None
    lab = lambda ids: [x for x in (store["labels"].get(i) for i in ids[:6]) if x and x[0]]
    rows.append([e["n"], e["c"], e["s"], p["t"] if p else "", q or "", (p or {}).get("d") or "", brief(p["x"]) if p else "",
                 [f[:3] + ([1] if f[3] else []) for f in it.get("P41", [])], it.get("P571", [None])[0], it.get("P576", [None])[0],
                 lab(it.get("P1365", [])), lab(it.get("P1366", []))])
write_js("polities.js", "polities", dict(rows=rows, groups=[[g["n"], g["c"]] for g in meta["groups"]]))
print(f"{len(rows)} polities; with summary {sum(bool(r[6]) for r in rows)}, with a flag {sum(bool(r[7]) for r in rows)}")
print(f"{len(bad)} without an article:")
for b in bad:
    print("  ", *b, sep=" | ")
