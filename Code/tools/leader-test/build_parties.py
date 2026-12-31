"""Builds parties.js: each leader's party, its colour and ideology, and the three issues their Wikipedia coverage deals with most.

    python tools/leader-test/build_parties.py CACHE_FOLDER

The first run reads about 800 Wikipedia articles (several minutes) into CACHE_FOLDER; later runs reuse them, so delete it for fresh data.
Issues are counted, not judged: words for each topic in the parts of the article about holding office, weighed against how common that topic is
for all leaders. Every issue keeps the sentence and article it came from.
"""
import collections, html, json, math, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
HERE, C = Path(__file__).parent, Path(sys.argv[1]); C.mkdir(parents=True, exist_ok=True)
s = (HERE / "data.js").read_text("utf-8"); DATA = json.JSONDecoder().raw_decode(s[s.index('{"date"'):])[0]
def api(host="en.wikipedia.org", **q):
    for k in range(5):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(f"https://{host}/w/api.php?" + urllib.parse.urlencode({**q, "format": "json", "formatversion": 2, "maxlag": 5}), headers={"User-Agent": "static-data-build/1.0"}), timeout=30))
        except Exception as e: time.sleep(8 if "429" in str(e) else 1)
    return {}
def articles(names, have, save):
    """Reads whole articles a few at a time, saving as it goes."""
    for size in (6, 2):
        miss = [n for n in names if n not in have]
        def get(b):
            q = api(action="query", prop="revisions", rvprop="content", rvslots="main", titles="|".join(b), redirects=1).get("query", {}); o = {p["title"]: p["revisions"][0]["slots"]["main"]["content"] for p in q.get("pages", []) if p.get("revisions")}
            for m in q.get("normalized", []) + q.get("redirects", []):
                if m["to"] in o: o[m["from"]] = o[m["to"]]
            return o
        with ThreadPoolExecutor(2) as ex:
            for n, o in enumerate(ex.map(get, [miss[i:i + size] for i in range(0, len(miss), size)])): have.update(o); n % 8 == 7 and save()
    save(); return have
def cached(name, empty): f = C / name; d = json.loads(f.read_text("utf-8")) if f.exists() else empty; return d, lambda: f.write_text(json.dumps(d, ensure_ascii=False), "utf-8")
P, keep = cached("people.json", {"titles": {}, "arts": {}}); ids = sorted({p["id"] for c in DATA["rows"] for p in c["people"] if re.fullmatch(r"Q\d+", p.get("id") or "")}); new = [i for i in ids if i not in P["titles"]]
for i in range(0, len(new) if len(new) > 40 else 0, 50):
    for q, e in api("www.wikidata.org", action="wbgetentities", ids="|".join(new[i:i + 50]), props="sitelinks", sitefilter="enwiki").get("entities", {}).items():
        if e.get("sitelinks", {}).get("enwiki"): P["titles"][q] = e["sitelinks"]["enwiki"]["title"]
articles(sorted(set(P["titles"].values())), P["arts"], keep)
mods, keep = cached("mods.json", {}); articles(["Module:Political party/" + x for x in "ABCDEFGHIJKLMNOPQRSTUVWXYZ"], mods, keep)
def field(t,n):
    m=re.search(r'\n\s*\|\s*'+n+r'\s*=[ \t]*(.*?)(?=\n\s*\|\s*[\w ]{1,40}=|\n\}\})',t,re.S); return m[1].strip() if m else ''
def clean(x):
    x=re.sub(r'<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>','',x,flags=re.S)
    for _ in range(3): x=re.sub(r'\{\{(?:efn|refn|sfn|cn|cite|citation needed|r\|)[^{}]*(?:\{\{[^{}]*\}\}[^{}]*)*\}\}','',x,flags=re.I)
    return x
