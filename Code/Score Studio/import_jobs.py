"""Persistent local recognition jobs. HTTP requests never own the engine lifetime."""
import hashlib
import json
import os
import shutil
from pathlib import Path
import re
import subprocess
import sys
import threading
import time
import uuid
import zipfile
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
JOBS = ROOT / '.runtime' / 'jobs'
CACHE = ROOT / '.runtime' / 'cache'
SUBMIT_LOCK = threading.Lock()
STEPS = ['LOAD', 'BINARY', 'SCALE', 'GRID', 'HEADERS', 'STEM_SEEDS', 'BEAMS', 'LEDGERS', 'HEADS', 'STEMS', 'REDUCTION', 'CUE_BEAMS', 'TEXTS', 'MEASURES', 'CHORDS', 'CURVES', 'SYMBOLS', 'LINKS', 'RHYTHMS', 'PAGE']


def atomic_json(path, value):
    # Windows readers/virus scanners can briefly deny replacement of an open file.
    # Each writer owns its staging file; a retry cannot overwrite another writer.
    temp = path.with_name(path.name + '.' + uuid.uuid4().hex + '.writing')
    try:
        temp.write_text(json.dumps(value), encoding='utf-8')
        deadline = time.monotonic() + 5
        while True:
            try:
                os.replace(temp, path)
                return
            except PermissionError:
                if time.monotonic() >= deadline:
                    raise
                time.sleep(.05)
    finally:
        try:
            temp.unlink(missing_ok=True)
        except OSError:
            pass


def publish_progress(folder, state):
    try:
        atomic_json(folder / 'state.json', state)
        return True
    except PermissionError as exc:
        # Progress metadata is not the recognition checkpoint. Keep the engine
        # alive and publish the latest state again on the next heartbeat.
        print(f'Progress update delayed by a file lock: {exc}', flush=True)
        return False


