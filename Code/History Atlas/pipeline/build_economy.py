"""Writes data/economy.js: output, exports, traded goods, money and short accounts
of the economy of each state, with the article each was read from.
Run after fetch_economy.py."""
import math
from collections import Counter, defaultdict
import wikiparse
from wikiparse import *
from fetch_economy import *

wikiparse.NOT_HISTORY = re.compile(r"^(see also|references|notes|external|further|bibliograph|sources|gallery|list of|footnote|citations|data$|statistic|macro-?economic (data|trend|indicator)|main(?: economic)? indicators|culture|religio|flag|name|etymology|geograph|demograph|administrat|politic|government|military|language|art|architecture|rulers|legacy|historiograph|education|sport|law|genealog)", re.I)
END = NOW_YEAR

# ---------- What can be traded ----------
GOODS = """gold|silver|copper|tin|lead|zinc|iron ore|iron|steel|bronze|aluminium:aluminium,aluminum|bauxite|nickel|cobalt|manganese|chromium:chromium,chromite,chrome|uranium|lithium|platinum|mercury|diamonds|gemstones:gemstones,precious stones,gems|rubies|emeralds|jade|amber|pearls|coral|ivory|salt|coal|crude oil:crude oil,crude petroleum,petroleum|oil products:refined petroleum,refined oil,petroleum products,fuel oil,fuels|natural gas|phosphates:phosphates,phosphate|potash|guano|nitrates:nitrates,nitrate,saltpeter,saltpetre|sulphur:sulphur,sulfur|alum|marble|cement|timber:timber,lumber,wood products,wood,logs|teak|sandalwood|brazilwood|ebony|mahogany|paper:paper,wood pulp,pulp|cork|rubber|gum arabic|resin|tar:tar,pitch|palm oil|palm products:palm products,palm kernels|olive oil|peanuts:peanuts,groundnuts,groundnut|soybeans:soybeans,soybean,soy|coconuts:coconuts,coconut oil,copra|cotton|cotton cloth:cotton textiles,cotton cloth,cotton goods,calico,calicoes,muslin|textiles:textiles,textile,cloth,fabrics|clothing:clothing,garments,apparel|wool|woollen cloth:woollen cloth,woolen cloth,woollens,woolens,woollen textiles|silk|linen:linen,flax|jute|hemp|sisal|leather|hides:hides,skins,hides and skins|furs:furs,fur,pelts,beaver|carpets:carpets,rugs|indigo|dyes:dyes,dyestuffs,cochineal,purple dye|spices|pepper:pepper,black pepper|cinnamon|cloves|nutmeg|ginger|cardamom|saffron|vanilla|frankincense|myrrh|incense|camphor|musk|opium|tobacco|tea|coffee|cocoa:cocoa,cacao,cocoa beans|sugar:sugar,sugarcane,sugar cane|rum|wine|beer|grain:grain,cereals,corn and grain|wheat|rice|maize:maize,corn|barley|rye|millet|flour|fruit:fruits,fruit,citrus,citrus fruit|bananas:bananas,banana|dates|raisins|nuts:nuts,cashews,cashew nuts|vegetables|flowers|honey|wax:wax,beeswax|butter|cheese|dairy products:dairy products,dairy,milk|meat:meat,beef,frozen meat,pork|live animals:livestock,live animals,cattle|horses|camels|sheep|fish:fish,seafood,fish products|cod|herring|shrimp|whale oil|pottery:pottery,ceramics|porcelain|glass:glass,glassware|jewellery:jewellery,jewelry|paintings|books|papyrus|weapons:weapons,arms,firearms|ships|machinery:machinery,machines,machine tools|cars:cars,automobiles,motor vehicles,vehicles,passenger cars|aircraft|electronics:electronics,electronic equipment,electrical equipment,consumer electronics|computers|integrated circuits:integrated circuits,semiconductors|telephones|medicines:medicines,pharmaceuticals,pharmaceutical products,packaged medicines|medical equipment:medical equipment,medical devices,medical instruments|chemicals:chemicals,chemical products|fertiliser:fertilizer,fertilizers,fertiliser,fertilisers|plastics|furniture|footwear:footwear,shoes|toys|watches|electricity|obsidian|flint|lapis lazuli|turquoise|feathers|ostrich feathers|kola nuts|enslaved people:slaves,enslaved people,enslaved africans,captives|bullion|coins|tortoiseshell|sea cucumbers:sea cucumber,trepang|pineapples|avocados|tequila|whisky:whisky,whiskey|perfume:perfume,perfumes|cosmetics"""
WORD = {}
for part in GOODS.split("|"):
    name, _, alts = part.partition(":")
    for a in (alts or name).split(","):
        WORD[a] = name
