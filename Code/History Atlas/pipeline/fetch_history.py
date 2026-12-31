"""Download what the histories are written from: Wikipedia articles and Wikidata leaders.

Everything lands in cache/history.sqlite and nothing is asked for twice, so it
can be stopped and started again. Stages, in order:

  facts      leaders, capitals, governments, population   (Wikidata)
  articles   every polity's own article                   (Wikipedia)
  histories  "History of X" and "Timeline of X history"   (Wikipedia)
  peoples    the articles fetch_peoples.py matched        (Wikipedia)
  years      "1914 in France" and the like                (Wikipedia)

Run one with: python fetch_history.py years
"""
import re, sqlite3, sys, zlib
from common import *
from wiki import *

sys.stdout.reconfigure(encoding="utf8", line_buffering=True)
db = sqlite3.connect(CACHE / "history.sqlite", timeout=60)
db.execute("create table if not exists page(asked text primary key, title text, body blob)")
db.execute("create table if not exists fact(key text primary key, body text)")


def load_js(name):
    s = (DATA / name).read_text("utf8")
    return json.loads(s[s.index("=", s.index("]")) + 1:].strip().rstrip(";"))


P = load_js("polities.js")["rows"]
OLD, NEW = load_js("borders-old.js")["spans"], load_js("borders-new.js")["spans"]
FIX = json.loads((CONTENT / "corrections.json").read_text("utf8"))
life = {}
for r in OLD + NEW:
    a, b = life.get(r[0], (9**9, -9**9))
    life[r[0]] = (min(a, r[1]), max(b, r[2]))
TODAY = {i for i, (a, b) in life.items() if b >= FOREVER}
for m in FIX["micro"]:
    for i, p in enumerate(P):
        if m["rows"][-1][1] is None and p[0] == m["rows"][-1][4]:
            TODAY.add(i)


def have(t):
    return db.execute("select 1 from page where asked=?", (t,)).fetchone()


def grab(titles, n=50):
    todo = [t for t in dict.fromkeys(titles) if t and "|" not in t and not have(t)]
    print(f"  {len(todo)} pages to ask for")
    for i, c in enumerate(chunks(todo, n)):
        got = wikitext(c)
        db.executemany("insert or replace into page values(?,?,?)",
                       [(t, g[0] if g else None, zlib.compress(g[1].encode()) if g else None) for t, g in got.items()])
        db.commit()
        if i % 10 == 9:
            print(f"    {(i + 1) * n}/{len(todo)}")


def fact(key, q):
    row = db.execute("select body from fact where key=?", (key,)).fetchone()
    if row:
        return json.loads(row[0])
    try:
        res = sparql(q)
    except Exception as e:
        print("  query failed:", key, e)
        return None
    db.execute("insert or replace into fact values(?,?)", (key, json.dumps(res, ensure_ascii=False)))
    db.commit()
    return res


last = lambda u: u.rsplit("/", 1)[-1]
qids = sorted({p[4] for p in P if p[4]}, key=lambda q: int(q[1:]))
values = lambda qs: " ".join("wd:" + q for q in qs)


def facts():
    LAB = 'SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }'
    plain = {
        "demonym": "?c wdt:P1549 ?v FILTER(lang(?v)='en')",
        "history": "?c wdt:P2184 ?h . ?v schema:about ?h ; schema:isPartOf <https://en.wikipedia.org/>",
        "population": "?c p:P1082 ?s . ?s ps:P1082 ?v ; pq:P585 ?t",
    }
    for name, body in plain.items():
        for i, c in enumerate(chunks(qids, 250)):
            fact(f"{name}:{i}", f"SELECT ?c ?v {'?t' if name == 'population' else ''} WHERE {{ VALUES ?c {{ {values(c)} }} {body} }}")
    for name, prop in dict(capital="P36", government="P122").items():
        for i, c in enumerate(chunks(qids, 200)):
            fact(f"{name}:{i}", f"""SELECT ?c ?v ?vLabel ?s ?e WHERE {{ VALUES ?c {{ {values(c)} }} ?c p:{prop} ?st . ?st ps:{prop} ?v .
                 OPTIONAL {{ ?st pq:P580 ?s }} OPTIONAL {{ ?st pq:P582 ?e }} {LAB} }}""")
    for i, c in enumerate(chunks(qids, 60)):
        if i % 8 == 0:
            print(f"  leaders {i * 60}/{len(qids)}")
        # Named on the country itself, or holders of its top offices
        fact(f"lead:{i}", f"""SELECT ?c ?k ?v ?vLabel ?s ?e ?img WHERE {{ VALUES ?c {{ {values(c)} }}
             {{ ?c p:P35 ?st . ?st ps:P35 ?v BIND("state" AS ?k) }} UNION {{ ?c p:P6 ?st . ?st ps:P6 ?v BIND("gov" AS ?k) }}
             OPTIONAL {{ ?st pq:P580 ?s }} OPTIONAL {{ ?st pq:P582 ?e }} OPTIONAL {{ ?v wdt:P18 ?img }} {LAB} }}""")
    for i, c in enumerate(chunks(qids, 250)):
        fact(f"posts:{i}", f"""SELECT ?c ?k ?o ?oLabel WHERE {{ VALUES ?c {{ {values(c)} }} {{ ?c wdt:P1906 ?o BIND("state" AS ?k) }} UNION {{ ?c wdt:P1313 ?o BIND("gov" AS ?k) }} {LAB} }}""")
    posts = sorted({last(r["o"]) for r in rows("posts")})
    print(f"  {len(posts)} offices")
    for i, c in enumerate(chunks(posts, 12)):
        if i % 10 == 9:
            print(f"    {i * 12}")
        ask = lambda some: f"""SELECT ?o ?v ?vLabel ?s ?e ?img WHERE {{ VALUES ?o {{ {values(some)} }} ?st ps:P39 ?o ; pq:P580 ?s . ?v p:P39 ?st .
             OPTIONAL {{ ?st pq:P582 ?e }} OPTIONAL {{ ?v wdt:P18 ?img }} {LAB} }}"""
        fact(f"holders:{i}", ask(c))
        if not db.execute("select 1 from fact where key=?", (f"holders:{i}",)).fetchone():
            # The answer was too long: ask for one office at a time
            for q in c:
                fact(f"holders:{i}-{q}", ask([q]))


