"""Builds data/peoples.js: Native and Indigenous peoples, the land Native nations
held in the United States until each treaty, and today's reservations."""
import datetime, math, shapefile, shapely, zlib
from shapely.geometry import Point, shape
from topology import Topology
from peoples_common import *
from languages import HANDL, speech
import areas

sys.stdout.reconfigure(encoding="utf8")
EARTH = ["#c98f5b", "#b9785c", "#c7a35a", "#a98a63", "#b58a7a", "#a89a5c", "#c2825f", "#9f8f76"]
tint = lambda name: EARTH[zlib.crc32(name.encode()) % len(EARTH)]
wiki = json.loads((CACHE / "peoples-wiki.json").read_text("utf8")) if (CACHE / "peoples-wiki.json").exists() else {}
pick = json.loads((CACHE / "peoples-pick.json").read_text("utf8")) if (CACHE / "peoples-pick.json").exists() else {}
never = lambda pts: [False] * len(pts)


def about(title):
    r = wiki.get(title) if title else None
    if not r:
        return ["", "", "", ""]
    x = re.sub(r"\s+", " ", re.sub(r"\([^()]*\)", "", r[2].split("\n\n")[0])).replace(" ,", ",").replace(" .", ".")
    cut = re.split(r"(?<=[a-z0-9)\]]\.) (?=[A-Z])", x)
    out = ""
    for c in cut:
        if out and len(out) + len(c) > 520:
            break
        out += (" " if out else "") + c
    img = r[3].replace("_", " ")
    if re.search(r"\b(flag|map|logo|seal|locator|coat)\b|\.svg$", img, re.I):
        img = ""
    key = people_key(r[0])
    return [r[0], r[1], out[:700], img, *([key] if (DATA / "peoples" / f"{key}.js").exists() else [])]


def clean(g):
    g = shapely.make_valid(shapely.force_2d(g))
    return shapely.union_all([p for p in getattr(g, "geoms", [g]) if p.geom_type in ("Polygon", "MultiPolygon")])


# ---------- Land held by Native nations until each treaty or order ----------
when = lambda ms: datetime.date(1970, 1, 1) + datetime.timedelta(milliseconds=ms)
info = {}
for f in json.loads((N / "cessions-table.json").read_text("utf8"))["features"]:
    a = f["attributes"]
    if a["cessnum"]:
        info[a["cessnum"].strip()] = a
rules = [(re.compile(k, re.I), v) for k, v in HAND["nations"].items() if k != "_"]
S = societies()
nations, parcels = {}, []
EASTERN = {"Potawatomi", "Odawa (Ottawa)", "Shawnee", "Lenape (Delaware)", "Myaamia (Miami)", "Illinois Confederation", "Kickapoo", "Wyandot", "Seneca", "Haudenosaunee", "Cherokee", "Choctaw",
           "Chickasaw", "Muscogee (Creek)", "Seminole", "Sac and Fox", "Ojibwe (Chippewa)", "Stockbridge-Munsee", "Ho-Chunk"}


def nation(raw):
    t = re.sub(r"\s*[\[(].*?[\])]", "", raw).strip()
    name, title = next(v for k, v in rules if k.search(t)) if t else ("Unnamed nations", None)
    if name not in nations:
        nations[name] = dict(i=len(nations), wiki=title, n=0)
    nations[name]["n"] += 1
    return name



tland = Topology(never, 0.01)
for sr in shapefile.Reader(str(next((N / "cessions").glob("*.shp")))).iterShapeRecords():
    num = sr.record["CESSNUM"].strip()
    a = info.get(num)
    if not a:
        continue
    g = clean(shape(sr.shape.__geo_interface__))
    dates = sorted({when(a[f"cessdate{i}"]) for i in range(1, 6) if a.get(f"cessdate{i}") is not None})
    if g.is_empty or not dates:
        continue
    links = {when(a[f"cessdate{i}"]): (a.get(f"date{i}link_kappler_treaty") or a.get(f"date{i}link_royce_schedule") or "").strip() for i in range(1, 6) if a.get(f"cessdate{i}") is not None}
    who = list(dict.fromkeys(nation(x) for x in (a["schdtrb"] or "").split(";")))
    parcels.append(dict(num=num, g=g, end=dates[-1], link=links[dates[-1]], who=who, c=g.representative_point()))
# Where several nations are listed, show the one with the fewest parcels: the
# widest-spread names would otherwise hide everyone else
land = []
for p in parcels:
    lead = min(p["who"], key=lambda n: nations[n]["n"])
    late = lead in EASTERN and p["c"].x < -93.8 and p["c"].y < 43.5
    s = tland.add(p["g"])
    if s is None:
        continue
    p["lead"] = lead
    land.append([nations[lead]["i"], (1832 if late else 1784) * 12, month_to(p["end"].year, p["end"].month, p["end"].day), s, p["end"].isoformat(), p["link"], [nations[n]["i"] for n in p["who"] if n != lead][:8]])
print(len(land), "parcels,", len(nations), "nations")

