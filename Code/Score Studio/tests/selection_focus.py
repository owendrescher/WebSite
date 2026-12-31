from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    ids=page.evaluate('''()=>{const s=Music.demo(),m=s.parts[0].measures[0];m.notes=[Music.note('Rest',3,.5,0),Music.note('C',3,.5,1),Music.note('Rest',3,.5,2)];m.timing='full';s.parts[0].measures=[m];replaceScore(s,'Rest endpoints');return m.notes.map(n=>n.id);}''')
    page.locator(f'[data-id="{ids[0]}"]').click(modifiers=['Alt'])
    page.locator(f'[data-id="{ids[2]}"]').click(modifiers=['Alt','Shift'])
    assert page.locator('.range-selected').count()==3
    page.locator('#quick-apply').focus()
    page.keyboard.press('ArrowRight')
    assert page.evaluate('measure().notes.map(n=>n.start).join()')=='0.125,1.125,2.125'
    page.locator('#quick-apply').focus()
    page.keyboard.press('ArrowUp')
    assert page.evaluate('Music.midi(measure().notes[1])')==49
    assert page.evaluate('measure().notes[0].step=== "Rest"&&measure().notes[2].step==="Rest"')
    page.locator('#title').focus()
    page.evaluate('window.beforeField=JSON.stringify(score)')
    page.keyboard.press('ArrowRight')
    assert page.evaluate('JSON.stringify(score)===beforeField')
    print('PASS: rest endpoints, arrows from toolbar focus, pitched group movement with a rest active, text-field protection')
    browser.close()
