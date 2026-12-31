import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import import_jobs as jobs
import server

FAKE = Path(__file__).resolve().parent / 'fake_engine.py'
PARALLEL = jobs.PARALLEL_CONSTANT


class ArgumentTests(unittest.TestCase):
    def test_parallel_is_explicit(self):
        state = {'dpi': 300, 'ornament_pass': True}
        group = jobs.recognition_args(['engine'], state, 'out', 'source.pdf', parallel=True)
        self.assertIn(PARALLEL, group)
        self.assertIn('-export', group)
        self.assertNotIn('-sheets', group)
        alone = jobs.recognition_args(['engine'], state, 'out', 'source.omr', export=False)
        self.assertNotIn(PARALLEL, alone)
        self.assertNotIn('-export', alone)
        self.assertEqual(alone[-1], 'source.omr')

    def test_explicit_small_note_switch(self):
        args = jobs.recognition_args(['engine'], {'dpi': 300, 'ornament_pass': True}, 'out', 'source.omr', small_notes=False)
        self.assertIn('org.audiveris.omr.sheet.ProcessingSwitches.smallHeads=false', args)
        self.assertNotIn('org.audiveris.omr.sheet.ProcessingSwitches.smallHeads=true', args)

    def test_plan_scales_with_resolution_and_memory(self):
        with patch.object(server, 'engine_heap_gb', return_value=9), patch.object(jobs.os, 'cpu_count', return_value=8), \
                patch.object(jobs, 'parallel_supported', return_value=True):
            group300, timeout300 = jobs.engine_plan({'dpi': 300})
            group600, timeout600 = jobs.engine_plan({'dpi': 600})
            self.assertEqual(group300, 4)
            self.assertEqual(group600, 1)
            self.assertGreater(timeout300, 600)
            self.assertEqual(timeout600, 2400)
            self.assertEqual(jobs.engine_plan({'dpi': 300}, total=2)[0], 2)
            self.assertEqual(jobs.engine_plan({'dpi': 300, 'sequential_only': True}), (1, 600))
        with patch.object(server, 'engine_heap_gb', return_value=3), patch.object(jobs, 'parallel_supported', return_value=True):
            self.assertEqual(jobs.engine_plan({'dpi': 300})[0], 1)
        with patch.object(server, 'engine_heap_gb', return_value=9), patch.object(jobs, 'parallel_supported', return_value=False):
            self.assertEqual(jobs.engine_plan({'dpi': 300})[0], 1)


class ProgressTests(unittest.TestCase):
    def test_interleaved_pages_report_pages_done(self):
        state = {}
        jobs.parse_progress('INFO [s] Book 560 | 9 sheets in a.pdf\n[s#1] StepMonitoring 98 | HEADS\n[s#2] StepMonitoring 98 | BEAMS\n[s#3] StepMonitoring 98 | LOAD', state)
        jobs.parse_progress('[s#1] Book 2050 | End of Stub#1', state)
        self.assertEqual(state['completed_pages'], [1])
        self.assertEqual(state['message'], '1 of 9 pages done · working on pages 2, 3')
        jobs.parse_progress('End of Stub#2\nEnd of Stub#3', state)
        self.assertEqual(state['completed'], 3)
        self.assertFalse(state['active_steps'])


    def test_parallel_phases_report_analysis_then_ordered_finish(self):
        state = {}
        jobs.parse_progress('INFO [s] Book 560 | 9 sheets in a.pdf\nINFO [] Book 1953 | Initial book processing until LINKS\n'
                            '[s#1] StepMonitoring 98 | HEADS\n[s#2] StepMonitoring 98 | BEAMS\n[s#1] SheetStub 1650 | Stub#1 storing', state)
        self.assertEqual(state['message'], 'Analysing pages in parallel: 1 of 9 analysed · working on page 2')
        jobs.parse_progress('INFO [] Book 2000 | Final book processing until PAGE\n[s#1] StepMonitoring 98 | RHYTHMS\nEnd of Stub#1', state)
        self.assertTrue(state['message'].startswith('Finishing pages in order: 1 of 9 done'))


