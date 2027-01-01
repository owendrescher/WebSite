"""Checks sentences.txt against data.js and builds sentences.js.

    python tools/accents/build_sentences.py

Every instruction must have a sentence of its own, and no sentence may show one that build_data.py left out.
"""
import json, re, sys
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).parent; s = (HERE / "data.js").read_text("utf-8"); kept = {a["id"]: [d[0] for d in a["do"]] for a in json.loads(s[s.index("ACCENTS = ") + 10:].strip().rstrip(";"))}
told, who = {}, None
for l in (HERE / "accents.txt").read_text("utf-8").splitlines():
    if l[:1] == "@": who = l[1:].split("|")[0]; told[who] = []
    elif l[:1] == "+": told[who].append(l[1:].split("|")[0].strip())
out, bad = {}, 0
for l in (HERE / "sentences.txt").read_text("utf-8").splitlines():
    if l[:1] == "#" or not l.strip(): continue
    if l[:1] == "@": who = l[1:].strip(); out[who] = []; continue
    nums, rest = l.split("|", 1); text, _, means = rest.partition(" // ")
    try: idx = [kept[who].index(told[who][int(n) - 1]) for n in nums.split(",")]
    except (ValueError, IndexError, KeyError) as e: print("LEFT-OUT RULE", who, nums, e); bad += 1; continue
    if text.count("{") != text.count("}") or "{" not in text: print("MARKS", who, text); bad += 1
    out[who].append([text.strip(), idx, *([means.strip()] if means else [])])
for a, rules in kept.items():
    if a.endswith("english") and a not in out: continue
    own = {x[1][0] for x in out.get(a, []) if len(x[1]) == 1}; every = {i for x in out.get(a, [])[:1] for i in x[1]}
    for i, r in enumerate(rules):
        if i not in own or i not in every: print("NO SENTENCE", a, r); bad += 1
(HERE / "sentences.js").write_text("// Made by build_sentences.py from sentences.txt.\nconst SAY = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf-8")
print(len(out), "accents,", sum(map(len, out.values())), "sentences,", bad, "problems")
