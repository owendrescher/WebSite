"""Shared helpers for the atlas pipeline."""
import datetime, json, re, sys, zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "pipeline" / "raw"
CACHE = ROOT / "pipeline" / "cache"
DATA = ROOT / "data"
CONTENT = ROOT / "content"
CACHE.mkdir(exist_ok=True)
DATA.mkdir(exist_ok=True)

NOW_YEAR = 2026          # last year shown on the timeline
MODERN_START = 1886      # CShapes takes over from Cliopatria here
FOREVER = NOW_YEAR * 12 + 11


def month_from(y, m, d=1):
    """First month-end at which something starting on this date exists."""
    return y * 12 + (m - 1)


def month_to(y, m, d):
    """Last month-end at which something ending on this date still exists.

    The map for a month shows the world on its final day, so something that
    ended on the 12th is already gone in that month's map.
    """
    nxt = datetime.date(y + (m == 12), m % 12 + 1, 1)
    last = (nxt - datetime.timedelta(days=1)).day
    return y * 12 + (m - 1) - (0 if d >= last else 1)


def parse_date(text):
    if text == "0":
        return None
    parts = [int(p) for p in text.split("-")]
    while len(parts) < 3:
        parts.append(1)
    return tuple(parts)


def load_regimes():
    owners, table, code = {}, {}, None
    for n, line in enumerate((CONTENT / "modern-regimes.txt").read_text("utf8").splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("@"):
            k, v = line[1:].split()
            owners[k] = int(v)
        elif line.isdigit():
            code = int(line)
            assert code not in table, f"line {n}: {code} listed twice"
            table[code] = []
        else:
            f = line.split("|")
            assert len(f) == 5, f"line {n}: expected 5 fields: {line}"
            d = parse_date(f[0])
            assert f[3] in "idcpmoau", f"line {n}: status {f[3]}"
            assert not f[4] or f[4] in owners, f"line {n}: ruler {f[4]}"
            table[code].append(dict(start=None if d is None else month_from(*d), name=f[1], wiki=f[2],
                                    status=f[3], owner=owners.get(f[4])))
    for c, ph in table.items():
        s = [p["start"] or -10**9 for p in ph]
        assert s == sorted(s), f"{c}: phases out of order"
    return table


def people_key(title):
    """File name for the story of a people, in data/peoples."""
    return f"W{zlib.crc32(title.encode()):08x}"


def write_js(name, key, obj):
    """Data ships as .js so the page also works when opened straight from disk."""
    text = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    path = DATA / name
    path.write_text(f'(window.ATLAS=window.ATLAS||{{}})["{key}"]={text};\n', "utf8")
    print(f"  wrote data/{name}  {path.stat().st_size/1e6:.2f} MB")