# ---------- Reservations, in today's outlines ----------
tree = shapely.STRtree([p["g"] for p in parcels])
tres, res = Topology(never, 0.01), []
for sr in shapefile.Reader(str(next((N / "reservations").glob("*.shp"))), encoding="utf8").iterShapeRecords():
    r = sr.record.as_dict()
    full, g = r["NAMELSAD"], clean(shape(sr.shape.__geo_interface__))
    if re.search(r"ANVSA|SDTSA|TDSA|joint-use|statistical", full, re.I) or g.is_empty or r["ALAND"] < 4e6:
        continue
    c = g.representative_point()
    start = 1921 if "Hawaiian" in full or c.x < -154 and c.y < 23 else None
    if "OTSA" in full:
        # Courts recognised these reservations again from 2020 (McGirt v. Oklahoma)
        y = {"Creek": 2020, "Cherokee": 2021, "Chickasaw": 2021, "Choctaw": 2021, "Seminole": 2021, "Quapaw": 2021}.get(r["NAME"].split(" OTSA")[0])
        if not y:
            continue
        start, full = y, f"{r['NAME']} Reservation"
    if start is None:
        ends = [parcels[i]["end"].year for i in tree.query(c, predicate="within")]
        start = min(1895, max(1850, max(ends))) if ends else (1794 if c.x > -80 and c.y > 42 else 1895)
    s = tres.add(shapely.simplify(g, 0.004))
    if s is not None:
        res.append([re.sub(r"\s+(and|&)\s+Off-Reservation.*$", "", full), start * 12 + 11, FOREVER, s, round(r["ALAND"] / 1e6)])
print(len(res), "reservations")

# ---------- Peoples ----------
def held_until(at):
    y = [parcels[i]["end"] for i in tree.query(Point(at), predicate="within")]
    return max(y) if y else None


R, LIVING = [], {"Māori", "Moriori", "Hawaiians", "Rapa Nui", "Ainu", "Sámi", "Saudeleur dynasty"}
for s in S:
    start = HAND["begins"].get(s["key"], 1500)
    seg, at, note = [], s["at"], None
    for y, x, lat, why in HAND["moves"].get(s["key"], []):
        seg.append([start * 12, y * 12 - 1, *at, why])
        start, at = y, [x, lat]
    if at[0] is not None:
        end = FOREVER
        if not seg and "U.S.A." in s["region"] and "New" not in s["key"]:
            d = held_until(at)
            if d and d.year > 1784 and not re.search(r"Pueblo|Hopi|Zuni|Acoma|Laguna|Taos", s["key"]):
                end, note = month_to(d.year, d.month, d.day), f"This land was taken by the United States in {d.year}. Reservations and later homes are shown separately."
        seg.append([start * 12, end, *at, note])
    t = pick.get(s["id"])
    R.append([s["name"], seg, s["pop"], s["year"], about(t), s["alt"], f"{dict(ea='Ethnographic Atlas', binford='Binford', wnai='Western North American Indians')[s['study']]} {s['ref']}", s["region"], speech(s["code"], s["name"], (wiki.get(t) or ["", "", ""])[2])])
for n, t, x, y, a, b, pop, why in HAND["add"]["rows"]:
    R.append([n.strip(), [[a * 12 + (11 if a < 0 else 0), FOREVER if b is None else b * 12 + 11, x, y, why]], pop, None, about(t), [], "", "", speech("", n, "") if a >= 1490 or n.strip() in LIVING else dict(name=HANDL["early"].get(n.strip(), "Unknown"), family="", wiki="", n=None, risk="", script=[])])

# How far a name speaks for: less where peoples lived close together
pts = [(r[1][0][2], r[1][0][3], r[1][0][0], r[1][0][1]) for r in R]
for r, (x, y, a, b) in zip(R, pts):
    d = sorted(math.hypot((x - u) * math.cos(math.radians(y)), y - v) * 111 for u, v, p, q in pts if (u, v) != (x, y) and p <= b and q >= a and abs(y - v) < 12)
    r.append(round(min(650 if r[1][0][0] < 1490 * 12 else 430, max(110, 0.85 * (d[2] if len(d) > 2 else 400)))))
    r.append(HANDL["families"][r[8]["family"]][0] if r[8]["family"] else tint(r[0]))
FAM = list(HANDL["families"])
for r in R:
    if not r[8]["family"] and r[1][0][0] >= 1490 * 12:
        print("  no family:", r[0])
topo, spans = areas.build([[r[8]["family"] or "~" + r[0], r[1], r[9], r[0]] for r in R], HANDL["spread"])
early = list(dict.fromkeys(g[1:] for g, *_ in spans if g[0] == "~"))
for r in R:
    x = r.pop(8)
    r.append([FAM.index(x["family"]) if x["family"] else -1, x["name"], x["n"], x["risk"], x["script"], x["wiki"]])
bytitle = {r[4][0]: r[9] for r in R if r[4][0]}
NAT = []
for n, v in nations.items():
    ab = about(v["wiki"])
    NAT.append([n, bytitle.get(ab[0]) or tint(n), *ab])
write_js("peoples.js", "peoples", dict(land=dict(**tland.build(), rows=land), res=dict(**tres.build(), rows=res), nations=NAT, rows=R,
                                       families=[[f, *v] for f, v in HANDL["families"].items()], early=early,
                                       areas=dict(**topo.build(), rows=[[-1 - early.index(g[1:]) if g[0] == "~" else FAM.index(g), a, b, s] for g, a, b, s in spans])))
print(len(spans), "language areas")
print(len(R), "peoples,", sum(bool(r[4][0]) for r in R), "with an article,", sum(bool(r[4][3]) for r in R), "with a picture,", sum(bool(r[2]) for r in R), "with a population")
