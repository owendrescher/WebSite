"""Optional real-engine integration check, using a fresh first-page PDF extract."""
import json
import time
from pathlib import Path
import sys
import urllib.request
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '.runtime' / 'pdf-tools'))
import pymupdf

source = pymupdf.open(ROOT / 'bach-cello-suite-1.pdf')
page = pymupdf.open()
page.insert_pdf(source, from_page=0, to_page=0)
request = urllib.request.Request('http://127.0.0.1:8765/api/import?ext=pdf', data=page.tobytes(), headers={'Content-Type': 'application/octet-stream'})
result = json.load(urllib.request.urlopen(request, timeout=30))
if 'job' in result:
    job = result['job']
    deadline = time.monotonic() + 900
    while job['status'] in ('starting', 'running'):
        assert time.monotonic() < deadline, 'Integration test exceeded 15 minutes'
        time.sleep(3)
        job = json.load(urllib.request.urlopen('http://127.0.0.1:8765/api/jobs/' + job['id']))
    assert job['status'] == 'completed', job
    result = json.load(urllib.request.urlopen('http://127.0.0.1:8765' + job['result_url']))
assert len(result['scores']) == 1
assert result['scores'][0]['name'] == 'Prelude'
music = ET.fromstring(result['scores'][0]['xml'])
assert any(sound.get('tempo') == '96' for sound in music.iter('sound'))
assert len(music.findall('.//note')) > 100
assert music.find('.//beam') is not None
(ROOT / '.runtime' / 'live-import-check.json').write_text(json.dumps(result), encoding='utf-8')
print(json.dumps({'passed': True, 'movement': 'Prelude', 'tempo': 96, 'notes': len(music.findall('.//note')), 'cached': result.get('cached', False)}))
