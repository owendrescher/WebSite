"""Season logs for the NHL and NBA Game Centers.

    python shared/arena/build_season_log.py nhl 2027        one league and season (2027 means 2026-27)
    python shared/arena/build_season_log.py nba 2027 --all  start over instead of adding new games

Writes <league>/data/<season>.json.gz (one short line per player per game) and
<league>/data/<season>-shots.json.gz (where every shot was taken from).
Running it again only downloads new games, plus the last three days in case of corrections.
The pages add newer games themselves, so this only needs running now and then to keep them quick to open.

The line formats here must match normalizeGame() in core.js. Standard library only.
"""
import datetime as dt
import gzip
import json
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

CODE = Path(__file__).resolve().parents[2]
SPORT = {"nhl": "hockey/nhl", "nba": "basketball/nba"}
SITE = "https://site.api.espn.com/apis/site/v2/sports"
TABLE = "https://site.api.espn.com/apis/v2/sports"


def get(url, tries=4):
    for turn in range(tries):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Encoding": "gzip"})
            with urllib.request.urlopen(request, timeout=40) as reply:
                body = reply.read()
            return json.loads(gzip.decompress(body) if body[:2] == b"\x1f\x8b" else body)
        except (OSError, ValueError) as error:
            if turn == tries - 1 or (isinstance(error, urllib.error.HTTPError) and error.code == 404):
                raise
            time.sleep(1.5 * (turn + 1))


def eastern_day(stamp):
    """The US Eastern calendar day of a UTC time, which is how both leagues date their games."""
    when = dt.datetime.fromisoformat(stamp.replace("Z", "+00:00")).replace(tzinfo=None)
    march, november = dt.datetime(when.year, 3, 8, 7), dt.datetime(when.year, 11, 1, 6)
    start = march + dt.timedelta(days=(6 - march.weekday()) % 7)
    end = november + dt.timedelta(days=(6 - november.weekday()) % 7)
    return (when - dt.timedelta(hours=4 if start <= when < end else 5)).date().isoformat()


def number(text):
    try:
        return int(float(str(text).replace("+", "")))
    except ValueError:
        return 0


def seconds(text):
    parts = str(text or "0").split(":")
    return number(parts[0]) * 60 + (number(parts[1]) if len(parts) > 1 else 0)


def split(text):
    made, _, tried = str(text or "0-0").partition("-")
    return [number(made), number(tried)]


def player_row(entry):
    who = entry["athlete"]
    return [who.get("displayName", ""), who.get("shortName", ""), (who.get("position") or {}).get("abbreviation", ""), str(who.get("jersey", ""))]


def nhl_lines(summary, playoffs):
    power, shots, sides = {}, [], {}
    for play in summary.get("plays") or []:
        period, team = play["period"]["number"], (play.get("team") or {}).get("id")
        kind, spot = play["type"]["text"], play.get("coordinate") or {}
        if (period > 4 and not playoffs) or not team or kind not in ("Goal", "Shot", "Missed") or abs(spot.get("x", 999)) > 100:
            continue
        people = play.get("participants") or []
        if not people:
            continue
        if kind == "Goal" and (play.get("strength") or {}).get("text") == "Power Play":
            for index, one in enumerate(people):
                if one.get("type") in ("scorer", "assister"):
                    power.setdefault(one["athlete"]["id"], [0, 0])[0 if one["type"] == "scorer" else 1] += 1
        shots.append([people[0]["athlete"]["id"], team, period, spot["x"], spot["y"], {"Goal": 1, "Shot": 0, "Missed": 2}[kind]])
        key = (team, period)
        sides[key] = sides.get(key, 0) + (1 if spot["x"] > 0 else -1)
    # Teams change ends each period. Turn every shot so that the net is on the right.
    kept = [[who, *((x, y) if sides[(team, period)] >= 0 else (-x, -y)), how] for who, team, period, x, y, how in shots]
    lines, people = {}, {}
    for side in summary["boxscore"].get("players") or []:
        skaters, goalies = [], []
        for group in side["statistics"]:
            for entry in group["athletes"]:
                if not entry.get("stats"):
                    continue
                stat, who = dict(zip(group["keys"], entry["stats"])), entry["athlete"]["id"]
                people[who] = player_row(entry)
                if group["name"] == "goalies":
                    goalies.append([who, number(stat["saves"]), number(stat["shotsAgainst"]), number(stat["goalsAgainst"]), seconds(stat["timeOnIce"])])
                else:
                    ppg, ppa = power.get(who, [0, 0])
                    skaters.append([who, number(stat["goals"]), number(stat["assists"]), number(stat["shotsTotal"]), number(stat["plusMinus"]),
                                    seconds(stat["timeOnIce"]), seconds(stat["powerPlayTimeOnIce"]), number(stat["hits"]), number(stat["blockedShots"]),
                                    number(stat["takeaways"]), number(stat["giveaways"]), number(stat["faceoffsWon"]), number(stat["faceoffsLost"]),
                                    number(stat["penaltyMinutes"]), ppg, ppa])
        lines[side["team"]["id"]] = {"p": [s for s in skaters if s[5] > 0], "g": [g for g in goalies if g[4] > 0]}
    for side in summary["boxscore"].get("teams") or []:
        stat = {one["name"]: one["displayValue"] for one in side["statistics"]}
        lines.setdefault(side["team"]["id"], {"p": [], "g": []})["t"] = [number(stat.get("powerPlayGoals", 0)), number(stat.get("powerPlayOpportunities", 0))]
    return lines, people, kept


