"""Builds the galaxy catalogues for Universe to Scale from NASA's HEASARC archive.

    python tools/universe/build_data.py

near.json    Updated Nearby Galaxy Catalog, Karachentsev+ 2013 (neargalcat): measured distances and diameters.
survey.bin   2MASS Redshift Survey, Huchra+ 2012 (twomassrsc): galaxies placed by redshift.
quasars.bin  Million Quasars catalogue, Flesch (milliquas): a random sample placed by redshift.
stars.bin    Hipparcos Main Catalogue, ESA 1997 (hipparcos): x, y, z in parsecs from the Sun, visual magnitude, B-V colour, HIP number.
             Every star the eye can see, and every one within 25 parsecs, if its distance was measured to better than 30%.
Run with the word "stars" to rebuild only stars.bin. Binary files are little-endian float32 x, y, z, in megaparsecs, on supergalactic axes with the Milky Way at 0.
"""
import base64, json, math, random, re, struct, sys
from pathlib import Path
import requests
HERE = Path(__file__).parent

def tap(q):
    r = requests.post("https://heasarc.gsfc.nasa.gov/xamin/vo/tap/sync", timeout=170, headers={"User-Agent": "owentools-data-build/1.0"},
                      data={"request": "doQuery", "lang": "adql", "maxrec": 2000000, "query": q})
    r.raise_for_status()
    fields = [(re.search(r'\bname="(\w+)"', f)[1], re.search(r'datatype="(\w+)"', f)[1], "arraysize" in f) for f in re.findall(r"<FIELD [^>]*>", r.text)]
    data = base64.b64decode(re.search(r"<STREAM[^>]*>(.*?)</STREAM>", r.text, re.S)[1])
    size, at, rows = {"double": ("d", 8), "float": ("f", 4), "short": ("h", 2), "int": ("i", 4), "long": ("q", 8)}, 0, []
    while at < len(data):
        row = {}
        for name, kind, array in fields:
            if kind in ("char", "unicodeChar"):
                n, = struct.unpack_from(">i", data, at); at += 4
                row[name] = data[at:at + n].decode("utf-8", "replace").strip(); at += n
            else:
                c, n = size[kind]; row[name], = struct.unpack_from(">" + c, data, at); at += n
        rows.append(row)
    return rows

RAD = math.pi / 180
def unit(l, b): return (math.cos(b * RAD) * math.cos(l * RAD), math.cos(b * RAD) * math.sin(l * RAD), math.sin(b * RAD))
Z = unit(47.37, 6.32); X = unit(137.37, 0); Y = (Z[1]*X[2]-Z[2]*X[1], Z[2]*X[0]-Z[0]*X[2], Z[0]*X[1]-Z[1]*X[0])
def place(l, b, d): u = unit(l, b); return [round(d * sum(p * q for p, q in zip(u, axis)), 5) for axis in (X, Y, Z)]

# Comoving distance in a flat universe, Planck 2018 values.
H0, OM = 67.7, 0.311
STEP = 0.002; table = [0.0]
for i in range(4000):
    f = lambda z: 299792.458 / H0 / math.sqrt(OM * (1 + z) ** 3 + 1 - OM)
    table.append(table[-1] + STEP * (f(i * STEP) + f((i + 1) * STEP)) / 2)
def far(z): i = z / STEP; k = int(i); return table[k] + (table[k + 1] - table[k]) * (i - k)

stars = []
for r in tap("SELECT name, lii, bii, parallax, parallax_error, vmag, bv_color FROM hipparcos WHERE parallax > 0.5 AND (vmag < 6.5 OR parallax > 40)"):
    if r["parallax_error"] / r["parallax"] > .3: continue
    stars += [*place(r["lii"], r["bii"], 1000 / r["parallax"]), r["vmag"], r["bv_color"] if r["bv_color"] == r["bv_color"] else .6, float(re.search(r"\d+", r["name"])[0])]
(HERE / "stars.bin").write_bytes(struct.pack(f"<{len(stars)}f", *stars)); print(len(stars) // 6, "stars")
if sys.argv[1:] == ["stars"]: sys.exit()

near = []
for r in tap("SELECT name, lii, bii, distance, linear_diameter, abs_bmag, morph_type, distance_method, axial_ratio FROM neargalcat"):
    if not r["distance"] > 0: continue
    ok = lambda v: None if v != v else round(v, 2)
    near.append([r["name"], *place(r["lii"], r["bii"], r["distance"]), ok(r["linear_diameter"]), ok(r["abs_bmag"]), r["morph_type"] if isinstance(r["morph_type"], (int, str)) else None, r["distance_method"], ok(r["axial_ratio"])])
(HERE / "near.json").write_text(json.dumps(near, ensure_ascii=False, separators=(",", ":")), "utf-8")

points = []
for r in tap("SELECT lii, bii, radial_velocity FROM twomassrsc"):
    v = r["radial_velocity"]
    if v != v: continue
    # From the Sun's frame to that of the cosmic background: 369.8 km/s towards l 264.02, b 48.25.
    v += 369.8 * sum(p * q for p, q in zip(unit(r["lii"], r["bii"]), unit(264.02, 48.25)))
    if v > 1000: points += place(r["lii"], r["bii"], far(v / 299792.458))   # nearer ones are in near.json
(HERE / "survey.bin").write_bytes(struct.pack(f"<{len(points)}f", *points))

# In slices of the sky, because the archive never sends more than 100,000 rows at once.
rows = []
for l in range(0, 360, 15):
    part = tap(f"SELECT lii, bii, redshift FROM milliquas WHERE redshift > 0.1 AND lii >= {l} AND lii < {l + 15}")
    assert len(part) < 100000, l
    rows += [r for r in part if 0.1 < r["redshift"] < 7.9]
total = len(rows); random.seed(1); rows = random.sample(rows, 45000)
points = [p for r in rows for p in place(r["lii"], r["bii"], far(r["redshift"]))]
(HERE / "quasars.bin").write_bytes(struct.pack(f"<{len(points)}f", *points))
print(len(near), "near;", (HERE / "survey.bin").stat().st_size // 12, "survey;", total, "quasars, 45000 kept; edge", round(far(7.9)))
print([n for n in near if n[0] in ("MESSIER031", "M31", "LMC", "MilkyWay", "Milky Way", "M 33")], near[:2])