GOOD = re.compile(r"\b(" + "|".join(sorted(map(re.escape, WORD), key=len, reverse=True)) + r")\b(?! (?:age|ages|road|standard|trade route|war|coast|mines?\b.*closed|dynasty|works|workers|islands|horde|bull|ring|company|tax|party|rush|medal|reserves|hoard|coin|crown|statue|curtain|plate|age\b|island|horses\b))", re.I)
SELL = re.compile(r"\b(export(?:s|ed|ing|er|ers|ation)?|traded? in|trading in|traded|sold|selling|shipped|trade of|trade goods|cash crops?|exchanged|main products?|chief products?|trade in)\b", re.I)
BUY = re.compile(r"\b(import(?:s|ed|ing|ation)?|in exchange for|in return for|bought|purchased|brought in)\b", re.I)
PASSIVE = re.compile(r"\b(?:was|were|is|are|being|be)\s(?:\w+\s){0,2}(?:exported|traded|sold|shipped)\b", re.I)


def traded(s, names=()):
    """Goods a sentence says this state sold, not those it bought or others sold to it."""
    who = next((m[1] for m in re.finditer(r"([A-Z][\w-]+)(?:'s|’s|s'|s’)\s", s) if not any(m[1][:5] in n for n in names)), None)
    if who and SELL.search(s) and re.search(re.escape(who) + r".{0,40}\b(export|coal|ship|produc|trade)", s):
        return []
    if any(re.search(rf"\b(?:to|into) (?:the )?{re.escape(n)}", s) for n in names):
        return []
    if not SELL.search(s) or re.search(r"\b(not|never|no longer|banned|prohibit|forbid|forbade|ban on|embargo)\b", s, re.I):
        return []
    marks = sorted([(m.start(), m.end(), 1) for m in SELL.finditer(s)] + [(m.start(), m.end(), 0) for m in BUY.finditer(s)])
    # "traded copper for silk": what follows "for" came in
    for m in re.finditer(r"\b(?:traded|exchanged|sold|selling|trading)\b[^.;]{2,90}?(\bfor\b)(?! (?:the )?(?:market|export|profit|sale|use|cent))", s):
        marks = sorted(marks + [(m.start(1), m.end(1), 0)])
    out = []
    p = PASSIVE.search(s)
    for m in GOOD.finditer(s):
        before = [k for k in marks if k[0] < m.start()]
        ok = before[-1][2] if before else bool(p)
        if ok and WORD[m[1].lower()] not in out:
            out.append(WORD[m[1].lower()])
    return out


# ---------- Reading fact boxes ----------
def field(body, key):
    m = re.search(rf"^[ \t]*\|[ \t]*(?:{key})[ \t]*=[ \t]*(.*(?:\n(?![ \t]*\|[ \t]*[\w \-]+=|\}}\}}[ \t]*$|\n\n).*){{0,60}})", body[:60000], re.M | re.I)
    return m[1] if m else ""


