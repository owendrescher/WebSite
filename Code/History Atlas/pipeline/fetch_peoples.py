"""Find each people's Wikipedia article, and keep its introduction and picture name.

A name is often shared, so an article only counts when it is about a people
and mentions the country (or state) the people lived in.
"""
from peoples_common import *
from wiki import chunks, query_all

sys.stdout.reconfigure(encoding="utf8", line_buffering=True)
STORE = CACHE / "peoples-wiki.json"
got = json.loads(STORE.read_text("utf8")) if STORE.exists() else {}   # title asked -> [real title, description, extract, image]
save = lambda: STORE.write_text(json.dumps(got, ensure_ascii=False), "utf8")

IS = re.compile(r"\b(people|peoples|ethnic|tribe|tribes|tribal|nation|indigenous|native|aborigin|clan|inhabitants|nomad|hunter|group of|ethnolinguistic|subgroup|confederacy|band of|first nation|culture|community|caste|inuit|bedouin|islanders)", re.I)
NOT = re.compile(r"\b(language|dialect|surname|given name|album|film|football|district|village|town|city|river|island in|genus|species|family name|disambiguation|topics referred|may refer|airport|company|person|politician|actor|singer|footballer)", re.I)
AMBIG = re.compile("disambiguation|topics referred|index of", re.I)
REGION = {"Papuasia": ["Papua", "Solomon", "New Guinea", "Bougainville"], "Australia": ["Australia", "Queensland", "Torres"], "Western Canada": ["Canad", "British Columbia", "Alberta", "Saskatchewan", "Manitoba"],
          "Eastern Canada": ["Canad", "Quebec", "Ontario", "Labrador"], "Subarctic America": ["Alaska", "Canad", "Yukon", "Northwest Territories", "Nunavut", "Greenland"], "Malesia": ["Indonesia", "Philippine", "Malaysia", "Borneo", "Sumatra", "Sulawesi", "Timor", "Luzon", "Mindanao"],
          "Southwestern Pacific": ["Vanuatu", "Fiji", "Tonga", "Samoa", "Caledonia", "Kiribati", "Tuvalu", "Cook Islands", "Solomon", "Nauru", "Niue", "Tokelau", "Wallis", "Polynesia"], "Northwestern Pacific": ["Micronesia", "Marshall", "Palau", "Mariana", "Guam", "Caroline"],
          "South-Central Pacific": ["Polynesia", "Cook", "Tahiti", "Marquesas"], "New Zealand": ["New Zealand"], "North-Central Pacific": ["Hawai"], "Siberia": ["Siberia", "Russia"], "Russian Far East": ["Siberia", "Russia", "Chukotka"], "Western Indian Ocean": ["Madagascar"]}
US = ["United States", "Native American"]


def lookup(titles):
    todo = [t for t in dict.fromkeys(titles) if t and t not in got]
    print(f"  {len(todo)} titles to look up")
    for n, c in enumerate(chunks(todo, 20)):
        hop, pages = {}, {}
        for q in query_all(prop="description|extracts|pageimages", exintro=1, explaintext=1, exlimit=20, piprop="name", pilicense="free", pilimit=50, redirects=1, titles="|".join(c)):
            for k in ("normalized", "redirects"):
                hop.update({r["from"]: r["to"] for r in q.get(k, [])})
            for p in q.get("pages", []):
                pages.setdefault(p["title"], {}).update(p)
        for t in c:
            x, i = t, 0
            while x in hop and i < 5:
                x, i = hop[x], i + 1
            p = pages.get(x, {})
            got[t] = None if not p or p.get("missing") else [x, p.get("description", ""), p.get("extract", ""), p.get("pageimage", "")]
        save()
        if n % 10 == 9:
            print(f"    {(n + 1) * 20}")


def fits(s, r):
    if not r or not r[2] or AMBIG.search(r[1]):
        return False
    d, x = r[1], r[2][:1500]
    if NOT.search(d) and not IS.search(d):
        return False
    if not IS.search(d) and not IS.search(x[:400]):
        return False
    hints = set(REGION.get(s["region"], [])) | s["near"]
    if "U.S.A." in s["region"]:
        hints |= set(US)
    return any(h.lower() in (d + " " + x).lower() for h in hints)


if __name__ == "__main__":
    S = societies()
    C, ST = countries(), states()
    short = lambda n: {"Democratic Republic of the Congo": "Congo", "Republic of the Congo": "Congo", "People's Republic of China": "China", "Myanmar": "Burma"}.get(n, n)
    for s in S:
        near = C.around(*s["at"])
        s["near"] = near | {short(n) for n in near} | ST.around(*s["at"], 1.5)
        bare = re.sub(r"\s*\(.*?\)", "", s["key"])
        inner = re.findall(r"\((.*?)\)", s["key"])
        s["try"] = [s["wiki"]] if s["wiki"] is not None else [f"{bare} people", bare, *[f"{a} people" for a in (s["alt"][:2] + inner)]]
    print(len(S), "peoples in D-PLACE")
    lookup([t for s in S for t in s["try"][:2]])
    lookup([t for s in S if s["wiki"] is None and not any(fits(s, got.get(t)) for t in s["try"][:2]) for t in s["try"][2:]])
    lookup([r[1] for r in HAND["add"]["rows"]] + [v[1] for k, v in HAND["nations"].items() if k != "_"])
    pick = {s["id"]: next((t for t in s["try"] if (got.get(t) and not AMBIG.search(got[t][1]) if s["wiki"] is not None else fits(s, got.get(t)))), None) for s in S}
    (CACHE / "peoples-pick.json").write_text(json.dumps(pick, ensure_ascii=False), "utf8")
    print(sum(bool(v) for v in pick.values()), "matched to an article")
    print("no article:", ", ".join(s["key"] for s in S if not pick[s["id"]]))
    print("hand-written titles not found:", [r[1] for r in HAND["add"]["rows"] if not got.get(r[1])], [v[1] for k, v in HAND["nations"].items() if k != "_" and not got.get(v[1])])