LK=r'\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]'
def current(raw):
    raw=re.sub(r'\{\{(?:nowrap|small|ubl|ubli|plainlist|unbulleted list|collapsible list|plain list|hlist|flatlist|tree list|okina|nbsp)\b\s*\|?','\n',clean(raw),flags=re.I).replace('{{nbsp}}',' ').replace('&nbsp;',' ')
    parts=[p for p in re.split(r'<br\s*/?>|\n\s*[*|]?\s*|\|(?![^\[]*\]\])',raw) if re.search(LK,p) or re.search('present|since',p)]
    seq=[]
    for p in parts:
        ls=re.findall(LK,p)
        if ls: seq.append([ls[0][0].strip(),(ls[0][1] or ls[0][0]).strip(),p])
        elif seq: seq[-1][2]+=p
    live=[s for s in seq if re.search('present',s[2])] or [s for s in seq if re.search(r'since',s[2])] or [s for s in seq if not re.search(r'\d{4}\s*\)|\d{4}\s*[;,]|before|until|formerly|–\s*\d{4}|-\d{4}',s[2],re.I)]
    return live[0][:2] if live else None

FIX = {"Rodrigo Paz": ["Christian Democratic Party (Bolivia)", "Christian Democratic Party"], "Sanae Takaichi": ["Liberal Democratic Party (Japan)", "Liberal Democratic Party"], "Isaac Herzog": None, "Abdelmadjid Tebboune": None}  # infoboxes the reader above gets wrong
par = {}
for q, t in P["titles"].items():
    c = current(field(P["arts"].get(t, ""), "party")) if field(P["arts"].get(t, ""), "party") else None
    if t in FIX: c = FIX[t]
    if c: par[q] = c
none = re.compile(r"^Independent(?: \(?politician\)?)?$|onpartisan|^Military|on-partisan")
Q, keep = cached("party.json", {"pa": {}}); pa = Q["pa"]; articles(sorted({v[0] for v in par.values() if not none.search(v[0])}), pa, keep)
X, keep = cached("extra.json", {"want": {}, "E": {}}); want, E = X["want"], X["E"]
for t in P["titles"].values():
    if t in want: continue
    a, l, sur = P["arts"].get(t, ""), [], re.sub(r"\s*\(.*", "", t).split()[-1]
    for m in re.finditer(r"\{\{(?:main|further|see also|main article|further information)\s*\|([^{}]+)\}\}", a, re.I):
        for x in m[1].split("|"):
            x = x.strip().split("#")[0]
            if re.search(r"^(Presidency|Premiership|First presidency|Second presidency|Political positions|Domestic policy|Economic policy|Policies|Government|Chancellorship)|(government|cabinet|ministry|administration)$", x, re.I) and "=" not in x and sur in x: l.append(x)
    el = re.findall(r"\[\[((?:20[12]\d)(?:[–-]\d\d(?:\d\d)?)? [^\]|#]*?(?:general|presidential|parliamentary|federal|legislative) election)", a); want[t] = list(dict.fromkeys(l))[:5] + ([max(set(el), key=lambda e: (e[:4], el.count(e)))] if el else [])
