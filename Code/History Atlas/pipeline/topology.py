"""Build one shared-arc topology for many polygons across all of time.

Neighbouring polities, and the same polity in different centuries, reuse the
same border vertices. Storing each stretch of border once keeps the files
small and guarantees that neighbours never drift apart when simplified.
"""
import numpy as np
import shapely
from shapely.geometry import LineString

Q = 200  # grid: 1/200 degree, about 550 m


def quantize(ring):
    a = np.round(np.asarray(ring)[:, :2] * Q).astype(np.int64)
    a[:, 0] = np.clip(a[:, 0], -180 * Q, 180 * Q)
    a[:, 1] = np.clip(a[:, 1], -90 * Q, 90 * Q)
    keep = np.ones(len(a), bool)
    keep[1:] = (a[1:] != a[:-1]).any(axis=1)
    pts = []
    for p in map(tuple, a[keep].tolist()):
        if len(pts) >= 2 and pts[-2] == p:      # out-and-back spike from snapping
            pts.pop()
        elif not pts or pts[-1] != p:
            pts.append(p)
    while len(pts) > 1 and pts[0] == pts[-1]:
        pts.pop()
    while len(pts) >= 4 and (pts[1] == pts[-1] or pts[0] == pts[-2]):
        if pts[1] == pts[-1]:
            pts = pts[1:-1]
        else:
            pts.pop(); pts.pop()
        while len(pts) > 1 and pts[0] == pts[-1]:
            pts.pop()
    if len(pts) < 3:
        return None
    x = np.array(pts, float)
    area = np.dot(x[:, 0], np.roll(x[:, 1], -1)) - np.dot(x[:, 1], np.roll(x[:, 0], -1))
    return (tuple(pts), area) if area else None


class Topology:
    def __init__(self, coast_test, tolerance):
        self.seen = {}        # raw ring bytes -> ring id, to skip repeats
        self.rings = {}       # ring points (ccw/cw as given) -> ring id
        self.shapes = {}      # tuple of polygons -> shape id
        self.coast_test = coast_test
        self.tolerance = tolerance

    def add(self, geom):
        polys = []
        parts = geom.geoms if hasattr(geom, "geoms") else [geom]
        for p in parts:
            if p.geom_type != "Polygon" or p.is_empty:
                continue
            rs = []
            for i, r in enumerate([p.exterior, *p.interiors]):
                xy = shapely.get_coordinates(r)
                raw = (i == 0, xy.tobytes())
                if raw in self.seen:
                    if self.seen[raw] is not None:
                        rs.append(self.seen[raw])
                    elif i == 0:
                        break
                    continue
                q = quantize(xy)
                self.seen[raw] = None
                if q is None:
                    if i == 0:
                        break
                    continue
                pts, area = q
                # d3-geo wants clockwise exteriors, counter-clockwise holes
                if (area > 0) == (i == 0):
                    pts = pts[::-1]
                k = pts.index(min(pts))
                pts = pts[k:] + pts[:k]
                self.seen[raw] = self.rings.setdefault(pts, len(self.rings))
                rs.append(self.seen[raw])
            if rs:
                polys.append(tuple(rs))
        if not polys:
            return None
        return self.shapes.setdefault(tuple(sorted(polys)), len(self.shapes))

    def build(self):
        verts = sorted({v for r in self.rings for v in r})
        coastal = dict(zip(verts, self.coast_test(np.array(verts) / Q)))
        edge = 180 * Q
        nbr, junction = {}, set()
        for ring in self.rings:
            n = len(ring)
            for i, v in enumerate(ring):
                a, b = ring[i - 1], ring[(i + 1) % n]
                key = (a, b) if a < b else (b, a)
                old = nbr.setdefault(v, key)
                if old != key:
                    junction.add(v)
                # split where a border meets the sea or the 180th meridian
                if coastal[v] and not (coastal[a] and coastal[b]):
                    junction.add(v)
                if abs(v[0]) == edge and not (abs(a[0]) == edge and abs(b[0]) == edge):
                    junction.add(v)
        arcs, index, flags = [], {}, []

        def arc_id(pts):
            rev = pts[::-1]
            if pts in index:
                return index[pts]
            if rev in index:
                return ~index[rev]
            index[pts] = len(arcs)
            f = 0
            if all(coastal[p] for p in pts):
                f |= 1
            if all(abs(p[0]) == edge for p in pts):
                f |= 2
            arcs.append(pts)
            flags.append(f)
            return len(arcs) - 1

        ring_arcs = []
        for ring in self.rings:
            cuts = [i for i, v in enumerate(ring) if v in junction]
            if not cuts:
                ring_arcs.append([arc_id(ring + ring[:1])])
                continue
            r = ring[cuts[0]:] + ring[:cuts[0]]
            cuts = [c - cuts[0] for c in cuts] + [len(r)]
            r = r + r[:1]
            ring_arcs.append([arc_id(r[a:b + 1]) for a, b in zip(cuts, cuts[1:])])

        out, kept = [], 0
        for pts in arcs:
            pts = self._simplify(pts)
            kept += len(pts)
            flat, px, py = [], 0, 0
            for x, y in pts:
                flat += [x - px, y - py]
                px, py = x, y
            out.append(flat)
        shapes = [[[ring_arcs[r] for r in poly] for poly in s] for s in self.shapes]
        print(f"  topology: {len(verts)} vertices, {len(out)} arcs ({kept} pts), {len(shapes)} shapes")
        return dict(q=Q, arcs=out, flags=flags, shapes=shapes)

    def _simplify(self, pts):
        if self.tolerance and len(pts) > 4:
            closed = pts[0] == pts[-1]
            s = shapely.simplify(LineString(pts), self.tolerance * Q, preserve_topology=False)
            c = [(int(x), int(y)) for x, y in s.coords]
            if len(c) >= (4 if closed else 2):
                pts = c
        # d3 draws great circles between points; add points on long stretches
        # so borders that follow a parallel (e.g. 49 N) stay on it.
        out = [pts[0]]
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = int(max(abs(x1 - x0) / (2 * Q), abs(y1 - y0) / (8 * Q))) + 1
            for i in range(1, n + 1):
                out.append((round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)))
        return out
