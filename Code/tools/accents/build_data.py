"""Checks accents.txt against its sources and builds data.js.

    python tools/accents/build_data.py

Each instruction lists words its Wikipedia article must contain. One that can't be found there is left out and printed.
A match shows the article covers that feature, not that every word of the instruction is right.
"""
import json, re, sys, time
from datetime import date
from pathlib import Path
import requests
sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).parent
S = requests.Session(); S.headers["User-Agent"] = "owentools-data-build/1.0"
out = []
for line in (HERE / "accents.txt").read_text("utf-8").splitlines():
    kind, rest = line[:1], line[1:].strip()
    if kind == "@": i, n, c, l, src = rest.split("|"); out.append({"id": i, "name": n, "country": c, "lang": l, "src": src.split(";"), "do": [], "line": ""})
    elif kind == "~": out[-1]["sum"] = rest
    elif kind == ">": out[-1]["line"] = rest
    elif kind == "+": a, b, k = rest.rsplit("|", 2); out[-1]["do"].append([a, b, [w.strip() for w in k.split(",")]])
titles = sorted({t for a in out for t in a["src"]}); texts, hop = {}, {}
for i in range(0, len(titles), 25):
    for _ in range(4):
        r = S.get("https://en.wikipedia.org/w/api.php", params={"action": "query", "prop": "revisions", "rvprop": "content", "rvslots": "main", "redirects": 1, "titles": "|".join(titles[i:i + 25]), "format": "json", "formatversion": 2}, timeout=40)
        if r.ok: break
        print("waiting", r.status_code); time.sleep(min(25, int(r.headers.get("Retry-After") or 12)))
    q = r.json()["query"]; texts.update({p["title"]: p["revisions"][0]["slots"]["main"]["content"] for p in q["pages"] if p.get("revisions")}); hop.update({x["from"]: x["to"] for k in ("normalized", "redirects") for x in q.get(k, [])}); time.sleep(1)
page = lambda t: hop.get(hop.get(t, t), hop.get(t, t))
print("missing pages:", [t for t in titles if page(t) not in texts]); lost = 0
for a in out:
    src = [page(t) for t in a["src"] if page(t) in texts]; kept = []
    for what, eg, words in a["do"]:
        hit = next((t for t in src if any((w if re.search(r"[A-Zəɪʃʌɑɔæ/\[]", w) else w.lower()) in (texts[t] if re.search(r"[A-Zəɪʃʌɑɔæ/\[]", w) else texts[t].lower()) for w in words)), None)
        if hit: kept.append([what, eg, hit])
        else: lost += 1; print("NOT FOUND", a["id"], "|", what, "|", words)
    a["do"], a["src"] = kept, list(dict.fromkeys(src))
out = [a for a in out if len(a["do"]) >= 2]
(HERE / "data.js").write_text("// Made by build_data.py from accents.txt.\nconst CHECKED = " + json.dumps(str(date.today())) + ";\nconst ACCENTS = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf-8")
print(len(out), "accents,", sum(len(a["do"]) for a in out), "instructions,", lost, "left out")