articles(sorted({x for v in want.values() for x in v}), E, keep)
ISSUES={
'Economy and jobs':r'econom(?:y|ic)|inflation|unemployment|\bjobs\b|\bGDP\b|growth|austerity|budget|deficit|stimulus',
'Taxes and public spending':r'\btax(?:es|ation)?\b|fiscal|public spending|spending cuts|subsid(?:y|ies)',
'Trade and tariffs':r'tariffs?|trade (?:deal|agreement|war|polic)|free trade|exports?|customs',
'Corruption':r'anti-corruption|corruption|embezzl|bribe|money laundering|graft',
'Crime and gangs':r'\bcrimes?\b|\bgangs?\b|homicid|murder rate|drug (?:traffick|cartel|war)|cartels?|policing|prisons?',
'Terrorism and insurgency':r'terroris[mt]|jihadis|insurgen|Boko Haram|Islamic State|al-Shabaab|al-Qaeda|counter-?terror|rebels?|militants?',
'War and national defence':r'\bdefen[cs]e\b|military|armed forces|conscription|\bNATO\b|troops|army|missiles?|ceasefire|war\b',
'Russia and Ukraine':r'Ukrain|Zelensky|Russia[n]?|Putin|Crimea|sanctions against',
'Israel, Gaza and the Middle East':r'Israel|Gaza|Palestin|Hamas|Netanyahu|Hezbollah',
'Immigration and refugees':r'immigra|migrants?|asylum|refugees?|deport|border (?:control|security|wall)',
'Climate and environment':r'climate change|global warming|emissions|environment(?:al)?\b|deforest|carbon|net[- ]zero|sea level|biodiversity|conservation',
'Energy':r'\benergy\b|electricity|nuclear power|\boil\b|natural gas|renewable|pipeline|power plants?|blackouts?',
'Health care':r'health ?care|\bhealth\b|hospitals?|vaccin|COVID|pandemic|\bNHS\b|medical',
'Education':r'\beducation|schools?\b|universit|teachers?|tuition|students?|literacy',
'Housing':r'\bhousing|homeless|\brent\b|homes\b|mortgage',
'Welfare and poverty':r'poverty|welfare|social (?:security|protection|assistance)|pensions?|minimum wage|inequality|child benefit',
'Roads, railways and building':r'infrastructure|railways?|highways?|\broads?\b|airports?|\bports?\b|bridges?\b|construction',
'Farming and food':r'agricultur|farm(?:ers|ing)?\b|food (?:security|prices)|irrigation|crops?|fisher',
'Abortion':r'abortion|reproductive rights',
'LGBT rights':r'LGBT|same-sex|gay\b|homosexual|transgender',
"Women's rights":r"women's|gender (?:equality|parity|quota)|feminis|domestic violence|violence against women",
'Religion in public life':r'\bIslam(?:ic|ist)?\b|Sharia|secular|mosque|church\b|religio|Hindutva|\btemples?\b',
'Constitution and term limits':r'constitution(?:al)?\b|referendum|term limits?|electoral (?:law|reform)|third term',
'Courts and the rule of law':r'judicia|judges?\b|Supreme Court|Constitutional Court|rule of law',
'Protest, opposition and press freedom':r'protest|opposition (?:leader|figure|part)|crackdown|journalists?|press freedom|censor|political prisoners|dissident|repress|human rights',
'European Union':r'European Union|\bEU\b|European Commission|Brexit|eurozone|accession',
'China':r'\bChin(?:a|ese)\b|Beijing|Taiwan|Belt and Road|Xi Jinping',
'Relations with the United States':r'United States|Trump|Biden|Washington|\bU\.?S\.?\b',
'Independence and self-rule':r'independence|sovereignty|self-determination|devolution|separatis|secession|autonomy',
'Tourism':r'touris[mt]|cruise|citizenship by investment|resort',
'Technology and digital services':r'digital|technolog|artificial intelligence|\bAI\b|internet|cryptocurrency|bitcoin|start-?ups?',
'Peace talks and reconciliation':r'peace (?:agreement|talks|process|deal|accord)|reconciliation|national dialogue|negotiations',
'Indigenous rights':r'indigenous|aboriginal|M[aā]ori|native peoples',
'National identity and language':r'national identity|nationalis[mt]|official language|language law|patriot',
'Debt and the IMF':r'\bIMF\b|International Monetary Fund|\bdebt\b|World Bank|bailout|default(?:ed)?',
'Disaster recovery':r'hurricane|cyclone|earthquake|flood(?:s|ing)?\b|tsunami|drought|volcan|reconstruction',
}
RX={k:re.compile(v) for k,v in ISSUES.items()}
def prose(t):
    t=re.sub(r'<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>|<gallery.*?</gallery>|\{\|.*?\|\}','',t,flags=re.S)
    t=re.sub(r'\{\{(?:lang|transliteration|transl)\|[^|{}]*\|([^{}|]*)[^{}]*\}\}',r'\1',t); t=re.sub(r'\{\{(?:nbsp|snd|spnd|ndash)\}\}',' ',t)
    for _ in range(5): t=re.sub(r'\{\{[^{}]*\}\}','',t)
    t=re.sub(r'\[\[(?:File|Image):(?:[^\[\]]|\[\[[^\]]*\]\])*\]\]','',t); t=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]+)\]\]',r'\1',t); t=re.sub(r"\[https?://\S+ ([^\]]*)\]|'{2,}",lambda m:m[1] or '',t); t=re.sub(r'<[^>]+>','',t)
    return html.unescape(t)
