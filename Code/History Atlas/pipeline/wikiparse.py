"""Turn Wikipedia source text into plain chapters and dated events."""
import html, re

DROP_TAGS = re.compile(r"<(ref|gallery|math|timeline|score|style|syntaxhighlight|imagemap)\b[^>/]*>.*?</\1\s*>", re.S | re.I)
KEEP1 = {"nowrap", "nobr", "small", "em", "strong", "ill", "interlanguage link", "illm", "abbr", "flag", "flagcountry", "flagu", "flagdeco", "no italic", "noitalic",
         "nihongo", "nihongo2", "linktext", "not a typo", "sic", "start date", "oldstyledate", "old style date", "death year", "awrap", "ship", "lower", "okina", "vanchor", "tooltip", "country", "army", "navy", "wikt-lang"}
LAST = {"lang", "transl", "transliteration", "translit", "langx", "script", "zh", "nastaliq", "cite quote", "font", "color", "visible anchor", "respell"}


def template(body):
    parts = [p.strip() for p in re.split(r"\|(?![^\[]*\]\])", body)]
    name = parts[0].lower().replace("_", " ").strip()
    args = [p for p in parts[1:] if not re.match(r"^[\w\- ]+=", p)]
    if name in ("convert", "cvt") and len(args) > 1:
        unit = args[1] if args[1] not in ("-", "to", "and", "–") else (args[3] if len(args) > 3 else "")
        unit = {"km2": "km²", "sqkm": "km²", "sqmi": "square miles", "mi": "miles", "ha": "hectares", "ft": "feet", "m": "metres"}.get(unit, unit)
        return f"{args[0]}{'–' + args[2] if len(args) > 3 and args[1] in ('-', 'to', 'and', '–') else ''} {unit}"
    if name in ("circa", "c.", "ca.", "ca", "approx"):
        return "c. " + "–".join(args[:2])
    if name in ("reign", "r.", "floruit", "fl.", "born-in", "died-in", "lived"):
        return {"reign": "r. ", "r.": "r. "}.get(name, "") + "–".join(args[:2])
    if name in ("bce", "bc", "ce", "ad") and args:
        return f"{args[0]} {name.upper()}"
    if name in ("snd", "spnd", "spaced ndash", "ndash", "–", "dash", "mdash", "spaced mdash"):
        return " – "
    if name in ("nbsp", "sp", "space", "thinsp"):
        return " "
    if name in ("'", "apostrophe", "`s", "'s"):
        return "'" + ("s" if "s" in name else "")
    if name in ("hms", "sms", "uss", "ss", "hmas", "hmcs", "ins", "rms") and args:
        return f"{name.upper()} {args[0]}"
    if name in ("us$", "usd", "gbp", "£", "euro", "€", "inr", "us dollar") and args:
        return {"gbp": "£", "£": "£", "euro": "€", "€": "€", "inr": "₹"}.get(name, "$") + args[0]
    if name in ("formatnum", "val", "nts", "number") or name.startswith("formatnum:"):
        return name.split(":")[-1] if ":" in name else (args[0] if args else "")
    if name in LAST:
        return args[-1] if args else ""
    if name in KEEP1:
        return args[0] if args else ""
    return ""


def strip_templates(t):
    for _ in range(12):
        n = re.sub(r"\{\{([^{}]*)\}\}", lambda m: template(m[1]), t)
        if n == t:
            break
        t = n
    return re.sub(r"\{\{.*?(\}\}|$)", "", t, flags=re.S) if "{{" in t and t.count("{{") < 3 else t


def prepare(t):
    t = re.sub(r"<!--.*?-->", "", t, flags=re.S)
    t = re.sub(r"<ref\b[^>]*/\s*>", "", t, flags=re.I)
    return DROP_TAGS.sub("", t)


def take_files(t):
    """Remove [[File:…]] blocks, however nested, and return them."""
    files, out, i = [], [], 0
    for m in iter(lambda: re.compile(r"\[\[\s*(?:File|Image)\s*:", re.I).search(t, i), None):
        out.append(t[i:m.start()])
        j, depth = m.end(), 1
        while j < len(t) and depth:
            if t.startswith("[[", j): depth, j = depth + 1, j + 2
            elif t.startswith("]]", j): depth, j = depth - 1, j + 2
            else: j += 1
        body = t[m.end():j - 2]
        parts = re.split(r"\|(?![^\[]*\]\])", body)
        files.append((parts[0].strip().replace("_", " "), parts[-1] if len(parts) > 1 else ""))
        i = j
    out.append(t[i:])
    return "".join(out), files


