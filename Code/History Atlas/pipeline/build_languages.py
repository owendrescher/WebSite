"""Writes data/languages.js: the languages of each state, with their family,
speakers and script. Run after polity_languages.py has looked them up."""
import html
from languages import *
from polity_languages import everything, P

BRANCH = ["Romance", "Germanic", "Slavic", "Baltic", "Celtic", "Indo-Aryan", "Iranian", "Hellenic", "Anatolian", "Tocharian", "Italic", "Sinitic", "Tibeto-Burman", "Semitic", "Berber", "Cushitic", "Chadic", "Egyptian", "Bantu", "Mande", "Polynesian", "Oceanic",
          "Malayo-Polynesian", "Finnic", "Ugric", "Oghuz", "Kipchak", "Karluk"]
HAND_FAMILY = {"Arabic": ["Semitic", "Afroasiatic"], "Persian": ["Iranian", "Indo-European"], "Albanian": ["", "Indo-European"], "Armenian": ["", "Indo-European"], "Greek": ["Hellenic", "Indo-European"], "Ancient Greek": ["Hellenic", "Indo-European"], "Korean": ["", "Koreanic"],
               "Japanese": ["", "Japonic"], "Basque": ["", "Language isolate"], "Sumerian": ["", "Language isolate"], "Elamite": ["", "Language isolate"], "Vietnamese": ["", "Austroasiatic"], "Khmer": ["", "Austroasiatic"], "Thai": ["", "Kra–Dai"], "Lao": ["", "Kra–Dai"]}
BROAD = {"Mande", "Gur", "Bantu", "Nilotic", "Songhay", "Saharan"}
WIDER = {"Bantu": "Niger–Congo", "Mande": "Niger–Congo", "Gur": "Niger–Congo", "Semitic": "Afroasiatic", "Berber": "Afroasiatic", "Chadic": "Afroasiatic", "Cushitic": "Afroasiatic", "Omotic": "Afroasiatic", "Polynesian": "Austronesian", "Oceanic": "Austronesian"}
LIKE = re.compile(r"languages?$|dialects?$|Creole|Pidgin|Arabic|Aramaic|Latin|Greek|Turkic|Prakrit|Sanskrit|Chinese|Norse|French|English|German|Persian|Norman|Franconian|Malay|Tamil|Slavonic|Quechua|Hebrew|Hindustani|^(?:Old|Middle|Classical|Proto|Early|Late|Vulgar|Medieval) ", re.I)
NOPE = re.compile(r" (script|alphabet|people|peoples|dynasty|law|history|culture|collapse|period|studies|literature|literary culture|war|immigration|nationality|religion|diaspora|Empire|Kingdom|Republic)\b|^(Sacred$|Islam|Jews|Immigration|History of|Classification|Kingdom|Corpus|Religion|Indian territory|Holy See|Adoption|Ethnologue)", re.I)