def rows(name):
    for (b,) in db.execute("select body from fact where key like ?", (name + ":%",)):
        yield from json.loads(b)


THE = {"United States", "United Kingdom", "Netherlands", "Philippines", "Bahamas", "Central African Republic", "Czech Republic", "Dominican Republic",
       "Maldives", "Republic of the Congo", "Solomon Islands", "United Arab Emirates", "Gambia", "Comoros", "Marshall Islands", "Seychelles"}


def article_names(i):
    """Names Wikipedia uses for a country in titles such as '1914 in X'."""
    n = P[i][3] or P[i][0]
    n = re.sub(r" \(.*\)$", "", n)
    n = {"People's Republic of China": "China", "The Bahamas": "Bahamas", "The Gambia": "Gambia", "Georgia": "Georgia (country)"}.get(n, n)
    base = re.sub(r" \(country\)$", "", n)
    return ["the " + n] if n in THE else [n] if n == base else [n, base]


def histories():
    from urllib.parse import unquote
    titles = set(json.loads((CACHE / "timelines.json").read_text("utf8"))) if (CACHE / "timelines.json").exists() else set()
    if not titles:
        for q in query_all(list="allpages", apprefix="Timeline of", aplimit=500, apfilterredir="all"):
            titles |= {x["title"] for x in q["allpages"]}
        (CACHE / "timelines.json").write_text(json.dumps(sorted(titles), ensure_ascii=False), "utf8")
    dem, hist = {}, {}
    for r in rows("demonym"):
        dem.setdefault(last(r["c"]), set()).add(r["v"])
    for r in rows("history"):
        hist.setdefault(last(r["c"]), set()).add(unquote(last(r["v"])).replace("_", " "))
    plan = {}
    for i, p in enumerate(P):
        t = set(hist.get(p[4], ()))
        names = {p[0], p[3], *(x.replace("the ", "") for x in article_names(i))} - {""}
        for n in names | dem.get(p[4], set()):
            for pat in ("Timeline of {} history", "Timeline of the history of {}", "Timeline of the {}", "Timeline of the history of the {}", "Timeline of {}"):
                if pat.format(n) in titles:
                    t.add(pat.format(n))
        if i in TODAY:
            t |= {f"History of {n}" for n in article_names(i)}
        if t:
            plan[str(i)] = sorted(t)
    for i, extra in json.loads((CONTENT / "history-pages.json").read_text("utf8")).items():
        for k, p in enumerate(P):
            if p[0] == i and k in life:
                plan[str(k)] = sorted(set(plan.get(str(k), [])) | set(extra))
    (CACHE / "history-plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=0), "utf8")
    print(f"  {len(plan)} polities with a history or timeline article")
    grab({t for v in plan.values() for t in v}, 25)


def people_titles():
    """Every people's article, once fetch_peoples.py has found them."""
    if not (CACHE / "peoples-pick.json").exists():
        return []
    wiki = json.loads((CACHE / "peoples-wiki.json").read_text("utf8"))
    pick = json.loads((CACHE / "peoples-pick.json").read_text("utf8"))
    hand = json.loads((CONTENT / "peoples.json").read_text("utf8"))
    asked = [*pick.values(), *(r[1] for r in hand["add"]["rows"]), *(v[1] for k, v in hand["nations"].items() if k != "_")]
    return sorted({wiki[t][0] for t in asked if t and wiki.get(t)})


def peoples():
    t = people_titles()
    grab(t, 25)
    grab([f"History of the {re.sub(r' people$', '', x)}" for x in t])


def years():
    names = {n for i in TODAY for n in article_names(i) if n} | {"England", "Scotland", "Wales", "Great Britain", "the Soviet Union", "Russia", "Korea", "the Ottoman Empire", "the Qing dynasty", "Yugoslavia", "Czechoslovakia", "East Germany", "West Germany", "Hong Kong", "Palestine", "the State of Palestine", "British Raj", "the Russian Empire"}
    print("  which countries have pages for which decades")
    grab([f"{y} in {n}" for n in sorted(names) for y in range(1805, 2026, 10)])
    full = []
    for n in sorted(names):
        ok = [y for y in range(1805, 2026, 10) if (db.execute("select title from page where asked=?", (f"{y} in {n}",)).fetchone() or [None])[0]]
        for y in ok:
            full += [f"{k} in {n}" for k in range(y - 5, y + 5)]
        if 2025 in ok:
            full.append(f"2026 in {n}")
        if len(ok) > 18:
            full += [f"{k} in {n}" for k in range(1500, 1800)]
    grab(full)


STAGES = dict(facts=facts, articles=lambda: grab([p[3] for p in P], 25), histories=histories, peoples=peoples, years=years)
if __name__ == "__main__":
    for s in sys.argv[1:] or STAGES:
        print(s)
        STAGES[s]()
    print("done")
