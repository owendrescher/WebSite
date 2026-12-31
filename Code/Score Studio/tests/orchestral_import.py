"""Real multipart sample and quick reconnect to the user's running long import."""
from pathlib import Path
import sys
import json
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '.runtime/test-tools'))
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', headless=True)
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    page.locator('#file').set_input_files(str(ROOT / '.runtime/mountain-sample300/source.mxl'))
    page.wait_for_function("document.querySelectorAll('#part option').length > 1")
    result = page.evaluate('''()=>({parts:score.parts.length, notes:score.parts.reduce((v,p)=>v+p.measures.reduce((a,m)=>a+m.notes.length,0),0),events:Music.timeline(score).events.length, pages:document.querySelectorAll('.score-page').length})''')
    assert result['parts'] > 1 and result['notes'] > 0 and result['events'] > 0 and result['pages'] > 0, result
    # Orchestra capacity regression: 64 parts is above the old hard limit of 32.
    assert page.evaluate('''()=>{const s=Music.demo();s.parts=Array.from({length:64},()=>structuredClone(s.parts[0]));return Music.validate(s).parts.length}''') == 64
    with page.expect_response(lambda r: '/api/import?' in r.url) as response:
        page.locator('#file').set_input_files(str(ROOT / 'a night on bald mountain.pdf'))
    assert response.value.status == 202
    page.wait_for_function("document.querySelector('#status').textContent.includes('Recognition started')")
    page.locator('#import-state').wait_for()
    title = page.locator('#title').input_value()
    page.reload()
    page.locator('#import-state').wait_for()
    assert page.locator('#title').input_value() == title
    assert not errors, errors
    print(json.dumps(result))
    print('Actual multipart MXL editing/playback model, 64-part validation, background PDF response and refresh passed.')
    browser.close()
