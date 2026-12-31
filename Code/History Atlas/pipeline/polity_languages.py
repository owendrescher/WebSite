"""Languages of states and empires, read from the fact boxes of the Wikipedia
articles already in cache/history.sqlite. Adds one lookup on Wikidata for the
languages themselves: family, speakers, scripts."""
import zlib
from fetch_languages import *

P = load_js("polities.js")["rows"]
KEYS = [("o", r"official[_ ]languages?|official_lang\w*|national_languages?|de_facto_official\w*|languages_type_official"), ("r", r"regional_languages|recogni[sz]ed\w*languages|recognised_languages|recognized_languages"), ("c", r"common_languages|languages?|languages_spoken|lang|spoken_languages")]
NOT = re.compile(r"^(languages? of |list of|religio|official|national language|regional|minority|lingua franca$|liturg|court|prestige|administrat|vernacular|language$|languages$|de facto|de jure|see |statutory|working language|sign language$|\d|file:|image:|category|constitution|"
                 r"multilingual|dialect$|population|demograph|english$(?<!english))", re.I)


def field(body, key):
    m = re.search(rf"^[ \t]*\|[ \t]*(?:{key})[ \t]*=[ \t]*(.*(?:\n(?![ \t]*\|[ \t]*[\w ]+=|\}}\}}[ \t]*$|\n\n).*){{0,40}})", body[:60000], re.M | re.I)
    return m[1] if m else ""


def links(v):
    v = re.sub(r"<ref[^>/]*/>|<ref.*?</ref>|<!--.*?-->|\{\{(?:efn|refn|sfn|cite|cn|citation)[^{}]*(?:\{\{[^{}]*\}\}[^{}]*)*\}\}", "", v, flags=re.S | re.I)
    v = re.sub(r"\{\{(?:lang(?:uage)?|langn?f?|lang-[a-z]+)\|[^{}]*\}\}", "", v)
    out = []
    for a, b in re.findall(r"\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]", v):
        a = a.strip().replace("_", " ")
        a = a[:1].upper() + a[1:]
        if NOT.search(a) or len(a) > 50:
            continue
        out.append((a, re.sub(r"['{}]|\(.*?\)", "", b or re.sub(r" (language|\(language\)|languages)$", "", a)).strip()))
    return out


def everything():
    db = sqlite3.connect(CACHE / "history.sqlite")
    out = {}
    for r in P:
        if not r[3]:
            continue
        row = db.execute("select body from page where asked=? or title=? limit 1", (r[3], r[3])).fetchone()
        if not row or not row[0]:
            continue
        body = zlib.decompress(row[0]).decode("utf8") if isinstance(row[0], bytes) else row[0]
        got_, seen = [], set()
        for kind, key in KEYS:
            for a, b in links(field(body, key)):
                if a not in seen and b:
                    seen.add(a)
                    got_.append((kind, a, b))
        if got_:
            out[r[3]] = got_
    return out


if __name__ == "__main__":
    from collections import Counter
    E = everything()
    n = Counter(a for v in E.values() for _, a, b in v)
    print(len(E), "articles,", len(n), "languages"); print(n.most_common(60)); print([x for x, c in n.items() if c == 1 and "language" not in x][:150])
    titles = sorted(n)
    for i, c in enumerate(chunks(titles, 120)):
        v = " ".join('"' + t.replace('"', '\\"') + '"@en' for t in c)
        ask(f"tongue:{i}", f"""SELECT ?t ?l ?lLabel ?n ?wLabel ?g WHERE {{ VALUES ?t {{ {v} }} ?a schema:name ?t ; schema:isPartOf <https://en.wikipedia.org/> ; schema:about ?l .
            ?l wdt:P31/wdt:P279* ?k . VALUES ?k {{ wd:Q34770 wd:Q33742 wd:Q20162172 wd:Q25295 wd:Q33384 }}
            OPTIONAL {{ ?l wdt:P1098 ?n }} OPTIONAL {{ ?l wdt:P282 ?w }} OPTIONAL {{ ?l wdt:P1394 ?g }} {LAB} }}""")
    seen, todo, level = {last(r["l"]) for r in rows("up")}, {last(r["l"]) for r in rows("tongue")}, 0
    todo -= seen
    while todo and level < 16:
        for i, c in enumerate(chunks(sorted(todo, key=lambda q: int(q[1:])), 300)):
            ask(f"up:t{level}-{i}", f"SELECT ?l ?f ?fLabel ?g WHERE {{ VALUES ?l {{ {' '.join('wd:' + q for q in c)} }} ?l wdt:P279|wdt:P361 ?f . OPTIONAL {{ ?f wdt:P1394 ?g }} ?f wdt:P31/wdt:P279* wd:Q25295 . {LAB} }}")
        seen |= todo
        todo = {last(r["f"]) for r in rows("up")} - seen
        level += 1
    found = {r["t"] for r in rows("tongue")}
    print(len(found), "known to Wikidata; not:", [(t, n[t]) for t in titles if t not in found][:200])
