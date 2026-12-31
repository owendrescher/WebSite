"""Local-only Score server and Audiveris adapter. Python 3.10+, no pip dependencies."""
import io
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit
import xml.etree.ElementTree as ET
import zipfile
from recognition import enrich, source_metadata, apply_reviewed_scores
import import_jobs

ROOT = Path(__file__).resolve().parent
LIMIT = 200 * 1024 * 1024  # scanned score uploads
SAVE_LIMIT = 64 * 1024 * 1024  # edited-score JSON saved beside an import
XML_LIMIT = 128 * 1024 * 1024
PORT = int(os.environ.get('STUDIO_PORT', '8765'))
ASSETS = {'/', '/index.html', '/style.css', '/music.js', '/notation.js', '/synth.js', '/audio-export.js', '/app.js', '/import-ui.js', '/creator.js', '/scan-view.js', '/part-print.js', '/layout.js', '/pitch-detect.js', '/mic.js', '/README.md', '/bach-cello-suite-1.pdf'}
sys.path.insert(0, str(ROOT / '.runtime' / 'audio-tools'))


def encode_ogg(data):
    import soundfile as sf
    source = io.BytesIO(data)
    info = sf.info(source)
    if info.format != 'WAV' or info.channels not in (1, 2) or info.duration > 901:
        raise ValueError('Expected a mono/stereo WAV shorter than 15 minutes.')
    source.seek(0)
    output = io.BytesIO()
    # libsndfile's Windows Vorbis path can overflow its stack on a whole-song write.
    # Bounded blocks also avoid retaining a second full-sized decoded audio buffer.
    with sf.SoundFile(source) as reader:
        with sf.SoundFile(output, mode='w', samplerate=reader.samplerate, channels=reader.channels, format='OGG', subtype='VORBIS') as writer:
            while True:
                block = reader.read(8192, dtype='float32', always_2d=True)
                if not len(block):
                    break
                writer.write(block)
    return output.getvalue()


def physical_memory_gb():
    """Installed RAM in GB, or None when it cannot be determined."""
    try:
        if os.name == 'nt':
            import ctypes

            class MemoryStatus(ctypes.Structure):
                _fields_ = [('dwLength', ctypes.c_ulong), ('dwMemoryLoad', ctypes.c_ulong), ('ullTotalPhys', ctypes.c_ulonglong),
                            ('ullAvailPhys', ctypes.c_ulonglong), ('ullTotalPageFile', ctypes.c_ulonglong), ('ullAvailPageFile', ctypes.c_ulonglong),
                            ('ullTotalVirtual', ctypes.c_ulonglong), ('ullAvailVirtual', ctypes.c_ulonglong), ('ullAvailExtendedVirtual', ctypes.c_ulonglong)]
            status = MemoryStatus()
            status.dwLength = ctypes.sizeof(MemoryStatus)
            if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(status)):
                return status.ullTotalPhys / 1024 ** 3
            return None
        return os.sysconf('SC_PAGE_SIZE') * os.sysconf('SC_PHYS_PAGES') / 1024 ** 3
    except (OSError, ValueError, AttributeError):
        return None


def engine_heap_gb():
    """About 60% of RAM for the engine, leaving room for the browser and OS."""
    memory = physical_memory_gb()
    return 8 if memory is None else max(3, min(24, int(memory * 0.6)))