def clean(v):
    v = re.sub(r"<ref[^>/]*/>|<ref.*?</ref>|<!--.*?-->", "", v, flags=re.S)
    v = re.sub(r"\{\{(?:efn|refn|sfn|cite|cn|citation|increase\w*|decrease\w*|steady\w*|profit|loss|flag(?:icon)?\|[^{}]*|flagdeco[^{}]*|citation needed)[^{}]*\}\}", lambda m: " " + (re.search(r"flag(?!icon|deco)\|([^|}]+)", m[0], re.I) or ["", ""])[1] + " ", v, flags=re.I)
    v = re.sub(r"\{\{(?:flagcountry|flagu|flagg|flag country|country)\|([^|}]+)[^}]*\}\}", r"\1", v, flags=re.I)
    v = re.sub(r"\{\{(?:abbr|nowrap|small|nobr)\|([^|}]*)[^}]*\}\}", r"\1", v, flags=re.I)
    v = re.sub(r"\{\{color\|[^|}]*\|([^}]*)\}\}", r"\1", v, flags=re.I)
    v = re.sub(r"\[\[(?:File|Image):[^\]]*\]\]", "", v)
    v = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", v)
    return v.replace("&nbsp;", " ").replace("&amp;", "&").replace("&thinsp;", " ").replace("\xa0", " ").replace("'''", "").replace("''", "")


def items(v):
    v = clean(v)
    v = re.sub(r"\{\{\s*(?:plainlist|unbulleted list|ubl|ublist|hlist|flatlist|collapsible list|tree list|bulleted list)[^|\n*]*", "\n", v, flags=re.I)
    v = re.sub(r"\{\{[^{}]*\}\}", "", v).replace("}}", "").replace("{{", "")
    out = []
    for x in re.split(r"\n\s*\*+|\n|<br\s*/?>|\||;", v):
        x = re.sub(r"<[^>]+>|\s+", " ", x).strip(" ,.*")
        if x and not re.match(r"^(\w+\s*=|title|class|style)", x):
            out.append(x)
    return out


NUM = {"trillion": 1e12, "billion": 1e9, "bn": 1e9, "million": 1e6, "thousand": 1e3}


def amount(v):
    """The first sum in US dollars with its year."""
    v = re.sub(r"<[^>]+>", " ", clean(v))
    m = re.search(r"(?:US|USD)?\s?\$\s?([\d.,]+)\s*(trillion|billion|million|bn)", v, re.I) or re.search(r"([\d.,]+)\s*(trillion|billion|million)\s*(?:US dollars|USD)", v, re.I)
    if not m:
        return None
    y = re.search(r"\b(1[89]\d\d|20[012]\d)\b", v[m.end():m.end() + 160])
    try:
        return [int(y[1]) if y else None, float(f"{float(m[1].replace(',', '')) * NUM[m[2].lower()]:.4g}")]
    except ValueError:
        return None


CATEGORY = re.compile(r"^(\(|\d{4}|see |note|total|as of|source|est|other|goods|n/a|none|unknown|main|\W*$)|\b(est\.|estimate|partners?\b)", re.I)


def goods_list(v):
    out = []
    for x in items(v):
        for y in re.split(r",\s*(?![^()]*\))(?:and )?|\s+and\s+(?=[a-z ]+$)", x):
            y = re.sub(r"\([^)]*\)|^[$€£]?\s?[\d.,]+\s?(?:bn|billion|million|m|%)\s|\b\d[\d.,]*\s?%.*|:\s*$|:?\s*\$.*|^\W+", "", y).strip(" ,.:–-")
            if 2 < len(y) < 42 and not CATEGORY.search(y) and not re.search(r"variety|communit|^(?:and|or|also|including) ", y, re.I) and not re.search(r"\d{4}", y):
                y = y if re.match(r"[A-Z]{2}", y) else y[0].lower() + y[1:]
                if y not in out:
                    out.append(y)
    return out[:10]


def partners(v):
    """[[name, share]], largest first as given."""
    v = re.sub(r"<[^>]+>", " ", " ; ".join(items(v)))
    out = []
    for m in re.finditer(r"([A-Z][A-Za-zÀ-ÿ.'’ \-]{1,34}?)\s*(?:[:(–-]\s*)?\(?(?:\+|~)?(\d{1,3}(?:\.\d+)?)\s?%", v):
        n = re.sub(r"^(?:The|and|flag)\s", "", m[1].strip(" -–:"))
        if n and not CATEGORY.search(n) and n not in [o[0] for o in out]:
            out.append([n, float(m[2])])
    y = re.search(r"\b(1[89]\d\d|20[012]\d)\b", v)
    return out[:6], int(y[1]) if y else None


