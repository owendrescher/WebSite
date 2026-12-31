"""Download what the economy pages are written from: the Wikipedia articles
"Economy of X", "Economic history of X" and the like, and dated figures from
Wikidata. The articles of the states themselves are already stored."""
from fetch_history import *

TOPIC = re.compile(r"(?:\[\[|\{\{(?:main|further|see also|main article)\|(?:[^{}\n]*\|)?)((?:Economy|Economic history|Foreign trade|Trade|List of exports)\s(?:of|in)\s[^\]|#}\n]+)", re.I)
SERIES = {"gdp": "P2131", "gdppc": "P2132", "ppp": "P4010", "ppppc": "P2299", "hdi": "P1081", "jobless": "P1198", "inflation": "P1279"}


def text(row):
    return zlib.decompress(row).decode("utf8") if isinstance(row, bytes) else (row or "")


def titles():
    out = ["Economy of Georgia (country)", "Economy of the Republic of Ireland", "Economy of Vatican City", "Economy of Kosovo", "Economy of the Faroe Islands"]
    the = re.compile(r"^(United|Netherlands|Philippines|Bahamas|Gambia|Maldives|Comoros|Seychelles|Solomon|Marshall|Central African|Czech|Dominican Rep|Democratic Rep|Republic of|Federated|Ottoman|Soviet|Byzantine|Qing|.*(Empire|Kingdom|Dynasty|dynasty|Sultanate|Caliphate|Republic|Confederation|Union|Federation)$)")
    for i in sorted(TODAY):
        n = P[i][3] or P[i][0]
        n = re.sub(r" \((country|state|nation)\)$", "", n)
        out += [f"Economy of {'the ' if the.search(n) else ''}{n}", f"Economic history of {'the ' if the.search(n) else ''}{n}"]
    for i, p in enumerate(P):
        if i in TODAY or not p[3]:
            continue
        area = life.get(i)
        if area and area[1] - area[0] > 25 * 12:
            n = re.sub(r" \(.*\)$", "", p[3])
            if len(n) < 40 and re.search(r"Empire|Kingdom|dynasty|Sultanate|Caliphate|Republic|Union|Confeder|Federation|Reich|Ages|Egypt|Assyria|Babylon|Persia", n) and not n.startswith(("List", "History")):
                out.append(f"Economy of {'' if n.startswith(('Ancient', 'Medieval')) else 'the '}{n}")
    for (b,) in db.execute("select body from page where body is not null"):
        for t in TOPIC.findall(text(b)):
            t = t.strip().replace("_", " ")
            out.append(t[0].upper() + t[1:])
    return list(dict.fromkeys(out))


if __name__ == "__main__":
    T = titles()
    (CACHE / "economy-titles.json").write_text(json.dumps(T, ensure_ascii=False), "utf8")
    for i, c in enumerate(chunks(qids, 250)):
        for k, prop in SERIES.items():
            fact(f"eco:{k}:{i}", f"SELECT ?x ?v ?t WHERE {{ VALUES ?x {{ {values(c)} }} ?x p:{prop} ?s . ?s ps:{prop} ?v ; pq:P585 ?t }}")
        fact(f"eco:money:{i}", f"""SELECT ?x ?m ?mLabel ?a ?b WHERE {{ VALUES ?x {{ {values(c)} }} ?x p:P38 ?s . ?s ps:P38 ?m .
            OPTIONAL {{ ?s pq:P580 ?a }} OPTIONAL {{ ?s pq:P582 ?b }} SERVICE wikibase:label {{ bd:serviceParam wikibase:language "en,mul". }} }}""")
        print("  figures", i)
    grab(T)
    print("done")
