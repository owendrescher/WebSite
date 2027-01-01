"""Builds voices.js: which recordings in the Speech Accent Archive (CC BY-NC-SA 4.0) belong to each country, first language and local accent.

    python tools/accents/build_voices.py

Everyone there reads the same English paragraph. The sound itself is played from accent.gmu.edu, so nothing is copied here.
"""
import collections, html, json, re, sys
from pathlib import Path
import requests
sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).parent; js = lambda f, k: json.loads(re.search(rf"const {k} = (.*?);\n", (HERE / f).read_text("utf-8") + "\n", re.S)[1])
page = requests.get("https://accent.gmu.edu/places", headers={"User-Agent": "static-data-build/1.0"}, timeout=60).text
tags, at = collections.defaultdict(list), None
for kind, slug in re.findall(r'href="https://accent\.gmu\.edu/(places|samples)/([^"/]+)/?"', page):
    if kind == "places": at = html.unescape(slug)
    elif at not in tags[slug]: tags[slug].append(at)
names = {re.sub(r"[^a-z]+", "-", v[0].lower().removeprefix("the ")).strip("-"): c for k in ("SHAPES", "DOTS") for c, v in js("map.js", k).items()}
names |= {"usa": "USA", "uk": "GBR", "england": "GBR", "scotland": "GBR", "wales": "GBR", "northern-ireland": "GBR", "macedonia": "MKD", "republic-of-georgia": "GEO", "serbia": "SRB", "bosnia-and-herzegovina": "BIH", "democratic-republic-of-congo": "COD", "democratic-republic-of-the-congo": "COD", "republic-of-congo": "COG", "congo": "COG", "ivory-coast": "CIV", "federated-states-of-micronesia": "FSM", "burma": "MMR", "myanmar": "MMR", "tanzania": "TZA", "palestine": "PSE", "west-bank": "PSE", "north-korea": "PRK", "south-korea": "KOR", "korea": "KOR", "the-bahamas": "BHS", "bahamas": "BHS", "czech-republic": "CZE", "czechia": "CZE", "guinea-bissau": "GNB", "east-timor": "TLS", "hong-kong": "HKG", "macau": "MAC", "macao": "MAC", "cape-verde": "CPV", "swaziland": "SWZ", "virgin-islands": "VIR", "us-virgin-islands": "VIR", "curacao": "CUW", "reunion": "REU", "kosovo": "XKX", "antigua": "ATG", "st.-lucia": "LCA", "saint-lucia": "LCA", "st.-vincent": "VCT", "st.-kitts": "KNA", "trinidad": "TTO", "tobago": "TTO", "sao-tome-and-principe": "STP", "samoa": "WSM", "american-samoa": "ASM", "yugoslavia": "SRB", "montenegro": "MNE", "isle-of-man": "GBR", "holland": "NLD", "tibet": "CHN", "kyrgystan": "KGZ", "timor-leste": "TLS", "slovak-republic": "SVK", "philippiness": "PHL", "indonesisa": "IDN", "indonesian": "IDN", "bosnia": "BIH", "romanian": "ROU", "vietnamese": "VNM", "el-salvadore": "SLV", "virginia": "USA", "new-york": "USA"}
names.pop("georgia", None)
SAME = {"castilian": "spa", "spanish": "spa", "portuguese": "por", "mandarin": "cmn", "cantonese": "yue", "farsi": "pes", "dari": "pes", "persian": "pes", "tagalog": "fil", "serbian": "hbs", "croatian": "hbs", "bosnian": "hbs", "montenegrin": "hbs", "twi": "twi", "fanti": "twi", "ashanti": "twi", "akan": "twi", "khmer": "khm", "burmese": "mya", "norwegian": "nob", "chichewa": "nya", "chewa": "nya", "setswana": "tsn", "tswana": "tsn", "sotho": "tsn", "sesotho": "tsn", "northern-sotho": "tsn", "kinyarwanda": "kin", "kirundi": "kin", "rundi": "kin", "rwanda": "kin", "kiswahili": "swh", "oromo": "orm", "tigrigna": "tir", "tigrinya": "tir", "malay": "msa", "indonesian": "ind", "bahasa-indonesia": "ind", "pashto": "pbu", "kurdish": "kur", "sorani-kurdish": "kur", "azerbaijani": "aze", "azerbaijani-south": "aze", "luganda": "lug", "ganda": "lug", "haitian-creole-french": "hat", "haitian-creole": "hat", "bambara": "bam", "bamanankan": "bam", "fulfulde-adamawa": "ful", "pulaar": "ful", "fulani": "ful", "pular": "ful", "ewe": "ewe", "slovenian": "slv", "slovene": "slv", "flemish": "nld", "malagasy": "mlg", "quechua": "que", "guarani": "grn", "maori": "mri", "samoan": "smo", "tok-pisin": "tpi", "kyrgyz": "kir", "sinhala": "sin", "sinhalese": "sin", "maldivian": "div", "dhivehi": "div", "luxembourgeois": "ltz", "greenlandic": "kal", "belarusan": "bel", "belarusian": "bel", "kirghiz": "kir", "swiss-german": "deu", "bavarian": "deu", "tongan": "smo", "uzbek": "uzb", "kazakh": "kaz", "gujarati": "guj", "isixhosa": "xho", "isizulu": "zul", "galician": "glg", "basque": "eus", "tajiki": "tgk", "vlaams": "nld"}
speakers = js("origins.js", "SPEAKERS"); ours = {re.sub(r"[^a-zāíé]+", "-", v["n"].lower()).strip("-"): k for k, v in speakers.items()} | {k: v for k, v in SAME.items() if v in speakers}
ARAB = {"EGY": "arz", "SDN": "arz", "SSD": "arz", "MAR": "ary", "DZA": "ary", "TUN": "ary", "LBY": "ary", "ESH": "ary", "LBN": "apc", "SYR": "apc", "JOR": "apc", "PSE": "apc", "ISR": "apc", "IRQ": "apc"}
# Where somebody has to be from to stand for one of the local English accents.
LOCAL = {"cockney": "east-london", "mle": "", "westcountry": "bristol devon cornwall plymouth somerset exeter taunton gloucester gloucestershire truro dorset", "brummie": "birmingham-uk wolverhampton dudley west-midlands walsall", "scouse": "liverpool merseyside", "yorkshire": "yorkshire leeds sheffield bradford hull huddersfield york-uk doncaster barnsley", "geordie": "newcastle newcastle-upon-tyne tyne-and-wear gateshead", "southwales": "cardiff swansea newport-wales merthyr-tydfil south-wales", "northwales": "bangor-wales wrexham", "scottish": "edinburgh aberdeen dundee inverness stirling fife perth-scotland scotland", "glasgow": "glasgow", "belfast": "belfast northern-ireland derry", "dublin": "dublin", "cork": "cork", "nyc": "brooklyn bronx queens staten-island manhattan", "boston": "boston", "philly": "philadelphia", "south": "alabama georgia mississippi south-carolina tennessee", "appalachia": "west-virginia kentucky", "chicago": "chicago detroit cleveland buffalo milwaukee rochester", "minnesota": "minnesota north-dakota", "california": "california", "newfoundland": "newfoundland st.-johns newfoundland-and-labrador", "texas": "texas", "pittsburgh": "pittsburgh", "neworleans": "new-orleans", "hawaii": "hawaii honolulu", "norfolk": "norfolk norwich suffolk ipswich", "northernengland": "lancashire blackburn burnley preston bolton lancaster", "rp": "", "genam": "iowa nebraska ohio kansas indiana"}
found = {c: collections.defaultdict(list) for c in names.values()}; near = collections.defaultdict(list); left = collections.Counter(); homeless = collections.Counter()
title = lambda s: " ".join(w if w in ("and", "of", "the", "de") else w[:1].upper() + w[1:] for w in s.replace("-", " ").split())
number = lambda s: int(re.search(r"(\d+)$", s)[1]) if re.search(r"\d+$", s) else 999
for s in sorted(tags, key=number):
    lands = [names[t] for t in tags[s] if t in names]; lang = re.sub(r"\d+$", "", s).strip("-%20")
    if lang in ("asl", "home-sign"): continue
    if not lands: homeless[tuple(tags[s])] += 1; continue
    c = lands[-1]; town = next((t for t in tags[s] if t not in names or t in ("virginia", "new-york")), ""); iso = ours.get(lang)
    if lang == "arabic": iso = ARAB.get(c, "arb")
    if iso == "por" and c == "BRA": iso = "pob"
    if not iso: left[lang] += 1
    found[c][iso or "~" + title(lang)].append([s, title(town)])
    if iso == "eng":
        for a, where in LOCAL.items():
            if set(tags[s]) & set(where.split()) and c in {"GBR", "IRL", "USA", "CAN"} and (c == "GBR" or a not in "westcountry brummie scouse yorkshire geordie southwales northwales scottish glasgow belfast norfolk northernengland".split()) and (c == "USA" or a not in "nyc boston philly south appalachia chicago minnesota california texas pittsburgh neworleans hawaii genam".split()): near[a].append([s, title(town)])
# Six for each language in a country is plenty to choose from.
lands = {c: {k: v[:6] for k, v in d.items()} for c, d in found.items() if d}
(HERE / "voices.js").write_text("// Made by build_voices.py from the Speech Accent Archive, accent.gmu.edu, CC BY-NC-SA 4.0.\nconst VOICES = " + json.dumps(lands, ensure_ascii=False, separators=(",", ":")) + ";\nconst LOCALS = " + json.dumps({k: v[:6] for k, v in near.items()}, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf-8")
print(len(tags), "people,", len(lands), "countries"); print("no country:", homeless.most_common(25)); print("other languages:", left.most_common(60)); print({k: len(v) for k, v in near.items()}, "none:", [k for k in LOCAL if k not in near]); print("countries without a voice:", [c for c in names.values() if c not in lands]); print("GBR", lands["GBR"]["eng"], "CAN", lands["CAN"]["eng"])