# ---------- Yearly tables ----------
COLS = [("each", r"per capita.*nominal|nominal.*per capita"), ("eachp", r"per capita.*ppp|ppp.*per capita"), ("eachp", r"per capita"), ("gdp", r"^gdp.*nominal|nominal"), ("gdpp", r"^gdp.*ppp"), ("growth", r"growth"), ("prices", r"inflation"), ("jobless", r"unemploy"), ("debt", r"debt")]


def yearly(body):
    out = defaultdict(dict)
    for tab in re.findall(r"\{\|.*?\n\|\}", body, re.S):
        if len(re.findall(r"\b(?:19[5-9]\d|20[012]\d)\b", tab)) < 12 or "GDP" not in tab:
            continue
        rows_ = re.split(r"\n\|-[^\n]*", tab)
        flat = lambda c: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", clean(c))).strip()
        split = lambda r, ch: [c for c in re.split(rf"\n\s*[{ch}]|{re.escape('!!')}|\|\|", "\n" + r) if c.strip()]
        head = None
        for r in rows_:
            cs = [flat(re.sub(r"^[^|\[{]*\|(?!\|)", "", c)) for c in split(r, "!|")]
            if not head:
                # The heading may share its row with the table's own line
                cs = [c for c in cs if not re.match(r"^(\||class=|\{)", c)]
                if len(cs) > 3 and re.match(r"^year", cs[0], re.I):
                    head = []
                    for c in cs[1:]:
                        k = next((k for k, p in COLS if re.search(p, c, re.I)), None)
                        head.append((k, 1e6 if re.search(r"\b(m|mn|mil|million)", c, re.I) else 1e9) if k else None)
                continue
            m = re.match(r"^(19[5-9]\d|20[012]\d)\b", cs[0]) if cs else None
            if not m or int(m[1]) > END - 1:
                continue
            for h, c in zip(head, cs[1:]):
                n = re.search(r"[−–-]?\s?\d[\d,]*\.?\d*", c)
                if not h or not n or len(cs) - 1 > len(head):
                    continue
                v = float(re.sub(r"[,\s]", "", n[0]).replace("−", "-").replace("–", "-"))
                if h[0] in ("gdp", "gdpp"):
                    v *= h[1]
                out[h[0]].setdefault(int(m[1]), v)
        if out:
            break
    return {k: sorted([y, float(f"{v:.4g}")] for y, v in d.items()) for k, d in out.items()}


# ---------- Articles ----------
BAD = re.compile(r"\{\{|\}\}|\||\[\[|^\W*$|thumb|px\b")


MODERN = re.compile(r"overview|history|export|import|trade|agricult|farm|industr|manufactur|mining|mineral|oil|gas|energy|growth|recession|crisis|reform|present|service|tourism|resource|econom|boom|miracle|liberali|transition|\d{4}|fish|forest", re.I)


def accounts(body, lo, hi, src, limit=380, most=12):
    out = []
    for c in chapters(body, False, lo, hi, limit)[0]:
        if c["b"] - c["a"] > 400 or BAD.search(c["x"]) or (c["a"] >= 1975 and not MODERN.search(c["h"])):
            continue
        if c["b"] - c["a"] < 6:
            c["a"], c["b"] = c["a"] - 3, c["b"] + 3
        out.append(dict(a=c["a"], b=min(c["b"], hi), h=re.sub(r"\s+", " ", c["h"]), x=c["x"].strip(), src=src))
    # The shortest periods say most about one year
    out.sort(key=lambda c: (c["a"], c["b"]))
    return out[:most] if len(out) <= most else [out[int(i * len(out) / most)] for i in range(most)]


