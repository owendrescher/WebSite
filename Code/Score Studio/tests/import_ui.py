"""Browser regression: durable import states never overwrite the current score."""
from pathlib import Path
import json
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '.runtime/test-tools'))
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', headless=True)
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    job = dict(id='a'*64, name='Orchestral score.pdf', status='running', total=137, completed=26, message='Page 32 of 137 · rhythm analysis')
    page.route('**/api/jobs', lambda route: route.fulfill(json=dict(jobs=[job])))
    page.goto('http://127.0.0.1:8765/')
    page.locator('#import-state').wait_for()
    assert page.locator('#import-progress').get_attribute('max') == '137'
    assert page.locator('#import-progress').evaluate('(e)=>e.value') == 26
    assert page.locator('#import-pause').is_visible()
    original = page.locator('#title').input_value()
    job.update(status='failed', message='Page 3 needs review; checkpoint and log were kept.')
    page.reload()
    page.locator('#import-resume').wait_for()
    assert page.locator('#title').input_value() == original
    job.update(status='completed', message='Recognition complete.')
    page.reload()
    page.locator('#import-open').wait_for()
    assert page.locator('#title').input_value() == original
    assert not page.locator('#import-resume').is_visible()
    assert not errors, errors
    page.goto((ROOT / 'tests/browser.html').as_uri())
    print(page.locator('body').inner_text())
    assert 'FAIL' not in page.locator('body').inner_text()
    browser.close()
print('Import progress, refresh recovery, failed/completed states, and editor preservation passed.')
