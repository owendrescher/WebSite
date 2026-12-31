"""Temporal isolation and raw-feature integrity tests; no network required."""
import argparse
import csv
import gzip
import io
import json
from pathlib import Path
import tempfile
import unittest

import build_hr_snapshots as hr


def pitch(day='2026-03-01', game='1', event='home_run', batter='10', pitcher='20', **extra):
    row = dict(game_date=day, game_pk=game, game_type='R', batter=batter, pitcher=pitcher,
               events=event, description='hit_into_play', at_bat_number='1', pitch_number='1',
               inning_topbot='Top', stand='L', p_throws='R', pitch_type='FF',
               bb_type='fly_ball', launch_speed='104', launch_angle='28', launch_speed_angle='6',
               hc_x='170', hc_y='100', release_speed='95')
    row.update(extra)
    return row


class SnapshotTests(unittest.TestCase):
    def test_terminal_outcomes_and_spray(self):
        v = hr.metric(pitch())
        self.assertEqual(v[hr.I['pa']], 1)
        self.assertEqual(v[hr.I['hr']], 1)
        self.assertEqual(v[hr.I['barrel']], 1)
        self.assertEqual(v[hr.I['pull']], 1)  # LHB positive-X pull side
        self.assertEqual(hr.metric(pitch(stand='R'))[hr.I['oppo']], 1)
        v = hr.metric(pitch(event='', description='foul'))
        self.assertEqual(v[hr.I['pa']], 0)
        self.assertEqual(v[hr.I['bbe']], 0)
        self.assertEqual(v[hr.I['pitches']], 1)

    def test_missing_tracking_stays_missing(self):
        v = hr.metric(pitch(launch_speed='', launch_angle='', hc_x='', hc_y=''))
        for metric in ['evN', 'laN', 'sprayN']:
            self.assertEqual(v[hr.I[metric]], 0)

    def test_walk_not_at_bat(self):
        v = hr.metric(pitch(event='walk', bb_type='', launch_speed='', launch_angle=''))
        self.assertEqual(v[hr.I['pa']], 1)
        self.assertEqual(v[hr.I['ab']], 0)
        self.assertEqual(v[hr.I['bb']], 1)

    def test_suspended_games_excluded(self):
        state = dict(players={}, league={}, parks={}, bullpens={}, games=[], excluded=set(), logs={})
        hr.ingest([pitch()], '2026-03-01', state,
                  {'1': {'home': '1', 'away': '2', 'venue': '3', 'delayed': True}}, {})
        self.assertEqual(state['players'], {})
        self.assertEqual(state['excluded'], {'1'})

    def test_outs_and_game_logs(self):
        self.assertEqual(hr.metric(pitch(event='grounded_into_double_play'))[hr.I['outs']], 2)
        self.assertEqual(hr.metric(pitch(event='caught_stealing_2b'))[hr.I['outs']], 1)
        self.assertEqual(hr.metric(pitch(event='double'))[hr.I['xbh']], 1)
        state = dict(players={}, league={}, parks={}, bullpens={}, games=[], excluded=set(), logs={})
        meta = {'1': {'home': '1', 'away': '2', 'venue': '3', 'delayed': False}}
        hr.ingest([pitch(), pitch(event='strikeout', at_bat_number='2')], '2026-03-01', state, meta, {})
        b = dict(zip(hr.BATTER_LOG, state['logs']['10']['b'][0]))
        p = dict(zip(hr.PITCHER_LOG, state['logs']['20']['p'][0]))
        self.assertEqual((b['date'], b['pa'], b['hr'], b['k']), ('2026-03-01', 2, 1, 1))
        self.assertEqual((p['start'], p['outs'], p['hr'], p['k']), (1, 1, 1, 1))
        for day in range(2, 25):
            meta[str(day + 1)] = {**meta['1']}
            hr.ingest([pitch(game=str(day + 1), day=f'2026-03-{day:02d}')], f'2026-03-{day:02d}', state, meta, {})
        self.assertEqual(len(state['logs']['10']['b']), hr.LOG_KEEP)

    def write_csv(self, root, day, rows):
        text = io.StringIO()
        writer = csv.DictWriter(text, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
        path = root / f'{day}.csv.gz'
        path.write_bytes(gzip.compress(text.getvalue().encode()))
        return path

    def test_future_partition_rejected_and_duplicates_removed(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            path = self.write_csv(root, '2026-03-01', [pitch(), pitch()])
            self.assertEqual(len(hr.read_day(path, '2026-03-01')), 1)
            path = self.write_csv(root, '2026-03-01', [pitch(day='2026-03-02')])
            with self.assertRaisesRegex(ValueError, 'outside its date'):
                hr.read_day(path, '2026-03-01')

    def test_future_outcomes_cannot_change_published_past(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            cache = root / 'raw'
            cache.mkdir()
            output = root / 'published'
            self.write_csv(cache, '2026-03-01', [pitch()])
            self.write_csv(cache, '2026-03-02', [pitch(day='2026-03-02', game='2', event='strikeout')])
            schedule = {'dates': [{'games': [dict(gamePk=i, officialDate=f'2026-03-0{i}',
                          teams={'home': {'team': {'id': 1}}, 'away': {'team': {'id': 2}}},
                          venue={'id': 3}) for i in [1, 2]]}]}
            hr.dump(output / 'cache' / 'schedule-2026.json', schedule)
            args = argparse.Namespace(season=2026, cache=cache, output=output, through='2026-03-03',
                                      download=False, refresh_schedule=False)
            hr.build(args)
            earlier = output / '2026' / '2026-03-02.json.gz'
            later = output / '2026' / '2026-03-03.json.gz'
            before = earlier.read_bytes()
            later_before = later.read_bytes()
            self.write_csv(cache, '2026-03-02', [pitch(day='2026-03-02', game='2', event='home_run')])
            hr.build(args)
            self.assertEqual(before, earlier.read_bytes())
            self.assertNotEqual(later_before, later.read_bytes())
            snap = json.loads(gzip.decompress(before))
            self.assertEqual(snap['through'], '2026-03-01')
            self.assertEqual(snap['leaguePA'], 1)
            self.assertNotIn('pitcher_days_until_next_game', str(snap))


if __name__ == '__main__':
    unittest.main()
