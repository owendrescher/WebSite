"""Measure each flag's colours, then colour the map with them.

A country gets the colour that covers most of its flag, leaving out white
(which would vanish on the map). Neighbours that would look alike are told
apart by tone, or by another main colour of the same flag.
Writes data/colors.js. The flag images themselves are not kept.
"""
import hashlib, math, struct, sys, time, urllib.error, urllib.parse, urllib.request, zlib
from collections import Counter, defaultdict
from common import *
from wiki import UA

sys.stdout.reconfigure(encoding="utf8", line_buffering=True)
STORE = CACHE / "flag-colors.json"
seen = json.loads(STORE.read_text("utf8")) if STORE.exists() else {}


def load_js(name):
    s = (DATA / name).read_text("utf8")
    return json.loads(s[s.index("=", s.index("]")) + 1:].strip().rstrip(";"))


# ---------- A small PNG reader ----------
def png_pixels(raw):
    if raw[:8] != b"\x89PNG\r\n\x1a\n":
        return None
    pos, data, plte, trns = 8, b"", None, b""
    while pos < len(raw):
        n, kind = struct.unpack(">I4s", raw[pos:pos + 8])
        body = raw[pos + 8:pos + 8 + n]
        pos += 12 + n
        if kind == b"IHDR":
            w, h, depth, ctype, _, _, lace = struct.unpack(">IIBBBBB", body)
        elif kind == b"PLTE":
            plte = body
        elif kind == b"tRNS":
            trns = body
        elif kind == b"IDAT":
            data += body
    if lace:
        return None
    ch = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}[ctype]
    data, stride, bpp = zlib.decompress(data), (w * ch * depth + 7) // 8, max(1, ch * depth // 8)
    prev, out, p = bytearray(stride), [], 0
    for _ in range(h):
        f, line = data[p], bytearray(data[p + 1:p + 1 + stride])
        p += 1 + stride
        for i in range(stride):
            a = line[i - bpp] if i >= bpp else 0
            b, c = prev[i], prev[i - bpp] if i >= bpp else 0
            if f == 1: line[i] = (line[i] + a) & 255
            elif f == 2: line[i] = (line[i] + b) & 255
            elif f == 3: line[i] = (line[i] + (a + b) // 2) & 255
            elif f == 4:
                q = a + b - c
                pa, pb, pc = abs(q - a), abs(q - b), abs(q - c)
                line[i] = (line[i] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        prev = line
        if depth == 16:
            vals, full = line[::2], 255
        elif depth == 8:
            vals, full = line, 255
        else:
            full = (1 << depth) - 1
            vals = [(line[i * depth // 8] >> (8 - depth - i * depth % 8)) & full for i in range(w * ch)]
        for x in range(w):
            v = vals[x * ch:x * ch + ch]
            if ctype == 3:
                if v[0] < len(trns) and trns[v[0]] < 128: continue
                out.append(tuple(plte[v[0] * 3:v[0] * 3 + 3]))
            elif ctype in (0, 4):
                if ctype == 4 and v[1] < 128: continue
                g = v[0] * 255 // full
                out.append((g, g, g))
            else:
                if ctype == 6 and v[3] < 128: continue
                out.append(tuple(v[:3]))
    return out


# ---------- Colour space in which distance matches what the eye sees ----------
def oklab(rgb):
    r, g, b = [(c / 255 / 12.92 if c / 255 <= 0.04045 else ((c / 255 + 0.055) / 1.055) ** 2.4) for c in rgb]
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)


def to_hex(L, a, b):
    def conv(k):
        l, m, s = (L + 0.3963377774 * a * k + 0.2158037573 * b * k) ** 3, (L - 0.1055613458 * a * k - 0.0638541728 * b * k) ** 3, (L - 0.0894841775 * a * k - 1.2914855480 * b * k) ** 3
        return (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
    k = 1.0
    while k > 0 and any(c < -0.001 or c > 1.001 for c in conv(k)):
        k -= 0.04
    enc = [max(0, min(1, c)) for c in conv(max(k, 0))]
    return "#" + "".join(f"{round(255 * (12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055)):02x}" for c in enc)


def main_colors(px):
    bins = Counter((r >> 3, g >> 3, b >> 3) for r, g, b in px)
    groups = []
    for (r, g, b), n in bins.most_common():
        c = oklab((r * 8 + 4, g * 8 + 4, b * 8 + 4))
        for q in groups:
            if math.dist(c, q[0]) < 0.11:
                q[1] += n
                break
        else:
            groups.append([c, n])
    groups.sort(key=lambda q: -q[1])
    return [[*(round(v, 3) for v in c), round(n / len(px), 3)] for c, n in groups[:6] if n / len(px) > 0.03]


def measure(files):
    """A flag the server refuses for now waits for the next round."""
    todo, gap = [f for f in files if f not in seen], 2.5
    for turn in range(12):
        if not todo:
            break
        print(f"round {turn + 1}: {len(todo)} flags to measure")
        later, row = [], 0
        for i, f in enumerate(todo):
            n = f.replace(" ", "_")
            h = hashlib.md5(n.encode()).hexdigest()
            q = urllib.parse.quote(n)
            ext = ".png" if n.lower().endswith(".svg") else ""
            url = f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/60px-{q}{ext}"
            time.sleep(gap)
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                    px = png_pixels(r.read())
                seen[f], row = main_colors(px) if px else [], 0
            except urllib.error.HTTPError as e:
                if e.code == 429 or e.code >= 500:
                    later.append(f)
                    row += 1
                    wait = e.headers.get("Retry-After") or ""
                    # Wait as told, and slow down for good when refusals keep coming
                    time.sleep(int(wait) + 1 if wait.isdigit() else min(120, 5 * row))
                    if row > 2:
                        gap = min(6, gap + 0.5)
                else:
                    seen[f] = []
            except Exception as e:
                print("  ", type(e).__name__, f)
                later.append(f)
            if i % 50 == 49:
                STORE.write_text(json.dumps(seen, ensure_ascii=False), "utf8")
                print(f"  {i + 1}/{len(todo)}, {len(later)} to retry, {gap:.1f} s apart")
        todo = later
        STORE.write_text(json.dumps(seen, ensure_ascii=False), "utf8")
        if todo:
            time.sleep(30)


if __name__ == "__main__":
    P = load_js("polities.js")["rows"]
    # Today's countries first, then whoever was on the map longest
    life = {}
    for r in load_js("borders-old.js")["spans"] + load_js("borders-new.js")["spans"]:
        x, y = life.get(r[0], (9**9, -9**9))
        life[r[0]] = (min(x, r[1]), max(y, r[2]))
    rank = lambda i: (life.get(i, (0, 0))[1] < FOREVER, life.get(i, (0, 0))[0] - life.get(i, (0, 0))[1])
    measure(dict.fromkeys(f[0] for i in sorted(range(len(P)), key=rank) for f in P[i][7]))
    print("no colours read:", sum(not v for v in seen.values()))
