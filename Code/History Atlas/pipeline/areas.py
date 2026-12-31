"""Where each language family was spoken.

Nobody surveyed these lands, so the outline of a family is worked out from its
peoples: every place belongs to the nearest recorded people, and peoples whose
languages are related are joined into one area. Edges are rounded and made a
little uneven, because they are not known exactly."""
import math
import numpy as np, shapely
from shapely import affinity
from shapely.geometry import Polygon, box
from topology import Topology
from peoples_common import *

KM = 6371
REACH = 850
EMPTY = [box(-63, -53.5, -56, -50), box(5, 73, 70, 84), box(-128, 75.4, -80, 84), box(-26, 62, -12, 68), box(54, -23, 60, -18), box(-93, -2, -88, 2), box(-33, 36, -24, 41), box(-40, -60, -20, -50), box(-60, 66, -24, 76.2).difference(box(-60, 60, -50, 76.2)).difference(box(-41, 60, -24, 71))]


def decode(t, s):
    out = []
    for poly in t["shapes"][s]:
        rs = []
        for ring in poly:
            pts = []
            for a in ring:
                f, x, y, arc = t["arcs"][~a if a < 0 else a], 0, 0, []
                for i in range(0, len(f), 2):
                    x += f[i]; y += f[i + 1]
                    arc.append((x / t["q"], y / t["q"]))
                pts += (arc[::-1] if a < 0 else arc)[0 if not pts else 1:]
            rs.append(pts)
        if len(rs[0]) > 3:
            out.append(shapely.make_valid(Polygon(rs[0])))
    return shapely.union_all(out)


def to_local(lon, lat, at):
    """Azimuthal equidistant kilometres around a place."""
    l, p, p0 = np.radians(np.asarray(lon) - at[0]), np.radians(lat), math.radians(at[1])
    c = np.arccos(np.clip(math.sin(p0) * np.sin(p) + math.cos(p0) * np.cos(p) * np.cos(l), -1, 1))
    k = np.where(c < 1e-9, 1, c / np.maximum(np.sin(c), 1e-9)) * KM
    return k * np.cos(p) * np.sin(l), k * (math.cos(p0) * np.sin(p) - math.sin(p0) * np.cos(p) * np.cos(l))


def from_local(x, y, at):
    r = np.hypot(x, y); c = r / KM; p0 = math.radians(at[1]); r = np.maximum(r, 1e-9)
    p = np.arcsin(np.clip(np.cos(c) * math.sin(p0) + y * np.sin(c) * math.cos(p0) / r, -1, 1))
    l = np.arctan2(x * np.sin(c), r * math.cos(p0) * np.cos(c) - y * math.sin(p0) * np.sin(c))
    return at[0] + np.degrees(l), np.degrees(p)


cells = {}


def cell(i, sites):
    """The land nearer to site i than to any other, up to its reach."""
    lon, lat, R = sites[i][:3]
    o = np.array([s[:3] for s in sites])
    x, y = to_local(o[:, 0], o[:, 1], (lon, lat))
    d = np.hypot(x, y)
    near = [j for j in np.argsort(d)[:45] if j != i and 1 < d[j] < R + o[j, 2]]
    key = (lon, lat, R, tuple((sites[j][0], sites[j][1], sites[j][2]) for j in near))
    if key in cells:
        return cells[key]
    a = np.linspace(0, 2 * math.pi, 49)[:-1]
    # Early cultures stand alone, and a perfect circle would look like a measurement
    w = lon * 1.7 + lat * 2.3
    rr = R * (1 if R == REACH else 0.93 + 0.15 * np.sin(2 * a + w) + 0.1 * np.sin(3 * a + 2.1 * w) + 0.05 * np.sin(5 * a + 3.3 * w))
    g = Polygon(np.c_[rr * np.cos(a), rr * np.sin(a)])
    for j in near:
        # Where one reaches less far, the line moves towards it
        t = 0.5 * d[j] if o[j, 2] > 0.6 * R or d[j] < o[j, 2] else d[j] - o[j, 2]
        t = min(t, R)
        ux, uy = x[j] / d[j], y[j] / d[j]
        far = 4000
        g = g.intersection(Polygon([(ux * t - uy * far, uy * t + ux * far), (ux * t + uy * far, uy * t - ux * far), (ux * (t - far) + uy * far, uy * (t - far) - ux * far), (ux * (t - far) - uy * far, uy * (t - far) + ux * far)]))
    g = g.buffer(4)
    xy = shapely.get_coordinates(shapely.segmentize(g.exterior, 90))
    u, v = from_local(xy[:, 0], xy[:, 1], (lon, lat))
    cells[key] = shapely.make_valid(Polygon(np.c_[u, np.clip(v, -88, 88)]))
    return cells[key]


