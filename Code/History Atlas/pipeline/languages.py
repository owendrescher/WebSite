"""Which language, and which family, each people speaks.

Families follow groupings that most linguists accept. Wikidata's tree also holds
disputed super-families (Hokan, Penutian, Nilo-Saharan...); those are skipped."""
from urllib.parse import unquote as urllib_unquote
from fetch_languages import *

HANDL = json.loads((CONTENT / "languages.json").read_text("utf8"))
# The first that matches wins, so branches shown on their own come before their family
BRANCHES = ["Bantu", "Mande", "Gur", "Nilotic", "Central Sudanic", "Saharan", "Songhay", "Surmic", "Berber", "Cushitic", "Chadic", "Omotic", "Semitic", "Polynesian", "Micronesian", "Oceanic",
            "Uralic", "Turkic", "Mongolic", "Tungusic", "Dravidian", "Indo-European", "Sino-Tibetan", "Austroasiatic", "Hmong–Mien", "Kra–Dai", "Japonic", "Northwest Caucasian", "Northeast Caucasian", "Kartvelian",
            "Trans–New Guinea", "Pama–Nyungan", "Athabaskan", "Iroquoian", "Siouan", "Muskogean", "Caddoan", "Salishan", "Wakashan", "Tsimshianic", "Uto-Aztecan", "Tanoan", "Mayan", "Oto-Manguean", "Mixe–Zoque",
            "Chibchan", "Cariban", "Arawakan", "Tupian", "Macro-Jê", "Quechuan", "Panoan", "Pano-Tacanan", "Tucanoan", "Guaicuruan", "Yanomaman", "Chonan", "Yuman–Cochimí", "Pomoan", "Yokuts", "Maiduan", "Wintuan",
            "Utian", "Chinookan", "Sahaptian", "Sahaptin", "Palaihnihan", "Chumashan", "Keresan"]
ALIAS = {"Khoe–Kwadi": "Khoisan", "Khoe": "Khoisan", "Tuu": "Khoisan", "Kx'a": "Khoisan", "Khoisan": "Khoisan", "Algic": "Algonquian", "Algonquian": "Algonquian", "Eskaleut": "Inuit–Yupik–Aleut", "Eskimo–Aleut": "Inuit–Yupik–Aleut",
         "Eskimo–Aleut languages": "Inuit–Yupik–Aleut", "Eskimoan": "Inuit–Yupik–Aleut", "Inuit languages": "Inuit–Yupik–Aleut", "Inuit": "Inuit–Yupik–Aleut", "Na-Dene": "Athabaskan", "Je-Tupi-Carib": "", "Pano-Tacanan": "Panoan",
         "Sahaptin": "Sahaptian", "Yok-Utian": "Utian", "Ta-Arawakan": "Arawakan", "Tai": "Kra–Dai", "Kra-Dai": "Kra–Dai", "Hmongic": "Hmong–Mien", "North Caucasian": "Northeast Caucasian", "Tanoan": "Kiowa–Tanoan", "Micronesian": "Oceanic",
         "Atlantic–Congo": "Niger–Congo", "Niger–Congo": "Niger–Congo", "Kru": "Niger–Congo", "Talodi–Heiban": "Niger–Congo", "Afroasiatic": "Afroasiatic", "Austronesian": "Austronesian", "Australian Aboriginal languages": "Australian (non-Pama–Nyungan)",
         "Eastern Sudanic": "Eastern Sudanic", "Kadu": "Eastern Sudanic", "Surmic": "Eastern Sudanic", "Chukotko-Kamchatkan": "Chukotko-Kamchatkan", "Iroquoian languages": "Iroquoian", "Mon-Khmer languages": "Austroasiatic", "Tibeto-Burman": "Sino-Tibetan"}
SKIP = {"Hokan", "Penutian", "Plateau Penutian", "Hoka-Sioux", "Nilo-Saharan", "Sino-Austronesian", "Austric", "Austro-Tai", "Dené–Caucasian", "Sino-Tibetan-Indo-European", "Athabaskan-Eyak", "Central American Indian languages",
        "Ibero-Caucasian", "Yuki–Wappo", "Altaic", "Transeurasian", "Amerind", "Macro-Siouan", "Caddoan-Siouan", "Macro-Mayan", "Papuan", "Paleosiberian"}

tree, label = defaultdict(list), {}
for r in rows("up"):
    if last(r["f"]) not in tree[last(r["l"])]:
        tree[last(r["l"])].append(last(r["f"]))
    label[last(r["f"])] = r["fLabel"]
SPEECH = {}
for r in rows("lang"):
    e = SPEECH.setdefault(r["g"], dict(q=last(r["l"]), name=r["lLabel"], wiki="", n=None, risk="", script=set()))
    if last(r["l"]) != e["q"]:
        continue
    if r.get("a"):
        e["wiki"] = urllib_unquote(r["a"].rsplit("/wiki/", 1)[-1]).replace("_", " ")
    if r.get("n"):
        e["n"] = max(e["n"] or 0, int(float(r["n"])))
    e["risk"] = re.sub(r"^\d+\w?\s*", "", r.get("uLabel", "")) or e["risk"]
    if r.get("wLabel") and not re.match(r"Q\d", r["wLabel"]):
        e["script"].add(re.sub(r" (alphabet|script)$", "", r["wLabel"]))


def above(q):
    out, todo = [], [q]
    while todo:
        for f in tree[todo.pop(0)]:
            if f not in out:
                out.append(f)
                todo.append(f)
    return [label[f] for f in out]


def family_of(names):
    for b in BRANCHES:
        if b in names:
            return ALIAS.get(b, b)
    for n in names:
        if ALIAS.get(n):
            return ALIAS[n]
    left = [n for n in names if n not in SKIP and not re.match(r"Q\d", n)]
    return left[-1] if left else ""


WORDS = sorted({*BRANCHES, *ALIAS, *HANDL["families"]} - SKIP, key=len, reverse=True)


def speech(code, name, text=""):
    """{language, wiki, family, speakers, risk, scripts} for a people."""
    e = SPEECH.get(code, {})
    fam = family_of(above(e["q"])) if e else ""
    lang = e.get("name", "") if not re.match(r"Q\d", e.get("name", "")) else ""
    name = name.strip()
    lang = HANDL["tongue"].get(name, lang)
    fam = HANDL["speak"].get(name) or HANDL["speak"].get(lang) or fam
    if not fam and text:
        m = next((w for w in WORDS if re.search(rf"\b{re.escape(w)}(?:-speaking| language| people| tribe| ethnic)", text)), "")
        fam = ALIAS.get(m, m)
    fam = HANDL["merge"].get(fam, fam)
    return dict(name=lang, wiki=e.get("wiki", ""), family=fam, n=e.get("n"), risk=e.get("risk", ""), script=sorted(e.get("script", []))[:2])


if __name__ == "__main__":
    from collections import Counter
    wiki = json.loads((CACHE / "peoples-wiki.json").read_text("utf8"))
    pick = json.loads((CACHE / "peoples-pick.json").read_text("utf8"))
    code = {r["xd_id"]: r["Glottocode"] for s in ("wnai", "binford", "ea") for r in table(f"{s}-societies.csv")}
    C, left = Counter(), []
    for s in societies():
        x = speech(code[s["id"]], s["name"], (wiki.get(pick.get(s["id"])) or ["", "", ""])[2])
        C[x["family"]] += 1
        if not x["family"]:
            left.append(f"{s['name']}/{x['name'] or code[s['id']]}")
    print(C.most_common(), [f for f in C if f and f not in HANDL['families']])
    print(len(left), "; ".join(left))
