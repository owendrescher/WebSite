"""Builds data.js: today's leaders and the form of government of every country.

    python tools/leader-test/build_data.py

Who holds office comes from Wikipedia's list of current leaders (CC BY-SA); portraits, dates and legislatures from Wikidata (CC0). The type of government of each country is in
systems.js, written by hand. Longer descriptions are read from Wikipedia by the page itself, one at a time.
"""
import json, re, sys, time
from datetime import date
from pathlib import Path
import requests
sys.stdout.reconfigure(encoding="utf-8")

HERE = Path(__file__).parent
S = requests.Session(); S.headers["User-Agent"] = "owentools-data-build/1.0"
flags = (HERE.parent / "flag-test" / "data.js").read_text("utf-8")
regions = json.loads(re.search(r"const REGIONS = (\[.*?\]);", flags)[1])
rows = [(m[1], m[2], int(m[3])) for m in re.finditer(r'^\s*\["([a-z-]+)", "([^"]+)", (\d+),', flags, re.M)]
rows = [r for r in rows if len(r[0]) == 2 and r[2] < len(regions) - 1]
isos = " ".join(f'"{r[0].upper()}"' for r in rows)

def sparql(q):
    for i in range(4):
        try:
            r = S.get("https://query.wikidata.org/sparql", params={"query": q, "format": "json"}, timeout=70)
            if r.ok: return [{k: v["value"] for k, v in b.items()} for b in r.json()["results"]["bindings"]]
            print("wikidata", r.status_code)
        except (requests.RequestException, ValueError) as e: print("wikidata", type(e).__name__)
        time.sleep(4 * (i + 1))
    sys.exit("Wikidata did not answer")

def leaders(prop, office):
    return sparql(f'''SELECT ?iso ?p ?pLabel ?start ?img ?sex ?officeLabel ?partyLabel ?born ?art WHERE {{
      VALUES ?iso {{ {isos} }} ?c wdt:P297 ?iso; p:{prop} ?s. ?s ps:{prop} ?p; a wikibase:BestRank.
      FILTER NOT EXISTS {{ ?s pq:P582 ?end }} FILTER NOT EXISTS {{ ?c wdt:P576 ?gone }}
      OPTIONAL {{ ?s pq:P580 ?start }} OPTIONAL {{ ?p wdt:P18 ?img }} OPTIONAL {{ ?p wdt:P569 ?born }}
      OPTIONAL {{ ?c wdt:{office} ?office }} OPTIONAL {{ ?p wdt:P102 ?party }}
      OPTIONAL {{ ?art schema:about ?p; schema:isPartOf <https://en.wikipedia.org/> }}
      SERVICE wikibase:label {{ bd:serviceParam wikibase:language "en,mul" }} }}''')

def fold(found):
    out = {}
    for r in found:
        who = out.setdefault(r["iso"].lower(), {}).setdefault(r["p"], {"name": r["pLabel"], "id": r["p"].split("/")[-1], "since": "", "img": "", "office": "", "wiki": r.get("art", ""), "born": r.get("born", "")[:4]})
        who["since"] = max(who["since"], r.get("start", "")[:10])
        if r.get("img"): who["img"] = requests.utils.unquote(r["img"].split("FilePath/")[-1])
        office = r.get("officeLabel", "")
        if office and not re.match(r"Q\d", office) and (not who["office"] or len(office) < len(who["office"])): who["office"] = office
    return {k: list(v.values()) for k, v in out.items()}

state, gov = fold(leaders("P35", "P1906")), fold(leaders("P6", "P1313"))
print("heads", len(state), len(gov))
facts = {}
for r in sparql(f'''SELECT ?iso ?formLabel ?legLabel ?seats WHERE {{ VALUES ?iso {{ {isos} }} ?c wdt:P297 ?iso.
      FILTER NOT EXISTS {{ ?c wdt:P576 ?gone }} OPTIONAL {{ ?c wdt:P122 ?form }} OPTIONAL {{ ?c wdt:P194 ?leg OPTIONAL {{ ?leg wdt:P1342 ?seats }} }}
      SERVICE wikibase:label {{ bd:serviceParam wikibase:language "en,mul" }} }}'''):
    f = facts.setdefault(r["iso"].lower(), {"forms": set(), "leg": {}})
    if r.get("formLabel"): f["forms"].add(r["formLabel"])
    if r.get("legLabel"): f["leg"][r["legLabel"]] = r.get("seats", "")