class WorkerTests(unittest.TestCase):
    def run_job(self, total, group=4, **behaviour):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        calls = root / 'calls.jsonl'
        config = {'total': total, 'calls': str(calls), **behaviour}
        with patch.object(jobs, 'JOBS', root / 'jobs'), patch.object(jobs, 'CACHE', root / 'cache'):
            with patch.object(jobs.subprocess, 'Popen'):
                job = jobs.submit(b'not a real pdf', 'pdf', 'Score')
            with patch.dict(os.environ, {'FAKE_ENGINE_CONFIG': json.dumps(config)}), \
                    patch.object(server, 'engine_command', return_value=[sys.executable, str(FAKE)]), \
                    patch.object(jobs, 'pdf_page_count', return_value=total), \
                    patch.object(jobs, 'engine_plan', side_effect=lambda state, total=None: (1 if state.get('sequential_only') else group, 600)):
                jobs.run_worker(job['id'])
            state = jobs.status(job['id'])
            folder = jobs.job_folder(job['id'])
            cached = (jobs.CACHE / (job['id'] + '.json')).exists()
            outputs = sorted(p.name for p in folder.iterdir() if p.is_dir())
        return state, [json.loads(line) for line in calls.read_text().splitlines()], cached, outputs

    @staticmethod
    def sheets(call):
        args = call['args']
        if '-sheets' not in args:
            return None
        values = []
        for token in args[args.index('-sheets') + 1:]:
            if token.startswith('-'):
                break
            values.append(token)
        return values

    def test_whole_score_is_one_bounded_parallel_run(self):
        state, calls, cached, _ = self.run_job(5)
        self.assertEqual(state['status'], 'completed', state.get('message'))
        self.assertTrue(cached)
        self.assertEqual(len(calls), 1)
        self.assertIn(PARALLEL, calls[0]['args'])
        self.assertIn('-export', calls[0]['args'])
        self.assertIsNone(self.sheets(calls[0]))
        self.assertEqual(calls[0]['pages'], '4')
        self.assertEqual(state['completed_pages'], [1, 2, 3, 4, 5])

    def test_single_page_pool_does_not_request_parallel_mode(self):
        state, calls, _, _ = self.run_job(3, group=1)
        self.assertEqual(state['status'], 'completed', state.get('message'))
        self.assertNotIn(PARALLEL, calls[0]['args'])

    def test_failed_parallel_page_is_retried_sequentially(self):
        state, calls, _, _ = self.run_job(4, fail_parallel=[2])
        self.assertEqual(state['status'], 'completed', state.get('message'))
        self.assertEqual(len(calls), 2)
        self.assertNotIn(PARALLEL, calls[1]['args'])
        self.assertEqual(calls[1]['pages'], '1')
        self.assertIn('-export', calls[1]['args'])
        self.assertEqual(state['sequential_retry'], [2])

    def test_small_note_damage_reruns_whole_score_without_small_notes(self):
        state, calls, cached, outputs = self.run_job(3, small_chord=[2])
        self.assertEqual(state['status'], 'completed', state.get('message'))
        self.assertTrue(cached)
        self.assertTrue(state['small_note_fallback'])
        self.assertEqual(state['initial_rhythm_errors'][0]['page'], 2)
        self.assertEqual(outputs, ['output', 'output-small-note-recovery-300'])
        self.assertEqual(len(calls), 2)
        self.assertIn('org.audiveris.omr.sheet.ProcessingSwitches.smallHeads=true', calls[0]['args'])
        self.assertIn('org.audiveris.omr.sheet.ProcessingSwitches.smallHeads=false', calls[1]['args'])
        self.assertIn(PARALLEL, calls[1]['args'])
        self.assertNotIn('-force', calls[1]['args'])
        self.assertIn('without small-note detection', ' '.join(state['notes']).lower())

    def test_page_that_always_fails_is_reported_not_exported(self):
        state, calls, cached, _ = self.run_job(4, fail_always=[2])
        self.assertEqual(state['status'], 'failed')
        self.assertEqual(state['failed_pages'], [2])
        self.assertIn('pages 2', state['message'])
        self.assertFalse(cached)
        self.assertEqual(len(calls), 2)

    def test_pause_stops_at_a_saved_page_and_resume_finishes(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        with patch.object(jobs, 'JOBS', root / 'jobs'), patch.object(jobs, 'CACHE', root / 'cache'):
            with patch.object(jobs.subprocess, 'Popen'):
                job = jobs.submit(b'scan', 'pdf', 'Score')
            folder = jobs.job_folder(job['id'])
            config = {'total': 4, 'calls': str(root / 'calls.jsonl'), 'pause_file': str(folder / 'cancel')}
            with patch.dict(os.environ, {'FAKE_ENGINE_CONFIG': json.dumps(config)}), \
                    patch.object(server, 'engine_command', return_value=[sys.executable, str(FAKE)]), \
                    patch.object(jobs, 'pdf_page_count', return_value=4), patch.object(jobs, 'engine_plan', return_value=(2, 600)):
                jobs.run_worker(job['id'])
                paused = jobs.status(job['id'])
                self.assertEqual(paused['status'], 'paused')
                self.assertEqual(paused['completed_pages'], [1])
                self.assertFalse((folder / 'cancel').exists())
                # Point the fake's pause trigger elsewhere so the resumed run is not paused again.
                config['pause_file'] = str(root / 'already-paused')
                (root / 'already-paused').write_text('')
                with patch.dict(os.environ, {'FAKE_ENGINE_CONFIG': json.dumps(config)}):
                    jobs.run_worker(job['id'])
                resumed = jobs.status(job['id'])
        self.assertEqual(resumed['status'], 'completed', resumed.get('message'))
        self.assertEqual(resumed['completed_pages'], [1, 2, 3, 4])
        self.assertTrue(resumed['resumed'])


if __name__ == '__main__':
    unittest.main()