OFFICE=re.compile(r'presiden|premier|prime minist|chancellor|tenure|term|reign|leader|govern|polic|political (?:position|view|ideolog)|positions|views|rule|in office|supreme|emir|sultan|king|taoiseach|administration|regen|capt|junta|general secretary|domestic|foreign|econom',re.I)
SKIP=re.compile(r'early|childhood|education$|personal|family|honou?r|award|see also|references|notes|external|bibliograph|further|publication|works|electoral history|sources|citations|media|image|legacy|writing|decorations|ancestry|business career|military career|footnotes|filmograph|books|references|popular culture|wealth|private',re.I)
def sections(t):
    out=[]; top='';
    for m in re.finditer(r'(?:^|\n)(={2,5})\s*([^=\n]+?)\s*\1[^\n]*\n(.*?)(?=\n={2,5}[^=]|\Z)',t,re.S):
        name=re.sub(r"'{2,}|<.*?>|\{\{.*?\}\}",'',re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]+)\]\]',r'\1',m[2])).strip()
        if len(m[1])==2: top=name
        if not SKIP.search(top) and not (SKIP.search(name) and len(m[1])==3 and not re.search('polic',name,re.I)): out.append((top,name,prose(m[3])))
    return out

ROWS = {}
for c in DATA["rows"]:
    for p in c["people"]:
        if p.get("id") in P["titles"]: ROWS.setdefault(P["titles"][p["id"]], c)
texts, spare = {}, {}
for t in P["titles"].values():
    a = P["arts"].get(t)
    if not a: continue
    s = [(*x, t) for x in sections(a)]; off = [x for x in s if OFFICE.search(x[0]) or OFFICE.search(x[1])]; now = [x for x in s if re.search(r"present|positions|views|polic|ideolog", x[0], re.I)]; size = lambda l: sum(len(x[2]) for x in l)
    use = now if size(now) > 4000 else off if size(off) > 2500 else s
    if size(use) < 800: use = s + [("", "Introduction", prose(a.split("\n==")[0]), t)]
    gov = [(*x, e) for e in want.get(t, []) if e in E and not e.endswith("election") for x in sections(E[e])]; texts[t] = use + gov
    if size(texts[t]) < 3000: texts[t] = [x for x in s + [("", "Introduction", prose(a.split("\n==")[0]), t)] + gov]
    spare[t] = [(*x, e) for e in want.get(t, []) if e.endswith("election") and e in E and ROWS.get(t) and (ROWS[t]["name"][:5] in e or re.search(r"\]\]", "") or e.split(" ", 1)[1][:4] in ROWS[t]["name"]) for x in sections(E[e]) if re.search(r"issue|campaign|background|platform|aftermath", x[0] + x[1], re.I)]
rate, docs = collections.Counter(), 0
for u in texts.values():
    n = sum(len(x[2]) for x in u) / 1000
    if n < 2: continue
    docs += 1
    for k, r in RX.items(): rate[k] += min(6, sum(len(r.findall(x[2])) for x in u) / n)
