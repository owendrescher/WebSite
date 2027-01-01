"""The fight log behind the UFC Game Center.

    python ufc/build_fight_log.py          add what is new since the last run
    python ufc/build_fight_log.py --all    start over (about two minutes)

Writes ufc/data/fights.json.gz:
  events    [id, day, name, city]
  fighters  {id: [name, country, birth year (to a half year), height in, reach in, stance, color, last known record]}
  fights    [event index, red id, blue id, winner 1/2/0, method, detail, round, seconds, class, flags, red stats, blue stats]
            method: K knockout, S submission, U/M/P decision (unanimous, majority, split), D disqualification, N no contest, X draw
            flags: 1 main event, 2 title fight, 4 five rounds
            stats: knockdowns, significant strikes landed, tried, takedowns, submission tries, control seconds
The page adds newer events itself, so this only needs running now and then to keep it quick to open.
toFight() in data.js must match to_fight() here. Also saves ufc/data/rankings.json, for when Wikipedia can't be reached. Standard library only.
"""
import gzip
import json
import re
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

OUT = Path(__file__).resolve().parent / "data" / "fights.json.gz"
SITE = "https://site.api.espn.com/apis/site/v2/sports/mma/ufc/scoreboard"
CARD = "https://site.web.api.espn.com/apis/common/v3/sports/mma/ufc/fightcenter/"
FIRST = 2014
TRYOUT = re.compile(r"Contender Series|Road to UFC|Semifinal", re.I)  # ESPN lists these with the UFC, but they are tryouts and exhibitions


