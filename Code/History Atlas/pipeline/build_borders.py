"""Turn the raw border datasets into the compact files the atlas loads."""
import json, sys, collections
import numpy as np
import shapely
from shapely.geometry import shape
from shapely import STRtree
import shapefile
from common import *
from topology import Topology

sys.stdout.reconfigure(encoding="utf8")


def polys_only(g):
    if g.is_empty:
        return g
    if g.geom_type in ("Polygon", "MultiPolygon"):
        return g
    return shapely.union_all([p for p in shapely.get_parts(g) if p.geom_type in ("Polygon", "MultiPolygon")])


def load_geom(f):
    g = shape(f["geometry"])
    return g if g.is_valid else polys_only(shapely.make_valid(g))


# ---------- Physical base map ----------
print("Base map")
land = [shape(f["geometry"]) for f in json.load(open(RAW / "naturalearth/land.geojson", encoding="utf8"))["features"]]
land = shapely.union_all(shapely.make_valid(np.array(land, dtype=object)))
coast_lines = shapely.get_parts(shapely.boundary(land))
segs = [s for l in coast_lines for s in shapely.get_parts(shapely.segmentize(l, 5))]
# break long coastlines into short pieces so the spatial index is effective
pieces = []
for l in segs:
    c = shapely.get_coordinates(l)
    pieces += [shapely.linestrings(c[i:i + 12]) for i in range(0, len(c) - 1, 11) if len(c[i:i + 12]) > 1]
coast_tree = STRtree(pieces)
land_parts = shapely.get_parts(land)
land_tree = STRtree(land_parts)


def coast_test(dist):
    def test(pts):
        p = shapely.points(pts)
        near = np.zeros(len(p), bool)
        near[coast_tree.query(p, predicate="dwithin", distance=dist)[0]] = True
        inland = np.zeros(len(p), bool)
        inland[land_tree.query(p, predicate="within")[0]] = True
        return (near | ~inland).tolist()
    return test


never = lambda pts: [True] * len(pts)
t = Topology(never, 0.02)
base = {"land": t.add(land)}
topo = t.build()


def simple_geojson(name, keep):
    feats = json.load(open(RAW / f"naturalearth/{name}.geojson", encoding="utf8"))["features"]
    return [f for f in feats if keep(f["properties"])]


lakes = shapely.union_all([load_geom(f) for f in simple_geojson("lakes", lambda p: (p.get("scalerank") or 9) <= 3)])
lt = Topology(never, 0.02)
lt.add(lakes)
rivers = []
for f in simple_geojson("rivers_lake_centerlines", lambda p: (p.get("scalerank") or 9) <= 5):
    g = shapely.simplify(shape(f["geometry"]), 0.03)
    for l in shapely.get_parts(g):
        rivers.append([[round(x, 2), round(y, 2)] for x, y in l.coords])
write_js("base.js", "base", dict(land=topo, lakes=lt.build(), rivers=rivers))

# ---------- Load the two border datasets ----------
print("Loading Cliopatria and CShapes")
clio_raw = json.load(open(RAW / "cliopatria/cliopatria.geojson", encoding="utf8"))["features"]
rel_names = {f["properties"]["Name"] for f in clio_raw if f["properties"]["Type"] == "RELATION"}
clio = []
for f in clio_raw:
    p = f["properties"]
    if p["Name"].startswith("("):      # umbrella empires; their members are listed separately
        continue
    members = [m for m in p["MemberOf"].split(";") if m]
    clio.append(dict(name=p["Name"], y0=p["FromYear"], y1=p["ToYear"], geom=load_geom(f), wiki=p["Wikipedia"] or "",
                     qid=p["Wikidata"] or "", seshat=p["SeshatID"] or "",
                     group=next((m.strip("()") for m in members if m not in rel_names), None),
                     rel=[m.strip("()") for m in members if m in rel_names]))

