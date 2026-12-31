"""Languages from Wikidata: what each people in D-PLACE speaks, the family tree
above each language, and the official languages of every state."""
import sqlite3
from peoples_common import *
from wiki import chunks, sparql

sys.stdout.reconfigure(encoding="utf8", line_buffering=True)
STORE = CACHE / "languages.json"
got = json.loads(STORE.read_text("utf8")) if STORE.exists() else {}
LAB = 'SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }'
last = lambda u: u.rsplit("/", 1)[-1]


def ask(key, q):
    if key not in got:
        got[key] = sparql(q)
        STORE.write_text(json.dumps(got, ensure_ascii=False), "utf8")
        print(f"  {key}: {len(got[key])} rows")
    return got[key]


def rows(prefix):
    return [r for k, v in got.items() if k.startswith(prefix + ":") for r in v]


if __name__ == "__main__":
    codes = sorted({r["Glottocode"] for s in ("ea", "binford", "wnai") for r in table(f"{s}-societies.csv") if r["Glottocode"]})
    print(len(codes), "language codes")
    for i, c in enumerate(chunks(codes, 150)):
        v = " ".join(f'"{x}"' for x in c)
        ask(f"lang:{i}", f"""SELECT ?g ?l ?lLabel ?a ?n ?uLabel ?wLabel WHERE {{ VALUES ?g {{ {v} }} ?l wdt:P1394 ?g .
            OPTIONAL {{ ?a schema:about ?l ; schema:isPartOf <https://en.wikipedia.org/> }} OPTIONAL {{ ?l wdt:P1098 ?n }}
            OPTIONAL {{ ?l wdt:P1999 ?u }} OPTIONAL {{ ?l wdt:P282 ?w }} {LAB} }}""")
    # Walk up the tree one level at a time
    seen, todo, level = set(), {last(r["l"]) for r in rows("lang")}, 0
    while todo and level < 16:
        for i, c in enumerate(chunks(sorted(todo, key=lambda q: int(q[1:])), 300)):
            ask(f"up:{level}-{i}", f"SELECT ?l ?f ?fLabel ?g WHERE {{ VALUES ?l {{ {' '.join('wd:' + q for q in c)} }} ?l wdt:P279|wdt:P361 ?f . OPTIONAL {{ ?f wdt:P1394 ?g }} ?f wdt:P31/wdt:P279* wd:Q25295 . {LAB} }}")
        seen |= todo
        todo = {last(r["f"]) for r in rows("up")} - seen
        level += 1
    qids = sorted({r[4] for r in load_js("polities.js")["rows"] if r[4]}, key=lambda q: int(q[1:]))
    for i, c in enumerate(chunks(qids, 250)):
        ask(f"official:{i}", f"""SELECT ?c ?vLabel ?s ?e WHERE {{ VALUES ?c {{ {' '.join('wd:' + q for q in c)} }} ?c p:P37 ?st . ?st ps:P37 ?v .
            OPTIONAL {{ ?st pq:P580 ?s }} OPTIONAL {{ ?st pq:P582 ?e }} {LAB} }}""")
    print("done")