def engine_command():
    """An argv array supports Windows Java installations without a shell."""
    configured = os.environ.get('AUDIVERIS_COMMAND')
    if configured:
        command = json.loads(configured)
        if not isinstance(command, list) or not command or not all(isinstance(v, str) for v in command):
            raise ValueError('AUDIVERIS_COMMAND must be a JSON array of command arguments.')
        return command
    bundled = ROOT / '.runtime' / 'audiveris' / 'Audiveris' / 'Audiveris.exe'
    patched = ROOT / '.runtime' / 'engine-patch'
    if not os.environ.get('AUDIVERIS_PATH') and (patched / 'org/audiveris/omr/sheet/stem/StemBuilder.class').is_file() and bundled.is_file():
        return [str(bundled.parent / 'runtime/bin/java.exe'), '--add-exports=java.desktop/sun.awt.image=ALL-UNNAMED',
                '--enable-native-access=ALL-UNNAMED', '-Dfile.encoding=UTF-8', '-Xms512m', f'-Xmx{engine_heap_gb()}G',
                '-cp', str(patched) + os.pathsep + str(bundled.parent / 'app/*'), 'Audiveris']
    executable = os.environ.get('AUDIVERIS_PATH') or (str(bundled) if bundled.is_file() else None) or shutil.which('Audiveris.exe') or shutil.which('audiveris')
    return [executable] if executable else None