regimes = load_regimes()
cs = []
for f in json.load(open(RAW / "cshapes/CShapes-2.0.geojson", encoding="utf8"))["features"]:
    p = f["properties"]
    m0 = month_from(p["gwsyear"], p["gwsmonth"], p["gwsday"])
    m1 = FOREVER if p["gweyear"] == 2019 and p["gwemonth"] == 12 else month_to(p["gweyear"], p["gwemonth"], p["gweday"])
    if m1 < m0:
        continue                        # existed only within one month
    cs.append(dict(code=p["gwcode"], m0=m0, m1=m1, geom=load_geom(f), cap=p["capname"],
                   ll=[round(p["caplong"], 2), round(p["caplat"], 2)]))
missing = {c["code"] for c in cs} - set(regimes)
assert not missing, f"no regime entry for {missing}"
print(f"  {len(clio)} Cliopatria rows, {len(cs)} CShapes rows")

# ---------- Entities ----------
entities, ent_index = [], {}


def entity(name, wiki, qid="", seshat="", src="c"):
    key = (name, wiki)
    if key not in ent_index:
        ent_index[key] = len(entities)
        entities.append(dict(n=name, w=wiki, q=qid, s=[], src=src))
    e = entities[ent_index[key]]
    for s in (seshat or "").split(";"):
        if s and s not in e["s"]:
            e["s"].append(s)
    return ent_index[key]


spans_old, spans_new, overlays = [], [], []
# span = entity, from, to, shape, status, owner entity or group, extras

# ---------- Before 1886: Cliopatria ----------
print("Ancient and early modern era")
told = Topology(coast_test(0.22), 0.0)
for r in clio:
    if r["y0"] >= MODERN_START:
        continue
    e = entity(r["name"], r["wiki"], r["qid"], r["seshat"])
    s = told.add(r["geom"])
    if s is None:
        print("   empty shape:", r["name"], r["y0"])
        continue
    spans_old.append(dict(e=e, a=r["y0"] * 12, b=min(r["y1"], MODERN_START - 1) * 12 + 11, s=s, g=r["group"], r=r["rel"], geom=r["geom"], name=r["name"]))

# ---------- From 1886: CShapes ----------
print("Modern era")
tnew = Topology(coast_test(0.07), 0.012)
home = {}                               # gwcode -> entity spans, so rulers can be looked up


def phases(code, a, b):
    ph = regimes[code]
    for i, p in enumerate(ph):
        pa = max(a, p["start"]) if p["start"] is not None else a
        pb = min(b, ph[i + 1]["start"] - 1) if i + 1 < len(ph) else b
        if pa <= pb:
            yield p, pa, pb


for r in cs:
    r["s"] = tnew.add(r["geom"])
    for p, a, b in phases(r["code"], r["m0"], r["m1"]):
        e = entity(p["name"], p["wiki"], src="s")
        spans_new.append(dict(e=e, a=a, b=b, s=r["s"], st=p["status"], o=p["owner"], code=r["code"],
                              cap=r["cap"], ll=r["ll"], geom=r["geom"]))