def nba_lines(summary, playoffs):
    dunks, kept, lines, people = {}, [], {}, {}
    for play in summary.get("plays") or []:
        who = ((play.get("participants") or [{}])[0].get("athlete") or {}).get("id")
        if not play.get("shootingPlay") or not who or "Free Throw" in play["type"]["text"]:
            continue
        made, spot = bool(play.get("scoringPlay")), play.get("coordinate") or {}
        if made and "dunk" in play["type"]["text"].lower():
            dunks[who] = dunks.get(who, 0) + 1
        if 0 <= spot.get("x", -1) <= 50 and -6 <= spot.get("y", -99) <= 90:
            three = play.get("pointsAttempted") == 3 or play.get("scoreValue") == 3 or "three point" in play.get("text", "")
            kept.append([who, spot["x"], spot["y"], int(made) + (2 if three else 0)])
    for side in summary["boxscore"].get("players") or []:
        rows = []
        for group in side["statistics"]:
            for entry in group["athletes"]:
                if entry.get("didNotPlay") or not entry.get("stats"):
                    continue
                stat, who = dict(zip(group["keys"], entry["stats"])), entry["athlete"]["id"]
                people[who] = player_row(entry)
                rows.append([who, int(bool(entry.get("starter"))), number(stat["minutes"]), number(stat["points"]),
                             *split(stat["fieldGoalsMade-fieldGoalsAttempted"]), *split(stat["threePointFieldGoalsMade-threePointFieldGoalsAttempted"]),
                             *split(stat["freeThrowsMade-freeThrowsAttempted"]), number(stat["rebounds"]), number(stat["offensiveRebounds"]),
                             number(stat["assists"]), number(stat["turnovers"]), number(stat["steals"]), number(stat["blocks"]),
                             number(stat["fouls"]), number(stat["plusMinus"]), dunks.get(who, 0)])
        lines[side["team"]["id"]] = {"p": [r for r in rows if r[2] > 0]}
    return lines, people, kept


def load(path):
    return json.loads(gzip.decompress(path.read_bytes())) if path.is_file() else None


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(".tmp")
    temp.write_bytes(gzip.compress(json.dumps(data, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0))
    temp.replace(path)
    print(f"  {path.relative_to(CODE)}  {path.stat().st_size // 1024} KB")


def build(league, season, fresh=False):
    sport, folder = SPORT[league], CODE / league / "data"
    old = None if fresh else load(folder / f"{season}.json.gz")
    old_shots = (None if fresh else load(folder / f"{season}-shots.json.gz")) or {}
    teams = {}
    for conference in get(f"{TABLE}/{sport}/standings?level=3&season={season}")["children"]:
        for division in conference.get("children") or [conference]:
            for entry in division["standings"]["entries"]:
                team = entry["team"]
                teams[team["id"]] = [team["abbreviation"], team["displayName"], conference["name"].replace(" Conference", ""), division["name"].replace(" Division", "")]

    today, found = eastern_day(dt.datetime.now(dt.timezone.utc).isoformat()), []
    for month in [(season - 1, m) for m in (9, 10, 11, 12)] + [(season, m) for m in range(1, 8)]:
        if "%d-%02d" % month > today[:7]:
            break
        found += get(f"{SITE}/{sport}/scoreboard?dates={month[0]}{month[1]:02d}&limit=600").get("events") or []
    games = {}
    for event in found:
        match = event["competitions"][0]
        sides = {one["homeAway"]: one for one in match["competitors"]}
        if event["season"]["type"] not in (2, 3, 5) or event["season"]["year"] != season or not event["status"]["type"].get("completed"):
            continue
        if any(sides[s]["team"]["id"] not in teams for s in ("home", "away")) or event["status"]["type"]["name"] != "STATUS_FINAL":
            continue
        note = next((n.get("headline", "") for n in match.get("notes") or []), "")
        games[event["id"]] = [event["id"], eastern_day(event["date"]), sides["away"]["team"]["id"], sides["home"]["team"]["id"],
                              number(sides["away"]["score"]), number(sides["home"]["score"]), event["status"]["period"], event["season"]["type"], note]
    known = {g[0]: g for g in (old or {}).get("games", [])}
    recheck = (dt.date.fromisoformat(today) - dt.timedelta(days=3)).isoformat()
    wanted = [g for g in games.values() if g[0] not in known or g[1] >= recheck]
    print(f"{league} {season}: {len(games)} finished games, {len(wanted)} to download")

    people = (old or {}).get("players", {})
    reader = nhl_lines if league == "nhl" else nba_lines

    def one(game):
        try:
            return game, reader(get(f"{SITE}/{sport}/summary?event={game[0]}"), game[7] != 2)
        except (OSError, KeyError, ValueError) as error:
            print(f"  skipped {game[0]} on {game[1]}: {type(error).__name__} {error}")
            return game, None

    with ThreadPoolExecutor(6) as pool:
        for count, (game, result) in enumerate(pool.map(one, wanted), 1):
            if result and all(result[0].get(t, {}).get("p") for t in (game[2], game[3])):
                lines, names, shots = result
                known[game[0]] = game + [lines[game[2]], lines[game[3]]]
                people.update(names)
                old_shots[game[0]] = shots
            elif result:
                print(f"  skipped {game[0]} on {game[1]}: no box score")
            if count % 100 == 0:
                print(f"  {count}/{len(wanted)}", flush=True)
    ordered = sorted(known.values(), key=lambda g: (g[1], g[0]))
    if not ordered:
        return print("  nothing to save")
    save(folder / f"{season}.json.gz", {"league": league, "season": season, "built": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
                                        "through": ordered[-1][1], "teams": teams, "players": people, "games": ordered})
    save(folder / f"{season}-shots.json.gz", old_shots)


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in SPORT:
        sys.exit(__doc__)
    build(sys.argv[1], int(sys.argv[2]), "--all" in sys.argv)