SKIP_LINK = re.compile(r"^(:?Category|File|Image|Wikt|wikt|Help|Template|Wikipedia|s|d|Special|Portal)\s*:|^\d{1,4}s?( BCE?| AD)?$|^(January|February|March|April|May|June|July|August|September|October|November|December)( \d+)?$|^\d{4} in |century|^List of|^Timeline|^AD$|^Common Era|millennium", re.I)


def plain(t):
    """Readable text and the articles it links to, in order."""
    t, _ = take_files(t)
    t = strip_templates(t)
    links = []

    def link(m):
        target, _, label = m[1].partition("|")
        target = target.split("#")[0].strip().replace("_", " ").lstrip(":")
        if not target:
            return label or ""
        if not SKIP_LINK.search(target) and target not in links:
            links.append(target[0].upper() + target[1:])
        return label.split("|")[-1] if label else m[1].split("#")[0]
    t = re.sub(r"\[\[([^\[\]]*)\]\]", link, t)
    t = re.sub(r"\[https?://\S+\s+([^\]]*)\]", r"\1", t)
    t = re.sub(r"\[?https?://\S+\]?", "", t)
    t = re.sub(r"<br\s*/?>", " ", t, flags=re.I)
    t = re.sub(r"<[^<>]+>", "", t)
    t = html.unescape(t.replace("'''''", "").replace("'''", "").replace("''", ""))
    t = re.sub(r"__[A-Z]+__", "", t)
    t = re.sub(r"\(\s*[;,:]*\s*", "(", t)
    t = re.sub(r"\s*[;,]?\s*\)", ")", t)
    t = t.replace("()", "")
    t = re.sub(r"[ \t\u00a0\u2009]+", " ", t)
    t = re.sub(r" +([,.;:)])", r"\1", t)
    return t.strip(), links


# ---------- Dates ----------
MONTHS = {m: i + 1 for i, m in enumerate("january february march april may june july august september october november december".split())}
MON = "|".join(m.capitalize() for m in MONTHS) + "|" + "|".join(m[:3].capitalize() for m in MONTHS)
YEAR = re.compile(r"^\W*(?:(?:c\.?|ca\.?|circa|about|around|by|after|before|early|late|mid|AD|CE|in|from|the)[\s\-]*)*(\d{1,3}(?:,\d{3})|\d{1,4})(s)?(?:\s*(BCE?|B\.C\.(?:E\.)?|CE|AD))?(?:\s*(?:[–—/−-]|to|until)+\s*(?:c\.\s*)?(\d{1,4}|present|today)s?(?:\s*(BCE?|B\.C\.(?:E\.)?|CE|AD))?)?", re.I)
CENT = re.compile(r"(\d{1,2})(?:st|nd|rd|th)[\s\-]+(century|millennium)(?:\s*(BCE?))?", re.I)


def year_of(text, bc=False):
    """(first year, last year, end of match) from text that starts with a year."""
    m = YEAR.match(text)
    if not m:
        return None
    if re.match(rf"\s*(st|nd|rd|th|%|km|million|people|years|\.\d|(?:\s*[–-]\s*\d+)?\s*(?:{MON})\b)", text[m.end():]):
        return None
    a = int(m[1].replace(",", ""))
    era, era2 = (m[3] or "").upper().replace(".", ""), (m[5] or "").upper().replace(".", "")
    neg = era.startswith("B") or (not era and era2.startswith("B")) or (bc and not era and not era2)
    b = None
    if m[4] and m[4].isdigit():
        b = int(m[4])
        if b < a and len(m[4]) < len(m[1]) and not neg:
            b = int(str(a)[:max(0, len(str(a)) - len(m[4]))] + m[4])
        b = -b if neg and era2 not in ("CE", "AD") else b
    a = -a if neg else a
    if a == 0 or abs(a) > 12000 or (a > 2026):
        return None
    if b is not None and (b < a or b > 2027):
        b = None
    return a, b if b is not None else a, m.end()


def month_day(text):
    m = re.search(rf"\b(?:(\d{{1,2}})(?:\s*[–-]\s*\d{{1,2}})?\s+)?({MON})\b\.?(?:\s+(\d{{1,2}})\b)?", text)
    if not m:
        return None, None
    d = int(m[1] or m[3] or 0)
    return next(v for k, v in MONTHS.items() if k.startswith(m[2].lower()[:3])), d if 0 < d < 32 else None


