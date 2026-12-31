import io
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch
import zipfile
import threading
import tempfile
import urllib.request
import urllib.error

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
import import_jobs
from recognition import enrich, source_metadata


class ImportTests(unittest.TestCase):
    def test_movement_names_from_ocr_words(self):
        xml = '<score-partwise><movement-title>Violoncello</movement-title><part><measure><direction><direction-type><words>Allemande (q = 72)</words></direction-type></direction></measure></part></score-partwise>'
        self.assertEqual(enrich(xml, 'Movement 2')['name'], 'Allemande')

    def test_verified_metronome_unit(self):
        xml = '<score-partwise><part><measure><attributes/></measure></part></score-partwise>'
        result = enrich(xml, 'Movement 4', {'name': 'Sarabande', 'unit': 'eighth', 'value': 88})
        doc = server.ET.fromstring(result['xml'])
        self.assertEqual(doc.find('.//sound').get('tempo'), '44.0')
        self.assertEqual(doc.findtext('.//beat-unit'), 'eighth')
        self.assertFalse(source_metadata('unrelated-file'))

    def test_ogg_encoder(self):
        import wave
        import struct
        import math
        wav = io.BytesIO()
        with wave.open(wav, 'wb') as stream:
            stream.setnchannels(1)
            stream.setsampwidth(2)
            stream.setframerate(44100)
            stream.writeframes(b''.join(struct.pack('<h', int(5000 * math.sin(i * math.tau * 440 / 44100))) for i in range(4410)))
        try:
            encoded = server.encode_ogg(wav.getvalue())
        except ImportError:
            self.skipTest('Local soundfile dependency is not installed.')
        self.assertTrue(encoded.startswith(b'OggS'))
        self.assertIn(b'vorbis', encoded)

    def archive(self, files):
        data = io.BytesIO()
        with zipfile.ZipFile(data, 'w') as archive:
            for name, content in files.items():
                archive.writestr(name, content)
        return data.getvalue()

    def test_mxl_container_selects_actual_score(self):
        data = self.archive({'META-INF/container.xml': '<container><rootfiles><rootfile full-path="score/music.xml"/></rootfiles></container>', 'score/music.xml': '<score-partwise/>', 'metadata.xml': '<unrelated/>'})
        self.assertEqual(server.read_musicxml(data), '<score-partwise/>')

    def test_invalid_mxl(self):
        with self.assertRaises(ValueError):
            server.read_musicxml(self.archive({'score.xml': '<score-partwise/>'}))

    def test_archive_expansion_limit(self):
        data = self.archive({'big.xml': 'x' * 101})
        with patch.object(server, 'XML_LIMIT', 100), self.assertRaises(ValueError):
            server.read_musicxml(data)

    def test_command_is_argv(self):
        with patch.dict('os.environ', {'AUDIVERIS_COMMAND': json.dumps(['java', '-jar', 'a b.jar'])}):
            self.assertEqual(server.engine_command(), ['java', '-jar', 'a b.jar'])

    def test_command_rejects_shell_string(self):
        with patch.dict('os.environ', {'AUDIVERIS_COMMAND': '"java -jar a.jar"'}), self.assertRaises(ValueError):
            server.engine_command()

    def test_background_job_deduplicates_and_keeps_source(self):
        with tempfile.TemporaryDirectory() as temp, patch.object(import_jobs, 'JOBS', Path(temp)), patch.object(import_jobs.subprocess, 'Popen') as launch:
            first = import_jobs.submit(b'scan', 'pdf', 'Orchestra')
            second = import_jobs.submit(b'scan', 'pdf', 'Orchestra')
            self.assertEqual(first['id'], second['id'])
            self.assertEqual(launch.call_count, 1)
            self.assertEqual((Path(temp) / first['id'] / 'source.pdf').read_bytes(), b'scan')
            self.assertNotIn('shell', launch.call_args.kwargs)

    def test_worker_retains_locked_log_and_reports_engine_error(self):
        with tempfile.TemporaryDirectory() as temp, patch.object(import_jobs, 'JOBS', Path(temp)), patch.object(import_jobs.subprocess, 'Popen') as launch:
            job = import_jobs.submit(b'scan', 'pdf')
            folder = import_jobs.job_folder(job['id'])
            launch.return_value.poll.return_value = 1
            launch.return_value.returncode = 1
            with patch.object(server, 'engine_command', return_value=['audiveris']):
                import_jobs.run_worker(job['id'])
            state = import_jobs.status(job['id'])
            self.assertEqual(state['status'], 'failed')
            self.assertIn('engine exit 1', state['message'])
            self.assertIn('log was kept', state['message'])
            self.assertTrue((folder / 'recognition.log').is_file())
            self.assertTrue((folder / 'source.pdf').is_file())

    def test_page_progress_waits_for_completed_page(self):
        state = {}
        import_jobs.parse_progress('137 sheets in score.pdf\n[x#3] StepMonitoring 98 | PAGE', state)
        self.assertEqual(state['total'], 137)
        self.assertEqual(state['completed'], 0)
        import_jobs.parse_progress('End of Stub#3', state)
        self.assertEqual(state['completed_pages'], [3])

    def test_failed_page_is_never_counted_as_complete(self):
        state = {}
        import_jobs.parse_progress('[score#7] Book 2044 | Error processing stub java.lang.Exception\nEnd of Stub#7', state)
        self.assertEqual(state['failed_pages'], [7])
        self.assertEqual(state['completed'], 0)

    def test_checkpoint_separates_excluded_pages_from_failed_music(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / 'score.omr'
            with zipfile.ZipFile(path, 'w') as archive:
                archive.writestr('book.xml', '<book><sheet number="1"><steps>LOAD PAGE</steps></sheet><sheet number="2"><steps>LOAD STEMS</steps></sheet><sheet number="3" invalid="true"><steps>LOAD BINARY</steps></sheet></book>')
            progress = import_jobs.checkpoint_progress(path)
            self.assertEqual(progress['completed_pages'], [1])
            self.assertEqual(progress['incomplete_pages'], [2])
            self.assertEqual(progress['excluded_pages'], [3])

    def test_missing_measure_guard_surfaces_review_warning(self):
        state = {}
        import_jobs.parse_progress('Score Studio: missing measure during voice refinement', state)
        self.assertIn('may be missing', state['export_warning'])

    def test_worker_success_keeps_source_and_caches_result(self):
        with tempfile.TemporaryDirectory() as temp, patch.object(import_jobs, 'JOBS', Path(temp) / 'jobs'), patch.object(import_jobs, 'CACHE', Path(temp) / 'cache'):
            with patch.object(import_jobs.subprocess, 'Popen'):
                job = import_jobs.submit(b'scan', 'pdf')
            script = Path(__file__).resolve().parent / 'fake_engine.py'
            config = json.dumps({'total': 1, 'calls': str(Path(temp) / 'calls.jsonl')})
            write = import_jobs.atomic_json
            blocked = []
            def fail_one_heartbeat(path, value):
                if path.name == 'state.json' and value.get('status') == 'running' and not blocked:
                    blocked.append(True)
                    raise PermissionError('Simulated Windows progress-file lock')
                return write(path, value)
            with patch.object(server, 'engine_command', return_value=[sys.executable, str(script)]), patch.object(import_jobs, 'atomic_json', side_effect=fail_one_heartbeat), \
                    patch.dict('os.environ', {'FAKE_ENGINE_CONFIG': config}):
                import_jobs.run_worker(job['id'])
            self.assertTrue(blocked)
            state = import_jobs.status(job['id'])
            self.assertEqual(state['status'], 'completed')
            self.assertEqual(state['completed'], 1)
            self.assertTrue((import_jobs.CACHE / (job['id'] + '.json')).exists())
            self.assertTrue((import_jobs.job_folder(job['id']) / 'source.pdf').exists())

    @unittest.skipUnless(sys.platform == 'win32', 'Windows sharing semantics')
    def test_atomic_progress_write_retries_real_windows_read_lock(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / 'state.json'
            import_jobs.atomic_json(path, {'completed': 81})
            reader = path.open('rb')
            release = threading.Timer(.25, reader.close)
            release.start()
            try:
                import_jobs.atomic_json(path, {'completed': 82})
                self.assertEqual(json.loads(path.read_text())['completed'], 82)
                self.assertFalse(list(Path(temp).glob('*.writing')))
            finally:
                release.join()
                reader.close()

    def test_live_worker_prevents_stale_heartbeat_restart(self):
        with tempfile.TemporaryDirectory() as temp, patch.object(import_jobs, 'JOBS', Path(temp)), patch.object(import_jobs.subprocess, 'Popen'):
            job = import_jobs.submit(b'scan', 'pdf')
            folder = import_jobs.job_folder(job['id'])
            job.update(status='running', updated=0)
            import_jobs.atomic_json(folder / 'state.json', job)
            lock = import_jobs.worker_lock(folder)
            self.assertIsNotNone(lock)
            try:
                self.assertEqual(import_jobs.status(job['id'])['status'], 'running')
                with patch.object(import_jobs, '_run_worker') as run:
                    import_jobs.run_worker(job['id'])
                    run.assert_not_called()
            finally:
                lock.close()
            self.assertEqual(import_jobs.status(job['id'])['status'], 'interrupted')

    def test_interrupted_job_is_resumable(self):
        with tempfile.TemporaryDirectory() as temp, patch.object(import_jobs, 'JOBS', Path(temp)), patch.object(import_jobs.subprocess, 'Popen'):
            job = import_jobs.submit(b'scan', 'pdf')
            job['updated'] = 0
            import_jobs.atomic_json(import_jobs.job_folder(job['id']) / 'state.json', job)
            self.assertEqual(import_jobs.status(job['id'])['status'], 'interrupted')
            self.assertEqual(import_jobs.launch(job['id'])['status'], 'starting')

    def test_http_mxl_upload_and_origin_protection(self):
        httpd = server.ThreadingHTTPServer(('127.0.0.1', 0), server.Handler)
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        base = 'http://127.0.0.1:' + str(httpd.server_port)
        try:
            data = self.archive({'META-INF/container.xml': '<container><rootfiles><rootfile full-path="score.xml"/></rootfiles></container>', 'score.xml': '<score-partwise/>'})
            request = urllib.request.Request(base + '/api/import?ext=mxl', data=data, headers={'Host': '127.0.0.1:8765', 'Content-Type': 'application/octet-stream'})
            with urllib.request.urlopen(request) as response:
                self.assertEqual(json.load(response)['xml'], '<score-partwise/>')
            request.add_header('Origin', 'https://unrelated.example')
            with self.assertRaises(urllib.error.HTTPError) as caught:
                urllib.request.urlopen(request)
            self.assertEqual(caught.exception.code, 403)
        finally:
            httpd.shutdown()
            httpd.server_close()
            thread.join()


if __name__ == '__main__':
    unittest.main()
