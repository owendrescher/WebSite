"""Adopt a verified repair-test output without running recognition again."""
from pathlib import Path
import json
import shutil
import sys
import time
import xml.etree.ElementTree as ET
import zipfile
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import import_jobs


def adopt(job_id, repaired):
    folder = import_jobs.job_folder(job_id)
    lock = import_jobs.worker_lock(folder)
    if lock is None:
        raise ValueError('Recognition is still running; do not replace its checkpoint.')
    try:
        progress = import_jobs.checkpoint_progress(repaired / 'source.omr')
        if progress['incomplete_pages'] or progress['completed'] + len(progress['excluded_pages']) != progress['total']:
            raise ValueError('The repaired checkpoint still has unfinished pages.')
        with zipfile.ZipFile(repaired / 'source.omr') as archive:
            book = ET.fromstring(archive.read('book.xml'))
        if Path(book.get('path')).resolve() != (folder / 'source.pdf').resolve():
            raise ValueError('Repaired checkpoint belongs to a different source.')
        state = import_jobs.status(job_id)
        root = ET.parse(repaired / 'review.musicxml').getroot()
        title = Path(state['name']).stem + ' — recovered review score'
        root.find('movement-title').text = title
        misc = root.find('identification/miscellaneous')
        ET.SubElement(misc,'miscellaneous-field',{'name':'recognition-warning'}).text = 'The recognition engine reported missing measures and export errors. Some notation is incomplete; verify rhythms, tempo, pitches and part assignments against the PDF.'
        entry = {'name': title, 'xml': ET.tostring(root,encoding='unicode')}
        backup = folder / 'before-orchestra-repair'
        backup.mkdir(exist_ok=True)
        for name in ('source.omr','source.mxl'):
            target = folder / 'output' / name
            if target.exists() and not (backup / name).exists():
                shutil.copy2(target,backup / name)
            shutil.copy2(repaired / name,target)
        shutil.copy2(repaired / 'test.log',folder / 'repair.log')
        with (folder / 'recognition.log').open('ab') as log, (folder / 'repair.log').open('rb') as repaired_log:
            log.write(b'\n--- Verified orchestral repair; engine exit 0 ---\n')
            shutil.copyfileobj(repaired_log,log)
            log.write(b'\n--- Repair finished. Open recovered review score; notation warnings remain. ---\n')
        import_jobs.atomic_json(folder / 'result.json',{'scores':[entry]})
        import_jobs.CACHE.mkdir(exist_ok=True)
        import_jobs.atomic_json(import_jobs.CACHE / (job_id+'.json'),{'scores':[entry]})
        state.update(progress)
        state.update(status='completed',failed_pages=[],engine_exit_code=0,updated=time.time(),
                     message='Recognition finished with review warnings. Open the recovered score; its tracks contain mixed instruments and need correction.',
                     result_url=f'/api/jobs/{job_id}/result',
                     recovery={'tracks':len(root.findall('part')),'measures':len(root.find('part').findall('measure'))})
        import_jobs.atomic_json(folder / 'state.json',state)
        print(json.dumps({k:state[k] for k in ('status','completed','total','excluded_pages','recovery')}))
    finally:
        lock.close()


if __name__ == '__main__':
    adopt(sys.argv[1],Path(sys.argv[2]).resolve())