def spoken_years(text):
    """Years a piece of prose talks about."""
    out = []
    for m in re.finditer(r"\b(\d{1,4})(?:\s*[–-]\s*(\d{1,4}))?\s*(BCE?)\b|\b(1\d{3}|20[012]\d)\b|\b(?:in|by|until|from|since|between|AD|and|to|of|around|c\.) (\d{3})\b(?! (?:men|people|km|ships|soldiers|years|miles|of|members|days|metres))", text):
        if m[3]:
            out += [-int(m[1])] + ([-int(m[2])] if m[2] else [])
        else:
            out.append(int(m[4] or m[5]))
    for m in CENT.finditer(text):
        if m[2].lower() == "century":
            n = int(m[1])
            out.append(-(n * 100 - 50) if m[3] else n * 100 - 50)
    return [y for y in out if -5000 < y <= 2026 and y]


def heading_range(h):
    m = re.search(r"\(?((?:c\. ?)?\d{1,4}(?: ?BCE?)?s?) ?(?:[–—-]|to) ?(\d{1,4}|present|today)s?( ?BCE?)?", h)
    if m:
        r = year_of(m[0].strip("("))
        if r:
            return r[0], (2026 if m[2] in ("present", "today") else r[1])
    c = CENT.findall(h)
    if c and c[0][1].lower() == "century":
        span = lambda n, bc: (-n * 100, -n * 100 + 99) if bc else (n * 100 - 99, n * 100)
        return span(int(c[0][0]), c[0][2] or c[-1][2])[0], span(int(c[-1][0]), c[-1][2])[1]
    m = re.search(r"\b(\d{4})s?\b(?:.*\b(?:present|today|onwards?)\b)?", h)
    if m and 1000 < int(m[1]) <= 2026:
        a = int(m[1])
        return a, (2026 if re.search("present|today|onward", h) else a + 9 if m[0].endswith("s") else a)


def sections(t):
    """[(level, heading, body)] with the lead first."""
    out, pos, level, head = [], 0, 1, ""
    for m in re.finditer(r"^(={2,5})\s*(.+?)\s*\1[ \t]*$", t, re.M):
        out.append((level, head, t[pos:m.start()]))
        pos, level, head = m.end(), len(m[1]), plain(m[2])[0]
    out.append((level, head, t[pos:]))
    return out


# ---------- Events ----------
def tidy_event(text):
    text = re.sub(r"^[\s:–—\-•*|,.;]+", "", text).strip()
    text = re.sub(r"\s*\n\s*", " ", text)
    if len(text) < 12:
        return None
    return text[0].upper() + text[1:] + ("" if text[-1] in ".!?…”\")" else ".")


def cells(row):
    row = re.sub(r"^\|[-+].*$", "", row, flags=re.M)
    out = []
    for part in re.split(r"(?:^|\n)\s*[|!]|\|\|", "\n" + row):
        # A cell may start with attributes: style="…" | text
        m = re.match(r'^(?:\s*[\w\-]+\s*=\s*(?:"[^"]*"|\S+))+\s*\|(?!\|)', part)
        out.append(part[m.end():] if m else part)
    return out[1:]


BAD_SECTION = re.compile(r"^(see also|references?|notes?|further reading|external links|bibliography|sources|births?|deaths?|sports?|film|television|music|literature|arts? (and|&)|awards|incumbents|footnotes|citations|holidays|media|entertainment|popular culture|gallery|works|politics and government$)", re.I)