sentences = lambda t: [s.strip() for p in t.split("\n") if not p.startswith(("*", "#", "|", ":", "!", ";")) for s in re.split(r'(?<=[a-z0-9\)"”%][.!?])\s+(?=[A-Z"“])', p)]
OWN = {"China": ("CN",), "Relations with the United States": ("US",), "European Union": ("US", "CA")}
NAMES = {("RU", "Russia and Ukraine"): "War in Ukraine", ("UA", "Russia and Ukraine"): "War with Russia", ("UA", "War and national defence"): None, ("IL", "Israel, Gaza and the Middle East"): "Gaza and the region", ("PS", "Israel, Gaza and the Middle East"): "Gaza and Israel"}
def issues(t, u, had=(), low=0):
    code = ROWS[t]["code"].upper(); n = max(2, sum(len(x[2]) for x in u) / 1000); surname = re.escape(re.sub(r"\s*\(.*", "", t).split()[-1]); sc = []
    for k, r in RX.items():
        if code in OWN.get(k, ()) or NAMES.get((code, k), k) is None or any(h["k"] == k for h in had): continue
        c = spread = 0
        for top, name, x, _ in u: h = len(r.findall(x)); c += h; spread += h > 0; c += (4 + min(8, len(x) / 500)) if r.search(name) else 0
        if c < (2 if low else 3 if n < 8 else 5): continue
        sc.append((min((c / n) / (rate[k] / docs + .45), 5) * math.log1p(c) * (1 + .05 * min(spread, 8)), k))
    out, used = list(had), {h["s"] for h in had}
    for z, k in sorted(sc, reverse=True):
        best, r = None, RX[k]
        for top, name, x, art in u:
            for s in sentences(x):
                if not 50 < len(s) < 290 or s in used or "==" in s or s.count('"') % 2 or s[-1] not in ".!?\"”" or re.search(r"^(However|This|These|Those|It|They|That|But|In response|As a result|Also|Another|Such|Later)\b|thumb|px\||\(\s*[,;)]|\s,|early life", s): continue
                h = len({m.lower() for m in r.findall(s)})
                if not h: continue
                v = h + 1.6 * bool(re.search(r"\b" + surname + r"\b", s)) + .9 * bool(re.search(r"\b(He|She|his|her)\b", s)) + 1.3 * bool(re.search(r"\b(announced|pledged|promised|introduced|launched|signed|called for|supports?|opposes?|opposed|supported|banned|raised|cut|increased|reduced|proposed|approved|ordered|vowed|said|declared|created|abolished|reform)", s)) + .8 * bool(r.search(name)) + .5 * bool(re.search(r"202[3-6]", s)) - .004 * abs(len(s) - 150)
                if best is None or v > best[0]: best = (v, s, name or top, art)
        if best and best[0] > (.9 if low else 1.6): used.add(best[1]); out.append({"k": k, "n": NAMES.get((code, k), k), "s": best[1], "h": best[2], "a": best[3]})
        if len(out) == 3: break
    return out
full, alias = {}, {}
for m in mods.values():
    m = re.sub(r"--\[\[.*?\]\]", "", m, flags=re.S)
    for k, b in re.findall(r'\["((?:[^"\\]|\\.)*)"\]\s*=\s*\{([^}]*)\}', m): c = re.search(r'color\s*=\s*"([^"]*)"', b); full[k] = c[1] if c else ""
    alias.update(re.findall(r'\["((?:[^"\\]|\\.)*)"\]\s*=\s*"([^"]*)"', m))
CSS = {"red": "#ff0000", "blue": "#0000ff", "green": "#008000", "gold": "#ffd700", "yellow": "#ffff00", "orange": "#ffa500", "black": "#000000", "maroon": "#800000", "navy": "#000080", "darkblue": "#00008b", "darkgreen": "#006400", "purple": "#800080", "darkred": "#8b0000", "crimson": "#dc143c", "royalblue": "#4169e1"}
def colour(*names):
    for n in names:
        v = full.get(n) or full.get(alias.get(n, "")) or ""; v = CSS.get(v.lower(), v)
        if re.fullmatch(r"#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?", v): return v.upper() if len(v) == 7 else "#" + "".join(x * 2 for x in v[1:]).upper()
    return ""