# Who is in office comes from one page that is checked daily; Wikidata alone lags behind and gets vandalised.
page = S.get("https://en.wikipedia.org/wiki/List_of_current_heads_of_state_and_government", params={"action": "raw"}, timeout=40); page.raise_for_status()
text = re.sub(r"<!--.*?-->", "", page.text, flags=re.S)
for _ in range(3): text = re.sub(r"\{\{(?:efn|refn|notetag)(?:[^{}]|\{\{[^{}]*\}\})*\}\}", "", text, flags=re.S | re.I)
NAMES = {n: c for c, n, _ in rows}
NAMES.update({"Timor-Leste": "tl", "East Timor": "tl", "Democratic Republic of the Congo": "cd", "Republic of the Congo": "cg", "Czech Republic": "cz", "Czechia": "cz", "Ivory Coast": "ci", "Vatican City": "va", "Holy See": "va", "Palestine": "ps", "Taiwan": "tw", "Kosovo": "xk", "Federated States of Micronesia": "fm", "The Gambia": "gm", "Gambia": "gm", "Georgia (country)": "ge", "Kingdom of the Netherlands": "nl", "The Bahamas": "bs", "Bahamas": "bs", "Turkey": "tr", "Türkiye": "tr", "Cape Verde": "cv", "Cabo Verde": "cv", "Myanmar": "mm", "Eswatini": "sz", "North Macedonia": "mk", "São Tomé and Príncipe": "st"})
LINK = r"\[\[([^\]|]+)(?:\|([^\]]+))?\]\]"
found, unknown = {}, []
parts = re.split(r"\{\{flag(?:country|deco)?\|([^}|]+)[^}]*\}\}", text)
for name, body in zip(parts[1::2], parts[2::2]):
    code = NAMES.get(name.strip())
    if not code: unknown.append(name); continue
    if code in found: continue
    people = []
    for line in body.split('scope="row"')[0].split("\n"):
        for m in re.finditer(r"(Acting |[A-Z][a-z]+(?:[ -][A-Za-z]+)* of (?:the )?)?" + LINK + r"\s*(?:–|&ndash;|-)\s*" + LINK, line):
            lead = m[1] or ""; office, person = ("" if lead == "Acting " else lead) + (m[3] or m[2]).strip(), m[4].split("#")[0].replace("_", " ").strip()
            people.append({"page": person, "name": re.sub(r"\s*\(.*\)$", "", m[5] or person), "office": office, "real": "{{success" in line, "acting": lead == "Acting ", "both": "colspan=2" in line, "stand": "Representative" in office or "Governor-General" in office or "Governor-general" in office})
    found[code] = people
titles = sorted({p["page"] for v in found.values() for p in v}); info = {}
for i in range(0, len(titles), 130):
    values = " ".join(json.dumps(t, ensure_ascii=False) + "@en" for t in titles[i:i + 130])
    for r in sparql(f'SELECT ?t ?p ?img WHERE {{ VALUES ?t {{ {values} }} ?a schema:name ?t; schema:isPartOf <https://en.wikipedia.org/>; schema:about ?p. OPTIONAL {{ ?p wdt:P18 ?img }} }}'):
        info[r["t"]] = {"id": r["p"].split("/")[-1], "img": requests.utils.unquote(r.get("img", "").split("FilePath/")[-1])}
out = []
for c, n, g in rows:
    dates = {p["id"]: p["since"] for p in state.get(c, []) + gov.get(c, [])}; people = []
    for p in found.get(c, []):
        i = info.get(p["page"], {"id": p["page"], "img": ""})
        people.append({**p, **i, "since": dates.get(i["id"], "")})
    # A few are laid out differently on that page: those come from Wikidata.
    if not people or c == "sd":
        for p, office in [(p, "Head of state") for p in state.get(c, [])] + [(p, "Prime Minister") for p in gov.get(c, []) if c != "sd"]:
            if p["id"] not in {q["id"] for q in people}: people.insert(0 if c == "sd" else len(people), {**{k: p[k] for k in ("name", "id", "img", "since")}, "office": {"sd": "Chairman of the Sovereignty Council", "tw": "President", "xk": "President", "bn": "Sultan", "ch": "Head of state and government"}.get(c, office) if office != "Prime Minister" else "Premier" if c == "tw" else office, "real": office == "Head of state" and c != "xk" or office != "Head of state" and c == "xk", "acting": False, "both": c in ("bn", "ch"), "stand": False})
    if c == "ve":   # an acting president governs while the one before is held in the United States
        people = [{**{k: p[k] for k in ("name", "id", "img", "since")}, "office": "President", "real": True, "acting": True, "both": True, "stand": False} for p in state.get(c, [])[:1]]
    party = next((p for p in people if re.match(r"(General|First) Secretary", p["office"])), None)
    if party:   # in a one-party state the party leader outranks the state offices
        for p in people: p["real"] = p is party
    people = [p for p in people if not re.match(r"People's (Party|Council)", p["office"])]
    for p in people: p.pop("page", None)
    out.append({"code": c, "name": n, "region": regions[g], "people": people, "leg": list(facts.get(c, {}).get("leg", {}).items())[:2]})
(HERE / "data.js").write_text("// Made by build_data.py. Leaders: Wikipedia, CC BY-SA. Portraits, dates and legislatures: Wikidata.\nconst LEADERS = " + json.dumps({"date": str(date.today()), "regions": regions, "rows": out}, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf-8")
print(len(out), "countries;", len(titles), "people;", len(info), "matched; unknown:", unknown[:20])
print("empty:", [r["name"] for r in out if not r["people"]], "no green:", [r["name"] for r in out if r["people"] and not any(p["real"] for p in r["people"])])
print("; ".join(r["code"] + " " + ", ".join(("*" if p["real"] else "") + p["office"] + "=" + p["name"] + ("" if p["img"] else "(nopic)") for p in r["people"] if not p["stand"]) for r in out))
