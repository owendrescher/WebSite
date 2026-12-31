from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    for reverse in [False,True]:
        page.locator('#demo').click()
        ids=page.evaluate('measure().notes.slice(0,3).map(n=>n.id)')
        for note_id in ([ids[-1],ids[0]] if reverse else [ids[0],ids[-1]]):
            page.locator(f'[data-id="{note_id}"]').click(modifiers=['Shift'])
        assert page.locator('.range-selected').count()==3
        page.locator(f'[data-id="{ids[1]}"]').click(modifiers=['Shift'])
        assert page.locator('.range-selected').count()==3
        page.locator(f'[data-id="{ids[1]}"]').click()
        assert page.locator('.range-selected').count()==3
        page.locator('#grace-range').click()
        assert page.locator('.range-selected').count()==3
        assert page.evaluate('measure().notes.slice(0,3).every(n=>n.grace&&n.start===0)')
        assert page.evaluate('measure().notes[3].start')==0
        page.locator('#undo').click()
        assert page.evaluate('measure().notes.every(n=>!n.grace)&&measure().notes[3].start===1.5')
        assert page.locator('.range-selected').count()==3
        page.locator('#count').click()
        assert page.locator('.range-selected').count()==0
    assert not errors,errors
    print('PASS: forward/reverse Shift-click ranges, visible selection, grace conversion and Undo.')
    browser.close()
