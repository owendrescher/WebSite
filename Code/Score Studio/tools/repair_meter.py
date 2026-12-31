"""Recover a missing meter in an existing completed local import/cache."""
from pathlib import Path
import json
import shutil
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import import_jobs
from meter_recovery import pdf_meter_hint,recover_meter


def repair(job_id):
    folder=import_jobs.job_folder(job_id)
    state=import_jobs.status(job_id)
    if state['status']!='completed':
        raise ValueError('Only completed imports can be repaired.')
    hint=pdf_meter_hint(folder / ('source.'+state['extension']))
    if not hint:
        raise ValueError('No unambiguous repeated time signature found in PDF text.')
    path=folder / 'result.json'
    result=json.loads(path.read_text(encoding='utf-8'))
    if len(result['scores'])!=1:
        raise ValueError('Multiple movements require separate meter verification.')
    backup=folder / 'result-before-meter-repair.json'
    if not backup.exists():
        shutil.copy2(path,backup)
    result['scores'][0]['xml']=recover_meter(result['scores'][0]['xml'],hint)
    import_jobs.atomic_json(path,result)
    import_jobs.atomic_json(import_jobs.CACHE / (job_id+'.json'),result)
    print(json.dumps(hint))


if __name__=='__main__':
    repair(sys.argv[1])
