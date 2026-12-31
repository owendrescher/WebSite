#!/usr/bin/env python3
"""Publish pre-day HR features. Standard library only; no target-day outcomes.

python tools/build_hr_snapshots.py --season 2026
python tools/build_hr_snapshots.py --season 2026 --through 2026-09-28 --download
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import gzip
import io
import json
import math
from pathlib import Path
import time
from urllib.request import Request, urlopen
from urllib.parse import urlencode
from concurrent.futures import ThreadPoolExecutor

ROOT = Path(__file__).resolve().parents[1]
METRICS = ['pa', 'hr', 'k', 'bb', 'ab', 'hits', 'tb', 'bbe', 'evSum', 'evN',
           'hard', 'barrel', 'air', 'pull', 'oppo', 'sprayN', 'pitches', 'swings',
           'whiffs', 'veloSum', 'veloN', 'laSum', 'laN', 'outs', 'xbh']
I = {k: i for i, k in enumerate(METRICS)}
AB = {'single', 'double', 'triple', 'home_run', 'field_out', 'force_out',
      'grounded_into_double_play', 'field_error', 'fielders_choice',
      'fielders_choice_out', 'strikeout', 'strikeout_double_play', 'double_play', 'triple_play'}
PA = AB | {'walk', 'intent_walk', 'hit_by_pitch', 'sac_fly', 'sac_bunt',
           'sac_fly_double_play', 'sac_bunt_double_play', 'catcher_interf'}
BASES = {'single': 1, 'double': 2, 'triple': 3, 'home_run': 4}
# Outs credited on the play. Baserunning outs on non-terminal rows (caught stealing, pickoffs) count too.
OUTS = {'strikeout': 1, 'field_out': 1, 'force_out': 1, 'fielders_choice_out': 1, 'sac_fly': 1,
        'sac_bunt': 1, 'other_out': 1, 'grounded_into_double_play': 2, 'double_play': 2,
        'strikeout_double_play': 2, 'sac_fly_double_play': 2, 'sac_bunt_double_play': 2, 'triple_play': 3}
LOG_KEEP = 20
# Per-game lines for recent form. Batter: one row per game; pitcher: one row per appearance.
BATTER_LOG = ['date', 'pa', 'ab', 'hits', 'xbh', 'hr', 'bb', 'k', 'tb', 'bbe', 'barrel', 'hard']
PITCHER_LOG = ['date', 'start', 'outs', 'pa', 'hits', 'hr', 'bb', 'k', 'pitches', 'tb', 'ab']
SWINGS = {'swinging_strike', 'swinging_strike_blocked', 'foul_tip', 'foul',
          'hit_into_play', 'foul_bunt', 'missed_bunt', 'bunt_foul_tip'}


def number(value):
    try:
        x = float(value)
        return x if math.isfinite(x) else None
    except (ValueError, TypeError):
        return None


def get_json(url):
    with urlopen(Request(url, headers={'User-Agent': 'MLB-HR-Lab/1.0'}), timeout=40) as r:
        return json.load(r)


def dump(path, payload, compressed=False):
    path.parent.mkdir(parents=True, exist_ok=True)
    data = json.dumps(payload, separators=(',', ':'), ensure_ascii=False, allow_nan=False).encode()
    if compressed:
        data = gzip.compress(data, compresslevel=6, mtime=0)
    temp = path.with_suffix(path.suffix + '.tmp')
    temp.write_bytes(data)
    temp.replace(path)


def dates(start, end):
    while start <= end:
        yield start
        start += dt.timedelta(days=1)


def download(day, cache):
    path = cache / (day.isoformat() + '.csv.gz')
    if path.exists():
        return path
    query = urlencode({'all': 'true', 'type': 'details', 'player_type': 'pitcher',
                       'game_date_gt': day.isoformat(), 'game_date_lt': day.isoformat(),
                       'hfGT': 'R|', 'min_pitches': 0, 'min_results': 0})
    for attempt in range(3):
        try:
            with urlopen(Request('https://baseballsavant.mlb.com/statcast_search/csv?' + query,
                                 headers={'User-Agent': 'MLB-HR-Lab/1.0'}), timeout=90) as r:
                data = r.read()
            # Empty CSVs must still carry a schema. An HTML/error body must not become a day.
            reader = csv.DictReader(io.StringIO(data.decode('utf-8-sig')))
            if not {'game_date', 'batter', 'pitcher', 'game_pk'}.issubset(reader.fieldnames or []):
                raise ValueError('Savant response has no pitch schema')
            cache.mkdir(parents=True, exist_ok=True)
            temp = path.with_suffix('.tmp')
            temp.write_bytes(gzip.compress(data, compresslevel=6, mtime=0))
            temp.replace(path)
            print('Downloaded', day, flush=True)
            return path
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


def metric(row):
    v = [0] * len(METRICS)
    event = row.get('events', '')
    v[I['pa']] = int(event in PA)
    v[I['hr']] = int(event == 'home_run')
    v[I['k']] = int(event in {'strikeout', 'strikeout_double_play'})
    v[I['bb']] = int(event in {'walk', 'intent_walk'})
    v[I['ab']] = int(event in AB)
    v[I['hits']] = int(event in BASES)
    v[I['tb']] = BASES.get(event, 0)
    v[I['xbh']] = int(event in {'double', 'triple', 'home_run'})
    v[I['outs']] = OUTS.get(event, 0) or int(event.startswith(('caught_stealing', 'pickoff_caught_stealing')))
    # Only terminal PA rows contribute batted-ball measures; all pitches contribute arsenal usage.
    bbe = event in PA and bool(row.get('bb_type'))
    v[I['bbe']] = int(bbe)
    ev, la = number(row.get('launch_speed')), number(row.get('launch_angle'))
    if bbe and ev is not None:
        v[I['evSum']], v[I['evN']] = ev, 1
        v[I['hard']] = int(ev >= 95)
    if bbe and la is not None:
        v[I['laSum']], v[I['laN']] = la, 1
    v[I['barrel']] = int(bbe and row.get('launch_speed_angle') == '6')
    v[I['air']] = int(bbe and row.get('bb_type') in {'fly_ball', 'line_drive'})
    x, y = number(row.get('hc_x')), number(row.get('hc_y'))
    if bbe and x is not None and y is not None and y < 198.27 and row.get('stand') in {'R', 'L'}:
        angle = math.degrees(math.atan2(x - 125.42, 198.27 - y))
        pull_angle = -angle if row['stand'] == 'R' else angle
        v[I['sprayN']] = 1
        v[I['pull']] = int(pull_angle > 15)
        v[I['oppo']] = int(pull_angle < -15)
    v[I['pitches']] = int(bool(row.get('pitch_type')) or bool(row.get('description')))
    v[I['swings']] = int(row.get('description') in SWINGS)
    v[I['whiffs']] = int(row.get('description') in {'swinging_strike', 'swinging_strike_blocked', 'missed_bunt'})
    velocity = number(row.get('release_speed'))
    if velocity is not None:
        v[I['veloSum']], v[I['veloN']] = velocity, 1
    return v


def add(bag, key, v):
    if key not in bag:
        bag[key] = v.copy()
    else:
        a = bag[key]
        for i, x in enumerate(v):
            a[i] += x


def add_role(bag, hand, pitch, v):
    add(bag, 'all', v)
    add(bag, hand, v)
    if pitch:
        add(bag, pitch + ':' + hand, v)


def player(players, pid, names):
    if pid not in players:
        players[pid] = {'name': names.get(pid, 'Player ' + pid), 'team': '', 'bats': '',
                        'throws': '', 'b': {}, 'p': {}}
    return players[pid]


def read_day(path, day):
    with gzip.open(path, 'rt', encoding='utf-8-sig', newline='') as f:
        reader = csv.DictReader(f)
        if not {'game_date', 'batter', 'pitcher', 'game_pk'}.issubset(reader.fieldnames or []):
            # Existing ingestion cache uses a truly empty CSV for off days.
            if path.stat().st_size < 100 and not reader.fieldnames:
                return []
            raise ValueError(f'{path.name}: invalid CSV schema')
        rows = list(reader)
    for r in rows:
        if r.get('game_date', '')[:10] != day:
            raise ValueError(f'{path.name}: row outside its date partition')
    rows = [r for r in rows if r.get('game_type') == 'R']
    rows.sort(key=lambda r: (int(r['game_pk']), int(r['at_bat_number']), int(r.get('pitch_number') or 0)))
    seen = set()
    result = []
    for row in rows:
        key = (row['game_pk'], row['at_bat_number'], row.get('pitch_number'))
        if key not in seen:
            seen.add(key)
            result.append(row)
    return result


def log_line(fields, date, start=0):
    return {'date': date, 'start': start, **{f: 0 for f in fields if f not in ('date', 'start')}}


def ingest(rows, day, state, schedule, names):
    games = {}
    lines = {}  # (kind, pid, game) -> per-game line, appended to logs after the day is complete
    for r in rows:
        game_id = str(r['game_pk'])
        meta = schedule.get(game_id)
        if not meta:
            raise ValueError(f'{day}: no schedule metadata for game {game_id}')
        # A suspended/resumed game can carry its original game_date on later pitches.
        # Exclude its entire feature history rather than backdating those outcomes.
        if meta['delayed']:
            state['excluded'].add(game_id)
            continue
        home_batting = r.get('inning_topbot') == 'Bot'
        side = 'home' if home_batting else 'away'
        team = meta[side]
        defense = meta['away' if home_batting else 'home']
        batter_id, pitcher_id = str(r['batter']), str(r['pitcher'])
        stand, throws = r.get('stand', 'U'), r.get('p_throws', 'U')
        pitch = r.get('pitch_type', '')
        game = games.setdefault(game_id, {'date': day, 'id': game_id, 'home': meta['home'],
                                         'away': meta['away'], 'lineups': {}, 'starters': {}, 'pa': {}})
        lineup = game['lineups'].setdefault(team, [])
        if batter_id not in lineup and len(lineup) < 9:
            lineup.append(batter_id)
        game['starters'].setdefault(defense, {'id': pitcher_id, 'hand': throws})
        b, p = player(state['players'], batter_id, names), player(state['players'], pitcher_id, names)
        b['team'], p['team'] = team, defense
        b['bats'] = 'S' if b['bats'] and b['bats'] != stand else stand
        p['throws'] = throws
        v = metric(r)
        game['pa'][batter_id] = game['pa'].get(batter_id, 0) + v[I['pa']]
        add_role(b['b'], throws, pitch, v)
        bl = lines.setdefault(('b', batter_id, game_id), log_line(BATTER_LOG, day))
        for f in BATTER_LOG[1:]:
            bl[f] += v[I[f]]
        pl = lines.setdefault(('p', pitcher_id, game_id),
                              log_line(PITCHER_LOG, day, int(pitcher_id == game['starters'][defense]['id'])))
        for f in PITCHER_LOG[2:]:
            pl[f] += v[I[f]]
        add_role(p['p'], stand, pitch, v)
        add(state['league'], 'all', v)
        add(state['league'], stand, v)
        add(state['league'], stand + ':' + throws, v)
        park = state['parks'].setdefault(meta['venue'], {})
        add(park, stand, v)
        # Direction-specific air-ball conversion is a modest spray/park modifier.
        if v[I['air']] and v[I['sprayN']]:
            direction = 'pull' if v[I['pull']] else 'oppo' if v[I['oppo']] else 'center'
            add(park, stand + ':' + direction, v)
            add(state['league'], stand + ':' + direction, v)
        if pitcher_id != game['starters'][defense]['id']:
            bullpen = state['bullpens'].setdefault(defense, {})
            add(bullpen, 'all', v)
            add(bullpen, stand, v)
    state['games'].extend(games.values())
    for (kind, pid, game_id), line in sorted(lines.items(), key=lambda x: int(x[0][2])):
        fields = BATTER_LOG if kind == 'b' else PITCHER_LOG
        if kind == 'b' and not line['pa']:
            continue
        log = state['logs'].setdefault(pid, {'b': [], 'p': []})[kind]
        log.append([line[f] for f in fields])
        del log[:-LOG_KEEP]
    state['games'] = [g for g in state['games'] if (dt.date.fromisoformat(day) - dt.date.fromisoformat(g['date'])).days < 30]


def schedule_metadata(data):
    result = {}
    for date in data.get('dates', []):
        for g in date.get('games', []):
            # Original scheduled date is not a safe event timestamp after a suspension.
            delayed = any(g.get(k) for k in ('resumeDate', 'resumeGameDate', 'resumedFrom', 'resumedFromDate'))
            result[str(g['gamePk'])] = {
                'home': str(g['teams']['home']['team']['id']), 'away': str(g['teams']['away']['team']['id']),
                'venue': str(g['venue']['id']), 'delayed': delayed, 'date': g['officialDate'],
                'completed': g.get('status', {}).get('abstractGameState') == 'Final'
                             and g.get('status', {}).get('detailedState') not in {'Postponed', 'Cancelled'},
            }
    return result


def build(args):
    season = args.season
    cache = args.cache or ROOT / 'data' / 'savant' / 'cache' / str(season)
    output = args.output or ROOT / 'data' / 'hr-projections'
    start = dt.date(season, 3, 1)
    existing = sorted(cache.glob('????-??-??.csv.gz'))
    if not existing and not args.download:
        raise ValueError('No daily pitch cache. Use --download --through YYYY-MM-DD.')
    through = dt.date.fromisoformat(args.through) if args.through else dt.date.fromisoformat(existing[-1].name[:10]) + dt.timedelta(days=1)
    if through.year != season or through <= start or through > dt.date.today():
        raise ValueError('--through must be a past/current target date in the selected season after March 1')
    days = list(dates(start, through - dt.timedelta(days=1)))
    if args.download:
        with ThreadPoolExecutor(max_workers=3) as pool:
            list(pool.map(lambda day: download(day, cache), days))
    missing = [str(d) for d in days if not (cache / (str(d) + '.csv.gz')).exists()]
    if missing:
        raise ValueError('Missing daily inputs (no partial snapshot published): ' + ', '.join(missing[:10]))
    schedule_path = output / 'cache' / f'schedule-{season}.json'
    if schedule_path.exists() and not args.refresh_schedule:
        schedule_data = json.loads(schedule_path.read_text(encoding='utf-8'))
    else:
        schedule_data = get_json(f'https://statsapi.mlb.com/api/v1/schedule?sportId=1&season={season}&gameTypes=R')
        dump(schedule_path, schedule_data)
    schedule = schedule_metadata(schedule_data)
    names_path = ROOT / 'data' / 'savant' / 'player_names.json'
    names = json.loads(names_path.read_text(encoding='utf-8')) if names_path.exists() else {}
    state = {'players': {}, 'league': {}, 'parks': {}, 'bullpens': {}, 'games': [], 'excluded': set(), 'logs': {}}
    published = []
    for day in days:
        rows = read_day(cache / (str(day) + '.csv.gz'), str(day))
        expected = {key for key, g in schedule.items() if g['date'] == str(day) and g['completed'] and not g['delayed']}
        seen = {str(r['game_pk']) for r in rows}
        if expected - seen:
            raise ValueError(f'{day}: completed game(s) absent from raw data: {sorted(expected - seen)}')
        ingest(rows, str(day), state, schedule, names)
        target = str(day + dt.timedelta(days=1))
        # Serialize immediately, before processing any pitch on the target date.
        payload = {'schema': 1, 'date': target, 'through': str(day), 'start': str(start),
                   'metrics': METRICS, 'players': state['players'], 'league': state['league'],
                   'parks': state['parks'], 'bullpens': state['bullpens'], 'recentGames': state['games'],
                   'logs': state['logs'], 'logFields': {'b': BATTER_LOG, 'p': PITCHER_LOG},
                   'excludedDelayedGames': sorted(state['excluded']), 'historyDays': (day - start).days + 1,
                   'leaguePA': state['league'].get('all', [0])[0]}
        path = output / str(season) / (target + '.json.gz')
        dump(path, payload, compressed=True)
        published.append({'date': target, 'bytes': path.stat().st_size, 'pa': payload['leaguePA'],
                          'games': sum(g['date'] == target for g in schedule.values())})
        if day.day == 1 or day == days[-1]:
            print(f'Snapshot {target}: {len(state["players"])} players, {path.stat().st_size:,} bytes', flush=True)
    manifest_path = output / 'manifest.json'
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {'schema': 1, 'seasons': {}}
    manifest['seasons'][str(season)] = {'first': published[0]['date'], 'last': published[-1]['date'],
                                      'regularSeasonEndDate': max(g['date'] for g in schedule.values()),
                                      'dates': published, 'source': 'Baseball Savant daily regular-season pitch exports',
                                      'generatedAt': dt.datetime.now(dt.timezone.utc).isoformat()}
    dump(manifest_path, manifest)
    print(f'Published {len(published)} isolated snapshots; {sum(x["bytes"] for x in published):,} compressed bytes.', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--season', type=int, required=True)
    parser.add_argument('--through', help='Last target date (exclusive statistics cutoff)')
    parser.add_argument('--download', action='store_true', help='Fetch missing daily raw CSVs')
    parser.add_argument('--refresh-schedule', action='store_true')
    parser.add_argument('--cache', type=Path)
    parser.add_argument('--output', type=Path)
    build(parser.parse_args())