def section(body):
    """The part of a state's own article on its economy, as plain sentences."""
    t = prepare(body)
    secs, on, level, text_ = sections(t), False, 9, []
    for lv, head, b in secs:
        if on and lv <= level:
            on = False
        if not on and re.match(r"^(econom|trade\b|commerce|.*\beconomy\b|agriculture and|foreign trade|industry)", head, re.I) and not re.search(r"crisis|reform", head, re.I):
            on, level = True, lv
        if not on:
            continue
        b, _ = take_files(b)
        b = re.sub(r"^\{\|.*?^\|\}", "", b, flags=re.M | re.S)
        for p in re.split(r"\n\s*\n|\n(?=[^\w])", strip_templates(b)):
            if not re.match(r"^\s*[*#:;|!{}=]", p):
                x, _ = plain(p)
                if len(x) > 60:
                    text_.append(x.replace("\n", " "))
    return text_


def said_goods(texts, a, b, src, names=()):
    """Goods named as sold, by how often, with the sentence that names most of them."""
    n, best = Counter(), ("", [])
    for t in texts:
        for s in sentences(t):
            g = traded(s, names)
            n.update(g)
            if len(g) > len(best[1]):
                best = (s, g)
    if sum(n.values()) < 2:
        return None
    first = {g: i for i, g in enumerate(dict.fromkeys(best[1] + [g for g, _ in n.most_common()]))}
    out = sorted(n, key=lambda g: (-n[g], first[g]))
    return dict(a=a, b=b, list=out[:8], src=src, x=best[0] if len(best[0]) < 320 and re.match(r"[A-Z]", best[0]) else "")


norm = lambda t: re.sub(r"[^a-z0-9]+", " ", re.sub(r"\(.*?\)", "", t.lower()).replace("the ", "")).strip()


