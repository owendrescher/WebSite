"""Verify the real long orchestral import (Night on Bald Mountain) opens as one
part per printed instrument, renders, and produces playback events."""
from pathlib import Path
import sys
import json
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT / '.runtime/test-tools'))
from playwright.sync_api import sync_playwright

JOB = '101eb1cd661c73714478c40922f9152f920b12d611599fa93b8c51265b16d2ff'
if not (ROOT / '.runtime/jobs' / JOB / 'result.json').exists():
    print('SKIP: the Bald Mountain import is not on this machine')
    sys.exit(0)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page = browser.new_page()
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    page.evaluate(f'''async()=>{{const r=await (await fetch('/api/jobs/{JOB}/result')).json();loadRecognized(r.scores,'Opened');}}''')
    page.wait_for_function('score.parts.length > 15',timeout=180000)
    result = page.evaluate('''()=>{
      const timeline=Music.timeline(score);
      return {names:score.parts.map(p=>p.name),transpose:Object.fromEntries(score.parts.map(p=>[p.name,p.transpose||0])),
        measures:[...new Set(score.parts.map(p=>p.measures.length))],
        events:timeline.events.length,duration:timeline.duration,pages:document.querySelectorAll('.score-page').length,
        warnings:score.warnings,scan:!document.getElementById('scan-toggle').hidden};
    }''')
    names = result['names']
    for name in ['Piccolo','Flute','Oboe','Clarinet in B♭','Bassoon','Trumpet in D','Trombone','Tuba','Timpani',
                 'Violin I','Violin II','Viola','Cello','Double Bass']:
        assert name in names, (name, names)
    strings = [n for n in names if n in ('Violin I','Violin II','Viola','Cello','Double Bass')]
    assert strings == ['Violin I','Violin II','Viola','Cello','Double Bass'], strings
    assert result['measures'] == [550], result['measures']
    assert result['transpose']['Clarinet in B♭'] == -2 and result['transpose']['Double Bass'] == -12, result['transpose']
    assert result['events'] > 10000 and result['pages'] > 1, result
    assert any('Instruments were assigned from the printed pages' in s for s in result['warnings']), result['warnings']
    assert result['scan'], 'original page view is offered'
    assert not errors, errors
    print(json.dumps({k: result[k] for k in ('measures','events','duration','pages')}))
    browser.close()