# Fill what CShapes leaves blank (micro-states, pre-colonial Africa, islands)
# with the matching parts of Cliopatria.
print("  filling gaps from Cliopatria")
CLIO_OWNER = {  # Cliopatria names whose leftover pieces belong to a CShapes ruler
    "British": 200, "French": 220, "German Africa": 255, "Portuguese": 235, "Netherlands Antilles": 210,
    "Italian Africa": 325, "Belgian Congo": 211, "Greenland": 390, "Aruba": 210, "Curaçao": 210, "Sint Maarten": 210,
    "Commonwealth of Nations": 200, "United Kingdom": 200,
}
years = sorted({y for c in cs for y in (c["m0"] // 12, (c["m1"] + 1) // 12) if y <= NOW_YEAR})
cs_light = [polys_only(shapely.make_valid(shapely.simplify(c["geom"], 0.01))) for c in cs]
cs_tree = STRtree(cs_light)
cover_cache, left_cache = {}, {}


def coverage(y, near):
    """CShapes territories around one polity in one year (only the neighbours matter)."""
    m = y * 12 + 11
    key = tuple(i for i in near if cs[i]["m0"] <= m <= cs[i]["m1"])
    if key not in cover_cache:
        cover_cache[key] = shapely.union_all([cs_light[i] for i in key])
    return key, cover_cache[key]


def leftover(geom, cover):
    out = []
    for part in shapely.get_parts(geom):
        inter = shapely.intersection(part, cover).area
        if inter < 0.1 * part.area:
            if shapely.intersects(part, cover) and inter:
                part = polys_only(shapely.difference(part, cover))
            out += list(shapely.get_parts(part))
            continue
        d = polys_only(shapely.buffer(shapely.buffer(shapely.difference(part, cover), -0.25), 0.25, quad_segs=1))
        d = shapely.intersection(d, shapely.difference(part, cover))
        for q in shapely.get_parts(polys_only(d)):
            if q.area > 1.5:
                out.append(q)
    out = [p for p in out if p.geom_type == "Polygon" and not p.is_empty]
    return shapely.multipolygons(out) if out else None


fills = 0
for r in clio:
    if r["y1"] < MODERN_START:
        continue
    y0, y1 = max(r["y0"], MODERN_START), (NOW_YEAR if r["y1"] >= 2024 else r["y1"])
    cuts = sorted({y0, *[y for y in years if y0 < y <= y1]}) + [y1 + 1]
    prev = None
    near = sorted(cs_tree.query(r["geom"], predicate="intersects").tolist())
    for a, b in zip(cuts, cuts[1:]):
        key, cover = coverage(a, near)
        active = [cs[i] for i in key]
        lk = (id(r), key)
        if lk not in left_cache:
            left_cache[lk] = leftover(r["geom"], cover)
        g = left_cache[lk]
        if g is None:
            prev = None
            continue
        wkb = key
        if prev and prev["wkb"] == wkb:
            prev["b"] = b * 12 - 1
            continue
        # Same country as a CShapes one? Then the leftovers are just its islands.
        best, code = 0, None
        if g.area < 0.5 * r["geom"].area:
            for c in active:
                i = shapely.intersection(c["geom"], r["geom"]).area
                iou = i / (c["geom"].area + r["geom"].area - i)
                if iou > best:
                    best, code = iou, c["code"]
        s = tnew.add(g)
        if s is None:
            continue
        owner = next((v for k, v in CLIO_OWNER.items() if r["name"].startswith(k)), None)
        prev = dict(a=a * 12, b=b * 12 - 1, s=s, geom=g, wkb=wkb, g=None, r=[])
        if best > 0.55:
            prev.update(code=code, minor=True, st=None)
        else:
            prev.update(e=entity(r["name"], r["wiki"], r["qid"], r["seshat"]), st="c" if owner else "i", o=owner, fill=True)
        spans_new.append(prev)
        fills += 1
print(f"  {fills} gap-filling shapes")

# Islands attached to a CShapes country follow that country's regimes.
extra = []
for s in [s for s in spans_new if s.get("minor")]:
    for p, a, b in phases(s["code"], s["a"], s["b"]):
        extra.append(dict(e=entity(p["name"], p["wiki"], src="s"), a=a, b=b, s=s["s"], st=p["status"], o=p["owner"],
                          code=s["code"], geom=s["geom"], minor=True))
spans_new = [s for s in spans_new if not s.get("minor")] + extra

# ---------- Control overlays: who held the ground, when it differs ----------
print("Control overlays")
AXIS = {"Nazi Germany": 255, "Empire of Japan": 740, "Kingdom of Italy": 325, "Kingdom of Bulgaria": 355,
        "Kingdom of Romania": 360, "Kingdom of Hungary": 310, "Independent State of Croatia": None}
OTHER = {"Russian-occupied territories": 365, "Turkish Republic of Northern Cyprus": None, "Gaza/Hamas": None,
         "Syrian Mujahideen": None, "Communist Party of China": None, "East Turkestan Republic": None}
for r in clio:
    # Japan held Manchuria (Manchukuo) from 1932, well before the wider war
    first = 1932 if r["name"] == "Empire of Japan" else 1939
    if r["name"] in AXIS and r["y1"] >= first and r["y0"] <= 1945:
        code, y0, y1 = AXIS[r["name"]], max(r["y0"], first), min(r["y1"], 1945)
        own = [c["geom"] for c in cs if c["code"] == code and c["m0"] <= y0 * 12 + 11 and c["m1"] >= y0 * 12]
        colonies = [s["geom"] for s in spans_new if s.get("o") == code and s.get("st") in "cma" and s["a"] <= y0 * 12 + 11 <= s["b"]]
        g = shapely.difference(r["geom"], shapely.union_all(own + colonies)) if own or colonies else r["geom"]
        g = polys_only(shapely.buffer(shapely.buffer(polys_only(g), -0.2), 0.2, quad_segs=1))
    elif r["name"] in OTHER and r["y1"] >= MODERN_START:
        code, y0, y1, g = OTHER[r["name"]], max(r["y0"], MODERN_START), (NOW_YEAR if r["y1"] >= 2024 else r["y1"]), r["geom"]
    else:
        continue
    if y1 < y0 or g.is_empty:
        continue
    # Annual data: the year's map shows the year, and 1945 stops at the surrenders.
    end = y1 * 12 + 11
    if r["name"] in AXIS and y1 >= 1945:
        end = 1945 * 12 + (6 if code == 740 else 3)
    s = tnew.add(g)
    if s is not None and end >= y0 * 12:
        overlays.append(dict(e=entity(r["name"], r["wiki"], r["qid"], r["seshat"]), a=y0 * 12, b=end, s=s, o=code))
print(f"  {len(overlays)} overlays")

# ---------- Areas that disputes refer to ----------
print("Disputed areas")


def cs_at(code, y, m=12):
    return shapely.union_all([c["geom"] for c in cs if c["code"] == code and c["m0"] <= y * 12 + m - 1 <= c["m1"]])


def opened(g, r=0.03):
    return polys_only(shapely.buffer(shapely.buffer(polys_only(g), -r), r, quad_segs=2))


def clio_at(name, y):
    return shapely.union_all([r["geom"] for r in clio if r["name"] == name and r["y0"] <= y <= r["y1"]])


AREAS = {
    "north-korea": cs_at(731, 2000), "south-korea": cs_at(732, 2000),
    "taiwan": cs_at(713, 2000), "mainland-china": cs_at(710, 2000), "tibet": cs_at(711, 1949),
    "kosovo": cs_at(347, 2015), "western-sahara": cs_at(609, 1970),
    "crimea": opened(shapely.difference(cs_at(369, 2010), cs_at(369, 2015))),
    "occupied-ukraine": clio_at("Russian-occupied territories", 2024),
    "west-bank": cs_at(6631, 1960), "gaza": cs_at(6511, 1960), "israel-1949": cs_at(666, 1960),
    "golan": opened(shapely.difference(cs_at(652, 1960), cs_at(652, 1970)), 0.01),
    "kashmir": shapely.union(cs_at(7506, 1948), cs_at(7708, 1948)),
    "north-cyprus": clio_at("Turkish Republic of Northern Cyprus", 2024), "cyprus": cs_at(352, 2000),
    "somaliland": cs_at(521, 1950),
    "north-vietnam": cs_at(816, 1960), "south-vietnam": cs_at(817, 1960),
    "east-germany": cs_at(265, 1960), "west-germany": cs_at(260, 1960),
}
falk = shapely.box(-61.6, -52.6, -57.5, -50.9)
AREAS["falklands"] = polys_only(shapely.intersection(land, falk))
area_shapes = {}
for k, g in AREAS.items():
    if g.is_empty:
        print("   EMPTY area:", k)
        continue
    area_shapes[k] = tnew.add(g)
    print(f"   {k}: {g.area:.2f} sq deg")

# ---------- Colours ----------
# A polity keeps its colour when one regime succeeds another on the same
# ground, and neighbours avoid sharing one.
print("Colours")
allspans = spans_old + spans_new
light = {}
for era, group in (("o", spans_old), ("n", spans_new)):
    for s in group:
        k = (era, s["s"])
        if k not in light:
            light[k] = shapely.make_valid(shapely.simplify(s["geom"], 0.12))
        s["lite"] = light[k]
fam = list(range(len(entities)))


def find(i):
    while fam[i] != i:
        fam[i] = fam[fam[i]]
        i = fam[i]
    return i


starts, ends = collections.defaultdict(list), collections.defaultdict(list)
for s in allspans:
    starts[s["a"]].append(s)
    ends[s["b"] + 1].append(s)
for m, old in ends.items():
    if len(starts[m]) == 0:
        continue
    new = starts[m]
    tree = STRtree([s["lite"] for s in new])
    for o in old:
        if o.get("fill"):
            continue
        for j in tree.query(o["lite"], predicate="intersects"):
            n = new[j]
            if n["e"] == o["e"] or n.get("fill") or find(n["e"]) == find(o["e"]):
                continue
            # never merge two that coexist
            i = shapely.intersection(o["lite"], n["lite"]).area
            if i / (o["lite"].area + n["lite"].area - i) > 0.5:
                fam[find(n["e"])] = find(o["e"])
# phases of one CShapes territory, and rulers' homelands, always agree
by_code = collections.defaultdict(set)
for s in spans_new:
    if s.get("code") and s.get("st") in ("i", "u", "o", "a", "d"):
        by_code[s["code"]].add(s["e"])
for code, es in by_code.items():
    es = sorted(es)
    for e in es[1:]:
        fam[find(e)] = find(es[0])

PALETTE = ["#e3b7a9", "#c9d8b6", "#b9cfdb", "#e8d3a2", "#cdbfdc", "#a9cfc4", "#e6c3cf", "#d2c7a5",
           "#b4bfe0", "#dfb98c", "#bcd39a", "#d6a9a0", "#9fc3cf", "#d9d3e6", "#c8b79b", "#f0d9b8"]
SEED = {  # traditional atlas colours for a few long-lived powers (index into PALETTE or a hex)
    "United Kingdom": "#e2a5a8", "French Third Republic": "#a9bbe3", "Russian Empire": "#b3cfa5", "Ottoman Empire": "#9fcab8",
    "Kingdom of Spain": "#ecd088", "Kingdom of Portugal": "#a8c987", "German Empire": "#b7b5ac", "Netherlands": "#eeb98a",
    "Kingdom of Italy": "#c3d7a4", "United States": "#a8c8dc", "Empire of Japan": "#dfb3cb", "Qing China": "#ead59a",
    "Roman Empire": "#d49a94", "Roman Republic": "#d49a94", "Mongol Empire": "#d6b27d", "Austria-Hungary": "#e6dcb4",
    "Denmark": "#d9b4a0", "Belgium": "#d8c36f", "Persian Empire": "#c9aed6", "Achaemenid Empire": "#c9aed6",
    "Macedonian Empire": "#9dbbd1", "British Empire": "#e2a5a8", "Spanish Empire": "#ecd088", "Portuguese Empire": "#a8c987",
}
area_of, adj = collections.Counter(), collections.defaultdict(collections.Counter)
for s in allspans:
    area_of[find(s["e"])] += s["lite"].area * (s["b"] - s["a"] + 1) ** 0.5
for y in [*range(-3400, 0, 100), *range(0, 1500, 25), *range(1500, 1886, 10), *range(1886, 2027, 5)]:
    m = y * 12 + 11
    act = [s for s in allspans if s["a"] <= m <= s["b"]]
    if not act:
        continue
    gs = [s["lite"] for s in act]
    tree = STRtree(gs)
    a, b = tree.query(gs, predicate="dwithin", distance=0.4)
    for i, j in zip(a, b):
        u, v = find(act[i]["e"]), find(act[j]["e"])
        if u != v:
            adj[u][v] += 1
color = {}
for i, e in enumerate(entities):
    if e["n"] in SEED:
        color[find(i)] = SEED[e["n"]]
for f in sorted(area_of, key=lambda f: -area_of[f]):
    if f in color:
        continue
    use = collections.Counter()
    for v, w in adj[f].items():
        if v in color:
            use[color[v]] += w
    order = sorted(range(len(PALETTE)), key=lambda k: (use[PALETTE[k]], (k * 7 + f * 5) % len(PALETTE)))
    color[f] = PALETTE[order[0]]
for i, e in enumerate(entities):
    e["c"] = color.get(find(i), PALETTE[i % len(PALETTE)])

# Umbrella empires take the colour of their largest member.
groups, gidx = [], {}
for s in spans_old:
    if s["g"] and s["g"] not in gidx:
        gidx[s["g"]] = len(groups)
        tot = collections.Counter()
        for t2 in spans_old:
            if t2["g"] == s["g"]:
                seeded = entities[t2["e"]]["n"]
                tot[t2["e"]] += t2["geom"].area * (t2["b"] - t2["a"]) + (1e9 if seeded == s["g"] else 0)
        c = SEED.get(s["g"]) or entities[tot.most_common(1)[0][0]]["c"]
        groups.append(dict(n=s["g"], c=c))
for g in groups:                        # colonial empires: same colour on both sides of 1886
    for k, v in {"British": "United Kingdom", "French": "French Third Republic", "Portuguese": "Kingdom of Portugal",
                 "Spanish": "Kingdom of Spain", "Second French": "French Third Republic", "Dutch": "Netherlands",
                 "Batavian": "Netherlands", "First French": "French Third Republic", "Netherlands": "Netherlands",
                 "Bourbon Kingdom of France": "French Third Republic", "Kingdom of France": "French Third Republic"}.items():
        if g["n"].startswith(k):
            g["c"] = SEED[v]

# ---------- Output ----------
print("Writing")


def pack_old(s):
    row = [s["e"], s["a"], s["b"], s["s"], gidx.get(s["g"], -1) if s["g"] else -1]
    if s["r"]:
        row.append(s["r"])
    return row


def pack_new(s):
    row = [s["e"], s["a"], s["b"], s["s"], s.get("st") or "i", s.get("o") or 0, s.get("code") or 0]
    if s.get("cap"):
        row += [s["cap"], s["ll"]]
    return row


old_topo, new_topo = told.build(), tnew.build()
write_js("borders-old.js", "old", dict(**old_topo, spans=[pack_old(s) for s in sorted(spans_old, key=lambda s: s["a"])]))
write_js("borders-new.js", "new", dict(**new_topo, spans=[pack_new(s) for s in sorted(spans_new, key=lambda s: s["a"])],
                                       overlays=[[o["e"], o["a"], o["b"], o["s"], o["o"] or 0] for o in overlays], areas=area_shapes))
(CACHE / "entities.json").write_text(json.dumps(dict(entities=entities, groups=groups), ensure_ascii=False), "utf8")

# ---------- United States: states and territories ----------
print("US states and territories")
sf = next((RAW / "newberry").glob("*/*Shapefile/*.shp"))
us, tus = [], Topology(never, 0.01)
for sr in shapefile.Reader(str(sf), encoding="latin1").iterShapeRecords():
    r = sr.record.as_dict()
    n0, n1 = r["START_N"], r["END_N"]
    g = load_geom(dict(geometry=sr.shape.__geo_interface__))
    s = tus.add(g)
    a = month_from(n0 // 10000, n0 // 100 % 100, n0 % 100)
    b = FOREVER if n1 >= 20001231 else month_to(n1 // 10000, n1 // 100 % 100, n1 % 100)
    if s is None or b < a:
        continue
    iso = lambda n: f"{n//10000}-{n//100%100:02d}-{n%100:02d}"
    us.append([r["FULL_NAME"], r["TERR_TYPE"], a, b, s, iso(n0), r["CHANGE"].strip(), r["CITATION"].strip()])
write_js("us-states.js", "us", dict(**tus.build(), rows=sorted(us, key=lambda r: r[2])))
print(f"Done. {len(entities)} entities, {len(groups)} umbrella empires")