def worker_lock(folder):
    stream = (folder / 'worker.lock').open('a+b')
    try:
        if stream.tell() == 0:
            stream.write(b'0')
            stream.flush()
        stream.seek(0)
        if os.name == 'nt':
            import msvcrt
            msvcrt.locking(stream.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(stream, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return stream
    except OSError:
        stream.close()
        return None


def worker_active(folder):
    lock = worker_lock(folder)
    if lock is None:
        return True
    lock.close()
    return False


def job_folder(job_id):
    if not re.fullmatch(r'[a-f0-9]{64}(?:-d(?:450|600))?', job_id):
        raise ValueError('Invalid import ID.')
    return JOBS / job_id


def status(job_id):
    folder = job_folder(job_id)
    state = json.loads((folder / 'state.json').read_text(encoding='utf-8'))
    if state['status'] in ('running', 'starting') and time.time() - state.get('updated', 0) > 60 and not worker_active(folder):
        state.update(status='interrupted', message='Recognition stopped unexpectedly. Resume to use the saved checkpoint.')
    return state


def listing():
    if not JOBS.exists():
        return []
    items = []
    for path in JOBS.glob('*/state.json'):
        try:
            state = status(path.parent.name)
            if not state.get('deleted'):
                items.append(state)
        except (ValueError, OSError):
            continue
    return sorted(items, key=lambda v: v.get('updated', 0), reverse=True)


def checkpoint_progress(path):
    with zipfile.ZipFile(path) as archive:
        book = ET.fromstring(archive.read('book.xml'))
    sheets = book.findall('sheet')
    excluded = [int(s.get('number')) for s in sheets if s.get('invalid') == 'true']
    completed = [int(s.get('number')) for s in sheets if 'PAGE' in (s.findtext('steps') or '').split()]
    failed = [int(s.get('number')) for s in sheets if (s.findtext('steps') or '').strip() and int(s.get('number')) not in completed + excluded]
    return {'total': len(sheets), 'completed': len(completed), 'completed_pages': completed, 'incomplete_pages': failed, 'excluded_pages': excluded}


def parse_progress(text, state):
    found = re.search(r'(\d+) sheets in ', text)
    if found:
        state['total'] = int(found[1])
    completed = set(state.get('completed_pages', []))
    active = dict(state.get('active_steps', {}))
    for match in re.finditer(r'\[[^\]\r\n]*#(\d+)\][^\r\n]*StepMonitoring\s+\d+\s*\|\s*(\w+)', text):
        state['page'] = int(match[1])
        state['step'] = match[2]
        active[match[1]] = match[2]
    for match in re.finditer(r'End of Stub#(\d+)', text):
        active.pop(match[1], None)
        if int(match[1]) not in state.get('failed_pages', []):
            completed.add(int(match[1]))
    for match in re.finditer(r'\[[^\]\r\n]*#(\d+)\][^\r\n]*Error processing stub', text):
        active.pop(match[1], None)
        state['failed_pages'] = sorted(set(state.get('failed_pages', [])) | {int(match[1])})
    for match in re.finditer(r'\[[^\]\r\n]*#(\d+)\][^\r\n]*StackRhythm error processing MeasureStack#(\d+)([^\r\n]*)', text):
        issue = {'page': int(match[1]), 'stack': int(match[2]), 'small_chord': 'SmallChordInter' in match[3]}
        if issue not in state.setdefault('rhythm_errors', []):
            state['rhythm_errors'].append(issue)
    if 'Error visiting Measure' in text or 'afterReload()' in text or 'Score Studio: missing measure' in text or 'StackRhythm error processing' in text:
        add_note(state, 'The engine reported errors in some bars; notes there may be missing.')
    # Parallel mode analyses pages together up to LINKS, storing each one, then
    # finishes every page in order (rhythms, page connection).
    if 'Initial book processing until' in text:
        state['phase'] = 'analysing'
    if 'Final book processing until' in text:
        state['phase'] = 'finishing'
    analysed = set(state.get('analysed_pages', []))
    for match in re.finditer(r'Stub#(\d+) storing', text):
        analysed.add(int(match[1]))
        active.pop(match[1], None)
    state['analysed_pages'] = sorted(analysed)
    completed.difference_update(state.get('failed_pages', []))
    state['completed_pages'] = sorted(completed)
    state['completed'] = len(completed)
    state['active_steps'] = active
    total = state.get('total') or '?'
    if state.get('phase') == 'analysing':
        working = ', '.join(sorted(active, key=int)) or '…'
        state['message'] = f"Analysing pages in parallel: {len(analysed | completed)} of {total} analysed · working on page{'s' if len(active) > 1 else ''} {working}"
    elif state.get('phase') == 'finishing':
        state['message'] = f"Finishing pages in order: {state['completed']} of {total} done · page {state.get('page', 0)} {state.get('step', '').replace('_', ' ').lower()}".rstrip()
    elif len(active) > 1:
        working = ', '.join(sorted(active, key=int))
        state['message'] = f"{state['completed']} of {total} pages done · working on pages {working}"
    else:
        state['message'] = f"Page {state.get('page', 0)} of {total} · {state.get('step', 'preparing').replace('_', ' ').lower()}"
    if state.get('small_note_fallback'):
        state['message'] = 'Recovery pass (small-note detection disabled): ' + state['message']


def submit(data, extension, name='Uploaded score', dpi=300):
    if extension not in ('pdf', 'png', 'jpg', 'jpeg', 'tif', 'tiff', 'bmp') or dpi not in (300, 450, 600):
        raise ValueError('Unsupported recognition format or resolution.')
    digest = hashlib.sha256(data).hexdigest()
    job_id = digest + (f'-d{dpi}' if dpi != 300 else '')
    with SUBMIT_LOCK:
        folder = job_folder(job_id)
        folder.mkdir(parents=True, exist_ok=True)
        if (folder / 'state.json').is_file():
            old = status(job_id)
            if old.get('deleted'):
                old = archive(job_id, False)
            if old['status'] in ('running', 'starting', 'completed'):
                return old
            return launch(job_id)
        source = folder / ('source.' + extension)
        source.write_bytes(data)
        state = {'id': job_id, 'digest': digest, 'name': str(name)[:200], 'extension': extension, 'dpi': dpi, 'ornament_pass': True,
                 'status': 'ready', 'page': 0, 'total': None, 'completed': 0, 'completed_pages': [], 'failed_pages': [], 'updated': time.time()}
        atomic_json(folder / 'state.json', state)
        return launch(job_id)


def launch(job_id):
    folder = job_folder(job_id)
    state = status(job_id)
    if state.get('deleted'):
        raise ValueError('Restore this score before resuming it.')
    if state['status'] in ('running', 'starting', 'completed'):
        return state
    for other in listing():
        if other['id'] != job_id and other['status'] in ('running', 'starting'):
            raise ValueError('Another score is being recognized. Pause it in the import panel before starting this one.')
    if (folder / 'cancel').exists():
        (folder / 'cancel').unlink()
    state.update(status='starting', updated=time.time(), failed_pages=[], message='Reexamining the entire original score with the current recognition improvements.' if state.get('reexamine_of') else 'Starting recognition; saved pages will be reused.')
    atomic_json(folder / 'state.json', state)
    with (folder / 'worker.log').open('ab') as log:
        try:
            subprocess.Popen([sys.executable, str(ROOT / 'recognition_worker.py'), job_id], cwd=str(ROOT), stdin=subprocess.DEVNULL,
                             stdout=log, stderr=subprocess.STDOUT, creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
        except OSError as exc:
            state.update(status='failed', message=str(exc))
            atomic_json(folder / 'state.json', state)
            raise
    return state


def pause(job_id):
    folder = job_folder(job_id)
    state = status(job_id)
    if state['status'] not in ('running', 'starting'):
        return state
    # The worker pauses between groups of pages, while no checkpoint write is in progress.
    (folder / 'cancel').write_text('pause', encoding='utf-8')
    return {**state, 'message': 'Pausing after the pages in progress; completed pages will be kept.'}


def reexamine(job_id):
    """Reprocess every page through the current pipeline, preserving prior edits.

    A new job starts from the original source, not its cached MusicXML or OMR
    checkpoint. All recognition stages and current engine fixes apply.
    """
    old = status(job_id)
    if old.get('deleted'):
        raise ValueError('Restore this score before reexamining it.')
    if any(j['status'] in ('running', 'starting') for j in listing()):
        raise ValueError('Pause the active recognition before reexamining a score.')
    source = job_folder(job_id) / ('source.' + old['extension'])
    # Reexamination means current processing, not automatically more pixels.
    # Follow earlier reexaminations back to the resolution explicitly imported.
    original = old
    seen = {job_id}
    while original.get('reexamine_of') and original['reexamine_of'] not in seen:
        parent = original['reexamine_of']
        seen.add(parent)
        try:
            original = status(parent)
        except (OSError, ValueError):
            break
    data = source.read_bytes()
    new_id = hashlib.sha256(data + uuid.uuid4().bytes).hexdigest()
    folder = job_folder(new_id)
    folder.mkdir(parents=True)
    (folder / source.name).write_bytes(data)
    state = {'id': new_id, 'digest': old['digest'], 'name': old['name'].removesuffix(' · reexamined') + ' · reexamined',
             'extension': old['extension'], 'dpi': original.get('dpi', 300), 'reexamine_of': job_id,
             'ornament_pass': True, 'status': 'ready', 'page': 0, 'total': None, 'completed': 0,
             'completed_pages': [], 'failed_pages': [], 'updated': time.time()}
    atomic_json(folder / 'state.json', state)
    return launch(new_id)


def archive(job_id, deleted=True):
    folder = job_folder(job_id)
    state = status(job_id)
    if state['status'] in ('running', 'starting') or worker_active(folder):
        raise ValueError('Pause this score and wait for it to finish its current page before deleting it.')
    state.update(deleted=deleted, updated=time.time())
    atomic_json(folder / 'state.json', state)
    return state


PARALLEL_CONSTANT = 'org.audiveris.omr.sheet.Book.processAllStubsInParallel=true'


def parallel_supported():
    """Parallel pages need the local SheetStub guard (tools/PatchParallelStubs.java)."""
    if os.environ.get('AUDIVERIS_PATH') or os.environ.get('AUDIVERIS_COMMAND'):
        return False
    return (ROOT / '.runtime' / 'engine-patch' / 'org' / 'audiveris' / 'omr' / 'sheet' / 'SheetStub.class').is_file()


def engine_plan(state, total=None):
    """How many pages to analyse at once, and the per-step time limit.

    The patched engine (tools/PatchParallelStubs.java) analyses up to this many
    pages concurrently, storing and releasing each before the next starts.
    Measured: about 0.7 GB of engine memory per page in flight at 300 DPI; the
    1.5 GB budget leaves room for dense orchestral pages.
    """
    from server import engine_heap_gb
    scale = (state.get('dpi', 300) / 300) ** 2
    if state.get('sequential_only') or not parallel_supported():
        group = 1
    else:
        memory_bound = int((engine_heap_gb() - 1) / (1.5 * scale))
        cpu_bound = max(1, (os.cpu_count() or 2) // 2)
        group = max(1, min(cpu_bound, memory_bound, 6))
    if total:
        group = min(group, total)
    # Dense pages at higher resolution, sharing the CPU with other pages, need longer.
    timeout = min(3600, int(600 * scale * (1 + .25 * (group - 1))))
    return group, timeout


def recognition_args(command, state, output, target, export=True, small_notes=None, timeout=None, parallel=False):
    args = command + ['-batch', '-transcribe'] + (['-export'] if export else []) + ['-swap', '-constant',
                      f"org.audiveris.omr.image.ImageLoading.pdfResolution={state['dpi']}",
                      '-constant', f'org.audiveris.omr.Main.sheetStepTimeOut={timeout or 600}']
    # Stemless heads lack the contextual boost supplied by a stem or beam.
    args += ['-constant', 'org.audiveris.omr.sheet.note.NoteHeadsBuilder.stemLessBoost=0.25']
    args += ['-constant', 'org.audiveris.omr.sheet.ProcessingSwitches.fingerings=true']
    if small_notes is None:
        small_notes = False if state.get('small_note_fallback') else (True if state.get('ornament_pass') else None)
    if small_notes is False:
        args += ['-constant', 'org.audiveris.omr.sheet.ProcessingSwitches.smallHeads=false',
                 '-constant', 'org.audiveris.omr.sheet.ProcessingSwitches.smallBeams=false']
    elif small_notes:
        args += ['-constant', 'org.audiveris.omr.sheet.ProcessingSwitches.smallHeads=true',
                 '-constant', 'org.audiveris.omr.sheet.ProcessingSwitches.smallBeams=true']
    # Engraved tuplet numerals are often missed (e.g. string triplets in a full
    # score); without inference the engine drops notes from the overfull beam
    # groups. On a 5-page orchestral sample this recovered 245 triplet notes.
    # rhythm_repair still flags any bar that does not add up afterwards.
    args += ['-constant', 'org.audiveris.omr.sheet.ProcessingSwitches.implicitTuplets=true']
    if parallel:
        args += ['-constant', PARALLEL_CONSTANT]
    return args + ['-output', str(output), '--', str(target)]


def process_cpu_seconds(process):
    """CPU time used by the engine, so a long silent page is not mistaken for a stall."""
    try:
        if os.name == 'nt':
            import ctypes
            from ctypes import wintypes
            times = [wintypes.FILETIME() for _ in range(4)]
            if ctypes.windll.kernel32.GetProcessTimes(wintypes.HANDLE(int(process._handle)), *[ctypes.byref(t) for t in times]):
                return sum((t.dwHighDateTime << 32 | t.dwLowDateTime) for t in times[2:]) / 1e7
            return None
        with open(f'/proc/{process.pid}/stat') as stream:
            fields = stream.read().rsplit(')', 1)[1].split()
        return (int(fields[11]) + int(fields[12])) / os.sysconf('SC_CLK_TCK')
    except (OSError, ValueError, AttributeError, TypeError, IndexError):
        return None


def stop_process(process):
    if process.poll() is not None:
        return
    if os.name == 'nt':
        subprocess.run(['taskkill', '/PID', str(process.pid), '/T', '/F'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                       creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0), check=False)
    else:
        process.terminate()
    process.wait(timeout=30)


def add_note(state, text):
    """Review notes are short, separate items; export_warning keeps them joined for older readers."""
    notes = state.setdefault('notes', [])
    if text and text not in notes:
        notes.append(text)
    state['export_warning'] = ' '.join(notes)


def overfull_bars(xml, free=()):
    """Part-bars whose longest voice runs past the time signature (free-length bars excluded)."""
    from rhythm_repair import _scan
    from fractions import Fraction
    root = ET.fromstring(xml)
    count = 0
    for part in root.findall('part'):
        divisions, beats, unit = 1, 4, 4
        for index, measure in enumerate(part.findall('measure')):
            for attributes in measure.findall('attributes'):
                divisions = int(attributes.findtext('divisions') or divisions)
                if attributes.findtext('time/beats'):
                    try:
                        beats = sum(int(b) for b in attributes.findtext('time/beats').split('+'))
                        unit = int(attributes.findtext('time/beat-type'))
                    except (TypeError, ValueError):
                        pass
            if measure.get('implicit') == 'yes' or (part.get('id'), index) in free:
                continue
            voices = _scan(measure, divisions)
            if any(max(u[0] + u[1] for u in units) > Fraction(beats * 4, unit) for units in voices.values() if units):
                count += 1
    return count


def empty_measure_warning(xml):
    """A silent bar needs a written rest; don't quietly accept missing content."""
    root = ET.fromstring(xml)
    names = {p.get('id'): p.findtext('part-name') or p.get('id') for p in root.findall('./part-list/score-part')}
    missing = []
    for part in root.findall('part'):
        # numbered as the studio shows bars (by position), not by the engine's printed numbers
        bars = [str(i) for i, m in enumerate(part.findall('measure'), 1) if not m.findall('note')]
        if bars:
            missing.append(f"{names.get(part.get('id'), part.get('id'))} {', '.join(bars)}")
    return ('Empty bars, check against the PDF: ' + '; '.join(missing) + '.') if missing else ''


def fragmented(path, omr):
    """More engine parts than staves on any page: the engine split instruments up."""
    from score_layout import read_layout
    layout = read_layout(omr)
    widest = max((len(s.staves) for s in layout.systems), default=0)
    with zipfile.ZipFile(path) as archive:
        container = ET.fromstring(archive.read('META-INF/container.xml'))
        member = next(e.get('full-path') for e in container.iter() if e.tag.split('}')[-1] == 'rootfile')
        with archive.open(member) as stream:
            parts = sum(1 for _, e in ET.iterparse(stream) if e.tag == 'score-part' or e.clear())
    return widest >= 3 and parts > widest


def editable_export(path, omr=None):
    """Recover oversized engine-generated fragmentation; keep the raw file.
    With the checkpoint, a fragmented ensemble score is rebuilt into one part
    per printed instrument; the older review-track packing is the fallback."""
    from server import read_musicxml, XML_LIMIT
    from orchestra_recovery import compact
    if omr is not None and path.suffix.lower() == '.mxl':
        try:
            if fragmented(path, omr):
                from instrument_assembly import assemble
                xml, stats, report = assemble(path, omr)
                stats['kind'] = 'instruments'
                stats['report'] = report
                return xml, stats
        except (ValueError, OSError, KeyError, IndexError, TypeError, AttributeError, zipfile.BadZipFile, ET.ParseError) as exc:
            print(f'Instrument assignment skipped: {exc}', flush=True)
    if path.suffix.lower() == '.mxl':
        with zipfile.ZipFile(path) as archive:
            large = sum(i.file_size for i in archive.infolist()) > XML_LIMIT
        if large:
            return compact(path)
    xml = read_musicxml(path.read_bytes())
    if xml.count('<score-part ') > 512 and path.suffix.lower() == '.mxl':
        return compact(path)
    return xml, None


def reexport(job_id):
    """Rebuild a finished job's editable score from its saved engine output,
    without recognizing again (e.g. after instrument assignment improved)."""
    folder = job_folder(job_id)
    state = status(job_id)
    output = folder / (f"output-small-note-recovery-{state['dpi']}" if state.get('small_note_fallback') else 'output')
    candidates = sorted(output.rglob('*.mxl')) + sorted(output.rglob('*.musicxml'))
    if not candidates:
        raise ValueError('This import has no saved engine output to rebuild from.')
    for key in ('export_warning', 'notes', 'recovery', 'instruments', 'whole_note_repairs', 'rhythm_repair', 'bar_rebuild'):
        state.pop(key, None)
    build_result(job_id, folder, state, folder / ('source.' + state['extension']), candidates, output)
    # Saved edits belong to the old part layout; keep them aside rather than mixing the two.
    edits = folder / 'edits.json'
    if edits.exists():
        os.replace(edits, folder / time.strftime('edits.before-rebuild-%Y%m%dT%H%M%S.json'))
        state['message'] = (state.get('message', '') + ' Earlier saved edits were set aside (kept in the import folder).').strip()
    state['updated'] = time.time()
    publish_progress(folder, state)
    return state


def page_image(job_id, number):
    """PNG of one source page (rendered once, then cached) for side-by-side checking."""
    folder = job_folder(job_id)
    state = status(job_id)
    source = folder / ('source.' + state['extension'])
    if source.suffix.lower() != '.pdf':
        if number != 1:
            raise ValueError('This import has one page.')
        return source.read_bytes(), {'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'gif': 'image/gif', 'webp': 'image/webp'}.get(state['extension'].lower(), 'application/octet-stream')
    cache = folder / 'pages' / f'{number}.png'
    if not cache.exists():
        sys.path.insert(0, str(ROOT / '.runtime' / 'pdf-tools'))
        import pymupdf
        with pymupdf.open(source) as doc:
            if not 1 <= number <= doc.page_count:
                raise ValueError('No such page.')
            page = doc[number - 1]
            zoom = min(2.0, 1600 / max(page.rect.width, 1))
            pixmap = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), colorspace=pymupdf.csGRAY)
            cache.parent.mkdir(exist_ok=True)
            temp = cache.with_suffix('.tmp')
            temp.write_bytes(pixmap.tobytes('png'))
            os.replace(temp, cache)
    return cache.read_bytes(), 'image/png'


def run_worker(job_id):
    # Prevent a delayed progress write from allowing a second engine to start.
    lock = worker_lock(job_folder(job_id))
    if lock is None:
        return
    try:
        _run_worker(job_id)
    finally:
        lock.close()


STALL_SECONDS = 900


class Paused(Exception):
    pass


class SmallNoteFallback(Exception):
    """Small-note detection damaged measures; rerun the score without it."""


def pdf_page_count(source):
    """Page count up front, when the bundled PDF reader is available."""
    if source.suffix.lower() != '.pdf':
        return 1
    sys.path.insert(0, str(ROOT / '.runtime' / 'pdf-tools'))
    try:
        import pymupdf
        with pymupdf.open(source) as doc:
            return doc.page_count or None
    except Exception:
        return None


def exclude_sheets(checkpoint, pages):
    """Mark pages the engine cannot finish as invalid in the saved book, so the rest
    of the score can still be assembled and exported. The original is kept beside it."""
    backup = checkpoint.with_name(checkpoint.stem + '.before-skipping-pages.omr')
    if not backup.exists():
        shutil.copy2(checkpoint, backup)
    temporary = checkpoint.with_name(checkpoint.name + '.tmp')
    with zipfile.ZipFile(checkpoint) as source, zipfile.ZipFile(temporary, 'w', zipfile.ZIP_DEFLATED) as target:
        for item in source.infolist():
            data = source.read(item.filename)
            if item.filename == 'book.xml':
                book = ET.fromstring(data)
                for sheet in book.findall('sheet'):
                    if int(sheet.get('number')) in pages:
                        sheet.set('invalid', 'true')
                data = ET.tostring(book, encoding='utf-8', xml_declaration=True)
            target.writestr(item, data)
    os.replace(temporary, checkpoint)


def latest_checkpoint(output):
    found = sorted(output.glob('*.omr'), key=lambda p: p.stat().st_mtime, reverse=True)
    return found[0] if found else None


def run_engine(folder, state, args, running, pages=1):
    """Run one engine invocation, streaming its log into job progress.

    Raises Paused when a pause was requested and a page has just been saved.
    """
    log_path = folder / 'recognition.log'
    environment = {**os.environ, 'STUDIO_PARALLEL_PAGES': str(pages)}
    state.update(phase=None, analysed_pages=[], active_steps={})
    with log_path.open('ab') as log:
        log.write(f'\n--- Recognition attempt {time.strftime("%Y-%m-%d %H:%M:%S")} ---\n'.encode())
        log.flush()
        offset = log.tell()
        process = subprocess.Popen(args, stdout=log, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, env=environment,
                                   creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
        running['process'] = process
        last_change = time.monotonic()
        last_cpu = process_cpu_seconds(process)
        pending = ''
        while True:
            code = process.poll()
            with log_path.open('rb') as reader:
                reader.seek(offset)
                data = reader.read()
                offset = reader.tell()
            if data:
                last_change = time.monotonic()
                pending += data.decode('utf-8', errors='replace')
                lines = pending.split('\n')
                pending = lines.pop()
                text = '\n'.join(lines)
                parse_progress(text, state)
                # Stop only right after a page was stored: the checkpoint is consistent then.
                if (folder / 'cancel').exists() and 'End of Stub#' in text and code is None:
                    stop_process(process)
                    state['active_steps'] = {}
                    raise Paused()
            state['updated'] = time.time()
            publish_progress(folder, state)
            if code is not None:
                if pending:
                    parse_progress(pending, state)
                state['active_steps'] = {}
                return code
            if time.monotonic() - last_change > STALL_SECONDS:
                # Several pages may run silently for a long time; only a process
                # that is neither logging nor computing has stalled.
                cpu = process_cpu_seconds(process)
                if cpu is not None and last_cpu is not None and cpu - last_cpu > 30:
                    last_cpu, last_change = cpu, time.monotonic()
                else:
                    stop_process(process)
                    raise RuntimeError('Recognition made no progress for 15 minutes. The checkpoint and log were kept; try Resume or a higher resolution.')
            time.sleep(1)


def recognize_pages(folder, state, command, output, source, running):
    """Recognize every page in one engine run, several pages at a time, then export.

    Pages are analysed in parallel (bounded by engine_plan) and then finished in
    page order, so parts connect across pages exactly as in a sequential run.
    Pages that fail in parallel are retried in a sequential run. Returns the
    engine exit code; raises SmallNoteFallback when small-note detection
    damaged measures.
    """
    total = state.get('total') or pdf_page_count(source)
    if total:
        state['total'] = total
    group, timeout = engine_plan(state, total)
    state['parallel_pages'] = group

    def checkpoint_state():
        checkpoint = latest_checkpoint(output)
        if checkpoint:
            state.update(checkpoint_progress(checkpoint))
        return checkpoint

    def unfinished():
        done = set(state.get('completed_pages', [])) | set(state.get('excluded_pages', []))
        return [n for n in range(1, (state.get('total') or 0) + 1) if n not in done]

    def whole_book(pages, step_timeout):
        if (folder / 'cancel').exists():
            raise Paused()
        checkpoint = latest_checkpoint(output)
        state['failed_pages'] = []
        code = run_engine(folder, state, recognition_args(command, state, output, checkpoint or source, export=True, timeout=step_timeout,
                                                          parallel=pages > 1), running, pages)
        if not checkpoint_state():
            raise RuntimeError(f'Audiveris did not save a checkpoint (engine exit {code}). The log was kept; Resume retries the score.')
        return code

    code = whole_book(group, timeout)
    if unfinished() and group > 1:
        # Retry pages that failed alongside others, one page at a time.
        state['sequential_retry'] = unfinished()
        state.update(message=f"Retrying page{'s' if len(unfinished()) > 1 else ''} {', '.join(map(str, unfinished()))} one at a time.")
        publish_progress(folder, state)
        code = whole_book(1, engine_plan({**state, 'sequential_only': True})[1])
    stuck = unfinished()
    if stuck and (state.get('total') or 0) >= 10 and len(stuck) <= max(2, (state.get('total') or 0) // 20):
        # An engine error on a page or two (e.g. 'no such edge in graph') repeats on
        # every retry; leave those pages out instead of losing the whole score.
        exclude_sheets(latest_checkpoint(output), set(stuck))
        state['skipped_pages'] = sorted(set(state.get('skipped_pages', [])) | set(stuck))
        checkpoint_state()
        add_note(state, f"The engine failed on page{'s' if len(stuck) > 1 else ''} {', '.join(map(str, stuck))}, so {'they were' if len(stuck) > 1 else 'it was'} left out; check {'them' if len(stuck) > 1 else 'it'} against the PDF.")
    exported = not unfinished()

    # Audiveris can return success after a SmallChordInter exception has
    # discarded a whole measure. Recognize the score again from the scan with
    # small-note detection disabled. (Reprocessing only the damaged pages with
    # -sheets/-force was tried: a page recognized alone loses its link to the
    # previous page, and its staves were attached to new, wrong instruments.)
    if not unfinished() and not state.get('small_note_fallback') and any(e.get('small_chord') for e in state.get('rhythm_errors', [])):
        raise SmallNoteFallback()
    state['failed_pages'] = unfinished()
    if state['failed_pages']:
        return code
    if not exported or code != 0:
        state.update(message='All pages recognized; assembling the score.', updated=time.time())
        publish_progress(folder, state)
        code = run_engine(folder, state, recognition_args(command, state, output, latest_checkpoint(output), export=True, timeout=timeout), running)
    return code


# Bumped when recognition post-processing changes; the import list shows which
# imports were built with the current version.
PIPELINE = '2026-12-10c'
PIPELINE_LABEL = 'Instruments, rhythm repair, garbled-bar and cadenza rebuild, empty parts removed, misread time signatures corrected (Dec 10, 2026)'


def build_result(job_id, folder, state, source, candidates, output):
    """Turn the engine export into the editable score(s) and publish them."""
    from recognition import enrich, source_metadata
    state.pop('rhythm_repair', None)
    state.pop('bar_rebuild', None)
    if state.get('export_warning') and not state.get('notes'):
        state['notes'] = [state['export_warning']]
    if state.get('rhythm_errors'):
        add_note(state, 'The engine reported errors in some bars; notes there may be missing.')
    state.update(message='Preparing the editable score; checking part structure.', updated=time.time())
    publish_progress(folder, state)
    saved = sorted(output.glob('*.omr'), key=lambda p:p.stat().st_mtime, reverse=True)
    if saved:
        state.update(checkpoint_progress(saved[0]))
    if state.get('small_note_fallback'):
        add_note(state, 'Re-read without small-note detection after the engine failed on small notes; check grace notes. Both passes are kept.')
    verified = source_metadata(state['digest'])
    from meter_recovery import correct_meter, pdf_meter_hint, recover_meter
    meter_hint = pdf_meter_hint(source) if len(candidates)==1 else None
    result = {'scores': []}
    for i, path in enumerate(candidates):
        xml, recovery = editable_export(path, saved[0] if len(candidates) == 1 and saved else None)
        from part_cleanup import fix_zero_divisions
        xml, untimed = fix_zero_divisions(xml)
        if untimed:
            add_note(state, f"The engine could not time {untimed} bar{'s' if untimed > 1 else ''}; lengths there come from the printed note shapes.")
        if len(candidates) == 1 and saved:
            from whole_note_recovery import recover_whole_dots
            try:
                xml, dot_repairs = recover_whole_dots(xml, saved[0])
            except (ValueError, OSError, KeyError, TypeError, AttributeError, ZeroDivisionError, zipfile.BadZipFile, ET.ParseError) as exc:
                dot_repairs = []
                print(f'Whole-note geometry review skipped: {exc}', flush=True)
            if dot_repairs:
                state['whole_note_repairs'] = dot_repairs
                add_note(state, 'Restored dots on whole notes that the engine misread as text.')
        entry = enrich(xml, f'Section {i+1}', verified[i] if i < len(verified) else None)
        entry['xml'] = recover_meter(entry['xml'], meter_hint)
        entry['xml'], meter_changes = correct_meter(entry['xml'], meter_hint)
        for bar, old, new in meter_changes:
            add_note(state, f"Time signature corrected from {old} to {new}"
                     + (f" at bar {bar}" if bar > 1 else '') + " to match the notes in the bars.")
        single = len(candidates) == 1 and saved and not recovery
        if single:
            from part_cleanup import fold_stray_systems
            try:
                entry['xml'], folded = fold_stray_systems(entry['xml'], saved[0])
                state['stray_systems_folded'] = folded
            except (ValueError, OSError, KeyError, TypeError, zipfile.BadZipFile, ET.ParseError) as exc:
                print(f'Stray-system fold skipped: {exc}', flush=True)
        reviewed = verified[i] if i < len(verified) else None
        if not (reviewed and (reviewed.get('reviewed_file') or reviewed.get('reviewed_measures'))):
            from rhythm_repair import repair as repair_rhythm
            try:
                entry['xml'], rhythm = repair_rhythm(entry['xml'])
                totals = state.setdefault('rhythm_repair', {})
                for key, value in rhythm.items():
                    totals[key] = totals.get(key, 0) + value
            except (ValueError, KeyError, TypeError, ZeroDivisionError, ET.ParseError) as exc:
                print(f'Rhythm repair skipped: {exc}', flush=True)
            if single:
                from bar_rebuild import rebuild as rebuild_bars
                passes = [saved[0]] + sorted(p for p in folder.glob('output*/*.omr') if p.resolve() != saved[0].resolve())
                try:
                    entry['xml'], rebuilt, free = rebuild_bars(entry['xml'], passes)
                    state['bar_rebuild'] = rebuilt
                    state['free_bars'] = free
                except (ValueError, OSError, KeyError, TypeError, ZeroDivisionError, zipfile.BadZipFile, ET.ParseError) as exc:
                    print(f'Bar rebuild skipped: {exc}', flush=True)
        from part_cleanup import drop_empty_parts
        entry['xml'], dropped = drop_empty_parts(entry['xml'])
        if dropped:
            add_note(state, f"Removed {len(dropped)} empty part{'s' if len(dropped) > 1 else ''} the engine added.")
        missing_warning = empty_measure_warning(entry['xml'])
        if missing_warning:
            add_note(state, missing_warning)
        if recovery and recovery.get('kind') == 'instruments':
            # Engine OCR of a scanned title page is unreliable; the file name is what the user chose.
            if not verified or i >= len(verified) or not verified[i]:
                entry['name'] = Path(state['name']).stem
                root = ET.fromstring(entry['xml'])
                title = root.find('movement-title')
                if title is not None:
                    title.text = entry['name']
                    entry['xml'] = ET.tostring(root, encoding='unicode')
            state['recovery'] = {k: v for k, v in recovery.items() if k != 'report'}
            state['instruments'] = recovery['report']
        elif recovery:
            entry['name'] = Path(state['name']).stem + ' — recovered review score'
            state['recovery'] = recovery
            add_note(state, 'Recovered into review tracks with mixed instruments; part assignments need correction.')
        if len(candidates) == 1 and saved:
            try:
                from score_layout import measure_pages
                entry['pages'] = measure_pages(saved[0], merged=bool(recovery and recovery.get('kind') == 'instruments'))
            except (ValueError, OSError, KeyError, zipfile.BadZipFile, ET.ParseError) as exc:
                print(f'Page map skipped: {exc}', flush=True)
        result['scores'].append(entry)
    rebuilt = state.get('bar_rebuild') or {}
    if rebuilt.get('bars_rebuilt'):
        cadenzas = rebuilt.get('cadenzas', 0)
        add_note(state, f"Rebuilt {rebuilt['bars_rebuilt']} garbled bar{'s' if rebuilt['bars_rebuilt'] > 1 else ''} from the printed noteheads"
                 + (f"; {cadenzas} {'is a cadenza' if cadenzas == 1 else 'are cadenzas'} and play{'s' if cadenzas == 1 else ''} at free length." if cadenzas else '.'))
    repaired = state.get('rhythm_repair') or {}
    free = {tuple(f) for f in state.get('free_bars', [])}
    still = sum(overfull_bars(e['xml'], free) for e in result['scores'])
    if repaired.get('bars_repaired'):
        add_note(state, f"Fixed {repaired['bars_repaired']} bars that overran their time signature (mostly unmarked triplets).")
    if still:
        add_note(state, f"{still} part-bar{'s' if still > 1 else ''} still {'do' if still > 1 else 'does'} not add up; each is marked “review” in the score.")
    if state.get('ornament_pass'):
        roots = [ET.fromstring(e['xml']) for e in result['scores']]
        state['ornaments'] = {'grace_notes': sum(len(r.findall('.//grace')) for r in roots),
                              'trills': sum(len(r.findall('.//trill-mark')) for r in roots)}
        if state['ornaments']['grace_notes'] or state['ornaments']['trills']:
            add_note(state, f"Found {state['ornaments']['grace_notes']} grace notes and {state['ornaments']['trills']} trills; compare them with the original.")
    for entry in result['scores']:
        root = ET.fromstring(entry['xml'])
        identification = root.find('identification')
        if identification is None:
            identification = ET.Element('identification')
            heading = [i for i, node in enumerate(root) if node.tag in ('work', 'movement-number', 'movement-title')]
            root.insert(heading[-1] + 1 if heading else 0, identification)
        misc = identification.find('miscellaneous')
        if misc is None:
            misc = ET.SubElement(identification, 'miscellaneous')
        for note in state.get('notes', []):
            ET.SubElement(misc, 'miscellaneous-field', {'name': 'recognition-warning'}).text = note
        entry['xml'] = ET.tostring(root, encoding='unicode')
    atomic_json(folder / 'result.json', result)
    CACHE.mkdir(parents=True, exist_ok=True)
    atomic_json(CACHE / (job_id + '.json'), result)
    state['pipeline'] = PIPELINE
    count = len(state.get('notes', []))
    done = 'Reexamination complete.' if state.get('reexamine_of') else 'Recognition complete.'
    state.update(status='completed', message=done + (f" {count} review note{'s' if count > 1 else ''}." if count else ' Open the score to review it.'), result_url=f'/api/jobs/{job_id}/result')


def _run_worker(job_id):
    from server import engine_command, read_musicxml
    from recognition import enrich, source_metadata
    folder = job_folder(job_id)
    state = status(job_id)
    # A whole-score small-note recovery pass keeps its own output; both passes are retained.
    output = folder / (f"output-small-note-recovery-{state['dpi']}" if state.get('small_note_fallback') else 'output')
    output.mkdir(exist_ok=True)
    checkpoint = latest_checkpoint(output)
    source = folder / ('source.' + state['extension'])
    if checkpoint:
        try:
            state.update(checkpoint_progress(checkpoint))
        except (ValueError, OSError, zipfile.BadZipFile, ET.ParseError):
            state.update(status='failed', message='The saved checkpoint is unreadable. Use another resolution to start a fresh import.')
            atomic_json(folder / 'state.json', state)
            return
    else:
        state.update(completed_pages=[], completed=0, excluded_pages=[], rhythm_errors=[])
        state.pop('export_warning', None)
        state.pop('notes', None)
    state.update(status='running', updated=time.time(), started=time.time(), resumed=bool(checkpoint), failed_pages=[])
    command = engine_command()
    if not command:
        state.update(status='failed', message='Audiveris is not installed. Start Studio with its local engine configured.')
        atomic_json(folder / 'state.json', state)
        return
    running = {'process': None}
    try:
        try:
            code = recognize_pages(folder, state, command, output, source, running)
        except Paused:
            state.update(status='paused', message='Paused. Resume will reuse saved pages.')
            (folder / 'cancel').unlink(missing_ok=True)
            return
        except SmallNoteFallback:
            # Last resort: the page-only repair disturbed instrument links, so
            # recognize the whole score again without small-note detection.
            state['initial_rhythm_errors'] = state.pop('rhythm_errors', [])
            state.pop('export_warning', None)
            state.pop('notes', None)
            state.update(small_note_fallback=True, initial_dpi=state['dpi'], dpi=300, completed_pages=[], failed_pages=[], completed=0,
                         message='Small-note recognition damaged measures. Recognizing the score again from the scan with small-note detection disabled.', updated=time.time())
            atomic_json(folder / 'state.json', state)
            _run_worker(job_id)
            state = status(job_id)  # the final publish below must not overwrite the recovery's result
            return
        candidates = sorted(output.rglob('*.mxl')) + sorted(output.rglob('*.musicxml'))
        state['engine_exit_code'] = code
        if code != 0 or not candidates or state.get('failed_pages'):
            pages = ', '.join(map(str, state.get('failed_pages', [])))
            raise RuntimeError(f"Audiveris could not finish{(' pages ' + pages) if pages else ' this score'} (engine exit {code}). The checkpoint and log were kept. Resume retries unfinished pages; another scan resolution may help.")
        build_result(job_id, folder, state, source, candidates, output)
    except Exception as exc:
        process = running['process']
        if process is not None and process.poll() is None:
            stop_process(process)
        state.update(status='failed', message=str(exc))
    finally:
        state['updated'] = time.time()
        if not publish_progress(folder, state):
            print('Final recognition state could not be published: ' + json.dumps(state), flush=True)