def wander(xy):
    """Nudge points by a smooth field, the same for neighbours, so that edges still meet."""
    x, y = np.radians(xy[:, 0]), np.radians(xy[:, 1])
    f = lambda a, b, c: np.sin(a * x + b * np.sin(y * 9) * 2 + c) * np.sin(b * y + c * 1.7)
    return np.c_[xy[:, 0] + 0.34 * f(52, 47, 1) + 0.15 * f(133, 121, 2.3), xy[:, 1] + 0.3 * f(48, 55, 4.1) + 0.13 * f(127, 139, 0.6)]


def tidy(g, land):
    out = []
    for p in getattr(g, "geoms", [g]):
        if p.geom_type != "Polygon" or p.is_empty:
            continue
        d = min(0.28, 0.13 * math.sqrt(p.area))
        p = p.buffer(d * 0.4).buffer(-d * 1.4).buffer(d)
        if not p.is_empty:
            out.append(shapely.make_valid(shapely.transform(shapely.segmentize(p, 0.5), wander)))
    g = shapely.union_all(out)
    g = shapely.union_all([affinity.translate(g, dx).intersection(box(-180, -88, 180, 88)) for dx in (-360, 0, 360)])
    g = g.intersection(land)
    return shapely.union_all([Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 0.3]) for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area > 0.02])


def build(R, spread):
    """R: [group, segments, radius]. Returns a topology and [group, from, to, shape] rows."""
    b = load_js("base.js")
    land = decode(b["land"], 0).simplify(0.08).buffer(0.35).difference(shapely.union_all(EMPTY))
    shapely.prepare(land)
    times = sorted({t for r in R for s in r[1] for t in (s[0], s[1] + 1)})
    topo, done, open_, rows = Topology(lambda p: [False] * len(p), 0.045), {}, {}, []
    for t in times:
        sites, who = [], []
        for g, seg, r, name in R:
            live = next((s for s in seg if s[0] <= t <= s[1]), None)
            # Land that was taken stays a gap: the neighbours did not move in
            gone = None if live else next((s for s in reversed(seg) if s[1] < t and s[1] < FOREVER and s is seg[-1] and s[0] >= 1490 * 12), None)
            s = live or gone
            if not s or (round(s[2], 3), round(s[3], 3)) in {(round(a[0], 3), round(a[1], 3)) for a in sites[-400:]}:
                continue
            reach = spread.get(name) or (REACH if s[0] >= 1490 * 12 or not g.startswith("~") else 1.35 * r)
            if s[1] >= FOREVER and s[2] < -15 and s[2] > -60 and s[3] > 60:
                reach = 270
            sites.append((s[2], s[3], reach))
            who.append(g if live else None)
        now = defaultdict(list)
        for i, g in enumerate(who):
            if g:
                now[g].append(cell(i, sites))
        for g in set(open_) | set(now):
            key = tuple(sorted(id(c) for c in now.get(g, [])))
            if g in open_ and open_[g][0] == key:
                continue
            if g in open_:
                _, a, s = open_.pop(g)
                if s is not None:
                    rows.append([g, a, t - 1, s])
            if key:
                if (g, key) not in done:
                    x = tidy(shapely.union_all(now[g]), land)
                    done[g, key] = None if x.is_empty else topo.add(x)
                open_[g] = (key, t, done[g, key])
    rows += [[g, a, FOREVER, s] for g, (_, a, s) in open_.items() if s is not None]
    return topo, rows