def terms(raw, n):
    raw = clean(raw); out = []; raw = re.sub(r"\((?:[^()]|\[\[[^\]]*\]\])*\)", " ", raw); raw = re.split(r"'{3}\s*(?:Historical|Formerly|Factions?|Until|Before|Minority)|Historical:", raw)[0]
    for a, b in re.findall(LK, raw):
        w = html.unescape(re.sub(r"<[^>]+>|'{2,}|\{\{.*?\}\}", " ", b or a)).strip(); w = re.sub(r"\s+", " ", w)
        if w and not re.match(r"File:|Image:|Factions|#|\d|Land and|Tajik$|Turkmen$", w) and w.lower() not in [x.lower() for x in out] and len(w) < 48: out.append(w[0].upper() + w[1:])
    return out[:n]
def place(l):
    l = [re.sub(r"\s*(politics|wing politics)$", "", x).replace("Center", "Centre").replace("Centrism", "Centre").replace(" wing", "-wing") for x in l]; l = [x for x in l if re.search(r"left|right|centre|big tent|syncretic|catch-all", x, re.I)]; l = list(dict.fromkeys(x[0].upper() + x[1:].lower() for x in l))[:2]
    return l[0] + (" to " + l[1].lower() if len(l) > 1 and "tent" not in l[0] else "") if l else ""
parties, people, few = {}, {}, []
for q, t in P["titles"].items():
    if t not in ROWS: continue
    e = {}; c = par.get(q)
    if c and none.search(c[0]): e["p"] = ""
    elif c:
        art = c[0]; body = pa.get(art, ""); title = html.unescape(re.sub(r"<[^>]+>|'{2,}", "", c[1])); title = re.sub(r"\s*\([^)]*\)$", "", art)
        if art not in parties: lit = re.search(r"\{\{party color\|([^}|]+)", field(body, "colou?r(?:_code|code)?") or ""); parties[art] = {"n": title, "c": colour(art, lit[1].strip() if lit else "", title) or (re.search(r"#[0-9A-Fa-f]{6}\b", field(body, "colou?r(?:_code|code)?") or "") or [""])[0], "i": terms(field(body, "ideology"), 3), "s": place(terms(field(body, "(?:political_)?position"), 6))}
        e["p"] = art
    if t in texts:
        i = issues(t, texts[t]); i = issues(t, spare[t], i) if len(i) < 3 and spare.get(t) else i
        if len(i) < 3: i = issues(t, texts[t] + [(*x, t) for x in sections(P["arts"][t])] + [("", "Introduction", prose(P["arts"][t].split("\n==")[0]), t)], i, 1)
        e["i"] = [{k: v for k, v in x.items() if k != "k"} for x in i]
        if len(i) < 3: few.append(t)
    e["t"] = t; people[q] = e
(HERE / "parties.js").write_text("// Made by build_parties.py from Wikipedia (CC BY-SA 4.0).\nconst PARTIES = " + json.dumps(parties, ensure_ascii=False, separators=(",", ":")) + ";\nconst POLITICS = " + json.dumps(people, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf-8")
print(len(parties), "parties,", sum(not p["c"] for p in parties.values()), "without a colour,", sum(not p["i"] for p in parties.values()), "without an ideology;", len(people), "people,", len(few), "with fewer than three issues")
print("no colour:", [k for k, p in parties.items() if not p["c"]])
if "-v" in sys.argv:
    for c in DATA["rows"]:
        ps = [p for p in c["people"] if not p["stand"]]; b = next((p for p in ps if p["real"]), ps[0]) if ps else None; e = people.get(b["id"]) if b else None
        if e: p = parties.get(e.get("p"), {}); print(c["code"], b["name"], "|", p.get("n", "-"), p.get("c", ""), "/".join(p.get("i", [])), "|", " ; ".join(x["n"] for x in e.get("i", [])))