def main():
    pages = {}
    for asked, title, body in db.execute("select asked, title, body from page where body is not null and (asked like 'Econom%' or asked like 'Trade %' or asked like 'Foreign trade%' or asked like 'List of exports%')"):
        if re.match(r"(?:Economy|Economic history|Foreign trade|Trade|List of exports|Economics)\b", title or ""):
            pages.setdefault(title, set()).add(asked)
    by = defaultdict(list)
    for title, asked in pages.items():
        for t in asked | {title}:
            m = re.match(r"(?:Economy|Economic history|Foreign trade|Trade|List of exports)\s(?:of|in)\s(.+)", t)
            if m:
                stem = re.split(r"\s(?:before|since|from|after|under|during)\s", m[1])[0]
                if title not in by[norm(stem)]:
                    by[norm(stem)].append(title)
    print(len(pages), "economy articles,", len(by), "places")

    figures = defaultdict(lambda: defaultdict(dict))
    coins = defaultdict(list)
    for key, body in db.execute("select key, body from fact where key like 'eco:%'"):
        kind = key.split(":")[1]
        for r in json.loads(body):
            q = last(r["x"])
            if kind == "money":
                yr = lambda t: int(re.match(r"-?\d+", t)[0]) if t and re.match(r"-?\d+", t) else None
                if not re.match(r"Q\d+$", r["mLabel"]):
                    coins[q].append([r["mLabel"], yr(r.get("a")), yr(r.get("b"))])
            else:
                try:
                    y, v = int(r["t"][:4]), float(r["v"])
                except ValueError:
                    continue
                figures[q][kind].setdefault(y, v)

    out, seen, count = {}, set(), Counter()
    for i, p in enumerate(P):
        name, wiki, qid = p[0], p[3], p[4]
        key = wiki or name
        if i not in life and i not in TODAY or key in seen:
            continue
        seen.add(key)
        mine = [j for j, q in enumerate(P) if (q[3] or q[0]) == key and j in life]
        lo = min((life[j][0] for j in mine), default=1950 * 12) // 12
        hi = max((life[j][1] for j in mine), default=FOREVER) // 12
        today = any(j in TODAY for j in mine) or i in TODAY
        e = dict(goods=[], trade=[], said=[])
        names = {re.sub(r"^The |^(?:Kingdom|Empire|Republic|Sultanate|Duchy) of (?:the )?|\s(?:Empire|Kingdom|dynasty|Dynasty|Caliphate|Sultanate|Republic)$|\s\(.*\)$", "", n) for n in (name, wiki or name)}
        row = wiki and db.execute("select body from page where asked=? or title=? limit 1", (wiki, wiki)).fetchone()
        own = text(row[0]) if row and row[0] else ""

        # Articles on its economy, by name or because its own article points there
        arts = []
        for n in dict.fromkeys([norm(wiki or ""), norm(name)]):
            arts += [t for t in by.get(n, []) if t not in arts]
        for t in TOPIC.findall(own):
            t = t.strip().replace("_", " ")
            t = t[0].upper() + t[1:]
            t = next((k for k, a in pages.items() if t in a), None)
            if t and t not in arts and len(arts) < 5 and (hi - lo < 700 or today) and not today:
                arts.append(t)

        for t in arts:
            body = text(db.execute("select body from page where title=? and body is not null limit 1", (t,)).fetchone()[0])
            # An article on another place only lends its account of the years in common
            same = t in by.get(norm(wiki or ""), []) or t in by.get(norm(name), [])
            if same and re.search(r"\{\{\s*Infobox[ _]economy", body[:30000], re.I):
                head = body[:60000]
                sells, (to, ty) = amount(field(head, "exports")), partners(field(head, "export-partners"))
                buys, (fro, fy) = amount(field(head, "imports")), partners(field(head, "import-partners"))
                g, ig, ind = goods_list(field(head, "export-goods")), goods_list(field(head, "import-goods")), goods_list(field(head, "industries"))
                sec = [[m[0].strip().lower(), float(m[1])] for m in re.findall(r"(Agriculture|Industry|Services?|Manufacturing|Construction)\s*[:(]?\s*\(?(\d{1,2}(?:\.\d+)?)\s?%", " ; ".join(items(field(head, "sectors"))), re.I)][:3]
                y = (sells and sells[0]) or ty or fy or (hi if not today else 2020)
                a, b = (max(lo, y - 20), END) if today else (lo, hi)
                if y > hi + 3:
                    continue
                tr = dict(a=a, b=b, y=y, src=t)
                for k, v in (("sells", sells and sells[1]), ("buys", buys and buys[1]), ("to", to), ("from", fro), ("in", ig), ("work", ind), ("sec", sec)):
                    if v:
                        tr[k] = v
                if len(tr) > 4 or g:
                    e["trade"].append(tr)
                if g:
                    e["goods"].append(dict(a=a, b=b, y=y, list=g[:8], src=t))
            for k, v in (yearly(body) if same else {}).items():
                v = [r for r in v if lo - 1 <= r[0] <= hi + 1]
                if v:
                    e.setdefault(k, v)
                e.setdefault("table", t)
            acc = accounts(body, lo if not today else max(-3000, lo - 600), hi if not today else END, t)
            e["said"] += acc
            # Goods by period, from the longer account of each section
            full = chapters(body, False, -3000, END, 4000)[0]
            for c in full:
                if c["b"] - c["a"] <= 250 and c["b"] < (1990 if today else 9999) and c["b"] >= (-3000 if today else lo) and c["a"] <= hi and (same or c["b"] <= hi + 10):
                    g = said_goods([c["x"]], c["a"] - (8 if c["b"] - c["a"] < 6 else 0), c["b"] + (8 if c["b"] - c["a"] < 6 else 0), t, names)
                    if g and len(g["list"]) > 1:
                        e["goods"].append(g)

        sec = section(own) if own else []
        if sec:
            a, b = (1990, END) if today else (lo, hi)
            g = None if today and e["goods"] else said_goods(sec, a, b, wiki, names)
            if g:
                e["goods"].append(g)
            x, n = "", 0
            for s in (s for t in sec for s in sentences(t)):
                if len(x) + len(s) > 560:
                    break
                x += (" " if x else "") + s
            if x and not BAD.search(x):
                e["said"].append(dict(a=a, b=b, h="", x=x, src=wiki))
        elif own and not today and not e["goods"]:
            # No part on the economy: sentences anywhere in the article may name what was sold
            ps = [x for _, _, b in sections(prepare(own)) for x in [plain(strip_templates(take_files(b)[0]))[0]] if len(x) > 60]
            g = said_goods(ps, lo, hi, wiki, names)
            if g and len(g["list"]) > 1:
                e["goods"].append(g)

        f = figures.get(qid, {})
        # Tables in another currency, or with a slipped column, give themselves away
        mid = lambda v: sorted(v)[len(v) // 2] if v else None
        for k, other, wd in (("gdp", "gdpp", "gdp"), ("each", "eachp", "gdppc")):
            t, o = dict(e.get(k, [])), dict(e.get(other, []))
            r, w = mid([t[y] / o[y] for y in t if o.get(y)]), mid([t[y] / v for y, v in f.get(wd, {}).items() if t.get(y) and v])
            if t and (w and not 0.5 < w < 2 or r and not 0.1 < r < 2.2 and not (w and 0.5 < w < 2)):
                print("  dropped", k, "of", key, "against its other column", r and round(r, 2), "against Wikidata", w and round(w, 2))
                e.pop(k)
        for k in ("gdp", "each", "gdpp", "eachp"):
            v = e.get(k)
            if v and len(v) > 4:
                # One mistyped year
                near = lambda i: mid([r[1] for r in v[max(0, i - 3):i] + v[i + 1:i + 4]])
                v = e[k] = [r for i, r in enumerate(v) if 0.35 < r[1] / (near(i) or 1) < 2.9]
            if v and any(b[0] - a[0] == 1 and a[1] > 0 and not 0.22 < b[1] / a[1] < 4.5 for a, b in zip(v, v[1:])):
                print("  dropped", k, "of", key, "for a jump")
                e.pop(k)
        for k, src in (("gdp", "gdp"), ("hdi", "hdi"), ("jobless", "jobless"), ("each", "gdppc"), ("prices", "inflation")):
            have = {y: v for y, v in e.get(k, [])}
            for y, v in f.get(src, {}).items():
                if y not in have and lo - 1 <= y <= min(hi, END) + 1 and (k != "prices" or abs(v) < 1e5):
                    have[y] = float(f"{v:.4g}")
            if have:
                e[k] = sorted([y, v] for y, v in have.items())
        # Output per person where only the total is given
        if e.get("gdp"):
            path = DATA / "history" / f"{qid}.js"
            pop = re.search(r'"pop":(\[\[.*?\]\])', path.read_text("utf8")) if path.exists() else None
            pop = json.loads(pop[1]) if pop else []
            have = {y: v for y, v in e.get("each", [])}
            for y, v in e["gdp"]:
                n = min(pop, key=lambda r: abs(r[0] - y), default=None)
                if y not in have and n and abs(n[0] - y) <= 1 and n[1] > 1000:
                    have[y] = float(f"{v / n[1]:.3g}")
            if have:
                e["each"] = sorted([y, v] for y, v in have.items())

        money = [c for c in coins.get(qid, [])]
        box = [x for x in items(field(own, r"currency")) if 2 < len(x) < 60] if own else []
        box = [re.sub(r"\s*\([^)]*\)", "", x).strip() for x in box][:3]
        if today:
            money = [c for c in money if c[1] is not None or c[2] is not None] + [[x, 2002 if re.search('euro', x, re.I) else 1995, None] for x in box if not any(norm(x).split()[-1:] == norm(c[0]).split()[-1:] for c in money if c[2] is None and c[1] is not None)]
        elif box:
            money = [[x, None, None] for x in box]
        money = [[m[0][0].upper() + m[0][1:], m[1], m[2]] for m in money if m[0] and not re.search(r"[{}|=<>]|^(none|see|barter$|idp$|various|unknown|n/a)", m[0], re.I)]
        if money:
            e["money"] = money[:14]
        e.pop('gdpp', None)
        e = {k: v for k, v in e.items() if v}
        if e:
            out[key] = e
            count.update(list(e))
            count["all"] += 1
    print(dict(count))
    write_js("economy.js", "economy", dict(states=out))


if __name__ == "__main__":
    main()
