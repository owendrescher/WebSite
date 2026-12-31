"""Saves a finished Japanese season into World Baseball/data, so it loads at once and never changes.

    python save_npb.py 2026            everything
    python save_npb.py 2026 2026-08    only the box scores of one month, plus nothing else

Needs playwright and a running OwenTools (http://127.0.0.1:5055, or set OWENTOOLS_PORT).
After the first save of a new season, add the year to SAVED_JAPAN in leagues.js.
"""
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

YEAR = sys.argv[1]
MONTH = sys.argv[2] if len(sys.argv) > 2 else ""
BASE = f"http://127.0.0.1:{os.environ.get('OWENTOOLS_PORT', '5055')}"
DATA = Path(__file__).resolve().parent.parent / "data"


def write(name, data):
    # A script rather than JSON, so it also loads when the page is opened straight from the folder.
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    file = DATA / f"npb-{name}.js"
    file.write_text(f'(window.NPB_SAVED ??= {{}})["{name}"] = {text};\n', "utf-8")
    print("saved", file.name, file.stat().st_size)


def read(name):
    return json.loads((DATA / f"npb-{name}.js").read_text("utf-8").split(" = ", 1)[1].rstrip().rstrip(";"))


with sync_playwright() as pw:
    try:
        browser = pw.chromium.launch()
    except Exception:
        browser = pw.chromium.launch(channel="msedge")
    page = browser.new_page()
    page.goto(f"{BASE}/404.html")
    page.add_script_tag(path=str(DATA.parent / "npb.js"))
    if MONTH:
        games = read(YEAR)["games"]
    else:
        season = page.evaluate("async (y) => ({ year: +y, final: true, games: await NPB.calendar(y), players: await NPB.players(y) })", YEAR)
        games = season["games"]
        write(YEAR, season)
    months = [MONTH] if MONTH else sorted({g["d"][:7] for g in games})
    for month in months:
        ids = [g["id"] for g in games if g["d"].startswith(month) and g.get("hs") is not None]
        boxes = page.evaluate(
            """async (ids) => Object.fromEntries(await NPB.pool(ids, 3, async (id) => {
                 for (let go = 0; go < 3; go++) try { return [id, await NPB.box(id)]; } catch { await new Promise((r) => setTimeout(r, 1500)); }
                 return [id, null]; }))""", ids)
        missed = [k for k, v in boxes.items() if not v]
        write(month, {k: v for k, v in boxes.items() if v})
        print(month, len(ids), "games", "missed" if missed else "", *missed)
    browser.close()