KEEP = {"Bosnian", "Chakavian", "Chichewa", "Dagbanli", "Dakhini", "Deccani Urdu", "Galician-Portuguese", "Gallo-Italic", "Ge'ez", "Hassaniya", "Jerba Berber", "Kikongo", "Lule Sami", "Northern Sami", "Southern Sami", "Minangkabau", "Northern Thai", "Sesotho", "Standard Tibetan", "Upper Sorbian", "Kerinci", "Maharashtri", "Standard Cantonese", "Modern Japanese"}
# What a name says about its family, where Wikidata is silent
SAYS = [(r"Creole|Patois|Kreyol|Kriol|Pichinglis|Tok Pisin|Hiri Motu|Unserdeutsch|Camfranglais", "", "Creole and contact languages"), (r"Swahili|Kinyarwanda|Kirundi|Comorian|Ewondo|Fang|Beti|Bulu|Pedi|Ndau|Shangani|Kisii|Luba|Chaga|Oroko|Gciriku|Lala", "Bantu", "Niger–Congo"), (r"Tajik|Kurmanji|Kurdish|Baloch|Pamir|Hazaragi", "Iranian", "Indo-European"), (r"Filipino|Indonesian|Tetum|Bajau|Kadazan|Murut|Bidayuh|Austrones", "", "Austronesian"),
        (r"Hokkien|Hakka|Teochew|Kunming|Ladakhi", "", "Sino-Tibetan"), (r"Montenegrin|Macedonian|Kashub", "Slavic", "Indo-European"), (r"Moldovan|Emilian|Veneto", "Romance", "Indo-European"), (r"Thuring|Hessian|Limburg|phalian|Wymysor", "Germanic", "Indo-European"), (r"Fulfulde|Pulaar|Pular|Jola|Diola|Balanta|Mandjak", "Atlantic", "Niger–Congo"), (r"Tamazight|Tamasheq|Amazigh", "Berber", "Afroasiatic"),
        (r"Arabic|Aramaic|Hebrew|Syriac|Ge.?ez|Punic|Canaanite|Qataban|Amharic|Hassaniya|Mozarabic(?!)", "Semitic", "Afroasiatic"), (r"Latin|Gallo-|French|Spanish|Portuguese|Castilian|Catalan|Norman|Ital|Romance|Leonese|Ladino|Gascon|Occitan|Mozarabic|Sicilian|Corsican|Arpitan|Tuscan|Valencian|Aran|Istriot|Poitevin|Angevin|Proven|Bologn|Ferrar|Benevent|Monég|Comtou|Sabir|Ribagor", "Romance", "Indo-European"),
        (r"English|German|Dutch|Saxon|Frank|Norse|Danish|Norwegian|Icelandic|Bokm|Nynorsk|Swedish|Flemish|Bavarian|Alsatian|Cimbrian|Luxemb|Gothic|Missingsch|Franconian", "Germanic", "Indo-European"), (r"Greek", "Hellenic", "Indo-European"), (r"Serb|Croat|Bosnian|Slov|Czech|Polish|Pskov|Novgorod|Moravian|Chakavian|Slav|Sorbian|Russian|Ruthen", "Slavic", "Indo-European"),
        (r"Prakrit|Sanskrit|Pali|Hindi|Urdu|Punjabi|Marathi|Maharash|Bengali|Kashmiri|Saraiki|Kutchi|Dakhini|Deccani|Sinhal|Khalsa|Sant Bh|Abahat|Dardic|Romani", "Indo-Aryan", "Indo-European"), (r"Persian|Iranian|Mazandar|Khotan|Laki|Parthian|Sogdian", "Iranian", "Indo-European"), (r"Welsh|Irish|Breton|Cornish|Gaulish|Gaelic|Brittonic|Cumbric", "Celtic", "Indo-European"),
        (r"Latgal|Lithuan", "Baltic", "Indo-European"), (r"Armenian|Albanian|Illyrian", "", "Indo-European"), (r"Chinese|Mandarin|Cantonese|Han languages|Tibetic|Tibetan|Rakhine", "", "Sino-Tibetan"), (r"Turk|Oghuz|Tatar|Chagatai", "", "Turkic"), (r"Mongol|Kharchin|Kalmyk", "", "Mongolic"), (r"Tungus", "", "Tungusic"), (r"Tamil", "", "Dravidian"), (r"Khmer|Mon$|Austroas", "", "Austroasiatic"),
        (r"Malay|Kawi|Bugis|Banjar|Dayak|Ma'anyan|Kutai|Banten|Lampung|Cirebon|Cebuano|Bornean|Kalagan|Minang|Tidung|Bulungan|Kerinci|Javan|Sundan", "", "Austronesian"), (r"Thai|Khün|Kra–Dai", "", "Kra–Dai"), (r"Japanese", "", "Japonic"), (r"Korean", "", "Koreanic"), (r"Georgian|Mingrel|^Laz|Zan ", "", "Kartvelian"), (r"Sami|Khanty|Mansi|Selkup|Kven", "", "Uralic"),
        (r"Coptic", "Egyptian", "Afroasiatic"), (r"Berber", "Berber", "Afroasiatic"), (r"Malinke", "Mande", "Niger–Congo"), (r"Mossi", "Gur", "Niger–Congo"), (r"^(Akan|Ga|Asante)", "Kwa", "Niger–Congo"), (r"Chichewa|Kikongo|Sesotho", "Bantu", "Niger–Congo"), (r"Greenlandic$", "", "Inuit–Yupik–Aleut"), (r"Aymar", "", "Aymaran"), (r"Quechua", "", "Quechuan"), (r"Iroq", "", "Iroquoian"), (r"Itza", "", "Mayan"), (r"Songhai", "", "Songhay")]
SCRIPTS = {"Latin", "Cyrillic", "Arabic", "Greek", "Devanagari", "Hebrew", "Armenian", "Georgian", "Hangul", "Chinese", "Hanja", "Kanji", "Tamil", "Telugu", "Kannada", "Malayalam", "Bengali", "Gujarati", "Gurmukhi", "Odia", "Sinhala", "Thai", "Lao", "Khmer", "Burmese", "Tibetan", "Mongolian", "Geʽez", "Ge'ez", "Ethiopic", "Cuneiform", "Egyptian hieroglyphs", "Coptic", "Syriac",
           "Aramaic", "Phoenician", "Brahmi", "Kharosthi", "Runic", "Ogham", "Glagolitic", "Tifinagh", "Javanese", "Balinese", "Baybayin", "Maya", "Linear B", "Old Persian cuneiform", "Pahlavi", "Sogdian", "Old Turkic", "Old Uyghur", "Manchu", "Thaana", "N'Ko", "Vai", "Cherokee syllabary", "Canadian Aboriginal syllabics", "Grantha", "Jawi", "Nastaʿlīq", "Meroitic", "Traditional Chinese", "Simplified Chinese", "kana"}
