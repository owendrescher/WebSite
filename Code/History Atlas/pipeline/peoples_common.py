"""Reads D-PLACE, the hand-written list and the modern map for the peoples scripts."""
import csv
from collections import defaultdict
from common import *

N = RAW / "native"
HAND = json.loads((CONTENT / "peoples.json").read_text("utf8"))


def table(name):
    return list(csv.DictReader((N / "dplace" / name).open(encoding="utf8")))


def load_js(name):
    s = (DATA / name).read_text("utf8")
    return json.loads(s[s.index("=", s.index("]")) + 1:].strip().rstrip(";"))


def societies():
    """One record per people: the three studies overlap."""
    pop = {}
    for s, v in (("ea", "EA202"), ("binford", "B006")):
        for r in table(f"{s}-data.csv"):
            if r["Var_ID"] == v and r["Value"] not in ("", "NA"):
                pop[r["Soc_ID"]] = int(float(r["Value"]))
    by = defaultdict(list)
    for s in ("ea", "binford", "wnai"):
        for r in table(f"{s}-societies.csv"):
            by[r["xd_id"]].append(dict(r, study=s))
    out, names = [], set()
    for xd, v in by.items():
        r = v[0]
        key = re.sub(r"[ ,]+$", "", r["Name"])
        if key in HAND["skip"] or (key, round(float(r["Latitude"]))) in names:
            continue
        names.add((key, round(float(r["Latitude"]))))
        n = next((pop[x["ID"]] for x in v if x["ID"] in pop), None)
        y = next((int(x["main_focal_year"]) for x in v if x["main_focal_year"].lstrip("-").isdigit()), None)
        shown, wiki = HAND["rename"].get(key, (key, None))
        wiki = wiki or HAND["articles"].get(key)      # "" means: none is right
        lon = float(r["Longitude"])
        out.append(dict(id=xd, key=key, name=shown, wiki=wiki, at=[lon - 360 if lon > 180 else lon, float(r["Latitude"])], year=y, pop=n, region=r["region"],
                        alt=[a.strip() for a in r["alt_names_by_society"].split(";") if a.strip() and a.strip() != key][:4], study=r["study"], ref=r["ID"], code=r["Glottocode"]))
    return out


class Places:
    """Which country or US state a point lies in, from the map's own files."""

    def __init__(self, file, rows, name):
        t = load_js(file)
        self.rings = []
        for r in rows(t):
            for poly in t["shapes"][r[-1]]:
                pts = []
                for a in poly[0]:
                    f, x, y, arc = t["arcs"][~a if a < 0 else a], 0, 0, []
                    for i in range(0, len(f), 2):
                        x += f[i]; y += f[i + 1]
                        arc.append((x / t["q"], y / t["q"]))
                    pts += arc[::-1] if a < 0 else arc
                xs, ys = [p[0] for p in pts], [p[1] for p in pts]
                self.rings.append((name(r), min(xs), min(ys), max(xs), max(ys), pts))

    def at(self, x, y):
        for n, x0, y0, x1, y1, pts in self.rings:
            if x0 <= x <= x1 and y0 <= y <= y1:
                inside = False
                for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
                    if (ay > y) != (by > y) and x < ax + (y - ay) / (by - ay) * (bx - ax):
                        inside = not inside
                if inside:
                    return n
        return None

    def around(self, x, y, d=2.5):
        return {n for dx in (-d, 0, d) for dy in (-d, 0, d) if (n := self.at(x + dx, y + dy))}


def countries():
    rows = load_js("polities.js")["rows"]
    return Places("borders-new.js", lambda t: [[s[0], s[3]] for s in t["spans"] if s[2] >= FOREVER], lambda r: rows[r[0]][0])


def states():
    return Places("us-states.js", lambda t: [[s[0], s[4]] for s in t["rows"] if s[3] >= FOREVER], lambda r: r[0])
