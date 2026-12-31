"""Give every polity a map colour from its flag (run flag_colors.py first).

Neighbours at any time in history count. A power and everything it rules share
one colour family, so the neighbours of its colonies count for it too.
"""
import math
from collections import defaultdict
from common import *
from flag_colors import load_js, oklab, seen, to_hex

P, raw = load_js("polities.js"), {"old": load_js("borders-old.js"), "new": load_js("borders-new.js")}
rows, groups = P["rows"], P["groups"]
FIX = json.loads((CONTENT / "corrections.json").read_text("utf8"))
LEAD = {"British Empire": "United Kingdom", "Netherlands": "Netherlands", "Dutch Republic": "Netherlands", "Batavian Republic": "Netherlands", "Spanish Empire": "Spain",
        "Portuguese Empire": "Kingdom of Portugal", "Kingdom of England": "Kingdom of England"}
FRENCH = ("Kingdom of France", "French", "First French", "Second French", "Bourbon")

first = {}
for era in raw.values():
    for r in era["spans"]:
        first[r[0]] = min(first.get(r[0], 10**9), r[1])


def named(key):
    n, _, y = key.partition("@")
    return next((i for i, p in enumerate(rows) if p[0] == n and i in first and (not y or first[i] // 12 == int(y))), None)


joined = {}
for keep, other in FIX["same"]:
    k, o = named(keep), named(other)
    if k is not None and o is not None:
        joined[o] = k
real = lambda i: joined.get(i, i)
follow = {}
for lead, names in FIX["follow"].items():
    for n in names:
        if named(n) is not None:
            follow[real(named(n))] = real(named(lead))

life, area = defaultdict(lambda: [10**9, -10**9]), defaultdict(float)


def shape_area(t, s):
    tot = 0
    for poly in t["shapes"][s]:
        x0 = y0 = 1e9; x1 = y1 = -1e9
        for a in poly[0]:
            x = y = 0
            f = t["arcs"][~a if a < 0 else a]
            for i in range(0, len(f), 2):
                x += f[i]; y += f[i + 1]
                x0, x1, y0, y1 = min(x0, x), max(x1, x), min(y0, y), max(y1, y)
        tot += (x1 - x0) * (y1 - y0) / t["q"] ** 2
    return tot


sizes = {}
for e, t in raw.items():
    for r in t["spans"]:
        i = real(r[0])
        life[i] = [min(life[i][0], r[1]), max(life[i][1], r[2])]
        k = (e, r[3])
        if k not in sizes:
            sizes[k] = shape_area(t, r[3])
        area[i] += sizes[k] * (r[2] - r[1] + 1)

group_lead = {}
for g, (name, _) in enumerate(groups):
    members = defaultdict(float)
    for r in raw["old"]["spans"]:
        if r[4] == g:
            members[real(r[0])] += sizes[("old", r[3])] * (r[2] - r[1] + 1)
    lead = named(LEAD.get(name, name))
    group_lead[g] = real(lead) if lead is not None else max(members, key=members.get)


def flag_at(i):
    """The flag flown for most of a polity's years on the map."""
    fl = rows[i][7] or next((rows[o][7] for o, k in joined.items() if k == i and rows[o][7]), [])
    a, b = life[i][0] // 12, life[i][1] // 12
    best, score = None, 0
    for f in fl:
        x, y = f[1] if f[1] is not None else a, f[2] if f[2] is not None else b
        v = min(y, b) - max(x, a) + 1
        if len(f) > 3: v *= 1.5
        if f[1] is None and f[2] is None: v *= 0.4
        if v > score and seen.get(f[0]):
            best, score = f[0], v
    return best


def tones(c):
    L, a, b = c[:3]
    C = math.hypot(a, b)
    base = 0.60 + (L - 0.2) * 0.34
    k = min(0.74, 0.135 / C) if C > 0.001 else 1
    return [(base + d, a * k, b * k) for d in (0, 0.055, -0.055)]


cand = {}
for i in list(life):
    f = flag_at(i)
    cols = [c for c in seen.get(f, []) if not (c[0] > 0.9 and math.hypot(c[1], c[2]) < 0.04) and c[3] >= 0.06] if f else []
    if not cols:
        continue
    top = cols[0][3]
    # Black and grey only win when the flag has little else: a stripe of real colour says more
    cand[i] = [(t, 1.3 * (1 - c[3] / top) + 0.12 * (n > 0) + 0.6 * (math.hypot(c[1], c[2]) < 0.04)) for c in cols[:3] if c[3] > 0.3 * top for n, t in enumerate(tones(c))]

# Who borders whom, as displayed
near = defaultdict(lambda: defaultdict(float))
for m in [y * 12 + 11 for y in [*range(-3400, 1500, 40), *range(1500, 1800, 15), *range(1800, 2027, 5)] if y]:
    for e, t in raw.items():
        live = [r for r in t["spans"] if r[1] <= m <= r[2]]
        if not live:
            continue
        rulers = {r[6]: real(r[0]) for r in live if e == "new" and r[6]}
        show = {}
        for n, r in enumerate(live):
            i = real(r[0])
            show[n] = group_lead[r[4]] if e == "old" and r[4] >= 0 else rulers.get(r[5], i) if e == "new" and r[5] and r[4] not in "iu" else i
            show[n] = follow.get(show[n], show[n])
        owner = {}
        for n, r in enumerate(live):
            for poly in t["shapes"][r[3]]:
                for ring in poly:
                    for a in ring:
                        k = ~a if a < 0 else a
                        o = owner.setdefault(k, n)
                        if show[o] != show[n]:
                            near[show[o]][show[n]] += 1
                            near[show[n]][show[o]] += 1

pick = {i: c[0][0] for i, c in cand.items()}
fixed = {i: oklab(tuple(int(rows[i][1][k:k + 2], 16) for k in (1, 3, 5))) for i in life if i not in cand}
code_chain = defaultdict(list)
for r in raw["new"]["spans"]:
    if r[6] and real(r[0]) not in code_chain[r[6]]:
        code_chain[r[6]].append(real(r[0]))
kin = defaultdict(set)
for ch in code_chain.values():
    for a, b in zip(ch, ch[1:]):
        kin[a].add(b); kin[b].add(a)
order = sorted(cand, key=lambda i: -area[i])
for turn in range(8):
    moved = 0
    for i in order:
        total = sum(near[i].values()) or 1
        best, cost = None, 1e9
        for c, pen in cand[i]:
            v = pen
            for j, w in near[i].items():
                o = pick.get(j) or fixed.get(j)
                if o:
                    d = math.dist(c, o)
                    if d < 0.085:
                        v += (1 - d / 0.085) * 2.2 * min(1, 0.12 + w / total)
            if any(j in pick and math.dist(c, pick[j]) < 0.06 for j in kin[i]):
                v -= 0.2
            if v < cost:
                best, cost = c, v
        if best != pick[i]:
            pick[i], moved = best, moved + 1
    if not moved:
        break
out = {i: to_hex(*c) for i, c in pick.items()}
for i, j in follow.items():
    if j in out:
        out[i] = out[j]
for o, k in joined.items():
    if k in out:
        out[o] = out[k]
g_out = {g: out[i] for g, i in group_lead.items() if i in out}
for g, (name, _) in enumerate(groups):
    if name.startswith(FRENCH) and real(named("France")) in out:
        g_out[g] = out[real(named("France"))]
write_js("colors.js", "colors", dict(p=out, g=g_out))
print(f"{len(cand)} coloured from a flag, {len(life) - len(cand)} without one; settled after {turn + 1} rounds")
for n in "United States;United Kingdom;France;Germany;Russia;Soviet Union;People's Republic of China;Japan;India;Brazil;Italy;Spain;Ottoman Empire;Turkey;Qing Dynasty;Canada;Australia;Saudi Arabia;Mexico;Argentina;Ukraine;Poland;South Africa;Nigeria;Egypt;Iran;Roman Empire;Mongol Empire".split(";"):
    i = named(n)
    if i is not None:
        print(f"  {n:30} {out.get(real(i), 'none')}  {flag_at(real(i))}")