def events(t, year=None):
    """Dated events in a timeline article, or in the page of one year."""
    t = prepare(t)
    out, stack = [], {}
    for level, head, body in sections(t):
        stack = {k: v for k, v in stack.items() if k < level}
        stack[level] = head
        if any(BAD_SECTION.match(h) for h in stack.values()):
            continue
        path = " ".join(stack.values())
        bc = bool(re.search(r"\bBCE?\b", path)) and not re.search(r"\b(AD|CE)\b", path)
        now = None if year is None else (year, year)
        hy = year_of(head, bc) if head and year is None else None
        if hy and re.fullmatch(r"\W*(c\. )?\d{1,4}\s*(BCE?|AD|CE)?\W*", head):
            now = hy[:2]
        hm = month_day(head)[0] if year is not None else None
        body, _ = take_files(body)
        tables = re.findall(r"^\{\|.*?^\|\}", body, re.M | re.S)
        rest = re.sub(r"^\{\|.*?^\|\}", "", body, flags=re.M | re.S)
        for tab in tables:
            cur, last_date = now, ""
            for row in re.split(r"^\|-.*$", tab, flags=re.M)[1:]:
                cs = cells(row)
                if not cs:
                    continue
                txt = [plain(c) for c in cs]
                y = year_of(txt[0][0], bc) if txt[0][0] else None
                if y and cur and 0 < y[0] < 32 and cur[0] > 60:
                    y = None                     # a day of the month, not a year
                if y and len(txt[0][0]) < 45:
                    cur = y[:2]
                if not cur or len(txt) < 1:
                    continue
                best = max(range(len(txt)), key=lambda i: len(txt[i][0]))
                if best == 0 and y:
                    continue
                date = next((c for c, _ in txt[:best] if month_day(c)[0] and len(c) < 40), "")
                e = tidy_event(txt[best][0])
                if e:
                    mo, d = month_day(date)
                    out.append(dict(y=cur[0], b=cur[1], m=mo, d=d, x=e, l=txt[best][1]))
        for line in rest.split("\n"):
            m = re.match(r"^([*#:;]+)\s*(.*)$", line)
            if not m:
                # "'''1066''' – …" without a bullet
                if not re.match(r"^'*\s*(\[\[)?(c\. ?)?\d{1,4}\b", line):
                    continue
                txt, links = plain(line)
            else:
                txt, links = plain(m[2])
            if not txt:
                continue
            y = year_of(txt, bc) if year is None else None
            if y and now and 0 < y[0] < 32 and now[0] > 60:
                y = None
            mo = d = None
            if y and re.match(r"\s*(BCE?|AD|CE)?\s*[:–—,.\-)(]|\s*$|\s+[A-Z(]", txt[y[2]:]):
                rest_txt = txt[y[2]:]
                if not rest_txt.strip(" :–—-,."):
                    now = y[:2]
                    continue
                when = y[:2]
                if len(m[1]) == 1 if m else True:
                    now = when if not rest_txt.strip() else now
            elif now:
                when, rest_txt = now, txt
            else:
                continue
            dm = re.match(rf"^\W*((?:\d{{1,2}}(?:\s*[–-]\s*\d{{1,2}})?\s+)?(?:{MON})\b\.?(?:\s+\d{{1,2}}\b)?)(?:\s*[–-]\s*(?:\d{{1,2}}\s+)?(?:(?:{MON})\b)?(?:\s*\d{{1,2}}\b)?)?\s*[:–—,\-]", rest_txt)
            if dm:
                mo, d = month_day(dm[1])
                rest_txt = rest_txt[dm.end():]
            e = tidy_event(rest_txt)
            if e:
                out.append(dict(y=when[0], b=when[1], m=mo or hm, d=d, x=e, l=links))
    big = sorted(e["y"] for e in out)
    if big and big[len(big) // 2] > 300:         # stray day numbers read as years
        out = [e for e in out if not 0 < e["y"] < 32 or e["x"][:1].islower()]
    return out


ABBR = re.compile(r"(?:\b[A-Z]|\b(?:St|Dr|Mr|Mrs|Gen|Col|Lt|Capt|Sgt|Maj|Adm|Gov|Sen|Prof|Jr|Sr|vs|c|ca|r|d|b|fl|No|Vol|Mt|Ft|lit|approx|etc|e\.g|i\.e))\.$")


def sentences(p):
    out = []
    for s in re.split("(?<=[.!?])\\s+(?=[A-Z\u201c\"])|(?<=[.!?][\"\u201d)])\\s+(?=[A-Z\u201c\"])", p):
        if out and ABBR.search(out[-1]):
            out[-1] += " " + s
        else:
            out.append(s)
    return out


def prose_events(text_links, lo, hi):
    """Sentences of prose that say what happened in a given year."""
    out = []
    for para, links in text_links:
        for s in sentences(para):
            m = re.match(rf"^(?:In|On|By|During|Around|After|Since|From|Early in|Late in|At the end of)\s(?:the\s(?:year|spring|summer|autumn|winter|fall)\s(?:of\s)?)?(?:early\s|late\s|mid-)?(?:(?:\d{{1,2}}\s)?(?:{MON})\s(?:\d{{1,2}},?\s)?)?(?:AD\s)?(\d{{3,4}})(\sBCE?)?\b(?!s)", s)
            if not m or not 45 < len(s) < 420:
                continue
            y = -int(m[1]) if m[2] else int(m[1])
            if lo <= y <= hi:
                mo, d = month_day(m[0])
                out.append(dict(y=y, b=y, m=mo, d=d, x=s.strip(), l=[k for k in links if k.split(" (")[0].lower() in s.lower()][:4]))
    return out


# ---------- Chapters ----------
NOT_HISTORY = re.compile(r"^(econom|demograph|geograph|climate|language|religio|culture|cuisine|sport|architecture|literature|education|science|art|music|flag|symbol|etymology|name|terminology|see also|references|notes|further|external|bibliograph|sources|gallery|list of|rulers|monarchs|kings|genealog|family|coin|currency|footnote|citations|historiograph|legacy$|in popular|administrative|subdivision|transport|infrastructure|media|tourism|biodivers|energy|health|wildlife|separation of powers|controvers|criticism|population$|freedom of|human rights|overview$|territorial extent|numismat|genetic|anthropolog|archaeogenet|political (structure|system)|legal system|leadership$|governors$|historical sources|theories|migration theory|chronology$|state symbols|judicia|political parties|foreign relations$|constitution$|other ancestral)", re.I)
BAD_IMAGE = re.compile(r"\b(flag|banner|coat|arms|escudo|bandera|bandeira|logo|icon|symbol|emblem|seal|locator|location|blank|relief|map|karte|mapa|carte|chart|graph|diagram|population|pyramid|standard|ensign|wikinews|commons|disambig|signature|ribbon|template|button|arrow|question|text document|crystal|nuvola|folder|portal|audio|speaker|sound)|\.(ogg|oga|ogv|webm|wav|mp3|mid|pdf|djvu|tiff?)$", re.I)


def chapters(t, only_history, lo, hi, limit):
    """Sections of an article as short dated chapters."""
    t = prepare(t)
    secs = sections(t)
    inside = None
    if only_history and any(re.match(r"^(political |early )?history|^historical", h, re.I) and lv == 2 for lv, h, _ in secs):
        inside = False
    out, paras, stack = [], [], {}
    for k, (level, head, body) in enumerate(secs):
        if level == 2 and inside is not None:
            inside = bool(re.match(r"^(political |early )?history|^historical|^origin|^decline|^fall|^rise|^foundation|^background|^expansion", head, re.I))
        stack = {a: b for a, b in stack.items() if a < level}
        stack[level] = head
        if k and (any(NOT_HISTORY.match(h) for h in stack.values()) or inside is False):
            continue
        body, files = take_files(body)
        body = re.sub(r"^\{\|.*?^\|\}", "", body, flags=re.M | re.S)
        mi = re.findall(r"\|\s*image\d*\s*=\s*([^|\n{}\[\]]+\.(?:jpe?g|png|gif))", body, re.I)
        body = strip_templates(body)
        ps = []
        for p in re.split(r"\n\s*\n|\n(?=[^\w])", body):
            if re.match(r"^\s*[*#:;|!{}=]", p):
                continue
            x, links = plain(p)
            if len(x) > 60:
                ps.append((x.replace("\n", " "), links))
        if not ps:
            continue
        paras += ps
        if not k:
            continue
        full = " ".join(p for p, _ in ps)
        r = next((heading_range(h) for h in reversed(stack.values()) if heading_range(h) and h == head), None)
        if not r:
            ys = sorted(y for y in spoken_years(full) if lo - 300 <= y <= hi + 5)
            if not ys:
                r0 = [heading_range(h) for h in reversed(list(stack.values())) if heading_range(h)]
                if not r0:
                    continue
                r = r0[0]
            else:
                n = len(ys)
                r = ys[n // 8], ys[n - 1 - n // 8]
        if r[0] > hi or r[1] < lo:
            continue
        text = ""
        for p, _ in ps:
            for s in sentences(p):
                if len(text) + len(s) > limit:
                    break
                text += (" " if text and not text.endswith("\n") else "") + s
            else:
                text += "\n"
                continue
            break
        img = [[f, plain(c)[0][:220]] for f, c in files if not BAD_IMAGE.search(f)] + [[f.strip(), ""] for f in mi if not BAD_IMAGE.search(f)]
        links = list(dict.fromkeys(l for _, ls in ps for l in ls))[:8]
        if len(text) > 80:
            title = head if level < 4 or len(head) > 14 else f"{stack.get(level - 1, '')}: {head}".strip(": ")
            out.append(dict(h=title, a=max(r[0], -5000), b=r[1], x=text.strip(), i=img[:3], l=links))
    return out, paras