def read_musicxml(data):
    if not data.startswith(b'PK'):
        if len(data) > XML_LIMIT:
            raise ValueError('MusicXML exceeds 128 MB.')
        return data.decode('utf-8-sig')
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        if sum(i.file_size for i in archive.infolist()) > XML_LIMIT:
            raise ValueError('Expanded MusicXML archive exceeds 128 MB.')
        if 'META-INF/container.xml' not in archive.namelist():
            raise ValueError('MXL is missing META-INF/container.xml.')
        container = ET.fromstring(archive.read('META-INF/container.xml'))
        files = [e.get('full-path') for e in container.iter() if e.tag.split('}')[-1] == 'rootfile']
        if not files or files[0] not in archive.namelist():
            raise ValueError('MXL score entry is missing.')
        # Read the member in memory; never extract user-controlled archive paths.
        return archive.read(files[0]).decode('utf-8-sig')


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        if urlsplit(self.path).path in ASSETS:
            self.send_header('Cache-Control', 'no-store, max-age=0')
        super().end_headers()

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def local_request(self):
        expected = {f'127.0.0.1:{PORT}', f'localhost:{PORT}'}
        host = self.headers.get('Host', '')
        origin = self.headers.get('Origin')
        return host in expected and (not origin or origin in {'http://' + v for v in expected})

    def reply(self, status, body):
        payload = json.dumps(body).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(payload)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        if not self.local_request():
            return self.reply(403, {'error': 'This service accepts localhost requests only.'})
        if urlsplit(self.path).path == '/api/health':
            try:
                return self.reply(200, {'app': 'score-studio', 'version': 3, 'omr': bool(engine_command())})
            except ValueError as exc:
                return self.reply(503, {'error': str(exc)})
        path = urlsplit(self.path).path
        if path == '/api/jobs':
            return self.reply(200, {'jobs': import_jobs.listing(), 'pipeline': import_jobs.PIPELINE, 'pipeline_label': import_jobs.PIPELINE_LABEL})
        if path.startswith('/api/jobs/'):
            try:
                segments = path.split('/')
                folder = import_jobs.job_folder(segments[3])
                if len(segments) == 4:
                    return self.reply(200, import_jobs.status(segments[3]))
                if len(segments) == 5 and segments[4] == 'result':
                    state = import_jobs.status(segments[3])
                    if state['status'] != 'completed':
                        return self.reply(409, {'error': 'Recognition is not complete yet.'})
                    result = json.loads((folder / 'result.json').read_text(encoding='utf-8'))
                    result = apply_reviewed_scores(result, state.get('digest', ''))
                    edits = folder / 'edits.json'
                    if edits.exists():
                        saved = json.loads(edits.read_text(encoding='utf-8'))
                        result['scores'] = [{**({'pages': entry['pages']} if 'pages' in entry else {}), **saved[str(i)]} if str(i) in saved else entry for i, entry in enumerate(result['scores'])]
                    result['scores'] = [{**entry, 'sourceJob': segments[3], 'sourceIndex': i} for i, entry in enumerate(result['scores'])]
                    return self.reply(200, result)
                if len(segments) == 6 and segments[4] == 'page' and segments[5].isdigit():
                    data, kind = import_jobs.page_image(segments[3], int(segments[5]))
                    self.send_response(200)
                    self.send_header('Content-Type', kind)
                    self.send_header('Content-Length', str(len(data)))
                    self.send_header('Cache-Control', 'private, max-age=86400')
                    self.end_headers()
                    self.wfile.write(data)
                    return
                if len(segments) == 5 and segments[4] == 'log':
                    log = folder / 'recognition.log'
                    with log.open('rb') as stream:
                        stream.seek(max(0, log.stat().st_size - 32000))
                        return self.reply(200, {'log': stream.read().decode('utf-8', errors='replace')})
                return self.reply(404, {'error': 'Unknown job operation.'})
            except (ValueError, OSError, IndexError, ImportError) as exc:
                return self.reply(404, {'error': str(exc)})
        if urlsplit(self.path).path == '/api/library':
            entries = sorted((ROOT / 'recognized').rglob('*.mxl'))
            source = ROOT / 'bach-cello-suite-1.pdf'
            verified = source_metadata(hashlib.sha256(source.read_bytes()).hexdigest()) if source.is_file() else []
            return self.reply(200, {'scores': [enrich(read_musicxml(p.read_bytes()), f'Movement {i + 1}', verified[i] if i < len(verified) else None) for i, p in enumerate(entries)]})
        # Expose only app assets, not server source or arbitrary directory contents.
        if urlsplit(self.path).path not in ASSETS:
            return self.send_error(404)
        super().do_GET()

    def do_HEAD(self):
        if not self.local_request() or urlsplit(self.path).path not in ASSETS:
            return self.send_error(404)
        super().do_HEAD()

    def do_POST(self):
        if not self.local_request():
            return self.reply(403, {'error': 'This service accepts localhost requests only.'})
        path = urlsplit(self.path).path
        if path.startswith('/api/jobs/'):
            try:
                segments = path.split('/')
                if len(segments) != 5:
                    raise ValueError('Unknown job operation.')
                with import_jobs.SUBMIT_LOCK:
                    if segments[4] == 'save':
                        folder = import_jobs.job_folder(segments[3])
                        if import_jobs.status(segments[3])['status'] != 'completed':
                            raise ValueError('Wait until recognition is complete before saving edits.')
                        length = int(self.headers.get('Content-Length', '0'))
                        if not 0 < length <= SAVE_LIMIT:raise ValueError('Saved score exceeds the size limit.')
                        payload = json.loads(self.rfile.read(length))
                        original = json.loads((folder / 'result.json').read_text(encoding='utf-8'))
                        path = folder / 'edits.json'
                        saved = json.loads(path.read_text(encoding='utf-8')) if path.exists() else {}
                        for entry in payload.get('scores', []):
                            index = entry.get('index')
                            if not isinstance(index, int) or not 0 <= index < len(original['scores']):raise ValueError('Invalid movement index.')
                            if not isinstance(entry.get('score'), dict) or not isinstance(entry['score'].get('parts'), list):raise ValueError('Invalid score project.')
                            if ET.fromstring(entry.get('xml', '')).tag != 'score-partwise':raise ValueError('Invalid score XML.')
                            saved[str(index)] = {'name': str(entry.get('name', 'Edited score')), 'score': entry['score'], 'xml': entry['xml']}
                        if path.exists():import_jobs.atomic_json(folder / 'edits.previous.json', json.loads(path.read_text(encoding='utf-8')))
                        import_jobs.atomic_json(path, saved)
                        return self.reply(200, {'saved': True})
                    if segments[4] == 'resume':
                        return self.reply(202, import_jobs.launch(segments[3]))
                    if segments[4] == 'pause':
                        return self.reply(200, import_jobs.pause(segments[3]))
                    if segments[4] == 'rebuild':
                        if import_jobs.status(segments[3])['status'] != 'completed':
                            raise ValueError('Wait until recognition is complete before rebuilding instruments.')
                        state = import_jobs.reexport(segments[3])
                        return self.reply(200, {'rebuilt': True, 'message': state.get('message', ''), 'instruments': state.get('instruments', [])})
                    if segments[4] == 'reexamine':
                        return self.reply(202, import_jobs.reexamine(segments[3]))
                    if segments[4] in ('delete', 'restore'):
                        return self.reply(200, import_jobs.archive(segments[3], segments[4] == 'delete'))
                raise ValueError('Unknown job operation.')
            except (ValueError, OSError, ET.ParseError, TypeError, AttributeError) as exc:
                return self.reply(400, {'error': str(exc)})
        if urlsplit(self.path).path == '/api/audio/ogg':
            try:
                length = int(self.headers.get('Content-Length', '0'))
                if not 44 <= length <= 160 * 1024 * 1024:
                    return self.reply(413, {'error': 'Audio upload exceeds the export size limit.'})
                self.connection.settimeout(120)
                data = self.rfile.read(length)
                if len(data) != length:
                    raise ValueError('Audio upload was incomplete.')
                encoded = encode_ogg(data)
                self.send_response(200)
                self.send_header('Content-Type', 'audio/ogg')
                self.send_header('Content-Length', str(len(encoded)))
                self.end_headers()
                self.wfile.write(encoded)
                return
            except ImportError:
                return self.reply(503, {'error': 'Ogg encoder is not installed. Choose WAV or install the local audio tools.'})
            except (ValueError, OSError, RuntimeError) as exc:
                return self.reply(400, {'error': str(exc)})
        if urlsplit(self.path).path != '/api/import':
            return self.reply(404, {'error': 'Unknown endpoint.'})
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 < length <= LIMIT:
                return self.reply(413, {'error': f'Choose a nonempty file smaller than {LIMIT // (1024 * 1024)} MB.'})
            extension = parse_qs(urlsplit(self.path).query).get('ext', [''])[0].lower()
            if extension not in {'pdf', 'png', 'jpg', 'jpeg', 'tif', 'tiff', 'bmp', 'mxl'}:
                return self.reply(400, {'error': 'Unsupported file format.'})
            self.connection.settimeout(120)
            data = self.rfile.read(length)
            if len(data) != length:
                raise ValueError('Upload was incomplete.')
            if extension == 'mxl':
                return self.reply(200, {'xml': read_musicxml(data)})
            query = parse_qs(urlsplit(self.path).query)
            dpi = int(query.get('dpi', ['300'])[0])
            if dpi not in (300, 450, 600):
                raise ValueError('Choose 300, 450, or 600 DPI.')
            digest = hashlib.sha256(data).hexdigest()
            cache = ROOT / '.runtime' / 'cache' / (digest + (f'-d{dpi}' if dpi != 300 else '') + '.json')
            if cache.is_file():
                result = apply_reviewed_scores(json.loads(cache.read_text(encoding='utf-8')), digest)
                job_id = cache.stem
                folder = import_jobs.job_folder(job_id)
                if (folder / 'state.json').exists():
                    edits = folder / 'edits.json'
                    saved = json.loads(edits.read_text(encoding='utf-8')) if edits.exists() else {}
                    result['scores'] = [{**saved.get(str(i), entry), 'sourceJob': job_id, 'sourceIndex': i} for i, entry in enumerate(result['scores'])]
                result['cached'] = True
            else:
                if not engine_command():
                    raise ValueError('Audiveris is not installed. Start Studio with its local engine configured.')
                job = import_jobs.submit(data, extension, query.get('name', ['Uploaded score'])[0], dpi)
                return self.reply(202, {'job': job})
            return self.reply(200, result)
        except (ValueError, OSError, zipfile.BadZipFile, ET.ParseError) as exc:
            return self.reply(400, {'error': str(exc)})


class StudioServer(ThreadingHTTPServer):
    # Windows SO_REUSEADDR otherwise permits two simultaneous listeners on one port.
    allow_reuse_address = False


if __name__ == '__main__':
    print(f'Score Studio: http://127.0.0.1:{PORT}')
    print('Recognition:', 'configured' if engine_command() else 'not configured; see README.md')
    StudioServer(('127.0.0.1', PORT), Handler).serve_forever()