ROMAN = re.compile(r"^(French|Italian|Hungarian|Polish|Czech|Slovak|German|Spanish|Portuguese|English|Dutch|Danish|Norwegian|Swedish|Finnish|Estonian|Latvian|Lithuanian|Romanian|Turkish|Croatian|Catalan|Vietnamese|Gaj's Latin|Albanian|Icelandic|Irish|Basque|Maltese|Esperanto|Malay|Indonesian|Filipino|Swahili|Hausa|Somali Latin|Romanization.*|Old English Latin)$")

short = lambda t: re.sub(r"\s+", " ", re.sub(r" (?:language|Language)$| \(language\)$", "", html.unescape(t).replace("\xa0", " "))).strip()
info = {}
for r in rows("tongue"):
    e = info.setdefault(short(r["t"]), dict(q=set(), n=0, w=set(), t=r["t"]))
    e["q"].add(last(r["l"]))
    if r.get("n"):
        e["n"] = max(e["n"], int(float(r["n"])))
    if r.get("wLabel") and not re.match(r"Q\d", r["wLabel"]):
        e["w"].add(re.sub(r" (alphabet|script|writing system|characters)$", "", r["wLabel"], flags=re.I))


def family(name):
    if name in HAND_FAMILY:
        return HAND_FAMILY[name]
    up = [x for q in info.get(name, {}).get("q", []) for x in above(q)]
    b = next((x for x in BRANCH if x in up or f"{x} languages" in up), "")
    f = family_of(up) or ""
    f = WIDER.get(f, f)
    f = {"Quechuan and Aymaran": "Quechuan"}.get(f, f)
    if not f or f == "Indo-European" and not b:
        m = next((x for x in SAYS if re.search(x[0], name)), None)
        if m:
            b, f = m[1], m[2]
    if b == "Italic" and not re.search(r"Latin|Oscan|Umbrian|Faliscan", name):
        b = "Romance"
    return ["" if b == f else b, re.sub(r" languages$", "", f)]


tongues, states, dropped = {}, {}, set()


def tongue(title, shown=None):
    name = short(title)
    if title not in KEEP and NOPE.search(title) or title not in KEEP and not (name in info or LIKE.search(title) or name in HANDL["speak"]):
        dropped.add(title)
        return None
    if name not in tongues:
        e = info.get(name, {})
        b, f = family(name)
        tongues[name] = [title if title != name else "", b, f, e.get("n") or 0, sorted({"Latin" if ROMAN.match(w) else w for w in e.get("w", []) if ROMAN.match(w) or w in SCRIPTS})[:3]]
    return name


for wiki, v in everything().items():
    out, seen = [], set()
    for kind, a, b in v:
        n = tongue(a)
        if n and n not in seen:
            seen.add(n)
            out.append([kind, n])
    if out:
        states[wiki] = out[:30]
# Where the article names none, Wikidata may know the official ones
off = defaultdict(list)
for r in rows("official"):
    if not r.get("e") and not re.match(r"Q\d", r["vLabel"]):
        off[last(r["c"])].append(r["vLabel"])
for r in P:
    if r[3] and r[3] not in states and off.get(r[4]):
        names = list(dict.fromkeys(n for x in off[r[4]] if (n := tongue(x))))
        if names:
            states[r[3]] = [["o", n] for n in names[:12]]
ids = {n: i for i, n in enumerate(tongues)}
write_js("languages.js", "languages", dict(tongues=[[n, *v] for n, v in tongues.items()], states={w: [[k, ids[n]] for k, n in v] for w, v in states.items()}))
print(len(states), "states,", len(tongues), "languages,", sum(bool(v[2]) for v in tongues.values()), "with a family")
if "-v" in sys.argv:
    print("dropped:", sorted(dropped)); print("no family:", [n for n, v in tongues.items() if not v[2]][:250])
    for w in ("France", "Ottoman Empire", "Roman Empire", "Mali Empire", "Austria-Hungary", "India", "Inca Empire", "Canada"):
        print(w, [(k, n, tongues[n][1:]) for k, n in states.get(w, [])][:8])
