"""A stand-in for Audiveris's batch CLI, for recognition-worker tests.

It keeps a minimal .omr checkpoint (book.xml with per-sheet steps and part
links), honours -sheets / -force / -export and the parallel constant, and can
simulate the failures the worker handles. Configuration comes from
FAKE_ENGINE_CONFIG (JSON):
  total: page count
  calls: path of a JSON-lines log of received arguments and page-pool size
  fail_parallel: pages that fail only when pages run in parallel
  fail_always: pages that always fail
  small_chord: pages reporting a SmallChordInter rhythm error while small-note detection is on
  pause_file: file to create after the first page is stored (simulates the user pausing)
"""
import json
import os
from pathlib import Path
import sys
import time
import zipfile


def write_book(omr, total, done, links):
    sheets = ''.join(f'<sheet number="{n}"><steps>LOAD {"PAGE" if n in done else "BINARY"}</steps>'
                     f'<page><system><part logical-id="{links.get(n, "1")}"><staff-configuration line-count="5"/></part></system></page></sheet>'
                     for n in range(1, total + 1))
    with zipfile.ZipFile(omr, 'w') as archive:
        archive.writestr('book.xml', f'<book><score><logical-part id="1" staff-count="1"/><logical-part id="2" staff-count="2"/></score>{sheets}</book>')


def read_book(omr, total):
    with zipfile.ZipFile(omr) as archive:
        book = archive.read('book.xml').decode()
    done = {n for n in range(1, total + 1) if f'<sheet number="{n}"><steps>LOAD PAGE</steps>' in book}
    links = {n: '2' for n in range(1, total + 1)
             if f'<sheet number="{n}"><steps>LOAD PAGE</steps><page><system><part logical-id="2">' in book
             or f'<sheet number="{n}"><steps>LOAD BINARY</steps><page><system><part logical-id="2">' in book}
    return done, links


def main(args):
    config = json.loads(os.environ['FAKE_ENGINE_CONFIG'])
    with open(config['calls'], 'a', encoding='utf-8') as stream:
        stream.write(json.dumps({'args': args, 'pages': os.environ.get('STUDIO_PARALLEL_PAGES')}) + '\n')
    output = Path(args[args.index('-output') + 1])
    total = config['total']
    omr = output / 'source.omr'
    done, links = read_book(omr, total) if omr.exists() else (set(), {})
    if '-sheets' in args:
        sheets = []
        for token in args[args.index('-sheets') + 1:]:
            if token.startswith('-'):
                break
            low, _, high = token.partition('-')
            sheets += list(range(int(low), int(high or low) + 1))
    else:
        sheets = list(range(1, total + 1))
    parallel = any('processAllStubsInParallel=true' in a for a in args)
    small_notes = any('smallHeads=true' in a for a in args)
    print(f'INFO [source] Book 560 | {total} sheets in source.pdf', flush=True)
    for page in sheets:
        if page in done and '-force' not in args:
            continue
        print(f'INFO [source#{page}] StepMonitoring 98 | HEADS', flush=True)
        if parallel and page in config.get('fail_parallel', []) or page in config.get('fail_always', []):
            print(f'WARN [source#{page}] Book 2044 | Error processing stub java.lang.Exception', flush=True)
            continue
        if small_notes and page in config.get('small_chord', []):
            print(f'WARN [source#{page}] StackRhythm 227 | StackRhythm error processing MeasureStack#3 java.lang.IllegalStateException: Attempt to setVoice() on SmallChordInter#1', flush=True)
        done.add(page)
        write_book(omr, total, done, links)
        print(f'INFO [source#{page}] Book 2050 | End of Stub#{page}', flush=True)
        if config.get('pause_file') and not Path(config['pause_file']).exists():
            Path(config['pause_file']).write_text('pause')
            time.sleep(4)  # the worker should stop us here, at a saved page
    write_book(omr, total, done, links)
    if '-export' in args:
        # Like Audiveris, export covers only the selected sheets.
        if len(done) != total or set(sheets) != set(range(1, total + 1)):
            return 1
        (output / 'score.musicxml').write_text('<score-partwise><movement-title>Test</movement-title></score-partwise>', encoding='utf-8')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