def get(url, tries=4):
    for turn in range(tries):
        try:
            ask = urllib.request.Request(url, headers={"Accept-Encoding": "gzip", "User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(ask, timeout=40) as reply:
                body = reply.read()
                return json.loads(gzip.decompress(body) if body[:2] == b"\x1f\x8b" else body)
        except Exception:
            if turn == tries - 1:
                return None
            time.sleep(1 + turn)


def inches(text):
    text = (text or "").replace('"', "").strip()
    if not text:
        return 0
    feet, _, rest = text.partition("'")
    return float(feet) * 12 + float(rest.strip() or 0) if _ else float(feet)


def method(result):
    name = (result or {}).get("name", "")
    if "kotko" in name or "tko" in name or name == "ko":
        return "K"
    if "submission" in name:
        return "S"
    if "decision" in name:
        return "P" if "split" in name else "M" if "majority" in name else "U"
    if "draw" in name:
        return "X"
    if "no-contest" in name:
        return "N"
    return "D" if "dq" in name or "disq" in name else ""


def clock(text):
    minutes, _, seconds = (text or "0:00").partition(":")
    return int(minutes or 0) * 60 + int(float(seconds or 0)) if _ and minutes.isdigit() else 0


def stats(side):
    found = {one["name"]: one.get("displayValue", "0") for one in side.get("stats", [])}
    if "sigStrikes" not in found:
        return 0
    landed, _, tried = found["sigStrikes"].partition("/")
    return [int(float(found.get("knockDowns") or 0)), int(landed or 0), int(tried or 0), int((found.get("takedowns") or "0").split("/")[0] or 0), int(float(found.get("submissions") or 0)), clock(found.get("timeInControl"))]


def to_fight(at, bout):
    sides = sorted(bout["competitors"], key=lambda side: side.get("order", 0))
    if len(sides) != 2 or bout["status"]["type"]["state"] != "post" or not bout["status"].get("period"):
        return None
    result = bout["status"].get("result") or {}
    note = bout.get("note") or ""
    flags = (1 if "Main Event" in note and "Co-" not in note else 0) + (2 if "Title" in note else 0)
    return [at, int(sides[0]["id"]), int(sides[1]["id"]), 1 if sides[0].get("winner") else 2 if sides[1].get("winner") else 0, method(result), result.get("displayDescription") or "", bout["status"]["period"], clock(bout["status"].get("displayClock")), bout.get("type", {}).get("text") or "", flags, stats(sides[0]), stats(sides[1])]


def rankings():
    """The official rankings as kept on Wikipedia: [{name, date, rows: [[place, name, move]]}]. data.js reads the page the same way."""
    page = get("https://en.wikipedia.org/w/api.php?action=parse&page=UFC_rankings&prop=wikitext&format=json")
    text = page["parse"]["wikitext"]["*"] if page else ""
    start = text.find("== Men's media rankings")
    parts, out = re.split(r"^={2,3} *(.*?) *={2,3} *$", text[start:] if start >= 0 else "", flags=re.M), []
    for name, body in zip(parts[1::2], parts[2::2]):
        rows = []
        for row in re.split(r"\n\|-", body)[1:]:
            found = re.match(r"[^\n]*\n!\s*(.*?)\n\|[^\n]*\n\|\s*(.*?)\n\|\s*(.*?)\n\|\s*(.*?)\n", row, flags=re.S)
            if not found:
                continue
            place = re.sub(r".*\|", "", found[1]).rstrip("} ")
            who = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\].*", r"\1", found[2], flags=re.S).strip()
            champion, moved = place.startswith("C"), re.search(r"\{\{fluc\|(-?\d+)", found[4])
            if champion or place[:1].isdigit():
                rows.append([0 if champion else int(re.match(r"\d+", place)[0]), who, "new" if "new" in found[4].lower() else int(moved[1]) if moved else 0])
        if len(rows) >= 10:
            released = re.search(r"released on ([^,]*, \d+)", body)
            out.append({"name": re.sub(r"^(Men|Women)'s pound-for-pound", r"\1's pound for pound", name, flags=re.I), "date": released[1] if released else "", "rows": rows})
    return out if len(out) >= 10 else None


def main():
    log = {"events": [], "fighters": {}, "fights": []}
    if OUT.exists() and "--all" not in sys.argv:
        log = json.loads(gzip.decompress(OUT.read_bytes()))
    have, today = {event[0] for event in log["events"]}, date.today()
    first = int(log["events"][-1][1][:4]) if log["events"] else FIRST
    with ThreadPoolExecutor(8) as pool:
        years = list(pool.map(lambda year: get(f"{SITE}?dates={year}&limit=200"), range(first, today.year + 1)))
        todo = []
        for year in years:
            for event in (year or {}).get("events", []):
                if event.get("competitions") and not TRYOUT.search(event["name"]) and event["id"] not in have and all(c["status"]["type"]["state"] == "post" for c in event["competitions"]):
                    todo.append(event)
        todo.sort(key=lambda event: event["date"])
        cards = list(pool.map(lambda event: get(CARD + event["id"]), todo))
    for event, card in zip(todo, cards):
        if not card or not card.get("cards"):
            continue
        place = (event["competitions"][0].get("venue") or {}).get("address", {})
        at, added = len(log["events"]), 0
        for part in card["cards"].values():
            for bout in part["competitions"]:
                row = to_fight(at, bout)
                if not row:
                    continue
                log["fights"].append(row)
                added += 1
                for side in bout["competitors"]:
                    a = side["athlete"]
                    born = round((today.year + today.month / 12 - a["age"] - .5) * 2) / 2 if a.get("age") else 0
                    log["fighters"][side["id"]] = [a["displayName"], (a.get("flag") or {}).get("alt", ""), born, inches(a.get("displayHeight")), inches(a.get("displayReach")), (a.get("stance") or {}).get("text", ""), a.get("color", ""), side.get("displayRecord", "")]
        if added:
            log["events"].append([event["id"], event["date"][:16], event["name"], ", ".join(filter(None, [place.get("city"), place.get("state") or place.get("country")]))])
    log["built"] = today.isoformat()
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_bytes(gzip.compress(json.dumps(log, separators=(",", ":"), ensure_ascii=False).encode("utf-8"), 9, mtime=0))
    ranks = rankings()
    if ranks:
        (OUT.parent / "rankings.json").write_text(json.dumps(ranks, separators=(",", ":"), ensure_ascii=False), "utf-8", newline="\n")
    print(f'{len(log["events"])} events, {len(log["fights"])} fights, {len(log["fighters"])} fighters, {OUT.stat().st_size // 1024} KB')


if __name__ == "__main__":
    main()
